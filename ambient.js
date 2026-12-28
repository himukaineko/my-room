// 環境音を鳴らす所と、選ぶ画面。画面は、おすすめの組み合わせと、1つずつ選ぶ「細かく設定」の2つ。音そのものは sound.js で作る。開いたときは、いつも音なしから始まる
const Ambient = (() => {
  const $ = id => document.getElementById(id), KEY = 'my-room-sound2', SOFT = k => ['breeze', 'leafy', 'far', 'chime'].includes(k) ? 0.55 : 0.45, IDS = Object.keys(SOUNDS.list), pct = (v, d) => typeof v === 'number' && v >= 0 && v <= 1 ? v : d;
  let on = false, auto = true, mix = {}, vol = 0.7, vols = {}, room = null, last = '';
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j) { auto = j.auto !== false; vol = pct(j.vol, vol); for (const k of IDS) { if (j.vols?.[k] != null) vols[k] = pct(j.vols[k], SOFT(k)); if (j.mix?.[k] != null) mix[k] = pct(j.mix[k], SOFT(k)); } if (!Object.keys(mix).length) auto = true; } } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ auto, vol, vols, mix })); } catch {} };

  // ---------- おまかせ。窓の景色、時間帯、火のついた暖房から決める ----------
  function guess(S) {
    const t = S.time, v = plainOf(S.view), dark = t === 'night', dusk = t === 'evening', burning = id => S.items.some(i => i.t === id && i.lit);
    const out = v === 'sea' ? { waves: 0.4, ...(dark ? { suzu: 0.25 } : t === 'morning' ? { birds: 0.25 } : { breeze: 0.5 }) }
      : v === 'snow' ? { far: 0.55 } : v === 'sakura' ? (dark || dusk ? { breeze: 0.5 } : { uguisu: 0.4, leafy: 0.5 }) : v === 'city' ? (dark || dusk ? { suzu: 0.3 } : { birds: 0.25 })
      : dark ? { night: 0.35, suzu: 0.3 } : dusk ? { night: 0.3, breeze: 0.45 } : v === 'mountain' ? { uguisu: 0.4, leafy: 0.5 } : v === 'sky' ? { birds: 0.3, breeze: 0.5 } : { birds: 0.35, leafy: 0.5 };
    if (burning('cstove') || burning('danro')) out.stove = 0.4; else if (burning('jhibachi')) out.ember = 0.4;
    return out;
  }
  // おすすめの組み合わせ
  const SETS = [['雨の夜', { roof: 0.4, stove: 0.4 }], ['雨の読書', { rain: 0.4, ember: 0.35 }], ['雪の夜', { far: 0.6, stove: 0.45 }], ['春の庭', { uguisu: 0.4, leafy: 0.55 }], ['夏の縁側', { chime: 0.55, leafy: 0.55 }], ['秋の夜長', { suzu: 0.4, night: 0.35 }], ['朝の窓辺', { birds: 0.35, breeze: 0.55 }], ['海辺の窓', { waves: 0.4, breeze: 0.55 }], ['キャンプ', { fire: 0.45, night: 0.3 }]];
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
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
      if (maker === undefined) { try { maker = new Worker(document.querySelector('script[src^="sound.js"]').src); maker.jobs = {}; maker.onmessage = e => { const [k, l, r] = e.data; maker.jobs[k]?.done([l, r]); delete maker.jobs[k]; }; maker.onerror = e => { e.preventDefault?.(); const j = maker.jobs; maker = null; Object.values(j).forEach(q => q.here()); }; } catch { maker = null; } }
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
  const box = $('soundbox'), full = id => SOUNDS.list[id][2]; let fine = false;
  $('soundsets').innerHTML = SETS.map(([n], i) => `<button class="chip" data-set="${i}">${n}</button>`).join('');
  $('soundlist').innerHTML = [...new Set(IDS.map(k => SOUNDS.list[k][0]))].map(g => `<div role="group" aria-label="${g}"><b>${g}</b>${IDS.filter(k => SOUNDS.list[k][0] === g).map(k => `<button class="chip" data-sound="${k}" title="${SOUNDS.list[k][3]}">${SOUNDS.list[k][1]}</button>`).join('')}</div>`).join('');
  function draw() {
    const w = wanted(), ids = IDS.filter(k => k in w), mark = JSON.stringify(ids);
    $('soundopen').classList.toggle('on', on); $('soundopen').setAttribute('aria-label', on ? '環境音（鳴っています）' : '環境音'); $('soundgo').textContent = on ? '止める' : '鳴らす'; $('soundauto').setAttribute('aria-pressed', on && auto); $('soundvol').value = vol;
    box.classList.toggle('fine', fine); $('soundsets').hidden = fine; $('sounddetail').hidden = !fine; $('soundfine').textContent = fine ? 'おすすめにもどる' : '細かく設定'; $('soundfine').setAttribute('aria-expanded', fine);
    $('soundnow').textContent = ids.length ? 'いまの音：' + ids.map(full).join('・') : fine ? '好きな音を重ねられます' : 'おすすめの組み合わせ';
    for (const b of $('soundsets').children) { const m = SETS[b.dataset.set][1], hit = on && !auto && same(mix, m); b.setAttribute('aria-pressed', hit); b.classList.toggle('wait', hit && ids.some(k => live[k] && !live[k].g)); }
    for (const b of $('soundlist').querySelectorAll('button')) { const k = b.dataset.sound; b.setAttribute('aria-pressed', k in w); b.classList.toggle('wait', !!live[k] && !live[k].g); }
    if (mark !== last) { last = mark; $('soundmix').innerHTML = ids.map(k => `<label><span>${full(k)}</span><input type="range" min="0.05" max="1" step="0.01" data-sound="${k}" aria-label="${full(k)}の音量"></label>`).join(''); }
    for (const i of $('soundmix').querySelectorAll('input')) if (document.activeElement !== i) i.value = w[i.dataset.sound];
  }
  const show = open => { box.hidden = !open; $('soundopen').setAttribute('aria-expanded', open); if (open) draw(); };
  $('soundopen').onclick = () => show(box.hidden); $('soundclose').onclick = () => { show(false); $('soundopen').focus(); };
  $('soundgo').onclick = () => { on = !on; play(); };
  $('soundauto').onclick = () => { if (on && auto) on = false; else on = auto = true; keep(); play(); };
  $('soundfine').onclick = () => { fine = !fine; draw(); box.scrollTop = 0; };
  $('soundsets').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = SETS[b.dataset.set][1]; if (on && !auto && same(mix, m)) on = false; else { on = true; auto = false; mix = { ...m }; } keep(); play(); };
  $('soundlist').onclick = e => {
    const k = e.target.closest('button')?.dataset.sound; if (!k) return; const now = { ...wanted() };
    if (k in now) delete now[k]; else now[k] = vols[k] ?? SOFT(k); on = !!Object.keys(now).length; mix = now; auto = !on; keep(); play();
  };
  $('soundmix').oninput = e => { const k = e.target.dataset.sound, v = +e.target.value; mix = { ...wanted(), [k]: v }; vols[k] = v; auto = false; keep(); play(); };
  $('soundvol').oninput = () => { vol = +$('soundvol').value; keep(); if (ctx) glide(main.gain, loud(vol) / 1.8, 0.05); };
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') $('soundclose').click(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on && ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); });
  draw();
  return { room(S) { room = S; if (on && auto) play(); else if (!box.hidden) draw(); }, close: () => { if (!box.hidden) show(false); }, get open() { return !box.hidden; }, guess, peek: () => ({ on, auto, mix, vol, live, ctx, main, maker }) };
})();
