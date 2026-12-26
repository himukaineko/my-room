// 猫。柄(coat)とポーズ(pose)を選べる置物。正面は +z、原点は体の真ん中の床
const COATS = { // 名前, 一覧の丸の色, 目の色, 鼻の色
  kiji: ['キジトラ', ['#a08a6c', '#3d3027'], '#a9b84a', '#a8625a'], cha: ['茶トラ', ['#dd9c5a', '#b5652b'], '#d79a34', '#d98f86'], saba: ['サバトラ', ['#b7b8ba', '#4a4b50'], '#a8b95a', '#b5736c'],
  mike: ['三毛', ['#f4efe6', '#d98d45', '#2b272a'], '#d0a03c', '#dd9a92'], hachi: ['ハチワレ', ['#26242a', '#f4efe6'], '#c9b23e', '#d98f86'], black: ['黒', ['#26242a', '#26242a'], '#e0b53a', '#2a2427'],
  white: ['白', ['#f5f1ea', '#f5f1ea'], '#6fa8d6', '#e6a59d'], gray: ['グレー', ['#7f8892', '#7f8892'], '#8fbf5a', '#5b5f68'], siam: ['シャム', ['#eadfcd', '#4b382f'], '#5f9fdc', '#4a352d'], sabi: ['サビ', ['#33292a', '#b9703a'], '#d9a93a', '#5a3a34'],
};
const POSES = { // 名前, 幅, 奥行, 高さ
  sit: ['おすわり', 0.27, 0.32, 0.44], loaf: ['香箱座り', 0.25, 0.42, 0.28], curl: ['丸まり', 0.33, 0.33, 0.18], side: ['ごろん', 0.58, 0.32, 0.2], walk: ['おさんぽ', 0.2, 0.54, 0.46], belly: ['へそ天', 0.27, 0.54, 0.2], claw: ['つめとぎ', 0.28, 0.41, 0.56],
};
const pair = f => [1, -1].flatMap(s => f(s)), norm3 = (x, y, z) => vnorm([x, y, z]);
// 骨組み。body は [x,y,z, 太さ], up は背中の向き, legs は [[x,y,z,太さ]…, 足先の向き], head は { at, ax:[右,上,前] か yaw/pitch/roll }
const CATS = {
  sit: () => ({ dz: 0.03, up: norm3(0, 0.3, -1), body: [[0, 0.08, -0.075, 0.078], [0, 0.125, -0.055, 0.075], [0, 0.195, -0.008, 0.061], [0, 0.245, 0.024, 0.05], [0, 0.285, 0.036, 0.041]], head: { at: [0, 0.327, 0.056], pitch: 0.06 },
    legs: pair(s => [[[s * 0.034, 0.185, 0.028, 0.03], [s * 0.03, 0.1, 0.05, 0.02], [s * 0.027, 0.024, 0.06, 0.0155]]]), paws: pair(s => [[[s * 0.027, 0.013, 0.073], [0.017, 0.013, 0.023]], [[s * 0.064, 0.013, 0.03], [0.0165, 0.0135, 0.034]]]), lumps: pair(s => [[[s * 0.06, 0.062, -0.042], [0.034, 0.057, 0.066]]]),
    tail: [[0.01, 0.034, -0.145], [0.062, 0.021, -0.155], [0.112, 0.018, -0.1], [0.118, 0.017, -0.015], [0.088, 0.016, 0.05]], neck: [[0, 0.272, 0.033], [0, 1, 0.12]] }),
  loaf: () => ({ dz: 0.015, up: [0, 1, 0], sleepy: 1, body: [[0, 0.076, -0.125, 0.07], [0, 0.088, -0.05, 0.083], [0, 0.088, 0.04, 0.078], [0, 0.103, 0.1, 0.062], [0, 0.14, 0.128, 0.046]], head: { at: [0, 0.183, 0.146], pitch: 0.1 }, legs: [],
    paws: pair(s => [[[s * 0.027, 0.028, 0.116], [0.026, 0.028, 0.034]]]), lumps: pair(s => [[[s * 0.056, 0.056, -0.1], [0.038, 0.052, 0.07]]]), tail: [[0.01, 0.034, -0.185], [0.062, 0.022, -0.19], [0.1, 0.019, -0.13], [0.108, 0.018, -0.045], [0.1, 0.016, 0.03]], neck: [[0, 0.132, 0.117], [0, 1, 0.45]] }),
  curl: () => { const on = (deg, R, y, r) => { const a = deg * Math.PI / 180; return [Math.sin(a) * R, y, Math.cos(a) * R, r]; }; return { dz: -0.005, up: [0, 1, 0], outward: 1, sleepy: 1, body: [on(-72, 0.082, 0.058, 0.057), on(-125, 0.085, 0.066, 0.066), on(-180, 0.085, 0.068, 0.068), on(125, 0.083, 0.063, 0.062), on(76, 0.08, 0.06, 0.05)], head: { at: [0.048, 0.07, 0.082], yaw: -0.62, pitch: 0.3, roll: 0.28 }, legs: [],
    paws: [[[-0.012, 0.022, 0.112], [0.03, 0.016, 0.018]], [[-0.03, 0.03, 0.085], [0.034, 0.018, 0.022]]], lumps: [[[0, 0.042, 0], [0.075, 0.042, 0.075]], [[-0.075, 0.055, 0.03], [0.045, 0.05, 0.055]]], tail: [on(-85, 0.128, 0.034), on(-58, 0.139, 0.026), on(-30, 0.144, 0.021), on(-5, 0.143, 0.019), on(16, 0.138, 0.018)] }; },
  side: () => ({ dx: 0.035, dz: -0.035, up: norm3(0, 0.4, -1), body: [[-0.16, 0.062, -0.02, 0.06], [-0.08, 0.066, -0.034, 0.066], [0.01, 0.068, -0.04, 0.068], [0.09, 0.067, -0.03, 0.059], [0.145, 0.08, -0.01, 0.045]], head: { at: [0.188, 0.112, 0.012], yaw: 0.22, pitch: 0.08, roll: -0.22 },
    legs: [[[0.1, 0.05, 0.0, 0.03], [0.112, 0.032, 0.08, 0.018], [0.104, 0.021, 0.14, 0.0145]], [[0.07, 0.078, 0, 0.03], [0.058, 0.056, 0.07, 0.018], [0.03, 0.036, 0.125, 0.0145]], [[-0.13, 0.05, 0.01, 0.044], [-0.085, 0.034, 0.075, 0.025], [-0.12, 0.02, 0.14, 0.0155]], [[-0.15, 0.08, 0, 0.045], [-0.12, 0.062, 0.065, 0.026], [-0.17, 0.036, 0.115, 0.0155]]],
    paws: [[[0.102, 0.019, 0.152], [0.017, 0.016, 0.02]], [[0.022, 0.032, 0.135], [0.017, 0.016, 0.02]], [[-0.128, 0.018, 0.156], [0.017, 0.016, 0.025]], [[-0.182, 0.032, 0.13], [0.018, 0.016, 0.025]]], lumps: [], tail: [[-0.21, 0.045, -0.035], [-0.262, 0.026, -0.01], [-0.3, 0.018, 0.04], [-0.3, 0.017, 0.1], [-0.27, 0.016, 0.14]], neck: [[0.143, 0.082, -0.008], [1, 0.55, 0.3]] }),
  walk: () => ({ dz: 0.01, up: [0, 1, 0], body: [[0, 0.205, -0.15, 0.055], [0, 0.198, -0.06, 0.062], [0, 0.198, 0.04, 0.062], [0, 0.215, 0.11, 0.054], [0, 0.252, 0.15, 0.041]], head: { at: [0, 0.288, 0.185], pitch: 0.02 },
    legs: [[[0.034, 0.18, 0.1, 0.032], [0.034, 0.1, 0.118, 0.019], [0.03, 0.024, 0.14, 0.0145]], [[-0.034, 0.18, 0.1, 0.032], [-0.034, 0.1, 0.092, 0.019], [-0.03, 0.024, 0.06, 0.0145]], [[0.036, 0.185, -0.135, 0.046], [0.04, 0.108, -0.13, 0.026], [0.037, 0.07, -0.18, 0.0165], [0.034, 0.022, -0.182, 0.0145]], [[-0.036, 0.185, -0.135, 0.046], [-0.04, 0.108, -0.095, 0.026], [-0.037, 0.068, -0.125, 0.0165], [-0.034, 0.022, -0.105, 0.0145]]],
    paws: [[[0.03, 0.013, 0.153], [0.017, 0.013, 0.023]], [[-0.03, 0.013, 0.073], [0.017, 0.013, 0.023]], [[0.034, 0.013, -0.168], [0.017, 0.013, 0.024]], [[-0.034, 0.013, -0.091], [0.017, 0.013, 0.024]]], lumps: [], tail: [[0, 0.225, -0.195], [0, 0.262, -0.245], [0.004, 0.325, -0.262], [0.014, 0.39, -0.25], [0.034, 0.435, -0.222]], neck: [[0, 0.243, 0.142], [0, 1, 0.75]] }),
  belly: () => ({ dz: 0.035, up: [0, -1, 0], sleepy: 1, body: [[0, 0.062, -0.14, 0.06], [0, 0.066, -0.05, 0.068], [0, 0.066, 0.04, 0.066], [0, 0.058, 0.105, 0.055], [0, 0.055, 0.14, 0.044]], head: { at: [0, 0.057, 0.178], ax: [[-1, 0, 0], [0, -0.45, 0.893], [0, 0.893, 0.45]] },
    legs: pair(s => [[[s * 0.036, 0.09, 0.085, 0.028], [s * 0.054, 0.142, 0.068, 0.0175], [s * 0.034, 0.156, 0.112, 0.0145]], [[s * 0.045, 0.08, -0.115, 0.043], [s * 0.083, 0.135, -0.075, 0.025], [s * 0.074, 0.142, -0.145, 0.0155]]]), paws: pair(s => [[[s * 0.031, 0.15, 0.124], [0.0165, 0.018, 0.016]], [[s * 0.073, 0.15, -0.162], [0.0165, 0.022, 0.018]]]), lumps: [], tail: [[0, 0.03, -0.19], [0.022, 0.02, -0.24], [0.07, 0.017, -0.265], [0.115, 0.016, -0.25], [0.13, 0.015, -0.21]] }),
  // 立って、前の物に手をかける。手の先が奥行のいちばん前にくる
  claw: () => ({ dz: 0.033, up: norm3(0, 0.45, -1), body: [[0, 0.145, -0.115, 0.066], [0, 0.21, -0.088, 0.064], [0, 0.29, -0.05, 0.058], [0, 0.358, -0.012, 0.05], [0, 0.407, 0.014, 0.041]], head: { at: [0, 0.455, 0.036], yaw: 0.42, pitch: -0.08, roll: -0.08 },
    legs: [[[-0.036, 0.355, 0.012, 0.03], [-0.052, 0.368, 0.085, 0.019], [-0.034, 0.455, 0.14, 0.0145]], [[0.036, 0.35, 0.012, 0.03], [0.05, 0.334, 0.085, 0.019], [0.034, 0.39, 0.142, 0.0145]], ...pair(s => [[[s * 0.04, 0.15, -0.105, 0.048], [s * 0.052, 0.09, -0.062, 0.027], [s * 0.047, 0.06, -0.13, 0.0165], [s * 0.045, 0.02, -0.108, 0.0145]]])],
    paws: [[[-0.032, 0.474, 0.154], [0.0165, 0.023, 0.0145]], [[0.032, 0.408, 0.154], [0.0165, 0.023, 0.0145]], ...pair(s => [[[s * 0.045, 0.013, -0.09], [0.018, 0.013, 0.029]]])], lumps: [], tail: [[0, 0.1, -0.175], [0.018, 0.04, -0.205], [0.062, 0.02, -0.216], [0.108, 0.017, -0.18], [0.124, 0.016, -0.115]], neck: [[0, 0.402, 0.012], [0, 1, 0.35]] }),
};
const rgbOf = c => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; }, mix3 = (a, b, t) => [mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t)], step3 = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// 毛の色。q = { part, t:しっぽ側0〜頭側1(足は付け根0〜先1), up:背中側1〜おなか側-1, p:位置, h:頭の中の位置, n }
function coatOf(name) {
  const [, C] = COATS[name], a = rgbOf(C[0]), b = rgbOf(C[1]), c = C[2] && rgbOf(C[2]), cream = rgbOf(name === 'cha' ? '#f6e2c8' : name === 'kiji' ? '#d3bf9f' : '#eeece7'), pure = rgbOf('#f4efe6');
  const wob = p => noise3(p[0] * 26, p[1] * 26, p[2] * 26 + 9) - 0.5, stripe = v => step3(0.05, 0.6, Math.sin(v * 6.283));
  const tabby = q => {
    const w = wob(q.p);
    if (q.part === 'head') {
      const [x, y, z] = q.h, ax = Math.abs(x), top = step3(0.012, 0.024, y) * step3(-0.052, -0.03, z); let k = top * step3(0.2, 0.75, Math.cos(x / 0.0125 * 6.283 + w * 1.4));
      k = Math.max(k, step3(0.026, 0.034, ax) * step3(0.0055, 0.002, Math.abs(y + 0.002 - (ax - 0.03) * 0.25 + w * 0.004)), step3(0.03, 0.038, ax) * step3(0.0045, 0.0015, Math.abs(y + 0.019 - (ax - 0.03) * 0.1 + w * 0.004)), step3(-0.012, -0.03, z) * stripe(y / 0.026 + w) * 0.7);
      return mix3(mix3(a, b, k * 0.88), cream, Math.max(step3(0.03, 0.017, Math.hypot(x, (y + 0.021) * 1.1, z - 0.043)), step3(-0.02, -0.034, y) * 0.8));
    }
    if (q.part === 'ear') return mix3(a, b, 0.35);
    if (q.part === 'tail') return mix3(a, b, Math.max(stripe(q.t * 5.5 + w * 0.25) * 0.9, step3(0.86, 0.92, q.t)));
    if (q.part === 'leg') return mix3(mix3(a, b, stripe(q.t * 3.6 + w * 0.7 + 0.2) * 0.8 * step3(1, 0.8, q.t)), cream, step3(0.75, 1, q.t) * 0.45);
    if (q.part === 'paw') return mix3(a, cream, 0.5);
    const s = stripe(q.t * 5.2 + w * 1.1 + (1 - q.up) * 0.22) * step3(-0.45, 0.1, q.up); return mix3(mix3(a, b, Math.max(s * 0.88, step3(0.9, 0.98, q.up) * 0.75)), cream, step3(-0.35, -0.8, q.up) * 0.9);
  };
  const plot = (p, f, o) => noise3(p[0] * f + o, p[1] * f, p[2] * f + 3 + o);
  return {
    kiji: tabby, cha: tabby, saba: tabby, black: () => a, white: () => a, gray: () => a,
    mike: q => {
      if (q.part === 'head' || q.part === 'ear') { const [x, y] = q.h; if (y < 0.004 + Math.abs(x) * 0.1) return a; return mix3(a, x > 0 ? b : c, step3(0.004, 0.0075, Math.abs(x) + wob(q.p) * 0.006)); }
      if (q.part === 'tail') return mix3(b, c, step3(0.42, 0.5, q.t)); if (q.part === 'paw' || q.part === 'leg') return q.t > 0.3 || q.part === 'paw' ? a : mix3(a, b, 0);
      if (q.up < -0.25) return a; const m = plot(q.p, 13, 4), o = plot(q.p, 12, 41); return mix3(mix3(a, b, step3(0.5, 0.54, m)), c, step3(0.56, 0.6, o));
    },
    hachi: q => {
      if (q.part === 'head') { const [x, y, z] = q.h; return mix3(a, b, step3(-0.002, 0.004, z) * step3(0.0015, -0.0015, Math.abs(x) - Math.max(0, (0.03 - y) * 0.42) - Math.max(0, -y - 0.004) * 1.1 + wob(q.p) * 0.003)); }
      if (q.part === 'paw') return b; if (q.part === 'leg') return mix3(a, b, step3(0.52, 0.6, q.t + wob(q.p) * 0.15)); if (q.part === 'tail' || q.part === 'ear') return a;
      return mix3(a, b, step3(-0.3, -0.42, q.up + wob(q.p) * 0.25 - Math.max(0, q.t - 0.6) * 0.8));
    },
    siam: q => q.part === 'head' ? mix3(a, b, step3(0.05, 0.022, Math.hypot(q.h[0], q.h[1] + 0.006, q.h[2] - 0.045)) * 0.95) : q.part === 'ear' ? b : q.part === 'tail' ? mix3(a, b, step3(0, 0.25, q.t)) : q.part === 'paw' ? b : q.part === 'leg' ? mix3(a, b, step3(0.35, 0.95, q.t)) : mix3(a, b, 0.1 + step3(0.3, 1, q.up) * 0.12),
    sabi: q => mix3(a, b, step3(0.52, 0.6, plot(q.p, 34, 7) * 0.62 + plot(q.p, 80, 17) * 0.38) * 0.9),
  }[name];
}

// ポーズごとの形。式と、毛の色を決めるための「どの部分か」を一緒に持つ
function catForm(pose) {
  return cached(geoCache, 'catform' + pose + REAL, () => {
    const B = CATS[pose](), H = REAL ? 1.12 : 1.3, bits = [], add = (f, k, info) => bits.push({ f, k, ...info }), dir = p => B.outward ? norm3(p[0], 0.09, p[2]) : B.up;
    for (let i = 0; i < 4; i++) { const p = B.body[i], q = B.body[i + 1], d = vadd(q, p, -1), l = vdot(d, d); add(limb(p, q, p[3], q[3]), 0.03, { part: 'body', at: v => { const t = sat(vdot(vadd(v, p, -1), d) / l), m = vadd(p, d, t); return { t: (i + t) / 4, up: vdot(vnorm(vadd(v, m, -1)), dir(m)) }; } }); }
    for (const [c, r] of B.lumps) add(egg(c, r), 0.022, { part: 'body', at: v => ({ t: 0.12, up: Math.min(0.5, vdot(vnorm(vadd(v, c, -1)), dir(c))) }) });
    for (const L of B.legs) for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1], d = vadd(q, p, -1), l = vdot(d, d); add(limb(p, q, p[3], q[3]), i ? 0.012 : 0.022, { part: 'leg', at: v => ({ t: (i + sat(vdot(vadd(v, p, -1), d) / l)) / (L.length - 1) }) }); }
    for (const [c, r] of B.paws) add(egg(c, r), 0.009, { part: 'paw', at: () => ({ t: 1 }) });
    const curve = new THREE.CatmullRomCurve3(B.tail.map(p => new THREE.Vector3(p[0], p[1], p[2]))).getPoints(14).map(p => p.toArray());
    for (let i = 0; i < 14; i++) { const p = curve[i], q = curve[i + 1], d = vadd(q, p, -1), l = vdot(d, d), r = t => mixN(0.0175, 0.0125, t / 14); add(limb(p, q, r(i), r(i + 1)), 0.006, { part: 'tail', at: v => ({ t: (i + sat(vdot(vadd(v, p, -1), d) / l)) / 14 }) }); }
    // 頭。中の座標は、鼻の向きが +z
    const h = B.head, ax = h.ax || (() => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(h.pitch || 0, h.yaw || 0, h.roll || 0, 'YXZ')), v = [0, 1, 2].map(() => new THREE.Vector3()); m.extractBasis(...v); return v.map(q => q.toArray()); })();
    const into = v => { const q = vadd(v, h.at, -1); return ax.map(a => vdot(q, a) / H); }, out = v => vadd(vadd(vadd(h.at, ax[0], v[0] * H), ax[1], v[1] * H), ax[2], v[2] * H);
    const skull = egg([0, 0.004, -0.004], [0.049, 0.0435, 0.046]), cheek = egg([0.023, -0.013, 0.014], [0.026, 0.023, 0.025]), pad = egg([0.0098, -0.0178, 0.0395], [0.0138, 0.0112, 0.0125]), bridge = limb([0, 0.012, 0.034], [0, -0.009, 0.0455], 0.012, 0.0078), chin = egg([0, -0.0285, 0.035], [0.0115, 0.008, 0.0105]);
    const face = (x, y, z) => { const a = Math.abs(x); let d = smin(skull(x, y, z), cheek(a, y, z), 0.02); d = smin(d, bridge(x, y, z), 0.014); d = smin(d, chin(x, y, z), 0.01); return smin(d, pad(a, y, z), 0.008); };
    const cone = limb([0.0295, 0.028, 0], [0.0425, REAL ? 0.081 : 0.076, 0], 0.0215, 0.0022), hollow = limb([0.0302, 0.03, 0], [0.0422, REAL ? 0.077 : 0.072, 0], 0.0165, 0.0005), ear = (x, y, z) => { x = Math.abs(x); const q = z + 0.006 + (y - 0.03) * 0.1; return smax(cone(x, y, q * 2.1) * 0.62, -hollow(x, y, (q - 0.0085) * 1.7) * 0.7, 0.003); };
    add((x, y, z) => { const q = into([x, y, z]); return face(...q) * H; }, 0.02, { part: 'head', at: () => ({}) }); add((x, y, z) => { const q = into([x, y, z]); return ear(...q) * H; }, 0.009, { part: 'ear', at: () => ({}) });
    const f = (x, y, z) => { let d = bits[0].f(x, y, z); for (let i = 1; i < bits.length; i++) { const e = bits[i].f(x, y, z); if (e < d + bits[i].k) d = smin(d, e, bits[i].k); } return smax(d, 0.0015 - y, 0.008); };
    // 頭の中の (x, y) から正面へ伸ばして、毛の表面にぶつかる所
    const skin = (x, y, lift = 0) => { let a = 0.02, b = 0.08; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; face(x, y, m) < 0 ? a = m : b = m; } return out([x, y, a + lift]); };
    return { B, H, bits, f, into, out, ax, skin };
  });
}
const furMat = () => cached(matCache, 'fur' + REAL, () => {
  if (!REAL) return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const t = canvasTexture(512, 512, (x, w, h) => { x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 150 + Math.floor(rnd(i) * 105); x.strokeStyle = `rgba(${v},${v},${v},.55)`; x.lineWidth = 1 + rnd(i + 0.3); const a = rnd(i + 0.6) * w, b = rnd(i + 0.8) * h, l = 9 + rnd(i + 0.1) * 13, s = (rnd(i + 0.4) - 0.5) * 7; for (const oy of [0, h]) { x.beginPath(); x.moveTo(a, b - oy); x.lineTo(a + s, b + l - oy); x.stroke(); } } }); t.repeat.set(7, 7);
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, map: t, bumpMap: t, bumpScale: 0.9, roughness: 0.9, sheen: 0.16, sheenRoughness: 0.5, sheenColor: '#d8cfc4' }); m.userData.env = 1; m.envMapIntensity = envPower; realMats.push(m); return m;
});
const tone = (c, to, t) => '#' + new THREE.Color(c).lerp(new THREE.Color(to), t).getHexString();
const eyeMat = c => cached(matCache, 'cateye' + c + REAL, () => {
  const t = canvasTexture(128, 128, x => { const g = x.createRadialGradient(64, 74, 4, 64, 64, 54); g.addColorStop(0, tone(c, '#ffffff', 0.35)); g.addColorStop(0.7, c); g.addColorStop(1, tone(c, '#201408', 0.4)); x.fillStyle = '#17110f'; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 47, 0, 7); x.fill(); x.fillStyle = '#0d0a0b'; x.beginPath(); x.ellipse(64, 64, REAL ? 21 : 27, 36, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(79, 46, REAL ? 7.5 : 11, 0, 7); x.fill(); x.globalAlpha = 0.6; x.beginPath(); x.arc(50, 82, 4.5, 0, 7); x.fill(); });
  const m = REAL ? new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.08, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.12 }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }); if (REAL) { m.userData.env = 0.8; m.envMapIntensity = envPower * 0.8; realMats.push(m); } return m;
});
const eyeBall = () => cached(geoCache, 'cateyeball', () => { const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 2, p.getZ(i) > 0 ? 0.5 + p.getY(i) / 2 : 0.02); return g; });

function buildCat(k, pose, coat, collar) {
  const F = catForm(pose), { B, H, f, bits, into, out, ax, skin } = F, [, , eye, nose] = COATS[coat], dx = B.dx || 0, dz = B.dz || 0, g = k.sub(dx, 0, dz);
  const geo = cached(geoCache, ['cat', pose, coat, REAL].join(), () => {
    const paintOf = coatOf(coat), pink = rgbOf(coat === 'black' || coat === 'gray' || coat === 'siam' ? '#6b4c4a' : '#dfa79c'), [, w, d, h] = POSES[pose];
    return shell(f, [-w / 2 - 0.02 - dx, -0.012, -d / 2 - 0.02 - dz], [w / 2 + 0.02 - dx, h + 0.03, d / 2 + 0.02 - dz], REAL ? 0.0048 : 0.0056, p => [p[0] + p[2] * 0.35, p[1] + p[2] * 0.6], (p, n) => {
      let sum = 0, c = [0, 0, 0]; const near = bits.map(b => b.f(...p)), low = Math.min(...near), hp = into(p);
      bits.forEach((b, i) => { const e = near[i] - low; if (e > 0.012) return; const s = Math.exp(-e / 0.0028), q = { part: b.part, p, n, h: hp, ...b.at(p) }; let v = paintOf(q); if (b.part === 'ear' && vdot(n, ax[2]) > 0.25) v = mix3(v, pink, step3(0.25, 0.7, vdot(n, ax[2])) * step3(0.034, 0.042, hp[1]) * 0.85); sum += s; c = vadd(c, v, s); });
      const grain = 1 + (noise3(p[0] * 210, p[1] * 90, p[2] * 210) - 0.5) * (REAL ? 0.2 : 0.05); return c.map(v => v / sum * grain);
    });
  });
  g.add(geo, furMat(), 0, 0, 0);
  const place = (m, at) => { m.position.set(...at); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...ax.map(a => new THREE.Vector3(...a)))); return m; }, dark = coat === 'black' || coat === 'sabi' ? '#0f0c0d' : '#3a2924', M2 = c => REAL ? M('matte', c) : c;
  for (const s of [-1, 1]) {
    if (B.sleepy) g.tube([0, 1, 2, 3, 4].map(i => skin(s * (0.0125 + i * 0.0046), 0.0045 - Math.sin(i / 4 * Math.PI) * 0.0042 + i * 0.0005, 0.0004)), 0.0011 * H, M2(coat === 'black' ? '#6d6462' : dark));
    else { const e = place(g.add(eyeBall(), eyeMat(eye), 0, 0, 0), out([s * 0.0212, 0.0045, 0.0295])); e.scale.setScalar((REAL ? 0.0138 : 0.0148) * H); e.rotateY(s * 0.3); e.castShadow = false; }
    const lip = coat === 'black' ? '#5b5250' : dark; g.tube([[0, -0.0145], [s * 0.003, -0.0192], [s * 0.0075, -0.0205], [s * 0.0112, -0.0188]].map(([x, y]) => skin(x, y, 0.0002)), 0.0006 * H, M2(lip));
    for (let i = 0; i < 3; i++) { const a = skin(s * 0.0135, -0.0145 - i * 0.0032), b = out([s * (0.05 + i * 0.001), -0.006 - i * 0.0085, 0.036]), m = vadd(vadd(a, b), ax[1], 0.006).map(v => v / 2); g.tube([a, m, b], 0.00042 * H, M2(coat === 'white' || coat === 'siam' ? '#d8d2c8' : '#f6f3ee')).castShadow = false; }
  }
  const n = place(g.ball(0.01, 0, 0, 0, REAL ? M('gloss', nose) : nose), skin(0, -0.0098, -0.0006)); n.scale.set(0.46 * H, 0.34 * H, 0.3 * H);
  if (collar && B.neck) { // 首輪。首のまわりを一周して、毛の表面にそわせる
    const [c, d] = B.neck, a = vnorm(d), u = vnorm(vcross(a, Math.abs(a[0]) > 0.7 ? [0, 0, 1] : [1, 0, 0])), v = vcross(a, u), ring = Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 6.283, w = vadd(u.map(q => q * Math.cos(t)), v, Math.sin(t)); let r = 0.02; while (r < 0.075 && f(...vadd(c, w, r)) < -0.0005) r += 0.0012; return vadd(c, w, r); });
    g.tube(ring, 0.0042, REAL ? M('leather', collar) : collar, true); const low = ring.reduce((m, p) => (vdot(p, ax[2]) - p[1] * 0.6 > vdot(m, ax[2]) - m[1] * 0.6 ? p : m)); g.ball(0.0085, low[0] + ax[2][0] * 0.006, low[1] - 0.008, low[2] + ax[2][2] * 0.006, REAL ? M('metal', '#d9b25a') : '#f2c033');
  }
}
CATALOG.cat = { group: 'small', name: '猫', small: true, comfy: true, cat: true, w: 0.27, d: 0.32, h: 0.44, m: 'matte', rc: '#a08a6c', pal: ['#a08a6c'], build: k => buildCat(k, k.pose || 'sit', k.coat || 'kiji', k.collar) };
const CAT_FORMS = Object.fromEntries(Object.entries(POSES).map(([p, [, w, d, h]]) => [p, { ...CATALOG.cat, w, d, h, reach: p === 'claw' }]));

// ---------- ソファや椅子の上に物を置ける範囲 ----------
// [幅, 奥行, 中心x, 中心z, 高さ]。背もたれとひじかけは入れない
const DECKS = {
  sofa: [1.36, 0.53, 0, 0.145, 0.44], armchair: [0.54, 0.53, 0, 0.145, 0.44], csofa: [1.32, 0.44, 0, 0.19, 0.485], msofa: [1.7, 0.6, 0, 0.09, 0.43], rsofa: [1.24, 0.5, 0, 0.1, 0.43], mboucle: [0.36, 0.5, 0, 0.13, 0.41], mlounge: [0.58, 0.5, -0.02, 0.11, 0.425], rball: [0.5, 0.48, 0, 0.12, 0.36],
  crocker: [0.46, 0.36, 0, 0.03, 0.49], bean: [0.42, 0.36, 0, -0.08, 0.505], floorcushion: [0.55, 0.55, 0, 0, 0.1], jzabu: [0.55, 0.55, 0, 0, 0.085], jzaisu: [0.46, 0.42, 0, 0.07, 0.1], chair: [0.48, 0.36, 0, 0.06, 0.47], mshell: [0.42, 0.36, 0, 0.06, 0.42], mchair: [0.44, 0.42, 0, 0.06, 0.5], cchair: [0.42, 0.36, 0, 0.03, 0.46],
};
for (const [t, deck] of Object.entries(DECKS)) Object.assign(CATALOG[t], { deck, top: deck[4] });
Object.assign(CATALOG.bed, { top: 0.49, pillow: [-0.58, 0.565] }); Object.assign(CATALOG.dbed, { top: 0.49, pillow: [-0.58, 0.565] }); Object.assign(CATALOG.mbed, { top: 0.435, pillow: [-0.65, 0.57] }); Object.assign(CATALOG.cbed, { top: 0.51, pillow: [-0.64, 0.6] }); Object.assign(CATALOG.jfuton, { top: 0.18, pillow: [-0.62, 0.2] });

// ---------- キャットタワー ----------
// steps は猫が乗れる段。[幅, 奥行, 中心x, 中心z, 高さ, 頭の上のすきま]。並び順は保存データで使うので変えない
const ropePost = (k, x, y0, y1, z, r) => k.add(cached(geoCache, ['rope', y1 - y0, r].join(), () => { // 麻ひもを巻いた、つめとぎの柱
  const n = Math.round((y1 - y0) / 0.015), pts = []; for (let i = 0; i <= n; i++) { const y = (y1 - y0) * i / n; pts.push(new THREE.Vector2(r * 0.93, y)); if (i < n) pts.push(new THREE.Vector2(r, y + (y1 - y0) / n / 2)); }
  const g = new THREE.LatheGeometry(pts, 24), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.283 * r, uv.getY(i) * (y1 - y0)); return g;
}), paint(k.c3), x, y0, z);
const catCushion = (k, w, d, x, y, z) => k.puff(w, 0.036, d, x, y, z, k.c2, { r: 0.017, dep: 0.004, soft: 0.003 });
function catShelf(k, w, x, y) { // 壁に付ける段。y は板の下
  k.box(w, 0.022, 0.31, x, y, 0.155, k.c, 0.006); catCushion(k, w - 0.03, 0.285, x, y + 0.021, 0.158);
  for (const s of [-1, 1]) { const X = x + s * (w / 2 - 0.07); k.box(0.024, 0.1, 0.008, X, y - 0.1, 0.004, IRON, 0.002); k.rod([X, y - 0.09, 0.01], [X, y - 0.003, 0.22], 0.006, IRON); k.box(0.024, 0.006, 0.25, X, y - 0.005, 0.127, IRON, 0.002); }
}
const TOWER_PARTS = { m: 'wood', rc: '#d9b88c', two: ['木', 'クッション', M('boucle', '#efe9dd'), FABRIC] };
const TOWERS = {
  cattower: { ...TOWER_PARTS, group: 'small', name: 'キャットタワー', w: 1, d: 0.5, h: 1.31, three: ['つめとぎ', M('fabric', '#c8a878'), FABRIC], posts: [[-0.25, 0], [0.03, -0.155]],
    steps: [[0.36, 0.32, 0.27, 0.03, 0.413], [0.5, 0.38, -0.25, 0, 0.815], [0.36, 0.36, 0.16, 0, 1.248], [0.34, 0.34, 0.27, 0, 0.064, 0.3]], build: k => {
      k.box(1, 0.03, 0.5, 0, 0, 0, k.c, 0.01);
      for (const s of [-1, 1]) k.box(0.014, 0.33, 0.37, 0.27 + s * 0.193, 0.03, 0, k.c, 0.003); k.box(0.4, 0.33, 0.014, 0.27, 0.03, -0.178, k.c, 0.003); // 丸い入口のおうち
      k.add(cached(geoCache, 'cathouse', () => { const s = new THREE.Shape([[-0.2, 0], [0.2, 0], [0.2, 0.33], [-0.2, 0.33]].map(p => new THREE.Vector2(...p))), q = new THREE.Path(); q.absarc(0, 0.175, 0.128, 0, Math.PI * 2, true); s.holes.push(q); return meterUV(new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false, curveSegments: 48 })); }), paint(k.c), 0.27, 0.03, 0.18);
      catCushion(k, 0.365, 0.34, 0.27, 0.029, 0); k.box(0.41, 0.018, 0.42, 0.27, 0.36, 0, shade(k.c, 0.03), 0.005); catCushion(k, 0.385, 0.33, 0.27, 0.377, 0.035);
      ropePost(k, -0.25, 0.03, 0.76, 0, 0.045); ropePost(k, 0.03, 0.03, 1.2, -0.155, 0.034); ropePost(k, 0.3, 0.378, 1.2, -0.165, 0.028);
      k.box(0.49, 0.022, 0.42, -0.25, 0.758, 0, k.c, 0.008); catCushion(k, 0.47, 0.4, -0.25, 0.779, 0);
      k.cyl(0.19, 0.19, 0.022, 0.16, 1.198, 0); k.lathe([[0.001, 0], [0.17, 0], [0.218, 0.025], [0.234, 0.065], [0.225, 0.088], [0.207, 0.08], [0.185, 0.046], [0.13, 0.03], [0.001, 0.028]], k.c2, 0.16, 1.219, 0);
      k.rod([-0.43, 0.76, 0.17], [-0.43, 0.6, 0.17], 0.0018, KINARI); k.ball(0.028, -0.43, 0.575, 0.17, M('boucle', '#d07a5c')); } },
  catsteps: { ...TOWER_PARTS, group: 'small', name: 'キャットステップ', wall: true, w: 1.625, h: 0.95, d: 0.32, y: 1.375, steps: [-1, 0, 1].map(i => [0.5, 0.3, i * 0.5625, 0.165, i * 0.36 + 0.057]), build: k => { for (const i of [-1, 0, 1]) catShelf(k, 0.5, i * 0.5625, i * 0.36); } },
  catstep: { ...TOWER_PARTS, group: 'small', name: 'キャットステップ・1段', wall: true, w: 0.5, h: 0.2, d: 0.32, y: 1.5, steps: [[0.5, 0.3, 0, 0.165, 0.057]], build: k => catShelf(k, 0.5, 0, 0) },
};
for (const [t, d] of Object.entries(TOWERS)) { d.pal = [d.rc, ...WOOD]; CATALOG[t] = d; }
