// 天井までの仕切り壁。床に置く物だが、見た目は部屋の壁と同じ(壁紙、下の壁、よごれもそろう)で、重なった所は1つの壁にまとめて作る
// 壁に付ける物は it.wall が「仕切り壁の番号:面」(面 0 表 1 裏)になる。it.u は仕切り壁のまん中からの横の位置。窓とドアは、裏からも同じ物が左右逆に見える
// game.js の中の物は G で受けとる(stick.js と同じ)
const KABE_H = 2.5, KABE_T = 0.12, KABE_LOW = 0.45, KABE_NEAR = 0.13; // 天井の高さ(game.js の WALL_H と同じ)、厚み、低くしたときの高さ、すき間をうめる遠さ
const makeKabe = G => {
  const { byId, defOf, clamp, snap, hits, area, fits, placeView } = G, T = KABE_T, isFace = n => typeof n === 'string' && n.includes(':');
  const hostOf = n => byId(parseInt(n)), sideOf = n => +n.split(':')[1], isKabe = it => !!CATALOG[it.t].kabe, defs = {};
  const def = it => defs[it.len] ||= { ...CATALOG[it.t], w: it.len };
  const through = it => { const d = defOf(it); return !!d.wall && (!!d.hole || !!d.onFloor && KABE_DOORS.includes(it.t)); }, inner = it => isFace(it.wall) && through(it);
  let cut = new Set(), trial = null, // cut: いま低くしている仕切り壁の番号
    group = null, key = '', coves = [];
  const all = () => { const l = G.S.items.filter(isKabe); return trial ? [...l.filter(o => o.id !== trial.id), trial] : l; };
  // 1枚ぶんの寸法。long: 横にのびる向き(x か z) c: 厚みのまん中 m: 長さのまん中 way: 表から見て右が、プラスかマイナスか
  const info = o => { const x = o.r % 2 === 0, len = o.len; return { o, id: o.id, x, c: x ? o.z : o.x, m: x ? o.x : o.z, a: (x ? o.x : o.z) - len / 2, b: (x ? o.x : o.z) + len / 2, way: o.r === 0 || o.r === 3 ? 1 : -1 }; };
  // 端を、近くの壁までのばす。部屋の壁には面まで、別の仕切り壁には向こうの面まで(かどがぴったりうまる)
  function joined(list = all().map(info)) {
    return list.map(k => {
      let { a, b } = k; const L = (k.x ? G.S.w : G.S.d) / 2;
      for (const q of list) { if (q === k) continue;
        if (q.x !== k.x) { if (k.c < q.a - T / 2 - KABE_NEAR || k.c > q.b + T / 2 + KABE_NEAR) continue; const f0 = q.c - T / 2, f1 = q.c + T / 2; if (k.b >= f0 - KABE_NEAR && k.b < f1) b = Math.max(b, f1); if (k.a <= f1 + KABE_NEAR && k.a > f0) a = Math.min(a, f0); }
        else if (Math.abs(q.c - k.c) < 0.01) { if (q.a > k.b && q.a - k.b < KABE_NEAR) b = Math.max(b, q.a); if (q.b < k.a && k.a - q.b < KABE_NEAR) a = Math.min(a, q.b); }
      }
      if (b > L - KABE_NEAR) b = L; if (a < -L + KABE_NEAR) a = -L;
      return { ...k, a, b, r: k.x ? [a, b, k.c - T / 2, k.c + T / 2] : [k.c - T / 2, k.c + T / 2, a, b] };
    });
  }
  // 仕切り壁に付いた物の、部屋の中での場所。side: 向いている側(プラスかマイナス)
  const spot = (it, list) => { const k = list.find(q => q.id === parseInt(it.wall)); if (!k) return null; const d = defOf(it), w = k.m + it.u * k.way, r = (k.o.r + sideOf(it.wall) * 2) % 4; return { k, a: w - d.w / 2, b: w + d.w / 2, y0: it.y - d.h / 2, y1: it.y + d.h / 2, side: r < 2 ? 1 : -1, both: through(it) }; };
  const cross = (a0, a1, b0, b1, e = 0.012) => a0 < b1 - e && b0 < a1 - e;
  function fitsOn(it) {
    const list = joined(), p = spot(it, list), e = 0.01; if (!p || p.a < p.k.m - p.k.o.len / 2 - e || p.b > p.k.m + p.k.o.len / 2 + e || p.y0 < -e || p.y1 > KABE_H + e) return false;
    for (const q of list) { if (q.id === p.k.id || q.x === p.k.x && Math.abs(q.c - p.k.c) < 0.01) continue; // かべが当たっている所には付けられない
      const strips = [-1, 1].filter(s => p.both || p.side === s).map(s => [p.k.c + s * T / 2, p.k.c + s * (T / 2 + 0.03)].sort((a, b) => a - b)), front = (a, b) => strips.some(([c0, c1]) => cross(c0, c1, a, b)), [u0, u1, v0, v1] = q.x ? [q.r[0], q.r[1], q.r[2], q.r[3]] : [q.r[2], q.r[3], q.r[0], q.r[1]];
      if (q.x === p.k.x ? cross(p.a, p.b, u0, u1) && front(v0, v1) : cross(p.a, p.b, v0, v1) && front(u0, u1)) return false; }
    return !G.S.items.some(o => { if (o.id === it.id || !isFace(o.wall) || G.Taka.pair(it, o)) return false; const q = spot(o, list); return q && q.k.x === p.k.x && Math.abs(q.k.c - p.k.c) < 0.01 && (q.side === p.side || q.both || p.both) && cross(p.a, p.b, q.a, q.b) && cross(p.y0, p.y1, q.y0, q.y1); }) && G.Taka.clear(it);
  }
  // 部屋の壁に付いた物が、仕切り壁の当たる所にないか
  const freeOn = (it, list = joined()) => { const d = defOf(it), n = it.wall, L = (n === 'w' || n === 'e' ? G.S.w : G.S.d) / 2; return !list.some(({ r }) => (n === 'n' ? r[2] < -L + 0.005 : n === 's' ? r[3] > L - 0.005 : n === 'w' ? r[0] < -L + 0.005 : r[1] > L - 0.005) && cross(it.u - d.w / 2, it.u + d.w / 2, ...n === 'n' || n === 's' ? [r[0], r[1]] : [r[2], r[3]])); };
  const of = it => isKabe(it) ? G.S.items.filter(i => isFace(i.wall) && parseInt(i.wall) === it.id) : [];
  // 仕切り壁をここに置いて、付いている物がみんなそのまま使えるか
  function ok(it) {
    const was = trial; trial = it; try { const list = joined(); return G.S.items.every(o => { if (o.on || !defOf(o).wall || !o.wall) return true; return isFace(o.wall) ? fitsOn(o) && G.kids(o).every(fits) : freeOn(o, list); }); } finally { trial = was; }
  }
  const axis = o => TURN[o.r](1, 0);
  function frame(p) { const o = hostOf(p.wall), s = sideOf(p.wall), [ax, az] = axis(o), [nx, nz] = TURN[(o.r + s * 2) % 4](0, 1); return { x: o.x + ax * p.u + nx * T / 2, z: o.z + az * p.u + nz * T / 2, y: p.y, r: (o.r + s * 2) % 4 }; }
  // 部屋の設定(S.kabe)の見せ方で、低くする壁を選ぶ。'' 天井まで / 'temae' 手前だけ低く / 'low' 全部低く。選んでいる窓やドアの壁は、低くしない
  // 手前だけ: 奥へのびる壁とつながっている壁は、囲んだ所をかくすので低く。低くした壁の奥の、背景になる壁は天井まで。ほかは、部屋の手前半分にある壁を低く
  function pick() {
    const mode = G.S.kabe, sel = G.selected && byId(G.selected), keep = sel && isFace(sel.wall) ? parseInt(sel.wall) : 0, next = new Set(); if (!mode) return next;
    const list = joined(); if (mode === 'low') { for (const k of list) if (k.id !== keep) next.add(k.id); return next; }
    const d = G.camera.getWorldDirection(new THREE.Vector3()), L = Math.hypot(d.x, d.z) || 1, line = (p, q) => p.x === q.x && Math.abs(p.c - q.c) < 0.01, near = new Map(list.map(k => [k, -(k.x ? d.z : d.x) / L])); // near: カメラのほうを向いている強さ
    const meet = (k, q) => q.x !== k.x && k.c > q.a - T && k.c < q.b + T && q.c > k.a - T && q.c < k.b + T, reach = (k, q, s) => s > 0 ? q.b - k.c - T / 2 : k.c - T / 2 - q.a; // q が k の s の側へのびている長さ
    const covers = k => list.some(q => meet(k, q) && reach(k, q, near.get(k) > 0 ? -1 : 1) > 0.2);
    for (const k of list) {
      if (k.id === keep) continue; const v = near.get(k), was = cut.has(k.id); if (Math.abs(v) < 0.08) { if (was) next.add(k.id); continue; } // 真横に見えるときは、変えない(ちらつかないように)
      const row = list.filter(q => line(k, q)); if (row.some(covers)) { next.add(k.id); continue; }
      if (row.some(r => list.some(q => meet(r, q) && covers(q) && reach(r, q, Math.sign(v)) > 0.2))) continue;
      if (k.c * Math.sign(v) > (was ? -0.4 : -0.2)) next.add(k.id);
    }
    return next;
  }
  const shown = n => { const o = hostOf(n); if (!o || cut.has(o.id)) return false; const [nx, nz] = TURN[(o.r + sideOf(n) * 2) % 4](0, 1), c = G.camera.position; return (c.x - o.x) * nx + (c.z - o.z) * nz > T / 2; };
  const toward = o => [0, 1].map(s => o.id + ':' + s).sort((a, b) => shown(b) - shown(a));

  // ---------- 形を作る ----------
  const own = (geo, mat, cast) => { const m = new THREE.Mesh(geo, mat); m.userData.own = true; m.receiveShadow = true; m.castShadow = !!cast; return m; };
  const uniq = l => l.sort((a, b) => a - b).filter((v, i) => !i || v - l[i - 1] > 1e-4);
  // かどで、幅木や飾りの出っぱりを斜めに合わせる。外のかどはのばし、内のかどは引っこめる
  const mitre = (g, len, ends) => g.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (z > 0.001) for (const s of [0, 1]) if (Math.abs(x - (s ? len : -len) / 2) < 1e-4) p.setX(i, x + (s ? 1 : -1) * ends[s] * z); } });
  // 高い壁と低い壁は、別々にまとめる。かどは高い壁のほうに入れる
  function build() {
    const list = joined(), g = new THREE.Group(), high = list.filter(k => !cut.has(k.id)), less = list.filter(k => cut.has(k.id)); coves = [];
    if (high.length) part(g, list, high, [], false); if (less.length) part(g, list, less, high, true); if (REAL) g.traverse(o => { if (o.material) o.material.envMapIntensity = G.env; }); return g;
  }
  function part(g, list, mine, others, low) {
    const S = G.S, H = low ? KABE_LOW : KABE_H, own2 = imgOf(S.paper);
    const mat = REAL || own2 ? surface(S.paper, duo(S.paper, S.wallc, S.wallc2)) : new THREE.MeshStandardMaterial({ map: G.texCache.wall, roughness: 0.95 }), cap = REAL && isTile(S.paper) ? surface('matte', '#dcd8d0') : REAL ? mat : new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 1 }), foot = !REAL && !S.low && new THREE.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.9 });
    mat.shadowSide = THREE.DoubleSide;
    const spots = low ? [] : S.items.filter(i => isFace(i.wall)).map(i => ({ it: i, d: defOf(i), ...spot(i, list) })).filter(p => p.k && mine.includes(p.k)).flatMap(p => { // つながった窓は、まとめて1つの穴にする(taka.js)
      const one = p.d.pane && G.Taka.hole(p.it); if (!p.d.pane) return [p]; if (!one) return []; const c = p.k.m + one[0] * p.k.way; return [{ ...p, d: { ...p.d, w: one[1] }, a: c - one[1] / 2, b: c + one[1] / 2 }]; });
    // 上から見た形を、ます目に分けてまとめる
    const xs = uniq(list.flatMap(k => [k.r[0], k.r[1]])), zs = uniq(list.flatMap(k => [k.r[2], k.r[3]])), inAny = (l, i, j) => { if (i < 0 || j < 0 || i >= xs.length - 1 || j >= zs.length - 1) return false; const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2; return l.some(({ r }) => x > r[0] && x < r[1] && z > r[2] && z < r[3]); }, solid = (i, j) => inAny(mine, i, j) || inAny(others, i, j), full = (i, j) => inAny(mine, i, j) && !inAny(others, i, j);
    const top = facets(); for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) if (full(i, j)) top.quad([xs[i], H, zs[j + 1]], [xs[i + 1], H, zs[j + 1]], [xs[i + 1], H, zs[j]], [xs[i], H, zs[j]]);
    if (!top.empty) g.add(own(top.done(), cap, true));
    // 面を1枚ずつ。line: 面のある線 p から q まで。dir: 向き(プラスかマイナス) ends: 両はしのかど(1 外のかど -1 内のかど)
    const face = (alongX, line, p, q, dir, near, far) => {
      const len = q - p, mid = (p + q) / 2, f = new THREE.Group(), right = alongX ? dir : -dir, edge = Math.abs(Math.abs(line) - (alongX ? S.d : S.w) / 2) < 1e-3 && Math.sign(line) === dir; // edge: 部屋の壁に当たっている面
      f.position.set(alongX ? mid : line, 0, alongX ? line : mid); f.rotation.y = alongX ? dir > 0 ? 0 : Math.PI : dir * Math.PI / 2;
      const here = spots.filter(s => s.k.x === alongX && Math.abs(s.k.c + (s.both ? dir : s.side) * T / 2 - line) < 1e-3 && (s.both || s.side === dir) && s.a > p - 0.02 && s.b < q + 0.02), at = v => (v - mid) * right;
      const shape = new THREE.Shape([[-len / 2, 0], [len / 2, 0], [len / 2, H], [-len / 2, H]].map(v => new THREE.Vector2(...v)));
      for (const s of here) if (s.d.hole) shape.holes.push(new THREE.Path(rim(s).map(([w, y]) => new THREE.Vector2(at(w), y))));
      const geo = new THREE.ShapeGeometry(shape), uv = geo.attributes.uv, two = G.Yuka.walled() && !edge; if (two) G.Yuka.paintWall(f, len, geo, G.Yuka.spans(alongX, line, dir, p, q), own, { front: 0, low: !low, foot: !REAL, cast: true, gaps: here.filter(s => s.d.deep || s.d.pane).map(s => [at(s.a), at(s.b)].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]), rects: h => here.filter(s => !s.d.prop).map(s => [...[at(s.a), at(s.b)].sort((a, b) => a - b), s.y0, s.y1]).filter(r => r[2] < h) }).forEach(m => { m.material.shadowSide = THREE.DoubleSide; }); else { // 表と裏で、壁がちがうとき(yuka.js)
      if (!REAL && !own2) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + len / 2, uv.getY(i) / KABE_H);
      const deco = S.low && !edge && !low, [upper, lower] = deco ? cutAt(geo, G.lowH()) : [geo]; f.add(own(upper, mat, true));
      if (deco) { const u = s => [at(s.a), at(s.b)].sort((a, b) => a - b); makeDado(f, len, lower, own, { kind: S.low, h: G.lowH(), c: S.lowc || lowFirst(S.low, REAL), c2: S.lowc2, rects: here.filter(s => !s.d.prop).map(s => [...u(s), s.y0, s.y1]).filter(r => r[2] < G.lowH() + 0.02), cache: G.texCache }); }
      else if (foot && !edge) { let a0 = -len / 2; for (const [a, b1] of [...here.filter(s => s.d.deep || s.d.pane).map(s => [at(s.a), at(s.b)].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]), [len / 2, 0]]) { if (a - a0 > 0.005) { const b = own(new THREE.BoxGeometry(a - a0, 0.09, 0.025), foot); b.geometry.translate((a + a0) / 2, 0.045, 0.0125); f.add(b); } a0 = b1; } } // クローゼットの戸の所は、幅木を切る
      }
      const ends = right > 0 ? [near, far] : [far, near]; mitre(f, len, ends); if (!edge && !low) Soil.panel(f, S, KABE_H, line + mid * 0.37);
      if (!edge && !low) { const c = G.cove.geometry.clone().scale(len, 0.045, 0.03).translate(0, KABE_H - 0.0235, 0.0155), m = own(c, G.cove.material); m.userData.own = false; m.userData.geo = true; const h = new THREE.Group(); h.add(m); mitre(h, len, ends); f.add(h); coves.push(m); } // 天井ぎわの細い木。中から見たときだけ
      g.add(f);
    };
    const runs = (alongX, lines, cells, own, at) => { for (let i = 0; i < lines.length; i++) for (const dir of [1, -1]) { const inn = dir > 0 ? i - 1 : i, out = dir > 0 ? i : i - 1; let from = -1;
      for (let j = 0; j <= cells.length - 1; j++) { const on = j < cells.length - 1 && own(inn, j) && !at(out, j); if (on && from < 0) from = j; if (!on && from >= 0) { face(alongX, lines[i], cells[from], cells[j], dir, at(out, from - 1) || rimmed(alongX, cells[from]) ? -1 : 1, at(out, j) || rimmed(alongX, cells[j]) ? -1 : 1); from = -1; } } } };
    const rimmed = (alongX, v) => Math.abs(v) > (alongX ? S.w : S.d) / 2 - 1e-3; // 部屋の壁に当たるはし
    runs(false, xs, zs, full, solid); runs(true, zs, xs, (i, j) => full(j, i), (i, j) => solid(j, i));
    // 窓の穴の、内がわの面
    for (const s of spots) if (s.d.hole) { const f = facets(), pts = rim(s), cw = (s.a + s.b) / 2, cy = (s.y0 + s.y1) / 2, P = ([w, y], v) => s.k.x ? [w, y, s.k.c + v] : [s.k.c + v, y, w];
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], quad = [P(p, -T / 2), P(q, -T / 2), P(q, T / 2), P(p, T / 2)], [a, b, , d] = quad, u = b.map((v, n) => v - a[n]), v = d.map((e, n) => e - a[n]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], to = P([cw, cy], 0).map((e, n) => e - a[n]); f.quad(...n[0] * to[0] + n[1] * to[1] + n[2] * to[2] > 0 ? quad : quad.reverse()); });
      g.add(own(f.done(), cap, true)); }
  }
  // 穴のふち [部屋の中での横の位置, 高さ]。左下から反対まわり
  function rim(s) {
    const a = s.d.w / 2 - s.d.hole, b = s.d.h / 2 - s.d.hole, w = (s.a + s.b) / 2, y0 = Math.max(s.it.y - b, 0.01), y1 = Math.min(s.it.y + b, KABE_H - 0.02), x0 = Math.max(w - a, s.k.a + 0.02), x1 = Math.min(w + a, s.k.b - 0.02);
    if (s.d.arch) return archRim(w, s.it.y, a, b, x0, x1, y0, y1);
    return s.d.round ? Array.from({ length: 72 }, (_, i) => [clamp(w + Math.sin(i * Math.PI / 36) * a, x0, x1), clamp(s.it.y + Math.cos(i * Math.PI / 36) * b, y0, y1)]) : [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
  }
  // 描く前に呼ぶ。変わったときだけ作り直す
  // whole: 書き出すとき。回して見る物なので、いつも天井まで
  function sync(inside, whole) {
    const S = G.S, hosts = S.items.filter(isKabe); cut = hosts.length && !inside && !whole ? pick() : new Set(); const tall = o => cut.has(o.id) ? KABE_LOW : KABE_H;
    const now = hosts.length ? JSON.stringify([REAL, [...cut], S.w, S.d, S.paper, S.wallc, S.wallc2, S.low, S.lowc, S.lowc2, S.lowh, S.soil, S.soilp, G.env, G.Yuka.wallKey() && [S.nuri, G.Yuka.wallKey()], hosts.map(o => [o.id, o.x, o.z, o.r, o.len]), S.items.filter(i => isFace(i.wall)).map(i => [i.t, i.pose, i.wall, i.u, i.y, ...(CATALOG[i.t].pane ? [i.len] : [])])]) : '';
    if (group && !group.parent || now !== key) {
      if (group) { group.parent?.remove(group); if (!group.userData.gone) group.traverse(o => { if (o.userData.own || o.userData.geo) o.geometry.dispose(); if (o.userData.own) o.material.dispose(); }); } group = now ? build() : null; if (group) G.house.add(group); key = now;
      for (const o of hosts) { const m = G.views.get(o.id)?.children[0]; if (m) { m.scale.y = tall(o) / KABE_H; m.position.y = tall(o) / 2; } }
    }
    for (const m of coves) { m.visible = !!inside && G.cove.userData.on; m.material = G.cove.material; }
  }

  // ---------- 置く、動かす ----------
  const touch = (k, end) => { const L = (k.x ? G.S.w : G.S.d) / 2, v = end ? k.b : k.a; return Math.abs(Math.abs(v) - L) < 0.02 || all().map(info).some(q => q.id !== k.id && q.x !== k.x && k.c > q.a - T && k.c < q.b + T && Math.abs(v - q.c) < T / 2 + KABE_NEAR); };
  let hold = null; // 長さを変えている間、動かさないほうのはし
  const put = (it, len, end) => { const k = info(it), old = it.len, m = end === null ? k.m : end ? k.b - len / 2 : k.a + len / 2, by = (m - k.m) * k.way; it.len = len; if (k.x) it.x = m; else it.z = m; for (const i of of(it)) i.u -= by; return old; };
  return {
    isFace, isKabe, def, inner, frame, shown, of, ok, fitsOn, freeOn, sync, rects: () => joined(),
    seen: n => !cut.has(parseInt(n)), any: () => G.S.items.some(isKabe),
    // 見せ方を選ぶボタン。部屋の設定と、仕切り壁のカードの両方に出す
    chips: () => [['', '天井まで見せる'], ['temae', '手前だけ低くする'], ['low', '全部低くする']].map(([k, n]) => `<button class="chip" data-cut="${k}" aria-pressed="${(G.S.kabe || '') === k}">${n}</button>`).join(''),
    width: n => hostOf(n)?.len || 0, stale() { if (group) group.userData.gone = !group.parent; key = ''; },
    mirrored: it => it.wall.endsWith(':1'),
    du: (it, p, g) => { const [ax, az] = axis(hostOf(it.wall)); return (p.x - g.x) * ax + (p.z - g.z) * az; },
    // ドアの前後の、あけておきたい所
    front(it, m) { const f = frame(it), w = defOf(it).w / 2, e = through(it) ? m : 0; const s = f.r < 2 ? 1 : -1; return f.r % 2 ? [Math.min(f.x + s * m, f.x - s * (T + e)), Math.max(f.x + s * m, f.x - s * (T + e)), f.z - w, f.z + w] : [f.x - w, f.x + w, Math.min(f.z + s * m, f.z - s * (T + e)), Math.max(f.z + s * m, f.z - s * (T + e))]; },
    // 足したとき、先にさがす面。選んでいる仕切り壁か、そこに付いた物
    faces(it) { const m = G.selected && byId(G.selected), l = []; if (isFace(it.wall) && hostOf(it.wall)) l.push(...toward(hostOf(it.wall))); if (m && isKabe(m)) { cut.delete(m.id); l.push(...toward(m)); } else if (m && isFace(m.wall)) l.push(...toward(hostOf(m.wall))); return [...new Set(l)].filter(n => shown(n) || through(it)); },
    // つかんで動かしているとき。指した所に仕切り壁があれば、その面に付ける
    aim(it) {
      let best = null; const o = G.ray.ray.origin, d = G.ray.ray.direction;
      for (const h of G.S.items.filter(isKabe)) for (const s of [0, 1]) { const n = h.id + ':' + s; if (!shown(n)) continue; const [nx, nz] = TURN[(h.r + s * 2) % 4](0, 1), t = ((h.x + nx * T / 2 - o.x) * nx + (h.z + nz * T / 2 - o.z) * nz) / (d.x * nx + d.z * nz); if (!(t > 0)) continue;
        const [ax, az] = axis(h), u = (o.x + d.x * t - h.x) * ax + (o.z + d.z * t - h.z) * az, y = o.y + d.y * t; if (Math.abs(u) > h.len / 2 + 0.02 || y < 0 || y > KABE_H || best && best.t < t) continue; best = { t, n: through(it) && isFace(it.wall) && parseInt(it.wall) === h.id ? it.wall : n, u, y }; } // 窓やドアは、裏から動かしても向きを変えない
      return best;
    },
    // 仕切り壁を動かす前に呼ぶ。返ってきた物を動かしたあとに呼ぶと、付いている棚の上の物もついてくる
    ride(it) { const l = of(it).filter(i => G.kids(i).length).map(i => [i, frame(i)]); return () => l.forEach(([i, was]) => { G.carry(i, was); }); },
    follow(it) { for (const i of of(it)) { placeView(i); G.kids(i).forEach(placeView); } },
    // 大きな家具を仕切り壁のそばに動かしたら、すき間なくくっつける
    snug(it) { const d = defOf(it); if (d.kabe || d.wall || d.ceil && !d.eave || d.rug || d.small) return; const a = area(it); for (const { r } of joined()) for (const [k, i, j, lo, hi] of [['x', 0, 1, 2, 3], ['z', 2, 3, 0, 1]]) { if (!cross(a[lo], a[hi], r[lo], r[hi], 0.02)) continue; for (const by of [r[j] - a[i], r[i] - a[j]]) if (Math.abs(by) < 0.0626) { it[k] += by; return; } } },
    place(it) {
      for (const len of [...new Set([it.len, 2, 1.5, 1, 0.75].filter(Boolean))]) for (const n of ['n', 'w', 'e', 's'].filter(G.wallShown)) { const x = n === 'w' || n === 'e', L = (x ? G.S.w : G.S.d) / 2, W = (x ? G.S.d : G.S.w) / 2, e = (n === 'n' || n === 'w' ? -1 : 1) * (L - len / 2); if (len > L * 2) continue; it.len = len; it.r = x ? 0 : 1;
        for (let i = 0; i < 60; i++) { const u = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125; if (Math.abs(u) > W - T / 2) continue; it.x = x ? e : u; it.z = x ? u : e; if (fits(it)) return true; } }
      return false;
    },
    longest: it => info(it).x ? G.S.w : G.S.d,
    // 長さを変える。壁に付いているほうのはしは動かさない。入らなければ、入る所で止める
    span(it, len) {
      const k = info(it); hold ??= { end: touch(k, 0) ? 0 : touch(k, 1) ? 1 : null }; const { end } = hold, max = this.longest(it), old = it.len, step = len > old ? -0.25 : 0.25;
      for (let l = clamp(snap(len, 0.25), 0.5, max); l !== old; l = snap(l + step, 0.25)) { const was = [it.x, it.z, of(it).map(i => [i, i.u])]; put(it, l, end); G.keepIn(it); if (Math.abs((k.x ? it.x : it.z) - (end === null ? k.m : end ? k.b - l / 2 : k.a + l / 2)) < 1e-6 && fits(it)) return true; it.len = old; [it.x, it.z] = was; was[2].forEach(([i, u]) => { i.u = u; }); if ((step < 0) !== (l > old)) break; }
      return false;
    },
    spanned() { hold = null; },
    // 部屋の広さを変えたとき。はしが付いていた所は、付いたままにする
    stretch(key, was, now) { for (const o of G.S.items.filter(isKabe)) { const k = info(o); if (k.x !== (key === 'w')) { const p = k.x ? 'z' : 'x'; if (Math.abs(Math.abs(o[p]) + T / 2 - was / 2) < 0.01) o[p] = Math.sign(o[p]) * (now / 2 - T / 2); continue; } const a = k.a < -was / 2 + 0.02, b = k.b > was / 2 - 0.02, p = k.x ? 'x' : 'z'; if (a && b) { const by = 0; o.len = now; o[p] = by; } else if (a) o[p] = -now / 2 + o.len / 2; else if (b) o[p] = now / 2 - o.len / 2; } },
    // 保存データを読む。相手の仕切り壁がなければ、部屋の壁にもどす
    check(items) { for (const it of items) if (isFace(it.wall)) { const o = items.find(q => q.id === parseInt(it.wall)); if (!o || !isKabe(o)) { it.wall = 'n'; it.u = 0; } } },
    // 部品をまとめる前と後。外の景色や空を、向こうが見えるガラスにかえて、裏にも左右逆の同じ物を付ける
    inside(g) { const kill = []; g.traverse(o => { if (!o.isMesh) return; if (o.material === SKY) o.material = glassToy(); else if (o.material === HAZE) o.material = frost(); else if (Object.keys(geoCache).some(k => /^deck\d/.test(k) && geoCache[k] === o.geometry)) kill.push(o); }); kill.forEach(o => o.parent.remove(o)); },
    back(g) {
      const m = new THREE.Group(), cut = [], clear = [GLASS, glassToy(), frost()], open = lazy.open; m.scale.z = -1; m.position.z = -T; for (const c of g.children) m.add(c.clone()); const kill = [];
      m.traverse(o => { if (!o.isMesh) return; if (clear.includes(o.material)) kill.push(o); if (open && o.material === open) { o.geometry = o.geometry.clone(); const uv = o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); cut.push(o.geometry); } }); // 札の文字だけは、裏からも読めるように
      kill.forEach(o => o.parent.remove(o)); g.add(m); return cut;
    },
  };
};
const KABE_DOORS = ['door', 'mdoor', 'cdoor', 'hdoor', 'jfusuma', 'rdoor', 'ddoor', 'jnoren'];
// 部屋の中のすりガラス。向こうの形は見えず、明るさだけ通す
const frost = () => cached(matCache, 'kabefrost' + REAL, () => { const m = new THREE.MeshStandardMaterial({ color: '#e9efee', transparent: true, opacity: 0.84, roughness: 0.55, side: THREE.DoubleSide, depthWrite: false }); m.userData.env = 1; m.envMapIntensity = REAL ? envPower : 1; if (REAL) realMats.push(m); return m; });
CATALOG.kkabe = { kabe: true, hit: true, group: 'wall', name: '仕切り壁', w: 2, d: KABE_T, h: KABE_H, m: 'matte', rc: '#e8e4dc', pal: ['#e8e4dc'], build: () => {}, icon: k => { // 一覧の絵。かどのある壁に、窓とドア
  const wall = '#e9e4da', edge = '#cfc8ba', t = 0.05, H = 0.95; for (const [x, w, y, h] of [[-0.36, 0.28, 0, H], [-0.06, 0.32, 0.74, H - 0.74], [0.3, 0.4, 0, H]]) k.box(w, h, t, x, y, 0, wall, 0.002); for (const s of [-1, 1]) k.box(0.02, 0.74, t + 0.02, -0.06 + s * 0.15, 0, 0, edge, 0.002); k.box(0.32, 0.02, t + 0.02, -0.06, 0.73, 0, edge, 0.002);
  k.box(0.28, 0.72, 0.03, -0.06, 0, 0, '#8a6248', 0.003); k.ball(0.016, 0.04, 0.36, 0.028, BRASS); const z = -0.3; k.box(t, 0.38, 0.55, 0.475, 0, z, wall, 0.002); k.box(t, 0.2, 0.55, 0.475, 0.75, z, wall, 0.002); for (const s of [-1, 1]) k.box(t, 0.4, 0.13, 0.475, 0.37, z + s * 0.21, wall, 0.002);
  for (const y of [0.375, 0.74]) k.box(t + 0.02, 0.02, 0.31, 0.475, y, z, edge, 0.002); for (const s of [-1, 0, 1]) k.box(t + 0.01, 0.38, 0.016, 0.475, 0.375, z + s * 0.14, edge, 0.002);
} };
