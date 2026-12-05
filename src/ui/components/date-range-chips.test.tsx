import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';

import { DateRangeChips } from './date-range-chips';

const clock = { now: () => new Date('2026-12-05T02:00:00.000Z') };

describe('DateRangeChips', () => {
  it('resolves a preset range', async () => {
    const onChange = jest.fn();
    const view = await render(
      <DateRangeChips
        preset="month"
        range={{ from: '2026-12-01', to: '2026-12-05' }}
        onChange={onChange}
        clock={clock}
      />,
    );

    await fireEvent.press(view.getByTestId('report.range.7d'));

    expect(onChange).toHaveBeenCalledWith('7d', { from: '2026-11-29', to: '2026-12-05' });
  });

  it('applies a custom range through the picker', async () => {
    const onChange = jest.fn();
    const view = await render(
      <DateRangeChips
        preset="month"
        range={{ from: '2026-12-01', to: '2026-12-05' }}
        onChange={onChange}
        clock={clock}
      />,
    );

    await fireEvent.press(view.getByTestId('report.range.custom'));
    await fireEvent.press(view.getByTestId('date-picker.day.2026-12-02'));
    await fireEvent.press(view.getByTestId('date-picker.day.2026-12-04'));
    await act(async () => {
      fireEvent.press(view.getByTestId('date-picker.apply'));
    });

    expect(onChange).toHaveBeenCalledWith('custom', {
      from: '2026-12-02',
      to: '2026-12-04',
    });
  });
});
