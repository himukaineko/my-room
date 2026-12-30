// 1畳の畳を敷いた床。部屋の広さに合わせて敷き方を決める。畳の角が4つ集まらないように(祝儀敷き)、縦と横をまぜて互い違いにならべる
{
  // い草の織り目。u が畳の長い方向、v が短い方向(い草の向き)。目は 1.5cm おき
  PATTERN.igusa = { size: [0.9, 0.9], px: [1024, 1024], n: 1.6, at: (u, v) => {
    const row = Math.floor(u * 180), fu = mod(u * 180, 1), eye = mod(v * 60 + (row % 2) * 0.5, 1), rib = Math.sin(Math.PI * fu), bump = Math.sin(Math.PI * eye), id = cellAt(row, Math.floor(v * 60 + (row % 2) * 0.5) % 60 >> 3, 611), f = fbm(u * 3, v * 9, 3, 9, 3, 620);
    return { c: 0.68 + 0.14 * rib + 0.06 * bump + 0.1 * id + 0.12 * (f - 0.5), h: rib * (0.45 + 0.4 * bump), r: 1 }; } };

  // ---------- 敷き方 ----------
  // 半畳のます目に、1畳(2ます)を置いていく。half は半畳を使う数。角が4つ集まる置き方は、はじく
  const search = (n, m, half) => {
    const g = new Int8Array(n * m).fill(-1), list = [], found = []; let tries = 0;
    const cross = (x, y) => { if (!x || !y) return false; const a = g[y * n + x], b = g[y * n + x - 1], c = g[(y - 1) * n + x], d = g[(y - 1) * n + x - 1]; return b >= 0 && a !== b && a !== c && b !== d && c !== d; };
    const go = (at, left) => {
      while (at < n * m && g[at] >= 0) { if (cross(at % n, Math.floor(at / n))) return; at++; }
      if (at === n * m) { if (!left) found.push(list.map(e => [...e])); return; } if (++tries > 60000 || found.length > 300) return;
      const x = at % n, y = Math.floor(at / n), id = list.length;
      for (const [w, h] of [[2, 1], [1, 2], [1, 1]]) {
        if (x + w > n || y + h > m || w > 1 && g[at + 1] >= 0 || w + h === 2 && !left) continue; const other = at + (w > 1 ? 1 : h > 1 ? n : 0);
        g[at] = g[other] = id; if (!cross(x, y)) { list.push([x, y, w, h]); go(at + 1, left - (w + h === 2)); list.pop(); } g[at] = g[other] = -1;
      }
    };
    go(0, half); return found;
  };
  // 縦と横がほどよくまざり、点対称に近く、半畳がまん中に来ない敷き方を選ぶ
  const score = (n, m, list) => {
    const has = new Set(list.map(e => e.join())), turned = list.filter(([x, y, w, h]) => has.has([n - x - w, m - y - h, w, h].join())).length / list.length, whole = list.filter(e => e[2] !== e[3]), wide = whole.filter(e => e[2] > 1).length / Math.max(1, whole.length);
    const mid = list.filter(([x, y, w, h]) => w === h && x > 0 && y > 0 && x < n - 1 && y < m - 1).length; return turned - Math.abs(wide - 0.55) * 1.6 - mid;
  };
  const plans = {};
  const planOf = (n, m) => plans[[n, m]] ||= (() => { for (let half = n * m % 2; half <= n * m; half += 2) { const all = search(n, m, half); if (all.length) return all.reduce((a, b) => score(n, m, b) > score(n, m, a) ? b : a); } })();
  // ます目の数。1畳が 1.8m × 0.9m くらいになるように、たてよこを一緒に選ぶ
  const cellsOf = (w, d) => { let best = null, low = 9; for (let n = w < 3 ? 1 : 3; n < 10; n++) for (let m = d < 3 ? 1 : 3; m < 10; m++) { const a = w / n, b = d / m, bad = Math.abs(Math.log(a / b)) * 2 + Math.abs(Math.log(a / 0.92)) + Math.abs(Math.log(b / 0.92)); if (bad < low) { low = bad; best = [n, m]; } } return best; };

  // ---------- 形 ----------
  const HERI = 0.032, GAP = 0.0018; // 縁の幅と、畳のすき間
  const flat = rects => { // [x0, z0, x1, z1, 模様の向き, 模様のずらし]。模様はメートルで数える
    const P = [], N = [], U = [], I = []; for (const [x0, z0, x1, z1, turn = false, s = 0] of rects) { const k = P.length / 3; for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) { P.push(x, 0, z); N.push(0, 1, 0); U.push(...(turn ? [z + s, x + s * 0.7] : [x + s, -z + s * 0.7])); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  };
  const shapes = (w, d) => {
    const [n, m] = cellsOf(w, d), a = w / n, b = d / m, body = [[], [], []], heri = [], gap = [];
    planOf(n, m).forEach(([x, y, cw, ch], i) => {
      const X0 = x * a - w / 2, X1 = X0 + cw * a, Z0 = y * b - d / 2, Z1 = Z0 + ch * b, x0 = X0 + GAP, x1 = X1 - GAP, z0 = Z0 + GAP, z1 = Z1 - GAP, turn = ch > cw, s = rnd(i + 3) * 3;
      gap.push([X0, Z0, X1, z0], [X0, z1, X1, Z1], [X0, z0, x0, z1], [x1, z0, X1, z1]);
      if (turn) { heri.push([x0, z0, x0 + HERI, z1, true, s], [x1 - HERI, z0, x1, z1, true, s]); body[2].push([x0 + HERI, z0, x1 - HERI, z1, true, s]); }
      else { heri.push([x0, z0, x1, z0 + HERI, false, s], [x0, z1 - HERI, x1, z1, false, s]); body[i % 2].push([x0, z0 + HERI, x1, z1 - HERI, false, s]); }
    }); return { body, heri, gap };
  };
  const straw = () => texCacheOf ||= canvasTexture(256, 256, (x, w) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(90,100,40,.17)'; for (let s = 0; s < w; s += 16) x.fillRect(s, 0, 6, w); }); let texCacheOf;
  const tint = (c, v) => '#' + new THREE.Color(c).offsetHSL(0, 0, v).getHexString();
  // 部屋の床にならべる。own は、部屋を作りなおすときに片づける物の印を付ける
  globalThis.Tatami = { planOf, cellsOf, lay(w, d, c, real, own, at) { // at: 仕切られた所に敷くとき(yuka.js)。まん中の場所と、敷いてよい四角
    const { body, heri, gap } = shapes(w, d), toy = (color, map) => { const m = new THREE.MeshStandardMaterial({ color, map: map || null, roughness: 0.9 }); return m; }, out = [];
    const cut = rects => rects.flatMap(([x0, z0, x1, z1, ...e]) => at.rects.map(([a, b, p, q]) => [Math.max(x0 + at.x, a), Math.max(z0 + at.z, p), Math.min(x1 + at.x, b), Math.min(z1 + at.z, q), ...e]).filter(r => r[2] - r[0] > 1e-4 && r[3] - r[1] > 1e-4));
    const put = (rects, mat) => { if (at) rects = cut(rects); if (!rects.length) { mat.dispose(); return; } const q = own(flat(rects), mat); q.receiveShadow = true; out.push(q); };
    if (real) { [0, -0.018, 0.022].forEach((v, i) => put(body[i], surface('igusa', tint(c, v)))); put(heri, surface('fabric', '#39452f')); put(gap, surface('matte', '#2a261c')); }
    else { const t = straw(); t.repeat.set(2, 2); ['#cdcf92', '#c6c98a', '#bcc07f'].forEach((v, i) => put(body[i], toy(v, t))); put(heri, toy('#6d7d4c')); put(gap, toy('#7f8449')); }
    return out;
  } };
}
