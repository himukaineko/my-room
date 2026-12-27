// 筆と硯と半紙、低いスツール、おふだ。約束ごとは modern.js と同じ

// ---------- 筆で書く ----------
// 1画は「x y 太さ」の並び。字は 100×100 のます目で書く。フォントを使わないので、どの端末でも同じ字になる
const INK_CHARS = {
  家: '50 3 5,53 12 9;17 17 9,13 30 4;17 19 5,50 17 5,86 17 8,79 29 3;27 35 5,74 33 7;52 35 6,38 48 5,15 58 2;39 44 5,55 58 7,57 82 8,42 94 2;47 57 5,34 67 4,13 76 2;54 69 5,38 82 4,10 93 2;84 43 7,72 53 4,59 60 2;60 56 4,74 72 7,94 88 10',
  内: '16 28 7,17 60 6,16 93 7;16 30 5,50 28 5,85 28 8,85 60 7,85 91 8,73 85 2;51 7 7,48 40 6,26 71 2;50 41 4,62 53 6,73 66 9',
  安: '50 4 5,53 14 9;19 20 9,15 34 4;19 22 5,50 20 5,85 20 8,77 33 3;47 32 7,37 53 5,30 66 6,50 76 5,70 92 9;67 45 7,58 68 6,40 82 4,17 94 2;9 55 7,50 51 5,92 53 9',
  全: '50 5 8,34 28 6,7 47 2;50 7 4,68 28 7,94 46 11;32 47 6,69 45 7;29 67 6,71 65 7;50 46 7,50 90 6;13 92 7,50 89 5,89 91 9',
  封: '13 22 6,46 19 7;29 5 7,29 45 6;7 45 6,51 42 7;13 64 6,46 61 7;29 45 6,29 88 6;5 91 7,28 88 5,51 82 6;54 36 6,94 32 8;77 5 8,78 50 7,77 90 8,64 80 2;59 52 5,67 65 9',
  夢: '13 13 6,50 11 5,88 11 7;34 3 6,36 21 5;67 3 6,63 21 5;21 27 6,25 46 5;21 28 5,50 27 5,79 27 7,74 46 5;41 29 4,42 44 4;59 29 4,58 44 4;26 46 5,74 45 5;13 54 8,9 67 4;13 56 5,50 54 5,90 54 8,82 67 3;47 59 7,36 74 5,17 86 2;45 69 5,72 67 8,57 87 6,24 100 2;43 76 4,55 85 7',
};
const strokesOf = s => s.split(';').map(q => q.split(',').map(p => p.split(' ').map(Number)));
// 穂先を寝かせた楕円を、線にそって少しずつ押していく
function inkStrokes(x, list, X, Y, s, color, fat = 1) {
  x.fillStyle = color;
  list.forEach((pts, n) => {
    const v = pts.map(p => new THREE.Vector3(...p)), c = v.length > 2 ? new THREE.CatmullRomCurve3(v, false, 'centripetal') : new THREE.LineCurve3(v[0], v[1]), N = Math.max(8, Math.ceil(c.getLength() * s / 1.2));
    for (let i = 0; i <= N; i++) { const p = c.getPoint(i / N), r = Math.max(0.5, p.z) * s * fat * (0.5 + (rnd(n * 31 + Math.floor(i / 5)) - 0.5) * 0.05); x.beginPath(); x.ellipse(X + p.x * s, Y + p.y * s, r * 1.12, r * 0.78, 0.75, 0, 7); x.fill(); }
  });
}
const inkChar = (x, ch, X, Y, s, color, fat) => inkStrokes(x, strokesOf(INK_CHARS[ch]), X, Y, s / 100, color, fat);
// 和紙の地。色の上に、細い繊維を散らす
function washiGround(x, w, h, c, seed) {
  x.fillStyle = c; x.fillRect(0, 0, w, h); x.lineCap = 'round';
  for (let i = 0; i < 240; i++) { const a = rnd(i + seed) * w, b = rnd(i + seed + 300) * h, t = rnd(i + seed + 600) * 6.3, l = w * (0.02 + rnd(i + 7) * 0.05); x.strokeStyle = i % 2 ? 'rgba(255,255,255,.26)' : 'rgba(110,80,40,.07)'; x.lineWidth = w * 0.003; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(t) * l, b + Math.sin(t) * l, a + Math.cos(t + 0.7) * l * 1.8, b + Math.sin(t + 0.7) * l * 1.8); x.stroke(); }
}
// 朱の四角い判。中は、字に見える線だけ
function redSeal(x, X, Y, s, color = '#b8372b') { x.fillStyle = color; x.fillRect(X, Y, s, s); x.strokeStyle = 'rgba(255,244,228,.92)'; x.lineWidth = s * 0.07; x.lineCap = 'butt'; x.strokeRect(X + s * 0.1, Y + s * 0.1, s * 0.8, s * 0.8); for (const [a, b, c, d] of [[0.26, 0.3, 0.46, 0.3], [0.36, 0.2, 0.36, 0.5], [0.24, 0.5, 0.48, 0.5], [0.26, 0.64, 0.46, 0.64], [0.26, 0.78, 0.46, 0.78], [0.6, 0.24, 0.6, 0.78], [0.6, 0.26, 0.76, 0.26], [0.76, 0.26, 0.76, 0.5], [0.6, 0.5, 0.76, 0.5], [0.68, 0.5, 0.76, 0.78]]) { x.beginPath(); x.moveTo(X + a * s, Y + b * s); x.lineTo(X + c * s, Y + d * s); x.stroke(); } }
// 墨でかいた猫。(X, Y) は足もとの中心、s は背の高さ
function inkCat(x, X, Y, s, ink, paper) {
  const P = (a, b) => [X + a * s, Y - b * s], path = (...q) => { x.beginPath(); x.moveTo(...P(...q[0])); for (const [a, b, c, d, e, f] of q.slice(1)) x.bezierCurveTo(...P(a, b), ...P(c, d), ...P(e, f)); };
  x.fillStyle = x.strokeStyle = ink; x.lineCap = x.lineJoin = 'round';
  x.lineWidth = s * 0.075; path([0.17, 0.05], [0.42, -0.02, 0.5, 0.18, 0.37, 0.3], [0.31, 0.36, 0.33, 0.45, 0.42, 0.45]); x.stroke();
  path([-0.23, 0], [-0.32, 0.22, -0.22, 0.42, -0.13, 0.56], [0, 0.6, 0.06, 0.58, 0.12, 0.56], [0.24, 0.4, 0.33, 0.2, 0.23, 0], [0.1, -0.02, -0.1, -0.02, -0.23, 0]); x.fill();
  path([-0.235, 0.76], [-0.25, 0.86, -0.25, 0.95, -0.22, 1], [-0.16, 0.97, -0.1, 0.92, -0.07, 0.895], [-0.02, 0.905, 0.02, 0.905, 0.07, 0.895], [0.1, 0.92, 0.16, 0.97, 0.22, 1], [0.25, 0.95, 0.25, 0.86, 0.235, 0.76], [0.25, 0.6, 0.12, 0.52, 0, 0.52], [-0.12, 0.52, -0.25, 0.6, -0.235, 0.76]); x.fill();
  x.fillStyle = x.strokeStyle = paper; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(...P(d * 0.105, 0.735), s * 0.045, s * 0.052, 0, 0, 7); x.fill(); x.lineWidth = s * 0.009; for (const t of [-1, 0, 1]) { x.beginPath(); x.moveTo(...P(d * 0.085, 0.635 + t * 0.012)); x.lineTo(...P(d * 0.2, 0.64 + t * 0.035)); x.stroke(); } }
  x.lineWidth = s * 0.012; for (const d of [-1, 1]) { path([0, 0.645], [d * 0.005, 0.605, d * 0.045, 0.605, d * 0.055, 0.63]); x.stroke(); } x.beginPath(); x.ellipse(...P(0, 0.658), s * 0.018, s * 0.012, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(...P(0, 0.03)); x.lineTo(...P(0, 0.2)); x.stroke();
  x.fillStyle = ink; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(...P(d * 0.1, 0.735), s * 0.014, s * 0.038, 0, 0, 7); x.fill(); }
}
// 描いた紙。色を選んでいる間に何度も作り直すので、使い終わったら片づける(daily.js の貼るポスターと同じ)
function paperFace(k, W, H, draw) {
  const t = canvasTexture(W, H, x => draw(x, W, H, hexOf(k.c), hexOf(k.c2))); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); m.userData.env = 0.8; m.envMapIntensity = 0.8 * envPower; realMats.push(m); (k.g.userData.pics ||= []).push(m); return m;
}

// ---------- 筆 ----------
const SUMI = M('gloss', '#141416');
// 穂先が原点、軸は +z へのびる。l は全体の長さ
function brush(g, l, r, col, wet = true) {
  const tip = l * 0.2, put = (m, z) => { m.rotation.x = Math.PI / 2; m.position.set(0, 0, z); return m; };
  put(g.lathe([[0.0004, 0], [r * 0.45, tip * 0.3], [r * 0.98, tip * 0.68], [r * 0.86, tip]], wet ? SUMI : M('matte', '#efe6d2'), 0, 0, 0), 0);
  if (wet) put(g.lathe([[r * 1.0, tip * 0.7], [r * 0.99, tip * 0.8], [r * 0.9, tip * 1.01]], M('matte', '#e6dcc6'), 0, 0, 0), 0);
  put(g.cyl(r * 1.05, r * 0.98, l * 0.05, 0, 0, 0, IRON), tip + l * 0.025); put(g.cyl(r * 0.92, r * 1.02, l * 0.72, 0, 0, 0, col), tip + l * 0.41);
  put(g.cyl(r * 0.8, r * 0.95, l * 0.02, 0, 0, 0, IRON), l * 0.98);
  const loop = g.add(cached(geoCache, 'fudehimo', () => new THREE.TorusGeometry(0.006, 0.0007, 5, 18)), paint(M('fabric', '#a8372c')), 0, 0, l + 0.0055); loop.rotation.x = Math.PI / 2;
}
function brushes(k) {
  if (k.pose === 'tate') { // 筆立てに、穂先を上にして
    k.lathe([[0.001, 0], [0.032, 0.001], [0.036, 0.012], [0.035, 0.06], [0.037, 0.108], [0.0345, 0.11], [0.0325, 0.1], [0.032, 0.02], [0.001, 0.014]], k.c2, 0, 0, 0);
    [[0.018, 0.4, 0.27, 0.0062], [-0.016, 2.3, 0.245, 0.0048], [0.014, 4.2, 0.255, 0.0075], [-0.004, 5.6, 0.215, 0.004]].forEach(([, a, l, r], i) => { const o = new THREE.Vector3(Math.sin(a) * 0.029, 0.112, Math.cos(a) * 0.029), b = new THREE.Vector3(-Math.sin(a) * 0.012, 0.017, -Math.cos(a) * 0.012), d = b.clone().sub(o).normalize(), g = k.sub(0, 0, 0); g.g.position.copy(b).addScaledVector(d, -l); g.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); brush(g, l, r, i % 2 ? shade(k.c, -0.12) : k.c, false); });
    return;
  }
  // 山の形の筆置き
  k.add(cached(geoCache, 'fudeoki', () => { const s = new THREE.Shape(); s.moveTo(-0.04, 0); s.lineTo(-0.041, 0.012); s.bezierCurveTo(-0.036, 0.024, -0.026, 0.024, -0.02, 0.014); s.bezierCurveTo(-0.016, 0.01, -0.013, 0.034, 0, 0.034); s.bezierCurveTo(0.013, 0.034, 0.016, 0.01, 0.02, 0.014); s.bezierCurveTo(0.026, 0.024, 0.036, 0.024, 0.041, 0.012); s.lineTo(0.04, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.0025, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0.002, -0.006); return meterUV(g); }), paint(k.c2), 0, 0, -0.045);
  const g = k.sub(0.018, 0.0315, -0.107); g.g.rotation.set(0.128, -0.06, 0); brush(g, 0.225, 0.0055, k.c);
}
// ---------- 硯 ----------
function inkstone(k) {
  const W = 0.043, D = 0.07;
  k.add(cached(geoCache, 'suzuri', () => { const rr = (q, w, d, r) => { q.moveTo(-w + r, -d); q.lineTo(w - r, -d); q.quadraticCurveTo(w, -d, w, -d + r); q.lineTo(w, d - r); q.quadraticCurveTo(w, d, w - r, d); q.lineTo(-w + r, d); q.quadraticCurveTo(-w, d, -w, d - r); q.lineTo(-w, -d + r); q.quadraticCurveTo(-w, -d, -w + r, -d); return q; }, s = rr(new THREE.Shape(), W, D, 0.006); s.holes.push(rr(new THREE.Path(), W - 0.008, D - 0.009, 0.01)); const g = new THREE.ExtrudeGeometry(s, { depth: 0.017, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.002, 0); return meterUV(g); }), paint(k.c), 0, 0, 0);
  // 墨をする平らな所(陸)から、墨のたまる所(海)へ下がる
  k.add(cached(geoCache, 'suzuririku', () => { const g = new THREE.PlaneGeometry(W * 2 - 0.013, D * 2 - 0.015, 1, 40), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, 0.0155 - 0.0125 * (1 - ramp(-0.045, -0.012, z))); } g.computeVertexNormals(); return meterUV(g); }), paint(shade(k.c, 0.04)), 0, 0, 0);
  k.box(W * 2 - 0.013, 0.0008, 0.034, 0, 0.0125, -0.0445, M('gloss', '#060607'), 0.0003);
  const g = k.sub(0.069, 0, 0.012, 0, -0.16); g.box(0.034, 0.008, 0.03, 0, 0, -0.018, k.c2, 0.002); g.box(0.034, 0.008, 0.012, 0, 0, 0.03, k.c2, 0.002); // 墨と、墨の台
  g.box(0.02, 0.0095, 0.082, 0, 0.008, 0.002, M('matte', '#1d1c1e'), 0.0016); g.box(0.011, 0.0004, 0.036, 0, 0.0174, -0.004, BRASS, 0.0001); g.box(0.0185, 0.0085, 0.008, 0, 0.0085, -0.0375, SUMI, 0.0016);
}
// ---------- 半紙 ----------
const HANSHI = {
  blank: (x, w, h, c) => washiGround(x, w, h, c, 3),
  yume: (x, w, h, c) => { washiGround(x, w, h, c, 3); inkChar(x, '夢', w * 0.13, h * 0.16, w * 0.74, '#1a191b', 1.45); redSeal(x, w * 0.1, h * 0.84, w * 0.085); },
  neko: (x, w, h, c) => { washiGround(x, w, h, c, 3); inkCat(x, w * 0.47, h * 0.8, h * 0.58, '#1f1e20', c); redSeal(x, w * 0.82, h * 0.85, w * 0.08); },
};
function hanshi(k) {
  const w = 0.243, d = 0.334; k.box(0.285, 0.0035, 0.37, 0, 0, 0, k.c2, 0.0015); // 下敷き
  const spare = k.box(w, 0.0008, d, 0.004, 0.0036, 0.004, k.c, 0.0002); spare.rotation.y = 0.018;
  const face = k.photo(w, d) || paperFace(k, 700, 962, HANSHI[k.pose] || HANSHI.blank), m = k.add(cached(geoCache, 'hanshi', () => { const g = new THREE.PlaneGeometry(w, d, 12, 16), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const X = p.getX(i) / w + 0.5, Z = p.getZ(i) / d + 0.5; p.setY(i, 0.0007 + 0.011 * (Math.max(0, X - 0.55) / 0.45) ** 2 * (Math.max(0, Z - 0.6) / 0.4) ** 2 + 0.0008 * Math.sin(Z * 9) * Z); } g.computeVertexNormals(); return g; }), face, 0, 0.0042, 0); m.castShadow = false;
  const bar = k.sub(0, 0.005, -d / 2 + 0.022); bar.box(0.2, 0.011, 0.016, 0, 0, 0, M('metal', '#4b4a4c'), 0.003); bar.disc(0.004, 0.006, 0, 0.0125, 0.003, BRASS).rotation.x = 0; // 文鎮
}
// ---------- 低いスツール ----------
function lowStool(k) {
  if (k.pose === 'kaku') { // 板を組んだ踏み台の形
    k.box(0.4, 0.028, 0.4, 0, 0.232, 0, k.c, 0.005); for (const s of [-1, 1]) { k.box(0.026, 0.234, 0.33, s * 0.15, 0, 0, k.c2, 0.003); for (const z of [-0.09, 0.09]) k.box(0.027, 0.0012, 0.05, s * 0.15, 0.2594, z, shade(k.c2, -0.08), 0.0004); }
    k.box(0.276, 0.045, 0.024, 0, 0.1, 0, k.c2, 0.003); return;
  }
  k.lathe([[0.001, 0.214], [0.15, 0.214], [0.186, 0.222], [0.199, 0.238], [0.197, 0.252], [0.188, 0.2585], [0.17, 0.2585]], k.c, 0, 0, 0); k.cyl(0.189, 0.189, 0.004, 0, 0.256, 0); // 厚い丸太の座面と、ひらいた3本足
  for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5236, p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], [A, B] = [new THREE.Vector3(...p(0.17, 0.009)), new THREE.Vector3(...p(0.108, 0.224))], m = k.cyl(0.021, 0.0145, A.distanceTo(B), 0, 0, 0, k.c2); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); const [X, , Z] = p(0.1, 0); k.cyl(0.0165, 0.0165, 0.0012, X, 0.2597, Z, shade(k.c2, -0.05)); k.box(0.004, 0.0016, 0.031, X, 0.2597, Z, shade(k.c2, -0.3), 0.0004).rotation.y = a; }
}
// ---------- おふだ ----------
const OFUDA = {
  anzen(x, w, h, c, ink) { // 剣先の白いおふだ
    washiGround(x, w, h, c, 9); [...'家内安全'].forEach((ch, i) => inkChar(x, ch, w * 0.23, h * (0.135 + i * 0.183), w * 0.54, ink, 1.4)); redSeal(x, w * 0.37, h * 0.885, w * 0.26);
    x.strokeStyle = 'rgba(90,70,40,.16)'; x.lineWidth = w * 0.006; for (const a of [0.09, 0.91]) { x.beginPath(); x.moveTo(w * a, 0); x.lineTo(w * a, h); x.stroke(); }
  },
  reifu(x, w, h, c, ink) { // 読めない字の霊符
    washiGround(x, w, h, c, 21); const s = w / 100, coil = []; for (let i = 0; i <= 46; i++) { const t = i / 46 * Math.PI * 7; coil.push([50 + Math.cos(t) * (25 - i * 0.2), 104 + i * 1.75 + Math.sin(t) * 8, 3.4 + Math.sin(t) * 0.9]); }
    inkStrokes(x, [...strokesOf('50 13 7,51 17 9;30 24 6,31 28 8;70 24 6,69 28 8;14 48 4,30 38 6,50 34 7,70 38 6,86 48 3;28 52 5,27 84 5;28 53 4,72 52 6,73 84 5;30 68 4,70 67 4;28 84 5,73 83 5;50 36 5,50 98 5;12 92 6,7 130 5,12 172 5,22 190 2;88 92 6,93 130 5,88 172 5,78 190 2;18 206 6,50 202 5,84 206 6;50 192 5,51 240 6,46 276 6,32 284 2;48 226 6,30 252 5,9 270 2;52 226 5,70 246 6,84 268 8,93 264 5,92 250 2;26 222 5,28 230 6;74 220 5,72 229 6'), coil], 0, 0, s, ink, 1.05);
    x.strokeStyle = ink; x.lineWidth = s * 2.2; x.strokeRect(s * 4, s * 4, w - s * 8, h - s * 8); redSeal(x, w * 0.58, h * 0.885, w * 0.24, ink);
  },
  neko(x, w, h, c, ink) { // 昔、ねずみよけに貼った猫の絵
    washiGround(x, w, h, c, 33); inkCat(x, w * 0.47, h * 0.72, w * 0.86, ink, c); const s = w / 100; x.strokeStyle = ink; x.lineWidth = s * 2; x.strokeRect(s * 5, s * 5, w - s * 10, h - s * 10);
    x.fillStyle = '#b8372b'; const paw = (X, Y, r) => { x.beginPath(); x.ellipse(X, Y, r, r * 0.8, 0, 0, 7); x.fill(); for (const [a, b] of [[-1.05, -0.75], [-0.38, -1.3], [0.38, -1.3], [1.05, -0.75]]) { x.beginPath(); x.ellipse(X + a * r, Y + b * r, r * 0.32, r * 0.42, a * 0.3, 0, 7); x.fill(); } }; paw(w * 0.5, h * 0.88, w * 0.105); inkStrokes(x, strokesOf('24 34 4,50 26 6,77 33 3;50 28 5,50 58 5;33 42 6,31 49 3;67 42 6,70 49 3'), 0, 0, s, ink, 1);
  },
};
function ofuda(k) {
  const kind = OFUDA[k.pose] ? k.pose : 'anzen', w = 0.1, h = 0.3, W = 340, H = 1020, face = k.photo(w, h) || paperFace(k, W, H, OFUDA[kind]);
  if (kind !== 'anzen') { const g = poster(w, h, 0.012); k.add(g, face, 0, 0, 0.001); k.add(g, bothSides(M('matte', hexOf(k.c))), 0, 0, 0.0001); return; }
  const shape = () => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2 + 0.003, h / 2 - 0.026); s.lineTo(0, h / 2); s.lineTo(-w / 2 - 0.003, h / 2 - 0.026); s.closePath(); return s; };
  k.add(cached(geoCache, 'fudaita', () => meterUV(new THREE.ExtrudeGeometry(shape(), { depth: 0.005, bevelEnabled: false }))), paint(M('matte', hexOf(k.c))), 0, 0, 0.001);
  k.add(cached(geoCache, 'fudakami', () => { const g = new THREE.ShapeGeometry(shape()), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (w + 0.006) + 0.5, p.getY(i) / h + 0.5); return g; }), face, 0, 0, 0.0064).castShadow = false;
}
// ---------- 封印のおふだ ----------
// 下から順に [中心からの x, y, 傾き, 絵, 大きさ]。まわりの紙ほど下にあり、まん中の「封」がいちばん上
const FUIN = [[-0.24, 0.1, 0.24, 'old'], [0.23, 0.15, -0.15, 'reifu'], [-0.21, -0.17, -0.2, 'reifu'], [0.25, -0.13, 0.32, 'old'], [-0.09, 0.22, -0.09, 'fuu'], [0.09, 0.2, 0.15, 'old'], [-0.06, -0.22, 0.13, 'old'], [0.11, -0.21, -0.17, 'fuu'],
  [-0.17, -0.01, 0.44, 'reifu'], [0.18, 0.02, -0.38, 'reifu'], [-0.03, 0.14, 1.36, 'old'], [0.03, -0.14, -1.27, 'reifu'], [-0.14, 0.11, -0.3, 'fuu'], [0.13, 0.09, 0.27, 'old'], [-0.11, -0.12, 0.07, 'old'], [0.12, -0.1, -0.1, 'reifu'], [-0.03, 0.05, 0.88, 'reifu'], [0.03, -0.01, -0.78, 'old'], [0, 0.01, 0.05, 'fuu', 1.42]];
const FUIN_ART = {
  reifu: OFUDA.reifu,
  old: (x, w, h, c, ink) => { OFUDA.reifu(x, w, h, inkTone(c, -0.07, 0.8), inkTone(ink, -0.05, 0.9)); x.globalCompositeOperation = 'multiply'; for (let i = 0; i < 7; i++) { const X = rnd(i + 3) * w, Y = rnd(i + 13) * h, r = w * (0.2 + rnd(i + 23) * 0.5), g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(150,110,60,.28)'); g.addColorStop(1, 'rgba(150,110,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.globalCompositeOperation = 'source-over'; }, // 古びた紙
  fuu: (x, w, h, c, ink) => {
    washiGround(x, w, h, c, 41); const s = w / 100; x.strokeStyle = ink; x.lineWidth = s * 2.2; x.strokeRect(s * 4, s * 4, w - s * 8, h - s * 8); inkStrokes(x, strokesOf('50 14 7,51 18 9;30 26 6,31 30 8;70 26 6,69 30 8;13 52 4,30 41 6,50 37 7,70 41 6,87 52 3'), 0, 0, s, ink, 1.05);
    inkChar(x, '封', w * 0.13, h * 0.19, w * 0.74, ink, 1.45); inkStrokes(x, strokesOf('50 136 6,48 160 5,51 214 6,49 262 4;22 150 6,50 145 5,80 150 7;26 168 5,50 164 4,76 168 6;72 186 5,40 180 5,28 194 5,60 200 5,74 212 5,40 216 5,24 230 5,58 236 5,80 250 3;14 140 6,9 190 5,15 250 3;86 140 6,91 190 5,85 250 3'), 0, 0, s, ink, 1); redSeal(x, w * 0.38, h * 0.895, w * 0.24, ink);
  },
};
function sealed(k) {
  const face = {}, edge = (x, w, h) => { x.strokeStyle = 'rgba(70,40,10,.3)'; x.lineWidth = w * 0.02; x.strokeRect(0, 0, w, h); }; // ふちを少し暗くして、重なりを見えやすくする
  FUIN.forEach(([X, Y, turn, art, s = 1], i) => {
    face[art] ||= paperFace(k, 340, 1020, (x, w, h, c, ink) => { FUIN_ART[art](x, w, h, c, ink); edge(x, w, h); });
    // 浮きぐあいを、まん中からの遠さだけで決める。重なった紙どうしが突きぬけない
    const g = cached(geoCache, 'fuin' + i, () => { const q = new THREE.PlaneGeometry(0.105 * s, 0.315 * s, 8, 20), p = q.attributes.position; q.rotateZ(turn); q.translate(X, Y, 0); for (let j = 0; j < p.count; j++) { const r = Math.hypot(p.getX(j), p.getY(j) * 0.9); p.setZ(j, 0.002 + i * 0.0019 + 0.03 * Math.max(0, (r - 0.19) / 0.17) ** 2 * (1 + i * 0.02)); } q.computeVertexNormals(); return q; });
    k.add(g, face[art], 0, 0, 0); k.add(g, bothSides(M('matte', hexOf(k.c))), 0, 0, -0.0005).castShadow = false;
  });
}

const FUDA_INK = ['#1f1e20', '#b8372b', '#8a5a2a', '#2c3f74', '#4d6b4a', '#6d4a7c', '#c9a262', '#f4efe6'];

joinCatalog({
  jfude: { group: 'small', name: '筆', small: true, w: 0.1, d: 0.25, h: 0.06, hit: true, m: 'wood', rc: '#c9a063', two: ['筆', '筆置き', M('gloss', '#e8e4d8'), FABRIC], forms: { oki: ['筆置き'], tate: ['筆立て'] }, build: brushes },
  jsuzuri: { group: 'small', name: '硯', small: true, w: 0.18, d: 0.16, h: 0.03, hit: true, m: 'concrete', rc: '#3a3b3f', two: ['硯', '墨の台', KURO, WOOD], build: inkstone },
  jkami: { photo: true, plainColor: true, group: 'small', name: '半紙', small: true, w: 0.29, d: 0.375, h: 0.03, hit: true, m: 'matte', rc: '#f6f1e4', two: ['紙', '下敷き', M('fabric', '#2b2a2d'), FABRIC], forms: { blank: ['白紙'], yume: ['「夢」'], neko: ['猫の絵'] }, build: hanshi },
  jdai: { group: 'desk', name: '低いスツール', w: 0.4, d: 0.4, h: 0.26, top: 0.26, m: 'wood', rc: '#b98a58', two: ['座面', 'あし', M('wood', '#a87848'), WOOD], forms: { maru: ['まる'], kaku: ['四角'] }, build: lowStool },
  jfuda: { photo: true, plainColor: true, tinted: true, group: 'wall', name: 'おふだ', wall: true, w: 0.12, h: 0.31, d: 0.02, y: 1.625, m: 'matte', rc: '#f5efdf', two: ['紙', '文字', M('matte', '#1f1e20'), FUDA_INK], forms: { anzen: ['家内安全'], reifu: ['霊符'], neko: ['猫'] }, build: ofuda },
  jfuin: { plainColor: true, group: 'wall', name: '封印のおふだ', wall: true, w: 0.7, h: 0.76, d: 0.08, y: 1.375, m: 'matte', rc: '#e6bd4e', two: ['紙', '文字', M('matte', '#b8372b'), FUDA_INK], build: sealed },
}, 'japan');
FORMS.jfude = { oki: CATALOG.jfude, tate: { ...CATALOG.jfude, w: 0.11, d: 0.11, h: 0.29, two: ['筆', '筆立て', M('gloss', '#3f5c6b'), FABRIC] } };
FORMS.jfuda = { anzen: CATALOG.jfuda, reifu: { ...CATALOG.jfuda, rc: '#e6bd4e', pal: ['#e6bd4e', ...FABRIC], two: ['紙', '文字', M('matte', '#b8372b'), FUDA_INK] }, neko: { ...CATALOG.jfuda, rc: '#efe5cb', pal: ['#efe5cb', ...FABRIC] } };
FORMS.jkami = Object.fromEntries(Object.keys(HANSHI).map(p => [p, CATALOG.jkami])); FORMS.jdai = { maru: CATALOG.jdai, kaku: CATALOG.jdai };
