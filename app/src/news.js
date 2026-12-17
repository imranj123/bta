// In-app announcements: ones written in the admin dashboard (announcements.json on our site)
// plus an automatic "New lesson" item whenever a lesson goes live.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { liveSurahs, seerahSeasons } from './catalog';

const URL = Platform.OS === 'web' ? '/announcements.json' : 'https://bta.thedifferencedigital.com/announcements.json';
let items = [];
let read = new Set();
let popped = new Set();
const subs = new Set();
const emit = () => subs.forEach((f) => f());
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const getItems = () => items;
export const unreadCount = () => items.filter((i) => !read.has(i.id)).length;

const load = async (k, d) => { try { const v = await AsyncStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {});

async function lessonNews() {
  const live = [];
  Object.values(liveSurahs).forEach((s) => (s.lessons || []).forEach((l) => l.hasAudio && live.push({ s, l, key: `${s.surah}-${l.id}` })));
  const seen = await load('bta.seenLessons', null);
  let news = await load('bta.lessonNews', []);
  if (seen === null) { save('bta.seenLessons', live.map((x) => x.key)); return news; } // first open: nothing is "new"
  const fresh = live.filter((x) => !seen.includes(x.key));
  if (fresh.length) {
    const now = new Date().toISOString();
    news = fresh.map(({ s, l, key }) => ({ id: 'lesson-' + key, kind: 'lesson', popup: true, date: now, eyebrow: 'New lesson',
      title: l.title, body: `${s.name} · ${l.label}${l.ayahs?.length ? ` · Ayahs ${l.ayahs[0]}–${l.ayahs[l.ayahs.length - 1]}` : ''}. Listen now and reflect on its meaning.`,
      cta: 'Listen now', target: { surah: s.surah } })).concat(news).slice(0, 20);
    save('bta.lessonNews', news); save('bta.seenLessons', live.map((x) => x.key));
  }
  return news;
}

async function seerahNews() {
  const live = [];
  seerahSeasons.forEach((se) => (se.episodes || []).forEach((e) => e.hasAudio && live.push({ se, e, key: `s${se.season}-${e.id}` })));
  const seen = await load('bta.seenSeerah', null);
  let news = await load('bta.seerahNews', []);
  if (seen === null) { save('bta.seenSeerah', live.map((x) => x.key)); return news; } // first time: nothing is "new"
  const fresh = live.filter((x) => !seen.includes(x.key));
  if (fresh.length) {
    const now = new Date().toISOString();
    news = fresh.map(({ se, e, key }) => ({ id: 'seerah-' + key, kind: 'lesson', popup: true, date: now, eyebrow: 'New Seerah episode',
      title: e.title, body: `The Seerah · Season ${se.season} · ${e.label}. ${e.summary || ''}`.trim(),
      cta: 'Listen now', target: { tab: 'Seerah' } })).concat(news).slice(0, 20);
    save('bta.seerahNews', news); save('bta.seenSeerah', live.map((x) => x.key));
  }
  return news;
}

export async function refreshNews() {
  read = new Set(await load('bta.newsRead', [])); popped = new Set(await load('bta.newsPopped', []));
  let remote = [];
  try {
    const r = await fetch(`${URL}?t=${Math.floor(Date.now() / 60000)}`);
    if (r.ok) remote = ((await r.json()).items || []).map((i) => ({ ...i, kind: 'announcement', eyebrow: i.eyebrow || 'Announcement' }));
  } catch {}
  const lessons = await lessonNews();
  const seerah = await seerahNews();
  items = [...remote, ...lessons, ...seerah].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  emit();
}
export function markAllRead() { items.forEach((i) => read.add(i.id)); save('bta.newsRead', [...read]); emit(); }
export function nextPopup() { return items.find((i) => i.popup && !popped.has(i.id)) || null; }
export function dismissPopup(id) { popped.add(id); read.add(id); save('bta.newsPopped', [...popped]); save('bta.newsRead', [...read]); emit(); }
