// 部屋だけを、回して見られる1つのHTMLにする
// 入れるのは、できあがった形・素材・絵・明かりと、見るためのしくみ(viewer)だけ。家具の一覧、編集のしくみ、ほかの部屋、保存したデータは入れない
const RoomFile = (() => {
  // ---------- 今の部屋から取り出す ----------
  // 途中で部屋が変わらないように、待ち時間なしで一気に取り出す
  function collect({ house, furniture, walls, S, views, byId, lamps, cones, hemi, sun, bounce, spots, sunAt, t, bg, real }) {
    const out = { real, w: S.w, d: S.d, tex: [], img: [], geo: [], mat: [], mesh: [] };
    const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, r = (v, n = 5) => +v.toFixed(n);
    const parts = []; let len = 0; const pack = (a, step) => { const b = a.slice(); for (let i = a.length - 1; i >= step; i--) b[i] = a[i] - a[i - step]; const u = new Uint8Array(b.buffer), at = len; parts.push(u); len += u.length; if (len % 4) { const pad = new Uint8Array(4 - len % 4); parts.push(pad); len += pad.length; } return [at, a.length]; };
    const imgs = new Map(), texs = new Map(), geos = new Map(), mats = new Map();
    const picture = (t, soft) => { let im = t.image; const k = t.source.uuid; if (t.isDataTexture) { const c = document.createElement('canvas'), d = Uint8ClampedArray.from(im.data); c.width = im.width; c.height = im.height; for (let i = 3; i < d.length; i += 4) d[i] = 255; c.getContext('2d').putImageData(new ImageData(d, c.width, c.height), 0, 0); im = c; } if (!imgs.has(k)) { const c = document.createElement('canvas'), m = Math.min(1, 1024 / Math.max(im.width, im.height)), big = im.width > 2000 && im.height < 1100 ? 1 : m; c.width = im.width * big; c.height = im.height * big; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); imgs.set(k, out.img.push(c.toDataURL('image/webp', soft ? 0.86 : 0.93)) - 1); } return imgs.get(k); };
    const texture = (t, soft) => { if (!texs.has(t.uuid)) { if (!t.image?.width || t.isDataTexture && (!(t.image.data instanceof Uint8Array || t.image.data instanceof Uint8ClampedArray) || t.image.data.length !== t.image.width * t.image.height * 4)) throw Error('tex ' + t.constructor.name); texs.set(t.uuid, out.tex.push({ img: picture(t, soft), wrap: [t.wrapS, t.wrapT], space: t.colorSpace, flip: t.flipY, turn: t.rotation, repeat: t.repeat.toArray(), offset: t.offset.toArray(), center: t.center.toArray() }) - 1); } return texs.get(t.uuid); };
    const material = m => { if (!mats.has(m.uuid)) {
      let q; if (m.isShaderMaterial) { const U = m.uniforms, n = U.count.value; if (!n) throw Error('window not ready'); q = { type: 'window', vs: m.vertexShader, fs: m.fragmentShader, count: n, plane: U.plane.value, glow: U.glow.value, move: U.move.value.map(v => v.toArray()), more: [U.fit, U.mist, U.tone].map(u => u.value.toArray()), loop: U.loop.value, cut: texture(U.cut.value), l: [0, 1, 2, 3].map(i => texture(U['l' + i].value, true)) }; }
      else { q = { type: m.type, v: {}, col: {}, vec: {}, map: {} }; const base = new THREE[m.type]();
        for (const k of Object.keys(base)) { let a = m[k], b = base[k]; if (['uuid', 'name', 'version', 'userData', 'type', 'defines'].includes(k) || k.startsWith('_')) continue; if (a?.isTexture) q.map[k] = texture(a, k === 'map'); else if (a?.isColor) { if (!a.equals(b)) q.col[k] = a.toArray().map(v => r(v)); } else if (a?.isVector2) { if (!a.equals(b)) q.vec[k] = a.toArray(); } else if (a !== b && ['number', 'boolean', 'string'].includes(typeof a)) q.v[k] = a; }
        for (const k of ['alphaTest', 'clearcoat', 'sheen', 'transmission', 'iridescence', 'ior', 'anisotropy']) if (k in base && m[k] !== base[k]) q.v[k] = m[k];
        if (m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) { const fix = [], rec = { replace(a, b) { if (typeof a !== 'string' || typeof b !== 'string') throw Error('fix'); fix.push([a, b]); return rec; }, includes: () => true }, sh = { fragmentShader: rec, vertexShader: { replace() { throw Error('vs'); } }, uniforms: {} }; m.onBeforeCompile(sh); if (Object.keys(sh.uniforms).length) throw Error('uniform'); if (fix.length) q.fix = fix; } }
      mats.set(m.uuid, out.mat.push(q) - 1); } return mats.get(m.uuid); };
    const geometry = g => { if (!geos.has(g.uuid)) {
      const { position: p, normal: n, uv, color: c, turn, mid, area } = g.attributes; g.computeBoundingBox(); const min = g.boundingBox.min.toArray(), size = g.boundingBox.getSize(new THREE.Vector3()).toArray().map(v => v || 1e-6), P = new Uint16Array(p.count * 3), N = new Int16Array(p.count * 3), U = new Uint16Array(p.count * 2), um = [0, 0], us = [1e-6, 1e-6];
      if (uv) for (const k of [0, 1]) { let a = Infinity, b = -Infinity; for (let i = k; i < uv.array.length; i += 2) { a = Math.min(a, uv.array[i]); b = Math.max(b, uv.array[i]); } um[k] = a; us[k] = b - a || 1e-6; }
      for (let i = 0; i < p.count; i++) { [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { P[i * 3 + k] = Math.round((v - min[k]) / size[k] * 65535); }); const d = n ? [n.getX(i), n.getY(i), n.getZ(i)] : [0, 1, 0], l = Math.hypot(...d); (l > 1e-9 ? d : [0, 1, 0]).forEach((v, k) => { N[i * 3 + k] = Math.round(v / (l > 1e-9 ? l : 1) * 2000); }); if (uv) [uv.getX(i), uv.getY(i)].forEach((v, k) => { U[i * 2 + k] = Math.round((v - um[k]) / us[k] * 65535); }); }
      const q = { min, size, um, us, p: pack(P, 3), n: pack(N, 3), u: pack(U, 2) }; if (g.index) { q.wide = p.count > 65535; q.i = pack(q.wide ? Uint32Array.from(g.index.array) : Uint16Array.from(g.index.array), 3); }
      if (c) { q.cs = c.itemSize; q.c = pack(Uint8Array.from({ length: c.count * c.itemSize }, (_, i) => Math.round(Math.min(1, Math.max(0, c.normalized ? c.array[i] / 255 : c.array[i])) * 255)), c.itemSize); } if (turn) { q.turn = turn.getX(0); q.mid = [...mid.array.slice(0, 2)]; q.area = [...area.array.slice(0, 4)]; } geos.set(g.uuid, out.geo.push(q) - 1); } return geos.get(g.uuid); };
    const put = (root, side) => { root.updateMatrixWorld(true); root.traverse(o => { let v = o.isMesh; for (let a = o; a && a !== root; a = a.parent) v = v && a.visible; if (!v) return; if (Array.isArray(o.material)) throw Error('multi'); out.mesh.push([geometry(o.geometry), material(o.material), o.matrixWorld.toArray().map(v => r(v, 6)), +o.castShadow, +o.receiveShadow, side, o.renderOrder]); }); };
    for (const o of house.children) put(o, Object.keys(walls).find(n => walls[n] === o) || '');
    for (const it of S.items) put(views.get(it.id), (w => walls[w] ? w : '')(it.wall || it.p && byId(it.p)?.wall || it.on && byId(it.on)?.wall));
    const col = c => c.toArray().map(v => r(v)), v3 = p => p.toArray().map(v => r(v));
    out.light = { sky: col(hemi.color), ground: col(hemi.groundColor), skyI: t.skyI || 0, hemi: t.hemi || 0, sun: col(sun.color), sunI: sun.intensity, sunAt: v3(sunAt), bounce: [col(bounce.color), col(bounce.groundColor), r(bounce.intensity)], lamps: lamps.filter(l => l.userData.power).map(l => [col(l.color), v3(l.position), r(l.userData.power)]), cones: cones.filter(l => l.userData.power).map(l => [col(l.color), v3(l.position), r(l.userData.power), v3(l.target.position)]), spots: spots.map(s => ({ c: s.c, p: v3(s.p), power: r(s.power), r: s.r, strip: s.strip?.map(v3), cones: s.cones?.map(v3), aim: s.aim && v3(s.aim) })) }; out.bg = bg;
    return { out, parts };
  }
  const base64 = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = no; f.readAsDataURL(blob); });

  // ---------- 見るためのしくみ ----------
  // この関数の中身が、そのまま書き出したHTMLに入る。外の変数は THREE と studio(materials.js)しか使わないこと
  async function viewer() {
    const note = document.getElementById('note'), canvas = document.getElementById('view');
    if (!window.THREE) { note.textContent = '3Dの部品（Three.js）を読み込めませんでした。ネットにつないで開き直してください'; return; }
    const R = JSON.parse(document.getElementById('room').textContent), L = R.light, real = R.real, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), frac = v => v - Math.floor(v), V = a => new THREE.Vector3(...a);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(real ? 15 : 26, 1, 0.5, 200);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // ---------- 部屋を組み立てる ----------
    // 形の数字は、となりとの差にして gzip で縮めてある
    const zip = Uint8Array.from(atob(R.shape), c => c.charCodeAt(0)), raw = await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const read = (T, [at, n], step) => { const a = new T(raw.slice(at, at + n * T.BYTES_PER_ELEMENT)); for (let i = step; i < n; i++) a[i] += a[i - step]; return a; };
    const tex = await Promise.all(R.tex.map(async t => {
      const img = new Image(); img.src = R.img[t.img]; await img.decode(); const q = new THREE.Texture(img);
      Object.assign(q, { wrapS: t.wrap[0], wrapT: t.wrap[1], colorSpace: t.space, flipY: t.flip, anisotropy: 8, rotation: t.turn || 0 }); q.repeat.set(...t.repeat); q.offset.set(...t.offset); q.center.set(...t.center); q.needsUpdate = true; return q;
    }));
    const geo = R.geo.map(g => {
      const q = new THREE.BufferGeometry(), wide = (a, min, size) => Float32Array.from(a, (v, i) => min[i % min.length] + v / 65535 * size[i % min.length]), set = (name, a, n, whole) => q.setAttribute(name, new THREE.BufferAttribute(a, n, whole));
      set('position', wide(read(Uint16Array, g.p, 3), g.min, g.size), 3); set('normal', Float32Array.from(read(Int16Array, g.n, 3), v => v / 2000), 3); set('uv', wide(read(Uint16Array, g.u, 2), g.um, g.us), 2);
      if (g.c) set('color', read(Uint8Array, g.c, g.cs), g.cs, true); if (g.turn) for (const [k, a] of [['turn', [g.turn]], ['mid', g.mid], ['area', g.area]]) set(k, new Float32Array(g.p[1] / 3 * a.length).map((_, i) => a[i % a.length]), a.length);
      if (g.i) q.setIndex(new THREE.BufferAttribute(read(g.wide ? Uint32Array : Uint16Array, g.i, 3), 1)); return q;
    });
    const mat = R.mat.map(m => {
      if (m.type === 'window') return new THREE.ShaderMaterial({ vertexShader: m.vs, fragmentShader: m.fs, uniforms: { count: { value: m.count }, plane: { value: m.plane }, glow: { value: m.glow }, move: { value: m.move.map(v => new THREE.Vector2(...v)) }, cut: { value: tex[m.cut] }, ...Object.fromEntries(['fit', 'mist', 'tone'].map((k, i) => [k, { value: new THREE.Vector4(...m.more[i]) }])), loop: { value: m.loop }, top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, ...Object.fromEntries(m.l.map((t, i) => ['l' + i, { value: tex[t] }])) } });
      const q = new THREE[m.type](); for (const k in m.v) q[k] = m.v[k]; for (const k in m.col) q[k].fromArray(m.col[k]); for (const k in m.vec) q[k].fromArray(m.vec[k]); for (const k in m.map) q[k] = tex[m.map[k]];
      if (m.fix) { q.onBeforeCompile = sh => { for (const [a, b] of m.fix) sh.fragmentShader = sh.fragmentShader.replace(a, b); }; q.customProgramCacheKey = () => JSON.stringify(m.fix); } return q;
    });
    const sides = { n: [], s: [], w: [], e: [] };
    for (const [g, m, matrix, cast, receive, side, order] of R.mesh) { const q = new THREE.Mesh(geo[g], mat[m]); q.matrixAutoUpdate = false; q.matrix.fromArray(matrix); q.castShadow = !!cast; q.receiveShadow = !!receive; q.renderOrder = order; scene.add(q); if (side) sides[side].push(q); }

    // ---------- 明かり ----------
    const UP = new THREE.Vector3(0, 1, 0), box = { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 25 };
    const shade = (l, size, normalBias, bias, cam) => { l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.normalBias = normalBias; l.shadow.bias = bias; Object.assign(l.shadow.camera, cam); return l; };
    const hemi = new THREE.HemisphereLight(new THREE.Color(...L.sky), new THREE.Color(...L.ground), L.hemi), bounce = new THREE.HemisphereLight(new THREE.Color(...L.bounce[0]), new THREE.Color(...L.bounce[1]), L.bounce[2]); scene.add(hemi, bounce);
    const sun = shade(new THREE.DirectionalLight(new THREE.Color(...L.sun), L.sunI), 2048, real ? 0.012 : 0.025, -0.0004, box), skyLight = shade(new THREE.DirectionalLight(new THREE.Color(...L.sky)), 1024, 0.02, -0.0006, box); sun.shadow.radius = 4; scene.add(sun);
    const lamps = L.lamps.map(([c, p, power]) => { const l = new THREE.PointLight(new THREE.Color(...c), power, 6, 2); l.position.set(...p); l.power0 = power; scene.add(l); return l; });
    const spotAt = (l, x, y, z, d) => { l.position.set(x, y, z); d ? l.target.position.set(x + d[0], y + d[1], z + d[2]) : l.target.position.set(x, 0, z); }, newCone = c => { const l = new THREE.SpotLight(new THREE.Color(...c), 0, 7, 0.62, 0.85, 2); scene.add(l.target); return l; };
    const cones = L.cones.map(([c, p, power, to]) => { const l = newCone(c); spotAt(l, ...p); l.target.position.set(...to); l.power0 = power; scene.add(l); return l; });
    const lampLight = shade(new THREE.PointLight('#ffcf9a', 0, 7, 2), 512, 0.015, -0.002, { near: 0.03, far: 8 }), coneLight = L.cones.length ? shade(newCone([1, 1, 1]), 1024, 0.015, -0.0008, { near: 0.05, far: 7 }) : null; if (real) scene.add(skyLight, lampLight, ...(coneLight ? [coneLight] : []));
    const quickly = { value: 0 }, ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial(real ? { opacity: 0.42, color: '#2a2320' } : { opacity: 0.2, color: '#2a0f2a' })); ground.rotation.x = -Math.PI / 2; ground.position.y = real ? -0.15 : -0.2; ground.receiveShadow = true; scene.add(ground);
    if (real) ground.material.onBeforeCompile = sh => { sh.uniforms.quickly = quickly; sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmask_pars_fragment>', `uniform float quickly; float getShadowMask(){ float lit = 0.;
  #if NUM_DIR_LIGHT_SHADOWS > 1
      DirectionalLightShadow a = directionalLightShadows[0]; lit += .5 * getShadow(directionalShadowMap[0], a.shadowMapSize, a.shadowBias, a.shadowRadius, vDirectionalShadowCoord[0]);
      a = directionalLightShadows[1]; lit += .5 * mix(getShadow(directionalShadowMap[1], a.shadowMapSize, a.shadowBias, a.shadowRadius, vDirectionalShadowCoord[1]), .98, quickly);
  #endif
      return lit; }`); };
    if (real) scene.environment = studio(renderer);

    // ---------- 描く。止まっている間は、光の向きを少しずつ変えた絵を重ねて、やわらかい影にする ----------
    const LAYERS = 160, FLOAT = renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType, sheet = (type, extra) => new THREE.WebGLRenderTarget(4, 4, { type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...extra });
    const quick = sheet(THREE.HalfFloatType, { samples: 4 }), one = sheet(THREE.HalfFloatType); let sum = sheet(FLOAT, { depthBuffer: false }), next = sheet(FLOAT, { depthBuffer: false }), layers = 0, dirty = true;
    const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), quadScene = new THREE.Scene(); quad.frustumCulled = false; quadScene.add(quad);
    const quadMat = frag => new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D a,b;uniform float k;varying vec2 p;' + frag });
    const mixMat = quadMat('void main(){gl_FragColor=mix(texture2D(a,p),texture2D(b,p),k);}'), showMat = quadMat(`vec3 film(vec3 x){x*=1.02;vec3 y=x*(1.+x/7.)/(1.+x*.62);return mix(vec3(dot(y,vec3(.2126,.7152,.0722))),y,.96);}
    void main(){vec4 c=mix(texture2D(a,p),texture2D(b,p),k);if(c.a<.001){gl_FragColor=vec4(0.);return;}vec3 x=clamp(film(max(c.rgb/c.a,0.)),0.,1.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));gl_FragColor=vec4(x*c.a,c.a);}`);
    function pass(m, a, b, k, to) { quad.material = m; m.uniforms.a.value = a.texture; m.uniforms.b.value = b.texture; m.uniforms.k.value = k; renderer.setRenderTarget(to); renderer.render(quadScene, flat); renderer.setRenderTarget(null); }
    const sunAt = V(L.sunAt), sunDir = new THREE.Vector3(), side1 = new THREE.Vector3(), side2 = new THREE.Vector3();
    function draw(fresh) {
      if (!real) { layers = LAYERS; sun.position.copy(sunAt).applyAxisAngle(UP, cam.az - 0.72); return renderer.render(scene, camera); }
      if (fresh) {
        layers = 0; sunDir.copy(sunAt).applyAxisAngle(UP, Math.floor(cam.az / (Math.PI / 2)) * Math.PI / 2).normalize(); side1.crossVectors(sunDir, UP).normalize(); side2.crossVectors(sunDir, side1); sun.position.copy(sunDir).multiplyScalar(12);
        hemi.intensity = L.skyI * 0.36; skyLight.intensity = lampLight.intensity = 0; skyLight.shadow.autoUpdate = lampLight.shadow.autoUpdate = false; if (coneLight) { coneLight.intensity = 0; coneLight.shadow.autoUpdate = false; } for (const l of lamps) l.intensity = l.power0 * 0.8; for (const l of cones) l.intensity = l.power0;
        quickly.value = 1; renderer.setRenderTarget(quick); renderer.render(scene, camera); quickly.value = 0; return pass(showMat, quick, quick, 0, null);
      }
      const i = layers++, a = frac(i * 0.7548777 + 0.13) * Math.PI * 2, y = 0.07 + 0.93 * frac(i * 0.5698403 + 0.5), h = Math.sqrt(1 - y * y), W = quick.width, H = quick.height;
      skyLight.position.set(Math.cos(a) * h, y, Math.sin(a) * h).multiplyScalar(12); skyLight.intensity = L.skyI; skyLight.shadow.autoUpdate = true; hemi.intensity = 0; for (const l of [...lamps, ...cones]) l.intensity = 0;
      const ja = i * 2.39996, jr = Math.sqrt(frac(i * 0.618034 + 0.3)) * 0.028; sun.position.copy(sunDir).addScaledVector(side1, Math.cos(ja) * jr).addScaledVector(side2, Math.sin(ja) * jr).multiplyScalar(12);
      const n = L.spots.length, s = L.spots[i % (n || 1)], turn = Math.floor(i / (n || 1)); lampLight.intensity = 0; lampLight.shadow.autoUpdate = !!s && !s.cones; if (coneLight) { coneLight.intensity = 0; coneLight.shadow.autoUpdate = !!s?.cones; }
      if (s?.cones) { const p = s.cones[turn % s.cones.length], u = i * 2.39996, q = Math.sqrt(frac(turn * 0.618034)) * s.r; spotAt(coneLight, p[0] + Math.cos(u) * q, p[1], p[2] + Math.sin(u) * q, s.aim); coneLight.intensity = s.power * s.cones.length * n; coneLight.color.set(s.c); }
      else if (s) {
        if (s.strip) lampLight.position.copy(V(s.strip[0])).lerp(V(s.strip[1]), frac(turn * 0.618034 + 0.31)); else { const u = frac(i * 0.8191725) * 6.283, v = frac(i * 0.6710436) * 2 - 1, q = Math.sqrt(1 - v * v) * s.r; lampLight.position.set(s.p[0] + Math.cos(u) * q, s.p[1] + v * s.r, s.p[2] + Math.sin(u) * q); }
        lampLight.intensity = s.power * n; lampLight.color.set(s.c);
      }
      camera.setViewOffset(W, H, frac(i * 0.7548777) + frac(i * 0.33) * 0.5 - 0.75, frac(i * 0.5698403) + frac(i * 0.71) * 0.5 - 0.75, W, H); renderer.setRenderTarget(one); renderer.render(scene, camera); camera.clearViewOffset();
      pass(mixMat, sum, one, 1 / layers, next); [sum, next] = [next, sum]; const t = clamp((layers - 6) / 24, 0, 1); pass(showMat, quick, sum, t * t * (3 - 2 * t), null);
    }

    // ---------- 見る ----------
    const cam = { az: 0.72, el: 0.6, zoom: 1 }, goal = { ...cam }, C = [0, 0.7, 0];
    function place() {
      const v = Math.tan(camera.fov * Math.PI / 360), across = Math.hypot(R.w, R.d) / 2 + 0.35, dist = Math.max(across / (v * camera.aspect), (across * 0.62 + 1.25) / v) * cam.zoom + across * 0.1;
      camera.position.set(Math.sin(cam.az) * Math.cos(cam.el) * dist, C[1] + Math.sin(cam.el) * dist, Math.cos(cam.az) * Math.cos(cam.el) * dist); camera.lookAt(...C); camera.updateMatrixWorld();
      const p = camera.position, seen = { n: p.z > -R.d / 2, s: p.z < R.d / 2, w: p.x > -R.w / 2, e: p.x < R.w / 2 }; for (const k in sides) for (const m of sides[k]) m.visible = seen[k]; // 手前の壁は隠す
    }
    const turn = (dx, dy) => { goal.az -= dx * 0.008; goal.el = clamp(goal.el + dy * 0.006, 0.15, 1.45); }, zoom = k => { goal.zoom = clamp(goal.zoom * k, 0.35, 1.6); };
    const fingers = new Map(); let gap = 0; const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) gap = spread(); };
    canvas.onpointermove = e => { const p = fingers.get(e.pointerId); if (!p) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) turn(e.clientX - p[0], e.clientY - p[1]); else if (fingers.size === 2) { const d = spread(); zoom(gap / d); gap = d; } };
    canvas.onpointerup = canvas.onpointercancel = e => fingers.delete(e.pointerId);
    canvas.onwheel = e => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); };
    function resize() { const w = innerWidth, h = innerHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3.2e6 / (w * h)))); renderer.setSize(w, h, false); for (const t of [quick, one, sum, next]) t.setSize(canvas.width, canvas.height); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
    addEventListener('resize', resize); resize();
    (function frame() { requestAnimationFrame(frame); for (const k in goal) { const d = goal[k] - cam[k]; if (Math.abs(d) > 0.0005) { cam[k] += d * 0.16; dirty = true; } } if (dirty) { dirty = false; place(); draw(true); } else if (layers < LAYERS) draw(false); })();
    note.remove();
  }

  async function make(from) {
    const { out, parts } = collect(from); await new Promise(r => setTimeout(r));
    out.shape = await base64(await new Response(new Blob(parts).stream().pipeThrough(new CompressionStream('gzip'))).blob());
    const data = JSON.stringify(out).replace(/</g, '\\u003c');
    return new Blob([`<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>部屋</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:${out.bg}}canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline:none}canvas:active{cursor:grabbing}p{position:fixed;inset:0;margin:auto;height:2em;text-align:center;font:15px sans-serif;color:#555;pointer-events:none}</style>
</head>
<body>
<canvas id="view" aria-label="3Dの部屋。ドラッグで回し、ホイールかピンチで拡大します"></canvas>
<p id="note">部屋を準備しています…</p>
<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>
<!-- 部屋のデータ。形(geo)、素材(mat)、絵(tex)、置き場所(mesh)、明かり(light)だけが入っている -->
<script id="room" type="application/json">${data}</script>
<script>
// 部屋を見るだけのビューア。回す・拡大する・表示する以外のことはできない
${studio}
(${viewer})().catch(e => { document.getElementById('note').textContent = '部屋を表示できませんでした: ' + e.message; });
</script>
</body>
</html>
`], { type: 'text/html' });
  }
  return { make, can: () => typeof CompressionStream === 'function' };
})();
