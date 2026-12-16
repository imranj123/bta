import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from '../theme';
import { T, Icon, IconButton, PlayIcon, PauseIcon } from '../ui';
import { liveSurahs, playableLessons, covers, artFor, seerahSeasons, slideUri } from '../catalog';
import { usePlayer } from '../player';
import { FadeIn, PressScale } from '../motion';
import Art from '../Art';
import DailyHero from '../DailyHero';
import { unreadCount, subscribe } from '../news';

const fatiha = liveSurahs[1];
const cardTints = [['#2D4A44', '#162320', '#BFE3D2'], ['#5A3B2C', '#21170F', '#F3D9A4'], ['#2F3556', '#14162A', '#C9CCF2']];

export default function Home({ nav }) {
  const p = usePlayer();
  const [unread, setUnread] = useState(unreadCount());
  useEffect(() => subscribe(() => setUnread(unreadCount())), []);
  const tracks = playableLessons(fatiha);
  const cur = p.current;
  const progress = cur && p.status.duration ? p.status.currentTime / p.status.duration : 0;
  const left = cur && p.status.duration ? Math.ceil((p.status.duration - p.status.currentTime) / 60) : null;
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <DailyHero top={
      <View style={st.top}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <LinearGradient colors={[C.gold, '#B9835A']} style={st.logo}><Icon name="book" size={18} color={C.onGold} width={2} /></LinearGradient>
          <Text style={{ fontFamily: F.display, fontSize: 20, color: C.text }}>Beyond the Ayah</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View>
            <IconButton name="bell" label={unread ? `Notifications, ${unread} new` : 'Notifications'} onPress={() => nav.push('News')} style={st.ring} size={20} />
            {unread > 0 && <View pointerEvents="none" style={st.badge}><Text style={st.badgeText}>{unread > 9 ? '9+' : unread}</Text></View>}
          </View>
          <IconButton name="user" label="Profile" onPress={() => nav.push('Account')} style={st.ring} size={20} />
        </View>
      </View>
      } />

      <FadeIn delay={120}><PressScale onPress={() => (cur ? nav.push('Player') : p.playQueue(tracks, 0))} accessibilityRole="button" scale={0.985}>
        <LinearGradient colors={[C.plum, C.plumDeep, C.bg]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={st.hero}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={T.eyebrow}>{cur ? 'Continue listening' : 'Start here'}</Text>
              <Text style={[T.h2, { marginTop: 8, fontSize: 18 }]} numberOfLines={2}>{cur ? cur.title : 'Al-Fatihah · Introduction'}</Text>
              <Text style={[T.muted, { marginTop: 4 }]}>{cur ? `${cur.subtitle}${left ? ` · ${left} min left` : ''}` : 'The Opening · 7 ayahs'}</Text>
            </View>
            <Art source={cur ? cur.cover : covers['001']} surah={cur ? cur.surah : 1} size={64} radius={14} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={p.status.playing ? 'Pause' : 'Play'}
              onPress={() => (cur ? p.toggle() : p.playQueue(tracks, 0))} style={st.play}>
              {p.status.playing ? <PauseIcon /> : <PlayIcon />}
            </Pressable>
            <View style={st.track}><View style={[st.fill, { width: `${Math.round(progress * 100)}%` }]} /></View>
          </View>
        </LinearGradient>
      </PressScale></FadeIn>

      <FadeIn delay={260}><View style={st.rowHead}>
        <Text style={T.h2}>Start with Al-Fatihah</Text>
        <Pressable onPress={() => nav.push('Surah', { n: 1 })} hitSlop={10}><Text style={{ fontFamily: F.medium, color: C.gold, fontSize: 13 }}>See all</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {fatiha.lessons.map((l, i) => {
          const ink = C.goldSoft;
          return (
            <FadeIn key={l.id} delay={320 + i * 70} from={20}><PressScale onPress={() => nav.push('Surah', { n: 1 })} style={{ width: 150 }}>
              <View style={st.card}>
                <Art source={artFor(1, l)} surah={1} size={150} radius={20} style={{ position: 'absolute', top: 0, left: 0 }} />
                <LinearGradient colors={['transparent', 'rgba(11,12,16,0.85)']} style={[StyleSheet.absoluteFill, { borderRadius: 20 }]} />
                <View style={{ flex: 1 }} />
                <Text style={{ fontFamily: F.semi, fontSize: 11, color: ink }}>{l.label}</Text>
              </View>
              <Text style={[T.body, { fontFamily: F.semi, marginTop: 8 }]} numberOfLines={2}>{l.title}</Text>
            </PressScale></FadeIn>
          );
        })}
      </ScrollView></FadeIn>

      <FadeIn delay={440}>
        <Text style={[T.h2, { paddingHorizontal: 20, marginTop: 24, marginBottom: 10 }]}>Continue the journey</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {Object.values(liveSurahs).filter((s) => s.surah !== 1).map((s) => {
            const n = s.lessons.filter((l) => l.hasAudio).length;
            return (
              <PressScale key={s.surah} onPress={() => nav.push('Surah', { n: s.surah })} style={{ width: 150 }}>
                <Art source={covers[String(s.surah).padStart(3, '0')]} surah={s.surah} size={150} radius={20} />
                <Text style={[T.body, { fontFamily: F.semi, marginTop: 8 }]}>{s.name}</Text>
                <Text style={T.small}>{n} lesson{n === 1 ? '' : 's'} · more coming</Text>
              </PressScale>
            );
          })}
        </ScrollView>
      </FadeIn>

      {seerahSeasons.length > 0 && (
        <FadeIn delay={480}>
          <PressScale onPress={() => nav.tab('Seerah')} style={st.seerah}>
            <Image source={slideUri(1, '01', 1)} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <LinearGradient colors={['rgba(20,14,8,0.15)', 'rgba(20,14,8,0.9)']} style={StyleSheet.absoluteFill} />
            <View style={{ flex: 1 }} />
            <Text style={{ fontFamily: F.arabic, fontSize: 22, color: '#F3D9A4' }}>السيرة النبوية</Text>
            <Text style={{ fontFamily: F.display, fontSize: 22, color: '#F7EEDD' }}>The Seerah</Text>
            <Text style={{ fontFamily: F.body, fontSize: 13, color: '#E3D6BF', marginTop: 4 }}>The life of the Prophet, peace be upon him, as a story · New series</Text>
          </PressScale>
        </FadeIn>
      )}

      <FadeIn delay={520}><Text style={[T.h2, { paddingHorizontal: 20, marginTop: 24, marginBottom: 10 }]}>Browse</Text>
      <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20 }}>
        {[['114', 'Surahs', 'surahs'], ['30', 'Juz', 'juz']].map(([n, l, tab]) => (
          <PressScale key={l} onPress={() => nav.tab('Browse', { tab })} style={st.tile} containerStyle={{ flex: 1 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 22, color: C.text }}>{n}</Text><Text style={T.muted}>{l}</Text>
          </PressScale>
        ))}
      </View></FadeIn>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logo: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  seerah: { marginHorizontal: 20, marginTop: 24, height: 190, borderRadius: 24, overflow: 'hidden', padding: 18, backgroundColor: '#2a2016' },
  ring: { borderWidth: 1, borderColor: C.cardLine, backgroundColor: C.status === 'light' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.92)', ...(Platform.OS === 'web' ? { backdropFilter: 'blur(22px)' } : null) },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: '#E2574C', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontFamily: F.semi },
  hero: { marginHorizontal: 20, marginTop: 18, borderRadius: 24, padding: 18, borderWidth: 1, borderColor: C.line },
  play: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.text, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.line },
  fill: { height: 4, borderRadius: 2, backgroundColor: C.gold },
  rowHead: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  card: { height: 150, borderRadius: 20, padding: 12, overflow: 'hidden', backgroundColor: '#1D1E26' },
  tile: { flex: 1, borderRadius: 18, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, padding: 14 },
});
