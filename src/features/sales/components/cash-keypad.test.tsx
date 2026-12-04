import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { CashKeypad } from './cash-keypad';

describe('CashKeypad', () => {
  it('appends digits and supports backspace', async () => {
    const onChange = jest.fn();
    const view = await render(<CashKeypad value="10000" onChange={onChange} total={25_000} />);

    await fireEvent.press(view.getByTestId('pos.cash.keypad.5'));
    expect(onChange).toHaveBeenCalledWith('100005');

    await fireEvent.press(view.getByTestId('pos.cash.backspace'));
    expect(onChange).toHaveBeenCalledWith('1000');
  });

  it('fills exact and quick amounts', async () => {
    const onChange = jest.fn();
    const view = await render(<CashKeypad value="" onChange={onChange} total={25_000} />);

    await fireEvent.press(view.getByTestId('pos.cash.exact'));
    expect(onChange).toHaveBeenCalledWith('25000');

    await fireEvent.press(view.getByTestId('pos.cash.50000'));
    expect(onChange).toHaveBeenCalledWith('50000');

    await fireEvent.press(view.getByTestId('pos.cash.100000'));
    expect(onChange).toHaveBeenCalledWith('100000');
  });

  it('shows the formatted received amount', async () => {
    const view = await render(<CashKeypad value="50000" onChange={jest.fn()} total={25_000} />);
    expect(view.getAllByText('Rp50.000').length).toBeGreaterThan(0);
  });
});
