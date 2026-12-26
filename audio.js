// スピーカー。テレビやレコードプレーヤーのそばに置く。約束ごとは modern.js と同じ
const RUBBER = M('matte', '#161617');
// 丸いスピーカーの部品。前の板の面が z。ふちより少しへこんだ円すいに見せる
function driver(k, x, y, z, r, col, ring = RUBBER) {
  const turn = (pts, c, dz = 0) => { const m = k.lathe(pts.map(([a, b]) => [+(a * r).toFixed(4), b]), c, x, y, z + dz); m.rotation.x = Math.PI / 2; return m; };
  k.disc(r * 1.16, 0.004, x, y, z + 0.002, ring);
  turn([[0.86, 0.003], [0.91, 0.011], [0.99, 0.0125], [1.05, 0.009], [1.08, 0.003]], RUBBER);
  turn([[0.001, 0.0042], [0.3, 0.0046], [0.62, 0.0075], [0.9, 0.0115]], col);
  k.ball(+(r * 0.27).toFixed(4), x, y, z + 0.004, r < 0.035 ? STEEL : shade(col, -0.06), 1, 1, 0.42);
  if (r > 0.045) for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.52; k.disc(0.0032, 0.0014, x + Math.cos(a) * r * 1.115, y + Math.sin(a) * r * 1.115, z + 0.0045, STEEL); }
}
// 箱。前は黒い板か、布のカバー
function cabinet(k, w, h, d, y0, units) {
  const z = d / 2; k.box(w, h, d, 0, y0, 0, k.c, 0.007).material = varnish(k.c, 0.3);
  if (k.pose === 'net') { k.box(w - 0.014, h - 0.014, 0.014, 0, y0 + 0.007, z + 0.005, k.c2, 0.006); k.box(0.026, 0.006, 0.002, 0, y0 + 0.024, z + 0.0125, BRASS, 0.0008); }
  else { k.box(w - 0.012, h - 0.012, 0.006, 0, y0 + 0.006, z + 0.001, M('matte', '#232325'), 0.0025); for (const [y, r] of units) driver(k, 0, y0 + y, z + 0.004, r, r < 0.035 ? M('matte', '#3a3a3d') : k.c2); k.box(0.022, 0.005, 0.0016, 0, y0 + 0.018, z + 0.0045, BRASS, 0.0006); }
  k.box(w * 0.55, 0.075, 0.003, 0, y0 + 0.05, -z - 0.001, RUBBER, 0.001); // うらの端子
}
const NETS = ['#4a4654', '#f4efe6', '#c9b58c', '#7fa99b', '#d9795d', '#6f8fb0'], CONES = ['#2a2a2c', '#c9a262', '#f1ede4', '#d9772e', '#7f9bb5'];
const spkForms = { open: ['そのまま'], net: ['布のカバー'] }, SPK = {
  aspk: { name: 'トールスピーカー', w: 0.27, d: 0.34, h: 0.98, m: 'wood', rc: '#7a4e34', two: ['箱', 'スピーカー', M('matte', '#c98f4a'), CONES], build: k => {
    k.box(0.25, 0.018, 0.33, 0, 0.014, 0, IRON, 0.004); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.011, 0.007, 0.015, x * 0.108, 0, z * 0.148, STEEL); k.box(0.17, 0.018, 0.24, 0, 0.031, 0, IRON, 0.003);
    cabinet(k, 0.205, 0.93, 0.285, 0.048, [[0.855, 0.024], [0.725, 0.058], [0.53, 0.073], [0.335, 0.073]]); if (k.pose !== 'net') { k.disc(0.035, 0.007, 0, 0.17, 0.1445, RUBBER); k.disc(0.028, 0.008, 0, 0.17, 0.1445, M('matte', '#060607')); } } },
  abook: { name: '小さなスピーカー', small: true, sound: true, w: 0.18, d: 0.22, h: 0.29, m: 'wood', rc: '#8a6248', two: ['箱', 'スピーカー', M('matte', '#c98f4a'), CONES], build: k => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.009, 0.009, 0.008, x * 0.062, 0, z * 0.075, RUBBER); cabinet(k, 0.17, 0.28, 0.195, 0.007, [[0.222, 0.021], [0.112, 0.059]]); } },
};
for (const d of Object.values(SPK)) Object.assign(d, { group: 'tech', forms: spkForms });
joinCatalog({ ...SPK,
  abar: { group: 'tech', name: 'サウンドバー', small: true, sound: true, w: 0.92, d: 0.1, h: 0.07, m: 'fabric', rc: '#4a4a4e', two: ['布', '上の板', M('matte', '#232325'), ['#3f3a45', '#f7f3ec', '#c9ced6', '#c98f5a']], build: k => {
    for (const x of [-0.36, 0.36]) k.box(0.09, 0.008, 0.06, x, 0, 0, RUBBER, 0.002); k.box(0.91, 0.054, 0.088, 0, 0.006, 0, k.c, 0.024); k.box(0.86, 0.007, 0.062, 0, 0.0575, 0, k.c2, 0.003);
    for (let i = 0; i < 4; i++) k.cyl(0.0045, 0.0045, 0.001, -0.036 + i * 0.024, 0.0645, 0, M('matte', '#8f8d88')); k.ball(0.0018, 0.4, 0.034, 0.0445, M('gloss', '#dfe8ff')); } },
}, 'modern');
for (const t in SPK) FORMS[t] = { open: CATALOG[t], net: { ...CATALOG[t], two: ['箱', 'カバー', M('fabric', '#5a5652'), NETS] } };
