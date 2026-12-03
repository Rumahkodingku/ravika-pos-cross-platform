export function shouldSeedDefaultExpenseCategories(appliedMigrations: number) {
  return appliedMigrations === 0;
}
