// Anonymous usage: which lessons and adhkar are used. No names, emails or account ids are sent.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

// Cloudflare Web Analytics site token (Cloudflare → Analytics & Logs → Web Analytics). Empty = off.
export const CF_BEACON_TOKEN = 'c9bc367818fa4c58b54ac8d123c6a329';

let device = null;
export async function deviceId() {
  if (device) return device;
  try {
    device = await AsyncStorage.getItem('bta.anon');
    if (!device) { device = Math.random().toString(36).slice(2) + Date.now().toString(36); await AsyncStorage.setItem('bta.anon', device); }
  } catch { device = 'unknown'; }
  return device;
}

export async function track(event, item, extra = {}) {
  try {
    await supabase.from('plays').insert({ event, item, platform: Platform.OS, device: await deviceId(), ...extra });
  } catch {}
}

export function startWebAnalytics() {
  if (Platform.OS !== 'web' || !CF_BEACON_TOKEN || typeof document === 'undefined') return;
  if (document.querySelector('script[data-cf-beacon]')) return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_BEACON_TOKEN }));
  document.head.appendChild(s);
}
