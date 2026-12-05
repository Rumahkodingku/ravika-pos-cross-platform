import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { useDatabase } from '@/providers/database-provider';
import { useAppGuard } from './hooks/use-app-guard';
import { FatalErrorScreen } from './screens/fatal-error-screen';
import { LoadingScreen } from './screens/loading-screen';
import { OnboardingScreen } from './screens/onboarding-screen';
import { PinLockScreen } from './screens/pin-lock-screen';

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
      ) : guard === 'onboarding' ? (
        <OnboardingScreen />
      ) : guard === 'locked' ? (
        <PinLockScreen />
      ) : (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="transaksi" />
          <Stack.Screen name="transaksi/[id]" />
          <Stack.Screen name="transaksi/[id]/retur" />
          <Stack.Screen name="kasir/struk/[id]" />
          <Stack.Screen name="retur/[id]/struk" />
          <Stack.Screen name="produk/baru" options={{ presentation: 'modal' }} />
          <Stack.Screen name="produk/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="produk/kategori" options={{ presentation: 'modal' }} />
          <Stack.Screen name="produk/[id]/stok" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pengeluaran" />
          <Stack.Screen name="pengeluaran/baru" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pengeluaran/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen
            name="pengaturan/kategori-pengeluaran"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name="tutup-buku" />
          <Stack.Screen name="tutup-buku/riwayat" />
          <Stack.Screen name="tutup-buku/ringkasan/[date]" />
          <Stack.Screen name="laporan/ringkasan" />
          <Stack.Screen name="laporan/transaksi" />
          <Stack.Screen name="laporan/produk" />
          <Stack.Screen name="laporan/stok" />
          <Stack.Screen name="laporan/pengeluaran" />
          <Stack.Screen name="dev/ui" options={{ presentation: 'modal' }} />
        </Stack>
      )}
    </View>
  );
}
