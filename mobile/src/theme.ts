import { Platform } from 'react-native';

export const LIGHT_COLORS = {
  primary: '#4A6B8C',
  primaryDark: '#3A5A7A',
  primarySoft: '#EEF3F8',
  primaryBorder: '#C9DAF6',
  accent: '#6B7B8C',
  accentSoft: '#EEF1F4',
  bg: '#FDF8F2',
  surface: '#FFFFFF',
  surfaceAlt: '#F5EFE6',
  text: '#3D342A',
  textSoft: '#6E5E52',
  muted: '#8E7C70',
  mutedLight: '#9E8C7E',
  border: '#E9DDCC',
  borderStrong: '#D8C6B0',
  success: '#55715F',
  successSoft: '#EEF3EF',
  warning: '#8A7047',
  warningSoft: '#F4F0E8',
  danger: '#C23B48',
  dangerSoft: '#FCEDEF',
  info: '#356BAF',
  infoSoft: '#EAF2FF',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export const STANDARD_COLORS = {
  primary: '#285FB4',
  primaryDark: '#1D4C96',
  primarySoft: '#EAF2FF',
  primaryBorder: '#C9DAF6',
  accent: '#4976B4',
  accentSoft: '#EEF4FC',
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F5F8FD',
  text: '#17243A',
  textSoft: '#40536F',
  muted: '#70819A',
  mutedLight: '#9BAAC0',
  border: '#DCE5F1',
  borderStrong: '#C9D5E5',
  success: '#55715F',
  successSoft: '#EEF3EF',
  warning: '#8A7047',
  warningSoft: '#F4F0E8',
  danger: '#C23B48',
  dangerSoft: '#FCEDEF',
  info: '#356BAF',
  infoSoft: '#EAF2FF',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export const colors = LIGHT_COLORS;

export function getColors(readingMode = true) {
  return readingMode ? LIGHT_COLORS : STANDARD_COLORS;
}

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const shadow = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
  },
  android: {
    elevation: 2,
  },
  default: {},
}) as object;

export const shadowLg = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
  },
  android: {
    elevation: 8,
  },
  default: {},
}) as object;

export const categoryMeta = {
  harian: { label: 'Tugas Harian', short: 'Harian', color: '#59636F', soft: '#F0F2F4', icon: 'today-outline' },
  pr: { label: 'PR', short: 'PR', color: '#5D705F', soft: '#EFF3EF', icon: 'book-outline' },
  proyek: { label: 'Tugas Besar', short: 'Tugas Besar', color: '#8A7047', soft: '#F4F0E8', icon: 'layers-outline' },
  jobsheet: { label: 'Jobsheet', short: 'Jobsheet', color: '#586F87', soft: '#EFF2F5', icon: 'flask-outline' },
} as const;

export const statusMeta = {
  belum: { label: 'Belum', color: '#69727D', soft: '#F0F2F4', dot: '#9AA2AC', icon: 'ellipse-outline' },
  proses: { label: 'Proses', color: '#586F87', soft: '#EFF2F5', dot: '#7B8FA2', icon: 'time-outline' },
  selesai: { label: 'Selesai', color: '#55715F', soft: '#EEF3EF', dot: '#7E9787', icon: 'checkmark-circle-outline' },
} as const;
