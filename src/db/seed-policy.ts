export function shouldSeedDefaultExpenseCategories(appliedMigrations: number) {
  // Fresh-install seed only. Existing installs keep renamed defaults; do not reseed.
  return appliedMigrations === 0;
}
