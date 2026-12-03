export function shouldCreatePreMigrationSnapshot(applied: number, total: number) {
  return applied > 0 && applied < total;
}
