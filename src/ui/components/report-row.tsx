import { Text, View } from 'react-native';

import { cn } from '@/core/utils/cn';

type ReportRowProps = {
  label: string;
  value: string;
  strong?: boolean;
  tone?: 'default' | 'success' | 'danger' | 'warning';
  divider?: boolean;
  testID?: string;
  className?: string;
};

const toneClass = {
  default: 'text-foreground',
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
} as const;

export function ReportRow({
  label,
  value,
  strong = false,
  tone = 'default',
  divider = true,
  testID,
  className,
}: ReportRowProps) {
  return (
    <View
      testID={testID}
      className={cn(
        'min-h-12 flex-row items-center justify-between gap-4 py-3',
        divider && 'border-b border-border',
        className,
      )}
    >
      <Text className={cn('flex-1 text-body-sm', strong ? 'font-semibold text-foreground' : 'text-foreground-secondary')}>
        {label}
      </Text>
      <Text
        className={cn(
          'text-right tabular-nums',
          strong ? 'text-amount-sm font-bold' : 'text-body-sm font-medium',
          toneClass[tone],
        )}
      >
        {value}
      </Text>
    </View>
  );
}
