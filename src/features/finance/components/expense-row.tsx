import { Pressable, Text, View } from 'react-native';

import { formatBusinessDateID } from '@/core/domain/date';
import { asRupiah, formatIDR } from '@/core/domain/money';
import type { ExpenseListRow } from '../types';
import { Badge } from '@/ui/components/badge';

type ExpenseRowProps = {
  expense: ExpenseListRow;
  onPress: () => void;
};

export function ExpenseRow({ expense, onPress }: ExpenseRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Pengeluaran ${expense.categoryName} ${formatIDR(asRupiah(expense.amount))}`}
      testID={`expense.row.${expense.id}`}
      onPress={onPress}
      className="min-h-20 flex-row items-start gap-3 border-b border-border bg-surface px-4 py-4"
    >
      <View className="flex-1 gap-1.5">
        <View className="flex-row items-center gap-2">
          <Text className="text-body-sm font-semibold text-foreground">{expense.categoryName}</Text>
          <Badge
            label={expense.paymentMethod === 'cash' ? 'Tunai' : 'Non-tunai'}
            variant={expense.paymentMethod === 'cash' ? 'info' : 'neutral'}
          />
        </View>
        <Text className="text-caption text-foreground-muted">
          {formatBusinessDateID(expense.businessDate)}
        </Text>
        {expense.note ? (
          <Text className="text-body-sm text-foreground-secondary" numberOfLines={1}>
            {expense.note}
          </Text>
        ) : null}
      </View>
      <Text className="text-amount-sm font-semibold tabular-nums text-foreground">
        {formatIDR(asRupiah(expense.amount))}
      </Text>
    </Pressable>
  );
}
