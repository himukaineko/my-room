// 壁の手錠と、ベッドの手錠。素材は dim.js、約束ごとは dim2.js と同じ
// ベッドの手錠は、CATALOG に grip: 掛ける所の高さ(まん中から) を書いた物。掛けられる所は RAILS に書く。付け方は stick.js から makeGrip を使う
// it.on が相手の id、it.side が向き、it.rail が掛けた所の名前。相手がなければ、壁の金具に付く
const makeGrip = (() => {
const TAU = 6.28319, r4 = p => p.map(v => +v.toFixed(4)), IRON = M('rust', '#55514b'), DARK = M('matte', '#15130f'), WOOL = M('boucle', '#d9cfb8'), BRASSY = M('metal', '#a9a49a');

// ---------- 部品 ----------
// 平たい輪(の一部)。まわりの軸は y。r: 内がわ、w: 輪の太さ、t: 高さ、from と len は角度
const hoop = (g, r, w, t, from, len, col) => {
  const b = Math.min(w, t) * 0.22, whole = len > 6.2, p = [[r, -t / 2 + b], [r + b, -t / 2], [r + w - b, -t / 2], [r + w, -t / 2 + b], [r + w, t / 2 - b], [r + w - b, t / 2], [r + b, t / 2], [r, t / 2 - b], [r, -t / 2 + b]];
  g.add(cached(geoCache, ['tgwa', r, w, t, from, len].join(), () => meterUV(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), Math.max(8, Math.round(len * 12)), from, len))), paint(col), 0, 0, 0);
  if (!whole) for (const a of [from, from + len]) { const m = g.box(w * 0.98, t * 0.98, 0.0016, Math.sin(a) * (r + w / 2), -t * 0.49, Math.cos(a) * (r + w / 2), col, 0.0004); m.rotation.y = a - Math.PI / 2; }
};
const LINK = () => cached(geoCache, 'tglink', () => { const p = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, s = Math.sin(a); return V3(Math.cos(a) * 0.0078, s * 0.0078 + Math.sign(s) * 0.0062, 0); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true), 40, 0.0027, 7, true); });
const chain = (k, pts, col, big = 1) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), n = Math.max(1, Math.round(c.getLength() / (0.0226 * big))); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), m = k.add(LINK(), paint(col), p.x, p.y, p.z); m.scale.setScalar(big); m.quaternion.setFromUnitVectors(V3(0, 1, 0), t); m.rotateY(i % 2 * Math.PI / 2 + 0.5); } };
// 板にとめた、輪を通す金具。輪は z = 0.034 の横棒に掛かる
const BAR = { z: 0.034, r: 0.0052 };
const plate = (k, x, y, col, w = 0.07) => { k.box(w, w * 1.15, 0.008, x, y - w * 0.575, 0.004, col, 0.002); for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball(0.0058, x + a * w * 0.36, y + b * w * 0.42, 0.0085, col, 1, 1, 0.55); himo(k, [[x - 0.019, y, 0.004], [x - 0.019, y, 0.025], [x - 0.011, y, BAR.z], [x + 0.011, y, BAR.z], [x + 0.019, y, 0.025], [x + 0.019, y, 0.004]], BAR.r, col, false, 40); };
const keyhole = (g, x, y, z, s = 1) => { g.disc(0.0052 * s, 0.0014, x, y, z, BRASSY).castShadow = false; g.disc(0.0021 * s, 0.0016, x, y + 0.0008 * s, z + 0.0003, DARK).castShadow = false; g.box(0.0016 * s, 0.0042 * s, 0.0012, x, y - 0.0044 * s, z + 0.0007, DARK, 0).castShadow = false; };

// ---------- 手錠の輪 ----------
// まん中が原点で、+z を向く。上に鎖の付く所。gap は開き具合(0 はしまっている)
const R = 0.031, BANDW = 0.0085;
const cuff = (k, x, y, z, turn, tilt, gap, col) => {
  const g = k.sub(x, y, z); g.g.rotation.set(0, turn, tilt); const f = g.sub(0, 0, 0, Math.PI / 2); // 輪の軸を z へ。角度 0 は下、π は上
  for (const s of [-1, 1]) { const q = f.sub(0, s * 0.0036, 0); hoop(q, R, BANDW, 0.0026, 1.62, 3.1, col); } // 二枚の板
  const hinge = [Math.sin(1.62) * (R + BANDW / 2), -Math.cos(1.62) * (R + BANDW / 2)], arm = g.sub(hinge[0], hinge[1], 0); arm.g.rotation.z = gap; const a = arm.sub(-hinge[0], -hinge[1], 0, Math.PI / 2); hoop(a, R + 0.0006, BANDW - 0.0014, 0.0038, -1.72, 3.36, shade(col, 0.05)); // うで
  for (let i = 0; i < 11; i++) { const t = -1.68 + i * 0.075; a.box(0.0034, 0.0036, 0.0014, Math.sin(t) * (R + BANDW), -0.0018, Math.cos(t) * (R + BANDW), shade(col, 0.05), 0.0003).rotation.y = t; } // 歯
  g.disc(0.0062, 0.0112, hinge[0], hinge[1], -0.0056, col); g.disc(0.0032, 0.0126, hinge[0], hinge[1], -0.0063, shade(col, -0.2));
  g.box(0.032, 0.021, 0.0125, -0.0165, R - 0.004, 0, col, 0.004).rotation.z = 0.5; g.box(0.022, 0.015, 0.0125, 0.0, R + 0.0035, 0, col, 0.004); const lock = g.sub(-0.017, R + 0.0055, 0.0064); lock.g.rotation.z = 0.5; keyhole(lock, 0, 0, 0); // 錠
  g.cyl(0.0048, 0.0058, 0.009, 0, R + 0.0165, 0, col); return g;
};

// ---------- 革のベルト ----------
// まん中が原点で、筒の軸は y。内がわに毛布地。前にバックル
const belt = (k, x, y, z, rx, ry, rz, open, col, id) => {
  const g = k.sub(x, y, z); g.g.rotation.set(rx, ry, rz); const H = 0.052, r = 0.036, len = open ? 4.5 : TAU, a0 = open ? 1.0 : 0;
  const strip = (key, rr, h, from, l, c, wave) => g.add(sheet('tgobi' + key + id, (u, v) => { const a = from + u * l, e = open ? Math.max(0, Math.abs(u - 0.5) * 2 - 0.55) / 0.45 : 0, q = rr + 0.02 * e * e + wave * Math.sin(v * Math.PI); return [Math.sin(a) * q, (v - 0.5) * h, Math.cos(a) * q * 0.92]; }, 60, 6, 0.24, h), bothSides(c), 0, 0, 0);
  strip('ura', r - 0.0022, H + 0.007, a0 + 0.015, len - 0.03, WOOL, -0.0025); strip('omote', r + 0.0018, H, a0, len, col, 0.0018); strip('hoso', r + 0.0052, 0.024, a0, len, shade(col, -0.08), 0.0006);
  if (!open) { g.box(0.034, 0.034, 0.003, 0, -0.017, 0.0385, BRASSY, 0.003); g.box(0.024, 0.025, 0.0036, 0, -0.0125, 0.0388, shade(col, -0.08), 0.001); g.rod([-0.013, 0, 0.0425], [0.014, 0, 0.0428], 0.0016, BRASSY); for (let i = 0; i < 4; i++) { const a = 0.75 + i * 0.3; const h = g.cyl(0.0021, 0.0021, 0.0012, Math.sin(a) * 0.0422, -0.0006, Math.cos(a) * 0.0388, DARK); h.rotation.set(Math.PI / 2, 0, -a, 'YXZ'); h.rotation.y = a; h.rotation.x = Math.PI / 2; h.rotation.z = 0; h.castShadow = false; } return g; }
  { const a = 1.0, q = 0.0625; const b = g.sub(Math.sin(a) * q, 0, Math.cos(a) * q * 0.92, 0, a); b.box(0.03, 0.034, 0.003, 0, -0.017, 0, BRASSY, 0.003); b.box(0.02, 0.024, 0.0036, 0.0, -0.012, 0, DARK, 0.001); b.rod([-0.013, 0, 0.003], [0.014, 0.003, 0.006], 0.0016, BRASSY); }
  return g;
};
// 棒にひと巻きして、下へたれる帯。cy, cz は棒のまん中、r は棒の太さ
const strapLoop = (k, x, cy, cz, r, low, z1, col, id) => { const w = 0.026, q = r + 0.0032; k.add(sheet('tghimo' + id + [r, low, z1].join(), (u, v) => {
    const s = v * 2 - 1, a = Math.abs(s), side = Math.sign(s) || 1; if (a < 0.5) { const t = a / 0.5 * 2.2; return [x + (u - 0.5) * w * side * 0 + (u - 0.5) * w, cy + Math.cos(t) * q, cz + side * Math.sin(t) * q]; }
    const t = (a - 0.5) / 0.5, y0 = cy + Math.cos(2.2) * q, z0 = cz + side * Math.sin(2.2) * q, e = Math.min(1, t * 3), zz = z1 + side * 0.0022; return [x + (u - 0.5) * w, y0 + (low - y0) * t, z0 + (zz - z0) * e * e * (3 - 2 * e)]; }, 4, 80, w, 0.3), bothSides(col), 0, 0, 0);
  k.box(w + 0.01, 0.012, 0.011, x, cy - r - 0.036, cz + (z1 - cz) * 0.8, BRASSY, 0.002); };

// ---------- 壁の手錠 ----------
const shackle = (k, x, y, z, ry, tilt, open, col) => { // 重い鉄の輪。筒の軸は y、つながる所は後ろの上
  const g = k.sub(x, y, z); g.g.rotation.set(0.32, ry, tilt); const H = 0.046, r = 0.036, w = 0.0075; hoop(g, r, w, H, 1.57, 3.14, col); const arm = g.sub(0.0395, 0, 0); arm.g.rotation.y = open ? 0.95 : 0; const a = arm.sub(-0.0395, 0, 0); hoop(a, r, w, H, -1.57, 3.14, col);
  for (const s of [-1, 1]) for (const [p, c] of [[g, Math.PI], [a, 0]]) { const q = p.sub(0, s * (H / 2 - 0.003), 0); hoop(q, r + w - 0.001, 0.0028, 0.006, c - 1.5, 3.0, shade(col, 0.04)); }
  g.cyl(0.0062, 0.0062, H + 0.012, 0.0415, -H / 2 - 0.006, 0, col); g.ball(0.0068, 0.0415, H / 2 + 0.007, 0, col); for (const [p, s] of [[g, -1], [a, 1]]) { p.box(0.017, 0.028, 0.0055, -0.0505, -0.014, s * 0.0032, col, 0.0015); }
  if (!open) { const l = g.sub(-0.055, -0.03, 0.004); himo(l, [[-0.007, 0, 0.004], [-0.007, 0.018, 0.004], [-0.004, 0.026, 0.004], [0.004, 0.026, 0.004], [0.007, 0.018, 0.004], [0.007, 0, 0.004]], 0.0022, col, false, 30); l.box(0.026, 0.026, 0.0125, 0, -0.024, 0.004, col, 0.003); keyhole(l, 0, -0.0105, 0.0104, 1.1); }
  return g;
};
const wallCuffs = kit => {
  const c = kit.c, hide = kit.pose === 'kawa', iron = hide ? IRON : c, k = kit.sub(0, 0, 0); k.g.scale.setScalar(1.3); // 遠くからも分かるように、少し大きめ
  [[-0.2, 0.13, 0.35], [0.2, 0.1, -0.3]].forEach(([x, l, ry], i) => { const y = 0.17, low = y - 0.02 - l; plate(k, x, y, iron, 0.085); chain(k, [[x, y - 0.013, BAR.z + 0.001], [x + 0.002, y - 0.02 - l * 0.5, 0.04], [x, low, 0.046]], iron, 1.35);
    if (hide) { k.rod([x - 0.017, low - 0.022, 0.046], [x + 0.017, low - 0.022, 0.046], 0.003, BRASSY); himo(k, [[x - 0.017, low - 0.022, 0.046], [x - 0.012, low - 0.01, 0.046], [x, low - 0.006, 0.046], [x + 0.012, low - 0.01, 0.046], [x + 0.017, low - 0.022, 0.046]], 0.003, BRASSY, false, 30); k.box(0.026, 0.062, 0.004, x, low - 0.084, 0.0465, shade(c, -0.08), 0.0015); belt(k, x, low - 0.066, 0.083, 0.05, ry, i ? -0.1 : 0.06, !!i, c, 'k' + i); return; }
    k.ball(0.0085, x, low - 0.014, 0.047, iron); shackle(k, x, low - 0.04, 0.081, ry, i ? -0.1 : 0.06, !!i, c); });
};

// ---------- ベッドの手錠 ----------
const TOP = 0.13; // 掛ける所の高さ。まん中から
const bedCuffs = k => {
  const c = k.c, pipe = k.hold || 0, cz = pipe ? 0 : BAR.z, r = pipe || BAR.r, front = pipe ? 0.056 : 0.02; if (!pipe) plate(k, 0, TOP, k.pose === 'kawa' ? BRASSY : c);
  if (k.pose === 'kawa') { const low = -0.012, z1 = cz + 0.012; strapLoop(k, 0, TOP, cz, r, low, z1, shade(c, -0.08), 'b'); k.box(0.026, 0.056, 0.005, 0, low - 0.052, z1, shade(c, -0.08), 0.0015); belt(k, 0, low - 0.034, z1 + 0.036, 0.06, 0.35, 0.05, true, c, 'b'); return; }
  const y = TOP + r - R; cuff(k, 0, y + 0.0004, cz, Math.PI / 2 + 0.12, Math.PI, 0, c); // 棒に掛けた輪。錠と鎖は下
  const a = y - R - 0.021, b = a - 0.06; chain(k, [[0, a, cz], [0.003, (a + b) / 2, cz + front * 0.4], [0, b, cz + front * 0.5]], c); cuff(k, 0, b - R - 0.0235, cz + front * 0.5 + 0.002, 0.22, 0.1, 0.75, c);
};

const like = (t, o) => ({ ...CATALOG[t], ...o, ...(o.rc ? { pal: [o.rc, ...FABRIC] } : {}) });
joinCatalog({
  tkabe: { group: 'wall', name: '壁の手錠', mixed: true, wall: true, w: 0.7, h: 0.56, d: 0.17, y: 1.5, m: 'rust', rc: '#55514b', forms: { tetsu: ['鉄の輪'], kawa: ['革のベルト'] }, build: wallCuffs },
  tbed: { group: 'wall', name: 'ベッドの手錠', mixed: true, tinted: true, wall: true, stick: true, grip: TOP, w: 0.11, h: 0.36, d: 0.1, y: 1.25, m: 'metal', rc: '#b4b7ba', forms: { tejou: ['手錠'], kawa: ['革のベルト'] }, build: bedCuffs },
}, 'dim');
FORMS.tkabe = { tetsu: CATALOG.tkabe, kawa: like('tkabe', { m: 'leather', rc: '#6b4a30' }) };
FORMS.tbed = { tejou: CATALOG.tbed, kawa: like('tbed', { m: 'leather', rc: '#6b4a30' }) };

// ---------- 掛けられる所 ----------
// [名前, 向き(0 足もとの方 1 右 2 頭の方 3 左), まん中からの奥行き, 横のはんい, 高さ, 棒の太さ(0 は板にねじでとめる), はじめに付ける横の位置, よける所]
const head = (c, u, y, at = u) => ['atama', 0, c, [-u, u], y, 0, at], loft = [['mae', 0, 0.42, [-0.95, 0.5], 1.99, 0.023, -0.25], ['hidari', 3, 1.015, [-0.44, 0.35], 1.99, 0.023, 0], ['migi', 1, 1.015, [-0.35, 0.44], 1.99, 0.023, 0]];
const RAILS = {
  gpbed: [['atama', 0, -1.005, [-0.32, 0.32], 0.96, 0.0165, 0.3125, [0]], ['ashi', 0, 1.005, [-0.32, 0.32], 0.72, 0.0165, 0.3125, [0]]],
  bdai: [['migi', 1, 0.272, [-0.3, 0.56], 0.813, 0.0145, 0.3125, [-0.11, 0.33]], ['hidari', 3, 0.272, [-0.56, 0.3], 0.813, 0.0145, -0.3125, [0.11, -0.33]]],
  bed: { kawaii: [head(-0.92, 0.42, 0.78, 0.375)], real: [head(-0.962, 0.4, 0.78, 0.375)] }, dbed: { kawaii: [head(-0.92, 0.67, 0.78, 0.625)], real: [head(-0.962, 0.65, 0.78, 0.625)] },
  mbed: [head(-1.005, 0.7, 0.67, 0.6875)], cbed: [head(-0.985, 0.42, 0.88, 0.375)], hbed: [head(-1, 0.125, 1.05, 0)], oloft: loft, oshita: [head(-0.95, 0.33, 0.7, 0.3125)],
};
return G => {
  const railsOf = o => { const l = o && RAILS[o.t]; return !l ? [] : Array.isArray(l) ? l : l[o.pose] || Object.values(l)[0]; }, railOf = it => { const l = railsOf(G.byId(it.on)); return l.find(q => q[0] === it.rail) || l[0]; };
  const isGrip = it => !!CATALOG[it.t].grip, clear = (u, no) => !no?.some(v => Math.abs(v - u) < 0.03), put = (it, o, q, u) => { delete it.wall; it.on = o.id; it.rail = q[0]; it.side = q[1]; it.u = G.clamp(u, ...q[3]); it.y = q[4] - TOP; };
  // u に近い、空いている所へ
  const near = (it, o, q, u) => { const was = { ...it }, g = 0.0625; for (let i = 0; i < 24; i++) { put(it, o, q, G.snap(u, g) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * g); if (Math.abs(it.u - u) < 0.8 && fits(it)) return true; } for (const k in it) delete it[k]; Object.assign(it, was); return false; };
  const frame = it => { const o = G.byId(it.on), q = railOf(it), [ox, oz] = TURN[it.side](0, 1), [tx, tz] = TURN[it.side](1, 0), [x, z] = TURN[o.r](ox * q[2] + tx * it.u, oz * q[2] + tz * it.u); return { x: o.x + x, z: o.z + z, y: it.y, r: (o.r + it.side) % 4 }; };
  const fits = it => { const o = G.byId(it.on), q = railOf(it); if (!o || o.p || !q || q[0] !== it.rail || q[1] !== it.side || Math.abs(q[4] - TOP - it.y) > 0.002 || it.u < q[3][0] - 1e-6 || it.u > q[3][1] + 1e-6 || !clear(it.u, q[7])) return false;
    return !G.S.items.some(i => i.id !== it.id && i.on === it.on && i.rail === it.rail && Math.abs(i.u - it.u) < 0.1) && (q[2] < 0 || G.open(it)); };
  return {
    isGrip, frame, fits, has: o => railsOf(o).length > 0, hold: it => it.on && isGrip(it) ? railOf(it)?.[5] || 0 : 0,
    keep(it) { const q = railOf(it); if (q) put(it, G.byId(it.on), q, it.u); },
    // 足したとき。いま選んでいるベッド、パイプのベッドの順。左右の空いているほうへ
    find(it) {
      const was = it.on, mine = G.selected, rank = o => o.id === was ? 0 : o.id === mine ? 1 : railsOf(o)[0][5] ? 2 : 3;
      for (const o of G.S.items.filter(o => !o.p && railsOf(o).length).sort((a, b) => rank(a) - rank(b))) for (const q of railsOf(o)) for (const u of o.id === was && it.rail === q[0] ? [it.u, q[6], -q[6]] : [q[6], -q[6]]) if (near(it, o, q, u)) return true;
      return false;
    },
    // つかんで動かしているとき。指した線にいちばん近い、掛ける所
    drag(it) {
      const from = G.drag.from, dy = from.on || from.wall ? G.drag.dy : 0, a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), hit = new THREE.Vector3(), list = [];
      for (const o of G.S.items) if (!o.p) for (const q of railsOf(o)) { const t = { ...it }, at = (u, v) => { put(t, o, q, u); const f = frame(t); return v.set(f.x, f.y + dy, f.z); }; at(q[3][0], a); at(q[3][1], b); const far = Math.sqrt(G.ray.ray.distanceSqToSegment(a, b, hit, p)); if (far < 0.13) list.push([far, o, q, q[3][0] + p.distanceTo(a)]); }
      return list.sort((x, y) => x[0] - y[0]).some(([, o, q, u]) => near(it, o, q, u));
    },
  };
};
})();
