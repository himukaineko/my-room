// ロマンティックの小物。フリルのドレス、レースのブランケット、バラの花びん、猫足のナイトテーブル。飾りの部品は romance.js と salon.js のものを使う
const loopOf = (k, q, y, w, c, sz = 1) => himo(k, pts3(48, t => [Math.sin(t * TAU) * q, y, Math.cos(t * TAU) * q * sz]).slice(0, 48), w, c, true, 144);

// ---------- 家具に沿って垂れる形 ----------
// 平らに置いた細かい形(flat)を、家具にかけた1枚の布に貼りつけて曲げる。ひだやリボンは、布の面からの高さのまま残る
const softSheets = {};
function softSheet(key, geos) { // 形の輪郭に合わせた布の型。1マス 0.02、まわりに1マスの余り
  if (softSheets[key]) return softSheets[key]; const h = 0.02, nx = 52, ny = 56, hit = new Uint8Array(nx * ny);
  for (const g of geos) { const p = g.attributes.position; for (let v = 0; v < p.count; v++) { const i = Math.floor(p.getX(v) / h + nx / 2), j = Math.floor(p.getZ(v) / h + ny / 2); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (i + a >= 0 && j + b >= 0 && i + a < nx && j + b < ny) hit[i + a + (j + b) * nx] = 1; } }
  return softSheets[key] = weave({ nx, ny, stiff: 0.28, on: (i, j) => hit[i + j * nx] > 0, rest: (i, j) => [(i - nx / 2) * h, (j - ny / 2) * h] });
}
function hangFlat(k, key, flat, back, thick = 0.85) {
  const u = k.under && k.under(), q = k.sub(0, 0, 0); if (!u) return flat(q); k.g.remove(q.g); flat(q); q.g.position.set(0, 0, 0); q.g.updateMatrixWorld(true);
  const list = []; q.g.traverse(o => { if (o.isMesh) list.push(o); });
  const set = clothShape('soft' + key + u.key, () => {
    const geos = list.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld)), base = softSheet(key, geos); let nm; const [C, P] = finer(base, iron(base, hang(base, u, 0.007 + (u.lift || 0), u.ridge ? back : 0), 3)); Object.values(thicken(C, P, 0, n => nm = n)).forEach(g => g.dispose());
    const h = 0.01, N = C.N, S = [0, 0, 0], X = [0, 0, 0], Z = [0, 0, 0], M3 = [0, 0, 0];
    geos.forEach(g => { const p = g.attributes.position, n = g.attributes.normal; g.userData = { flat: true };
      for (let v = 0; v < p.count; v++) {
        const gx = p.getX(v) / h + C.nx / 2, gz = p.getZ(v) / h + C.ny / 2, i = Math.floor(gx), j = Math.floor(gz), a = gx - i, b = gz - j, y = p.getY(v) * thick, id = [i + j * N, i + 1 + j * N, i + (j + 1) * N, i + 1 + (j + 1) * N].map(e => C.id[e] * 3), w = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b];
        for (let c = 0; c < 3; c++) { S[c] = M3[c] = 0; for (let e = 0; e < 4; e++) { S[c] += P[id[e] + c] * w[e]; M3[c] += nm[id[e] + c] * w[e]; } X[c] = ((P[id[1] + c] - P[id[0] + c]) * (1 - b) + (P[id[3] + c] - P[id[2] + c]) * b) / h; Z[c] = ((P[id[2] + c] - P[id[0] + c]) * (1 - a) + (P[id[3] + c] - P[id[1] + c]) * a) / h; }
        const l = Math.hypot(...M3) || 1, nx = n.getX(v), ny = n.getY(v), nz = n.getZ(v), o = [0, 1, 2].map(c => X[c] * nx + M3[c] / l * ny + Z[c] * nz), m = Math.hypot(...o) || 1;
        p.setXYZ(v, S[0] + M3[0] / l * y, S[1] + M3[1] / l * y, S[2] + M3[2] / l * y); n.setXYZ(v, o[0] / m, o[1] / m, o[2] / m);
      } g.computeBoundingSphere(); }); return { ...geos };
  });
  list.forEach((o, i) => { o.removeFromParent(); o.geometry = set[i]; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); k.g.add(o); });
}

const heapLace = c => cached(matCache, 'heaplace' + c + REAL, () => { const m = lacePaint(c).clone(); Object.assign(m, { depthWrite: true, alphaTest: 0.08, opacity: 1.45, vertexColors: true, emissiveMap: null, emissiveIntensity: 0 }); m.emissive.set(0); m.userData = { env: 1 }; realMats.push(m); return m; });

// 輪に閉じた布のうち、面が内を向いている物を、外向きに直す。内向きのままだと、影の計算で布の内側を見てしまい、正面から日が当たっても暗くなる
const turnedOut = geo => cached(geoCache, 'turned' + geo.uuid, () => {
  const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal, ix = g.index; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3(0, 0, 0)); let out = 0;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) - c.x, z = p.getZ(i) - c.z; out += (n.getX(i) * x + n.getZ(i) * z) / (Math.hypot(x, z) || 1); }
  if (out / p.count > -0.6) return geo; // もう外を向いている物、輪でない物は、そのまま
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 2)); ix.setX(i + 2, a); } return g;
});
const faceOut = k => k.g.traverse(o => { if (o.isMesh && o.material.side === THREE.DoubleSide && o.geometry.index) o.geometry = turnedOut(o.geometry); });

// ---------- フリルのドレス ----------
// 平らに広げたスカートの1段。z0 から z1 へ扇のように広がる。hem で、すそだけのレースになる
const noShade = m => { if (m.material.transparent) m.castShadow = false; return m; }; // 透ける布が、下の布を暗くしないように
function flatTier(k, key, { z0, z1, w0, w1, y, n, amp, arc, seed }, col, hem, lace) {
  const [a, b] = hem || [0, 1];
  noShade(foldCloth(k, ['ftier', key, a, b].join('/'), (u, v) => {
    const s = u * 2 - 1, d = between(a, b, 1 - v), w = between(w0, w1, Math.pow(Math.max(0, d), 0.85)), p = s * n * Math.PI + Math.sin(s * 5 + seed) * 0.7, f = Math.sin(p) + 0.18 * Math.sin(p * 2 + seed), edge = Math.pow(1 - Math.pow(Math.abs(s), 7), 0.5);
    return [s * w + Math.cos(p) * w / n * 0.2 * d, 0.004 + (y * (1 - 0.3 * d) + amp * (0.25 + 0.75 * d) * (f + 0.9) + (hem ? 0.003 : 0)) * edge, between(z0, z1, d) - arc * s * s * d + 0.006 * f * d, f];
  }, n * 12, hem ? 4 : 16, lace || drapeCloth(col, 'dr' + key + (hem ? 'h' : '')), lace ? w1 * 2 / 0.15 : w1 * 2, (z1 - z0) / (lace ? 0.15 : 1), REAL ? 0.62 : 0.84));
}
// 立てたスカートの1段
function ringTier(k, key, { y0, y1, r0, r1, n, amp, seed }, col, hem, lace) {
  const [a, b] = hem || [0, 1];
  noShade(foldCloth(k, ['rtier', key, a, b].join('/'), (u, v) => {
    const d = between(a, b, 1 - v), e = Math.pow(Math.max(0, d), 0.7), p = u * n * TAU + Math.sin(u * TAU * 3 + seed) * 0.6, f = Math.sin(p) + 0.18 * Math.sin(p * 2 + seed), q = between(r0, r1, e) + amp * (0.2 + 0.8 * d) * f + (hem ? 0.003 : 0), t = -u * TAU;
    return [Math.sin(t) * q, between(y0, y1, d) - 0.006 * f * d, Math.cos(t) * q * 0.88, f];
  }, n * 8, hem ? 4 : 14, lace || drapeCloth(col, 'dr' + key + (hem ? 'h' : '')), lace ? Math.round(r1 * 6 / 0.15) : r1 * 6, (y0 - y1) / (lace ? 0.15 : 1), REAL ? 0.62 : 0.84));
}
// ふくらんだ半そで。原点は肩、下(-y)へのびる。flat で、つぶれて寝る
function puffSleeve(k, key, s, x, y, z, rz, flat, col, lace, bow) {
  const g = k.sub(x, y, z); g.g.rotation.z = rz; if (flat) g.g.scale.z = flat; const L = 0.13, R = t => (0.024 + 0.052 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.9)), 0.62)) * Math.sqrt(Math.min(1, t / 0.14)), N = 13, at = (t, u, f, o = 0) => { const a = -u * TAU, q = (R(t) + o) * (1 + 0.075 * f * Math.sin(Math.PI * t)); return [Math.sin(a) * q, -t * L, Math.cos(a) * q, f]; };
  foldCloth(g, 'pufsode' + key + s, (u, v) => at(1 - v, u, Math.sin(u * N * TAU + s)), N * 8, 18, drapeCloth(col, 'sode' + key + s), 0.4, L, REAL ? 0.62 : 0.84);
  foldCloth(g, 'cuffsode' + key + s, (u, v) => { const d = 1 - v, f = Math.sin(u * 15 * TAU), a = -u * TAU, q = 0.034 + d * 0.02 + 0.006 * f * d; return [Math.sin(a) * q, -L + 0.006 - d * 0.036, Math.cos(a) * q, f]; }, 15 * 8, 4, drapeCloth(lace, 'cuff' + key + s), 0.3, 0.04, REAL ? 0.7 : 0.88);
  loopOf(g, 0.0375, -L + 0.006, 0.0042, bow); ribbon(g, 0, -L + 0.008, 0.04, 0.02, bow); faceOut(g); return g;
}
const TIERS = [['c', 0.14, 0.45, 0.24, 0.355, 0.036, 15, 3], ['b', -0.01, 0.275, 0.165, 0.315, 0.058, 13, 1], ['a', -0.13, 0.1, 0.088, 0.25, 0.074, 11, 2]];
function gownFlat(k) { // 肩が奥(-z)、すそが手前
  const lace = k.c2, bow = k.c3;
  flatTier(k, 'p', { z0: 0.2, z1: 0.487, w0: 0.25, w1: 0.362, y: 0.008, n: 17, amp: 0.005, arc: 0.075, seed: 5 }, lace);
  for (const [key, z0, z1, w0, w1, y, n, seed] of TIERS) { const o = { z0, z1, w0, w1, y, n, amp: 0.0095, arc: 0.07, seed }; flatTier(k, key, o, k.c); flatTier(k, key, o, lace, [0.94, 1.1]); }
  // 身ごろ。まん中がふくらんだ、平たい形
  const W = t => t < 0.6 ? between(0.09, 0.142, ease(t / 0.6)) : between(0.142, 0.118, ease((t - 0.6) / 0.4)), top = s => 1 - 0.16 * Math.pow(Math.max(0, 1 - Math.abs(s) * 1.5), 0.7) + 0.05 * Math.exp(-((s / 0.12) ** 2)), at = (s, t, o = 0) => [s * W(t), 0.004 + (0.066 + 0.018 * Math.exp(-(((Math.abs(s) - 0.42) / 0.3) ** 2)) * Math.exp(-(((t - 0.62) / 0.24) ** 2)) + o) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 3.2)), 0.5), -0.115 - t * 0.27];
  k.add(sheet('gownbody', (u, v) => { const s = u * 2 - 1; return at(s, v * top(s), 0.0012 * Math.sin(v * 40 + s * 6)); }, 60, 30, 0.3, 0.27), bothSides(k.c), 0, 0, 0);
  k.add(sheet('gownback', (u, v) => { const s = 1 - u * 2; return [s * W(v), 0.006, -0.115 - v * 0.27]; }, 20, 14, 0.3, 0.27), bothSides(shade(k.c, -0.1)), 0, 0, 0);
  // えりのフリル、前の飾り、肩ひも
  foldCloth(k, 'gownneck', (u, v) => { const s = (u * 2 - 1) * 0.94, p = at(s, top(s), 0.004), d = 1 - v, f = Math.sin(u * 17 * TAU); return [p[0] * (1 + 0.06 * d), p[1] + 0.006 * f * (0.3 + d) + 0.006, p[2] - 0.012 + d * 0.042, f]; }, 17 * 9, 4, drapeCloth(lace, 'neck'), 0.4, 0.05, REAL ? 0.68 : 0.88);
  for (const s of [-1, 1]) { himo(k, pts3(16, t => at(s * between(0.22, 0.34, t), 0.03 + t * 0.7, 0.004)), 0.0032, lace, false, 60); himo(k, [at(s * 0.86, 0.9, 0.002), [s * 0.112, 0.05, -0.41], [s * 0.1, 0.022, -0.432], [s * 0.084, 0.008, -0.425]].map(p => p.map(r4)), 0.0075, k.c, false, 24); }
  for (let i = 0; i < 4; i++) { const p = at(0, 0.16 + i * 0.17, 0.004); dab(k, 0.0065, ...p, M('gloss', '#f3ede2'), 1, 0.8, 1); }
  for (const s of [-1, 1]) puffSleeve(k.sub(0, 0, 0, -1.5708), 'f', s, s * 0.118, 0.368, 0.044, s * 0.95, 0.56, k.c, lace, bow);
  // 腰のリボン
  k.add(sheet('gownsash', (u, v) => { const s = u * 2 - 1, p = at(s, 0.0, 0.004); return [p[0] * 1.04, p[1] + 0.003, p[2] + 0.014 - v * 0.03]; }, 40, 3, 0.2, 0.03), bothSides(bow), 0, 0, 0);
  const g = k.sub(0, 0.092, -0.11, -1.5); ribbon(g, 0, 0, 0, 0.085, bow); rose(g, 0, 0, 0.012, 0.016, lace);
  for (const [x, z, y] of [[-0.14, 0.1, 0.086], [0.14, 0.1, 0.086], [-0.2, 0.262, 0.07], [0.2, 0.262, 0.07], [0, 0.285, 0.074]]) { const q = k.sub(x, y, z, -1.35); ribbon(q, 0, 0, 0, 0.03, bow); }
}
function torsoStand(k) { // 猫足の台に立つトルソー。戻り値は、体の表面の点を返す関数
  const wood = PEARL, gold = BRASS, form = VEIL;
  for (let i = 0; i < 3; i++) { const g = k.sub(0, 0, 0, 0, i * TAU / 3 + 0.52); himo(g, [[0, 0.3, 0.012], [0, 0.25, 0.055], [0, 0.155, 0.11], [0, 0.075, 0.135], [0, 0.028, 0.175], [0, 0.019, 0.208]], 0.0155, wood, false, 40); dab(g, 0.024, 0, 0.0155, 0.212, wood, 1, 0.65, 1.15); leafDab(g.sub(0, 0.165, 0.114, 0.5), 0, 0, 0.009, 1.5708, 0.04, gold, 0.34); }
  k.lathe([[0.001, 0.2], [0.018, 0.206], [0.028, 0.235], [0.022, 0.27], [0.014, 0.3], [0.025, 0.322], [0.014, 0.344], [0.011, 0.42], [0.011, 0.95]], wood, 0, 0, 0); loopOf(k, 0.0255, 0.322, 0.0032, gold);
  // 体。y での半分の幅と厚み
  const C = [[0.98, 0.104, 0.08], [1.03, 0.098, 0.076], [1.1, 0.114, 0.088], [1.19, 0.143, 0.106], [1.25, 0.146, 0.1], [1.31, 0.146, 0.076], [1.35, 0.116, 0.06], [1.375, 0.06, 0.047], [1.4, 0.044, 0.042], [1.44, 0.043, 0.041]], body = y => { let i = 0; while (i < C.length - 2 && y > C[i + 1][0]) i++; const t = ease((y - C[i][0]) / (C[i + 1][0] - C[i][0])); return [between(C[i][1], C[i + 1][1], t), between(C[i][2], C[i + 1][2], t)]; }, at = (a, y, o = 0) => { const [w, d] = body(y), bust = 0.02 * Math.exp(-(((y - 1.2) / 0.05) ** 2)) * Math.exp(-(((Math.abs(a) - 0.5) / 0.34) ** 2)); return [Math.sin(a) * (w + o), y, Math.cos(a) * (d + o + bust)]; }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  k.add(cached(geoCache, 'torsom', () => smooth(sheet('torso', (u, v) => at(wrap(-u * TAU), 0.98 + v * 0.46), 60, 46, 0.8, 0.46).clone())), bothSides(form), 0, 0, 0);
  k.cyl(0.046, 0.046, 0.012, 0, 1.438, 0, wood); k.lathe([[0.001, 1.45], [0.02, 1.451], [0.012, 1.462], [0.02, 1.478], [0.014, 1.498], [0.001, 1.506]], wood, 0, 0, 0); loopOf(k, 0.046, 1.444, 0.0035, gold);
  return { at, wrap };
}
function gownTorso(k) {
  const lace = k.c2, bow = k.c3, { at, wrap } = torsoStand(k);
  const neck = a => { const f = Math.abs(a); return 1.292 - 0.052 * Math.exp(-((f / 0.62) ** 2)) + 0.012 * Math.exp(-((f / 0.14) ** 2)) - 0.03 * ease((f - 1.9) / 1.1); };
  k.add(cached(geoCache, 'gownwearm', () => smooth(sheet('gownwear', (u, v) => { const a = wrap(-u * TAU + Math.PI); return at(a, 0.985 + v * (neck(a) - 0.985), 0.005); }, 72, 30, 0.8, 0.3).clone())), bothSides(k.c), 0, 0, 0);
  foldCloth(k, 'wearneck', (u, v) => { const a = wrap(-u * TAU + Math.PI), d = 1 - v, f = Math.sin(u * 30 * TAU), p = at(a, neck(a) + 0.01 - d * 0.04, 0.007 + d * 0.012 + 0.005 * f * (0.3 + d)); return [...p, f]; }, 240, 4, drapeCloth(lace, 'wneck'), 0.8, 0.05, REAL ? 0.68 : 0.88);
  for (const s of [-1, 1]) { himo(k, pts3(14, t => at(s * between(0.2, 0.42, t), 1.02 + t * 0.2, 0.008)), 0.0032, lace, false, 56); puffSleeve(k, 't', s, s * 0.142, 1.325, 0, s * 0.42, 0, k.c, lace, bow); }
  for (let i = 0; i < 4; i++) dab(k, 0.0062, ...at(0, 1.045 + i * 0.045, 0.009), M('gloss', '#f3ede2'), 1, 1, 0.8);
  ringTier(k, 'q', { y0: 0.7, y1: 0.262, r0: 0.17, r1: 0.31, n: 24, amp: 0.011, seed: 5 }, lace);
  for (const [key, y0, y1, r0, r1, n, seed] of [['r', 0.66, 0.305, 0.24, 0.315, 25, 3], ['s', 0.85, 0.5, 0.165, 0.29, 22, 1], ['t', 1.002, 0.71, 0.088, 0.245, 18, 2]]) { const o = { y0, y1, r0, r1, n, amp: 0.012, seed }; ringTier(k, key, o, k.c); ringTier(k, key, o, lace, [0.94, 1.09]); }
  k.add(sheet('wearsash', (u, v) => { const p = at(wrap(-u * TAU), 0.99 + v * 0.034, 0.009); return p; }, 60, 3, 0.7, 0.034), bothSides(bow), 0, 0, 0);
  ribbon(k, 0, 1.008, 0.096, 0.075, bow); rose(k, 0, 1.008, 0.112, 0.015, lace);
  for (let i = 0; i < 5; i++) { const g = k.sub(0, 0, 0, 0, (i - 2) * 0.62); ribbon(g, 0, 0.722, 0.246 * 0.93 + 0.012, 0.03, bow); } for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, (i - 1.5) * 0.62); ribbon(g, 0, 0.512, 0.288 * 0.93 + 0.014, 0.03, bow); }
}
// ---------- 長袖のレースのワンピース ----------
// 服のレース。うすい網に、つるでつながった花の模様。1枚が 0.15 四方で、どの向きにもくりかえす
let gownNet; const gownNetMap = () => {
  if (gownNet) return gownNet; const map = canvasTexture(512, 512, (x, w) => {
    x.clearRect(0, 0, w, w); x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2.5; for (let i = -w; i < w * 2; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + w, w); x.moveTo(i + w, 0); x.lineTo(i, w); x.stroke(); }
    const each = f => { for (const a of [-w, 0, w]) for (const b of [-w, 0, w]) { x.save(); x.translate(a, b); f(); x.restore(); } }, white = 'rgba(255,255,255,.96)'; x.lineCap = 'round';
    each(() => { x.strokeStyle = white; x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.bezierCurveTo(250, 60, 270, 330, 384, 384); x.bezierCurveTo(500, 440, 520, 640, 640, 640); x.stroke(); x.fillStyle = white; for (const [a, b, t] of [[215, 135, -0.5], [232, 215, 2.6], [292, 300, -0.3], [318, 370, 2.4], [455, 425, -0.4], [478, 500, 2.7], [60, 10, 2.5], [40, 90, 0.4]]) { x.beginPath(); x.ellipse(a + Math.cos(t) * 22, b + Math.sin(t) * 22, 25, 11, t, 0, 7); x.fill(); } });
    const flower = (cx, cy, R, turn) => each(() => { x.fillStyle = white; for (let i = 0; i < 6; i++) { const a = turn + i * Math.PI / 3; x.beginPath(); x.ellipse(cx + Math.cos(a) * R * 0.6, cy + Math.sin(a) * R * 0.6, R * 0.44, R * 0.29, a, 0, 7); x.fill(); } x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, cy, R * 0.2, 0, 7); x.fill(); x.restore(); x.beginPath(); x.arc(cx, cy, R * 0.1, 0, 7); x.fill(); });
    flower(128, 128, 78, 0.2); flower(384, 384, 78, 0.7); flower(384, 118, 40, 0); flower(128, 384, 40, 0.5);
  });
  return gownNet = map;
};
// 同じ素材の形は1つにまとめられて、ひだの影が消える。part ごとに別の素材にする
const gownLace = (c, part) => cached(matCache, 'gownlace' + part + c + REAL, () => {
  const m = new THREE.MeshStandardMaterial({ color: c, map: gownNetMap(), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, roughness: 1, vertexColors: true }); m.userData = { env: 1 }; m.envMapIntensity = REAL ? envPower : 1; realMats.push(m); return m;
});
// 長いそで。原点は肩、下(-y)へのびる。手首ですぼまり、先にフリルがつく。bend は外へのふくらみ
function longSleeve(k, key, s, x, y, z, rz, flat, bend, lace, bow) {
  const g = k.sub(x, y, z); g.g.rotation.z = rz; if (flat) g.g.scale.z = flat; const L = 0.47, col = hexOf(lace), R = t => (0.047 - 0.011 * ease(Math.min(1, t / 0.45)) + 0.02 * Math.exp(-(((t - 0.8) / 0.14) ** 2)) - 0.013 * ease(Math.max(0, (t - 0.86) / 0.14)) + 0.012 * Math.exp(-(((t - 0.09) / 0.08) ** 2))) * Math.sqrt(Math.min(1, t / 0.07)), mid = t => s * bend * Math.sin(t * Math.PI);
  noShade(foldCloth(g, 'longsode' + key + s, (u, v) => { const t = 1 - v, a = -u * TAU, f = Math.sin(u * 9 * TAU + 1.5 * Math.sin(t * 5) + s), q = R(t) * (1 + f * (0.03 + 0.06 * Math.exp(-(((t - 0.82) / 0.16) ** 2)))); return [mid(t) + Math.sin(a) * q, -t * L, Math.cos(a) * q, f]; }, 96, 44, gownLace(col, 'sode' + key + s), 1.7, 3.1, REAL ? 0.62 : 0.84));
  for (const [n, y0, h, out] of [['a', -L + 0.004, 0.045, 0.024], ['b', -L * 0.93, 0.024, 0.008]]) foldCloth(g, 'longcuff' + n + key + s, (u, v) => { const d = 1 - v, f = Math.sin(u * 14 * TAU), a = -u * TAU, q = 0.0275 + d * out + 0.005 * f * d; return [mid(-y0 / L) + Math.sin(a) * q, y0 - d * h, Math.cos(a) * q, f]; }, 14 * 8, 4, drapeCloth(lace, 'lcuff' + n + key + s), 0.25, h, REAL ? 0.7 : 0.88);
  himo(g, pts3(24, t => [mid(0.99) + Math.sin(t * TAU) * 0.0285, -L + 0.004, Math.cos(t * TAU) * 0.0285]).slice(0, 24), 0.0034, bow, true, 48); ribbon(g, mid(0.99), -L + 0.006, 0.031, 0.024, bow); faceOut(g);
}
function laceFlat(k) { // 肩が奥(-z)、すそが手前
  const lace = k.c2, bow = k.c3, net = part => gownLace(hexOf(lace), part), tone = REAL ? 0.62 : 0.84;
  flatTier(k, 'lp', { z0: -0.12, z1: 0.462, w0: 0.092, w1: 0.28, y: 0.034, n: 9, amp: 0.007, arc: 0.06, seed: 2 }, k.c);
  const o = { z0: -0.125, z1: 0.5, w0: 0.1, w1: 0.325, y: 0.066, n: 11, amp: 0.0095, arc: 0.07, seed: 2 }; flatTier(k, 'ln', o, lace, null, net('ln')); flatTier(k, 'lh', o, lace, [0.95, 1.06]);
  flatTier(k, 'lb', { ...o, y: 0.069 }, bow, [0.925, 0.945]);
  const W = t => t < 0.55 ? between(0.094, 0.132, ease(t / 0.55)) : between(0.132, 0.11, ease((t - 0.55) / 0.45)), top = s => 1.1 - 0.16 * Math.pow(Math.abs(s), 1.4), at = (s, t, up = 0) => [s * W(Math.min(1, t)), 0.004 + (0.058 + 0.014 * Math.exp(-(((Math.abs(s) - 0.42) / 0.3) ** 2)) * Math.exp(-(((t - 0.6) / 0.24) ** 2)) + up) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 3.2)), 0.5) * (1 - 0.45 * ease(Math.max(0, (t - 0.75) / 0.35))), -0.115 - t * 0.27];
  k.add(sheet('lacebody', (u, v) => { const s = u * 2 - 1; return at(s, v * (0.74 + 0.05 * Math.abs(s)), 0); }, 50, 24, 0.3, 0.2), bothSides(k.c), 0, 0, 0);
  k.add(sheet('laceback', (u, v) => { const s = 1 - u * 2; return [s * W(v), 0.006, -0.115 - v * top(s) * 0.27]; }, 24, 14, 0.3, 0.27), bothSides(shade(k.c, -0.06)), 0, 0, 0);
  noShade(foldCloth(k, 'lacefront', (u, v) => { const s = u * 2 - 1; return [...at(s, v * top(s), 0.004), 0.75 * Math.sin(s * 30) * Math.exp(-((s / 0.45) ** 2))]; }, 96, 30, net('front'), 1.75, 2, tone));
  // 丸いヨークのフリルと、前の細いひだ、ボタン
  foldCloth(k, 'laceyoke', (u, v) => { const a = (u - 0.5) * 2.7, d = 1 - v, s = Math.sin(a) * (0.6 + 0.12 * d), t = 1.06 - Math.cos(a) * (0.36 + 0.13 * d), f = Math.sin(u * 19 * TAU), q = at(s, Math.min(t, top(s)), 0.008 + 0.005 * f * (0.3 + d)); return [...q, f]; }, 19 * 9, 5, drapeCloth(lace, 'lyoke'), 0.4, 0.05, REAL ? 0.68 : 0.88);
  for (const s of [-1, 1]) himo(k, pts3(14, t => at(s * 0.1, 0.02 + t * 0.55, 0.007)), 0.0024, lace, false, 48); for (let i = 0; i < 5; i++) dab(k, 0.0052, ...at(0, 0.09 + i * 0.112, 0.009), M('gloss', '#f3ede2'), 1, 0.8, 1);
  // 立ちえり
  const ring = (key, z0, h, out, n, mat, amp) => foldCloth(k, key, (u, v) => { const a = u * TAU, d = v, f = Math.sin(u * n * TAU), q = 1 + (out + amp * f) * d; return [Math.sin(a) * 0.044 * q, 0.021 + Math.cos(a) * 0.017 * q, z0 - d * h, f]; }, n * 8, 4, mat, 0.3, h, REAL ? 0.7 : 0.88);
  ring('lcollar', -0.402, 0.03, 0, 6, drapeCloth(lace, 'lcol'), 0); ring('lcolfrill', -0.428, 0.02, 0.35, 15, drapeCloth(lace, 'lcolf'), 0.16);
  for (const s of [-1, 1]) longSleeve(k.sub(0, 0, 0, -1.5708), 'f', s, s * 0.098, 0.372, 0.034, s * 0.5, 0.5, 0.03, lace, bow);
  k.add(sheet('lacesash', (u, v) => { const s = u * 2 - 1, q = at(s, 0, 0.008); return [q[0] * 1.06, q[1] + 0.003, q[2] + 0.012 - v * 0.024]; }, 40, 3, 0.2, 0.024), bothSides(bow), 0, 0, 0);
  ribbon(k.sub(0, 0.082, -0.112, -1.5), 0, 0, 0, 0.062, bow); ribbon(k.sub(0, 0.05, -0.39, -1.3), 0, 0, 0, 0.04, bow);
}
function laceTorso(k) {
  const lace = k.c2, bow = k.c3, { at, wrap } = torsoStand(k), net = part => gownLace(hexOf(lace), part), tone = REAL ? 0.62 : 0.84;
  ringTier(k, 'lq', { y0: 1.002, y1: 0.33, r0: 0.079, r1: 0.226, n: 12, amp: 0.008, seed: 2 }, k.c);
  const o = { y0: 1.004, y1: 0.285, r0: 0.09, r1: 0.268, n: 15, amp: 0.012, seed: 2 }; ringTier(k, 'lr', o, lace, null, net('lr')); ringTier(k, 'lrh', o, lace, [0.955, 1.05]); ringTier(k, 'lrb', { ...o, r0: 0.093, r1: 0.271 }, bow, [0.93, 0.948]);
  const slip = a => 1.262 + 0.03 * Math.exp(-(((Math.abs(a) - 1.571) / 0.5) ** 2));
  k.add(cached(geoCache, 'lacewearm', () => smooth(sheet('lacewear', (u, v) => { const a = wrap(-u * TAU + Math.PI); return at(a, 0.985 + v * (slip(a) - 0.985), 0.004); }, 72, 28, 0.8, 0.3).clone())), bothSides(k.c), 0, 0, 0);
  noShade(foldCloth(k, 'lacewearn', (u, v) => { const a = wrap(-u * TAU + Math.PI); return [...at(a, 0.985 + v * 0.4, 0.008), 0.7 * Math.sin(a * 20) * Math.exp(-((a / 0.5) ** 2))]; }, 120, 40, net('wear'), 5, 2.7, tone));
  foldCloth(k, 'lacewyoke', (u, v) => { const a = wrap(-u * TAU + Math.PI), d = 1 - v, f = Math.sin(u * 32 * TAU), y = 1.292 - 0.045 * Math.cos(a) - d * 0.036; return [...at(a, y, 0.011 + d * 0.012 + 0.005 * f * (0.3 + d)), f]; }, 256, 4, drapeCloth(lace, 'wyoke'), 0.8, 0.05, REAL ? 0.68 : 0.88);
  for (const [n, y0, h, out, m, amp] of [['a', 1.378, 0.03, 0, 6, 0], ['b', 1.404, 0.017, 0.012, 20, 0.006]]) foldCloth(k, 'lacewcol' + n, (u, v) => { const a = wrap(-u * TAU), f = Math.sin(u * m * TAU); return [...at(a, y0 + v * h, 0.006 + (out + amp * f) * v), f]; }, m * 8, 4, drapeCloth(lace, 'wcol' + n), 0.3, h, REAL ? 0.7 : 0.88);
  for (let i = 0; i < 5; i++) dab(k, 0.005, ...at(0, 1.035 + i * 0.036, 0.013), M('gloss', '#f3ede2'), 1, 1, 0.8);
  for (const s of [-1, 1]) longSleeve(k, 't', s, s * 0.138, 1.338, 0, s * 0.17, 0.86, 0.018, lace, bow);
  k.add(sheet('lacewsash', (u, v) => at(wrap(-u * TAU), 0.992 + v * 0.026, 0.012), 60, 3, 0.7, 0.026), bothSides(bow), 0, 0, 0); ribbon(k, 0, 1.006, 0.1, 0.062, bow); ribbon(k, 0, 1.376, 0.064, 0.036, bow);
}
const gown = k => k.pose === 'torso' ? (gownTorso(k), faceOut(k)) : hangFlat(k, 'gown', gownFlat, 0.33);
const longGown = k => k.pose === 'ltorso' ? (laceTorso(k), faceOut(k)) : hangFlat(k, 'lgown', laceFlat, 0.37);

// ---------- レースのブランケット ----------
// 重なっても向こうがごちゃごちゃに見えないように、奥行きは書く
const throwLace = c => cached(matCache, 'throwlace' + c + REAL, () => { const m = lacePaint(c).clone(); m.depthWrite = true; m.alphaTest = 0.08; m.opacity = 1.35; m.userData = { env: 1, day: 0.16 }; m.emissiveIntensity = REAL ? 0.16 * envPower : 0.08; realMats.push(m); return m; });
// ひだを寄せて、ふわっと置いた形。まん中ですぼまり、両はしが扇に開く
function laceHeap(k) {
  const c = hexOf(k.c), W = t => 0.105 + 0.15 * Math.pow(Math.abs(t - 0.46) / 0.54, 1.5), at = (s, t, o = 0) => { const w = W(t), tight = 1 - ramp(0.1, 0.24, w), p = s * 6.5 * Math.PI + Math.sin(s * 4 + t * 3) * 1.1, f = Math.sin(p) + 0.25 * Math.sin(p * 2 + 1 + t * 4), edge = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 5)), 0.5), puff = between(0.022, 0.055, tight) * (1 - s * s * 0.6) + between(0.014, 0.022, tight) * (f + 1) + 0.012 * Math.sin(t * 9 + s * 3) * tight;
    return [(t - 0.5) * 0.76 + 0.05 * s * s * Math.tanh((0.46 - t) * 9) + s * 0.05 * Math.sin(t * 5), 0.004 + (puff + o) * edge, s * w + 0.055 * Math.sin(t * TAU * 0.9 + 0.5) + 0.008 * Math.cos(p), f]; };
  const m = foldCloth(k, 'laceheap', (u, v) => at(1 - u * 2, v), 150, 44, heapLace(c), 1, 1, REAL ? 0.5 : 0.76), uv = m.geometry.attributes.uv; if (!m.geometry.userData.ends) { m.geometry.userData.ends = true; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.3, 1 - Math.abs(uv.getY(i) - 0.5) * 2); }
  for (const e of [0, 1]) { const go = d => e ? 1 + d : -d; foldCloth(k, 'heapfrill' + e, (u, v) => { const d = e ? v : 1 - v, q = at(1 - u * 2, go(d * 0.07), 0.003), f = Math.sin(u * 34 * TAU); return [q[0], q[1] + 0.005 * f * d, q[2], f * 0.6 + q[3] * 0.4]; }, 300, 5, drapeCloth(k.c, 'heapf' + e), 0.6, 0.05, REAL ? 0.66 : 0.86); foldCloth(k, 'heapband' + e, (u, v) => at(1 - u * 2, go(-0.004 + (e ? v : 1 - v) * 0.02), 0.005), 150, 2, drapeCloth(k.c2, 'heapb' + e), 0.6, 0.02, REAL ? 0.7 : 0.86); }
  foldCloth(k, 'heaptie', (u, v) => at(1 - u * 2, 0.445 + v * 0.03, 0.005), 110, 3, drapeCloth(k.c2, 'heaptie'), 0.3, 0.03, REAL ? 0.7 : 0.86); const [bx, by, bz] = at(0.1, 0.46, 0.02), g = k.sub(bx, by, bz, -1.35, 0); g.g.rotation.z = 0.35; ribbon(g, 0, 0, 0, 0.075, k.c2);
}
function laceFold(k) { // たたんで重ね、レースの面を上にして、リボンをかける
  const W = 0.42, D = 0.3, T = 0.026, H = T * 4, S2 = clothShape('lacefold', () => { const [C, P] = finer(...foldedCloth(W, D, T, 4)); return { ...thicken(C, P, 0.0245) }; }), white = shade(k.c, REAL ? -0.17 : -0.1), tone = REAL ? 0.72 : 0.9;
  k.add(S2[0], bothSides(white), 0, 0, 0); k.add(S2[1], bothSides(white), 0, 0, 0);
  noShade(foldCloth(k, 'foldnet', (u, v) => { const x = u * 2 - 1, z = 1 - v * 2; return [x * W * 0.505, H + 0.0035 + 0.0015 * Math.sin(x * 7 + z * 4), z * D * 0.515, 0.8]; }, 30, 20, gownLace(hexOf(k.c), 'fold'), W / 0.15, D / 0.15, tone));
  // 上の1枚のふちから、フリルが下がる
  const a = W / 2 + 0.002, b = D / 2 + 0.008, L = [2 * a, 2 * b], round = 2 * (L[0] + L[1]), rim = u => { let s = (u % 1) * round; if (s < L[0]) return [-a + s, b, 0, 1]; s -= L[0]; if (s < L[1]) return [a, b - s, 1, 0]; s -= L[1]; if (s < L[0]) return [a - s, -b, 0, -1]; s -= L[0]; return [-a, -b + s, -1, 0]; };
  foldCloth(k, 'foldfrill', (u, v) => { const d = 1 - v, f = Math.sin(u * 64 * TAU), [x, z] = rim(u), near = [rim((u + 0.992) % 1), rim((u + 0.008) % 1), rim(u)], nx = near.reduce((s, e) => s + e[2], 0) / 3, nz = near.reduce((s, e) => s + e[3], 0) / 3, out = -0.006 + 0.026 * Math.sin(d * 1.5) + 0.004 * f * d; return [x + nx * out, H + 0.0035 - 0.034 * d * d, z + nz * out, f]; }, 640, 5, drapeCloth(k.c, 'foldfrill'), 1.4, 0.04, tone);
  // リボン。前後に1本
  const x0 = 0.06; k.box(0.028, 0.0022, D + 0.07, x0, H + 0.0055, 0, k.c2, 0.001); for (const s of [-1, 1]) k.box(0.028, H + 0.004, 0.0022, x0, 0.002, s * (D / 2 + 0.034), k.c2, 0.001);
  const g = k.sub(x0, H + 0.012, 0.03, -1.35); ribbon(g, 0, 0, 0, 0.07, k.c2);
}
function laceThrow(k) {
  if (k.pose === 'lfold') return laceFold(k);
  const u = k.pose === 'ldrape' && k.under && k.under(); if (k.pose !== 'ldrape' || !u) return hangFlat(k, 'lace', laceHeap, 0);
  const S2 = clothShape('lace' + u.key, () => {
    let C = throwCloth, P = hang(C, u, 0.0095, u.ridge ? 0.5 : 0);
    const floor = u.at; [C, P] = finer(C, P);
    const g = thicken(C, P, 0.001)[0], n = C.at.length, at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], nm = g.attributes.normal, one = new THREE.BufferGeometry(), uv = new Float32Array(n * 2), I = [], id = (i, j) => C.id[i + j * C.N];
    C.at.forEach(([, , x, z], i) => { uv[i * 2] = x / 0.48; uv[i * 2 + 1] = 1 - Math.abs(z) / 0.68; }); for (let j = 0; j < C.ny; j++) for (let i = 0; i < C.nx; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); I.push(a, c, b, b, c, d); }
    one.setAttribute('position', new THREE.BufferAttribute(P.slice(), 3)); one.setAttribute('normal', new THREE.BufferAttribute(nm.array.slice(0, n * 3), 3)); one.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); one.setIndex(I); one.userData.flat = true; g.dispose();
    // ふちをぐるりと回る点。[点, 1つ内側の点]
    const rim = []; for (let i = 0; i < C.nx; i++) rim.push([id(i, 0), id(i, 2)]); for (let j = 0; j < C.ny; j++) rim.push([id(C.nx, j), id(C.nx - 2, j)]); for (let i = C.nx; i > 0; i--) rim.push([id(i, C.ny), id(i, C.ny - 2)]); for (let j = C.ny; j > 0; j--) rim.push([id(0, j), id(2, j)]);
    const m = rim.length, strip = (rows, key) => { const pos = [], uv2 = [], idx = [], sub = 3, N = m * sub, R = rows.length; let len = 0, last;
      const E = rim.map(([a, b], q) => { const p = at(a), o = norm3(...p.map((v, e) => v - at(b)[e])), nn = [0, 1, 2].map(e => nm.array[a * 3 + e]); return { p, o, nn }; }), soft = E.map((e, q) => ({ ...e, o: norm3(...[0, 1, 2].map(c => [-2, -1, 0, 1, 2].reduce((s, d) => s + E[(q + d + m) % m].o[c], 0))) }));
      for (let q = 0; q <= N; q++) { const f = q / sub, i = Math.floor(f) % m, t = f - Math.floor(f), A = soft[i], B = soft[(i + 1) % m], mix3 = key => [0, 1, 2].map(e => between(A[key][e], B[key][e], t)), p = mix3('p'), o = mix3('o'), nn = mix3('nn'); if (last) len += Math.hypot(...p.map((v, e) => v - last[e])); last = p;
        rows.forEach(([out, lift, wave], r) => { const w = wave * Math.sin(q / N * Math.round(m / 2.5) * TAU), v = p.map((c, e) => c + o[e] * out + nn[e] * (lift + w)); const h = floor(v[0], v[2]) + 0.003 + r * 0.0004; if (v[1] < h && h - v[1] < 0.06) v[1] = h; pos.push(...v); uv2.push(len, out); }); }
      for (let q = 0; q < N; q++) for (let r = 0; r < R - 1; r++) { const a = q * R + r, b = a + R; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(uv2, 2)); s.setIndex(idx); s.computeVertexNormals(); s.userData.flat = true; return s; };
    return { one, frill: strip([[-0.004, 0.002, 0], [0.014, 0.004, 0.004], [0.032, 0.004, 0.009], [0.05, 0.002, 0.013]]), band: strip([[-0.012, 0.0035, 0], [-0.006, 0.0052, 0], [0.002, 0.0035, 0.0006]]) };
  });
  const m = k.add(S2.one, throwLace(hexOf(k.c)), 0, 0, 0); m.castShadow = false; m.renderOrder = 1; k.add(S2.frill, bothSides(M('matte', hexOf(k.c))), 0, 0, 0); k.add(S2.band, bothSides(k.c2), 0, 0, 0);
}

// ---------- バラの花びん ----------
// 花びらを何重にも巻いたバラを、まとめて1つの形にする。list = [x, y, z, 半径, 向き(上からの傾き), 向き(まわり)]
const PETALS = [[2, 0.07, 0.05, 0.9, 0, 1.9], [3, 0.17, 0.19, 0.95, 0.02, 1.35], [3, 0.29, 0.36, 0.95, 0.06, 1.2], [4, 0.42, 0.56, 0.9, 0.14, 1], [5, 0.56, 0.84, 0.76, 0.24, 0.8], [5, 0.62, 1.1, 0.5, 0.34, 0.74]];
const roseBunch = (key, list) => cached(geoCache, 'rosebunch' + key, () => {
  const P = [], U = [], T = [], I = [], v = V3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach(([x, y, z, r, tilt, turn], n) => { q.setFromEuler(e.set(0, 0, 0)).setFromAxisAngle(V3(Math.cos(turn), 0, -Math.sin(turn)), tilt);
    PETALS.forEach(([c, r0, r1, h, curl, span], ring) => { for (let i = 0; i < c; i++) { const a0 = i * TAU / c + ring * 0.9 + n * 1.7 + rnd(n * 9 + ring * 5 + i) * 0.25, base = P.length / 3, A = 6, B = 7, big = 0.94 + rnd(n + i * 3 + ring) * 0.12;
      for (let j = 0; j <= B; j++) for (let g = 0; g <= A; g++) { const s = g / A * 2 - 1, t = j / B * (1 - 0.2 * Math.pow(Math.abs(s), 2.4)), a = a0 + s * span * (0.45 + 0.55 * Math.pow(t, 0.4)), lip = Math.max(0, t - 0.62) / 0.38, o = (between(0.1, r0, Math.pow(t, 0.55)) + (r1 - r0) * Math.pow(t, 1.8) + curl * lip * lip * 0.7 + 0.03 * s * s + (ring > 2 ? 0.035 * Math.sin(s * 3 + i * 2 + n) * t : 0)) * big, yy = h * Math.sin(Math.min(1, t * 1.02) * 1.5708) - curl * lip * lip * 0.75 - 0.42;
        v.set(Math.sin(a) * o * r, yy * r * 1.05, Math.cos(a) * o * r).applyQuaternion(q); P.push(v.x + x, v.y + y, v.z + z); U.push(a * r, t * r); const own = 0.93 + 0.07 * rnd(n * 7 + ring * 3 + i), d = own * (REAL ? between(0.3, 1, Math.pow(t, 1.25)) * between(0.78, 1, ring / 5) : between(0.55, 1, t) * between(0.88, 1, ring / 5)); T.push(d, d, d); }
      for (let j = 0; j < B; j++) for (let g = 0; g < A; g++) { const a = base + j * (A + 1) + g, b = a + A + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } } }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(T, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
});
function roseVase(k) {
  const dry = k.pose === 'dry', green = dry ? M('leaf', '#8d8a68') : M('leaf', '#62754f'), stem = M('matte', dry ? '#8b7a58' : '#6c7c50'), H = dry ? 0.2 : 0.235, gold = k.c3;
  if (dry) { // 首の細い、ころんとしたびん
    k.lathe([[0.001, 0], [0.04, 0.001], [0.044, 0.008], [0.062, 0.04], [0.068, 0.075], [0.056, 0.115], [0.034, 0.148], [0.027, 0.172], [0.034, 0.196], [0.037, 0.2], [0.033, 0.197], [0.022, 0.17]], k.c2, 0, 0, 0); loopOf(k, 0.0365, 0.199, 0.0018, gold); for (const y of [0.163, 0.168, 0.173]) loopOf(k, 0.0292, y, 0.0026, ROSE); ribbon(k, 0, 0.167, 0.032, 0.036, ROSE);
  } else { // 台つきの、花びら形の口の花びん
    k.lathe([[0.001, 0], [0.05, 0.001], [0.053, 0.008], [0.044, 0.016], [0.022, 0.028], [0.018, 0.04], [0.026, 0.052], [0.056, 0.085], [0.066, 0.125], [0.058, 0.17], [0.045, 0.2], [0.05, 0.224], [0.056, 0.23]], k.c2, 0, 0, 0);
    k.add(cached(geoCache, 'vaselipm', () => smooth(sheet('vaselip', (u, v) => { const a = u * TAU, q = between(0.048, 0.074, v * v) + 0.005 * v * Math.cos(a * 10); return [Math.sin(a) * q, 0.218 + v * 0.02 + 0.003 * v * Math.cos(a * 10), Math.cos(a) * q]; }, 100, 6, 0.4, 0.05).clone())), bothSides(k.c2), 0, 0, 0); himo(k, pts3(80, t => { const a = t * TAU, q = 0.074 + 0.005 * Math.cos(a * 10); return [Math.sin(a) * q, 0.238 + 0.003 * Math.cos(a * 10), Math.cos(a) * q]; }).slice(0, 80), 0.0016, gold, true, 240);
    for (const [q, y] of [[0.0535, 0.006], [0.0195, 0.04], [0.0465, 0.203]]) loopOf(k, q, y, 0.0022, gold); for (const s of [-1, 1]) himo(k, [[s * 0.05, 0.196, 0], [s * 0.078, 0.212, 0], [s * 0.096, 0.188, 0], [s * 0.09, 0.15, 0], [s * 0.074, 0.132, 0], [s * 0.063, 0.14, 0]], 0.0042, gold, false, 44);
    for (const s of [0, Math.PI]) { const f = k.sub(0, 0.128, 0, 0, s); rose(f, 0, 0, 0.064, 0.02, k.c); for (const d of [-1, 1]) leafDab(f, d * 0.03, -0.004, 0.058, d > 0 ? -0.3 : 3.44, 0.016, gold, 0.42); }
  }
  // 花の束。まん中が高い、まるい形
  const n = dry ? 9 : 13, cy = H + (dry ? 0.115 : 0.085), list = Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + 0.4, t = Math.sqrt((i + 0.25) / n) * (dry ? 1.05 : 1.35), R = dry ? 0.105 : 0.125, j = (rnd(i + 3) - 0.5) * (dry ? 0.045 : 0.02); return [Math.sin(a) * Math.sin(t) * R, cy + Math.cos(t) * R * 0.92 + j, Math.cos(a) * Math.sin(t) * R, (dry ? 0.032 : 0.041) * (0.88 + rnd(i) * 0.24), t * 0.95, a].map(r4); });
  const pick = m => list.filter((_, i) => i % 3 === m || m === 0 && i % 3 === 2); for (const [m, c] of [[0, k.c], [1, shade(k.c, 0.12)]]) k.add(roseBunch(k.pose + m, pick(m)), drapeCloth(c, 'rose' + m), 0, 0, 0);
  for (const [x, y, z, r, t, a] of list) { const d = [Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)]; himo(k, [[x * 0.12, H - 0.03, z * 0.12], [x * 0.5, between(H, y, 0.5), z * 0.5], [x - d[0] * r * 0.4, y - d[1] * r * 0.4, z - d[2] * r * 0.4]].map(p => p.map(r4)), 0.0021, stem, false, 10); dab(k, r * 0.34, x - d[0] * r * 0.4, y - d[1] * r * 0.4, z - d[2] * r * 0.4, green, 1, 1, 1); }
  k.add(treeLeaves('hrose' + k.pose, list.map(p => [p[0] * 0.95, p[1] - 0.045, p[2] * 0.95]), dry ? 46 : 90, dry ? 0.045 : 0.052, dry ? 0.05 : 0.045), paint(green), 0, 0, 0);
  for (const [x, z, t] of dry ? [[0.075, 0.05, 1]] : [[0.082, 0.052, 0.4], [-0.07, 0.078, 2.2], [0.1, -0.02, 4]]) { const m = dab(k, 0.0135, x, 0.0035, z, k.c, 1.1, 0.22, 0.8); m.rotation.y = t; }
}

// ---------- 猫足のナイトテーブル ----------
function nightTable(k) {
  if (k.pose === 'maru') { // 床までの布をかけた、丸いテーブル
    const R = 0.2, H = 0.58, fall = (key, y0, y1, r, n, amp, flare, col, dark, scal = 0) => foldCloth(k, 'ntcloth' + key, (u, v) => { const d = 1 - v, a = -u * TAU, p = u * n * TAU + Math.sin(u * TAU * 2) * 0.4, f = Math.sin(p), q = r + flare * Math.pow(d, 0.8) + amp * Math.pow(d, 0.6) * f; return [Math.sin(a) * q, between(y0, y1 + scal * Math.abs(Math.sin(u * 8 * TAU)), d), Math.cos(a) * q, f]; }, n * 10, 14, drapeCloth(col, 'nt' + key), 1.4, y0 - y1, dark);
    k.cyl(0.15, 0.17, 0.03, 0, 0, 0, PEARL); k.cyl(0.03, 0.03, H - 0.05, 0, 0.02, 0, PEARL); k.cyl(R, R, 0.014, 0, H - 0.016, 0, k.c, 0.004); fall('a', H - 0.003, 0.008, R, 14, 0.013, 0.024, k.c, REAL ? 0.58 : 0.82); fall('b', H, H - 0.17, R + 0.004, 14, 0.0085, 0.016, k.c3, REAL ? 0.72 : 0.9, 0.026);
    k.cyl(R + 0.004, R + 0.004, 0.003, 0, H - 0.002, 0, k.c3); loopOf(k, R + 0.004, H, 0.0034, k.c2); for (let i = 0; i < 4; i++) { const g = k.sub(0, 0, 0, 0, (i + 0.5) * TAU / 4); ribbon(g, 0, H - 0.03, R + 0.021, 0.036, ROSE); } return;
  }
  const w = 0.46, d = 0.38, H = 0.58, b = bombe({ w, d, y0: 0.3, y1: H - 0.026, bul: 0.016, wave: 0.016 }); bombeBody(k, b, k.c, 0.034);
  for (const x of [-1, 1]) for (const z of [-1, 1]) catLeg(k, 0.32, x * (b.X(0) - 0.022), z > 0 ? b.Z(b.X(0), 0) - 0.024 : -d / 2 + 0.045, k.c, 1.15);
  bombeDrawer(k, b, -0.92, 0.92, 0.04, 0.48, k.c, k.c2, [0.5]); bombeDrawer(k, b, -0.92, 0.92, 0.52, 0.96, k.c, k.c2, [0.5]); crest(k, 0, b.y0 - 0.012, b.Z(0, 0) + 0.004, 0.03, k.c2);
  waveTop(k, w, d, H, 0.026, k.c3); k.box(w - 0.13, 0.014, d - 0.1, 0, 0.115, -0.012, k.c, 0.005); himo(k, pts3(24, t => [(t * 2 - 1) * (w / 2 - 0.066), 0.123, d / 2 - 0.06]), 0.0032, k.c2, false, 72);
}

// ---------- ロマンティックなドア ----------
// 上のふちがゆるく波うつ、猫足家具と同じ枠。top(x) は、枠の中の x での上のふちの高さ
const archTop = (x0, x1, y1, arch) => x => y1 - arch * (0.5 + 0.5 * Math.cos((x - x0) / (x1 - x0) * TAU)) * (0.35 + 0.65 * Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)));
function panelRim(x0, x1, y0, y1, arch, z) { const top = archTop(x0, x1, y1, arch), e = 0.014, P = [], put = (x, y) => P.push([x, y, z].map(r4)); for (let i = 0; i <= 8; i++) put(between(x0 + e, x1 - e, i / 8), y0); for (let i = 0; i <= 8; i++) put(x1, between(y0 + e, top(x1) - e, i / 8)); for (let i = 0; i <= 28; i++) { const x = between(x1 - e, x0 + e, i / 28); put(x, top(x)); } for (let i = 0; i <= 8; i++) put(x0, between(top(x0) - e, y0 + e, i / 8)); return P; }
const panelFace = (P, depth, bevel) => cached(geoCache, ['panelface', P.join(), depth, bevel].join('/'), () => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1]))), { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3 }); return g; });
function doorKnob(k, x, y, z, s, gold) { dab(k, 0.034, x, y, z, gold, 0.85, 2.3, 0.22); for (const d of [-1, 1]) leafDab(k, x, y + d * 0.082, z, 1.5708, 0.022, gold, 0.5); k.rod([x, y + 0.012, z], [x, y + 0.012, z + 0.036], 0.009, gold); dab(k, 0.027, x, y + 0.012, z + 0.05, PORCE, 1, 1, 0.82); dab(k, 0.0075, x, y + 0.012, z + 0.073, gold, 1, 1, 0.5); k.disc(0.0065, 0.003, x, y - 0.042, z + 0.006, IRON); }
function doorCase(k, w, h, leafH) { // 段のついたわくと、まん中に飾りのある上かまち
  const t = 0.085, b = -h / 2, c = k.c3, gold = k.c2, y0 = b + leafH; for (const s of [-1, 1]) { k.box(t, leafH, 0.075, s * (w - 0.05 - t) / 2, b, 0.0375, c, 0.005); k.box(0.03, leafH, 0.095, s * ((w - 0.05) / 2 - 0.022), b, 0.0475, c, 0.007); k.box(t + 0.022, 0.15, 0.1, s * (w - 0.05 - t) / 2, b, 0.05, c, 0.006); dab(k, 0.026, s * (w - 0.05 - t) / 2, y0 + 0.052, 0.083, gold, 1, 1, 0.3); rose(k, s * (w - 0.05 - t) / 2, y0 + 0.052, 0.086, 0.02, gold); }
  k.box(w - 0.05, 0.105, 0.08, 0, y0, 0.04, c, 0.005); k.box(w, 0.026, 0.115, 0, y0 + 0.105, 0.0575, c, 0.008); k.box(w - 0.025, 0.016, 0.098, 0, y0 + 0.089, 0.049, c, 0.005);
  himo(k, pts3(30, q => { const x = (q * 2 - 1) * (w / 2 - 0.2); return [x, y0 + 0.052 + 0.012 * Math.sin(q * TAU * 3) * (1 - bump(q, 0.5, 0.12)), 0.082]; }), 0.0042, gold, false, 120); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leafDab(k, s * (0.1 + i * 0.05), y0 + 0.056 + (i % 2) * 0.012, 0.083, s > 0 ? 0.5 - i * 0.4 : 2.64 + i * 0.4, 0.026, gold, 0.4);
  crest(k, 0, y0 + 0.052, 0.09, 0.055, gold);
}
function romanDoor(k) {
  const gold = k.c2, two = k.pose === 'ryo', def = FORMS.hdoor[two ? 'ryo' : 'kata'], { w, h } = def, L = 2.06, b = -h / 2, z = 0.036; doorCase(k, w, h, L);
  const inner = w - 0.05 - 0.17, panel = (x0, x1, y0, y1, arch) => { k.add(panelFace(panelRim(x0 + 0.03, x1 - 0.03, y0 + 0.03, y1 - 0.03, arch, 0), 0.004, 0.009), paint(k.c), 0, 0, z); himo(k, panelRim(x0, x1, y0, y1, arch, z + 0.003), 0.0075, k.c, true, 220); himo(k, panelRim(x0 + 0.013, x1 - 0.013, y0 + 0.013, y1 - 0.013, arch, z + 0.004), 0.0036, gold, true, 220); };
  if (!two) {
    k.box(inner, L - 0.006, 0.034, 0, b, z - 0.017, k.c, 0.003); const x = inner / 2 - 0.1; panel(-x, x, b + 0.98, b + L - 0.1, 0.11); panel(-x, x, b + 0.13, b + 0.86, 0);
    const y = b + 1.5; rose(k, 0, y, z + 0.016, 0.042, gold); for (const s of [-1, 1]) { rose(k, s * 0.066, y - 0.022, z + 0.014, 0.024, gold); for (const [dx, dy, a, l] of [[0.112, -0.026, -0.2, 0.03], [0.1, 0.012, 0.5, 0.026], [0.142, -0.05, -0.7, 0.024], [0.034, 0.052, 0.95, 0.024], [0, 0.066, 1.5708, 0.028]]) leafDab(k, s * dx, y + dy, z + 0.014, s > 0 ? a : Math.PI - a, l, gold, 0.4); himo(k, pts3(10, q => { const a = q * 1.5708; return [s * 0.15 * Math.cos(a), y - 0.05 - 0.1 * Math.sin(a), z + 0.011]; }), 0.0032, gold, false, 40); for (let i = 1; i < 5; i++) { const a = i * 0.3, c = [s * 0.15 * Math.cos(a), y - 0.05 - 0.1 * Math.sin(a)]; for (const d of [-1, 1]) leafDab(k, c[0] + d * 0.006, c[1] + 0.008 * d, z + 0.012, (s > 0 ? -2.3 : -0.84) + d * 0.6 + s * a * -0.5, 0.013, gold, 0.42); } } dab(k, 0.011, 0, y - 0.152, z + 0.013, gold, 1, 1, 0.5); leafDab(k, 0, y - 0.18, z + 0.012, 1.5708, 0.02, gold, 0.45);
    crest(k, 0, b + 0.5, z + 0.016, 0.055, gold); doorKnob(k, inner / 2 - 0.05, b + 0.99, z, 1, gold); return;
  }
  const lw = inner / 2;
  for (const s of [-1, 1]) {
    const c = s * lw / 2, x0 = c - lw / 2 + 0.075, x1 = c + lw / 2 - 0.075, y0 = b + 0.66, y1 = b + L - 0.1, top = archTop(x0, x1, y1, 0.1); k.box(lw - 0.004, L - 0.006, 0.034, c, b, z - 0.017, k.c, 0.003);
    const P = panelRim(x0, x1, y0, y1, 0.1, 0); k.add(panelFace(P, 0.001, 0), paint(M('gloss', '#dfe6e6')), 0, 0, z + 0.0005);
    foldCloth(k, 'doorlace' + s, (u, v) => { const x = between(x0 + 0.003, x1 - 0.003, u), p = u * 7 * TAU + Math.sin(u * 9 + s) * 0.6, f = Math.sin(p); return [x, between(y0 + 0.003, top(x) - 0.004, v), z + 0.0085 + 0.0045 * f, f]; }, 98, 24, gownLace(hexOf(VEIL), 'door' + s), 2.4, 8, REAL ? 0.7 : 0.88);
    for (const q of [1 / 3, 2 / 3]) { const y = between(y0, y1 - 0.06, q); k.box(x1 - x0, 0.016, 0.014, c, y - 0.008, z + 0.017, k.c, 0.004); } k.box(0.016, top(c) - y0, 0.014, c, y0, z + 0.018, k.c, 0.004);
    himo(k, panelRim(x0, x1, y0, y1, 0.1, z + 0.012), 0.011, k.c, true, 220); himo(k, panelRim(x0 - 0.014, x1 + 0.014, y0 - 0.014, y1 + 0.014, 0.1, z + 0.002), 0.0036, gold, true, 220); panel(x0, x1, b + 0.13, b + 0.56, 0); rose(k, c, b + 0.345, z + 0.016, 0.034, gold); for (const d of [-1, 1]) for (const [dx, dy, a] of [[0.058, 0.004, 0.25], [0.05, -0.026, -0.45]]) leafDab(k, c + d * dx, b + 0.345 + dy, z + 0.014, d > 0 ? a : Math.PI - a, 0.026, gold, 0.4);
    doorKnob(k, s * 0.042, b + 0.99, z, 1, gold);
  }
  k.box(0.034, L - 0.03, 0.014, 0, b + 0.01, z + 0.004, k.c, 0.005);
}

// ---------- スリッパの種類 ----------
// うさぎは、もとのスリッパと同じ足の形。バレエは、足を入れる口が広い布のくつ
function roomShoe(k, x, z, ry, side, kind) {
  const g = k.sub(x, 0, z, 0, ry), fat = kind === 'usagi', up = fat ? 0.012 : 0;
  const sole = (key, prof, col) => g.add(sheet('rsole' + kind + key, (u, v) => { const a = u * TAU, s = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(s)), f = s - i, q = prof[i].map((p, n) => between(p, prof[i + 1][n], f)); return [footX(a) * q[0], q[1] + up * Math.min(1, v * 3), footZ(a) * (1 - (1 - q[0]) * (key === 'in' ? 1 : 0.36))]; }, 64, (prof.length - 1) * 2, 0.4, 0.12), bothSides(col), 0, 0, 0);
  sole('out', [[0, 0], [0.96, 0], [1, 0.003], [1.03, 0.008], [1.03, 0.013], [0.99, 0.017], [0.9, 0.018]], fat ? shade(k.c, -0.1) : M('matte', '#cbb59d')); sole('in', [[0.95, 0.016], [0.945, 0.0215], [0.89, 0.0245], [0.6, 0.0225], [0, 0.0225]], k.c2);
  if (kind === 'ballet') { // つま先とかかとを包む、低いくつ
    const rim = a => { const c = Math.cos(a), x = footX(a) * 0.9; return [x, c > 0.35 ? between(0.031, 0.046, ramp(0.35, 1, c)) : between(0.031, 0.052, ramp(0.2, 1, -c)), Math.min(footZ(a) * 0.95, 0.068 - 14 * x * x)]; };
    const at = (a, t) => { const e = [footX(a) * 1.02, 0.009, footZ(a) * 1.01], r = rim(a), q = Math.pow(t, 1.35), toe = ramp(0.2, 1, Math.cos(a)); return [between(e[0], r[0], q), between(e[1], r[1], Math.sin(t * 1.5708)) + 0.008 * toe * Math.sin(t * Math.PI), between(e[2], r[2], q)]; };
    g.add(sheet('ballet', (u, v) => at(u * TAU, v), 80, 16, 0.6, 0.08), bothSides(k.c), 0, 0, 0); himo(g, pts3(40, t => { const p = at(t * TAU, 1); return [p[0], p[1], p[2]]; }).slice(0, 40), 0.0034, shade(k.c, 0.06), true, 160);
    for (const s of [-1, 1]) g.add(sheet('strap' + s, (u, v) => { const t = u, a = (t * 2 - 1) * 0.036, lift = Math.sin(t * Math.PI); return [a, 0.031 + 0.042 * Math.pow(lift, 0.75), s * (t - 0.5) * 0.062 - 0.012 + (v - 0.5) * 0.012]; }, 24, 2, 0.1, 0.012), bothSides(k.c2), 0, s * 0.0008, 0);
    const b = g.sub(0, 0.053, 0.074, -0.75); ribbon(b, 0, 0, 0, 0.03, k.c2); return;
  }
  const open = u => -0.012 - 0.036 * Math.pow(Math.abs(u * 2 - 1), 2.2), high = (q, e) => 0.071 * Math.sqrt(1 - Math.pow(e, 10)) * Math.sqrt(Math.max(0, 1 - Math.pow((q + 0.03) / 0.166, 2)));
  const top = (u, v) => { const z0 = open(u), q = z0 + (0.137 - z0) * Math.sin(v * 1.5708), f = (u - 0.5) * Math.PI, w = wideAt(q > 0 ? q * 0.1279 / 0.137 : q) + 0.009, n = (vnoise(u * 22 + side * 7 + 9, v * 16 + 9, 99, 99, 53) - 0.5) * 0.009 * (1 - ramp(0.55, 0.95, v)); return [Math.sin(f) * w * (1 + 0.05 * Math.cos(f)), 0.013 + up + (high(q, v) + n) * Math.pow(Math.max(0, Math.cos(f)), 0.6), q]; };
  g.add(skin('shoe' + kind + side, 44, 34, 0.011, top, (i, j) => [i * 0.0036, j * 0.004]), paint(k.c), 0, 0, 0);
  dab(g, 0.03, 0, 0.0235, 0.1225, k.c, 1.05, 0.45, 0.68); // つま先のすきまを、毛でふさぐ
  const edge = u => { const p = top(u, 0); return [p[0] * 1.01, p[1] + 0.001, p[2] - 0.001]; };
  himo(g, pts3(20, edge), 0.0075, k.c2, false, 80);
  // うさぎの顔と耳
  const face = (u, v, o) => { const p = top(u, v); return [p[0] * 1.02, p[1] + o, p[2] + o * 0.5]; }, dark = M('gloss', '#3a2a26');
  for (const s of [-1, 1]) { dab(g, 0.0056, ...face(0.5 + s * 0.15, 0.62, 0.006), dark); dab(g, 0.0085, ...face(0.5 + s * 0.24, 0.72, 0.004), k.c2, 1, 0.6, 0.9); const e = top(0.5 + s * 0.13, 0.2), h = g.sub(e[0], e[1] + 0.002, e[2], -0.55 - (s * side > 0 ? 0.35 : 0)); h.g.rotation.z = -s * (0.22 + side * 0.06); dab(h, 0.034, 0, 0.034, 0, k.c, 0.42, 1.25, 0.27); dab(h, 0.026, 0, 0.034, 0.0055, k.c2, 0.33, 1.2, 0.18); }
  dab(g, 0.0062, ...face(0.5, 0.74, 0.007), k.c2, 1.25, 0.8, 0.8); for (const s of [-1, 1]) himo(g, [face(0.5, 0.77, 0.007), face(0.5 + s * 0.035, 0.81, 0.006), face(0.5 + s * 0.08, 0.79, 0.006)].map(p => p.map(r4)), 0.0011, dark, false, 14);
}
// 革のスリッパ(かかとを折ってはくバブーシュ)、2本ベルトのサンダル、厚い底のスポーツサンダル
function coolShoe(k, x, z, ry, side, kind) {
  const g = k.sub(x, 0, z, 0, ry), babu = kind === 'babu', out = side ? 1 : -1, sharp = babu ? 0.024 : 0, reach = c => c * 0.128 + sharp * Math.pow(Math.max(0, c), 5);
  const wide = q => { let a = -1, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; reach(m) < q ? a = m : b = m; } return footX(Math.acos(a)); }; // その奥行きでの、足の幅の半分
  const sole = (key, prof, col) => g.add(sheet('csole' + kind + key, (u, v) => { const a = u * TAU, t = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(t)), q = prof[i].map((p, n) => between(p, prof[i + 1][n], t - i)); return [footX(a) * q[0], q[1], reach(Math.cos(a)) * (1 - (1 - q[0]) * 0.4)]; }, 72, (prof.length - 1) * 2, 0.4, 0.12), bothSides(col), 0, 0, 0);
  const seam = (n, f, col, r = 0.0009) => himo(g, pts3(n, f), r, col, false, n * 3);
  if (babu) {
    const dark = shade(k.c, -0.1), light = shade(k.c, 0.12); sole('out', [[0, 0], [0.97, 0], [1.02, 0.003], [1.02, 0.009], [0.98, 0.011]], M('leather', '#2a1d16')); sole('in', [[1, 0.01], [0.97, 0.0165], [0.9, 0.0185], [0.5, 0.0175], [0, 0.0175]], k.c2);
    const tip = reach(1) + 0.003, back = u => -0.016 - 0.05 * Math.pow(Math.abs(u * 2 - 1), 1.7), top = (u, v) => { const z0 = back(u), q = z0 + (tip - z0) * Math.sin(v * 1.5708), f = (u - 0.5) * Math.PI, w = wide(q * reach(1) / tip) + 0.003, h = 0.055 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, q + 0.035) / (tip + 0.0355), 2.1))); return [Math.sin(f) * w, 0.0085 + h * Math.pow(Math.max(0, Math.cos(f)), 0.74), q]; };
    g.add(skin('babu', 34, 28, 0.0036, top, (i, j) => [i * 0.0046, j * 0.0056]), paint(k.c), 0, 0, 0);
    seam(24, t => { const p = top(t, 0); return [p[0] * 1.01, p[1] + 0.0006, p[2]]; }, dark, 0.0022); // 足を入れる口のふち
    const on = (u, v, o) => { const p = top(u, v), e = top(u, v + 0.01), n = [p[0] * 0.6, p[1] + 0.01, 0], l = Math.hypot(...n), slope = Math.max(0, (p[1] - e[1]) / Math.max(1e-4, e[2] - p[2])); return [p[0] + n[0] / l * o, p[1] + n[1] / l * o, p[2] + o * Math.min(1, slope)]; };
    const apron = (t, o) => on(0.5 + (0.2 + o) * Math.cos(t * Math.PI), 0.015 + (0.6 + o * 1.4) * Math.pow(Math.sin(t * Math.PI), 0.7), 0.0028); seam(36, t => apron(t, 0), dark, 0.0017); seam(36, t => apron(t, 0.022), light, 0.0007); // 甲のU字の縫い目
    dab(g, 0.014, 0, 0.0125, tip - 0.0085, k.c, 1.15, 0.45, 0.85);
    // 折ってふんだ、かかとの革
    const heel = (u, v) => { const a = 2.02 + u * (TAU - 4.04), lift = Math.sin(u * Math.PI), t = Math.pow(v, 0.9), rim = 0.012 + 0.017 * Math.sin(Math.min(1, t * 2.2) * 1.5708) * (0.75 + 0.25 * lift) - 0.006 * ramp(0.5, 1, t), pull = 1.015 - 0.52 * ramp(0.22, 1, t) * (0.35 + 0.65 * lift); return [footX(a) * pull, rim + (vnoise(u * 7 + side * 5, v * 3, 99, 99, 57) - 0.5) * 0.003 * t, reach(Math.cos(a)) * pull - 0.0005]; };
    g.add(skin('babuheel' + side, 34, 12, 0.0032, heel, (i, j) => [i * 0.005, j * 0.005]), paint(shade(k.c, -0.03)), 0, 0, 0); seam(24, t => { const p = heel(0.04 + t * 0.92, 0.88); return [p[0], p[1] + 0.0024, p[2]]; }, light, 0.0007); return;
  }
  const beru = kind === 'beru', base = beru ? 0.021 : 0.026;
  if (beru) { sole('out', [[0, 0], [0.98, 0], [1.05, 0.002], [1.05, 0.006]], M('matte', '#2b2522')); sole('cork', [[1.05, 0.006], [1.06, 0.01], [1.05, 0.021], [1.02, 0.025]], M('matte', '#b08a5e')); sole('in', [[1.02, 0.025], [0.96, 0.0265], [0.86, 0.022], [0.5, base], [0, base]], k.c2); }
  else { sole('out', [[0, 0], [0.98, 0], [1.05, 0.002], [1.08, 0.008], [1.06, 0.013], [1.08, 0.018], [1.07, 0.028], [1.03, 0.032]], shade(k.c, -0.02)); sole('in', [[1.03, 0.032], [0.96, 0.0325], [0.88, 0.027], [0.5, base], [0, base]], k.c2); }
  const band = (z0, z1, tall, low, e) => (u, v) => { const f = (u - 0.5) * Math.PI, q = between(z0, z1, v) + (beru ? 0 : 0.012 * Math.cos(f) * (v - 0.35)), c = Math.max(0, Math.cos(f)); return [Math.sin(f) * (wide(Math.min(q, 0.12)) * 1.05 + e), low + (tall - 0.16 * (q - z0)) * Math.pow(c, 0.62), q]; };
  if (beru) {
    for (const [i, z0, z1, tall] of [[0, 0.036, 0.074, 0.05], [1, -0.026, 0.012, 0.062]]) {
      const f = band(z0, z1, tall, 0.012, 0.0035); g.add(skin('beru' + i, 30, 8, 0.0034, f, (a, b) => [a * 0.0052, b * 0.0048]), paint(k.c), 0, 0, 0);
      for (const v of [0.09, 0.91]) seam(24, t => { const p = f(0.02 + t * 0.96, v), a = (t - 0.5) * Math.PI; return [p[0] + Math.sin(a) * 0.002, p[1] + Math.cos(a) * 0.0022, p[2]]; }, shade(k.c, 0.14), 0.0007);
      // 外側のバックル
      const u = 0.5 + out * 0.2, p = f(u, 0.5), n = f(u + 0.02, 0.5), m = f(u - 0.02, 0.5), h = g.sub(p[0], p[1], p[2]); h.g.rotation.z = Math.atan2(n[1] - m[1], n[0] - m[0]); const y = 0.0042; himo(h, [[-0.008, y, -0.0215], [0.008, y, -0.0215], [0.0105, y, -0.019], [0.0105, y, 0.019], [0.008, y, 0.0215], [-0.008, y, 0.0215], [-0.0105, y, 0.019], [-0.0105, y, -0.019]], 0.0019, k.c3, true, 64); h.rod([-0.0105, y + 0.001, 0], [0.0105, y + 0.0014, 0], 0.0013, k.c3); for (const q of [1, 2]) dab(g, 0.0016, ...(w => [w[0] + out * 0.001, w[1] + 0.003, w[2]])(f(u - out * (0.03 + q * 0.055), 0.5)), M('matte', '#17120f'), 1, 0.6, 1);
    } return;
  }
  const f = band(-0.012, 0.068, 0.058, 0.014, 0.005); g.add(skin('slide', 36, 16, 0.0075, f, (a, b) => [a * 0.0046, b * 0.0056]), paint(k.c), 0, 0, 0);
  g.add(sheet('slideline', (a, b) => { const t = 0.1 + a * 0.8, p = f(t, 0.3 + b * 0.3), c = (t - 0.5) * Math.PI; return [p[0] + Math.sin(c) * 0.0046, p[1] + Math.cos(c) * 0.005, p[2]]; }, 30, 4, 0.14, 0.03), bothSides(k.c3), 0, 0, 0); // 甲の太い線
}

// ---------- 額縁の絵 ----------
// 下絵を描いてから、その色をひろって筆のあとを重ね、油絵にする。fine:細かい筆をどこまで重ねるか
function oilify(x, w, h, seed, fine = 1) {
  const src = x.getImageData(0, 0, w, h).data, m = Math.max(w, h); x.lineCap = 'round'; let s = seed;
  for (const [n, len, wide, a] of [[2600, 0.032, 0.014, 0.75], [9000, 0.016, 0.0062, 0.8], [15000 * fine, 0.0085, 0.0028, 0.85]]) for (let i = 0; i < n; i++) {
    s++; const px = rnd(s) * w, py = rnd(s + 0.5) * h, at = (X, Y) => { const o = (Math.min(h - 1, Math.max(0, Y | 0)) * w + Math.min(w - 1, Math.max(0, X | 0))) * 4; return [src[o], src[o + 1], src[o + 2]]; }, lum = c => c[0] + c[1] + c[2], c = at(px, py), d = wide * m, gx = lum(at(px + d, py)) - lum(at(px - d, py)), gy = lum(at(px, py + d)) - lum(at(px, py - d));
    const ang = Math.hypot(gx, gy) > 24 ? Math.atan2(gy, gx) + 1.5708 : 0.5 + (rnd(s + 0.2) - 0.5) * 1.6, l = len * m * (0.5 + rnd(s + 0.7) * 0.7) / (1 + Math.hypot(gx, gy) / 160) / 2, e = (rnd(s + 0.9) - 0.5) * 22; // 形のふちに沿って筆を動かす
    x.strokeStyle = `rgba(${c[0] + e | 0},${c[1] + e * 0.95 | 0},${c[2] + e * 0.85 | 0},${a})`; x.lineWidth = d * (0.6 + rnd(s + 0.3) * 0.6); x.beginPath(); x.moveTo(px - Math.cos(ang) * l, py - Math.sin(ang) * l); x.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); x.stroke();
  }
}
const oval = (x, cx, cy, a, b, r, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, Math.max(0.1, a), Math.max(0.1, b), r, 0, TAU); x.fill(); };
const wash = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
function paintRose(x, cx, cy, r, [deep, mid, light], s) { // 外の花びらから中へ重ねる
  oval(x, cx, cy, r, r * 0.95, 0, deep);
  for (const [n, q, z] of [[6, 0.62, 0.52], [5, 0.42, 0.44], [4, 0.24, 0.34]]) for (let i = 0; i < n; i++) { const a = i * TAU / n + rnd(s + n) * 6, px = cx + Math.cos(a) * r * q, py = cy + Math.sin(a) * r * q * 0.92; x.save(); x.translate(px, py); x.rotate(a); oval(x, 0, 0, r * z * 0.72, r * z, 0, deep); oval(x, r * 0.05, 0, r * z * 0.64, r * z * 0.92, 0, mid); oval(x, r * z * 0.34, 0, r * z * 0.24, r * z * 0.7, 0, Math.sin(a) < 0.35 ? light : mid); x.restore(); }
  x.strokeStyle = deep; x.lineWidth = r * 0.07; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.42 + s, q = r * 0.018 * i * 0.55; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.stroke();
}
function paintLeaf(x, cx, cy, l, a, col, rib) { x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); x.quadraticCurveTo(l * 0.45, l * 0.42, 0, 0); x.fill(); x.strokeStyle = rib; x.lineWidth = l * 0.045; x.beginPath(); x.moveTo(0, 0); x.lineTo(l * 0.9, 0); x.stroke(); x.restore(); }
const PINKS = [['#a8566a', '#d98c98', '#f6cdca'], ['#c08a74', '#eccab2', '#fdf0e0'], ['#8c3c52', '#bd6176', '#e6a0a6'], ['#c39a92', '#f0d8d2', '#fffaf4']];
Object.assign(ART, {
  hbara: (x, w, h) => { // 花びんのバラ
    x.fillStyle = wash(x, 0, 0, w, h, ['#8d8a72', '#6b6a58', '#4a463e']); x.fillRect(0, 0, w, h); const glow = x.createRadialGradient(w * 0.32, h * 0.3, 0, w * 0.32, h * 0.3, w * 0.75); glow.addColorStop(0, 'rgba(226,208,170,.65)'); glow.addColorStop(1, 'rgba(226,208,170,0)'); x.fillStyle = glow; x.fillRect(0, 0, w, h);
    x.fillStyle = wash(x, 0, h * 0.78, w, h, ['#efe2cc', '#d8c4a8', '#a88f74']); x.fillRect(0, h * 0.79, w, h); x.strokeStyle = 'rgba(140,112,88,.5)'; x.lineWidth = w * 0.012; for (const [a, b] of [[0.1, 0.02], [0.3, 0.22], [0.78, 0.9], [0.92, 1.02]]) { x.beginPath(); x.moveTo(a * w, h * 0.8); x.quadraticCurveTo((a + b) / 2 * w + 14, h * 0.9, b * w, h); x.stroke(); }
    oval(x, w * 0.6, h * 0.905, w * 0.27, h * 0.026, 0, 'rgba(96,72,56,.55)'); const V = [[0.052, 0.6], [0.075, 0.63], [0.15, 0.71], [0.155, 0.78], [0.1, 0.86], [0.062, 0.885], [0.095, 0.912]]; x.fillStyle = wash(x, w * 0.34, 0, w * 0.66, 0, ['#cfc6b6', '#fffaf0', '#eadfce', '#a3937f']); x.beginPath(); x.moveTo(w * 0.448, h * 0.6); for (const [a, b] of V) x.lineTo(w * (0.5 - a), h * b); for (const [a, b] of [...V].reverse()) x.lineTo(w * (0.5 + a), h * b); x.fill();
    paintRose(x, w * 0.48, h * 0.76, w * 0.042, PINKS[0], 3); for (const [a, b, t] of [[0.44, 0.775, 2.5], [0.52, 0.775, 0.6], [0.47, 0.725, -2]]) paintLeaf(x, a * w, b * h, w * 0.045, t, '#8a9a72', '#6b7a56'); x.strokeStyle = '#c39a56'; x.lineWidth = w * 0.008; for (const [q, y] of [[0.06, 0.612], [0.09, 0.908]]) { x.beginPath(); x.moveTo(w * (0.5 - q), h * y); x.quadraticCurveTo(w * 0.5, h * (y + 0.012), w * (0.5 + q), h * y); x.stroke(); }
    x.strokeStyle = '#5a6b48'; x.lineWidth = w * 0.009; for (const a of [-0.17, -0.1, -0.03, 0.05, 0.12, 0.18]) { x.beginPath(); x.moveTo(w * (0.5 + a * 0.18), h * 0.62); x.lineTo(w * (0.5 + a), h * 0.48); x.stroke(); }
    for (let i = 0; i < 90; i++) { const a = rnd(i + 0.2) * TAU, q = Math.sqrt(rnd(i + 0.6)) * 0.27; paintLeaf(x, w * (0.5 + Math.cos(a) * q), h * (0.37 + Math.sin(a) * q * 0.72), w * 0.1, a + (rnd(i + 0.9) - 0.5) * 2, ['#4f6142', '#66794f', '#3d4c35'][i % 3], '#33422d'); }
    for (let i = 0; i < 46; i++) { const a = -3.5 + rnd(i + 0.1) * 3.9, q = 0.2 + rnd(i + 0.4) * 0.2; paintLeaf(x, w * (0.5 + Math.cos(a) * q * 0.85), h * (0.4 + Math.sin(a) * q * 0.7), w * (0.09 + rnd(i) * 0.05), a + (rnd(i + 0.7) - 0.5) * 1.3, ['#5d6f4c', '#7c8c60', '#44543c', '#93a077'][i % 4], '#3b4a34'); }
    for (const [i, [a, b, r]] of [[0.28, 0.3, 0.085], [0.72, 0.29, 0.08], [0.5, 0.17, 0.085], [0.2, 0.44, 0.075], [0.8, 0.44, 0.08], [0.36, 0.22, 0.075], [0.64, 0.18, 0.07], [0.33, 0.52, 0.09], [0.67, 0.53, 0.09], [0.6, 0.35, 0.115], [0.4, 0.37, 0.12], [0.5, 0.51, 0.105], [0.49, 0.26, 0.06], [0.24, 0.37, 0.05], [0.77, 0.36, 0.05]].entries()) paintRose(x, a * w, b * h, r * w, PINKS[[1, 0, 3, 2, 1, 0, 2, 0, 3, 0, 1, 2, 2, 0, 3][i]], i + 5);
    paintRose(x, w * 0.23, h * 0.905, w * 0.07, PINKS[0], 31); paintLeaf(x, w * 0.29, h * 0.92, w * 0.1, 0.15, '#6c7d55', '#44543c'); for (const [a, b, t] of [[0.72, 0.94, 0.3], [0.8, 0.9, -0.4], [0.41, 0.95, 0.1]]) { oval(x, a * w, b * h, w * 0.03, w * 0.016, t, '#c97f8c'); oval(x, a * w - 2, b * h - 4, w * 0.024, w * 0.01, t, '#f3c6c4'); }
    oilify(x, w, h, 700);
  },
  hniwa: (x, w, h) => { // バラのアーチがある庭
    x.fillStyle = wash(x, 0, 0, 0, h * 0.6, ['#9fbcd0', '#d8dcd8', '#f8dfcd']); x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) oval(x, rnd(i) * w, h * (0.06 + rnd(i + 0.3) * 0.26), w * (0.04 + rnd(i + 0.6) * 0.07), h * 0.022, 0, i % 3 ? 'rgba(255,246,236,.6)' : 'rgba(244,206,196,.55)');
    for (const [n, y, r, cs] of [[44, 0.45, 0.06, ['#9db0a4', '#b3c0ab', '#8fa59c']], [40, 0.52, 0.06, ['#7c9470', '#93a87c', '#69805f']]]) for (let i = 0; i < n; i++) oval(x, (i + rnd(i + y)) / n * w, h * (y - rnd(i * 3 + y) * 0.1), w * r, w * r * 0.8, 0, cs[i % 3]);
    x.fillStyle = wash(x, 0, h * 0.52, 0, h, ['#a9bb7c', '#8da565', '#5f7d4a']); x.fillRect(0, h * 0.53, w, h); x.fillStyle = wash(x, 0, h * 0.54, 0, h, ['#f3e3cb', '#dcc6a8']); x.beginPath(); x.moveTo(w * 0.475, h * 0.54); x.bezierCurveTo(w * 0.44, h * 0.68, w * 0.5, h * 0.76, w * 0.3, h); x.lineTo(w * 0.72, h); x.bezierCurveTo(w * 0.62, h * 0.8, w * 0.53, h * 0.7, w * 0.53, h * 0.54); x.fill();
    const gx = w * 0.5, gy = h * 0.54; x.fillStyle = '#f6f0e6'; for (const q of [-0.05, -0.02, 0.02, 0.05]) x.fillRect(gx + q * w - 3, gy - h * 0.13, 6, h * 0.13); x.beginPath(); x.moveTo(gx - w * 0.066, gy - h * 0.125); x.quadraticCurveTo(gx - w * 0.03, gy - h * 0.2, gx, gy - h * 0.225); x.quadraticCurveTo(gx + w * 0.03, gy - h * 0.2, gx + w * 0.066, gy - h * 0.125); x.fill(); x.fillStyle = 'rgba(150,140,140,.45)'; x.fillRect(gx, gy - h * 0.13, w * 0.066, 5); x.fillStyle = '#e4dacb'; x.fillRect(gx - w * 0.066, gy - 5, w * 0.132, 10); // 遠くの東屋
    for (const d of [-1, 1]) for (let i = 0; i < 90; i++) { const t = Math.pow(rnd(i + d * 9), 0.7), px = w * (0.5 + d * (0.09 + t * 0.4 + rnd(i * 2) * 0.16)), py = h * (0.57 + t * 0.42), r = w * (0.012 + t * 0.03); oval(x, px, py, r * 1.3, r, 0, ['#587548', '#6f8c56', '#47633f'][i % 3]); if (i % 2) for (let j = 0; j < 3; j++) { const q = r * 0.42, X = px + (rnd(i + j * 7) - 0.5) * r * 2, Y = py - rnd(i * 5 + j) * r, P = PINKS[(i + j) % 4]; oval(x, X, Y, q, q * 0.9, 0, P[1]); oval(x, X - q * 0.2, Y - q * 0.25, q * 0.5, q * 0.4, 0, P[2]); } }
    const arch = t => { const a = Math.PI * t; return t < 0.28 ? [0.2, 0.98 - t / 0.28 * 0.58] : t > 0.72 ? [0.8, 0.4 + (t - 0.72) / 0.28 * 0.58] : [0.5 - 0.3 * Math.cos((t - 0.28) / 0.44 * Math.PI), 0.4 - 0.29 * Math.sin((t - 0.28) / 0.44 * Math.PI)]; }; x.strokeStyle = '#efe7da'; x.lineWidth = w * 0.012; for (const o of [-0.022, 0.022]) { x.beginPath(); for (let i = 0; i <= 80; i++) { const [a, b] = arch(i / 80); x.lineTo((a + (a - 0.5) * o * 3) * w, (b - (b < 0.4 ? o : 0)) * h); } x.stroke(); }
    for (let i = 0; i < 420; i++) { const [a, b] = arch(rnd(i + 0.2)); paintLeaf(x, (a + (rnd(i * 3) - 0.5) * 0.1) * w, (b + (rnd(i * 7) - 0.5) * 0.1) * h, w * 0.03, rnd(i * 11) * 6.3, ['#4d6a40', '#6c8a50', '#8aa566', '#3f5838'][i % 4], '#3c5434'); } for (let i = 0; i < 105; i++) { const [a, b] = arch((i + rnd(i)) / 105); paintRose(x, (a + (rnd(i * 5) - 0.5) * 0.085) * w, (b + (rnd(i * 9) - 0.5) * 0.085) * h, w * (0.013 + rnd(i * 13) * 0.011), PINKS[[0, 1, 0, 3, 2][i % 5]], i); }
    oilify(x, w, h, 40000);
  },
  hhaku: (x, w, h) => { // 夕ぐれの湖と白鳥
    const hz = h * 0.46; x.fillStyle = wash(x, 0, 0, 0, hz, ['#8a8fb4', '#c8a9bd', '#f2c4b4', '#fbe2c6']); x.fillRect(0, 0, w, hz + 2); oval(x, w * 0.68, h * 0.2, w * 0.045, w * 0.045, 0, '#fff6e2'); for (let i = 0; i < 24; i++) oval(x, rnd(i + 3) * w, h * (0.08 + rnd(i + 0.3) * 0.3), w * (0.05 + rnd(i) * 0.09), h * 0.013, 0, i % 2 ? 'rgba(255,226,212,.55)' : 'rgba(150,130,170,.35)');
    x.fillStyle = '#8f8bab'; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * w, hz - h * (0.05 + 0.05 * Math.sin(i * 0.31 + 1) + 0.02 * Math.sin(i * 0.9))); x.lineTo(w, hz); x.fill(); for (let i = 0; i < 70; i++) { const u = rnd(i + 0.7), e = Math.abs(u - 0.5) * 2; oval(x, u * w, hz - h * 0.012 - e * e * h * 0.09 * rnd(i), w * 0.035, h * (0.018 + e * e * 0.05), 0, ['#6f7a78', '#5d6a6c', '#838a80'][i % 3]); }
    x.fillStyle = wash(x, 0, hz, 0, h, ['#f0c9b8', '#c3a6ba', '#7d86a6', '#56688a']); x.fillRect(0, hz, w, h); for (let i = 0; i < 150; i++) { const t = rnd(i), y = hz + Math.pow(t, 1.4) * (h - hz); x.fillStyle = i % 3 ? 'rgba(255,226,210,.32)' : 'rgba(86,92,130,.3)'; x.fillRect(rnd(i + 0.4) * w, y, w * (0.04 + t * 0.12), 1.5 + t * 4); } for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(255,244,222,.65)'; const q = w * (0.05 - i * 0.0012) * (0.5 + rnd(i)); x.fillRect(w * 0.68 - q, hz + h * 0.02 + i * h * 0.018, q * 2, 3); }
    const swan = (cx, cy, s, d) => { x.save(); x.translate(cx, cy); x.scale(d * s, s); x.globalAlpha = 0.4; oval(x, 0, 34, 88, 20, 0, '#f6eef0'); x.globalAlpha = 1; x.fillStyle = '#c9c3d4'; x.beginPath(); x.moveTo(-104, -34); x.quadraticCurveTo(-60, 40, 20, 26); x.quadraticCurveTo(86, 22, 76, -18); x.quadraticCurveTo(0, -50, -104, -34); x.fill(); x.fillStyle = '#fffaf4'; x.beginPath(); x.moveTo(-108, -42); x.quadraticCurveTo(-50, 14, 30, 12); x.quadraticCurveTo(76, 10, 74, -20); x.quadraticCurveTo(20, -74, -28, -50); x.quadraticCurveTo(-70, -36, -108, -42); x.fill(); x.strokeStyle = '#d5cddb'; x.lineWidth = 4; for (const q of [0, 14, 28]) { x.beginPath(); x.moveTo(-84 + q, -34 + q * 0.3); x.quadraticCurveTo(-30 + q, -4 + q * 0.4, 28, -16 + q * 0.7); x.stroke(); } x.lineCap = 'round'; for (const [c, l, o] of [['#d9d0da', 23, 3], ['#fffaf4', 18, 0]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.moveTo(62 + o, -14); x.bezierCurveTo(112 + o, -46, 40 + o, -92, 74 + o, -124); x.stroke(); } oval(x, 82, -128, 17, 12, 0.35, '#fffaf4'); x.fillStyle = '#d98a4a'; x.beginPath(); x.moveTo(94, -132); x.lineTo(120, -116); x.lineTo(92, -119); x.fill(); oval(x, 95, -128, 5, 5, 0, '#3a3236'); oval(x, 86, -130, 2.5, 2.5, 0, '#2a2428'); x.restore(); };
    swan(w * 0.33, h * 0.72, w / 1000, 1); swan(w * 0.62, h * 0.66, w / 1000 * 0.8, -1);
    for (const [a, b, r] of [[0.1, 0.9, 0.06], [0.22, 0.95, 0.055], [0.86, 0.88, 0.06], [0.75, 0.95, 0.065], [0.94, 0.96, 0.05]]) { oval(x, a * w, b * h, r * w, r * w * 0.32, 0, '#5c7a68'); oval(x, a * w - 4, b * h - 3, r * w * 0.86, r * w * 0.24, 0, '#7f9a7c'); if (r > 0.052) paintRose(x, a * w, b * h - r * w * 0.28, r * w * 0.38, PINKS[r > 0.058 ? 3 : 0], a * 90); }
    oilify(x, w, h, 90000);
  },
});
// 彫りの深い葉。根もとが原点で、a の向きへのびる
function acanthus(k, x, y, z, a, l, col, wide = 0.36) { const m = k.add(sheet(['acanthus', wide].join('/'), (u, v) => { const s = (u - 0.5) * 2, lobe = 1 - 0.13 * Math.pow(Math.abs(Math.cos(v * Math.PI * 4.5)), 2), b = wide * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.8) * lobe; return [v, s * b, 0.03 + (0.17 * Math.sin(v * Math.PI * 0.9) + 0.07 * v * v) * (1 - s * s * 0.75) - 0.045 * Math.exp(-s * s * 60) * Math.sin(v * Math.PI)]; }, 10, 26, 0.1, 0.2), bothSides(col), x, y, z); m.scale.setScalar(l); m.rotation.z = a; return m; }
function goldFrame(k, w, h, t) { // 外のふちがゆるく波うつ、彫りのある額縁。中の絵は w-2t, h-2t
  const iw = w / 2 - t, ih = h / 2 - t, gold = k.c, z = (o, q) => o < 0.12 ? 0.012 + 0.01 * Math.sin(o / 0.12 * Math.PI) : 0.012 + 0.03 * Math.pow(Math.sin(Math.min(1, (o - 0.12) / 0.86) * Math.PI), 0.75) * (0.75 + 0.25 * q);
  for (const [i, [hx, hy]] of [[iw, ih], [ih, iw], [iw, ih], [ih, iw]].entries()) { const c = Math.cos(i * 1.5708), s = Math.sin(i * 1.5708), at = (u, o) => { const e = u * 2 - 1, q = bump(e, 0, 0.3) * 0.5 + bump(Math.abs(e), 1, 0.2) * 0.62, r = o * t * (0.78 + 0.35 * q * o), X = e * (hx + r), Y = hy + r; return [X * c - Y * s, X * s + Y * c, q]; };
    k.add(sheet(['goldframe', w, h, t, i].join('/'), (u, v) => { const o = Math.min(1, v * 1.08), [X, Y, q] = at(1 - u, o); return [X, Y, v > 0.93 ? 0.012 * (1 - v) / 0.07 : z(o, q)]; }, 60, 26, hx * 2, t), bothSides(gold), 0, 0, 0);
    const n = Math.round(hx * 2 / 0.0125), R = 0.0042; k.add(sheet(['goldbead', w, h, t, i].join('/'), (u, v) => { const e = u * 2 - 1, r = R * (0.35 + 0.65 * Math.sqrt(Math.abs(Math.sin(u * n * Math.PI)))), a = v * TAU, X = -e * (hx + 0.013), Y = hy + 0.013 + Math.cos(a) * r; return [X * c - Y * s, X * s + Y * c, 0.02 + Math.sin(a) * r]; }, n * 5, 6, hx * 2, 0.02), bothSides(gold), 0, 0, 0); }
  k.box(iw * 2 + 0.03, ih * 2 + 0.03, 0.01, 0, -ih - 0.015, 0.006, WALNUT, 0.002);
  const f = 0.034; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const g = k.sub(sx * (iw + t * 0.42), sy * (ih + t * 0.42), f); g.g.scale.set(sx, sy, 1); const s = t; acanthus(g, 0, 0, 0.006, 0.7854, s * 0.66, gold, 0.44); for (const d of [-1, 1]) { acanthus(g, 0, 0, 0.003, 0.7854 + d * 0.95, s * 0.56, gold); acanthus(g, 0, 0, 0, 0.7854 + d * 2.27, s * 1.5, gold, 0.2); } acanthus(g, 0, 0, 0.002, 3.927, s * 0.42, gold); dab(g, s * 0.17, 0, 0, 0.012, gold, 1, 1, 0.7); }
  for (const [x, y, r] of [[0, ih + t * 0.5, 0], [0, -ih - t * 0.5, Math.PI], [iw + t * 0.5, 0, -1.5708], [-iw - t * 0.5, 0, 1.5708]]) { const g = k.sub(x, y, f); g.g.rotation.z = r; const s = t * (y > 0 ? 1 : 0.8); for (const d of [-1, 1]) { acanthus(g, 0, -s * 0.05, 0, 1.5708 - d * 1.42, s * 1.3, gold, 0.24); acanthus(g, 0, 0, 0.003, 1.5708 - d * 0.62, s * 0.62, gold); } acanthus(g, 0, 0, 0.006, 1.5708, s * 0.72, gold, 0.4); rose(g, 0, 0, 0.008, s * 0.24, gold); }
}
const OILS = { bara: ['hbara', 0.62, 0.78], niwa: ['hniwa', 0.96, 0.74], haku: ['hhaku', 0.78, 0.62] };
function framedOil(k) { const [art, w, h] = OILS[k.pose] || OILS.bara, t = 0.078; goldFrame(k, w, h, t); const W = w - t * 2, H = h - t * 2, m = 1024 / Math.max(W, H); k.add(plainPlane(W, H), k.photo(W, H) || picturePaint(art, Math.round(W * m), Math.round(H * m), ART[art], { roughness: 0.55 }), 0, 0, 0.0125); }

{
  const CLOTHES = '#d9a9a6';
  joinCatalog({
    hgown: { group: 'small', name: 'フリルのドレス', small: true, cozy: true, over: true, lie: true, layer: 2, turns: true, foot: 0.74, t0: 'rest', w: 0.76, d: 0.98, h: 0.13, m: 'velvet', rc: CLOTHES, two: ['布', 'レース', M('matte', '#f8f2e8'), FABRIC], three: ['リボン', M('velvet', '#a8656b'), FABRIC], forms: { hiroge: ['かける・広げる'], torso: ['トルソーに着せる'] }, build: gown },
    hlong: { group: 'small', name: 'レースのワンピース', small: true, cozy: true, over: true, lie: true, layer: 2, turns: true, foot: 0.74, t0: 'rest', w: 0.74, d: 0.98, h: 0.13, m: 'matte', rc: '#e9dad0', two: ['中の布', 'レース', M('matte', '#fffdf9'), FABRIC], three: ['リボン', M('velvet', '#b98a86'), FABRIC], forms: { lace: ['かける・広げる'], ltorso: ['トルソーに着せる'] }, build: longGown },
    hrose: { group: 'small', name: 'バラの花びん', small: true, tinted: true, w: 0.32, d: 0.32, h: 0.47, hit: true, m: 'matte', rc: '#d9a09f', two: ['バラ', '花びん', PORCE, FABRIC], three: ['金のふち', BRASS, FABRIC], forms: { nama: ['生の花'], dry: ['ドライフラワー'] }, build: roseVase },
    // flat は、かける家具がないときの種類
    hlace: { group: 'small', name: 'レースのブランケット', small: true, cozy: true, over: true, flat: 'lheap', t0: 'rest', w: 0.7, d: 0.72, h: 0.16, m: 'matte', rc: '#fbf7f0', two: ['レース', 'リボン', M('velvet', '#d3a5a1'), FABRIC], forms: { ldrape: ['かける'], lheap: ['リボンで束ねる'], lfold: ['たたむ'] }, build: laceThrow },
    hside: { group: 'desk', name: '猫足のナイトテーブル', bedside: true, tinted: true, w: 0.48, d: 0.4, h: 0.58, top: 0.58, m: 'matte', rc: '#eee7da', two: ['本体', '金具', BRASS, FABRIC], three: ['天板', M('marble', '#f1efeb'), FABRIC], forms: { hikidashi: ['引き出し'], maru: ['丸いクロスがけ'] }, build: nightTable },
  }, 'romance');
  const F = (t, o) => { const d = { ...CATALOG[t], ...o }; if (o.rc) d.pal = [o.rc, ...FABRIC]; return d; };
  const TORSO = { small: false, cozy: false, over: false, lie: false, stands: true, hit: true, w: 0.68, d: 0.62, h: 1.51 };
  FORMS.hgown = { hiroge: CATALOG.hgown, torso: F('hgown', TORSO) }; FORMS.hlong = { lace: CATALOG.hlong, ltorso: F('hlong', TORSO) };
  FORMS.hrose = { nama: CATALOG.hrose, dry: F('hrose', { w: 0.25, d: 0.26, h: 0.45, rc: '#a8736c', two: ['バラ', '花びん', M('gloss', '#e7dcc6'), FABRIC] }) };
  FORMS.hside = { hikidashi: CATALOG.hside, maru: F('hside', { w: 0.46, d: 0.46, m: 'velvet', rc: '#cfa19c', two: ['布', 'ふちのひも', BRASS, FABRIC], three: ['上のレース', M('matte', '#f8f2e8'), FABRIC] }) };
  FORMS.hlace = { ldrape: CATALOG.hlace, lheap: F('hlace', { w: 0.84, d: 0.56, h: 0.13, lie: true, layer: 2 }), lfold: F('hlace', { over: false, w: 0.46, d: 0.36, h: 0.13 }) };
  // ドアは、片開きと両開きで大きさが変わる
  joinCatalog({ hdoor: { group: 'wall', name: '飾り枠のドア', wall: true, onFloor: true, w: 1, h: 2.22, d: 0.13, y: 1.11, m: 'matte', rc: '#f3ece1', two: ['ドア', '金の飾り', BRASS, FABRIC], three: ['わく', PEARL, WOOD], forms: { kata: ['片開き'], ryo: ['両開き'] }, build: romanDoor } }, 'romance');
  FORMS.hdoor = { kata: CATALOG.hdoor, ryo: F('hdoor', { w: 1.56 }) };
  joinCatalog({ hframe: { group: 'wall', name: '額縁の絵', wall: true, photo: true, w: 0.62, h: 0.78, d: 0.06, y: 1.55, m: 'metal', rc: '#c9a262', forms: { bara: ['バラの花びん'], niwa: ['バラの庭'], haku: ['湖の白鳥'] }, build: framedOil } }, 'romance');
  FORMS.hframe = Object.fromEntries(Object.entries(OILS).map(([p, [, w, h]]) => [p, p === 'bara' ? CATALOG.hframe : F('hframe', { w, h })]));
  // 今あるスリッパに、種類を足す。色を選んでいなければ、種類に合わせて変わる
  const slip = CATALOG.lslip, plain = slip.build, kindOf = (kind, turn, o, make = coolShoe) => F('lslip', { ...o, build: k => { make(k, -0.076, -0.01, 0.06, 0, kind); make(k, 0.074, 0.01, turn, 1, kind); } });
  Object.assign(slip, { tinted: true, also: 'romance', forms: { futsu: ['ふつう'], babu: ['革'], beru: ['ベルト'], slide: ['スポーツ'], usagi: ['うさぎ'], ballet: ['バレエ'] }, build: k => plain(k) });
  FORMS.lslip = { futsu: slip, babu: kindOf('babu', -0.24, { h: 0.08, m: 'leather', rc: '#7a4527', two: ['外がわ', '内がわ', M('leather', '#c49a6c'), FABRIC] }), beru: kindOf('beru', -0.2, { h: 0.09, m: 'leather', rc: '#1c1b1d', two: ['ベルト', '中じき', M('velvet', '#a5835f'), FABRIC], three: ['金具', M('metal', '#c9ccd0'), FABRIC] }), slide: kindOf('slide', -0.2, { h: 0.09, m: 'matte', rc: '#1f1f21', two: ['外がわ', '中じき', M('matte', '#2b2b2e'), FABRIC], three: ['ライン', M('matte', '#eceae4'), FABRIC] }), usagi: kindOf('usagi', -0.26, { h: 0.15, m: 'boucle', rc: '#f6f0e6', two: ['毛', '耳と内がわ', M('velvet', '#e3b1ad'), FABRIC] }, roomShoe), ballet: kindOf('ballet', -0.32, { h: 0.08, m: 'matte', rc: '#e6bdb6', two: ['くつ', 'リボンと内がわ', M('matte', '#f8ebe4'), FABRIC] }, roomShoe) };
}
