// Islamic date for the home page. Uses the Umm al-Qura calendar; countries that go by their own moon sighting are
// usually a day behind it, and anyone can shift the date by a day or two to match their local announcement.
import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY = 'bta.hijriShift';
const MONTHS = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhul Qa'dah", 'Dhul Hijjah'];
// Sri Lanka: Colombo Grand Mosque began Rajab 1448 on 11 December 2026, one day after Umm al-Qura.
const DAY_BEHIND = ['Asia/Colombo'];

export function defaultShift() {
  try { return DAY_BEHIND.includes(Intl.DateTimeFormat().resolvedOptions().timeZone) ? -1 : 0; } catch { return 0; }
}
export async function loadShift() {
  try { const v = await AsyncStorage.getItem(KEY); return v === null ? defaultShift() : Math.max(-2, Math.min(2, parseInt(v, 10) || 0)); } catch { return defaultShift(); }
}
export const saveShift = (n) => AsyncStorage.setItem(KEY, String(n)).catch(() => {});

export function hijriDate(now, shift) {
  try {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + shift, 12);
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
    if (!f.resolvedOptions().calendar.startsWith('islamic')) return null;
    const get = (t) => parseInt(f.formatToParts(d).find((p) => p.type === t)?.value, 10);
    const m = MONTHS[get('month') - 1];
    return m ? `${get('day')} ${m} ${get('year')}` : null;
  } catch { return null; }
}
