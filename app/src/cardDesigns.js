// Colours and Islamic designs for the shareable ayah card. Everything is drawn on a 1080×1350 canvas.
const W = 1080, H = 1350;

export const LOOKS = [
  { id: 'night', name: 'Night', bg: ['#0E1A3D', '#0A0A0F'], glow: ['rgba(46,96,235,0.70)', 'rgba(190,212,255,0.28)'], ar: '#FFFFFF', en: '#FFFFFF', mute: 'rgba(255,255,255,0.78)', ac: '#E9CF94' },
  { id: 'emerald', name: 'Emerald', bg: ['#0B3D2A', '#07130E'], glow: ['rgba(18,168,112,0.55)', 'rgba(127,224,181,0.20)'], ar: '#FFFFFF', en: '#FFFFFF', mute: 'rgba(255,255,255,0.78)', ac: '#E9CF94' },
  { id: 'gold', name: 'Black gold', bg: ['#1C1710', '#0B0A08'], glow: ['rgba(190,140,50,0.38)', 'rgba(240,205,130,0.16)'], ar: '#F3DDA8', en: '#FBF4E4', mute: 'rgba(243,221,168,0.80)', ac: '#E0B45C' },
  { id: 'maroon', name: 'Maroon', bg: ['#4A1020', '#1A060B'], glow: ['rgba(190,40,70,0.48)', 'rgba(255,170,150,0.18)'], ar: '#FFFFFF', en: '#FFF4EE', mute: 'rgba(255,240,232,0.80)', ac: '#EBC384' },
  { id: 'teal', name: 'Teal', bg: ['#06434C', '#04171C'], glow: ['rgba(20,170,185,0.50)', 'rgba(160,240,235,0.18)'], ar: '#FFFFFF', en: '#FFFFFF', mute: 'rgba(255,255,255,0.78)', ac: '#F0D08C' },
  { id: 'plum', name: 'Plum', bg: ['#33184F', '#120A1E'], glow: ['rgba(140,70,215,0.50)', 'rgba(240,180,255,0.18)'], ar: '#FFFFFF', en: '#FFFFFF', mute: 'rgba(255,255,255,0.78)', ac: '#EBC9A0' },
  { id: 'terra', name: 'Desert', bg: ['#8A3F1F', '#34140A'], glow: ['rgba(240,140,60,0.45)', 'rgba(255,215,150,0.22)'], ar: '#FFFFFF', en: '#FFF6EA', mute: 'rgba(255,244,228,0.84)', ac: '#FFD893' },
  { id: 'light', name: 'Mint', bg: ['#E3F1E9', '#F6FAF7'], glow: ['rgba(14,138,92,0.22)', 'rgba(127,224,181,0.30)'], ar: '#0B6E4A', en: '#13201A', mute: '#45564D', ac: '#0E8A5C' },
  { id: 'sand', name: 'Parchment', bg: ['#F6EAD0', '#FBF6EA'], glow: ['rgba(214,160,70,0.24)', 'rgba(255,225,170,0.40)'], ar: '#6B3F12', en: '#2E2114', mute: '#66543C', ac: '#A8742A' },
  { id: 'sky', name: 'Sky', bg: ['#DCEBFA', '#F7FAFE'], glow: ['rgba(60,130,220,0.22)', 'rgba(160,205,255,0.35)'], ar: '#153E75', en: '#14233A', mute: '#465A75', ac: '#2F6DB5' },
  { id: 'rose', name: 'Rose', bg: ['#FBE3E4', '#FFF8F6'], glow: ['rgba(215,90,110,0.20)', 'rgba(255,190,180,0.35)'], ar: '#8A2340', en: '#33161F', mute: '#70505A', ac: '#B8496A' },
];

const f = (n) => n.toFixed(1);
const poly = (pts) => 'M' + pts.map(([a, b]) => `${f(a)},${f(b)}`).join('L') + 'Z';
const at = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
// A star with n points; k is how deep the notches go.
const star = (cx, cy, r, n, k, rot = -Math.PI / 2) => poly(Array.from({ length: n * 2 }, (_, i) => at(cx, cy, i % 2 ? r * k : r, rot + (i * Math.PI) / n)));
// Woven star: n points on a circle joined every "step" points, as in girih strapwork.
const woven = (cx, cy, r, n, step) => Array.from({ length: n }, (_, i) => { const a = at(cx, cy, r, (i * 2 * Math.PI) / n - Math.PI / 2), b = at(cx, cy, r, ((i + step) * 2 * Math.PI) / n - Math.PI / 2); return `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; }).join('');
const ring = (cx, cy, r) => `M${cx - r},${cy}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0Z`;
const box = (m) => `M${m},${m}H${W - m}V${H - m}H${m}Z`;
const KH = 0.7654; // eight-pointed khatam

// Eight-pointed stars touching tip to tip, which leaves the classic crosses between them.
function lattice(s, strength) {
  const out = [];
  for (let j = 0; j <= Math.ceil(H / s); j++) for (let i = 0; i <= Math.ceil(W / s); i++) {
    const cx = i * s, cy = j * s + (H % s) / 2 - s / 2;
    const d = Math.hypot((cx - W / 2) / (W * 0.62), (cy - H / 2) / (H * 0.56)); // fades behind the words
    const o = strength(Math.min(1, d)); if (o < 0.02) continue;
    out.push({ d: star(cx, cy, s / 2, 8, KH) + star(cx, cy, s * 0.27, 8, KH, -Math.PI / 2 + Math.PI / 8), w: 2, o });
  }
  return out;
}
const arch = (m, top) => `M${m},${H - m}V480C${m},300 ${300 + m * 0.3},235 540,${top}C${780 - m * 0.3},235 ${W - m},300 ${W - m},480V${H - m}Z`;
function lantern(cx, drop, k) {
  const y = drop, p = (a, b) => `${f(cx + a * k)},${f(y + b * k)}`;
  return [
    { d: `M${cx},0L${p(0, -52)}`, w: 2.5, o: 0.7 },
    { d: ring(cx, y - 44 * k, 8 * k), w: 2.5, o: 0.9 },
    { d: `M${p(-34, 0)}C${p(-32, -22)} ${p(-8, -24)} ${p(0, -38)}C${p(8, -24)} ${p(32, -22)} ${p(34, 0)}Z`, fill: true, o: 0.9 },
    { d: `M${p(-40, 4)}L${p(40, 4)}L${p(52, 50)}L${p(34, 118)}L${p(-34, 118)}L${p(-52, 50)}Z`, w: 3.5, o: 0.95 },
    { d: `M${p(-40, 4)}L${p(40, 4)}L${p(52, 50)}L${p(34, 118)}L${p(-34, 118)}L${p(-52, 50)}Z`, fill: true, o: 0.16 },
    { d: star(cx, y + 60 * k, 30 * k, 8, KH), fill: true, o: 0.75 },
    { d: `M${p(-34, 122)}L${p(34, 122)}L${p(22, 136)}L${p(-22, 136)}Z`, fill: true, o: 0.9 },
    { d: `M${p(0, 136)}L${p(0, 164)}`, w: 2.5, o: 0.8 },
  ];
}
const dome = (cx, base, r, h) => `M${cx - r},${base}V${base - h}C${cx - r * 1.12},${base - h - r * 0.75} ${cx - r * 0.3},${base - h - r * 1.05} ${cx},${base - h - r * 1.5}C${cx + r * 0.3},${base - h - r * 1.05} ${cx + r * 1.12},${base - h - r * 0.75} ${cx + r},${base - h}V${base}Z`;
const minaret = (cx, base, w, h) => `M${cx - w},${base}V${base - h}H${cx - w * 1.6}V${base - h - 14}H${cx - w * 0.8}V${base - h - 64}L${cx},${base - h - 128}L${cx + w * 0.8},${base - h - 64}V${base - h - 14}H${cx + w * 1.6}V${base - h}H${cx + w}V${base}Z`;

// head/foot: where the title and the surah name sit. textW: how wide the words may run.
export const DESIGNS = [
  { id: 'arch', name: 'Arch', head: 300, foot: 1160, textW: 790, shapes: [
    ...lattice(108, () => 0.38).map((s) => ({ ...s, clip: box(0) + arch(74, 92) })),
    { d: box(0) + arch(74, 92), fill: true, o: 0.10, even: true },
    { d: arch(74, 92), w: 6, o: 0.95 }, { d: arch(92, 118), w: 2, o: 0.7 },
    { d: star(540, 205, 30, 8, KH), fill: true, o: 0.95 }, { d: star(540, 205, 44, 8, KH), w: 2, o: 0.7 },
  ] },
  { id: 'stars', name: 'Stars', head: 170, foot: 1180, textW: 860, shapes: [...lattice(135, (d) => 0.06 + 0.44 * Math.pow(d, 2.4)), { d: box(36), w: 3, o: 0.8 }] },
  { id: 'corners', name: 'Corners', head: 190, foot: 1150, textW: 820, shapes: [
    ...[[0, 0], [W, 0], [0, H], [W, H]].flatMap(([x, y]) => [
      { d: woven(x, y, 236, 16, 5), w: 2, o: 0.42 }, { d: woven(x, y, 236, 16, 6), w: 2, o: 0.55 }, { d: ring(x, y, 236), w: 3, o: 0.85 }, { d: ring(x, y, 252), w: 1.5, o: 0.6 },
      { d: star(x, y, 84, 16, 0.72), fill: true, o: 0.55 },
    ]),
    { d: `M274,40H806M274,${H - 40}H806M40,274V${H - 274}M${W - 40},274V${H - 274}`, w: 3, o: 0.8 },
  ] },
  { id: 'rosette', name: 'Rosette', head: 190, foot: 1100, textW: 820, shapes: [
    { d: woven(540, 675, 610, 16, 5), w: 2, o: 0.24 }, { d: woven(540, 675, 610, 16, 6), w: 2, o: 0.20 }, { d: woven(540, 675, 610, 16, 7), w: 1.5, o: 0.10 },
    { d: ring(540, 675, 610), w: 3, o: 0.45 }, { d: ring(540, 675, 632), w: 1.5, o: 0.35 },
    ...Array.from({ length: 16 }, (_, i) => { const [a, b] = at(540, 675, 610, (i * Math.PI) / 8 - Math.PI / 2); return { d: star(a, b, 20, 8, KH), fill: true, o: 0.8 }; }),
  ] },
  { id: 'lanterns', name: 'Lanterns', head: 210, top: 375, foot: 1180, textW: 860, shapes: [
    ...lantern(120, 190, 1.15), ...lantern(268, 92, 0.85), ...lantern(812, 92, 0.85), ...lantern(960, 190, 1.15),
    ...[[400, 70, 9], [680, 70, 9], [36, 60, 6], [1044, 60, 6], [540, 110, 7]].map(([a, b, r]) => ({ d: star(a, b, r * 1.6, 4, 0.35), fill: true, o: 0.85 })),
    { d: `M60,${H - 48}H${W - 60}`, w: 2, o: 0.6 }, ...Array.from({ length: 9 }, (_, i) => ({ d: star(140 + i * 100, H - 48, 15, 8, KH), fill: true, o: 0.8 })),
  ] },
  { id: 'masjid', name: 'Masjid', head: 170, foot: 890, textW: 860, shapes: [
    { d: dome(540, H, 128, 100) + dome(330, H, 84, 80) + dome(750, H, 84, 80) + minaret(170, H, 20, 210) + minaret(910, H, 20, 210) + `M0,${H}V${H - 62}H${W}V${H}Z`, fill: true, o: 0.34 },
    { d: `M540,${H - 292}V${H - 326}`, w: 4, o: 0.6 },
    { d: 'M930,92a62,62 0 1,0 46,104a50,50 0 1,1 -46,-104Z', fill: true, o: 0.9 },
    ...[[120, 120, 10], [226, 176, 6], [60, 186, 6], [800, 90, 7], [340, 74, 6], [540, 70, 7]].map(([a, b, r]) => ({ d: star(a, b, r * 1.6, 4, 0.35), fill: true, o: 0.85 })),
  ] },
  { id: 'plain', name: 'Plain', head: 170, foot: 1180, textW: 880, shapes: [] },
];

function paint(x, look, design) {
  const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, look.bg[0]); g.addColorStop(1, look.bg[1]);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  [[300, 330, look.glow[0]], [760, 520, look.glow[1]]].forEach(([cx, cy, col]) => {
    const r = x.createRadialGradient(cx, cy, 0, cx, cy, 560); r.addColorStop(0, col); r.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    x.fillStyle = r; x.fillRect(0, 0, W, H);
  });
  x.lineJoin = 'round'; x.lineCap = 'round';
  for (const s of design.shapes) {
    x.save(); if (s.clip) x.clip(new Path2D(s.clip), 'evenodd');
    x.globalAlpha = s.o; const p = new Path2D(s.d);
    if (s.fill) { x.fillStyle = look.ac; x.fill(p, s.even ? 'evenodd' : 'nonzero'); } else { x.strokeStyle = look.ac; x.lineWidth = s.w; x.stroke(p); }
    x.restore();
  }
}

// Small picture of a colour or design for the pickers.
export function swatch(look, design, px = 108) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * 1.25);
  const x = cv.getContext('2d'); x.scale(px / W, px / W); paint(x, look, { shapes: design.shapes.map((s) => (s.fill ? s : { ...s, w: s.w * 2.2 })) });
  return cv.toDataURL('image/png');
}

export async function drawCard(ayah, look, design, withArabic) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  try { await Promise.all(['64px Amiri_400Regular', '44px Fraunces_500Medium', '600 26px Inter_600SemiBold'].map((t) => document.fonts.load(t))); await document.fonts.ready; } catch {}
  paint(x, look, design);
  const wrap = (text, font, rtl) => {
    x.font = font; x.direction = rtl ? 'rtl' : 'ltr';
    const lines = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > design.textW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  };
  // Shrink the words until they sit between the title and the surah name.
  const top = design.top || design.head + 40, bottom = design.foot - 60;
  let arSize = 66, enSize = 45, ar, en, total;
  for (;;) {
    ar = withArabic ? wrap(ayah.arabic, `${arSize}px Amiri_400Regular, Amiri, serif`, true) : [];
    en = wrap(`“${ayah.english.replace(/"([^"]*)"/g, '‘$1’')}”`, `${enSize}px Fraunces_500Medium, Georgia, serif`, false);
    total = ar.length * arSize * 1.75 + (ar.length ? 36 : 0) + en.length * enSize * 1.42;
    if (total < bottom - top || enSize <= 20) break; arSize -= 3; enSize -= 2;
  }
  x.textAlign = 'center'; x.direction = 'ltr';
  x.font = '600 25px Inter_600SemiBold, Inter, sans-serif'; x.fillStyle = look.ar; x.fillText('A Y A H   F O R   T O D A Y', W / 2, design.head);
  let y = top + Math.max(0, (bottom - top - total) / 2);
  x.direction = 'rtl'; x.font = `${arSize}px Amiri_400Regular, Amiri, serif`;
  ar.forEach((l) => { x.fillText(l, W / 2, y + arSize * 1.2); y += arSize * 1.75; });
  if (ar.length) y += 36;
  x.direction = 'ltr'; x.fillStyle = look.en; x.font = `${enSize}px Fraunces_500Medium, Georgia, serif`;
  en.forEach((l) => { x.fillText(l, W / 2, y + enSize); y += enSize * 1.42; });
  x.fillStyle = look.mute; x.font = '500 30px Inter_500Medium, Inter, sans-serif'; x.fillText(ayah.ref, W / 2, design.foot);
  x.fillStyle = look.ac; x.fillRect(W / 2 - 30, design.foot + 28, 60, 3);
  x.fillStyle = look.mute; x.font = '400 25px Inter_400Regular, Inter, sans-serif'; x.fillText('Beyond the Ayah · bta.thedifferencedigital.com', W / 2, design.foot + 76);
  return cv;
}
