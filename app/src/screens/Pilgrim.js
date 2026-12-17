import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, Pressable, TextInput, StyleSheet, Platform, Vibration, useWindowDimensions } from 'react-native';
import { setImmersive } from '../immersive';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle, Rect, G, Line } from 'react-native-svg';
import { C, F } from '../theme';
import { T, Icon, Button } from '../ui';
import { FadeIn } from '../motion';
import { usePosition, useTawafSweep, distance, KAABA, SAFA, MARWA } from '../umrahTrack';
import GroupScreen, { useGroup, MAP, mapXY } from '../PilgrimGroup';
import { Image } from 'react-native';

// Pilgrim's Guide (Umrah). Locked to early-access emails until release.
export const EARLY_ACCESS = ['imranjiffry96@gmail.com', 'hello.saraanam@gmail.com'];
export const hasAccess = (user) => !!user?.email && EARLY_ACCESS.includes(user.email.trim().toLowerCase());

const KEY = 'bta.umrah';
const AUDIO = (g) => `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`;
const RABBANA_AUDIO = AUDIO(208); // 2:201
const IDEAS = ['Parents', 'Spouse & children', 'People who asked me to pray', 'Forgiveness', 'Health', 'Rizq & work', 'Those who passed away', 'The ummah'];
const FOCUS = ['Praise and thanks for reaching His House', 'Forgiveness for yourself', 'Parents, living or passed away', 'Spouse, children and family', 'People who asked you to pray for them', 'Health, rizq and work', 'The ummah, the sick, and a good ending'];
const CHECKS = ['Ihram worn (men: two white sheets)', 'Intention made before the miqat', 'Talbiyah: Labbayk Allahumma labbayk', 'Wudu done', 'My du\'a list ready'];
const vib = (ms = 120) => { try { Vibration.vibrate(ms); } catch {} };

function useAudio() {
  const a = useRef(null);
  useEffect(() => () => a.current?.pause?.(), []);
  return {
    play: (url, loop) => { if (Platform.OS !== 'web') return; a.current?.pause?.(); a.current = new window.Audio(url); a.current.loop = !!loop; a.current.play().catch(() => {}); },
    stop: () => a.current?.pause?.(),
  };
}

function Card({ children, style }) { return <View style={[st.card, style]}>{children}</View>; }
function Pill({ title, onPress, kind = 'primary', style }) {
  return (
    <Pressable onPress={onPress} style={[st.pill, kind === 'ghost' && st.pillGhost, style]} accessibilityRole="button">
      <Text style={[st.pillText, kind === 'ghost' && { color: C.text }]}>{title}</Text>
    </Pressable>
  );
}
const Ar = ({ children, size = 24 }) => <Text style={{ fontFamily: F.arabic, fontSize: size, lineHeight: size * 1.75, color: C.text, textAlign: 'right', writingDirection: 'rtl' }}>{children}</Text>;
const Eyebrow = ({ children }) => <Text style={st.eyebrow}>{children}</Text>;

/* ---------- Locked page ---------- */
function Locked({ nav, user }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 16, paddingBottom: 120 }}>
      <FadeIn>
        <View style={st.lockBadge}><Icon name="lock" size={26} color={C.onGold} /></View>
        <Text style={[T.eyebrow, { marginTop: 18 }]}>Coming soon</Text>
        <Text style={[T.h1, { marginTop: 4 }]}>Pilgrim's Guide</Text>
        <Text style={[T.muted, { marginTop: 8, lineHeight: 22 }]}>Your Umrah, step by step. It counts your rounds, tells you what to say at each point, keeps your own du'as ready for every round, and helps your family find each other in the Haram.</Text>
        {[['Tawaf, round by round', 'A round counter, reminders at the Black Stone and the Yemeni Corner, and Rabbana atina played on loop.'],
          ["My du'a list", 'Write your du\'as before you go. The app shows them in each round so you don\'t forget anyone.'],
          ["Prayer, Zamzam and Sa'i", 'What to recite at Maqam Ibrahim, Safa and Marwa, with a lap counter.'],
          ['Group finder', 'See your family in the Haram, agree a meeting point, and send an "I\'m lost" alert.']].map(([t, d]) => (
          <Card key={t} style={{ marginTop: 12 }}><Text style={st.cardTitle}>{t}</Text><Text style={[T.muted, { marginTop: 4, lineHeight: 20 }]}>{d}</Text></Card>
        ))}
        <Card style={{ marginTop: 18, borderColor: C.gold }}>
          <Text style={st.cardTitle}>Early access by email only</Text>
          <Text style={[T.muted, { marginTop: 6, lineHeight: 20 }]}>
            {user?.email ? `${user.email} isn't on the early-access list yet. It will open for everyone when it's released, in sha Allah.` : 'If your email has early access, sign in to open the guide.'}
          </Text>
          {!user?.email && <Button title="Sign in" onPress={() => nav.push('Account', { reason: 'pilgrim' })} style={{ marginTop: 14 }} />}
        </Card>
      </FadeIn>
    </ScrollView>
  );
}

/* ---------- Tawaf map (zoomed painted map + progress ring) ---------- */
const KAABA_MAP = { lat: 21.4225371, lng: 39.8261095 };
function TawafMap({ round, phase, frac, pos, centre }) {
  const S = 300, Z = 4.2, k = mapXY(KAABA_MAP);
  const r = 112, len = 2 * Math.PI * r;
  const part = frac != null ? Math.min(1, frac) : phase === 'dua' ? 0.4 : phase === 'rabbana' ? 0.74 : 1;
  // In practice mode your walk around the chosen centre is shown around the Kaaba.
  const me = pos ? (centre && centre !== KAABA ? { lat: KAABA_MAP.lat + (pos.lat - centre.lat), lng: KAABA_MAP.lng + (pos.lng - centre.lng) } : pos) : null;
  const m = me ? mapXY(me) : null;
  const mx = m ? S / 2 + (m.x - k.x) * S * Z : 0, my = m ? S / 2 + (m.y - k.y) * S * Z : 0;
  const inside = m && mx > 8 && mx < S - 8 && my > 8 && my < S - 8;
  return (
    <View style={{ alignItems: 'center', marginTop: 4 }}>
      <View style={{ width: S, height: S, borderRadius: S / 2, overflow: 'hidden', backgroundColor: '#0d1526' }}>
        <Image source={MAP.img} style={{ position: 'absolute', width: S * Z, height: S * Z, left: S / 2 - k.x * S * Z, top: S / 2 - k.y * S * Z }} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,10,15,0.25)' }]} />
        <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={StyleSheet.absoluteFill}>
          <Circle cx={S / 2} cy={S / 2} r={r} stroke="rgba(10,10,15,0.55)" strokeWidth={12} fill="none" />
          <Circle cx={S / 2} cy={S / 2} r={r} stroke={C.gold} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${len * part} ${len}`} transform={`translate(0,${S}) scale(1,-1)`} />
          <Circle cx={S / 2 + r} cy={S / 2} r={8} fill="#3FBF8A" stroke="#fff" strokeWidth={2} />
          <Circle cx={S / 2} cy={S / 2 + r} r={7} fill="#7FA4FF" stroke="#fff" strokeWidth={2} />
          {inside && <><Circle cx={mx} cy={my} r={14} fill="rgba(127,164,255,0.3)" /><Circle cx={mx} cy={my} r={7} fill="#fff" stroke="#7FA4FF" strokeWidth={3} /></>}
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', gap: 14, marginTop: 8 }}>
        <Text style={st.legend}><Text style={{ color: '#3FBF8A' }}>●</Text> Black Stone</Text>
        <Text style={st.legend}><Text style={{ color: '#7FA4FF' }}>●</Text> Yemeni Corner</Text>
        {inside && <Text style={st.legend}><Text style={{ color: '#fff' }}>●</Text> You</Text>}
      </View>
      <Text style={st.big}>{round}<Text style={{ fontSize: 20, color: C.muted }}> / 7</Text></Text>
    </View>
  );
}

/* ---------- Tawaf: full-screen map with a du'a sheet ---------- */
function TawafView({ s, set, sweep, pos, gpsErr, centre, G, cards, buttons }) {
  const { width: W, height: H } = useWindowDimensions();
  const [open, setOpen] = useState(false);       // du'a sheet pulled up
  const [settings, setSettings] = useState(false);
  useEffect(() => { setImmersive(true); return () => setImmersive(false); }, []);
  const mapH = H * 0.58, Z = 5.2, box = Math.max(W, mapH), k = mapXY(KAABA_MAP);
  const cx = W / 2, cy = 150 + Math.min(W, mapH) * 0.31, r = Math.min(W, mapH) * 0.31, len = 2 * Math.PI * r;
  const frac = s.auto && s.phase !== 'stone' ? sweep.swept / 360 : null;
  const part = frac != null ? Math.min(1, frac) : s.phase === 'dua' ? 0.4 : s.phase === 'rabbana' ? 0.74 : 1;
  const me = s.auto && pos ? (centre && centre !== KAABA ? { lat: KAABA_MAP.lat + (pos.lat - centre.lat), lng: KAABA_MAP.lng + (pos.lng - centre.lng) } : pos) : null;
  const m = me ? mapXY(me) : null;
  const scale = r / 0.07; // puts the ring on the painted Mataf
  const mx = m ? cx + (m.x - k.x) * scale : 0, my = m ? cy + (m.y - k.y) * scale : 0;
  const acc = pos ? Math.round(pos.acc) : null;
  const chip = !s.auto ? 'Auto off' : gpsErr ? 'GPS…' : acc == null ? 'GPS…' : `GPS ±${acc} m`;
  const chipColor = !s.auto ? C.muted : acc != null && acc <= 15 ? '#3FBF8A' : acc != null && acc <= 35 ? '#E9B949' : '#E5484D';
  const sheetH = open ? H * 0.78 : H * 0.42;
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundColor: '#0A0A0F' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H * 0.66, overflow: 'hidden' }}>
        <Image source={MAP.img} style={{ position: 'absolute', width: scale, height: scale, left: cx - k.x * scale, top: cy - k.y * scale }} />
        <Svg width={W} height={H * 0.66} style={StyleSheet.absoluteFill}>
          <Circle cx={cx} cy={cy} r={r} stroke="rgba(10,10,15,0.55)" strokeWidth={12} fill="none" />
          <Circle cx={cx} cy={cy} r={r} stroke={C.gold} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={`${len * part} ${len}`} transform={`translate(0,${2 * cy}) scale(1,-1)`} />
          <Circle cx={cx + r} cy={cy} r={8} fill="#3FBF8A" stroke="#fff" strokeWidth={2} />
          <Circle cx={cx} cy={cy + r} r={7} fill="#7FA4FF" stroke="#fff" strokeWidth={2} />
          {m && <><Circle cx={mx} cy={my} r={15} fill="rgba(255,255,255,0.28)" /><Circle cx={mx} cy={my} r={7} fill="#fff" stroke="#7FA4FF" strokeWidth={3} /></>}
        </Svg>
      </View>
      <View style={st.tTop}>
        <Pressable onPress={() => set({ step: 'home' })} style={st.tBtn} accessibilityLabel="Back"><Icon name="back" size={20} /></Pressable>
        <View style={{ flex: 1 }}><Text style={st.sub}>Kaaba on your left</Text><Text style={st.title}>Tawaf</Text></View>
        {G.g && <Pressable onPress={() => set({ step: 'group' })} style={st.tBtn} accessibilityLabel="Group"><Icon name="user" size={18} /></Pressable>}
        <Pressable onPress={() => setSettings(true)} style={st.tChip} accessibilityLabel="Auto settings"><Text style={{ fontFamily: F.semi, fontSize: 12, color: chipColor }}>● {s.auto ? 'Auto' : 'Manual'} · {chip}</Text></Pressable>
      </View>
      <View style={[st.tRound, { top: 92 }]}><Text style={{ fontFamily: F.display, fontSize: 22, color: '#fff' }}>Round {s.round}<Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)' }}> of 7</Text></Text></View>
      <View style={[st.sheet, { height: sheetH }]}>
        <Pressable onPress={() => setOpen((o) => !o)} style={{ alignItems: 'center', paddingBottom: 8 }} accessibilityLabel={open ? 'Show the map' : 'Show more'}><View style={st.handle} /></Pressable>
        <Text style={[st.phase, { textAlign: 'left', marginTop: 0 }]}>{s.phase === 'dua' ? "Black Stone → Yemeni Corner · your du'as" : s.phase === 'rabbana' ? 'Yemeni Corner → Black Stone' : 'At the Black Stone line'}{s.round <= 3 && s.phase !== 'stone' ? ' · men: raml' : ''}</Text>
        <ScrollView style={{ flex: 1, marginTop: 8 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>{cards}</ScrollView>
        <View style={{ paddingTop: 8 }}>{buttons}</View>
      </View>
      {settings && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSettings(false)} accessibilityLabel="Close" />
          <View style={{ padding: 16, paddingBottom: 34 }}><AutoPanel s={s} set={set} pos={pos} err={gpsErr} centre={centre} kind="tawaf" onReset={() => sweep.reset(0)} />
            <Pill title="Done" kind="ghost" onPress={() => setSettings(false)} /></View>
        </View>
      )}
    </View>
  );
}
function SaiView({ s, set, pos, gpsErr, G, toTarget, toward, cards, buttons }) {
  const { width: W, height: H } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  useEffect(() => { setImmersive(true); return () => setImmersive(false); }, []);
  const topH = H * 0.5;
  const A = mapXY(SAFA), B = mapXY(MARWA);
  const mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  const cx = W * 0.68, cy = 70 + (topH - 70) / 2;
  const scale = Math.max((topH - 150) / Math.abs(A.y - B.y), cx / mid.x, (W - cx) / (1 - mid.x)); // fill the width
  const P = (f) => ({ x: cx + (f.x - mid.x) * scale, y: cy + (f.y - mid.y) * scale });
  const pa = P(A), pb = P(B);
  // Where you are along the Mas'a (practice points are mapped onto the real Safa and Marwa).
  let t = null;
  if (s.auto && pos) {
    const sa = s.practice?.safa || SAFA, ma = s.practice?.marwa || MARWA;
    const d1 = distance(pos, sa), d2 = distance(pos, ma); t = Math.max(0, Math.min(1, d1 / (d1 + d2 || 1)));
  }
  const me = t != null ? { x: pa.x + (pb.x - pa.x) * t, y: pa.y + (pb.y - pa.y) * t } : null;
  const acc = pos ? Math.round(pos.acc) : null;
  const chip = !s.auto ? 'Auto off' : gpsErr ? 'GPS…' : acc == null ? 'GPS…' : `GPS ±${acc} m`;
  const chipColor = !s.auto ? C.muted : acc != null && acc <= 15 ? '#3FBF8A' : acc != null && acc <= 35 ? '#E9B949' : '#E5484D';
  const sheetH = open ? H * 0.8 : H * 0.5 + 24;
  const goingUp = toward === 'Marwa';
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundColor: '#0A0A0F' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: topH + 30, overflow: 'hidden' }}>
        <Image source={MAP.img} style={{ position: 'absolute', width: scale, height: scale, left: cx - mid.x * scale, top: cy - mid.y * scale }} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,10,15,0.3)' }]} />
        <Svg width={W} height={topH + 30} style={StyleSheet.absoluteFill}>
          <Line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="rgba(10,10,15,0.6)" strokeWidth={14} strokeLinecap="round" />
          <Line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={C.gold} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 10" />
          <Circle cx={pa.x} cy={pa.y} r={9} fill={C.gold} stroke="#fff" strokeWidth={2} />
          <Circle cx={pb.x} cy={pb.y} r={9} fill={C.gold} stroke="#fff" strokeWidth={2} />
          {me && <><Circle cx={me.x} cy={me.y} r={15} fill="rgba(255,255,255,0.28)" /><Circle cx={me.x} cy={me.y} r={7} fill="#fff" stroke="#7FA4FF" strokeWidth={3} /></>}
        </Svg>
        <Text style={[st.hillTag, { left: pb.x + 16, top: pb.y - 10 }]}>Marwa</Text>
        <Text style={[st.hillTag, { left: pa.x + 16, top: pa.y - 10 }]}>Safa</Text>
        <View style={{ position: 'absolute', left: 20, top: cy - 50, alignItems: 'center', backgroundColor: 'rgba(10,10,15,0.6)', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12 }}>
          <Text style={{ fontSize: 28, color: '#fff' }}>{goingUp ? '↑' : '↓'}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 12, color: '#fff' }}>to {toward}</Text>
          {s.auto && toTarget != null && <Text style={{ fontFamily: F.body, fontSize: 11, color: 'rgba(255,255,255,0.8)' }}>{toTarget >= 1000 ? `${Math.round(toTarget / 1000)} km` : `${Math.round(toTarget)} m`}</Text>}
        </View>
      </View>
      <View style={st.tTop}>
        <Pressable onPress={() => set({ step: 'home' })} style={st.tBtn} accessibilityLabel="Back"><Icon name="back" size={20} /></Pressable>
        <View style={{ flex: 1 }}><Text style={st.sub}>Lap {s.lap} of 7</Text><Text style={st.title}>Sa'i</Text></View>
        {G.g && <Pressable onPress={() => set({ step: 'group' })} style={st.tBtn} accessibilityLabel="Group"><Icon name="user" size={18} /></Pressable>}
        <Pressable onPress={() => setSettings(true)} style={st.tChip} accessibilityLabel="Auto settings"><Text style={{ fontFamily: F.semi, fontSize: 12, color: chipColor }}>● {s.auto ? 'Auto' : 'Manual'} · {chip}</Text></Pressable>
      </View>
      <View style={[st.sheet, { height: sheetH }]}>
        <Pressable onPress={() => setOpen((o) => !o)} style={{ alignItems: 'center', paddingBottom: 8 }} accessibilityLabel={open ? 'Show the map' : 'Show more'}><View style={st.handle} /></Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: F.display, fontSize: 22, color: C.text }}>Walk to {toward}</Text>
          <View style={{ flexDirection: 'row', gap: 5 }}>{[1, 2, 3, 4, 5, 6, 7].map((n) => <View key={n} style={{ width: n === s.lap ? 18 : 8, height: 8, borderRadius: 4, backgroundColor: n <= s.lap ? C.gold : C.surface2 }} />)}</View>
        </View>
        <Text style={[T.muted, { fontSize: 12.5, marginTop: 2 }]}>Between the green lights, men jog lightly; women walk.</Text>
        <ScrollView style={{ flex: 1, marginTop: 10 }} contentContainerStyle={{ paddingBottom: 12 }} showsVerticalScrollIndicator={false}>{cards}</ScrollView>
        <View style={{ paddingTop: 8 }}>{buttons}</View>
      </View>
      {settings && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSettings(false)} accessibilityLabel="Close" />
          <View style={{ padding: 16, paddingBottom: 34 }}><AutoPanel s={s} set={set} pos={pos} err={gpsErr} kind="sai" toTarget={toTarget} toward={toward} />
            <Pill title="Done" kind="ghost" onPress={() => setSettings(false)} /></View>
        </View>
      )}
    </View>
  );
}
function LinearGradientShade({ h }) {
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 120, backgroundColor: 'rgba(10,10,15,0.45)' }} />;
}

/* ---------- Tawaf ring ---------- */
function Ring({ round, phase, frac }) {
  const r = 96, len = 2 * Math.PI * r;
  const part = frac != null ? Math.min(1, frac) : phase === 'dua' ? 0.4 : phase === 'rabbana' ? 0.74 : 1;
  const done = Math.min(1, part);
  return (
    <View style={{ alignItems: 'center', marginTop: 6 }}>
      <Svg width={230} height={230} viewBox="0 0 230 230">
        <Circle cx={115} cy={115} r={r} stroke={C.track} strokeWidth={12} fill="none" />
        <Circle cx={115} cy={115} r={r} stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round"
          strokeDasharray={`${len * done} ${len}`} transform="translate(0,230) scale(1,-1)" />
        <G transform="rotate(45 115 115)"><Rect x={87} y={87} width={56} height={56} fill="#15130F" stroke="#C9A86A" strokeWidth={2} /></G>
        <Circle cx={211} cy={115} r={7} fill="#3FBF8A" />
        <Circle cx={115} cy={211} r={6} fill="#7FA4FF" />
      </Svg>
      <View style={{ position: 'absolute', top: 86, alignItems: 'center' }} pointerEvents="none" />
      <Text style={st.big}>{round}<Text style={{ fontSize: 20, color: C.muted }}> / 7</Text></Text>
    </View>
  );
}

/* ---------- Auto (GPS) panel ---------- */
function AutoPanel({ s, set, pos, err, centre, kind, onReset, toTarget, toward }) {
  const practice = s.practice || null;
  const acc = pos ? Math.round(pos.acc) : null;
  const quality = acc == null ? 'Waiting for GPS…' : acc <= 15 ? `GPS good (±${acc} m)` : acc <= 35 ? `GPS fair (±${acc} m)` : `GPS weak (±${acc} m)`;
  const qColor = acc == null ? C.faint : acc <= 15 ? '#3FBF8A' : acc <= 35 ? '#E9B949' : '#E5484D';
  return (
    <View style={[st.card, { marginTop: 4, marginBottom: 10, paddingVertical: 12 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}><Text style={{ fontFamily: F.semi, color: C.text, fontSize: 14.5 }}>Auto (beta)</Text>
          <Text style={{ fontFamily: F.body, color: s.auto ? qColor : C.muted, fontSize: 12.5 }}>{!s.auto ? 'Counts using GPS. Keep the app open.' : err || quality}</Text></View>
        <Pressable onPress={() => { set({ auto: !s.auto }); onReset?.(); }} style={[st.toggle, s.auto && { backgroundColor: C.gold }]} accessibilityRole="switch" accessibilityState={{ checked: !!s.auto }}>
          <View style={[st.knob, s.auto && { marginLeft: 20 }]} /></Pressable>
      </View>
      {s.auto && (
        <View style={{ marginTop: 10 }}>
          {kind === 'tawaf' && pos && <Text style={[T.muted, { fontSize: 12.5 }]}>{practice?.centre ? 'Practice mode' : 'Haram mode'} · {(() => { const d = distance(centre, pos); return d >= 1000 ? `${(d / 1000).toFixed(0)} km` : `${Math.round(d)} m`; })()} from the {practice?.centre ? 'centre you set' : 'Kaaba'}</Text>}
          {kind === 'sai' && toTarget != null && <Text style={[T.muted, { fontSize: 12.5 }]}>{practice?.safa ? 'Practice mode' : 'Haram mode'} · {toTarget >= 1000 ? `${(toTarget / 1000).toFixed(0)} km` : `${Math.round(toTarget)} m`} to {toward}</Text>}
          {kind === 'tawaf' && <Text style={[T.muted, { fontSize: 12, marginTop: 4 }]}>Turn Auto on while you stand on the Black Stone line, then walk with the Kaaba on your left.</Text>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {kind === 'tawaf' && <Pressable onPress={onReset} style={st.chip}><Text style={st.chipTxt}>I'm on the Black Stone line</Text></Pressable>}
            {kind === 'tawaf' && pos && <Pressable onPress={() => { set({ practice: { ...practice, centre: { lat: pos.lat, lng: pos.lng } } }); onReset?.(); }} style={st.chip}><Text style={st.chipTxt}>Practice: centre here</Text></Pressable>}
            {kind === 'sai' && pos && <Pressable onPress={() => set({ practice: { ...practice, safa: { lat: pos.lat, lng: pos.lng } } })} style={st.chip}><Text style={st.chipTxt}>Practice: Safa here</Text></Pressable>}
            {kind === 'sai' && pos && <Pressable onPress={() => set({ practice: { ...practice, marwa: { lat: pos.lat, lng: pos.lng } } })} style={st.chip}><Text style={st.chipTxt}>Practice: Marwa here</Text></Pressable>}
            {practice && <Pressable onPress={() => { set({ practice: null }); onReset?.(); }} style={st.chip}><Text style={st.chipTxt}>Use the real Haram</Text></Pressable>}
          </View>
        </View>
      )}
    </View>
  );
}

/* ---------- The guide ---------- */
export default function Pilgrim({ nav, user }) {
  if (!hasAccess(user)) return <Locked nav={nav} user={user} />;
  return <Guide user={user} />;
}

function Guide({ user }) {
  const [s, setS] = useState(null);
  const audio = useAudio();
  const stepLabel = !s ? '' : s.step === 'tawaf' ? `Tawaf · round ${s.round}` : s.step === 'sai' ? `Sa'i · lap ${s.lap}` : s.step === 'maqam' ? 'Praying at Maqam Ibrahim' : s.step === 'hair' ? 'Finished Umrah' : 'Getting ready';
  const G = useGroup(user, stepLabel);
  const tracking = !!s?.auto && (s.step === 'tawaf' || s.step === 'sai');
  const { pos, error: gpsErr } = usePosition(tracking);
  const centre = s?.practice?.centre || KAABA;
  const sweep = useTawafSweep(pos, centre, !!s?.auto && s?.step === 'tawaf' && s?.phase !== 'stone');
  const lastStone = useRef(0);
  // Auto Tawaf: Yemeni Corner at 270 degrees, Black Stone at 360.
  useEffect(() => {
    if (!s?.auto || s.step !== 'tawaf') return;
    if (s.phase === 'dua' && sweep.swept >= 265) { vib(); set({ phase: 'rabbana' }); }
    if (s.phase === 'rabbana' && sweep.swept >= 350) { vib(400); lastStone.current = Date.now(); sweep.reset(0); set({ phase: 'stone' }); }
  }, [sweep.swept]);
  useEffect(() => {
    if (!s?.auto || s.step !== 'tawaf' || s.phase !== 'stone') return;
    const id = setTimeout(() => { if (s.round >= 7) set({ step: 'maqam', phase: 'dua' }); else set({ round: s.round + 1, phase: 'dua' }); }, 9000);
    return () => clearTimeout(id);
  }, [s?.phase, s?.auto, s?.step]);
  // Auto Sa'i: arriving near the next hill counts the lap.
  const safa = s?.practice?.safa || SAFA, marwa = s?.practice?.marwa || MARWA;
  const target = s?.step === 'sai' ? (s.lap % 2 === 1 ? marwa : safa) : null;
  const toTarget = pos && target ? distance(pos, target) : null;
  const arrived = useRef(0);
  useEffect(() => {
    if (!s?.auto || s.step !== 'sai' || toTarget == null) return;
    if (toTarget < 20 + Math.min(pos.acc || 0, 25) && Date.now() - arrived.current > 30000) {
      arrived.current = Date.now(); vib(400);
      if (s.lap >= 7) set({ step: 'hair' }); else set({ lap: s.lap + 1 });
    }
  }, [pos?.t]);
  useEffect(() => { AsyncStorage.getItem(KEY).then((v) => setS({ step: 'home', checks: {}, duas: [], round: 1, phase: 'dua', lap: 1, atHill: false, ...(JSON.parse(v || '{}')) })).catch(() => setS({ step: 'home', checks: {}, duas: [], round: 1, phase: 'dua', lap: 1 })); }, []);
  const set = (patch) => setS((o) => { const n = { ...o, ...patch }; AsyncStorage.setItem(KEY, JSON.stringify(n)).catch(() => {}); return n; });
  useEffect(() => { if (s?.step === 'tawaf' && s.phase === 'rabbana') audio.play(RABBANA_AUDIO, true); else audio.stop(); }, [s?.step, s?.phase]);
  if (!s) return null;

  const duasFor = (round) => {
    const left = s.duas.filter((d) => !d.done);
    const pinned = left.filter((d) => d.round === round || d.round === 'every');
    const free = left.filter((d) => !d.round);
    const share = free.filter((_, i) => i % Math.max(1, 8 - round) === 0 || round === 7);
    return [...pinned, ...share];
  };
  const back = (step) => <Pressable onPress={() => set({ step })} style={st.back} accessibilityLabel="Back"><Icon name="back" size={20} /></Pressable>;
  const header = (title, sub, to = 'home') => (
    <View>
      {G.alert && s.step !== 'group' && <Pressable onPress={() => set({ step: 'group' })} style={st.alert}><Text style={{ fontFamily: F.semi, color: '#fff' }}>{G.alert.name} is lost · tap to see where</Text></Pressable>}
      <View style={st.header}>{back(to)}<View style={{ flex: 1 }}><Text style={st.sub}>{sub}</Text><Text style={st.title}>{title}</Text></View>
        {G.g && s.step !== 'group' && <Pressable onPress={() => set({ step: 'group' })} style={st.back} accessibilityLabel="Group"><Icon name="user" size={19} /></Pressable>}</View>
    </View>
  );

  /* Home */
  if (s.step === 'home') {
    const checked = CHECKS.filter((_, i) => s.checks[i]).length;
    const steps = [['tawaf', 'Tawaf', '7 rounds around the Kaaba'], ['maqam', 'Prayer & Zamzam', "2 rak'ahs behind Maqam Ibrahim"], ['sai', "Sa'i", '7 laps between Safa and Marwa'], ['hair', 'Hair', 'Shave or shorten to finish']];
    return (
      <ScrollView contentContainerStyle={st.page}>
        <Text style={[T.eyebrow]}>Early access</Text>
        <Text style={[T.h1, { marginTop: 4 }]}>Pilgrim's Guide</Text>
        <Text style={[T.muted, { marginTop: 6 }]}>Your Umrah, step by step.</Text>
        <Card style={{ marginTop: 16 }}>
          <Eyebrow>Before you go</Eyebrow>
          {CHECKS.map((c, i) => (
            <Pressable key={c} onPress={() => set({ checks: { ...s.checks, [i]: !s.checks[i] } })} style={st.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked: !!s.checks[i] }}>
              <View style={[st.box, s.checks[i] && { backgroundColor: C.gold, borderColor: C.gold }]}>{s.checks[i] && <Icon name="check" size={14} color={C.onGold} />}</View>
              <Text style={{ fontFamily: F.body, color: C.text, fontSize: 14.5, flex: 1 }}>{c}</Text>
            </Pressable>
          ))}
          <Text style={[T.muted, { marginTop: 6, fontSize: 12.5 }]}>{checked} of {CHECKS.length} done</Text>
        </Card>
        <Pressable onPress={() => set({ step: 'duas' })}><Card style={{ marginTop: 12 }}>
          <Eyebrow>My du'a list</Eyebrow><Text style={st.cardTitle}>{s.duas.length ? `${s.duas.length} du'as ready` : "Write your du'as before you go"}</Text>
          <Text style={[T.muted, { marginTop: 4 }]}>Shown to you in every round so you don't forget anyone ›</Text>
        </Card></Pressable>
        {steps.map(([k, t, d], i) => (
          <Pressable key={k} onPress={() => set({ step: k })}><Card style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={[st.num, i === 0 && { backgroundColor: C.gold }]}><Text style={{ fontFamily: F.semi, color: i === 0 ? C.onGold : C.text }}>{i + 1}</Text></View>
            <View style={{ flex: 1 }}><Text style={st.cardTitle}>{t}</Text><Text style={[T.muted, { fontSize: 13 }]}>{d}</Text></View>
            <Text style={{ fontSize: 22, color: C.faint }}>›</Text>
          </Card></Pressable>
        ))}
        <Pressable onPress={() => set({ step: 'group' })}><Card style={{ marginTop: 10 }}>
          <Eyebrow>Group finder</Eyebrow><Text style={st.cardTitle}>{G.g ? `Your group · code ${G.g.code}` : 'Find your family in the Haram'}</Text>
          <Text style={[T.muted, { marginTop: 4 }]}>{G.g ? `${Object.keys(G.members).length || 1} online · meeting point: ${G.g.meet || 'not set'}` : 'Create or join a private group ›'}</Text>
        </Card></Pressable>
        <Pill title={s.round > 1 || s.phase !== 'dua' ? `Continue Tawaf · round ${s.round}` : 'Start Tawaf'} onPress={() => set({ step: 'tawaf' })} style={{ marginTop: 18 }} />
        <Text style={[T.muted, { fontSize: 12, marginTop: 14, lineHeight: 18 }]}>A helper, not a ruling. If you're unsure how many rounds you've done, build on the lower number you are sure of. Please check any question with a scholar.</Text>
      </ScrollView>
    );
  }

  if (s.step === 'group') return <GroupScreen G={G} header={header} Card={Card} Pill={Pill} user={user} />;

  /* Du'a list */
  if (s.step === 'duas') return <DuaList s={s} set={set} header={header} />;

  /* Tawaf */
  if (s.step === 'tawaf') {
    const list = duasFor(s.round);
    const cur = list[0];
    const nextRound = () => { vib(250); if (s.round >= 7) set({ step: 'maqam', phase: 'dua' }); else set({ round: s.round + 1, phase: 'dua' }); };
    return <TawafView s={s} set={set} sweep={sweep} pos={pos} gpsErr={gpsErr} centre={centre} G={G}
      cards={(
        <View>
        {s.phase === 'dua' && (
          <View>
            <Eyebrow>Begin with praise</Eyebrow>
            <Ar size={21}>سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ</Ar>
            <Text style={[T.muted, { fontSize: 13 }]}>SubhanAllah, walhamdulillah, wa la ilaha illallah, wallahu akbar</Text>
            <Text style={[T.muted, { fontSize: 13, marginTop: 4 }]}>Then send salawat on the Prophet ﷺ.</Text>
            <View style={st.rule} />
            <Eyebrow>{cur ? `Your du'a · ${list.length} for this round` : `Suggested focus · round ${s.round}`}</Eyebrow>
            <Text style={st.duaText}>{cur ? cur.text : FOCUS[s.round - 1]}</Text>
            {cur ? (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Pill kind="ghost" title="✓ Done" style={st.smallPill} onPress={() => set({ duas: s.duas.map((d) => (d.id === cur.id && d.round !== 'every' ? { ...d, done: true } : d)) })} />
                {list.length > 1 && <Pill kind="ghost" title="Next ›" style={st.smallPill} onPress={() => set({ duas: [...s.duas.filter((d) => d.id !== cur.id), cur] })} />}
              </View>
            ) : <Text style={[T.muted, { fontSize: 12.5, marginTop: 6 }]}>There is no set du'a for each round. Ask Allah for anything, in any language.</Text>}
          </View>
        )}
        {s.phase === 'rabbana' && (
          <View>
            <Eyebrow>Between the Yemeni Corner and the Black Stone</Eyebrow>
            <Ar size={24}>رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ</Ar>
            <Text style={{ fontFamily: F.medium, color: C.text, fontSize: 14 }}>Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina 'adhaban-nar.</Text>
            <Text style={[T.muted, { fontSize: 13, marginTop: 6 }]}>Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire. (2:201)</Text>
            <Text style={[T.muted, { fontSize: 12, marginTop: 8 }]}>Playing on loop. Touch the Yemeni Corner with your right hand only if it's easy.</Text>
          </View>
        )}
        {s.phase === 'stone' && (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: F.semi, color: '#3FBF8A', fontSize: 12, letterSpacing: 1 }}>● AT THE BLACK STONE LINE</Text>
            <Text style={{ fontFamily: F.body, color: C.text, fontSize: 15, marginTop: 10, textAlign: 'center' }}>Face the Black Stone and raise your right hand</Text>
            <Text style={{ fontFamily: F.arabic, fontSize: 34, color: C.text, marginTop: 8 }}>بِسْمِ اللَّهِ، اللَّهُ أَكْبَرُ</Text>
            <Text style={[T.muted]}>Bismillah, Allahu Akbar</Text>
          </View>
        )}

        </View>
      )}
      buttons={(
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, alignItems: 'center' }}>
          <Pressable style={st.round} onPress={() => set({ round: Math.max(1, s.round - 1), phase: 'dua' })} accessibilityLabel="One round back"><Text style={st.roundTxt}>−1</Text></Pressable>
          <View style={{ flex: 1 }}>
            {s.phase === 'dua' && <Pill title="I'm at the Yemeni Corner" onPress={() => { vib(); set({ phase: 'rabbana' }); }} />}
            {s.phase === 'rabbana' && <Pill title="I'm at the Black Stone" onPress={() => { vib(250); set({ phase: 'stone' }); }} />}
            {s.phase === 'stone' && <Pill title={s.round >= 7 ? 'Tawaf complete' : `Start round ${s.round + 1}`} onPress={nextRound} />}
          </View>
          <Pressable style={st.round} onPress={() => set({ round: Math.min(7, s.round + 1), phase: 'dua' })} accessibilityLabel="One round forward"><Text style={st.roundTxt}>+1</Text></Pressable>
        </View>
      )} />;
  }


  /* Maqam & Zamzam */
  if (s.step === 'maqam') {
    const left = s.duas.filter((d) => !d.done).length;
    return (
      <ScrollView contentContainerStyle={st.page}>
        {header('Prayer & Zamzam', s.round >= 7 ? 'Tawaf complete · 7 of 7' : 'After Tawaf')}
        <Card><Eyebrow>Go to Maqam Ibrahim</Eyebrow><Ar size={22}>وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى</Ar>
          <Text style={[T.muted, { fontSize: 13 }]}>Wattakhidhu min maqami Ibrahima musalla (2:125)</Text><View style={st.rule} />
          <Text style={st.body}>Pray 2 rak'ahs behind the Maqam, or anywhere in the mosque if it's crowded.</Text>
          <Text style={[st.body, { marginTop: 6 }]}>1st rak'ah: al-Kafirun · 2nd rak'ah: al-Ikhlas</Text></Card>
        <Card style={{ marginTop: 12 }}><Eyebrow>Zamzam</Eyebrow><Text style={st.cardTitle}>Drink Zamzam and make du'a</Text>
          <Text style={[T.muted, { marginTop: 4 }]}>Zamzam is for whatever it is drunk for.{left ? ` ${left} du'a${left > 1 ? 's' : ''} from your list still waiting.` : ''}</Text></Card>
        <Card style={{ marginTop: 12 }}><Eyebrow>Men</Eyebrow><Text style={st.body}>Cover your right shoulder again now that Tawaf is finished.</Text></Card>
        <Pill title="I have prayed · go to Sa'i" onPress={() => set({ step: 'sai', lap: 1, atHill: false })} style={{ marginTop: 18 }} />
      </ScrollView>
    );
  }

  /* Sa'i */
  if (s.step === 'sai') {
    const toward = s.lap % 2 === 1 ? 'Marwa' : 'Safa';
    const first = s.lap === 1;
    const hill = first ? 'Safa' : s.lap % 2 === 1 ? 'Safa' : 'Marwa';  // the hill you are standing on now
    const arrive = () => { vib(250); if (s.lap >= 7) set({ step: 'hair' }); else set({ lap: s.lap + 1 }); };
    const left = s.duas.filter((d) => !d.done).length;
    return <SaiView s={s} set={set} pos={pos} gpsErr={gpsErr} G={G} toTarget={toTarget} toward={toward}
      cards={(
        <View>
          {first && (<View style={{ marginBottom: 12 }}><Eyebrow>Approaching Safa</Eyebrow>
            <Ar size={21}>إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ</Ar>
            <Text style={[T.muted, { fontSize: 13 }]}>Innas-safa wal-marwata min sha'a'irillah (2:158), then: Abda'u bima bada'a Allahu bihi.</Text><View style={st.rule} /></View>)}
          <Eyebrow>{`On ${hill}: face the Kaaba, raise your hands, say 3 times`}</Eyebrow>
          <Ar size={19}>لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الْأَحْزَابَ وَحْدَهُ</Ar>
          <Text style={[T.muted, { fontSize: 12.5 }]}>La ilaha illallahu wahdahu la sharika lah… with your own du'a between each time.</Text>
          {left > 0 && <><View style={st.rule} /><Eyebrow>While walking</Eyebrow><Text style={st.duaText}>{s.duas.find((d) => !d.done)?.text}</Text>
            <Text style={[T.muted, { fontSize: 12.5, marginTop: 4 }]}>{left} du'a{left > 1 ? 's' : ''} left on your list</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Pill kind="ghost" title="✓ Done" style={st.smallPill} onPress={() => { const c = s.duas.find((d) => !d.done); set({ duas: s.duas.map((d) => (d.id === c.id ? { ...d, done: true } : d)) }); }} />
              {left > 1 && <Pill kind="ghost" title="Next ›" style={st.smallPill} onPress={() => { const c = s.duas.find((d) => !d.done); set({ duas: [...s.duas.filter((d) => d.id !== c.id), c] }); }} />}
            </View></>}
        </View>
      )}
      buttons={(
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Pressable style={st.round} onPress={() => set({ lap: Math.max(1, s.lap - 1) })} accessibilityLabel="One lap back"><Text style={st.roundTxt}>−1</Text></Pressable>
          <View style={{ flex: 1 }}><Pill title={`I've reached ${toward}`} onPress={arrive} /></View>
          <Pressable style={st.round} onPress={() => set({ lap: Math.min(7, s.lap + 1) })} accessibilityLabel="One lap forward"><Text style={st.roundTxt}>+1</Text></Pressable>
        </View>
      )} />;
  }

  /* Hair & finish */
  return (
    <ScrollView contentContainerStyle={st.page}>
      {header('Finish your Umrah', "Sa'i complete · 7 of 7")}
      <Card><Eyebrow>Last step</Eyebrow><Text style={st.cardTitle}>Shave or shorten your hair</Text>
        <Text style={[T.muted, { marginTop: 6, lineHeight: 20 }]}>Men: shaving is better, or shorten from all over the head. Women: cut a fingertip's length from the end of the hair.</Text></Card>
      <Card style={{ marginTop: 12, alignItems: 'center' }}>
        <Text style={{ fontFamily: F.arabic, fontSize: 28, color: C.text }}>تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ</Text>
        <Text style={[T.muted]}>May Allah accept it from us and from you.</Text>
      </Card>
      <Pill title="Start a new Umrah" kind="ghost" style={{ marginTop: 18 }} onPress={() => set({ step: 'home', round: 1, phase: 'dua', lap: 1, atHill: false, checks: {}, duas: s.duas.map((d) => ({ ...d, done: false })) })} />
    </ScrollView>
  );
}

function DuaList({ s, set, header }) {
  const [text, setText] = useState('');
  const [round, setRound] = useState(null);
  const add = (t) => { const v = (t ?? text).trim(); if (!v) return; set({ duas: [...s.duas, { id: Date.now() + Math.random(), text: v, round, done: false }] }); setText(''); };
  const label = (r) => (r === 'every' ? 'Every round' : r ? `Round ${r}` : 'Any round');
  return (
    <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
      {header("My du'a list", 'Only on this phone · never shared')}
      <Card>
        <TextInput value={text} onChangeText={setText} placeholder="e.g. Ammi and Abba: health and Jannah" placeholderTextColor={C.faint} style={st.input} multiline onSubmitEditing={() => add()} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {[null, 'every', 1, 2, 3, 4, 5, 6, 7].map((r) => (
            <Pressable key={String(r)} onPress={() => setRound(r)} style={[st.chip, round === r && { backgroundColor: C.gold }]}><Text style={[st.chipTxt, round === r && { color: C.onGold }]}>{r === null ? 'Any' : r === 'every' ? 'Every round' : `R${r}`}</Text></Pressable>
          ))}
        </View>
        <Pill title="+ Add du'a" onPress={() => add()} style={{ marginTop: 12 }} />
      </Card>
      <Text style={[T.eyebrow, { marginTop: 18 }]}>Ideas</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {IDEAS.map((w) => <Pressable key={w} onPress={() => setText((t) => (t ? t + ' ' : '') + w + ': ')} style={st.chip}><Text style={st.chipTxt}>{w}</Text></Pressable>)}
      </View>
      <Text style={[T.eyebrow, { marginTop: 18 }]}>{s.duas.length} du'as</Text>
      {s.duas.map((d) => (
        <Card key={d.id} style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}><Text style={{ fontFamily: F.medium, color: C.text, fontSize: 14.5, textDecorationLine: d.done ? 'line-through' : 'none' }}>{d.text}</Text><Text style={[T.muted, { fontSize: 12 }]}>{label(d.round)}{d.done ? ' · done' : ''}</Text></View>
          <Pressable onPress={() => set({ duas: s.duas.filter((x) => x.id !== d.id) })} accessibilityLabel="Remove"><Icon name="close" size={18} color={C.faint} /></Pressable>
        </Card>
      ))}
      {!s.duas.length && <Text style={[T.muted, { marginTop: 8 }]}>Add the people and the needs you want to remember. In Tawaf, the app shows them to you round by round.</Text>}
    </ScrollView>
  );
}

const glass = Platform.OS === 'web' ? { backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)' } : null;
const st = StyleSheet.create({
  page: { padding: 20, paddingTop: 12, paddingBottom: 140 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  back: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.card, borderWidth: 1, borderColor: C.cardLine, alignItems: 'center', justifyContent: 'center' },
  sub: { fontFamily: F.body, fontSize: 12.5, color: C.muted },
  title: { fontFamily: F.semi, fontSize: 21, color: C.text },
  card: { borderRadius: 24, padding: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.cardLine, ...glass },
  cardTitle: { fontFamily: F.semi, fontSize: 16, color: C.text },
  eyebrow: { fontFamily: F.semi, fontSize: 11.5, letterSpacing: 0.8, color: C.muted, textTransform: 'uppercase', marginBottom: 6 },
  body: { fontFamily: F.body, fontSize: 14.5, color: C.text, lineHeight: 21 },
  rule: { height: 1, backgroundColor: C.line, marginVertical: 12 },
  pill: { height: 52, borderRadius: 26, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  pillGhost: { backgroundColor: C.card, borderWidth: 1, borderColor: C.cardLine },
  pillText: { fontFamily: F.semi, fontSize: 15, color: C.onGold },
  smallPill: { height: 38, borderRadius: 19, paddingHorizontal: 14 },
  round: { width: 58, height: 52, borderRadius: 26, backgroundColor: C.card, borderWidth: 1, borderColor: C.cardLine, alignItems: 'center', justifyContent: 'center' },
  roundTxt: { fontFamily: F.semi, fontSize: 17, color: C.text },
  tTop: { position: 'absolute', left: 16, right: 16, top: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  tBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(20,20,28,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', ...glass },
  tChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 99, backgroundColor: 'rgba(20,20,28,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', ...glass },
  tRound: { position: 'absolute', alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 18, borderRadius: 99, backgroundColor: 'rgba(20,20,28,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', ...glass },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 22, backgroundColor: 'rgba(20,20,28,0.9)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', ...glass },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  hillTag: { position: 'absolute', fontFamily: F.semi, fontSize: 12, color: '#14110B', backgroundColor: 'rgba(246,231,176,0.92)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  legend: { fontFamily: F.medium, fontSize: 12, color: C.muted },
  big: { fontFamily: F.display, fontSize: 46, color: C.text, marginTop: -8 },
  phase: { fontFamily: F.medium, fontSize: 13.5, color: C.gold, textAlign: 'center', marginTop: 4 },
  duaText: { fontFamily: F.semi, fontSize: 19, lineHeight: 25, color: C.text },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: C.faint, alignItems: 'center', justifyContent: 'center' },
  num: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  now: { fontFamily: F.display, fontSize: 28, color: C.text, textAlign: 'center', marginTop: 18 },
  input: { fontFamily: F.body, fontSize: 15, color: C.text, minHeight: 60, textAlignVertical: 'top' },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 99, backgroundColor: C.surface2 },
  chipTxt: { fontFamily: F.medium, fontSize: 12.5, color: C.text },
  alert: { backgroundColor: '#E5484D', borderRadius: 14, padding: 12, marginBottom: 10, alignItems: 'center' },
  toggle: { width: 46, height: 26, borderRadius: 13, backgroundColor: C.surface2, padding: 3 },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  lockBadge: { width: 64, height: 64, borderRadius: 20, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
