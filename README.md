# Sistema de Gestión de Seguimiento Estudiantil

Sistema web desarrollado con Next.js para importar, gestionar y consultar datos de estudiantes desde archivos Excel, con almacenamiento en SQLite y capacidad offline.

## 🚀 Características

- ✅ **Importación de Excel**: Carga archivos .xlsx, .xls o .csv con validación automática
- ✅ **Validación de Datos**: RUT chileno con dígito verificador, correos electrónicos, campos requeridos
- ✅ **Base de Datos SQLite**: Almacenamiento local con identificador único por carga
- ✅ **Procesamiento por Lotes**: Manejo eficiente de archivos grandes (50K+ registros)
- ✅ **Búsqueda Avanzada**: Filtros por RUT, nombre, facultad, carrera, estado
- ✅ **Historial de Cargas**: Visualización de todas las importaciones realizadas
- ✅ **UI Responsiva**: Interfaz con Bootstrap 5 y react-icons
- ✅ **Preparado para Escalabilidad**: Arquitectura lista para migración a servidor web

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn

## 🏃‍♂️ Ejecución

### Modo Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

### Modo Producción

```bash
# Construir
npm run build

# Ejecutar
npm start
```

## 📊 Estructura de Datos Esperada en Excel

El archivo Excel debe contener las siguientes columnas (primera fila = encabezados):

### Obligatorias
- **RUT**: Número de RUT sin puntos ni guión (7-8 dígitos)
- **DV**: Dígito verificador (0-9 o K)

### Opcionales
- UA, FACULTAD, PLAN, ESTADO, ANO_ING
- AP_PATERNO, AP_MATERNO, NOM1, NOM2
- CORREO_PERSONAL, CORREO_INSTIT
- SEXO, FECHA_NAC, COD_NACIONALIDAD, ESTADO_CIVIL, EDAD
- TIPO_ESTUDIO, SEM_I, SEM_F
- CARRERA, SEDE, JORNADA
- DIRECCION, CEL, COMUNA

## 🔍 Funcionalidades Principales

### 1. Importar Datos (`/importar`)
- Arrastra y suelta o selecciona un archivo Excel
- Validación automática de estructura y datos
- Feedback detallado de errores por fila

### 2. Historial de Cargas (`/cargas`)
- Lista de todas las importaciones
- Estados: Procesando, Completado, Error
- Detalles por carga con total de registros

### 3. Búsqueda de Estudiantes (`/estudiantes`)
- Filtros múltiples: RUT, nombre, facultad, carrera, estado
- Paginación eficiente
- Vista detallada por estudiante en modal

## 📚 Tecnologías Utilizadas

- **Next.js 14+** - Framework React con App Router
- **TypeScript** - Tipado estático
- **Bootstrap 5** - Framework CSS
- **react-bootstrap** - Componentes React de Bootstrap
- **react-icons** - Iconos (Feather Icons)
- **better-sqlite3** - Base de datos SQLite nativa
- **xlsx** (SheetJS) - Lectura de archivos Excel
- **zod** - Validación de esquemas
- **uuid** - Generación de IDs únicos

## 🤖 Trabajando con IA (Claude/Copilot)

Este proyecto incluye un archivo `CONTEXTO_PROYECTO.md` con toda la arquitectura, decisiones técnicas y convenciones del código. 

### Cómo usar el contexto

Al iniciar una conversación con Claude sobre este proyecto, comienza con:

```
"Lee el archivo CONTEXTO_PROYECTO.md para entender el proyecto antes de hacer cambios"
```

### Ejemplos de uso efectivo

**Para nuevas funcionalidades:**
```
"Revisa CONTEXTO_PROYECTO.md y luego agrega un botón para exportar estudiantes a Excel"
```

**Para correcciones:**
```
"Consulta CONTEXTO_PROYECTO.md sección 'Problemas Resueltos' y arregla el bug en X"
```

**Para mantener coherencia:**
```
"Según CONTEXTO_PROYECTO.md, crea un nuevo componente siguiendo las convenciones del proyecto"
```

### Ventajas

✅ **Ahorra tiempo** - Claude entiende el proyecto en minutos, no horas  
✅ **Mantiene consistencia** - Sigue las convenciones establecidas  
✅ **Evita errores repetidos** - Conoce problemas ya resueltos  
✅ **Decisiones documentadas** - Entiende el "por qué" de cada elección técnica  

### Actualizar el contexto

Si realizas cambios arquitectónicos importantes, actualiza `CONTEXTO_PROYECTO.md` para mantener la documentación al día.

---

**Última actualización**: Mayo 2026

