import { Rupiah, roundHalfUp } from './money';
import type { QtyMilli } from './quantity';

export function stockAfter(beforeMilli: QtyMilli, changeMilli: number): number {
  return beforeMilli + changeMilli;
}

export function isLowStock(stockMilli: number, minStockMilli: number): boolean {
  return stockMilli <= minStockMilli;
}

export function isNegativeStock(stockMilli: number): boolean {
  return stockMilli < 0;
}

// Stock values may be negative when stock goes below zero, so this is not branded.
export function stockValue(stockMilli: number, costPrice: Rupiah): number {
  return roundHalfUp((stockMilli * costPrice) / 1000);
}
