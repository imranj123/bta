import React from 'react';
import { View, Text, Pressable, Image, StyleSheet, useWindowDimensions, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, IconButton, PlayIcon, PauseIcon, fmt } from '../ui';
import { liveSurahs, recitationTrack } from '../catalog';
import { usePlayer } from '../player';

export default function Player({ nav }) {
  const p = usePlayer();
  const { width } = useWindowDimensions();
  const [barW, setBarW] = React.useState(1);
  const t = p.current;
  if (!t) return null;
  const s = liveSurahs[t.surah];
  const ayah = t.ayahs?.[0] ? s.ayahs[t.ayahs[0] - 1] : null;
  const dur = p.status.duration || 0, pos = p.status.currentTime || 0;
  const art = Math.min(width - 48, 360);
  return (
    <LinearGradient colors={[C.plum, '#17161F', C.bg]} locations={[0, 0.5, 1]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40, alignItems: 'center' }}>
        <View style={st.top}>
          <IconButton name="down" label="Close player" onPress={nav.back} />
          <View style={{ alignItems: 'center' }}>
            <Text style={[T.small, { letterSpacing: 1.2, textTransform: 'uppercase', color: C.muted }]}>Playing from</Text>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.text }}>Surah {s.name}</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>
        <Image source={t.cover} style={{ width: art, height: art, borderRadius: 24, marginTop: 16 }} />
        <View style={{ alignSelf: 'stretch', marginTop: 18 }}>
          <Text style={T.eyebrow}>{t.kind === 'tafsir' ? t.subtitle.split(' · ')[1] : 'Recitation'}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 20, color: C.text, marginTop: 4, lineHeight: 26 }}>{t.title}</Text>
          {t.kind === 'recitation' && <Text style={[T.muted, { marginTop: 2 }]}>{t.subtitle}</Text>}
        </View>
        <Pressable style={{ alignSelf: 'stretch', marginTop: 18, paddingVertical: 8 }} onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
          onPress={(e) => dur && p.seekTo((e.nativeEvent.locationX / barW) * dur)} accessibilityLabel="Seek">
          <View style={st.bar}><View style={[st.fill, { width: `${dur ? (pos / dur) * 100 : 0}%` }]} /></View>
        </Pressable>
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={T.small}>{fmt(pos)}</Text><Text style={T.small}>-{fmt(dur - pos)}</Text>
        </View>
        <View style={st.controls}>
          <IconButton label="Playback speed" onPress={p.cycleRate}><Text style={{ fontFamily: F.semi, color: C.text, fontSize: 13 }}>{p.rate}x</Text></IconButton>
          <IconButton name="prev" size={26} label="Previous" onPress={p.prev} />
          <Pressable onPress={p.toggle} style={st.big} accessibilityRole="button" accessibilityLabel={p.status.playing ? 'Pause' : 'Play'}>
            {p.status.playing ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
          </Pressable>
          <IconButton name="next" size={26} label="Next" onPress={p.next} />
          <IconButton name="forward" size={22} label="Forward 15 seconds" onPress={() => p.seekBy(15)} />
        </View>
        {ayah && (
          <Pressable onPress={() => p.playQueue([recitationTrack(s, ayah.n), ...p.queue.slice(p.index)], 0)} style={st.ayah} accessibilityRole="button" accessibilityLabel={`Hear ayah ${ayah.n} recited`}>
            <Text style={[T.arabic, { fontSize: 22, lineHeight: 38, textAlign: 'center' }]}>{ayah.arabic}</Text>
            <Text style={[T.small, { color: C.muted, textAlign: 'center', marginTop: 4 }]}>Ayah {ayah.n} · {ayah.translation}</Text>
            <Text style={{ fontFamily: F.medium, color: C.gold, fontSize: 12, textAlign: 'center', marginTop: 8 }}>Tap to hear it recited</Text>
          </Pressable>
        )}
        {p.queue[p.index + 1] && (
          <Text style={st.next}>Next: {p.queue[p.index + 1].title}</Text>
        )}
      </ScrollView>
    </LinearGradient>
  );
}
const st = StyleSheet.create({
  top: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 },
  bar: { height: 4, borderRadius: 2, backgroundColor: '#2E2C3C' },
  fill: { height: 4, borderRadius: 2, backgroundColor: C.gold },
  controls: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  big: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.text, alignItems: 'center', justifyContent: 'center' },
  ayah: { alignSelf: 'stretch', marginTop: 16, borderRadius: 16, backgroundColor: '#1D1C27', borderWidth: 1, borderColor: '#2E2C3C', padding: 14 },
  next: { marginTop: 14, fontFamily: F.body, fontSize: 12, color: C.muted, backgroundColor: '#1D1C27', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
});
