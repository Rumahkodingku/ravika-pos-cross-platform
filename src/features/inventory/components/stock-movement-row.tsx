import { Text, View } from 'react-native';

import { formatDateTimeID } from '@/core/domain/date';
import { formatQty, formatSignedQty, asQtyMilli } from '@/core/domain/quantity';
import type { StockMovementRow as StockMovementData } from '../types';
import { Badge } from '@/ui/components/badge';

const typeLabels: Record<StockMovementData['type'], string> = {
  sale: 'Penjualan',
  return: 'Retur',
  adjustment_in: 'Stok masuk',
  adjustment_out: 'Stok keluar',
  initial: 'Stok awal',
};

type StockMovementRowProps = {
  movement: StockMovementData;
};

export function StockMovementRow({ movement }: StockMovementRowProps) {
  const positive = movement.qtyChangeMilli >= 0;

  return (
    <View
      testID={`stock.movements.row.${movement.id}`}
      className="gap-1 border-b border-border bg-surface px-4 py-3"
    >
      <View className="flex-row items-center justify-between">
        <Badge
          label={typeLabels[movement.type]}
          variant={movement.type === 'initial' ? 'info' : positive ? 'success' : 'warning'}
        />
        <Text className="text-amount-sm font-semibold tabular-nums text-foreground">
          {positive ? '+' : ''}
          {formatQty(asQtyMilli(Math.abs(movement.qtyChangeMilli)))}
        </Text>
      </View>
      <Text className="text-body-sm tabular-nums text-foreground-secondary">
        {formatSignedQty(movement.stockBeforeMilli)} →{' '}
        {formatSignedQty(movement.stockAfterMilli)}
      </Text>
      <Text className="text-caption text-foreground-muted">
        {movement.reason ?? typeLabels[movement.type]} · {formatDateTimeID(movement.createdAt)}
      </Text>
      {movement.note ? (
        <Text className="text-caption text-foreground-secondary">{movement.note}</Text>
      ) : null}
    </View>
  );
}
