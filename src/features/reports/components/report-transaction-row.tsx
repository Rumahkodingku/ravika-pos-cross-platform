import { Pressable, Text, View } from 'react-native';

import { formatDateTimeID } from '@/core/domain/date';
import { asRupiah, formatIDR } from '@/core/domain/money';
import type { PaymentMethod, ReportTransactionRow as Row, TransactionStatus } from '../types';
import { Badge } from '@/ui/components/badge';

type ReportTransactionRowProps = {
  row: Row;
  onPress: () => void;
};

const methodLabel: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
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

export function ReportTransactionRow({ row, onPress }: ReportTransactionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Transaksi ${row.number}`}
      testID={`report.transaction.row.${row.id}`}
      onPress={onPress}
      className="min-h-20 gap-2 border-b border-border bg-surface px-4 py-4"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-body-sm font-semibold text-foreground">{row.number}</Text>
          <Text className="text-caption text-foreground-muted">
            {formatDateTimeID(row.createdAt)}
          </Text>
        </View>
        <Text className="text-amount-sm font-semibold tabular-nums text-foreground">
          {formatIDR(asRupiah(row.total))}
        </Text>
      </View>
      <View className="flex-row flex-wrap items-center gap-2">
        <Badge label={methodLabel[row.paymentMethod]} variant="neutral" />
        <Badge label={statusLabel[row.status]} variant={statusVariant[row.status]} />
        <Text className="text-caption text-foreground-muted">{row.itemCount} item</Text>
      </View>
    </Pressable>
  );
}
