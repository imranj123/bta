import data from './catalog.json';
import index from './quran-index.json';

export const AUDIO_BASE = data.audioBase;
export const surahIndex = index.surahs;
export const juzIndex = index.juz;
export const covers = { '001': require('../assets/cover-001.jpg') };
// Per-ayah artwork; lesson artwork (for lessons not tied to one ayah) can be added here by lesson id.
export const ayahArt = {
  '001': [null, require('../assets/001-ayah-1.jpg'), require('../assets/001-ayah-2.jpg'), require('../assets/001-ayah-3.jpg'),
    require('../assets/001-ayah-4.jpg'), require('../assets/001-ayah-5.jpg'), require('../assets/001-ayah-6.jpg'), require('../assets/001-ayah-7.jpg')],
};
export const lessonArt = { '001': {
  '02': require('../assets/001-lesson-02.jpg'), '03': require('../assets/001-lesson-03.jpg'),
  '04': require('../assets/001-lesson-04.jpg'), '12': require('../assets/001-lesson-12.jpg'),
} };
export function artFor(surahNo, lesson, ayah) {
  const s = String(surahNo).padStart(3, '0');
  if (lesson && lessonArt[s]?.[lesson.id]) return lessonArt[s][lesson.id];
  const a = ayah || lesson?.ayahs?.[0];
  return (a && ayahArt[s]?.[a]) || covers[s];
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
