import { Text, View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

export function HppWarning() {
  const color = useCSSVariable('--color-warning') as string | undefined;

  return (
    <View className="flex-row items-start gap-3 rounded-lg border border-warning bg-warning-soft p-4">
      <TriangleAlert size={20} strokeWidth={2} color={color} />
      <View className="flex-1 gap-1">
        <Text className="text-body-sm font-semibold text-warning">HPP belum lengkap</Text>
        <Text className="text-body-sm text-foreground-secondary">
          Periksa harga modal produk yang terjual agar laba kotor akurat.
        </Text>
      </View>
    </View>
  );
}
