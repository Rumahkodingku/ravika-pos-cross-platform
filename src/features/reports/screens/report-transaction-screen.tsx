import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { ReceiptText } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { resolveDateRange } from '@/core/domain/date-range';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { useReportTransactions } from '../hooks/use-report-transactions';
import { ReportFilterHeader } from '../components/report-filter-header';
import { ReportTransactionRow } from '../components/report-transaction-row';
import { Card } from '@/ui/components/card';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

export function ReportTransactionScreen() {
  const router = useRouter();
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [range, setRange] = useState<DateRange>(() => resolveDateRange('month', systemClock));
  const transactions = useReportTransactions({ range });
  const pages = transactions.data?.pages ?? [];
  const rows = pages.flatMap((page) => page.rows);
  const total = pages[0]?.total ?? 0;
  const count = pages[0]?.count ?? 0;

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
        <Card className="gap-1">
          <Text className="text-caption font-medium text-foreground-muted">Omzet bersih</Text>
          <Text className="text-amount-md font-bold tabular-nums text-foreground">
            {formatIDR(asRupiah(total))}
          </Text>
          <Text className="text-caption text-foreground-muted">{count} transaksi</Text>
        </Card>
      </ReportFilterHeader>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header title="Riwayat Transaksi" showBack />
      {transactions.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </View>
      ) : transactions.isError ? (
        <ErrorState onRetry={() => void transactions.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReportTransactionRow row={item} onPress={() => router.push(`/transaksi/${item.id}`)} />
          )}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={ReceiptText}
              title="Belum ada transaksi"
              body="Transaksi pada periode ini masih kosong."
            />
          }
          onEndReached={() => {
            if (transactions.hasNextPage && !transactions.isFetchingNextPage) {
              void transactions.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}
