import { Pressable } from 'react-native';
import { useCSSVariable } from 'uniwind';
import type { LucideIcon } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';

type IconButtonProps = {
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
  className?: string;
};

export function IconButton({
  icon: Icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  testID,
  className,
}: IconButtonProps) {
  const [iconColor, pressedBackground] = useCSSVariable([
    '--color-foreground',
    '--color-surface-muted',
  ]) as (string | undefined)[];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      hitSlop={8}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-md',
        disabled && 'opacity-50',
        className,
      )}
      style={({ pressed }) => ({
        backgroundColor: pressed ? pressedBackground : undefined,
      })}
    >
      <Icon size={24} strokeWidth={2} color={iconColor} />
    </Pressable>
  );
}
