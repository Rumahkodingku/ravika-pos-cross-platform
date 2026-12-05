import { Text, View } from 'react-native';

import { formatIDRValue } from '@/core/domain/money';
import { asQtyMilli, formatQty, formatSignedQty } from '@/core/domain/quantity';
import type { ReportProductRow as Row } from '../types';
import { Badge } from '@/ui/components/badge';

export function ReportProductRow({ row }: { row: Row }) {
  const negative = row.qtyNetMilli < 0;

  return (
    <View
      testID={`report.product.row.${row.productId ?? row.name}`}
      className="gap-2 border-b border-border bg-surface px-4 py-4"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-body-sm font-semibold text-foreground" numberOfLines={1}>
            {row.name}
          </Text>
          {row.sku ? <Text className="text-caption text-foreground-muted">{row.sku}</Text> : null}
        </View>
        <Badge
          label={`Neto ${formatSignedQty(row.qtyNetMilli)}`}
          variant={negative ? 'danger' : 'neutral'}
        />
      </View>

      <View className="flex-row flex-wrap gap-x-4 gap-y-1">
        <Text className="text-caption text-foreground-muted">
          Terjual {formatQty(asQtyMilli(row.qtySoldMilli))}
        </Text>
        <Text className="text-caption text-foreground-muted">
          Retur {formatQty(asQtyMilli(row.qtyReturnedMilli))}
        </Text>
      </View>

      <View className="flex-row items-center justify-between gap-3 border-t border-border pt-2">
        <Text className="text-body-sm text-foreground-secondary">Penjualan neto</Text>
        <Text className="text-body-sm font-semibold tabular-nums text-foreground">
          {formatIDRValue(row.salesNet)}
        </Text>
      </View>
      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-caption text-foreground-muted">HPP</Text>
        <Text className="text-caption tabular-nums text-foreground-secondary">
          {formatIDRValue(row.cogs)}
        </Text>
      </View>
      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-caption text-foreground-muted">Laba kotor</Text>
        <Text
          className={`text-caption font-semibold tabular-nums ${
            row.grossProfit < 0 ? 'text-danger' : 'text-success'
          }`}
        >
          {formatIDRValue(row.grossProfit)}
        </Text>
      </View>
    </View>
  );
}
