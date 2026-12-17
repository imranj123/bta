import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Animated, StyleSheet, Easing, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from './theme';

const native = Platform.OS !== 'web';

// Paintings that change with the story. The next painting is loaded first, then slowly
// cross-fades over the current one, so it never jumps in.
export default function Slideshow({ slides, position, duration, width, height, title, radius = 24 }) {
  const [failed, setFailed] = useState({});
  const raw = Math.max(0, slides.reduce((acc, s, i) => (duration && position / duration >= s.at ? i : acc), 0));
  // If a painting hasn't been uploaded yet, keep showing the last one that exists.
  let idx = raw; while (idx > 0 && failed[idx]) idx--;
  const [shown, setShown] = useState(idx);      // painting fully visible
  const [next, setNext] = useState(null);       // painting fading in on top
  const fade = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;

  // Warm the cache so each painting is ready before its moment.
  useEffect(() => {
    const miss = (i) => setFailed((f) => ({ ...f, [i]: true }));
    slides.forEach((s, i) => {
      if (Platform.OS === 'web') { const im = new window.Image(); im.onerror = () => miss(i); im.src = s.source.uri; }
      else Image.prefetch(s.source.uri).catch(() => miss(i));
    });
  }, [slides.length]);

  useEffect(() => { if (idx !== shown && idx !== next && !failed[idx]) { fade.setValue(0); setNext(idx); } }, [idx, failed[idx]]);

  const startFade = () => {
    Animated.timing(fade, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.quad), useNativeDriver: native }).start(({ finished }) => {
      if (!finished) return;
      setShown((s) => next ?? s); setNext(null); fade.setValue(0);
    });
  };

  useEffect(() => {
    drift.setValue(0);
    Animated.timing(drift, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: native }).start();
  }, [shown]);
  const scale = drift.interpolate({ inputRange: [0, 1], outputRange: [1.02, 1.1] });

  const painting = (i, extra, onLoad) => slides[i] && !failed[i] ? (
    <Animated.Image key={'p' + i} source={slides[i].source} resizeMode="cover" onLoad={onLoad}
      onError={() => { setFailed((f) => ({ ...f, [i]: true })); if (onLoad) onLoad(); }}
      style={[StyleSheet.absoluteFill, { width, height }, extra]} />
  ) : null;
  const missing = !slides[shown] || failed[shown];

  return (
    <View style={{ width, height, borderRadius: radius, overflow: 'hidden', backgroundColor: '#1b1712' }}>
      <LinearGradient colors={['#3a2a1a', '#15110c']} style={StyleSheet.absoluteFill} />
      {missing && next === null && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
          <Text style={{ fontFamily: F.arabic, fontSize: 34, color: C.gold }}>السيرة النبوية</Text>
          <Text style={{ fontFamily: F.display, fontSize: 18, color: '#EADCC4', marginTop: 8, textAlign: 'center' }}>{title}</Text>
        </View>
      )}
      {painting(shown, { transform: [{ scale }] })}
      {next !== null && painting(next, { opacity: fade, transform: [{ scale: 1.02 }] }, startFade)}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.25)']} style={[StyleSheet.absoluteFill, { top: '65%' }]} pointerEvents="none" />
    </View>
  );
}
