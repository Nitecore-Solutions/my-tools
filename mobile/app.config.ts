import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Bharat Job Result Tool',
  slug: 'bharat-job-tool',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  scheme: 'bharatjobtool',
  icon: './assets/tools/logo.png',
  extra: {
    ...config.extra,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:4000',
  },
  plugins: [
    ['expo-splash-screen', { backgroundColor: '#4F46E5', image: './assets/tools/logo.png', imageWidth: 160 }],
    ['expo-image-picker', {
      photosPermission: 'Allow Bharat Job Result Tool to access photos for resizing documents and photos.',
    }],
    'expo-sharing',
  ],
  ios: { supportsTablet: false, bundleIdentifier: 'com.nitecore.bharatjobtool' },
  android: {
    package: 'com.nitecore.bharatjobtool',
    versionCode: 1,
    adaptiveIcon: { foregroundImage: './assets/tools/logo.png', backgroundColor: '#4F46E5' },
    permissions: ['INTERNET', 'ACCESS_NETWORK_STATE', 'READ_MEDIA_IMAGES', 'READ_EXTERNAL_STORAGE'],
  },
  web: { favicon: './assets/tools/logo.png' },
});
