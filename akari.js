// 「光って見えるだけ」の明かりの、にじむ光。間接照明や、かさの中で光る物は、部屋を照らさないと消えて見えるので、そのときだけ付ける
// 部屋は照らさないので、いくつあっても重くならない。形は 玉(ball: 光の場所からのずれ, 半径) か 板(wash: 場所, 幅と高さ)
const Halo = (() => {
  const SPOTS = {
    gcove: { wash: [0, 0, 0.012, 1.9, 0.62], e: 1 }, gbar: { wash: [0, 0.03, -0.05, 1.25, 0.44], e: 1 }, dlouver: { wash: [0, 0.2, 0.06, 1.7, 0.8], e: 0.6 },
    'oarc.dome': { ball: [0, -0.03, 0, 0.36, 0.24], e: 0.7 }, lpdome: { ball: [0, -0.05, 0, 0.42, 0.26], e: 0.7 }, lplayer: { ball: [0, -0.05, 0, 0.38, 0.24], e: 0.6 }, mcone: { ball: [0.02, -0.02, 0, 0.2, 0.18], e: 0.8 }, blight: { ball: [0, -0.02, 0, 0.72, 0.3], e: 0.6 },
    'oup.kubi': { ball: [0, 0.02, -0.01, 0.12, 0.17], e: 0.8 }, 'oup.tsutsu': { ball: [0, 0.02, 0, 0.13, 0.17], e: 0.8 }, 'ktsuri.fan': { ball: [0, -0.02, 0, 0.42, 0.2], e: 0.7 }, 'oloft.chill': { ball: [0, 0.22, 0, 0.8, 0.45], e: 0.28 },
  };
  let wash, flat, round; const paints = {}, still = g => { g.boundingBox = new THREE.Box3(); return g; }; // 家具の大きさには数えない
  const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, toneMapped: false };
  function washMap() {
    if (wash) return wash; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), d = x.createImageData(256, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 256; i++) { const u = Math.max(0, Math.abs(i / 127.5 - 1) - 0.62) / 0.38, v = Math.abs(j / 63.5 - 1), f = Math.max(0, 1 - Math.hypot(u, v)), k = (j * 256 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255 * f * f * (0.35 + 0.65 * f); d.data[k + 3] = 255; }
    x.putImageData(d, 0, 0); wash = new THREE.CanvasTexture(c); return wash;
  }
  const paintOf = (kind, color, e) => paints[kind + color + e] ||= (() => {
    const c = new THREE.Color(color).multiplyScalar(e); if (kind === 'wash') return new THREE.MeshBasicMaterial({ ...add, color: c, map: washMap() });
    const m = new THREE.MeshLambertMaterial({ ...add, color: c, side: THREE.BackSide }); // 玉は、ふちへ行くほどうすくする。奥の面で描いて、かさや本体は隠さない
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float soft = dot(normalize(vNormal), normalize(vViewPosition)); soft *= soft; gl_FragColor = vec4(diffuse * soft * soft * soft, 1.);'); }; m.customProgramCacheKey = () => 'halo'; return m;
  })();
  // at: 明かりの場所(家具の中での) / power: 明かりの強さ(0〜)。mesh がなければ作る
  function show(g, key, on, at, color, power) {
    let m = g.userData.halo; const s = SPOTS[key] || SPOTS[key.split('.')[0]]; if (!on || !s || power <= 0) { if (m) { g.remove(m); g.userData.halo = null; } return; }
    const kind = s.wash ? 'wash' : 'ball', e = Math.round((s.e || 1) * Math.min(1.6, power) * (REAL ? 1 : 0.75) * 20) / 20;
    if (!m) { m = new THREE.Mesh(kind === 'wash' ? flat ||= still(new THREE.PlaneGeometry(1, 1)) : round ||= still(new THREE.SphereGeometry(1, 32, 20))); m.raycast = () => {}; m.castShadow = m.receiveShadow = false; m.renderOrder = 3; g.userData.halo = m; g.add(m); }
    m.geometry.boundingBox?.makeEmpty(); m.material = paintOf(kind, color, e);
    if (s.wash) { const [x, y, z, w, h] = s.wash; m.position.set(x, y, z); m.scale.set(w, h, 1); } else { const [x, y, z, r, h] = s.ball; m.position.set(at[0] + x, at[1] + y, at[2] + z); m.scale.set(r, h, r); }
  }
  return { show };
})();
