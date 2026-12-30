// 窓のガラスを、すりガラスに変えるしくみと、お風呂やトイレの小さな窓(倒し窓 ykomado、ルーバー窓 ylouver)
// it.fog が 1 ならすりガラス、0 なら外が見える。書いていなければ、窓ごとのふつう(小さな窓は foggy: true ですりガラス)
// vent: true の窓は、ガラスごと開く。すりガラスでも、開けたすき間からは外が見える
const SURI = isOut('変更', 'すりガラス');
const Suri = {
  can: def => SURI && !!def.wall && !!def.hole && !def.haze && !def.deep,
  on: (it, def) => Suri.can(def) && (it.fog === undefined ? !!def.foggy : !!it.fog),
  // 壁の外の景色を、かくすか。vent の窓は、閉めているときだけ
  hides: (it, def, open) => Suri.on(it, def) && !(def.vent && open > 0),
  read(it, i, def) { if (Suri.can(def) && (i.fog === 0 || i.fog === 1) && i.fog !== +!!def.foggy) it.fog = i.fog; },
  set(it, def, v) { if (v === +!!def.foggy) delete it.fog; else it.fog = v; },
  paint() { if (!hazeUsed) { hazeUsed = true; drawHaze(...hazeNow); } return HAZE; },
  // できあがった窓の、外の絵やガラスを、すりガラスにかえる。ベランダの絵は外す
  frost(g) { const kill = []; g.traverse(o => { if (!o.isMesh) return; if (o.material === SKY || o.material === GLASS) { o.material = Suri.paint(); o.castShadow = false; } else if (Object.keys(geoCache).some(k => /^deck\d/.test(k) && geoCache[k] === o.geometry)) kill.push(o); }); kill.forEach(o => o.parent.remove(o)); },
};
{
const ALUMI = M('metal', '#c9ccd0'), METALS = ['#c9ccd0', '#1f1f21', '#c9a262'], EDGE = M('gloss', '#b9cbc6');
const formOf = (k, t) => FORMS[t][k.pose] || CATALOG[t];
// 外わく。リアルは壁の穴の中、シンプルは壁の手前に作る
const outer = (k, W, H, t, z, d) => { for (const s of [-1, 1]) { k.box(t, H, d, s * (W - t) / 2, -H / 2, z, k.c, 0.004); k.box(W - t * 2 + 0.004, t, d, 0, s > 0 ? H / 2 - t : -H / 2, z, k.c, 0.004); } k.box(W + 0.03, 0.016, 0.03, 0, -H / 2 - 0.008, 0.014 + (REAL ? 0 : d), k.c, 0.004); };
const behind = (k, W, H) => { if (!REAL && !k.through) k.add(skyPane(W, H), SKY, 0, 0, 0.003); }; // リアルの外の景色は、壁のほうで置く(view.js)
const clear = () => REAL ? GLASS : glassToy();
// 仕切り壁でも、開く戸は1組だけ
const single = k => { const g = k.sub(0, 0, 0); g.g.userData.lone = true; return g; };

// 上が手前にたおれる窓
function tiltWindow(k) {
  const { w: W, h: H } = formOf(k, 'ykomado'), o = k.open || 0, t = 0.042, d = REAL ? 0.09 : 0.055, zc = REAL ? -0.04 : 0.028, a = o * 0.5, st = 0.034, sw = W - t * 2 - 0.004, sh = H - t * 2 - 0.004;
  behind(k, W, H); outer(k, W, H, t, zc, d);
  const g = single(k), zh = zc + d / 2 - 0.016, y0 = -H / 2 + t + 0.002, s = g.sub(0, y0, zh, a), f = shade(k.c, -0.025);
  for (const q of [-1, 1]) { s.box(st, sh, 0.028, q * (sw - st) / 2, 0, 0, f, 0.004); s.box(sw - st * 2 + 0.004, st, 0.028, 0, q > 0 ? sh - st : 0, 0, f, 0.004); }
  if (k.fog || REAL || o) s.add(plainPlane(+(sw - st * 2 + 0.01).toFixed(4), +(sh - st * 2 + 0.01).toFixed(4)), k.fog ? Suri.paint() : clear(), 0, sh / 2, 0).castShadow = false;
  // まん中の上の取っ手と、両わきのささえ
  s.box(0.07, 0.02, 0.01, 0, sh - st / 2 - 0.01, 0.018, k.c2, 0.003); s.box(0.018, 0.042, 0.012, 0, sh - st / 2 - 0.036, 0.027, k.c2, 0.004);
  if (o) for (const q of [-1, 1]) { const x = q * (sw / 2 - 0.004), r = sh * 0.72; g.rod([x, y0 + r * Math.cos(a) , zh + r * Math.sin(a)], [x, y0 + sh * 0.93, zh - 0.004], 0.0035, k.c2); }
}

// 細いガラスの羽根が、いっせいに回る窓
const slice = (w, h, i, n) => cached(geoCache, ['surislat', w, h, i, n].join(), () => { const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setY(j, (i + uv.getY(j)) / n); return q; });
const sliceBack = (w, h, i, n) => cached(geoCache, ['surislatb', w, h, i, n].join(), () => slice(w, h, i, n).clone().rotateY(Math.PI));
function louverWindow(k) {
  const { w: W, h: H } = formOf(k, 'ylouver'), o = k.open || 0, t = 0.034, d = REAL ? 0.1 : 0.09, zc = REAL ? -0.045 : 0.045, ih = H - t * 2, n = Math.round(ih / 0.088), p = ih / n, sh = +(p * 1.1).toFixed(4), sw = +(W - t * 2 - 0.036).toFixed(4), a = 0.15 + o * 1.12, c2 = shade(k.c, -0.05);
  behind(k, W, H); outer(k, W, H, t, zc, d);
  const g = single(k); for (const s of [-1, 1]) g.box(0.016, ih, 0.03, s * (W / 2 - t - 0.008), -ih / 2, zc, c2, 0.003);
  for (let i = 0; i < n; i++) {
    const s = g.sub(0, -ih / 2 + p * (i + 0.5), zc, a), m = k.fog ? Suri.paint() : clear();
    s.add(slice(sw, sh, i, n), m, 0, 0, 0.0025).castShadow = false; if (k.fog) s.add(sliceBack(sw, sh, i, n), m, 0, 0, -0.0025).castShadow = false;
    for (const q of [-1, 1]) { s.box(sw, 0.004, 0.0056, 0, q * sh / 2 - 0.002, 0, EDGE, 0.001).castShadow = false; s.box(0.012, sh * 0.62, 0.012, q * (sw / 2 + 0.002), -sh * 0.31, 0, k.c2, 0.002); }
  }
  // 右下の、回す取っ手
  const x = W / 2 - t / 2, y = -H / 2 + 0.13, z = zc + d / 2; k.box(0.022, 0.06, 0.012, x, y - 0.03, z + 0.005, k.c2, 0.004); k.rod([x, y, z + 0.008], [x, y, z + 0.026], 0.005, k.c2); k.rod([x, y, z + 0.026], [x - 0.004, y - 0.055, z + 0.03], 0.0045, k.c2); k.ball(0.008, x - 0.004, y - 0.057, z + 0.031, k.c2);
}
const base = { group: 'wall', wall: true, hole: 0.03, vent: true, foggy: true, sheer: true, mixed: true, y: 1.75, m: 'matte', rc: '#efede7', two: ['わく', '取っ手', ALUMI, METALS] };
joinCatalog({
  ykomado: { ...base, name: '小さな倒し窓', slide: 0.5, w: 0.7, h: 0.42, d: 0.1, forms: { yoko: ['横長'], shikaku: ['四角'] }, build: tiltWindow },
  ylouver: { ...base, name: 'ルーバー窓', slide: 0.35, w: 0.45, h: 0.8, d: 0.11, y: 1.6, forms: { tate: ['縦長'], yoko: ['横長'] }, build: louverWindow },
}, 'modern');
FORMS.ykomado = { yoko: CATALOG.ykomado, shikaku: { ...CATALOG.ykomado, w: 0.5, h: 0.5 } };
FORMS.ylouver = { tate: CATALOG.ylouver, yoko: { ...CATALOG.ylouver, w: 0.75, h: 0.5, y: 1.75 } };
}
