import { AppError, ValidationError } from '@/core/domain/errors';
import { roundHalfUp } from '@/core/domain/money';
import { err, ok } from '@/core/domain/result';
import type { Result } from '@/core/domain/result';

export type ReturnableItem = {
  transactionItemId: string;
  productId: string | null;
  qtyMilli: number;
  lineTotal: number;
  lineCost: number;
  returnedQtyMilli: number;
  refundedAmount: number;
  refundedCost: number;
};

export function remainingReturnableQty(item: ReturnableItem): number {
  return Math.max(0, item.qtyMilli - item.returnedQtyMilli);
}

export function remainingRefundableAmount(item: ReturnableItem): number {
  return Math.max(0, item.lineTotal - item.refundedAmount);
}

export function remainingRefundableCost(item: ReturnableItem): number {
  return Math.max(0, item.lineCost - item.refundedCost);
}

function proportionalRemainder(
  total: number,
  alreadyReturned: number,
  totalQty: number,
  returnedQty: number,
  returnQty: number,
): number {
  const remainingUntilNow = Math.max(0, total - alreadyReturned);
  const remainingQty = Math.max(0, totalQty - returnedQty);

  if (returnQty === remainingQty) return remainingUntilNow;
  return Math.min(remainingUntilNow, roundHalfUp((total * returnQty) / totalQty));
}

export function calculateReturnRefund(
  item: ReturnableItem,
  qtyMilli: number,
): Result<number> {
  const remaining = remainingReturnableQty(item);
  if (!Number.isInteger(qtyMilli) || qtyMilli <= 0) {
    return err(new ValidationError({ qtyMilli: 'Qty retur harus lebih dari 0.' }));
  }
  if (qtyMilli > remaining) {
    return err(new AppError('RETURN_QTY_EXCEEDED', 'Qty retur melebihi sisa.'));
  }

  return ok(
    proportionalRemainder(
      item.lineTotal,
      item.refundedAmount,
      item.qtyMilli,
      item.returnedQtyMilli,
      qtyMilli,
    ),
  );
}

export function calculateReturnCost(item: ReturnableItem, qtyMilli: number): Result<number> {
  const remaining = remainingReturnableQty(item);
  if (!Number.isInteger(qtyMilli) || qtyMilli <= 0) {
    return err(new ValidationError({ qtyMilli: 'Qty retur harus lebih dari 0.' }));
  }
  if (qtyMilli > remaining) {
    return err(new AppError('RETURN_QTY_EXCEEDED', 'Qty retur melebihi sisa.'));
  }

  return ok(
    proportionalRemainder(
      item.lineCost,
      item.refundedCost,
      item.qtyMilli,
      item.returnedQtyMilli,
      qtyMilli,
    ),
  );
}

export function isFullyReturned(items: ReturnableItem[]): boolean {
  return items.length > 0 && items.every((item) => item.returnedQtyMilli >= item.qtyMilli);
}
