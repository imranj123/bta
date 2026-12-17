import { useEffect, useState } from 'react';
// Lets a screen hide the bottom tab bar (e.g. during Tawaf) without prop drilling.
let value = false; const subs = new Set();
export function setImmersive(v) { if (v !== value) { value = v; subs.forEach((f) => f(v)); } }
export function useImmersive() { const [v, setV] = useState(value); useEffect(() => { subs.add(setV); return () => subs.delete(setV); }, []); return v; }
