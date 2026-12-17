import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// Real places (approximate, from public maps). Practice mode replaces them with points the user sets.
export const KAABA = { lat: 21.422487, lng: 39.826206 };
export const SAFA = { lat: 21.4217996, lng: 39.8274307 }; // OpenStreetMap
export const MARWA = { lat: 21.4251754, lng: 39.8271276 };

const R = 6371000, rad = (d) => (d * Math.PI) / 180;
export function distance(a, b) {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
// Compass bearing from a to b, 0 = north, clockwise.
export function bearing(a, b) {
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
const wrap = (d) => ((d + 540) % 360) - 180;

// Live GPS position (web). Smooths jumps a little and reports accuracy in metres.
export function usePosition(on) {
  const [pos, setPos] = useState(null);
  const [error, setError] = useState(null);
  const smooth = useRef(null);
  useEffect(() => {
    if (!on) return;
    if (Platform.OS !== 'web' || !navigator.geolocation) { setError('Location is not available on this device.'); return; }
    let lock = null;
    navigator.wakeLock?.request?.('screen').then((l) => { lock = l; }).catch(() => {});
    const id = navigator.geolocation.watchPosition(
      (p) => {
        const raw = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() };
        const s = smooth.current;
        const k = s ? Math.min(0.85, Math.max(0.25, 12 / Math.max(raw.acc, 1))) : 1; // trust accurate fixes more
        const next = s ? { ...raw, lat: s.lat + (raw.lat - s.lat) * k, lng: s.lng + (raw.lng - s.lng) * k } : raw;
        smooth.current = next; setPos(next); setError(null);
      },
      (e) => setError(e.code === 1 ? 'Location permission was denied. Allow it in your browser settings to use Auto.' : 'Waiting for a GPS signal…'),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 },
    );
    return () => { navigator.geolocation.clearWatch(id); lock?.release?.().catch(() => {}); smooth.current = null; };
  }, [on]);
  return { pos, error };
}

// Tawaf: measures how far you have walked anticlockwise around the centre since the last Black Stone.
// 0 = Black Stone line, 270 = Yemeni Corner, 360 = back at the Black Stone.
export function useTawafSweep(pos, centre, running) {
  const [swept, setSwept] = useState(0);
  const last = useRef(null);
  const acc = useRef(0);
  useEffect(() => { if (!running) { last.current = null; } }, [running]);
  useEffect(() => {
    if (!running || !pos || !centre) return;
    if (distance(centre, pos) < 3) return; // too close to the centre to read an angle
    const b = bearing(centre, pos);
    if (last.current == null) { last.current = b; return; }
    const step = -wrap(b - last.current); // anticlockwise = bearing goes down
    last.current = b;
    if (Math.abs(step) > 60) return;      // a GPS jump, ignore
    acc.current = Math.max(0, acc.current + step);
    setSwept(acc.current);
  }, [pos?.t]);
  const reset = (to = 0) => { acc.current = to; setSwept(to); };
  return { swept, reset };
}
