// 垂れる観葉植物(gtare)と、家具や柵に絡めるつる(gtsuru)
// 鉢は棚や机に置く小物。CATALOG に trail: true を書いた物は、置いた所のふちまでの遠さを測って、つるがふちから自然に垂れる
// つるは crawl: true の壁の物で、家具の上のふち、棚板、ベッドの柵、手すりにも付く(付け方は stick.js から makeTsuru を使う)
// どちらも it.len がつるの長さ。相手の形は、上から見た高さの地図(chart)で調べる
const makeTsuru = (() => {
const TAU = 6.28319, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), V = (x, y, z) => new THREE.Vector3(x, y, z), GREEN = ['#6f8a55', '#4f6f45', '#8ba35c', '#9caf88', '#3f5a48', '#b3b56a', '#7a6a4a', '#a8683f', '#8c4a4a'], SOIL = M('carpet', '#4b382b');
// 長さなどで形が変わるので、使い終わった形は古い順に捨てる
const shapes = new Map(), keepShape = (key, make) => { let g = shapes.get(key); if (g) shapes.delete(key); else g = make(); shapes.set(key, g); if (shapes.size > 90) { const [k, old] = shapes.entries().next().value; shapes.delete(k); old.dispose(); } return g; };

// ---------- 葉とつる ----------
// 葉の右半分のりんかく [まん中からの幅, つけ根からの長さ, 折れ目の長さ]
const LEAVES = {
  pothos: Array.from({ length: 13 }, (_, i) => { const t = i / 12, w = 0.47 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85); return [w, t - 0.14 * (1 - t) ** 6 * (i ? 1 : 0), t]; }),
  ivy: [[0, 0, 0], [0.2, -0.13, 0.02], [0.38, -0.1, 0.06], [0.42, 0.06, 0.12], [0.62, 0.24, 0.24], [0.6, 0.31, 0.32], [0.36, 0.4, 0.42], [0.25, 0.48, 0.5], [0.24, 0.66, 0.66], [0.14, 0.86, 0.85], [0, 1.04, 1.04]],
  small: [[0, 0, 0], [0.24, 0.1, 0.12], [0.36, 0.34, 0.34], [0.32, 0.6, 0.6], [0.17, 0.86, 0.86], [0, 1, 1]],
};
const KIND = { pothos: { leaf: 'pothos', len: 0.062, gap: 0.034, stem: 0.0018, cup: 0.3 }, ivy: { leaf: 'ivy', len: 0.047, gap: 0.027, stem: 0.0014, cup: 0.16 }, hana: { leaf: 'small', len: 0.033, gap: 0.019, stem: 0.0013, cup: 0.22 } };
const put3 = (P, ...v) => { for (const e of v) P.push(e.x, e.y, e.z); };
// o から A の向きへのびる葉。N は表の向き
function leaf(P, shape, o, A, N, len, cup) {
  N = N.clone().addScaledVector(A, -N.dot(A)); if (N.lengthSq() < 1e-4) N.set(0, 0, 1).addScaledVector(A, -A.z); N.normalize(); const B = V().crossVectors(A, N).normalize(), S = LEAVES[shape];
  const at = (q, sg) => { const [w, v] = S[q]; return o.clone().addScaledVector(A, v * len).addScaledVector(B, sg * w * len).addScaledVector(N, (w * cup - v * v * 0.26) * len); }, mid = q => { const v = S[q][2]; return o.clone().addScaledVector(A, v * len).addScaledVector(N, (-0.035 - v * v * 0.26) * len); };
  for (let q = 0; q < S.length - 1; q++) for (const sg of [-1, 1]) { const a = mid(q), b = mid(q + 1), d = at(q, sg), e = at(q + 1, sg); if (sg > 0) put3(P, a, d, b, b, d, e); else put3(P, a, b, d, b, e, d); }
}
const mesh = P => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); const f = g.attributes.normal.array.slice(); smooth(g); const n = g.attributes.normal.array; // 裏表がぴったり重なる所は、ならすと向きが消えて黒い点になる
  for (let i = 0; i < n.length; i += 3) if (!(n[i] * f[i] + n[i + 1] * f[i + 1] + n[i + 2] * f[i + 2] > 0.25)) { const l = Math.hypot(f[i], f[i + 1], f[i + 2]); for (let j = 0; j < 3; j++) n[i + j] = l > 0.5 ? f[i + j] : j === 1 ? 1 : 0; }
  return g; };
const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal');
// つるの茎。C の並びを、まとめて1つの形にする
function stems(P, C, r) {
  for (const c of C) { const n = Math.max(4, Math.round(c.getLength() / 0.012)), g = new THREE.TubeGeometry(c, n, r, 5).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count * 3; i++) P.push(p.array[i]); g.dispose(); }
}
// つる1本に葉をつける。out(点, t) は葉の表が向く方。P は色ごとの入れ物
function dress(P, F, kind, c, seed, out, o = {}) {
  const K = KIND[kind], L = c.getLength(), n = Math.max(2, Math.round(L / (K.gap * (o.gap || 1)))), a0 = o.from || 0;
  for (let i = 0; i < n; i++) { const id = seed * 37 + i, t = Math.min(1, a0 + (1 - a0) * (i + 0.75) / n), p = c.getPointAt(t), T = c.getTangentAt(t), N = out(p, t).clone().normalize(), s = i % 2 ? 1 : -1, last = i === n - 1, side = V().crossVectors(T, N); if (side.lengthSq() < 0.03) side.set(1, 0, 0); side.normalize();
    const len = K.len * (o.size || 1) * (1 - (o.taper ?? 0.45) * t) * (0.8 + rnd(id + 0.2) * 0.42), hang = -0.25 - 0.6 * rnd(id + 0.5), A = last ? T.clone() : side.multiplyScalar(s * (0.7 + rnd(id + 0.4) * 0.45)).addScaledVector(T, 0.25).addScaledVector(N, 0.18 + rnd(id + 0.6) * 0.4); A.y += (last ? 0 : hang * Math.max(0, 1 - Math.abs(N.y)) * 0.9) - (o.sag || 0); A.normalize();
    const base = p.clone().addScaledVector(A, len * 0.22).addScaledVector(N, len * (0.08 + rnd(id + 0.7) * 0.22)), W = V().crossVectors(A, N).normalize().multiplyScalar(0.0007), tone = rnd(id + 0.9) > 0.66 ? 1 : 0, q = P[tone]; put3(q, p.clone().add(W), base.clone().add(W), base.clone().sub(W), p.clone().add(W), base.clone().sub(W), p.clone().sub(W));
    if (o.bare && p.y > 0.0 && p.y < POTH * 0.95 && rnd(id + 1.9) > 0.35) continue; const N2 = N.clone().add(V((rnd(id + 1.1) - 0.5) * 0.8, 0.45 + (rnd(id + 1.2) - 0.5) * 0.5, (rnd(id + 1.3) - 0.5) * 0.6)); leaf(q, K.leaf, base, A, N2, len, K.cup);
    if (F && !last && rnd(id + 1.7) > 0.72) F.push([base.clone().addScaledVector(N, 0.012).addScaledVector(A, len * 0.25), N2.normalize(), 0.0095 * (0.85 + rnd(id + 1.8) * 0.4)]);
  }
}
// 5枚の花びらの小さな花
function flower(P, Y, [p, N, r], seed) { const X = V(0, 1, 0.3).cross(N).normalize(), Z = V().crossVectors(N, X), a0 = rnd(seed) * TAU, at = (a, q, h) => p.clone().addScaledVector(X, Math.sin(a) * q * r).addScaledVector(Z, Math.cos(a) * q * r).addScaledVector(N, h * r);
  for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5, e = [[-0.12, 0.2, 0.05], [-0.5, 0.75, 0.32], [-0.3, 1.08, 0.36], [0, 1.0, 0.26], [0.3, 1.08, 0.36], [0.5, 0.75, 0.32], [0.12, 0.2, 0.05]].map(([d, q, h]) => at(a + d, q, h)), m = at(a, 0.6, 0.14); for (let j = 0; j < 6; j++) put3(P, m, e[j + 1], e[j]); }
  const top = at(0, 0, 0.34); for (let i = 0; i < 6; i++) put3(Y, top, at(i * TAU / 6, 0.24, 0.12), at((i + 1) * TAU / 6, 0.24, 0.12)); }
// つるの集まりを kit に足す。make は { C: 茎, P: 葉, F: 花 } をうめる
function grow(k, key, kind, make, col, stem, petal) {
  const K = KIND[kind], parts = () => { const C = [], P = [[], []], F = kind === 'hana' ? [] : null; make(C, P, F); return { C, P, F }; }; let made; const get = () => made ||= parts(), full = key + '/' + kind;
  k.add(keepShape(full + 's', () => { const q = []; stems(q, get().C, K.stem); return mesh(q); }), paint(stem), 0, 0, 0);
  [col, shade(col, 0.09)].forEach((c, i) => k.add(keepShape(full + i, () => mesh(get().P[i])), bothSides(c), 0, 0, 0));
  if (kind === 'hana') { const fl = i => () => { const A = [], B = []; get().F.forEach((f, j) => flower(A, B, f, j)); return mesh(i ? B : A); }; k.add(keepShape(full + 'f', fl(0)), bothSides(petal), 0, 0, 0); k.add(keepShape(full + 'y', fl(1)), bothSides(M('matte', '#e3b84e')), 0, 0, 0); }
}
// グリーンネックレス。丸い葉が、細い糸に連なる
function beads(k, key, C, col) {
  k.add(keepShape(key + 's', () => { const q = []; stems(q, C(), 0.0008); return mesh(q); }), paint(shade(col, -0.05)), 0, 0, 0);
  [0, 1].forEach(tone => k.add(keepShape(key + tone, () => { const ball = new THREE.SphereGeometry(1, 8, 6).toNonIndexed().attributes.position, P = []; C().forEach((c, ci) => { const L = c.getLength(), n = Math.max(2, Math.round(L / 0.0105)); for (let i = 0; i < n; i++) { const id = ci * 71 + i; if ((rnd(id + 0.3) > 0.6 ? 1 : 0) !== tone) continue; const p = c.getPointAt(Math.min(1, (i + 0.6) / n)), a = rnd(id + 0.5) * TAU, r = 0.0056 * (0.78 + rnd(id + 0.8) * 0.45) * (1 - 0.3 * i / n); p.x += Math.sin(a) * r * 0.95; p.z += Math.cos(a) * r * 0.95; for (let j = 0; j < ball.count; j++) P.push(p.x + ball.getX(j) * r, p.y + ball.getY(j) * r * 1.12, p.z + ball.getZ(j) * r); } }); const g = mesh(P); return g; }), paint(tone ? shade(col, 0.08) : col), 0, 0, 0));
}

// ---------- 垂れる観葉植物 ----------
const POTH = 0.118, RIM = 0.066;
// 鉢から出たつるの通り道。f: { edge: [左, まん中, 右]のふちまでの遠さ(null はふちが遠いか、床), drop: ふちの下のすき間 }
function trails(f, len, count, thin) {
  const list = []; for (let i = 0; i < count; i++) {
    const s = count > 1 ? i / (count - 1) * 2 - 1 : 0, order = (i * (thin ? 7 : 5)) % count / count, a = s * 1.25 + (rnd(i + 0.1) - 0.5) * 0.2, X = s * (thin ? 0.075 : 0.115) + (rnd(i + 0.2) - 0.5) * 0.03, L = len * (0.24 + 0.76 * (1 - order) ** 1.1) * (1 - 0.15 * Math.abs(s)), hop = thin ? 0.008 : 0.03 + rnd(i + 0.4) * 0.03;
    const sa = Math.sin(a), ca = Math.cos(a), R = RIM + (thin ? 0.006 : 0.02), p = [[sa * 0.02, POTH - 0.012, ca * 0.02], [sa * RIM * 0.72, POTH + hop, ca * RIM * 0.72], [sa * R, POTH + hop * 0.35 - 0.002, ca * R]], e = f.edge && f.edge[s < -0.33 ? 0 : s > 0.33 ? 2 : 1];
    if (e == null) { // 近くにふちがない。台の上をはう
      const far = Math.min(f.room, R + 0.03 + L * 0.55), n = Math.max(1, Math.ceil((far - R) / 0.06)), y = thin ? 0.006 : 0.011; p.push([sa * (R + 0.012), 0.045, ca * (R + 0.012)]); for (let j = 1; j <= n; j++) { const q = R + 0.022 + (far - R - 0.022) * j / n, b = a * (1 - 0.35 * j / n) + Math.sin(j * 1.7 + i) * 0.1; p.push([Math.sin(b) * q, y + (j < n ? rnd(i * 5 + j) * 0.006 : 0), Math.cos(b) * q]); }
    } else { // ふちをこえて、下へ
      const z = e + (thin ? 0.009 : 0.016) + rnd(i + 0.6) * 0.012, x = X * (e > 0.2 ? 1.2 : 1), fall = Math.min(L, f.drop - 0.03); if (e > R + 0.05) p.push([sa * (R + 0.014), 0.05, Math.max(ca * (R + 0.014), 0.03)], [x * 0.92, 0.013, Math.max(R + 0.03, e - 0.05)]); p.push([x, thin ? 0.007 : 0.014, Math.max(e - 0.012, ca * R + 0.004)]);
      if (fall > 0.02) { p.push([x * 1.02, -0.022, z]); const n = Math.max(1, Math.round(fall / 0.085)); for (let j = 1; j <= n; j++) { const t = j / n; p.push([x * (1 + 0.12 * t) + Math.sin(j * 1.9 + i * 2.1) * (thin ? 0.004 : 0.013), -0.022 - (fall - 0.022) * t, z + (thin ? 0.002 : 0.008) * Math.sin(j * 1.3 + i)]); } }
    }
    list.push(p);
  } return list;
}
const hangingPot = k => {
  const pose = k.pose || 'pothos', thin = pose === 'pearl', f = k.fall || { edge: [0.1, 0.1, 0.1], drop: 9, room: 0.3, key: 'mihon' }, len = k.len ?? 0.4, key = ['gtare', pose, len, f.key].join('|');
  k.lathe([[0, 0], [0.043, 0], [0.047, 0.004], [0.0595, POTH * 0.86], [0.0615, POTH * 0.87], [RIM, POTH * 0.875], [RIM, POTH - 0.003], [RIM - 0.003, POTH], [RIM - 0.007, POTH], [RIM - 0.009, POTH * 0.84], [0, POTH * 0.83]], k.c, 0, 0, 0); k.cyl(RIM - 0.0085, RIM - 0.0085, 0.004, 0, POTH * 0.84, 0, SOIL);
  if (thin) { beads(k, key, () => { const C = trails(f, len, 15, true).map(curve); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.05 * Math.sqrt((i + 0.5) / 26), h = POTH - 0.006; C.push(curve([[Math.sin(a) * r * 0.6, h - 0.006, Math.cos(a) * r * 0.6], [Math.sin(a) * r, h + 0.004, Math.cos(a) * r], [Math.sin(a + 0.7) * (r + 0.012), h + 0.003, Math.cos(a + 0.7) * (r + 0.012)]])); } return C; }, k.c2); return; }
  grow(k, key, pose, (C, P) => {
    trails(f, len, pose === 'ivy' ? 8 : 7, false).forEach((p, i) => { const c = curve(p); C.push(c); dress(P, null, pose, c, 11 + i, q => q.y < -0.01 ? V((rnd(i) - 0.5) * 0.5, 0.15, 1) : V(q.x * 5, 0.9, q.z * 5 + 0.1), { from: 0.06, taper: 0.4, bare: true }); });
    for (let i = 0; i < 15; i++) { const a = i * 2.4 + 0.4, r = 0.03 + 0.055 * Math.sqrt((i + 0.5) / 15), h = 0.085 - r * 0.45 + rnd(i + 0.4) * 0.03, sa = Math.sin(a), ca = Math.cos(a) * 0.95, c = curve([[sa * 0.012, POTH - 0.014, ca * 0.012], [sa * r * 0.55, POTH + h * 0.75, ca * r * 0.55], [sa * r, POTH + h, ca * r]]); C.push(c); dress(P, null, pose, c, 40 + i, () => V(sa, 0.55, ca), { from: 0.3, taper: 0, gap: 0.5, size: 1.05, sag: 0.5 }); } // こんもりした株
  }, k.c2, shade(k.c2, 0.03));
};

// ---------- 絡めるつる ----------
// まん中が原点。r: 相手の形 { n, H: 高さ, Z: 通る所の奥行き, out: 前の面, inn: 後ろの面(null は後ろに垂らさない), low: 後ろの下の高さ, thin, rod, front } 。無ければ壁に留めた形
const REST = 0.012;
const creeper = k => {
  const pose = k.pose || 'ivy', L = k.len ?? 1, r = k.way, K = KIND[pose], key = ['gtsuru', L, r ? r.key : 'kabe'].join('|'), pins = Math.max(2, Math.round(L / 0.42) + 1);
  if (!r) for (let i = 0; i < pins; i++) k.ball(0.0045, (i / (pins - 1) - 0.5) * (L - 0.06), 0.012, 0.006, M('metal', '#b9a98a'));
  { const m = new THREE.Mesh(roundBox(L, 0.12, 0.06, 0), paint('#000000')); m.position.set(0, r ? 0 : -0.03, r ? 0 : 0.03); m.visible = false; k.g.add(m); } // つかみやすくする
  grow(k, key, pose, (C, P, F) => {
    const at = u => { const q = clamp((u / L + 0.5) * (r.n - 1), 0, r.n - 1), i = Math.min(r.n - 2, Math.floor(q)), t = q - i, g = a => a[i] + (a[i + 1] - a[i]) * t; return { h: g(r.H), z: g(r.Z), o: g(r.out), b: r.inn ? g(r.inn) : null, w: g(r.wide) }; };
    const lines = 2, step = r?.rod ? 0.016 : 0.045, up = r && !r.front && r.inn ? V(0, 0.45, -1) : V(0, 1, 0.55), lean = !!r && !r.front && !!r.inn;
    for (let l = 0; l < lines; l++) { const pts = [], n = Math.ceil(L / step), ph = l * Math.PI + 0.4;
      for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * L * (l ? 0.985 : 1); if (!r) { const q = (u / (L - 0.06) + 0.5) * (pins - 1), sag = Math.sin(Math.PI * (q - Math.floor(q))) * (q > 0 && q < pins - 1 ? 1 : 0); pts.push(V(u, 0.01 - 0.075 * Math.abs(sag) * (l ? 1.25 : 0.9) + Math.sin(i * 1.3 + ph) * 0.006, 0.013 + 0.007 * Math.sin(i * 0.9 + ph))); continue; }
        const a = at(u); if (r.rod) { const R = a.w / 2 + 0.004, w = u * 42 * (l ? -1 : 1) + ph; pts.push(V(u, a.h - a.w / 2 + Math.cos(w) * R, a.z + Math.sin(w) * R)); } // 棒には、ぐるぐる巻きつく
        else { const wave = Math.sin(u * 17 + ph) * 0.7 + Math.sin(u * 41 + ph * 2) * 0.3; pts.push(V(u, a.h + REST * (0.6 + 0.4 * rnd(i + l * 40)), a.z + wave * (r.thin ? Math.max(0.006, a.w * 0.4) : 0.016))); } }
      const c = curve(pts); C.push(c); dress(P, F, pose, c, 100 + l * 9, (p, t) => { if (!r) return V(0, 0.25, 1); if (!r.rod) return up; const a = at(p.x); return V(0, p.y - (a.h - a.w / 2) + 0.012, (p.z - a.z) * 1.2 + 0.008); }, { taper: 0, gap: r?.rod ? 1.05 : 0.95 }); }
    // 下へ垂れる短いつる
    const m = Math.max(3, Math.round(L / 0.095)); for (let i = 0; i < m; i++) { const u = ((i + 0.5 + (rnd(i + 0.15) - 0.5) * 0.7) / m - 0.5) * L * 0.97, back = r && r.inn && (!r.front || i % 3 === 2), long = (lean ? 0.09 : 0.05) + 0.19 * rnd(i + 0.35) ** 1.4 + (i % 4 === 1 ? 0.06 : 0); let p, dir = 1, fall = long;
      if (!r) { p = [[u, -0.02, 0.014], [u + 0.012, -0.055, 0.022]]; for (let j = 1; j <= 3; j++) p.push([u + 0.014 + Math.sin(j * 2 + i) * 0.012, -0.055 - fall * j / 3, 0.021 + 0.004 * Math.sin(j + i)]); }
      else { if (!back && !r.front) continue; const a = at(u); dir = back ? -1 : 1; const z = back ? a.b - 0.013 : a.o + 0.013; fall = Math.min(long, back ? a.h - r.low - 0.02 : a.h - r.floor - 0.03); if (fall < 0.04) continue; p = [[u - 0.02, a.h + 0.008, a.z], [u - 0.006, a.h + 0.012, a.z + (z - a.z) * 0.6], [u, a.h - 0.012, z]]; for (let j = 1; j <= 3; j++) p.push([u + Math.sin(j * 2 + i) * 0.013, a.h - 0.012 - fall * j / 3, z + dir * 0.004 * (1 + Math.sin(j + i))]); }
      const c = curve(p); C.push(c); dress(P, F, pose, c, 200 + i, q => V((rnd(i) - 0.5) * 0.6, 0.2, dir), { from: 0.12, taper: 0.42, size: 0.95 }); }
  }, k.c, k.c2, k.c3);
};

const base = { two: ['植木鉢', '葉', M('leaf', GREEN[0]), GREEN, 'color'] }, vine = { two: ['葉', 'つる', M('leaf', '#7d7650'), GREEN, 'color'] };
joinCatalog({
  gtare: { group: 'small', name: '垂れる観葉植物', small: true, trail: true, vlen: [0.1, 1.2, 0.4], turns: true, tinted: true, w: 0.19, d: 0.19, h: 0.24, m: 'concrete', rc: '#b9b2a6', ...base, forms: { pothos: ['ポトス'], ivy: ['アイビー'], pearl: ['グリーンネックレス'] }, build: hangingPot },
  gtsuru: { mixed: true, group: 'small', name: '絡めるつる', wall: true, stick: true, crawl: true, vlen: [0.4, 3, 1], tinted: true, w: 1, h: 0.3, d: 0.08, y: 1.75, m: 'leaf', rc: '#5f7d4c', ...vine, forms: { ivy: ['アイビー'], pothos: ['ポトス'], hana: ['小さな花つき'] }, build: creeper },
}, 'modern');
{ const like = (t, o) => ({ ...CATALOG[t], ...o }), leafy = c => ['植木鉢', '葉', M('leaf', c), GREEN, 'color']; CATALOG.gtsuru.pal = GREEN;
  FORMS.gtare = { pothos: CATALOG.gtare, ivy: like('gtare', { m: 'gloss', rc: '#efece4', two: leafy('#4f6f45') }), pearl: like('gtare', { h: 0.15, rc: '#a8694c', two: leafy('#86a062') }) };
  FORMS.gtsuru = { ivy: CATALOG.gtsuru, pothos: like('gtsuru', { rc: '#6f8a55' }), hana: like('gtsuru', { rc: '#6b8752', three: ['花', M('matte', '#f7f3ea'), ['#f7f3ea', '#e9a9b4', '#d9566b', '#e8b04a', '#8fa9dc', '#a88bc9'], 'color'] }) }; }

// ---------- 相手の形を調べる ----------
return G => {
  const { byId, defOf, snap } = G, CELL = 0.0125, ray = new THREE.Raycaster();
  const isVine = it => !!CATALOG[it.t].crawl, lenOf = it => { const [a, b, v] = CATALOG[it.t].vlen; return clamp(it.len ?? v, a, b); };
  const defs = new Map(), def = it => { const d = FORMS[it.t][it.pose] || CATALOG[it.t], w = lenOf(it), k = it.t + '/' + (it.pose || '') + w; if (!isVine(it) || w === d.w) return d; let q = defs.get(k); if (!q) defs.set(k, q = { ...d, w }); return q; };
  // 上から見た高さの地図。cap より上は見ない(棚板の高さを調べるとき)
  function chart(o, cap) {
    const g = G.views.get(o.id); if (!g) return null; const memo = g.userData.chart ||= new Map(), key = cap === undefined ? 'top' : cap.toFixed(3); if (memo.has(key)) return memo.get(key);
    const d = defOf(o), W = d.w / 2 + 0.1, D = d.d / 2 + 0.1, nx = Math.ceil(2 * W / CELL), nz = Math.ceil(2 * D / CELL), H = new Float32Array(nx * nz).fill(-1), top = cap ?? 9, set = (i, j, y) => { if (i >= 0 && j >= 0 && i < nx && j < nz && y > H[j * nx + i]) H[j * nx + i] = y; };
    const inv = new THREE.Matrix4(), m = new THREE.Matrix4(), p = [V(), V(), V()]; g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
    g.traverse(q => { if (!q.isMesh || !q.visible) return; m.multiplyMatrices(inv, q.matrixWorld); const pos = q.geometry.attributes.position, idx = q.geometry.index, n = idx ? idx.count : pos.count;
      for (let t = 0; t < n; t += 3) { for (let c = 0; c < 3; c++) p[c].fromBufferAttribute(pos, idx ? idx.getX(t + c) : t + c).applyMatrix4(m); const [a, b, c] = p; if (Math.min(a.y, b.y, c.y) > top) continue;
        for (const e of p) if (e.y <= top) set(Math.floor((e.x + W) / CELL), Math.floor((e.z + D) / CELL), e.y);
        const det = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(det) < 1e-9) continue;
        const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) + W) / CELL)), i1 = Math.min(nx - 1, Math.floor((Math.max(a.x, b.x, c.x) + W) / CELL)), j0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) + D) / CELL)), j1 = Math.min(nz - 1, Math.floor((Math.max(a.z, b.z, c.z) + D) / CELL));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) * CELL - W, z = (j + 0.5) * CELL - D, s = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / det, u = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / det; if (s < -0.001 || u < -0.001 || s + u > 1.001) continue; const y = s * a.y + u * b.y + (1 - s - u) * c.y; if (y <= top) set(i, j, y); } } });
    const map = (x, z) => { const i = Math.floor((x + W) / CELL), j = Math.floor((z + D) / CELL); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : H[j * nx + i]; }; memo.set(key, map); return map;
  }

  // ---------- 鉢: ふちまでの遠さ ----------
  function fall(it) {
    const o = it.p && byId(it.p), far = { edge: null, drop: 0, room: 0.3, key: 'yuka' }; if (!o || defOf(o).pad || defOf(o).nest) return far;
    const f = G.frameOf(o), y = G.baseOf(it) - f.y, map = chart(o, y + 0.012); if (!map) return { ...far, key: 'mada' };
    const back = TURN[(4 - f.r) % 4], [cx, cz] = back(it.x - f.x, it.z - f.z), [ox, oz] = back(...TURN[it.r](0, 1)), [tx, tz] = back(...TURN[it.r](1, 0)), h = (u, q) => map(cx + tx * u + ox * q, cz + tz * u + oz * q);
    let edge = [-0.09, 0, 0.09].map(u => { let last = 0; for (let q = 0; q <= 0.42; q += 0.01) { if (h(u, q) > y - 0.03) last = q; else if (q - last > 0.03) return +(last + 0.005).toFixed(2); } return null; });
    if (edge.includes(null)) return { ...far, key: 'hiroi' }; const e = Math.max(...edge); if (e > 0.36) return { ...far, room: 0.3, key: 'hiroi' };
    let low = -f.y; for (const u of [-0.1, 0, 0.1]) low = Math.max(low, h(u, Math.max(...edge) + 0.03)); // すぐ下に出ている所
    const [wx, wz] = TURN[it.r](0, e + 0.03), X = it.x + wx, Z = it.z + wz; if (Math.abs(X) > G.S.w / 2 - 0.01 || Math.abs(Z) > G.S.d / 2 - 0.01) return { ...far, room: Math.max(0.1, e - 0.02), key: 'kabe' + e }; // 前がすぐ壁
    for (const q of G.S.items) { if (q.id === o.id || q.p || q.wall || q.on || defOf(q).rug || defOf(q).ceil) continue; const a = G.area(q), tall = defOf(q).h; if (tall < f.y + y && X > a[0] - 0.02 && X < a[1] + 0.02 && Z > a[2] - 0.02 && Z < a[3] + 0.02) low = Math.max(low, (defOf(q).top ?? tall) - f.y); } // 下にある家具
    const drop = +(y - low).toFixed(2); return { edge, drop, room: 0.3, key: [...edge, drop].join() };
  }

  // ---------- つる: 上のふち、棚板、柵 ----------
  const NOT = ['pfusen', 'plant', 'mtree', 'jfuton', 'bean', 'lbox', 'lslip', 'cbasket'], goodHost = t => { const d = CATALOG[t]; return !!d && !NOT.includes(t) && (d.group !== 'light' || t === 'danro') && d.group !== 'season' && !d.wall && !d.ceil && !d.small && !d.rug && !d.cat && !d.kabe; }, canHost = o => goodHost(o.t) && !o.p && !o.on;
  const levels = o => { const s = defOf(o).steps, l = [undefined]; if (s) for (const q of s) if (!l.includes(q[4]) && q[4] > 0.1 && q[4] < defOf(o).h - 0.03) l.push(q[4]); return l; };
  const STEP = 0.02;
  // 相手の1つの面について、横の位置ごとの、つるの通り道
  function ridge(o, side, lv) {
    const cap = lv === undefined ? undefined : lv + 0.012, map = chart(o, cap); if (!map) return null; const memo = map.ridge ||= {}, id = side; if (memo[id]) return memo[id];
    const d = defOf(o), wide = (side % 2 ? d.d : d.w) / 2, e = (side % 2 ? d.w : d.d) / 2, [ox, oz] = TURN[side](0, 1), [tx, tz] = TURN[side](1, 0), band = e < 0.36 ? e + 0.06 : 0.22, n = Math.floor(2 * wide / STEP) + 1, rows = [];
    for (let i = 0; i < n; i++) { const u = -wide + (2 * wide - (n - 1) * STEP) / 2 + i * STEP, hs = []; for (let q = -0.06; q <= band + 0.2; q += 0.01) hs.push([e - q, map(tx * u + ox * (e - q), tz * u + oz * (e - q))]);
      let H = -1; for (const [q, h] of hs) if (h > H && e - q <= band) H = h; if (H < 0.2 || lv !== undefined && H < lv - 0.03) { rows.push(null); continue; } const on = hs.map(([, h]) => h > H - 0.014), a = on.indexOf(true); let b = a; while (b + 1 < on.length && (on[b + 1] || on[b + 2])) b++;
      let out = hs[a][0]; for (const [q, h] of hs) if (h > H - 0.26) { out = Math.max(out, q); break; } const w = hs[a][0] - hs[b][0] + 0.01, thin = b < on.length - 1 && w < 0.2, in1 = (() => { let c = b; while (c + 1 < hs.length && hs[c + 1][1] > H - 0.2) c++; return c; })(), under = hs.slice(in1 + 1, in1 + 5).map(q => q[1]); rows.push({ u, H, a: hs[a][0] + 0.005, b: hs[b][0] - 0.005, w, thin, out: out + 0.005, low: Math.max(0, ...under), inn: hs[in1][0] - 0.005 }); }
    return memo[id] = { rows, wide };
  }
  const high = (o, s, lv) => Math.max(0, ...(ridge(o, s, lv)?.rows || []).filter(Boolean).map(q => q.H));
  // 柵の棒か、板か。棒なら、その下が向こうまで空いている
  function hollow(o, side, u, y, z, w) { const g = G.views.get(o.id), [ox, oz] = TURN[side](0, 1), [tx, tz] = TURN[side](1, 0), from = V(ox * (z + 0.25) + tx * u, y - w - 0.03, oz * (z + 0.25) + tz * u), dir = V(-ox, 0, -oz).transformDirection(g.matrixWorld); ray.set(g.localToWorld(from), dir); ray.far = 0.3 + w; return !ray.intersectObject(g, true).some(h => h.object.visible); }
  // it の通り道。乗れない所なら null
  function way(it) {
    const o = byId(it.on); if (!o || !canHost(o)) return null; const lv = levels(o).find(v => (v ?? -1) === (it.lv ?? -1)); if (it.lv !== undefined && lv === undefined) return null; const r = ridge(o, it.side, lv); if (!r) return null; const L = lenOf(it), half = L / 2, key = [it.side, it.u, L].join(), memo = r.ways ||= new Map(), side = blocked(o, it); if (!memo.has(key)) memo.set(key, trace(o, it.side, r, it.u, L)); const w = memo.get(key); if (!w) return null;
    if (side && !w.inn) return { ...w, front: false, key: w.key + 'x' }; return side ? { ...w, front: false, key: w.key + 'x' } : w;
  }
  function trace(o, side, r, u, L) {
    if (Math.abs(u) + L / 2 > r.wide + 0.011) return null; const rows = r.rows, pick = rows.filter(q => q && Math.abs(q.u - u) <= L / 2 + STEP / 2), want = Math.min(rows.length, Math.floor(L / STEP)); if (pick.length < want - 1 || pick.length < 3) return null;
    const hs = pick.map(q => q.H), top = Math.max(...hs), n = pick.length; if (top - Math.min(...hs) > 0.24 || G.frameOf(o).y + top > 2.4) return null; const thin = pick.filter(q => q.thin).length > n * 0.6;
    const avg = (f, m) => pick.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n - 1, i + m); j++) { s += f(pick[j]); c++; } return s / c; }), most = (f, m) => pick.map((_, i) => Math.max(...pick.slice(Math.max(0, i - m), i + m + 1).map(f)));
    const up = most(q => q.H, 1), H = up.map((_, i) => { const l = up.slice(Math.max(0, i - 1), i + 2); return l.reduce((a, b) => a + b) / l.length - top; }), Z = avg(q => thin ? (q.a + q.b) / 2 : q.a - 0.024, 2), wide = avg(q => q.w, 2), out = most(q => q.out, 3), inn = thin ? pick.map((_, i) => Math.min(...pick.slice(Math.max(0, i - 3), i + 4).map(q => q.inn))) : null, low = Math.max(...pick.map(q => q.low)) - top;
    let open = 0; if (thin) for (const t of [0.12, 0.31, 0.5, 0.69, 0.88]) { const q = pick[Math.round(t * (n - 1))]; if (q.w < 0.06 && hollow(o, side, q.u, q.H, q.a, q.w)) open++; } const rod = open >= 3, mid = Z.reduce((a, b) => a + b) / n, rel = a => a.map(v => v - mid);
    const way = { n, top, mid, H, Z: rel(Z), out: rel(out), inn: inn && rel(inn), wide, low, floor: -top, thin, rod, front: true, back: defOf(o).group === 'rest' && side === 2 }; way.key = [o.t, o.pose, side, u, top.toFixed(3), n, H.map(v => (v * 200 | 0)).join(''), mid.toFixed(3), rod].join(); return way;
  }
  // すぐ前が、壁か背の高い家具でふさがっているか
  function blocked(o, it) { const f = G.frameOf(o), d = defOf(o), e = (it.side % 2 ? d.w : d.d) / 2, [ox, oz] = TURN[(f.r + it.side) % 4](0, 1), [tx, tz] = TURN[(f.r + it.side) % 4](1, 0), x = f.x + ox * (e + 0.2) + tx * it.u, z = f.z + oz * (e + 0.2) + tz * it.u; if (Math.abs(x) > G.S.w / 2 || Math.abs(z) > G.S.d / 2) return true;
    return G.S.items.some(q => { if (q.id === o.id || q.p || q.on || q.wall || defOf(q).rug || defOf(q).ceil || defOf(q).h < it.y) return false; const a = G.area(q); return x > a[0] && x < a[1] && z > a[2] && z < a[3]; }); }
  const frame = it => { const o = byId(it.on), w = way(it), f = G.frameOf(o), [ox, oz] = TURN[it.side](0, 1), [tx, tz] = TURN[it.side](1, 0), m = w ? w.mid : (it.side % 2 ? defOf(o).w : defOf(o).d) / 2, [x, z] = TURN[f.r](ox * m + tx * it.u, oz * m + tz * it.u); return { x: f.x + x, z: f.z + z, y: f.y + (w ? w.top : it.y), r: (f.r + it.side) % 4 }; };
  const fits = it => { const w = way(it); if (!w) return false; const l = lenOf(it) / 2; return !G.S.items.some(q => q.id !== it.id && q.t === it.t && isVine(q) && q.on === it.on && q.side === it.side && (q.lv ?? -1) === (it.lv ?? -1) && Math.abs(q.u - it.u) < l + lenOf(q) / 2 - 0.02); };
  // u に近い、付けられる所。入らないときは短くする
  const seek = (it, o, side, u, lv, far = 0.4) => {
    const was = { ...it }, wide = side % 2 ? defOf(o).d : defOf(o).w, full = lenOf(it), min = CATALOG[it.t].vlen[0]; delete it.wall; Object.assign(it, { on: o.id, side }); if (lv === undefined) delete it.lv; else it.lv = lv;
    for (const L of [...new Set([1, 0.8, 0.6, 0.45, 0.3].map(q => Math.max(min, Math.min(wide, full) * q)))]) { if (L > wide + 0.01) continue; it.len = L > full - 1e-6 ? full : +(Math.floor(L * 20 + 1e-6) / 20).toFixed(2); const m = Math.max(0, wide / 2 - it.len / 2); for (let i = 0; i <= 2 * Math.ceil(far / 0.0625); i++) { it.u = clamp(snap(u, 0.0625) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.0625, -m, m); if (fits(it)) { it.y = way(it).top; return true; } } }
    for (const k in it) delete it[k]; Object.assign(it, was); return false;
  };
  return {
    isVine, is: it => !!CATALOG[it.t].vlen, def, lenOf, fits, frame, near: seek, goodHost,
    drop(it) { delete it.lv; },
    // 保存データ
    read(it, i) { const [a, b, v] = CATALOG[it.t].vlen; it.len = Number.isFinite(i.len) ? clamp(i.len, a, b) : v; if (it.on !== undefined && Number.isFinite(i.lv)) it.lv = clamp(i.lv, 0, 2.5); },
    key: it => isVine(it) ? it.on ? 'on' + (way(it)?.key ?? 'mada') : 'kabe' : fall(it).key,
    spec(k, it, d) { k.len = it.id ? lenOf(it) : d.vlen[2]; if (!it.id) return; if (isVine(it)) k.way = it.on ? way(it) : undefined; else k.fall = fall(it); },
    keep(it) { const o = byId(it.on), w = o ? (it.side % 2 ? defOf(o).d : defOf(o).w) : 0, m = Math.max(0, w / 2 - lenOf(it) / 2); it.u = clamp(it.u, -m, m); const q = way(it); if (q) it.y = q.top; },
    // 足したとき。いま選んでいる家具、ベッドの柵、棚の順
    find(it) {
      const was = it.on, mine = byId(G.selected), host = mine?.p ? byId(mine.p) : mine, rank = o => o.id === was ? 0 : 1, full = it.len ??= CATALOG[it.t].vlen[2];
      for (const o of G.S.items.filter(o => canHost(o) && (o.id === was || o === host)).sort((a, b) => rank(a) - rank(b))) { const lv = o.id === was ? it.lv : mine?.p && defOf(o).steps?.[mine.s || 0]?.[4], use = levels(o).includes(lv) ? lv : undefined, f = G.frameOf(o), c = G.camera.position;
        const face = s => { const [x, z] = TURN[(f.r + s) % 4](0, 1); return x * (c.x - f.x) + z * (c.z - f.z) > 0; }, sides = [0, 2, 1, 3].filter(s => o.id === was || !blocked(o, { side: s, u: 0, y: defOf(o).h - 0.05 }) || defOf(o).group === 'rest'), good = s => (o.id === was && s === it.side ? 8 : 0) + (defOf(o).group === 'rest' && s % 2 === 0 ? (ridge(o, s, use)?.rows.filter(q => q?.thin).length || 0) / 20 : 0) + (defOf(o).group === 'rest' && s === 2 && high(o, 2, use) > high(o, 0, use) + 0.15 ? 5 : 0) + (face(s) ? 1 : 0) - (s % 2 ? 0.5 : 0);
        for (const l of [...new Set([use, undefined])]) for (const s of sides.sort((a, b) => good(b) - good(a))) if (seek(it, o, s, o.id === was && s === it.side ? it.u : 0, l, 1)) return true; }
      it.len = full; return false;
    },
    // つかんで動かしているとき。指した所にいちばん近い、家具のふち
    drag(it) {
      it.len = G.drag.from.len ?? it.len; const list = [], a = V(), b = V(), p = V(), q = V(), t = { ...it, len: CATALOG[it.t].vlen[0] };
      for (const o of G.S.items) if (canHost(o)) for (const lv of levels(o)) for (const side of [0, 1, 2, 3]) { const r = ridge(o, side, lv); if (!r) continue; const rows = r.rows.filter(Boolean); if (rows.length < 12) continue; const f = G.frameOf(o), [ox, oz] = TURN[side](0, 1), [tx, tz] = TURN[side](1, 0), at = (w, v) => { const [x, z] = TURN[f.r](ox * w.a + tx * w.u, oz * w.a + tz * w.u); return v.set(f.x + x, f.y + w.H, f.z + z); };
        at(rows[0], a); at(rows.at(-1), b); const far = Math.sqrt(G.ray.ray.distanceSqToSegment(a, b, q, p)); if (far > 0.16) continue; const [nx, nz] = TURN[(f.r + side) % 4](0, 1), away = nx * (G.camera.position.x - f.x) + nz * (G.camera.position.z - f.z) < 0; list.push([far + q.distanceTo(G.camera.position) * 0.02 + (away && !rows[0].thin ? 0.12 : 0) + (blocked(o, { side, u: 0, y: rows[0].H - 0.05 }) && !rows[0].thin ? 0.12 : 0), o, side, lv, rows[0].u + p.distanceTo(a)]); }
      return list.sort((x, y) => x[0] - y[0]).slice(0, 4).some(([, o, s, lv, u]) => seek(it, o, s, u, lv, 0.5));
    },
    // 長さのスライダー
    range(it) { const [a, b] = CATALOG[it.t].vlen; if (!isVine(it)) return [a, b]; const o = it.on && byId(it.on), room = o ? (it.side % 2 ? defOf(o).d : defOf(o).w) : G.wallLen(it.wall); return [a, Math.max(a, Math.min(b, Math.floor(room * 20 + 1e-6) / 20))]; },
    size(it, v) { const old = { ...it }, min = CATALOG[it.t].vlen[0]; it.len = v; if (!isVine(it)) return; const u = it.u; for (; it.len >= min - 1e-6; it.len = +(it.len - 0.05).toFixed(2)) for (let i = 0; i < 24; i++) { it.u = u + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.0625; G.keepIn(it); if (G.fits(it)) return; } for (const k in it) delete it[k]; Object.assign(it, old); },
  };
};
})();
