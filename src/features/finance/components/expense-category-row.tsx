import { Text, View } from 'react-native';
import { Pencil, Trash2 } from 'lucide-react-native';

import type { ExpenseCategoryUsage } from '../types';
import { Badge } from '@/ui/components/badge';
import { IconButton } from '@/ui/components/icon-button';

type ExpenseCategoryRowProps = {
  category: ExpenseCategoryUsage;
  onEdit: () => void;
  onDelete: () => void;
};

export function ExpenseCategoryRow({ category, onEdit, onDelete }: ExpenseCategoryRowProps) {
  return (
    <View
      testID={`expense.category.row.${category.id}`}
      className="min-h-16 flex-row items-center gap-3 border-b border-border bg-surface px-4 py-3"
    >
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text className="text-body font-medium text-foreground" numberOfLines={1}>
            {category.name}
          </Text>
          <Badge
            label={category.isDefault ? 'Default' : 'Custom'}
            variant={category.isDefault ? 'neutral' : 'info'}
          />
        </View>
        <Text className="text-caption text-foreground-muted">
          {category.expenseCount} pengeluaran
        </Text>
      </View>
      <IconButton
        icon={Pencil}
        accessibilityLabel={`Ubah ${category.name}`}
        testID={`expense.category.edit.${category.id}`}
        onPress={onEdit}
      />
      <IconButton
        icon={Trash2}
        accessibilityLabel={`Hapus ${category.name}`}
        testID={`expense.category.delete.${category.id}`}
        onPress={onDelete}
        disabled={category.isDefault || category.expenseCount > 0}
      />
    </View>
  );
}
