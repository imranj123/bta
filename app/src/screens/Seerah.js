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
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 440 }}>
        <Image source={cover} onError={() => setCover(slideUri(1, '01', 1))} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.5)', C.bg]} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      </View>
      <View style={st.top}>
        {nav.canBack ? <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} size={20} /> : <View style={{ height: 44 }} />}
        <View style={{ width: 44 }} />
      </View>
      <FadeIn style={{ paddingHorizontal: 20, paddingTop: 200 }}>
        <Text style={{ fontFamily: F.arabic, fontSize: 30, color: '#FFFFFF' }}>السيرة النبوية</Text>
        <Text style={[T.h1, { marginTop: 2, color: '#FFFFFF' }]}>The Seerah</Text>
        <Text style={[T.muted, { marginTop: 6, lineHeight: 21, color: 'rgba(255,255,255,0.9)' }]}>The life of the Prophet Muhammad, peace be upon him, told as a story, episode by episode.</Text>
      </FadeIn>
      {seerahSeasons.map((season) => {
        const tracks = playableEpisodes(season);
        return (
          <View key={season.season} style={{ paddingHorizontal: 20, marginTop: 24 }}>
            <Text style={T.eyebrow}>Season {season.season}</Text>
            <Text style={[T.h2, { marginTop: 4, marginBottom: 12 }]}>{season.title}</Text>
            <View style={{ gap: 12 }}>
              {season.episodes.map((e, i) => {
                const t = seerahTrack(season, e);
                const on = p.current?.key === t.key;
                const ti = tracks.findIndex((x) => x.key === t.key);
                return (
                  <FadeIn key={e.id} delay={i * 60}>
                    <PressScale onPress={() => e.hasAudio && (on ? nav.push('Player') : (p.playQueue(tracks, ti), nav.push('Player')))} style={[st.ep, !e.hasAudio && { opacity: 0.7 }]}>
                      <View style={st.thumb}>
                        <LinearGradient colors={['#3a2a1a', '#15110c']} style={StyleSheet.absoluteFill} />
                        <Image source={slideUri(season.season, e.id, 1)} style={StyleSheet.absoluteFill} resizeMode="cover" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[T.small, { color: C.gold, fontFamily: F.semi }]}>{e.label}</Text>
                        <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.text, marginTop: 2 }}>{e.title}</Text>
                        <Text style={[T.small, { color: C.muted, marginTop: 4, lineHeight: 17 }]} numberOfLines={2}>{e.hasAudio ? e.summary : 'Coming soon'}</Text>
                      </View>
                      {e.hasAudio && (
                        <Pressable onPress={() => (on ? p.toggle() : p.playQueue(tracks, ti))} style={st.play} accessibilityRole="button" accessibilityLabel={on && p.status.playing ? 'Pause' : `Play ${e.title}`}>
                          {on && p.status.playing ? <PauseIcon size={16} color={C.onGold} /> : <PlayIcon size={16} color={C.onGold} />}
                        </Pressable>
                      )}
                    </PressScale>
                  </FadeIn>
                );
              })}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}
const st = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  ep: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  thumb: { width: 72, height: 90, borderRadius: 14, overflow: 'hidden' },
  play: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
