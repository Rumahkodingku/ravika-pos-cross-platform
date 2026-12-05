import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react-native';

import { CloseSummary } from './close-summary';

const components = {
  cashSales: 50_000,
  nonCashSales: 25_000,
  cashRefunds: 5_000,
  nonCashRefunds: 2_000,
  cashExpenses: 10_000,
  nonCashExpenses: 1_000,
};

describe('CloseSummary', () => {
  it('shows every cash component and expected cash', async () => {
    const view = await render(<CloseSummary components={components} expectedCash={35_000} />);

    expect(view.getByText('Penjualan tunai')).toBeTruthy();
    expect(view.getByText('Penjualan non-tunai')).toBeTruthy();
    expect(view.getByText('Refund tunai')).toBeTruthy();
    expect(view.getByText('Pengeluaran non-tunai')).toBeTruthy();
    expect(view.getByText('Rp35.000')).toBeTruthy();
  });

  it('warns when expected cash is negative', async () => {
    const view = await render(<CloseSummary components={components} expectedCash={-1_000} />);
    expect(view.getByText('-Rp1.000')).toBeTruthy();
    expect(
      view.getByText('Kas seharusnya negatif. Periksa kas awal dan pengeluaran.'),
    ).toBeTruthy();
  });
});
