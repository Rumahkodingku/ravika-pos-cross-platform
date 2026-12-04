import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { asRupiah, formatIDR } from '@/core/domain/money';
import { cn } from '@/core/utils/cn';

type CurrencyInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  helper?: string;
  placeholder?: string;
  testID?: string;
  editable?: boolean;
};

export function CurrencyInput({
  label,
  value,
  onChangeText,
  error,
  helper,
  placeholder = '0',
  testID,
  editable = true,
}: CurrencyInputProps) {
  const [focused, setFocused] = useState(false);
  const [placeholderColor, textColor] = useCSSVariable([
    '--color-foreground-muted',
    '--color-foreground',
  ]) as (string | undefined)[];

  const digits = value.replace(/\D/g, '');
  const display = digits ? formatIDR(asRupiah(Number(digits))) : '';

  return (
    <View className="gap-1.5">
      <Text className="text-body-sm font-medium text-foreground">{label}</Text>
      <View
        className={cn(
          'h-14 flex-row items-center gap-2 rounded-md border-2 bg-surface px-3',
          error ? 'border-danger' : focused ? 'border-focus-ring' : 'border-border',
          !editable && 'bg-surface-muted',
        )}
      >
        <Text className="text-body text-foreground-muted">Rp</Text>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ?? helper}
          className="flex-1 text-right text-amount-sm font-semibold tabular-nums text-foreground"
          style={{ color: textColor, minHeight: 44 }}
          keyboardType="number-pad"
          placeholderTextColor={placeholderColor}
          placeholder={placeholder}
          value={display}
          editable={editable}
          onChangeText={(text) => onChangeText(text.replace(/\D/g, ''))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          testID={testID}
        />
      </View>
      {error ? (
        <Text className="text-caption text-danger">{error}</Text>
      ) : helper ? (
        <Text className="text-caption text-foreground-muted">{helper}</Text>
      ) : null}
    </View>
  );
}
