import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { History, Package } from 'lucide-react-native';

import {
  calculateCart,
  calculateSubtotal,
} from '../domain/cart';
import type { PosProductFilters } from '../types';
import { usePosCategories, usePosProducts, useReceiptProfile } from '../hooks/use-pos';
import { useCartStore } from '@/stores/cart-store';
import { useDebouncedValue } from '@/core/utils/use-debounced-value';
import { BrandLockup } from '@/ui/components/brand-lockup';
import { Chip } from '@/ui/components/chip';
import { EmptyState } from '@/ui/components/empty-state';
import { ErrorState } from '@/ui/components/error-state';
import { Header } from '@/ui/components/header';
import { IconButton } from '@/ui/components/icon-button';
import { Screen } from '@/ui/components/screen';
import { SearchInput } from '@/ui/components/search-input';
import { Skeleton } from '@/ui/components/skeleton';
import { PosProductCard } from '../components/pos-product-card';
import { CartSummaryBar } from '../components/cart-summary-bar';
import { CartSheet } from './cart-sheet';
import { PaymentSheet } from './payment-sheet';

export function PosScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [payAfterCart, setPayAfterCart] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 200);
  const filters: PosProductFilters = {
    search: debouncedSearch.trim().toLowerCase(),
    categoryId,
  };

  const products = usePosProducts(filters);
  const categories = usePosCategories();
  const profile = useReceiptProfile();
  const lines = useCartStore((state) => state.lines);
  const discount = useCartStore((state) => state.discount);
  const addProduct = useCartStore((state) => state.addProduct);
  const rows = products.data?.pages.flat() ?? [];
  const totals = calculateCart(lines, discount);
  const subtotal = calculateSubtotal(lines);
  const total = totals.ok ? totals.value.total : subtotal;

  const header = (
    <View className="gap-4 px-1.5 pb-2">
      <SearchInput
        value={search}
        onChangeText={setSearch}
        placeholder="Cari produk atau SKU"
        testID="pos.search.input"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        <Chip
          label="Semua"
          selected={categoryId === null}
          onPress={() => setCategoryId(null)}
          testID="pos.category.all"
        />
        {(categories.data ?? []).map((category) => (
          <Chip
            key={category.id}
            label={category.name}
            selected={categoryId === category.id}
            onPress={() => setCategoryId(category.id)}
            testID={`pos.category.${category.id}`}
          />
        ))}
      </ScrollView>
      <Text className="text-caption text-foreground-muted">
        {rows.length} produk aktif · favorit di atas
      </Text>
    </View>
  );

  return (
    <Screen edges={['left', 'right']}>
      <Header
        title={profile.data?.name ?? 'Kasir'}
        leading={<BrandLockup height={20} />}
        actions={
          <IconButton
            icon={History}
            accessibilityLabel="Riwayat transaksi"
            testID="pos.history.button"
            onPress={() => router.push('/transaksi')}
          />
        }
      />

      <View className="flex-1">
        {products.isLoading ? (
          <View className="gap-3 p-4">
            <Skeleton className="h-12 w-full" />
            <View className="flex-row gap-3">
              <Skeleton className="h-40 flex-1" />
              <Skeleton className="h-40 flex-1" />
            </View>
            <View className="flex-row gap-3">
              <Skeleton className="h-40 flex-1" />
              <Skeleton className="h-40 flex-1" />
            </View>
          </View>
        ) : products.isError ? (
          <ErrorState onRetry={() => void products.refetch()} />
        ) : (
          <FlashList
            data={rows}
            numColumns={2}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={{ flex: 1, padding: 6 }}>
                <PosProductCard product={item} onPress={() => addProduct(item)} />
              </View>
            )}
            ListHeaderComponent={header}
            ListEmptyComponent={
              <EmptyState
                icon={Package}
                title="Belum ada produk"
                body="Tambahkan produk dulu agar bisa mulai berjualan."
                actionLabel="Buka Produk"
                onAction={() => router.push('/produk')}
              />
            }
            onEndReached={() => {
              if (products.hasNextPage && !products.isFetchingNextPage) {
                void products.fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.4}
            contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 16 }}
          />
        )}
      </View>

      <CartSummaryBar
        itemCount={lines.length}
        total={total}
        onOpenCart={() => setCartOpen(true)}
        onCheckout={() => setPaymentOpen(true)}
      />

      <CartSheet
        visible={cartOpen}
        onClose={() => {
          setCartOpen(false);
          if (payAfterCart) {
            setPayAfterCart(false);
            setPaymentOpen(true);
          }
        }}
        onCheckout={() => {
          setPayAfterCart(true);
          setCartOpen(false);
        }}
      />

      <PaymentSheet
        visible={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        onSuccess={(transactionId) => {
          setPaymentOpen(false);
          router.push(`/kasir/struk/${transactionId}`);
        }}
      />
    </Screen>
  );
}
