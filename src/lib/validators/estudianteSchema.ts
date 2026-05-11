import { z } from 'zod';

/**
 * Validador de RUT chileno
 */
function validarRut(rut: string): boolean {
  // Limpiar RUT (quitar puntos y guiones)
  const rutLimpio = rut.replace(/[.-]/g, '').toUpperCase();
  
  // Validar formato básico
  if (!/^\d{7,8}[0-9K]$/.test(rutLimpio)) {
    return false;
  }
  
  // Separar número y dígito verificador
  const numero = rutLimpio.slice(0, -1);
  const dvIngresado = rutLimpio.slice(-1);
  
  // Calcular dígito verificador
  let suma = 0;
  let multiplicador = 2;
  
  for (let i = numero.length - 1; i >= 0; i--) {
    suma += parseInt(numero[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  
  const resto = suma % 11;
  const dvCalculado = resto === 0 ? '0' : resto === 1 ? 'K' : String(11 - resto);
  
  return dvIngresado === dvCalculado;
}

/**
 * Schema de validación para estudiante (datos de Excel)
 */
export const estudianteExcelSchema = z.object({
  RUT: z.string()
    .min(1, 'RUT es requerido')
    .transform((val) => {
      // Limpiar formato (quitar puntos y guiones)
      const limpio = val.replace(/[.-]/g, '').trim();
      
      // Si ya tiene 7-8 dígitos numéricos, asumir que ya está separado del DV
      if (/^\d{7,8}$/.test(limpio)) {
        return limpio;
      }
      
      // Si tiene 8-9 caracteres y el último es K o dígito, asumir que incluye DV
      if (/^\d{7,8}[0-9K]$/i.test(limpio)) {
        return limpio.slice(0, -1);
      }
      
      // En cualquier otro caso, retornar tal cual para que falle en refine
      return limpio;
    })
    .refine((val) => /^\d{7,8}$/.test(val), {
      message: 'RUT debe contener 7 u 8 dígitos numéricos',
    }),
  
  DV: z.string()
    .min(1, 'DV es requerido')
    .transform((val) => val.trim().toUpperCase())
    .refine((val) => /^[0-9K]$/.test(val), {
      message: 'DV debe ser un dígito (0-9) o la letra K',
    }),
  
  UA: z.string().optional().transform((val) => val || undefined),
  FACULTAD: z.string().optional().transform((val) => val || undefined),
  PLAN: z.string().optional().transform((val) => val || undefined),
  ESTADO: z.string().optional().transform((val) => val || undefined),
  ANO_ING: z.string().optional().transform((val) => val || undefined),
  
  AP_PATERNO: z.string().optional().transform((val) => val || undefined),
  AP_MATERNO: z.string().optional().transform((val) => val || undefined),
  NOM1: z.string().optional().transform((val) => val || undefined),
  NOM2: z.string().optional().transform((val) => val || undefined),
  
  CORREO_PERSONAL: z.string()
    .optional()
    .transform((val) => val || undefined)
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: 'Correo personal debe tener formato válido' }
    ),
  
  CORREO_INSTIT: z.string()
    .optional()
    .transform((val) => val || undefined)
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: 'Correo institucional debe tener formato válido' }
    ),
  
  CEL: z.string().optional().transform((val) => val || undefined),
  DIRECCION: z.string().optional().transform((val) => val || undefined),
  COMUNA: z.string().optional().transform((val) => val || undefined),
  
  SEXO: z.string().optional().transform((val) => val || undefined),
  FECHA_NAC: z.string().optional().transform((val) => val || undefined),
  COD_NACIONALIDAD: z.string().optional().transform((val) => val || undefined),
  ESTADO_CIVIL: z.string().optional().transform((val) => val || undefined),
  EDAD: z.string().optional().transform((val) => val || undefined),
  
  TIPO_ESTUDIO: z.string().optional().transform((val) => val || undefined),
  SEM_I: z.string().optional().transform((val) => val || undefined),
  SEM_F: z.string().optional().transform((val) => val || undefined),
  CARRERA: z.string().optional().transform((val) => val || undefined),
  SEDE: z.string().optional().transform((val) => val || undefined),
  JORNADA: z.string().optional().transform((val) => val || undefined),
}).refine(
  (data) => {
    // Validar RUT completo (número + DV)
    const rutCompleto = data.RUT + data.DV;
    return validarRut(rutCompleto);
  },
  {
    message: 'RUT inválido (dígito verificador no coincide)',
    path: ['RUT'],
  }
);

/**
 * Tipo inferido del schema
 */
export type EstudianteExcelData = z.infer<typeof estudianteExcelSchema>;

/**
 * Columnas esperadas en el archivo Excel
 */
export const COLUMNAS_REQUERIDAS = [
  'RUT',
  'DV',
  'UA',
  'FACULTAD',
  'PLAN',
  'ESTADO',
  'ANO_ING',
  'AP_PATERNO',
  'AP_MATERNO',
  'NOM1',
  'NOM2',
  'CORREO_PERSONAL',
  'CORREO_INSTIT',
  'SEXO',
  'FECHA_NAC',
  'COD_NACIONALIDAD',
  'TIPO_ESTUDIO',
  'SEM_I',
  'SEM_F',
  'CARRERA',
  'SEDE',
  'JORNADA',
  'DIRECCION',
  'CEL',
  'COMUNA',
  'ESTADO_CIVIL',
  'EDAD',
];

/**
 * Valida que un objeto tenga todas las columnas requeridas
 */
export function validarEstructuraExcel(headers: string[]): {
  valido: boolean;
  faltantes: string[];
  adicionales: string[];
} {
  const headersSet = new Set(headers);
  const requeridosSet = new Set(COLUMNAS_REQUERIDAS);

  const faltantes = COLUMNAS_REQUERIDAS.filter((col) => !headersSet.has(col));
  const adicionales = headers.filter((col) => !requeridosSet.has(col));

  return {
    valido: faltantes.length === 0,
    faltantes,
    adicionales,
  };
}

/**
 * Valida un estudiante y retorna resultado
 */
export function validarEstudiante(
  datos: any,
  fila: number
): { exito: true; datos: EstudianteExcelData } | { exito: false; errores: string[]; fila: number } {
  try {
    const resultado = estudianteExcelSchema.parse(datos);
    return { exito: true, datos: resultado };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errores = error.issues.map((err) => {
        const campo = err.path.join('.');
        const valorOriginal = err.path.length > 0 ? datos[err.path[0]] : undefined;
        
        // Formatear el valor para mostrar
        let valorMostrar = '';
        if (valorOriginal !== undefined && valorOriginal !== null && valorOriginal !== '') {
          const valorStr = String(valorOriginal).trim();
          if (valorStr.length > 50) {
            valorMostrar = ` (valor: "${valorStr.substring(0, 47)}...")`;
          } else if (valorStr.length > 0) {
            valorMostrar = ` (valor: "${valorStr}")`;
          } else {
            valorMostrar = ' (valor: vacío)';
          }
        } else {
          valorMostrar = ' (valor: vacío o nulo)';
        }
        
        return `${campo}: ${err.message}${valorMostrar}`;
      });
      return { exito: false, errores, fila };
    }
    return { exito: false, errores: ['Error desconocido de validación'], fila };
  }
}
