import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';

import { PinKeypad } from './pin-keypad';

async function press(element: Parameters<typeof fireEvent.press>[0]) {
  await act(async () => {
    fireEvent.press(element);
  });
}

describe('PinKeypad', () => {
  it('submits the entered pin once it has at least four digits', async () => {
    const onSubmit = jest.fn();
    const view = await render(<PinKeypad onSubmit={onSubmit} />);

    for (const digit of ['1', '2', '3']) {
      await press(view.getByTestId(`pin.keypad.${digit}`));
    }
    expect(onSubmit).not.toHaveBeenCalled();

    await press(view.getByTestId('pin.keypad.4'));
    await press(view.getByTestId('pin.submit'));

    expect(onSubmit).toHaveBeenCalledWith('1234');
  });

  it('removes the last digit on backspace', async () => {
    const onSubmit = jest.fn();
    const view = await render(<PinKeypad onSubmit={onSubmit} />);

    for (const digit of ['1', '2', '3']) {
      await press(view.getByTestId(`pin.keypad.${digit}`));
    }
    await press(view.getByTestId('pin.backspace'));
    for (const digit of ['4', '5']) {
      await press(view.getByTestId(`pin.keypad.${digit}`));
    }
    await press(view.getByTestId('pin.submit'));

    expect(onSubmit).toHaveBeenCalledWith('1245');
  });

  it('shows cooldown and disables submit', async () => {
    const view = await render(<PinKeypad onSubmit={jest.fn()} countdown={12} />);

    expect(view.getByTestId('pin.lock.countdown')).toBeTruthy();
    expect(view.getByTestId('pin.submit').props.accessibilityState.disabled).toBe(true);
  });
});
