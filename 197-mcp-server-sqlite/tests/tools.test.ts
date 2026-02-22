import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SqliteDatabase } from '../src/db.js';
import { handleReadQuery, handleWriteQuery, handleListTables, handleDescribeTable } from '../src/tools.js';

describe('MCP Tools', () => {
  let db: SqliteDatabase;

  beforeEach(() => {
    db = new SqliteDatabase(':memory:');
    db.write(`CREATE TABLE test (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT)`);
  });

  afterEach(() => {
    db.close();
  });

  it('handleWriteQuery should insert data', async () => {
    const result = await handleWriteQuery(db, { query: 'INSERT INTO test (name) VALUES (?)', params: ['Alice'] });
    expect(result.changes).toBe(1);
  });

  it('handleReadQuery should select data', async () => {
    await handleWriteQuery(db, { query: 'INSERT INTO test (name) VALUES (?)', params: ['Bob'] });
    const result = await handleReadQuery(db, { query: 'SELECT * FROM test WHERE name = ?', params: ['Bob'] }) as { name: string }[];
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Bob');
  });

  it('handleListTables should return tables', async () => {
    const tables = await handleListTables(db);
    expect(tables).toContain('test');
  });

  it('handleDescribeTable should return schema', async () => {
    const schema = await handleDescribeTable(db, { table_name: 'test' });
    expect(schema).toHaveLength(2);
  });

  // Negative test cases
  it('handleReadQuery should throw on invalid SQL', async () => {
    await expect(handleReadQuery(db, { query: 'SELECT * FROM invalid', params: [] })).rejects.toThrow();
  });
});
