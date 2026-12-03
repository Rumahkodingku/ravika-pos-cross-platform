import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { History } from 'lucide-react-native';

import { useProduct } from '@/features/catalog/hooks/use-products';
import { useStockMovements } from '../hooks/use-stock';
import { StockMovementRow } from '../components/stock-movement-row';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { Screen } from '@/ui/components/screen';

export function StockMovementsScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const productId = typeof params.id === 'string' ? params.id : '';
  const product = useProduct(productId);
  const movements = useStockMovements(productId);
  const rows = movements.data?.pages.flat() ?? [];

  return (
    <Screen edges={['left', 'right']}>
      <Header title={product.data ? `Mutasi ${product.data.name}` : 'Riwayat Mutasi'} showBack />
      {movements.isLoading ? (
        <Text className="p-4 text-body text-foreground-muted">Memuat mutasi...</Text>
      ) : movements.isError ? (
        <ErrorState onRetry={() => void movements.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <StockMovementRow movement={item} />}
          ListEmptyComponent={
            <EmptyState
              icon={History}
              title="Belum ada mutasi"
              body="Stok awal dan penyesuaian stok akan muncul di sini."
            />
          }
          onEndReached={() => {
            if (movements.hasNextPage && !movements.isFetchingNextPage) void movements.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
      <View />
    </Screen>
  );
}
