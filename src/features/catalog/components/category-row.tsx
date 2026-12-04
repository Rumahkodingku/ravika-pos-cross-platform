import { Text, View } from 'react-native';
import { Pencil, Trash2 } from 'lucide-react-native';

import type { CategoryRow as CategoryRowData } from '../repositories/category.repository';
import { IconButton } from '@/ui/components/icon-button';

type CategoryRowProps = {
  category: CategoryRowData;
  onEdit: () => void;
  onDelete: () => void;
};

export function CategoryRow({ category, onEdit, onDelete }: CategoryRowProps) {
  return (
    <View
      testID={`category.row.${category.id}`}
      className="min-h-14 flex-row items-center gap-2 border-b border-border bg-surface px-4 py-2"
    >
      <View className="flex-1">
        <Text className="text-body text-foreground">{category.name}</Text>
        <Text className="text-caption text-foreground-muted">
          {category.productCount} produk
        </Text>
      </View>
      <IconButton icon={Pencil} accessibilityLabel={`Ubah ${category.name}`} onPress={onEdit} />
      <IconButton icon={Trash2} accessibilityLabel={`Hapus ${category.name}`} onPress={onDelete} />
    </View>
  );
}
