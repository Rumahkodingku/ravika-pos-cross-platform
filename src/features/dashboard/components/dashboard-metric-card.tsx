import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import type { LucideIcon } from 'lucide-react-native';

import { Card } from '@/ui/components/card';

type DashboardMetricCardProps = {
  label: string;
  value: string;
  helper?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'success' | 'danger' | 'primary';
  testID?: string;
  className?: string;
};

const toneClass = {
  default: 'text-foreground',
  success: 'text-success',
  danger: 'text-danger',
  primary: 'text-primary-text',
} as const;

export function DashboardMetricCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = 'default',
  testID,
  className,
}: DashboardMetricCardProps) {
  const iconColor = useCSSVariable('--color-foreground-muted') as string | undefined;

  return (
    <Card className={`flex-1 gap-2 ${className ?? ''}`}>
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-caption font-medium text-foreground-muted">{label}</Text>
        {Icon ? <Icon size={18} strokeWidth={2} color={iconColor} /> : null}
      </View>
      <Text
        testID={testID}
        className={`text-amount-md font-bold tabular-nums ${toneClass[tone]}`}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      {helper ? <Text className="text-caption text-foreground-muted">{helper}</Text> : null}
    </Card>
  );
}
