import type { Clock } from '@/core/domain/clock';
import { businessDateDaysAgo, nowBusinessDate } from '@/core/domain/date';
import type { DatePreset } from '../types';

export type TransactionDateRange = {
  from: string | null;
  to: string;
};

export function dateRangeForPreset(preset: DatePreset, clock: Clock): TransactionDateRange {
  const to = nowBusinessDate(clock);
  if (preset === 'today') return { from: to, to };
  if (preset === '7d') return { from: businessDateDaysAgo(clock, 6), to };
  if (preset === '30d') return { from: businessDateDaysAgo(clock, 29), to };
  return { from: null, to };
}
