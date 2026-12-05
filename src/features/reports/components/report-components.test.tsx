import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react-native';

import { HppWarning } from './hpp-warning';
import { ReportProductRow } from './report-product-row';
import { ReportStockRow } from './report-stock-row';

describe('report components', () => {
  it('warns about incomplete cost', async () => {
    const view = await render(<HppWarning />);
    expect(view.getByText('HPP belum lengkap')).toBeTruthy();
  });

  it('shows a return-only product with negative net quantity', async () => {
    const view = await render(
      <ReportProductRow
        row={{
          productId: 'product-1',
          name: 'Gula',
          sku: 'GULA-1',
          qtySoldMilli: 0,
          qtyReturnedMilli: 2_000,
          qtyNetMilli: -2_000,
          salesNet: -30_000,
          cogs: -20_000,
          grossProfit: -10_000,
          returnValue: 30_000,
        }}
      />,
    );

    expect(view.getByText('Neto -2')).toBeTruthy();
    expect(view.getByText('Retur 2')).toBeTruthy();
  });

  it('renders a negative stock value without crashing', async () => {
    const view = await render(
      <ReportStockRow
        row={{
          id: 'product-negative',
          name: 'Gula',
          unit: 'pcs',
          isActive: true,
          stockMilli: -500,
          minStockMilli: 1_000,
          costPrice: 10_000,
          stockValue: -5_000,
          isCritical: true,
        }}
      />,
    );

    expect(view.getByText('-0,5 pcs')).toBeTruthy();
    expect(view.getByText('Nilai -Rp5.000')).toBeTruthy();
  });

  it('marks critical stock rows', async () => {
    const view = await render(
      <ReportStockRow
        row={{
          id: 'product-1',
          name: 'Kopi',
          unit: 'pcs',
          isActive: true,
          stockMilli: 500,
          minStockMilli: 1_000,
          costPrice: 10_000,
          stockValue: 5_000,
          isCritical: true,
        }}
      />,
    );

    expect(view.getByText('Kritis')).toBeTruthy();
    expect(view.getByText('0,5 pcs')).toBeTruthy();
  });
});
