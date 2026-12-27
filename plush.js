// ぬいぐるみ。「ぬいぐるみ」と「ふわふわぬいぐるみ」で、選べる種類がちがう。くまの形は furniture.js と detail.js にある
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- かんたんな形 ----------
function penguin1(k) {
  const o = '#f0a03c', w = '#fbf7ee';
  k.ball(0.115, 0, 0.136, 0, k.c, 1, 1.18, 0.95); k.ball(0.078, 0, 0.128, 0.059, w, 1, 1.22, 0.74); k.ball(0.092, 0, 0.3, 0.004); k.ball(0.03, 0, 0.05, -0.1, k.c, 1, 0.8, 1);
  k.ball(0.021, 0, 0.283, 0.097, o, 1.25, 0.62, 1.1);
  for (const s of [-1, 1]) {
    k.ball(0.046, s * 0.031, 0.295, 0.052, w, 1, 1.1, 1); k.ball(0.0105, s * 0.041, 0.309, 0.092, DARK); k.ball(0.012, s * 0.06, 0.279, 0.077, '#f3aeb0', 1.1, 0.75, 0.5);
    k.ball(0.05, s * 0.122, 0.168, 0.006, k.c, 0.32, 1.5, 0.8).rotation.z = s * 0.42; k.ball(0.037, s * 0.05, 0.021, 0.083, o, 1, 0.56, 1.3).rotation.y = s * 0.25;
  }
}
function elephant1(k) {
  const l = shade(k.c, 0.12), pink = '#f0b3b4';
  k.ball(0.105, 0, 0.11, 0, k.c, 1, 1.05, 0.92); k.ball(0.07, 0, 0.11, 0.046, l, 1, 1.05, 0.8); k.ball(0.094, 0, 0.28, 0.008, k.c, 1, 0.98, 1); k.ball(0.016, 0, 0.08, -0.105);
  k.ball(0.034, 0, 0.262, 0.088); k.tube([[0, 0.262, 0.094], [0, 0.232, 0.122], [0, 0.204, 0.137], [0, 0.19, 0.157], [0, 0.202, 0.176]], 0.0205, k.c); k.ball(0.0215, 0, 0.203, 0.177);
  for (const s of [-1, 1]) {
    const e = k.ball(0.072, s * 0.122, 0.296, -0.012, k.c, 0.92, 1.12, 0.24), i = k.ball(0.053, s * 0.122, 0.294, 0.001, pink, 0.92, 1.12, 0.24); e.rotation.y = i.rotation.y = -s * 0.32;
    k.ball(0.04, s * 0.1, 0.155, 0.04, k.c, 0.8, 1.3, 0.8); k.ball(0.048, s * 0.074, 0.047, 0.098, k.c, 0.95, 0.95, 1.2); k.ball(0.03, s * 0.0745, 0.047, 0.15, pink, 1, 1, 0.3); k.ball(0.0105, s * 0.046, 0.3, 0.09, DARK);
  }
}

// ---------- 毛のある形 ----------
const DINO = {
  body: [[0, 0.122, -0.028], [0.1, 0.118, 0.092], [0.06, 0, 0], 9450, 0.0092, [0, -1, 0.1], 0.22], head: [[0, 0.294, -0.022], [0.08, 0.073, 0.078], [0, 0, 0], 8100, 0.0082, [0, -0.5, -0.8], 0.04], snout: [[0, 0.271, 0.05], [0.063, 0.045, 0.058], [0.08, 0, 0], 5670, 0.0066, [0, -0.2, -1], 0.06],
  tail1: [[0.012, 0.056, -0.108], [0.062, 0.053, 0.06], [0, 0, 0], 3510, 0.0092, [0.3, 0, -1], 0.1], tail2: [[0.055, 0.041, -0.133], [0.056, 0.037, 0.036], [0, 0.25, 0], 2700, 0.0092, [1, 0, -0.2], 0], tail3: [[0.103, 0.031, -0.125], [0.041, 0.025, 0.024], [0, -0.45, 0], 1755, 0.0092, [1, 0, 0.3], 0],
  ...Object.fromEntries([-1, 1].flatMap(s => [
    ['arm' + s, [[s * 0.092, 0.178, 0.04], [0.021, 0.044, 0.021], [-1.05, 0, s * 0.4], 2025, 0.0082, [0, -0.6, 1], -0.1]],
    ['leg' + s, [[s * 0.08, 0.053, 0.04], [0.047, 0.05, 0.075], [0, s * 0.3, 0], 3780, 0.0092, [0, -0.3, 1], 0]],
    ['foot' + s, [[s * 0.1, 0.034, 0.1], [0.042, 0.032, 0.046], [0, s * 0.3, 0], 2565, 0.0082, [0, 0, 1], 0]]])),
};
const BUNNY = {
  body: BEAR.body, head: [[0, 0.291, -0.031], [0.084, 0.08, 0.08], [0, 0, 0], 8200, 0.0095, [0, -0.7, -0.6], 0.06], tail: [[0, 0.075, -0.137], [0.036, 0.036, 0.03], [0, 0, 0], 2600, 0.0125, [0, 0.3, -1], 0],
  ...Object.fromEntries([-1, 1].flatMap(s => [['ear' + s, [[s * 0.043, 0.425, -0.046], [0.0245, 0.08, 0.0125], [-0.12, s * 0.12, -s * (s > 0 ? 0.14 : 0.24)], 3000, 0.0072, [0, 1, -0.1], 0.08]], ...['arm', 'leg', 'foot'].map(n => [n + s, BEAR[n + s]])])),
};
const CHEEKS = { ...Object.fromEntries([-1, 1].map(s => ['c' + s, [[s * 0.0175, 0.268, 0.037], [0.027, 0.022, 0.026], [0, s * 0.2, 0], 1100, 0.005, [s * 0.3, -0.6, -0.6], 0]])), chin: [[0, 0.253, 0.03], [0.019, 0.014, 0.019], [0, 0, 0], 500, 0.005, [0, -0.7, -0.5], 0] };
const plushEye = (k, part, d, r = 0.0098) => { const [q, n] = bearAt(part, V(...d).normalize()); k.ball(r * 1.18, ...q.clone().addScaledVector(n, -0.0015).toArray(), M('gloss', '#4a2a18'), 1, 1, 0.9); k.ball(r, ...q.addScaledVector(n, 0.0022).toArray(), M('gloss', '#150d0a')); return q.toArray(); };
const pile = (k, key, parts, bare, col, furry) => { k.add(bearSkin(key, parts), paint(col), 0, 0, 0); if (furry) k.add(bearFur(key, parts, bare), furPaint(col), 0, 0, 0).castShadow = false; };
const isFur = c => typeof c === 'string' || c.m === 'boucle';
const stitch = (k, pts, r = 0.001) => k.tube(pts.map(p => p.map(v => +v.toFixed(5))), r, M('matte', '#2b1c16'));

function bunny2(k) {
  const light = shade(k.c, 0.1), furry = isFur(k.c), pink = M('velvet', '#dfa3a0'), look = s => [s * 0.47, 0.2, 0.86], bare = [];
  for (const s of [-1, 1]) {
    const [q] = bearAt(BUNNY.head, V(...look(s)).normalize()); bare.push([q.x, q.y, q.z, 0.015], [s * 0.106, 0.057, 0.139, 0.031]); const [c, r, e] = BUNNY['ear' + s], E = new THREE.Euler(...e), up = V(0, 1, 0).applyEuler(E), out = V(0, 0, 1).applyEuler(E), o = V(...c);
    for (let i = -3; i < 4; i++) { const p = o.clone().addScaledVector(up, i * 0.0165).addScaledVector(out, r[2]); bare.push([p.x, p.y, p.z, 0.0135]); }
    const m = k.ball(0.02, ...o.clone().addScaledVector(out, 0.0072).toArray(), pink, 0.82, 3.1, 0.36); m.rotation.copy(E);
    const f = k.ball(0.03, s * 0.1055, 0.0585, 0.134, pink, 0.98, 1.3, 0.24); f.rotation.set(-0.12, s * 0.3, 0); plushEye(k, BUNNY.head, look(s), 0.0114);
  }
  pile(k, 'bunny', BUNNY, bare, k.c, furry); pile(k, 'cheeks', CHEEKS, [[0, 0.282, 0.062, 0.011]], light, furry);
  k.ball(0.0092, 0, 0.2835, 0.0575, pink, 1.2, 0.85, 0.8); stitch(k, [[0, 0.277, 0.0635], [0, 0.27, 0.0625], [0, 0.263, 0.0585]]); for (const s of [-1, 1]) stitch(k, [[0, 0.263, 0.0585], [s * 0.007, 0.2572, 0.061], [s * 0.0145, 0.258, 0.0632], [s * 0.0205, 0.2625, 0.0635]]);
  plushBow(k);
}
const finShape = () => sheet('dinoplate', (u, v) => { const a = -u * 6.28319, r = Math.pow(1 - Math.pow(v, 1.7), 0.75); return [Math.sin(a) * r * 0.2, v, Math.cos(a) * r * 0.62]; }, 20, 14, 0.1, 0.05);
function dino2(k) {
  const furry = isFur(k.c), belly = furry ? M('velvet', '#e6dcb8') : shade(k.c, 0.2), cream = M('velvet', '#efe4cc'), look = s => [s * 0.72, 0.36, 0.6], bare = [[0, 0.115, 0.055, 0.058], [0, 0.085, 0.055, 0.05], [0, 0.155, 0.05, 0.05]];
  const mouth = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 2.5, [q, n] = bearAt(DINO.snout, V(Math.sin(a), -0.2 + Math.abs(a) * 0.14, Math.cos(a)).normalize()); bare.push([q.x, q.y, q.z, 0.0055]); return q.addScaledVector(n, 0.0004).toArray(); }); stitch(k, mouth, 0.0012);
  for (const s of [-1, 1]) {
    const [q] = bearAt(DINO.head, V(...look(s)).normalize()); bare.push([q.x, q.y, q.z, 0.0125]); plushEye(k, DINO.head, look(s), 0.0102);
    const [p, n] = bearAt(DINO.snout, V(s * 0.3, 0.42, 0.85).normalize()); bare.push([p.x, p.y, p.z, 0.0055]); k.ball(0.0042, ...p.addScaledVector(n, 0.0005).toArray(), M('matte', '#3b2a20'), 1, 0.8, 0.7);
    for (const o of [-1, 0, 1]) { const a = s * 0.3 + o * 0.42, [c] = DINO['foot' + s]; k.ball(0.0095, c[0] + Math.sin(a) * 0.043, 0.017, c[2] + Math.cos(a) * 0.044, cream, 0.9, 1, 1.2).rotation.y = a; }
  }
  // おなか。横のぬい目
  k.ball(0.078, 0, 0.116, 0.002, belly, 0.92, 1.2, 0.86); for (const y of [0.072, 0.1, 0.128, 0.156]) { const w = 0.0718 * Math.sqrt(1 - ((y - 0.116) / 0.0936) ** 2) * 0.72; stitch(k, Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * w; return [x, y, 0.002 + 0.0671 * Math.sqrt(Math.max(0, 1 - (x / 0.0718) ** 2 - ((y - 0.116) / 0.0936) ** 2)) + 0.0002]; }), 0.0008); }
  pile(k, 'dino', DINO, bare, k.c, furry);
  for (const [part, a, h] of [['head', 0.05, 0.03], ['head', 0.62, 0.035], ['head', 1.2, 0.036], ['body', 1.0, 0.038], ['body', 1.42, 0.042], ['body', 1.84, 0.038], ['tail1', 1.05, 0.03]]) { const [q, n] = bearAt(DINO[part], V(0, Math.cos(a), -Math.sin(a))), m = k.add(finShape(), bothSides(k.c2), ...q.addScaledVector(n, -0.004).toArray()); m.rotation.x = Math.atan2(n.z, n.y); m.scale.setScalar(h); }
}

// 種類ごとに、名前、大きさ、初めの色を変える。ふわふわの2つ目の部分は、くまとうさぎがリボン、恐竜は背びれ
function plushKinds(t, kinds) { // kinds = { 種類: [名前, 形, 変わるところ] }。はじめの種類が、選ぶ前の形になる
  const def = CATALOG[t], bear = def.build; def.name = t === 'bear' ? 'ぬいぐるみ' : 'ふわふわぬいぐるみ'; def.plush = true; if (t === 'dbear') def.label = 'ふわふわ<br>ぬいぐるみ';
  def.forms = Object.fromEntries(Object.entries(kinds).map(([p, [n]]) => [p, [n]])); def.build = k => (kinds[k.pose]?.[1] || bear)(k);
  FORMS[t] = Object.fromEntries(Object.entries(kinds).map(([p, [, , o]]) => [p, { ...def, ...(def.taste && o && { pal: [o.rc, ...def.pal] }), ...o }]));
}
plushKinds('bear', { bear: ['くま'], penguin: ['ペンギン', penguin1, { h: 0.4, rc: '#4b5d73', pal: ['#4c6f95', '#8fb3cc', '#e79bb0', '#5fa777', '#5b5a78'] }], elephant: ['ぞう', elephant1, { h: 0.38, w: 0.36, d: 0.34, rc: '#93a3b1', pal: ['#a3bace', '#e79bb0', '#b9a7d6', '#f4efe6', '#f2b33d'] }] });
plushKinds('dbear', { bear: ['くま'], bunny: ['うさぎ', bunny2, { h: 0.51, d: 0.32, rc: '#e8ddca', two: ['毛', 'リボン', M('velvet', '#7f9bb5'), FABRIC] }], dino: ['恐竜', dino2, { h: 0.41, d: 0.32, rc: '#8fa678', two: ['毛', '背びれ', M('velvet', '#cf8246'), FABRIC] }], sheep: ['羊', k => lamb(k), { h: 0.4, d: 0.32, rc: '#f3ebdc', two: ['毛', 'リボン', M('velvet', '#b5443c'), FABRIC] }] });
