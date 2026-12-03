import { useState } from 'react';
import type { ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { cn } from '@/core/utils/cn';

type InputProps = TextInputProps & {
  label: string;
  helper?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
};

export function Input({
  label,
  helper,
  error,
  leading,
  trailing,
  className,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [placeholderColor, textColor] = useCSSVariable([
    '--color-foreground-muted',
    '--color-foreground',
  ]) as (string | undefined)[];

  return (
    <View className={cn('gap-1.5', className)}>
      <Text className="text-body-sm font-medium text-foreground">{label}</Text>
      <View
        className={cn(
          'h-12 flex-row items-center gap-2 rounded-md border-2 bg-surface px-3',
          error ? 'border-danger' : focused ? 'border-focus-ring' : 'border-border',
        )}
      >
        {leading}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ?? helper}
          className="flex-1 text-body text-foreground"
          placeholderTextColor={placeholderColor}
          style={{ color: textColor }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...props}
        />
        {trailing}
      </View>
      {error ? (
        <Text className="text-caption text-danger">{error}</Text>
      ) : helper ? (
        <Text className="text-caption text-foreground-muted">{helper}</Text>
      ) : null}
    </View>
  );
}
