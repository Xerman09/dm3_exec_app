import Constants from 'expo-constants';
import { z } from 'zod';

const envSchema = z.object({
  appEnv: z.enum(['development', 'staging', 'production']).default('development'),
  apiBaseUrl: z.string().url(),
  idleTimeoutMinutes: z.number().int().min(1).max(60).default(15),
});

export type AppConfig = z.infer<typeof envSchema>;

const extra = Constants.expoConfig?.extra ?? {};

export const env: AppConfig = envSchema.parse({
  appEnv: extra.appEnv ?? process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
  apiBaseUrl:
    extra.apiBaseUrl ??
    process.env.EXPO_PUBLIC_API_BASE_URL ??
    'http://10.0.2.2/dm3_system/dm3/api/exec/v1',
  idleTimeoutMinutes: Number(
    extra.idleTimeoutMinutes ?? process.env.EXPO_PUBLIC_IDLE_TIMEOUT_MINUTES ?? 15,
  ),
});
