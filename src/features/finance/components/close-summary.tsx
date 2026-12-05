import { Text } from 'react-native';

import { asRupiah, formatIDR } from '@/core/domain/money';
import type { CloseCashComponents } from '../types';
import { Card } from '@/ui/components/card';
import { ReportRow } from '@/ui/components/report-row';

type CloseSummaryProps = {
  components: CloseCashComponents;
  expectedCash: number;
};

export function CloseSummary({ components, expectedCash }: CloseSummaryProps) {
  return (
    <Card className="gap-0">
      <Text className="mb-2 text-body font-semibold text-foreground">Ringkasan kas</Text>
      <ReportRow label="Penjualan tunai" value={formatIDR(asRupiah(components.cashSales))} />
      <ReportRow label="Penjualan non-tunai" value={formatIDR(asRupiah(components.nonCashSales))} />
      <ReportRow label="Refund tunai" value={formatIDR(asRupiah(components.cashRefunds))} />
      <ReportRow label="Refund non-tunai" value={formatIDR(asRupiah(components.nonCashRefunds))} />
      <ReportRow label="Pengeluaran tunai" value={formatIDR(asRupiah(components.cashExpenses))} />
      <ReportRow
        label="Pengeluaran non-tunai"
        value={formatIDR(asRupiah(components.nonCashExpenses))}
      />
      <ReportRow
        label="Kas seharusnya"
        value={formatIDR(asRupiah(Math.max(0, expectedCash)))}
        strong
        tone={expectedCash < 0 ? 'danger' : 'default'}
        divider={false}
        className="pt-4"
      />
      {expectedCash < 0 ? (
        <Text className="pb-1 text-caption text-danger">
          Kas seharusnya negatif. Periksa kas awal dan pengeluaran.
        </Text>
      ) : null}
    </Card>
  );
}
