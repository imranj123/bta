import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, FlatList, StyleSheet } from 'react-native';
import { C, F } from '../theme';
import { T, Icon } from '../ui';
import { surahIndex, juzIndex, liveSurahs, lessonTrack } from '../catalog';
import { usePlayer } from '../player';
import { HeroGlow } from '../DailyHero';

const DARK = C.status === 'light';
const glass = { backgroundColor: DARK ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.94)', borderColor: DARK ? 'rgba(255,255,255,0.22)' : C.cardLine };

export default function Browse({ nav, params }) {
  const p = usePlayer();
  const [tab, setTab] = useState(params?.tab || 'surahs');
  const [q, setQ] = useState('');
  const match = (s) => !q || `${s.n} ${s.name} ${s.meaning}`.toLowerCase().includes(q.toLowerCase());
  const surahRow = (s) => {
    const live = liveSurahs[s.n];
    return (
      <Pressable key={s.n} onPress={() => nav.push('Surah', { n: s.n })} style={st.row} accessibilityRole="button">
        <View style={[st.badge, live && { backgroundColor: '#2A2338', borderColor: '#4A3A66' }]}>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: live ? '#F3D9A4' : C.faint }}>{s.n}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.text }}>{s.name}</Text>
          <Text style={[T.small, { marginTop: 2 }]}>{s.meaning} · {s.ayahs} ayahs{live ? ` · ${live.lessons.length} lessons` : ' · Tafsir coming soon'}</Text>
        </View>
        {live && <Text style={[T.arabic, { fontSize: 20, color: C.gold }]}>{live.arabicName}</Text>}
      </Pressable>
    );
  };
  let data, render;
  if (tab === 'surahs') { data = surahIndex.filter(match); render = ({ item }) => surahRow(item); }
  else if (tab === 'juz') {
    data = juzIndex; render = ({ item }) => (
      <View style={{ paddingTop: 14 }}>
        <Text style={T.eyebrow}>Juz {item.n} · starts {item.start}</Text>
        {item.surahs.map((n) => surahIndex[n - 1]).filter(match).map(surahRow)}
      </View>
    );
  } else {
    data = Object.values(liveSurahs).flatMap((s) => s.lessons.map((l) => lessonTrack(s, l))).filter((t) => p.downloads[t.key]);
    render = ({ item, index }) => (
      <Pressable onPress={() => { p.playQueue(data, index); nav.push('Player'); }} style={st.row}>
        <Icon name="check" size={20} color={C.ok} />
        <View style={{ flex: 1 }}><Text style={{ fontFamily: F.semi, fontSize: 14, color: C.text }}>{item.title}</Text><Text style={T.small}>{item.subtitle}</Text></View>
      </Pressable>
    );
  }
  return (
    <View style={{ flex: 1 }}>
      <HeroGlow height={DARK ? 460 : 300} />
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <Text style={[T.h1, { color: '#FFFFFF' }]}>Surahs</Text>
        <View style={st.search}>
          <Icon name="search" size={18} color={DARK ? "rgba(255,255,255,0.8)" : C.faint} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search surah" placeholderTextColor={DARK ? 'rgba(255,255,255,0.75)' : C.muted} style={st.input} accessibilityLabel="Search" />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          {[['surahs', 'Surahs'], ['juz', 'Juz'], ['downloads', 'Downloaded']].map(([k, l]) => (
            <Pressable key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}
              style={[st.tab, tab === k && { backgroundColor: C.gold, borderColor: C.gold }]}>
              <Text style={{ fontFamily: tab === k ? F.semi : F.medium, fontSize: 14, color: tab === k ? C.onGold : C.text }}>{l}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList data={data} keyExtractor={(x, i) => String(x.key || x.n || i)} renderItem={render}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        ListEmptyComponent={<Text style={[T.muted, { marginTop: 30, textAlign: 'center' }]}>{tab === 'downloads' ? 'Downloaded lessons play without internet. Tap the download icon on any lesson.' : 'No matches'}</Text>} />
    </View>
  );
}
const st = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, height: 46, borderRadius: 23, borderWidth: 1, ...glass, paddingHorizontal: 16 },
  input: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 14, outlineStyle: 'none' },
  tab: { height: 40, paddingHorizontal: 18, borderRadius: 20, borderWidth: 1, ...glass, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  badge: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
