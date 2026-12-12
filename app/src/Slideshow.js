import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Animated, StyleSheet, Easing, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from './theme';

const native = Platform.OS !== 'web';

// Paintings that change with the story: each slide starts at its share of the episode and cross-fades in,
// with a slow drift so the picture never feels static.
export default function Slideshow({ slides, position, duration, width, height, title }) {
  const idx = Math.max(0, slides.reduce((acc, s, i) => (duration && position / duration >= s.at ? i : acc), 0));
  const [layers, setLayers] = useState({ a: idx, b: null });
  const [failed, setFailed] = useState({});
  const fade = useRef(new Animated.Value(1)).current;
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (idx === layers.a) return;
    setLayers({ a: idx, b: layers.a }); fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: native }).start();
  }, [idx]);
  useEffect(() => {
    drift.setValue(0);
    Animated.timing(drift, { toValue: 1, duration: 30000, easing: Easing.linear, useNativeDriver: native }).start();
  }, [layers.a]);
  const scale = drift.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.12] });
  const img = (i, style) => slides[i] && !failed[i] ? (
    <Animated.Image source={slides[i].source} resizeMode="cover" onError={() => setFailed((f) => ({ ...f, [i]: true }))}
      style={[StyleSheet.absoluteFill, { width, height }, style]} />
  ) : null;
  const allMissing = !slides[layers.a] || failed[layers.a];
  return (
    <View style={{ width, height, borderRadius: 24, overflow: 'hidden', backgroundColor: '#1b1712' }}>
      <LinearGradient colors={['#3a2a1a', '#15110c']} style={StyleSheet.absoluteFill} />
      {allMissing && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
          <Text style={{ fontFamily: F.arabic, fontSize: 34, color: C.gold }}>السيرة النبوية</Text>
          <Text style={{ fontFamily: F.display, fontSize: 18, color: '#EADCC4', marginTop: 8, textAlign: 'center' }}>{title}</Text>
        </View>
      )}
      {layers.b !== null && img(layers.b)}
      {img(layers.a, { opacity: fade, transform: [{ scale }] })}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.35)']} style={[StyleSheet.absoluteFill, { top: '60%' }]} pointerEvents="none" />
      {slides.length > 1 && (
        <View style={{ position: 'absolute', bottom: 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 5 }} pointerEvents="none">
          {slides.map((_, i) => <View key={i} style={{ width: i === idx ? 14 : 5, height: 5, borderRadius: 3, backgroundColor: i === idx ? '#F3E2B8' : 'rgba(255,255,255,0.4)' }} />)}
        </View>
      )}
    </View>
  );
}
