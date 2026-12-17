import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { C, F } from './theme';

const paths = {
  back: <Path d="M15 18l-6-6 6-6" />,
  down: <Path d="M6 9l6 6 6-6" />,
  moon: <><Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /><Path d="M17 3v4M15 5h4" /></>,
  home: <Path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  list: <Path d="M4 6h16M4 12h16M4 18h10" />,
  download: <Path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />,
  user: <><Circle cx="12" cy="8" r="4" /><Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  music: <><Path d="M9 18V5l12-2v13" /><Circle cx="6" cy="18" r="3" /><Circle cx="18" cy="16" r="3" /></>,
  tick: <Path d="M5 12l5 5 9-10" />,
  check: <><Circle cx="12" cy="12" r="9" /><Path d="M8 12l3 3 5-6" /></>,
  prev: <Path d="M19 20L9 12l10-8zM5 19V5" />,
  next: <Path d="M5 4l10 8-10 8zM19 5v14" />,
  search: <><Circle cx="11" cy="11" r="7" /><Path d="M20 20l-4-4" /></>,
  bell: <><Path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><Path d="M10 21a2 2 0 0 0 4 0" /></>,
  beads: <><Circle cx="12" cy="5" r="2" /><Circle cx="6" cy="9" r="2" /><Circle cx="18" cy="9" r="2" /><Circle cx="7" cy="16" r="2" /><Circle cx="17" cy="16" r="2" /><Path d="M12 18v3" /></>,
  chev: <Path d="M9 6l6 6-6 6" />,
  undo: <><Path d="M3 12a9 9 0 1 0 3-6.7" /><Path d="M3 4v5h5" /></>,
  book: <><Path d="M4 19V6a2 2 0 0 1 2-2h5v15H6a2 2 0 0 0-2 2" /><Path d="M20 19V6a2 2 0 0 0-2-2h-5v15h5a2 2 0 0 1 2 2" /></>,
  rewind: <><Path d="M3 12a9 9 0 1 0 3-6.7" /><Path d="M3 4v5h5" /></>,
  share: <><Path d="M12 3v12" /><Path d="M7 8l5-5 5 5" /><Path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></>,
  lock: <><Path d="M6 11h12v9H6z" /><Path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  close: <><Path d="M6 6l12 12M18 6L6 18" /></>,
  kaaba: <><Path d="M4 8l8-4 8 4v9l-8 4-8-4z" /><Path d="M4 8l8 4 8-4M12 12v9" /><Path d="M4 11.5l8 4 8-4" /></>,
  forward: <><Path d="M21 12a9 9 0 1 1-3-6.7" /><Path d="M21 4v5h-5" /></>,
};
export function Icon({ name, size = 22, color = C.text, width = 1.8 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </Svg>
  );
}
export function PlayIcon({ size = 20, color = C.bg }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M8 5v14l11-7z" fill={color} /></Svg>;
}
export function PauseIcon({ size = 20, color = C.bg }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24"><Rect x="6" y="5" width="4" height="14" rx="1" fill={color} /><Rect x="14" y="5" width="4" height="14" rx="1" fill={color} /></Svg>;
}
export function IconButton({ name, onPress, label, style, size, color, children }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6}
      style={({ pressed }) => [s.iconBtn, style, pressed && { opacity: 0.6 }]}>
      {children || <Icon name={name} size={size} color={color} />}
    </Pressable>
  );
}
export function Button({ title, onPress, kind = 'primary', icon, style, disabled }) {
  const primary = kind === 'primary';
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [s.btn, primary ? s.btnPrimary : s.btnGhost, style, (pressed || disabled) && { opacity: 0.7 }]}>
      {icon}
      <Text style={[s.btnText, { color: primary ? C.onGold : C.text }]}>{title}</Text>
    </Pressable>
  );
}
export const fmt = (t = 0) => {
  t = Math.max(0, Math.floor(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
export const T = StyleSheet.create({
  h1: { fontFamily: F.display, fontSize: 28, color: C.text },
  h2: { fontFamily: F.semi, fontSize: 17, color: C.text },
  body: { fontFamily: F.body, fontSize: 14, color: C.text },
  muted: { fontFamily: F.body, fontSize: 13, color: C.muted },
  small: { fontFamily: F.body, fontSize: 12, color: C.faint },
  eyebrow: { fontFamily: F.semi, fontSize: 11, letterSpacing: 1.2, color: C.gold, textTransform: 'uppercase' },
  arabic: { fontFamily: F.arabic, color: C.goldSoft, writingDirection: 'rtl' },
});
const s = StyleSheet.create({
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  btn: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20 },
  btnPrimary: { backgroundColor: C.gold },
  btnGhost: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  btnText: { fontFamily: F.semi, fontSize: 15 },
});
