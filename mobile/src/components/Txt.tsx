import { Text, type TextProps, type TextStyle } from 'react-native';
import { useSettings } from '@/store/SettingsProvider';

import { getColors, fonts } from '@/theme';

export type TxtVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyMedium'
  | 'bodySemibold'
  | 'caption'
  | 'captionMedium'
  | 'tiny'
  | 'label';

const VARIANT_STYLES: Record<TxtVariant, TextStyle> = {
  display: { fontFamily: fonts.extrabold, fontSize: 30, lineHeight: 36, letterSpacing: -0.8 },
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, letterSpacing: -0.3 },
  h3: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, letterSpacing: -0.15 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
  bodySemibold: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 21 },
  caption: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18 },
  captionMedium: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 18 },
  tiny: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 15 },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.3 },
};

interface TxtProps extends TextProps {
  variant?: TxtVariant;
  color?: string;
}

export function Txt({ variant = 'body', color, style, ...rest }: TxtProps) {
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const textColor = color ?? c.text;
  return <Text {...rest} style={[VARIANT_STYLES[variant], { color: textColor }, style]} />;
}
