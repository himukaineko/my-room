// 布。格子の点を重力で落として、下の家具の形に沿わせる。ブランケットと服で使う
// 布の型 C = { nx, ny, on(i, j) マスがあるか, rest(i, j) 平らに広げたときの [x, z], cls(i, j) どの素材のマスか }
function weave(C) { // 点の番号と、点どうしをつなぐ長さを決める
  const N = C.nx + 1, id = new Int32Array(N * (C.ny + 1)).fill(-1), at = []; const cell = (i, j) => i >= 0 && j >= 0 && i < C.nx && j < C.ny && C.on(i, j);
  for (let j = 0; j <= C.ny; j++) for (let i = 0; i <= C.nx; i++) if (cell(i, j) || cell(i - 1, j) || cell(i, j - 1) || cell(i - 1, j - 1)) { id[i + j * N] = at.length; at.push([i, j, ...C.rest(i, j)]); }
  const A = [], B = [], L = [], K = [], link = (a, i, j, k) => { if (i < 0 || j < 0 || i > C.nx || j > C.ny) return; const b = id[i + j * N]; if (b < 0) return; A.push(a); B.push(b); L.push(Math.hypot(at[a][2] - at[b][2], at[a][3] - at[b][3])); K.push(k); };
  at.forEach(([i, j], a) => {
    if (cell(i, j) || cell(i, j - 1)) link(a, i + 1, j, 1); if (cell(i, j) || cell(i - 1, j)) link(a, i, j + 1, 1); if (cell(i, j)) link(a, i + 1, j + 1, 0.35); if (cell(i - 1, j)) link(a, i - 1, j + 1, 0.35);
    if (cell(i, j) && cell(i + 1, j)) link(a, i + 2, j, C.stiff || 0.12); if (cell(i, j) && cell(i, j + 1)) link(a, i, j + 2, C.stiff || 0.12); });
  return Object.assign(C, { N, id, at, A: Int32Array.from(A), B: Int32Array.from(B), L: Float32Array.from(L), K: Float32Array.from(K), cell });
}
// under = { at(x, z) 高さ, push(x, y, z) 横へ押し出した [x, z] }。なければ床だけ
function settle(C, P, { under, lim, r = 0.006, steps = 90, iters = 5, pen = null, self = 0, pin = null }) {
  const n = C.at.length, Q = P.slice(), { A, B, L, K } = C, m = A.length, head = new Int32Array(8192), next = new Int32Array(n), held = new Uint8Array(n * 3); if (pin) for (const i of pin.at) held[i] = 1;
  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < n * 3; i++) { let v = (P[i] - Q[i]) * 0.965; if (i % 3 === 1) v -= 0.0026; v = v > 0.028 ? 0.028 : v < -0.028 ? -0.028 : v; Q[i] = P[i]; P[i] += v; }
    if (self && s % 2 === 0) { // 重なった布が、すりぬけないようにする
      const c = self, hash = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 8191; head.fill(-1);
      for (let i = 0; i < n; i++) { const X = Math.floor(P[i * 3] / c), Y = Math.floor(P[i * 3 + 1] / c), Z = Math.floor(P[i * 3 + 2] / c);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (let q = head[hash(X + a, Y + b, Z + d)]; q >= 0; q = next[q]) {
          if (Math.abs(C.at[i][0] - C.at[q][0]) + Math.abs(C.at[i][1] - C.at[q][1]) < 3) continue; const x = P[i * 3] - P[q * 3], y = P[i * 3 + 1] - P[q * 3 + 1], z = P[i * 3 + 2] - P[q * 3 + 2], l = Math.hypot(x, y, z); if (l >= c || l < 1e-6) continue; const f = (c - l) / l * 0.4; P[i * 3] += x * f; P[i * 3 + 1] += y * f; P[i * 3 + 2] += z * f; P[q * 3] -= x * f; P[q * 3 + 1] -= y * f; P[q * 3 + 2] -= z * f; }
        const h = hash(X, Y, Z); next[i] = head[h]; head[h] = i; }
    }
    for (let t = 0; t < iters; t++) {
      for (let c = 0; c < m; c++) { const a = A[c] * 3, b = B[c] * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (l - L[c]) / l * 0.5 * K[c]; if (K[c] < 0.3 && l > L[c]) continue; P[a] += x * f; P[a + 1] += y * f; P[a + 2] += z * f; P[b] -= x * f; P[b + 1] -= y * f; P[b + 2] -= z * f; }
      if (pin) for (const i of pin.at) { P[i] += (pin.P[i] - P[i]) * 0.7; P[i + 2] += (pin.P[i + 2] - P[i + 2]) * 0.7; } // 背もたれのてっぺんでは、すべらない
      if (t < iters - 1 && t % 2) continue;
      for (let i = 0; i < n * 3; i += 3) {
        if (pen && s < steps * 0.7) { const e = Math.hypot(P[i] / pen[0], P[i + 2] / pen[1]); if (e > 1) { P[i] /= e; P[i + 2] /= e; } }
        if (lim) { P[i] = Math.min(lim[1], Math.max(lim[0], P[i])); P[i + 2] = Math.min(lim[3], Math.max(lim[2], P[i + 2])); }
        const h = (under ? under.at(P[i], P[i + 2]) : 0) + r; if (P[i + 1] >= h) continue;
        const side = !held[i] && under && h - P[i + 1] > 0.035 && under.push(P[i], P[i + 1] - r, P[i + 2]); if (side) { P[i] = side[0]; P[i + 2] = side[1]; Q[i] += (P[i] - Q[i]) * 0.5; Q[i + 2] += (P[i + 2] - Q[i + 2]) * 0.5; } else { P[i + 1] = h; Q[i + 1] = h; Q[i] += (P[i] - Q[i]) * 0.6; Q[i + 2] += (P[i + 2] - Q[i + 2]) * 0.6; }
      }
    }
  }
  return P;
}
// 細かいよれを、ならす
function iron(C, P, times, low = 0) {
  const n = C.at.length, S = new Float32Array(n * 3), W = new Float32Array(n);
  for (let t = 0; t < times; t++) { S.fill(0); W.fill(0); C.A.forEach((a, c) => { if (C.K[c] < 1) return; const b = C.B[c]; for (let k = 0; k < 3; k++) { S[a * 3 + k] += P[b * 3 + k]; S[b * 3 + k] += P[a * 3 + k]; } W[a]++; W[b]++; }); for (let i = 0; i < n; i++) if (W[i] > 3) for (let k = 0; k < 3; k++) P[i * 3 + k] += (S[i * 3 + k] / W[i] - P[i * 3 + k]) * 0.55; if (low) for (let i = 1; i < n * 3; i += 3) P[i] = Math.max(low, P[i]); }
  return P;
}
// 家具の形に沿って、布を置きはじめる形。中心から前後・左右へ、面をなぞって進む
function layOver(C, under, lim, r, ox = 0, oz = 0) {
  const walk = (dx, dz, far) => { // 進んだ長さ → [横の位置, 高さ]
    const out = [], ds = 0.006; let p = 0, y = under.at(ox, oz) + r; const H = q => under.at(ox + q * dx, oz + q * dz) + r, end = dx ? (dx > 0 ? lim[1] - ox : ox - lim[0]) : dz > 0 ? lim[3] - oz : oz - lim[2];
    for (let s = 0; s <= far; s += ds) { out.push([p, y]); const h = H(p + ds); if (h > y + ds * 1.6) y += ds; else if (H(p) < y - ds * 1.6) y -= ds; else if (p + ds < end) { p += ds; if (h > y) y = h; else if (h > y - ds * 1.6) y = h; } }
    return s => out[Math.min(out.length - 1, Math.round(Math.abs(s) / ds))]; };
  let X = 0, Z = 0; for (const q of C.at) { X = Math.max(X, Math.abs(q[2])); Z = Math.max(Z, Math.abs(q[3])); } const w = [walk(1, 0, X), walk(-1, 0, X), walk(0, 1, Z), walk(0, -1, Z)], y0 = under.at(ox, oz) + r, P = new Float32Array(C.at.length * 3);
  C.at.forEach(([, , x, z], i) => { const [a, ya] = w[x >= 0 ? 0 : 1](x), [b, yb] = w[z >= 0 ? 2 : 3](z); const px = ox + (x >= 0 ? a : -a), pz = oz + (z >= 0 ? b : -b); P.set([px, Math.max(ya + yb - y0, under.at(px, pz) + r) + 0.004 * rnd(i), pz], i * 3); }); return P;
}
// 家具にかける。背もたれがあれば、そのてっぺんに布の back の位置を合わせて、両がわへ垂らす
function hang(C, u, r, back) {
  const D = back ? { at: C.at.map(([i, j, x, z]) => [i, j, x, z + back]) } : C, P = layOver(D, u, u.lim, r, 0, u.ridge), pin = u.ridge && { at: D.at.flatMap((q, i) => Math.abs(q[3]) < 0.035 ? [i * 3] : []), P: P.slice() };
  return settle(C, P, { under: u, lim: u.lim, r, steps: 75, pin });
}
// 格子を2倍に細かくして、なめらかにする
function finer(C, P) {
  const D = weave({ nx: C.nx * 2, ny: C.ny * 2, on: (i, j) => C.on(i >> 1, j >> 1), cls: C.cls && ((i, j) => C.cls(i >> 1, j >> 1)), puff: C.puff && ((i, j) => C.puff(i / 2, j / 2)), rest: (i, j) => { const a = C.rest(i >> 1, j >> 1), b = C.rest((i + 1) >> 1, (j + 1) >> 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } }), Q = new Float32Array(D.at.length * 3);
  const old = (i, j) => { if (i < 0 || j < 0 || i > C.nx || j > C.ny) return -1; return C.id[i + j * C.N]; }, now = (i, j) => i < 0 || j < 0 || i > D.nx || j > D.ny ? -1 : D.id[i + j * D.N];
  const mid = (t, ids) => { const [z, a, b, y] = ids; for (let k = 0; k < 3; k++) { const v = q => Q[q * 3 + k]; Q[t * 3 + k] = a < 0 || b < 0 ? v(a < 0 ? b : a) : z < 0 || y < 0 ? (v(a) + v(b)) / 2 : (9 * (v(a) + v(b)) - v(z) - v(y)) / 16; } };
  for (const [i, j] of C.at) { const a = old(i, j) * 3, b = now(i * 2, j * 2) * 3; for (let k = 0; k < 3; k++) Q[b + k] = P[a + k]; }
  D.at.forEach(([i, j], t) => { if (!(i & 1) && j & 1) mid(t, [-3, -1, 1, 3].map(d => now(i, j + d))); }); D.at.forEach(([i, j], t) => { if (i & 1) mid(t, [-3, -1, 1, 3].map(d => now(i + d, j))); }); return [D, Q];
}
// 厚みをつけて、素材ごとの形にする。戻り値は { 素材の番号: 形 }
function thicken(C, P, t, keep) {
  const n = C.at.length, nm = new Float32Array(n * 3), id = (i, j) => C.id[i + j * C.N];
  for (let j = 0; j < C.ny; j++) for (let i = 0; i < C.nx; i++) { if (!C.on(i, j)) continue; const a = id(i, j) * 3, b = id(i + 1, j) * 3, c = id(i, j + 1) * 3, d = id(i + 1, j + 1) * 3, u = [0, 1, 2].map(k => P[d + k] - P[a + k]), v = [0, 1, 2].map(k => P[c + k] - P[b + k]), x = v[1] * u[2] - v[2] * u[1], y = v[2] * u[0] - v[0] * u[2], z = v[0] * u[1] - v[1] * u[0]; for (const q of [a, b, c, d]) { nm[q] += x; nm[q + 1] += y; nm[q + 2] += z; } }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nm[i], nm[i + 1], nm[i + 2]) || 1; nm[i] /= l; nm[i + 1] /= l; nm[i + 2] /= l; }
  const pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), uv = new Float32Array(n * 4), sets = {};
  for (let i = 0; i < n; i++) { const up = t / 2 + (C.puff ? C.puff(C.at[i][0], C.at[i][1]) : 0); for (let k = 0; k < 3; k++) { const p = P[i * 3 + k], q = nm[i * 3 + k]; pos[i * 3 + k] = p + q * up; pos[(n + i) * 3 + k] = p - q * t / 2; nor[i * 3 + k] = q; nor[(n + i) * 3 + k] = -q; } uv[i * 2] = uv[(n + i) * 2] = C.at[i][2]; uv[i * 2 + 1] = uv[(n + i) * 2 + 1] = -C.at[i][3]; }
  for (let j = 0; j < C.ny; j++) for (let i = 0; i < C.nx; i++) { if (!C.on(i, j)) continue; const I = sets[C.cls ? C.cls(i, j) : 0] ||= [], a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); I.push(a, c, b, b, c, d, n + a, n + b, n + c, n + b, n + d, n + c); const rim = (p, q) => I.push(p, q, n + p, q, n + q, n + p);
    if (!C.cell(i, j - 1)) rim(a, b); if (!C.cell(i + 1, j)) rim(b, d); if (!C.cell(i, j + 1)) rim(d, c); if (!C.cell(i - 1, j)) rim(c, a); }
  const out = {}; for (const [k, I] of Object.entries(sets)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(I); g.userData.flat = true; out[k] = g; }
  if (keep) keep(nm); return out;
}
// 計算ずみの形を少しだけ覚えておく。同じ置き方なら計算し直さない
const clothMemo = new Map();
function clothShape(key, make) { key += REAL; let v = clothMemo.get(key); if (v) clothMemo.delete(key); else v = make(); clothMemo.set(key, v); if (clothMemo.size > 36) { const [k, old] = clothMemo.entries().next().value; Object.values(old).forEach(g => g.dispose?.()); clothMemo.delete(k); } return v; }

// 家具を真上から見た高さの地図。布をかけるときに使う。背もたれより高い屋根などは入れない
const reliefs = new Map(), CELL = 0.0125;
function reliefOf(t, fill) {
  const key = t + REAL; if (reliefs.has(key)) return reliefs.get(key);
  const [id, pose] = t.split('.'), def = FORMS[id]?.[pose] || CATALOG[id], g = new THREE.Group(), w = def.w / 2 + 0.1, d = def.d / 2 + 0.1, nx = Math.ceil(w * 2 / CELL), nz = Math.ceil(d * 2 / CELL), H = new Float32Array(nx * nz), cap = def.top + 0.62, v = [V3(), V3(), V3()].map(q => q.clone()); fill(g, def); g.updateMatrixWorld(true);
  const mark = (i, j, y) => { if (i >= 0 && j >= 0 && i < nx && j < nz && y <= cap && y > H[i + j * nx]) H[i + j * nx] = y; };
  g.traverse(o => {
    if (!o.isMesh || !o.visible) return; const p = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : p.count;
    for (let q = 0; q < n; q += 3) {
      v.forEach((s, k) => { s.fromBufferAttribute(p, I ? I.getX(q + k) : q + k).applyMatrix4(o.matrixWorld); s.x = (s.x + w) / CELL - 0.5; s.z = (s.z + d) / CELL - 0.5; mark(Math.round(s.x), Math.round(s.z), s.y); });
      const [a, b, c] = v, D = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(D) < 1e-9) continue;
      for (let j = Math.ceil(Math.min(a.z, b.z, c.z)); j <= Math.max(a.z, b.z, c.z); j++) for (let i = Math.ceil(Math.min(a.x, b.x, c.x)); i <= Math.max(a.x, b.x, c.x); i++) { const e = ((b.z - c.z) * (i - c.x) + (c.x - b.x) * (j - c.z)) / D, f = ((c.z - a.z) * (i - c.x) + (a.x - c.x) * (j - c.z)) / D; if (e >= -1e-4 && f >= -1e-4 && e + f <= 1.0001) mark(i, j, e * a.y + f * b.y + (1 - e - f) * c.y); }
    }
  });
  const F = H.slice(); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const x = i + a, z = j + b; if (x >= 0 && z >= 0 && x < nx && z < nz && H[x + z * nx] > F[i + j * nx]) F[i + j * nx] = H[x + z * nx]; } // 布がめりこまないように、ひとまわり太らせる
  const cell = (i, j) => i < 0 || j < 0 || i >= nx || j >= nz ? 0 : F[i + j * nx], out = { at: (x, z) => { const X = (x + w) / CELL - 0.5, Z = (z + d) / CELL - 0.5, i = Math.floor(X), j = Math.floor(Z), a = X - i, b = Z - j; return (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b; } };
  reliefs.set(key, out); return out;
}
const AROUND = []; for (let j = -6; j < 7; j++) for (let i = -6; i < 7; i++) if (i || j) AROUND.push([i * CELL, j * CELL, Math.hypot(i, j)]); AROUND.sort((a, b) => a[2] - b[2]);
const TURN = [(x, z) => [x, z], (x, z) => [z, -x], (x, z) => [-x, -z], (x, z) => [-z, x]];
// 家具 t の上の布から見た、まわりの高さ。(ox, oz) は家具の中での布の位置、q は向き、base は布の置いてある高さ
function underCloth(t, fill, ox, oz, q, base, lim) {
  return () => {
    const R = reliefOf(t, fill), at = (x, z) => { const p = TURN[q](x, z); return R.at(p[0] + ox, p[1] + oz) - base; }, push = (x, y, z) => { for (const [a, b] of AROUND) if (at(x + a, z + b) <= y) return [x + a, z + b]; return null; };
    let ridge = 0, top = 0.14; for (let z = 0; z > Math.max(-0.52, lim[2]); z -= 0.01) { const h = (at(0, z) + at(0.08, z) + at(-0.08, z)) / 3; if (h > top + 0.004) { top = h; ridge = z; } } // 後ろの背もたれのてっぺん
    return { at, push, lim, ridge, key: [t, ox, oz, q, base, ...lim].map(v => v.toFixed ? v.toFixed(3) : v).join() };
  };
}

// ---------- ブランケット ----------
const throwCloth = weave({ nx: 32, ny: 44, on: () => true, stiff: 0.14, rest: (i, j) => [(i / 32 - 0.5) * 0.96, (j / 44 - 0.5) * 1.34], cls: (i, j) => { const e = Math.min(j, 43 - j); return e === 3 || e === 4 || e === 7 ? 1 : 0; } });
function fringe(C, P, floor) { // 両はしの房
  const pos = [], nor = [], uv = [], I = [], id = (i, j) => C.id[i + j * C.N] * 3;
  for (const [j, q] of [[0, 2], [C.ny, C.ny - 2]]) for (let i = 0; i <= C.nx; i++) {
    const a = id(i, j), b = id(i, q), d = norm3(P[a] - P[b] + (rnd(i + j) - 0.5) * 0.02, P[a + 1] - P[b + 1] - 0.012, P[a + 2] - P[b + 2] + (rnd(i + j + 0.5) - 0.5) * 0.012), len = 0.05 + rnd(i * 3 + j) * 0.014, base = pos.length / 3; let p = [P[a], P[a + 1], P[a + 2]];
    for (let s = 0; s < 4; s++) { const r = [0.0028, 0.0042, 0.0036, 0.0016][s]; for (let k = 0; k < 4; k++) { const t = k * 1.5708, c = Math.cos(t), e = Math.sin(t), side = norm3(d[2], 0, -d[0]), up = [d[1] * side[2], d[2] * side[0] - d[0] * side[2], -d[1] * side[0]], n = [0, 1, 2].map(m => side[m] * c + up[m] * e); pos.push(...p.map((v, m) => v + n[m] * r)); nor.push(...n); uv.push(i * 0.02 + k * 0.004, s * 0.018); if (s) { const o = base + s * 4, k2 = (k + 1) % 4; I.push(o + k - 4, o + k, o + k2 - 4, o + k2 - 4, o + k, o + k2); } }
      d[1] -= 0.22; const l = Math.hypot(...d); p = p.map((v, m) => v + d[m] / l * len / 3); const h = floor(p[0], p[2]) + 0.004; if (p[1] < h && h - p[1] < 0.05) p[1] = h; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I.reverse()); g.userData.flat = true; return g;
}
const heap = (C, fn) => { const P = new Float32Array(C.at.length * 3); C.at.forEach(([, , x, z], i) => P.set(fn(x, z, i), i * 3)); return P; };
const foldedCloth = (W, D, T, n) => { // 屏風だたみ
  const arc = Math.PI * T / 2, full = n * D + (n - 1) * arc, C = weave({ nx: 12, ny: n * 18, on: () => true, rest: (i, j) => [(i / 12 - 0.5) * W, (j / (n * 18) - 0.5) * full], cls: (i, j) => { const e = Math.min(j, n * 18 - 1 - j); return e === 3 || e === 4 || e === 7 ? 1 : 0; } });
  return [C, heap(C, (x, z, i) => { let s = z + full / 2, l = Math.min(n - 1, Math.floor(s / (D + arc))); s -= l * (D + arc); const dir = l % 2 ? -1 : 1, wob = (vnoise(x * 6 + 9, l * 3 + s * 5, 99, 99, 77) - 0.5) * 0.012, y = T * (l + 0.5); if (s <= D) return [x + wob, y + (l === n - 1 ? wob * 0.5 : 0), dir * (s - D / 2) + wob]; const a = (s - D) / arc * Math.PI; return [x + wob, y + T / 2 - Math.cos(a) * T / 2, dir * (D / 2 + Math.sin(a) * T / 2) + wob]; })];
};
function blanket(k) {
  const pose = k.pose || 'heap', u = pose === 'drape' && k.under && k.under();
  const S2 = clothShape('blanket' + pose + (u ? u.key : ''), () => {
    let C = throwCloth, P, t = 0.011;
    if (pose === 'fold') { [C, P] = foldedCloth(0.44, 0.31, 0.026, 4); t = 0.0245; }
    else if (u) P = hang(C, u, 0.0095, u.ridge ? 0.5 : 0);
    else if (pose === 'drape') P = settle(C, heap(C, (x, z) => [x * 0.66 + 0.05 * Math.sin(z * 7), 0.1 + 0.09 * vnoise(x * 6 + 20, z * 6 + 20, 99, 99, 41), z * 0.5 + 0.06 * Math.sin(x * 6 + 1)]), { r: 0.007, steps: 90, self: 0.021 });
    else P = settle(C, heap(C, (x, z) => { const a = z * 13 + 1.6 * Math.sin(x * 5 + 0.6), b = x * 9 + 1.3 * Math.sin(z * 4); return [x * 0.56 + 0.035 * Math.sin(b + 1.2) + z * 0.1, 0.13 + 0.075 * Math.sin(a) + 0.05 * Math.sin(b) + 0.05 * vnoise(x * 4 + 20, z * 4 + 20, 99, 99, 43), z * 0.31 + 0.045 * Math.cos(a) - x * 0.06]; }), { r: 0.007, steps: 80, pen: [0.29, 0.215], self: 0.028 }), iron(C, P, 4, 0.007);
    const floor = u ? u.at : () => 0; [C, P] = finer(C, P); return { ...thicken(C, P, t), f: fringe(C, P, floor) }; });
  k.add(S2[0], paint(k.c), 0, 0, 0); k.add(S2[1], paint(k.pat === 'muji' ? k.c : k.c2), 0, 0, 0); k.add(S2.f, paint(k.c2), 0, 0, 0);
}

// ---------- カーディガン ----------
// 横に広げた形。i = -46..46(そで は 16 から先)、j = 0(えり)..38(すそ)。まん中の ±3 は前立てと、えりの内側
const CARDI = (() => {
  const mid = 46, neck = 13, body = 16, x = (i, j) => { const s = Math.sign(i), a = Math.abs(i), e = j < neck ? 0.02 + 0.062 * Math.pow(1 - j / neck, 0.8) : 0.02; return s * (a <= 3 ? e * a / 3 : a <= body ? e + (0.235 - e) * (a - 3) / (body - 3) : 0.235 + (a - body) * 0.0168); };
  return weave({ nx: 92, ny: 38, stiff: 0.1, on: (i, j) => { const a = Math.abs(i - mid + 0.5); return a < body || j < 11; }, rest: (i, j) => { const c = i - mid, a = Math.abs(c), sl = Math.max(0, a - body) / 30; return [x(c, j), (a > body ? j * (0.0165 - 0.0058 * sl) + 0.012 * sl : j * 0.0165) + 0.03 * Math.min(1, a / body) - 0.14]; },
    puff: (i, j) => { const a = Math.abs(i - mid), arm = Math.min(1, Math.max(0, (a - body + 2) / 4)); return arm * 0.024 * Math.pow(Math.max(0, Math.sin(Math.min(1, j / 11) * Math.PI)), 0.55) + (1 - arm) * 0.008 * Math.min(1, (38 - j) / 3); }, // そでと身ごろのふくらみ
    cls: (i, j) => { const a = Math.abs(i - mid + 0.5); return a < 3 ? (j < neck ? 2 : 1) : a < 5 && j < neck + 1 ? 1 : a > body && a > 42 ? 1 : a < body && j > 34 ? 1 : 0; } });
})();
function cardigan(k) {
  const pose = k.pose || 'heap', u = pose === 'drape' && k.under && k.under();
  const S2 = clothShape('cardi' + pose + (u ? u.key : ''), () => {
    let C = CARDI, P, nm;
    if (u) P = iron(C, hang(C, u, 0.009, 0), 2);
    else { const bend = (x, z, s) => { const a = Math.abs(x) - 0.235; if (a <= 0) return [x * 0.8, z * 0.8]; const L = [1.2, 0.45][s], g = [0.45, 1.5][s], q = Math.sign(x), t = Math.min(a, 0.24), w = z + 0.05, hx = 0.19 + Math.cos(L) * t + Math.sin(L) * -w, hz = -0.04 + Math.sin(L) * t + Math.cos(L) * w, r2 = Math.max(0, a - 0.24); return [q * (hx + Math.cos(L + g) * r2), hz + Math.sin(L + g) * r2]; };
      P = settle(C, heap(C, (x, z) => { const [a, b] = bend(x, z, x > 0 ? 1 : 0), far = Math.max(0, Math.abs(x) - 0.235), w = b - 0.14; return [a * 0.92 + 0.03 * Math.sin(w * 11 + 0.5) + w * 0.12, 0.035 + (far ? 0.03 + Math.min(0.04, far * 0.3) : 0) + 0.05 * Math.sin(w * 19 + 1.8 * Math.sin(a * 6)) * (far ? 0.25 : 1) + 0.04 * vnoise(x * 7 + 20, z * 7 + 20, 99, 99, 47), (far ? w * 0.9 : w * 0.68) + 0.035 * Math.sin(a * 8 + 1)]; }), { r: 0.006, steps: 70, self: 0.0145, lim: [-0.37, 0.37, -0.3, 0.3] }), iron(C, P, 3, 0.006); }
    const at = i => C.id[46 + i * C.N] * 3, btn = [15, 20, 25, 30, 35].map(at), g = thicken(C, P, 0.008, v => nm = v); g.btn = btn.map(b => [[P[b] + nm[b] * 0.008, P[b + 1] + nm[b + 1] * 0.008, P[b + 2] + nm[b + 2] * 0.008], [nm[b], nm[b + 1], nm[b + 2]]]); return g; });
  k.add(S2[0], paint(k.c), 0, 0, 0); k.add(S2[1], paint(shade(k.c, REAL ? -0.1 : -0.05)), 0, 0, 0); k.add(S2[2], paint(shade(k.c, REAL ? -0.2 : -0.12)), 0, 0, 0);
  for (const [p, n] of S2.btn) { const m = k.cyl(0.0085, 0.0085, 0.0035, 0, 0, 0, k.c2); m.position.set(...p.map((v, i) => v + n[i] * 0.0058)); m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(...n)); }
}
