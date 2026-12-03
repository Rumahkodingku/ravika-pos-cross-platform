import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useCSSVariable } from 'uniwind';
import type { LucideIcon } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';
import { controlHeight } from '@/ui/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  className?: string;
};

const heightClass = {
  sm: 'h-11',
  md: 'h-12',
  lg: 'h-14',
} as const;

const paddingClass = {
  sm: 'px-4',
  md: 'px-5',
  lg: 'px-6',
} as const;

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  onPress,
  testID,
  accessibilityLabel,
  className,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const [onPrimary, primaryText, foreground, onDanger, disabledForeground] = useCSSVariable([
    '--color-on-primary',
    '--color-primary-text',
    '--color-foreground',
    '--color-on-danger',
    '--color-primary-disabled-foreground',
  ]) as (string | undefined)[];

  const iconColor =
    variant === 'primary'
      ? disabled
        ? disabledForeground
        : onPrimary
      : variant === 'danger'
        ? onDanger
        : variant === 'ghost'
          ? primaryText
          : foreground;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (typeof children === 'string' ? children : undefined)}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      className={cn(
        'flex-row items-center justify-center gap-2 rounded-md',
        heightClass[size],
        paddingClass[size],
        variant === 'primary' && 'bg-primary',
        variant === 'secondary' && 'border border-border bg-surface',
        variant === 'ghost' && 'bg-transparent',
        variant === 'danger' && 'bg-danger-strong',
        isDisabled && variant === 'primary' && disabled && 'bg-primary-disabled-bg',
        disabled && variant !== 'primary' && 'opacity-50',
        className,
      )}
      style={({ pressed }) => ({
        minHeight: controlHeight[size],
        opacity: pressed && !isDisabled ? 0.9 : 1,
      })}
    >
      {loading ? <ActivityIndicator color={iconColor} size="small" /> : null}
      {!loading && LeftIcon ? <LeftIcon size={20} strokeWidth={2} color={iconColor} /> : null}
      <Text
        className={cn(
          'text-body font-semibold',
          variant === 'primary' && 'text-on-primary',
          variant === 'secondary' && 'text-foreground',
          variant === 'ghost' && 'text-primary-text',
          variant === 'danger' && 'text-on-danger',
          isDisabled && variant === 'primary' && disabled && 'text-primary-disabled-foreground',
        )}
      >
        {children}
      </Text>
      {!loading && RightIcon ? <RightIcon size={20} strokeWidth={2} color={iconColor} /> : null}
    </Pressable>
  );
}
