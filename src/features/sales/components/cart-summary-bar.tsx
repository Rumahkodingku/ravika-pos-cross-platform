import { Pressable, Text, View } from 'react-native';

import { asRupiah, formatIDR } from '@/core/domain/money';
import { Button } from '@/ui/components/button';

type CartSummaryBarProps = {
  itemCount: number;
  total: number;
  onOpenCart: () => void;
  onCheckout: () => void;
};

export function CartSummaryBar({
  itemCount,
  total,
  onOpenCart,
  onCheckout,
}: CartSummaryBarProps) {
  const empty = itemCount === 0;

  return (
    <View className="flex-row items-center gap-3 border-t border-border bg-surface px-4 py-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buka keranjang"
        testID="pos.cart.open"
        onPress={onOpenCart}
        disabled={empty}
        className="min-h-12 flex-1 justify-center gap-0.5"
      >
        <Text className="text-caption text-foreground-muted">{itemCount} item</Text>
        <Text className="text-amount-md font-bold tabular-nums text-foreground">
          {formatIDR(asRupiah(total))}
        </Text>
      </Pressable>
      <Button testID="pos.cart.checkout" disabled={empty} onPress={onCheckout}>
        Bayar
      </Button>
    </View>
  );
}
