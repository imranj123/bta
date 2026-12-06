import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY = 'bta.adhkar';
export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export async function loadProgress() {
  try { return JSON.parse((await AsyncStorage.getItem(KEY)) || '{}'); } catch { return {}; }
}
// progress: { 'YYYY-M-D': { morning: { idx, counts: {id: n}, done } , evening: {...}, night: {...} } }
export async function saveSession(all, session, state) {
  const d = today();
  const next = { ...all, [d]: { ...(all[d] || {}), [session]: state } };
  // keep the last 60 days only
  const keys = Object.keys(next).sort((a, b) => new Date(b) - new Date(a));
  for (const k of keys.slice(60)) delete next[k];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
export function streak(all) {
  let n = 0; const d = new Date();
  if (!all[today(d)]?.morning?.done && !all[today(d)]?.evening?.done) d.setDate(d.getDate() - 1);
  while (all[today(d)]?.morning?.done || all[today(d)]?.evening?.done) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function currentSession(now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60;
  if (h < 12) return 'morning';
  if (h < 18.25) return 'evening';
  return 'night';
}
export async function bumpSalah(all) {
  const d = today();
  const day = all[d] || {};
  const next = { ...all, [d]: { ...day, salahCount: Math.min(5, (day.salahCount || 0) + 1), salah: undefined } };
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
