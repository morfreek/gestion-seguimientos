import * as XLSX from 'xlsx';
import {
    COLUMNAS_REQUERIDAS,
    EstudianteExcelData,
    validarEstructuraExcel,
    validarEstudiante,
} from '../validators/estudianteSchema';

/**
 * Resultado del parseo de Excel
 */
export interface ResultadoParseo {
  exito: boolean;
  datos: EstudianteExcelData[];
  errores: ErrorParseo[];
  advertencias: string[];
  totalFilas: number;
  filasValidas: number;
  filasInvalidas: number;
}

/**
 * Error de parseo
 */
export interface ErrorParseo {
  fila: number;
  errores: string[];
}

/**
 * Opciones para el parseador
 */
export interface OpcionesParseo {
  validarTodo?: boolean; // Si es false, detiene al primer error
  maxErrores?: number; // Máximo número de errores antes de detener
  saltarFilasVacias?: boolean; // Saltar filas vacías
}

/**
 * Parseador de archivos Excel
 */
export class ParseadorExcel {
  /**
   * Lee un archivo Excel desde un buffer
   */
  static async parsearDesdeBuffer(
    buffer: Buffer,
    opciones: OpcionesParseo = {}
  ): Promise<ResultadoParseo> {
    const {
      validarTodo = true,
      maxErrores, // Sin límite por defecto cuando validarTodo=true
      saltarFilasVacias = true,
    } = opciones;

    try {
      // Leer archivo Excel
      const workbook = XLSX.read(buffer, { 
        type: 'buffer',
        cellDates: true,
        cellNF: false,
        cellText: false,
      });

      // Obtener la primera hoja
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        return {
          exito: false,
          datos: [],
          errores: [{ fila: 0, errores: ['El archivo no contiene hojas'] }],
          advertencias: [],
          totalFilas: 0,
          filasValidas: 0,
          filasInvalidas: 0,
        };
      }

      const worksheet = workbook.Sheets[firstSheetName];

      // Convertir a JSON
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet, {
        defval: '',
        raw: false, // Convertir todo a string
      });

      console.log(`[ParseadorExcel] Filas leídas del Excel: ${rawData.length}`);

      if (rawData.length === 0) {
        return {
          exito: false,
          datos: [],
          errores: [{ fila: 0, errores: ['El archivo no contiene datos'] }],
          advertencias: [],
          totalFilas: 0,
          filasValidas: 0,
          filasInvalidas: 0,
        };
      }

      // Validar estructura (headers)
      const headers = Object.keys(rawData[0]);
      const estructuraValidacion = validarEstructuraExcel(headers);

      if (!estructuraValidacion.valido) {
        const errores: string[] = [];
        
        if (estructuraValidacion.faltantes.length > 0) {
          errores.push(
            `Columnas faltantes: ${estructuraValidacion.faltantes.join(', ')}`
          );
        }

        return {
          exito: false,
          datos: [],
          errores: [{ fila: 0, errores }],
          advertencias: estructuraValidacion.adicionales.length > 0
            ? [`Columnas adicionales serán ignoradas: ${estructuraValidacion.adicionales.join(', ')}`]
            : [],
          totalFilas: rawData.length,
          filasValidas: 0,
          filasInvalidas: 0,
        };
      }

      // Validar cada fila
      const datosValidos: EstudianteExcelData[] = [];
      const errores: ErrorParseo[] = [];
      const advertencias: string[] = [];

      if (estructuraValidacion.adicionales.length > 0) {
        advertencias.push(
          `Columnas adicionales serán ignoradas: ${estructuraValidacion.adicionales.join(', ')}`
        );
      }

      for (let i = 0; i < rawData.length; i++) {
        const fila = rawData[i];
        const numeroFila = i + 2; // +2 porque Excel empieza en 1 y la primera fila son headers

        // Saltar filas vacías si está habilitado
        if (saltarFilasVacias && this.esFilaVacia(fila)) {
          advertencias.push(`Fila ${numeroFila}: fila vacía, omitida`);
          continue;
        }

        // Normalizar datos (quitar espacios, convertir a string)
        const filaNormalizada = this.normalizarFila(fila);

        // Validar fila
        const validacion = validarEstudiante(filaNormalizada, numeroFila);

        if (validacion.exito) {
          datosValidos.push(validacion.datos);
        } else {
          errores.push({
            fila: validacion.fila,
            errores: validacion.errores,
          });

          // Si NO validarTodo, detener al primer error
          if (!validarTodo) {
            console.log(`[ParseadorExcel] Deteniendo en primera fila con error: ${numeroFila}`);
            advertencias.push(
              `Validación detenida en la primera fila con error (${numeroFila}). Active validarTodo para ver todos los errores.`
            );
            break;
          }

          // Si validarTodo=true, continuar procesando TODAS las filas
          // Solo aplicar maxErrores si está definido y es menor al total de filas
          if (maxErrores && maxErrores < rawData.length && errores.length >= maxErrores) {
            console.log(`[ParseadorExcel] Se alcanzó el máximo de errores (${maxErrores}) en la fila ${numeroFila}`);
            advertencias.push(
              `Se alcanzó el máximo de errores (${maxErrores}). Procesadas ${i + 1} filas de ${rawData.length}. Deteniendo validación.`
            );
            break;
          }
        }
      }

      console.log(`[ParseadorExcel] Procesamiento completado - Válidos: ${datosValidos.length}, Errores: ${errores.length}, Total: ${rawData.length}`);

      return {
        exito: errores.length === 0,
        datos: datosValidos,
        errores: errores,
        advertencias,
        totalFilas: rawData.length,
        filasValidas: datosValidos.length,
        filasInvalidas: errores.length,
      };
    } catch (error) {
      return {
        exito: false,
        datos: [],
        errores: [
          {
            fila: 0,
            errores: [
              `Error al leer archivo: ${error instanceof Error ? error.message : 'Error desconocido'}`,
            ],
          },
        ],
        advertencias: [],
        totalFilas: 0,
        filasValidas: 0,
        filasInvalidas: 0,
      };
    }
  }

  /**
   * Lee un archivo Excel desde una ruta
   */
  static async parsearDesdeArchivo(
    rutaArchivo: string,
    opciones?: OpcionesParseo
  ): Promise<ResultadoParseo> {
    const fs = await import('fs');
    const buffer = fs.readFileSync(rutaArchivo);
    return this.parsearDesdeBuffer(buffer, opciones);
  }

  /**
   * Verifica si una fila está vacía
   */
  private static esFilaVacia(fila: any): boolean {
    return Object.values(fila).every((val) => {
      if (typeof val === 'string') {
        return val.trim() === '';
      }
      return val === null || val === undefined;
    });
  }

  /**
   * Normaliza una fila (trim strings, conversiones)
   */
  private static normalizarFila(fila: any): any {
    const normalizado: any = {};

    for (const [key, value] of Object.entries(fila)) {
      if (typeof value === 'string') {
        normalizado[key] = value.trim();
      } else if (value === null || value === undefined) {
        normalizado[key] = '';
      } else {
        normalizado[key] = String(value);
      }
    }

    return normalizado;
  }

  /**
   * Valida el formato de un archivo
   */
  static esArchivoExcelValido(nombreArchivo: string): boolean {
    const extensionesValidas = ['.xlsx', '.xls', '.csv'];
    const ext = nombreArchivo.toLowerCase().substring(nombreArchivo.lastIndexOf('.'));
    return extensionesValidas.includes(ext);
  }

  /**
   * Obtiene información básica del archivo sin validar
   */
  static async obtenerInfoArchivo(buffer: Buffer): Promise<{
    nombresHojas: string[];
    totalFilas: number;
    encabezados: string[];
  }> {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);

      return {
        nombresHojas: workbook.SheetNames,
        totalFilas: data.length,
        encabezados: data.length > 0 && typeof data[0] === 'object' && data[0] !== null 
          ? Object.keys(data[0]) 
          : [],
      };
    } catch (error) {
      throw new Error(
        `Error al leer archivo: ${error instanceof Error ? error.message : 'Error desconocido'}`
      );
    }
  }
}

/**
 * Función helper para validar rápidamente un archivo
 */
export async function validarArchivoExcel(
  buffer: Buffer
): Promise<{ valido: boolean; mensaje: string; detalles?: any }> {
  try {
    // Verificar que sea un archivo Excel válido
    const info = await ParseadorExcel.obtenerInfoArchivo(buffer);

    if (info.totalFilas === 0) {
      return {
        valido: false,
        mensaje: 'El archivo no contiene datos',
      };
    }

    // Validar estructura
    const estructuraValidacion = validarEstructuraExcel(info.encabezados);

    if (!estructuraValidacion.valido) {
      return {
        valido: false,
        mensaje: 'Estructura del archivo inválida',
        detalles: {
          columnasFaltantes: estructuraValidacion.faltantes,
          columnasExtra: estructuraValidacion.adicionales,
          columnasEsperadas: COLUMNAS_REQUERIDAS,
        },
      };
    }

    return {
      valido: true,
      mensaje: 'Archivo válido',
      detalles: {
        totalFilas: info.totalFilas,
        hojas: info.nombresHojas,
      },
    };
  } catch (error) {
    return {
      valido: false,
      mensaje: `Error al validar archivo: ${error instanceof Error ? error.message : 'Error desconocido'}`,
    };
  }
}
