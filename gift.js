// 引っこしのお礼。新しい住所をはじめて開いた人に、1回だけ「ありがとう」と出して、グリーティングカード(card.js)を渡す
// カードはふつうの小物として一覧にもあるので、閉じてしまっても、あとから飾れる。手元(localhost)では住所の後ろに ?gift を付けると出る
const GIFTKEY = 'my-room-gift';
function offerGift({ pic, add }) {
  const test = DRAFTS && new URLSearchParams(location.search).has('gift');
  if (window.claude || /github\.io$/.test(location.hostname) || !CATALOG.lcard || DRAFTS && !test) return;
  let moved = false; try { if (!test && localStorage.getItem(GIFTKEY)) return; moved = !!localStorage.getItem('my-room-mover'); } catch { return; } // 覚えておけない画面では、毎回出てしまうので出さない
  const css = document.createElement('style'), box = document.createElement('dialog'), say = s => LANG.say(s);
  css.textContent = '#gift{padding:0;border:0;overflow:hidden auto;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 24px);border-radius:28px;background:var(--paper);color:var(--ink);text-align:center}#gift::backdrop{background:rgb(20 12 16/.45)}#gift>div:first-child{background:var(--tint)}#gift img{display:block;width:100%;max-width:280px;aspect-ratio:1;margin:auto;padding:8px}#gift section{padding:20px 22px 22px}#gift h2{margin:0;outline:0;font-size:21px;font-weight:900;line-height:1.4;text-wrap:balance}#gift p{margin:8px 0 0;font-size:15px;line-height:1.6;text-wrap:pretty}#gift .row{display:flex;gap:10px;margin-top:18px}#gift button{flex:1;min-height:52px;padding:8px 10px;border-radius:18px;background:var(--tint)}#gift .main{flex:1.6;background:var(--accent);color:var(--on-accent)}@media(max-height:560px) and (min-width:560px){#gift[open]{width:min(640px,calc(100vw - 32px));display:grid;grid-template-columns:1fr 1.3fr;align-items:center}#gift>div:first-child{align-self:stretch;display:grid}}';
  box.id = 'gift'; box.setAttribute('aria-labelledby', 'gifttitle');
  box.innerHTML = '<div><img alt=""></div><section><h2 id="gifttitle" tabindex="-1" autofocus></h2><p></p><div class="row"><button></button><button class="main"></button></div></section>';
  const [later, put] = box.querySelectorAll('button'), shut = () => { box.close(); box.remove(); css.remove(); };
  box.querySelector('img').src = pic(); box.querySelector('h2').textContent = say(moved ? '引っこし作業ありがとう！' : '遊びに来てくれてありがとう！');
  box.querySelector('p').textContent = say('お礼のグリーティングカードです。3種類あります。「小物・植物」の中にもあるので、いつでも飾れます'); later.textContent = say('あとで'); put.textContent = say('部屋に飾る');
  later.onclick = shut; put.onclick = () => { shut(); add(); }; box.addEventListener('cancel', () => setTimeout(shut));
  const show = () => { if (document.querySelector('dialog[open]')) return setTimeout(show, 3000); document.head.append(css); document.body.append(box); box.showModal(); try { localStorage.setItem(GIFTKEY, String(Date.now())); } catch {} };
  setTimeout(show, 900);
}
