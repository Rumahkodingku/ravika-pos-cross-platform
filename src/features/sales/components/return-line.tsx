import { Text, View } from 'react-native';

import { asRupiah, formatIDR } from '@/core/domain/money';
import { asQtyMilli, formatQty } from '@/core/domain/quantity';
import { QuantityInput } from '@/ui/components/quantity-input';
import type { TransactionItemDetail } from '../types';

type ReturnLineProps = {
  item: TransactionItemDetail;
  qtyText: string;
  onQtyChange: (value: string) => void;
  refundPreview: number;
  error?: string;
};

export function ReturnLine({ item, qtyText, onQtyChange, refundPreview, error }: ReturnLineProps) {
  const remaining = item.qtyMilli - item.returnedQtyMilli;

  return (
    <View testID={`return.line.${item.id}`} className="gap-3 rounded-md border border-border bg-surface p-4">
      <View className="gap-1">
        <Text className="text-body font-semibold text-foreground">{item.productName}</Text>
        <Text className="text-caption text-foreground-muted">
          Terjual {formatQty(asQtyMilli(item.qtyMilli), item.unit)} · Sudah retur{' '}
          {formatQty(asQtyMilli(item.returnedQtyMilli), item.unit)} · Sisa{' '}
          {formatQty(asQtyMilli(remaining), item.unit)}
        </Text>
      </View>

      <View className="flex-row items-end gap-3">
        <View className="flex-1">
          <QuantityInput
            label="Qty retur"
            value={qtyText}
            onChangeText={onQtyChange}
            unit={item.unit}
            error={error}
            testID={`return.qty.${item.id}`}
          />
        </View>
        <View className="items-end gap-1 pb-2">
          <Text className="text-caption text-foreground-muted">Refund</Text>
          <Text className="text-body font-semibold tabular-nums text-foreground">
            {formatIDR(asRupiah(refundPreview))}
          </Text>
        </View>
      </View>
    </View>
  );
}
