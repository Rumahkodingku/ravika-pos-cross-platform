import { Text, View } from 'react-native';

import { asRupiah, formatIDR, formatIDRValue } from '@/core/domain/money';
import { asQtyMilli, formatQty, formatSignedQty } from '@/core/domain/quantity';
import type { ReportStockRow as Row } from '../types';
import { Badge } from '@/ui/components/badge';

export function ReportStockRow({ row }: { row: Row }) {
  return (
    <View
      testID={`report.stock.row.${row.id}`}
      className="min-h-20 gap-2 border-b border-border bg-surface px-4 py-4"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-body-sm font-semibold text-foreground" numberOfLines={1}>
            {row.name}
          </Text>
          <Text className="text-caption text-foreground-muted">
            Min {formatQty(asQtyMilli(row.minStockMilli))} {row.unit} · Modal{' '}
            {formatIDR(asRupiah(row.costPrice))}/{row.unit}
          </Text>
        </View>
        <Text className="text-body-sm font-semibold tabular-nums text-foreground">
          {formatSignedQty(row.stockMilli)} {row.unit}
        </Text>
      </View>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View className="flex-row flex-wrap items-center gap-2">
          {row.isCritical ? <Badge label="Kritis" variant="warning" /> : null}
          {row.stockMilli <= 0 ? <Badge label="Habis" variant="danger" /> : null}
          {!row.isActive ? <Badge label="Nonaktif" variant="neutral" /> : null}
        </View>
        <Text className="text-caption tabular-nums text-foreground-secondary">
          Nilai {formatIDRValue(row.stockValue)}
        </Text>
      </View>
    </View>
  );
}
