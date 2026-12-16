import { Appearance, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DARK = {
  bg: '#0A0A0F', surface: '#15151C', surface2: '#1D1D26', line: 'rgba(255,255,255,0.14)', lineSoft: 'rgba(255,255,255,0.08)',
  text: '#FFFFFF', muted: 'rgba(255,255,255,0.8)', faint: 'rgba(255,255,255,0.62)', gold: '#F6E7B0', goldSoft: '#FFFFFF',
  onGold: '#14110B', plum: '#1E2A55', plumDeep: '#12121A', ok: '#6FBFA0', accent: '#3B6BF0', accentSoft: '#BED4FF',
  card: 'rgba(255,255,255,0.07)', cardLine: 'rgba(255,255,255,0.14)', tab: 'rgba(22,22,30,0.62)', tabLine: 'rgba(255,255,255,0.14)', mini: 'rgba(26,26,34,0.88)', miniLine: 'rgba(255,255,255,0.14)',
  fadeTo: '#0A0A0F', clear: 'rgba(10,10,15,0)', playerMid: '#11111A', track: 'rgba(255,255,255,0.2)', beadOff: 'rgba(255,255,255,0.16)', beadMark: 'rgba(255,255,255,0.4)',
  core: ['#1E2A55', '#141428', '#0E0E18'], numInk: '#FFFFFF', pill: 'rgba(0,0,0,0.55)', pillIcon: '#FFFFFF',
  glow: ['#2E60EB', '#BED4FF', '#1432AA'], ray: '#E1EBFF', status: 'light',
};
const LIGHT = {
  bg: '#EFF6F2', surface: '#FFFFFF', surface2: '#E3EFE8', line: 'rgba(0,0,0,0.08)', lineSoft: 'rgba(0,0,0,0.05)',
  text: '#13201A', muted: '#45564D', faint: '#65766D', gold: '#0B6E4A', goldSoft: '#0B6E4A',
  onGold: '#FFFFFF', plum: '#D8EBE1', plumDeep: '#E8F2EC', ok: '#0B6E4A', accent: '#0E8A5C', accentSoft: '#0A3F2B',
  card: 'rgba(255,255,255,0.78)', cardLine: 'rgba(0,0,0,0.07)', tab: 'rgba(255,255,255,0.9)', tabLine: 'rgba(0,0,0,0.08)', mini: '#FFFFFF', miniLine: 'rgba(0,0,0,0.08)',
  fadeTo: '#EFF6F2', clear: 'rgba(239,246,242,0)', playerMid: '#E3EFE8', track: '#CFE0D6', beadOff: '#D5E4DB', beadMark: '#9DBFAE',
  core: ['#FFFFFF', '#EEF6F1', '#E2EEE7'], numInk: '#0B6E4A', pill: '#0B6E4A', pillIcon: '#FFFFFF',
  glow: ['#0E8A5C', '#0A3F2B', '#0B6E4A'], ray: '#FFFFFF', status: 'dark',
};

const KEY = 'bta.theme';
export const C = { ...DARK };
export let themeChoice = 'dark'; // 'dark' | 'light' | 'system'

function resolve(choice) {
  if (choice === 'system') return Appearance.getColorScheme() === 'light' ? LIGHT : DARK;
  return choice === 'light' ? LIGHT : DARK;
}
function apply(choice) { themeChoice = choice; Object.assign(C, resolve(choice)); }

// Called once before any screen loads, so every stylesheet is built with the right colours.
export async function loadTheme() {
  let choice = 'dark';
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') choice = localStorage.getItem(KEY) || 'dark';
    else choice = (await AsyncStorage.getItem(KEY)) || 'dark';
  } catch {}
  apply(choice);
}

// Save and restart the UI so every screen picks the new colours.
export async function setTheme(choice) {
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') localStorage.setItem(KEY, choice);
    await AsyncStorage.setItem(KEY, choice);
  } catch {}
  if (Platform.OS === 'web' && typeof window !== 'undefined') { window.location.reload(); return; }
  try { const Updates = require('expo-updates'); await Updates.reloadAsync(); return; } catch {}
  try { require('react-native').DevSettings.reload(); } catch {}
}

export const F = {
  body: 'Inter_400Regular', medium: 'Inter_500Medium', semi: 'Inter_600SemiBold',
  display: 'Fraunces_500Medium', arabic: 'Amiri_400Regular',
};
