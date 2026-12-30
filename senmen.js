// 洗面台と大きな鏡。bath.js の次に読む。約束ごとは modern.js と同じ
// 鏡の面は、前からある鏡と同じ glassPaint()(romance.js)。部屋は映さない(写真に影響するので。日向さんの決定 2026-12-30)
const Furo = (() => {
const TAU = Math.PI * 2, CERA = M('gloss', '#f6f5f1'), CHROME = M('metal', '#dfe2e5'), GAP = M('matte', '#2a2826'), KURO2 = M('matte', '#1f1f21'), METALS = ['#c9ced6', '#e0b45a', '#3f3a45', '#c08a6a'];
const { pile, cross } = BathKit;
// 厚みのある天板。まん中に、角の丸い穴。穴: 横の半分、奥行きの半分、z、角ばり方
const pw = (v, p) => Math.sign(v) * Math.abs(v) ** (2 / p);
const slab = (k, key, w, d, t, y, z, hole, col) => k.add(cached(geoCache, 'senban' + key, () => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2, -d / 2); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2); s.closePath();
  if (hole) { const [a, b, cz, p] = hole, h = new THREE.Path(); for (let i = 0; i <= 88; i++) { const t = -i / 88 * TAU, X = pw(Math.cos(t), p) * a, Y = -(pw(Math.sin(t), p) * b + cz - z); i ? h.lineTo(X, Y) : h.moveTo(X, Y); } s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); return g; }), paint(col), 0, y, z);
// 埋めこみの洗面ボウルの内側。a, b: 口の半分、z: まん中、dep: 深さ
const well = (k, key, a, b, z, y, dep, p, col = CERA) => { const at = (dy, s, e = 0) => [y - dy, a * s - e, z - b * s + e, z + b * s - e, z];
  k.add(pile('senwell' + key, [at(0, 1, -0.0005), at(0.004, 1, 0.003), at(dep * 0.35, 0.965), at(dep * 0.65, 0.91), at(dep * 0.85, 0.82), at(dep * 0.96, 0.68), at(dep, 0.45)], { pf: p, low: false }), paint(col), 0, 0, 0);
  k.cyl(0.02, 0.02, 0.003, 0, y - dep, z, CHROME).castShadow = false; k.cyl(0.013, 0.014, 0.004, 0, y - dep + 0.0015, z, CHROME).castShadow = false; };
// 台の上に置くボウル。R: 横の半分、D: 奥行きの半分、h: 高さ
const vessel = (k, key, R, D, h, z, y, col, p = 2) => { const at = (Y, s, e = 0) => [Y, R * s - e, z - D * s + e, z + D * s - e, z], t = 0.011;
  k.add(pile('senbowl' + key, [at(0, 0.5), at(0.003, 0.54), at(h * 0.18, 0.7), at(h * 0.45, 0.86), at(h * 0.75, 0.96), at(h - 0.004, 1), at(h - 0.001, 1, 0.002), at(h, 1, 0.005), at(h - 0.001, 1, t - 0.002), at(h - 0.004, 1, t), at(h * 0.75, 0.96, t), at(h * 0.45, 0.86, t), at(h * 0.24, 0.7, t), at(h * 0.14, 0.5, t), at(h * 0.12, 0.25)], { pf: p }), paint(col), 0, y, 0);
  k.cyl(0.02, 0.02, 0.004, 0, y + h * 0.12, z, CHROME).castShadow = false; };
// 上のあいた箱。ボウルが中に入る
const crate = (k, w, h, d, y, z, col, r = 0.0005, t = 0.018) => { for (const s of [-1, 1]) { k.box(t, h, d, s * (w - t) / 2, y, z, col, r); k.box(w - t * 2, h, t, 0, y, z + s * (d - t) / 2, col, r); } k.box(w - t * 2, t, d - t * 2, 0, y, z, col, r); };
// ---------- 蛇口 ----------
const lever = (k, x, y, z, m, h = 0.13, reach = 0.13) => { k.cyl(0.023, 0.025, 0.006, x, y, z, m); k.cyl(0.0185, 0.0195, h, x, y, z, m); k.cyl(0.0188, 0.0188, 0.026, x, y + h + 0.002, z, m); k.rod([x, y + h - 0.03, z], [x, y + h - 0.022, z + reach], 0.0115, m); k.cyl(0.009, 0.009, 0.012, x, y + h - 0.042, z + reach - 0.01, m); k.box(0.013, 0.007, 0.07, x, y + h + 0.026, z + 0.02, m, 0.003); };
const goose = (k, x, y, z, m, h = 0.24, reach = 0.13) => { k.cyl(0.022, 0.025, 0.01, x, y, z, m); k.tube([[x, y, z], [x, y + h * 0.62, z], [x, y + h * 0.9, z + reach * 0.16], [x, y + h, z + reach * 0.5], [x, y + h * 0.9, z + reach * 0.86], [x, y + h * 0.7, z + reach]], 0.0105, m); k.cyl(0.013, 0.013, 0.014, x, y + h * 0.7 - 0.012, z + reach, m); };
const wallTap = (k, y, z, m, reach = 0.17) => { for (const x of [0, 0.105]) k.disc(0.027, 0.007, x, y, z + 0.0035, m); k.rod([0, y, z], [0, y, z + reach], 0.0112, m); k.ball(0.0112, 0, y, z + reach, m); k.cyl(0.0112, 0.0112, 0.03, 0, y - 0.03, z + reach, m); k.rod([0.105, y, z], [0.105, y, z + 0.045], 0.017, m); k.rod([0.105, y, z + 0.037], [0.105, y + 0.058, z + 0.04], 0.0045, m); };
const twoCross = (k, y, z, m, s = 0.1) => { goose(k, 0, y, z, m, 0.2, 0.12); k.lathe([[0.03, 0], [0.028, 0.008], [0.019, 0.016], [0.0155, 0.03]], m, 0, y, z); for (const q of [-1, 1]) { k.lathe([[0.027, 0], [0.025, 0.008], [0.016, 0.018], [0.013, 0.04], [0.011, 0.046]], m, q * s, y, z); cross(k, q * s, y + 0.046, z, m); } };
const trapPipe = (k, y, z, m, back) => { k.tube([[0, y, z], [0, y - 0.1, z], [0, y - 0.17, z - 0.012], [0, y - 0.185, z - 0.045], [0, y - 0.16, z - 0.075], [0, y - 0.13, z - 0.09], [0, y - 0.125, back]], 0.0155, m); k.cyl(0.021, 0.021, 0.02, 0, y - 0.075, z, m); k.disc(0.031, 0.006, 0, y - 0.125, back + 0.003, m); };
const towel = (k, x, y, z, w, d, n, cols) => { for (let i = 0; i < n; i++) k.puff(w - (i % 2) * 0.006, 0.042, d, x, y + i * 0.039, z, cols[i % cols.length], { r: 0.018, dep: 0, soft: 0.003 }); };
const hangTowel = (k, x, y, z, w, l, col, m) => { k.add(sheet('sentowel' + w + l, (u, v) => { const s = (1 - v) * (l * 1.7), a = l, X = (u - 0.5) * w, wave = 0.0025 * Math.sin(u * 13) * Math.min(1, Math.abs(s - a) * 6); return s < a - 0.02 ? [X, -(a - s), 0.013 + wave] : s > a + 0.02 ? [X, -(s - a), -0.013 + wave] : [X, Math.cos((s - a) / 0.02 * Math.PI / 2) * 0.013, -(s - a) / 0.02 * 0.013]; }, 20, 44, w, l * 1.7), bothSides(col), x, y, z); };
const basket = (k, x, y, z, w, h, d, c) => { for (let i = 0; i < 6; i++) k.box(w - (5 - i) * 0.003, h / 6 - 0.0015, d - (5 - i) * 0.003, x, y + i * h / 6, z, shade(c, i % 2 ? -0.05 : 0.02), 0.006); k.box(w - 0.024, 0.002, d - 0.024, x, y + h - 0.0012, z, GAP, 0.004); k.box(w + 0.006, 0.012, 0.01, x, y + h - 0.006, z + d / 2 - 0.003, c, 0.004); k.box(w + 0.006, 0.012, 0.01, x, y + h - 0.006, z - d / 2 + 0.003, c, 0.004); for (const s of [-1, 1]) k.box(0.01, 0.012, d, x + s * (w / 2 - 0.002), y + h - 0.006, z, c, 0.004); };

// ---------- 造り付けの洗面台 ----------
// 横幅いっぱいに作り、はしに丸みやすき間を付けない。2つくっつけると、1枚の長いカウンターに見える
const W = 0.875, D = 0.5, HH = 1.05, TOP = 0.82;
function vanity(k0) {
  const k = k0.sub(0, -HH / 2, 0); k.c = k0.c; k.c2 = k0.c2; k.c3 = k0.c3; const P = k0.pose, c = k.c, m = k.c2, top = k.c3;
  if (P === 'ishi') { // 石の天板に、置き型のボウル。下は木の棚
    slab(k, 'ishi', W, D, 0.06, TOP - 0.06, D / 2, null, top); k.box(W, 0.1, 0.02, 0, TOP, 0.01, top, 0.0005);
    vessel(k, 'ishi', 0.215, 0.165, 0.13, 0.275, TOP, CERA); wallTap(k, TOP + 0.2, 0.0, m, 0.2); trapPipe(k, TOP - 0.06, 0.275, m, 0.002);
    for (const s of [-1, 1]) k.box(0.02, 0.05, D - 0.08, s * (W / 2 - 0.12), TOP - 0.11, (D - 0.08) / 2, KURO2, 0.002);
    k.box(W, 0.045, D - 0.06, 0, 0.3, (D - 0.06) / 2, c, 0.0006); towel(k, -0.26, 0.345, 0.22, 0.24, 0.3, 3, [M('fabric', '#efe9dd'), M('fabric', '#b9b2a4')]); basket(k, 0.25, 0.345, 0.22, 0.28, 0.17, 0.3, M('wood', '#b98d5f')); return;
  }
  if (P === 'tairu') { // タイル貼りの、カフェのような洗面台
    const t = 0.0625, n = 14, z0 = 0.27, a = 0.225, b = 0.155, grout = shade(top, REAL ? -0.18 : -0.1);
    slab(k, 'tairu', W, D - 0.008, 0.2, TOP - 0.206, (D - 0.008) / 2, [a - 0.006, b - 0.006, z0, 5], grout);
    const tiles = cached(geoCache, 'sentiles', () => { const e = (t - 0.0035) / 2, e2 = e - 0.0022, q = new THREE.BufferGeometry(), pp = [], nn0 = [], quad = (a, b, c, d) => { const u = new THREE.Vector3().subVectors(V3(...b), V3(...a)).cross(new THREE.Vector3().subVectors(V3(...d), V3(...a))).normalize(); for (const v of [a, b, c, a, c, d]) { pp.push(...v); nn0.push(u.x, u.y, u.z); } }, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      quad(...C.map(([x, y]) => [x * e2, y * e2, 0.004])); C.forEach(([x, y], i) => { const [X, Y] = C[(i + 1) % 4]; quad([x * e, y * e, 0.0018], [X * e, Y * e, 0.0018], [X * e2, Y * e2, 0.004], [x * e2, y * e2, 0.004]); quad([x * e, y * e, -0.004], [X * e, Y * e, -0.004], [X * e, Y * e, 0.0018], [x * e, y * e, 0.0018]); }); q.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nn0, 3)); const g = new THREE.Group(), put = (x, y, z, rx) => { const o = new THREE.Mesh(q); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); };
      for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * t; for (let j = 0; j < 8; j++) { const z = D - (j + 0.5) * t; if (Math.abs(x) < a - 0.012 && Math.abs(z - z0) < b - 0.012) continue; put(x, TOP - 0.004, z, -Math.PI / 2); } for (let j = 0; j < 3; j++) { put(x, TOP - 0.008 - (j + 0.5) * t, D - 0.005, 0); put(x, TOP + (j + 0.5) * t, 0.005, 0); } }
      g.updateMatrixWorld(true); const P = [], N = [], U = [], I = []; const v = new THREE.Vector3(); for (const o of g.children) { const s = P.length / 3, p = q.attributes.position, nn = q.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(nn, i).transformDirection(o.matrixWorld); N.push(v.x, v.y, v.z); U.push(P[P.length - 3], P[P.length - 1]); } if (q.index) for (const i of q.index.array) I.push(s + i); else for (let i = 0; i < p.count; i++) I.push(s + i); }
      const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); r.setIndex(I); return r; });
    k.add(tiles, paint(top), 0, 0, 0);
    // 上からはめた、ふちのある白いボウル
    const at = (y, e) => [TOP + y, a + e, z0 - b - e, z0 + b + e, z0]; k.add(pile('tairurim', [at(0, 0.014), at(0.006, 0.015), at(0.011, 0.012), at(0.013, 0.006), at(0.011, -0.002), at(0.004, -0.007)], { pf: 5, low: false, high: false }), paint(CERA), 0, 0, 0); well(k, 'tairu', a - 0.007, b - 0.007, z0, TOP + 0.004, 0.15, 5);
    twoCross(k, TOP, 0.075, m); trapPipe(k, TOP - 0.2, z0, m, 0.002);
    k.box(W, 0.03, D - 0.08, 0, 0.22, (D - 0.08) / 2, c, 0.0006); for (const s of [-1, 1]) for (const z of [0.03, D - 0.1]) k.box(0.045, TOP - 0.2, 0.045, s * (W / 2 - 0.0225), 0, z, c, 0.0015); k.box(W, 0.045, 0.03, 0, TOP - 0.252, D - 0.1, c, 0.0006);
    basket(k, -0.2, 0.25, 0.21, 0.3, 0.2, 0.3, M('wood', '#c79f6c')); towel(k, 0.2, 0.25, 0.21, 0.25, 0.3, 4, [M('fabric', '#f1ece1'), M('fabric', '#cfd8cf')]); return;
  }
  if (P === 'kurashikku') { // 框の扉と、石の天板
    const f = D - 0.03, h = TOP - 0.03; k.box(W - 0.0006, 0.08, f - 0.05, 0, 0, (f - 0.05) / 2, shade(c, -0.06), 0.0005); crate(k, W - 0.0006, h - 0.08, f, 0.08, f / 2, c);
    slab(k, 'kura', W, D, 0.03, h, D / 2, [0.215, 0.15, 0.27, 2.2], top); k.box(W, 0.09, 0.018, 0, TOP, 0.009, top, 0.0005); well(k, 'kura', 0.22, 0.155, 0.27, h + 0.004, 0.14, 2.2); twoCross(k, TOP, 0.075, m);
    const w = W / 2; for (const s of [-1, 1]) { const x = s * w / 2, y0 = 0.1, hh = 0.5, ww = w - 0.028; const g = k.sub(x, y0, f);
      const door = (yy, H) => { g.box(ww, H, 0.02, 0, yy, 0.008, c, 0.003); const e = 0.05; g.box(ww - e * 2, H - e * 2, 0.003, 0, yy + e, 0.0185, shade(c, REAL ? -0.12 : -0.08), 0.001); g.box(ww - e * 2 - 0.022, H - e * 2 - 0.022, 0.01, 0, yy + e + 0.011, 0.0165, c, 0.004); };
      door(0, hh); door(hh + 0.014, 0.145); const kx = -s * (ww / 2 - 0.026); for (const [X, Y] of [[kx, hh - 0.09], [0, hh + 0.0865]]) { g.disc(0.012, 0.004, X, Y, 0.02, m); g.rod([X, Y, 0.02], [X, Y, 0.036], 0.0045, m); g.ball(0.0125, X, Y, 0.04, m); } } return;
  }
  // 引き出し。壁から浮いた箱と、一体の白い天板
  const y0 = 0.42, f = D - 0.025, h = (TOP - 0.045 - y0) / 2; crate(k, W - 0.0006, h * 2 - 0.006, f - 0.02, y0, (f - 0.02) / 2, shade(c, REAL ? -0.12 : -0.08));
  for (let i = 0; i < 2; i++) { k.box(W - 0.0024, h - 0.018, 0.02, 0, y0 + i * h, f - 0.01, i ? c : shade(c, 0.015), 0.0012); k.box(W - 0.0024, 0.01, 0.004, 0, y0 + i * h + h - 0.0165, f - 0.018, m, 0.0005); }
  slab(k, 'hiki', W, D, 0.045, TOP - 0.045, D / 2, [0.255, 0.15, 0.275, 7], top); well(k, 'hiki', 0.26, 0.155, 0.275, TOP - 0.001, 0.125, 7, top); lever(k, 0, TOP, 0.075, m, 0.13, 0.135);
}

// ---------- 小さな洗面台 ----------
const sw = 0.5, sd = 0.42;
function small(k) {
  const P = k.pose, c = k.c, m = k.c2, b = -sd / 2;
  if (P === 'tobira') { // 扉つきの小さな箱
    const Y = 0.8, w = 0.46, f = 0.185; for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.012, 0.009, 0.12, x * (w / 2 - 0.035), 0, -0.012 + z * 0.155, m); crate(k, w, Y - 0.155, f - b - 0.02, 0.12, (f + b) / 2 - 0.01, c, 0.003);
    for (const s of [-1, 1]) { const x = s * w / 4; k.box(w / 2 - 0.004, Y - 0.167, 0.018, x, 0.126, f - 0.011, c, 0.003); k.rod([s * 0.03, 0.56, f + 0.014], [s * 0.03, 0.68, f + 0.014], 0.0045, m); for (const y of [0.57, 0.67]) k.rod([s * 0.03, y, f - 0.004], [s * 0.03, y, f + 0.014], 0.0035, m); }
    slab(k, 'chiisai', sw, sd, 0.035, Y - 0.035, 0, [0.195, 0.128, 0.028, 5], k.c3); well(k, 'chiisai', 0.2, 0.133, 0.028, Y - 0.001, 0.12, 5, k.c3); lever(k, 0, Y, -0.155, m, 0.115, 0.115); return;
  }
  if (P === 'iron') { // 細い鉄の脚と、四角い陶器
    const Y = 0.84, r = 0.009, x = 0.235, z0 = b + 0.012, z1 = 0.185; for (const s of [-1, 1]) for (const z of [z0, z1]) k.box(r * 2, Y - 0.12, r * 2, s * x, 0, z, c, 0.002);
    for (const y of [0.2, Y - 0.138]) { for (const z of [z0, z1]) k.box(x * 2, r * 2, r * 2, 0, y, z, c, 0.002); for (const s of [-1, 1]) k.box(r * 2, r * 2, z1 - z0, s * x, y, (z0 + z1) / 2, c, 0.002); } for (let i = 0; i < 9; i++) k.rod([-x + (i + 1) * x / 5, 0.21, z0], [-x + (i + 1) * x / 5, 0.21, z1], 0.0035, c);
    k.add(pile('shikaku', [[Y - 0.12, 0.225, b + 0.01, 0.2], [Y - 0.116, 0.236, b + 0.002, 0.207], [Y - 0.006, 0.249, b, 0.21], [Y - 0.001, 0.247, b + 0.001, 0.209], [Y, 0.242, b + 0.005, 0.205]], { pf: 14, high: false }), paint(k.c3), 0, 0, 0); slab(k, 'iron', 0.486, 0.41, 0.002, Y - 0.002, 0, [0.2, 0.13, 0.04, 5], k.c3); well(k, 'iron', 0.202, 0.132, 0.04, Y - 0.001, 0.1, 5, k.c3); lever(k, 0, Y, -0.16, m, 0.12, 0.125); trapPipe(k, Y - 0.115, 0.0, m, b + 0.002);
    k.rod([-0.17, 0.665, z1 + 0.02], [0.17, 0.665, z1 + 0.02], 0.006, c); for (const s of [-1, 1]) k.rod([s * 0.17, 0.665, z1 + 0.02], [s * 0.17, 0.7, z1], 0.005, c); hangTowel(k, -0.03, 0.667, z1 + 0.0205, 0.2, 0.3, M('fabric', '#ece5d8')); towel(k, 0, 0.22, -0.01, 0.3, 0.24, 2, [M('fabric', '#ece5d8'), M('fabric', '#a9b0a6')]); return;
  }
  if (P === 'ki') { // 木の台に、丸いボウル
    const Y = 0.72, dark = shade(c, REAL ? -0.08 : -0.06); k.box(sw, 0.03, sd, 0, Y - 0.03, 0, c, 0.008); for (const s of [-1, 1]) for (const z of [-1, 1]) k.rod([s * 0.215, 0, z * 0.175], [s * 0.195, Y - 0.03, z * 0.155], 0.0155, c); for (const z of [-1, 1]) k.box(0.39, 0.055, 0.018, 0, Y - 0.087, z * 0.155, dark, 0.003); for (const s of [-1, 1]) k.box(0.018, 0.055, 0.31, s * 0.196, Y - 0.087, 0, dark, 0.003);
    for (let i = 0; i < 5; i++) k.box(0.415, 0.014, 0.052, 0, 0.2, (i - 2) * 0.064, c, 0.004); basket(k, 0, 0.214, 0, 0.27, 0.16, 0.24, M('wood', '#c79f6c')); vessel(k, 'ki', 0.178, 0.152, 0.13, 0.045, Y, k.c3); goose(k, 0, Y, -0.16, m, 0.3, 0.14); k.rod([0.02, Y + 0.05, -0.16], [0.055, Y + 0.056, -0.16], 0.005, m); return;
  }
  // 陶器の柱に乗った洗面台
  const Y = 0.82, o = { pf: 2.5, pb: 7 }, at = (y, w, back, f) => [y, w, back, f, 0.0];
  k.add(pile('hashira', [at(0, 0.115, -0.13, 0.1), at(0.012, 0.118, -0.133, 0.103), at(0.03, 0.112, -0.127, 0.097), at(0.055, 0.092, -0.11, 0.078), at(0.2, 0.076, -0.098, 0.062), at(0.45, 0.07, -0.094, 0.057), at(0.6, 0.082, -0.104, 0.068), at(0.67, 0.115, -0.13, 0.1)], { pf: 3 }), paint(c), 0, 0, 0);
  k.add(pile('hashirabon', [at(0.64, 0.1, -0.13, 0.08), at(0.66, 0.15, -0.16, 0.12), at(0.7, 0.2, -0.19, 0.165), at(0.745, 0.228, -0.203, 0.19), at(0.765, 0.236, -0.206, 0.197), at(0.77, 0.247, b, 0.207), at(Y - 0.012, 0.25, b, 0.21), at(Y - 0.003, 0.248, b + 0.002, 0.208), at(Y, 0.242, b + 0.008, 0.202)], { ...o, high: false }), paint(c), 0, 0, 0);
  k.add(cached(geoCache, 'hashiraue', () => { const s = new THREE.Shape(), h = new THREE.Path(), n = 88; for (let i = 0; i <= n; i++) { const t = i / n * TAU, S = Math.sin(t), p = S > 0 ? 2.5 : 7, x = pw(Math.cos(t), p) * 0.242, z = S > 0 ? pw(S, p) * 0.202 : pw(S, p) * (0.21 - 0.008); i ? s.lineTo(x, -z) : s.moveTo(x, -z); const u = -t, X = pw(Math.cos(u), 2.2) * 0.18, Z = pw(Math.sin(u), 2.2) * 0.122 + 0.045; i ? h.lineTo(X, -Z) : h.moveTo(X, -Z); } s.holes.push(h); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); }), paint(c), 0, Y, 0);
  well(k, 'hashira', 0.18, 0.122, 0.045, Y, 0.12, 2.2, c); twoCross(k, Y, -0.145, m, 0.12);
}

// ---------- 一体型の洗面台 ----------
// マンションによくある、鏡と棚と明かりが付いた洗面台。
const KW = 0.75, KD = 0.5, KH = 1.88;
function unit(k) {
  const P = k.pose, c = k.c, m = k.c2, w = k.c3, b = -KD / 2, f = 0.215, T = 0.8, dark = shade(w, REAL ? -0.14 : -0.1), z1 = b + 0.13, y0 = 0.97, y1 = 1.77;
  // 下の戸棚
  k.box(KW - 0.02, 0.07, f - b - 0.05, 0, 0, (f + b) / 2 - 0.025, shade(c, -0.25), 0.001); crate(k, KW - 0.004, T - 0.115, f - b - 0.018, 0.07, (f + b) / 2 - 0.009, c, 0.001);
  for (const s of [-1, 1]) { k.box(KW / 2 - 0.004, T - 0.13, 0.018, s * KW / 4, 0.075, f - 0.009, c, 0.003); k.box(0.012, 0.13, 0.012, s * 0.04, 0.52, f + 0.006, m, 0.004); }
  // 樹脂のボウル。後ろは、そのまま立ち上がる
  slab(k, 'kesho', KW, KD, 0.045, T - 0.045, 0, [0.285, 0.158, 0.045, 4], w); well(k, 'kesho', 0.291, 0.164, 0.045, T - 0.001, 0.15, 4, w); k.box(KW, 0.17, 0.035, 0, T - 0.001, b + 0.0175, w, 0.008);
  for (const s of [-1, 1]) k.box(0.012, 0.012, KD - 0.03, s * (KW / 2 - 0.006), T - 0.003, 0.012, w, 0.005); k.box(KW, 0.012, 0.012, 0, T - 0.003, KD / 2 - 0.006, w, 0.005);
  // 首ののびる蛇口
  k.cyl(0.026, 0.029, 0.012, 0, T, b + 0.075, m); k.cyl(0.021, 0.023, 0.075, 0, T + 0.008, b + 0.075, m); k.rod([0, T + 0.075, b + 0.08], [0, T + 0.125, b + 0.2], 0.0165, m); k.rod([0, T + 0.125, b + 0.2], [0, T + 0.129, b + 0.21], 0.0185, GAP); k.box(0.02, 0.01, 0.075, 0, T + 0.1, b + 0.055, m, 0.004);
  // 上の箱。うすい背板、まわりの枠、明かり
  k.box(KW, y1 - y0, 0.012, 0, y0, b + 0.006, w, 0.002); k.box(KW, 0.1, 0.15, 0, y1, b + 0.075, w, 0.008); k.glow(k.box(KW - 0.12, 0.05, 0.022, 0, y1 + 0.026, b + 0.158, M('gloss', '#f7f6f0'), 0.009), '#fff4dc', 2.2); k.box(KW - 0.1, 0.004, 0.026, 0, y1 + 0.02, b + 0.16, dark, 0.001);
  const box = (x, W2) => { for (const s of [-1, 1]) k.box(0.014, y1 - y0, 0.118, x + s * (W2 / 2 - 0.007), y0, b + 0.071, w, 0.002); k.box(W2 - 0.028, 0.014, 0.118, x, y0, b + 0.071, w, 0.002); k.box(W2 - 0.028, 0.014, 0.118, x, y1 - 0.014, b + 0.071, w, 0.002); };
  const mirror = (x, y, W2, h, z) => { k.box(W2, h, 0.012, x, y, z - 0.0065, dark, 0.001); const q = k.add(plainPlane(W2 - 0.008, h - 0.008), glassPaint(), x, y + h / 2, z + 0.0002); q.castShadow = false; };
  const brush = (x, y, z) => { k.cyl(0.03, 0.026, 0.085, x, y, z, M('gloss', '#e9eef0')); for (const [s, q] of [[-1, '#7fb0c4'], [1, '#e39aa0']]) { k.rod([x + s * 0.004, y + 0.01, z], [x + s * 0.022, y + 0.165, z + 0.004], 0.0035, M('gloss', q)); k.box(0.009, 0.026, 0.012, x + s * 0.0235, y + 0.155, z + 0.009, CERA, 0.002); } };
  const jar = (x, y, z, r, h, q, cap) => { k.cyl(r, r, h, x, y, z, M('gloss', q)); k.cyl(r * 0.72, r * 0.72, h * 0.22, x, y + h, z, M('matte', cap)); };
  if (P === 'sanmen') { // 3枚とも開く鏡。中は棚
    box(0, KW); for (let i = -1; i < 2; i++) mirror(i * KW / 3, y0 + 0.075, KW / 3 - 0.004, y1 - y0 - 0.08, z1 + 0.012);
    brush(-0.27, y0 + 0.014, b + 0.08); jar(-0.18, y0 + 0.014, b + 0.08, 0.019, 0.042, '#a9c4b4', '#f4f2ec'); jar(0.2, y0 + 0.014, b + 0.08, 0.021, 0.036, '#e6d5cb', '#c9a262'); jar(0.27, y0 + 0.014, b + 0.08, 0.017, 0.044, '#8fa9bd', '#f4f2ec'); return;
  }
  if (P === 'shita') { // 横いっぱいの鏡と、下に細い棚
    mirror(0, y0 + 0.16, KW - 0.02, y1 - y0 - 0.17, b + 0.028); k.box(KW - 0.02, 0.014, 0.12, 0, y0 + 0.1, b + 0.07, w, 0.004); k.rod([-KW / 2 + 0.02, y0 + 0.14, b + 0.122], [KW / 2 - 0.02, y0 + 0.14, b + 0.122], 0.0035, m); for (const s of [-1, 1]) k.rod([s * (KW / 2 - 0.02), y0 + 0.14, b + 0.122], [s * (KW / 2 - 0.02), y0 + 0.112, b + 0.122], 0.0035, m);
    brush(-0.27, y0 + 0.114, b + 0.07); jar(-0.17, y0 + 0.114, b + 0.07, 0.021, 0.1, '#a9c4b4', '#f4f2ec'); jar(-0.115, y0 + 0.114, b + 0.07, 0.018, 0.075, '#e6d5cb', '#c9a262'); jar(0.25, y0 + 0.114, b + 0.07, 0.023, 0.085, '#8fa9bd', '#f4f2ec'); return;
  }
  // 左に鏡、右に棚
  const S = 0.22, x = KW / 2 - S / 2, M2 = KW - S; box(x, S); mirror(-S / 2, y0 + 0.012, M2 - 0.012, y1 - y0 - 0.024, b + 0.03); const ys = [y0 + 0.014, y0 + 0.23, y0 + 0.43, y0 + 0.62]; for (const y of ys.slice(1)) k.box(S - 0.028, 0.012, 0.112, x, y - 0.012, b + 0.068, w, 0.002); for (const y of ys) k.rod([x - S / 2 + 0.014, y + 0.03, b + 0.126], [x + S / 2 - 0.014, y + 0.03, b + 0.126], 0.003, m);
  brush(x - 0.045, ys[0], b + 0.07); k.box(0.052, 0.075, 0.008, x + 0.058, ys[0] + 0.05, b + 0.016, CERA, 0.003); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.0025, 0.009, 0.001, x + 0.058 + s * 0.005, ys[0] + 0.0865 + q * 0.016 - 0.0045, b + 0.0202, GAP, 0.0003); // コップと、コンセント
  jar(x - 0.055, ys[1], b + 0.07, 0.023, 0.11, '#a9c4b4', '#f4f2ec'); jar(x, ys[1], b + 0.075, 0.02, 0.09, '#f0e9dc', '#c9a262'); jar(x + 0.055, ys[1], b + 0.07, 0.022, 0.12, '#e3c4c0', '#f4f2ec');
  jar(x - 0.05, ys[2], b + 0.07, 0.026, 0.04, '#e6d5cb', '#c9a262'); jar(x + 0.035, ys[2], b + 0.07, 0.024, 0.1, '#8fa9bd', '#f4f2ec'); towel(k, x, ys[3], b + 0.068, 0.17, 0.1, 2, [M('fabric', '#efe9dd'), M('fabric', '#b9c4bd')]);
}

// ---------- 大きな鏡 ----------
const pane = (k, key, shape, z) => { const m = k.add(cached(geoCache, 'kagami' + key, () => new THREE.ShapeGeometry(shape(), 48)), glassPaint(), 0, 0, z); m.castShadow = false; return m; };
const frame = (k, w, h, t, d, c) => { for (const s of [-1, 1]) { k.box(w, t, d, 0, s * (h - t) / 2 - t / 2, d / 2, c, 0.0008); k.box(t, h - t * 2, d, s * (w - t) / 2, -h / 2 + t, d / 2, c, 0.0008); } k.box(w - 0.01, h - 0.01, 0.006, 0, -h / 2 + 0.005, 0.004, GAP, 0.001); };
const plain = (w, h) => () => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; };
function bigMirror(k) {
  const P = k.pose, c = k.c;
  if (P === 'maru') { const R = 0.5; k.add(cached(geoCache, 'marufuchi', () => new THREE.TorusGeometry(R - 0.011, 0.011, 14, 120)), paint(c), 0, 0, 0.018); k.disc(R - 0.012, 0.01, 0, 0, 0.007, GAP); pane(k, 'maru', () => new THREE.Shape().absarc(0, 0, R - 0.014, 0, TAU), 0.02); return; }
  if (P === 'kazari') { // 上がアーチの、飾りぶち
    const w = 1.0, h = 1.36, r = w / 2, line = (e, n = 60) => { const p = [], a = r - e, y = h / 2 - r - 0.03; p.push([-a, -h / 2 + e]); p.push([a, -h / 2 + e]); for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; p.push([Math.cos(t) * a, y + Math.sin(t) * a]); } return p; }, shape = e => { const s = new THREE.Shape(); line(e).forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
    const ring = (key, a, b, d, bev) => k.add(cached(geoCache, 'kazari' + key, () => { const s = shape(a), q = new THREE.Path(); line(b).reverse().forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); s.holes.push(q); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4 }); }), paint(c), 0, 0, 0.006);
    ring('1', 0.012, 0.03, 0.022, 0.006); ring('2', 0.036, 0.052, 0.012, 0.005); ring('3', 0.058, 0.064, 0.02, 0.004); k.add(cached(geoCache, 'kazariura', () => new THREE.ShapeGeometry(shape(0.02))), paint(GAP), 0, 0, 0.004); pane(k, 'kazari', () => shape(0.06), 0.014);
    // 玉のかざりと、上のかざり
    const pts = line(0.044, 200), beads = []; let acc = 0; for (let i = 0; i < pts.length; i++) { const [a, b] = [pts[i], pts[(i + 1) % pts.length]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc < l) { beads.push([a[0] + (b[0] - a[0]) * acc / l, a[1] + (b[1] - a[1]) * acc / l]); acc += 0.026; } acc -= l; } for (const [x, y] of beads) k.add(cached(geoCache, 'kazaritama', () => new THREE.SphereGeometry(0.0068, 10, 7)), paint(c), x, y, 0.024).castShadow = false;
    const y = h / 2 - 0.034; for (let i = -3; i <= 3; i++) { const a = i * 0.36, l = 0.095 - Math.abs(i) * 0.01; k.tube([[0, y - 0.02, 0.026], [Math.sin(a) * l * 0.55, y - 0.02 + Math.cos(a) * l * 0.55, 0.036], [Math.sin(a) * l, y - 0.02 + Math.cos(a) * l, 0.026]], 0.009, c); } k.ball(0.018, 0, y - 0.018, 0.034, c);
    for (const s of [-1, 1]) { k.tube([[s * 0.02, y - 0.024, 0.03], [s * 0.1, y + 0.018, 0.034], [s * 0.18, y - 0.008, 0.034], [s * 0.2, y - 0.05, 0.034], [s * 0.165, y - 0.056, 0.034], [s * 0.16, y - 0.032, 0.034]], 0.0085, c); k.tube([[s * 0.44, -h / 2 + 0.02, 0.03], [s * 0.5, -h / 2 + 0.03, 0.034], [s * 0.505, -h / 2 + 0.085, 0.034], [s * 0.47, -h / 2 + 0.09, 0.034], [s * 0.468, -h / 2 + 0.06, 0.034]], 0.0085, c); } return;
  }
  const d = defOfMirror(P), t = 0.012; frame(k, d.w, d.h, t, 0.026, c); pane(k, P, plain(d.w - t * 2, d.h - t * 2), 0.021);
}
const SIZE = { yoko: { w: 1.75, h: 0.9, y: 1.5625 }, hitori: { w: W, h: 0.9, y: 1.5625 }, sugata: { w: 1, h: 2, y: 1.0625 }, maru: { w: 1, h: 1, y: 1.625 }, kazari: { w: 1.02, h: 1.42, y: 1.625 } }, defOfMirror = p => SIZE[p] || SIZE.yoko;

const base = { group: 'store', tab: 'bath' }, F = (t, o) => ({ ...CATALOG[t], ...o, pal: [o.rc || CATALOG[t].rc, ...((o.m || CATALOG[t].m) === 'wood' ? WOOD : FABRIC)] }), WHITE_TOP = ['天板', CERA, FABRIC];
// 小物は、ボウルの左右に置ける
const beds = [[0.19, D - 0.05, -0.34, 0.265, TOP - HH / 2], [0.19, D - 0.05, 0.34, 0.265, TOP - HH / 2]];
joinCatalog({
  ytsuku: { group: 'wall', tab: 'bath', sink: true, tinted: true, mixed: true, name: '造り付けの洗面台', wall: true, onFloor: true, split: true, w: W, h: HH, d: D, y: HH / 2, top: TOP - HH / 2, steps: beds, m: 'wood', rc: '#a9794f', two: ['引き出し', '蛇口', CHROME, METALS], three: ['天板とボウル', CERA, FABRIC], forms: { hikidashi: ['浮いた引き出し'], ishi: ['石と丸いボウル'], tairu: ['タイル'], kurashikku: ['クラシック'] }, build: vanity },
  ysenmen: { ...base, sink: true, tinted: true, mixed: true, name: '小さな洗面台', w: sw, d: sd, h: 1.03, m: 'gloss', rc: '#f6f5f1', two: ['陶器', '蛇口', CHROME, METALS], forms: { hashira: ['陶器の柱'], tobira: ['扉つき'], iron: ['アイアン'], ki: ['木の台'] }, build: small },
  ykesho: { ...base, tinted: true, mixed: true, name: '一体型の洗面台', w: KW, d: KD, h: KH, light: [1.8, 1.5], lampAt: [0, 0.02], bulb: 0.05, m: 'matte', rc: '#e9e6df', two: ['扉', '蛇口と取っ手', CHROME, METALS], three: ['ボウルとわく', CERA, FABRIC], forms: { tana: ['鏡の横に棚'], shita: ['鏡の下に棚'], sanmen: ['三面鏡'] }, build: unit },
  ymirror: { group: 'wall', overSink: true, tinted: true, mixed: true, name: '大きな鏡', wall: true, d: 0.04, ...SIZE.yoko, m: 'matte', rc: '#1f1f21', forms: { yoko: ['横長'], hitori: ['四角'], maru: ['丸'], sugata: ['全身'], kazari: ['飾りぶち'] }, build: bigMirror },
}, 'modern');
FORMS.ytsuku = { hikidashi: CATALOG.ytsuku, ishi: F('ytsuku', { rc: '#8a6248', two: ['棚', '蛇口', KURO2, METALS], three: ['天板', M('matte', '#8f8d88'), FABRIC] }), tairu: F('ytsuku', { rc: '#b98d5f', two: ['木の棚', '蛇口', BRASS, METALS], three: ['タイル', M('gloss', '#eef0ea'), FABRIC] }), kurashikku: F('ytsuku', { m: 'matte', rc: '#e9e4d9', two: ['扉', '蛇口', BRASS, METALS], three: ['天板', M('gloss', '#efece6'), FABRIC] }) };
FORMS.ysenmen = { hashira: CATALOG.ysenmen, tobira: F('ysenmen', { m: 'matte', rc: '#7f8f86', two: ['扉', '蛇口', BRASS, METALS], three: ['天板とボウル', CERA, FABRIC], h: 0.97 }), iron: F('ysenmen', { m: 'matte', rc: '#1f1f21', two: ['脚', '蛇口', KURO2, METALS], three: ['ボウル', CERA, FABRIC], h: 1.01 }), ki: F('ysenmen', { m: 'wood', rc: '#c99a68', two: ['木', '蛇口', KURO2, METALS], three: ['ボウル', CERA, FABRIC], h: 1.03 }) };
FORMS.ykesho = { tana: CATALOG.ykesho, shita: F('ykesho', { m: 'wood', rc: '#c9a57c' }), sanmen: CATALOG.ykesho };
FORMS.ymirror = { yoko: CATALOG.ymirror, hitori: F('ymirror', SIZE.hitori), maru: F('ymirror', { ...SIZE.maru, m: 'metal', rc: '#c9a262' }), sugata: F('ymirror', SIZE.sugata), kazari: F('ymirror', { ...SIZE.kazari, d: 0.06, m: 'metal', rc: '#c9a262' }) };

// 足したとき。洗面台は、もうある同じ洗面台のすぐ横に、種類と色をそろえて。鏡は、洗面台の真上に
const SAME = ['c', 'm', 'c2', 'm2', 'c3', 'm3'];
const put = (it, o) => { for (const k in it) delete it[k]; Object.assign(it, o); return false; };
return {
  join(it, picked, { S, defOf, fits }) {
    const was = { ...it }, mine = S.items.filter(o => o.t === it.t && (!picked || o.pose === picked)).reverse();
    for (const m of mine) { it.pose = m.pose; for (const k of SAME) if (m[k]) it[k] = m[k]; const w = defOf(m).w;
      for (const s of [1, -1]) { if (m.wall) Object.assign(it, { wall: m.wall, u: m.u + s * w, y: m.y }); else { const [x, z] = TURN[m.r](s * w, 0); Object.assign(it, { x: m.x + x, z: m.z + z, r: m.r }); } if (fits(it)) return true; } put(it, was); }
    return false;
  },
  over(it, picked, { S, defOf, fits, wallShown }) {
    const was = { ...it }, W = S.w / 2, D = S.d / 2, list = [];
    for (const o of S.items) { const d = defOf(o); if (!d.sink && o.t !== 'dsen') continue; if (o.wall) { list.push([o.wall, o.u, d.w]); continue; } const n = 'nwse'[o.r], gap = { n: o.z + D, s: D - o.z, w: o.x + W, e: W - o.x }[n] - d.d / 2; if (gap < 0.1) list.push([n, o.r % 2 ? o.z : o.x, d.w]); }
    const mids = []; for (const [n, u, w] of list) { const q = list.find(([a, b, c]) => a === n && b > u && Math.abs(b - u - (w + c) / 2) < 0.03); if (q) mids.push([n, (u + q[1]) / 2, 2]); mids.push([n, u, 1]); } mids.sort((a, b) => b[2] - a[2]);
    for (const [n, u, many] of mids) for (const pose of picked ? [picked] : many > 1 ? ['yoko'] : ['hitori']) { it.pose = pose; const d = defOf(it); if (many > 1 && d.w < 1.2) continue; it.c = d.rc; Object.assign(it, { wall: n, u, y: d.y }); if (wallShown(n) && fits(it)) return true; }
    return put(it, was);
  },
};
})();
