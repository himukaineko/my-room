// 洗濯機。ドラム式と縦型。約束ごとは modern.js と同じ。角の丸い箱は bath.js の pile で作る
(() => {
const GAP = M('matte', '#2a2826'), CHROME = M('metal', '#cfd3d7'), KURO = M('gloss', '#1d2024'), SHIRO = M('matte', '#eef0ee'), METALS = ['#c9ced6', '#e0b45a', '#3f3a45', '#c08a6a'];
const feet = (k, x, z) => { for (const s of [-1, 1]) for (const q of [-1, 1]) k.cyl(0.024, 0.027, 0.03, s * x, 0, q * z, GAP); };
// 丸い穴のあいた胴。穴は奥まで空いていて、中に槽が入る。[高さ, 奥, 手前, 穴の中心の高さ]
const HOLE = 0.243;
const shell = (W, y0, y1, b, f, cy) => cached(geoCache, ['sentakushell', W, y0, y1, b, f, cy].join(), () => {
  const e = 0.02, r = 0.034, s = new THREE.Shape(), q = new THREE.Path(), x = W - e - r, v = 0.002, X = W - e - v, t = y1 - e - v, u = y0 + e + r, h = Math.PI / 2;
  s.absarc(X, t, v, 0, h); s.absarc(-X, t, v, h, h * 2); s.absarc(-x, u, r, h * 2, h * 3); s.absarc(x, u, r, h * 3, h * 4); s.closePath(); q.absarc(0, cy, HOLE + e, 0, h * 4, true); s.holes.push(q);
  const g = new THREE.ExtrudeGeometry(s, { depth: f - b - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 5, curveSegments: 14 }).translate(0, 0, b + e); smooth(g);
  const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) if (p.getZ(i) > f - 1e-4) n.setXYZ(i, 0, 0, 1); return meterUV(g); // 前の面は平らに
});
// 槽の内側の小さな穴。1つの形にまとめる。+y が手前
const holes = (R, y0, y1) => cached(geoCache, ['sentakuholes', R, y0, y1].join(), () => {
  const pos = [], put = (c, u, v, r) => { for (let i = 0; i < 6; i++) for (const q of [null, i + 1, i]) { const a = (q || 0) * Math.PI / 3, s = q === null ? 0 : r; pos.push(...c.map((w, j) => w + (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * s)); } };
  for (let j = 0; j < 9; j++) for (let i = 0; i < 40; i++) { const a = (i + (j % 2) / 2) / 40 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); put([c * R, y0 + (y1 - y0) * j / 8, s * R], [0, 1, 0], [-s, 0, c], 0.0042); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
});
// くしゃっとした布。槽の丸みに沿って底にたまる。[横, 奥, 底からの高さ, 大きさ3つ, 番号]
const crumple = (R, x0, y0, up, a, b, c, seed) => cached(geoCache, ['sentakununo', R, x0, y0, up, a, b, c, seed].join(), () => {
  const g = new THREE.SphereGeometry(1, 60, 40), p = g.attributes.position, uv = g.attributes.uv, q = i => rnd(seed * 17 + i) * 6.283, rid = v => 1 - Math.abs(Math.sin(v));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), wx = x + 0.35 * Math.sin(2.3 * z + q(1)) + 0.2 * Math.sin(4.1 * y + q(2)), wy = y + 0.35 * Math.sin(2.7 * x + q(3)), wz = z + 0.3 * Math.sin(2.9 * y + q(4));
    const k = 0.78 + 0.24 * rid(2.1 * wx + 1.5 * wz + q(5)) + 0.13 * rid(3.4 * wy - 2.2 * wx + q(6)) + 0.1 * rid(6.3 * wz + 3.1 * wy + q(7)) - 0.08 * rid(5.2 * wx - 4 * wy + q(8));
    let X = x0 + x * a * k, Y = y0 + y * b * k, Z = R - up - z * c * k; const l = Math.hypot(X, Z), m = R - 0.006; if (l > m) { X *= m / l; Z *= m / l; }
    p.setXYZ(i, X, Y, Z); uv.setXY(i, (X + Z * 0.6) * 2, (Y + Z * 0.6) * 2);
  }
  return smooth(g);
});
// 7本の線で出す数字
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 8: 'abcdefg' }, digit = (k, n, x, y, z, h, col) => { const w = h * 0.5, t = h * 0.12, at = { a: [0, h / 2, 1], g: [0, 0, 1], d: [0, -h / 2, 1], f: [-w / 2, h / 4], b: [w / 2, h / 4], e: [-w / 2, -h / 4], c: [w / 2, -h / 4] }; for (const s of SEG[n]) { const [a, b, q] = at[s]; k.box(q ? w * 0.8 : t, q ? t : h * 0.42, 0.0006, x + a, y + b - (q ? t : h * 0.42) / 2, z, col, 0.0002).castShadow = false; } };
function drum(k) {
  const c = k.c, W = 0.3, b = -0.345, f = 0.28, cy = 0.468, T = 0.945, line = shade(c, REAL ? -0.3 : -0.18), DRUMC = M('metal', '#c4c9cc'), GOMU = M('matte', '#6b6e70');
  feet(k, 0.23, 0.23); k.add(shell(W, 0.028, T + 0.026, b, f, cy), paint(c), 0, 0, 0);
  k.box(0.6, 0.006, 0.6255, 0, T, -0.0325, line, 0.001); k.box(0.604, 0.03, 0.634, 0, 0.95, -0.0305, c, 0.011); back(k, 0.54, 0.07, 0.92, b); // 天板と背中
  k.box(0.556, 0.004, 0.005, 0, 0.805, f - 0.001, line, 0.0004); k.box(0.556, 0.004, 0.005, 0, 0.158, f - 0.001, line, 0.0004);
  // 槽。i の +y が手前、+z が下
  const i = k.sub(0, cy, f, Math.PI / 2), R = 0.234;
  i.lathe([[0.176, -0.052], [0.196, -0.05], [0.216, -0.058], [0.23, -0.072], [R, -0.1], [R, -0.44], [0.228, -0.478], [0.2, -0.488], [0.1, -0.466], [0.001, -0.462]], DRUMC, 0, 0, 0);
  i.cyl(0.24, 0.24, 0.004, 0, -0.51, 0, GAP); i.add(holes(R - 0.0012, -0.12, -0.44), paint(GAP), 0, 0, 0).castShadow = false; i.cyl(0.05, 0.062, 0.012, 0, -0.464, 0, DRUMC);
  for (let n = 0; n < 6; n++) { const a = n * Math.PI / 3; i.rod([Math.cos(a) * 0.06, -0.462, Math.sin(a) * 0.06], [Math.cos(a) * 0.19, -0.475, Math.sin(a) * 0.19], 0.007, DRUMC); }
  for (const a of [-0.35, Math.PI + 0.35, -Math.PI / 2]) { const m = i.box(0.05, 0.3, 0.04, 0, 0, 0, M('matte', '#d9dcdc'), 0.018); m.position.set(Math.cos(a) * (R - 0.012), -0.28, Math.sin(a) * (R - 0.012)); m.rotation.y = -a; } // かき上げる羽根
  i.lathe([[0.246, -0.004], [0.222, -0.006], [0.204, -0.014], [0.198, -0.026], [0.206, -0.036], [0.2, -0.045], [0.184, -0.048], [0.174, -0.056], [0.177, -0.066]], GOMU, 0, 0, 0); // ゴムのパッキン
  // 洗濯物。底にたまって、奥まで続く
  for (const [q, ...s] of [[M('fabric', '#ece7dc'), 0.1, -0.175, 0.045, 0.082, 0.08, 0.068, 1], [M('fabric', '#8ea6ba'), -0.082, -0.175, 0.052, 0.1, 0.085, 0.078, 2], [M('knit', '#c08f86'), 0.09, -0.32, 0.105, 0.11, 0.075, 0.1, 4], [M('fabric', '#46546a'), -0.085, -0.345, 0.12, 0.1, 0.075, 0.1, 3], [M('fabric', '#97a690'), 0.005, -0.255, 0.112, 0.1, 0.05, 0.052, 6]]) i.add(crumple(R, ...s), paint(REAL ? q : hexOf(q)), 0, 0, 0);
  // 扉。少し上を向く
  const g = k.sub(0, cy, f + 0.004, Math.PI / 2 - 0.045);
  g.lathe([[0.272, -0.03], [0.273, -0.004], [0.271, 0.01], [0.263, 0.021], [0.25, 0.026], [0.238, 0.025], [0.232, 0.019]], c, 0, 0, 0);
  g.lathe([[0.233, 0.0], [0.234, 0.022], [0.231, 0.034], [0.223, 0.041], [0.213, 0.042], [0.206, 0.037], [0.204, 0.026]], k.c2, 0, 0, 0); g.lathe([[0.206, 0.03], [0.198, 0.034], [0.188, 0.031], [0.182, 0.022], [0.18, 0.008], [0.176, -0.012], [0.172, -0.03]], KURO, 0, 0, 0);
  const lens = g.lathe([[0.19, 0.03], [0.176, 0.037], [0.145, 0.046], [0.1, 0.053], [0.05, 0.0565], [0.001, 0.0575]], c, 0, 0, 0); lens.material = clearGlass(); lens.castShadow = false;
  // 取っ手と、ちょうつがい
  g.tube([-0.3, -0.18, 0, 0.18, 0.3].map((a, n) => [Math.cos(a) * 0.247, n % 4 ? 0.044 : 0.026, Math.sin(a) * 0.247]), 0.0075, k.c2); for (const s of [-1, 1]) { g.box(0.026, 0.02, 0.05, -0.262, 0.004, s * 0.062, k.c2, 0.006); }
  // 洗剤の引き出し
  k.box(0.156, 0.112, 0.006, -0.2, 0.821, f - 0.0025, line, 0.004); k.box(0.151, 0.107, 0.01, -0.2, 0.8235, f - 0.002, c, 0.005); k.box(0.082, 0.024, 0.004, -0.2, 0.834, f + 0.0016, line, 0.008); k.box(0.082, 0.007, 0.007, -0.2, 0.853, f + 0.003, c, 0.003);
  // 操作の所。数字の出る画面と、回すつまみ
  k.box(0.395, 0.107, 0.01, 0.088, 0.8235, f - 0.001, KURO, 0.006); const z = f + 0.0043, GLOW = M('matte', '#d8f3f4'), G2 = M('gloss', '#565d63');
  k.box(0.1, 0.05, 0.001, -0.035, 0.853, z, M('gloss', '#26343b'), 0.0004); digit(k, 0, -0.064, 0.879, z + 0.0008, 0.026, GLOW); digit(k, 4, -0.034, 0.879, z + 0.0008, 0.026, GLOW); digit(k, 8, -0.01, 0.879, z + 0.0008, 0.026, GLOW); for (const y of [0.873, 0.883]) k.box(0.003, 0.003, 0.0006, -0.049, y, z + 0.0008, GLOW, 0.0002).castShadow = false;
  for (let n = 0; n < 4; n++) k.box(0.014, 0.0024, 0.0006, -0.071 + n * 0.024, 0.8385, z, SHIRO, 0.0002).castShadow = false;
  k.disc(0.031, 0.003, 0.075, 0.877, z + 0.001, G2); k.disc(0.0265, 0.018, 0.075, 0.877, z + 0.009, k.c2); k.disc(0.022, 0.0012, 0.075, 0.877, z + 0.0184, KURO).castShadow = false; k.box(0.0028, 0.012, 0.001, 0.075, 0.885, z + 0.0193, SHIRO, 0.0003).castShadow = false;
  for (let n = 0; n < 12; n++) { const a = n / 12 * Math.PI * 2; k.box(0.0026, 0.0026, 0.0006, 0.075 + Math.sin(a) * 0.038, 0.8757 + Math.cos(a) * 0.038, z, n === 2 ? M('matte', '#e0a35c') : SHIRO, 0.0002).castShadow = false; }
  for (let n = 0; n < 3; n++) for (const [y, w] of [[0.897, 0], [0.857, 1]]) { const x = 0.146 + n * 0.038; k.box(0.027, 0.014, 0.0022, x, y - 0.007, z, G2, 0.003).castShadow = false; k.box(0.013 + ((n + w) % 2) * 0.006, 0.0018, 0.0006, x, y - 0.014, z, SHIRO, 0.0002).castShadow = false; }
  k.disc(0.0045, 0.001, 0.222, 0.897, z + 0.0016, M('gloss', '#e0a35c')).castShadow = false;
  // 糸くずの受け口
  k.box(0.13, 0.082, 0.006, 0.19, 0.054, f - 0.0025, line, 0.004); k.box(0.125, 0.077, 0.009, 0.19, 0.0565, f - 0.002, c, 0.005); k.box(0.046, 0.012, 0.004, 0.19, 0.113, f + 0.0012, line, 0.005);
}
const clearGlass = () => cached(matCache, 'sentakuglass' + REAL, () => { const m = new THREE.MeshStandardMaterial({ color: REAL ? '#3a454b' : '#8fa3ad', roughness: REAL ? 0.05 : 0.35, transparent: true, opacity: REAL ? 0.13 : 0.16, depthWrite: false }); m.userData.env = 1.1; if (REAL) { m.envMapIntensity = 1.1 * envPower; realMats.push(m); } return m; });
// 背中の板。ねじ、押し出しのすじ、ホースとコード。z は背中の面
function back(k, w, y0, y1, z, hot) {
  const c = shade(k.c, REAL ? -0.12 : -0.07), h = y1 - y0, G = M('matte', '#a9adaf'); k.box(w, h, 0.012, 0, y0, z + 0.004, c, 0.003);
  for (let n = 0; n < 4; n++) k.box(w * 0.62, 0.014, 0.004, 0, y0 + h * (0.42 + n * 0.09), z - 0.0018, c, 0.0018);
  for (const s of [-1, 1]) for (const q of [0.03, 0.5, 0.97]) k.disc(0.006, 0.003, s * (w / 2 - 0.016), y0 + h * q, z - 0.002, CHROME);
  k.tube([[-w * 0.36, y0 + 0.05, z], [-w * 0.37, y0 + h * 0.4, z], [-w * 0.36, y0 + h * 0.74, z], [-w * 0.28, y0 + h * 0.8, z], [-w * 0.21, y0 + h * 0.74, z], [-w * 0.2, y0 + h * 0.3, z], [-w * 0.21, y0 + 0.02, z]], 0.0075, G); // 排水のホース
  k.tube([[w * 0.34, y0 + h * 0.24, z], [w * 0.36, y0 + h * 0.12, z], [w * 0.3, y0 + 0.02, z]], 0.0035, GAP); k.box(0.04, 0.03, 0.008, w * 0.34, y0 + h * 0.24, z - 0.001, GAP, 0.003); // コード
}
// 上から見た形を立てた箱。hole は穴のふちを描く。lean は手前に下がるぐあい
const block = (key, w, z0, z1, r, y0, y1, e, hole, lean = 0) => cached(geoCache, 'sentakublock' + key, () => {
  const h = Math.PI / 2, s = new THREE.Shape(), rr = (q, w, a, b, r, ccw) => { const x = w - r, P = [[x, b - r, 0], [-x, b - r, h], [-x, a + r, h * 2], [x, a + r, h * 3]]; if (ccw) for (const [X, Y, t] of P) q.absarc(X, Y, r, t, t + h); else for (const [X, Y, t] of P.reverse()) q.absarc(X, Y, r, t + h, t, true); q.closePath(); };
  rr(s, w - e, -z1 + e, -z0 - e, r - e, true); for (const H of hole || []) { const q = new THREE.Path(); if (H.length === 2) q.absarc(0, -H[1], H[0] + e, 0, h * 4, true); else rr(q, H[0] + e, -H[2] - e, -H[1] + e, H[3] + e, false); s.holes.push(q); }
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 4, curveSegments: hole?.some(H => H.length === 2) ? 28 : 8 }).translate(0, 0, y0 + e); g.rotateX(-h); smooth(g);
  const p = g.attributes.position, n = g.attributes.normal, m = (y0 + y1) / 2; for (let i = 0; i < p.count; i++) { if (p.getY(i) > y1 - 1e-4) n.setXYZ(i, 0, 1, 0); if (lean && p.getY(i) > m) { p.setY(i, p.getY(i) - p.getZ(i) * lean); if (n.getY(i) > 0.9) n.setXYZ(i, 0, 1 / Math.hypot(1, lean), lean / Math.hypot(1, lean)); } }
  return meterUV(g);
});
function topLoad(k) {
  const c = k.c, W = 0.28, b = -0.285, f = 0.28, L = 0.16, T = 0.9, zc = -0.018, line = shade(c, REAL ? -0.3 : -0.18), low = shade(c, REAL ? -0.16 : -0.09), TUB = M('metal', '#c4c9cc'), G2 = M('gloss', '#565d63'), GLOW = M('matte', '#d8f3f4');
  feet(k, 0.21, 0.21);
  k.add(block('dai', 0.272, b + 0.006, f - 0.008, 0.05, 0.028, 0.095, 0.008), paint(low), 0, 0, 0); // 下の台
  k.add(block('do', W, b, f, 0.056, 0.088, T - 0.045, 0.006, [[0.212, zc]], L), paint(c), 0, 0, 0);
  k.add(block('suki', W - 0.006, b + 0.006, f - 0.006, 0.05, T - 0.056, T - 0.036, 0.002, [[0.225, zc]], L), paint(line), 0, 0, 0).position.y = 0;
  back(k, 0.44, 0.12, 0.84, b);
  // 横の手かけと、前の札
  for (const s of [-1, 1]) { k.box(0.006, 0.034, 0.13, s * (W - 0.0015), 0.735, 0.02, line, 0.0028); k.box(0.012, 0.01, 0.13, s * (W - 0.002), 0.762, 0.02, c, 0.004); }
  k.box(0.09, 0.017, 0.003, -0.165, 0.755, f - 0.0002, M('metal', '#b9bfc4'), 0.0014); for (let n = 0; n < 5; n++) k.box(0.0085, 0.006, 0.001, -0.191 + n * 0.013, 0.7605, f + 0.0014, GAP, 0.0004).castShadow = false;
  k.box(0.058, 0.074, 0.0016, 0.185, 0.69, f, SHIRO, 0.0007); k.box(0.058, 0.016, 0.0018, 0.185, 0.748, f + 0.0002, M('matte', '#6f97a8'), 0.0008); for (let n = 0; n < 3; n++) k.box(0.04 - n * 0.008, 0.0036, 0.0008, 0.18 - n * 0.004, 0.734 - n * 0.012, f + 0.0009, M('matte', '#9aa1a5'), 0.0003).castShadow = false;
  // 槽。k と同じ向きで、+y が口
  const i = k.sub(0, 0, zc), R = 0.196;
  i.lathe([[0.216, 0.822], [0.206, 0.812], [0.2, 0.795], [0.188, 0.79], [0.178, 0.78], [0.178, 0.752], [0.188, 0.742], [R, 0.735]], M('matte', '#dfe2e2'), 0, 0, 0); i.lathe([[R, 0.742], [R, 0.6], [R, 0.42], [0.186, 0.385], [0.16, 0.38], [0.08, 0.38], [0.001, 0.38]], TUB, 0, 0, 0); i.add(holes(R - 0.0012, 0.45, 0.71), paint(GAP), 0, 0, 0).castShadow = false;
  for (let n = 0; n < 8; n++) { const a = (n + 0.5) * Math.PI / 4, m = i.box(0.012, 0.32, 0.009, 0, 0.41, 0, TUB, 0.004); m.position.x = Math.cos(a) * (R - 0.003); m.position.z = Math.sin(a) * (R - 0.003); m.rotation.y = -a; }
  { const a = -2.2, m = i.box(0.018, 0.26, 0.075, 0, 0.45, 0, M('matte', '#d3d8d9'), 0.008); m.position.x = Math.cos(a) * (R - 0.006); m.position.z = Math.sin(a) * (R - 0.006); m.rotation.y = -a; } // 糸くずフィルター
  i.lathe([[0.15, 0.386], [0.14, 0.396], [0.08, 0.402], [0.05, 0.42], [0.001, 0.426]], M('matte', '#cfd5d8'), 0, 0, 0); // 底の羽根
  for (const [q, x, y, z, a, h, d, n] of [[M('fabric', '#46546a'), -0.075, 0.595, -0.07, 0.115, 0.085, 0.105, 3], [M('knit', '#c08f86'), 0.08, 0.6, -0.075, 0.11, 0.08, 0.1, 4], [M('fabric', '#ece7dc'), 0.07, 0.615, 0.075, 0.115, 0.075, 0.105, 1], [M('fabric', '#8ea6ba'), -0.085, 0.62, 0.07, 0.1, 0.07, 0.11, 2], [M('fabric', '#97a690'), -0.005, 0.67, -0.005, 0.085, 0.045, 0.08, 6]]) i.add(crumple(R, x, y, R - z, a, h, d, n), paint(REAL ? q : hexOf(q)), 0, 0, 0);
  // 上の枠。g の +y が外、+z が手前
  const g = k.sub(0, T, 0, Math.atan(L)); g.add(block('waku', 0.286, -0.29, 0.29, 0.056, -0.042, 0, 0.012, [[0.212, -0.2, 0.158, 0.045]]), paint(c), 0, 0, 0);
  // 操作の所
  g.add(block('ban', 0.248, 0.19, 0.27, 0.016, -0.004, 0.005, 0.002), paint(KURO), 0, 0, 0); const p = g.sub(0, 0.0052, 0.23, -Math.PI / 2);
  p.box(0.082, 0.046, 0.001, -0.02, -0.023, 0, M('gloss', '#26343b'), 0.0004); [[3, -0.043], [5, -0.013], [1, 0.0]].forEach(([n, x]) => digit(p, n, x, 0.003, 0.0008, 0.024, GLOW)); for (const y of [-0.004, 0.006]) p.box(0.0028, 0.0028, 0.0006, -0.028, y, 0.0008, GLOW, 0.0002).castShadow = false; for (let n = 0; n < 3; n++) p.box(0.013, 0.0022, 0.0006, -0.043 + n * 0.022, -0.0175, 0.0008, SHIRO, 0.0002).castShadow = false;
  for (let n = 0; n < 4; n++) for (const y of [0.018, -0.012]) { const x = -0.215 + n * 0.038; p.box(0.027, 0.013, 0.002, x, y - 0.0065, 0.0006, G2, 0.003).castShadow = false; p.box(0.012 + (n % 2) * 0.006, 0.0018, 0.0006, x, y - 0.0125, 0.0002, SHIRO, 0.0002).castShadow = false; }
  for (let n = 0; n < 2; n++) for (const y of [0.018, -0.012]) { const x = 0.05 + n * 0.038; p.box(0.027, 0.013, 0.002, x, y - 0.0065, 0.0006, G2, 0.003).castShadow = false; p.box(0.015, 0.0018, 0.0006, x, y - 0.0125, 0.0002, SHIRO, 0.0002).castShadow = false; }
  p.disc(0.0145, 0.003, 0.138, 0.002, 0.001, G2); p.disc(0.0045, 0.001, 0.138, 0.002, 0.003, SHIRO).castShadow = false; p.disc(0.024, 0.002, 0.2, 0.002, 0.0006, M('metal', '#b9bfc4')); p.disc(0.0205, 0.0045, 0.2, 0.002, 0.0022, M('gloss', '#d98a4a')); p.box(0.0026, 0.011, 0.0008, 0.196, -0.0035, 0.0046, SHIRO, 0.0003).castShadow = false; p.box(0.0026, 0.011, 0.0008, 0.203, -0.0035, 0.0046, SHIRO, 0.0003).castShadow = false;
  // 2つに折れるふた。枠とガラス
  const FR = paint(k.c2); g.add(block('futa1', 0.232, -0.212, -0.026, 0.02, 0.001, 0.018, 0.004, [[0.206, -0.19, -0.042, 0.012]]), FR, 0, 0, 0); g.add(block('futa2', 0.232, -0.021, 0.178, 0.02, 0.001, 0.018, 0.004, [[0.206, -0.005, 0.146, 0.012]]), FR, 0, 0, 0);
  for (const [z, d] of [[-0.116, 0.156], [0.0705, 0.159]]) { const m = g.box(0.42, 0.004, d, 0, 0.009, z, c, 0.0015); m.material = clearGlass(); m.castShadow = false; }
  for (const x of [-0.17, 0, 0.17]) g.rod([x - 0.028, 0.0165, -0.0235], [x + 0.028, 0.0165, -0.0235], 0.0045, k.c2); g.box(0.15, 0.014, 0.022, 0, 0.012, 0.171, k.c2, 0.006); g.box(0.12, 0.006, 0.004, 0, 0.012, 0.182, GAP, 0.0018);
  // 後ろの台と、水の入口
  const y = T + L * 0.255; k.add(block('dai2', 0.262, -0.29, -0.22, 0.022, 0, 0.052, 0.01), paint(c), 0, y - 0.004, 0); for (const s of [-1, 1]) g.rod([s * 0.2 - 0.022, 0.013, -0.213], [s * 0.2 + 0.022, 0.013, -0.213], 0.006, k.c2);
  k.box(0.15, 0.003, 0.034, -0.13, y + 0.047, -0.255, line, 0.0014); k.box(0.144, 0.004, 0.029, -0.13, y + 0.0475, -0.255, c, 0.0018); // 洗剤のふた
  k.cyl(0.021, 0.024, 0.008, 0.18, y + 0.046, -0.256, line); k.cyl(0.016, 0.017, 0.022, 0.18, y + 0.052, -0.256, CHROME); k.cyl(0.0185, 0.0185, 0.009, 0.18, y + 0.059, -0.256, M('matte', '#5f88a0'));
}
const build = k => (k.pose === 'tate' ? topLoad : drum)(k);
joinCatalog({ ysentaku: { group: 'store', tab: 'tech', mixed: true, name: '洗濯機', w: 0.6, d: 0.7, h: 0.98, top: 0.98, m: 'gloss', rc: '#f1f0ec', two: ['本体', '扉のふち', CHROME, METALS], forms: { drum: ['ドラム式'], tate: ['縦型'] }, build } }, 'modern');
FORMS.ysentaku = { drum: CATALOG.ysentaku, tate: { ...CATALOG.ysentaku, w: 0.56, d: 0.6, h: 1.01, top: undefined, two: ['本体', 'ふた', M('gloss', '#4a5258'), FABRIC] } };
})();
