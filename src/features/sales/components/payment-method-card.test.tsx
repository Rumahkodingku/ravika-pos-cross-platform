import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { PaymentMethodCard } from './payment-method-card';

describe('PaymentMethodCard', () => {
  it('renders the three methods and selects one', async () => {
    const onChange = jest.fn();
    const view = await render(<PaymentMethodCard value={null} onChange={onChange} />);

    await fireEvent.press(view.getByTestId('pos.payment.qris'));
    expect(onChange).toHaveBeenCalledWith('qris');

    await fireEvent.press(view.getByTestId('pos.payment.transfer'));
    expect(onChange).toHaveBeenCalledWith('transfer');
  });

  it('marks the selected method', async () => {
    const view = await render(<PaymentMethodCard value="cash" onChange={jest.fn()} />);
    expect(view.getByTestId('pos.payment.cash').props.accessibilityState.selected).toBe(true);
  });
});
