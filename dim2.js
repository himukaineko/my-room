// 仄暗い部屋に合う物の、つづき。ぼろの布団、破れたソファ、古いたんす、洗面台、鉄の扉、割れた鏡など。素材(さびた鉄、古びた木、しみの布)は dim.js
// ほかのファイルと名前がぶつからないように、全体を { } で囲み、関数は const で書く
{
const TAU = 6.28319, mix2 = (a, b, t) => a + (b - a) * t, r4 = p => p.map(v => +v.toFixed(4)), BLACK = M('matte', '#120f0d'), OLDIRON = M('rust', '#4a4640'), COTTON = M('boucle', '#e6decb'), FOAM = M('boucle', '#9c875c');
const nail = (k, x, y, z, r = 0.006) => { k.disc(r, 0.003, x, y, z, OLDIRON).castShadow = false; };

// 破れ目。+z を向く。中身がふくらんで見えて、ふちがめくれる。w と h は半分の大きさ
const tear = (k, x, y, z, rx, ry, w, h, seed, col, fill = FOAM) => {
  const g = k.sub(x, y, z, rx, ry), R = a => 0.72 + 0.62 * (fbm(Math.cos(a) * 2 + 20 + seed, Math.sin(a) * 2 + 20, 999, 999, 4, 640) - 0.3) + 0.09 * Math.sin(a * 5 + seed), rim = [w, h, seed].join();
  g.add(sheet('dyabu' + rim, (u, v) => { const a = u * TAU, r = R(a) * (1 - v); return [Math.cos(a) * r * w, Math.sin(a) * r * h, 0.001 + 0.012 * Math.sqrt(v) * (0.75 + 0.5 * fbm(Math.cos(a) * r * 5 + 30, Math.sin(a) * r * 5 + 30, 999, 999, 3, 644))]; }, 64, 12, w * 6, h * 2), bothSides(fill), 0, 0, 0);
  himo(g, Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, r = R(a) * 1.02; return r4([Math.cos(a) * r * w, Math.sin(a) * r * h, 0.004 + 0.005 * rnd(i + seed)]); }), 0.0036, col, true, 120); return g;
};
// はみ出した綿
const cotton = (k, x, y, z, R, n, seed) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = R * Math.sqrt(i / n), s = 0.35 + 0.35 * rnd(seed + i * 3); k.ball(0.03, x + Math.sin(a) * q, y + 0.006 * rnd(i + seed), z + Math.cos(a) * q, COTTON, s * 1.4, s * 0.75, s * 1.2).rotation.set(0, a, 0); } };

// ---------- ぼろの布団 ----------
const QUILT = { X: 0.54, z0: -0.4, z1: 1.0 };
const quiltY = (o, x, z) => {
  const { X, z0, z1 } = QUILT, a = Math.abs(x / X), b = Math.abs((z - (z0 + z1) / 2) / ((z1 - z0) / 2)), edge = Math.sqrt(Math.max(0, (1 - Math.pow(Math.min(1, a), 10)) * (1 - Math.pow(Math.min(1, b), 14)))), under = o.under * (1 - ramp(0.46, 0.55, Math.abs(x)));
  const fold = (fbm(x * 3 + z * 1.4 + 20, z * 4.2 - x + 20, 999, 999, 5, 610) - 0.45) * o.crease + 0.006 * Math.sin((x * 2.2 + z * 3.4) * TAU) * Math.sin(z * 5 + 1); let dip = 0;
  if (o.tuft) { const px = (Math.abs(x * 4 % 1.5) - 0.75) / 4, pz = ((z + 5) * 3 % 1 - 0.5) / 3; dip = 0.02 * Math.exp(-(px * px + pz * pz) / 0.0011); } return 0.005 + under + edge * Math.max(0.004, o.loft + fold - dip);
};
const quiltSheet = (k, key, o, col) => k.add(sheet('dfuton' + key, (u, v) => { const p = (u - 0.5) * 2, q = 1 - 2 * v, x = p * QUILT.X * (1 - 0.07 * Math.pow(Math.abs(q), 12)), z = mix2(QUILT.z1, QUILT.z0, (1 - q * (1 - 0.05 * Math.pow(Math.abs(p), 12))) / 2); return [x + 0.014 * Math.sin(z * 8 + x * 3), quiltY(o, x, z), z + 0.012 * Math.sin(x * 9 + 1)]; }, 96, 110, 1.15, 1.42), bothSides(col), 0, 0, 0);
const onQuilt = (o, cx, cz, a) => (p, q, up) => { const x = cx + Math.cos(a) * p + Math.sin(a) * q, z = cz - Math.sin(a) * p + Math.cos(a) * q; return [x + 0.014 * Math.sin(z * 8 + x * 3), quiltY(o, x, z) + up, z + 0.012 * Math.sin(x * 9 + 1)]; };
const oldFuton = k => {
  const kind = k.pose, thin = kind === 'senbei', o = thin ? { under: 0.042, loft: 0.03, crease: 0.075 } : { under: 0.055, loft: 0.076, crease: 0.07, tuft: true }, h = o.under;
  k.puff(1, h + 0.012, 2.05, 0, 0, 0, k.c2, { r: Math.min(0.03, h / 2), nx: 3, nz: 6, dep: 0.012, soft: 0.004, seed: 3 }); quiltSheet(k, kind, o, k.c);
  const y = h + 0.006, p = k.puff(0.44, thin ? 0.055 : 0.085, 0.27, 0.03, y, -0.78, k.c3, { r: thin ? 0.026 : 0.04, dep: thin ? 0.02 : 0.026, soft: 0.012, pow: 0.4, seed: 7 }); p.rotation.y = 0.13;
  if (!thin) { const at = onQuilt(o, 0, 0, 0); k.add(sheet('deri' + kind, (u, v) => { const x = (u - 0.5) * 2 * QUILT.X * 0.985; return at(x, QUILT.z0 + 0.175 - 0.16 * v, 0.002 + 0.02 * Math.sqrt(Math.sin(Math.PI * mix2(0.02, 1, v))) * Math.sqrt(1 - Math.pow(Math.abs(u * 2 - 1), 12))); }, 90, 18, 1.1, 0.18), bothSides(k.c3), 0, 0, 0); } // えりもとの当て布
  if (kind === 'wata') for (const [x, z, w, d, a, n] of [[-0.24, 0.16, 0.15, 0.075, 0.5, 18], [0.2, 0.5, 0.21, 0.08, -0.35, 24], [-0.2, 0.8, 0.1, 0.055, 0.1, 11]]) {
    const at = onQuilt(o, x, z, a), R = t => 0.8 + 0.2 * Math.sin(t * 5 + x * 9) + 0.12 * Math.sin(t * 9 + z * 7); k.add(sheet('dwata' + x, (u, v) => { const t = -u * TAU, r = R(t) * (1 - v); return at(Math.sin(t) * r * w, Math.cos(t) * r * d, 0.002 + 0.02 * Math.sqrt(v) * (0.6 + 0.8 * rnd(Math.round(u * 40) + Math.round(v * 8) * 50))); }, 40, 8, w * 6, d * 2), bothSides(COTTON), 0, 0, 0);
    himo(k, Array.from({ length: 34 }, (_, i) => { const t = i / 34 * TAU; return r4(at(Math.sin(t) * R(t) * w * 1.03, Math.cos(t) * R(t) * d * 1.05, 0.004 + 0.004 * rnd(i))); }), 0.0034, shade(k.c, -0.05), true, 110); const [cx, cy, cz] = at(0, 0, 0.018); cotton(k, cx, cy, cz, d * 1.1, n, x * 10 + 3);
  }
  if (kind === 'wata') { cotton(k, 0.47, 0.02, 0.28, 0.05, 6, 2); const g = k.sub(0.2, y + 0.05, -0.68); cotton(g, 0, 0, 0, 0.03, 6, 5); }
};
// ---------- 羽毛布団 ----------
// 1枚の布がふんわり掛かった形。しきぶとんの外へたれて、はしは床になじむ。縫い目は浅く、しわは大小まぜる
const DOWN = { X: 0.66, z0: -0.43, z1: 1.085, bed: 0.085, side: 0.485, foot: 0.93 };
const n2 = (x, z, s, seed, o = 3) => fbm(x * s + 40, z * s + 40, 999, 999, o, seed) - 0.5;
// 細長いしわ。a の向きにのびる
const fold = (x, z, a, len, wide, seed) => { const p = x * Math.cos(a) + z * Math.sin(a), q = -x * Math.sin(a) + z * Math.cos(a), w = n2(x, z, 2.2, seed + 1) * 1.1; return Math.pow(1 - Math.min(1, Math.abs(n2(p / len, q / wide + w, 1, seed, 2)) * 5), 2); };
const downY = (x, z, u, v) => { // u: 左から右、v: 頭から足
  const { X, z0, z1, bed, side, foot } = DOWN, p = Math.abs(u * 2 - 1), rim = Math.min((1 - p) * X, v * (z1 - z0) * 1.2, (1 - v) * (z1 - z0)), round = Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, rim / 0.085), 2)));
  const on = (1 - ramp(side - 0.05, side + 0.115, Math.abs(x) + n2(0, z, 3, 670) * 0.03)) * (1 - ramp(foot - 0.03, foot + 0.12, z + n2(x, 0, 3, 671) * 0.03)), body = 0.5 + 0.5 * Math.pow(Math.max(0, 1 - p * p) * Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 3)), 0.5);
  const sx = x + n2(x, z, 3, 672) * 0.05, sz = z + n2(x, z, 3, 673) * 0.05, seam = (t, step) => { const d = (t / step - Math.round(t / step)) * step; return Math.exp(-d * d / 0.0006); }, sew = Math.max(seam(sx, 0.33), seam(sz - 0.12, 0.36)), pucker = sew * n2(x, z, 26, 674, 2) * 0.012;
  const soft = n2(x, z, 2.6, 675) * 0.085 + n2(x, z, 6, 676) * 0.028, crease = fold(x, z, 0.5, 0.42, 0.13, 677) * 0.013 + fold(x, z, -0.75, 0.36, 0.11, 680) * 0.011 + fold(x, z, 1.35, 0.3, 0.09, 683) * 0.007;
  return 0.003 + bed * on + round * Math.max(0.03, 0.075 + 0.095 * body * (0.5 + 0.5 * on) + soft * (0.3 + 0.7 * body) - sew * (0.008 + 0.018 * body) + pucker - crease * (0.45 + 0.55 * on));
};
const downAt = (u, v) => {
  const { X, z0, z1 } = DOWN, p = u * 2 - 1, q = v * 2 - 1, round = 1 - 0.035 * Math.pow(Math.abs(q), 8), x = X * p * round * (1 + n2(p < 0 ? 0 : 9, v, 4, 686) * 0.055 * p * p), z = mix2(z0, z1, v) + (n2(u, q < 0 ? 0 : 9, 4, 687) * 0.05 - Math.sign(q) * 0.045 * Math.pow(Math.abs(p), 8)) * q * q; return [x, downY(x, z, u, v), z];
};
// まくら。すみがとがって、まん中がふくらむ。side: 1 上 -1 下
const softPillow = (g, id, w, l, h, col, seed) => { for (const s of [1, -1]) g.add(sheet('dmakura' + id + s, (u, v) => { const p = u * 2 - 1, q = (1 - v * 2) * s, e = Math.pow(Math.max(0, (1 - p * p) * (1 - q * q)), 0.42), near = 1 - e; const x = p * w * (1 - 0.075 * (1 - q * q)), z = -q * l * (1 - 0.1 * (1 - p * p));
    return [x, s > 0 ? h * 0.32 + e * (h * 0.68 + n2(x, z, 6, seed) * 0.035 - 0.022 * Math.exp(-(x * x * 14 + z * z * 40)) - fold(x, z, 0.6, 0.2, 0.07, seed + 2) * 0.008 * (0.3 + near)) : h * 0.32 * (1 - Math.min(1, e * 1.7)), z]; }, 60, 44, w * 2, l * 2), bothSides(col), 0, 0, 0); };
const downFuton = k => {
  const h = DOWN.bed; k.puff(1, h, 1.99, 0, 0, -0.085, k.c2, { r: 0.04, nx: 3, nz: 6, dep: 0.014, soft: 0.006, pow: 0.4 }); k.add(sheet('dumou', (u, v) => downAt(u, 1 - v), 150, 170, 1.36, 1.52), bothSides(k.c), 0, 0, 0);
  // えりもとの折り返し
  k.add(sheet('dumoueri', (u, v) => { const t = v, w = 0.2 + n2(u, 0, 5, 690) * 0.05, a = downAt(0.012 + u * 0.976, 0.012 + (1 - t) * w), bulge = Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.03 + t * 0.6)))), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 16)), 0.5); return [a[0], a[1] + 0.001 + (0.05 + n2(a[0], a[2], 6, 691) * 0.035) * bulge * e * (1 - 0.75 * ramp(0.86, 1, t)), a[2] - 0.012 * ramp(0.8, 1, t)]; }, 120, 26, 1.3, 0.3), bothSides(shade(k.c, -0.035)), 0, 0, 0);
  const g = k.sub(0.015, h - 0.004, -0.81, 0.03, 0.06); softPillow(g, 'a', 0.335, 0.21, 0.175, k.c3, 694);
};
const base = CATALOG.jfuton, oldOne = (c, c2, c3) => ({ ...base, m: c.m, rc: c.c, pal: [c.c, ...FABRIC], two: ['かけぶとん', 'しきぶとん', c2, FABRIC], three: ['まくら', c3, FABRIC], build: oldFuton });
if (['umou', 'senbei', 'wata'].some(p => isOut('家具', 'jfuton', p))) { // 公開版では、どれかを出すまで、種類のないふとんのまま
Object.assign(base, { mixed: true, tinted: true, forms: { futsu: ['ふつう'], umou: ['羽毛布団'], senbei: ['せんべい布団'], wata: ['破れて綿が出た'] } });
FORMS.jfuton = { futsu: base, senbei: { ...oldOne(M('shimi', '#8b8f83'), M('shimi', '#cbbf9f'), M('shimi', '#c6b792')), top: 0.075, pillow: [-0.62, 0.13], h: 0.14 }, umou: { ...oldOne(M('matte', '#efeae0'), M('fabric', '#e4ded0'), M('matte', '#f3efe7')), w: 1.34, d: 2.18, top: 0.235, pillow: [-0.62, 0.21], h: 0.33, build: downFuton }, wata: { ...oldOne(M('shimi', '#8a5a4c'), M('shimi', '#c9bfa6'), M('shimi', '#d2c7ab')), top: 0.13, h: 0.21 } };
}

// ---------- 破れたソファ ----------
const wornSofa = k => {
  const W = 1.5, D = 0.8, c = k.c, dark = shade(c, -0.07), wood = k.c2;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1]]) k.lathe([[0.016, 0], [0.024, 0.05], [0.027, 0.11]], wood, x * (W / 2 - 0.09), 0, z * (D / 2 - 0.08)); for (const y of [0, 0.053]) k.box(0.2, 0.05, 0.095, W / 2 - 0.12, y, D / 2 - 0.09, M('concrete', y ? '#8a5140' : '#7c4a3c'), 0.004).rotation.y = y ? 0.2 : -0.06; // 足が1本なくて、れんがで支えている
  k.box(W - 0.05, 0.16, D - 0.08, 0, 0.105, -0.01, dark, 0.02); k.box(W - 0.05, 0.022, 0.02, 0, 0.108, D / 2 - 0.045, wood, 0.004);
  for (const s of [-1, 1]) { k.puff(0.17, 0.42, D - 0.05, s * (W / 2 - 0.085), 0.13, 0.0, c, { r: 0.05, dep: 0.006, soft: 0.006 }); const m = k.cyl(0.088, 0.088, D - 0.02, s * (W / 2 - 0.088), 0.52 - (D - 0.02) / 2, 0.0, c); m.rotation.x = Math.PI / 2; k.disc(0.074, 0.006, s * (W / 2 - 0.088), 0.52, D / 2 - 0.008, dark); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.disc(0.0052, 0.004, s * (W / 2 - 0.088) + Math.cos(a) * 0.08, 0.52 + Math.sin(a) * 0.08, D / 2 - 0.0075, BRASS).castShadow = false; } }
  const b = k.sub(0, 0.3, -D / 2 + 0.16, -0.12); b.puff(W - 0.3, 0.52, 0.17, 0, -0.06, 0, c, { r: 0.06, nx: 5, nz: 1, dep: 0.01, soft: 0.012, seed: 3 }); for (let i = 0; i < 5; i++) for (const y of [0.14, 0.3]) if (i !== 3 || y < 0.2) k.sub(0, 0.3, -D / 2 + 0.16, -0.12).disc(0.0125, 0.012, -0.46 + i * 0.23, y, 0.083, dark);
  for (const s of [-1, 1]) { const m = k.puff(0.575, 0.165, 0.6, s * 0.292, s > 0 ? 0.248 : 0.262, 0.075, c, { r: 0.05, nx: 2, nz: 2, dep: s > 0 ? 0.03 : 0.014, soft: 0.016, pow: 0.4, seed: s + 4 }); m.rotation.z = s * -0.022; m.rotation.y = s * 0.012; }
  tear(k, -0.29, 0.433, 0.13, -Math.PI / 2, 0, 0.125, 0.07, 2, dark); tear(k, 0.36, 0.33, 0.378, -0.05, 0, 0.11, 0.042, 8, dark); tear(b, 0.2, 0.31, 0.083, 0, 0, 0.085, 0.1, 5, dark); tear(k, W / 2 - 0.075, 0.606, 0.2, -Math.PI / 2, 0, 0.032, 0.1, 11, dark);
  himo(k, Array.from({ length: 61 }, (_, i) => r4([-0.27 + Math.cos(i / 10 * TAU) * (0.024 - i * 0.00012) + i * 0.0003, 0.435 + i * 0.0014, 0.14 + Math.sin(i / 10 * TAU) * 0.022])), 0.0021, OLDIRON, false, 240); // とび出したばね
};

// ---------- 古いたんす ----------
const TANSU = { w: 0.92, d: 0.44, h: 1.02, open: 0.72 };
const oldChest = k => {
  const { w, d, h, open } = TANSU, out = k.pose === 'hiraku', c = k.c, g = k.sub(0, 0, out ? (d - open) / 2 : 0), t = 0.022, in0 = shade(c, -0.12); g.c = c;
  for (const s of [-1, 1]) { g.box(t, h - 0.03, d, s * (w - t) / 2, 0, 0, c, 0.003); } g.box(w + 0.03, 0.028, d + 0.02, 0, h - 0.03, 0, shade(c, 0.03), 0.004); g.box(w - 0.02, h - 0.06, 0.01, 0, 0.03, -d / 2 + 0.01, in0, 0.002); g.box(w - t * 2, 0.07, 0.02, 0, 0, d / 2 - 0.03, c, 0.003);
  const pull = (q, x, y, z) => { for (const s of [-1, 1]) { q.disc(0.013, 0.004, x + s * 0.045, y, z, k.c2); } himo(q, [[x - 0.045, y, z + 0.004], [x - 0.045, y - 0.026, z + 0.014], [x - 0.02, y - 0.036, z + 0.015], [x + 0.02, y - 0.036, z + 0.015], [x + 0.045, y - 0.026, z + 0.014], [x + 0.045, y, z + 0.004]], 0.0036, k.c2, false, 30); };
  const box = (W, H, x, y, pulled, tilt, i) => { // 引き出し1つ。pulled が null なら、抜けて無い
    if (pulled === null) { g.box(W, 0.012, d - 0.04, x, y - 0.004, 0, in0, 0.002); return; } const q = g.sub(x, y, pulled, tilt), f = shade(c, (rnd(i + 31) - 0.5) * 0.08); q.box(W - 0.006, H, 0.02, 0, 0, d / 2 - 0.014, f, 0.003);
    if (pulled) { for (const s of [-1, 1]) q.box(0.012, H - 0.03, d - 0.05, s * (W / 2 - 0.014), 0.01, -0.012, in0, 0.002); q.box(W - 0.03, 0.008, d - 0.05, 0, 0.012, -0.012, in0, 0.002); q.box(W - 0.03, H - 0.03, 0.01, 0, 0.01, -d / 2 + 0.02, in0, 0.002); } for (const s of W > 0.6 ? [-0.24, 0.24] : [0]) if (!(out && i === 4 && s > 0)) pull(q, s, H * 0.58, d / 2 - 0.003); if (W > 0.6) { q.box(0.05, 0.055, 0.003, 0, H * 0.42, d / 2 - 0.003, k.c2, 0.001); q.disc(0.006, 0.003, 0, H * 0.55, d / 2, BLACK); } return q; };
  const iw = w - t * 2; for (const y of [0.066, 0.286, 0.506, 0.746]) g.box(iw, 0.014, d - 0.02, 0, y, 0, in0, 0.002); g.box(0.016, 0.23, d - 0.02, 0, 0.755, 0, c, 0.002);
  box(iw, 0.2, 0, 0.083, 0, 0, 1); box(iw, 0.2, 0, 0.303, out ? 0.24 : 0, out ? 0.035 : 0, 2); box(iw, 0.22, 0, 0.523, 0, 0, 4); box(iw / 2 - 0.008, 0.222, -iw / 4 - 0.002, 0.763, out ? 0.12 : 0, 0, 5); box(iw / 2 - 0.008, 0.222, iw / 4 + 0.002, 0.763, out ? null : 0, 0, 6);
  for (const s of [-1, 1]) for (const y of [0.0, h - 0.1]) g.box(0.05, 0.065, 0.003, s * (w / 2 - 0.026), y + 0.002, d / 2 + 0.001, k.c2, 0.001); // かどの金具
  if (out) g.add(sheet('dtareru', (u, v) => { const x = (u - 0.5) * (0.3 + 0.05 * v), s = v * 0.42, over = Math.max(0, s - 0.16); return [x - 0.16 + 0.012 * Math.sin(v * 9 + u * 3), 0.507 - Math.min(1, over / 0.03) * 0.012 - over * 0.93 + 0.007 * Math.sin(u * 24 + v * 3) * (1 - ramp(0.12, 0.17, s)), d / 2 + 0.24 + 0.028 * ramp(0.13, 0.2, s) - 0.13 + Math.min(s, 0.16) * 0.85 + 0.011 * Math.sin(u * 26 + v * 2) * ramp(0.13, 0.24, s)]; }, 60, 40, 0.3, 0.42), bothSides(M('shimi', '#b9ae97')), 0, 0, 0); // 引き出しからたれた布
};

// ---------- 古い洗面台 ----------
const washbasin = k => {
  const c = k.c, y0 = 0.02, sup = (a, w, d) => { const q = Math.cos(a), n = Math.sin(a), e = 0.5; return [w * Math.sign(q) * Math.pow(Math.abs(q), e), d * Math.sign(n) * Math.pow(Math.abs(n), e)]; };
  const line = [[0.5, -0.19], [0.68, -0.175], [0.86, -0.12], [0.95, -0.05], [0.985, 0], [1, 0.02], [0.985, 0.032], [0.95, 0.034], [0.88, 0.028], [0.84, 0.01], [0.8, -0.04], [0.7, -0.095], [0.5, -0.118], [0.2, -0.124], [0.02, -0.125]];
  k.add(sheet('dsen', (u, v) => { const p = v * (line.length - 1), i = Math.min(line.length - 2, Math.floor(p)), f = p - i, s = mix2(line[i][0], line[i + 1][0], f), y = mix2(line[i][1], line[i + 1][1], f), [x, z] = sup(-u * TAU, 0.27 * s, 0.2 * s); return [x, y0 + y, 0.222 + z]; }, 96, 84, 1.4, 0.7), bothSides(c), 0, 0, 0);
  k.box(0.54, 0.052, 0.11, 0, y0 - 0.018, 0.058, c, 0.012); k.box(0.54, 0.11, 0.022, 0, y0 + 0.02, 0.012, c, 0.008); k.cyl(0.021, 0.021, 0.004, 0, y0 - 0.123, 0.222, k.c2); k.cyl(0.013, 0.013, 0.005, 0, y0 - 0.122, 0.222, BLACK);
  const ty = y0 + 0.034; for (const s of [-1, 1]) { const x = s * 0.13; k.cyl(0.015, 0.02, 0.034, x, ty, 0.062, k.c2); k.cyl(0.009, 0.009, 0.03, x, ty + 0.03, 0.062, k.c2); for (let i = 0; i < 2; i++) { const a = i * Math.PI / 2 + s * 0.35; k.rod([x - Math.cos(a) * 0.03, ty + 0.055, 0.062 - Math.sin(a) * 0.03], [x + Math.cos(a) * 0.03, ty + 0.055, 0.062 + Math.sin(a) * 0.03], 0.0052, k.c2); for (const q of [-1, 1]) k.ball(0.0075, x + q * Math.cos(a) * 0.03, ty + 0.055, 0.062 + q * Math.sin(a) * 0.03, k.c2); } }
  k.cyl(0.013, 0.017, 0.03, 0, ty, 0.062, k.c2); himo(k, [[0, ty + 0.02, 0.062], [0, ty + 0.11, 0.064], [0, ty + 0.15, 0.09], [0, ty + 0.152, 0.13], [0, ty + 0.13, 0.156], [0, ty + 0.105, 0.16]], 0.0088, k.c2, false, 48); k.ball(0.0042, 0, ty + 0.095, 0.16, M('gloss', '#cfdadb'), 1, 1.5, 1); // しずく
  himo(k, [[0, y0 - 0.17, 0.222], [0, -0.26, 0.222], [0, -0.325, 0.21], [0, -0.335, 0.17], [0, -0.3, 0.14], [0, -0.27, 0.11], [0, -0.262, 0.06], [0, -0.262, 0.0]], 0.0165, k.c2, false, 60); k.disc(0.032, 0.008, 0, -0.262, 0.005, k.c2); k.cyl(0.021, 0.021, 0.022, 0, -0.245, 0.222, k.c2);
  for (const s of [-1, 1]) { k.box(0.014, 0.2, 0.014, s * 0.2, -0.2, 0.008, OLDIRON, 0.002); k.rod([s * 0.2, -0.19, 0.012], [s * 0.2, -0.075, 0.27], 0.007, OLDIRON); }
};

// ---------- 鉄の扉と、打ちつけた扉 ----------
const heavyDoor = k => {
  const W = 0.95, H = 2.05, b = -H / 2, wood = k.pose === 'kugi', fr = k.c2, d = 0.075; for (const s of [-1, 1]) k.box(0.065, H, d, s * (W - 0.065) / 2, b, d / 2, fr, 0.004); k.box(W, 0.065, d, 0, H / 2 - 0.065, d / 2, fr, 0.004); const w = W - 0.14, h = H - 0.066;
  if (wood) {
    for (let i = 0; i < 6; i++) k.box(w / 6 - 0.004, h - 0.008 - 0.014 * rnd(i + 3), 0.03, -w / 2 + (i + 0.5) * w / 6, b + 0.006, 0.02, shade(k.c, (rnd(i + 5) - 0.5) * 0.1), 0.003); k.box(w + 0.008, h, 0.006, 0, b + 0.002, 0.006, BLACK, 0.001);
    for (const y of [-0.72, 0.66]) k.box(w, 0.1, 0.018, 0, y, 0.043, shade(k.c, -0.05), 0.003); k.ball(0.026, 0.33, -0.06, 0.075, OLDIRON); k.disc(0.03, 0.006, 0.33, -0.06, 0.04, OLDIRON);
    [[-0.42, 0.13, 0.13], [0.02, -0.1, 0.15], [0.41, 0.06, 0.125]].forEach(([y, a, t], i) => { const g = k.sub(0, y, 0.088 + (i % 2) * 0.004); g.g.rotation.z = a; const L = W + 0.06 - i * 0.03; g.box(L, t, 0.02, 0, -t / 2, 0, shade(M('furuki', '#9a8364'), (rnd(i + 9) - 0.5) * 0.12), 0.003); for (const s of [-1, 1]) for (const q of [-1, 1]) nail(g, s * (L / 2 - 0.05), q * t * 0.26, 0.0112); }); return;
  }
  k.box(w, h, 0.045, 0, b + 0.004, 0.028, k.c, 0.004); for (const y of [b + 0.03, -0.12, H / 2 - 0.185]) k.box(w - 0.02, 0.09, 0.01, 0, y, 0.054, shade(k.c, -0.03), 0.002); for (const s of [-1, 1]) k.box(0.085, h - 0.03, 0.01, s * (w / 2 - 0.05), b + 0.02, 0.053, shade(k.c, -0.03), 0.002);
  const riv = shade(k.c, 0.04); for (const s of [-1, 1]) for (let i = 0; i < 13; i++) k.ball(0.0092, s * (w / 2 - 0.05), b + 0.08 + i * 0.154, 0.058, riv, 1, 1, 0.6).castShadow = false; for (const y of [b + 0.075, -0.075, H / 2 - 0.14]) for (let i = 1; i < 6; i++) k.ball(0.0092, -w / 2 + 0.05 + i * (w - 0.1) / 6, y, 0.059, riv, 1, 1, 0.6).castShadow = false;
  k.box(0.3, 0.15, 0.014, 0, 0.42, 0.056, shade(k.c, -0.04), 0.003); k.box(0.24, 0.092, 0.004, 0, 0.449, 0.0625, BLACK, 0.001); for (let i = -2; i <= 2; i++) k.rod([i * 0.042, 0.446, 0.066], [i * 0.042, 0.544, 0.066], 0.0058, OLDIRON); // のぞき窓
  k.box(0.26, 0.085, 0.01, 0, -0.52, 0.055, shade(k.c, -0.05), 0.002); k.box(0.22, 0.05, 0.006, 0, -0.502, 0.0605, BLACK, 0.001); k.box(0.29, 0.018, 0.045, 0, -0.545, 0.075, k.c, 0.002); // 差し入れ口
  for (const x of [0.16, 0.36]) k.box(0.026, 0.07, 0.034, x, 0.095, 0.072, OLDIRON, 0.003); k.rod([0.08, 0.13, 0.077], [0.435, 0.13, 0.077], 0.0125, OLDIRON); k.rod([0.22, 0.13, 0.08], [0.22, 0.055, 0.092], 0.0075, OLDIRON); k.ball(0.012, 0.22, 0.05, 0.093, OLDIRON); // かんぬき
  k.rod([0.33, -0.3, 0.095], [0.33, -0.16, 0.095], 0.0095, OLDIRON); for (const y of [-0.3, -0.16]) k.rod([0.33, y, 0.05], [0.33, y, 0.095], 0.0085, OLDIRON); for (const y of [-0.75, 0.72]) { k.cyl(0.014, 0.014, 0.13, -w / 2 - 0.006, y, 0.062, OLDIRON); k.box(0.2, 0.05, 0.006, -w / 2 + 0.11, y + 0.04, 0.0605, OLDIRON, 0.001); }
};

// ---------- 板でふさいだ窓 ----------
const boardedWindow = k => {
  const W = 0.95, H = 1.1, t = 0.06, z0 = REAL ? -0.05 : 0.008, d = 0.1; if (REAL) outdoors(k, W, H); else k.add(skyPane(W, H), SKY, 0, 0, 0.003);
  for (const s of [-1, 1]) { k.box(t, H, d, s * (W - t) / 2, -H / 2, z0 + d / 2, k.c, 0.004); k.box(W, t, d + 0.004, 0, s * (H - t) / 2 - t / 2, z0 + d / 2, k.c, 0.004); } k.box(0.026, H - t, 0.03, 0, -H / 2 + t / 2, z0 + 0.03, k.c, 0.002); k.box(W - t, 0.026, 0.03, 0, -0.013, z0 + 0.03, k.c, 0.002);
  const z1 = z0 + d + 0.012; [[-0.44, 0.03, 0.15, 1], [-0.24, -0.055, 0.17, 1.03], [-0.02, 0.02, 0.14, 0.98], [0.2, 0.075, 0.16, 1.02], [0.44, -0.03, 0.15, 1]].forEach(([y, a, h, l], i) => { const g = k.sub(i % 2 * 0.012 - 0.006, y, z1 + (i % 2) * 0.003); g.g.rotation.z = a; g.box(W * l, h, 0.018, 0, -h / 2, 0, shade(k.c2, (rnd(i + 13) - 0.5) * 0.14), 0.003); for (const s of [-1, 1]) for (const q of [-1, 1]) nail(g, s * (W * l / 2 - 0.035), q * h * 0.27, 0.0102); });
};

// ---------- 病室のついたて ----------
const wardScreen = k => {
  const P = 0.5, H = 1.58, a = 0.3, r = 0.0105; for (let i = 0; i < 3; i++) {
    const dir = i % 2 ? -1 : 1, g = k.sub((i - 1) * P * Math.cos(a), 0, 0, 0, dir * a), h = P / 2 - 0.012; g.c = k.c; g.c2 = k.c2;
    for (const s of [-1, 1]) { g.rod([s * h, 0.05, 0], [s * h, H, 0], r, k.c2); g.ball(r * 1.15, s * h, H, 0, k.c2); g.rod([s * h, 0.075, -0.09], [s * h, 0.075, 0.09], 0.008, k.c2); for (const z of [-1, 1]) { g.rod([s * h, 0.075, z * 0.09], [s * h, 0.036, z * 0.09], 0.006, k.c2); const m = g.disc(0.018, 0.012, s * h, 0.018, z * 0.09, BLACK); m.rotation.set(0, 0, Math.PI / 2); } }
    for (const y of [0.24, H - 0.05]) g.rod([-h, y, 0], [h, y, 0], 0.0065, k.c2);
    g.add(sheet('dtsui' + i, (u, v) => { const x = (u - 0.5) * (P - 0.055), y = mix2(0.24, H - 0.05, v), tight = Math.pow(Math.abs(v * 2 - 1), 5), sag = (i === 2 && v > 0.9) ? -0.09 * ramp(0.45, 1, u) * (v - 0.9) * 10 : 0; return [x * (1 - 0.03 * (1 - tight)), y + sag, (0.011 + 0.006 * Math.sin(v * 5 + i)) * Math.sin(u * TAU * 8 + Math.sin(v * 3 + i) * 0.7) * (1 - 0.25 * tight) + 0.008]; }, 110, 40, 0.75, 1.3), bothSides(k.c), 0, 0, 0);
  }
};

// ---------- 割れた鏡 ----------
const brokenMirror = k => {
  const W = 0.5, H = 0.7, f = 0.05, w = W - f * 2 + 0.006, h = H - f * 2 + 0.006; for (const s of [-1, 1]) { k.box(f, H, 0.028, s * (W - f) / 2, -H / 2, 0.016, k.c, 0.005); k.box(W - f * 1.9, f, 0.026, 0, s * (H - f) / 2 - f / 2, 0.015, k.c, 0.005); } k.box(W - 0.04, H - 0.04, 0.006, 0, -H / 2 + 0.02, 0.004, M('wood', '#2a1f17'), 0.001);
  const px = 0.055, py = 0.08, N = 13, hit = a => { const x = Math.cos(a), y = Math.sin(a), t = Math.min(((x > 0 ? w / 2 : -w / 2) - px) / x, ((y > 0 ? h / 2 : -h / 2) - py) / y); return [px + x * t, py + y * t]; }, ang = Array.from({ length: N }, (_, i) => (i + 0.55 * rnd(i + 71)) / N * TAU + 0.12), corner = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => { const p = [x * w / 2, y * h / 2]; return [Math.atan2(p[1] - py, p[0] - px) + (y < 0 ? TAU : 0), p]; });
  const ring = i => { const a = ang[i % N], r = 0.075 + 0.05 * rnd(i % N + 83); return [px + Math.cos(a) * r, py + Math.sin(a) * r]; }, shard = (key, pts, i) => { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, m = k.add(cached(geoCache, 'dkagami' + key, () => { const s = new THREE.Shape(); pts.forEach(([x, y], n) => { const l = Math.hypot(x - cx, y - cy), q = Math.max(0, 1 - 0.0016 / l); n ? s.lineTo((x - cx) * q, (y - cy) * q) : s.moveTo((x - cx) * q, (y - cy) * q); }); return new THREE.ShapeGeometry(s); }), glassPaint(), cx, cy, 0.0115); m.rotation.set((rnd(i + 91) - 0.5) * 0.05, (rnd(i + 97) - 0.5) * 0.05, 0); m.castShadow = false; };
  for (let i = 0; i < N; i++) { const a = ang[i], b = i + 1 < N ? ang[i + 1] : ang[0] + TAU, mid = corner.filter(([q]) => q > a && q < b || q + TAU > a && q + TAU < b).map(e => e[1]); if (i !== 4 && i !== 10) shard('o' + i, [ring(i), hit(a), ...mid, hit(b), ring(i + 1)], i); if (![2, 3, 4, 9].includes(i)) shard('i' + i, [[px, py], ring(i), ring(i + 1)], i + 20); }
};

// ---------- 止まった柱時計 ----------
const wallClock = k => {
  const c = k.c, dk = shade(c, -0.08); k.box(0.3, 0.6, 0.1, 0, -0.28, 0.05, c, 0.004); k.box(0.34, 0.03, 0.12, 0, 0.32, 0.06, dk, 0.006); k.box(0.34, 0.028, 0.12, 0, -0.305, 0.06, dk, 0.006); k.box(0.2, 0.07, 0.03, 0, 0.35, 0.05, c, 0.012); k.box(0.1, 0.04, 0.026, 0, 0.415, 0.05, c, 0.012); for (const s of [-1, 1]) { k.lathe([[0.006, 0], [0.012, 0.012], [0.006, 0.03], [0.011, 0.045], [0.001, 0.062]], c, s * 0.145, 0.35, 0.07); k.lathe([[0.001, -0.05], [0.012, -0.03], [0.005, -0.016], [0.011, 0]], c, s * 0.12, -0.305, 0.06); }
  k.cyl(0.128, 0.128, 0.014, 0, 0.143, 0.106, dk).rotation.x = Math.PI / 2; k.add(cached(geoCache, 'dtokei', () => new THREE.CircleGeometry(0.112, 72)), picturePaint('dmoji', 512, 512, (x, w) => {
    x.fillStyle = '#d9cba4'; x.fillRect(0, 0, w, w); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(96,66,30,${rnd(i) * 0.09})`; x.beginPath(); x.arc(rnd(i + 0.2) * w, rnd(i + 0.6) * w, 2 + rnd(i + 0.9) * 26, 0, 7); x.fill(); } x.translate(w / 2, w / 2); x.strokeStyle = x.fillStyle = '#231a12'; x.lineWidth = 3; for (const r of [246, 228]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 54px Georgia, serif'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { x.save(); x.rotate(i * Math.PI / 6); x.fillText(s, 0, -190); x.restore(); }); for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillRect(-1.5, -246, 3, 18); x.restore(); } }), 0, 0.15, 0.1145).castShadow = false;
  himo(k, Array.from({ length: 40 }, (_, i) => r4([Math.cos(i / 40 * TAU) * 0.117, 0.15 + Math.sin(i / 40 * TAU) * 0.117, 0.115])), 0.006, k.c2, true, 120); for (const [l, a, r] of [[0.092, 4.607, 0.0022], [0.06, 2.48, 0.003]]) k.rod([0, 0.15, 0.119], [Math.sin(a) * l, 0.15 + Math.cos(a) * l, 0.119], r, IRON); k.disc(0.007, 0.008, 0, 0.15, 0.119, IRON); // 4時44分
  k.box(0.2, 0.225, 0.004, 0, -0.262, 0.1005, BLACK, 0.001); for (const s of [-1, 1]) { k.box(0.02, 0.25, 0.018, s * 0.105, -0.275, 0.106, dk, 0.003); k.box(0.23, 0.02, 0.018, 0, s * 0.115 - 0.16, 0.106, dk, 0.003); } k.rod([0.004, -0.045, 0.106], [0.038, -0.19, 0.106], 0.0026, k.c2); k.disc(0.032, 0.007, 0.041, -0.205, 0.107, k.c2); // かたむいたまま止まった振り子
};

// ---------- 古い蛍光灯 ----------
const oldTube = k => {
  const off = k.pose === 'katamuki', L = k.len, g = k.sub(0, -L - 0.02, 0); if (off) g.g.rotation.z = -0.27; const c = k.c, cos = Math.cos(0.27), sin = Math.sin(0.27); for (const s of [-1, 1]) { k.disc(0.022, 0.012, s * 0.42, -0.006, 0, c).rotation.x = 0; if (off && s > 0) himo(k, [[0.42, 0, 0], [0.424, -0.06, 0.004], [0.43, -0.15, 0.012], [0.426, -0.19, 0.01]], 0.0026, OLDIRON, false, 24); else k.rod([s * 0.42, -0.004, 0], off ? [-0.42 * cos, -L + 0.42 * sin, 0] : [s * 0.42, -L, 0], 0.0026, OLDIRON); }
  if (off) himo(k, [[0.02, 0, 0], [0.05, -L * 0.5, 0.02], [0.02, -L * 0.9, 0.01], [0, -L + 0.01, 0]], 0.0032, BLACK, false, 30); else k.rod([0.05, 0, 0], [0.05, -L, 0], 0.003, BLACK);
  g.box(1.2, 0.04, 0.07, 0, -0.015, 0, c, 0.005); g.add(sheet('dkasa', (u, v) => { const q = (v - 0.5) * 2; return [(u - 0.5) * 1.22, 0.018 - 0.045 * Math.pow(Math.abs(q), 1.4), -q * 0.115]; }, 4, 24, 1.22, 0.25), bothSides(c), 0, 0, 0);
  for (const s of [-1, 1]) { const z = s * 0.044, dead = s < 0, m = g.cyl(0.0145, 0.0145, 1.13, 0, -0.045 - 0.565, z, M('gloss', dead ? '#b9bab2' : '#eef0ea')); m.rotation.z = Math.PI / 2; if (!dead) g.glow(m, '#e2f0de', 1.9); for (const e of [-1, 1]) { g.box(0.016, 0.05, 0.034, e * 0.58, -0.063, z, M('matte', '#cfcabb'), 0.003); const b = g.cyl(0.0148, 0.0148, 0.05, e * 0.54, -0.07, z, M('gloss', dead ? '#3a3632' : '#8d8678')); b.rotation.z = Math.PI / 2; } }
  g.rod([0.3, -0.03, 0.09], [0.3 + (off ? 0.05 : 0), -0.24, 0.09], 0.0012, M('fabric', '#8f8570')); g.ball(0.006, 0.3 + (off ? 0.05 : 0), -0.245, 0.09, M('gloss', '#e6dfce'), 1, 1.4, 1);
};

// ---------- くもの巣 ----------
const WEB = (x, w, round) => {
  const cx = round ? w * 0.5 : 6, cy = round ? w * 0.48 : 6, N = round ? 17 : 8, A = round ? TAU : Math.PI / 2, len = i => (round ? 0.47 : 0.93) * w * (0.8 + 0.2 * rnd(i % N + 5)), ray = i => round ? (i + 0.35 * rnd(i % N + 9)) / N * TAU : i / N * A + (i && i < N ? (rnd(i + 3) - 0.5) * 0.07 : 0), at = (i, r) => [cx + Math.cos(ray(i)) * r, cy + Math.sin(ray(i)) * r];
  x.lineCap = 'round'; for (const [o, col, l] of [[4, 'rgba(20,16,12,.3)', 4], [0, 'rgba(246,243,236,.97)', 5]]) {
    x.strokeStyle = col; x.save(); x.translate(o, o); x.lineWidth = l; for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(...at(i, len(i))); x.stroke(); }
    x.lineWidth = l * 1.05; for (let q = 1; q < 15; q++) for (let i = 0; i < N; i++) { if (rnd(q * 31 + i) < 0.1 + q * 0.012) continue; const f = j => 0.06 + 0.062 * (q + 0.3 * (rnd(q * 7 + j % N) - 0.5)), a = f(i) * len(i), b = f(i + 1) * len(i + 1), p = at(i, a), e = at(i + 1, b), m = (ray(i) + (i + 1 === N && round ? ray(0) + TAU : ray(i + 1))) / 2, r = (a + b) / 2 * 0.86; x.beginPath(); x.moveTo(...p); x.quadraticCurveTo(cx + Math.cos(m) * r, cy + Math.sin(m) * r, ...(i + 1 === N && round ? at(0, f(0) * len(0)) : e)); x.stroke(); } x.restore(); }
  for (let i = 0; i < 40; i++) { const [a, b] = at(Math.floor(rnd(i + 40) * N), w * (0.1 + 0.6 * rnd(i + 60))); x.fillStyle = `rgba(226,220,208,${0.2 + rnd(i) * 0.4})`; x.beginPath(); x.ellipse(a, b, 2 + rnd(i + 2) * 5, 2 + rnd(i + 7) * 3, rnd(i) * 3, 0, 7); x.fill(); } // ほこり
};
const cobweb = k => {
  const kind = k.pose === 'maru' ? 'maru' : 'sumi', c = hexOf(k.c), mat = cached(matCache, ['dkumo', kind, c, REAL].join(), () => { const m = new THREE.MeshStandardMaterial({ color: c, map: canvasTexture(1024, 1024, (x, w) => WEB(x, w, kind === 'maru')), transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 }); m.userData = { env: 1 }; if (REAL) { m.envMapIntensity = envPower; realMats.push(m); } return m; });
  const m = k.add(cached(geoCache, 'dkumo' + k.pose, () => { const g = new THREE.PlaneGeometry(0.7, 0.7), uv = g.attributes.uv; if (k.pose === 'migi') for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); return g; }), mat, 0, 0, 0.006); m.castShadow = false; m.geometry.userData.flat = true;
};

// ---------- 壁の鎖 ----------
const chains = k => {
  const link = cached(geoCache, 'dkusari', () => { const p = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, s = Math.sin(a); return V3(Math.cos(a) * 0.0115, s * 0.0115 + Math.sign(s) * 0.0095, 0); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true), 40, 0.0038, 7, true); }), mat = paint(k.c);
  const run = (pts, seed) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), n = Math.round(c.getLength() / 0.0335); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), m = k.add(link, mat, p.x, p.y, p.z); m.quaternion.setFromUnitVectors(V3(0, 1, 0), t); m.rotateY(i % 2 * Math.PI / 2 + (rnd(i + seed) - 0.5) * 0.25 + 0.6); } };
  const plate = (x, y) => { k.box(0.085, 0.085, 0.01, x, y - 0.0425, 0.006, k.c, 0.002); for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball(0.0065, x + a * 0.031, y + b * 0.031, 0.012, k.c, 1, 1, 0.6); himo(k, Array.from({ length: 24 }, (_, i) => r4([x + Math.cos(i / 24 * TAU) * 0.024, y - 0.018 + Math.sin(i / 24 * TAU) * 0.024, 0.024])), 0.0055, k.c, true, 60); };
  if (k.pose === 'wataru') { plate(-0.45, 0.13); plate(0.45, 0.13); run([[-0.45, 0.085, 0.026], [-0.3, -0.05, 0.03], [0, -0.13, 0.032], [0.3, -0.05, 0.03], [0.45, 0.085, 0.026]], 3); return; }
  for (const [x, l] of [[-0.16, 0.62], [0.16, 0.5]]) { const y = 0.33; plate(x, y); run([[x, y - 0.045, 0.026], [x + 0.004, y - l * 0.5, 0.024], [x, y - l, 0.024]], x * 9); const cy = y - l - 0.065; himo(k, Array.from({ length: 28 }, (_, i) => r4([x + Math.cos(i / 28 * TAU) * 0.041, cy + Math.sin(i / 28 * TAU) * 0.041, 0.028])), 0.0085, k.c, true, 72); k.box(0.022, 0.03, 0.022, x + 0.047, cy - 0.015, 0.028, k.c, 0.003); }
};

// ---------- 空きびん ----------
const GLASSES = { cha: '#3d2413', ao: '#28402f', tou: '#a9b8b0' };
const oldLabel = (key, col, lines) => picturePaint('dbin' + key, 256, 320, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(92,62,26,${rnd(i) * 0.13})`; x.beginPath(); x.arc(rnd(i + 0.2) * w, rnd(i + 0.6) * h, 2 + rnd(i + 0.9) * 22, 0, 7); x.fill(); } x.strokeStyle = x.fillStyle = 'rgba(58,28,20,.85)'; x.lineWidth = 5; x.strokeRect(14, 14, w - 28, h - 28); x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach(([s, y, z]) => { x.font = `bold ${z}px serif`; x.fillText(s, w / 2, y); }); });
const wrap = (g, r, h, y, wide, mat) => { const m = g.add(cached(geoCache, ['dlabel', r, h, wide].join(), () => new THREE.CylinderGeometry(r, r, h, 48, 1, true, -wide / 2, wide)), mat, 0, y + h / 2, 0); m.castShadow = false; };
const bottles = k => {
  const c = k.c, big = (x, z, a, lie, col) => { const g = k.sub(x, lie ? 0.0535 : 0, z, 0, a); if (lie) g.g.rotation.set(Math.PI / 2, 0, a); g.lathe([[0.001, 0.005], [0.03, 0.005], [0.046, 0.004], [0.0515, 0.01], [0.0525, 0.03], [0.0525, 0.2], [0.0525, 0.235], [0.046, 0.275], [0.026, 0.318], [0.0165, 0.345], [0.0145, 0.385], [0.0165, 0.388], [0.0165, 0.4], [0.011, 0.4], [0.01, 0.36]], col, 0, 0, 0); wrap(g, 0.0543, 0.125, 0.075, 2.5, oldLabel('sake', '#d8c9a2', [['夜', 92, 104], ['霧', 200, 104], ['清酒', 280, 34]])); return g; };
  if (k.pose === 'isshou') { big(-0.075, -0.03, 0.3, false, c); big(0.045, -0.055, -0.5, false, shade(c, 0.05)); big(0.12, 0.08, 1.9, false, c); return; } if (k.pose === 'taoreta') { big(0.19, 0.02, 1.35, true, c); return; }
  const small = (x, z, r, h, col, stop, n) => { const g = k.sub(x, 0, z, 0, n * 0.5 - 0.6); g.lathe([[0.001, 0.003], [r * 0.92, 0.001], [r, 0.005], [r, h * 0.66], [r * 0.86, h * 0.74], [r * 0.46, h * 0.8], [r * 0.44, h * 0.92], [r * 0.6, h * 0.93], [r * 0.6, h * 0.97], [r * 0.3, h * 0.97]], col, 0, 0, 0); if (stop) { g.cyl(r * 0.36, r * 0.3, h * 0.07, 0, h * 0.94, 0, M('wood', '#a98256')); } wrap(g, r + 0.001, h * 0.36, h * 0.16, 2.2, n % 2 ? oldLabel('doku', '#cfc09a', [['劇', 104, 120], ['薬', 226, 120]]) : oldLabel('kusuri', '#ddd2b4', [['第七', 88, 60], ['内服', 170, 60], ['用', 250, 56]])); };
  small(-0.06, -0.01, 0.028, 0.125, c, true, 1); small(0.004, -0.03, 0.022, 0.1, shade(c, 0.04), true, 2); small(0.055, 0.004, 0.025, 0.085, M('gloss', GLASSES.ao), false, 3); small(-0.012, 0.035, 0.018, 0.068, c, true, 4);
};

// ---------- 一斗缶とバケツ ----------
const cans = k => {
  const c = k.c; if (k.pose === 'baketsu') {
    k.lathe([[0.001, 0.014], [0.06, 0.014], [0.096, 0.013], [0.1, 0.004], [0.104, 0.002], [0.108, 0.014], [0.126, 0.13], [0.145, 0.25], [0.151, 0.256], [0.149, 0.262], [0.142, 0.257], [0.103, 0.02], [0.001, 0.018]], c, 0, 0, 0); for (const y of [0.075, 0.18]) { const r = 0.106 + (y - 0.002) / 0.248 * 0.039; himo(k, Array.from({ length: 32 }, (_, i) => r4([Math.cos(i / 32 * TAU) * r, y, Math.sin(i / 32 * TAU) * r])), 0.0024, c, true, 90); } k.cyl(0.124, 0.12, 0.002, 0, 0.115, 0, M('gloss', '#2b2a24')); // たまった水
    for (const s of [-1, 1]) { k.box(0.006, 0.04, 0.03, s * 0.146, 0.215, 0, OLDIRON, 0.002); } himo(k, Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI; return r4([Math.cos(a) * 0.152, 0.24 + Math.sin(a) * 0.035, Math.sin(a) * 0.15]); }), 0.0034, OLDIRON, false, 60); return;
  }
  const W = 0.238, H = 0.35; k.box(W, H, W, 0, 0, 0, c, 0.008); for (const y of [0, H - 0.012]) k.box(W + 0.007, 0.012, W + 0.007, 0, y, 0, shade(c, 0.05), 0.004); for (const s of [-1, 1]) { k.box(W - 0.06, 0.008, 0.004, 0, 0.055, s * (W / 2 + 0.0005), c, 0.002); k.box(W - 0.06, 0.008, 0.004, 0, H - 0.075, s * (W / 2 + 0.0005), c, 0.002); }
  k.add(plainPlane(0.15, 0.18), oldLabel('abura', '#b9a35f', [['機械', 100, 66], ['油', 215, 100]]), 0, 0.17, W / 2 + 0.0018).castShadow = false; k.cyl(0.022, 0.022, 0.012, 0.07, H, 0.07, OLDIRON); himo(k, [[-0.05, H, -0.02], [-0.045, H + 0.022, -0.02], [0, H + 0.03, -0.02], [0.045, H + 0.022, -0.02], [0.05, H, -0.02]], 0.0034, OLDIRON, false, 30);
};

joinCatalog({
  dsofa: { group: 'rest', name: '破れたソファ', w: 1.5, d: 0.8, h: 0.8, top: 0.425, deck: [1.12, 0.5, 0, 0.1, 0.425], tinted: true, m: 'leather', rc: '#5a3726', two: ['革', '足', M('furuki', '#43301f'), WOOD], forms: { kawa: ['革'], nuno: ['布'] }, build: wornSofa },
  dtansu: { group: 'store', name: '古いたんす', w: TANSU.w + 0.03, d: TANSU.d + 0.02, h: TANSU.h, top: TANSU.h, m: 'furuki', rc: '#6a4a33', two: ['本体', '金具', M('rust', '#3f3b36'), ['#c9ced6', '#3f3a45', '#e0b45a']], forms: { shimaru: ['しまっている'], hiraku: ['開けっぱなし'] }, build: oldChest },
  dtsui: { group: 'small', name: '病室のついたて', split: true, w: 1.5, d: 0.36, h: 1.6, m: 'shimi', rc: '#d3d3c6', two: ['布', 'わく', M('rust', '#c9cbc2'), FABRIC], build: wardScreen },
  dbin: { group: 'small', name: '空きびん', small: true, tinted: true, w: 0.17, d: 0.12, h: 0.125, m: 'gloss', rc: GLASSES.cha, forms: { kusuri: ['薬びん'], isshou: ['一升びん'], taoreta: ['一升びん(倒れた)'] }, build: bottles },
  dkan: { group: 'small', name: '一斗缶とバケツ', tinted: true, w: 0.25, d: 0.25, h: 0.38, top: 0.35, m: 'rust', rc: '#a9a894', forms: { itto: ['一斗缶'], baketsu: ['バケツ'] }, build: cans },
  dkeikou: { group: 'light', name: '古い蛍光灯', ceil: true, hit: true, len: 0.45, w: 1.22, d: 0.24, h: 0.26, light: [0.1, 3.4], bulb: 0.16, tint: '#e6f2d8', m: 'rust', rc: '#c4c5b8', forms: { futsu: ['まっすぐ'], katamuki: ['片方外れた'] }, build: oldTube },
  dsen: { group: 'wall', name: '古い洗面台', wall: true, w: 0.56, h: 0.6, d: 0.43, y: 0.8125, m: 'rust', rc: '#dcdcd2', two: ['陶器', '蛇口と管', M('rust', '#8f9088'), FABRIC], build: washbasin },
  ddoor: { group: 'wall', name: '重い扉', wall: true, onFloor: true, tinted: true, w: 0.95, h: 2.05, d: 0.12, y: 1.025, m: 'rust', rc: '#6f7a74', two: ['扉', 'わく', M('rust', '#4f5450'), FABRIC], forms: { tetsu: ['鉄の扉'], kugi: ['板を打ちつけた扉'] }, build: heavyDoor },
  dita: { group: 'wall', name: '板でふさいだ窓', wall: true, hole: 0.035, w: 0.95, h: 1.1, d: 0.1, y: 1.5, m: 'furuki', rc: '#4f3a2a', two: ['わく', '板', M('furuki', '#8f7a5c'), WOOD], build: boardedWindow },
  dkagami: { group: 'wall', name: '割れた鏡', wall: true, w: 0.5, h: 0.7, d: 0.04, y: 1.5, m: 'furuki', rc: '#5a3f2b', build: brokenMirror },
  dtokei: { group: 'wall', name: '止まった柱時計', wall: true, w: 0.34, h: 0.82, d: 0.13, y: 1.6875, m: 'furuki', rc: '#4f3324', two: ['本体', '金具', M('metal', '#94773f'), ['#c9ced6', '#3f3a45', '#e0b45a']], build: wallClock },
  dkumo: { group: 'wall', name: 'くもの巣', wall: true, dyed: true, w: 0.7, h: 0.7, d: 0.01, y: 2.125, m: 'matte', rc: '#f4f1ea', forms: { hidari: ['左のすみ'], migi: ['右のすみ'], maru: ['まるい巣'] }, build: cobweb },
  dkusari: { group: 'wall', name: '壁の鎖', wall: true, w: 0.46, h: 0.85, d: 0.06, y: 1.25, m: 'rust', rc: '#55514b', forms: { tareru: ['2本たれている'], wataru: ['横にわたした'] }, build: chains },
}, 'dim');
const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'furuki' ? WOOD : FABRIC)] } : {}) });
FORMS.dsofa = { kawa: CATALOG.dsofa, nuno: like('dsofa', { m: 'shimi', rc: '#77806c', two: ['布', '足', M('furuki', '#43301f'), WOOD] }) };
FORMS.dtansu = { shimaru: CATALOG.dtansu, hiraku: like('dtansu', { d: TANSU.open }) };
FORMS.dbin = { kusuri: CATALOG.dbin, isshou: like('dbin', { w: 0.36, d: 0.28, h: 0.4, rc: '#28402f' }), taoreta: like('dbin', { w: 0.44, d: 0.24, h: 0.11, rc: '#28402f' }) };
FORMS.dkan = { itto: CATALOG.dkan, baketsu: like('dkan', { w: 0.31, d: 0.31, h: 0.28, top: undefined, rc: '#a7abaa' }) };
FORMS.dkeikou = { futsu: CATALOG.dkeikou, katamuki: like('dkeikou', { h: 0.45 }) };
FORMS.ddoor = { tetsu: CATALOG.ddoor, kugi: like('ddoor', { m: 'furuki', rc: '#6a5440', two: ['扉', 'わく', M('furuki', '#43301f'), WOOD] }) };
FORMS.dkumo = Object.fromEntries(Object.keys(CATALOG.dkumo.forms).map(p => [p, CATALOG.dkumo]));
FORMS.dkusari = { tareru: CATALOG.dkusari, wataru: like('dkusari', { w: 1, h: 0.4 }) };
}
