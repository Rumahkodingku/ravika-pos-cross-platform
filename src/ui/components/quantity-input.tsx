import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { cn } from '@/core/utils/cn';

type QuantityInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  unit?: string;
  error?: string;
  helper?: string;
  placeholder?: string;
  testID?: string;
  editable?: boolean;
};

export function QuantityInput({
  label,
  value,
  onChangeText,
  unit,
  error,
  helper,
  placeholder = '0',
  testID,
  editable = true,
}: QuantityInputProps) {
  const [focused, setFocused] = useState(false);
  const [placeholderColor, textColor] = useCSSVariable([
    '--color-foreground-muted',
    '--color-foreground',
  ]) as (string | undefined)[];

  return (
    <View className="gap-1.5">
      <Text className="text-body-sm font-medium text-foreground">{label}</Text>
      <View
        className={cn(
          'h-12 flex-row items-center gap-2 rounded-md border-2 bg-surface px-3',
          error ? 'border-danger' : focused ? 'border-focus-ring' : 'border-border',
          !editable && 'bg-surface-muted',
        )}
      >
        <TextInput
          accessibilityLabel={unit ? `${label} dalam ${unit}` : label}
          accessibilityHint={error ?? helper}
          className="flex-1 text-body tabular-nums text-foreground"
          style={{ color: textColor, minHeight: 44 }}
          keyboardType="decimal-pad"
          placeholderTextColor={placeholderColor}
          placeholder={placeholder}
          value={value}
          editable={editable}
          onChangeText={(text) => {
            if (text === '' || /^\d*[.,]?\d{0,3}$/.test(text)) onChangeText(text);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          testID={testID}
        />
        {unit ? <Text className="text-body-sm text-foreground-muted">{unit}</Text> : null}
      </View>
      {error ? (
        <Text className="text-caption text-danger">{error}</Text>
      ) : helper ? (
        <Text className="text-caption text-foreground-muted">{helper}</Text>
      ) : null}
    </View>
  );
}
