// 環境音を鳴らす所と、選ぶ画面。音そのものは sound.js で作る。開いたときは、いつも音なしから始まる
const Ambient = (() => {
  const $ = id => document.getElementById(id), KEY = 'my-room-sound2', SOFT = 0.45, IDS = Object.keys(SOUNDS.list), pct = (v, d) => typeof v === 'number' && v >= 0 && v <= 1 ? v : d;
  let on = false, auto = true, mix = {}, vol = 0.7, vols = {}, room = null, last = '';
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j) { auto = j.auto !== false; vol = pct(j.vol, vol); for (const k of IDS) { if (j.vols?.[k] != null) vols[k] = pct(j.vols[k], SOFT); if (j.mix?.[k] != null) mix[k] = pct(j.mix[k], SOFT); } if (!Object.keys(mix).length) auto = true; } } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ auto, vol, vols, mix })); } catch {} };

  // ---------- おまかせ。窓の景色、時間帯、火のついた暖房から決める ----------
  function guess(S) {
    const t = S.time, v = S.view, dark = t === 'night', out = {}, burning = id => S.items.some(i => i.t === id && i.lit);
    if (v === 'sea') { out.waves = 0.45; if (dark) out.suzu = 0.25; else if (t === 'morning') out.birds = 0.25; }
    else if (v === 'snow') out.wind = 0.4;
    else if (dark) Object.assign(out, v === 'sakura' ? { wind: 0.3 } : v === 'city' ? { suzu: 0.3 } : { night: 0.35, suzu: 0.3 });
    else if (t === 'evening') Object.assign(out, v === 'sakura' ? { wind: 0.3 } : { night: 0.3 });
    else Object.assign(out, v === 'sakura' ? { uguisu: 0.4 } : v === 'mountain' ? { uguisu: 0.4, wind: 0.25 } : v === 'city' ? { birds: 0.25 } : { birds: 0.35 });
    if (burning('cstove')) out.stove = 0.45; else if (burning('jhibachi')) out.ember = 0.4;
    return out;
  }
  const wanted = () => !on ? {} : auto && room ? guess(room) : mix;

  // ---------- 鳴らす ----------
  let ctx, main, maker, nap; const live = {}, sheets = {}, asked = {};
  function wake() {
    clearTimeout(nap); if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); main = ctx.createGain(); main.gain.value = loud(vol) / 1.8; const c = ctx.createDynamicsCompressor(); c.threshold.value = -8; c.ratio.value = 6; main.connect(c).connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  const loud = v => 1.8 * v ** 1.6, glide = (p, v, s) => { p.cancelScheduledValues(ctx.currentTime); p.setTargetAtTime(v, ctx.currentTime, s); };
  // 音を作るのは重いので、別の処理にまかせる。使えない所では、ここで作る
  function wave(id) {
    return asked[id] || (asked[id] = new Promise(done => {
      const here = () => setTimeout(() => done(SOUNDS.make(id)), 30);
      if (maker === undefined) { try { maker = new Worker('sound.js'); maker.jobs = {}; maker.onmessage = e => { const [k, l, r] = e.data; maker.jobs[k]?.done([l, r]); delete maker.jobs[k]; }; maker.onerror = e => { e.preventDefault?.(); const j = maker.jobs; maker = null; Object.values(j).forEach(q => q.here()); }; } catch { maker = null; } }
      if (!maker) return here(); maker.jobs[id] = { done, here }; maker.postMessage(id);
    }).then(w => { delete asked[id]; const b = ctx.createBuffer(2, w[0].length, SOUNDS.RATE); w.forEach((x, c) => b.getChannelData(c).set(x)); return sheets[id] = b; }));
  }
  function start(id) {
    const m = live[id] = { v: 0 }; clearTimeout(sheets[id]?.drop);
    const go = b => { if (live[id] !== m) return; m.src = ctx.createBufferSource(); m.src.buffer = b; m.src.loop = true; m.g = ctx.createGain(); m.g.gain.value = 0; m.src.connect(m.g).connect(main); m.src.start(0, Math.random() * b.duration); glide(m.g.gain, loud(m.v), 0.5); draw(); };
    sheets[id] ? go(sheets[id]) : wave(id).then(go).catch(() => { if (live[id] === m) delete live[id]; draw(); });
  }
  function stop(id) {
    const m = live[id]; delete live[id]; if (m.src) { glide(m.g.gain, 0, 0.3); m.src.stop(ctx.currentTime + 2); }
    if (sheets[id]) sheets[id].drop = setTimeout(() => { if (!live[id]) delete sheets[id]; }, 60000); // 使わない音は片づける
  }
  function play() {
    const w = wanted(), ids = Object.keys(w); if (ids.length) wake();
    for (const id of Object.keys(live)) if (!(id in w)) stop(id);
    for (const id of ids) { if (!live[id]) start(id); const m = live[id]; if (m.v !== w[id]) { m.v = w[id]; if (m.g) glide(m.g.gain, loud(m.v), 0.4); } }
    if (!ids.length && ctx) { clearTimeout(nap); nap = setTimeout(() => ctx.suspend().catch(() => {}), 2500); }
    draw();
  }

  // ---------- 選ぶ画面 ----------
  const box = $('soundbox'), short = id => SOUNDS.list[id][0];
  $('soundlist').innerHTML = IDS.map(k => `<button class="chip" data-sound="${k}" title="${SOUNDS.list[k][1]}">${short(k)}</button>`).join('');
  function draw() {
    const w = wanted(), ids = IDS.filter(k => k in w), mark = JSON.stringify(ids);
    $('soundopen').classList.toggle('on', on); $('soundopen').setAttribute('aria-label', on ? '環境音（鳴っています）' : '環境音'); $('soundgo').textContent = on ? '止める' : '鳴らす'; $('soundauto').setAttribute('aria-pressed', on && auto); $('soundvol').value = vol;
    for (const b of $('soundlist').children) { const k = b.dataset.sound; b.setAttribute('aria-pressed', k in w); b.classList.toggle('wait', !!live[k] && !live[k].g); }
    if (mark !== last) { last = mark; $('soundmix').innerHTML = ids.map(k => `<label><span>${short(k)}</span><input type="range" min="0.05" max="1" step="0.01" data-sound="${k}" aria-label="${short(k)}の音量"></label>`).join(''); }
    for (const i of $('soundmix').querySelectorAll('input')) if (document.activeElement !== i) i.value = w[i.dataset.sound];
  }
  const show = open => { box.hidden = !open; $('soundopen').setAttribute('aria-expanded', open); if (open) draw(); };
  $('soundopen').onclick = () => show(box.hidden); $('soundclose').onclick = () => { show(false); $('soundopen').focus(); };
  $('soundgo').onclick = () => { on = !on; play(); };
  $('soundauto').onclick = () => { if (on && auto) on = false; else on = auto = true; keep(); play(); };
  $('soundlist').onclick = e => {
    const k = e.target.closest('button')?.dataset.sound; if (!k) return; const now = { ...wanted() };
    if (k in now) delete now[k]; else now[k] = vols[k] ?? SOFT; on = !!Object.keys(now).length; mix = now; auto = !on; keep(); play();
  };
  $('soundmix').oninput = e => { const k = e.target.dataset.sound, v = +e.target.value; mix = { ...wanted(), [k]: v }; vols[k] = v; auto = false; keep(); play(); };
  $('soundvol').oninput = () => { vol = +$('soundvol').value; keep(); if (ctx) glide(main.gain, loud(vol) / 1.8, 0.05); };
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') $('soundclose').click(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on && ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); });
  draw();
  return { room(S) { room = S; if (on && auto) play(); else if (!box.hidden) draw(); }, close: () => { if (!box.hidden) show(false); }, get open() { return !box.hidden; }, guess, peek: () => ({ on, auto, mix, vol, live, ctx, main, maker }) };
})();
