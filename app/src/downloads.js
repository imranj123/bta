import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'bta.downloads';
export const canDownload = Platform.OS !== 'web';

async function fs() { return require('expo-file-system'); }

export async function loadDownloads() {
  try { return JSON.parse((await AsyncStorage.getItem(KEY)) || '{}'); } catch { return {}; }
}
export async function downloadTrack(track, map) {
  const { File, Directory, Paths } = await fs();
  const dir = new Directory(Paths.document, 'audio');
  if (!dir.exists) dir.create({ intermediates: true });
  const dest = new File(dir, `${track.key}.mp3`);
  if (dest.exists) dest.delete();
  const file = await File.downloadFileAsync(track.url, dest);
  const next = { ...map, [track.key]: file.uri };
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
export async function removeTrack(track, map) {
  const { File } = await fs();
  try { const f = new File(map[track.key]); if (f.exists) f.delete(); } catch {}
  const next = { ...map }; delete next[track.key];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
