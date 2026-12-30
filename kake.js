// コートかけ(壁に付ける物と、壁に立てかけるはしご)と、そこにかけられる服。洋服ラックの「服なし」にもかけられる
// かかっている物は it.on が相手の id、it.hook がかけた所の名前。名前の1文字目が、かけ方(f フック p はしごの先 s はしごの段 r 洋服ラックの棒)
// かかっている間は、壁の物と同じ扱い(原点はまん中)で、形も大きさも変わる(hungDef)。はずすと、もとの小物にもどる。x, z, r は残しておく
// 全体を { } で囲み、関数は const で書く。外で使うのは KAKE, hungDef, makeKake だけ
var KAKE, hungDef, makeKake;
{
const { mix, ease3, TAU, r4 } = KOMONO, S = (key, ...rest) => sheet('kk-' + key, ...rest), HP = Math.PI / 2, HANG_WOOD = M('wood', '#b98a58'), WIRE = M('metal', '#c3c6ca');

// ---------- コートかけ ----------
const HOOKS = [-0.48, -0.16, 0.16, 0.48];
const coatRail = k => {
  if (k.pose === 'tetsu') { // 平たい鉄の棒と、先が玉になった二段のフック
    k.box(1.26, 0.034, 0.007, 0, -0.017, 0.004, k.c, 0.002); for (const s of [-1, 1]) { const m = k.cyl(0.026, 0.026, 0.0068, s * 0.63, -0.0034, 0.0075, k.c); m.position.set(s * 0.63, 0, 0.0075); m.rotation.x = HP; dab(k, 0.009, s * 0.63, 0, 0.012, k.c2, 1, 1, 0.5); }
    for (const x of HOOKS) {
      k.box(0.024, 0.13, 0.005, x, -0.077, 0.0105, k.c2, 0.002); for (const y of [0.034, -0.052]) dab(k, 0.0045, x, y, 0.0135, k.c, 1, 1, 0.5);
      himo(k, [[x, 0.012, 0.012], [x, -0.004, 0.036], [x, 0.004, 0.062], [x, 0.034, 0.082], [x, 0.062, 0.088]], 0.0052, k.c2, false, 40); k.ball(0.0105, x, 0.066, 0.0885, k.c2);
      himo(k, [[x, -0.034, 0.012], [x, -0.062, 0.022], [x, -0.07, 0.04], [x, -0.054, 0.052], [x, -0.042, 0.053]], 0.0045, k.c2, false, 36); k.ball(0.0078, x, -0.039, 0.053, k.c2);
    } return;
  }
  k.box(1.3, 0.105, 0.02, 0, -0.0525, 0.01, k.c, 0.007); // 木の板と、丸いペグ
  const peg = cached(geoCache, 'kk-peg' + REAL, () => new THREE.LatheGeometry([[0.0001, 0], [0.0125, 0], [0.0125, 0.004], [0.0088, 0.009], [0.0084, 0.036], [0.0102, 0.05], [0.0158, 0.058], [0.0172, 0.066], [0.0142, 0.0745], [0.0075, 0.0785], [0.0001, 0.0795]].map(p => new THREE.Vector2(...p)), 28));
  for (const x of HOOKS) { const g = k.sub(x, 0, 0.018, HP - 0.2); g.add(peg, paint(k.c2), 0, 0, 0); }
  for (const s of [-1, 1]) dab(k, 0.0055, s * 0.62, 0, 0.0195, WIRE, 1, 1, 0.45);
};
// ---------- 壁に立てかけるはしご ----------
const LH = 1.8, LEAN = 0.37, Z0 = 0.41, TILT = Math.atan(LEAN / LH), RUNGS = [1.52, 1.17, 0.82, 0.47], poleZ = y => Z0 - LEAN * y / LH, LX = 0.25;
const ladder = k => {
  const y0 = -LH / 2, at = y => [y + y0, poleZ(y)];
  for (const s of [-1, 1]) { // 上へ行くほど少し細い、丸い柱。先は丸い
    const g = k.sub(s * LX, y0, Z0, -TILT), L = LH / Math.cos(TILT); g.add(cached(geoCache, 'kk-pole' + REAL, () => new THREE.LatheGeometry([[0.0001, 0.004], [0.014, 0.004], [0.0172, 0.009], [0.0178, 0.3], [0.0165, L - 0.3], [0.0155, L - 0.02], [0.013, L - 0.008], [0.007, L - 0.001], [0.0001, L]].map(p => new THREE.Vector2(...p)), 24)), paint(k.c), 0, 0, 0);
  }
  for (const y of RUNGS) { const [Y, z] = at(y); k.rod([-LX - 0.026, Y, z], [LX + 0.026, Y, z], 0.0118, k.c2); for (const s of [-1, 1]) dab(k, 0.0118, s * (LX + 0.026), Y, z, k.c2, 0.35, 1, 1); }
};

// ---------- かかっている服 ----------
// ワンピース。前は +z、原点は首のつけ根。WEAR の物は肩からハンガーが出るので、これだけ別に作る
const DL = 0.98, along = (t, l) => { for (let i = 1; i < l.length; i++) if (t <= l[i][0]) return mix(l[i - 1][1], l[i][1], ease3((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0]))); return l.at(-1)[1]; };
const dressW = d => d < 0.05 ? mix(0.06, 0.143, Math.pow(d / 0.05, 0.85)) : along(d, [[0.05, 0.143], [0.13, 0.147], [0.21, 0.152], [0.36, 0.118], [0.375, 0.119]]) + (d > 0.375 ? 0.15 * Math.pow((d - 0.375) / (DL - 0.375), 0.72) : 0);
const dressT = d => along(d, [[0, 0.03], [0.06, 0.036], [0.2, 0.05], [0.36, 0.038], [0.42, 0.05], [DL, 0.082]]), E = 0.82, chest = (x, y) => dressT(-y) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / dressW(-y)), 2 / E)), E / 2);
const soft = v => Math.sign(v) * Math.pow(Math.abs(v), E);
const onepiece = k => {
  const c = bothSides(k.c), dark = shade(k.c, -0.1), at = (u, d) => { const a = -u * TAU, n = Math.sin(a), e = Math.cos(a), f = ease3((d - 0.38) / 0.4), g = Math.sin(a * 13 + 0.9 * Math.sin(a * 3)) + 0.3 * Math.sin(a * 7 + 2); return [soft(n) * dressW(d) * (1 + 0.035 * f * g), -d - 0.024 * Math.max(0, e) * Math.exp(-d / 0.02) - 0.002 * f * g, soft(e) * dressT(d) * (1 + 0.13 * f * g)]; };
  k.add(S('onepi-ue', (u, v) => at(u, 0.37 * Math.pow(1 - v, 1.5)), 72, 30, 0.8, 0.37), c, 0, 0, 0); k.add(S('onepi-shita', (u, v) => at(u, 0.365 + (DL - 0.365) * (1 - v)), 208, 26, 0.95, 0.62), c, 0, 0, 0);
  k.add(S('onepi-obi', (u, v) => { const p = at(u, 0.378 - v * 0.024); return [p[0] * 1.02, p[1], p[2] * 1.06]; }, 72, 3, 0.8, 0.024), bothSides(dark), 0, 0, 0);
  // 肩から、ななめ下へ自然に落ちる半そで。根もとは身ごろの中に入る
  for (const s of [-1, 1]) { const L = 0.2, dx = 0.47, dy = -0.883, tube = (q, a, o = 0) => { const R = (mix(0.057, 0.066, q) + 0.006 * Math.sin(q * Math.PI)) * Math.min(1, 0.55 + q * 5) + o, f = Math.cos(a * 5 + 1) * 0.05 * q, b = Math.sin(a) * R * (1 + f); return [s * (0.108 + dx * q * L - dy * b * 0.97), -0.066 + dy * q * L + dx * b * 0.97, Math.cos(a) * R * 0.56 * (1 + f)]; };
    k.add(S('onepi-sode' + s, (u, v) => tube(1 - v, -u * TAU * s), 40, 20, 0.35, L), c, 0, 0, 0); k.add(S('onepi-sodeguchi' + s, (u, v) => tube(1.01 - v * 0.09, -u * TAU * s, 0.0022), 40, 3, 0.35, 0.02), bothSides(k.c2), 0, 0, 0); }
  // 丸いえり、前のボタン
  for (const s of [-1, 1]) k.add(S('onepi-eri' + s, (u, v) => { const a = 0.06 + (s > 0 ? u : 1 - u) * 2.5, d = 1 - v, rim = d * Math.pow(Math.min(1, u * (1 - u) * 14), 0.35), x = Math.sin(a) * (0.057 + 0.04 * rim), e = Math.cos(a), y = -0.024 * Math.max(0, e) - 0.05 * rim * Math.max(0.1, e) - Math.max(0, Math.abs(x) - 0.06) * 0.42, z = e > 0.25 ? chest(x, Math.min(-0.012, y)) : (0.034 + 0.02 * rim) * e; return [s * x, y + 0.004, z + (e > 0 ? 0.0055 : -0.004)]; }, 30, 8, 0.15, 0.05), bothSides(k.c2), 0, 0, 0);
  for (let i = 0; i < 4; i++) { const y = -0.115 - i * 0.066; dab(k, 0.0062, 0, y, chest(0, y) + 0.002, k.c2, 1, 1, 0.5); }
};
// はばを服に合わせたハンガー。w: まん中からはしまで、low: はしの下がり
const TIP = [[0, 0, 0], [0, 0.028, 0], [0.012, 0.04, 0], [0.019, 0.056, 0], [0.011, 0.073, 0], [-0.003, 0.0765, 0], [-0.015, 0.069, 0]];
const slimHanger = (k, w, low, tip = true) => { himo(k, [[-w, -low, 0], [-w * 0.55, -low * 0.42, 0], [0, 0, 0], [w * 0.55, -low * 0.42, 0], [w, -low, 0]].map(r4), 0.0062, HANG_WOOD, false, 40); if (tip) himo(k, TIP, 0.0019, STEEL); };
// ---------- 上着とニット ----------
// 服ごとに、えりの形がちがう。寸法は m。len 丈、sh 肩の半分、hem すその半分、t 厚みの半分、sl そでの長さ、r そでの太さ(肩と手首の、半分のはば)、
// v 前のえりぐりの深さ、round 丸首、lapel 折り返したえりの外がわ [前の線からの下がり, 横]、col えりの先 [横, 下がり]
const CUTS = {
  coat: { len: 0.95, sh: 0.2, hem: 0.25, t: 0.056, sl: 0.57, r: [0.072, 0.062], v: 0.29, lapel: [[0.095, 0.152], [0.13, 0.142], [0.2, 0.098], [0.25, 0.052], [0.29, 0.004]], col: [0.108, 0.118], wide: 0.062 },
  jacket: { len: 0.69, sh: 0.196, hem: 0.21, waist: 0.186, t: 0.05, sl: 0.56, r: [0.066, 0.054], v: 0.33, lapel: [[0.125, 0.104], [0.17, 0.1], [0.27, 0.05], [0.33, 0.003]], col: [0.07, 0.112], wide: 0.04 },
  riders: { len: 0.56, sh: 0.2, hem: 0.192, t: 0.053, sl: 0.57, r: [0.068, 0.053], v: 0.24, lapel: [[0.095, 0.122], [0.135, 0.148], [0.17, 0.114], [0.21, 0.058], [0.24, 0.012]], col: [0.088, 0.082], wide: 0.046 },
  denim: { len: 0.58, sh: 0.2, hem: 0.188, t: 0.047, sl: 0.55, r: [0.069, 0.055], v: 0.05, col: [0.078, 0.108], wide: 0.056 },
  knit: { len: 0.6, sh: 0.2, hem: 0.2, t: 0.052, sl: 0.55, r: [0.072, 0.061], v: 0.05, round: true, rib: 0.026 },
  cardi: { len: 0.64, sh: 0.196, hem: 0.206, t: 0.05, sl: 0.54, r: [0.07, 0.059], v: 0.29, rib: 0.024 },
};
const NW = 0.066, cutW = (o, d) => d < 0.052 ? mix(NW, o.sh, Math.pow(Math.max(0, d) / 0.052, 0.86)) : o.waist ? (d < 0.36 ? mix(o.sh, o.waist, ease3((d - 0.052) / 0.31)) : mix(o.waist, o.hem, ease3((d - 0.36) / (o.len - 0.36)))) : mix(o.sh, o.hem, Math.min(1, (d - 0.052) / (o.len - 0.052)));
const cutT = (o, d) => mix(0.034, o.t, ease3(Math.min(1, d / 0.24))), cutZ = (o, x, d) => cutT(o, d) * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / cutW(o, d)), 2 / E)), E / 2);
const lin = (t, l) => { for (let i = 1; i < l.length; i++) if (t <= l[i][0]) return mix(l[i - 1][1], l[i][1], Math.max(0, (t - l[i - 1][0]) / (l[i][0] - l[i - 1][0]))); return l.at(-1)[1]; };
const edgeX = (o, d) => d >= o.v ? 0 : o.round ? NW * Math.sqrt(1 - (d / o.v) ** 2) : NW * (1 - d / o.v); // えりぐりのふち
const topOf = (o, a) => { if (Math.cos(a) <= 0) return 0; const s = Math.abs(soft(Math.sin(a))); let lo = 0, hi = o.v; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (s * cutW(o, m) < edgeX(o, m)) lo = m; else hi = m; } return hi; };
// 飾り。[素材, 太さ, 点の並び] と [素材, 半径, 横, 下がり]。かけた形と、家具にかけた形の両方で使う。素材: d 同じ色で濃く l 同じ色で明るく z 金具 b ボタン t 糸
const TRIMS = {
  coat: { lines: [['d', 0.0032, [[0.004, 0.3], [0.007, 0.6], [0.004, 0.94]]], ...[-1, 1].map(s => ['d', 0.0058, [[s * 0.088, 0.585], [s * 0.125, 0.577], [s * 0.162, 0.568]]])], dots: [0.35, 0.46, 0.57].flatMap(y => [-1, 1].map(s => ['b', 0.0125, s * 0.05, y])) },
  jacket: { lines: [['d', 0.0028, [[0.002, 0.335], [0.004, 0.45], [0.002, 0.6], [-0.012, 0.68]]], ...[-1, 1].map(s => ['d', 0.0052, [[s * 0.078, 0.475], [s * 0.112, 0.47], [s * 0.146, 0.462]]]), ['d', 0.004, [[0.078, 0.232], [0.1, 0.228], [0.122, 0.222]]]], dots: [['b', 0.0105, 0.014, 0.365], ['b', 0.0105, 0.014, 0.455]] },
  riders: { lines: [['z', 0.0048, [[0.05, 0.2], [0.034, 0.3], [0.016, 0.42], [0.004, 0.545]]], ['z', 0.0036, [[0.088, 0.33], [0.106, 0.375], [0.124, 0.42]]], ['z', 0.0036, [[-0.066, 0.33], [-0.09, 0.375], [-0.114, 0.42]]], ['z', 0.0036, [[-0.055, 0.262], [-0.09, 0.245], [-0.128, 0.225]]], ['l', 0.0024, [[-0.18, 0.508], [-0.09, 0.51], [0, 0.51], [0.09, 0.51], [0.18, 0.508]]]], dots: [['z', 0.0062, -0.13, 0.138], ['z', 0.0062, 0.13, 0.138], ['z', 0.0058, -0.076, 0.074], ['z', 0.0058, 0.076, 0.074]] },
  denim: { lines: [...[-0.015, 0.015].map(x => ['t', 0.0014, [[x, 0.09], [x, 0.32], [x, 0.53]]]), ['t', 0.0014, [[-0.186, 0.53], [-0.09, 0.532], [0, 0.532], [0.09, 0.532], [0.186, 0.53]]], ...[-1, 1].flatMap(s => [['t', 0.0014, [[s * 0.018, 0.17], [s * 0.1, 0.172], [s * 0.182, 0.168]]], ['t', 0.0015, [[s * 0.054, 0.178], [s * 0.055, 0.215], [s * 0.095, 0.232], [s * 0.135, 0.213], [s * 0.136, 0.177]]], ['t', 0.0014, [[s * 0.064, 0.24], [s * 0.052, 0.38], [s * 0.042, 0.53]]], ['t', 0.0014, [[s * 0.126, 0.236], [s * 0.108, 0.38], [s * 0.092, 0.53]]]])], dots: [0.1, 0.205, 0.31, 0.415, 0.555].map(y => ['r', 0.0082, 0, y]).concat([-1, 1].map(s => ['r', 0.0064, s * 0.095, 0.219])) },
  knit: { lines: [], dots: [] }, cardi: { lines: [['d', 0.0024, [[0.011, 0.3], [0.013, 0.45], [0.011, 0.62]]]], dots: [0.31, 0.385, 0.46, 0.535, 0.61].map(y => ['2', 0.0088, 0, y]) },
};
const trimCol = (k, name, n) => n === 'd' ? shade(k.c, name === 'riders' ? -0.08 : -0.14) : n === 'l' ? shade(k.c, 0.08) : n === 'z' ? M('metal', '#d3d6da') : n === 'b' ? M('gloss', '#3a2a20') : n === 't' ? M('matte', '#c98f4a') : n === 'r' ? M('metal', '#c08a4e') : k.c2;
const uwagi = (k, name) => { // 前は +z、原点は首のつけ根
  const o = CUTS[name], c = bothSides(k.c), dark = trimCol(k, name, 'd'), light = trimCol(k, name, 'l'), ribbed = name === 'knit' || name === 'cardi', tone = bothSides(name === 'riders' || name === 'denim' ? shade(k.c, 0.045) : shade(k.c, -0.05)), key = 'uw-' + name, lie = (x, y, up = 0) => [x, -y, cutZ(o, x, y) * (1 + ruff(x, y)) + up];
  const ruff = (x, d) => 0.05 * ease3((d - 0.2) / 0.3) * Math.sin(x * (ribbed ? 26 : 38) + 1 + d * 3);
  k.add(S(key, (u, v) => { const t = u * TAU + Math.PI, a = -(t - 0.5 * Math.sin(t)), d0 = topOf(o, a), d = d0 + (o.len - d0) * Math.pow(1 - v, 1.25), n = Math.sin(a), e = Math.cos(a), x = soft(n) * cutW(o, d); return [x, -d - 0.004 * Math.sin(x * 21 + 1) * ease3((d - o.len + 0.1) / 0.1), soft(e) * cutT(o, d) * (1 + ruff(x, d))]; }, 120, 44, 0.9, o.len), c, 0, 0, 0);
  k.add(S(key + '-ura', (u, v) => { const x = (u - 0.5) * 2 * cutW(o, (1 - v) * (o.v + 0.1)) * 0.93, d = (1 - v) * (o.v + 0.1); return [x, -d - 0.004, -cutZ(o, x, d) + 0.005]; }, 20, 12, 0.3, o.v), bothSides(shade(k.c, -0.16)), 0, 0, 0); // えりの中に見える、背中のうら
  // そで。肩から少し外へ出て、まっすぐ下がり、ひじで少し前へ曲がる
  const A = [], N = 60; { let x = o.sh - 0.054, y = -0.071; for (let i = 0; i <= N; i++) { const q = i / N, th = mix(0.62, mix(0.07, -0.02, q), ease3(q / 0.3)); A.push([x, y, th]); x += Math.sin(th) * o.sl / N; y -= Math.cos(th) * o.sl / N; } }
  const arm = (s, q, a, up = 0) => { const f = Math.min(N - 0.001, Math.max(0, q) * N), i = Math.floor(f), p = [0, 1, 2].map(n => mix(A[i][n], A[Math.min(N, i + 1)][n], f - i)), fold = 0.055 * Math.exp(-(((q - 0.5) / 0.2) ** 2)) * Math.sin(q * 62 + Math.cos(a) * 1.4) + 0.03 * Math.sin(q * 34 + 2 * s) * ease3(q * 4) * (1 - 0.6 * q), wrist = ribbed ? 1 - 0.2 * ease3((q - 0.88) / 0.05) : 1, R = (mix(o.r[0], o.r[1], q) * Math.min(1, 0.62 + q * 2.6) * (1 + fold) * wrist + up), n = Math.cos(a) * R; return [s * (p[0] + Math.cos(p[2]) * n), p[1] + Math.sin(p[2]) * n, 0.004 + 0.036 * q * q + Math.sin(a) * R * 0.56]; };
  for (const s of [-1, 1]) {
    k.add(S(key + '-sode' + s, (u, v) => arm(s, 1 - v, u * TAU * s), 40, 44, 0.38, o.sl), c, 0, 0, 0);
    const cuffs = (q0, q1, up, col, id) => k.add(S(key + id + s, (u, v) => { const a = u * TAU * s; return arm(s, mix(q1, q0, v), a, up + (ribbed ? 0.0012 * Math.sin(u * TAU * 34) : 0)); }, ribbed ? 170 : 40, 4, 0.36, 0.05), bothSides(col), 0, 0, 0);
    if (ribbed) cuffs(0.9, 1.002, 0.002, dark, '-rib'); else if (name === 'denim') cuffs(0.915, 1.002, 0.0028, shade(k.c, 0.05), '-cuff'); else if (name === 'riders') { cuffs(0.955, 1.002, 0.002, dark, '-cuff'); himo(k, [0.72, 0.8, 0.88, 0.99].map(q => r4(arm(s, q, 0.95, 0.002))), 0.0034, trimCol(k, name, 'z')); for (const q of [0.42, 0.47, 0.52, 0.57]) himo(k, [0.35, 0.9, 1.5, 2.1].map(a => r4(arm(s, q, a, 0.0006))), 0.0032, dark); }
    else { for (let i = 0; i < 3; i++) { const p = arm(s, 0.93 - i * 0.034, 0.75, 0.002); dab(k, 0.006, ...p, trimCol(k, name, 'b'), 1, 1, 0.6); } if (name === 'coat') himo(k, Array.from({ length: 12 }, (_, i) => r4(arm(s, 0.86, i / 12 * TAU, 0.0012))), 0.0032, dark, true); }
    if (name === 'riders') himo(k, [[0.092, 0.02], [0.13, 0.031], [0.172, 0.045]].map(([x, d]) => r4([s * x, -d + 0.008, 0])), 0.007, light); // 肩の帯
  }
  // えりぐりをまわる道。q は -1 と 1 が前のいちばん下、0 が首のうしろ
  const F = 0.38, rim = (q, D = o.v) => { const s = Math.sign(q) || 1, a = Math.abs(q); if (a > F) { const h = Math.pow((a - F) / (1 - F), o.round ? 0.8 : 1), d = D * (o.round ? Math.sin(h * HP) : h), x = o.round ? NW * Math.cos(h * HP) : edgeX(o, d); return [s * x, -d, mix(0, cutZ(o, x, d), ease3(h * (o.v < 0.1 ? 2.2 : 6)))]; } const b = a / F * HP; return [s * NW * Math.sin(b), 0, -0.034 * Math.cos(b)]; };
  if (o.rib) { // ニットの丸首と、カーディガンの前立て
    k.add(S(key + '-eri', (u, v) => { const q = (v * 2 - 1) * 0.9999, p = rim(q), h = (u - 0.5) * 2, w = o.rib, up = 0.0045 * Math.sqrt(1 - h * h * 0.96), a = Math.abs(q), g = 1 + 0.12 * Math.sin(v * (o.round ? 420 : 700)); if (o.round) { return [p[0] * (1.06 - h * 0.13), p[1] + h * w * 0.5 + 0.007, p[2] * (1.06 - h * 0.1) + Math.cos(Math.atan2(p[0], p[2])) * (0.004 + up * 1.5 * g)]; } const f = ease3((a - F * 0.7) / 0.2); return [p[0] + Math.sign(q) * h * w * 0.5 * f, p[1] + h * -0.002 * f + (1 - f) * h * w * 0.45 + 0.004, p[2] + (a > F ? up * g + 0.003 : -up)]; }, 10, o.round ? 220 : 340, o.rib, 0.5), bothSides(shade(k.c, -0.2)), 0, 0, 0);
    if (!o.round) k.add(S(key + '-mae', (u, v) => { const x = (u - 0.5) * 0.026, y = mix(o.len + 0.002, o.v - 0.012, v); return lie(x, y, 0.0025 + 0.004 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 4))); }, 8, 40, 0.026, 0.4), bothSides(dark), 0, 0, 0);
    k.add(S(key + '-suso', (u, v) => { const t = u * TAU + Math.PI, a = -(t - 0.5 * Math.sin(t)), d = o.len + 0.012 - v * 0.055, q = 1.1 + 0.022 * Math.sin(u * TAU * 60) - 0.05 * (1 - v); return [soft(Math.sin(a)) * cutW(o, o.len - 0.02) * (1.018 - 0.03 * (1 - v)), -d, soft(Math.cos(a)) * o.t * q]; }, 300, 4, 0.9, 0.055), bothSides(dark), 0, 0, 0);
  } else { // 立てて、外へ折ったえり。前は胸の上に寝て、先がとがる
    const D1 = o.lapel ? o.col[1] * 0.72 : o.v, h1 = o.lapel ? F + (1 - F) * D1 / o.v : 0.985, stand = name === 'denim' ? 0.026 : 0.03;
    const fold = q => { const a = Math.abs(q), p = rim(q * h1), f = ease3(Math.max(0, (a * h1 - F * 0.75) / (h1 - F * 0.75 + 1e-6))); return [p[0] * mix(0.98, 1, f), p[1] + stand * mix(1, 0.12, f), p[2] + mix(-0.004, 0.012, f)]; };
    const outer = q => { const s = Math.sign(q) || 1, a = Math.abs(q), B = [0, -o.wide + 0.012, -0.05], m = [NW + 0.03, -0.022, -0.012], n = [mix(NW, o.col[0], 0.5) + 0.034, -0.05, 0.022], t = [o.col[0], -o.col[1], cutZ(o, o.col[0], o.col[1]) + 0.012]; const l = [[0, B], [0.42, m], [0.68, n], [1, t]]; let i = 0; while (i < 2 && a > l[i + 1][0]) i++; const P = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(3, i + 2)]], w = (a - P[1][0]) / (P[2][0] - P[1][0]); return [0, 1, 2].map(e => { const [g, h, j, r] = P.map((v, z) => z === 0 && i === 0 ? (e === 0 ? -m[0] : m[e]) : v[1][e]), v = 0.5 * (2 * h + (j - g) * w + (2 * g - 5 * h + 4 * j - r) * w * w + (3 * h - g - 3 * j + r) * w * w * w); return e ? v : s * v; }); };
    k.add(S(key + '-tachi', (u, v) => { const q = (v * 2 - 1), a = rim(q * h1), b = fold(q); return [0, 1, 2].map(e => mix(a[e], b[e], u) + (e === 1 ? -0.004 * (1 - u) : 0)); }, 6, 60, 0.03, 0.4), tone, 0, 0, 0);
    k.add(S(key + '-ori', (u, v) => { const q = (v * 2 - 1), a = fold(q), b = outer(q), r = Math.sin(Math.min(1, u * 1.5) * Math.PI) * 0.007 * (u < 0.67 ? 1 : 0); return [mix(a[0], b[0], u), mix(a[1], b[1], u) + r, mix(a[2], b[2], u) + (Math.abs(q) > 0.55 ? 0.004 * Math.sin(u * Math.PI) : 0)]; }, 12, 72, 0.06, 0.45), tone, 0, 0, 0);
    himo(k, Array.from({ length: 25 }, (_, i) => { const p = outer(i / 12 - 1); return r4([p[0], p[1] + 0.002 * (1 - Math.abs(i / 12 - 1)), p[2] + 0.004 * ease3((Math.abs(i - 12) - 4) / 3)]); }), 0.0022, name === 'denim' ? trimCol(k, name, 't') : dark, false, 90);
    if (o.lapel) for (const s of [-1, 1]) { const L = o.lapel, d0 = L[0][0], out = v => { const d = mix(d0, o.v, v); return [lin(d, L), d]; }, at = (u, v) => { const d = mix(d0 * 0.86, o.v, v), [X, Y] = out(v), x = mix(edgeX(o, d), X, u), y = mix(d, Y, u); return [s * x, -y, cutZ(o, x, y) + 0.0045 + 0.007 * Math.sin(Math.min(1, u * 1.15 + 0.08) * Math.PI) * (1 - v * 0.6) + (s < 0 ? 0.002 * v : 0)]; };
      k.add(S(key + '-lapel' + s, (u, v) => at(u, 1 - v), 12, 34, 0.1, 0.25), tone, 0, 0, 0); himo(k, [...Array.from({ length: 5 }, (_, i) => r4(at(0.2 + i * 0.2, 0))), ...Array.from({ length: 14 }, (_, i) => r4(at(1, (i + 1) / 14)))], 0.002, dark, false, 80); }
  }
  if (name === 'riders' || name === 'denim') k.add(S(key + '-suso', (u, v) => { const t = u * TAU + Math.PI, a = -(t - 0.5 * Math.sin(t)), d = o.len + 0.003 - v * 0.046; return [soft(Math.sin(a)) * (cutW(o, d) + 0.004), -d, soft(Math.cos(a)) * (o.t + 0.0045) * 1.03]; }, 96, 3, 0.9, 0.046), bothSides(shade(k.c, 0.045)), 0, 0, 0);
  const T = TRIMS[name], up = y => y > o.len - 0.05 && !ribbed ? 0.0055 : ribbed ? 0.007 : 0.0015; for (const [n, r, pts] of T.lines) himo(k, pts.map(([x, y]) => r4(lie(x, y, up(y)))), r, trimCol(k, name, n), false, 40);
  for (const [n, r, x, y] of T.dots) { const p = lie(x, y, up(y) + (o.lapel && y < o.v ? 0.011 : 0.001)); dab(k, r, ...p, trimCol(k, name, n), 1, 1, 0.45); }
  if (name === 'riders') { const y = o.len - 0.02, z = cutZ(o, 0.02, y) + 0.01, m = trimCol(k, name, 'z'); himo(k, [[-0.002, -y + 0.02, z], [0.042, -y + 0.02, z], [0.042, -y - 0.02, z], [-0.002, -y - 0.02, z]].map(r4), 0.0032, m, true); k.rod([0, -y, z], [0.038, -y, z + 0.002], 0.0024, m); }
};
// ベッドやソファ、いすに、ばさっとかけた上着。布の計算は cloth.js
const SOFT = 'chair mchair mshell cchair hseat gchair pbench nbench'.split(' '), CAN_DRAPE = ['coat', 'jacket', 'riders', 'denim', 'knit'], HOW = { kakeru: ['ばさっとかける'], tatamu: ['たたむ'] };
const isSoft = p => { const d = p && CATALOG[p.t]; return !!d && !p.wall && (SOFT.includes(p.t) || d.group === 'rest' && !d.steps && !d.bunk && !['floorcushion', 'jzabu'].includes(p.t)); };
// 大きなしわ。[はじまりの横, 下がり, 終わりの横, 下がり, 高さ, 太さ]
const creaseOf = (o, HB) => { const L = o.len, l = [[0.2, 0.17, 0.05, 0.27, 0.012, 0.014], [-0.21, 0.16, -0.05, 0.31, 0.013, 0.016], [0.21, 0.22, 0.07, 0.42, 0.012, 0.017], [-0.2, 0.25, -0.12, 0.45, 0.011, 0.014], [0.065, L, 0.03, L - 0.24, 0.011, 0.016], [-0.075, L, -0.12, L - 0.2, 0.013, 0.015], [0.165, L, 0.13, L - 0.17, 0.012, 0.014], [-0.17, L, -0.185, L - 0.15, 0.01, 0.012]]; for (const s of [-1, 1]) for (const [a, b, c, d, h] of [[0.02, 0.17, 0.1, 0.03, 0.012], [0.07, 0.19, 0.17, 0.05, 0.01], [0.21, 0.02, 0.25, 0.17, 0.011], [0.27, 0.18, 0.31, 0.03, 0.012], [0.35, 0.04, 0.39, 0.17, 0.008], [0.45, 0.17, 0.48, 0.05, 0.008]]) l.push([s * (HB + a), b, s * (HB + c), d, h, 0.0125]);
  return (x, y) => l.reduce((v, [a, b, c, d, h, w]) => { const n = Math.hypot(c - a, d - b), t = ((x - a) * (c - a) + (y - b) * (d - b)) / n / n; if (t < -0.1 || t > 1.1) return v; const e = ((x - a) * (d - b) - (y - b) * (c - a)) / n + 0.012 * Math.sin(t * 3 + a * 9); return v + h * (Math.exp(-e * e / w / w) - 0.4 * Math.exp(-(((e - w * 1.8) / w) ** 2))) * Math.pow(Math.sin(Math.PI * (t + 0.1) / 1.2), 0.8); }, 0); };
const layCut = {}, layOf = name => layCut[name] ||= (() => {
  const o = CUTS[name], q = 0.0205, B = o.sh + 0.02, b = Math.round(B / q), s = Math.round(o.sl / q), m = b + s, H = Math.round((o.len + 0.03) / q), arm = 8;
  const X = i => { const a = Math.abs(i); return Math.sign(i) * (a <= b ? a * B / b : B + (a - b) * o.sl / s); }, Y = (i, j) => { const a = Math.abs(X(i)), t = Math.max(0, a - B) / o.sl, dip = 0.034 * Math.min(1, a / B) * (t ? 1 : 1 - Math.max(0, j - arm) / (H - arm)); return dip + (t ? arm * q / 2 + (j - arm / 2) * q * mix(1, 0.74, t) : j * q); };
  const crease = creaseOf(o, B); const C = weave({ nx: m * 2, ny: H, stiff: name === 'riders' ? 0.2 : 0.12, on: (i, j) => { const a = Math.abs(i - m + 0.5); return a < b || j < arm; }, rest: (i, j) => [X(i - m), Y(i - m, j)],
    puff: (i, j) => { const a = Math.abs(i - m), t = Math.min(1, Math.max(0, (a - b + 1.5) / 3)), round = v => Math.sqrt(1 - (1 - Math.min(1, Math.max(0, v))) ** 2); return t * 0.034 * round(Math.sin(Math.min(1, j / arm) * Math.PI)) * round((m - a) / 1.5 + 0.35) + (1 - t) * 0.021 * round((H - j) / 2.5) * (j >= arm ? round((b - a) / 2.5) : 1) * round((j + 1) / 2.5) + Math.max(-0.003, crease(X(i - m), j * q)); } });
  return Object.assign(C, { X, Y, m, b, q, HB: B, arm, o });
})();
// すそとそで口の、切りかえ
const zone = (o, name, x, y, sleeve) => { const band = o.rib || name === 'denim' || name === 'riders'; return +(band && (sleeve ? x > o.sh + 0.02 + o.sl * (o.rib ? 0.89 : 0.93) : y > o.len - 0.02)); };
const drapedWear = k => {
  const name = k.pose, u = k.under?.(), S2 = clothShape('uwagi' + name + (u ? u.key : ''), () => {
    let C = layOf(name); const { X, Y, m, HB: B, arm, q, o } = C, back = u?.ridge, turn = back ? 0.1 : -0.42, mid = back ? 0.012 : o.len * 0.5, cs = Math.cos(turn), sn = Math.sin(turn);
    // 置きはじめの形。そでを下へ曲げて、全体を少しななめに
    const at = C.at.map(([i, j]) => { let x = X(i - m), z = Y(i - m, j); const s = Math.sign(x), t = Math.abs(x) - B; if (t > 0) { const w = z - 0.034 - arm * q / 2, bend = back ? 1.05 : s > 0 ? 1.0 : 0.62, more = back ? 0 : s > 0 ? -0.55 : 0.95; let a = 0, px = B, pz = 0.034 + arm * q / 2, n = 12; for (let e = 0; e < n; e++) { const l = t * (e + 0.5) / n; a = bend * Math.min(1, l / 0.14) + more * ease3((l - 0.2) / 0.14); px += Math.cos(a) * t / n; pz += Math.sin(a) * t / n; } a = bend * Math.min(1, t / 0.14) + more * ease3((t - 0.2) / 0.14); x = s * (px - Math.sin(a) * w); z = pz + Math.cos(a) * w; } if (!back) { x *= 0.93; z *= 0.91; } z -= mid; return [i, j, x * cs - z * sn, x * sn + z * cs]; });
    const r = 0.0085, un = u || { at: () => 0, push: () => null, lim: [-1, 1, -1, 1], ridge: 0 }, D = { at }, P0 = layOver(D, un, un.lim, r, 0, back || 0); if (!back) C.at.forEach(([i, j], e) => { const x = X(i - m), z = j * q; P0[e * 3 + 1] += 0.02 + 0.02 * Math.sin(z * 17 + x * 11 + 2 * Math.sin(x * 7)) + 0.016 * Math.sin(x * 25 - z * 9 + 1) + 0.03 * vnoise(x * 6 + 20, z * 6 + 20, 99, 99, 61) + (Math.abs(x) > B ? 0.03 : 0); }); const pin = back && { at: at.flatMap((p, i) => Math.abs(p[3]) < 0.03 ? [i * 3] : []), P: P0.slice() }; let P = iron(C, settle(C, P0, { under: un, lim: un.lim, r, steps: 62, pin, self: 0.018 }), 4), nm; [C, P] = finer(C, P); const base = layOf(name);
    for (let i = 0; i < C.at.length; i++) { const h = un.at(P[i * 3], P[i * 3 + 2]) + 0.0065; if (P[i * 3 + 1] < h && h - P[i * 3 + 1] < 0.03) P[i * 3 + 1] = h; }
    C.cls = (i, j) => { const a = (i + 0.5) / 2 - m; return zone(o, name, Math.abs(X(a)), (j + 0.5) / 2 * q, Math.abs(a) > base.b); }; // 0 布 1 すそとそで口
    thicken(C, P, 0.008, v => nm = v); const low = thicken({ ...C, puff: null, cls: null, on: (i, j) => C.on(i, j) && Math.abs((i + 0.5) / 2 - m) > base.b, cell: (i, j) => C.cell(i, j) && Math.abs((i + 0.5) / 2 - m) > base.b }, P, 0.004)[0]; // そでの下がわ
     { const puff = C.puff; C.at.forEach(([i, j], e) => { const h = puff(i, j); for (let d = 0; d < 3; d++) P[e * 3 + d] += nm[e * 3 + d] * h; }); C.puff = null; } // ふくらみと、しわ。あとから足して、影がつくようにする
    const g = thicken(C, P, 0.008, v => nm = v), spot = (x, y, up) => { const fi = (x / B * base.b + m) * 2, fj = y / q * 2, i = Math.floor(fi), j = Math.min(C.ny - 1, Math.floor(fj)), a = fi - i, b = Math.min(1, fj - j), at4 = [[0, 0, (1 - a) * (1 - b)], [1, 0, a * (1 - b)], [0, 1, (1 - a) * b], [1, 1, a * b]], p = [0, 0, 0], n = [0, 0, 0]; for (const [e, f, w] of at4) { const v = C.id[i + e + (j + f) * C.N], h = 0.004; for (let d = 0; d < 3; d++) { n[d] += nm[v * 3 + d] * w; p[d] += (P[v * 3 + d] + nm[v * 3 + d] * (h + up)) * w; } } return [p, n]; };
    const T = TRIMS[name]; g.D0 = low; T.lines.forEach(([n, w, pts], i) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], 0))), more = Array.from({ length: 19 }, (_, e) => { const v = c.getPoint(e / 18); return V3(...spot(v.x, v.y, w * 0.3)[0]); }), t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(more), 36, w, 5); t.userData.flat = true; g['L' + i] = t; }); g.dots = T.dots.map(([n, w, x, y]) => [n, w, ...spot(x, y, o.lapel && y < o.v ? 0.0095 : 0.001)]);
    // えりと、えりの中。服の面に沿わせて、上に重ねる
    const tube = (id, pts, w) => { const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, w, 5); t.userData.flat = true; g[id] = t; }, patch = (id, f, nu, nv, flip) => { const P = [], U = [], I = []; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const [x, y, up] = f(u / nu, v / nv); P.push(...spot(x, Math.max(0.0005, y), up)[0]); U.push(x, -y); if (u < nu && v < nv) { const a = u + v * (nu + 1), b = a + nu + 1; flip ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } } if (id[0] !== 'A' && !o.rib && id !== 'C0') tube('E' + id, Array.from({ length: 15 }, (_, i) => { const [x, y] = f(i < 5 ? 0.3 + i * 0.175 : 1, i < 5 ? (id[0] === 'C' ? 1 : 0) : id[0] === 'C' ? 1 - (i - 4) / 10 : (i - 4) / 10); return V3(...spot(x, Math.max(0.0005, y), 0.0035)[0]); }), 0.0017); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); q.userData.flat = true; g[id] = q; };
    const V = o.round ? 0.055 : o.v, wide = y => o.round ? NW * Math.sqrt(Math.max(0, 1 - (y / V) ** 2)) : NW * (1 - y / V), lift = (u, h) => 0.002 + h * Math.pow(Math.max(0, Math.sin(Math.min(1, u * 0.8 + 0.2) * Math.PI)), 0.5);
    patch('A0', (u, v) => { const y = 0.004 + v * (V - 0.004); return [(u * 2 - 1) * (wide(y) + 0.003), y, 0.0015]; }, 14, 20);
    if (o.rib) patch('B0', (u, v) => { const q = v * 2 - 1, t = Math.abs(q), h = u * o.rib; if (o.round) { const a = q * HP; return [Math.sin(a) * (NW + h), Math.cos(a) * (V + h) + 0.002, lift(u, 0.005)]; } const y = (1 - t) * V; return [Math.sign(q || 1) * (wide(y) + h), y, lift(u, 0.005)]; }, 6, 60);
    else for (const s of [-1, 1]) {
      if (o.lapel) patch('B' + s, (u, v) => { const L = o.lapel, y0 = mix(L[0][0] * 0.86, V, v), y1 = mix(L[0][0], V, v); return [s * mix(wide(y0), lin(y1, L), u), mix(y0, y1, u), lift(u, 0.009)]; }, 10, 30, s < 0);
      patch('C' + s, (u, v) => { const y0 = v * (o.lapel ? o.col[1] * 0.72 : V), x1 = mix(NW + 0.03, o.col[0], v); return [s * mix(wide(y0), x1, u), mix(y0, mix(0.004, o.col[1], v), u), lift(u, 0.012)]; }, 10, 16, s < 0);
    }
    if (!o.rib) patch('C0', (u, v) => [(v * 2 - 1) * (NW + 0.03 * u), 0.002 + (1 - u) * 0.03 * (1 - (v * 2 - 1) ** 2), lift(u, 0.012)], 6, 24);
    return g; });
  const tone = name === 'riders' || name === 'denim' ? shade(k.c, 0.05) : shade(k.c, -0.06); for (const [n, g] of Object.entries(S2)) if (n === '0') k.add(g, paint(k.c), 0, 0, 0); else if (n === '1') k.add(g, paint(CUTS[name].rib ? shade(k.c, -0.12) : shade(k.c, 0.04)), 0, 0, 0); else if (n === 'D0') k.add(g, paint(k.c), 0, 0, 0); else if (n[0] === 'E') k.add(g, paint(trimCol(k, name, name === 'denim' ? 't' : 'd')), 0, 0, 0); else if (/^[ABC]/.test(n)) k.add(g, bothSides(n[0] === 'A' ? shade(k.c, -0.2) : CUTS[name].rib ? shade(k.c, -0.14) : tone), 0, 0, 0);
  TRIMS[name].lines.forEach(([n], i) => k.add(S2['L' + i], paint(trimCol(k, name, n)), 0, 0, 0)); for (const [n, r, p, d] of S2.dots) { const e = k.cyl(r, r, 0.004, 0, 0, 0, trimCol(k, name, n)); e.position.set(...p); e.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(...d).normalize()); }
};
// 1着。前(+z)を向く。原点は、棒やフックに当たる所
const dressUp = (k, name, how, dz = 0) => {
  const base = k.sub(0, 0, dz, how === 's' ? -TILT : 0);
  if (name === 'dress') { const g = base.sub(0, -0.071, 0, 0, how === 'r' ? HP : 0); slimHanger(g, 0.112, 0.043, how !== 's'); onepiece(g.sub(0, 0.012, 0)); if (how === 's') longTip(base, dz); return; }
  const g = base.sub(0, -0.071, 0, 0, how === 'r' ? HP : 0); slimHanger(g, 0.14, 0.048, how !== 's'); uwagi(g.sub(0, 0.008, 0), name); if (how === 's') longTip(base, dz);
};
// はしごの段にひっかけた、長めのハンガーの先
const longTip = (g, dz) => himo(g, [[0, -0.076, 0], [0, -0.04, 0], [0, 0.002, -dz * 0.35], [0, 0.017, -dz + 0.004], [0, 0.01, -dz - 0.014], [0, -0.006, -dz - 0.0165]], 0.0021, STEEL, false, 40);
const BRIM = v => v < 0.62 ? null : (v - 0.62) / 0.38;
const hat = (k, y = 0) => { // つばの広いフェルトの帽子。てっぺんがへこんで、前の両わきをつまんだ形
  const shape = (u, v, o = 0) => { const a = -u * TAU, c = Math.cos(a), s = Math.sin(a), b = BRIM(v); let r, h;
    if (b !== null) { r = 0.0885 + 0.071 * b + o; h = 0.004 + 0.016 * s * s * b * b - 0.008 * Math.max(0, c) * b * b; }
    else { const t = v / 0.62, q = ease3((t - 0.42) / 0.16); r = t < 0.42 ? t / 0.42 * 0.07 : mix(0.07, 0.0885, Math.pow((t - 0.42) / 0.58, 0.6)); h = t < 0.42 ? 0.118 - 0.026 * Math.exp(-((r * s / 0.026) ** 2)) * (1 - 0.35 * (r / 0.07) ** 2) - 0.02 * Math.pow(r / 0.07, 6) : 0.098 - 0.094 * Math.pow((t - 0.42) / 0.58, 1.15); if (t < 0.7) r *= 1 - 0.14 * Math.exp(-(((c - 0.62) / 0.3) ** 2)) * (1 - ease3((t - 0.4) / 0.3)); r += o; }
    return [s * r, y + h, c * r * 1.13]; };
  k.add(S('hat', (u, v) => shape(u, 1 - v), 72, 60, 0.6, 0.3), bothSides(k.c), 0, 0, 0);
  k.add(S('hatband', (u, v) => shape(u, 0.612 - 0.105 * v, 0.0022), 72, 5, 0.6, 0.03), bothSides(k.c2), 0, 0, 0); himo(k, Array.from({ length: 36 }, (_, i) => r4(shape(i / 36, 1))), 0.0018, shade(k.c, -0.06), true, 144);
  const b = k.sub(0.0915, y + 0.022, 0, 0, HP); b.box(0.03, 0.02, 0.005, 0, -0.01, 0, k.c2, 0.002); b.box(0.008, 0.022, 0.0065, 0, -0.011, 0, shade(k.c2, -0.05), 0.002);
};
// 家具や床に置いたときの、たたんだ服
const foldGeo = (W, D, T, n) => clothShape(['kkfold', W, D, T, n].join(), () => { const [C, P] = foldedCloth(W, D, T, n); return thicken(C, P, T * 0.94); });
const FOLD = { coat: [0.34, 0.4, 0.021, 5], jacket: [0.33, 0.36, 0.019, 4], riders: [0.33, 0.35, 0.02, 4], denim: [0.33, 0.35, 0.018, 4], knit: [0.31, 0.32, 0.018, 4], dress: [0.28, 0.35, 0.012, 4] };
const foldedWear = k => { if (!k.pose) k.pose = 'coat';
  const [W, D, T, n] = FOLD[k.pose], g = foldGeo(W, D, T, n), h = n * T, dark = shade(k.c, -0.1), z = -D / 2 + 0.035; k.add(g[0], paint(k.c), 0, 0, 0); if (g[1]) k.add(g[1], paint(k.c), 0, 0, 0);
  const line = (pts, r, c) => himo(k, pts.map(([x, zz, y = 0.001]) => [x, r4([h + y])[0], zz]), r, c), end = D / 2 - 0.025;
  if (k.pose === 'denim') { const c = shade(k.c, 0.05); for (const s of [-1, 1]) line([[s * 0.056, z - 0.012, 0.004], [s * 0.05, z + 0.03, 0.005], [s * 0.022, z + 0.052, 0.004], [s * 0.004, z + 0.018, 0.005]], 0.006, c); line([[-0.05, z - 0.014, 0.004], [0, z - 0.024, 0.007], [0.05, z - 0.014, 0.004]], 0.008, c); line([[0, z + 0.02], [0, 0], [0, end]], 0.0045, c); for (let i = 0; i < 4; i++) dab(k, 0.0055, 0, h + 0.005, z + 0.055 + i * 0.065, M('metal', '#c08a4e'), 1, 0.5, 1); }
  else if (k.pose === 'knit' || k.pose === 'dress') { line([[-0.055, z - 0.014, 0.001], [-0.04, z + 0.022, 0.003], [0, z + 0.038, 0.003], [0.04, z + 0.022, 0.003], [0.055, z - 0.014, 0.001], [0, z - 0.02, 0.003], [-0.054, z - 0.013, 0.001]], k.pose === 'knit' ? 0.0085 : 0.0065, k.pose === 'knit' ? dark : k.c2); }
  else { // 折り返したえり
    const flap = (key, P, c, up) => k.add(S(['eri', key, W, D].join(), (u, v) => { const q = [0, 1].map(n => mix(mix(P[0][n], P[1][n], u), mix(P[3][n], P[2][n], u), v)), e = Math.pow(Math.max(0, 16 * u * (1 - u) * v * (1 - v)), 0.3); return [q[0], up * (0.25 + 0.75 * e), q[1]]; }, 10, 14, 0.1, 0.15), bothSides(c), 0, h, 0), near = shade(k.c, -0.05);
    for (const s of [-1, 1]) { flap('l' + s, [[s * 0.03, z + 0.012], [s * 0.088, z + 0.052], [s * 0.066, z + 0.1], [s * 0.003, z + 0.185]], near, 0.008); flap('c' + s, [[0, z - 0.03], [s * 0.066, z - 0.022], [s * 0.083, z + 0.046], [s * 0.028, z + 0.03]], dark, 0.012); }
    if (k.pose === 'riders') line([[0.004, z + 0.16, 0.003], [0.01, end, 0.003]], 0.0042, M('metal', '#d3d6da')); else for (let i = 0; i < 2; i++) dab(k, 0.01, 0.018, h + 0.003, z + 0.2 + i * 0.075, M('gloss', '#3a2a20'), 1, 0.45, 1); }
};
const WEARS = { coat: ['コート', 'velvet', '#b08d62'], jacket: ['ジャケット', 'fabric', '#3d4a5c'], riders: ['革のジャケット', 'leather', '#262527'], denim: ['デニムジャケット', 'fabric', '#3b4a60'], knit: ['ニット', 'knit', '#a2543c'], dress: ['ワンピース', 'fabric', '#6d86a6'], bou: ['帽子', 'velvet', '#8a6f52'] };
const buildWear = k => k.pose === 'bou' ? hat(k) : foldedWear(k), iconWear = k => k.pose === 'bou' ? hat(k) : dressUp(k, k.pose || 'coat', 'i');

// ---------- はしごにかけたブランケット ----------
const overRung = k => {
  const W = 0.42, r = 0.02, F = 0.33, B = 0.27, arc = Math.PI * r, L = F + arc + B, g = k.sub(0, 0, 0, -TILT), at = (u, v, o = 0) => { const s = v * L, e = (u - 0.5) * W, R = r + o; let y, z; if (s < F) { y = s - F; z = R; } else if (s < F + arc) { const a = (s - F) / r; y = Math.sin(a) * R; z = Math.cos(a) * R; } else { y = -(s - F - arc); z = -R; } const d = Math.min(1, -Math.min(0, y) * 5); return [e * (1 - 0.03 * d) + 0.003 * Math.sin(y * 15), y, z + (z > 0 ? 1 : -1) * d * (0.006 + 0.005 * Math.sin(u * 14 + 1))]; };
  g.add(S('throw', (u, v) => at(u, v), 40, 60, W, L), bothSides(k.c), 0, 0, 0); g.add(S('throwin', (u, v) => at(1 - u, v, -0.007), 40, 60, W, L), bothSides(shade(k.c, -0.05)), 0, 0, 0);
  if (k.pat !== 'muji') for (const [q, w] of [[0.05, 0.022], [0.1, 0.008], [0.9, 0.02]]) g.add(S('throwband' + q, (u, v) => at(u, q + v * w / L * 1.6, 0.0016), 40, 2, W, 0.02), bothSides(k.c2), 0, 0, 0);
  for (let i = 0; i < 30; i++) { const p = at((i + 0.5) / 30, 0), x = p[0] + (rnd(i) - 0.5) * 0.005; himo(g, [p, [x, p[1] - 0.018, p[2] + 0.001], [x + (rnd(i + 9) - 0.5) * 0.007, p[1] - 0.036, p[2]]].map(r4), 0.0021, k.c2); }
};
// ---------- ロマンティックのドレスと、トートバッグ ----------
const gownOn = (t, how, dz = 0) => k => { const b = k.sub(0, 0, dz, how === 's' ? -TILT : 0), g = b.sub(0, 0, 0, 0, how === 'r' ? HP : 0); const low = t === 'hlong' ? 0.062 : 0; /* 高いえりの下に、ハンガーをしまう */ slimHanger(g.sub(0, -0.071 - low, 0), 0.088, 0.024, false); if (low) himo(g, [[0, -0.071 - low, 0], [0, -0.1, 0], [0, -0.07, 0]], 0.0019, STEEL); if (how !== 's') himo(g.sub(0, -0.071, 0), TIP, 0.0019, STEEL); if (how === 's') longTip(b, dz);
  CATALOG[t].build(g.sub(0, -0.071 - 0.445, how === 's' ? -0.03 : -0.035, HP)); };
const toteOn = k => { const top = 0.53, g = k.sub(0, 0.012 - top, 0); g.pose = k.pose; CATALOG.ltote.build(g);
  himo(g, [[-0.085, 0.27, -0.066], [-0.082, 0.36, -0.07], [-0.05, 0.45, -0.045], [-0.012, top - 0.004, -0.014], [0, top, -0.012], [0.012, top - 0.004, -0.014], [0.05, 0.45, -0.045], [0.082, 0.36, -0.07], [0.085, 0.27, -0.066]].map(r4), 0.0068, k.c2, false, 60); }; // うしろの持ち手で、かかっている

// ---------- かけ方ごとの形と大きさ ----------
const GOWN = { hgown: 0.98, hlong: 0.98 }, UP = 0.02; // UP: かける所から、上のはしまで
const lenOfWear = (t, pose) => t === 'lcardi' ? 0.74 : (pose === 'dress' ? 1 : CUTS[pose].len) + 0.1;
const accepts = (it, kind) => { const t = it.t; if (t === 'lfuku') return it.pose === 'bou' ? 'fp'.includes(kind) : 'fsr'.includes(kind); return t === 'lcardi' ? 'fsr'.includes(kind) : GOWN[t] ? 'fsr'.includes(kind) && it.pose !== 'torso' && it.pose !== 'ltorso' : t === 'ltote' ? 'fs'.includes(kind) : t === 'lblanket' && kind === 's'; };
const memo = {};
hungDef = it => { const kind = it.hook[0], base = FORMS[it.t]?.[it.pose] || CATALOG[it.t], key = [it.t, it.pose, kind].join(), was = memo[key]; if (was) return was;
  let w, h, d, on; const hold = f => k => { const g = k.sub(0, h / 2 - UP, 0); g.pose = k.pose; g.pat = k.pat; g.layer = k.layer; f(g); };
  if (it.pose === 'bou') { [w, h, d] = [0.32, 0.36, 0.17]; on = k => hat(k.sub(0, -0.07, kind === 'p' ? 0.05 : -0.02, HP - 0.16)); }
  else if (it.t === 'ltote') { [w, h, d] = [0.38, 0.6, 0.24]; on = k => { const g = k.sub(0, 0, kind === 's' ? 0.06 + 0.05 * (k.layer || 0) : 0.035); g.pose = k.pose; toteOn(g); }; }
  else if (it.t === 'lblanket') { [w, h, d] = [0.44, 0.42, 0.12]; on = overRung; }
  else if (GOWN[it.t]) { [w, h, d] = [0.6, 1.06, 0.2]; on = k => gownOn(it.t, kind, kind === 's' ? 0.07 + 0.06 * (k.layer || 0) : kind === 'f' ? 0.045 * (k.layer || 0) : 0)(k); }
  else { const name = it.t === 'lcardi' ? 'cardi' : it.pose; h = lenOfWear(it.t, name); w = 0.46; d = 0.16; on = k => dressUp(k, name, kind, kind === 's' ? 0.055 + 0.06 * (k.layer || 0) : kind === 'f' ? 0.045 * (k.layer || 0) : 0); }
  if (kind === 'r') w = GOWN[it.t] ? 0.13 : 0.062;
  return memo[key] = { ...base, w, h, d, build: hold(on), wall: true, hang: kind, forms: it.t === 'lfuku' || it.t === 'ltote' ? base.forms : undefined, ...Object.fromEntries(['small', 'cozy', 'over', 'lie', 'stands', 'turns', 'low', 'layer', 'hit', 'top', 'deck', 'onFloor', 'icon'].map(n => [n, undefined])) };
};

joinCatalog({
  kkake: { group: 'wall', name: '壁のコートかけ', mixed: true, tinted: true, wall: true, w: 1.3, h: 0.16, d: 0.1, y: 1.75, m: 'wood', rc: '#c99a68', two: ['板', 'ペグ', M('wood', '#c99a68'), WOOD], forms: { ki: ['木のペグ'], tetsu: ['アイアン'] }, build: coatRail },
  khashigo: { group: 'wall', name: 'はしごのコートかけ', wall: true, onFloor: true, prop: true, w: 0.56, h: LH, d: 0.43, y: LH / 2, m: 'wood', rc: '#c99a68', two: ['柱', '段', M('wood', '#c99a68'), WOOD], build: ladder },
  lfuku: { group: 'small', name: 'かけられる服', mixed: true, tinted: true, small: true, cozy: true, turns: true, w: 0.36, d: 0.42, h: 0.12, m: 'velvet', rc: '#b08d62', forms: Object.fromEntries(Object.entries(WEARS).map(([p, [n]]) => [p, [n]])), build: buildWear, icon: iconWear },
}, 'modern');
{ const like = (t, o) => ({ ...CATALOG[t], ...o, pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] });
  FORMS.kkake = { ki: CATALOG.kkake, tetsu: like('kkake', { m: 'matte', rc: '#232325', two: ['棒', 'フック', M('matte', '#232325'), ['#c9ced6', '#232325', '#c9a262']] }) };
  FORMS.lfuku = Object.fromEntries(Object.entries(WEARS).map(([p, [, m, rc]]) => [p, like('lfuku', p === 'bou' ? { m, rc, cozy: undefined, w: 0.32, d: 0.36, h: 0.13, two: ['帽子', 'リボン', M('fabric', '#2f2723'), FABRIC] } : { ...(p === 'dress' && { two: ['服', 'えりとボタン', M('fabric', '#f1ece0'), FABRIC] }), m, rc, w: FOLD[p][0] + 0.02, d: FOLD[p][1] + 0.02, h: +(FOLD[p][2] * FOLD[p][3] + 0.015).toFixed(3) })])); Object.assign(CATALOG.lfuku, FORMS.lfuku.coat); }

// ---------- かける所 ----------
const RACK = Array.from({ length: 13 }, (_, i) => ['r' + i, -0.39 + i * 0.065, RAIL + 0.0045, 0]);
// [名前, 横, 高さ, 奥行き]。相手の原点から
const SPOTS = { kkake: o => HOOKS.map((x, i) => ['f' + i, x, o.pose === 'tetsu' ? 0.012 : 0.008, 0.052]), khashigo: () => [...RUNGS.map((y, i) => ['s' + i, 0, y - LH / 2, poleZ(y)]), ...[-1, 1].map((s, i) => ['p' + i, s * LX, LH / 2 - 0.06, poleZ(LH)])], hrack: o => o.pose === 'nashi' ? RACK : [] };
// つかんだ服を近づけたと見なす範囲
const REACH = { kkake: [[-0.7, -0.4, -0.02], [0.7, 0.14, 0.24]], khashigo: [[-0.32, -0.62, 0], [0.32, 0.98, 0.5]], hrack: [[-0.52, 0.75, -0.24], [0.52, 1.64, 0.24]] };
KAKE = ['lfuku', 'lcardi', 'hgown', 'hlong', 'ltote', 'lblanket'];
const LIVE = isOut('変更', '服をかける');
makeKake = G => {
  const { byId } = G, is = it => it.hook !== undefined, can = it => LIVE && KAKE.includes(it.t), spotsOf = o => o && SPOTS[o.t]?.(o) || [], spotOf = it => { const l = spotsOf(byId(it.on)); return l.find(s => s[0] === it.hook) || l[0] || ['', 0, 1, 0]; };
  const hosts = () => G.S.items.filter(o => SPOTS[o.t] && spotsOf(o).length), isGarment = o => is(o) && !(o.t === 'lblanket' || o.pose === 'bou');
  const spread = d => d.hang === 'r' ? 1 : 0.55; // フックでは、となりの服と少し重なってよい(1つおきに手前へ出す)
  const fits = it => { const o = byId(it.on), s = spotsOf(o).find(q => q[0] === it.hook); if (!s || !accepts(it, it.hook[0])) return false; const d = hungDef(it);
    return !G.S.items.some(q => q.id !== it.id && q.on === it.on && is(q) && (q.hook === it.hook || 'fr'.includes(it.hook[0]) && Math.abs(spotOf(q)[1] - s[1]) < (hungDef(q).w + d.w) / 2 * spread(d) - 1e-6)); };
  const put = (it, o, s) => { delete it.wall; delete it.p; delete it.s; it.on = o.id; it.hook = s[0]; const f = frame(it); it.x = +f.x.toFixed(4); it.z = +f.z.toFixed(4); it.r = f.r; };
  const frame = it => { const o = byId(it.on), f = o ? G.frameOf(o) : { x: 0, y: 0, z: 0, r: 0 }, [, x, y, z] = spotOf(it), [X, Z] = TURN[f.r](x, z), d = hungDef(it); return { x: f.x + X, z: f.z + Z, y: f.y + y + UP - d.h / 2, r: f.r }; };
  const loose = it => { delete it.on; delete it.hook; return it; };
  // o の、点(横と高さ)にいちばん近い空いている所へ
  const near = (it, o, x, y) => { const was = { on: it.on, hook: it.hook, p: it.p, s: it.s, x: it.x, z: it.z, r: it.r };
    for (const s of spotsOf(o).filter(s => accepts(it, s[0][0])).sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))) { put(it, o, s); if (fits(it)) return true; }
    for (const k in was) if (was[k] === undefined) delete it[k]; else it[k] = was[k]; return false; };
  // 家具に置いた上着。やわらかい家具の上では、ばさっとかけた形。えらべば、たたんだ形にもなる
  const lay = it => LIVE && CAN_DRAPE.includes(it.pose) && it.p && isSoft(byId(it.p)), shapes = {}, shapeOf = (it, how) => shapes[it.pose + how] ||= { ...FORMS.lfuku[it.pose], pats: HOW, hows: true, ...(how === 'k' && { over: true, layer: 2, w: 0.64, d: 0.6, h: 0.12, build: drapedWear }) };
  return {
    def: it => lay(it) ? shapeOf(it, it.pat === 'tatamu' ? 't' : 'k') : FORMS.lfuku[it.pose] || CATALOG.lfuku,
    is, can, fits, frame, loose, keep() {},
    // 手前に出す段数。はしごは上の段の服、フックは左どなりの服をよける
    layer: it => is(it) && it.hook[0] === 'f' ? +(it.pose !== 'bou' && it.hook[1] % 2 === 1 && G.S.items.some(q => q.on === it.on && q.id !== it.id && isGarment(q) && Math.abs(q.hook[1] - it.hook[1]) === 1)) : is(it) && it.hook[0] === 's' ? G.S.items.filter(q => q.on === it.on && q.id !== it.id && isGarment(q) && q.hook[0] === 's' && q.hook < it.hook).length : 0,
    key(it) { return is(it) ? it.hook[0] + this.layer(it) : it.t === 'lfuku' && lay(it) ? it.pat || 'kakeru' : ''; }, // これが変わったら、形を作り直す
    worn: o => LIVE && o.id && o.t === 'hrack' && o.pose === 'nashi' ? G.S.items.filter(i => i.on === o.id && is(i)).map(i => spotOf(i)[1]) : [],
    // 保存データを読む。相手がなければ、もとの小物にもどす
    read(it, i) { if (it.t === 'lfuku') { if (i.pose === 'shirt') i.pose = 'denim'; if (i.pat === 'tatamu') it.pat = i.pat; } /* シャツは、なくした */ if (can(it) && Number.isInteger(i.on) && /^[fpsr]\d+$/.test(i.hook)) { it.on = i.on; it.hook = i.hook; delete it.p; delete it.s; } },
    check(items) { for (const it of items) if (is(it)) { const o = items.find(q => q.id === it.on); if (!spotsOf(o).some(s => s[0] === it.hook) || !accepts(it, it.hook[0])) loose(it); } },
    // 足したとき、かけていた所がなくなったとき。服と、かかっていた物、かける所を選んでいるときだけ、自分からかかる
    find(it) {
      if (!can(it)) return false; const was = it.on, mine = G.selected, hung = is(it), rank = o => o.id === was ? 0 : o.id === mine ? 1 : 2;
      for (const o of hosts().filter(o => (it.t === 'lfuku' || hung || o.id === mine) && (!o.wall || G.wallShown(o.wall))).sort((a, b) => rank(a) - rank(b))) { const s = o.id === was && spotOf(it); if (near(it, o, s ? s[1] : -9, s ? s[2] : 9)) return true; }
      if (hung) { loose(it); const d = G.defOf(it); if (d.over && !d.lie) it.pose = d.forms.heap ? 'heap' : d.flat || it.pose; } return false;
    },
    // つかんで動かしているとき。かける所のまわりを指したら、いちばん近い所にかかる
    drag(it) {
      if (!can(it)) return false; const list = [], a = new THREE.Vector3(), box = new THREE.Box3(), ray = new THREE.Ray(), m = new THREE.Matrix4();
      for (const o of hosts()) { if (o.wall && !G.wallShown(o.wall)) continue; const v = G.views.get(o.id); if (!v) continue; v.updateMatrixWorld(true); ray.copy(G.ray.ray).applyMatrix4(m.copy(v.matrixWorld).invert()); const [lo, hi] = REACH[o.t]; box.min.set(...lo); box.max.set(...hi); if (!ray.intersectBox(box, a)) continue; const far = a.distanceTo(ray.origin); if (o.t === 'kkake' && ray.direction.z < -0.2) ray.at((0.06 - ray.origin.z) / ray.direction.z, a); /* ななめから見ても、指した所のフックに */ list.push([far, o, a.x, a.y]); }
      return list.sort((p, q) => p[0] - q[0]).some(([, o, x, y]) => near(it, o, x, y));
    },
    // 矢印で、となりの所へ
    step(it, dx, dz) {
      const o = byId(it.on), f = G.frameOf(o), [nx, nz] = TURN[f.r](0, 1), c = G.camera.position, side = o.wall || (c.x - f.x) * nx + (c.z - f.z) * nz >= 0 ? 1 : -1, now = spotOf(it), X = dx * side, Y = -dz, old = { ...it };
      const far = s => { const x = s[1] - now[1], y = s[2] - now[2], go = x * X + y * Y; return go > 0.01 ? go + 2 * Math.abs(x * Y - y * X) : Infinity; };
      for (const s of spotsOf(o).filter(s => far(s) < Infinity && accepts(it, s[0][0])).sort((p, q) => far(p) - far(q))) { put(it, o, s); if (fits(it)) return true; } for (const k in it) delete it[k]; Object.assign(it, old); return false;
    },
  };
};
}
