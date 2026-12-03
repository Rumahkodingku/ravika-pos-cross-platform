import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { useDatabase } from '@/providers/database-provider';
import { useAppGuard } from './hooks/use-app-guard';
import { FatalErrorScreen } from './screens/fatal-error-screen';
import { LoadingScreen } from './screens/loading-screen';

export function RootNavigator() {
  const { error, retry } = useDatabase();
  const guard = useAppGuard();
  const [laidOut, setLaidOut] = useState(false);

  useEffect(() => {
    if (laidOut && guard !== 'loading') {
      void SplashScreen.hideAsync();
    }
  }, [guard, laidOut]);

  return (
    <View style={{ flex: 1 }} onLayout={() => setLaidOut(true)}>
      {guard === 'loading' ? (
        <LoadingScreen />
      ) : guard === 'fatal' ? (
        <FatalErrorScreen error={error} onRetry={retry} />
      ) : (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="dev/ui" options={{ presentation: 'modal' }} />
        </Stack>
      )}
    </View>
  );
}
