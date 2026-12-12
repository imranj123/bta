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
  const pendingSeek = useRef(0);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    loadDownloads().then(setDownloads);
  }, []);

  const trackEvent = (e, k, x) => track(e, k, x);
  const load = (track, autoplay = true) => {
    const uri = downloads[track.key] || track.url;
    player.replace({ uri });
    pendingSeek.current = track.startAt || 0;
    if (track.startAt) delete track.startAt; // resume once, then behave normally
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

  // Jump back to where a lesson was paused (e.g. after hearing an ayah recited), once the file has loaded.
  useEffect(() => {
    if (pendingSeek.current && status.isLoaded && status.duration > 0) {
      const t = pendingSeek.current; pendingSeek.current = 0;
      player.seekTo(Math.min(t, status.duration - 1));
    }
  }, [status.isLoaded, status.duration]);

  useEffect(() => {
    if (status.didJustFinish && !ended.current) { ended.current = true; if (current) track('complete', current.key, { kind: current.kind }); go(1); }
    if (!status.didJustFinish) ended.current = false;
  }, [status.didJustFinish]);

  const value = useMemo(() => ({
    current, queue, index, status, rate, downloads, busy,
    playQueue,
    // Hear one recitation, then carry on the current lesson from the same spot.
    interject: (t) => {
      const onRecitation = current && current.kind === t.kind;
      const rest = queue.slice(onRecitation ? index + 1 : index);
      if (rest[0] && !onRecitation) rest[0] = { ...rest[0], startAt: Math.max(0, (status.currentTime || 0) - 2) };
      playQueue([t, ...rest], 0);
    },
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
