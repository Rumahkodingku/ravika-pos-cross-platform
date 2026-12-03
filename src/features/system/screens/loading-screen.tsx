import { ActivityIndicator, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { Screen } from '@/ui/components/screen';
import { BrandLockup } from '@/ui/components/brand-lockup';

export function LoadingScreen() {
  const primary = useCSSVariable('--color-primary') as string | undefined;

  return (
    <Screen className="items-center justify-center gap-6" edges={['top', 'bottom', 'left', 'right']}>
      <BrandLockup height={40} />
      <View className="items-center gap-3">
        <ActivityIndicator color={primary} size="large" />
        <Text className="text-body-sm text-foreground-muted">Menyiapkan data...</Text>
      </View>
    </Screen>
  );
}
