import data from './catalog.json';
import index from './quran-index.json';

export const AUDIO_BASE = data.audioBase;
export const surahIndex = index.surahs;
export const juzIndex = index.juz;
export const covers = { '001': require('../assets/cover-001.jpg') };
export const liveSurahs = Object.fromEntries(data.surahs.map((s) => [s.surah, s]));
const pad = (n) => String(n).padStart(3, '0');

export function lessonTrack(surah, lesson) {
  const s = pad(surah.surah);
  return {
    key: `${s}-t-${lesson.id}`, kind: 'tafsir', surah: surah.surah, lessonId: lesson.id,
    title: lesson.title, subtitle: `${surah.name} · ${lesson.label}`,
    url: `${AUDIO_BASE}/${s}/tafsir/${lesson.id}.mp3`, cover: covers[s], ayahs: lesson.ayahs,
  };
}
export function recitationTrack(surah, ayah) {
  const s = pad(surah.surah);
  const a = ayah ? pad(ayah) : 'full';
  return {
    key: `${s}-r-${a}`, kind: 'recitation', surah: surah.surah,
    title: ayah ? `Ayah ${ayah} recitation` : `${surah.name} · full recitation`,
    subtitle: 'Mishary Rashid Alafasy', url: `${AUDIO_BASE}/${s}/recitation/alafasy/${a}.mp3`,
    cover: covers[s], ayahs: ayah ? [ayah] : [],
  };
}
export function playableLessons(surah) {
  return surah.lessons.filter((l) => l.hasAudio).map((l) => lessonTrack(surah, l));
}
