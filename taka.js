// 天井までの窓(ktaka)。床から天井まである大きな窓で、長さ(it.len)を変えられる。同じ壁で並べたり重ねたりすると、切れ目のない1枚の窓に見える
// データは1つずつのまま。くっついている物をまとめて「続き」(run)とし、壁の穴、外の景色、わくは、続き全体で1つになるように作る
// pane: true の物だけがここを通る。game.js の中の物は G で受けとる(ita.js と同じ)
const makeTaka = G => {
  const { byId, defOf, clamp, snap, fits } = G, NEAR = 0.02, LEAST = 0.5, defs = {};
  const isPane = it => !!CATALOG[it.t].pane, lenOf = it => it.len ?? CATALOG[it.t].w, half = it => lenOf(it) / 2, sort = (a, b) => a - b;
  const def = it => defs[[it.t, it.pose, lenOf(it)].join()] ||= { ...(FORMS[it.t][it.pose] || CATALOG[it.t]), w: lenOf(it) };
  const wayOf = n => n === 's' || n === 'w' || G.isFace(n) && n.endsWith(':1') ? -1 : 1; // u が増える向きと、壁を見たときの右向きが同じなら 1
  // it とくっついている窓。a と b は続きのはし、list は左から順に [窓, 受け持つ所のはじめ, 終わり]。重なった所は、左の窓が受け持つ
  function run(it) {
    const all = G.S.items.filter(o => o.id !== it.id && o.wall === it.wall && isPane(o)); all.push(it); all.sort((p, q) => p.u - half(p) - q.u + half(q) || lenOf(p) - lenOf(q) || p.id - q.id);
    let now = null; for (const o of all) { const a = o.u - half(o), b = o.u + half(o); if (!now || a > now.b + NEAR) { if (now?.list.some(e => e[0].id === it.id)) break; now = { a, b: a, list: [] }; } now.list.push([o, now.b, Math.max(now.b, b)]); now.b = Math.max(now.b, b); }
    return now;
  }
  const mates = it => run(it).list.map(e => e[0]).filter(o => o.id !== it.id);
  const LOOK = ['pose', 'c', 'm', 'c2', 'm2', 'fog'], put = (to, from) => { let n = 0; for (const k of LOOK) if (to[k] !== from[k]) { n = 1; if (from[k] === undefined) delete to[k]; else to[k] = from[k]; } return n; };
  const pairs = () => { const s = new Set(); for (const a of G.S.items) if (isPane(a)) for (const o of mates(a)) s.add([a.id, o.id].sort(sort).join('-')); return s; };
  let known = new Set(), hold = null;
  const wallsOf = key => key === 'w' ? ['n', 's'] : ['w', 'e'];
  return {
    def, isPane, run, pair: (a, b) => isPane(a) && isPane(b) && a.wall === b.wall,
    // ほかの窓にすっかり隠れる置き方はできない(あとで選べなくなるため)
    clear: it => !isPane(it) || run(it).list.every(e => e[2] - e[1] > 0.1),
    // 壁の穴は、続きのいちばん左の窓のところで1つだけあける。[まん中, 幅] か null
    hole(it) { const r = run(it); return r.list[0][0].id === it.id ? [(r.a + r.b) / 2, r.b - r.a] : null; },
    // 形を作るときに渡す寸法。壁を見たときの右を + にした、横の位置。x: 窓のまん中 a, b: 受け持つ所 A, B: 続き全体
    spec(it) { const w = wayOf(it.wall), r = run(it), e = r.list.find(q => q[0].id === it.id), o = (p, q) => [p * w, q * w].sort(sort).map(v => +v.toFixed(4)), [a, b] = o(e[1], e[2]), [A, B] = o(r.a, r.b); return { x: it.u * w, a, b, A, B }; },
    key(it) { const s = this.spec(it); return [s.a - s.x, s.b - s.x, s.A - s.x, s.B - s.x, G.isFace(it.wall)].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(); },
    // 1つ動くと、つながっていた相手の形も変わる
    refresh(it) { for (const o of G.S.items) if (o.id !== it.id && isPane(o)) { const g = G.views.get(o.id); if (g && g.userData.pane !== this.key(o)) G.placeView(o); } },
    know() { known = pairs(); },
    // 操作が終わったとき。新しくつながった窓は、相手の色と種類にそろえる。つながっている窓は、1つ変えるとみんな変わる
    join() {
      const me = byId(G.selected); if (!me || !isPane(me) || !me.wall) return this.know(); const all = mates(me), fresh = all.find(o => !known.has([me.id, o.id].sort(sort).join('-'))), from = fresh || me; let n = 0;
      for (const o of [me, ...all]) if (o.id !== from.id && put(o, from)) { G.buildView(o); n++; } if (fresh) { G.showCard(); G.toast('窓が1枚につながりました'); } this.know();
    },
    read(it, i) { const l = Number.isFinite(i.len) ? i.len : CATALOG[it.t].w; it.len = snap(clamp(l, LEAST, 7), 0.125); },
    // 置く所をさがす。窓を選んでいるときは、そのとなりに続ける。なければ、ほかの窓とはなして置く
    place(it) {
      const me = byId(G.selected), next = me && me.id !== it.id && isPane(me) ? run(me) : null, walls = [...new Set([...G.faces(it), ...['n', 'w', 'e', 's'].filter(G.wallShown)])]; it.y = CATALOG[it.t].y;
      const lens = [...new Set([lenOf(it), 2, 1.5, 1, 0.75, LEAST])].filter(l => l <= lenOf(it));
      if (next) for (const len of lens) for (const u of [next.b + len / 2, next.a - len / 2]) { Object.assign(it, { wall: me.wall, u, len }); if (fits(it)) return true; }
      for (const len of lens) for (const n of walls) for (let i = 0; i < 60; i++) { Object.assign(it, { wall: n, u: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125, len }); if (fits(it) && !mates(it).length) return true; }
      return false;
    },
    longest: it => G.wallLen(it.wall),
    // 長さを変える。壁のはしか、となりの窓に付いているほうは動かさない。どちらも空いていれば両がわへ、つかえたら空いているほうへ伸びる
    span(it, len) {
      if (!hold) { const L = G.wallLen(it.wall) / 2, a = it.u - half(it), b = it.u + half(it), at = v => Math.abs(Math.abs(v) - L) < NEAR || mates(it).some(o => v > o.u - half(o) - NEAR && v < o.u + half(o) + NEAR); hold = { a, b, ends: [at(a), at(b)] }; }
      const { a, b, ends: [p, q] } = hold, was = { len: it.len, u: it.u }, ways = p && !q ? [0] : q && !p ? [1] : p ? [0, 1] : [null, 0, 1];
      for (let l = clamp(snap(len, 0.25), LEAST, this.longest(it)); l >= LEAST - 1e-6; l -= 0.25) for (const w of ways) { it.len = l; it.u = w === null ? (a + b) / 2 : w ? b - l / 2 : a + l / 2; G.keepIn(it); if (fits(it)) return true; }
      Object.assign(it, was); return false;
    },
    spanned() { hold = null; },
    // 部屋の広さを変えたとき。壁のはしに付いていた窓は、付いたままにする。はしからはしまでの窓は、一緒に伸び縮みする
    stretch(key, was, now) {
      const done = new Set(); for (const n of wallsOf(key)) for (const it of G.S.items.filter(o => isPane(o) && o.wall === n)) {
        if (done.has(it.id)) continue; const r = run(it), list = r.list.map(e => e[0]), l = r.a < -was / 2 + NEAR, m = r.b > was / 2 - NEAR; list.forEach(o => done.add(o.id)); if (!l && !m) continue;
        if (!(l && m)) { const by = (l ? -1 : 1) * (now - was) / 2; list.forEach(o => { o.u += by; }); continue; }
        const first = list[0], last = list.reduce((p, o) => o.u + half(o) > p.u + half(p) ? o : p); if (first === last) { first.len = now; first.u = 0; continue; }
        const e0 = first.u + half(first), e1 = last.u - half(last), l0 = Math.max(LEAST, e0 + now / 2), l1 = Math.max(LEAST, now / 2 - e1); Object.assign(first, { len: l0, u: l0 / 2 - now / 2 }); Object.assign(last, { len: l1, u: now / 2 - l1 / 2 });
      }
    },
  };
};
{
const H = 2.5, T = 0.042, SAN = 0.034, BAR_Y = 1.02, IRON = M('matte', '#2b2b2e'), RAIL = M('metal', '#c9ccd0'), ALUMI = ['#c9ccd0', '#2b2b2e', '#c9a262'], y0 = -H / 2, TOP = H / 2 - 0.006, IN = 0.002; // 上とはしの面が壁の面と重なってちらつかないように、少しだけ引っこめる
// 横に続く角材。はしの面は、続きのはしだけに付ける。壁の中での位置のまま模様をのせるので、となりの窓と木目もつながる
const beam = (key, s, a, b, y, h, z0, z1, ends) => cached(geoCache, ['taka', key, a, b, s.x, y, h, z0, z1, ends].join(), () => {
  const f = facets(), Y = y + h; f.quad([a, y, z1], [b, y, z1], [b, Y, z1], [a, Y, z1]); f.quad([b, y, z0], [a, y, z0], [a, Y, z0], [b, Y, z0]); f.quad([a, Y, z1], [b, Y, z1], [b, Y, z0], [a, Y, z0]); f.quad([a, y, z0], [b, y, z0], [b, y, z1], [a, y, z1]);
  if (ends) { f.quad([a, y, z0], [a, y, z1], [a, Y, z1], [a, Y, z0]); f.quad([b, y, z1], [b, y, z0], [b, Y, z0], [b, Y, z1]); } return f.done().translate(-s.x, 0, 0);
});
const post = (s, x, w, z0, z1) => cached(geoCache, ['takapost', x, w, s.x, z0, z1].join(), () => { const g = beam('p', s, x - w / 2, x + w / 2, y0, TOP - y0, z0, z1, true).clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); return g; }); // たての木目
// ガラス。シンプルの外の絵は、壁の高さと同じ幅で折り返しながら続ける。すりガラスは、続き全体で1枚の絵にする
const sheetOf = (s, z, fold) => cached(geoCache, ['takaglass', s.a, s.b, s.A, s.B, s.x, z, fold].join(), () => {
  const mid = (s.A + s.B) / 2, cut = [s.a, s.b]; if (fold) for (let i = -4; i <= 4; i++) { const x = mid + (i + 0.5) * H; if (x > s.a + 1e-4 && x < s.b - 1e-4) cut.push(x); } cut.sort((p, q) => p - q);
  const P = [], N = [], U = [], y = [y0 + 0.02, -y0 - 0.02], u = (x, i) => { if (!fold) return (x - s.A) / (s.B - s.A); const v = (x - mid) / H + 0.5 - i; return i % 2 ? 1 - v : v; };
  for (let k = 0; k + 1 < cut.length; k++) { const [a, b] = [cut[k], cut[k + 1]], i = Math.floor(((a + b) / 2 - mid) / H + 0.5); for (const [x, v] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { P.push(x - s.x, y[v], z); N.push(0, 0, 1); U.push(u(x, i), v); } }
  const g = new THREE.BufferGeometry(); for (const [n, a, c] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, c)); g.userData.flat = true; return g;
});
const takaWindow = k => {
  const s = k.pane || { x: 0, a: -1, b: 1, A: -1, B: 1 }, m = paint(k.c), pose = k.pose || 'ichi', [z0, z1] = REAL ? [k.through ? -0.06 : -0.118, 0.012] : [k.through ? -0.06 : 0, 0.058], g = REAL ? -0.045 : 0.031, L = s.a === s.A, R = s.b === s.B;
  k.add(sheetOf(s, g, !REAL && !k.fog), REAL ? GLASS : SKY, 0, 0, 0).castShadow = false;
  for (const y of [y0, TOP - T]) k.add(beam('b', s, s.a, s.b, y, T, z0, z1, false), m, 0, 0, 0);
  if (L) k.add(post(s, s.a + T / 2 + IN, T, z0, z1), m, 0, 0, 0); if (R) k.add(post(s, s.b - T / 2 - IN, T, z0, z1), m, 0, 0, 0);
  if (pose === 'ichi') return; const W = s.B - s.A, n = Math.max(1, Math.round(W / 0.95)), xs = Array.from({ length: n + 1 }, (_, i) => +(s.A + W * i / n).toFixed(4)), mine = x => x >= s.a - 1e-4 && (x < s.b - 1e-4 || R);
  for (const x of xs.slice(1, -1)) if (mine(x)) k.add(post(s, x, SAN, REAL ? g - 0.03 : g - 0.02, REAL ? g + 0.03 : g + 0.02), m, 0, 0, 0);
  if (pose !== 'tesuri') return; // 手すり。たての桟から、短い腕で受ける
  const q = k.sub(0, 0, 0), y = y0 + BAR_Y, z = (REAL ? 0.012 : 0.058) + 0.045, e = 0.03; q.g.userData.lone = true; q.rod([s.a - s.x + (L ? e : 0), y, z], [s.b - s.x - (R ? e : 0), y, z], 0.016, k.c2);
  for (const [i, x] of xs.entries()) if (mine(x)) { const X = x - s.x + (i ? i === n ? -e - 0.012 : 0 : e + 0.012); q.rod([X, y, z], [X, y, i && i < n ? g + 0.02 : z1 - 0.004], 0.008, k.c2); }
};
const icon = k => { k.pose ||= 'ichi'; takaWindow(k); };
joinCatalog({ ktaka: { group: 'wall', wall: true, onFloor: true, pane: true, hole: 0.03, name: '天井までの窓', w: 2, h: H, d: 0.12, y: H / 2, m: 'matte', rc: '#2b2b2e', forms: { ichi: ['1枚ガラス'], tate: ['たての桟'], tesuri: ['手すりつき'] }, build: takaWindow, icon } }, 'modern');
FORMS.ktaka = { ichi: CATALOG.ktaka, tate: { ...CATALOG.ktaka }, tesuri: { ...CATALOG.ktaka, two: ['わく', '手すり', RAIL, ALUMI] } };
}
