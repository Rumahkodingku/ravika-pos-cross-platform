import { InvariantError } from './errors';

declare const rupiahBrand: unique symbol;
export type Rupiah = number & { readonly [rupiahBrand]: true };

export function asRupiah(value: number): Rupiah {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvariantError('Rupiah harus integer >= 0');
  }
  return value as Rupiah;
}

export function sumRupiah(values: Rupiah[]): Rupiah {
  return asRupiah(values.reduce((total, value) => total + value, 0));
}

export function roundHalfUp(value: number): number {
  return Math.sign(value) * Math.floor(Math.abs(value) + 0.5);
}

export function percentOf(value: Rupiah, percent: number): Rupiah {
  return asRupiah(roundHalfUp((value * percent) / 100));
}

let formatter: Intl.NumberFormat | null = null;
try {
  formatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
} catch {
  formatter = null;
}

function groupDigits(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatIDR(value: Rupiah): string {
  return `Rp${formatter ? formatter.format(value) : groupDigits(value)}`;
}

export function formatIDRValue(value: number): string {
  if (value === 0) return formatIDR(asRupiah(0));
  return value < 0 ? `-${formatIDR(asRupiah(-value))}` : formatIDR(asRupiah(value));
}

export function parseIDRInput(value: string): Rupiah | null {
  if (!/^\d+$/.test(value)) return null;
  return asRupiah(Number(value));
}
