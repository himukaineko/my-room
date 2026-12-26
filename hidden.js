// 器具が目立たない明かり。約束ごとは modern.js、pendant.js と同じ
// cones: 真下へ向ける明かりの位置 [x, z] / strip: 帯のように光る明かり [左端の x, 右端の x, 高さ, 奥行き]。どちらも1個で明かり1つ分に数える
const DIFFUSE = M('gloss', '#f6f3ec');
function downlights(k, xs) {
  for (const x of xs) {
    k.add(cached(geoCache, 'dlring', () => { const g = new THREE.LatheGeometry([[0.041, 0.012], [0.041, -0.003], [0.046, -0.007], [0.056, -0.006], [0.058, 0.002], [0.05, 0.012], [0.041, 0.012]].map(p => new THREE.Vector2(...p)), 40); return meterUV(g); }), paint(k.c), x, 0, 0).castShadow = false;
    const m = k.cyl(0.0415, 0.0415, 0.004, x, -0.0052, 0, DIFFUSE); m.castShadow = false; k.glow(m, '#fff0d6', 2.6);
  }
}
const ROWS = { three: [-0.75, 0, 0.75], two: [-0.4, 0.4], one: [0] };
joinCatalog({
  gdown: { group: 'light', name: 'ダウンライト', ceil: true, flush: true, len: 0, hit: true, w: 1.62, d: 0.12, h: 0.03, light: [0.05, 17], bulb: 0.03, m: 'matte', rc: '#f1eee8', forms: { three: ['3灯'], two: ['2灯'], one: ['1灯'] }, icon: k => { k.box(0.44, 0.014, 0.26, 0, 0, 0, M('matte', '#f6f3ec'), 0.004); downlights(k, [-0.1, 0.1]); }, build: k => downlights(k, ROWS[k.pose] || ROWS.three) },
  gcove: { group: 'light', name: '壁の間接照明', wall: true, w: 1.5, h: 0.09, d: 0.1, y: 2.125, light: [0, 2.4], at: [0, 0.02, 0.17], strip: [-0.68, 0.68, 0, 0.035], m: 'matte', rc: '#efece5', build: k => { // 板のうらから、壁の上と下を照らす
    k.box(1.5, 0.09, 0.016, 0, -0.045, 0.09, k.c, 0.003); for (const x of [-0.5, 0, 0.5]) k.box(0.03, 0.02, 0.084, x, -0.01, 0.042, IRON, 0.002).castShadow = false; k.box(1.44, 0.012, 0.02, 0, -0.006, 0.07, IRON, 0.002).castShadow = false; k.glow(k.box(1.42, 0.008, 0.006, 0, -0.004, 0.0575, DIFFUSE, 0.002), '#ffe7c4', 2.2); } },
  gbar: { group: 'light', name: '間接照明バー', small: true, low: true, w: 0.92, d: 0.08, h: 0.045, light: [0.1, 1.9], at: [0, 0.13, 0.02], strip: [-0.42, 0.42, 0.03, -0.022], m: 'matte', rc: '#2a2a2c', build: k => { // 家具のうらに置いて、壁を下から照らす
    k.box(0.92, 0.01, 0.08, 0, 0, 0, k.c, 0.003); k.box(0.92, 0.044, 0.008, 0, 0, 0.036, k.c, 0.002); for (const x of [-1, 1]) k.box(0.008, 0.03, 0.076, x * 0.456, 0, 0, k.c, 0.002); k.glow(k.box(0.88, 0.006, 0.014, 0, 0.012, -0.018, DIFFUSE, 0.002), '#ffe7c4', 2.2); } },
}, 'modern');
FORMS.gdown = Object.fromEntries(Object.entries(ROWS).map(([p, xs]) => [p, { ...CATALOG.gdown, w: xs.at(-1) * 2 + 0.12, cones: xs.map(x => [x, 0]) }]));

// ---------- 明かりの色 ----------
const LIGHT_TINTS = [['#ffb562', '電球色'], ['#ffe6c6', 'あたたかい白'], ['#eef3ff', '白'], ['#8fc4ff', '水色'], ['#4a6dff', '青'], ['#9c5cff', '紫'], ['#ff5fae', 'ピンク'], ['#ff5138', '赤'], ['#4fdc9c', '緑']];
// 光っている物そのものは、まん中が白っぽく見える
const hotOf = c => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.28).getHexString();
