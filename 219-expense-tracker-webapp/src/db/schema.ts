import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable('categories', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  monthlyLimit: real('monthly_limit').default(0),
});

export const expenses = sqliteTable('expenses', {
  id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
  amount: real('amount').notNull(),
  description: text('description').notNull(),
  date: text('date').notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  receiptPath: text('receipt_path'),
});
