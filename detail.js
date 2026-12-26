// リアルの部屋になじむ、作りこんだ小物。約束ごとは modern.js と同じ
// 絵のついた葉。draw = 葉の色(四角いっぱい)、cut = 葉の形(白い所だけ残る)
const leafPaint = (key, draw, cut) => cached(matCache, 'leafpic' + key + REAL, () => {
  const map = canvasTexture(512, 512, draw), alphaMap = canvasTexture(512, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; cut(x, w, h); }); alphaMap.colorSpace = THREE.NoColorSpace; for (const t of [map, alphaMap]) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const q = new THREE.MeshStandardMaterial({ map, alphaMap, alphaTest: 0.5, side: THREE.DoubleSide, roughness: REAL ? 0.5 : 0.85 }); q.userData.env = 0.8; q.envMapIntensity = 0.8 * (REAL ? envPower : 1); realMats.push(q); return q;
});
// 幅1・長さ1の葉。まん中で折れて、先がたれる。(0, 0) が茎のつけ根、foot = つけ根の位置
const leafGeo = (key, foot, fold, droop, wave = 0) => cached(geoCache, 'leafgeo' + key, () => {
  const g = new THREE.PlaneGeometry(1, 1, 12, 14), p = g.attributes.position, uv = g.attributes.uv, Y = t => Math.sin(droop * t) / droop, Z = t => (1 - Math.cos(droop * t)) / droop;
  for (let i = 0; i < p.count; i++) { const s = uv.getX(i) - 0.5, t = uv.getY(i) - foot; p.setXYZ(i, s * Math.cos(fold), Y(t), Z(t) - Math.abs(s) * Math.sin(fold) + Math.sin(t * 17 + Math.sign(s)) * wave * Math.abs(s)); } g.computeVertexNormals(); return g;
});
// 根元から a の方向へ茎をのばして、先に葉をつける
function frond(k, geo, mat, a, r, y, y0, size, tilt, thick, col, twist = 0) {
  const s = Math.sin(a), c = Math.cos(a); k.tube([[s * 0.012, y0, c * 0.012], [s * r * 0.35, y0 + (y - y0) * 0.55, c * r * 0.35], [s * r * 0.75, y0 + (y - y0) * 0.93, c * r * 0.75], [s * r, y, c * r]].map(p => p.map(v => +v.toFixed(4))), thick, col);
  const g = new THREE.Group(); g.position.set(s * r, y, c * r); g.rotation.set(0, a, 0); g.rotateX(tilt); g.rotateY(twist); g.scale.setScalar(size); k.g.add(g); const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
}
const pebble = cached(geoCache, 'pebble', () => new THREE.IcosahedronGeometry(1, 1));
const dab = (k, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const m = k.add(pebble, paint(col), x, y, z); m.scale.set(r * sx, r * sy, r * sz); return m; };

// ---------- 本 ----------
Object.assign(ART, {
  pages: (x, w, h) => { x.fillStyle = '#efe6d0'; x.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 2) { x.fillStyle = `rgba(120,96,62,${0.1 + rnd(i) * 0.3})`; x.fillRect(0, i, w, 1); } },
});
function clothBook(k, w, h, d, y, turn, x, z, col, style) {
  const g = k.sub(x, y, z, 0, turn), t = 0.0028, gold = M('metal', '#cda75c'), pages = cached(geoCache, ['pages', w, h, d].join(), () => new THREE.BoxGeometry(w - 0.009, h - t * 2, d - 0.008));
  g.box(w, t, d, 0, 0, 0, col, 0.0012); g.box(w, t, d, 0, h - t, 0, col, 0.0012); g.add(pages, picturePaint('pages', 128, 128, ART.pages, { roughness: 1 }), 0, h / 2, -0.001);
  // 丸い背と、箔おしの線・題名
  const back = (i, o) => { const a = (i - 0.5) * 2.5; return [h / 2 + Math.sin(a) / Math.sin(1.25) * h / 2, d / 2 - 0.002 + (Math.cos(a) - Math.cos(1.25)) * 0.008 + o]; };
  g.add(sheet(['spine', w, h, d].join(), (u, v) => { const [yy, zz] = back(v, 0); return [(u - 0.5) * w, yy, zz]; }, 1, 14, w, h * 1.2), paint(col), 0, 0, 0);
  const band = (at, wide, c) => g.add(sheet(['band', w, h, d, at, wide].join(), (u, v) => { const [yy, zz] = back(v, 0.0005); return [at + (u - 0.5) * wide, yy, zz]; }, 1, 12, 0.02, 0.02), paint(c), 0, 0, 0);
  if (style !== 2) for (const s of [-1, 1]) { band(s * w * 0.4, 0.0018, gold); band(s * w * 0.365, 0.0009, gold); }
  if (style === 2) for (const s of [-0.38, -0.16, 0.16, 0.38]) band(s * w, 0.0035, gold);
  const [ty, tz] = back(0.5, 0.0007); if (style === 1) { g.box(w * 0.34, h * 0.62, 0.0008, 0, ty - h * 0.31, tz - 0.0004, M('matte', '#eee4cc'), 0.0003); for (const [q, l] of [[0.1, 0.24], [-0.1, 0.15]]) g.box(w * l, 0.0016, 0.0006, 0, ty + q * h - 0.0008, tz + 0.0003, M('matte', '#4a3a2c'), 0.0002); }
  else for (const [q, l] of [[0.1, 0.26], [-0.12, 0.14]]) g.box(w * l, style ? 0.0026 : 0.0034, 0.0006, 0, ty + q * h - 0.0015, tz, gold, 0.0002);
  // 本の布は目が細かいので、模様を小さく貼る
  g.g.children.forEach(m => { if (m.isMesh && m.geometry.attributes.uv && m.material === paint(col)) { const q = m.geometry; m.geometry = cached(geoCache, 'fine' + q.uuid, () => { const n = q.clone(), uv = n.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.4, uv.getY(i) * 3.4); return n; }); } });
  return g;
}
function books(k) {
  const cloth = c => M('fabric', c), list = [[0.232, 0.034, 0.165, 0.02, 0, 0, k.c, 0], [0.218, 0.026, 0.156, -0.09, 0.004, 0.001, k.f(cloth('#8a3b32'), 0), 2], [0.205, 0.031, 0.146, 0.13, -0.003, 0, k.f(cloth('#d9ccae'), 1), 1], [0.19, 0.022, 0.138, -0.05, 0.004, 0.002, k.f(cloth('#4f6350'), 2), 0]];
  let y = 0; list.forEach(([w, h, d, a, x, z, c, s], i) => { const g = clothBook(k, w, h, d, y, a, x, z, c, s); if (i === 3) { g.tube([[0.03, h - 0.004, -0.06], [0.031, h - 0.006, -0.072], [0.034, h - 0.016, -0.079], [0.036, h - 0.03, -0.08]], 0.0011, M('matte', '#a8372c')); } y += h; });
  // いちばん上に、丸いめがね
  const g = k.sub(0.012, y, 0.012, 0, -0.42), rim = cached(geoCache, 'glassrim', () => new THREE.TorusGeometry(0.0205, 0.0012, 8, 40)), wire = M('metal', '#b08a4a');
  for (const s of [-1, 1]) { g.add(rim, paint(wire), s * 0.0262, 0.0215, 0.03); g.add(cached(geoCache, 'glasslens', () => new THREE.CircleGeometry(0.02, 32)), REAL ? GLASS : glassToy(), s * 0.0262, 0.0215, 0.03).castShadow = false; g.tube([[s * 0.0465, 0.026, 0.03], [s * 0.051, 0.027, 0.027], [s * 0.0515, 0.0265, 0.01], [s * 0.05, 0.022, -0.032], [s * 0.048, 0.006, -0.05]], 0.001, wire); }
  g.tube([[-0.0058, 0.024, 0.03], [0, 0.0275, 0.032], [0.0058, 0.024, 0.03]], 0.0011, wire);
}

// ---------- モンステラ ----------
const MON = { vein: i => [0.8 - i * 0.135, 0.8 - i * 0.135 - 0.17 - i * 0.03] };
const heart = (x, w, h) => { x.beginPath(); x.moveTo(0.5 * w, 0.85 * h); x.bezierCurveTo(0.42 * w, 1.0 * h, 0.05 * w, 0.99 * h, 0.03 * w, 0.64 * h); x.bezierCurveTo(0.01 * w, 0.34 * h, 0.27 * w, 0.14 * h, 0.5 * w, 0.01 * h); x.bezierCurveTo(0.73 * w, 0.14 * h, 0.99 * w, 0.34 * h, 0.97 * w, 0.64 * h); x.bezierCurveTo(0.95 * w, 0.99 * h, 0.58 * w, 1.0 * h, 0.5 * w, 0.85 * h); x.closePath(); };
const monsteraCut = (x, w, h) => {
  heart(x, w, h); x.fill(); x.fillStyle = '#000';
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const [a, b] = MON.vein(i + 0.5), deep = [0.42, 0.36, 0.34, 0.38, 0.5][i] + (s > 0 ? 0.04 : 0), P = t => [(0.5 + s * 0.56 * t) * w, (a + (b - a) * t) * h], [x0, y0] = P(deep), [x1, y1] = P(1.12), n = [0.042, 0.052, 0.05, 0.042, 0.03][i] * w;
    x.beginPath(); x.moveTo(x0, y0 - 5); x.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - n * 0.55, x1, y1 - n); x.lineTo(x1, y1 + n); x.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + n * 0.55, x0, y0 + 5); x.arc(x0, y0, 5.5, 0, 7); x.fill();
    if (i < 4) { const [hx, hy] = P(0.17); x.beginPath(); x.ellipse(hx, hy, 0.034 * w, 0.0125 * w, -s * 0.36, 0, 7); x.fill(); } }
};
const monsteraPic = (x, w, h) => {
  const g = x.createRadialGradient(w / 2, h * 0.6, 10, w / 2, h * 0.5, w * 0.62); g.addColorStop(0, '#4d7a45'); g.addColorStop(0.55, '#3b6539'); g.addColorStop(1, '#2d5030'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.lineCap = 'round';
  for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${i % 2 ? '150,190,120' : '20,45,25'},.07)`; x.lineWidth = 1 + rnd(i) * 3; const s = i % 4 < 2 ? 1 : -1, q = rnd(i + 5) * 0.9, a = 0.85 - q * 0.8; x.beginPath(); x.moveTo(w / 2, a * h); x.lineTo((0.5 + s * 0.52) * w, (a - 0.2) * h); x.stroke(); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const [a, b] = MON.vein(i); x.strokeStyle = '#8fb077'; x.lineWidth = 4.5 - i * 0.4; x.beginPath(); x.moveTo(w / 2, a * h); x.quadraticCurveTo((0.5 + s * 0.3) * w, (a + b) / 2 * h + 6, (0.5 + s * 0.52) * w, b * h); x.stroke(); }
  x.strokeStyle = '#a5c088'; x.lineWidth = 8; x.beginPath(); x.moveTo(w / 2, h * 0.87); x.lineTo(w / 2, h * 0.04); x.stroke();
};
function monstera(k) {
  k.lathe([[0.001, 0], [0.12, 0.001], [0.134, 0.012], [0.158, 0.13], [0.168, 0.262], [0.17, 0.288], [0.164, 0.294], [0.156, 0.288], [0.152, 0.25]], k.c, 0, 0, 0); k.cyl(0.153, 0.153, 0.01, 0, 0.255, 0, M('carpet', '#3b2c24')); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + Math.sqrt(i / 26) * 0.112; dab(k, 0.008 + rnd(i) * 0.007, Math.sin(a) * r, 0.267, Math.cos(a) * r, M('carpet', '#4a382c'), 1, 0.6, 1); }
  const mat = leafPaint('monstera', monsteraPic, monsteraCut), geos = [leafGeo('mon0', 0.15, 0.2, 0.75, 0.05), leafGeo('mon1', 0.15, 0.34, 1.05, 0.07), leafGeo('mon2', 0.15, 0.12, 0.5, 0.04)], stem = M('matte', '#5f7f4a');
  for (let i = 0; i < 12; i++) { const f = i / 11, a = i * 2.4 + 0.5; frond(k, geos[i % 3], mat, a, 0.075 + f * 0.135, 1.02 - f * 0.47 + (i % 3) * 0.025, 0.262, 0.36 - f * 0.05 + (i % 2) * 0.025, 1.95 + f * 0.35 - (i % 3) * 0.1, 0.0052, stem, (rnd(i + 4) - 0.5) * 0.5); }
  // まだ巻いている新しい葉
k.tube([[0.004, 0.262, 0], [0.02, 0.6, 0.03], [0.03, 0.86, 0.05]], 0.0045, stem); k.add(sheet('monroll', (u, v) => { const a = u * 6.28319, q = 0.0008 + 0.0105 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.1)), 0.8) * (1 - v * 0.35); return [0.03 + v * 0.018 + v * v * 0.02 + Math.sin(a) * q, 0.85 + v * 0.2, 0.05 + v * 0.012 + Math.cos(a) * q]; }, 14, 20, 0.05, 0.2), paint(M('matte', '#86a958')), 0, 0, 0);
}

// ---------- すいかペペロミア ----------
const pepShape = (x, w, h) => { x.beginPath(); x.moveTo(0.5 * w, 0.985 * h); x.bezierCurveTo(0.14 * w, 1.0 * h, -0.03 * w, 0.72 * h, 0.05 * w, 0.46 * h); x.bezierCurveTo(0.12 * w, 0.24 * h, 0.36 * w, 0.17 * h, 0.5 * w, 0.01 * h); x.bezierCurveTo(0.64 * w, 0.17 * h, 0.88 * w, 0.24 * h, 0.95 * w, 0.46 * h); x.bezierCurveTo(1.03 * w, 0.72 * h, 0.86 * w, 1.0 * h, 0.5 * w, 0.985 * h); x.closePath(); };
const pepPic = (x, w, h) => {
  x.fillStyle = '#b4cbb0'; x.fillRect(0, 0, w, h); x.lineCap = 'round';
  for (let k = -4; k <= 4; k++) { const s = Math.sign(k), q = Math.abs(k); for (const [c, t] of [['#5b8a62', 34], ['#2f5f42', 22]]) { x.strokeStyle = c; x.lineWidth = t - q * 2.2; x.beginPath(); x.moveTo(0.5 * w, 0.7 * h); x.bezierCurveTo((0.5 + k * 0.1) * w, (0.72 + (q > 2 ? (q - 2) * 0.13 : 0)) * h, (0.5 + s * (0.06 + q * 0.125)) * w, (0.5 + (q > 2 ? 0.14 : 0)) * h, (0.5 + k * 0.035) * w, (0.06 + q * 0.055) * h); x.stroke(); } }
  for (const s of [-1, 1]) { x.strokeStyle = '#2f5f42'; x.lineWidth = 16; x.beginPath(); x.moveTo(0.5 * w, 0.7 * h); x.quadraticCurveTo((0.5 + s * 0.12) * w, 0.95 * h, (0.5 + s * 0.3) * w, 0.93 * h); x.stroke(); }
  pepShape(x, w, h); x.strokeStyle = '#3d6b4a'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#7d5a4c'; x.beginPath(); x.arc(0.5 * w, 0.7 * h, 9, 0, 7); x.fill();
};
function peperomia(k) {
  k.lathe([[0.001, 0], [0.078, 0.001], [0.088, 0.006], [0.092, 0.017], [0.088, 0.017], [0.08, 0.009], [0.001, 0.008]], k.c, 0, 0, 0); k.lathe([[0.001, 0.009], [0.05, 0.009], [0.055, 0.013], [0.069, 0.082], [0.07, 0.084], [0.077, 0.085], [0.0785, 0.106], [0.0755, 0.109], [0.071, 0.106], [0.069, 0.09]], k.c, 0, 0, 0); k.cyl(0.0695, 0.0695, 0.006, 0, 0.092, 0, M('carpet', '#3b2c24'));
  const mat = leafPaint('pep', pepPic, (x, w, h) => { pepShape(x, w, h); x.fill(); }), geos = [leafGeo('pep0', 0.3, 0.12, 0.7, 0.03), leafGeo('pep1', 0.3, 0.22, 0.95, 0.05)], stem = M('matte', '#8d4a44');
  for (let i = 0; i < 17; i++) { const f = i / 16, a = i * 2.4; frond(k, geos[i % 2], mat, a, 0.017 + f * 0.069, 0.232 - f * f * 0.098 + rnd(i) * 0.008, 0.096, 0.056 + Math.min(1, f * 3) * 0.013 + rnd(i + 3) * 0.008, 1.72 + f * 0.5 + rnd(i + 8) * 0.2, 0.0014, stem, (rnd(i + 1) - 0.5) * 0.6); }
}

// ---------- サボテン ----------
// ひだのある体。prof(v) = [半径, 高さ]
const ribAt = (N, prof) => (a, v) => { const [r, y] = prof(v), q = r * (1 - 0.2 * Math.pow(Math.abs(Math.sin(N * a / 2)), 0.85)); return [Math.sin(a) * q, y, Math.cos(a) * q]; };
function cactusBody(k, key, N, prof, rows, len, x, y, z, col, lean = 0) {
  const at = ribAt(N, prof), g = k.sub(x, y, z, 0, 0.3); g.g.rotation.z = lean;
  g.add(cached(geoCache, 'cactus' + key, () => { const m = sheet('cactus' + key, (u, v) => at(u * 6.28319, v), N * 6, 22, 0.4, 0.3).clone(); return smooth(m); }), paint(col), 0, 0, 0);
  g.add(cached(geoCache, 'spine' + key, () => { const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c), V = (p, d, s) => p.map((q, i) => q + d[i] * s);
    for (let n = 0; n < N; n++) for (let j = 0; j < rows; j++) { const a = n / N * 6.28319, v = 0.1 + (j + (n % 2) * 0.5) / rows * 0.86, p = at(a, v), e = at(a, Math.min(0.999, v + 0.01)), up = vnorm(vadd(e, p, -1)), side = [Math.cos(a), 0, -Math.sin(a)], out = vnorm(vcross(side, up)).map(q => q), o = vdot(out, [Math.sin(a), 0.2, Math.cos(a)]) < 0 ? out.map(q => -q) : out;
      for (let s = 0; s < 8; s++) { const t = s / 7 * 6.28319, w = s === 7 ? 0 : 1, d = vnorm(vadd(vadd(o.map(q => q * (w ? 0.75 : 1)), side, Math.cos(t) * w), up, Math.sin(t) * w)), l = len * (w ? 0.75 + rnd(n * 7 + j * 3 + s) * 0.4 : 1.35), b = vnorm(vcross(d, up)), c = vcross(d, b), r = 0.00055, A = V(p, b, r), B = V(V(p, b, -r * 0.5), c, r * 0.87), C = V(V(p, b, -r * 0.5), c, -r * 0.87), T = V(p, d, l); tri(A, B, T); tri(B, C, T); tri(C, A, T); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); q.computeVertexNormals(); return q; }), cached(matCache, 'spinepaint' + REAL, () => { const q = new THREE.MeshStandardMaterial({ color: '#efe3bd', roughness: 0.7, side: THREE.DoubleSide }); q.userData.env = 1; realMats.push(q); return q; }), 0, 0, 0);
  return g;
}
const column = (R, H) => v => { const cap = R * 1.05, c = 0.8, f = Math.max(0, (v - c) / (1 - c)) * 1.5708; return [R * (0.8 + 0.2 * Math.min(1, v * 5)) * Math.cos(f) + 0.0004, v > c ? H - cap + cap * Math.sin(f) : v / c * (H - cap)]; };
const barrel = (R, H) => v => { const a = -0.95 + v * 2.5208; return [R * Math.cos(a) + 0.0004, H * (Math.sin(a) + 0.8134) / 1.8134]; };
function cacti(k) {
  k.lathe([[0.001, 0], [0.07, 0.001], [0.082, 0.007], [0.1, 0.038], [0.106, 0.07], [0.1065, 0.076], [0.102, 0.079], [0.098, 0.075], [0.096, 0.06]], k.c, 0, 0, 0); k.cyl(0.097, 0.097, 0.008, 0, 0.059, 0, M('carpet', '#a58f70'));
  for (let i = 0; i < 120; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 120) * 0.094; dab(k, 0.0045 + rnd(i) * 0.0035, Math.sin(a) * r, 0.0685, Math.cos(a) * r, M('matte', ['#b7a384', '#8f8170', '#cfc2a6', '#a3785c'][Math.floor(rnd(i + 40) * 4)]), 1, 0.7, 1.15); }
  cactusBody(k, 'tall', 11, column(0.0345, 0.235), 15, 0.0105, -0.034, 0.066, -0.026, M('matte', '#5d7f58'), 0.02); cactusBody(k, 'mid', 9, column(0.021, 0.118), 10, 0.008, 0.012, 0.066, -0.052, M('matte', '#6c8a55'), -0.07);
  const b = cactusBody(k, 'round', 15, barrel(0.0425, 0.074), 9, 0.013, 0.037, 0.062, 0.022, M('matte', '#54764c'));
  // 花
  for (const [x, z, s] of [[0.004, 0.006, 1], [-0.014, -0.002, 0.7]]) { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = (i + r * 0.5) * 0.698, p = b.add(pebble, paint(M('matte', r ? '#e58fa0' : '#d4637c')), x + Math.sin(a) * 0.0068 * s * (1 - r * 0.35), 0.078 + r * 0.0018, z + Math.cos(a) * 0.0068 * s * (1 - r * 0.35)); p.scale.set(0.0024 * s, 0.0016 * s, 0.0064 * s); p.rotation.set(-0.55 - r * 0.35, a, 0, 'YXZ'); } dab(b, 0.0026 * s, x, 0.0805, z, M('matte', '#ecc75a')); }
  cactusBody(k, 'baby', 11, barrel(0.0185, 0.031), 5, 0.007, -0.02, 0.063, 0.052, M('matte', '#6c8a55'));
}

// ---------- こたつ ----------
function kotatsu2(k) {
  k.box(1.5, 0.014, 1.5, 0, 0, 0, k.c3, 0.006); const prof = new THREE.SplineCurve([[0.36, 0.366], [0.405, 0.364], [0.436, 0.338], [0.462, 0.27], [0.492, 0.18], [0.535, 0.098], [0.6, 0.056], [0.67, 0.046], [0.715, 0.04], [0.733, 0.027], [0.722, 0.013]].map(p => new THREE.Vector2(...p)));
  k.add(cached(geoCache, 'kotatsu2', () => { const pts = prof.getPoints(60); const g = smooth(sheet('kotatsu2', (u, v) => {
    const a = u * 6.28319 - 0.5, c = Math.cos(a), s = Math.sin(a), q = pts[Math.round(v * 60)], e = 9 - 4.4 * v, n = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e), corner = Math.pow(Math.abs(Math.sin(2 * a)), 4), on = ramp(0.12, 0.5, v) * (1 - ramp(0.86, 1, v) * 0.6), nz = fbm(c * 3 + 20, s * 3 + 20, 999, 999, 2, 410) - 0.5;
    const f = (Math.sin(a * 22 + nz * 9) * (0.004 + 0.013 * corner) + Math.sin(a * 9 + nz * 14) * 0.007) * on + nz * 0.022 * on, R = Math.min(0.745, q.x + f), lift = v > 0.55 && v < 0.97 ? Math.max(0, f) * 0.55 + (fbm(c * R * 9 + 30, s * R * 9 + 30, 999, 999, 3, 420) - 0.45) * 0.02 : 0;
    return [c * n * R, Math.max(0.013, q.y + lift), s * n * R]; }, 260, 60, 4.8, 0.66).clone()); const L = [0.36]; for (let i = 1; i <= 60; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); /* 柄は1枚の四角い布として貼る */ const p = g.attributes.position, uv = g.attributes.uv, at = i => Math.round(uv.getX(i) / 0.66 * 60); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), m = L[at(i)] / Math.max(0.01, Math.max(Math.abs(x), Math.abs(z))); uv.setXY(i, x * m, -z * m); } return g; }), cached(matCache, 'kotatsu2' + paint(k.c).uuid, () => { const q = paint(k.c), m = q.clone(); m.side = THREE.DoubleSide; m.onBeforeCompile = q.onBeforeCompile; m.customProgramCacheKey = q.customProgramCacheKey; if (REAL) { m.userData = { ...q.userData }; realMats.push(m); } return m; }), 0, 0, 0);
  k.box(0.76, 0.012, 0.76, 0, 0.356, 0, k.c, 0.005);
  const top = varnish(k.c2, 0.3); k.box(0.84, 0.03, 0.84, 0, 0.37, 0, k.c2, 0.011).material = top; for (const s of [-1, 1]) { k.box(0.78, 0.002, 0.003, 0, 0.4, s * 0.375, shade(k.c2, -0.3), 0.0004); k.box(0.003, 0.002, 0.753, s * 0.3885, 0.4, 0, shade(k.c2, -0.3), 0.0004); }
}

// ---------- ノートパソコン ----------
Object.assign(ART, {
  desktop: (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#93b3c9'); g.addColorStop(0.5, '#ecd2b8'); g.addColorStop(1, '#d99a7c'); x.fillStyle = g; x.fillRect(0, 0, w, h); ['#a98a92', '#7c6a82', '#4d4d68'].forEach((c, l) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * w, h * (0.56 + l * 0.12 + Math.sin(i * 0.31 + l * 2) * 0.05 + Math.sin(i * 0.83 + l) * 0.018)); x.lineTo(w, h); x.fill(); });
    x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, w, h * 0.036); x.shadowColor = 'rgba(30,20,40,.45)'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.fillStyle = '#fbf9f4'; x.beginPath(); x.roundRect(w * 0.13, h * 0.12, w * 0.55, h * 0.68, 12); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(w * 0.6, h * 0.22, w * 0.28, h * 0.42, 12); x.fill(); x.shadowColor = 'transparent';
    ['#e0695a', '#e6b84e', '#6fb36a'].forEach((c, i) => { for (const [X, Y] of [[0.15, 0.155], [0.62, 0.255]]) { x.fillStyle = c; x.beginPath(); x.arc(w * X + i * 20, h * Y, 6, 0, 7); x.fill(); } }); x.fillStyle = '#ece6da'; x.fillRect(w * 0.13, h * 0.19, w * 0.13, h * 0.59); x.fillStyle = '#4a4550'; x.fillRect(w * 0.29, h * 0.235, w * 0.16, h * 0.024); for (let i = 0; i < 12; i++) { x.fillStyle = '#a9a39c'; x.fillRect(w * 0.29, h * (0.3 + i * 0.038), w * (i % 4 === 3 ? 0.14 : 0.26 + rnd(i) * 0.03), h * 0.011); } for (let i = 0; i < 6; i++) { x.fillStyle = i === 1 ? '#c98a6c' : '#c3bbae'; x.fillRect(w * 0.145, h * (0.23 + i * 0.05), w * (0.06 + rnd(i) * 0.035), h * 0.014); }
    const p = x.createLinearGradient(0, h * 0.3, 0, h * 0.62); p.addColorStop(0, '#8fb0a4'); p.addColorStop(1, '#e8d6ae'); x.fillStyle = p; x.fillRect(w * 0.612, h * 0.295, w * 0.256, h * 0.325); x.fillStyle = '#f6eccf'; x.beginPath(); x.arc(w * 0.79, h * 0.4, 26, 0, 7); x.fill(); x.fillStyle = '#5b7d6e'; x.beginPath(); x.moveTo(w * 0.612, h * 0.62); x.quadraticCurveTo(w * 0.7, h * 0.42, w * 0.868, h * 0.56); x.lineTo(w * 0.868, h * 0.62); x.fill();
    x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.roundRect(w * 0.31, h * 0.875, w * 0.38, h * 0.095, 14); x.fill(); ['#5a86b0', '#e0895a', '#6fa37a', '#c9607a', '#8a78b8', '#e2b850', '#54606c'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.roundRect(w * 0.325 + i * w * 0.0515, h * 0.89, h * 0.066, h * 0.066, 9); x.fill(); }); },
});
const KEYROWS = [[...Array(14).fill('')].map((_, i) => [i === 13 ? 1.5 : 1, i ? i < 13 ? 'F' + i : '' : 'esc']), [...'`1234567890-='].map(c => [1, c]).concat([[1.5, 'del']]), [[1.5, 'tab'], ...[...'QWERTYUIOP[]'].map(c => [1, c]), [1, '\\']], [[1.75, 'caps'], ...[...'ASDFGHJKL;\''].map(c => [1, c]), [1.75, 'enter']], [[2.25, 'shift'], ...[...'ZXCVBNM,./'].map(c => [1, c]), [2.25, 'shift']], [[1, 'fn'], [1, 'ctrl'], [1, 'alt'], [1.25, ''], [5, ''], [1.25, ''], [1, 'alt'], [1, '←'], [1, '↓'], [1, '→']]];
const KU = 0.0187, KW = 14.5 * KU, KD = KU * 5.6; // 1キーの幅、キーボード全体
const eachKey = fn => { let z = 0; KEYROWS.forEach((row, r) => { let x = 0; const d = r ? 1 : 0.6; for (const [w, t] of row) { fn(x * KU, z * KU, w * KU, d * KU, t); x += w; } z += d; }); };
function laptop2(k) {
  const W = 0.318, D = 0.222, plate = (w, d, r, t, key) => cached(geoCache, 'plate' + key, () => { const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, 1.5708); s.absarc(-a, b, r, 1.5708, 3.1416); s.absarc(-a, -b, r, 3.1416, 4.7124); s.absarc(a, -b, r, 4.7124, 6.2832); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: t - 0.002, bevelEnabled: true, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, 0.001); }), dark = M('matte', '#1b1c1f');
  const B = k.c;
  k.add(plate(W, D, 0.011, 0.0105, 'base'), paint(B), 0, 0.0125, 0.034).rotation.x = Math.PI / 2; for (const x of [-0.13, 0.13]) for (const z of [-0.05, 0.12]) k.cyl(0.006, 0.006, 0.002, x, 0, z, dark);
  // キーボード
  const y = 0.0126, z0 = -0.054, x0 = -KW / 2; k.box(KW + 0.004, 0.0004, KD + 0.004, 0, y - 0.0002, z0 + KD / 2, dark, 0.0001);
  k.add(cached(geoCache, 'keys', () => { const P = [], N = [], U = []; eachKey((x, z, w, d) => { const b = new THREE.BoxGeometry(w - 0.0024, 0.0013, d - 0.0024).toNonIndexed(), p = b.attributes.position, n = b.attributes.normal; for (let i = 0; i < p.count; i++) { const X = p.getX(i) * (p.getY(i) > 0 ? 0.97 : 1) + x + w / 2, Z = p.getZ(i) * (p.getY(i) > 0 ? 0.97 : 1) + z + d / 2; P.push(X, p.getY(i) + 0.00085, Z); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(X / KW, 1 - Z / KD); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; }),
    picturePaint('keys', 1450, 560, (c, w, h) => { c.fillStyle = '#26282c'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9dade'; c.textAlign = 'center'; c.textBaseline = 'middle'; eachKey((x, z, kw, kd, t) => { c.font = `500 ${t.length > 1 ? 21 : 34}px Arial, sans-serif`; c.fillText(t, (x + kw / 2) / KW * w, (z + kd / 2) / KD * h); }); }, { roughness: 0.65 }), x0, y, z0);
  k.box(0.112, 0.0005, 0.07, 0, y, 0.102, shade(B, -0.18), 0.0002); k.box(0.11, 0.0012, 0.068, 0, y, 0.102, shade(B, 0.04), 0.0002); k.box(0.05, 0.0012, 0.0022, 0, 0.0108, 0.1451, shade(B, -0.3), 0.0004);
  // 画面のふた
  const s = k.sub(0, 0.0125, -0.0775, -0.32); k.rod([-0.12, 0.0115, -0.0765], [0.12, 0.0115, -0.0765], 0.0046, dark); s.add(plate(W, 0.208, 0.011, 0.0052, 'lid'), paint(B), 0, 0.106, -0.0052);
  s.add(plate(W - 0.005, 0.203, 0.009, 0.0022, 'bezel'), paint(M('matte', '#141416')), 0, 0.106, -0.0014); s.add(plainPlane(0.3, 0.1875), k.photo(0.3, 0.1875, true) || program('desktop'), 0, 0.1075, 0.0011); s.disc(0.0014, 0.0003, 0, 0.2045, 0.0009, M('gloss', '#2b3440'));
  s.disc(0.013, 0.0006, 0, 0.11, -0.0053, shade(B, 0.25));
}

joinCatalog({
  dbooks: { fill: '下の本以外', group: 'small', name: '本とめがね', small: true, w: 0.26, d: 0.2, h: 0.16, m: 'fabric', rc: '#33485c', build: books },
  dmonstera: { group: 'small', name: 'モンステラ', w: 0.88, d: 0.82, h: 1.13, hit: true, m: 'matte', rc: '#e4ddcf', build: monstera },
  dpeperomia: { group: 'small', name: 'すいかペペロミア', small: true, w: 0.27, d: 0.27, h: 0.27, m: 'concrete', rc: '#b77f65', build: peperomia },
  dcactus: { group: 'small', name: 'サボテンの鉢', small: true, w: 0.22, d: 0.22, h: 0.31, m: 'matte', rc: '#dcd3c2', build: cacti },
  dlaptop: { photo: true, screen: true, group: 'tech', name: '薄型ノートPC', small: true, w: 0.34, d: 0.3, h: 0.22, m: 'matte', rc: '#c3c6c9', build: laptop2 },
}, 'modern');
joinCatalog({
  dkotatsu: { group: 'desk', name: 'ふかふかのこたつ', w: 1.5, d: 1.5, h: 0.4, top: 0.4, m: 'wagara', rc: '#7d2a32', two: ['ふとん', '天板', M('wood', '#8a5a3c'), WOOD], three: ['敷きもの', M('carpet', '#d3c6ad'), FABRIC], build: kotatsu2 },
}, 'japan');
