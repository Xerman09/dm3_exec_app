import { Platform } from 'react-native';

/**
 * DM3 Exec App — Restrained Editorial Design System Tokens
 * Warm-neutral monochrome surfaces, crisp 1px hairlines, tabular numerals,
 * and a single disciplined accent ink.
 */

export const colors = {
  // Primary Ink & Chrome
  navy: '#111111',
  navyElevated: '#1C1C1B',
  navyBorder: '#2E2E2C',
  navyMuted: '#8A8A87',

  // Single Disciplined Brand Accent (Deep Pine)
  primary: '#0D6E5E',
  primaryLight: '#0F766E',
  primaryDark: '#094E43',
  primarySoft: '#ECFDF5',

  // Warm-Neutral Architectural Surfaces
  background: '#F7F7F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F1EE',
  border: '#E5E5E0',
  textPrimary: '#111111',
  textSecondary: '#52524E',
  textMuted: '#8A8A85',

  // Restrained Semantic Ink (used sparingly for dots & alert values)
  success: '#15803D',
  successSoft: '#F0FDF4',
  warning: '#B45309',
  warningSoft: '#FFFBEB',
  danger: '#B91C1C',
  dangerSoft: '#FEF2F2',
  info: '#1D4ED8',
  infoSoft: '#EFF6FF',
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
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  full: 9999,
} as const;

export const typography = {
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  heading: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
  },
  kpiValue: {
    fontSize: 30,
    fontWeight: '700' as const,
    lineHeight: 34,
    letterSpacing: -0.8,
  },
} as const;

// Hairline craft: crisp borders instead of heavy blurry drop shadows
export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 2,
    },
    android: {
      elevation: 0,
    },
    default: {
      boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.03)',
    },
  }),
  elevated: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: {
      elevation: 1,
    },
    default: {
      boxShadow: '0px 2px 6px rgba(0, 0, 0, 0.04)',
    },
  }),
};
