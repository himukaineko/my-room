// 部屋の中を仕切る物。衝立と、どちら側からも使える棚

// ---------- アーチの衝立 ----------
const ARCH = { w: 0.494, h: 1.6, t: 0.026, f: 0.036, low: 0.09, mid: 0.56 }; // f = 枠の太さ、low = 枠の下、mid = 横木の上
const archPath = (P, w, y0, h) => { const r = w / 2; P.moveTo(-r, y0); P.lineTo(r, y0); P.lineTo(r, h - r); P.absarc(0, h - r, r, 0, Math.PI, false); P.lineTo(-r, y0); return P; };
const archSolid = (key, make, depth, bevel) => cached(geoCache, 'arch' + key, () => {
  const g = new THREE.ExtrudeGeometry(make(), { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 40 }); g.translate(0, 0, bevel - depth / 2); return meterUV(g);
});
function archScreen(k) {
  const { w, h, t, f, low, mid } = ARCH, a = 0.42, brass = M('metal', '#c9a262');
  const frame = archSolid('frame', () => { const s = archPath(new THREE.Shape(), w, low, h); s.holes.push(archPath(new THREE.Path(), w - f * 2, low + f, h - f)); return s; }, t, 0.003);
  const cloth = archSolid('cloth', () => archPath(new THREE.Shape(), w - f * 2 + 0.004, mid - 0.004, h - f + 0.002), 0.008, 0);
  for (let i = 0; i < 3; i++) {
    const s = i % 2 ? -1 : 1, g = k.sub((i - 1) * 0.5 * Math.cos(a), 0, 0, 0, s * a);
    g.add(frame, paint(k.c), 0, 0, 0); g.add(cloth, paint(k.c2), 0, 0, 0); g.box(w - f * 2 + 0.004, 0.03, t - 0.004, 0, mid - 0.03, 0, k.c, 0.003);
    for (const x of [-1, 1]) g.box(f, low + 0.02, t, x * (w - f) / 2, 0, 0, k.c, 0.004);
    for (let j = 0; j < 9; j++) g.box(0.012, mid - low - f - 0.02, 0.014, (j - 4) * 0.0425, low + f - 0.005, 0, k.c, 0.002); // 下は格子
    if (i < 2) for (const y of [0.3, 0.85, 1.28]) k.cyl(0.0065, 0.0065, 0.05, (i - 0.5) * 0.5 * Math.cos(a), y, -s * 0.25 * Math.sin(a), brass); // ちょうつがい
  }
}

// ---------- 仕切り棚 ----------
const OPEN = { w: 1.4, d: 0.36, t: 0.028, y: [0.05, 0.438, 0.906, 1.374] }; // y = 板の下
function openShelf(k) {
  const { w, d, t, y } = OPEN, post = (x, i) => k.box(t, y[i + 1] - y[i] - t, d - 0.012, x, y[i] + t, 0, k.c, 0.002);
  k.box(w - 0.08, 0.05, d - 0.08, 0, 0, 0, shade(k.c, -0.12), 0.003); for (const b of y) k.box(w, t, d, 0, b, 0, k.c, 0.004);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) post(s * (w - t) / 2, i); post(-0.235, 0); post(0.235, 0); post(-0.2, 1); post(0.2, 2);
  const base = y[0] + t; for (const s of [-1, 1]) { // かごは、どちら側にも持ち手
    const c = k.f(M('rattan', '#c9a06a'), s > 0 ? 1 : 0), g = k.sub(s * 0.46, base, 0); g.box(0.37, 0.235, 0.29, 0, 0, 0, c, 0.022); g.box(0.384, 0.022, 0.304, 0, 0.222, 0, shade(c, -0.05), 0.01); g.box(0.34, 0.004, 0.26, 0, 0.2425, 0, M('fabric', '#ece5d6'), 0.002);
    for (const z of [-1, 1]) g.tube([[-0.05, 0.175, z * 0.146], [-0.04, 0.15, z * 0.16], [0, 0.14, z * 0.166], [0.04, 0.15, z * 0.16], [0.05, 0.175, z * 0.146]], 0.006, M('leather', '#7a4527'));
  }
  k.mutedBooks(-0.212, 0.2, base, 0, 0.29, 23);
}
const cell = (a, b, i) => [b - a - OPEN.t, OPEN.d, (a + b) / 2, 0, OPEN.y[i] + OPEN.t, OPEN.y[i + 1] - OPEN.y[i] - OPEN.t], EDGE = (OPEN.w - OPEN.t) / 2;

// ---------- ガラスの間仕切り ----------
const glassFor = kind => cached(matCache, ['divpane', kind, REAL].join(), () => {
  const o = { clear: { color: '#dfe8e6', opacity: 0.2, roughness: 0.03 }, reed: { color: '#e4ebe8', opacity: 0.62, roughness: 0.3 }, smoke: { color: '#2b2a2b', opacity: 0.62, roughness: 0.05 } }[kind];
  const m = new THREE.MeshPhysicalMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, ...o, ...(REAL ? {} : { color: { clear: '#bfe0e8', reed: '#d8ecee', smoke: '#5a5866' }[kind], opacity: o.opacity + 0.12, roughness: 0.4 }) });
  if (REAL) { m.userData.env = 1.3; m.envMapIntensity = 1.3 * envPower; realMats.push(m); } return m;
});
function glassWall(k) {
  const w = 1.5, h = 2, f = 0.032, d = 0.042, kind = k.pose || 'reed', bar = 0.018, y0 = 0.03;
  for (const s of [-1, 1]) { k.box(f, h - 0.01, d, s * (w - f) / 2, 0.01, 0, k.c, 0.003); k.box(0.07, 0.012, 0.32, s * (w - 0.07) / 2, 0, 0, k.c, 0.004); }
  for (const y of [y0, h - f]) k.box(w - f * 2 + 0.002, f, d - 0.002, 0, y, 0, k.c, 0.002);
  const W = w - f * 2; for (const s of [-1, 1]) k.box(bar, h - y0 - f * 2 + 0.004, d - 0.012, s * W / 6, y0 + f - 0.002, 0, k.c, 0.002); for (const y of [0.62, 1.5]) k.box(W + 0.002, bar, d - 0.014, 0, y, 0, k.c, 0.002);
  const H = h - y0 - f * 2, geo = kind === 'reed' ? sheet('divreed', (u, v) => [(v - 0.5) * W, y0 + f + u * H, 0.0035 * Math.abs(Math.sin(v * Math.PI * 78))], 1, 780, 1, 1) : cached(geoCache, 'divpane', () => new THREE.PlaneGeometry(W, H).translate(0, y0 + f + H / 2, 0));
  k.add(geo, glassFor(kind), 0, 0, 0).castShadow = false;
}

// ---------- 縦格子の間仕切り ----------
function louver(k) { // 正面からは向こうが見えて、ななめからは隠れる。足もとに細い明かり
  const w = 1.4, h = 2.1, n = 13, step = (w - 0.1) / (n - 1);
  k.box(w, 0.045, 0.2, 0, 0, 0, k.c2, 0.004); k.box(w, 0.03, 0.1, 0, h - 0.03, 0, k.c2, 0.003);
  for (let i = 0; i < n; i++) k.box(0.026, h - 0.073, 0.085, (i - (n - 1) / 2) * step, 0.044, 0, k.c, 0.003);
  for (const s of [-1, 1]) k.glow(k.box(w - 0.05, 0.007, 0.011, 0, 0.0445, s * 0.086, M('gloss', '#f6f3ec'), 0.002), '#ffdcab', 1.6);
}

// split = 部屋の中を仕切る物。壁ぎわではなく、部屋の中に置く
joinCatalog({
  dopen: { fill: '中身', group: 'store', name: '仕切り棚', split: true, w: OPEN.w, d: OPEN.d, h: 1.402, m: 'wood', rc: '#c99a68', build: openShelf,
    steps: [[OPEN.w, OPEN.d, 0, 0, 1.402], cell(-EDGE, -0.2, 1), cell(-0.2, EDGE, 1), cell(-EDGE, 0.2, 2), cell(0.2, EDGE, 2)] }, // 並び順は保存データで使うので変えない
}, 'modern');
joinCatalog({
  dscreen: { group: 'small', name: 'アーチの衝立', split: true, w: 1.4, d: 0.25, h: 1.6, m: 'wood', rc: '#a87848', two: ['枠', '張り地', M('rattan', '#e3cda3'), FABRIC], build: archScreen },
}, 'country');
joinCatalog({
  dglass: { group: 'small', name: 'ガラスの間仕切り', split: true, w: 1.5, d: 0.32, h: 2, m: 'matte', rc: '#19191b', forms: { reed: ['モールガラス'], clear: ['透明'], smoke: ['スモーク'] }, build: glassWall },
  dlouver: { group: 'small', name: '縦格子の間仕切り', split: true, w: 1.4, d: 0.2, h: 2.1, light: [0.2, 1.7], at: [0, 0.2, 0.4], bulb: 0.3, m: 'wood', rc: '#6b452e', two: ['羽', '枠', M('matte', '#19191b'), ['#3f3a45', '#c9ced6', '#e0b45a']], build: louver },
}, 'modern');
FORMS.dglass = Object.fromEntries(Object.keys(CATALOG.dglass.forms).map(p => [p, CATALOG.dglass])); // どのガラスも大きさは同じ
