# Refactorización al Español

## Resumen de Cambios

La aplicación ha sido completamente refactorizada para usar nombres en español en todo el código, siguiendo las convenciones de la columnas de la base de datos que ya estaban en español.

## Interfaces y Tipos

### Parseo de Excel

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `ParseResult` | `ResultadoParseo` |
| `ParseError` | `ErrorParseo` |
| `ParserOptions` | `OpcionesParseo` |

### Importación

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `ImportResult` | `ResultadoImportacion` |
| `ImportOptions` | `OpcionesImportacion` |
| `ProgressCallback` | `CallbackProgreso` |

## Clases

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `ExcelParser` | `ParseadorExcel` |
| `ImportService` | `ServicioImportacion` |

## Métodos de Clases

### ParseadorExcel (antes ExcelParser)

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `parseFromBuffer()` | `parsearDesdeBuffer()` |
| `parseFromFile()` | `parsearDesdeArchivo()` |
| `isEmptyRow()` | `esFilaVacia()` |
| `normalizeRow()` | `normalizarFila()` |
| `isValidExcelFile()` | `esArchivoExcelValido()` |
| `getFileInfo()` | `obtenerInfoArchivo()` |

### ServicioImportacion (antes ImportService)

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `importFromBuffer()` | `importarDesdeBuffer()` |
| `importFromFile()` | `importarDesdeArchivo()` |
| `getCarga()` | `obtenerCarga()` |
| `getEstadisticasCarga()` | `obtenerEstadisticasCarga()` |
| `listarCargas()` | `listarCargas()` (sin cambio) |
| `contarCargas()` | `contarCargas()` (sin cambio) |
| `eliminarCarga()` | `eliminarCarga()` (sin cambio) |
| `validarArchivo()` | `validarArchivo()` (sin cambio) |

## Propiedades de Objetos

### Resultados de Operaciones

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `success` | `exito` |
| `data` | `datos` |
| `errors` | `errores` |
| `warnings` | `advertencias` |
| `valid` | `valido` |
| `missing` | `faltantes` |
| `extra` | `adicionales` |

### Opciones de Configuración

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `batchSize` | `tamanioLote` |
| `validateAll` | `validarTodo` |
| `stopOnError` | `detenerEnError` |
| `skipEmptyRows` | `saltarFilasVacias` |
| `maxErrors` | `maxErrores` |

### Paginación

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `limit` | `limite` |
| `offset` | `desplazamiento` |
| `hasMore` | `hayMas` |

### Callbacks y Eventos

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `onProgress` | `alProgreso` |

## Instancias Singleton

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `importService` | `servicioImportacion` |

## Propiedades Internas de Clases

| Nombre Original | Nombre Traducido |
|----------------|------------------|
| `cargaQueries` | `consultasCargas` |
| `estudianteQueries` | `consultasEstudiantes` |

## Archivos Modificados

### Backend (Lógica de Negocio)

1. **src/lib/validators/estudianteSchema.ts**
   - Función `validarEstructuraExcel()`: propiedades `valid` → `valido`, `missing` → `faltantes`, `extra` → `adicionales`
   - Función `validarEstudiante()`: parámetro `data` → `datos`, propiedades `success` → `exito`, `errors` → `errores`

2. **src/lib/parsers/excelParser.ts**
   - Interfaces traducidas: `ParseResult` → `ResultadoParseo`, `ParseError` → `ErrorParseo`, `ParserOptions` → `OpcionesParseo`
   - Clase `ExcelParser` → `ParseadorExcel` con todos sus métodos traducidos
   - Todas las propiedades de los objetos de retorno traducidas

3. **src/lib/services/importService.ts**
   - Interfaces traducidas: `ImportResult` → `ResultadoImportacion`, `ImportOptions` → `OpcionesImportacion`, `ProgressCallback` → `CallbackProgreso`
   - Clase `ImportService` → `ServicioImportacion` con todos sus métodos traducidos
   - Instancia singleton `importService` → `servicioImportacion`

### API Routes

4. **src/app/api/cargas/import/route.ts**
   - Actualizado para usar `servicioImportacion.importarDesdeBuffer()`
   - Opciones: `tamanioLote`, `validarTodo`, `detenerEnError`
   - Respuesta: `exito`, `mensaje`, `detalles`

5. **src/app/api/cargas/route.ts**
   - Actualizado para usar `servicioImportacion.listarCargas()` y `contarCargas()`
   - Paginación: `limite`, `desplazamiento`, `hayMas`

6. **src/app/api/cargas/[id]/route.ts**
   - Actualizado para usar `servicioImportacion.obtenerEstadisticasCarga()` y `obtenerCarga()`
   - Paginación: `limite`, `desplazamiento`, `hayMas`

### Frontend (Páginas)

7. **src/app/importar/page.tsx**
   - Actualizado para leer `resultado.exito` en lugar de `resultado.success`
   - Actualizado para leer `resultado.detalles.advertencias` en lugar de `warnings`

8. **src/app/cargas/page.tsx**
   - Estado de paginación: `limite`, `desplazamiento`
   - Lectura de respuesta API con propiedades traducidas

9. **src/app/cargas/[id]/page.tsx**
   - Estado de paginación: `limite`, `desplazamiento`
   - Actualizado para usar las nuevas propiedades en todas las llamadas

10. **src/app/estudiantes/page.tsx**
    - Estado de paginación: `limite`, `desplazamiento`
    - Actualizado para usar las nuevas propiedades en filtros y búsqueda

## Compatibilidad

### No Afectados por el Cambio

Los siguientes elementos **NO** fueron modificados y mantienen sus nombres originales:

- **Nombres de campos de base de datos**: `RUT`, `DV`, `AP_PATERNO`, `CORREO_PERSONAL`, etc. (ya estaban en español)
- **Nombres de tablas**: `cargas`, `estudiantes`
- **Interfaces de datos**: `Carga`, `Estudiante`, `EstudianteExcelData`
- **Componentes React**: `FileUpload`, `DataTable`, `SearchFilters`, `Navigation`
- **Rutas de la aplicación**: `/importar`, `/cargas`, `/estudiantes`

## Beneficios de la Refactorización

1. **Consistencia lingüística**: Todo el código ahora está en español, igual que los campos de la base de datos
2. **Mejor comprensión**: Los nombres en español son más naturales para desarrolladores hispanohablantes
3. **Mantenibilidad**: Código más fácil de entender y mantener para el equipo
4. **Documentación coherente**: La documentación y el código usan el mismo idioma

## Migración de Código Existente

Si tienes código que usaba las versiones anteriores, aquí están las migraciones más comunes:

### Importar Archivo

**Antes:**
```typescript
const result = await importService.importFromBuffer(buffer, filename, {
  batchSize: 1000,
  validateAll: true,
  stopOnError: false
});

if (result.success) {
  console.log(result.data);
}
```

**Después:**
```typescript
const resultado = await servicioImportacion.importarDesdeBuffer(buffer, filename, {
  tamanioLote: 1000,
  validarTodo: true,
  detenerEnError: false
});

if (resultado.exito) {
  console.log(resultado.datos);
}
```

### Parsear Excel

**Antes:**
```typescript
const parseResult = await ExcelParser.parseFromBuffer(buffer);
if (parseResult.success) {
  console.log(parseResult.data);
} else {
  console.error(parseResult.errors);
}
```

**Después:**
```typescript
const resultadoParseo = await ParseadorExcel.parsearDesdeBuffer(buffer);
if (resultadoParseo.exito) {
  console.log(resultadoParseo.datos);
} else {
  console.error(resultadoParseo.errores);
}
```

### Consultar Paginación de API

**Antes:**
```typescript
const response = await fetch(`/api/cargas?limit=50&offset=0`);
const data = await response.json();
console.log(data.paginacion.hasMore);
```

**Después:**
```typescript
const response = await fetch(`/api/cargas?limit=50&offset=0`);
const data = await response.json();
console.log(data.paginacion.hayMas);
```

## Validación

Todos los cambios han sido validados mediante:
- ✅ Compilación exitosa de TypeScript
- ✅ Build de producción exitoso
- ✅ Todas las rutas compiladas correctamente
- ✅ No hay errores de tipo
- ✅ Estructura de base de datos no modificada

---

**Fecha de refactorización**: Mayo 2026  
**Versión**: 1.0.0
