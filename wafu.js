// 和の衝立。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を { } で囲む(function と書くと外へもれるので、すべて const で書く)
{
const TAU = 6.28319, mix = (a, b, t) => a + (b - a) * t, ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, r4 = p => p.map(v => +v.toFixed(4));
// 自分で用意した絵や、透ける色の材質
const skinned = (key, make) => cached(matCache, 'wafu' + key + REAL, () => { const m = new THREE.MeshPhysicalMaterial({ roughness: 0.6, ...make(), ...(REAL ? {} : { roughness: 0.85, clearcoat: 0 }) }); m.userData = { env: 1 }; if (REAL) { m.envMapIntensity = envPower; realMats.push(m); } return m; });
const pictured = (key, w, h, draw, o = {}) => skinned(key, () => { const t = canvasTexture(w, h, draw); t.wrapT = THREE.ClampToEdgeWrapping; return { map: t, ...o }; });
const crom = (P, t) => { const n = P.length - 1, q = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(q), f = q - i, A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(n, i + 2)]; return B.map((b, j) => 0.5 * (2 * b + (C[j] - A[j]) * f + (2 * A[j] - 5 * b + 4 * C[j] - D[j]) * f * f + (3 * b - A[j] - 3 * C[j] + D[j]) * f * f * f)); };
// たくさんの細い棒を、1つの形にまとめる。[x0, y0, x1, y1, 太さ, 奥行き]
const bars = (key, make) => cached(geoCache, 'wafubars' + key, () => {
  const P = [], N = [], U = []; for (const [x0, y0, x1, y1, t, d] of make()) { const l = Math.hypot(x1 - x0, y1 - y0); if (l < 1e-4) continue; const g = new THREE.BoxGeometry(l, t, d).toNonIndexed(); g.rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < 36; i++) U.push(g.attributes.uv.getX(i) * l, g.attributes.uv.getY(i) * t + x0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
});
// ---------- 衝立 ----------
const TSUI = { w: 1.2, h: 1.2, x: 0.53, y0: 0.2, y1: 1.12 }; // x: 内がわの左右、y0〜y1: 内がわの上下
const asanoha = () => { // 麻の葉の組子。三角のます目に、まん中から3本ずつ葉を入れる
  const s = 0.1767, h = s * 0.866, { x: X, y0, y1 } = TSUI, H = y1 - y0, out = [], cut = (a, b, t, d) => { let lo = 0, hi = 1; const D = [b[0] - a[0], b[1] - a[1]]; for (const [p, q] of [[-D[0], a[0] + X], [D[0], X - a[0]], [-D[1], a[1]], [D[1], H - a[1]]]) { if (Math.abs(p) < 1e-9) { if (q < 0) return; } else if (p < 0) lo = Math.max(lo, q / p); else hi = Math.min(hi, q / p); } if (hi - lo > 1e-3) out.push([a[0] + D[0] * lo, a[1] + D[1] * lo + y0, a[0] + D[0] * hi, a[1] + D[1] * hi + y0, t, d]); };
  for (let j = -1; j < 8; j++) for (let i = -5; i < 5; i++) { const o = mod(j, 2) / 2, P = (a, b) => [(i + a + o) * s, (j + b) * h], A = P(0, 0), B = P(1, 0), C = P(0.5, 1), E = P(1.5, 1); cut(A, B, 0.0085, 0.018); cut(A, C, 0.0085, 0.018); cut(B, C, 0.0085, 0.018); for (const T of [[A, B, C], [B, C, E]]) { const g = [0, 1].map(n => (T[0][n] + T[1][n] + T[2][n]) / 3); for (const v of T) cut(v, g, 0.0045, 0.013); } }
  return out;
};
const pineArt = c => pictured('pine' + c, 1280, 1110, (x, w, h) => {
  x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) { x.fillStyle = `rgba(${rnd(i * 9 + j) > 0.5 ? '255,240,190' : '110,72,16'},${0.05 + rnd(i * 5 + j * 3) * 0.08})`; x.fillRect(i * w / 9, j * h / 8, w / 9 + 1, h / 8 + 1); x.strokeStyle = 'rgba(120,84,24,.2)'; x.lineWidth = 1.5; x.strokeRect(i * w / 9, j * h / 8, w / 9, h / 8); }
  const line = (P, W, col) => { x.strokeStyle = col; x.lineCap = x.lineJoin = 'round'; for (let i = 0; i < 90; i++) { const a = crom(P, i / 90), b = crom(P, (i + 1) / 90); x.lineWidth = W * mix(1, 0.32, i / 90) * (1 + 0.14 * Math.sin(i * 0.9)); x.beginPath(); x.moveTo(a[0] * w, a[1] * h); x.lineTo(b[0] * w, b[1] * h); x.stroke(); } };
  const T = [[0.02, 1.03], [0.13, 0.82], [0.1, 0.62], [0.24, 0.46], [0.42, 0.42], [0.5, 0.27], [0.68, 0.2]], limbs = [T, [[0.12, 0.72], [0.28, 0.72], [0.4, 0.64], [0.58, 0.66], [0.74, 0.58]], [[0.2, 0.49], [0.16, 0.32], [0.24, 0.2], [0.32, 0.12]], [[0.44, 0.41], [0.6, 0.45], [0.8, 0.38], [0.93, 0.4]]];
  limbs.forEach((P, i) => line(P, i ? 26 : 74, '#3d2b20')); limbs.forEach((P, i) => line(P.map(([a, b]) => [a - 0.006, b - 0.006]), i ? 9 : 30, 'rgba(142,104,70,.65)'));
  const cloud = (a, b, r, s) => { for (const [dx, dy, q] of [[-0.75, 0.1, 0.62], [0.75, 0.12, 0.6], [0, -0.12, 0.85], [-0.36, 0.05, 0.75], [0.4, 0.04, 0.72]]) { const X = a * w + dx * r, Y = b * h + dy * r, R = r * q; x.fillStyle = '#24452f'; x.beginPath(); x.ellipse(X, Y, R, R * 0.56, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(122,160,96,.75)'; x.lineWidth = 2.4; for (let i = 0; i < 25; i++) { const t = Math.PI * (1 + i / 24); x.beginPath(); x.moveTo(X, Y + R * 0.3); x.lineTo(X + Math.cos(t) * R * 0.93, Y + Math.sin(t) * R * 0.5 + 2 * rnd(i + s)); x.stroke(); } } };
  [[0.68, 0.185, 78], [0.5, 0.27, 66], [0.32, 0.12, 74], [0.17, 0.27, 66], [0.76, 0.57, 82], [0.56, 0.655, 72], [0.37, 0.64, 60], [0.94, 0.385, 74], [0.78, 0.375, 62], [0.3, 0.43, 58]].forEach(([a, b, r], i) => cloud(a, b, r, i));
  x.fillStyle = 'rgba(255,248,222,.42)'; for (const [a, b, l] of [[0.62, 0.86, 0.5], [0.78, 0.8, 0.34], [0.5, 0.925, 0.62]]) { x.beginPath(); x.roundRect((a - l / 2) * w, b * h, l * w, h * 0.042, h * 0.021); x.fill(); } // 金の雲
}, { roughness: 0.55 });
const tsuitate = k => {
  const { w, h, x: X, y0, y1 } = TSUI, foot = shade(k.c, -0.03), p = k.pose, H = y1 - y0, my = (y0 + y1) / 2;
  for (const s of [-1, 1]) { k.box(0.05, h - 0.05, 0.038, s * (X + 0.025), 0.05, 0, k.c, 0.004); k.box(0.054, 0.012, 0.042, s * (X + 0.025), h - 0.004, 0, foot, 0.003);
    k.add(cached(geoCache, 'wafuashi', () => { const q = new THREE.Shape(); q.moveTo(-0.19, 0); q.lineTo(-0.1, 0); q.quadraticCurveTo(-0.09, 0.014, -0.06, 0.014); q.lineTo(0.06, 0.014); q.quadraticCurveTo(0.09, 0.014, 0.1, 0); q.lineTo(0.19, 0); q.lineTo(0.19, 0.03); q.quadraticCurveTo(0.12, 0.036, 0.075, 0.075); q.lineTo(-0.075, 0.075); q.quadraticCurveTo(-0.12, 0.036, -0.19, 0.03); q.closePath(); return meterUV(new THREE.ExtrudeGeometry(q, { depth: 0.052, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }).rotateY(Math.PI / 2).translate(-0.026, 0.003, 0)); }), paint(foot), s * (X + 0.025), 0, 0); }
  k.box(X * 2 + 0.002, 0.045, 0.034, 0, y1, 0, k.c, 0.004); k.box(X * 2 + 0.002, 0.045, 0.034, 0, y0 - 0.045, 0, k.c, 0.004); k.box(X * 2 + 0.002, 0.035, 0.028, 0, 0.082, 0, k.c, 0.003); for (let i = -7; i < 8; i++) k.box(0.009, 0.045, 0.014, i * 0.068, 0.114, 0, k.c, 0.001);
  if (p === 'matsu') { k.box(X * 2, H, 0.014, 0, y0, 0, k.c2, 0.001); const m = k.add(plainPlane(X * 2 - 0.024, H - 0.024), pineArt(hexOf(k.c2)), 0, my, 0.0076); m.castShadow = false; for (const s of [-1, 1]) for (const z of [-1, 1]) { k.box(0.012, H, 0.004, s * (X - 0.006), y0, z * 0.008, foot, 0.001); k.box(X * 2, 0.012, 0.004, 0, s > 0 ? y1 - 0.012 : y0, z * 0.008, foot, 0.001); } return; }
  k.add(bars('asanoha', asanoha), paint(k.c2), 0, 0, 0);
};

// ---------- 一覧 ----------
joinCatalog({
  jtsui: { tinted: true, group: 'small', name: '和の衝立', split: true, w: TSUI.w, d: 0.39, h: 1.21, m: 'wood', rc: '#5e3a26', two: ['枠', '組子', HINOKI, WOOD], forms: { kumiko: ['麻の葉'], matsu: ['松の絵'] }, build: tsuitate },
}, 'japan');
{ const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(CATALOG[t].m === 'wood' ? WOOD : FABRIC)] } : {}) });
  FORMS.jtsui = { kumiko: CATALOG.jtsui, matsu: like('jtsui', { rc: '#2c2624', two: ['枠', '金地', M('matte', '#dcb961'), ['#dcb961', '#e9e2cf', '#b9bcbf', '#8f3a30']] }) };
}
}
