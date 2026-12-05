import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, Switch, ScrollView, StyleSheet } from 'react-native';
import { C, F } from '../theme';
import { T, IconButton, Icon } from '../ui';
import { loadReminders, saveReminders, fmtTime, supported } from '../reminders';

const ROWS = [
  ['morning', 'Morning Adhkar', 'After Fajr · before sunrise', '#3A2C1C'],
  ['evening', 'Evening Adhkar', "After 'Asr · before Maghrib", '#22253A'],
  ['night', 'Last two verses of Al-Baqarah', 'After sunset', '#1F2D29'],
];

export default function AdhkarReminders({ nav }) {
  const [r, setR] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { loadReminders().then(setR); }, []);
  if (!r) return null;
  const update = async (key, patch) => {
    const next = { ...r, [key]: { ...r[key], ...patch } };
    setR(next);
    const res = await saveReminders(next);
    setMsg(res.ok ? '' : 'Notifications are blocked. Allow them for Beyond the Ayah in your phone settings.');
  };
  const step = (key, mins) => {
    const t = r[key].hour * 60 + r[key].minute + mins;
    const m = ((t % 1440) + 1440) % 1440;
    update(key, { hour: Math.floor(m / 60), minute: m % 60 });
  };
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 10 }}>
        <IconButton name="back" label="Back" onPress={nav.back} style={{ borderWidth: 1, borderColor: C.line, backgroundColor: C.surface }} size={20} />
        <Text style={[T.h1, { fontSize: 24 }]}>Reminders</Text>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
        {ROWS.map(([key, title, sub, bg]) => (
          <View key={key} style={st.row}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={[st.badge, { backgroundColor: bg }]}><Icon name="bell" size={18} color={C.goldSoft} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.text }}>{title}</Text>
                <Text style={[T.small, { marginTop: 2 }]}>{sub}</Text>
              </View>
              <Switch value={r[key].on} onValueChange={(on) => update(key, { on })} trackColor={{ true: C.gold, false: C.line }} thumbColor={r[key].on ? C.onGold : C.faint} />
            </View>
            {r[key].on && (
              <View style={st.time}>
                <Pressable onPress={() => step(key, -15)} style={st.step} accessibilityLabel="15 minutes earlier"><Text style={st.stepT}>−</Text></Pressable>
                <Text style={{ fontFamily: F.semi, fontSize: 20, color: C.gold, minWidth: 110, textAlign: 'center' }}>{fmtTime(r[key])}</Text>
                <Pressable onPress={() => step(key, 15)} style={st.step} accessibilityLabel="15 minutes later"><Text style={st.stepT}>+</Text></Pressable>
              </View>
            )}
          </View>
        ))}
        {!!msg && <Text style={{ color: C.goldSoft, fontFamily: F.body, marginTop: 12 }}>{msg}</Text>}
        {!supported && <Text style={[T.muted, { marginTop: 12 }]}>Reminders arrive as notifications on the Android app. They can't be sent in the web preview.</Text>}
        <Text style={[T.eyebrow, { color: C.faint, marginTop: 22 }]}>Notification preview</Text>
        <View style={st.preview}>
          <View style={st.appIcon}><Icon name="book" size={18} color={C.onGold} width={2} /></View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={T.small}>Beyond the Ayah</Text><Text style={T.small}>now</Text></View>
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.text, marginTop: 3 }}>Time for your Morning Adhkar</Text>
            <Text style={[T.muted, { marginTop: 2, lineHeight: 18 }]}>Start your day in Allah's protection. About 12 minutes.</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Text style={st.btnA}>Start now</Text><Text style={st.btnB}>Remind me in 30 min</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  row: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  badge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  time: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 12 },
  step: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  stepT: { fontFamily: F.semi, fontSize: 22, color: C.text, lineHeight: 26 },
  preview: { flexDirection: 'row', gap: 12, marginTop: 10, borderRadius: 20, backgroundColor: '#1E1F27', borderWidth: 1, borderColor: '#2E3039', padding: 14 },
  appIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  btnA: { fontFamily: F.semi, fontSize: 12, color: C.onGold, backgroundColor: C.gold, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
  btnB: { fontFamily: F.body, fontSize: 12, color: C.text, backgroundColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
});
