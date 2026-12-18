import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Platform, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { F } from './theme';

const ART = require('../assets/splash-art.jpg');
const IW = 690, IH = 820;          // artwork size
const SUN = { x: 345, y: 240 };    // the sun in the artwork
const native = Platform.OS !== 'web';
const A = Animated.View;

// Full-screen loading screen: the painting slowly drifts closer, the sun breathes,
// the name rises in, then everything dissolves into the app.
export default function Splash({ ready, onDone }) {
  // Measure the real area we cover (window sizes can be wrong for a moment while an installed app opens).
  const [box, setBox] = useState(null);
  const W = box?.w || 1, H = box?.h || 1;
  const s = Math.max(W / IW, H / IH);
  const ox = (W - IW * s) / 2, oy = (H - IH * s) / 2;
  const sun = 420 * s;

  const enter = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const dots = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;
  const started = useRef(Date.now());

  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
    Animated.timing(drift, { toValue: 1, duration: 9000, easing: Easing.out(Easing.sin), useNativeDriver: native }).start();
    Animated.timing(text, { toValue: 1, duration: 1100, delay: 500, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: native }).start();
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
      Animated.timing(glow, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
    ])).start();
    Animated.loop(Animated.timing(dots, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: native })).start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, 2600 - (Date.now() - started.current));
    const t = setTimeout(() => {
      Animated.timing(exit, { toValue: 0, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: native }).start(onDone);
    }, wait);
    return () => clearTimeout(t);
  }, [ready]);

  const scale = drift.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.08] });
  return (
    <A pointerEvents="none" onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={[StyleSheet.absoluteFill, { backgroundColor: '#0B1A22', opacity: exit, zIndex: 50, overflow: 'hidden' }]}>
      {box && <A style={[StyleSheet.absoluteFill, { opacity: enter, transform: [{ scale }] }]}>
        <Image source={ART} style={{ position: 'absolute', left: ox, top: oy, width: IW * s, height: IH * s }} />
        <A style={{ position: 'absolute', left: ox + SUN.x * s - sun / 2, top: oy + SUN.y * s - sun / 2, width: sun, height: sun,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.85] }) }}>
          <Svg width={sun} height={sun}>
            <Defs><RadialGradient id="sun" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFF1C8" stopOpacity="0.9" />
              <Stop offset="40%" stopColor="#FFC870" stopOpacity="0.35" />
              <Stop offset="100%" stopColor="#FFC870" stopOpacity="0" />
            </RadialGradient></Defs>
            <Circle cx={sun / 2} cy={sun / 2} r={sun / 2} fill="url(#sun)" />
          </Svg>
        </A>
      </A>}
      <LinearGradient colors={['rgba(8,14,22,0.55)', 'rgba(8,14,22,0)', 'rgba(8,14,22,0)', 'rgba(8,14,22,0.94)']} locations={[0, 0.3, 0.52, 0.86]} style={StyleSheet.absoluteFill} />
      <A style={{ position: 'absolute', left: 24, right: 24, bottom: box ? Math.max(64, H * 0.1) : 64, alignItems: 'center', opacity: text,
        transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>
        <Text style={{ fontFamily: F.arabic, fontSize: 28, color: '#F3D28A', writingDirection: 'rtl' }}>مَا وَرَاءَ الآيَة</Text>
        <Text style={{ fontFamily: F.display, fontSize: 34, color: '#FFFFFF', marginTop: 2 }}>Beyond the Ayah</Text>
        <Text style={{ fontFamily: F.medium, fontSize: 12, letterSpacing: 2.6, color: 'rgba(255,255,255,0.8)', marginTop: 10 }}>TAFSIR · SEERAH · ADHKAR</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 26 }}>
          {[0, 1, 2].map((i) => (
            <A key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#F3D28A',
              opacity: dots.interpolate({ inputRange: [0, (i + 0.5) / 4, (i + 1.5) / 4, 1], outputRange: [0.25, 1, 0.25, 0.25] }) }} />
          ))}
        </View>
      </A>
    </A>
  );
}
