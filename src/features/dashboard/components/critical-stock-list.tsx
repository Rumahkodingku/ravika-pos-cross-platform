import { Pressable, Text, View } from 'react-native';
import { PackageSearch } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { asQtyMilli, formatQty, formatSignedQty } from '@/core/domain/quantity';
import type { CriticalStockRow } from '@/features/inventory/types';
import { Badge } from '@/ui/components/badge';
import { Card } from '@/ui/components/card';

type CriticalStockListProps = {
  rows: CriticalStockRow[];
  onPress: (id: string) => void;
};

export function CriticalStockList({ rows, onPress }: CriticalStockListProps) {
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  if (rows.length === 0) return null;

  return (
    <Card className="gap-1">
      <View className="mb-2 flex-row items-center gap-2">
        <PackageSearch size={20} strokeWidth={2} color={muted} />
        <Text className="text-body font-semibold text-foreground">Stok kritis</Text>
      </View>
      {rows.map((item, index) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`Stok kritis ${item.name}`}
          testID={`dashboard.stock.${item.id}`}
          onPress={() => onPress(item.id)}
          className={`min-h-12 flex-row items-center justify-between gap-3 py-3 ${
            index < rows.length - 1 ? 'border-b border-border' : ''
          }`}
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
  );
}
