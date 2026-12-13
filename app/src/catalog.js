import bundled from './catalog.json';
import AsyncStorage from '@react-native-async-storage/async-storage';
import index from './quran-index.json';

export const surahIndex = index.surahs;
export const juzIndex = index.juz;
// Media lives in Cloudflare R2 (bucket: beyond-the-ayah).
export const MEDIA_BASE = 'https://pub-b733805ea310402eaacba76cf02e66da.r2.dev';
export const ART_BASE = `${MEDIA_BASE}/art`;
import { Platform } from 'react-native';
const CATALOG_URL = Platform.OS === 'web' ? 'https://bta.thedifferencedigital.com/catalog.json' : `${MEDIA_BASE}/catalog.json`;
const CACHE_KEY = 'bta.catalog';

// These objects are updated in place when a newer catalogue arrives from R2.
export const liveSurahs = {};
export const covers = {};
export const lessonArt = {};
export const seerahSeasons = [];
const ayahCount = {};
export let AUDIO_BASE = bundled.audioBase;
let version = 0;
const art = (name) => ({ uri: `${ART_BASE}/${name}.jpg` });

function apply(data) {
  if (!data?.surahs || (data.version || 0) < version) return false;
  version = data.version || 0;
  AUDIO_BASE = data.audioBase || AUDIO_BASE;
  for (const k of Object.keys(liveSurahs)) delete liveSurahs[k];
  seerahSeasons.splice(0, seerahSeasons.length, ...(data.seerah || []));
  for (const s of data.surahs) {
    const id = String(s.surah).padStart(3, '0');
    liveSurahs[s.surah] = s;
    if (s.art?.cover) covers[id] = art(id); else delete covers[id];
    lessonArt[id] = s.art?.lessons || [];
    ayahCount[id] = s.art?.ayahs || 0;
  }
  return true;
}
apply(bundled);

// Load the last downloaded catalogue, then check R2 for a newer one. Calls onChange if anything changed.
export async function refreshCatalog(onChange) {
  try {
    const cached = JSON.parse((await AsyncStorage.getItem(CACHE_KEY)) || 'null');
    if (cached && apply(cached)) onChange?.();
  } catch {}
  try {
    const res = await fetch(`${CATALOG_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const fresh = await res.json();
    if ((fresh.version || 0) > version && apply(fresh)) {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
      onChange?.();
    }
  } catch {}
}

export function artFor(surahNo, lesson, ayah) {
  const s = String(surahNo).padStart(3, '0');
  if (lesson && lessonArt[s]?.includes(lesson.id)) return art(`${s}-lesson-${lesson.id}`);
  const a = ayah || lesson?.ayahs?.[0];
  if (a && a <= (ayahCount[s] || 0)) return art(`${s}-ayah-${a}`);
  return covers[s] || null;
}

const pad = (n) => String(n).padStart(3, '0');

export function lessonTrack(surah, lesson) {
  const s = pad(surah.surah);
  return {
    key: `${s}-t-${lesson.id}`, kind: 'tafsir', surah: surah.surah, lessonId: lesson.id,
    title: lesson.title, subtitle: `${surah.name} · ${lesson.label}`,
    url: `${AUDIO_BASE}/${s}/tafsir/${lesson.id}.mp3`, cover: artFor(surah.surah, lesson), ayahs: lesson.ayahs,
  };
}
export function recitationTrack(surah, ayah) {
  const s = pad(surah.surah);
  const a = ayah ? pad(ayah) : 'full';
  return {
    key: `${s}-r-${a}`, kind: 'recitation', surah: surah.surah,
    title: ayah ? `Ayah ${ayah} recitation` : `${surah.name} · full recitation`,
    subtitle: 'Mishary Rashid Alafasy', url: `${AUDIO_BASE}/${s}/recitation/alafasy/${a}.mp3`,
    cover: artFor(surah.surah, null, ayah), ayahs: ayah ? [ayah] : [],
  };
}
// Full-surah recitation for any of the 114 surahs (Mishary Alafasy, streamed from the Islamic Network CDN).
export function fullRecitationTrack(n) {
  const meta = surahIndex[n - 1];
  const live = liveSurahs[n];
  if (live && live.hasRecitation) return recitationTrack(live);
  return {
    key: `${pad(n)}-r-full`, kind: 'recitation', surah: n, surahName: meta.name,
    title: `${meta.name} · full recitation`, subtitle: 'Mishary Rashid Alafasy',
    url: `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${n}.mp3`, cover: covers[pad(n)] || null, ayahs: [],
  };
}
export function playableLessons(surah) {
  return surah.lessons.filter((l) => l.hasAudio).map((l) => lessonTrack(surah, l));
}

// ---- Seerah series ----
export const slideUri = (season, ep, n) => ({ uri: `${ART_BASE}/seerah-s${season}e${ep}-${n}.jpg` });
export function seerahTrack(season, ep) {
  return {
    key: `seerah-s${season.season}-${ep.id}`, kind: 'seerah', season: season.season, epId: ep.id,
    title: ep.title, subtitle: `The Seerah · Season ${season.season} · ${ep.label}`,
    url: `${AUDIO_BASE}/seerah/s${season.season}/${ep.id}.mp3`, cover: slideUri(season.season, ep.id, 1),
    slides: (ep.slides || []).map((sl) => ({ at: sl.at, source: slideUri(season.season, ep.id, sl.n) })), ayahs: [],
  };
}
export function playableEpisodes(season) {
  return season.episodes.filter((e) => e.hasAudio).map((e) => seerahTrack(season, e));
}
