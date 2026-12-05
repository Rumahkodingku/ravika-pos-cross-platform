import { useState } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { ShoppingBag } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { resolveDateRange } from '@/core/domain/date-range';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { useReportProducts } from '../hooks/use-reports';
import { HppWarning } from '../components/hpp-warning';
import { ReportFilterHeader } from '../components/report-filter-header';
import { ReportProductRow } from '../components/report-product-row';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

export function ReportProductScreen() {
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [range, setRange] = useState<DateRange>(() => resolveDateRange('month', systemClock));
  const products = useReportProducts(range);
  const pages = products.data?.pages ?? [];
  const rows = pages.flatMap((page) => page.rows);
  const hasIncompleteCost = pages[0]?.hasIncompleteCost ?? false;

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
        {hasIncompleteCost ? (
          <View testID="report.products.hpp-warning">
            <HppWarning />
          </View>
        ) : null}
      </ReportFilterHeader>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header title="Penjualan Produk" showBack />
      {products.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </View>
      ) : products.isError ? (
        <ErrorState onRetry={() => void products.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item, index) => item.productId ?? `${item.name}-${index}`}
          renderItem={({ item }) => <ReportProductRow row={item} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={ShoppingBag}
              title="Belum ada penjualan produk"
              body="Penjualan dan retur pada periode ini masih kosong."
            />
          }
          onEndReached={() => {
            if (products.hasNextPage && !products.isFetchingNextPage) {
              void products.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}
