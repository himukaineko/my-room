// まだ公開していない物を、公開版で隠すしくみ。出してよい物は released.js に書く。書いていない物は隠れる
// 全部見えるのは、手元(localhost)で開いたときだけ。それ以外の場所では、どこに置いても隠れる
// ポート 8124 は、手元で公開版の見え方を確かめる入口。開く場所が違うと保存場所も分かれるので、手元で作った部屋には影響しない
const DRAFTS = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && location.port !== '8124';
const OUT = Object.fromEntries(Object.entries(RELEASED).map(([k, v]) => [k, new Map(v.split(/\s+/).filter(Boolean).map(w => { const [t, forms = ''] = w.split(':'); return [t, new Set(forms.split(',').filter(Boolean))]; }))]));
// 公開してよい物か。form は家具の種類や柄。手元では、いつも true
const isOut = (kind, name, form) => { if (!OUT[kind]) throw Error('released.js に「' + kind + '」がありません'); return DRAFTS || OUT[kind].has(name) && (form === undefined || OUT[kind].get(name).has(form)); };
const outOnly = (kind, list) => list.filter(e => isOut(kind, e[0])); // [名前, …] の並びから、出してよい物だけを取る

// 家具をぜんぶ読みこんだあと、一覧や検索を作る前(order.js の前)に1度だけ動かす。隠す家具を CATALOG から取りのぞく
function hideDrafts() {
  // 書きまちがいは、手元のコンソールに出す
  for (const [t, forms] of OUT.家具) { const d = CATALOG[t]; if (!d) { if (typeof MERGED === 'undefined' || !Object.hasOwn(MERGED, t)) console.warn('released.js: 家具の名前が違います', t); } else for (const f of forms) if (!d.forms?.[f] && !d.pats?.[f]) console.warn('released.js: 種類の名前が違います', t, f); }
  if (DRAFTS) return;
  for (const t of Object.keys(CATALOG)) {
    if (!isOut('家具', t)) { delete CATALOG[t]; delete FORMS[t]; continue; }
    const all = [CATALOG[t], ...Object.values(FORMS[t] || {})]; // 種類ごとの設定も、それぞれ forms と pats を持っている
    for (const key of ['forms', 'pats']) for (const p of new Set(all.flatMap(d => Object.keys(d[key] || {})))) if (!isOut('家具', t, p)) { for (const d of all) if (d[key]) delete d[key][p]; if (key === 'forms') delete FORMS[t]?.[p]; }
    for (const d of all) { for (const key of ['forms', 'pats']) if (d[key] && !Object.keys(d[key]).length) delete d[key]; if (d.real && !d.forms?.[d.real]) { d.real = Object.keys(d.forms || {}).find(p => p !== 'kawaii'); if (!d.real) delete d.real; } }
  }
  for (let i = PLANS.length; i--;) if (!isOut('見本の部屋', PLANS[i][0]) || PLANS[i][4].some(e => !CATALOG[/^[@^]/.test(e[0]) ? e[1] : e[0]])) PLANS.splice(i, 1); // 隠した家具を使っている部屋も隠す
}
// 更新のお知らせ。公開版では、日付の見出しが付いた分だけを残す。「次にあげる分」などは消す。lang.js が訳す前に動かす
if (!DRAFTS) {
  for (const h of document.querySelectorAll('#p-log h3')) if (!/^\d{4}年\d{1,2}月\d{1,2}日$/.test(h.textContent.trim())) { while (h.nextElementSibling && h.nextElementSibling.tagName !== 'H3') h.nextElementSibling.remove(); h.remove(); }
}
// 見た目(data-look=toy)の呼び名
const SIMPLE = isOut('変更', 'シンプルの呼び名') ? 'シンプル' : 'かわいい';
document.querySelector('#looks [data-look=toy]').textContent = SIMPLE;
