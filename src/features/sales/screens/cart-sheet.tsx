import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { asRupiah, formatIDR } from '@/core/domain/money';
import { calculateCart } from '../domain/cart';
import { useCartStore } from '@/stores/cart-store';
import { Button } from '@/ui/components/button';
import { ConfirmDialog } from '@/ui/components/confirm-dialog';
import { CurrencyInput } from '@/ui/components/currency-input';
import { Input } from '@/ui/components/input';
import { Sheet } from '@/ui/components/sheet';
import { CartLine } from '../components/cart-line';

type CartSheetProps = {
  visible: boolean;
  onClose: () => void;
  onCheckout: () => void;
};

export function CartSheet({ visible, onClose, onCheckout }: CartSheetProps) {
  const lines = useCartStore((state) => state.lines);
  const discount = useCartStore((state) => state.discount);
  const setQty = useCartStore((state) => state.setQty);
  const removeLine = useCartStore((state) => state.removeLine);
  const clear = useCartStore((state) => state.clear);
  const setDiscount = useCartStore((state) => state.setDiscount);

  const [discountOpen, setDiscountOpen] = useState(Boolean(discount));
  const [discountType, setDiscountType] = useState<'nominal' | 'percent'>(
    discount?.type ?? 'nominal',
  );
  const [clearOpen, setClearOpen] = useState(false);

  const totals = calculateCart(lines, discount);
  const subtotal = totals.ok ? totals.value.subtotal : 0;
  const discountAmount = totals.ok ? totals.value.discountAmount : 0;
  const total = totals.ok ? totals.value.total : 0;
  const discountError = !totals.ok ? totals.error.userMessage : null;
  const canCheckout = lines.length > 0 && totals.ok;
  const activeType = discount?.type ?? discountType;
  const discountText = discount ? String(discount.value) : '';

  const applyDiscount = (type: 'nominal' | 'percent', text: string) => {
    setDiscountType(type);
    const value = Number(text.replace(/\D/g, ''));
    if (!text || value <= 0) {
      setDiscount(null);
      return;
    }
    setDiscount({ type, value });
  };

  const removeDiscount = () => {
    setDiscount(null);
  };

  return (
    <Sheet visible={visible} onClose={onClose} snapPoints={['88%']} testID="pos.cart.sheet">
      <View className="gap-1">
        <Text className="text-h2 font-semibold text-foreground">Keranjang</Text>
        <Text className="text-body-sm text-foreground-muted">
          {lines.length} item · {formatIDR(asRupiah(total))}
        </Text>
      </View>

      {lines.length === 0 ? (
        <View className="gap-2 rounded-md border border-border bg-surface-muted p-4">
          <Text className="text-body font-semibold text-foreground">Keranjang masih kosong</Text>
          <Text className="text-body-sm text-foreground-muted">
            Tap produk di layar Kasir untuk menambah item.
          </Text>
        </View>
      ) : (
        <>
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-body-sm font-medium text-foreground">Item</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kosongkan keranjang"
              testID="pos.cart.clear"
              onPress={() => setClearOpen(true)}
              className="min-h-11 justify-center rounded-md px-3"
            >
              <Text className="text-body-sm font-semibold text-danger">Kosongkan</Text>
            </Pressable>
          </View>

          <View className="gap-3">
            {lines.map((line) => (
              <CartLine
                key={line.productId}
                line={line}
                onQtyChange={(qty) => setQty(line.productId, qty)}
                onRemove={() => {
                  removeLine(line.productId);
                  if (lines.length === 1) setDiscountOpen(false);
                }}
              />
            ))}
          </View>

          <View className="gap-3 rounded-md border border-border bg-surface p-4">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Atur diskon transaksi"
              testID="pos.cart.discount.toggle"
              onPress={() => setDiscountOpen((value) => !value)}
              className="min-h-11 flex-row items-center justify-between gap-2"
            >
              <Text className="text-body font-semibold text-foreground">Diskon transaksi</Text>
              <Text className="text-body-sm text-foreground-muted">
                {discountAmount > 0 ? `-${formatIDR(asRupiah(discountAmount))}` : 'Tambah'}
              </Text>
            </Pressable>

            {discountOpen ? (
              <View className="gap-3">
                <View className="flex-row gap-2">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: activeType === 'nominal' }}
                    testID="pos.cart.discount.nominal"
                    onPress={() => applyDiscount('nominal', '')}
                    className={
                      activeType === 'nominal'
                        ? 'min-h-11 flex-1 items-center justify-center rounded-md border-2 border-primary bg-primary-soft px-3'
                        : 'min-h-11 flex-1 items-center justify-center rounded-md border border-border bg-surface px-3'
                    }
                  >
                    <Text className="text-body-sm font-semibold text-foreground">Nominal</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: activeType === 'percent' }}
                    testID="pos.cart.discount.percent"
                    onPress={() => applyDiscount('percent', '')}
                    className={
                      activeType === 'percent'
                        ? 'min-h-11 flex-1 items-center justify-center rounded-md border-2 border-primary bg-primary-soft px-3'
                        : 'min-h-11 flex-1 items-center justify-center rounded-md border border-border bg-surface px-3'
                    }
                  >
                    <Text className="text-body-sm font-semibold text-foreground">Persen</Text>
                  </Pressable>
                </View>

                {activeType === 'nominal' ? (
                  <CurrencyInput
                    label="Diskon nominal"
                    value={discountText}
                    onChangeText={(text) => applyDiscount('nominal', text)}
                    error={discountError ?? undefined}
                    testID="pos.cart.discount.value"
                  />
                ) : (
                  <Input
                    label="Diskon persen"
                    value={discountText}
                    onChangeText={(text) => {
                      if (!/^\d*$/.test(text)) return;
                      applyDiscount('percent', text);
                    }}
                    keyboardType="number-pad"
                    error={discountError ?? undefined}
                    helper="1 sampai 100"
                    testID="pos.cart.discount.value"
                  />
                )}

                {discountAmount > 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={removeDiscount}
                    className="min-h-11 justify-center self-start rounded-md px-2"
                  >
                    <Text className="text-body-sm font-semibold text-danger">Hapus diskon</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>

          <View className="gap-2 rounded-md border border-border bg-surface p-4">
            <SummaryRow label="Subtotal" value={subtotal} />
            {discountAmount > 0 ? (
              <SummaryRow label="Diskon" value={-discountAmount} />
            ) : null}
            <View className="border-t border-border pt-2">
              <SummaryRow label="Total" value={total} strong />
            </View>
          </View>
        </>
      )}

      <Button
        testID="pos.cart.checkout"
        disabled={!canCheckout}
        onPress={onCheckout}
        className="mt-1"
      >
        Lanjut ke Pembayaran
      </Button>

      <ConfirmDialog
        visible={clearOpen}
        title="Kosongkan keranjang?"
        body="Semua item dan diskon di keranjang akan dihapus."
        confirmLabel="Kosongkan"
        destructive
        onCancel={() => setClearOpen(false)}
        onConfirm={() => {
          clear();
          setClearOpen(false);
        }}
      />
    </Sheet>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text
        className={
          strong ? 'text-body font-bold text-foreground' : 'text-body-sm text-foreground-secondary'
        }
      >
        {label}
      </Text>
      <Text
        className={
          strong
            ? 'text-amount-md font-bold tabular-nums text-foreground'
            : 'text-body-sm tabular-nums text-foreground'
        }
      >
        {value < 0 ? `-${formatIDR(asRupiah(-value))}` : formatIDR(asRupiah(value))}
      </Text>
    </View>
  );
}
