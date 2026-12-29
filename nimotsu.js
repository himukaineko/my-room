// ベッドの足元に置く台と、トランク。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を関数で囲む
(() => {
const DARKHIDE = M('leather', '#4a2c1b'), LINEN2 = M('fabric', '#d9cdb4');
const run = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n).map(v => +v.toFixed(4)));

// ---------- トランクの部品 ----------
// かどに当てる、四分円の革。n: 外を向く軸、s: かどの向き
const cornerGeo = r => cached(geoCache, 'nkado' + r, () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI / 2, false); s.closePath(); return meterUV(new THREE.ExtrudeGeometry(s, { depth: 0.0022, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelOffset: -0.0008, bevelSegments: 1, curveSegments: 10 })); });
function corner(k, x, y, z, s, r, col) {
  for (let n = 0; n < 3; n++) {
    let a = (n + 1) % 3, b = (n + 2) % 3; const ax = i => V3(...[0, 1, 2].map(j => j === i ? 1 : 0)), N = ax(n).multiplyScalar(s[n]); let A = ax(a).multiplyScalar(-s[a]), B = ax(b).multiplyScalar(-s[b]);
    if (A.clone().cross(B).dot(N) < 0) [A, B, a, b] = [B, A, b, a];
    const m = k.add(cornerGeo(r), paint(col), x, y, z); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A, B, N));
    const p = V3(x, y, z).addScaledVector(A, r * 0.42).addScaledVector(B, r * 0.42).addScaledVector(N, 0.003); dab(k, 0.0042, p.x, p.y, p.z, k.c3, 1, 1, 1).castShadow = false; // びょう
  }
}
// ふたか底の、口のあいた箱。y0 から上へ h。up: 口が上を向く
function tray(k, w, h, d, up, hollow, lining, hide) {
  const t = 0.01, y = up ? 0 : h - t, e = 0.014;
  if (!hollow) k.box(w, h, d, 0, 0, 0, k.c, 0.007);
  else {
    k.box(w, t, d, 0, y, 0, k.c, 0.004); for (const s of [-1, 1]) { k.box(w, h, t, 0, 0, s * (d - t) / 2, k.c, 0.004); k.box(t, h, d, s * (w - t) / 2, 0, 0, k.c, 0.004); }
    const q = 0.004, i = h - t - 0.004, y1 = up ? t : 0.004; k.box(w - t * 2, q, d - t * 2, 0, up ? t : h - t - q, 0, lining, 0.001); for (const s of [-1, 1]) { k.box(w - t * 2, i, q, 0, y1, s * ((d - q) / 2 - t), lining, 0.001); k.box(q, i, d - t * 2, s * ((w - q) / 2 - t), y1, 0, lining, 0.001); }
  }
  // ふちの革
  const Y = up ? -0.0012 : h - e + 0.0012; for (const s of [-1, 1]) { k.box(w, e, e, 0, Y, s * ((d - e) / 2 + 0.0012), hide, 0.003); k.box(e, e, d, s * ((w - e) / 2 + 0.0012), Y, 0, hide, 0.003); }
  const lip = 0.009, L = up ? h - lip : 0; for (const s of [-1, 1]) { k.box(w + 0.002, lip, 0.006, 0, L, s * (d / 2 - 0.002), hide, 0.002); k.box(0.006, lip, d + 0.002, s * (w / 2 - 0.002), L, 0, hide, 0.002); }
}
const buckle = (k, x, y, z, w) => { const g = k.sub(x, y, z), t = 0.0045, W = w + 0.016, H = w * 0.82; for (const s of [-1, 1]) { g.box(W, t, t, 0, s * H / 2 - t / 2, 0, k.c3, 0.002); g.box(t, H, t, s * (W - t) / 2, -H / 2, 0, k.c3, 0.002); } g.box(0.0035, H * 0.95, 0.0035, 0, -H / 2, 0.003, k.c3, 0.0015); g.box(w + 0.008, 0.009, 0.005, 0, -H - 0.012, 0, k.c2, 0.002); };
// 持ち手。out: 立てて持つ形、でなければ前へたおれる
const grip = (k, y, z, w, out) => { himo(k, out ? run(12, t => [Math.cos(Math.PI * t) * w * (1 - 0.12 * Math.sin(Math.PI * t)), y, z + 0.004 + 0.034 * Math.pow(Math.sin(Math.PI * t), 0.45)]) : run(12, t => { const s = Math.pow(Math.sin(Math.PI * t), 0.5); return [Math.cos(Math.PI * t) * w * (1 - 0.1 * s), y - 0.034 * s, z + 0.006 + 0.012 * s]; }), 0.0072, k.c2, false, 60); for (const s of [-1, 1]) { k.box(0.024, 0.03, 0.005, s * w, y - 0.015, z, k.c3, 0.002); k.ball(0.0095, s * w, y, z + 0.006, k.c3); } };
const latch = (k, x, y, z, top) => { if (top) { k.box(0.036, 0.02, 0.004, x, y + 0.004, z, k.c3, 0.0015); k.box(0.02, 0.026, 0.006, x, y - 0.012, z + 0.002, k.c3, 0.002); } else { k.box(0.04, 0.034, 0.004, x, y - 0.04, z, k.c3, 0.0015); k.disc(0.008, 0.005, x, y - 0.027, z + 0.005, k.c3); } };

// トランク1つ。原点は底のまん中、+z が持ち手のある前。open: ふたを開ける角度
function trunk(k, w, h, d, { open = 0, out = false, slats = false, lining = LINEN2, tag = true } = {}) {
  const hb = +(h * (slats ? 0.7 : 0.62)).toFixed(3), hl = +(h - hb - 0.002).toFixed(3), bx = w * 0.29, bw = slats ? 0.042 : 0.032, r = slats ? 0.075 : 0.058, Z = d / 2, hide = k.c2, T = 0.004;
  tray(k, w, hb, d, true, !!open, lining, hide); const lid = k.sub(0, hb + 0.002, -Z, -open), g = lid.sub(0, 0, Z); tray(g, w, hl, d, false, !!open, lining, hide);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { corner(k, x * w / 2, 0, z * Z, [x, -1, z], r, hide); corner(g, x * w / 2, hl, z * Z, [x, 1, z], Math.min(r, hl * 0.8), hide); }
  for (const s of [-1, 1]) { // ベルト
    const x = s * bx; g.box(bw, T, d + T * 2, x, hl - 0.0005, 0, hide, 0.0015); g.box(bw, hl, T, x, 0, Z + T / 2, hide, 0.0015); g.box(bw, hl, T, x, 0, -Z - T / 2, hide, 0.0015); k.box(bw, hb, T, x, 0, Z + T / 2, hide, 0.0015); k.box(bw, hb, T, x, 0, -Z - T / 2, hide, 0.0015);
    buckle(k, x, hb * (slats ? 0.72 : 0.68), Z + T + 0.002, bw); latch(k, s * w * 0.17, hb, Z + 0.002); latch(g, s * w * 0.17, 0, Z + 0.002, true);
  }
  if (slats) { // 木の桟と、横の持ち手、底の足
    const wood = shade(M('wood', '#a9774c'), 0), sl = (q, y, H) => { for (const z of [-1, 1]) q.box(w - r * 1.1, H, 0.009, 0, y, z * (Z + 0.0035), wood, 0.003); for (const x of [-1, 1]) q.box(0.009, H, d - r * 1.1, x * (w / 2 + 0.0035), y, 0, wood, 0.003); };
    sl(k, hb * 0.2, 0.03); for (const x of [0, -0.44, 0.44]) g.box(0.034, 0.009, d - 0.05, x * w, hl - 0.001, 0, wood, 0.003);
    for (const s of [-1, 1]) { const q = k.sub(s * w / 2, 0, 0, 0, s * Math.PI / 2); grip(q, hb * 0.66, 0.004, 0.065, false); } k.box(0.07, 0.075, 0.005, 0, hb - 0.09, Z + 0.003, k.c3, 0.004); k.disc(0.009, 0.004, 0, hb - 0.055, Z + 0.007, IRON);
    g.box(0.034, 0.05, 0.005, 0, -0.03, Z + 0.004, k.c3, 0.003);
  } else {
    grip(k, hb * 0.62, Z + 0.002, 0.062, out);
    if (tag) { const q = k.sub(0.066, hb * 0.62 - 0.004, Z + (out ? 0.008 : 0.016), out ? Math.PI / 2 : 0); q.g.rotation.z = 0.16; q.box(0.004, 0.034, 0.0025, 0, -0.034, 0, hide, 0.001); q.box(0.03, 0.05, 0.003, 0, -0.082, 0, hide, 0.004); q.box(0.021, 0.032, 0.0012, 0, -0.075, 0.0018, M('matte', '#efe6d0'), 0.0005); }
  }
  return { hb, hl, lid: g };
}
// たたんだ服。角の丸いやわらかい板を重ねる
const folded = (k, w, d, x, y, z, cols, ry = 0) => { const g = k.sub(x, y, z, 0, ry); cols.forEach((c, i) => g.puff(w - i * 0.008, 0.03, d - i * 0.006, (rnd(i + w * 9) - 0.5) * 0.008, i * 0.026, 0, c, { r: 0.0145, dep: 0.003, soft: 0.004, pow: 0.3, seed: i + 2 })); return g; };
// いちばん上のシャツ。えりと前立てとボタン。手前が裾
const shirt = (k, w, d, x, y, z, c) => { k.puff(w, 0.032, d, x, y, z, c, { r: 0.0155, dep: 0.004, soft: 0.005, pow: 0.3, seed: 7 }); const t = y + 0.0325, b = z - d / 2, dark = shade(c, -0.07); k.box(0.022, 0.0025, d * 0.8, x, t - 0.002, z + d * 0.07, dark, 0.001); for (let i = 0; i < 4; i++) k.cyl(0.0045, 0.0045, 0.0015, x, t + 0.0006, b + 0.1 + i * 0.062, M('gloss', '#f2ede1')); for (const s of [-1, 1]) { const g = k.sub(x + s * 0.036, t - 0.003, b + 0.052, 0.1, s * 0.62); g.box(0.075, 0.008, 0.036, 0, 0, 0, c, 0.0035); } k.box(0.062, 0.016, 0.014, x, t - 0.004, b + 0.03, dark, 0.006); };
const WEAR = [M('knit', '#c9b28f'), M('fabric', '#5d7183'), M('fabric', '#e9e2d3'), M('fabric', '#a65f4b')];

const TW = 0.6, TH = 0.2, TD = 0.38;
function trunkUnit(k) {
  if (k.pose === 'tateru') { const g = k.sub(0, TD / 2, 0, -Math.PI / 2), f = g.sub(0, -TH / 2, 0); g.g.rotation.order = 'YXZ'; g.g.rotation.y = Math.PI; trunk(f, TW, TH, TD, { out: true }); return; } // ふたが前、持ち手が上
  if (k.pose === 'kasane') { trunk(k, TW, TH, TD); const g = k.sub(0.02, TH + 0.004, -0.01, 0, 0.09); g.c = shade(k.c, 0.12); trunk(g, 0.46, 0.15, 0.3, { tag: false }); return; }
  if (k.pose === 'hiraku') {
    const g = k.sub(0, 0, 0.05), { hb, hl, lid } = trunk(g, TW, TH, TD, { open: 1.66 }), y = 0.014;
    folded(g, 0.27, 0.33, -0.143, y, 0, [WEAR[1], WEAR[0]]); shirt(g, 0.255, 0.32, -0.143, y + 0.052, 0, M('fabric', '#8fa3b3')); folded(g, 0.26, 0.2, 0.146, y, 0.062, [WEAR[3], WEAR[2], WEAR[0]]); for (const [i, c] of ['#6f4a3a', '#c9a45c', '#56684f'].entries()) k.puff(0.082, 0.06, 0.1, 0.06 + i * 0.087, 0.016, -0.06, M('knit', c), { r: 0.029, dep: 0.002, soft: 0.004, pow: 0.3, seed: i }); // 丸めたくつ下とセーター
   
    lid.box(TW - 0.05, 0.004, 0.17, 0, hl - 0.026, 0.085, shade(LINEN2, -0.06), 0.002); lid.box(TW - 0.05, 0.006, 0.012, 0, hl - 0.029, 0.002, k.c2, 0.002); return; // ふたの裏のポケット
  }
  trunk(k, TW, TH, TD);
}
const BW = 0.9, BH = 0.46, BD = 0.48;
function bigTrunk(k) {
  if (k.pose !== 'hiraku') { trunk(k, BW, BH, BD, { slats: true }); return; }
  const g = k.sub(0, 0, 0.075); trunk(g, BW, BH, BD, { slats: true, open: 1.7, lining: M('stripe', '#b7a98f') }); g.box(BW - 0.03, 0.17, BD - 0.03, 0, 0.012, 0, LINEN2, 0.004);
  folded(g, 0.4, 0.42, -0.21, 0.18, 0, [M('knit', '#a9b09a'), M('knit', '#e4dac5')]); folded(g, 0.4, 0.42, 0.21, 0.18, 0, [M('fabric', '#9c6b58'), M('gingham', '#7d8f9c')]);
}

// ---------- ベッドの足元に置く台 ----------
function footBench(k) {
  const kind = k.pose;
  if (kind === 'tana') { // 木の台。すのこの天板と、下の棚
    const slats = (y, w, d, n, s) => { const gap = d / n; for (let i = 0; i < n; i++) k.box(w, 0.02, gap - s, 0, y, (i - (n - 1) / 2) * gap, i % 2 ? k.c : shade(k.c, 0.025), 0.004); };
    for (const x of [-1, 1]) { for (const z of [-1, 1]) k.box(0.042, 0.42, 0.042, x * 0.462, 0, z * 0.205, k.c, 0.006); k.box(0.026, 0.05, 0.37, x * 0.462, 0.368, 0, k.c, 0.004); k.box(0.026, 0.034, 0.37, x * 0.462, 0.1, 0, k.c, 0.004); }
    for (const z of [-1, 1]) k.box(0.89, 0.05, 0.022, 0, 0.368, z * 0.205, k.c, 0.004); slats(0.42, 1, 0.48, 6, 0.012); slats(0.134, 0.9, 0.37, 5, 0.014);
    for (const x of [-1, 1]) for (const z of [-1, 1]) for (const s of [-1, 1]) k.cyl(0.0045, 0.0045, 0.0012, x * 0.462 + s * 0.008, 0.4395, z * 0.2, k.c2).castShadow = false; return;
  }
  if (kind === 'rack') { // 折りたたみの荷物置き。X に組んだ脚と、わたしたベルト
    const Y = 0.44, X = 0.325, F = 0.215; for (const s of [-1, 1]) { const x = X - (s > 0 ? 0.024 : 0); // 2組の脚が、すれ違って組まれる
      for (const q of [-1, 1]) k.rod([q * x, 0.012, -s * F], [q * x, Y - 0.004, s * F], 0.0125, k.c); k.rod([-X - 0.012, Y, s * F], [X + 0.012, Y, s * F], 0.0165, k.c); k.rod([-x, 0.13, -s * F * 0.43], [x, 0.13, -s * F * 0.43], 0.0095, k.c); for (const q of [-1, 1]) { k.ball(0.0185, q * (X + 0.012), Y, s * F, k.c); k.ball(0.0145, q * x, 0.012, -s * F, k.c2, 1, 0.82, 1); } }
    for (const q of [-1, 1]) k.rod([q * (X - 0.04), Y / 2 + 0.004, 0], [q * (X + 0.016), Y / 2 + 0.004, 0], 0.006, k.c2);
    const R = 0.0185, n = 34; for (let i = 0; i < 4; i++) k.add(sheet('nbelt', (u, v) => { const a = v * 2 - 1, over = Math.max(0, Math.abs(a) - 0.72) / 0.28, th = over * 4.2, s = Math.sign(a); return [(u - 0.5) * 0.052, over ? Y + Math.cos(th) * R : Y + R - 0.012 * (1 - (a / 0.72) ** 2), over ? s * (F + Math.sin(th) * R) : a / 0.72 * F]; }, 1, n * 2, 0.05, 0.6), bothSides(k.c3), (i - 1.5) * 0.165, 0, 0);
    return;
  }
  if (kind === 'neko') { // 猫足。ボタン留めのベルベット
    for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(k, 0.3, x * 0.44, z * 0.18, k.c2, 1.25); k.box(0.96, 0.055, 0.44, 0, 0.29, 0, k.c2, 0.014); for (const z of [-1, 1]) { himo(k, run(2, t => [(t - 0.5) * 0.9, 0.303, z * 0.2215]), 0.0035, k.c3, false, 4); himo(k, run(2, t => [(t - 0.5) * 0.9, 0.332, z * 0.2215]), 0.0035, k.c3, false, 4); crest(k, 0, 0.302, z * 0.226, 0.05 * z, k.c3); }
    k.puff(0.99, 0.135, 0.47, 0, 0.338, 0, k.c, { r: 0.055, nx: 7, nz: 3, dep: 0.026, soft: 0.003, pow: 0.42 }); himo(k, [[-0.46, 0.35, -0.2], [0.46, 0.35, -0.2], [0.46, 0.35, 0.2], [-0.46, 0.35, 0.2]].flatMap(([x, y, z], i, a) => { const b = a[(i + 1) % 4]; return run(5, t => [x + (b[0] - x) * t * 0.98, y, z + (b[2] - z) * t * 0.98]).slice(0, 5); }).map(([x, y, z]) => [x * 1.045, y, z * 1.1]), 0.006, k.c3, true, 160); return;
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const l = k.sub(x * 0.43, 0, z * 0.17); l.g.rotation.set(-z * 0.07, 0, x * 0.07); l.cyl(0.02, 0.0125, 0.285, 0, 0.008, 0, k.c2); l.cyl(0.0132, 0.0125, 0.02, 0, 0, 0, k.c3); }
  k.box(0.94, 0.045, 0.42, 0, 0.283, 0, k.c2, 0.008); k.puff(0.99, 0.14, 0.47, 0, 0.322, 0, k.c, { r: 0.045, nx: 1, nz: 1, dep: 0.006, soft: 0.005, pow: 0.3 });
  for (const x of [-0.247, 0, 0.247]) himo(k, run(14, t => { const a = (t - 0.5) * 2, s = Math.abs(a) > 0.86 ? (Math.abs(a) - 0.86) / 0.14 : 0; return [x, 0.4605 - 0.045 * s * s, a * 0.232]; }), 0.0032, shade(k.c, -0.07), false, 56); // ぬい目のパイピング
}

joinCatalog({
  nbench: { tinted: true, split: true, hard: true, footside: 0.02, group: 'desk', tab: 'rest', name: '足元のベンチ', w: 1, d: 0.48, h: 0.46, top: 0.46, deck: [0.96, 0.475, 0, 0, 0.46], m: 'boucle', rc: '#d8cfbf', two: ['座面', 'あし', M('wood', '#8a5f3e'), WOOD], three: ['足先', BRASS, FABRIC], forms: { nuno: ['布張り'], tana: ['木と棚'], neko: ['猫足'], rack: ['折りたたみ'] }, build: footBench },
}, 'modern');
joinCatalog({
  nhako: { hard: true, footside: 0.085, group: 'desk', tab: 'store', name: '大きなトランク', w: 0.93, d: 0.5, h: 0.462, top: 0.462, board: true, deck: [0.88, 0.46, 0, 0, 0.462], m: 'leather', rc: '#5d6a58', two: ['本体', 'ふちとベルト', M('leather', '#6b4227'), FABRIC], three: ['金具', BRASS, FABRIC], forms: { tojiru: ['閉める'], hiraku: ['開ける'] }, build: bigTrunk },
  ntrunk: { small: true, low: true, likes: ['nbench'], turns: true, pad: true, hard: true, group: 'small', tab: 'store', name: 'トランク', w: 0.62, d: 0.41, h: 0.205, top: 0.205, m: 'leather', rc: '#9a6237', two: ['本体', 'ふちとベルト', DARKHIDE, FABRIC], three: ['金具', BRASS, FABRIC], forms: { tojiru: ['閉める'], hiraku: ['開ける'], tateru: ['立てる'], kasane: ['重ねる'] }, build: trunkUnit },
}, 'retro');
{ const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] } : {}) }), F = [0.96, 0.475, 0, 0];
  FORMS.nbench = { nuno: CATALOG.nbench,
    tana: like('nbench', { h: 0.44, top: 0.44, board: true, deck: undefined, steps: [[...F, 0.44], [0.86, 0.38, 0, 0, 0.154, 0.21]], m: 'wood', rc: '#b98d5f', two: ['木', 'ねじ', BRASS, FABRIC], three: undefined }), // steps: 天板と、下の棚
    neko: like('nbench', { h: 0.473, top: 0.473, deck: [...F, 0.473], m: 'velvet', rc: '#b98a88', two: ['布', '木', PEARL, WOOD], three: ['飾り', BRASS, FABRIC] }),
    rack: like('nbench', { w: 0.7, d: 0.48, h: 0.458, top: 0.458, board: true, deck: [0.66, 0.475, 0, 0, 0.458], m: 'wood', rc: '#6b4630', two: ['木', '金具', BRASS, FABRIC], three: ['ベルト', M('leather', '#8a5a34'), FABRIC] }) };
  FORMS.nhako = { tojiru: CATALOG.nhako, hiraku: like('nhako', { d: 0.65, h: 0.8, top: 0.24, board: undefined, deck: [0.84, 0.42, 0, 0.075, 0.24] }) };
  FORMS.ntrunk = { tojiru: CATALOG.ntrunk, hiraku: like('ntrunk', { d: 0.48, h: 0.52, top: 0.1, deck: [0.54, 0.33, 0, 0.05, 0.1] }), tateru: like('ntrunk', { d: 0.21, h: 0.43, top: undefined, pad: undefined }), kasane: like('ntrunk', { h: 0.36, top: 0.36, deck: [0.42, 0.26, 0.02, -0.01, 0.36] }) };
}
})();
