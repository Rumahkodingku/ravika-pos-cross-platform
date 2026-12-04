import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { asRupiah } from '@/core/domain/money';
import { asQtyMilli } from '@/core/domain/quantity';
import { CartLine } from './cart-line';
import type { CartLine as CartLineData } from '../types';

const line: CartLineData = {
  productId: 'p1',
  name: 'Gula Pasir',
  sku: 'GULA-1',
  unit: 'kg',
  unitPrice: asRupiah(15_000),
  qtyMilli: asQtyMilli(500),
  trackStock: true,
  stockAtAddMilli: 10_000,
};

describe('CartLine', () => {
  it('shows the line total and emits decimal quantity changes', async () => {
    const onQtyChange = jest.fn();
    const view = await render(
      <CartLine line={line} onQtyChange={onQtyChange} onRemove={jest.fn()} />,
    );

    expect(view.getByText('Gula Pasir')).toBeTruthy();
    expect(view.getByText('Rp7.500')).toBeTruthy();

    await fireEvent.changeText(view.getByTestId('pos.cart.qty.p1'), '0,75');
    expect(onQtyChange).toHaveBeenCalledWith(750);

    await fireEvent.changeText(view.getByTestId('pos.cart.qty.p1'), '0');
    expect(view.getByText('Qty harus lebih dari 0.')).toBeTruthy();
  });

  it('increments by one unit and removes explicitly', async () => {
    const onQtyChange = jest.fn();
    const onRemove = jest.fn();
    const view = await render(
      <CartLine line={line} onQtyChange={onQtyChange} onRemove={onRemove} />,
    );

    await fireEvent.press(view.getByTestId('pos.cart.qty.inc.p1'));
    expect(onQtyChange).toHaveBeenCalledWith(1_500);

    await fireEvent.press(view.getByTestId('pos.cart.remove.p1'));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
