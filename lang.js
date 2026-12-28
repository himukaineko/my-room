// 表示の言葉を切りかえる。ゲーム本体は日本語のまま書き、画面に出る直前にここで置きかえる。
// 訳は lang-<言葉>.js の WORDS に「日本語: 訳」で書く。訳が無い文字は日本語のまま出て、missing() で一覧にできる。
{
const JA = /[\u3040-\u30ff\u3400-\u9fff]/, ATTRS = ['aria-label', 'title', 'alt', 'placeholder', 'aria-valuetext'];
const LANGS = { ja: '日本語', en: 'English', ko: '한국어' }, KEY = 'my-room-lang';
const asked = new URLSearchParams(location.search).get('lang'); let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
// 選んだ言葉が無いとき: ブラウザのいちばんの言葉が日本語か韓国語なら、それ。ちがっても、言葉のどこかに日本語があるか日本の時刻なら日本語、韓国語があるか韓国の時刻なら韓国語。ほかは英語
const langs = [...(navigator.languages || []), navigator.language || ''].map(l => l.slice(0, 2).toLowerCase()); let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
const pick = [asked, saved].find(l => Object.hasOwn(LANGS, l ?? '')) || (langs[0] === 'ko' ? 'ko' : langs.includes('ja') || /^(Asia\/Tokyo|Japan)$/.test(zone) ? 'ja' : langs.includes('ko') || /^(Asia\/Seoul|ROK)$/.test(zone) ? 'ko' : 'en');
const W = (window.WORDS || {})[pick] || { words: {}, rules: [] }, lost = new Set();
// 同じ日本語でも場所で訳が変わる物は at に「場所: 訳」で書く(ふとん = 家具なら Futon、ベッドの部分なら Bedding)。
// 決まった文はそのまま引く。数や名前が入る文は rules の形で引き、中の名前も訳す。translate="no" を付けた所は遊ぶ人が付けた名前なので訳さない
const say = (s, el) => {
  if (pick === 'ja' || !JA.test(s)) return s;
  const t = s.trim(), here = el && (W.at || []).find(([q, w]) => t in w && el.closest(q)), hit = here ? here[1][t] : W.words[t]; if (hit !== undefined) return s.replace(t, () => hit);
  for (const [re, to] of W.rules) { const m = t.match(re); if (m) return s.replace(t, () => to(...m.slice(1).map(v => v === undefined ? '' : v))); }
  lost.add(t); return s;
};
const skip = n => !!n?.closest?.('script,style,[translate=no]');
const node = n => { if (n.nodeType === 3) { if (skip(n.parentElement)) return; const v = say(n.data, n.parentElement); if (v !== n.data) n.data = v; return; } if (n.nodeType !== 1 || skip(n)) return; for (const a of ATTRS) if (n.hasAttribute(a)) { const o = n.getAttribute(a), v = say(o, n); if (v !== o) n.setAttribute(a, v); } for (const c of n.childNodes) node(c); };
window.LANG = { now: pick, all: LANGS, say, missing: () => [...lost], set(l) { try { localStorage.setItem(KEY, l); } catch {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u); } };
// 切りかえボタン。スマホのメニューのいちばん下と、「？」の使い方の下に出す
const keys = () => { const d = document.createElement('div'); d.className = 'set langs'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Language'); d.setAttribute('translate', 'no');
  for (const l in LANGS) { const b = document.createElement('button'); b.textContent = LANGS[l]; b.lang = l; b.setAttribute('aria-pressed', l === pick); b.onclick = () => l !== pick && LANG.set(l); d.append(b); } return d; };
const row = document.createElement('section'), head = document.createElement('h2'); head.textContent = { ja: 'ことば', en: 'Lang', ko: '언어' }[pick]; row.append(head, keys()); document.getElementById('menubox').append(row);
const here = keys(); here.style.cssText = 'width:max-content;background:var(--tint);margin-top:12px'; document.getElementById('p-use').append(here);
if (pick !== 'ja') {
  // 英語と韓国語は字数が多いので、せまい所だけ少し小さくする
  document.head.insertAdjacentHTML('beforeend', '<style>#soundlist b{width:auto;min-width:48px}.acts button{font-size:12px;padding:0 4px;letter-spacing:-.01em}.tiles span{font-size:11.5px;letter-spacing:-.03em}#abouttabs button{font-size:14px!important;padding:0 7px!important}</style>');
  // 日本語の書体にはハングルが無いので、韓国語のときだけ書体を足す。単語の途中では折り返さない
  if (pick === 'ko') document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap"><style>body{font-family:"Zen Maru Gothic","Nanum Gothic","Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}:root[data-look=real] body{font-family:"Zen Kaku Gothic New","Nanum Gothic","Apple SD Gothic Neo","Malgun Gothic",sans-serif}</style>');
  document.documentElement.lang = pick; document.title = say(document.title); node(document.body);
  new MutationObserver(l => { for (const m of l) m.type === 'childList' ? m.addedNodes.forEach(node) : node(m.target); })
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
}
