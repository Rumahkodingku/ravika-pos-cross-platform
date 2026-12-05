import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { History } from 'lucide-react-native';

import { formatBusinessDateID } from '@/core/domain/date';
import { formatIDRValue } from '@/core/domain/money';
import { useDailyCloseHistory } from '../hooks/use-daily-close';
import type { DailyCloseHistoryRow } from '../types';
import { Badge } from '@/ui/components/badge';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

function statusOf(row: DailyCloseHistoryRow) {
  if (row.isStale) return { label: 'Perlu tutup ulang', variant: 'warning' as const };
  if (row.difference === 0) return { label: 'Sudah ditutup', variant: 'success' as const };
  return { label: 'Sudah ditutup', variant: 'info' as const };
}

export function DailyCloseHistoryScreen() {
  const router = useRouter();
  const history = useDailyCloseHistory();
  const rows = history.data?.pages.flat() ?? [];

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header title="Riwayat Tutup Buku" showBack />
      {history.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </View>
      ) : history.isError ? (
        <ErrorState onRetry={() => void history.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const status = statusOf(item);
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Rekap ${formatBusinessDateID(item.businessDate)}`}
                testID={`close.history.row.${item.businessDate}`}
                onPress={() => router.push(`/tutup-buku/ringkasan/${item.businessDate}`)}
                className="min-h-24 gap-2 border-b border-border bg-surface px-4 py-4"
              >
                <View className="flex-row items-center justify-between gap-3">
                  <Text className="text-body font-semibold text-foreground">
                    {formatBusinessDateID(item.businessDate)}
                  </Text>
                  <Badge label={status.label} variant={status.variant} />
                </View>
                <View className="flex-row flex-wrap justify-between gap-x-4 gap-y-1">
                  <Text className="text-caption text-foreground-muted">
                    Seharusnya {formatIDRValue(item.expectedCash)}
                  </Text>
                  <Text className="text-caption text-foreground-muted">
                    Fisik {formatIDRValue(item.actualCash)}
                  </Text>
                </View>
                <Text
                  className={`text-body-sm font-semibold tabular-nums ${
                    item.difference === 0
                      ? 'text-success'
                      : item.difference < 0
                        ? 'text-danger'
                        : 'text-warning'
                  }`}
                >
                  Selisih {item.difference === 0 ? 'Pas' : formatIDRValue(item.difference)}
                </Text>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon={History}
              title="Belum ada tutup buku"
              body="Simpan tutup buku harian untuk melihat riwayat kas."
              actionLabel="Tutup Buku"
              onAction={() => router.push('/tutup-buku')}
            />
          }
          onEndReached={() => {
            if (history.hasNextPage && !history.isFetchingNextPage) {
              void history.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}
