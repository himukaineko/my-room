// 床まである窓。約束ごとは doors.js と同じ(原点は背面の中心、下端は -h/2)。リアルは壁の穴の中に、かわいいは壁の手前に作る
const deckOf = (k, w, h, kind, z = 0.006) => k.add(deckPlane(w - 0.06), deckPaint(kind, w - 0.06), 0, -h / 2 + 0.03 + DECK_H / 2, z).castShadow = false; // リアルのベランダは、壁の外に置く(game.js)
const paneOf = (k, w, h) => { if (REAL) return outdoors(k, w, h); k.add(skyPane(w, h), SKY, 0, 0, 0.003); deckOf(k, w, h, 'balcony'); };
// リアルは壁に厚みがあるので、足元の切り口を敷居でかくす
const sillOf = (k, W, H, col) => { if (REAL) k.box(W - 0.06, 0.008, 0.118, 0, -H / 2 + 0.028, -0.06, col, 0.001); };
// レースの布。すけて、外の明るさで少し光る
const lacePaint = c => cached(matCache, 'lace' + c + REAL, () => {
  const map = canvasTexture(1024, 1536, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.36)'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, h); for (let i = 0; i < h; i += 6) x.fillRect(0, i, w, 2);
    const flower = (cx, cy, r, turn) => { x.fillStyle = 'rgba(255,255,255,.8)'; for (let p = 0; p < 5; p++) { const a = turn + p * 1.2566; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.46, r * 0.3, a, 0, 7); x.fill(); } x.beginPath(); x.arc(cx, cy, r * 0.2, 0, 7); x.fill(); };
    const leaf = (cx, cy, r, a) => { x.fillStyle = 'rgba(255,255,255,.62)'; x.beginPath(); x.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.6, r * 0.2, a, 0, 7); x.fill(); };
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const cx = (i + (j % 2) * 0.5 + 0.25) * w / 9, cy = h * (0.03 + j * 0.086); flower(cx, cy, 15, i + j); leaf(cx, cy, 24, 0.7 + j); }
    for (let i = 0; i < 12; i++) { const cx = (i + 0.5) * w / 12, cy = h * 0.875; flower(cx, cy, 36, i * 0.4); for (const a of [-2.3, -0.85, 0.6, 2.5]) leaf(cx, cy, 44, a); flower(cx + w / 24, cy - 62, 17, i); flower(cx + w / 24, cy + 52, 17, i + 1); }
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(0, h * 0.94, w, 7); x.fillRect(0, h * 0.955, w, 4); x.fillRect(0, h - 26, w, 26);
  });
  const m = new THREE.MeshStandardMaterial({ color: c, map, emissive: c, emissiveMap: map, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1 }); m.userData = { env: 1, day: 0.95 }; m.envMapIntensity = REAL ? envPower : 1; m.emissiveIntensity = REAL ? 0.95 * envPower : 0.1; realMats.push(m); return m;
});
// ひだのあるカーテン。a から b まで(b が窓のまん中側)。寄せるほど、ひだが深くなる
function drape(k, key, a, b, top, h, z, mat, full = 1.25) {
  const seed = a < 0 ? 0 : 7; if (a > b) [a, b] = [b, a]; // いつも左から右へ作る(裏向きになると、影の出かたが変わる)
  const w = b - a, n = 9, deep = (REAL ? 1 : 0.8) * Math.min(0.052, 0.03 + 0.03 * Math.max(0, 1 - w / 0.86));
  return k.add(cached(geoCache, ['drape', key, a.toFixed(3), b.toFixed(3), top, h, z].join(), () => {
    const g = smooth(sheet(['drape', key, a.toFixed(3), b.toFixed(3), top, h, z].join(), (u, v) => {
      const low = 1 - v, p = u * n * 6.28319 + Math.sin(u * 7 + seed) * 0.5 + Math.sin(low * 3 + u * 9 + seed) * 0.28 * low, pinch = 0.45 + 0.55 * ramp(0, 0.12, low);
      return [a + (b - a) * u + Math.cos(p) * w / n * 0.16 * pinch, top - low * h, z + (Math.sin(p) + Math.sin(p * 2 + seed) * 0.16) * deep * pinch + Math.sin(u * 5 + seed) * 0.006 * low]; }, n * 14, 26, 1, 1).clone()), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const v = uv.getX(i), u = uv.getY(i); uv.setXY(i, u * full, v * h); } const p = g.attributes.position, tone = new Float32Array(p.count * 3), low = key === 'soft' ? 0.8 : 0.55; for (let i = 0; i < p.count; i++) tone.fill(low + (1 - low) * ramp(-0.95, 0.7, (p.getZ(i) - z) / deep), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(tone, 3)); return g; }), mat, 0, 0, 0);
}
// カーテンの布。ひだの谷を暗くする。左右で別の素材にして、1つにまとめられて谷の色が消えるのを防ぐ
const drapeCloth = (col, side) => cached(matCache, 'drape' + side + bothSides(col).uuid, () => { const q = bothSides(col), m = q.clone(); m.vertexColors = true; m.onBeforeCompile = q.onBeforeCompile; m.customProgramCacheKey = q.customProgramCacheKey; if (REAL) { m.userData = { ...q.userData }; realMats.push(m); } return m; });
const RINGS = 9;
function sashWindow(k, W, H, lace) {
  const f = k.c2, o = k.open || 0, z0 = REAL ? -0.075 : 0.004, t = 0.045, dark = shade(f, -0.12), fd = REAL ? 0.085 : 0.05; paneOf(k, W, H); sillOf(k, W, H, f);
  // 外わくと、レールのある下わく
  for (const s of [-1, 1]) k.box(t, H - 0.02, fd, s * (W / 2 - t / 2 - 0.012), -H / 2, z0 + fd / 2, f, 0.004); k.box(W - 0.024, t, fd, 0, H / 2 - t - 0.02, z0 + fd / 2, f, 0.004); k.box(W - 0.024, 0.037, fd + 0.01, 0, -H / 2, z0 + fd / 2 + 0.005, f, 0.003); for (const z of REAL ? [0.024, 0.052] : []) k.box(W - 0.12, 0.006, 0.006, 0, -H / 2 + 0.037, z0 + z, dark, 0.001);
  // 引き違いの2枚
  const iw = W - 0.024 - t * 2, pw = iw / 2 + 0.024, y0 = -H / 2 + 0.032, ph = H - 0.032 - t - 0.01;
  for (const s of [-1, 1]) { const x = s * (iw / 2 - pw / 2), z = z0 + (s > 0 ? 0.052 : 0.024) * (REAL ? 1 : 0.6); for (const q of [-1, 1]) k.box(0.042, ph, 0.026, x + q * (pw / 2 - 0.021), y0, z, f, 0.003); k.box(pw - 0.08, 0.075, 0.026, x, y0, z, f, 0.003); k.box(pw - 0.08, 0.042, 0.026, x, y0 + ph - 0.042, z, f, 0.003); k.box(0.012, 0.16, 0.006, s * (iw / 2 - 0.021), -0.13, z + 0.015, dark, 0.002); }
  const lz = REAL ? z0 + 0.074 : 0.052, l = k.box(0.02, 0.05, 0.016, 0, -0.025, lz, dark, 0.004); l.rotation.z = 0.2; k.rod([0.004, 0.012, lz + 0.009], [0.034, 0.03, lz + 0.009], 0.005, dark);
  // カーテン
  const ry = H / 2 - 0.028, rz = REAL ? 0.088 : 0.118, in0 = W / 2 - 0.015, rail = lace ? M('metal', '#c9ccd0') : BRASS, end = o * (in0 - (lace ? 0.17 : 0.2)) - (1 - o) * 0.02; k.rod([-W / 2 + 0.012, ry, rz], [W / 2 - 0.012, ry, rz], 0.0095, rail); for (const s of [-1, 1]) { k.ball(0.017, s * (W / 2 - 0.017), ry, rz, rail); k.rod([s * (W / 2 - 0.05), ry, rz], [s * (W / 2 - 0.05), ry, 0], 0.006, rail); }
  const ring = cached(geoCache, 'curtainring', () => new THREE.TorusGeometry(0.0155, 0.0022, 6, 20).rotateY(Math.PI / 2)), drop = H - 0.028 - 0.028 - 0.02;
  for (const s of [-1, 1]) {
    const m = drape(k, lace ? 'lace' : 'cloth', s * in0, s * end, ry - 0.022, drop, rz, lace ? lacePaint(hexOf(k.c)) : drapeCloth(k.c, s)); if (lace) { m.castShadow = false; m.renderOrder = 2; const key = 'laceuv' + m.geometry.uuid; m.geometry = cached(geoCache, key, () => { const g = m.geometry.clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.25, uv.getY(i) / drop); return g; }); }
    for (let i = 0; i < RINGS; i++) k.add(ring, paint(rail), s * (in0 + (end - in0) * (i + 0.5) / RINGS), ry - 0.008, rz);
  }
}
// 「窓」「大きな窓」のカーテン。窓より少し外まであり、開けると両わきに寄る
function drawCurtains(k, w, h) {
  const o = k.open ?? 1, ry = h / 2 + 0.08, rz = 0.13, in0 = w / 2 + 0.0975, end = o * (w / 2 - 0.16) - (1 - o) * 0.02, drop = h + 0.17, half = w / 2 + 0.13;
  k.rod([-half, ry, rz], [half, ry, rz], 0.012, OAK); for (const s of [-1, 1]) { k.ball(0.021, s * half, ry, rz, OAK); k.rod([s * (half - 0.018), ry, rz], [s * (half - 0.018), ry, 0], 0.007, OAK); k.cyl(0.02, 0.02, 0.008, s * (half - 0.018), ry, 0.004, OAK).rotation.x = Math.PI / 2; }
  const ring = cached(geoCache, 'curtainring2', () => new THREE.TorusGeometry(0.0185, 0.0026, 6, 20).rotateY(Math.PI / 2));
  for (const s of [-1, 1]) { drape(k, REAL ? 'cloth' : 'soft', s * in0, s * end, ry - 0.026, drop, rz, drapeCloth(k.c, s)); for (let i = 0; i < RINGS; i++) k.add(ring, paint(OAK), s * (in0 + (end - in0) * (i + 0.5) / RINGS), ry - 0.009, rz); }
}
function frenchWindow(k, W, H) {
  const z0 = REAL ? -0.05 : 0.012, t = 0.06, c = k.c; paneOf(k, W, H); sillOf(k, W, H, c);
  for (const s of [-1, 1]) k.box(t, H, 0.09, s * (W / 2 - t / 2), -H / 2, z0 + 0.035, c, 0.005); k.box(W, t, 0.09, 0, H / 2 - t, z0 + 0.035, c, 0.005); k.box(W, 0.037, 0.1, 0, -H / 2, z0 + 0.04, c, 0.004); k.box(W, 0.02, 0.03, 0, H / 2 - 0.02, z0 + 0.09, c, 0.006);
  const pw = (W - t * 2) / 2 + 0.004, y0 = -H / 2 + 0.032, ph = H - 0.032 - t + 0.008, low = 0.42;
  for (const s of [-1, 1]) {
    const x = s * (pw / 2 + 0.002), z = z0 + 0.02, sw = 0.07; for (const q of [-1, 1]) k.box(sw, ph, 0.036, x + q * (pw / 2 - sw / 2), y0, z, c, 0.005); k.box(pw - sw * 2 + 0.004, 0.085, 0.036, x, y0 + ph - 0.085, z, c, 0.005); k.box(pw - sw * 2 + 0.004, 0.1, 0.036, x, y0, z, c, 0.005); k.box(pw - sw * 2 + 0.004, 0.07, 0.036, x, y0 + low, z, c, 0.005);
    k.box(pw - sw * 2 + 0.004, low - 0.09, 0.016, x, y0 + 0.095, z, shade(c, -0.03), 0.002); k.box(pw - sw * 2 - 0.05, low - 0.15, 0.016, x, y0 + 0.125, z + 0.009, c, 0.007);
    const gy = y0 + low + 0.07, gh = ph - low - 0.155; k.box(0.018, gh, 0.026, x, gy, z, c, 0.003); for (let i = 1; i < 4; i++) k.box(pw - sw * 2 + 0.004, 0.018, 0.026, x, gy + gh * i / 4 - 0.009, z, c, 0.003);
    for (const y of [-0.78, 0, 0.84]) k.cyl(0.0085, 0.0085, 0.085, s * (W / 2 - t - 0.001), y, z + 0.022, BRASS);
    k.box(0.026, 0.17, 0.004, s * 0.037, -0.13, z + 0.02, BRASS, 0.002); lever(k, s * 0.037, -0.03, z + 0.022, BRASS, s);
  }
  k.box(0.02, ph, 0.01, 0, y0, z0 + 0.043, c, 0.004); k.rod([0, y0 + ph - 0.32, z0 + 0.054], [0, y0 + ph - 0.03, z0 + 0.054], 0.005, BRASS);
}
// 腰板のある障子。2枚なら右の1枚が左へ、4枚ならまん中の2枚が左右へすべる
function tallShoji(k, W, H, n) {
  const z0 = REAL ? 0 : 0.05, o = k.open || 0; sillOf(k, W, H, k.c); if (o) { if (REAL) k.add(plainPlane(W - 0.06, H - 0.06), GLASS, 0, 0, -0.05).castShadow = false; else { k.add(skyPane(W, H), SKY, 0, 0, 0.003); deckOf(k, W, H, 'engawa', 0.0265); } }
  for (const s of [-1, 1]) k.box(0.05, H, 0.1, s * (W / 2 - 0.025), -H / 2, -0.01 + z0, k.c, 0.004); k.box(W, 0.055, 0.105, 0, H / 2 - 0.055, -0.01 + z0, k.c, 0.004); k.box(W, 0.037, 0.105, 0, -H / 2, -0.01 + z0, k.c, 0.003);
  const iw = W - 0.1, pw = iw / n + 0.028, y0 = -H / 2 + 0.031, ph = H - 0.031 - 0.045, low = 0.36, step = iw / n;
  for (let i = 0; i < n; i++) {
    const move = n === 2 ? i === 1 : i === 1 || i === 2, dir = n === 2 || i === 1 ? -1 : 1, edge = clampTo(-iw / 2 + step * (i + 0.5), iw / 2 - pw / 2), x = edge + (move ? dir * o * (step - 0.03) : 0), z = z0 + (move ? 0.02 : -0.012), st = 0.034;
    k.add(plainPlane(pw - 0.02, ph - low), washiPaint(), x, y0 + low + (ph - low) / 2, z - 0.007).castShadow = false;
    for (const q of [-1, 1]) k.box(st, ph, 0.024, x + q * (pw / 2 - st / 2), y0, z, k.c, 0.003); k.box(pw - st * 2, 0.045, 0.024, x, y0 + ph - 0.045, z, k.c, 0.003); k.box(pw - st * 2, 0.055, 0.024, x, y0, z, k.c, 0.003); k.box(pw - st * 2, 0.035, 0.024, x, y0 + low - 0.035, z, k.c, 0.003);
    k.box(pw - st * 2 + 0.004, low - 0.08, 0.01, x, y0 + 0.05, z, shade(k.c, 0.05), 0.001); for (const y of [0.15, 0.225]) k.box(pw - st * 2, 0.009, 0.016, x, y0 + y, z, k.c, 0.001);
    const gw = pw - st * 2, gy = y0 + low, gh = ph - low - 0.045; for (let j = 1; j < 4; j++) k.box(0.009, gh, 0.013, x - gw / 2 + gw * j / 4, gy, z, k.c, 0.001); for (let j = 1; j < 8; j++) k.box(gw, 0.009, 0.013, x, gy + gh * j / 8 - 0.0045, z, k.c, 0.001);
    if (move) { const hx = x - dir * (pw / 2 - st / 2); k.box(0.016, 0.075, 0.003, hx, -0.1, z + 0.0115, shade(k.c, -0.2), 0.001); }
  }
}

const TALL = { group: 'wall', wall: true, onFloor: true, hole: 0.03, deck: 'balcony' };
joinCatalog({
  dsash: { ...TALL, name: '掃き出し窓', slide: 0.85, w: 1.75, h: 2.1, d: 0.17, y: 1.05, m: 'fabric', rc: '#d6cbb6', two: ['カーテン', 'サッシ', M('matte', '#2a2a2c'), ['#3f3a45', '#f7f3ec', '#8a5638']], build: k => sashWindow(k, 1.75, 2.1) },
  dlace: { ...TALL, name: 'レースの長い窓', slide: 0.35, sheer: true, w: 1.75, h: 2.1, d: 0.17, y: 1.05, m: 'matte', rc: '#ffffff', two: ['レース', 'サッシ', M('matte', '#e9e7e1'), ['#f7f3ec', '#3f3a45', '#8a5638']], build: k => sashWindow(k, 1.75, 2.1, true) },
}, 'modern');
joinCatalog({ dfrench: { ...TALL, name: 'フランス窓', w: 1.25, h: 2.1, d: 0.12, y: 1.05, m: 'shabby', rc: '#e6e0d2', build: k => frenchWindow(k, 1.25, 2.1) } }, 'country');
joinCatalog({
  dshoji: { ...TALL, name: '掃き出しの障子', slide: 0.4, deck: 'engawa', w: 1.75, h: 1.95, d: 0.08, y: 0.975, m: 'wood', rc: '#a87848', build: k => tallShoji(k, 1.75, 1.95, 2) },
  dshoji4: { ...TALL, name: '4枚の障子', slide: 0.6, deck: 'engawa', w: 2.75, h: 1.95, d: 0.08, y: 0.975, m: 'wood', rc: '#a87848', build: k => tallShoji(k, 2.75, 1.95, 4) },
}, 'japan');
