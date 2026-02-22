import { db } from '../src/lib/db';
import { expenses, categories } from '../src/db/schema';
import { migrate } from '../src/lib/migrate';
import { eq } from 'drizzle-orm';

// Ensure tables exist
migrate();

// Insert category
try {
  db.insert(categories).values({ name: 'Test Category', monthly_limit: 100 }).run();
} catch (e) {
  // Ignore unique constraint error if run multiple times
  console.log('Category might already exist');
}

// Read back
const cat = db.select().from(categories).where(eq(categories.name, 'Test Category')).get();
console.log('Category:', cat);

if (cat) {
  const exp = db.insert(expenses).values({
    amount: 50,
    description: 'Test Expense',
    date: new Date().toISOString(),
    categoryId: cat.id
  }).run();
  console.log('Expense inserted:', exp);

  const allExpenses = db.select().from(expenses).all();
  console.log('All Expenses:', allExpenses);
}
