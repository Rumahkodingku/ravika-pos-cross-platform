import { describe, expect, it } from '@jest/globals';

import {
  buildReturnReceiptText,
  buildSaleReceiptText,
} from '@/features/sales/domain/receipt-text';
import type { ReturnReceiptData, SaleReceiptData } from '@/features/sales/types';

const profile = {
  name: 'Toko Ravi',
  address: 'Jl. Melati 1',
  phone: '08123456789',
  receiptFooter: 'Terima kasih',
};

const baseTransaction: SaleReceiptData['transaction'] = {
  id: 'trx-1',
  number: 'TRX-20261203-0001',
  businessDate: '2026-12-03',
  createdAt: '2026-12-03T02:00:00.000Z',
  subtotal: 30_000,
  discountType: 'nominal',
  discountValue: 5_000,
  discountAmount: 5_000,
  total: 25_000,
  paymentMethod: 'cash',
  cashReceived: 50_000,
  changeAmount: 25_000,
  status: 'paid',
  itemCount: 1,
  items: [
    {
      id: 'ti-1',
      productId: 'p-1',
      productName: 'Gula Pasir',
      sku: 'GULA-1',
      unit: 'kg',
      qtyMilli: 2_000,
      unitPrice: 15_000,
      lineSubtotal: 30_000,
      discountShare: 5_000,
      lineTotal: 25_000,
      returnedQtyMilli: 0,
      refundedAmount: 0,
    },
  ],
  returns: [],
};

describe('receipt text', () => {
  it('builds a sale receipt with cash details and no cost', () => {
    const text = buildSaleReceiptText({ transaction: baseTransaction, profile });

    expect(text).toContain('Toko Ravi');
    expect(text).toContain('TRX-20261203-0001');
    expect(text).toContain('Gula Pasir');
    expect(text).toContain('2 kg x Rp15.000');
    expect(text).toContain('Diskon');
    expect(text).toContain('Rp25.000');
    expect(text).toContain('Tunai');
    expect(text).toContain('Kembali');
    expect(text).toContain('Terima kasih');
    expect(text.toLowerCase()).not.toContain('modal');
  });

  it('omits cash lines for non-cash payment', () => {
    const text = buildSaleReceiptText({
      transaction: {
        ...baseTransaction,
        paymentMethod: 'qris',
        cashReceived: null,
        changeAmount: 0,
      },
      profile,
    });

    expect(text).toContain('QRIS');
    expect(text).not.toContain('Kembali');
    expect(text).not.toContain('Uang diterima');
  });

  it('builds a return receipt with original transaction number', () => {
    const data: ReturnReceiptData = {
      profile,
      return: {
        id: 'ret-1',
        number: 'RET-20261203-0001',
        transactionId: 'trx-1',
        transactionNumber: 'TRX-20261203-0001',
        businessDate: '2026-12-03',
        createdAt: '2026-12-03T03:00:00.000Z',
        refundMethod: 'cash',
        totalRefund: 5_000,
        reason: 'Rusak',
        items: [
          {
            id: 'ri-1',
            transactionItemId: 'ti-1',
            productId: 'p-1',
            productName: 'Gula Pasir',
            unit: 'kg',
            qtyMilli: 1_000,
            refundAmount: 5_000,
          },
        ],
      },
    };

    const text = buildReturnReceiptText(data);
    expect(text).toContain('RET-20261203-0001');
    expect(text).toContain('TRX-20261203-0001');
    expect(text).toContain('Gula Pasir');
    expect(text).toContain('Rusak');
    expect(text).toContain('Tunai');
  });
});
