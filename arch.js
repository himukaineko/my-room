
// 上が半円の、アーチ状の窓(aarch 腰の高さ、aarchl 床まで)。約束ごとは windows.js と同じ(原点は背面の中心、下端は -h/2)
// 設定の arch: true が目印。壁の穴も、置くときの白いわくも、上が半円になる(game.js と kabe.js)
// 穴のふち。左下から右まわり。u, y は窓のまん中、a, b は穴の幅と高さの半分。壁からはみ出す所は x0..y1 で止める
const archRim = (u, y, a, b, x0, x1, y0, y1) => { const c = y + b - a, n = 48, lim = (v, p, q) => Math.min(q, Math.max(p, v)); return [[x0, y0], ...Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [lim(u + Math.cos(t) * a, x0, x1), lim(c + Math.sin(t) * a, y0, y1)]; }), [x1, y0]]; };
const archMark = (w, h, ok) => cached(geoCache, ['archmark', w, h, ok].join(), () => { const line = q => archRim(0, 0, w / 2 - q, h / 2 - q, q - w / 2, w / 2 - q, q - h / 2, h / 2 - q).map(([x, y]) => new THREE.Vector2(x / w, y / h)), s = new THREE.Shape(line(0)); if (ok) s.holes.push(new THREE.Path(line(0.04).reverse())); return new THREE.ShapeGeometry(s); });
{
const T = 0.052, HIRO = M('matte', '#f1ede4');
// ふちどりの1周。out は外の線、t は太さ、b は面取り
const ring = (key, w, h, t, d, b) => cached(geoCache, ['archring', key, w, h, t, d].join(), () => {
  const line = q => archRim(0, 0, w / 2 - q, h / 2 - q, q - w / 2, w / 2 - q, q - h / 2, h / 2 - q).map(p => new THREE.Vector2(...p)), s = new THREE.Shape(line(b)); s.holes.push(new THREE.Path(line(t - b).reverse()));
  return meterUV(new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, 0, b)); });
// ガラスと、シンプルの外の絵。絵がゆがまないように、縦と横を同じ割合で切りとる
const pane = (w, h) => cached(geoCache, ['archpane', w, h].join(), () => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(archRim(0, 0, w / 2, h / 2, -w / 2, w / 2, -h / 2, h / 2).map(p => new THREE.Vector2(...p)))), p = g.attributes.position, uv = g.attributes.uv, m = Math.max(w, h);
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / m, 0.5 + p.getY(i) / m); return g; });
const barOf = (k, c, zb) => (p, q, t, d, z = zb) => { const l = +Math.hypot(q[0] - p[0], q[1] - p[1]).toFixed(4), m = k.box(l, t, d, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - t / 2, z, c, 0.003); m.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]); };
// 扇のまん中の、小さな半円
const half = (k, q, c, y, z) => k.add(cached(geoCache, 'archougi' + q.toFixed(4), () => { const s = new THREE.Shape(); s.absarc(0, 0, q + 0.011, 0, Math.PI); s.absarc(0, 0, q - 0.011, Math.PI, 0, true); s.closePath(); return meterUV(new THREE.ExtrudeGeometry(s, { depth: 0.026, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1, curveSegments: 40 }).translate(0, 0, -0.013)); }), paint(c), 0, y, z);
// ひし形。ななめの線を、窓の形で切りとる。px はひし形の幅の半分ではなく、線と線の間
function hishiBars(bar, px, low, cy, r, e, zb) {
  const py = px * 1.42, inside = (x, y) => y >= low - e && (y <= cy ? Math.abs(x) <= r : Math.hypot(x, y - cy) <= r), len = Math.hypot(px, py), dx = px / len, dy = py / len;
  for (const s of [-1, 1]) for (let i = -12; i <= 12; i++) { let a = null, b = null; const x0 = i * px; for (let t = -2.4; t <= 2.4; t += 0.002) if (inside(x0 + s * dx * t, cy + dy * t)) { a ??= t; b = t; } if (a !== null && b - a > 0.03) bar([x0 + s * dx * a, cy + dy * a], [x0 + s * dx * b, cy + dy * b], 0.011, 0.014, zb + s * 0.0012); }
}
// 床までの窓。両開きの戸が2枚。扇の格子だけは、上の半円が戸と別になる
function archDoors(k, W, H, pose, z1, R, cy, g) {
  const z = g + 0.008, c = k.c2 || k.c, f = shade(k.c, -0.015), foot = T - H / 2, rail = 0.15, low = foot + rail, fan = pose === 'ougi', st = 0.05, d = 0.038, r = R + 0.008, bar = barOf(k, c, z), top = x => cy + Math.sqrt(Math.max(0, r * r - x * x)), side = y => y <= cy ? r : Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)), up = fan ? cy : top(st);
  if (!REAL && !k.through) deckOf(k, W, H, 'balcony', 0.0055); sillOf(k, W, H, k.c);
  // 戸のわく。まん中の合わせめと、足元の板
  for (const s of [-1, 1]) { k.box(st, up - foot + 0.006, d, s * (st / 2 + 0.001), foot - 0.004, z, f, 0.004); k.box(R - st + 0.006, rail, d, s * (R + st) / 2, foot - 0.004, z, f, 0.004); if (fan) k.box(0.034, cy - foot + 0.006, d, s * (R - 0.014), foot - 0.004, z, f, 0.004); lever(k, s * 0.027, foot + 0.86, z + d / 2, BRASS, s); k.box(0.024, 0.15, 0.004, s * 0.027, foot + 0.785, z + d / 2 + 0.001, BRASS, 0.002); }
  k.box(0.018, up - foot - 0.01, 0.01, 0, foot, z + d / 2 + 0.002, f, 0.003);
  if (!fan) k.add(ring('to', W - T * 2 + 0.006, H - T * 2 + 0.006, 0.034, d, 0.004), paint(f), 0, 0, z - d / 2); // 戸の外がわ。丸いところまで続ける
  if (fan) k.box(r * 2, 0.06, 0.05, 0, cy - 0.03, z, k.c, 0.005);
  if (pose === 'nashi') return;
  if (pose === 'hishi') return hishiBars(bar, R * 2 / 6, low, cy, r, 0.008, z);
  const n = 4, p = (cy - low) / n, x = (R + st - 0.03) / 2, cross = y => bar([-side(y), y], [side(y), y], 0.022, 0.028);
  for (const s of [-1, 1]) bar([s * x, low - 0.008], [s * x, fan ? cy : top(x)], 0.022, 0.03); for (let i = 1; i <= n - +fan; i++) cross(low + p * i);
  if (!fan) return cross(cy + p);
  const q = R * 0.34; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; bar([Math.cos(a) * q, cy + Math.sin(a) * q], [Math.cos(a) * r, cy + Math.sin(a) * r], 0.02, 0.028); } half(k, q, c, cy, z);
}
function archWindow(k, big) {
  const { w: W, h: H } = big ? CATALOG.aarchl : CATALOG.aarch, pose = k.pose || 'koushi', z0 = REAL ? k.through ? -0.06 : -0.1 : k.through ? -0.06 : 0, z1 = REAL ? 0.014 : 0.06, R = W / 2 - T, cy = H / 2 - W / 2, low = T - H / 2, g = k.through ? -0.05 : REAL ? -0.04 : 0.018, e = 0.008;
  k.add(pane(W - 0.07, H - 0.07), REAL ? GLASS : SKY, 0, 0, g - (k.through ? 0.006 : REAL ? 0 : 0.014)).castShadow = false;
  k.add(ring('soto', W, H, T, z1 - z0, 0.005), paint(k.c), 0, 0, z0);
  k.add(ring('uchi', W - T * 2 + 0.006, H - T * 2 + 0.006, 0.02, 0.034, 0.004), paint(shade(k.c, -0.03)), 0, 0, g - 0.012); // ガラスを押さえる、内がわの細いふち
  if (big) return archDoors(k, W, H, pose, z1, R, cy, g);
  k.box(W + 0.07, 0.024, z1 - 0.004 + 0.05, 0, -H / 2 - 0.014, (z1 + 0.05) / 2 + 0.002, k.c, 0.005); k.box(W + 0.01, 0.03, 0.018, 0, -H / 2 - 0.043, 0.01, shade(k.c, -0.02), 0.004); // 窓台
  if (pose === 'nashi') return;
  const zb = g + 0.006, c = k.c2 || k.c;
  // 桟。p から q まで。t は太さ、d は奥行き
  const bar = barOf(k, c, zb);
  const r = R + e, top = x => cy + Math.sqrt(Math.max(0, r * r - x * x)), side = y => y <= cy ? r : Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)), tate = (x, y = top(x)) => bar([x, low - e], [x, y], 0.022, 0.03), yoko = y => bar([-side(y), y], [side(y), y], 0.022, 0.028);
  if (pose === 'koushi') { const s = R * 2 / 3; for (const x of [-s / 2, s / 2]) tate(x); const n = 4, p = (cy - low) / n; for (let i = 1; i <= n; i++) yoko(low + p * i); return; }
  if (pose === 'ougi') {
    const q = R * 0.36; tate(0, cy); for (const i of [1, 2]) yoko(low + (cy - low) * i / 3); bar([-r, cy], [r, cy], 0.034, 0.036);
    for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; bar([Math.cos(a) * q, cy + Math.sin(a) * q], [Math.cos(a) * r, cy + Math.sin(a) * r], 0.02, 0.028); }
    half(k, q, c, cy, zb); return;
  }
  hishiBars(bar, R * 2 / 4, low, cy, r, e, zb);
}
joinCatalog({ aarch: { group: 'wall', wall: true, arch: true, hole: 0.03, name: 'アーチの窓', w: 0.9, h: 1.5, d: 0.1, y: 1.5, m: 'matte', rc: '#f1ede4', two: ['わく', '格子', HIRO, WOOD], forms: { koushi: ['格子'], ougi: ['扇の格子'], hishi: ['ひし形の格子'], nashi: ['格子なし'] }, build: archWindow, icon: k => { k.pose ||= 'koushi'; archWindow(k); } } }, 'country');
FORMS.aarch = { koushi: CATALOG.aarch, ougi: { ...CATALOG.aarch }, hishi: { ...CATALOG.aarch }, nashi: { ...CATALOG.aarch, two: undefined } };
const large = k => { k.pose ||= 'koushi'; archWindow(k, true); };
joinCatalog({ aarchl: { ...CATALOG.aarch, onFloor: true, deck: 'balcony', name: '床までのアーチの窓', w: 1.4, h: 2.25, d: 0.12, y: 1.125, build: large, icon: large } }, 'country');
FORMS.aarchl = { koushi: CATALOG.aarchl, ougi: { ...CATALOG.aarchl }, hishi: { ...CATALOG.aarchl }, nashi: { ...CATALOG.aarchl, two: undefined } };
}
