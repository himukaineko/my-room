// 数字の形の、銀紙(アルミ)の風船。10万人のお礼。壁に貼る psujik と、床や机に置く psujio の2つ。種類が 0〜9
// 全体を { } で囲み、関数は const で書く。約束ごとは oiwai.js と同じ
{
const { TAU, skinned } = KOMONO, PI = Math.PI, css = c => hexOf(c), GOLD = '#f0c25e', GROW = [0.5, 4, 1.5]; // 大きさの、最小、最大、足したとき
const R = 0.041, RIM = 0.0042, FAT = 0.043; // 線の太さの半分、まわりの平たいふち、厚みの半分
// 数字の芯になる線(まん中が原点、上が +y)。一筆ごとに分けて書く
const arc = (cx, cy, rx, ry, a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const bend = (a, b, c, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]); });
const X = 0.075, Y = 0.156, STROKES = {
  0: [arc(0, 0, X, Y, 0, TAU, 60)],
  1: [[[-0.05, 0.098], [0.016, Y], [0.016, -Y]]],
  2: [[...arc(-0.001, Y - 0.074, 0.073, 0.074, PI * 0.93, -PI * 0.2, 30), [-0.07, -Y + 0.004], [X, -Y + 0.004]]],
  3: [arc(-0.006, 0.079, 0.07, 0.077, PI * 0.86, -PI / 2, 34), arc(-0.006, -0.077, 0.08, 0.079, PI / 2, -PI * 0.86, 34)],
  4: [[[0.028, -Y], [0.028, Y]], [[0.022, Y - 0.006], [-0.072, -0.062]], [[-0.07, -0.062], [0.077, -0.062]]],
  5: [[[0.066, Y - 0.002], [-0.05, Y - 0.002]], [[-0.052, Y - 0.006], [-0.062, 0.02], ...arc(-0.006, -0.061, 0.08, 0.095, PI * 0.72, -PI * 0.84, 38)]],
  6: [arc(0, -0.073, X, 0.083, 0, TAU, 48), bend([-X, -0.073], [-0.078, 0.085], [0.046, Y])],
  7: [[[-0.073, Y - 0.004], ...bend([0.073, Y - 0.004], [0.0, 0.0], [-0.022, -Y])]],
  8: [arc(0, 0.08, 0.066, 0.076, 0, TAU, 44), arc(0, -0.075, X, 0.081, 0, TAU, 48)],
  9: [arc(0, 0.073, X, 0.083, 0, TAU, 48), bend([X, 0.073], [0.078, -0.085], [-0.046, -Y])],
};
// 芯までの距離。筆どうしのつなぎ目は、なめらかにまぜる
const segs = d => STROKES[d].map(l => l.slice(1).map((b, i) => [l[i][0], l[i][1], b[0] - l[i][0], b[1] - l[i][1]]));
const reach = (S, x, y) => { let sum = 0; for (const l of S) { let m = 9; for (const [ax, ay, dx, dy] of l) { const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), q = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (q < m) m = q; } sum += Math.exp(-m * 150); } return -Math.log(sum) / 150; };
// ふくらんだ形。格子を輪郭で切って、表と裏をはり合わせ、まわりに平たいふちを付ける。しわは、ふちから中へ向かう細いひだ
const foilGeo = d => cached(geoCache, 'sujifoil' + d, () => {
  const S = segs(d), G = 0.0037, W = 0.126, H = 0.21, nx = Math.ceil(W * 2 / G), ny = Math.ceil(H * 2 / G), F = (x, y) => reach(S, x, y) - R, val = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) val.push(F(-W + i * G, -H + j * G));
  const at = (i, j) => j * (nx + 1) + i, P = [], tri = [], edge = [], map = new Map();
  const node = (i, j) => { const k = 'n' + at(i, j); if (!map.has(k)) { map.set(k, P.length); P.push([-W + i * G, -H + j * G, 0]); } return map.get(k); };
  const cut = (i, j, a, b) => { const p = at(i, j), q = at(a, b), k = p < q ? p + '_' + q : q + '_' + p; if (!map.has(k)) { const t = val[p] / (val[p] - val[q]); map.set(k, P.length); P.push([-W + (i + (a - i) * t) * G, -H + (j + (b - j) * t) * G, 1]); } return map.get(k); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], poly = [], on = []; for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4], va = val[at(...a)], vb = val[at(...b)]; if (va < 0) poly.push(node(...a)); if (va < 0 !== vb < 0) { const n = cut(...a, ...b); poly.push(n); on.push([n, va < 0]); } } for (let k = 1; k + 1 < poly.length; k++) tri.push([poly[0], poly[k], poly[k + 1]]); if (on.length === 2) edge.push(on[0][1] ? [on[0][0], on[1][0]] : [on[1][0], on[0][0]]); }
  // 輪郭をつないで、まわりの長さを測る(しわの間かくに使う)
  const next = new Map(edge), rims = [], arcs = []; while (next.size) { const s = next.keys().next().value, l = []; let k = s; while (next.has(k)) { l.push(k); const n = next.get(k); next.delete(k); k = n; } rims.push(l); }
  for (const l of rims) { let L = 0; const own = []; l.forEach((k, i) => { const n = P[l[(i + 1) % l.length]], dx = n[0] - P[k][0], dy = n[1] - P[k][1], q = Math.hypot(dx, dy); if (q < 1e-7) return; own.push([P[k][0], P[k][1], dx, dy, L, q]); L += q; }); const n = Math.max(8, Math.round(L / 0.019)) * TAU / L; for (const o of own) { o[4] *= n; o[5] *= n; arcs.push(o); } }
  // いちばん近い輪郭の所の、しわの位相。from を渡すと、その近くだけをさがす
  let last = 0; const near = (x, y, from) => { let m = 9, w = 0; const lo = from === undefined ? 0 : Math.max(0, from - 5), hi = from === undefined ? arcs.length : Math.min(arcs.length, from + 6); for (let i = lo; i < hi; i++) { const a = arcs[i], t = Math.min(1, Math.max(0, ((x - a[0]) * a[2] + (y - a[1]) * a[3]) / (a[2] * a[2] + a[3] * a[3]))), q = (a[0] + a[2] * t - x) ** 2 + (a[1] + a[3] * t - y) ** 2; if (q < m) { m = q; w = a[4] + a[5] * t; last = i; } } return w; };
  const high = (x, y, ph) => { const t = Math.min(1, Math.max(0, 1 + F(x, y) / R)), body = Math.pow(1 - Math.pow(t, 2.3), 0.56), s = Math.sin(ph + 1.3 * Math.sin(ph * 0.37)), pleat = 0.17 * Math.pow(t, 2.6) * Math.pow(1 - t, 0.4) * (0.55 + 0.45 * Math.sin(ph * 0.23 + 1)); return FAT * (body - pleat * (1 + s)); };
  const pos = [], nor = [], uv = [], idx = [], N = P.length, e = 0.0009, v = new THREE.Vector3();
  const info = P.map(([x, y, on]) => { const ph = near(x, y), hit = last, z = on ? 0 : high(x, y, ph), gx = (F(x + e, y) - F(x - e, y)) / (2 * e), gy = (F(x, y + e) - F(x, y - e)) / (2 * e); if (on) { v.set(gx, gy, 0.12).normalize(); } else { const p2 = near(x + e, y, hit), p1 = near(x - e, y, hit), q2 = near(x, y + e, hit), q1 = near(x, y - e, hit), ok = (a, b) => Math.abs(a - b) < 2; v.set(-(high(x + e, y, ok(p2, ph) ? p2 : ph) - high(x - e, y, ok(p1, ph) ? p1 : ph)) / (2 * e), -(high(x, y + e, ok(q2, ph) ? q2 : ph) - high(x, y - e, ok(q1, ph) ? q1 : ph)) / (2 * e), 1).normalize(); } return [z, v.x, v.y, v.z]; });
  for (const s of [1, -1]) P.forEach(([x, y], i) => { const [z, a, b, c] = info[i]; pos.push(x, y, z * s); nor.push(a, b, c * s); uv.push(x / 0.4, y / 0.4); });
  for (const [a, b, c] of tri) idx.push(a, b, c, a + N, c + N, b + N);
  // 平たいふち。表と裏の2枚
  for (const l of rims) for (const s of [1, -1]) { const base = pos.length / 3, n = l.length; l.forEach(k => { const [x, y] = P[k], g = Math.hypot(info[k][1], info[k][2]) || 1, ax = info[k][1] / g, ay = info[k][2] / g, z = 0.0011 * Math.sin(near(x, y) * 0.5); pos.push(x - ax * 0.002, y - ay * 0.002, s * 0.0005, x + ax * RIM, y + ay * RIM, z + s * 0.0004); for (let q = 0; q < 2; q++) { nor.push(ax * 0.25, ay * 0.25, s * 0.968); uv.push(x / 0.4, y / 0.4); } }); for (let i = 0; i < n; i++) { const a = base + i * 2, b = base + (i + 1) % n * 2; s > 0 ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
});
// つやのある銀紙。リアルは映りこみ、シンプルは少しだけつや
const foilSkin = c => { const m = skinned('suji' + css(c), () => ({ color: css(c), metalness: REAL ? 1 : 0, side: THREE.DoubleSide }), { roughness: REAL ? 0.24 : 0.42 }); if (REAL && m.userData.env === 1) { m.userData.env = 1.9; m.envMapIntensity = 1.9 * envPower; } return m; };
const LOW = {}; const lowest = d => LOW[d] ??= (foilGeo(d).computeBoundingBox(), foilGeo(d).boundingBox.min.y);
const digit = (g, d, c, x, y, z) => { const m = g.add(foilGeo(d), foilSkin(c), x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const sized = f => k => { const g = k.sub(0, 0, 0); g.g.scale.setScalar(k.size || 1); f(Object.assign(g, { pose: k.pose, c: k.c, c2: k.c2 })); }; // 大きさ(it.size。1 で高さ40cm)
const onWall = k => { digit(k, k.pose ?? '0', k.c, 0, 0, FAT + 0.002); };
// 置く風船は、下に低い台が付く。台のみぞに、風船の下のはしがはまる
const standing = k => { const d = k.pose ?? '0', w = 0.088, h = 0.016; const s = k.add(cached(geoCache, 'sujidai', () => { const a = 0.018, D = 0.058, p = new THREE.Shape(); p.moveTo(-w + a, -D); p.lineTo(w - a, -D); p.quadraticCurveTo(w, -D, w, -D + a); p.lineTo(w, D - a); p.quadraticCurveTo(w, D, w - a, D); p.lineTo(-w + a, D); p.quadraticCurveTo(-w, D, -w, D - a); p.lineTo(-w, -D + a); p.quadraticCurveTo(-w, -D, -w + a, -D); const g = new THREE.ExtrudeGeometry(p, { depth: h - 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-PI / 2); g.translate(0, 0.002, 0); return g; }), paint(k.c2), 0, 0, 0); s.castShadow = s.receiveShadow = true; digit(k, d, k.c, 0, h - 0.007 - lowest(d), 0); };
// 一覧の絵は、10 と並べる
const icon = build => k => { for (const [d, x] of [['1', -0.125], ['0', 0.105]]) { const s = k.sub(x, 0, 0); s.pose = d; s.c = k.c; s.c2 = k.c2; build(s); } };
const PAL = [GOLD, '#d9dbde', '#e0a08c', '#e58aa6', '#c8323f', '#6fa6d6', '#74b79a', '#a487c8', '#2b2a2e'], forms = Object.fromEntries([...'0123456789'].map(n => [n, [n]]));
joinCatalog({
  psujik: { group: 'wall', tab: 'small', name: '壁に貼る数字の風船', wall: true, row: true, grow: GROW, plainColor: true, ownPal: true, w: 0.25, h: 0.41, d: 0.1, y: 1.625, m: 'metal', pal: PAL, rc: GOLD, forms, icon: icon(onWall), build: sized(onWall) },
  psujio: { group: 'small', name: '数字の風船', small: true, row: true, grow: GROW, plainColor: true, ownPal: true, w: 0.25, d: 0.125, h: 0.42, m: 'metal', pal: PAL, rc: GOLD, two: ['風船', '台', M('gloss', '#f7f3ea'), FABRIC], forms, icon: icon(standing), build: sized(standing) },
}, 'basic');
for (const t of ['psujik', 'psujio']) { CATALOG[t].pal = PAL; FORMS[t] = {}; for (const n in forms) FORMS[t][n] = CATALOG[t]; }
}
