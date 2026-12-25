// 天井から吊るす明かり。約束ごとは modern.js と同じで、原点は天井の位置。下へ向かって組み立てる
// ceil: 天井の物 / flush: 天井にじかに付く / len: はじめのコードの長さ / light: [かさの上端から電球までの長さ, 明るさ]
const OPAL = M('gloss', '#f6f3ec');
// 天井の丸い座金とコード。かさの上端を原点にした、つづきの道具を返す
const cord = (k, col = IRON, at = [0]) => { for (const x of at) { k.cyl(0.05, 0.045, 0.022, x, -0.022, 0, col); k.cyl(0.0045, 0.0045, +(k.len - 0.02).toFixed(3), x, -k.len, 0, col).castShadow = false; } const b = k.sub(0, -k.len, 0); b.c3 = k.c3; return b; };
// 光を通さないかさ。ついている間は外側もほんのり明るくする
const lampShell = (k, mesh, col) => { if (k.lit) { if (REAL) k.lampshade(mesh, col, 0.16); else mesh.material = glowPaint(shade(col, -0.05)); mesh.castShadow = true; } return mesh; };
const PENDANT = {
  lpceil: { taste: 'modern', name: 'シーリングライト', flush: true, w: 0.55, d: 0.55, h: 0.13, light: [0.2, 6.5], bulb: 0.22, m: 'wood', rc: '#c99a68', build: k => {
    k.cyl(0.06, 0.06, 0.02, 0, -0.02, 0, k.c); k.glow(k.lathe([[0.001, -0.018], [0.2, -0.022], [0.25, -0.045], [0.258, -0.085], [0.2, -0.115], [0.1, -0.126], [0.001, -0.128]], OPAL, 0, 0, 0), '#fff1da', 1.8); ringTo(k, 0.264, 0.013, -0.066, k.c, 'lp'); } },
  lpdome: { taste: 'modern', name: 'ドームのペンダント', len: 0.85, w: 0.42, d: 0.42, h: 0.27, light: [0.235, 4], bulb: 0.04, m: 'matte', rc: '#1f1f21', two: ['かさ', '内側', M('matte', '#eceae4'), FABRIC], build: k => {
    const b = cord(k); b.cyl(0.022, 0.026, 0.055, 0, -0.055, 0, BRASS); lampShell(k, b.lathe([[0.03, -0.045], [0.075, -0.062], [0.15, -0.115], [0.195, -0.185], [0.208, -0.262]], k.c, 0, 0, 0), k.c); b.lathe([[0.001, -0.066], [0.07, -0.072], [0.144, -0.122], [0.188, -0.19], [0.203, -0.262]], k.c2, 0, 0, 0); b.glow(b.ball(0.042, 0, -0.18, 0, OPAL), '#ffe2b0', 2.4); } },
  lpglobe: { taste: 'modern', name: 'ガラスのペンダント', len: 0.8, w: 0.32, d: 0.32, h: 0.36, light: [0.2, 4], bulb: 0.14, m: 'metal', rc: '#c9a262', build: k => {
    const b = cord(k, k.c); b.cyl(0.03, 0.05, 0.05, 0, -0.05, 0, k.c); b.glow(b.ball(0.155, 0, -0.195, 0, OPAL), '#ffedcf', 1.8); } },
  lpbar: { taste: 'modern', name: '横長のペンダント', len: 0.95, w: 1.2, d: 0.12, h: 0.08, light: [0.12, 4], bulb: 0.16, m: 'wood', rc: '#8a6248', build: k => {
    const b = cord(k, IRON, [-0.42, 0.42]); b.box(1.2, 0.05, 0.075, 0, -0.05, 0, k.c, 0.008); b.glow(b.box(1.14, 0.022, 0.055, 0, -0.068, 0, OPAL, 0.008), '#ffe6bd', 1.7); } },
  lppaper: { taste: 'japan', name: '和紙のペンダント', len: 0.45, w: 0.58, d: 0.58, h: 0.55, light: [0.28, 4.2], bulb: 0.2, m: 'matte', rc: '#f6efe0', build: k => {
    const b = cord(k); b.glow(b.ball(0.28, 0, -0.275, 0, k.c, 1, 0.96, 1), k.c, 1.7); for (let i = 1; i < 15; i++) { const a = i / 15 * Math.PI, r = Math.sin(a) * 0.2825; const t = b.add(cached(geoCache, 'lprib' + i, () => new THREE.TorusGeometry(r, 0.0018, 5, 56)), paint(M('wood', '#c9ad84')), 0, -0.275 + Math.cos(a) * 0.271, 0); t.rotation.x = Math.PI / 2; t.castShadow = false; } } },
  lpwashi: { taste: 'japan', name: '和室のペンダント', len: 0.5, w: 0.52, d: 0.52, h: 0.22, light: [0.2, 4.2], bulb: 0.18, m: 'wood', rc: '#a87848', build: k => {
    const b = cord(k); b.box(0.13, 0.03, 0.13, 0, -0.03, 0, k.c, 0.004);
    for (const s of [-1, 1]) { b.box(0.52, 0.022, 0.022, 0, -0.052, s * 0.249, k.c, 0.003); b.box(0.022, 0.022, 0.5, s * 0.249, -0.052, 0, k.c, 0.003); b.box(0.52, 0.026, 0.024, 0, -0.216, s * 0.248, k.c, 0.003); b.box(0.024, 0.026, 0.5, s * 0.248, -0.216, 0, k.c, 0.003); for (const t of [-1, 1]) b.box(0.024, 0.17, 0.024, s * 0.247, -0.21, t * 0.247, k.c, 0.003); }
    b.lampshade(b.box(0.485, 0.14, 0.485, 0, -0.194, 0, WASHI, 0.004), WASHI, 1.4); b.lampshade(b.box(0.49, 0.006, 0.49, 0, -0.045, 0, WASHI, 0.002), WASHI, 1.1); for (const s of [-1, 1]) for (const q of [-0.12, 0, 0.12]) { b.box(0.007, 0.145, 0.006, q, -0.196, s * 0.245, k.c, 0.001).castShadow = false; b.box(0.006, 0.145, 0.007, s * 0.245, -0.196, q, k.c, 0.001).castShadow = false; }
    b.cyl(0.0018, 0.0018, 0.26, 0, -0.46, 0, LINEN).castShadow = false; b.ball(0.012, 0, -0.465, 0, k.c, 1, 1.5, 1); } },
  lpmilk: { taste: 'country', name: 'ミルクガラスのペンダント', len: 0.85, w: 0.34, d: 0.34, h: 0.24, light: [0.24, 3.5], bulb: 0.07, m: 'gloss', rc: '#f1ede4', build: k => {
    const b = cord(k, BRASS); b.cyl(0.026, 0.036, 0.06, 0, -0.06, 0, BRASS); b.lampshade(b.add(sheet('lpmilk', (u, v) => { const a = u * 6.2832, r = (0.04 + 0.125 * Math.pow(v, 0.62)) * (1 + 0.045 * v * Math.cos(a * 16)); return [Math.cos(a) * r, -0.055 - 0.165 * Math.pow(v, 1.25), Math.sin(a) * r]; }, 128, 12, 1, 0.2), paint(k.c), 0, 0, 0), k.c, 1.1); b.glow(b.ball(0.034, 0, -0.165, 0, OPAL), '#ffe2b0', 2); } },
  lpbasket: { taste: 'country', name: 'かごのペンダント', len: 0.75, w: 0.48, d: 0.48, h: 0.3, light: [0.27, 4], bulb: 0.07, m: 'rattan', rc: '#c9a06a', build: k => {
    const b = cord(k); b.cyl(0.022, 0.03, 0.06, 0, -0.06, 0, IRON); b.lampshade(b.lathe([[0.04, -0.03], [0.13, -0.06], [0.205, -0.14], [0.235, -0.24], [0.222, -0.29]], k.c, 0, 0, 0), k.c, 0.75); ringTo(b, 0.223, 0.008, -0.29, k.c, 'lp'); b.glow(b.ball(0.045, 0, -0.17, 0, OPAL), '#ffe2b0', 2.2); } },
  lpchand: { taste: 'country', name: 'キャンドルのシャンデリア', len: 0.45, w: 0.78, d: 0.78, h: 0.5, light: [0.36, 3.6], bulb: 0.3, m: 'matte', rc: '#242426', build: k => {
    const b = cord(k, k.c); b.ball(0.022, 0, -0.03, 0, k.c); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; b.rod([0, -0.04, 0], [Math.sin(a) * 0.32, -0.44, Math.cos(a) * 0.32], 0.004, k.c); } ringTo(b, 0.32, 0.011, -0.45, k.c, 'lp');
    for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.5, x = Math.sin(a) * 0.32, z = Math.cos(a) * 0.32; b.cyl(0.042, 0.03, 0.014, x, -0.442, z, k.c); b.cyl(0.016, 0.016, 0.1, x, -0.43, z, LINEN).castShadow = false; b.glow(b.ball(0.013, x, -0.306, z, OPAL, 1, 1.9, 1), '#ffd08a', 2.8); } } },
  lpstain: { taste: 'retro', name: 'ステンドグラスのペンダント', len: 0.8, w: 0.44, d: 0.44, h: 0.24, light: [0.25, 3.5], bulb: 0.06, m: 'metal', rc: '#8a6a3c', build: k => {
    const b = cord(k, k.c); b.cyl(0.028, 0.045, 0.045, 0, -0.045, 0, k.c); const m = b.lathe([[0.215, -0.235], [0.205, -0.19], [0.165, -0.115], [0.1, -0.06], [0.035, -0.04]], k.c, 0, 0, 0); m.geometry = cached(geoCache, 'lpstainuv', () => { const g = m.geometry.clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.6, uv.getY(i) / 0.4); return g; }); m.material = stainPaint(!!k.lit); m.castShadow = !k.lit; ringTo(b, 0.215, 0.005, -0.236, k.c, 'lp'); b.glow(b.ball(0.036, 0, -0.16, 0, OPAL), '#ffe2b0', 1.6); } },
  lplayer: { taste: 'retro', name: 'かさねのペンダント', len: 0.75, w: 0.46, d: 0.46, h: 0.34, light: [0.31, 4], bulb: 0.07, m: 'gloss', rc: '#d9772e', two: ['かさ', '内側', M('gloss', '#f4f2ee'), FABRIC], build: k => {
    const b = cord(k); b.cyl(0.03, 0.03, 0.05, 0, -0.05, 0, STEEL); const tier = (r0, y0, r1, y1) => { lampShell(k, b.lathe([[r0, y0], [(r0 + r1) / 2 + 0.012, (y0 + y1) / 2 + 0.014], [r1, y1]], k.c, 0, 0, 0), k.c); b.lathe([[r0, y0 - 0.005], [(r0 + r1) / 2 + 0.01, (y0 + y1) / 2 + 0.008], [r1 - 0.003, y1 - 0.002]], k.c2, 0, 0, 0); };
    tier(0.03, -0.045, 0.12, -0.115); tier(0.075, -0.105, 0.178, -0.19); tier(0.11, -0.175, 0.226, -0.275); b.glow(b.ball(0.062, 0, -0.2, 0, OPAL, 1, 1.25, 1), '#ffe2b0', 2); } },
  lpcloud: { name: '雲のペンダント', len: 0.6, w: 0.62, d: 0.36, h: 0.32, light: [0.18, 3.5], bulb: 0.14, m: 'matte', rc: '#fbf7ef', build: k => {
    const b = cord(k, M('matte', '#f0ebe0')); for (const [r, x, y, z] of [[0.15, 0, -0.16, 0], [0.12, -0.16, -0.19, 0.02], [0.115, 0.165, -0.195, 0.01], [0.085, -0.225, -0.225, -0.02], [0.08, 0.23, -0.23, 0.02], [0.1, 0.06, -0.2, 0.08], [0.1, -0.07, -0.21, -0.07]]) b.glow(b.ball(r, x, y, z), k.c, 1.7); } },
  lpstar: { name: '星のペンダント', len: 0.6, w: 0.42, d: 0.2, h: 0.42, light: [0.22, 3.5], bulb: 0.1, m: 'gloss', rc: '#ffd98a', build: k => {
    const b = cord(k, M('matte', '#f0ebe0')); b.glow(b.add(starGeo(0.21, 0.07), paint(k.c), 0, -0.21, 0), k.c, 1.7); } },
};
for (const [t, { taste, ...d }] of Object.entries(PENDANT)) { Object.assign(d, { group: 'light', ceil: true, first: true, hit: true }); if (d.flush) d.len = 0; joinCatalog({ [t]: d }, taste); }
