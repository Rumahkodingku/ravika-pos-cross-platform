import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Package, Plus } from 'lucide-react-native';

import { formatIDRValue } from '@/core/domain/money';
import { formatQty, asQtyMilli, formatSignedQty } from '@/core/domain/quantity';
import { useDebouncedValue } from '@/core/utils/use-debounced-value';
import { useCriticalStock, useStockSummary } from '@/features/inventory/hooks/use-stock';
import { useCategories } from '../hooks/use-categories';
import { useProducts } from '../hooks/use-products';
import type { ProductFilters, ProductStatusFilter } from '../types';
import { ProductRow } from '../components/product-row';
import { Badge } from '@/ui/components/badge';
import { Card } from '@/ui/components/card';
import { Chip } from '@/ui/components/chip';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Screen } from '@/ui/components/screen';
import { SearchInput } from '@/ui/components/search-input';
import { Skeleton } from '@/ui/components/skeleton';

export function ProductListScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [status, setStatus] = useState<ProductStatusFilter>('active');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 200);
  const filters: ProductFilters = {
    search: debouncedSearch.trim().toLowerCase(),
    categoryId,
    status,
    lowStockOnly,
  };

  const products = useProducts(filters);
  const categories = useCategories();
  const summary = useStockSummary();
  const critical = useCriticalStock(5);
  const rows = products.data?.pages.flat() ?? [];

  const header = (
    <View className="gap-4 pb-2">
      <Card className="gap-1">
        <Text className="text-caption text-foreground-muted">Nilai stok</Text>
        <Text className="text-amount-lg font-bold tabular-nums text-foreground">
          {formatIDRValue(summary.data?.value ?? 0)}
        </Text>
        <Text className="text-body-sm text-foreground-secondary">
          {summary.data?.trackedCount ?? 0} produk dilacak · {summary.data?.criticalCount ?? 0} stok kritis
        </Text>
      </Card>

      {critical.data && critical.data.length > 0 ? (
        <Card className="gap-2">
          <Text className="text-body font-semibold text-foreground">Stok kritis</Text>
          {critical.data.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => router.push(`/produk/${item.id}`)}
              className="min-h-11 flex-row items-center justify-between gap-2"
            >
              <Text className="flex-1 text-body-sm text-foreground" numberOfLines={1}>
                {item.name}
              </Text>
              <Badge
                label={`${formatSignedQty(item.stockMilli)} / ${formatQty(asQtyMilli(item.minStockMilli))}`}
                variant={item.stockMilli < 0 ? 'danger' : 'warning'}
              />
            </Pressable>
          ))}
        </Card>
      ) : null}

      <SearchInput
        value={search}
        onChangeText={setSearch}
        placeholder="Cari produk"
        testID="product.list.search"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        <Chip label="Semua kategori" selected={categoryId === null} onPress={() => setCategoryId(null)} />
        {(categories.data ?? []).map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            selected={categoryId === category.id}
            onPress={() => setCategoryId(category.id)}
          />
        ))}
      </ScrollView>

      <View className="flex-row flex-wrap gap-2">
        <Chip label="Aktif" selected={status === 'active'} onPress={() => setStatus('active')} />
        <Chip label="Nonaktif" selected={status === 'inactive'} onPress={() => setStatus('inactive')} />
        <Chip label="Semua" selected={status === 'all'} onPress={() => setStatus('all')} />
        <Chip label="Stok kritis" selected={lowStockOnly} onPress={() => setLowStockOnly((value) => !value)} />
      </View>
    </View>
  );

  return (
    <Screen edges={['left', 'right']}>
      <Header
        title="Produk"
        actions={
          <>
            <IconButton
              icon={Plus}
              accessibilityLabel="Tambah produk"
              testID="product.list.add"
              onPress={() => router.push('/produk/baru')}
            />
            <IconButton
              icon={Package}
              accessibilityLabel="Kategori produk"
              onPress={() => router.push('/produk/kategori')}
            />
          </>
        }
      />

      {products.isLoading ? (
        <View className="gap-3 p-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </View>
      ) : products.isError ? (
        <ErrorState onRetry={() => void products.refetch()} />
      ) : (
        <FlashList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProductRow product={item} onPress={() => router.push(`/produk/${item.id}`)} />
          )}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <EmptyState
              icon={Package}
              title="Belum ada produk"
              body="Tambahkan produk pertama untuk mulai mengelola stok."
              actionLabel="Tambah Produk"
              onAction={() => router.push('/produk/baru')}
            />
          }
          onEndReached={() => {
            if (products.hasNextPage && !products.isFetchingNextPage) void products.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </Screen>
  );
}
