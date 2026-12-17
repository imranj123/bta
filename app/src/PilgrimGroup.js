import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, Platform, Vibration, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle, Rect, G, Text as SvgText, Line } from 'react-native-svg';
import { supabase } from './supabase';
import { C, F } from './theme';
import { T, Icon } from './ui';
import { usePosition, distance, bearing, KAABA } from './umrahTrack';
import { Image } from 'react-native';

// The painted map is drawn over the real OpenStreetMap plan: this is the area it covers.
export const MAP = { lat: 21.4225165, lng: 39.8262, span: 0.0062, img: require('../assets/haram-map.jpg') };
const onMap = (p) => { const f = mapXY(p); return f.x > 0.02 && f.x < 0.98 && f.y > 0.02 && f.y < 0.98; };
export function mapXY(p) { return { x: 0.5 + ((p.lng - MAP.lng) * Math.cos((MAP.lat * Math.PI) / 180)) / MAP.span, y: 0.5 + (MAP.lat - p.lat) / MAP.span }; }
const TEST_START = { lat: 21.42252, lng: 39.82648 }; // beside the Black Stone corner

// Group finder: live, private, temporary. Uses Supabase Realtime presence, so nothing is stored in a
// database: a member's position exists only while they are connected, and disappears when they leave.
const KEY = 'bta.umrah.group';
const COLORS = ['#E07A5F', '#81B29A', '#F2CC8F', '#3D85C6', '#B084CC', '#E8A0BF', '#6FC3C9', '#F4A261'];
const QUICK = ['Finished Tawaf', 'At the meeting point', "Going to Sa'i", 'Call me', 'Wait for me'];
const code6 = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
const ago = (t) => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`; };
const dir = (b) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(b / 45) % 8];

const fresh = (m) => Date.now() - (m.t || 0) < 70000;

export function useGroup(user, step) {
  const [g, setG] = useState(null);            // { code, name, color, share, meet, joinedAt }
  const [members, setMembers] = useState({});
  const [feed, setFeed] = useState([]);
  const [alert, setAlert] = useState(null);
  const ch = useRef(null);
  const [live, setLive] = useState(0);
  const [conn, setConn] = useState('connecting');
  const [retry, setRetry] = useState(0);
  const { pos: real } = usePosition(!!g?.share);
  // Test mode: move my real walking onto the Haram, so the map can be tried anywhere.
  useEffect(() => { if (g?.test && real && !g.anchor) save({ ...g, anchor: { lat: real.lat, lng: real.lng } }); }, [g?.test, !!real]);
  const pos = g?.test && real && g.anchor ? { ...real, lat: TEST_START.lat + (real.lat - g.anchor.lat), lng: TEST_START.lng + (real.lng - g.anchor.lng) } : real;
  const me = g?.me || user?.id || 'guest';

  useEffect(() => { AsyncStorage.getItem(KEY).then((v) => { const o = JSON.parse(v || 'null'); if (o && Date.now() - o.joinedAt < 24 * 3600e3) setG(o); else AsyncStorage.removeItem(KEY); }).catch(() => {}); }, []);
  const save = (o) => { setG(o); if (o) AsyncStorage.setItem(KEY, JSON.stringify(o)).catch(() => {}); else AsyncStorage.removeItem(KEY).catch(() => {}); };

  useEffect(() => {
    if (!g?.code) return;
    const c = supabase.channel(`umrah-${g.code}`, { config: { presence: { key: me } } });
    c.on('presence', { event: 'sync' }, () => {
      const st = c.presenceState();
      // Keep people we've seen even if their phone briefly drops off (screen locked, weak signal).
      setMembers((old) => {
        const m = { ...old };
        Object.entries(st).forEach(([k, arr]) => { const v = arr[arr.length - 1]; m[v.id || k] = v; });
        return m;
      });
    });
    c.on('broadcast', { event: 'msg' }, ({ payload }) => {
      setFeed((f) => [payload, ...f].slice(0, 30));
      if (payload.lost && payload.from !== me) { setAlert(payload); try { Vibration.vibrate([0, 400, 200, 400]); } catch {} }
      if (payload.meet) save({ ...g, meet: payload.meet });
    });
    let dead = false;
    c.subscribe((status) => {
      if (dead) return;
      setConn(status);
      if (status === 'SUBSCRIBED') { ch.current = c; setLive(Date.now()); }
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') { ch.current = null; setTimeout(() => setRetry((r) => r + 1), 4000); }
    });
    const wake = () => { if (document.visibilityState === 'visible') setLive(Date.now()); };
    if (Platform.OS === 'web') document.addEventListener('visibilitychange', wake);
    const beat = setInterval(() => setLive(Date.now()), 20000);
    return () => { dead = true; clearInterval(beat); if (Platform.OS === 'web') document.removeEventListener('visibilitychange', wake); supabase.removeChannel(c); ch.current = null; setMembers({}); };
  }, [g?.code, retry]);

  // Publish my state whenever it changes (throttled by GPS updates).
  useEffect(() => {
    if (!ch.current || !g) return;
    ch.current.track({ id: me, name: g.name, color: g.color, step, t: Date.now(), meet: g.meet || null,
      ...(g.share && pos ? { lat: pos.lat, lng: pos.lng, acc: Math.round(pos.acc) } : {}) }).catch(() => {});
  }, [live, g?.share, g?.meet, g?.name, step, pos?.t]);

  const send = (text, extra = {}) => ch.current?.send({ type: 'broadcast', event: 'msg', payload: { from: me, name: g?.name, text, t: Date.now(), ...extra, ...(pos ? { lat: pos.lat, lng: pos.lng } : {}) } });
  return {
    g, members, feed, alert, pos, me, conn, clearAlert: () => setAlert(null),
    create: (name) => save({ code: code6(), name: name || user?.user_metadata?.full_name || 'Me', color: COLORS[0], share: true, joinedAt: Date.now(), leader: true, me: Math.random().toString(36).slice(2, 10) }),
    join: (code, name) => save({ code: code.trim().toUpperCase(), name: name || user?.user_metadata?.full_name || 'Me', color: COLORS[Math.floor(Math.random() * COLORS.length)], share: true, joinedAt: Date.now(), me: Math.random().toString(36).slice(2, 10) }),
    leave: () => save(null),
    setShare: (v) => save({ ...g, share: v }),
    setTest: (v) => save({ ...g, test: v, anchor: null }),
    setMeet: (m) => { save({ ...g, meet: m }); send(`Meeting point: ${m}`, { meet: m }); },
    send, lost: () => send("I'm lost, please help", { lost: true }),
  };
}

const PLACES = require('./haram-places.json');
const short = (n) => { const m = n.match(/(\d+)/); return m ? `Gate ${m[1]}` : n.replace(/ Gate$/, ''); };
function HaramMap({ members, me, pos, meet, onPick }) {
  const [w, setW] = useState(0);
  const [z, setZ] = useState(1.6);
  const [follow, setFollow] = useState(true);
  const k = mapXY({ lat: 21.4225371, lng: 39.8261095 });
  const c = follow && pos && onMap(pos) ? mapXY(pos) : k;
  const X = (p) => { const f = mapXY(p); return { x: (f.x - c.x) * w * z + w / 2, y: (f.y - c.y) * w * z + w / 2 }; };
  const list = Object.values(members).filter((m) => m.id !== me && m.lat && onMap(m));
  const pin = (p, color, label, key, faded) => {
    const q = X(p);
    return (
      <View key={key} pointerEvents="none" style={{ position: 'absolute', left: q.x - 40, top: q.y - 34, width: 80, alignItems: 'center', opacity: faded ? 0.5 : 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: F.semi, fontSize: 11, color: '#fff', textShadowColor: '#000', textShadowRadius: 4 }}>{label}</Text>
        <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: color, borderWidth: 2.5, borderColor: '#fff', marginTop: 3 }} />
      </View>
    );
  };
  const place = (p, i) => {
    const q = X(p); if (q.x < -60 || q.y < -20 || q.x > w + 60 || q.y > w + 20) return null;
    const isWc = p.kind === 'wc', hill = p.kind === 'hill';
    if (isWc && z < 2) return null;
    const label = hill ? p.name : isWc ? (z >= 3 ? p.name : 'WC') : z >= 3 ? p.name : short(p.name);
    return (
      <Pressable key={i} onPress={() => onPick?.(p.name)} style={{ position: 'absolute', left: q.x - 60, top: q.y - 10, width: 120, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 8, backgroundColor: hill ? 'rgba(246,231,176,0.92)' : isWc ? 'rgba(63,191,138,0.9)' : 'rgba(10,10,15,0.75)', borderWidth: hill || isWc ? 0 : 1, borderColor: 'rgba(246,231,176,0.6)' }}>
          <Text numberOfLines={1} style={{ fontFamily: F.semi, fontSize: z >= 3 ? 10.5 : 9.5, color: hill ? '#14110B' : '#fff' }}>{isWc ? '🚻 ' : ''}{label}</Text>
        </View>
      </Pressable>
    );
  };
  const btn = (t, f, lbl) => <Pressable onPress={f} accessibilityLabel={lbl} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(10,10,15,0.7)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 20, fontFamily: F.semi }}>{t}</Text></Pressable>;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ width: '100%', aspectRatio: 0.9, borderRadius: 20, overflow: 'hidden', backgroundColor: '#0d1526' }}>
      {w > 0 && <Image source={MAP.img} style={{ position: 'absolute', width: w * z, height: w * z, left: w / 2 - c.x * w * z, top: w / 2 - c.y * w * z }} />}
      {w > 0 && PLACES.map(place)}
      {w > 0 && list.map((m) => pin(m, m.color, m.name, m.id, !fresh(m)))}
      {w > 0 && pos && onMap(pos) && pin(pos, '#7FA4FF', 'You', 'me')}
      {meet ? <View style={{ position: 'absolute', left: 10, top: 10, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.65)' }}><Text style={{ fontFamily: F.medium, fontSize: 11.5, color: '#fff' }}>📍 Meet: {meet}</Text></View> : null}
      <View style={{ position: 'absolute', right: 10, top: 10, gap: 8 }}>
        {btn('+', () => setZ((v) => Math.min(6, v * 1.5)), 'Zoom in')}
        {btn('−', () => setZ((v) => Math.max(1, v / 1.5)), 'Zoom out')}
        {btn(follow ? '◎' : '◉', () => setFollow((f) => !f), follow ? 'Centre on the Kaaba' : 'Centre on me')}
      </View>
      <Text style={{ position: 'absolute', left: 10, bottom: 8, fontSize: 9, color: 'rgba(255,255,255,0.7)' }}>Tap a gate or WC to make it the meeting point · © OpenStreetMap</Text>
    </View>
  );
}

function Radar({ members, me, pos }) {
  // Map around me: Kaaba and family members placed by distance and direction (up = north).
  const list = Object.values(members).filter((m) => m.id !== me && m.lat);
  const centre = pos || KAABA;
  const kaabaNear = !pos || distance(centre, KAABA) < 3000;
  const far = Math.max(60, ...list.map((m) => distance(centre, m)), kaabaNear && pos ? distance(centre, KAABA) : 0) * 1.15;
  const place = (p) => { const d = distance(centre, p), b = (bearing(centre, p) * Math.PI) / 180, r = (d / far) * 140; return { x: 160 + r * Math.sin(b), y: 160 - r * Math.cos(b) }; };
  const k = place(KAABA);
  return (
    <Svg width="100%" height={320} viewBox="0 0 320 320">
      <Circle cx={160} cy={160} r={140} fill="rgba(255,255,255,0.04)" stroke={C.line} />
      <Circle cx={160} cy={160} r={70} fill="none" stroke={C.line} strokeDasharray="3 4" />
      <SvgText x={160} y={14} fill={C.faint} fontSize={11} textAnchor="middle">N</SvgText>
      <SvgText x={300} y={164} fill={C.faint} fontSize={10} textAnchor="end">{far >= 1000 ? `${(far / 1000).toFixed(1)} km` : `${Math.round(far)} m`}</SvgText>
      {kaabaNear && <G transform={`rotate(45 ${k.x} ${k.y})`}><Rect x={k.x - 7} y={k.y - 7} width={14} height={14} fill="#111" stroke="#C9A86A" strokeWidth={1.5} /></G>}
      {list.map((m) => { const p = place(m); return (
        <G key={m.id}><Circle cx={p.x} cy={p.y} r={8} fill={m.color} opacity={fresh(m) ? 1 : 0.45} stroke="#fff" strokeWidth={2} />
          <SvgText x={p.x} y={p.y - 13} fill={C.text} fontSize={11} textAnchor="middle">{m.name}</SvgText></G>); })}
      {pos && <G><Circle cx={160} cy={160} r={Math.min(60, (pos.acc / far) * 140)} fill="rgba(127,164,255,0.15)" /><Circle cx={160} cy={160} r={7} fill="#7FA4FF" stroke="#fff" strokeWidth={2} /></G>}
    </Svg>
  );
}

export default function GroupScreen({ G, header, Card, Pill, user }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState(user?.user_metadata?.full_name || '');
  const [meet, setMeet] = useState('');
  const [msg, setMsg] = useState('');
  if (!G.g) {
    return (
      <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        {header('Group finder', 'Find your family in the Haram')}
        <Card><Text style={st.label}>Your name in the group</Text>
          <TextInput value={name} onChangeText={setName} placeholder="e.g. Imran" placeholderTextColor={C.faint} style={st.input} /></Card>
        <Card style={{ marginTop: 12 }}><Text style={st.cardTitle}>Start a new group</Text>
          <Text style={[T.muted, { marginTop: 4 }]}>You'll get a 6-letter code to share with your family.</Text>
          <Pill title="Create group" onPress={() => G.create(name.trim())} style={{ marginTop: 12 }} /></Card>
        <Card style={{ marginTop: 12 }}><Text style={st.cardTitle}>Join a group</Text>
          <TextInput value={code} onChangeText={setCode} placeholder="Code, e.g. K7Q4MZ" autoCapitalize="characters" placeholderTextColor={C.faint} style={[st.input, { letterSpacing: 3 }]} maxLength={6} />
          <Pill title="Join" kind="ghost" onPress={() => code.trim().length === 6 && G.join(code, name.trim())} style={{ marginTop: 12 }} /></Card>
        <Text style={[T.muted, { fontSize: 12, marginTop: 16, lineHeight: 18 }]}>Only people with your code can see you. Your location is shared only while the app is open and sharing is on, it's never saved, and the group ends after 24 hours.</Text>
      </ScrollView>
    );
  }
  const others = Object.values(G.members).filter((m) => m.id !== G.me);
  return (
    <ScrollView contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
      {header('Your group', `Code ${G.g.code} · ${Object.values(G.members).filter(fresh).length || 1} online`)}
      {G.alert && (
        <Pressable onPress={G.clearAlert}><Card style={{ borderColor: '#E5484D', backgroundColor: 'rgba(229,72,77,0.15)', marginBottom: 12 }}>
          <Text style={st.cardTitle}>{G.alert.name} is lost</Text>
          <Text style={[T.muted, { marginTop: 4 }]}>{G.alert.lat && G.pos ? `About ${Math.round(distance(G.pos, G.alert))} m to the ${dir(bearing(G.pos, G.alert))} of you.` : 'Their position is on the map.'} Tap to dismiss.</Text>
        </Card></Pressable>
      )}
      {(() => { const inHaram = (G.pos && onMap(G.pos)) || others.some((m) => m.lat && onMap(m)); const meet = G.g.meet || Object.values(G.members).find((m) => m.meet)?.meet;
        return inHaram ? <HaramMap members={G.members} me={G.me} pos={G.g.share ? G.pos : null} meet={meet} onPick={(n) => G.setMeet(n)} />
          : <Card style={{ padding: 8 }}><Radar members={G.members} me={G.me} pos={G.g.share ? G.pos : null} /><Text style={[T.muted, { fontSize: 12, textAlign: 'center', marginBottom: 6 }]}>The Haram map appears when you're in Makkah, or turn on Test below.</Text></Card>; })()}
      <Pressable onPress={() => G.setTest(!G.g.test)} style={[st.chip, { marginTop: 10, alignSelf: 'flex-start', flexDirection: 'row', gap: 8, alignItems: 'center' }, G.g.test && { backgroundColor: C.gold }]} accessibilityRole="switch" accessibilityState={{ checked: !!G.g.test }}>
        <Text style={[st.chipTxt, G.g.test && { color: C.onGold }]}>{G.g.test ? '✓ Test: you are placed at the Haram' : 'Test: place me at the Haram'}</Text>
      </Pressable>
      <Card style={{ marginTop: 12 }}>
        <Text style={st.label}>Meeting point</Text>
        <Text style={st.cardTitle}>{G.g.meet || Object.values(G.members).find((m) => m.meet)?.meet || 'Not set yet'}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <TextInput value={meet} onChangeText={setMeet} placeholder="e.g. King Fahd Gate 79, outside" placeholderTextColor={C.faint} style={[st.input, { flex: 1, minHeight: 0 }]} />
          <Pressable onPress={() => { if (meet.trim()) { G.setMeet(meet.trim()); setMeet(''); } }} style={st.smallBtn}><Text style={st.smallTxt}>Set</Text></Pressable>
        </View>
      </Card>
      <Text style={[T.eyebrow, { marginTop: 16 }]}>Family</Text>
      <Text style={[T.muted, { fontSize: 12, marginTop: 4, color: G.conn === 'SUBSCRIBED' ? '#3FBF8A' : '#E9B949' }]}>{G.conn === 'SUBSCRIBED' ? '● Connected to the group' : G.conn === 'connecting' ? '● Connecting…' : '● Connection lost, retrying…'} · {Object.keys(G.members).length} phone{Object.keys(G.members).length === 1 ? '' : 's'} seen</Text>
      {others.length === 0 && <Text style={[T.muted, { marginTop: 6 }]}>No one else has joined code {G.g.code} yet. Check the other phone shows the same code.</Text>}
      {others.map((m) => (
        <Card key={m.id} style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: m.color }} />
          <View style={{ flex: 1 }}><Text style={st.cardTitle}>{m.name}</Text>
            <Text style={[T.muted, { fontSize: 12.5 }]}>{!fresh(m) ? `Offline · last seen ${ago(m.t)}` : `${m.step || 'In the Haram'} · online`}{m.lat && G.pos ? ` · ${Math.round(distance(G.pos, m))} m ${dir(bearing(G.pos, m))}` : m.lat ? '' : ' · location off'}</Text></View>
        </Card>
      ))}
      <Text style={[T.eyebrow, { marginTop: 16 }]}>Quick messages</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {QUICK.map((q) => <Pressable key={q} onPress={() => G.send(q)} style={st.chip}><Text style={st.chipTxt}>{q}</Text></Pressable>)}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <TextInput value={msg} onChangeText={setMsg} placeholder="Write a message" placeholderTextColor={C.faint} style={[st.input, { flex: 1, minHeight: 0 }]} />
        <Pressable onPress={() => { if (msg.trim()) { G.send(msg.trim()); setMsg(''); } }} style={st.smallBtn}><Text style={st.smallTxt}>Send</Text></Pressable>
      </View>
      {G.feed.slice(0, 8).map((f, i) => <Text key={i} style={[T.muted, { fontSize: 13, marginTop: 6 }]}><Text style={{ color: C.text, fontFamily: F.semi }}>{f.from === G.me ? 'You' : f.name}</Text> · {f.text} · {ago(f.t)}</Text>)}
      <Pressable onPress={G.lost} style={st.lost}><Text style={{ fontFamily: F.semi, color: '#fff', fontSize: 16 }}>I'm lost</Text></Pressable>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        <Pressable onPress={() => G.setShare(!G.g.share)} style={[st.chip, { flex: 1, alignItems: 'center', paddingVertical: 12 }]}><Text style={st.chipTxt}>{G.g.share ? 'Pause my location' : 'Share my location'}</Text></Pressable>
        <Pressable onPress={G.leave} style={[st.chip, { flex: 1, alignItems: 'center', paddingVertical: 12 }]}><Text style={st.chipTxt}>Leave group</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 20, paddingTop: 12, paddingBottom: 140 },
  label: { fontFamily: F.semi, fontSize: 11.5, letterSpacing: 0.8, color: C.muted, textTransform: 'uppercase', marginBottom: 6 },
  cardTitle: { fontFamily: F.semi, fontSize: 16, color: C.text },
  input: { fontFamily: F.body, fontSize: 15, color: C.text, minHeight: 44, borderRadius: 14, backgroundColor: C.surface2, paddingHorizontal: 12, marginTop: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 99, backgroundColor: C.surface2 },
  chipTxt: { fontFamily: F.medium, fontSize: 13, color: C.text },
  smallBtn: { height: 44, marginTop: 8, paddingHorizontal: 16, borderRadius: 14, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  smallTxt: { fontFamily: F.semi, color: C.onGold },
  lost: { height: 54, borderRadius: 27, backgroundColor: '#E5484D', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
});
