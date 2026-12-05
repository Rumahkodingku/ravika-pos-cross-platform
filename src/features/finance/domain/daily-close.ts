export type CloseCashInput = {
  openingCash: number;
  cashSales: number;
  cashRefunds: number;
  cashExpenses: number;
};

export function calculateExpectedCash(input: CloseCashInput): number {
  return input.openingCash + input.cashSales - input.cashRefunds - input.cashExpenses;
}

export function calculateDifference(actualCash: number, expectedCash: number): number {
  return actualCash - expectedCash;
}

export function isCloseStale(closedAt: string, latestMutationAt: string | null): boolean {
  return latestMutationAt !== null && latestMutationAt > closedAt;
}

export function canCloseDate(input: {
  date: string;
  today: string;
  lastClosedDate: string | null;
  hasSnapshot: boolean;
}): boolean {
  if (input.date > input.today) return false;
  if (input.hasSnapshot) return true;
  if (input.lastClosedDate === null) return true;
  return input.date > input.lastClosedDate;
}
