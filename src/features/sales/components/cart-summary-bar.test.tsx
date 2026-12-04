import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { CartSummaryBar } from './cart-summary-bar';

describe('CartSummaryBar', () => {
  it('disables checkout when empty', async () => {
    const onCheckout = jest.fn();
    const view = await render(
      <CartSummaryBar itemCount={0} total={0} onOpenCart={jest.fn()} onCheckout={onCheckout} />,
    );

    await fireEvent.press(view.getByTestId('pos.cart.checkout'));
    expect(onCheckout).not.toHaveBeenCalled();
  });

  it('shows item count and total and opens checkout', async () => {
    const onCheckout = jest.fn();
    const onOpenCart = jest.fn();
    const view = await render(
      <CartSummaryBar itemCount={3} total={45_000} onOpenCart={onOpenCart} onCheckout={onCheckout} />,
    );

    expect(view.getByText('3 item')).toBeTruthy();
    expect(view.getByText('Rp45.000')).toBeTruthy();

    await fireEvent.press(view.getByTestId('pos.cart.open'));
    expect(onOpenCart).toHaveBeenCalledTimes(1);

    await fireEvent.press(view.getByTestId('pos.cart.checkout'));
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});
