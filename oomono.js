// 大きな家具。グランドピアノと椅子、メトロノーム、楽譜、譜面台、大きな置き型の照明、暖炉と薪。約束ごとは modern.js と同じ
// ほかのファイルと名前がぶつからないように、全体を { } で囲む(アーチランプの腕を見る armClear だけ、game.js から使う)
const armClear = (() => {
const mix = (a, b, t) => a + (b - a) * t, ease3 = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, r4 = p => p.map(v => +v.toFixed(4)), run = (n, f) => Array.from({ length: n + 1 }, (_, i) => r4(f(i / n)));
const EBONY = M('gloss', '#161618'), IVORY = M('gloss', '#f1ede2'), INK = M('matte', '#1c1a19'), quiet = m => { m.castShadow = false; return m; };
// 自分で描いた絵をはった材質
const drawn = (key, make, o = {}) => cached(matCache, 'oomono' + key + REAL, () => { const m = new THREE.MeshStandardMaterial({ roughness: 0.85, map: make(), ...o }); m.userData = { env: 1 }; if (REAL) { m.envMapIntensity = envPower; realMats.push(m); } return m; });
// たくさんの箱を、はじめから1つの形にまとめて作る。list = [中心x, y, z, 幅, 高さ, 奥行, 横の回転]
const boxes = (key, list) => cached(geoCache, 'boxes' + key, () => {
  const src = new THREE.BoxGeometry(1, 1, 1), p = src.attributes.position, n = src.attributes.normal, P = [], N = [], U = [], I = [];
  for (const [cx, cy, cz, w, h, d, ry = 0] of list()) {
    const at = P.length / 3, c = Math.cos(ry), s = Math.sin(ry), off = (cx * 3.7 + cy * 1.9 + cz * 5.3) % 1;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, y = p.getY(i) * h, z = p.getZ(i) * d, a = n.getX(i), b = n.getZ(i); P.push(cx + x * c + z * s, cy + y, cz - x * s + z * c); N.push(a * c + b * s, n.getY(i), -a * s + b * c); const q = Math.abs(a) > 0.5 ? [z, y] : Math.abs(b) > 0.5 ? [x, y] : [x, z]; U.push(q[0] + off, q[1] + off * 0.6); }
    for (const i of src.index.array) I.push(at + i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); src.dispose(); return g;
});
// 下へ細くなる角材
const taper = (k, a, b, h, x, y, z, col) => k.add(cached(geoCache, ['taper', a, b, h].join(), () => { const g = new THREE.CylinderGeometry(a * 0.7071, b * 0.7071, h, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return meterUV(g); }), paint(col), x, y + h / 2, z);
// 絵をはる、曲がった面。u が横、v が下から上
const picSheet = (key, fn, nu, nv) => cached(geoCache, 'picsheet' + key, () => { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(uv.getX(i), uv.getY(i))); g.computeVertexNormals(); return g; });
// 上から見た形を、厚み t の板にする。pts = [x, z]。holes も同じ書き方
const slabOf = (key, pts, t, bevel = 0.003, holes = []) => cached(geoCache, 'pslab' + key, () => {
  const s = new THREE.Shape(pts().map(p => new THREE.Vector2(p[0], -p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h().map(p => new THREE.Vector2(p[0], -p[1]))));
  return meterUV(new THREE.ExtrudeGeometry(s, { depth: t - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2 }).translate(0, 0, bevel).rotateX(-Math.PI / 2));
});

// ---------- 楽譜 ----------
const scorePage = (x, w, h, s, title) => { // 1ページ分。五線を2段ずつ組にして、音符を並べる
  x.fillStyle = '#fbf6e9'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = '#2b2724'; const L = w * 0.1, R = w * 0.91, gap = h * 0.0072; let y = h * 0.085;
  if (title) { x.textAlign = 'center'; x.font = `600 ${h * 0.034}px Georgia, serif`; x.fillText(title, w / 2, y); x.font = `italic ${h * 0.015}px Georgia, serif`; x.textAlign = 'left'; x.fillText('Andante', L, y + h * 0.035); y += h * 0.062; }
  for (let row = 0; y < h * 0.88; row++, y += h * 0.137) {
    x.lineWidth = Math.max(1, h * 0.0011); for (const o of [0, gap * 8]) for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(L, y + o + i * gap); x.lineTo(R, y + o + i * gap); x.stroke(); }
    x.lineWidth = h * 0.003; x.beginPath(); x.moveTo(L - w * 0.012, y); x.quadraticCurveTo(L - w * 0.035, y + gap * 6, L - w * 0.012, y + gap * 12); x.stroke();
    x.lineWidth = Math.max(1, h * 0.0016); for (let i = 0; i < 5; i++) { const a = mix(L, R, i / 4); x.beginPath(); x.moveTo(a, y); x.lineTo(a, y + gap * 12); x.stroke(); }
    x.font = `${gap * 6}px Georgia, serif`; x.textAlign = 'left'; x.fillText('𝄞', L + w * 0.006, y + gap * 4.4);
    for (const o of [0, 8]) for (let bar = 0; bar < 4; bar++) { const n = o ? 2 : 4, a0 = mix(L, R, bar / 4) + w * (bar ? 0.022 : 0.05), a1 = mix(L, R, (bar + 1) / 4) - w * 0.012, base = 1 + rnd(s + row * 9 + bar + o) * 2.6, list = [];
      for (let i = 0; i < n; i++) list.push([mix(a0, a1, i / n), y + gap * (o + base + Math.sin(i * 1.4 + s + bar) * 1.1)]);
      for (const [a, b] of list) { x.save(); x.translate(a, b); x.rotate(-0.35); x.beginPath(); x.ellipse(0, 0, gap * 0.72, gap * 0.5, 0, 0, 7); x.fill(); x.restore(); x.beginPath(); x.moveTo(a + gap * 0.66, b); x.lineTo(a + gap * 0.66, b - gap * 3.1); x.stroke(); }
      if (!o) for (let i = 0; i < n; i += 2) { const [a, b] = list[i], [c, d] = list[i + 1]; x.lineWidth = gap * 0.55; x.beginPath(); x.moveTo(a + gap * 0.66, b - gap * 3.1); x.lineTo(c + gap * 0.66, d - gap * 3.1); x.stroke(); x.lineWidth = Math.max(1, h * 0.0016); } }
  }
};
const scorePic = () => drawn('score', () => canvasTexture(1024, 724, (x, w, h) => { scorePage(x, w / 2, h, 3, 'Nocturne'); x.save(); x.translate(w / 2, 0); scorePage(x, w / 2, h, 21); x.restore(); const g = x.createLinearGradient(w * 0.44, 0, w * 0.56, 0); g.addColorStop(0, 'rgba(90,70,50,0)'); g.addColorStop(0.5, 'rgba(90,70,50,.38)'); g.addColorStop(1, 'rgba(90,70,50,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), { side: THREE.DoubleSide });
// 開いた楽譜。原点は下のふちのまん中で、立てた向き(+z が表)。まん中のとじ目へ向かって、ページがふくらむ
const openScore = (k, w = 0.44, bulge = 0.012) => { const h = w * 0.707, at = (q, o = 0) => { const a = Math.abs(q); return 0.0015 + o + bulge * Math.sin(Math.PI * Math.pow(a, 0.55)) * (1 - a * 0.35); };
  quiet(k.add(picSheet(['score', w, bulge].join(), (u, v) => [(u - 0.5) * w, v * h, at(u * 2 - 1)], 40, 1), scorePic(), 0, 0, 0));
  k.add(sheet(['scoreback', w, bulge].join(), (u, v) => [(0.5 - u) * (w + 0.006), -0.002 + v * (h + 0.004), at(1 - u * 2, -0.0016)], 40, 1, w, h), bothSides(M('matte', '#7c3f3a')), 0, 0, 0); };
const COVERS = [['#8f3a35', '#f1e3c0', 'Sonatina'], ['#33506b', '#efe6d2', 'Etude'], ['#e9dfc4', '#5a3d2a', 'Piano Album'], ['#5f7257', '#f3ead2', 'Waltz']];
const coverPic = i => drawn('cover' + i, () => canvasTexture(512, 680, (x, w, h) => { const [c, ink, name] = COVERS[i]; x.fillStyle = c; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = ink; x.lineWidth = 5; x.strokeRect(34, 34, w - 68, h - 68); x.lineWidth = 2; x.strokeRect(46, 46, w - 92, h - 92); x.textAlign = 'center'; x.font = `600 ${w * 0.125}px Georgia, serif`; x.fillText(name, w / 2, h * 0.33, w * 0.76); x.font = `italic ${w * 0.05}px Georgia, serif`; x.fillText('for piano', w / 2, h * 0.41); x.font = `${w * 0.3}px Georgia, serif`; x.fillText('♫', w / 2, h * 0.73); }));
function scores(k) {
  if (k.pose === 'kasane') { let y = 0; [[3, 0.09, 0.016], [1, -0.12, 0.013], [0, 0.05, 0.018], [2, -0.2, 0.011]].forEach(([i, ry, t], n) => { const g = k.sub((rnd(n + 2) - 0.5) * 0.02, y, (rnd(n + 7) - 0.5) * 0.02, 0, ry), c = M('matte', COVERS[i][0]); g.box(0.226, 0.0016, 0.302, 0, 0, 0, c, 0.0006); g.box(0.221, t - 0.003, 0.297, 0.0015, 0.0015, 0, M('matte', '#efe6d0'), 0.0006); g.box(0.0022, t, 0.302, -0.113, 0, 0, c, 0.0008); g.box(0.226, 0.0016, 0.302, 0, t - 0.0016, 0, c, 0.0006); quiet(g.add(plainPlane(0.224, 0.3), coverPic(i), 0, t + 0.0003, 0)).rotation.x = -Math.PI / 2; y += t + 0.0005; }); return; }
  const g = k.sub(0, 0.0018, 0.155, -Math.PI / 2); openScore(g, 0.44, 0.011);
}

// ---------- グランドピアノ ----------
// 「つやつや」の細かい凹凸は、ピアノのような広い面では波うって見える。ピアノと椅子だけは、鏡のように平らな塗りにする
const polish = k => { if (REAL) k.g.traverse(o => { const q = o.material; if (o.isMesh && q.clearcoat === 1 && q.normalMap) o.material = cached(matCache, 'migaki' + q.uuid, () => { const m = q.clone(); m.normalMap = m.roughnessMap = null; m.roughness = 0.14; m.userData = { ...q.userData }; m.envMapIntensity = m.userData.env * envPower; realMats.push(m); return m; }); }); };
// 弾く人は +z 側にすわる。まっすぐな側(低い音)が左、曲がった側が右。TOP: 胴の上のふち、CASE: 胴の下、FRONT: けんばんの奥
const TOP = 0.955, CASE = 0.645, FRONT = 0.5, CUT = 0.23, LEAN = 0.6435;
const outline = cachedOnce(() => { const s = new THREE.Shape(); s.moveTo(-0.74, FRONT); s.lineTo(-0.74, -0.5); s.bezierCurveTo(-0.74, -0.7, -0.64, -0.8, -0.48, -0.8); s.bezierCurveTo(-0.28, -0.8, -0.14, -0.74, 0, -0.58); s.bezierCurveTo(0.14, -0.42, 0.24, -0.3, 0.42, -0.19); s.bezierCurveTo(0.62, -0.068, 0.74, 0.04, 0.74, 0.22); s.lineTo(0.74, FRONT); return s.getPoints(18).map(p => [p.x, p.y]); });
function cachedOnce(f) { let v; return () => v ||= f(); }
// 形を内がわへ o だけ縮める(マイナスなら広げる)。手前のまっすぐな辺は front の位置へ
const inset = (o, front) => { const P = outline(), n = P.length; return P.map(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return i === 0 ? [-0.74 + o, front] : i === n - 1 ? [0.74 - o, front] : [x - dz / l * o, z + dx / l * o]; }); };
// 曲がった側が、z の所でどこまで来ているか
const sideAt = (P, z) => { for (let i = P.length - 1; i > 0; i--) { const [a, b] = [P[i - 1], P[i]]; if (a[1] <= z && b[1] >= z && b[0] > -0.3) return mix(a[0], b[0], (z - a[1]) / (b[1] - a[1] || 1)); } return P.at(-1)[0]; };
const lidBack = () => { const P = inset(-0.014, FRONT), q = P.filter(p => p[1] < CUT); return [[P[0][0], CUT], ...q, [sideAt(P, CUT), CUT]]; }, lidFront = () => { const P = inset(-0.014, FRONT + 0.035), q = P.filter((p, i) => p[1] > CUT && i > P.length / 2); return [[P[0][0], FRONT + 0.035], [P[0][0], CUT], [sideAt(P, CUT), CUT], ...q]; };
const WHITES = 52, KW = 0.0236;
function keyboard(k) {
  const x0 = -WHITES * KW / 2, black = i => [0, 2, 3, 5, 6].includes((i + 5) % 7); // いちばん左はラの音
  k.add(boxes('shiro', () => Array.from({ length: WHITES }, (_, i) => [x0 + (i + 0.5) * KW, 0.727, 0.655, KW - 0.0011, 0.018, 0.15])), paint(IVORY), 0, 0, 0);
  k.add(boxes('kuro', () => Array.from({ length: WHITES - 1 }, (_, i) => i).filter(i => black(i)).map(i => [x0 + (i + 1) * KW, 0.7415, 0.628, 0.0108, 0.0135, 0.096])), paint(EBONY), 0, 0, 0);
  k.box(1.24, 0.004, 0.012, 0, 0.732, 0.574, M('velvet', '#7a2430'), 0.001).castShadow = false;
}
function pianoInside(k) { // 響板、金色のフレーム、弦、ダンパー
  k.add(slabOf('kyoban', () => inset(0.03, 0.47), 0.01, 0), paint(M('wood', '#c99a5e')), 0, 0.765, 0);
  const gold = k.c2, P = inset(0.036, 0.36);
  k.add(slabOf('frame', () => inset(0.036, 0.42), 0.012, 0.003, [() => [[-0.64, 0.2], [-0.64, -0.36], [-0.42, -0.62], [-0.4, 0.2]].reverse(), () => [[-0.36, 0.2], [-0.375, -0.66], [-0.2, -0.62], [-0.1, -0.5], [-0.08, 0.2]].reverse(), () => [[-0.04, 0.2], [-0.05, -0.44], [0.1, -0.31], [0.22, -0.2], [0.24, 0.2]].reverse(), () => [[0.28, 0.2], [0.27, -0.16], [0.46, -0.05], [0.58, 0.08], [0.6, 0.2]].reverse()]), paint(gold), 0, 0.8, 0);
  for (const [a, b] of [[-0.38, -0.66], [-0.06, -0.48], [0.26, -0.19]]) k.box(0.02, 0.022, 0.24 - b, a, 0.808, (0.24 + b) / 2, gold, 0.006);
  const line = (key, n, w, y, at) => cached(geoCache, 'gen' + key, () => { const V = [], I = []; for (let i = 0; i < n; i++) { const [x, z, X, Z] = at(i / (n - 1)), b = i * 4; V.push(x - w, y, z, x + w, y, z, X + w, y, Z, X - w, y, Z); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(V.flatMap((_, i) => i % 3 ? [] : [V[i], V[i + 2]]), 2)); g.setIndex(I); return g; });
  const end = x => { let z = 0; for (let q = 0.2; q > -0.78; q -= 0.01) if (sideAt(P, q) > x + 0.05) z = q; else break; return z; };
  quiet(k.add(line('hagane', 66, 0.0008, 0.832, t => { const x = mix(-0.36, 0.64, t); return [x, 0.36, x + mix(-0.14, 0, t), Math.min(0.16, end(x) + 0.05)]; }), bothSides(M('metal', '#dfe0e0')), 0, 0, 0));
  quiet(k.add(line('dou', 26, 0.0018, 0.842, t => [mix(-0.66, -0.4, t), 0.36, mix(-0.56, -0.2, t), mix(-0.55, -0.6, t)]), bothSides(M('metal', '#b8794a')), 0, 0, 0));
  k.add(boxes('pin', () => Array.from({ length: 132 }, (_, i) => [mix(-0.66, 0.66, (i >> 1) / 65), 0.8235, 0.385 + i % 2 * 0.018, 0.005, 0.024, 0.005])), paint(STEEL), 0, 0, 0); k.add(boxes('damper', () => Array.from({ length: 58 }, (_, i) => [mix(-0.65, 0.4, i / 57), 0.852, 0.275, 0.011, 0.016, 0.055])), paint(EBONY), 0, 0, 0);
}
function musicDesk(k, neko) { // 譜面台と、開いた楽譜
  k.box(1.36, 0.012, 0.2, 0, 0.925, 0.385, k.c, 0.003); const g = k.sub(0, 0.94, 0.39, -0.3);
  if (neko) { for (const s of [-1, 1]) { scroll(g, s * 0.2, 0.075, 0, 0.066, s, 1, 0.0075, k.c2); scroll(g, s * 0.2, 0.155, 0, 0.05, s, -1, 0.0065, k.c2); } himo(g, [[-0.35, 0.02, 0], [-0.37, 0.13, 0], [-0.27, 0.225, 0], [-0.1, 0.235, 0], [0, 0.262, 0], [0.1, 0.235, 0], [0.27, 0.225, 0], [0.37, 0.13, 0], [0.35, 0.02, 0]], 0.0095, k.c, false, 90); g.box(0.72, 0.016, 0.018, 0, 0.012, 0, k.c, 0.005); }
  else g.add(cutPlate('fumendai', () => { const s = new THREE.Shape(); s.moveTo(-0.36, 0); s.lineTo(0.36, 0); s.lineTo(0.36, 0.17); s.quadraticCurveTo(0.35, 0.215, 0.29, 0.222); s.quadraticCurveTo(0, 0.25, -0.29, 0.222); s.quadraticCurveTo(-0.35, 0.215, -0.36, 0.17); s.lineTo(-0.36, 0); return s; }, () => [], 0.014, 0.003), paint(k.c), 0, 0, -0.007);
  g.box(0.72, 0.012, 0.032, 0, 0, 0.014, k.c, 0.004); openScore(g.sub(0, 0.0125, 0.012), 0.42, 0.012);
}
function pianoLegs(k, neko) {
  const at = [[-0.61, 0.4], [0.61, 0.4], [-0.42, -0.5]];
  if (neko) for (const [x, z] of at) { catLeg(k, CASE, x, z, k.c, 2.5, x < 0 ? -1 : 1, z < 0 ? -1 : 1); dab(k, 0.034, x, CASE - 0.07, z + (z < 0 ? -0.052 : 0.052), k.c2, 0.8, 1.25, 0.3); }
  else for (const [x, z] of at) { k.box(0.13, 0.05, 0.13, x, CASE - 0.05, z, k.c, 0.006); taper(k, 0.105, 0.066, 0.515, x, 0.08, z, k.c); k.box(0.07, 0.012, 0.07, x, 0.072, z, k.c2, 0.003); k.cyl(0.011, 0.011, 0.03, x, 0.05, z, k.c2); k.box(0.034, 0.032, 0.03, x, 0.028, z, k.c2, 0.005); for (const s of [-1, 1]) k.cyl(0.0235, 0.0235, 0.011, x + s * 0.012, 0, z, k.c2).rotation.z = Math.PI / 2, k.g.children.at(-1).position.y = 0.0235; }
  // ペダル。台は胴から2本の柱で下がる
  for (const s of [-1, 1]) neko ? himo(k, [[s * 0.05, CASE, 0.36], [s * 0.12, 0.52, 0.36], [s * 0.1, 0.38, 0.36], [s * 0.045, 0.27, 0.36], [s * 0.07, 0.15, 0.36]], 0.0145, k.c, false, 32) : k.box(0.03, CASE - 0.15, 0.036, s * 0.075, 0.15, 0.36, k.c, 0.004); for (const s of [-1, 1]) k.rod([s * 0.07, 0.15, 0.34], [s * 0.1, CASE, 0.1], 0.0055, k.c2);
  k.box(0.27, 0.06, 0.1, 0, 0.092, 0.365, k.c, 0.008); for (const x of [-0.075, 0, 0.075]) { k.box(0.02, 0.009, 0.075, x, 0.1, 0.45, k.c2, 0.004); k.box(0.031, 0.01, 0.052, x, 0.0985, 0.5, k.c2, 0.005); }
}
function grandPiano(k) {
  const neko = k.pose === 'neko', open = k.pose !== 'shut'; pianoLegs(k, neko);
  k.add(slabOf('rim', () => inset(0, FRONT), TOP - CASE, 0.004, [() => inset(0.034, FRONT - 0.03).reverse()]), paint(k.c), 0, CASE, 0); k.add(slabOf('soko', () => inset(0.02, FRONT - 0.02), 0.02, 0), paint(shade(k.c, -0.04)), 0, CASE + 0.01, 0);
  k.box(1.48, 0.035, 0.31, 0, CASE, 0.645, k.c, 0.004); k.box(1.366, 0.075, 0.024, 0, CASE + 0.004, 0.768, k.c, 0.004); // たな板と、けんばんの手前の板
  for (const s of [-1, 1]) { k.add(cached(geoCache, 'ude', () => { const q = new THREE.Shape(); q.moveTo(0.49, CASE + 0.002); q.lineTo(0.8, CASE + 0.002); q.lineTo(0.8, 0.76); q.quadraticCurveTo(0.8, 0.815, 0.745, 0.822); q.bezierCurveTo(0.63, 0.838, 0.62, TOP, 0.53, TOP); q.lineTo(0.49, TOP); return meterUV(new THREE.ExtrudeGeometry(q, { depth: 0.049, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelOffset: -0.003, bevelSegments: 2, curveSegments: 16 }).rotateY(-Math.PI / 2)); }), paint(k.c), s > 0 ? 0.737 : -0.688, 0, 0); k.box(0.07, 0.07, 0.19, s * 0.6495, CASE + 0.025, 0.66, k.c, 0.004); }
  k.box(1.372, 0.05, 0.03, 0, 0.72, 0.552, k.c, 0.004); const f = k.sub(0, 0.755, 0.552, -0.16); f.box(1.372, 0.165, 0.014, 0, 0, 0, k.c, 0.004); // けんばんのふた(開けて立ててある)
  quiet(f.add(plainPlane(0.24, 0.06), drawn('mei' + hexOf(k.c2), () => canvasTexture(512, 128, (x, w, h) => { x.fillStyle = hexOf(k.c2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `italic 600 ${h * 0.7}px Georgia, serif`; x.fillText('Anoko', w / 2, h / 2); }), { transparent: true, metalness: REAL ? 0.7 : 0, roughness: 0.4 }), 0, 0.088, 0.0076));
  keyboard(k); pianoInside(k);
  if (neko) { const P = inset(-0.0015, FRONT); for (const y of [CASE + 0.03, TOP - 0.03]) himo(k, P.map(([x, z]) => r4([x, y, z])), 0.0042, k.c2, false, 150); for (const x of [-0.42, 0, 0.42]) crest(k, x, CASE + 0.004, 0.802, 0.05, k.c2); }
  if (!open) { k.add(slabOf('futaoku', lidBack, 0.022, 0.004), paint(k.c), 0, TOP + 0.003, 0); k.add(slabOf('futamae', lidFront, 0.022, 0.004), paint(k.c), 0, TOP + 0.003, 0); for (const z of [-0.45, 0.02]) k.cyl(0.006, 0.006, 0.07, -0.7535, TOP - 0.03, z, k.c2).rotation.x = Math.PI / 2; return; }
  musicDesk(k, neko); const lid = k.sub(-0.745, TOP + 0.004, 0); lid.g.rotation.z = LEAN; // 屋根。左のふちを軸に開く。手前の板は、折り返して上に重ねる
  const g = lid.sub(0.745, 0, 0); g.add(slabOf('futaoku', lidBack, 0.022, 0.004), paint(k.c), 0, 0, 0); g.add(slabOf('futamaeura', () => lidFront().map(([x, z]) => [x, CUT * 2 - z]).reverse(), 0.022, 0.004), paint(k.c), 0, 0.0235, 0);
  k.rod([0.6, TOP - 0.03, 0.12], [0.109, 1.606, 0.02], 0.0095, k.c); k.box(0.03, 0.02, 0.05, 0.6, TOP - 0.02, 0.12, k.c2, 0.004);
}

// ---------- こわれたピアノ ----------
// 廃墟に残ったグランドピアノ。右前の脚が折れてかたむき、屋根は割れ、弦が切れてはねている。色は、はげたニス(さびた鉄の柄)と、さびた金具
const ruinPiano = k => {
  const c = k.c, rusty = k.c2, RAW = M('furuki', '#8a6a48'), OLDKEY = M('gloss', '#d9cba6'), GRIME = M('matte', '#1a1613'), WIRE = M('rust', '#8b7b66'), T = 0.245, X0 = 0.61;
  const hold = k.sub(-X0 - 0.15, 0, 0); hold.g.rotation.z = -T; const g = hold.sub(X0, 0, 0); g.c = c; g.c2 = rusty; // 左の脚の足もとを軸に、右へかたむける
  const floorY = x => (x + X0) * Math.tan(T); // かたむいた中での、床の高さ
  const splinter = (q, x, y, z, w, d, n, up, seed) => { for (let i = 0; i < n; i++) { const h = 0.025 + 0.07 * rnd(seed + i), m = q.add(cached(geoCache, ['sasakure', i % 3].join(), () => meterUV(new THREE.ConeGeometry(0.009 + 0.003 * (i % 3), 1, 4))), paint(RAW), x + (rnd(seed + i * 3) - 0.5) * w, y + up * h / 2, z + (rnd(seed + i * 5) - 0.5) * d); m.scale.set(1, h, 1); m.rotation.set((rnd(seed + i * 7) - 0.5) * 0.35 + (up < 0 ? Math.PI : 0), 0, (rnd(seed + i * 9) - 0.5) * 0.35); } };
  // 脚とペダル
  for (const [x, z, y0] of [[-0.61, 0.4, 0], [-0.42, -0.5, floorY(-0.42)]]) { g.box(0.13, 0.05, 0.13, x, CASE - 0.05, z, c, 0.006); taper(g, 0.105, 0.066, 0.515 - y0, x, 0.08 + y0, z, c); g.box(0.034, 0.05, 0.03, x, 0.03 + y0, z, rusty, 0.005); for (const s of [-1, 1]) { const w = g.cyl(0.0235, 0.0235, 0.011, x + s * 0.012, 0, z, rusty); w.rotation.z = Math.PI / 2; w.position.y = 0.0235 + y0; } }
  const stub = floorY(0.61); g.box(0.13, 0.05, 0.13, 0.61, CASE - 0.05, 0.4, c, 0.006); taper(g, 0.105, 0.09, CASE - 0.05 - stub - 0.045, 0.61, stub + 0.045, 0.4, c); splinter(g, 0.61, stub + 0.055, 0.4, 0.07, 0.07, 12, -1, 3);
  for (const s of [-1, 1]) g.box(0.03, CASE - 0.21, 0.036, s * 0.075, 0.21, 0.36, c, 0.004); const lyre = g.sub(0, 0.21, 0.365, 0.1); lyre.g.rotation.z = 0.16; lyre.box(0.27, 0.06, 0.1, 0, -0.03, 0, c, 0.008); for (const x of [-0.075, 0.075]) { lyre.box(0.02, 0.009, 0.075, x, -0.02, 0.085, rusty, 0.004); lyre.box(0.031, 0.01, 0.052, x, -0.022, 0.135, rusty, 0.005); }
  { const b = k.sub(0.36, 0.047, 0.66, 0, 0.5); b.g.rotation.order = 'YXZ'; b.g.rotation.z = Math.PI / 2 + 0.03; taper(b, 0.088, 0.066, 0.29, 0, -0.14, 0, c); splinter(b, 0, 0.145, 0, 0.055, 0.055, 9, 1, 40); b.box(0.034, 0.05, 0.03, 0, -0.185, 0, rusty, 0.005); } // 折れて落ちた脚
  // 胴
  g.add(slabOf('rim', () => inset(0, FRONT), TOP - CASE, 0.004, [() => inset(0.034, FRONT - 0.03).reverse()]), paint(c), 0, CASE, 0); g.add(slabOf('soko', () => inset(0.02, FRONT - 0.02), 0.02, 0), paint(shade(c, -0.04)), 0, CASE + 0.01, 0); g.box(1.48, 0.035, 0.31, 0, CASE, 0.645, c, 0.004); { const f = g.sub(-0.683, CASE + 0.004, 0.768); f.g.rotation.z = -0.05; f.box(0.98, 0.075, 0.024, 0.49, 0, 0.004, c, 0.004); }
  for (const s of [-1, 1]) { g.add(cached(geoCache, 'kudakeude', () => { const q = new THREE.Shape(); q.moveTo(0.49, CASE + 0.002); q.lineTo(0.8, CASE + 0.002); q.lineTo(0.8, 0.76); q.quadraticCurveTo(0.8, 0.815, 0.745, 0.822); q.bezierCurveTo(0.63, 0.838, 0.62, TOP, 0.53, TOP); q.lineTo(0.49, TOP); return meterUV(new THREE.ExtrudeGeometry(q, { depth: 0.049, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelOffset: -0.003, bevelSegments: 2, curveSegments: 16 }).rotateY(-Math.PI / 2)); }), paint(c), s > 0 ? 0.737 : -0.688, 0, 0); g.box(0.07, 0.07, 0.19, s * 0.6495, CASE + 0.025, 0.66, c, 0.004); }
  // けんばん。黄ばんで、ぬけたり、沈んだり、うき上がったりしている
  const x0 = -WHITES * KW / 2, isBlack = i => [0, 2, 3, 5, 6].includes((i + 5) % 7), gone = new Set([7, 8, 19, 30, 31, 32, 41, 46]), bare = new Set([3, 14, 22, 37, 44, 50]), level = i => [0, 0, 0, -0.011, 0, 0.007, 0, -0.006, 0, 0, 0.012][Math.floor(rnd(i + 90) * 10.99)];
  const keys = f => Array.from({ length: WHITES }, (_, i) => i).filter(i => !gone.has(i) && f(i)).map(i => [x0 + (i + 0.5) * KW, 0.727 + level(i), 0.655, KW - 0.0014, 0.018, 0.15, (rnd(i + 50) - 0.5) * 0.012]);
  g.box(1.24, 0.03, 0.14, 0, 0.681, 0.645, GRIME, 0.002); g.add(boxes('furushiro', () => keys(i => !bare.has(i))), paint(OLDKEY), 0, 0, 0); g.add(boxes('hagekey', () => keys(i => bare.has(i))), paint(RAW), 0, 0, 0); g.add(boxes('furukuro', () => Array.from({ length: WHITES - 1 }, (_, i) => i).filter(i => isBlack(i) && !gone.has(i) && i % 11 !== 4).map(i => [x0 + (i + 1) * KW, 0.7415 + level(i + 60) * 0.7, 0.628, 0.0108, 0.0135, 0.096, (rnd(i + 20) - 0.5) * 0.06])), paint(M('matte', '#26211d')), 0, 0, 0);
  for (const [x, z, a, y, q] of [[-0.16, 0.74, 0.9, 0, 0], [0.02, 0.73, -0.4, 0, 0], [-0.3, 0.68, 2.0, 0, 1], [0.1, 0.79, 1.35, 0, 0]]) { const f = k.sub(x, y, z, 0, a); f.box(0.0222, 0.016, 0.15, 0, 0, 0, q ? RAW : OLDKEY, 0.002); f.box(0.016, 0.013, 0.1, 0, 0, -0.11, RAW, 0.002); } // 床に落ちたけん
  g.box(1.372, 0.05, 0.03, 0, 0.72, 0.552, c, 0.004); { const f = g.sub(-0.68, 0.755, 0.552, -0.16); f.g.rotation.z = 0.045; f.box(0.86, 0.165, 0.014, 0.43, 0, 0, c, 0.004); splinter(f, 0.862, 0.08, 0, 0.01, 0.01, 3, 1, 60); const e = g.sub(0.68, 0.75, 0.56, -0.42); e.box(0.44, 0.165, 0.014, -0.22, 0, 0, c, 0.004); } // けんばんのふた。まん中で割れた
  // 中。さびたフレームと弦。切れた弦は、はねて丸まる
  { const q = g.sub(0, 0, 0); q.c2 = rusty; pianoInside(q); const look = [RAW, rusty, rusty, rusty, rusty, WIRE, M('rust', '#7f5a3d'), rusty, M('matte', '#3a332c')]; q.g.children.forEach((m, i) => { if (m.isMesh && look[i]) m.material = i === 5 || i === 6 ? bothSides(look[i]) : paint(look[i]); }); }
  for (let i = 0; i < 17; i++) { const r = n => rnd(i * 11 + n), x = mix(-0.34, 0.58, (i + 0.5 * r(1)) / 17), z = mix(0.2, -0.05, r(2)), h = 0.1 + 0.24 * r(3), side = r(4) < 0.5 ? -1 : 1, R = 0.02 + 0.035 * r(5), n = 26, bend = (r(6) - 0.35) * 0.2;
    himo(g, run(n, t => { const a = Math.max(0, t - 0.5) * 2 * (4 + 5 * r(7)), q = R * (1 - 0.45 * Math.max(0, t - 0.5) * 2), up = Math.min(1, t * 2); return [x + side * (0.09 * up * up + (t > 0.5 ? Math.sin(a) * q : 0)), 0.832 + h * Math.sin(up * 1.45) + (t > 0.5 ? (Math.cos(a) * q - R) : 0), z - bend * up - 0.02 * t]; }), i % 4 ? 0.0011 : 0.0018, i % 4 ? WIRE : M('rust', '#9a6a45'), false, 110).castShadow = i % 3 === 0; }
  // 譜面台は、かたむいて片がわだけ残る。黄ばんだ楽譜
  const oldPage = (q, s, w) => quiet(q.add(plainPlane(w, w * 1.4), drawn('furugaku' + s, () => canvasTexture(512, 717, (x, a, b) => { scorePage(x, a, b, s * 17 + 3, s === 1 && 'Nocturne'); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#d6bd8a'; x.fillRect(0, 0, a, b); for (let i = 0; i < 26; i++) { const X = rnd(i + s * 40) * a, Y = rnd(i + s * 40 + 0.5) * b, R = 20 + rnd(i * 3 + s) * 120, y = x.createRadialGradient(X, Y, R * 0.2, X, Y, R); y.addColorStop(0, 'rgba(150,104,52,.0)'); y.addColorStop(0.85, `rgba(140,96,46,${0.1 + 0.18 * rnd(i + s)})`); y.addColorStop(1, 'rgba(150,104,52,0)'); x.fillStyle = y; x.fillRect(0, 0, a, b); } x.globalCompositeOperation = 'source-over'; }), { side: THREE.DoubleSide }), 0, 0, 0));
  g.box(1.36, 0.012, 0.2, 0, 0.925, 0.385, c, 0.003); { const d = g.sub(-0.08, 0.945, 0.4, -0.42); d.g.rotation.z = 0.13; d.add(cutPlate('wareta', () => { const s = new THREE.Shape(); s.moveTo(-0.36, 0); s.lineTo(0.17, 0); s.lineTo(0.2, 0.05); s.lineTo(0.15, 0.085); s.lineTo(0.21, 0.14); s.lineTo(0.16, 0.18); s.lineTo(0.19, 0.236); s.quadraticCurveTo(-0.1, 0.248, -0.29, 0.222); s.quadraticCurveTo(-0.35, 0.215, -0.36, 0.17); s.closePath(); return s; }, () => [], 0.014, 0.002), paint(c), 0, 0, -0.007); const p = d.sub(-0.12, 0.125, 0.013); p.g.rotation.z = -0.05; oldPage(p, 1, 0.17); }
  for (const [x, z, a, s] of [[-0.5, 0.68, 0.5, 2], [-0.62, 0.45, -0.9, 3], [0.62, 0.69, 1.9, 4]]) { const p = k.sub(x, 0.0025 + s * 0.0006, z); p.g.rotation.set(-Math.PI / 2, 0, a); oldPage(p, s, 0.19); }
  // 屋根。左にちぎれた板が残り、大きい板は、右奥のくぼみに立てかかる
  const jag = (n, a, b, seed, wild) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, w = (i % 2 ? 1 : -1) * wild * (0.4 + 0.6 * rnd(seed + i)); return [mix(a[0], b[0], t) + w, mix(a[1], b[1], t) + (rnd(seed + i + 30) - 0.5) * wild * 0.5]; });
  const cutLid = (o, seed) => { const P = lidBack().filter(p => p[0] < -0.4 - o); return [...P, ...jag(9, [-0.42 - o, P.at(-1)[1]], [-0.33 - o, CUT], seed, 0.028)]; };
  g.add(slabOf('nokori', () => cutLid(0, 5), 0.022, 0.002), paint(c), 0, TOP + 0.003, 0); g.add(slabOf('nokoriki', () => cutLid(-0.014, 25), 0.012, 0), paint(RAW), 0, TOP + 0.008, 0); for (const z of [-0.45, 0.02]) g.cyl(0.006, 0.006, 0.07, -0.7535, TOP - 0.03, z, rusty).rotation.x = Math.PI / 2;
  { const b = k.sub(0.4, 0.012, -0.77, 0.3, -0.28); b.g.rotation.order = 'YXZ'; const shape = (o, seed) => [[-0.34, 0], [0.33, 0], [0.35, -0.3], [0.27, -0.52], ...jag(10, [0.24 + o, -0.6 - o], [-0.36 - o, -0.68 - o], seed, 0.03)].reverse(); const m = b.sub(0, 0, 0, Math.PI / 2); m.add(slabOf('ochita', () => shape(0, 70), 0.022, 0.002), paint(c), 0, -0.011, 0); m.add(slabOf('ochitaki', () => shape(0.013, 90), 0.012, 0), paint(RAW), 0, -0.006, 0); }
  for (const [x, z, a, l] of [[-0.05, -0.74, 0.6, 0.2], [0.18, -0.62, 1.9, 0.13], [0.7, 0.55, 0.3, 0.12], [-0.7, 0.72, 1.2, 0.09]]) { const w = k.sub(x, 0, z, 0, a); w.box(l, 0.014, 0.032, 0, 0, 0, x > 0.1 ? RAW : c, 0.002); } // 木のかけら
};

// ---------- ピアノの椅子 ----------
function pianoSeat(k) {
  const knob = (x, y, z) => { k.cyl(0.021, 0.021, 0.022, x, y - 0.011, z, k.c).rotation.z = Math.PI / 2; k.cyl(0.007, 0.007, 0.012, x, y - 0.006, z, k.c2).rotation.z = Math.PI / 2; };
  if (k.pose === 'maru') { // 回して高さを変える丸椅子
    k.lathe([[0.001, 0.498], [0.09, 0.496], [0.15, 0.486], [0.172, 0.462], [0.168, 0.438], [0.15, 0.43]], k.c3, 0, 0, 0); k.cyl(0.165, 0.15, 0.024, 0, 0.41, 0, k.c); k.cyl(0.0175, 0.0175, 0.2, 0, 0.215, 0, k.c2); for (let i = 0; i < 7; i++) k.cyl(0.0205, 0.0205, 0.005, 0, 0.3 + i * 0.014, 0, k.c2); k.lathe([[0.022, 0.13], [0.045, 0.15], [0.036, 0.2], [0.05, 0.235], [0.03, 0.27], [0.034, 0.29], [0.02, 0.295]], k.c, 0, 0, 0);
    for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, i * Math.PI / 2 + Math.PI / 4); himo(g, [[0.03, 0.19, 0], [0.085, 0.215, 0], [0.13, 0.15, 0], [0.155, 0.055, 0], [0.185, 0.018, 0]], 0.0155, k.c, false, 28); dab(g, 0.018, 0.188, 0.016, 0, k.c2, 1, 0.9, 1); } return;
  }
  if (k.pose === 'se') { // 背もたれつき。座面の高さを、後ろの柱の段で変えられる
    for (const x of [-1, 1]) { k.box(0.028, 0.86, 0.034, x * 0.178, 0, -0.185, k.c, 0.006); taper(k, 0.034, 0.026, 0.435, x * 0.17, 0, 0.17, k.c); k.box(0.02, 0.026, 0.33, x * 0.174, 0.16, 0, k.c, 0.004); k.box(0.022, 0.04, 0.35, x * 0.172, 0.4, 0, k.c, 0.005); k.add(boxes('dan', () => Array.from({ length: 6 }, (_, i) => [0, 0.36 + i * 0.026, -0.164, 0.018, 0.006, 0.012])), paint(k.c2), x * 0.178, 0, 0); }
    k.box(0.32, 0.026, 0.02, 0, 0.2, 0.17, k.c, 0.004); k.box(0.33, 0.04, 0.022, 0, 0.4, 0.172, k.c, 0.005); const top = k.sub(0, 0, -0.185); for (const [y, h] of [[0.6, 0.032], [0.69, 0.032], [0.782, 0.075]]) top.add(sheet(['tomu', h].join(), (u, v) => { const t = v * 2 * Math.PI, q = (u - 0.5) * 2, c = Math.cos(t), s = Math.sin(t); return [q * 0.17, (s * 0.5 + 0.5) * h + (h > 0.05 ? 0.012 * (1 - q * q) * (s > 0 ? 1 : 0) : 0), -0.02 * (1 - q * q) + c * 0.009]; }, 18, 16, 0.34, 0.12), bothSides(k.c), 0, y, 0);
    k.puff(0.385, 0.062, 0.375, 0, 0.438, 0.005, k.c3, { r: 0.03, dep: 0.004, soft: 0.003, pow: 0.3 }); return;
  }
  k.puff(0.55, 0.075, 0.335, 0, 0.425, 0, k.c3, { r: 0.034, nx: 5, nz: 3, dep: 0.014, soft: 0.002, pow: 0.42 }); k.box(0.545, 0.022, 0.33, 0, 0.41, 0, k.c, 0.004); k.box(0.5, 0.062, 0.29, 0, 0.35, 0, k.c, 0.004); for (const s of [-1, 1]) knob(s * 0.262, 0.381, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { taper(k, 0.05, 0.033, 0.398, x * 0.235, 0.012, z * 0.127, k.c); k.box(0.036, 0.013, 0.036, x * 0.235, 0, z * 0.127, k.c2, 0.003); }
}

// ---------- メトロノームと譜面台 ----------
function metronome(k) {
  const H = 0.2, a = 0.105, b = 0.043, y0 = 0.012, tilt = Math.atan((a - b) / 2 / H); k.box(0.116, 0.014, 0.116, 0, 0.003, 0, k.c, 0.003); for (const x of [-1, 1]) for (const z of [-1, 1]) k.ball(0.007, x * 0.045, 0.004, z * 0.045, k.c2, 1, 0.6, 1); taper(k, b, a, H, 0, y0 + 0.004, 0, k.c); k.box(0.05, 0.008, 0.05, 0, y0 + H, 0, k.c, 0.002); k.ball(0.006, 0, y0 + H + 0.011, 0, k.c2);
  const f = k.sub(0, y0 + 0.004, a / 2 + 0.0006, -tilt); // 前の面は、ふたを外して、目もりが見えている
  f.add(cached(geoCache, 'memori', () => { const s = new THREE.Shape([[-0.034, 0.045], [0.034, 0.045], [0.017, 0.186], [-0.017, 0.186]].map(p => new THREE.Vector2(...p))), g = new THREE.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 0.07 + 0.5, (p.getY(i) - 0.045) / 0.141); return g; }), drawn('memori', () => canvasTexture(256, 512, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = '#2c2420'; x.lineWidth = 2.5; x.font = '600 17px Georgia, serif'; x.textAlign = 'center'; [208, 184, 160, 138, 120, 104, 92, 80, 69, 60, 52, 44].forEach((n, i) => { const y = h * (0.94 - i * 0.077); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 14, y); x.lineTo(w / 2 + s * 26, y); x.stroke(); x.fillText(n, w / 2 + s * 44, y + 6); } }); x.fillRect(w / 2 - 3, 0, 6, h); })), 0, 0, 0).castShadow = false;
  f.box(0.07, 0.034, 0.004, 0, 0.007, 0, shade(k.c, 0.04), 0.0015); f.box(0.018, 0.018, 0.0012, 0, 0.015, 0.0026, k.c2, 0.0005); const p = f.sub(0, 0.04, 0.0045); p.g.rotation.z = -0.22; p.box(0.0032, 0.152, 0.0016, 0, 0, 0, STEEL, 0.0005); p.add(cached(geoCache, 'omori', () => { const q = new THREE.CylinderGeometry(0.0125, 0.0085, 0.017, 4).toNonIndexed(); q.computeVertexNormals(); return meterUV(q.scale(1, 1, 0.42)); }), paint(k.c2), 0, 0.112, 0.001);
  k.cyl(0.003, 0.003, 0.022, 0.056, 0.05, 0, k.c2).rotation.z = Math.PI / 2; k.box(0.003, 0.024, 0.014, 0.068, 0.049, 0, k.c2, 0.0014);
}
function musicStand(k) {
  const ki = k.pose === 'ki', y = 1.0;
  if (ki) { k.lathe([[0.03, 0.2], [0.034, 0.24], [0.019, 0.29], [0.017, 0.6], [0.028, 0.63], [0.017, 0.66], [0.016, 0.99], [0.026, 1.01], [0.022, 1.06]], k.c, 0, 0, 0); for (let i = 0; i < 3; i++) himo(k.sub(0, 0, 0, 0, i * 2.0944 + 0.5236), [[0.015, 0.25, 0], [0.07, 0.255, 0], [0.13, 0.17, 0], [0.18, 0.05, 0], [0.225, 0.017, 0]], 0.015, k.c, false, 30); }
  else { k.cyl(0.011, 0.011, 0.7, 0, 0.14, 0, k.c); k.cyl(0.0075, 0.0075, 0.35, 0, 0.72, 0, k.c2); k.cyl(0.0165, 0.0165, 0.045, 0, 0.81, 0, k.c); k.rod([0.014, 0.832, 0], [0.04, 0.832, 0], 0.006, k.c2); k.cyl(0.018, 0.018, 0.04, 0, 0.33, 0, k.c); k.cyl(0.016, 0.016, 0.03, 0, 0.135, 0, k.c); for (let i = 0; i < 3; i++) { const g = k.sub(0, 0, 0, 0, i * 2.0944 + 0.5236); g.rod([0.012, 0.345, 0], [0.235, 0.012, 0], 0.0065, k.c); g.rod([0.012, 0.15, 0], [0.125, 0.176, 0], 0.005, k.c); g.ball(0.011, 0.235, 0.011, 0, INK); } }
  const g = k.sub(0, y + 0.02, 0.012, -0.36); g.box(0.05, 0.1, 0.02, 0, 0.05, -0.012, k.c, 0.004);
  if (ki) { himo(g, [[0, 0.012, 0], [-0.12, 0.014, 0], [-0.225, 0.03, 0], [-0.215, 0.13, 0], [-0.17, 0.2, 0], [-0.19, 0.275, 0], [-0.1, 0.315, 0], [0, 0.29, 0], [0.1, 0.315, 0], [0.19, 0.275, 0], [0.17, 0.2, 0], [0.215, 0.13, 0], [0.225, 0.03, 0], [0.12, 0.014, 0]], 0.0105, k.c, true, 150); for (const s of [-1, 1]) { scroll(g, s * 0.075, 0.11, 0, 0.055, s, 1, 0.0072, k.c); himo(g, [[s * 0.014, 0.02, 0], [s * 0.02, 0.17, 0], [s * 0.05, 0.3, 0]], 0.0062, k.c, false, 20); } }
  else g.add(cutPlate('fumenita', () => roundRect(0.47, 0.31, 0.018, 0, 0.155), () => Array.from({ length: 21 }, (_, i) => roundRect(0.05, 0.012, 0.005, -0.18 + i % 7 * 0.06, 0.09 + (i / 7 | 0) * 0.07, THREE.Path)), 0.003, 0), paint(k.c), 0, 0, 0);
  g.box(ki ? 0.44 : 0.47, 0.008, 0.045, 0, 0.004, 0.018, k.c, 0.003); openScore(g.sub(0, 0.0125, 0.01), 0.41, 0.011);
}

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
// 大きな花の形のフロアランプ。薄い花びらが内側から光る
function flowerLamp(k) {
  const y = 1.33, z = 0.06, stem = [[0, 0.02, -0.05], [0.035, 0.36, -0.075], [-0.02, 0.78, -0.06], [0.015, 1.12, -0.06], [0, y - 0.05, z - 0.045]]; k.lathe([[0.001, 0.034], [0.05, 0.032], [0.15, 0.018], [0.165, 0.006], [0.16, 0]].reverse(), k.c2, 0, 0, -0.04); himo(k, stem, 0.0115, k.c2, false, 70);
  const leaf = (x, yy, zz, ry, l) => { const g = k.sub(x, yy, zz, 0, ry); g.add(sheet(['happa', l].join(), (u, v) => { const q = (0.5 - u) * 2, w = Math.sin(Math.PI * Math.pow(v, 0.7)) * l * 0.23; return [q * w, l * (0.62 * v - 0.42 * v * v * v) + Math.abs(q) * w * 0.35, v * l * 0.86]; }, 12, 24, 0.1, 0.3), bothSides(k.c2), 0, 0, 0); }; leaf(0.025, 0.4, -0.075, 1.15, 0.34); leaf(-0.02, 0.62, -0.062, -1.3, 0.29);
  const f = k.sub(0, y, z, 0.95); 
  // 花びら。R: 先までの長さ、up: 先の高さ、curl: 先の反り。片ほうのふちを上、もう片ほうを下にして、となりと重ねる
  const petals = (n, R, up, curl, turn, col, e) => { for (let i = 0; i < n; i++) k.lampshade(f.add(sheet(['hanabira', n, R, up, curl].join(), (u, v) => { const q = (u - 0.5) * 2, t = v * (1 - 0.13 * q * q - 0.05 * Math.exp(-q * q * 40)), w = Math.PI / n * 1.32 * Math.pow(Math.sin(Math.PI * (0.2 + 0.68 * v)), 0.7), a = q * w, d = 0.026 + (R - 0.026) * Math.pow(t, 0.92), lift = up * Math.sin(Math.PI / 2 * Math.pow(t, 0.8)) - curl * Math.pow(t, 4) + q * 0.02 * t + 0.02 * q * q * t + 0.006 * Math.sin(q * 6 + n) * t * t; return [Math.sin(a) * d, lift, Math.cos(a) * d]; }, 20, 20, 0.24, 0.3), bothSides(col), 0, 0, 0), col, e).rotation.y = (i + turn) / n * Math.PI * 2; };
  petals(8, 0.31, 0.075, 0.075, 0, k.c, 0.26); petals(7, 0.245, 0.125, 0.045, 0.5, shade(k.c, -0.05), 0.32); petals(6, 0.175, 0.155, 0.02, 0.25, shade(k.c, -0.12), 0.4); petals(5, 0.105, 0.15, -0.02, 0.6, shade(k.c, -0.17), 0.5);
  for (let i = 0; i < 24; i++) { const a = i * 2.4, q = 0.0075 * Math.sqrt(i); f.glow(dab(f, 0.0088, Math.sin(a) * q, 0.09 + 0.016 * rnd(i), Math.cos(a) * q, M('matte', '#e9c46a')), '#ffd27a', 1.8); } f.lathe([[0.02, -0.055], [0.05, -0.02], [0.062, 0.018]], k.c2, 0, 0, 0);
}

// ---------- 暖炉 ----------
// 火は動かない絵。動かすと、リアルの部屋が止まってから重ねるやわらかい影が作れず、ずっと描きつづけて重くなる
const flamePic = low => cached(matCache, 'honoo' + low + REAL, () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(1, 1, 1).multiplyScalar(REAL ? 1.7 : 1), map: canvasTexture(low ? 1024 : 512, low ? 256 : 512, (x, w, h) => {
  const tongues = low ? Array.from({ length: 21 }, (_, i) => [0.05 + i * 0.045, 0.42 + rnd(i + 3) * 0.5, 0.036, (rnd(i + 9) - 0.5) * 0.03]) : [[0.2, 0.42, 0.075, -0.03], [0.82, 0.38, 0.07, 0.035], [0.33, 0.66, 0.095, 0.03], [0.69, 0.7, 0.095, -0.035], [0.5, 0.95, 0.125, 0.03], [0.58, 0.55, 0.08, 0.05], [0.42, 0.5, 0.075, -0.04]], N = 16;
  for (let j = 0; j < N; j++) { const t = j / (N - 1), s = 1 - t * 0.74, c = t < 0.4 ? [255, 74 + t * 200, 16] : t < 0.75 ? [255, 154 + (t - 0.4) * 220, 30 + (t - 0.4) * 120] : [255, 231 + (t - 0.75) * 80, 90 + (t - 0.75) * 480];
    x.fillStyle = `rgba(${c.map(v => Math.round(v)).join()},${0.1 + t * 0.12})`;
    for (const [cx, top, r, lean] of tongues) { const a = cx * w, H = top * h * (1 - t * 0.42), b = h * 0.995 - t * h * 0.03, q = r * w * s, l = lean * w; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a - q * 1.5, b - H * 0.04, a - q * 1.25, b - H * 0.42, a - q * 0.2 + l * 0.4, b - H * 0.68); x.quadraticCurveTo(a + q * 0.1 + l, b - H * 0.84, a + l * 1.5, b - H); x.quadraticCurveTo(a + q * 0.75 + l, b - H * 0.78, a + q * 0.85, b - H * 0.5); x.bezierCurveTo(a + q * 1.45, b - H * 0.3, a + q * 1.3, b - H * 0.03, a, b); x.fill(); } }
}) }));
const flames = (k, w, h, x, y, z, low = 0) => { const m = k.add(cached(geoCache, ['honoo', w, h].join(), () => new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0)), flamePic(low), x, y, z); return m; };
const BARK = M('wood', '#5b4331'), CUTEND = M('wood', '#c9a06c'), COAL = M('matte', '#211c1a'), SOOT = M('brick', '#4b3a33');
const log = (k, l, r, x, y, z, ry, rz, i, burnt) => { const g = k.sub(x, y, z, 0, ry); g.g.rotation.z = rz; g.add(cached(geoCache, ['maki', l, r, i % 3].join(), () => { const q = new THREE.CylinderGeometry(r, r * 0.94, l, 14, 6, true), p = q.attributes.position, uv = q.attributes.uv; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), s = 1 + 0.07 * Math.sin(a * 3 + i * 2) + 0.045 * Math.sin(a * 5 + p.getY(j) * 14 + i); p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); uv.setXY(j, uv.getY(j) * l, uv.getX(j) * r * 6.28); } q.computeVertexNormals(); return q.rotateZ(Math.PI / 2); }), paint(burnt ? shade(BARK, -0.1) : BARK), 0, 0, 0); for (const s of [-1, 1]) g.cyl(r * 0.95, r * 0.95, 0.004, s * l / 2, -0.002, 0, burnt ? COAL : CUTEND).rotation.z = Math.PI / 2; return g; };
// 薪と火床。(0, y, z) が火床のまん中
function hearthFire(k, y, z, s = 1) {
  const g = k.sub(0, y, z); g.g.scale.setScalar(s); for (let i = 0; i < 7; i++) g.box(0.012, 0.012, 0.23, -0.21 + i * 0.07, 0.055, 0, IRON, 0.003); for (const d of [-0.1, 0.1]) g.box(0.5, 0.014, 0.014, 0, 0.043, d, IRON, 0.003); for (const x of [-0.22, 0.22]) { for (const d of [-0.1, 0.1]) g.box(0.014, 0.045, 0.014, x, 0, d, IRON, 0.002); g.cyl(0.009, 0.011, 0.15, x, 0.045, 0.118, IRON); g.ball(0.0165, x, 0.205, 0.118, BRASS); }
  for (let i = 0; i < 46; i++) { const m = dab(g, 0.009 + rnd(i) * 0.012, (rnd(i + 0.3) - 0.5) * 0.4, 0.012, (rnd(i + 0.6) - 0.5) * 0.17, i % 3 ? COAL : M('matte', '#8b8580'), 1, 0.6, 1); if (k.lit && i % 2) k.glow(m, i % 4 === 1 ? '#ff5a1c' : '#ff8a35', 1.6); }
  log(g, 0.44, 0.042, 0, 0.108, -0.052, 0.06, 0, 0, k.lit); log(g, 0.42, 0.045, 0.01, 0.11, 0.05, -0.08, 0.02, 1, k.lit); log(g, 0.4, 0.04, -0.01, 0.183, -0.004, 0.42, 0.06, 2, k.lit); log(g, 0.33, 0.032, 0.02, 0.24, 0.004, -0.36, -0.1, 3, k.lit);
  if (k.lit) { flames(g, 0.5, 0.42, 0, 0.09, -0.07); const m = flames(g, 0.44, 0.33, 0.015, 0.09, 0.03); m.rotation.y = 0.12; m.scale.x = -1; flames(g, 0.3, 0.2, -0.03, 0.08, 0.105); }
}
// 火の入る箱。w: 口の幅、h: 口の高さ、z0: 奥、z1: 手前
function firebox(k, w, h, y, z0, z1, col) {
  w -= 0.006; h -= 0.003; y += 0.003; const g = (W, H, D, x, yy, zz) => k.add(rvSlab(W, H, D), paint(col), x, yy + H / 2, zz); g(w + 0.04, 0.02, z1 - z0, 0, y - 0.02, (z0 + z1) / 2); g(w + 0.04, h, 0.02, 0, y, z0 + 0.01); g(w + 0.04, 0.02, z1 - z0, 0, y + h, (z0 + z1) / 2); for (const s of [-1, 1]) g(0.02, h, z1 - z0, s * (w / 2 + 0.01), y, (z0 + z1) / 2);
}
// 口のあいた、厚みのある壁
const around = (k, W, H, w, h, y, z, d, col, r) => k.add(cutPlate(['roguchi', W, H, w, h, y, d].join(), () => roundRect(W, H, 0.002, 0, H / 2), () => [roundRect(w, h, 0.001, 0, y + h / 2, THREE.Path)], d, r), paint(col), 0, 0, z - d / 2);
function fireplace(k) {
  if (k.pose === 'renga') { // レンガを1つずつ積んだ暖炉。口の上は、縦に並べたレンガ
    const W = 1.36, H = 0.96, w = 0.74, y = 0.09, h = 0.56, zf = 0.15, mortar = shade({ m: 'concrete', c: '#cbbfae' }, 0), L = 0.2114, b = 0.0578, j = 0.01, rows = 14;
    around(k, W - 0.012, H, w + 0.012, h + 0.006, y, -0.034, 0.348, mortar, 0.001); firebox(k, w, h, y, -0.2, zf - 0.02, SOOT);
    const lay = tone => boxes('renga' + tone, () => { const out = [], put = (x0, x1, yy, z, d, side, id) => { if (x1 - x0 < 0.03 || Math.floor(rnd(id) * 3) !== tone) return; const o = (rnd(id + 0.5) - 0.5) * 0.005; out.push(side ? [side * (W / 2 - 0.004 + o / 2), yy, (x0 + x1) / 2, 0.012, b, x1 - x0] : [(x0 + x1) / 2, yy, z + o / 2, x1 - x0, b, d]); };
      for (let r = 0; r < rows; r++) { const yy = 0.005 + b / 2 + r * (b + j), inY = yy + b / 2 > y && yy - b / 2 < y + h, soldier = yy - b / 2 >= y + h - 0.02 && yy + b / 2 <= y + h + 0.16;
        for (let c = -1; c < 8; c++) { let x0 = -W / 2 + (c + (r % 2 ? 0.5 : 0)) * (L + j), x1 = x0 + L; x0 = Math.max(x0, -W / 2); x1 = Math.min(x1, W / 2); if (x1 <= x0) continue; const cut = inY || soldier ? w / 2 + (soldier ? 0.002 : 0.002) : 0; if (cut) { if (x0 < -cut && x1 > -cut) { put(x0, -cut, yy, zf - 0.006, 0.02, 0, r * 31 + c); if (x1 > cut) put(cut, x1, yy, zf - 0.006, 0.02, 0, r * 31 + c + 9); continue; } if (x0 < cut && x1 > cut) { put(cut, x1, yy, zf - 0.006, 0.02, 0, r * 31 + c); continue; } if (x0 >= -cut && x1 <= cut) continue; } put(x0, x1, yy, zf - 0.006, 0.02, 0, r * 31 + c); }
        for (const s of [-1, 1]) for (let c = -1; c < 3; c++) { const x0 = Math.max(-0.206, -0.206 + (c + (r % 2 ? 0.5 : 0)) * (L + j)), x1 = Math.min(zf + 0.003, -0.206 + (c + (r % 2 ? 0.5 : 0)) * (L + j) + L); put(x0, x1, yy, 0, 0, s, r * 17 + c + s * 400 + 900); } }
      const n = 11, sw = w / n; for (let i = 0; i < n; i++) if (Math.floor(rnd(i + 700) * 3) === tone) out.push([-w / 2 + (i + 0.5) * sw, y + h + 0.076, zf - 0.002, sw - j, 0.146, 0.026]); return out; });
    for (const t of [0, 1, 2]) k.add(lay(t), paint(shade(k.c, [0, -0.07, 0.06][t])), 0, 0, 0); // 色の少しちがう3種類
    k.box(w + 0.1, 0.012, 0.03, 0, y + h - 0.006, zf - 0.018, IRON, 0.002); k.add(boxes('danmae', () => Array.from({ length: 13 }, (_, i) => [(i - 6) * 0.1046, 0.029, 0.176, 0.0966, 0.054, 0.066])), paint(shade(k.c, -0.05)), 0, 0, 0); k.box(1.36, 0.05, 0.06, 0, 0, 0.176, mortar, 0.001);
    const m = k.add(cached(geoCache, 'hari', () => { const q = new THREE.BoxGeometry(1.5, 0.125, 0.4, 40, 5, 10), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), e = (fbm(X * 5 + 20, Y * 9 + Z * 9 + 20, 999, 999, 3, 612) - 0.5) * 0.018; if (Z > 0.19) p.setZ(i, Z + e - 0.006 * (Math.abs(Y) > 0.06)); if (Y < -0.06) p.setY(i, Y + Math.abs(e)); if (Math.abs(X) > 0.74) p.setX(i, X - Math.sign(X) * Math.abs(e)); } return meterUV(smooth(q)); }), paint(k.c2), 0, 1.0225, 0); m.position.z = 0; for (const s of [-1, 1]) k.box(0.1, 0.13, 0.16, s * 0.52, 0.835, 0.13, shade(k.c2, -0.04), 0.012);
    hearthFire(k, y, 0.0, 1.05); return;
  }
  if (k.pose === 'yoko') { // 横に長い火の、すっきりした暖炉
    const W = 1.5, H = 0.9, w = 1.16, h = 0.34, y = 0.27; around(k, W, H, w, h, y, 0, 0.36, k.c, 0.004); firebox(k, w, h, y, -0.16, 0.176, k.c2);
    for (const s of [-1, 1]) { k.box(w + 0.02, 0.01, 0.014, 0, s > 0 ? y + h - 0.01 : y, 0.176, k.c2, 0.002); k.box(0.01, h, 0.014, s * (w / 2 - 0.005), y, 0.176, k.c2, 0.002); } k.box(w - 0.12, 0.03, 0.15, 0, y, 0.0, IRON, 0.003);
    for (let i = 0; i < 90; i++) dab(k, 0.013 + rnd(i) * 0.012, (rnd(i + 0.4) - 0.5) * (w - 0.16), y + 0.036, (rnd(i + 0.8) - 0.5) * 0.125, M('gloss', ['#e9e5dc', '#b9b4aa', '#6d6964'][i % 3]), 1, 0.7, 1.1); if (k.lit) { flames(k, w - 0.16, 0.24, 0, y + 0.036, -0.03, 1); flames(k, w - 0.16, 0.17, 0, y + 0.036, 0.025, 1).scale.x = -1; } return;
  }
  // 大理石の飾り暖炉
  const w = 0.66, h = 0.62, y = 0.045, c = k.c, gold = BRASS, zf = 0.115; k.box(1.4, 0.045, 0.42, 0, 0, 0, k.c2, 0.006); firebox(k, w, h, y, -0.19, 0.1, SOOT);
  around(k, 0.98, 0.86, w, h, y, -0.045, 0.31, k.c2, 0.003); for (const s of [-1, 1]) { k.box(0.012, h, 0.012, s * (w / 2 + 0.004), y, zf - 0.002, gold, 0.004); } k.box(w + 0.02, 0.012, 0.012, 0, y + h - 0.004, zf - 0.002, gold, 0.004);
  for (const s of [-1, 1]) { // 両わきの柱。溝を彫り、上に渦の飾り
    const x = s * 0.565; k.box(0.2, 0.1, 0.36, x, 0.045, -0.02, c, 0.006); k.box(0.184, 0.018, 0.344, x, 0.144, -0.02, c, 0.008); k.box(0.17, 0.62, 0.32, x, 0.155, -0.03, c, 0.004); for (let i = 0; i < 4; i++) k.add(cached(geoCache, 'mizo', () => new THREE.CapsuleGeometry(0.0135, 0.43, 6, 14)), paint(c), x - 0.054 + i * 0.036, 0.41, 0.13).scale.z = 0.7;
    k.box(0.186, 0.02, 0.336, x, 0.665, -0.025, c, 0.008); acanthus(k, x, 0.69, 0.128, Math.PI / 2, 0.1, c, 0.5); k.box(0.19, 0.105, 0.34, x, 0.77, -0.025, c, 0.004); rose(k, x, 0.822, 0.147, 0.032, c);
  }
  k.box(0.96, 0.17, 0.32, 0, 0.705, -0.03, c, 0.004); // 口の上の横板。まん中の飾りから、左右へ葉が流れる
  himo(k, [[-0.462, 0.727, 0.131], [0.462, 0.727, 0.131], [0.462, 0.852, 0.131], [-0.462, 0.852, 0.131]].flatMap(([a, b, z], i, P) => { const [p, q] = P[(i + 1) % 4]; return Array.from({ length: 8 }, (_, n) => r4([mix(a, p, n / 8), mix(b, q, n / 8), z])); }), 0.0055, c, true, 160);
  crest(k, 0, 0.782, 0.14, 0.062, c); for (const s of [-1, 1]) { scroll(k, s * 0.15, 0.785, 0.134, 0.04, s, 1, 0.0072, c); scroll(k, s * 0.265, 0.792, 0.134, 0.033, s, -1, 0.006, c); for (const [x, a, l] of [[0.2, 0.5, 0.07], [0.3, -0.45, 0.06], [0.36, 0.35, 0.055]]) acanthus(k, s * x, 0.785, 0.131, s > 0 ? a : Math.PI - a, l, c, 0.42); }
  for (const [ww, d, yy, t] of [[1.33, 0.36, 0.874, 0.024], [1.37, 0.384, 0.896, 0.024], [1.34, 0.372, 0.918, 0.018]]) k.box(ww, t, d, 0, yy, -0.21 + d / 2, c, 0.009); k.add(boxes('hagata', () => Array.from({ length: 45 }, (_, i) => [(i - 22) * 0.0294, 0.886, 0.156, 0.016, 0.018, 0.018])), paint(c), 0, 0, 0); k.box(1.42, 0.034, 0.42, 0, 0.934, 0, c, 0.012);
  hearthFire(k, y, -0.035, 1.02);
}
// 暖炉の横に置く、薪のかごと、火かき棒
function fireTools(k) {
  if (k.pose === 'dogu') {
    k.lathe([[0.001, 0], [0.105, 0], [0.112, 0.008], [0.1, 0.02], [0.03, 0.028], [0.013, 0.04]], k.c, 0, 0, 0); k.cyl(0.0085, 0.0085, 0.62, 0, 0.03, 0, k.c); k.ball(0.018, 0, 0.665, 0, k.c2); k.add(cached(geoCache, 'wakka', () => new THREE.TorusGeometry(0.034, 0.005, 8, 32)), paint(k.c), 0, 0.715, 0);
    for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, i * Math.PI / 2 + 0.4); g.rod([0.008, 0.6, 0], [0.074, 0.6, 0], 0.004, k.c); g.rod([0.07, 0.6, 0], [0.07, 0.612, 0], 0.004, k.c); const t = g.sub(0.07, 0, 0.007); t.cyl(0.0048, 0.0048, 0.47, 0, 0.13, 0, k.c); t.lathe([[0.004, 0.55], [0.0085, 0.57], [0.0105, 0.61], [0.007, 0.64], [0.001, 0.648]], k.c2, 0, 0, 0);
      if (i === 0) { himo(t, [[0, 0.14, 0], [0, 0.09, 0], [0.004, 0.066, 0], [0.026, 0.066, 0], [0.034, 0.09, 0]], 0.0052, k.c, false, 24); } // 火かき棒
      if (i === 1) { const m = t.add(sheet('juno', (u, v) => { const q = (0.5 - u) * 2; return [q * 0.045, 0.045 + v * 0.115, 0.014 * (1 - q * q) * -1 + 0.004]; }, 14, 6, 0.1, 0.1), bothSides(k.c), 0, 0, 0); m.position.z = 0.004; } // 灰をすくうシャベル
      if (i === 2) { t.cyl(0.014, 0.016, 0.03, 0, 0.135, 0, k.c2); t.cyl(0.018, 0.031, 0.09, 0, 0.048, 0, M('fabric', '#b99a6a')); } // ほうき
      if (i === 3) for (const s of [-1, 1]) himo(t, [[0, 0.17, 0], [s * 0.016, 0.13, 0], [s * 0.019, 0.085, 0], [s * 0.004, 0.05, 0]], 0.0045, k.c, false, 20); } return; // 火ばさみ
  }
  const W = 0.23, bar = (z, r) => himo(k, [[-W, 0.36, z], [-W * 0.98, 0.18, z], [-W * 0.72, 0.045, z], [0, 0.03, z], [W * 0.72, 0.045, z], [W * 0.98, 0.18, z], [W, 0.36, z]], r, k.c, false, 48); for (const z of [-0.13, 0.13]) { bar(z, 0.0085); for (const s of [-1, 1]) k.ball(0.014, s * W, 0.366, z, k.c2); } for (const [x, y] of [[-W, 0.35], [W, 0.35], [-0.215, 0.13], [0.215, 0.13], [-0.1, 0.034], [0.1, 0.034]]) k.rod([x, y, -0.13], [x, y, 0.13], 0.0062, k.c); for (const x of [-0.13, 0.13]) for (const z of [-0.13, 0.13]) k.cyl(0.0085, 0.0085, 0.036, x, 0, z, k.c);
  himo(k, [[-W, 0.35, 0], [-W * 0.96, 0.47, 0], [-0.1, 0.545, 0], [0.1, 0.545, 0], [W * 0.96, 0.47, 0], [W, 0.35, 0]], 0.0075, k.c, false, 50); let n = 0; for (const [y, xs] of [[0.082, [-0.1, 0, 0.1]], [0.164, [-0.15, -0.05, 0.05, 0.148]], [0.246, [-0.105, -0.005, 0.1]], [0.325, [-0.05, 0.048]]]) for (const x of xs) { n++; log(k, 0.3 + rnd(n) * 0.05, 0.043 + rnd(n + 5) * 0.006, x, y, (rnd(n + 9) - 0.5) * 0.03, Math.PI / 2 + (rnd(n + 2) - 0.5) * 0.08, 0, n); }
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
  gpiano: { tinted: true, group: 'small', name: 'グランドピアノ', w: 1.5, d: 1.62, h: 1.88, top: 0.98, knee: true, m: 'gloss', rc: '#161618', two: ['本体', '金具とフレーム', BRASS, FABRIC], forms: { open: ['屋根を開ける'], shut: ['屋根を閉じる'], neko: ['猫足'], koware: ['こわれた'] }, build: k => { if (k.pose === 'koware') return ruinPiano(k); grandPiano(k); polish(k); } },
  pbench: { tinted: true, group: 'small', name: 'ピアノの椅子', w: 0.56, d: 0.36, h: 0.5, top: 0.5, deck: [0.52, 0.32, 0, 0, 0.5], facing: ['gpiano'], m: 'gloss', rc: '#161618', two: ['木', '金具', BRASS, FABRIC], three: ['座面', M('leather', '#1c1b1d'), FABRIC], forms: { yoko: ['横長'], se: ['背もたれ'], maru: ['丸椅子'] }, build: k => { pianoSeat(k); polish(k); } },
  pmetro: { likes: ['gpiano'], turns: true, group: 'small', name: 'メトロノーム', small: true, w: 0.13, d: 0.13, h: 0.24, m: 'wood', rc: '#7a4a2e', two: ['本体', '金具', BRASS, FABRIC], build: metronome },
  pscore: { likes: ['gpiano'], turns: true, group: 'small', name: '楽譜', small: true, w: 0.45, d: 0.32, h: 0.02, plainColor: true, m: 'matte', rc: '#fbf6e9', forms: { hiraku: ['開く'], kasane: ['重ねる'] }, build: scores },
  pfumen: { tinted: true, group: 'small', name: '譜面台', w: 0.5, d: 0.44, h: 1.34, hit: true, m: 'matte', rc: '#1f1f21', two: ['本体', '金具', STEEL, FABRIC], forms: { tetsu: ['スチール'], ki: ['木'] }, build: musicStand },
  oarc: { tinted: true, group: 'light', name: 'アーチランプ', w: 0.42, d: 0.32, h: 2.04, arm: [0, 0.95, 0.21, 1.6], light: [1.7, 5.2], at: [0, 1.7, 0.95], bulb: 0.05, m: 'metal', rc: '#d6d7d9', two: ['かさ', 'アーム', STEEL, FABRIC], three: ['台', M('marble', '#f1efeb'), FABRIC], forms: { dome: ['ドーム'], tama: ['ガラスの玉'] }, build: arcLamp },
  otripod: { tinted: true, group: 'light', name: '三脚の大きなランプ', w: 0.62, d: 0.62, h: 1.5, hit: true, light: [1.32, 4.6], bulb: 0.1, m: 'fabric', rc: '#ece3d0', two: ['かさ', 'あし', M('wood', '#a9774c'), WOOD], three: ['金具', BRASS, FABRIC], forms: { kasa: ['布のかさ'], stage: ['舞台の照明'] }, build: tripodLamp },
  oobje: { tinted: true, group: 'light', name: 'オブジェのランプ', w: 1, d: 0.26, h: 1.12, hit: true, light: [0.6, 4.2], at: [0, 0.6, 0.24], bulb: 0.3, m: 'matte', rc: '#ffe9c8', two: ['光る所', '台', IRON, FABRIC], forms: { ring: ['光の輪'], tama: ['玉のタワー'], nejiri: ['ねじれた和紙'] }, build: artLamp },
  ohana: { group: 'light', name: '大きな花のランプ', w: 0.64, d: 0.62, h: 1.7, hit: true, light: [1.4, 3.4], at: [0, 1.4, 0.68], bulb: 0.14, m: 'matte', rc: '#f3d3cd', two: ['花びら', 'くき', M('metal', '#b59a62'), FABRIC], build: flowerLamp },
  oup: { tinted: true, turns: true, group: 'light', name: '床置きスポット', small: true, low: true, w: 0.14, d: 0.18, h: 0.18, light: [0.18, 5], at: upAt('kubi'), cones: [[0, upAt('kubi')[2], upAt('kubi')[1]]], aim: [0, 1, -0.31], bulb: 0.022, m: 'matte', rc: '#232325', two: ['ライト', '金具', BRASS, FABRIC], forms: { kubi: ['首ふり'], tsutsu: ['筒'], hira: ['平たい丸'] }, build: upSpot },
  danro: { tinted: true, still: true, group: 'light', name: '暖炉', w: 1.42, d: 0.42, h: 0.968, top: 0.968, light: [0.34, 5.2], at: [0, 0.36, 0.46], bulb: 0.12, tint: '#ff9c52', m: 'marble', rc: '#f1efeb', two: ['本体', '火のまわり', M('marble', '#3a3a3d'), FABRIC], forms: { marble: ['大理石'], renga: ['レンガ'], yoko: ['横長'] }, build: fireplace },
  dmaki: { tinted: true, group: 'small', name: '薪と火かき棒', w: 0.48, d: 0.36, h: 0.56, hit: true, m: 'matte', rc: '#242426', two: ['鉄', '飾り', BRASS, FABRIC], forms: { kago: ['薪のかご'], dogu: ['火かき棒'] }, build: fireTools },
}, 'modern');
{ const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...(o.m === 'wood' ? WOOD : FABRIC)] } : {}) });
  // 屋根が開いている間は、上に物を置けない
  FORMS.gpiano = { open: like('gpiano', { top: undefined }), shut: like('gpiano', { h: 0.98, board: true, deck: [1.0, 0.86, -0.22, 0.06, 0.98] }), neko: like('gpiano', { top: undefined, rc: '#efe7d8' }), koware: like('gpiano', { top: undefined, w: 1.62, d: 1.72, h: 1.12, m: 'rust', rc: '#2f2a27', two: ['本体', '金具とフレーム', M('rust', '#8f7a4c'), FABRIC] }) };
  FORMS.pbench = { yoko: CATALOG.pbench, se: like('pbench', { w: 0.42, d: 0.42, h: 0.86, deck: [0.34, 0.32, 0, 0.01, 0.5] }), maru: like('pbench', { w: 0.42, d: 0.42, m: 'wood', rc: '#6d4630', deck: [0.28, 0.28, 0, 0, 0.5] }) };
  FORMS.pscore = { hiraku: CATALOG.pscore, kasane: like('pscore', { w: 0.28, d: 0.35, h: 0.062 }) };
  FORMS.pfumen = { tetsu: CATALOG.pfumen, ki: like('pfumen', { m: 'wood', rc: '#8a5a3a' }) };
  FORMS.oarc = { dome: CATALOG.oarc, tama: like('oarc', { m: 'gloss', rc: '#f6f0e2', bulb: 0.15, two: ['玉', 'アーム', BRASS, FABRIC] }) };
  FORMS.otripod = { kasa: CATALOG.otripod, stage: like('otripod', { h: 1.58, light: [1.38, 5], at: [0, 1.33, 0.3], bulb: 0.08, m: 'matte', rc: '#232325', two: ['ライト', 'あし', M('wood', '#8a5a3a'), WOOD] }) };
  FORMS.oobje = { ring: CATALOG.oobje, tama: like('oobje', { w: 0.42, d: 0.42, h: 1.42, light: [0.7, 4.6], at: [0, 0.7, 0], bulb: 0.2, rc: '#fbe9cb', two: ['玉', '台', BRASS, FABRIC] }), nejiri: like('oobje', { w: 0.4, d: 0.4, h: 1.42, light: [0.75, 4.2], at: [0, 0.75, 0], bulb: 0.13, rc: '#f6efe0', two: ['和紙', '台', M('wood', '#5b3a28'), WOOD] }) };
  FORMS.oup = { kubi: CATALOG.oup }; for (const [p, o] of Object.entries({ tsutsu: { w: 0.12, d: 0.16, h: 0.15, aim: [0, 1, -0.12], rc: '#efece5' }, hira: { w: 0.2, d: 0.24, h: 0.046, aim: [0, 1, 0], rc: '#d6d7d9', m: 'metal' } })) { const a = upAt(p); FORMS.oup[p] = like('oup', { ...o, light: [a[1], 5], at: a, cones: [[a[0], a[2], a[1]]] }); }
  FORMS.danro = { marble: CATALOG.danro, renga: like('danro', { w: 1.5, h: 1.085, top: 1.085, m: 'matte', rc: '#a2573f', two: ['レンガ', '上のたな', M('wood', '#6b4a32'), WOOD] }), yoko: like('danro', { w: 1.5, d: 0.38, h: 0.9, top: 0.9, light: [0.45, 5], at: [0, 0.45, 0.44], m: 'concrete', rc: '#a9a8a4', two: ['本体', '火のまわり', M('matte', '#1d1c1c'), FABRIC] }) };
  FORMS.dmaki = { kago: CATALOG.dmaki, dogu: like('dmaki', { w: 0.24, d: 0.24, h: 0.76 }) };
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
