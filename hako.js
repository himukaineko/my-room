// 箱(段ボール箱、リボンのプレゼント箱)と、箱に入った猫のポーズ。10万アクセスのお礼
// 箱は nest の家具。猫を入れると、自動で箱用のポーズになる(しくみは下の Nest。game.js の keepIn、findSpot、dragItem などから呼ぶ)
// 正面は +z。全体を { } で囲み、関数は const で書く。約束ごとは oiwai.js と同じ
{
const { TAU, S: KS, manyColor, solid, heap, ball, skinned, cartonArt } = KOMONO, PI = Math.PI, css = c => hexOf(c), GOLDY = M('metal', '#d8b25c');
const W = 0.44, D = 0.43, H = 0.165, T = 0.005; // 箱の外側の幅、奥行、高さと、板の厚み

// ---------- 猫のポーズ ----------
Object.assign(POSES, { nozoki: ['ひょっこり', 0.28, 0.37, 0.35] });
// 箱の中に座って、前のふちに両手をかける。手の高さは箱のふちに合わせてある
CATS.nozoki = () => ({ dz: 0, up: norm3(0, 0.6, -1), body: [[0, 0.078, -0.085, 0.077], [0, 0.108, -0.045, 0.077], [0, 0.142, 0.012, 0.067], [0, 0.174, 0.056, 0.055], [0, 0.203, 0.08, 0.044]], head: { at: [0, 0.246, 0.108], pitch: 0.02, roll: -0.1 },
  legs: pair(s => [[[s * 0.038, 0.138, 0.06, 0.031], [s * 0.047, 0.146, 0.112, 0.0205], [s * 0.047, 0.167, 0.153, 0.0165]]]), paws: pair(s => [[[s * 0.047, 0.1685, 0.18], [0.0195, 0.0145, 0.025]], [[s * 0.064, 0.013, 0.02], [0.0165, 0.0135, 0.034]]]), lumps: pair(s => [[[s * 0.06, 0.06, -0.052], [0.034, 0.055, 0.066]]]),
  tail: [[0.01, 0.034, -0.145], [0.062, 0.021, -0.148], [0.108, 0.018, -0.1], [0.114, 0.017, -0.02], [0.088, 0.016, 0.045]], neck: [[0, 0.191, 0.074], [0, 1, 0.4]] });
CAT_FORMS.nozoki = { ...CATALOG.cat, w: POSES.nozoki[1], d: POSES.nozoki[2], h: POSES.nozoki[3], boxy: true };

// ---------- 段ボール箱 ----------
const danbo = k => {
  const base = css(k.c), raw = M('matte', base), inn = shade(raw, -0.07), side = (kind, w, X, Z, r) => { const m = k.add(plainPlane(w, H - 0.002), cartonArt(kind, +w.toFixed(3), H, base), X, H / 2, Z); m.rotation.y = r; };
  side('bare', W - 0.002, 0, D / 2 + 0.0008, 0); side('bare', W - 0.002, 0, -D / 2 - 0.0008, PI); side('tape', D - 0.002, W / 2 + 0.0008, 0, PI / 2); side('tape', D - 0.002, -W / 2 - 0.0008, 0, -PI / 2);
  for (const s of [-1, 1]) { k.box(W, H, T, 0, 0, s * (D / 2 - T / 2), raw, 0.001); k.box(T, H, D, s * (W / 2 - T / 2), 0, 0, raw, 0.001); } k.box(W - 0.004, 0.006, D - 0.004, 0, 0.001, 0, inn, 0.001);
  // 開いたふた。前は、手をかけられるように深くたれている
  const L = 0.115, flap = (x, z, ry, w, a, n) => { const f = k.sub(x, H, z, 0, ry); f.g.rotation.order = 'YXZ'; f.g.rotation.x = a; f.g.rotation.z = n; f.box(w, L, 0.0045, 0, 0, 0, raw, 0.001); f.box(w - 0.006, 0.0012, 0.0051, 0, L - 0.0016, 0, inn, 0.0004); f.box(w - 0.004, 0.002, 0.0056, 0, 0.003, 0, inn, 0.0006); };
  flap(0, D / 2 - 0.002, 0, W - 0.008, 2.72, 0.012); flap(0, -D / 2 + 0.002, PI, W - 0.008, 2.05, -0.01); flap(W / 2 - 0.002, 0, PI / 2, D - 0.014, 2.3, 0.012); flap(-W / 2 + 0.002, 0, -PI / 2, D - 0.014, 1.95, -0.014);
};
// ---------- プレゼント箱 ----------
const X0 = -0.19, bowLoop = () => KS('hakoloop', (u, v) => { const t = u * TAU, r = 0.052; return [r * (1 - Math.cos(t)) * 0.98, 0.036 * Math.sin(t) * (0.5 + 0.5 * Math.sin(u * PI)) + 0.02 * (1 - Math.cos(t)), (v - 0.5) * 0.044 * (0.4 + 0.6 * (1 - Math.cos(t)) / 2)]; }, 48, 4, 0.3, 0.04), bowTail = () => KS('hakotail', (u, v) => { const q = v * 2 - 1, e = u * (0.115 - 0.022 * (1 - Math.abs(q))); return [0.012 + e, 0.007 + 0.009 * Math.pow(Math.sin(u * 5.2), 2), q * (0.012 + u * 0.008) + e * 0.12]; }, 20, 8, 0.1, 0.03);
const bow = (g, y, s = 1) => { const b = g.sub(0, y, 0), m = bothSides(k2); b.g.scale.setScalar(s); for (const a of [0.25, PI - 0.25, PI / 2 + 0.2, -PI / 2 - 0.2]) b.add(bowLoop(), m, 0, 0.001, 0).rotation.y = a; for (const a of [0.95, 2.5, -2.2]) b.add(bowTail(), m, 0, 0, 0).rotation.y = a; b.ball(0.0165, 0, 0.012, 0, k2, 1, 0.8, 1); }; let k2;
const wrap = c => skinned('hakowrap' + css(c), () => { const t = canvasTexture(512, 512, x => { x.fillStyle = css(c); x.fillRect(0, 0, 512, 512); x.fillStyle = 'rgba(255,244,214,.78)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) { x.beginPath(); x.arc(32 + i * 64, 32 + j * 64, 8, 0, 7); x.fill(); } }); return { map: t, roughness: 0.5 }; });
const wall = (g, w, h, d, x, y, z, c) => { const q = cached(geoCache, ['hakowall', w, h, d].join(), () => { const b = new THREE.BoxGeometry(w, h, d), p = b.attributes.position, n = b.attributes.normal, uv = b.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)) > 0.5, t = Math.abs(n.getY(i)) > 0.5; uv.setXY(i, (a ? p.getZ(i) : p.getX(i)) / 0.2 + 0.5, (t ? p.getZ(i) : p.getY(i)) / 0.2 + 0.5); } return b; }); return g.add(q, wrap(c), x, y + h / 2, z); };
// 箱の中の、色とりどりの紙の緩衝材。細かく折れた細い紙を、敷いた紙の上に重ねる。猫はこの上に少し沈んで乗る(高さは FILL)
const FILL = 0.088, SHRED = ['#ef9fb0', '#f6cf6b', '#8fcdb8', '#8dbbe0', '#c3a6dc', '#f3a878', '#fbf4e4', '#e8737f'];
const shreds = g => {
  const fold = i => KS('hakoshred' + i, (u, v) => { const n = 5 + i % 3, z = Math.abs((u * n) % 1 * 2 - 1), L = 0.125 + (i % 4) * 0.016, b = (u - 0.5) * (0.5 + (i % 5) * 0.35) * (i % 2 ? 1 : -1); return [Math.cos(b) * (u - 0.5) * L, z * 0.0165 + 0.012 * Math.sin(u * PI), Math.sin(b) * (u - 0.5) * L + (v - 0.5) * 0.021]; }, (5 + i % 3) * 2, 1, 1, 1);
  const pile = heap('hakoshreds', put => { put(new THREE.BoxGeometry(W - 0.016, 0.062, D - 0.016, 1, 1, 1), [0, 0.034, 0], [0, 0, 0], [1, 1, 1], '#d99aa6');
    for (let i = 0; i < 300; i++) { const a = rnd(i + 0.1) * TAU, X = W / 2 - 0.01 - 0.034 * Math.abs(Math.cos(a)), Z = D / 2 - 0.01 - 0.034 * Math.abs(Math.sin(a)), x = (rnd(i) * 2 - 1) * X, z = (rnd(i + 0.37) * 2 - 1) * Z, edge = Math.max(Math.abs(x) / X, Math.abs(z) / Z), up = i / 300; put(fold(i % 12), [x, 0.058 + up * 0.014 + Math.pow(edge, 2.2) * 0.056 * rnd(i + 0.8), z], [(rnd(i + 0.5) - 0.5) * 1.2, a, (rnd(i + 0.6) - 0.5) * 0.7], [1, 1, 1], SHRED[Math.floor(rnd(i + 0.9) * 8)]); } });
  if (!pile.userData.kept) { pile.userData.kept = true; const p = pile.attributes.position, X = W / 2 - 0.0085, Z = D / 2 - 0.0085; for (let i = 0; i < p.count; i++) { p.setX(i, Math.min(X, Math.max(-X, p.getX(i)))); p.setZ(i, Math.min(Z, Math.max(-Z, p.getZ(i)))); } pile.computeBoundingBox(); pile.computeBoundingSphere(); } // 箱の壁から突き出さないように
  g.add(pile, manyColor('hakoshreds', { roughness: 0.75, side: THREE.DoubleSide }), 0, 0, 0);
};
const present = k => {
  k2 = k.c2; const g = k.sub(X0, 0, 0), inn = M('matte', '#f6efe0');
  for (const s of [-1, 1]) { wall(g, W, H, T, 0, 0, s * (D / 2 - T / 2), k.c); wall(g, T, H, D - T * 2, s * (W / 2 - T / 2), 0, 0, k.c); g.box(W - T * 2, H - 0.004, 0.0015, 0, 0, s * (D / 2 - T - 0.0008), inn, 0.0004); g.box(0.0015, H - 0.004, D - T * 2, s * (W / 2 - T - 0.0008), 0, 0, inn, 0.0004); g.box(0.046, H + 0.001, 0.002, 0, 0, s * (D / 2 + 0.0008), k.c2, 0.0006); g.box(0.002, H + 0.001, 0.046, s * (W / 2 + 0.0008), 0, 0, k.c2, 0.0006); }
  g.box(W - 0.004, 0.006, D - 0.004, 0, 0.001, 0, inn, 0.001);
  shreds(g);
  // ふちからのぞく薄紙。前は手をかけるので低くする
  for (const [i, [x, z, ry, w, hh]] of [[0, -D / 2 + 0.02, 0, W - 0.045, 0.05], [W / 2 - 0.02, 0, -PI / 2, D - 0.045, 0.036], [-W / 2 + 0.02, 0, PI / 2, D - 0.045, 0.036]].entries()) g.add(KS('hakokami' + i, (u, v) => { const n = Math.abs((u * 6.5 + i * 0.3) % 1 * 2 - 1); return [(u - 0.5) * w, v * (0.06 + hh * (0.35 + 0.65 * n)), (0.006 * Math.sin(u * 34 + i) - 0.01 * v * v) * (0.4 + v)]; }, 78, 8, 0.1, 0.04), bothSides(k.c3), x, H - 0.06, z).rotation.y = ry;
  // ふた。箱の右のふちに立てかけて、大きなリボンを見せる
  const LX = D + 0.016, LD = W + 0.016, LH = 0.045, l = k.sub(X0 + W / 2 + 0.37, 0.004, 0.0); l.g.rotation.z = -0.432;
  wall(l, LX, 0.005, LD, -LX / 2, LH - 0.005, 0, k.c); for (const s of [-1, 1]) { wall(l, LX, LH - 0.005, 0.005, -LX / 2, 0, s * (LD / 2 - 0.0025), k.c); wall(l, 0.005, LH - 0.005, LD - 0.01, -LX / 2 + s * (LX / 2 - 0.0025), 0, 0, k.c); l.box(0.046, LH + 0.001, 0.002, -LX / 2, 0, s * (LD / 2 + 0.0008), k.c2, 0.0006); l.box(0.002, LH + 0.001, 0.046, -LX / 2 + s * (LX / 2 + 0.0008), 0, 0, k.c2, 0.0006); }
  l.box(LX + 0.002, 0.0016, 0.046, -LX / 2, LH, 0, k.c2, 0.0005); l.box(0.046, 0.0016, LD + 0.002, -LX / 2, LH, 0, k.c2, 0.0005); bow(l.sub(-LX / 2, LH + 0.001, 0), 0.002, 1.35);
  k.add(heap(['hakofubuki', css(k.c), css(k.c2)].join(), put => { const sq = new THREE.BoxGeometry(0.013, 0.0007, 0.009), ro = new THREE.CylinderGeometry(0.0062, 0.0062, 0.0007, 14); for (let i = 0, n = 0; n < 90 && i < 500; i++) { const x = (rnd(i) - 0.5) * 0.82, z = (rnd(i + 0.3) - 0.5) * 0.62; if (x < 0.4 && x > X0 - W / 2 - 0.01 && Math.abs(z) < (x > 0.03 ? 0.25 : D / 2 + 0.01)) continue; n++; put(n % 2 ? sq : ro, [x, 0.0016 + rnd(i + 0.6) * 0.0012, z], [(rnd(i + 0.2) - 0.5) * 0.14, rnd(i + 0.7) * 6, (rnd(i + 0.9) - 0.5) * 0.14], [1, 1, 1], [css(k.c), css(k.c2), '#d9b25a', '#f8f3e8', '#7fa9a3'][n % 5]); } }), manyColor('hakofubuki', { roughness: 0.55 }), 0, 0, 0);
};
joinCatalog({
  lbox: { tinted: true, group: 'small', name: '箱', w: 0.64, d: 0.6, h: H, m: 'matte', pal: ['#c9a06c', '#e6d9bd', '#8f6f4c', '#a9b8a0', '#d9a9a0'], rc: '#c19a66', nest: true, deck: [0.43, 0.42, 0, 0, 0.008], top: 0.008, forms: { danbo: ['段ボール箱'], gift: ['プレゼント箱'] }, build: k => (k.pose === 'gift' ? present : danbo)(k) },
}, 'basic');
FORMS.lbox = { danbo: CATALOG.lbox, gift: { ...CATALOG.lbox, w: 0.84, d: 0.64, pal: ['#c9525a', '#7fb0a4', '#e8a9b4', '#5f7fb0', '#f3ead8'], rc: '#b5443c', deck: [0.43, 0.42, X0, 0, FILL], top: FILL, two: ['箱', 'リボン', M('gloss', '#e3bf66'), FABRIC], three: ['薄紙', M('matte', '#fbf6ea'), FABRIC] } };
}
