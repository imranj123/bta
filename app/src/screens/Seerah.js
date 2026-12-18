import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, IconButton, PlayIcon, PauseIcon } from '../ui';
import { seerahSeasons, seerahTrack, playableEpisodes, slideUri, ART_BASE } from '../catalog';
import { usePlayer } from '../player';
import { FadeIn, PressScale } from '../motion';

export default function Seerah({ nav }) {
  const p = usePlayer();
  const [cover, setCover] = useState({ uri: `${ART_BASE}/seerah-cover.jpg` });
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 380 }}>
        <Image source={cover} onError={() => setCover(slideUri(1, '01', 1))} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.5)', C.bg]} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      </View>
      <View style={st.top}>
        {nav.canBack ? <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} size={20} /> : <View style={{ height: 44 }} />}
        <View style={{ width: 44 }} />
      </View>
      <FadeIn style={{ paddingHorizontal: 20, paddingTop: 150 }}>
        <Text style={{ fontFamily: F.arabic, fontSize: 30, color: '#FFFFFF' }}>السيرة النبوية</Text>
        <Text style={[T.h1, { marginTop: 2, color: '#FFFFFF' }]}>The Seerah</Text>
        <Text style={[T.muted, { marginTop: 6, lineHeight: 21, color: 'rgba(255,255,255,0.9)' }]}>The life of the Prophet Muhammad, peace be upon him, told as a story, episode by episode.</Text>
      </FadeIn>
      {seerahSeasons.map((season) => {
        const tracks = playableEpisodes(season);
        const out = season.episodes.filter((e) => e.hasAudio).length;
        return (
          <View key={season.season} style={{ marginTop: 26 }}>
            <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={T.eyebrow}>Season {season.season}</Text>
                <Text style={[T.h2, { marginTop: 4 }]}>{season.title}</Text>
              </View>
              <Text style={[T.small, { color: C.muted }]}>{out} of {season.episodes.length} out</Text>
            </View>
            {/* Episodes swipe left to right; cards are narrow enough that the next one peeks in. */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={CARD_W + 12} decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingTop: 12 }}>
              {season.episodes.map((e, i) => {
                const t = seerahTrack(season, e);
                const on = p.current?.key === t.key;
                const ti = tracks.findIndex((x) => x.key === t.key);
                const open = () => e.hasAudio && (on ? nav.push('Player') : (p.playQueue(tracks, ti), nav.push('Player')));
                return (
                  <FadeIn key={e.id} delay={Math.min(i, 4) * 60}>
                    <PressScale onPress={open} style={st.card} accessibilityLabel={`${e.label}, ${e.title}${e.hasAudio ? '' : ', coming soon'}`}>
                      <LinearGradient colors={['#3a2a1a', '#15110c']} style={StyleSheet.absoluteFill} />
                      <Image source={slideUri(season.season, e.id, 1)} style={[StyleSheet.absoluteFill, !e.hasAudio && { opacity: 0.55 }]} resizeMode="cover" />
                      <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.9)']} locations={[0.4, 1]} style={StyleSheet.absoluteFill} />
                      {e.hasAudio ? (
                        <Pressable onPress={() => (on ? p.toggle() : p.playQueue(tracks, ti))} style={st.play} accessibilityRole="button" accessibilityLabel={on && p.status.playing ? 'Pause' : `Play ${e.title}`}>
                          {on && p.status.playing ? <PauseIcon size={14} color={C.onGold} /> : <PlayIcon size={14} color={C.onGold} />}
                        </Pressable>
                      ) : <View style={st.soon}><Text style={{ fontFamily: F.semi, fontSize: 10, color: '#fff' }}>Coming soon</Text></View>}
                      <View style={{ position: 'absolute', left: 10, right: 10, bottom: 10 }}>
                        <Text style={{ fontFamily: F.semi, fontSize: 11, color: '#F6E7B0' }}>{e.label}</Text>
                        <Text numberOfLines={3} style={{ fontFamily: F.semi, fontSize: 14, lineHeight: 17, color: '#fff', marginTop: 2 }}>{e.title}</Text>
                      </View>
                    </PressScale>
                  </FadeIn>
                );
              })}
            </ScrollView>
          </View>
        );
      })}
    </ScrollView>
  );
}
const CARD_W = 136;
const st = StyleSheet.create({
  card: { width: CARD_W, height: 196, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  soon: { position: 'absolute', right: 8, top: 8, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.6)' },
  top: { paddingHorizontal: 16, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  ep: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  thumb: { width: 72, height: 90, borderRadius: 14, overflow: 'hidden' },
  play: { position: 'absolute', right: 8, top: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
