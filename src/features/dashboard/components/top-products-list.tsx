import { Pressable, Text, View } from 'react-native';
import { Trophy } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { asQtyMilli, formatQty } from '@/core/domain/quantity';
import { Card } from '@/ui/components/card';

type TopProductsListProps = {
  rows: { id: string | null; name: string; qtyNetMilli: number }[];
  onPress: (id: string) => void;
};

export function TopProductsList({ rows, onPress }: TopProductsListProps) {
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <Card className="gap-1">
      <View className="mb-2 flex-row items-center gap-2">
        <Trophy size={20} strokeWidth={2} color={muted} />
        <Text className="text-body font-semibold text-foreground">Produk terlaris</Text>
      </View>
      {rows.length === 0 ? (
        <Text className="py-3 text-body-sm text-foreground-muted">
          Belum ada penjualan hari ini.
        </Text>
      ) : (
        rows.map((item, index) => (
          <Pressable
            key={item.id ?? `${item.name}-${index}`}
            accessibilityRole={item.id ? 'button' : undefined}
            testID={item.id ? `dashboard.top.${item.id}` : undefined}
            disabled={!item.id}
            onPress={() => {
              if (item.id) onPress(item.id);
            }}
            className={`min-h-12 flex-row items-center justify-between gap-3 py-3 ${
              index < rows.length - 1 ? 'border-b border-border' : ''
            }`}
          >
            <View className="flex-row items-center gap-3">
              <Text className="w-5 text-caption font-semibold text-foreground-muted">
                {index + 1}
              </Text>
              <Text className="text-body-sm text-foreground" numberOfLines={1}>
                {item.name}
              </Text>
            </View>
            <Text className="text-body-sm font-semibold tabular-nums text-foreground">
              {formatQty(asQtyMilli(item.qtyNetMilli))}
            </Text>
          </Pressable>
        ))
      )}
    </Card>
  );
}
