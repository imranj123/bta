import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, Easing, StyleSheet, Share, Platform, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, LinearGradient, Stop, Circle, Rect } from 'react-native-svg';
import { C, F } from './theme';
import { T, Icon, PlayIcon } from './ui';
import { usePlayer } from './player';
import { supabase } from './supabase';
import { deviceId } from './analytics';
import AYAHS from './daily-ayahs.json';
import MOODS from './mood-ayahs.json';

const BY_REF = Object.fromEntries(AYAHS.map((a) => [a.ref, a]));
import ShareCard from './ShareCard';
import { hijriDate, loadShift, saveShift, defaultShift } from './hijri';

const native = Platform.OS !== 'web';

// One soft colour cloud that drifts and breathes.
export function Blob({ color, size, x, y, dx, dy, dur, opacity }) {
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

// Soft beams of light that slowly brighten and fade.
function Ray({ x, w, rot, dur }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(t, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ])).start();
  }, []);
  const id = 'ray' + x;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - w / 2, top: -40, width: w, height: 520, opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.7] }),
      ...(Platform.OS === 'web' ? { filter: 'blur(16px)' } : null),
      transform: [{ translateY: -260 }, { rotate: `${rot}deg` }, { translateY: 260 }] }}>
      <Svg width={w} height={520}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.ray} stopOpacity="0.35" /><Stop offset="0.8" stopColor={C.ray} stopOpacity="0" /></LinearGradient></Defs>
        <Rect x={w * 0.15} width={w * 0.7} height={520} rx={w * 0.35} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}
// Tiny sparks of light floating upward.
function Mote({ x, size, dur, delay }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = () => { t.setValue(0); Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: native }).start(({ finished }) => finished && run()); };
    const id = setTimeout(run, delay); return () => clearTimeout(id);
  }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x, top: 520, width: size, height: size, borderRadius: size, backgroundColor: C.ray,
    shadowColor: C.glow[0], shadowOpacity: 1, shadowRadius: 6,
    opacity: t.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 0.8, 0] }),
    transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -500] }) }, { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }} />;
}
const MOTES = Array.from({ length: 18 }, (_, i) => ({ x: (i * 97) % 100 / 100, size: 2 + (i % 3), dur: 8000 + (i * 1300) % 6000, delay: (i * 700) % 9000 }));

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// The moving light from the home page, for the top of other screens. lift moves the glow up behind the heading.
export function HeroGlow({ height = 420, lift = 130 }) {
  const { width } = useWindowDimensions();
  const w = Math.min(width, 520), dark = C.status === 'light';
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height, overflow: 'hidden' }}>
      {!dark && <Blob color={C.glow[2]} opacity={1} size={w * 1.3} x={-w * 0.62} y={-w * 0.58} dx={14} dy={10} dur={9000} />}
      <Blob color={C.glow[0]} opacity={0.95} size={w * 1.25} x={-w * 0.35} y={-lift - 40} dx={36} dy={22} dur={7000} />
      <Blob color={C.glow[1]} opacity={dark ? 0.6 : 0.8} size={w * 1.05} x={w * 0.35} y={-lift} dx={-44} dy={-18} dur={8500} />
      <Blob color={C.glow[2]} opacity={0.85} size={w * 0.95} x={w * 0.05} y={-lift + 60} dx={24} dy={-20} dur={6000} />
      {[[0.42, 90, -16, 3500], [0.52, 70, -2, 4500], [0.62, 100, 12, 4000]].map(([x, rw, r, du]) => <Ray key={x} x={w * x} w={rw} rot={r} dur={du} />)}
      {MOTES.slice(0, 12).map((m, i) => <Mote key={i} x={m.x * w} size={m.size} dur={m.dur} delay={m.delay} />)}
      <Svg width="100%" height={height * 0.55} style={{ position: 'absolute', left: 0, bottom: 0 }} preserveAspectRatio="none" viewBox="0 0 10 10">
        <Defs><LinearGradient id={`glowfade${height}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.bg} stopOpacity="0" /><Stop offset="1" stopColor={C.bg} stopOpacity="1" /></LinearGradient></Defs>
        <Rect width="10" height="10" fill={`url(#glowfade${height})`} />
      </Svg>
    </View>
  );
}

export default function DailyHero({ top }) {
  const { width } = useWindowDimensions();
  const p = usePlayer();
  const [name, setName] = useState('');
  const [ayah, setAyah] = useState(null);
  const [daily, setDaily] = useState(null);
  const [shift, setShift] = useState(defaultShift());
  const [adjust, setAdjust] = useState(false);
  useEffect(() => { loadShift().then(setShift); }, []);
  const move = (n) => { const v = Math.max(-2, Math.min(2, shift + n)); setShift(v); saveShift(v); };
  const [mood, setMood] = useState(-1);
  const [mi, setMi] = useState(0);
  const swap = useRef(new Animated.Value(1)).current;
  const change = (fn) => {
    Animated.timing(swap, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver: native }).start(() => {
      fn();
      Animated.timing(swap, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
    });
  };
  const pickMood = (n) => change(() => { const m = n === mood ? -1 : n; setMood(m); setMi(0); setAyah(m < 0 ? daily : BY_REF[MOODS[m].ayahs[0].ref]); });
  const another = () => change(() => { const list = MOODS[mood].ayahs; const k = (mi + 1) % list.length; setMi(k); setAyah(BY_REF[list[k].ref]); });
  const cur = mood >= 0 ? MOODS[mood] : null;
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { const u = data.session?.user; setName((u?.user_metadata?.full_name || '').split(' ')[0]); }).catch(() => {});
    // A different ayah for each person, changing every day.
    const setD = (a) => { setDaily(a); setAyah(a); };
    deviceId().then((id) => AYAHS.length && setD(AYAHS[hash(id + dayKey()) % AYAHS.length])).catch(() => AYAHS.length && setD(AYAHS[0]));
    Animated.timing(rise, { toValue: 1, duration: 900, delay: 150, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, []);
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
  const hijri = hijriDate(now, shift);
  const dark = C.status === 'light';
  const w = Math.min(width, 520);
  const fade = (d) => ({ opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [14 + d, 0] }) }] });
  const listen = () => ayah && p.playQueue(ayah.audio.map((url, i) => ({ key: `daily-${ayah.ref}-${i}`, kind: 'daily', title: ayah.ref, subtitle: cur ? `For when you feel ${cur.mood.toLowerCase()}` : 'Ayah for today', url, ayahs: [] })), 0);
  const [sharing, setSharing] = useState(false);
  const share = () => setSharing(true);
  return (
    <View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 560, overflow: 'hidden' }}>
        <Blob color={C.glow[0]} opacity={0.95} size={w * 1.05} x={-w * 0.2} y={0} dx={36} dy={26} dur={7000} />
        <Blob color={C.glow[1]} opacity={dark ? 0.75 : 0.8} size={w * 0.95} x={w * 0.3} y={110} dx={-44} dy={-18} dur={8500} />
        <Blob color={C.glow[2]} opacity={0.85} size={w * 0.75} x={w * 0.05} y={220} dx={24} dy={-24} dur={6000} />
        {[[0.42, 90, -16, 3500], [0.52, 70, -2, 4500], [0.62, 100, 12, 4000]].map(([x, rw, r, du]) => <Ray key={x} x={w * x} w={rw} rot={r} dur={du} />)}
        {MOTES.map((m, i) => <Mote key={i} x={m.x * w} size={m.size} dur={m.dur} delay={m.delay} />)}
        <Svg width="100%" height={200} style={{ position: 'absolute', left: 0, bottom: 0 }} preserveAspectRatio="none" viewBox="0 0 10 10">
          <Defs><LinearGradient id="herofade" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={C.bg} stopOpacity="0" /><Stop offset="1" stopColor={C.bg} stopOpacity="1" /></LinearGradient></Defs>
          <Rect width="10" height="10" fill="url(#herofade)" />
        </Svg>
      </View>
      {top}
      <View style={{ height: 190 }} />
      <Animated.View style={[{ alignItems: 'center', paddingHorizontal: 24 }, fade(0)]}>
        <Text style={[T.eyebrow, { color: 'rgba(255,255,255,0.85)' }]}>{date}</Text>
        {hijri && (
          <Pressable onPress={() => setAdjust(!adjust)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Islamic date, ${hijri}. Tap to adjust`} style={{ minHeight: 30, justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: '#FFFFFF' }}>{hijri}</Text>
          </Pressable>
        )}
        {adjust && (
          <View style={{ alignItems: 'center', marginTop: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable onPress={() => move(-1)} disabled={shift <= -2} style={[st.step, shift <= -2 && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="One day earlier"><Text style={st.stepText}>−</Text></Pressable>
              <Text style={{ fontFamily: F.medium, fontSize: 13, color: '#FFFFFF' }}>Match your local moon sighting</Text>
              <Pressable onPress={() => move(1)} disabled={shift >= 2} style={[st.step, shift >= 2 && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="One day later"><Text style={st.stepText}>+</Text></Pressable>
            </View>
          </View>
        )}
        <Text style={{ fontFamily: F.display, fontSize: 34, color: '#FFFFFF', marginTop: 10, textAlign: 'center' }}>Assalamu Alaikum{name ? `, ${name}` : ''}</Text>
        <Text style={[T.muted, { marginTop: 8, textAlign: 'center', fontSize: 15, color: 'rgba(255,255,255,0.88)' }]}>{'How are you feeling right now?'}</Text>
      </Animated.View>
      <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} style={[{ marginTop: 16 }, fade(6)]} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {MOODS.map((m, n) => (
            <Pressable key={m.mood} onPress={() => pickMood(n)} accessibilityRole="button" accessibilityState={{ selected: n === mood }}
              style={[st.chip, n === mood && { backgroundColor: C.gold, borderColor: C.gold }]}>
              <Text style={{ fontSize: 15 }}>{m.emoji}</Text>
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: n === mood ? C.onGold : C.text }}>{m.mood}</Text>
            </Pressable>
          ))}
        </Animated.ScrollView>
      {ayah && (
        <Animated.View style={[st.card, { backgroundColor: C.card }, { marginTop: 18 }, fade(10)]}>
          <Animated.View style={{ opacity: swap, transform: [{ translateY: swap.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text style={[st.tag, { color: C.text }]} numberOfLines={1}>{cur ? `For when you feel ${cur.mood.toLowerCase()}` : 'Ayah for today'}</Text>
            <Text style={{ fontFamily: F.medium, fontSize: 12, color: C.muted }}>{ayah.ref}</Text>
          </View>
          <Text style={{ fontFamily: F.arabic, fontSize: 27, lineHeight: 50, color: C.text, textAlign: 'center', marginTop: 14, writingDirection: 'rtl' }}>{ayah.arabic}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 20, lineHeight: 26, letterSpacing: -0.3, color: C.text, marginTop: 8 }}>{ayah.english}</Text>
          {cur && (<>
            <Text style={st.why}>{cur.ayahs[mi].why}</Text>
            <View style={[st.dua, { borderColor: C.line }]}>
              <Text style={[st.duaLabel, { color: C.gold }]}>A DU'A FOR THIS MOMENT</Text>
              <Text style={{ fontFamily: F.arabic, fontSize: 22, lineHeight: 46, color: C.text, textAlign: 'center', marginTop: 14, writingDirection: 'rtl' }}>{cur.dua.ar}</Text>
              <Text style={{ fontFamily: F.body, fontStyle: 'italic', fontSize: 13, lineHeight: 18, color: C.muted, marginTop: 4 }}>{cur.dua.tr}</Text>
              <Text style={{ fontFamily: F.medium, fontSize: 14.5, lineHeight: 20, color: C.text, marginTop: 6 }}>{cur.dua.en}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 11.5, color: C.faint, marginTop: 6 }}>{cur.dua.src}</Text>
            </View>
          </>)}
          </Animated.View>
          <View style={st.divider} />
          <View style={st.bar}>
            <Pressable onPress={share} style={st.round} accessibilityRole="button" accessibilityLabel="Share"><Icon name="share" size={19} color={C.text} /></Pressable>
            <Pressable onPress={listen} style={st.primary} accessibilityRole="button"><PlayIcon size={14} color={C.onGold} /><Text style={{ fontFamily: F.semi, color: C.onGold, fontSize: 15 }}>Hear it recited</Text></Pressable>
            {cur && cur.ayahs.length > 1 && <Pressable onPress={another} style={st.round} accessibilityRole="button" accessibilityLabel="Another ayah"><Text style={{ fontSize: 20, color: C.text }}>↻</Text></Pressable>}
          </View>
        </Animated.View>
      )}
      <ShareCard ayah={ayah} visible={sharing} onClose={() => setSharing(false)} />
    </View>
  );
}
const st = StyleSheet.create({
  card: { marginHorizontal: 20, marginTop: 26, borderRadius: 30, paddingTop: 22, paddingHorizontal: 20, paddingBottom: 18, borderWidth: 1, borderColor: C.cardLine,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)' } : null) },
  primary: { flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.gold, borderRadius: 23 },
  tag: { fontFamily: F.medium, fontSize: 12, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, overflow: 'hidden', backgroundColor: C.status === 'light' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)' },
  divider: { height: 1, backgroundColor: C.line, marginTop: 14, marginBottom: 10 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderRadius: 30, backgroundColor: C.status === 'light' ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.05)' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  step: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  stepText: { fontFamily: F.semi, fontSize: 20, color: '#FFFFFF' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: C.status === 'light' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.94)', borderWidth: 1, borderColor: C.status === 'light' ? 'rgba(255,255,255,0.22)' : C.cardLine },
  why: { fontFamily: F.medium, fontSize: 13.5, lineHeight: 19, color: C.gold, marginTop: 12, padding: 12, borderRadius: 14, overflow: 'hidden', backgroundColor: 'rgba(230,193,122,0.10)' },
  dua: { marginTop: 12, padding: 14, borderRadius: 18, borderWidth: 1, backgroundColor: C.status === 'light' ? 'rgba(120,150,255,0.10)' : 'rgba(0,0,0,0.04)' },
  duaLabel: { fontFamily: F.semi, fontSize: 11, letterSpacing: 1.2 },
  ghost: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 999, paddingVertical: 11, paddingHorizontal: 16 },
});
