import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { TransactionRow } from './transaction-row';
import type { TransactionListRow } from '../types';

const transaction: TransactionListRow = {
  id: 'trx-1',
  number: 'TRX-20261203-0001',
  businessDate: '2026-12-03',
  createdAt: '2026-12-03T02:00:00.000Z',
  total: 25_000,
  paymentMethod: 'qris',
  status: 'partially_returned',
  itemCount: 2,
};

describe('TransactionRow', () => {
  it('shows number, total, method, and status', async () => {
    const onPress = jest.fn();
    const view = await render(<TransactionRow transaction={transaction} onPress={onPress} />);

    expect(view.getByText('TRX-20261203-0001')).toBeTruthy();
    expect(view.getByText('Rp25.000')).toBeTruthy();
    expect(view.getByText('QRIS')).toBeTruthy();
    expect(view.getByText('Retur sebagian')).toBeTruthy();

    await fireEvent.press(view.getByTestId('transaction.row.trx-1'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
