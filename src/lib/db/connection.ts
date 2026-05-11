import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

/**
 * Singleton para la conexión a la base de datos SQLite
 */
class DatabaseConnection {
  private static instance: Database.Database | null = null;
  private static readonly DB_PATH = path.join(process.cwd(), 'data', 'gestion-seguimiento.db');

  /**
   * Obtiene o crea la instancia de conexión a la base de datos
   */
  public static getInstance(): Database.Database {
    if (!DatabaseConnection.instance) {
      // Crear directorio data si no existe
      const dataDir = path.dirname(DatabaseConnection.DB_PATH);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      // Crear conexión a la base de datos
      DatabaseConnection.instance = new Database(DatabaseConnection.DB_PATH, {
        verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
      });

      // Configurar opciones de performance
      DatabaseConnection.instance.pragma('journal_mode = WAL');
      DatabaseConnection.instance.pragma('synchronous = NORMAL');
      DatabaseConnection.instance.pragma('foreign_keys = ON');

      // Inicializar esquema
      DatabaseConnection.initializeSchema();

      console.log(`✓ Database connected: ${DatabaseConnection.DB_PATH}`);
    }

    return DatabaseConnection.instance;
  }

  /**
   * Inicializa el esquema de la base de datos
   */
  private static initializeSchema(): void {
    if (!DatabaseConnection.instance) {
      throw new Error('Database instance not initialized');
    }

    const schemaPath = path.join(process.cwd(), 'src', 'lib', 'db', 'schema.sql');
    
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      DatabaseConnection.instance.exec(schema);
      console.log('✓ Database schema initialized');
    } else {
      console.warn('⚠ Schema file not found, skipping initialization');
    }
  }

  /**
   * Cierra la conexión a la base de datos
   */
  public static close(): void {
    if (DatabaseConnection.instance) {
      DatabaseConnection.instance.close();
      DatabaseConnection.instance = null;
      console.log('✓ Database connection closed');
    }
  }

  /**
   * Ejecuta una operación dentro de una transacción
   */
  public static transaction<T>(fn: (db: Database.Database) => T): T {
    const db = DatabaseConnection.getInstance();
    const transaction = db.transaction(fn);
    return transaction(db);
  }

  /**
   * Obtiene la ruta de la base de datos
   */
  public static getDbPath(): string {
    return DatabaseConnection.DB_PATH;
  }
}

// Exportar singleton
export default DatabaseConnection;

// Exportar función helper para obtener la conexión
export const getDb = () => DatabaseConnection.getInstance();
