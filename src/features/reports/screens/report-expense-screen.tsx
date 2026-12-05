import { useState } from 'react';
import { Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Wallet } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { resolveDateRange } from '@/core/domain/date-range';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { useReportExpenses } from '../hooks/use-reports';
import { ReportExpenseRow } from '../components/report-expense-row';
import { ReportFilterHeader } from '../components/report-filter-header';
import { Card } from '@/ui/components/card';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';
import { asRupiah, formatIDR } from '@/core/domain/money';

export function ReportExpenseScreen() {
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [range, setRange] = useState<DateRange>(() => resolveDateRange('month', systemClock));
  const report = useReportExpenses(range);
  const data = report.data;

  const header = (
    <View className="p-4 pb-3">
      <ReportFilterHeader
        preset={preset}
        range={range}
        onChange={(nextPreset, nextRange) => {
          setPreset(nextPreset);
          setRange(nextRange);
        }}
      >
        {data ? (
          <View className="gap-3">
            <Card className="gap-1">
              <Text className="text-caption font-medium text-foreground-muted">
                Total pengeluaran
              </Text>
              <Text className="text-amount-md font-bold tabular-nums text-foreground">
                {formatIDR(asRupiah(data.total))}
              </Text>
              <Text className="text-caption text-foreground-muted">{data.count} transaksi</Text>
            </Card>
            <View className="flex-row gap-3">
              <Card className="flex-1 gap-1">
                <Text className="text-caption text-foreground-muted">Tunai</Text>
                <Text className="text-body font-semibold tabular-nums text-foreground">
                  {formatIDR(asRupiah(data.cashTotal))}
                </Text>
              </Card>
              <Card className="flex-1 gap-1">
                <Text className="text-caption text-foreground-muted">Non-tunai</Text>
                <Text className="text-body font-semibold tabular-nums text-foreground">
                  {formatIDR(asRupiah(data.nonCashTotal))}
                </Text>
              </Card>
            </View>
          </View>
        ) : null}
      </ReportFilterHeader>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header title="Pengeluaran" showBack />
      {report.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </View>
      ) : report.isError ? (
        <ErrorState onRetry={() => void report.refetch()} />
      ) : (
        <FlashList
          data={data?.categories ?? []}
          keyExtractor={(item) => item.categoryId}
          renderItem={({ item }) => <ReportExpenseRow row={item} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={Wallet}
              title="Belum ada pengeluaran"
              body="Pengeluaran pada periode ini masih kosong."
            />
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}
