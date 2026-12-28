// 暮らしの小物。みかん、箱ティッシュ、靴、カウンターに置くコンロ。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を { } で囲む
{
const mix = (a, b, t) => a + (b - a) * t, ease3 = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, TAU = 6.28319, r4 = p => p.map(v => +v.toFixed(4));
// 自分で用意した絵をはった材質。side: 裏も見せる
const skinned = (key, make, o = {}) => cached(matCache, 'komono' + key + REAL, () => { const m = new THREE.MeshPhysicalMaterial({ roughness: 0.6, ...make(), ...(REAL ? {} : { roughness: 0.85, clearcoat: 0 }), ...o }); m.userData = { env: 1 }; if (REAL) { m.envMapIntensity = envPower; realMats.push(m); } return m; });

// ---------- みかん ----------
const MIKAN = '#ee8a1c', FRUIT = 0.0345;
const poreMap = () => cached(matCache, 'mikanpore', () => { const t = canvasTexture(512, 512, (x, w, h) => { x.fillStyle = '#999'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const a = rnd(i) * w, b = rnd(i + 0.37) * h, r = 2.2 + rnd(i + 0.71) * 2.6, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(40,40,40,.75)'); g.addColorStop(1, 'rgba(40,40,40,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); } }); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return t; });
// 皮の色。素材を選びなおしたら、その素材で描く
const rind = col => !col.m || col.m === 'gloss' ? skinned('rind' + hexOf(col), () => ({ color: hexOf(col), roughness: 0.42, bumpMap: REAL ? poreMap() : null, bumpScale: 0.6, clearcoat: 0.18, clearcoatRoughness: 0.45, side: THREE.DoubleSide })) : bothSides(col);
const mikanGeo = s => sheet('mikan' + s, (u, v) => {
  const a = -u * TAU, t = v * Math.PI, wob = 1 + 0.018 * Math.sin(a * 2 + s * 2) + 0.012 * Math.sin(a * 5 + s), r = FRUIT * Math.sin(t) * wob, dent = Math.exp(-Math.pow((1 - v) * 9, 2)) * 0.0045, foot = Math.exp(-Math.pow(v * 9, 2)) * 0.003;
  const rib = 1 - 0.05 * Math.exp(-Math.pow((1 - v) * 5, 2)) * Math.abs(Math.sin(a * 3.5)); return [Math.sin(a) * r * rib, FRUIT * 0.83 - Math.cos(t) * FRUIT * 0.83 - dent + foot, Math.cos(a) * r * rib];
}, 40, 26, 0.22, 0.11);
const calyx = (k, y, s) => { const g = k.sub(0, y, 0, 0, s), c = M('matte', '#66803a'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; dab(g, 0.0046, Math.sin(a) * 0.0036, 0, Math.cos(a) * 0.0036, c, 0.62, 0.22, 0.62); } g.cyl(0.0011, 0.0014, 0.0032, 0, 0, 0, M('matte', '#8a7a4a')); };
function mikan(k, x, y, z, s, col, size = 1, leaf) {
  const g = k.sub(x, y, z, (rnd(s) - 0.5) * 0.7, rnd(s + 4) * TAU); g.g.rotation.z = (rnd(s + 8) - 0.5) * 0.7; g.g.scale.setScalar(size); g.add(mikanGeo(s % 4), rind(col), 0, 0, 0); calyx(g, FRUIT * 1.66 - 0.0042, s);
  if (leaf) for (const [r, l] of [[0.6, 0.046], [2.7, 0.036]]) { const b = g.sub(0, FRUIT * 1.66 - 0.002, 0, 0, r); b.add(sheet('mikanleaf' + l, (u, v) => { const w = Math.sin(Math.PI * Math.pow(v, 0.8)) * l * 0.26, q = (u - 0.5) * 2; return [q * w, 0.004 + 0.012 * Math.sin(v * 2.2) - v * v * 0.012 + Math.abs(q) * w * 0.35, v * l]; }, 8, 14, 0.03, 0.05), bothSides(M('leaf', '#4d6f34')), 0, 0, 0); }
}
// 竹で編んだ、浅いかご
function basketOf(k, R0, R1, H, col) {
  const n = 36, at = q => mix(R0, R1, Math.pow(q, 0.75)), dark = shade(col, -0.07); k.cyl(R0 + 0.002, R0 - 0.002, 0.005, 0, 0.001, 0, dark);
  k.add(sheet('kagonaka' + H, (u, v) => { const a = -u * TAU, r = at(v) - 0.0012; return [Math.sin(a) * r, 0.004 + v * H, Math.cos(a) * r]; }, 72, 8, 0.8, H), bothSides(dark), 0, 0, 0);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; himo(k, [0, 0.35, 0.7, 1].map(q => r4([Math.sin(a) * (at(q) + 0.0012), 0.004 + q * H, Math.cos(a) * (at(q) + 0.0012)])), 0.0021, dark, false, 8); }
  const rows = 8; for (let j = 0; j < rows; j++) { const q = (j + 0.5) / rows; himo(k, Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU, r = at(q) + 0.0014 + 0.0026 * (i % 2 ? 0 : (i / 2 + j) % 2 ? 1 : -1); return r4([Math.sin(a) * r, 0.004 + q * H, Math.cos(a) * r]); }), 0.0031, col, true, n * 4); }
  for (const s of [0, 1]) himo(k, Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, w = i * 1.5708 + s * 3.1416; return r4([Math.sin(a) * (R1 + 0.001 + 0.0024 * Math.cos(w)), H + 0.006 + 0.0024 * Math.sin(w), Math.cos(a) * (R1 + 0.001 + 0.0024 * Math.cos(w))]); }), 0.0036, col, true, 192);
}
function mikanBasket(k) {
  basketOf(k, 0.088, 0.124, 0.06, k.c); const tone = i => shade(k.c2, (rnd(i + 21) - 0.5) * 0.07);
  mikan(k, 0, 0.006, 0, 1, tone(1)); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.1; mikan(k, Math.sin(a) * 0.0695, 0.009 + rnd(i + 3) * 0.003, Math.cos(a) * 0.0695, i + 2, tone(i + 2), 0.96 + rnd(i) * 0.06); }
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.1 + TAU / 12; mikan(k, Math.sin(a) * 0.0405, 0.0535, Math.cos(a) * 0.0405, i + 12, tone(i + 12), 0.97 + rnd(i + 7) * 0.05, i === 0); }
}
// むいたみかん。皮は花のように開いて、まん中の下でつながっている
const petalAt = (i, w, s, up) => { // w: 横 -1〜1、s: まん中からの長さ 0〜1、up: 皮の厚みの分
  const L = 0.079 * (0.94 + rnd(i + 60) * 0.12), a = i / 5 * TAU + (rnd(i + 40) - 0.5) * 0.12, l = s * L, half = Math.min(l * 0.727, 0.0262 * Math.pow(Math.max(0, Math.sin(Math.min(1, l / L) * 0.5 * Math.PI + 1.5708 * (l / L) * 0.98)), 0.62)) * (1 + 0.05 * Math.sin(s * 14 + i * 3 + Math.sign(w))), bend = 0.95 + rnd(i + 50) * 0.5, f = bend * Math.pow(s, 1.7);
  const out = l * (1 - f * f * 0.12), y = L * f * s * 0.36 + w * w * half * 0.34 * (0.4 + s) + up * Math.cos(f), x = w * half, o = out - up * Math.sin(f); return [Math.cos(a) * x + Math.sin(a) * o, y + 0.0002, -Math.sin(a) * x + Math.cos(a) * o];
};
const PITH = () => skinned('pith', () => { const t = canvasTexture(256, 256, (x, w, h) => { x.fillStyle = '#f6e6c4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { x.strokeStyle = `rgba(${i % 3 ? '255,250,236' : '226,176,104'},.34)`; x.lineWidth = 1 + rnd(i) * 2.4; const a = rnd(i + 0.2) * w, b = rnd(i + 0.6) * h; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 16, b + (rnd(i + 0.4) - 0.5) * 18, a + 34, b + (rnd(i + 0.8) - 0.5) * 26); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map: t, roughness: 0.95, side: THREE.DoubleSide }; });
// ひとふさ。皮をむいたあとの白いすじは、絵で描く
const FLESH = () => skinned('flesh', () => { const t = canvasTexture(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#f6b65c'); g.addColorStop(0.5, '#f39a2b'); g.addColorStop(1, '#f6b65c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(255,${190 + rnd(i) * 40 | 0},110,.22)`; x.lineWidth = 3; const a = rnd(i + 0.1) * w, b = rnd(i + 0.5) * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 14, b + 4); x.stroke(); }
  x.lineCap = 'round'; for (let i = 0; i < 26; i++) { let a = rnd(i + 5) * w, b = rnd(i + 5.5) * h; x.strokeStyle = `rgba(255,246,222,${0.4 + rnd(i) * 0.45})`; x.lineWidth = 1.6 + rnd(i + 2) * 3.4; x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 5; j++) { a += 20 + rnd(i * 7 + j) * 26; b += (rnd(i * 5 + j) - 0.5) * 40; x.lineTo(a, b); } x.stroke(); } for (const b of [0, h]) { x.strokeStyle = 'rgba(255,248,228,.95)'; x.lineWidth = 26; x.beginPath(); x.moveTo(0, b); x.lineTo(w, b); x.stroke(); } });
  return { map: t, roughness: 0.38, clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide }; });
const wedge = () => sheet('mikanfusa', (u, v) => { const q = -u * TAU, p = (v - 0.5) * 3.02, R = 0.0308, m = Math.pow(Math.max(0, Math.cos(p)), 0.8), rr = R * m * (0.5 - 0.5 * Math.cos(q)) + 0.0006, w = Math.sin(q) * R * m * 0.29 * Math.pow(0.52 - 0.48 * Math.cos(q), 0.75); return [w, 0.026 + Math.sin(p) * R * 0.84, rr]; }, 20, 18, 1, 1);
function peeled(k) {
  const g = k.sub(-0.012, 0, -0.008, 0, 0.25), col = rind(k.c);
  for (let i = 0; i < 5; i++) { // 外がわの皮(ふちまで)と、内がわの白い所
    g.add(sheet('kawa' + i, (u, v) => { const q = u * TAU, w = Math.cos(q); return petalAt(i, w, v, 0.0014 + 0.0013 * Math.sin(-q)); }, 28, 22, 0.1, 0.08), col, 0, 0, 0);
    g.add(sheet('wata' + i, (u, v) => petalAt(i, (0.5 - u) * 1.86, 0.02 + v * 0.955, 0.0029), 14, 22, 0.16, 0.2), PITH(), 0, 0, 0);
  }
  for (let i = 0; i < 8; i++) { const a = i * TAU / 10 + 0.5, m = g.add(wedge(), FLESH(), Math.sin(a) * 0.0012, 0.0035, Math.cos(a) * 0.0012); m.rotation.y = a; } // 10ふさのうち、2つは外してある
  const lay = (x, z, ry, y) => { const h = k.sub(x, y, z, 0, ry), m = h.add(wedge(), FLESH(), 0, 0, 0); m.rotation.z = Math.PI / 2; m.position.set(0.026, 0, 0); }; lay(0.068, 0.062, 0.5, 0.0065); lay(0.03, 0.084, -0.35, 0.0065);
}

// ---------- 箱ティッシュ ----------
const SLOT = [0.128, 0.03]; // 口の長さと幅
const boxArt = c => skinned('tissue' + c, () => { const t = canvasTexture(1024, 512, (x, w, h) => { // 左半分は、前とうしろ。右半分は、上と横
  const base = new THREE.Color(c), tone = (l, s = 0) => '#' + base.clone().offsetHSL(0, s, l).getHexString(), light = '#fdfaf2'; x.fillStyle = tone(0); x.fillRect(0, 0, w, h);
  const wave = (y, amp, n, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 128; i++) x.lineTo(i / 128 * w, y + Math.sin(i / 128 * TAU * n) * amp); x.lineTo(w, h); x.fill(); };
  wave(h * 0.66, h * 0.045, 3, tone(0.07)); wave(h * 0.8, h * 0.04, 4, light); // 下のほうの波
  const flower = (a, b, r) => { x.fillStyle = light; for (let i = 0; i < 5; i++) { const q = i / 5 * TAU - 1.57; x.beginPath(); x.ellipse(a + Math.cos(q) * r * 0.62, b + Math.sin(q) * r * 0.62, r * 0.52, r * 0.36, q, 0, 7); x.fill(); } x.fillStyle = tone(-0.1, 0.1); x.beginPath(); x.arc(a, b, r * 0.2, 0, 7); x.fill(); };
  for (const [a, b, r] of [[0.1, 0.3, 34], [0.22, 0.5, 22], [0.83, 0.26, 30], [0.92, 0.5, 24], [0.71, 0.48, 18]]) flower(a * w, b * h, r);
  x.fillStyle = light; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${h * 0.17}px Georgia, serif`; x.fillText('Tissue', w * 0.47, h * 0.33); x.font = `400 ${h * 0.062}px Georgia, serif`; x.fillText('soft & gentle', w * 0.47, h * 0.49); }); return { map: t, roughness: 0.55 }; });
const topArt = c => skinned('tissuetop' + c, () => { const t = canvasTexture(1024, 512, (x, w, h) => { const base = new THREE.Color(c); x.fillStyle = c; x.fillRect(0, 0, w, h); x.strokeStyle = '#fdfaf2'; x.lineWidth = 7; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.33, h * 0.23, 0, 0, 7); x.stroke(); x.fillStyle = '#' + base.clone().offsetHSL(0, 0, 0.07).getHexString(); for (let i = 0; i < 40; i++) { const a = rnd(i) * w, b = rnd(i + 0.5) * h; if (Math.hypot((a - w / 2) / (w * 0.36), (b - h / 2) / (h * 0.27)) < 1.05) continue; x.beginPath(); x.arc(a, b, 9 + rnd(i + 3) * 9, 0, 7); x.fill(); } }); return { map: t, roughness: 0.55 }; });
const slotShape = (w, d) => () => [roundRect(w, d, d / 2 - 0.0002, 0, 0, THREE.Path)];
// 口から出ている1枚。下はすぼまって、上はふわっと開く
function tissuePaper(k, y) {
  const white = skinned('tissuepaper', () => ({ color: '#fdfcf8', roughness: 0.95, side: THREE.DoubleSide })), leaf = (key, side) => k.add(sheet('tissue' + key, (u, v) => {
    // 口の中(0 より下)から、口の細さのまま出てきて、少し上でふわっと開く
    const q = (u - 0.5) * 2, open = ease3((v - 0.2) / 0.75), w = mix(0.047, 0.064, open), peak = 0.078 * (1 - 0.42 * Math.pow(Math.abs(q - 0.12 * side), 1.6)), fold = Math.sin(q * 7.5 + side * 1.3 + v * 1.6) * mix(0.0022, 0.0095, open) + Math.sin(q * 15 + v * 4 + side) * mix(0.0009, 0.003, open), droop = Math.pow(v, 4) * 0.014 * (0.6 + 0.4 * Math.sin(q * 3 + side));
    return [q * w + 0.006 * side * open + 0.003 * Math.sin(v * 5 + q * 2) * open, -0.012 + v * (peak + 0.012) - droop, side * (0.0012 + 0.021 * open) + fold]; }, 56, 26, 0.14, 0.09), white, 0, y, 0); // 形は箱とケースで使い回すので、高さは置く時に決める
  leaf('a', 1); leaf('b', -1);
}
function tissueBox(k) {
  if (k.pose === 'case') { // 木や革のケース。上のふたは、ふちが少し出る
    const W = 0.262, D = 0.136, H = 0.082, t = 0.007, in1 = shade(k.c, -0.1); for (const s of [-1, 1]) { k.box(W, H, t, 0, 0.004, s * (D - t) / 2, k.c, 0.0025); k.box(t, H, D - t * 2 + 0.001, s * (W - t) / 2, 0.004, 0, k.c, 0.0015); } k.box(W - 0.012, 0.004, D - 0.012, 0, 0, 0, in1, 0.001);
    k.add(cutPlate('tissuelid', () => roundRect(W + 0.006, D + 0.006, 0.006), slotShape(SLOT[0] + 0.012, SLOT[1]), 0.0095, 0.0022), paint(k.c), 0, 0.004 + H, 0).rotation.x = -Math.PI / 2; k.box(W - 0.02, 0.001, D - 0.02, 0, 0.078, 0, M('matte', '#26221e'), 0.0004).castShadow = false; tissuePaper(k, 0.0935); return;
  }
  const W = 0.24, D = 0.118, H = 0.062, own = !k.c.m || k.c.m === 'matte', put = (w, h, x, y, z, rx, ry, mat) => { const m = k.add(plainPlane(w, h), mat, x, y, z); m.rotation.set(rx, ry, 0); }; k.box(W, H, D, 0, 0, 0, k.c, 0.0018);
  if (own) { const c = hexOf(k.c), a = boxArt(c); put(W - 0.003, H - 0.003, 0, H / 2, D / 2 + 0.0003, 0, 0, a); put(W - 0.003, H - 0.003, 0, H / 2, -D / 2 - 0.0003, 0, Math.PI, a); for (const s of [-1, 1]) k.add(cached(geoCache, 'tissueside', () => { const g = new THREE.PlaneGeometry(D - 0.003, H - 0.003), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 0.6 + uv.getX(i) * 0.4); return g; }), a, s * (W / 2 + 0.0003), H / 2, 0).rotation.y = s * Math.PI / 2; put(W - 0.003, D - 0.003, 0, H + 0.0003, 0, -Math.PI / 2, 0, topArt(c)); }
  k.add(cached(geoCache, 'tissuemouth', () => new THREE.CylinderGeometry(1, 1, 0.0006, 48).scale(SLOT[0] / 2, 1, SLOT[1] / 2 + 0.004)), paint(M('matte', '#d8d2c6')), 0, H + 0.0007, 0).castShadow = false; k.add(cached(geoCache, 'tissueslit', () => new THREE.CylinderGeometry(1, 1, 0.0005, 48).scale(SLOT[0] / 2 - 0.008, 1, 0.006)), paint(M('matte', '#4a4640')), 0, H + 0.0012, 0).castShadow = false; tissuePaper(k, H);
}

// ---------- 靴 ----------
// 底の形から履き口まで、まわりをぐるっと囲む1枚の面で作る。a は 0 がつま先、π がかかと。v は 0 が底、1 が履き口
// L:長さ wide:[かかと, 土ふまず, 指のつけ根, つま先の丸さ] neck:履き口 [中心z, 前後の半分, 左右の半分] rim:履き口の高さ [前, 横, 後ろ] puff:甲のふくらむ高さ [つま先, 横, かかと] lift:底の持ち上がり(z) base:底の厚み
const SHOES = {
  kawa: { L: 0.286, wide: [0.033, 0.0315, 0.0475, 0.78], neck: [-0.052, 0.066, 0.0265], rim: [0.092, 0.062, 0.08], puff: [0.05, 0.05, 0.05], lift: z => 0.021 * ease3((-0.012 - z) / 0.055), base: 0.0085 },
  sneaker: { L: 0.29, wide: [0.036, 0.0345, 0.0485, 0.66], neck: [-0.054, 0.066, 0.029], rim: [0.098, 0.07, 0.091], puff: [0.059, 0.055, 0.055], lift: z => 0.006 * ease3((-z) / 0.1) + 0.006 * ease3((z - 0.085) / 0.06), base: 0.025 },
  pumps: { L: 0.238, wide: [0.0255, 0.0225, 0.0385, 0.96], neck: [-0.029, 0.0865, 0.0275], rim: [0.022, 0.031, 0.05], puff: [0.029, 0.026, 0.034], lift: z => 0.058 * Math.pow(ease3((0.034 - z) / 0.125), 1.05), base: 0.0045 },
  boots: { L: 0.24, wide: [0.03, 0.0275, 0.0395, 0.78], lift: z => 0.036 * ease3((0.03 - z) / 0.095), base: 0.007 },
  sandal: { L: 0.236, wide: [0.029, 0.0265, 0.0405, 0.72], lift: z => 0.03 * ease3((0.035 - z) / 0.1), base: 0.008 },
};
const widthAt = (o, t) => { const [h, w, b] = o.wide, P = [[0, h * 0.93], [0.16, h], [0.42, w], [0.7, b], [1, b * 0.93]]; let i = 0; while (i < 3 && t > P[i + 1][0]) i++; return mix(P[i][1], P[i + 1][1], ease3((t - P[i][0]) / (P[i + 1][0] - P[i][0]))); };
// 底のふち。s: 右足 1、左足 -1。grow: 外へふくらませる長さ
function soleEdge(o, a, s, grow = 0) {
  const c = Math.cos(a), n = Math.sin(a), z = c * o.L / 2, t = c / 2 + 0.5, p = c > 0 ? mix(0.62, o.wide[3], ease3(c * 1.2)) : 0.62, x = Math.sign(n) * Math.pow(Math.abs(n), p) * widthAt(o, t);
  const bow = s * (-0.006 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (t < 0.8 ? 1 : 0.4) - 0.0065 * ease3((t - 0.62) / 0.38)) , l = Math.hypot(n, c) || 1; return [x + bow + n / l * grow, z + c / l * grow];
}
function upper(o, a, v, s, out = 0) { // out: 面から外へ離す長さ
  const [x0, z0] = soleEdge(o, a, s, 0.0005), c = Math.cos(a), n = Math.sin(a), f = Math.max(0, c), by = q => q[1] * n * n + (c > 0 ? q[0] : q[2]) * c * c, y0 = o.lift(z0) + o.base - 0.002;
  const z1 = o.neck[0] + c * o.neck[1], x1 = n * o.neck[2] + s * -0.003, h = o.lift(z1) + o.base, yr = h + by(o.rim), cx = x0 * 1.03 + s * 0.0004, cz = z0 * (f > 0.5 ? 1.0 : 1.01), cy = Math.max(o.lift(z0), 0) + o.base + by(o.puff), i = 1 - v, P = (p0, p1, p2) => i * i * p0 + 2 * i * v * p1 + v * v * p2;
  return [P(x0, cx, x1) + n * out, P(y0, cy, yr) + out * (0.2 + f * v), P(z0, cz, z1) + c * out];
}
function shoe(k, kind, s, x, z, ry) {
  const o = SHOES[kind], g = k.sub(x, 0, z, 0, ry), id = kind + s, body = bothSides(k.c), on = (a, v, out = 0.0006) => r4(upper(o, a, v, s, out));
  const skinOf = (key, a0, a1, v0, v1, col, out, nu = 40, nv = 14) => g.add(sheet(['kutsu', id, key].join('/'), (u, v) => { const a = mix(a1, a0, u); return upper(o, a, mix(typeof v0 === 'function' ? v0(a) : v0, typeof v1 === 'function' ? v1(a) : v1, v), s, out); }, nu, nv, 0.7, 0.3), bothSides(col), 0, 0, 0);
  const line = (list, r, col, closed) => himo(g, list, r, col, closed), run = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / (n - 1)));
  const small = kind === 'boots' || kind === 'sandal';
  // 底。prof は [外へ出す長さ, 高さ, 中心へ縮める割合]
  const sole = (key, prof, col, ground) => g.add(sheet(['soko', id, key].join('/'), (u, v) => { const a = -u * TAU, q = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(q)), f = q - i, [e, y, w] = prof[i].map((p, n) => mix(p, prof[i + 1][n], f)), [px, pz] = soleEdge(o, a, s, e); const z2 = pz * (1 - (1 - w) * 0.4); return [px * w, y + o.lift(z2) * (ground && y < 0.004 ? 0.25 : 1), z2]; }, 84, (prof.length - 1) * 3, 0.6, 0.06), bothSides(col), 0, 0, 0);
  const block = (z, col) => { const q = Math.acos(z / (o.L / 2)), m = bothSides(col), at = a => soleEdge(o, a, s, 0.0012); // かかとの下の、太いヒール。前はまっすぐ切れている
    g.add(sheet('dai' + id, (u, v) => { const [px, pz] = at(mix(TAU - q, q, u)), t = 1 - 0.1 * (1 - v); return [px * t, v * (o.lift(pz) + 0.001), z + (pz - z) * t]; }, 48, 6, 0.3, 0.05), m, 0, 0, 0); g.add(sheet('daimae' + id, (u, v) => { const [xa] = at(-q), [xb] = at(q), t = 1 - 0.1 * (1 - v); return [mix(xa, xb, u) * t, v * (o.lift(z) + 0.001), z]; }, 2, 2, 0.1, 0.05), m, 0, 0, 0); };
  if (small) return (kind === 'boots' ? ankleBoot : sandal)(k, g, o, s, { sole, block, line, run });
  g.add(sheet('kutsu' + id, (u, v) => upper(o, -u * TAU, v, s), 96, 22, 1.5, 0.35), body, 0, 0, 0);
  // 中がわと、中じき
  g.add(sheet('uchi' + id, (u, v) => { const a = u * TAU, p = upper(o, a, 1 - v * 0.98, s), [ex, ez] = [Math.sin(a), Math.cos(a)]; return [p[0] - ex * 0.0028 * Math.min(1, v * 6), p[1] - v * 0.004, p[2] - ez * 0.0028 * Math.min(1, v * 6)]; }, 72, 18, 1.2, 0.3), bothSides(k.pair.in), 0, 0, 0);
  g.add(sheet('shiki' + id, (u, v) => { const a = -u * TAU, [px, pz] = soleEdge(o, a, s, -0.002), w = 1 - v; return [px * w, o.lift(pz * (1 - v * 0.4)) + o.base + 0.0012 + 0.004 * Math.pow(w, 4), pz * (1 - v * 0.4)]; }, 60, 8, 1.2, 0.1), bothSides(k.pair.in), 0, 0, 0);
  const rim = (r, col) => line(run(49, t => on(t * TAU, 1, 0)).slice(0, 48), r, col, true);
  if (kind === 'pumps') {
    rim(0.0012, shade(k.c, -0.05)); sole('soko', [[-0.002, 0, 0], [-0.002, 0, 0.94], [0.0008, 0.0008, 1], [0.0011, 0.0028, 1], [0.0004, 0.0048, 1]], shade(k.c, -0.12));
    // ヒール。上は底に沿わせ、下へ細くなる
    const top = o.lift(-o.L / 2 + 0.018) + 0.001; g.add(sheet('heel' + s, (u, v) => { const a = -u * TAU, q = Math.pow(1 - v, 1.7), w = mix(0.0225, 0.0062, 1 - Math.pow(v, 2.1)), c = Math.cos(a), n = Math.sin(a), zc = mix(-0.0935, -0.0955, 1 - v), dz = c > 0 ? mix(0.0065, 0.024, Math.pow(v, 2.4)) : mix(0.0065, 0.022, Math.pow(v, 1.8)), pz = zc + c * dz, y = v * (Math.min(top, o.lift(pz)) + 0.0005); return [n * w, y, pz]; }, 40, 22, 0.15, 0.06), body, 0, 0, 0); g.cyl(0.0066, 0.0066, 0.004, 0, 0, -0.0955, M('matte', '#232020')); return;
  }
  if (kind === 'kawa') {
    const D = shade(k.c, -0.1), W = k.c2; rim(0.0016, D); sole('soko', [[0, 0, 0], [0.001, 0, 0.95], [0.0028, 0.001, 1], [0.0034, 0.0045, 1], [0.0034, 0.0082, 1], [0.001, 0.0096, 1]], W); line(run(41, t => { const a = mix(-2.2, 2.2, t), [px, pz] = soleEdge(o, a, s, 0.0021); return r4([px, o.lift(pz) + 0.0102, pz]); }), 0.0007, shade(W, 0.35)); // コバの縫い目
    const aH = Math.acos(-0.056 / (o.L / 2)), heel = bothSides(shade(W, -0.03)); // かかとの積み革。前はまっすぐ切れている
    g.add(sheet('kakato' + s, (u, v) => { const [px, pz] = soleEdge(o, mix(TAU - aH, aH, u), s, 0.0028); return [px, v * (o.lift(pz) + 0.001), pz]; }, 48, 4, 0.3, 0.03), heel, 0, 0, 0);
    g.add(sheet('kakatomae' + s, (u, v) => { const [xa] = soleEdge(o, -aH, s, 0.0028), [xb, pz] = soleEdge(o, aH, s, 0.0028); return [mix(xa, xb, u), v * (o.lift(pz) + 0.001), pz]; }, 2, 2, 0.1, 0.02), heel, 0, 0, 0);
    // つま先の横一文字。2本の縫い目
    const cross = (a, z) => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; upper(o, a, m, s)[2] > z ? lo = m : hi = m; } return lo; };
    for (const [z, r] of [[0.0965, 0.0011], [0.0925, 0.0006]]) { const m = Math.acos(z / (o.L / 2)); line(run(25, t => { const a = mix(-m, m, t); return on(a, cross(a, z), 0.0004); }), r, D); }
    for (const e of [-1, 1]) { line(run(16, t => on(e * mix(0.26, 1.95, t), mix(0.66, 0.1, Math.pow(t, 1.2)), 0.0004)), 0.0009, D); line([0, 0.25, 0.5, 0.75, 1].map(t => on(e * mix(0.17, 0.26, t), mix(0.66, 0.985, t), 0.0004)), 0.0009, D); }
    skinOf('bero', -0.13, 0.13, 0.7, 1.0, shade(k.c, -0.06), 0.0009, 8, 8); for (let i = 0; i < 5; i++) { const v = 0.71 + i * 0.062, a = 0.21 + i * 0.012; line([on(-a, v, 0.0012), on(-a / 2, v + 0.004, 0.0034), on(0, v + 0.005, 0.0038), on(a / 2, v + 0.004, 0.0034), on(a, v, 0.0012)], 0.0013, M('matte', '#161412')); for (const e of [-1, 1]) dab(g, 0.0019, ...on(e * a, v, 0.0008), M('matte', '#161412'), 1, 0.7, 1); } bow(g, on(0, 0.965, 0.0052), 0.024, 0.0013, M('matte', '#161412')); return;
  }
  // スニーカー。つま先とかかとに当て布がつく
  const S = k.c2, lace = M('fabric', '#f4f1ea'), L2 = 0.24; rim(0.0042, shade(k.c, 0.04));
  sole('soko', [[-0.004, 0, 0], [-0.004, 0, 0.95], [0.001, 0.0025, 1], [0.0042, 0.012, 1], [0.0036, 0.021, 1], [0.0026, 0.0275, 1], [0.0004, 0.0285, 1]], S, true);
  const around = (y, e, r, col) => line(run(65, t => { const a = t * TAU, [px, pz] = soleEdge(o, a, s, e); return r4([px, o.lift(pz) + y, pz]); }).slice(0, 64), r, col, true);
  around(0.0165, 0.0036, 0.0011, shade(S, -0.12)); around(0.0035, 0.0012, 0.003, k.pair.gum); const P = k.pair.patch;
  skinOf('mae', -1.12, 1.12, 0.0, a => 0.34 * Math.pow(Math.cos(a), 0.4) + 0.02, P, 0.0011); skinOf('ushiro', Math.PI - 0.92, Math.PI + 0.92, 0.0, a => 0.66 * Math.pow(Math.max(0, -Math.cos(a)), 0.7) + 0.02, P, 0.0011); // つま先とかかとの当て革
  for (const e of [-1, 1]) { skinOf('himo' + e, ...(e > 0 ? [0.2, 0.58] : [-0.58, -0.2]), 0.62, 0.99, P, 0.0011, 8, 14); for (const q of [0, 1]) line(run(14, t => on(e * mix(1.2 + q * 0.24, 1.72 + q * 0.24, t), mix(0.1, 0.8, t), 0.0009)), 0.0021, shade(S, -0.02)); }
  skinOf('beta', Math.PI - 0.2, Math.PI + 0.2, 0.68, 0.98, shade(S, -0.02), 0.0018, 8, 8);
  skinOf('bero', -L2 * 0.8, L2 * 0.8, 0.52, 1.0, shade(k.c, 0.05), 0.0008, 10, 12); // べろ
  g.add(sheet('berosaki' + id, (u, v) => { const a = mix(0.3, -0.3, u), p = upper(o, a, 1, s, 0.001); return [p[0] * (1 - v * 0.12), p[1] + v * 0.017 * (1 - 0.35 * Math.pow(u * 2 - 1, 4)), p[2] - v * 0.004]; }, 12, 5, 0.05, 0.03), bothSides(shade(k.c, 0.05)), 0, 0, 0);
  for (let i = 0; i < 5; i++) { const v = 0.6 + i * 0.082, w = L2 + 0.045 + i * 0.012, d = i < 4 ? 0.082 : 0; for (const e of [-1, 1]) { dab(g, 0.0032, ...on(e * w, v, 0.0012), shade(S, -0.05), 1, 0.6, 1); if (d) line([on(-e * w, v, 0.0022), on(0, v + d / 2, e > 0 ? 0.0052 : 0.0042), on(e * (w + 0.012), v + d, 0.0022)], 0.0021, lace); } if (!i) line([on(-w, v, 0.0022), on(0, v, 0.0038), on(w, v, 0.0022)], 0.0021, lace); } bow(g, on(0, 0.945, 0.0065), 0.032, 0.0019, lace);
}
// ちょう結び
function bow(g, [x, y, z], l, r, col) { const p = (a, b, c) => r4([x + a * l, y + b * l, z + c * l]); g.ball(r * 1.7, x, y, z, col); for (const e of [-1, 1]) { himo(g, [p(0, 0, 0), p(e * 0.45, 0.16, 0.1), p(e * 0.95, 0.02, 0.22), p(e * 0.9, -0.12, 0.34), p(e * 0.4, -0.04, 0.2), p(0, 0, 0)], r, col); himo(g, [p(0, 0, 0), p(e * 0.28, 0.0, 0.34), p(e * 0.5, -0.2, 0.75), p(e * 0.62, -0.38, 1.0)], r, col); } }
// ショートブーツ。底のふちから足首の上まで、輪を積んで作る。[前のz, 後ろのz, 左右の半分, 前の高さ, 横の高さ, 後ろの高さ]
const SHAFT = [[0.092, -0.119, 0.0335, 0.07, 0.07, 0.093], [0.034, -0.115, 0.0325, 0.099, 0.097, 0.111], [0.006, -0.109, 0.031, 0.128, 0.124, 0.132], [0.0, -0.111, 0.0335, 0.157, 0.153, 0.158], [0.002, -0.114, 0.0355, 0.187, 0.181, 0.187]];
const crom = (p, t) => { const n = p.length - 1, q = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(q), f = q - i, A = p[Math.max(0, i - 1)], B = p[i], C = p[i + 1], D = p[Math.min(n, i + 2)]; return B.map((b, j) => 0.5 * (2 * b + (C[j] - A[j]) * f + (2 * A[j] - 5 * b + 4 * C[j] - D[j]) * f * f + (3 * b - A[j] - 3 * C[j] + D[j]) * f * f * f)); };
function bootAt(o, a, v, s, out = 0) {
  const c = Math.cos(a), n = Math.sin(a), [x0, z0] = soleEdge(o, a, s, 0.0005), [x1, z1] = soleEdge(o, a, s, 0.0012), y0 = o.lift(z0) + o.base - 0.002, list = [[x0, y0, z0], [x1, y0 + 0.026 + 0.008 * Math.max(0, -c), z1 * (c > 0 ? 0.985 : 1.01)]];
  for (const [f, b, w, yf, ys, yb] of SHAFT) list.push([n * w - s * 0.002, ys * n * n + (c > 0 ? yf : yb) * c * c, (f + b) / 2 + c * (f - b) / 2]);
  const p = crom(list, v); return [p[0] + n * out, p[1], p[2] + c * out];
}
function ankleBoot(k, g, o, s, { sole, block, line, run }) {
  const D = shade(k.c, -0.08), slump = (a, v) => 0.0011 * Math.sin(v * 46 + Math.sin(a) * 2 + s) * ease3((v - 0.42) / 0.12) * ease3((0.8 - v) / 0.1), at = (a, v, out = 0.0006) => r4(bootAt(o, a, v, s, out)); // 足首のあたりに、うっすらしわ
  g.add(sheet('boots' + s, (u, v) => { const a = -u * TAU; return bootAt(o, a, v, s, slump(a, v)); }, 88, 60, 1, 0.45), bothSides(k.c), 0, 0, 0);
  g.add(sheet('bootsuchi' + s, (u, v) => bootAt(o, u * TAU, 1 - v * 0.6, s, -0.0024), 64, 20, 0.6, 0.3), bothSides(k.pair.in), 0, 0, 0); line(run(49, t => at(t * TAU, 1, -0.001)).slice(0, 48), 0.0019, D, true);
  sole('soko', [[-0.001, 0, 0], [-0.001, 0, 0.95], [0.0018, 0.001, 1], [0.0024, 0.004, 1], [0.0018, 0.0075, 1], [0, 0.0082, 1]], k.c2); block(-0.05, k.c2);
  // 内がわのファスナー、かかとの縫い目、足首のベルトと金具
  const zip = -s * 1.75; line(run(14, t => at(zip, mix(0.24, 0.97, t), 0.0006)), 0.0016, BRASS); g.box(0.003, 0.014, 0.0045, ...at(zip, 0.93, 0.002), BRASS, 0.001); line(run(14, t => at(Math.PI, mix(0.06, 0.98, t), 0.0004)), 0.0008, D);
  const V = a => 0.63 + 0.02 * Math.cos(a); g.add(sheet('bootsobi' + s, (u, v) => { const a = -u * TAU; return bootAt(o, a, V(a) + (v - 0.5) * 0.066, s, 0.0028); }, 72, 3, 0.4, 0.014), bothSides(D), 0, 0, 0); for (const e of [-1, 1]) line(run(37, t => at(t * TAU, V(t * TAU) + e * 0.033, 0.0022)).slice(0, 36), 0.0009, D, true);
  const q = s * 1.32, b = d => at(q + d, V(q), 0.0044), [bx, by, bz] = b(0), h = g.sub(bx, by, bz, 0, q); himo(h, [[-0.0095, 0.0095, 0], [0.0095, 0.0095, 0], [0.0095, -0.0095, 0], [-0.0095, -0.0095, 0]], 0.0016, BRASS, true); h.rod([-0.0095, 0, 0], [0.008, 0, 0.001], 0.0012, BRASS);
}
// 飾りつきのサンダル。つま先の2本のベルトに花、足首にベルト
function sandal(k, g, o, s, { sole, block, line, run }) {
  const gold = M('metal', '#d3ab62'), wood = k.pair.sole, belt = bothSides(k.c), edge = shade(k.c, -0.1); sole('soko', [[-0.001, 0, 0], [-0.001, 0, 0.95], [0.0012, 0.001, 1], [0.0016, 0.004, 1], [0.0012, 0.0078, 1], [-0.001, 0.0092, 1], [-0.0035, 0.0092, 0.94], [-0.0035, 0.0088, 0]], k.pair.in); block(-0.052, wood);
  const across = z => { const q = Math.acos(Math.min(1, Math.max(-1, z / (o.L / 2)))), [a] = soleEdge(o, q, s), [b] = soleEdge(o, -q, s); return [(a + b) / 2, (a - b) / 2]; };
  const strap = (key, z, w, h, skew, up) => { const at = (u, v, out = 0) => { const q = (u - 0.5) * Math.PI, zz = z + skew * Math.sin(q) + (v - 0.5) * w * (1 - 0.18 * Math.abs(Math.sin(q))), [cx, hw] = across(zz); return [cx + Math.sin(q) * (hw + 0.001 + out), o.lift(zz) + 0.004 + (h + up + (0.5 - v) * w * 0.3 + out) * Math.pow(Math.max(0, Math.cos(q)), 0.75), zz]; };
    g.add(sheet(['sandal', key, s].join('/'), (u, v) => at(1 - u, v), 36, 4, 0.4, w * 3), belt, 0, 0, 0); for (const v of [0, 1]) line(run(17, t => r4(at(t, v))), 0.0011, edge); return at; };
  strap('a', 0.052, 0.017, 0.034, 0.017 * s, 0); const top = strap('b', 0.052, 0.017, 0.034, -0.017 * s, 0.0016);
  // 花。花びらは2重、まん中にパール
  const [fx, fy, fz] = top(0.5, 0.5), f = g.sub(fx, fy + 0.0015, fz, 0.32, 0.2 * s), petal = bothSides(k.c2); for (const [n, R, y, tilt, t0] of [[6, 0.0175, 0, 0.16, 0], [5, 0.0118, 0.0022, 0.5, 0.4]]) for (let i = 0; i < n; i++) f.sub(0, y, 0, 0, i / n * TAU + t0).add(sheet(['hanabira', R].join('/'), (u, v) => { const w = Math.pow(Math.sin(Math.PI * Math.min(0.97, v * 0.8 + 0.12)), 0.7) * R * 0.52, q = (u - 0.5) * 2; return [q * w, Math.sin(v * 1.9) * R * tilt + q * q * w * 0.35, v * R * (1 - 0.1 * q * q)]; }, 8, 8, 0.02, 0.02), petal, 0, 0, 0);
  dab(f, 0.0046, 0, 0.0052, 0, M('gloss', '#f8f3e8')); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; dab(f, 0.0015, Math.sin(a) * 0.0058, 0.004, Math.cos(a) * 0.0058, gold); }
  // 足首のベルトと、かかとをささえる革
  const ank = (a, v, out = 0) => [Math.sin(a) * (0.0285 + out) - s * 0.002, 0.108 + 0.007 * Math.cos(a) + (v - 0.5) * 0.0085, -0.071 + Math.cos(a) * (0.0375 + out)];
  g.add(sheet('ashikubi' + s, (u, v) => ank(-u * TAU, v), 56, 2, 0.6, 0.027), belt, 0, 0, 0); for (const v of [0, 1]) line(run(37, t => r4(ank(t * TAU, v))).slice(0, 36), 0.0009, edge, true);
  const wrap = Math.PI * 0.42, back = (u, v) => { const d = (u - 0.5) * 2, a = Math.PI + d * wrap, [px, pz] = soleEdge(o, a, s, 0.0006), base = o.lift(pz) + 0.004, y1 = mix(0.104, o.lift(pz) + 0.007, ease3(Math.abs(d) * 1.35 - 0.1)), y = mix(base, y1, v), t = ease3((y - base - 0.02) / 0.045), [ax, , az] = ank(a, 0.5, 0.0005); return [mix(px, ax, t), y, mix(pz, az, t)]; };
  g.add(sheet('sandalback' + s, (u, v) => back(1 - u, v), 44, 14, 0.4, 0.21), belt, 0, 0, 0); line(run(33, t => r4(back(t, 1))), 0.0011, edge);
  const q = s * 1.45, [bx, by, bz] = ank(q, 0.5, 0.0016), h = g.sub(bx, by, bz, 0, q); himo(h, [[-0.006, 0.0068, 0], [0.006, 0.0068, 0], [0.006, -0.0068, 0], [-0.006, -0.0068, 0]], 0.0011, gold, true); h.rod([-0.006, 0, 0], [0.005, 0, 0.0008], 0.0009, gold);
}
// 左右そろえて置く。gap: 中心どうしの間
const pairOf = (gap, kindOf) => k => { const [kind, pair] = kindOf(k); k.pair = pair; for (const s of [-1, 1]) { const q = k.sub(0, 0, 0); q.pair = pair; shoe(q, kind, s, s * gap / 2, s > 0 ? 0 : 0.0015, s * 0.035); } };
const mensShoes = pairOf(0.112, k => k.pose === 'sneaker' ? ['sneaker', { in: M('fabric', '#d9d4c8'), gum: M('matte', '#a9764a'), patch: shade(k.c, 0.14) }] : ['kawa', { in: M('leather', '#a9825a') }]);
const ladiesShoes = pairOf(0.094, k => k.pose === 'boots' ? ['boots', { in: M('leather', '#cdb08a') }] : k.pose === 'sandal' ? ['sandal', { in: M('matte', '#d9bc98'), sole: M('wood', '#a87848') }] : ['pumps', { in: M('leather', '#d8c0a2') }]);

// ---------- カウンターに置くコンロ ----------
// 火口は kitchen.js のキッチンと同じ物。上に、なべや、やかんを置ける
Object.assign(ART, {
  ihtop: (x, w, h) => ihFace(x, w, h, w / 0.572), ihone: (x, w, h) => ihFace(x, w, h, w / 0.332),
});
function ihFace(x, w, h, s) { // s: 1m が何ピクセルか
  const white = a => `rgba(214,218,222,${a})`, text = (t, a, b, l) => { x.fillStyle = white(0.85); x.font = `600 ${s * l}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, a, b); }, circle = (a, b, r, l, c) => { x.strokeStyle = white(c); x.lineWidth = s * l; x.beginPath(); x.arc(a, b, r * s, 0, 7); x.stroke(); };
  const ring = (cx, cz, r) => { const a = w / 2 + cx * s, b = h / 2 + cz * s; circle(a, b, r, 0.0016, 0.85); circle(a, b, r * 0.62, 0.0007, 0.45); for (let i = 0; i < 4; i++) { const c = Math.cos(i * 1.5708) * r * s, n = Math.sin(i * 1.5708) * r * s; x.beginPath(); x.moveTo(a + c * 0.9, b + n * 0.9); x.lineTo(a + c * 1.08, b + n * 1.08); x.stroke(); } text('IH', a, b, r * 0.15); };
  const pad = cx => { const a = w / 2 + cx * s, y = h / 2 + 0.186 * s; for (const [d, t] of [[-0.052, '−'], [0.052, '+']]) { circle(a + d * s, y, 0.0088, 0.0008, 0.6); text(t, a + d * s, y + s * 0.0006, 0.013); } for (let i = 0; i < 5; i++) { x.fillStyle = i < 3 ? '#ff7a3c' : 'rgba(255,122,60,.2)'; x.fillRect(a + (-0.0294 + i * 0.0125) * s, y - 0.0022 * s, 0.0088 * s, 0.0044 * s); } };
  x.fillStyle = '#0d0e10'; x.fillRect(0, 0, w, h); if (w < h) { ring(0, -0.035, 0.105); pad(0); } else { ring(-0.14, 0.03, 0.1); ring(0.14, 0.03, 0.1); ring(0, -0.15, 0.062); pad(-0.14); pad(0.14); }
}
function hobUnit(k) {
  const p = k.pose || 'gas', ih = p.startsWith('ih'), W = p.endsWith('1') ? 0.36 : 0.6, D = 0.5; k.box(W, 0.0055, D, 0, 0, 0, k.c2, 0.0022); k.box(W - 0.012, 0.0085, D - 0.012, 0, 0, 0, k.c, 0.003);
  if (ih) { const m = k.add(plainPlane(W - 0.028, D - 0.028), picturePaint(W < 0.5 ? 'ihone' : 'ihtop', W < 0.5 ? 1024 : 1536, Math.round((W < 0.5 ? 1024 : 1536) * (D - 0.028) / (W - 0.028)), W < 0.5 ? ART.ihone : ART.ihtop, { roughness: 0.1 }), 0, 0.0088, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; return; }
  const g = k.sub(0, 0.0085 - 0.8875, 0), GAP = M('matte', '#2b2927'), INOX = M('metal', '#b9bcbf'), knobs = W < 0.5 ? [0] : [-0.14, 0, 0.14]; if (W < 0.5) burner(g, 0, -0.035, 0.084); else { burner(g, -0.145, 0.035, 0.084); burner(g, 0.145, 0.035, 0.074); burner(g, 0, -0.112, 0.052); }
  k.box(W - 0.12, 0.006, 0.028, 0, 0.008, -0.214, INOX, 0.002); const n = Math.round((W - 0.15) / 0.029); for (let i = 0; i < n; i++) k.box(0.018, 0.0012, 0.014, (i - (n - 1) / 2) * 0.029, 0.0133, -0.214, GAP, 0.0005).castShadow = false; // 奥の排気口
  for (const x of knobs) { k.cyl(0.0205, 0.0215, 0.003, x, 0.0085, 0.196, M('metal', '#8a8c90')); k.cyl(0.0155, 0.0168, 0.016, x, 0.0115, 0.196, STEEL); k.box(0.0026, 0.0012, 0.013, x, 0.0272, 0.19, GAP, 0.0004).castShadow = false; }
}

// ---------- 原稿用紙 ----------
// B4よこ、20字×20行。升目の色が k.c2。文字は、右上から縦に1升ずつ書く
const PAGE = [0.364, 0.257], NOVEL = {
  first: ['', '　　春を待つ部屋', '', '', '　雨の音で目が覚めた。', '　窓の外はまだ暗く、街灯の明かりだけが、', 'ぬれた道をぼんやりと照らしている。時計を', '見ると、五時を少し回ったところだった。', '　机の上には、昨夜の珈琲が半分ほど残って', 'いる。冷めきったそれをひと口だけ飲んで、', '私は、書きかけの原稿の前に座った。', '「続きは、明日にしよう」', '　そう言ったのは、確かに私だ。けれども、', 'その明日が、もう来てしまっている。', '　万年筆のふたを開ける。インクの匂いが、', 'ほんの少しだけ、部屋の空気を変えた。', '　あの子が帰ってくるまでに、最後の一行を', '書き上げておきたかった。', '　この部屋で待っていると、約束したのだ。', ''],
  half: ['手紙には、たった一行だけ書かれていた。', '「窓辺の花は、もう咲きましたか」', '　私は顔を上げて、窓のほうを見た。小さな', '鉢植えの、まだかたいつぼみの先が、朝の光', 'の中で、うっすらと色づいている。', '　もうすぐですよ、と声に出してみる。', '　返事の代わりに、猫がひとつ、あくびを'],
};
const HAND = '"Klee One", Klee, "UD Digi Kyokasho N-R", "YuKyokasho", "Zen Maru Gothic", sans-serif';
const genko = (page, paper, line) => skinned(['genko', page, paper, line].join(), () => { const t = canvasTexture(1456, 1028, (x, w, h) => {
  x.fillStyle = paper; x.fillRect(0, 0, w, h); const s = 44, gap = 17, top = (h - s * 20) / 2, mid = 56, left = (w - (s + gap) * 20 - mid) / 2, colX = c => left + (19 - c) * (s + gap) + (c < 10 ? mid : 0) + gap / 2; // c: 右から数えた行
  x.strokeStyle = line; x.lineWidth = 2; for (let c = 0; c < 20; c++) { x.globalAlpha = 0.75; x.strokeRect(colX(c), top, s, s * 20); x.globalAlpha = 0.5; for (let r = 1; r < 20; r++) { x.beginPath(); x.moveTo(colX(c), top + r * s); x.lineTo(colX(c) + s, top + r * s); x.stroke(); } }
  x.globalAlpha = 0.9; x.lineWidth = 4; x.strokeRect(left - 5, top - 5, (s + gap) * 20 + mid + 10, s * 20 + 10); x.fillStyle = line; const m = left + (s + gap) * 10 + mid / 2; for (const [y, d] of [[top + s * 4, 1], [top + s * 16, -1]]) { x.beginPath(); x.moveTo(m - 17, y); x.lineTo(m + 17, y); x.lineTo(m + 17, y + d * 34); x.lineTo(m, y + d * 17); x.lineTo(m - 17, y + d * 34); x.fill(); }
  x.font = `500 15px ${HAND}`; x.textAlign = 'right'; x.fillText('20 × 20', w - left, h - top + 32); x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#262a38';
  (NOVEL[page] || []).forEach((l, c) => { [...l].forEach((ch, r) => { if (ch === '　') return; const n = c * 31 + r * 7, big = page === 'first' && c === 1, dot = '、。'.includes(ch), q = '「」ー'.includes(ch); x.save(); x.translate(colX(c) + s / 2 + (rnd(n) - 0.5) * 4 + (dot ? s * 0.5 : 0), top + (r + 0.5) * s + (rnd(n + 3) - 0.5) * 4 - (dot ? s * 0.5 : 0)); x.rotate((rnd(n + 5) - 0.5) * 0.09 + (q ? Math.PI / 2 : 0)); x.font = `500 ${(big ? 41 : 34) + rnd(n + 9) * 3}px ${HAND}`; x.globalAlpha = 0.8 + rnd(n + 11) * 0.2; x.fillText(ch, 0, 0); x.restore(); }); });
  if (page === 'first') { x.strokeStyle = '#b5423c'; x.lineWidth = 3.5; const a = colX(9); x.beginPath(); for (let i = 0; i <= 30; i++) x.lineTo(a - 7 + Math.sin(i * 0.9) * 1.6, top + s * (8 + i * 0.17)); x.stroke(); x.beginPath(); x.arc(colX(15) + s / 2, top + s * 9.5, s * 0.62, 0.3, 6.8); x.stroke(); } // 赤えんぴつの直し
}); t.anisotropy = 8; return { map: t, roughness: 0.92 }; });
// 紙1枚。seed ごとに、そり方が少しちがう
const leafGeo = (seed, curl) => cached(geoCache, ['genkoleaf', seed, curl].join(), () => { const g = new THREE.PlaneGeometry(1, 1, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, b = p.getY(i) * 2, lift = curl * (Math.pow(Math.max(0, (a * (seed % 2 ? 1 : -1) + b * (seed % 3 ? 1 : -1)) / 2), 3) * 0.022 + 0.0022 * (1 + Math.sin(a * 2.4 + seed)) * Math.abs(b)); p.setXYZ(i, a / 2 * PAGE[0], lift, -b / 2 * PAGE[1]); } g.computeVertexNormals(); return g; });
const ballGeo = seed => cached(geoCache, 'genkoball' + seed, () => { const g = new THREE.IcosahedronGeometry(1, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], f = (a, s) => Math.abs(vnoise(v[0] * a + v[2] * a * 0.6 + 40, v[1] * a + v[2] * a * 0.8 + 40, 99, 99, s + seed) - 0.5) * 2, r = 0.92 - 0.3 * Math.pow(1 - f(2.1, 400), 5) - 0.2 * Math.pow(1 - f(4.3, 410), 4) + 0.12 * f(3, 420); p.setXYZ(i, v[0] * r, v[1] * r * 0.86, v[2] * r); } const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.7); g.computeVertexNormals(); return g; });
const fountainPen = (k, x, y, z, ry) => {
  const g = k.sub(x, y + 0.0066, z, 0, ry), b = g.sub(0, 0, 0); b.g.rotation.z = Math.PI / 2; const ink = M('gloss', '#17181c'), gold = M('metal', '#cda84f');
  b.lathe([[0.0002, -0.068], [0.0038, -0.0665], [0.0055, -0.058], [0.0062, -0.03], [0.0062, 0.018], [0.0056, 0.03], [0.0046, 0.0335], [0.0042, 0.046], [0.0046, 0.0485], [0.0002, 0.049]], ink, 0, 0, 0); for (const [q, r, h] of [[-0.012, 0.0065, 0.0035], [-0.0065, 0.0065, 0.0012], [0.031, 0.0052, 0.0014]]) b.cyl(r, r, h, 0, q, 0, gold);
  b.add(sheet('ko-pennib', (u, v) => { const w = 0.0036 * Math.pow(1 - v, 0.7) * (1 + 0.5 * Math.sin(v * 3)), q = (u - 0.5) * 2; return [0.0034 - q * q * 0.0022 * (1 - v), 0.047 + v * 0.019, q * w]; }, 8, 12, 0.01, 0.02), bothSides(gold), 0, 0, 0); b.rod([0.0062, -0.052, 0], [0.0074, -0.016, 0], 0.0011, gold); b.ball(0.0017, 0.0075, -0.016, 0, gold);
}
const manuscript = (k) => {
  const paper = hexOf(k.c), line = hexOf(k.c2), pose = k.pose, put = (page, x, y, z, ry, seed, curl) => { const g = k.sub(x, y, z, 0, ry), m = g.add(leafGeo(seed, curl), genko(page, paper, line), 0, 0, 0); m.material = skinnedTwo(m.material); return m; };
  const ball = (x, z, s, r) => { const m = k.add(ballGeo(s % 3), genko('blank', paper, line), x, r * 0.72, z); m.scale.setScalar(r); m.rotation.set(s, s * 2.3, s * 0.7); };
  const block = (n, x, z) => { for (let i = 0; i < n; i++) { const h = 0.0026; k.sub(x + (rnd(i + 3) - 0.5) * 0.004, i * h, z + (rnd(i + 9) - 0.5) * 0.004, 0, (rnd(i + 5) - 0.5) * 0.02).box(PAGE[0], h * 0.92, PAGE[1], 0, 0, 0, shade(k.c, -0.02 - rnd(i) * 0.03), 0.0004); } return n * 0.0026; };
  if (pose === 'chira') {
    [['blank', -0.27, -0.17, 0.5], ['half', 0.24, -0.19, -0.35], ['blank', 0.02, -0.02, 1.9], ['first', -0.2, 0.17, -0.22], ['blank', 0.29, 0.1, 0.85], ['half', 0.07, 0.2, 0.12]].forEach(([p, x, z, a], i) => put(p, x, 0.001 + i * 0.0032, z, a, i, i === 5 ? 0.8 : 0.12)); ball(-0.4, 0.02, 1, 0.034); ball(0.41, -0.06, 2, 0.038); ball(0.33, 0.3, 4, 0.032); ball(-0.03, -0.27, 5, 0.036); fountainPen(k, -0.2, 0.0145, 0.2, 0.5); return;
  }
  if (pose === 'kaki') { const y = block(3, -0.02, 0); put('half', -0.02, y + 0.0004, 0, 0.01, 1, 0.7); fountainPen(k, -0.02, y + 0.001, 0.045, 0.75); ball(0.213, -0.085, 1, 0.031); ball(0.222, 0.04, 2, 0.027); const e = k.sub(0.2, 0, 0.105, 0, 0.5); e.box(0.03, 0.011, 0.018, 0.004, 0, 0, M('matte', '#f4f3ef'), 0.003); e.box(0.027, 0.0118, 0.0186, -0.006, -0.0002, 0, M('matte', '#3f63a0'), 0.001); return; }
  const y = block(9, 0, 0); put('first', 0, y + 0.0003, 0, 0, 1, 0.18);
  const c = k.sub(PAGE[0] / 2 - 0.02, y / 2, -PAGE[1] / 2 + 0.018, 0, -0.785), black = M('gloss', '#1d1e22'), steel = M('metal', '#b9bcbf'); // 右上のかどを、ダブルクリップでとめる
  c.box(0.034, y + 0.004, 0.004, 0, -y / 2 - 0.0016, -0.0195, black, 0.0012); for (const s of [-1, 1]) { const p = c.sub(0, s * (y / 2 + 0.0012), -0.011, s * 0.06); p.box(0.034, 0.0012, 0.018, 0, -0.0006, 0, black, 0.0004); } c.tube([[-0.0125, y / 2 + 0.002, -0.003], [-0.0105, y / 2 + 0.0034, 0.008], [-0.0065, y / 2 + 0.0044, 0.024], [0, y / 2 + 0.0047, 0.0275], [0.0065, y / 2 + 0.0044, 0.024], [0.0105, y / 2 + 0.0034, 0.008], [0.0125, y / 2 + 0.002, -0.003]], 0.0008, steel);
  fountainPen(k, 0.03, y + 0.002, 0.07, -0.28);
}
const skinnedTwo = m => cached(matCache, 'komonotwo' + m.uuid, () => { const c = m.clone(); c.side = THREE.DoubleSide; c.userData = { ...m.userData }; if (REAL) realMats.push(c); return c; });

// ---------- まるい形とガラス ----------
// 面のうら表をひっくり返して、外を表にする(逆だと自分の影で暗くなる)
const outward = g => { if (!g.userData.out) { g.userData.out = true; const d = g.index.array, n = g.attributes.normal.array; for (let i = 0; i < d.length; i += 3) { const t = d[i]; d[i] = d[i + 1]; d[i + 1] = t; } for (let i = 0; i < n.length; i++) n[i] = -n[i]; } return g; };
const fruitGeo = (key, prof, bumpy) => outward(sheet('ko-fruit' + key, (u, v) => { const a = -u * TAU, s = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(s)), f = s - i, p0 = prof[Math.max(0, i - 1)], p1 = prof[i], p2 = prof[i + 1], p3 = prof[Math.min(prof.length - 1, i + 2)], c = n => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * f + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * f * f + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * f * f * f), r = Math.max(0, c(0)) * (bumpy ? bumpy(a, v) : 1); return [Math.sin(a) * r, c(1), Math.cos(a) * r]; }, 40, 36, 1, 1));
// ---------- ウォーターサーバー ----------
const clearOf = (key, o) => skinned(key, () => ({ roughness: 0.06, transparent: true, side: THREE.DoubleSide, depthWrite: false, ...o }), REAL ? {} : { roughness: 0.3 });
// 四角い柱。上から見た形 outline を、高さ h まで立ち上げる
const pillar = (k, key, outline, h, y, z, col, holes = () => []) => { const m = k.add(cutPlate('ko-' + key, outline, holes, h, 0.0025), paint(col), 0, y, z); m.rotation.x = -Math.PI / 2; return m; };
const alcove = (W, D, w, d) => () => { const s = new THREE.Shape(), a = W / 2, b = D / 2, q = 0.035, i = w / 2, e = -b + d; s.moveTo(-a + q, b); s.absarc(-a + q, b - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, Math.PI, Math.PI * 1.3); s.lineTo(-i, -b + 0.004); s.lineTo(-i, e - 0.02); s.absarc(-i + 0.02, e - 0.02, 0.02, Math.PI, Math.PI / 2, true); s.absarc(i - 0.02, e - 0.02, 0.02, Math.PI / 2, 0, true); s.lineTo(i, -b + 0.004); s.lineTo(a - q * 0.41, -b + q * 0.19); s.absarc(a - q, -b + q, q, -Math.PI * 0.3, 0); s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, Math.PI / 2); return s; };
const serverTap = (k, x, y, z, col) => { k.cyl(0.0125, 0.0135, 0.02, x, y + 0.008, z, M('gloss', '#e6e6e4')); k.cyl(0.0075, 0.009, 0.03, x, y - 0.02, z, M('gloss', '#e6e6e4')); k.box(0.03, 0.01, 0.046, x, y + 0.028, z + 0.009, col, 0.004); }
const cupOfWater = (k, x, y, z) => { const c = k.add(fruitGeo('mizucup', [[0.0004, 0.004], [0.02, 0.004], [0.026, 0.0055], [0.0285, 0.03], [0.031, 0.075], [0.0318, 0.0765], [0.0318, 0.0765], [0.0305, 0.0745], [0.0275, 0.03], [0.0245, 0.009], [0.0004, 0.008]]), clearOf('mizucup', { color: '#e8f2f4', opacity: 0.3 }), x, y, z), w = k.cyl(0.0288, 0.0246, 0.048, x, y + 0.0095, z); w.material = clearOf('mizu', { color: '#b9dcea', opacity: 0.5 }); c.castShadow = w.castShadow = false; c.renderOrder = 2; w.renderOrder = 1; };
ART.mizupanel = (x, w, h) => { x.fillStyle = '#16181b'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; const f = (s, n) => x.font = `500 ${n}px "Zen Maru Gothic", sans-serif`; [['冷水', '#7cc4f0'], ['常温', '#dfe5e6'], ['温水', '#ff8f6a']].forEach(([t, c], i) => { const cx = w * (0.22 + i * 0.28), cy = h * 0.42; x.strokeStyle = c; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, h * 0.2, 0, 7); x.stroke(); x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - h * 0.12); x.bezierCurveTo(cx + h * 0.05, cy - h * 0.03, cx + h * 0.075, cy + h * 0.02, cx + h * 0.075, cy + h * 0.045); x.arc(cx, cy + h * 0.045, h * 0.075, 0, Math.PI); x.bezierCurveTo(cx - h * 0.075, cy + h * 0.02, cx - h * 0.05, cy - h * 0.03, cx, cy - h * 0.12); x.fill(); f(t, h * 0.13); x.fillText(t, cx, h * 0.77); }); x.fillStyle = '#7ef0a4'; x.beginPath(); x.arc(w * 0.93, h * 0.2, h * 0.03, 0, 7); x.fill(); };
const waterServer = (k) => {
  const slim = k.pose === 'slim', W = slim ? 0.27 : 0.31, D = slim ? 0.33 : 0.33, F = D / 2, dark = M('matte', '#2a2c30'), steel = M('metal', '#c3c6c9'), id = k.pose, rect = () => roundRect(W, D, 0.035), y0 = slim ? 0.8 : 0.66, hole = slim ? 0.24 : 0.24, top = slim ? 1.24 : 0.99;
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.016, 0.016, 0.014, x * (W / 2 - 0.045), 0, z * (F - 0.045), dark);
  pillar(k, 'mizulow' + id, rect, y0 - 0.012, 0.012, 0, k.c); pillar(k, 'mizumid' + id, alcove(W, D, W - 0.07, 0.125), hole, y0, 0, k.c); pillar(k, 'mizuup' + id, rect, top - y0 - hole, y0 + hole, 0, k.c);
  k.box(W - 0.074, hole - 0.002, 0.004, 0, y0 + 0.001, F - 0.1235, k.c2, 0.001); // くぼみの奥
  k.box(W - 0.078, 0.012, 0.112, 0, y0, F - 0.066, dark, 0.004); for (let i = 0; i < 9; i++) k.box(W - 0.1, 0.0022, 0.0035, 0, y0 + 0.0118, F - 0.112 + i * 0.0112, steel, 0.0008); // 水受け
  k.box(W - 0.11, 0.022, 0.06, 0, y0 + hole - 0.022, F - 0.088, dark, 0.004); cupOfWater(k, slim ? 0 : -0.052, y0 + 0.014, F - 0.062);
  if (slim) { // ボトルは足元の扉の中。上の面が、手前にふれる操作の板
    k.cyl(0.0085, 0.0095, 0.024, 0, y0 + hole - 0.043, F - 0.072, steel); const p = k.add(plainPlane(W - 0.05, 0.105), picturePaint('mizupanel', 1024, 490, ART.mizupanel, { roughness: 0.12 }), 0, y0 + hole + 0.092, F + 0.0036); p.castShadow = false; k.box(W - 0.046, 0.109, 0.004, 0, y0 + hole + 0.0375, F + 0.0012, M('gloss', '#16181b'), 0.0018);
    k.box(W - 0.026, 0.56, 0.012, 0, 0.05, F + 0.002, k.c, 0.005); k.box(W - 0.09, 0.012, 0.007, 0, 0.592, F + 0.0065, k.c2, 0.003); k.box(W - 0.05, 0.01, D - 0.06, 0, top - 0.002, 0, k.c2, 0.004);
  } else { // 上に、さかさまのボトル
    serverTap(k, -0.052, y0 + hole - 0.05, F - 0.068, M('gloss', '#4b8fd0')); serverTap(k, 0.052, y0 + hole - 0.05, F - 0.068, M('gloss', '#d0503f')); k.box(W - 0.05, 0.5, 0.006, 0, 0.075, F - 0.001, shade(k.c, 0.02), 0.003); for (let i = 0; i < 6; i++) k.box(W - 0.13, 0.004, 0.002, 0, 0.1 + i * 0.012, F + 0.002, shade(k.c, -0.25), 0.0008);
    for (const [x, c] of [[-0.024, '#7cc4f0'], [0, '#7ef0a4'], [0.024, '#ff8f6a']]) { const m = k.disc(0.0035, 0.002, x, y0 + hole + 0.045, F + 0.001, M('matte', c)); m.material = glowPaint(c, REAL ? 1.3 : 1); m.castShadow = false; }
    k.lathe([[0.1, top - 0.004], [0.125, top], [0.128, top + 0.008], [0.118, top + 0.02], [0.08, top + 0.022], [0.06, top + 0.012]], k.c2, 0, 0, 0);
    const rib = [[0.0004, 0.006], [0.028, 0.006], [0.03, 0.03], [0.06, 0.048], [0.112, 0.082], [0.128, 0.104]]; for (let i = 0; i < 5; i++) { const y = 0.118 + i * 0.05; rib.push([0.131, y], [0.131, y + 0.024], [0.1265, y + 0.031], [0.1265, y + 0.041]); } rib.push([0.131, 0.375], [0.126, 0.392], [0.1, 0.399], [0.06, 0.394], [0.0004, 0.392]);
    const fill = 0.31, wet = rib.filter(p => p[1] < fill).map(([r, y]) => [Math.max(0.0004, r - 0.0035), y + 0.002]), b = k.lathe(rib, null, 0, top + 0.004, 0, clearOf('mizubottle', { color: '#a9cfe6', opacity: 0.34 })), w = k.lathe([...wet, [0.1235, fill], [0.12, fill + 0.0005], [0.0004, fill + 0.0005]], null, 0, top + 0.004, 0, clearOf('mizunaka', { color: '#8fc3e2', opacity: 0.5 })); b.castShadow = false; b.renderOrder = 2; w.renderOrder = 1; w.castShadow = true;
  }
}

// ---------- 缶ビール ----------
// 350mlの缶。ラベルは、この部屋だけの架空のビール「よいまち麦酒」
const CANR = 0.033, CANH = 0.122, CAN = [[0.0215, 0], [0.0245, 0.0006], [0.0285, 0.0045], [0.0325, 0.0105], [CANR, 0.0145], [CANR, 0.105], [0.0322, 0.1095], [0.0285, 0.1155], [0.0268, 0.1178], [0.0272, 0.1196], [0.0278, 0.1208], [0.0274, 0.1218], [0.0264, 0.1214], [0.026, 0.119]];
const canAt = v => { const y = v * CANH; for (let i = 1; i < 12; i++) if (y <= CAN[i][1]) { const a = CAN[i - 1], b = CAN[i]; return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return 0.0274; };
const canArt = (base, ink, dull) => skinned(['kan', base, ink, dull].join(), () => { const t = canvasTexture(1100, 640, (x, w, h) => { // 横がひとまわり、縦が高さ
  const X = h / CANH, y = v => h - v * X, c = w / 2, gold = '#d3ac58', tone = v => '#' + new THREE.Color(base).offsetHSL(0, 0, v).getHexString(); x.fillStyle = tone(0); x.fillRect(0, 0, w, h);
  for (const q of [0, w / 2, w]) { // 前と後ろに、同じ絵
    x.save(); x.translate(q, 0); const m = y(0.066), R = 118; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; x.strokeStyle = i % 2 ? gold : tone(0.12); x.globalAlpha = 0.55; x.lineWidth = 3; x.beginPath(); x.moveTo(Math.cos(a) * (R + 14), m + Math.sin(a) * (R + 14)); x.lineTo(Math.cos(a) * (R + 40), m + Math.sin(a) * (R + 40)); x.stroke(); } x.globalAlpha = 1;
    x.fillStyle = gold; x.beginPath(); x.arc(0, m, R + 7, 0, 7); x.fill(); x.fillStyle = ink; x.beginPath(); x.arc(0, m, R, 0, 7); x.fill(); x.fillStyle = '#f3dc9a'; x.beginPath(); x.arc(8, m - 54, 38, 0, 7); x.fill(); x.fillStyle = ink; x.beginPath(); x.arc(24, m - 64, 34, 0, 7); x.fill(); // 三日月
    x.fillStyle = gold; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { x.save(); x.translate(s * (100 - i * 0.5 - i * i * 0.8), m + 46 - i * 20); x.rotate(s * (0.5 - i * 0.08)); x.beginPath(); x.ellipse(0, 0, 6, 13, 0, 0, 7); x.fill(); x.restore(); } // 麦の穂
    x.fillStyle = '#fbf4e2'; x.textAlign = 'center'; x.font = '900 42px "Zen Kaku Gothic New", sans-serif'; x.fillText('よいまち', 0, m + 32); x.font = '700 27px "Zen Kaku Gothic New", sans-serif'; x.fillText('麦 酒', 0, m + 70);
    x.fillStyle = gold; x.fillRect(-150, y(0.0305), 300, 3); x.fillStyle = '#fbf4e2'; x.font = '700 25px "Zen Kaku Gothic New", sans-serif'; x.fillText('YOIMACHI BEER', 0, y(0.0305) + 34); x.font = '500 17px "Zen Kaku Gothic New", sans-serif'; x.fillText('お酒   350ml', 0, y(0.0305) + 60); x.restore(); }
  for (const q of [w / 4, w * 0.75]) { x.fillStyle = 'rgba(251,244,226,.75)'; x.textAlign = 'center'; x.font = '500 12px "Zen Kaku Gothic New", sans-serif'; for (let i = 0; i < 9; i++) x.fillRect(q - 52, y(0.088) + i * 16, 60 + rnd(i) * 44, 4); x.fillStyle = '#f7f2e6'; x.fillRect(q - 46, y(0.048), 92, 62); x.fillStyle = '#1b1b1b'; for (let i = 0; i < 26; i++) x.fillRect(q - 40 + i * 3.1, y(0.048) + 6, 0.8 + rnd(i + 4) * 1.6, 50); }
  x.fillStyle = gold; x.fillRect(0, y(0.1035), w, 5); x.fillRect(0, y(0.0175), w, 5); x.fillStyle = '#c9ccd0'; x.fillRect(0, 0, w, y(0.108)); x.fillRect(0, y(0.0125), w, h);
}); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; return { map: t, roughness: dull ? 0.42 : 0.3, metalness: REAL ? 0.45 : 0.1, clearcoat: 0.25, clearcoatRoughness: 0.3, side: THREE.DoubleSide }; });
// つぶし方。高さ t(0〜1)での、まん中の線の [横ずれ, 高さ, かたむき] と、輪切りの [幅, 奥行き]。seed: へこみのちがい
const DENT = {
  hera: { path: t => [0.02 * Math.sin(t * 2.6) * t, (t - 0.1 * ease3(t)) * CANH, -0.52 * ease3((t - 0.25) / 0.5)], cut: t => { const q = Math.exp(-Math.pow((t - 0.5) / 0.23, 2)); return [1 - 0.66 * q, 1 + 0.27 * q]; }, rough: 0.0042, seed: 3 }, // 手でにぎって、まん中がぺこっとへこんだ缶
  oreta: { path: t => [0.034 * ease3((t - 0.35) / 0.5), CANH * (t < 0.5 ? t * 0.8 : 0.4 + (t - 0.5) * 0.62), -0.95 * ease3((t - 0.3) / 0.45)], cut: t => { const q = Math.exp(-Math.pow((t - 0.5) / 0.2, 2)); return [1 - 0.52 * q, 1 + 0.3 * q]; }, rough: 0.0048, seed: 8 }, // 折れまがった缶
  pesha: { path: t => [0.004 * Math.sin(t * 9), CANH * (0.29 * t + 0.03 * Math.sin(t * TAU)), 0.09 * Math.sin(t * 5)], cut: t => { const f = 1 + 0.17 * Math.sin(t * TAU * 3) * Math.sin(Math.PI * t); return [f, f * (1 + 0.1 * Math.sin(Math.PI * t))]; }, rough: 0.0052, seed: 14 }, // 上からふんだ、ぺしゃんこの缶
};
const canPoint = (d, t, x, z) => { const [ox, y, a] = d.path(t), c = Math.cos(a), s = Math.sin(a); return [ox + x * c, y + x * s, z]; };
const canBody = kind => sheet('ko-kan' + kind, (u, v) => { const a = u * TAU, r = canAt(v), d = DENT[kind]; let x = -Math.sin(a) * r, z = -Math.cos(a) * r; if (!d) return [x, v * CANH, z];
  const [sx, sz] = d.cut(v), mid = ease3((Math.min(v, 1 - v) - 0.07) / 0.14), n = Math.abs(vnoise(u * 7 + 0, v * 5 + 9, 7, 99, 600 + d.seed) * 2 - 1) + 0.6 * Math.abs(vnoise(u * 13, v * 8 + 20, 13, 99, 610 + d.seed) * 2 - 1), k = 1 + d.rough * 32 * (0.55 - n) * mid; return canPoint(d, v, x * sx * k, z * sz * k); }, 96, 64, 1, 1);
// 絵の向きに合わせて、uv を [ひとまわり, 高さ] に入れかえる
const canGeo = kind => cached(geoCache, 'ko-kanuv' + kind, () => { const g = canBody(kind).clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); return g; });
const canOf = (k, x, y, z, ry, o = {}) => { // kind: つぶし方、open: 開けてある、lie: 横にたおす角度
  const p = k.sub(x, y, z, 0, ry), g = p.sub(0, 0, 0), d = DENT[o.kind], tin = M('gloss', '#b4b8bd'), dark = M('matte', '#191a1c'); if (o.lie) { g.g.rotation.set(Math.PI / 2, 0, 0); g.g.rotation.order = 'YXZ'; g.g.rotation.z = o.lie; }
  g.add(canGeo(o.kind || ''), canArt(hexOf(k.c), hexOf(k.c2), !!d), 0, 0, 0); g.cyl(0.0225, 0.0225, 0.001, 0, 0.0025, 0, tin);
  const top = g.sub(0, 0, 0); if (d) { const [ox, h, a] = d.path(1); top.g.position.set(ox, h, 0); top.g.rotation.z = a; top.g.translateY(-CANH); }
  top.cyl(0.0258, 0.0258, 0.001, 0, 0.1178, 0, tin); top.tube(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return r4([Math.sin(a) * 0.0236, 0.1189, Math.cos(a) * 0.0236]); }), 0.0006, tin, true);
  if (o.open) { const m = top.cyl(0.0082, 0.0082, 0.0004, 0, 0.1188, 0.0115, dark); m.scale.set(1, 1, 1.12); m.castShadow = false; }
  const tab = top.sub(0, 0.1192, -0.0005, o.open ? -0.1 : 0); tab.add(cutPlate('ko-kantab', () => { const s = roundRect(0.0135, 0.0225, 0.0062, 0, 0.0035); return s; }, () => [roundRect(0.0078, 0.0068, 0.0032, 0, 0.0088, THREE.Path)], 0.0011, 0.0003), paint(tin), 0, 0.0002, 0).rotation.x = -Math.PI / 2; tab.cyl(0.0021, 0.0024, 0.0017, 0, 0, 0, tin); return g;
};
// ビールの入ったグラス。泡は、少しもこもこ
const beerGlass = (k, x, z) => {
  const c = k.add(fruitGeo('beerglass', [[0.0004, 0.006], [0.02, 0.006], [0.0268, 0.0005], [0.0282, 0.003], [0.0295, 0.05], [0.0325, 0.128], [0.0328, 0.1305], [0.0316, 0.1295], [0.0282, 0.05], [0.0262, 0.0125], [0.0004, 0.011]]), clearOf('beerglass', { color: '#eef4f4', opacity: 0.03 }), x, 0, z); c.castShadow = false; c.renderOrder = 3;
  const edge = clearOf('beeredge', { color: '#eef4f4', opacity: 0.3 }); for (const m of [k.lathe([[0.0004, 0.0008], [0.0255, 0.0008], [0.0262, 0.0108], [0.0004, 0.0108]], null, x, 0, z, clearOf('beerfoot', { color: '#dfe8e8', opacity: 0.09 })), k.lathe([[0.0318, 0.1288], [0.0331, 0.1296], [0.0331, 0.1306], [0.0322, 0.1312], [0.0315, 0.1304], [0.0318, 0.1288]], null, x, 0, z, edge)]) { m.castShadow = false; m.renderOrder = 3; }
  const b = k.add(fruitGeo('beer', [[0.0004, 0.0125], [0.018, 0.0125], [0.0255, 0.014], [0.0278, 0.05], [0.0293, 0.088], [0.0296, 0.0965], [0.0293, 0.0985], [0.0275, 0.099], [0.012, 0.099], [0.0004, 0.099]]), skinned('beer', () => ({ color: '#d08c00', emissive: '#9c6800', emissiveIntensity: 0.34, roughness: 0.5 })), x, 0, z); b.renderOrder = 1; const foam = M('matte', '#fbf3df');
  k.add(outward(sheet('ko-awa', (u, v) => { const a = -u * TAU, s = v < 0.5 ? v * 2 : 1, q = v < 0.5 ? 0 : (v - 0.5) * 2, r = v < 0.5 ? mix(0.0297, 0.0311, s) : 0.0311 * Math.cos(q * 1.5708), lump = q * (vnoise(Math.sin(a) * r * 260 + 40, Math.cos(a) * r * 260 + 40, 99, 99, 630) - 0.4) * 0.005; return [Math.sin(a) * r, 0.0985 + s * 0.0275 + Math.sin(q * 1.5708) * 0.0075 + lump, Math.cos(a) * r]; }, 48, 26, 0.2, 0.05)), bothSides(foam), x, 0, z).renderOrder = 2;
  for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, y = 0.022 + rnd(i + 5) * 0.07, r = 0.0263 + (y - 0.022) * 0.044; dab(k, 0.0004 + rnd(i + 2) * 0.0004, x + Math.sin(a) * r, y, z + Math.cos(a) * r, M('gloss', '#f3cf7c')).castShadow = false; }
};
const beerCans = k => { const p = k.pose;
  if (p === 'glass') { canOf(k, -0.045, 0, -0.008, 0.25, { open: true }); beerGlass(k, 0.045, 0.012); }
  else if (p === 'tsubure') canOf(k, 0, 0, 0, 0.3, { open: true, kind: 'hera' });
  else if (p === 'chira') { canOf(k, -0.1, 0, -0.07, 0.5, { open: true }); canOf(k, 0.02, 0, -0.085, -0.6, { open: true, kind: 'hera' }); canOf(k, 0.12, 0, 0.005, 0.7, { open: true, kind: 'oreta' }); canOf(k, 0.045, 0, 0.09, -0.35, { open: true, kind: 'pesha' }); canOf(k, -0.125, 0.0332, 0.045, 1.0, { open: true, lie: 0.5 }); }
  else canOf(k, 0, 0, 0, 0.2);
};

joinCatalog({
  lmikan: { tinted: true, likes: ['kotatsu'], group: 'small', name: 'みかん', small: true, w: 0.26, d: 0.26, h: 0.13, m: 'rattan', rc: '#c9a06a', two: ['かご', 'みかん', M('gloss', MIKAN), ['#ee8a1c', '#f2a53a', '#d9571f', '#e8c23a', '#8fae3c']], forms: { kago: ['かご入り'], muki: ['むいたみかん'] }, build: k => k.pose === 'muki' ? peeled(k) : mikanBasket(k) },
}, 'japan');
joinCatalog({
  ltissue: { tinted: true, group: 'small', name: '箱ティッシュ', small: true, w: 0.25, d: 0.13, h: 0.14, m: 'matte', rc: '#9fc0c4', forms: { hako: ['箱のまま'], case: ['ケース入り'] }, build: tissueBox },
  shoem: { tinted: true, likes: ['hrack'], turns: true, group: 'small', name: 'メンズの靴', small: true, low: true, w: 0.23, d: 0.288, h: 0.125, m: 'gloss', rc: '#2a1c17', two: ['靴', '底', M('matte', '#1d1715'), WOOD], forms: { kawa: ['革靴'], sneaker: ['スニーカー'] }, build: mensShoes },
  shoef: { tinted: true, likes: ['hrack'], turns: true, group: 'small', name: 'レディースの靴', small: true, low: true, w: 0.185, d: 0.25, h: 0.125, m: 'gloss', rc: '#1c1a1c', forms: { pumps: ['パンプス'], sandal: ['花のサンダル'], boots: ['ショートブーツ'] }, build: ladiesShoes },
  khob: { tinted: true, likes: ['kunit'], turns: true, pad: true, hard: true, group: 'tech', name: 'コンロ', small: true, w: 0.6, d: 0.5, h: 0.032, top: 0.0276, m: 'gloss', rc: '#161719', two: ['天板', 'ふち', M('metal', '#b9bcbf'), FABRIC], forms: { gas: ['ガス'], ih: ['IH'], gas1: ['ガス・1口'], ih1: ['IH・1口'] }, build: hobUnit },
  lgenko: { group: 'small', name: '原稿用紙', small: true, w: 0.38, d: 0.27, h: 0.045, m: 'matte', rc: '#f7f1e1', two: ['紙', 'ます目', M('matte', '#a8553f'), ['#a8553f', '#5b7f5a', '#4c6a94', '#7a6a58', '#8a5a7c']], forms: { taba: ['原稿の束'], kaki: ['書きかけ'], chira: ['散らばった原稿'] }, build: manuscript },
  kwater: { tinted: true, group: 'tech', name: 'ウォーターサーバー', w: 0.33, d: 0.36, h: 1.39, m: 'gloss', rc: '#f2f1ed', two: ['本体', 'くぼみと受け', M('matte', '#cfd3d4'), FABRIC], forms: { bottle: ['ボトルが上'], slim: ['スリム'] }, build: waterServer },
  lbeer: { group: 'small', name: '缶ビール', small: true, w: 0.08, d: 0.08, h: 0.125, m: 'gloss', rc: '#1f3a5c', two: ['缶', 'ラベルの丸', M('matte', '#7c2430'), FABRIC], forms: { kan: ['1本'], glass: ['グラスと'], tsubure: ['つぶれた空き缶'], chira: ['空き缶がごろごろ'] }, build: beerCans },
}, 'modern');
{ const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] } : {}) });
  FORMS.lmikan = { kago: CATALOG.lmikan, muki: like('lmikan', { w: 0.19, d: 0.2, h: 0.065, m: 'gloss', rc: MIKAN, two: undefined }) };
  FORMS.ltissue = { hako: CATALOG.ltissue, case: like('ltissue', { w: 0.272, d: 0.146, h: 0.172, m: 'wood', rc: '#a87848' }) };
  FORMS.shoem = { kawa: CATALOG.shoem, sneaker: like('shoem', { m: 'fabric', rc: '#4a5a6e', two: ['靴', '底', M('matte', '#f1ede4'), FABRIC] }) };
  FORMS.shoef = { pumps: CATALOG.shoef, sandal: like('shoef', { m: 'leather', rc: '#a5673a', two: ['ベルト', '花', M('matte', '#f3ebdc'), FABRIC] }), boots: like('shoef', { h: 0.195, m: 'velvet', rc: '#8a5a3a', two: ['靴', '底とヒール', M('wood', '#4a3024'), WOOD] }) };
  FORMS.lgenko = { taba: CATALOG.lgenko, kaki: like('lgenko', { w: 0.5, d: 0.28, h: 0.06 }), chira: like('lgenko', { low: true, w: 0.98, d: 0.74, h: 0.07 }) };
  FORMS.kwater = { bottle: CATALOG.kwater, slim: like('kwater', { w: 0.29, h: 1.25, rc: '#eceae5', two: ['本体', '取っ手とくぼみ', M('wood', '#b98a5a'), WOOD] }) };
  FORMS.lbeer = { kan: CATALOG.lbeer, glass: like('lbeer', { w: 0.18, d: 0.09, h: 0.14 }), tsubure: like('lbeer', { w: 0.1, d: 0.1, h: 0.13 }), chira: like('lbeer', { low: true, w: 0.36, d: 0.3, h: 0.125 }) };
  FORMS.khob = { gas: CATALOG.khob, ih: like('khob', { h: 0.0095, top: 0.0092 }), gas1: like('khob', { w: 0.36 }), ih1: like('khob', { w: 0.36, h: 0.0095, top: 0.0092 }) };
}
globalThis.KOMONO = { mix, ease3, TAU, r4, skinned, fruitGeo, clearOf, NOVEL, HAND }; // kurashi.js でも使う道具
}
