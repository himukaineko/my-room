// 環境音。録音は使わず、すべて計算で作る。どれも最後と最初がつながるので、くり返しても切れ目がない
const SOUNDS = (() => {
  const RATE = 32000, TAU = Math.PI * 2;
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const len = s => Math.round(s * RATE), blank = n => [new Float32Array(n), new Float32Array(n)];
  const hiss = (n, r) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = r() * 2 - 1; return o; };
  // ゆっくりした揺れ。1周でちょうど元に戻る波を重ねて、0〜1にする
  const sway = (r, turns) => { const w = turns.map(k => [k, r() * TAU, 0.6 + r() * 0.8]), sum = w.reduce((a, b) => a + b[2], 0); return t => 0.5 + 0.5 * w.reduce((a, [k, p, g]) => a + Math.sin(t * k * TAU + p) * g, 0) / sum; };
  // 音をけずるフィルター。2周ぶん通して、2周目を使う(始めと終わりがつながる)
  function sieve(x, kind, freq, q = 0.707) {
    const n = x.length, o = new Float32Array(n), k = 1 / q, moving = typeof freq === 'function'; let s1 = 0, s2 = 0, a1, a2, a3;
    const tune = f => { const g = Math.tan(Math.PI * Math.min(f, RATE * 0.48) / RATE); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }; if (!moving) tune(freq);
    for (let lap = 0; lap < 2; lap++) for (let i = 0; i < n; i++) {
      if (moving && !(i & 31)) tune(freq(i / n));
      const v3 = x[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; o[i] = kind === 'low' ? v2 : kind === 'band' ? v1 * k : x[i] - k * v1 - v2;
    }
    return o;
  }
  // g が関数なら、大きさを64コマごとに計算して、間は直線でつなぐ(毎コマ計算すると、とても遅い)
  const mix = (to, x, g) => { const n = to.length; if (typeof g !== 'function') { for (let i = 0; i < n; i++) to[i] += x[i] * g; return; }
    let v = g(0); for (let s = 0; s < n; s += 64) { const e = Math.min(n, s + 64), d = (g(e / n) - v) / (e - s); for (let i = s; i < e; i++) { to[i] += x[i] * v; v += d; } } };
  const place = p => [Math.cos((p + 1) * Math.PI / 4), Math.sin((p + 1) * Math.PI / 4)]; // -1が左、1が右
  // 短い音を1つ置く。終わりをはみ出した分は、始めに回す
  function drop(out, at, secs, pan, f) { const n = out[0].length, m = len(secs), s = Math.floor(at * RATE), [l, r] = place(pan); for (let i = 0; i < m; i++) { const v = f(i / RATE, i / m), j = (s + i) % n; out[0][j] += v * l; out[1][j] += v * r; } }
  // 遠くの音に、外や部屋の響きをつける
  function echo(out, amount, decay, tone) {
    out.forEach((x, c) => { const n = x.length, wet = new Float32Array(n);
      for (const ms of c ? [31.7, 38.3, 44.9, 53.1] : [29.3, 36.1, 42.7, 50.9]) { const d = len(ms / 1000), g = 10 ** (-3 * ms / 1000 / decay), line = new Float32Array(d); let p = 0, z = 0; for (let lap = 0; lap < 2; lap++) for (let i = 0; i < n; i++) { const y = line[p]; z += (y - z) * tone; line[p] = x[i] + z * g; p = (p + 1) % d; if (lap) wet[i] += y * 0.25; } }
      for (const ms of [5.3, 1.9]) { const d = len(ms / 1000), line = new Float32Array(d); let p = 0; for (let lap = 0; lap < 2; lap++) for (let i = 0; i < n; i++) { const b = line[p], y = -0.6 * wet[i] + b; line[p] = wet[i] + 0.6 * y; p = (p + 1) % d; if (lap) wet[i] = y; } }
      for (let i = 0; i < n; i++) x[i] += wet[i] * amount;
    }); return out;
  }
  // どの音も同じくらいの大きさに聞こえるように、一番にぎやかな所でそろえる
  function level(out, goal) {
    const n = out[0].length, step = len(0.4); let top = 0, peak = 0; const h = out.map(x => sieve(x, 'high', 300, 0.5));
    for (let s = 0; s + step <= n; s += step >> 1) { let e = 0; for (const x of h) for (let i = s; i < s + step; i++) e += x[i] * x[i]; top = Math.max(top, Math.sqrt(e / step / 2)); }
    for (const x of out) for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(x[i])); const g = Math.min(goal / top, 2.4 / peak);
    for (const x of out) for (let i = 0; i < n; i++) { const v = x[i] * g, a = Math.abs(v); x[i] = a < 0.6 ? v : Math.sign(v) * (0.6 + 0.3 * Math.tanh((a - 0.6) / 0.3)); } return out;
  }
  const drops = (out, r, rate, f0, f1, loud, life) => { const n = out[0].length, many = Math.round(n / RATE * rate); for (let i = 0; i < many; i++) { const f = f0 * (f1 / f0) ** r(), g = loud * Math.min(8, (0.05 + r()) ** -0.9) * 0.4, d = life * (0.5 + r()) * (f0 / f) ** 0.4, up = 1 + r() * 0.5, p = r() * TAU; drop(out, r() * n / RATE, d * 6, r() * 1.8 - 0.9, t => Math.sin(TAU * f * t * (1 + (up - 1) * t / d * 0.12) + p) * Math.exp(-t / d) * Math.min(1, t * 3000) * g); } };

  // ---------- 雨 ----------
  function rain() { // しとしと。葉や地面に落ちる、こまかい雨
    const r = dice(11), n = len(24), out = blank(n), breath = sway(r, [1, 2, 5]);
    for (const x of out) { const w = hiss(n, r); mix(x, sieve(sieve(w, 'high', 900), 'low', 6500), t => 0.10 + 0.05 * breath(t)); mix(x, sieve(w, 'band', 420, 0.6), 0.03); }
    drops(out, r, 170, 1500, 7000, 0.07, 0.0035); drops(out, r, 5, 700, 1500, 0.12, 0.012); return level(echo(out, 0.25, 0.5, 0.5), 0.055);
  }
  function roof() { // 本降り。屋根や窓を打つ雨を、部屋の中で聞く
    const r = dice(12), n = len(24), out = blank(n), breath = sway(r, [1, 3, 4, 7]);
    for (const x of out) { const w = hiss(n, r); mix(x, sieve(sieve(w, 'high', 180), 'low', 2600), t => 0.17 + 0.09 * breath(t)); mix(x, sieve(w, 'band', 160, 0.8), 0.10); mix(x, sieve(sieve(hiss(n, r), 'high', 2200), 'low', 9000), 0.022); }
    drops(out, r, 120, 450, 2200, 0.10, 0.006); drops(out, r, 9, 220, 480, 0.20, 0.018); return level(echo(out, 0.35, 0.35, 0.35), 0.064);
  }
  // ---------- 風 ----------
  // 弱い風。ふわっと来て、すっと止む。低いうなり、ヒューという響き、速い強弱を入れると嵐に聞こえるので使わない
  const puffs = (T, list) => t => { let v = 0; for (const [at, up, down, g] of list) { let d = t * T - at; d -= Math.round((d - (down - up) / 2) / T) * T; if (d > -up && d < down) { const k = 0.5 + 0.5 * Math.cos(Math.PI * (d < 0 ? d / up : d / down)); v = Math.max(v, g * k * k * (3 - 2 * k)); } } return v; };
  const CALM = [[5, 3.5, 5, 0.8], [17, 4, 6, 1], [29.5, 3, 4.5, 0.6], [39.5, 4, 5.5, 0.9]];
  function rustle(out, r, T, list, many, loud) { // 葉がさらさら。枝ごとに、風の届く時間が少しずつちがう
    const n = out[0].length; for (let k = 0; k < many; k++) { const late = r() * 1.6 - 0.4, p = puffs(T, list.map(([a, u, d, g]) => [a + late + r() * 0.5, u, d, g * (0.6 + r() * 0.5)])), f = 2300 + r() * 1500, w = fan(sieve(sieve(hiss(n, r), 'high', f, 0.5), 'low', f * 1.7, 0.5), gust(n, r, 1.6 + r(), 0.22)), [l, g] = place(-0.8 + 1.6 * (k + 0.5) / many); mix(out[0], w, t => l * loud * p(t)); mix(out[1], w, t => g * loud * p(t)); } }
  function breeze() { // 窓から入る、やわらかい空気
    const r = dice(81), T = 46, n = len(T), out = blank(n), p = puffs(T, CALM);
    for (const x of out) mix(x, sieve(sieve(sieve(hiss(n, r), 'high', 380, 0.5), 'low', t => 650 + 450 * p(t), 0.5), 'low', 1800, 0.5), t => 0.03 + 0.5 * p(t));
    rustle(out, r, T, CALM, 4, 0.05); return level(out, 0.02);
  }
  function leafy() { const r = dice(82), T = 46, out = blank(len(T)); rustle(out, r, T, CALM, 7, 0.2); return level(echo(out, 0.15, 0.4, 0.4), 0.018); }
  function far() { // 冬の外を、遠くで弱く吹く風
    const r = dice(83), T = 48, n = len(T), out = blank(n), p = puffs(T, [[7, 4.5, 6.5, 0.8], [25, 5, 7, 1], [40, 4, 5, 0.55]]);
    for (const x of out) mix(x, sieve(sieve(sieve(hiss(n, r), 'band', t => 400 + 130 * p(t), 3), 'high', 260, 0.5), 'low', 1100, 0.5), t => 0.02 + 0.5 * p(t));
    return level(echo(out, 0.5, 1.6, 0.25), 0.02);
  }
  function chime() { // 風鈴。風が来たときだけ、チリンと鳴る
    const r = dice(84), T = 46, out = blank(len(T)); rustle(out, r, T, CALM, 4, 0.012);
    const ring = (at, g) => { const hit = 0.7 + r() * 0.5; for (const [k, a, d] of [[1, 1, 1.5], [2.41, 0.38 * hit, 0.75], [4.18, 0.16 * hit, 0.32]]) for (const [cents, b] of [[0, 0.7], [1.1, 0.4]]) { const f = 2280 * k + cents * (1 + k * 0.6); drop(out, at, d * 4, 0.35, t => Math.sin(TAU * f * t) * Math.exp(-t / d) * Math.min(1, t * 1500) * a * b * g); } };
    for (const [a, u, d, g] of CALM) { let t = a - u * 0.35 + r() * 0.8; const m = 2 + Math.floor(r() * 3 * g); for (let i = 0; i < m; i++) { ring(t, g * 0.2 * (0.35 + r() * 0.65)); t += 0.28 + r() * r() * 1.9; } }
    return level(echo(out, 0.18, 0.8, 0.5), 0.03);
  }
  // ---------- 波 ----------
  function waves() {
    const r = dice(31), n = len(36), T = 36, out = blank(n), hit = [[1.5, 1], [9.6, 0.75], [17.2, 1.1], [27.4, 0.85]];
    // 寄せて(3秒ほどで高まる)、くずれて、さーっと引いていく
    const near = (t, a) => { let d = t * T - a; d -= Math.round(d / T) * T; return d; }, swell = d => d < 0 ? Math.exp(-((d / 1.7) ** 2)) : Math.exp(-d / 1.9), foam = d => d < -0.3 ? 0 : (1 - Math.exp(-(d + 0.3) / 0.5)) * Math.exp(-(d + 0.3) / 2.6);
    const sum = f => t => hit.reduce((s, [a, g]) => s + g * f(near(t, a)), 0), S = sum(swell), F = sum(foam);
    out.forEach((x, c) => { const w = hiss(n, r), v = hiss(n, r), own = sway(r, [5, 9, 14]), late = c ? 0.012 : 0; const SS = t => S((t + 1 - late) % 1), FF = t => F((t + late) % 1);
      mix(x, sieve(w, 'low', 220), t => 0.18 + 0.75 * SS(t)); mix(x, sieve(w, 'low', t => 380 + 2400 * Math.min(1, SS(t))), t => 0.03 + 0.30 * SS(t)); mix(x, sieve(sieve(v, 'high', 1300), 'low', t => 3500 + 5000 * Math.min(1, FF(t))), t => 0.008 + 0.22 * FF(t) * (0.75 + 0.5 * own(t))); });
    for (const [a, g] of hit) for (let i = 0; i < 420; i++) { const at = a + 0.3 - Math.log(1 - r() * 0.98) * 1.9, f = 1800 + r() * 4800, d = 0.002 + r() * 0.005, k = g * 0.045 * (0.3 + r()) * Math.exp(-(at - a) / 4); drop(out, (at + T) % T, d * 6, r() * 1.8 - 0.9, t => Math.sin(TAU * f * t) * Math.exp(-t / d) * k); }
    return level(echo(out, 0.12, 0.9, 0.4), 0.115);
  }
  // ---------- 虫 ----------
  const pulse = (t, a, b) => t < 0 || t > b ? 0 : t < a ? Math.sin(t / a * Math.PI / 2) ** 2 : Math.cos((t - a) / (b - a) * Math.PI / 2) ** 2;
  function bell(out, r, start, f, loud, pan, reps) { // 鈴虫。リーン、リーン
    let at = start; for (let i = 0; i < reps; i++) { const long = 0.62 + r() * 0.12, beat = 27 + r() * 2, ff = f * (1 + (r() - 0.5) * 0.004), top = Math.min(1, 0.55 + i * 0.2) * (i === reps - 1 ? 0.7 : 1);
      drop(out, at, long, pan, (t, u) => { const env = Math.sin(Math.PI * Math.min(1, u * 1.25) / 2) ** 1.4 * (u > 0.72 ? Math.cos((u - 0.72) / 0.28 * Math.PI / 2) ** 2 : 1), wing = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(TAU * beat * t)) ** 1.2; return (Math.sin(TAU * ff * t) + 0.45 * Math.sin(TAU * ff * 1.0035 * t) + 0.05 * Math.sin(TAU * ff * 2 * t)) * env * wing * loud * top; }); at += long + 0.13 + r() * 0.08; }
    return at;
  }
  function cricket(out, r, start, f, loud, pan, count, gap) { // コロコロ、または リリリ
    for (let i = 0; i < count; i++) drop(out, start + i * gap, gap * 0.8, pan, t => { const e = pulse(t, gap * 0.2, gap * 0.78); return Math.sin(TAU * f * (1 - 0.012 * t / gap) * t) * e * loud * Math.min(1, 0.4 + i * 0.2); }); }
  // どちらも、静かな間のほうがずっと長い。時々思い出したように鳴く
  function suzu() {
    const r = dice(41), T = 48, out = blank(len(T));
    for (const [at, reps] of [[2.5, 3], [15.5, 4], [31, 2], [39.5, 3]]) bell(out, r, at + r(), 4180, 0.30, -0.35, reps);
    for (const [at, reps] of [[9, 2], [25.5, 3]]) bell(out, r, at + r(), 4390, 0.11, 0.6, reps); // 遠くのもう1匹
    out.forEach(x => mix(x, sieve(hiss(x.length, r), 'low', 500), 0.012)); return level(echo(out, 0.35, 1.1, 0.6), 0.06);
  }
  function night() { // 草むらのあちこちで、かわるがわる鳴く
    const r = dice(42), T = 52, out = blank(len(T));
    for (const [f, g, p, c, gap, rest, times] of [[3950, 0.18, -0.6, 6, 0.048, 1.0, [[1.5, 3], [19, 2], [36, 3]]], [4650, 0.09, 0.7, 3, 0.034, 0.55, [[8, 4], [29, 3], [45, 4]]], [3300, 0.09, 0.25, 10, 0.055, 1.9, [[13, 1], [33, 1]]]])
      for (const [at, n] of times) { let t = at + r() * 1.5; for (let i = 0; i < n; i++) { cricket(out, r, t, f * (1 + (r() - 0.5) * 0.004), g * (0.75 + r() * 0.35), p, c, gap); t += c * gap + rest * (0.8 + r() * 0.5); } }
    bell(out, r, 24.5, 4240, 0.07, -0.15, 3);
    out.forEach(x => mix(x, sieve(hiss(x.length, r), 'low', 420), 0.02)); return level(echo(out, 0.4, 0.9, 0.55), 0.055);
  }
  // ---------- 鳥 ----------
  // 高さを点で書いて、なめらかにつないだ口笛のような音。[時間の割合, 高さHz]
  function song(out, at, secs, pan, loud, pts, wob = 0) { let ph = 0; drop(out, at, secs, pan, (t, u) => { let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++; const [a, f] = pts[i], [b, g] = pts[i + 1], k = Math.max(0, Math.min(1, (u - a) / (b - a))), s = k * k * (3 - 2 * k); ph += TAU * f * (g / f) ** s * (1 + wob * Math.sin(TAU * 32 * t)) / RATE; const e = Math.min(1, u / 0.12, (1 - u) / 0.22), v = Math.sin(e * Math.PI / 2) ** 2; return (Math.sin(ph) + 0.08 * Math.sin(2 * ph) + 0.02 * Math.sin(3 * ph)) * v * loud; }); }
  const leaves = (out, r) => out.forEach(x => { const w = hiss(x.length, r), b = sway(r, [2, 3, 5]); mix(x, sieve(sieve(w, 'high', 500), 'low', 3200), t => 0.004 + 0.008 * b(t)); });
  function birds() { // 朝の庭。小鳥が何羽か、離れて鳴く
    const r = dice(51), T = 30, out = blank(len(T));
    const kinds = [
      (t, p, g) => { const n = 3 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { song(out, t, 0.075, p, g, [[0, 5200], [0.4, 6300], [1, 4700]]); t += 0.115; song(out, t, 0.12, p, g * 0.9, [[0, 4100], [1, 3750]]); t += 0.19; } return t; }, // ツツピー
      (t, p, g) => { const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const f = 3300 + r() * 500; song(out, t, 0.09 + r() * 0.03, p, g, [[0, f], [0.35, f * 1.45], [1, f * 0.95]], 0.02); t += 0.2 + r() * 0.22; } return t; }, // チュン
      (t, p, g) => { for (let i = 0; i < 7; i++) { const f = 2700 + r() * 1900, d = 0.07 + r() * 0.13; song(out, t, d, p, g * (0.6 + r() * 0.4), [[0, f], [0.5, f * (0.8 + r() * 0.5)], [1, f * (0.75 + r() * 0.5)]]); t += d + 0.03 + r() * 0.06; } return t; }, // さえずり
    ];
    for (const [k, p, g, from, rest] of [[0, -0.6, 0.30, 0.8, 3.4], [1, 0.35, 0.24, 2.4, 2.8], [2, 0.75, 0.16, 5, 5], [1, -0.2, 0.10, 4, 3.6]]) { let t = from; while (t < T - 3) t = kinds[k](t, p + (r() - 0.5) * 0.15, g * (0.7 + r() * 0.4)) + rest * (0.6 + r() * 0.9); }
    leaves(out, r); return level(echo(out, 0.5, 1.3, 0.55), 0.065);
  }
  function uguisu() { // 春の山。うぐいすが、間をあけて鳴く
    const r = dice(52), T = 32, out = blank(len(T));
    const call = (t, p, g, k) => { song(out, t, 0.95, p, g * 0.75, [[0, 1700 * k], [0.15, 1760 * k], [1, 1770 * k]], 0.0015); t += 1.0; song(out, t, 0.10, p, g, [[0, 2300 * k], [0.5, 3100 * k], [1, 2500 * k]]); t += 0.115; song(out, t, 0.13, p, g, [[0, 3300 * k], [0.4, 4500 * k], [1, 2700 * k]]); t += 0.145; song(out, t, 0.24, p, g, [[0, 2500 * k], [0.25, 3500 * k], [0.6, 2350 * k], [1, 1900 * k]]); };
    call(1.2, -0.3, 0.32, 1); call(9.5, -0.3, 0.30, 0.94); call(14.2, 0.7, 0.09, 1.08); call(18.6, -0.25, 0.33, 1.03); call(25.8, 0.65, 0.10, 1.05);
    for (const s of [5.6, 13, 22.8, 29]) { let t = s; for (let i = 0; i < 4; i++) { song(out, t, 0.07, 0.3, 0.05, [[0, 4600], [0.4, 5500], [1, 4300]]); t += 0.17 + r() * 0.1; } }
    leaves(out, r); return level(echo(out, 0.6, 1.7, 0.5), 0.07);
  }
  // ---------- たき火 ----------
  // はぜる音は高さのない雑音だけで作る。決まった高さの音が混じると、木ではなくプラスチックのように聞こえる
  const gust = (n, r, f, deep) => { const e = sieve(hiss(n, r), 'low', f); let q = 0; for (const v of e) q += v * v; q = Math.sqrt(q / n); for (let i = 0; i < n; i++) e[i] = Math.exp(e[i] / q * deep - deep * deep / 2); return e; }; // 炎の不規則なゆらぎ
  const fan = (x, e) => { for (let i = 0; i < x.length; i++) x[i] *= e[i]; return x; };
  function snap(out, r, at, loud, pan, bright, body) { // 鋭い割れ目の音と、すぐ後ろにつく薪の鈍い響き
    const n = out[0].length, d = 0.00025 + r() * r() * 0.0016, tail = 0.004 + r() * 0.012, top = 1 - Math.exp(-TAU * bright * (0.5 + r()) / RATE), base = 1 - Math.exp(-TAU * (280 + r() * 500) / RATE), wood = 1 - Math.exp(-TAU * (260 + r() * 420) / RATE), side = r() < 0.5 ? -1 : 1, m = len(tail * 7), s = Math.floor(at * RATE), [l, g] = place(pan);
    let a = 0, b = 0, w1 = 0, w2 = 0; for (let i = 0; i < m; i++) { const t = i / RATE, z = r() * 2 - 1, click = i < 3 ? side * 1.2 : z * (Math.exp(-t / d) + 0.10 * Math.exp(-t / tail)); a += (click - a) * top; b += (a - b) * base; w1 += (z * Math.exp(-t / tail) * Math.min(1, t * 2500) - w1) * wood; w2 += (w1 - w2) * wood; const v = ((a - b) + w2 * body) * loud, k = (s + i) % n; out[0][k] += v * l; out[1][k] += v * g; }
  }
  function hearth(seed, o) {
    const r = dice(seed), T = 30, n = len(T), out = blank(n), heat = sway(r, [2, 3, 5]), flame = gust(n, r, 5, 0.45), flap = gust(n, r, 13, 0.55);
    for (const x of out) { const own = gust(n, r, 9, 0.4); mix(x, fan(sieve(hiss(n, r), 'low', 110, 0.6), flame), 0.9 * o.roar); mix(x, fan(sieve(sieve(hiss(n, r), 'low', o.dull), 'high', 90), flap), t => o.roar * (0.10 + 0.10 * heat(t))); mix(x, fan(sieve(sieve(hiss(n, r), 'high', 1800), 'low', 7000), own), t => o.air * (0.5 + heat(t))); }
    for (let i = 0; i < T * o.fine; i++) snap(out, r, r() * T, 0.035 * (0.08 + r()) ** -0.7 * o.crack, r() * 1.2 - 0.6, o.bright, 0.3); // 細かい火の粉
    for (let t = r(); t < T - 1; t += -Math.log(1 - r() * 0.97) * o.gap) { const p = r() * 0.8 - 0.4, m = 1 + Math.floor(r() ** 2 * 12), g = Math.min(1.1, 0.16 * (0.06 + r()) ** -0.75) * o.crack; let u = t; for (let i = 0; i < m; i++) { snap(out, r, u % T, g * (i ? 0.15 + r() * 0.6 : 1), p + r() * 0.1, o.bright, 1.4); u += 0.004 - Math.log(1 - r() * 0.98) * 0.045; } } // パチパチッ
    for (let i = 0; i < o.pops; i++) snap(out, r, (i + 0.15 + r() * 0.7) * T / o.pops, 1.3 * o.crack, r() * 0.5 - 0.25, o.bright * 0.7, 4); // 大きくはぜる
    return level(out, o.loud);
  }
  const fire = () => hearth(62, { roar: 0.55, dull: 520, air: 0.012, fine: 26, gap: 0.55, pops: 5, crack: 1, bright: 7000, loud: 0.075 });
  const stove = () => hearth(63, { roar: 1, dull: 300, air: 0.003, fine: 9, gap: 1.1, pops: 4, crack: 0.8, bright: 2600, loud: 0.075 });
  const ember = () => hearth(64, { roar: 0.22, dull: 420, air: 0.007, fine: 14, gap: 1.0, pops: 2, crack: 0.8, bright: 5200, loud: 0.07 });
  // [種類, 短い名前, 名前, 説明, 作り方]
  const list = {
    rain: ['雨', 'しとしと', 'しとしと雨', 'こまかい雨が、葉や地面に落ちる音', rain], roof: ['雨', '本降り', '本降りの雨', '屋根や窓を打つ雨を、部屋の中で聞く音', roof], waves: ['海', '波', '波', '寄せてくずれて、さーっと引いていく音', waves],
    breeze: ['風', 'そよ風', 'そよ風', '窓からふわっと入って、すっと止む風', breeze], leafy: ['風', 'さらさら', '木の葉', '弱い風のたびに、葉が少しだけゆれる音', leafy], far: ['風', '遠くの風', '遠くの風', '冬の外で、遠く弱く吹く風', far], chime: ['風', '風鈴', '風鈴', '弱い風が来たときだけ、チリンと鳴る音', chime],
    suzu: ['虫', '鈴虫', '鈴虫', 'リーン、リーンと時々鳴く声', suzu], night: ['虫', '草むら', '草むらの虫', 'いろいろな虫が、かわるがわる鳴く声', night], birds: ['鳥', '朝の小鳥', '朝の小鳥', '庭で何羽かの小鳥が鳴く声', birds], uguisu: ['鳥', 'うぐいす', 'うぐいす', '間をあけて、ホーホケキョと鳴く声', uguisu],
    stove: ['火', '暖炉', '暖炉', '低くこもった炎と、ひかえめにはぜる薪の音', stove], ember: ['火', '静かな暖炉', '静かな暖炉', '火が落ち着いたころの、たまにパチッと鳴る音', ember], fire: ['火', 'たき火', 'たき火', '目の前で燃える、パチパチが多めのたき火', fire] };
  return { RATE, list, make: id => list[id][4]() };
})();
if (typeof importScripts === 'function') onmessage = e => { const w = SOUNDS.make(e.data); postMessage([e.data, ...w], w.map(x => x.buffer)); }; // ambient.js から、別の処理として呼ばれたとき
if (typeof module !== 'undefined') module.exports = SOUNDS;
