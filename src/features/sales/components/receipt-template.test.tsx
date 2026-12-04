import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react-native';

import { ReceiptTemplate } from './receipt-template';
import type { SaleReceiptData } from '../types';

const data: SaleReceiptData = {
  profile: {
    name: 'Toko Ravi',
    address: 'Jl. Melati 1',
    phone: '08123456789',
    receiptFooter: 'Terima kasih',
  },
  transaction: {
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
  },
};

describe('ReceiptTemplate', () => {
  it('renders sale receipt content without cost', async () => {
    const view = await render(<ReceiptTemplate kind="sale" data={data} />);

    expect(view.getByText('Toko Ravi')).toBeTruthy();
    expect(view.getByText('TRX-20261203-0001')).toBeTruthy();
    expect(view.getByText('Gula Pasir')).toBeTruthy();
    expect(view.getAllByText('Rp25.000').length).toBeGreaterThan(0);
    expect(view.queryByText(/modal/i)).toBeNull();
  });
});
