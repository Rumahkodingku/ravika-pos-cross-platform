import { AppError, InvariantError, ValidationError } from '@/core/domain/errors';
import { asRupiah, percentOf, sumRupiah } from '@/core/domain/money';
import type { Rupiah } from '@/core/domain/money';
import { multiplyMoneyByQty } from '@/core/domain/quantity';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import type { CartLine, CartTotals, DiscountInput, PaymentMethod } from '../types';

export type CheckoutPreview = CartTotals & {
  changeAmount: number;
  negativeStockLines: {
    productId: string;
    name: string;
    afterMilli: number;
  }[];
};

export function calculateLineSubtotal(line: CartLine): Rupiah {
  return multiplyMoneyByQty(line.unitPrice, line.qtyMilli);
}

export function calculateSubtotal(lines: CartLine[]): Rupiah {
  return sumRupiah(lines.map(calculateLineSubtotal));
}

export function validateDiscount(
  subtotal: Rupiah,
  discount: DiscountInput | null,
): Result<Rupiah> {
  if (!discount) return ok(asRupiah(0));

  if (discount.type === 'nominal') {
    if (!Number.isInteger(discount.value) || discount.value < 0) {
      return err(new ValidationError({ discount: 'Diskon nominal tidak valid.' }));
    }
    if (discount.value === 0) return ok(asRupiah(0));
    if (discount.value > subtotal) {
      return err(new AppError('DISCOUNT_EXCEEDED', 'Diskon melebihi subtotal.'));
    }
    return ok(asRupiah(discount.value));
  }

  if (discount.type === 'percent') {
    if (!Number.isInteger(discount.value) || discount.value < 1 || discount.value > 100) {
      return err(new ValidationError({ discount: 'Diskon persen harus 1 sampai 100.' }));
    }
    return ok(percentOf(subtotal, discount.value));
  }

  return err(new ValidationError({ discount: 'Jenis diskon tidak valid.' }));
}

export function allocateDiscount(lines: CartLine[], discountAmount: Rupiah): Map<string, Rupiah> {
  const shares = new Map<string, Rupiah>();
  if (discountAmount === 0 || lines.length === 0) {
    for (const line of lines) shares.set(line.productId, asRupiah(0));
    return shares;
  }

  const subtotal = calculateSubtotal(lines);
  if (subtotal === 0) {
    if (discountAmount !== 0) throw new InvariantError('Diskon tidak valid untuk subtotal nol');
    for (const line of lines) shares.set(line.productId, asRupiah(0));
    return shares;
  }

  const lineSubtotals = lines.map(calculateLineSubtotal);
  let allocated = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!;
    const lineSubtotal = lineSubtotals[index]!;
    const share = asRupiah(Math.floor((discountAmount * lineSubtotal) / subtotal));
    shares.set(line.productId, share);
    allocated += share;
  }

  let remainder = discountAmount - allocated;
  let index = lines.length - 1;

  while (remainder > 0) {
    const line = lines[index]!;
    const current = shares.get(line.productId) ?? asRupiah(0);
    const capacity = lineSubtotals[index]! - current;
    if (capacity > 0) {
      shares.set(line.productId, asRupiah(current + 1));
      remainder -= 1;
    }
    index = (index - 1 + lines.length) % lines.length;
  }

  return shares;
}

export function calculateCart(
  lines: CartLine[],
  discount: DiscountInput | null,
): Result<CartTotals> {
  const subtotal = calculateSubtotal(lines);
  const discountAmount = validateDiscount(subtotal, discount);
  if (!discountAmount.ok) return discountAmount;

  const shares =
    discountAmount.value > 0
      ? allocateDiscount(lines, discountAmount.value)
      : new Map<string, Rupiah>();

  return ok({
    subtotal,
    discountAmount: discountAmount.value,
    total: asRupiah(subtotal - discountAmount.value),
    shares,
  });
}

export function validateCashPayment(
  total: Rupiah,
  cashReceived: number,
): Result<{ change: Rupiah }> {
  if (!Number.isInteger(cashReceived) || cashReceived < 0) {
    return err(new ValidationError({ cashReceived: 'Uang diterima tidak valid.' }));
  }

  if (cashReceived < total) {
    return err(new AppError('CASH_INSUFFICIENT', 'Uang diterima kurang dari total.'));
  }

  return ok({ change: asRupiah(cashReceived - total) });
}

export function previewCheckout(
  lines: CartLine[],
  discount: DiscountInput | null,
  payment: { method: PaymentMethod; cashReceived: number | null },
): Result<CheckoutPreview> {
  const cart = calculateCart(lines, discount);
  if (!cart.ok) return cart;

  let changeAmount = 0;
  if (payment.method === 'cash') {
    if (payment.cashReceived === null) {
      return err(new ValidationError({ cashReceived: 'Uang diterima wajib diisi.' }));
    }
    const cash = validateCashPayment(cart.value.total, payment.cashReceived);
    if (!cash.ok) return cash;
    changeAmount = cash.value.change;
  }

  const negativeStockLines = lines
    .filter((line) => line.trackStock && line.stockAtAddMilli - line.qtyMilli < 0)
    .map((line) => ({
      productId: line.productId,
      name: line.name,
      afterMilli: line.stockAtAddMilli - line.qtyMilli,
    }));

  return ok({ ...cart.value, changeAmount, negativeStockLines });
}
