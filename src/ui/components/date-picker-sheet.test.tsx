import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

import { DatePickerSheet } from './date-picker-sheet';

describe('DatePickerSheet', () => {
  it('selects a single date and applies it', async () => {
    const onApply = jest.fn();
    const view = await render(
      <DatePickerSheet
        visible
        mode="single"
        initialRange={{ from: '2026-12-05', to: '2026-12-05' }}
        maxDate="2026-12-05"
        onClose={jest.fn()}
        onApply={onApply}
      />,
    );

    await fireEvent.press(view.getByTestId('date-picker.day.2026-12-04'));
    await fireEvent.press(view.getByTestId('date-picker.apply'));

    expect(onApply).toHaveBeenCalledWith({ from: '2026-12-04', to: '2026-12-04' });
  });

  it('selects an inclusive range', async () => {
    const onApply = jest.fn();
    const view = await render(
      <DatePickerSheet
        visible
        mode="range"
        initialRange={{ from: '2026-12-01', to: '2026-12-05' }}
        maxDate="2026-12-05"
        onClose={jest.fn()}
        onApply={onApply}
      />,
    );

    await fireEvent.press(view.getByTestId('date-picker.day.2026-12-02'));
    await fireEvent.press(view.getByTestId('date-picker.day.2026-12-04'));
    await fireEvent.press(view.getByTestId('date-picker.apply'));

    expect(onApply).toHaveBeenCalledWith({ from: '2026-12-02', to: '2026-12-04' });
  });

  it('disables future dates', async () => {
    const view = await render(
      <DatePickerSheet
        visible
        mode="single"
        initialRange={{ from: '2026-12-05', to: '2026-12-05' }}
        maxDate="2026-12-05"
        onClose={jest.fn()}
        onApply={jest.fn()}
      />,
    );

    expect(
      view.getByTestId('date-picker.day.2026-12-06').props.accessibilityState.disabled,
    ).toBe(true);
  });
});
