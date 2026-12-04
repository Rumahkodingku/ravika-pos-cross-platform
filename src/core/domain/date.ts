import { format, isValid, parse } from 'date-fns';
import { id } from 'date-fns/locale';

import type { Clock } from './clock';

declare const businessDateBrand: unique symbol;
export type BusinessDate = string & { readonly [businessDateBrand]: true };

export function nowBusinessDate(clock: Clock): BusinessDate {
  return format(clock.now(), 'yyyy-MM-dd') as BusinessDate;
}

export function formatDateID(iso: string): string {
  return format(new Date(iso), 'dd MMM yyyy', { locale: id });
}

export function formatDateTimeID(iso: string): string {
  return format(new Date(iso), 'dd MMM yyyy, HH:mm', { locale: id });
}

export function isValidBusinessDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parse(value, 'yyyy-MM-dd', new Date());
  return isValid(parsed) && format(parsed, 'yyyy-MM-dd') === value;
}
