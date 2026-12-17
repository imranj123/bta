import React, { useState } from 'react';
import { View, Text, Pressable, Modal, StyleSheet, Platform, Share, ScrollView, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F } from './theme';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { Icon } from './ui';

// Card looks people can pick before sharing.
export const LOOKS = [
  { id: 'night', name: 'Night', bg: ['#0E1A3D', '#0A0A0F'], glow: ['rgba(46,96,235,0.75)', 'rgba(190,212,255,0.35)'], ar: '#FFFFFF', en: '#FFFFFF', mute: 'rgba(255,255,255,0.75)' },
  { id: 'light', name: 'Light', bg: ['#E3F1E9', '#F6FAF7'], glow: ['rgba(14,138,92,0.30)', 'rgba(127,224,181,0.35)'], ar: '#0B6E4A', en: '#13201A', mute: '#45564D' },
  { id: 'emerald', name: 'Emerald', bg: ['#0B3D2A', '#07130E'], glow: ['rgba(18,168,112,0.65)', 'rgba(127,224,181,0.25)'], ar: '#FFFFFF', en: '#FFFFFF', mute: 'rgba(255,255,255,0.75)' },
];

// Draw the card as a 1080×1350 picture (web) so it shares like a post, not plain text.
async function renderPng(ayah, look, withArabic) {
  const W = 1080, H = 1350, cv = document.createElement('canvas');
  cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await document.fonts.ready; } catch {}
  const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, look.bg[0]); g.addColorStop(1, look.bg[1]);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  [[300, 330, look.glow[0]], [760, 520, look.glow[1]]].forEach(([cx, cy, col]) => {
    const r = x.createRadialGradient(cx, cy, 0, cx, cy, 520); r.addColorStop(0, col); r.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = r; x.fillRect(0, 0, W, H);
  });
  const wrap = (text, font, maxW, rtl) => {
    x.font = font; x.direction = rtl ? 'rtl' : 'ltr';
    const words = text.split(' '); const lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  };
  // Fit the text: shrink until everything sits between the header and footer.
  let arSize = 64, enSize = 44, ar = [], en = [];
  for (;;) {
    ar = withArabic ? wrap(ayah.arabic, `${arSize}px Amiri_400Regular, Amiri, serif`, W - 180, true) : [];
    en = wrap(`“${ayah.english}”`, `${enSize}px Fraunces_500Medium, Georgia, serif`, W - 200, false);
    const h = ar.length * arSize * 1.75 + (ar.length ? 50 : 0) + en.length * enSize * 1.45;
    if (h < H - 470 || enSize <= 26) break; arSize -= 4; enSize -= 3;
  }
  x.textAlign = 'center';
  x.font = '600 26px Inter_600SemiBold, Inter, sans-serif'; x.fillStyle = look.ar; x.direction = 'ltr';
  x.fillText('A Y A H   F O R   T O D A Y', W / 2, 170);
  const total = ar.length * arSize * 1.75 + (ar.length ? 50 : 0) + en.length * enSize * 1.45;
  let y = Math.max(260, (H - total) / 2);
  x.fillStyle = look.ar; x.direction = 'rtl'; x.font = `${arSize}px Amiri_400Regular, Amiri, serif`;
  ar.forEach((l) => { y += arSize * 1.75; x.fillText(l, W / 2, y); });
  if (ar.length) y += 50;
  x.direction = 'ltr'; x.fillStyle = look.en; x.font = `${enSize}px Fraunces_500Medium, Georgia, serif`;
  en.forEach((l) => { y += enSize * 1.45; x.fillText(l, W / 2, y); });
  x.fillStyle = look.mute; x.font = '500 30px Inter_500Medium, Inter, sans-serif'; x.fillText(ayah.ref, W / 2, H - 170);
  x.fillStyle = look.ar; x.fillRect(W / 2 - 30, H - 135, 60, 3);
  x.fillStyle = look.mute; x.font = '400 26px Inter_400Regular, Inter, sans-serif'; x.fillText('Beyond the Ayah · bta.thedifferencedigital.com', W / 2, H - 80);
  return new Promise((res) => cv.toBlob(res, 'image/png'));
}

export default function ShareCard({ ayah, visible, onClose }) {
  const { width } = useWindowDimensions();
  const [look, setLook] = useState(C.status === 'dark' ? LOOKS[1] : LOOKS[0]);
  const [withArabic, setWithArabic] = useState(true);
  const [busy, setBusy] = useState('');
  if (!ayah) return null;
  const w = Math.min(width - 48, 360);
  const textShare = () => Share.share({ message: `${ayah.arabic}\n\n“${ayah.english}”\n— ${ayah.ref}\n\nBeyond the Ayah · https://bta.thedifferencedigital.com` }).catch(() => {});
  const go = async (save) => {
    if (Platform.OS !== 'web') return textShare(); // picture sharing comes with the installed app
    setBusy(save ? 'save' : 'share');
    try {
      const blob = await renderPng(ayah, look, withArabic);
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
            <LinearGradient colors={look.bg} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={[st.card, { width: w, height: w * 1.25 }]}>
              <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1080 1350" preserveAspectRatio="none" pointerEvents="none">
                <Defs>{look.glow.map((c, i) => <RadialGradient key={i} id={`sg${i}`} cx={i ? 760 : 300} cy={i ? 520 : 330} r={520} gradientUnits="userSpaceOnUse"><Stop offset="0" stopColor={c.replace(/rgba\((\d+),(\d+),(\d+),[^)]+\)/, 'rgb($1,$2,$3)')} stopOpacity={parseFloat(c.split(',')[3])} /><Stop offset="1" stopColor="#000" stopOpacity="0" /></RadialGradient>)}</Defs>
                <Rect width="1080" height="1350" fill="url(#sg0)" /><Rect width="1080" height="1350" fill="url(#sg1)" />
              </Svg>
              <Text style={{ fontFamily: F.semi, fontSize: 9, letterSpacing: 3, color: look.ar }}>AYAH FOR TODAY</Text>
              <View style={{ flex: 1, justifyContent: 'center', width: '100%' }}>
                {withArabic && <Text style={{ fontFamily: F.arabic, color: look.ar, fontSize: ayah.arabic.length > 160 ? 15 : 20, lineHeight: ayah.arabic.length > 160 ? 30 : 38, textAlign: 'center', writingDirection: 'rtl' }}>{ayah.arabic}</Text>}
                <Text style={{ fontFamily: F.display, color: look.en, fontSize: ayah.english.length > 220 ? 12 : 15, lineHeight: ayah.english.length > 220 ? 18 : 22, textAlign: 'center', marginTop: withArabic ? 12 : 0 }}>“{ayah.english}”</Text>
              </View>
              <Text style={{ fontFamily: F.medium, fontSize: 11, color: look.mute }}>{ayah.ref}</Text>
              <View style={{ width: 22, height: 1.5, backgroundColor: look.ar, marginVertical: 8 }} />
              <Text style={{ fontFamily: F.body, fontSize: 9, color: look.mute }}>Beyond the Ayah</Text>
            </LinearGradient>
            <Text style={st.label}>Style</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {LOOKS.map((l) => (
                <Pressable key={l.id} onPress={() => setLook(l)} accessibilityRole="radio" accessibilityState={{ checked: look.id === l.id }} accessibilityLabel={l.name} style={{ alignItems: 'center', gap: 6 }}>
                  <LinearGradient colors={l.bg} style={[st.swatch, look.id === l.id && { borderColor: C.gold, borderWidth: 2 }]} />
                  <Text style={{ fontFamily: F.medium, fontSize: 12, color: look.id === l.id ? C.gold : C.muted }}>{l.name}</Text>
                </Pressable>
              ))}
            </View>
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
  card: { borderRadius: 20, padding: 22, alignItems: 'center' },
  label: { fontFamily: F.semi, fontSize: 12, letterSpacing: 1.5, color: C.muted, marginTop: 20, marginBottom: 10, textTransform: 'uppercase' },
  swatch: { width: 54, height: 54, borderRadius: 16, borderWidth: 1, borderColor: C.line },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  btn: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
});
