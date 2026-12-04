import { Pressable, Text, View } from 'react-native';
import { AlertTriangle, Star } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { asRupiah, formatIDR } from '@/core/domain/money';
import { formatSignedQty } from '@/core/domain/quantity';
import { isLowStock, isNegativeStock } from '@/core/domain/stock';
import type { PosProduct } from '../types';

type PosProductCardProps = {
  product: PosProduct;
  onPress: () => void;
};

export function PosProductCard({ product, onPress }: PosProductCardProps) {
  const [primary, warning, danger] = useCSSVariable([
    '--color-primary',
    '--color-warning',
    '--color-danger',
  ]) as (string | undefined)[];

  const low = product.trackStock && isLowStock(product.stockMilli, product.minStockMilli);
  const negative = product.trackStock && isNegativeStock(product.stockMilli);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatIDR(asRupiah(product.sellPrice))}`}
      testID={`pos.product.${product.id}`}
      onPress={onPress}
      className="min-h-36 flex-1 gap-2 rounded-md border border-border bg-surface p-4"
    >
      <View className="flex-row items-start gap-2">
        <Text className="flex-1 text-body-sm font-semibold text-foreground" numberOfLines={2}>
          {product.name}
        </Text>
        {product.isFavorite ? <Star size={16} strokeWidth={2} color={primary} fill={primary} /> : null}
      </View>

      <Text className="text-amount-sm font-bold tabular-nums text-foreground">
        {formatIDR(asRupiah(product.sellPrice))}
      </Text>

      {product.trackStock ? (
        <View className="flex-row items-center gap-1">
          {low ? (
            <AlertTriangle size={14} strokeWidth={2} color={negative ? danger : warning} />
          ) : null}
          <Text
            className={
              negative
                ? 'text-caption font-medium text-danger'
                : low
                  ? 'text-caption font-medium text-warning'
                  : 'text-caption text-foreground-muted'
            }
          >
            Stok {formatSignedQty(product.stockMilli, product.unit)}
          </Text>
        </View>
      ) : (
        <Text className="text-caption text-foreground-muted">Tanpa lacak stok</Text>
      )}
    </Pressable>
  );
}
