// 窓の外の、奥行きのある景色(リアルだけ。名前は view.js の DEEP_VIEWS)
// 空・遠く・中ほど・手前を別の絵にして、見る角度に合わせて別々にずらす。絵は views/ にあり、使う時間帯のぶんだけ読み込む
const DEEP = { // 層ごとのずれ [横, 縦]。大きいほど遠くに見える
  highland: [[1.15, 0.2], [1.05, 0.18], [0.7, 0.08], [0.28, -0.04]],
  shore: [[1.15, 0.2], [1.05, 0.18], [1.0, 0.17]], // 海と雲海は1枚のまま、水平線から手前へ向かってずれを小さくする
  clouds: [[1.15, 0.2], [1.1, 0.19], [1.05, 0.18]],
  tower: [[1.15, 0.2], [1.05, 0.18], [0.92, 0.15], [0.7, 0.1]],
  snowwood: [[1.15, 0.2], [0.95, 0.15], [0.65, 0.08], [0.28, -0.02]],
  woods: [[1.15, 0.2], [0.9, 0.14], [0.55, 0.06], [0.15, -0.04]],
  avenue: [[1.15, 0.2], [0.95, 0.15], [0.7, 0.09], [0.3, 0]],
  garden: [[1.15, 0.2], [0.85, 0.12], [0.6, 0.06], [0.25, -0.02]],
  momiji: [[1.15, 0.2], [0.95, 0.15], [0.7, 0.09], [0.3, 0]],
};
const DEEP_PLANE = { shore: 1, clouds: 1 };
const DEEP_GLOW = { shore: { morning: 1.75, noon: 2, evening: 1.5, night: 1.5 }, highland: { morning: 1.8, noon: 2, evening: 2.2, night: 2.6 }, clouds: { morning: 1.8, noon: 1.9, evening: 1.7, night: 1.8 }, tower: { morning: 1.9, noon: 2, evening: 1.9, night: 1.8 }, snowwood: { morning: 1.8, noon: 1.8, evening: 2, night: 2 }, woods: { morning: 1.8, noon: 1.9, evening: 1.9, night: 2.2 }, avenue: { morning: 1.8, noon: 1.9, evening: 1.9, night: 1.9 }, garden: { morning: 1.8, noon: 1.8, evening: 1.9, night: 2.2 }, momiji: { morning: 1.7, noon: 1.7, evening: 1.7, night: 2.1 } };
const deepPic = new Map(), deepBad = new Set(); let deepShown = '', deepWant = '', deepMat = null, onDeep = () => {};
const deepNow = name => REAL && !!DEEP[name] && !deepBad.has(name);
function deepLoad(file, color) {
  if (!deepPic.has(file)) deepPic.set(file, new Promise((ok, no) => new THREE.TextureLoader().load(`views/${file}.webp`, t => {
    t.wrapS = THREE.MirroredRepeatWrapping; t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; ok(t);
  }, undefined, no)));
  return deepPic.get(file);
}
const windowPaint = () => new THREE.ShaderMaterial({ // fit は大きさ・位置・距離、mist はかすみ、tone は重ねる色(vista.js)
    uniforms: { ...vistaUniforms(), l0: { value: null }, l1: { value: null }, l2: { value: null }, l3: { value: null }, cut: { value: null }, move: { value: [0, 0, 0, 0].map(() => new THREE.Vector2()) }, count: { value: 0 }, plane: { value: 0 }, glow: { value: 1 }, top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
    vertexShader: `attribute float turn; attribute vec2 mid; attribute vec4 area; varying vec2 at, c0; varying vec4 box; varying vec3 dir; varying float side;
      void main() { at = position.xy; side = turn; c0 = mid; box = area; vec3 eye = (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz; dir = position - eye; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D l0, l1, l2, l3, cut; uniform vec2 move[4]; uniform int count; uniform float plane, glow, loop; uniform vec3 top, low; uniform vec4 fit, mist, tone; varying vec2 at, c0; varying vec4 box; varying vec3 dir; varying float side;
      vec2 spot(vec2 s, vec2 k) { vec2 q = (at + s * k * fit.w - c0 - fit.yz) / fit.x + c0; float y = (q.y + box.y) / box.w; return vec2((q.x * side + box.x) / box.z, clamp(loop > 0. ? 1. - abs(1. - abs(y)) : y, .002, .998)); }
      void main() {
        vec3 c = mix(low, top, clamp(at.y / 2.4, 0., 1.)); vec2 s = normalize(dir).xy;
        if (count > 0) {
          vec2 a = spot(s, move[0]), b = spot(s, move[1]), d = spot(s, move[2]), e = spot(s, move[3]);
          if (plane > 0.) { float y = d.y * 3.25 - .65, k = clamp((1.42 - y) / 2.07, 0., 1.); d = spot(s, vec2(move[2].x * (1. - .72 * k), move[2].y)); }
          c = texture2D(l0, a).rgb; if (count > 1) { c = mix(c, texture2D(l1, b).rgb, texture2D(cut, b).r); c = mix(c, texture2D(l2, d).rgb, texture2D(cut, d).g); }
          if (count > 3) c = mix(c, texture2D(l3, e).rgb, texture2D(cut, e).b);
        }
        c = mix(c, c * c * (3. - 2. * c), tone.w) * tone.rgb; c = mix(c, mist.rgb, mist.w); // ガラスの白さに負けないように、少し締める
        gl_FragColor = vec4(c * glow, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
function deepView(name, time) {
  deepMat ||= windowPaint(); fitWindow(deepMat.uniforms, name);
  const key = name + '-' + time, U = deepMat.uniforms; if (deepWant === key) return deepMat; deepWant = key;
  if (!U.count.value) { U.top.value.set(AIR[time].sky[0]); U.low.value.set(AIR[time].sky[1]); U.glow.value = DEEP_GLOW[name][time]; }
  const files = DEEP[name].map((_, i) => key + '-' + i), mask = name + '-mask';
  Promise.all([deepLoad(mask), ...files.map(f => deepLoad(f, true))]).then(all => {
    if (deepWant !== key) return;
    deepSet(name, time, all); onDeep(true);
    for (const [f, p] of deepPic) if (f !== mask && !files.includes(f)) { deepPic.delete(f); p.then(t => t.dispose(), () => {}); } // 使わない時間帯の絵は手放す
  }, () => { [mask, ...files].forEach(f => deepPic.delete(f)); if (deepWant === key) { deepWant = ''; deepBad.add(name); onDeep(false); } }); // 読み込めないときは、今までの描いた絵に戻す
  return deepMat;
}
function deepSet(name, time, [m, ...pics]) {
  const U = deepMat.uniforms; pics.forEach((t, i) => { U['l' + i].value = t; }); if (!pics[3]) U.l3.value = pics[2]; U.cut.value = m; U.count.value = pics.length; deepShown = name + '-' + time; U.plane.value = DEEP_PLANE[name] || 0; U.glow.value = DEEP_GLOW[name][time];
  DEEP[name].forEach((k, i) => U.move.value[i].set(...k));
}
// ほかの部屋の小さな絵を撮る前に、窓の外の絵だけ先に読んでおく
const deepReady = (name, time) => Promise.all([deepLoad(name + '-mask'), ...DEEP[name].map((_, i) => deepLoad(name + '-' + time + '-' + i, true))]);
function hangDeep(g, name, time, [x0, x1, y0, y1], n, depth) {
  const e = 0.02, geo = new THREE.PlaneGeometry(x1 - x0 + e * 2, y1 - y0 + e * 2).translate((x0 + x1) / 2, (y0 + y1) / 2, -depth - 0.006);
  vistaAttr(geo, 'turn', [n % 2 ? -1 : 1]); vistaAttr(geo, 'mid', vistaWins('nesw'[n]).slice(0, 2)); vistaAttr(geo, 'area', [4.5, 0.65, 9, 3.25]);
  const m = new THREE.Mesh(geo, deepView(name, time)); m.userData.geo = true; g.add(m);
}
