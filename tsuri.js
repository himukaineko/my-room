// キッチンの吊戸棚と換気扇。天井に付ける物(ceil)で、原点は天井の位置。下へ向かって組み立てる
// 扉は kitchen.js と country.js のキッチンとそろう。幅は、キッチン(1.75m)の上に、ふつうの幅(1.125m)と、換気扇か細め(0.625m)がちょうど並ぶ
// eave: 壁ぎわならすき間なく壁に付き、下げると上があく。壁がない所では、天井から棒で吊る(k.free)
{
  const H = 0.75, D = 0.375, FAN = 0.625, INOX = M('metal', '#b9bcbf'), GAP = M('matte', '#2b2927');
  const rods = (k, w, d) => { if (!k.free || k.len < 0.02) return; for (const x of [-1, 1]) for (const z of [-1, 1]) { const X = x * (w / 2 - 0.06), Z = z * (d / 2 - 0.06); k.cyl(0.007, 0.007, +(k.len + 0.004).toFixed(3), X, -k.len - 0.002, Z, STEEL); k.cyl(0.02, 0.022, 0.008, X, -0.008, Z, STEEL); k.cyl(0.016, 0.014, 0.008, X, -k.len, Z, STEEL); } };
  const cabinet = k => {
    const W = ['hoso', 'chosoi'].includes(k.pose) ? FAN : 1.125, body = shade(k.c, REAL ? -0.05 : -0.04), b = k.sub(0, -k.len - H, 0), f = b.sub(0, 0, D / 2 - 0.295); rods(k, W, D); // f: 扉の面をキッチンの約束(z = 0.249)に合わせた台
    if (k.pose === 'miseru') return openShelf(k, b, W, body);
    if (k.pose === 'country' || k.pose === 'chosoi') return country(b, W);
    b.box(W - 0.004, H - 0.012, D - 0.046, 0, 0.012, -0.023, body, 0.003); b.box(W - 0.004, 0.014, D - 0.03, 0, 0, -0.015, k.c2, 0.003); f.box(W - 0.03, H - 0.03, 0.004, 0, 0.018, 0.2415, GAP, 0.001);
    const n = W < 1 ? 2 : 3, w = (W - 0.006) / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, s = i ? -1 : 1; kitchenFront(f, w, H - 0.018, x, 0.016); barHandle(f, x + s * (w / 2 - 0.034), 0.13, 0.291, 0.17, true); }
  };
  // 見せる棚。上の段にグラスとびん、下の段に食器
  const openShelf = (k, b, W, body) => {
    const d = D - 0.012, C = M('gloss', '#f1ede4'), B = M('gloss', '#6f8797'), T = 0.022, mid = 0.385; for (const s of [-1, 1]) b.box(T, H, d, s * (W - T) / 2, 0, 0, body, 0.003); b.box(W - T * 2 + 0.002, T, d, 0, H - T, 0, body, 0.003);
    for (const y of [0.004, mid]) b.box(W - T * 2 + 0.002, T, d - 0.004, 0, y, 0, k.c2, 0.003);
    if (!k.free) b.box(W - T * 2 + 0.002, H - T, 0.05, 0, 0.004, -d / 2 + 0.025, body, 0.001); // 背板。天井のふちの木が突きぬけないよう、厚くする
    const y = 0.026, Y = mid + T; plateStack(b, -0.4, y, 0.01, 0.12, 9, C); plateStack(b, -0.4, y + 0.0825, 0.01, 0.088, 6, B); bowl(b, -0.4, y + 0.139, 0.01, 0.064, C);
    for (let i = 0; i < 4; i++) bowl(b, -0.17, y + i * 0.028, 0.02, 0.08, i % 2 ? B : C);
    for (let i = 0; i < 4; i++) mugAt(b, 0.025 + i * 0.125, y, i % 2 ? -0.05 : 0.07, i % 3 === 1 ? B : C); mugAt(b, 0.025, y + 0.071, 0.07, B);
    const R = M('rattan', '#c9a06a'); b.box(0.26, 0.15, 0.24, -0.38, Y, 0, R, 0.02); b.box(0.275, 0.02, 0.255, -0.38, Y + 0.14, 0, shade(R, -0.08), 0.01); b.box(0.235, 0.003, 0.215, -0.38, Y + 0.1595, 0, M('fabric', '#e9e2d2'), 0.001);
    [['#e9dcc0', 0.2], ['#a5673a', 0.17], ['#7a4a2e', 0.2], ['#d9c07f', 0.17], ['#b5563c', 0.17]].forEach(([c, h], i) => jar(b, -0.16 + i * 0.112, Y, i % 2 ? -0.035 : 0.045, 0.046, h, M('concrete', c), M('wood', '#b98a58')));
    b.lathe([[0.001, 0], [0.036, 0.001], [0.05, 0.03], [0.052, 0.07], [0.036, 0.115], [0.019, 0.14], [0.018, 0.165], [0.024, 0.176]], B, 0.45, Y, 0.0);
  };
  // カントリー。鏡板の扉の下に、びんを並べる低い段
  const country = (b, W) => {
    const s0 = 0.185, h = H - s0 - 0.04; b.box(W - 0.02, H - s0, D - 0.05, 0, s0, -0.025, b.c, 0.004); for (const s of [-1, 1]) b.box(0.03, s0 + 0.01, D - 0.05, s * (W / 2 - 0.025), 0, -0.025, b.c, 0.004);
    b.box(W - 0.02, s0, 0.014, 0, 0.003, -D / 2 + 0.008, b.c, 0.002); b.box(W - 0.004, 0.024, D - 0.03, 0, 0, -0.015, b.c2, 0.005); b.box(W, 0.036, D, 0, H - 0.036, 0, b.c2, 0.01);
    const n = W < 1 ? 2 : 3, w = (W - 0.05) / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; b.panel(w - 0.008, h - 0.004, x, s0 + 0.002, D / 2 - 0.04, b.c); b.ball(0.014, x + (i ? -1 : 1) * (w / 2 - 0.028), s0 + 0.09, D / 2 - 0.006, IRON); }
    b.rod([-W / 2 + 0.03, 0.05, D / 2 - 0.05], [W / 2 - 0.03, 0.05, D / 2 - 0.05], 0.0045, BRASS); const y = 0.024, P = M('wood', '#b98a58');
    if (W < 1) { ['#5f7a48', '#a8372c', '#e9dcc0'].forEach((c, i) => jar(b, -0.22 + i * 0.098, y, 0.045, 0.038, 0.115, M('concrete', c), P)); for (let i = 0; i < 2; i++) mugAt(b, 0.095 + i * 0.115, y, 0.05, [M('gloss', '#8fa6a6'), CHINA][i]); return; }
    ['#a8372c', '#c99a3a', '#5f7a48', '#7a4a2e', '#e9dcc0'].forEach((c, i) => jar(b, -0.46 + i * 0.098, y, 0.045, 0.038, 0.115, M('concrete', c), P)); for (let i = 0; i < 4; i++) mugAt(b, 0.09 + i * 0.115, y, 0.05, [CHINA, M('gloss', '#8fa6a6'), CHINA, M('gloss', '#c98f7a')][i]);
  };
  // 換気扇。しっくいのように、すそが広がるフード
  const hood = k => {
    const b = k.sub(0, -k.len - H, 0), W = FAN - 0.015, d = 0.5, back = -d / 2 + 0.002, y0 = 0.066, y1 = 0.47, duct = 0.115, N = 22, free = !!k.free;
    const at = t => { const e = (1 - t) ** 2.5, z = free ? 0.105 + e * (d / 2 - 0.013 - 0.105) : 0; return [y0 + t * (y1 - y0), duct + e * (W / 2 - 0.012 - duct), free ? -z : back, free ? z : -0.035 + e * (d / 2 - 0.013 + 0.035)]; };
    const rings = Array.from({ length: N + 1 }, (_, i) => at(i / N)); b.add(loftGeo('hood' + free, rings, 9), paint(k.c), 0, 0, 0);
    const [, , za, zb] = rings[N], zm = (za + zb) / 2, dz = zb - za, top = H + k.len - y1; b.add(loftGeo('duct' + free + top.toFixed(3), [[y1 - 0.004, duct, za, zb], [y1 + top, duct, za, zb]], 9), paint(k.c), 0, 0, 0);
    b.box(duct * 2 + 0.014, 0.016, dz + (free ? 0.014 : 0.007), 0, y1 - 0.004, zm + (free ? 0 : 0.0035), k.c2, 0.004); b.box(duct * 2 + 0.03, 0.02, dz + (free ? 0.03 : 0.015), 0, y1 + top - 0.02, zm + (free ? 0 : 0.0075), k.c, 0.004);
    // すその帯。下から見ると、フィルターと明かりがある
    const t = 0.02, band = 0.07; for (const s of [-1, 1]) { b.box(t, band, d - 0.004, s * (W - t) / 2, 0, 0, k.c2, 0.004); b.box(W, band, t, 0, 0, s * (d / 2 - 0.002 - t / 2), k.c2, 0.004); }
    b.box(W - 0.03, 0.006, d - 0.03, 0, 0.05, 0, INOX, 0.001); for (const s of [-1, 1]) { b.box(0.235, 0.008, 0.3, s * 0.124, 0.043, -0.055, M('metal', '#8f9296'), 0.003); for (let i = 0; i < 9; i++) b.box(0.21, 0.004, 0.012, s * 0.124, 0.0405, -0.175 + i * 0.03, GAP, 0.001).castShadow = false; b.cyl(0.034, 0.034, 0.006, s * 0.17, 0.045, 0.165, STEEL); const l = b.glow(b.cyl(0.026, 0.026, 0.004, s * 0.17, 0.0425, 0.165, M('gloss', '#f6f3ec')), '#ffe2b0', 2.2); l.castShadow = false; }
    // 手前の細いバーと、ふきん掛けのフック
    const z = d / 2 + 0.022, r = 0.0052; b.rod([-W / 2 + 0.05, 0.03, z], [W / 2 - 0.05, 0.03, z], r, k.c2); for (const s of [-1, 1]) { b.ball(0.0085, s * (W / 2 - 0.05), 0.03, z, k.c2); b.rod([s * (W / 2 - 0.09), 0.03, d / 2 - 0.006], [s * (W / 2 - 0.09), 0.03, z], 0.0042, k.c2); }
  };
  const forms = { tobira: ['とびら'], miseru: ['見せる棚'], hoso: ['細め'], country: ['カントリー'], chosoi: ['カントリー・細め'], fan: ['換気扇'] };
  joinCatalog({ ktsuri: { group: 'store', name: '吊戸棚', ceil: true, eave: true, least: 0, mixed: true, tinted: true, hit: true, len: 0, w: 1.125, d: D, h: H, m: 'matte', rc: '#5c6656', two: ['扉', '底板', WHITE, WOOD], forms, build: cabinet } }, 'modern');
  CATALOG.ktsuri.pal = FABRIC; const like = o => ({ ...CATALOG.ktsuri, ...o, ...(o.rc ? { pal: [o.rc, ...FABRIC] } : {}) });
  FORMS.ktsuri = { tobira: CATALOG.ktsuri, miseru: like({ two: ['外わく', '棚板', WHITE, WOOD] }), hoso: like({ w: FAN }), country: like({ m: 'shabby', rc: '#e6e0d2', two: ['扉', '棚板', PINE, WOOD] }), chosoi: like({ w: FAN, m: 'shabby', rc: '#e6e0d2', two: ['扉', '棚板', PINE, WOOD] }),
    fan: like({ w: FAN, d: 0.55, rc: '#efeae0', two: ['フード', 'ふち', BRASS, WOOD], light: [H + 0.06, 1.8], bulb: 0.05, build: k => { const s = k.sub(0, 0, -0.025); s.len = k.len; s.free = k.free; hood(s); } }) };
}
// 吊戸棚の下に付けるフラット換気扇。it.hood が付ける所(l 左 c まん中 r 右)。付いている間は、高さと明かりのある設定に変わる。種類の「換気扇」には付かない
const HOODS = { l: -0.25, c: 0, r: 0.25 }, hoodDefs = {}, hoodDef = (() => {
  const T = 0.062, W = 0.6, deep = 0.5, INOX = M('metal', '#b9bcbf'), DARK = M('matte', '#232325');
  const flat = (k, H, x) => {
    const b = k.sub(x, -k.len - H - T, -0.1875 + deep / 2), f = deep / 2; // b の奥のはしが、吊戸棚の背中
    b.box(W - 0.05, T - 0.024, 0.34, 0, 0.026, -0.072, shade(k.c3, -0.06), 0.003); b.box(W, 0.026, deep, 0, 0.006, 0, k.c3, 0.006); // 棚につながる箱と、薄い本体
    b.box(W - 0.03, 0.004, deep - 0.03, 0, 0.0035, 0, DARK, 0.001); b.box(W - 0.075, 0.007, 0.375, 0, 0, -0.035, INOX, 0.003); // 下の整流板。まわりのすき間から吸いこむ
    b.glow(b.box(0.3, 0.004, 0.024, 0, 0.001, 0.195, M('gloss', '#f6f3ec'), 0.0015), '#ffe9c8', 2).castShadow = false;
    for (let i = 0; i < 4; i++) b.disc(0.0048, 0.003, 0.17 + i * 0.024, 0.019, f + 0.0006, DARK).castShadow = false; b.glow(b.disc(0.0022, 0.003, 0.148, 0.019, f + 0.0006, M('gloss', '#8fd0a0')), '#a8f0b8', 1.5).castShadow = false;
  };
  return i => {
    const base = CATALOG[i.t]; if (!base?.eave || !Object.hasOwn(HOODS, i.hood) || i.pose === 'fan') return null;
    const pose = Object.hasOwn(FORMS[i.t], i.pose) ? i.pose : 'tobira', d = FORMS[i.t][pose], x = d.w < 1 ? 0 : HOODS[i.hood];
    return hoodDefs[pose + x] ||= { ...d, h: d.h + T, three: ['フラット換気扇', M('metal', '#c6c9cc'), FABRIC], light: [d.h + T + 0.05, 1.8], lampAt: [x, 0.08], bulb: 0.05, build: k => { d.build(k); flat(k, d.h, x); } };
  };
})();
// 置き場所のしくみ。game.js の中の物は G で受けとる
const makeEave = G => {
  const { defOf, area, hits, fits, keepIn } = G, MATES = ['kitchen', 'ckitchen', 'kunit'], isFan = it => it.pose === 'fan';
  // 背中が、部屋の壁か仕切り壁に付いているか
  const backed = it => { const a = area(it), S = G.S, W = S.w / 2, D = S.d / 2, e = 0.03, strip = [[a[0], a[1], a[2] - e, a[2]], [a[0] - e, a[0], a[2], a[3]], [a[0], a[1], a[3], a[3] + e], [a[1], a[1] + e, a[2], a[3]]][it.r]; return strip[0] < -W || strip[1] > W || strip[2] < -D || strip[3] > D || S.items.some(o => defOf(o).kabe && hits(strip, area(o), 0.004)); };
  // キッチン m の、まん中から u の所の真上。奥のはしをそろえる
  const put = (it, m, u) => { const [x, z] = TURN[m.r](u, (defOf(it).d - defOf(m).d) / 2); Object.assign(it, { x: m.x + x, z: m.z + z, r: m.r }); keepIn(it); return fits(it); };
  // コンロの位置。キッチンに付いた物か、上に置いたコンロ
  const hobs = m => { const d = defOf(m), list = d.hob ? [d.hob[0]] : []; for (const o of G.S.items) if (o.p === m.id && o.t === 'khob') list.push(TURN[(4 - m.r) % 4](o.x - m.x, o.z - m.z)[0]); return list; };
  // 壁の窓や絵を隠さないか
  const clear = it => { const f = area(it), n = 'nwse'[it.r], S = G.S, x = it.r % 2 ? 2 : 0, low = G.lowOf(it); return !S.items.some(o => o.wall === n && o.u + defOf(o).w / 2 > f[x] + 0.02 && o.u - defOf(o).w / 2 < f[x + 1] - 0.02 && o.y + defOf(o).h / 2 > low + 0.02); };
  const over = it => {
    const was = { ...it }, mates = G.S.items.filter(o => MATES.includes(o.t)).sort((a, b) => MATES.indexOf(a.t) - MATES.indexOf(b.t)), w = defOf(it).w;
    for (const want of [true, false]) for (const m of isFan(it) ? [...mates].sort((a, b) => !!hobs(b).length - !!hobs(a).length) : mates) {
      const half = defOf(m).w / 2, room = Math.max(0, half - w / 2), hot = hobs(m), us = []; if (isFan(it)) us.push(...hot); if (!isFan(it) || !hot.length) for (let u = -room; u <= room + 1e-6; u += 0.0625) us.push(u);
      const near = u => hot.some(h => Math.abs(h - u) < (w + 0.625) / 2 - 0.01); if (!isFan(it)) us.sort((a, b) => near(a) - near(b)); // コンロの上は、換気扇のためにあけておく
      for (const u of us) if (put(it, m, u) && (!want || clear(it))) return m;
    }
    for (const k in it) delete it[k]; Object.assign(it, was); return null;
  };
  // キッチンがないとき。窓や絵のない壁ぎわ
  const along = it => {
    const was = { ...it }, S = G.S; for (const [n, r] of [['n', 0], ['w', 1], ['e', 3], ['s', 2]]) { if (!G.wallShown(n)) continue; it.r = r; const L = r % 2 ? S.d : S.w;
      for (let i = 0; i < 60; i++) { const u = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125; if (Math.abs(u) > L / 2) break; it.x = n === 'w' ? -9 : n === 'e' ? 9 : u; it.z = n === 'n' ? -9 : n === 's' ? 9 : u; keepIn(it); if (fits(it) && clear(it)) return true; } }
    for (const k in it) delete it[k]; Object.assign(it, was); return false;
  };
  return {
    // カードの列。フラット換気扇を付ける所
    chips: it => isFan(it) ? null : [['', 'フラット換気扇なし'], ...defOf(it).w < 1 ? [['c', 'フラット換気扇つき']] : [['l', '左に付ける'], ['c', 'まん中に付ける'], ['r', '右に付ける']]],
    // 付ける、外す。下の物に当たるときは、上げられる分だけ吊戸棚を上げる
    setHood(it, v) { const old = { ...it }; if (v) { it.hood = v; it.lit ??= true; while (!fits(it) && it.len > 0) it.len = Math.max(0, +(it.len - 0.05).toFixed(2)); if (!fits(it)) { for (const k in it) delete it[k]; Object.assign(it, old); return false; } } else for (const k of ['hood', 'lit', 'lc', 'c3', 'm3']) delete it[k]; return true; },
    free: it => !backed(it), over, along,
    // 足したとき。キッチンの真上に、色をそろえて置く。picked: 一覧で種類を選んだ
    join(it, picked) {
      const mate = G.S.items.find(o => MATES.includes(o.t)); if (!mate) return false; const rustic = m => m.t === 'ckitchen' || m.pose === 'country', old = { ...it }; if (!picked && rustic(mate)) it.pose = 'country';
      let m = over(it); if (!m && !picked) { it.pose = it.pose === 'country' ? 'chosoi' : 'hoso'; m = over(it); } // 残りが細い幅なら、細めを付ける
      if (!m) { for (const k in it) delete it[k]; Object.assign(it, old); return false; }
      if (rustic(m) ? ['country', 'chosoi', 'fan'].includes(it.pose) : !['country', 'chosoi', 'fan'].includes(it.pose)) { const d = defOf(m), a = G.partOf(d, m, 0), b = G.partOf(d, m, 1); it.c = a.c; for (const [q, n, km, kc] of [[a, 0, 'm'], [b, 1, 'm2', 'c2']]) { const own = G.partOf(defOf(it), it, n); if (kc && q.c !== own.c) it[kc] = q.c; if (q.m && q.m !== own.m) it[km] = q.m; } }
      return true;
    },
    // 種類を変えたとき。奥行きが変わっても、背中の位置はそのまま。換気扇は、近くにコンロがあれば、その真上へ寄せる
    reshape(it, old) { if (isFan(it)) for (const k of ['hood', 'c3', 'm3']) delete it[k]; else if (it.hood && defOf(it).w < 1) it.hood = 'c'; const [x, z] = TURN[it.r](0, (defOf(it).d - old.d) / 2); it.x += x; it.z += z; if (!isFan(it)) return; const was = { ...it }; for (const m of G.S.items.filter(o => MATES.includes(o.t))) for (const u of hobs(m)) { const ok = put(it, m, u); if (ok && Math.hypot(it.x - was.x, it.z - was.z) < 1.3) return; Object.assign(it, was); } },
  };
};
