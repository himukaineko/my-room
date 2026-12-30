// リアルモードの素材。画像ファイルは使わず、木目や革などをその場で計算して作る。
// 素材の指定は { c:色, m:種類 }。模様は「色に掛ける濃淡」なので、どの素材もどの色にもできる。
const NOISE = (() => { const a = new Float32Array(65536); let s = 1234567; for (let i = 0; i < a.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; a[i] = s / 4294967296; } return a; })();
const cellAt = (x, y, seed) => NOISE[(x * 73 + y * 6151 + seed * 991) & 65535];
const frac01 = v => v - Math.floor(v);
const mod = (a, n) => ((a % n) + n) % n;
const ramp = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// px, py で一周してつながるノイズ
function vnoise(x, y, px, py, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  let x0 = ix % px, y0 = iy % py; if (x0 < 0) x0 += px; if (y0 < 0) y0 += py;
  const x1 = x0 + 1 === px ? 0 : x0 + 1, r0 = y0 * 6151 + seed * 991, r1 = (y0 + 1 === py ? 0 : y0 + 1) * 6151 + seed * 991;
  const a = NOISE[(x0 * 73 + r0) & 65535], b = NOISE[(x1 * 73 + r0) & 65535], c = NOISE[(x0 * 73 + r1) & 65535], d = NOISE[(x1 * 73 + r1) & 65535];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, px, py, oct, seed) {
  let s = 0, a = 0.5, t = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x, y, px, py, seed + i); t += a; a *= 0.5; x *= 2; y *= 2; px *= 2; py *= 2; } return s / t;
}
// 近い点までの距離 [1番目, 2番目](革のしぼ、もこもこ)
function cells(x, y, p, seed) {
  const ix = Math.floor(x), iy = Math.floor(y); let a = 9, b = 9;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const cx = mod(ix + i, p), cy = mod(iy + j, p), d = Math.hypot(ix + i + cellAt(cx, cy, seed) - x, iy + j + cellAt(cx, cy, seed + 7) - y);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return [a, b];
}
// 木目。u が木の長い方向、v が幅方向(どちらも 0〜1)
function grain(u, v, seed = 0, rings = 8) {
  const t = v * rings + (fbm(u * 2, v * 3, 2, 3, 3, 20 + seed) - 0.5) * 3.4, saw = t - Math.floor(t);
  const ring = Math.pow(saw, 1.8) * (1 - ramp(0.9, 1, saw)), fib = vnoise(u * 5, v * 190, 5, 190, 30 + seed), pore = ramp(0.7, 0.95, vnoise(u * 22, v * 260, 22, 260, 31 + seed));
  return { c: 1 - 0.2 * ring - 0.15 * fib - 0.17 * pore - 0.16 * (fbm(u * 2, v * 2, 2, 2, 2, 40 + seed) - 0.3), h: 0.5 - 0.35 * pore - 0.15 * fib };
}
const warm = c => [Math.pow(c, 0.92), Math.pow(c, 1.03), Math.pow(c, 1.12)];

// 各素材: size = 模様1枚ぶんの大きさ(m)、px = 解像度、n = 凹凸の強さ、at(u,v) → c:濃淡 h:高さ r:ざらつき
const PATTERN = {
  wood: { size: [1.5, 0.7], px: [512, 1024], n: 1.1, at: (u, v) => { const g = grain(u, v); return { c: warm(g.c), h: g.h, r: 1 - 0.25 * g.h }; } },
  leather: { size: [0.3, 0.3], px: [512, 512], n: 2.2, at: (u, v) => { const [a, b] = cells(u * 44, v * 44, 44, 3), e = ramp(0, 0.28, b - a), f = fbm(u * 4, v * 4, 4, 4, 3, 60); return { c: 0.8 + 0.1 * e + 0.16 * (f - 0.3), h: e * 0.6 + f * 0.5, r: 1.15 - 0.3 * e }; } },
  fabric: { size: [0.32, 0.32], px: [512, 512], n: 3, at: (u, v) => { const k = 56, x = u * k, y = v * k, over = (Math.floor(x) + Math.floor(y)) % 2, s = Math.sin(Math.PI * mod(over ? x : y, 1)), t = Math.sin(Math.PI * mod(over ? y : x, 1)); const f = vnoise(over ? u * 8 : u * k, over ? v * k : v * 8, over ? 8 : k, over ? k : 8, 70); return { c: 0.62 + 0.16 * s + 0.3 * f, h: s * (0.6 + 0.4 * t), r: 1 }; } },
  boucle: { size: [0.42, 0.42], px: [512, 512], n: 3.2, at: (u, v) => { const x = u * 24 + (fbm(u * 24, v * 24, 24, 24, 2, 80) - 0.5) * 1.2, y = v * 24 + (fbm(u * 24, v * 24, 24, 24, 2, 84) - 0.5) * 1.2, [a] = cells(x, y, 24, 9), f = vnoise(u * 150, v * 150, 150, 150, 88), l = 1 - Math.min(1, a * 1.15); return { c: 0.78 + 0.2 * l + 0.08 * (f - 0.5), h: Math.sqrt(l) + f * 0.12, r: 1 }; } },
  knit: { size: [0.144, 0.144], px: [512, 512], n: 3.4, at: (u, v) => { const fx = mod(u * 20, 1), x = Math.abs(fx - 0.5) * 2, y = mod(v * 26 + x * 0.62, 1), l = Math.pow(Math.sin(Math.PI * y), 0.6) * Math.pow(Math.sin(Math.PI * Math.min(1, x * 0.86 + 0.07)), 0.5), f = vnoise(u * 180, v * 60, 180, 60, 94); return { c: 0.5 + 0.44 * l + 0.14 * (f - 0.4), h: l + f * 0.1, r: 1 }; } },
  velvet: { size: [0.9, 0.9], px: [256, 256], n: 0.8, at: (u, v) => { const f = fbm(u * 4, v * 4, 4, 4, 5, 90); return { c: 0.68 + 0.5 * (f - 0.2), h: f, r: 1 }; } },
  concrete: { size: [2.6, 2.6], px: [1024, 1024], n: 1.3, at: (u, v) => {
    const big = fbm(u * 3, v * 3, 3, 3, 6, 100), mid = fbm(u * 14 + big * 2, v * 9, 14, 9, 4, 110), sand = vnoise(u * 420, v * 420, 420, 420, 116), pit = ramp(0.955, 0.985, vnoise(u * 90, v * 90, 90, 90, 118)), sweep = fbm(u * 5 + big * 3, v * 30, 5, 30, 3, 122);
    return { c: 0.86 + 0.3 * (big - 0.5) + 0.12 * (mid - 0.5) + 0.05 * (sand - 0.5) + 0.06 * (sweep - 0.5) - 0.28 * pit, h: 0.6 * mid + 0.1 * sand - 0.9 * pit + 0.3 * sweep, r: 0.85 + 0.3 * mid }; } },
  plaster: { size: [2.2, 2.2], px: [1024, 1024], n: 1.1, at: (u, v) => { const w = fbm(u * 5, v * 5, 5, 5, 3, 130), t = fbm(u * 9 + w * 4, v * 16 + w * 5, 9, 16, 4, 134), s = vnoise(u * 300, v * 300, 300, 300, 138); return { c: 0.95 + 0.1 * (t - 0.5) + 0.05 * (w - 0.5), h: t * 1.2 + s * 0.06, r: 1 }; } },
  marble: { size: [1.3, 1.3], px: [1024, 1024], n: 0, at: (u, v) => {
    const wx = fbm(u * 3, v * 3, 3, 3, 4, 140) * 2.4, wy = fbm(u * 3, v * 3, 3, 3, 4, 146) * 2.4, vein = (f, s, p) => Math.pow(1 - Math.min(1, Math.abs(fbm(u * f + wx, v * f + wy, f, f, 4, s) - 0.5) * 2.6), p);
    return { c: 0.97 - 0.42 * vein(2, 152, 16) * (0.4 + wx * 0.4) - 0.2 * vein(4, 160, 12) - 0.12 * (fbm(u * 3, v * 3, 3, 3, 3, 170) - 0.3), h: 0, r: 1 }; } },
  metal: { size: [0.4, 0.4], px: [256, 512], n: 0.25, at: (u, v) => { const f = vnoise(u * 3, v * 256, 3, 256, 180); return { c: 0.94 + 0.06 * f, h: f, r: 0.8 + 0.4 * f }; } },
  matte: { size: [0.8, 0.8], px: [256, 256], n: 0.05, at: (u, v) => { const f = fbm(u * 40, v * 40, 40, 40, 2, 190); return { c: 0.97 + 0.03 * f, h: f, r: 0.95 + 0.1 * f }; } },
  rattan: { size: [0.2, 0.2], px: [512, 512], n: 4, at: (u, v) => { const k = 10, x = u * k, y = v * k * 2, over = (Math.floor(x) + Math.floor(y)) % 2, s = Math.sin(Math.PI * mod(y, 1)), b = Math.sin(Math.PI * mod(x, 1)), f = vnoise(u * 12, v * 200, 12, 200, 280), h = over ? s * (0.55 + 0.45 * b) : Math.max(s * 0.45 * (1 - b * 0.7), Math.pow(b, 3) * 0.55); return { c: warm(0.42 + 0.5 * h + 0.14 * f), h, r: 1 }; } },
  // two: 2色の柄。c = [選んだ色の割合, 明るさ, 下地の色の割合]。残りは生成り
  shabby: { two: '#8d6a48', size: [1.3, 0.7], px: [512, 1024], n: 1.4, at: (u, v) => { const g = grain(u, v, 3), w = fbm(u * 5, v * 26, 5, 26, 4, 300) * 0.75 + g.c * -0.25 + 0.3, worn = ramp(0.6, 0.68, w); return { c: [1, 0.86 + 0.16 * g.c - 0.05 * worn, worn * 0.85], h: g.h * 0.5 - worn * 0.5, r: 1 }; } },
  gingham: { two: '#ffffff', size: [0.13, 0.13], px: [256, 256], n: 1, at: (u, v) => { const t = 0.86 + 0.14 * vnoise(u * 64, v * 64, 64, 64, 310); return { c: [((u < 0.5) + (v < 0.5)) / 2, t, 0], h: t, r: 1 }; } },
  stripe: { two: '#ffffff', size: [0.14, 0.14], px: [256, 256], n: 1, at: (u, v) => { const t = 0.86 + 0.14 * vnoise(u * 64, v * 64, 64, 64, 312); return { c: [v < 0.5 ? 1 : 0, t, 0], h: t, r: 1 }; } },
  floral: { two: '#66754c', size: [0.52, 0.52], px: [512, 512], n: 0.6, at: (u, v) => {
    let a = 0, g = 0.92 + 0.08 * vnoise(u * 160, v * 160, 160, 160, 314), leaf = 0;
    for (let i = 0; i < 22; i++) {
      const wrap = d => d - Math.round(d), dx = wrap(u - frac01(i * 0.7548 + 0.1)), dy = wrap(v - frac01(i * 0.5698 + 0.2)), d = Math.hypot(dx, dy), th = Math.atan2(dy, dx) + i, R = i % 3 ? 0.036 : 0.066;
      if (d < R * 1.75 && !a) { const l = Math.abs(Math.sin(th * 1.5 + 0.7)); if (d > R * 0.5 && d < R * 1.7 * l && l > 0.9) leaf = 1; }
      if (d < R * (0.62 + 0.38 * Math.abs(Math.cos(th * 2.5)))) { a = 0.55 + 0.45 * d / R; leaf = 0; g = d < R * 0.22 ? 0.55 : 1 - 0.2 * Math.abs(Math.sin(th * 2.5)) * (d / R); }
    }
    return { c: [a, g, leaf], h: 0, r: 1 }; } },
  wagara: { two: '#ffffff', size: [0.6, 0.6], px: [512, 512], n: 0.5, at: (u, v) => {
    const x = u * 5, y = v * 5; let d = 0.5;
    out: for (let j = Math.ceil((y - 0.5) * 4); j < y * 4 + 3; j++) for (let i = -1; i < 2; i++) { const o = mod(j, 2) * 0.5, cx = Math.floor(x - o) + i + o; const e = Math.hypot(x - cx, y - j * 0.25); if (e < 0.5) { d = e; break out; } }
    const t = vnoise(u * 150, v * 150, 150, 150, 318); return { c: [mod(d * 6 + 0.78, 1) < 0.17 ? 0.25 : 1, 0.88 + 0.12 * t, 0], h: t, r: 1 }; } },
  // ここから下は壁と床だけで使う
  brick: { size: [1.76, 1.2], px: [1024, 1024], n: 3, at: (u, v) => {
    const row = Math.floor(v * 16), x = u * 8 + (row % 2) * 0.5, col = Math.floor(x), fx = mod(x, 1), fy = mod(v * 16, 1), wob = (vnoise(u * 120, v * 80, 120, 80, 200) - 0.5) * 0.03;
    const edge = Math.min(Math.min(fx, 1 - fx) * 0.22, Math.min(fy, 1 - fy) * 0.075) + wob * 0.05, b = ramp(0.0045, 0.0085, edge), f = fbm(u * 80, v * 60, 80, 60, 3, 204), id = frac01(Math.sin(mod(col, 8) * 12.99 + row * 78.23) * 43758.5);
    return { c: b * (0.66 + 0.17 * id + 0.25 * (f - 0.5)) + (1 - b) * 0.97, h: b * (0.8 + 0.12 * id) + f * 0.25, r: 1 }; } },
  board: { size: [1.2, 2.4], px: [1024, 1024], n: 2, at: (u, v) => { const i = Math.floor(u * 10), f = mod(u * 10, 1), gap = 1 - ramp(0, 0.035, Math.min(f, 1 - f)), g = grain(mod(v + cellAt(i, 3, 220), 1), mod(u * 1.0 + i * 0.37, 1), i % 5, 7); return { c: warm((g.c * (0.86 + 0.2 * cellAt(i, 9, 221))) * (1 - 0.75 * gap)), h: g.h * 0.3 - gap * 1.2, r: 1 }; } },
  siding: { two: '#8d6a48', size: [2.4, 1.2], px: [1024, 1024], n: 2, at: (u, v) => { const i = Math.floor(v * 8), f = mod(v * 8, 1), e = Math.min(f, 1 - f), gap = 1 - ramp(0, 0.045, e), g = grain(mod(u + cellAt(i, 5, 330), 1), mod(v * 1.7 + i * 0.31, 1), i % 5, 7), worn = ramp(0.74, 0.82, fbm(u * 6, v * 40, 6, 40, 4, 334) + 0.16 * (1 - ramp(0, 0.16, e))) * 0.6; return { c: [1, (0.86 + 0.13 * g.c + 0.04 * cellAt(i, 7, 336)) * (1 - 0.5 * gap), worn], h: g.h * 0.2 - gap * 1.3, r: 1 }; } },
  plank: { size: [2.4, 1.44], px: [1024, 1024], n: 1.6, at: (u, v) => {
    const i = Math.floor(v * 12), x = u * 2 + cellAt(i, 5, 230) , j = mod(Math.floor(x), 2), fx = mod(x, 1), fy = mod(v * 12, 1), gap = 1 - ramp(0, 0.0035, Math.min(Math.min(fx, 1 - fx) * 1.2, Math.min(fy, 1 - fy) * 0.12)), g = grain(mod(u + cellAt(i, j, 232), 1), mod(v + cellAt(i, j, 233), 1), (i + j) % 6, 13);
    return { c: warm(g.c * (0.84 + 0.22 * cellAt(i, j, 234)) * (1 - 0.6 * gap)), h: g.h * 0.25 - gap, r: 0.9 + 0.2 * (1 - g.c) }; } },
  herring: { size: [1.1, 1.1], px: [1024, 1024], n: 1.6, turn: Math.PI / 4, at: (u, v) => {
    const L = 5, x = u * 10, y = v * 10, i = Math.floor(x), j = Math.floor(y), k = mod(i - j, 2 * L), flat = k < L, along = flat ? k + x - i : 2 * L - 1 - k + y - j, side = flat ? y - j : x - i, id = flat ? cellAt(mod(i - k, 10), mod(j, 10), 240) : cellAt(mod(i, 10), mod(j - (2 * L - 1 - k), 10), 247);
    const gap = 1 - ramp(0, 0.03, Math.min(along, L - along, side, 1 - side)), g = grain(mod(along / 14 + id, 1), mod(side / 7 + id * 7, 1), Math.floor(id * 6), 9);
    return { c: warm(g.c * (0.84 + 0.22 * id) * (1 - 0.6 * gap)), h: g.h * 0.25 - gap, r: 1 }; } },
  slab: { size: [1.2, 1.2], px: [1024, 1024], n: 1.5, at: (u, v) => { const fx = mod(u * 2, 1), fy = mod(v * 2, 1), gap = 1 - ramp(0.002, 0.006, Math.min(fx, 1 - fx, fy, 1 - fy)), m = PATTERN.marble.at(mod(u + Math.floor(u * 2) * 0.31, 1), mod(v + Math.floor(v * 2) * 0.43, 1)); return { c: m.c * (1 - 0.35 * gap), h: -gap, r: 1 + 3 * gap }; } },
  tatami: { size: [1.8, 1.8], px: [1024, 1024], n: 2.2, at: (u, v) => {
    const a = Math.floor(u * 2), b = Math.floor(v * 2), flip = (a + b) % 2, fx = mod(u * 2, 1), fy = mod(v * 2, 1), s = flip ? fx : fy, l = flip ? fy : fx, e = 1 - ramp(0.001, 0.005, Math.min(fx, 1 - fx, fy, 1 - fy)), w = Math.sin(Math.PI * mod(s * 90, 1)), f = vnoise(l * 14, s * 90, 14, 90, 260);
    const c = (0.72 + 0.12 * w + 0.16 * f + (flip ? 0 : 0.05)) * (1 - 0.4 * e); return { c, h: w * 0.6 - e, r: 1 }; } },
  carpet: { size: [0.6, 0.6], px: [512, 512], n: 5, at: (u, v) => { const [a] = cells(u * 60, v * 60, 60, 270), f = fbm(u * 5, v * 5, 5, 5, 4, 274); return { c: 0.94 - 0.38 * a + 0.2 * (f - 0.5), h: 1 - a, r: 1 }; } },
};
// 模様は、まず粗く(縦横1/4)作ってすぐ使い、あとから手の空いた時間に細かい物へ差し替える
const patternCache = {}, refineQueue = [];
let refining = false, patternBusy = () => false, patternDone = () => {};
function* drawPattern(kind, q) {
  const P = PATTERN[kind], W = P.px[0] / q, H = P.px[1] / q | 0, col = new Uint8Array(W * H * 4), nrm = P.n ? new Uint8Array(W * H * 4) : null, rgh = new Uint8Array(W * H * 4), hgt = new Float32Array(W * H), n = P.n / q;
  const byte = v => Math.min(255, Math.max(0, Math.round(v * 255)));
  for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < W; x++, i++) {
      const s = P.at((x + 0.5) / W, (y + 0.5) / H), c = s.c, j = i * 4; if (typeof c === 'number') col[j] = col[j + 1] = col[j + 2] = byte(c); else { col[j] = byte(c[0]); col[j + 1] = byte(c[1]); col[j + 2] = byte(c[2]); }
      rgh[j] = rgh[j + 1] = rgh[j + 2] = byte(s.r * 0.75); col[j + 3] = rgh[j + 3] = 255; hgt[i] = s.h;
    }
    yield;
  }
  if (nrm) for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < W; x++, i++) {
      const dx = (hgt[y * W + (x + 1) % W] - hgt[y * W + (x + W - 1) % W]) * n, dy = (hgt[((y + 1) % H) * W + x] - hgt[((y + H - 1) % H) * W + x]) * n, l = 1 / Math.hypot(dx, dy, 1);
      nrm[i * 4] = byte(0.5 - dx * l * 0.5); nrm[i * 4 + 1] = byte(0.5 - dy * l * 0.5); nrm[i * 4 + 2] = byte(0.5 + l * 0.5); nrm[i * 4 + 3] = 255;
    }
    yield;
  }
  return { W, H, map: col, normalMap: nrm, roughnessMap: rgh };
}
function refine() {
  const job = refineQueue[0]; if (!job) { refining = false; return patternDone(); }
  if (!patternBusy()) {
    const end = performance.now() + 9; let r; do r = job.run.next(); while (!r.done && performance.now() < end);
    if (r.done) { refineQueue.shift(); for (const k of ['map', 'normalMap', 'roughnessMap']) { const t = job.T[k]; if (t) { t.dispose(); t.image = { data: r.value[k], width: r.value.W, height: r.value.H }; t.needsUpdate = true; } } }
  }
  setTimeout(refine, 1);
}
function pattern(kind) {
  if (patternCache[kind]) return patternCache[kind];
  const P = PATTERN[kind], run = drawPattern(kind, 4); let r; do r = run.next(); while (!r.done); r = r.value;
  const tex = (data, srgb) => {
    const t = new THREE.DataTexture(data, r.W, r.H, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / P.size[0], 1 / P.size[1]); t.rotation = P.turn || 0;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  const T = patternCache[kind] = { map: tex(r.map, !P.two), normalMap: P.n ? tex(r.normalMap) : null, roughnessMap: tex(r.roughnessMap) };
  refineQueue.push({ T, run: drawPattern(kind, 1) }); if (!refining) { refining = true; setTimeout(refine, 600); }
  return T;
}

// 選べる素材。r:ざらつき metal:金属 env:映りこみ、pal:その素材に合う色
const KINDS = {
  wood: { name: '木目', r: 0.72, pal: ['#8a6248', '#c99a68', '#5b3a28', '#e0c39c', '#2c2624', '#a8a097'] },
  leather: { name: '革', r: 0.6, pal: ['#1c1b1d', '#7a4527', '#b98a5c', '#e3dccf', '#4b5140', '#5d2027'] },
  fabric: { name: '布', r: 1, pal: ['#4a4a4e', '#cfc8bb', '#8d8f92', '#6f7a66', '#7f8fa0', '#b0694c'] },
  boucle: { name: 'もこもこ', r: 1, pal: ['#efe9dd', '#b9b0a3', '#55524f', '#c9a88b', '#97a08d', '#2b2a2c'] },
  knit: { name: 'ニット', r: 1, pal: ['#d9cbb2', '#7b8a76', '#a2543c', '#4a5568', '#efe8da', '#8a6a7a'] },
  velvet: { name: 'ベルベット', r: 0.9, sheen: 1, pal: ['#2f4a42', '#26324e', '#6d2633', '#a5673a', '#8b7f94', '#3a393c'] },
  concrete: { name: 'コンクリート', r: 1.1, pal: ['#a9a8a4', '#7c7b79', '#d2cfc8', '#4c4b4b', '#b7a595', '#94a09f'] },
  marble: { name: '大理石', r: 0.2, coat: 0.6, pal: ['#f1efeb', '#3a3a3d', '#c9b8a4', '#5e6f66', '#b6b3b0', '#7a5a50'] },
  metal: { name: '金属', r: 0.36, metal: 1, pal: ['#d6d7d9', '#26262a', '#c9a262', '#a8704c', '#8a8c90', '#efe2c4'] },
  matte: { name: 'つや消し', r: 0.75, pal: ['#eceae4', '#1f1f21', '#8f8d88', '#5c6656', '#b6694d', '#c8b89e'] },
  shabby: { name: 'ペンキの木', r: 0.85, pal: ['#e6e0d2', '#8fa6a6', '#a9b592', '#6f8797', '#c98f7a', '#d9c07f'] },
  rattan: { name: 'かご編み', r: 0.9, pal: ['#c9a06a', '#e3cda3', '#8a6038', '#f0e8d8', '#5a3f2a', '#a8a08e'] },
  gingham: { name: 'ギンガム', r: 1, pal: ['#b5443c', '#4f7090', '#6b8a5a', '#d09a3e', '#8d6f5a', '#3b3b3e'] },
  stripe: { name: 'ストライプ', r: 1, pal: ['#5b7893', '#b5574a', '#7f8f68', '#c59a4a', '#4a4a4e', '#b98a94'] },
  floral: { name: '花がら', r: 1, pal: ['#c26a68', '#6d86a6', '#d6a04c', '#9a6f97', '#b34b3f', '#7a5d4a'] },
  wagara: { name: '和柄', r: 1, pal: ['#2c3f63', '#7d2a32', '#51674f', '#5f4668', '#b8893c', '#2b2b2d'] },
  gloss: { name: 'つやつや', r: 0.12, coat: 1, tex: 'matte', pal: ['#f4f2ee', '#161618', '#a8372c', '#2f4c63', '#cfa23f', '#6b7c68'] },
};
const M = (m, c) => ({ m, c });
const STEEL = M('metal', '#d6d7d9'), IRON = M('matte', '#19191b'), BRASS = M('metal', '#c9a262'), WALNUT = M('wood', '#8a6248');

// かわいいモードの色名を、リアルモードの素材に読みかえる
const REAL_OF = { [OAK]: WALNUT, [WHITE]: M('matte', '#e9e6df'), [DARK]: IRON, [LEAF]: M('leaf', '#6d7a58'), [POT]: M('concrete', '#b77f65'), '#5a3b2e': M('wood', '#4a3024'), '#5a4034': M('carpet', '#3b2c24'), '#fffdf8': M('fabric', '#f2efe9'), '#8b99a0': STEEL, '#9fb0b8': STEEL };
const realOf = col => typeof col === 'object' ? col : REAL_OF[col] || (REAL_OF[col] = M('matte', '#' + (() => { const c = new THREE.Color(col), h = c.getHSL({}); return c.setHSL(h.h, h.s * 0.5, h.l * 0.85); })().getHexString()));

let envPower = 1;
const realMats = [];
// 2色の柄と、明かりが透ける布の描き方を材質に足す
function dress(mat, kind, lit, c2, bake) { // c2: 2色のタイルの2色目。使っていない emissive に入れて渡す(色を変えても、描き方を作り直さずにすむ)。emissive を使う天井は、bake で直に書く
  const two = PATTERN[kind]?.two; if (!two && !lit) return mat;
  const v = c => { const q = new THREE.Color(c); return `vec3(${[q.r, q.g, q.b].map(n => n.toFixed(4)).join()})`; };
  const code = (two ? `vec4 tone = texture2D(map, vMapUv); diffuseColor.rgb = mix(mix(${!c2 ? v('#efe9dc') : bake ? v(c2) : 'emissive'}, diffuseColor.rgb, tone.r) * tone.g, ${v(two)} * tone.g, tone.b);${c2 && !bake ? ' totalEmissiveRadiance = vec3(0.);' : ''}` : '#include <map_fragment>') + (lit ? '\ntotalEmissiveRadiance *= diffuseColor.rgb;' : '');
  if (c2 && !bake) mat.emissive.set(c2); mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', code); }; mat.customProgramCacheKey = () => code; return mat;
}
// e を付けると、内側から明かりが透けて見える。g はその明かりの色
function realPaint({ m, c, e, g }) {
  if (imgOf(m)) return imgPaint({ m, c, e, g });
  return cached(matCache, 'real' + m + c + (e || '') + (e && g || ''), () => {
    const K = KINDS[m] || { r: 1 }, leaf = m === 'leaf', T = leaf ? {} : pattern(K.tex || m), rich = K.sheen || K.coat;
    const o = { color: c, roughness: leaf ? 0.55 : Math.min(1, K.r / 0.75), metalness: K.metal || 0, map: T.map || null, normalMap: T.normalMap || null, roughnessMap: T.roughnessMap || null };
    if (leaf) o.side = THREE.DoubleSide;
    if (K.sheen) Object.assign(o, { sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.35) });
    if (K.coat) Object.assign(o, { clearcoat: K.coat, clearcoatRoughness: 0.08 });
    const mat = new THREE[rich ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](o);
    if (e) { mat.emissive.set(g || '#ffd9a0'); mat.emissiveIntensity = e; mat.side = THREE.DoubleSide; } dress(mat, m, e);
    mat.userData.env = K.metal ? 1.25 : 1; mat.envMapIntensity = mat.userData.env * envPower; realMats.push(mat); return mat;
  });
}
function setEnvPower(v) { envPower = v; for (const m of realMats) { m.envMapIntensity = m.userData.env * v; if (m.userData.day) m.emissiveIntensity = m.userData.day * v; } }
const GLASS = new THREE.MeshPhysicalMaterial({ color: '#dfe8e6', roughness: 0.03, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
GLASS.userData.env = 1.3; realMats.push(GLASS);

// 金属やガラスに映りこむ、撮影スタジオ風のまわりの景色
function studio(gl) {
  const s = new THREE.Scene(), panel = (v, w, h, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v * 0.98, v * 0.95), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=smoothstep(-.35,.8,p.y);gl_FragColor=vec4(mix(vec3(.17,.16,.155),vec3(.72,.73,.75),t),1.);}' })));
  panel(5, 9, 5, 4, 11, 3); panel(4, 3, 9, -12, 4, 4); panel(3, 3, 8, 9, 3, 10); panel(0.04, 6, 10, 2, 1, -13); panel(0.05, 3, 8, 13, 2, -3);
  const g = new THREE.PMREMGenerator(gl), t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}

// リアルモードの壁と床 [種類, 名前, 色]
const REAL_WALLS = [['concrete', 'コンクリート', '#bcbbb7'], ['plaster', 'しっくい', '#e8e4dc'], ['brick', 'レンガ', '#b8806a'], ['board', '板張り', '#9a6a45'], ['matte', 'ペイント', '#dcd8d0'], ['marble', '大理石', '#efedea'], ['siding', 'ペンキの板壁', '#e9e4d8'], ['floral', '花がら壁紙', '#b98a86'], ['stripe', 'しま壁紙', '#c9b48c'], ['wagara', '和柄壁紙', '#b9a883']];
const REAL_WALL_COLORS = ['#bcbbb7', '#e8e4dc', '#6d6c6b', '#b8806a', '#9a6a45', '#7d8878', '#71808f', '#c9b39c'];
const REAL_FLOORS = [['concrete', 'モルタル', '#b2b2b0'], ['plank', 'フローリング', '#b98a5e'], ['herring', 'ヘリンボーン', '#8a5d3e'], ['slab', '大理石タイル', '#efece6'], ['tatami', 'たたみ', '#c3bd86'], ['tatami1', '1畳のたたみ', '#c3bd86'], ['carpet', 'カーペット', '#b7afa4']];
const REAL_FLOOR_COLORS = ['#b2b2b0', '#d9d5cd', '#565554', '#b98a5e', '#8a5d3e', '#4c342a', '#dbbd95', '#efece6'];
function surface(m, c, side, y = 0, bake) {
  if (imgOf(m)) { // 手持ちの画像
    const map = imgMap(m, y); if (map) { const q = new THREE.MeshStandardMaterial({ map, roughness: 0.9 }); q.userData.env = 1; q.envMapIntensity = REAL ? envPower : 1; q.shadowSide = THREE.DoubleSide; return q; }
    if (!REAL) return new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 0.95 }); m = 'matte'; c = '#dcd8d0';
  }
  let c2; if (isTile(m)) [c, c2 = c] = c.split('/'); // 2色のタイルは「色/色」(yuka.js の duo)
  const T = pattern(m), K = { marble: 0.25, slab: 0.22, plank: 0.75, herring: 0.65, matte: 0.95, kakutile: 0.26, rokutile: 0.34, ichitile: 0.26 }[m] || 1.2;
  const mat = new THREE.MeshStandardMaterial({ color: c, map: T.map, normalMap: T.normalMap, roughnessMap: T.roughnessMap, roughness: K, side: side || THREE.FrontSide });
  dress(mat, m, 0, c2, bake); mat.userData.env = 1; mat.envMapIntensity = envPower; mat.shadowSide = THREE.DoubleSide; return mat;
}
