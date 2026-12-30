// クローゼットのドア。折れ戸(kclo)と、中がちらっと見えるウォークインクローゼットのドア(kwic)
// 部屋の壁に付けたときは、壁の向こうに中身を作る(deep)。仕切り壁に付けたときは中身を作らず、向こうの部屋がそのまま見える
// 向こうがわの中身は、壁より上や横からのぞいても見えないように、部屋の箱を通らない光を描かない(OKU)
const OKU = new THREE.Vector2(99, 99); // 部屋の広さの半分。game.js が入れる
const okuPaint = (mat, glow) => mat.isMeshBasicMaterial ? mat : cached(matCache, ['oku', glow, mat.uuid].join(), () => {
  const m = mat.clone(), was = mat.onBeforeCompile, key = mat.customProgramCacheKey(); m.userData = { ...mat.userData, oku: true }; m.shadowSide = THREE.DoubleSide;
  m.onBeforeCompile = sh => {
    was.call(mat, sh); const still = !sh.uniforms.diffuse, half = still ? `vec2(${OKU.x.toFixed(4)}, ${OKU.y.toFixed(4)})` : 'okuHalf'; if (!still) sh.uniforms.okuHalf = { value: OKU }; // still: HTMLに書き出すとき(export.js)。広さを数字で書きこむ
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', (still ? '' : 'uniform vec2 okuHalf;\n') + 'void main() {\nvec3 okuP = cameraPosition - transpose(mat3(viewMatrix)) * vViewPosition;\n{ vec2 h = ' + half + '; vec3 d = cameraPosition - okuP; vec2 o = abs(okuP.xz) - h, t = vec2(0.); if (o.x > 0.) t.x = o.x / max(1e-5, -sign(okuP.x) * d.x); if (o.y > 0.) t.y = o.y / max(1e-5, -sign(okuP.z) * d.z); vec3 q = okuP + d * max(t.x, t.y); if (max(o.x, o.y) > 0. && (q.y > 2.5 || abs(q.x) > h.x + .13 || abs(q.z) > h.y + .13)) discard; }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1., .84, .64) * ${glow.toFixed(3)} * (.7 + .3 * dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz)) * mix(.55, 1., clamp(okuP.y / 2.2, 0., 1.));`);
  };
  m.customProgramCacheKey = () => key + 'oku' + glow; if (REAL) realMats.push(m); return m;
});
{
const LINER = M('matte', '#ece7dd'), PLANK = M('wood', '#c9a578'), BOARD = M('wood', '#d8bb92'), KNOB = M('metal', '#8f8a80');
const oku = (g, glow) => g.traverse(o => { if (!o.isMesh) return; o.material = okuPaint(o.material, glow); if (!REAL) o.castShadow = false; }); // かわいいモードでは、外の地面に影が出てしまうので落とさない
// 向こうがわの箱。内がわだけを張る。y0: 床 y1: 天井 zb: 奥
const shell = (k, X, y0, y1, zb) => {
  const z = -0.118, one = (key, f, col) => k.add(cached(geoCache, ['okubox', key, X, y0, y1, zb].join(), () => { const q = facets(); f(q.quad); return q.done(); }), paint(col), 0, 0, 0);
  one('kabe', q => { q([-X, y0, zb], [X, y0, zb], [X, y1, zb], [-X, y1, zb]); q([-X, y0, z], [-X, y0, zb], [-X, y1, zb], [-X, y1, z]); q([X, y0, zb], [X, y0, z], [X, y1, z], [X, y1, zb]); q([-X, y1, zb], [X, y1, zb], [X, y1, z], [-X, y1, z]); }, LINER);
  one('yuka', q => q([-X, y0, z], [X, y0, z], [X, y0, zb], [-X, y0, zb]), PLANK);
  k.box(X * 2, 0.06, 0.012, 0, y0, zb + 0.006, shade(LINER, 0.05), 0.002);
};
// 家具の一覧にある小物を、中に置く
const lay = (k, t, pose, x, y, z, ry, c) => { const d = FORMS[t]?.[pose] || CATALOG[t]; if (!d) return; const g = k.sub(x, y, z, 0, ry); g.pose = pose; g.c = REAL ? { m: d.m, c: c || d.rc } : c || d.rc; g.c2 = d.two?.[2]; g.c3 = d.three?.[1]; g.fc = undefined; d.build(g); };
const pile = (k, x, y, z, cols, ry = 0) => cols.forEach((c, i) => { const T = 0.017, q = clothShape('okufold', () => { const [C, P] = foldedCloth(0.25, 0.3, T, 3); return thicken(C, P, T * 0.94); }), g = k.sub(x, y + i * T * 3.1, z, 0, ry + (rnd(i + x * 9) - 0.5) * 0.07), m = paint(k.f(M(i % 2 ? 'knit' : 'fabric', c), i)); g.add(q[0], m, 0, 0, 0); if (q[1]) g.add(q[1], m, 0, 0, 0); });
const crate = (k, w, h, d, x, y, z, c) => { k.box(w, h - 0.045, d, x, y, z, c, 0.006); k.box(w + 0.012, 0.045, d + 0.012, x, y + h - 0.045, z, shade(c, 0.03), 0.006); k.box(0.075, 0.042, 0.004, x, y + h * 0.42, z + d / 2 + 0.001, M('matte', '#f6f2e8'), 0.001); };
const WOODEN = M('wood', '#b98a58');
// 棒と、そこにかけた服。x0 から x1 まで
const closetRail = (k, x0, x1, y, z, list, seed = 0) => {
  k.rod([x0, y + 0.0045, z], [x1, y + 0.0045, z], 0.0125, STEEL); const g = k.sub(0, y - RAIL, z), step = (x1 - x0 - 0.16) / list.length; g.fc = k.fc;
  list.forEach(([n, col, m], i) => wear(g, x1 - 0.08 - step * (i + 0.5) + (rnd(i + seed) - 0.5) * 0.025, n, col, i + seed, (rnd(i + seed + 31) - 0.5) * 0.2, WOODEN, m));
};
const DAILY = [['coat', '#b08d62'], ['shirt', '#eef0f0'], ['jacket', '#3d4a5c'], ['dress', '#6d86a6'], ['knit', '#a2543c'], ['shirt', '#7f9bb5'], ['dress', '#c7a24f', 'fabric'], ['coat', '#5b5f66'], ['tee', '#e8e4da'], ['knit', '#d8cbb0']];

// ---------- 折れ戸の中 ----------
const inCloset = (k, w, b) => {
  const g = k.sub(0, 0, 0), X = w / 2 - 0.02, y0 = b + 0.03, zb = -0.68, slim = w < 1.2; g.fc = k.fc; shell(g, X, y0, b + 2.075, zb);
  g.box(X * 2, 0.022, 0.42, 0, b + 1.72, zb + 0.21, BOARD, 0.003); // 上の棚
  if (slim) { crate(g, 0.34, 0.2, 0.3, -0.12, b + 1.742, zb + 0.2, M('fabric', '#cdbfa6')); pile(g, 0.21, b + 1.742, zb + 0.2, ['#7d8f7a', '#e6dcc8', '#a86f5a']); }
  else { crate(g, 0.36, 0.21, 0.3, -0.5, b + 1.742, zb + 0.2, M('fabric', '#cdbfa6')); crate(g, 0.36, 0.21, 0.3, -0.1, b + 1.742, zb + 0.2, M('fabric', '#a9b0a4')); pile(g, 0.27, b + 1.742, zb + 0.2, ['#7d8f7a', '#e6dcc8', '#a86f5a', '#5f7186']); pile(g, 0.58, b + 1.742, zb + 0.2, ['#efe8da', '#c9a07a']); }
  closetRail(g, -X, X, b + 1.6, -0.4, slim ? DAILY.slice(0, 5) : DAILY);
  const dw = slim ? 0.36 : 0.62, dx = -X + dw / 2 + 0.03; g.box(dw, 0.4, 0.42, dx, y0, zb + 0.23, BOARD, 0.005); for (const y of [0.015, 0.21]) { g.box(dw - 0.024, 0.18, 0.012, dx, y0 + y, zb + 0.446, shade(BOARD, 0.04), 0.004); g.box(0.1, 0.012, 0.014, dx, y0 + y + 0.135, zb + 0.458, KNOB, 0.003); } // 下の引き出し
  lay(g, 'shoem', 'kawa', X - 0.2, y0, zb + 0.3, 0.12); if (!slim) lay(g, 'shoef', 'pumps', X - 0.55, y0, zb + 0.3, -0.1);
  oku(g.g, 0.13);
};
// 戸の1枚。x は 0 から s*w まで、厚みは z の 0 から t まで。裏も表と同じ
const LEAF_T = 0.028;
const leaf = (g, s, w, h, y, kind, c) => {
  const T = LEAF_T, m = 0.0018, cx = s * w / 2, W = w - m * 2, box = (bw, bh, x, by, t = T, col = c, r = 0.003) => g.box(bw, bh, t, cx + x, by, T / 2, col, r);
  if (kind === 'muji' || kind === 'hoso') return void box(W, h, 0, y);
  const e = 0.055, iw = W - e * 2 + 0.004, mid = y + h * 0.43; for (const q of [-1, 1]) box(e, h, q * (W - e) / 2, y); box(iw, 0.07, 0, y + h - 0.07); box(iw, 0.1, 0, y); box(iw, 0.07, 0, mid);
  for (const [a, z] of [[y + 0.1, mid], [mid + 0.07, y + h - 0.07]]) {
    if (kind === 'kamachi') { box(iw, z - a, 0, a, 0.01, shade(c, -0.03), 0.001); box(iw - 0.05, z - a - 0.05, 0, a + 0.025, 0.019, c, 0.008); continue; }
    const n = Math.round((z - a) / 0.034), step = (z - a) / n; for (let i = 0; i < n; i++) { const q = g.box(iw, 0.0065, 0.036, cx, 0, 0, c, 0.001); q.position.set(cx, a + step * (i + 0.5), T / 2); q.rotation.x = 0.72; }
  }
};
const casing = (k, w, h, lip, c) => { // わく。壁の穴の切り口もかくす
  const b = -h / 2; for (const s of [-1, 1]) { k.box(0.055, h, 0.018, s * (w / 2 - 0.0275), b, 0.009, c, 0.003); k.box(0.018, h - 0.02, 0.121, s * (w / 2 - 0.038), b, -0.0595, c, 0.001); } k.box(w, 0.055, 0.019, 0, h / 2 - 0.055, 0.0095, c, 0.003); k.box(w - 0.06, 0.018, 0.121, 0, h / 2 - 0.047, -0.0595, c, 0.001); k.box(w - 0.06, lip, 0.124, 0, b, -0.06, c, 0.002);
};
const foldDoor = k => {
  const { w, h } = FORMS.kclo[k.pose] || CATALOG.kclo, b = -h / 2, o = k.open ?? 0.7, one = k.pose === 'hoso', IW = w - 0.1, n = one ? 2 : 4, lw = (IW - 0.004) / n, y = b + 0.036, lh = h - 0.036 - 0.066, a = o * 1.42, z = -0.058;
  casing(k, w, h, 0.031, k.c2); k.box(IW, 0.012, 0.03, 0, h / 2 - 0.059, z + 0.012, KNOB, 0.001);
  if (!k.through && o > 0) inCloset(k, w, b);
  const g = k.sub(0, 0, 0); g.g.userData.lone = true; // 仕切り壁でも、戸は1組だけ
  for (const s of one ? [1] : [1, -1]) { // s: 1 は左の組(右へのびる)
    const x = -s * (IW / 2 - LEAF_T * Math.sin(a)), l1 = g.sub(x, 0, z, 0, -s * a), l2 = g.sub(x + s * lw * Math.cos(a), 0, z + lw * Math.sin(a), 0, s * a);
    leaf(l1, s, lw, lh, y, k.pose || 'muji', k.c); leaf(l2, s, lw, lh, y, k.pose || 'muji', k.c);
    const kx = s * 0.032; for (const [q, d] of [[LEAF_T, 1], ...(k.through ? [[0, -1]] : [])]) { l2.rod([kx, -0.06, q], [kx, -0.06, q + d * 0.02], 0.006, k.c3); dab(l2, 0.0155, kx, -0.06, q + d * 0.025, k.c3, 1, 1, 0.6); }
  }
};

// ---------- ウォークインクローゼットの中 ----------
const inWalk = (k, w, b, two) => {
  const g = k.sub(0, 0, 0), X = w / 2 + (two ? 0.15 : 0.36), y0 = b + 0.02, zb = -1.62, top = b + 2.32; g.fc = k.fc; shell(g, X, y0, top, zb);
  // 奥: 上の棚と、かけた服、下の引き出し
  const R = X - 0.34; g.box(X + R, 0.024, 0.4, (R - X) / 2, b + 1.8, zb + 0.2, BOARD, 0.003); closetRail(g, -X, R, b + 1.68, zb + 0.27, two ? DAILY : DAILY.slice(0, 8), 3);
  for (const [i, c] of ['#cdbfa6', '#a9b0a4', '#c4a58f', '#cdbfa6'].entries()) if (-X + 0.22 + i * 0.4 < R - 0.1) crate(g, 0.35, 0.22, 0.3, -X + 0.22 + i * 0.4, b + 1.824, zb + 0.2, M('fabric', c));
  // 右: 棚。たたんだ服、かばん、靴
  const S0 = X - 0.17, zc = (zb - 0.3) / 2, sl = -0.3 - zb; g.box(0.34, 2.0, 0.02, S0, y0, -0.3, BOARD, 0.002);
  for (const y of [0.09, 0.46, 0.83, 1.2, 1.57, 1.98]) g.box(0.34, 0.02, sl, S0, y0 + y, zc, BOARD, 0.002);
  for (const [j, z] of [-0.52, -0.88, -1.24].entries()) { pile(g, S0, y0 + 1.22, z, [['#efe8da', '#c9a07a', '#5f7186'], ['#7d8f7a', '#e6dcc8', '#a86f5a', '#3d4a5c'], ['#b9a7b5', '#efe8da']][j], -Math.PI / 2); pile(g, S0, y0 + 0.85, z, [['#3d4a5c', '#8aa0b4', '#e6dcc8', '#a86f5a'], ['#efe8da', '#c7a24f'], ['#6d86a6', '#d8cbb0', '#7d8f7a']][j], -Math.PI / 2); }
  crate(g, 0.3, 0.24, 0.26, S0, y0 + 1.59, -0.6, M('fabric', '#c4a58f')); crate(g, 0.3, 0.2, 0.3, S0, y0 + 1.59, -1.0, M('fabric', '#cdbfa6'));
  lay(g, 'shoef', 'pumps', S0, y0 + 0.48, -0.55, -Math.PI / 2); lay(g, 'shoem', 'kawa', S0, y0 + 0.48, -0.98, -Math.PI / 2); lay(g, 'shoef', 'boots', S0, y0 + 0.11, -0.6, -Math.PI / 2); lay(g, 'shoem', 'sneaker', S0, y0 + 0.11, -1.02, -Math.PI / 2);
  if (two) { const q = g.sub(-X + 0.27, 0, 0, 0, Math.PI / 2); q.fc = k.fc; closetRail(q, 0.25, 1.2, b + 1.68, 0, [['chester', '#262c3a'], ['dress', '#a9563f', 'fabric'], ['shirt', '#f1efe9'], ['jacket', '#62656a'], ['slip', '#8c9a7b'], ['coat', '#c2a27c']], 17); }
  // 床の敷物と、天井の明かり
  g.box(0.62, 0.014, 0.95, -0.1, y0, -0.82, M('carpet', '#cbbfae'), 0.006); g.cyl(0.13, 0.13, 0.035, -0.05, top - 0.035, -0.8, M('matte', '#d9d4ca')); oku(g.g, REAL ? 0.34 : 0.2);
  const lamp = g.cyl(0.118, 0.118, 0.016, -0.05, top - 0.05, -0.8, M('matte', '#fff3dc')); lamp.material = okuPaint(paint(M('matte', '#fff3dc')), 2.6); lamp.castShadow = false;
};
// 中の明かりがにじむ、すりガラス
const glowGlass = () => cached(matCache, 'okuglass' + REAL, () => { const m = frost().clone(); m.userData = { env: 1 }; m.emissive.set('#ffdcae'); m.emissiveIntensity = REAL ? 0.2 : 0.08; m.opacity = 0.8; if (REAL) realMats.push(m); return m; });
const walkDoor = k => {
  const def = FORMS.kwic[k.pose] || CATALOG.kwic, { w, h } = def, b = -h / 2, o = k.open ?? def.slide, two = k.pose === 'hiki', IW = w - 0.1, y = b + 0.026, lh = h - 0.026 - 0.058;
  casing(k, w, h, 0.0215, k.c2); if (!k.through && (o > 0 || two)) inWalk(k, w, b, two);
  const g = k.sub(0, 0, 0); g.g.userData.lone = true;
  if (two) { // すりガラスの引き戸。左の1枚が、右の後ろへすべる
    const pw = IW / 2 + 0.025, e = 0.042, c = k.c;
    for (const s of [1, -1]) {
      const x = s > 0 ? IW / 2 - pw / 2 : -IW / 2 + pw / 2 + o * (IW - pw - 0.05), z = s > 0 ? -0.032 : -0.082, T = 0.034; for (const q of [-1, 1]) g.box(e, lh, T, x + q * (pw - e) / 2, y, z, c, 0.003); for (const [a, q] of [[y, 0.075], [y + lh * 0.42, 0.026], [y + lh - e, e]]) g.box(pw - e * 2 + 0.004, q, T, x, a, z, c, 0.003);
      const m = g.add(plainPlane(pw - e * 2 + 0.004, lh - 0.1), k.through ? frost() : glowGlass(), x, y + lh / 2 + 0.01, z); m.castShadow = false;
      if (s < 0) for (const [q, d] of [[T / 2, 1], [-T / 2, -1]]) g.box(0.014, 0.2, 0.008, x - pw / 2 + e / 2, -0.16, z + q + d * 0.002, k.c3, 0.003);
    } return;
  }
  // 向こうへ開くドア
  const T = 0.036, W = IW - 0.006, a = o * 1.5, d = g.sub(-IW / 2 + 0.003, 0, -0.1, 0, a), c = k.c, cx = W / 2; d.box(W, lh, T * 0.62, cx, y, T / 2, shade(c, -0.03), 0.002);
  const e = 0.105; for (const q of [-1, 1]) d.box(e, lh, T, cx + q * (W - e) / 2, y, T / 2, c, 0.004); for (const [p, q] of [[y, 0.17], [y + lh * 0.4, 0.12], [y + lh - 0.11, 0.11]]) d.box(W - e * 2 + 0.004, q, T, cx, p, T / 2, c, 0.004);
  for (const [p, q] of [[y + 0.17, lh * 0.4 - 0.17], [y + lh * 0.4 + 0.12, lh * 0.6 - 0.23]]) d.box(W - e * 2 - 0.06, q - 0.06, T * 0.84, cx, p + 0.03, T / 2, c, 0.009);
  lever(d, W - 0.055, -0.06, T, k.c3); d.disc(0.024, 0.01, W - 0.055, -0.06, -0.01, k.c3); d.rod([W - 0.055, -0.06, 0], [W - 0.055, -0.06, -0.045], 0.008, k.c3); d.rod([W - 0.055, -0.06, -0.045], [W - 0.165, -0.06, -0.045], 0.008, k.c3);
  for (const q of [0.22, lh / 2, lh - 0.22]) d.cyl(0.0065, 0.0065, 0.09, 0, y + q - 0.045, -0.002, k.c3);
  if (!k.through) oku(d.g, 0.02);
};
// 一覧の絵。まわりに少し壁を付ける
const framedIcon = build => k => { k.pose ||= build === foldDoor ? 'muji' : 'hiraki'; if (k.pose === 'hiraki') k.open = 0.85; build(k); const { w, h } = FORMS[build === foldDoor ? 'kclo' : 'kwic'][k.pose]; OKU.set(w / 2 - 0.15, 0); const c = M('matte', '#ddd6ca'), e = build === foldDoor ? 0.1 : 0.42; for (const s of [-1, 1]) k.box(e, h + 0.3, 0.11, s * (w / 2 - 0.03 + e / 2), -h / 2, -0.06, c, 0.002); k.box(w + e * 2 - 0.06, 0.33, 0.11, 0, h / 2 - 0.03, -0.06, c, 0.002); };
const base = { group: 'wall', wall: true, onFloor: true, deep: true, haze: true, h: 2.1, d: 0.1, y: 1.05, fill: '中の服', three: ['取っ手', KNOB, ['#3f3a45', '#c9ced6', '#e0b45a']] };
joinCatalog({
  kclo: { ...base, name: 'クローゼットの折れ戸', hole: 0.03, slide: 0.7, w: 1.6, m: 'matte', rc: '#f1ede4', two: ['戸', 'わく', M('matte', '#f1ede4'), WOOD], forms: { muji: ['すっきり'], louver: ['ルーバー'], kamachi: ['かまち'], hoso: ['小さめ'] }, build: foldDoor, icon: framedIcon(foldDoor) },
  kwic: { ...base, name: 'ウォークインクローゼットのドア', hole: 0.02, slide: 0.5, w: 0.95, m: 'matte', rc: '#f1ede4', two: ['ドア', 'わく', M('matte', '#f1ede4'), WOOD], forms: { hiraki: ['開き戸'], hiki: ['すりガラスの引き戸'] }, build: walkDoor, icon: framedIcon(walkDoor) },
}, 'modern');
const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] } : {}) });
FORMS.kclo = { muji: CATALOG.kclo, louver: like('kclo', { m: 'wood', rc: '#b98a5e', two: ['戸', 'わく', M('wood', '#b98a5e'), WOOD] }), kamachi: like('kclo', {}), hoso: like('kclo', { w: 0.9, m: 'wood', rc: '#d2b086', two: ['戸', 'わく', M('wood', '#d2b086'), WOOD] }) };
FORMS.kwic = { hiraki: CATALOG.kwic, hiki: like('kwic', { w: 1.6, slide: 0.6, m: 'matte', rc: '#2a2a2c', two: ['ドア', 'わく', M('matte', '#2a2a2c'), WOOD] }) };
}
