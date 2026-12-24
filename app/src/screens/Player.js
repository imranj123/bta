import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, useWindowDimensions, ScrollView, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, IconButton, PlayIcon, PauseIcon } from '../ui';
import { liveSurahs, recitationTrack } from '../catalog';
import { usePlayer } from '../player';
import Seeker from '../Seeker';
import Slideshow from '../Slideshow';
import { reciterLabel } from '../reciters';
import { FadeIn } from '../motion';

export default function Player({ nav }) {
  const p = usePlayer();
  const { width, height } = useWindowDimensions();
  const [sheet, setSheet] = useState(false);
  const t = p.current;
  if (!t) return null;
  const seerah = t.kind === 'seerah';
  const s = liveSurahs[t.surah] || { ayahs: [], name: t.surahName || '' };
  const ayahs = (t.ayahs || []).map((n) => s.ayahs.find((x) => x.n === n)).filter(Boolean);
  const dur = p.status.duration || 0, pos = p.status.currentTime || 0;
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
  // Lessons and recitations: same full-screen look. Their artwork is square (some have writing on it), so it runs
  // edge to edge at the top and melts into the page instead of being cropped to a tall screen.
  const artH = Math.max(height * 0.6, Math.min(width, height * 0.75));
  const lesson = t.kind === 'tafsir';
  const range = ayahs.length > 1 ? `Ayahs ${ayahs[0].n}–${ayahs[ayahs.length - 1].n}` : ayahs.length ? `Ayah ${ayahs[0].n}` : '';
  const closing = p.queue[p.index + 1];
  return (
    <View style={{ flex: 1, backgroundColor: C.fadeTo, overflow: 'hidden' }}>
      <Backdrop key={t.cover?.uri || 'none'} cover={t.cover} surah={s} width={width} height={height} artH={artH} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.55)', 'rgba(0,0,0,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 140 }} />
      <View style={[st.top, { paddingHorizontal: 20 }]}>
        <View style={st.glassBtn}><IconButton name="down" color="#fff" label="Close player" onPress={nav.back} /></View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 12, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[T.small, { letterSpacing: 1.2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)' }]}>Playing from</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: '#fff' }}>{`Surah ${s.name}`}</Text>
        </View>
        {ayahs.length > 0 && lesson ? (
          <Pressable onPress={() => setSheet(true)} accessibilityRole="button" accessibilityLabel={`Read and hear ${range}`} style={[st.glassBtn, { height: 44, justifyContent: 'center', paddingHorizontal: 16 }]}>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: '#fff' }}>Ayahs</Text>
          </Pressable>
        ) : <View style={{ width: 44 }} />}
      </View>
      <LinearGradient colors={[C.clear, C.fadeTo, C.fadeTo]} locations={[0, !lesson && ayahs.length === 1 ? 0.16 : 0.34, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingTop: 80, paddingBottom: 22 }}>
        <FadeIn key={t.key} delay={150}>
          {!lesson && ayahs.length === 1 && (
            <ScrollView style={{ maxHeight: height * 0.26, marginBottom: 12 }} showsVerticalScrollIndicator={false}>
              <Text style={[ayahs[0].arabic ? T.arabic : T.body, { fontSize: ayahs[0].arabic ? 22 : 15, lineHeight: 40, textAlign: 'center', color: C.goldSoft }]}>{ayahs[0].arabic || ayahs[0].translit}</Text>
              <Text style={[T.small, { color: C.text, textAlign: 'center', marginTop: 4, lineHeight: 18 }]}>{ayahs[0].translation}</Text>
            </ScrollView>
          )}
          <Text style={T.eyebrow}>{lesson ? t.subtitle.split(' · ')[1] : 'Recitation'}</Text>
          <Text numberOfLines={3} style={{ fontFamily: F.display, fontSize: 22, color: C.text, marginTop: 4, lineHeight: 28 }}>{t.title}</Text>
          {!lesson && <Text style={[T.muted, { marginTop: 2 }]}>{t.subtitle}</Text>}
        </FadeIn>
        {controls}
        {closing && height >= 680 && <Text numberOfLines={1} style={[st.next, { alignSelf: 'center' }]}>Next: {closing.title}</Text>}
      </LinearGradient>
      {sheet && lesson && (
        <View style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
          <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)' }]} onPress={() => setSheet(false)} accessibilityRole="button" accessibilityLabel="Close ayahs" />
          <FadeIn style={{ maxHeight: height * 0.78, backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, borderTopWidth: 1, borderColor: C.cardLine, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 24, paddingRight: 12, paddingTop: 12 }}>
              <Text style={{ fontFamily: F.display, fontSize: 20, color: C.text }}>{range}</Text>
              <IconButton name="down" label="Close ayahs" onPress={() => setSheet(false)} />
            </View>
            <Pressable onPress={() => nav.push('Reciter')} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingHorizontal: 24, paddingVertical: 8 }}>
              <Text style={[T.small, { color: C.muted }]}>Recitation: {reciterLabel()} · <Text style={{ color: C.gold }}>Change</Text></Text>
            </Pressable>
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
              {ayahs.map((a) => (
                <Pressable key={a.n} onPress={() => { setSheet(false); p.interject(recitationTrack(s, a.n)); }} style={st.ayah} accessibilityRole="button" accessibilityLabel={`Hear ayah ${a.n} recited`}>
                  <Text style={[a.arabic ? T.arabic : T.body, { fontSize: a.arabic ? 22 : 15, lineHeight: 40, textAlign: 'center', color: C.goldSoft }]}>{a.arabic || a.translit}</Text>
                  <Text style={[T.small, { color: C.muted, textAlign: 'center', marginTop: 4, lineHeight: 18 }]}>{a.n}. {a.translation}</Text>
                  <Text style={{ fontFamily: F.medium, color: C.gold, fontSize: 12, textAlign: 'center', marginTop: 8 }}>Tap to hear it recited</Text>
                </Pressable>
              ))}
            </ScrollView>
          </FadeIn>
        </View>
      )}
    </View>
  );
}

// The artwork, drifting very slowly, fading into the page. Shows the surah name when there is no artwork.
function Backdrop({ cover, surah, width, height, artH }) {
  const drift = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(drift, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: false }).start(); }, []);
  if (!cover) return (
    <LinearGradient colors={['#4A3A66', '#2A2338', '#17161F']} style={StyleSheet.absoluteFill}>
      <View style={{ height: artH * 0.9, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.arabic, color: '#F3D9A4', fontSize: 64, lineHeight: 110 }}>{surah.arabicName || ''}</Text>
        <Text style={{ fontFamily: F.display, color: '#F2EFE8', fontSize: 24 }}>{surah.name}</Text>
      </View>
    </LinearGradient>
  );
  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={{ width, height: artH, overflow: 'hidden' }}>
        <Animated.Image source={cover} resizeMode="cover" style={{ width, height: artH, transform: [{ scale: drift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }} />
        <LinearGradient pointerEvents="none" colors={[C.clear, C.fadeTo]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 90 }} />
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  top: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 },
  controls: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginTop: 8 },
  big: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.text, alignItems: 'center', justifyContent: 'center' },
  ayah: { alignSelf: 'stretch', marginTop: 8, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.cardLine, padding: 14 },
  glassBtn: { borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.35)' },
  next: { marginTop: 14, fontFamily: F.body, fontSize: 12, color: C.muted, backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
});
