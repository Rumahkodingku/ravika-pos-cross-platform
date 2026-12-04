import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { ReturnLine } from './return-line';
import type { TransactionItemDetail } from '../types';

const item: TransactionItemDetail = {
  id: 'ti-1',
  productId: 'p-1',
  productName: 'Gula Pasir',
  sku: 'GULA-1',
  unit: 'kg',
  qtyMilli: 3_000,
  unitPrice: 15_000,
  lineSubtotal: 45_000,
  discountShare: 0,
  lineTotal: 45_000,
  returnedQtyMilli: 1_000,
  refundedAmount: 15_000,
};

describe('ReturnLine', () => {
  it('shows remaining qty, refund preview, and emits qty changes', async () => {
    const onQtyChange = jest.fn();
    const view = await render(
      <ReturnLine item={item} qtyText="1" onQtyChange={onQtyChange} refundPreview={15_000} />,
    );

    expect(view.getByText('Gula Pasir')).toBeTruthy();
    expect(view.getByText(/Sisa 2 kg/)).toBeTruthy();
    expect(view.getByText('Rp15.000')).toBeTruthy();

    await fireEvent.changeText(view.getByTestId('return.qty.ti-1'), '2');
    expect(onQtyChange).toHaveBeenCalledWith('2');
  });

  it('shows a validation error', async () => {
    const view = await render(
      <ReturnLine
        item={item}
        qtyText="9"
        onQtyChange={jest.fn()}
        refundPreview={0}
        error="Qty melebihi sisa."
      />,
    );

    expect(view.getByText('Qty melebihi sisa.')).toBeTruthy();
  });
});
