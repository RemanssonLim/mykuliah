import { Platform } from 'react-native';

export const colors = {
  primary: '#1D4ED8',
  primaryDark: '#1E40AF',
  primarySoft: '#EFF6FF',
  primaryBorder: '#BFDBFE',
  accent: '#0F766E',
  accentSoft: '#CCFBF1',
  bg: '#F5F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  text: '#0F172A',
  textSoft: '#334155',
  muted: '#64748B',
  mutedLight: '#94A3B8',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  info: '#0891B2',
  infoSoft: '#CFFAFE',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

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
  harian: { label: 'Tugas Harian', short: 'Harian', color: '#2563EB', soft: '#EFF6FF', icon: 'today-outline' },
  pr: { label: 'PR', short: 'PR', color: '#7C3AED', soft: '#F5F3FF', icon: 'book-outline' },
  proyek: { label: 'Tugas Besar', short: 'Tugas Besar', color: '#EA580C', soft: '#FFF7ED', icon: 'layers-outline' },
  jobsheet: { label: 'Jobsheet', short: 'Jobsheet', color: '#0F766E', soft: '#F0FDFA', icon: 'flask-outline' },
} as const;

export const statusMeta = {
  belum: { label: 'Belum', color: '#B45309', soft: '#FEF3C7', dot: '#F59E0B', icon: 'ellipse-outline' },
  proses: { label: 'Proses', color: '#1D4ED8', soft: '#DBEAFE', dot: '#3B82F6', icon: 'time-outline' },
  selesai: { label: 'Selesai', color: '#15803D', soft: '#DCFCE7', dot: '#22C55E', icon: 'checkmark-circle-outline' },
} as const;
