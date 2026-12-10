import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { loadDownloads, downloadTrack, removeTrack } from './downloads';
import { track } from './analytics';

const Ctx = createContext(null);
export const usePlayer = () => useContext(Ctx);

export function PlayerProvider({ children }) {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [rate, setRateState] = useState(1);
  const [downloads, setDownloads] = useState({});
  const [busy, setBusy] = useState({});
  const current = queue[index] || null;
  const ended = useRef(false);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    loadDownloads().then(setDownloads);
  }, []);

  const trackEvent = (e, k, x) => track(e, k, x);
  const load = (track, autoplay = true) => {
    const uri = downloads[track.key] || track.url;
    player.replace({ uri });
    player.setPlaybackRate?.(rate);
    if (autoplay) player.play();
    if (Platform.OS !== 'web') {
      try { player.setActiveForLockScreen(true, { title: track.title, artist: track.subtitle, albumTitle: 'Beyond the Ayah' }); } catch {}
    }
    AsyncStorage.setItem('bta.last', JSON.stringify(track)).catch(() => {});
    trackEvent('play', track.key, { kind: track.kind });
  };

  const playQueue = (tracks, i = 0) => { setQueue(tracks); setIndex(i); load(tracks[i]); };
  const go = (d) => {
    const i = index + d;
    if (i < 0 || i >= queue.length) return;
    setIndex(i); load(queue[i]);
  };

  useEffect(() => {
    if (status.didJustFinish && !ended.current) { ended.current = true; if (current) track('complete', current.key, { kind: current.kind }); go(1); }
    if (!status.didJustFinish) ended.current = false;
  }, [status.didJustFinish]);

  const value = useMemo(() => ({
    current, queue, index, status, rate, downloads, busy,
    playQueue,
    toggle: () => (status.playing ? player.pause() : player.play()),
    seekBy: (s) => player.seekTo(Math.max(0, (status.currentTime || 0) + s)),
    seekTo: (s) => player.seekTo(s),
    next: () => go(1), prev: () => go(-1),
    cycleRate: () => {
      const r = { 1: 1.25, 1.25: 1.5, 1.5: 0.75, 0.75: 1 }[rate];
      setRateState(r); player.setPlaybackRate?.(r);
    },
    download: async (t) => {
      setBusy((b) => ({ ...b, [t.key]: true }));
      try { setDownloads(await downloadTrack(t, downloads)); } finally { setBusy((b) => ({ ...b, [t.key]: false })); }
    },
    downloadAll: async (tracks) => {
      let map = downloads;
      for (const t of tracks) {
        if (map[t.key]) continue;
        setBusy((b) => ({ ...b, [t.key]: true }));
        try { map = await downloadTrack(t, map); setDownloads(map); } finally { setBusy((b) => ({ ...b, [t.key]: false })); }
      }
    },
    remove: async (t) => setDownloads(await removeTrack(t, downloads)),
  }), [current, queue, index, status, rate, downloads, busy]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
