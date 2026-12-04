import { Pressable, Text, View } from 'react-native';
import { ArrowLeftRight, Banknote, Check, QrCode } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import type { PaymentMethod } from '../types';

type PaymentMethodCardProps = {
  value: PaymentMethod | null;
  onChange: (method: PaymentMethod) => void;
};

const options = [
  { value: 'cash', label: 'Tunai', icon: Banknote, testID: 'pos.payment.cash' },
  { value: 'qris', label: 'QRIS', icon: QrCode, testID: 'pos.payment.qris' },
  { value: 'transfer', label: 'Transfer', icon: ArrowLeftRight, testID: 'pos.payment.transfer' },
] as const;

export function PaymentMethodCard({ value, onChange }: PaymentMethodCardProps) {
  const [primary, muted] = useCSSVariable([
    '--color-primary',
    '--color-foreground-muted',
  ]) as (string | undefined)[];

  return (
    <View className="gap-2">
      {options.map((option) => {
        const selected = value === option.value;
        const Icon = option.icon;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            testID={option.testID}
            onPress={() => onChange(option.value)}
            className={
              selected
                ? 'min-h-18 flex-row items-center gap-3 rounded-md border-2 border-primary bg-primary-soft px-4 py-3'
                : 'min-h-18 flex-row items-center gap-3 rounded-md border border-border bg-surface px-4 py-3'
            }
          >
            <Icon size={24} strokeWidth={2} color={selected ? primary : muted} />
            <Text className="flex-1 text-body font-semibold text-foreground">{option.label}</Text>
            {selected ? <Check size={20} strokeWidth={2} color={primary} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
