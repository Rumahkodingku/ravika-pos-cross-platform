import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';

import { CurrencyInput } from './currency-input';
import { QuantityInput } from './quantity-input';

describe('CurrencyInput', () => {
  it('formats digits as rupiah and emits raw digits', async () => {
    const onChangeText = jest.fn();
    const view = await render(
      <CurrencyInput label="Harga jual" value="15000" onChangeText={onChangeText} />,
    );

    expect(view.getByDisplayValue('Rp15.000')).toBeTruthy();
    await act(async () => {
      fireEvent.changeText(view.getByLabelText('Harga jual'), 'Rp20.000');
    });
    expect(onChangeText).toHaveBeenCalledWith('20000');
  });
});

describe('QuantityInput', () => {
  it('accepts comma decimals and rejects more than three decimals', async () => {
    const onChangeText = jest.fn();
    const view = await render(
      <QuantityInput label="Qty" value="" onChangeText={onChangeText} unit="kg" />,
    );

    await act(async () => {
      fireEvent.changeText(view.getByLabelText('Qty dalam kg'), '1,5');
    });
    expect(onChangeText).toHaveBeenCalledWith('1,5');

    onChangeText.mockClear();
    await act(async () => {
      fireEvent.changeText(view.getByLabelText('Qty dalam kg'), '1,2345');
    });
    expect(onChangeText).not.toHaveBeenCalled();
  });
});
