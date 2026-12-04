import { Pressable, Text, View } from 'react-native';
import { Delete } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { asRupiah, formatIDR } from '@/core/domain/money';

type CashKeypadProps = {
  value: string;
  onChange: (value: string) => void;
  total: number;
};

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function CashKeypad({ value, onChange, total }: CashKeypadProps) {
  const [muted, text] = useCSSVariable([
    '--color-foreground-muted',
    '--color-foreground',
  ]) as (string | undefined)[];

  const amount = value ? Number(value) : 0;

  const append = (digit: string) => {
    const next = value === '0' ? digit : `${value}${digit}`;
    onChange(next.slice(0, 12));
  };

  const quick = (amountValue: number) => onChange(String(amountValue));

  return (
    <View className="gap-3">
      <View className="gap-1 rounded-md bg-surface-muted px-4 py-3">
        <Text className="text-caption text-foreground-muted">Uang diterima</Text>
        <Text className="text-amount-lg font-bold tabular-nums text-foreground">
          {formatIDR(asRupiah(amount))}
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-2">
        <Pressable
          accessibilityRole="button"
          testID="pos.cash.exact"
          onPress={() => quick(total)}
          className="min-h-11 flex-1 items-center justify-center rounded-md border border-border bg-surface px-3"
        >
          <Text className="text-body-sm font-semibold text-foreground">Uang pas</Text>
        </Pressable>
        {[50_000, 100_000].map((quickAmount) => (
          <Pressable
            key={quickAmount}
            accessibilityRole="button"
            accessibilityState={{ disabled: quickAmount < total }}
            disabled={quickAmount < total}
            testID={`pos.cash.${quickAmount}`}
            onPress={() => quick(quickAmount)}
            className="min-h-11 flex-1 items-center justify-center rounded-md border border-border bg-surface px-3"
          >
            <Text
              className={
                quickAmount < total
                  ? 'text-body-sm font-semibold text-foreground-disabled'
                  : 'text-body-sm font-semibold text-foreground'
              }
            >
              {formatIDR(asRupiah(quickAmount))}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="gap-2">
        {[0, 3, 6].map((start) => (
          <View key={start} className="flex-row gap-2">
            {digits.slice(start, start + 3).map((digit) => (
              <Pressable
                key={digit}
                accessibilityRole="button"
                accessibilityLabel={digit}
                testID={`pos.cash.keypad.${digit}`}
                onPress={() => append(digit)}
                className="min-h-14 flex-1 items-center justify-center rounded-md bg-surface-muted"
              >
                <Text className="text-h2 font-semibold text-foreground">{digit}</Text>
              </Pressable>
            ))}
          </View>
        ))}
        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hapus digit"
            testID="pos.cash.backspace"
            onPress={() => onChange(value.slice(0, -1))}
            className="min-h-14 flex-1 items-center justify-center rounded-md bg-surface-muted"
          >
            <Delete size={24} strokeWidth={2} color={text} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="0"
            testID="pos.cash.keypad.0"
            onPress={() => append('0')}
            className="min-h-14 flex-1 items-center justify-center rounded-md bg-surface-muted"
          >
            <Text className="text-h2 font-semibold text-foreground">0</Text>
          </Pressable>
          <View className="min-h-14 flex-1 items-center justify-center">
            <Text className="text-caption text-foreground-muted">maks 12 digit</Text>
          </View>
        </View>
      </View>

      <Text className="text-caption text-foreground-muted" style={{ color: muted }}>
        Kembalian dihitung otomatis dari total.
      </Text>
    </View>
  );
}
