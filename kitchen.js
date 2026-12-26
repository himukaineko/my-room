// 作りこんだ黒電話とキッチン。大きさと色の部分は前と同じなので、置いてある物もそのまま入れかわる

// 輪切りを積んだ形。rings = [高さ, 横の半分, 奥の端, 手前の端]、p が大きいほど角ばる。inside = 上から下へ積んだ、内側を見せるくぼみ
const loftGeo = (key, rings, p, inside = false) => cached(geoCache, 'loft' + key, () => {
  const n = 72, pos = [], idx = [], pow = v => Math.sign(v) * Math.abs(v) ** (2 / p);
  for (const [y, hw, a, b] of rings) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; pos.push(pow(Math.cos(t)) * hw, y, (a + b) / 2 + pow(Math.sin(t)) * (b - a) / 2); }
  const tri = (a, b, c) => idx.push(a, c, b), m = rings.length;
  for (let r = 0; r < m - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = r * n; tri(q + i, q + j, q + n + i); tri(q + j, q + n + j, q + n + i); }
  const cap = (r, up) => { const [y, , a, b] = rings[r], c = pos.length / 3; pos.push(0, y, (a + b) / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = r * n; up ? tri(q + i, q + j, c) : tri(q + j, q + i, c); } }; cap(m - 1, true); if (!inside) cap(0, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos[i * 3] + pos[i * 3 + 2], pos[i * 3 + 1] * 1.3); return g;
});
// 平らな板を、形のとおりに切りぬく。厚みは +z
const cutPlate = (key, outline, holes, t, bevel = 0) => cached(geoCache, 'cut' + key, () => { const s = outline(); s.holes.push(...holes()); return meterUV(new THREE.ExtrudeGeometry(s, { depth: t - bevel * 2, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 28 }).translate(0, 0, bevel)); });
const roundRect = (w, h, r, x = 0, y = 0, S = THREE.Shape) => { const s = new S(), a = x - w / 2, b = y - h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0); s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2); s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; };
const flatArt = (k, key, w, h, x, y, z, px, extra) => { const m = k.add(cached(geoCache, 'art' + w + h, () => new THREE.PlaneGeometry(w, h)), picturePaint(key, px, Math.round(px * h / w), ART[key], extra), x, y, z); m.castShadow = false; return m; };

// ---------- 黒電話 ----------
const DIAL_AT = i => (57 + i * 29) * Math.PI / 180; // 1 が右上、左まわりに 0 まで
Object.assign(ART, {
  dialplate: (x, w) => { x.fillStyle = '#ece5d4'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(40,36,30,.35)'; x.lineWidth = w * 0.004; x.beginPath(); x.arc(w / 2, w / 2, w * 0.485, 0, 7); x.stroke(); x.fillStyle = '#1b1a19'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${w * 0.105}px "Helvetica Neue",Arial,sans-serif`; for (let i = 0; i < 10; i++) { const a = DIAL_AT(i); x.fillText((i + 1) % 10, w / 2 + Math.cos(a) * w * 0.3525, w / 2 - Math.sin(a) * w * 0.3525 + w * 0.006); } },
  dialcard: (x, w) => { x.fillStyle = '#f3eddd'; x.fillRect(0, 0, w, w); x.strokeStyle = '#a8372c'; x.lineWidth = w * 0.02; x.beginPath(); x.arc(w / 2, w / 2, w * 0.43, 0, 7); x.stroke(); x.fillStyle = '#26231f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${w * 0.15}px "Hiragino Sans","Yu Gothic",sans-serif`; x.fillText('火事 119', w / 2, w * 0.4); x.fillText('警察 110', w / 2, w * 0.61); },
});
// くるくる巻いたコード。path にそって、輪がならぶ
class CoilCurve extends THREE.Curve {
  constructor(path, r, turns) { super(); Object.assign(this, { path, r, turns }); }
  getPoint(t, out = new THREE.Vector3()) { const c = this.path.getPointAt(t), T = this.path.getTangentAt(t), N = V3(1, 0, 0).addScaledVector(T, -T.x).normalize(), B = V3(0, 0, 0).crossVectors(T, N), a = t * this.turns * Math.PI * 2, r = this.r * Math.min(1, t * 14 + 0.15, (1 - t) * 14 + 0.15); return out.copy(c).addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r); }
}
function blackPhone(k) {
  const dark = shade(k.c, REAL ? -0.03 : -0.06), RUB = M('matte', '#141415');
  for (const x of [-0.085, 0.085]) for (const z of [-0.078, 0.08]) k.cyl(0.009, 0.008, 0.006, x, 0, z, RUB);
  // すそが広がって、手前がななめに落ちる胴
  k.add(loftGeo('phonebase', [[0.004, 0.107, -0.097, 0.099], [0.007, 0.111, -0.101, 0.103], [0.012, 0.112, -0.102, 0.104], [0.0175, 0.112, -0.102, 0.104], [0.0195, 0.1105, -0.1005, 0.1025]], 4.5), paint(k.c), 0, 0, 0);
  k.add(loftGeo('phonebody', [[0.0185, 0.108, -0.098, 0.1], [0.022, 0.109, -0.099, 0.101], [0.026, 0.1075, -0.0985, 0.0985], [0.032, 0.103, -0.097, 0.0925], [0.045, 0.0945, -0.0935, 0.077], [0.06, 0.0865, -0.09, 0.059], [0.075, 0.0795, -0.0865, 0.041], [0.088, 0.0735, -0.083, 0.0254], [0.097, 0.069, -0.08, 0.0155], [0.102, 0.064, -0.076, 0.0085], [0.1045, 0.055, -0.068, 0.0005]], 4), paint(k.c), 0, 0, 0);
  // ダイヤル
  const d = k.sub(0, 0.0605, 0.0595, -0.876), R = 0.0335; d.lathe([[0.0515, -0.004], [0.0515, 0.003], [0.0495, 0.0052], [0.0475, 0.0045]], k.c, 0, 0, 0).rotation.x = Math.PI / 2;
  d.add(cached(geoCache, 'dialface', () => new THREE.CircleGeometry(0.0478, 64)), picturePaint('dialplate', 512, 512, ART.dialplate, { roughness: 0.35 }), 0, 0, 0.0035).castShadow = false;
  d.add(cutPlate('dialwheel', () => new THREE.Shape().absarc(0, 0, 0.0422, 0, Math.PI * 2), () => Array.from({ length: 10 }, (_, i) => new THREE.Path().absarc(Math.cos(DIAL_AT(i)) * R, Math.sin(DIAL_AT(i)) * R, 0.0072, 0, Math.PI * 2, true)), 0.0032, 0.0006), paint(k.c), 0, 0, 0.0062);
  d.disc(0.0195, 0.0035, 0, 0, 0.0105, STEEL); d.add(cached(geoCache, 'dialcard', () => new THREE.CircleGeometry(0.0172, 48)), picturePaint('dialcard', 256, 256, ART.dialcard, { roughness: 0.4 }), 0, 0, 0.0124).castShadow = false;
  const stop = -0.27, at = (r, z, o = 0) => [Math.cos(stop + o) * r, Math.sin(stop + o) * r, z]; d.tube([at(0.049, 0.004), at(0.0478, 0.0115), at(0.0425, 0.0142), at(0.034, 0.0128, 0.05), at(0.0305, 0.0105, 0.07)], 0.00165, STEEL);
  // 受話器をのせる腕と、押される金具
  const Z = -0.033; for (const s of [-1, 1]) {
    k.box(0.021, 0.013, 0.066, s * 0.047, 0.1, Z, k.c, 0.006); k.tube([[s * 0.047, 0.131, Z - 0.0275], [s * 0.047, 0.119, Z - 0.0245], [s * 0.047, 0.1115, Z - 0.014], [s * 0.047, 0.1095, Z], [s * 0.047, 0.1115, Z + 0.014], [s * 0.047, 0.119, Z + 0.0245], [s * 0.047, 0.131, Z + 0.0275]], 0.0056, k.c);
    for (const q of [-1, 1]) k.ball(0.0057, s * 0.047, 0.131, Z + q * 0.0275, k.c); k.cyl(0.0045, 0.0045, 0.014, s * 0.029, 0.103, Z, STEEL);
  }
  // 受話器。にぎる所は細く、両はしで耳と口のカップにつながる
  k.add(sheet('handset', (u, v) => { const x = (u - 0.5) * 0.196, e = Math.abs(u - 0.5) * 2, f = e ** 3.2, a = v * Math.PI * 2, y = 0.1305 - f * 0.006 + (1 - e * e) * 0.0025, ry = 0.0098 + f * 0.0045, rz = 0.0128 + f * 0.0075; return [x, y + Math.sin(a) * ry, Z - Math.cos(a) * rz]; }, 40, 28, 0.2, 0.08), paint(k.c), 0, 0, 0);
  for (const s of [-1, 1]) {
    const c = k.sub(s * 0.0965, 0.1185, Z); c.g.rotation.z = s * 0.2; c.lathe([[0.0005, 0.0262], [0.011, 0.0255], [0.0205, 0.0215], [0.0262, 0.0145], [0.0283, 0.0065], [0.0285, 0.003]], k.c, 0, 0, 0); c.lathe([[0.0285, 0.0024], [0.0302, 0.0012], [0.0306, -0.003], [0.0285, -0.0072], [0.019, -0.0088], [0.0005, -0.007]], dark, 0, 0, 0);
    for (let i = 0; i < 7; i++) { const a = i * 1.0472, r = i ? 0.0085 : 0; c.cyl(0.0017, 0.0017, 0.0012, Math.cos(a) * r, -0.0092, Math.sin(a) * r, RUB); }
  }
  // 受話器のコードと、壁へのびる線
  k.add(cached(geoCache, 'phonecoil', () => new THREE.TubeGeometry(new CoilCurve(new THREE.CatmullRomCurve3([[-0.106, 0.112, Z], [-0.1165, 0.09, Z + 0.012], [-0.1205, 0.05, Z + 0.028], [-0.1212, 0.018, Z + 0.024], [-0.1212, 0.0086, Z + 0.002], [-0.1205, 0.0086, Z - 0.03], [-0.108, 0.0086, Z - 0.058], [-0.084, 0.0115, Z - 0.066]].map(p => V3(...p))), 0.0051, 30), 420, 0.0017, 6)), paint(RUB), 0, 0, 0);
  k.tube([[0.05, 0.011, -0.098], [0.052, 0.006, -0.108], [0.058, 0.0035, -0.118]], 0.0022, RUB); k.cyl(0.0038, 0.0038, 0.01, 0.05, 0.006, -0.1005, RUB);
}

// ---------- キッチン ----------
Object.assign(ART, {
  ovenin: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b2220'); g.addColorStop(0.35, '#17130f'); g.addColorStop(1, '#0b0a0a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const l = x.createRadialGradient(w * 0.5, 0, 4, w * 0.5, h * 0.1, w * 0.55); l.addColorStop(0, 'rgba(255,176,92,.36)'); l.addColorStop(1, 'rgba(255,150,70,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h);
    for (const [y, a] of [[0.44, 0.6], [0.76, 0.42]]) { x.strokeStyle = `rgba(190,186,178,${a})`; x.lineWidth = h * 0.012; x.beginPath(); x.moveTo(w * 0.06, h * y); x.lineTo(w * 0.94, h * y); x.stroke(); x.lineWidth = h * 0.005; for (let i = 0; i < 26; i++) { const t = i / 25; x.beginPath(); x.moveTo(w * (0.07 + t * 0.86), h * y); x.lineTo(w * (0.13 + t * 0.74), h * (y - 0.075)); x.stroke(); } x.beginPath(); x.moveTo(w * 0.13, h * (y - 0.075)); x.lineTo(w * 0.87, h * (y - 0.075)); x.stroke(); }
    const s = x.createLinearGradient(0, 0, w, h); s.addColorStop(0.3, 'rgba(255,255,255,0)'); s.addColorStop(0.42, 'rgba(255,255,255,.09)'); s.addColorStop(0.55, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); },
  ovenclock: (x, w, h) => { x.fillStyle = '#0d0f10'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb45e'; x.font = `600 ${h * 0.62}px "Courier New",monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('10:08', w / 2, h * 0.54); },
  towel: (x, w, h) => { x.fillStyle = '#efe8d9'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '120,104,80'},.07)`; i % 4 < 2 ? x.fillRect(0, rnd(i) * h, w, 1) : x.fillRect(rnd(i) * w, 0, 1, h); } x.fillStyle = '#6a8296'; for (const [a, b] of [[0.045, 0.018], [0.075, 0.006], [0.9, 0.006], [0.925, 0.018]]) { x.fillRect(0, h * a, w, h * b); } for (const a of [0.09, 0.88]) x.fillRect(w * a, 0, w * 0.02, h); },
});
const SINK = { x: -0.48, z: 0.025, w: 0.5, d: 0.36, y: 0.752 }, HOB = { x: 0.5625, z: 0 };
function barHandle(k, x, y, z, l, up) { const h = l / 2, a = up ? [x, y - h, z] : [x - h, y, z], b = up ? [x, y + h, z] : [x + h, y, z]; k.rod(a, b, 0.0048, STEEL); for (const s of [-0.78, 0.78]) { const p = up ? [x, y + h * s, z] : [x + h * s, y, z]; k.rod([p[0], p[1], z - 0.022], p, 0.0036, STEEL); } }
// ふちのある扉。低い引き出しは一枚板
function kitchenFront(k, w, h, x, y) {
  const c = shade(k.c, REAL ? 0.02 : 0.03), z = 0.249, t = 0.042; w -= 0.005; h -= 0.005; y += 0.0025;
  if (h < 0.17) { k.box(w, h, 0.02, x, y, z + 0.01, c, 0.003); return; }
  k.box(w - 0.02, h - 0.02, 0.011, x, y + 0.01, z + 0.0055, c, 0.001);
  for (const s of [-1, 1]) { k.box(t, h, 0.02, x + s * (w - t) / 2, y, z + 0.01, c, 0.003); k.box(w - t * 2 + 0.002, t, 0.0198, x, s > 0 ? y + h - t : y, z + 0.0099, c, 0.003); k.box(0.006, h - t * 2, 0.0145, x + s * (w / 2 - t - 0.003), y + t, z + 0.00725, c, 0.002); k.box(w - t * 2, 0.006, 0.0145, x, s > 0 ? y + h - t - 0.006 : y + t, z + 0.00725, c, 0.002); }
}
function burner(k, x, z, R) {
  const E = M('matte', '#1a1a1c'), y = 0.8875; k.lathe([[R * 0.98, 0], [R * 0.94, 0.0024], [R * 0.7, 0.0012], [R * 0.55, 0.0008]], STEEL, x, y, z); k.cyl(R * 0.46, R * 0.5, 0.009, x, y, z, M('metal', '#8a8c90'));
  k.add(cached(geoCache, 'flame' + R, () => { const s = new THREE.Shape(), n = 26; for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, r = R * (i % 4 < 2 ? 0.44 : 0.395); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } return meterUV(new THREE.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: false }).rotateX(-Math.PI / 2)); }), paint(BRASS), x, y + 0.008, z);
  k.lathe([[0.0005, 0.0045], [R * 0.24, 0.0042], [R * 0.36, 0.0026], [R * 0.39, 0]], E, x, y + 0.0128, z);
  const g = k.sub(x, 0, z); g.add(cached(geoCache, 'grate' + R, () => new THREE.TorusGeometry(R * 1.12, 0.0042, 8, 56).rotateX(Math.PI / 2)), paint(E), 0, 0.8925, 0);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 + 0.3, p = g.sub(Math.sin(a) * R * 0.82, 0, Math.cos(a) * R * 0.82, 0, a); p.box(0.0062, 0.0066, R * 0.72, 0, 0.9, 0, E, 0.002); p.box(0.0062, 0.013, 0.009, 0, 0.889, R * 0.3, E, 0.002); }
}
function kitchenUnit(k) {
  const body = shade(k.c, REAL ? -0.05 : -0.04), GAP = M('matte', '#2b2927'), INOX = M('metal', '#b9bcbf');
  // 台輪と箱。流しの下は、くぼみのぶんだけ低い
  k.box(1.68, 0.1, 0.47, 0, 0, -0.035, REAL ? GAP : shade(k.c, -0.25), 0.003); k.box(0.955, 0.745, 0.53, 0.3775, 0.095, -0.025, body, 0.003); k.box(0.755, 0.62, 0.53, -0.4775, 0.095, -0.025, body, 0.003); k.box(0.02, 0.745, 0.53, -0.845, 0.095, -0.025, body, 0.003); k.box(0.755, 0.745, 0.02, -0.4775, 0.095, -0.28, body, 0.003); k.box(0.755, 0.14, 0.02, -0.4775, 0.7, 0.23, body, 0.003);
  k.box(1.69, 0.725, 0.004, 0, 0.105, 0.2415, GAP, 0.001);
  // 流しの下の扉、引き出し
  for (const s of [-1, 1]) { const x = -0.4775 + s * 0.18875; kitchenFront(k, 0.3775, 0.73, x, 0.105); barHandle(k, x - s * 0.145, 0.7, 0.291, 0.17, true); }
  for (const [y, h] of [[0.105, 0.295], [0.4, 0.27], [0.67, 0.165]]) { kitchenFront(k, 0.37, h, 0.085, y); barHandle(k, 0.085, h < 0.17 ? y + h / 2 : y + h - 0.0225, 0.291, 0.19); }
  // オーブン
  const X = HOB.x; kitchenFront(k, 0.585, 0.11, X, 0.105); barHandle(k, X, 0.16, 0.291, 0.19);
  k.box(0.579, 0.088, 0.024, X, 0.7455, 0.261, INOX, 0.004); k.box(0.579, 0.522, 0.022, X, 0.2195, 0.26, M('gloss', '#17181a'), 0.006); k.box(0.579, 0.016, 0.0235, X, 0.7255, 0.2608, INOX, 0.003);
  k.box(0.462, 0.332, 0.003, X, 0.294, 0.2712, INOX, 0.001); flatArt(k, 'ovenin', 0.45, 0.32, X, 0.46, 0.2731, 640, { roughness: 0.12 });
  k.rod([X - 0.245, 0.68, 0.29], [X + 0.245, 0.68, 0.29], 0.0068, STEEL); for (const s of [-1, 1]) { k.ball(0.0068, X + s * 0.245, 0.68, 0.29, STEEL); k.rod([X + s * 0.215, 0.68, 0.268], [X + s * 0.215, 0.68, 0.29], 0.006, STEEL); }
  for (const x of [-0.235, -0.165, 0.165, 0.235]) { k.disc(0.0215, 0.003, X + x, 0.79, 0.2745, M('metal', '#8a8c90')); k.disc(0.0165, 0.018, X + x, 0.79, 0.284, M('gloss', '#1b1c1e')); const p = k.box(0.0022, 0.013, 0.0012, X + x, 0.7915, 0.2934, WHITE, 0.0004); p.castShadow = false; }
  k.box(0.118, 0.042, 0.003, X, 0.769, 0.2735, GAP, 0.001); flatArt(k, 'ovenclock', 0.11, 0.036, X, 0.79, 0.2753, 256, { roughness: 0.2 });
  // 取っ手にかけたふきん
  const cloth = (u, v) => { const l = v * 0.47 - 0.2, R = 0.0095, a = Math.min(Math.PI, Math.max(0, l / R + Math.PI / 2)), fall = l > R * Math.PI / 2 ? l - R * Math.PI / 2 : l < -R * Math.PI / 2 ? -l - R * Math.PI / 2 : 0, w = Math.min(1, fall * 9), f = Math.sin(u * 15 + 0.6) * 0.0032 * w; return [0.705 + (u - 0.5) * (0.17 - w * 0.012) + Math.sin(fall * 9) * 0.002, 0.68 + Math.sin(a) * R - fall, 0.29 - Math.cos(a) * R + (l > 0 ? Math.abs(f) + w * 0.001 : -Math.abs(f) * 0.6)]; };
  const T = cached(matCache, 'towel' + REAL, () => { const q = picturePaint('towel', 256, 700, ART.towel, { roughness: 0.95 }).clone(); q.side = THREE.DoubleSide; q.userData = { env: 0.7 }; q.envMapIntensity = 0.7 * envPower; realMats.push(q); return q; });
  k.add(cached(geoCache, 'towelgeo', () => { const g = new THREE.PlaneGeometry(1, 1, 30, 60), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...cloth(uv.getX(i), 1 - uv.getY(i))); g.computeVertexNormals(); return g; }), T, 0, 0, 0);
  // 天板は流しの形に抜く
  const S = SINK, top = k.add(cutPlate('worktop', () => roundRect(1.744, 0.594, 0.008), () => [roundRect(S.w, S.d, 0.045, S.x, -S.z, THREE.Path)], 0.04, 0.003), paint(k.c2), 0, 0.84, 0); top.rotation.x = -Math.PI / 2;
  const z0 = S.z - S.d / 2, z1 = S.z + S.d / 2, w = S.w / 2; k.add(loftGeo('basin', [[0.8805, w + 0.002, z0 - 0.002, z1 + 0.002], [0.872, w - 0.003, z0 + 0.003, z1 - 0.003], [0.79, w - 0.008, z0 + 0.008, z1 - 0.008], [0.766, w - 0.014, z0 + 0.014, z1 - 0.014], [0.755, w - 0.03, z0 + 0.03, z1 - 0.03], [0.752, w - 0.06, z0 + 0.06, z1 - 0.06], [0.7505, 0.05, S.z - 0.05, S.z + 0.05]], 7, true), paint(INOX), S.x, 0, 0);
  const rim = k.add(cutPlate('sinkrim', () => roundRect(S.w + 0.03, S.d + 0.03, 0.055), () => [roundRect(S.w - 0.008, S.d - 0.008, 0.042, 0, 0, THREE.Path)], 0.0022, 0.0006), paint(STEEL), S.x, 0.8795, S.z); rim.rotation.x = -Math.PI / 2;
  k.lathe([[0.042, 0], [0.04, 0.003], [0.033, 0.0022], [0.031, -0.001]], STEEL, S.x, 0.7508, S.z); k.cyl(0.0315, 0.0315, 0.001, S.x, 0.7508, S.z, GAP); for (let i = 0; i < 3; i++) { const b = k.box(0.058, 0.0016, 0.0032, S.x, 0.7518, S.z, STEEL, 0.0006); b.rotation.y = i * Math.PI / 3; } k.ball(0.0055, S.x, 0.7545, S.z, STEEL);
  // 水栓と、せっけんのポンプ
  const fz = -0.222; k.lathe([[0.0265, 0], [0.026, 0.005], [0.019, 0.009], [0.0165, 0.02], [0.0165, 0.062], [0.0125, 0.068]], STEEL, S.x, 0.88, fz); k.tube([[S.x, 0.94, fz], [S.x, 1.06, fz], [S.x, 1.1, fz + 0.012], [S.x, 1.135, fz + 0.055], [S.x, 1.138, fz + 0.1], [S.x, 1.11, fz + 0.145], [S.x, 1.075, fz + 0.155]], 0.0102, STEEL); k.cyl(0.0115, 0.0145, 0.05, S.x, 1.028, fz + 0.1555, STEEL); k.cyl(0.0115, 0.0115, 0.002, S.x, 1.0268, fz + 0.1555, GAP);
  k.rod([S.x + 0.014, 0.925, fz], [S.x + 0.03, 0.925, fz], 0.009, STEEL); k.rod([S.x + 0.028, 0.926, fz], [S.x + 0.072, 0.956, fz + 0.012], 0.0042, STEEL); k.ball(0.0055, S.x + 0.072, 0.956, fz + 0.012, STEEL);
  k.lathe([[0.017, 0], [0.0165, 0.004], [0.011, 0.007], [0.0095, 0.045], [0.006, 0.048]], STEEL, S.x + 0.18, 0.88, fz); k.tube([[S.x + 0.18, 0.922, fz], [S.x + 0.18, 0.944, fz], [S.x + 0.18, 0.95, fz + 0.012], [S.x + 0.18, 0.946, fz + 0.05]], 0.0042, STEEL);
  // コンロ
  k.box(0.572, 0.0045, 0.442, X, 0.8795, HOB.z, INOX, 0.002); k.box(0.56, 0.007, 0.43, X, 0.881, HOB.z, M('gloss', '#161719'), 0.003); burner(k, X - 0.145, 0.055, 0.082); burner(k, X + 0.155, 0.055, 0.07); burner(k, X + 0.005, -0.105, 0.05);
  k.box(0.46, 0.006, 0.026, X, 0.8865, -0.19, INOX, 0.002); for (let i = 0; i < 15; i++) k.box(0.018, 0.0012, 0.013, X - 0.203 + i * 0.029, 0.8918, -0.19, GAP, 0.0005).castShadow = false;
}
CATALOG.rphone.build = blackPhone;
Object.assign(CATALOG.kitchen, { build: kitchenUnit, dip: [SINK.x, SINK.z, SINK.w - 0.04, SINK.d - 0.04, SINK.y] }); // dip:流しのくぼみ。中に入る小物は底に置く
