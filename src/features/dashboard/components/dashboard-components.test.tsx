import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import { TrendingUp } from 'lucide-react-native';

import { CloseStatusCard } from './close-status-card';
import { DashboardMetricCard } from './dashboard-metric-card';
import { QuickActions } from './quick-actions';

describe('dashboard components', () => {
  it('renders a metric with label and value', async () => {
    const view = await render(
      <DashboardMetricCard
        label="Penjualan neto"
        value="Rp30.000"
        icon={TrendingUp}
        testID="dashboard.metric.sales-net"
      />,
    );

    expect(view.getByText('Penjualan neto')).toBeTruthy();
    expect(view.getByTestId('dashboard.metric.sales-net').props.children).toBe('Rp30.000');
  });

  it('shows the three close states and CTA', async () => {
    const onPress = jest.fn();
    const view = await render(
      <CloseStatusCard status="stale" actualCash={100_000} onPress={onPress} />,
    );

    expect(view.getByText('Perlu tutup ulang')).toBeTruthy();
    await fireEvent.press(view.getByTestId('dashboard.close.cta'));
    expect(onPress).toHaveBeenCalled();
  });

  it('offers four quick actions', async () => {
    const actions = {
      onCashier: jest.fn(),
      onAddProduct: jest.fn(),
      onExpense: jest.fn(),
      onClose: jest.fn(),
    };
    const view = await render(<QuickActions {...actions} />);

    await fireEvent.press(view.getByTestId('dashboard.quick.cashier'));
    await fireEvent.press(view.getByTestId('dashboard.quick.add-product'));
    await fireEvent.press(view.getByTestId('dashboard.quick.expense'));
    await fireEvent.press(view.getByTestId('dashboard.quick.close'));

    expect(actions.onCashier).toHaveBeenCalled();
    expect(actions.onAddProduct).toHaveBeenCalled();
    expect(actions.onExpense).toHaveBeenCalled();
    expect(actions.onClose).toHaveBeenCalled();
  });
});
