import { Platform } from 'react-native';

export const VybeColors = {
  // Core Backgrounds
  bgMain: '#F8F9FF',
  bgSecondary: '#F0EDFF',
  bgLavenderSoft: '#EAE4FF',

  // Accents
  primary: '#7657F6',
  primaryLight: '#9A82FA',
  secondary: '#78B7FF',
  gradient: ['#7657F6', '#78B7FF'] as const,
  gradientSoft: ['#F8F9FF', '#F0EDFF', '#E6EFFF'] as const,

  // Glass & Neumorphism Surfaces
  glassSurface: 'rgba(255, 255, 255, 0.74)',
  glassSurfaceStrong: 'rgba(255, 255, 255, 0.88)',
  glassBorder: 'rgba(255, 255, 255, 0.92)',
  glassBorderSubtle: 'rgba(118, 87, 246, 0.10)',

  // Text
  textPrimary: '#25243A',
  textSecondary: '#85849A',
  textMuted: '#AEADC2',
  textOnAccent: '#FFFFFF',

  // Status
  online: '#22C987',
  danger: '#FF5A6E',
  dangerSoft: 'rgba(255, 90, 110, 0.14)',
  successSoft: 'rgba(34, 201, 135, 0.14)',
  warning: '#FFB020',
} as const;

export const VybeRadii = {
  sm: 14,
  md: 20,
  lg: 24,
  xl: 28,
  full: 9999,
} as const;

export const VybeShadows = {
  glass: Platform.select({
    ios: {
      shadowColor: '#7657F6',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 24,
    },
    android: {
      elevation: 6,
      shadowColor: '#7657F6',
    },
    default: {
      shadowColor: '#7657F6',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.08,
      shadowRadius: 24,
    },
  }),
  softButton: Platform.select({
    ios: {
      shadowColor: '#7657F6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
    },
    android: {
      elevation: 8,
      shadowColor: '#7657F6',
    },
    default: {
      shadowColor: '#7657F6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
    },
  }),
  neumorphic: Platform.select({
    ios: {
      shadowColor: '#6D689B',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 14,
    },
    android: {
      elevation: 4,
      shadowColor: '#6D689B',
    },
    default: {
      shadowColor: '#6D689B',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 14,
    },
  }),
};
