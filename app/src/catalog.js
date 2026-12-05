import data from './catalog.json';
import index from './quran-index.json';

export const AUDIO_BASE = data.audioBase;
export const surahIndex = index.surahs;
export const juzIndex = index.juz;
// Artwork is served from bta.thedifferencedigital.com/art/ (JPGs uploaded via cPanel):
//   <surah>.jpg, <surah>-ayah-<n>.jpg, <surah>-lesson-<id>.jpg
// Media lives in Cloudflare R2 (bucket: beyond-the-ayah).
export const MEDIA_BASE = 'https://pub-b733805ea310402eaacba76cf02e66da.r2.dev';
export const ART_BASE = `${MEDIA_BASE}/art`;
const art = (name) => ({ uri: `${ART_BASE}/${name}.jpg` });
// Surahs whose cover <surah>.jpg is on the server. Others show a generated placeholder.
export const covers = { '001': art('001') };
// Lessons not tied to one ayah that have their own artwork.
export const lessonArt = { '001': ['02', '03', '04', '12'] };
// Highest ayah number that has <surah>-ayah-<n>.jpg on the server.
const ayahCount = { '001': 7 };
export function artFor(surahNo, lesson, ayah) {
  const s = String(surahNo).padStart(3, '0');
  if (lesson && lessonArt[s]?.includes(lesson.id)) return art(`${s}-lesson-${lesson.id}`);
  const a = ayah || lesson?.ayahs?.[0];
  if (a && a <= (ayahCount[s] || 0)) return art(`${s}-ayah-${a}`);
  return covers[s] || null;
}
export const liveSurahs = Object.fromEntries(data.surahs.map((s) => [s.surah, s]));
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
export function playableLessons(surah) {
  return surah.lessons.filter((l) => l.hasAudio).map((l) => lessonTrack(surah, l));
}
