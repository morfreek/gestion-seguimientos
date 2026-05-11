import Database from 'better-sqlite3';
import { getDb } from './connection';

/**
 * Tipos de datos para las entidades
 */
export interface Carga {
  id: string;
  fecha_carga: string;
  nombre_archivo: string;
  total_registros: number;
  estado: 'procesando' | 'completado' | 'error';
  mensaje_error?: string;
  created_at: string;
  updated_at: string;
}

export interface Estudiante {
  id?: number;
  carga_id: string;
  RUT: string;
  DV: string;
  UA?: string;
  FACULTAD?: string;
  PLAN?: string;
  ESTADO?: string;
  ANO_ING?: string;
  AP_PATERNO?: string;
  AP_MATERNO?: string;
  NOM1?: string;
  NOM2?: string;
  CORREO_PERSONAL?: string;
  CORREO_INSTIT?: string;
  CEL?: string;
  DIRECCION?: string;
  COMUNA?: string;
  SEXO?: string;
  FECHA_NAC?: string;
  COD_NACIONALIDAD?: string;
  ESTADO_CIVIL?: string;
  EDAD?: string;
  TIPO_ESTUDIO?: string;
  SEM_I?: string;
  SEM_F?: string;
  CARRERA?: string;
  SEDE?: string;
  JORNADA?: string;
  created_at?: string;
}

/**
 * Queries para la tabla de cargas
 */
export class CargaQueries {
  private db: Database.Database;

  constructor(db?: Database.Database) {
    this.db = db || getDb();
  }

  /**
   * Crea una nueva carga
   */
  create(carga: Omit<Carga, 'created_at' | 'updated_at'>): Carga {
    const stmt = this.db.prepare(`
      INSERT INTO cargas (id, nombre_archivo, total_registros, estado, mensaje_error)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      carga.id,
      carga.nombre_archivo,
      carga.total_registros,
      carga.estado,
      carga.mensaje_error || null
    );

    return this.findById(carga.id)!;
  }

  /**
   * Encuentra una carga por ID
   */
  findById(id: string): Carga | undefined {
    const stmt = this.db.prepare('SELECT * FROM cargas WHERE id = ?');
    return stmt.get(id) as Carga | undefined;
  }

  /**
   * Lista todas las cargas con paginación
   */
  list(limit: number = 50, offset: number = 0): Carga[] {
    const stmt = this.db.prepare(`
      SELECT * FROM cargas 
      ORDER BY fecha_carga DESC 
      LIMIT ? OFFSET ?
    `);
    return stmt.all(limit, offset) as Carga[];
  }

  /**
   * Cuenta el total de cargas
   */
  count(): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM cargas');
    const result = stmt.get() as { count: number };
    return result.count;
  }

  /**
   * Actualiza el estado de una carga
   */
  updateEstado(id: string, estado: Carga['estado'], mensajeError?: string): void {
    const stmt = this.db.prepare(`
      UPDATE cargas 
      SET estado = ?, mensaje_error = ?
      WHERE id = ?
    `);
    stmt.run(estado, mensajeError || null, id);
  }

  /**
   * Actualiza el total de registros de una carga
   */
  updateTotalRegistros(id: string, total: number): void {
    const stmt = this.db.prepare(`
      UPDATE cargas 
      SET total_registros = ?
      WHERE id = ?
    `);
    stmt.run(total, id);
  }

  /**
   * Elimina una carga (y sus estudiantes por CASCADE)
   */
  delete(id: string): void {
    const stmt = this.db.prepare('DELETE FROM cargas WHERE id = ?');
    stmt.run(id);
  }
}

/**
 * Queries para la tabla de estudiantes
 */
export class EstudianteQueries {
  private db: Database.Database;

  constructor(db?: Database.Database) {
    this.db = db || getDb();
  }

  /**
   * Inserta un estudiante
   */
  create(estudiante: Estudiante): number {
    const stmt = this.db.prepare(`
      INSERT INTO estudiantes (
        carga_id, RUT, DV, UA, FACULTAD, PLAN, ESTADO, ANO_ING,
        AP_PATERNO, AP_MATERNO, NOM1, NOM2,
        CORREO_PERSONAL, CORREO_INSTIT, CEL, DIRECCION, COMUNA,
        SEXO, FECHA_NAC, COD_NACIONALIDAD, ESTADO_CIVIL, EDAD,
        TIPO_ESTUDIO, SEM_I, SEM_F, CARRERA, SEDE, JORNADA
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?
      )
    `);

    const result = stmt.run(
      estudiante.carga_id,
      estudiante.RUT,
      estudiante.DV,
      estudiante.UA,
      estudiante.FACULTAD,
      estudiante.PLAN,
      estudiante.ESTADO,
      estudiante.ANO_ING,
      estudiante.AP_PATERNO,
      estudiante.AP_MATERNO,
      estudiante.NOM1,
      estudiante.NOM2,
      estudiante.CORREO_PERSONAL,
      estudiante.CORREO_INSTIT,
      estudiante.CEL,
      estudiante.DIRECCION,
      estudiante.COMUNA,
      estudiante.SEXO,
      estudiante.FECHA_NAC,
      estudiante.COD_NACIONALIDAD,
      estudiante.ESTADO_CIVIL,
      estudiante.EDAD,
      estudiante.TIPO_ESTUDIO,
      estudiante.SEM_I,
      estudiante.SEM_F,
      estudiante.CARRERA,
      estudiante.SEDE,
      estudiante.JORNADA
    );

    return Number(result.lastInsertRowid);
  }

  /**
   * Inserta múltiples estudiantes (batch)
   */
  createBatch(estudiantes: Estudiante[]): number {
    const stmt = this.db.prepare(`
      INSERT INTO estudiantes (
        carga_id, RUT, DV, UA, FACULTAD, PLAN, ESTADO, ANO_ING,
        AP_PATERNO, AP_MATERNO, NOM1, NOM2,
        CORREO_PERSONAL, CORREO_INSTIT, CEL, DIRECCION, COMUNA,
        SEXO, FECHA_NAC, COD_NACIONALIDAD, ESTADO_CIVIL, EDAD,
        TIPO_ESTUDIO, SEM_I, SEM_F, CARRERA, SEDE, JORNADA
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?
      )
    `);

    const insertMany = this.db.transaction((estudiantes: Estudiante[]) => {
      for (const est of estudiantes) {
        stmt.run(
          est.carga_id,
          est.RUT,
          est.DV,
          est.UA,
          est.FACULTAD,
          est.PLAN,
          est.ESTADO,
          est.ANO_ING,
          est.AP_PATERNO,
          est.AP_MATERNO,
          est.NOM1,
          est.NOM2,
          est.CORREO_PERSONAL,
          est.CORREO_INSTIT,
          est.CEL,
          est.DIRECCION,
          est.COMUNA,
          est.SEXO,
          est.FECHA_NAC,
          est.COD_NACIONALIDAD,
          est.ESTADO_CIVIL,
          est.EDAD,
          est.TIPO_ESTUDIO,
          est.SEM_I,
          est.SEM_F,
          est.CARRERA,
          est.SEDE,
          est.JORNADA
        );
      }
    });

    insertMany(estudiantes);
    return estudiantes.length;
  }

  /**
   * Busca estudiantes por RUT
   */
  findByRut(rut: string): Estudiante[] {
    const stmt = this.db.prepare('SELECT * FROM estudiantes WHERE RUT = ?');
    return stmt.all(rut) as Estudiante[];
  }

  /**
   * Lista estudiantes de una carga
   */
  findByCargaId(cargaId: string, limit: number = 100, offset: number = 0): Estudiante[] {
    const stmt = this.db.prepare(`
      SELECT * FROM estudiantes 
      WHERE carga_id = ? 
      ORDER BY id 
      LIMIT ? OFFSET ?
    `);
    return stmt.all(cargaId, limit, offset) as Estudiante[];
  }

  /**
   * Busca estudiantes con filtros
   */
  search(params: {
    rut?: string;
    nombre?: string;
    facultad?: string;
    carrera?: string;
    estado?: string;
    limit?: number;
    offset?: number;
  }): Estudiante[] {
    let query = 'SELECT * FROM estudiantes WHERE 1=1';
    const values: any[] = [];

    if (params.rut) {
      query += ' AND RUT LIKE ?';
      values.push(`%${params.rut}%`);
    }

    if (params.nombre) {
      query += ' AND (AP_PATERNO LIKE ? OR AP_MATERNO LIKE ? OR NOM1 LIKE ? OR NOM2 LIKE ?)';
      const nombrePattern = `%${params.nombre}%`;
      values.push(nombrePattern, nombrePattern, nombrePattern, nombrePattern);
    }

    if (params.facultad) {
      query += ' AND FACULTAD = ?';
      values.push(params.facultad);
    }

    if (params.carrera) {
      query += ' AND CARRERA LIKE ?';
      values.push(`%${params.carrera}%`);
    }

    if (params.estado) {
      query += ' AND ESTADO = ?';
      values.push(params.estado);
    }

    query += ' ORDER BY AP_PATERNO, AP_MATERNO, NOM1';
    query += ' LIMIT ? OFFSET ?';
    values.push(params.limit || 100, params.offset || 0);

    const stmt = this.db.prepare(query);
    return stmt.all(...values) as Estudiante[];
  }

  /**
   * Cuenta estudiantes con filtros
   */
  count(params: {
    rut?: string;
    nombre?: string;
    facultad?: string;
    carrera?: string;
    estado?: string;
  }): number {
    let query = 'SELECT COUNT(*) as count FROM estudiantes WHERE 1=1';
    const values: any[] = [];

    if (params.rut) {
      query += ' AND RUT LIKE ?';
      values.push(`%${params.rut}%`);
    }

    if (params.nombre) {
      query += ' AND (AP_PATERNO LIKE ? OR AP_MATERNO LIKE ? OR NOM1 LIKE ? OR NOM2 LIKE ?)';
      const nombrePattern = `%${params.nombre}%`;
      values.push(nombrePattern, nombrePattern, nombrePattern, nombrePattern);
    }

    if (params.facultad) {
      query += ' AND FACULTAD = ?';
      values.push(params.facultad);
    }

    if (params.carrera) {
      query += ' AND CARRERA LIKE ?';
      values.push(`%${params.carrera}%`);
    }

    if (params.estado) {
      query += ' AND ESTADO = ?';
      values.push(params.estado);
    }

    const stmt = this.db.prepare(query);
    const result = stmt.get(...values) as { count: number };
    return result.count;
  }

  /**
   * Cuenta estudiantes por carga
   */
  countByCarga(cargaId: string): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM estudiantes WHERE carga_id = ?');
    const result = stmt.get(cargaId) as { count: number };
    return result.count;
  }
}

// Exportar instancias singleton
export const cargaQueries = new CargaQueries();
export const estudianteQueries = new EstudianteQueries();
