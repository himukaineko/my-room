// そばに置く家具。マガジンラックとベッドサイドテーブル。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を関数で囲む
(() => {
const TAU = 6.28319, r4 = p => p.map(v => +v.toFixed(4)), css = c => hexOf(REAL ? realOf(c) : c), PAPER = M('matte', '#ece6d8'), GAP = M('matte', '#2a2624');
const pts = (n, f) => Array.from({ length: n + 1 }, (_, i) => r4(f(i / n)));

// ---------- 雑誌 ----------
const MW = 0.214, MH = 0.28;
// 表紙。[地の色, 題字, 添え書き, 絵]。名前はどれも架空の雑誌
const MAGS = [['#c9b79c', 'KURASHI', 'へやと暮らし', 'chair'], ['#3d5a6c', 'TABI', '海の見える町へ', 'sea'], ['#e6ded0', 'neko', '猫と過ごす冬', 'cat'], ['#a8553f', 'COFFEE', 'いい喫茶店', 'cup'], ['#6f7d62', 'midori', '小さな庭づくり', 'leaf'], ['#d8b8b0', 'mode', '春のワードローブ', 'coat'], ['#2f3034', 'OTO', '夜に聴く音楽', 'disc']];
const DRAW = {
  chair: (x, w, h, a, b) => { x.fillStyle = b; x.fillRect(0, h * 0.8, w, h * 0.2); x.fillStyle = a; x.beginPath(); x.roundRect(w * 0.3, h * 0.42, w * 0.4, h * 0.26, 26); x.fill(); x.beginPath(); x.roundRect(w * 0.24, h * 0.6, w * 0.52, h * 0.13, 22); x.fill(); x.lineWidth = 9; x.strokeStyle = a; for (const s of [0.3, 0.7]) { x.beginPath(); x.moveTo(w * s, h * 0.72); x.lineTo(w * (s + (s - 0.5) * 0.14), h * 0.86); x.stroke(); } },
  sea: (x, w, h, a, b) => { x.fillStyle = b; x.beginPath(); x.arc(w * 0.66, h * 0.5, w * 0.12, 0, 7); x.fill(); x.fillStyle = a; x.fillRect(0, h * 0.62, w, h * 0.38); x.strokeStyle = b; x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); for (let j = 0; j <= 20; j++) x.lineTo(w * j / 20, h * (0.67 + i * 0.045) + Math.sin(j * 1.3 + i * 2) * 5); x.globalAlpha = 0.6 - i * 0.07; x.stroke(); } x.globalAlpha = 1; },
  cat: (x, w, h, a) => { x.fillStyle = a; x.beginPath(); x.ellipse(w * 0.5, h * 0.76, w * 0.24, h * 0.17, 0, 0, 7); x.fill(); x.beginPath(); x.arc(w * 0.5, h * 0.55, w * 0.155, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w * (0.5 + s * 0.15), h * 0.55); x.lineTo(w * (0.5 + s * 0.135), h * 0.41); x.lineTo(w * (0.5 + s * 0.03), h * 0.47); x.fill(); } x.lineWidth = 20; x.lineCap = 'round'; x.strokeStyle = a; x.beginPath(); x.moveTo(w * 0.7, h * 0.86); x.quadraticCurveTo(w * 0.92, h * 0.84, w * 0.84, h * 0.66); x.stroke(); },
  cup: (x, w, h, a, b) => { x.fillStyle = a; x.beginPath(); x.ellipse(w * 0.48, h * 0.62, w * 0.33, w * 0.33, 0, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.arc(w * 0.48, h * 0.62, w * 0.21, 0, 7); x.fill(); x.lineWidth = 16; x.strokeStyle = b; x.beginPath(); x.arc(w * 0.74, h * 0.62, w * 0.07, 0, 7); x.stroke(); x.fillStyle = '#4a2c1c'; x.beginPath(); x.arc(w * 0.48, h * 0.62, w * 0.175, 0, 7); x.fill(); },
  leaf: (x, w, h, a) => { x.fillStyle = x.strokeStyle = a; x.lineWidth = 6; x.beginPath(); x.moveTo(w * 0.5, h * 0.94); x.quadraticCurveTo(w * 0.46, h * 0.66, w * 0.52, h * 0.4); x.stroke(); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, y = h * (0.86 - i * 0.053); x.save(); x.translate(w * 0.5, y); x.rotate(s * (0.95 - i * 0.05)); x.beginPath(); x.ellipse(0, -h * 0.085, w * 0.055, h * 0.085, 0, 0, 7); x.fill(); x.restore(); } },
  coat: (x, w, h, a, b) => { x.fillStyle = a; x.beginPath(); x.moveTo(w * 0.4, h * 0.4); x.lineTo(w * 0.6, h * 0.4); x.lineTo(w * 0.74, h * 0.48); x.lineTo(w * 0.8, h * 0.76); x.lineTo(w * 0.7, h * 0.77); x.lineTo(w * 0.68, h * 0.94); x.lineTo(w * 0.32, h * 0.94); x.lineTo(w * 0.3, h * 0.77); x.lineTo(w * 0.2, h * 0.76); x.lineTo(w * 0.26, h * 0.48); x.fill(); x.strokeStyle = b; x.lineWidth = 5; x.beginPath(); x.moveTo(w * 0.42, h * 0.4); x.lineTo(w * 0.5, h * 0.56); x.lineTo(w * 0.58, h * 0.4); x.moveTo(w * 0.5, h * 0.56); x.lineTo(w * 0.5, h * 0.94); x.stroke(); },
  disc: (x, w, h, a, b) => { x.fillStyle = a; x.beginPath(); x.arc(w * 0.5, h * 0.65, w * 0.36, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(w * 0.5, h * 0.65, w * (0.16 + i * 0.021), 0, 7); x.stroke(); } x.fillStyle = b; x.beginPath(); x.arc(w * 0.5, h * 0.65, w * 0.12, 0, 7); x.fill(); },
};
const coverOf = (i, c) => cached(matCache, ['sobamag', i, c, REAL].join(), () => {
  const [, name, sub, art] = MAGS[i], q = new THREE.Color(c), v = q.getHSL({}, THREE.SRGBColorSpace), light = v.l > 0.6, tone = (l, s = 1) => '#' + new THREE.Color().setHSL(v.h, Math.min(1, v.s * s), Math.min(0.95, Math.max(0.07, v.l + l)), THREE.SRGBColorSpace).getHexString(), ink = light ? '#33291f' : '#f4eddf';
  const t = canvasTexture(428, 560, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); DRAW[art](x, w, h, tone(light ? -0.32 : 0.28, 0.9), tone(light ? 0.14 : -0.12)); x.fillStyle = ink; x.textAlign = 'center'; x.font = `600 ${Math.min(104, 620 / name.length)}px Georgia, serif`; x.fillText(name, w / 2, h * 0.19, w * 0.9); x.font = '500 23px "Zen Kaku Gothic New", sans-serif'; x.fillText(sub, w / 2, h * 0.27); x.textAlign = 'left'; x.font = '500 15px Georgia, serif'; x.fillText('No.' + (12 + i * 7), 22, 32); });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: REAL ? 0.42 : 0.85 }); m.userData = { env: 1 }; if (REAL) { m.envMapIntensity = envPower; realMats.push(m); } return m;
});
// 1冊。原点は下のふちのまん中、+z が表紙。t: 厚み
const mag = (k, i, x, y, z, tilt = 0, ry = 0, t = 0.007) => { const g = k.sub(x, y, z, tilt, ry), col = k.f(M('matte', MAGS[i][0]), i), c = css(col); g.box(MW - 0.003, MH - 0.003, t - 0.0016, 0.001, 0.0015, 0, PAPER, 0.0006); g.box(MW, MH, 0.0009, 0, 0, t / 2 - 0.0005, col, 0.0004); g.box(MW, MH, 0.0009, 0, 0, -t / 2 + 0.0005, col, 0.0004); g.box(0.0014, MH, t, -MW / 2 + 0.0003, 0, 0, col, 0.0005); g.add(plainPlane(MW - 0.001, MH - 0.001), coverOf(i, c), 0, MH / 2, t / 2 + 0.0004).castShadow = false; return g; };

// ---------- マガジンラック ----------
// 鉄のわくに、革をわたした物
const SL = { x: 0.2, y: 0.4, z: 0.135, low: 0.105 };
const sling = v => { const s = v * 2 - 1, a = Math.abs(s), e = Math.min(1, a / 0.62), y = SL.low + (SL.y - SL.low) * (a < 0.3 ? 0.1 * (a / 0.3) ** 2 : 0.1 + 0.9 * (a - 0.3) / 0.7), z = Math.sign(s) * (a < 0.3 ? 0.055 * Math.sin(a / 0.3 * Math.PI / 2) : 0.055 + (SL.z - 0.055) * (a - 0.3) / 0.7); return [y, z]; };
function leatherRack(k) {
  const { x: X, y: Y, z: Z } = SL, m = k.c2, R = 0.0068;
  for (const s of [-1, 1]) { const x = s * (X + 0.008); for (const q of [-1, 1]) k.rod([x + (q > 0 ? s * 0.0136 : 0), 0.008, -q * (Z + 0.012)], [x + (q > 0 ? s * 0.0136 : 0), Y, q * Z], R, m); k.disc(0.0095, 0.03, 0, 0, 0, m).position.set(x + s * 0.0068, Y / 2 + 0.004, 0); k.g.children[k.g.children.length - 1].rotation.set(0, 0, Math.PI / 2); }
  for (const q of [-1, 1]) { k.rod([-X - 0.022, Y, q * Z], [X + 0.022, Y, q * Z], R, m); k.rod([-X - 0.022, 0.0078, q * (Z + 0.012)], [X + 0.022, 0.0078, q * (Z + 0.012)], R, m); for (const s of [-1, 1]) k.ball(0.0082, s * (X + 0.022), Y, q * Z, m); }
  const w = X * 2 - 0.012; k.add(sheet('sobasling', (u, v) => { const [y, z] = sling(v); return [(u - 0.5) * w, y, z]; }, 4, 60, w, 0.72), bothSides(k.c), 0, 0, 0); // 革。上の棒に巻いて、縫いとめる
  for (const q of [-1, 1]) { k.add(sheet('sobaroll' + q, (u, v) => { const a = v * TAU * 0.98; return [(u - 0.5) * w, Y + Math.cos(a) * (R + 0.0022), q * Z + Math.sin(a) * (R + 0.0022)]; }, 2, 24, w, 0.06), bothSides(k.c), 0, 0, 0); const [y, z] = sling(q > 0 ? 0.955 : 0.045); k.rod([-w / 2 + 0.012, y, z + q * 0.0014], [w / 2 - 0.012, y, z + q * 0.0014], 0.0011, shade(k.c, REAL ? 0.22 : 0.12)).castShadow = false; }
  const y0 = SL.low + 0.012; mag(k, 4, -0.03, y0, -0.036, -0.2, 0, 0.009); mag(k, 0, 0.055, y0, -0.02, -0.16); mag(k, 2, -0.05, y0 + 0.002, -0.004, -0.08, 0, 0.006); mag(k, 3, 0.045, y0 + 0.002, 0.012, 0.05, 0, 0.008);
}
// 木の持ち手つき。まん中で仕切って、両側に入れる
function woodRack(k) {
  const c = k.c, W = 0.42, D = 0.27, T = 0.016, X = W / 2 - T / 2, side = cached(geoCache, 'sobagawa', () => { const s = new THREE.Shape(); s.moveTo(-D / 2 + 0.02, 0.014); s.lineTo(-D / 2, 0.27); s.quadraticCurveTo(-D / 2 + 0.03, 0.285, -0.05, 0.36); s.quadraticCurveTo(-0.03, 0.425, 0, 0.425); s.quadraticCurveTo(0.03, 0.425, 0.05, 0.36); s.quadraticCurveTo(D / 2 - 0.03, 0.285, D / 2, 0.27); s.lineTo(D / 2 - 0.02, 0.014); s.quadraticCurveTo(0.05, 0.05, 0, 0.05); s.quadraticCurveTo(-0.05, 0.05, -D / 2 + 0.02, 0.014); const g = new THREE.ExtrudeGeometry(s, { depth: T - 0.003, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelOffset: -0.0015, bevelSegments: 2, curveSegments: 14 }); g.rotateY(Math.PI / 2); g.translate(-T / 2 + 0.0015, 0, 0); return meterUV(g); });
  for (const s of [-1, 1]) { k.add(side, paint(c), s * X, 0, 0); for (const z of [-1, 1]) k.cyl(0.009, 0.008, 0.014, s * X, 0, z * (D / 2 - 0.026), GAP); }
  const w = W - T * 2 + 0.002; k.box(w, 0.012, D - 0.055, 0, 0.066, 0, shade(c, -0.03), 0.002); k.box(w, 0.25, 0.01, 0, 0.078, 0, shade(c, -0.02), 0.003); k.rod([-X - T / 2 - 0.006, 0.385, 0], [X + T / 2 + 0.006, 0.385, 0], 0.0115, k.c2);
  for (const q of [-1, 1]) for (const [y, z] of [[0.074, 0.1165], [0.142, 0.1215], [0.21, 0.1265]]) { const b = k.box(w, 0.042, 0.009, 0, y, q * z, c, 0.003); b.rotation.x = q * 0.075; }
  mag(k, 1, 0.05, 0.079, 0.094, 0.05, 0, 0.007); mag(k, 5, -0.045, 0.079, 0.078, 0.04, 0, 0.01); mag(k, 0, 0.03, 0.079, 0.058, 0.02, 0, 0.007); mag(k, 6, 0.04, 0.079, -0.05, -0.03, 0, 0.011); mag(k, 3, -0.045, 0.079, -0.075, -0.05, 0, 0.007);
}
// 表紙を見せて並べる、背の高い棚
const TIER = [0.17, 0.475, 0.78], SW = 0.62, SHOW = 1.12;
function showRack(k) {
  const c = k.c, m = k.c2, t = 0.02, X = SW / 2 - t / 2, D = 0.34, lean = 0.27, zAt = y => 0.085 - y * 0.16;
  for (const s of [-1, 1]) { const x = s * X; k.box(t, 0.028, D, x, 0, 0, c, 0.004); k.rod([x, 0.02, 0.145], [x, SHOW - 0.02, -0.075], 0.0125, c); k.rod([x, 0.02, -0.15], [x, SHOW - 0.02, -0.14], 0.0125, c); for (const y of [0.4, 0.8]) k.rod([x, y, 0.145 - 0.22 * (y - 0.02) / (SHOW - 0.04)], [x, y, -0.147], 0.008, c); }
  k.box(SW, 0.02, 0.24, 0, SHOW - 0.02, -0.05, c, 0.005); k.box(SW - 0.05, 0.02, 0.02, 0, 0.004, -0.15, c, 0.003);
  const w = SW - t * 2 - 0.006, order = [[1, 3], [0, 5], [4, 6]];
  TIER.forEach((y, i) => { const g = k.sub(0, y, zAt(y) + 0.03, -lean); g.fc = k.fc; g.box(w, 0.245, 0.009, 0, 0, -0.012, shade(c, -0.03), 0.002); g.box(w, 0.01, 0.055, 0, -0.01, 0.0095, c, 0.002); g.rod([-w / 2 - 0.004, 0.042, 0.032], [w / 2 + 0.004, 0.042, 0.032], 0.0042, m); for (const s of [-1, 1]) g.rod([s * (w / 2 - 0.004), 0, 0.032], [s * (w / 2 - 0.004), 0.042, 0.032], 0.0034, m);
    order[i].forEach((n, j) => { const x = (j ? 1 : -1) * 0.132 + (rnd(i * 3 + j) - 0.5) * 0.02; mag(g, n, x + 0.004, 0.001, -0.0025, 0, 0, 0.0065); mag(g, n, x, 0.001, 0.0055, 0, 0, 0.0065); }); });
}
const rack = k => (k.pose === 'ki' ? woodRack : k.pose === 'miseru' ? showRack : leatherRack)(k);

// ---------- ベッドサイドテーブル ----------
const SH = 0.52;
// 引き出しの前板。x, y は下のまん中、z は前の面
function drawer(k, w, h, y, z, knob, c = shade(k.c, REAL ? 0.03 : 0.05)) {
  k.box(w, h, 0.018, 0, y, z - 0.009, c, 0.003); const Y = y + h / 2;
  if (knob === 'tama') { k.disc(0.0085, 0.006, 0, Y, z + 0.003, k.c2); k.disc(0.0045, 0.012, 0, Y, z + 0.009, k.c2); k.ball(0.0135, 0, Y, z + 0.022, k.c2, 1, 1, 0.72); }
  if (knob === 'bou') { k.rod([-0.055, Y, z + 0.022], [0.055, Y, z + 0.022], 0.0048, k.c2); for (const s of [-1, 1]) k.rod([s * 0.044, Y, z - 0.001], [s * 0.044, Y, z + 0.022], 0.0038, k.c2); }
  if (knob === 'kubomi') { k.box(0.11, 0.013, 0.004, 0, y + h - 0.0135, z - 0.0015, GAP, 0.001); }
}
function legTable(k) { // 先の細い木の脚。引き出しの下に、物を置ける段
  const c = k.c, w = 0.44, d = 0.38, y0 = 0.17, y1 = SH - 0.02, X = w / 2 - 0.009, zb = -d / 2 + 0.006;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const g = k.sub(x * (w / 2 - 0.05), y0 + 0.002, z * (d / 2 - 0.05)); g.g.rotation.set(-z * 0.11, 0, x * 0.11); g.cyl(0.0165, 0.0095, y0 + 0.001, 0, -y0 - 0.001, 0, c); g.cyl(0.0099, 0.0095, 0.012, 0, -y0 - 0.0015, 0, k.c2); }
  k.box(w, 0.018, d, 0, y0, 0, c, 0.004); for (const s of [-1, 1]) k.box(0.018, y1 - y0, d, s * X, y0, 0, c, 0.004); k.box(w - 0.03, y1 - y0 - 0.02, 0.01, 0, y0 + 0.01, zb, shade(c, -0.06), 0.002);
  k.box(w - 0.034, 0.014, d - 0.02, 0, 0.352, 0, c, 0.002); k.box(0.45, 0.02, 0.4, 0, y1, 0, c, 0.007);
  k.box(w - 0.038, 0.128, 0.004, 0, 0.368, d / 2 - 0.022, GAP, 0.001); drawer(k, w - 0.042, 0.124, 0.37, d / 2 - 0.002, 'tama');
}
function boxTable(k) { // 2段の引き出し。少し引っこんだ台輪の上に浮いて見える
  const c = k.c, w = 0.45, d = 0.4; k.box(w - 0.06, 0.05, d - 0.06, 0, 0, -0.01, REAL ? M('matte', '#25221f') : shade(c, -0.25), 0.003);
  for (const s of [-1, 1]) k.box(0.018, SH - 0.05, d, s * (w / 2 - 0.009), 0.05, 0, c, 0.003); k.box(w - 0.034, 0.018, d, 0, 0.05, 0, c, 0.003); k.box(w - 0.034, 0.018, d, 0, SH - 0.018, 0, c, 0.003); k.box(w - 0.03, SH - 0.07, 0.01, 0, 0.06, -d / 2 + 0.006, c, 0.002);
  k.box(w - 0.036, SH - 0.088, 0.004, 0, 0.069, d / 2 - 0.024, GAP, 0.001); const h = 0.2125; for (const y of [0.0705, 0.0705 + h + 0.004]) drawer(k, w - 0.041, h, y, d / 2 - 0.001, 'bou');
}
function roundTable(k) { // 丸い天板と、ふちのある下の段
  const R = 0.215, c = k.c, m = k.c2, y = 0.17; k.cyl(R, R - 0.004, 0.02, 0, SH - 0.02, 0, c); k.cyl(0.165, 0.165, 0.014, 0, y, 0, c);
  k.add(cached(geoCache, 'sobafuchi', () => new THREE.TorusGeometry(0.1655, 0.0042, 8, 64)), paint(m), 0, y + 0.03, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + Math.PI, at = r => [Math.sin(a) * r, Math.cos(a) * r], [x0, z0] = at(0.183), [x1, z1] = at(0.168); k.rod([x0, 0.006, z0], [x1, SH - 0.02, z1], 0.0088, m); const [x, z] = at(0.183); k.cyl(0.0105, 0.012, 0.008, x, 0, z, GAP); }
}
function basketTable(k) { // 木のわくと、編んだかごの引き出し
  const c = k.c, w = 0.44, d = 0.38, q = 0.03, X = w / 2 - q / 2, Z = d / 2 - q / 2;
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(q, SH - 0.022, q, x * X, 0, z * Z, c, 0.005); k.box(0.46, 0.022, 0.4, 0, SH - 0.022, 0, c, 0.007);
  for (const y of [0.09, 0.298]) { for (const z of [-1, 1]) k.box(w - q * 2 + 0.004, 0.022, 0.016, 0, y, z * Z, c, 0.003); for (const x of [-1, 1]) k.box(0.016, 0.022, d - q * 2 + 0.004, x * X, y, 0, c, 0.003); k.box(w - 0.045, 0.008, d - 0.04, 0, y + 0.012, 0, shade(c, -0.03), 0.001); }
  for (const z of [-1, 1]) k.box(w - q * 2 + 0.004, 0.03, 0.016, 0, SH - 0.052, z * Z, c, 0.003); for (const x of [-1, 1]) k.box(0.016, 0.03, d - q * 2 + 0.004, x * X, SH - 0.052, 0, c, 0.003);
  for (const [y, h] of [[0.112, 0.15], [0.32, 0.12]]) { const W = w - q * 2 - 0.012, D = d - 0.05, b = k.c3; k.box(W, h, 0.012, 0, y, D / 2 - 0.002, b, 0.005); k.box(W, h, 0.012, 0, y, -D / 2 + 0.006, b, 0.005); for (const s of [-1, 1]) k.box(0.012, h, D - 0.01, s * (W / 2 - 0.006), y, 0, b, 0.005); k.box(W - 0.01, 0.008, D - 0.01, 0, y, 0, b, 0.002);
    const e = y + h, hw = W / 2 - 0.004, hd = D / 2 - 0.004; himo(k, [[-hw, e, hd], [0, e, hd + 0.002], [hw, e, hd], [hw, e, 0], [hw, e, -hd], [0, e, -hd], [-hw, e, -hd], [-hw, e, 0]].map(r4), 0.0068, shade(b, -0.05), true, 120);
    k.puff(W - 0.04, 0.05, D - 0.05, 0, e - 0.065, 0, M('fabric', y < 0.2 ? '#e7dfd0' : '#b9c0b4'), { r: 0.022, dep: 0.006, soft: 0.01, pow: 0.3, seed: 3 }); // 中の布
    himo(k, pts(10, t => [(t * 2 - 1) * 0.035, e - 0.042 - 0.016 * Math.sin(Math.PI * t), D / 2 + 0.004 + 0.011 * Math.pow(Math.sin(Math.PI * t), 0.6)]), 0.0056, k.c2, false, 40); }
}
const table = k => ({ hako: boxTable, maru: roundTable, kago: basketTable }[k.pose] || legTable)(k);

const FRAMES = ['#3f3a45', '#c9ced6', '#e0b45a', '#8fb0a5'], like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...((o.m || CATALOG[t].m) === 'wood' ? WOOD : FABRIC)] } : {}) });
joinCatalog({
  kmaga: { tinted: true, mixed: true, fill: '雑誌', group: 'store', name: 'マガジンラック', w: 0.46, d: 0.32, h: 0.42, m: 'leather', rc: '#8a5535', two: ['革', 'わく', IRON, FRAMES], forms: { kawa: ['革と鉄'], ki: ['木の持ち手つき'], miseru: ['表紙を見せる'] }, build: rack },
  kside: { tinted: true, mixed: true, bedside: true, group: 'desk', name: 'ベッドサイドテーブル', w: 0.45, d: 0.4, h: SH, top: SH, board: true, steps: [[0.45, 0.4, 0, 0, SH], [0.39, 0.33, 0, 0.005, 0.188, 0.155]], m: 'wood', rc: '#a97b52', two: ['本体', '取っ手と足先', BRASS, FRAMES], forms: { ashi: ['引き出しと棚'], hako: ['引き出し2段'], maru: ['丸い天板'], kago: ['かごつき'] }, build: table },
}, 'modern');
FORMS.kmaga = { kawa: CATALOG.kmaga, ki: like('kmaga', { w: 0.44, d: 0.28, h: 0.43, m: 'wood', rc: '#b98a58', two: ['木', '持ち手', M('wood', '#8a5f3e'), WOOD] }), miseru: like('kmaga', { w: 0.62, d: 0.34, h: SHOW, top: SHOW, deck: [0.6, 0.23, 0, -0.05, SHOW], board: true, m: 'wood', rc: '#c09a6b', two: ['棚', 'おさえの棒', BRASS, FRAMES] }) };
FORMS.kside = { ashi: CATALOG.kside, hako: like('kside', { steps: undefined, rc: '#8a6248', two: ['本体', '取っ手', M('metal', '#c9ccd0'), FRAMES] }), maru: like('kside', { w: 0.43, d: 0.43, round: true, steps: [[0.33, 0.33, 0, 0, SH], [0.23, 0.23, 0, 0, 0.184, 0.3]], rc: '#c2996a', two: ['天板と棚', 'あし', IRON, FRAMES] }), kago: like('kside', { w: 0.46, d: 0.4, steps: undefined, rc: '#d8c3a0', two: ['わく', 'かごの持ち手', M('leather', '#5e3a24'), FABRIC], three: ['かご', M('rattan', '#b58a55'), FABRIC] }) };
})();
