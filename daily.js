// ゴミ箱と、額に入れずに貼るポスター。約束ごとは modern.js と同じ

// ---------- ゴミ箱 ----------
// くしゃくしゃに丸めた紙
const scrap = seed => cached(geoCache, 'scrap' + seed, () => { // 頂点をばらばらに押しこんで、折り目を立てる
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const n = Math.round(v.x * 50) * 3.17 + Math.round(v.y * 50) * 5.31 + Math.round(v.z * 50) * 7.73 + seed * 11, r = 0.98 - 0.36 * rnd(n) ** 1.6; v.x += (rnd(n + 1) - 0.5) * 0.3; v.y += (rnd(n + 2) - 0.5) * 0.3; v.z += (rnd(n + 3) - 0.5) * 0.3; v.normalize().multiplyScalar(r); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
});
const crumple = (k, r, x, y, z, seed, col = M('matte', '#e9e4d8')) => { const m = k.add(scrap(seed), paint(col), x, y + r * 0.8, z); m.scale.setScalar(r); m.rotation.set(seed, seed * 2.3, seed * 0.7); return m; };
joinCatalog({
  tpedal: { group: 'small', name: 'ペダル式ゴミ箱', w: 0.3, d: 0.36, h: 0.5, m: 'metal', rc: '#d6d7d9', two: ['本体', 'ふた', M('metal', '#d6d7d9'), FABRIC], build: k => {
    k.cyl(0.136, 0.138, 0.03, 0, 0, -0.01, IRON); k.cyl(0.133, 0.133, 0.395, 0, 0.03, -0.01, k.c); k.cyl(0.1355, 0.1355, 0.014, 0, 0.418, -0.01, IRON);
    k.lathe([[0.136, 0.434], [0.137, 0.45], [0.128, 0.468], [0.09, 0.483], [0.04, 0.489], [0.001, 0.49]], k.c2, 0, 0, -0.01);
    k.box(0.082, 0.05, 0.036, 0, 0.412, -0.152, IRON, 0.008); // ちょうつがい
    k.box(0.05, 0.022, 0.03, 0, 0.004, 0.125, RUBBER, 0.004); k.box(0.082, 0.009, 0.036, 0, 0.016, 0.152, STEEL, 0.004); for (let i = 0; i < 4; i++) k.box(0.066, 0.002, 0.003, 0, 0.0245, 0.142 + i * 0.0068, RUBBER, 0.0006); } },
  tbasket: { group: 'small', name: 'くずかご', w: 0.42, d: 0.34, h: 0.36, m: 'rattan', rc: '#c9a06a', two: ['かご', '紙くず', M('matte', '#e9e4d8'), FABRIC], build: k => {
    const clean = k.pose === 'sukkiri', x = clean ? 0 : -0.045; k.cyl(0.108, 0.108, 0.012, x, 0.002, 0, k.c); k.lathe([[0.108, 0.004], [0.117, 0.09], [0.13, 0.19], [0.145, 0.28]], k.c, x, 0, 0);
    for (const [r, t, y] of [[0.109, 0.007, 0.008], [0.1455, 0.0085, 0.282]]) ringTo(k, r, t, y, k.c, 'bin').position.x = x;
    k.cyl(0.128, 0.12, 0.004, x, 0.17, 0, M('matte', '#8d7a5c')); // 中の底は見えないので、紙の下に影になる板を入れる
    for (const [r, a, d, y, s, c] of [[0.056, 0.4, 0.062, 0.18, 1, k.c2], [0.05, 2.5, 0.066, 0.185, 2, shade(k.c2, -0.06)], [0.054, 4.5, 0.06, 0.18, 3, k.c2], [0.05, 1.3, 0.02, 0.243, 4, k.c2], [0.043, 3.6, 0.05, 0.238, 5, M('matte', '#cfc4ae')]]) crumple(k, r, x + Math.cos(a) * d, y, Math.sin(a) * d, s, c);
    if (!clean) crumple(k, 0.036, 0.158, -0.004, 0.092, 6, k.c2); } }, // 1つは入りそこねた
}, 'modern');
CATALOG.tbasket.taste = 'country';
withForms(CATALOG, { tbasket: { chira: ['こぼれてる', 0.42, 0.34, 0.36], sukkiri: ['こぼれてない', 0.31, 0.31, 0.36] } }); formSizes('tbasket'); // 先頭がもとの形

// ---------- 貼るポスター ----------
// 紙。角を留めてあるので、下の角だけ少し浮く。lift = 浮く高さ
const poster = (w, h, lift) => cached(geoCache, ['poster', w, h, lift].join(), () => {
  const g = new THREE.PlaneGeometry(w, h, 28, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, y = -p.getY(i) / h * 2, s = x > 0 ? 1 : 0.72, c = Math.max(0, (Math.abs(x) + y - 1.25) / 0.75); p.setZ(i, 0.0035 + lift * s * c * c + 0.0011 * (1 + Math.sin(x * 2.6 + y * 1.7)) * (0.4 + 0.6 * (y + 1) / 2)); }
  g.computeVertexNormals(); return g;
});
const inkTone = (c, l, s = 1, h = 0) => { const q = new THREE.Color(c), v = q.getHSL({}); return '#' + q.setHSL((v.h + h + 1) % 1, clampTo(v.s * s, 1), Math.max(0, Math.min(1, v.l + l))).getHexString(); };
const printDust = (x, w, h, seed) => { for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(40,20,10,.045)'; x.fillRect(rnd(i + seed) * w, rnd(i * 1.7 + seed) * h, 2 + rnd(i) * 2, 2); } }; // 印刷のざらつき
const PRINT_CREAM = '#f3ead8', PRINT_FONT = '"Helvetica Neue",Arial,sans-serif';
const PRINTS = {
  live(x, w, h, c) { // ライブの告知
    const ink = inkTone(c, -0.36, 0.8), pale = PRINT_CREAM; x.fillStyle = c; x.fillRect(0, 0, w, h); const X = w * 0.5, Y = h * 0.4, R = w * 0.36;
    x.fillStyle = pale; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); x.fillStyle = c; for (let i = 0; i < 9; i++) { const y = Y - R * 0.1 + i * R * 0.128; x.fillRect(X - R, y, R * 2, R * (0.012 + i * 0.0125)); }
    x.fillStyle = ink; x.beginPath(); x.moveTo(X - R, Y + R); for (let i = 0; i <= 40; i++) { const u = i / 40; x.lineTo(X - R + u * R * 2, Y + R * (0.62 - 0.3 * Math.exp(-((u - 0.34) ** 2) / 0.012) - 0.42 * Math.exp(-((u - 0.66) ** 2) / 0.02))); } x.lineTo(X + R, Y + R); x.fill(); x.restore();
    x.fillStyle = pale; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `900 ${w * 0.235}px ${PRINT_FONT}`; x.fillText('ECHOES', X, h * 0.835, w * 0.84); x.font = `700 ${w * 0.042}px ${PRINT_FONT}`; x.textAlign = 'left'; x.fillText('LIVE AT THE BASEMENT', w * 0.08, h * 0.905); x.textAlign = 'right'; x.fillText('18:30', w * 0.92, h * 0.905); x.fillRect(w * 0.08, h * 0.925, w * 0.84, h * 0.004); x.textAlign = 'left'; x.fillText('ONE NIGHT ONLY', w * 0.08, h * 0.075); x.textAlign = 'right'; x.fillText('No. 26', w * 0.92, h * 0.075);
  },
  sea(x, w, h, c) { // 海辺の旅
    const m = w * 0.055; x.fillStyle = PRINT_CREAM; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.rect(m, m, w - m * 2, h * 0.84 - m); x.clip();
    const g = x.createLinearGradient(0, 0, 0, h * 0.5); g.addColorStop(0, inkTone(c, 0.24, 0.8)); g.addColorStop(1, '#f6dcb4'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(w * 0.7, h * 0.2, w * 0.085, 0, 7); x.fill();
    x.fillStyle = inkTone(c, 0.12, 0.7); x.beginPath(); x.moveTo(0, h * 0.44); x.quadraticCurveTo(w * 0.16, h * 0.3, w * 0.36, h * 0.38); x.quadraticCurveTo(w * 0.48, h * 0.41, w * 0.62, h * 0.44); x.fill();
    x.fillStyle = c; x.fillRect(0, h * 0.435, w, h); x.fillStyle = inkTone(c, 0.13, 0.9); for (let i = 0; i < 26; i++) { const y = h * (0.45 + rnd(i) * 0.24), l = w * (0.05 + rnd(i + 9) * 0.13); x.fillRect(rnd(i + 30) * w, y, l, h * 0.0035); }
    x.fillStyle = '#eed9ae'; x.beginPath(); x.moveTo(0, h * 0.8); x.bezierCurveTo(w * 0.3, h * 0.7, w * 0.6, h * 0.76, w, h * 0.6); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.strokeStyle = '#fffaf0'; x.lineWidth = h * 0.011; x.beginPath(); x.moveTo(0, h * 0.796); x.bezierCurveTo(w * 0.3, h * 0.696, w * 0.6, h * 0.756, w, h * 0.596); x.stroke();
    x.fillStyle = '#fffaf0'; for (const [a, b, s] of [[0.3, 0.53, 1], [0.43, 0.49, 0.6]]) { x.beginPath(); x.moveTo(w * a, h * b); x.lineTo(w * a, h * (b - 0.1 * s)); x.lineTo(w * (a + 0.1 * s), h * b); x.fill(); x.beginPath(); x.moveTo(w * (a - 0.012), h * b); x.lineTo(w * (a - 0.012), h * (b - 0.075 * s)); x.lineTo(w * (a - 0.06 * s), h * b); x.fill(); x.fillStyle = '#c4553d'; x.beginPath(); x.moveTo(w * (a - 0.07 * s), h * (b + 0.005)); x.lineTo(w * (a + 0.11 * s), h * (b + 0.005)); x.lineTo(w * (a + 0.075 * s), h * (b + 0.02 * s)); x.lineTo(w * (a - 0.045 * s), h * (b + 0.02 * s)); x.fill(); x.fillStyle = '#fffaf0'; }
    x.save(); x.translate(w * 0.74, h * 0.735); x.rotate(-0.12); for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#fffaf0' : '#d8663f'; x.beginPath(); x.moveTo(0, -h * 0.012); x.ellipse(0, 0, w * 0.12, h * 0.036, 0, i * 0.6283, (i + 1) * 0.6283); x.fill(); } x.restore(); x.restore();
    x.fillStyle = inkTone(c, -0.16); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `900 ${w * 0.135}px ${PRINT_FONT}`; x.fillText('S E A S I D E', w / 2, h * 0.945, w * 0.86);
  },
  leaf(x, w, h, c) { // 切り絵
    x.fillStyle = c; x.fillRect(0, 0, w, h); const block = (a, b, p, q, f) => { x.fillStyle = f; x.fillRect(a * w, b * h, p * w, q * h); }; block(0.07, 0.05, 0.5, 0.42, '#d9825b'); block(0.57, 0.05, 0.36, 0.42, '#e8c9a6'); block(0.07, 0.47, 0.36, 0.48, '#8fa58c'); block(0.43, 0.47, 0.5, 0.48, '#33536b');
    const frond = (cx, cy, s, turn, f, n = 5) => { x.save(); x.translate(cx * w, cy * h); x.rotate(turn); x.fillStyle = f; x.beginPath(); x.ellipse(0, 0, s * w * 0.045, s * w * 0.5, 0, 0, 7); x.fill(); for (let i = 0; i < n; i++) for (const d of [-1, 1]) { x.save(); x.translate(0, s * w * (0.36 - i * 0.17)); x.rotate(d * (0.95 - i * 0.06)); x.beginPath(); x.ellipse(0, -s * w * 0.15, s * w * 0.055, s * w * (0.2 - Math.abs(i - 1.6) * 0.022), 0, 0, 7); x.fill(); x.restore(); } x.restore(); };
    frond(0.32, 0.27, 0.66, 0.25, PRINT_CREAM); frond(0.75, 0.26, 0.5, -0.35, '#33536b', 4); frond(0.25, 0.72, 0.58, -0.2, '#d9a441'); frond(0.68, 0.71, 0.72, 0.4, '#e9b9a4'); x.fillStyle = PRINT_CREAM; x.beginPath(); x.arc(w * 0.85, h * 0.54, w * 0.045, 0, 7); x.fill();
  },
  moon(x, w, h, c) { // 屋根の上の猫と月
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, inkTone(c, -0.06)); g.addColorStop(1, inkTone(c, 0.2, 0.85)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fbeecb'; for (let i = 0; i < 46; i++) { x.globalAlpha = 0.35 + rnd(i + 5) * 0.6; x.beginPath(); x.arc(rnd(i) * w, rnd(i + 60) * h * 0.66, 1.2 + rnd(i + 20) * 2.2, 0, 7); x.fill(); } x.globalAlpha = 1;
    const X = w * 0.6, Y = h * 0.42, R = h * 0.29; x.fillStyle = 'rgba(251,238,203,.14)'; x.beginPath(); x.arc(X, Y, R * 1.22, 0, 7); x.fill(); x.fillStyle = '#fbeecb'; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.fillStyle = '#efdcae'; for (const [a, b, r] of [[-0.4, -0.35, 0.17], [0.3, -0.5, 0.1], [-0.55, 0.15, 0.1], [0.5, 0.05, 0.14]]) { x.beginPath(); x.arc(X + a * R, Y + b * R, r * R, 0, 7); x.fill(); }
    const dark = inkTone(c, -0.2, 0.9); x.fillStyle = inkTone(c, -0.08); for (let i = 0; i < 9; i++) { const a = i / 9 * w, b = h * (0.72 + rnd(i + 3) * 0.1), q = w * 0.075; x.beginPath(); x.moveTo(a, h); x.lineTo(a, b); x.lineTo(a + q / 2, b - h * 0.07); x.lineTo(a + q, b); x.lineTo(a + q, h); x.fill(); x.fillStyle = '#f2c56d'; if (rnd(i + 11) > 0.4) x.fillRect(a + q * 0.36, b + h * 0.03, q * 0.24, h * 0.045); x.fillStyle = inkTone(c, -0.08); }
    x.fillStyle = dark; x.beginPath(); x.moveTo(w * 0.2, h); x.lineTo(w * 0.6, h * 0.755); x.lineTo(w, h * 0.96); x.lineTo(w, h); x.fill(); x.fillRect(w * 0.8, h * 0.74, w * 0.05, h * 0.2);
    const s = h * 0.3, px = w * 0.6, py = h * 0.775; x.beginPath(); x.ellipse(px, py - s * 0.27, s * 0.2, s * 0.31, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(px, py - s * 0.68, s * 0.165, s * 0.145, 0, 0, 7); x.fill(); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(px + d * s * 0.155, py - s * 0.7); x.lineTo(px + d * s * 0.135, py - s * 0.93); x.lineTo(px + d * s * 0.02, py - s * 0.79); x.fill(); }
    x.strokeStyle = dark; x.lineWidth = s * 0.07; x.lineCap = 'round'; x.beginPath(); x.moveTo(px + s * 0.12, py - s * 0.04); x.bezierCurveTo(px + s * 0.5, py + s * 0.08, px + s * 0.56, py - s * 0.22, px + s * 0.4, py - s * 0.34); x.stroke();
  },
};
const PRINT_BASE = { live: '#cf5136', sea: '#2f7f94', leaf: '#efe5d0', moon: '#2c3f74' };
function pinUp(k) {
  const kind = PRINTS[k.pose] ? k.pose : 'live', [w, h] = kind === 'moon' ? [0.84, 0.594] : [0.5, 0.707], pinned = kind === 'sea' || kind === 'moon', g = poster(w, h, pinned ? 0.014 : 0.02);
  let face = k.photo(w, h);
  if (!face) { // 色を選んでいる間に何度も作り直すので、写真と同じように使い終わったら片づける
    const W = w > h ? 1024 : 724, H = Math.round(W * h / w), t = canvasTexture(W, H, x => { PRINTS[kind](x, W, H, hexOf(k.c2)); printDust(x, W, H, 7); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); face.userData.env = 0.7; face.envMapIntensity = 0.7 * envPower; realMats.push(face); (k.g.userData.pics ||= []).push(face);
  }
  k.add(g, face, 0, 0, 0); k.add(g, bothSides(M('matte', '#ece7db')), 0, 0, -0.0009);
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    if (pinned) { if (y > 0) { const X = x * (w / 2 - 0.018), Y = h / 2 - 0.018; k.disc(0.0045, 0.003, X, Y, 0.0065, k.c); k.disc(0.0028, 0.008, X, Y, 0.011, k.c); k.disc(0.0055, 0.0035, X, Y, 0.016, k.c); } }
    else if (y > 0) { const m = k.box(0.074, 0.021, 0.0006, x * (w / 2 - 0.008), h / 2 - 0.0185, 0.0068, k.c, 0.0002); m.rotation.z = x * -0.72 + 0.05; m.castShadow = false; }
  }
}
const PRINT_TINTS = ['#cf5136', '#2f7f94', '#efe5d0', '#2c3f74', '#d9a441', '#5f7f5a', '#7a5a86', '#2a2a2c'];
joinCatalog({
  pposter: { group: 'wall', name: '貼るポスター', wall: true, photo: true, plainColor: true, w: 0.52, h: 0.73, d: 0.02, y: 1.55, m: 'matte', rc: '#e0b04a', two: ['留める物', '絵の色', { c: PRINT_BASE.live }, PRINT_TINTS], forms: { live: ['ライブ'], sea: ['海'], leaf: ['切り絵'], moon: ['月と猫'] }, build: pinUp },
}, 'retro');
FORMS.pposter = Object.fromEntries(Object.keys(PRINTS).map(p => [p, { ...CATALOG.pposter, ...(p === 'moon' && { w: 0.86, h: 0.62 }), two: ['留める物', '絵の色', { c: PRINT_BASE[p] }, PRINT_TINTS] }]));
FORMS.dbooks = { glasses: CATALOG.dbooks, plain: { ...CATALOG.dbooks, h: 0.115 } }; // めがねなしは、めがねの分だけ低い
