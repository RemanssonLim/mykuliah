import { View } from 'react-native';

/** Monogram K Kuliahku, hitam dengan garis putih seperti tanda merek web. */
export function BrandMark({ size = 38 }: { size?: number }) {
  const scale = size / 40;
  return <View accessibilityLabel="Kuliahku" style={{ width: size, height: size, borderRadius: 11 * scale, backgroundColor: '#0B0D12', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
    <View style={{ position: 'absolute', width: 38.8 * scale, height: 38.8 * scale, borderRadius: 10.6 * scale, borderWidth: 0.6 * scale, borderColor: 'rgba(255,255,255,0.16)' }} />
    <View style={{ position: 'absolute', width: 3 * scale, height: 20 * scale, left: 12.5 * scale, top: 10 * scale, backgroundColor: '#FFFFFF' }} />
    <View style={{ position: 'absolute', width: 17 * scale, height: 3 * scale, left: 12 * scale, top: 13.6 * scale, backgroundColor: '#FFFFFF', transform: [{ rotate: '-36.5deg' }] }} />
    <View style={{ position: 'absolute', width: 17 * scale, height: 3 * scale, left: 12 * scale, top: 23.6 * scale, backgroundColor: '#FFFFFF', transform: [{ rotate: '36.5deg' }] }} />
    <View style={{ position: 'absolute', width: 2.8 * scale, height: 2.8 * scale, borderRadius: 2 * scale, left: 29.1 * scale, top: 9.6 * scale, backgroundColor: 'rgba(255,255,255,0.55)' }} />
  </View>;
}
