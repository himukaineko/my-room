// 光る電飾(pdenshoku)。壁にも、つると同じように家具のふち、棚板、柵にも付く(付け方は tsuru.js)
// 電球の色は、色の組み合わせ(LAMP_MIXES)か、1色。CATALOG の mixes は、fill の色えらびに出す組み合わせを替える印
// 光は明かりの数(8つまで)に入れず(glows)、電球そのものと、まわりににじむ淡い光で見せる
const LAMP_MIXES = {
  niji: ['カラフル', '#ff4238', '#ffb02e', '#3fd873', '#3a8dff', '#ff5fb8', '#9a5cff'],
  pastel: ['パステル', '#ffa9c0', '#ffe08f', '#9debc0', '#a3cfff', '#d3b3ff'],
  xmas: ['赤と緑', '#ff3a30', '#2fcf5e', '#ffc255'],
  yuyake: ['夕やけ', '#ff6238', '#ffa334', '#ff5c92', '#ffd06a'],
  umi: ['海', '#3a7bff', '#33cfe6', '#8fe3ff', '#e8f5ff'],
  yume: ['ゆめ色', '#ff7cc6', '#b07bff', '#78c2ff'],
};
{
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), V = (x, y, z) => new THREE.Vector3(x, y, z);
// 長さなどで形が変わるので、使い終わった形は古い順に捨てる
const shapes = new Map(), keep = (key, make) => { let g = shapes.get(key); if (g) shapes.delete(key); else g = make(); shapes.set(key, g); if (shapes.size > 120) { const [k, old] = shapes.entries().next().value; shapes.delete(k); old.dispose(); } return g; };
// 同じ形をたくさん並べて、1つの形にまとめる。list は [位置, 向き(+y がどちらへ向くか), 前の向き, 大きさ]
const Y = V(0, 1, 0), many = (geo, list) => {
  const src = geo.index ? geo.toNonIndexed() : geo, p = src.attributes.position, n = src.attributes.normal, u = src.attributes.uv, c = p.count, P = new Float32Array(c * list.length * 3), N = new Float32Array(P.length), U = new Float32Array(c * list.length * 2), m = new THREE.Matrix4(), X = V(), Z = V(), v = V();
  list.forEach(([o, up, front, s = 1], i) => { X.crossVectors(up, front); if (X.lengthSq() < 1e-5) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, up).normalize(); m.makeBasis(X, up, Z);
    for (let j = 0; j < c; j++) { const q = (i * c + j) * 3; v.fromBufferAttribute(p, j).multiplyScalar(s).applyMatrix4(m).add(o).toArray(P, q); v.fromBufferAttribute(n, j).applyMatrix4(m).toArray(N, q); U[(i * c + j) * 2] = u.getX(j); U[(i * c + j) * 2 + 1] = u.getY(j); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return g; };
const join = list => { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(list.reduce((s, q) => s + q.attributes[k].array.length, 0)); let i = 0; for (const q of list) { a.set(q.attributes[k].array, i); i += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, n)); } return g; };
const curve = pts => new THREE.CatmullRomCurve3(pts, false, 'centripetal'), wire = (C, r) => join(C.map(c => new THREE.TubeGeometry(c, Math.max(4, Math.round(c.getLength() / 0.014)), r, 6).toNonIndexed()));
const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n);

// ---------- 電球の形。根もとが 0 で、+y の向きへのびる ----------
const star = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 0.0135 : 0.027; s[i ? 'lineTo' : 'moveTo'](-Math.sin(a) * r, 0.034 - Math.cos(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelSize: 0.0035, bevelThickness: 0.004, bevelSegments: 3 }); g.translate(0, 0, -0.002); return g; };
// gap 電球のあいだ、cord コードの太さ、glow にじむ光の大きさ、mid 電球のまん中の高さ、cap 口金
const BULB = {
  tsubu: { gap: 0.085, cord: 0.0014, glow: 0.062, mid: 0.012, cap: [0.0036, 0.008], geo: () => lathe([[0.0001, 0.002], [0.0055, 0.004], [0.0078, 0.0095], [0.0074, 0.0155], [0.0048, 0.021], [0.0001, 0.0245]], 10) },
  maru: { gap: 0.165, cord: 0.0026, glow: 0.125, mid: 0.04, cap: [0.0095, 0.021], geo: () => lathe([[0.0085, 0.017], [0.0125, 0.0205], [0.0192, 0.028], [0.0222, 0.0375], [0.0212, 0.0475], [0.0165, 0.056], [0.0088, 0.0612], [0.0001, 0.063]], 18) },
  hoshi: { gap: 0.15, cord: 0.0018, glow: 0.115, mid: 0.034, cap: [0.0042, 0.0095], geo: star },
  tsurara: { gap: 0.07, cord: 0.0014, glow: 0.055, mid: 0.011, cap: [0.0034, 0.007], geo: () => lathe([[0.0001, 0.002], [0.005, 0.0035], [0.0069, 0.009], [0.0065, 0.0145], [0.0042, 0.019], [0.0001, 0.022]], 9) },
};
// ---------- 光 ----------
// 正面に見える所ほど白く明るく、ふちほど色が濃い。書き出しでも使えるように、値は文字で埋めこむ
const glsl = q => `vec3(${[q.r, q.g, q.b].map(v => v.toFixed(4)).join()})`;
const beam = c => cached(matCache, ['denkyu', c, REAL].join(), () => { const q = new THREE.Color(c), P = REAL ? 1.6 : 1.05, body = q.clone().multiplyScalar(P), core = q.clone().lerp(new THREE.Color('#ffffff'), 0.55).multiplyScalar(P * 1.2), m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 });
  const code = `float mieru = abs(dot(normalize(vNormal), normalize(vViewPosition))); outgoingLight = mix(${glsl(body.clone().multiplyScalar(0.62))}, mix(${glsl(body)}, ${glsl(core)}, smoothstep(0.55, 1.0, mieru)), smoothstep(0.05, 0.55, mieru));`;
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', code + '\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => code; return m; });
const mist = c => cached(matCache, 'denkyumist' + c, () => { const t = canvasTexture(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(255,255,255,${Math.pow(1 - i / 12, 2.3)})`); x.clearRect(0, 0, w, h); x.fillStyle = g; x.fillRect(0, 0, w, h); }); return new THREE.MeshBasicMaterial({ map: t, color: c, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); });
const glass = c => M('gloss', '#' + new THREE.Color(c).lerp(new THREE.Color('#e6e3da'), 0.42).getHexString());

// ---------- コードの通り道 ----------
// L 長さ、r 相手の形(tsuru.js の way。無ければ壁)。{ C: コード, B: [電球の根もと, のびる向き, 前の向き], Q: 留め具 }
function lay(pose, L, r) {
  const K = BULB[pose], C = [], B = [], Q = [], ice = pose === 'tsurara', big = pose === 'maru' || pose === 'hoshi', near = r && !r.front && !r.inn; // near: 前がふさがっているので、上にのせる
  const at = u => { const q = clamp((u / L + 0.5) * (r.n - 1), 0, r.n - 1), i = Math.min(r.n - 2, Math.floor(q)), t = q - i, g = a => a[i] + (a[i + 1] - a[i]) * t; return { h: g(r.H), z: g(r.Z), o: g(r.out), b: r.inn ? g(r.inn) : null, w: g(r.wide) }; };
  const dir = r && !r.front && r.inn ? -1 : 1, F = V(0, 0, dir), DOWN = V(0, -1, 0), W = L - 0.04, off = K.cord + (pose === 'maru' ? 0.024 : 0.01);
  // u の所で、コードを留める点
  const hang = u => { if (!r) return V(u, 0, off); const a = at(u); if (r.rod) return V(u, a.h - a.w - 0.002, a.z + dir * (a.w / 2 + 0.003)); if (near) return V(u, a.h + 0.004, a.z); return V(u, a.h - 0.006, dir > 0 ? a.o + off - 0.004 : a.b - off + 0.004); };
  const spread = (c, gap, from, to, put) => { const l = c.getLength(), n = Math.max(1, Math.round((l - from - to) / gap)); for (let i = 0; i <= n; i++) { const t = clamp((from + (l - from - to) * i / n) / l, 0, 1); put(c.getPointAt(t), c.getTangentAt(t), i, n); } };
  if (near) { // 上にのせる。ゆるく波うたせる
    const n = Math.ceil(L / 0.05), c = curve(Array.from({ length: n + 1 }, (_, i) => { const u = (i / n - 0.5) * W, p = hang(u); p.z += Math.sin(u * 15) * 0.012; return p; })); C.push(c);
    spread(c, K.gap * (ice ? 0.8 : 1), 0.03, 0.03, (p, T, i) => { const s = i % 2 ? 1 : -1; B.push([p.clone().add(V(0, pose === 'maru' ? 0.017 : 0.004, 0)), V(0.35, 0, s).normalize(), Y]); }); return { C, B, Q };
  }
  if (r?.rod && !ice) { // 棒には巻きつける。電球は外を向く
    const n = Math.ceil(L / 0.012), turn = big ? 26 : 34, c = curve(Array.from({ length: n + 1 }, (_, i) => { const u = (i / n - 0.5) * W, a = at(u), R = a.w / 2 + K.cord + 0.001; return V(u, a.h - a.w / 2 + Math.cos(u * turn) * R, a.z + Math.sin(u * turn) * R); })); C.push(c);
    spread(c, K.gap * 1.05, 0.02, 0.02, (p, T) => { const a = at(p.x), o = V(0, p.y - (a.h - a.w / 2), p.z - a.z).normalize(); if (big) { const f = V(0, 0, o.z * dir < -0.3 ? -dir : dir); p.y = Math.min(p.y, a.h - a.w * 0.6); p.z = a.z + f.z * (a.w / 2 + 0.012); B.push([p, DOWN, f]); } else B.push([p, V(0.25, o.y * 0.8, o.z).normalize(), F]); }); return { C, B, Q };
  }
  // 留めた所と所のあいだが、ゆるくたるむ
  const spans = Math.max(1, Math.round(W / (ice ? 0.5 : 0.42))), rows = pose === 'tsubu' ? 2 : 1, deep = ice ? 0.018 : pose === 'tsubu' ? 0.085 : 0.06, room = r ? Math.max(0.03, Math.min(...r.H) - r.floor - 0.12) : 9;
  for (let i = 0; i <= spans; i++) Q.push(hang((i / spans - 0.5) * W).add(V(0, 0.001, -dir * off * 0.45)));
  for (let l = 0; l < rows; l++) { const pts = [], n = spans * 12, sag = Math.min(deep * (l ? 0.42 : 1), room); for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * W, q = i / 12, f = q - Math.floor(q), p = hang(u); p.y -= sag * 4 * f * (1 - f) * (0.88 + 0.24 * rnd(Math.min(spans - 1, Math.floor(q)) + l * 9 + 0.3)); pts.push(p); }
    const c = curve(pts); C.push(c); if (ice) continue;
    spread(c, K.gap, l ? K.gap * 0.5 + 0.02 : 0.03, l ? K.gap * 0.5 + 0.02 : 0.03, (p, T, i) => { if (big) B.push([p, V((rnd(i + 0.4) - 0.5) * 0.12, -1, 0).normalize(), F]); else B.push([p, V((rnd(i * 3 + l) - 0.5) * 1.3, i % 2 ? -1 : 0.7, dir * 0.35).normalize(), F]); }); }
  if (ice) { const m = Math.max(3, Math.round(W / 0.078)), LONG = [0.36, 0.16, 0.27, 0.11, 0.42, 0.2, 0.31, 0.14]; // つらら。長さのちがうコードが下がる
    for (let i = 0; i <= m; i++) { const t = 0.012 + 0.976 * i / m, p = C[0].getPointAt(t), fall = Math.min(LONG[(i * 3) % 8] + (rnd(i + 0.7) - 0.5) * 0.05, r ? p.y - r.floor - 0.03 : 9); B.push([p, DOWN, F]); if (fall < 0.07) continue; const w = rnd(i + 0.2) * 6, c = curve([0, 0.34, 0.67, 1].map(q => V(p.x + Math.sin(q * 5 + w) * 0.0035 * q, p.y - fall * q, p.z + dir * 0.002 * q))); C.push(c);
      const n = Math.max(1, Math.round(fall / K.gap)); for (let j = 1; j <= n; j++) { const b = c.getPointAt(j / n); B.push([b, j === n ? DOWN : V(j % 2 ? 0.7 : -0.7, -0.7, dir * 0.2).normalize(), F]); } } }
  return { C, B, Q };
}
const FIRST = { tsubu: 'niji', maru: '#ffb562', hoshi: 'yume', tsurara: '#ffe6c6' };
const lights = k => {
  const pose = k.pose || 'tsubu', K = BULB[pose], L = k.len ?? 1.5, r = k.way?.back && !k.way.rod ? { ...k.way, front: false } : k.way, key = ['denshoku', pose, L, r ? r.key : 'kabe', REAL].join('|'), fc = k.fc || FIRST[pose], cols = LAMP_MIXES[fc]?.slice(1) || [fc], n = cols.length;
  let made; const get = () => made ||= lay(pose, L, r);
  const pick = i => get().B.filter((_, j) => j % n === i), s = REAL ? 1 : 1.2, dull = shade(k.c, -0.02);
  k.add(keep(key + 'cord', () => wire(get().C, K.cord * (REAL ? 1 : 1.25))), paint(k.c), 0, 0, 0);
  k.add(keep(key + 'cap', () => many(new THREE.CylinderGeometry(K.cap[0], K.cap[0] * 0.86, K.cap[1], 12).translate(0, K.cap[1] / 2 - 0.002, 0), get().B.map(([p, d, f]) => [p, d, f, s]))), paint(dull), 0, 0, 0);
  if (!r?.rod && get().Q.length) k.add(keep(key + 'pin', () => many(new THREE.SphereGeometry(0.0048, 10, 8), get().Q.map(p => [p, Y, V(0, 0, 1)]))), paint(M('metal', '#c3b593')), 0, 0, 0);
  cols.forEach((c, i) => { if (get().B.length <= i) return;
    const m = k.add(keep(key + 'b' + n + i, () => many(K.geo(), pick(i).map(([p, d, f]) => [p, d, f, s]))), k.lit ? beam(c) : paint(glass(c)), 0, 0, 0); if (!k.lit) return; m.castShadow = m.receiveShadow = false;
    const h = k.add(keep(key + 'm' + n + i, () => many(new THREE.PlaneGeometry(2 * K.glow, 2 * K.glow), pick(i).map(([p, d, f]) => { const o = p.clone().addScaledVector(d, K.mid * s); if (!r) o.z = 0.003 + rnd(o.x * 91) * 0.001; else o.z -= f.z * 0.004; return [o, Y, f.y > 0.5 ? V(0, 0, 1) : f, s]; }))), mist(c), 0, 0, 0); h.castShadow = h.receiveShadow = false; h.renderOrder = 3; h.raycast = () => {}; });
  const g = new THREE.Mesh(roundBox(L, 0.12, 0.06, 0), paint('#000000')); g.position.set(0, r ? -0.03 : -0.04, r ? 0 : 0.03); g.visible = false; k.g.add(g); // つかみやすくする
};
const CORDS = ['#ece7db', '#2d2c2a', '#3f5a40', '#c08a5a', '#d7b25e', '#e3b7c0', '#8f8d88'];
joinCatalog({
  pdenshoku: { mixed: true, group: 'light', name: '光る電飾', wall: true, stick: true, crawl: true, glows: true, vlen: [0.4, 5, 1.5], long: '長さ', tinted: true, ownPal: true, plainColor: true, body: 'コード', fill: '電球の色', mixes: LAMP_MIXES, w: 1.5, h: 0.16, d: 0.06, y: 1.9, m: 'matte', rc: CORDS[0], pal: CORDS, forms: { tsubu: ['小さな電球'], maru: ['丸い電球'], hoshi: ['星'], tsurara: ['つらら'] }, icon: k => { k.len = 0.6; lights(k); }, build: lights },
}, 'modern');
{ const like = (f, c, o) => ({ ...CATALOG.pdenshoku, first: FIRST[f], rc: c, pal: [c, ...CORDS.filter(q => q !== c)], ...o }); CATALOG.pdenshoku.pal = CORDS; CATALOG.pdenshoku.first = FIRST.tsubu;
  FORMS.pdenshoku = { tsubu: CATALOG.pdenshoku, maru: like('maru', CORDS[1]), hoshi: like('hoshi', CORDS[0]), tsurara: like('tsurara', CORDS[0]) }; }
}
