import Database from "better-sqlite3";

export class SqliteDatabase {
  private db: Database.Database;

  constructor(path: string) {
    this.db = new Database(path);
    // Enable WAL mode for better concurrency
    this.db.pragma("journal_mode = WAL");
  }

  close(): void {
    this.db.close();
  }

  /**
   * Execute a read-only query (SELECT)
   */
  read(sql: string, params: unknown[] = []): unknown[] {
    try {
      const stmt = this.db.prepare(sql);
      if (!stmt.reader) {
        throw new Error("Query must be a read operation (SELECT)");
      }
      return stmt.all(...params);
    } catch (error) {
      throw new Error(`Database error: ${(error as Error).message}`, { cause: error });
    }
  }

  /**
   * Execute a write query (INSERT, UPDATE, DELETE)
   */
  write(sql: string, params: unknown[] = []): { changes: number; lastInsertRowid: number | bigint } {
    try {
      const stmt = this.db.prepare(sql);
      if (stmt.reader) {
        throw new Error("Query must be a write operation (INSERT, UPDATE, DELETE)");
      }
      const result = stmt.run(...params);
      return {
        changes: result.changes,
        lastInsertRowid: result.lastInsertRowid,
      };
    } catch (error) {
      throw new Error(`Database error: ${(error as Error).message}`, { cause: error });
    }
  }

  /**
   * List all user tables
   */
  listTables(): string[] {
    const sql = "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'";
    try {
      const stmt = this.db.prepare(sql);
      const rows = stmt.all() as { name: string }[];
      return rows.map((row) => row.name);
    } catch (error) {
      throw new Error(`Database error: ${(error as Error).message}`, { cause: error });
    }
  }

  /**
   * Get schema for a table
   */
  describeTable(tableName: string): unknown[] {
    const tables = this.listTables();
    if (!tables.includes(tableName)) {
      throw new Error(`Table '${tableName}' does not exist`);
    }

    try {
      const sql = `PRAGMA table_info("${tableName}")`;
      const stmt = this.db.prepare(sql);
      return stmt.all();
    } catch (error) {
      throw new Error(`Database error: ${(error as Error).message}`, { cause: error });
    }
  }
}
