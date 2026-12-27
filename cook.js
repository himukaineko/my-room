// キッチンカウンターと、キッチンに置く家電、なべ、調味料。約束ごとは modern.js と同じ
// カウンターは kitchen.js のキッチンと、高さ・奥行き・扉・天板がそろう。カントリーだけは country.js のキッチンに合わせる
const unitTop = (k, w, y, t) => { k.add(cutPlate('unittop' + w + t, () => roundRect(w - 0.006, 0.594, 0.008), () => [], t, 0.003), paint(k.c2), 0, y, 0).rotation.x = -Math.PI / 2; };
const plateStack = (k, x, y, z, r, n, col) => { for (let i = 0; i < n; i++) smallLathe(k, [[0.001, 0.002], [r * 0.55, 0], [r * 0.75, 0.005], [r, 0.014], [r * 0.98, 0.0165], [r * 0.6, 0.007], [0.001, 0.006]], paint(i % 3 === 1 ? shade(col, -0.05) : col), x, y + i * 0.0075, z); };
const bowl = (k, x, y, z, r, col) => smallLathe(k, [[0.001, 0.003], [r * 0.42, 0], [r * 0.46, 0.006], [r * 0.85, r * 0.42], [r, r * 0.72], [r * 0.95, r * 0.72], [r * 0.7, r * 0.3], [0.001, r * 0.14]], paint(col), x, y, z);
const jar = (k, x, y, z, r, h, fill, lid) => { k.cyl(r * 0.88, r * 0.88, h * 0.72, x, y + 0.004, z, fill); smallLathe(k, [[0.001, 0], [r, 0.001], [r, h * 0.84], [r * 0.86, h * 0.92]], GLASS, x, y, z).castShadow = false; k.cyl(r * 0.92, r * 0.92, h * 0.16, x, y + h * 0.88, z, lid); };
function kitchenCounter(k) {
  const W = k.pose === 'hoso' ? 0.5 : 1, body = shade(k.c, REAL ? -0.05 : -0.04), GAP = M('matte', '#2b2927'), base = REAL ? GAP : shade(k.c, -0.25);
  if (k.pose === 'country') {
    k.box(0.95, 0.08, 0.46, 0, 0, -0.03, IRON, 0.002); k.box(0.98, 0.78, 0.52, 0, 0.08, -0.02, k.c, 0.004); unitTop(k, 1, 0.855, 0.045);
    k.panel(0.44, 0.72, -0.24, 0.11, 0.25, k.c, 0.85); for (let i = 0; i < 3; i++) { k.box(0.44, 0.225, 0.02, 0.24, 0.11 + i * 0.245, 0.25, k.c, 0.006); k.rod([0.18, 0.225 + i * 0.245, 0.275], [0.3, 0.225 + i * 0.245, 0.275], 0.006, BRASS); } return;
  }
  k.box(W - 0.07, 0.1, 0.47, 0, 0, -0.035, base, 0.003); unitTop(k, W, 0.84, 0.04);
  const drawer = (w, h, x, y) => { kitchenFront(k, w, h, x, y); barHandle(k, x, h < 0.17 ? y + h / 2 : y + h - 0.0225, 0.291, Math.min(0.24, w * 0.5)); };
  if (k.pose !== 'miseru') {
    k.box(W - 0.02, 0.745, 0.53, 0, 0.095, -0.025, body, 0.003); k.box(W - 0.06, 0.725, 0.004, 0, 0.105, 0.2415, GAP, 0.001);
    if (W < 1) { for (const [y, h] of [[0.105, 0.295], [0.4, 0.27], [0.67, 0.165]]) drawer(0.475, h, 0, y); return; }
    for (const [y, h] of [[0.105, 0.295], [0.4, 0.27], [0.67, 0.165]]) drawer(0.485, h, 0.2445, y);
    drawer(0.485, 0.165, -0.2445, 0.67); for (const s of [-1, 1]) { const x = -0.2445 + s * 0.12125; kitchenFront(k, 0.2425, 0.565, x, 0.105); barHandle(k, x - s * 0.09, 0.545, 0.291, 0.15, true); } return;
  }
  // 見せる棚。上は引き出し、下は2段
  for (const s of [-1, 1]) k.box(0.026, 0.745, 0.53, s * 0.477, 0.095, -0.025, body, 0.003); k.box(0.93, 0.745, 0.014, 0, 0.095, -0.282, body, 0.002); k.box(0.93, 0.02, 0.52, 0, 0.095, -0.025, k.c2, 0.003); k.box(0.93, 0.02, 0.5, 0, 0.385, -0.03, k.c2, 0.003); k.box(0.93, 0.165, 0.5, 0, 0.675, -0.03, body, 0.003);
  for (const s of [-1, 1]) drawer(0.485, 0.165, s * 0.2445, 0.67);
  const Y = 0.405, y0 = 0.115, C = M('gloss', '#f1ede4'), B = M('gloss', '#6f8797'); plateStack(k, -0.33, Y, 0.04, 0.115, 8, C); plateStack(k, -0.33, Y + 0.075, 0.04, 0.085, 5, B); bowl(k, -0.33, Y + 0.122, 0.04, 0.062, C);
  for (let i = 0; i < 3; i++) bowl(k, -0.09, Y + i * 0.028, 0.06, 0.078, i % 2 ? B : C); for (const [x, z, h, c] of [[0.09, 0.05, 0.17, '#e9dcc0'], [0.2, 0.05, 0.17, '#a5673a'], [0.31, 0.05, 0.17, '#7a4a2e'], [0.145, -0.1, 0.21, '#d9c07f'], [0.26, -0.1, 0.21, '#b5563c']]) jar(k, x, Y, z, 0.047, h, M('concrete', c), M('wood', '#b98a58'));
  // 下の段は、大きななべと、野菜のかご
  castPot(k.sub(-0.27, y0, 0.0), M('gloss', '#33445a'), BRASS); const R = M('rattan', '#c9a06a'); k.box(0.4, 0.15, 0.32, 0.22, y0, 0.0, R, 0.02); k.box(0.42, 0.022, 0.34, 0.22, y0 + 0.14, 0.0, shade(R, -0.08), 0.01); k.box(0.375, 0.003, 0.295, 0.22, y0 + 0.1605, 0.0, M('matte', '#3b2a1b'), 0.001);
  for (const [x, z, r, c] of [[0.09, 0.07, 0.042, '#b5442f'], [0.17, 0.08, 0.04, '#c4502f'], [0.1, -0.05, 0.043, '#b98a4c'], [0.2, -0.03, 0.045, '#a87a42'], [0.3, 0.06, 0.046, '#c9a062'], [0.32, -0.06, 0.042, '#6f8a4e']]) dab(k, r, x, y0 + 0.172, z, M('matte', c), 1, 0.88, 1);
}

// ---------- なべ ----------
function castPot(k, col, knob) { // ふたのついた両手なべ
  k.lathe([[0.001, 0], [0.098, 0.001], [0.107, 0.012], [0.112, 0.06], [0.114, 0.098], [0.117, 0.101], [0.112, 0.104]], col, 0, 0, 0); k.lathe([[0.1175, 0.103], [0.1165, 0.109], [0.1, 0.119], [0.06, 0.1275], [0.02, 0.131], [0.001, 0.1315]], col, 0, 0, 0); k.lathe([[0.012, 0.13], [0.008, 0.136], [0.011, 0.142], [0.0205, 0.147], [0.0205, 0.153], [0.014, 0.1575], [0.001, 0.158]], knob, 0, 0, 0);
  for (const s of [-1, 1]) k.tube([[s * 0.11, 0.082, -0.043], [s * 0.132, 0.086, -0.036], [s * 0.145, 0.088, 0], [s * 0.132, 0.086, 0.036], [s * 0.11, 0.082, 0.043]], 0.0075, col);
}
function panItem(k) {
  if (k.pose === 'ryote') return castPot(k, k.c, k.c2);
  if (k.pose === 'fry') { // 目玉焼きを焼いているところ
    const z = -0.07; k.lathe([[0.001, 0], [0.098, 0.001], [0.112, 0.016], [0.124, 0.036], [0.127, 0.0375], [0.1255, 0.0345], [0.112, 0.012], [0.098, 0.0055], [0.001, 0.005]], k.c, 0, 0, z); k.rod([0, 0.028, z + 0.119], [0, 0.043, z + 0.165], 0.0062, STEEL); const a = k.rod([0, 0.042, z + 0.158], [0, 0.062, z + 0.262], 0.0105, k.c2); a.scale.x = 1.25; k.ball(0.0108, 0, 0.062, z + 0.262, k.c2, 1.2, 1, 1);
    for (const [x, q, s] of [[-0.038, -0.022, 0], [0.042, 0.02, 2]]) { k.add(cutPlate('egg' + s, () => { const h = new THREE.Shape(), n = 40; for (let i = 0; i <= n; i++) { const t = i / n * 6.28319, r = 0.04 + 0.0045 * Math.sin(t * 3 + s) + 0.003 * Math.sin(t * 5 + s * 2); i ? h.lineTo(Math.cos(t) * r, Math.sin(t) * r) : h.moveTo(Math.cos(t) * r, Math.sin(t) * r); } return h; }, () => [], 0.0045, 0.0018), paint(M('gloss', '#f7f3ea')), x, 0.0055, z + q).rotation.x = -Math.PI / 2; dab(k, 0.0155, x + 0.003, 0.0105, z + q, M('gloss', '#e9a12c'), 1, 0.62, 1); } return;
  }
  const z = -0.045; // 牛乳をあたためている片手なべ
  k.lathe([[0.001, 0], [0.07, 0.001], [0.076, 0.01], [0.078, 0.078], [0.082, 0.081], [0.0805, 0.083], [0.0755, 0.079], [0.073, 0.012], [0.001, 0.006]], k.c, 0, 0, z); k.cyl(0.0748, 0.0748, 0.002, 0, 0.052, z, M('gloss', '#f8f5ee')); k.lathe([[0.0812, 0.0798], [0.0835, 0.0815], [0.0812, 0.0838]], M('gloss', '#33445a'), 0, 0, z);
  k.rod([0, 0.07, z + 0.077], [0, 0.075, z + 0.105], 0.0055, STEEL); k.rod([0, 0.0745, z + 0.1], [0, 0.09, z + 0.2], 0.0095, k.c2); k.ball(0.0096, 0, 0.09, z + 0.2, k.c2);
}

// ---------- 家電 ----------
Object.assign(ART, {
  rangein: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a332c'); g.addColorStop(0.55, '#221d19'); g.addColorStop(1, '#100e0d'); x.fillStyle = g; x.fillRect(0, 0, w, h); const l = x.createRadialGradient(w * 0.75, h * 0.1, 4, w * 0.7, h * 0.2, w * 0.6); l.addColorStop(0, 'rgba(255,214,150,.42)'); l.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(200,214,214,.28)'; x.beginPath(); x.ellipse(w / 2, h * 0.8, w * 0.34, h * 0.09, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(230,238,236,.5)'; x.lineWidth = h * 0.008; x.stroke(); x.fillStyle = '#c9bda8'; x.beginPath(); x.moveTo(w * 0.42, h * 0.5); x.lineTo(w * 0.58, h * 0.5); x.lineTo(w * 0.565, h * 0.8); x.lineTo(w * 0.435, h * 0.8); x.fill(); x.strokeStyle = '#c9bda8'; x.lineWidth = h * 0.03; x.beginPath(); x.arc(w * 0.59, h * 0.64, h * 0.075, -1.4, 1.5); x.stroke();
    x.fillStyle = 'rgba(0,0,0,.34)'; for (let i = 0; i < 46; i++) for (let j = 0; j < 26; j++) { x.beginPath(); x.arc(w * (i + 0.5) / 46, h * (j + 0.5) / 26, w * 0.0052, 0, 7); x.fill(); } const s = x.createLinearGradient(0, 0, w, h); s.addColorStop(0.28, 'rgba(255,255,255,0)'); s.addColorStop(0.42, 'rgba(255,255,255,.13)'); s.addColorStop(0.55, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); },
  toastin: (x, w, h) => { x.fillStyle = '#1b1310'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h * 0.1, 4, w / 2, h * 0.3, w * 0.6); g.addColorStop(0, 'rgba(255,120,40,.6)'); g.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (const y of [0.13, 0.9]) { x.strokeStyle = '#ff8a3c'; x.lineWidth = h * 0.045; x.beginPath(); x.moveTo(w * 0.06, h * y); x.lineTo(w * 0.94, h * y); x.stroke(); }
    x.strokeStyle = 'rgba(200,190,180,.7)'; x.lineWidth = h * 0.02; x.beginPath(); x.moveTo(w * 0.03, h * 0.7); x.lineTo(w * 0.97, h * 0.7); x.stroke(); for (const a of [0.3, 0.7]) { x.fillStyle = '#a5672c'; x.fillRect(w * (a - 0.15), h * 0.52, w * 0.3, h * 0.16); x.fillStyle = '#e0ab62'; x.fillRect(w * (a - 0.14), h * 0.5, w * 0.28, h * 0.07); } },
  riceface: (x, w, h) => { x.fillStyle = '#1b1c1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#b9c7b4'; x.fillRect(w * 0.3, h * 0.14, w * 0.4, h * 0.42); x.fillStyle = '#20261f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${h * 0.25}px "Courier New",monospace`; x.fillText('18:30', w / 2, h * 0.36); x.font = `600 ${h * 0.13}px "Hiragino Sans","Yu Gothic",sans-serif`; for (const [t, a, c] of [['保温', 0.16, '#8d9aa0'], ['予約', 0.5, '#8d9aa0'], ['炊飯', 0.84, '#d9793f']]) { x.fillStyle = c; x.beginPath(); x.ellipse(w * a, h * 0.76, w * 0.1, h * 0.13, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillText(t, w * a, h * 0.77); } },
});
const plugCord = (k, x, y, z) => himo(k, [[x, y, z], [x, y * 0.4, z - 0.014], [x + 0.012, 0.004, z - 0.02], [x + 0.05, 0.0032, z - 0.018]], 0.0028, M('matte', '#1d1d1f'));
const tsumami = (k, r, x, y, z) => { k.disc(r * 1.25, 0.002, x, y, z, M('metal', '#8a8c90')); k.disc(r, 0.015, x, y, z + 0.0075, STEEL); k.box(r * 0.14, r * 0.8, 0.0012, x, y + r * 0.1, z + 0.015, M('matte', '#232325'), 0.0004).castShadow = false; };
function microwave(k) {
  const retro = k.pose === 'retro', D = M('gloss', '#17181a'), z = 0.152; for (const x of [-0.19, 0.19]) for (const q of [-0.13, 0.11]) k.cyl(0.013, 0.011, 0.012, x, 0, q, D);
  k.box(0.46, 0.262, 0.32, 0, 0.01, -0.012, k.c, retro ? 0.036 : 0.012); k.box(retro ? 0.302 : 0.325, 0.212, 0.018, retro ? -0.0445 : -0.055, 0.035, z - 0.002, k.c2, retro ? 0.03 : 0.005); if (retro) k.box(0.25, 0.156, 0.003, -0.06, 0.063, z + 0.0065, STEEL, 0.012); flatArt(k, 'rangein', retro ? 0.228 : 0.25, retro ? 0.134 : 0.16, retro ? -0.06 : -0.067, 0.141, z + 0.0085, 640, { roughness: 0.14 });
  k.rod([0.0885, 0.07, z + 0.03], [0.0885, 0.212, z + 0.03], 0.0055, STEEL); for (const y of [0.084, 0.198]) k.rod([0.0885, y, z + 0.004], [0.0885, y, z + 0.03], 0.0042, STEEL);
  const q = 0.1482, X = 0.168; if (!retro) k.box(0.092, 0.21, 0.004, X, 0.036, q - 0.001, D, 0.002); k.box(0.066, 0.028, 0.003, X, 0.203, q + 0.002, M('matte', '#2b2927'), 0.001); flatArt(k, 'ovenclock', 0.062, 0.0225, X, 0.217, q + 0.0042, 256, { roughness: 0.2 });
  if (retro) { tsumami(k, 0.022, X, 0.15, q + 0.004); tsumami(k, 0.022, X, 0.083, q + 0.004); } else { for (let i = 0; i < 6; i++) k.box(0.025, 0.013, 0.003, X + (i % 2 ? 0.0165 : -0.0165), 0.172 - (i >> 1) * 0.021, q + 0.002, M('matte', '#3a3b3e'), 0.001).castShadow = false; tsumami(k, 0.021, X, 0.086, q + 0.004); }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.box(0.001, 0.003, 0.09, s * 0.2302, 0.1 + i * 0.012, -0.07, D, 0.0004).castShadow = false; plugCord(k, -0.12, 0.08, -0.172);
}
const slice = (k, x, y, z, rx) => { const g = k.sub(x, y, z, rx), S = () => { const s = new THREE.Shape(), w = 0.052; s.moveTo(-w + 0.006, 0); s.lineTo(w - 0.006, 0); s.quadraticCurveTo(w, 0, w, 0.008); s.lineTo(w, 0.068); s.quadraticCurveTo(w + 0.009, 0.082, w - 0.002, 0.096); s.quadraticCurveTo(w - 0.02, 0.112, 0, 0.11); s.quadraticCurveTo(-w + 0.02, 0.112, -w + 0.002, 0.096); s.quadraticCurveTo(-w - 0.009, 0.082, -w, 0.068); s.lineTo(-w, 0.008); s.quadraticCurveTo(-w, 0, -w + 0.006, 0); return s; };
  g.add(cutPlate('toastcrust', S, () => [], 0.0135, 0.002), paint(M('concrete', '#9a5c28')), 0, 0, -0.0068); const m = g.add(cutPlate('toastface', S, () => [], 0.0145, 0.0004), paint(M('concrete', '#d39a55')), 0, 0.0065, -0.0073); m.scale.set(0.88, 0.89, 1); };
function toaster(k) {
  if (k.pose === 'pop') {
    k.box(0.272, 0.022, 0.158, 0, 0.004, 0, k.c2, 0.008); k.box(0.268, 0.168, 0.154, 0, 0.018, 0, k.c, 0.045); k.box(0.19, 0.003, 0.108, 0, 0.1845, 0, STEEL, 0.001); for (const s of [-1, 1]) { k.box(0.15, 0.0015, 0.027, 0, 0.1868, s * 0.027, M('matte', '#141210'), 0.0005); slice(k, 0, 0.118, s * 0.027, 0); }
    k.box(0.004, 0.1, 0.012, 0.133, 0.055, 0, M('matte', '#141210'), 0.001); k.box(0.024, 0.014, 0.036, 0.144, 0.128, 0, k.c2, 0.005); const g = k.sub(0.134, 0.052, 0, 0, Math.PI / 2); tsumami(g, 0.013, 0.045, 0, 0); plugCord(k, -0.09, 0.03, -0.078); return;
  }
  const D = M('gloss', '#17181a'), z = 0.108; for (const x of [-0.14, 0.14]) for (const q of [-0.09, 0.08]) k.cyl(0.011, 0.009, 0.014, x, 0, q, D); k.box(0.34, 0.2, 0.225, 0, 0.012, -0.008, k.c, 0.022); k.box(0.236, 0.15, 0.012, -0.043, 0.036, z, STEEL, 0.006); flatArt(k, 'toastin', 0.212, 0.112, -0.043, 0.107, z + 0.0066, 512, { roughness: 0.16 });
  k.rod([-0.13, 0.174, z + 0.028], [0.044, 0.174, z + 0.028], 0.0058, k.c2); for (const x of [-0.118, 0.032]) k.rod([x, 0.174, z + 0.004], [x, 0.174, z + 0.028], 0.0042, STEEL); tsumami(k, 0.018, 0.122, 0.153, 0.106); tsumami(k, 0.018, 0.122, 0.083, 0.106); k.box(0.21, 0.006, 0.19, -0.043, 0.0145, -0.002, STEEL, 0.002); plugCord(k, 0.1, 0.06, -0.12);
}
function kettle(k) {
  if (k.pose === 'yakan') { // 火にかける、ほうろうのやかん
    k.lathe([[0.001, 0], [0.078, 0.001], [0.092, 0.014], [0.095, 0.034], [0.086, 0.066], [0.066, 0.094], [0.047, 0.106], [0.046, 0.109]], k.c, 0, 0, 0); k.lathe([[0.049, 0.1075], [0.046, 0.113], [0.028, 0.121], [0.001, 0.1235]], k.c, 0, 0, 0); k.ball(0.0115, 0, 0.131, 0, k.c2); k.lathe([[0.0475, 0.105], [0.0505, 0.108], [0.0475, 0.111]], STEEL, 0, 0, 0);
    k.add(sheet('yakanspout', (u, v) => { const a = u * 6.28319, t = v, r = between(0.0215, 0.0098, Math.pow(t, 0.7)), cx = 0.074 + t * 0.062, cy = 0.05 + t * 0.066, n = 0.733; return [cx - Math.sin(a) * r * n, cy + Math.sin(a) * r * 0.68, Math.cos(a) * r]; }, 20, 8, 0.1, 0.09), bothSides(k.c), 0, 0, 0);
    k.tube([[-0.07, 0.088, 0], [-0.082, 0.135, 0], [-0.058, 0.186, 0], [0, 0.205, 0], [0.058, 0.186, 0], [0.076, 0.14, 0], [0.066, 0.092, 0]], 0.0042, STEEL); k.tube([[-0.046, 0.193, 0], [-0.02, 0.204, 0], [0.02, 0.204, 0], [0.046, 0.193, 0]], 0.0105, k.c2); for (const s of [-1, 1]) dab(k, 0.0104, s * 0.046, 0.193, 0, k.c2, 0.6, 1, 1); return;
  }
  const X = -0.012; k.lathe([[0.001, 0], [0.078, 0.001], [0.08, 0.006], [0.076, 0.016], [0.001, 0.0175]], M('matte', '#232325'), X, 0, 0); k.lathe([[0.001, 0.018], [0.071, 0.019], [0.0735, 0.028], [0.066, 0.075], [0.053, 0.12], [0.0485, 0.137], [0.0495, 0.14]], k.c, X, 0, 0); k.lathe([[0.0485, 0.139], [0.046, 0.145], [0.02, 0.149], [0.001, 0.15]], k.c, X, 0, 0); k.lathe([[0.006, 0.149], [0.006, 0.157], [0.0135, 0.16], [0.0135, 0.169], [0.001, 0.171]], k.c2, X, 0, 0);
  k.tube([[X + 0.066, 0.05, 0], [X + 0.092, 0.052, 0], [X + 0.106, 0.075, 0], [X + 0.108, 0.105, 0], [X + 0.119, 0.137, 0], [X + 0.146, 0.147, 0]], 0.0066, k.c); k.tube([[X - 0.05, 0.13, 0], [X - 0.08, 0.142, 0], [X - 0.106, 0.134, 0], [X - 0.112, 0.105, 0], [X - 0.108, 0.06, 0]], 0.0092, k.c2); k.ball(0.0092, X - 0.108, 0.06, 0, k.c2); k.disc(0.004, 0.002, X, 0.0095, 0.0785, M('gloss', '#d9793f')); plugCord(k, X, 0.008, -0.075);
}
function riceCooker(k) {
  k.add(loftGeo('ricebody', [[0.004, 0.103, -0.128, 0.116], [0.012, 0.113, -0.139, 0.128], [0.06, 0.12, -0.147, 0.137], [0.11, 0.122, -0.149, 0.138], [0.136, 0.12, -0.148, 0.128]], 3.6), paint(k.c), 0, 0, 0); k.add(loftGeo('riceseam', [[0.134, 0.1175, -0.145, 0.126], [0.141, 0.1175, -0.145, 0.126]], 3.6), paint(M('matte', '#2b2b2d')), 0, 0, 0);
  k.add(loftGeo('ricelid', [[0.1395, 0.12, -0.148, 0.128], [0.156, 0.118, -0.145, 0.121], [0.174, 0.108, -0.133, 0.1], [0.186, 0.088, -0.111, 0.071], [0.1925, 0.05, -0.07, 0.03]], 3.6), paint(k.c), 0, 0, 0);
  const g = k.sub(0, 0.085, 0.1392, -0.03); g.box(0.126, 0.066, 0.006, 0, -0.033, 0, M('gloss', '#1b1c1e'), 0.0025); flatArt(g, 'riceface', 0.118, 0.059, 0, 0, 0.0038, 512, { roughness: 0.25 });
  k.lathe([[0.022, 0], [0.021, 0.005], [0.012, 0.004], [0.001, 0.003]], M('matte', '#2b2b2d'), 0, 0.1885, -0.072); for (const s of [-1, 1]) k.box(0.02, 0.0012, 0.003, 0, 0.1935, -0.072 + s * 0.005, M('matte', '#0e0e0f'), 0.0004); const b = k.box(0.044, 0.007, 0.02, 0, 0.171, 0.094, k.c2, 0.003); b.rotation.x = 0.72;
  k.tube([[-0.121, 0.13, -0.05], [-0.124, 0.172, -0.045], [-0.1, 0.2, -0.04], [0, 0.206, -0.038], [0.1, 0.2, -0.04], [0.124, 0.172, -0.045], [0.121, 0.13, -0.05]], 0.0058, k.c2); for (const s of [-1, 1]) dab(k, 0.0115, s * 0.121, 0.13, -0.05, k.c2, 0.6, 1, 1); plugCord(k, 0.05, 0.03, -0.146);
}
function coffeeMaker(k) {
  const D = M('matte', '#1b1b1d'); k.box(0.19, 0.032, 0.235, 0, 0, 0, k.c, 0.012); k.cyl(0.071, 0.071, 0.004, 0, 0.031, 0.03, D); k.box(0.19, 0.25, 0.082, 0, 0.03, -0.076, k.c, 0.012); k.box(0.19, 0.082, 0.215, 0, 0.245, -0.01, k.c, 0.016); k.box(0.176, 0.006, 0.19, 0, 0.3255, -0.012, D, 0.003);
  k.lathe([[0.03, 0.2], [0.034, 0.202], [0.058, 0.246]], D, 0, 0, 0.03); k.box(0.012, 0.12, 0.003, 0.074, 0.085, -0.0345, M('gloss', '#9fb6bd'), 0.001); k.box(0.19, 0.005, 0.217, 0, 0.243, -0.01, k.c2, 0.002);
  const y = 0.036, z = 0.03; smallLathe(k, [[0.001, 0.003], [0.053, 0.004], [0.06, 0.018], [0.0615, 0.05], [0.058, 0.074], [0.001, 0.0745]], paint(M('gloss', '#2a1710')), 0, y, z); smallLathe(k, [[0.001, 0], [0.056, 0.001], [0.064, 0.02], [0.0655, 0.055], [0.057, 0.098], [0.043, 0.125], [0.045, 0.136]], GLASS, 0, y, z).castShadow = false; k.lathe([[0.0465, 0.122], [0.0475, 0.128], [0.0465, 0.136], [0.03, 0.142], [0.001, 0.143]], D, 0, y, z);
  k.tube([[0.03, y + 0.13, z + 0.036], [0.046, y + 0.133, z + 0.07], [0.056, y + 0.112, z + 0.092], [0.056, y + 0.066, z + 0.092], [0.043, y + 0.038, z + 0.055]], 0.0072, k.c2); k.disc(0.009, 0.004, 0.062, 0.017, 0.118, STEEL); k.glow(k.disc(0.0032, 0.0025, 0.042, 0.017, 0.118, M('gloss', '#d9793f')), '#ff9a4a', 1.6); plugCord(k, -0.06, 0.03, -0.12);
}

// ---------- 調味料と道具 ----------
function spiceItem(k) {
  if (k.pose === 'tool') {
    k.lathe([[0.001, 0], [0.052, 0.001], [0.058, 0.01], [0.0585, 0.125], [0.062, 0.133], [0.059, 0.138], [0.054, 0.132], [0.053, 0.02], [0.001, 0.012]], k.c, 0, 0, 0); k.lathe([[0.0588, 0.1], [0.06, 0.104], [0.0588, 0.108]], shade(k.c, -0.12), 0, 0, 0);
    const w = k.c2, up = (x, z, tx, tz, h) => { const g = k.sub(x, 0.016, z, tx, 0); g.g.rotation.z = tz; return [g, h]; };
    let [g, h] = up(-0.022, 0.012, 0.03, 0.17, 0.25); g.rod([0, 0, 0], [0, h, 0], 0.0052, w); dab(g, 0.026, 0, h + 0.026, 0, w, 0.82, 1.25, 0.28);
    [g, h] = up(0.024, 0.016, 0.08, -0.16, 0.235); g.rod([0, 0, 0], [0, h, 0], 0.0045, w); g.box(0.046, 0.078, 0.0055, 0, h - 0.004, 0, w, 0.002);
    [g, h] = up(0.012, -0.026, -0.14, -0.1, 0.27); g.rod([0, 0, 0], [0, h, 0], 0.0032, STEEL); g.tube([[0, h, 0], [0, h + 0.012, 0.006], [0, h + 0.014, 0.016]], 0.0032, STEEL); g.add(sheet('otama', (u, v) => { const a = u * 6.28319, t = v * 1.5; return [Math.sin(a) * Math.sin(t) * 0.031, -Math.sin(a + 1.5708) * Math.sin(t) * 0.031, Math.cos(t) * -0.026]; }, 24, 8, 0.1, 0.05), bothSides(STEEL), 0, h + 0.012, 0.04);
    [g, h] = up(-0.02, -0.024, -0.1, 0.12, 0.16); g.rod([0, 0, 0], [0, h, 0], 0.0062, STEEL); for (let i = 0; i < 4; i++) { const a = i * 0.7854, c = Math.cos(a), s = Math.sin(a); himo(g, [[c * 0.004, h, s * 0.004], [c * 0.019, h + 0.05, s * 0.019], [c * 0.021, h + 0.088, s * 0.021], [0, h + 0.118, 0], [-c * 0.021, h + 0.088, -s * 0.021], [-c * 0.019, h + 0.05, -s * 0.019], [-c * 0.004, h, -s * 0.004]], 0.0011, STEEL); } return;
  }
  k.box(0.32, 0.012, 0.14, 0, 0, 0, k.c, 0.005); for (const s of [-1, 1]) { k.box(0.32, 0.022, 0.007, 0, 0.006, s * 0.0665, k.c, 0.002); k.box(0.007, 0.022, 0.14, s * 0.1565, 0.006, 0, k.c, 0.002); } const y = 0.012;
  bottle(k, -0.118, y, -0.025, 0.235, 0.03, M('gloss', '#5a6b34'), '#efe6cf'); bottle(k, -0.05, y, -0.028, 0.19, 0.027, M('gloss', '#2b1a14'), '#b5442f');
  k.lathe([[0.001, 0], [0.024, 0.001], [0.024, 0.01], [0.017, 0.035], [0.0155, 0.07], [0.022, 0.098], [0.0225, 0.108], [0.0165, 0.113], [0.0175, 0.12], [0.021, 0.132], [0.014, 0.147], [0.001, 0.15]], M('wood', '#5b3a28'), 0.012, y, -0.028); k.ball(0.0062, 0.012, y + 0.155, -0.028, STEEL);
  k.lathe([[0.001, 0], [0.033, 0.001], [0.038, 0.014], [0.038, 0.056], [0.035, 0.062]], k.c2, 0.095, y, -0.02); k.lathe([[0.039, 0.062], [0.039, 0.069], [0.001, 0.071]], M('wood', '#b98a58'), 0.095, y, -0.02); k.ball(0.008, 0.095, y + 0.077, -0.02, M('wood', '#b98a58'));
  [['#a8372c', -0.112], ['#c99a3a', -0.062], ['#5f7a48', -0.012], ['#7a4a2e', 0.038]].forEach(([c, x]) => jar(k, x, y, 0.036, 0.019, 0.062, M('concrete', c), M('metal', '#26262a')));
}

joinCatalog({
  kunit: { beside: ['kitchen', 'ckitchen'], tinted: true, group: 'store', name: 'キッチンカウンター', w: 1, d: 0.6, h: 0.88, top: 0.88, m: 'matte', rc: '#5c6656', two: ['扉', '天板', WHITE, WOOD], forms: { tobira: ['とびら'], miseru: ['見せる棚'], hoso: ['細め'], country: ['カントリー'] }, build: kitchenCounter },
  krange: { tinted: true, pad: true, hard: true, group: 'tech', name: '電子レンジ', small: true, w: 0.48, d: 0.38, h: 0.275, top: 0.272, hit: true, m: 'matte', rc: '#e9e6df', two: ['本体', 'とびら', M('gloss', '#1b1c1e'), FABRIC], forms: { shikaku: ['シンプル'], retro: ['レトロ'] }, build: microwave },
  ktoast: { tinted: true, group: 'tech', name: 'トースター', small: true, w: 0.36, d: 0.28, h: 0.215, hit: true, m: 'gloss', rc: '#8fae9f', two: ['本体', '取っ手', M('wood', '#8a6248'), WOOD], forms: { oven: ['オーブン'], pop: ['ポップアップ'] }, build: toaster },
  krice: { group: 'tech', name: '炊飯器', small: true, w: 0.27, d: 0.32, h: 0.215, hit: true, m: 'gloss', rc: '#f1eee7', two: ['本体', '取っ手', M('metal', '#c3c6c9'), FABRIC], build: riceCooker },
  kcoffee: { group: 'tech', name: 'コーヒーメーカー', small: true, w: 0.22, d: 0.28, h: 0.335, hit: true, m: 'matte', rc: '#2b2b2e', two: ['本体', '取っ手', M('wood', '#8a6248'), WOOD], build: coffeeMaker },
  kkettle: { tinted: true, group: 'tech', name: 'ケトル', small: true, w: 0.3, d: 0.19, h: 0.175, hit: true, m: 'matte', rc: '#232325', two: ['本体', '取っ手', M('wood', '#8a6248'), WOOD], forms: { denki: ['電気'], yakan: ['やかん'] }, build: kettle },
  kpan: { tinted: true, group: 'small', name: 'なべとフライパン', small: true, w: 0.31, d: 0.24, h: 0.16, hit: true, m: 'gloss', rc: '#a8372c', two: ['なべ', '取っ手', BRASS, WOOD], forms: { ryote: ['両手なべ'], fry: ['フライパン'], katate: ['片手なべ'] }, build: panItem },
  kspice: { tinted: true, group: 'small', name: '調味料と道具', small: true, w: 0.33, d: 0.15, h: 0.25, hit: true, m: 'wood', rc: '#a87848', two: ['トレー', '塩つぼ', M('gloss', '#f1ede4'), FABRIC], forms: { chomi: ['調味料'], tool: ['道具立て'] }, build: spiceItem },
}, 'modern');
CATALOG.kunit.pal = FABRIC; // かわいいほうの最初の色も、キッチンとそろえる
{ const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] } : {}) }), HANDLE = M('wood', '#8a6248');
  FORMS.kunit = { tobira: CATALOG.kunit, miseru: CATALOG.kunit, hoso: like('kunit', { w: 0.5 }), country: like('kunit', { h: 0.9, top: 0.9, m: 'shabby', rc: '#e6e0d2', two: ['扉', '天板', PINE, WOOD] }) };
  FORMS.krange = { shikaku: CATALOG.krange, retro: like('krange', { m: 'gloss', rc: '#9fc4b7', two: ['本体', 'とびら', M('gloss', '#f1ede4'), FABRIC] }) };
  FORMS.ktoast = { oven: CATALOG.ktoast, pop: like('ktoast', { w: 0.32, d: 0.19, h: 0.23, m: 'gloss', rc: '#efe2c8', two: ['本体', '台とレバー', M('matte', '#232325'), FABRIC] }) };
  FORMS.kkettle = { denki: CATALOG.kkettle, yakan: like('kkettle', { w: 0.26, d: 0.21, h: 0.215, m: 'gloss', rc: '#f1ede4', two: ['本体', '取っ手', HANDLE, WOOD] }) };
  FORMS.kpan = { ryote: CATALOG.kpan, fry: like('kpan', { w: 0.26, d: 0.42, h: 0.075, m: 'matte', rc: '#232325', two: ['フライパン', '取っ手', HANDLE, WOOD] }), katate: like('kpan', { w: 0.18, d: 0.3, h: 0.1, m: 'gloss', rc: '#f1ede4', two: ['なべ', '取っ手', HANDLE, WOOD] }) };
  FORMS.kspice = { chomi: CATALOG.kspice, tool: like('kspice', { w: 0.18, d: 0.17, h: 0.36, m: 'gloss', rc: '#8fa6a6', two: ['入れ物', '木べら', M('wood', '#b98a58'), WOOD] }) };
}
CATALOG.kitchen.hob = [HOB.x, HOB.z, 0.56, 0.43, 0.9066]; // コンロ。真ん中がここに入る小物は、五徳の上に乗る
