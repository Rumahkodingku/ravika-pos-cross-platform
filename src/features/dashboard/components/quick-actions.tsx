import { Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { PackagePlus, ReceiptText, ShoppingCart, Wallet } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { Card } from '@/ui/components/card';

type QuickAction = {
  label: string;
  icon: LucideIcon;
  testID: string;
  onPress: () => void;
};

type QuickActionsProps = {
  onCashier: () => void;
  onAddProduct: () => void;
  onExpense: () => void;
  onClose: () => void;
};

function ActionCard({ action }: { action: QuickAction }) {
  const iconColor = useCSSVariable('--color-primary') as string | undefined;
  const Icon = action.icon;

  return (
    <Card className="flex-1 p-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        testID={action.testID}
        onPress={action.onPress}
        className="min-h-24 items-center justify-center gap-2"
      >
        <View className="h-10 w-10 items-center justify-center rounded-full bg-primary-soft">
          <Icon size={20} strokeWidth={2} color={iconColor} />
        </View>
        <Text className="text-center text-body-sm font-medium text-foreground" numberOfLines={2}>
          {action.label}
        </Text>
      </Pressable>
    </Card>
  );
}

export function QuickActions({ onCashier, onAddProduct, onExpense, onClose }: QuickActionsProps) {
  const firstRow: QuickAction[] = [
    { label: 'Kasir', icon: ShoppingCart, testID: 'dashboard.quick.cashier', onPress: onCashier },
    {
      label: 'Tambah Produk',
      icon: PackagePlus,
      testID: 'dashboard.quick.add-product',
      onPress: onAddProduct,
    },
  ];
  const secondRow: QuickAction[] = [
    {
      label: 'Pengeluaran',
      icon: Wallet,
      testID: 'dashboard.quick.expense',
      onPress: onExpense,
    },
    { label: 'Tutup Buku', icon: ReceiptText, testID: 'dashboard.quick.close', onPress: onClose },
  ];

  return (
    <View className="gap-3">
      <View className="flex-row gap-3">
        {firstRow.map((action) => (
          <ActionCard key={action.testID} action={action} />
        ))}
      </View>
      <View className="flex-row gap-3">
        {secondRow.map((action) => (
          <ActionCard key={action.testID} action={action} />
        ))}
      </View>
    </View>
  );
}
