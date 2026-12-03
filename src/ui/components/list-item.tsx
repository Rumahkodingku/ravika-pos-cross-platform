import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import { cn } from '@/core/utils/cn';

type ListItemProps = {
  title: string;
  subtitle?: string;
  value?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  className?: string;
};

export function ListItem({
  title,
  subtitle,
  value,
  leading,
  trailing,
  onPress,
  disabled = false,
  testID,
  className,
}: ListItemProps) {
  const muted = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      testID={testID}
      className={cn(
        'min-h-14 flex-row items-center gap-3 border-b border-border bg-surface px-4 py-2',
        disabled && 'opacity-50',
        className,
      )}
    >
      {leading}
      <View className="flex-1">
        <Text className="text-body text-foreground">{title}</Text>
        {subtitle ? <Text className="text-caption text-foreground-muted">{subtitle}</Text> : null}
      </View>
      {value ? <Text className="text-body-sm text-foreground-secondary">{value}</Text> : null}
      {trailing ?? (onPress ? <ChevronRight size={20} strokeWidth={2} color={muted} /> : null)}
    </Pressable>
  );
}
