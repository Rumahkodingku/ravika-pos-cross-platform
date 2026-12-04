import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { PosProductCard } from './pos-product-card';
import type { PosProduct } from '../types';

const product: PosProduct = {
  id: 'p1',
  name: 'Gula Pasir',
  sku: 'GULA-1',
  categoryId: null,
  categoryName: null,
  sellPrice: 15_000,
  unit: 'kg',
  trackStock: true,
  stockMilli: -500,
  minStockMilli: 2_000,
  isFavorite: true,
};

describe('PosProductCard', () => {
  it('shows product price and stock and handles a tap', async () => {
    const onPress = jest.fn();
    const view = await render(<PosProductCard product={product} onPress={onPress} />);

    expect(view.getByText('Gula Pasir')).toBeTruthy();
    expect(view.getByText('Rp15.000')).toBeTruthy();
    expect(view.getByText('Stok -0,5 kg')).toBeTruthy();

    await fireEvent.press(view.getByTestId('pos.product.p1'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
