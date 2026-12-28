// 窓の外の見え方(大きさ、左右、上下、距離感)と、手持ちの画像を景色にするしくみ
// 調節は S.vset に、景色ごとに持つ。書いていない景色は、今までの描き方のまま(view.js と outlook.js)
let VW = null; // ゲーム本体(game.js)の部屋のデータと関数。始めに game.js から受け取る
const VISTA = { z: [0.7, 2.5], x: [-2, 2], y: [-0.8, 0.8], d: [0, 1] };
const vistaKey = v => imgOf(v)?.id || v; // 手持ちの画像は、写真の番号で覚える
const vistaBase = v => ({ z: 1, x: 0, y: 0, d: imgOf(v) ? 0.2 : REAL && DEEP[v] ? 0.5 : 0, t: 1 }); // d は距離感(0 が窓のすぐ外)、t は時間帯の色を重ねるか
const vistaOf = v => ({ ...vistaBase(v), ...VW.S.vset?.[vistaKey(v)] });
const vistaSet = v => !!VW.S.vset?.[vistaKey(v)];
// 保存データから、知っている形だけ受け取る
function readVista(raw, real) {
  const out = {}, known = k => viewsFor(real).some(e => e[0] === k) || VW.isPhotoId(k);
  for (const [k, q] of Object.entries(raw && typeof raw === 'object' ? raw : {}).slice(0, 90)) {
    if (!known(k) || !q || typeof q !== 'object') continue; const o = {};
    for (const n in VISTA) if (Number.isFinite(q[n])) o[n] = Math.min(VISTA[n][1], Math.max(VISTA[n][0], q[n])); if (q.t === 0) o.t = 0; if (Object.keys(o).length) out[k] = o;
  }
  return Object.keys(out).length ? out : null;
}
function vistaPut(v, change) { // ふつうの見え方と同じ値は書かない
  const k = vistaKey(v), base = vistaBase(v), q = { ...VW.S.vset?.[k], ...change }; for (const n in q) if (Math.abs(q[n] - base[n]) < 1e-6) delete q[n];
  const all = { ...VW.S.vset }; if (Object.keys(q).length) all[k] = q; else delete all[k]; if (Object.keys(all).length) VW.S.vset = all; else delete VW.S.vset;
}
// 遠くするほど、少し小さく、空の色にかすむ
function vistaLook(v) {
  const q = vistaOf(v), d0 = vistaBase(v).d, over = q.d > d0 ? (q.d - d0) / (1 - d0) : 0;
  return { ...q, zoom: q.z * (over ? 1 - 0.25 * over : 1 + 0.3 * (d0 - q.d) / (d0 || 1)), mist: 0.32 * over };
}
const ownPic = v => { const q = imgOf(v), p = q && getPhoto(q.id); return p?.img ? p : null; };

// ---------- リアル ----------
// 窓ガラスの向こうに、ずれる絵を出す素材(outlook.js)に、見え方を渡す
const vistaUniforms = () => ({ fit: { value: new THREE.Vector4(1, 0, 0, 1) }, mist: { value: new THREE.Vector4(1, 1, 1, 0) }, tone: { value: new THREE.Vector4(1, 1, 1, 0.4) }, loop: { value: 0 } });
function fitWindow(U, v) {
  const q = vistaLook(v), c = new THREE.Color(AIR[VW.S.time].sky[1]); U.loop.value = imgOf(v) || vistaSet(v) ? 1 : 0; U.fit.value.set(q.zoom, q.x, q.y, q.d * 2); U.mist.value.set(c.r * 0.6, c.g * 0.6, c.b * 0.6, q.mist);
  const t = new THREE.Color(imgOf(v) && q.t ? DECK_TONE[VW.S.time] : '#ffffff'); U.tone.value.set(t.r, t.g, t.b, DEEP[v] ? 0.4 : 0);
}
// この壁の、景色が見える窓ぜんぶを囲む四角のまん中と大きさ。大きさを変えるときの中心になる
function vistaWins(n) {
  const r = [Infinity, -Infinity, Infinity, -Infinity];
  for (const it of VW.S.items) { const d = VW.defOf(it); if (!d.hole || d.haze || it.wall !== n || !VW.seeOut(it)) continue; const u = n === 's' || n === 'w' ? -it.u : it.u; r[0] = Math.min(r[0], u - d.w / 2); r[1] = Math.max(r[1], u + d.w / 2); r[2] = Math.min(r[2], it.y - d.h / 2); r[3] = Math.max(r[3], it.y + d.h / 2); }
  return r[0] < r[1] ? [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2, r[1] - r[0], r[3] - r[2]] : [0, 1.2, 1.5, 1.5];
}
const vistaAttr = (geo, name, a) => geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * a.length).map((_, i) => a[i % a.length]), a.length));
const panoMat = { m: null, own: null, id: '' };
function panoView(v, time) { // 1枚の絵の景色(今までの景色と、手持ちの画像)
  const m = panoMat.m ||= windowPaint(), U = m.uniforms, p = ownPic(v); let map;
  if (p) { if (panoMat.id !== imgOf(v).id) { panoMat.own?.dispose(); const t = panoMat.own = new THREE.Texture(p.img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; panoMat.id = imgOf(v).id; } map = panoMat.own; }
  else { const far = plainOf(v); map = farView(CUTOUT[far] ? 'sky' : far, time).map; }
  for (const k of ['l0', 'l1', 'l2', 'l3', 'cut']) U[k].value = map; U.count.value = 1; U.glow.value = AIR[time].glow * (p ? 0.7 : 1); U.move.value[0].set(1.15, 0.2); fitWindow(U, v); return m;
}
const vistaPic = p => [p.img.naturalWidth || p.img.width, p.img.naturalHeight || p.img.height];
// 調節した景色を、壁の穴の外に置く。今までどおりでよければ false
function hangVista(g, v, time, [x0, x1, y0, y1], n, i, depth) {
  const p = ownPic(v), e = 0.02; if (imgOf(v) ? !p : !vistaSet(v)) return false;
  const [cx, cy, w, h] = vistaWins('nesw'[n]), near = !p && CUTOUT[plainOf(v)], flip = !p && n % 2;
  const geo = new THREE.PlaneGeometry(x1 - x0 + e * 2, y1 - y0 + e * 2).translate((x0 + x1) / 2, (y0 + y1) / 2, -depth - (near ? 0.056 : 0.006));
  let area = [3.5, 0, 7, 2.5]; if (p) { const [iw, ih] = vistaPic(p), k = Math.max(w / iw, h / ih) * 1.2; area = [iw * k / 2 - cx, ih * k / 2 - cy, iw * k, ih * k]; } // 手持ちの画像は、窓ぜんぶがちょうど隠れる大きさから始める
  vistaAttr(geo, 'turn', [flip ? -1 : 1]); vistaAttr(geo, 'mid', [cx, cy]); vistaAttr(geo, 'area', area);
  const m = new THREE.Mesh(geo, panoView(v, time)); m.userData.geo = true; g.add(m);
  if (near) vistaNear(g, plainOf(v), [x0, x1, y0, y1], n, i, depth, vistaOf(v)); return true;
}
// スライダーを動かしている間は、できるだけ絵の素材だけを変える
function moveVista(was) {
  if (REAL && was && vistaSet(VW.S.view) && !CUTOUT[plainOf(VW.S.view)] || REAL && deepNow(VW.S.view)) { if (deepNow(VW.S.view)) fitWindow(deepView(VW.S.view, VW.S.time).uniforms, VW.S.view); else panoView(VW.S.view, VW.S.time); return VW.redraw(); }
  if (REAL) VW.buildRoom(); VW.setTime(); VW.redraw();
}

// ---------- かわいい ----------
// ガラスに貼る絵(SKY)を、大きさと位置を変えて描く。はみ出した所は、鏡うつしの続きになる
function toyVista(v, time) {
  const p = ownPic(v); if (!p && !vistaSet(v)) return null;
  const q = vistaLook(v), N = 1024; let img, iw, ih, k, mx = 0.5, my = 0.5;
  if (p) { img = p.img; [iw, ih] = vistaPic(p); k = Math.max(N / iw, N / ih); }
  else if (CUTOUT[v]) { img = document.createElement('canvas'); img.width = img.height = iw = ih = N; const x = img.getContext('2d'); x.scale(2, 2); toyScene(x, v, time); k = 1; }
  else { img = document.createElement('canvas'); [iw, ih] = [img.width, img.height] = PANO; scenery(img.getContext('2d'), iw, ih, v, time); k = N / 780; mx = 1290 / iw; my = 480 / ih; }
  return canvasTexture(N, N, x => {
    const s = k * q.zoom, w = iw * s, h = ih * s, L = N / 2 + q.x / 1.5 * N - mx * w, T = N / 2 - q.y / 1.5 * N - my * h; x.imageSmoothingQuality = 'high';
    for (let a = Math.floor(-L / w); L + a * w < N; a++) for (let b = Math.floor(-T / h); T + b * h < N; b++) { x.save(); x.translate(L + (a + 0.5) * w, T + (b + 0.5) * h); x.scale(a % 2 ? -1 : 1, b % 2 ? -1 : 1); x.drawImage(img, -w / 2 - 0.5, -h / 2 - 0.5, w + 1, h + 1); x.restore(); }
    if (p && q.t) { x.globalCompositeOperation = 'multiply'; x.fillStyle = DECK_TONE[time]; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'source-over'; }
    if (q.mist) { x.globalAlpha = q.mist; x.fillStyle = AIR[time].sky[1]; x.fillRect(0, 0, N, N); }
  });
}
// すりガラスにうつす、手持ちの画像
function ownHaze(x, v, time) {
  const p = ownPic(v); if (!p) return; const [w, h] = vistaPic(p), k = Math.max(512 / w, 512 / h); x.drawImage(p.img, (512 - w * k) / 2, (512 - h * k) / 2, w * k, h * k);
  if (vistaOf(v).t) { x.globalCompositeOperation = 'multiply'; x.fillStyle = DECK_TONE[time]; x.fillRect(0, 0, 512, 512); x.globalCompositeOperation = 'source-over'; }
}

// ---------- 調節する欄 ----------
const VISTA_BARS = [ // [名前, 欄の名前, つまみの範囲, つまみ→値, 値→つまみ, 見せる文字]
  ['z', '大きさ', -100, 100, v => +(v < 0 ? VISTA.z[0] ** (-v / 100) : VISTA.z[1] ** (v / 100)).toFixed(4), z => z < 1 ? -100 * Math.log(z) / Math.log(VISTA.z[0]) : 100 * Math.log(z) / Math.log(VISTA.z[1]), z => Math.round(z * 100) + '%'],
  ['x', '左右', -200, 200, v => v / 100, x => x * 100, x => (x > 0 ? '+' : '') + Math.round(x * 100) + ' cm'],
  ['y', '上下', -80, 80, v => v / 100, y => y * 100, y => (y > 0 ? '+' : '') + Math.round(y * 100) + ' cm'],
  ['d', '距離感', 0, 100, v => v / 100, d => d * 100, d => Math.round(d * 100) + '%'],
];
function drawVista() {
  const box = document.getElementById('viewset'), q = vistaOf(VW.S.view), own = !!imgOf(VW.S.view);
  if (!box.firstChild) {
    box.innerHTML = VISTA_BARS.map(([k, name, a, b]) => `<label><span>${name}</span><input type="range" data-v="${k}" min="${a}" max="${b}" step="${k === 'd' ? 5 : 1}"><output></output></label>`).join('') + '<div class="row"><button class="chip" data-do="tone">時間帯の色を重ねる</button><button class="chip" data-do="back" aria-label="景色の見え方をもとに戻す">もとに戻す</button></div>';
    box.oninput = e => { const row = VISTA_BARS.find(r => r[0] === e.target.dataset.v); if (!row) return; let v = +e.target.value; if (row[0] !== 'd' && Math.abs(v) < row[3] * 0.03) v = 0; const was = vistaSet(VW.S.view); vistaPut(VW.S.view, { [row[0]]: row[4](v) }); moveVista(was && vistaSet(VW.S.view)); drawVista(); };
    box.onchange = () => { if (!VW.S.items.some(i => VW.defOf(i).hole)) VW.toast('窓を置くと、外の景色が見えます'); VW.commit(); };
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.do === 'tone') vistaPut(VW.S.view, { t: vistaOf(VW.S.view).t ? 0 : 1 }); else vistaPut(VW.S.view, vistaBase(VW.S.view)); moveVista(false); VW.setTime(); drawVista(); VW.commit();
    });
  }
  for (const [k, , , , , to, say] of VISTA_BARS) { const i = box.querySelector(`[data-v=${k}]`); if (i !== document.activeElement || Math.abs(i.value - to(q[k])) > 7) i.value = Math.round(to(q[k])); i.setAttribute('aria-valuetext', say(q[k])); i.nextElementSibling.textContent = say(q[k]); }
  const tone = box.querySelector('[data-do=tone]'); tone.hidden = !own; tone.setAttribute('aria-pressed', !!q.t); box.querySelector('[data-do=back]').disabled = !vistaSet(VW.S.view);
}
