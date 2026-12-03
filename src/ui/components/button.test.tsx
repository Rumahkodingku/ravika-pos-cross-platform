import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { Button } from './button';

describe('Button', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    const view = await render(<Button onPress={onPress}>Bayar</Button>);

    fireEvent.press(view.getByRole('button', { name: 'Bayar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    const view = await render(
      <Button disabled onPress={onPress}>
        Bayar
      </Button>,
    );

    fireEvent.press(view.getByRole('button', { name: 'Bayar' }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('does not call onPress while loading', async () => {
    const onPress = jest.fn();
    const view = await render(
      <Button loading onPress={onPress}>
        Bayar
      </Button>,
    );

    fireEvent.press(view.getByRole('button', { name: 'Bayar' }));

    expect(onPress).not.toHaveBeenCalled();
  });
});
