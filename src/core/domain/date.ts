import { format, isValid, parse, subDays } from 'date-fns';
import { id } from 'date-fns/locale';

import type { Clock } from './clock';

declare const businessDateBrand: unique symbol;
export type BusinessDate = string & { readonly [businessDateBrand]: true };

export function asBusinessDate(value: string): BusinessDate {
  return value as BusinessDate;
}

export function nowBusinessDate(clock: Clock): BusinessDate {
  return format(clock.now(), 'yyyy-MM-dd') as BusinessDate;
}

export function businessDateDaysAgo(clock: Clock, days: number): BusinessDate {
  return format(subDays(clock.now(), days), 'yyyy-MM-dd') as BusinessDate;
}

export function dateKeyFromBusinessDate(date: BusinessDate): string {
  return date.replaceAll('-', '');
}

export function formatDateID(iso: string): string {
  return format(new Date(iso), 'dd MMM yyyy', { locale: id });
}

export function formatDateTimeID(iso: string): string {
  return format(new Date(iso), 'dd MMM yyyy, HH:mm', { locale: id });
}

export function formatBusinessDateID(date: string): string {
  return format(parse(date, 'yyyy-MM-dd', new Date()), 'dd MMM yyyy', { locale: id });
}

export function formatBusinessDateLongID(date: string): string {
  return format(parse(date, 'yyyy-MM-dd', new Date()), 'EEEE, dd MMMM yyyy', { locale: id });
}

export function isValidBusinessDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parse(value, 'yyyy-MM-dd', new Date());
  return isValid(parsed) && format(parsed, 'yyyy-MM-dd') === value;
}
