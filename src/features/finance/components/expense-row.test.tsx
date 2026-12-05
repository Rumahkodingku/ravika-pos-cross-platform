import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { ExpenseRow } from './expense-row';

const expense = {
  id: 'expense-1',
  businessDate: '2026-12-05',
  categoryId: 'category-1',
  categoryName: 'Operasional',
  amount: 25_000,
  paymentMethod: 'cash' as const,
  note: 'Gas',
  createdAt: '2026-12-05T02:00:00.000Z',
  updatedAt: '2026-12-05T02:00:00.000Z',
};

describe('ExpenseRow', () => {
  it('shows date, category, method, note, and amount', async () => {
    const onPress = jest.fn();
    const view = await render(<ExpenseRow expense={expense} onPress={onPress} />);

    expect(view.getByText('Operasional')).toBeTruthy();
    expect(view.getByText('Tunai')).toBeTruthy();
    expect(view.getByText('Gas')).toBeTruthy();
    expect(view.getByText('Rp25.000')).toBeTruthy();
    expect(view.getByText('05 Des 2026')).toBeTruthy();

    await fireEvent.press(view.getByTestId('expense.row.expense-1'));
    expect(onPress).toHaveBeenCalled();
  });
});
