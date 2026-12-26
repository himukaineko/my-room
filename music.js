// ギターとラジオ。約束ごとは modern.js と同じ
const SPRUCE = M('wood', '#d3a064'), MAHOGANY = M('wood', '#6e3f29'), EBONY = M('wood', '#2c211d'), IVORY = M('gloss', '#ece3cd');
// 木に塗ったニスのつや
const varnish = (col, coat = 0.45) => { const q = paint(col); if (!REAL || q.isMeshPhysicalMaterial) return q; return cached(matCache, 'varnish' + coat + q.uuid, () => { const c = new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(c, q); c.defines = { STANDARD: '', PHYSICAL: '' }; c.clearcoat = coat; c.clearcoatRoughness = 0.16; c.onBeforeCompile = q.onBeforeCompile; c.customProgramCacheKey = q.customProgramCacheKey; c.userData = { ...q.userData }; realMats.push(c); return c; }); };
// 胴の形 [半分の幅, 高さ]。下から上へ
const GBODY = new THREE.SplineCurve([[0, 0], [0.075, 0.003], [0.142, 0.026], [0.187, 0.08], [0.197, 0.145], [0.18, 0.21], [0.147, 0.266], [0.127, 0.312], [0.13, 0.355], [0.142, 0.4], [0.137, 0.447], [0.106, 0.482], [0.055, 0.496], [0, 0.498]].map(p => new THREE.Vector2(...p))).getPoints(72);
const gRing = [...GBODY, ...GBODY.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y))];
const alongGrain = g => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getY(i), p.getX(i) * 2.4 + 0.6); return g; };
const slabOf = (key, pts, d, hole) => cached(geoCache, 'gslab' + key, () => { const s = new THREE.Shape(pts.map(p => p.isVector2 ? p : new THREE.Vector2(...p))); if (hole) { const h = new THREE.Path(); h.absarc(0, hole[0], hole[1], 0, Math.PI * 2, true); s.holes.push(h); } return alongGrain(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 48 })); });

function guitar(k) {
  const g = k.sub(0, 0.115, 0.035, -0.17), D = 0.1, F = D / 2, HOLE = 0.338, SADDLE = 0.165, NUT = 0.862, L = NUT - SADDLE, fz = F + 0.0095; // F = 表板の面、fz = 指板の面
  // 胴: 横板、裏板、表板、ふち
  g.add(cached(geoCache, 'gside', () => { const n = gRing.length, m = sheet('gside', (u, v) => { const f = u * n, i = Math.floor(f) % n, t = f - Math.floor(f), a = gRing[i], b = gRing[(i + 1) % n]; return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, (0.5 - v) * -D]; }, n, 1, 1.5, 0.1); const uv = m.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); return m; }), cached(matCache, 'gside' + varnish(k.c2).uuid, () => { const q = varnish(k.c2), c = q.clone(); c.side = THREE.DoubleSide; c.onBeforeCompile = q.onBeforeCompile; c.customProgramCacheKey = q.customProgramCacheKey; if (REAL) { c.userData = { ...q.userData }; realMats.push(c); } return c; }), 0, 0, 0);
  g.add(slabOf('back', gRing, 0.003), varnish(k.c2), 0, 0, -F);
  g.add(slabOf('top', gRing, 0.003, [HOLE, 0.05]), varnish(k.c), 0, 0, F - 0.003);
  const edge = cached(geoCache, 'gedge', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gRing.filter((_, i) => i % 3 === 0).map(p => V3(p.x, p.y, 0)), true), 200, 0.0026, 8, true)); for (const z of [F - 0.0015, -F + 0.0015]) g.add(edge, paint(IVORY), 0, 0, z);
  for (const [a, b, c] of [[0.0495, 0.0525, EBONY], [0.0545, 0.0595, IVORY], [0.0555, 0.0585, M('wood', '#8a4a2c')], [0.0615, 0.063, EBONY]]) g.add(cached(geoCache, 'grose' + a, () => new THREE.RingGeometry(a, b, 64)), paint(c), 0, HOLE, F + 0.0003 + (a === 0.0555 ? 0.0002 : 0)).castShadow = false;
  // ピックガード
  g.add(slabOf('guard', new THREE.SplineCurve([[0.036, 0.386], [0.058, 0.365], [0.064, 0.338], [0.056, 0.308], [0.034, 0.284], [0.046, 0.262], [0.076, 0.246], [0.104, 0.256], [0.113, 0.284], [0.099, 0.32], [0.082, 0.36], [0.062, 0.392], [0.036, 0.386]].map(p => new THREE.Vector2(...p))).getPoints(60), 0.0012), paint(M('gloss', '#2b1712')), 0, 0, F);
  // ブリッジ
  g.add(slabOf('bridge', new THREE.SplineCurve([[-0.082, 0.142], [-0.05, 0.146], [-0.03, 0.135], [0, 0.133], [0.03, 0.135], [0.05, 0.146], [0.082, 0.142], [0.084, 0.158], [0.05, 0.166], [0.03, 0.173], [-0.03, 0.173], [-0.05, 0.166], [-0.084, 0.158], [-0.082, 0.142]].map(p => new THREE.Vector2(...p))).getPoints(70), 0.0075), paint(EBONY), 0, 0, F);
  g.box(0.074, 0.003, 0.006, 0, SADDLE - 0.0015, F + 0.0095, IVORY, 0.001).rotation.z = 0.03;
  // ネックと指板
  g.add(cached(geoCache, 'gneck', () => { const q = new THREE.CylinderGeometry(0.0215, 0.0275, 0.4, 28, 1, true, Math.PI / 2, Math.PI); q.scale(1, 1, 0.85); alongGrain(q); return q; }), varnish(k.c2), 0, 0.67, F + 0.0025);
  g.add(cached(geoCache, 'gheel', () => { const s = new THREE.Shape(new THREE.SplineCurve([[-0.044, 0.49], [-0.04, 0.507], [-0.008, 0.517], [0.02, 0.54], [0.0345, 0.585], [0.0375, 0.62], [0.053, 0.62]].map(p => new THREE.Vector2(...p))).getPoints(40)); s.lineTo(0.053, 0.49); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: 0.032, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.007, bevelSegments: 4 }); q.translate(0, 0, -0.016); q.rotateY(-Math.PI / 2); return alongGrain(q); }), varnish(k.c2), 0, 0, 0);
  g.add(slabOf('board', [[-0.0285, HOLE + 0.053], [0.0285, HOLE + 0.053], [0.0218, NUT], [-0.0218, NUT]], 0.007), paint(EBONY), 0, 0, F + 0.0025);
  const half = y => 0.0285 - (y - HOLE - 0.053) / (NUT - HOLE - 0.053) * 0.0067, fretY = n => SADDLE + L * Math.pow(2, -n / 12);
  for (let n = 1; n <= 18; n++) g.box(+(half(fretY(n)) * 2 - 0.001).toFixed(4), 0.0016, 0.0016, 0, fretY(n), fz + 0.0004, STEEL, 0.0004);
  for (const n of [3, 5, 7, 9, 12, 15]) for (const x of n === 12 ? [-0.0105, 0.0105] : [0]) g.disc(0.0031, 0.0006, x, (fretY(n) + fretY(n - 1)) / 2, fz + 0.0002, IVORY);
  g.box(0.0436, 0.0045, 0.0105, 0, NUT, F + 0.0065, IVORY, 0.001);
  // ヘッドと糸巻き
  const h = g.sub(0, NUT + 0.003, F + 0.0005, -0.22); h.add(slabOf('head', [[-0.0225, 0], [0.0225, 0], [0.0265, 0.022], [0.036, 0.04], [0.0385, 0.165], [0.03, 0.176], [0.012, 0.172], [0, 0.179], [-0.012, 0.172], [-0.03, 0.176], [-0.0385, 0.165], [-0.036, 0.04], [-0.0265, 0.022]], 0.013), varnish(k.c2), 0, 0, -0.011);
  h.add(slabOf('headface', [[-0.0215, 0.004], [0.0215, 0.004], [0.0255, 0.023], [0.035, 0.041], [0.0373, 0.164], [0.0295, 0.1745], [0.012, 0.1705], [0, 0.1772], [-0.012, 0.1705], [-0.0295, 0.1745], [-0.0373, 0.164], [-0.035, 0.041], [-0.0255, 0.023]], 0.0012), varnish(EBONY), 0, 0, 0.002);
  const posts = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 0.056 + i * 0.041; h.disc(0.0062, 0.002, s * 0.0235, y, 0.0042, STEEL); h.disc(0.0031, 0.017, s * 0.0235, y, 0.0105, STEEL); h.box(0.016, 0.02, 0.009, s * 0.027, y - 0.01, -0.0145, STEEL, 0.003); h.rod([s * 0.03, y, -0.0145], [s * 0.05, y, -0.0145], 0.0022, STEEL); h.ball(0.0085, s * 0.0545, y, -0.0145, IVORY, 0.75, 1, 0.5); posts.push([s, y, i]); }
  // 弦。左右とも、外側の弦が手前の糸巻きへ
  h.g.updateMatrix(); for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, o = i < 3 ? i : 5 - i, x = (i - 2.5), r = 0.0011 - i * 0.0001, col = i < 4 ? M('metal', '#b98a55') : STEEL, p = V3(s * 0.0205, 0.056 + o * 0.041, 0.0135).applyMatrix4(h.g.matrix);
    const b = [x * 0.0107, SADDLE - 0.0135, F + 0.0085], a = [x * 0.0106, SADDLE, F + 0.0135], n = [x * 0.0072, NUT + 0.002, F + 0.0128]; g.rod(b, a, r, col); g.rod(a, n, r, col); g.rod(n, [p.x, p.y, p.z], r, col); g.ball(0.0034, b[0], b[1], F + 0.0082, i % 2 ? IVORY : IVORY, 1, 1, 0.8); }
  // 木のスタンド
  const w = EBONY; for (const s of [-1, 1]) { k.rod([s * 0.165, 0.0125, -0.005], [s * 0.026, 0.64, -0.142], 0.0105, w); k.rod([s * 0.165, 0.0125, -0.02], [s * 0.165, 0.0125, 0.135], 0.0105, w); k.ball(0.0125, s * 0.165, 0.0125, 0.137, IRON); k.rod([s * 0.141, 0.12, -0.03], [s * 0.141, 0.134, 0.112], 0.0085, w); k.rod([s * 0.141, 0.13, 0.108], [s * 0.141, 0.168, 0.12], 0.0085, IRON); }
  k.rod([-0.141, 0.12, -0.03], [0.141, 0.12, -0.03], 0.0075, w); k.rod([0, 0.62, -0.142], [0, 0.0125, -0.178], 0.0105, w); k.ball(0.0125, 0, 0.0125, -0.178, IRON); k.box(0.078, 0.034, 0.026, 0, 0.622, -0.142, w, 0.008);
}

ART.dial = (x, w, h) => { // ラジオの目もり
  const c = w / 2; x.fillStyle = '#f1e6cc'; x.fillRect(0, 0, w, h); x.translate(c, c); const ring = (r, t, col) => { x.strokeStyle = col; x.lineWidth = t; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }; ring(c * 0.93, 3, '#3a2a20'); ring(c * 0.5, 2, '#3a2a20'); x.textAlign = 'center'; x.textBaseline = 'middle';
  const mark = (a, r1, r2, t, col) => { x.strokeStyle = col; x.lineWidth = t; x.beginPath(); x.moveTo(Math.sin(a) * r1, -Math.cos(a) * r1); x.lineTo(Math.sin(a) * r2, -Math.cos(a) * r2); x.stroke(); };
  for (let i = 0; i <= 60; i++) { const a = -2.3 + i * 4.6 / 60; mark(a, c * (i % 10 ? i % 5 ? 0.86 : 0.82 : 0.78), c * 0.93, i % 10 ? 3 : 6, '#3a2a20'); mark(a, c * 0.5, c * (i % 5 ? 0.54 : 0.58), 3, '#a8372c'); }
  [76, 78, 80, 83, 86, 88, 90].forEach((n, i) => { const a = -2.3 + i * 4.6 / 6; x.fillStyle = '#3a2a20'; x.font = `700 ${w * 0.068}px Arial, sans-serif`; x.fillText(n, Math.sin(a) * c * 0.68, -Math.cos(a) * c * 0.68); });
  x.fillStyle = '#3a2a20'; x.font = `700 ${w * 0.055}px Arial, sans-serif`; x.fillText('FM', 0, c * 0.7); x.fillStyle = '#a8372c'; x.fillText('AM', 0, c * 0.36);
};
function woodRadio(k) {
  const W = 0.37, H = 0.2, D = 0.15, y0 = 0.018, z = D / 2, brass = BRASS;
  for (const x of [-0.14, 0.14]) for (const q of [-0.045, 0.045]) k.cyl(0.011, 0.008, 0.02, x, 0, q, brass);
  k.box(W, H, D, 0, y0, 0, k.c, 0.026).material = varnish(k.c);
  // 前面: 金の細いふち、布、木の格子
  k.box(0.336, 0.166, 0.004, 0, y0 + 0.017, z - 0.0005, brass, 0.0018); k.box(0.33, 0.16, 0.004, 0, y0 + 0.02, z + 0.0006, M('matte', '#e6dcc4'), 0.0015);
  k.box(0.192, 0.15, 0.004, -0.064, y0 + 0.025, z + 0.0018, k.c2, 0.0015); for (let i = 0; i < 11; i++) k.box(0.0062, 0.15, 0.007, -0.151 + i * 0.0174, y0 + 0.025, z + 0.0045, k.c, 0.0018); k.box(0.003, 0.152, 0.006, 0.036, y0 + 0.024, z + 0.003, brass, 0.001);
  // 目もり盤と針
  const dx = 0.1005, dy = y0 + 0.118, dz = z + 0.0028; k.disc(0.0505, 0.006, dx, dy, dz + 0.001, brass); k.add(cached(geoCache, 'rdial', () => new THREE.CircleGeometry(0.047, 64)), picturePaint('rdial', 512, 512, ART.dial, { roughness: 0.55 }), dx, dy, dz + 0.0042).castShadow = false;
  const a = 0.75; k.rod([dx - Math.sin(a) * 0.012, dy - Math.cos(a) * 0.012, dz + 0.0062], [dx + Math.sin(a) * 0.041, dy + Math.cos(a) * 0.041, dz + 0.0062], 0.0009, M('gloss', '#c2402f')); knob(k, dx, dy, dz + 0.004, 0.0105);
  // 下のつまみ2つと、小さな切りかえ
  for (const s of [-1, 1]) knob(k, dx + s * 0.031, y0 + 0.0445, z + 0.0026, 0.0125); k.box(0.005, 0.017, 0.003, dx, y0 + 0.036, z + 0.003, IRON, 0.001); k.box(0.0036, 0.0065, 0.008, dx, y0 + 0.0445, z + 0.005, brass, 0.001);
  k.box(0.31, 0.15, 0.004, 0, y0 + 0.025, -z - 0.0004, M('matte', '#3a2c24'), 0.0015); for (let i = 0; i < 9; i++) k.box(0.2, 0.004, 0.002, 0, y0 + 0.06 + i * 0.01, -z - 0.0024, IRON, 0.0005); // うら板
  // 革の持ち手とアンテナ
  k.tube([[-0.092, y0 + H - 0.001, 0], [-0.088, y0 + H + 0.017, 0], [-0.045, y0 + H + 0.027, 0], [0.045, y0 + H + 0.027, 0], [0.088, y0 + H + 0.017, 0], [0.092, y0 + H - 0.001, 0]], 0.0052, M('leather', '#5a3322')); for (const s of [-1, 1]) k.cyl(0.0095, 0.011, 0.007, s * 0.092, y0 + H - 0.001, 0, brass);
  k.ball(0.0075, 0.155, y0 + H + 0.001, -0.052, STEEL); k.rod([0.155, y0 + H + 0.001, -0.052], [0.112, y0 + H + 0.11, -0.056], 0.0022, STEEL); k.rod([0.112, y0 + H + 0.11, -0.056], [0.078, y0 + H + 0.196, -0.059], 0.0014, STEEL); k.ball(0.0034, 0.078, y0 + H + 0.196, -0.059, STEEL);
}
// ぎざぎざのついた金色のつまみ
function knob(k, x, y, z, r) {
  k.disc(r * 1.12, 0.002, x, y, z + 0.001, IRON); k.add(cached(geoCache, 'knob' + r, () => { const s = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * 6.2832, q = r * (i % 4 < 2 ? 1 : 0.94); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0012, bevelSegments: 2 }); }), paint(BRASS), x, y, z + 0.002); k.disc(r * 0.72, 0.001, x, y, z + 0.0115, M('metal', '#dcc08a')); k.box(0.0012, r * 0.6, 0.001, x, y + r * 0.12, z + 0.012, IRON, 0.0003);
}
joinCatalog({
  aguitar: { group: 'small', name: 'アコースティックギター', w: 0.45, d: 0.4, h: 1.16, hit: true, m: 'wood', rc: '#d3a064', two: ['表の板', '横とネック', MAHOGANY, WOOD], build: guitar },
}, 'modern');
joinCatalog({
  wradio: { group: 'tech', name: '木のラジオ', small: true, w: 0.38, d: 0.17, h: 0.25, m: 'wood', rc: '#7a4a30', two: ['箱', 'スピーカーの布', M('fabric', '#c9b58c'), FABRIC], build: woodRadio },
}, 'retro');
