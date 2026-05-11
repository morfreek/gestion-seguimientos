# Contexto del Proyecto: Sistema de Gestión y Seguimiento

## 📋 Información General

- **Proyecto**: Sistema de Gestión y Seguimiento de Estudiantes
- **Framework**: Next.js 16.2.6 (App Router) con TypeScript
- **UI**: React-Bootstrap 5.x (sin Tailwind CSS)
- **Base de datos**: SQLite con better-sqlite3
- **Validación**: Zod
- **Parser Excel**: xlsx (SheetJS Community)
- **Idioma**: Completamente en español

## 🎯 Propósito

Sistema web para importar, validar y gestionar datos de estudiantes desde archivos Excel. Permite:
- Importación masiva (hasta 50MB, archivos con 60K+ registros)
- Validación exhaustiva con lógica "todo o nada"
- Visualización de errores con paginación
- Búsqueda y consulta de estudiantes
- Historial de cargas

## 📁 Estructura del Proyecto

```
src/
├── app/                          # App Router de Next.js
│   ├── layout.tsx               # Layout raíz con Navigation
│   ├── page.tsx                 # Home general (no técnico)
│   ├── globals.css              # Estilos globales (tema claro forzado)
│   ├── carga-datos/             # Dashboard del módulo
│   ├── importar/                # Página de importación Excel
│   ├── cargas/                  # Historial de cargas
│   │   └── [id]/               # Detalle de carga individual
│   ├── estudiantes/             # Búsqueda de estudiantes
│   └── api/                     # API Routes
│       ├── cargas/             # CRUD de cargas
│       │   ├── route.ts        # GET /api/cargas (lista)
│       │   ├── [id]/route.ts   # GET /api/cargas/:id (detalle)
│       │   └── import/route.ts # POST /api/cargas/import
│       └── estudiantes/        # CRUD de estudiantes
│           ├── route.ts        # GET /api/estudiantes (búsqueda)
│           └── [rut]/route.ts  # GET /api/estudiantes/:rut
│
├── components/                  # Componentes reutilizables
│   ├── Navigation.tsx          # Barra de navegación superior
│   ├── Breadcrumbs.tsx         # Navegación contextual
│   ├── FileUpload.tsx          # Componente controlado de carga
│   ├── DataTable.tsx           # Tabla con paginación
│   ├── SearchFilters.tsx       # Filtros de búsqueda
│   └── icons.tsx               # Exportaciones de react-icons/fi
│
├── lib/                         # Lógica de negocio
│   ├── db/                     # Base de datos SQLite
│   │   ├── connection.ts       # Singleton de conexión
│   │   ├── schema.sql          # Esquema de BD
│   │   ├── migrations.ts       # Sistema de migraciones
│   │   └── queries.ts          # CargaQueries y EstudianteQueries
│   │
│   ├── validators/             # Validadores con Zod
│   │   └── estudianteSchema.ts # Schema de 27 campos + validación RUT
│   │
│   ├── parsers/                # Parsers de archivos
│   │   └── excelParser.ts      # ParseadorExcel con xlsx
│   │
│   └── services/               # Servicios de negocio
│       └── importService.ts    # Orquestación de importación
│
└── data/                        # Base de datos (gitignored)
    └── gestion-seguimiento.db  # SQLite en modo WAL
```

## 🏗️ Arquitectura y Decisiones Técnicas

### Base de Datos

**SQLite con better-sqlite3**
- Modo WAL (Write-Ahead Logging) para mejor concurrencia
- Singleton pattern para conexión única
- Sistema de migraciones con control de versión
- Índices en RUT, DV, carga_id

**Tablas:**
```sql
cargas:
  - id (UUID)
  - nombre_archivo
  - total_registros
  - estado (procesando | completada | error)
  - fecha_carga
  - mensaje_error (opcional)

estudiantes:
  - rut (PRIMARY KEY, 7-8 dígitos)
  - dv (0-9 o K)
  - carga_id (FK a cargas)
  - 27 campos de datos de estudiante
  - fecha_creacion
  - fecha_actualizacion
```

### Validación de RUT Chileno

**Algoritmo implementado:**
1. Limpia formato (quita puntos y guiones)
2. Valida formato básico: 7-8 dígitos + DV
3. Calcula dígito verificador con módulo 11
4. Compara DV calculado con ingresado

**Detección inteligente de formato:**
- Si columna RUT tiene 7-8 dígitos → Ya está separado del DV
- Si tiene 8-9 caracteres y último es K o dígito → Incluye DV, hacer slice
- Evita eliminar dígitos incorrectamente

### Importación Excel

**Flujo de importación (todo o nada):**
1. Usuario selecciona archivo (hasta 50MB)
2. `POST /api/cargas/import` recibe FormData
3. `ParseadorExcel.parsearDesdeBuffer()` procesa el archivo:
   - Valida estructura (columnas requeridas)
   - Valida TODAS las filas (sin límite de errores)
   - Retorna datos válidos + errores encontrados
4. `ServicioImportacion.importarDesdeBuffer()`:
   - Si hay ANY error → NO importa nada
   - Si 100% válido → Importa en lotes de 1000
5. Respuesta:
   - 200: Importación exitosa
   - 422: Errores de validación (con lista completa)

**Características:**
- Validación completa antes de importar
- No hay límite de errores (analiza todo el archivo)
- Procesamiento por lotes para eficiencia
- Soporte .xlsx, .xls, .csv

### UI y Diseño

**Principios:**
- **Minimalista**: Máximo aprovechamiento de espacio
- **Container fluid**: Siempre usa todo el ancho de pantalla
- **Compact**: py-2, mb-2, h3-h4 para títulos
- **Size small**: Todos los Form.Control y Button en size="sm"
- **Tema claro forzado**: `data-bs-theme="light"` en html element
- **React-Bootstrap ONLY**: No se usa Tailwind CSS

**Componentes:**
- `FileUpload`: Componente controlado (recibe selectedFile como prop)
- `DataTable`: Paginación del lado del cliente
- `Navigation`: Detecta módulo activo con pathname.startsWith()
- `Breadcrumbs`: Usa Next.js Link con linkAs prop

### Paginación de Errores

**Problema resuelto**: Archivos con 60K+ errores congelaban el navegador

**Solución:**
- Modal con paginación de 100 errores por página
- Calcula páginas dinámicamente: `Math.ceil(total / 100)`
- Controles: First, Previous, Números (con ellipsis), Next, Last
- Slice de array: `errores.slice((page-1)*100, page*100)`
- Resetea a página 1 al abrir modal

**Visualización:**
- Badge con número de fila
- Lista de errores con valores resaltados en amarillo
- Formato: `campo: mensaje (valor: "12345")`
- Botón de descarga genera archivo .txt con todos los errores

## 🔧 Convenciones de Código

### Nomenclatura (Español)

**Variables y funciones:**
```typescript
// ✅ Correcto
const estudiante = {...};
function validarRut(rut: string) {}
const resultadoParseo = {...};

// ❌ Incorrecto
const student = {...};
function validateRut(rut: string) {}
const parseResult = {...};
```

**Interfaces y tipos:**
```typescript
interface ResultadoParseo {
  exito: boolean;
  datos: EstudianteExcelData[];
  errores: ErrorParseo[];
  advertencias: string[];
  totalFilas: number;
  filasValidas: number;
  filasInvalidas: number;
}
```

### Patrones de Estado

**Componente controlado:**
```typescript
// FileUpload es controlado desde el padre
<FileUpload
  selectedFile={selectedFile}  // Estado del padre
  onFileSelect={handleFileSelect}  // Actualiza padre
  onClear={handleClear}  // Resetea padre
/>
```

**Reseteo completo:**
```typescript
// Al hacer "Intentar de Nuevo"
setResult(null);
setSelectedFile(null);
setError(null);
handleClear();  // Resetea input file
```

### Manejo de Errores

**API Routes:**
```typescript
// Error 422 para validación fallida
if (errores.length > 0) {
  return NextResponse.json(
    { exito: false, mensaje: "...", detalles: {...} },
    { status: 422 }
  );
}
```

**Cliente:**
```typescript
// Detectar error 422 específicamente
if (response.status === 422) {
  setResult(data);  // Mostrar errores, no lanzar exception
}
```

## 🐛 Problemas Resueltos

### 1. Slice indiscriminado de RUT
**Problema**: `slice(0, -1)` eliminaba último dígito sin verificar si era DV
**Solución**: Detección inteligente con regex antes de slice

### 2. Solo 87 de 60K registros procesados
**Problema**: `maxErrores = 1000` detenía validación prematuramente
**Solución**: Eliminado límite por defecto, validación completa

### 3. Modal de errores congelaba navegador
**Problema**: Renderizar 60K elementos de una vez
**Solución**: Paginación con 100 errores por página

### 4. Botón "Intentar de Nuevo" no limpiaba archivo
**Problema**: FileUpload tenía estado interno independiente
**Solución**: Convertido a componente controlado

### 5. Errores no mostraban valores problemáticos
**Problema**: Solo mostraba mensaje, sin contexto
**Solución**: Captura valor original en validarEstudiante()

### 6. Resumen no se visualizaba con errores 422
**Problema**: Response !ok lanzaba exception antes de setResult
**Solución**: Manejo específico de status 422

## 📊 Flujos Principales

### Flujo de Importación Exitosa

```
Usuario → Selecciona archivo → FileUpload
         ↓
    handleImport() → POST /api/cargas/import
         ↓
    ParseadorExcel → Validar 100% registros
         ↓
    Todo válido? → SÍ → ServicioImportacion
         ↓
    Crear registro carga → Importar por lotes
         ↓
    200 OK → Mostrar resumen → Redirigir a /cargas
```

### Flujo de Validación Fallida

```
Usuario → Selecciona archivo → FileUpload
         ↓
    handleImport() → POST /api/cargas/import
         ↓
    ParseadorExcel → Validar TODOS los registros
         ↓
    Errores encontrados? → SÍ
         ↓
    422 Unprocessable Entity
         ↓
    Mostrar resumen estadístico + Modal paginado
         ↓
    Usuario puede descargar .txt con todos los errores
```

## 📝 Campos de Estudiante (27 campos)

**Requeridos (2):**
- RUT (7-8 dígitos)
- DV (0-9 o K)

**Opcionales (25):**
- UA, FACULTAD, PLAN, ESTADO, ANO_ING
- AP_PATERNO, AP_MATERNO, NOM1, NOM2
- CORREO_PERSONAL, CORREO_INSTIT
- SEXO, FECHA_NAC, COD_NACIONALIDAD
- TIPO_ESTUDIO, SEM_I, SEM_F
- CARRERA, SEDE, JORNADA
- DIRECCION, CEL, COMUNA
- ESTADO_CIVIL, EDAD

**Validaciones especiales:**
- RUT: Dígito verificador con algoritmo módulo 11
- CORREO_*: Formato email estándar
- DV: Solo 0-9 o K (mayúscula)

## 🚀 Comandos Útiles

```bash
# Desarrollo
npm run dev          # Inicia servidor desarrollo en puerto 3000

# Producción
npm run build        # Compila proyecto (verifica errores)
npm start            # Inicia servidor producción

# Git
git status           # Ver cambios
git add .            # Agregar todos los cambios
git commit -m "..."  # Commit
git push origin desarrollo  # Push a rama desarrollo
```

## 🔐 Variables de Entorno

Actualmente no hay variables de entorno configuradas. La aplicación usa:
- Base de datos local en `./data/gestion-seguimiento.db`
- Puerto por defecto de Next.js (3000)

## 📌 Estado Actual (Mayo 2026)

**Rama**: `desarrollo`
**Último commit**: `c787d0b` - "feat: sistema completo de gestión y seguimiento con importación Excel"

**Funcionalidades completadas:**
✅ Importación Excel con validación completa
✅ Validador RUT chileno
✅ Paginación de errores (100 por página)
✅ Modal de errores con descarga
✅ Visualización de valores en errores
✅ Componente FileUpload controlado
✅ Navegación con breadcrumbs
✅ Búsqueda de estudiantes con filtros
✅ Historial de cargas
✅ Detalle de carga individual
✅ Base de datos SQLite con migraciones
✅ 5 API endpoints RESTful
✅ Diseño minimalista y responsive
✅ Tema claro forzado

**Pendiente/Futuras mejoras:**
- Autenticación y autorización
- Exportación de datos a Excel
- Edición de registros de estudiantes
- Soft delete en lugar de eliminación física
- Logs de auditoría
- Tests unitarios e integración
- Despliegue en producción

## 💡 Notas para Claude

1. **Siempre usar español** en código, variables, comentarios
2. **Componentes controlados** para formularios complejos
3. **Validación exhaustiva** antes de cualquier escritura en BD
4. **Paginación** para listas grandes (100 items por página)
5. **Size="sm"** en TODOS los Form.Control y Button
6. **Container fluid** en TODAS las páginas
7. **React-Bootstrap ONLY**, no usar Tailwind
8. **Error 422** para validación fallida (no 400)
9. **Build antes de commit** para verificar errores TypeScript
10. **FileUpload es controlado**, no tiene estado interno

## 📚 Dependencias Principales

```json
{
  "next": "16.2.6",
  "react": "19",
  "react-bootstrap": "^2.10.7",
  "bootstrap": "^5.3.3",
  "better-sqlite3": "^12.2.0",
  "zod": "^3.24.1",
  "xlsx": "^0.18.5",
  "uuid": "^11.0.5",
  "react-icons": "^5.4.0"
}
```

## 🎨 Paleta de Colores (Bootstrap)

- **Primary**: Azul (botones principales, badges)
- **Danger**: Rojo (errores, botones eliminar)
- **Warning**: Amarillo (advertencias)
- **Success**: Verde (éxito)
- **Light**: Gris claro (fondos)
- **Dark**: Negro (textos)

---

**Última actualización**: 11 de mayo de 2026
**Autor**: Sistema de Gestión y Seguimiento - Desarrollo
