// 部屋のよごれ。壁(と天井)と床の上に、すきとおった絵を1枚かさねる。S.soil:壁の種類 S.soilf:床の種類 S.soilp:強さ。何も書いていなければ、今までどおりの部屋
// 絵は写真ではなく、その場で計算して描く。素材や色を変えても、よごれはそのまま残る
const SOILS = [['', 'なし'], ['kusumi', 'くすみ'], ['shimi', '雨もり'], ['kabi', 'カビ'], ['hagare', 'はがれ'], ['boro', 'ぼろぼろ']];
const SOIL_FLOORS = [['', 'なし'], ['hokori', 'ほこり'], ['shimi', 'しみ'], ['hibi', 'ひび割れ'], ['boro', 'ぼろぼろ']];
const SOIL_P = 0.6; let soilDone = () => {}; // 細かい絵ができたら、部屋を描きなおす(game.js)
const Soil = (() => {
  // もとになる模様。A は幅5m×高さ2.5m(まだら、たれた筋、はがれ)、B は2.5m四方(ひび、点々、こまかいざらつき)。使うときに1回だけ作る
  const AW = 1024, AH = 512, BW = 640; let A, B;
  const wide = f => Math.min(1, Math.max(0, (f - 0.5) * 2.4 + 0.5));
  function fields() {
    if (A) return; A = new Float32Array(AW * AH * 3); B = new Float32Array(BW * BW * 3);
    for (let y = 0, i = 0; y < AH; y++) for (let x = 0; x < AW; x++, i += 3) {
      const u = (x + 0.5) / AW, v = (y + 0.5) / AH, low = 1 - v, wob = (vnoise(u * 20, v * 9, 20, 9, 410) - 0.5) * 0.9;
      A[i] = wide(fbm(u * 8, v * 4, 8, 4, 5, 400));
      const n = u * 150 + wob, run = 0.55 * vnoise(n, v * 2, 150, 2, 412) + 0.45 * vnoise(u * 26 + wob * 0.2, 0.5, 26, 1, 414), len = 0.12 + 0.88 * Math.pow(vnoise(u * 34, 0.5, 34, 1, 416), 1.6);
      A[i + 1] = ramp(0.46, 0.82, run) * (1 - ramp(len * 0.35, len, low));
      const w = (fbm(u * 10, v * 5, 10, 5, 3, 420) - 0.5) * 1.7; A[i + 2] = wide(fbm(u * 6 + w, v * 3 + w, 6, 3, 6, 424));
    }
    for (let y = 0, i = 0; y < BW; y++) for (let x = 0; x < BW; x++, i += 3) {
      const u = (x + 0.5) / BW, v = (y + 0.5) / BW, w1 = (fbm(u * 9, v * 9, 9, 9, 4, 430) - 0.5) * 1.1, w2 = (fbm(u * 9, v * 9, 9, 9, 4, 436) - 0.5) * 1.1, [a, b] = cells(u * 4 + w1, v * 4 + w2, 4, 11);
      B[i] = Math.min(1, (b - a) / 0.2); // ひびの線からの遠さ
      const s = cells(u * 95, v * 95, 95, 15)[0]; B[i + 1] = Math.max(0, 1 - s * 1.35) * 0.62 + 0.38 * wide(fbm(u * 12, v * 12, 12, 12, 3, 440)); B[i + 2] = vnoise(u * 210, v * 210, 210, 210, 446);
    }
  }
  const pickA = (x, y, k) => sample(A, AW, AH, x / 5, y / 2.5, k), pickB = (x, y, k) => sample(B, BW, BW, x / 2.5, y / 2.5, k);
  function sample(F, W, H, u, v, k) {
    u = u * W - 0.5; v = v * H - 0.5; const fx = Math.floor(u), fy = Math.floor(v), a = u - fx, b = v - fy, x0 = mod(fx, W), y0 = mod(fy, H), x1 = x0 + 1 === W ? 0 : x0 + 1, y1 = y0 + 1 === H ? 0 : y0 + 1;
    const p = F[(y0 * W + x0) * 3 + k], q = F[(y0 * W + x1) * 3 + k], r = F[(y1 * W + x0) * 3 + k], s = F[(y1 * W + x1) * 3 + k]; return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b;
  }
  // 1点の色 [赤, 緑, 青, 濃さ]。over で、下から順に色をかさねる
  const px = [0, 0, 0, 0];
  const over = (r, g, b, a) => { if (a <= 0.002) return; a = Math.min(1, a); const t = a + px[3] * (1 - a), k = a / t; px[0] += (r - px[0]) * k; px[1] += (g - px[1]) * k; px[2] += (b - px[2]) * k; px[3] = t; };
  // しみの輪。f が高い所ほど内がわで、ふちが濃くなる
  const ring = (f, t, soft, k, [r, g, b]) => { over(r, g, b, k * (0.34 * ramp(t, t + soft, f) + 0.7 * Math.exp(-Math.pow((f - t - soft * 0.6) / (soft * 0.55), 2)))); };
  const RUST = [92, 62, 28], MUD = [58, 46, 32], SOOT = [38, 33, 28], MOLD = [30, 36, 26], DUST = [168, 160, 146];
  const crackAt = (x, y, p, some) => { const d = pickB(x, y, 0), on = ramp(some, some + 0.16, pickA(x * 1.7 + 1.3, y * 1.7 + 0.4, 0)); return on * (1 - ramp(0, 0.08 + 0.07 * p, d)); };
  // はがれた所。中の下地が見えて、ふちに影と、めくれたふちの明るい線が付く
  function peel(x, y, t, base, rim = 0.5) {
    const f = pickA(x, y, 2) + (pickB(x, y, 2) - 0.5) * 0.035, s = ramp(t, t + 0.016, f); if (f > t - 0.05) { const up = pickA(x - 0.01, y + 0.014, 2), lip = Math.exp(-Math.pow((f - t + 0.012) / 0.012, 2)); over(236, 230, 218, rim * lip); if (s) { const g = 0.86 + 0.24 * pickA(x * 2.3, y * 2.3, 0) + 0.12 * (pickB(x, y, 2) - 0.5); over(base[0] * g, base[1] * g, base[2] * g, s * 0.96); over(20, 16, 12, s * 0.62 * (1 - ramp(t, t + 0.05, up))); } }
    return s;
  }
  // 壁。x はいちばん左から、y は床から、W と H は壁の大きさ(どれも m)
  function wallAt(kind, x, y, W, H, p, o) {
    const e = Math.min(x, W - x), top = H - y, X = x + o, blot = pickA(X, y, 0), fine = pickB(X, y, 2), corner = Math.max(Math.exp(-e * 3.2), Math.exp(-top * 4), Math.exp(-y * 4)), all = kind === 'boro';
    if (kind === 'hagare' || all) { const s = peel(X, y, 1.02 - 0.5 * p - 0.1 * Math.exp(-y * 1.6), [139, 129, 114]); const c = crackAt(X, y, p, 0.86 - 0.55 * p); over(26, 21, 17, c * (0.85 - 0.3 * s)); }
    over(...RUST, p * (0.1 + 0.26 * ramp(0.35, 0.9, blot)) * (kind === 'kusumi' ? 1.35 : 0.75));
    over(...SOOT, p * corner * (0.25 + 0.5 * blot) * (kind === 'kusumi' ? 1 : 0.7)); over(...MUD, p * 0.16 * fine * blot);
    if (kind === 'shimi' || all) {
      const f = blot * 0.62 + 0.72 * Math.exp(-top * 1.5) + 0.05 * (fine - 0.5), t = 1.02 - 0.42 * p; ring(f, t, 0.05, 0.75 * p + 0.15, RUST); ring(f, t + 0.17, 0.05, 0.6 * p + 0.1, MUD);
      over(...MUD, p * 0.95 * pickA(X * 1, y, 1) * ramp(0, 0.05, top + 0.05)); over(...SOOT, p * 0.5 * pickA(X * 1.9 + 2, H - top * 1.5, 1));
    }
    if (kind === 'kabi' || all) {
      const near = Math.max(1.1 * Math.exp(-e * 2.6), 1.1 * Math.exp(-y * 2.4), 0.95 * Math.exp(-top * 3)), much = near * 0.75 + blot * 0.42 - 0.95 + p * (all ? 0.55 : 0.85), dot = pickB(X, y, 1);
      over(...MOLD, 0.55 * ramp(0, 0.55, much) * (0.5 + 0.5 * fine)); if (much > 0) over(16, 21, 15, 0.92 * ramp(0.86 - much * 0.75, 0.92 - much * 0.7, dot));
    }
  }
  // 床と天井。x と y は、かどからの長さ
  function flatAt(kind, x, y, W, H, p, o) {
    const e = Math.min(x, W - x), g = Math.min(y, H - y), X = x + o, Y = y + 0.7, blot = pickA(X, Y, 0), fine = pickB(X, Y, 2), edge = Math.max(Math.exp(-e * 3), Math.exp(-g * 3)), all = kind === 'boro';
    if (all) peel(X * 1.2, Y * 1.2, 1.06 - 0.42 * p, [104, 95, 83], 0.14);
    if (kind === 'hibi' || all) { const c = crackAt(X, Y, p, 0.55 - 0.6 * p); over(18, 15, 12, 0.9 * c); }
    over(...MUD, p * (0.12 + 0.24 * ramp(0.35, 0.9, blot) + 0.4 * edge * (0.4 + blot)) * (kind === 'hokori' ? 0.5 : 0.9));
    if (kind === 'shimi' || all) { const f = pickA(X * 1.9 + 1.1, Y * 1.9, 0) + 0.05 * (fine - 0.5), t = 1.08 - 0.3 * p; ring(f, t, 0.06, 0.55 * p + 0.1, [54, 38, 20]); ring(pickA(X * 2.6, Y * 2.6 + 1, 2), 1.08 - 0.24 * p, 0.05, 0.5 * p, [40, 30, 20]); }
    if (kind === 'hokori' || all) { const d = ramp(0.25, 0.95, blot * 0.6 + edge * 0.75); over(...DUST, p * (0.16 + 0.62 * d) * (0.72 + 0.4 * fine) * (all ? 0.6 : 1)); const lint = pickB(X, Y, 1); over(120, 112, 100, p * 0.6 * ramp(0.86, 0.93, lint + edge * 0.1)); }
    if (kind === 'kabi' || kind === 'hagare') { const much = edge * 0.7 + blot * 0.4 - 0.95 + p * 0.7; if (kind === 'hagare') peel(X, Y, 1.05 - 0.45 * p, [139, 129, 114]); else { over(...MOLD, 0.5 * ramp(0, 0.6, much)); if (much > 0) over(16, 21, 15, 0.9 * ramp(0.86 - much * 0.7, 0.92 - much * 0.65, pickB(X, Y, 1))); } }
  }
  function* paintSlow(at, kind, W, H, p, o, dense) {
    fields(); const w = Math.round(W * dense), h = Math.round(H * dense), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0, i = 0; j < h; j++) { for (let q = 0; q < w; q++, i += 4) { px[0] = px[1] = px[2] = px[3] = 0; at(kind, (q + 0.5) / dense, H - (j + 0.5) / dense, W, H, p, o); im.data[i] = px[0]; im.data[i + 1] = px[1]; im.data[i + 2] = px[2]; im.data[i + 3] = px[3] * 255; } yield; }
    x.putImageData(im, 0, 0); return c;
  }
  const paintTo = (...a) => { const run = paintSlow(...a); let r; do r = run.next(); while (!r.done); return r.value; };
  // 絵は、大きさ、種類、強さが同じ間は使い回す。まずあらく描いてすぐ見せて、細かい絵は手の空いた時間に描く
  const kept = {}, jobs = new Map(); let rough = false, busy = false;
  function skin(slot, at, kind, W, H, p, o) {
    const key = [kind, W, H, p].join(), was = kept[slot]; if (was?.key === key) { if (!rough && !was.fine) queue(slot, was, [at, kind, W, H, p, o, 220]); return was.map; } was?.map.dispose(); jobs.delete(slot);
    const map = new THREE.CanvasTexture(paintTo(at, kind, W, H, p, o, 56)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.wrapS = THREE.MirroredRepeatWrapping; kept[slot] = { key, map }; if (!rough) queue(slot, kept[slot], [at, kind, W, H, p, o, 220]); return map; // 裏返しにくり返して、壁の切り口まで続ける
  }
  function queue(slot, it, args) { if (jobs.has(slot)) return; jobs.set(slot, [it, paintSlow(...args)]); if (!busy) { busy = true; setTimeout(work, 30); } }
  function work() {
    const [slot, [it, run]] = jobs.entries().next().value || ['', []]; if (!it) { busy = false; return; }
    if (!patternBusy()) { const end = performance.now() + 9; let r; do r = run.next(); while (!r.done && performance.now() < end); if (r.done) { jobs.delete(slot); it.fine = true; it.map.dispose(); it.map.image = r.value; it.map.needsUpdate = true; soilDone(); } }
    setTimeout(work, 1);
  }
  const paintOf = map => { const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); m.envMapIntensity = REAL ? envPower : 1; return m; };
  const lay = (geo, map, to) => { const m = new THREE.Mesh(geo, paintOf(map)); m.userData.own = m.userData.soil = true; m.receiveShadow = true; m.renderOrder = -1; to.add(m); };
  // 壁の、部屋の中から見える面だけを取り出して、ほんの少し浮かせる。窓の穴や、腰壁の出っぱりにもそのまま沿う
  function faceOf(g, W, H) {
    const pos = [], nor = [], uv = [], v = new THREE.Vector3(), n = new THREE.Vector3();
    for (const o of g.children) {
      if (!o.isMesh || !o.userData.own || !o.material.isMeshStandardMaterial || o.userData.soil) continue; o.updateMatrix(); const { position: P, normal: N } = o.geometry.attributes, I = o.geometry.index, count = I ? I.count : P.count;
      for (let i = 0; i < count; i += 3) { const t = [0, 1, 2].map(k => { const q = I ? I.getX(i + k) : i + k; return [v.fromBufferAttribute(P, q).applyMatrix4(o.matrix).toArray(), n.fromBufferAttribute(N, q).toArray()]; }); if (!t.every(([p]) => p[2] > -0.001) || t.some(([, m]) => m[2] < -0.1)) continue;
        for (const [p, m] of t) { pos.push(...p.map((a, k) => a + m[k] * 0.0008)); nor.push(...m); uv.push(p[0] / W + 0.5, p[1] / H); } }
    }
    const q = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) q.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return q;
  }
  function dress(room, walls, house, H) {
    const { soil, soilf, w, d } = room, p = room.soilp ?? SOIL_P;
    if (soil) ['n', 'e', 's', 'w'].forEach((n, i) => { const W = i % 2 ? d : w, g = walls[n]; lay(faceOf(g, W, H), skin(n, wallAt, soil, W, H, p, i * 1.37), g); });
    if (soilf) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(0, 0.0012, 0); lay(g, skin('floor', flatAt, soilf, w, d, p, 0.6), house); }
  }
  // 仕切り壁の1面(kabe.js)。絵は1枚を使い回し、面ごとに横へずらす
  function panel(g, room, H, shift) { if (!room.soil) return; const geo = faceOf(g, 5, H), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + shift); lay(geo, skin('kabe', wallAt, room.soil, 5, H, room.soilp ?? SOIL_P, 2.9), g); }
  // 天井は、下地の明るさで見せているので、その明るさに合わせて重ねる
  function overhead(room, plane) {
    for (const m of [...plane.children]) { plane.remove(m); m.geometry.dispose(); m.material.dispose(); } if (!room.soil) return;
    const { w, d } = room; lay(new THREE.PlaneGeometry(w, d).translate(0, 0, 0.0012), skin('ceil', flatAt, room.soil, w, d, (room.soilp ?? SOIL_P) * 0.85, 2.2), plane); plane.children[0].material.envMapIntensity = 0;
  }
  const seen = {}, swatch = (floor, kind, base) => cached(seen, [floor, kind, base].join(), () => { const c = document.createElement('canvas'); c.width = 156; c.height = 124; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 156, 124); if (kind) x.drawImage(paintTo(floor ? flatAt : wallAt, kind, 1.9, 1.5, 0.75, floor ? 0.6 : 1.37, 100), 0, 0, 156, 124); return c.toDataURL('image/jpeg', 0.85); });
  return { dress, panel, overhead, swatch, set rough(v) { rough = v; }, get waiting() { return jobs.size; } };
})();
