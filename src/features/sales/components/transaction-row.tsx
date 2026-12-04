import { Pressable, Text, View } from 'react-native';

import { formatDateTimeID } from '@/core/domain/date';
import { asRupiah, formatIDR } from '@/core/domain/money';
import { Badge } from '@/ui/components/badge';
import type { TransactionListRow, TransactionStatus } from '../types';

type TransactionRowProps = {
  transaction: TransactionListRow;
  onPress: () => void;
};

const statusLabel: Record<TransactionStatus, string> = {
  paid: 'Lunas',
  partially_returned: 'Retur sebagian',
  fully_returned: 'Retur penuh',
};

const statusVariant: Record<TransactionStatus, 'success' | 'warning' | 'danger'> = {
  paid: 'success',
  partially_returned: 'warning',
  fully_returned: 'danger',
};

const methodLabel = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
} as const;

export function TransactionRow({ transaction, onPress }: TransactionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Transaksi ${transaction.number}`}
      testID={`transaction.row.${transaction.id}`}
      onPress={onPress}
      className="gap-2 border-b border-border bg-surface px-4 py-4"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-body font-semibold text-foreground">{transaction.number}</Text>
          <Text className="text-caption text-foreground-muted">
            {formatDateTimeID(transaction.createdAt)}
          </Text>
        </View>
        <Text className="text-amount-sm font-bold tabular-nums text-foreground">
          {formatIDR(asRupiah(transaction.total))}
        </Text>
      </View>
      <View className="flex-row flex-wrap items-center gap-2">
        <Badge label={methodLabel[transaction.paymentMethod]} variant="neutral" />
        <Badge
          label={statusLabel[transaction.status]}
          variant={statusVariant[transaction.status]}
        />
        <Text className="text-caption text-foreground-muted">{transaction.itemCount} item</Text>
      </View>
    </Pressable>
  );
}
