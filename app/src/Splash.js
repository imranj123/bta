import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, useWindowDimensions, Platform, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const ART = require('../assets/splash-art.jpg');
const IW = 941, IH = 1672;            // artwork size
const RING = { x: 470, y: 1088, r: 58 }; // loader ring drawn in the artwork
const native = Platform.OS !== 'web';
const AnimatedView = Animated.View;

// Full-screen loading screen: the artwork fades and settles in, the sunrise glows,
// a gold arc spins on the drawn ring, then everything dissolves into the app.
export default function Splash({ ready, onDone }) {
  const { width: W, height: H } = useWindowDimensions();
  const s = Math.max(W / IW, H / IH);
  const ox = (W - IW * s) / 2, oy = (H - IH * s) / 2;
  const cx = ox + RING.x * s, cy = oy + RING.y * s, r = RING.r * s;

  const enter = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;
  const started = useRef(Date.now());

  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 1400, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: native }).start();
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1300, easing: Easing.linear, useNativeDriver: native })).start();
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
      Animated.timing(glow, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
    ])).start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, 2600 - (Date.now() - started.current)); // let the artwork breathe at least ~2.6s
    const t = setTimeout(() => {
      Animated.timing(exit, { toValue: 0, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: native }).start(onDone);
    }, wait);
    return () => clearTimeout(t);
  }, [ready]);

  const scale = enter.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] });
  const rot = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const exitScale = exit.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1] });
  const circ = 2 * Math.PI * r;
  return (
    <AnimatedView pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FCE2B4', opacity: exit, transform: [{ scale: exitScale }], zIndex: 50 }]}>
      <AnimatedView style={[StyleSheet.absoluteFill, { opacity: enter, transform: [{ scale }] }]}>
        <Image source={ART} style={{ position: 'absolute', left: ox, top: oy, width: IW * s, height: IH * s }} />
        {/* warm sunrise glow, breathing slowly */}
        <AnimatedView style={{ position: 'absolute', left: ox + 220 * s, top: oy + 1120 * s, width: 500 * s, height: 500 * s,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.75] }) }}>
          <Svg width={500 * s} height={500 * s}>
            <Defs><RadialGradient id="sun" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#FFF1C8" stopOpacity="0.9" />
              <Stop offset="45%" stopColor="#FFE3A0" stopOpacity="0.35" />
              <Stop offset="100%" stopColor="#FFE3A0" stopOpacity="0" />
            </RadialGradient></Defs>
            <Circle cx={250 * s} cy={250 * s} r={250 * s} fill="url(#sun)" />
          </Svg>
        </AnimatedView>
        {/* spinning gold arc over the drawn ring */}
        <View style={{ position: 'absolute', left: cx - r - 4, top: cy - r - 4, width: 2 * r + 8, height: 2 * r + 8, borderRadius: r + 4, backgroundColor: '#FBE3B6' }} />
        <AnimatedView style={{ position: 'absolute', left: cx - r - 4, top: cy - r - 4, width: 2 * r + 8, height: 2 * r + 8, transform: [{ rotate: rot }] }}>
          <Svg width={2 * r + 8} height={2 * r + 8}>
            <Circle cx={r + 4} cy={r + 4} r={r} stroke="#E8D3A8" strokeWidth={3.5} fill="none" />
            <Circle cx={r + 4} cy={r + 4} r={r} stroke="#B9822F" strokeWidth={3.5} fill="none" strokeLinecap="round"
              strokeDasharray={`${circ * 0.28} ${circ}`} />
          </Svg>
        </AnimatedView>
      </AnimatedView>
    </AnimatedView>
  );
}
