import React from 'react';
import { ScrollView, View, Text, Pressable, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, Icon, IconButton, Button, PlayIcon } from '../ui';
import { liveSurahs, surahIndex, playableLessons, lessonTrack, recitationTrack, surahRecitation, covers, artFor } from '../catalog';
import { usePlayer } from '../player';
import { reciterLabel } from '../reciters';
import { canDownload } from '../downloads';
import { FadeIn } from '../motion';
import Art from '../Art';

export default function Surah({ nav, params, user }) {
  const p = usePlayer();
  const s = liveSurahs[params.n];
  if (!s) {
    const meta = surahIndex[params.n - 1];
    const rec = surahRecitation(params.n);
    const on = rec.some((x) => x.key === p.current?.key);
    return (
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <LinearGradient colors={[C.plum, C.plumDeep, C.bg]} start={{ x: 0.8, y: 0 }} end={{ x: 0.3, y: 1 }} style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 }}>
          <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} />
          <View style={{ alignItems: 'center', marginTop: 6 }}>
            <Art source={covers[String(params.n).padStart(3, '0')]} surah={params.n} size={150} radius={22} />
            <Text style={[T.h1, { fontSize: 24, marginTop: 10 }]}>{meta.name}</Text>
            <Text style={[T.muted, { marginTop: 4 }]}>{meta.meaning} · {meta.ayahs} ayahs</Text>
          </View>
        </LinearGradient>
        <View style={{ paddingHorizontal: 20, marginTop: -20 }}>
          <Button title={on && p.status.playing ? 'Pause recitation' : 'Listen to the recitation'} icon={<Icon name="music" size={18} color={C.onGold} />}
            onPress={() => { if (on) p.toggle(); else { p.playQueue(rec, 0); nav.push('Player'); } }} />
          <Pressable onPress={() => nav.push('Reciter')} accessibilityRole="button"><Text style={[T.small, { marginTop: 10, textAlign: 'center', color: C.muted }]}>Full surah · {reciterLabel()} · <Text style={{ color: C.gold }}>Change</Text></Text></Pressable>
          <Text style={[T.body, { marginTop: 24, color: C.muted, lineHeight: 22, textAlign: 'center' }]}>Tafsir lessons for this surah are coming soon, in sha Allah.</Text>
        </View>
      </ScrollView>
    );
  }
  const tracks = playableLessons(s);
  const needAuth = (fn) => (user ? fn() : nav.push('Account', { reason: 'download' }));
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <LinearGradient colors={[C.plum, C.plumDeep, C.bg]} start={{ x: 0.8, y: 0 }} end={{ x: 0.3, y: 1 }} style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 54 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} />
          {canDownload && (
            <Pressable onPress={() => needAuth(() => p.downloadAll(tracks))} style={st.pill} accessibilityRole="button">
              <Icon name="download" size={18} /><Text style={{ fontFamily: F.medium, color: C.text, fontSize: 13 }}>Download all</Text>
            </Pressable>
          )}
        </View>
        <View style={{ alignItems: 'center', marginTop: 6 }}>
          <Art source={covers[String(s.surah).padStart(3, '0')]} surah={s.surah} size={150} radius={22} />
          <Text style={[T.h1, { fontSize: 24, marginTop: 10 }]}>{s.name}</Text>
          <Text style={[T.muted, { marginTop: 4 }]}>{s.meaning} · {s.ayahCount} ayahs · Juz {s.juz.join(', ')} · {s.revelation}</Text>
        </View>
      </LinearGradient>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: -30 }}>
        <Button title="Play tafsir" style={{ flex: 1 }} icon={<PlayIcon size={18} color={C.onGold} />} onPress={() => { p.playQueue(tracks, 0); nav.push('Player'); }} />
        <Button title="Recitation" kind="ghost" style={{ flex: 1 }} icon={<Icon name="music" size={18} />} onPress={() => { p.playQueue(surahRecitation(s.surah), 0); nav.push('Player'); }} />
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={T.h2}>{s.lessons.length} lesson{s.lessons.length === 1 ? '' : 's'}</Text>
        <Text style={T.small}>Mishary Alafasy · Tafsir Ibn Kathir</Text>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        {s.lessons.map((l, i) => {
          const t = lessonTrack(s, l);
          const active = p.current?.key === t.key;
          const done = !!p.downloads[t.key];
          return (
            <FadeIn key={l.id} delay={200 + i * 45} from={10}><Pressable disabled={!l.hasAudio} accessibilityRole="button"
              onPress={() => { p.playQueue(tracks, tracks.findIndex((x) => x.key === t.key)); nav.push('Player'); }}
              style={[st.row, !l.hasAudio && { opacity: 0.45 }]}>
              <Art source={artFor(s.surah, l)} surah={s.surah} size={48} style={{ borderWidth: active ? 2 : 0, borderColor: C.gold }} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={{ fontFamily: active ? F.semi : F.medium, fontSize: 14, color: active ? C.gold : C.text }}>{l.title}</Text>
                <Text style={[T.small, { marginTop: 2 }]}>{l.label}{l.ayahs.length ? (l.ayahs.length > 1 ? ` · Ayahs ${l.ayahs[0]}–${l.ayahs[l.ayahs.length - 1]}` : ` · Ayah ${l.ayahs[0]}`) : ''}{l.hasAudio ? '' : ' · Coming soon'}</Text>
              </View>
              {l.hasAudio && canDownload && (
                p.busy[t.key] ? <ActivityIndicator color={C.gold} style={{ width: 40 }} /> :
                <IconButton name={done ? 'check' : 'download'} size={18} color={done ? C.ok : C.faint}
                  label={done ? 'Remove download' : 'Download'} onPress={() => (done ? p.remove(t) : needAuth(() => p.download(t)))} />
              )}
            </Pressable></FadeIn>
          );
        })}
      </View>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  pill: { height: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.lineSoft, minHeight: 56 },
});
