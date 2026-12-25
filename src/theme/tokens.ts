import { Platform } from 'react-native';

/**
 * DM3 Exec App — Executive Design System Tokens
 */

export const colors = {
  // Executive Dark Chrome
  navy: '#0F172A',
  navyElevated: '#1E293B',
  navyBorder: '#334155',
  navyMuted: '#94A3B8',

  // Brand & Primary (Medical Teal)
  primary: '#0F766E',
  primaryLight: '#14B8A6',
  primaryDark: '#115E59',
  primarySoft: '#CCFBF1',

  // Neutrals
  background: '#F1F5F9',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',

  // Semantic Status
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  info: '#0284C7',
  infoSoft: '#E0F2FE',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 9999,
} as const;

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700' as const,
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: '800' as const,
    lineHeight: 34,
    letterSpacing: -0.6,
  },
} as const;

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0px 4px 14px rgba(15, 23, 42, 0.06)',
    },
  }),
  elevated: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 20,
    },
    android: {
      elevation: 6,
    },
    default: {
      boxShadow: '0px 10px 28px rgba(15, 23, 42, 0.14)',
    },
  }),
};
