import type { ReactNode } from 'react';
import { View } from 'react-native';

import { cn } from '@/core/utils/cn';

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className }: CardProps) {
  return (
    <View className={cn('rounded-lg border border-border bg-surface p-4', className)}>
      {children}
    </View>
  );
}
