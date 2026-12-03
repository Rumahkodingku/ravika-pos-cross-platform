import type { ReactNode } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';

import { cn } from '@/core/utils/cn';
import { IconButton } from './icon-button';

type HeaderProps = {
  title: string;
  showBack?: boolean;
  leading?: ReactNode;
  actions?: ReactNode;
  onBack?: () => void;
  className?: string;
};

export function Header({ title, showBack = false, leading, actions, onBack, className }: HeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View className={cn('border-b border-border bg-surface', className)} style={{ paddingTop: insets.top }}>
      <View className="h-14 flex-row items-center gap-2 px-4">
        {showBack ? (
          <IconButton
            icon={ArrowLeft}
            accessibilityLabel="Kembali"
            onPress={onBack ?? (() => router.back())}
          />
        ) : null}
        {leading}
        <Text className="flex-1 text-h2 font-semibold text-foreground" numberOfLines={1}>
          {title}
        </Text>
        {actions ? <View className="flex-row items-center gap-1">{actions}</View> : null}
      </View>
    </View>
  );
}
