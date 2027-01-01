import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HeroGlow } from '../DailyHero';
import Svg, { Circle, Path } from 'react-native-svg';
import { C, F } from '../theme';
import { T, Icon } from '../ui';
import { FadeIn, PressScale } from '../motion';
import { sessions, source, salahSource } from '../adhkar';
import { loadProgress, today, streak, currentSession } from '../adhkarProgress';
import { loadReminders, fmtTime } from '../reminders';

const Sun = ({ c = '#F3D9A4' }) => <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round"><Circle cx="12" cy="12" r="4" /><Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg>;
const Moon = ({ c = '#C9CCF2', s = 18 }) => <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round"><Path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></Svg>;

function Ring({ value, size = 64, color = C.gold, bg = 'rgba(255,255,255,0.12)', label }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={bg} strokeWidth={5} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
      </Svg>
      <Text style={{ fontFamily: F.semi, fontSize: 14, color: '#F2EFE8' }}>{label}</Text>
    </View>
  );
}

export default function Adhkar({ nav }) {
  const [prog, setProg] = useState({});
  const [rem, setRem] = useState(null);
  const refresh = useCallback(() => { loadProgress().then(setProg); loadReminders().then(setRem); }, []);
  useEffect(refresh, []);
  const now = currentSession();
  const main = now === 'night' ? 'evening' : now;
  const s = sessions[main];
  const st = prog[today()]?.[main] || {};
  const doneCount = st.done ? s.items.length : (st.idx || 0);
  const nextItem = s.items[Math.min(doneCount, s.items.length - 1)];
  const others = ['morning', 'evening', 'night'].filter((k) => k !== main);
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const warm = main === 'morning';
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <HeroGlow height={520} />
      <FadeIn style={{ paddingHorizontal: 20, paddingTop: 16 }}>
        <Text style={[T.h1, { color: '#FFFFFF' }]}>Adhkar</Text>
        <Text style={[T.muted, { marginTop: 4, color: 'rgba(255,255,255,0.88)' }]}>Daily remembrance · Shaykh Abdul Aziz At-Tarefe</Text>
      </FadeIn>
      <FadeIn delay={120}>
        <PressScale onPress={() => nav.push('AdhkarReader', { session: main })} scale={0.985} accessibilityRole="button">
          <LinearGradient colors={warm ? ['#5A4128', '#2A1F16', '#17130F'] : ['#2F3460', '#1B1D33', '#121322']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[st_.hero, { borderColor: warm ? '#4A3826' : '#353A66' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {warm ? <Sun /> : <Moon />}
                  <Text style={[T.eyebrow, { color: warm ? '#F3D9A4' : '#C9CCF2' }]}>Now · {warm ? 'Morning' : 'Evening'}</Text>
                </View>
                <Text style={{ fontFamily: F.semi, fontSize: 22, color: '#F2EFE8', marginTop: 10 }}>{s.title}</Text>
                <Text style={[T.muted, { color: warm ? '#D8C7AE' : '#B9BCE0', marginTop: 4 }]}>{s.when}</Text>
              </View>
              <Ring value={doneCount / s.items.length} label={st.done ? '✓' : `${doneCount}/${s.items.length}`} color={warm ? C.gold : '#8C90D6'} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, gap: 10 }}>
              <Text numberOfLines={1} style={[T.small, { flex: 1, color: warm ? '#D8C7AE' : '#B9BCE0' }]}>
                {st.done ? 'Completed today, alhamdulillah' : `Next: ${nextItem.title || nextItem.translit.split(',')[0]}`}
              </Text>
              <View style={[st_.cta, !warm && { backgroundColor: '#8C90D6' }]}>
                <Text style={{ fontFamily: F.semi, color: warm ? C.onGold : '#11132A', fontSize: 14 }}>{st.done ? 'Read again' : doneCount ? 'Continue' : 'Begin'}</Text>
              </View>
            </View>
          </LinearGradient>
        </PressScale>
      </FadeIn>
      {others.map((k, i) => {
        const o = sessions[k], done = prog[today()]?.[k]?.done;
        return (
          <FadeIn key={k} delay={200 + i * 70}>
            <PressScale onPress={() => nav.push('AdhkarReader', { session: k })} style={st_.row} accessibilityRole="button">
              <View style={[st_.badge, { backgroundColor: k === 'morning' ? '#3A2C1C' : k === 'evening' ? '#22253A' : '#1F2D29' }]}>
                {k === 'morning' ? <Sun /> : k === 'evening' ? <Moon /> : <Text style={{ fontFamily: F.arabic, color: '#BFE3D2', fontSize: 16 }}>آمَن</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.text }}>{o.title}</Text>
                <Text style={[T.small, { marginTop: 2 }]}>{o.when}{done ? ' · done today' : ''}</Text>
              </View>
              {done ? <Icon name="tick" size={20} color={C.ok} width={2.2} /> : <Icon name="chev" size={20} color={C.faint} />}
            </PressScale>
          </FadeIn>
        );
      })}
      <FadeIn delay={330}>
        <Text style={[T.h2, { paddingHorizontal: 20, marginTop: 24 }]}>After every prayer</Text>
        <PressScale onPress={() => nav.push('AdhkarReader', { session: 'salah' })} scale={0.985} accessibilityRole="button">
          <LinearGradient colors={['#1F3A33', '#152521', '#111815']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[st_.hero, { marginTop: 10, borderColor: '#2C4A42' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={[st_.badge, { backgroundColor: '#2C4A42' }]}><Icon name="beads" size={22} color="#BFE3D2" /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.semi, fontSize: 18, color: '#F2EFE8' }}>After Salah</Text>
                <Text style={[T.small, { color: '#A9CFC0', marginTop: 2 }]}>Istighfar · Tasbih 33/33/33 · Ayat al-Kursi · the Quls</Text>
              </View>
              <View style={[st_.cta, { backgroundColor: '#BFE3D2' }]}><Text style={{ fontFamily: F.semi, color: '#0F1F1A', fontSize: 14 }}>Begin</Text></View>
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
              {['Fajr', 'Dhuhr', "'Asr", 'Maghrib', "'Isha"].map((p) => {
                const n = prog[today()]?.salahCount || 0;
                const i = ['Fajr', 'Dhuhr', "'Asr", 'Maghrib', "'Isha"].indexOf(p);
                return <View key={p} style={[st_.pchip, i < n && { backgroundColor: '#BFE3D2', borderColor: '#BFE3D2' }]}><Text style={{ fontFamily: F.medium, fontSize: 11, color: i < n ? '#0F1F1A' : '#A9CFC0' }}>{p}</Text></View>;
              })}
            </View>
            <Text style={[T.small, { color: '#7FA597', marginTop: 8 }]}>{prog[today()]?.salahCount || 0} of 5 completed today</Text>
          </LinearGradient>
        </PressScale>
      </FadeIn>
      <FadeIn delay={380}>
        <View style={{ paddingHorizontal: 20, marginTop: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={T.h2}>This week</Text>
          <Text style={T.small}>{streak(prog)}-day streak</Text>
        </View>
        <View style={{ flexDirection: 'row', paddingHorizontal: 20, marginTop: 10, justifyContent: 'space-between' }}>
          {days.map((d) => {
            const p = prog[today(d)] || {};
            return (
              <View key={d.toISOString()} style={{ alignItems: 'center', gap: 6 }}>
                <Text style={T.small}>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}</Text>
                <View style={[st_.bar, { backgroundColor: p.morning?.done ? C.gold : C.line }]} />
                <View style={[st_.bar, { backgroundColor: p.evening?.done ? '#8C90D6' : C.line }]} />
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 16, paddingHorizontal: 20, marginTop: 8 }}>
          <Text style={T.small}><Text style={{ color: C.gold }}>▬</Text> Morning</Text>
          <Text style={T.small}><Text style={{ color: '#8C90D6' }}>▬</Text> Evening</Text>
        </View>
        <Pressable onPress={() => nav.push('AdhkarReminders')} style={st_.remind} accessibilityRole="button">
          <Icon name="bell" size={18} color={C.muted} />
          <Text style={[T.muted, { flex: 1 }]}>
            {rem ? (rem.morning.on || rem.evening.on ? `Reminders on · ${[rem.morning.on && fmtTime(rem.morning), rem.evening.on && fmtTime(rem.evening)].filter(Boolean).join(' and ')}` : 'Reminders are off') : ' '}
          </Text>
          <Text style={{ fontFamily: F.semi, color: C.gold, fontSize: 13 }}>Edit</Text>
        </Pressable>
        <Text style={[T.small, { paddingHorizontal: 20, marginTop: 14, lineHeight: 17 }]}>{source}{'\n'}{salahSource}</Text>
      </FadeIn>
    </ScrollView>
  );
}
const st_ = StyleSheet.create({
  hero: { marginHorizontal: 20, marginTop: 18, borderRadius: 24, padding: 18, borderWidth: 1 },
  cta: { height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: C.gold, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 20, marginTop: 12, borderRadius: 20, padding: 16, backgroundColor: C.status === 'light' ? 'rgba(20,21,30,0.72)' : 'rgba(255,255,255,0.94)', borderWidth: 1, borderColor: C.cardLine },
  badge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pchip: { flex: 1, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#2C4A42', alignItems: 'center', justifyContent: 'center' },
  bar: { width: 30, height: 10, borderRadius: 5 },
  remind: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, marginTop: 18, padding: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line },
});
