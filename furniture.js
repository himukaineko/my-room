// 家具カタログ。1単位 = 1m。家具の正面は +z を向く。
// 床に置く物: w(幅) d(奥行) h(高さ)、原点は床の中心。
// 壁に付ける物: wall:true、原点は背面の中心。y は取り付け高さ(中心)。
// top:  上に小物を置ける高さ / small: 小物(家具の上に置ける) / rug: 敷物(重なってよい) / light: 明かり
const FABRIC = ['#e8694a', '#f2b33d', '#5fa777', '#4c8fb8', '#7b6bb5', '#e79bb0', '#f4efe6', '#4a4653'];
const WOOD = ['#c98f5a', '#e6c79c', '#8a5638', '#f3eee4', '#4b4049', '#7fa99b', '#d9795d', '#6f8fb0'];
const OAK = '#c98f5a', WHITE = '#f7f3ec', DARK = '#3f3a45', LEAF = '#4f9a63', POT = '#d9795d';

// true のとき、同じ家具をリアルな素材で組み立てる(materials.js)
let REAL = false;
const geoCache = {}, matCache = {};
const cached = (store, key, make) => store[key] || (store[key] = make());

function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  return cached(geoCache, ['b', w, h, d, r].map(v => +v.toFixed?.(4) || v).join(), () => {
    const seg = 5, half = 0.5 / seg, g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg);
    const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      q.set(v.x - Math.sign(v.x) * half, v.y - Math.sign(v.y) * half, v.z - Math.sign(v.z) * half).normalize();
      p.setXYZ(i, (w / 2 - r) * Math.sign(v.x) + q.x * r, (h / 2 - r) * Math.sign(v.y) + q.y * r, (d / 2 - r) * Math.sign(v.z) + q.z * r);
      n.setXYZ(i, q.x, q.y, q.z);
    }
    return meterUV(g, 36);
  });
}
// 模様が実寸で乗るように、面ごとに UV をメートルで振り直す。木目は長い方向に流れる
function meterUV(g, perFace) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; g.computeBoundingBox();
  const s = g.boundingBox.getSize(new THREE.Vector3()).toArray(), off = (s[0] * 7.3 + s[1] * 3.1 + s[2] * 5.7) % 1;
  for (let i = 0; i < p.count; i++) {
    let ax; if (perFace) ax = Math.floor(i / perFace) >> 1; else { const a = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs); ax = a.indexOf(Math.max(...a)); }
    const [a, b] = [0, 1, 2].filter(k => k !== ax).sort((j, k) => s[k] - s[j]), at = [p.getX(i), p.getY(i), p.getZ(i)];
    uv.setXY(i, at[a] + off, at[b] + off * 0.7 + ax * 0.23);
  }
  return g;
}
// 手持ちの画像も素材として使える。種類の名前の代わりに 'img|写真の番号|1枚の幅(m)|つなぎ目を反転するか' と書く
const imgOf = m => { const q = typeof m === 'string' && /^img\|((?:l:)?[\w-]{1,80})\|(\d{1,2}(?:\.\d{1,3})?)\|([01])$/.exec(m); return q && +q[2] >= 0.05 && +q[2] <= 8 ? { id: q[1], size: +q[2], flip: q[3] === '1' } : null; };
const imgKind = (id, size, flip) => ['img', id, +size.toFixed(3), flip ? 1 : 0].join('|');
const imgBase = {};
// 画像の模様。まだ読み込めていなければ null。大きさだけ違う物は、同じ画像を使い回す
function imgMap(m, y = 0.5) {
  const q = imgOf(m), img = getPhoto(q.id).img; if (!img) return null;
  const base = cached(imgBase, q.id, () => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }), t = base.clone(), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  t.wrapS = t.wrapT = q.flip ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.repeat.set(1 / q.size, w / h / q.size); t.offset.set(0.5, y); t.needsUpdate = true; return t;
}
function imgPaint({ m, c, e }, glow) {
  if (!getPhoto(imgOf(m).id).img) return glow ? glowPaint(hexOf(c)) : paint(REAL ? { m: 'matte', c } : c);
  return cached(matCache, ['img', m, e, glow, REAL].join(), () => {
    const map = imgMap(m), mat = glow ? new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map, roughness: 0.85 });
    if (e) { mat.emissive.set('#ffd9a0'); mat.emissiveIntensity = e; mat.side = THREE.DoubleSide; dress(mat, '', e); }
    mat.userData = { env: 1, img: true }; if (REAL && !glow) { mat.envMapIntensity = envPower; realMats.push(mat); } return mat;
  });
}
// 画像がどの面でも正しい向きに見えるように、面の向きごとに貼りなおす
function imgUV(g) {
  const list = [], box = new THREE.Box3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), made = []; g.updateMatrixWorld(true);
  g.traverse(o => { if (o.isMesh && o.material.userData?.img && !o.geometry.userData.flat) list.push(o); }); if (!list.length) return made;
  for (const o of list) box.expandByObject(o); const mid = box.getCenter(new THREE.Vector3());
  for (const o of list) {
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), p = q.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) {
      const v = [a, b, c]; v.forEach((s, k) => s.fromBufferAttribute(p, i + k).applyMatrix4(o.matrixWorld).sub(mid)); n.copy(b).sub(a).cross(new THREE.Vector3().copy(c).sub(a));
      const x = Math.abs(n.x), y = Math.abs(n.y), z = Math.abs(n.z);
      v.forEach((s, k) => { const [s0, s1] = y > x && y > z ? [s.x, n.y > 0 ? -s.z : s.z] : x > z ? [n.x > 0 ? -s.z : s.z, s.y] : [n.z > 0 ? s.x : -s.x, s.y]; uv[(i + k) * 2] = s0; uv[(i + k) * 2 + 1] = s1; });
    }
    q.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.geometry = q; made.push(q);
  }
  return made;
}
const hexOf = col => col.c || col;
const paint = col => imgOf(col.m) ? imgPaint(col) : REAL ? realPaint(realOf(col)) : cached(matCache, hexOf(col), () => new THREE.MeshStandardMaterial({ color: hexOf(col), roughness: 0.85 }));
const glowPaint = (col, power = 1) => imgOf(col.m) ? imgPaint(col, true) : cached(matCache, 'glow' + hexOf(col) + power, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(hexOf(col)).multiplyScalar(power), side: THREE.DoubleSide }));
const shade = (col, l) => { if (REAL) col = realOf(col); const c = '#' + new THREE.Color(hexOf(col)).offsetHSL(0, 0, REAL ? l * 0.5 : l).getHexString(); return col.m ? { m: col.m, c } : c; };
// 本の並びなどを毎回同じにするための疑似乱数
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// 家具を組み立てる道具。y はすべて部品の下端の高さ
class Kit {
  constructor(group, color, lit, second, third) { this.g = group; this.c = color; this.lit = lit; this.c2 = second; this.c3 = third; }
  add(geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial;
    this.g.add(m);
    return m;
  }
  box(w, h, d, x, y, z, col = this.c, r = 0.02) { return this.add(roundBox(w, h, d, r), paint(col), x, y + h / 2, z); }
  cyl(rt, rb, h, x, y, z, col = this.c) {
    return this.add(cached(geoCache, ['c', rt, rb, h, REAL].join(), () => {
      const g = new THREE.CylinderGeometry(rt, rb, h, REAL ? 48 : 28), uv = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < uv.count; i++) Math.abs(n.getY(i)) > 0.95 ? uv.setXY(i, p.getX(i), p.getZ(i)) : uv.setXY(i, p.getY(i), uv.getX(i) * 6.283 * Math.max(rt, rb));
      return g;
    }), paint(col), x, y + h / 2, z);
  }
  ball(r, x, y, z, col = this.c, sx = 1, sy = 1, sz = 1) {
    const m = this.add(cached(geoCache, 's' + r, () => {
      const g = new THREE.SphereGeometry(r, 32, 22), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.283 * r, uv.getY(i) * 3.142 * r); return g;
    }), paint(col), x, y, z);
    m.scale.set(sx, sy, sz);
    return m;
  }
  legs(w, d, h, col, t = 0.05) {
    for (const x of [-1, 1]) for (const z of [-1, 1]) this.box(t, h, t, x * (w / 2 - t), 0, z * (d / 2 - t), col, 0.012);
  }
  glow(mesh, on = '#ffe3a1', power = 1.5) { if (this.lit) { mesh.material = glowPaint(on, REAL ? power : 1); mesh.castShadow = mesh.receiveShadow = false; } return mesh; }
  books(x0, x1, y, z, maxH, seed) {
    const cols = ['#e8694a', '#f2b33d', '#4c8fb8', '#f4efe6', '#5fa777', '#7b6bb5', '#e79bb0'];
    for (let x = x0, i = seed; x < x1 - 0.05; i++) {
      const w = 0.025 + rnd(i) * 0.03, h = maxH * (0.62 + rnd(i + 50) * 0.33);
      const n = Math.floor(rnd(i + 99) * 7); if (rnd(i + 9) > 0.12) this.box(w, h, 0.17, x + w / 2, y, z, this.f(cols[n], n), 0.005);
      x += w + 0.004;
    }
  }
  leaves(n, y, len, spread, col = LEAF) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, tilt = spread * (0.35 + 0.65 * (i / n)), l = len * (1 - 0.35 * i / n);
      const p = new THREE.Group();
      const m = new THREE.Mesh(cached(geoCache, 'leaf', () => new THREE.SphereGeometry(1, 12, 10)), paint(i % 3 ? col : shade(col, 0.07)));
      m.scale.set(l * 0.24, l / 2, l * 0.05); m.position.y = l / 2; m.castShadow = true;
      p.add(m); p.position.y = y; p.rotation.set(0, a, 0); p.rotateX(tilt);
      this.g.add(p);
    }
  }
}

function bed(k, w, pillows) {
  k.box(w, 0.2, 2, 0, 0.08, 0, k.c2, 0.03);
  k.legs(w, 1.96, 0.1, shade(k.c2, -0.12), 0.07);
  k.box(w, 0.85, 0.08, 0, 0, -0.96, k.c2, 0.035);
  k.box(w - 0.06, 0.2, 1.88, 0, 0.26, 0.03, k.c3, 0.07);
  k.box(w - 0.01, 0.21, 1.25, 0, 0.285, 0.36, k.c, 0.08);
  k.box(w, 0.215, 0.2, 0, 0.288, -0.22, shade(k.c, 0.1), 0.07);
  for (const x of pillows) k.box(0.52, 0.14, 0.34, x, 0.44, -0.68, shade(k.c3, 0.03), 0.07);
}
function sofa(k, w, seats) {
  const inner = w - 0.32;
  k.legs(w - 0.1, 0.75, 0.12, k.c2);
  k.box(w, 0.2, 0.82, 0, 0.1, 0, shade(k.c, -0.05), 0.05);
  k.box(w - 0.08, 0.62, 0.24, 0, 0.16, -0.29, k.c, 0.09);
  for (const s of [-1, 1]) k.box(0.17, 0.46, 0.82, s * (w / 2 - 0.085), 0.12, 0, k.c, 0.07);
  for (let i = 0; i < seats; i++) k.box(inner / seats - 0.01, 0.17, 0.58, -inner / 2 + inner / seats * (i + 0.5), 0.28, 0.1, shade(k.c, 0.05), 0.06);
}
function windowFrame(k, w, h) {
  if (REAL) outdoors(k, w, h); else k.add(skyPane(w, h), SKY, 0, 0, 0.02);
  for (const s of [-1, 1]) { k.box(w, 0.06, 0.07, 0, s * (h / 2 - 0.03) - 0.03, 0.035, WHITE, 0.012); k.box(0.06, h, 0.07, s * (w / 2 - 0.03), -h / 2, 0.035, WHITE, 0.012); }
  k.box(0.035, h - 0.06, 0.05, 0, -h / 2 + 0.03, 0.035, WHITE, 0.01);
  k.box(w - 0.06, 0.035, 0.05, 0, -0.017, 0.035, WHITE, 0.01);
  k.cyl(0.014, 0.014, w + 0.2, 0, 0, 0.12, OAK).rotation.z = Math.PI / 2;
  const rod = k.g.children[k.g.children.length - 1]; rod.position.y = h / 2 + 0.08;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.075, h + 0.2, 0.06, s * (w / 2 + 0.06 - i * 0.062), -h / 2 - 0.12, 0.1 + (i % 2) * 0.02, i % 2 ? k.c : shade(k.c, 0.04), 0.03);
}
// 窓の外の空(時間帯で絵が変わる。game.js が描く)
const SKY = new THREE.MeshBasicMaterial({ color: '#ffffff' });

const GROUPS = [['rest', 'ねる・くつろぐ'], ['desk', 'つくえ・いす'], ['store', 'しまう'], ['light', 'あかり'], ['tech', 'テレビ・家電'], ['small', '小物・植物'], ['season', '季節'], ['rug', 'ラグ'], ['wall', 'ドア・窓・かべ']];

const CATALOG = {
  bed: { two: ['ふとん', 'フレーム', OAK, WOOD], three: ['シーツ', WHITE, FABRIC], group: 'rest', name: 'シングルベッド', w: 1, d: 2, h: 0.9, top: 0.5, pal: FABRIC, build: k => bed(k, 1, [0]) },
  dbed: { two: ['ふとん', 'フレーム', OAK, WOOD], three: ['シーツ', WHITE, FABRIC], group: 'rest', name: 'ダブルベッド', w: 1.5, d: 2, h: 0.9, top: 0.5, pal: FABRIC, build: k => bed(k, 1.5, [-0.35, 0.35]) },
  sofa: { two: ['クッション', 'あし', OAK, WOOD], group: 'rest', name: 'ソファ', w: 1.75, d: 0.85, h: 0.8, pal: FABRIC, build: k => sofa(k, 1.75, 2) },
  armchair: { two: ['クッション', 'あし', OAK, WOOD], group: 'rest', name: 'ひとりがけソファ', w: 0.9, d: 0.85, h: 0.8, pal: FABRIC, build: k => sofa(k, 0.9, 1) },
  bean: { group: 'rest', name: 'ビーズクッション', w: 0.75, d: 0.75, h: 0.55, pal: FABRIC, build: k => { k.ball(0.37, 0, 0.2, 0, k.c, 1, 0.56, 1); k.ball(0.28, 0, 0.33, -0.08, shade(k.c, 0.03), 1, 0.75, 0.85); } },
  floorcushion: { group: 'rest', name: 'ざぶとん', w: 0.55, d: 0.55, h: 0.1, pal: FABRIC, build: k => { k.box(0.52, 0.1, 0.52, 0, 0, 0, k.c, 0.05); k.ball(0.02, 0, 0.1, 0, WHITE); } },

  desk: { group: 'desk', name: 'つくえ', w: 1.25, d: 0.6, h: 0.72, top: 0.72, pal: WOOD, build: k => { k.legs(1.25, 0.6, 0.68, shade(k.c, -0.08)); k.box(1.25, 0.05, 0.6, 0, 0.67, 0); k.box(0.38, 0.32, 0.5, 0.38, 0.35, 0, shade(k.c, 0.05)); for (const y of [0.4, 0.55]) k.ball(0.018, 0.38, y, 0.26, DARK); } },
  low: { group: 'desk', name: 'ローテーブル', w: 1, d: 0.6, h: 0.36, top: 0.36, pal: WOOD, build: k => { k.legs(0.94, 0.54, 0.33, shade(k.c, -0.08), 0.055); k.box(1, 0.05, 0.6, 0, 0.31, 0, k.c, 0.025); } },
  round: { group: 'desk', name: 'まるテーブル', w: 1, d: 1, h: 0.7, top: 0.7, pal: WOOD, build: k => { k.cyl(0.5, 0.48, 0.05, 0, 0.65, 0); k.cyl(0.05, 0.06, 0.63, 0, 0.03, 0, shade(k.c, -0.08)); k.cyl(0.1, 0.28, 0.05, 0, 0, 0, shade(k.c, -0.08)); } },
  kotatsu: { two: ['ふとん', '天板', OAK, WOOD], group: 'desk', name: 'こたつ', w: 1.5, d: 1.5, h: 0.42, top: 0.42, pal: FABRIC, build: k => { k.box(1.48, 0.1, 1.48, 0, 0, 0, k.c, 0.05); k.box(1.2, 0.2, 1.2, 0, 0.05, 0, shade(k.c, 0.02), 0.09); k.box(0.95, 0.3, 0.95, 0, 0.07, 0, shade(k.c, 0.05), 0.06); k.box(0.92, 0.05, 0.92, 0, 0.37, 0, k.c2, 0.025); } },
  chair: { group: 'desk', name: 'いす', w: 0.5, d: 0.5, h: 0.88, pal: WOOD, build: k => { k.legs(0.44, 0.44, 0.44, shade(k.c, -0.08), 0.042); k.box(0.45, 0.05, 0.45, 0, 0.42, 0, k.c, 0.025); for (const x of [-0.18, 0.18]) k.box(0.04, 0.42, 0.04, x, 0.45, -0.19, shade(k.c, -0.08), 0.015); k.box(0.44, 0.2, 0.045, 0, 0.68, -0.19, k.c, 0.022); } },
  stool: { two: ['座面', 'あし', OAK, WOOD], group: 'desk', name: 'スツール', w: 0.4, d: 0.4, h: 0.45, top: 0.45, pal: FABRIC, build: k => { k.legs(0.33, 0.33, 0.38, k.c2, 0.04); k.cyl(0.19, 0.19, 0.09, 0, 0.36, 0); } },

  shelf: { fill: '中身', group: 'store', name: '本棚', w: 0.8, d: 0.3, h: 1.8, top: 1.8, pal: WOOD, build: k => { for (const x of [-0.385, 0.385]) k.box(0.03, 1.8, 0.3, x, 0, 0, k.c, 0.008); k.box(0.76, 1.76, 0.015, 0, 0.02, -0.14, shade(k.c, -0.06), 0.004); for (let i = 0; i < 6; i++) k.box(0.76, 0.03, 0.28, 0, i * 0.354, 0, k.c, 0.006); for (let i = 0; i < 5; i++) { const y = 0.03 + i * 0.354; if (i === 2) { k.books(-0.36, 0, y, 0.01, 0.3, 70); k.cyl(0.06, 0.045, 0.09, 0.2, y, 0.02, k.f(POT, 0)); k.ball(0.08, 0.2, y + 0.14, 0.02, LEAF); } else if (i === 0) { for (const x of [-0.19, 0.19]) k.box(0.34, 0.24, 0.24, x, y, 0.01, k.f('#e6c79c', x > 0 ? 1 : 2), 0.02); } else k.books(-0.36, i === 4 ? 0.12 : 0.36, y, 0.01, 0.3, i * 31); } } },
  lowshelf: { fill: '中身', group: 'store', name: 'ローシェルフ', w: 1, d: 0.4, h: 0.6, top: 0.6, pal: WOOD, build: k => { for (const x of [-0.485, 0, 0.485]) k.box(0.03, 0.57, 0.38, x, 0, 0, k.c, 0.008); k.box(1, 0.035, 0.4, 0, 0.565, 0, k.c, 0.01); for (const y of [0.02, 0.29]) k.box(0.96, 0.025, 0.37, 0, y, 0, k.c, 0.006); k.box(0.96, 0.55, 0.015, 0, 0.02, -0.18, shade(k.c, -0.06), 0.004); k.books(-0.46, -0.04, 0.315, 0.04, 0.24, 7); k.box(0.42, 0.21, 0.32, 0.24, 0.045, 0.02, k.f('#e79bb0', 0), 0.02); k.box(0.42, 0.21, 0.32, -0.24, 0.045, 0.02, k.f('#f4efe6', 1), 0.02); k.books(0.03, 0.3, 0.315, 0.04, 0.22, 44); } },
  chest: { group: 'store', name: 'チェスト', w: 0.75, d: 0.45, h: 0.9, top: 0.9, pal: WOOD, build: k => { k.legs(0.7, 0.4, 0.1, shade(k.c, -0.12)); k.box(0.75, 0.82, 0.43, 0, 0.08, -0.01, k.c, 0.02); for (let i = 0; i < 4; i++) { k.box(0.68, 0.17, 0.03, 0, 0.115 + i * 0.193, 0.205, shade(k.c, 0.06), 0.012); for (const x of [-0.17, 0.17]) k.ball(0.016, x, 0.2 + i * 0.193, 0.225, DARK); } } },
  wardrobe: { group: 'store', name: 'ワードローブ', w: 1, d: 0.55, h: 1.9, top: 1.9, pal: WOOD, build: k => { k.box(1, 1.9, 0.52, 0, 0, -0.015, k.c, 0.025); for (const s of [-1, 1]) { k.box(0.46, 1.45, 0.03, s * 0.24, 0.4, 0.25, shade(k.c, 0.06), 0.012); k.box(0.018, 0.2, 0.03, s * 0.05, 1.05, 0.262, DARK, 0.008); } k.box(0.94, 0.28, 0.03, 0, 0.07, 0.25, shade(k.c, 0.06), 0.012); k.box(0.2, 0.018, 0.03, 0, 0.21, 0.262, DARK, 0.008); } },
  fridge: { group: 'store', name: '冷蔵庫', w: 0.6, d: 0.6, h: 1.5, top: 1.5, pal: FABRIC, build: k => { k.box(0.58, 1.48, 0.52, 0, 0.02, -0.03, shade(k.c, -0.05), 0.05); k.box(0.58, 0.96, 0.08, 0, 0.03, 0.25, k.c, 0.035); k.box(0.58, 0.48, 0.08, 0, 1.01, 0.25, k.c, 0.035); for (const [y, h] of [[0.68, 0.24], [1.06, 0.16]]) k.box(0.025, h, 0.035, -0.22, y, 0.3, WHITE, 0.01); } },
  kitchen: { two: ['扉', '天板', WHITE, WOOD], group: 'store', name: 'キッチン', w: 1.75, d: 0.6, h: 0.88, top: 0.88, pal: FABRIC, build: k => { k.box(1.73, 0.8, 0.55, 0, 0.04, -0.02, k.c, 0.02); k.box(1.75, 0.05, 0.6, 0, 0.83, 0, k.c2, 0.015); for (let i = 0; i < 4; i++) { k.box(0.4, 0.68, 0.025, -0.645 + i * 0.43, 0.1, 0.262, shade(k.c, 0.05), 0.01); k.box(0.14, 0.018, 0.03, -0.645 + i * 0.43, 0.7, 0.28, DARK, 0.007); } k.box(0.52, 0.012, 0.36, -0.5, 0.875, 0, '#9fb0b8', 0.005); k.cyl(0.016, 0.016, 0.24, -0.5, 0.88, -0.22, '#8b99a0'); k.box(0.028, 0.028, 0.17, -0.5, 1.1, -0.15, '#8b99a0', 0.01); k.box(0.56, 0.014, 0.42, 0.5, 0.876, 0, DARK, 0.006); for (const x of [0.36, 0.64]) k.cyl(0.09, 0.09, 0.012, x, 0.888, 0, '#8a8590'); } },

  floorlamp: { two: ['かさ', 'あし', DARK, WOOD], group: 'light', name: 'フロアランプ', w: 0.4, d: 0.4, h: 1.55, hit: true, light: [1.3, 3.6], pal: FABRIC, build: k => { k.cyl(0.14, 0.15, 0.03, 0, 0, 0, k.c2); k.cyl(0.014, 0.014, 1.25, 0, 0.02, 0, k.c2); k.glow(k.cyl(0.13, 0.2, 0.28, 0, 1.22, 0), shade(k.c, 0.12)); } },
  desklamp: { two: ['かさ', 'あし', DARK, WOOD], group: 'light', name: 'デスクランプ', small: true, w: 0.22, d: 0.22, h: 0.42, hit: true, light: [0.4, 1.6], pal: FABRIC, build: k => { k.cyl(0.075, 0.08, 0.025, 0, 0, 0, k.c2); k.cyl(0.01, 0.01, 0.26, 0, 0.02, 0, k.c2); k.glow(k.cyl(0.065, 0.11, 0.14, 0, 0.26, 0), shade(k.c, 0.12)); } },
  moon: { two: ['月', '台', OAK, WOOD], group: 'light', name: '月のランプ', small: true, w: 0.25, d: 0.25, h: 0.28, light: [0.3, 1.8], pal: ['#ffe9b0', '#ffd0c2', '#cfe6ff', '#e2d3ff'], build: k => { k.cyl(0.07, 0.08, 0.04, 0, 0, 0, k.c2); k.glow(k.ball(0.115, 0, 0.145, 0), k.c); } },
  andon: { two: ['紙', 'わく', '#5a3b2e', WOOD], group: 'light', name: 'あんどん', w: 0.35, d: 0.35, h: 0.7, light: [0.55, 3], pal: ['#fff0cf', '#ffd9c2', '#dfeedd'], build: k => { k.box(0.35, 0.04, 0.35, 0, 0, 0, k.c2, 0.01); k.box(0.35, 0.04, 0.35, 0, 0.66, 0, k.c2, 0.01); k.glow(k.box(0.28, 0.62, 0.28, 0, 0.04, 0, k.c, 0.01), k.c); for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.025, 0.66, 0.025, x * 0.15, 0.02, z * 0.15, k.c2, 0.006); for (const y of [0.24, 0.45]) k.box(0.3, 0.012, 0.3, 0, y, 0, k.c2, 0.003); } },
  garland: { group: 'light', name: 'ガーランドライト', wall: true, w: 1.75, h: 0.35, d: 0.08, y: 2.1, light: [0, 1.6], pal: ['#ffd98a', '#ff9f8a', '#9fd8ff', '#c9b0ff'], build: k => { const at = t => [(t - 0.5) * 1.7, 0.12 - Math.abs(Math.sin(t * Math.PI * 2)) * 0.2]; for (let i = 0; i < 24; i++) { const [x, y] = at(i / 24), [x2, y2] = at((i + 1) / 24), l = Math.hypot(x2 - x, y2 - y); k.box(l, 0.01, 0.01, (x + x2) / 2, (y + y2) / 2, 0.03, DARK, 0.004).rotation.z = Math.atan2(y2 - y, x2 - x); } for (let i = 0; i < 11; i++) { const [x, y] = at((i + 0.5) / 11); k.glow(k.ball(0.032, x, y - 0.04, 0.03, k.c, 1, 1.25, 1), k.c); } } },

  plant: { group: 'small', name: '大きな観葉植物', w: 0.5, d: 0.5, h: 1.2, pal: [POT, WHITE, '#4c8fb8', '#f2b33d', DARK], build: k => { k.cyl(0.18, 0.13, 0.3, 0, 0, 0); k.cyl(0.16, 0.16, 0.01, 0, 0.295, 0, '#5a4034'); k.leaves(13, 0.28, 0.85, 0.85); } },
  cactus: { group: 'small', name: 'サボテン', small: true, w: 0.2, d: 0.2, h: 0.32, pal: [POT, WHITE, '#4c8fb8', '#f2b33d', DARK], build: k => { k.cyl(0.075, 0.055, 0.1, 0, 0, 0); k.ball(0.06, 0, 0.18, 0, LEAF, 1, 1.7, 1); k.ball(0.03, 0.065, 0.2, 0, LEAF, 1, 1.5, 1); k.ball(0.022, 0, 0.285, 0, '#e79bb0'); } },
  sprout: { group: 'small', name: '小さな鉢植え', small: true, w: 0.22, d: 0.22, h: 0.35, pal: [WHITE, POT, '#4c8fb8', '#f2b33d', DARK], build: k => { k.cyl(0.075, 0.055, 0.11, 0, 0, 0); k.leaves(9, 0.1, 0.24, 1); } },
  laptop: { photo: true, group: 'small', name: 'ノートパソコン', small: true, w: 0.36, d: 0.3, h: 0.25, pal: ['#c9ced6', DARK, '#e79bb0', '#7fa99b'], build: k => { k.box(0.34, 0.018, 0.23, 0, 0, 0.03, k.c, 0.008); k.box(0.29, 0.004, 0.11, 0, 0.018, 0, shade(k.c, -0.2), 0.002); const s = k.box(0.34, 0.22, 0.014, 0, 0.012, -0.11, k.c, 0.006); s.rotation.x = -0.2; const p = k.add(cached(geoCache, 'screen', () => new THREE.PlaneGeometry(0.31, 0.19)), k.photo(0.31, 0.19, true) || glowPaint(REAL ? '#8b9196' : '#bfe3f2'), 0, 0.124, -0.099); p.rotation.x = -0.2; } },
  tv: { photo: true, group: 'small', name: 'テレビ', small: true, w: 0.9, d: 0.22, h: 0.6, pal: [DARK, WHITE, '#d9795d'], build: k => { k.box(0.36, 0.02, 0.2, 0, 0, 0, k.c, 0.008); k.box(0.06, 0.08, 0.04, 0, 0.01, 0, k.c, 0.01); k.box(0.9, 0.52, 0.045, 0, 0.07, 0, k.c, 0.018); k.add(cached(geoCache, 'tv', () => new THREE.PlaneGeometry(0.84, 0.46)), telly(k, 0.84, 0.46, 'sea'), 0, 0.33, 0.0235); } },
  stack: { fill: '下の本以外', group: 'small', name: '積んだ本', small: true, w: 0.26, d: 0.2, h: 0.16, pal: FABRIC, build: k => { [k.c, '#f4efe6', '#4c8fb8', '#f2b33d'].forEach((c, i) => { k.box(0.23 - i * 0.012, 0.035, 0.16, 0, i * 0.036, 0, i ? k.f(c, i) : c, 0.006).rotation.y = [0, 0.15, -0.1, 0.25][i]; }); } },
  mug: { group: 'small', name: 'マグカップ', small: true, w: 0.13, d: 0.13, h: 0.1, pal: FABRIC, build: k => { k.cyl(0.042, 0.038, 0.09, 0, 0, 0); k.cyl(0.035, 0.035, 0.003, 0, 0.089, 0, '#6b4230'); k.add(cached(geoCache, 'handle', () => new THREE.TorusGeometry(0.026, 0.008, 8, 18)), paint(k.c), 0.047, 0.046, 0); } },
  bear: { group: 'small', name: 'くまのぬいぐるみ', small: true, w: 0.3, d: 0.3, h: 0.42, pal: ['#b98555', '#f4efe6', '#e79bb0', '#8a5638', '#8fb3cc'], build: k => { const l = shade(k.c, 0.13); k.ball(0.105, 0, 0.11, 0, k.c, 1, 1.05, 0.9); k.ball(0.07, 0, 0.11, 0.045, l, 1, 1, 0.8); k.ball(0.095, 0, 0.275, 0.01); for (const s of [-1, 1]) { k.ball(0.034, s * 0.07, 0.355, 0); k.ball(0.04, s * 0.1, 0.155, 0.04, k.c, 0.8, 1.3, 0.8); k.ball(0.045, s * 0.07, 0.045, 0.1, k.c, 0.9, 0.9, 1.2); k.ball(0.009, s * 0.035, 0.29, 0.1, DARK); } k.ball(0.036, 0, 0.252, 0.085, l, 1, 0.8, 0.8); k.ball(0.011, 0, 0.262, 0.115, DARK); } },
  radio: { group: 'small', name: 'ラジオ', small: true, w: 0.34, d: 0.16, h: 0.22, pal: FABRIC, build: k => { k.box(0.32, 0.19, 0.13, 0, 0, 0, k.c, 0.035); k.cyl(0.06, 0.06, 0.012, -0.075, 0.09, 0.064, WHITE).rotation.x = Math.PI / 2; k.box(0.12, 0.045, 0.01, 0.075, 0.115, 0.063, WHITE, 0.004); for (const x of [0.045, 0.105]) k.ball(0.014, x, 0.065, 0.066, DARK); } },
  guitar: { group: 'small', name: 'ギター', w: 0.45, d: 0.35, h: 1.05, hit: true, pal: WOOD, build: k => { const g = new THREE.Group(), sub = new Kit(g, k.c); for (const [r, y] of [[0.17, 0.2], [0.13, 0.42]]) sub.cyl(r, r, 0.08, 0, y - 0.04, 0).rotation.x = Math.PI / 2; sub.cyl(0.045, 0.045, 0.004, 0, 0.36, 0.041, DARK).rotation.x = Math.PI / 2; sub.box(0.05, 0.5, 0.03, 0, 0.48, 0.03, '#5a3b2e', 0.008); sub.box(0.075, 0.12, 0.03, 0, 0.95, 0.03, '#5a3b2e', 0.012); sub.box(0.1, 0.02, 0.02, 0, 0.16, 0.045, '#5a3b2e', 0.006); g.rotation.x = -0.14; g.position.set(0, 0.03, 0.02); k.g.add(g); k.box(0.3, 0.03, 0.04, 0, 0, 0.12, DARK, 0.01); k.box(0.04, 0.5, 0.03, 0, 0, -0.09, DARK, 0.01); k.box(0.04, 0.03, 0.26, 0, 0, 0, DARK, 0.01); } },

  rug: { group: 'rug', name: '四角いラグ', rug: true, w: 2, d: 1.5, h: 0.02, pal: FABRIC, build: k => { k.box(2, 0.014, 1.5, 0, 0, 0, k.c, 0.007); k.box(1.84, 0.004, 1.34, 0, 0.012, 0, WHITE, 0.002); k.box(1.78, 0.004, 1.28, 0, 0.0145, 0, k.c, 0.002); } },
  bigrug: { group: 'rug', name: '大きなラグ', rug: true, w: 3, d: 2, h: 0.02, pal: FABRIC, build: k => { k.box(3, 0.014, 2, 0, 0, 0, k.c, 0.007); for (let i = 0; i < 5; i++) k.box(0.12, 0.004, 2, -1.2 + i * 0.6, 0.0125, 0, shade(k.c, 0.1), 0.002); } },
  roundrug: { group: 'rug', name: 'まるいラグ', rug: true, w: 1.75, d: 1.75, h: 0.02, pal: FABRIC, build: k => { k.cyl(0.875, 0.875, 0.012, 0, 0, 0); k.cyl(0.74, 0.74, 0.003, 0, 0.012, 0, shade(k.c, 0.1)); k.cyl(0.6, 0.6, 0.003, 0, 0.0145, 0); } },
  mat: { group: 'rug', name: '玄関マット', rug: true, w: 0.75, d: 0.5, h: 0.02, pal: FABRIC, build: k => { k.box(0.75, 0.014, 0.5, 0, 0, 0, k.c, 0.007); k.box(0.62, 0.004, 0.37, 0, 0.0125, 0, shade(k.c, 0.12), 0.002); } },

  window: { hole: 0.03, group: 'wall', name: '窓', wall: true, w: 1, h: 1, d: 0.16, y: 1.5, pal: FABRIC, build: k => windowFrame(k, 1, 1) },
  bigwindow: { hole: 0.03, group: 'wall', name: '大きな窓', wall: true, w: 1.75, h: 1.75, d: 0.16, y: 1.05, pal: FABRIC, build: k => windowFrame(k, 1.75, 1.75) },
  door: { group: 'wall', name: 'ドア', wall: true, onFloor: true, w: 0.9, h: 2.05, d: 0.08, y: 1.025, pal: WOOD, build: k => { k.box(0.9, 2.05, 0.04, 0, -1.025, 0.02, WHITE, 0.012); k.box(0.78, 1.97, 0.045, 0, -1.02, 0.035, k.c, 0.01); for (const [y, h] of [[-0.87, 0.7], [0.0, 0.8]]) k.box(0.54, h, 0.02, 0, y, 0.055, shade(k.c, 0.07), 0.01); k.ball(0.03, 0.31, -0.08, 0.085, '#e0b45a'); } },
  picture: { photo: true, group: 'wall', name: '風景の絵', wall: true, w: 0.7, h: 0.5, d: 0.05, y: 1.55, pal: WOOD, build: k => { k.box(0.7, 0.5, 0.035, 0, -0.25, 0.018, k.c, 0.012); const p = k.photo(0.6, 0.4); if (p) { k.add(plainPlane(0.6, 0.4), p, 0, 0, 0.037); return; } k.box(0.6, 0.4, 0.01, 0, -0.2, 0.034, '#bfe0e8', 0.003); k.box(0.6, 0.13, 0.006, 0, -0.2, 0.039, '#5fa777', 0.002); k.cyl(0.05, 0.05, 0.006, 0.15, 0.065, 0.04, '#f2b33d').rotation.x = Math.PI / 2; k.box(0.24, 0.09, 0.006, -0.12, -0.07, 0.04, '#7fb98f', 0.003); } },
  poster: { photo: true, group: 'wall', name: 'ポスター', wall: true, w: 0.5, h: 0.7, d: 0.03, y: 1.55, pal: FABRIC, build: k => { k.box(0.5, 0.7, 0.01, 0, -0.35, 0.006, k.c, 0.003); const p = k.photo(0.46, 0.66); if (p) { k.add(plainPlane(0.46, 0.66), p, 0, 0, 0.0125); return; } k.cyl(0.15, 0.15, 0.004, 0, 0.06, 0.012, WHITE).rotation.x = Math.PI / 2; k.box(0.34, 0.03, 0.004, 0, -0.2, 0.012, WHITE, 0.001); k.box(0.22, 0.02, 0.004, 0, -0.255, 0.012, WHITE, 0.001); } },
  clock: { group: 'wall', name: 'かけ時計', wall: true, w: 0.35, h: 0.35, d: 0.06, y: 2, pal: WOOD, build: k => { k.cyl(0.17, 0.17, 0.04, 0, -0.02, 0.02).rotation.x = Math.PI / 2; k.cyl(0.145, 0.145, 0.005, 0, -0.0025, 0.042, WHITE).rotation.x = Math.PI / 2; k.box(0.012, 0.11, 0.006, 0, 0, 0.048, DARK, 0.003); const h = k.box(0.012, 0.075, 0.006, 0.03, -0.02, 0.048, DARK, 0.003); h.rotation.z = -1.05; } },
  wallshelf: { fill: '中身', group: 'wall', name: 'かざり棚', wall: true, w: 0.9, h: 0.35, d: 0.2, y: 1.6, pal: WOOD, build: k => { k.box(0.9, 0.03, 0.2, 0, -0.15, 0.1, k.c, 0.01); k.books(-0.4, -0.12, -0.12, 0.1, 0.24, 13); k.cyl(0.055, 0.04, 0.08, 0.1, -0.12, 0.1, k.f(WHITE, 1)); k.ball(0.075, 0.1, 0.01, 0.1, LEAF); k.box(0.15, 0.19, 0.02, 0.32, -0.12, 0.07, k.f('#f2b33d', 0), 0.006); k.box(0.11, 0.15, 0.01, 0.32, -0.1, 0.082, WHITE, 0.003); } },
  mirror: { group: 'wall', name: 'まるい鏡', wall: true, w: 0.55, h: 0.55, d: 0.05, y: 1.5, pal: WOOD, build: k => { k.cyl(0.27, 0.27, 0.03, 0, -0.015, 0.016).rotation.x = Math.PI / 2; k.cyl(0.235, 0.235, 0.004, 0, -0.002, 0.033, '#d8e8ee').rotation.x = Math.PI / 2; } },
};

// リアルモードでの最初の素材
const FIRST_KIND = { fridge: 'gloss', kitchen: 'matte', mug: 'gloss', radio: 'leather', floorlamp: 'fabric', desklamp: 'matte', moon: 'matte', andon: 'fabric', garland: 'gloss', plant: 'concrete', cactus: 'concrete', sprout: 'gloss', laptop: 'metal', tv: 'matte', stack: 'matte', bear: 'boucle', poster: 'matte' };
const FIRST_COLOR = { sofa: '#8d8f92', armchair: '#6f7a66', bed: '#cfc8bb', dbed: '#7f8fa0', bean: '#cfc8bb', floorcushion: '#b0694c', kotatsu: '#6f7a66', stool: '#b0694c', kitchen: '#5c6656', radio: '#7a4527', floorlamp: '#efe6d4', moon: '#fff0cc', andon: '#f4e6c8', garland: '#ffd98a', bear: '#b98a5c', rug: '#cfc8bb', bigrug: '#7f8fa0', roundrug: '#cfc8bb', poster: '#b6694d', chair: '#c99a68', low: '#c99a68', round: '#c99a68', lowshelf: '#c99a68' };
for (const [t, d] of Object.entries(CATALOG)) { d.m = FIRST_KIND[t] || (d.pal === WOOD ? 'wood' : 'fabric'); d.rc = FIRST_COLOR[t]; }

// 部屋の内装
const WALLPAPERS = [['plain', '無地'], ['stripe', 'ストライプ'], ['dot', '水玉'], ['check', 'チェック'], ['panel', '腰壁']];
const WALL_COLORS = ['#f5e3c8', '#f3f1ec', '#bcd8d2', '#f0b8ac', '#a9c4e0', '#c9b8e0', '#f0cf7e', '#5b5a78'];
const FLOORS = [['wood', 'フローリング'], ['dark', '濃い木'], ['tatami', 'たたみ'], ['tile', 'タイル'], ['carpet', 'カーペット']];

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
// 幅1m × 高さ2.5m ぶんの壁紙
const wallTexture = (kind, col) => canvasTexture(256, 640, (x, w, h) => {
  const alt = shade(col, new THREE.Color(col).getHSL({}).l > 0.5 ? -0.06 : 0.06);
  x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = alt;
  if (kind === 'stripe') for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 32, h);
  if (kind === 'dot') for (let j = 0; j < 20; j++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 64 + (j % 2 ? 48 : 16), j * 32 + 16, 7, 0, 7); x.fill(); }
  if (kind === 'check') { x.globalAlpha = 0.6; for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 32, h); for (let j = 0; j < 10; j++) x.fillRect(0, j * 64, w, 32); }
  if (kind === 'panel') { x.fillStyle = '#f7f3ec'; x.fillRect(0, h * 0.62, w, h); x.fillStyle = '#d9d0c2'; x.fillRect(0, h * 0.62, w, 5); for (let i = 0; i < 4; i++) x.fillRect(i * 64, h * 0.62, 3, h); }
});
// 2m × 2m ぶんの床
const floorTexture = kind => canvasTexture(1024, 1024, (x, w) => {
  if (kind === 'wood' || kind === 'dark') {
    const base = kind === 'wood' ? '#d6a06a' : '#7d5140';
    for (let r = 0; r < 12; r++) for (let i = -1; i < 2; i++) {
      const y = r * w / 12, px = i * 640 + rnd(r) * 640 - 128;
      x.fillStyle = shade(base, (rnd(r * 7 + ((i + 2) % 2) * 3) - 0.5) * 0.07); x.fillRect(px, y, 640, w / 12);
      x.fillStyle = shade(base, -0.13); x.fillRect(px, y, 3, w / 12); x.fillRect(px, y, 640, 2);
    }
  } else if (kind === 'tatami') {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const flip = (i + j) % 2; x.fillStyle = flip ? '#b9bd7c' : '#c9cb8d'; x.fillRect(i * 512, j * 512, 512, 512);
      x.fillStyle = 'rgba(90,100,40,.13)'; for (let s = 0; s < 512; s += 8) flip ? x.fillRect(i * 512 + s, j * 512, 3, 512) : x.fillRect(i * 512, j * 512 + s, 512, 3);
      x.strokeStyle = '#8d9152'; x.lineWidth = 4; x.strokeRect(i * 512, j * 512, 512, 512);
    }
  } else if (kind === 'tile') {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f4f0e8' : '#9cc3c4'; x.fillRect(i * 128, j * 128, 128, 128); x.strokeStyle = '#d5d0c6'; x.lineWidth = 3; x.strokeRect(i * 128, j * 128, 128, 128); }
  } else {
    x.fillStyle = '#cfa9a3'; x.fillRect(0, 0, w, w);
    for (let i = 0; i < 16000; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(110,50,50,.1)'; x.fillRect(Math.random() * w, Math.random() * w, 4, 4); }
  }
});
