export function formatDocumentNumber(
  prefix: 'TRX' | 'RET',
  dateKey: string,
  sequence: number,
): string {
  return `${prefix}-${dateKey}-${String(sequence).padStart(4, '0')}`;
}

export function nextSequenceFromNumber(
  lastNumber: string | null,
  prefix: 'TRX' | 'RET',
  dateKey: string,
): number {
  if (!lastNumber) return 1;
  const match = new RegExp(`^${prefix}-${dateKey}-(\\d+)$`).exec(lastNumber);
  if (!match) return 1;
  return Number(match[1]) + 1;
}
