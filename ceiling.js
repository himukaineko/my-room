// 天井の素材 [種類, 名前, 色]。何も選んでいない部屋は、いちばん上の白い天井になる
const REAL_CEILS = [['white', '白い天井', '#f1eee7'], ['board', '板張り', '#b98a5e'], ['wa', '和室の天井', '#d0a06c'], ['concrete', 'コンクリート', '#bcbbb7'], ['wall', '壁と同じ', '']];
const TOY_CEILS = [['white', '白い天井', '#f1eee7'], ['board', '板張り', '#dcae78'], ['wa', '和室の天井', '#e2c79a'], ['wall', '壁と同じ', '']];
const REAL_CEIL_COLORS = ['#f1eee7', '#d2cabb', '#bcbbb7', '#d0a06c', '#b98a5e', '#8a5d3e', '#4c342a', '#3a3a3c', '#8797a3'];
const TOY_CEIL_COLORS = ['#f1eee7', '#dcae78', '#b57a4e', '#7d5140', '#bcd8d2', '#f0b8ac', '#a9c4e0', '#c9b8e0', '#5b5a78'];
const ceilsFor = real => real ? REAL_CEILS : TOY_CEILS, ceilsNow = () => ceilsFor(REAL), ceilOf = room => ceilsNow().find(e => e[0] === room.ceil) || ceilsNow()[0];

// 天井には空の光がとどかないので、下地の明るさ(emissive)に素材の色と柄をかけて見せる。白い天井で、これまでと同じ明るさになる
const CEIL_LIT = new THREE.Color('#d9d4cb'), CEIL_WHITE = new THREE.Color('#f1eee7');
function ceilTone(mat) {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, gl) => { before.call(mat, sh, gl); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;'); };
  mat.customProgramCacheKey = () => 'ceil' + key; mat.color.multiply(CEIL_LIT); for (const k of ['r', 'g', 'b']) mat.color[k] /= CEIL_WHITE[k];
  mat.envMapIntensity = 0; mat.roughness = 1; return mat;
}
// 天井につく細い木。日ざしで光らないように全部の面を下向きあつかいにして、横の面は少し暗くする
function ceilBar() {
  const g = new THREE.BoxGeometry(1, 1, 1), n = g.attributes.normal, col = []; for (let i = 0; i < n.count; i++) { const t = n.getY(i) < -0.5 ? 1 : Math.abs(n.getX(i)) > 0.5 ? 0.72 : 0.8; col.push(t, t, t); n.setXYZ(i, 0, -1, 0); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
// 細い木を渡す位置。ダウンライト(avoid は横の位置)に重なるときは、全体を少しずらす
function barsAt(w, n, avoid) {
  const step = w / (n + 1), row = o => Array.from({ length: n + 2 }, (_, i) => -w / 2 + i * step + o).filter(x => Math.abs(x) < w / 2 - 0.12), room = o => Math.min(1, ...row(o).flatMap(x => avoid.map(a => Math.abs(a - x))));
  if (room(0) > 0.09) return row(0); let best = 0; for (let i = -8; i <= 8; i++) { const o = i * step / 16; if (room(o) > room(best) + 0.005) best = o; } return row(best);
}
// 板を並べた面。板ごとに木目をずらして色を少し変え、すき間に細い影を入れる
function boardFace(w, d, wide, gap, vary) {
  const n = Math.max(1, Math.round(d / wide)), step = d / n, pos = [], nor = [], uv = [], col = [], idx = [];
  const quad = (y0, y1, tone, z, du, dv) => { const i = pos.length / 3; for (const [x, y] of [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]]) { pos.push(x, y, z); nor.push(0, 0, 1); uv.push(x + du, y + dv); col.push(tone, tone, tone); } idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (let i = 0; i < n; i++) { const y = -d / 2 + i * step; quad(y, y + step, 1 - vary * rnd(i * 5 + 2), 0, rnd(i * 3 + 1) * 1.5, rnd(i * 7 + 4) * 0.7); if (i) quad(y - gap / 2, y + gap / 2, 0.45, 0.001, 0, 0); }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(idx); return g;
}
// 部屋の広さに合わせた天井。face:面 trim:壁ぎわの木(なければ null) bars:渡した細い木の本数
function makeCeiling(room) {
  const [kind, , own] = ceilOf(room), c = room.ceilc || own, { w, d } = room, flat = (col, more) => new THREE.MeshStandardMaterial({ color: col, ...more });
  const dark = k => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const metres = (tall = 1, mid = 0) => { const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - mid) * w, (uv.getY(i) - mid) * d / tall); return g; };
  const done = (geo, mat, trim, bars = 0) => ({ geo, mat: ceilTone(mat), trim: trim && ceilTone(flat(trim, { vertexColors: true })), bars });
  if (kind === 'wall') {
    if (imgOf(room.paper)) return done(metres(1, 0.5), surface(room.paper), null);
    if (REAL) return done(metres(), surface(room.paper, duo(room.paper, room.wallc, room.wallc2), undefined, 0, true), null);
    return room.paper === 'panel' || room.paper === 'plain' ? done(metres(), flat(room.wallc), null) : done(metres(2.5), flat('#ffffff', { map: wallTexture(room.paper, duo(room.paper, room.wallc, room.wallc2)) }), null);
  }
  if (kind === 'wa') return done(boardFace(w, d, 0.42, 0.004, 0.16), REAL ? Object.assign(surface('wood', c), { vertexColors: true }) : flat(c, { vertexColors: true }), dark(0.42), Math.max(2, Math.round(w / 0.45)) - 1);
  if (kind === 'board') return REAL ? done(metres(), surface('board', c), dark(0.6)) : done(boardFace(w, d, 0.2, 0.012, 0.14), flat(c, { vertexColors: true }), dark(0.72));
  if (kind === 'concrete') return done(metres(), surface('concrete', c), null);
  return done(metres(), flat(c), c);
}
