import { z } from "zod";
import { SqliteDatabase } from "./db.js";

// Schema for read_query tool
export const ReadQuerySchema = z.object({
  query: z.string().describe("The SELECT query to execute"),
  params: z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional().default([]).describe("Optional parameters for the query"),
});

// Schema for write_query tool
export const WriteQuerySchema = z.object({
  query: z.string().describe("The INSERT, UPDATE, or DELETE query to execute"),
  params: z.array(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional().default([]).describe("Optional parameters for the query"),
});

// Schema for list_tables tool
export const ListTablesSchema = z.object({});

// Schema for describe_table tool
export const DescribeTableSchema = z.object({
  table_name: z.string().describe("The name of the table to describe"),
});

export async function handleReadQuery(db: SqliteDatabase, args: z.infer<typeof ReadQuerySchema>) {
  return db.read(args.query, args.params);
}

export async function handleWriteQuery(db: SqliteDatabase, args: z.infer<typeof WriteQuerySchema>) {
  const result = db.write(args.query, args.params);
  // Convert BigInt to string for JSON serialization
  return {
    changes: result.changes,
    lastInsertRowid: result.lastInsertRowid.toString(),
  };
}

export async function handleListTables(db: SqliteDatabase) {
  return db.listTables();
}

export async function handleDescribeTable(db: SqliteDatabase, args: z.infer<typeof DescribeTableSchema>) {
  return db.describeTable(args.table_name);
}
