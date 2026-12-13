import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { C, F } from '../theme';
import { T, IconButton, Icon } from '../ui';
import { RECITERS, getReciter, setReciter, subscribeReciter } from '../reciters';
import { FadeIn } from '../motion';

export default function Reciter({ nav }) {
  const [cur, setCur] = useState(getReciter().id);
  useEffect(() => subscribeReciter(() => setCur(getReciter().id)), []);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={st.top}><IconButton name="back" label="Back" onPress={nav.back} style={st.ring} size={20} /><View style={{ width: 44 }} /></View>
      <FadeIn style={{ paddingHorizontal: 20, paddingTop: 6 }}>
        <Text style={T.h1}>Reciter</Text>
        <Text style={[T.muted, { marginTop: 6, lineHeight: 21 }]}>Choose whose voice plays surah recitations and the ayahs you tap in a lesson. Tafsir lessons keep their own narration.</Text>
      </FadeIn>
      <View style={{ paddingHorizontal: 20, marginTop: 18, gap: 10 }}>
        {RECITERS.map((r, i) => {
          const on = r.id === cur;
          return (
            <FadeIn key={r.id} delay={i * 25}>
              <Pressable onPress={() => setReciter(r.id)} style={[st.row, on && { borderColor: C.gold }]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.text }}>{r.name}</Text>
                  <Text style={[T.small, { color: C.muted, marginTop: 2 }]}>{r.style}{r.id === 'alafasy' ? ' · Default' : ''}</Text>
                </View>
                <View style={[st.radio, on && { borderColor: C.gold, backgroundColor: C.gold }]}>{on && <Icon name="tick" size={14} color={C.onGold} width={2.5} />}</View>
              </Pressable>
            </FadeIn>
          );
        })}
      </View>
      <Text style={[T.small, { color: C.muted, textAlign: 'center', marginTop: 20, paddingHorizontal: 30 }]}>Recitations stream from the Islamic Network audio library. All credit to the reciters.</Text>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  top: { paddingHorizontal: 16, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  ring: { borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
