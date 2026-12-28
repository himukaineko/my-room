// ロマンティックの続き。ドレープの窓、猫足のソファ、ティーセット、メイク道具、フリルの明かり。飾りの部品は romance.js のものを使う
const PORCE = M('gloss', '#f6f0e6'), BLUSH = M('gloss', '#d9a09c'), r4 = v => +v.toFixed(4), bump = (v, c, w) => Math.exp(-(((v - c) / w) ** 2));

// ---------- ドレープカーテンの窓 ----------
// 谷を暗くした布の面。fn(u,v) は点と、ひだの高さ(-1〜1)を返す
function foldCloth(k, key, fn, nu, nv, mat, uw, vh, dark = REAL ? 0.52 : 0.78) {
  return k.add(cached(geoCache, 'fold' + key, () => {
    const tone = [], g = smooth(sheet('fold' + key, (u, v) => fn(u, v), nu, nv, 1, 1).clone()), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const v = uv.getX(i), u = uv.getY(i), t = dark + (1 - dark) * ramp(-0.95, 0.75, fn(u, v)[3]); tone.push(t, t, t); uv.setXY(i, u * uw, v * vh); }
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(tone), 3)); return g; }), mat, 0, 0, 0);
}
// わきでくくったカーテン。o:0 で閉じ、1 でまん中から大きく流れて、わきに寄る。tie:くくる高さ waist:くくった幅 foot:すその幅
function tiedCurtain(k, name, s, { in0, top, drop, z, o, tie, waist, foot, n, deep }, mat, lace) {
  const full = in0 + 0.028, width = low => { const t = low < tie ? full - (full - waist) * Math.pow(low / tie, 2.1) : between(waist, foot, Math.pow(ease((low - tie) / (1 - tie)), 0.8)); return between(full, t, o); };
  const m = foldCloth(k, [name, s, in0, top, drop, z, o.toFixed(3), tie, waist].join('/'), (u, v) => {
    const low = 1 - v, t = s < 0 ? u : 1 - u, D = width(low), p = t * n * TAU + Math.sin(t * 7 + s) * 0.5 + Math.sin(low * 3 + t * 9) * 0.25 * low, pinch = (0.5 + 0.5 * ramp(0, 0.08, low)) * (1 - 0.5 * o * bump(low, tie, 0.07)), a = deep * (1 + 0.55 * (1 - D / full)) * pinch, f = Math.sin(p) + 0.16 * Math.sin(p * 2 + s);
    return [s * (in0 - D * t + Math.cos(p) * D / n * 0.075 * pinch), top - low * drop, z + f * a + 0.018 * o * bump(low, tie, 0.2) * t, f]; }, n * 14, 44, mat, lace ? 1 : 1.3, lace ? 1 : drop);
  if (lace) { m.castShadow = false; m.renderOrder = 2; } return width(tie);
}
// 上に重ねる、半円にたれた布と、ふさ
function swag(k, cx, hw, top, dp, z, mat, gold, n) {
  const at = (u, v) => { const e = Math.pow(Math.sin(Math.PI * u), 0.78), low = 1 - v, f = Math.sin(low * 5.4 * TAU - 0.6 + Math.cos(u * TAU) * 0.35); return [cx + (u - 0.5) * 2 * hw * (1 - 0.05 * low), top - low * dp * (0.2 + 0.8 * e), z + e * (0.026 + 0.03 * low) + 0.0115 * f * (0.45 + 0.55 * e), f]; };
  foldCloth(k, ['swag', cx, hw, top, dp, z].map(v => typeof v === 'number' ? r4(v) : v).join('/'), at, 46, 54, mat, hw * 2.6, dp * 1.5);
  himo(k, pts3(36, t => { const p = at(t, 0); return [p[0], p[1], p[2] + 0.002]; }), 0.0062, gold, false, 110); for (let i = 1; i < n; i++) { const p = at(i / n, 0); dab(k, 0.0062, p[0], p[1] - 0.011, p[2] + 0.003, gold, 1, 1, 1); dab(k, 0.0068, p[0], p[1] - 0.032, p[2] + 0.003, gold, 0.8, 2.6, 0.8); }
}
// 両わきに段々にたれる布
function jabot(k, s, x0, w, top, long, short, z, mat, gold) {
  const at = (u, v) => { const low = 1 - v, L = between(long, short, u) + 0.016 * Math.sin(u * 4 * TAU), p = u * 4 * TAU, f = Math.sin(p); return [s * (x0 - (u * w + Math.cos(p) * 0.012) * (0.72 + 0.28 * low)), top - low * L, z + f * 0.019 * (0.5 + 0.5 * low), f]; };
  foldCloth(k, ['jabot', s, x0, w, top, long, z].map(v => typeof v === 'number' ? r4(v) : v).join('/'), (u, v) => at(s > 0 ? 1 - u : u, v), 56, 16, mat, w * 2, long); himo(k, pts3(40, t => { const p = at(t, 0); return [p[0], p[1], p[2]]; }), 0.0055, gold, false, 120);
}
function drapeWindow(k) {
  const tall = k.pose !== 'koshi', W = tall ? 1.8 : 1.5, H = tall ? 2.3 : 1.6, gap = tall ? 0.25 : 0.2, w = W - gap * 2, h = H - gap * 2, f = k.c2, gold = BRASS, z0 = REAL ? -0.055 : 0.01;
  // 窓わくと、格子のある両開きの窓
  if (REAL) outdoors(k, w + 0.06, h + 0.06); else k.add(skyPane(w, h), SKY, 0, 0, 0.003);
  for (const s of [-1, 1]) { k.box(0.075, h + 0.15, 0.026, s * (w / 2 + 0.0355), -h / 2 - 0.075, 0.013, f, 0.005); k.box(0.02, h + 0.05, 0.016, s * (w / 2 + 0.018), -h / 2 - 0.025, 0.03, f, 0.006); k.box(w + 0.15, 0.075, 0.026, 0, s > 0 ? h / 2 : -h / 2 - 0.075, 0.013, f, 0.005); if (REAL) k.box(0.012, h, 0.118, s * (w / 2 - 0.004), -h / 2, -0.06, f, 0.002); }
  k.box(w + 0.05, 0.02, 0.016, 0, h / 2 + 0.008, 0.03, f, 0.006); k.box(w + 0.19, 0.028, 0.07, 0, -h / 2 - 0.014, 0.034, f, 0.008); if (REAL) for (const s of [-1, 1]) k.box(w, 0.012, 0.118, 0, s > 0 ? h / 2 - 0.009 : -h / 2 - 0.003, -0.06, f, 0.002);
  const pw = w / 2, rows = tall ? 4 : 3; for (const s of [-1, 1]) { const x = s * pw / 2; for (const q of [-1, 1]) k.box(0.045, h, 0.034, x + q * (pw / 2 - 0.0225), -h / 2, z0, f, 0.005); for (const y of [-h / 2, h / 2 - 0.05]) k.box(pw - 0.08, 0.05, 0.034, x, y, z0, f, 0.004); k.box(0.016, h - 0.09, 0.024, x, -h / 2 + 0.045, z0, f, 0.003); for (let i = 1; i < rows; i++) k.box(pw - 0.08, 0.016, 0.024, x, -h / 2 + h * i / rows - 0.008, z0, f, 0.003); }
  k.box(0.018, h, 0.012, 0, -h / 2, z0 + 0.02, f, 0.004); lever(k, 0.022, -0.06, z0 + 0.021, gold, 1);
  // カーテン。レースは布より大きく残り、まん中から外が見える
  const o = k.open ?? 1, ry = H / 2 - 0.075, in0 = W / 2 - 0.035, drop = H - 0.075 - 0.02 - 0.012, base = { in0, top: ry - 0.018, drop, o }, tie = tall ? 0.6 : 0.62;
  k.rod([-W / 2 + 0.03, ry, 0.1], [W / 2 - 0.03, ry, 0.1], 0.0125, gold); for (const s of [-1, 1]) { dab(k, 0.022, s * (W / 2 - 0.024), ry, 0.1, gold, 1, 1, 1); k.rod([s * (W / 2 - 0.06), ry, 0], [s * (W / 2 - 0.06), ry, 0.1], 0.007, gold); }
  for (const s of [-1, 1]) {
    tiedCurtain(k, 'lace', s, { ...base, z: 0.055, tie: tie + 0.07, waist: in0 * 0.42, foot: in0 * 0.6, n: 9, deep: 0.011 }, lacePaint(hexOf(k.c3)), true);
    const wide = tiedCurtain(k, 'cloth', s, { ...base, z: 0.114, tie, waist: 0.135, foot: 0.28, n: 8, deep: 0.021 }, drapeCloth(k.c, s));
    if (o > 0.3) { const g = k.sub(s * (in0 - wide / 2), ry - 0.018 - drop * tie, 0.115, 0, 0), rx = wide / 2 + 0.014; g.g.rotation.z = s * -0.16; for (const d of [-0.011, 0, 0.011]) himo(g, pts3(28, t => [Math.sin(t * TAU) * rx, d, Math.cos(t * TAU) * 0.054]).slice(0, 28), 0.0068, gold, true, 84); const q = g.sub(-s * rx * 0.35, -0.01, 0.062); q.g.scale.setScalar(1.75); q.g.rotation.z = s * 0.16; tassel(q, -0.012, 0, 0.12, gold); tassel(q, 0.014, -0.012, -0.1, gold); }
  }
  // 上飾り
  const N = tall ? 3 : 2, hw = (W - 0.1) / N / 2 * 1.1, step = (W - 0.1 - hw * 2) / (N - 1), dp = tall ? 0.36 : 0.3, y = ry + 0.032, cloth = i => drapeCloth(k.c, 'top' + i); // 1枚ずつ別の素材にして、まとめられて陰の色が消えるのを防ぐ
  for (const s of [-1, 1]) jabot(k, s, W / 2 - 0.012, 0.2, y + 0.004, tall ? 0.74 : 0.56, 0.3, 0.166, cloth(s), gold);
  for (let i = 0; i < N; i++) swag(k, r4((i - (N - 1) / 2) * step), r4(hw), y, dp * (N === 3 && i === 1 ? 1.06 : 1), 0.15 + (N === 3 && i === 1 ? 0.016 : i * 0.008), cloth(i + 2), gold, tall ? 13 : 15);
  k.box(W - 0.08, 0.034, 0.03, 0, y - 0.012, 0.142, k.c, 0.012); himo(k, [[-W / 2 + 0.05, y + 0.02, 0.158], [0, y + 0.02, 0.166], [W / 2 - 0.05, y + 0.02, 0.158]], 0.0058, gold);
  for (let i = 0; i <= N; i++) { const x = i === 0 ? -W / 2 + 0.085 : i === N ? W / 2 - 0.085 : ((i - 0.5) - (N - 1) / 2) * step; rose(k, x, y - 0.012, 0.185, 0.041, k.c); if (i && i < N) for (const d of [-1, 1]) leafDab(k, x + d * 0.05, y - 0.012, 0.183, d > 0 ? -0.3 : 3.44, 0.03, gold, 0.4); }
}

// ---------- 猫足のソファ ----------
function catSofa(k) {
  const one = k.pose === 'hitori', W = one ? 0.86 : 1.54, D = 0.8, b = bombe({ w: W - 0.05, d: 0.74, y0: 0.18, y1: 0.31, bul: 0.012, wave: 0.02 }), wood = k.c2, X = W / 2 - 0.05;
  bombeBody(k, b, wood, 0.045); for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(k, 0.18, x * (b.X(0) - 0.03), z > 0 ? b.Z(b.X(0), 0) - 0.03 : -0.31, wood, 1.6); if (!one) for (const z of [0.3, -0.32]) catLeg(k, 0.16, 0, z, wood, 1.4, 0.001, Math.sign(z));
  crest(k, 0, b.y0 - 0.008, b.Z(0, 0) + 0.006, 0.05, k.c3); himo(k, pts3(40, t => { const x = (t * 2 - 1) * (b.X(1) - 0.01); return [x, 0.303, b.Z(x, 1) + 0.003]; }), 0.0045, k.c3, false, 120);
  // 背もたれ。上のふちは、まん中が高く、肩で一度さがる
  const B = W - 0.06, y0 = 0.27, topAt = t => { const a = Math.abs(t); return 0.4 + 0.075 * ease((1 - a) / 0.2) + (one ? 0.17 : 0.15) * ease((0.86 - a) / 0.86); }, g = k.sub(0, y0, -0.285, -0.13);
  g.add(cutPlate('nekose' + W, () => { const s = new THREE.Shape(); s.moveTo(-B / 2, 0); for (let i = 0; i <= 80; i++) { const t = i / 40 - 1; s.lineTo(t * B / 2, topAt(t)); } s.lineTo(B / 2, 0); s.closePath(); return s; }, () => [], 0.05, 0.01), paint(wood), 0, 0, -0.025); himo(g, pts3(44, t => { const q = t * 2 - 1; return [q * (B / 2 - 0.016), topAt(q) - 0.014, 0.03]; }), 0.0145, wood, false, 200);
  const pw = B - 0.11, e = 0.155, high = x => topAt(x / (B / 2)) - 0.055, tuft = (x, y) => Math.pow(Math.abs(Math.sin(Math.PI * (x / e + y / e)) * Math.sin(Math.PI * (x / e - y / e))), 0.36), low = 0.1, bulge = (x, y, q) => q * (0.03 + 0.036 * tuft(x, y));
  for (const s of [1, -1]) g.add(sheet(['nekopad', W, s].join('/'), (u, v) => { const x = (u - 0.5) * pw, H = high(x) - low, y = low + H * v, q = Math.pow(Math.min(1, Math.min(u, 1 - u) * pw / 0.06, (1 - v) * H / 0.06), 0.5); return s > 0 ? [x, y, 0.02 + bulge(x, y, q)] : [-x, y, -0.02 - q * 0.02]; }, Math.round(pw / 0.0125), 40, 0.6, pw), bothSides(k.c), 0, 0, 0);
  for (let m = -14; m < 15; m++) for (let n = -14; n < 15; n++) { const x = e * (m + n) / 2, y = e * (m - n) / 2; if (Math.abs(x) < pw / 2 - 0.05 && y > low + 0.12 && y < high(x) - 0.045) dab(g, 0.0095, x, y, 0.053, k.c, 1, 1, 0.6); }
  himo(g, pts3(44, t => { const x = (t - 0.5) * pw; return [x, high(x) + 0.004, 0.03]; }), 0.0042, k.c3, false, 180); crest(g, 0, topAt(0) - 0.012, 0.034, one ? 0.09 : 0.11, k.c3); for (const s of [-1, 1]) rose(g, s * (B / 2 - 0.03), topAt(0.96) - 0.012, 0.03, 0.024, k.c3);
  // ひじかけ。布のわきと、先がくるりと巻いた木
  for (const s of [-1, 1]) {
    k.puff(0.085, 0.27, 0.56, s * (X - 0.035), 0.29, -0.035, k.c, { r: 0.036, nx: 1, nz: 4, dep: 0.006, soft: 0.004 });
    himo(k, [[s * (X - 0.01), 0.63, -0.33], [s * X, 0.625, -0.2], [s * (X + 0.012), 0.6, 0], [s * (X + 0.018), 0.59, 0.15], [s * (X + 0.018), 0.585, 0.24], [s * (X + 0.018), 0.55, 0.285], [s * (X + 0.018), 0.512, 0.27], [s * (X + 0.018), 0.508, 0.235], [s * (X + 0.018), 0.532, 0.222]], 0.0215, wood, false, 70);
    himo(k, [[s * (X + 0.016), 0.55, 0.235], [s * (X + 0.014), 0.47, 0.205], [s * (X + 0.004), 0.38, 0.225], [s * (X - 0.004), 0.3, 0.29]], 0.0185, wood, false, 36); const p = dab(k, 0.034, s * (X + 0.01), 0.618, -0.03, k.c, 1.1, 0.75, 4.6); p.rotation.x = 0.09; dab(k, 0.012, s * (X + 0.04), 0.545, 0.25, k.c3, 0.7, 1, 1); leafDab(k, s * (X + 0.02), 0.44, 0.228, 1.5708, 0.034, k.c3, 0.3);
  }
  const n = one ? 1 : 2, sw = (W - 0.24) / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * sw; k.puff(sw - 0.006, 0.15, 0.58, x, 0.3, 0.055, k.c, { r: 0.055, dep: 0, soft: 0.01 }); for (const y of [0.322, 0.428]) himo(k, pts3(56, t => { const [a, c] = ovalAt(sw / 2 - 0.004, 0.289, 9, t * TAU); return [x + a, y, 0.055 + c]; }).slice(0, 56), 0.0042, shade(k.c, -0.1), true, 168); }
}

// ---------- 猫足の丸テーブル ----------
// ふちが花びらのように波打つ天板と、内へ曲がる4本の足。足のあいだは、曲がった木でつなぐ
function catTable(k) {
  const low = k.pose === 'hikui', H = low ? 0.45 : 0.71, R = low ? 0.37 : 0.4, wave = a => 1 + 0.011 * Math.cos(a * 16), top = H - 0.032, at = (r, a, y) => [Math.sin(a) * r * wave(a), y, Math.cos(a) * r * wave(a)];
  const edge = new THREE.CatmullRomCurve3([[R - 0.06, top - 0.002], [R - 0.022, top], [R - 0.012, top + 0.006], [R - 0.014, top + 0.011], [R - 0.002, top + 0.017], [R, top + 0.026], [R - 0.006, H + 0.003], [R - 0.014, H + 0.005], [R - 0.022, H + 0.002], [R - 0.024, H - 0.004]].map(p => V3(...p, 0)));
  k.add(cached(geoCache, 'nekoedge' + H, () => smooth(sheet('nekoedge' + H, (u, v) => { const p = edge.getPoint(u); return at(p.x, v * TAU, p.y); }, 30, 320, 0.12, 2.5).clone())), bothSides(k.c), 0, 0, 0);
  k.add(cutPlate('nekotop' + H, () => { const s = new THREE.Shape(); for (let i = 0; i <= 256; i++) { const [x, , z] = at(R - 0.021, i / 256 * TAU, 0); i ? s.lineTo(x, z) : s.moveTo(x, z); } return s; }, () => [], 0.02), paint(k.c3), 0, H, 0).rotation.x = Math.PI / 2;
  himo(k, pts3(160, t => at(R - 0.024, t * TAU, H + 0.0012)).slice(0, 160), 0.0022, k.c2, true, 400);
  // 幕板と足
  const A = R - 0.075, q = A * 0.7071 - 0.026, h = top - 0.045; seatRail(k, A, A, 2, top - 0.07, top + 0.002, k.c); for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(k, h, x * q, z * q, k.c, low ? 1.2 : 1.4);
  for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, i * TAU / 4); crest(g, 0, top - 0.06, A + 0.007, 0.042, k.c2); }
  const y = h * 0.3, e = q * 1.4142 + 0.006; for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, (i + 0.5) * TAU / 4); himo(g, [[0, y, e], [0, y + 0.03, e * 0.78], [0, y + 0.022, e * 0.5], [0, y - 0.004, e * 0.26], [0, y + 0.012, 0]], 0.0105, k.c, false, 40); }
  k.lathe([[0.001, y - 0.03], [0.012, y - 0.024], [0.03, y - 0.004], [0.034, y + 0.012], [0.026, y + 0.026], [0.012, y + 0.034], [0.018, y + 0.048], [0.022, y + 0.062], [0.014, y + 0.08], [0.005, y + 0.092], [0.001, y + 0.098]], k.c, 0, 0, 0); himo(k, pts3(24, t => [Math.sin(t * TAU) * 0.0335, y + 0.013, Math.cos(t * TAU) * 0.0335]).slice(0, 24), 0.003, k.c2, true, 72);
}

// ---------- アフタヌーンティーセット ----------
// ふちが花びらのように波打つお皿
function frillPlate(k, r, x, y, z, col, gold, wave = 10) {
  const g = k.sub(x, y, z), rim = a => r * (1 + 0.035 * Math.cos(a * wave)), at = (q, a) => [Math.sin(a) * rim(a) * q, 0.003 + r * 0.13 * Math.pow(q, 3.2), Math.cos(a) * rim(a) * q];
  g.add(sheet(['frplate', r, wave].join('/'), (u, v) => at(u, v * TAU), 12, 90, 0.4, 0.4), bothSides(col), 0, 0, 0); himo(g, pts3(80, t => at(1, t * TAU)).slice(0, 80), 0.0014, gold, true, 160); g.cyl(r * 0.5, r * 0.46, 0.004, 0, 0, 0, col); return g;
}
const TEA = M('gloss', '#a8622e'), CREAM2 = M('matte', '#fbf3e2'), BERRY = M('gloss', '#c4333a');
function teaCup(k, x, z, turn) {
  const g = frillPlate(k, 0.062, x, 0, z, k.c, k.c3, 8), c = g.sub(0, 0.006, 0, 0, turn); smallLathe(c, [[0.001, 0], [0.016, 0], [0.017, 0.006], [0.028, 0.016], [0.035, 0.032], [0.0385, 0.046], [0.0368, 0.046], [0.032, 0.03], [0.022, 0.014], [0.001, 0.01]], bothSides(k.c), 0, 0, 0); himo(c, pts3(28, t => [Math.sin(t * TAU) * 0.0378, 0.046, Math.cos(t * TAU) * 0.0378]).slice(0, 28), 0.0011, k.c3, true, 84);
  c.cyl(0.0335, 0.0335, 0.001, 0, 0.0365, 0, TEA).castShadow = false; himo(c, [[0.034, 0.039, 0], [0.05, 0.044, 0], [0.057, 0.032, 0], [0.046, 0.02, 0], [0.03, 0.019, 0]], 0.0028, k.c3, false, 28); rose(c.sub(0, 0.028, 0.0325, -0.3), 0, 0, 0, 0.0075, k.c2);
  const p = g.sub(0, 0.0095, 0, 0, turn + 1.1); dab(p, 0.0085, 0.022, 0, 0.044, k.c3, 1.4, 0.3, 1); p.rod([0.014, 0.0005, 0.044], [-0.036, 0.004, 0.042], 0.0013, k.c3);
}
function teaPot(k, x, z, turn) {
  const g = k.sub(x, 0, z, 0, turn); g.lathe([[0.001, 0], [0.034, 0], [0.036, 0.007], [0.03, 0.013], [0.052, 0.03], [0.066, 0.055], [0.066, 0.078], [0.052, 0.102], [0.035, 0.112], [0.033, 0.115]], k.c, 0, 0, 0); g.lathe([[0.037, 0.113], [0.035, 0.119], [0.022, 0.13], [0.008, 0.135], [0.006, 0.139]], k.c, 0, 0, 0); rose(g.sub(0, 0.146, 0, -1.5708), 0, 0, -0.003, 0.014, k.c2);
  for (const [r, y] of [[0.0365, 0.114], [0.0355, 0.006]]) himo(g, pts3(32, t => [Math.sin(t * TAU) * r, y, Math.cos(t * TAU) * r]).slice(0, 32), 0.0016, k.c3, true, 96); himo(g, [[0.055, 0.045, 0], [0.083, 0.052, 0], [0.093, 0.078, 0], [0.104, 0.103, 0], [0.12, 0.111, 0]], 0.0095, k.c, false, 40); himo(g, pts3(14, t => [0.12 + Math.sin(t * TAU) * 0.005, 0.1125 + Math.cos(t * TAU) * 0.0088, Math.sin(t * TAU * 1) * 0.0001 + Math.cos(t * TAU) * 0.001]).slice(0, 14), 0.0016, k.c3, true, 40);
  himo(g, [[-0.048, 0.1, 0], [-0.075, 0.114, 0], [-0.1, 0.1, 0], [-0.1, 0.072, 0], [-0.078, 0.05, 0], [-0.06, 0.05, 0]], 0.0052, k.c3, false, 40); for (const s of [0, Math.PI]) { const q = g.sub(0, 0.066, 0, 0, s), f = q.sub(0, 0, 0.0655, 0.02); rose(f, 0, 0, 0, 0.0155, k.c2); rose(f, 0.026, -0.008, -0.005, 0.0095, k.c2); for (const [a, l] of [[2.9, 0.014], [0.7, 0.012], [-2.5, 0.011]]) leafDab(f, Math.cos(a) * 0.024, Math.sin(a) * 0.017, -0.001, a, l, M('matte', '#8fa07a'), 0.45); }
}
function cakeStand(k, x, z) {
  const g = k.sub(x, 0, z, 0, 0.3), tier = [[0.128, 0.022], [0.103, 0.146], [0.077, 0.258]], put = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; himo(g, [[Math.sin(a) * 0.02, 0.018, Math.cos(a) * 0.02], [Math.sin(a) * 0.055, 0.014, Math.cos(a) * 0.055], [Math.sin(a) * 0.078, 0.004, Math.cos(a) * 0.078]], 0.0045, k.c3, false, 20); }
  g.cyl(0.0042, 0.0042, 0.345, 0, 0.012, 0, k.c3); for (const [r, y] of tier) { frillPlate(g, r, 0, y, 0, k.c, k.c3, 12); dab(g, 0.0095, 0, y + 0.012, 0, k.c3, 1, 1, 1); dab(g, 0.0075, 0, y + 0.055, 0, k.c3, 1, 1.4, 1); }
  himo(g, pts3(24, t => [Math.sin(t * TAU) * 0.021, 0.378 - Math.cos(t * TAU) * 0.021, 0]).slice(0, 24), 0.0032, k.c3, true, 60); ribbon(g, 0, 0.352, 0.006, 0.026, k.c2);
  // 下:サンドイッチ 中:スコーンとジャム 上:マカロンといちごのケーキ
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7, [u, w] = put(a, 0.077), q = g.sub(u, tier[0][1] + 0.0065, w, 0, a); for (const [y, h, c] of [[0, 0.0085, CREAM2], [0.0085, 0.0035, i % 2 ? M('matte', '#9bb06e') : M('matte', '#e6b26a')], [0.012, 0.0035, i % 2 ? M('matte', '#f6e7c4') : M('matte', '#d98b7c')], [0.0155, 0.0085, CREAM2]]) q.box(0.027, h, 0.062, 0, y, 0, c, 0.002); }
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3, [u, w] = put(a, 0.061), y = tier[1][1] + 0.006; if (i === 2) { smallLathe(g, [[0.001, 0], [0.014, 0], [0.018, 0.008], [0.019, 0.02], [0.017, 0.02], [0.016, 0.012], [0.001, 0.01]], bothSides(k.c), u, y, w); g.cyl(0.016, 0.016, 0.002, u, y + 0.0145, w, BERRY); continue; } g.cyl(0.021, 0.0195, 0.013, u, y, w, M('matte', '#e2b678')); g.cyl(0.0205, 0.0215, 0.003, u, y + 0.013, w, CREAM2); g.cyl(0.0195, 0.021, 0.011, u, y + 0.016, w, M('matte', '#d79d58')); dab(g, 0.019, u, y + 0.027, w, M('matte', '#c98743'), 1, 0.22, 1); }
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6, [u, w] = put(a, 0.044), y = tier[2][1] + 0.006; if (i % 2) { const c = [null, M('matte', '#e7a9ae'), null, M('matte', '#b9cba2'), null, M('matte', '#e9cf9a')][i]; dab(g, 0.0155, u, y + 0.006, w, c, 1, 0.45, 1); g.cyl(0.0145, 0.0145, 0.004, u, y + 0.0085, w, CREAM2); dab(g, 0.0155, u, y + 0.015, w, c, 1, 0.5, 1); } else { g.cyl(0.0155, 0.0155, 0.011, u, y, w, M('matte', '#f0d59c')); g.cyl(0.0157, 0.0157, 0.006, u, y + 0.011, w, CREAM2); const b = dab(g, 0.0088, u, y + 0.024, w, BERRY, 1, 1.2, 1); dab(g, 0.0045, u, y + 0.034, w, M('matte', '#7f9a5e'), 1.3, 0.4, 1.3); } }
}
function teaSet(k) {
  if (k.pose === 'stand') return cakeStand(k, 0, 0); if (k.pose === 'pot') { teaPot(k, -0.075, -0.035, -0.35); teaCup(k, 0.1, 0.035, 0.5); return; }
  cakeStand(k, -0.135, -0.035); teaPot(k, 0.15, -0.075, 0.25); teaCup(k, 0.045, 0.105, 0.4); teaCup(k, 0.205, 0.085, -0.2);
}

// ---------- メイク道具 ----------
const SKIN = M('matte', '#e2b594'), PAN = ['#e8c4b2', '#c98f86', '#9c6257', '#d9a86f'].map(c => M('matte', c));
function lipstick(k, x, z, col, open, turn = 0) { const g = k.sub(x, 0, z, 0, turn); g.box(0.0185, 0.03, 0.0185, 0, 0, 0, k.c, 0.003); g.box(0.0192, 0.003, 0.0192, 0, 0.028, 0, k.c2, 0.001); if (!open) { g.box(0.0185, 0.034, 0.0185, 0, 0.031, 0, k.c, 0.003); return; } g.cyl(0.0068, 0.0068, 0.014, 0, 0.031, 0, k.c2); g.cyl(0.0056, 0.0056, 0.014, 0, 0.045, 0, col); const t = dab(g, 0.0056, 0, 0.059, 0, col, 1, 1.5, 1); t.rotation.z = 0.35; const c = g.sub(0.034, 0.0093, 0.004, 0, 0.5); c.g.rotation.z = 1.5708; c.box(0.0185, 0.034, 0.0185, 0, -0.017, 0, k.c, 0.003); }
function brushCup(k, x, z, s = 1) { // ブラシ立て
  const g = k.sub(x, 0, z); g.g.scale.setScalar(s); smallLathe(g, [[0.001, 0], [0.026, 0], [0.029, 0.004], [0.0255, 0.012], [0.029, 0.04], [0.032, 0.074], [0.0305, 0.075], [0.027, 0.04], [0.001, 0.012]], bothSides(k.c), 0, 0, 0); for (const y of [0.0745, 0.011]) himo(g, pts3(28, t => [Math.sin(t * TAU) * (y > 0.05 ? 0.0318 : 0.0262), y, Math.cos(t * TAU) * (y > 0.05 ? 0.0318 : 0.0262)]).slice(0, 28), 0.0014, k.c2, true, 84); rose(g.sub(0, 0.045, 0.0295, -0.08), 0, 0, 0, 0.011, k.c3);
  for (const [a, tilt, l, r, w] of [[0.2, 0.2, 0.125, 0.0135, 1.5], [1.7, 0.24, 0.14, 0.0095, 1.5], [3.1, 0.2, 0.15, 0.0075, 1.6], [4.3, 0.26, 0.13, 0.0115, 1.35], [5.4, 0.17, 0.155, 0.0055, 1.9]]) { const b = g.sub(Math.sin(a) * 0.008, 0.014, Math.cos(a) * 0.008, 0, a), q = b.sub(0, 0, 0, tilt); q.cyl(0.0032, 0.0024, l - 0.03, 0, 0, 0, k.c3); q.cyl(r * 0.62, 0.0036, 0.022, 0, l - 0.032, 0, k.c2); dab(q, r, 0, l - 0.008 + r * 0.7, 0, M('boucle', '#6d4a3c'), 0.85, w, 0.62); dab(q, r * 0.86, 0, l + r * 1.15, 0, M('boucle', '#e3b9a8'), 0.82, w * 0.8, 0.6); }
}
function compact(k, x, z, turn) { const g = k.sub(x, 0, z, 0, turn), R = 0.032; g.cyl(R, R, 0.009, 0, 0, 0, k.c); g.cyl(R * 0.86, R * 0.86, 0.001, 0, 0.0085, 0, k.c2); g.cyl(R * 0.8, R * 0.8, 0.0012, 0, 0.009, 0, SKIN); const l = g.sub(0, 0.011, -R + 0.001, -0.3), c = l.cyl(R, R, 0.006, 0, 0, 0, k.c); c.rotation.x = 1.5708; c.position.set(0, R, -0.004); const m = l.cyl(R * 0.84, R * 0.84, 0.0008, 0, 0, 0, k.c2); m.material = glassPaint(); m.rotation.x = 1.5708; m.position.set(0, R, -0.0006); const p = g.sub(0.012, 0.012, 0.012, 0.1); dab(p, 0.0185, 0, 0, 0, k.c3, 1, 0.28, 1); dab(p, 0.004, 0, 0.0065, 0, k.c2, 2.2, 0.5, 0.8); }
function palette(k, x, z, turn) { const g = k.sub(x, 0, z, 0, turn); g.box(0.082, 0.008, 0.046, 0, 0, 0, k.c, 0.003); PAN.forEach((c, i) => { g.box(0.0165, 0.001, 0.027, -0.0285 + i * 0.019, 0.0078, -0.005, k.c2, 0.0004); g.box(0.0145, 0.0012, 0.025, -0.0285 + i * 0.019, 0.0082, -0.005, c, 0.0004); }); g.rod([-0.03, 0.0095, 0.0155], [0.02, 0.0095, 0.0155], 0.0013, k.c2); dab(g, 0.0028, 0.026, 0.0095, 0.0155, M('boucle', '#6d4a3c'), 2.2, 0.8, 1); const l = g.sub(0, 0.008, -0.023, -0.38); l.box(0.082, 0.046, 0.005, 0, 0, -0.0025, k.c, 0.002); const m = l.box(0.072, 0.036, 0.0008, 0, 0.005, 0.0004, k.c2, 0.0002); m.material = glassPaint(); }
function polish(k, x, z, col) { smallLathe(k, [[0.001, 0], [0.0115, 0], [0.013, 0.005], [0.0125, 0.018], [0.006, 0.025], [0.006, 0.027]], paint(col), x, 0, z); k.cyl(0.0042, 0.0058, 0.026, x, 0.027, z, k.c2); }
function makeup(k) {
  const p = k.pose; if (p === 'brush') return brushCup(k, 0, 0, 1.12); if (p === 'compact') { compact(k, -0.036, -0.004, 0.25); lipstick(k, 0.033, -0.012, BERRY, true, -0.2); return; }
  // 鏡のトレー
  const A = 0.168, B = 0.09, at = (t, o = 0) => ovalAt(A, B, 3, t * TAU, o); k.add(cached(geoCache, 'mktray', () => { const s = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const [x, y] = at(i / 90); i ? s.lineTo(x, y) : s.moveTo(x, y); } return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false }); }), paint(k.c2), 0, 0.012, 0).rotation.x = Math.PI / 2;
  const m = k.add(cached(geoCache, 'mkglass', () => { const s = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const [x, y] = at(i / 90, -0.004); i ? s.lineTo(x, y) : s.moveTo(x, y); } return new THREE.ShapeGeometry(s); }), glassPaint(), 0, 0.0124, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false;
  himo(k, pts3(72, t => { const [x, z] = at(t); return [x, 0.0215, z]; }).slice(0, 72), 0.0026, k.c2, true, 216); for (let i = 0; i < 40; i++) { const [x, z] = at((i + 0.5) / 40); dab(k, 0.0034, x, 0.016, z, k.c2, 0.8, 1.5, 0.8); } for (const x of [-1, 1]) for (const z of [-1, 1]) dab(k, 0.0062, x * 0.12, 0.0045, z * 0.06, k.c2, 1, 0.8, 1); for (const s of [-1, 1]) himo(k, [[s * (A - 0.001), 0.021, -0.026], [s * (A + 0.014), 0.031, -0.016], [s * (A + 0.017), 0.033, 0], [s * (A + 0.014), 0.031, 0.016], [s * (A - 0.001), 0.021, 0.026]], 0.0032, k.c2, false, 30);
  const g = k.sub(0, 0.0125, 0); brushCup(g, -0.105, -0.026); palette(g, 0.012, -0.034, 0.08); compact(g, 0.108, -0.014, -0.35); lipstick(g, -0.052, 0.042, BERRY, true, 0.1); lipstick(g, 0.036, 0.034, BERRY, false, 0.5); polish(g, 0.066, 0.05, M('gloss', '#d98f97')); polish(g, 0.0, 0.012, M('gloss', '#a8414b'));
}

// ---------- フリルのスタンドライト ----------
// 中から明かりがすける布。ひだの陰は残す
const shadePleat = (g, f) => { const c = [], uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const t = 0.9 + 0.1 * f(uv.getY(i)); c.push(t, t * 0.985, t * 0.96); } g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); return g; };
const litCloth = (k, col, pow) => k.lit ? cached(matCache, ['litcloth', bothSides(col).uuid, k.tint, pow].join(), () => { if (!REAL) return new THREE.MeshBasicMaterial({ color: new THREE.Color(hexOf(col)).lerp(new THREE.Color(k.tint ? hotOf(k.tint) : '#ffd9a0'), 0.42), vertexColors: true, side: THREE.DoubleSide }); const q = bothSides(col), m = q.clone(); m.onBeforeCompile = q.onBeforeCompile; m.customProgramCacheKey = q.customProgramCacheKey; m.emissive = new THREE.Color(k.tint ? hotOf(k.tint) : '#ffc78c'); m.emissiveIntensity = pow; m.userData = { ...q.userData }; realMats.push(m); return m; }) : bothSides(col);
function frillLamp(k, floor) {
  const S = floor ? 1 : 0.62, y0 = floor ? 1.17 : 0.27, R = 0.215 * S, r = 0.095 * S, H = 0.27 * S, wood = k.c2, gold = k.c3;
  if (floor) { for (let i = 0; i < 3; i++) { const g = k.sub(0, 0, 0, 0, i * TAU / 3 + 0.52); himo(g, [[0, 0.235, 0.012], [0, 0.2, 0.05], [0, 0.125, 0.095], [0, 0.06, 0.115], [0, 0.024, 0.15], [0, 0.017, 0.178]], 0.0135, wood, false, 40); dab(g, 0.021, 0, 0.0135, 0.182, wood, 1, 0.65, 1.15); leafDab(g.sub(0, 0.135, 0.098, 0.5), 0, 0, 0.008, 1.5708, 0.036, gold, 0.34); }
    k.lathe([[0.001, 0.15], [0.016, 0.155], [0.026, 0.18], [0.022, 0.215], [0.014, 0.24], [0.026, 0.262], [0.014, 0.284], [0.0105, 0.34], [0.013, 0.5], [0.0195, 0.6], [0.027, 0.655], [0.0195, 0.7], [0.012, 0.722], [0.024, 0.738], [0.012, 0.756], [0.0095, 0.9], [0.0085, 1.12], [0.016, 1.135], [0.009, 1.15], [0.006, 1.2]], wood, 0, 0, 0); for (const [y, q] of [[0.262, 0.0265], [0.738, 0.0245], [1.135, 0.0165]]) himo(k, pts3(24, t => [Math.sin(t * TAU) * q, y, Math.cos(t * TAU) * q]).slice(0, 24), 0.0032, gold, true, 72); for (let i = 0; i < 6; i++) { const g = k.sub(0, 0.6, 0, 0, i * TAU / 6); leafDab(g, 0, 0, 0.0195, 1.5708, 0.05, gold, 0.2); } }
  else { k.lathe([[0.001, 0], [0.068, 0], [0.071, 0.007], [0.06, 0.014], [0.03, 0.022], [0.016, 0.034], [0.026, 0.052], [0.037, 0.082], [0.035, 0.112], [0.018, 0.142], [0.011, 0.156], [0.017, 0.166], [0.009, 0.178], [0.0065, 0.21], [0.005, 0.28]], wood, 0, 0, 0); for (const [y, q] of [[0.007, 0.071], [0.034, 0.0165], [0.166, 0.0172]]) himo(k, pts3(32, t => [Math.sin(t * TAU) * q, y, Math.cos(t * TAU) * q]).slice(0, 32), 0.0024, gold, true, 96); for (const s of [0, Math.PI]) { const q = k.sub(0, 0.086, 0, 0, s); rose(q, 0, 0, 0.034, 0.015, ROSE); for (const d of [-1, 1]) leafDab(q, d * 0.021, -0.006, 0.031, d > 0 ? -0.4 : 3.54, 0.013, M('matte', '#8fa07a'), 0.45); } }
  // かさ。釣り鐘の形に細かいひだ、すそにフリルと真珠
  const N = floor ? 46 : 34, bell = v => between(R, r, Math.pow(v, 0.62)), cloth = shade(k.c, 0.06), sh = k.add(cached(geoCache, 'bellc' + S, () => shadePleat(sheet(['bell', S].join('/'), (u, v) => { const a = u * TAU, q = bell(v) + 0.0032 * S * Math.sin(a * N); return [Math.sin(a) * q, y0 + H * v, Math.cos(a) * q]; }, N * 6, 14, 1.4 * S, H).clone(), u => Math.sin(u / (1.4 * S) * TAU * N))), litCloth(k, k.c, 0.62), 0, 0, 0); if (k.lit) sh.castShadow = sh.receiveShadow = false; k.glow(k.cyl(R - 0.012, R - 0.012, 0.002, 0, y0 + 0.012, 0, cloth), '#ffe6bd', 1.5).castShadow = false;
  k.add(cached(geoCache, 'lampfrill' + S, () => shadePleat(smooth(sheet('lampfrill' + S, (u, v) => { const a = u * TAU, d = 1 - v, w = Math.sin(a * (floor ? 28 : 22)), q = R + 0.003 + d * 0.018 * S + 0.0085 * S * w * d; return [Math.sin(a) * q, y0 + 0.014 * S - d * (0.056 * S + 0.006 * S * w), Math.cos(a) * q]; }, floor ? 224 : 176, 6, 1.4 * S, 0.07).clone()), u => Math.sin(u / (1.4 * S) * TAU * (floor ? 28 : 22)))), litCloth(k, k.c, 0.34), 0, 0, 0).castShadow = !k.lit;
  const loop = (q, y, w, c) => himo(k, pts3(48, t => [Math.sin(t * TAU) * q, y, Math.cos(t * TAU) * q]).slice(0, 48), w, c, true, 144); loop(R + 0.006, y0 + 0.013 * S, 0.0042 * S, gold); loop(r + 0.003, y0 + H, 0.0045 * S, gold); for (let i = 0; i < 18; i++) { const a = i * TAU / 18, q = R + 0.02 * S; dab(k, 0.0055 * S, Math.sin(a) * q, y0 - 0.058 * S, Math.cos(a) * q, M('gloss', '#f3ede2'), 1, 1.5, 1); }
  ribbon(k, 0, y0 + 0.022 * S, R + 0.017 * S, 0.05 * S, ROSE); k.lathe([[0.001, y0 + H - 0.004], [0.004, y0 + H], [0.0035, y0 + H + 0.012], [0.009, y0 + H + 0.022], [0.0045, y0 + H + 0.034], [0.001, y0 + H + 0.039]], gold, 0, 0, 0); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; k.rod([0, y0 + H, 0], [Math.sin(a) * r, y0 + H, Math.cos(a) * r], 0.002, gold); }
}

{
  const rose3 = ['レース', M('matte', '#fbf7f0'), FABRIC], VEL = '#c08f8c';
  joinCatalog({
    hwin: { group: 'wall', name: 'ドレープカーテンの窓', wall: true, onFloor: true, slide: 1, sheer: true, hole: 0.25, w: 1.8, h: 2.3, d: 0.22, y: 1.15, m: 'velvet', rc: VEL, two: ['カーテン', '窓わく', PEARL, WOOD], three: rose3, forms: { naga: ['床まで'], koshi: ['腰の高さ'] }, build: drapeWindow },
    hsofa: { group: 'rest', name: '猫足のソファ', w: 1.6, d: 0.82, h: 0.98, top: 0.45, deck: [1.28, 0.5, 0, 0.09, 0.45], m: 'velvet', rc: VEL, two: ['布', '木', PEARL, WOOD], three: ['飾り', BRASS, FABRIC], forms: { futari: ['2人がけ'], hitori: ['ひとりがけ'] }, build: catSofa },
    hround: { group: 'desk', name: '猫足の丸テーブル', w: 0.82, d: 0.82, h: 0.71, top: 0.71, deck: [0.62, 0.62, 0, 0, 0.71], around: true, board: true, m: 'matte', rc: '#eee7da', two: ['本体', '金具', BRASS, FABRIC], three: ['天板', M('marble', '#f1efeb'), FABRIC], forms: { taka: ['いすの高さ'], hikui: ['ソファの高さ'] }, build: catTable },
    htea: { group: 'small', name: 'アフタヌーンティーセット', small: true, w: 0.56, d: 0.34, h: 0.41, hit: true, m: 'gloss', rc: '#f6f0e6', two: ['うつわ', '花もよう', BLUSH, FABRIC], three: ['金のふち', BRASS, FABRIC], forms: { set: ['ぜんぶ'], stand: ['ケーキスタンド'], pot: ['ポットとカップ'] }, build: teaSet },
    hmake: { group: 'small', name: 'メイク道具', small: true, w: 0.38, d: 0.19, h: 0.2, hit: true, m: 'gloss', rc: '#f1dcd6', two: ['本体', '金具', BRASS, FABRIC], three: ['花とブラシの柄', M('gloss', '#c98d8b'), FABRIC], forms: { tray: ['トレーに一式'], brush: ['ブラシ立て'], compact: ['コンパクトと口紅'] }, build: makeup },
    hstand: { group: 'light', name: 'フリルのスタンドライト', w: 0.46, d: 0.46, h: 1.48, hit: true, light: [1.27, 3.6], bulb: 0.12, m: 'fabric', rc: '#f0dcd2', two: ['かさ', '本体', PEARL, WOOD], three: ['金具', BRASS, FABRIC], build: k => frillLamp(k, true) },
    htlamp: { group: 'light', name: 'フリルの卓上ライト', small: true, w: 0.27, d: 0.21, h: 0.48, hit: true, light: [0.33, 1.7], bulb: 0.07, m: 'fabric', rc: '#f0dcd2', two: ['かさ', '本体', PEARL, WOOD], three: ['金具', BRASS, FABRIC], build: k => frillLamp(k, false) },
  }, 'romance');
  const F = (t, o) => ({ ...CATALOG[t], ...o });
  FORMS.hwin = { naga: CATALOG.hwin, koshi: F('hwin', { onFloor: false, hole: 0.2, w: 1.5, h: 1.6, y: 1.6 }) }; FORMS.hsofa = { futari: CATALOG.hsofa, hitori: F('hsofa', { w: 0.92, deck: [0.6, 0.5, 0, 0.09, 0.45] }) };
  FORMS.hround = { taka: CATALOG.hround, hikui: F('hround', { w: 0.76, d: 0.76, h: 0.45, top: 0.45, deck: [0.58, 0.58, 0, 0, 0.45], shut: true }) }; // shut: 低いので、いすは下に入らない
  FORMS.htea = { set: CATALOG.htea, stand: F('htea', { w: 0.27, d: 0.27 }), pot: F('htea', { w: 0.38, d: 0.2, h: 0.16 }) }; FORMS.hmake = { tray: CATALOG.hmake, brush: F('hmake', { w: 0.13, d: 0.13, h: 0.22 }), compact: F('hmake', { w: 0.17, d: 0.09, h: 0.08 }) };
}
