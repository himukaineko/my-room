// 開いたままの人に、新しい版が出たことを知らせる。ゲーム本体(game.js)とは、つながりがない
// いまの index.html を取りに行き、読みこむファイルの目印(stamp.py が付ける ?v=…)が、開いている画面と違えば、新しい版が出ている
// 押すまでは何もしない。部屋は変えるたびに保存されているので、読みこみなおしても続きから始まる
{
const marks = s => [...s.matchAll(/<script src="([\w-]+\.js\?v=\w+)"/g)].map(m => m[1]).join(), EVERY = 30 * 60000, REST = 5 * 60000;
const mine = () => [...document.querySelectorAll('script[src*="?v="]')].map(s => s.getAttribute('src')).filter(s => /^[\w-]+\.js\?v=\w+$/.test(s)).join(); // 全部読みこんでから数える
let last = Date.now(), busy = false, hushed = '', bar = null;
async function newest() { const r = await fetch(location.pathname, { cache: 'no-store' }), t = r.ok ? marks(await r.text()) : ''; return t.includes('game.js?v=') ? t : ''; }
async function look() {
  if (busy || document.hidden || bar || Date.now() - last < REST) return; busy = true; last = Date.now();
  try {
    const now = await newest(); if (!now || now === mine() || now === hushed) return;
    await new Promise(ok => setTimeout(ok, 20000)); // 出している途中は古い版と混ざるので、少し待って、もう一度同じか確かめる
    if (await newest() === now) tell(now);
  } catch {} finally { busy = false; } // ネットにつながっていないときは、次のときに見る
}
function tell(now) {
  bar = document.createElement('div'); bar.id = 'newver'; bar.setAttribute('role', 'status');
  const p = document.createElement('p'), go = document.createElement('button'), no = document.createElement('button'); p.textContent = LANG.say('新しい版が出ました'); go.textContent = LANG.say('更新する'); no.textContent = LANG.say('あとで');
  go.className = 'go'; go.onclick = () => location.reload(); no.onclick = () => { hushed = now; bar.remove(); bar = null; };
  bar.append(p, go, no); document.getElementById('toast').after(bar);
}
if (!DRAFTS && !window.claude && /^https?:$/.test(location.protocol)) {
  const css = document.createElement('style');
  css.textContent = '#newver{position:absolute;top:12px;left:50%;translate:-50%;z-index:3;display:flex;align-items:center;gap:2px;width:max-content;max-width:calc(100% - 24px);background:var(--paper);color:var(--ink);border-radius:26px;padding:4px 6px 4px 18px;font-size:15px;box-shadow:0 6px 22px rgb(40 30 20/.18)}#newver p{margin:0 8px 0 0;line-height:1.35}#newver button{flex:none;padding:0 12px;border-radius:22px;color:var(--soft)}#newver .go{padding:0 16px;background:var(--accent);color:var(--on-accent)}#toast:not([hidden])~#newver{top:70px}#newver~#goback{top:64px}.viewing #newver{display:none}';
  document.head.append(css);
  document.addEventListener('visibilitychange', look); addEventListener('focus', look); setInterval(look, EVERY);
}
}
