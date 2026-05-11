-- Schema para Sistema de Gestión de Seguimiento Estudiantil
-- Base de datos SQLite para almacenar cargas y estudiantes

-- Tabla de cargas: registra cada importación de Excel
CREATE TABLE IF NOT EXISTS cargas (
    id TEXT PRIMARY KEY,
    fecha_carga DATETIME DEFAULT CURRENT_TIMESTAMP,
    nombre_archivo TEXT NOT NULL,
    total_registros INTEGER NOT NULL DEFAULT 0,
    estado TEXT CHECK(estado IN ('procesando', 'completado', 'error')) DEFAULT 'procesando',
    mensaje_error TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de estudiantes: almacena los datos de los estudiantes importados
CREATE TABLE IF NOT EXISTS estudiantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    carga_id TEXT NOT NULL,
    
    -- Identificación
    RUT TEXT NOT NULL,
    DV TEXT NOT NULL,
    
    -- Información académica
    UA TEXT,
    FACULTAD TEXT,
    PLAN TEXT,
    ESTADO TEXT,
    ANO_ING TEXT,
    
    -- Datos personales
    AP_PATERNO TEXT,
    AP_MATERNO TEXT,
    NOM1 TEXT,
    NOM2 TEXT,
    
    -- Contacto
    CORREO_PERSONAL TEXT,
    CORREO_INSTIT TEXT,
    CEL TEXT,
    DIRECCION TEXT,
    COMUNA TEXT,
    
    -- Información demográfica
    SEXO TEXT,
    FECHA_NAC TEXT,
    COD_NACIONALIDAD TEXT,
    ESTADO_CIVIL TEXT,
    EDAD TEXT,
    
    -- Información de estudios
    TIPO_ESTUDIO TEXT,
    SEM_I TEXT,
    SEM_F TEXT,
    CARRERA TEXT,
    SEDE TEXT,
    JORNADA TEXT,
    
    -- Metadatos
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key
    FOREIGN KEY (carga_id) REFERENCES cargas(id) ON DELETE CASCADE
);

-- Índices para optimizar búsquedas frecuentes
CREATE INDEX IF NOT EXISTS idx_estudiantes_carga_id ON estudiantes(carga_id);
CREATE INDEX IF NOT EXISTS idx_estudiantes_rut ON estudiantes(RUT);
CREATE INDEX IF NOT EXISTS idx_estudiantes_facultad ON estudiantes(FACULTAD);
CREATE INDEX IF NOT EXISTS idx_estudiantes_carrera ON estudiantes(CARRERA);
CREATE INDEX IF NOT EXISTS idx_estudiantes_ap_paterno ON estudiantes(AP_PATERNO);
CREATE INDEX IF NOT EXISTS idx_estudiantes_ap_materno ON estudiantes(AP_MATERNO);
CREATE INDEX IF NOT EXISTS idx_estudiantes_estado ON estudiantes(ESTADO);
CREATE INDEX IF NOT EXISTS idx_cargas_fecha ON cargas(fecha_carga);

-- Trigger para actualizar updated_at en cargas
CREATE TRIGGER IF NOT EXISTS update_cargas_timestamp 
AFTER UPDATE ON cargas
BEGIN
    UPDATE cargas SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
