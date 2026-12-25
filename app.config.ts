import type { ConfigContext, ExpoConfig } from 'expo/config';

type AppEnv = 'development' | 'staging' | 'production';

const APP_ENV = (process.env.EXPO_PUBLIC_APP_ENV as AppEnv) || 'development';

const ENV_CONFIG: Record<
  AppEnv,
  {
    name: string;
    bundleIdentifier: string;
    androidPackage: string;
    scheme: string;
  }
> = {
  development: {
    name: 'DM3 Exec (Dev)',
    bundleIdentifier: 'com.dm3.exec.dev',
    androidPackage: 'com.dm3.exec.dev',
    scheme: 'dm3exec-dev',
  },
  staging: {
    name: 'DM3 Exec (Staging)',
    bundleIdentifier: 'com.dm3.exec.staging',
    androidPackage: 'com.dm3.exec.staging',
    scheme: 'dm3exec-staging',
  },
  production: {
    name: 'DM3 Exec',
    bundleIdentifier: 'com.dm3.exec',
    androidPackage: 'com.dm3.exec',
    scheme: 'dm3exec',
  },
};

export default ({ config }: ConfigContext): ExpoConfig => {
  const active = ENV_CONFIG[APP_ENV] ?? ENV_CONFIG.development;

  return {
    ...config,
    name: active.name,
    slug: 'dm3-exec-app',
    version: '1.0.0',
    orientation: 'portrait',
    scheme: active.scheme,
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    ios: {
      supportsTablet: true,
      bundleIdentifier: active.bundleIdentifier,
    },
    android: {
      package: active.androidPackage,
      adaptiveIcon: {
        backgroundColor: '#0F172A',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      bundler: 'metro',
      favicon: './assets/favicon.png',
    },
    plugins: [
      'expo-router',
      'expo-secure-store',
      'expo-sharing',
      [
        'expo-local-authentication',
        {
          faceIDPermission: 'Allow DM3 Exec to use Face ID to protect clinic executive data.',
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      appEnv: APP_ENV,
      apiBaseUrl:
        process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2/dm3_system/dm3/api/exec/v1',
      idleTimeoutMinutes: Number(process.env.EXPO_PUBLIC_IDLE_TIMEOUT_MINUTES || 15),
    },
  };
};
