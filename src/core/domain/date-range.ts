import type { Clock } from './clock';
import { businessDateDaysAgo, isValidBusinessDate, nowBusinessDate } from './date';
import type { BusinessDate } from './date';

export type DateRangePreset = 'today' | '7d' | 'month' | 'custom';

export type DateRange = {
  from: string;
  to: string;
};

export type StockPointPreset = 'today' | '7d' | 'month';

export function resolveDateRange(
  preset: Exclude<DateRangePreset, 'custom'>,
  clock: Clock,
): DateRange {
  const to = nowBusinessDate(clock);
  if (preset === 'today') return { from: to, to };
  if (preset === '7d') return { from: businessDateDaysAgo(clock, 6), to };
  return { from: businessDateDaysAgo(clock, clock.now().getDate() - 1), to };
}

export function resolveStockPointDate(preset: StockPointPreset, clock: Clock): BusinessDate {
  if (preset === 'today') return nowBusinessDate(clock);
  if (preset === '7d') return businessDateDaysAgo(clock, 6);
  return businessDateDaysAgo(clock, clock.now().getDate() - 1);
}

export function validateDateRange(range: DateRange, today: string): boolean {
  if (!isValidBusinessDate(range.from) || !isValidBusinessDate(range.to)) return false;
  if (range.from > range.to) return false;
  return range.to <= today;
}

export function dateRangeIncludes(range: DateRange, date: string): boolean {
  return range.from <= date && date <= range.to;
}

export function endOfBusinessDateExclusiveIso(date: BusinessDate): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year!, month! - 1, day! + 1).toISOString();
}
