import { Pressable, Text, View } from 'react-native';
import { Circle, X } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { Card } from '@/ui/components/card';

type ChecklistCardProps = {
  onAddProduct: () => void;
  onSetMinStock: () => void;
  onFirstTransaction: () => void;
  onDismiss: () => void;
};

export function ChecklistCard({
  onAddProduct,
  onSetMinStock,
  onFirstTransaction,
  onDismiss,
}: ChecklistCardProps) {
  const [muted, primary] = useCSSVariable([
    '--color-foreground-disabled',
    '--color-primary',
  ]) as (string | undefined)[];

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-h3 font-semibold text-foreground">Langkah berikutnya</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sembunyikan checklist"
          onPress={onDismiss}
          hitSlop={8}
          className="h-11 w-11 items-center justify-center"
        >
          <X size={20} strokeWidth={2} color={muted} />
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onAddProduct}
        className="min-h-12 flex-row items-center gap-2"
      >
        <Circle size={22} strokeWidth={2} color={primary} />
        <Text className="flex-1 text-body text-foreground">Tambah produk pertama</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onSetMinStock}
        className="min-h-12 flex-row items-center gap-2"
      >
        <Circle size={22} strokeWidth={2} color={primary} />
        <Text className="flex-1 text-body text-foreground">Atur stok minimum</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onFirstTransaction}
        className="min-h-12 flex-row items-center gap-2"
      >
        <Circle size={22} strokeWidth={2} color={primary} />
        <Text className="flex-1 text-body text-foreground">Transaksi pertama</Text>
      </Pressable>

      <View className="min-h-12 flex-row items-center gap-2 opacity-50">
        <Circle size={22} strokeWidth={2} color={muted} />
        <Text className="flex-1 text-body text-foreground">Backup pertama</Text>
        <Text className="text-caption text-foreground-muted">M4</Text>
      </View>
    </Card>
  );
}
