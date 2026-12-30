// 前からあるベーシックの家具の、作りこんだ「リアル」の種類。大きさも、上に物を置ける所も「シンプル」(kawaii)と同じにして、いつでも入れかえられるようにする
// 約束ごとは modern.js と同じ。cat.js(座面の範囲)より後、tastes.js より前に読む
const RV_COVERS = ['#3f5546', '#8a4336', '#2f3d55', '#d9ccae', '#b08a45', '#35332f', '#7d8c94', '#a18f77', '#5d3a42', '#c9c2b4'].map(c => M('matte', c));
const rvSlab = (w, h, d) => cached(geoCache, ['rvslab', w, h, d].join(), () => meterUV(new THREE.BoxGeometry(w, h, d)));
const rvLoop = (w, h, r, n = 4) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([a, b, q]) => Array.from({ length: n + 1 }, (_, i) => { const t = (q + i / n) * Math.PI / 2; return [a * (w / 2 - r) + Math.cos(t) * r, b * (h / 2 - r) + Math.sin(t) * r]; })); // 角の丸い四角の道すじ

// ---------- 棚の中身 ----------
// 立てた本。(x, y) が左下のかど。背は手前。lean を付けると、左へ寄りかかる
function rvBook(k, x, y, z, T, H, D, col, style, lean = 0) {
  const g = k.sub(x, y, z), t = 0.0022, c = paint(col), gold = style % 2 ? M('metal', '#cda75c') : M('matte', '#e9dfc8'); g.g.rotation.z = lean;
  for (const s of [t / 2, T - t / 2]) g.add(rvSlab(t, H, D), c, s, H / 2, 0);
  g.add(rvSlab(T - t * 2, H - 0.007, D - 0.007), picturePaint('pages', 128, 128, ART.pages, { roughness: 1 }), T / 2, H / 2, -0.001);
  const at = (u, o) => { const a = (u - 0.5) * 2.5; return [T / 2 + Math.sin(a) / 0.949 * T / 2, D / 2 - 0.003 + (Math.cos(a) - 0.315) * 0.007 + o]; }, strip = (y0, h, o, m, w = 1) => g.add(sheet(['rvspine', T, D, y0, h, o, w].join(), (u, v) => { const [a, b] = at(0.5 + (u - 0.5) * w, o); return [a, y0 + v * h, b]; }, 8, 1, T, h), m, 0, 0, 0);
  strip(0, H, 0, c); const G = paint(gold);
  if (style < 4) for (const q of style < 2 ? [0.1, 0.13, 0.86, 0.89] : [0.14, 0.82]) strip(H * q, 0.0016, 0.0005, G);
  if (style === 2 || style === 5) strip(H * 0.56, H * 0.2, 0.0005, paint(M('matte', '#ece3cd')), 0.78); else strip(H * 0.62, H * 0.13, 0.0005, G, 0.24);
}
// x0 から x1 まで本を並べる。すきまが残ったら、最後の1冊を寄りかからせる
function rvBooks(k, x0, x1, y, z, maxH, seed, maxD = 0.19) {
  let x = x0, i = seed, last = 0; const size = q => [+(0.016 + rnd(q) * 0.026).toFixed(4), +(maxH * (0.68 + rnd(q + 50) * 0.3)).toFixed(4), +(maxD * (0.78 + rnd(q + 5) * 0.2)).toFixed(4)], pick = q => { const n = Math.floor(rnd(q + 99) * 10); return k.f(RV_COVERS[n], n); };
  for (; ; i++) { const [T, H, D] = size(i); if (x + T > x1) break; if (x1 - x < 0.075 && last) { const a = 0.15, H2 = Math.max(H, last * 1.02); if (x + last * Math.tan(a) + T + 0.004 < x1) rvBook(k, x + last * Math.tan(a) + 0.001, y, z + 0.09 - D / 2, T, Math.min(H2, maxH), D, pick(i), i % 6, a); break; } rvBook(k, x, y, z + 0.09 - D / 2 - rnd(i + 7) * 0.008, T, H, D, pick(i), i % 6); x += T + 0.0012; last = H; }
}
// 横に積んだ本
function rvPile(k, x, y, z, list, seed) { let h = y; list.forEach(([L, T, D, turn], i) => { const g = k.sub(x, h, z, 0, turn), n = (seed + i * 3) % 10; const q = g.sub(L / 2, 0, 0); q.g.rotation.z = Math.PI / 2; q.fc = k.fc; rvBook(q, 0, 0, 0, T, L, D, k.f(RV_COVERS[n], n), (seed + i) % 6); h += T; }); return h; }
// 編んだかご。ふちと、革の持ち手つき
function rvBasket(k, w, h, d, x, y, z, col) {
  k.box(w, h - 0.008, d, x, y, z, col, 0.022); const ring = (yy, r, o) => k.tube(rvLoop(w + o, d + o, 0.03).map(([a, b]) => [+(x + a).toFixed(4), yy, +(z + b).toFixed(4)]), r, col, true); ring(y + h - 0.012, 0.0085, 0.002); ring(y + h * 0.7, 0.0035, 0.002); ring(y + 0.012, 0.005, 0);
  k.puff(w - 0.05, 0.03, d - 0.05, x, y + h - 0.026, z, M('fabric', '#e9e1d2'), { r: 0.014, dep: 0.006, soft: 0.005 });
  const L = M('leather', '#6e4327'), f = z + d / 2, yy = y + h * 0.56; k.tube([[x - 0.045, yy, f + 0.003], [x - 0.04, yy - 0.02, f + 0.011], [x, yy - 0.032, f + 0.014], [x + 0.04, yy - 0.02, f + 0.011], [x + 0.045, yy, f + 0.003]], 0.0052, L); for (const s of [-1, 1]) k.disc(0.008, 0.005, x + s * 0.045, yy, f + 0.002, BRASS);
}
// 小さな鉢植え。葉は、まん中で折れて先がたれる
function rvPlant(k, x, y, z, r, n, len, pot, seed) {
  k.lathe([[0, 0], [r * 0.72, 0], [r * 0.78, r * 0.1], [r * 0.95, r * 1.2], [r, r * 1.3], [r * 0.93, r * 1.31], [r * 0.88, r * 1.12], [0, r * 1.1]], pot, x, y, z);
  const L = M('leaf', '#66764f'), g2 = M('leaf', '#7f8d5f');
  for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = i / n, up = 1.25 - q * 1.05, l = len * (0.75 + rnd(i + seed) * 0.4), g = k.sub(x, y + r * 1.12, z, 0, a), tip = t => [0, Math.sin(up) * l * t - (0.35 + q * 0.35) * l * t * t * 0.9, Math.cos(up) * l * t + 0.004]; g.tube([tip(0), tip(0.28), tip(0.5)], 0.0016, L);
    g.add(sheet(['rvleaf', i, n, len, seed].join(), (u, v) => { const t = 0.42 + v * 0.62, p = tip(t), w = l * 0.23 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.06)), 0.7) * (1.2 - v * 0.4), s = (0.5 - u) * 2; return [s * w, p[1] + Math.abs(s) * w * 0.32, p[2]]; }, 6, 9, 1, 1), paint(i % 3 ? L : g2), 0, 0, 0); }
}
function rvFrame(k, w, h, x, y, z, col, art) { const g = k.sub(x, y, z); g.g.rotation.x = -0.13; for (const s of [-1, 1]) { g.box(0.013, h, 0.014, s * (w - 0.013) / 2, 0, 0, col, 0.002); g.box(w, 0.013, 0.014, 0, s > 0 ? h - 0.013 : 0, 0.0004, col, 0.002); } g.box(w - 0.01, h - 0.01, 0.004, 0, 0.005, -0.004, M('matte', '#f3f0ea'), 0.001); g.add(cached(geoCache, ['rvart', w, h].join(), () => new THREE.PlaneGeometry(w - 0.05, h - 0.055)), picturePaint(art, 1024, Math.round(1024 * (h - 0.055) / (w - 0.05)), ART[art]), 0, h / 2, 0.0002); }

// ---------- ソファ ----------
function rvSofa(k, W, seats) {
  const leg = k.c2, low = shade(k.c, -0.05), pipe = shade(k.c, -0.12), arm = 0.165, inner = W - arm * 2, cw = inner / seats;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = k.cyl(0.024, 0.014, 0.15, x * (W / 2 - 0.09), 0, z * 0.31, leg); m.rotation.set(z * 0.1, 0, -x * 0.1); }
  k.box(W - 0.05, 0.03, 0.74, 0, 0.125, 0, leg, 0.006); // 木の台わく
  k.puff(W - 0.03, 0.15, 0.78, 0, 0.15, 0, low, { r: 0.03, dep: 0, soft: 0.003 });
  k.puff(W - 0.1, 0.5, 0.17, 0, 0.26, -0.325, k.c, { r: 0.06, dep: 0.012, axis: 'z', nx: 1, nz: 1, soft: 0.004 });
  for (const s of [-1, 1]) { // ひじかけ。前と後ろのふちに、縫い目の玉ぶち
    const x = s * (W / 2 - arm / 2); k.puff(arm, 0.43, 0.82, x, 0.15, 0, k.c, { r: 0.05, dep: 0, soft: 0.004, seed: s + 3 });
    k.tube(rvLoop(arm - 0.04, 0.39, 0.032).map(([a, b]) => [+(x + a).toFixed(4), +(0.365 + b).toFixed(4), 0.3985]), 0.0042, pipe, true);
  }
  for (let i = 0; i < seats; i++) {
    const x = -inner / 2 + cw * (i + 0.5);
    k.puff(cw - 0.006, 0.17, 0.62, x, 0.287, 0.085, k.c, { r: 0.05, dep: 0.022, soft: 0.007, pow: 0.32, seed: i + 5 });
    for (const y of [0.317, 0.421]) k.tube([[x - cw / 2 + 0.02, y, 0.32], [x - cw / 2 + 0.024, y, 0.372], [x - cw / 2 + 0.06, y, 0.3895], [x, y, 0.3935], [x + cw / 2 - 0.06, y, 0.3895], [x + cw / 2 - 0.024, y, 0.372], [x + cw / 2 - 0.02, y, 0.32]], 0.0036, pipe);
    const b = k.sub(x, 0.435, -0.195); b.g.rotation.x = -0.2; b.puff(cw - 0.012, 0.37, 0.17, 0, 0, 0, k.c, { r: 0.07, dep: 0.034, axis: 'z', soft: 0.009, pow: 0.36, seed: i + 9 });
    b.tube(rvLoop(cw - 0.034, 0.35, 0.06).map(([a, c]) => [+a.toFixed(4), +(0.185 + c).toFixed(4), 0.046]), 0.0036, pipe, true);
  }
}

// ---------- 棚 ----------
function rvShelf(k) {
  const back = shade(k.c, -0.1), dark = shade(k.c, -0.05), W = 0.8, H = 1.8, D = 0.3;
  k.box(W, 0.026, D, 0, H - 0.026, 0, k.c, 0.005); k.box(W - 0.02, 0.016, D - 0.012, 0, H - 0.042, -0.002, dark, 0.004); // 天板と、その下の細いかざり
  for (const s of [-1, 1]) k.box(0.026, H - 0.04, D - 0.02, s * (W / 2 - 0.023), 0, -0.006, k.c, 0.003);
  k.box(W - 0.072, 0.07, 0.018, 0, 0, D / 2 - 0.045, dark, 0.003); // けこみ
  k.box(W - 0.06, H - 0.08, 0.004, 0, 0.05, -D / 2 + 0.006, shade(k.c, -0.25), 0.001); for (let i = 0; i < 6; i++) k.box((W - 0.074) / 6 - 0.0025, H - 0.11, 0.008, -(W - 0.074) / 2 + (W - 0.074) / 6 * (i + 0.5), 0.07, -D / 2 + 0.012, back, 0.0015); // 縦の板をはいだ背
  const ys = [0.07, 0.42, 0.765, 1.095, 1.425]; for (const y of ys) { k.box(W - 0.072, 0.022, D - 0.036, 0, y, -0.004, k.c, 0.003); if (y > 0.1) for (const s of [-1, 1]) for (const z of [-0.09, 0.09]) k.box(0.012, 0.006, 0.012, s * (W / 2 - 0.042), y - 0.006, z, BRASS, 0.001); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const y0 of [0.5, 0.84, 1.17, 1.5]) if (i < 6) k.box(0.0008, 0.005, 0.005, s * (W / 2 - 0.0362), y0 + i * 0.032, 0.09, IRON, 0.0003).castShadow = false; // 棚板の高さを変えるための穴
  const top = ys.map(y => y + 0.022), x = 0.36;
  for (const s of [-1, 1]) rvBasket(k, 0.325, 0.215, 0.225, s * 0.178, top[0], 0.005, k.f(M('rattan', '#c9a878'), s > 0 ? 1 : 2));
  rvBooks(k, -x, 0.06, top[1], 0.02, 0.285, 31); const p = rvPile(k, 0.22, top[1], 0.02, [[0.225, 0.032, 0.17, 0.04], [0.21, 0.026, 0.16, -0.09], [0.19, 0.022, 0.145, 0.07]], 4); k.lathe([[0, 0], [0.028, 0], [0.043, 0.02], [0.046, 0.045], [0.034, 0.075], [0.018, 0.092], [0.016, 0.115], [0.021, 0.122], [0.017, 0.121], [0.013, 0.11]], k.f(M('gloss', '#8c9a92'), 6), 0.21, p, 0.02);
  rvBooks(k, -x, -0.02, top[2], 0.02, 0.27, 72); rvPlant(k, 0.185, top[2], 0.02, 0.055, 13, 0.13, k.f(M('concrete', '#b77f65'), 1), 2);
  rvFrame(k, 0.17, 0.215, -0.235, top[3], 0.03, k.f(M('wood', '#3a2a20'), 5), 'line'); rvBooks(k, -0.1, x, top[3], 0.02, 0.27, 118);
  rvBooks(k, -x, 0.13, top[4], 0.02, 0.275, 160); k.lathe([[0, 0], [0.04, 0], [0.062, 0.022], [0.07, 0.06], [0.058, 0.1], [0.036, 0.125], [0.036, 0.14], [0.042, 0.146], [0.036, 0.144], [0.03, 0.13]], k.f(M('matte', '#e4ddcf'), 3), 0.25, top[4], 0.02);
}
function rvLow(k) {
  const W = 1, H = 0.6, D = 0.4, back = shade(k.c, -0.1), dark = shade(k.c, -0.05);
  k.box(W, 0.026, D, 0, H - 0.026, 0, k.c, 0.006); k.box(W - 0.07, 0.045, D - 0.07, 0, 0, -0.008, dark, 0.003);
  for (const x of [-0.481, 0, 0.481]) k.box(0.024, H - 0.071, D - 0.022, x, 0.045, -0.004, k.c, 0.003);
  k.box(W - 0.05, 0.52, 0.004, 0, 0.05, -D / 2 + 0.01, shade(k.c, -0.25), 0.001); for (let i = 0; i < 8; i++) k.box(0.1175, 0.52, 0.008, -0.42 + i * 0.12, 0.05, -D / 2 + 0.016, back, 0.0015);
  for (const s of [-1, 1]) { k.box(0.457, 0.022, D - 0.026, s * 0.2405, 0.045, -0.004, k.c, 0.003); k.box(0.457, 0.02, D - 0.04, s * 0.2405, 0.3, -0.008, k.c, 0.003); rvBasket(k, 0.405, 0.195, 0.31, s * 0.2405, 0.067, 0.002, k.f(M('rattan', s > 0 ? '#c9a878' : '#b99768'), s > 0 ? 0 : 1)); }
  const y = 0.32; rvBooks(k, -0.462, -0.1, y, 0.06, 0.225, 7); k.lathe([[0, 0], [0.026, 0], [0.037, 0.02], [0.037, 0.05], [0.024, 0.08], [0.016, 0.1], [0.021, 0.112], [0.016, 0.11], [0.011, 0.098]], k.f(M('gloss', '#6f8088'), 2), -0.055, y, 0.05);
  const p = rvPile(k, 0.135, y, 0.05, [[0.225, 0.034, 0.18, 0.03], [0.21, 0.026, 0.165, -0.07], [0.2, 0.024, 0.15, 0.1]], 2); rvPlant(k, 0.13, p, 0.05, 0.034, 9, 0.07, k.f(M('concrete', '#c7bfb2'), 4), 5); rvBooks(k, 0.27, 0.462, y, 0.06, 0.22, 48);
}
function rvWall(k) {
  const y = -0.12; k.box(0.9, 0.028, 0.195, 0, y - 0.028, 0.1, k.c, 0.004); k.box(0.86, 0.012, 0.01, 0, y - 0.04, 0.012, shade(k.c, -0.08), 0.002);
  for (const s of [-1, 1]) { const x = s * 0.33; k.box(0.022, 0.026, 0.004, x, -0.174, 0.003, BRASS, 0.001); k.box(0.022, 0.004, 0.165, x, y - 0.0322, 0.086, BRASS, 0.001); k.tube([[x, -0.17, 0.006], [x, -0.168, 0.05], [x, -0.158, 0.11], [x, -0.154, 0.16]], 0.0038, BRASS); k.disc(0.0035, 0.003, x, -0.163, 0.006, IRON); }
  rvBooks(k, -0.42, -0.15, y, 0.095, 0.235, 13, 0.165); rvPlant(k, 0.03, y, 0.1, 0.043, 11, 0.085, k.f(M('concrete', '#d5cdc0'), 1), 1); rvFrame(k, 0.15, 0.2, 0.225, y, 0.085, k.f(M('wood', '#5b3a28'), 0), 'shapes');
  k.lathe([[0, 0], [0.03, 0], [0.033, 0.004], [0.033, 0.052], [0.03, 0.055], [0.027, 0.05], [0, 0.046]], k.f(M('gloss', '#8a6a4a'), 2), 0.365, y, 0.11); k.cyl(0.0008, 0.0008, 0.012, 0.365, y + 0.046, 0.11, IRON);
}

// 「花びん」の棚。みぞを彫った花びんにユーカリ、積んだ画集、輪の形の花器、重ねて立てかけた額
ART.rvstones = (x, w, h) => { // 紙を切って積んだような、まるい形
  x.fillStyle = '#efe8db'; x.fillRect(0, 0, w, h); const blob = (cx, cy, a, b, c, s) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI * 2, q = 1 + 0.07 * Math.sin(t * 2 + s) + 0.05 * Math.sin(t * 3 + s * 2); x.lineTo(w * cx + Math.cos(t) * w * a * q, h * cy + Math.sin(t) * h * b * q); } x.fill(); };
  blob(0.5, 0.74, 0.33, 0.115, '#34332f', 1); blob(0.46, 0.54, 0.25, 0.1, '#b5654a', 2.4); blob(0.55, 0.37, 0.19, 0.08, '#cda468', 4); blob(0.49, 0.235, 0.11, 0.06, '#7f8a78', 5.2);
};
// 縦のみぞがある花びん。pts は [半径, 高さ]
const rvFluted = (k, pts, n, dep, col, x, y, z) => { const c = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))), H = pts.at(-1)[1]; return k.add(sheet(['rvfluted', pts.join(), n, dep].join('/'), (u, v) => { const p = c.getPoint(v), a = u * 6.28319, t = Math.min(1, Math.max(0, Math.min(p.y / H * 9, (0.8 - p.y / H) * 7))), r = Math.max(0, p.x - dep * t * (1 - Math.abs(Math.sin(a * n / 2)))); return [-Math.sin(a) * r, p.y, -Math.cos(a) * r]; }, n * 8, 36, 0.4, 0.3), bothSides(col), x, y, z); };
// ユーカリの枝。丸い葉が、向かいあってつく。先ほど小さい
function rvEuca(k, stems, leaf, stem) {
  stems.forEach(pts => k.tube(pts, 0.0016, stem));
  const geo = pick => cached(geoCache, ['rveuca', stems.join('/'), pick].join('/'), () => {
    const P = [], A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
    stems.forEach((pts, si) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', 0.4), n = 9; for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const id = si * 40 + i * 2 + (s > 0), t = 0.3 + 0.7 * i / (n - 1); if (Math.floor(rnd(id + 7) * 3) % 2 !== pick) continue; const o = c.getPoint(t), T = c.getTangent(t), turn = i * 1.35 + si + rnd(id) * 0.5, R = (0.0175 - 0.0085 * i / n) * (0.85 + rnd(id + 3) * 0.3);
      A.set(Math.cos(turn), 0, Math.sin(turn)).multiplyScalar(s); A.addScaledVector(T, -A.dot(T)).normalize().addScaledVector(T, 0.55).normalize(); B.crossVectors(T, A).normalize(); N.crossVectors(A, B); N.z += 0.55 + rnd(id + 11) * 0.5; N.addScaledVector(A, -N.dot(A)).normalize(); B.crossVectors(N, A); // 葉のおもてを、少し部屋のほうへ向ける
     
      const at = (r, a) => { const u = R * 1.12 + Math.cos(a) * R * r, w = Math.sin(a) * R * r * 0.95; return o.clone().addScaledVector(A, u + 0.002).addScaledVector(B, w).addScaledVector(N, (Math.abs(w) * 0.35 - (u / R) ** 2 * R * 0.09)); }, m = 12;
      for (let j = 0; j < m; j++) { const a = j / m * 6.28319, b = (j + 1) / m * 6.28319, q = [at(0, 0), at(0.55, a), at(0.55, b), at(1, a), at(1, b)]; for (const e of [0, 1, 2, 1, 3, 4, 1, 4, 2]) P.push(q[e].x, q[e].y, q[e].z); }
      const f = o.clone().addScaledVector(A, R * 0.2), W = B.clone().multiplyScalar(0.0008); for (const v of [o.clone().add(W), f.clone().add(W), f.clone().sub(W)]) P.push(v.x, v.y, v.z);
    } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return smooth(g);
  });
  [0, 1].forEach(i => k.add(geo(i), bothSides(leaf[i]), 0, 0, 0));
}
function rvVase(k) {
  const y = -0.135; rvTop(k, 1, 0.2, 0.03, 0.014, y - 0.03, k.c, 0, 0.1, 0.004); k.box(0.94, 0.01, 0.012, 0, y - 0.04, 0.01, shade(k.c, -0.1), 0.002);
  // 積んだ画集と、輪の形の花器
  const book = (L, T, D, x, h, turn, col, i, style) => { const g = k.sub(x, h, 0.098, 0, turn), q = g.sub(L / 2, 0, 0); q.g.rotation.z = Math.PI / 2; rvBook(q, 0, 0, 0, T, L, D, k.f(M('matte', col), i), style); };
  book(0.235, 0.03, 0.17, -0.335, y, 0.03, '#b9ad98', 0, 4); book(0.215, 0.022, 0.155, -0.337, y + 0.0302, -0.07, '#9a5a42', 1, 4); book(0.19, 0.026, 0.14, -0.332, y + 0.0524, 0.1, '#ddd5c6', 2, 4);
  const ry = y + 0.0784, blk = k.f(M('matte', '#2e2c2a'), 3), ring = k.sub(-0.335, ry + 0.058, 0.1, 0, 0.3);
  ring.add(cached(geoCache, 'rvring', () => { const g = new THREE.TorusGeometry(0.039, 0.0185, 20, 56); return g; }), paint(blk), 0, 0, 0); ring.lathe([[0, 0], [0.017, 0], [0.017, 0.003], [0.013, 0.008]], blk, 0, -0.058, 0); ring.lathe([[0.012, 0], [0.0095, 0.008], [0.0105, 0.016], [0.0085, 0.016], [0.007, 0.004]], blk, 0, 0.054, 0);
  // みぞの花びんとユーカリ
  const vx = -0.075, vz = 0.1, clay = k.f(M('concrete', '#e6ddcd'), 1);
  rvFluted(k, [[0, 0], [0.03, 0], [0.037, 0.004], [0.053, 0.04], [0.057, 0.075], [0.046, 0.112], [0.026, 0.135], [0.0215, 0.149], [0.026, 0.162], [0.0235, 0.163], [0.018, 0.149], [0.02, 0.134]], 26, 0.0042, clay, vx, y, vz);
  const m = y + 0.15, s = (x1, y1, z1, x2, y2, z2, x3, y3, z3) => [[vx, m - 0.05, vz], [vx + x1 * 0.15, m + 0.012, vz + z1 * 0.15], [vx + x1, m + y1, vz + z1], [vx + x2, m + y2, vz + z2], [vx + x3, m + y3, vz + z3]];
  rvEuca(k, [s(0.022, 0.08, 0.005, 0.065, 0.142, 0.012, 0.125, 0.172, 0.022), s(-0.018, 0.085, -0.012, -0.022, 0.15, -0.015, -0.005, 0.212, -0.012), s(-0.045, 0.06, 0.015, -0.1, 0.092, 0.03, -0.155, 0.088, 0.045), s(0.05, 0.042, 0.025, 0.1, 0.05, 0.045, 0.145, 0.022, 0.06), s(-0.025, 0.035, 0.03, -0.06, 0.035, 0.055, -0.088, 0.002, 0.068)], [M('leaf', '#8b9c88'), M('leaf', '#a3b09a')], M('matte', '#8a6d55'));
  // 重ねた額
  rvFrame(k, 0.18, 0.25, 0.205, y, 0.052, k.f(M('wood', '#b98d5e'), 0), 'line'); rvFrame(k, 0.115, 0.15, 0.3, y, 0.105, k.f(M('wood', '#2d2723'), 2), 'rvstones');
  // こはく色のガラスに入ったろうそくと、しんちゅうの皿
  const cx = 0.418, cz = 0.115; k.lathe([[0, 0], [0.042, 0], [0.047, 0.003], [0.0485, 0.0075], [0.0465, 0.0075], [0.042, 0.0045], [0, 0.004]], BRASS, cx, y, cz); k.lathe([[0, 0], [0.029, 0], [0.032, 0.004], [0.032, 0.058], [0.0305, 0.0595], [0.029, 0.057], [0.0285, 0.046], [0, 0.045]], k.f(M('gloss', '#9a5f2c'), 1), cx, y + 0.0045, cz); k.disc(0.0283, 0.002, cx, y + 0.052, cz, M('matte', '#efe3c8')).rotation.x = 0; k.cyl(0.0009, 0.0009, 0.011, cx, y + 0.052, cz, IRON);
  k.box(0.036, 0.024, 0.0006, cx, y + 0.018, cz + 0.0322, M('matte', '#efe6d4'), 0.0002);
}

// ---------- 引き出しと扉 ----------
// ふちに段のある前板。z は前板の表
function rvFront(k, w, h, x, y, z, col) { k.box(w, h, 0.02, x, y, z - 0.01, col, 0.004); k.box(w - 0.036, h - 0.036, 0.006, x, y + 0.018, z + 0.0012, shade(col, 0.02), 0.003); }
const rvKnob = (k, x, y, z) => { const g = k.sub(x, y, z, Math.PI / 2); g.lathe([[0, 0], [0.013, 0], [0.012, 0.003], [0.0055, 0.006], [0.005, 0.012], [0.0125, 0.018], [0.0135, 0.023], [0.009, 0.0275], [0, 0.0285]], k.c2, 0, 0, 0); };
const rvLeg = (k, x, z, h, col) => k.lathe([[0, 0], [0.012, 0], [0.014, h * 0.1], [0.021, h * 0.7], [0.026, h * 0.8], [0.021, h * 0.86], [0.028, h]], col, x, 0, z);
function rvChest(k) {
  const W = 0.75, H = 0.9, D = 0.42, z = -0.015, F = z + D / 2 - 0.012, dark = shade(k.c, -0.2), dr = shade(k.c, 0.015);
  for (const x of [-1, 1]) for (const q of [-1, 1]) rvLeg(k, x * (W / 2 - 0.055), z + q * (D / 2 - 0.055), 0.12, k.c);
  k.box(W, 0.024, D + 0.012, 0, H - 0.024, z + 0.004, k.c, 0.006); k.box(W - 0.024, 0.014, D - 0.006, 0, H - 0.038, z + 0.002, dr, 0.005);
  k.box(W - 0.04, 0.05, D - 0.02, 0, 0.115, z, k.c, 0.004); k.box(W - 0.1, 0.69, 0.02, 0, 0.165, F - 0.03, dark, 0.002); k.box(W - 0.05, 0.7, 0.012, 0, 0.16, z - D / 2 + 0.018, k.c, 0.002);
  for (const s of [-1, 1]) { k.box(0.026, 0.71, D - 0.03, s * (W / 2 - 0.034), 0.155, z, k.c, 0.003); k.box(0.04, 0.71, 0.022, s * (W / 2 - 0.041), 0.155, F - 0.008, k.c, 0.003); }
  const wide = W - 0.128, hs = [0.205, 0.19, 0.17, 0.125]; let y = 0.169;
  hs.forEach((h, i) => { const two = i === 3; for (const s of two ? [-1, 1] : [0]) { const w = two ? wide / 2 - 0.009 : wide, x = s * (wide / 4 + 0.0045); rvFront(k, w - 0.006, h - 0.014, x, y + 0.004, F + 0.004, dr); for (const q of two ? [0] : [-1, 1]) rvKnob(k, x + q * w * 0.29, y + h / 2 - 0.003, F + 0.008); } if (i < 3) k.box(wide, 0.008, 0.02, 0, y + h - 0.006, F - 0.008, k.c, 0.001); y += h; });
}
function rvWardrobe(k) {
  const W = 1, H = 1.9, D = 0.5, z = -0.02, F = z + D / 2 - 0.01, dark = shade(k.c, -0.2), dr = shade(k.c, 0.015);
  k.box(W, 0.022, D + 0.03, 0, H - 0.022, z + 0.005, k.c, 0.005); k.box(W - 0.024, 0.022, D + 0.012, 0, H - 0.043, z + 0.003, dr, 0.008); k.box(W - 0.05, 0.05, D - 0.008, 0, H - 0.092, z, k.c, 0.003); // 天の段々のかざり
  k.box(W - 0.04, 0.09, D - 0.015, 0, 0, z, k.c, 0.004); k.box(W - 0.028, 0.014, D, 0, 0.088, z, dr, 0.005);
  for (const s of [-1, 1]) { k.box(0.024, H - 0.18, D - 0.03, s * (W / 2 - 0.037), 0.098, z, k.c, 0.003); k.box(0.034, H - 0.18, 0.022, s * (W / 2 - 0.042), 0.098, F - 0.008, k.c, 0.003); }
  k.box(W - 0.06, H - 0.18, 0.012, 0, 0.098, z - D / 2 + 0.02, k.c, 0.002); k.box(W - 0.09, H - 0.19, 0.02, 0, 0.1, F - 0.032, dark, 0.002);
  const inn = W - 0.122, dw = inn / 2, y0 = 0.4, dh = H - 0.092 - y0 - 0.004; k.box(inn, 0.014, 0.022, 0, y0 - 0.016, F - 0.008, k.c, 0.002);
  for (const s of [-1, 1]) {
    const x = s * dw / 2, w = dw - 0.005, st = 0.062; // 扉。かまちの中に、少し下がった鏡板
    for (const q of [-1, 1]) k.box(st, dh, 0.024, x + q * (w - st) / 2, y0, F - 0.004, dr, 0.003);
    const mid = y0 + dh * 0.36; for (const [y, h] of [[y0, 0.075], [mid, 0.06], [y0 + dh - 0.066, 0.066]]) k.box(w - st * 2 + 0.002, h, 0.022, x, y, F - 0.004, dr, 0.002);
    for (const [a, b] of [[y0 + 0.075, mid], [mid + 0.06, y0 + dh - 0.066]]) { k.box(w - st * 2, b - a, 0.008, x, a, F - 0.014, shade(k.c, -0.14), 0.001); k.box(w - st * 2 - 0.044, b - a - 0.044, 0.012, x, a + 0.022, F - 0.0075, k.c, 0.005); }
    const X = s * 0.033, Y = y0 + dh * 0.42; k.box(0.013, 0.12, 0.003, X, Y - 0.06, F + 0.0092, k.c2, 0.001); k.tube([[X, Y - 0.045, F + 0.01], [X, Y - 0.04, F + 0.028], [X, Y, F + 0.033], [X, Y + 0.04, F + 0.028], [X, Y + 0.045, F + 0.01]], 0.0042, k.c2);
    for (const y of [y0 + 0.12, y0 + dh - 0.18]) k.cyl(0.0048, 0.0048, 0.06, s * (inn / 2 + 0.001), y, F + 0.009, k.c2); // ちょうつがい
    rvFront(k, w, 0.262, x, 0.112, F + 0.008, dr); for (const q of [-1, 1]) rvKnob(k, x + q * w * 0.24, 0.245, F + 0.012);
  }
}

// ---------- いす、テーブル ----------
// 太さの変わる丸い棒。pts を通り、rad はそれぞれの点での太さ。flat で平たくできる。両はしは丸く閉じる
function rvLimb(k, pts, rad, col, flat = 1, n = 14) {
  const len = pts.reduce((s, p, i) => i ? s + Math.hypot(...p.map((v, j) => v - pts[i - 1][j])) : 0, 0), curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p).clone()), false, 'catmullrom', 0.5), level = Math.abs(pts.at(-1)[1] - pts[0][1]) < len * 0.5;
  return k.add(sheet(['rvlimb', pts.join(), rad.join(), flat].join('/'), (u, v) => {
    const i = Math.round(v * (n + 4)), t = Math.min(1, Math.max(0, (i - 2) / n)), end = [0, 0.8][i] ?? [0, 0.8][n + 4 - i] ?? 1, T = curve.getTangent(t), p = curve.getPoint(t), A = level ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0); A.addScaledVector(T, -A.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, A), q = t * (rad.length - 1), j = Math.min(rad.length - 2, Math.floor(q)), r = (rad[j] + (rad[j + 1] - rad[j]) * (q - j)) * end, a = u * 6.28319;
    p.addScaledVector(A, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r * flat); return p.toArray();
  }, 14, n + 4, 0.1, +len.toFixed(3)), bothSides(col), 0, 0, 0);
}
// 角の丸い天板。上と下のふちを落とす。r を幅の半分にすると円になる
const rvTop = (k, w, d, h, r, y, col, x = 0, z = 0, bev = 0.007) => k.add(cached(geoCache, ['rvtop', w, d, h, r, bev].join(), () => {
  const s = new THREE.Shape(), W = w / 2 - bev, D = d / 2 - bev, q = Math.min(r - bev, W, D); [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, i]) => s.absarc(a * (W - q), b * (D - q), q, i * Math.PI / 2, (i + 1) * Math.PI / 2, false)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: r > 0.3 ? 32 : 8 }); g.translate(0, 0, bev); g.rotateX(-Math.PI / 2); return meterUV(g);
}), paint(col), x, y, z);
// ろくろで削った棒。木目は長い向きに流す
const rvTurned = (k, pts, col, n = 24) => k.add(cached(geoCache, 'rvturned' + pts.join(), () => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(pts.length * 6), n), uv = g.attributes.uv, y = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, y.getY(i), uv.getX(i) * 0.15); return g; }), bothSides(col), 0, 0, 0);
// 後ろの脚がそのまま背になる、北欧風のいす
function rvChair(k) {
  const wood = k.c, low = shade(k.c, -0.05);
  for (const s of [-1, 1]) {
    rvLimb(k, [[s * 0.21, 0, 0.215], [s * 0.198, 0.22, 0.2], [s * 0.19, 0.44, 0.188]], [0.0125, 0.0185, 0.017], wood);
    rvLimb(k, [[s * 0.2, 0, -0.232], [s * 0.19, 0.24, -0.185], [s * 0.185, 0.46, -0.17], [s * 0.183, 0.66, -0.188], [s * 0.18, 0.85, -0.222]], [0.0125, 0.0175, 0.0185, 0.015, 0.0115], wood);
    k.box(0.02, 0.05, 0.35, s * 0.188, 0.388, 0.01, low, 0.006); rvLimb(k, [[s * 0.203, 0.2, 0.2], [s * 0.199, 0.2, 0], [s * 0.192, 0.2, -0.19]], [0.0085, 0.011, 0.0085], wood);
  }
  k.box(0.36, 0.05, 0.02, 0, 0.388, 0.188, low, 0.006); k.box(0.36, 0.05, 0.02, 0, 0.388, -0.168, low, 0.006);
  // 座面。前が少し広い、布張り
  k.puff(0.45, 0.052, 0.4, 0, 0.422, 0.022, k.c2, { r: 0.024, dep: 0.006, soft: 0.003, pow: 0.4 }); k.tube(rvLoop(0.446, 0.396, 0.035).map(([a, b]) => [+a.toFixed(4), 0.428, +(0.022 + b).toFixed(4)]), 0.0032, shade(k.c2, -0.12), true);
  // 背の板。腰にそって曲がる
  const plank = (key, y, h, W) => k.add(sheet('rvback' + key, (u, v) => { const a = -u * 6.28319, c = Math.cos(a), s = Math.sin(a), e = q => Math.sign(q) * Math.abs(q) ** 0.45, q0 = Math.sin((v - 0.5) * Math.PI), x = q0 * W, end = Math.sqrt(Math.max(0, 1 - Math.max(0, (Math.abs(x) - W + 0.028) / 0.028) ** 2)), hh = Math.max(0, h / 2 - 0.028) * Math.min(1, end * 4) + Math.min(h / 2, 0.028) * end; return [x, y + e(s) * hh, -0.2 - 0.024 * (1 - (x / W) ** 2) + (y - 0.8) * -0.13 + e(c) * 0.0085 * end + e(s) * -0.006]; }, 28, 48, h * 2, W * 2), bothSides(wood), 0, 0, 0);
  plank('a', 0.815, 0.12, 0.226); plank('b', 0.625, 0.045, 0.19);
}
// 丸いスツール。ろくろの脚と、足をかける輪
function rvStool(k) {
  const wood = k.c2; k.cyl(0.172, 0.165, 0.028, 0, 0.352, 0, wood);
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2, g = k.sub(Math.sin(a) * 0.186, 0, Math.cos(a) * 0.186); g.g.rotation.set(-Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17, 'XYZ'); rvTurned(g, [[0.0005, 0], [0.0105, 0.001], [0.012, 0.03], [0.0165, 0.13], [0.0135, 0.15], [0.0185, 0.16], [0.0185, 0.175], [0.0135, 0.185], [0.019, 0.28], [0.0165, 0.365]], wood); }
  k.tube(Array.from({ length: 20 }, (_, i) => [+(Math.sin(i * 0.31416) * 0.157).toFixed(4), 0.166, +(Math.cos(i * 0.31416) * 0.157).toFixed(4)]), 0.0085, wood, true);
  k.add(cached(geoCache, 'rvseatuv', () => { const g = sheet('rvseat', (u, v) => { const a = -u * 6.28319, P = [[0, 0.437], [0.04, 0.4415], [0.1, 0.449], [0.15, 0.4455], [0.18, 0.432], [0.193, 0.41], [0.19, 0.388], [0.176, 0.378], [0.12, 0.376]], q = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), t = q - i, f = (j, n) => P[Math.min(P.length - 1, Math.max(0, j))][n], h = n => { const [A, B, C, D] = [f(i - 1, n), f(i, n), f(i + 1, n), f(i + 2, n)]; return 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t ** 3); }, r = Math.max(0, h(0)), w = Math.sin(Math.min(1, r / 0.19) * Math.PI) * 0.0018 * Math.cos(a * 12); return [Math.sin(a) * r, h(1) + w, Math.cos(a) * r]; }, 72, 40, 1.1, 0.34), q = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const l = Math.hypot(q.getX(i), q.getZ(i)) || 1, s = (l + Math.max(0, 0.44 - q.getY(i)) * (q.getY(i) < 0.44 ? 0.9 : 0)) / l; uv.setXY(i, q.getX(i) * s, q.getZ(i) * s); } return g; }), bothSides(k.c), 0, 0, 0); // 布目がまん中でつぶれないように、上から見た向きで貼る
  k.tube(Array.from({ length: 24 }, (_, i) => [+(Math.sin(i * 0.2618) * 0.1905).toFixed(4), 0.394, +(Math.cos(i * 0.2618) * 0.1905).toFixed(4)]), 0.0036, shade(k.c, -0.12), true); k.ball(0.014, 0, 0.4385, 0, shade(k.c, -0.05), 1, 0.45, 1);
}
// 引き出しが3つのつくえ
function rvDesk(k) {
  const W = 1.25, D = 0.6, dr = shade(k.c, 0.015), low = shade(k.c, -0.05), dark = shade(k.c, -0.2);
  rvTop(k, W, D, 0.026, 0.022, 0.694, k.c);
  for (const s of [-1, 1]) { for (const q of [-1, 1]) { k.box(0.044, 0.125, 0.044, s * (W / 2 - 0.055), 0.57, q * (D / 2 - 0.055), k.c, 0.005); rvLimb(k, [[s * (W / 2 - 0.045), 0, q * (D / 2 - 0.045)], [s * (W / 2 - 0.05), 0.3, q * (D / 2 - 0.05)], [s * (W / 2 - 0.055), 0.59, q * (D / 2 - 0.055)]], [0.0115, 0.017, 0.0215], k.c); } k.box(0.02, 0.112, D - 0.14, s * (W / 2 - 0.05), 0.582, 0, low, 0.003); }
  k.box(W - 0.14, 0.112, 0.018, 0, 0.582, -(D / 2 - 0.05), low, 0.003); k.box(W - 0.14, 0.012, D - 0.1, 0, 0.574, 0, low, 0.003); k.box(W - 0.14, 0.012, 0.022, 0, 0.682, D / 2 - 0.048, k.c, 0.002); k.box(W - 0.16, 0.1, 0.01, 0, 0.584, D / 2 - 0.075, dark, 0.001);
  const w = (W - 0.154) / 3; for (const i of [-1, 0, 1]) { const x = i * w; k.box(w - 0.007, 0.088, 0.02, x, 0.59, D / 2 - 0.053, dr, 0.004); const h = k.sub(x, 0.634, D / 2 - 0.043); h.tube([[-0.04, 0, 0], [-0.04, 0.001, 0.014], [-0.03, 0, 0.0205], [0, 0, 0.0215], [0.03, 0, 0.0205], [0.04, 0.001, 0.014], [0.04, 0, 0]], 0.0038, k.c2); for (const s of [-1, 1]) h.disc(0.0085, 0.003, s * 0.04, 0, 0.0012, k.c2); if (i < 1) k.box(0.01, 0.098, 0.02, x + w / 2, 0.584, D / 2 - 0.056, k.c, 0.001); }
}
// 角の丸いローテーブル。天板の下に、細い棒の棚
function rvLowTable(k) {
  const low = shade(k.c, -0.05); rvTop(k, 1, 0.6, 0.026, 0.13, 0.334, k.c, 0, 0, 0.009);
  for (const s of [-1, 1]) { for (const q of [-1, 1]) rvLimb(k, [[s * 0.425, 0, q * 0.245], [s * 0.4, 0.17, q * 0.22], [s * 0.375, 0.337, q * 0.196]], [0.0115, 0.0185, 0.021], k.c); k.box(0.02, 0.036, 0.36, s * 0.375, 0.3, 0, low, 0.005); rvLimb(k, [[s * 0.391, 0.222, -0.212], [s * 0.391, 0.222, 0], [s * 0.391, 0.222, 0.212]], [0.009, 0.012, 0.009], k.c); }
  for (const q of [-1, 1]) k.box(0.73, 0.036, 0.02, 0, 0.3, q * 0.18, low, 0.005);
  for (let i = 0; i < 8; i++) k.rod([-0.391, 0.222, -0.154 + i * 0.044], [0.391, 0.222, -0.154 + i * 0.044], 0.0055, k.c);
}
// 一本脚のまるテーブル。足は、いすの入らない斜めの向きに出す
function rvRound(k) {
  const low = shade(k.c, -0.05); rvTop(k, 1, 1, 0.03, 0.5, 0.67, k.c, 0, 0, 0.01); k.cyl(0.2, 0.17, 0.028, 0, 0.643, 0, low);
  for (const r of [0.4, -0.4]) k.box(0.62, 0.03, 0.055, 0, 0.641, 0, low, 0.006).rotation.y = Math.PI / 4 * Math.sign(r);
  rvTurned(k, [[0.0005, 0.115], [0.034, 0.116], [0.046, 0.13], [0.058, 0.16], [0.058, 0.22], [0.041, 0.25], [0.05, 0.262], [0.05, 0.274], [0.036, 0.29], [0.043, 0.36], [0.055, 0.44], [0.05, 0.52], [0.036, 0.57], [0.047, 0.585], [0.047, 0.598], [0.038, 0.61], [0.07, 0.645]], k.c, 40);
  for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, (i + 0.5) * Math.PI / 2); rvLimb(g, [[0, 0.195, 0.03], [0, 0.185, 0.11], [0, 0.125, 0.21], [0, 0.05, 0.29], [0, 0.019, 0.355]], [0.036, 0.032, 0.026, 0.021, 0.018], k.c, 0.75, 20); }
}

// ---------- ベッド ----------
// マットレスに沿ってたれる布。(X, Z) は広げた布の上の位置、lift は浮かせる高さ。両わきと足もとは、角を丸めて下へ落ちる
const RV_BED = { r: 0.045, L: 0.265, y: 0.464, end: 0.9 };
const rvPuffy = (X, Z) => { const n = vnoise(X * 2.6 + 40, Z * 2.2 + 40, 999, 999, 71), m = 1 - Math.abs(vnoise(X * 7 + Z * 3 + 60, Z * 9 - X * 3 + 60, 999, 999, 72) * 2 - 1), f = 1 - Math.abs(vnoise(X * 15 - Z * 5 + 80, Z * 13 + X * 8 + 80, 999, 999, 73) * 2 - 1); return 0.004 + 0.009 * n + 0.0028 * m ** 3 + 0.0008 * f ** 4; };
function rvDrape(w, X, Z, lift) {
  const { r, L, y, end } = RV_BED, a = w / 2 - 0.095, ox = Math.max(0, Math.abs(X) - a) * Math.sign(X), oz = Math.max(0, Z - end), m = Math.max(Math.abs(ox), oz), h = Math.hypot(ox, oz) || 1, x = Math.max(-a, Math.min(a, X)), z = Math.min(end, Z), ang = Math.min(Math.PI / 2, m / r), R = r + lift, down = Math.max(0, m - r * 1.5708), t = down / (L - r * 1.5708), P = Math.abs(ox) > oz ? Z : X, calm = 1 - Math.min(Math.abs(ox), oz) / (m || 1);
  let out = R * Math.sin(ang) + calm * t * (0.0035 * Math.sin(P * 13 + Math.sin(P * 6) * 2 + Math.sign(ox)) + 0.0008 * Math.sin(P * 31)) - 0.011 * Math.max(0, (t - 0.86) / 0.14) ** 2; out = Math.min(out, 0.092);
  return [x + ox / h * out, y + lift - R * (1 - Math.cos(ang)) - down, z + oz / h * out];
}
function rvPillow(k, w, h, t, col, key) {
  const side = q => sheet(['rvpillow', w, h, t, key, q].join(), (u, v) => {
    const a = (1 - u * 2) * q, b = v * 2 - 1, x = a * w / 2 * (1 - 0.045 * (1 - b * b)), z = b * h / 2 * (1 - 0.06 * (1 - a * a)), e = Math.max(0, 1 - Math.abs(a / 0.93) ** 3.2) ** 0.55 * Math.max(0, 1 - Math.abs(b / 0.9) ** 3) ** 0.55, ray = 1 - Math.abs(vnoise(Math.atan2(b, a) * 5 + 30, Math.hypot(a, b) * 2.2 + 30 + key, 999, 999, 80 + key) * 2 - 1);
    return [x, q * (0.0014 + e * (t / 2 + 0.012 * (vnoise(a * 2.4 + 50, b * 2.4 + 50 + key, 999, 999, 84) - 0.5) - 0.0035 * ray ** 3 * Math.min(1, Math.hypot(a, b) * 1.6))), z];
  }, 36, 28, w, h);
  for (const q of [1, -1]) k.add(side(q), bothSides(col), 0, 0, 0);
}
function rvBed(k, w, pillows) {
  const wood = k.c2, low = shade(k.c2, -0.05), X = w / 2, cane = M('rattan', '#d8bd8c'), { L, end } = RV_BED;
  // 頭の板。木のわくに、編んだ籐
  for (const s of [-1, 1]) { k.box(0.05, 0.845, 0.042, s * (X - 0.026), 0.035, -0.972, wood, 0.008); rvLimb(k, [[s * (X - 0.026), 0, -0.972], [s * (X - 0.026), 0.06, -0.972]], [0.013, 0.02], wood); }
  k.box(w, 0.042, 0.048, 0, 0.858, -0.972, wood, 0.014); k.box(w - 0.09, 0.05, 0.03, 0, 0.42, -0.972, wood, 0.005); k.box(w - 0.09, 0.38, 0.008, 0, 0.475, -0.975, cane, 0.002);
  const parts = pillows.length * 2; for (let i = 1; i < parts; i++) k.box(0.026, 0.4, 0.026, -(X - 0.05) + (w - 0.1) * i / parts, 0.465, -0.972, wood, 0.005);
  // わくと脚
  for (const s of [-1, 1]) { k.box(0.028, 0.115, 1.88, s * (X - 0.086), 0.185, -0.01, wood, 0.007); rvLimb(k, [[s * (X - 0.115), 0, 0.875], [s * (X - 0.12), 0.1, 0.87], [s * (X - 0.125), 0.21, 0.865]], [0.0145, 0.02, 0.026], wood); }
  k.box(w - 0.145, 0.115, 0.028, 0, 0.185, 0.926, wood, 0.007); k.box(w - 0.19, 0.02, 1.84, 0, 0.255, -0.01, low, 0.003); if (w > 1.2) k.box(0.05, 0.255, 0.05, 0, 0, 0.1, low, 0.005);
  // マットレス。シーツでくるんである
  k.puff(w - 0.15, 0.186, 1.87, 0, 0.272, -0.005, k.c3, { r: 0.045, dep: 0, soft: 0.003 });
  for (const [i, x] of pillows.entries()) { const g = k.sub(x, 0.52, -0.735, 0.2, i ? -0.05 : 0.04); rvPillow(g, w > 1.2 ? 0.62 : 0.66, 0.4, 0.135, shade(k.c3, 0.03), i + 1); }
  // かけぶとん。頭のほうは折り返して、シーツと同じ色のうらを見せる
  const a = X - 0.095, nx = w > 1.2 ? 96 : 76; k.add(sheet('rvduvet' + w, (u, v) => { const x = (1 - u * 2) * (a + L), z = -0.3 + v * (end + L + 0.3); return rvDrape(w, x, z, rvPuffy(x, z)); }, nx, 92, w + 0.4, 1.5), bothSides(k.c), 0, 0, 0);
  const path = [[-0.05, 0.001], [-0.062, 0.013], [-0.09, 0.019], [-0.17, 0.021], [-0.25, 0.021], [-0.315, 0.017], [-0.338, 0.006], [-0.336, -0.012], [-0.3, -0.018]];
  k.add(sheet('rvfold' + w, (u, v) => { const x = (u * 2 - 1) * (a + L + 0.006), q = v * (path.length - 1), i = Math.min(path.length - 2, Math.floor(q)), t = q - i, z = path[i][0] + (path[i + 1][0] - path[i][0]) * t, up = path[i][1] + (path[i + 1][1] - path[i][1]) * t; return rvDrape(w, x, z + 0.002 * Math.sin(x * 5), up + rvPuffy(x, z)); }, nx, 24, w + 0.4, 0.34), bothSides(k.c3), 0, 0, 0);
}

// ---------- 明かり ----------
// 布や紙のかさ。r0 が上、r1 が下の半径。folds を付けると、ひだになる。内側も見えるように両面で描く
const rvShade = (k, r0, r1, h, y, col, folds = 0) => k.lampshade(k.add(sheet(['rvshade', r0, r1, h, folds].join(), (u, v) => { const a = u * 6.28319, r = r1 + (r0 - r1) * v, q = r * (1 + (folds ? 0.05 * Math.abs(Math.sin(a * folds / 2)) - 0.036 : 0)); return [Math.sin(a) * q, v * h, Math.cos(a) * q]; }, folds ? folds * 6 : 64, 6, (r0 + r1) * 3.1416, h), bothSides(col), 0, y, 0), col, folds ? 0.85 : 1.25);
const rvHoop = (k, r, t, y, col) => k.add(cached(geoCache, ['rvhoop', r, t].join(), () => { const g = new THREE.TorusGeometry(r, t, 8, 56); g.rotateX(Math.PI / 2); return g; }), paint(col), 0, y, 0);
// 木の三脚に、麻のかさ
function rvFloorLamp(k) {
  const wood = k.c2;
  for (let i = 0; i < 3; i++) { const g = k.sub(0, 0, 0, 0, i * 2.0944 + 0.35); rvLimb(g, [[0, 0.012, 0.172], [0, 0.35, 0.123], [0, 0.72, 0.069], [0, 1.02, 0.026]], [0.0095, 0.0145, 0.0165, 0.0125], wood); g.ball(0.0105, 0, 0.009, 0.1725, BRASS, 1, 0.85, 1); g.disc(0.007, 0.02, 0, 0.965, 0.047, BRASS); }
  k.lathe([[0.001, 0.93], [0.02, 0.932], [0.022, 0.945], [0.022, 0.99], [0.03, 1.0], [0.03, 1.018], [0.014, 1.03], [0.011, 1.05], [0.001, 1.052]], BRASS, 0, 0, 0); k.cyl(0.0075, 0.0075, 0.2, 0, 1.04, 0, BRASS); // 三本の脚を束ねる金具と、上へのびる軸
  k.cyl(0.017, 0.014, 0.05, 0, 1.225, 0, BRASS); k.cyl(0.0155, 0.0155, 0.016, 0, 1.275, 0, M('matte', '#ece6da')); k.glow(k.ball(0.034, 0, 1.33, 0, OPAL, 1, 1.2, 1), '#ffe2b0', 2.2);
  rvShade(k, 0.145, 0.195, 0.285, 1.235, k.c); for (const [r, y] of [[0.1455, 1.52], [0.1955, 1.236]]) rvHoop(k, r, 0.0034, y, shade(k.c, -0.08)).castShadow = false;
  for (let i = 0; i < 3; i++) { const a = i * 2.0944; k.rod([0, 1.505, 0], [Math.sin(a) * 0.145, 1.515, Math.cos(a) * 0.145], 0.0018, BRASS); } for (const s of [-1, 1]) k.tube([[s * 0.012, 1.262, 0], [s * 0.046, 1.3, 0], [s * 0.05, 1.38, 0], [s * 0.032, 1.46, 0], [0, 1.505, 0]], 0.0018, BRASS); // かさを支える針金
  k.lathe([[0.001, 1.5], [0.007, 1.503], [0.004, 1.514], [0.009, 1.524], [0.0095, 1.534], [0.004, 1.545], [0.001, 1.548]], BRASS, 0, 0, 0);
  k.rod([0.02, 1.245, 0.012], [0.055, 1.24, 0.03], 0.0015, BRASS); k.rod([0.055, 1.24, 0.03], [0.055, 1.165, 0.03], 0.0009, BRASS); k.ball(0.0062, 0.055, 1.16, 0.03, BRASS, 1, 1.3, 1); // 引きひも
}
// 焼き物の台と、ひだのあるかさ
function rvDeskLamp(k) {
  k.lathe([[0.001, 0], [0.062, 0], [0.066, 0.004], [0.064, 0.012], [0.056, 0.016], [0.001, 0.017]], M('wood', '#5b3a28'), 0, 0, 0);
  k.lathe([[0.001, 0.016], [0.04, 0.016], [0.044, 0.022], [0.057, 0.05], [0.0645, 0.084], [0.06, 0.12], [0.043, 0.152], [0.025, 0.172], [0.0195, 0.188], [0.021, 0.2], [0.001, 0.201]], k.c2, 0, 0, 0);
  k.lathe([[0.001, 0.198], [0.019, 0.198], [0.021, 0.203], [0.012, 0.209], [0.0085, 0.216], [0.0085, 0.232], [0.014, 0.237], [0.014, 0.262], [0.001, 0.264]], BRASS, 0, 0, 0); k.glow(k.ball(0.021, 0, 0.29, 0, OPAL, 1, 1.25, 1), '#ffe2b0', 2.2);
  rvShade(k, 0.064, 0.106, 0.15, 0.246, k.c, 44); for (const [r, y] of [[0.0645, 0.3955], [0.1065, 0.2465]]) rvHoop(k, r, 0.0028, y, shade(k.c, -0.1)).castShadow = false;
  for (const s of [-1, 1]) { k.rod([0, 0.392, 0], [s * 0.064, 0.394, 0], 0.0014, BRASS); k.tube([[s * 0.01, 0.262, 0], [s * 0.03, 0.282, 0], [s * 0.031, 0.33, 0], [s * 0.018, 0.375, 0], [0, 0.392, 0]], 0.0014, BRASS); }
  k.lathe([[0.001, 0.39], [0.0055, 0.392], [0.003, 0.399], [0.0068, 0.406], [0.0068, 0.412], [0.001, 0.419]], BRASS, 0, 0, 0);
  k.rod([0.012, 0.25, 0.01], [0.034, 0.247, 0.028], 0.0012, BRASS); k.rod([0.034, 0.247, 0.028], [0.034, 0.205, 0.028], 0.0008, BRASS); k.ball(0.0045, 0.034, 0.202, 0.028, BRASS, 1, 1.3, 1);
}
// クレーターのある月。でこぼこと、海の暗いもようは、同じ計算から作る
const rvCraters = Array.from({ length: 70 }, (_, i) => { const y = 1 - 2 * rnd(i + 0.3), a = rnd(i + 0.7) * 6.28319, q = Math.sqrt(1 - y * y); return [Math.sin(a) * q, y, Math.cos(a) * q, 0.05 + 0.24 * rnd(i + 0.9) ** 3]; });
const rvMoonAt = (u, v) => { const a = u * 6.28319, b = (v - 0.5) * Math.PI, X = Math.sin(a) * Math.cos(b), Y = Math.sin(b), Z = Math.cos(a) * Math.cos(b); let h = 0, ring = 0; for (const [x, y, z, r] of rvCraters) { const c = X * x + Y * y + Z * z; if (c < 0.9) continue; const d = Math.acos(Math.min(1, c)) / r; if (d < 1.5) { const w = Math.min(1, r / 0.12); h += w * (d < 0.8 ? -0.5 + 0.35 * (d / 0.8) ** 4 : 0.75 * Math.exp(-(((d - 1) / 0.17) ** 2))); ring += w * Math.exp(-(((d - 1) / 0.13) ** 2)); } } return [X, Y, Z, h, ring, fbm(u * 6, v * 3 + 7, 6, 999, 4, 640)]; };
ART.rvmoon = (x, w, h) => { const im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [, , , d, ring, n] = rvMoonAt((i + 0.5) / w, 1 - (j + 0.5) / h), sea = Math.max(0, Math.min(1, (n - 0.5) * 6)), g = 238 - sea * 72 + Math.max(-1, Math.min(0, d)) * 34 + Math.min(1, ring) * 16 + (vnoise(i / 5, j / 5, 999, 999, 641) - 0.5) * 16, o = (j * w + i) * 4; im.data[o] = Math.min(255, g + 4); im.data[o + 1] = Math.min(255, g); im.data[o + 2] = Math.min(255, g - 8); im.data[o + 3] = 255; } x.putImageData(im, 0, 0); };
const rvMoonPaint = (c, on) => cached(matCache, ['rvmoon', c, on, REAL].join(), () => { const t = picturePaint('rvmoon', 768, 384, ART.rvmoon).map, m = new THREE.MeshStandardMaterial({ map: t, color: c, roughness: 0.95 }); if (on) { m.emissive.set(on); m.emissiveMap = t; m.emissiveIntensity = REAL ? 1.15 : 0.95; } m.userData.env = 1; m.envMapIntensity = envPower; realMats.push(m); return m; });
function rvMoon(k) {
  const R = 0.118, y = 0.155, c = hexOf(k.c), m = k.add(sheet('rvmoon', (u, v) => { const [X, Y, Z, h] = rvMoonAt(u, v), r = R + h * 0.0021; return [X * r, Y * r, Z * r]; }, 128, 80, 1, 1), rvMoonPaint(c, k.lit && (k.tint ? hotOf(k.tint) : c)), 0, y, 0); if (k.lit) m.castShadow = false; m.rotation.y = 0.5;
  m.geometry = cached(geoCache, 'rvmoonuv', () => { const g = m.geometry.clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); return g; });
  rvHoop(k, 0.064, 0.0068, 0.048, k.c2); for (let i = 0; i < 3; i++) rvLimb(k.sub(0, 0, 0, 0, i * 2.0944 + 0.5), [[0, 0.001, 0.086], [0, 0.024, 0.074], [0, 0.05, 0.075], [0, 0.076, 0.096], [0, 0.098, 0.111]], [0.0062, 0.0078, 0.0088, 0.0066, 0.0045], k.c2); // 月を受ける、三本足の台
}
// 引き出しと持ち手のある、四角いあんどん
function rvAndon(k) {
  const w = k.c2, P = 0.152, lo = 0.175, hi = 0.618, thin = (...a) => { k.box(...a).castShadow = false; };
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.022, 0.64, 0.022, x * P, 0, z * P, w, 0.003);
  for (const y of [0.042, lo - 0.018, hi]) for (const s of [-1, 1]) { k.box(P * 2 - 0.02, 0.018, 0.018, 0, y, s * P, w, 0.002); k.box(0.018, 0.018, P * 2 - 0.02, s * P, y, 0, w, 0.002); }
  k.box(P * 2 - 0.008, 0.1, P * 2 - 0.012, 0, 0.056, -0.002, shade(w, -0.04), 0.002); k.box(P * 2 - 0.034, 0.09, 0.012, 0, 0.062, P - 0.004, shade(w, 0.03), 0.003); k.box(P * 2, 0.008, P * 2, 0, lo - 0.012, 0, w, 0.002); // 下の箱と引き出し
  k.disc(0.011, 0.003, 0, 0.116, P + 0.003, IRON); k.add(cached(geoCache, 'rvpull', () => new THREE.TorusGeometry(0.0135, 0.0019, 6, 28)), paint(IRON), 0, 0.103, P + 0.006);
  for (const s of [-1, 1]) for (const side of [0, 1]) { // 紙と、細い桟
    const a = side ? [0.002, hi - lo, P * 2 - 0.022, s * (P - 0.004), lo, 0] : [P * 2 - 0.022, hi - lo, 0.002, 0, lo, s * (P - 0.004)]; k.lampshade(k.box(...a, k.c, 0.0005), k.c, 1.15);
    const bar = (len, t, q, y) => side ? thin(0.0065, t, len, s * (P + 0.001), y, q, w, 0.001) : thin(len, t, 0.0065, q, y, s * (P + 0.001), w, 0.001); for (const q of [-0.048, 0.048]) side ? thin(0.006, hi - lo, 0.0065, s * (P + 0.0004), lo, q, w, 0.001) : thin(0.0065, hi - lo, 0.006, q, lo, s * (P + 0.0004), w, 0.001); for (const y of [0.255, 0.37, 0.485, 0.553]) bar(P * 2 - 0.02, 0.0065, 0, y);
  }
  for (const s of [-1, 1]) rvLimb(k, [[s * P, 0.61, 0], [s * P, 0.655, 0], [s * (P - 0.012), 0.683, 0]], [0.0085, 0.008, 0.007], w); rvLimb(k, [[-P + 0.008, 0.684, 0], [0, 0.692, 0], [P - 0.008, 0.684, 0]], [0.0066, 0.0085, 0.0066], w); // 持ち手
  k.lampshade(k.box(P * 2 - 0.02, 0.002, P * 2 - 0.02, 0, hi + 0.004, 0, k.c, 0.0005), k.c, 1); for (const q of [-0.05, 0.05]) { thin(P * 2 - 0.02, 0.006, 0.0065, 0, hi + 0.006, q, w, 0.001); thin(0.0065, 0.006, P * 2 - 0.02, q, hi + 0.0062, 0, w, 0.001); } // 上からも、紙ごしの明かりが見える
}
const rvBlown = (k, pts, mat) => k.add(cached(geoCache, 'rvblown' + pts.join(), () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p)).reverse()).getPoints(pts.length * 2), 18)), mat, 0, 0, 0); // 小さな電球
// 電球のガーランド。黒いコードと、中の光る線が見える電球
function rvGarland(k) {
  const z = 0.032, at = t => { const s = t * 2 % 1; return [(t - 0.5) * 1.69, 0.135 - 0.165 * 4 * s * (1 - s)]; }, cord = M('matte', '#26241f');
  for (const o of [0, 1]) k.tube(Array.from({ length: 21 }, (_, i) => { const [x, y] = at(Math.min(0.99999, (i + o * 20) / 40) + (i === 20 && !o ? -0.00001 : 0)); return [+x.toFixed(4), +y.toFixed(4), z]; }), 0.0032, cord);
  for (const x of [-0.845, 0, 0.845]) { k.disc(0.009, 0.004, x, 0.143, 0.002, BRASS); k.tube([[x, 0.143, 0.003], [x, 0.143, 0.02], [x, 0.132, 0.03], [x, 0.129, 0.038], [x, 0.14, 0.043]], 0.0022, BRASS); } // かべのフック
  k.tube([[-0.845, 0.133, z], [-0.858, 0.1, 0.026], [-0.862, 0.02, 0.016], [-0.86, -0.075, 0.012]], 0.0028, cord); k.box(0.02, 0.032, 0.016, -0.86, -0.105, 0.012, cord, 0.004); for (const s of [-1, 1]) k.box(0.0015, 0.014, 0.005, -0.86 + s * 0.005, -0.118, 0.012, BRASS, 0.0004);
  for (let i = 0; i < 10; i++) { const [x, y] = at((i + 0.5) / 10), b = k.sub(x, y, z); b.g.rotation.z = (rnd(i + 4) - 0.5) * 0.16;
    b.cyl(0.0048, 0.0075, 0.008, 0, -0.01, 0, cord); b.cyl(0.0095, 0.0085, 0.026, 0, -0.035, 0, cord); b.cyl(0.0078, 0.0078, 0.006, 0, -0.04, 0, BRASS);
    b.glow(rvBlown(b, [[0.0074, -0.038], [0.009, -0.046], [0.0185, -0.062], [0.0225, -0.078], [0.0195, -0.094], [0.01, -0.1045], [0.0005, -0.1065]], REAL ? GLASS : glassToy()), k.c, 1.5).castShadow = false; if (k.lit) continue; // 光っている間は、中の線は見えない
    rvBlown(b, [[0.0005, -0.046], [0.004, -0.05], [0.0085, -0.066], [0.0095, -0.08], [0.0055, -0.091], [0.0005, -0.093]], bothSides(k.c)); }
}

// ---------- 壁とドア ----------
// 四角くまわるモールディング。prof は外から内への [ふちからの距離, 高さ]。同じ点を2回書くと、そこが角になる
const rvMould = (k, w, h, prof, col, x = 0, y = 0, z = 0) => { for (let i = 0; i < 4; i++) { const [L, H] = i % 2 ? [h / 2, w / 2] : [w / 2, h / 2], key = ['rvmould', L, H, prof.join()].join('/'), g = k.add(cached(geoCache, key, () => { const q = sheet(key, (u, v) => { const [o, z] = prof[Math.round(v * (prof.length - 1))]; return [(1 - u * 2) * (L - o), H - o, z]; }, 1, prof.length - 1, L * 2, prof.length * 0.006).clone(), uv = q.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getY(j), uv.getX(j)); return q; }), paint(col), x, y, z); g.rotation.z = i * Math.PI / 2; } }; // 木目は長い向きに流す
// 枠と鏡板でできたドア。y は中心から
function rvDoor(k) {
  const W = 0.9, H = 2.05, c = k.c, f = k.c2, lw = 0.75, bot = -1.018, top = 0.94, z = 0.042;
  k.box(W - 0.04, H - 0.03, 0.018, 0, -H / 2, 0.009, shade(c, -0.25), 0.001);
  const cas = 0.072; for (const s of [-1, 1]) { k.box(cas, H - cas, 0.034, s * (W - cas) / 2, -H / 2, 0.017, f, 0.003); k.box(0.02, H - cas - 0.01, 0.045, s * ((W - 0.022) / 2), -H / 2, 0.0225, f, 0.005); k.box(0.01, H - cas, 0.04, s * (W / 2 - cas + 0.006), -H / 2, 0.02, shade(f, -0.05), 0.003); } k.box(W, cas, 0.036, 0, H / 2 - cas, 0.018, f, 0.003); k.box(W, 0.02, 0.05, 0, H / 2 - 0.02, 0.025, f, 0.005); k.box(W - cas * 2 + 0.014, 0.01, 0.04, 0, H / 2 - cas - 0.004, 0.02, shade(f, -0.05), 0.003);
  k.box(lw + 0.004, 0.012, 0.056, 0, -H / 2, 0.028, shade(f, -0.12), 0.003); // くつずり
  const st = 0.108, cx = 0.045, rows = [[bot, 0.2], [-0.205, 0.15], [top - 0.115, 0.115]];
  for (const s of [-1, 1]) k.box(st, top - bot, 0.034, s * (lw - st) / 2, bot, z - 0.017, c, 0.002); for (const [y, h] of rows) k.box(lw - st * 2 + 0.002, h, 0.0335, 0, y, z - 0.0172, c, 0.0015);
  const pw = (lw - st * 2 - cx * 2) / 2; for (const [a, b] of [[bot + 0.2, -0.205], [-0.055, top - 0.115]]) { k.box(cx * 2, b - a, 0.033, 0, a, z - 0.0174, c, 0.0015);
    for (const s of [-1, 1]) { const x = s * (cx + pw / 2), h = b - a, y = (a + b) / 2; k.box(pw, h, 0.006, x, a, z - 0.026, c, 0.001); rvMould(k, pw + 0.002, h + 0.002, [[0, -0.002], [0.002, 0.0035], [0.006, 0.0035], [0.009, 0.0005], [0.009, 0.0005], [0.013, -0.006], [0.019, -0.0095], [0.019, -0.0095], [0.022, -0.02]], c, x, y, z); rvMould(k, pw - 0.05, h - 0.05, [[0, -0.023], [0, -0.0225], [0, -0.0225], [0.028, -0.011], [0.028, -0.011], [0.03, -0.009], [0.03, -0.009]], c, x, y, z); k.box(pw - 0.108, h - 0.108, 0.006, x, a + 0.054, z - 0.012, c, 0.001); } }
  // 取っ手と、かぎ穴と、ちょうつがい
  const X = 0.32, Y = -0.075; k.box(0.044, 0.215, 0.006, X, Y - 0.125, z + 0.003, BRASS, 0.0028); k.box(0.034, 0.203, 0.003, X, Y - 0.119, z + 0.0066, BRASS, 0.0014); for (const y of [Y + 0.074, Y - 0.108]) k.ball(0.0038, X, y, z + 0.008, BRASS, 1, 1, 0.5);
  k.disc(0.0175, 0.006, X, Y + 0.02, z + 0.01, BRASS); k.rod([X, Y + 0.02, z + 0.008], [X, Y + 0.02, z + 0.05], 0.0078, BRASS); rvLimb(k, [[X + 0.006, Y + 0.021, z + 0.052], [X - 0.03, Y + 0.024, z + 0.054], [X - 0.075, Y + 0.02, z + 0.052], [X - 0.112, Y + 0.013, z + 0.046]], [0.0088, 0.0092, 0.0076, 0.0066], BRASS);
  k.disc(0.0048, 0.002, X, Y - 0.062, z + 0.0086, IRON); k.box(0.0042, 0.016, 0.002, X, Y - 0.08, z + 0.0086, IRON, 0.0006); for (const y of [-0.8, 0, 0.74]) { k.cyl(0.0068, 0.0068, 0.088, -lw / 2 - 0.004, y - 0.044, z + 0.002, BRASS); for (const q of [-1, 1]) k.ball(0.0066, -lw / 2 - 0.004, y + q * 0.046, z + 0.002, BRASS); }
}
ART.rvlake = (x, w, h) => { // 朝の山と湖。筆のあとを重ねる
  const mix = (a, b, t) => { const q = i => parseInt(a.slice(i, i + 2), 16) + (parseInt(b.slice(i, i + 2), 16) - parseInt(a.slice(i, i + 2), 16)) * Math.max(0, Math.min(1, t)); return [q(1), q(3), q(5)]; };
  const far = u => 0.4 - 0.2 * Math.exp(-(((u - 0.62) / 0.13) ** 2)) - 0.11 * Math.exp(-(((u - 0.4) / 0.1) ** 2)) - 0.07 * Math.exp(-(((u - 0.86) / 0.09) ** 2)) + (fbm(u * 22, 3, 999, 999, 3, 660) - 0.5) * 0.05, wood = u => 0.485 - 0.07 * Math.exp(-(((u - 0.02) / 0.22) ** 2)) - 0.035 * Math.exp(-(((u - 1) / 0.2) ** 2)) + (fbm(u * 40, 9, 999, 999, 2, 661) - 0.5) * 0.03, shore = 0.535, bank = u => 0.86 - 0.1 * Math.exp(-(((u - 0.02) / 0.3) ** 2)) + Math.sin(u * 7) * 0.012;
  const land = (u, v) => { if (v < far(u)) { const c = fbm(u * 3 + 3, v * 11 + 5, 999, 999, 3, 662); return c > 0.52 ? mix('#edd9c6', '#fbf0de', (c - 0.52) * 7) : mix('#8fb0c6', '#f1dcc0', v / 0.42); } if (v < wood(u)) { const d = (v - far(u)) * 7, lit = fbm(u * 26 + v * 14, v * 20, 999, 999, 3, 663); return d < 0.5 + (lit - 0.5) && v < 0.37 ? mix('#cfd8de', '#fbf4e8', (lit - 0.3) * 2.4) : mix('#8399ac', '#a9b7b4', (v - 0.3) * 4 + (lit - 0.5)); } return mix('#5d7a63', '#3f5d4c', (v - wood(u)) * 12 + rnd(Math.floor(u * 90)) * 0.5); };
  const at = (u, v) => { if (v < shore) return land(u, v); if (v < bank(u)) { const d = v - shore, [r, g, b] = land(u + Math.sin(v * 120) * 0.004, Math.max(0.02, shore - d * 1.45)), t = 0.24 + d * 0.5; return [r + (92 - r) * t, g + (126 - g) * t, b + (142 - b) * t]; } return mix('#a5a65c', '#4a6340', (v - bank(u)) * 6); };
  const dab = (px, py, len, wide, a, [r, g, b], j, s) => { const e = (rnd(s) - 0.5) * j; x.strokeStyle = `rgb(${r + e | 0},${g + e * 0.95 | 0},${b + e * 0.8 | 0})`; x.lineWidth = wide; x.beginPath(); x.moveTo(px - Math.cos(a) * len / 2, py - Math.sin(a) * len / 2); x.lineTo(px + Math.cos(a) * len / 2, py + Math.sin(a) * len / 2); x.stroke(); };
  x.fillStyle = '#c4c9bf'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; let s = 900;
  for (const [n, len, wide] of [[1300, 0.08, 0.028], [5000, 0.036, 0.011], [9000, 0.017, 0.0046]]) for (let i = 0; i < n; i++) { s++; const u = rnd(s), v = rnd(s + 0.5), sky = v < far(u), a = sky ? 0.12 + (rnd(s + 0.2) - 0.5) * 0.8 : v < shore ? 0.9 * Math.sign(rnd(s + 0.2) - 0.5) + rnd(s + 0.3) * 0.5 : v < bank(u) ? (rnd(s + 0.2) - 0.5) * 0.12 : -1.35 + (rnd(s + 0.2) - 0.5) * 0.7; dab(u * w, v * h, len * w * (0.6 + rnd(s + 0.7) * 0.6), wide * w, a, at(u, v), sky ? 14 : 24, s + 0.9); }
  for (let i = 0; i < 90; i++) { s++; const u = 0.62 + (rnd(s) - 0.5) * 0.3, v = shore + 0.01 + rnd(s + 0.4) * 0.27; dab(u * w, v * h, (0.012 + rnd(s + 0.6) * 0.03) * w, 0.0026 * w, 0, [250, 238, 214], 16, s); } // 水のきらめき
  for (const [tx, base, t] of [[0.075, 0.87, 0.62], [0.17, 0.89, 0.47], [0.935, 0.9, 0.36]]) for (let i = 0; i < 620; i++) { s++; const q = rnd(s) ** 0.8, y = base - t * (1 - q), r = 0.105 * t * q * (0.55 + 0.45 * Math.abs(Math.sin(q * 26))), d = (rnd(s + 0.3) * 2 - 1) * r; dab((tx + d) * w, y * h + Math.abs(d) * w * 0.35, 0.02 * w * t * (0.5 + q), 0.0055 * w, Math.sign(d) * 0.5, mix('#2f4a3c', '#7d9463', rnd(s + 0.6) * 0.7 + d / r * 0.3), 20, s + 0.9); } // もみの木
  for (let i = 0; i < 900; i++) { s++; const u = rnd(s), d = Math.sqrt(rnd(s + 0.4)), v = bank(u) + 0.02 + d * (1 - bank(u)); dab(u * w, v * h, (0.012 + d * 0.022) * w, 0.0026 * w, -1.5708 + (rnd(s + 0.2) - 0.5) * 0.9, mix('#6f8247', '#c9bd74', rnd(s + 0.6)), 26, s + 0.9); if (i % 5 < 2) dab(u * w, v * h, 0.003 * w, (0.004 + d * 0.004) * w, 0, [[240, 226, 196], [214, 122, 92], [226, 178, 92]][i % 3], 24, s + 0.8); }
};
// 段のある木の額に入った、山と湖の絵。絵の大きさは「シンプル」(kawaii)と同じ
function rvPicture(k) {
  k.box(0.67, 0.47, 0.008, 0, -0.235, 0.005, shade(k.c, -0.2), 0.001); rvMould(k, 0.7, 0.5, [[0, 0.001], [0, 0.022], [0, 0.022], [0.003, 0.027], [0.003, 0.027], [0.008, 0.032], [0.015, 0.0345], [0.022, 0.033], [0.027, 0.028], [0.027, 0.028], [0.032, 0.028], [0.032, 0.028], [0.036, 0.022], [0.042, 0.0185], [0.042, 0.0185]], k.c); rvMould(k, 0.616, 0.416, [[0, 0.018], [0, 0.0215], [0, 0.0215], [0.004, 0.0225], [0.008, 0.02], [0.008, 0.02], [0.0085, 0.012]], M('metal', '#c2a063'));
  k.add(plainPlane(0.6, 0.4), k.photo(0.6, 0.4) || picturePaint('rvlake', 1024, 683, ART.rvlake, { roughness: 0.6 }), 0, 0, 0.0135);
}
// 木のバーではさんだポスター。えがらは、紙の色をもとに刷り色を決める
function rvPosterArt(x, w, h, c) {
  const [, , l] = Object.values(new THREE.Color(c).getHSL({})), up = l < 0.5, tone = (t, s = 1, q = 0) => inkTone(c, t, s, q), cream = l > 0.8 ? '#d98a5b' : '#f6ecd6', ink = l > 0.42 ? '#2f2a2b' : '#f6ecd6'; x.fillStyle = c; x.fillRect(0, 0, w, h);
  const m = w * 0.075, W = w - m * 2, y0 = h * 0.06, H = h * 0.7; x.save(); x.beginPath(); x.rect(m, y0, W, H); x.clip(); x.fillStyle = tone(up ? 0.1 : -0.07, 0.9); x.fillRect(m, y0, W, H); x.fillStyle = cream; x.beginPath(); x.arc(w * 0.6, y0 + H * 0.36, w * 0.17, 0, 7); x.fill();
  for (let i = 0; i < 5; i++) { x.fillStyle = tone((up ? 0.05 : -0.13) - i * (up ? Math.min(0.07, l / 6) : 0.095), 0.95, i * 0.012); const base = y0 + H * (0.47 + i * 0.125), a = H * (0.12 - i * 0.012); x.beginPath(); x.moveTo(0, h); for (let q = 0; q <= 60; q++) { const u = q / 60, r = 1 - Math.abs(((u * (1.5 + i * 0.4) + i * 0.37) % 1) * 2 - 1); x.lineTo(u * w, base - a * (r * 1.1 + 0.35 * fbm(u * 9 + i * 5, 2, 999, 999, 2, 670))); } x.lineTo(w, h); x.fill(); }
  x.strokeStyle = ink; x.lineWidth = w * 0.0045; x.lineCap = 'round'; for (const [bx, by, q] of [[0.27, 0.17, 1], [0.35, 0.21, 0.75], [0.22, 0.25, 0.6]]) { const e = w * 0.034 * q, X = bx * w, Y = y0 + by * H; x.beginPath(); x.moveTo(X - e, Y - e * 0.4); x.quadraticCurveTo(X - e * 0.4, Y - e * 0.7, X, Y); x.quadraticCurveTo(X + e * 0.4, Y - e * 0.7, X + e, Y - e * 0.4); x.stroke(); } x.restore();
  x.fillStyle = ink; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.font = `bold ${Math.round(w * 0.105)}px Georgia, serif`; x.fillText('Morning Hike', m, h * 0.865, W); x.fillRect(m, h * 0.89, W, Math.max(2, h * 0.0016)); x.font = `${Math.round(w * 0.032)}px Georgia, serif`; x.fillText('mountains, clouds and a little lunch', m, h * 0.922, W * 0.72); x.textAlign = 'right'; x.fillText('No. 07', w - m, h * 0.922);
}
function rvPoster(k) {
  const w = 0.46, h = 0.66, geo = cached(geoCache, 'rvposter', () => { const g = new THREE.PlaneGeometry(w, h, 10, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h + 0.5, u = p.getX(i) / w; p.setZ(i, 0.0095 + 0.0045 * Math.sin(v * Math.PI) ** 2 - 0.0025 * Math.cos(u * 5) * Math.sin(v * Math.PI)); } g.computeVertexNormals(); return g; });
  let face = k.photo(w, h); if (!face) { const t = canvasTexture(724, 1039, x => { rvPosterArt(x, 724, 1039, hexOf(k.c)); printDust(x, 724, 1039, 9); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.88 }); face.userData.env = 0.7; face.envMapIntensity = 0.7 * envPower; realMats.push(face); (k.g.userData.pics ||= []).push(face); } // 使い終わったら dropPics が片づける
  k.add(geo, face, 0, 0, 0); k.add(geo, bothSides(M('matte', '#ece7db')), 0, 0, -0.0009);
  for (const s of [-1, 1]) { k.box(0.5, 0.026, 0.01, 0, s * 0.337 - 0.013, 0.0145, k.c2, 0.0025); k.box(0.5, 0.026, 0.0065, 0, s * 0.337 - 0.013, 0.004, k.c2, 0.002); for (const x of [-0.225, 0.225]) { k.disc(0.0042, 0.0015, x, s * 0.337, 0.0202, BRASS); k.box(0.0055, 0.0008, 0.0004, x, s * 0.337, 0.021, IRON, 0.0001).castShadow = false; } }
}
ART.rvdial = (x, w) => { // かけ時計の文字ばん
  const c = w / 2, ink = '#33291f'; x.fillStyle = '#f3ecdb'; x.fillRect(0, 0, w, w); const g = x.createRadialGradient(c, c, w * 0.2, c, c, w * 0.5); g.addColorStop(0, 'rgba(150,110,60,0)'); g.addColorStop(1, 'rgba(150,110,60,.2)'); x.fillStyle = g; x.fillRect(0, 0, w, w);
  x.strokeStyle = ink; x.lineWidth = w * 0.0035; for (const r of [0.462, 0.432]) { x.beginPath(); x.arc(c, c, w * r, 0, 7); x.stroke(); } for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, five = i % 5 === 0; x.lineWidth = w * (five ? 0.0095 : 0.0032); x.beginPath(); x.moveTo(c + Math.sin(a) * w * 0.432, c - Math.cos(a) * w * 0.432); x.lineTo(c + Math.sin(a) * w * 0.462, c - Math.cos(a) * w * 0.462); x.stroke(); }
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${Math.round(w * 0.105)}px Georgia, serif`; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; x.fillText(i, c + Math.sin(a) * w * 0.355, c - Math.cos(a) * w * 0.355 + w * 0.006); } x.font = `italic ${Math.round(w * 0.036)}px Georgia, serif`; x.fillText('Quartz', c, c + w * 0.17);
};
function rvClock(k) {
  const g = k.sub(0, 0, 0, Math.PI / 2); g.lathe([[0.001, 0.002], [0.165, 0.002], [0.172, 0.006], [0.1735, 0.018], [0.1735, 0.03], [0.17, 0.039], [0.1615, 0.043], [0.154, 0.041], [0.1495, 0.034], [0.1475, 0.024]], k.c, 0, 0, 0); g.lathe([[0.1485, 0.026], [0.1475, 0.0335], [0.1445, 0.0345], [0.1425, 0.031], [0.142, 0.02]], BRASS, 0, 0, 0);
  k.add(cached(geoCache, 'rvdial', () => new THREE.CircleGeometry(0.146, 64)), picturePaint('rvdial', 1024, 1024, ART.rvdial, { roughness: 0.8 }), 0, 0, 0.0225);
  const hand = (key, l, tail, w, a, z, col) => { const m = k.add(cached(geoCache, 'rvhand' + key, () => { const s = new THREE.Shape(); s.moveTo(-w * 0.35, -tail); s.lineTo(w * 0.35, -tail); s.lineTo(w * 0.5, l * 0.62); s.lineTo(0, l); s.lineTo(-w * 0.5, l * 0.62); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.0012, bevelEnabled: false }); }), paint(col), 0, 0, z); m.rotation.z = -a; };
  hand('h', 0.078, 0.018, 0.0095, 5.3233, 0.0255, IRON); hand('m', 0.118, 0.02, 0.0072, 1.0472, 0.028, IRON); hand('s', 0.125, 0.034, 0.0018, 3.7, 0.0305, M('matte', '#a8432f')); k.disc(0.0062, 0.004, 0, 0, 0.032, BRASS);
  if (REAL) g.lathe([[0.143, 0.032], [0.12, 0.0375], [0.07, 0.0425], [0.0005, 0.0445]], '', 0, 0, 0, GLASS).castShadow = false;
}
// ろくろでひいた木のわくと、ふちを斜めに落とした鏡
function rvMirror(k) {
  const g = k.sub(0, 0, 0, Math.PI / 2); g.lathe([[0.2, 0.002], [0.262, 0.002], [0.272, 0.006], [0.2745, 0.016], [0.2715, 0.027], [0.263, 0.034], [0.254, 0.0355], [0.247, 0.032], [0.2435, 0.0275], [0.239, 0.0275], [0.235, 0.024], [0.2325, 0.015]], k.c, 0, 0, 0); g.lathe([[0.2345, 0.0215], [0.233, 0.0262], [0.2302, 0.0262], [0.2285, 0.02]], BRASS, 0, 0, 0);
  k.add(cached(geoCache, 'rvmirror', () => new THREE.CircleGeometry(0.2115, 72)), glassPaint(), 0, 0, 0.0225); k.add(cached(geoCache, 'rvbevel', () => { const q = new THREE.RingGeometry(0.2115, 0.2305, 72, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.hypot(p.getX(i), p.getY(i)) > 0.22 ? -0.0045 : 0); q.computeVertexNormals(); return q; }), glassPaint(), 0, 0, 0.0225);
}

// ---------- ラグとざぶとん ----------
// 色を選べる絵を貼った布。色を選んでいる間に何度も作り直すので、使い終わったら dropPics が片づける。手持ちの画像を選んでいるときは、その画像を敷く
function rvWoven(k, w, h, draw) { if (imgOf(k.c.m)) return paint(k.c); const t = canvasTexture(w, h, x => draw(x, w, h, hexOf(k.c), hexOf(k.c2))); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); m.userData.env = 0.6; m.envMapIntensity = 0.6 * envPower; realMats.push(m); (k.g.userData.pics ||= []).push(m); return m; }
const rvFlat = (w, d) => cached(geoCache, ['rvflat', w, d].join(), () => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return g; });
// 織り目と、糸の染めむら。横の段ごとに、少しずつ色が変わる
function rvWeave(x, w, h, seed, px = 3) { const im = x.getImageData(0, 0, w, h), a = im.data; for (let j = 0; j < h; j++) { const row = Math.floor(j / px), band = (vnoise(row * 0.09, 3, 999, 999, seed) - 0.5) * 20 + (vnoise(row * 0.7, 9, 999, 999, seed) - 0.5) * 9, gap = j % px === 0 ? -13 : 3; for (let i = 0; i < w; i++) { const col = Math.floor(i / px + row % 2 * 0.5), q = band + gap + (rnd(col * 1.31 + row * 7.77 + seed) - 0.5) * 22 + (i % px === 0 ? -5 : 1), o = (j * w + i) * 4; a[o] += q; a[o + 1] += q * 0.97; a[o + 2] += q * 0.92; } } x.putImageData(im, 0, 0); }
// 短い辺の房。s の側へ、細い束を少しずつ乱して並べる
function rvTassels(k, x, d, s, n, len, col, y = 0.004) { const W = d / n; for (let i = 0; i < n; i++) { const z = -d / 2 + W * (i + 0.5), a = (rnd(i + s * 31 + 60) - 0.5) * 0.5, l = len * (0.86 + rnd(i + s * 17 + 90) * 0.2); rvLimb(k, [[x, y + 0.003, z], [x + s * l * 0.5, y, +(z + a * l * 0.35).toFixed(4)], [x + s * l, 0.0035, +(z + a * l).toFixed(4)]], [W * 0.13, W * 0.19, W * 0.28], col, 1, 4).castShadow = false; } }
// 花とつるの古典柄。4分の1を描いて、上下左右に折り返す
function rvPersian(x, w, h, c, c2) {
  const cream = '#e6d8bb', gold = '#bd9450', dark = inkTone(c2, -0.12, 0.8), deep = inkTone(c, -0.1), pale = inkTone(c, 0.13, 0.75), leaf = '#6f7a5a', X = w / 2, Y = h / 2, u = h / 100;
  const petals = (px, py, r, n, col, turn = 0) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i <= n * 10; i++) { const a = i / (n * 10) * 6.28319, q = r * (0.72 + 0.28 * Math.abs(Math.cos(a * n / 2))); x[i ? 'lineTo' : 'moveTo'](px + Math.cos(a + turn) * q, py + Math.sin(a + turn) * q); } x.fill(); };
  const rose = (px, py, r, a = cream, b = c, m = gold) => { petals(px, py, r * 1.16, 8, dark); petals(px, py, r, 8, a); petals(px, py, r * 0.66, 8, b, 0.39); petals(px, py, r * 0.36, 6, m); };
  const leafAt = (px, py, l, a, col) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.5, -l * 0.34, l, 0); x.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0); x.fill(); x.restore(); };
  const vine = (pts, col, wd, n = 5) => { x.strokeStyle = col; x.lineWidth = wd; x.lineCap = 'round'; const f = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))), q = f.getPoints(60); x.beginPath(); q.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p.x, p.y)); x.stroke(); for (let i = 1; i <= n; i++) { const t = i / (n + 1), p = f.getPoint(t), d = f.getTangent(t), a = Math.atan2(d.y, d.x); for (const s of [-1, 1]) leafAt(p.x, p.y, u * 3.4, a + s * 0.95, i % 2 ? leaf : gold); } };
  const band = (o, t, col) => { x.fillStyle = col; x.fillRect(o, o, w - o * 2, h - o * 2); x.fillStyle = col; return o + t; };
  let o = 0; o = band(o, u * 1.8, dark); o = band(o, u * 0.7, cream); const g1 = o; o = band(o, u * 3.4, deep); o = band(o, u * 0.7, cream); const b0 = o; o = band(o, u * 11.5, c2); const b1 = o; o = band(o, u * 0.7, cream); const g2 = o; o = band(o, u * 3.4, deep); o = band(o, u * 0.7, gold); band(o, 0, c);
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    x.save(); x.translate(X, Y); x.scale(sx, sy); x.beginPath(); x.rect(-0.5, -0.5, X + 1, Y + 1); x.clip();
    for (const g of [g1, g2]) { const e = g + u * 1.7, L = X - e, H = Y - e, nx = Math.round(L / (u * 4.6)), ny = Math.round(H / (u * 4.6)); for (let i = 0; i <= nx; i++) petals(L * i / nx, H, u * 1.15, 4, i % 2 ? cream : gold, 0.785); for (let i = 0; i < ny; i++) petals(L, H * i / ny, u * 1.15, 4, i % 2 ? cream : gold, 0.785); }
    const m = (b0 + b1) / 2, L = X - m, H = Y - m, step = u * 17, wave = (len, put) => { const n = Math.max(2, Math.round(len / step)), s = len / n; for (let i = 0; i < n; i++) { const a = i * s, q = i % 2 ? -1 : 1; vine([put(a, 0), put(a + s * 0.3, q * u * 3.1), put(a + s * 0.7, -q * u * 3.1), put(a + s, 0)], gold, u * 0.5, 4); } for (let i = 0; i <= n; i++) if (i < n) { rose(...put(i * s, 0), u * (i % 2 ? 3.2 : 4.4), i % 2 ? pale : cream, i % 2 ? cream : c); petals(...put(i * s + s / 2, 0), u * 1.5, 5, cream); } };
    wave(L, (a, q) => [a, H + q]); wave(H, (a, q) => [L + q, a]); rose(L, H, u * 5, cream, c);
    // 地の、つると花
    const FX = X - o, FY = Y - o; vine([[FX * 0.36, 0], [FX * 0.5, FY * 0.24], [FX * 0.42, FY * 0.55], [FX * 0.2, FY * 0.8]], deep, u * 0.6, 9); vine([[FX * 0.5, FY * 0.24], [FX * 0.68, FY * 0.14], [FX * 0.84, FY * 0.28], [FX * 0.8, FY * 0.04]], deep, u * 0.6, 7); vine([[FX * 0.42, FY * 0.55], [FX * 0.52, FY * 0.74], [FX * 0.42, FY * 0.92], [FX * 0.28, FY * 0.9]], deep, u * 0.6, 6);
    rose(FX * 0.5, FY * 0.25, u * 3.4); rose(FX * 0.42, FY * 0.56, u * 3, pale, cream, c2); rose(FX * 0.2, FY * 0.82, u * 3); rose(FX * 0.82, FY * 0.14, u * 3.2, pale, cream, c2); rose(FX * 0.5, FY * 0.83, u * 2.5); rose(FX * 0.68, 0, u * 2.8);
    // 四すみのかざり
    x.fillStyle = cream; const cor = r => { x.beginPath(); x.moveTo(FX, FY); x.lineTo(FX - r * 1.05, FY); for (let i = 0; i <= 60; i++) { const a = i / 60 * 1.5708, q = r * (0.9 + 0.085 * Math.abs(Math.sin(a * 5))); x.lineTo(FX - Math.cos(a) * q * 1.05, FY - Math.sin(a) * q); } x.lineTo(FX, FY); x.fill(); }; cor(FY * 0.62); x.fillStyle = c2; cor(FY * 0.585); vine([[FX - u * 3, FY - FY * 0.45], [FX - FY * 0.2, FY - FY * 0.32], [FX - FY * 0.32, FY - FY * 0.18], [FX - FY * 0.47, FY - u * 3]], gold, u * 0.5, 7); rose(FX - FY * 0.17, FY - FY * 0.16, u * 4.6);
    // まん中のメダリオン
    const med = (r, n, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * 6.28319, q = r * (0.87 + 0.13 * Math.abs(Math.cos(a * n / 2))); x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.18, Math.sin(a) * q); } x.fill(); };
    leafAt(FY * 0.52, 0, FY * 0.3, 0, cream); leafAt(FY * 0.54, 0, FY * 0.25, 0, c2); med(FY * 0.55, 16, cream); med(FY * 0.522, 16, c2); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * 0.7854; petals(Math.cos(a) * FY * 0.45, Math.sin(a) * FY * 0.385, u * 1.7, 5, i % 2 ? gold : cream); } med(FY * 0.335, 12, gold); med(FY * 0.31, 12, pale); for (let i = 0; i < 12; i++) { const a = i * 0.5236; leafAt(Math.cos(a) * FY * 0.14, Math.sin(a) * FY * 0.12, FY * 0.13, a, i % 2 ? c2 : cream); } rose(0, 0, FY * 0.13);
    x.restore();
  }
  rvWeave(x, w, h, 710);
}
function rvRug(k) {
  k.box(1.9, 0.011, 1.5, 0, 0, 0, M('fabric', '#cdbf9f'), 0.003); k.add(rvFlat(1.896, 1.496), rvWoven(k, 1216, 960, rvPersian), 0, 0.0116, 0).castShadow = false;
  for (const s of [-1, 1]) { k.box(0.014, 0.0095, 1.49, s * 0.955, 0, 0, M('fabric', '#ddd1b6'), 0.003); rvTassels(k, s * 0.96, 1.48, s, 46, 0.038, M('fabric', '#ddd1b6')); }
}
// 毛足の長い、ひし形の線のラグ。線は手で織ったように、少しゆれる
function rvBigRug(k) {
  const H = 0.0165, W = 2.88, D = 2; k.puff(W, H, D, 0, 0, 0, k.c, { r: 0.008, dep: 0, soft: 0.0022, nx: 3, nz: 2 });
  const wob = (t, q) => (vnoise(t * 5 + q * 13, q + 3, 999, 999, 730) - 0.5) * 0.034, line = (key, at, len, wd) => k.add(sheet('rvberber' + key, (u, v) => { const t = v * len, [x, z] = at(t), [x2, z2] = at(t + 0.004), l = Math.hypot(x2 - x, z2 - z) || 1, r = (0.5 - u) * wd * (0.82 + 0.36 * vnoise(t * 22, key.length + 9, 999, 999, 731)); return [Math.max(-W / 2 + 0.012, Math.min(W / 2 - 0.012, x + (z2 - z) / l * r)), H + 0.0004 + 0.0016 * (1 - (u * 2 - 1) ** 2), z - (x2 - x) / l * r]; }, 4, Math.round(len * 36), wd * 2, len), bothSides(k.c2), 0, 0, 0);
  const zig = (t, p) => Math.abs(((t / p) % 1 + 1) % 1 * 2 - 1); for (let i = 0; i < 4; i++) for (const s of [0, 1]) line(`z${i}${s}`, t => [-W / 2 + 0.012 + t + wob(t, i * 2 + s) * 0.3, -0.75 + i * 0.5 + (zig(t + s * 0.36, 0.72) - 0.5) * 0.44 + wob(t, i * 2 + s)], W - 0.03, 0.021);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = -W / 2 + 0.372 + i * 0.36 - (i % 2 ? 0 : 0), z = -0.75 + j * 0.5; if (x > W / 2 - 0.1 || (i + j) % 2) continue; const n = i * 4 + j; line(`m${n}a`, t => [x - 0.032 + t + wob(t, n) * 0.2, z + wob(t, n + 40) * 0.3], 0.064, 0.017); } // ひし形の中の、小さなしるし
  for (const s of [-1, 1]) rvTassels(k, s * (W / 2 - 0.006), 1.94, s, 34, 0.062, shade(k.c, -0.04), 0.008);
}
// 麻のひもを三つ編みにして、うず巻きに縫いとめたラグ。外の数周だけ色ちがい
const RV_JUTE = 17;
function rvJute(x, w, h, c, c2) {
  const C = w / 2, R = C / RV_JUTE; x.fillStyle = inkTone(c, -0.22, 0.8); x.fillRect(0, 0, w, h); x.lineCap = 'round';
  for (let i = RV_JUTE - 1; i >= 0; i--) { const r = (i + 0.5) * R, base = i === 15 || i === 13 || i === 12 ? c2 : c, n = Math.max(5, Math.round(r * 6.28319 / (R * 0.62)));
    for (const s of [-1, 1]) for (let j = 0; j < n; j++) { const a = (j + (s > 0 ? 0.5 : 0)) / n * 6.28319, l = (rnd(j + i * 40 + s * 7) - 0.5) * 0.1, px = C + Math.cos(a) * (r + s * R * 0.21), py = C + Math.sin(a) * (r + s * R * 0.21), dir = a + 1.5708 - s * 0.72, L = R * 0.36, dx = Math.cos(dir) * L, dy = Math.sin(dir) * L;
      x.strokeStyle = inkTone(base, -0.15 + l); x.lineWidth = R * 0.44; x.beginPath(); x.moveTo(px - dx, py - dy); x.lineTo(px + dx, py + dy); x.stroke(); x.strokeStyle = inkTone(base, l); x.lineWidth = R * 0.32; x.beginPath(); x.moveTo(px - dx, py - dy); x.lineTo(px + dx, py + dy); x.stroke();
      for (let q = -1; q <= 1; q++) { x.strokeStyle = inkTone(base, l + (q ? -0.06 : 0.09)); x.lineWidth = Math.max(1, R * 0.045); const e = q * R * 0.095; x.beginPath(); x.moveTo(px - dx - dy / L * e, py - dy + dx / L * e); x.lineTo(px + dx - dy / L * e, py + dy + dx / L * e); x.stroke(); } } }
}
function rvRoundRug(k) {
  const R = 0.872, ring = R / RV_JUTE, face = rvWoven(k, 1280, 1280, rvJute);
  k.add(cached(geoCache, 'rvjute', () => { const g = sheet('rvjute0', (u, v) => { const a = -u * 6.28319, r = R * (1 - v), q = r / ring % 1, end = v < 1e-6; return [Math.cos(a) * r, end ? 0.0005 : 0.0055 + 0.0085 * Math.sqrt(Math.max(0, 1 - (q * 2 - 1) ** 2)), Math.sin(a) * r]; }, 96, RV_JUTE * 6, 1, 1).clone(), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / R / 2, 0.5 - p.getZ(i) / R / 2); return g; }), face, 0, 0, 0);
}
// ココヤシの玄関マット
function rvCoir(x, w, h, c, c2) {
  x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = c2; const m = h * 0.075, t = h * 0.022; x.fillRect(m, m, w - m * 2, t); x.fillRect(m, h - m - t, w - m * 2, t); x.fillRect(m, m, t, h - m * 2); x.fillRect(w - m - t, m, t, h - m * 2);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${Math.round(h * 0.25)}px Georgia, serif`; x.fillText('welcome', w / 2, h * 0.47, w * 0.72);
  for (const s of [-1, 1]) { x.fillRect(w / 2 + s * w * 0.13 - w * 0.075, h * 0.715, w * 0.15, h * 0.013); } x.save(); x.translate(w / 2, h * 0.722); x.rotate(0.7854); x.fillRect(-h * 0.02, -h * 0.02, h * 0.04, h * 0.04); x.restore();
  const im = x.getImageData(0, 0, w, h), src = im.data.slice(), a = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i, sx = Math.max(0, Math.min(w - 1, i + Math.round((rnd(n + 0.1) - 0.5) * 7))), sy = Math.max(0, Math.min(h - 1, j + Math.round((rnd(n + 0.6) - 0.5) * 7))), o = (sy * w + sx) * 4, q = (rnd(n + 0.35) - 0.5) * 46 + (vnoise(i / 5, j / 5, 999, 999, 740) - 0.5) * 46; for (const e of [0, 1, 2]) a[n * 4 + e] = src[o + e] + q; } x.putImageData(im, 0, 0); // 刷った字のふちが、毛先でにじむ
  x.lineCap = 'round'; for (let i = 0; i < 9000; i++) { const px = rnd(i + 0.2) * w, py = rnd(i + 0.7) * h, d = rnd(i + 0.4) * 6.3, l = 2 + rnd(i + 0.9) * 5; x.strokeStyle = i % 2 ? 'rgba(255,236,200,.2)' : 'rgba(30,16,6,.22)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(d) * l, py + Math.sin(d) * l); x.stroke(); }
}
function rvMat(k) {
  k.box(0.75, 0.005, 0.5, 0, 0, 0, M('matte', '#2b2927'), 0.002); k.box(0.738, 0.0135, 0.488, 0, 0.002, 0, shade(k.c, -0.16), 0.0035); k.add(rvFlat(0.732, 0.482), rvWoven(k, 900, 593, rvCoir), 0, 0.0159, 0).castShadow = false;
  const n = 900, m = k.add(cached(geoCache, 'rvcoirtuft', () => { const P = []; for (let i = 0; i < n; i++) { const x = (rnd(i + 0.15) - 0.5) * 0.736, z = (rnd(i + 0.55) - 0.5) * 0.486, side = i % 3 === 0, [X, Z] = side ? i % 2 ? [Math.sign(x) * 0.368, z] : [x, Math.sign(z) * 0.243] : [x, z], a = rnd(i + 0.8) * 6.3, l = 0.0035, w = 0.0007; P.push(X - Math.cos(a) * w, 0.0135, Z - Math.sin(a) * w, X + Math.cos(a) * w, 0.0135, Z + Math.sin(a) * w, X + Math.sin(a) * l * 0.6, 0.0158 + l * 0.55, Z - Math.cos(a) * l * 0.6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(P.filter((_, i) => i % 3 !== 1), 2)); g.setIndex(Array.from({ length: n * 3 }, (_, i) => i)); return g; }), bothSides(shade(k.c, -0.04)), 0, 0, 0); m.castShadow = false; // 立った毛先
}
// 糸でとじた、厚みのある座ぶとん。ふちは縫いしろを丸めて、二重に刺してある
function rvCushion(k) {
  const W = 0.262, ys = [-0.168, 0, 0.168], dip = (x, z) => { let q = 0; for (const a of ys) for (const b of ys) q = Math.max(q, Math.exp(-Math.hypot(x - a, z - b) / 0.021)); return q; }, crease = (x, z) => { let q = 0; for (const a of ys) { q = Math.max(q, Math.exp(-(((x - a) / 0.011) ** 2)), Math.exp(-(((z - a) / 0.011) ** 2))); } return q; };
  const sq = (a, b) => { const m = Math.max(Math.abs(a), Math.abs(b)), h = Math.hypot(a, b) || 1, f = 1 - 0.115 * (Math.min(Math.abs(a), Math.abs(b)) / (m || 1)) ** 6; return [a * W * f, b * W * f, m]; };
  k.add(cached(geoCache, 'rvzabuuv', () => { const g = sheet('rvzabu', (u, v) => { const [x, z, m] = sq(u * 2 - 1, 1 - v * 2), e = Math.sqrt(Math.max(0, 1 - Math.max(0, (m - 0.86) / 0.14) ** 2)); return [x, 0.05 + e * (0.042 - 0.03 * dip(x, z) - 0.0032 * crease(x, z) + 0.004 * (vnoise(x * 16 + 50, z * 16 + 50, 999, 999, 750) - 0.5) + 0.006 * (1 - m * m)), z]; }, 72, 72, 0.52, 0.52), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const X = p.getX(i), Z = p.getZ(i), m = Math.max(Math.abs(X), Math.abs(Z)), q = m > 0.2 ? 1 + Math.max(0, 0.096 - p.getY(i)) * 0.7 / m : 1; uv.setXY(i, X * q, Z * q); } return g; }), bothSides(k.c), 0, 0, 0); // 布目が、丸いふちでのびないように貼る
  k.add(sheet('rvzabuside', (u, v) => { const t = u * 4 % 4, i = Math.floor(t) % 4, f = (t - Math.floor(t)) * 2 - 1, [a, b] = [[f, 1], [1, -f], [-f, -1], [-1, f]][i], [x, z] = sq(a, b), l = Math.hypot(x, z) || 1, o = 0.006 * Math.sin(v * Math.PI) - 0.004 * (1 - v); return [x + x / l * o, 0.001 + v * 0.051, z + z / l * o]; }, 96, 8, 2.1, 0.06), bothSides(k.c), 0, 0, 0);
  const loop = (y, r, o, col) => k.tube(Array.from({ length: 48 }, (_, j) => { const t = j / 12, i = Math.floor(t), f = (t - i) * 2 - 1, [a, b] = [[f, 1], [1, -f], [-f, -1], [-1, f]][i], [x, z] = sq(a, b); return [+(x * (1 + o)).toFixed(4), y, +(z * (1 + o)).toFixed(4)]; }), r, col, true);
  loop(0.0555, 0.0068, 0.004, shade(k.c, -0.03)); loop(0.012, 0.0068, -0.004, shade(k.c, -0.03));
  for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, i * Math.PI / 2); for (let j = 0; j < 17; j++) { const [x, z] = sq((j - 8) / 9.7, 1); g.add(rvSlab(0.014, 0.0016, 0.0014), paint(k.c2), x, 0.034, z + 0.0055).castShadow = false; } } // 横の刺し縫い
  for (const a of ys) for (const b of ys) { for (let i = 0; i < 5; i++) { const q = i * 1.2566 + a * 9 + b * 5; k.rod([a, 0.066, b], [a + Math.cos(q) * 0.008, 0.0765, b + Math.sin(q) * 0.008], 0.0017, k.c2).castShadow = false; } k.ball(0.0042, a, 0.0665, b, k.c2, 1, 0.8, 1); }
}

// 1つめの種類が今までの形。前から置いてある物は、そのまま「シンプル」(保存する名前は kawaii)になる
{ const BEDWOOD = ['ふとん', 'フレーム', M('wood', '#9a6b45'), WOOD], SHEET = ['シーツ', M('fabric', '#ebe5d9'), FABRIC], HANDLE2 = ['本体', '取っ手', BRASS, ['#c9ced6', DARK, '#e0b45a']], real = {
    sofa: [k => rvSofa(k, 1.75, 2), { rc: '#a9a496' }], armchair: [k => rvSofa(k, 0.9, 1), { rc: '#6f7a66' }], shelf: [rvShelf, {}], lowshelf: [rvLow, {}], wallshelf: [rvWall, {}], chest: [rvChest, { two: HANDLE2 }], wardrobe: [rvWardrobe, { two: HANDLE2 }],
    chair: [rvChair, { rc: '#a9774c', two: ['木', '座面', M('fabric', '#7a8471'), FABRIC] }], stool: [rvStool, { two: ['座面', 'あし', M('wood', '#a9774c'), WOOD] }], desk: [rvDesk, { rc: '#a9774c', two: HANDLE2 }], low: [rvLowTable, { rc: '#8a6248' }], round: [rvRound, { rc: '#8a6248' }],
    bed: [k => rvBed(k, 1, [0]), { rc: '#8c9684', two: BEDWOOD, three: SHEET }], dbed: [k => rvBed(k, 1.5, [-0.35, 0.35]), { two: BEDWOOD, three: SHEET }],
    floorlamp: [rvFloorLamp, { rc: '#e6dcc6', m: 'fabric', two: ['かさ', 'あし', M('wood', '#8a6248'), WOOD] }], desklamp: [rvDeskLamp, { rc: '#e9e0cd', m: 'matte', two: ['かさ', '台', M('gloss', '#5f7a78'), FABRIC] }], moon: [rvMoon, { plainColor: true, rc: '#f3dba6', m: 'matte', two: ['月', '台', M('wood', '#a9774c'), WOOD] }], andon: [rvAndon, { rc: '#f6efe0', m: 'matte', two: ['紙', 'わく', M('wood', '#5b3a28'), WOOD] }], garland: [rvGarland, { rc: '#ffc472', m: 'gloss' }],
    door: [rvDoor, { rc: '#9a7350', m: 'wood', two: ['ドア', 'わく', M('matte', '#ece7dc'), WOOD] }], picture: [rvPicture, { rc: '#6d4a34', m: 'wood' }], poster: [rvPoster, { plainColor: true, rc: '#c9785a', m: 'matte', two: ['紙', 'バー', M('wood', '#a9774c'), WOOD] }], clock: [rvClock, { rc: '#8a5a3a', m: 'wood' }], mirror: [rvMirror, { rc: '#a9774c', m: 'wood' }],
    rug: [rvRug, { rc: '#8a3f36', m: 'fabric', plainColor: true, two: ['地の色', 'ふちの色', M('fabric', '#2f3d55'), FABRIC] }], bigrug: [rvBigRug, { rc: '#e9e1d0', m: 'boucle', two: ['地の色', 'ライン', M('boucle', '#3f3933'), FABRIC] }], roundrug: [rvRoundRug, { rc: '#c0a074', m: 'fabric', plainColor: true, two: ['地の色', 'ライン', M('fabric', '#4a5a66'), FABRIC] }],
    mat: [rvMat, { rc: '#a87d4e', m: 'fabric', plainColor: true, two: ['地の色', '文字', M('fabric', '#2e2823'), FABRIC] }], floorcushion: [rvCushion, { rc: '#6f7f88', m: 'fabric', two: ['布', '糸', M('fabric', '#ece5d6'), FABRIC] }],
  };
  for (const [t, [build, more]] of Object.entries(real)) { const d = CATALOG[t], cute = d.build; Object.assign(d, { tinted: true, real: 'real', forms: { kawaii: [SIMPLE], real: ['リアル'] }, build: k => (k.pose === 'real' ? build : cute)(k) }); FORMS[t] = { kawaii: { ...d }, real: { ...d, ...more } }; } }

// ---------- 2つに分かれていた家具を、1つにまとめる ----------
// [今までの家具, 作りこんだほう, 作りこんだほうの種類(書いていなければ「リアル」の1つ)]。作りこんだほうは一覧から消え、今までの家具の種類になる
// 保存データに残っている古い名前は、clean と planRoom が MERGED で読みかえる
const MERGED = {};
for (const [t, old] of [['fridge', 'mfridge'], ['tv', 'mtv'], ['laptop', 'dlaptop'], ['radio', 'wradio'], ['guitar', 'aguitar'], ['kotatsu', 'dkotatsu'], ['plant', 'dmonstera'], ['sprout', 'dpeperomia'], ['cactus', 'dcactus'], ['stack', 'dbooks'], ['mug', 'dmug']]) {
  const d = CATALOG[t], o = CATALOG[old], kinds = o.forms || { real: ['リアル'] }, same = { name: d.name, tinted: true, forms: { kawaii: [SIMPLE], ...kinds } };
  FORMS[t] = { kawaii: { ...d, ...same } }; for (const p in kinds) FORMS[t][p] = { ...(FORMS[old]?.[p] || o), ...same };
  Object.assign(d, same, { real: Object.keys(kinds)[0], mixed: true }); MERGED[old] = t; delete CATALOG[old]; delete FORMS[old];
}
// かざり棚には、もう「シンプル」と作りこんだ棚がある。そこに、ウォールシェルフを3つめの種類として足す。のせてある物が違うので、種類はその名前で呼ぶ。前に置いたウォールシェルフも、作り直した「花びん」になる
const MERGED_AS = { mledge: 'vase' }; // まとめた先に作りこんだ種類がいくつもあるとき、古い家具がなる種類
if (isOut('変更', 'かざり棚のまとめ')) { const d = CATALOG.wallshelf, F = FORMS.wallshelf, same = { name: d.name, tinted: true, forms: { kawaii: [SIMPLE], real: ['植物'], vase: ['花びん'] } }; for (const p in F) Object.assign(F[p], same); F.vase = { ...CATALOG.mledge, build: rvVase, ...same }; Object.assign(d, same, { mixed: true }); MERGED.mledge = 'wallshelf'; delete CATALOG.mledge; delete FORMS.mledge; }
// 古い名前の物を、まとめた先の種類に直す
const unmerge = i => { if (i?.t === 'wallshelf' && i.pose === 'ledge') return { ...i, pose: 'vase' }; if (!i || !Object.hasOwn(MERGED, i.t)) return i; const t = MERGED[i.t], d = CATALOG[t]; return { ...i, t, pose: i.pose !== 'kawaii' && Object.hasOwn(d.forms, i.pose) ? i.pose : MERGED_AS[i.t] || d.real }; };

// ---------- アイアンラック ----------
// 今までの形(シンプル)のほかに、雑貨をのせて作りこんだ形と、何ものっていない「棚だけ」。棚だけの形は、どの段にも自分で小物を置ける(steps)
const RV_RACK = [0.12, 0.53, 0.94, 1.35, 1.738]; // 棚板の下の高さ。今までの形と同じ
function rvIron(k) { // 山形の鉄の柱、ボルト、棚板、裏のすじかい
  const F = k.c2, X = 0.4445, Z = 0.1695, t = 0.0035, L = 0.026, slab = (w, h, d, x, y, z, col = F) => k.add(rvSlab(+w.toFixed(4), h, +d.toFixed(4)), paint(col), x, y + h / 2, z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    slab(L, 1.786, t, sx * (X - L / 2), 0.012, sz * (Z - t / 2)); slab(t, 1.786, L, sx * (X - t / 2), 0.012, sz * (Z - L / 2)); // L の形の柱
    k.cyl(0.0125, 0.0145, 0.008, sx * (X - 0.012), 0, sz * (Z - 0.012), M('matte', '#141416')); k.cyl(0.005, 0.005, 0.012, sx * (X - 0.012), 0.006, sz * (Z - 0.012), STEEL); // 高さを合わせる足
    for (let i = 0; i < 11; i++) slab(0.0055, 0.0055, 0.0012, sx * (X - 0.013), 0.215 + i * 0.146, sz * Z, M('matte', '#08080a')).castShadow = false; // 棚板の高さを変えるための穴
  }
  for (const y of RV_RACK) {
    for (const s of [-1, 1]) { slab(2 * X - 0.008, 0.024, t, 0, y - 0.018, s * (Z - 0.0055)); slab(t, 0.024, 2 * Z - 0.01, s * (X - 0.0055), y - 0.018, 0); slab(2 * X - 0.012, t, 0.02, 0, y - 0.0035, s * (Z - 0.016)); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const b = k.disc(0.0062, 0.004, sx * (X - 0.013), y - 0.006, sz * (Z + 0.001), F); b.castShadow = false; k.disc(0.0036, 0.0055, sx * (X - 0.013), y - 0.006, sz * (Z + 0.0014), STEEL).castShadow = false; }
    const w = 2 * X - 0.02, d = 0.321, n = 2; for (let i = 0; i < n; i++) rvTop(k, w, d / n - 0.0012, 0.022, 0.004, y, i ? shade(k.c, -0.025) : k.c, 0, -d / 2 + d / n * (i + 0.5), 0.0022); // 2枚はぎの棚板
  }
  for (const s of [-1, 1]) k.rod([-s * (X - 0.012), 0.16, -Z + 0.004], [s * (X - 0.012), 1.72, -Z + 0.004 - s * 0.0015], 0.0038, F); k.disc(0.011, 0.006, 0, 0.94, -Z + 0.004, F); // 裏の×
}
// たれさがるポトス。つるの先ほど葉が小さい。葉はハートの形で、まん中の葉脈で軽く折れる
function rvPothos(k, vines, seed) {
  const greens = [M('leaf', '#5f7d4c'), M('leaf', '#86a062')]; vines.forEach(v => k.tube(v, 0.0017, M('leaf', '#7c8b56')));
  const heart = Array.from({ length: 17 }, (_, i) => { const t = i / 16, w = 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85); return [w, t - 0.14 * (1 - t) ** 6 * (i ? 1 : 0)]; });
  [0, 1].forEach(pick => k.add(cached(geoCache, ['rvpothos', seed, pick, vines.join('/')].join('/'), () => {
    const P = [], A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    vines.forEach((pts, vi) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', 0.4), n = Math.max(3, Math.round(c.getLength() / 0.036)); for (let i = 0; i < n; i++) {
      const id = seed + vi * 50 + i; if ((rnd(id + 0.3) > 0.68 ? 1 : 0) !== pick) continue; const t = (i + 0.7) / n, o = c.getPoint(Math.min(1, t)), T = c.getTangent(Math.min(1, t)), s = i % 2 ? 1 : -1, len = (0.056 - 0.024 * t) * (0.85 + rnd(id + 2) * 0.35);
      const side = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 0, 1)); if (side.lengthSq() < 0.05) side.set(1, 0, 0); side.normalize();
      A.copy(side).multiplyScalar(s * (0.75 + rnd(id + 4) * 0.4)).addScaledVector(up, -0.35 - 0.5 * rnd(id + 5)).add(new THREE.Vector3(0, 0, 0.35 + rnd(id + 6) * 0.4)).normalize(); N.set((rnd(id + 8) - 0.5) * 0.7, 0.55, 1); N.addScaledVector(A, -N.dot(A)).normalize(); B.crossVectors(A, N).normalize();
      const stalk = o.clone().addScaledVector(A, len * 0.3).addScaledVector(up, len * 0.12), at = (q, sg) => { const [w, v] = heart[q]; return stalk.clone().addScaledVector(A, v * len).addScaledVector(B, sg * w * len * 0.92).addScaledVector(N, w * len * 0.3 - v * v * len * 0.28); }, mid = q => at(q, 0).addScaledVector(N, -heart[q][0] * len * 0.3), put = (...v) => v.forEach(e => P.push(e.x, e.y, e.z));
      for (let q = 0; q < 16; q++) for (const sg of [-1, 1]) { const a = mid(q), b = mid(q + 1), d = at(q, sg), e = at(q + 1, sg); sg > 0 ? put(a, d, b, b, d, e) : put(a, b, d, b, e, d); }
      const W = B.clone().multiplyScalar(0.0009), f = mid(1); put(o.clone().add(W), f.clone().add(W), f.clone().sub(W), o.clone().add(W), f.clone().sub(W), o.clone().sub(W));
    } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return smooth(g);
  }), bothSides(greens[pick]), 0, 0, 0));
}
// 古いフィルムカメラ。革張りの胴と、銀の上ぶた
function rvCamera(k, x, y, z, turn, hide) {
  const g = k.sub(x, y, z, 0, turn), S = M('metal', '#cfd1d2'), B = M('gloss', '#17181a'); g.box(0.132, 0.012, 0.034, 0, 0, 0, S, 0.004); g.box(0.134, 0.05, 0.035, 0, 0.011, 0, hide, 0.007); g.box(0.132, 0.02, 0.034, 0, 0.06, 0, S, 0.005); g.box(0.04, 0.012, 0.032, 0, 0.078, 0, S, 0.004);
  g.box(0.02, 0.011, 0.002, 0, 0.0785, 0.0165, B, 0.001); g.box(0.014, 0.009, 0.002, -0.042, 0.066, 0.0172, B, 0.001); for (const [a, r, h] of [[-0.047, 0.0095, 0.008], [0.03, 0.0078, 0.006], [0.05, 0.0105, 0.009]]) { g.cyl(r, r, h, a, 0.08, 0, S); g.cyl(r * 0.8, r * 0.8, 0.001, a, 0.08 + h, 0, B); }
  g.disc(0.029, 0.008, 0, 0.037, 0.021, S); g.disc(0.0265, 0.013, 0, 0.037, 0.0315, B); g.disc(0.0275, 0.005, 0, 0.037, 0.0355, S); g.disc(0.024, 0.01, 0, 0.037, 0.0425, B); g.disc(0.0245, 0.002, 0, 0.037, 0.048, S); g.disc(0.0195, 0.0014, 0, 0.037, 0.0485, M('gloss', '#0a0d18')); g.disc(0.012, 0.0014, 0, 0.037, 0.0492, M('gloss', '#28365c')); g.disc(0.004, 0.0012, 0.006, 0.043, 0.0499, M('gloss', '#b9c6e8'));
  g.tube([[-0.068, 0.062, 0], [-0.085, 0.04, 0.02], [-0.088, 0.003, 0.045], [-0.04, 0.0025, 0.066], [0.03, 0.0025, 0.06], [0.082, 0.003, 0.04], [0.082, 0.04, 0.014], [0.068, 0.062, 0]], 0.0024, M('leather', '#7a4a2c'));
}
// 砂時計
function rvSandglass(k, x, y, z, wood) {
  for (const h of [0, 0.128]) k.lathe([[0, 0], [0.032, 0], [0.034, 0.003], [0.034, 0.008], [0.031, 0.011], [0, 0.011]], wood, x, y + h, z); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; k.lathe([[0.0025, 0], [0.0042, 0.02], [0.0026, 0.058], [0.0042, 0.098], [0.0025, 0.118]], wood, x + Math.sin(a) * 0.0275, y + 0.0105, z + Math.cos(a) * 0.0275); }
  k.lathe([[0.004, 0], [0.019, 0.003], [0.0205, 0.02], [0.0145, 0.042], [0.0028, 0.0585], [0.0145, 0.075], [0.0205, 0.097], [0.019, 0.114], [0.004, 0.117]], '', x, y + 0.011, z, REAL ? GLASS : glassToy()).castShadow = false;
  const sand = M('matte', '#d9b98a'); k.lathe([[0, 0], [0.0175, 0.001], [0.0188, 0.014], [0.012, 0.021], [0, 0.03]], sand, x, y + 0.0125, z); k.lathe([[0.0016, 0], [0.0115, 0.0145], [0.0155, 0.023], [0, 0.02]], sand, x, y + 0.071, z);
}
// 布張りの箱。ふたと、札入れつき
function rvLinenBox(k, w, h, d, x, y, z, col) { k.box(w, h - 0.03, d, x, y, z, col, 0.005); k.box(w + 0.008, 0.044, d + 0.008, x, y + h - 0.044, z, shade(col, 0.035), 0.006); const f = z + d / 2; k.box(0.062, 0.034, 0.002, x, y + h * 0.3, f + 0.0008, BRASS, 0.001); k.box(0.052, 0.024, 0.001, x, y + h * 0.3 + 0.005, f + 0.0018, M('matte', '#f1ead9'), 0.0004); for (const s of [-1, 1]) k.disc(0.0022, 0.002, x + s * 0.0285, y + h * 0.3 + 0.017, f + 0.0024, IRON); }
function rvRack(k) {
  rvIron(k); const [y0, y1, y2, y3] = RV_RACK.map(y => y + 0.022), f = (c, i, m = 'matte') => k.f(M(m, c), i);
  // いちばん下: かごと、布張りの箱
  rvBasket(k, 0.37, 0.235, 0.265, -0.215, y0, 0.01, f('#c4a274', 1, 'rattan')); rvLinenBox(k, 0.35, 0.145, 0.25, 0.2, y0, 0.005, f('#8d8a7c', 0, 'fabric')); rvLinenBox(k, 0.31, 0.115, 0.23, 0.192, y0 + 0.145, 0.004, f('#c9bfab', 2, 'fabric'));
  // 2段目: 本と、画集にのせたカメラ
  rvBooks(k, -0.405, 0.045, y1, 0.02, 0.285, 201); const p = rvPile(k, 0.245, y1, 0.02, [[0.27, 0.034, 0.2, 0.03], [0.25, 0.026, 0.185, -0.06], [0.225, 0.022, 0.17, 0.05]], 6); rvCamera(k, 0.24, p, 0.035, -0.22, f('#2a2623', 3, 'leather'));
  // 3段目: 立てかけた額、ポトス、砂時計
  rvFrame(k, 0.225, 0.3, -0.27, y2, -0.075, f('#b48a5c', 0, 'wood'), 'line'); rvFrame(k, 0.135, 0.175, -0.135, y2, 0.0, f('#26211e', 2, 'wood'), 'rvstones');
  const px = 0.115, r = 0.062, pz = 0.045, top = y2 + r * 1.3; k.lathe([[0, 0], [r * 0.72, 0], [r * 0.78, r * 0.1], [r * 0.96, r * 1.15], [r, r * 1.3], [r * 0.93, r * 1.31], [r * 0.88, r * 1.12], [0, r * 1.1]], f('#bdb6a9', 1, 'concrete'), px, y2, pz); k.cyl(r * 0.88, r * 0.88, 0.003, px, y2 + r * 1.12, pz, M('fabric', '#4b382b'));
  const out = (a, len, x1, drop) => [[px + a * 0.2, top - 0.02, pz], [px + a * 0.5, top + 0.045, pz + 0.035], [px + a, top + 0.012, pz + 0.085], [px + x1 * 0.8, y2 - drop * 0.3, pz + 0.135], [px + x1, y2 - drop * 0.7, pz + 0.138], [px + x1 * 1.05 + len, y2 - drop, pz + 0.133]];
  rvPothos(k, [out(-0.05, -0.012, -0.075, 0.27), out(0.035, 0.014, 0.05, 0.36), out(0.0, -0.01, -0.012, 0.15), [[px + 0.01, top - 0.02, pz], [px + 0.05, top + 0.06, pz + 0.01], [px + 0.105, top + 0.07, pz + 0.03], [px + 0.14, top + 0.03, pz + 0.05]], [[px - 0.01, top - 0.02, pz], [px - 0.03, top + 0.075, pz - 0.01], [px - 0.055, top + 0.115, pz + 0.01]], [[px, top - 0.02, pz - 0.01], [px + 0.025, top + 0.09, pz - 0.02], [px + 0.04, top + 0.145, pz]]], 3);
  rvSandglass(k, 0.335, y2, 0.03, f('#7a4f33', 4, 'wood'));
  // 4段目: 花器、小さなつぼ、本
  const q = rvPile(k, -0.3, y3, 0.02, [[0.225, 0.03, 0.17, -0.05], [0.2, 0.024, 0.155, 0.08]], 3), blk = f('#2e2c2a', 3), ring = k.sub(-0.3, q + 0.058, 0.03, 0, 0.35);
  ring.add(cached(geoCache, 'rvring', () => new THREE.TorusGeometry(0.039, 0.0185, 20, 56)), paint(blk), 0, 0, 0); ring.lathe([[0, 0], [0.017, 0], [0.017, 0.003], [0.013, 0.008]], blk, 0, -0.058, 0); ring.lathe([[0.012, 0], [0.0095, 0.008], [0.0105, 0.016], [0.0085, 0.016], [0.007, 0.004]], blk, 0, 0.054, 0);
  rvFluted(k, [[0, 0], [0.034, 0], [0.042, 0.004], [0.064, 0.04], [0.071, 0.085], [0.06, 0.13], [0.034, 0.165], [0.029, 0.185], [0.035, 0.2], [0.032, 0.201], [0.0255, 0.185], [0.027, 0.165]], 28, 0.0045, f('#d9cdb9', 1, 'concrete'), -0.075, y3, 0.02);
  rvBooks(k, 0.04, 0.405, y3, 0.02, 0.28, 240);
}
if (CATALOG.mrack) { const d = CATALOG.mrack, same = { tinted: true, forms: { kawaii: [SIMPLE], real: ['雑貨つき'], kara: ['棚だけ'] } }, W = [0.845, 0.336, 0, 0], F = RV_RACK.map(y => y + 0.022); // steps: [幅, 奥行き, x, z, 高さ, 置ける物の高さ, やわらかい物も置ける]。先頭が天板
  FORMS.mrack = { kawaii: { ...d, ...same }, real: { ...d, ...same, build: rvRack }, kara: { ...d, ...same, build: rvIron, shelves: true, split: true, fill: undefined, steps: [[...W, F[4], undefined, true], ...F.slice(0, 4).reverse().map((y, i) => [...W, y, i ? 0.365 : 0.345, true])] } }; Object.assign(d, same, { real: 'real', mixed: true }); }
