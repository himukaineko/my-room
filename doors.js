// テイストごとのドア。約束ごとは modern.js と同じ。原点は背面の中心なので、下端は -h/2
const jamb = (k, w, h, t, col, d = 0.07) => { for (const s of [-1, 1]) k.box(t, h, d, s * (w - t) / 2, -h / 2, d / 2, col, 0.004); k.box(w, t, d, 0, h / 2 - t, d / 2, col, 0.004); };
const lever = (k, x, y, z, col, dir = -1) => { k.disc(0.024, 0.01, x, y, z, col); k.rod([x, y, z], [x, y, z + 0.045], 0.008, col); k.rod([x, y, z + 0.045], [x + dir * 0.11, y, z + 0.045], 0.008, col); };
const FROST = M('gloss', '#cdd6d2');

const DOORS = {
  mdoor: { group: 'wall', name: 'モダンなドア', wall: true, onFloor: true, w: 0.9, h: 2.1, d: 0.1, y: 1.05, m: 'wood', rc: '#8a6248', two: ['ドア', 'わく', IRON, ['#3f3a45', '#f7f3ec', '#8a5638']], build: k => {
    jamb(k, 0.9, 2.1, 0.045, k.c2); k.box(0.808, 2.045, 0.035, 0, -1.045, 0.012, k.c, 0.003); for (let i = 1; i < 6; i++) k.box(0.806, 0.004, 0.003, 0, -1.045 + i * 0.341, 0.03, shade(k.c, -0.16), 0.001);
    k.box(0.1, 1.5, 0.006, -0.25, -0.72, 0.03, k.c2, 0.002); k.box(0.08, 1.48, 0.004, -0.25, -0.71, 0.034, FROST, 0.001); k.rod([0.32, -0.32, 0.075], [0.32, 0.32, 0.075], 0.011, k.c2); for (const y of [-0.24, 0.24]) k.rod([0.32, y, 0.03], [0.32, y, 0.075], 0.008, k.c2); } },
  mglassdoor: { group: 'wall', name: 'ガラスのドア', wall: true, onFloor: true, hole: 0.02, w: 1, h: 2.1, d: 0.1, y: 1.05, m: 'matte', rc: '#19191b', build: k => {
    ironWindow(k, 1, 2.1, 2, 4); const z = REAL ? -0.03 : 0.03; k.box(0.93, 0.3, 0.04, 0, -1.02, z, k.c, 0.003); k.box(0.05, 2, 0.05, 0.445, -1, z, k.c, 0.003); lever(k, 0.445, -0.03, z + 0.03, BRASS); } },
  cdoor: { group: 'wall', name: 'カントリーのドア', wall: true, onFloor: true, w: 0.95, h: 2.1, d: 0.1, y: 1.05, m: 'shabby', rc: '#8fa6a6', two: ['ドア', 'わく', CREAM, WOOD], build: k => {
    jamb(k, 0.95, 2.1, 0.07, k.c2, 0.06); for (let i = 0; i < 6; i++) k.box(0.132, 2.02, 0.03, -0.3375 + i * 0.135, -1.045, 0.012, i % 2 ? k.c : shade(k.c, 0.03), 0.006);
    for (const y of [-0.92, -0.12, 0.84]) k.box(0.79, 0.11, 0.02, 0, y, 0.035, k.c, 0.005); const b = k.box(0.09, 0.98, 0.016, 0, -0.965, 0.034, k.c, 0.004); b.rotation.z = -0.84;
    k.box(0.46, 0.46, 0.012, 0, 0.18, 0.034, k.c2, 0.004); k.box(0.38, 0.38, 0.006, 0, 0.22, 0.041, FROST, 0.001); k.box(0.022, 0.38, 0.012, 0, 0.22, 0.043, k.c2, 0.002); k.box(0.38, 0.022, 0.012, 0, 0.399, 0.043, k.c2, 0.002);
    for (const y of [-0.865, 0.895]) { k.box(0.26, 0.03, 0.006, -0.27, y - 0.015, 0.047, IRON, 0.002); k.ball(0.018, -0.14, y, 0.048, IRON, 1, 1, 0.4); } k.disc(0.03, 0.008, 0.34, -0.03, 0.05, IRON); k.ball(0.032, 0.34, -0.03, 0.085, IRON); } },
  jfusuma: { group: 'wall', name: 'ふすま', wall: true, onFloor: true, w: 1.75, h: 1.9, d: 0.08, y: 0.95, m: 'wagara', rc: '#b8a988', two: ['紙', 'ふち', KURO, WOOD], build: k => {
    k.box(1.75, 0.05, 0.075, 0, 0.9, 0.0375, HINOKI, 0.004); k.box(1.75, 0.02, 0.075, 0, -0.95, 0.0375, HINOKI, 0.003); for (const s of [-1, 1]) k.box(0.04, 1.9, 0.075, s * 0.855, -0.95, 0.0375, HINOKI, 0.004);
    for (const s of [-1, 1]) { const x = s * 0.411, z = s > 0 ? 0.034 : 0.016; k.box(0.82, 1.82, 0.014, x, -0.925, z, k.c, 0.002); for (const t of [-1, 1]) { k.box(0.02, 1.83, 0.022, x + t * 0.405, -0.93, z, k.c2, 0.003); k.box(0.82, 0.022, 0.022, x, t > 0 ? 0.878 : -0.93, z, k.c2, 0.003); } k.disc(0.034, 0.004, s * 0.735, -0.05, z + 0.009, k.c2); k.disc(0.025, 0.003, s * 0.735, -0.05, z + 0.011, BRASS); } } },
  rdoor: { group: 'wall', name: '喫茶店のドア', wall: true, onFloor: true, w: 0.95, h: 2.1, d: 0.12, y: 1.05, m: 'wood', rc: '#7a4a30', build: k => {
    jamb(k, 0.95, 2.1, 0.06, shade(k.c, -0.06), 0.08); k.box(0.825, 2.03, 0.035, 0, -1.045, 0.015, k.c, 0.004);
    k.box(0.62, 1.02, 0.014, 0, -0.16, 0.036, shade(k.c, -0.1), 0.006); k.add(plainPlane(0.55, 0.95), REAL ? paint(M('gloss', '#d8c79a')) : paint('#ead9a6'), 0, 0.35, 0.0445); k.add(plainPlane(0.55, 0.2), picturePaint('doorglass', 1024, 380, ART.glass, { roughness: 0.25 }), 0, 0.725, 0.046); for (const x of [-0.09, 0.09]) k.box(0.014, 0.75, 0.012, x, -0.125, 0.049, shade(k.c, -0.1), 0.002); k.box(0.55, 0.014, 0.012, 0, 0.61, 0.049, shade(k.c, -0.1), 0.002);
    k.box(0.62, 0.5, 0.014, 0, -0.88, 0.036, shade(k.c, 0.05), 0.01); k.box(0.5, 0.38, 0.012, 0, -0.82, 0.045, k.c, 0.01); k.rod([0.355, -0.33, 0.09], [0.355, 0.12, 0.09], 0.014, BRASS); for (const y of [-0.28, 0.07]) k.rod([0.355, y, 0.03], [0.355, y, 0.09], 0.009, BRASS);
    k.rod([-0.06, 0.27, 0.058], [0, 0.32, 0.055], 0.002, BRASS); k.rod([0.06, 0.27, 0.058], [0, 0.32, 0.055], 0.002, BRASS); k.box(0.24, 0.11, 0.008, 0, 0.16, 0.06, IRON, 0.004);
    k.add(plainPlane(0.22, 0.09), picturePaint('open', 440, 180, (x, w, h) => { x.fillStyle = '#26211c'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0e2bf'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 118px Georgia, serif'; x.fillText('OPEN', w / 2, h / 2 + 6); }), 0, 0.215, 0.0655); } },
};
CATALOG.door.first = true;
for (const [t, taste] of [['mdoor', 'modern'], ['mglassdoor', 'modern'], ['cdoor', 'country'], ['jfusuma', 'japan'], ['rdoor', 'retro']]) { DOORS[t].first = true; joinCatalog({ [t]: DOORS[t] }, taste); }
