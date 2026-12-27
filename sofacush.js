// ソファに置くクッション。1個のものと、2個重ねたもの。背もたれに寄りかかるように、少し倒してある。約束ごとは modern.js と同じ
// 角がつんと出た、四角いクッション。X, Y は -1 から 1。chop は、上のまん中を手刀でへこませた形
const pilAt = (w, h, t, chop, X, Y, s) => { const e = (1 - Math.abs(X) ** 2.6) * (1 - Math.abs(Y) ** 2.6), d = chop * Math.exp(-((X / 0.3) ** 2)) * ease((Y + 0.35) / 1.35); return [X * w / 2 * (1 - 0.075 * (1 - Y * Y)), h / 2 + Y * h / 2 * (1 - 0.075 * (1 - X * X)) - d * h * 0.095, s * t / 2 * Math.pow(Math.max(0, e), 0.46) * (1 - d * 0.3) + 0.0035 * e * Math.sin(X * 7 + Y * 4 + w * 90) * s]; };
function pillow(g, w, h, t, col, chop = 0) { for (const s of [-1, 1]) g.add(sheet(['pil', w, h, t, chop, s].join('/'), (u, v) => pilAt(w, h, t, chop, u * 2 - 1, v * 2 - 1, s), 34, 34, h, w), bothSides(col), 0, 0, 0); }
const pilEdge = (w, h, chop, n = 14, out = 0) => { const p = []; for (const [f, d] of [[a => [a, -1], 0], [a => [1, a], 1], [a => [-a, 1], 2], [a => [-1, -a], 3]]) for (let i = 0; i < n; i++) { const [X, Y] = f(i / n * 2 - 1), q = pilAt(w, h, 0.1, chop, X, Y, 1); p.push([+(q[0] + X * out).toFixed(4), +(q[1] + Y * out).toFixed(4), 0]); } return p; };
const piping = (g, w, h, chop, col, r = 0.0045) => himo(g, pilEdge(w, h, chop), r, col, true, 200);
// ふちの形 R(角度)=[x,y] を、まん中からふくらませる
const faceOn = (G, nu) => { // 柄が正面からまっすぐ見えるようにして、つなぎ目の線を消す
  if (G.userData.faceOn) return G; G.userData.faceOn = true; const p = G.attributes.position, uv = G.attributes.uv, n = G.attributes.normal; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
  for (let i = 0; i < p.count; i += nu + 1) { const j = i + nu, v = V3(n.getX(i) + n.getX(j), n.getY(i) + n.getY(j), n.getZ(i) + n.getZ(j)).normalize(); n.setXYZ(i, v.x, v.y, v.z); n.setXYZ(j, v.x, v.y, v.z); } return G;
};
function blob(g, key, R, t, col, fold = 0) { for (const s of [-1, 1]) g.add(faceOn(sheet(['blob', key, t, s].join('/'), (u, v) => { const a = u * 6.28319, r = 1 - v, [x, y] = R(a), e = Math.pow(Math.max(0, 1 - r ** 2.8), 0.5), k1 = fold ? 1 - fold * Math.abs(Math.sin(a * 14)) * Math.min(1, r * 2.2) * (0.4 + 0.6 * e) : 1; return [x * r, y * r, s * t / 2 * e * k1 * (fold ? 1 - 0.5 * Math.exp(-((r / 0.16) ** 2)) : 1)]; }, fold ? 168 : 64, 16, 1.1, 0.2), fold ? 168 : 64), bothSides(col), 0, 0, 0); }
const circle = r => a => [Math.cos(a) * r, Math.sin(a) * r], heartAt = q => a => { const s = Math.sin(a), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); const m = 0.86; return [(16 * s ** 3 * m + 13.5 * s * (1 - m)) * q, ((y + 2.4) * m + 12 * Math.cos(a) * (1 - m)) * q]; };
const faceAt = r => a => { const c = Math.cos(a), s = Math.sin(a), q = r / Math.pow(Math.abs(c) ** 2.5 + Math.abs(s) ** 2.5, 0.4); return [c * q * 1.13, s * q * 0.93]; };
const earAt = r => a => { const b = a - 1.5708, q = r * (0.5 / Math.cos(((b + 9.42478 + 1.0472) % 2.0944) - 1.0472)) * 0.86 + r * 0.13; return [Math.cos(a) * q, Math.sin(a) * q * 1.12]; };
const ringOf = (R, n, z = 0, out = 1) => Array.from({ length: n }, (_, i) => { const [x, y] = R(i / n * 6.28319); return [+(x * out).toFixed(4), +(y * out).toFixed(4), z]; });
function tassel(g, x, y, turn, col) { const q = g.sub(x, y, 0); q.g.rotation.z = turn; dab(q, 0.0105, 0, -0.008, 0, col, 1, 1.05, 1); himo(q, [[0.0075, -0.017, 0], [0, -0.017, 0.0075], [-0.0075, -0.017, 0], [0, -0.017, -0.0075]], 0.0022, shade(col, -0.15), true, 16); q.cyl(0.0068, 0.0125, 0.042, 0, -0.06, 0, col); for (let i = 0; i < 9; i++) { const a = i * 0.698; himo(q, [[Math.cos(a) * 0.0068, -0.019, Math.sin(a) * 0.0068], [Math.cos(a) * 0.0105, -0.042, Math.sin(a) * 0.0105], [Math.cos(a) * 0.013, -0.064 - rnd(i) * 0.004, Math.sin(a) * 0.013]], 0.0021, col, false, 5); } }
function frill(g, w, h, col, deep = 0.042) { const E = pilEdge(w, h, 0, 40), n = E.length; g.add(sheet(['frill', w, h, deep].join('/'), (u, v) => { const f = u * n, i = Math.floor(f) % n, p = E[i], q = E[(i + 1) % n], t = f - Math.floor(f), x = between(p[0], q[0], t), y = between(p[1], q[1], t), X = x / (w / 2), Y = (y - h / 2) / (h / 2), l = Math.hypot(Math.abs(X) ** 5 * Math.sign(X), Math.abs(Y) ** 5 * Math.sign(Y)) || 1; return [x + Math.abs(X) ** 5 * Math.sign(X) / l * deep * v, y + Math.abs(Y) ** 5 * Math.sign(Y) / l * deep * v, Math.sin(u * 6.28319 * 34) * 0.0105 * v + 0.001]; }, 340, 5, 2, 0.05), bothSides(col), 0, 0, 0); }
function nekoCushion(g, r, col, inner) { // 目をとじた、ねこの顔。原点は顔のまん中
  for (const s of [-1, 1]) { const e = g.sub(s * r * 0.66, r * 0.86, -0.004); e.g.rotation.z = -s * 0.3; blob(e, 'mimi' + r, earAt(r * 0.44), r * 0.26, col); const i = g.sub(s * r * 0.655, r * 0.87, r * 0.075); i.g.rotation.z = -s * 0.3; blob(i, 'mimi2' + r, earAt(r * 0.25), r * 0.16, inner); }
  blob(g, 'kao' + r, faceAt(r), r * 0.86, col); const F = M('matte', '#4a3a34'), z = (x, y) => { const [ex, ey] = faceAt(r)(Math.atan2(y / 0.93, x / 1.13)), q = Math.min(0.98, Math.hypot(x, y) / Math.hypot(ex, ey)); return r * 0.43 * Math.pow(1 - q ** 2.8, 0.5) + 0.0022; }, L = (pts, w = 0.0032) => himo(g, pts.map(([x, y]) => [+(x * r).toFixed(4), +(y * r).toFixed(4), +z(x * r, y * r).toFixed(4)]), w, F, false, 14);
  for (const s of [-1, 1]) { L([[s * 0.27, 0.06], [s * 0.35, -0.015], [s * 0.45, -0.03], [s * 0.55, 0.015], [s * 0.61, 0.09]]); L([[0, -0.2], [s * 0.05, -0.275], [s * 0.125, -0.27], [s * 0.17, -0.205]], 0.0027); L([[s * 0.72, -0.1], [s * 0.98, -0.06]], 0.002); L([[s * 0.72, -0.2], [s * 0.96, -0.22]], 0.002); dab(g, r * 0.085, s * r * 0.62, -r * 0.2, z(s * r * 0.62, -r * 0.2) - 0.002, inner, 1.25, 0.8, 0.25); } dab(g, r * 0.05, 0, -r * 0.155, z(0, -r * 0.155), inner, 1.35, 0.9, 0.6);
}
const roundCush = (g, r, col, knob) => { blob(g, 'maru' + r, circle(r), r * 0.68, col, 0.15); for (const s of [-1, 1]) dab(g, r * 0.1, 0, 0, s * r * 0.17, knob, 1, 1, 0.5); };
const leaning = (k, x, y, z, rx, rz = 0) => { const g = k.sub(x, y, z, -rx); g.g.rotation.order = 'YXZ'; g.g.rotation.z = rz; return g; };
function sofaCushion(k) {
  const g = p => leaning(k, 0, p === 'ue' ? 0 : 0.002, 0.035, 0.24), W = 0.42, p = k.pose;
  if (p === 'kaku') { const q = g(); pillow(q, W, W, 0.17, k.c, 1); piping(q, W, W, 1, k.c2); }
  else if (p === 'fusa') { const q = g(); pillow(q, W, W, 0.17, k.c); piping(q, W, W, 0, k.c2, 0.0032); for (const X of [-0.56, -0.44, 0.44, 0.56]) himo(q, Array.from({ length: 13 }, (_, i) => { const a = pilAt(W, W, 0.17, 0, X, (i / 6 - 1) * 0.985, 1); a[2] += 0.0012; return a.map(v => +v.toFixed(4)); }), 0.0026, k.c2); for (const s of [-1, 1]) { tassel(q, s * W * 0.497, W * 0.995, s * 0.62, k.c2); tassel(q, s * W * 0.497, 0.012, s * 1.25, k.c2); } }
  else if (p === 'furiru') { const q = leaning(k, 0, 0.04, 0.03, 0.24); pillow(q, 0.36, 0.36, 0.16, k.c); frill(q, 0.36, 0.36, k.c2); }
  else if (p === 'maru') roundCush(leaning(k, 0, 0.188, -0.008, 0.24), 0.188, k.c, k.c2);
  else if (p === 'heart') { const q = leaning(k, 0, 0.172, -0.005, 0.24), R = heartAt(0.0122); blob(q, 'heart', R, 0.15, k.c); himo(q, ringOf(R, 60), 0.004, k.c2, true, 200); }
  else nekoCushion(leaning(k, 0, 0.158, -0.005, 0.22), 0.17, k.c, k.c2);
}
function pairCushion(k) { // うしろに大きめ、手前に小さめ
  const p = k.pose, B = leaning(k, -0.095, 0.002, -0.03, 0.22, 0.03), W = 0.43;
  if (p === 'natural') { pillow(B, W, W, 0.16, k.c, 1); piping(B, W, W, 1, shade(k.c, -0.1), 0.004); const f = leaning(k, 0.075, 0.002, 0.115, 0.3, -0.03); pillow(f, 0.44, 0.27, 0.13, k.c2); piping(f, 0.44, 0.27, 0, M('fabric', '#f1ece0'), 0.004); }
  else if (p === 'chic') { pillow(B, W, W, 0.16, k.c, 1); piping(B, W, W, 1, BRASS, 0.0032); roundCush(leaning(k, 0.14, 0.15, 0.078, 0.3), 0.15, k.c2, BRASS); }
  else if (p === 'kawaii') { const b = leaning(k, -0.09, 0.036, -0.03, 0.22, 0.03); pillow(b, 0.37, 0.37, 0.15, k.c); frill(b, 0.37, 0.37, M('fabric', '#f6efe6'), 0.038); const f = leaning(k, 0.145, 0.137, 0.09, 0.3, -0.1), R = heartAt(0.0096); blob(f, 'heart2', R, 0.125, k.c2); himo(f, ringOf(R, 60), 0.0032, shade(k.c2, -0.08), true, 180); }
  else { pillow(B, W, W, 0.16, k.c, 1); piping(B, W, W, 1, M('fabric', '#f6efe6')); nekoCushion(leaning(k, 0.135, 0.128, 0.09, 0.28, -0.06), 0.137, k.c2, M('fabric', '#dba6a0')); }
}
{ const soft = { small: true, cozy: true, lean: true, t0: 'rest', group: 'small', hit: true, tinted: true }, F = (id, o) => ({ ...CATALOG[id], ...o, pal: [o.rc, ...FABRIC] }), t = (a, b, c) => ({ two: [a, b, c, FABRIC] });
  joinCatalog({
    scush: { ...soft, name: 'ソファのクッション', w: 0.44, d: 0.22, h: 0.42, m: 'fabric', rc: '#d6cdbb', ...t('布', 'ふち', M('fabric', '#6f6a60')), forms: { kaku: ['四角'], fusa: ['ふさつき'], maru: ['まる'], furiru: ['フリル'], heart: ['ハート'], neko: ['ねこ'] }, build: sofaCushion },
    scush2: { ...soft, name: '重ねたクッション', w: 0.63, d: 0.3, h: 0.43, m: 'fabric', rc: '#d6cdbb', ...t('うしろ', '手前', M('stripe', '#5b7893')), forms: { natural: ['ナチュラル'], chic: ['シック'], kawaii: ['かわいい'], neko: ['ねこ'] }, build: pairCushion },
  }, 'modern');
  FORMS.scush = { kaku: CATALOG.scush, fusa: F('scush', { m: 'fabric', rc: '#b5673f', ...t('布', 'ふさ', M('fabric', '#efe6d4')) }), maru: F('scush', { w: 0.38, h: 0.38, m: 'velvet', rc: '#2f4a42', ...t('布', 'ボタン', BRASS) }), furiru: F('scush', { m: 'floral', rc: '#c26a68', ...t('布', 'フリル', M('fabric', '#f6efe6')) }), heart: F('scush', { w: 0.4, h: 0.36, m: 'boucle', rc: '#dfa9a6', ...t('布', 'ふち', M('fabric', '#f6efe6')) }), neko: F('scush', { w: 0.4, h: 0.37, m: 'boucle', rc: '#efe9dd', ...t('顔', '耳とほっぺ', M('fabric', '#dba6a0')) }) };
  FORMS.scush2 = { natural: CATALOG.scush2, chic: F('scush2', { m: 'velvet', rc: '#2f4a42', ...t('うしろ', '手前', M('velvet', '#a5673a')) }), kawaii: F('scush2', { m: 'floral', rc: '#c26a68', ...t('うしろ', '手前', M('boucle', '#dfa9a6')) }), neko: F('scush2', { m: 'gingham', rc: '#4f7090', ...t('うしろ', '手前', M('boucle', '#efe9dd')) }) };
}
