// 生き物の形を作る道具。形は「点から表面までの距離」の式で決めて、最後に面を張る
const mixN = (a, b, t) => a + (b - a) * t, sat = v => Math.min(1, Math.max(0, v));
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const vadd = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vnorm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// 太さの変わる棒。ret[0]=距離、t は棒の上の位置
const limb = (a, b, r1, r2) => { const d = vadd(b, a, -1), l2 = vdot(d, d); return (x, y, z) => { const t = sat(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2); return Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - mixN(r1, r2, t); }; };
const egg = (c, r) => (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]), k1 = Math.hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
// 向きつきの卵形。ax = 3本の軸
const eggOn = (c, ax, r) => { const e = egg([0, 0, 0], r); return (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]]; return e(vdot(p, ax[0]), vdot(p, ax[1]), vdot(p, ax[2])); }; };
const noise3 = (x, y, z) => { const i = Math.floor(z), f = z - i, s = f * f * (3 - 2 * f); return mixN(vnoise(x + 90, y + 90, 9999, 9999, mod(i, 50) + 400), vnoise(x + 90, y + 90, 9999, 9999, mod(i + 1, 50) + 400), s); };

// 式から面を張る(サーフェスネット)。遠い所は大きなマスのまま飛ばす
function shell(f, lo, hi, s, uvOf, tint) { // tint(点, 向き) → [r, g, b] を渡すと、点ごとに色をつける
  const B = 4, n = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / s / B) * B + 1), [X, Y, Z] = n, g = new Float32Array(X * Y * Z).fill(1), at = (i, j, k) => i + X * (j + Y * k), reach = s * B * 1.35;
  for (let k = 0; k < Z; k += B) for (let j = 0; j < Y; j += B) for (let i = 0; i < X; i += B) {
    const c = f(lo[0] + (i + 1.5) * s, lo[1] + (j + 1.5) * s, lo[2] + (k + 1.5) * s), near = Math.abs(c) < reach;
    for (let c2 = k; c2 < Math.min(k + B, Z); c2++) for (let b = j; b < Math.min(j + B, Y); b++) for (let a = i; a < Math.min(i + B, X); a++) g[at(a, b, c2)] = near ? f(lo[0] + a * s, lo[1] + b * s, lo[2] + c2 * s) : c;
  }
  const id = new Int32Array(X * Y * Z).fill(-1), P = [], N = [], e = s * 0.6;
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let m = 0; const v = []; for (let q = 0; q < 8; q++) { const d = g[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(d); if (d < 0) m |= 1 << q; }
    if (!m || m === 255) continue; let x = 0, y = 0, z = 0, c = 0;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const o = a | b; if ((v[a] < 0) === (v[o] < 0)) continue; const t = v[a] / (v[a] - v[o]); x += (a & 1) + (b === 1 ? t : 0); y += (a >> 1 & 1) + (b === 2 ? t : 0); z += (a >> 2) + (b === 4 ? t : 0); c++; }
    const p = [lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (k + z / c) * s]; id[at(i, j, k)] = P.length; P.push(p);
    N.push(vnorm([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]));
  }
  const hue = tint && P.map((p, i) => tint(p, N[i])), pos = [], nor = [], uv = [], col = [], tri = (a, b, c) => {
    const nn = vadd(vadd(N[a], N[b]), N[c]), A = nn.map(Math.abs), ax = A.indexOf(Math.max(...A));
    for (const q of [a, b, c]) { pos.push(...P[q]); nor.push(...N[q]); if (hue) col.push(...hue[q]); uv.push(...(uvOf ? uvOf(P[q], nn) : ax === 0 ? [P[q][1], P[q][2]] : ax === 1 ? [P[q][0], P[q][2]] : [P[q][1], P[q][0]])); }
  };
  const quad4 = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? (tri(a, c, b), tri(a, d, c)) : (tri(a, b, c), tri(a, c, d)); };
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const s0 = g[at(i, j, k)] < 0;
    if (s0 !== g[at(i + 1, j, k)] < 0) quad4(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s0);
    if (s0 !== g[at(i, j + 1, k)] < 0) quad4(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s0);
    if (s0 !== g[at(i, j, k + 1)] < 0) quad4(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s0);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (hue) geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return geo;
}
