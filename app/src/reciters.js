// Reciters the app can play, all streamed from the Islamic Network CDN (checked: full-surah files for
// "full" reciters, ayah-by-ayah files for "ayah" reciters, whose surahs play as a queue of ayahs).
import AsyncStorage from '@react-native-async-storage/async-storage';

export const RECITERS = [
  { id: 'alafasy', name: 'Mishary Rashid Alafasy', style: 'Murattal', full: 'ar.alafasy', ayah: 'ar.alafasy' },
  { id: 'husary', name: 'Mahmoud Khalil Al-Husary', style: 'Murattal', ayah: 'ar.husary' },
  { id: 'minshawi', name: 'Mohamed Siddiq Al-Minshawi', style: 'Murattal', ayah: 'ar.minshawi' },
  { id: 'minshawimujawwad', name: 'Mohamed Siddiq Al-Minshawi', style: 'Mujawwad', full: 'ar.muhammadsiddiqalminshawimujawwad' },
  { id: 'abdulbasit', name: 'Abdul Basit Abdus-Samad', style: 'Murattal', full: 'ar.abdulbasitmurattal' },
  { id: 'abdulbasitmujawwad', name: 'Abdul Basit Abdus-Samad', style: 'Mujawwad', full: 'ar.abdulbasitmujawwad' },
  { id: 'maher', name: 'Maher Al-Muaiqly', style: 'Murattal', ayah: 'ar.mahermuaiqly' },
  { id: 'shuraim', name: 'Saud Ash-Shuraim', style: 'Murattal', full: 'ar.saudalshuraim' },
  { id: 'shatri', name: 'Abu Bakr Ash-Shatri', style: 'Murattal', ayah: 'ar.shaatree' },
  { id: 'dossari', name: 'Yasser Ad-Dossari', style: 'Murattal', full: 'ar.yasseraldossari' },
  { id: 'qatami', name: 'Nasser Al-Qatami', style: 'Murattal', full: 'ar.nasseralqatami' },
  { id: 'basfar', name: 'Abdullah Basfar', style: 'Murattal', full: 'ar.abdullahbasfar' },
  { id: 'ayyoub', name: 'Muhammad Ayyoub', style: 'Murattal', ayah: 'ar.muhammadayyoub' },
  { id: 'jibreel', name: 'Muhammad Jibreel', style: 'Murattal', ayah: 'ar.muhammadjibreel' },
  { id: 'hudhaify', name: 'Ali Al-Hudhaify', style: 'Murattal', ayah: 'ar.hudhaify' },
  { id: 'juhani', name: 'Abdullah Awad Al-Juhani', style: 'Murattal', full: 'ar.abdullahawadaljuhani' },
  { id: 'ajmi', name: 'Ahmed Al-Ajmi', style: 'Murattal', full: 'ar.ahmedalajmi' },
];

let current = RECITERS[0];
const subs = new Set();
export const getReciter = () => current;
export const subscribeReciter = (f) => { subs.add(f); return () => subs.delete(f); };
export async function loadReciter() {
  try { const id = await AsyncStorage.getItem('bta.reciter'); current = RECITERS.find((r) => r.id === id) || RECITERS[0]; } catch {}
  subs.forEach((f) => f());
}
export function setReciter(id) {
  current = RECITERS.find((r) => r.id === id) || RECITERS[0];
  AsyncStorage.setItem('bta.reciter', current.id).catch(() => {});
  subs.forEach((f) => f());
}
export const reciterLabel = (r = current) => `${r.name}${r.style === 'Mujawwad' ? ' (Mujawwad)' : ''}`;
