import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Image, Animated, StyleSheet, useWindowDimensions, Linking, Platform } from 'react-native';
import { F } from './theme';

const RATIO = 1312 / 1199;
const native = Platform.OS !== 'web';

// Popup drawn on the ornate arch artwork; the text sits inside the parchment panel.
export default function Announcement({ item, onClose, onOpen }) {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width - 28, 440, (height - 40) / RATIO), h = w * RATIO;
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 420, useNativeDriver: native }).start(); }, []);
  const close = () => Animated.timing(a, { toValue: 0, duration: 220, useNativeDriver: native }).start(onClose);
  const go = () => { if (item.url) Linking.openURL(item.url).catch(() => {}); else onOpen?.(item); close(); };
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });
  const long = (item.body || '').length > 180;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, st.back, { opacity: a }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close announcement" />
      <Animated.View style={{ width: w, height: h, transform: [{ scale }] }} accessibilityViewIsModal>
        <Image source={require('../assets/announce-frame.jpg')} style={{ width: w, height: h, borderRadius: 22 }} />
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close"
          style={{ position: 'absolute', right: w * 0.03, top: w * 0.035, width: w * 0.12, height: w * 0.12, borderRadius: w * 0.06 }} />
        <View style={{ position: 'absolute', left: w * 0.15, right: w * 0.15, top: h * 0.2, bottom: h * 0.27, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={st.eyebrow}>{(item.eyebrow || 'Announcement').toUpperCase()}</Text>
          <Text style={[st.title, { fontSize: w > 380 ? 26 : 22, lineHeight: w > 380 ? 32 : 28 }]} numberOfLines={4}>{item.title}</Text>
          <View style={st.rule} />
          {!!item.body && <Text style={[st.body, long && { fontSize: 13, lineHeight: 19 }]} numberOfLines={8}>{item.body}</Text>}
          {!!(item.cta && (item.url || item.target)) && (
            <Pressable onPress={go} accessibilityRole="button" style={st.btn}><Text style={st.btnText}>{item.cta}</Text></Pressable>
          )}
        </View>
      </Animated.View>
    </Animated.View>
  );
}
const st = StyleSheet.create({
  back: { backgroundColor: 'rgba(10,8,14,0.72)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  eyebrow: { fontFamily: F.semi, fontSize: 11, letterSpacing: 2, color: '#9A6B2F', textAlign: 'center' },
  title: { fontFamily: F.display, color: '#3B2412', textAlign: 'center', marginTop: 8 },
  rule: { width: 46, height: 2, borderRadius: 1, backgroundColor: '#D4A24C', marginVertical: 12 },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: '#5A3E26', textAlign: 'center' },
  btn: { marginTop: 18, backgroundColor: '#5A3A1C', borderRadius: 999, paddingVertical: 12, paddingHorizontal: 26 },
  btnText: { fontFamily: F.semi, color: '#F6E7C4', fontSize: 15 },
});
