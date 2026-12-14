import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, Easing, StyleSheet, Share, Platform, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Circle } from 'react-native-svg';
import { C, F } from './theme';
import { T, Icon, PlayIcon } from './ui';
import { usePlayer } from './player';
import { supabase } from './supabase';
import { deviceId } from './analytics';
import AYAHS from './daily-ayahs.json';
import ShareCard from './ShareCard';

const native = Platform.OS !== 'web';

// One soft colour cloud that drifts and breathes.
function Blob({ color, size, x, y, dx, dy, dur, opacity }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(t, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ])).start();
  }, []);
  const id = 'g' + color.replace(/[^a-z0-9]/gi, '');
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, width: size, height: size,
      transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) }, { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
        { scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] }}>
      <Svg width={size} height={size}>
        <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={color} stopOpacity={opacity} /><Stop offset="1" stopColor={color} stopOpacity="0" /></RadialGradient></Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function lineFor(h) {
  if (h >= 4 && h < 12) return 'A calm start to your morning. Here is an ayah for your day.';
  if (h >= 12 && h < 16) return 'A moment of stillness in your afternoon.';
  if (h >= 16 && h < 19) return 'As the day softens, a reminder for your heart.';
  return 'A peaceful night. Something to carry with you.';
}

export default function DailyHero({ top }) {
  const { width } = useWindowDimensions();
  const p = usePlayer();
  const [name, setName] = useState('');
  const [ayah, setAyah] = useState(null);
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setName((data.session?.user?.user_metadata?.full_name || '').split(' ')[0])).catch(() => {});
    // A different ayah for each person, changing every day.
    deviceId().then((id) => AYAHS.length && setAyah(AYAHS[hash(id + dayKey()) % AYAHS.length])).catch(() => AYAHS.length && setAyah(AYAHS[0]));
    Animated.timing(rise, { toValue: 1, duration: 900, delay: 150, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, []);
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
  const dark = C.status === 'light';
  const w = Math.min(width, 520);
  const fade = (d) => ({ opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [14 + d, 0] }) }] });
  const listen = () => ayah && p.playQueue(ayah.audio.map((url, i) => ({ key: `daily-${ayah.ref}-${i}`, kind: 'daily', title: ayah.ref, subtitle: 'Ayah for today', url, ayahs: [] })), 0);
  const [sharing, setSharing] = useState(false);
  const share = () => setSharing(true);
  return (
    <View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 560, overflow: 'hidden' }}>
        <Blob color={dark ? '#78AA8C' : '#8CC8A5'} opacity={dark ? 0.7 : 0.55} size={w * 0.95} x={-w * 0.12} y={60} dx={36} dy={26} dur={7000} />
        <Blob color={dark ? '#6E73BE' : '#969BE1'} opacity={dark ? 0.65 : 0.5} size={w * 0.95} x={w * 0.22} y={150} dx={-44} dy={-18} dur={8500} />
        <Blob color="#E6C17A" opacity={dark ? 0.3 : 0.35} size={w * 0.7} x={w * 0.12} y={40} dx={18} dy={-34} dur={5500} />
      </View>
      {top}
      <View style={{ height: 190 }} />
      <Animated.View style={[{ alignItems: 'center', paddingHorizontal: 24 }, fade(0)]}>
        <Text style={[T.eyebrow, { color: C.muted }]}>{date}</Text>
        <Text style={{ fontFamily: F.display, fontSize: 34, color: C.text, marginTop: 10, textAlign: 'center' }}>Assalamu Alaikum{name ? `, ${name}` : ''}</Text>
        <Text style={[T.muted, { marginTop: 8, textAlign: 'center', fontSize: 15 }]}>{lineFor(now.getHours())}</Text>
      </Animated.View>
      {ayah && (
        <Animated.View style={[st.card, { backgroundColor: dark ? 'rgba(23,22,31,0.78)' : 'rgba(255,255,255,0.82)' }, fade(10)]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text style={[T.eyebrow, { color: C.gold }]}>Ayah for today</Text>
            <Text style={[T.small, { color: C.muted }]}>{ayah.ref}</Text>
          </View>
          <Text style={{ fontFamily: F.arabic, fontSize: 26, lineHeight: 50, color: C.gold, textAlign: 'center', marginTop: 14, writingDirection: 'rtl' }}>{ayah.arabic}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 17, lineHeight: 26, color: C.text, textAlign: 'center', marginTop: 10 }}>“{ayah.english}”</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 18 }}>
            <Pressable onPress={listen} style={st.primary} accessibilityRole="button"><PlayIcon size={13} color={C.onGold} /><Text style={{ fontFamily: F.semi, color: C.onGold, fontSize: 14 }}>Hear it recited</Text></Pressable>
            <Pressable onPress={share} style={st.ghost} accessibilityRole="button"><Text style={{ fontFamily: F.semi, color: C.text, fontSize: 14 }}>Share</Text></Pressable>
          </View>
        </Animated.View>
      )}
      <ShareCard ayah={ayah} visible={sharing} onClose={() => setSharing(false)} />
    </View>
  );
}
const st = StyleSheet.create({
  card: { marginHorizontal: 20, marginTop: 26, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: C.line },
  primary: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.gold, borderRadius: 999, paddingVertical: 11, paddingHorizontal: 18 },
  ghost: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 11, paddingHorizontal: 16 },
});
