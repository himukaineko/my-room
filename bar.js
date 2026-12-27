// バーカウンター、ハイスツール、タブレット、いす用のクッション。約束ごとは modern.js と同じ

// 細いひもや、えりのふち。n:こまかさ
const himo = (k, pts, r, col, closed = false, n = pts.length * 4) => k.add(cached(geoCache, ['himo', pts.join(), r, closed, n].join('/'), () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed, n > 99 ? 'centripetal' : 'catmullrom', 0.4), n, r, 6, closed)), paint(col), 0, 0, 0);
// ---------- バーカウンター ----------
// 前(+z)が座る側。天板が 25cm ほど張り出していて、スツールが半分入る。後ろは棚
// 棚の中の小さな物は、面を少なくして軽くする
const smallLathe = (k, pts, mat, x, y, z) => k.add(cached(geoCache, 'slathe' + pts.join(), () => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(pts.length * 3), 18), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.6, uv.getY(i) * 0.4); return g; }), mat, x, y, z);
const wineGlass = (k, x, y, z) => { // ふせて置いたグラス
  smallLathe(k, [[0.027, 0], [0.0335, 0.02], [0.034, 0.045], [0.022, 0.068], [0.004, 0.078], [0.0035, 0.125], [0.006, 0.133], [0.03, 0.137]], GLASS, x, y, z).castShadow = false;
};
function bottle(k, x, y, z, h, r, col, label) {
  smallLathe(k, [[0.001, 0], [r * 0.96, 0.001], [r, 0.012], [r, h * 0.5], [r * 0.97, h * 0.6], [r * 0.45, h * 0.73], [r * 0.36, h * 0.8], [r * 0.36, h * 0.97], [r * 0.4, h], [0.001, h]], paint(col), x, y, z);
  k.cyl(r * 1.015, r * 1.015, h * 0.24, x, y + h * 0.16, z, M('matte', label)); k.cyl(r * 0.44, r * 0.42, h * 0.1, x, y + h * 0.905, z, M('metal', '#c9a262'));
}
function barCounter(k) {
  if (k.pose === 'hosoi') { // 鉄の脚と天板だけ
    k.box(1.5, 0.042, 0.45, 0, 0.938, 0, k.c2, 0.006);
    for (const s of [-1, 1]) { for (const z of [-1, 1]) k.box(0.032, 0.938, 0.032, s * 0.66, 0, z * 0.18, k.c, 0.003); for (const y of [0, 0.906]) k.box(0.032, 0.032, 0.36, s * 0.66, y, 0, k.c, 0.003); k.box(0.028, 0.028, 0.34, s * 0.66, 0.2, 0, k.c, 0.003); }
    k.box(1.3, 0.028, 0.028, 0, 0.2, 0, k.c, 0.003); k.box(1.3, 0.03, 0.028, 0, 0.907, -0.17, k.c, 0.003); k.box(1.3, 0.03, 0.028, 0, 0.907, 0.17, k.c, 0.003); return;
  }
  k.box(1.5, 0.045, 0.55, 0, 0.935, 0, k.c2, 0.012); k.box(1.46, 0.03, 0.31, 0, 0.905, -0.115, shade(k.c, -0.04), 0.006);
  k.box(1.42, 0.07, 0.25, 0, 0, -0.14, shade(k.c, -0.1), 0.003); // 足もとは少し引っこめる
  k.box(1.44, 0.84, 0.02, 0, 0.068, -0.012, k.c, 0.002); for (const x of [-0.71, 0, 0.71]) k.box(0.022, 0.84, 0.25, x, 0.068, -0.145, k.c, 0.002); for (const y of [0.068, 0.46]) k.box(1.4, 0.022, 0.245, 0, y, -0.143, shade(k.c, 0.03), 0.002);
  for (let i = 0; i < 3; i++) { // 前の板。枠と、ふくらんだ鏡板
    const x = (i - 1) * 0.48; for (const s of [-1, 1]) { k.box(0.055, 0.84, 0.014, x + s * 0.2125, 0.068, 0.004, k.c, 0.003); k.box(0.37, s > 0 ? 0.06 : 0.1, 0.014, x, s > 0 ? 0.848 : 0.068, 0.004, k.c, 0.003); }
    k.box(0.33, 0.64, 0.012, x, 0.188, 0.001, shade(k.c, 0.03), 0.006); k.box(0.27, 0.58, 0.012, x, 0.218, 0.004, k.c, 0.005);
  }
  k.rod([-0.7, 0.2, 0.072], [0.7, 0.2, 0.072], 0.0135, BRASS); for (const x of [-0.7, 0.7]) k.ball(0.019, x, 0.2, 0.072, BRASS); // 足をのせる棒
  for (const x of [-0.48, 0, 0.48]) { k.rod([x, 0.2, 0.008], [x, 0.2, 0.072], 0.008, BRASS); k.disc(0.022, 0.006, x, 0.2, 0.013, BRASS); }
  // 棚の中。後ろから見える
  const z = -0.17; [[-0.62, 0.29, 0.036, '#1f3527', '#e9dfc6'], [-0.53, 0.26, 0.04, '#6b3a17', '#d9c08a'], [-0.43, 0.3, 0.035, '#20242c', '#b9473a'], [-0.34, 0.24, 0.042, '#8a5a24', '#efe8d8'], [-0.24, 0.28, 0.036, '#2f4a3a', '#d8d2c4']].forEach(([x, h, r, c, l]) => bottle(k, x, 0.482, z, h, r, M('gloss', c), l));
  for (let i = 0; i < 6; i++) wineGlass(k, 0.13 + i * 0.095, 0.482, z + (i % 2 ? 0.045 : -0.035));
  for (let i = 0; i < 5; i++) smallLathe(k, [[0.001, 0], [0.05, 0.001], [0.085, 0.013], [0.083, 0.016], [0.05, 0.006], [0.001, 0.005]], bothSides(M('gloss', '#f1ede4')), 0.2, 0.09 + i * 0.008, z);
  smallLathe(k, [[0.001, 0], [0.06, 0.001], [0.082, 0.07], [0.09, 0.17], [0.094, 0.175], [0.086, 0.168], [0.076, 0.07], [0.055, 0.012], [0.001, 0.01]], bothSides(STEEL), 0.48, 0.09, z); // アイスペール
  k.box(0.42, 0.2, 0.2, -0.36, 0.09, z + 0.005, M('wood', '#b98a58'), 0.004); for (const s of [-1, 1]) k.box(0.1, 0.018, 0.004, -0.36, s > 0 ? 0.24 : 0.12, z - 0.097, shade(M('wood', '#b98a58'), -0.12), 0.001);
}

// ---------- ハイスツール ----------
// 平らなクッションを、x の両はしが前へ来るように丸める
const bentPuff = (w, h, d, R) => cached(geoCache, ['bent', w, h, d, R].join(), () => { const g = puffGeo(w, h, d, { r: d * 0.48, dep: 0.003, axis: 'z', soft: 0.002, pow: 0.3 }).clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / R, q = R - p.getZ(i); p.setX(i, Math.sin(a) * q); p.setZ(i, R - Math.cos(a) * q); } return smooth(g); });
function highStool(k) {
  const leg = (y, s = 1) => s * (0.1 + 0.052 * (1 - y / 0.68)); // 4本の脚は、下へ行くほどひらく
  for (const x of [-1, 1]) for (const z of [-1, 1]) { k.rod([leg(0.004, x), 0.004, leg(0.004, z)], [leg(0.68, x), 0.68, leg(0.68, z)], 0.0105, k.c2); k.cyl(0.014, 0.014, 0.008, leg(0, x), 0, leg(0, z), M('matte', '#1b1b1d')); }
  ringTo(k, leg(0.25) * Math.SQRT2, 0.0085, 0.25, k.c2); k.box(0.215, 0.012, 0.215, 0, 0.67, 0, k.c2, 0.004);
  if (k.pose === 'se') {
    k.puff(0.37, 0.05, 0.36, 0, 0.678, 0, k.c, { r: 0.024, dep: 0.006, soft: 0.003, pow: 0.3 });
    k.add(bentPuff(0.4, 0.13, 0.036, 0.21), paint(k.c), 0, 0.885, -0.185); for (const s of [-1, 1]) k.tube([[s * 0.09, 0.672, -0.1], [s * 0.09, 0.676, -0.165], [s * 0.09, 0.72, -0.197], [s * 0.09, 0.9, -0.196]], 0.0085, k.c2);
    return;
  }
  k.cyl(0.183, 0.176, 0.016, 0, 0.68, 0, k.c2); k.lathe([[0.001, 0.0375], [0.09, 0.037], [0.15, 0.034], [0.18, 0.024], [0.187, 0.01], [0.18, 0], [0.001, 0]], k.c, 0, 0.692, 0); ringTo(k, 0.186, 0.0032, 0.7, shade(k.c, -0.1), 'fuchi');
}

// ---------- タブレット ----------
const TAB = { w: 0.248, d: 0.179, t: 0.0066 };
const roundPlate = (w, d, r, t) => cached(geoCache, ['rplate', w, d, r, t].join(), () => { const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, 1.5708); s.absarc(-a, b, r, 1.5708, 3.1416); s.absarc(-a, -b, r, 3.1416, 4.7124); s.absarc(a, -b, r, 4.7124, 6.2832); s.closePath(); const e = Math.min(0.001, t * 0.3); return meterUV(new THREE.ExtrudeGeometry(s, { depth: t - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, e)); });
Object.assign(ART, {
  paintapp: (x, w, h) => { // お絵かきの途中。夕焼けと猫
    x.fillStyle = '#d9dbe0'; x.fillRect(0, 0, w, h); const X = w * 0.12, Y = h * 0.13, W = w * 0.76, H = h * 0.79; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    const g = x.createLinearGradient(0, Y, 0, Y + H); [[0, '#6f7fb8'], [0.42, '#e59a8e'], [0.7, '#f7cf8d'], [1, '#f6e2b8']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(X, Y, W, H);
    x.fillStyle = '#fff1c9'; x.beginPath(); x.arc(X + W * 0.68, Y + H * 0.45, H * 0.15, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; for (const [a, b, c] of [[0.16, 0.2, 0.13], [0.27, 0.24, 0.16], [0.86, 0.16, 0.11], [0.78, 0.19, 0.12]]) { x.beginPath(); x.ellipse(X + W * a, Y + H * b, W * c, H * 0.028, 0, 0, 7); x.fill(); }
    [['#a77f9c', 0.7], ['#6d5f86', 0.8], ['#453f63', 0.89]].forEach(([c, y], i) => { x.fillStyle = c; x.beginPath(); x.moveTo(X, Y + H); for (let s = 0; s <= 40; s++) x.lineTo(X + W * s / 40, Y + H * (y + Math.sin(s * 0.17 * (i + 1) + i * 2) * 0.035)); x.lineTo(X + W, Y + H); x.fill(); });
    inkCat(x, X + W * 0.35, Y + H * 0.93, H * 0.52, '#2b2740', '#f7cf8d'); x.restore();
    x.fillStyle = '#34363d'; x.fillRect(0, 0, w, h * 0.075); x.fillStyle = '#c9ccd4'; for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(w * (0.025 + i * 0.045), h * 0.022, h * 0.032, h * 0.032, 6); x.fill(); }
    x.fillStyle = '#f7f7f9'; x.beginPath(); x.roundRect(w * 0.022, h * 0.2, w * 0.066, h * 0.56, 22); x.fill(); ['#8c919c', '#8c919c', '#4c7fd0', '#8c919c', '#8c919c'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 9; x.lineCap = 'round'; const y = h * (0.265 + i * 0.105); x.beginPath(); x.moveTo(w * 0.043, y + h * 0.022); x.lineTo(w * 0.067, y - h * 0.022); x.stroke(); });
    ['#2b2740', '#6d5f86', '#e59a8e', '#f7cf8d', '#fff1c9', '#6f7fb8'].forEach((c, i) => { x.fillStyle = c; x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.arc(w * 0.945, h * (0.24 + i * 0.098), h * 0.034, 0, 7); x.fill(); x.stroke(); });
  },
  recipe: (x, w, h) => { // パンケーキのレシピ
    x.fillStyle = '#fbf6ec'; x.fillRect(0, 0, w, h); const S = w * 0.5; x.fillStyle = '#9fc0b4'; x.fillRect(0, 0, S, h); x.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 7; i++) x.fillRect(i * S / 6 - S / 24, 0, S / 12, h);
    const cx = S / 2, e = (y, a, b, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, h * y, S * a, h * b, 0, 0, 7); x.fill(); }; e(0.76, 0.43, 0.125, '#7fa195'); e(0.74, 0.42, 0.12, '#ffffff'); e(0.735, 0.33, 0.085, '#ece6da');
    for (let i = 0; i < 4; i++) { const y = 0.7 - i * 0.068; e(y + 0.03, 0.285, 0.08, '#d99a4e'); e(y + 0.014, 0.287, 0.08, '#f4d79b'); e(y, 0.285, 0.078, '#c98238'); } e(0.494, 0.255, 0.066, '#d99348');
    x.fillStyle = '#a5561c'; x.beginPath(); x.ellipse(cx, h * 0.492, S * 0.17, h * 0.042, 0, 0, 7); x.fill(); for (const [a, l] of [[-0.13, 0.17], [0.03, 0.2], [0.145, 0.12]]) { x.beginPath(); x.roundRect(cx + S * a - S * 0.022, h * 0.49, S * 0.044, h * l, S * 0.022); x.fill(); }
    x.fillStyle = '#ffe88f'; x.save(); x.translate(cx, h * 0.462); x.rotate(-0.12); x.beginPath(); x.roundRect(-S * 0.065, -h * 0.035, S * 0.13, h * 0.06, 8); x.fill(); x.restore();
    x.fillStyle = '#4a3b33'; x.beginPath(); x.roundRect(w * 0.56, h * 0.11, w * 0.29, h * 0.055, 14); x.fill(); x.fillStyle = '#d9795d'; x.beginPath(); x.roundRect(w * 0.56, h * 0.195, w * 0.12, h * 0.026, 9); x.fill();
    for (let i = 0; i < 5; i++) { const y = h * (0.3 + i * 0.09); x.strokeStyle = '#d9795d'; x.lineWidth = 6; x.beginPath(); x.roundRect(w * 0.56, y, h * 0.042, h * 0.042, 8); x.stroke(); if (i < 2) { x.beginPath(); x.moveTo(w * 0.566, y + h * 0.02); x.lineTo(w * 0.574, y + h * 0.033); x.lineTo(w * 0.589, y + h * 0.006); x.stroke(); } x.fillStyle = i < 2 ? '#c9bfb2' : '#8c7d72'; x.beginPath(); x.roundRect(w * 0.615, y + h * 0.01, w * (0.2 + rnd(i + 4) * 0.12), h * 0.024, 8); x.fill(); }
    x.fillStyle = '#d9795d'; x.beginPath(); x.roundRect(w * 0.56, h * 0.8, w * 0.38, h * 0.09, 26); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.735, h * 0.822); x.lineTo(w * 0.735, h * 0.868); x.lineTo(w * 0.763, h * 0.845); x.fill();
  },
});
const tabletArt = art => cached(matCache, 'tablet' + art + REAL, () => { const t = canvasTexture(1024, 720, ART[art]); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setScalar(REAL ? 1.2 : 1) }); });
function tablet(k) {
  const { w, d, t } = TAB, face = (g, art) => { // 板の裏が z = 0、画面が +z
    g.add(roundPlate(w, d, 0.012, t), paint(k.c), 0, 0, 0); g.add(roundPlate(w - 0.003, d - 0.003, 0.0108, 0.0012), paint(M('gloss', '#101114')), 0, 0, t - 0.0006);
    g.add(plainPlane(0.23, 0.1617), k.photo(0.23, 0.1617, true) || tabletArt(art), 0, 0, t + 0.0009); g.disc(0.0014, 0.0003, 0, d / 2 - 0.0045, t + 0.0007, M('gloss', '#2b3440'));
  };
  if (k.pose === 'neru') { // ねかせて、ペンをそえる
    const g = k.sub(-0.008, 0.0045, 0, -Math.PI / 2); g.g.rotation.z = 0.05; k.add(roundPlate(w + 0.004, d + 0.004, 0.0135, 0.0045), paint(k.c2), -0.008, 0, 0).rotation.set(-Math.PI / 2, 0, 0.05); face(g, 'paintapp');
    const p = k.sub(0.095, 0.0168, 0.02, 0, 0.42), white = M('gloss', '#f4f3f0'); p.rod([0, 0, -0.072], [0, 0, 0.066], 0.0042, white); const tip = p.cyl(0.0042, 0.0009, 0.016, 0, 0, 0, white); tip.rotation.x = -Math.PI / 2; tip.position.set(0, 0, 0.074); p.rod([0, 0, -0.0605], [0, 0, -0.0585], 0.0044, BRASS); return;
  }
  const a = 0.36, g = k.sub(0, 0.006, 0.028, -a); // カバーを折って立てる
  g.box(w + 0.003, d + 0.002, 0.003, 0, 0, -0.0035, k.c2, 0.0012); const s = k.sub(0, 0.006, 0.028, -a); s.g.position.y += Math.cos(a) * d / 2; s.g.position.z -= Math.sin(a) * d / 2; face(s, 'recipe');
  k.box(w + 0.003, 0.004, 0.142, 0, 0, -0.037, k.c2, 0.0015); k.box(w + 0.003, 0.0085, 0.006, 0, 0.0025, 0.0385, k.c2, 0.002);
  const h = 0.118, y1 = 0.006 + Math.cos(a) * h, z1 = 0.022 - Math.sin(a) * h, y0 = 0.004, z0 = -0.104, L = Math.hypot(y1 - y0, z1 - z0), f = k.box(w + 0.003, L, 0.0032, 0, 0, 0, shade(k.c2, -0.03), 0.0012); f.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2); f.rotation.x = Math.atan2(z1 - z0, y1 - y0);
}

// ---------- いす用のクッション ----------
// いすにも床にも置ける。この上に猫やぬいぐるみも乗れる(game.js の pad)
const PADTOP = 0.045;
function padSquare(k) {
  const w = 0.366, e = w / 2 + 0.0005, r = 0.0265; k.puff(w, 0.057, w, 0, 0, 0, k.c, { r: 0.028, nx: 3, nz: 3, dep: 0.019, soft: 0.002, pow: 0.42 });
  const pts = []; for (const [a, sx, sz] of [[0, 1, 1], [1, -1, 1], [2, -1, -1], [3, 1, -1]]) for (let i = 0; i < 4; i++) { const t = (a + i / 3) * 1.5708; pts.push([sx * (e - r) + Math.cos(t) * r, 0.0275, sz * (e - r) + Math.sin(t) * r].map(v => +v.toFixed(4))); }
  himo(k, pts, 0.0042, k.c2, true, 260); // ふちのひも
  for (const x of [-1, 1]) for (const z of [-1, 1]) { dab(k, 0.0105, x * w / 6, 0.0405, z * w / 6, k.c2, 1, 0.5, 1); }
  for (const s of [-1, 1]) { const g = k.sub(s * 0.176, 0.024, -0.176, 0, s * 0.78); // 後ろの角の、結びひも
    for (const q of [-1, 1]) { g.tube([[0, 0, 0], [q * 0.016, 0.009, -0.004], [q * 0.029, 0.003, -0.006], [q * 0.016, -0.005, -0.006], [0, 0, -0.002]], 0.0026, k.c2); g.tube([[0, 0, -0.002], [q * 0.007, -0.009, -0.006], [q * 0.013, -0.02, -0.007]], 0.0026, k.c2); } g.ball(0.0052, 0, 0, -0.002, k.c2); }
}
function padRound(k) {
  const N = 16; k.add(sheet('padmaru', (u, v) => { const a = -u * 6.28319, t = v * Math.PI, c = Math.cos(t), s = Math.sin(t), R = 0.184 * Math.pow(Math.max(0, s), 0.42), rib = Math.abs(Math.sin(N * a / 2)), near = Math.min(1, R / 0.05), dip = 1 - 0.55 * Math.exp(-((R / 0.045) ** 2));
    const y = 0.0265 - Math.sign(c) * Math.pow(Math.abs(c), 0.5) * 0.0265 * (c < 0 ? dip * (1 - 0.36 * near * (1 - Math.pow(rib, 0.55))) : 1), q = R * (1 - 0.03 * (1 - rib)); return [Math.cos(a) * q, y, Math.sin(a) * q]; }, 128, 24, 1.1, 0.4), bothSides(k.c), 0, 0, 0);
  dab(k, 0.0155, 0, 0.0395, 0, k.c2, 1, 0.5, 1);
}
function padKnit(k) { // 太い毛糸を、丸くぐるぐる編んだもの
  const T = 0.0148; for (let i = 0; i < 7; i++) {
    const R = 0.008 + i * 0.0268, n = Math.max(5, Math.round(R * 6.283 / 0.024));
    k.add(cached(geoCache, 'padami' + i, () => { const g = new THREE.TorusGeometry(R, T, 10, n * 6), p = g.attributes.position; g.rotateX(Math.PI / 2); for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), a = Math.atan2(z, x), l = Math.hypot(x, z) || 1e-6, dr = l - R, y = p.getY(j), f = 0.8 + 0.24 * Math.pow(Math.abs(Math.sin(a * n / 2 + dr / T * 0.75 + i)), 0.6), q = Math.max(0, R + dr * f * 1.05); p.setXYZ(j, x / l * q, 0.0222 + y * f * 1.5, z / l * q); } g.computeVertexNormals(); return meterUV(smooth(g)); }), paint(i === 6 || i === 4 ? k.c2 : k.c), 0, 0, 0);
  }
}

joinCatalog({
  bcounter: { tinted: true, group: 'desk', name: 'バーカウンター', w: 1.5, d: 0.55, h: 0.98, top: 0.98, knee: true, m: 'wood', rc: '#6a4532', two: ['本体', '天板', M('wood', '#9a6b45'), WOOD], forms: { dosshiri: ['どっしり'], hosoi: ['すっきり'] }, build: barCounter },
  bstool: { group: 'desk', name: 'ハイスツール', w: 0.4, d: 0.4, h: 0.73, m: 'leather', rc: '#7a4a2e', two: ['座面', 'あし', IRON, ['#3f3a45', '#c9ced6', '#e0b45a']], forms: { maru: ['まる'], se: ['背もたれ'] }, deck: [0.36, 0.36, 0, 0, 0.728], top: 0.728, build: highStool },
  dtablet: { photo: true, screen: true, group: 'tech', name: 'タブレット', small: true, w: 0.26, d: 0.2, h: 0.18, hit: true, m: 'metal', rc: '#c3c6c9', two: ['本体', 'カバー', M('fabric', '#6f7f8f'), FABRIC], forms: { tatsu: ['立てる'], neru: ['ねかせる'] }, build: tablet },
}, 'modern');
joinCatalog({
  bcush: { small: true, cozy: true, pad: true, t0: 'desk', group: 'small', name: 'いす用クッション', w: 0.38, d: 0.38, h: 0.055, top: PADTOP, hit: true, m: 'fabric', rc: '#8c9a7b', two: ['クッション', 'ふちとひも', M('fabric', '#e9e2d2'), FABRIC], forms: { shikaku: ['四角'], maru: ['まる'], ami: ['毛糸'] }, build: k => (k.pose === 'maru' ? padRound : k.pose === 'ami' ? padKnit : padSquare)(k) },
}, 'country');
FORMS.bcounter = { dosshiri: CATALOG.bcounter, hosoi: { ...CATALOG.bcounter, d: 0.45, knee: false, m: 'matte', rc: '#232325', pal: ['#232325', ...FABRIC], two: ['フレーム', '天板', M('wood', '#9a6b45'), WOOD] } };
FORMS.bstool = { maru: CATALOG.bstool, se: { ...CATALOG.bstool, h: 0.95, w: 0.42, d: 0.42, deck: [0.34, 0.3, 0, 0.025, 0.725] } };
FORMS.dtablet = { tatsu: CATALOG.dtablet, neru: { ...CATALOG.dtablet, w: 0.27, d: 0.2, h: 0.03 } };
FORMS.bcush = { shikaku: { ...CATALOG.bcush }, maru: { ...CATALOG.bcush }, ami: { ...CATALOG.bcush, m: 'knit', rc: '#d8cbb0', pal: ['#d8cbb0', ...FABRIC], two: ['毛糸', 'しま', M('knit', '#a2543c'), FABRIC] } };
CATALOG.bcush.tinted = true; for (const f of Object.values(FORMS.bcush)) f.tinted = true;
