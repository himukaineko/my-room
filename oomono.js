// 大きな置き型の照明。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を { } で囲む(アーチランプの腕を見る armClear だけ、game.js から使う)
const armClear = (() => {
const mix = (a, b, t) => a + (b - a) * t, ease3 = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, r4 = p => p.map(v => +v.toFixed(4)), run = (n, f) => Array.from({ length: n + 1 }, (_, i) => r4(f(i / n)));
const quiet = m => { m.castShadow = false; return m; };
// ---------- 大きな置き型の照明 ----------
// 壁ぎわの台から前へ大きく張り出すアーチ。頭はソファやテーブルの真上に来る
const ARM = [0, 0.95];
function arcLamp(k) {
  const tama = k.pose === 'tama', [, Z] = ARM, top = tama ? 1.72 : 1.74; k.add(cutPlate('arcdai', () => roundRect(0.4, 0.3, 0.018), () => [], 0.1, 0.005), paint(k.c3), 0, 0, 0).rotation.x = -Math.PI / 2; k.cyl(0.022, 0.026, 0.05, 0, 0.1, -0.06, k.c2);
  const arc = [[0, 0.12, -0.06], [0, 0.5, -0.078], [0, 0.95, -0.062], [0, 1.38, 0.02], [0, 1.74, 0.19], [0, 1.965, 0.43], [0, 2.026, 0.66], [0, 1.985, 0.85], [0, top + 0.135, Z]]; himo(k, arc, 0.0115, k.c2, false, 140); k.cyl(0.0165, 0.0165, 0.045, 0, 0.62, -0.0755, k.c2);
  k.cyl(0.02, 0.026, 0.05, 0, top + 0.09, Z, k.c2);
  if (tama) { k.glow(k.ball(0.15, 0, top - 0.045, Z, k.c), '#ffe6bf', 1.5); k.cyl(0.05, 0.062, 0.022, 0, top + 0.085, Z, k.c2); return; }
  const R = 0.2, H = 0.17, dome = (key, o, up) => k.add(sheet(['arckasa', key].join(), (u, v) => { const a = (up ? u : -u) * Math.PI * 2, t = 0.06 + v * 1.5108, r = (R - o) * Math.sin(1.5708 - t + 0.06); return [Math.sin(a) * r, (H - o) * Math.sin(t - 0.06), Math.cos(a) * r]; }, 64, 18, 1.2, 0.3), 0, 0, top - 0.075, Z);
  const g = k.sub(0, top - 0.08, Z); g.lathe([[R, 0], [R * 0.985, 0.045], [R * 0.9, 0.09], [R * 0.72, 0.135], [R * 0.42, 0.166], [0.024, 0.178]], k.c, 0, 0, 0); g.lathe([[R - 0.003, 0.001], [R * 0.97, 0.045], [R * 0.88, 0.087], [R * 0.7, 0.131], [R * 0.4, 0.161], [0.01, 0.172]], M('matte', '#f6eedd'), 0, 0, 0); himo(g, run(47, t => [Math.sin(t * 6.1494) * R, 0, Math.cos(t * 6.1494) * R]), 0.0035, k.c, true, 144); g.glow(g.ball(0.045, 0, 0.085, 0, M('gloss', '#f6f3ec')), '#ffe6bf', 2);
}
function tripodLamp(k) {
  const hub = 1.06; for (let i = 0; i < 3; i++) { const g = k.sub(0, 0, 0, 0, i * 2.0944 + Math.PI / 3); g.add(cached(geoCache, 'sankyaku', () => { const h = 1.13, q = new THREE.CylinderGeometry(0.0205, 0.013, h, 18), uv = q.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getY(j) * h, uv.getX(j) * 0.11); return q; }), paint(k.c2), 0, hub / 2 + 0.022, 0.166).rotation.x = -0.268; g.cyl(0.0175, 0.0155, 0.034, 0, 0, 0.314, k.c3); g.rod([0, 0.42, 0.21], [0, 0.42, 0], 0.0045, k.c3); }
  k.cyl(0.02, 0.02, 0.03, 0, 0.405, 0, k.c3); k.cyl(0.055, 0.048, 0.05, 0, hub - 0.03, 0, k.c3); k.cyl(0.018, 0.018, 0.12, 0, hub, 0, k.c3);
  if (k.pose === 'stage') { // 舞台の照明のような、向きを変えられる頭
    const y = 1.38, R = 0.165; k.tube([[-0.195, y, 0], [-0.195, y - 0.12, 0], [-0.13, y - 0.215, 0], [0, y - 0.225, 0], [0.13, y - 0.215, 0], [0.195, y - 0.12, 0], [0.195, y, 0]], 0.0095, k.c3); for (const s of [-1, 1]) { k.cyl(0.03, 0.03, 0.018, s * 0.186, y - 0.009, 0, k.c3).rotation.z = Math.PI / 2; k.cyl(0.017, 0.017, 0.03, s * 0.208, y - 0.015, 0, IRON).rotation.z = Math.PI / 2; }
    const g = k.sub(0, y, 0, 0.16), tube = (r, l, z, col, r2 = r) => { const m = g.cyl(r, r2, l, 0, -l / 2, z, col); m.rotation.x = Math.PI / 2; return m; }; tube(R * 0.98, 0.2, 0.01, k.c); tube(R * 0.98, 0.07, -0.124, k.c, R * 0.62); tube(R * 0.5, 0.05, -0.18, k.c); for (let i = 0; i < 5; i++) tube(R * 1.02, 0.007, -0.075 + i * 0.022, k.c); tube(R * 1.05, 0.024, 0.118, k.c3);
    const lens = g.add(cached(geoCache, 'lens', () => new THREE.LatheGeometry(Array.from({ length: 29 }, (_, i) => { const r = i / 28 * 0.156; return new THREE.Vector2(r + 0.0005, 0.024 - r * r * 0.55 - (i % 4) * 0.0022); }), 56).rotateX(Math.PI / 2)), paint(M('gloss', '#e9e6db')), 0, 0, 0.116); g.glow(lens, '#ffe9c6', 1.7);
    for (let i = 0; i < 4; i++) { const w = g.sub(0, 0, 0.13); w.g.rotation.z = i * Math.PI / 2; const f = w.sub(0, R + 0.002, 0, i % 2 ? 0.75 : 0.5); f.add(cutPlate('tobira' + i % 2, () => { const a = i % 2 ? 0.1 : 0.13, b = i % 2 ? 0.075 : 0.16, l = 0.13, s = new THREE.Shape(); s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(b, l); s.lineTo(-b, l); s.closePath(); return s; }, () => [], 0.003, 0), paint(k.c), 0, 0, 0).rotation.x = Math.PI / 2; }
    return;
  }
  const y0 = 1.17, h = 0.31, ra = 0.265, rb = 0.215; k.lampshade(k.lathe([[ra, y0], [(ra + rb) / 2, y0 + h / 2], [rb, y0 + h]], k.c, 0, 0, 0), k.c, 1.25); for (const [r, y] of [[ra, y0], [rb, y0 + h]]) himo(k, run(47, t => [Math.sin(t * 6.1494) * r, y, Math.cos(t * 6.1494) * r]), 0.0042, shade(k.c, -0.05), true, 144).castShadow = false; for (let i = 0; i < 3; i++) quiet(k.rod([0, y0 + 0.02, 0], [Math.sin(i * 2.0944) * ra * 0.985, y0 + 0.02, Math.cos(i * 2.0944) * ra * 0.985], 0.0025, k.c3)); k.glow(k.ball(0.042, 0, y0 + 0.11, 0, M('gloss', '#f6f3ec')), '#ffe6bf', 2);
}
// 光そのものが形になっている、置き物のような照明
function artLamp(k) {
  if (k.pose === 'ring') {
    const R = 0.47, y = 0.6; k.add(cutPlate('ringdai', () => roundRect(0.44, 0.24, 0.12), () => [], 0.045, 0.005), paint(k.c2), 0, 0, 0).rotation.x = -Math.PI / 2; k.box(0.11, 0.07, 0.05, 0, 0.044, 0, k.c2, 0.008);
    const m = k.sub(0, y, 0), tor = (key, r, t) => cached(geoCache, 'wa' + key, () => new THREE.TorusGeometry(r, t, 18, 128)); m.add(tor('soto', R, 0.024), paint(k.c2), 0, 0, 0).scale.z = 1.25; const g = m.add(tor('uchi', R - 0.0215, 0.0165), paint(k.c), 0, 0, 0); g.scale.z = 1.35; k.glow(g, hexOf(k.c), 1.7); return;
  }
  if (k.pose === 'tama') {
    k.cyl(0.13, 0.14, 0.028, 0, 0, 0, k.c2); let y = 0.03; for (const [i, r] of [0.19, 0.145, 0.17, 0.115, 0.075].entries()) { k.cyl(r * 0.42, r * 0.42, 0.018, 0, y - 0.004, 0, k.c2); y += 0.008; k.glow(k.ball(r, 0, y + r * 0.92, 0, i % 2 ? shade(k.c, -0.03) : k.c, 1, 0.93, 1), hexOf(k.c), 1.7); y += r * 1.845; } k.ball(0.016, 0, y + 0.008, 0, k.c2); return;
  }
  // ねじった和紙の塔
  k.box(0.27, 0.03, 0.27, 0, 0, 0, k.c2, 0.006); const H = 1.36, at = (a, v) => { const c = Math.cos(a), s = Math.sin(a), q = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2, w = 0.118 * (1 - 0.2 * v + 0.13 * Math.sin(v * Math.PI)), t = v * 2.5; return [q * w * Math.sin(a + t), 0.03 + v * H, q * w * Math.cos(a + t)]; };
  k.lampshade(k.add(sheet('nejiri', (u, v) => at(u * Math.PI * 2, v), 96, 80, 0.9, H), bothSides(k.c), 0, 0, 0), k.c, 1.15); for (let j = 0; j < 27; j++) { const v = j / 26; himo(k, run(48, t => at(t * 6.28319, v)).slice(0, 48), j % 26 ? 0.0016 : 0.005, j % 26 ? M('wood', '#c9ad84') : k.c2, true, 96).castShadow = false; }
}
// ---------- 床置きの小さなスポット ----------
// 床から壁や植物を照らす。光は aim の向きへ出る(CATALOG の cones と aim。game.js の setLamps)。いつもの向きでは、うしろの壁を下からなで上げる
const UPS = { kubi: { r: 0.041, l: 0.118, y: 0.062, tilt: -0.3 }, tsutsu: { r: 0.052, l: 0.15, y: 0, tilt: 0 }, hira: { r: 0.088, l: 0.046, y: 0, tilt: 0 } };
const upAt = p => { const { l, y, tilt } = UPS[p], s = l * 0.5; return p === 'kubi' ? [0, y + s + Math.cos(tilt) * (s + 0.003), Math.sin(tilt) * (s + 0.003)] : [0, l + 0.003, 0]; };
function upSpot(k) {
  const p = UPS[k.pose] ? k.pose : 'kubi', { r, l, y, tilt } = UPS[p], deep = p === 'hira' ? 0.006 : 0.014, obi = (y, h, o) => k.lathe([[r - 0.001, y], [r + o, y + 0.0004], [r + o, y + h - 0.0004], [r - 0.001, y + h]], k.c2, 0, 0, 0), s = l * 0.5, g = p === 'kubi' ? k.sub(0, y + s, 0, tilt) : k, y0 = p === 'kubi' ? -s : 0;
  const c = 0.004, in0 = r - 0.0055; g.lathe([[0.001, 0], [r - c, 0], [r - c * 0.3, c * 0.3], [r, c], [r, l - 0.002], [r - 0.0015, l], [in0 + 0.0012, l], [in0, l - 0.002], [in0 - 0.002, l - deep], [0.001, l - deep]], k.c, 0, y0, 0);
  quiet(g.glow(quiet(g.cyl(in0 - 0.003, in0 - 0.003, 0.003, 0, y0 + l - deep + 0.0005, 0, M('gloss', '#f6f3ec'))), '#ffecc9', 2.4));
  if (p === 'kubi') { // 丸い台と、頭を両がわからはさむ金具
    k.lathe([[0.001, 0], [0.062, 0], [0.064, 0.002], [0.064, 0.009], [0.061, 0.012], [0.001, 0.0125]], k.c2, 0, 0, 0); k.cyl(0.009, 0.011, 0.012, 0, 0.012, 0, k.c2); const w = r + 0.0075, h = y + s; k.box(w * 2 + 0.004, 0.004, 0.016, 0, 0.023, 0, k.c2, 0.0015);
    for (const x of [-1, 1]) { k.box(0.004, h - 0.023 + 0.009, 0.016, x * w, 0.0235, 0, k.c2, 0.0015); const n = k.cyl(0.0085, 0.0085, 0.009, x * (w + 0.005), h, 0, k.c2); n.rotation.z = Math.PI / 2; n.position.y = h; }
    for (let i = 0; i < 4; i++) g.cyl(r + 0.0014, r + 0.0014, 0.0022, 0, y0 + 0.014 + i * 0.0065, 0, k.c);
  } else if (p === 'tsutsu') { obi(0.006, 0.008, 0.0016); obi(l - 0.012, 0.005, 0.0012); }
  else { obi(l - 0.0085, 0.007, 0.0022); k.cyl(r - 0.012, r - 0.012, 0.002, 0, 0, 0, IRON); }
  const b = p === 'kubi' ? 0.062 : r - 0.002; quiet(himo(k, [[0, 0.006, -b], [0.004, 0.0032, -b - 0.012], [0.014, 0.003, -b - 0.022], [0.034, 0.003, -b - 0.026]], 0.0028, IRON, false, 24)); // コード
}

joinCatalog({
  oarc: { tinted: true, group: 'light', name: 'アーチランプ', w: 0.42, d: 0.32, h: 2.04, arm: [0, 0.95, 0.21, 1.6], light: [1.7, 5.2], at: [0, 1.7, 0.95], bulb: 0.05, m: 'metal', rc: '#d6d7d9', two: ['かさ', 'アーム', STEEL, FABRIC], three: ['台', M('marble', '#f1efeb'), FABRIC], forms: { dome: ['ドーム'], tama: ['ガラスの玉'] }, build: arcLamp },
  otripod: { tinted: true, group: 'light', name: '三脚の大きなランプ', w: 0.62, d: 0.62, h: 1.5, hit: true, light: [1.32, 4.6], bulb: 0.1, m: 'fabric', rc: '#ece3d0', two: ['かさ', 'あし', M('wood', '#a9774c'), WOOD], three: ['金具', BRASS, FABRIC], forms: { kasa: ['布のかさ'], stage: ['舞台の照明'] }, build: tripodLamp },
  oobje: { tinted: true, group: 'light', name: 'オブジェのランプ', w: 1, d: 0.26, h: 1.12, hit: true, light: [0.6, 4.2], at: [0, 0.6, 0.24], bulb: 0.3, m: 'matte', rc: '#ffe9c8', two: ['光る所', '台', IRON, FABRIC], forms: { ring: ['光の輪'], tama: ['玉のタワー'], nejiri: ['ねじれた和紙'] }, build: artLamp },
  oup: { tinted: true, turns: true, group: 'light', name: '床置きスポット', small: true, low: true, w: 0.14, d: 0.18, h: 0.18, light: [0.18, 5], at: upAt('kubi'), cones: [[0, upAt('kubi')[2], upAt('kubi')[1]]], aim: [0, 1, -0.31], bulb: 0.022, m: 'matte', rc: '#232325', two: ['ライト', '金具', BRASS, FABRIC], forms: { kubi: ['首ふり'], tsutsu: ['筒'], hira: ['平たい丸'] }, build: upSpot },
}, 'modern');
{ const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] } : {}) });
  FORMS.oarc = { dome: CATALOG.oarc, tama: like('oarc', { m: 'gloss', rc: '#f6f0e2', bulb: 0.15, two: ['玉', 'アーム', BRASS, FABRIC] }) };
  FORMS.otripod = { kasa: CATALOG.otripod, stage: like('otripod', { h: 1.58, light: [1.38, 5], at: [0, 1.33, 0.3], bulb: 0.08, m: 'matte', rc: '#232325', two: ['ライト', 'あし', M('wood', '#8a5a3a'), WOOD] }) };
  FORMS.oobje = { ring: CATALOG.oobje, tama: like('oobje', { w: 0.42, d: 0.42, h: 1.42, light: [0.7, 4.6], at: [0, 0.7, 0], bulb: 0.2, rc: '#fbe9cb', two: ['玉', '台', BRASS, FABRIC] }), nejiri: like('oobje', { w: 0.4, d: 0.4, h: 1.42, light: [0.75, 4.2], at: [0, 0.75, 0], bulb: 0.13, rc: '#f6efe0', two: ['和紙', '台', M('wood', '#5b3a28'), WOOD] }) };
  FORMS.oup = { kubi: CATALOG.oup }; for (const [p, o] of Object.entries({ tsutsu: { w: 0.12, d: 0.16, h: 0.15, aim: [0, 1, -0.12], rc: '#efece5' }, hira: { w: 0.2, d: 0.24, h: 0.046, aim: [0, 1, 0], rc: '#d6d7d9', m: 'metal' } })) { const a = upAt(p); FORMS.oup[p] = like('oup', { ...o, light: [a[1], 5], at: a, cones: [[a[0], a[2], a[1]]] }); }
}

// アーチランプの頭は、置き場所の外へ張り出す。部屋の外へ出たり、背の高い家具の中に入ったりしないかを見る。it がランプでなければ、ほかのランプの頭に当たらないかを見る
const headOf = (o, { defOf, TURN }) => { const [x, z, r] = defOf(o).arm, [dx, dz] = TURN[o.r](x, z); return [o.x + dx - r, o.x + dx + r, o.z + dz - r, o.z + dz + r]; };
return (it, S, G) => {
  const { defOf, area, hits, lowOf, tipOf } = G;
  const arm = defOf(it).arm, clash = (a, y, o) => o.id !== it.id && !o.wall && !defOf(o).rug && (defOf(o).ceil ? hits(a, area(o)) && lowOf(o) < 2.04 : tipOf(o) > y && hits(a, area(o)));
  if (arm) { const a = headOf(it, G); return a[0] >= -S.w / 2 && a[1] <= S.w / 2 && a[2] >= -S.d / 2 && a[3] <= S.d / 2 && !S.items.some(o => clash(a, arm[3], o)); }
  if (it.wall || defOf(it).rug) return true; return !S.items.some(o => defOf(o).arm && o.id !== it.id && hits(headOf(o, G), area(it)) && (defOf(it).ceil ? lowOf(it) < 2.04 : tipOf(it) > defOf(o).arm[3]));
};
})();
