import { InvariantError } from './errors';
import { Rupiah, asRupiah, roundHalfUp } from './money';

declare const qtyMilliBrand: unique symbol;
export type QtyMilli = number & { readonly [qtyMilliBrand]: true };

export function asQtyMilli(value: number): QtyMilli {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvariantError('Qty milli harus integer >= 0');
  }
  return value as QtyMilli;
}

export function parseQtyInput(value: string): QtyMilli | null {
  const match = /^(\d+)(?:[.,](\d{1,3}))?$/.exec(value);
  if (match) {
    const whole = Number(match[1]);
    const fraction = (match[2] ?? '').padEnd(3, '0');
    return asQtyMilli(whole * 1000 + Number(fraction));
  }

  const fractionOnly = /^[.,](\d{1,3})$/.exec(value);
  if (fractionOnly) {
    return asQtyMilli(Number(fractionOnly[1]!.padEnd(3, '0')));
  }

  return null;
}

export function formatQty(value: QtyMilli, unit?: string): string {
  const whole = Math.trunc(value / 1000);
  const fraction = String(value % 1000).padStart(3, '0').replace(/0+$/, '');
  const formatted = fraction ? `${whole},${fraction}` : String(whole);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatSignedQty(value: number, unit?: string): string {
  return `${value < 0 ? '-' : ''}${formatQty(asQtyMilli(Math.abs(value)), unit)}`;
}

export function multiplyMoneyByQty(price: Rupiah, qty: QtyMilli): Rupiah {
  return asRupiah(roundHalfUp((price * qty) / 1000));
}
