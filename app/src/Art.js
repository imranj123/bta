import React from 'react';
import { Image, View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { F } from './theme';
import { liveSurahs } from './catalog';

// Artwork with a calm placeholder (surah name in Arabic) when no image exists yet.
export default function Art({ source, surah, size = 48, radius = 10, style }) {
  const box = { width: size, height: size, borderRadius: radius, overflow: 'hidden' };
  if (source) return <Image source={source} resizeMode="cover" style={[box, style]} />;
  const s = liveSurahs[surah];
  return (
    <LinearGradient colors={['#4A3A66', '#2A2338', '#17161F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[box, { alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text style={{ fontFamily: F.arabic, color: '#F3D9A4', fontSize: size * 0.3, lineHeight: size * 0.5 }}>{s?.arabicName || ''}</Text>
      {size >= 120 && <Text style={{ fontFamily: F.display, color: '#F2EFE8', fontSize: size * 0.09, marginTop: 4 }}>{s?.name}</Text>}
    </LinearGradient>
  );
}
