import { Text, View } from 'react-native';

import { asRupiah, formatIDR } from '@/core/domain/money';
import type { ExpenseReportRow as Row } from '../types';
import { Badge } from '@/ui/components/badge';

export function ReportExpenseRow({ row }: { row: Row }) {
  return (
    <View
      testID={`report.expense.row.${row.categoryId}`}
      className="gap-2 border-b border-border bg-surface px-4 py-4"
    >
      <View className="flex-row items-center justify-between gap-3">
        <Text className="flex-1 text-body-sm font-semibold text-foreground">
          {row.categoryName}
        </Text>
        <Badge label={`${row.count} transaksi`} variant="neutral" />
      </View>
      <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
        <Text className="text-caption text-foreground-muted">
          Tunai {formatIDR(asRupiah(row.cash))}
        </Text>
        <Text className="text-caption text-foreground-muted">
          Non-tunai {formatIDR(asRupiah(row.nonCash))}
        </Text>
      </View>
      <View className="flex-row items-center justify-between gap-3 border-t border-border pt-2">
        <Text className="text-caption text-foreground-muted">Total</Text>
        <Text className="text-body-sm font-semibold tabular-nums text-foreground">
          {formatIDR(asRupiah(row.total))}
        </Text>
      </View>
    </View>
  );
}
