import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Boxes } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { formatBusinessDateID } from '@/core/domain/date';
import { resolveStockPointDate } from '@/core/domain/date-range';
import type { StockPointPreset } from '@/core/domain/date-range';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { useReportStock } from '../hooks/use-reports';
import { ReportStockRow } from '../components/report-stock-row';
import { Card } from '@/ui/components/card';
import { Chip } from '@/ui/components/chip';
import { DatePickerSheet } from '@/ui/components/date-picker-sheet';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { Skeleton } from '@/ui/components/skeleton';

type StockPreset = StockPointPreset | 'custom';

const presets: { value: StockPointPreset; label: string }[] = [
  { value: 'today', label: 'Hari ini' },
  { value: '7d', label: '7 hari lalu' },
  { value: 'month', label: 'Awal bulan' },
];

export function ReportStockScreen() {
  const [preset, setPreset] = useState<StockPreset>('today');
  const [date, setDate] = useState<string>(() => resolveStockPointDate('today', systemClock));
  const [pickerOpen, setPickerOpen] = useState(false);
  const stock = useReportStock(date);
  const pages = stock.data?.pages ?? [];
  const rows = pages.flatMap((page) => page.rows);
  const totalCount = pages[0]?.totalCount ?? 0;
  const totalValue = pages[0]?.totalValue ?? 0;
  const today = resolveStockPointDate('today', systemClock);

  const header = (
    <View className="gap-4 p-4 pb-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {presets.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            selected={preset === item.value}
            testID={`report.range.${item.value}`}
            onPress={() => {
              setPreset(item.value);
              setDate(resolveStockPointDate(item.value, systemClock));
            }}
          />
        ))}
        <Chip
          label={preset === 'custom' ? formatBusinessDateID(date) : 'Pilih tanggal'}
          selected={preset === 'custom'}
          testID="report.range.custom"
          onPress={() => setPickerOpen(true)}
        />
      </ScrollView>

      <Card className="gap-1">
        <Text className="text-caption font-medium text-foreground-muted">Nilai stok</Text>
        <Text className="text-amount-md font-bold tabular-nums text-foreground">
          {formatIDR(asRupiah(totalValue))}
        </Text>
        <Text className="text-caption text-foreground-muted">
          {totalCount} produk dilacak · posisi {formatBusinessDateID(date)}
        </Text>
      </Card>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header title="Stok" showBack />
      {stock.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </View>
      ) : stock.isError ? (
        <ErrorState onRetry={() => void stock.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ReportStockRow row={item} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={Boxes}
              title="Belum ada produk dilacak"
              body="Aktifkan lacak stok pada produk untuk melihat laporan ini."
            />
          }
          onEndReached={() => {
            if (stock.hasNextPage && !stock.isFetchingNextPage) void stock.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}

      <DatePickerSheet
        visible={pickerOpen}
        mode="single"
        initialRange={{ from: date, to: date }}
        maxDate={today}
        onClose={() => setPickerOpen(false)}
        onApply={(range) => {
          setPickerOpen(false);
          setPreset('custom');
          setDate(range.from);
        }}
      />
    </Screen>
  );
}
