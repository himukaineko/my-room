// 下の壁(腰壁)。壁の下のほうだけ、飾り枠・縦の板・別の壁紙にかえる。S.low:種類 S.lowc:色 S.lowh:高さ。何も書いていなければ、今までどおりの壁
const DADO = [['', 'なし'], ['frame', '飾り枠'], ['slat', '縦の板']], DADO_H = 0.9, DADO_MIN = 0.3, DADO_MAX = 1.6;
const REAL_LOW_COLORS = ['#efe9dd', '#d6cbbb', '#c9a09a', '#a9b59f', '#8fa3b0', '#b98a5e', '#6b4a35', '#3a3a3c'];
const TOY_LOW_COLORS = ['#fbf4e8', '#e9d3b4', '#f0b8ac', '#bcd8b8', '#a9c4e0', '#c9b8e0', '#c98f5a', '#5b5a78'];
const lowPapers = real => real ? REAL_WALLS : WALLPAPERS.filter(e => e[0] !== 'panel'), lowKinds = real => [...DADO, ...lowPapers(real)];
const lowFirst = (kind, real) => real ? REAL_WALLS.find(e => e[0] === kind)?.[2] || REAL_LOW_COLORS[0] : TILE_TOY[kind] || TOY_LOW_COLORS[0];
const isRelief = kind => kind === 'frame' || kind === 'slat';

// 平らな面を高さ h で上下に切る。front(z) が真の面だけを切り、ほかはそのまま上に残す。[上, 下] を返す
function cutAt(geo, h, front = () => true) {
  const src = geo.index ? geo.toNonIndexed() : geo, { position: p, normal: n, uv } = src.attributes, out = [[], []];
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let i = 0; i < p.count; i += 3) {
    const tri = [0, 1, 2].map(k => [p.getX(i + k), p.getY(i + k), p.getZ(i + k), n.getX(i + k), n.getY(i + k), n.getZ(i + k), uv.getX(i + k), uv.getY(i + k)]);
    if (!tri.every(v => v[5] > 0.9 && front(v[2]))) { out[0].push(...tri); continue; }
    for (const side of [0, 1]) { const keep = v => side ? v[1] <= h : v[1] >= h, poly = []; tri.forEach((a, k) => { const b = tri[(k + 1) % 3]; if (keep(a)) poly.push(a); if ((a[1] - h) * (b[1] - h) < 0) poly.push(lerp(a, b, (h - a[1]) / (b[1] - a[1]))); }); for (let k = 1; k + 1 < poly.length; k++) out[side].push(poly[0], poly[k], poly[k + 1]); }
  }
  geo.dispose(); if (src !== geo) src.dispose();
  return out.map(list => { const g = new THREE.BufferGeometry(); for (const [name, at, size] of [['position', 0, 3], ['normal', 3, 3], ['uv', 6, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list.flatMap(v => v.slice(at, at + size)), size)); return g; });
}
// 面を足していって、1つの形にまとめる
function facets() {
  const pos = [], nor = [], uv = [], quad = (a, b, c, d) => { // 左まわりの4点
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); if (l < 1e-12) return;
    for (const q of [a, b, c, a, c, d]) { pos.push(...q); nor.push(n[0] / l, n[1] / l, n[2] / l); uv.push(q[0], q[1] + q[2]); } };
  return { quad, done: () => { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g; }, get empty() { return !pos.length; } };
}
// 断面 [高さ, 出っぱり] を、x0 から x1 まで伸ばした細長い木
function molding(f, prof, x0, x1) {
  for (let i = 0; i + 1 < prof.length; i++) { const [y0, z0] = prof[i], [y1, z1] = prof[i + 1]; f.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]); f.quad([x0, y0, 0], [x0, y0, z0], [x0, y1, z1], [x0, y1, 0]); f.quad([x1, y0, z0], [x1, y0, 0], [x1, y1, 0], [x1, y1, z1]); }
}
// 四角い飾り枠。断面 [内側への距離, 出っぱり] を、かどを合わせて一周させる
const FRAME_CUT = [[0, 0], [0.002, 0.006], [0.007, 0.0105], [0.013, 0.0125], [0.019, 0.0105], [0.023, 0.006], [0.027, 0.0055], [0.03, 0.008], [0.034, 0.008], [0.038, 0.004], [0.04, 0]];
function framing(f, x0, y0, x1, y1) {
  const at = ([o, z]) => [[x0 + o, y0 + o, z], [x1 - o, y0 + o, z], [x1 - o, y1 - o, z], [x0 + o, y1 - o, z]];
  for (let i = 0; i + 1 < FRAME_CUT.length; i++) { const a = at(FRAME_CUT[i]), b = at(FRAME_CUT[i + 1]); for (let k = 0; k < 4; k++) f.quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]); }
}
// 横 a から b のうち、高さ y0 から y1 に物がない所
function freeSpans(rects, a, b, y0, y1, m = 0) { let list = [[a, b]]; for (const [l, r, d, u] of rects) if (d - m < y1 && u + m > y0) list = list.flatMap(([p, q]) => r + m <= p || l - m >= q ? [[p, q]] : [[p, l - m], [r + m, q]].filter(s => s[1] - s[0] > 0.004)); return list; }
// たて長の区切りごとに、物がない高さの範囲
function freeCells(rects, a, b, y0, y1, m = 0) {
  const xs = [a, b, ...rects.flatMap(r => [r[0] - m, r[1] + m])].filter(x => x >= a && x <= b).sort((p, q) => p - q), out = [];
  for (let i = 0; i + 1 < xs.length; i++) { const l = xs[i], r = xs[i + 1]; if (r - l < 0.002) continue; const mid = (l + r) / 2; let ys = [[y0, y1]]; for (const q of rects) if (q[0] - m < mid && q[1] + m > mid) ys = ys.flatMap(([p, s]) => q[3] + m <= p || q[2] - m >= s ? [[p, s]] : [[p, q[2] - m], [q[3] + m, s]].filter(v => v[1] - v[0] > 0.01));
    const last = out.at(-1); if (last && Math.abs(last.x[1] - l) < 0.003 && JSON.stringify(last.ys) === JSON.stringify(ys)) last.x[1] = r; else out.push({ x: [l, r], ys }); }
  return out;
}
// 下の壁を1面ぶん作る。face:平らな面(高さで切った下半分) g:壁 len:壁の長さ rects:よける物の四角 cache:壁紙の絵の置き場
function makeDado(g, len, face, own, { kind, h, c, c2, rects, cache, span }) { // span: 壁の一部だけに作るとき(yuka.js)
  const [a, b] = span || [-len / 2, len / 2], relief = isRelief(kind);
  const flat = col => REAL ? surface('matte', col) : new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }), tone = l => '#' + new THREE.Color(c).offsetHSL(0, 0, l).getHexString();
  const paperOf = () => { const cc = duo(kind, c, c2); if (REAL) return surface(kind, cc); const key = 'low' + kind + cc; if (cache.lowKey !== key) { cache.low?.dispose(); cache.lowKey = key; cache.low = wallTexture(kind, cc); } return new THREE.MeshStandardMaterial({ map: cache.low, roughness: 0.95 }); };
  const base = own(face, relief ? flat(c) : paperOf()); base.receiveShadow = true; g.add(base);
  const add = (f, mat) => { if (f.empty) return; const m = own(f.done(), mat); m.castShadow = REAL; m.receiveShadow = true; g.add(m); };
  const foot = 0.11, trim = facets(), body = facets();
  for (const [l, r] of freeSpans(rects, a, b, h - 0.05, h + 0.012)) molding(trim, [[h - 0.05, 0], [h - 0.046, 0.009], [h - 0.036, 0.012], [h - 0.026, 0.009], [h - 0.02, 0.013], [h - 0.013, 0.022], [h - 0.003, 0.0255], [h + 0.005, 0.0255], [h + 0.009, 0.022], [h + 0.0095, 0]], l, r);
  for (const [l, r] of freeSpans(rects, a, b, 0, foot)) molding(trim, [[0, 0.016], [foot - 0.022, 0.016], [foot - 0.014, 0.0125], [foot - 0.008, 0.007], [foot, 0.0055], [foot + 0.0005, 0]], l, r);
  if (kind === 'slat') {
    const N = Math.max(1, Math.round((b - a) / 0.105)), w = (b - a) / N, top = 0.0085, v = 0.0055;
    for (const { x, ys } of freeCells(rects, a, b, foot - 0.004, h - 0.045)) for (const [y0, y1] of ys) for (let i = 0; i < N; i++) { const p = a + i * w, q = p + w, l = Math.max(p, x[0]), r = Math.min(q, x[1]); if (r - l < 0.002) continue;
      const z = X => Math.min(top, 0.0012 + Math.min(X - p, q - X) / v * (top - 0.0012)), cut = [l, ...[p + v, q - v].filter(X => X > l && X < r), r]; for (let k = 0; k + 1 < cut.length; k++) body.quad([cut[k], y0, z(cut[k])], [cut[k + 1], y0, z(cut[k + 1])], [cut[k + 1], y1, z(cut[k + 1])], [cut[k], y1, z(cut[k])]); }
  }
  if (kind === 'frame') for (const { x: [l, r], ys } of freeCells(rects, a, b, foot + 0.055, h - 0.1, 0.045)) { // 物のない幅ごとに、同じ大きさの枠を等間隔に並べる
    const l1 = l > a + 0.01 ? l : l + 0.075, r1 = r < b - 0.01 ? r : r - 0.075, W = r1 - l1, gap = 0.075; if (W < 0.13) continue; const N = Math.max(1, Math.round((W + gap) / 0.66)), w = (W + gap) / N - gap;
    for (const [y0, y1] of ys) if (y1 - y0 > 0.13) for (let i = 0; i < N; i++) framing(body, l1 + i * (w + gap), y0, l1 + i * (w + gap) + w, y1);
  }
  add(trim, flat(relief ? c : kind === 'board' ? tone(-0.1) : REAL ? '#efe9dd' : '#fbf6ee')); add(body, flat(c));
}
