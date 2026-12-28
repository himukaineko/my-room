// リアルに合う、大きな冷蔵庫。前からある冷蔵庫(furniture.js)とまるい冷蔵庫(retro.js)は、かわいい用としてそのまま。約束ごとは modern.js と同じ
Object.assign(ART, {
  ondo: (x, w, h) => { x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, n, a] of [['冷蔵', '3°', 0.27], ['冷凍', '-18°', 0.73]]) { x.fillStyle = '#8fa6b4'; x.font = `600 ${h * 0.2}px "Hiragino Sans","Yu Gothic",sans-serif`; x.fillText(t, w * a, h * 0.24); x.fillStyle = '#e4f2fa'; x.font = `500 ${h * 0.42}px "Helvetica Neue",Arial,sans-serif`; x.fillText(n, w * a, h * 0.63); } },
  sawaru: (x, w, h) => { x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; ['冷蔵', '製氷', '冷凍', '野菜', '節電'].forEach((t, i) => { const y = h * (0.1 + i * 0.2); x.fillStyle = i === 4 ? '#8fd0a4' : '#cfdde4'; x.font = `600 ${w * 0.27}px "Hiragino Sans","Yu Gothic",sans-serif`; x.fillText(t, w / 2, y); for (let j = 0; j < 3; j++) { x.globalAlpha = j < 2 ? 1 : 0.25; x.fillRect(w * (0.26 + j * 0.18), y + h * 0.045, w * 0.12, h * 0.012); } x.globalAlpha = 1; }); },
  mizu: (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#50575c'); g.addColorStop(0.3, '#24282b'); g.addColorStop(1, '#131517'); x.fillStyle = g; x.fillRect(0, 0, w, h); const l = x.createRadialGradient(w / 2, 0, 2, w / 2, 0, h * 0.8); l.addColorStop(0, 'rgba(190,225,245,.6)'); l.addColorStop(1, 'rgba(160,210,240,0)'); x.fillStyle = l; x.fillRect(0, 0, w, h); },
});
const SEAL = M('matte', '#2a2a2c');
// 扉。うしろに黒いパッキンがのぞく
const fridgeDoor = (k, w, h, x, y, z, t, r, col = k.c) => { k.box(w - 0.02, h - 0.02, 0.02, x, y + 0.01, z - t - 0.006, SEAL, 0.004); return k.box(w, h, t, x, y, z - t / 2, col, r); };
const slits = (k, n, w, x, y, z) => { for (let i = 0; i < n; i++) k.box(w, 0.004, 0.002, x, y + i * 0.0085, z, M('matte', '#0f0f10'), 0.0005).castShadow = false; };

let BIG_FRIDGES; // 種類ごとの大きさ
function bigFridge(k) {
  const F = BIG_FRIDGES[k.pose], W = F.w - 0.02, H = F.h, Z = F.d / 2 - (k.pose === 'kannon' ? 0.004 : 0.04), T = 0.055, back = -F.d / 2 + 0.01, side = shade(k.c, REAL ? -0.08 : -0.04), deep = Z - T - 0.016 - back, G = M('gloss', '#0f1012');
  for (const s of [-1, 1]) { k.cyl(0.02, 0.024, 0.03, s * (W / 2 - 0.05), 0, Z - 0.13, SEAL); k.cyl(0.02, 0.024, 0.03, s * (W / 2 - 0.05), 0, back + 0.06, SEAL); }
  k.box(W, H - 0.03, deep, 0, 0.022, back + deep / 2, side, 0.008); k.box(W - 0.02, 0.055, 0.02, 0, 0.024, Z - T - 0.006, SEAL, 0.003); slits(k, 4, W - 0.12, 0, 0.034, Z - T + 0.0045);
  for (const s of k.pose === 'nidoa' ? [1] : [-1, 1]) k.box(0.075, 0.018, 0.1, s * (W / 2 - 0.045), H - 0.0185, Z - 0.07, SEAL, 0.004); const y0 = 0.085, top = H - 0.018, g = 0.007;
  const bar = (x, y, l) => { k.rod([x, y, Z + 0.032], [x, y + l, Z + 0.032], 0.0088, k.c2); for (const q of [y + 0.05, y + l - 0.05]) k.rod([x, q, Z - 0.002], [x, q, Z + 0.032], 0.0066, k.c2); };
  const lit = (key, w, h, x, y, up = 0) => { k.box(w + 0.01, h + 0.01, 0.003, x, y - h / 2 - 0.005, Z + 0.0008 + up, G, 0.002); const m = k.add(plainPlane(w, h), cached(matCache, 'hyoji' + key + REAL, () => { const t = canvasTexture(512, Math.round(512 * h / w), ART[key]); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshBasicMaterial({ map: t }); }), x, y, Z + 0.0028 + up); m.castShadow = false; };
  if (k.pose === 'nidoa') { // 上が冷蔵、下が冷凍。縦の長い取っ手
    const m = 0.71; fridgeDoor(k, W, m - y0, 0, y0, Z, T, 0.006); fridgeDoor(k, W, top - m - g, 0, m + g, Z, T, 0.006); bar(-W / 2 + 0.05, m + 0.06, 0.7); bar(-W / 2 + 0.05, m - 0.49, 0.43); lit('ondo', 0.1, 0.045, 0.02, top - 0.12); k.box(0.05, 0.006, 0.05, W / 2 - 0.04, m, Z - 0.035, STEEL, 0.002); return;
  }
  if (k.pose === 'america') { // 左が冷凍、右が冷蔵。左の扉から水と氷が出る
    const a = W * 0.43, b = W - a - g, xa = -W / 2 + a / 2, xb = W / 2 - b / 2, X = -W / 2 + a + g / 2; fridgeDoor(k, a, top - y0, xa, y0, Z, T, 0.007); fridgeDoor(k, b, top - y0, xb, y0, Z, T, 0.007); bar(X - 0.04, 0.55, 0.92); bar(X + 0.04, 0.55, 0.92);
    const x = xa - 0.035, y = 0.98; k.box(0.216, 0.37, 0.006, x, y, Z + 0.002, k.c2, 0.004); k.box(0.2, 0.354, 0.004, x, y + 0.008, Z + 0.0042, G, 0.003); flatArt(k, 'mizu', 0.176, 0.215, x, y + 0.128, Z + 0.0068, 256, { roughness: 0.35 }); lit('ondo', 0.15, 0.066, x, y + 0.302, 0.005);
    k.box(0.186, 0.012, 0.03, x, y + 0.014, Z + 0.018, k.c2, 0.003); slits(k, 1, 0.15, x, y + 0.019, Z + 0.0335); k.box(0.09, 0.024, 0.026, x, y + 0.215, Z + 0.016, SEAL, 0.004); for (const s of [-1, 1]) { k.cyl(0.009, 0.007, 0.022, x + s * 0.024, y + 0.195, Z + 0.018, M('metal', '#8a8c90')); const p = k.box(0.03, 0.062, 0.005, x + s * 0.024, y + 0.122, Z + 0.013, M('gloss', '#3a4046'), 0.002); p.rotation.x = 0.12; } return;
  }
  // 観音開き。下は製氷室と、3つの引き出し。手をかけるみぞがある
  const gap = (w, x, y) => { k.box(w - 0.004, 0.018, 0.012, x, y - 0.018, Z - 0.008, SEAL, 0.002); k.box(w, 0.0042, 0.0125, x, y - 0.0215, Z - 0.004, k.c2, 0.001); }, w2 = (W - g) / 2, m = 0.905; // みぞの下の、金属のふち
  for (const s of [-1, 1]) { fridgeDoor(k, w2, top - m, s * (w2 + g) / 2, m, Z, T, 0.007); gap(w2 - 0.01, s * (w2 + g) / 2, m - 0.001); }
  const yi = 0.685, yf = 0.37, a = W * 0.36, b = W - a - g; fridgeDoor(k, a, m - 0.028 - yi, -W / 2 + a / 2, yi, Z, T, 0.006); fridgeDoor(k, b, m - 0.028 - yi, W / 2 - b / 2, yi, Z, T, 0.006); gap(W - 0.01, 0, yi - 0.001);
  fridgeDoor(k, W, yi - 0.028 - yf, 0, yf, Z, T, 0.006); gap(W - 0.01, 0, yf - 0.001); fridgeDoor(k, W, yf - 0.028 - y0, 0, y0, Z, T, 0.006); lit('sawaru', 0.034, 0.2, -g / 2 - 0.042, 1.36); k.box(0.052, 0.009, 0.0022, 0.075, top - 0.075, Z + 0.0005, k.c2, 0.0008);
}
{ const T = ['本体', '取っ手', STEEL, ['#c9ced6', DARK, '#e0b45a']];
  joinCatalog({ mfridge: { tinted: true, group: 'store', name: '大きな冷蔵庫', w: 0.75, d: 0.7, h: 1.83, top: 1.83, m: 'gloss', rc: '#55504b', two: T, forms: { kannon: ['観音開き'], nidoa: ['2ドア'], america: ['アメリカン'] }, build: bigFridge } }, 'modern');
  const steel = { m: 'metal', rc: '#c6c8ca', pal: ['#c6c8ca', ...FABRIC] }; FORMS.mfridge = BIG_FRIDGES = { kannon: CATALOG.mfridge, nidoa: { ...CATALOG.mfridge, ...steel, w: 0.625, h: 1.8, top: 1.8 }, america: { ...CATALOG.mfridge, ...steel, w: 0.9375, h: 1.78, top: 1.78 } };
}
