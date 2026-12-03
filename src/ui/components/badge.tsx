import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import type { LucideIcon } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
  icon?: LucideIcon;
  className?: string;
};

const containerClass: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-muted',
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
  info: 'bg-info-soft',
};

const textClass: Record<BadgeVariant, string> = {
  neutral: 'text-foreground-secondary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
};

const colorVariable: Record<BadgeVariant, string> = {
  neutral: '--color-foreground-secondary',
  success: '--color-success',
  warning: '--color-warning',
  danger: '--color-danger',
  info: '--color-info',
};

export function Badge({ label, variant = 'neutral', icon: Icon, className }: BadgeProps) {
  const color = useCSSVariable(colorVariable[variant]) as string | undefined;

  return (
    <View
      className={cn(
        'h-6 flex-row items-center gap-1 self-start rounded-full px-2',
        containerClass[variant],
        className,
      )}
    >
      {Icon ? <Icon size={14} strokeWidth={2} color={color} /> : null}
      <Text className={cn('text-caption font-semibold', textClass[variant])}>{label}</Text>
    </View>
  );
}
