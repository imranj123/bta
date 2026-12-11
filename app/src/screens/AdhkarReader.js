import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Animated, Platform, PanResponder } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, F } from '../theme';
import { T, IconButton, Icon, Button } from '../ui';
import { ease, FadeIn } from '../motion';
import { sessions } from '../adhkar';
import { loadProgress, saveSession, today, streak, bumpSalah } from '../adhkarProgress';
import { loadReminders, fmtTime } from '../reminders';
import { track } from '../analytics';

const native = Platform.OS !== 'web';
const buzz = (kind) => {
  if (!native) return;
  if (kind === 'done') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

// Tasbeeh: a ring of beads, one per count (100 small beads, or fewer larger beads for short counts).
function BeadRing({ count, target, size = 260, pulse }) {
  const N = target, R = size / 2 - 12, c = size / 2;
  const big = N <= 33;
  const beads = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * Math.PI - Math.PI / 2;
    const done = i < count, cur = i === count - 1;
    const milestone = !big && (i + 1) % 33 === 0;
    const r = big ? (cur ? 9 : 6.5) : cur ? 6 : milestone ? 3.6 : 2.1;
    beads.push(
      <Circle key={i} cx={c + R * Math.cos(a)} cy={c + R * Math.sin(a)} r={r}
        fill={done ? (cur ? '#FFF3D6' : C.gold) : milestone ? C.beadMark : C.beadOff}
        opacity={done ? 1 : 0.9} />,
    );
  }
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="55%" stopColor={C.gold} stopOpacity="0" />
            <Stop offset="80%" stopColor={C.gold} stopOpacity={0.05 + 0.12 * (count / N)} />
            <Stop offset="100%" stopColor={C.gold} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={c} cy={c} r={c} fill="url(#glow)" />
        {beads}
      </Svg>
      <Animated.View style={[st.core, { left: size / 2 - 80, top: size / 2 - 80, transform: [{ scale }] }]}>
        <LinearGradient colors={C.core} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={st.coreInner}>
          <Text style={st.num}>{count}</Text>
          <View style={st.rule} />
          <Text style={st.of}>of {target}</Text>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

export default function AdhkarReader({ nav, params }) {
  const session = sessions[params.session || 'morning'];
  const fajrTime = new Date().getHours() < 10;
  const items = session.items.filter((x) => !x.fajrOnly || fajrTime);
  const [all, setAll] = useState(null);
  const [idx, setIdx] = useState(0);
  const [counts, setCounts] = useState({});
  const [done, setDone] = useState(false);
  const [why, setWhy] = useState(false);
  const [rem, setRem] = useState(null);
  const pulse = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(1)).current;
  const advancing = useRef(false);

  useEffect(() => {
    loadReminders().then(setRem);
    loadProgress().then((p) => {
      setAll(p);
      const s = p[today()]?.[session.key];
      if (s && !s.done) { setIdx(s.idx || 0); setCounts(s.counts || {}); }
    });
  }, []);
  const persist = (state) => all && saveSession(all, session.key, state).then(setAll);

  const item = items[idx];
  const count = counts[item.id] || 0;
  const totalTaps = Object.values(counts).reduce((a, b) => a + b, 0);

  const animateIn = () => { slide.setValue(0); Animated.timing(slide, { toValue: 1, duration: 520, easing: ease, useNativeDriver: native }).start(); };
  const goTo = (i, c = counts) => {
    if (i >= items.length) {
      setDone(true); buzz('done'); track('adhkar_complete', session.key);
      if (session.key === 'salah') { if (all) bumpSalah(all).then(setAll); } else persist({ idx: items.length, counts: c, done: true });
      return;
    }
    setIdx(i); setWhy(false); animateIn(); persist({ idx: i, counts: c, done: false });
  };
  const tap = () => {
    if (done || advancing.current || count >= item.count) return;
    const n = count + 1, next = { ...counts, [item.id]: n };
    setCounts(next);
    pulse.setValue(1); Animated.timing(pulse, { toValue: 0, duration: 260, easing: ease, useNativeDriver: native }).start();
    if (n >= item.count) {
      buzz('done'); advancing.current = true;
      setTimeout(() => { advancing.current = false; goTo(idx + 1, next); }, 750);
    } else buzz();
  };
  const undo = () => { if (count > 0) setCounts({ ...counts, [item.id]: count - 1 }); };

  const swipe = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderRelease: (_e, g) => { swipe.handler?.(g.dx); },
  })).current;
  swipe.handler = (dx) => (dx < -60 ? goTo(idx + 1) : dx > 60 && idx > 0 ? goTo(idx - 1) : null);

  if (done) {
    const s = all ? streak(all) : 0;
    const nextRem = rem && (session.key === 'morning' ? rem.evening : rem.morning);
    return (
      <LinearGradient colors={['#5A4128', '#1E1912', C.bg]} locations={[0, 0.45, 1]} style={{ flex: 1, paddingHorizontal: 24 }}>
        <FadeIn style={{ alignItems: 'center', marginTop: 90 }}>
          <View style={st.check}><Icon name="tick" size={56} color={C.onGold} width={2.4} /></View>
          <Text style={[T.arabic, { fontSize: 30, lineHeight: 50, marginTop: 24 }]}>بَارَكَ اللهُ فِيكَ</Text>
          <Text style={[T.h1, { marginTop: 4, textAlign: 'center' }]}>{session.title} complete</Text>
          <Text style={[T.muted, { fontSize: 15, color: '#D8C7AE', textAlign: 'center', marginTop: 10, lineHeight: 22 }]}>
            {items.length} adhkar · {totalTaps} remembrances{'\n'}{session.key === 'salah' ? 'May Allah accept your prayer.' : `May Allah protect you${session.key === 'morning' ? ' through this day' : ' through this night'}.`}
          </Text>
        </FadeIn>
        <FadeIn delay={200} style={{ flexDirection: 'row', gap: 10, marginTop: 32 }}>
          {[[String(s), 'day streak'], [String(totalTaps), 'dhikr today'], [nextRem?.on ? fmtTime(nextRem) : '—', session.key === 'morning' ? 'evening reminder' : 'morning reminder']].map(([v, l]) => (
            <View key={l} style={st.stat}><Text style={{ fontFamily: F.semi, fontSize: 20, color: C.text }}>{v}</Text><Text style={[T.small, { marginTop: 2, color: C.muted }]}>{l}</Text></View>
          ))}
        </FadeIn>
        <FadeIn delay={320}>
          <Button title="Done" onPress={nav.back} style={{ marginTop: 32 }} />
          <Pressable onPress={() => nav.tab('Home')} style={{ alignItems: 'center', padding: 14 }}><Text style={{ fontFamily: F.medium, color: C.gold }}>Listen to today's tafsir</Text></Pressable>
        </FadeIn>
      </LinearGradient>
    );
  }

  const ty = slide.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
  return (
    <View style={{ flex: 1 }}>
      <View style={st.top}>
        <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} size={20} />
        <View style={{ alignItems: 'center' }}>
          <Text style={T.eyebrow}>{session.title}</Text>
          <Text style={[T.small, { color: C.muted, marginTop: 2 }]}>{idx + 1} of {items.length}</Text>
        </View>
        <IconButton name="bell" label="Reminders" onPress={() => nav.push('AdhkarReminders')} style={st.ring} size={20} />
      </View>
      <View style={st.dots}>
        {items.map((it, i) => <View key={it.id + i} style={[st.dot, { backgroundColor: i < idx ? C.gold : i === idx ? '#8A7346' : C.line }]} />)}
      </View>
      <Animated.View {...swipe.panHandlers} style={{ flex: 1, opacity: slide, transform: [{ translateY: ty }] }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12 }}>
          <View style={st.card}>
            {!!item.title && <Text style={[T.eyebrow, { textAlign: 'center', marginBottom: 8, color: C.muted }]}>{item.title}</Text>}
            <Text style={[T.arabic, { fontSize: item.arabic.length > 160 ? 22 : 28, lineHeight: item.arabic.length > 160 ? 42 : 52, textAlign: 'center' }]}>{item.arabic}</Text>
            <Text style={{ fontFamily: F.semi, fontStyle: 'italic', color: C.gold, fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 21 }}>{item.translit}</Text>
            <Text style={[T.body, { textAlign: 'center', marginTop: 10, lineHeight: 21 }]}>{item.translation}</Text>
            <Text style={[T.small, { textAlign: 'center', marginTop: 12 }]}>{item.ref}</Text>
            {!!item.why && (
              <Pressable onPress={() => setWhy(!why)} style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12 }} accessibilityRole="button">
                <Text style={{ fontFamily: F.medium, color: C.gold, fontSize: 13 }}>{why ? 'Hide' : 'Why recite this?'}</Text>
                {why && <Text style={[T.muted, { marginTop: 8, lineHeight: 20 }]}>{item.why}</Text>}
              </Pressable>
            )}
          </View>
        </ScrollView>
      </Animated.View>
      <Pressable onPress={tap} accessibilityRole="button" accessibilityLabel={`Count. ${count} of ${item.count}`} style={st.tapZone}>
        <LinearGradient colors={[C.clear, C.fadeTo]} style={StyleSheet.absoluteFill} pointerEvents="none" />
        <BeadRing count={count} target={item.count} size={item.count >= 100 ? 240 : 220} pulse={pulse} />
        <Text style={[T.small, { color: '#6E6B74', marginTop: 8 }]}>{count >= item.count ? 'Moving to the next one…' : 'Tap anywhere to count'}</Text>
        {idx > 0 && (
          <Pressable onPress={() => goTo(idx - 1)} style={[st.side, { left: 20, width: undefined, paddingHorizontal: 14, flexDirection: 'row', gap: 4 }]} accessibilityRole="button" accessibilityLabel="Go back to the previous dhikr">
            <View style={{ transform: [{ rotate: '180deg' }] }}><Icon name="chev" size={16} /></View><Text style={{ fontFamily: F.semi, color: C.text, fontSize: 14 }}>Back</Text>
          </Pressable>
        )}
        <Pressable onPress={undo} style={[st.side, { left: idx > 0 ? 112 : 20 }]} accessibilityRole="button" accessibilityLabel="Undo last count"><Icon name="undo" size={20} /></Pressable>
        <Pressable onPress={() => goTo(idx + 1)} style={[st.side, { right: 20, width: undefined, paddingHorizontal: 16, flexDirection: 'row', gap: 4 }]} accessibilityRole="button">
          <Text style={{ fontFamily: F.semi, color: C.text, fontSize: 14 }}>{idx === items.length - 1 ? 'Finish' : 'Skip'}</Text><Icon name="chev" size={16} />
        </Pressable>
      </Pressable>
    </View>
  );
}
const st = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  dots: { flexDirection: 'row', gap: 3, paddingHorizontal: 20, paddingTop: 12 },
  dot: { flex: 1, height: 3, borderRadius: 2 },
  card: { borderRadius: 24, padding: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  tapZone: { alignItems: 'center', paddingTop: 6, paddingBottom: 18, cursor: 'pointer' },
  core: { position: 'absolute', width: 160, height: 160, borderRadius: 80, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 14 }, elevation: 12 },
  coreInner: { flex: 1, borderRadius: 80, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  num: { fontFamily: 'Fraunces_500Medium', fontSize: 56, color: C.numInk, lineHeight: 62 },
  rule: { width: 36, height: 1, backgroundColor: 'rgba(230,193,122,0.4)', marginTop: 8, marginBottom: 8 },
  of: { fontFamily: F.body, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: C.muted },
  side: { position: 'absolute', bottom: 22, width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  check: { width: 120, height: 120, borderRadius: 60, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', shadowColor: C.gold, shadowOpacity: 0.5, shadowRadius: 40, elevation: 20 },
  stat: { flex: 1, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', paddingVertical: 14, alignItems: 'center' },
});
