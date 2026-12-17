import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Image, Animated, StyleSheet, useWindowDimensions, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, IconButton, PlayIcon, PauseIcon, fmt } from '../ui';
import { liveSurahs, recitationTrack } from '../catalog';
import { usePlayer } from '../player';
import Seeker from '../Seeker';
import Art from '../Art';
import Slideshow from '../Slideshow';
import { reciterLabel } from '../reciters';
import { ease, FadeIn } from '../motion';

export default function Player({ nav }) {
  const p = usePlayer();
  const { width, height } = useWindowDimensions();
  const art_v = useRef(new Animated.Value(p.status.playing ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(art_v, { toValue: p.status.playing ? 1 : 0, duration: 700, easing: ease, useNativeDriver: false }).start();
  }, [p.status.playing]);
  const t = p.current;
  if (!t) return null;
  const seerah = t.kind === 'seerah';
  const s = liveSurahs[t.surah] || { ayahs: [], name: t.surahName || '' };
  const ayahs = (t.ayahs || []).map((n) => s.ayahs.find((x) => x.n === n)).filter(Boolean);
  const dur = p.status.duration || 0, pos = p.status.currentTime || 0;
  const art = Math.min(width - 48, 360);
  const controls = (
    <>
      <Seeker position={pos} duration={dur} onSeek={p.seekTo} />
      <View style={st.controls}>
        <IconButton name="rewind" size={22} label="Back 15 seconds" onPress={() => p.seekBy(-15)} />
        <IconButton name="prev" size={26} label="Previous" onPress={p.prev} />
        <Pressable onPress={p.toggle} style={st.big} accessibilityRole="button" accessibilityLabel={p.status.playing ? 'Pause' : 'Play'}>
          {p.status.playing ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
        </Pressable>
        <IconButton name="next" size={26} label="Next" onPress={p.next} />
        <IconButton name="forward" size={22} label="Forward 15 seconds" onPress={() => p.seekBy(15)} />
      </View>
    </>
  );
  if (seerah) {
    // Seerah: the painting fills the screen, the player sits on top of it.
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <View style={StyleSheet.absoluteFill}>
          <Slideshow slides={t.slides || []} position={pos} duration={dur} width={width} height={height} title={t.title} radius={0} />
        </View>
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 140 }} />
        <View style={[st.top, { paddingHorizontal: 20 }]}>
          <View style={st.glassBtn}><IconButton name="down" label="Close player" onPress={nav.back} /></View>
          <View style={{ alignItems: 'center' }}>
            <Text style={[T.small, { letterSpacing: 1.2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)' }]}>Playing from</Text>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: '#fff' }}>The Seerah</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>
        <LinearGradient colors={[C.clear, C.fadeTo, C.fadeTo]} locations={[0, 0.38, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingTop: 90, paddingBottom: 28 }}>
          <FadeIn key={t.key} delay={150}>
            <Text style={T.eyebrow}>{t.subtitle.split(' · ').slice(1).join(' · ')}</Text>
            <Text style={{ fontFamily: F.display, fontSize: 24, color: C.text, marginTop: 4, lineHeight: 30 }}>{t.title}</Text>
          </FadeIn>
          {controls}
          {p.queue[p.index + 1] && <Text style={[st.next, { alignSelf: 'center' }]}>Next: {p.queue[p.index + 1].title}</Text>}
        </LinearGradient>
      </View>
    );
  }
  return (
    <LinearGradient colors={[C.plum, C.playerMid, C.bg]} locations={[0, 0.5, 1]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40, alignItems: 'center' }}>
        <View style={st.top}>
          <IconButton name="down" label="Close player" onPress={nav.back} />
          <View style={{ alignItems: 'center' }}>
            <Text style={[T.small, { letterSpacing: 1.2, textTransform: 'uppercase', color: C.muted }]}>Playing from</Text>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.text }}>{seerah ? 'The Seerah' : `Surah ${s.name}`}</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>
        <Animated.View style={{ marginTop: 16, transform: [{ scale: art_v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }], shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 18 }, elevation: 16, borderRadius: 24 }}>
          {seerah
            ? <Slideshow slides={t.slides || []} position={pos} duration={dur} width={Math.min(width - 32, 420)} height={Math.min(width - 32, 420) * 1.25} title={t.title} />
            : <Art source={t.cover} surah={t.surah} size={art} radius={24} />}
        </Animated.View>
        <FadeIn key={t.key} delay={150} style={{ alignSelf: 'stretch', marginTop: 18 }}>
          <Text style={T.eyebrow}>{t.kind === 'tafsir' ? t.subtitle.split(' · ')[1] : seerah ? t.subtitle.split(' · ').slice(1).join(' · ') : 'Recitation'}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 20, color: C.text, marginTop: 4, lineHeight: 26 }}>{t.title}</Text>
          {t.kind === 'recitation' && <Text style={[T.muted, { marginTop: 2 }]}>{t.subtitle}</Text>}
        </FadeIn>
        <Seeker position={pos} duration={dur} onSeek={p.seekTo} />
        <View style={st.controls}>
          <IconButton name="rewind" size={22} label="Back 15 seconds" onPress={() => p.seekBy(-15)} />
          <IconButton name="prev" size={26} label="Previous" onPress={p.prev} />
          <Pressable onPress={p.toggle} style={st.big} accessibilityRole="button" accessibilityLabel={p.status.playing ? 'Pause' : 'Play'}>
            {p.status.playing ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
          </Pressable>
          <IconButton name="next" size={26} label="Next" onPress={p.next} />
          <IconButton name="forward" size={22} label="Forward 15 seconds" onPress={() => p.seekBy(15)} />
        </View>
        {ayahs.length > 0 && (
          <View style={{ alignSelf: 'stretch', marginTop: 18 }}>
            <Pressable onPress={() => nav.push('Reciter')} accessibilityRole="button" style={{ alignSelf: 'flex-start', marginBottom: 10 }}>
              <Text style={[T.small, { color: C.muted }]}>Ayah recitation: {reciterLabel()} · <Text style={{ color: C.gold }}>Change</Text></Text>
            </Pressable>
            <Text style={[T.eyebrow, { color: C.muted, marginBottom: 8 }]}>{ayahs.length > 1 ? `Ayahs ${ayahs[0].n}–${ayahs[ayahs.length - 1].n} in this lesson` : `Ayah ${ayahs[0].n} in this lesson`}</Text>
            {ayahs.map((a) => (
              <Pressable key={a.n} onPress={() => p.interject(recitationTrack(s, a.n))} style={st.ayah} accessibilityRole="button" accessibilityLabel={`Hear ayah ${a.n} recited`}>
                <Text style={[a.arabic ? T.arabic : T.body, { fontSize: a.arabic ? 22 : 15, lineHeight: 40, textAlign: 'center', color: C.goldSoft }]}>{a.arabic || a.translit}</Text>
                <Text style={[T.small, { color: C.muted, textAlign: 'center', marginTop: 4, lineHeight: 18 }]}>{a.n}. {a.translation}</Text>
                <Text style={{ fontFamily: F.medium, color: C.gold, fontSize: 12, textAlign: 'center', marginTop: 8 }}>Tap to hear it recited</Text>
              </Pressable>
            ))}
          </View>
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
  bar: { height: 4, borderRadius: 2, backgroundColor: C.cardLine },
  fill: { height: 4, borderRadius: 2, backgroundColor: C.gold },
  controls: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginTop: 8 },
  big: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.text, alignItems: 'center', justifyContent: 'center' },
  ayah: { alignSelf: 'stretch', marginTop: 8, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.cardLine, padding: 14 },
  glassBtn: { borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.35)' },
  next: { marginTop: 14, fontFamily: F.body, fontSize: 12, color: C.muted, backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
});
