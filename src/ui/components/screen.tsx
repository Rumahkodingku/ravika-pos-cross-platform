import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Edge } from 'react-native-safe-area-context';

import { cn } from '@/core/utils/cn';

type ScreenProps = {
  children: ReactNode;
  className?: string;
  edges?: Edge[];
};

export function Screen({ children, className, edges = ['left', 'right', 'bottom'] }: ScreenProps) {
  return (
    <View className={cn('flex-1 bg-background', className)}>
      <SafeAreaView edges={edges} style={{ flex: 1 }}>
        {children}
      </SafeAreaView>
    </View>
  );
}
