import 'react-native-gesture-handler';
import '../global.css';

import * as SplashScreen from 'expo-splash-screen';

import { AppProviders } from '@/providers/app-providers';
import { RootNavigator } from '@/features/system';

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 200, fade: true });

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
