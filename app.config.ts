import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'RAVIKA POS',
  slug: 'ravika-pos',
  scheme: 'ravikapos',
  version: '0.4.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  icon: './assets/brand/app-icon.png',
  backgroundColor: '#F7F9FC',
  android: {
    package: 'com.ravika.pos',
    versionCode: 4,
    allowBackup: false,
    permissions: [],
    blockedPermissions: [
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.READ_CONTACTS',
      'android.permission.WRITE_CONTACTS',
    ],
    adaptiveIcon: {
      foregroundImage: './assets/brand/app-icon-foreground.png',
      backgroundColor: '#0066EE',
      monochromeImage: './assets/brand/app-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/brand/splash-light.png',
        imageWidth: 220,
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
        dark: {
          image: './assets/brand/splash-dark.png',
          backgroundColor: '#000000',
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  updates: {
    enabled: false,
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  extra: {
    devUi: process.env.EXPO_PUBLIC_DEV_UI === '1',
    eas: {
      projectId: 'a9e85b49-b97e-4e7a-b5ff-80993567b63b',
    },
  },
};

export default config;
