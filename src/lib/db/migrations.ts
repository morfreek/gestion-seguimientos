import fs from 'fs';
import path from 'path';
import { getDb } from './connection';

/**
 * Sistema simple de migraciones para SQLite
 */

interface Migration {
  version: number;
  name: string;
  up: string;
}

/**
 * Tabla para tracking de migraciones
 */
const MIGRATIONS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version INTEGER UNIQUE NOT NULL,
    name TEXT NOT NULL,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

/**
 * Migraciones disponibles
 */
const migrations: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    up: fs.readFileSync(path.join(process.cwd(), 'src', 'lib', 'db', 'schema.sql'), 'utf-8'),
  },
];

/**
 * Ejecuta las migraciones pendientes
 */
export function runMigrations(): void {
  const db = getDb();

  // Crear tabla de migraciones si no existe
  db.exec(MIGRATIONS_TABLE_SQL);

  // Obtener migraciones aplicadas
  const appliedMigrations = db
    .prepare('SELECT version FROM migrations ORDER BY version')
    .all() as { version: number }[];

  const appliedVersions = new Set(appliedMigrations.map((m) => m.version));

  // Ejecutar migraciones pendientes
  for (const migration of migrations) {
    if (!appliedVersions.has(migration.version)) {
      console.log(`Running migration ${migration.version}: ${migration.name}`);

      try {
        // Ejecutar migración en una transacción
        db.transaction(() => {
          db.exec(migration.up);
          db.prepare('INSERT INTO migrations (version, name) VALUES (?, ?)').run(
            migration.version,
            migration.name
          );
        })();

        console.log(`✓ Migration ${migration.version} completed`);
      } catch (error) {
        console.error(`✗ Migration ${migration.version} failed:`, error);
        throw error;
      }
    }
  }

  console.log('✓ All migrations completed');
}

/**
 * Obtiene el número de versión actual de la base de datos
 */
export function getCurrentVersion(): number {
  const db = getDb();

  try {
    const result = db.prepare('SELECT MAX(version) as version FROM migrations').get() as {
      version: number | null;
    };
    return result.version || 0;
  } catch (error) {
    return 0;
  }
}

/**
 * Lista todas las migraciones aplicadas
 */
export function listAppliedMigrations(): Array<{ version: number; name: string; applied_at: string }> {
  const db = getDb();

  try {
    return db.prepare('SELECT version, name, applied_at FROM migrations ORDER BY version').all() as Array<{
      version: number;
      name: string;
      applied_at: string;
    }>;
  } catch (error) {
    return [];
  }
}
