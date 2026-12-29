// グリーティングカード。誰かからもらって、机に置いてある感じ。絵は印刷せず、紙の形と飾りだけで作る。引っこしのお礼(gift.js)で、みんなに渡す
// 種類: hana 花束が飛び出す / ie 紙の家が立ち上がる / ribon リボンとドライフラワー(寝かせて置く)。全体を { } で囲み、関数は const で書く
{
const { skinned } = KOMONO, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, V = (...a) => new THREE.Vector3(...a), css = c => hexOf(c);
// 厚い紙。細かいせんいが見える。座標がそのまま模様の位置になる形(押し出し、花びら)に使うので、10cmで1回くり返す
const paper = c => skinned('cotton' + css(c), () => { const t = canvasTexture(512, 512, (x, w, h) => { x.fillStyle = css(c); x.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const a = rnd(i) * w, b = rnd(i + 0.31) * h, r = rnd(i + 0.6) * TAU, l = 3 + rnd(i + 0.8) * 9; x.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(90,65,45,.06)'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(r) * l, b + Math.sin(r) * l); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); t.anisotropy = 8; return { map: t, roughness: 0.92 }; });
const foil = () => skinned('cardfoil', () => ({ color: '#c79a55', metalness: 0.75, roughness: 0.32 }));
const satin = c => skinned('cardsatin' + css(c), () => ({ color: css(c), roughness: 0.42, sheen: 0.6, sheenRoughness: 0.4 }));
const once = (key, f) => cached(geoCache, 'card3' + key, f);

// 点の集まりから形を作る。薄い紙は裏も同じ明るさにするため、両方向の三角形を同じ向きの光で作る
const mesh = tris => { const p = [], n = [], u = []; for (const [a, b, c, na, nb, nc] of tris) for (const o of [[a, b, c, na, nb, nc], [a, c, b, na, nc, nb]]) for (let i = 0; i < 3; i++) { p.push(o[i].x, o[i].y, o[i].z); n.push(o[i + 3].x, o[i + 3].y, o[i + 3].z); u.push(o[i].x, o[i].y + o[i].z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; };
const patch = (out, f, nu, nv, up) => { const P = [], N = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const at = (i, j) => P[clamp(j, 0, nv) * (nu + 1) + clamp(i, 0, nu)]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = at(i + 1, j).clone().sub(at(i - 1, j)).cross(at(i, j + 1).clone().sub(at(i, j - 1))); if (q.lengthSq() < 1e-16) q.copy(up); q.normalize(); if (q.dot(up) < 0) q.negate(); N.push(q); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; out.push([P[a], P[b], P[d], N[a], N[b], N[d]], [P[a], P[d], P[c], N[a], N[d], N[c]]); } };
// 花。rings は [枚数, 長さ, 幅, 根もとの角度, 先の角度, ずらし]。角度は 0 が横に開き、1 が上向き
const bloom = (key, rings, TIP = 0.74, seed = 0) => once('bloom' + key, () => { const out = []; rings.forEach(([n, L, W, e0, e1, off], k) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * TAU + (rnd(seed + i + k * 9) - 0.5) * 0.2, ca = Math.cos(a), sa = Math.sin(a), len = L * (0.93 + rnd(seed + i * 3 + k) * 0.14), pts = [[0, 0]]; for (let s = 1; s <= 8; s++) { const e = (e0 + (e1 - e0) * (s / 8)) * Math.PI / 2, q = pts[s - 1]; pts.push([q[0] + Math.cos(e) * len / 8, q[1] + Math.sin(e) * len / 8]); } patch(out, (u, v) => { const s = u * 2 - 1, i = Math.min(7, Math.floor(v * 8)), f = v * 8 - i, r = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, w = W / 2 * Math.pow(Math.sin(Math.PI * (0.06 + v * TIP)), 0.62) * s, back = L * (0.2 * s * s * s * s + 0.06 * s * s) * v * v, cup = W * 0.16 * s * s - W * 0.05 * (1 - Math.abs(s)) * v; return V(ca * (r - back - cup * e0 * 0.6) - sa * w, y + cup + k * 0.0008, sa * (r - back - cup * e0 * 0.6) + ca * w); }, 6, 8, V(0, 1, 0)); } }); return mesh(out); });
const ROSE = [[6, 0.021, 0.021, 0.42, -0.12, 0], [5, 0.0175, 0.018, 0.62, 0.15, 0.5], [5, 0.0142, 0.0145, 0.78, 0.5, 0.2], [4, 0.0118, 0.0112, 0.86, 0.8, 0.6], [3, 0.0098, 0.0078, 0.9, 0.98, 0]];
const DAISY = [[11, 0.017, 0.0072, 0.28, -0.05, 0], [11, 0.0145, 0.0062, 0.45, 0.1, 0.5]], ANEM = [[7, 0.0185, 0.0165, 0.5, 0.08, 0], [6, 0.0155, 0.0145, 0.7, 0.3, 0.5]];
const beads = (key, list) => once('beads' + key, () => { const ball = new THREE.IcosahedronGeometry(1, 1), p = [], n = [], q = new THREE.Vector3(); const a = ball.attributes.position; for (const [x, y, z, r, ry = r] of list) for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); p.push(x + q.x * r, y + q.y * ry, z + q.z * r); n.push(q.x, q.y, q.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return g; });
const heartOf = (key, n, r, s) => beads('mid' + key, Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / n); return [Math.cos(a) * r * q, 0.0024 + (1 - q * q) * r * 0.35, Math.sin(a) * r * q, s]; }));
// 葉の付いた枝。根もとが原点で、上へのびる
const sprig = (key, L, n, leafL, leafW, bend = 0.15) => once('sprig' + key, () => { const out = [], line = t => V(Math.sin(t * 1.4) * L * bend, t * L, 0); patch(out, (u, v) => line(v).add(V((u - 0.5) * 0.0012, 0, 0)), 1, 8, V(0, 0, 1)); for (let i = 0; i <= n; i++) { const top = i === n, t = top ? 0.98 : 0.24 + 0.72 * i / n, side = top ? 0 : i % 2 ? 1 : -1, a = side * (0.95 - t * 0.35), l = leafL * (1.05 - t * 0.35), o = line(t), dx = Math.sin(a), dy = Math.cos(a); patch(out, (u, v) => { const s = u * 2 - 1, w = leafW / 2 * Math.pow(Math.sin(Math.PI * (0.03 + v * 0.95)), 0.75) * s; return V(o.x + dx * l * v + dy * w, o.y + dy * l * v - dx * w, Math.abs(s) * leafW * 0.16 + Math.sin(v * 2.2) * l * 0.16); }, 4, 6, V(0, 0, 1)); } return mesh(out); });
// 切りぬいた紙。draw(形, 穴を足す)
const cut = (key, draw, T = 0.0008) => once('cut' + key, () => { const s = new THREE.Shape(); draw(s, pts => s.holes.push(new THREE.Path(pts.map(p => new THREE.Vector2(...p))))); return new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 14 }); });
const poly = (s, pts) => pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
const sheet = (w, h, r = 0.002) => s => { s.moveTo(-w / 2 + r, 0); s.lineTo(w / 2 - r, 0); s.quadraticCurveTo(w / 2, 0, w / 2, r); s.lineTo(w / 2, h - r); s.quadraticCurveTo(w / 2, h, w / 2 - r, h); s.lineTo(-w / 2 + r, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h - r); s.lineTo(-w / 2, r); s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); };
const arch = (x, y, w, h) => { const p = [[x - w / 2, y], [x + w / 2, y]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; p.push([x + Math.cos(a) * w / 2, y + h - w / 2 + Math.sin(a) * w / 2]); } return p; };
const pane = (x, y, w, h) => { const out = [], b = 0.0011; for (const i of [0, 1]) for (const j of [0, 1]) { const a = x - w / 2 + i * (w / 2 + b / 2), c = y + j * (h / 2 + b / 2), q = w / 2 - b / 2, r = h / 2 - b / 2; out.push([[a, c], [a + q, c], [a + q, c + r], [a, c + r]]); } return out; };
const frame = (key, w, h, m, t = 0.0007) => cut('frame' + key, (s, hole) => { sheet(w, h, 0.0015)(s); hole([[-w / 2 + t, t], [w / 2 - t, t], [w / 2 - t, h - t], [-w / 2 + t, h - t]]); }, 0.00025);
const flat = (k, geo, m, x, y, z) => { const o = k.add(geo, m, x, y, z); o.rotation.x = -Math.PI / 2; return o; };

// ふたの開いた封筒。内側に色の紙。ふたの外側に、封ろうが残る
const EW = 0.166, EH = 0.112;
const envelope = (k, c, lining) => {
  const p = paper(c); flat(k, cut('env', sheet(EW, EH), 0.0012), p, 0, 0, EH / 2);
  const pocket = cut('envp', s => { poly(s, [[-EW / 2 + 0.001, 0.0005], [EW / 2 - 0.001, 0.0005], [EW / 2 - 0.001, EH - 0.002], [0.012, EH * 0.52]]); s.quadraticCurveTo(0, EH * 0.45, -0.012, EH * 0.52); s.lineTo(-EW / 2 + 0.001, EH - 0.002); }, 0.0008); 
  flat(k, cut('envl', s => poly(s, [[-EW / 2 + 0.003, EH * 0.4], [EW / 2 - 0.003, EH * 0.4], [EW / 2 - 0.003, EH - 0.001], [-EW / 2 + 0.003, EH - 0.001]]), 0.0003), paper(lining), 0, 0.0012, EH / 2); flat(k, pocket, p, 0, 0.0016, EH / 2);
  const flap = (key, m, T) => cut('flap' + key, s => { s.moveTo(-EW / 2 + m, 0); s.lineTo(EW / 2 - m, 0); s.lineTo(0.012, 0.066 - m); s.quadraticCurveTo(0, 0.073 - m, -0.012, 0.066 - m); }, T), f = k.sub(0, 0.0012, -EH / 2, 0, 0); f.g.rotation.x = 0.1; flat(f, flap('a', 0.001, 0.0008), p, 0, 0, 0); flat(f, flap('b', 0.007, 0.0003), paper(lining), 0, 0.0008, 0);
  const q = f.sub(0, -0.0001, -0.0645); q.g.rotation.x = Math.PI; q.add( // 封ろうは、ふたの外側(開くと下になる面)に付いていて、先からはみ出す
    once('seal', () => new THREE.LatheGeometry([[0.0001, 0], [0.0101, 0], [0.0098, 0.0012], [0.0088, 0.0027], [0.0071, 0.0029], [0.0062, 0.0021], [0.0001, 0.0021]].map(p => new THREE.Vector2(...p)), 40)), bothSides(M('gloss', '#8f3a36')), 0, 0, 0);
};
// 開いたカード。折り目が原点。手前に床の紙、奥に立つ紙。立つ紙の中身は back に入れる
const CW = 0.158, BASE = 0.098, LEAN = 0.2;
const opened = (k, c, h) => { const p = paper(c); const f = flat(k, cut('base', sheet(CW, BASE), 0.0011), p, 0, 0, BASE); flat(k, frame('base', CW - 0.012, BASE - 0.01), foil(), 0, 0.0012, BASE - 0.005); const b = k.sub(0, 0.0004, 0, 0, 0); b.g.rotation.x = -LEAN; b.add(cut('back' + h, sheet(CW, h), 0.0011), p, 0, 0, -0.0011); b.add(frame('back' + h, CW - 0.012, h - 0.012), foil(), 0, 0.006, 0.0001); return b; };
const flower = (k, x, y, z, rx, rz, s, kind, col, mid) => { const g = k.sub(x, y, z, 0, 0); g.g.rotation.set(rx, 0, rz); g.g.scale.setScalar(s); g.add(bloom(...(kind === 'rose' ? ['rose', ROSE] : kind === 'daisy' ? ['daisy', DAISY, 0.82] : ['anem', ANEM])), paper(col), 0, 0, 0); if (kind !== 'rose') g.add(heartOf(kind, 26, kind === 'daisy' ? 0.0042 : 0.0036, 0.0009), paint(M('matte', mid)), 0, 0, 0); };
const green = (k, key, x, y, z, rz, rx, s, col) => { const g = k.sub(x, y, z, 0, 0); g.g.rotation.set(rx, 0, rz); g.g.scale.setScalar(s); g.add(sprig(...(key === 'yu' ? ['yu', 0.085, 9, 0.02, 0.0155, 0.12] : ['ol', 0.09, 12, 0.021, 0.0068, 0.18])), paper(col), 0, 0, 0); };

const hana = k => {
  opened(k, k.c, 0.118);
  const o = 0.03, y = 0.004; // 葉は後ろから扇のように開く
  for (const [key, x, rz, rx, s, c] of [['ol', -0.012, 0.95, 0.05, 1.05, '#8b9a7c'], ['yu', -0.01, 0.62, -0.02, 1.2, '#a3b09a'], ['ol', -0.004, 0.27, -0.06, 1.38, '#8b9a7c'], ['yu', 0.004, -0.08, -0.08, 1.4, '#a3b09a'], ['ol', 0.006, -0.42, -0.03, 1.3, '#94a284'], ['yu', 0.012, -0.76, 0.02, 1.14, '#a3b09a'], ['ol', 0.012, -1.08, 0.08, 1, '#8b9a7c'], ['yu', -0.018, 1.2, 0.5, 0.72, '#b3bda8'], ['yu', 0.018, -1.22, 0.5, 0.72, '#b3bda8']]) green(k, key, x, y, o - 0.012, rz, rx, s, c);
  const d = css(k.c2), ivory = '#f6eee0', pale = '#ecd3c6';
  for (const [x, yy, z, rx, rz, s, kind, c, m] of [[-0.021, 0.05, 0.047, 0.95, 0.28, 1.12, 'rose', d], [0.022, 0.044, 0.051, 1.0, -0.25, 1.05, 'rose', pale], [0.002, 0.079, 0.034, 0.8, 0.02, 1.08, 'anem', ivory, '#4b3f3d'], [-0.043, 0.074, 0.03, 0.75, 0.55, 0.86, 'daisy', ivory, '#c99a4b'], [0.042, 0.072, 0.032, 0.78, -0.5, 0.94, 'rose', ivory], [-0.02, 0.102, 0.022, 0.6, 0.3, 0.8, 'rose', pale], [0.025, 0.1, 0.022, 0.62, -0.26, 0.82, 'daisy', '#e6c088', '#8a5b34'], [-0.05, 0.036, 0.045, 1.0, 0.6, 0.8, 'anem', pale, '#4b3f3d'], [0.05, 0.036, 0.047, 1.02, -0.6, 0.78, 'daisy', ivory, '#c99a4b'], [0.001, 0.02, 0.058, 1.2, 0, 0.8, 'daisy', ivory, '#c99a4b']]) flower(k, x, yy, z, rx, rz, s, kind, c, m);
  k.add(beads('kasumi', Array.from({ length: 34 }, (_, i) => { const a = (rnd(i + 3) - 0.5) * 2.5, r = 0.088 + rnd(i + 8) * 0.036; return [Math.sin(a) * r * 0.78, 0.012 + Math.cos(a) * r, 0.018 + rnd(i + 21) * 0.012, 0.0016 + rnd(i) * 0.0009]; })), paint(M('matte', '#fbf6ea')), 0, 0, 0);
};

const ie = k => {
  const b = opened(k, k.c, 0.124), wall = '#faf4e8', dim = '#efe5d3';
  // 後ろの丸い月と、金の星
  b.add(cut('moon', s => s.absarc(0, 0, 0.0235, 0, TAU)), paper('#f3e2bd'), 0.036, 0.09, 0.0002); b.add(beads('star', [[-0.055, 0.1, 0.0004, 0.0011], [-0.034, 0.108, 0.0004, 0.0008], [-0.012, 0.099, 0.0004, 0.001], [0.066, 0.107, 0.0004, 0.0008], [-0.061, 0.076, 0.0004, 0.0008], [0.004, 0.11, 0.0004, 0.0008]]), foil(), 0, 0, 0);
  const tree = (s, x, h, w) => { for (let i = 0; i < 4; i++) { const y = h * (0.16 + i * 0.2), q = w * (1 - i * 0.2) / 2; s.lineTo(x + q, y); s.lineTo(x + q * 0.42, y + h * 0.2); } s.lineTo(x, h); for (let i = 3; i >= 0; i--) { const y = h * (0.16 + i * 0.2), q = w * (1 - i * 0.2) / 2; s.lineTo(x - q * 0.42, y + h * 0.2); s.lineTo(x - q, y); } };
  k.add(cut('mori', s => { s.moveTo(-0.07, 0); s.lineTo(0.07, 0); s.lineTo(0.07, 0.008); for (const [x, h, w] of [[0.055, 0.058, 0.024], [0.032, 0.044, 0.02], [-0.03, 0.05, 0.022], [-0.054, 0.066, 0.027]]) { s.lineTo(x + 0.0014, 0.008); s.lineTo(x + 0.0014, h * 0.16); tree(s, x, h, w); s.lineTo(x - 0.0014, h * 0.16); s.lineTo(x - 0.0014, 0.008); } s.lineTo(-0.07, 0.008); }), paper(dim), 0, 0.001, 0.012);
  // 家。前の面は窓とドアを切りぬき、奥の面のあかりの色が見える
  const W = 0.062, H = 0.046, R = 0.078, D = 0.034, g = k.sub(-0.004, 0.001, 0.022, 0, 0), side = s => poly(s, [[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, R], [-W / 2, H]]);
  g.add(cut('ushiro', side), paper('#efc987'), 0, 0, 0); g.add(cut('mae', (s, hole) => { side(s); for (const p of [...pane(-0.0165, 0.018, 0.014, 0.018), ...pane(0, 0.047, 0.011, 0.013)]) hole(p); hole(arch(0.0135, 0.0006, 0.0155, 0.03)); }), paper(wall), 0, 0, D);
  for (const s of [-1, 1]) { const q = g.sub(s * (W / 2 - 0.0004), 0, D / 2 + 0.0004, 0, Math.PI / 2); q.add(cut('yoko', sheet(D, H, 0.0002)), paper(wall), 0, 0, -0.0004); const len = Math.hypot(W / 2 + 0.006, (R - H) * (W / 2 + 0.006) / (W / 2)), r = g.sub(0, R + 0.0012, D / 2 + 0.0004, 0, 0); r.g.rotation.z = -s * Math.atan2(R - H, W / 2); r.box(len, 0.0009, D + 0.01, s * len / 2, 0, 0, M('matte', css(k.c2)), 0.0001); for (let i = 1; i < 6; i++) r.box(0.0006, 0.0006, D + 0.01, s * len * i / 6, 0.0009, 0, M('matte', css(k.c2)), 0.0001); }
  g.box(0.009, 0.022, 0.009, 0.017, 0.064, D * 0.35, M('matte', wall), 0.0002); g.box(0.011, 0.002, 0.011, 0.017, 0.086, D * 0.35, M('matte', css(k.c2)), 0.0002);
  const door = g.sub(0.0213, 0.0006, D + 0.0008, 0, 1.9); door.add(cut('door', s => poly(s, arch(0, 0, 0.0147, 0.0295))), paper(k.c2), -0.0074, 0, 0); g.add(beads('wreath', Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU; return [Math.cos(a) * 0.0036, Math.sin(a) * 0.0036, 0, 0.001]; })), paint(M('matte', '#8b9a7c')), -0.0165, 0.041, D + 0.0012);
  // 手前の木、さく、小さな花
  for (const [x, z, h, w] of [[-0.053, 0.046, 0.05, 0.026], [0.052, 0.05, 0.042, 0.023]]) for (const a of [0, Math.PI / 2]) k.sub(x, 0.001, z, 0, a).add(cut('ki' + h, s => { s.moveTo(-0.0012, 0); s.lineTo(0.0012, 0); s.lineTo(0.0012, h * 0.16); tree(s, 0, h, w); s.lineTo(-0.0012, h * 0.16); }, 0.0006), paper(x < 0 ? '#a3b09a' : '#b9c2ad'), 0, 0, -0.0003);
  k.add(cut('saku', (s, hole) => { s.moveTo(-0.066, 0); s.lineTo(0.004, 0); for (let i = 9; i >= 0; i--) { const x = -0.066 + i * 0.0074; s.lineTo(x + 0.0034, i === 9 ? 0.011 : 0.0095); s.lineTo(x + 0.0034, 0.0115); s.lineTo(x + 0.0017, 0.0142); s.lineTo(x, 0.0115); s.lineTo(x, 0.0095); } for (let i = 0; i < 9; i++) { const x = -0.066 + i * 0.0074 + 0.0035; hole([[x, 0.0025], [x + 0.0038, 0.0025], [x + 0.0038, 0.0078], [x, 0.0078]]); } }), paper(wall), 0, 0.001, 0.075);
  for (const [x, z, s, kind, c, m] of [[-0.058, 0.079, 0.34, 'rose', '#d9a79b'], [-0.044, 0.081, 0.36, 'daisy', wall, '#c99a4b'], [-0.031, 0.079, 0.3, 'rose', '#ecd3c6'], [0.036, 0.07, 0.36, 'rose', '#d9a79b'], [0.047, 0.076, 0.4, 'daisy', wall, '#c99a4b'], [0.06, 0.068, 0.32, 'rose', '#ecd3c6']]) flower(k, x, 0.004, z, 0.45, 0, s, kind, c, m);
};

// リボン。道のり f(t) と幅で帯を作る
const band = (key, f, wide, dir) => once('band' + key, () => { const out = []; patch(out, (u, v) => f(v).add(dir.clone().multiplyScalar((u - 0.5) * wide(v))), 3, 28, V(0, 0, 1)); return mesh(out); });
const ribon = k => {
  const w = 0.122, h = 0.17, p = paper(k.c), r = satin(k.c2), g = k.sub(0, 0.0014, h / 2, 0, 0); g.g.rotation.x = -Math.PI / 2; // 閉じて、寝かせて置く。表紙が上
  for (const s of [1, -1]) { const q = g.sub(-w / 2, 0, 0, 0, s > 0 ? -0.035 : 0); q.add(cut('omote', sheet(w, h), 0.0012), p, w / 2, 0, s > 0 ? 0.0012 : -0.0012); if (s > 0) front(q.sub(w / 2, 0, 0.0024, 0, 0)); }
  function front(q) {
    q.add(frame('omote', w - 0.014, h - 0.014), foil(), 0, 0.007, 0);
    q.box(w + 0.0008, 0.0125, 0.0005, 0, 0.0555, 0.0003, M('matte', css(k.c2)), 0.0001);
    // 小さな花束。茎はリボンにはさむ
    const b = q.sub(0, 0.04, 0.003, 0, 0); for (const [key, x, rz, s, c, z] of [['yu', -0.002, 0.34, 1.05, '#a3ab93', 0], ['ol', 0.003, -0.36, 1.1, '#8f9a80', 0], ['ol', 0, 0.06, 1.24, '#9ca58b', 0]]) green(b, key, x, 0, z, rz, 0, s, c);
    for (const [i, a, L] of [[0, 0.18, 0.104], [1, -0.17, 0.1], [2, -0.02, 0.092], [3, 0.42, 0.082], [4, -0.44, 0.08]]) { const t = b.sub(0, 0, 0.0025, 0, 0); t.g.rotation.z = a; t.add(once('kuki' + L, () => new THREE.CylinderGeometry(0.0005, 0.0006, L, 5)), paint(M('matte', '#a89a78')), 0, L / 2 - 0.012, 0); t.add(beads('lav' + i, Array.from({ length: 34 }, (_, j) => { const v = j / 34, c = j * 2.4, R = 0.0031 * (1 - v * 0.7); return [Math.cos(c) * R, L - 0.045 + v * 0.036, Math.sin(c) * R * 0.7, 0.00135 - v * 0.0004, 0.0022]; })), paint(M('matte', i % 2 ? '#9a8fae' : '#8b7fa3')), 0, 0, 0); }
    for (const [x, y, s, kind, c, m] of [[-0.008, 0.034, 0.62, 'rose', '#d9b3a2'], [0.0105, 0.029, 0.54, 'rose', '#efe2cd'], [0.002, 0.05, 0.5, 'daisy', '#f4ead6', '#b98a45']]) flower(b, x, y, 0.005, 1.35, x < 0 ? 0.2 : -0.2, s, kind, c, m);
    const n = q.sub(0, 0.0555, 0.0055, 0, 0); for (const s of [-1, 1]) { const l = n.sub(0, 0, 0, 0, 0); l.g.rotation.z = s * 0.2; l.add(band('loop' + s, t => { const a = t * Math.PI; return V(s * 0.027 * Math.pow(Math.sin(a), 0.8), 0.0012 * Math.cos(a), 0.0065 * Math.sin(a) * Math.cos(a) * 1.6 + 0.002); }, t => 0.005 + 0.0095 * Math.sin(t * Math.PI), V(0, 1, 0)), r, 0, 0, 0); n.add(band('tail' + s, t => V(s * (0.002 + 0.018 * Math.pow(t, 0.85)), -0.041 * t, 0.0012 + 0.0032 * Math.sin(t * 6 + s)), t => 0.0055 + 0.0045 * t, V(1, s * 0.35, 0).normalize()), r, 0, 0, 0); }
    n.add(beads('knot', [[0, 0, 0.0025, 0.0046, 0.0052]]), r, 0, 0, 0);
  }
};
const LINING = { hana: '#d9b7a8', ie: '#a9b7b4', ribon: '#b9b39c' }, MAKE = { hana, ie, ribon };
const greeting = k => { const p = MAKE[k.pose] ? k.pose : 'hana', lie = p === 'ribon', e = k.sub(lie ? 0.02 : -0.012, 0, lie ? 0.012 : -0.006, 0, lie ? Math.PI + 0.5 : Math.PI - 0.24); envelope(e, '#e6d8c0', LINING[p]); const c = k.sub(lie ? -0.02 : 0.006, 0.0034, lie ? -0.014 : -0.04, 0, lie ? 0.16 : 0.08); MAKE[p](c); };

joinCatalog({
  lcard: { tinted: true, group: 'small', name: 'グリーティングカード', small: true, w: 0.23, d: 0.24, h: 0.15, m: 'matte', rc: '#f5eee1', two: ['カード', '花', M('matte', '#c98a80'), FABRIC], forms: { hana: ['飛び出す花束'], ie: ['飛び出すおうち'], ribon: ['リボンとドライフラワー'] }, build: greeting },
}, 'basic');
{ const like = o => ({ ...CATALOG.lcard, ...o }); FORMS.lcard = { hana: CATALOG.lcard, ie: like({ rc: '#b9c8c8', two: ['カード', '屋根', M('matte', '#b9765f'), FABRIC] }), ribon: like({ h: 0.03, rc: '#f3ebdc', two: ['カード', 'リボン', M('matte', '#9a5a55'), FABRIC] }) }; }
}
