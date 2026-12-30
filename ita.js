// カウンター板。壁にも、家具の横や前にも付けられる板。長さ(it.len)、奥行き(it.dep)、高さ(it.y)を変えられる
// 付くしくみは stick.js、置ける上の面は steps。ita: true の物だけがここを通る。原点は、板の厚みのまん中で、背中のふち
// it.y は板の厚みのまん中の高さ。画面に出す「高さ」は、上の面(it.y + ITA_T / 2)
const ITA_T = 0.036;
const makeIta = G => {
  const { byId, defOf, clamp, snap, hits, area, fits, kids, placeView } = G, T = ITA_T, Q = 0.0625, defs = {};
  const isIta = it => !!CATALOG[it.t].ita, lenOf = it => it.len ?? 1.25, depOf = it => it.dep ?? 0.375;
  const def = it => { const w = lenOf(it), d = depOf(it), base = FORMS[it.t][it.pose] || CATALOG[it.t]; return defs[[it.pose, w, d].join()] ||= { ...base, w, d, steps: [[w, d, 0, d / 2, T / 2, undefined, true]], pins: [[-0.36 * w, 0], [0, 0], [0.36 * w, 0]] }; };
  const topOf = o => { const d = defOf(o); return typeof d.top === 'number' ? d.top : d.h; }, wide = (o, side) => side % 2 ? defOf(o).d : defOf(o).w;
  // 部屋の中で、板がある場所
  const boxOf = it => { const f = G.frameOf(it), d = defOf(it), [ox, oz] = TURN[f.r](0, d.d), [tx, tz] = TURN[f.r](d.w / 2, 0).map(Math.abs); return { a: [f.x - tx + Math.min(0, ox), f.x + tx + Math.max(0, ox), f.z - tz + Math.min(0, oz), f.z + tz + Math.max(0, oz)], y0: f.y - T / 2, y1: f.y + T / 2 }; };
  // 板 b と、ほかの物 o がぶつかるか。板の下に入る物と、いすは、重なってよい
  function clash(b, o, box = boxOf(b)) {
    if (o.id === b.id || o.id === b.on || o.id === parseInt(b.wall)) return false; const d = defOf(o);
    if (d.ita) { const q = boxOf(o); return q.y0 < box.y1 - 0.004 && box.y0 < q.y1 - 0.004 && hits(box.a, q.a); }
    if (d.wall || d.ceil || d.rug || Object.hasOwn(G.TUCK, o.t)) return false;
    for (let p = o; p.p; p = byId(p.p)) if (p.p === b.id) return false;
    return G.tipOf(o) > box.y0 + 0.004 && (o.p ? G.baseOf(o) : 0) < box.y1 - 0.004 && hits(box.a, area(o), o.p ? 0.06 : 0.012);
  }
  const clear = it => { const box = boxOf(it); return !G.S.items.some(o => clash(it, o, box)); };
  const blocks = o => G.S.items.some(b => isIta(b) && clash(b, o));
  const host = it => G.S.items.filter(b => isIta(b) && (b.on === it.id || parseInt(b.wall) === it.id));
  const okAll = it => fits(it) && kids(it).every(fits);
  // ---- 角でくっついた板。2枚のまま、形だけ斜めに合わせて、1枚に見せる ----
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], SAME = 0.003, NEAR = 0.02;
  const lineOf = it => { const f = G.frameOf(it); return { f, R: TURN[f.r](1, 0), N: TURN[f.r](0, 1), w: lenOf(it), d: depOf(it) }; };
  // 直角に向き合う2枚の、背中の線が交わる角。x は板のまん中から角まで、s は角がある側(右が1)、g は板のはしから角までの、あき
  function meet(a, b) {
    const A = lineOf(a), B = lineOf(b); if (Math.abs(dot(A.R, B.R)) > 0.5) return null; const v = [B.f.x - A.f.x, B.f.z - A.f.z], xa = dot(v, A.R), xb = -dot(v, B.R), sa = Math.sign(xa) || 1, sb = Math.sign(xb) || 1, p = -sb * dot(B.R, A.N), q = -sa * dot(A.R, B.N);
    return p * q <= 0 ? null : { inner: p > 0, a: { x: xa, s: sa, g: Math.abs(xa) - A.w / 2, d: A.d }, b: { x: xb, s: sb, g: Math.abs(xb) - B.w / 2, d: B.d }, A, B };
  }
  // 出っぱった角(家具の角)で、2枚の間にできる四角。壁や物があれば、つながない
  function roomy(a, b, m) {
    const { f, R, N } = m.A, x = f.x + R[0] * m.a.x, z = f.z + R[1] * m.a.x, X = x + N[0] * m.a.d + m.B.N[0] * m.b.d, Z = z + N[1] * m.a.d + m.B.N[1] * m.b.d, box = { a: [Math.min(x, X), Math.max(x, X), Math.min(z, Z), Math.max(z, Z)], y0: f.y - T / 2, y1: f.y + T / 2 };
    return box.a[0] > -G.S.w / 2 - 0.01 && box.a[1] < G.S.w / 2 + 0.01 && box.a[2] > -G.S.d / 2 - 0.01 && box.a[3] < G.S.d / 2 + 0.01 && !G.S.items.some(o => o.id !== b.id && o.id !== b.on && clash(a, o, box));
  }
  const alike = (a, b) => (a.pose === 'mimi') === (b.pose === 'mimi');
  function joint(a, b) {
    if (a.id === b.id || Math.abs(a.y - b.y) > SAME) return null; const m = meet(a, b); if (!m) return null; const is = (v, t) => Math.abs(v - t) < NEAR;
    return m.inner ? is(m.a.g, 0) && is(m.b.g, m.a.d) || is(m.b.g, 0) && is(m.a.g, m.b.d) ? m : null : is(m.a.g, 0) && is(m.b.g, 0) && roomy(a, b, m) ? m : null;
  }
  const jointsOf = it => it.wall || it.on ? G.S.items.filter(o => isIta(o) && o.id !== it.id).map(o => [o, joint(it, o)]).filter(e => e[1]) : [];
  const mates = it => { const all = [it]; for (const a of all) for (const [o] of jointsOf(a)) if (!all.some(q => q.id === o.id)) all.push(o); return all.slice(1); };
  // 形を作るときに渡す、左右のはしの角。[背中の x, 前の x, 前の角が内がわか, あしを持つほうか]
  const endsOf = it => { const e = [null, null]; if (G.S.items.includes(it)) for (const [o, m] of jointsOf(it)) if (alike(it, o)) e[m.a.s > 0 ? 1 : 0] ||= [m.a.x, m.a.x - (m.inner ? 1 : -1) * m.a.s * m.b.d, m.inner, it.id < o.id].map(v => typeof v === 'number' ? +v.toFixed(4) : v); return e; };
  // u が増える向きと、部屋の中の右向きが同じなら 1
  const wayOf = it => { const f = G.frameOf(it), u = it.u; it.u = u + 0.1; const h = G.frameOf(it); it.u = u; return Math.sign(dot([h.x - f.x, h.z - f.z], TURN[f.r](1, 0))) || 1; };
  const stretch = (it, s, by) => { const way = wayOf(it); it.len = lenOf(it) + by; it.u += s * way * by / 2; }; // s の側のはしだけを動かす
  // 動かしているとき、角の近くなら、もう1枚にぴったり合わせる
  function toCorner(it) {
    G.keepIn(it); const ends = [];
    for (const o of G.S.items) { if (!isIta(o) || o.id === it.id || Math.abs(o.y - it.y) > 0.12) continue; const m = meet(it, o); if (!m?.inner || m.b.g < -NEAR) continue; const want = m.b.g < m.a.d - NEAR ? m.b.d : m.b.g < m.a.d + 0.13 ? 0 : null; if (want !== null && m.a.g < want + 0.2) ends.push({ s: m.a.s, x: m.a.x, want, off: Math.abs(m.a.g - want), y: o.y }); }
    if (!ends.length) return; const e = ends.sort((a, b) => a.off - b.off)[0], other = ends.find(q => q.s !== e.s && Math.abs(q.y - e.y) < SAME), f = G.frameOf(it), way = wayOf(it), W = G.wallLen(it.wall) / 2;
    const at = Math.abs(e.x) - e.want, far = other ? Math.abs(other.x) - other.want : W + e.s * way * it.u, room = at + far; if (room < 0.25) return; // 角のはしから、反対がわのはしまで
    const mid = it.u, len = Math.min(lenOf(it), room), full = other && room - len < 0.2 ? room : len; it.len = +full.toFixed(4); it.u = +(mid + e.s * way * (at - full / 2)).toFixed(4); it.y = e.y;
  }
  const LOOK = ['pose', 'c', 'm', 'c2', 'm2'], put = (to, from) => { let n = 0; for (const k of LOOK) if (to[k] !== from[k]) { n = 1; if (from[k] === undefined) delete to[k]; else to[k] = from[k]; } return n; };
  const spot = it => [it.wall, it.on, it.side, it.u, it.y, it.len, it.dep].join(), pairs = () => { const l = []; for (const a of G.S.items) if (isIta(a)) for (const [o] of jointsOf(a)) if (a.id < o.id) l.push([a, o]); return l; };
  let known = new Set(), spots = new Map(); const know = () => { known = new Set(pairs().map(([a, b]) => a.id + '-' + b.id)); spots = new Map(G.S.items.filter(isIta).map(i => [i.id, spot(i)])); };
  let hold = null; // 長さなどを変えはじめたときの、もとの板
  return {
    know, joined: (a, b) => !!joint(a, b),
    // 操作が終わったとき。動かした板が角に来ていたら、相手のはしを角まで伸ばし、色と種類をそろえる
    join() {
      const me = byId(G.selected); if (!me || !isIta(me)) return know(); let made = false;
      if (spots.get(me.id) !== spot(me)) for (const o of G.S.items.filter(o => isIta(o) && o.id !== me.id && Math.abs(o.y - me.y) < SAME)) {
        const m = meet(me, o); if (!m || joint(me, o)) continue; const flush = Math.abs(m.a.g) < NEAR, by = m.inner ? flush ? m.b.g - m.a.d : Math.abs(m.a.g - m.b.d) < NEAR ? m.b.g : 0 : flush ? m.b.g : 0;
        if (by < 0.001 || by > (m.inner && !flush ? m.a.d : 0.13) + NEAR) continue; const old = { ...o }; stretch(o, m.b.s, by); if (okAll(o) && okAll(me) && joint(me, o)) placeView(o); else Object.assign(o, old);
      }
      const now = jointsOf(me), fresh = now.find(([o]) => !known.has([me.id, o.id].sort((a, b) => a - b).join('-'))), from = fresh ? fresh[0] : me; made = !!fresh;
      const all = [me, ...mates(me)]; for (const o of all) if (o.id !== from.id && put(o, from)) G.buildView(o); if (made) { placeView(me); G.showCard(); G.toast('カウンター板が、角でつながりました'); } know();
    },
    // 1枚動くと、つながっていた相手の形も変わる
    refresh(it) { for (const o of G.S.items) if (o.id !== it.id && isIta(o)) { const g = G.views.get(o.id); if (g && g.userData.ita !== this.key(o)) placeView(o); } },
    def, isIta, clear, blocks, topOf,
    key: it => [lenOf(it), depOf(it), it.on ? 1 : 0, it.pose === 'ashi' ? +it.y.toFixed(3) : '', JSON.stringify(endsOf(it))].join(), // 変わったら、形を作り直す
    spec: it => ({ w: lenOf(it), d: depOf(it), top: (it.y ?? 0.85 - T / 2) + T / 2, on: !!it.on, ends: endsOf(it) }),
    read(it, i) { const n = (v, a, b, d) => Number.isFinite(v) ? clamp(v, a, b) : d; it.len = n(i.len, 0.25, 7, 1.25); it.dep = n(i.dep, 0.125, 1.25, 0.375); },
    riders: it => host(it).every(okAll), // 付いている板と、その上の物が、そのまま使えるか
    ride(it) { const l = host(it).filter(b => b.on && kids(b).length).map(b => [b, G.frameOf(b)]); return () => l.forEach(([b, was]) => G.carry(b, was)); },
    // 足したときや、行き場がなくなったとき。まず使いやすい高さで、長さを変えながらさがす
    place(it) {
      const len = lenOf(it), y = it.y ?? CATALOG[it.t].y; it.dep = depOf(it); delete it.on; delete it.side;
      const mine = byId(G.selected); if (mine && isIta(mine) && mine.id !== it.id && this.beside(it, mine)) return true;
      for (const h of [...new Set([y, CATALOG[it.t].y, 0.7, 1.1, 1.4, 1.75])]) for (const l of [...new Set([len, 1.25, 1, 0.75, 0.5])].filter(l => l <= len)) for (const n of [...G.faces(it), ...['n', 'w', 'e', 's'].filter(G.wallShown)]) for (let i = 0; i < 60; i++) {
        Object.assign(it, { wall: n, y: h, len: l, u: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125 }); if (fits(it)) return true; }
      it.len = len; return false;
    },
    // 選んでいる板の、角のとなりに付ける
    beside(it, m) {
      const old = { ...it }, back = () => { for (const k in it) delete it[k]; Object.assign(it, old); return false; };
      if (m.on) { const o = byId(m.on); for (const q of [1, 3]) { const side = (m.side + q) % 4, W = wide(o, side), s = q === 1 ? -1 : 1; if (Math.abs(m.u - s * -1 * (wide(o, m.side) - lenOf(m)) / 2) > NEAR || W < 0.25) continue; const len = Math.min(lenOf(old), W); Object.assign(it, { on: o.id, side, len, u: s * (W - len) / 2, y: m.y }); delete it.wall; if (fits(it) && joint(it, m)) return true; } return back(); }
      if (G.wallLen(m.wall) === undefined || !'nesw'.includes(m.wall)) return false; const full = lenOf(it);
      for (const n of { n: 'we', s: 'we', w: 'ns', e: 'ns' }[m.wall]) if (G.wallShown(n)) for (const len of [...new Set([full, 1, 0.75, 0.5])].filter(l => l <= full)) {
        Object.assign(it, { wall: n, len, u: 0, y: m.y }); const c = meet(it, m); if (!c?.inner || Math.abs(c.b.g) > 0.13 + NEAR) break; it.u = c.a.s * wayOf(it) * (Math.abs(c.a.x) - c.b.d - len / 2); if (fits(it)) return true; }
      return back();
    },
    // 家具の側面に付ける。上の面がそろう高さをいちばんに選ぶ
    near(it, o, side, u, y, far, fitsOn, keep) {
      const was = { ...it }, W = wide(o, side), full = G.drag?.from?.id === it.id ? G.drag.from.len : lenOf(it), top = topOf(o) - T / 2; if (W < 0.25) return false;
      delete it.wall; Object.assign(it, { on: o.id, side, len: Math.min(full, W) }); const n = Math.floor(far / Q + 1e-6), ys = [top];
      for (let j = -n; j <= n; j++) ys.push(snap(y + T / 2, Q) - T / 2 + j * Q); const list = ys.filter(v => v <= top + 1e-6 && Math.abs(v - y) <= far + 0.03).map(v => [Math.abs(v - y) - (v === top ? 0.16 : 0), v]).sort((a, b) => a[0] - b[0]);
      for (const s of [1, -1]) { const flush = s * (W - it.len) / 2; if (Math.abs(flush - u) > 0.15) continue; for (const b of G.S.items) if (isIta(b) && b.id !== it.id && b.on === o.id && b.side !== side && Math.abs(b.y - y) < far + 0.03) { Object.assign(it, { u: flush, y: b.y }); if (fitsOn(it) && joint(it, b)) return true; } } // となりの面の板と、家具の角でつなぐ
      for (const [, v] of list) for (let i = 0; i <= n * 2; i++) { it.u = snap(u, Q) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Q; it.y = v; keep(it); if (fitsOn(it)) return true; }
      for (const k in it) delete it[k]; Object.assign(it, was); return false;
    },
    // つかんで壁の上を動かしているとき。ほかの板やキッチンと、上の面の高さをそろえる
    settle(it, best, from, dx, dy) {
      const len = from.len ?? 1.25; it.len = Math.min(len, G.wallLen(it.wall)); it.u = snap(best.u - dx, Q); const t = best.y - dy + T / 2; let top = snap(t, Q);
      const same = G.S.items.filter(o => o.id !== it.id && (isIta(o) || !o.p && ['kitchen', 'ckitchen', 'kunit', 'bcounter'].includes(o.t))).map(o => isIta(o) ? o.y + T / 2 : topOf(o)).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
      if (Math.abs(same - t) < 0.045) top = same; it.y = top - T / 2; toCorner(it);
    },
    // スライダーの範囲と、今の値
    range(it) { const o = it.on && byId(it.on), up = v => 0.25 + Math.ceil((v - 0.25) / Q - 1e-6) * Q; return { len: [0.25, up(o ? wide(o, it.side) : G.wallLen(it.wall)), Q, lenOf(it)], dep: [0.125, 1.25, Q, depOf(it)], top: [0.1, o ? Math.ceil(topOf(o) * 100) / 100 : 2.3, 0.01, it.y + T / 2] }; },
    // 大きさか高さを変える。入らなければ、入る所で止める。上の物は動かさない
    size(it, key, v) {
      hold ??= { it: { ...it }, mates: mates(it).map(m => [m, { ...m }]), pin: jointsOf(it).map(([o, m]) => [o, m, m.a.s * wayOf(it)]) }; const from = hold.it, pins = hold.pin.map(p => p[2]), reset = () => hold.mates.forEach(([m, was]) => Object.assign(m, was)), every = () => okAll(it) && hold.mates.every(([m]) => okAll(m)), done = () => { hold.mates.forEach(([m]) => { placeView(m); kids(m).forEach(placeView); }); }, o = it.on && byId(it.on), W = o ? wide(o, it.side) : G.wallLen(it.wall), k0 = key === 'top' ? from.y + T / 2 : key === 'len' ? lenOf(from) : depOf(from), step = key === 'top' ? 0.02 : Q;
      if (key === 'len') v = Math.min(v, W); if (key === 'top' && o && Math.abs(v - topOf(o)) < 0.016) v = topOf(o);
      const a = from.u - lenOf(from) / 2, b = from.u + lenOf(from) / 2, n = Math.ceil(Math.abs(v - k0) / step - 1e-6);
      for (let i = 0; i <= n; i++) {
        const x = i === n ? k0 : v + Math.sign(k0 - v) * step * i;
        if (key === 'len') { const L = from.u - x / 2, R = from.u + x / 2, left = a + x / 2, right = b - x / 2, mid = from.u, ends = a < -W / 2 + 0.02 ? [left, mid, right] : b > W / 2 - 0.02 ? [right, mid, left] : L < -W / 2 ? [x / 2 - W / 2, left, right] : R > W / 2 ? [W / 2 - x / 2, right, left] : [mid, left, right]; // 壁に当たっているはしは、動かさない
          if (pins.length) ends.splice(0, 3, pins[0] < 0 ? left : right); // 角でつながっているはしも、動かさない
          it.len = x; if (ends.some(u => { it.u = u; G.keepIn(it); return okAll(it); })) return; continue; }
        reset(); if (key === 'dep') { it.dep = x; for (const [o, m] of hold.pin) if (m.inner && m.b.g > NEAR) stretch(o, m.b.s, k0 - x); if (hold.mates.some(([m]) => m.len < 0.25)) continue; } else { it.y = x - T / 2; for (const [m] of hold.mates) m.y = it.y; } // つながった板も、一緒に合わせる
        if (every()) return done();
      }
      reset(); Object.assign(it, { len: from.len, dep: from.dep, y: from.y, u: from.u }); done();
    },
    sized() { hold = null; },
    // つかんで動かす間の、上の物。つかむ前の場所から毎回数えるので、短くなる家具の横を通っても、寄ったままにならない
    load(it) { const f = G.frameOf(it), back = TURN[(4 - f.r) % 4]; return kids(it).map(k => [k.id, ...back(k.x - f.x, k.z - f.z), (k.r - f.r + 4) % 4]); },
    unload(it, list) { const f = G.frameOf(it); for (const [id, x, z, r] of list) { const k = byId(id), [X, Z] = TURN[f.r](x, z); Object.assign(k, { x: f.x + X, z: f.z + Z, r: (f.r + r) % 4 }); if (k.p === it.id) G.keepIn(k); placeView(k); } },
  };
};

// ---------- 形 ----------
{ const T = ITA_T, r4 = p => p.map(v => +v.toFixed(4)), GAP = M('matte', '#2b2927'), wob = x => 0.5 * Math.sin(x * 4.1 + 0.6) + 0.3 * Math.sin(x * 9.7 + 2) + 0.2 * Math.sin(x * 23 + 1.1);
  const edgeAt = (x, d) => d - 0.012 + 0.011 * wob(x);
  // 金具や脚の、横の位置
  const along = (w, e, max) => { const n = Math.max(2, Math.ceil((w - e * 2) / max) + 1); return w < 0.3 ? [0] : Array.from({ length: n }, (_, i) => +(-w / 2 + e + (w - e * 2) * i / (n - 1)).toFixed(4)); };
  // 片側に木の皮のふちを残した、一枚板
  const slab = (w, d) => cached(geoCache, ['itamimi', w, d].join(), () => { const s = new THREE.Shape(), n = Math.ceil(w / 0.03); s.moveTo(-w / 2, 0); for (let i = 0; i <= n; i++) { const x = -w / 2 + w * i / n; s.lineTo(x, -(edgeAt(x + w / 2, d) - 0.011)); } s.lineTo(w / 2, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: T - 0.003, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelOffset: -0.0015, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, -T / 2 + 0.0015, 0); return meterUV(g); });
  const bark = (w, d) => sheet(['itakawa', w, d].join(), (u, v) => { const x = (u - 0.5) * w, s = x + w / 2, e = edgeAt(s, d), rough = 0.0016 * Math.sin(s * 210) * Math.sin(v * 9 + s * 60); // 下の面から、まるみをつけて上のふちへ
    if (v < 0.12) return [x, -T / 2 - 0.0004, e - 0.014 + 0.014 * v / 0.12]; const q = (v - 0.12) / 0.88; return [x, -T / 2 + T * q + (q === 1 ? 0.0004 : 0), e - 0.0125 * Math.pow(q, 1.8) + rough * Math.sin(Math.PI * q)]; }, Math.ceil(w / 0.012), 10, 0.08, w);
  // 角でつながった板の、前のふち。左から右へ [x, z, 外向き x, z]。はしは、となりの板との合わせ目で終わる
  const rim = (w, d, ends, zAt, R, in0) => {
    const out = [], side = (e, s) => { if (!e) return { x: s * w / 2, arc: [] }; const [, fx, inner] = e, c = inner ? 1 : -1, px = fx + s * c * in0, z = d - in0, cx = px - s * R, cz = z + c * R, arc = []; for (let i = 0; i <= 8; i++) { const t = Math.PI / 4 * i / 8, X = s * Math.sin(t), Z = -c * Math.cos(t); arc.push([cx + X * R, cz + Z * R, -c * X, -c * Z]); } return { x: cx, arc }; };
    const L = side(ends[0], -1), Q = side(ends[1], 1), n = Math.max(1, zAt ? Math.ceil((Q.x - L.x) / 0.012) : 1), fade = (x, e, X) => e ? Math.min(1, Math.abs(X - x) / 0.15) : 1;
    out.push(...L.arc.slice(1).reverse()); for (let i = 0; i <= n; i++) { const x = L.x + (Q.x - L.x) * i / n; out.push([x, d - in0 + (zAt ? zAt(x) * fade(x, ends[0], L.x) * fade(x, ends[1], Q.x) : 0), 0, 1]); } out.push(...Q.arc.slice(1)); return out;
  };
  // 上から見た板の形。背中は壁から少しだけ離す。free は、まるみを付けるふち
  const outline = (w, ends, path, back) => {
    const tip = (e, s, p) => { if (!e) return [s * w / 2, back]; const t = back / p[1]; return [e[0] + (p[0] - e[0]) * t, back]; }, a = tip(ends[0], -1, path[0]), b = tip(ends[1], 1, path.at(-1)), pts = [...path.map(p => [p[0], p[1]]), b, a];
    return { pts, free: pts.map((_, i) => i === path.length - 1 ? !ends[1] : i === path.length + 1 ? !ends[0] : true) };
  };
  // 合わせ目だけ角を立てて、ほかのふちはまるくした板
  const plank = (key, pts, free, r) => cached(geoCache, 'itakado' + key, () => {
    const n = pts.length, dir = pts.map((p, i) => { const q = pts[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); return [-z / l, x / l]; }), K = 5, P = [], N = [], put = (v, m) => { P.push(...v); N.push(...m); };
    const ring = a => pts.map((p, i) => { const h = (i + n - 1) % n, [ax, az] = dir[h], [bx, bz] = dir[i], u = free[h] ? a : 0, v = free[i] ? a : 0, D = ax * bz - az * bx; if (Math.abs(D) < 0.05) return [p[0] - bx * v, p[1] - bz * v]; const e = ax * p[0] + az * p[1] - u, f = bx * p[0] + bz * p[1] - v; return [(e * bz - f * az) / D, (ax * f - bx * e) / D]; });
    const soft = (i, j) => { const a = dir[i], b = dir[(i + j + n) % n]; if (a[0] * b[0] + a[1] * b[1] < 0.8) return a; const x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z); return [x / l, z / l]; };
    const rows = []; for (const s of [-1, 1]) for (let k = 0; k <= K; k++) { const t = Math.PI / 2 * (s < 0 ? 1 - k / K : k / K); rows.push({ y: s * (T / 2 - r + r * Math.sin(t)), ny: s * Math.sin(t), nh: Math.cos(t), at: ring(r * (1 - Math.cos(t))) }); }
    const tri = (a, b, c, na, nb, nc) => { put(a, na); put(b, nb); put(c, nc); };
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = soft(i, -1), B = soft(i, 1), nm = (h, q) => free[i] ? [h[0] * q.nh, q.ny, h[1] * q.nh] : [dir[i][0], 0, dir[i][1]]; for (let k = 0; k + 1 < rows.length; k++) { const p = rows[k], q = rows[k + 1], a = [p.at[i][0], p.y, p.at[i][1]], b = [p.at[j][0], p.y, p.at[j][1]], c = [q.at[j][0], q.y, q.at[j][1]], d = [q.at[i][0], q.y, q.at[i][1]]; tri(a, b, c, nm(A, p), nm(B, p), nm(B, q)); tri(a, c, d, nm(A, p), nm(B, q), nm(A, q)); } }
    for (const [q, s] of [[rows[0], -1], [rows.at(-1), 1]]) { const v = q.at.map(p => new THREE.Vector2(...p)); for (const f of THREE.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = f.map(i => q.at[i]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; for (const p of up === s > 0 ? [a, b, c] : [a, c, b]) put([p[0], q.y, p[1]], [0, s, 0]); } }
    // 外から見て表になる向きにそろえる
    for (let i = 0; i < P.length; i += 9) { const v = k => P.slice(i + k, i + k + 3), a = v(0), b = v(3), c = v(6), e = b.map((x, k) => x - a[k]), f = c.map((x, k) => x - a[k]), g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], m = [0, 1, 2].map(k => N[i + k] + N[i + 3 + k] + N[i + 6 + k]); if (g[0] * m[0] + g[1] * m[1] + g[2] * m[2] < 0) for (let k = 0; k < 3; k++) { [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]; [N[i + 3 + k], N[i + 6 + k]] = [N[i + 6 + k], N[i + 3 + k]]; } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return meterUV(geo);
  });
  const cornered = (k, w, d, ends, back) => {
    const key = [w, d, REAL, JSON.stringify(ends)].join(), R = Math.min(0.045, d * 0.3, w * 0.2);
    if (k.pose !== 'mimi') { const { pts, free } = outline(w, ends, rim(w, d, ends, null, R, 0), back); return k.add(plank(key, pts, free, REAL ? 0.004 : 0.014), paint(k.c), 0, 0, 0); }
    const path = rim(w, d, ends, x => 0.011 * wob(x + w / 2), R, 0.012), { pts, free } = outline(w, ends, path.map(p => [p[0] - p[2] * 0.011, p[1] - p[3] * 0.011]), back); k.add(plank('mimi' + key, pts, free, 0.0015), paint(k.c), 0, 0, 0);
    k.add(sheet('itakawa2' + key, (u, v) => { const [x, z, nx, nz] = path[Math.round(u * (path.length - 1))], q = Math.max(0, (v - 0.12) / 0.88), y = v < 0.12 ? -T / 2 - 0.0004 : -T / 2 + T * q + (q === 1 ? 0.0004 : 0), o = v < 0.12 ? -0.014 + 0.014 * v / 0.12 : -0.0125 * Math.pow(q, 1.8) + 0.0016 * Math.sin(x * 210) * Math.sin(v * 9 + x * 60) * Math.sin(Math.PI * q) * nz; return [x + nx * o, y, z + nz * o]; }, path.length - 1, 10, w, 0.08), bothSides(shade(k.c, -0.13)), 0, 0, 0);
  };
  const board = k => {
    const { w, d, top, on } = k.ita || { w: 1.25, d: 0.375, top: 0.85, on: false }, c = k.c, m = k.c2, back = 0.0015, y = -T / 2, ends = k.ita?.ends || [null, null];
    if (ends[0] || ends[1]) cornered(k, w, d, ends, back);
    else if (k.pose === 'mimi') { k.add(slab(w, d), paint(c), 0, 0, 0); k.add(bark(w, d), bothSides(shade(c, -0.13)), 0, 0, 0); }
    else k.box(w, T, d - back, 0, y, (d + back) / 2, c, REAL ? 0.004 : 0.014);
    if (k.pose === 'ude') { const L = d > 0.2 ? d - Math.min(0.09, d * 0.22) : d - 0.03, H = Math.min(0.24, L * 0.72), t = 0.0055, e = Math.min(0.16, w * 0.16);
      for (const x of along(w, e, 1.05)) {
        k.box(0.034, t, L, x, y - t, L / 2 + back, m, 0.0015); if (REAL) for (const z of [0.2, 0.78]) k.cyl(0.006, 0.0045, 0.002, x, y - t - 0.002, L * z, shade(m, 0.06));
        if (on) continue; // 家具の横では、下に受ける面がないことが多いので、下がわの三角は付けない
        k.box(0.034, H, t, x, y - H, t / 2 + back, m, 0.0015); k.rod([x, y - H + 0.018, 0.006], [x, y - t - 0.002, L - 0.022], 0.0065, m);
        if (REAL) for (const q of [0.28, 0.85]) { k.disc(0.0062, 0.003, x, y - H * q, t + back + 0.001, shade(m, 0.06)); k.box(0.007, 0.0012, 0.0012, x, y - H * q - 0.0006, t + back + 0.0026, GAP, 0.0003).castShadow = false; }
      } }
    if (k.pose === 'ashi') { const e = Math.min(0.075, w * 0.14), z = d - Math.min(0.06, d * 0.2), h = Math.max(0.03, top - T), R = 0.0165; // 前は床までの脚、奥は壁か家具で受ける
      const at = [-1, 1].map((s, i) => ends[i] ? ends[i][1] + (ends[i][2] ? s * 0.05 : -s * Math.min(0.06, d * 0.2)) : s * (w / 2 - e)), n = Math.max(1, Math.ceil((at[1] - at[0]) / 1.7)), xs = ends[0] || ends[1] ? Array.from({ length: n + 1 }, (_, i) => +(at[0] + (at[1] - at[0]) * i / n).toFixed(4)).filter((_, i) => !(i === 0 && ends[0] && !ends[0][3] || i === n && ends[1] && !ends[1][3])) : along(w, e, 1.7); // 角のあしは、2枚で1本
      for (const x of xs) { k.box(0.085, 0.005, 0.085, x, y - 0.005, z, m, 0.002); k.cyl(R, R, +(h - 0.012).toFixed(4), x, y - h + 0.008, z, m); k.cyl(R + 0.004, R + 0.006, 0.012, x, y - h, z, m); if (REAL) for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.005, 0.0038, 0.002, x + p * 0.031, y - 0.007, z + q * 0.031, shade(m, 0.08)); }
      const l = ends[0] ? ends[0][0] + 0.004 : 0.025 - w / 2, q = ends[1] ? ends[1][0] - 0.004 : w / 2 - 0.025; k.box(+(q - l).toFixed(4), 0.034, 0.018, (l + q) / 2, y - 0.034, 0.009 + back, shade(c, -0.05), 0.003); }
  };
  joinCatalog({ kita: { ita: true, tinted: true, mixed: true, group: 'wall', name: 'カウンター板', wall: true, stick: true, pins: [[-0.5, 0], [0, 0], [0.5, 0]], w: 1.25, h: T, d: 0.375, y: 0.85 - T / 2, top: T / 2, split: true, board: true, bunk: true, steps: [[1.25, 0.375, 0, 0.1875, T / 2, undefined, true]], m: 'wood', rc: '#b98d5f', forms: { ita: ['板だけ'], ude: ['三角の金具'], ashi: ['脚つき'], mimi: ['一枚板'] }, build: board } }, 'modern');
  const like = o => ({ ...CATALOG.kita, ...o, ...(o.rc ? { pal: [o.rc, ...WOOD] } : {}) }), IRONS = ['#3f3a45', '#c9ced6', '#e0b45a'];
  FORMS.kita = { ita: CATALOG.kita, ude: like({ two: ['板', '金具', IRON, IRONS] }), ashi: like({ two: ['板', 'あし', IRON, IRONS] }), mimi: like({ rc: '#9a6b43' }) };
}
