// 洋服ラック。かかっている服を選べる。約束ごとは modern.js と同じ
// 服は棒(x方向)に直角にかかる。だから服の幅は z、厚みは x、前は +x。原点は棒の高さ
const RAIL = 1.5;
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, between = (a, b, t) => a + (b - a) * t;
// 服の形。len:丈 sh:肩の半分の幅 hem:すその半分の幅 waist:腰の細さ t:厚み sl:そでの長さ(0なら、そでなし)
const WEAR = {
  shirt: { len: 0.66, sh: 0.185, hem: 0.2, t: 0.036, sl: 0.5, r: 0.036, m: 'fabric', fold: 0.35, nf: 7 },
  knit: { len: 0.56, sh: 0.195, hem: 0.185, t: 0.048, sl: 0.5, r: 0.044, m: 'knit', fold: 0.15, nf: 5, rib: true },
  tee: { len: 0.6, sh: 0.18, hem: 0.195, t: 0.034, sl: 0.17, r: 0.05, m: 'fabric', fold: 0.35, nf: 6 },
  coat: { len: 0.96, sh: 0.2, hem: 0.225, t: 0.062, sl: 0.57, r: 0.05, m: 'velvet', fold: 0.2, nf: 5 },
  jacket: { len: 0.6, sh: 0.2, hem: 0.2, t: 0.055, sl: 0.54, r: 0.047, m: 'fabric', fold: 0.12, nf: 5 },
  dress: { len: 1, sh: 0.165, hem: 0.27, waist: 0.135, t: 0.04, sl: 0.2, r: 0.045, m: 'floral', fold: 0.75, nf: 10 },
  slip: { len: 0.95, sh: 0.1, hem: 0.24, waist: 0.14, t: 0.034, sl: 0, m: 'velvet', fold: 0.75, nf: 11, strap: true },
  riders: { len: 0.56, sh: 0.205, hem: 0.18, t: 0.058, sl: 0.55, r: 0.05, m: 'leather', fold: 0.1, nf: 5 },
  denim: { len: 0.57, sh: 0.2, hem: 0.19, t: 0.046, sl: 0.53, r: 0.046, m: 'fabric', fold: 0.12, nf: 6 },
  turtle: { len: 0.6, sh: 0.19, hem: 0.18, t: 0.04, sl: 0.52, r: 0.04, m: 'knit', fold: 0.15, nf: 5, rib: true, neck: true },
};
WEAR.tie = { ...WEAR.shirt, as: 'shirt' }; WEAR.chester = { ...WEAR.coat, len: 1.0, as: 'coat', m: 'fabric' }; // ネクタイをかけたシャツと、長いコート
// 高さ y(0 が首、下がマイナス)での、半分の幅と厚み
function wearAt(o, y) {
  const drop = 0.052, top = -y / drop; // 肩の傾き
  if (o.strap) { const s = (-y - 0.17) / (o.len - 0.17), w = s < 0.22 ? between(o.sh, o.waist, ease(s / 0.22)) : between(o.waist, o.hem, Math.pow((s - 0.22) / 0.78, 0.8)); return [w, between(0.016, o.t * 1.5, ease(s * 1.4))]; }
  if (top < 1) return [between(0.056, o.sh, Math.pow(Math.max(0, top), 0.9)), between(0.026, 0.03, top)];
  const s = (-y - drop) / (o.len - drop), w = o.waist ? s < 0.36 ? between(o.sh, o.waist, ease(s / 0.36)) : between(o.waist, o.hem, Math.pow((s - 0.36) / 0.64, 0.75)) : between(o.sh, o.hem, s); return [w, between(0.03, o.t * (o.waist ? 1.5 : 1), ease(s * 2.2))];
}
const wearBody = (name, seed) => sheet('wear' + name + seed, (u, v) => {
  const o = WEAR[name], y0 = o.strap ? -0.17 : 0, y = y0 - (o.len + y0) * (1 - v), a = u * 6.28319, [w, t] = wearAt(o, y), low = ease((-y - 0.2) / o.len * 1.5), c = Math.cos(a), s = Math.sin(a);
  const wave = 1 + o.fold * low * (0.55 * Math.sin(a * o.nf + seed * 1.7 + y * 2) + 0.3 * Math.sin(a * (o.nf * 2 - 3) + seed)); // すそへ行くほど、ひだが出る
  return [Math.sign(s) * Math.pow(Math.abs(s), 0.8) * t * wave + Math.sin(y * 9 + seed * 2) * 0.004 * low, y + (v < 0.02 ? 0.004 * Math.sin(a * o.nf + seed) : 0), -c * w * (1 + o.fold * 0.03 * low * Math.sin(a * 5 + seed))];
}, 72, 24, 0.9, WEAR[name].len);
// そでの表面。q は肩 0 から手首 1、a は 0 が外側
function armAt(o, s, q, a, seed, up = 0) {
  const short = o.sl < 0.3, bend = ease(q * 1.3), z = o.sh - 0.026 + (short ? 0.06 : 0.034) * Math.min(1, q * 2.4) - (short ? 0 : 0.018 * q), x = 0.004 + 0.03 * bend * bend * (short ? 0.3 : 1), y = -0.05 - q * o.sl, r = between(o.r, short ? o.r * 1.05 : o.r * 0.66, q) * (1 + (o.rib ? 0.1 : 0.05) * Math.sin(q * 34 + seed) * ease(q * 2)) * Math.min(1, 0.25 + q * 14) + up;
  return [x + Math.sin(a) * r * 0.72, y + (short ? Math.cos(a) * r * 0.15 * s : 0), s * (z + Math.cos(a) * r * 0.78)];
}
const sleeve = (name, s, seed) => sheet(['sode', name, s, seed].join(), (u, v) => armAt(WEAR[name], s, 1 - v, u * 6.28319, seed), 14, 24, 0.25, WEAR[name].sl);
// ハンガーの横棒に、二つ折りでかけたスラックス
function slacks(k, x, col, i, turn, wood) {
  const g = k.sub(x, RAIL - 0.0665, 0, 0, turn), c = k.f(M('fabric', col), i), L = 0.6; hanger(g, wood);
  g.add(sheet('slacks', (u, v) => { const a = u * 6.28319, q = 1 - v, n = Math.sin(a), e = Math.cos(a); return [Math.sign(n) * Math.pow(Math.abs(n), 0.5) * between(0.008, 0.019, ease(q * 6)) * (1 + 0.1 * Math.sin(q * 9)), -0.036 - q * L, -Math.sign(e) * Math.pow(Math.abs(e), 0.6) * (0.112 - 0.008 * q)]; }, 40, 16, 0.5, L), bothSides(c), 0, 0, 0);
  for (const e of [-1, 1]) { himo(g, [[e * 0.0135, -0.06, 0.004], [e * 0.0205, -0.16, 0.004], [e * 0.0212, -0.3, 0.004], [e * 0.0205, -0.45, 0.004], [e * 0.021, -0.035 - L, 0.004]], 0.0022, shade(c, -0.12)); himo(g, [[e * 0.0175, -0.002 - L, -0.082], [e * 0.0205, -0.002 - L, 0], [e * 0.0175, -0.002 - L, 0.082]], 0.0025, shade(c, -0.12)); }
}
const hangerGeo = () => [[0, -0.046, -0.158], [0, -0.024, -0.095], [0, -0.006, -0.03], [0, 0, 0], [0, -0.006, 0.03], [0, -0.024, 0.095], [0, -0.046, 0.158]];
function hanger(k, wood) { himo(k, hangerGeo(), 0.0075, wood); k.rod([0, -0.043, -0.15], [0, -0.043, 0.15], 0.0035, wood); himo(k, [[0, 0, 0], [0, 0.028, 0], [0, 0.04, 0.012], [0, 0.056, 0.019], [0, 0.073, 0.011], [0, 0.0765, -0.003], [0, 0.069, -0.015]], 0.0019, STEEL); }
// 1着。i は配色の番号。前(+x)に、ボタンやえりが付く
function wear(k, x, name, col, i, turn, wood, m) {
  if (name === 'slacks') return slacks(k, x, col, i, turn, wood);
  const o = WEAR[name], g = k.sub(x, RAIL - 0.0665, 0, 0, turn), c = k.f(M(m || o.m, col), i), dark = shade(c, -0.12), light = shade(c, 0.07), both = bothSides(c); hanger(g, wood);
  g.add(wearBody(name, i), both, 0, 0.004, 0); if (o.sl) for (const s of [-1, 1]) g.add(sleeve(name, s, i), both, 0, 0.004, 0);
  const front = (y, dz = 0) => { const [w, t] = wearAt(o, y), z = Math.min(0.98, Math.abs(dz) / w); return Math.pow(1 - z * z, 0.4) * t * (o.fold > 0.3 ? 1.12 : 1.05) + 0.004; }, line = (pts, r, q) => himo(g, pts.map(([y, z]) => [+front(y, z).toFixed(4), y, z]), r, q);
  const ring = (y, w, t, r, q) => himo(g, Array.from({ length: 14 }, (_, j) => { const a = j / 14 * 6.28319; return [Math.sin(a) * t, y + Math.sin(a) * -0.012, Math.cos(a) * w].map(v => +v.toFixed(4)); }), r, q, true);
  if (o.strap) { for (const s of [-1, 1]) for (const e of [-1, 1]) himo(g, [[0, -0.015, s * 0.062], [e * 0.01, -0.07, s * 0.066], [e * 0.015, -0.175, s * 0.07]], 0.002, dark); return; }
  // 体に沿わせてはる布。pts は四すみの [y, z]
  const flap = (pts, q, lift = 0.006, nu = 5, nv = 8) => { const [a, b, c1, d] = pts; g.add(sheet(['flap', name, pts.join(), lift].join('/'), (u, v) => { const y = between(between(a[0], b[0], u), between(d[0], c1[0], u), 1 - v), z = between(between(a[1], b[1], u), between(d[1], c1[1], u), 1 - v); return [front(y, z) + lift, y, z]; }, nu, nv, 0.1, 0.2), bothSides(q), 0, 0, 0); };
  const cuff = (q0, q1, up, q) => { for (const s of [-1, 1]) g.add(sheet(['cuff', name, s, i, q0].join('/'), (u, v) => armAt(o, s, between(q1, q0, v), u * 6.28319, i, up), 14, 3, 0.25, 0.05), bothSides(q), 0, 0.004, 0); };
  const seam = (q0, q1, a, r, q) => { for (const s of [-1, 1]) himo(g, [0, 1, 2, 3, 4].map(j => armAt(o, s, between(q0, q1, j / 4), a, i, 0.0015).map((v, n) => +(v + (n === 1 ? 0.004 : 0)).toFixed(4))), r, q); };
  const belt = (y, h, grow, q) => g.add(sheet(['obi', name, y, h].join('/'), (u, v) => { const a = u * 6.28319, [w, t] = wearAt(o, Math.max(-o.len, y)), n = Math.sin(a); return [Math.sign(n) * Math.pow(Math.abs(n), 0.8) * (t + grow), y + v * h, -Math.cos(a) * (w + grow * 0.6)]; }, 48, 2, 0.9, h), bothSides(q), 0, 0.004, 0);
  if (name === 'riders') { // 革の、斜めのファスナーのジャケット
    const zip = M('metal', '#d3d6da'), end = -o.len + 0.045, stud = (y, z, r = 0.0062) => dab(g, r, front(y, z) + 0.013, y, z, zip, 0.5);
    ring(0.004, 0.062, 0.036, 0.013, dark);
    flap([[-0.012, 0.03], [-0.03, 0.105], [-0.165, 0.128], [-0.25, 0.05]], light, 0.011); flap([[-0.012, -0.03], [-0.03, -0.1], [-0.15, -0.118], [-0.25, 0.03]], light, 0.009); // 大きなえり
    line([[-0.012, 0.03], [-0.13, 0.036], [-0.25, 0.046]], 0.0032, zip); line([[-0.25, 0.046], [-0.38, 0.02], [end, -0.012]], 0.0048, zip); // ファスナー
    stud(-0.045, 0.092); stud(-0.15, 0.115); stud(-0.045, -0.088); stud(-0.135, -0.104);
    for (const [y, z, y2, z2] of [[-0.31, 0.075, -0.4, 0.12], [-0.31, -0.06, -0.4, -0.11], [-0.2, -0.125, -0.235, -0.055]]) { line([[y, z], [(y + y2) / 2, (z + z2) / 2], [y2, z2]], 0.0036, zip); g.rod([front(y, z) + 0.006, y, z], [front(y, z) + 0.009, y - 0.022, z], 0.0026, zip); }
    belt(-o.len - 0.006, 0.044, 0.011, light); for (const z of [-0.075, 0.09]) flap([[end + 0.008, z - 0.006], [end + 0.008, z + 0.006], [-o.len, z + 0.006], [-o.len, z - 0.006]], c, 0.016, 2, 3); // すそのベルトとバックル
    { const y = -o.len + 0.021, z = 0.016, X = front(y, z) + 0.0155; himo(g, [[X, y + 0.021, z - 0.021], [X, y + 0.021, z + 0.021], [X, y - 0.021, z + 0.021], [X, y - 0.021, z - 0.021]], 0.0032, zip, true); g.rod([X, y, z - 0.021], [X + 0.002, y, z + 0.018], 0.0024, zip); }
    for (const s of [-1, 1]) { g.add(sheet('kata' + s, (u, v) => { const z = between(0.095, 0.186, v), y = -0.052 * Math.pow((z - 0.056) / 0.149, 1.11); return [(u - 0.5) * 0.034, y + 0.0035 - Math.abs(u - 0.5) * 0.012, s * z]; }, 4, 6, 0.04, 0.1), both, 0, 0.004, 0); g.ball(0.0055, 0, -0.012, s * 0.105, zip); } // 肩の帯
    for (const q of [0.4, 0.45, 0.5, 0.55]) for (const s of [-1, 1]) himo(g, [-1.1, -0.4, 0.4, 1.1].map(a => armAt(o, s, q, a, i, 0.0004).map(v => +(v).toFixed(4))), 0.0032, dark); // ひじの当て布
    seam(0.76, 0.985, 0.35, 0.0036, zip); cuff(0.95, 1.0, 0.002, dark); return;
  }
  if (name === 'denim') { // Gジャン。黄土色の糸
    const thread = M('matte', '#c98f4a'), brass = M('metal', '#c08a4e'); ring(0.006, 0.06, 0.034, 0.01, light); flap([[-0.008, 0.012], [-0.012, 0.075], [-0.075, 0.09], [-0.055, 0.03]], light, 0.009); flap([[-0.008, -0.012], [-0.012, -0.075], [-0.075, -0.09], [-0.055, -0.03]], light, 0.009);
    for (const z of [-0.014, 0.014]) line([[-0.06, z], [-0.3, z], [-0.52, z]], 0.0013, thread); for (let j = 0; j < 5; j++) { const y = -0.09 - j * 0.103; dab(g, 0.0078, front(y) + 0.003, y, 0, brass, 0.5); }
    for (const s of [-1, 1]) { line([[-0.15, s * 0.022], [-0.152, s * 0.09], [-0.15, s * 0.165]], 0.0014, thread); flap([[-0.156, s * 0.05], [-0.156, s * 0.135], [-0.196, s * 0.13], [-0.196, s * 0.055]], light, 0.005, 4, 3); line([[-0.196, s * 0.055], [-0.208, s * 0.092], [-0.196, s * 0.13]], 0.0014, thread); dab(g, 0.006, front(-0.192, s * 0.092) + 0.008, -0.192, s * 0.092, brass, 0.5); line([[-0.21, s * 0.06], [-0.36, s * 0.045], [-0.52, s * 0.035]], 0.0014, thread); line([[-0.21, s * 0.125], [-0.36, s * 0.1], [-0.52, s * 0.085]], 0.0014, thread); }
    belt(-o.len - 0.004, 0.044, 0.009, light); line([-0.165, -0.08, 0, 0.08, 0.165].map(z => [-o.len + 0.05, z]), 0.0014, thread); cuff(0.92, 1.0, 0.003, light); seam(0.06, 0.9, 0.5, 0.0014, thread); seam(0.915, 0.915, 0, 0.001, thread); for (const s of [-1, 1]) { const b = armAt(o, s, 0.96, 0.4, i, 0.004); g.ball(0.006, b[0], b[1] + 0.004, b[2], brass); } return;
  }
  if ((o.as || name) === 'shirt') {
    ring(0.007, 0.056, 0.03, 0.009, light); for (const s of [-1, 1]) himo(g, [[0.03, 0.006, s * 0.008], [0.038, -0.028, s * 0.03], [0.034, -0.012, s * 0.052]], 0.0065, light); // えり
    line([[-0.02, 0], [-0.2, 0], [-0.4, 0], [-0.63, 0]], 0.005, light); for (let j = 0; j < 6; j++) { const y = -0.05 - j * 0.105; dab(g, 0.0055, front(y) + 0.004, y, 0, M('gloss', '#f4f1ea'), 0.5); }
    cuff(0.91, 1.0, 0.002, light);
    if (name === 'tie') { const t = k.f(M('fabric', '#23262e'), i + 3); flap([[-0.022, -0.016], [-0.022, 0.016], [-0.054, 0.01], [-0.054, -0.01]], shade(t, 0.06), 0.017, 3, 3); flap([[-0.052, -0.009], [-0.052, 0.012], [-0.42, 0.036], [-0.42, -0.026]], t, 0.013, 4, 10); flap([[-0.42, -0.026], [-0.42, 0.036], [-0.455, 0.006], [-0.455, 0.004]], t, 0.013, 4, 3); }
    else for (const s of [-1, 1]) g.box(0.004, 0.075, 0.07, front(-0.19, 0.085) - 0.002, -0.24, 0.085, light, 0.001);
  } else if ((o.as || name) === 'coat' || name === 'jacket') {
    const long = name !== 'jacket', e = long ? -0.36 : -0.3, end = -o.len + 0.02; ring(0.004, 0.06, 0.034, 0.013, dark);
    for (const s of [-1, 1]) { const q = [[-0.005, s * 0.05], [-0.1, s * 0.062], [-0.17, s * 0.07], [e * 0.72, s * 0.045], [e, s * 0.006]]; line(q, 0.0085, dark); line(q.map(([y, z]) => [y, z * 0.6]), 0.0085, dark); } // えりの折り返し
    line([[e, 0.004], [(e + end) / 2, 0.006], [end, 0.004]], 0.0035, dark); for (let j = 0; j < 3; j++) { const y = e - 0.03 - j * (long ? 0.12 : 0.075); for (const z of long ? [-0.045, 0.045] : [0.018]) dab(g, 0.011, front(y, z) + 0.003, y, z, M('gloss', '#3a2a20'), 0.4); }
    for (const s of [-1, 1]) line([[e - 0.17, s * 0.075], [e - 0.165, s * 0.11], [e - 0.16, s * 0.145]], 0.006, dark);
  } else { // 首まわりとすその、ゴム編み
    ring(0, name === 'dress' ? 0.06 : 0.054, 0.032, o.rib ? 0.012 : 0.005, dark); if (name === 'dress') { const a = 0.36 * (o.len - 0.052) + 0.052, [w, t] = wearAt(o, -a); ring(-a + 0.003, w + 0.002, t + 0.006, 0.0075, dark); himo(g, [[t + 0.012, -a, 0.03], [t + 0.016, -a - 0.06, 0.038], [t + 0.024, -a - 0.14, 0.036]], 0.004, dark); }
    if (o.neck) g.add(sheet('neck' + name, (u, v) => { const a = u * 6.28319, q = 1 + 0.03 * Math.sin(a * 26), b = 1 + 0.12 * Math.sin(v * 3.1416); return [Math.sin(a) * 0.034 * q * b, -0.008 + v * 0.052, -Math.cos(a) * 0.056 * q * b]; }, 104, 6, 0.3, 0.05), both, 0, 0.004, 0); // 折り返した高いえり
    if (o.rib) { const [w, t] = wearAt(o, -o.len); g.add(sheet('rib' + name, (u, v) => { const a = u * 6.28319, q = 1 + 0.035 * Math.sin(a * 44); const n = Math.sin(a); return [Math.sign(n) * Math.pow(Math.abs(n), 0.8) * t * 1.18 * q, -o.len - 0.012 + v * 0.05, -Math.cos(a) * (w * 1.03) * q]; }, 176, 2, 0.9, 0.05), bothSides(dark), 0, 0.004, 0); }
  }
}
const OUTFITS = {
  iroiro: [['coat', '#b08d62'], ['shirt', '#eef0f0'], ['knit', '#a2543c'], ['dress', '#6d86a6'], ['shirt', '#7f9bb5'], ['jacket', '#3d4a5c'], ['slip', '#8c9a7b']],
  shirt: [['shirt', '#f1efe9'], ['shirt', '#7f9bb5'], ['knit', '#d8cbb0'], ['tee', '#e8e4da'], ['knit', '#a2543c'], ['tee', '#4d5652'], ['shirt', '#c9b48f'], ['knit', '#3d4a5c']],
  mens: [['riders', '#262527'], ['tie', '#f0efec'], ['denim', '#3b4a60'], ['shirt', '#2a2b30'], ['jacket', '#62656a'], ['slacks', '#34363c'], ['turtle', '#6d2c2e'], ['chester', '#262c3a']],
  dress: [['dress', '#6d86a6'], ['slip', '#8c9a7b'], ['dress', '#a9563f', 'fabric'], ['slip', '#d9c3b8'], ['dress', '#5f7a9c', 'stripe'], ['slip', '#3d4a5c'], ['dress', '#c7a24f']],
  nashi: [],
};
function clothesRack(k) {
  const X = 0.47, H = 1.56, r = 0.0115, c = 0.06, set = OUTFITS[k.pose] || OUTFITS.iroiro, wood = M('wood', '#b98a58');
  for (const s of [-1, 1]) { k.rod([s * X, 0.012, 0], [s * X, H - c, 0], r, k.c); k.rod([s * X, 0.012, -0.205], [s * X, 0.012, 0.205], r, k.c); for (const z of [-0.205, 0.205]) k.ball(0.0125, s * X, 0.0125, z, k.c); k.tube([[0, 0.99, 1], [0.13, 0.9, 1], [0.29, 0.71, 1], [0.6, 0.4, 1], [0.9, 0.13, 1], [1, 0, 1]].map(([a]) => { const t = a * 1.5708; return [s * (X - c + Math.cos(t) * c), H - c + Math.sin(t) * c, 0].map(v => +v.toFixed(4)); }), r, k.c); }
  k.rod([-X + c, H, 0], [X - c, H, 0], r, k.c); k.rod([-X, RAIL + 0.0045, 0], [X, RAIL + 0.0045, 0], 0.0095, k.c); // 上の枠と、服をかける棒
  for (const z of [-0.13, 0.13]) k.rod([-X, 0.186, z], [X, 0.186, z], 0.0075, k.c); for (const s of [-1, 1]) k.rod([s * X, 0.186, -0.13], [s * X, 0.186, 0.13], 0.0075, k.c); k.box(0.92, 0.02, 0.32, 0, 0.1935, 0, k.c2, 0.005); // 下の棚板
  if (!set.length) { [-0.24, -0.17, 0.02, 0.24].forEach((x, i) => k.worn?.some(w => Math.abs(w - x) < 0.07) || hanger(k.sub(x, RAIL - 0.0665, 0, 0, (rnd(i + 5) - 0.5) * 0.5), wood)); return; }
  const step = 0.8 / set.length; set.forEach(([n, col, m], i) => wear(k, 0.4 - step * (i + 0.5) + (rnd(i + 2) - 0.5) * 0.012, n, col, i, (rnd(i + 31) - 0.5) * 0.16, wood, m));
}

joinCatalog({
  hrack: { fill: '服', group: 'store', name: '洋服ラック', w: 0.98, d: 0.46, h: 1.58, deck: [0.92, 0.3, 0, 0, 0.214], top: 0.214, head: 0.24, m: 'matte', rc: '#232325', two: ['フレーム', '棚板', M('wood', '#a87848'), WOOD], forms: { iroiro: ['いろいろ'], shirt: ['シャツとニット'], mens: ['メンズ'], dress: ['ワンピース'], nashi: ['服なし'] }, build: clothesRack },
}, 'modern');
FORMS.hrack = Object.fromEntries(Object.keys(OUTFITS).map(p => [p, p === 'nashi' ? { ...CATALOG.hrack, fill: undefined } : CATALOG.hrack]));
