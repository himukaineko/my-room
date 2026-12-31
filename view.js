// 窓の外の景色。壁の外に1枚の長い絵を置くので、並んだ窓からは続きが見える
const VIEWS = [['leaf', '木もれび'], ['sakura', '桜'], ['sky', '青空'], ['sea', '海'], ['city', '街'], ['mountain', '山'], ['snow', '雪']];
// リアルだけの、奥行きのある景色(outlook.js)。3つめは似ている今までの景色で、すりガラスの色、環境音、読み込めないときの代わりに使う
const DEEP_VIEWS = [['woods', '森の中', 'leaf'], ['avenue', '桜並木', 'sakura'], ['clouds', '雲の上', 'sky'], ['shore', '海辺', 'sea'], ['tower', '高層の街', 'city'], ['highland', '高原', 'mountain'], ['snowwood', '雪の森', 'snow'], ['garden', '日本庭園', 'leaf'], ['momiji', '紅葉の庭', 'leaf']];
const VIEW_PIC = { garden: 1, momiji: 1 }; // 一覧の見本が tiles.jpg ではなく views/<名前>.jpg にある景色
const viewsFor = real => real ? [...VIEWS, ...DEEP_VIEWS] : VIEWS, plainOf = name => imgOf(name) ? 'sky' : DEEP_VIEWS.find(e => e[0] === name)?.[2] || name;
const CUTOUT = { leaf: 1, sakura: 1 }; // 切り抜きの絵。すき間から光が差して、床に影が落ちる
// 時間帯ごとの空の色と、景色にかぶせる色。glow はリアルモードでの明るさ
const AIR = {
  morning: { sky: ['#a5cbe6', '#fde3cb'], tint: '#ffd0a8', k: 0.16, glow: 1.5 },
  noon: { sky: ['#6fb1e4', '#dceff7'], tint: '#ffffff', k: 0, glow: 1.7 },
  evening: { sky: ['#7d75ad', '#ffb07a'], tint: '#a8503f', k: 0.4, glow: 1.25 },
  night: { sky: ['#0b1230', '#2f3f73'], tint: '#0f1738', k: 0.74, glow: 0.9 },
};
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const wave = (v, s) => { const i = Math.floor(v), f = v - i, e = f * f * (3 - 2 * f); return rnd(i + s) * (1 - e) + rnd(i + 1 + s) * e; };
const hilly = (v, s) => wave(v, s) * 0.58 + wave(v * 2.3, s + 40) * 0.27 + wave(v * 5.1, s + 80) * 0.15;

function scenery(x, W, H, name, time) {
  const A = AIR[time], night = time === 'night', tone = (c, far = 0) => blend(blend(c, A.tint, A.k), A.sky[1], far);
  const disc = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const land = (top, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 6) x.lineTo(a, top(a)); x.lineTo(W, H); x.fill(); };
  const horizon = { sky: H, sea: 450, city: 640, mountain: 600, snow: 600 }[name];
  // 空
  const g = x.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, A.sky[0]); g.addColorStop(1, A.sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (night) { for (let i = 0; i < 260; i++) { x.globalAlpha = 0.35 + rnd(i + 0.4) * 0.65; disc(rnd(i) * W, rnd(i + 300) * horizon * 0.9, 0.8 + rnd(i + 0.7) * 1.4, '#ffffff'); } x.globalAlpha = 1; for (const a of [0.46]) { x.globalAlpha = 0.16; disc(W * a, 190, 74, '#fff3c9'); x.globalAlpha = 1; disc(W * a, 190, 42, '#fff3cf'); } }
  else {
    if (time === 'evening') for (const a of [0.46]) { const s = x.createRadialGradient(W * a, 400, 20, W * a, 400, 260); s.addColorStop(0, 'rgba(255,236,180,.95)'); s.addColorStop(0.2, 'rgba(255,214,150,.6)'); s.addColorStop(1, 'rgba(255,190,130,0)'); x.fillStyle = s; x.fillRect(0, 100, W, 600); }
    const puff = (cx, cy, s, a) => { for (let i = 0; i < 26; i++) { const t = rnd(cx + i) * 2 - 1, r = s * (0.24 + rnd(cx + i + 50) * 0.24) * (1.15 - Math.abs(t)), px = cx + t * s * 1.5, py = cy - r * 0.55 - rnd(cx + i + 90) * s * 0.3 * (1 - Math.abs(t)); const q = x.createRadialGradient(px, py, r * 0.15, px, py, r); q.addColorStop(0, `rgba(255,${time === 'evening' ? '226,205' : '255,255'},${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(px - r, py - r, r * 2, r * 2); } };
    const rows = name === 'sky' ? [[210, 150, 9], [470, 190, 8], [740, 150, 9]] : [[170, 100, 6], [330, 75, 5]];
    if (name !== 'snow') rows.forEach(([cy, s, n], r) => { for (let i = 0; i < n; i++) puff(W * (i + 0.25 + rnd(i + r * 20) * 0.5) / n, cy + (rnd(i + r * 20 + 7) - 0.5) * 90, s * (0.6 + rnd(i + r * 20 + 3) * 0.7), 0.5); });
  }
  if (name === 'sea') {
    land(a => horizon - 58 * Math.max(0, hilly(a / 260, 3) - 0.42) * 2.2, tone('#6d8f86', 0.45));
    const s = x.createLinearGradient(0, horizon, 0, 800); s.addColorStop(0, tone('#7fb9cf', 0.25)); s.addColorStop(0.35, tone('#3f8fb0')); s.addColorStop(1, tone('#58b0b4')); x.fillStyle = s; x.fillRect(0, horizon, W, H);
    for (let i = 0; i < 900; i++) { const q = rnd(i + 0.2) ** 1.7, y = horizon + 4 + q * 330, l = 8 + q * 70; x.globalAlpha = 0.1 + rnd(i + 0.6) * 0.22; x.fillStyle = i % 3 ? '#ffffff' : tone('#256a8a'); x.fillRect(rnd(i) * W, y, l, 1 + q * 2.4); }
    if (time !== 'noon') for (const a of [0.46]) for (let i = 0; i < 90; i++) { const q = rnd(i + 0.9); x.globalAlpha = 0.5 * (1 - q * 0.7); x.fillStyle = night ? '#fff0c4' : '#ffe0ac'; x.fillRect(W * a - 30 - q * 40 + rnd(i) * (60 + q * 60), horizon + 3 + q * 300, 12 + q * 26, 2); }
    x.globalAlpha = 1;
    for (const [a, y, s] of [[0.13, 505, 1], [0.41, 480, 0.6], [0.55, 530, 1.2], [0.87, 495, 0.8]]) { const p = W * a; x.fillStyle = tone('#ffffff', 0); x.beginPath(); x.moveTo(p, y - 58 * s); x.lineTo(p + 30 * s, y - 6 * s); x.lineTo(p, y - 6 * s); x.moveTo(p - 4 * s, y - 48 * s); x.lineTo(p - 20 * s, y - 6 * s); x.lineTo(p - 4 * s, y - 6 * s); x.fill(); x.fillStyle = tone('#8a4a3a'); x.beginPath(); x.moveTo(p - 24 * s, y - 3 * s); x.lineTo(p + 32 * s, y - 3 * s); x.lineTo(p + 20 * s, y + 7 * s); x.lineTo(p - 16 * s, y + 7 * s); x.fill(); }
    const shore = a => 800 + wave(a / 190, 9) * 46; land(a => shore(a) - 16, tone('#a9dcd8')); land(shore, tone('#fbfbf7')); land(a => shore(a) + 13, tone('#c9b48c')); land(a => shore(a) + 44 + wave(a / 90, 5) * 10, tone('#ead9b4'));
  }
  if (name === 'city') {
    const lit = night ? 0.5 : time === 'evening' ? 0.34 : 0;
    [[0.5, 330, 300, 60, ['#8fa3b5', '#9db0c0']], [0.2, 450, 230, 90, ['#a9a39b', '#8b95a0', '#b8a898']], [0, 590, 190, 150, ['#c9b8a4', '#a8745c', '#8d969c', '#ded5c6', '#7e6a5c']]].forEach(([far, top, vary, wide, cols], r) => {
      for (let a = -40, i = r * 100; a < W; i++) {
        const w = wide * (0.6 + rnd(i) * 0.7), y = top + rnd(i + 0.3) * vary, c = tone(cols[Math.floor(rnd(i + 0.6) * cols.length)], night ? far * 0.55 : far); x.fillStyle = c; x.fillRect(a, y, w + 1, H - y);
        x.fillStyle = blend(c, '#000000', 0.1); x.fillRect(a + w * 0.72, y, w * 0.28 + 1, H - y); x.fillStyle = blend(c, '#ffffff', night ? 0.06 : 0.25); x.fillRect(a, y, w, 3 + r * 2);
        if (r === 2 && rnd(i + 0.8) > 0.55) { x.fillStyle = blend(c, '#000000', 0.2); x.fillRect(a + w * 0.2, y - 34, 38, 34); x.fillRect(a + w * 0.6, y - 60, 3, 60); }
        const sx = [9, 15, 27][r], sy = [13, 21, 40][r], ww = sx * 0.5, wh = sy * 0.52;
        for (let u = a + sx * 0.5, n = 0; u < a + w - sx * 0.7; u += sx) for (let v = y + sy * 0.6; v < H; v += sy, n++) { const on = rnd(i * 31 + n) < lit; x.fillStyle = on ? ['#ffd98a', '#ffe9b8', '#ffc56e'][n % 3] : blend(c, night ? '#060a1c' : '#40566a', 0.38 - far * 0.25); x.fillRect(u, v, ww, wh); }
        a += w + (r === 2 && rnd(i + 0.9) > 0.6 ? 26 : 0);
      }
    });
  }
  if (name === 'mountain') {
    const peak = a => 520 - 330 * Math.abs(hilly(a / 330, 12) - 0.12) * 1.15; land(peak, tone('#6f87a3', 0.38));
    x.save(); x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 6) x.lineTo(a, peak(a)); x.lineTo(W, H); x.clip(); x.fillStyle = tone('#ffffff', 0.12); x.beginPath(); x.moveTo(0, 0); for (let a = 0; a <= W; a += 9) x.lineTo(a, 292 + (rnd(a) - 0.5) * 34 + wave(a / 40, 6) * 26); x.lineTo(W, 0); x.fill(); x.restore();
    land(a => 545 - 120 * hilly(a / 240, 31), tone('#5f8478', 0.28)); land(a => 610 - 110 * hilly(a / 200, 52), tone('#517a55', 0.1));
    pines(x, W, 640, 60, tone('#33563f'), 1); land(a => 690 - 40 * hilly(a / 300, 71), tone('#83a45a')); land(a => 780 - 50 * hilly(a / 260, 91), tone('#9dbb68'));
    for (let i = 0; i < 500; i++) { x.globalAlpha = 0.8; disc(rnd(i) * W, 780 + rnd(i + 0.5) * 220, 1.5 + rnd(i + 0.2) * 3, tone(['#fff6da', '#f2c94c', '#e88fa0', '#ffffff'][i % 4])); } x.globalAlpha = 1;
  }
  if (name === 'snow') {
    land(a => 500 - 210 * hilly(a / 330, 15), tone('#c3d0de', 0.3)); land(a => 600 - 130 * hilly(a / 250, 35), tone('#dfe8f0', 0.12));
    pines(x, W, 640, 54, tone('#5b7672', 0.1), 1, tone('#f4f8fb')); land(a => 680 - 50 * hilly(a / 280, 75), tone('#eef3f7')); pines(x, W, 800, 13, tone('#3f5a54'), 2.3, tone('#ffffff')); land(a => 800 - 40 * hilly(a / 300, 95), tone('#fafcfd'));
    for (let i = 0; i < 1100; i++) { x.globalAlpha = 0.45 + rnd(i + 0.1) * 0.5; disc(rnd(i) * W, rnd(i + 0.5) * H, 1.4 + rnd(i + 0.2) * 3.2, night ? '#d5def5' : '#ffffff'); } x.globalAlpha = 1;
  }
}
function pines(x, W, base, n, c, s, snow) {
  for (let i = 0; i < n; i++) { const a = (i + rnd(i + s * 9) * 0.9) / n * W, h = (70 + rnd(i + 0.3 + s) * 70) * s, w = h * 0.24; for (let j = 0; j < 4; j++) { const y = base - h + j * h * 0.2, q = w * (0.45 + j * 0.2), b = y + h * 0.36; x.fillStyle = blend(c, '#000000', j * 0.03); x.beginPath(); x.moveTo(a, y); x.lineTo(a + q, b); x.lineTo(a - q, b); x.fill(); if (snow) { x.fillStyle = snow; x.beginPath(); x.moveTo(a, y); x.lineTo(a + q * 0.75, y + h * 0.27); x.lineTo(a + q * 0.15, y + h * 0.17); x.lineTo(a - q * 0.35, y + h * 0.26); x.lineTo(a - q * 0.6, y + h * 0.21); x.fill(); } } }
}
// 窓のふちにかかる枝。まん中は空をあけておく
function foliage(x, kind, tone = c => c) {
  x.lineCap = 'round';
  if (kind === 'sakura') {
    x.strokeStyle = tone('#5c453d'); const twig = pts => { for (let i = 1; i < pts.length; i++) { x.lineWidth = pts[i][2]; x.beginPath(); x.moveTo(pts[i - 1][0], pts[i - 1][1]); x.lineTo(pts[i][0], pts[i][1]); x.stroke(); } };
    twig([[1060, 60], [880, 150, 26], [700, 190, 20], [520, 280, 13], [380, 300, 8]]); twig([[880, 150], [800, 300, 14], [760, 420, 9]]); twig([[700, 190], [560, 130, 10], [430, 120, 6]]); twig([[-30, 960], [120, 860, 18], [230, 830, 12], [330, 740, 7]]); twig([[120, 860], [130, 740, 9], [180, 650, 5]]);
    const pink = ['#f7c9d4', '#fbdde4', '#f3b3c4', '#fdeef1'].map(c => tone(c)), spots = [[930, 130], [840, 200], [730, 170], [640, 230], [540, 270], [430, 300], [370, 290], [800, 310], [770, 410], [590, 140], [450, 120], [1000, 60], [90, 880], [200, 830], [290, 770], [330, 730], [130, 750], [180, 650], [30, 930]];
    spots.forEach(([a, b], g) => { for (let i = 0; i < 15; i++) { const n = g * 40 + i, p = rnd(n) * 6.283, q = Math.sqrt(rnd(n + 0.4)) * 66, r = 13 + rnd(n + 0.7) * 8, cx = a + Math.cos(p) * q, cy = b + Math.sin(p) * q * 0.8, turn = rnd(n + 0.2) * 6; x.fillStyle = pink[i % 4]; for (let k = 0; k < 5; k++) { const e = turn + k * 1.2566; x.beginPath(); x.ellipse(cx + Math.cos(e) * r * 0.62, cy + Math.sin(e) * r * 0.62, r * 0.6, r * 0.46, e, 0, 7); x.fill(); } x.fillStyle = tone('#d9738c'); x.beginPath(); x.arc(cx, cy, r * 0.2, 0, 7); x.fill(); } });
    for (let i = 0; i < 16; i++) { x.fillStyle = pink[i % 4]; x.beginPath(); x.ellipse(rnd(i + 0.5) * 1024, 380 + rnd(i + 0.9) * 560, 10, 6, rnd(i) * 6, 0, 7); x.fill(); }
    return;
  }
  const green = ['#5f7f4a', '#7c9a5c', '#94ad6e', '#4d6b40', '#a9bd84'].map(c => tone(c));
  [[120, 900, 300, 210], [330, 1000, 240, 150], [930, 150, 260, 190], [1000, 400, 170, 200]].forEach(([cx, cy, rx, ry], g) => { for (let i = 0; i < 170; i++) {
    const n = g * 200 + i, a = rnd(n) * 6.283, q = Math.sqrt(rnd(n + 0.37)), l = 20 + rnd(n + 0.71) * 20;
    x.save(); x.translate(cx + Math.cos(a) * q * rx, cy + Math.sin(a) * q * ry); x.rotate(rnd(n + 0.13) * 6.283); x.fillStyle = green[Math.floor(rnd(n + 0.53) * 5)]; x.beginPath(); x.ellipse(0, 0, l, l * 0.42, 0, 0, 6.3); x.fill(); x.restore(); } });
}

// ---------- 窓への貼りつけ ----------
const PANO = [2800, 1000]; // 横7m × 高さ2.5m
const FAR = new THREE.MeshBasicMaterial({ color: '#ffffff' }); let farKey = '';
function farView(name, time) { // 遠くの景色(リアル)。同じ景色・時間なら描き直さない
  FAR.color.setScalar(AIR[time].glow); if (farKey === name + time) return FAR; farKey = name + time;
  const fresh = !FAR.map; FAR.map?.dispose(); FAR.map = canvasTexture(...PANO, (x, w, h) => scenery(x, w, h, name, time)); FAR.map.wrapS = THREE.MirroredRepeatWrapping; if (fresh) FAR.needsUpdate = true; return FAR;
}
const nearView = name => { // 葉や花びらに、日が透けるように少し光らせる
  const m = picturePaint('near-' + name, 1024, 1024, x => { x.clearRect(0, 0, 1024, 1024); foliage(x, name); }, { alphaTest: 0.35, side: THREE.DoubleSide });
  if (!m.emissiveMap) { m.map.wrapS = m.map.wrapT = THREE.MirroredRepeatWrapping; m.emissiveMap = m.map; m.emissive.set('#ffffff'); m.userData.day = name === 'sakura' ? 2.2 : 1.1; m.emissiveIntensity = m.userData.day * envPower; m.needsUpdate = true; } return m;
};
// 壁 g の穴 [x0, x1, y0, y1] の外に景色を置く。n は壁の番号、i は何番目の窓か
function hangView(g, name, time, [x0, x1, y0, y1], n, i, depth) {
  if (!deepNow(name) && hangVista(g, name, time, [x0, x1, y0, y1], n, i, depth)) return;
  if (deepNow(name)) return hangDeep(g, name, time, [x0, x1, y0, y1], n, depth); name = plainOf(name);
  if (CUTOUT[name]) { vistaFlat(g, 'sky', time, [x0, x1, y0, y1], n, i, depth + 0.05); return vistaNear(g, name, [x0, x1, y0, y1], n, i, depth); }
  vistaFlat(g, name, time, [x0, x1, y0, y1], n, i, depth);
}
const vistaNear = (g, name, rect, n, i, depth, fit) => vistaFlat(g, name, '', rect, n, i, depth, fit);
function vistaFlat(g, name, time, [x0, x1, y0, y1], n, i, depth, fit) { // fit は、手前の葉や花の大きさと位置(vista.js)
  const near = CUTOUT[name], e = near ? y1 - y0 > 2.4 ? 0.02 : 0.1 : 0.02, w = x1 - x0 + e * 2, h = y1 - y0 + e * 2, geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, long = w / h > 1.6, wide = long ? w / h : Math.min(1, w / h * 1.3), high = long ? 1 : Math.min(1, h / w * 1.3);
  for (let v = 0; v < uv.count; v++) {
    let a = uv.getX(v), b = uv.getY(v); if (fit) { a = 0.5 + (a - 0.5 - fit.x / w) / fit.z; b = 0.5 + (b - 0.5 - fit.y / h) / fit.z; }
    if (near) uv.setXY(v, (i + n) % 2 ? wide * (1 - a) : 1 - wide * (1 - a), 1 - high * (1 - b)); // となりの窓とは左右を逆にする
    else uv.setXY(v, 0.5 + (cx + (a - 0.5) * w) / 7 * (n % 2 ? -1 : 1), (cy + (b - 0.5) * h) / 2.5);
  }
  const m = new THREE.Mesh(geo, near ? nearView(name) : farView(name, time)); m.position.set(cx, cy, -depth - (near ? 0.04 : 0.006)); m.castShadow = !!near; m.userData.geo = true; g.add(m);
}
// かわいいモードの窓は、ガラスに絵を貼る。どの大きさでも絵がゆがまないように切りとる
const skyPane = (w, h) => cached(geoCache, 'sky' + w + '-' + h, () => { const g = new THREE.PlaneGeometry(w - 0.06, h - 0.06), uv = g.attributes.uv, a = Math.min(1, w / h), b = Math.min(1, h / w); for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * a, 0.5 + (uv.getY(i) - 0.5) * b); return g; });
function toyScene(x, name, time) { // 512 × 512
  if (!CUTOUT[name]) { const c = document.createElement('canvas'); [c.width, c.height] = PANO; scenery(c.getContext('2d'), ...PANO, name, time); return x.drawImage(c, 900, 90, 780, 780, 0, 0, 512, 512); }
  const A = AIR[time], g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, A.sky[0]); g.addColorStop(1, A.sky[1]); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.scale(0.5, 0.5); foliage(x, name, c => blend(c, A.tint, A.k * 0.75));
}

// ---------- 床までの窓の外に見える、ベランダと縁側 ----------
// 昼の色で1回だけ描いて、時間帯の色は材質の色でかぶせる
const DECK_H = 1.3, DECK_TONE = { morning: '#fff0e0', noon: '#ffffff', evening: '#eeb596', night: '#46527c' }, decks = []; let deckTime = 'noon';
const deckColor = m => m.color.set(DECK_TONE[deckTime]).multiplyScalar(REAL ? AIR[deckTime].glow * 0.54 : 1);
const deckTone = time => { deckTime = time; decks.forEach(deckColor); };
const deckPaint = (kind, w) => cached(matCache, ['deck', kind, w.toFixed(2)].join(), () => {
  const s = 640, m = new THREE.MeshBasicMaterial({ map: canvasTexture(Math.round(w * s), DECK_H * s, (x, W, H) => drawDeck(x, W, H, s, kind)), transparent: true, depthWrite: false });
  m.map.wrapS = m.map.wrapT = THREE.ClampToEdgeWrapping; decks.push(m); deckColor(m); return m;
});
function drawDeck(x, W, H, s, kind) {
  const wood = kind === 'engawa', far = 0.38, k = 0.8, mid = W / 2, Y = y => H - y * s, rise = t => far * t * (1 + (1 - k) / k) / (1 + t * (1 - k) / k), shrink = t => 1 - (1 - k) * rise(t) / far; // t は奥行き(0が窓、1が手すり)
  const X = (px, t) => mid + (px - mid) * shrink(t), quad = (a, b, t0, t1, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(X(a, t0), Y(rise(t0))); x.lineTo(X(b, t0), Y(rise(t0))); x.lineTo(X(b, t1), Y(rise(t1))); x.lineTo(X(a, t1), Y(rise(t1))); x.fill(); };
  x.clearRect(0, 0, W, H); const cols = wood ? ['#b58a5e', '#a97e54', '#bd9367', '#b0855a'] : ['#a89a88', '#9c8e7d', '#b0a391', '#a19382'], n = wood ? 7 : 9, L = -W * 0.4, R = W * 1.4;
  x.fillStyle = wood ? '#5a4029' : '#5d554b'; x.fillRect(0, Y(far), W, far * s);
  for (let r = 0; r < n; r++) for (let a = L - rnd(r + 3) * s, i = 0; a < R; i++) { // 板は壁と平行。つなぎ目を1列ごとにずらす
    const len = s * (wood ? 1.8 : 0.9), t0 = (r + 0.05) / n, t1 = (r + 0.95) / n, c = cols[Math.floor(rnd(r * 7 + i) * 4)]; quad(a + 2, a + len - 2, t0, t1, c);
    for (let g = 0; g < 7; g++) { const t = t0 + (t1 - t0) * rnd(r * 31 + i * 7 + g), u = a + rnd(r + i * 3 + g * 1.7) * len * 0.6; quad(u, u + len * 0.35, t, t + 0.006, 'rgba(60,42,26,.13)'); } a += len; }
  for (let i = -4; i < 26; i++) quad(i * s * 0.115 + s * 0.02, i * s * 0.115 + s * 0.034, 0.45, 1, 'rgba(40,34,40,.1)'); // 手すりの影
  const sh = x.createLinearGradient(0, Y(0), 0, Y(far)); sh.addColorStop(0, 'rgba(40,34,40,.4)'); sh.addColorStop(0.5, 'rgba(40,34,40,.08)'); sh.addColorStop(1, 'rgba(40,34,40,0)'); x.fillStyle = sh; x.fillRect(0, Y(far), W, far * s);
  const bar = (px, y, bw, bh, c) => { x.fillStyle = c; x.fillRect(px, Y(y + bh), bw, bh * s); x.fillStyle = 'rgba(255,255,255,.22)'; if (bw > bh * s) x.fillRect(px, Y(y + bh), bw, Math.max(2, bh * s * 0.2)); else x.fillRect(px, Y(y + bh), bw * 0.28, bh * s); };
  if (wood) {
    bar(0, far - 0.012, W, 0.03, '#8a6440'); for (let p = mid - s * 1.72; p < W; p += s * 0.86) bar(p - s * 0.024, far + 0.01, s * 0.048, 0.6, '#835d3a');
    bar(0, far + 0.2, W, 0.028, '#8f6843'); bar(0, far + 0.4, W, 0.028, '#8f6843'); bar(0, far + 0.59, W, 0.048, '#946c46');
  } else {
    bar(0, far - 0.01, W, 0.05, '#b9b4ab'); for (let i = -14; i <= 14; i++) bar(mid + (i + 0.5) * s * 0.094 - s * 0.006, far + 0.09, s * 0.012, 0.72, '#34343a');
    bar(0, far + 0.085, W, 0.02, '#2f2f35'); for (const p of [-1.5, -0.5, 0.5, 1.5]) bar(mid + p * s * 1.316 - s * 0.013, far + 0.03, s * 0.026, 0.79, '#2b2b31'); bar(0, far + 0.8, W, 0.034, '#2b2b31');
  }
}
const deckPlane = w => cached(geoCache, 'deck' + w.toFixed(2), () => new THREE.PlaneGeometry(w, DECK_H));
function hangDeck(g, kind, [x0, x1, y0], depth) { const w = x1 - x0, m = new THREE.Mesh(deckPlane(w), deckPaint(kind, w)); m.position.set((x0 + x1) / 2, y0 + DECK_H / 2, -depth - 0.003); g.add(m); }

// ---------- すりガラス ----------
// 外の景色を大きくぼかして白くまぜる。形は分からず、明るさと色だけが残る
const HAZE = new THREE.MeshBasicMaterial({ color: '#ffffff' }); let hazeKey = '', hazeNow = ['leaf', 'noon'], hazeUsed = false;
const HAZE_DYE = { momiji: '#cf5a2c' }; // すりガラスにうつる色が、代わりの景色と違うとき
function drawHaze(name, time) {
  const dye = REAL && HAZE_DYE[name], own = ownPic(name) && name, ownKey = own ? own + vistaOf(own).t : ''; hazeNow = [name, time]; name = plainOf(name); if (!hazeUsed) return; HAZE.color.setScalar(REAL ? AIR[time].glow * (time === 'night' ? 0.6 : 0.85) : 1); if (hazeKey === name + time + dye + ownKey) return; hazeKey = name + time + dye + ownKey;
  const page = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
  const [a, ax] = page(512, 512); ax.save(); if (own) ownHaze(ax, own, time); else toyScene(ax, name, time); ax.restore(); if (dye) { ax.globalAlpha = 0.62; ax.fillStyle = blend(dye, AIR[time].tint, AIR[time].k); ax.fillRect(0, 0, 512, 512); }
  let from = a; for (const n of [128, 32, 8, 5, 16, 64]) { const [c, x] = page(n, n); x.drawImage(from, 0, 0, n, n); from = c; } // 小さくしてから、少しずつ戻すとぼける
  const first = !HAZE.map; HAZE.map?.dispose(); HAZE.map = canvasTexture(512, 1024, (x, w, h) => {
    x.imageSmoothingQuality = 'high'; x.drawImage(from, 2, 2, 60, 60, 0, 0, w, h); x.fillStyle = time === 'night' ? 'rgba(150,165,205,.16)' : 'rgba(255,255,255,.34)'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(40,50,70,.045)'; x.fillRect(rnd(i) * w, rnd(i + 0.5) * h, 1.6, 1.6); }
  }); if (first) HAZE.needsUpdate = true;
}
function hazePane(k, w, h) { if (!hazeUsed) { hazeUsed = true; drawHaze(...hazeNow); } k.add(plainPlane(w - 0.06, h - 0.06), HAZE, 0, 0, REAL ? -0.03 : 0.012).castShadow = false; }
