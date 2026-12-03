export function shouldSeedDefaultExpenseCategories(appliedMigrations: number) {
  // shortcut: fresh-install seed only; versioned seed when categories become user-editable in M1
  return appliedMigrations === 0;
}
