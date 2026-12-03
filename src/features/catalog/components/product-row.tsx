import { Pressable, Text, View } from 'react-native';

import { asRupiah, formatIDR } from '@/core/domain/money';
import { formatSignedQty } from '@/core/domain/quantity';
import { isLowStock, isNegativeStock } from '@/core/domain/stock';
import type { ProductListRow } from '../types';
import { Badge } from '@/ui/components/badge';

type ProductRowProps = {
  product: ProductListRow;
  onPress: () => void;
};

export function ProductRow({ product, onPress }: ProductRowProps) {
  const low = product.trackStock && isLowStock(product.stockMilli, product.minStockMilli);
  const negative = product.trackStock && isNegativeStock(product.stockMilli);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      testID={`product.row.${product.id}`}
      className="min-h-16 flex-row items-center gap-3 border-b border-border bg-surface px-4 py-3"
    >
      <View className="flex-1 gap-1">
        <Text className="text-body font-semibold text-foreground" numberOfLines={1}>
          {product.name}
        </Text>
        <Text className="text-caption text-foreground-muted" numberOfLines={1}>
          {product.sku
            ? `${product.sku} · ${product.categoryName ?? 'Tanpa kategori'}`
            : (product.categoryName ?? 'Tanpa kategori')}
        </Text>
        <View className="flex-row flex-wrap gap-1">
          {!product.isActive ? <Badge label="Nonaktif" /> : null}
          {product.isFavorite ? <Badge label="Favorit" variant="info" /> : null}
          {negative ? <Badge label="Stok negatif" variant="danger" /> : low ? <Badge label="Stok kritis" variant="warning" /> : null}
        </View>
      </View>
      <View className="items-end gap-1">
        <Text className="text-amount-sm font-semibold tabular-nums text-foreground">
          {formatIDR(asRupiah(product.sellPrice))}
        </Text>
        {product.trackStock ? (
          <Text className="text-caption tabular-nums text-foreground-muted">
            {formatSignedQty(product.stockMilli, product.unit)}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
