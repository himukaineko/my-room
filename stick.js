// 家具の横や前に、くっつけて使う物(タオル掛け)。CATALOG に stick: true と pins を書いた壁の物は、壁のほかに、床に置いた家具の側面にも付けられる
// 付いているときは it.on が相手の id、it.side が面(0 前 1 右 2 後ろ 3 左。相手から見た向き)、it.u がその面のまん中からの横の位置、it.y が高さ。it.wall は無い
// game.js の中の物は G で受けとる(game.js は中身が外から見えない)
const makeStick = G => {
  const { byId, defOf, clamp, snap, hits, area, placeView, findSpot, toast, Ita, kids, carry } = G, Vine = G.Tsuru; // Vine: 絡めるつる(tsuru.js)
  const Grip = makeGrip({ byId, clamp, snap, get S() { return G.S; }, get selected() { return G.selected; }, get drag() { return G.drag; }, get ray() { return G.ray; }, open: it => open(it) }); // 棒に掛ける物(dim4.js)
  const wide = (o, side) => side % 2 ? defOf(o).d : defOf(o).w, edge = (o, side) => (side % 2 ? defOf(o).w : defOf(o).d) / 2;
  const SOLID = ['store', 'desk', 'rest', 'tech'], goodHost = t => { const d = CATALOG[t]; return !!d && !d.wall && !d.ceil && !d.small && SOLID.includes(d.group); }, canHost = o => goodHost(o.t) && !o.p;
  const drop = it => { delete it.lv; delete it.on; delete it.side; delete it.rail; return it; };
  const FIRST = ['kunit', 'kitchen', 'ckitchen', 'bcounter']; // 足したときに、先にさがす相手
  const probe = new THREE.Raycaster(), V = (...a) => new THREE.Vector3(...a);
  // 面のでこぼこを、外から光線を当てて測る。返すのは、置く場所のいちばん外のふちから、付く面までの奥行き。付けられない所なら null
  function depthAt(o, it) {
    const g = G.views.get(o.id); if (!g) return null; const def = defOf(it), key = [it.side, it.u, it.y, it.t, it.pose, it.len].join(), memo = g.userData.stick ||= new Map(); if (memo.has(key)) return memo.get(key);
    const [ox, oz] = TURN[it.side](0, 1), [tx, tz] = TURN[it.side](1, 0), e = edge(o, it.side); if (g.scale.x < 0.99) return null; g.updateMatrixWorld(true);
    const at = (du, dy) => { const u = it.u + du, from = V(ox * (e + 0.2) + tx * u, it.y + dy, oz * (e + 0.2) + tz * u), dir = V(-ox, 0, -oz).transformDirection(g.matrixWorld); probe.set(g.localToWorld(from), dir); probe.far = 0.36; const h = probe.intersectObject(g, true).find(q => q.object.visible); return h && { d: h.distance - 0.2, flat: !h.face || Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(dir)) > 0.85 }; };
    let gap = null; const pins = def.pins.map(p => at(...p));
    if (pins.every(p => p?.flat)) { const ds = pins.map(p => p.d), near = Math.min(...ds); if (Math.max(...ds) - near < 0.012) { gap = near;
      for (const y of [-0.42, -0.2, 0.05, 0.25]) for (const x of [-0.36, -0.12, 0.12, 0.36]) { const h = at(x * def.w, y * def.h); if (h && h.d < near - 0.03) gap = null; } } } // 取っ手などが、タオルをつきぬける所はだめ
    memo.set(key, gap); return gap;
  }
  const frame = it => { if (Vine.isVine(it)) return Vine.frame(it); if (G.Kake.is(it)) return G.Kake.frame(it); if (Grip.isGrip(it)) return Grip.frame(it); const o = byId(it.on), [ox, oz] = TURN[it.side](0, 1), [tx, tz] = TURN[it.side](1, 0), e = edge(o, it.side) - (depthAt(o, it) || 0), [x, z] = TURN[o.r](ox * e + tx * it.u, oz * e + tz * it.u); return { x: o.x + x, z: o.z + z, y: it.y, r: (o.r + it.side) % 4 }; };
  // 前に、壁や大きな家具がないか
  function open(it) {
    const f = frame(it), d = defOf(it), [ox, oz] = TURN[f.r](0, 1), [tx, tz] = TURN[f.r](1, 0), w = d.w / 2 - 0.02, a = [f.x - Math.abs(tx) * w + Math.min(0, ox * d.d), f.x + Math.abs(tx) * w + Math.max(0, ox * d.d), f.z - Math.abs(tz) * w + Math.min(0, oz * d.d), f.z + Math.abs(tz) * w + Math.max(0, oz * d.d)];
    if (a[0] < -G.S.w / 2 - 0.005 || a[1] > G.S.w / 2 + 0.005 || a[2] < -G.S.d / 2 - 0.005 || a[3] > G.S.d / 2 + 0.005) return false;
    return !G.S.items.some(o => o.id !== it.on && !o.p && canHost(o) && !G.TUCK[o.t] && defOf(o).h > it.y - d.h / 2 && hits(a, area(o), 0.004));
  }
  const fitsOn = it => {
    if (Vine.isVine(it)) return Vine.fits(it);
    if (G.Kake.is(it)) return G.Kake.fits(it);
    if (Grip.isGrip(it)) return Grip.fits(it);
    const o = byId(it.on), d = defOf(it); if (!o || !canHost(o)) return false;
    if (Math.abs(it.u) + d.w / 2 > wide(o, it.side) / 2 + 0.01 || it.y - d.h / 2 < 0 || it.y + d.h / 2 > defOf(o).h + 0.01) return false;
    if (G.S.items.some(q => q.id !== it.id && q.on === it.on && q.side === it.side && Math.abs(q.u - it.u) < (defOf(q).w + d.w) / 2 - 0.012 && Math.abs(q.y - it.y) < (defOf(q).h + d.h) / 2 - 0.012)) return false;
    return depthAt(o, it) !== null && open(it);
  };
  const keep = it => { if (Vine.isVine(it)) return Vine.keep(it); if (G.Kake.is(it)) return; if (Grip.isGrip(it)) return Grip.keep(it); const o = byId(it.on), d = defOf(it), m = Math.max(0, wide(o, it.side) / 2 - d.w / 2); it.u = clamp(it.u, -m, m); it.y = clamp(it.y, d.h / 2, Math.max(d.h / 2, defOf(o).h - d.h / 2)); };
  // (u, y) に近い、付けられる所
  function near(it, o, side, u, y, far) {
    if (Ita.isIta(it)) return Ita.near(it, o, side, u, y, far, fitsOn, keep); // カウンター板(ita.js)
    const was = { ...it }, G = 0.0625, n = Math.floor(far / G + 1e-6), list = []; delete it.wall; Object.assign(it, { on: o.id, side });
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const q = Math.hypot(i, j) * G; if (q <= far + 1e-6) list.push([q, i, j]); }
    const seen = new Set(); for (const [, i, j] of list.sort((a, b) => a[0] - b[0])) { it.u = snap(u, G) + i * G; it.y = snap(y, G) + j * G; keep(it); const k = it.u + ',' + it.y; if (seen.has(k)) continue; seen.add(k); if (fitsOn(it)) return true; }
    for (const k in it) delete it[k]; Object.assign(it, was); return false;
  }
  return {
    canHost, fits: fitsOn, keep, frame, hold: Grip.hold,
    // 保存データを読む。相手がなければ、壁の物にもどす
    read(it, i) { if (!Number.isInteger(i.on)) return; delete it.wall; it.on = i.on; it.side = ((i.side | 0) % 4 + 4) % 4; if (Grip.isGrip(it)) it.rail = String(i.rail).slice(0, 12); },
    check(items) { for (const it of items) if (it.on !== undefined && it.hook === undefined) { const o = items.find(q => q.id === it.on); if (!o || !(Vine.isVine(it) ? Vine.goodHost(o.t) : goodHost(o.t)) || o.p || Grip.isGrip(it) && !Grip.has(o)) { drop(it).wall = 'n'; it.y = CATALOG[it.t].y; } } },
    of: list => G.S.items.filter(i => list.some(o => o.id === i.on)).flatMap(i => [i, ...kids(i)]), drop,
    follow(o) { for (const i of G.S.items) if (i.on === o.id) { placeView(i); if (Ita.isIta(i)) kids(i).forEach(placeView); } },
    // 足したとき。いま選んでいる家具、キッチンのカウンターの順にさがす。なければ壁へ
    find(it) {
      if (Vine.isVine(it)) return Vine.find(it) || !drop(it);
      if (Grip.isGrip(it)) return Grip.find(it) || !drop(it);
      const was = it.on, mine = G.selected && byId(G.selected), rank = o => o.id === was ? 0 : o === mine ? 1 : 2, d = defOf(it);
      for (const o of G.S.items.filter(o => canHost(o) && (o.id === was || FIRST.includes(o.t) && !Ita.isIta(it) || o === mine && ['store', 'desk', 'tech'].includes(defOf(o).group) && !G.TUCK[o.t])).sort((a, b) => rank(a) - rank(b))) {
        const seen = s => { const [x, z] = TURN[(o.r + s) % 4](0, 1); return x * (G.camera.position.x - o.x) + z * (G.camera.position.z - o.z) > 0; };
        for (const s of [1, 3, 0, 2].sort((a, b) => seen(b) - seen(a))) if (near(it, o, s, Ita.isIta(it) && o.id === was && s === it.side ? it.u : 0, Ita.isIta(it) ? (o.id === was ? it.y : Math.min(Ita.topOf(o), 0.9) - d.h / 2) : Math.min(defOf(o).h, 1.2) - 0.08 - d.h / 2, 0.3)) return true;
      }
      drop(it); return false;
    },
    // つかんで動かしているとき。指した所に家具の側面があれば付ける。なければ false で、壁に付く
    drag(it) {
      if (Vine.isVine(it)) return Vine.drag(it);
      if (Grip.isGrip(it)) return Grip.drag(it);
      const list = G.S.items.filter(canHost).map(o => G.views.get(o.id)).filter(v => v?.visible), hit = G.ray.intersectObjects(list, true).find(h => h.object.visible); if (!hit) return false;
      let q = hit.object; while (q && !q.userData.id) q = q.parent; const o = q && byId(q.userData.id); if (!o) return false;
      const p = q.worldToLocal(hit.point.clone()), c = q.worldToLocal(G.camera.position.clone());
      const sides = [0, 1, 2, 3].map(s => { const [x, z] = TURN[s](0, 1), k = edge(o, s); return [s, Math.abs(p.x * x + p.z * z - k), c.x * x + c.z * z > k]; }).filter(s => s[2]).sort((a, b) => a[1] - b[1]);
      for (const [s, off] of sides) { if (off > 0.3) break; const [tx, tz] = TURN[s](1, 0), from = G.drag.from; if (near(it, o, s, p.x * tx + p.z * tz, p.y - (from.on || from.wall ? G.drag.dy : 0), 0.2)) return true; }
      return false;
    },
    // ほかの物を動かして、付けていた所がふさがったとき。空いている所へ移す
    tidy() { for (const it of G.S.items.filter(i => i.on !== undefined)) { if (Ita.isIta(it) ? fitsOn(it) && Ita.clear(it) : fitsOn(it)) continue; const old = { ...it }, up = kids(it), at = up.map(k => ({ ...k })), from = frame(it); if (findSpot(it) && (carry(it, from), up.every(k => G.fits(k)) || (up.forEach((k, i) => Object.assign(k, at[i])), false))) { up.forEach(placeView); placeView(it); toast(`${defOf(it).name}を、空いている所へ移しました`); } else Object.assign(it, old); } },
  };
};
