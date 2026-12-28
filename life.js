// 暮らしの跡。だれかが今までいたように見える小物。約束ごとは modern.js と同じ
const tubeOf = (nx, ny, fn, rest) => { const C = weave({ nx, ny, on: () => true, rest: rest || ((i, j) => [i * 0.01, j * 0.01]) }), P = new Float32Array(C.at.length * 3); C.at.forEach(([i, j], n) => P.set(fn(i / nx, j / ny), n * 3)); return [C, P]; };
const skin = (key, nx, ny, t, fn, rest) => cached(geoCache, 'skin' + key + REAL, () => { const g = thicken(...tubeOf(nx, ny, fn, rest), t)[0]; g.userData.flat = false; return g; });

// ---------- スリッパ ----------
const footX = a => Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.68) * (0.0415 + 0.0065 * Math.cos(a) - 0.0035 * Math.cos(a * 2)), footZ = a => Math.cos(a) * 0.128, wideAt = z => footX(Math.acos(Math.max(-1, Math.min(1, z / 0.128))));
function slipper(k, x, z, ry, side) {
  const g = k.sub(x, 0, z, 0, ry), sole = (key, prof, col) => g.add(sheet('sole' + key, (u, v) => { const a = u * 6.28319, s = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(s)), f = s - i, q = prof[i].map((p, n) => p + (prof[i + 1][n] - p) * f); return [footX(a) * q[0], q[1] + (key === 'in' ? 0.004 * Math.pow(Math.abs(Math.sin(a)) * q[0], 2) : 0), footZ(a) * (key === 'in' ? q[0] : 1 - (1 - q[0]) * 0.36)]; }, 64, (prof.length - 1) * 2, 0.4, 0.12), bothSides(col), 0, 0, 0);
  sole('out', [[0, 0], [0.96, 0], [1, 0.003], [1.02, 0.008], [1.02, 0.013], [0.99, 0.017], [0.9, 0.018]], M('matte', '#8d7458')); sole('in', [[0.95, 0.016], [0.945, 0.0215], [0.89, 0.0245], [0.6, 0.0225], [0, 0.0225]], k.c2);
  const open = u => -0.012 + 0.036 * Math.pow(Math.abs(u * 2 - 1), 2.2) * -1, high = (z, e) => 0.059 * Math.sqrt(1 - Math.pow(e, 10)) * Math.sqrt(Math.max(0, 1 - Math.pow((z + 0.03) / 0.162, 2)));
  const top = (u, v) => { const z0 = open(u), z = z0 + (0.1295 - z0) * Math.sin(v * 1.5708), f = (u - 0.5) * Math.PI, w = wideAt(z) + 0.0035; return [Math.sin(f) * w * (1 + 0.05 * Math.cos(f)), 0.013 + high(z, v) * Math.pow(Math.max(0, Math.cos(f)), 0.72) + (vnoise(u * 5 + side * 7 + 9, v * 5 + 9, 99, 99, 51) - 0.5) * 0.004, z]; };
  g.add(skin('slip' + side, 30, 22, 0.0062, top, (i, j) => [i * 0.0052, j * 0.0062]), paint(k.c), 0, 0, 0);
  g.tube(Array.from({ length: 15 }, (_, i) => { const p = top(i / 14, 0); return [p[0] * 1.01, p[1] + 0.001, p[2] - 0.001]; }).map(p => p.map(v => +v.toFixed(4))), 0.0062, k.c2);
}

// ---------- トートバッグ ----------
// 通学の中身: クリアファイルとプリント、教科書、リングノート、水筒。持ち手にくまのチャーム
ART.mathbook = (x, w, h) => {
  x.fillStyle = '#e9b44c'; x.fillRect(0, 0, w, h); x.fillStyle = '#f7efdc'; x.fillRect(0, 0, w, h * 0.3); x.fillStyle = '#2f3f56'; x.textAlign = 'left'; x.font = `700 ${w * 0.17}px "Zen Maru Gothic", system-ui, sans-serif`; x.fillText('数学', w * 0.09, h * 0.16); x.font = `500 ${w * 0.062}px "Zen Maru Gothic", system-ui, sans-serif`; x.fillText('MATHEMATICS', w * 0.09, h * 0.235);
  x.lineWidth = w * 0.012; for (let i = 0; i < 6; i++) { x.strokeStyle = i % 2 ? '#fdf6e4' : '#c9683f'; x.beginPath(); x.arc(w * 0.72, h * 0.12, w * (0.04 + i * 0.026), 0, 7); x.stroke(); } x.fillStyle = '#c9683f'; x.beginPath(); x.moveTo(w * 0.15, h * 0.9); x.lineTo(w * 0.85, h * 0.9); x.lineTo(w * 0.55, h * 0.42); x.fill();
};
function schoolThings(k, wall) {
  const slot = (x, y, z, rx, rz) => { const g = k.sub(x, y, z, rx); g.g.rotation.z = rz; return g; }, paper = M('matte', '#f6f3ea');
  const file = slot(0.004, 0.13, -0.032, -0.02, 0.02), tint = M('gloss', '#a9cfd0'); file.box(0.216, 0.292, 0.0012, 0, 0, -0.0028, tint, 0.0005); file.box(0.206, 0.3, 0.0032, 0.003, 0.002, 0, paper, 0.0004); file.box(0.206, 0.293, 0.0006, -0.002, 0.001, 0.0021, M('matte', '#ece8dc'), 0.0002); file.box(0.216, 0.274, 0.0012, 0, 0, 0.0034, tint, 0.0005);
  const book = slot(-0.034, 0.145, -0.0145, -0.015, -0.03), cover = M('matte', '#e9b44c'); book.box(0.178, 0.25, 0.0012, 0, 0, 0.0076, cover, 0.0004); book.box(0.178, 0.25, 0.0012, 0, 0, -0.0076, cover, 0.0004); book.box(0.0014, 0.25, 0.0152, -0.0885, 0, 0, cover, 0.0004); book.box(0.174, 0.245, 0.0138, 0, 0.0025, 0, paper, 0.0006);
  book.add(plainPlane(0.177, 0.249), picturePaint('mathbook', 512, 720, ART.mathbook, { roughness: 0.5 }), 0, 0.125, 0.0084);
  for (const [x, z, c] of [[0.02, 0.003, '#e58a9b'], [0.044, -0.002, '#8cc0a0'], [0.064, 0.004, '#f0d264']]) book.box(0.011, 0.014, 0.0005, x, 0.243, z, M('matte', c), 0.0001); // ふせん
  const note = slot(-0.05, 0.13, 0.0065, 0.01, 0.04), navy = M('matte', '#5d7fa3'), wire = M('metal', '#c9ccd0'); note.box(0.172, 0.236, 0.0012, 0, 0, 0.0046, navy, 0.0004); note.box(0.172, 0.236, 0.0012, 0, 0, -0.0046, navy, 0.0004); note.box(0.168, 0.232, 0.0076, 0.001, 0.002, 0, paper, 0.0005); note.box(0.09, 0.034, 0.0006, 0.012, 0.178, 0.0056, paper, 0.0002); for (const y of [0.189, 0.2]) note.box(0.074, 0.0008, 0.0003, 0.012, y, 0.0061, M('matte', '#9aa4ae'), 0.0001);
  for (let i = 0; i < 11; i++) { const y = 0.232 - i * 0.0085; note.tube(Array.from({ length: 12 }, (_, n) => { const a = n / 12 * 6.28319; return [-0.083 + Math.cos(a) * 0.0062, y + Math.sin(a) * 0.0006, Math.sin(a) * 0.0074].map(v => +v.toFixed(5)); }), 0.0007, wire, true); }
  // 水筒
  const b = slot(0.105, 0.16, -0.008, 0, -0.05), steel = M('metal', '#d6d8da'), body = M('matte', '#e3a9a0'), cap = M('matte', '#f4eee4'); b.cyl(0.0305, 0.0305, 0.185, 0, 0, 0, body); b.cyl(0.0262, 0.0305, 0.012, 0, 0.185, 0, body); b.cyl(0.0258, 0.0258, 0.004, 0, 0.196, 0, steel); b.cyl(0.0262, 0.0268, 0.034, 0, 0.2, 0, cap); b.cyl(0.0236, 0.0262, 0.003, 0, 0.234, 0, cap);
  b.tube([[-0.019, 0.232, 0], [-0.0185, 0.246, 0], [-0.01, 0.2545, 0], [0.01, 0.2545, 0], [0.0185, 0.246, 0], [0.019, 0.232, 0]], 0.0032, cap);
  // くまのチャーム。左の持ち手の付け根から下がる
  const x = -0.062, c = k.sub(x - 0.029, 0.196, wall(x - 0.029, 0.2, 1) + 0.0165), fur = M('boucle', '#b98a5e'), light = M('velvet', '#f1e2c8'), dark = M('gloss', '#2a1c16'), brass = M('metal', '#c8a45a');
  c.tube([[0.024, 0.083, -0.009], [0.012, 0.079, -0.007], [0.003, 0.062, -0.004], [0, 0.043, 0], [0, 0.03, 0]], 0.0011, brass); c.tube(Array.from({ length: 14 }, (_, n) => { const a = n / 14 * 6.28319; return [Math.cos(a) * 0.0066, +(0.032 + Math.sin(a) * 0.0066).toFixed(5), 0]; }), 0.0009, brass, true);
  dab(c, 0.0205, 0, 0.007, 0, fur, 1.06, 0.94, 0.8); for (const s of [-1, 1]) { dab(c, 0.0078, s * 0.0155, 0.0225, -0.001, fur, 1, 1, 0.7); dab(c, 0.0045, s * 0.0155, 0.0225, 0.0032, light, 1, 1, 0.5); dab(c, 0.0021, s * 0.0078, 0.0098, 0.0152, dark); dab(c, 0.0066, s * 0.0125, -0.0235, 0.004, fur, 1, 0.8, 1); dab(c, 0.0056, s * 0.017, -0.0135, 0.003, fur, 0.8, 1.2, 0.9); }
  dab(c, 0.0088, 0, 0.0025, 0.0128, light, 1.05, 0.8, 0.6); dab(c, 0.0025, 0, 0.0052, 0.0183, dark, 1.2, 0.8, 0.7); dab(c, 0.0145, 0, -0.0165, 0, fur, 1, 0.95, 0.75); for (const s of [-1, 1]) dab(c, 0.0066, s * 0.0062, -0.0085, 0.0118, M('velvet', '#c65a55'), 1, 0.7, 0.5); dab(c, 0.0026, 0, -0.0085, 0.0142, M('velvet', '#a8433f'));
}
function tote(k) {
  const H = 0.335, wob = (a, y) => (vnoise(a * 1.4 + 30, y * 7 + 30, 99, 99, 61) - 0.5), even = cached(geoCache, 'toteeven', () => { const f = a => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), 0.59) * 0.178, Math.sign(s) * Math.pow(Math.abs(s), 0.59) * 0.056]; }, L = [0], n = 1440; for (let i = 1; i <= n; i++) { const p = f((i - 1) / n * 6.28319), q = f(i / n * 6.28319); L.push(L[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); } return u => { u -= Math.floor(u); const t = u * L[n]; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; L[m] <= t ? a = m : b = m; } return (a + (t - L[a]) / (L[b] - L[a] || 1)) / n * 6.28319; }; }), side = (u, v) => { const a = even(u + 0.75), y = v * H, pw = 0.42 + 0.34 * v, c = Math.cos(a), s = Math.sin(a), w = 0.172 + 0.012 * v, d = 0.062 - 0.012 * v + 0.012 * Math.sin(v * 3.1), n = wob(a, y); return [Math.sign(c) * Math.pow(Math.abs(c), pw) * w * (1 + n * 0.05) + 0.012 * v * v, y - (v > 0.8 ? 0.016 * Math.pow(Math.abs(c), 2) * (v - 0.8) * 5 : 0) + 0.004, Math.sign(s) * Math.pow(Math.abs(s), pw) * (d + n * 0.03 * Math.sin(v * 3)) + 0.016 * Math.sin(v * 5 + c * 2) * v]; };
  k.add(skin('tote', 96, 36, 0.0032, side, (i, j) => [i * 0.0104, j * 0.0093]), paint(k.c), 0, 0, 0); k.box(0.335, 0.006, 0.118, 0, 0.001, 0, k.c, 0.003);
  k.tube(Array.from({ length: 40 }, (_, i) => side(i / 40, 0.985).map((v, n) => +(v * (n === 1 ? 1 : 1.004)).toFixed(4))), 0.0026, k.c, true); // 口の折り返し
  const wall = (x, y, face) => { let z = 0, n = 9; for (let i = 0; i < 240; i++) { const p = side(i / 240, y / H); if (p[2] * face > 0 && Math.abs(p[0] - x) < n) { n = Math.abs(p[0] - x); z = p[2]; } } return z; };
  const strap = (key, face, turn, h) => { const up = side(face > 0 ? 0.5 : 0, 0.93), y0 = up[1], z0 = (wall(-0.062, y0, face) + wall(0.082, y0, face)) / 2 + face * 0.0045, cos = Math.cos(turn), sin = Math.sin(turn); // 半円を、口のところで前や後ろへたおす
    const at = (q, o) => { const a = q * Math.PI, c = Math.cos(a), s = Math.sin(a), r = 1 + o; return [-c * 0.072 * r + 0.01, y0 + s * h * r * cos, z0 + s * h * r * sin + face * 0.002]; };
    k.add(skin('strap' + key, 3, 36, 0.0036, (u, v) => at(v, (u - 0.5) * 0.17), (i, j) => [i * 0.009, j * 0.012]), paint(k.c2), 0, 0, 0); for (const s of [-1, 1]) { const x = s * 0.072 + 0.01, a = wall(x, y0 - 0.066, face) + face * 0.0035, b = wall(x, y0, face) + face * 0.0035, g = k.sub(x, y0 - 0.066, a, Math.atan2(b - a, 0.066), 0); g.box(0.027, 0.072, 0.005, 0, 0, 0, k.c2, 0.0015); for (const y of [0.011, 0.046]) g.box(0.018, 0.0016, 0.0056, 0, y, 0, shade(k.c2, 0.2), 0.0005); } };
  strap('b', -1, -0.22, 0.17); strap('f', 1, 2.62, 0.165);
  { const a = wall(0.1, 0.07, 1), b = wall(0.1, 0.1, 1); k.sub(0.1, 0.07, a + 0.0025, Math.atan2(b - a, 0.03), Math.atan2(wall(0.08, 0.085, 1) - wall(0.12, 0.085, 1), 0.04)).box(0.044, 0.03, 0.004, 0, 0, 0, k.c2, 0.001); }
  k.box(0.25, 0.01, 0.066, 0.004, 0.2, 0, shade(k.c, -0.3), 0.004);
  if (k.pose === 'school') return schoolThings(k, wall);
  // 中身: ねぎと、本と、紙ぶくろ
  const white = M('gloss', '#f0efe2'), green = M('leaf', '#5d8a4a'), pale = M('leaf', '#a9c184');
  for (const [x, z, lean, n] of [[-0.095, -0.012, -0.14, 0], [-0.07, 0.014, -0.05, 1]]) { const g = k.sub(x, 0.06, z); g.g.rotation.z = -lean; g.cyl(0.0125, 0.0115, 0.3, 0, 0, 0, white); g.cyl(0.0135, 0.0125, 0.05, 0, 0.3, 0, pale);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + n, L = 0.17 + rnd(i + n * 5) * 0.06, fall = 0.25 + rnd(i * 2 + n) * 0.75; g.add(skin(['negi', n, i].join(), 4, 14, 0.0014, (u, v) => { const w = 0.0115 * (1 - v * v * 0.75), f = (u - 0.5) * 2.2 * (1 - v * 0.5), out = 0.0125 * (1 - v) + v * v * L * 0.42 * fall, up = 0.335 + v * L * (1 - v * v * 0.3 * fall), lx = Math.sin(f) * w, lz = out + Math.cos(f) * w - w; return [Math.cos(a) * lx + Math.sin(a) * lz, up, -Math.sin(a) * lx + Math.cos(a) * lz]; }), bothSides(green), 0, 0, 0); } }
  const b = k.sub(0.052, 0.13, 0.002, 0.03, 0.05); b.g.rotation.z = -0.09; b.box(0.125, 0.262, 0.004, 0, 0, 0.0125, M('fabric', '#31506a'), 0.0015); b.box(0.125, 0.262, 0.004, 0, 0, -0.0125, M('fabric', '#31506a'), 0.0015); b.box(0.004, 0.262, 0.025, -0.061, 0, 0, M('fabric', '#31506a'), 0.0015); b.box(0.118, 0.254, 0.022, 0.001, 0.004, 0, M('matte', '#efe6d2'), 0.001); b.box(0.07, 0.03, 0.001, 0, 0.2, 0.0147, M('matte', '#e7d9b4'), 0.0004);
}

// ---------- 食べかけのクッキー ----------
Object.assign(ART, {
  cookiebag: (x, w, h) => {
    x.fillStyle = '#f7efdc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a4a30'; x.lineWidth = 9; x.strokeRect(26, 26, w - 52, h - 52); x.lineWidth = 3; x.strokeRect(42, 42, w - 84, h - 84);
    x.fillStyle = '#c58c50'; x.beginPath(); x.arc(w / 2, h * 0.36, w * 0.2, 0, 7); x.fill(); x.fillStyle = '#4a2a1c'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(w / 2 + Math.cos(i * 2.4) * w * 0.05 * Math.sqrt(i + 0.5), h * 0.36 + Math.sin(i * 2.4) * w * 0.05 * Math.sqrt(i + 0.5), 13, 0, 7); x.fill(); }
    x.fillStyle = '#7a4a30'; x.textAlign = 'center'; x.font = `700 ${w * 0.15}px Georgia, serif`; x.fillText('Cookies', w / 2, h * 0.74); x.font = `400 ${w * 0.062}px Georgia, serif`; x.fillText('butter & chocolate', w / 2, h * 0.84);
  },
});
const biscuit = (key, bite) => cached(geoCache, 'biscuit' + key + REAL, () => {
  const s = new THREE.Shape(), R = 0.027, pts = []; for (let i = 0; i < 144; i++) { const a = i / 144 * 6.28319; let r = R * (1 + 0.025 * Math.sin(a * 5 + key) + 0.018 * Math.sin(a * 11 + key * 2)); if (bite) for (const [bx, bz, br] of [[0.029, 0.004, 0.0125], [0.0225, 0.0195, 0.0115], [0.0235, -0.0125, 0.0105]]) { const m = bx * Math.cos(a) + bz * Math.sin(a), q = m * m - bx * bx - bz * bz + br * br; if (q > 0 && m > 0) r = Math.min(r, m - Math.sqrt(q)); } const x = Math.cos(a) * r, z = Math.sin(a) * r; pts.push(new THREE.Vector2(x, z)); }
  s.setFromPoints(pts); const g = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelSize: 0.0032, bevelThickness: 0.0034, bevelOffset: -0.0032, bevelSegments: 5 }); g.rotateX(-Math.PI / 2); g.translate(0, 0.0034, 0); return g;
});
function cookie(k, x, y, z, rx, ry, key, bite) {
  const g = k.sub(x, y, z, rx, ry); g.add(biscuit(key, bite), paint(M('plaster', '#c98f50')), 0, 0, 0);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + key, r = 0.0068 * Math.sqrt(i + 0.3); if (bite && Math.cos(a) * r > 0.008) continue; dab(g, 0.0034 + rnd(i + key) * 0.0014, Math.cos(a) * r, 0.0092, -Math.sin(a) * r, M('gloss', '#3a2016'), 1.1, 0.6, 1); }
}
function snack(k) {
  const g = k.sub(-0.045, 0, -0.03, 0, 0.35), L = 0.25, shape = (u, v) => { const a = u * 6.28319 - 1.5708, z = -0.125 + v * L, puffy = Math.sin(Math.min(1, v * 1.7) * 1.5708), hi = 0.0012 + 0.03 * Math.pow(puffy, 0.8) * (1 - 0.16 * Math.max(0, v - 0.6)), w = 0.081 - 0.013 * puffy + 0.004 * Math.max(0, v - 0.7) * 3, c = Math.cos(a), s = Math.sin(a), wr = (vnoise(a * 3 + 20, v * 9 + 20, 99, 99, 71) - 0.5) * 0.012 * (0.4 + Math.pow(1 - v, 2) * 0.8) * Math.min(1, v * 7);
    const y = hi + Math.sign(s) * Math.pow(Math.abs(s), 0.85) * hi + (s > -0.4 ? wr : 0); return [Math.sign(c) * Math.pow(Math.abs(c), 0.9) * w + wr * 0.4, Math.max(0.0012, y + (v > 0.86 && s > 0 ? (v - 0.86) * 0.11 * s : 0)), z + (v > 0.9 ? 0.012 * Math.sin(a * 2 + 1) * (v - 0.9) * 10 : 0)]; };
  g.add(skin('cookiebag', 72, 40, 0.0011, shape, (i, j) => [i * 0.0045, j * 0.006]), paint(k.c), 0, 0, 0);
  g.box(0.162, 0.0032, 0.02, 0, 0, -0.131, shade(k.c, -0.06), 0.001); for (let i = 0; i < 3; i++) g.box(0.16, 0.0008, 0.0016, 0, 0.0031, -0.137 + i * 0.006, shade(k.c, -0.2), 0.0003);
  g.add(cached(geoCache, 'cookielabel', () => { const q = new THREE.PlaneGeometry(1, 1, 20, 20), p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) { const [x, y, z] = shape(0.5 + (0.5 - uv.getX(i)) * 0.24, 0.74 - uv.getY(i) * 0.46); p.setXYZ(i, x, y + 0.0014, z); } q.computeVertexNormals(); return q; }), picturePaint('cookiebag', 512, 640, ART.cookiebag, { roughness: 0.55, side: THREE.DoubleSide }), 0, 0, 0);
  cookie(g, 0.012, 0.004, 0.088, 0.1, 0.4, 1); cookie(g, -0.02, 0.011, 0.07, 0.24, 1.9, 2);
  cookie(k, 0.052, 0, 0.1, 0, 0.3, 3); cookie(k, 0.066, 0.0098, 0.104, 0.05, 1.7, 4); cookie(k, 0.115, 0, 0.045, 0, 2.6, 5, true);
  for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = 0.018 + rnd(i + 0.5) * 0.045, s = 0.0011 + rnd(i + 0.3) * 0.0022; dab(k, s, 0.098 + Math.cos(a) * r, s * 0.6, 0.072 + Math.sin(a) * r * 0.9, M('matte', i % 5 ? '#c08a4e' : '#4a2a1c')); }
}

// ---------- 充電中のスマホ ----------
ART.charging = (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w * 0.6, h); g.addColorStop(0, '#24305e'); g.addColorStop(0.5, '#7d6aa8'); g.addColorStop(1, '#f0a98c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (const [y, c] of [[0.72, 'rgba(60,50,110,.55)'], [0.8, 'rgba(45,38,90,.7)'], [0.9, 'rgba(30,26,64,.85)']]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * w, h * (y - 0.05 * Math.sin(i * 0.23 + y * 30) - 0.02 * Math.sin(i * 0.6 + y * 9))); x.lineTo(w, h); x.fill(); }
  const cx = w / 2, cy = h * 0.34, r = w * 0.27; x.lineWidth = w * 0.045; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.strokeStyle = '#8df0a8'; x.beginPath(); x.arc(cx, cy, r, -1.5708, -1.5708 + 6.283 * 0.78); x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `600 ${w * 0.17}px system-ui, sans-serif`; x.fillText('78%', cx, cy + w * 0.12); x.fillStyle = '#8df0a8'; x.beginPath(); const s = w * 0.0052; [[4, -26], [-9, -4], [-1, -4], [-4, 12], [10, -10], [1, -10]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * s, cy - w * 0.05 + b * s)); x.fill();
};
const slab = (w, h, d, r) => cached(geoCache, ['slab', w, h, d, r].join(), () => { const s = new THREE.Shape(), a = w / 2, b = d / 2, e = Math.min(0.002, h / 2.2); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -1.5708, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, 1.5708); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, 1.5708, 3.1416); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, 3.1416, 4.7124); const g = new THREE.ExtrudeGeometry(s, { depth: h - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 4, curveSegments: 14 }); g.rotateX(-Math.PI / 2); g.translate(0, e, 0); return g; });
function phone(k) {
  const p = k.sub(-0.066, 0, -0.012, 0, 0.16), b = k.sub(0.086, 0, 0.004, 0, -0.38), black = M('gloss', '#0c0c0e');
  p.add(slab(0.074, 0.0085, 0.152, 0.0115), paint(k.c), 0, 0, 0); p.add(slab(0.0715, 0.0012, 0.1495, 0.0105), paint(black), 0, 0.0079, 0);
  const s = p.add(plainPlane(0.066, 0.142), k.photo(0.066, 0.142, true) || cached(matCache, 'chargeface' + REAL, () => { const t = canvasTexture(512, 1102, ART.charging); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setScalar(REAL ? 1.15 : 1) }); }), 0, 0.00935, 0); s.rotation.x = -Math.PI / 2; s.castShadow = false;
  for (const [z, l] of [[-0.03, 0.011], [-0.012, 0.02]]) p.box(0.0012, 0.0024, l, 0.0373, 0.003, z, shade(k.c, -0.1), 0.0005);
  b.add(slab(0.066, 0.0145, 0.104, 0.009), paint(k.c2), 0, 0, 0); for (let i = 0; i < 4; i++) { const m = b.add(cached(geoCache, 'led', () => new THREE.CylinderGeometry(0.0014, 0.0014, 0.0006, 12)), i < 3 ? glowPaint('#a8ffc0', REAL ? 1.4 : 1) : paint(M('matte', '#77777a')), -0.012 + i * 0.008, 0.0147, -0.04); m.castShadow = false; }
  // コード。スマホの下から出て、くるっと回って電池へ
  const plug = (g, z, y) => { g.box(0.0105, 0.0058, 0.017, 0, y - 0.0029, z, k.c2, 0.0022); g.cyl(0.0021, 0.0027, 0.012, 0, 0, 0, k.c2).position.set(0, y, z + 0.0135); g.g.children.at(-1).rotation.x = Math.PI / 2; };
  plug(p, 0.085, 0.0044); plug(b, 0.061, 0.0072); const out = (g, z, y) => { g.g.updateMatrix(); return V3(0, y, z).applyMatrix4(g.g.matrix).toArray(); }, e = [out(p, 0.104, 0.0042), out(p, 0.122, 0.003), [-0.012, 0.0022, 0.137], [0.02, 0.0022, 0.112], [0.012, 0.0022, 0.074], [-0.012, 0.0024, 0.082], [-0.008, 0.0062, 0.112], [0.024, 0.0022, 0.13], out(b, 0.1, 0.003), out(b, 0.08, 0.0068)];
  k.tube(e.map(q => q.map(v => +v.toFixed(4))), 0.0018, k.c2);
}

// 置き方。[名前, 幅, 奥行, 高さ, 家具にかけるか]
// 柄(pats)は置き方と別に選ぶので、置き方を変えても残る。先頭がいつもの柄。[名前, 二つめの部分の呼び名] で、呼び名がある柄は、二つめの色を選んでいなければ本体と同じ色になる
const FORMS = {}, withForms = (list, forms) => { for (const [t, f] of Object.entries(forms)) { list[t].forms = f; FORMS[t] = {}; } return list; }, formSizes = t => { for (const [p, [, w, d, h, over]] of Object.entries(CATALOG[t].forms)) FORMS[t][p] = { ...CATALOG[t], w, d, h, over: !!over }; };
const CLOTH = { small: true, cozy: true };
joinCatalog(withForms({
  lblanket: { ...CLOTH, t0: 'rest', group: 'small', name: 'ブランケット', w: 0.6, d: 0.46, h: 0.2, m: 'knit', rc: '#d9cbb2', two: ['布', 'ふちと線', M('knit', '#a2543c'), FABRIC], pats: { line: ['ライン入り'], muji: ['ラインなし', 'ふちの房'] }, build: blanket },
  lcardi: { ...CLOTH, t0: 'desk', group: 'small', name: 'カーディガン', w: 0.74, d: 0.6, h: 0.12, m: 'knit', rc: '#7b8a76', two: ['毛糸', 'ボタン', M('wood', '#6b4630'), WOOD], build: cardigan },
}, { lblanket: { drape: ['かける', 0.7, 0.72, 0.16, 1], heap: ['くしゃっと', 0.6, 0.46, 0.2], fold: ['たたむ', 0.48, 0.38, 0.12] }, lcardi: { drape: ['かける', 0.64, 0.6, 0.12, 1], heap: ['脱ぎっぱなし', 0.74, 0.6, 0.12] } }), 'country');
joinCatalog({ lslip: { group: 'small', name: 'スリッパ', w: 0.32, d: 0.32, h: 0.09, m: 'velvet', rc: '#6f8296', two: ['外がわ', '内がわ', M('boucle', '#efe9dd'), FABRIC], build: k => { slipper(k, -0.074, -0.01, 0.05, 0); slipper(k, 0.07, 0.012, -0.5, 1); } } }, 'country');
joinCatalog({
  ltote: { tinted: true, group: 'small', name: 'トートバッグ', small: true, low: true, w: 0.38, d: 0.24, h: 0.57, m: 'fabric', rc: '#e6ddc9', two: ['布', '持ち手', M('leather', '#7a4527'), FABRIC], forms: { kaimono: ['買い物'], school: ['通学'] }, build: tote },
  lcookie: { group: 'small', name: '食べかけクッキー', small: true, w: 0.31, d: 0.32, h: 0.075, m: 'matte', rc: '#b98d5f', build: snack },
  lphone: { photo: true, screen: true, group: 'tech', name: '充電中のスマホ', small: true, w: 0.26, d: 0.27, h: 0.03, m: 'metal', rc: '#3a3b40', two: ['スマホ', 'コードと電池', M('matte', '#cfccc4'), FABRIC], build: phone },
}, 'modern');
formSizes('lblanket'); formSizes('lcardi');
FORMS.ltote = { kaimono: CATALOG.ltote, school: { ...CATALOG.ltote, h: 0.5, rc: '#efe9da', two: ['布', '持ち手', M('fabric', '#3a4a63'), FABRIC] } };
