import { useState } from 'react';
import { Text, View } from 'react-native';
import { PieChart } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { resolveDateRange } from '@/core/domain/date-range';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { asRupiah, formatIDR, formatIDRValue } from '@/core/domain/money';
import { useReportSummary } from '../hooks/use-reports';
import { HppWarning } from '../components/hpp-warning';
import { ReportFilterHeader } from '../components/report-filter-header';
import { Card } from '@/ui/components/card';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { ReportRow } from '@/ui/components/report-row';
import { ScrollScreen } from '@/ui/components/scroll-screen';
import { Skeleton } from '@/ui/components/skeleton';

function Metric({
  label,
  value,
  tone = 'text-foreground',
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <Card className="flex-1 gap-1">
      <Text className="text-caption font-medium text-foreground-muted">{label}</Text>
      <Text
        className={`text-amount-md font-bold tabular-nums ${tone}`}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </Card>
  );
}

export function ReportSummaryScreen() {
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [range, setRange] = useState<DateRange>(() => resolveDateRange('month', systemClock));
  const summary = useReportSummary(range);
  const data = summary.data;

  return (
    <ScrollScreen header={<Header title="Ringkasan" showBack />}>
      <ReportFilterHeader
        preset={preset}
        range={range}
        onChange={(nextPreset, nextRange) => {
          setPreset(nextPreset);
          setRange(nextRange);
        }}
      />

      {summary.isLoading ? (
        <>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </>
      ) : summary.isError || !data ? (
        <ErrorState onRetry={() => void summary.refetch()} />
      ) : data.transactionCount === 0 && data.returns === 0 && data.expenses === 0 ? (
        <EmptyState
          icon={PieChart}
          title="Belum ada data"
          body="Transaksi, retur, dan pengeluaran pada periode ini masih kosong."
        />
      ) : (
        <>
          <View className="flex-row gap-3">
            <Metric label="Omzet bersih" value={formatIDRValue(data.netSales)} />
            <Metric
              label="Penjualan neto"
              value={formatIDRValue(data.salesNet)}
              tone="text-primary-text"
            />
          </View>
          <View className="flex-row gap-3">
            <Metric
              label="Laba kotor"
              value={formatIDRValue(data.grossProfit)}
              tone={data.grossProfit < 0 ? 'text-danger' : 'text-success'}
            />
            <Metric label="Pengeluaran" value={formatIDR(asRupiah(data.expenses))} />
          </View>

          {data.hasIncompleteCost ? (
            <View testID="report.summary.hpp-warning">
              <HppWarning />
            </View>
          ) : null}

          <Card className="gap-0">
            <Text className="mb-2 text-body font-semibold text-foreground">Rincian penjualan</Text>
            <ReportRow label="Omzet kotor" value={formatIDR(asRupiah(data.grossSales))} />
            <ReportRow label="Diskon" value={formatIDRValue(-data.discount)} />
            <ReportRow label="Omzet bersih" value={formatIDRValue(data.netSales)} />
            <ReportRow label="Retur" value={formatIDRValue(-data.returns)} />
            <ReportRow label="Penjualan neto" value={formatIDRValue(data.salesNet)} strong />
            <ReportRow label="HPP" value={formatIDRValue(data.cogs)} />
            <ReportRow
              label="Laba kotor"
              value={formatIDRValue(data.grossProfit)}
              strong
              tone={data.grossProfit < 0 ? 'danger' : 'success'}
            />
            <ReportRow label="Jumlah transaksi" value={String(data.transactionCount)} />
            <ReportRow
              label="Rata-rata transaksi"
              value={formatIDR(asRupiah(data.averageTransaction))}
              divider={false}
            />
          </Card>

          <Card className="gap-0">
            <Text className="mb-2 text-body font-semibold text-foreground">Arus kas</Text>
            <ReportRow
              label="Kas tunai bersih"
              value={formatIDRValue(data.cashNet)}
              tone={data.cashNet < 0 ? 'danger' : 'default'}
            />
            <ReportRow
              label="Kas non-tunai bersih"
              value={formatIDRValue(data.nonCashNet)}
              tone={data.nonCashNet < 0 ? 'danger' : 'default'}
              divider={false}
            />
          </Card>
        </>
      )}
    </ScrollScreen>
  );
}
