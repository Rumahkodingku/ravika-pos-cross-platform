export function shouldSeedDefaultExpenseCategories(appliedMigrations: number) {
  // shortcut: fresh-install seed only; versioned seed when expense categories become editable in M3
  return appliedMigrations === 0;
}
