import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Plus, Wallet } from 'lucide-react-native';

import { systemClock } from '@/core/domain/clock';
import { resolveDateRange } from '@/core/domain/date-range';
import type { DateRange, DateRangePreset } from '@/core/domain/date-range';
import { useExpenseCategories } from '../hooks/use-expense-categories';
import { useExpenseList } from '../hooks/use-expenses';
import type { ExpensePaymentMethod } from '../types';
import { ExpenseRow } from '../components/expense-row';
import { Chip } from '@/ui/components/chip';
import { DateRangeChips } from '@/ui/components/date-range-chips';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Screen } from '@/ui/components/screen';
import { Select } from '@/ui/components/select';
import { Skeleton } from '@/ui/components/skeleton';

const methods: { value: ExpensePaymentMethod | 'all'; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'cash', label: 'Tunai' },
  { value: 'non_cash', label: 'Non-tunai' },
];

export function ExpenseListScreen() {
  const router = useRouter();
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [range, setRange] = useState<DateRange>(() => resolveDateRange('month', systemClock));
  const [categoryId, setCategoryId] = useState<string>('all');
  const [paymentMethod, setPaymentMethod] = useState<ExpensePaymentMethod | 'all'>('all');

  const categories = useExpenseCategories();
  const expenses = useExpenseList({ range, categoryId, paymentMethod });
  const rows = expenses.data?.pages.flat() ?? [];

  const categoryOptions = [
    { value: 'all', label: 'Semua kategori' },
    ...(categories.data ?? []).map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ];

  const header = (
    <View className="gap-4 p-4 pb-3">
      <DateRangeChips
        preset={preset}
        range={range}
        testPrefix="expense.list.filter"
        onChange={(nextPreset, nextRange) => {
          setPreset(nextPreset);
          setRange(nextRange);
        }}
      />

      <Select
        label="Kategori"
        value={categoryId}
        options={categoryOptions}
        onChange={setCategoryId}
        testID="expense.list.category"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {methods.map((method) => (
          <Chip
            key={method.value}
            label={method.label}
            selected={paymentMethod === method.value}
            testID={`expense.list.method.${method.value}`}
            onPress={() => setPaymentMethod(method.value)}
          />
        ))}
      </ScrollView>

      <Text className="text-caption text-foreground-muted">{rows.length} pengeluaran</Text>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header
        title="Pengeluaran"
        showBack
        actions={
          <IconButton
            icon={Plus}
            accessibilityLabel="Tambah pengeluaran"
            testID="expense.list.add"
            onPress={() => router.push('/pengeluaran/baru')}
          />
        }
      />

      {expenses.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </View>
      ) : expenses.isError ? (
        <ErrorState onRetry={() => void expenses.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ExpenseRow expense={item} onPress={() => router.push(`/pengeluaran/${item.id}`)} />
          )}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={Wallet}
              title="Belum ada pengeluaran"
              body="Catat pengeluaran tunai dan non-tunai agar laporan kas akurat."
              actionLabel="Tambah Pengeluaran"
              onAction={() => router.push('/pengeluaran/baru')}
            />
          }
          onEndReached={() => {
            if (expenses.hasNextPage && !expenses.isFetchingNextPage) {
              void expenses.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}
