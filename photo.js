// 写真を入れられる家具と、棚の中身の配色。約束ごとは modern.js と同じ
// photo: true の家具は k.photo(幅, 高さ, 画面か) を使う。写真が入っていればその材質、なければ null が返る
// fill: '中身' の家具は、中に入っている物の色を k.f(もとの色, 番号) に通す

// 棚の中身の配色
const MIXES = {
  mono: ['モノトーン', '#26262a', '#e9e7e2', '#8d8c8a', '#4b4b4e', '#c9c7c2', '#f4f2ee'],
  natural: ['ナチュラル', '#c3a47c', '#efe9dc', '#8f7c62', '#dccdb0', '#a8977d', '#f4f0e6'],
  blue: ['ブルー', '#3f5f7d', '#dfe5e8', '#7f9db5', '#26394f', '#b4c6d1', '#ece7dc'],
  green: ['グリーン', '#5d7358', '#e6e5d6', '#93a583', '#34463a', '#bcc5a8', '#d8c79c'],
  antique: ['アンティーク', '#6b3b2c', '#d9c7a3', '#3e4a3f', '#8a5f3c', '#2f2a2a', '#a98a5b'],
  pink: ['ピンク', '#d99aa5', '#f4e9e4', '#b76e7e', '#ecc9c6', '#8f5a63', '#e8dcc8'],
  colorful: ['カラフル', '#c9553d', '#f1ede4', '#3f7a94', '#e0b04a', '#5f9068', '#6f5f9a'],
};
const mixOf = key => cached(matCache, 'mix' + key + REAL, () => {
  const tune = (c, h, s, l) => { const q = new THREE.Color(c), v = q.getHSL({}); return '#' + q.setHSL(v.h + h, Math.min(1, v.s * s), Math.min(0.95, Math.max(0.08, v.l + l))).getHexString(); };
  const list = MIXES[key]?.slice(1) || [key, tune(key, 0, 0.45, 0.32), tune(key, 0.02, 0.8, -0.13), tune(key, -0.02, 0.8, 0.16), tune(key, 0.03, 0.55, 0.05), tune(key, 0, 0.2, 0.4)];
  return REAL ? list : list.map(c => tune(c, 0, 1.3, 0.03)); // かわいいモードは少し明るく
});

Object.assign(Kit.prototype, {
  f(col, i = 0) { if (!this.fc) return col; const p = mixOf(this.fc); return M(col.m || 'matte', p[i % p.length]); },
  photo(w, h, screen) {
    if (!this.pic) return null;
    const { img, fit, pos } = this.pic, W = w > h ? 1024 : Math.round(1024 * w / h), H = w > h ? Math.round(1024 * h / w) : 1024, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const t = canvasTexture(W, H, x => {
      const s = (fit ? Math.min : Math.max)(W / iw, H / ih); x.fillStyle = screen ? '#0d0d0f' : '#f3f0ea'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
      x.drawImage(img, (W - iw * s) * (fit ? 0.5 : pos), (H - ih * s) * (fit ? 0.5 : pos), iw * s, ih * s);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m = screen ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setScalar(REAL ? 1.25 : 1) }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
    if (!screen) { m.userData.env = 0.7; m.envMapIntensity = 0.7 * envPower; realMats.push(m); }
    (this.g.userData.pics ||= []).push(m); return m;
  },
});
// 使い終わった写真の材質を片づける
function dropPics(g) { for (const m of g.userData.pics || []) { m.map.dispose(); m.dispose(); const i = realMats.indexOf(m); if (i >= 0) realMats.splice(i, 1); } g.userData.pics = null; }
const plainPlane = (w, h) => cached(geoCache, ['plane', w, h].join(), () => new THREE.PlaneGeometry(w, h));

const hills = (sky, sun, tones, sx, sy) => (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h * 0.75); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = sun; x.beginPath(); x.arc(w * sx, h * sy, Math.min(w, h) * 0.08, 0, 7); x.fill();
  tones.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let s = 0; s <= 40; s++) { const u = s / 40; x.lineTo(u * w, h * (0.52 + i * 0.13 + Math.sin(u * (4 - i * 0.6) + i * 2.1) * 0.06 + Math.sin(u * 11 + i) * 0.012)); } x.lineTo(w, h); x.fill(); });
};
Object.assign(ART, {
  dawn: hills(['#b9c7d2', '#efdcc6'], '#f6ead2', ['#9fb0b4', '#7b938f', '#566f66', '#3a4f47'], 0.68, 0.34),
  dusk: hills(['#7f8aa3', '#e6b495'], '#f4dcb0', ['#a98a8c', '#7d6a78', '#544e62'], 0.32, 0.4),
  sea: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [[0, '#a9c0cc'], [0.45, '#e9e1d2'], [0.46, '#5f8796'], [0.76, '#8fb0b2'], [0.8, '#e2d4bb'], [1, '#cdb994']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 34; i++) { const y = h * (0.49 + rnd(i) * 0.27), a = rnd(i + 40) * w; x.lineWidth = 1 + (y / h - 0.45) * 10; x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo(a + w * 0.04, y - 4, a + w * (0.05 + rnd(i + 9) * 0.1), y); x.stroke(); } },
});

const PHOTO = {
  pstand: { group: 'small', name: '写真立て', small: true, photo: true, w: 0.2, d: 0.16, h: 0.26, m: 'wood', rc: '#8a6248', build: k => {
    const g = k.sub(0, 0.002, 0.035, -0.2); g.box(0.18, 0.24, 0.008, 0, 0, -0.004, IRON, 0.001); for (const s of [-1, 1]) { g.box(0.018, 0.24, 0.018, s * 0.081, 0, 0.004, k.c, 0.003); g.box(0.146, 0.018, 0.018, 0, s > 0 ? 0.222 : 0, 0.004, k.c, 0.003); }
    g.add(plainPlane(0.146, 0.206), k.photo(0.146, 0.206) || picturePaint('dawn', 512, 722, ART.dawn), 0, 0.12, 0.003); k.rod([0, 0.005, -0.07], [0, 0.17, -0.005], 0.005, IRON); } },
  pmonitor: { group: 'small', name: 'デスクトップPC', small: true, photo: true, w: 0.62, d: 0.42, h: 0.46, m: 'metal', rc: '#d6d7d9', build: k => {
    k.box(0.22, 0.01, 0.17, 0, 0, -0.1, k.c, 0.004); const s = k.box(0.07, 0.2, 0.012, 0, 0.008, -0.15, k.c, 0.004); s.rotation.x = 0.12; k.box(0.6, 0.36, 0.022, 0, 0.1, -0.115, k.c, 0.01); k.box(0.588, 0.348, 0.004, 0, 0.106, -0.105, IRON, 0.002);
    k.add(plainPlane(0.57, 0.32), k.photo(0.57, 0.32, true) || glowPaint(REAL ? '#8b9196' : '#bfe3f2'), 0, 0.28, -0.1015);
    k.box(0.34, 0.012, 0.11, -0.05, 0, 0.13, k.c, 0.004); for (let j = 0; j < 4; j++) k.box(0.322, 0.004, 0.019, -0.05, 0.011, 0.093 + j * 0.0245, M('matte', '#eceae4'), 0.002); k.ball(0.03, 0.2, 0.004, 0.13, M('gloss', '#f4f2ee'), 0.9, 0.55, 1.5); } },
  psquare: { group: 'wall', name: '正方形のフレーム', wall: true, photo: true, w: 0.5, h: 0.5, d: 0.04, y: 1.5, m: 'wood', rc: '#c99a68', build: k => framed(k, 0.5, 0.5, 'dusk', 0.05) },
  pcanvas: { group: 'wall', name: '大きなキャンバス', wall: true, photo: true, w: 1.5, h: 1, d: 0.04, y: 1.5, m: 'fabric', rc: '#e9e4da', build: k => { k.box(1.5, 1, 0.034, 0, -0.5, 0.018, k.c, 0.004); k.add(plainPlane(1.494, 0.994), k.photo(1.494, 0.994) || picturePaint('sea', 1024, 681, ART.sea), 0, 0, 0.0355); } },
};
joinCatalog(PHOTO, 'modern');
