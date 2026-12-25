// テレビと家電。約束ごとは modern.js と同じ
// screen: true の家具は画面。light があれば「つける・消す」ができ、tint がその光の色になる
const TV_TINT = '#a9c8ff';
Object.assign(ART, {
  bars: (x, w, h) => { ['#d8d8d0', '#d6c84a', '#4ec3c0', '#58b553', '#c24fb0', '#c8433a', '#3f51b8'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 7, 0, w / 7 + 1, h * 0.72); }); ['#3f51b8', '#15161a', '#c24fb0', '#15161a', '#4ec3c0', '#15161a', '#d8d8d0'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 7, h * 0.72, w / 7 + 1, h * 0.1); }); x.fillStyle = '#1b1c22'; x.fillRect(0, h * 0.82, w, h * 0.18); x.fillStyle = '#ece9e0'; x.fillRect(w * 0.16, h * 0.82, w * 0.2, h * 0.18); },
  city: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141b3d'); g.addColorStop(0.65, '#51508a'); g.addColorStop(1, '#e58a6a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#f6ecd0'; x.beginPath(); x.arc(w * 0.78, h * 0.22, h * 0.07, 0, 7); x.fill(); for (let l = 0; l < 2; l++) for (let i = 0, p = 0; p < w; i++) { const bw = w * (0.05 + rnd(i + l * 50) * 0.06), bh = h * (l ? 0.2 + rnd(i + 9) * 0.35 : 0.35 + rnd(i + 70) * 0.35); x.fillStyle = l ? '#10142c' : '#2b2f5c'; x.fillRect(p, h - bh, bw + 1, bh); if (l) for (let a = 0; a < 4; a++) for (let b = 0; b < bh / (h * 0.055) - 1; b++) if (rnd(i * 31 + a * 7 + b * 3) > 0.55) { x.fillStyle = rnd(i + a + b) > 0.3 ? '#ffd98a' : '#bfe0ff'; x.fillRect(p + bw * (0.14 + a * 0.2), h - bh + h * (0.03 + b * 0.055), bw * 0.1, h * 0.022); } p += bw; } },
});
// 番組の絵。明かりのように自分で光る
const program = art => cached(matCache, 'program' + art + REAL, () => { const t = canvasTexture(1024, 576, ART[art]); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setScalar(REAL ? 1.25 : 1) }); });
const telly = (k, w, h, art) => k.lit ? k.photo(w, h, true) || program(art) : paint(M('gloss', REAL ? '#0b0c0e' : '#3a3843'));
// 薄型テレビの本体。下の中心が (x, y)、画面の前面が z
const flatTV = (k, w, h, x, y, z, art, col = IRON) => { k.box(w, h, 0.03, x, y, z - 0.03, col, 0.006); k.add(plainPlane(w - 0.024, h - 0.024), telly(k, w - 0.024, h - 0.024, art), x, y + h / 2, z - 0.0145); };

const TV = {
  mtv: { name: '大型テレビ', small: true, w: 1.25, d: 0.26, h: 0.78, light: [0.45, 1.1], at: [0, 0.45, 0.4], m: 'matte', rc: '#19191b', build: k => { flatTV(k, 1.24, 0.71, 0, 0.065, 0.015, 'sea', k.c); for (const s of [-1, 1]) { k.rod([s * 0.42, 0.075, -0.01], [s * 0.42, 0.006, 0.115], 0.008, k.c); k.rod([s * 0.42, 0.075, -0.01], [s * 0.42, 0.006, -0.115], 0.008, k.c); } } },
  mwalltv: { name: '壁かけテレビ', wall: true, w: 1.5, h: 0.87, d: 0.06, y: 1.4, light: [0, 1.3], at: [0, 0, 0.4], m: 'matte', rc: '#19191b', build: k => { k.box(0.5, 0.35, 0.03, 0, -0.17, 0.015, IRON, 0.003); flatTV(k, 1.49, 0.86, 0, -0.43, 0.055, 'city', k.c); } },
  mtvboard: { name: 'テレビ台セット', w: 1.75, d: 0.42, h: 1.2, top: null, light: [0.8, 1.2], at: [0, 0.8, 0.5], m: 'wood', rc: '#8a6248', two: ['テレビ台', 'テレビ', IRON, ['#3f3a45', '#f7f3ec', '#c9ced6']], build: k => {
    k.box(1.75, 0.025, 0.42, 0, 0.395, 0, k.c, 0.004); k.box(1.75, 0.025, 0.42, 0, 0.08, 0, k.c, 0.004); for (const x of [-0.8625, -0.3, 0.3, 0.8625]) k.box(0.025, 0.29, 0.41, x, 0.105, 0, k.c, 0.003); k.box(1.7, 0.29, 0.012, 0, 0.105, -0.19, shade(k.c, -0.1), 0.002); k.box(1.6, 0.08, 0.34, 0, 0, -0.01, IRON, 0.003);
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) k.box(0.022, 0.284, 0.018, s * 0.5815 - 0.247 + i * 0.038, 0.108, 0.19, i % 2 ? k.c : shade(k.c, 0.03), 0.004);
    k.box(0.36, 0.05, 0.22, 0, 0.106, 0, M('matte', '#26262a'), 0.006); k.box(0.004, 0.006, 0.002, 0.13, 0.13, 0.111, BRASS, 0.001); k.mutedBooks(-0.24, 0.02, 0.157, -0.02, 0.17, 61);
    k.box(0.45, 0.012, 0.2, 0, 0.42, -0.02, k.c2, 0.004); k.box(0.09, 0.08, 0.03, 0, 0.425, -0.04, k.c2, 0.004); flatTV(k, 1.24, 0.71, 0, 0.48, -0.01, 'sea', k.c2); k.box(0.7, 0.05, 0.07, 0, 0.42, 0.13, M('fabric', '#4a4a4e'), 0.02); } },
  ceasel: { name: '木の脚つきテレビ', w: 1, d: 0.6, h: 1.4, light: [1, 1.1], at: [0, 1, 0.5], taste: 'country', m: 'wood', rc: '#c99a68', two: ['脚', 'テレビ', CREAM, WOOD], build: k => {
    for (const s of [-1, 1]) k.rod([s * 0.42, 0, 0.2], [s * 0.16, 1.38, -0.05], 0.019, k.c); k.rod([0, 0, -0.27], [0, 1.3, -0.08], 0.017, k.c); k.rod([-0.36, 0.3, 0.146], [0.36, 0.3, 0.146], 0.013, k.c); k.box(0.36, 0.05, 0.03, 0, 1.27, -0.04, k.c, 0.01); k.box(0.9, 0.035, 0.09, 0, 0.62, 0.09, k.c, 0.008);
    const g = k.sub(0, 0.655, 0.09, -0.09); g.box(0.98, 0.58, 0.035, 0, 0, -0.012, k.c2, 0.012); g.add(plainPlane(0.92, 0.52), telly(k, 0.92, 0.52, 'dawn'), 0, 0.29, 0.0065); } },
  mscreen: { name: 'スクリーン', wall: true, w: 2, h: 1.25, d: 0.1, y: 1.5, light: [0, 1.5], at: [0, 0, 0.5], m: 'matte', rc: '#eceae4', build: k => {
    k.box(2, 0.08, 0.08, 0, 0.545, 0.045, k.c, 0.014); k.box(1.92, 1.1, 0.004, 0, -0.55, 0.05, IRON, 0.001); k.rod([-0.96, -0.56, 0.05], [0.96, -0.56, 0.05], 0.012, k.c); k.add(plainPlane(1.84, 1.02), k.lit ? k.photo(1.84, 1.02, true) || program('city') : paint(M('matte', '#eceae4')), 0, -0.01, 0.0535); } },
};
for (const [t, d] of Object.entries(TV)) { const taste = d.taste || 'modern'; if (!d.top) delete d.top; Object.assign(d, { group: 'tech', photo: true, screen: true, first: true, tint: TV_TINT }); joinCatalog({ [t]: d }, taste); }
// 前からある画面と家電も、同じタブにまとめる
Object.assign(CATALOG.tv, { light: [0.33, 1], at: [0, 0.33, 0.35], tint: TV_TINT, first: true });
Object.assign(CATALOG.rtv, { light: [0.25, 0.7], at: [-0.06, 0.25, 0.4], tint: TV_TINT, first: true });
for (const t of ['tv', 'rtv', 'laptop', 'pmonitor']) CATALOG[t].screen = true;
for (const t of ['tv', 'rtv', 'laptop', 'pmonitor', 'radio', 'mplayer', 'rphone']) CATALOG[t].group = 'tech';
