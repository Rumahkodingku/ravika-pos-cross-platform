import { expenseCategories } from './schema';
import type { AppDatabase } from './types';

const defaultCategories = [
  { id: '11111111-1111-4111-8111-111111111111', name: 'Pembelian stok' },
  { id: '22222222-2222-4222-8222-222222222222', name: 'Operasional' },
  { id: '33333333-3333-4333-8333-333333333333', name: 'Prive' },
  { id: '44444444-4444-4444-8444-444444444444', name: 'Lainnya' },
] as const;

export function seedDefaultExpenseCategories(db: AppDatabase) {
  db.insert(expenseCategories)
    .values(defaultCategories.map((category) => ({ ...category, isDefault: true })))
    .onConflictDoNothing()
    .run();
}
