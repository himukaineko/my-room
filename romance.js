// ロマンティックな寝室の家具。ベッド、天蓋、チェスト、ドレッサー、鏡、シャンデリア。約束ごとは modern.js と同じ
const TAU = 6.28319, PEARL = M('matte', '#eee7da'), ROSE = M('velvet', '#c9a09a'), VEIL = M('matte', '#f3ece1');
const pts3 = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n).map(v => +v.toFixed(4)));

// ---------- 飾り ----------
// 猫足。外へふくらんでから細くなり、つま先が少し外を向く。turn の向きが外側
function catLeg(k, h, x, z, col, s = 1, sx = Math.sign(x), sz = Math.sign(z)) {
  const g = k.sub(x, 0, z, 0, Math.atan2(-sz, sx)), c = new THREE.CatmullRomCurve3([[0.032, 0, 0.012], [0.037, 0.035, 0.021], [0.027, 0.1, 0.0165], [0.007, 0.25, 0.0115], [0, 0.48, 0.0135], [0.017, 0.74, 0.021], [0.021, 0.88, 0.0265], [0.008, 1, 0.027]].map(p => V3(...p)));
  g.add(sheet(['catleg', h, s].join('/'), (u, v) => { const p = c.getPoint(v); return [(p.x + Math.cos(u * TAU) * p.z) * s, p.y * h, Math.sin(u * TAU) * p.z * s]; }, 18, 26, 0.12, h), bothSides(col), 0, 0, 0);
  dab(g, 0.0275 * s, 0.008 * s, h - 0.002, 0, col, 1, 0.45, 1); for (const a of [-0.6, 0, 0.6]) dab(g, 0.0105 * s, (0.04 + Math.cos(a) * 0.012) * s, 0.0115 * s, Math.sin(a) * 0.02 * s, col, 1.3, 1, 0.8); return g;
}
function rose(k, x, y, z, r, col) { dab(k, r * 0.42, x, y, z + r * 0.34, shade(col, -0.05), 1, 1, 0.8); for (const [n, q, a0, zz, w] of [[4, 0.36, 0.3, 0.2, 0.42], [6, 0.72, 0, 0, 0.5]]) for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, m = dab(k, r * w, x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, z + r * zz, i % 2 ? col : shade(col, 0.04), 0.62, 1.1, 0.5); m.rotation.z = a; } }
const leafDab = (k, x, y, z, a, l, col, w = 0.36) => { const m = dab(k, l, x, y, z, col, 1, w, 0.36); m.rotation.z = a; return m; };
// うず巻き。s:大きさ dir:左右
const scroll = (k, x, y, z, s, dir, up, r, col) => himo(k, pts3(16, t => { const a = t * 8.6, q = s * (1 - t * 0.86); return [x + dir * (s - Math.cos(a) * q), y + up * Math.sin(a) * q * 0.9, z]; }), r, col, false, 60);
// 枠のてっぺんに付ける、貝とうず巻きの飾り
function crest(k, x, y, z, s, col) {
  for (let i = -3; i < 4; i++) { const a = 1.5708 - i * 0.36, l = s * (0.62 - Math.abs(i) * 0.055); leafDab(k, x + Math.cos(a) * l * 0.85, y + Math.sin(a) * l * 0.85, z, a, l * 0.62, col, 0.24); }
  for (const d of [-1, 1]) { scroll(k, x + d * s * 0.3, y + s * 0.02, z, s * 0.26, d, 1, s * 0.055, col); leafDab(k, x + d * s * 1.08, y - s * 0.06, z, d > 0 ? -0.35 : 3.49, s * 0.34, col); leafDab(k, x + d * s * 0.95, y + s * 0.14, z, d > 0 ? 0.3 : 2.84, s * 0.22, col); } rose(k, x, y - s * 0.02, z + s * 0.05, s * 0.22, col);
}
function ribbon(k, x, y, z, s, col) { for (const d of [-1, 1]) { k.add(sheet(['ribbon', s, d].join('/'), (u, v) => { const a = v * TAU, o = Math.sin(v * Math.PI); return [d * s * o * 0.95, (Math.sin(a) * 0.3 + 0.12 * o) * s, ((u - 0.5) * (0.2 + 0.4 * o) + Math.cos(a) * 0.05) * s]; }, 5, 30, 0.1, 0.4), bothSides(col), x, y, z).rotation.x = 1.2; k.add(sheet(['tail', s, d].join('/'), (u, v) => [d * s * ((1 - v) * 0.42 + (u - 0.5) * 0.26), -s * (1 - v) * 1.35 + (v < 0.05 ? Math.abs(u - 0.5) * -0.2 * s : 0), Math.sin(v * 7 + d) * 0.05 * s], 5, 14, 0.1, 0.3), bothSides(col), x, y, z); } dab(k, s * 0.15, x, y, z + s * 0.08, col, 1, 1.1, 0.8); }

// ---------- フリル ----------
// 左の奥から、手前を回って右の奥まで続く、ひだのある布
function skirt(k, key, hw, z0, z1, top, low, col, { amp = 0.012, flare = 0.02, per = 9, r = 0.09, hem = 0.008 } = {}) {
  const a = z1 - r - z0, q = r * 1.5708, b = 2 * (hw - r), L = 2 * a + 2 * q + b, N = Math.round(L * per), at = s => {
    if (s < a) return [-hw, z0 + s, -1, 0]; s -= a; if (s < q) { const t = s / r; return [-hw + r - Math.cos(t) * r, z1 - r + Math.sin(t) * r, -Math.cos(t), Math.sin(t)]; } s -= q;
    if (s < b) return [-hw + r + s, z1, 0, 1]; s -= b; if (s < q) { const t = s / r; return [hw - r + Math.sin(t) * r, z1 - r + Math.cos(t) * r, Math.sin(t), Math.cos(t)]; } return [hw, z1 - r - (s - q), 1, 0]; };
  return k.add(sheet(['skirt', key, hw, z0, z1, top, low, amp, flare, per].join('/'), (u, v) => { const [x, z, nx, nz] = at(u * L), d = 1 - v, p = u * N * TAU + Math.sin(u * 37) * 0.6, o = flare * Math.pow(d, 0.8) + amp * (0.25 + 0.75 * d) * (Math.sin(p) + 0.18 * Math.sin(p * 2 + 1)); return [x + nx * o, top - (top - low) * d - hem * d * d * (0.5 + 0.5 * Math.sin(p)), z + nz * o]; }, N * 7, 5, L * 1.6, (top - low) * 1.6), bothSides(col), 0, 0, 0);
}

// ---------- ベッド ----------
const headTop = t => { const a = Math.abs(t); return 0.74 + 0.15 * ease((1 - a) / 0.13) + 0.27 * ease((0.74 - a) / 0.74); }; // ヘッドボードの上のふち
function frillBed(k) {
  const W = k.pose === 'futari' ? 1.42 : 1.02, B = W + 0.09, hb = -1.07, S0 = k.c3, padding = shade(k.c, 0.05);
  k.add(cutPlate('hime' + W, () => { const s = new THREE.Shape(); s.moveTo(-B / 2, 0.06); for (let i = 0; i <= 90; i++) { const t = i / 45 - 1; s.lineTo(t * B / 2, headTop(t)); } s.lineTo(B / 2, 0.06); s.closePath(); return s; }, () => [], 0.046, 0.008), paint(k.c2), 0, 0, hb);
  himo(k, [[-B / 2 + 0.02, 0.3, hb + 0.05], ...pts3(44, t => { const q = t * 2 - 1; return [q * (B / 2 - 0.02), headTop(q) - 0.018, hb + 0.05]; }), [B / 2 - 0.02, 0.3, hb + 0.05]], 0.0135, k.c2, false, 220);
  const pw = B - 0.13, g = 0.15, low = 0.42, top = x => headTop(x / (B / 2)) - 0.07, tuft = (x, y) => Math.pow(Math.abs(Math.sin(Math.PI * (x / g + (y - low) / g)) * Math.sin(Math.PI * (x / g - (y - low) / g))), 0.36);
  k.add(sheet('himepad' + W, (u, v) => { const x = (u - 0.5) * pw, y = low + (top(x) - low) * v, e = Math.pow(Math.min(1, Math.min(u, 1 - u) * pw / 0.05, (1 - v) * (top(x) - low) / 0.05), 0.5); return [x, y, hb + 0.042 + e * (0.012 + 0.026 * tuft(x, y))]; }, Math.round(pw / 0.0125), 52, 0.7, pw), bothSides(padding), 0, 0, 0);
  for (let m = -12; m < 13; m++) for (let n = -12; n < 13; n++) { const x = g * (m + n) / 2, y = low + g * (m - n) / 2; if (Math.abs(x) < pw / 2 - 0.05 && y > 0.6 && y < top(x) - 0.045) dab(k, 0.0095, x, y, hb + 0.058, padding, 1, 1, 0.6); }
  himo(k, pts3(44, t => { const x = (t - 0.5) * pw; return [x, top(x) + 0.004, hb + 0.052]; }), 0.0045, BRASS, false, 180); crest(k, 0, headTop(0) - 0.025, hb + 0.058, 0.105, k.c2);
  for (const s of [-1, 1]) catLeg(k, 0.16, s * (W / 2 - 0.05), 0.9, k.c2, 1.1, s, 1);
  k.box(W - 0.02, 0.2, 1.94, 0, 0.1, -0.05, k.c2, 0.01); k.puff(W, 0.2, 1.97, 0, 0.29, -0.045, S0, { r: 0.06, dep: 0, soft: 0.004 });
  skirt(k, 'a', W / 2 - 0.004, -1.0, 0.95, 0.2, 0.03, S0); skirt(k, 'b', W / 2 + 0.008, -1.0, 0.962, 0.345, 0.155, S0); skirt(k, 'c', W / 2 + 0.018, -0.36, 0.972, 0.475, 0.3, k.c);
  k.puff(W + 0.05, 0.16, 1.36, 0, 0.385, 0.295, k.c, { r: 0.075, nx: W > 1.2 ? 6 : 4, nz: 5, dep: 0.024, soft: 0.01, pow: 0.4 }); k.puff(W + 0.056, 0.172, 0.22, 0, 0.384, -0.43, S0, { r: 0.08, dep: 0, soft: 0.008 });
  k.add(sheet('himefold' + W, (u, v) => { const x = (u - 0.5) * (W + 0.03), p = u * Math.round(W * 26) * TAU; return [x, 0.551 - 0.05 * Math.pow(Math.abs(u * 2 - 1), 14) + 0.007 * Math.sin(p) * (1 - v), -0.255 - v * 0.085]; }, Math.round(W * 26) * 7, 4, W, 0.09), bothSides(S0), 0, 0, 0);
  const n = W > 1.2 ? [-0.46, 0, 0.46] : [-0.25, 0.25]; for (const [i, x] of n.entries()) { const q = leaning(k, x, 0.535, -0.89 + i % 2 * 0.012, 0.3, (i - 1) * 0.02); pillow(q, 0.41, 0.35, 0.15, S0); frill(q, 0.41, 0.35, S0, 0.036); }
  for (const x of W > 1.2 ? [-0.27, 0.27] : [0]) { const q = leaning(k, x, 0.53, -0.7, 0.52, 0); pillow(q, 0.44, 0.24, 0.13, k.c); frill(q, 0.44, 0.24, S0, 0.03); ribbon(q, 0, 0.13, 0.072, 0.05, S0); }
}

// ---------- 天蓋 ----------
// すけるレース。窓のレースと同じ柄で、外の光では光らせない
const veilPaint = c => cached(matCache, 'veil' + c + REAL, () => { const m = lacePaint(c).clone(); m.userData = { env: 1, day: 0.22 }; m.emissiveIntensity = REAL ? 0.22 * envPower : 0.1; if (REAL) realMats.push(m); return m; });
function canopy(k) { // 原点は天井。床まで届く
  const X = k.pose === 'futari' ? 0.86 : 0.65, zc = -0.06, D = 0.42, ry = -0.4, r = 0.2, ring = q => pts3(40, t => [Math.sin(t * TAU) * q, 0, Math.cos(t * TAU) * q]).slice(0, 40);
  k.cyl(0.055, 0.04, 0.024, 0, -0.024, zc, k.c2); k.cyl(0.005, 0.005, 0.16, 0, -0.18, zc, k.c2); k.ball(0.016, 0, -0.19, zc, k.c2); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; himo(k, [[0, -0.19, zc], [Math.sin(a) * 0.1, -0.235, zc + Math.cos(a) * 0.1], [Math.sin(a) * 0.185, -0.31, zc + Math.cos(a) * 0.185], [Math.sin(a) * r, ry, zc + Math.cos(a) * r]], 0.0055, k.c2, false, 20); }
  const c = k.sub(0, ry, zc); himo(c, ring(r + 0.003), 0.009, k.c2, true, 120); const c1 = k.sub(0, ry + 0.04, zc); himo(c1, ring(r + 0.001), 0.005, k.c2, true, 120); for (let i = 0; i < 18; i++) { const a = i * TAU / 18; dab(c, i % 3 ? 0.009 : 0.015, Math.sin(a) * (r + 0.004), i % 3 ? 0.055 : 0.066, Math.cos(a) * (r + 0.004), k.c2, 1, 1.3, 1); }
  const veil = (key, open, k1, y0, y1, fn, N, rep) => { const m = k.add(cached(geoCache, ['veil', key, X].join('/'), () => { const g = smooth(sheet(['veil', key, X].join('/'), fn, N * 8, 30, 1, 1).clone()), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * rep, uv.getX(i)); return g; }), veilPaint(hexOf(k.c)), 0, 0, 0); m.castShadow = false; m.renderOrder = 2; return m; };
  veil('long', 0, 0, 0, 0, (u, v) => { const d = 1 - v, e = 1 - Math.pow(1 - d, 2.1), o = between(0.42, 1.12, ease(d * 1.5)), a = o + (TAU - 2 * o) * u, p = u * 40 * TAU, s = Math.sin(a), co = Math.cos(a), w = (0.006 + 0.021 * e) * (Math.sin(p) + 0.2 * Math.sin(p * 2 + u * 9)), rx = between(r, X * (0.9 + 0.1 * Math.abs(s)), e) + w, rz = between(r, D, e) + w; return [Math.sign(s) * Math.pow(Math.abs(s), between(1, 0.72, e)) * rx, between(ry - 0.005, -2.485, d) + 0.006 * Math.sin(p) * d, zc + Math.sign(co) * Math.pow(Math.abs(co), between(1, 0.8, e)) * rz]; }, 40, 3);
  k.add(sheet('valance', (u, v) => { const a = u * TAU, d = 1 - v, p = u * 26 * TAU, q = r + 0.008 + d * 0.035 + (0.004 + 0.012 * d) * Math.sin(p); return [Math.sin(a) * q, ry + 0.004 - d * (0.13 + 0.022 * Math.abs(Math.sin(u * 9 * Math.PI))), zc + Math.cos(a) * q]; }, 208, 7, 1.3, 0.16), bothSides(k.c3), 0, 0, 0); ribbon(k, 0, ry - 0.005, zc + r + 0.045, 0.085, k.c3);
}

// ---------- チェストとドレッサー ----------
// 前がゆるくふくらんだ箱。t:0 が下、1 が上
const bombe = ({ w, d, y0, y1, bul = 0.028, wave = 0.02 }) => { const f = t => Math.sin(Math.PI * Math.pow(t, 1.45)); return { w, d, y0, y1, X: t => w / 2 - 0.022 - bul + bul * f(t), Z: (x, t) => d / 2 - 0.02 - bul - wave + bul * f(t) + wave * Math.cos(Math.PI * x / w), key: [w, d, y0, y1, bul, wave].join('/') }; };
function bombeBody(k, b, col, apron) {
  const { X, Z, y0, y1, d } = b, H = y1 - y0, back = -d / 2 + 0.008, m = bothSides(col), lip = x => apron * (0.3 + 0.75 * Math.exp(-((x / (b.w * 0.13)) ** 2)) + 0.65 * Math.exp(-(((Math.abs(x) - X(0)) / (b.w * 0.09)) ** 2)));
  k.add(sheet('bomf' + b.key, (u, v) => { const x = (u * 2 - 1) * X(v); return [x, y0 + H * v, Z(x, v)]; }, 48, 24, b.w, H), m, 0, 0, 0); k.add(sheet('boma' + b.key + apron, (u, v) => { const x = (u * 2 - 1) * X(0); return [x, y0 - lip(x) * (1 - v), Z(x, 0)]; }, 60, 2, b.w, 0.06), m, 0, 0, 0);
  himo(k, pts3(48, t => { const x = (t * 2 - 1) * X(0); return [x, y0 - lip(x), Z(x, 0)]; }), 0.0055, col, false, 160);
  for (const s of [-1, 1]) { k.add(sheet(['boms', b.key, s].join(), (u, v) => [s * X(v), y0 + H * v, between(back, Z(X(v), v), u)], 6, 24, d, H), m, 0, 0, 0); himo(k, pts3(16, t => [s * X(t), y0 + H * t, Z(X(t), t) - 0.002]), 0.009, col, false, 48); k.box(0.012, 0.03, d - 0.09, s * (X(0) - 0.006), y0 - 0.026, -0.02, col, 0.003); }
  k.box(X(0) * 2 - 0.01, H - 0.01, 0.01, 0, y0, back, col, 0.002); k.box(X(0) * 2 - 0.02, 0.012, d - 0.1, 0, y0, -0.015, col, 0.002);
}
function bombeDrawer(k, b, xa, xb, ta, tb, col, gold, pulls) {
  const { X, Z, y0, y1 } = b, H = y1 - y0, at = (p, q, o = 0) => { const t = between(ta, tb, q), x = between(xa, xb, p) * X(t); return [x, y0 + H * t, Z(x, t) + o]; }, sm = v => 0.5 - 0.5 * Math.cos(Math.PI * v), wide = (xb - xa) * X(0.5), high = (tb - ta) * H;
  k.add(sheet(['bomd', b.key, xa, xb, ta, tb].join('/'), (u, v) => { const p = sm(u), q = sm(v), e = Math.min(p * wide, (1 - p) * wide, q * high, (1 - q) * high); return at(p, q, 0.0005 + 0.0095 * Math.pow(Math.min(1, e / 0.009), 0.5)); }, 32, 20, wide, high), bothSides(col), 0, 0, 0);
  const i = 0.02 / wide, j = 0.02 / high, edge = [[i, j, 1 - i, j], [1 - i, j, 1 - i, 1 - j], [1 - i, 1 - j, i, 1 - j], [i, 1 - j, i, j]].flatMap(([a, c, e, f]) => Array.from({ length: 8 }, (_, n) => at(between(a, e, n / 8), between(c, f, n / 8), 0.0108).map(v => +v.toFixed(4)))); himo(k, edge, 0.0018, gold, true, 180);
  for (const p of pulls) { const [x, y, z] = at(p, 0.56, 0.011); for (const s of [-1, 1]) { dab(k, 0.0085, x + s * 0.034, y, z + 0.003, gold, 1, 1, 0.6); leafDab(k, x + s * 0.046, y + 0.004, z + 0.001, s > 0 ? 0.35 : 2.8, 0.013, gold); } himo(k, [[-0.034, 0, 0.007], [-0.033, -0.013, 0.013], [-0.017, -0.022, 0.015], [0, -0.0235, 0.0155], [0.017, -0.022, 0.015], [0.033, -0.013, 0.013], [0.034, 0, 0.007]].map(q => [+(x + q[0]).toFixed(4), +(y + q[1]).toFixed(4), +(z + q[2]).toFixed(4)]), 0.0032, gold, false, 26); }
}
const waveTop = (k, w, d, y, t, col) => { const m = k.add(cutPlate(['wavetop', w, d, t].join('/'), () => { const s = new THREE.Shape(), h = w / 2 - 0.004, f = x => d / 2 - 0.026 + 0.022 * Math.cos(Math.PI * x / w); s.moveTo(-h, -d / 2 + 0.004); s.lineTo(-h, f(h) - 0.012); s.quadraticCurveTo(-h, f(h), -h + 0.014, f(h - 0.014)); for (let i = 1; i < 40; i++) { const x = (h - 0.014) * (i / 20 - 1); s.lineTo(x, f(x)); } s.lineTo(h - 0.014, f(h - 0.014)); s.quadraticCurveTo(h, f(h), h, f(h) - 0.012); s.lineTo(h, -d / 2 + 0.004); s.closePath(); return s; }, () => [], t, 0.004), paint(col), 0, y, 0); m.rotation.x = Math.PI / 2; return m; };
function romChest(k) {
  const tall = k.pose === 'hosoi', w = tall ? 0.6 : 1, d = 0.46, h = tall ? 1.2 : 0.85, b = bombe({ w, d, y0: 0.2, y1: h - 0.028, bul: tall ? 0.022 : 0.03 }), rows = tall ? [0.02, 0.23, 0.43, 0.62, 0.81, 0.98] : [0.025, 0.36, 0.68, 0.975];
  bombeBody(k, b, k.c, 0.045); for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(k, 0.2, x * (b.X(0) - 0.022), z > 0 ? b.Z(b.X(0), 0) - 0.024 : -d / 2 + 0.05, k.c, 1.25);
  for (let i = 0; i < rows.length - 1; i++) { const two = !tall && i === 2; for (const [a, c] of two ? [[-0.95, -0.015], [0.015, 0.95]] : [[-0.95, 0.95]]) bombeDrawer(k, b, a, c, rows[i] + 0.006, rows[i + 1] - 0.006, k.c, k.c2, two || tall ? [0.5] : [0.22, 0.78]); if (!two && !tall) { const t = (rows[i] + rows[i + 1]) / 2, z = b.Z(0, t) + 0.011, y = b.y0 + (b.y1 - b.y0) * t; dab(k, 0.0095, 0, y, z, k.c2, 0.8, 1.3, 0.35); leafDab(k, 0, y + 0.02, z, 1.5708, 0.01, k.c2); leafDab(k, 0, y - 0.02, z, 1.5708, 0.01, k.c2); } }
  waveTop(k, w, d, h, 0.028, k.c3); crest(k, 0, b.y0 - 0.02, b.Z(0, 0) + 0.004, 0.034, k.c2);
}

// 楕円に近い枠。n が大きいほど四角い
const ovalAt = (ax, ay, n, a, o = 0) => { const p = v => Math.sign(v) * Math.abs(v) ** (2 / n), f = q => [p(Math.cos(q)) * ax, p(Math.sin(q)) * ay], [x, y] = f(a); if (!o) return [x, y]; const nx = Math.sign(x) * Math.abs(x / ax) ** (n - 1) / ax, ny = Math.sign(y) * Math.abs(y / ay) ** (n - 1) / ay, l = Math.hypot(nx, ny) || 1; return [x + nx / l * o, y + ny / l * o]; };
const glassPaint = () => REAL ? cached(matCache, 'mirror', () => { const m = new THREE.MeshStandardMaterial({ color: '#e8ecec', metalness: 1, roughness: 0.04 }); m.userData.env = 1; m.envMapIntensity = envPower; realMats.push(m); return m; }) : paint('#d8e8ee');
function ovalMirror(k, ax, ay, n, wide, col, carve) { // 原点は鏡のまん中、裏が z=0
  const key = [ax, ay, n].join('/'), shape = o => { const s = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const [x, y] = ovalAt(ax, ay, n, i / 120 * TAU, o); i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; };
  k.add(cached(geoCache, 'ovback' + key + wide, () => new THREE.ExtrudeGeometry(shape(wide * 0.8), { depth: 0.012, bevelEnabled: false })), paint(col), 0, 0, 0.002); k.add(cached(geoCache, 'ovglass' + key, () => new THREE.ShapeGeometry(shape(0.002))), glassPaint(), 0, 0, 0.0165).castShadow = false;
  k.add(sheet(['ovring', key, wide].join('/'), (u, v) => { const [x, y] = ovalAt(ax, ay, n, v * TAU, (u - 0.04) * wide); return [x, y, 0.006 + wide * (0.12 + 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.7) + 0.07 * Math.cos(u * 6 * Math.PI))]; }, 18, 150, 2 * (ax + ay) * 1.6, wide), bothSides(col), 0, 0, 0);
  if (!carve) return; const N = Math.round((ax + ay) * 34) * 2; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU, [x, y] = ovalAt(ax, ay, n, a, wide * 0.62), [x2, y2] = ovalAt(ax, ay, n, a + 0.02, wide * 0.62), t = Math.atan2(y2 - y, x2 - x); leafDab(k, x, y, 0.006 + wide * 0.45, t + (i % 2 ? 0.5 : -0.5), wide * 0.3, col, 0.42); }
}
function wallMirror(k) {
  const big = k.pose === 'sugata', ax = big ? 0.29 : 0.235, ay = big ? 0.8 : 0.35, n = big ? 3 : 2.2, w = 0.052, g = k.sub(0, big ? -0.035 : -0.035, 0); ovalMirror(g, ax, ay, n, w, k.c, true); crest(g, 0, ay + w * 0.75, 0.034, big ? 0.13 : 0.115, k.c);
  for (const s of [-1, 1]) { const [x, y] = ovalAt(ax, ay, n, s > 0 ? 0.62 : 2.52, w * 0.9); rose(g, x, y, 0.03, 0.02, k.c); if (big) { himo(k, [[s * 0.318, -0.5, 0.026], [s * 0.334, -0.62, 0.03], [s * 0.3, -0.74, 0.032], [s * 0.255, -0.83, 0.032], [s * 0.262, -0.905, 0.03]], 0.0135, k.c, false, 48); himo(k, [[s * 0.262, -0.82, 0.03], [s * 0.16, -0.868, 0.03], [0, -0.862, 0.03]], 0.009, k.c, false, 30); scroll(k, s * 0.2, -0.775, 0.032, 0.03, s, -1, 0.0075, k.c); leafDab(k, s * 0.325, -0.56, 0.04, 1.5708, 0.036, k.c); k.box(0.06, 0.03, 0.054, s * 0.264, -0.938, 0.028, k.c, 0.01); } }
  if (!big) for (const s of [-1, 1]) { scroll(g, s * 0.012, -ay - w * 0.85, 0.03, 0.034, s, -1, 0.007, k.c); leafDab(g, s * 0.1, -ay * 0.94 - w * 0.75, 0.026, s > 0 ? 0.4 : 2.74, 0.034, k.c); } 
}
const PERFUME = M('gloss', '#d9a7a5');
function vanity(k) {
  const w = 1.05, d = 0.46, T = 0.75, cloth = k.pose === 'furiru', b = bombe({ w, d, y0: 0.6, y1: T - 0.024, bul: 0.008, wave: 0.02 });
  if (cloth) { k.box(w - 0.12, 0.1, d - 0.1, 0, T - 0.124, -0.02, k.c, 0.006); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.035, 0.64, 0.035, x * 0.44, 0, z * 0.15 - 0.02, k.c, 0.005); skirt(k, 'v', w / 2 - 0.045, -d / 2 + 0.01, d / 2 - 0.045, T - 0.026, 0.012, k.c3, { r: 0.06, amp: 0.011, flare: 0.014 }); skirt(k, 'w', w / 2 - 0.04, -d / 2 + 0.01, d / 2 - 0.038, T - 0.024, 0.56, k.c3, { r: 0.06, per: 11, amp: 0.009, flare: 0.016 }); for (const x of [-0.3, 0, 0.3]) ribbon(k, x, 0.665, d / 2 - 0.012, 0.045, ROSE); }
  else { bombeBody(k, b, k.c, 0.042); for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(k, 0.64, x * (b.X(0) - 0.026), z > 0 ? b.Z(b.X(0), 0) - 0.026 : -d / 2 + 0.05, k.c, 1.35); for (const [a, c] of [[-0.95, -0.36], [-0.34, 0.34], [0.36, 0.95]]) bombeDrawer(k, b, a, c, 0.06, 0.94, k.c, k.c2, [0.5]); crest(k, 0, b.y0 - 0.014, b.Z(0, 0) + 0.004, 0.032, k.c2); }
  waveTop(k, w, d, T, 0.024, k.c); const mz = -0.17; k.box(0.5, 0.03, 0.075, 0, T, mz, k.c, 0.008);
  for (const s of [-1, 1]) k.lathe([[0.016, 0], [0.018, 0.008], [0.009, 0.02], [0.013, 0.04], [0.009, 0.07], [0.007, 0.1]], k.c, s * 0.13, T + 0.028, mz);
  const m = k.sub(0, T + 0.375, mz - 0.012); ovalMirror(m, 0.175, 0.27, 2.7, 0.032, k.c, false); himo(m, pts3(60, t => [...ovalAt(0.175, 0.27, 2.7, t * TAU, 0.001), 0.0225]).slice(0, 60), 0.0026, k.c2, true, 180); crest(m, 0, 0.293, 0.022, 0.07, k.c2);
  for (const s of [-1, 1]) { const g = k.sub(s * 0.208, T + 0.345, mz - 0.006, 0, -s * 0.55), q = g.sub(s * 0.142, 0, 0); ovalMirror(q, 0.106, 0.225, 2.7, 0.026, k.c, false); himo(q, pts3(60, t => [...ovalAt(0.106, 0.225, 2.7, t * TAU, 0.001), 0.0195]).slice(0, 60), 0.0022, k.c2, true, 160); leafDab(q, 0, 0.255, 0.014, 1.5708, 0.024, k.c2); for (const y of [-0.12, 0.12]) k.cyl(0.006, 0.006, 0.035, s * 0.208, T + 0.33 + y, mz + 0.006, k.c2); }
  // 香水びん、ブラシ、真珠の小皿。手前は物を置けるように空けておく
  k.lathe([[0.001, 0], [0.066, 0.001], [0.074, 0.008], [0.07, 0.007], [0.001, 0.004]], k.c2, -0.35, T, -0.055); smallLathe(k, [[0.001, 0], [0.02, 0.001], [0.026, 0.016], [0.02, 0.036], [0.008, 0.045], [0.008, 0.05], [0.001, 0.05]], paint(PERFUME), -0.375, T + 0.006, -0.07); k.cyl(0.0095, 0.0095, 0.012, -0.375, T + 0.055, -0.07, k.c2); himo(k, [[-0.375, T + 0.063, -0.07], [-0.35, T + 0.066, -0.058], [-0.335, T + 0.05, -0.045]], 0.0025, ROSE); dab(k, 0.0125, -0.331, T + 0.038, -0.04, ROSE, 1, 1.15, 1);
  k.box(0.03, 0.042, 0.018, -0.318, T + 0.006, -0.082, M('gloss', '#e9dcc0'), 0.004); k.cyl(0.006, 0.006, 0.006, -0.318, T + 0.048, -0.082, k.c2); k.ball(0.011, -0.318, T + 0.063, -0.082, M('gloss', '#f1ede4'));
  const h = k.sub(0.36, T + 0.009, -0.05, 0, 0.7); dab(h, 0.03, 0, 0, 0, k.c2, 1.25, 0.28, 0.85); dab(h, 0.024, 0, 0.007, 0, ROSE, 1.2, 0.2, 0.8); himo(h, [[0.034, 0, 0], [0.07, 0.001, 0], [0.105, 0.0005, 0]], 0.0062, k.c2); for (let i = 0; i < 15; i++) { const a = i / 15 * TAU; dab(k, 0.0055, 0.27 + Math.cos(a) * 0.034, T + 0.0055, -0.09 + Math.sin(a) * 0.02, M('gloss', '#f3ede2')); }
}

// ---------- 猫足のいす ----------
// 丸みのある座面や背もたれの布。まん中がふくらみ、ひし形にボタンでとめてある。原点はふちの高さ、ふくらむ向きが y
function dome(k, ax, az, n, H, g, col, btn) {
  const tuft = (x, z) => Math.pow(Math.abs(Math.sin(Math.PI * (x / g + z / g)) * Math.sin(Math.PI * (x / g - z / g))), 0.36), rise = (x, z, q) => H * Math.pow(1 - Math.pow(q, 3.4), 0.5) * (0.74 + 0.26 * (1 - (1 - tuft(x, z)) * Math.min(1, (1 - q) * 5))), key = ['dome', ax, az, n, H, g].join('/');
  k.add(cached(geoCache, key, () => { const m = smooth(sheet(key, (u, v) => { const q = Math.pow(u, 0.8), [x, z] = ovalAt(ax, az, n, v * TAU).map(p => p * q); return [x, rise(x, z, q), z]; }, 26, 100, 1, 1).clone()), p = m.attributes.position, uv = m.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); return m; }), bothSides(col), 0, 0, 0);
  for (let a = -9; a < 10; a++) for (let b = -9; b < 10; b++) { const x = g * (a + b) / 2, z = g * (a - b) / 2, q = Math.pow(Math.abs(x / ax) ** n + Math.abs(z / az) ** n, 1 / n); if (q < 0.76) dab(k, 0.0085, x, rise(x, z, q) + 0.001, z, btn, 1, 0.6, 1); }
}
const ovalRing = (k, ax, az, n, y, r, col, o = 0) => himo(k, pts3(72, t => { const [x, z] = ovalAt(ax, az, n, t * TAU, o); return [x, y, z]; }).slice(0, 72), r, col, true, 144);
// 座面の下の、波打つ木の枠
function seatRail(k, ax, az, n, y0, y1, col) {
  const lip = a => 0.02 * Math.exp(-((Math.abs(Math.cos(a)) / 0.24) ** 2)) + 0.016 * Math.abs(Math.sin(2 * a)) ** 6, at = (a, t) => { const [x, z] = ovalAt(ax, az, n, a, 0.007 * Math.sin(Math.PI * Math.min(1, t * 1.15))); return [x, y0 - lip(a) * (1 - t) + (y1 - y0) * t, z]; };
  k.add(cached(geoCache, ['srail', ax, az, n, y0, y1, 'm'].join('/'), () => smooth(sheet(['srail', ax, az, n, y0, y1].join('/'), (u, v) => at(v * TAU, u), 10, 144, y1 - y0, 2.6 * (ax + az)).clone())), bothSides(col), 0, 0, 0);
  himo(k, pts3(96, t => at(t * TAU, 0)).slice(0, 96), 0.0055, col, true, 192); ovalRing(k, ax, az, n, y1, 0.006, col, 0.002);
}
function dressChair(k) {
  if (k.pose === 'furiru') { // 床までフリルの丸いスツール
    const R = 0.19, tier = (key, y0, y1, r, N, amp, flare) => k.add(cached(geoCache, 'pouf' + key + 'm', () => smooth(sheet('pouf' + key, (u, v) => { const d = 1 - v, a = u * TAU, p = u * N * TAU + Math.sin(a * 3) * 0.5, q = r + flare * Math.pow(d, 0.8) + amp * (0.2 + 0.8 * d) * (Math.sin(p) + 0.18 * Math.sin(p * 2 + 1)); return [Math.sin(a) * q, y0 + (y1 - y0) * d - 0.006 * d * d * Math.sin(p), Math.cos(a) * q]; }, N * 8, 7, 2.2, 0.6).clone())), bothSides(k.c), 0, 0, 0);
    k.cyl(R - 0.02, R - 0.02, 0.36, 0, 0.02, 0, k.c); tier('a', 0.385, 0.012, R - 0.004, 17, 0.011, 0.022); tier('b', 0.392, 0.235, R + 0.004, 21, 0.009, 0.026);
    k.cyl(R, R, 0.03, 0, 0.375, 0, k.c3); const top = k.sub(0, 0.402, 0); dome(top, R + 0.004, R + 0.004, 2, 0.062, 0.105, k.c3, k.c2); ovalRing(k, R + 0.004, R + 0.004, 2, 0.4, 0.0055, k.c2, 0.002);
    for (const a of [0, 1, 2]) { const q = k.sub(0, 0, 0, 0, a * TAU / 3); ribbon(q, 0, 0.372, R + 0.026, 0.046, k.c3); } return;
  }
  const back = k.pose !== 'stool', ax = back ? 0.215 : 0.24, az = back ? 0.205 : 0.175, n = 2.8, zc = back ? 0.02 : 0, g = k.sub(0, 0, zc), cx = ax * 0.79 - 0.017, cz = az * 0.79 - 0.017;
  for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(g, 0.36, x * cx, z * cz, k.c, 1.2);
  seatRail(g, ax, az, n, 0.345, 0.398, k.c); g.add(cached(geoCache, ['sbase', ax, az].join('/'), () => { const s = new THREE.Shape(); for (let i = 0; i <= 72; i++) { const [x, z] = ovalAt(ax, az, n, i / 72 * TAU, -0.004); i ? s.lineTo(x, z) : s.moveTo(x, z); } return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); }), paint(k.c), 0, 0.39, 0).rotation.x = Math.PI / 2;
  dome(g.sub(0, 0.398, 0), ax - 0.006, az - 0.006, n, 0.064, back ? 0.115 : 0.12, k.c3, k.c3); ovalRing(g, ax, az, n, 0.4045, 0.0036, k.c2, -0.0045);
  for (const s of [-1, 1]) crest(g.sub(0, 0, 0, 0, s > 0 ? 0 : Math.PI), 0, 0.352, az + 0.007, 0.032, k.c2);
  if (!back) return;
  const b = k.sub(0, 0.395, zc - az + 0.012, -0.14), oy = 0.31, bx = 0.17, by = 0.178, m = b.sub(0, oy, 0);
  m.add(cached(geoCache, 'medalm', () => smooth(sheet('medal', (u, v) => { const a = u * TAU, [x, y] = ovalAt(bx, by, 2.2, v * TAU, 0.013 + Math.cos(a) * 0.0165); return [x, y, Math.sin(a) * 0.0155 * (1 + 0.16 * Math.cos(a * 4))]; }, 20, 120, 0.1, 1.2).clone())), bothSides(k.c), 0, 0, 0);
  for (const s of [-1, 1]) { const f = m.sub(0, 0, s * 0.004); const q = f.sub(0, 0, 0, s * Math.PI / 2); dome(q, bx + 0.002, by + 0.002, 2.2, 0.026, 0.115, k.c3, k.c3); himo(m, pts3(60, t => [...ovalAt(bx, by, 2.2, t * TAU, 0.0005), s * 0.0125]).slice(0, 60), 0.0028, k.c2, true, 120); crest(m.sub(0, 0, 0, 0, s > 0 ? 0 : Math.PI), 0, by + 0.028, 0.012, 0.058, k.c2); }
  for (const s of [-1, 1]) { himo(b, [[s * 0.135, -0.03, 0.004], [s * 0.142, 0.03, 0], [s * 0.118, 0.085, -0.002], [s * 0.098, 0.125, 0], [s * 0.112, 0.165, 0]], 0.0145, k.c, false, 36); scroll(b, s * 0.052, 0.1, 0, 0.026, s, -1, 0.0062, k.c); for (const d of [-1, 1]) leafDab(b, s * 0.128, 0.068, d * 0.012, 1.5708 + s * 0.35, 0.024, k.c2, 0.24); }
}

// ---------- シャンデリア ----------
// 小さなガラスの粒を1つの形にまとめる。list = [形, x, y, z, 横, 縦]
const beadsGeo = (key, list) => cached(geoCache, 'beads' + key, () => { const src = [new THREE.IcosahedronGeometry(1, 0), new THREE.OctahedronGeometry(1, 0)], P = [], N = [], v = V3(), q = V3(); for (const [s, x, y, z, w, h] of list()) { const p = src[s].attributes.position, n = src[s].attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.fromBufferAttribute(n, i); P.push(x + v.x * w, y + v.y * h, z + v.z * w); q.set(q.x / w, q.y / h, q.z / w).normalize(); N.push(q.x, q.y, q.z); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g; });
const crystalPaint = (lit, hot) => cached(matCache, ['crystal', lit, hot, REAL].join(), () => { const m = REAL ? new THREE.MeshPhysicalMaterial({ color: '#f2f6f8', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.62 }) : new THREE.MeshStandardMaterial({ color: '#e4f1f5', roughness: 0.25, transparent: true, opacity: 0.8 }); if (lit) { m.emissive.set(hot); m.emissiveIntensity = REAL ? 0.3 : 0.25; } if (REAL) { m.userData.env = 1.8; m.envMapIntensity = 1.8 * envPower; realMats.push(m); } return m; });
function crystalLamp(k) {
  const b = cord(k, k.c), hot = k.tint ? hotOf(k.tint) : '#ffdca8', A = 6, R = 0.33, cy = -0.34, at = (i, r) => { const a = i * TAU / A + 0.26; return [Math.sin(a) * r, Math.cos(a) * r]; }, cr = list => { const m = b.add(beadsGeo('chand', list), crystalPaint(!!k.lit, hot), 0, 0, 0); m.castShadow = false; return m; };
  b.lathe([[0.004, -0.55], [0.02, -0.535], [0.034, -0.505], [0.026, -0.475], [0.012, -0.455], [0.034, -0.425], [0.038, -0.4], [0.014, -0.375], [0.01, -0.33], [0.012, -0.27], [0.024, -0.255], [0.011, -0.235], [0.009, -0.16], [0.03, -0.135], [0.034, -0.12], [0.011, -0.1], [0.008, -0.04], [0.018, -0.022], [0.004, -0.002]], k.c, 0, 0, 0);
  for (let i = 0; i < A; i++) {
    const p = (r, y) => { const [x, z] = at(i, r); return [+x.toFixed(4), y, +z.toFixed(4)]; }, [x, z] = at(i, R);
    himo(b, [p(0.025, -0.41), p(0.07, -0.455), p(0.15, -0.485), p(0.24, -0.468), p(0.305, -0.415), p(0.33, -0.362), p(0.33, cy)], 0.0068, k.c, false, 48); himo(b, [p(0.15, -0.482), p(0.185, -0.44), p(0.17, -0.41), p(0.145, -0.418), p(0.15, -0.438)], 0.0042, k.c, false, 26); himo(b, [p(0.012, -0.15), p(0.06, -0.175), p(0.115, -0.155), p(0.13, -0.115), p(0.112, -0.1)], 0.005, k.c, false, 30);
    smallLathe(b, [[0.001, 0], [0.018, 0.001], [0.04, 0.009], [0.043, 0.014], [0.018, 0.009], [0.001, 0.008]], bothSides(k.c), x, cy, z); b.cyl(0.0105, 0.0125, 0.075, x, cy + 0.008, z, OPAL).castShadow = false; b.glow(b.ball(0.0125, x, cy + 0.107, z, OPAL, 1, 2, 1), '#ffd9a0', 2.6);
  }
  cr(() => { const L = [], bead = (x, y, z, r = 0.0085) => L.push([0, x, y, z, r, r]), drop = (x, y, z, w = 0.0125, h = 0.027) => L.push([1, x, y, z, w, h]), swag = (p, q, sag, n) => { for (let i = 0; i <= n; i++) { const t = i / n; bead(between(p[0], q[0], t), between(p[1], q[1], t) - sag * 4 * t * (1 - t), between(p[2], q[2], t), i % 3 ? 0.0075 : 0.0105); } };
    for (let i = 0; i < A; i++) { const [x, z] = at(i, R), [x2, z2] = at(i + 1, R), [u, w] = at(i, 0.13), [m, n] = at(i + 0.5, R * 0.866); swag([u, -0.122, w], [x, cy - 0.005, z], 0.055, 11); swag([x, cy - 0.006, z], [x2, cy - 0.006, z2], 0.055, 13); drop(m, cy - 0.105, n); for (const o of [-1, 1]) { const [a, c] = at(i + o * 0.11, R + 0.012); bead(a, cy - 0.012, c, 0.006); drop(a, cy - 0.042, c, 0.0095, 0.022); } bead(x, cy - 0.05, z, 0.008); drop(x, cy - 0.088, z); const [e, f] = at(i, 0.19); bead(e, -0.5, f, 0.007); drop(e, -0.535, f, 0.011, 0.026); const [g, h] = at(i + 0.5, 0.038); drop(g, -0.545, h, 0.009, 0.022); }
    bead(0, -0.565, 0, 0.011); drop(0, -0.603, 0, 0.018, 0.032); return L; });
}

{
  joinCatalog({
    hbed: { group: 'rest', name: 'フリルのベッド', w: 1.18, d: 2.15, h: 1.24, top: 0.55, deck: [0.98, 1.38, 0, 0.27, 0.55], pillow: [-9, 0], m: 'fabric', rc: '#d3b1aa', two: ['ふとん', 'フレーム', PEARL, WOOD], three: ['シーツとフリル', VEIL, FABRIC], forms: { hitori: ['シングル'], futari: ['ダブル'] }, build: frillBed },
    hcanopy: { group: 'rest', name: 'ベッドの天蓋', ceil: true, flush: true, veil: true, len: 0, w: 1.42, d: 1.02, h: 2.48, m: 'matte', rc: '#fbf7f0', two: ['レース', '金具', BRASS, FABRIC], three: ['飾り布とリボン', M('fabric', '#dcc0b8'), FABRIC], forms: { hitori: ['シングル用'], futari: ['ダブル用'] }, build: canopy },
    hchest: { group: 'store', name: '猫足のチェスト', w: 1, d: 0.46, h: 0.85, top: 0.85, m: 'matte', rc: '#eee7da', two: ['本体', '取っ手', BRASS, FABRIC], three: ['天板', M('marble', '#f1efeb'), FABRIC], forms: { hikui: ['3段'], hosoi: ['細めの5段'] }, build: romChest },
    hdress: { group: 'desk', name: 'ドレッサー', w: 1.05, d: 0.46, h: 1.47, top: 0.75, deck: [0.98, 0.2, 0, 0.115, 0.75], board: true, m: 'matte', rc: '#eee7da', two: ['本体', '金具', BRASS, FABRIC], three: ['スカートの布', VEIL, FABRIC], forms: { neko: ['猫足'], furiru: ['フリル'] }, build: vanity },
    hseat: { group: 'desk', name: '猫足のいす', w: 0.48, d: 0.48, h: 0.96, top: 0.45, deck: [0.36, 0.32, 0, 0.04, 0.45], facing: ['hdress', 'hround'], m: 'matte', rc: '#eee7da', two: ['本体', '金具', BRASS, FABRIC], three: ['座面の布', ROSE, FABRIC], forms: { isu: ['背もたれ'], stool: ['スツール'], furiru: ['フリル'] }, build: dressChair },
    hmirror: { group: 'wall', name: '飾り枠の鏡', wall: true, w: 0.62, h: 0.98, d: 0.06, y: 1.5, m: 'metal', rc: '#c9a262', forms: { kabe: ['壁かけ'], sugata: ['姿見'] }, build: wallMirror },
    hchand: { group: 'light', name: 'クリスタルのシャンデリア', ceil: true, hit: true, len: 0.3, w: 0.78, d: 0.78, h: 0.64, light: [0.3, 4], bulb: 0.3, m: 'metal', rc: '#c9a262', build: crystalLamp },
  }, 'romance');
  const F = (t, o) => ({ ...CATALOG[t], ...o });
  FORMS.hbed = { hitori: CATALOG.hbed, futari: F('hbed', { w: 1.58, deck: [1.38, 1.38, 0, 0.27, 0.55] }) }; FORMS.hcanopy = { hitori: CATALOG.hcanopy, futari: F('hcanopy', { w: 1.84 }) };
  FORMS.hchest = { hikui: CATALOG.hchest, hosoi: F('hchest', { w: 0.6, h: 1.2, top: 1.2 }) }; FORMS.hdress = { neko: F('hdress', { knee: true }), furiru: F('hdress', { shut: true }) };
  FORMS.hseat = { isu: CATALOG.hseat, stool: F('hseat', { w: 0.52, d: 0.4, h: 0.46, deck: [0.42, 0.3, 0, 0, 0.45] }), furiru: F('hseat', { w: 0.46, d: 0.46, h: 0.46, deck: [0.34, 0.34, 0, 0, 0.45], two: ['スカートの布', '金具', BRASS, FABRIC] }) }; FORMS.hmirror = { kabe: CATALOG.hmirror, sugata: F('hmirror', { w: 0.74, h: 1.88, y: 0.94, onFloor: true }) };
}
