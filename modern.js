// モダン家具。furniture.js と同じ約束(原点・向き・寸法)で、素材つきの色 { m, c } を使う。
// k.c = 本体、k.c2 = もう一つの部分(two: [本体の名前, 部分の名前, 最初の色, かわいいモードの色])
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lit3 = (x, y, z) => Math.hypot(x, y, z) || 1;

// 同じ場所にある頂点の法線をならして、つぎ目を消す
function smooth(g) {
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, at = new Map(), key = i => `${Math.round(p.getX(i) * 5e3)},${Math.round(p.getY(i) * 5e3)},${Math.round(p.getZ(i) * 5e3)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), s = at.get(k) || at.set(k, [0, 0, 0]).get(k); s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const s = at.get(key(i)), l = lit3(...s); n.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); }
  return g;
}
// ふくらんだ布・革。axis の面に nx × nz のくぼみ(ボタン留め)をつける
function puffGeo(w, h, d, { r = 0.06, nx = 1, nz = 1, dep = 0.02, axis = 'y', soft = 0.006, pow = 0.45, seed = 1 }) {
  return cached(geoCache, ['puff', w, h, d, r, nx, nz, dep, axis, soft, pow, seed].join(), () => {
    const seg = l => Math.min(84, Math.max(4, Math.ceil(l / (Math.min(w, d, h) > 0.3 ? 0.035 : 0.022)))), g = new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d)), p = g.attributes.position;
    r = Math.min(r, w / 2, h / 2, d / 2); const half = [w / 2, h / 2, d / 2], c = [0, 0, 0], q = [0, 0, 0], A = axis === 'y' ? 1 : 2, B = axis === 'y' ? 2 : 1;
    for (let i = 0; i < p.count; i++) {
      c[0] = p.getX(i); c[1] = p.getY(i); c[2] = p.getZ(i); const u = c[0] / w + 0.5, v = c[B] / (2 * half[B]) + 0.5;
      const inn = c.map((v2, k) => clampTo(v2, half[k] - r)); for (let k = 0; k < 3; k++) q[k] = c[k] - inn[k]; const l = lit3(...q); for (let k = 0; k < 3; k++) q[k] /= l;
      const face = Math.max(0, q[A]), lump = Math.pow(Math.abs(Math.sin(Math.PI * nx * u) * Math.sin(Math.PI * nz * v)), pow);
      const wob = (fbm(c[0] * 9 + 40 + seed, c[B] * 9 + 40, 999, 999, 3, 300 + seed) - 0.5) * 2 * soft, out = r + (lump - 1) * dep * face + wob * (0.4 + face);
      p.setXYZ(i, inn[0] + q[0] * out, inn[1] + q[1] * out, inn[2] + q[2] * out);
    }
    return meterUV(smooth(g));
  });
}
const clampTo = (v, m) => Math.min(m, Math.max(-m, v));
// 曲げた板。fn(u,v) が表面の点を返す
function sheet(key, fn, nu, nv, su, sv) {
  return cached(geoCache, 'sheet' + key, () => {
    const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i), q = fn(u, v); p.setXYZ(i, q[0], q[1], q[2]); uv.setXY(i, v * sv, u * su); }
    g.computeVertexNormals(); return g;
  });
}
Object.assign(Kit.prototype, {
  puff(w, h, d, x, y, z, col, o = {}) { return this.add(puffGeo(w, h, d, o), paint(col), x, y + h / 2, z); },
  rod(a, b, r, col) {
    const A = V3(...a), B = V3(...b), l = A.distanceTo(B), m = this.cyl(r, r, +l.toFixed(3), 0, 0, 0, col);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.sub(A).normalize()); return m;
  },
  tube(pts, r, col, closed = false) {
    return this.add(cached(geoCache, 'tube' + pts.join() + r + closed, () => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed, 'catmullrom', 0.4); return new THREE.TubeGeometry(c, pts.length * 9, r, 10, closed); }), paint(col), 0, 0, 0);
  },
  lathe(pts, col, x, y, z, mat) {
    const m = this.add(cached(geoCache, 'lathe' + pts.join(), () => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(pts.length * 7), 48), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.6, uv.getY(i) * 0.4); return g; }), mat || paint(col), x, y, z);
    if (!mat) { m.material = cached(matCache, 'two' + m.material.uuid, () => { const c = m.material.clone(); c.side = THREE.DoubleSide; c.onBeforeCompile = m.material.onBeforeCompile; c.customProgramCacheKey = m.material.customProgramCacheKey; if (REAL) { c.userData = { ...m.material.userData }; realMats.push(c); } return c; }); }
    return m;
  },
  // 明かりの色を選んでいるときの、かさの色(かわいいモード)
  tinted(col) { return this.tint ? '#' + new THREE.Color(hexOf(col)).lerp(new THREE.Color(this.tint), 0.6).getHexString() : col; },
  // 明かりが透けるかさ。柄は残したまま内側から光らせる
  lampshade(mesh, col, e = 1.3) { if (this.lit) { mesh.material = REAL ? realPaint({ ...realOf(col), e, g: this.tint && hotOf(this.tint) }) : glowPaint(this.tinted(shade(col, 0.1))); mesh.castShadow = false; } return mesh; },
  // ろくろ脚
  turned(h, r, x, y, z, col) { return this.lathe([[r * 0.45, 0], [r * 0.62, h * 0.06], [r * 0.5, h * 0.12], [r * 0.95, h * 0.42], [r * 0.7, h * 0.62], [r * 0.5, h * 0.68], [r * 1.05, h * 0.74], [r * 0.7, h * 0.8], [r, h * 0.86], [r, h]], col, x, y, z); },
  // 枠のある扉(前面 z、中心 x、下端 y)
  panel(w, h, x, y, z, col, knob) { this.box(w, h, 0.02, x, y, z, col, 0.004); const t = 0.045; for (const s of [-1, 1]) { this.box(t, h, 0.014, x + s * (w - t) / 2, y, z + 0.013, col, 0.004); this.box(w - t, t, 0.014, x, y + (s > 0 ? h - t : 0), z + 0.013, col, 0.004); } if (knob !== undefined) this.ball(0.014, x + knob * (w / 2 - 0.022), y + h * 0.55, z + 0.034, IRON); },
  disc(r, h, x, y, z, col) { const m = this.cyl(r, r, h, x, y - h / 2, z, col); m.rotation.x = Math.PI / 2; return m; },
  sub(x, y, z, rx = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, 0); this.g.add(g); const k = new Kit(g, this.c, this.lit, this.c2, this.c3); k.tint = this.tint; return k; },
  star(r, y, col) { for (let i = 0; i < 5; i++) { const a = i * 1.2566, x = Math.sin(a) * r, z = Math.cos(a) * r; this.rod([0, y + 0.035, 0], [x, y, z], 0.014, col); } },
  mutedBooks(x0, x1, y, z, maxH, seed) {
    const cols = ['#e4dfd4', '#23262b', '#8b8375', '#b9a98f', '#4d5652', '#7a4b3a', '#d2cdc4'];
    for (let x = x0, i = seed; x < x1 - 0.045; i++) { const w = 0.018 + rnd(i) * 0.028; this.box(w, maxH * (0.66 + rnd(i + 50) * 0.3), 0.15 + rnd(i + 5) * 0.03, x + w / 2, y, z, this.f(M('matte', cols[Math.floor(rnd(i + 99) * 7)]), Math.floor(rnd(i + 99) * 7)), 0.003); x += w + 0.0015; }
  },
});

// ---------- 絵と、窓の外の枝 ----------
const lazy = {};
const picturePaint = (key, w, h, draw, extra) => lazy[key] || (lazy[key] = (() => { const t = canvasTexture(w, h, draw); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, ...extra }); m.userData.env = 0.7; m.envMapIntensity = 0.7 * envPower; realMats.push(m); return m; })());
function branch(x, px, py, a, len, w, i) {
  if (w < 1.7 || len < 5) return; const steps = 5; x.lineCap = 'round';
  for (let s = 0; s < steps; s++) { const b = a + (rnd(i * 3.1 + s) - 0.5) * 0.5, nx = px + Math.cos(b) * len / steps, ny = py + Math.sin(b) * len / steps; x.lineWidth = w * (1 - s * 0.09); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; a = b; if (s > 0 && rnd(i * 7.7 + s) > 0.5) branch(x, px, py, a + (rnd(i + s * 5) > 0.5 ? 1 : -1) * (0.45 + rnd(i * 2 + s) * 0.6), len * 0.68, w * 0.52, i * 2 + s + 1); }
  branch(x, px, py, a + (rnd(i + 2) - 0.5) * 0.7, len * 0.75, w * 0.62, i * 2 + 9);
}
function outdoors(k, w, h) { // 外の景色は、部屋の壁のほうで置く(view.js)
  k.add(cached(geoCache, 'pane' + w + h, () => new THREE.PlaneGeometry(w - 0.06, h - 0.06)), GLASS, 0, 0, -0.03).castShadow = false;
}
const ART = {
  shapes: (x, w, h) => { // 大きな丸と弧だけの、しずかな構成
    x.fillStyle = '#ece8e0'; x.fillRect(0, 0, w, h); const disc = (cx, cy, r, c, a = 0, b = 6.3) => { x.fillStyle = c; x.beginPath(); x.arc(cx * w, cy * h, r * h, a, b); x.fill(); };
    disc(0.3, 0.52, 0.3, '#2a2a2c'); disc(0.72, 0.8, 0.34, '#a9a59e', Math.PI, 0); disc(0.72, 0.8, 0.22, '#ece8e0', Math.PI, 0); disc(0.72, 0.8, 0.12, '#55534f', Math.PI, 0); disc(0.78, 0.26, 0.09, '#77746e');
    x.fillStyle = '#2a2a2c'; x.fillRect(w * 0.12, h * 0.86, w * 0.76, h * 0.012);
  },
  line: (x, w, h) => {
    x.fillStyle = '#efeae0'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9a583'; x.beginPath(); x.arc(w * 0.56, h * 0.36, w * 0.25, 0, 7); x.fill(); x.strokeStyle = '#26241f'; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(w * 0.5, h * 0.9); x.bezierCurveTo(w * 0.42, h * 0.65, w * 0.6, h * 0.5, w * 0.48, h * 0.2); x.stroke();
    for (let i = 0; i < 9; i++) { const y = h * (0.78 - i * 0.065), s = i % 2 ? 1 : -1, cx = w * 0.505 + Math.sin(i) * w * 0.02, l = w * (0.27 - i * 0.016); x.beginPath(); x.moveTo(cx, y); x.quadraticCurveTo(cx + s * l * 0.4, y - h * 0.09, cx + s * l, y - h * 0.045); x.quadraticCurveTo(cx + s * l * 0.5, y + h * 0.01, cx, y); x.stroke(); }
  },
};
function framed(k, w, h, art, mat) {
  k.box(w, h, 0.014, 0, -h / 2, 0.012, k.c, 0.002);
  for (const s of [-1, 1]) { k.box(w, 0.022, 0.035, 0, s * (h / 2 - 0.011) - 0.011, 0.0175, k.c, 0.003); k.box(0.022, h, 0.035, s * (w / 2 - 0.011), -h / 2, 0.0175, k.c, 0.003); }
  k.box(w - 0.04, h - 0.04, 0.006, 0, -h / 2 + 0.02, 0.02, M('matte', '#f3f0ea'), 0.001);
  k.add(cached(geoCache, 'art' + w + h, () => new THREE.PlaneGeometry(w - 0.04 - mat * 2, h - 0.04 - mat * 2)), k.photo(w - 0.04 - mat * 2, h - 0.04 - mat * 2) || picturePaint(art, 1024, Math.round(1024 * (h - mat * 2) / (w - mat * 2)), ART[art]), 0, 0, 0.0245);
}

// 細い葉をたくさんつけた木。葉は1つの形にまとめる
function treeLeaves(key, tips, n, size, spread) {
  return cached(geoCache, 'tree' + key, () => {
    const pos = [], q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      const t = tips[i % tips.length], a = rnd(i) * 6.28, b = Math.acos(2 * rnd(i + 0.5) - 1), r = spread * Math.cbrt(rnd(i + 0.25)), c = V3(t[0] + r * Math.sin(b) * Math.cos(a), t[1] + r * Math.cos(b) * 0.9, t[2] + r * Math.sin(b) * Math.sin(a));
      q.setFromEuler(e.set((rnd(i + 3) - 0.3) * 1.8, rnd(i + 4) * 6.28, (rnd(i + 5) - 0.5) * 1.4)); const l = size * (0.7 + rnd(i + 6) * 0.6), w = l * 0.2, P = [[0, 0, 0], [-w, 0.008, l * 0.45], [w, 0.008, l * 0.45], [0, -l * 0.08, l]].map(v => V3(...v).applyQuaternion(q).add(c));
      for (const k of [0, 2, 1, 1, 2, 3]) pos.push(P[k].x, P[k].y, P[k].z);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
  });
}
const pot = (k, r, h) => { k.lathe([[0.01, 0], [r * 0.82, 0.002], [r * 0.95, h * 0.3], [r, h * 0.75], [r * 0.93, h], [r * 0.86, h * 0.985], [r * 0.84, h * 0.86]], k.c, 0, 0, 0); k.cyl(r * 0.86, r * 0.86, 0.01, 0, h * 0.86, 0, '#5a4034'); };

const CHAR = '#3b3b3e', BLK = '#1d1d1f';
const BLIND = isOut('変更', 'ブラインドの上げ下げ'); // アイアンの窓のブラインド(すだれ)
const MODERN = {
  mbed: { group: 'rest', name: 'ローベッド', w: 1.6, d: 2.1, h: 0.75, top: 0.48, m: 'fabric', rc: CHAR, two: ['ふとん', 'フレーム', WALNUT, WOOD], build: k => {
    k.box(1.5, 0.1, 1.98, 0, 0, 0.02, shade(k.c2, -0.12), 0.01); k.box(1.6, 0.075, 2.1, 0, 0.1, 0, k.c2, 0.008); k.box(1.6, 0.6, 0.045, 0, 0.13, -1.027, k.c2, 0.008);
    k.puff(1.47, 0.16, 1.93, 0, 0.17, 0.01, M('fabric', '#dcd8d0'), { r: 0.05, dep: 0, soft: 0.004 });
    k.puff(1.56, 0.24, 1.98, 0, 0.215, 0.03, k.c, { r: 0.105, nx: 5, nz: 6, dep: 0.085, soft: 0.02, pow: 0.42 });
    for (const s of [-1, 1]) { const m = k.puff(0.62, 0.17, 0.4, s * 0.36, 0.41, -0.74, shade(k.c, 0.05), { r: 0.085, dep: 0.03, soft: 0.016, pow: 0.3, seed: s + 3 }); m.rotation.set(0.32, s * 0.07, 0); } } },
  msofa: { group: 'rest', name: 'レザーソファ', w: 1.9, d: 0.85, h: 0.78, m: 'leather', rc: BLK, two: ['クッション', 'フレーム', STEEL, ['#c9ced6', DARK, '#e0b45a']], build: k => {
    for (const x of [-0.93, 0.93]) { for (const z of [-0.36, 0.38]) k.rod([x, 0, z], [x, 0.6, z], 0.011, k.c2); k.rod([x, 0.19, -0.36], [x, 0.19, 0.38], 0.011, k.c2); k.rod([x, 0.6, -0.36], [x, 0.6, 0.38], 0.011, k.c2); }
    for (const z of [-0.36, 0.38]) k.rod([-0.93, 0.19, z], [0.93, 0.19, z], 0.011, k.c2);
    k.box(1.82, 0.09, 0.74, 0, 0.2, 0.01, k.c, 0.015);
    for (let i = -1; i < 2; i++) { k.puff(0.535, 0.15, 0.6, i * 0.54, 0.29, 0.08, k.c, { r: 0.028, nx: 4, nz: 4, dep: 0.016, soft: 0.003, pow: 0.35, seed: i + 5 }); const b = k.puff(0.535, 0.42, 0.15, i * 0.54, 0.37, -0.27, k.c, { r: 0.028, nx: 4, nz: 3, dep: 0.016, axis: 'z', soft: 0.003, pow: 0.35, seed: i + 8 }); b.rotation.x = -0.1; }
    for (const s of [-1, 1]) k.puff(0.1, 0.35, 0.74, s * 0.865, 0.24, 0.01, k.c, { r: 0.025, dep: 0, soft: 0.003 }); } },
  mboucle: { group: 'rest', name: 'まるいチェア', w: 0.9, d: 0.85, h: 0.72, m: 'boucle', rc: '#efe9dd', build: k => {
    k.puff(0.72, 0.3, 0.7, 0, 0.12, 0.05, k.c, { r: 0.15, dep: 0, soft: 0.008 }); k.cyl(0.26, 0.26, 0.12, 0, 0, 0, M('wood', '#3a2a22'));
    k.add(cached(geoCache, 'wrap', () => { const g = new THREE.TorusGeometry(0.31, 0.135, 28, 60, Math.PI * 1.3), p = g.attributes.position, uv = g.attributes.uv; g.rotateZ(-Math.PI * 0.15); g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) * 1.75); uv.setXY(i, uv.getX(i) * 1.2, uv.getY(i) * 0.9); } return smooth(g); }), paint(k.c), 0, 0.44, 0);
    for (const s of [-1, 1]) k.ball(0.135, s * 0.276, 0.44, 0.141, k.c, 1, 1.75, 1); } },
  mlounge: { group: 'rest', name: 'ラウンジチェア', w: 0.85, d: 0.9, h: 0.9, m: 'leather', rc: '#7a4527', two: ['革', '木の部分', WALNUT, WOOD], build: k => {
    k.star(0.33, 0.02, IRON); k.cyl(0.025, 0.03, 0.24, 0, 0.03, 0, IRON);
    const s = k.sub(0, 0.3, 0.05, -0.2), b = k.sub(0, 0.42, -0.24, -0.5), h = k.sub(0, 0.72, -0.42, -0.36);
    s.box(0.66, 0.02, 0.6, 0, -0.03, 0, k.c2, 0.01); s.puff(0.62, 0.12, 0.58, 0, 0, 0.01, k.c, { r: 0.055, nx: 3, nz: 2, dep: 0.028, soft: 0.006 });
    for (const [g, hh] of [[b, 0.32], [h, 0.22]]) { g.box(0.66, hh + 0.02, 0.02, 0, 0, -0.05, k.c2, 0.01); g.puff(0.62, hh, 0.11, 0, 0.01, 0.02, k.c, { r: 0.05, nx: 3, nz: 1, dep: 0.026, axis: 'z', soft: 0.006 }); }
    for (const x of [-1, 1]) { k.puff(0.09, 0.06, 0.38, x * 0.36, 0.5, 0, k.c, { r: 0.028, dep: 0, soft: 0.003 }); k.box(0.02, 0.24, 0.12, x * 0.345, 0.28, -0.08, k.c2, 0.008); } } },

  mdesk: { group: 'desk', name: 'ワークデスク', w: 1.4, d: 0.65, h: 0.74, top: 0.74, m: 'matte', rc: '#232325', two: ['天板', '引き出し', WALNUT, WOOD], build: k => {
    k.box(1.4, 0.024, 0.65, 0, 0.716, 0, k.c, 0.004); k.box(0.38, 0.17, 0.56, -0.47, 0.545, 0, k.c2, 0.005); k.box(0.36, 0.15, 0.008, -0.47, 0.555, 0.281, shade(k.c2, 0.04), 0.003); k.box(0.1, 0.012, 0.012, -0.47, 0.63, 0.29, IRON, 0.003);
    for (const x of [-1, 1]) { for (const z of [-1, 1]) k.rod([x * 0.67, 0, z * 0.29], [x * 0.64, 0.716, z * 0.27], 0.009, IRON); k.rod([x * 0.665, 0.12, -0.287], [x * 0.665, 0.12, 0.287], 0.006, IRON); }
    k.rod([-0.66, 0.12, -0.287], [0.66, 0.12, -0.287], 0.006, IRON); k.rod([-0.64, 0.7, -0.27], [0.64, 0.7, -0.27], 0.007, IRON); } },
  mchair: { group: 'desk', name: 'オフィスチェア', w: 0.6, d: 0.6, h: 0.95, m: 'leather', rc: BLK, two: ['革', '金属', STEEL, ['#c9ced6', DARK, '#e0b45a']], build: k => {
    k.star(0.27, 0.06, k.c2); for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.ball(0.026, Math.sin(a) * 0.27, 0.027, Math.cos(a) * 0.27, IRON); } k.cyl(0.02, 0.024, 0.32, 0, 0.09, 0, k.c2);
    k.puff(0.48, 0.08, 0.47, 0, 0.42, 0.03, k.c, { r: 0.035, nx: 1, nz: 6, dep: 0.016, soft: 0.003, pow: 0.3 });
    const b = k.sub(0, 0.47, -0.21, -0.14); b.puff(0.46, 0.46, 0.07, 0, 0, 0, k.c, { r: 0.032, nx: 1, nz: 6, dep: 0.016, axis: 'z', soft: 0.003, pow: 0.3 });
    for (const s of [-1, 1]) { k.tube([[s * 0.25, 0.44, 0.16], [s * 0.285, 0.52, 0.17], [s * 0.285, 0.64, 0.12], [s * 0.285, 0.665, 0], [s * 0.275, 0.66, -0.16], [s * 0.24, 0.64, -0.24]], 0.011, k.c2); k.box(0.035, 0.022, 0.22, s * 0.285, 0.665, 0.01, k.c, 0.01); } } },
  mshell: { group: 'desk', name: 'シェルチェア', w: 0.5, d: 0.52, h: 0.8, m: 'matte', rc: '#eceae4', two: ['座面', 'あし', M('wood', '#c99a68'), WOOD], build: k => {
    const seat = paint(k.c), two = cached(matCache, 'two' + seat.uuid, () => { const c = seat.clone(); c.side = THREE.DoubleSide; if (REAL) { c.userData = { ...seat.userData }; realMats.push(c); } return c; });
    k.add(sheet('shell', (u, v) => { const x = u * 2 - 1, t = v, bend = ramp(0.42, 0.66, t), wd = 0.23 - 0.03 * t - 0.05 * ramp(0.75, 1, t) - 0.05 * (1 - ramp(0, 0.12, t)); const z = 0.23 - 0.42 * Math.min(1, t / 0.58) - 0.09 * ramp(0.5, 1, t), y = 0.435 - 0.03 * Math.sin(Math.PI * Math.min(1, t / 0.5)) + 0.36 * Math.pow(bend, 1.1) * Math.max(0, (t - 0.42) / 0.58) + 0.02 * bend; return [x * wd, y + x * x * (0.07 * (1 - bend) * ramp(0.05, 0.3, t)), z + x * x * 0.1 * bend]; }, 24, 40, 0.5, 0.9), two, 0, 0, 0);
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod([x * 0.2, 0, z * 0.2 + 0.01], [x * 0.11, 0.41, z * 0.11 + 0.02], 0.0125, k.c2);
    k.rod([-0.13, 0.32, 0.14], [0.13, 0.32, -0.1], 0.005, IRON); k.rod([0.13, 0.32, 0.14], [-0.13, 0.32, -0.1], 0.005, IRON); } },
  mdining: { group: 'desk', name: 'ダイニングテーブル', w: 1.6, d: 0.85, h: 0.73, top: 0.73, m: 'wood', rc: '#8a6248', build: k => { k.box(1.6, 0.035, 0.85, 0, 0.695, 0, k.c, 0.016); k.box(1.2, 0.05, 0.06, 0, 0.645, 0, shade(k.c, -0.06), 0.008); for (const s of [-1, 1]) { for (const z of [-1, 1]) k.rod([s * 0.62, 0, z * 0.34], [s * 0.56, 0.69, z * 0.12], 0.024, k.c); k.box(0.05, 0.04, 0.5, s * 0.56, 0.655, 0, shade(k.c, -0.06), 0.01); } } },
  mcoffee: { group: 'desk', name: 'まるいコーヒーテーブル', w: 0.8, d: 0.8, h: 0.36, top: 0.36, m: 'marble', rc: '#f1efeb', two: ['天板', 'あし', IRON, ['#3f3a45', '#c9ced6', '#e0b45a']], build: k => { k.cyl(0.4, 0.4, 0.022, 0, 0.338, 0); k.cyl(0.385, 0.4, 0.008, 0, 0.33, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.rod([Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3], [Math.sin(a) * 0.24, 0.332, Math.cos(a) * 0.24], 0.01, k.c2); } k.tube(Array.from({ length: 16 }, (_, i) => [Math.sin(i / 16 * 6.283) * 0.285, 0.09, Math.cos(i / 16 * 6.283) * 0.285]), 0.007, k.c2, true); } },
  mside: { group: 'desk', name: 'サイドテーブル', w: 0.4, d: 0.4, h: 0.48, top: 0.475, m: 'metal', rc: '#26262a', build: k => { k.cyl(0.13, 0.135, 0.012, 0, 0, 0); k.cyl(0.011, 0.011, 0.46, 0, 0.01, 0); k.cyl(0.2, 0.2, 0.008, 0, 0.467, 0); k.tube(Array.from({ length: 18 }, (_, i) => [Math.sin(i / 18 * 6.283) * 0.197, 0.48, Math.cos(i / 18 * 6.283) * 0.197]), 0.0045, k.c, true); } },

  msideboard: { group: 'store', name: 'サイドボード', w: 1.6, d: 0.42, h: 0.62, top: 0.62, m: 'wood', rc: '#8a6248', two: ['木', 'あし', IRON, ['#3f3a45', '#c9ced6', '#e0b45a']], build: k => {
    k.box(1.6, 0.022, 0.42, 0, 0.598, 0, k.c, 0.003); k.box(1.6, 0.022, 0.42, 0, 0.18, 0, k.c, 0.003); for (const x of [-0.789, 0.789]) k.box(0.022, 0.4, 0.42, x, 0.2, 0, k.c, 0.003); k.box(1.56, 0.4, 0.38, 0, 0.2, -0.015, shade(k.c, -0.2), 0.002);
    for (let i = 0; i < 4; i++) k.box(0.385, 0.386, 0.02, -0.5835 + i * 0.389, 0.207, 0.185, i % 2 ? k.c : shade(k.c, 0.025), 0.003);
    for (const x of [-1, 1]) { for (const z of [-1, 1]) k.rod([x * 0.68, 0, z * 0.17], [x * 0.68, 0.18, z * 0.17], 0.01, k.c2); k.rod([x * 0.68, 0.17, -0.17], [x * 0.68, 0.17, 0.17], 0.008, k.c2); } } },
  mrack: { fill: '中身', group: 'store', name: 'アイアンラック', w: 0.9, d: 0.35, h: 1.8, top: 1.76, m: 'wood', rc: '#8a6248', two: ['棚板', 'フレーム', IRON, ['#3f3a45', '#c9ced6', '#e0b45a']], build: k => {
    for (const x of [-0.435, 0.435]) for (const z of [-0.16, 0.16]) k.box(0.018, 1.8, 0.018, x, 0, z, k.c2, 0.002);
    for (let i = 0; i < 5; i++) { const y = 0.12 + i * 0.41 - (i === 4 ? 0.022 : 0); k.box(0.85, 0.022, 0.32, 0, y, 0, k.c, 0.003); for (const z of [-0.16, 0.16]) k.box(0.86, 0.014, 0.014, 0, y - 0.013, z, k.c2, 0.002); }
    k.mutedBooks(-0.4, 0.05, 0.552, 0, 0.27, 5); k.mutedBooks(-0.1, 0.4, 1.372, 0, 0.27, 40); for (const x of [-0.21, 0.21]) k.box(0.38, 0.22, 0.27, x, 0.142, 0, k.f(M('fabric', '#8f887c'), x > 0 ? 2 : 0), 0.012);
    k.lathe([[0.01, 0], [0.05, 0.002], [0.085, 0.07], [0.06, 0.15], [0.028, 0.18], [0.036, 0.2]], k.f(M('matte', '#e4dfd4'), 1), 0.25, 0.552, 0); [0, 1, 2].forEach(i => { k.box(0.26 - i * 0.02, 0.028, 0.19, -0.2, 0.962 + i * 0.029, 0, k.f(M('matte', ['#23262b', '#e4dfd4', '#8b8375'][i]), i), 0.003).rotation.y = [0.05, -0.08, 0.12][i]; }); k.ball(0.055, 0.2, 1.017, 0, k.f(M('concrete', '#7c7b79'), 3)); k.lathe([[0.01, 0], [0.045, 0.002], [0.055, 0.05], [0.05, 0.1], [0.046, 0.1]], k.f(M('concrete', '#a9a8a4'), 4), -0.27, 1.372, 0); k.add(treeLeaves('mini', [[0, 0.02, 0]], 60, 0.07, 0.07), paint(LEAF), -0.27, 1.5, 0); } },

  mglobe: { group: 'light', name: 'グローブランプ', w: 0.35, d: 0.35, h: 1.4, hit: true, light: [1.27, 7], bulb: 0.11, m: 'metal', rc: '#26262a', build: k => { k.cyl(0.15, 0.155, 0.018, 0, 0, 0); k.cyl(0.008, 0.008, 1.15, 0, 0.015, 0); k.cyl(0.03, 0.022, 0.03, 0, 1.15, 0); k.glow(k.ball(0.115, 0, 1.27, 0, M('gloss', '#f6f3ec')), '#ffedcf', 1.25); } },
  mcone: { group: 'light', name: 'コーンランプ', small: true, w: 0.25, d: 0.25, h: 0.45, hit: true, light: [0.29, 1.6], at: [0.06, 0.27, 0.05], bulb: 0.015, m: 'matte', rc: '#19191b', build: k => { k.cyl(0.075, 0.078, 0.014, 0, 0, 0); k.rod([-0.03, 0.01, 0], [-0.06, 0.36, 0], 0.006, k.c); const g = k.sub(-0.03, 0.385, 0, 0); g.g.rotation.set(0, 0, 0.62); g.lathe([[0.085, -0.1], [0.05, -0.03], [0.022, 0.03], [0.018, 0.06], [0.001, 0.064]], k.c, 0.02, 0, 0); g.glow(g.ball(0.026, 0.02, -0.055, 0, M('gloss', '#f6f3ec')), '#ffe2b0', 3); } },
  mbracket: { group: 'light', name: 'ブラケットランプ', wall: true, w: 0.2, h: 0.35, d: 0.22, y: 1.5, light: [0, 2.6], at: [0, -0.08, 0.17], bulb: 0.02, m: 'metal', rc: '#26262a', build: k => { k.disc(0.045, 0.014, 0, 0.09, 0.008, k.c); k.tube([[0, 0.09, 0.01], [0, 0.1, 0.09], [0, 0.09, 0.15], [0, 0.05, 0.17]], 0.007, k.c); k.cyl(0.019, 0.022, 0.05, 0, -0.005, 0.17); k.glow(k.lathe([[0.001, -0.075], [0.026, -0.064], [0.036, -0.036], [0.027, -0.008], [0.015, 0.008]], M('gloss', '#e9e2d2'), 0, -0.012, 0.17), '#ffdca3', 2.4); } },
  mpaper: { group: 'light', name: '和紙のランプ', w: 0.45, d: 0.45, h: 0.5, light: [0.27, 4.5], bulb: 0.15, m: 'matte', rc: '#f6efe0', build: k => { k.glow(k.ball(0.22, 0, 0.25, 0, k.c, 1, 1.02, 1), k.c, 1.1); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI, r = Math.sin(a) * 0.2225, y = 0.25 - Math.cos(a) * 0.227; const t = k.add(cached(geoCache, 'rib' + i, () => new THREE.TorusGeometry(r, 0.0018, 5, 48)), paint(M('wood', '#c9ad84')), 0, y, 0); t.rotation.x = Math.PI / 2; t.castShadow = false; } k.cyl(0.08, 0.09, 0.03, 0, 0, 0, IRON); } },

  mtree: { group: 'small', name: 'オリーブの木', w: 0.6, d: 0.6, h: 1.55, hit: true, m: 'concrete', rc: '#a9a8a4', build: k => {
    pot(k, 0.19, 0.33); const bark = M('wood', '#6b5a4c'), tips = []; k.tube([[0, 0.28, 0], [0.02, 0.5, 0.01], [-0.02, 0.72, 0], [0.01, 0.95, 0.02]], 0.013, bark);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.62 + i * 0.045, r = 0.24 - i * 0.012, t = [Math.sin(a) * r, y + 0.28 + (i % 3) * 0.06, Math.cos(a) * r]; tips.push(t, [t[0] * 0.6, t[1] - 0.09, t[2] * 0.6]); k.tube([[0, y, 0], [t[0] * 0.55, y + 0.12, t[2] * 0.55], t], 0.005, bark); }
    tips.push([0, 1.3, 0]); k.add(treeLeaves('olive', tips, 620, 0.075, 0.125), paint(LEAF), 0, 0, 0); } },
  mvase: { group: 'small', name: 'ガラスの花びん', small: true, w: 0.25, d: 0.25, h: 0.62, hit: true, m: 'boucle', rc: '#efeae0', build: k => {
    k.lathe([[0.001, 0.004], [0.05, 0.004], [0.058, 0.06], [0.05, 0.17], [0.044, 0.25], [0.05, 0.27]], '', 0, 0, 0, REAL ? GLASS : glassToy()).castShadow = false; for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.03 + (i % 4) * 0.022, y = 0.4 + rnd(i) * 0.18; k.tube([[-Math.sin(a) * 0.02, 0.02, -Math.cos(a) * 0.02], [Math.sin(a) * 0.012, 0.25, Math.cos(a) * 0.012], [Math.sin(a) * r, y, Math.cos(a) * r]], 0.0022, M('matte', '#77705c')); k.ball(0.03 + rnd(i + 4) * 0.008, Math.sin(a) * r, y + 0.012, Math.cos(a) * r, k.c); } } },
  mpot: { group: 'small', name: '陶器のつぼ', small: true, w: 0.22, d: 0.22, h: 0.3, m: 'concrete', rc: '#d2cfc8', build: k => { k.lathe([[0.001, 0], [0.055, 0.002], [0.1, 0.09], [0.095, 0.17], [0.045, 0.235], [0.036, 0.27], [0.048, 0.295], [0.04, 0.292], [0.03, 0.26]], k.c, 0, 0, 0); } },
  mplayer: { group: 'small', name: 'レコードプレーヤー', small: true, w: 0.45, d: 0.37, h: 0.12, m: 'matte', rc: '#1f1f21', build: k => { k.box(0.44, 0.06, 0.36, 0, 0.012, 0, k.c, 0.006); for (const x of [-0.18, 0.18]) for (const z of [-0.14, 0.14]) k.cyl(0.018, 0.018, 0.014, x, 0, z, IRON); k.cyl(0.155, 0.155, 0.012, -0.045, 0.073, 0, STEEL); k.cyl(0.15, 0.15, 0.004, -0.045, 0.085, 0, M('gloss', '#0f0f10')); for (const r of [0.07, 0.095, 0.12]) { const t = k.add(cached(geoCache, 'groove' + r, () => new THREE.TorusGeometry(r, 0.0007, 4, 60)), paint(M('matte', '#3a3a3c')), -0.045, 0.0893, 0); t.rotation.x = Math.PI / 2; } k.cyl(0.048, 0.048, 0.001, -0.045, 0.089, 0, M('matte', '#b6694d')); k.cyl(0.003, 0.003, 0.012, -0.045, 0.088, 0, STEEL); k.cyl(0.024, 0.026, 0.03, 0.165, 0.072, -0.12, STEEL); k.tube([[0.165, 0.112, -0.13], [0.165, 0.114, 0], [0.15, 0.105, 0.07], [0.09, 0.096, 0.095]], 0.004, STEEL); k.box(0.02, 0.009, 0.034, 0.08, 0.091, 0.1, IRON, 0.003); } },
  mdiffuser: { group: 'small', name: 'リードディフューザー', small: true, w: 0.13, d: 0.13, h: 0.26, m: 'gloss', rc: '#6a4326', build: k => { k.box(0.07, 0.075, 0.07, 0, 0, 0, k.c, 0.01); k.cyl(0.018, 0.018, 0.02, 0, 0.075, 0, IRON); for (let i = 0; i < 6; i++) { const a = i * 1.05; k.rod([-Math.sin(a) * 0.012, 0.02, -Math.cos(a) * 0.012], [Math.sin(a) * 0.05, 0.25, Math.cos(a) * 0.05], 0.0016, M('wood', '#c9ad84')); } } },
  mbook: { group: 'small', name: 'ひらいた本', small: true, w: 0.38, d: 0.26, h: 0.04, m: 'matte', rc: '#23262b', build: k => { k.box(0.36, 0.004, 0.245, 0, 0, 0, k.c, 0.001); for (const s of [-1, 1]) { k.add(sheet('page' + s, (u, v) => { const t = s > 0 ? u : 1 - u; return [s * t * 0.17, 0.006 + 0.024 * Math.pow(1 - t, 0.5) * Math.min(1, t * 9 + 0.35), (0.5 - v) * 0.23]; }, 14, 1, 0.2, 0.2), picturePaint('page', 256, 340, (x, w, h) => { x.fillStyle = '#f2eee5'; x.fillRect(0, 0, w, h); x.fillStyle = '#8e8a83'; x.fillRect(30, 34, 196, 110); x.fillStyle = '#c9c4ba'; for (let i = 0; i < 12; i++) x.fillRect(30, 166 + i * 12, i % 5 === 4 ? 120 : 196, 4); }, { side: THREE.DoubleSide }), 0, 0, 0); } } },
  mcup: { group: 'small', name: 'コーヒーカップ', small: true, w: 0.16, d: 0.16, h: 0.08, m: 'gloss', rc: '#f4f2ee', build: k => { k.lathe([[0.001, 0.002], [0.04, 0.003], [0.074, 0.013], [0.072, 0.015], [0.03, 0.007]], k.c, 0, 0, 0); k.lathe([[0.001, 0.009], [0.025, 0.01], [0.037, 0.035], [0.04, 0.066], [0.037, 0.066], [0.034, 0.05]], k.c, 0, 0, 0); k.cyl(0.036, 0.036, 0.001, 0, 0.056, 0, M('gloss', '#2c1a10')); k.add(cached(geoCache, 'handle2', () => new THREE.TorusGeometry(0.016, 0.0038, 8, 20)), paint(k.c), 0.048, 0.04, 0); } },

  mrug: { group: 'rug', name: 'ラインのラグ', rug: true, w: 2.25, d: 1.75, h: 0.02, m: 'carpet', rc: '#5a6350', two: ['地の色', 'ライン', M('carpet', '#c5ad7c'), ['#e0b45a', '#f4efe6', '#3f3a45']], build: k => { k.box(2.25, 0.012, 1.75, 0, 0, 0, k.c, 0.005); const l = (w, d, x, z) => k.box(w, 0.0022, d, x, 0.0112, z, k.c2, 0.001); for (const s of [-1, 1]) [0.12, 0.17, 0.22, 0.34].forEach((e, i) => l(i === 3 ? 0.035 : 0.012, 1.74, s * (1.125 - e), 0)); } },
  mshag: { group: 'rug', name: 'もこもこラグ', rug: true, w: 2, d: 1.5, h: 0.035, m: 'boucle', rc: '#efe9dd', build: k => { k.puff(2, 0.035, 1.5, 0, 0, 0, k.c, { r: 0.017, dep: 0, soft: 0.004 }); } },

  mwindow: { group: 'wall', name: 'アイアンの窓', wall: true, ...(BLIND ? { slide: 1, ajar: true, sheer: true } : {}), hole: 0.02, w: 1.5, h: 1.25, d: 0.08, y: 1.5, m: 'matte', rc: '#19191b', two: ['わく', 'すだれ', M('wood', '#5b3a28'), WOOD], build: k => ironWindow(k, 1.5, 1.25, 2, 1) },
  mtall: { group: 'wall', name: '格子の窓', wall: true, hole: 0.02, w: 1, h: 2, d: 0.08, y: 1.25, m: 'matte', rc: '#19191b', build: k => ironWindow(k, 1, 2, 2, 4) },
  mart: { photo: true, group: 'wall', name: 'モノクロの絵', wall: true, w: 1.1, h: 0.7, d: 0.04, y: 1.5, m: 'matte', rc: '#19191b', build: k => framed(k, 1.1, 0.7, 'shapes', 0.07) },
  mline: { photo: true, group: 'wall', name: '葉っぱの線画', wall: true, w: 0.5, h: 0.7, d: 0.04, y: 1.5, m: 'wood', rc: '#c99a68', build: k => framed(k, 0.5, 0.7, 'line', 0.05) },
  mclock: { group: 'wall', name: 'シンプル時計', wall: true, w: 0.35, h: 0.35, d: 0.05, y: 2, m: 'wood', rc: '#a8a097', build: k => { k.disc(0.165, 0.03, 0, 0, 0.016, k.c); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, m = k.box(0.005, i % 3 ? 0.014 : 0.026, 0.002, Math.sin(a) * 0.14, Math.cos(a) * 0.14 - 0.01, 0.032, IRON, 0.0008); m.rotation.z = -a; } for (const [l, a, w] of [[0.115, 0.9, 0.005], [0.075, -1.15, 0.007]]) { const m = k.box(w, l, 0.003, Math.sin(a) * l / 2, Math.cos(a) * l / 2 - l / 2, 0.036, IRON, 0.001); m.rotation.z = -a; } k.disc(0.008, 0.008, 0, 0, 0.037, IRON); } },
  mledge: { fill: '中身', group: 'wall', name: 'ウォールシェルフ', wall: true, w: 1, h: 0.35, d: 0.2, y: 1.6, m: 'wood', rc: '#8a6248', build: k => { k.box(1, 0.03, 0.2, 0, -0.165, 0.1, k.c, 0.003); k.mutedBooks(-0.46, -0.16, -0.135, 0.1, 0.25, 21); k.lathe([[0.01, 0], [0.045, 0.002], [0.06, 0.06], [0.022, 0.13], [0.026, 0.16]], k.f(M('matte', '#e4dfd4'), 1), 0.05, -0.135, 0.1); k.box(0.17, 0.23, 0.012, 0.32, -0.135, 0.06, k.f(IRON, 0), 0.002).rotation.x = -0.1; k.box(0.13, 0.19, 0.003, 0.32, -0.115, 0.068, M('matte', '#d8d2c6'), 0.001).rotation.x = -0.1; } },
  mmirror: { group: 'wall', name: 'アーチの鏡', wall: true, w: 0.6, h: 1.5, d: 0.04, y: 1, m: 'matte', rc: '#19191b', build: k => {
    const arch = (w, h, d) => cached(geoCache, 'arch' + w, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2 - w / 2); s.absarc(0, h / 2 - w / 2, w / 2, 0, Math.PI); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 32 }); });
    k.add(arch(0.6, 1.5, 0.03), paint(k.c), 0, 0, 0.002); k.add(arch(0.565, 1.465, 0.002), REAL ? cached(matCache, 'mirror', () => { const m = new THREE.MeshStandardMaterial({ color: '#e8ecec', metalness: 1, roughness: 0.04 }); m.userData.env = 1; m.envMapIntensity = envPower; realMats.push(m); return m; }) : paint('#d8e8ee'), 0, 0, 0.031); } },
};
const glassToy = () => cached(matCache, 'toyglass', () => new THREE.MeshStandardMaterial({ color: '#bfe0e8', transparent: true, opacity: 0.45, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false }));
function ironWindow(k, w, h, nx, ny, haze) {
  if (haze) hazePane(k, w, h); else if (REAL) outdoors(k, w, h); else k.add(skyPane(w, h), SKY, 0, 0, 0.012);
  const z = REAL ? -0.03 : 0.03, t = 0.1; for (const s of [-1, 1]) { k.box(w, 0.04, t, 0, s * (h / 2 - 0.02) - 0.02, z, k.c, 0.004); k.box(0.04, h, t, s * (w / 2 - 0.02), -h / 2, z, k.c, 0.004); }
  for (let i = 1; i < nx; i++) k.box(0.03, h - 0.06, 0.045, -w / 2 + w * i / nx, -h / 2 + 0.03, z, k.c, 0.003); for (let i = 1; i < ny; i++) k.box(w - 0.06, 0.03, 0.045, 0, -h / 2 + h * i / ny - 0.015, z, k.c, 0.003);
  if (k.c2 && BLIND) blind(k, w, h); else if (k.c2) { for (let i = 0; i < 6; i++) k.box(w + 0.02, 0.017, 0.03, 0, h / 2 - 0.045 - i * 0.0195 + 0.02, 0.035 + (i % 2) * 0.003, i % 2 ? k.c2 : shade(k.c2, -0.06), 0.005); k.box(w + 0.02, 0.03, 0.05, 0, h / 2 - 0.005, 0.03, k.c2, 0.004); }
}
// 上げ下げできる木のブラインド。open が 1 で上まで上がる(前からの形と同じ)。下げきった 0.1 から 0 までは、羽根が回って閉じる
function blind(k, w, h) {
  const g = k.sub(0, 0, 0); g.g.userData.lone = true; // 仕切り壁でも1枚だけ
  const o = k.open ?? 1, W = w + 0.02, top = h / 2 - 0.005, dark = shade(k.c2, -0.06), z = o < 1 && !REAL ? 0.104 : 0.035; // シンプルは、窓の桟より手前に下げる
  g.box(W, 0.03, 0.05, 0, top, z - 0.005, k.c2, 0.004);
  if (o >= 1) { for (let i = 0; i < 6; i++) g.box(W, 0.017, 0.03, 0, h / 2 - 0.025 - i * 0.0195, z + (i % 2) * 0.003, i % 2 ? k.c2 : dark, 0.005); return; }
  const full = h - 0.02, down = Math.min(1, (1 - o) / 0.9), left = Math.round(6 * (1 - down)), pile = left * 0.0195 + 0.022, foot = top - 0.1 - (full - 0.1) * down; // foot: いちばん下
  g.box(W, 0.02, 0.034, 0, foot, z, k.c2, 0.004); for (let i = 0; i < left; i++) g.box(W, 0.017, 0.03, 0, foot + 0.022 + i * 0.0195, z + (i % 2) * 0.003, i % 2 ? k.c2 : dark, 0.005);
  const a = 0.35 + 0.95 * (1 - Math.min(1, o / 0.1)), y0 = foot + pile, n = Math.max(1, Math.round((top - y0) / 0.038)), p = (top - y0) / n;
  const alt = shade(k.c2, REAL ? -0.06 : -0.018); for (let i = 0; i < n; i++) g.sub(0, y0 + p * (i + 0.5), z, a).box(W, 0.0035, 0.042, 0, -0.00175, 0, i % 2 ? k.c2 : alt, 0.001);
  for (const s of [-1, 1]) for (const q of [-1, 1]) g.rod([s * w * 0.32, foot + 0.01, z + q * 0.0215], [s * w * 0.32, top, z + q * 0.0215], 0.0012, dark);
  const x = w / 2 - 0.07, e = h / 2 - 0.2 - h * 0.4 * down; g.rod([x, e, z + 0.027], [x, top + 0.01, z + 0.022], 0.0015, dark); g.lathe([[0.002, 0], [0.008, 0.004], [0.009, 0.014], [0.003, 0.032]], k.c2, x, e - 0.03, z + 0.027); // 引くひも
}
// かわいいモードでも使えるように色を足して、カタログに合流させる
function joinCatalog(list, taste) { for (const [t, d] of Object.entries(list)) { d.taste = taste; d.pal = [d.rc, ...(d.m === 'wood' ? WOOD : FABRIC)]; CATALOG[t] = d; } }
joinCatalog(MODERN, 'modern');
