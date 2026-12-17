import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { C, F } from '../theme';
import { T, Icon, IconButton } from '../ui';
import { FadeIn } from '../motion';
import { getItems, subscribe, markAllRead } from '../news';

const when = (d) => { const m = (Date.now() - new Date(d)) / 6e4; return !d ? '' : m < 60 ? 'Just now' : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };

export default function News({ nav }) {
  const [, force] = useState(0);
  useEffect(() => { const un = subscribe(() => force((x) => x + 1)); const t = setTimeout(markAllRead, 600); return () => { un(); clearTimeout(t); }; }, []);
  const items = getItems();
  const open = (i) => (i.url ? Linking.openURL(i.url).catch(() => {}) : i.target?.surah ? nav.push('Surah', { n: i.target.surah }) : i.target?.tab ? nav.tab(i.target.tab) : null);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={st.top}>
        <IconButton name="back" label="Back" onPress={nav.back} style={st.ring} size={20} />
        <Text style={{ fontFamily: F.display, fontSize: 20, color: C.text }}>Notifications</Text>
        <View style={{ width: 44 }} />
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 16, gap: 12 }}>
        {items.length === 0 && <Text style={[T.muted, { textAlign: 'center', marginTop: 40 }]}>No announcements yet. New lessons will show up here.</Text>}
        {items.map((i, k) => (
          <FadeIn key={i.id} delay={k * 60}>
            <Pressable onPress={() => open(i)} style={st.card} accessibilityRole="button">
              <View style={st.icon}><Icon name={i.kind === 'lesson' ? 'book' : 'bell'} size={18} color={C.onGold} width={2} /></View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={[T.eyebrow, { color: C.gold }]}>{i.eyebrow}</Text>
                  <Text style={[T.small, { color: C.muted }]}>{when(i.date)}</Text>
                </View>
                <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.text, marginTop: 4 }}>{i.title}</Text>
                {!!i.body && <Text style={[T.muted, { marginTop: 4, lineHeight: 20 }]}>{i.body}</Text>}
                {!!(i.cta && (i.url || i.target)) && <Text style={{ fontFamily: F.semi, color: C.gold, marginTop: 8 }}>{i.cta} ›</Text>}
              </View>
            </Pressable>
          </FadeIn>
        ))}
      </View>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  card: { flexDirection: 'row', gap: 14, padding: 16, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  icon: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
