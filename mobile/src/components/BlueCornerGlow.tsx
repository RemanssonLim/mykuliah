import { LinearGradient } from 'expo-linear-gradient';

/** Restrained blue corner wash behind card content. */
export function BlueCornerGlow({ size = 108 }: { size?: number }) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={['rgba(75, 139, 226, 0.12)', 'rgba(75, 139, 226, 0)']}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: size,
        height: size,
        borderTopRightRadius: 18,
        borderBottomLeftRadius: size,
      }}
    />
  );
}
