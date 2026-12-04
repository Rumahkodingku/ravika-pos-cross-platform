import { AppError, ValidationError } from '@/core/domain/errors';
import type { BusinessDate } from '@/core/domain/date';
import { nowBusinessDate } from '@/core/domain/date';
import { asRupiah, roundHalfUp } from '@/core/domain/money';
import { asQtyMilli } from '@/core/domain/quantity';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';
import { validateCommand } from '@/core/domain/validation';
import { touchDataChanged } from '@/db/settings';
import { runInTransaction } from '@/db/transaction';
import type { AppDeps } from '@/db/types';
import { applySaleStock } from '@/features/inventory/services/sales-stock.service';
import {
  calculateCart,
  calculateLineSubtotal,
  validateCashPayment,
} from '../domain/cart';
import {
  findProductsForCheckout,
  insertTransaction,
  insertTransactionItems,
  nextTransactionNumber,
} from '../repositories/transaction.repository';
import { checkoutCommandSchema } from '../schemas/checkout.schema';
import type { DiscountInput, PaymentMethod } from '../types';

export type CheckoutInput = {
  lines: {
    productId: string;
    name: string;
    sku: string | null;
    unit: string;
    unitPrice: number;
    qtyMilli: number;
    trackStock: boolean;
    stockAtAddMilli: number;
  }[];
  discount: DiscountInput | null;
  payment: {
    method: PaymentMethod;
    cashReceived: number | null;
  };
};

export type CheckoutResult = {
  transactionId: string;
  number: string;
  total: number;
  changeAmount: number;
};

export function checkout(deps: AppDeps, input: CheckoutInput): Result<CheckoutResult> {
  if (input.lines.length === 0) {
    return err(new AppError('CART_EMPTY', 'Keranjang masih kosong.'));
  }

  const parsed = validateCommand(checkoutCommandSchema, input);
  if (!parsed.ok) return parsed;

  const command = parsed.value;
  const seenProducts = new Set<string>();
  for (const line of command.lines) {
    if (seenProducts.has(line.productId)) {
      return err(new ValidationError({ lines: 'Produk tidak boleh duplikat dalam satu transaksi.' }));
    }
    seenProducts.add(line.productId);
  }

  const businessDate: BusinessDate = nowBusinessDate(deps.clock);
  const now = deps.clock.now().toISOString();

  return runInTransaction(deps.db, (tx) => {
    const productIds = [...new Set(command.lines.map((line) => line.productId))];
    const productRows = findProductsForCheckout(tx, productIds);
    const productMap = new Map(productRows.map((product) => [product.id, product]));

    for (const line of command.lines) {
      const product = productMap.get(line.productId);
      if (!product) {
        return err(new AppError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));
      }
      if (!product.isActive) {
        return err(new AppError('PRODUCT_INACTIVE', 'Produk sudah tidak dijual.'));
      }
    }

    const normalizedDiscount =
      command.discount?.type === 'nominal' && command.discount.value === 0
        ? null
        : command.discount;

    const cartLines = command.lines.map((line) => ({
      productId: line.productId,
      name: line.name,
      sku: line.sku,
      unit: line.unit,
      unitPrice: asRupiah(line.unitPrice),
      qtyMilli: asQtyMilli(line.qtyMilli),
      trackStock: line.trackStock,
      stockAtAddMilli: line.stockAtAddMilli,
    }));

    const totals = calculateCart(cartLines, normalizedDiscount);
    if (!totals.ok) return totals;

    let cashReceived: number | null = null;
    let changeAmount = 0;

    if (command.payment.method === 'cash') {
      if (command.payment.cashReceived === null) {
        return err(new ValidationError({ cashReceived: 'Uang diterima wajib diisi.' }));
      }
      const cash = validateCashPayment(totals.value.total, command.payment.cashReceived);
      if (!cash.ok) return cash;
      cashReceived = command.payment.cashReceived;
      changeAmount = cash.value.change;
    }

    const transactionId = deps.ids.newId();
    const number = nextTransactionNumber(tx, businessDate);
    const itemRows = [];
    const stockItems = [];
    let costTotal = 0;

    for (const line of cartLines) {
      const product = productMap.get(line.productId);
      if (!product) {
        return err(new AppError('PRODUCT_NOT_FOUND', 'Produk tidak ditemukan.'));
      }

      const lineSubtotal = calculateLineSubtotal(line);
      const discountShare = totals.value.shares.get(line.productId) ?? asRupiah(0);
      const lineTotal = asRupiah(lineSubtotal - discountShare);
      const lineCost = roundHalfUp((product.costPrice * line.qtyMilli) / 1000);
      costTotal += lineCost;

      itemRows.push({
        id: deps.ids.newId(),
        transactionId,
        productId: line.productId,
        productName: line.name,
        sku: line.sku,
        unit: line.unit,
        qtyMilli: line.qtyMilli,
        unitPrice: line.unitPrice,
        lineSubtotal,
        discountShare,
        lineTotal,
        unitCost: product.costPrice,
        lineCost,
        returnedQtyMilli: 0,
        refundedAmount: 0,
        refundedCost: 0,
      });

      stockItems.push({
        productId: line.productId,
        qtyMilli: line.qtyMilli,
        movementId: deps.ids.newId(),
      });
    }

    insertTransaction(tx, {
      id: transactionId,
      number,
      businessDate,
      createdAt: now,
      subtotal: totals.value.subtotal,
      discountType: normalizedDiscount?.type ?? null,
      discountValue: normalizedDiscount?.value ?? 0,
      discountAmount: totals.value.discountAmount,
      total: totals.value.total,
      paymentMethod: command.payment.method,
      cashReceived,
      changeAmount,
      costTotal,
      status: 'paid',
      itemCount: command.lines.length,
    });

    insertTransactionItems(tx, itemRows);

    const stock = applySaleStock(tx, {
      items: stockItems,
      transactionId,
      businessDate,
      createdAt: now,
    });
    if (!stock.ok) return stock;

    touchDataChanged(tx, now);

    return ok({
      transactionId,
      number,
      total: totals.value.total,
      changeAmount,
    });
  });
}
