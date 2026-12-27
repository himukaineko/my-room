// 羊。ふわふわぬいぐるみの「羊」(種類の登録は plush.js)と、干支の「羊の置物」

// ---------- もこもこの毛 ----------
// だ円の表面を、丸い毛の束でおおう。lumps = 束の数、high = 束の高さ
const woolDots = n => cached(geoCache, 'wooldots' + n, () => Array.from({ length: n }, (_, i) => { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + (rnd(i + 7) - 0.5) * 0.5; return V(Math.sin(a) * r, y, Math.cos(a) * r); }));
function woolAt(part, d, lumps, high) {
  const dots = woolDots(lumps), wide = 2.25 / Math.sqrt(lumps); let near = 9, c = null; for (const o of dots) { const l = o.distanceToSquared(d); if (l < near) { near = l; c = o; } }
  const t = Math.min(1, Math.sqrt(near) / wide), [q, n] = bearAt(part, d), up = Math.sqrt(1 - t * t * 0.92), lean = d.clone().sub(c).applyEuler(new THREE.Euler(...part[2]));
  return [q.addScaledVector(n, high * (up - 0.45)), n.addScaledVector(lean, 1.0 / wide * t).normalize()];
}
const woolSkin = (key, parts) => cached(geoCache, 'woolskin' + key, () => { const P = [], N = [], U = [], I = [], d = V(0, 0, 0);
  for (const [part, lumps, high] of Object.values(parts)) { const o = P.length / 3, nu = Math.round(Math.sqrt(lumps) * 6), nv = Math.round(nu * 0.62); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * 6.28319, b = j / nv * Math.PI; d.set(Math.sin(b) * Math.sin(a), Math.cos(b), Math.sin(b) * Math.cos(a)); const [q, n] = woolAt(part, d, lumps, high); P.push(...q.toArray()); N.push(...n.toArray()); U.push(i / nu * part[1][0] * 6, j / nv * part[1][1] * 3); if (i < nu && j < nv) { const k = o + j * (nu + 1) + i; I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; });
// 束の上に、くるっと巻いた短い毛をはやす。1本は3つの三角
const woolFur = (key, parts, bare) => cached(geoCache, 'woolfur' + key, () => { const P = [], N = [], U = [], d = V(0, 0, 0), e = V(0, 0, 0), f = V(0, 0, 0); let s = 0;
  for (const [part, lumps, high, count, len] of Object.values(parts)) for (let i = 0; i < count; i++) { s++; const y = 1 - (i + 0.5) / count * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + rnd(s) * 0.5; d.set(Math.sin(a) * r, y, Math.cos(a) * r); const [q, n] = woolAt(part, d, lumps, high); if (bare.some(([x, yy, z, R]) => Math.hypot(q.x - x, q.y - yy, q.z - z) < R)) continue;
    e.set(rnd(s + 0.3) - 0.5, rnd(s + 0.6) - 0.5, rnd(s + 0.9) - 0.5); e.addScaledVector(n, -e.dot(n)).normalize(); f.crossVectors(n, e); q.addScaledVector(n, -0.001); const l = len * (0.75 + rnd(s + 0.45) * 0.5), w = 0.0013 + rnd(s + 0.15) * 0.0006, u = rnd(s + 0.75);
    const at = (t, o) => { const h = Math.sin(t * 2.5) * 0.62, g = (1 - Math.cos(t * 2.5)) * 0.42; return [q.x + (n.x * h + e.x * g) * l + f.x * o, q.y + (n.y * h + e.y * g) * l + f.y * o, q.z + (n.z * h + e.z * g) * l + f.z * o]; };
    const A = at(0, -w), B = at(0, w), C = at(0.55, -w * 0.8), D = at(0.55, w * 0.8), E = at(1, 0); for (const [p, v] of [[A, 0.45], [B, 0.45], [C, 0.85], [C, 0.85], [B, 0.45], [D, 0.85], [C, 0.85], [D, 0.85], [E, 1]]) { P.push(...p); N.push(n.x, n.y, n.z); U.push(u, v); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; });
// 巻いた角。c = 渦のまん中、R = 渦の半径、r = 太さ。先へいくほど細く、すじが入る
const horn = (s, c, R, r, out, turns = 1.35, from = 1.9) => cached(geoCache, ['horn', s, c, R, r, out, turns, from].join(), () => {
  const pt = t => { const a = from + t * turns * 6.28319, q = R * (1 - 0.66 * t); return V(s * (c[0] + out * t - R * 1.3 * Math.max(0, 1 - t * 6)), c[1] + Math.sin(a) * q, c[2] + Math.cos(a) * q); }, line = new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => pt(i / 39))), nu = 90, nv = 14, g = new THREE.TubeGeometry(line, nu, r, nv), p = g.attributes.position, uv = g.attributes.uv, q = V(0, 0, 0);
  for (let i = 0; i <= nu; i++) { const t = i / nu, m = line.getPointAt(t), thin = (1 - 0.72 * t) * (1 + 0.07 * Math.sin(t * 92)) * Math.min(1, (1 - t) * 14 + 0.02); for (let j = 0; j <= nv; j++) { const n = i * (nv + 1) + j; q.fromBufferAttribute(p, n).sub(m).multiplyScalar(thin).add(m); p.setXYZ(n, q.x, q.y, q.z); uv.setXY(n, t * R * 8, j / nv * r * 6); } }
  g.computeVertexNormals(); return g; });

// ---------- ふわふわぬいぐるみの羊 ----------
// [[中心, 半径, 傾き, , , , すぼまり], 束の数, 束の高さ, 毛の数, 毛の長さ]
const LAMB = {
  body: [[[0, 0.122, -0.036], [0.107, 0.113, 0.095], [0, 0, 0], 0, 0, 0, 0.12], 210, 0.0085, 9400, 0.0112], head: [[[0, 0.302, -0.036], [0.086, 0.078, 0.073], [0, 0, 0], 0, 0, 0, 0], 130, 0.0085, 5900, 0.0104],
  tuft: [[[0, 0.342, 0.021], [0.05, 0.026, 0.027], [0.55, 0, 0], 0, 0, 0, 0], 34, 0.0085, 1800, 0.01], tail: [[[0, 0.075, -0.136], [0.027, 0.026, 0.024], [0, 0, 0], 0, 0, 0, 0], 24, 0.007, 750, 0.009],
  ...Object.fromEntries([-1, 1].flatMap(s => [['arm' + s, [[[s * 0.095, 0.166, 0.012], [0.027, 0.046, 0.028], [-0.72, 0, s * 0.35], 0, 0, 0, 0], 36, 0.006, 1200, 0.009]], ['leg' + s, [[[s * 0.077, 0.05, 0.034], [0.043, 0.041, 0.058], [0, s * 0.3, 0], 0, 0, 0, 0], 44, 0.0075, 1550, 0.0094]]])),
};
const LAMB_FACE = [[0, 0.281, 0.028], [0.0465, 0.049, 0.046], [-0.22, 0, 0], 0, 0, 0, 0.1];
function lamb(k) {
  const furry = isFur(k.c), skin = furry ? M('velvet', '#ecd9c0') : shade(k.c, -0.07), pink = M('velvet', '#e3aca3'), hoof = M('velvet', '#8d6b55'), bare = [];
  k.add(woolSkin('lamb', LAMB), paint(k.c), 0, 0, 0); if (furry) k.add(woolFur('lamb', LAMB, bare), furPaint(k.c), 0, 0, 0).castShadow = false;
  k.add(bearSkin('lambface', { face: LAMB_FACE }), paint(skin), 0, 0, 0);
  for (const s of [-1, 1]) {
    const e = k.ball(0.042, s * 0.112, 0.287, -0.006, skin, 1, 0.52, 0.3), i = k.ball(0.032, s * 0.114, 0.2855, 0.002, pink, 1, 0.42, 0.24); e.rotation.set(0.25, -s * 0.35, -s * 0.38); i.rotation.copy(e.rotation);
    k.add(horn(s, [0.085, 0.335, -0.01], 0.031, 0.014, 0.028), paint(M('velvet', '#b98f62')), 0, 0, 0);
    plushEye(k, LAMB_FACE, [s * 0.56, 0.3, 0.8], 0.0105);
    // 手と足は短い毛。先にひづめ
    const arm = k.sub(s * 0.107, 0.13, 0.05); arm.g.rotation.set(-0.72, 0, s * 0.2); arm.ball(0.021, 0, 0, 0, skin, 1, 1.75, 1); arm.ball(0.0217, 0, -0.025, 0, hoof, 1, 0.72, 1);
    const leg = k.sub(s * 0.092, 0.043, 0.085, 0, s * 0.3); leg.ball(0.031, 0, 0, 0.004, skin, 1, 1, 1.7); leg.ball(0.032, 0, 0, 0.044, hoof, 1, 1, 0.68);
    const [q, n] = bearAt(LAMB_FACE, V(s * 0.17, -0.27, 0.85).normalize()); k.ball(0.0026, ...q.addScaledVector(n, 0.0004).toArray(), M('matte', '#7a4a42'), 1.2, 0.8, 0.8);
  }
  const on = (x, y) => { const [q, n] = bearAt(LAMB_FACE, V(x, y, 0.85).normalize()); return q.addScaledVector(n, 0.0006).toArray(); };
  k.ball(0.0085, ...on(0, -0.2), pink, 1.25, 0.7, 0.6); stitch(k, [on(0, -0.28), on(0, -0.4), on(0, -0.48)]); for (const s of [-1, 1]) stitch(k, [on(0, -0.48), on(s * 0.1, -0.56), on(s * 0.21, -0.55), on(s * 0.3, -0.47)]);
  plushBow(k);
}

// ---------- 羊の置物 ----------
const HITSUJI = { body: [[[0, 0.066, -0.008], [0.044, 0.036, 0.049], [0, 0, 0], 0, 0, 0, 0.04], 58, 0.0075], tuft: [[[0, 0.122, 0.037], [0.0215, 0.0125, 0.017], [0.35, 0, 0], 0, 0, 0, 0], 14, 0.005], tail: [[[0, 0.062, -0.062], [0.011, 0.011, 0.01], [0, 0, 0], 0, 0, 0, 0], 10, 0.004] };
// 陶器。赤いざぶとんにすわる
function sheepToki(k) {
  const gold = M('metal', '#d2a64e'), ink = M('gloss', '#2a2220');
  k.puff(0.122, 0.034, 0.136, 0, 0, 0, k.c2, { r: 0.016, dep: 0.005, soft: 0.002, pow: 0.3 }); for (const x of [-1, 1]) for (const z of [-1, 1]) { k.ball(0.0035, x * 0.0595, 0.017, z * 0.0665, gold); k.cyl(0.0022, 0.0036, 0.011, x * 0.0615, 0.0045, z * 0.0685, gold); }
  k.add(woolSkin('hitsuji', HITSUJI), paint(k.c), 0, 0, 0);
  const face = [[0, 0.1, 0.046], [0.0245, 0.0245, 0.0225], [-0.1, 0, 0], 0, 0, 0, 0.04], on = (x, y, l = 0.0003) => { const [q, n] = bearAt(face, V(x, y, 0.85).normalize()); return q.addScaledVector(n, l).toArray().map(v => +v.toFixed(5)); };
  k.add(bearSkin('hitsujiface', { face }), paint(shade(k.c, 0.06)), 0, 0, 0);
  for (const s of [-1, 1]) {
    k.add(horn(s, [0.0255, 0.1135, 0.034], 0.0125, 0.0054, 0.0125), paint(gold), 0, 0, 0); const e = k.ball(0.0125, s * 0.0345, 0.0965, 0.0405, k.c, 1, 0.52, 0.35); e.rotation.set(0.2, -s * 0.3, -s * 0.4);
    k.tube([on(s * 0.62, 0.06), on(s * 0.52, 0.2), on(s * 0.4, 0.2), on(s * 0.3, 0.05)], 0.001, ink); // わらった目
    const c = k.ball(0.0042, ...on(s * 0.62, -0.24, -0.0012), M('matte', '#e59a8d'), 1, 0.7, 0.5); c.rotation.y = s * 0.6;
    k.ball(0.0095, s * 0.02, 0.0365, 0.047, k.c, 1, 0.72, 1.45); k.ball(0.0075, s * 0.02, 0.0355, 0.0575, gold, 1, 0.75, 0.75);
  }
  k.ball(0.0026, ...on(0, -0.1), M('matte', '#d98a7e'), 1.35, 0.75, 0.6); k.tube([on(-0.15, -0.27), on(-0.075, -0.34), on(0, -0.24), on(0.075, -0.34), on(0.15, -0.27)], 0.0008, ink);
  // 首のひもと鈴
  k.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - 0.5) * 4.2; return [Math.sin(a) * 0.031, 0.0775 - Math.cos(a) * 0.0045, 0.022 + Math.cos(a) * 0.029].map(v => +v.toFixed(5)); }), 0.0027, k.c2); k.ball(0.0078, 0, 0.0665, 0.0565, gold); k.box(0.009, 0.0011, 0.001, 0, 0.0635, 0.0633, ink, 0.0003);
}
// 木彫り。のみで面を落としたような形で、4本足で立つ
const carved = (key, r, sx, sy, sz, detail = 2) => cached(geoCache, ['carved', key, r, sx, sy, sz, detail].join(), () => { const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (rnd(Math.round(x / r * 40) * 7 + Math.round(y / r * 40) * 13 + Math.round(z / r * 40) * 29 + key.length) - 0.5) * 0.07; p.setXYZ(i, x * sx * n, y * sy * n, z * sz * n); } for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) + p.getX(i) * 0.2, p.getY(i) + p.getX(i) * 0.6); g.computeVertexNormals(); return g; });
const KIBORI = { body: [[[0, 0.063, -0.01], [0.037, 0.034, 0.047], [0, 0, 0], 0, 0, 0, 0], 60, 0.006], cap: [[[0, 0.114, 0.03], [0.0195, 0.0125, 0.0175], [0.3, 0, 0], 0, 0, 0, 0], 16, 0.0045], tail: [[[0, 0.068, -0.062], [0.01, 0.012, 0.009], [0, 0, 0], 0, 0, 0, 0], 9, 0.003] };
function sheepKi(k) {
  const dark = shade(k.c, -0.16), light = shade(k.c, 0.07), ink = M('matte', '#2b1c14'), put = (geo, c, x, y, z) => k.add(geo, paint(c), x, y, z);
  k.box(0.096, 0.012, 0.132, 0, 0, 0, k.c2, 0.003); put(woolSkin('kibori', KIBORI), k.c, 0, 0, 0);
  const h = put(carved('head', 0.0225, 0.92, 0.94, 1.18), light, 0, 0.095, 0.044); h.rotation.x = 0.3;
  for (const s of [-1, 1]) {
    for (const z of [0.018, -0.034]) { k.cyl(0.0085, 0.0072, 0.03, s * 0.017, 0.0115, z, light); k.cyl(0.0075, 0.0077, 0.0085, s * 0.017, 0.0118, z, dark); }
    k.add(horn(s, [0.0215, 0.108, 0.029], 0.013, 0.0056, 0.0135), paint(dark), 0, 0, 0); const e = put(carved('ear', 0.0115, 1.15, 0.5, 0.42, 1), light, s * 0.0335, 0.0925, 0.036); e.rotation.set(0.2, -s * 0.3, -s * 0.45); k.ball(0.0024, s * 0.0145, 0.0985, 0.0605, ink);
    k.ball(0.0012, s * 0.0038, 0.0885, 0.0685, ink);
  }
}

joinCatalog({
  jhitsuji: { tinted: true, group: 'season', name: '羊の置物', small: true, w: 0.16, d: 0.17, h: 0.14, hit: true, m: 'gloss', rc: '#f4efe4', two: ['羊', 'ざぶとん', M('velvet', '#b5342c'), FABRIC], forms: { toki: ['陶器'], ki: ['木彫り'] }, build: k => (k.pose === 'ki' ? sheepKi : sheepToki)(k) },
}, 'japan');
FORMS.jhitsuji = { toki: CATALOG.jhitsuji, ki: { ...CATALOG.jhitsuji, w: 0.11, d: 0.15, m: 'wood', rc: '#c79a63', pal: ['#c79a63', ...WOOD], two: ['羊', '台', M('wood', '#6b452e'), WOOD] } };
