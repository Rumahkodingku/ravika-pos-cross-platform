import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { asQtyMilli, formatQty, parseQtyInput } from '@/core/domain/quantity';
import { formatIDR } from '@/core/domain/money';
import { calculateLineSubtotal } from '../domain/cart';
import type { CartLine as CartLineData } from '../types';

type CartLineProps = {
  line: CartLineData;
  onQtyChange: (qtyMilli: number) => void;
  onRemove: () => void;
};

export function CartLine({ line, onQtyChange, onRemove }: CartLineProps) {
  const [text, setText] = useState(formatQty(line.qtyMilli));
  const [muted, safety, foreground] = useCSSVariable([
    '--color-foreground-muted',
    '--color-danger',
    '--color-foreground',
  ]) as (string | undefined)[];

  const parsedText = parseQtyInput(text);
  const invalidText = text.length > 0 && (parsedText === null || parsedText === 0);

  const setQty = (next: number) => {
    if (next <= 0) return;
    onQtyChange(next);
    setText(formatQty(asQtyMilli(next)));
  };

  return (
    <View
      testID={`pos.cart.line.${line.productId}`}
      className="gap-3 rounded-md border border-border bg-surface p-4"
    >
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-body-sm font-semibold text-foreground" numberOfLines={2}>
            {line.name}
          </Text>
          <Text className="text-caption text-foreground-muted">
            {formatIDR(line.unitPrice)} / {line.unit}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hapus ${line.name}`}
          testID={`pos.cart.remove.${line.productId}`}
          onPress={onRemove}
          hitSlop={8}
          className="h-11 w-11 items-center justify-center rounded-md"
        >
          <Trash2 size={20} strokeWidth={2} color={safety} />
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-caption text-foreground-muted">Subtotal baris</Text>
        <Text className="text-amount-sm font-semibold tabular-nums text-foreground">
          {formatIDR(calculateLineSubtotal(line))}
        </Text>
      </View>

      <View className="flex-row items-center gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Kurangi qty ${line.name}`}
          testID={`pos.cart.qty.dec.${line.productId}`}
          onPress={() => setQty(line.qtyMilli - 1000)}
          disabled={line.qtyMilli <= 1000}
          className="h-11 w-11 items-center justify-center rounded-md border border-border bg-surface"
        >
          <Minus size={20} strokeWidth={2} color={line.qtyMilli <= 1000 ? muted : foreground} />
        </Pressable>
        <TextInput
          testID={`pos.cart.qty.${line.productId}`}
          accessibilityLabel={`Qty ${line.name}`}
          value={text}
          onChangeText={(value) => {
            if (!/^\d*[.,]?\d{0,3}$/.test(value)) return;
            setText(value);
            const parsed = parseQtyInput(value);
            if (parsed !== null && parsed > 0) onQtyChange(parsed);
          }}
          onBlur={() => setText(formatQty(line.qtyMilli))}
          keyboardType="decimal-pad"
          selectTextOnFocus
          className={
            invalidText
              ? 'h-11 w-20 rounded-md border-2 border-danger bg-surface px-2 text-center text-body tabular-nums text-foreground'
              : 'h-11 w-20 rounded-md border border-border bg-surface px-2 text-center text-body tabular-nums text-foreground'
          }
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tambah qty ${line.name}`}
          testID={`pos.cart.qty.inc.${line.productId}`}
          onPress={() => setQty(line.qtyMilli + 1000)}
          className="h-11 w-11 items-center justify-center rounded-md border border-border bg-surface"
        >
          <Plus size={20} strokeWidth={2} color={foreground} />
        </Pressable>
        <Text className="text-body-sm text-foreground-muted">{line.unit}</Text>
      </View>
      {invalidText ? (
        <Text className="text-caption text-danger">Qty harus lebih dari 0.</Text>
      ) : null}
    </View>
  );
}
