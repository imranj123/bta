import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, Modal, Image, StyleSheet, Platform, Share, ScrollView, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from './theme';
import { LOOKS, DESIGNS, drawCard, swatch } from './cardDesigns';
import { Icon } from './ui';

const WEB = Platform.OS === 'web';

function Pick({ items, value, onPick, thumb, label }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ alignSelf: 'stretch', marginHorizontal: -20 }}>
      <Text style={[st.label, { textAlign: 'center' }]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
        {items.map((l) => (
          <Pressable key={l.id} onPress={() => onPick(l)} accessibilityRole="radio" accessibilityState={{ checked: value.id === l.id }} accessibilityLabel={l.name} style={{ alignItems: 'center', gap: 6, width: 66 }}>
            <View style={[st.swatch, value.id === l.id && { borderColor: C.gold, borderWidth: 3 }]}>
              {WEB ? <Image source={{ uri: thumb(l) }} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <View style={{ flex: 1, backgroundColor: (l.bg || value.bg || ['#333'])[0] }} />}
            </View>
            <Text numberOfLines={1} style={{ fontFamily: F.medium, fontSize: 11.5, color: value.id === l.id ? C.gold : C.muted }}>{l.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export default function ShareCard({ ayah, visible, onClose }) {
  const { width } = useWindowDimensions();
  const [look, setLook] = useState(LOOKS.find((l) => l.id === (C.status === 'dark' ? 'light' : 'night')));
  const [design, setDesign] = useState(DESIGNS[0]);
  const [pic, setPic] = useState('');
  const [withArabic, setWithArabic] = useState(true);
  const [busy, setBusy] = useState('');
  // The preview is the real picture, so what people see is exactly what they share.
  useEffect(() => {
    if (!WEB || !visible || !ayah) return undefined;
    let on = true; drawCard(ayah, look, design, withArabic).then((cv) => on && setPic(cv.toDataURL('image/jpeg', 0.92))).catch(() => {});
    return () => { on = false; };
  }, [visible, ayah, look, design, withArabic]);
  const colours = useMemo(() => (WEB && visible ? Object.fromEntries(LOOKS.map((l) => [l.id, swatch(l, DESIGNS.find((d) => d.id === 'plain'))])) : {}), [visible]);
  const designs = useMemo(() => (WEB && visible ? Object.fromEntries(DESIGNS.map((d) => [d.id, swatch(look, d, 150)])) : {}), [visible, look]);
  if (!ayah) return null;
  const w = Math.min(width - 72, 320);
  const textShare = () => Share.share({ message: `${ayah.arabic}\n\n“${ayah.english}”\n— ${ayah.ref}\n\nBeyond the Ayah · https://bta.thedifferencedigital.com` }).catch(() => {});
  const go = async (save) => {
    if (Platform.OS !== 'web') return textShare(); // picture sharing comes with the installed app
    setBusy(save ? 'save' : 'share');
    try {
      const cv = await drawCard(ayah, look, design, withArabic);
      const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
      const file = new File([blob], `ayah-${ayah.ref.replace(/[^a-z0-9]+/gi, '-')}.png`, { type: 'image/png' });
      if (!save && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: `${ayah.ref} · Beyond the Ayah https://bta.thedifferencedigital.com` });
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      }
    } catch {} finally { setBusy(''); }
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={st.back}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={st.sheet}>
          <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 20 }}>
            {WEB ? (
              <View style={[st.card, { width: w, height: w * 1.25, backgroundColor: look.bg[1] }]}>
                {!!pic && <Image source={{ uri: pic }} style={{ width: w, height: w * 1.25 }} accessibilityLabel={`Picture of ${ayah.ref}: ${ayah.english}`} />}
              </View>
            ) : (
              <LinearGradient colors={look.bg} style={[st.card, { width: w, minHeight: w, padding: 22, justifyContent: 'center' }]}>
                <Text style={{ fontFamily: F.arabic, color: look.ar, fontSize: 20, lineHeight: 38, textAlign: 'center' }}>{ayah.arabic}</Text>
                <Text style={{ fontFamily: F.display, color: look.en, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 12 }}>“{ayah.english}”</Text>
              </LinearGradient>
            )}
            <Pick label="Design" items={DESIGNS} value={design} onPick={setDesign} thumb={(d) => designs[d.id]} />
            <Pick label="Colour" items={LOOKS} value={look} onPick={setLook} thumb={(l) => colours[l.id]} />
            <Pressable onPress={() => setWithArabic(!withArabic)} style={st.toggle} accessibilityRole="switch" accessibilityState={{ checked: withArabic }}>
              <View style={[st.box, withArabic && { backgroundColor: C.gold, borderColor: C.gold }]}>{withArabic && <Icon name="tick" size={12} color={C.onGold} width={2.5} />}</View>
              <Text style={{ fontFamily: F.medium, color: C.text, fontSize: 14 }}>Include the Arabic</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, alignSelf: 'stretch' }}>
              <Pressable onPress={() => go(false)} style={[st.btn, { backgroundColor: C.gold, flex: 1 }]} accessibilityRole="button">
                <Text style={{ fontFamily: F.semi, color: C.onGold, fontSize: 15 }}>{busy === 'share' ? 'Preparing…' : 'Share picture'}</Text>
              </Pressable>
              {Platform.OS === 'web' && (
                <Pressable onPress={() => go(true)} style={[st.btn, { borderWidth: 1, borderColor: C.line }]} accessibilityRole="button">
                  <Text style={{ fontFamily: F.semi, color: C.text, fontSize: 15 }}>{busy === 'save' ? '…' : 'Save'}</Text>
                </Pressable>
              )}
            </View>
            <Pressable onPress={textShare} style={{ padding: 12 }}><Text style={{ fontFamily: F.medium, color: C.muted, fontSize: 13 }}>Share as text instead</Text></Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const st = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(5,5,8,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '92%', borderWidth: 1, borderColor: C.line },
  card: { borderRadius: 20, overflow: 'hidden', alignItems: 'center' },
  label: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.5, color: C.muted, marginTop: 16, marginBottom: 8, textTransform: 'uppercase' },
  swatch: { width: 56, height: 56, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  btn: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
});
