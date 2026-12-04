import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { ReceiptText } from 'lucide-react-native';

import { useDebouncedValue } from '@/core/utils/use-debounced-value';
import { useTransactionList } from '../hooks/use-pos';
import type {
  DatePreset,
  PaymentMethod,
  TransactionFilters,
  TransactionStatus,
} from '../types';
import { Chip } from '@/ui/components/chip';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';
import { SearchInput } from '@/ui/components/search-input';
import { Skeleton } from '@/ui/components/skeleton';
import { TransactionRow } from '../components/transaction-row';

const datePresets: { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Hari ini' },
  { value: '7d', label: '7 hari' },
  { value: '30d', label: '30 hari' },
  { value: 'all', label: 'Semua' },
];

const payments: { value: PaymentMethod | 'all'; label: string }[] = [
  { value: 'all', label: 'Semua metode' },
  { value: 'cash', label: 'Tunai' },
  { value: 'qris', label: 'QRIS' },
  { value: 'transfer', label: 'Transfer' },
];

const statuses: { value: TransactionStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Semua status' },
  { value: 'paid', label: 'Lunas' },
  { value: 'partially_returned', label: 'Retur sebagian' },
  { value: 'fully_returned', label: 'Retur penuh' },
];

export function TransactionHistoryScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [datePreset, setDatePreset] = useState<DatePreset>('today');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | 'all'>('all');
  const [status, setStatus] = useState<TransactionStatus | 'all'>('all');
  const debouncedSearch = useDebouncedValue(search, 200);

  const filters: TransactionFilters = {
    search: debouncedSearch.trim().toLowerCase(),
    datePreset,
    paymentMethod,
    status,
  };

  const transactions = useTransactionList(filters);
  const rows = transactions.data?.pages.flat() ?? [];

  const header = (
    <View className="gap-3 p-4 pb-3">
      <SearchInput
        value={search}
        onChangeText={setSearch}
        placeholder="Cari nomor transaksi"
        testID="transaction.list.search"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {datePresets.map((preset) => (
          <Chip
            key={preset.value}
            label={preset.label}
            selected={datePreset === preset.value}
            onPress={() => setDatePreset(preset.value)}
            testID={`transaction.list.filter.${preset.value}`}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {payments.map((payment) => (
          <Chip
            key={payment.value}
            label={payment.label}
            selected={paymentMethod === payment.value}
            onPress={() => setPaymentMethod(payment.value)}
            testID={`transaction.list.payment.${payment.value}`}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {statuses.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            selected={status === item.value}
            onPress={() => setStatus(item.value)}
            testID={`transaction.list.status.${item.value}`}
          />
        ))}
      </ScrollView>

      <Text className="text-caption text-foreground-muted">
        {rows.length} transaksi ditampilkan
      </Text>
    </View>
  );

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Header title="Riwayat Transaksi" showBack />
      {transactions.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-12 w-full" />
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
            <TransactionRow
              transaction={item}
              onPress={() => router.push(`/transaksi/${item.id}`)}
            />
          )}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={ReceiptText}
              title="Belum ada transaksi"
              body="Transaksi yang tersimpan akan muncul di sini."
              actionLabel="Buka Kasir"
              onAction={() => router.push('/kasir')}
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
