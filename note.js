// Xなどのアプリの中のブラウザで、はじめて開いた人への注意。アプリの中は保存場所が別で、部屋が残らないことがある
// すでに部屋がある人には出さない(いつものブラウザへ移ると、部屋が見つからなくなるため)。game.js が保存を始める前に調べるので、game.js より先に読みこむ
// 手元(localhost)では住所の後ろに ?note を付けると出る
{
  const q = new URLSearchParams(location.search), test = DRAFTS && q.has('note'), NOTEKEY = 'my-room-appnote', old = /github\.io$/.test(location.hostname);
  const inApp = /Line\/|Twitter|Instagram|FBA[NV]|; wv[)]/i.test(navigator.userAgent); // entrance/index.html の inApp と合わせる
  let from = ''; try { from = new URL(document.referrer).hostname; } catch {}
  const linked = matchMedia('(pointer:coarse)').matches && (/^(t\.co|x\.com|twitter\.com|(l\.|www\.)?instagram\.com|(.+\.)?line\.me)$/.test(from) || q.get('app') === 'x'); // 名乗らないアプリもあるので、スマホでは来た道も見る
  const seen = q.get('app') === 'seen', viaX = q.get('app') === 'x'; let first = false; try { first = !['my-room-v1', 'my-room-layouts-v1', NOTEKEY].some(k => localStorage.getItem(k)); } catch { first = true; }
  if (seen) try { localStorage.setItem(NOTEKEY, String(Date.now())); } catch {} // 前の住所の入口で、もう見た
  if (q.has('app')) { q.delete('app'); history.replaceState(null, '', location.pathname + (String(q) && '?' + q) + location.hash); }
  if (test || !DRAFTS && !window.claude && first && !seen && (inApp || linked)) {
    // iPhoneとiPadのXは、画面の下に住所の丸いボタンが出る。押すと「ブラウザで開く」がある(2026-12-29、日向さんがiPadで確認)
    const byX = viaX || q.has('x') || /Twitter/i.test(navigator.userAgent) || /^(t\.co|x\.com|twitter\.com)$/.test(from), apple = q.has('x') || /iPhone|iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    const css = document.createElement('style'), box = document.createElement('dialog'), say = s => LANG.say(s), url = 'https://anoko-room.com/';
    css.textContent = '#note{padding:26px 22px 14px;border:0;overflow:hidden auto;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 24px);border-radius:28px;background:var(--paper);color:var(--ink);text-align:center}#note::backdrop{background:rgb(20 12 16/.45)}#note h2{margin:0;outline:0;font-size:21px;font-weight:900;line-height:1.4;text-wrap:balance}#note p{margin:10px 0 0;font-size:15px;line-height:1.7;text-align:left}#note button{display:block;width:100%;min-height:52px;margin-top:10px;padding:8px 10px;border-radius:18px;background:var(--tint)}#note p+button{margin-top:18px;background:var(--accent);color:var(--on-accent)}#note .how{margin-top:14px;padding:12px 14px;border-radius:18px;background:var(--tint);font-weight:700;line-height:2}#note .how span{display:inline-block;margin:0 4px;padding:0 12px;border-radius:99px;background:#fff;color:#111;font-weight:500;line-height:1.8;white-space:nowrap;box-shadow:0 1px 5px rgb(0 0 0/.22)}#note a{display:inline-block;margin-top:6px;padding:12px 4px;color:inherit;font-size:14px}';
    box.id = 'note'; box.setAttribute('aria-labelledby', 'notetitle'); box.innerHTML = '<h2 id="notetitle" tabindex="-1" autofocus></h2><p></p><button></button><button></button>';
    const [copy, stay] = box.querySelectorAll('button');
    box.querySelector('h2').textContent = say('SafariやChromeがおすすめです'); box.querySelector('p').textContent = say('Xなどのアプリからいらした方は、SafariやChromeなどのブラウザで開き直すことをおすすめします。アプリの中のブラウザのままだと、保存がうまくいかないことがあります。'); copy.textContent = say('住所をコピー'); stay.textContent = say('このまま遊ぶ');
    if (byX && apple) { const how = document.createElement('p'), pill = document.createElement('span'), [a, b] = say('画面の下に出ている{住所}を押して、「ブラウザで開く」を選ぶと開き直せます。').split('{住所}'); how.className = 'how'; pill.textContent = (old ? 'github.io' : 'anoko-room.com') + ' ⋮'; how.append(a, pill, b); copy.before(how); }
    copy.onclick = async () => { try { await navigator.clipboard.writeText(url); copy.textContent = say('コピーしました'); } catch { prompt(say('住所をコピー'), url); } };
    stay.onclick = () => box.close(); box.addEventListener('close', () => { box.remove(); css.remove(); });
    if (!old) { const a = document.createElement('a'); a.href = 'https://himukaineko.github.io/my-room/?lang=' + LANG.now; a.textContent = say('前の住所で作った部屋がある方はこちら'); box.append(a); }
    document.head.append(css); document.body.append(box); box.showModal(); try { localStorage.setItem(NOTEKEY, String(Date.now())); } catch {}
  }
}
