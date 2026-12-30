// お風呂とトイレ。お風呂、猫足のバスタブ、シャワー、シャワーブース、トイレ。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を関数で囲む
const BathKit = (() => {
const TAU = Math.PI * 2, CERA = M('gloss', '#f6f5f1'), CHROME = M('metal', '#dfe2e5'), GAP = M('matte', '#2a2826'), OYU = M('gloss', '#a9d3d6'), HINOKI = M('wood', '#d9b27c');
const METALS = ['#c9ced6', '#e0b45a', '#3f3a45', '#c08a6a'], WATERS = ['#a9d3d6', '#8fc7a8', '#f0e3c8', '#e9b7bd', '#c3b4dd', '#e8c06a'];
const pw = (v, p) => Math.sign(v) * Math.abs(v) ** (2 / p);
// 輪切りを積んだ形。rings = [高さ, 横の半分, 奥の端, 手前の端, いちばん広い所, 横のずれ]。外を下から上へ、続けて内側を上から下へ書くと、厚みのある器になる
// pf, pb: 手前側と奥側の角ばり方。low, high: はしにふたをする。warp: できた点を動かす
const pile = (key, rings, { pf = 2.4, pb = pf, low = true, high = true, warp } = {}) => cached(geoCache, 'bath' + key, () => {
  const n = 88, pos = [], idx = [], m = rings.length, put = (x, y, z) => { const q = warp ? warp(x, y, z) : [x, y, z]; pos.push(...q); };
  for (const [y, hw, a, b, c = (a + b) / 2, dx = 0] of rings) for (let i = 0; i < n; i++) { const t = i / n * TAU, s = Math.sin(t), p = s > 0 ? pf : pb; put(dx + pw(Math.cos(t), p) * hw, y, c + pw(s, p) * (s > 0 ? b - c : c - a)); }
  for (let r = 0; r < m - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = r * n; idx.push(q + i, q + n + i, q + j, q + j, q + n + i, q + n + j); }
  const cap = (r, up) => { const [y, , a, b, c = (a + b) / 2, dx = 0] = rings[r], o = pos.length / 3; for (let i = 0; i < n; i++) pos.push(...pos.slice((r * n + i) * 3, (r * n + i) * 3 + 3)); put(dx, y, c); for (let i = 0; i < n; i++) { const j = (i + 1) % n; up ? idx.push(o + i, o + n, o + j) : idx.push(o + i, o + j, o + n); } };
  if (low) cap(0, false); if (high) cap(m - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos[i * 3] + pos[i * 3 + 2], pos[i * 3 + 1] * 1.3); return g;
});
// お湯。底がうっすら見える。素材を変えたときは、その素材で描く
const water = c => { if (c.m && c.m !== 'gloss') return paint(c); const h = hexOf(c); return cached(matCache, ['bathwater', h, REAL].join(), () => { const m = REAL ? new THREE.MeshPhysicalMaterial({ color: h, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.68 }) : new THREE.MeshStandardMaterial({ color: h, roughness: 0.35, transparent: true, opacity: 0.8 }); m.userData.env = 1.1; if (REAL) { m.envMapIntensity = 1.1 * envPower; realMats.push(m); } return m; }); };
const pool = (k, key, ring, col, o) => { const m = k.add(pile('mizu' + key, [ring], { low: false, ...o }), water(col), 0, 0, 0); m.castShadow = false; return m; };

// ---------- 蛇口 ----------
// 十字のハンドル。中心が (x, y, z)、軸は dir
const cross = (k, x, y, z, m, rx = 0, s = 1) => { const g = k.sub(x, y, z, rx); g.cyl(0.0095 * s, 0.012 * s, 0.018 * s, 0, 0, 0, m); for (let i = 0; i < 2; i++) { const a = i * Math.PI / 2 + 0.5, X = Math.cos(a) * 0.029 * s, Z = Math.sin(a) * 0.029 * s; g.rod([-X, 0.022 * s, -Z], [X, 0.022 * s, Z], 0.0046 * s, m); for (const q of [-1, 1]) g.ball(0.0074 * s, q * X, 0.022 * s, q * Z, m); } g.disc(0.0001, 0.0001, 0, 0, 0, m).visible = false; g.cyl(0.0088 * s, 0.0098 * s, 0.008 * s, 0, 0.024 * s, 0, CERA); return g; };
// 波のある細いホース
const hose = (k, pts, m, r = 0.0062) => himo(k, pts, r, m, false, 70);
// 手に持つシャワー。原点は持ち手の下、+y が頭、+z が水の出る側
const handset = (k, m, face = GAP) => { k.cyl(0.0105, 0.0085, 0.17, 0, 0, 0, m); const h = k.sub(0, 0.19, 0.012, 1.15); h.cyl(0.047, 0.03, 0.022, 0, -0.012, 0, m); h.cyl(0.042, 0.042, 0.003, 0, 0.0095, 0, face); h.cyl(0.018, 0.018, 0.0036, 0, 0.0095, 0, m); };
// 床から立つ、昔ながらの蛇口と受話器の形のシャワー。原点は床、+z が浴槽
function floorTap(k, m, h, reach) {
  for (const s of [-1, 1]) { const x = s * 0.075; k.cyl(0.027, 0.03, 0.007, x, 0, 0, m); k.cyl(0.0125, 0.0125, h, x, 0, 0, m); k.cyl(0.0175, 0.0175, 0.012, x, h * 0.42, 0, m); k.ball(0.021, x, h, 0, m); k.disc(0.0125, 0.03, x, h, 0.022, m); cross(k, x, h, 0.036, m, Math.PI / 2); }
  k.rod([-0.075, h, 0], [0.075, h, 0], 0.0145, m); k.cyl(0.018, 0.018, 0.034, 0, h - 0.012, 0, m);
  k.tube([[0, h - 0.004, 0], [0, h - 0.018, 0.05], [0, h - 0.012, reach * 0.6], [0, h - 0.022, reach * 0.92], [0, h - 0.062, reach]], 0.0125, m); k.cyl(0.0155, 0.0155, 0.012, 0, h - 0.074, reach, m);
  k.cyl(0.0095, 0.0095, 0.105, 0, h + 0.02, 0, m); for (const s of [-1, 1]) { k.rod([0, h + 0.118, 0], [s * 0.046, h + 0.128, 0], 0.0062, m); k.tube([[s * 0.046, h + 0.128, 0.013], [s * 0.046, h + 0.121, 0], [s * 0.046, h + 0.128, -0.013]], 0.0045, m); }
  const y = h + 0.139; k.rod([-0.085, y, 0], [0.066, y, 0], 0.0105, CERA); for (const x of [-0.085, 0.066]) k.rod([x - 0.007, y, 0], [x + 0.007, y, 0], 0.0132, m); k.tube([[0.07, y, 0], [0.098, y - 0.001, 0.002], [0.114, y - 0.014, 0.012]], 0.008, m); const r = k.sub(0.119, y - 0.03, 0.018, 2.75); r.cyl(0.031, 0.013, 0.026, 0, -0.012, 0, m); r.cyl(0.027, 0.027, 0.003, 0, 0.0125, 0, CERA);
  hose(k, [[-0.092, y, 0], [-0.122, y - 0.03, 0.002], [-0.128, h - 0.1, 0.006], [-0.1, h - 0.27, 0.012], [-0.03, h - 0.3, 0.014], [0.0, h - 0.16, 0.008], [0, h - 0.012, 0]].map(p => p.map(v => +v.toFixed(4))), m, 0.0058);
}
// 床から立つ、すらりとした1本の蛇口
function poleTap(k, m, h, reach) { k.cyl(0.055, 0.055, 0.01, 0, 0, 0, m); k.cyl(0.0185, 0.0185, h, 0, 0, 0, m); k.ball(0.0185, 0, h, 0, m); k.rod([0, h, 0], [0, h, reach], 0.0145, m); k.cyl(0.0125, 0.0125, 0.02, 0, h - 0.03, reach - 0.014, m); k.rod([0.012, h - 0.16, 0], [0.052, h - 0.16, 0], 0.013, m); k.rod([0.045, h - 0.16, 0], [0.05, h - 0.085, 0], 0.005, m);
  const g = k.sub(-0.045, h - 0.33, 0.01); g.cyl(0.0105, 0.0105, 0.23, 0, 0, 0, m); g.cyl(0.0102, 0.0102, 0.003, 0, 0.23, 0, GAP); k.rod([0, h - 0.27, 0], [-0.045, h - 0.27, 0.01], 0.007, m); hose(k, [[-0.045, h - 0.33, 0.01], [-0.055, h - 0.46, 0.014], [-0.045, h - 0.62, 0.016], [-0.02, h - 0.62, 0.014], [-0.004, h - 0.5, 0.01], [0, h - 0.42, 0.012]], m); }

// ---------- お風呂 ----------
// 白い浴槽の内側。rim: ふちの高さ、L, D: 内側の口の半分、b: 底の高さ、slope: 背もたれのかたむき
const bowlRings = (rim, L, D, b, slope, z = 0) => { const at = (y, l, d, dx) => [y, l, z - d, z + d, z, dx], H = rim - b, out = [at(rim, L + 0.004, D + 0.004, 0), at(rim - 0.004, L, D, 0), at(rim - 0.012, L - 0.004, D - 0.004, 0)]; for (const [t, e] of [[0.25, 0.1], [0.5, 0.22], [0.72, 0.4], [0.86, 0.62], [0.94, 0.86], [0.985, 1.12]]) out.push(at(rim - H * t, L - slope * e * 0.62, D - 0.055 * e - 0.02 * e * e, slope * e * 0.38)); out.push(at(b, L - slope * 0.92 - 0.04, D - 0.17, slope * 0.45)); return out; };
const drain = (k, x, y, z) => { k.cyl(0.028, 0.028, 0.004, x, y, z, CHROME).castShadow = false; k.cyl(0.019, 0.021, 0.005, x, y + 0.002, z, CHROME).castShadow = false; };
function boxBath(k) { // 壁ぎわに置く、前板のついた浴槽
  const W = 1.6, D = 0.75, H = 0.56, hw = W / 2, hd = D / 2, r = 0.01, o = { pf: 26 };
  k.box(W - 0.03, 0.05, D - 0.03, 0, 0, -0.005, GAP, 0.002); for (const s of [-1, 1]) { k.box(W - 0.006, H - 0.1, 0.02, 0, 0.055, s * (hd - 0.014), k.c, 0.006); k.box(0.02, H - 0.1, D - 0.03, s * (hw - 0.014), 0.055, 0, k.c, 0.004); } // 前と横の板
  k.add(pile('hakofuchi', [[H - 0.052, hw - 0.004, -hd + 0.004, hd - 0.004], [H - 0.048, hw, -hd, hd], [H - r, hw, -hd, hd], [H - 0.003, hw - 0.003, -hd + 0.003, hd - 0.003], [H, hw - r, -hd + r, hd - r]], { ...o, high: false }), paint(CERA), 0, 0, 0);
  // ふちの平らな面と、角の丸い内側
  k.add(cached(geoCache, 'bathhakoue', () => { const s = roundRect(W - 0.018, D - 0.018, 0.006), n = 88, hole = new THREE.Path(); for (let i = 0; i <= n; i++) { const t = -i / n * TAU, x = pw(Math.cos(t), 5) * 0.704, y = pw(Math.sin(t), 5) * 0.294 - 0.024; i ? hole.lineTo(x, y) : hole.moveTo(x, y); } s.holes.push(hole); return new THREE.ShapeGeometry(s, 24).rotateX(-Math.PI / 2); }), paint(CERA), 0, H, 0);
  k.add(pile('hakonaka', bowlRings(H, 0.7, 0.29, 0.1, 0.2, 0.024), { pf: 5, low: false }), paint(CERA), 0, 0, 0); pool(k, 'hako', [0.4, 0.66, -0.247, 0.295, 0.024, 0.02], k.c3, { pf: 5 });
  // 壁側のふちに、混合栓と小さなにぎり棒
  const z = -hd + 0.044, y = H; for (const s of [-1, 1]) k.cyl(0.017, 0.02, 0.045, 0.5 + s * 0.075, y, z, k.c2); k.rod([0.365, y + 0.055, z], [0.635, y + 0.055, z], 0.0215, k.c2); for (const s of [-1, 1]) { k.rod([0.5 + s * 0.137, y + 0.055, z], [0.5 + s * 0.176, y + 0.055, z], 0.0235, k.c2); k.rod([0.5 + s * 0.134, y + 0.055, z], [0.5 + s * 0.138, y + 0.055, z], 0.0205, GAP); }
  k.tube([[0.5, y + 0.05, z + 0.012], [0.5, y + 0.05, z + 0.07], [0.5, y + 0.043, z + 0.118], [0.5, y + 0.02, z + 0.128]], 0.0125, k.c2);
  k.tube([[-0.28, H - 0.004, 0.3435], [-0.27, H + 0.034, 0.3435], [-0.2, H + 0.04, 0.3435], [0, H + 0.04, 0.3435], [0.07, H + 0.034, 0.3435], [0.08, H - 0.004, 0.3435]], 0.0095, k.c2); for (const x of [-0.28, 0.08]) k.cyl(0.018, 0.02, 0.006, x, H, 0.3435, k.c2);
}
function ovalBath(k) { // 部屋のまん中にも置ける、卵のような浴槽
  const H = 0.58, L = 0.8, D = 0.37, z = 0.05, at = (y, l, d) => [y, l, z - d, z + d];
  k.add(pile('tamago', [at(0, 0.58, 0.245), at(0.006, 0.59, 0.253), at(0.05, 0.615, 0.27), at(0.18, 0.672, 0.303), at(0.32, 0.727, 0.333), at(0.46, 0.774, 0.357), at(H - 0.02, L - 0.003, D - 0.002), at(H - 0.007, L, D), at(H - 0.0015, L - 0.004, D - 0.004), at(H, L - 0.01, D - 0.01)], { pf: 2.5, high: false }), paint(k.c), 0, 0, 0);
  k.add(pile('tamagonaka', [at(H, L - 0.01, D - 0.01), at(H - 0.0015, L - 0.018, D - 0.018), at(H - 0.008, L - 0.024, D - 0.024), at(0.46, 0.735, 0.322), at(0.34, 0.687, 0.292), at(0.24, 0.63, 0.26), at(0.17, 0.555, 0.218), at(0.135, 0.46, 0.165), at(0.125, 0.33, 0.1)], { pf: 2.5, low: false }), paint(CERA), 0, 0, 0);
  pool(k, 'tamago', at(0.44, 0.7255, 0.3155), k.c3, { pf: 2.5 }); const t = k.sub(0.3, 0, -0.378); poleTap(t, k.c2, 0.86, 0.19);
}
function hinokiBath(k) { // 檜風呂。板を横に積んだ箱に、木の湯口と、ふたと、桶
  const c = k.c, W = 1.3, D = 0.8, H = 0.6, t = 0.04, n = 4, h = (H - 0.05) / n, dark = shade(c, REAL ? -0.12 : -0.1);
  for (const x of [-0.5, 0.5]) k.box(0.07, 0.05, D - 0.1, x, 0, 0, dark, 0.004); k.box(W - 0.03, 0.03, D - 0.03, 0, 0.05, 0, c, 0.003);
  for (let i = 0; i < n; i++) { const y = 0.05 + i * h, q = shade(c, (rnd(i + 3) - 0.5) * (REAL ? 0.09 : 0.05)); for (const s of [-1, 1]) { k.box(W, h - 0.0025, t, 0, y, s * (D - t) / 2, q, 0.003); k.box(t, h - 0.0025, D - t * 2 + 0.002, s * (W / 2 - t / 2 - 0.018), y, 0, shade(q, 0.02), 0.003); } }
  for (const s of [-1, 1]) { k.box(W + 0.03, 0.03, 0.074, 0, H - 0.002, s * (D / 2 - 0.03), c, 0.007); k.box(0.074, 0.0296, D - 0.12, s * (W / 2 - 0.036), H - 0.002, 0, c, 0.007); }
  const w = k.add(plainPlane(W - 0.11, D - t * 2), water(k.c3), 0, 0.5, 0); w.rotation.x = -Math.PI / 2; w.castShadow = false;
  // 金具の帯のかわりに、かどのだぼ
  for (const s of [-1, 1]) for (const q of [-1, 1]) for (let i = 0; i < n; i++) k.disc(0.006, 0.002, s * (W / 2 - 0.038), 0.05 + h * (i + 0.5), q * (D / 2 + 0.0005), dark);
  // 湯口。奥のふちから、お湯が流れる
  k.box(0.13, 0.1, 0.09, -0.32, H + 0.026, -D / 2 + 0.05, c, 0.005); for (const s of [-1, 1]) k.box(0.016, 0.05, 0.2, -0.32 + s * 0.049, H + 0.062, -D / 2 + 0.13, c, 0.003); k.box(0.1, 0.014, 0.2, -0.32, H + 0.056, -D / 2 + 0.13, c, 0.003);
  const f = k.add(sheet('bathyu', (u, v) => { const a = (1 - v), y = a < 0.45 ? H + 0.086 : H + 0.086 - ((a - 0.45) / 0.55) ** 1.7 * (H + 0.086 - 0.5), z = -D / 2 + 0.075 + (a < 0.45 ? a / 0.45 * 0.157 : 0.157 + ((a - 0.45) / 0.55) ** 0.8 * 0.05); return [-0.32 + (u - 0.5) * (0.08 - 0.022 * Math.max(0, a - 0.45)), y, z]; }, 6, 34, 0.1, 0.2), cached(matCache, 'bathfall' + hexOf(k.c3) + REAL, () => { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(hexOf(k.c3)).lerp(new THREE.Color('#ffffff'), 0.6), roughness: 0.08, transparent: true, opacity: 0.55, side: THREE.DoubleSide }); m.userData.env = 1.2; if (REAL) { m.envMapIntensity = 1.2 * envPower; realMats.push(m); } return m; }), 0, 0, 0); f.castShadow = false;
  // 右はしに渡したふたの上に、桶
  for (let i = 0; i < 3; i++) k.box(0.112, 0.018, D - 0.03, 0.575 - i * 0.115, H + 0.028, 0, shade(c, i % 2 ? 0.03 : 0), 0.004); oke(k, 0.462, H + 0.046, 0.1, c, k.c2);
}
// 桶。たがで締めた、うすい板の桶
function oke(k, x, y, z, c, band) {
  k.add(pile('oke', [[0, 0.098, -0.098, 0.098], [0.002, 0.1, -0.1, 0.1], [0.098, 0.112, -0.112, 0.112], [0.1, 0.11, -0.11, 0.11], [0.1, 0.101, -0.101, 0.101], [0.098, 0.1, -0.1, 0.1], [0.018, 0.09, -0.09, 0.09], [0.016, 0.088, -0.088, 0.088]], { pf: 2 }), paint(c), x, y, z);
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k.rod([x + Math.cos(a) * 0.1003, y + 0.003, z + Math.sin(a) * 0.1003], [x + Math.cos(a) * 0.112, y + 0.097, z + Math.sin(a) * 0.112], 0.0011, shade(c, REAL ? -0.3 : -0.15)).castShadow = false; }
  for (const [v, r] of [[0.022, 0.1035], [0.074, 0.1098]]) { const m = k.add(cached(geoCache, 'bathtaga' + r, () => new THREE.TorusGeometry(r, 0.0032, 8, 56)), paint(band), x, y + v, z); m.rotation.x = Math.PI / 2; m.scale.z = 1.9; }
}
const bath = k => (k.pose === 'oki' ? ovalBath : k.pose === 'hinoki' ? hinokiBath : boxBath)(k);

// ---------- 猫足のバスタブ ----------
// 背もたれのあるほう(左)のふちが、ゆるやかに高くなる
const RISE = 0.15, ZC = 0.055, slip = (x, y, z) => { const s = Math.max(0, (0.12 - x) / 0.92), u = Math.max(0, (y - 0.2) / 0.38); return [x - 0.035 * s * s * u, y + RISE * s ** 2.1 * u, z]; };
const cat = (y, l, d, dx = 0) => [y, l, ZC - d, ZC + d, ZC, dx];
function clawFoot(k, x, z, sx, sz, m) { // 玉をつかんだ、けものの足
  const a = Math.atan2(sx * 0.75, sz), g = k.sub(x, 0, z, 0, a); // +z が外
  g.ball(0.0285, 0, 0.0285, 0.03, m);
  g.add(cached(geoCache, 'bathashi', () => { // 上が広く、足首が細い、S字の脚
    const line = [[0.052, 0.03, 0.017, 0.016], [0.075, 0.012, 0.0155, 0.015], [0.105, 0.0, 0.019, 0.017], [0.14, 0.006, 0.029, 0.021], [0.175, 0.02, 0.042, 0.022], [0.205, 0.027, 0.054, 0.018], [0.235, 0.024, 0.058, 0.012], [0.262, 0.014, 0.05, 0.007]], c = new THREE.CatmullRomCurve3(line.map(p => V3(p[1], p[0], 0))), d = new THREE.CatmullRomCurve3(line.map(p => V3(p[2], p[3], 0)));
    const g = new THREE.CylinderGeometry(1, 1, 1, 26, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + 0.5, q = c.getPoint(t), w = d.getPoint(t), X = p.getX(i), Z = p.getZ(i); p.setXYZ(i, X * w.x, q.y, q.x + Z * w.y + (Z > 0 ? 0.006 * Math.max(0, 1 - Math.abs(X) * 3) * Math.sin(Math.PI * t) : 0)); } return smooth(g); }), paint(m), 0, 0, 0);
  for (let i = -1; i < 2; i++) g.tube([[i * 0.011, 0.074, 0.026], [i * 0.021, 0.066, 0.05], [i * 0.025, 0.044, 0.0615], [i * 0.022, 0.02, 0.059]], 0.0078, m); g.tube([[0, 0.07, 0.012], [0, 0.05, -0.0005], [0, 0.025, 0.003]], 0.0075, m);
  for (const s of [-1, 1]) g.tube([[s * 0.012, 0.15, 0.03], [s * 0.038, 0.178, 0.043], [s * 0.046, 0.21, 0.045], [s * 0.026, 0.222, 0.047], [s * 0.017, 0.203, 0.046]], 0.0048, m); // 渦巻き
}
// あわ。大小の丸いあわを、こんもり積む
const foam = () => cached(geoCache, 'bathawa', () => {
  const pos = [], nor = [], idx = [], add = (cx, cy, cz, r, w = 11, h = 7) => { const o = pos.length / 3; for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) { const p = j / h * Math.PI * 0.72, t = i / w * TAU, n = [Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)]; pos.push(cx + n[0] * r, cy + n[1] * r, cz + n[2] * r); nor.push(...n); } for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = o + j * (w + 1) + i; idx.push(q, q + 1, q + w + 1, q + 1, q + w + 2, q + w + 1); } };
  const hill = (X, Z) => 0.085 * Math.exp(-((X + 0.24) ** 2 / 0.05 + Z * Z / 0.03)) + 0.06 * Math.exp(-((X - 0.33) ** 2 / 0.03 + (Z - 0.07) ** 2 / 0.02));
  for (let i = 0; i < 430; i++) { const v = Math.sqrt((i + 0.5) / 430), t = i * 2.39996, big = i % 7 === 0, r = big ? 0.045 + rnd(i) * 0.016 : 0.02 + rnd(i) * 0.02, X = pw(Math.cos(t), 2.5) * (0.683 - r) * v, Z = pw(Math.sin(t), 2.5) * (0.27 - r) * v; add(X, 0.418 + hill(X, Z) * (1 - v ** 8) + (big ? -0.012 : rnd(i + 7) * 0.014), ZC + Z, r, big ? 11 : 8, big ? 7 : 5); }
  for (let i = 0; i < 90; i++) { const v = Math.sqrt(rnd(i + 900)), t = rnd(i + 1200) * TAU, r = 0.008 + rnd(i + 1500) * 0.008, X = Math.cos(t) * 0.6 * v, Z = Math.sin(t) * 0.22 * v; add(X, 0.452 + hill(X, Z) + rnd(i + 60) * 0.012, ZC + Z, r, 7, 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, i) => i % 3 === 1 ? [] : [v]), 2)); g.setIndex(idx); return g;
});
function clawTub(k) {
  const Y = 0.6, o = { pf: 2.5, warp: slip };
  k.add(pile('neko', [cat(0.165, 0.4, 0.12, 0.02), cat(0.172, 0.5, 0.18, 0.015), cat(0.195, 0.585, 0.228, 0.01), cat(0.25, 0.655, 0.27), cat(0.34, 0.7, 0.297), cat(0.45, 0.726, 0.313), cat(0.54, 0.742, 0.322), cat(0.572, 0.748, 0.326)], { ...o, high: false }), paint(k.c), 0, 0, 0);
  // 外へくるんと巻いた、白いふちと内側
  const roll = Array.from({ length: 11 }, (_, i) => { const a = -0.95 + i / 10 * (Math.PI + 0.75), R = 0.0215; return cat(Y - R + Math.sin(a) * R, 0.763 + Math.cos(a) * R, 0.341 + Math.cos(a) * R); });
  k.add(pile('nekonaka', [cat(0.57, 0.744, 0.322), cat(0.566, 0.758, 0.336), ...roll, cat(0.56, 0.7285, 0.3075), cat(0.45, 0.706, 0.292), cat(0.34, 0.677, 0.274), cat(0.26, 0.627, 0.244, 0.004), cat(0.215, 0.56, 0.206, 0.01), cat(0.192, 0.47, 0.158, 0.015), cat(0.185, 0.33, 0.09, 0.02)], { ...o, low: false }), paint(CERA), 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) clawFoot(k, sx * 0.475, ZC + sz * 0.193, sx, sz, k.c2);
  const t = k.sub(0.4, 0, -0.372); floorTap(t, k.c2, 0.79, 0.165);
  if (k.pose === 'kara') { drain(k, 0.34, 0.185, ZC); return; }
  pool(k, 'neko', cat(0.425, 0.699, 0.2865), k.c3, { pf: 2.5 });
  if (k.pose === 'awa') { const m = k.add(foam(), cached(matCache, 'bathfoam' + REAL, () => { const q = new THREE.MeshStandardMaterial({ color: '#fbfaf8', roughness: 0.75, emissive: '#ffffff', emissiveIntensity: REAL ? 0.16 : 0.08 }); q.userData.env = 1; if (REAL) { q.envMapIntensity = envPower; realMats.push(q); } return q; }), 0, 0, 0); m.castShadow = false; }
}

// ---------- シャワー ----------
const rainHead = (k, y, z, r, m) => { k.cyl(0.012, 0.016, 0.03, 0, y, z, m); k.cyl(r * 0.3, r, 0.012, 0, y - 0.008, z, m); k.cyl(r, r, 0.007, 0, y - 0.015, z, m); k.cyl(r - 0.007, r - 0.007, 0.003, 0, y - 0.0165, z, GAP); };
const thermo = (k, y, z, m) => { for (const s of [-1, 1]) { k.disc(0.031, 0.008, s * 0.075, y, 0.004, m); k.disc(0.0145, z, s * 0.075, y, z / 2, m); } k.rod([-0.135, y, z], [0.135, y, z], 0.0225, m); for (const s of [-1, 1]) { k.rod([s * 0.134, y, z], [s * 0.139, y, z], 0.021, GAP); k.rod([s * 0.138, y, z], [s * 0.182, y, z], 0.0245, m); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.rod([s * 0.148, y + Math.cos(a) * 0.0242, z + Math.sin(a) * 0.0242], [s * 0.179, y + Math.cos(a) * 0.0242, z + Math.sin(a) * 0.0242], 0.0014, m); } } k.disc(0.0045, 0.002, 0.157, y + 0.0, z + 0.0245, M('gloss', '#c0392b')); };
function shower(k) { // 原点は壁。上下のまん中
  const m = k.c, P = k.pose;
  if (P === 'antique') { // 十字のハンドルと、大きな花のような頭
    const y = -0.47, z = 0.062; for (const s of [-1, 1]) { k.disc(0.036, 0.007, s * 0.1, y, 0.0035, m); k.disc(0.026, 0.012, s * 0.1, y, 0.008, m); k.disc(0.0135, z, s * 0.1, y, z / 2, m); k.ball(0.022, s * 0.1, y, z, m); k.disc(0.0125, 0.03, s * 0.1, y, z + 0.026, m); cross(k, s * 0.1, y, z + 0.04, m, Math.PI / 2, 1.15); }
    k.rod([-0.1, y, z], [0.1, y, z], 0.0145, m); k.ball(0.024, 0, y, z, m); k.tube([[0, y, z], [0, y - 0.012, z + 0.05], [0, y - 0.02, z + 0.09], [0, y - 0.052, z + 0.105]], 0.0125, m); k.cyl(0.0155, 0.0155, 0.012, 0, y - 0.064, z + 0.105, m);
    k.rod([0, y, z], [0, 0.45, z], 0.0105, m); for (const v of [y + 0.05, 0.05, 0.44]) k.cyl(0.0165, 0.0165, 0.016, 0, v, z, m); k.disc(0.028, 0.007, 0, 0.3, 0.0035, m); k.rod([0, 0.3, 0], [0, 0.3, z], 0.0075, m); k.ball(0.0155, 0, 0.3, z, m);
    k.tube([[0, 0.45, z], [0, 0.55, z + 0.015], [0, 0.615, z + 0.09], [0, 0.615, z + 0.2], [0, 0.575, z + 0.265], [0, 0.53, z + 0.275]], 0.0105, m); k.ball(0.019, 0, 0.52, z + 0.275, m); k.lathe([[0.012, 0], [0.018, -0.012], [0.03, -0.022], [0.066, -0.034], [0.093, -0.045], [0.0965, -0.056], [0.092, -0.0575]], m, 0, 0.516, z + 0.275); k.cyl(0.0915, 0.0915, 0.003, 0, 0.4595, z + 0.275, CERA);
    k.rod([0.0, 0.0, z], [0.0, 0.0, z + 0.04], 0.008, m); const g = k.sub(0, -0.13, z + 0.052, 0.06); g.cyl(0.0125, 0.0105, 0.12, 0, 0, 0, CERA); g.cyl(0.0138, 0.0138, 0.014, 0, 0.112, 0, m); g.cyl(0.0125, 0.0125, 0.012, 0, -0.01, 0, m); g.tube([[0, 0.12, 0], [0, 0.155, 0.006], [0, 0.175, 0.03]], 0.0085, m); const h = g.sub(0, 0.178, 0.04, 1.2); h.cyl(0.035, 0.014, 0.024, 0, -0.01, 0, m); h.cyl(0.031, 0.031, 0.003, 0, 0.0125, 0, CERA);
    hose(k, [[0, -0.142, z + 0.05], [0.012, -0.23, z + 0.05], [0.075, -0.45, z + 0.02], [0.07, -0.6, z], [0.03, -0.62, z], [0.008, -0.55, z], [0, y - 0.012, z]], m); return;
  }
  const rain = P === 'rain', y = -0.42, z = 0.058; thermo(k, y, z, m);
  if (rain) { // 上から降るシャワーと、手に持つシャワー
    k.rod([0, y, z], [0, 0.605, z], 0.0105, m); k.ball(0.0105, 0, 0.605, z, m); k.rod([0, 0.605, z], [0, 0.605, 0.335], 0.0105, m); k.ball(0.0105, 0, 0.605, 0.335, m); k.cyl(0.0085, 0.0085, 0.05, 0, 0.555, 0.335, m); rainHead(k, 0.545, 0.335, 0.125, m); k.disc(0.026, 0.007, 0, 0.45, 0.0035, m); k.rod([0, 0.45, 0], [0, 0.45, z], 0.0085, m); k.cyl(0.0155, 0.0155, 0.026, 0, 0.437, z, m);
    k.rod([0, 0.03, z], [0, 0.03, z + 0.04], 0.012, m); k.cyl(0.015, 0.015, 0.03, 0, 0.014, z + 0.045, m); const g = k.sub(0, -0.075, z + 0.043, 0.12); handset(g, m);
    hose(k, [[0, -0.075, z + 0.043], [-0.006, -0.17, z + 0.038], [-0.075, -0.4, z + 0.045], [-0.085, -0.57, z + 0.02], [-0.045, -0.62, z], [-0.01, -0.56, z], [0, y - 0.022, z]], m);
  } else { // 棒にそって高さを変えられるシャワー
    const x = 0; for (const v of [-0.14, 0.5]) { k.disc(0.021, 0.007, x, v, 0.0035, m); k.disc(0.0095, z - 0.008, x, v, (z - 0.008) / 2, m); k.cyl(0.0145, 0.0145, 0.04, x, v - 0.02, z - 0.008, m); } k.rod([x, -0.16, z - 0.008], [x, 0.525, z - 0.008], 0.0105, m);
    k.rod([x - 0.032, 0.36, z - 0.008], [x + 0.022, 0.36, z - 0.008], 0.017, m); k.rod([x, 0.36, z], [x, 0.366, z + 0.045], 0.0135, m); k.cyl(0.0165, 0.0145, 0.034, x, 0.352, z + 0.05, m); const g = k.sub(x, 0.262, z + 0.035, 0.2); handset(g, m);
    k.box(0.2, 0.01, 0.1, 0.0, -0.2, 0.055, GLASS_TRAY(), 0.004); k.box(0.2, 0.024, 0.004, 0, -0.192, 0.104, m, 0.0015); k.disc(0.008, 0.03, 0, -0.195, 0.015, m);
    bottle(k, -0.05, -0.19, 0.054, M('matte', '#ece6da'), 0.115); bottle(k, 0.03, -0.19, 0.054, M('matte', '#8fa39a'), 0.115);
    hose(k, [[x, 0.262, z + 0.035], [-0.012, 0.16, z + 0.03], [-0.13, -0.1, z + 0.035], [-0.165, -0.36, z + 0.05], [-0.12, -0.56, z + 0.035], [-0.04, -0.58, z + 0.01], [0, -0.5, z], [0, y - 0.022, z]], m);
  }
}
const GLASS_TRAY = () => REAL ? M('gloss', '#dfe8e6') : '#dfeaec';
// ポンプの付いたボトル
const bottle = (k, x, y, z, c, h = 0.15) => { k.cyl(0.028, 0.028, h, x, y, z, c); k.cyl(0.0265, 0.028, 0.004, x, y + h, z, c); k.cyl(0.0125, 0.0125, 0.014, x, y + h + 0.003, z, CERA); k.cyl(0.0035, 0.0035, 0.018, x, y + h + 0.016, z, CERA); k.box(0.016, 0.009, 0.038, x, y + h + 0.032, z + 0.009, CERA, 0.004); k.box(0.03, h * 0.42, 0.002, x, y + h * 0.27, z + 0.0275, M('matte', '#fbf8f1'), 0.0005); };

// ---------- シャワーブース ----------
const BW = 0.9, BH = 2.05;
function booth(k) {
  const m = k.c2, e = BW / 2, open = k.pose === 'kaaten', T = 0.075, top = BH - 0.03;
  k.add(pile('bon', [[0, e - 0.004, -e + 0.004, e - 0.004], [0.004, e, -e, e], [T - 0.008, e, -e, e], [T - 0.002, e - 0.003, -e + 0.003, e - 0.003], [T, e - 0.01, -e + 0.01, e - 0.01], [T, e - 0.05, -e + 0.05, e - 0.05], [T - 0.005, e - 0.056, -e + 0.056, e - 0.056], [T - 0.028, e - 0.075, -e + 0.075, e - 0.075], [T - 0.032, e - 0.09, -e + 0.09, e - 0.09]], { pf: 24 }), paint(CERA), 0, 0, 0); drain(k, 0, T - 0.032, 0);
  k.box(BW - 0.012, top - T, 0.022, 0, T, -e + 0.017, k.c, 0.002); // 奥の壁
  const F = 0.022; for (const s of [-1, 1]) k.box(F, top - T, F, s * (e - 0.017), T, -e + 0.036, m, 0.002);
  const s = k.sub(0, 1.27, -e + 0.028); s.c = m; s.pose = 'rain'; shower(s);
  k.box(0.13, 0.012, 0.1, -0.32, 1.03, -e + 0.08, m, 0.002); k.box(0.13, 0.026, 0.004, -0.32, 1.036, -e + 0.129, m, 0.001); bottle(k, -0.352, 1.042, -e + 0.078, M('matte', '#ece6da')); bottle(k, -0.288, 1.042, -e + 0.078, M('matte', '#8fa39a'), 0.13);
  if (open) { // 天井ぎわのレールと、カーテン
    const y = BH - 0.05, q = e - 0.025; k.tube([[-q, y, -e + 0.03], [-q, y, 0], [-q, y, q - 0.1], [-q + 0.03, y, q - 0.03], [-q + 0.1, y, q], [0, y, q], [q - 0.1, y, q], [q - 0.03, y, q - 0.03], [q, y, q - 0.1], [q, y, 0], [q, y, -e + 0.03]], 0.0105, m); for (const s of [-1, 1]) k.disc(0.026, 0.008, s * q, y, -e + 0.032, m);
    // レールにそった場所。d は、左の奥からの長さ
    const A = 2 * q - 0.03, at = d => { const R = 0.09, a = A - R - 0.035, arc = R * Math.PI / 2, w = 2 * (q - R); if (d < a) return [-q, -e + 0.035 + d, -1, 0]; d -= a; if (d < arc) { const t = d / R; return [-q + R - Math.cos(t) * R, q - R + Math.sin(t) * R, -Math.cos(t), Math.sin(t)]; } d -= arc; if (d < w) return [-q + R + d, q, 0, 1]; d -= w; if (d < arc) { const t = d / R; return [q - R + Math.sin(t) * R, q - R + Math.cos(t) * R, Math.sin(t), Math.cos(t)]; } d -= arc; return [q, q - R - d, 1, 0]; };
    const cloth = (key, d0, d1, n) => { const c = k.add(sheet('bathcurtain' + key, (u, v) => { const g = 1 - v, w = (0.017 + 0.011 * g) * Math.sin(u * n * TAU + Math.sin(u * 9) * 0.6) + 0.004 * Math.sin(u * 40 + g * 5), [x, z, nx, nz] = at(d0 + (d1 - d0) * u); return [x + nx * w, y - 0.028 - g * (y - 0.115), z + nz * w]; }, n * 14, 26, (d1 - d0) * 1.5, 1.85), bothSides(k.c3), 0, 0, 0); for (let i = 0; i <= n; i++) { const [x, z] = at(d0 + (d1 - d0) * Math.min(0.99, (i + 0.25) / n)); const r = k.add(cached(geoCache, 'bathwa', () => new THREE.TorusGeometry(0.0155, 0.0022, 6, 20)), paint(m), x, y - 0.0085, z); r.rotation.y = Math.abs(at(d0 + (d1 - d0) * Math.min(0.99, (i + 0.25) / n))[3]) > 0.7 ? Math.PI / 2 : 0; } return c; };
    cloth('L', 0.015, 1.16, 13); cloth('R', 2.0, 2.39, 8); return;
  }
  const g = (w, h, x, y, z, ry) => { const q = k.add(plainPlane(w, h), REAL ? GLASS : glassToy(), x, y + h / 2, z); q.rotation.y = ry; q.castShadow = false; };
  for (const s of [-1, 1]) { k.box(F, top - T, F, s * (e - 0.012), T, e - 0.012, m, 0.002); for (const y of [T, top - F]) k.box(F * 0.8, F, BW - 0.06, s * (e - 0.012), y, 0.005, m, 0.002); g(BW - 0.05, top - T - F, s * (e - 0.012), T + F / 2, 0.01, Math.PI / 2); }
  for (const y of [T, top - F]) k.box(BW - 0.04, F, F * 0.8, 0, y, e - 0.012, m, 0.002); k.box(BW - 0.03, F, F, 0, top - F, -e + 0.036, m, 0.002);
  g(BW - 0.05, top - T - F, 0, T + F / 2, e - 0.012, 0); k.box(0.014, top - T - F * 2, 0.016, -0.17, T + F, e - 0.012, m, 0.002); // 左は動かないガラス、右が戸
  for (const y of [0.35, 1.75]) k.box(0.04, 0.07, 0.03, e - 0.035, y, e - 0.012, m, 0.004); for (const z of [0.014, -0.038]) { k.tube([[-0.115, 0.94, e + z - (z > 0 ? 0.026 : -0.012)], [-0.115, 0.945, e + z], [-0.115, 1.05, e + z], [-0.115, 1.155, e + z], [-0.115, 1.16, e + z - (z > 0 ? 0.026 : -0.012)]], 0.0085, m); }
}

// ---------- トイレ ----------
// 便器の輪切り。y, 横の半分, 奥, 手前
const T0 = 0.05, tr = (y, hw, a, b, c = T0) => [y, hw, a, b, c], EGG = { pf: 2.15, pb: 3.4 };
const bowlIn = Y => [tr(Y, 0.138, -0.135, 0.283), tr(Y - 0.004, 0.13, -0.127, 0.275), tr(Y - 0.03, 0.127, -0.124, 0.27), tr(Y - 0.09, 0.115, -0.11, 0.24), tr(Y - 0.15, 0.09, -0.08, 0.18, 0.04), tr(Y - 0.19, 0.066, -0.045, 0.12, 0.03), tr(Y - 0.215, 0.05, -0.025, 0.09, 0.03), tr(Y - 0.225, 0.02, 0.01, 0.05, 0.03)];
const sump = (k, Y) => { const m = k.add(pile('tamari', [tr(0, 0.072, -0.054, 0.137, 0.03)], { ...EGG, low: false }), water(REAL ? M('gloss', '#c9dfe2') : '#bfe0e8'), 0, Y - 0.18, 0); m.castShadow = false; };
// 便座。穴のあいた輪
const seat = (k, y, col, t = 0.018) => k.add(pile('benza' + t, [tr(0, 0.176, -0.158, 0.318), tr(0.003, 0.18, -0.162, 0.322), tr(t * 0.6, 0.18, -0.162, 0.322), tr(t * 0.9, 0.174, -0.156, 0.316), tr(t, 0.163, -0.145, 0.305), tr(t, 0.128, -0.1, 0.262), tr(t * 0.85, 0.117, -0.09, 0.25), tr(t * 0.4, 0.112, -0.085, 0.245), tr(0, 0.114, -0.087, 0.247), tr(0, 0.176, -0.158, 0.318)], { ...EGG, low: false, high: false }), paint(col), 0, y, 0);
// ふた。蝶番は奥(z = -0.158)。a: 開いた角度
const lid = (k, y, col, a = 0, t = 0.022) => { const g = k.sub(0, y, -0.158, -a); g.add(pile('futa' + t, [tr(0, 0.174, -0.156, 0.316), tr(0.002, 0.181, -0.163, 0.323), tr(t * 0.5, 0.182, -0.164, 0.324), tr(t * 0.8, 0.176, -0.158, 0.318), tr(t * 0.95, 0.15, -0.13, 0.285), tr(t, 0.09, -0.07, 0.2)], EGG), paint(col), 0, 0, 0.158); return g; };
function toilet(k) {
  if (k.pose === 'retro') return highTank(k); if (k.pose === 'nashi') return tankless(k);
  const Y = 0.4, open = k.pose === 'ake';
  // 便器。後ろはタンクの下までつながる
  k.add(pile('benki', [tr(0, 0.118, -0.33, 0.2, -0.02), tr(0.004, 0.122, -0.334, 0.204, -0.02), tr(0.05, 0.118, -0.334, 0.196, -0.02), tr(0.13, 0.112, -0.334, 0.2, -0.01), tr(0.2, 0.122, -0.334, 0.228, 0.01), tr(0.27, 0.146, -0.334, 0.268, 0.03), tr(0.33, 0.168, -0.334, 0.298), tr(0.37, 0.177, -0.334, 0.311), tr(Y - 0.012, 0.18, -0.334, 0.315), tr(Y - 0.003, 0.178, -0.332, 0.313), tr(Y, 0.172, -0.327, 0.307), ...bowlIn(Y)], { pf: 2.15, pb: 5 }), paint(k.c), 0, 0, 0);
  if (open) sump(k, Y);
  // 便座の台(温水の出る箱)と、横の操作板
  const S = k.c2; k.box(0.38, 0.055, 0.105, 0, Y + 0.001, -0.196, S, 0.018); k.box(0.075, 0.034, 0.23, 0.222, Y + 0.012, -0.12, S, 0.012); k.box(0.052, 0.002, 0.15, 0.222, Y + 0.0455, -0.1, M('matte', '#dfe3e4'), 0.0008);
  [['#d9786a', -0.155], ['#6fa3bd', -0.12], ['#6fa3bd', -0.085], ['#8d9396', -0.05]].forEach(([c, z]) => k.box(0.032, 0.004, 0.022, 0.222, Y + 0.0465, z, M('matte', c), 0.0015));
  seat(k, Y + 0.004, S); lid(k, Y + (open ? 0.037 : 0.0235), S, open ? 1.56 : 0);
  // タンク。上は手を洗える受け皿
  const w = 0.2, a = -0.355, b = -0.185, t0 = Y - 0.004, t1 = 0.8; k.add(pile('tank', [[t0, w - 0.022, a + 0.01, b - 0.012], [t0 + 0.006, w - 0.016, a + 0.005, b - 0.006], [t0 + 0.2, w - 0.004, a, b], [t1 - 0.002, w, a, b]], { pf: 7 }), paint(k.c), 0, 0, 0);
  k.add(pile('tankfuta', [[t1, w - 0.002, a + 0.002, b - 0.002], [t1 + 0.003, w + 0.005, a - 0.004, b + 0.006], [t1 + 0.024, w + 0.005, a - 0.004, b + 0.006], [t1 + 0.031, w, a + 0.001, b + 0.001], [t1 + 0.033, w - 0.008, a + 0.009, b - 0.007], [t1 + 0.032, w - 0.022, a + 0.022, b - 0.02], [t1 + 0.022, w - 0.036, a + 0.034, b - 0.03], [t1 + 0.012, w - 0.07, a + 0.055, b - 0.05]], { pf: 6 }), paint(k.c), 0, 0, 0);
  const z = a + 0.035; k.cyl(0.015, 0.018, 0.008, 0, t1 + 0.024, z, CHROME); k.tube([[0, t1 + 0.028, z], [0, t1 + 0.1, z], [0, t1 + 0.133, z + 0.022], [0, t1 + 0.128, z + 0.056], [0, t1 + 0.108, z + 0.064]], 0.0078, CHROME); k.cyl(0.011, 0.011, 0.002, 0, t1 + 0.0125, (a + b) / 2, CHROME);
  k.rod([w - 0.004, t1 - 0.08, b - 0.05], [w + 0.018, t1 - 0.08, b - 0.05], 0.0135, CHROME); k.rod([w + 0.016, t1 - 0.08, b - 0.05], [w + 0.018, t1 - 0.09, b + 0.012], 0.0058, CHROME); k.ball(0.0085, w + 0.018, t1 - 0.09, b + 0.012, CHROME);
  k.rod([-0.17, 0.2, a + 0.02], [-0.17, t0 + 0.01, a + 0.02], 0.006, CHROME); k.rod([-0.17, 0.2, a + 0.02], [-0.17, 0.2, a - 0.002], 0.009, CHROME); k.disc(0.022, 0.006, -0.17, 0.2, a, CHROME); k.rod([-0.17, 0.2, a + 0.02], [-0.17, 0.2, a + 0.045], 0.008, CHROME);
}
function tankless(k) { // すそまで、なめらかな1つの形
  const Y = 0.39; k.add(pile('suso', [tr(0, 0.142, -0.33, 0.24, -0.03), tr(0.004, 0.146, -0.334, 0.244, -0.03), tr(0.12, 0.152, -0.336, 0.262, -0.01), tr(0.24, 0.166, -0.337, 0.29, 0.02), tr(0.33, 0.178, -0.338, 0.311), tr(Y - 0.014, 0.183, -0.338, 0.32), tr(Y - 0.004, 0.182, -0.337, 0.319), tr(Y, 0.176, -0.331, 0.313), ...bowlIn(Y)], { pf: 2.15, pb: 7 }), paint(k.c), 0, 0, 0);
  k.add(pile('ushiro', [[Y - 0.004, 0.182, -0.338, -0.15], [Y + 0.05, 0.183, -0.338, -0.146], [Y + 0.092, 0.181, -0.336, -0.156], [Y + 0.108, 0.172, -0.326, -0.172], [Y + 0.112, 0.155, -0.31, -0.188]], { pf: 8 }), paint(k.c2), 0, 0, 0);
  k.add(pile('suki', [tr(Y - 0.001, 0.174, -0.15, 0.311), tr(Y + 0.007, 0.174, -0.15, 0.311)], EGG), paint(GAP), 0, 0, 0); const s = k.sub(0, 0, 0.004); s.g.scale.set(1.01, 1, 1); seat(s, Y + 0.005, k.c2, 0.014); lid(s, Y + 0.021, k.c2, 0, 0.026); k.box(0.05, 0.002, 0.012, 0, Y + 0.1115, -0.25, CHROME, 0.0008); k.ball(0.003, 0.13, Y + 0.103, -0.172, M('gloss', '#7fd1a0'));
}
function highTank(k) { // 高い所のタンクから、くさりを引いて流す
  const Y = 0.4, m = k.c3, a = -0.36; k.add(pile('mukashi', [tr(0, 0.128, -0.24, 0.19, -0.02), tr(0.012, 0.13, -0.242, 0.192, -0.02), tr(0.03, 0.127, -0.239, 0.189, -0.02), tr(0.038, 0.112, -0.222, 0.172, -0.02), tr(0.06, 0.1, -0.21, 0.155, -0.02), tr(0.14, 0.092, -0.2, 0.15, -0.01), tr(0.2, 0.108, -0.21, 0.19, 0.01), tr(0.27, 0.14, -0.22, 0.25, 0.03), tr(0.33, 0.164, -0.226, 0.292), tr(0.36, 0.172, -0.23, 0.305), tr(0.368, 0.181, -0.235, 0.315), tr(Y - 0.012, 0.183, -0.237, 0.317), tr(Y - 0.003, 0.18, -0.234, 0.314), tr(Y, 0.173, -0.228, 0.308), ...bowlIn(Y)], { pf: 2.15, pb: 3.2 }), paint(k.c), 0, 0, 0);
  sump(k, Y); for (const s of [-1, 1]) { k.cyl(0.013, 0.013, 0.02, s * 0.075, Y, -0.185, m); } k.rod([-0.1, Y + 0.022, -0.176], [0.1, Y + 0.022, -0.176], 0.0075, m); seat(k, Y + 0.008, k.c2, 0.02); lid(k, Y + 0.036, k.c2, 1.72, 0.018);
  // 水の通る管
  k.cyl(0.028, 0.028, 0.035, 0, 0.315, -0.262, m); k.tube([[0, 0.33, -0.21], [0, 0.332, -0.262], [0, 0.35, -0.3], [0, 0.42, -0.315]], 0.0165, m); k.rod([0, 0.415, -0.315], [0, 1.72, -0.315], 0.0155, m); for (const y of [0.5, 1.1, 1.66]) k.cyl(0.021, 0.021, 0.018, 0, y, -0.315, m); for (const y of [0.8, 1.4]) { k.rod([0, y, -0.315], [0, y, a], 0.006, m); k.cyl(0.0195, 0.0195, 0.014, 0, y - 0.007, -0.315, m); k.disc(0.02, 0.005, 0, y, a + 0.003, m); }
  // 木の箱のタンク
  const b = 1.72, w = 0.46, d = 0.19, z = a + d / 2 + 0.004; k.box(w - 0.02, 0.27, d - 0.012, 0, b, z, k.c2, 0.006); k.box(w + 0.005, 0.018, d + 0.008, 0, b - 0.006, z + 0.002, k.c2, 0.006); k.box(w + 0.03, 0.022, d + 0.02, 0, b + 0.262, z + 0.006, k.c2, 0.008); k.box(w - 0.07, 0.19, 0.006, 0, b + 0.04, a + d + 0.0005, shade(k.c2, REAL ? 0.06 : 0.05), 0.0025);
  for (const s of [-1, 1]) { const x = s * 0.17; k.tube([[x, b - 0.18, a + 0.008], [x, b - 0.165, a + 0.05], [x, b - 0.1, a + 0.085], [x, b - 0.05, a + 0.13], [x, b - 0.012, a + 0.175]], 0.0068, m); k.box(0.016, 0.21, 0.008, x, b - 0.2, a + 0.005, m, 0.002); k.box(0.016, 0.008, 0.185, x, b - 0.014, z, m, 0.002); k.tube([[x, b - 0.075, a + 0.01], [x, b - 0.06, a + 0.04], [x, b - 0.03, a + 0.05], [x, b - 0.018, a + 0.03]], 0.0045, m); }
  // くさりと、陶器の引き手
  const X = w / 2 + 0.05, Z = z + 0.02; k.rod([w / 2 - 0.02, b + 0.225, Z], [X + 0.004, b + 0.225, Z], 0.006, m); k.ball(0.0085, X + 0.004, b + 0.225, Z, m); const n = 42, y1 = b + 0.22, y0 = 1.03; for (let i = 0; i < n; i++) { const c = k.add(cached(geoCache, 'bathkusari', () => { const g = new THREE.TorusGeometry(0.0062, 0.0015, 5, 12); g.scale(0.7, 1.7, 1); return g; }), paint(m), X, y1 - (i + 0.5) * (y1 - y0) / n, Z); c.rotation.y = i % 2 ? Math.PI / 2 : 0; } k.lathe([[0.003, 0.09], [0.008, 0.084], [0.0085, 0.07], [0.0125, 0.05], [0.016, 0.026], [0.012, 0.006], [0.001, 0]], CERA, X, y0 - 0.092, Z);
}

const like = (t, o) => ({ ...CATALOG[t], ...o, pal: [o.rc || CATALOG[t].rc, ...((o.m || CATALOG[t].m) === 'wood' ? WOOD : FABRIC)] }), base = { group: 'store', tab: 'bath' }; // group は、壁ぎわから置くためと、横にタオル掛けを付けるため
joinCatalog({
  yfuro: { ...base, tinted: true, mixed: true, name: 'お風呂', w: 1.6, d: 0.75, h: 0.62, m: 'gloss', rc: '#e4ded3', two: ['前の板', '蛇口', CHROME, METALS], three: ['お湯', OYU, WATERS], forms: { hako: ['壁ぎわ'], oki: ['置き型'], hinoki: ['檜風呂'] }, build: bath },
  yneko: { ...base, mixed: true, name: '猫足のバスタブ', w: 1.65, d: 0.85, h: 0.95, m: 'gloss', rc: '#f3efe6', two: ['外側', '足と蛇口', BRASS, METALS], three: ['お湯', OYU, WATERS], forms: { oyu: ['お湯'], awa: ['泡風呂'], kara: ['お湯なし'] }, build: clawTub },
  yshaw: { group: 'wall', tab: 'bath', tinted: true, mixed: true, name: 'シャワー', wall: true, w: 0.4, h: 1.25, d: 0.18, y: 1.375, m: 'metal', rc: '#dfe2e5', forms: { bar: ['ハンドシャワー'], rain: ['レインシャワー'], antique: ['アンティーク'] }, build: shower },
  ybooth: { ...base, mixed: true, name: 'シャワーブース', w: BW, d: BW, h: BH, hit: true, m: 'gloss', rc: '#eceae4', two: ['奥の壁', '金具', M('matte', '#1f1f21'), METALS], forms: { garasu: ['ガラス戸'], kaaten: ['カーテン'] }, build: booth },
  ytoile: { ...base, mixed: true, name: 'トイレ', w: 0.5, d: 0.75, h: 0.95, m: 'gloss', rc: '#f6f5f1', two: ['便器とタンク', '便座とふた', M('gloss', '#f1efe9'), WOOD], forms: { tank: ['ふつう'], ake: ['ふたを開ける'], nashi: ['タンクなし'], retro: ['レトロ'] }, build: toilet },
}, 'modern');
FORMS.yfuro = { hako: CATALOG.yfuro, oki: like('yfuro', { h: 0.88, d: 0.85, rc: '#f6f5f1', two: ['外側', '蛇口', M('matte', '#1f1f21'), METALS] }), hinoki: like('yfuro', { w: 1.35, d: 0.85, h: 0.75, m: 'wood', rc: '#d9b27c', two: ['木', '桶のたが', M('metal', '#b9793f'), METALS], three: ['お湯', M('gloss', '#b7d9cf'), WATERS] }) };
FORMS.yneko = { oyu: CATALOG.yneko, awa: CATALOG.yneko, kara: like('yneko', { three: undefined }) };
FORMS.yshaw = { bar: CATALOG.yshaw, rain: like('yshaw', { d: 0.47 }), antique: like('yshaw', { d: 0.45, rc: '#c9a262' }) };
FORMS.ybooth = { garasu: CATALOG.ybooth, kaaten: like('ybooth', { two: ['奥の壁', '金具', CHROME, METALS], three: ['カーテン', M('fabric', '#dfe5df'), FABRIC] }) };
FORMS.ytoile = { tank: CATALOG.ytoile, ake: CATALOG.ytoile, nashi: like('ytoile', { d: 0.7, w: 0.4, h: 0.51, two: ['便器', 'ふたと後ろ', M('gloss', '#f6f5f1'), WOOD] }), retro: like('ytoile', { w: 0.6, h: 2.02, two: ['便器', '便座とタンク', M('wood', '#7a4a2e'), WOOD], three: ['金具', BRASS, METALS] }) };
return { pile, cross }; // 洗面台(senmen.js)でも使う
})();
