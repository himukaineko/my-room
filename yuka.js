// 仕切り壁(kabe.js)で仕切られた所ごとの床と壁(内側と外側)、水まわりに合うタイルの床
// 部屋を上から見て、壁で囲まれた所を1つずつ数える。壁の切れ目が 1.3m までなら出入口とみなして、そこでも分ける
// S.floor と S.floorc は、いちばん広い所の床。ちがう床の所だけを S.yuka に { f:床, c:色, c2:タイルの2色目, r:[[左, 右, 奥, 手前], …] } で持つ
// 壁も同じで、S.paper などはいちばん広い所の壁。ちがう壁の所だけを S.nuri に { paper, wallc, low, lowc, lowh, r } で持つ。仕切り壁は、面ごとに、向いている所の壁になる
// 壁を動かしたときは、重なりがいちばん大きい所の床を引きつぐ。だから、壁を少し動かしても床は入れかわらない
// game.js の中の物は G で受けとる(kabe.js と同じ)
const YUKA_GAP = 1.3, YUKA_MIN = 0.3; // 出入口とみなす切れ目の長さ(m)。これより小さい所(㎡)は数えない
const makeYuka = G => {
  const E = 1e-4, uniq = l => l.sort((a, b) => a - b).filter((v, i) => !i || v - l[i - 1] > E), r3 = v => +v.toFixed(3), T = KABE_T;
  const over = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[2], b[2]));
  // 壁のはしから、まっすぐ先の壁までの切れ目
  function gapsOf(list) {
    const out = []; for (const k of list) for (const s of [1, -1]) {
      const end = s > 0 ? k.b : k.a, L = (k.x ? G.S.w : G.S.d) / 2; let far = L - s * end;
      if (list.some(q => q !== k && (k.x ? [end - s * 0.01, k.c] : [k.c, end - s * 0.01]).every((v, i) => v > q.r[i * 2] - E && v < q.r[i * 2 + 1] + E))) continue; // ほかの壁にうまっているはし
      for (const q of list) { if (q === k) continue; const [u0, u1, v0, v1] = k.x ? q.r : [q.r[2], q.r[3], q.r[0], q.r[1]]; if (v1 < k.c - T / 2 + E || v0 > k.c + T / 2 - E) continue; const go = s > 0 ? u0 - end : end - u1; if (go > -E) far = Math.min(far, go); }
      if (far < 0.02 || far > YUKA_GAP) continue; const a = Math.min(end, end + s * far), b = Math.max(end, end + s * far); out.push({ x: k.x, c: k.c, r: k.x ? [a, b, k.c - T / 2, k.c + T / 2] : [k.c - T / 2, k.c + T / 2, a, b] });
    } return out.filter((g, i) => !out.slice(0, i).some(o => g.r.every((v, n) => Math.abs(v - o.r[n]) < 0.01)));
  }
  // ます目をまとめて、少ない四角にする
  const merge = rects => { const rows = []; for (const r of [...rects].sort((a, b) => a[2] - b[2] || a[0] - b[0])) { const l = rows.at(-1); if (l && Math.abs(l[2] - r[2]) < E && Math.abs(l[3] - r[3]) < E && Math.abs(l[1] - r[0]) < E) l[1] = r[1]; else rows.push([...r]); }
    const out = []; for (const r of rows) { const l = out.find(o => Math.abs(o[0] - r[0]) < E && Math.abs(o[1] - r[1]) < E && Math.abs(o[3] - r[2]) < E); if (l) l[3] = r[3]; else out.push(r); } return out; };
  const areas = l => l.slice(0, 60).filter(r => Array.isArray(r) && r.length === 4 && r.every(v => Number.isFinite(v) && Math.abs(v) <= 3.6) && r[0] < r[1] && r[2] < r[3]).map(r => r.map(r3));
  let memo = null, memoKey = '';
  function plan() { // { rooms:[{ rects, area, at }] 広い順, gaps, walls }
    const list = G.walls(), S = G.S, k = JSON.stringify([S.w, S.d, list.map(q => q.r)]); if (k === memoKey) return memo;
    const W = S.w / 2, D = S.d / 2, solid = list.map(q => q.r), gaps = list.length ? gapsOf(list) : [], every = [...solid, ...gaps.map(g => g.r)], clip = (v, L) => Math.min(L, Math.max(-L, v));
    const xs = uniq([-W, W, ...every.flatMap(r => [clip(r[0], W), clip(r[1], W)])]), zs = uniq([-D, D, ...every.flatMap(r => [clip(r[2], D), clip(r[3], D)])]), n = xs.length - 1, m = zs.length - 1, at = new Int16Array(n * m).fill(-1), rooms = [];
    const isIn = (x, z, r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (xs[i] + xs[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2; if (every.some(r => isIn(x, z, r))) at[j * n + i] = -2; }
    for (let q = 0; q < n * m; q++) { if (at[q] !== -1) continue; const todo = [q], cells = []; at[q] = 0;
      while (todo.length) { const c = todo.pop(), i = c % n, j = (c - i) / n; cells.push([xs[i], xs[i + 1], zs[j], zs[j + 1]]); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < n && b < m && at[b * n + a] === -1) { at[b * n + a] = 0; todo.push(b * n + a); } }
      const rects = merge(cells), area = rects.reduce((s, r) => s + over(r, r), 0), big = rects.reduce((a, b) => over(b, b) > over(a, a) ? b : a); rooms.push({ rects, area, at: [(big[0] + big[1]) / 2, (big[2] + big[3]) / 2] }); }
    memoKey = k; return memo = { all: rooms, rooms: rooms.filter(r => r.area >= YUKA_MIN).sort((a, b) => b.area - a.area || a.at[0] - b.at[0] || a.at[1] - b.at[1]), gaps, walls: solid };
  }
  const pick3 = o => ({ f: o.f, ...o.c && { c: o.c }, ...isTile(o.f) && o.c2 && { c2: o.c2 } }), main = () => pick3({ f: G.S.floor, c: G.S.floorc, c2: G.S.floorc2 }), same = (a, b) => a.f === b.f && (a.c || '') === (b.c || '') && (a.c2 || '') === (b.c2 || '');
  const setMain = o => { const S = G.S; S.floor = o.f; if (o.c) S.floorc = o.c; else if (!REAL) delete S.floorc; if (o.c2) S.floorc2 = o.c2; else delete S.floorc2; };
  // その所の床。前に決めた所との重なりで選ぶ。壁を動かしただけ(所の数が同じ)なら、大きく広げても、もとの床がついてくる
  let count = 0;
  const share = (room, y) => room.rects.reduce((n, a) => n + y.r.reduce((v, b) => v + over(a, b), 0), 0), restOf = (room, l) => room.area - l.reduce((n, y) => n + share(room, y), 0);
  function choose(room, l) { // l のうち、その所に当てはまる物。なければ null(いちばん広い所と同じ)
    let best = null, most = 0; for (const y of l) { const s = share(room, y); if (s > most) { most = s; best = y; } } if (!best) return null;
    const { rooms } = plan(), rest = restOf(room, l), moved = rooms.length === count && most > best.r.reduce((n, r) => n + over(r, r), 0) * 0.6 && rooms.some(q => q !== room && restOf(q, l) > rest);
    return most > rest + E || moved ? best : null;
  }
  const floorOf = room => { const y = choose(room, G.S.yuka || []); return y ? pick3(y) : main(); };
  const areaOf = q => q.rects.map(r => r.map(r3));
  function write(floors) { // floors は広い順の、それぞれの床
    const S = G.S, { rooms } = plan(); setMain(floors[0]);
    const l = rooms.map((q, i) => [q, floors[i]]).slice(1).filter(([, f]) => !same(f, floors[0])).map(([q, f]) => ({ ...pick3(f), r: areaOf(q) })); if (l.length) S.yuka = l; else delete S.yuka;
  }
  // 壁も同じように
  const WALL = ['paper', 'wallc', 'wallc2', 'low', 'lowc', 'lowc2', 'lowh'], wallFrom = o => Object.fromEntries(WALL.filter(k => o[k] !== undefined).map(k => [k, o[k]])), sameWall = (a, b) => WALL.every(k => a[k] === b[k]);
  const wallOf = room => wallFrom(choose(room, G.S.nuri || []) || G.S), walled = () => !!G.S.nuri?.length;
  function writeWalls(l) { const S = G.S, { rooms } = plan(); for (const k of WALL) if (l[0][k] === undefined) delete S[k]; else S[k] = l[0][k]; const o = rooms.map((q, i) => [q, l[i]]).slice(1).filter(([, w]) => !sameWall(w, l[0])).map(([q, w]) => ({ ...wallFrom(w), r: areaOf(q) })); if (o.length) S.nuri = o; else delete S.nuri; }
  // 壁の1面を、向いている所ごとに分ける。line: 面のある線 dir: 向き p から q: 部屋の中での横の場所。返すのは [左, 右, 壁](面の中の横の位置、左から)
  function spans(alongX, line, dir, p, q) {
    const v = line + dir * 0.02, o = alongX ? 0 : 2, i = alongX ? 2 : 0, mid = (p + q) / 2, right = alongX ? dir : -dir, { all, rooms } = plan(), l = [];
    for (const m of all) { const w = rooms.includes(m) ? wallOf(m) : wallFrom(G.S); for (const r of m.rects) if (v > r[i] && v < r[i + 1]) { const a = Math.max(p, r[o]), b = Math.min(q, r[o + 1]); if (b - a > E) l.push([a, b, w]); } }
    l.sort((a, b) => a[0] - b[0]); if (!l.length) l.push([p, q, wallFrom(G.S)]); l[0][0] = p; l.at(-1)[1] = q; for (let n = 1; n < l.length; n++) l[n - 1][1] = l[n][0] = (l[n - 1][1] + l[n][0]) / 2;
    const out = []; for (const e of l) { const z = out.at(-1); if (z && sameWall(z[2], e[2])) z[1] = e[1]; else out.push([...e]); }
    return out.map(([a, b, w]) => [...[(a - mid) * right, (b - mid) * right].sort((x, y) => x - y), w]).sort((a, b) => a[0] - b[0]);
  }
  const sideOf = n => { const W = G.S.w / 2, D = G.S.d / 2; return n === 'n' ? spans(true, -D, 1, -W, W) : n === 's' ? spans(true, D, -1, -W, W) : n === 'w' ? spans(false, -W, 1, -D, D) : spans(false, W, -1, -D, D); };
  // 三角の並びを、横 a から b の間だけにする
  function slice(tris, a, b) {
    const out = [], cut = (poly, x, s) => { const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], u = (p[0] - x) * s, v = (q[0] - x) * s; if (u >= 0) o.push(p); if (u * v < 0) o.push(p.map((e, n) => e + (q[n] - e) * u / (u - v))); }); return o; };
    for (const t of tris) { let l = t; if (Math.min(...t.map(p => p[0])) < a) l = cut(l, a, 1); if (Math.max(...t.map(p => p[0])) > b) l = cut(l, b, -1); for (let i = 1; i + 1 < l.length; i++) out.push([l[0], l[i], l[i + 1]]); } return out;
  }
  const shape = tris => { const g = new THREE.BufferGeometry(), l = tris.flat(); for (const [k, a, n] of [['position', 0, 3], ['normal', 3, 3], ['uv', 6, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l.flatMap(v => v.slice(a, a + n)), n)); return g; };
  // 使った絵は少しだけ取っておき、古い物から片づける
  const kept = new Map(), keep = (k, make, drop) => { let v = kept.get(k); if (v) kept.delete(k); else v = make(); kept.set(k, v); if (kept.size > 24) { const [old, o] = kept.entries().next().value; kept.delete(old); o.drop?.(); } return v; };
  const toyFloor = (f, c, c2) => { const q = duo(f, c || TILE_TOY[f], c2); return keep('yuka' + f + q, () => { const t = floorTexture(f, q); return { t, drop: () => t.dispose() }; }).t; };
  const paperOf = w => { const c = duo(w.paper, w.wallc, w.wallc2); if (REAL || imgOf(w.paper)) return surface(w.paper, c); const o = keep('kami' + w.paper + c, () => { const t = wallTexture(w.paper, c); return { t, drop: () => t.dispose() }; }); return new THREE.MeshStandardMaterial({ map: o.t, roughness: 0.95 }); };
  // 1面ぶんの壁を、所ごとに貼る。geo: 面(厚みがあってもよい) front: 部屋の中から見える面の z rects: 壁の物の四角 gaps: 幅木を切る所 low: 下の壁を付けるか
  function paintWall(g, len, geo, segs, own, { front, rects, gaps = [], low = true, foot = !REAL, cast = REAL, rest }) {
    const src = geo.index ? geo.toNonIndexed() : geo, { position: P, normal: N, uv: U } = src.attributes, face = [], side = [], back = [], made = [];
    for (let i = 0; i < P.count; i += 3) { const t = [0, 1, 2].map(k => [P.getX(i + k), P.getY(i + k), P.getZ(i + k), N.getX(i + k), N.getY(i + k), N.getZ(i + k), U.getX(i + k), U.getY(i + k)]);
      if (t.every(v => v[5] > 0.9 && v[2] > front - 1e-4)) face.push(t); else if (t.every(v => Math.abs(v[5]) < 0.5 && Math.abs(v[0]) < len / 2 + 0.01) && t.some(v => v[1] > 0.001) && t.some(v => v[1] < KABE_H - 0.001) && !t.every(v => Math.abs(v[4]) < 0.5 && Math.abs(Math.abs(v[0]) - len / 2) < 0.011)) side.push(t); else back.push(t); } // side: 窓の穴の内がわ
    if (back.length && rest) { const m = own(shape(back), rest); m.castShadow = cast; m.receiveShadow = true; m.position.z = -front; g.add(m); }
    segs.forEach(([a, b, w], n) => {
      const pic = imgOf(w.paper), last = n === segs.length - 1, tris = slice(face, n ? a : -99, last ? 99 : b).map(t => t.map(v => [...v.slice(0, 6), ...REAL || pic ? [v[0], v[1]] : [v[0] + len / 2, v[1] / KABE_H]]));
      const mine = side.filter(t => { const x = (t[0][0] + t[1][0] + t[2][0]) / 3; return (n === 0 || x >= a) && (last || x < b); }), h = w.lowh ?? DADO_H, on = low && !!w.low;
      const [upper, lower] = on ? cutAt(shape([...tris, ...mine]), h, z => z > front - 1e-4) : [shape([...tris, ...mine])], m = own(upper, paperOf(w)); m.castShadow = cast; m.receiveShadow = true; m.position.z = -front; g.add(m); made.push(m);
      if (on) makeDado(g, len, lower.translate(0, 0, -front), own, { kind: w.low, h, c: w.lowc || lowFirst(w.low, REAL), c2: w.lowc2, rects: rects(h + 0.02), cache: keep('low' + REAL + w.low + w.lowc + w.lowc2, () => ({ drop() { this.low?.dispose(); } })), span: [a, b] });
      else if (foot) { let p = a; for (const [l, r] of [...gaps, [b, b]]) { const e = Math.min(b, l); if (e - p > 0.005) { const f = own(new THREE.BoxGeometry(e - p, 0.09, 0.025).translate((p + e) / 2, 0.045, 0.0125), new THREE.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.9 })); f.receiveShadow = true; g.add(f); } p = Math.max(p, r); } }
    });
    geo.dispose(); if (src !== geo) src.dispose(); return made;
  }
  // ---------- 選んでいる所 ----------
  let want = null; // null: まだ選んでいない 'all': ぜんぶ [x, z]: その場所
  const at = () => { const { rooms } = plan(); if (rooms.length < 2) return -1; if (!want) return on() || walled() ? 0 : -1; if (want === 'all') return -1; const i = rooms.findIndex(q => q.rects.some(r => over(r, r) && want[0] >= r[0] - E && want[0] <= r[1] + E && want[1] >= r[2] - E && want[1] <= r[3] + E)); return i < 0 ? 0 : i; };
  // ---------- 形 ----------
  const flat = (rects, uv) => { const P = [], N = [], U = [], I = []; for (const [x0, x1, z0, z1] of rects) { const k = P.length / 3; for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) { P.push(x, 0, z); N.push(0, 1, 0); U.push(...uv(x, z)); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
  const own = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.userData.own = true; m.receiveShadow = true; return m; };
  let group = null, key = '', built = false;
  function build() {
    const S = G.S, g = new THREE.Group(), { all, rooms, gaps } = plan(), kinds = new Map(), sill = [], floors = new Map(all.map(q => [q, rooms.includes(q) ? floorOf(q) : main()]));
    const add = (f, rects) => { const k = f.f + '/' + (f.c || '') + '/' + (f.c2 || ''); if (!kinds.has(k)) kinds.set(k, { ...f, rects: [] }); kinds.get(k).rects.push(...rects); };
    for (const [q, f] of floors) if (f.f === 'tatami1') { const x0 = Math.min(...q.rects.map(r => r[0])), x1 = Math.max(...q.rects.map(r => r[1])), z0 = Math.min(...q.rects.map(r => r[2])), z1 = Math.max(...q.rects.map(r => r[3])); g.add(...Tatami.lay(x1 - x0, z1 - z0, f.c || '', REAL, own, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, rects: q.rects })); } else add(f, q.rects);
    // 出入口。両がわの床が同じならつなげて、ちがえば敷居を渡す
    const near = (x, z) => all.find(q => q.rects.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]));
    for (const { x, c, r } of gaps) { const mid = x ? (r[0] + r[1]) / 2 : (r[2] + r[3]) / 2, [a, b] = [-1, 1].map(s => { const v = c + s * (T / 2 + 0.02); return floors.get(near(...x ? [mid, v] : [v, mid])); }); if (a && b && same(a, b) && a.f !== 'tatami1') add(a, [r]); else sill.push(r); }
    for (const { f, c, c2, rects } of kinds.values()) {
      const pic = imgOf(f), W = S.w / 2, D = S.d / 2; let mat, uv = pic ? (x, z) => [x, -z] : (x, z) => [x + W, D - z];
      if (REAL || pic) mat = surface(f, duo(f, c, c2), undefined, 0.5); else { const t = isTile(f) ? toyFloor(f, c, c2) : G.texCache[f] ||= floorTexture(f); t.repeat.set(S.w / 2, S.d / 2); uv = (x, z) => [(x + W) / S.w, (D - z) / S.d]; mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); }
      g.add(own(flat(rects, uv), mat));
    }
    for (const r of sill) { const w = r[1] - r[0], d = r[3] - r[2], m = own(new THREE.BoxGeometry(w, 0.012, d), REAL ? surface('wood', '#8a6a4c') : new THREE.MeshStandardMaterial({ color: '#c39a72', roughness: 0.85 })), uv = m.geometry.attributes.uv, p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, ...w > d ? [p.getX(i), p.getZ(i)] : [p.getZ(i), p.getX(i)]); m.position.set((r[0] + r[1]) / 2, 0, (r[2] + r[3]) / 2); g.add(m); }
    if (REAL) g.traverse(o => { if (o.material) o.material.envMapIntensity = G.env; }); return g;
  }
  const free = g => { g.parent?.remove(g); g.traverse(o => { if (o.userData.own) { o.geometry.dispose(); o.material.dispose(); } }); };
  const on = () => !!G.S.yuka?.length;
  // ---------- 選んだ所を、少しの間だけ色で知らせる ----------
  let glow = null;
  function flash(i) {
    if (glow) { glow.parent.remove(glow); glow.geometry.dispose(); glow.material.dispose(); glow = null; } G.redraw(); const { rooms } = plan(), l = i < 0 ? rooms : [rooms[i]]; if (!l[0]) return;
    const m = glow = new THREE.Mesh(flat(l.flatMap(q => q.rects), () => [0, 0]), new THREE.MeshBasicMaterial({ color: REAL ? '#ffb347' : '#ffc93c', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.position.y = 0.004; m.renderOrder = 2; G.scene.add(m);
    const t0 = performance.now(), step = now => { if (glow !== m) return; const t = (now - t0) / 1100; if (t >= 1) { m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); glow = null; } else m.material.opacity = 0.5 * Math.min(1, 2 - t * 2); G.redraw(); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  // 見取り図に塗る色
  const TOY = { wood: '#d6a06a', dark: '#7d5140', tatami: '#c0c484', tatami1: '#c6c98a', tile: '#c8dada', carpet: '#cfa9a3' };
  const blend = (k, c, c2) => { const [a, b = a] = duo(k, c, c2).split('/'); return '#' + new THREE.Color(a).lerp(new THREE.Color(b), k === 'rokutile' ? 0.33 : 0.5).getHexString(); }; // 2色のタイルは、間の色
  const wallTint = w => imgOf(w.paper) ? '#d8cfc4' : isTile(w.paper) ? blend(w.paper, w.wallc, w.wallc2) : w.wallc;
  const tint = f => imgOf(f.f) ? '#d8cfc4' : isTile(f.f) ? blend(f.f, f.c || tileFirst(f.f), f.c2) : REAL ? f.c : TOY[f.f] || '#d8cfc4';
  return {
    plan, floorOf, on, flash, at,
    walled, wallOf, sideOf, spans, paintWall, toyFloor,
    // 壁が変わったかを見る文字
    wallKey: () => walled() ? '%' + JSON.stringify(['n', 's', 'w', 'e'].map(sideOf).map(l => l.map(([a, b, w]) => [r3(a), r3(b), w]))) : '',
    lowMost: () => Math.max(0, ...plan().rooms.map(wallOf).filter(w => w.low).map(w => w.lowh ?? DADO_H)),
    // 今選んでいる所の壁。ぜんぶを選んでいて、ちがう物がまざっている所は undefined
    getWall() { const { rooms } = plan(), i = at(), n = w => ({ ...w, low: w.low || '' }); if (rooms.length < 2) return n(wallFrom(G.S)); if (i >= 0) return n(wallOf(rooms[i])); const l = rooms.map(wallOf).map(n); return Object.fromEntries(WALL.map(k => [k, l.every(w => w[k] === l[0][k]) ? l[0][k] : undefined])); },
    // edit(壁) で、選んでいる所の壁を書きかえる
    setWall(edit) { const { rooms } = plan(), i = at(); if (rooms.length < 2) { delete G.S.nuri; edit(G.S); return; } const l = rooms.map(wallOf); l.forEach((w, n) => { if (i < 0 || n === i) edit(w); }); writeWalls(l); },
    many: () => plan().rooms.length > 1,
    // 今選んでいる所の床。ぜんぶを選んでいて、床がまざっているときは f がない
    get() { const { rooms } = plan(), i = at(); if (rooms.length < 2) return main(); if (i >= 0) return floorOf(rooms[i]); const l = rooms.map(floorOf); return l.every(f => same(f, l[0])) ? l[0] : {}; },
    set(f, c, c2) { const { rooms } = plan(), i = at(), to = pick3({ f, c: c || (isTile(f) ? tileFirst(f) : REAL && G.S.floorc), c2 }); if (rooms.length < 2 || i < 0) { setMain(to); delete G.S.yuka; return; } const l = rooms.map(floorOf); l[i] = to; write(l); },
    pick(i) { want = i < 0 ? 'all' : [...plan().rooms[i].at]; flash(i); },
    tap(x, z) { const W = G.S.w / 2 - 0.03, D = G.S.d / 2 - 0.03; x = Math.min(W, Math.max(-W, x)); z = Math.min(D, Math.max(-D, z)); const i = plan().rooms.findIndex(q => q.rects.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3])); if (i < 0 || plan().rooms.length < 2) return false; this.pick(i); return true; },
    name: () => { const i = at(); return i < 0 ? '' : plan().rooms[i].at.map(r3).join(); },
    // 変更のあとに呼ぶ。今の壁の形に合わせて、床の持ち場を書きなおす
    settle() { const { rooms } = plan(); const f = on() && rooms.map(floorOf), w = walled() && rooms.map(wallOf); if (f?.length) write(f); if (w?.length) writeWalls(w); count = rooms.length; },
    know() { count = plan().rooms.length; }, // 部屋を開いたときと、もどしたとき
    stale() { group = null; key = ''; built = on(); },
    // 描く前に呼ぶ。変わったときだけ作り直す
    sync() {
      if (built !== on()) G.buildRoom(); if (!on()) return;
      const S = G.S, now = JSON.stringify([count, REAL, S.w, S.d, S.floor, S.floorc, S.floorc2, S.yuka, G.env, G.walls().map(q => q.r)]); if (group && now === key) return; if (group) free(group); group = build(); G.house.add(group); key = now;
    },
    // 見取り図。壁の切れ目は出入口
    map(part) {
      const paint = q => part === 'floor' ? tint(floorOf(q)) : (w => part === 'low' && w.low ? isTile(w.low) ? blend(w.low, w.lowc || tileFirst(w.low), w.lowc2) : w.lowc || '#efe9dd' : wallTint(w))(wallOf(q)), { rooms, walls } = plan(), S = G.S, i = at(), box = r => `M${r3(r[0])} ${r3(r[2])}H${r3(r[1])}V${r3(r[3])}H${r3(r[0])}z`, d = l => l.map(box).join(''), p = 0.14;
      return `<svg viewBox="${-S.w / 2 - p} ${-S.d / 2 - p} ${S.w + p * 2} ${S.d + p * 2}"><path d="${box([-S.w / 2 - p, S.w / 2 + p, -S.d / 2 - p, S.d / 2 + p])}" class="wall"/><path d="${box([-S.w / 2, S.w / 2, -S.d / 2, S.d / 2])}" class="base"/>` + rooms.map((q, n) => `<path d="${d(q.rects)}" fill="${paint(q)}" class="${i < 0 || i === n ? 'on' : ''}" role="button" tabindex="0" data-yuka="${n}" aria-label="変える所 ${n + 1}" aria-pressed="${i === n}"/>`).join('') + `<path d="${d(walls)}" class="wall"/>` + rooms.map((q, n) => i < 0 || i === n ? `<circle cx="${r3(q.at[0])}" cy="${r3(q.at[1])}" r="${r3(Math.min(0.34, Math.sqrt(q.area) * 0.22))}" class="dot"/>` : '').join('') + '</svg>';
    },
    readWalls(raw, ok, okLow, hex, first) {
      if (!Array.isArray(raw)) return []; return raw.slice(0, 40).filter(y => y && typeof y.paper === 'string' && ok(y.paper) && Array.isArray(y.r)).map(y => ({ paper: y.paper, wallc: hex(y.wallc, first(y.paper)), ...isTile(y.paper) && hex(y.wallc2) && { wallc2: y.wallc2 }, ...okLow(y.low) && { low: y.low, lowc: hex(y.lowc, lowFirst(y.low, REAL)), ...isTile(y.low) && hex(y.lowc2) && { lowc2: y.lowc2 }, lowh: Number.isFinite(y.lowh) ? Math.min(DADO_MAX, Math.max(DADO_MIN, y.lowh)) : DADO_H }, r: areas(y.r) })).filter(y => y.r.length);
    },
    // 保存データを読む。ok(f) は、使える床の名前なら true
    read(raw, ok, hex, first) {
      if (!Array.isArray(raw)) return [];
      return raw.slice(0, 40).map(y => y && { ...y, f: tileNow(y.f) }).filter(y => y && typeof y.f === 'string' && ok(y.f) && Array.isArray(y.r)).map(y => ({ ...pick3({ f: y.f, c: first ? hex(y.c, first(y.f)) : isTile(y.f) && hex(y.c, TILE_TOY[y.f]), c2: hex(y.c2) }), r: areas(y.r) })).filter(y => y.r.length);
    },
  };
};

// ---------- 水まわりに合うタイル。目地の色は、タイルの色を変えても変わらない ----------
{
  // 1枚の形。e: ふちまでの遠さ(m) → [タイルか目地か, ふちの丸み]
  const face = (e, joint, round) => [ramp(joint, joint + 0.0011, e), ramp(joint, joint + round, e)], id2 = (a, b, s) => cellAt(mod(a, 64), mod(b, 64), s);
  // k: タイルか目地か id: 1枚ごとの色のちがい t: 2色目のタイルは 0(2色目を選んでいなければ、同じ色)
  const out = (k, soft, id, u, v, t = 1) => { const f = fbm(u * 6, v * 6, 6, 6, 3, 702), dirt = fbm(u * 40, v * 40, 40, 40, 2, 705); return { c: [t, k * (0.8 + 0.1 * id + 0.05 * (f - 0.5)) + (1 - k) * (0.86 + 0.16 * (dirt - 0.5)), 1 - k], h: soft * 0.5 + f * 0.1, r: k * (0.85 + 0.5 * (f - 0.3)) + (1 - k) * 5 }; };
  const hexAt = (x, y) => { // となりとの間が 1 の六角のます目。[まん中からの遠さ(ふちで 0.5), 円としての遠さ, ますの番号]
    const s = Math.sqrt(3) / 2; let best = null, low = 9; const j0 = Math.round(y / s); for (let j = j0 - 1; j < j0 + 2; j++) { const o = mod(j, 2) * 0.5, i = Math.round(x - o), dx = x - i - o, dy = y - j * s, d = Math.hypot(dx, dy); if (d < low) { low = d; best = [Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * s), d, i, j]; } } return best; };
  const GROUT = '#cfccc3';
  PATTERN.kakutile = { two: GROUT, size: [0.8, 0.8], px: [1024, 1024], n: 2.2, at: (u, v) => { const x = u * 8, y = v * 8, i = Math.floor(x), j = Math.floor(y), e = Math.min(x - i, i + 1 - x, y - j, j + 1 - y) * 0.1, [k, soft] = face(e, 0.0013, 0.0036); return out(k, soft, id2(i, j, 710), u, v, (i + j) % 2 ? 0 : 1); } };
  PATTERN.rokutile = { two: '#96938b', size: [1.2, 1.2 * Math.sqrt(3) / 2], px: [1024, 1024], n: 2.2, at: (u, v) => { const [e, , i, j] = hexAt(u * 12, v * 12 * Math.sqrt(3) / 2), [k, soft] = face((0.5 - e) * 0.1, 0.0013, 0.0036); return out(k, soft, id2(mod(i, 12), mod(j, 12), 730), u, v, hexTwo(i, j) ? 0 : 1); } }; // 2色目は3枚に1枚。となりどうしにはならない
  PATTERN.ichitile = { two: '#aaa69d', size: [0.8, 0.8], px: [1024, 1024], n: 1.8, at: (u, v) => { const x = u * 4, y = v * 4, i = Math.floor(x), j = Math.floor(y), e = Math.min(x - i, i + 1 - x, y - j, j + 1 - y) * 0.2, [k, soft] = face(e, 0.0010, 0.0028); return out(k, soft, id2(i, j, 740), u, v, (i + j) % 2 ? 0 : 1); } };
  REAL_FLOORS.push(['kakutile', '角タイル', '#a3c6c9'], ['rokutile', '六角タイル', '#f0eeea'], ['ichitile', '市松タイル', '#2f3032']);
  REAL_WALLS.push(...REAL_FLOORS.slice(-3)); FLOORS.push(['kakutile', '角タイル'], ['rokutile', '六角タイル'], ['ichitile', '市松タイル']); WALLPAPERS.push(...FLOORS.slice(-3)); // 同じタイルを、壁と下の壁でも選べる
}
// 2色の組み合わせ。色は「1色目/2色目」とつなげて surface や wallTexture にわたす。市松は、2色目を選んでいなければ白
const isTile = k => k === 'kakutile' || k === 'rokutile' || k === 'ichitile', tileNow = k => k === 'marutile' ? 'rokutile' : k; // 丸モザイクは、小さすぎて見えないのでやめた
const TILE_COLORS = ['#efefeb', '#a3c6c9', '#7fa3ad', '#dcb9b4', '#a9bfa6', '#d8c9ae', '#34495f', '#2f3032'], TOY_TILE_COLORS = ['#f4f1ea', '#a9d6d9', '#8fb6dd', '#f0b8ac', '#bcd8b8', '#f0cf7e', '#c98f5a', '#5a5c66'], TILE_TOY = { kakutile: '#a9d6d9', rokutile: '#f4f1ea', ichitile: '#5a5c66' };
const tileColors = () => REAL ? TILE_COLORS : TOY_TILE_COLORS, tileTwo = () => tileColors()[0], tileFirst = k => REAL ? REAL_FLOORS.find(e => e[0] === k)[2] : TILE_TOY[k];
const duo = (k, c, c2) => isTile(k) && (c2 || k === 'ichitile') ? (c || tileFirst(k)) + '/' + (c2 || tileTwo()) : c;
const hexTwo = (i, j) => (((i - (j - (j & 1)) / 2 - j) % 3) + 3) % 3 === 0; // 六角のうち、2色目にする物
// シンプルの、W m × H m ぶんの絵
const toyTile = (kind, x, w, h, W, H, col) => {
  const q = w / W, [c1, c2 = c1] = (col || TILE_TOY[kind]).split('/'), fill = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); };
  x.fillStyle = kind === 'rokutile' ? '#bfc9ca' : '#cfcac0'; x.fillRect(0, 0, w, h);
  if (kind === 'rokutile') { const N = W < 2 ? 12 : 21, p = W / N, M = Math.round(H / (p * 0.866) / 2) * 2, s = H / M; // 横は3の倍数、たては偶数で、くり返しがつながる
    for (let j = 0; j <= M; j++) for (let i = -1; i <= N; i++) { const cx = (i + (j % 2) * 0.5) * p, cy = j * s, n = rnd(((i + N) % N) * 17 + (j % M) * 53 + 5); fill(shade(hexTwo(i, j) ? c2 : c1, (n - 0.5) * 0.05), () => { for (let a = 0; a < 6; a++) x.lineTo((cx + Math.sin(a * Math.PI / 3) * p * 0.535) * q, (cy + Math.cos(a * Math.PI / 3) * p * 0.535) * q); }); }
    return; }
  const big = kind === 'ichitile', p = big ? W < 2 ? 0.25 : 0.2 : 0.1, e = big ? 0.003 : 0.004; // 壁は幅1mのくり返しなので、市松は4枚
  for (let j = 0; j * p < H - 0.01; j++) for (let i = 0; i * p < W - 0.01; i++) { const n = rnd(i * 31 + j * 7 + 3), c = (i + j) % 2 ? c2 : c1; fill(big ? c : shade(c, (n > 0.8 ? -0.05 : 0) + (n - 0.5) * 0.05), () => x.roundRect((i * p + e) * q, (j * p + e) * q, (p - e * 2) * q, (p - e * 2) * q, p * 0.07 * q)); }
};
