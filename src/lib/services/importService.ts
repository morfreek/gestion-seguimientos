import { v4 as uuidv4 } from 'uuid';
import { Carga, CargaQueries, EstudianteQueries } from '../db/queries';
import { ParseadorExcel, ResultadoParseo } from '../parsers/excelParser';

/**
 * Resultado de la importación
 */
export interface ResultadoImportacion {
  exito: boolean;
  cargaId: string;
  mensaje: string;
  detalles: {
    totalFilas: number;
    filasImportadas: number;
    filasConError: number;
    errores?: Array<{ fila: number; errores: string[] }>;
    advertencias?: string[];
    duracion: number; // en milisegundos
  };
}

/**
 * Opciones de importación
 */
export interface OpcionesImportacion {
  tamanioLote?: number; // Tamaño del lote para procesamiento
  validarTodo?: boolean; // Validar todas las filas antes de importar
  detenerEnError?: boolean; // Detener si hay errores de validación
}

/**
 * Callback para progreso de importación
 */
export type CallbackProgreso = (progreso: {
  fase: 'validacion' | 'importacion';
  procesados: number;
  total: number;
  porcentaje: number;
}) => void;

/**
 * Servicio de importación de datos desde Excel
 */
export class ServicioImportacion {
  private consultasCargas: CargaQueries;
  private consultasEstudiantes: EstudianteQueries;

  constructor() {
    this.consultasCargas = new CargaQueries();
    this.consultasEstudiantes = new EstudianteQueries();
  }

  /**
   * Importa datos desde un buffer de Excel
   */
  async importarDesdeBuffer(
    buffer: Buffer,
    nombreArchivo: string,
    opciones: OpcionesImportacion = {},
    alProgreso?: CallbackProgreso
  ): Promise<ResultadoImportacion> {
    const tiempoInicio = Date.now();
    const cargaId = uuidv4();

    const {
      tamanioLote = 1000,
      validarTodo = true,
      detenerEnError = false,
    } = opciones;

    try {
      // Crear registro de carga
      const carga = this.consultasCargas.create({
        id: cargaId,
        nombre_archivo: nombreArchivo,
        total_registros: 0,
        estado: 'procesando',
        fecha_carga: new Date().toISOString(),
      });

      // Fase 1: Validar y parsear Excel
      if (alProgreso) {
        alProgreso({
          fase: 'validacion',
          procesados: 0,
          total: 100,
          porcentaje: 0,
        });
      }

      const resultadoParseo: ResultadoParseo = await ParseadorExcel.parsearDesdeBuffer(buffer, {
        validarTodo: true, // Siempre validar todo el archivo
        saltarFilasVacias: true,
      });

      if (alProgreso) {
        alProgreso({
          fase: 'validacion',
          procesados: 100,
          total: 100,
          porcentaje: 100,
        });
      }

      console.log(`[ServicioImportacion] Validación completada - Total: ${resultadoParseo.totalFilas}, Válidos: ${resultadoParseo.filasValidas}, Errores: ${resultadoParseo.filasInvalidas}`);

      // Si hay CUALQUIER error, NO importar nada (todo o nada)
      if (!resultadoParseo.exito || resultadoParseo.filasInvalidas > 0) {
        this.consultasCargas.updateEstado(
          cargaId,
          'error',
          `Errores de validación encontrados: ${resultadoParseo.filasInvalidas} de ${resultadoParseo.totalFilas} filas tienen errores`
        );

        return {
          exito: false,
          cargaId,
          mensaje: `Validación fallida: ${resultadoParseo.filasInvalidas} filas con errores. No se importó ningún registro.`,
          detalles: {
            totalFilas: resultadoParseo.totalFilas,
            filasImportadas: 0,
            filasConError: resultadoParseo.filasInvalidas,
            errores: resultadoParseo.errores,
            advertencias: resultadoParseo.advertencias,
            duracion: Date.now() - tiempoInicio,
          },
        };
      }

      // Si no hay datos válidos para importar
      if (resultadoParseo.datos.length === 0) {
        this.consultasCargas.updateEstado(
          cargaId,
          'error',
          'No hay datos válidos para importar'
        );

        return {
          exito: false,
          cargaId,
          mensaje: 'No hay datos válidos para importar. Revise el formato del archivo.',
          detalles: {
            totalFilas: resultadoParseo.totalFilas,
            filasImportadas: 0,
            filasConError: resultadoParseo.filasInvalidas,
            errores: resultadoParseo.errores,
            advertencias: resultadoParseo.advertencias,
            duracion: Date.now() - tiempoInicio,
          },
        };
      }

      // Si llegamos aquí, el archivo es 100% válido, proceder con la importación
      console.log(`[ServicioImportacion] Archivo válido, iniciando importación de ${resultadoParseo.datos.length} registros`);

      // Fase 2: Importar datos en lotes
      const totalEstudiantes = resultadoParseo.datos.length;
      let importados = 0;

      for (let i = 0; i < totalEstudiantes; i += tamanioLote) {
        const lote = resultadoParseo.datos.slice(i, i + tamanioLote);
        
        // Agregar carga_id a cada estudiante
        const estudiantesConCargaId = lote.map((est) => ({
          ...est,
          carga_id: cargaId,
        }));

        // Insertar lote en transacción
        try {
          this.consultasEstudiantes.createBatch(estudiantesConCargaId);
          importados += lote.length;

          if (alProgreso) {
            alProgreso({
              fase: 'importacion',
              procesados: importados,
              total: totalEstudiantes,
              porcentaje: Math.round((importados / totalEstudiantes) * 100),
            });
          }
        } catch (error) {
          // Si falla un lote, marcar carga como error
          this.consultasCargas.updateEstado(
            cargaId,
            'error',
            `Error al importar lote: ${error instanceof Error ? error.message : 'Error desconocido'}`
          );

          return {
            exito: false,
            cargaId,
            mensaje: 'Error al importar datos',
            detalles: {
              totalFilas: resultadoParseo.totalFilas,
              filasImportadas: importados,
              filasConError: totalEstudiantes - importados,
              errores: resultadoParseo.errores,
              advertencias: resultadoParseo.advertencias,
              duracion: Date.now() - tiempoInicio,
            },
          };
        }
      }

      // Actualizar registro de carga
      this.consultasCargas.updateTotalRegistros(cargaId, importados);
      this.consultasCargas.updateEstado(cargaId, 'completado');

      console.log(`[ServicioImportacion] Importación completada exitosamente: ${importados} registros`);

      return {
        exito: true,
        cargaId,
        mensaje: `Importación completada exitosamente: ${importados} estudiantes importados sin errores`,
        detalles: {
          totalFilas: resultadoParseo.totalFilas,
          filasImportadas: importados,
          filasConError: 0, // En este punto no hay errores porque solo importamos si el archivo es 100% válido
          advertencias: resultadoParseo.advertencias.length > 0 ? resultadoParseo.advertencias : undefined,
          duracion: Date.now() - tiempoInicio,
        },
      };
    } catch (error) {
      // Error general
      try {
        this.consultasCargas.updateEstado(
          cargaId,
          'error',
          error instanceof Error ? error.message : 'Error desconocido'
        );
      } catch (e) {
        // Ignorar error al actualizar estado
      }

      return {
        exito: false,
        cargaId,
        mensaje: `Error en la importación: ${error instanceof Error ? error.message : 'Error desconocido'}`,
        detalles: {
          totalFilas: 0,
          filasImportadas: 0,
          filasConError: 0,
          duracion: Date.now() - tiempoInicio,
        },
      };
    }
  }

  /**
   * Importa datos desde un archivo
   */
  async importarDesdeArchivo(
    rutaArchivo: string,
    opciones?: OpcionesImportacion,
    alProgreso?: CallbackProgreso
  ): Promise<ResultadoImportacion> {
    const fs = await import('fs');
    const path = await import('path');
    
    const buffer = fs.readFileSync(rutaArchivo);
    const nombreArchivo = path.basename(rutaArchivo);
    
    return this.importarDesdeBuffer(buffer, nombreArchivo, opciones, alProgreso);
  }

  /**
   * Obtiene información de una carga
   */
  obtenerCarga(cargaId: string): Carga | undefined {
    return this.consultasCargas.findById(cargaId);
  }

  /**
   * Lista todas las cargas
   */
  listarCargas(limite: number = 50, desplazamiento: number = 0): Carga[] {
    return this.consultasCargas.list(limite, desplazamiento);
  }

  /**
   * Cuenta el total de cargas
   */
  contarCargas(): number {
    return this.consultasCargas.count();
  }

  /**
   * Elimina una carga y todos sus estudiantes
   */
  eliminarCarga(cargaId: string): void {
    this.consultasCargas.delete(cargaId);
  }

  /**
   * Obtiene estadísticas de una carga
   */
  obtenerEstadisticasCarga(cargaId: string): {
    carga: Carga | undefined;
    totalEstudiantes: number;
  } {
    const carga = this.consultasCargas.findById(cargaId);
    const totalEstudiantes = this.consultasEstudiantes.countByCarga(cargaId);

    return {
      carga,
      totalEstudiantes,
    };
  }

  /**
   * Valida un archivo sin importarlo
   */
  async validarArchivo(buffer: Buffer): Promise<{
    valido: boolean;
    mensaje: string;
    detalles?: any;
  }> {
    try {
      const info = await ParseadorExcel.obtenerInfoArchivo(buffer);
      
      if (info.totalFilas === 0) {
        return {
          valido: false,
          mensaje: 'El archivo no contiene datos',
        };
      }

      const resultadoParseo = await ParseadorExcel.parsearDesdeBuffer(buffer, {
        validarTodo: false, // Solo validar estructura
        maxErrores: 10, // Máximo 10 errores para preview
      });

      return {
        valido: resultadoParseo.exito,
        mensaje: resultadoParseo.exito
          ? 'Archivo válido'
          : `Se encontraron ${resultadoParseo.filasInvalidas} filas con errores`,
        detalles: {
          totalFilas: resultadoParseo.totalFilas,
          filasValidas: resultadoParseo.filasValidas,
          filasInvalidas: resultadoParseo.filasInvalidas,
          errores: resultadoParseo.errores.slice(0, 10), // Solo primeros 10 errores
          advertencias: resultadoParseo.advertencias,
        },
      };
    } catch (error) {
      return {
        valido: false,
        mensaje: `Error al validar archivo: ${error instanceof Error ? error.message : 'Error desconocido'}`,
      };
    }
  }
}

// Exportar instancia singleton
export const servicioImportacion = new ServicioImportacion();
