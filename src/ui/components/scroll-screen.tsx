import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { cn } from '@/core/utils/cn';
import { Screen } from './screen';

type ScrollScreenProps = {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  contentClassName?: string;
};

export function ScrollScreen({ children, header, footer, contentClassName }: ScrollScreenProps) {
  return (
    <Screen>
      {header}
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerClassName={cn('gap-4 p-4 pb-8', contentClassName)}
        >
          {children}
        </ScrollView>
        {footer ? <View className="border-t border-border bg-surface p-4">{footer}</View> : null}
      </KeyboardAvoidingView>
    </Screen>
  );
}
