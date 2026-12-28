// ロフトベッド。下が空いている物、机のある物、くつろぐ場所のある物。約束ごとは modern.js と同じ
// CATALOG の loft: 下に家具を置ける形。clear は使える高さ、block は柱などでふさがっている所 [左, 右, 奥, 手前]、desk は机の場所(いすは前から入れられる)
// ほかのファイルと名前がぶつからないように、全体を関数で囲む。外で使うのは、下に置けるかを見る loftUnder と loftRoom だけ(game.js の fits)
const { loftUnder, loftRoom } = (() => {
const W = 2.1, D = 1.1, H = 2.04, X = W / 2 - 0.035, ZB = -0.515, ZF = 0.42, ZL = 0.505, BEAM = 1.5, BED = 1.74, P = 0.058, MID = (ZB + ZF) / 2, DESK = 0.73, SHELF = 1.25;
const LX = [0.585, 0.955], wave = (a, b) => Math.sin(a * 5.1 + b * 2.3) * 0.5 + Math.sin(a * 11.7 - b * 6.1 + 1.3) * 0.3 + Math.sin(a * 23 + b * 9) * 0.2, soft = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function frame(k) { // 柱、横木、すのこ、手すり、はしご
  const c = k.c, bar = (x0, x1, y, z, h = 0.045, d = 0.026) => k.box(x1 - x0, h, d, (x0 + x1) / 2, y, z, c, 0.006), cross = (y, x, h = 0.045, d = 0.026) => k.box(d, h, ZF - ZB, x, y, MID, c, 0.006);
  for (const x of [-X, X]) for (const z of [ZB, ZF]) { k.box(P, H - 0.012, P, x, 0.012, z, c, 0.008); k.box(P - 0.012, 0.012, P - 0.012, x, 0, z, M('matte', '#3a3632'), 0.003); }
  for (const z of [ZB, ZF]) bar(-X, X, BEAM, z, 0.125, 0.034); for (const x of [-X, X]) cross(BEAM, x, 0.125, 0.034);
  for (let i = 0; i < 11; i++) k.box(0.085, 0.018, ZF - ZB - 0.03, -0.92 + i * 0.184, BEAM + 0.055, MID, shade(c, -0.03), 0.004); k.box(1.98, 0.035, 0.05, 0, BEAM + 0.02, MID, c, 0.006);
  for (const y of [1.845, H - 0.05]) { bar(-X, X, y, ZB); bar(-X, LX[0], y, ZF); for (const x of [-X, X]) cross(y, x); }
  k.box(0.042, H - BEAM - 0.02, 0.034, LX[0], BEAM + 0.02, ZF, c, 0.006); // のぼり口の柱
  for (const x of LX) k.box(0.036, H + 0.0 - 0.01, 0.05, x, 0.01, ZL, c, 0.008); for (const x of LX) for (const y of [BEAM + 0.05]) k.box(0.03, 0.045, ZL - ZF, x, y, (ZL + ZF) / 2, c, 0.004); // はしご
  for (let i = 0; i < 5; i++) k.box(LX[1] - LX[0], 0.026, 0.056, (LX[0] + LX[1]) / 2, 0.27 + i * 0.285, ZL, shade(c, 0.03), 0.009);
  for (const x of [-X, X]) for (const z of [ZB, ZF]) k.disc(0.0085, 0.004, x, BEAM + 0.0625, z + (z > 0 ? 1 : -1) * (P / 2 + 0.001), IRON); // ボルト
}
const duvet = () => sheet('loftduvet', (u, v) => { // 手すりの内がわに収まる、ふっくらしたふとん。u: 奥から手前、v: 頭から足
  const hw = 0.452, x = -0.36 + v * 1.36, s = u * 2 - 1, edge = soft((1 - Math.abs(s)) / 0.2) * soft(v / 0.07) * soft((1 - v) / 0.1), z = MID + s * hw * (1 + 0.012 * wave(x * 1.7, 3));
  const q = Math.pow(Math.abs(Math.sin(Math.PI * (u * 3)) * Math.sin(Math.PI * v * 4.5)), 0.35); return [x + 0.012 * wave(s * 2, 1), 1.655 + edge * (0.098 + 0.028 * q + 0.014 * wave(x, s)) , z]; }, 64, 110, 0.9, 1.36);
function bedding(k) {
  k.box(1.98, 0.13, 0.885, 0, BEAM + 0.073, MID, M('fabric', '#efeae0'), 0.035);
  k.add(duvet(), bothSides(k.c2), 0, 0, 0); const r = k.puff(0.2, 0.066, 0.9, -0.33, 1.715, MID, shade(k.c2, 0.1), { r: 0.032, dep: 0, soft: 0.009, seed: 4 }); r.rotation.z = 0.05; // えりの折り返し
  const p = k.puff(0.4, 0.13, 0.62, -0.77, 1.69, MID, M('fabric', '#f7f3ea'), { r: 0.062, dep: 0.024, soft: 0.014, pow: 0.3, seed: 7 }); p.rotation.z = 0.2;
}
// ---------- 下の机 ----------
function deskUnder(k) {
  const c = k.c3, z0 = -0.545, z1 = -0.02, zc = (z0 + z1) / 2, d = z1 - z0, w = 2 * X - P; k.box(w, 0.028, d, 0, DESK - 0.028, zc, c, 0.006);
  k.box(w, 0.07, 0.02, 0, DESK - 0.1, z0 + 0.03, c, 0.004); k.box(0.024, DESK - 0.03, d - 0.05, -w / 2 + 0.014, 0.002, zc, c, 0.005);
  k.box(0.38, DESK - 0.09, d - 0.05, w / 2 - 0.19, 0.06, zc - 0.005, c, 0.006); k.box(0.34, 0.06, d - 0.12, w / 2 - 0.19, 0, zc - 0.02, shade(c, -0.12), 0.004);
  for (let i = 0; i < 3; i++) { const h = [0.29, 0.155, 0.155][i], y = [0.072, 0.37, 0.533][i]; k.box(0.365, h, 0.018, w / 2 - 0.19, y, z1 - 0.022, shade(c, 0.035), 0.005); k.rod([w / 2 - 0.25, y + h - 0.045, z1 - 0.001], [w / 2 - 0.13, y + h - 0.045, z1 - 0.001], 0.005, k.c); for (const s of [-1, 1]) k.rod([w / 2 - 0.19 + s * 0.05, y + h - 0.045, z1 - 0.014], [w / 2 - 0.19 + s * 0.05, y + h - 0.045, z1 - 0.001], 0.0035, k.c); }
  k.box(w, 0.022, 0.2, 0, SHELF - 0.022, z0 + 0.1, c, 0.005); for (const x of [-0.33, 0.33]) k.box(0.02, 0.15, 0.16, x, SHELF - 0.172, z0 + 0.082, c, 0.004); k.box(w, 0.05, 0.012, 0, SHELF, z0 + 0.012, c, 0.003);
  k.books(0.4, 0.93, SHELF, z0 + 0.108, 0.19, 21);
}
// ---------- 下のくつろぐ場所 ----------
const drape = side => sheet('loftkaten' + side, (u, v) => { // 両わきで束ねたカーテン。v: 下から上。side: -1 左、1 右
  const y = 0.045 + v * 1.425, tie = 0.72, w = y > tie ? 0.13 + 0.45 * Math.pow((y - tie) / (1.47 - tie), 1.5) : 0.13 + 0.16 * Math.pow((tie - y) / tie, 0.7), a = side < 0 ? u : 1 - u, x = side * (0.985 - a * w);
  return [x, y, 0.365 + Math.sin(a * 6.283 * 6.5 + Math.sin(y * 3) * 0.3) * (0.009 + 0.013 * (1 - (w - 0.13) / 0.45)) + 0.012 * Math.sin(a * 9 + y * 2)]; }, 84, 40, 0.9, 1.43);
const TABLE = [0.42, -0.1];
function nook(k) {
  k.puff(1.93, 0.03, 0.9, 0, 0, MID, M('boucle', '#efe7d8'), { r: 0.015, dep: 0, soft: 0.004 }); // もこもこのラグ
  k.puff(1.12, 0.13, 0.74, -0.385, 0.026, MID - 0.045, k.c3, { r: 0.05, nx: 4, nz: 2, dep: 0.02, soft: 0.006, pow: 0.3 }); // 床のマット
  const pad = (w, h, x, y, z, rx, ry, rz, col, seed) => k.puff(w, h, 0.17, x, y, z, col, { r: 0.082, dep: 0.03, axis: 'z', soft: 0.012, pow: 0.3, seed }).rotation.set(rx, ry, rz);
  const pale = M('fabric', '#f4ede0'), leaf = M('velvet', '#93a288'); pad(0.5, 0.46, -0.66, 0.14, -0.385, -0.2, 0.12, 0.04, k.c3, 2); pad(0.48, 0.44, -0.16, 0.14, -0.39, -0.22, -0.06, -0.05, pale, 5); pad(0.36, 0.34, -0.42, 0.145, -0.3, -0.36, 0.05, 0.1, leaf, 8); pad(0.42, 0.4, -0.86, 0.14, -0.1, -0.16, 1.4, 0, pale, 11);
  for (let i = 0; i < 3; i++) k.puff(0.29 - i * 0.008, 0.036, 0.27 - i * 0.008, 0.79 + i * 0.004, 0.222 + i * 0.03, -0.16, i % 2 ? shade(k.c2, 0.06) : k.c2, { r: 0.017, dep: 0, soft: 0.005, seed: i + 3 }).rotation.y = 0.1; // たたんだひざかけ
  k.add(cached(geoCache, 'loftpouf', () => meterUV(new THREE.LatheGeometry([[0.001, 0], [0.13, 0], [0.165, 0.02], [0.182, 0.06], [0.185, 0.1], [0.178, 0.15], [0.155, 0.185], [0.11, 0.2], [0.001, 0.203]].map(p => new THREE.Vector2(...p)), 48))), paint(leaf), 0.79, 0.024, -0.16); // 丸い座布団がわりのスツール
  // 丸いお盆のテーブル。上は、好きな物を置けるように空けておく
  const [tx, tz] = TABLE; k.cyl(0.23, 0.23, 0.018, tx, 0.262, tz, k.c); k.lathe([[0.223, 0], [0.23, 0], [0.23, 0.02], [0.223, 0.02]], k.c, tx, 0.279, tz); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; k.rod([tx + Math.sin(a) * 0.12, 0.264, tz + Math.cos(a) * 0.12], [tx + Math.sin(a) * 0.19, 0.03, tz + Math.cos(a) * 0.19], 0.0115, k.c); }
  const L = k.sub(tx, 1.17, tz - 0.1); k.rod([tx, 1.29, tz - 0.1], [tx, 1.52, tz - 0.1], 0.0022, M('matte', '#6b5a48')); L.cyl(0.044, 0.048, 0.012, 0, 0, 0, k.c); L.glow(L.lathe([[0.001, 0.012], [0.038, 0.012], [0.043, 0.03], [0.043, 0.09], [0.034, 0.112], [0.001, 0.116]], M('gloss', '#f3e6cc'), 0, 0, 0), '#ffd9a0', 1.5); L.cyl(0.02, 0.036, 0.014, 0, 0.112, 0, k.c); // つり下げたランタン
  // カーテンと、つり下げた小さな明かり
  k.rod([-X + 0.03, 1.475, 0.365], [X - 0.03, 1.475, 0.365], 0.007, k.c); for (const s of [-1, 1]) { k.add(drape(s), bothSides(k.c3), 0, 0, 0); k.lathe([[0.066, 0], [0.071, 0.006], [0.071, 0.028], [0.066, 0.034]], shade(k.c3, -0.12), s * 0.92, 0.703, 0.365).scale.z = 0.5; }
  const N = 15, at = t => { const q = t * 3 % 1, i = Math.min(2, Math.floor(t * 3)); return [-0.93 + t * 1.86, 1.455 - Math.sin(Math.PI * (t >= 1 ? 1 : q)) * 0.1, i % 2 ? -0.4 : -0.4]; };
  k.tube(Array.from({ length: 25 }, (_, i) => at(i / 24)), 0.0022, M('matte', '#6b5a48')); for (let i = 0; i < N; i++) { const [x, y, z] = at((i + 0.5) / N); k.cyl(0.0055, 0.0055, 0.012, x, y - 0.012, z, M('matte', '#6b5a48')); k.glow(k.add(cached(geoCache, 'lofttama', () => new THREE.SphereGeometry(0.0125, 12, 9).scale(1, 1.25, 1)), paint(M('gloss', '#fff2d8')), x, y - 0.022, z), '#ffd890', 2.4); }
}
const build = k => { frame(k); bedding(k); if (k.pose === 'desk') deskUnder(k); if (k.pose === 'chill') nook(k); };
const bed = [1.92, 0.8, 0, MID, BED + 0.03, undefined, true], post = (x, z) => [x - P / 2, x + P / 2, z - P / 2, z + P / 2], block = [post(-X, ZB), post(X, ZB), post(-X, ZF), post(X, ZF), [LX[0] - 0.02, LX[1] + 0.02, ZL - 0.028, ZL + 0.028]], in0 = X - P / 2;
// steps の終わりの true は、クッションやぬいぐるみも置けるやわらかい所
const steps = [bed, [1.52, 0.48, -0.2, -0.285, DESK, SHELF - 0.022 - DESK], [1.3, 0.17, -0.3, -0.445, SHELF, BEAM - SHELF]];
joinCatalog({ oloft: { tinted: true, mixed: true, bunk: true, split: true, group: 'rest', name: 'ロフトベッド', w: W, d: D, h: H, top: BED + 0.03, deck: bed, steps, m: 'metal', rc: '#2b2b2d', two: ['フレーム', 'ふとん', M('fabric', '#8c97a3'), FABRIC], forms: { nani: ['下は空き'], desk: ['デスク'], chill: ['チルスペース'] }, build } }, 'modern');
const like = o => { const d = { ...CATALOG.oloft, ...o, pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] }; return d; };
FORMS.oloft = {
  nani: { ...CATALOG.oloft, steps: undefined, loft: { clear: BEAM, block } },
  desk: like({ m: 'wood', rc: '#c49a6a', two: ['フレーム', 'ふとん', M('fabric', '#6f8191'), FABRIC], three: ['デスク', M('wood', '#c49a6a'), WOOD], loft: { clear: BEAM, block: [...block, [in0 - 0.4, in0, ZB, -0.02], [-in0, -in0 + 0.03, ZB, -0.02]], desk: [-in0, in0, -0.55, -0.02] } }),
  chill: like({ steps: [bed, [0.9, 0.43, -0.29, 0.045, 0.151, 1.2, true], [0.42, 0.38, ...TABLE, 0.281, 0.86]], m: 'matte', rc: '#f2ede3', two: ['フレーム', 'ふとん', M('fabric', '#e3c9bd'), FABRIC], three: ['カーテンとマット', M('fabric', '#d9b3a6'), FABRIC], light: [1.05, 2.1], at: [0, 1.0, 0.16], bulb: 0.22, tint: '#ffc98a' }),
};

// 床に置いた a が、ロフトベッド b の下に入るか。G は game.js の道具
const place = (b, [x0, x1, z0, z1], TURN) => { const [ax, az] = TURN[b.r](x0, z0), [bx, bz] = TURN[b.r](x1, z1); return [b.x + Math.min(ax, bx), b.x + Math.max(ax, bx), b.z + Math.min(az, bz), b.z + Math.max(az, bz)]; };
const under = (a, b, { defOf, area, hits, tipOf, kids, TURN, TUCK }) => {
  const L = defOf(b).loft, d = defOf(a); if (!L || d.wall || d.ceil || a.p || Math.max(tipOf(a), ...kids(a).map(tipOf)) > L.clear) return false; const A = area(a); if (L.block.some(r => hits(A, place(b, r, TURN)))) return false;
  if (!L.desk || !hits(A, place(b, L.desk, TURN))) return true; return !!TUCK[a.t]?.includes('desk') && TURN[(4 - b.r) % 4](a.x - b.x, a.z - b.z)[1] > L.desk[3]; };
return {
  loftUnder: under,
  // 下に置いた家具の、上の物が、ベッドの底につかえないか
  loftRoom: (it, S, { defOf, area, hits, tipOf, byId }) => { let root = it; while (root?.p) root = byId(root.p); const a = area(it); return !S.items.some(o => defOf(o).loft && o.id !== root?.id && tipOf(it) > defOf(o).loft.clear && hits(a, area(o))); },
};
})();
