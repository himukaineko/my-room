// 仄暗い部屋に合う物。パイプベッド、パイプ椅子、木の格子(座敷牢)、裸電球、配管など。約束ごとは modern.js と同じ
// 部屋の壁や床のよごれは grime.js。ほかのファイルと名前がぶつからないように、全体を { } で囲む

// どの家具にも使える、古びた素材。two は、はげたりしみたりした所の色
Object.assign(PATTERN, {
  rust: { two: '#6b3b1d', size: [0.7, 0.7], px: [512, 512], n: 2.4, at: (u, v) => { const a = fbm(u * 9, v * 9, 9, 9, 6, 500), s = vnoise(u * 90, v * 90, 90, 90, 506), big = fbm(u * 2, v * 2, 2, 2, 2, 508), f = a * 0.66 + big * 0.34 + (s - 0.5) * 0.05, w = ramp(0.592, 0.612, f), rim = Math.exp(-Math.pow((f - 0.594) / 0.014, 2)); return { c: [1, 0.9 + 0.1 * a - 0.3 * rim - 0.42 * w * s - 0.12 * ramp(0.49, 0.59, f), w * 0.95], h: 0.4 - w * 0.35 + w * s * 0.4 + rim * 0.2, r: 0.85 + 0.45 * w }; } },
  shimi: { two: '#6f5329', size: [1.1, 1.1], px: [512, 512], n: 2, at: (u, v) => { const a = fbm(u * 4, v * 4, 4, 4, 5, 520), k = 110, t = 0.86 + 0.07 * Math.sin(u * k * 6.28319) * Math.sin(v * k * 6.28319) + 0.07 * vnoise(u * 160, v * 160, 160, 160, 526), ring = Math.exp(-Math.pow((a - 0.575) / 0.012, 2)), b = fbm(u * 7, v * 7, 7, 7, 4, 530), ring2 = Math.exp(-Math.pow((b - 0.62) / 0.012, 2)); return { c: [1, t, Math.min(0.7, 0.34 * ring + 0.1 * ramp(0.57, 0.62, a) + 0.26 * ring2 + 0.1 * ramp(0.61, 0.66, b) + 0.2 * ramp(0.35, 0.7, a))], h: t, r: 1 }; } },
  furuki: { two: '#1d1510', size: [1.5, 0.7], px: [512, 1024], n: 2.2, at: (u, v) => { const g = grain(u, v, 5), split = ramp(0.7, 0.8, vnoise(u * 3, v * 74, 3, 74, 540)) * ramp(0.4, 0.62, fbm(u * 4, v * 9, 4, 9, 3, 542)), soot = ramp(0.42, 0.72, fbm(u * 5, v * 6, 5, 6, 5, 546)); return { c: [1, 0.62 + 0.42 * g.c, Math.min(0.92, 0.85 * split + 0.5 * soot)], h: g.h * 0.7 - split * 1.3, r: 1 }; } },
});
Object.assign(KINDS, {
  rust: { name: 'さびた鉄', r: 0.72, pal: ['#c9cbc2', '#3a3b3c', '#7d8f86', '#8a8f96', '#8c4a34', '#b7a878'] },
  furuki: { name: '古びた木', r: 1, pal: ['#6a4a33', '#8a7358', '#43301f', '#8f8a7e', '#a08a68', '#33312f'] },
  shimi: { name: 'しみの布', r: 1, pal: ['#d8cfb8', '#8f8f88', '#6d7566', '#7a6552', '#59606b', '#4b4745'] },
});
{
const TAU = 6.28319, mixTo = (a, b, t) => a + (b - a) * t, pick4 = p => p.map(v => +v.toFixed(4)), RUBBER = M('matte', '#1c1b1a'), DARKIN = M('matte', '#141210');
const line3 = (n, f) => Array.from({ length: n }, (_, i) => pick4(f(i / (n - 1))));
// 左右対称の、上が丸いパイプのわく。x: 横の半分、y0 から y1 まで、r: かどの丸み
const archPipe = (k, x, y0, y1, r, thick, col, at = y => 0) => { const p = [[-x, y0], [-x, mixTo(y0, y1 - r, 0.5)], [-x, y1 - r], [-x + r * 0.3, y1 - r * 0.3], [-x + r, y1], [0, y1], [x - r, y1], [x - r * 0.3, y1 - r * 0.3], [x, y1 - r], [x, mixTo(y0, y1 - r, 0.5)], [x, y0]].map(([a, b]) => pick4([a, b, at(b)])); return himo(k, p, thick, col, false, 90); };

// ---------- パイプベッド ----------
const BED = { x: 0.47, z: 1.005, rail: 0.3, r: 0.0165 };
function bedFrame(k) {
  const { x, z, rail, r } = BED, c = k.c;
  for (const [s, h] of [[-1, 0.96], [1, 0.72]]) { // 頭と足もとの柵
    archPipe(k, x, 0.02, h, 0.11, r, c, () => s * z); k.rod([-x, rail + 0.06, s * z], [x, rail + 0.06, s * z], 0.011, c); k.rod([-x, h - 0.13, s * z], [x, h - 0.13, s * z], 0.0095, c);
    for (let i = 1; i < 8; i++) { const a = -x + i * x / 4; k.rod([a, rail + 0.06, s * z], [a, h - 0.13, s * z], 0.0068, c); } for (const i of [-1, 0, 1]) k.rod([i * x / 2, h - 0.13, s * z], [i * x / 2, h, s * z], 0.0068, c);
    for (const q of [-1, 1]) { k.cyl(0.021, 0.024, 0.03, q * x, 0, s * z, RUBBER); k.cyl(0.0225, 0.0225, 0.05, q * x, rail - 0.02, s * z, c); k.ball(0.0105, q * (x + 0.012), rail + 0.005, s * z, c); }
  }
  for (const s of [-1, 1]) { k.box(0.026, 0.036, z * 2 - 0.03, s * (x - 0.012), rail - 0.016, 0, c, 0.004); k.rod([s * (x - 0.03), rail - 0.01, 0], [s * (x - 0.03), 0.015, 0.0], 0.012, c); k.cyl(0.016, 0.018, 0.022, s * (x - 0.03), 0, 0, RUBBER); }
  k.rod([-x + 0.03, 0.12, 0], [x - 0.03, 0.12, 0], 0.009, c);
  // 金あみの床
  const wire = shade(c, -0.12); for (let i = 1; i < 26; i++) { const a = -z + i * z / 13; k.rod([-x + 0.02, rail + 0.006, a], [x - 0.02, rail + 0.006, a], 0.0021, wire); } for (let i = -4; i <= 4; i++) k.rod([i * 0.098, rail + 0.01, -z + 0.03], [i * 0.098, rail + 0.01, z - 0.03], 0.0021, wire);
  for (const s of [-1, 1]) k.box(x * 2 - 0.05, 0.03, 0.02, 0, rail - 0.01, s * (z - 0.035), c, 0.003);
}
// 使いこんだ、しわのよった毛布。横からたれる
const blanketGeo = top => sheet('gmofu' + top, (u, v) => {
  const s = (u - 0.5) * 1.3, z = mixTo(0.955, -0.27, v) + 0.03 * Math.sin(u * 9) * v, half = 0.446, a = Math.abs(s), sg = Math.sign(s), over = Math.max(0, a - half), bend = 1 - Math.exp(-over / 0.03);
  const crease = (fbm(u * 5 + v * 3 + 20, v * 9 - u * 2 + 20, 999, 999, 4, 560) - 0.5) * 0.06 + 0.007 * Math.sin((u * 3 + v * 5.5) * TAU) * Math.sin(v * 3.1), low = 0.03 * Math.sin(v * 17 + sg) + 0.02 * Math.sin(v * 41 + sg * 2);
  const x = sg * (Math.min(a, half) + bend * 0.042) + (over > 0 ? sg * 0.009 * Math.sin(v * 38 + sg) * Math.min(1, over / 0.1) : 0), y = top + 0.024 - Math.max(0, over - 0.012) * (1 + low * 2) + Math.max(-0.008, crease) * (1 - 0.6 * bend); return [x, Math.max(y, top - 0.19), z];
}, 90, 90, 1.25, 1.3);
function pipeBed(k) {
  bedFrame(k); if (k.pose === 'hone') return; const y = BED.rail + 0.012, bare = k.pose === 'mat', mat = bare ? k.c2 : k.c3;
  k.puff(0.9, 0.12, 1.94, 0, y, 0, mat, { r: 0.035, nx: 4, nz: 9, dep: 0.011, soft: 0.008, pow: 0.3 }); for (const s of [-1, 1]) for (const h of [0.012, 0.108]) k.rod([s * 0.452, y + h, -0.94], [s * 0.452, y + h, 0.94], 0.0035, shade(mat, -0.1)); // ふちの縫い目
  if (bare) return; const top = y + 0.122; k.add(blanketGeo(top), bothSides(k.c2), 0, 0, 0); const roll = k.puff(0.985, 0.05, 0.2, 0, top + 0.004, -0.31, shade(k.c2, 0.08), { r: 0.024, dep: 0, soft: 0.016 }); roll.rotation.y = 0.02;
  const p = k.puff(0.52, 0.1, 0.32, 0.02, top - 0.012, -0.72, shade(k.c3, 0.04), { r: 0.048, dep: 0.034, soft: 0.02, pow: 0.4, seed: 5 }); p.rotation.y = 0.09;
}

// ---------- パイプ椅子 ----------
const backAt = y => y < 0.44 ? mixTo(0.2, -0.055, y / 0.44) : mixTo(-0.055, -0.185, (y - 0.44) / 0.36);
function chairPads(g, k, seat, back) {
  const s = g.sub(...seat), b = g.sub(...back); s.puff(0.385, 0.036, 0.37, 0, 0, 0, k.c2, { r: 0.017, dep: 0.004, soft: 0.004 }); s.box(0.375, 0.008, 0.355, 0, -0.007, 0, k.c, 0.003);
  b.add(sheet('gchairback', (u, v) => { const a = -u * TAU, q = Math.cos(a), n = Math.sin(a), w = 0.198 * Math.sign(q) * Math.pow(Math.abs(q), 0.22); return [w, (v - 0.5) * 0.17, 0.013 * n * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 6)), 0.5) - 0.022 * (1 - w * w / 0.04)]; }, 72, 16, 0.8, 0.17), bothSides(k.c2), 0, 0, 0);
}
function openChair(g, k) {
  const r = 0.0112, X = 0.207, c = k.c; archPipe(g, X, 0.012, 0.8, 0.055, r, c, backAt); g.rod([-X, 0.05, backAt(0.05)], [X, 0.05, backAt(0.05)], 0.008, c);
  for (const s of [-1, 1]) { himo(g, [[s * 0.183, 0.418, 0.165], [s * 0.183, 0.4, 0.15], [s * 0.183, 0.21, -0.02], [s * 0.183, 0.012, -0.2]], r, c, false, 40); g.rod([s * 0.183, 0.418, 0.17], [s * 0.183, 0.418, -0.17], 0.0085, c); g.disc(0.0125, 0.03, s * 0.197, 0.228, 0.07, c).rotation.set(0, 0, Math.PI / 2);
    for (const [x, z] of [[X, backAt(0.012)], [0.183, -0.2]]) g.cyl(0.0145, 0.0165, 0.026, s * x, 0, z, RUBBER); }
  g.rod([-0.183, 0.05, -0.165], [0.183, 0.05, -0.165], 0.008, c); chairPads(g, k, [0, 0.428, -0.008], [0, 0.69, backAt(0.69) + 0.012, -0.345]);
}
function pipeChair(k) {
  if (k.pose === 'tatamu') { // 壁に立てかけた形。わくも座面も、1枚の板のように重なる
    const g = k.sub(0, 0.004, 0.066, -0.155), r = 0.0112, c = k.c; archPipe(g, 0.207, 0.012, 0.9, 0.055, r, c); g.rod([-0.207, 0.06, 0], [0.207, 0.06, 0], 0.008, c);
    for (const s of [-1, 1]) { g.rod([s * 0.183, 0.5, 0.014], [s * 0.183, 0.05, 0.014], r, c); g.cyl(0.0145, 0.0165, 0.026, s * 0.207, 0, 0, RUBBER); g.cyl(0.0145, 0.0165, 0.026, s * 0.183, 0.036, 0.014, RUBBER); } g.rod([-0.183, 0.1, 0.014], [0.183, 0.1, 0.014], 0.008, c);
    chairPads(g, k, [0, 0.49, 0.022, Math.PI / 2], [0, 0.79, 0.012]); return;
  }
  if (k.pose === 'taoreta') { const g = k.sub(0.3, 0.2185, 0.0, 0, 0.35); g.g.rotation.set(0, 0.35, Math.PI / 2); openChair(g, k); return; } // 横に倒れている
  openChair(k, k);
}

// ---------- 木の格子と、くぐり戸 ----------
// 横の間かくは 12.5cm。となりに並べても、そのまま続く
const STEP = 0.125, TALL = 2.48, BAR = 0.056;
const upright = (k, x, y0, y1, w = BAR, z = 0, d = BAR) => k.box(w, +(y1 - y0).toFixed(4), d, x, y0, z, shade(k.c, (rnd(Math.round(x * 80) + 7) - 0.5) * 0.07), 0.004);
function lattice(k, x0, x1, y0, y1) {
  for (let i = 0; x0 + STEP * (i + 0.5) < x1; i++) upright(k, x0 + STEP * (i + 0.5), y0, y1);
}
const beams = (k, x0, x1, list, d = 0.036) => { for (const [y, h] of list) k.box(+(x1 - x0).toFixed(4), h, d, (x0 + x1) / 2, y, 0, shade(k.c, -0.04), 0.003); };
const pegs = (k, x0, x1, ys) => { for (let i = 0; x0 + STEP * (i + 0.5) < x1; i++) for (const y of ys) for (const s of [-1, 1]) k.disc(0.0062, 0.003, x0 + STEP * (i + 0.5), y, s * (BAR / 2 + 0.0008), M('rust', '#2c2b2a')).castShadow = false; }; // 頭の丸いくぎ
const SPAN = { haba1: 1, haba05: 0.5, haba15: 1.5 };
function koushi(k) {
  if (k.pose === 'hashira') { k.box(0.118, TALL, 0.118, 0, 0, 0, k.c, 0.006); return; }
  const W = SPAN[k.pose] || 1, a = -W / 2, b = W / 2; k.box(W, 0.1, 0.11, 0, 0, 0, shade(k.c, -0.05), 0.004); k.box(W, 0.1, 0.11, 0, TALL - 0.1, 0, shade(k.c, -0.05), 0.004);
  lattice(k, a, b, 0.095, TALL - 0.095); beams(k, a, b, [[0.62, 0.06], [1.24, 0.06], [1.86, 0.06]]); pegs(k, a, b, [0.65, 1.27, 1.89]);
}
function padlock(k, x, y, z) { // 南京錠
  const iron = M('rust', '#4a4640'), g = k.sub(x, y, z); g.box(0.05, 0.046, 0.019, 0, -0.046, 0, iron, 0.006); himo(g, line3(15, t => { const a = Math.PI * t; return [Math.cos(a) * 0.017, Math.sin(a) * 0.026 + (t < 0.01 || t > 0.99 ? -0.004 : 0), 0]; }), 0.0042, iron, false, 40); g.disc(0.0055, 0.003, 0, -0.02, 0.0103, DARKIN); g.box(0.003, 0.011, 0.003, 0, -0.034, 0.0095, DARKIN, 0.001);
}
function koushiDoor(k) { // 左がわが低い引き戸。あけると、右の格子の前に重なる
  const open = k.pose === 'aku', a = -0.5, b = 0.5, H = 1.34, Z = 0.047; k.box(1, 0.1, 0.11, 0, 0, 0, shade(k.c, -0.05), 0.004); k.box(1, 0.1, 0.11, 0, TALL - 0.1, 0, shade(k.c, -0.05), 0.004);
  lattice(k, 0, b, 0.095, TALL - 0.095); lattice(k, a, 0, H + 0.05, TALL - 0.095); beams(k, 0, b, [[0.62, 0.06], [1.24, 0.06]]); beams(k, a, b, [[1.86, 0.06]]); k.box(1, 0.085, 0.075, 0, H, -0.004, shade(k.c, -0.05), 0.004); upright(k, a + 0.022, 0.095, H + 0.02, 0.044, 0, 0.07); upright(k, 0.0, 0.095, H + 0.02, 0.05, -0.004, 0.066); pegs(k, 0, b, [0.65, 1.27, 1.89]); pegs(k, a, 0, [1.89]);
  k.box(1, 0.026, 0.03, 0, H + 0.012, Z, shade(k.c, -0.07), 0.003); // 上のみぞ
  const g = k.sub(open ? 0.247 : -0.247, 0.1, Z), w = 0.49, h = H - 0.085, t = 0.03, c = shade(k.c, 0.02); g.c = c; for (const s of [-1, 1]) g.box(0.046, h, t, s * (w - 0.046) / 2, 0, 0, c, 0.003); for (const y of [0, h * 0.36, h * 0.68, h - 0.05]) g.box(w - 0.08, 0.05, t - 0.004, 0, y, 0, c, 0.003);
  for (let i = -2; i <= 2; i++) g.box(0.026, h - 0.06, 0.02, i * 0.066, 0.03, -0.002, c, 0.002); const iron = M('rust', '#4a4640');
  g.box(0.12, 0.03, 0.005, w / 2 - 0.06, h * 0.52, t / 2 + 0.002, iron, 0.001); if (open) { g.rod([w / 2 - 0.02, h * 0.52 + 0.015, t / 2], [w / 2 - 0.02, h * 0.52 + 0.015, t / 2 + 0.016], 0.004, iron); return; }
  k.box(0.07, 0.03, 0.005, 0.035, 0.1 + h * 0.52, 0.0315, iron, 0.001); padlock(k, 0.004, 0.1 + h * 0.52 - 0.006, 0.072);
}

// ---------- お膳 ----------
function ozen(k) {
  const rim = k.c2, W = 0.33, y = 0.135; k.box(W, 0.012, W, 0, y, 0, k.c, 0.003); for (const s of [-1, 1]) { k.box(W, 0.03, 0.01, 0, y + 0.004, s * (W / 2 - 0.004), rim, 0.003); k.box(0.01, 0.03, W, s * (W / 2 - 0.004), y + 0.004, 0, rim, 0.003); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const g = k.sub(x * (W / 2 - 0.045), 0, z * (W / 2 - 0.045)); g.box(0.022, 0.132, 0.05, 0, 0, 0, k.c, 0.004); g.box(0.034, 0.012, 0.062, 0, 0, 0, k.c, 0.004); }
  const top = y + 0.012, bowl = (x, z, r, h, col, inside, fill) => { const g = k.sub(x, top, z); g.lathe([[r * 0.42, 0], [r * 0.44, 0.01], [r * 0.6, 0.016], [r * 0.92, h * 0.62], [r, h]], col, 0, 0, 0); g.lathe([[0.001, 0.017], [r * 0.5, 0.019], [r * 0.88, h * 0.62], [r * 0.975, h - 0.001]], inside, 0, 0, 0); fill(g); };
  bowl(-0.075, 0.07, 0.056, 0.056, M('gloss', '#8f958d'), M('gloss', '#c9c8bb'), g => { g.ball(0.047, 0, 0.041, 0, M('fabric', '#ece6d6'), 1, 0.42, 1); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.042 * Math.sqrt(i / 46); const m = g.ball(0.0034, Math.sin(a) * r, 0.0405 + 0.0195 * Math.sqrt(1 - r * r / 0.0023), Math.cos(a) * r, M('matte', '#f1ecdf'), 1, 0.7, 1.7); m.rotation.y = i * 1.7; } });
  bowl(0.08, 0.07, 0.054, 0.052, M('gloss', '#1d1614'), M('gloss', '#7a2019'), g => { g.cyl(0.0465, 0.0465, 0.002, 0, 0.034, 0, M('gloss', '#8a6536')); for (let i = 0; i < 5; i++) g.box(0.011, 0.007, 0.011, Math.sin(i * 1.9) * 0.024, 0.033, Math.cos(i * 1.9) * 0.02, M('matte', '#e9e0c6'), 0.001); });
  const p = k.sub(0.0, top, -0.075); p.lathe([[0.001, 0.003], [0.03, 0.0035], [0.046, 0.009], [0.05, 0.013]], M('gloss', '#b9bcb1'), 0, 0, 0); for (let i = 0; i < 3; i++) { const m = p.cyl(0.0145, 0.0145, 0.005, -0.017 + i * 0.016, 0.006 + i * 0.002, 0.003 * i, M('gloss', '#d1a637')); m.rotation.set(0.25, 0, -0.3); }
  for (const z of [0.138, 0.147]) k.rod([-0.115, top + 0.004, z], [0.115, top + 0.004, z - 0.003], 0.0028, M('wood', '#5b2a20'));
}

// ---------- ろうそく ----------
const WAX = M('gloss', '#e9dfc6');
function candleAt(k, x, y, z, r, h, seed) {
  const g = k.sub(x, y, z); g.lathe([[r * 1.02, 0], [r, h * 0.3], [r * 0.97, h - 0.004], [r * 0.8, h], [0.001, h - 0.003]], WAX, 0, 0, 0);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed, l = h * (0.25 + 0.6 * rnd(seed + i * 3)), q = r * (0.13 + 0.12 * rnd(seed + i)); himo(g, [[Math.sin(a) * r * 0.86, h - 0.002, Math.cos(a) * r * 0.86], [Math.sin(a) * r * 1.02, h - 0.01, Math.cos(a) * r * 1.02], [Math.sin(a) * r * 1.03, h - l, Math.cos(a) * r * 1.03]].map(pick4), q, WAX, false, 14); g.ball(q * 1.35, Math.sin(a) * r * 1.04, h - l, Math.cos(a) * r * 1.04, WAX); }
  g.rod([0, h - 0.004, 0], [0.0015, h + 0.009, 0], 0.0011, DARKIN); if (k.lit) { g.glow(g.ball(0.0062, 0, h + 0.0195, 0, WAX, 1, 2.3, 1), '#ffc061', 3.2); }
}
function candles(k) {
  if (k.pose === 'sara') { // 皿の上で、とけて流れた3本
    k.lathe([[0.001, 0.004], [0.06, 0.004], [0.088, 0.012], [0.094, 0.016], [0.09, 0.012], [0.06, 0], [0.001, 0]], k.c, 0, 0, 0); k.add(sheet('grou', (u, v) => { const a = -u * TAU, r = (0.062 + 0.009 * Math.sin(a * 3 + 1) + 0.006 * Math.sin(a * 7)) * (1 - v); return [Math.sin(a) * r, 0.005 + 0.007 * Math.pow(v, 0.35), Math.cos(a) * r]; }, 60, 10, 0.3, 0.06), bothSides(WAX), 0, 0, 0);
    candleAt(k, -0.026, 0.01, 0.01, 0.0165, 0.105, 1); candleAt(k, 0.027, 0.01, 0.018, 0.0155, 0.062, 4); candleAt(k, 0.008, 0.01, -0.032, 0.017, 0.034, 7); return;
  }
  k.lathe([[0.001, 0.003], [0.05, 0.003], [0.062, 0.014], [0.066, 0.02], [0.063, 0.014], [0.05, 0], [0.001, 0]], k.c, -0.03, 0, 0); k.lathe([[0.0175, 0], [0.0175, 0.028], [0.021, 0.031], [0.0185, 0.031]], k.c, -0.03, 0.003, 0); // 持ち手のある手燭
  himo(k, [[0.026, 0.013, 0], [0.05, 0.018, 0], [0.085, 0.02, 0], [0.125, 0.017, 0], [0.138, 0.022, 0]], 0.0052, k.c, false, 40); k.ball(0.0062, 0.138, 0.022, 0, k.c); himo(k, line3(17, t => [0.05 + Math.cos(t * TAU) * 0.014, 0.034 + Math.sin(t * TAU) * 0.014, 0]).slice(0, 16), 0.0032, k.c, true, 48); candleAt(k, -0.03, 0.012, 0, 0.0145, 0.118, 2);
}

// ---------- 裸電球 ----------
function nakedBulb(k) {
  const b = k.sub(0, -k.len, 0); k.cyl(0.04, 0.034, 0.026, 0, -0.026, 0, k.c); k.cyl(0.0034, 0.0034, +(k.len - 0.02).toFixed(3), 0, -k.len, 0, M('fabric', '#2a2420')).castShadow = false; // 布でまいたコード
  b.lathe([[0.009, 0.004], [0.0175, -0.004], [0.0195, -0.03], [0.021, -0.052], [0.018, -0.053]], k.c, 0, 0, 0); b.cyl(0.0135, 0.0135, 0.014, 0, -0.064, 0, BRASS); const g = b.lathe([[0.0135, -0.062], [0.017, -0.078], [0.0285, -0.1], [0.0315, -0.122], [0.0245, -0.143], [0.012, -0.152], [0.001, -0.1535]], M('gloss', '#efe6d2'), 0, 0, 0); b.glow(g, '#ffd694', 2.6);
  himo(b, [[0.017, -0.03, 0], [0.03, -0.034, 0.002], [0.032, -0.09, 0.004], [0.031, -0.2, 0.002]], 0.0011, M('fabric', '#8f8570'), false, 30); b.ball(0.005, 0.031, -0.203, 0.002, M('gloss', '#e6dfce'), 1, 1.5, 1); // 引きひも
}

// ---------- 事務机とロッカー ----------
function steelDesk(k) {
  const W = 1, D = 0.6, H = 0.72, c = k.c, dark = shade(c, -0.12); k.box(W, 0.028, D, 0, H - 0.028, 0, k.c2, 0.004); k.box(W + 0.006, 0.014, D + 0.006, 0, H - 0.0215, 0, M('metal', '#8f9294'), 0.004); k.box(W - 0.02, 0.055, D - 0.03, 0, H - 0.083, -0.005, c, 0.003);
  const px = 0.3, pw = 0.38; k.box(pw, 0.575, D - 0.03, px, 0.07, -0.008, c, 0.004); k.box(W - pw - 0.04, 0.34, 0.012, -0.19, 0.3, -D / 2 + 0.03, c, 0.002); // 右の引き出しと、奥の板
  let y = 0.075; for (const h of [0.265, 0.145, 0.145]) { k.box(pw - 0.018, h - 0.01, 0.014, px, y, D / 2 - 0.02, shade(c, 0.03), 0.004); k.box(0.1, 0.018, 0.005, px, y + h - 0.052, D / 2 - 0.0125, dark, 0.002); k.box(0.1, 0.006, 0.013, px, y + h - 0.034, D / 2 - 0.009, STEEL, 0.002); k.box(0.052, 0.022, 0.002, px, y + h - 0.085, D / 2 - 0.0125, M('fabric', '#d9ceb0'), 0.0005); y += h + 0.004; }
  k.box(0.5, 0.05, 0.012, -0.21, H - 0.083, D / 2 - 0.02, shade(c, 0.03), 0.003); k.box(0.09, 0.006, 0.012, -0.21, H - 0.06, D / 2 - 0.01, STEEL, 0.002); k.disc(0.0065, 0.005, 0.44, H - 0.055, D / 2 - 0.018, BRASS);
  for (const x of [-W / 2 + 0.028, px - pw / 2 + 0.02, W / 2 - 0.028]) for (const z of [-1, 1]) { if (x < 0) k.box(0.03, H - 0.06, 0.03, x, 0.02, z * (D / 2 - 0.035), c, 0.003); else k.box(0.03, 0.06, 0.03, x, 0.02, z * (D / 2 - 0.05), c, 0.003); k.cyl(0.013, 0.017, 0.021, x, 0, z * (D / 2 - (x < 0 ? 0.035 : 0.05)), RUBBER); } k.box(0.022, 0.03, D - 0.09, -W / 2 + 0.028, 0.12, 0, c, 0.003);
}
const LOCK = { w: 0.9, d: 0.45, h: 1.79, open: 0.72 };
function locker(k) {
  const { w, d, h, open } = LOCK, ajar = k.pose === 'aku', g = k.sub(0, 0, ajar ? (d - open) / 2 : 0), c = k.c, y0 = 0.06, dw = w / 3, inside = shade(c, -0.14);
  g.box(w - 0.03, y0, d - 0.04, 0, 0, -0.01, shade(c, -0.18), 0.003); g.box(w, 0.018, d, 0, y0, 0, c, 0.003); g.box(w, 0.018, d, 0, h - 0.018, 0, c, 0.003); g.box(w - 0.004, h - y0 - 0.004, 0.012, 0, y0, -d / 2 + 0.007, inside, 0.002); for (let i = 0; i < 4; i++) g.box(0.014, h - y0 - 0.01, d - 0.004, -w / 2 + 0.007 + i * (w - 0.014) / 3, y0 + 0.004, 0, i % 3 ? inside : c, 0.002);
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * dw, swing = ajar && i === 1, H = h - y0 - 0.044, p = g.sub(cx - dw / 2 + 0.012, y0 + 0.022, d / 2 - 0.004, 0, swing ? -1.18 : 0), W = dw - 0.022, face = shade(c, (rnd(i + 3) - 0.5) * 0.05); g.box(dw - 0.02, 0.012, d - 0.05, cx, 1.46, -0.01, inside, 0.002);
    p.box(W, H, 0.012, W / 2, 0, 0, face, 0.004); p.box(W - 0.05, H - 0.05, 0.006, W / 2, 0.025, 0.006, shade(face, 0.025), 0.005); for (const y of [0.13, H - 0.2]) for (let n = 0; n < 5; n++) { const s = p.box(0.12, 0.009, 0.007, W / 2, y + n * 0.021, 0.009, shade(face, -0.03), 0.002); s.rotation.x = 0.5; p.box(0.115, 0.0045, 0.002, W / 2, y - 0.004 + n * 0.021, 0.0095, DARKIN, 0.0005).castShadow = false; } // 空気ぬき
    p.box(0.07, 0.03, 0.003, W / 2, H - 0.255, 0.01, M('metal', '#8f9294'), 0.001); p.box(0.06, 0.021, 0.002, W / 2, H - 0.2505, 0.0115, M('fabric', '#d9ceb0'), 0.0005); p.box(0.026, 0.105, 0.006, W - 0.032, H * 0.5, 0.01, M('metal', '#8a8c8e'), 0.004); p.box(0.011, 0.07, 0.013, W - 0.032, H * 0.5 + 0.017, 0.017, STEEL, 0.004); p.disc(0.005, 0.004, W - 0.032, H * 0.5 - 0.022, 0.012, BRASS);
    if (swing) { g.rod([cx - dw / 2 + 0.01, 1.4, -0.02], [cx + dw / 2 - 0.01, 1.4, -0.02], 0.008, STEEL); himo(g, [[cx + 0.03, 1.413, -0.02], [cx + 0.03, 1.4, -0.031], [cx + 0.03, 1.385, -0.018], [cx + 0.03, 1.355, -0.02]], 0.0022, STEEL, false, 24); himo(g, [[cx + 0.03, 1.355, -0.02], [cx + 0.03, 1.3, 0.13], [cx + 0.03, 1.295, -0.02], [cx + 0.03, 1.3, -0.17]], 0.003, STEEL, true, 60); }
  }
}

// ---------- 木箱 ----------
function crate(k) {
  const W = 0.52, D = 0.36, H = 0.33, t = 0.012, n = 3, gap = 0.012, h = (H - gap * (n - 1)) / n, tone = i => shade(k.c, (rnd(i + 41) - 0.5) * 0.12);
  for (let i = 0; i < n; i++) { const y = i * (h + gap); for (const s of [-1, 1]) { k.box(W, h, t, 0, y, s * (D - t) / 2, tone(i * 4 + s), 0.002); k.box(t, h, D - t * 2, s * (W - t) / 2 - s * 0.002, y, 0, tone(i * 4 + s + 20), 0.002); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.03, H - 0.01, 0.026, x * (W / 2 - 0.03), 0, z * (D / 2 - 0.026), shade(k.c, -0.1), 0.002); for (let i = 0; i < 4; i++) k.box(W - 0.004, 0.011, (D - 0.03) / 4, 0, H - 0.001, (i - 1.5) * D / 4, tone(i + 60), 0.002); // ふた
  for (const x of [-1, 1]) for (let i = 0; i < n; i++) for (const q of [0.3, 0.7]) k.disc(0.0035, 0.002, x * (W / 2 - 0.03), i * (h + gap) + h * q, D / 2 + 0.0006, M('rust', '#4a4640')).castShadow = false;
}

// ---------- 配管 ----------
function pipesOnWall(k) {
  const up = k.pose === 'tate', L = up ? TALL : 1.5, g = k.sub(0, 0, 0), c = k.c, z = 0.062; if (up) g.g.rotation.z = Math.PI / 2; // 横向きに作って、縦は回す
  const collar = (x, y, r, w = 0.03) => { const m = g.cyl(r, r, w, x, y - w / 2, z, shade(c, -0.05)); m.rotation.z = Math.PI / 2; }, band = (x, y, r) => { g.box(0.022, 0.012, z, x, y - r - 0.012, z / 2, IRON, 0.002); himo(g, line3(17, t => [x, y + Math.cos(t * TAU) * (r + 0.003), z + Math.sin(t * TAU) * (r + 0.003)]).slice(0, 16), 0.0045, IRON, true, 40); g.box(0.03, r * 2 + 0.07, 0.004, x, y - r - 0.035, 0.002, IRON, 0.001); };
  for (const [y, r] of [[0.085, 0.037], [-0.03, 0.022], [-0.105, 0.014]]) { g.rod([-L / 2, y, z], [L / 2, y, z], r, c); for (const x of [-L / 2 + 0.2, L / 2 - 0.2]) band(x, y, r); for (const x of r > 0.03 ? [-0.27, -0.236, 0.42] : r > 0.02 ? [0.0] : []) collar(x, y, r * 1.45); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const m = g.cyl(0.0045, 0.0045, 0.074, -0.253, 0.085 + Math.cos(a) * 0.046 - 0.037, z + Math.sin(a) * 0.046, IRON); m.rotation.z = Math.PI / 2; } // つなぎ目のボルト
  // 栓の輪
  const wheel = k.c2, vx = 0.16, vz = z + 0.105; g.ball(0.036, vx, -0.03, z, c, 1.2, 1, 1); g.rod([vx, -0.03, z], [vx, -0.03, vz], 0.007, STEEL); g.disc(0.02, 0.03, vx, -0.03, z + 0.04, c); himo(g, line3(33, t => [vx + Math.cos(t * TAU) * 0.055, -0.03 + Math.sin(t * TAU) * 0.055, vz]).slice(0, 32), 0.0072, wheel, true, 96); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; g.rod([vx, -0.03, vz], [vx + Math.cos(a) * 0.055, -0.03 + Math.sin(a) * 0.055, vz], 0.0055, wheel); } g.disc(0.013, 0.012, vx, -0.03, vz, wheel);
}

// ---------- 格子の窓 ----------
function barredWindow(k) {
  const W = 0.9, H = 0.62, wood = k.pose === 'ki', t = wood ? 0.07 : 0.045, z0 = REAL ? -0.05 : 0.008, d = 0.1; if (REAL) outdoors(k, W, H); else k.add(skyPane(W, H), SKY, 0, 0, 0.003);
  for (const s of [-1, 1]) { k.box(t, H, d, s * (W - t) / 2, -H / 2, z0 + d / 2, k.c, 0.004); k.box(W + (wood ? 0.05 : 0), t, d + 0.004, 0, s * (H - t) / 2 - t / 2, z0 + d / 2, k.c, 0.004); }
  const n = wood ? 6 : 7, step = (W - t * 2) / n; for (let i = 1; i < n; i++) { const x = -W / 2 + t + i * step; if (wood) k.box(0.05, H - t * 2 + 0.01, 0.05, x, -H / 2 + t - 0.005, z0 + 0.055, shade(k.c, (rnd(i) - 0.5) * 0.08), 0.004); else k.rod([x, -H / 2 + t, z0 + 0.06], [x, H / 2 - t, z0 + 0.06], 0.0095, k.c); }
  for (const y of wood ? [0] : [-0.1, 0.1]) k.box(W - t * 2 + 0.004, wood ? 0.035 : 0.026, wood ? 0.02 : 0.007, 0, y - 0.015, z0 + (wood ? 0.055 : 0.06), k.c, 0.002);
}

// ---------- 壁のいたみ ----------
const decal = (key, c, draw) => cached(matCache, ['gdecal', key, c, REAL].join(), () => { const m = new THREE.MeshStandardMaterial({ color: c, map: canvasTexture(1024, 1024, draw), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }); m.userData = { env: 1 }; if (REAL) { m.envMapIntensity = envPower; realMats.push(m); } return m; });
const blob2 = (cx, cy, R, seed, rough = 0.3) => Array.from({ length: 180 }, (_, i) => { const a = i / 180 * TAU, r = R * (0.72 + rough * 2.6 * (fbm(Math.cos(a) * 1.6 + 30 + seed, Math.sin(a) * 1.6 + 30, 999, 999, 5, 570) - 0.42)); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const trace = (x, list) => { x.beginPath(); list.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); };
const DAMAGE = {
  hibi: (x, w) => { // ひび。太い所から枝わかれしながら細くなる
    const run = (px, py, a, len, wide, s) => { let q = [[px, py]]; const n = Math.ceil(len / 16); for (let i = 0; i < n; i++) { a += (rnd(s + i * 1.7) - 0.5) * 0.9; a += Math.sin(s) * 0.02; px += Math.cos(a) * 16; py += Math.sin(a) * 16; q.push([px, py]); if (wide > 1.6 && i > 2 && rnd(s * 3 + i) > 0.8) run(px, py, a + (rnd(s + i * 5) > 0.5 ? 1 : -1) * (0.5 + rnd(i + s) * 0.6), len * (0.3 + 0.3 * rnd(i * 3 + s)), wide * 0.55, s + i * 7.3 + 1); }
      x.lineJoin = x.lineCap = 'round'; for (let i = 0; i + 1 < q.length; i++) { const t = wide * (1 - i / q.length * 0.8) * (0.7 + 0.6 * rnd(i + s * 2)); for (const [o, c, l] of [[2.2, 'rgba(255,250,240,.35)', t * 0.9], [0, 'rgba(22,17,13,.92)', t]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(q[i][0] + o, q[i][1] + o); x.lineTo(q[i + 1][0] + o, q[i + 1][1] + o); x.stroke(); } } };
    run(w * 0.44, 30, 1.45, w * 0.98, 8, 3); run(w * 0.45, w * 0.33, 0.35, w * 0.5, 5, 21); run(w * 0.42, w * 0.52, 2.6, w * 0.42, 4.5, 34);
  },
  hagare: (x, w) => { // しっくいがはがれて、下の細い板が見える
    const out = blob2(w * 0.5, w * 0.5, w * 0.44, 2), inn = blob2(w * 0.5, w * 0.51, w * 0.35, 5, 0.34); trace(x, out); x.fillStyle = '#a3988a'; x.fill(); x.save(); trace(x, out); x.clip(); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rnd(i) > 0.5 ? '70,60,48' : '214,204,188'},.22)`; x.fillRect(rnd(i + 0.3) * w, rnd(i + 0.6) * w, 3 + rnd(i) * 7, 2 + rnd(i + 0.8) * 5); }
    trace(x, inn); x.save(); x.clip(); x.fillStyle = '#17110c'; x.fillRect(0, 0, w, w); for (let i = 0; i < 24; i++) { const y = i * 44 + 6; x.fillStyle = ['#6d5338', '#7b6043', '#5d4630'][i % 3]; x.fillRect(0, y, w, 34); for (let j = 0; j < 9; j++) { x.strokeStyle = `rgba(30,20,12,${0.15 + rnd(i * 9 + j) * 0.3})`; x.lineWidth = 1.5; const q = y + 3 + rnd(i * 5 + j) * 28; x.beginPath(); x.moveTo(0, q); x.bezierCurveTo(w * 0.3, q + 5, w * 0.6, q - 5, w, q + 2); x.stroke(); } x.fillStyle = 'rgba(255,235,200,.13)'; x.fillRect(0, y, w, 3); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, y + 30, w, 4); }
    x.shadowColor = 'rgba(0,0,0,.95)'; x.shadowBlur = 34; x.shadowOffsetX = 9; x.shadowOffsetY = 16; x.strokeStyle = '#000'; x.lineWidth = 6; trace(x, inn); x.stroke(); x.restore(); x.strokeStyle = 'rgba(236,228,212,.8)'; x.lineWidth = 4; trace(x, inn); x.stroke(); x.restore();
    x.save(); trace(x, out); x.clip(); x.shadowColor = 'rgba(20,14,8,.8)'; x.shadowBlur = 16; x.shadowOffsetX = 5; x.shadowOffsetY = 8; x.strokeStyle = 'rgba(60,48,36,.9)'; x.lineWidth = 5; trace(x, out); x.stroke(); x.restore(); x.strokeStyle = 'rgba(250,246,236,.7)'; x.lineWidth = 2.5; trace(x, out); x.stroke();
  },
  shimi: (x, w) => { // 上からしみ出して、たれた跡
    const im = x.createImageData(w, w); for (let j = 0, i = 0; j < w; j++) for (let q = 0; q < w; q++, i += 4) { const u = q / w, v = j / w, f = fbm(u * 5 + 40, v * 4 + 40, 999, 999, 6, 580), d = Math.hypot((u - 0.5) / 0.44, (v - 0.36) / 0.34), s = f * 0.9 - d * 0.62 + 0.27, run = ramp(0.5, 0.8, vnoise(u * 60, v * 1.5, 999, 999, 586)) * (1 - ramp(0.3, 0.5 + 0.45 * vnoise(u * 24, 0.5, 999, 999, 588), v)) * ramp(0.12, 0.35, v) * (1 - ramp(0.24, 0.42, Math.abs(u - 0.5)));
      const rim = Math.exp(-Math.pow((s - 0.13) / 0.014, 2)) + 0.7 * Math.exp(-Math.pow((s - 0.27) / 0.014, 2)), a = 0.4 * ramp(0.11, 0.17, s) + 0.45 * rim + 0.18 * ramp(0.25, 0.4, s) + 0.45 * run; im.data[i] = 74; im.data[i + 1] = 50; im.data[i + 2] = 24; im.data[i + 3] = 255 * Math.min(0.9, a) * (1 - ramp(0.45, 0.499, Math.abs(u - 0.5))) * ramp(0, 0.04, v); } x.putImageData(im, 0, 0);
  },
};
function damage(k) { const kind = DAMAGE[k.pose] ? k.pose : 'hibi', m = k.add(plainPlane(1, 1), decal(kind, hexOf(k.c), DAMAGE[kind]), 0, 0, 0.004); m.castShadow = false; m.geometry.userData.flat = true; }

// ---------- ちらばった紙 ----------
Object.assign(ART, {
  gmemo: (x, w, h) => { x.fillStyle = '#e4d9bd'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,92,50,${rnd(i) * 0.09})`; x.beginPath(); x.arc(rnd(i + 0.2) * w, rnd(i + 0.6) * h, 2 + rnd(i + 0.9) * 22, 0, 7); x.fill(); } x.strokeStyle = 'rgba(40,34,30,.8)'; x.lineWidth = 2.4; x.lineCap = 'round';
    for (let r = 0; r < 19; r++) { let a = w * 0.1; const b = h * (0.08 + r * 0.045), end = w * (r % 6 === 5 ? 0.5 : 0.84 + rnd(r) * 0.06); while (a < end) { x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 4; j++) { const q = r * 31 + a + j; x.lineTo(a + rnd(q) * 17, b + (rnd(q + 0.5) - 0.5) * 17); } x.stroke(); a += 21 + (rnd(a + r) > 0.85 ? 16 : 0); } } },
  gblank: (x, w, h) => { x.fillStyle = '#ded3b8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(110,84,46,${rnd(i + 9) * 0.1})`; x.beginPath(); x.arc(rnd(i + 3.2) * w, rnd(i + 3.6) * h, 2 + rnd(i + 3.9) * 26, 0, 7); x.fill(); } x.strokeStyle = 'rgba(90,70,46,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2 + 4); x.moveTo(w / 2, 0); x.lineTo(w / 2 - 3, h); x.stroke(); },
});
function papers(k) {
  const mats = ['gmemo', 'gblank'].map((key, i) => cached(matCache, 'gkami' + key + REAL, () => { const q = picturePaint(key + 'k', 512, 724, ART[key]).clone(); q.side = THREE.DoubleSide; q.userData = { env: 1 }; realMats.push(q); return q; }));
  [[-0.3, -0.2, 0.3], [0.12, -0.28, -0.5], [0.34, 0.02, 1.2], [-0.05, 0.02, 0.12], [-0.34, 0.2, -0.9], [0.13, 0.27, 2.2], [0.0, -0.1, 1.75]].forEach(([x, z, a], i) => { const g = k.sub(x, 0.0012 + i * 0.0011, z, 0, a); g.add(cached(geoCache, 'gkamig' + i, () => { const q = new THREE.PlaneGeometry(0.21, 0.297, 14, 20).rotateX(-Math.PI / 2), p = q.attributes.position; for (let n = 0; n < p.count; n++) { const u = p.getX(n) / 0.105, v = p.getZ(n) / 0.1485, e = Math.max(0, u * Math.cos(i * 2) + v * Math.sin(i * 2) - 0.5); p.setY(n, 0.05 * e * e + 0.0012 * Math.max(0, Math.sin(u * 3 + i)) * Math.abs(v)); } q.computeVertexNormals(); return q; }), mats[i % 3 === 2 ? 1 : 0], 0, 0, 0); });
}

const IRONS = ['#c9ced6', '#3f3a45', '#e0b45a', '#8fb0a5'];
joinCatalog({
  gpbed: { group: 'rest', name: 'パイプベッド', w: 1, d: 2.06, h: 0.98, top: 0.445, pillow: [-0.55, 0.52], m: 'rust', rc: '#c9cbc2', two: ['パイプ', '毛布', M('fabric', '#6b6f68'), FABRIC], three: ['マットレス', M('shimi', '#d8cfb8'), FABRIC], forms: { futon: ['毛布つき'], mat: ['マットレスだけ'], hone: ['骨組みだけ'] }, build: pipeBed },
  gchair: { group: 'desk', name: 'パイプ椅子', w: 0.46, d: 0.46, h: 0.82, top: 0.462, deck: [0.38, 0.34, 0, 0.01, 0.462], m: 'metal', rc: '#a5a8aa', two: ['パイプ', '座面', M('leather', '#3a3d42'), FABRIC], forms: { hiraku: ['ひらく'], tatamu: ['立てかける'], taoreta: ['倒れている'] }, build: pipeChair },
  gdesk: { group: 'desk', name: '古い事務机', w: 1, d: 0.6, h: 0.72, top: 0.72, m: 'rust', rc: '#8b918c', two: ['本体', '天板', M('matte', '#5d6a5f'), FABRIC], build: steelDesk },
  glocker: { group: 'store', name: 'スチールロッカー', w: LOCK.w, d: LOCK.d, h: LOCK.h, top: LOCK.h, m: 'rust', rc: '#8d9490', forms: { shimaru: ['しまっている'], aku: ['1つあいている'] }, build: locker },
  gcrate: { group: 'store', name: '木箱', split: true, w: 0.52, d: 0.36, h: 0.342, top: 0.342, m: 'furuki', rc: '#8a7358', build: crate },
  gbulb: { group: 'light', name: '裸電球', ceil: true, hit: true, len: 0.6, w: 0.12, d: 0.12, h: 0.21, light: [0.12, 2.3], bulb: 0.025, m: 'matte', rc: '#1e1b19', build: nakedBulb },
  gcandle: { group: 'light', name: 'ろうそく', small: true, w: 0.24, d: 0.14, h: 0.18, light: [0.17, 1], bulb: 0.012, m: 'rust', rc: '#4a4640', forms: { teshoku: ['手燭'], sara: ['皿に3本'] }, build: candles },
  gpaper: { group: 'small', name: 'ちらばった紙', rug: true, w: 1.05, d: 0.9, h: 0.03, m: 'matte', rc: '#e4d9bd', dyed: true, build: papers },
  gpipes: { group: 'wall', name: '配管', wall: true, w: 1.5, h: 0.32, d: 0.2, y: 2.0625, m: 'rust', rc: '#7c7a74', two: ['管', '栓', M('rust', '#8c2f22'), FABRIC], forms: { yoko: ['横'], tate: ['縦(床から天井)'] }, build: pipesOnWall },
  gbars: { group: 'wall', name: '格子の窓', wall: true, hole: 0.035, w: 0.9, h: 0.62, d: 0.1, y: 1.875, m: 'rust', rc: '#4a4946', forms: { tetsu: ['鉄格子'], ki: ['木の格子'] }, build: barredWindow },
  gcrack: { group: 'wall', name: '壁のいたみ', wall: true, tinted: true, dyed: true, w: 1, h: 1, d: 0.01, y: 1.5, m: 'matte', rc: '#ffffff', forms: { hibi: ['ひび'], hagare: ['はがれ'], shimi: ['しみ'] }, build: damage },
  gkoushi: { group: 'small', name: '木の格子', split: true, w: 1, d: 0.125, h: TALL, m: 'furuki', rc: '#6a4a33', forms: { haba1: ['幅1m'], haba05: ['幅50cm'], haba15: ['幅1.5m'], hashira: ['柱'] }, build: koushi },
  gkoushido: { group: 'small', name: '格子の戸', split: true, w: 1, d: 0.125, h: TALL, m: 'furuki', rc: '#6a4a33', forms: { shimaru: ['しまっている'], aku: ['あいている'] }, build: koushiDoor },
  gzen: { group: 'small', name: 'お膳', small: true, low: true, w: 0.34, d: 0.34, h: 0.215, m: 'gloss', rc: '#231a18', two: ['お膳', 'ふち', M('gloss', '#6b1d18'), WOOD], build: ozen },
}, 'dim');
const like = (t, o) => ({ ...CATALOG[t], ...o }), same = t => { FORMS[t] = Object.fromEntries(Object.keys(CATALOG[t].forms).map(p => [p, CATALOG[t]])); };
for (const t of ['gcrack', 'gkoushido']) same(t);
FORMS.gpbed = { futon: CATALOG.gpbed, mat: like('gpbed', { top: 0.43, pillow: undefined, two: ['パイプ', 'マットレス', M('shimi', '#d8cfb8'), FABRIC], three: undefined }), hone: like('gpbed', { top: 0.315, pillow: undefined, two: undefined, three: undefined }) };
FORMS.gchair = { hiraku: CATALOG.gchair, tatamu: like('gchair', { d: 0.21, h: 0.91, top: undefined, deck: undefined }), taoreta: like('gchair', { w: 0.98, d: 0.74, h: 0.45, top: undefined, deck: undefined }) };
FORMS.glocker = { shimaru: CATALOG.glocker, aku: like('glocker', { d: LOCK.open }) };
FORMS.gcandle = { teshoku: CATALOG.gcandle, sara: like('gcandle', { w: 0.19, d: 0.19, h: 0.155, light: [0.14, 1.4], bulb: 0.03 }) };
FORMS.gpipes = { yoko: CATALOG.gpipes, tate: like('gpipes', { w: 0.32, h: TALL, y: 1.25 }) };
FORMS.gbars = { tetsu: CATALOG.gbars, ki: like('gbars', { m: 'furuki', rc: '#5a3f2b', tinted: true }) }; CATALOG.gbars.tinted = true;
FORMS.gkoushi = { ...Object.fromEntries(Object.entries(SPAN).map(([p, w]) => [p, like('gkoushi', { w })])), hashira: like('gkoushi', { w: 0.125 }) };
}
