import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SqliteDatabase } from '../src/db.js';

describe('SqliteDatabase', () => {
  let db: SqliteDatabase;

  beforeEach(() => {
    db = new SqliteDatabase(':memory:');
    // Create a table for testing
    db.write(`CREATE TABLE test (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT)`);
  });

  afterEach(() => {
    db.close();
  });

  it('should execute write queries', () => {
    const result = db.write('INSERT INTO test (name) VALUES (?)', ['Alice']);
    expect(result.changes).toBe(1);
    expect(result.lastInsertRowid).toBeDefined();
  });

  it('should execute read queries', () => {
    db.write('INSERT INTO test (name) VALUES (?)', ['Bob']);
    const rows = db.read('SELECT * FROM test WHERE name = ?', ['Bob']) as { name: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('Bob');
  });

  it('should list tables', () => {
    const tables = db.listTables();
    expect(tables).toContain('test');
  });

  it('should describe table', () => {
    const columns = db.describeTable('test');
    expect(columns).toHaveLength(2); // id, name
    const idCol = (columns as { name: string; type: string }[]).find((c) => c.name === 'id');
    expect(idCol).toBeDefined();
    expect(idCol?.type).toContain('INTEGER');
  });

  it('should throw error for invalid query', () => {
    expect(() => db.read('SELECT * FROM non_existent_table')).toThrow();
  });

  it('should throw error when writing via read method', () => {
    expect(() => db.read('INSERT INTO test (name) VALUES (?)', ['Charlie'])).toThrow('Query must be a read operation');
  });

  it('should throw error when reading via write method', () => {
    expect(() => db.write('SELECT * FROM test')).toThrow('Query must be a write operation');
  });

  it('should throw error when describing non-existent table', () => {
    expect(() => db.describeTable('non_existent')).toThrow("Table 'non_existent' does not exist");
  });
});
