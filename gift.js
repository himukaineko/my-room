// お礼のお知らせ。はじめて見る人に1回だけ「ありがとう」と出して、お礼の物を渡す。開くたびに出すのは1つまでで、まだ見ていない物があれば次に開いたときに出る
// お礼の物はふつうの家具として一覧にもあるので、閉じてしまっても、あとから飾れる。手元(localhost)では住所の後ろに ?gift(10万人)か ?gift=card(カード)を付けると出る
// gifts の1つは { name: ?gift= の名前, key: 見た印, has: その家具が公開されているか, title, text, wide: 横長の絵か, pic: 絵を返す関数, add }。前にある物から先に出す
const GIFTKEY = 'my-room-gift';
function offerGift(gifts) {
  const ask = DRAFTS && new URLSearchParams(location.search).get('gift'), test = ask !== null && ask !== false;
  if (window.claude || /github\.io$/.test(location.hostname) || DRAFTS && !test) return;
  let gift, moved = false; try { moved = !!localStorage.getItem('my-room-mover'); const list = gifts.filter(g => g.has), fresh = list.filter(g => !localStorage.getItem(g.key)); gift = test ? list.find(g => g.name === ask) || list[0] : moved && fresh.find(g => g.name === 'card') || fresh[0]; } catch { return; } // 覚えておけない画面では、毎回出てしまうので出さない。引っこししてきた人には、引っこしのお礼を先に出す
  if (!gift) return;
  const css = document.createElement('style'), box = document.createElement('dialog'), say = s => LANG.say(s);
  css.textContent = '#gift{padding:0;border:0;overflow:hidden auto;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 24px);border-radius:28px;background:var(--paper);color:var(--ink);text-align:center}#gift::backdrop{background:rgb(20 12 16/.45)}#gift>div:first-child{background:var(--tint)}#gift img{display:block;width:100%;max-width:280px;aspect-ratio:1;margin:auto;padding:8px}#gift.wide{width:min(440px,calc(100vw - 32px))}#gift.wide h2{word-break:keep-all}#gift.wide p{text-wrap:balance}#gift.wide img{max-width:none;aspect-ratio:1264/574;object-fit:cover;padding:0}#gift section{padding:20px 22px 22px}#gift h2{margin:0;outline:0;font-size:21px;font-weight:900;line-height:1.4;text-wrap:balance}#gift p{margin:8px 0 0;font-size:15px;line-height:1.6;text-wrap:pretty}#gift .row{display:flex;gap:10px;margin-top:18px}#gift button{flex:1;min-height:52px;padding:8px 10px;border-radius:18px;background:var(--tint)}#gift .main{flex:1.6;background:var(--accent);color:var(--on-accent)}@media(max-height:560px) and (min-width:560px){#gift[open]{width:min(640px,calc(100vw - 32px));display:grid;grid-template-columns:1fr 1.3fr;align-items:center}#gift>div:first-child{align-self:stretch;display:grid}}';
  box.id = 'gift'; box.classList.toggle('wide', !!gift.wide); box.setAttribute('aria-labelledby', 'gifttitle');
  box.innerHTML = '<div><img alt=""></div><section><h2 id="gifttitle" tabindex="-1" autofocus></h2><p></p><div class="row"><button></button><button class="main"></button></div></section>';
  const [later, put] = box.querySelectorAll('button'), shut = () => { box.close(); box.remove(); css.remove(); };
  box.querySelector('img').src = gift.pic(); box.querySelector('h2').textContent = say(gift.name === 'card' && moved ? '引っこし作業ありがとう！' : gift.title).replace('アクセス', 'アクセス\u200b'); // せまい画面では、ここで行を分ける
  box.querySelector('p').textContent = say(gift.text); later.textContent = say('あとで'); put.textContent = say('部屋に飾る');
  later.onclick = shut; put.onclick = () => { shut(); gift.add(); }; box.addEventListener('cancel', () => setTimeout(shut));
  const show = () => { if (document.querySelector('dialog[open]')) return setTimeout(show, 3000); document.head.append(css); document.body.append(box); box.showModal(); try { localStorage.setItem(gift.key, String(Date.now())); } catch {} };
  setTimeout(show, 900);
}
