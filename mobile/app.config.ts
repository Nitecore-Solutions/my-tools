import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Nitecore Studio',
  slug: 'nitecore-studio',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  scheme: 'nitecorestudio',
  icon: './assets/tools/logo.png',
  extra: {
    ...config.extra,
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:4000',
    eas: { projectId: '9621ec5d-5f0e-4908-a3be-2f80d2844ae5' },
  },
  plugins: [
    ['expo-splash-screen', { backgroundColor: '#4F46E5', image: './assets/tools/logo.png', imageWidth: 160 }],
    ['expo-image-picker', {
      photosPermission: 'Allow Nitecore Studio to access photos for resizing documents and photos.',
    }],
    'expo-sharing',
    ['expo-media-library', {
      photosPermission: 'Allow Nitecore Studio to save generated images to your gallery.',
    }],
  ],
  ios: { supportsTablet: false, bundleIdentifier: 'com.nitecore.studio' },
  android: {
    package: 'com.nitecore.studio',
    versionCode: 1,
    adaptiveIcon: { foregroundImage: './assets/tools/logo.png', backgroundColor: '#4F46E5' },
    permissions: ['INTERNET', 'ACCESS_NETWORK_STATE', 'READ_MEDIA_IMAGES', 'READ_EXTERNAL_STORAGE'],
  },
  web: { favicon: './assets/tools/logo.png' },
});
