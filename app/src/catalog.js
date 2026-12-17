import bundled from './catalog.json';
import AsyncStorage from '@react-native-async-storage/async-storage';
import index from './quran-index.json';

export const surahIndex = index.surahs;
import { getReciter, reciterLabel } from './reciters';
const CDN = 'https://cdn.islamic.network/quran';
const firstAyah = (() => { const f = [0]; let n = 0; for (const s of index.surahs) { f.push(n + 1); n += s.ayahs; } return f; })();
export const globalAyah = (surah, ayah) => firstAyah[surah] + ayah - 1;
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
  const r = getReciter();
  // One ayah in the chosen reciter's voice when the CDN has it; otherwise our own Mishary files.
  if (ayah && r.id !== 'alafasy' && r.ayah) {
    return { key: `${s}-r-${a}-${r.id}`, kind: 'recitation', surah: surah.surah, title: `Ayah ${ayah} recitation`, subtitle: reciterLabel(r),
      url: `${CDN}/audio/128/${r.ayah}/${globalAyah(surah.surah, ayah)}.mp3`, cover: artFor(surah.surah, null, ayah), ayahs: [ayah] };
  }
  return {
    key: `${s}-r-${a}`, kind: 'recitation', surah: surah.surah,
    title: ayah ? `Ayah ${ayah} recitation` : `${surah.name} · full recitation`,
    subtitle: 'Mishary Rashid Alafasy', url: `${AUDIO_BASE}/${s}/recitation/alafasy/${a}.mp3`,
    cover: artFor(surah.surah, null, ayah), ayahs: ayah ? [ayah] : [],
  };
}
// The whole surah in the chosen reciter's voice: one file, or a queue of ayahs for ayah-by-ayah reciters.
export function surahRecitation(n) {
  const meta = surahIndex[n - 1];
  const live = liveSurahs[n];
  const r = getReciter();
  const cover = covers[pad(n)] || null;
  if (r.id === 'alafasy' && live && live.hasRecitation) return [recitationTrack(live)];
  if (r.full) {
    return [{ key: `${pad(n)}-r-full-${r.id}`, kind: 'recitation', surah: n, surahName: meta.name, title: `${meta.name} · full recitation`,
      subtitle: reciterLabel(r), url: `${CDN}/audio-surah/128/${r.full}/${n}.mp3`, cover, ayahs: [] }];
  }
  return Array.from({ length: meta.ayahs }, (_, i) => ({ key: `${pad(n)}-r-${pad(i + 1)}-${r.id}`, kind: 'recitation', surah: n, surahName: meta.name,
    title: `${meta.name} · Ayah ${i + 1}`, subtitle: reciterLabel(r), url: `${CDN}/audio/128/${r.ayah}/${globalAyah(n, i + 1)}.mp3`, cover, ayahs: [i + 1] }));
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
    url: `${AUDIO_BASE}/seerah/s${season.season}/${ep.id}.mp3${ep.v ? `?v=${ep.v}` : ''}`, cover: slideUri(season.season, ep.id, 1),
    slides: (ep.slides || []).map((sl) => ({ at: sl.at, source: slideUri(season.season, ep.id, sl.n) })), ayahs: [],
  };
}
export function playableEpisodes(season) {
  return season.episodes.filter((e) => e.hasAudio).map((e) => seerahTrack(season, e));
}
