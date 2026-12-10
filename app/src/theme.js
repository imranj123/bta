import { Appearance, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DARK = {
  bg: '#0B0C10', surface: '#15161C', surface2: '#1D1E26', line: '#2A2C34', lineSoft: '#1C1D24',
  text: '#F2EFE8', muted: '#A3A0A8', faint: '#8E8B94', gold: '#E6C17A', goldSoft: '#F3D9A4',
  onGold: '#14110B', plum: '#3B2F52', plumDeep: '#1B1B26', ok: '#6FBFA0',
  card: '#1D1C27', cardLine: '#2E2C3C', tab: '#0F1015', tabLine: '#1F2027', mini: '#1D1E26', miniLine: '#2E3039',
  fadeTo: '#100E16', clear: 'rgba(11,12,16,0)', playerMid: '#17161F', track: '#2E2C3C', beadOff: '#2A2838', beadMark: '#4A4560',
  core: ['#3A2F4F', '#1C1826', '#14121B'], numInk: '#F3D9A4', status: 'light',
};
const LIGHT = {
  bg: '#FBF6EC', surface: '#FFFFFF', surface2: '#F4ECDD', line: '#E6DBC8', lineSoft: '#EFE6D6',
  text: '#2B2118', muted: '#6E6152', faint: '#8A7D6D', gold: '#A8721F', goldSoft: '#8B5A14',
  onGold: '#FFFFFF', plum: '#EADFF0', plumDeep: '#F6EFE6', ok: '#2F8A68',
  card: '#FFFFFF', cardLine: '#E6DBC8', tab: '#FFFDF8', tabLine: '#E9E0CF', mini: '#FFFFFF', miniLine: '#E6DBC8',
  fadeTo: '#F6EEDF', clear: 'rgba(251,246,236,0)', playerMid: '#F6EFE6', track: '#E6DBC8', beadOff: '#E3D7C2', beadMark: '#C9B89B',
  core: ['#FFFFFF', '#F8F0E2', '#F1E6D2'], numInk: '#8B5A14', status: 'dark',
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
