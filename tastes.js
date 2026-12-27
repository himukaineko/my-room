// テーマごとに、合う種類。いちばん前の種類が、そのテーマで選んだ時の一覧に出て、押すとその種類のまま置かれる
// ここに書いた家具は、書いてあるテーマの一覧すべてに出る。書いていない家具は、joinCatalog で決めた1つのテーマに、いつもの形で出る
const FORM_TASTES = {
  scush: { modern: 'kaku maru', country: 'fusa furiru', retro: 'maru', basic: 'neko' },
  scush2: { modern: 'chic natural', country: 'natural neko', basic: 'neko' },
  bcush: { country: 'shikaku maru ami', retro: 'ami' },
  pposter: { retro: 'live sea', modern: 'leaf', basic: 'moon' },
  hrack: { modern: 'mens shirt iroiro nashi', country: 'dress' },
  bcounter: { modern: 'hosoi dosshiri', retro: 'dosshiri' },
  jdai: { japan: 'kaku maru', country: 'maru' },
  kunit: { modern: 'tobira miseru hoso', country: 'country' },
  krange: { modern: 'shikaku', retro: 'retro' },
  ktoast: { modern: 'oven', retro: 'pop oven' },
  kkettle: { modern: 'denki', country: 'yakan', retro: 'yakan' },
  kpan: { modern: 'fry', country: 'ryote katate', retro: 'katate' },
  kspice: { modern: 'chomi', country: 'tool' },
};
for (const [t, by] of Object.entries(FORM_TASTES)) for (const p of Object.values(by).join(' ').split(' ')) if (!CATALOG[t]?.forms?.[p]) console.warn('tastes.js: 種類の名前が違います', t, p);
const inTaste = (t, d, taste) => FORM_TASTES[t] ? !!FORM_TASTES[t][taste] : (d.taste || 'basic') === taste;
const formFor = (t, taste) => FORM_TASTES[t]?.[taste]?.split(' ')[0]; // 「すべて」と、上に書いていない家具では undefined
// 一覧の画像のすみに出す数。見た目ではなく置き方だけが変わる物は「置き方」と書く
const WAYS = ['lblanket', 'lcardi', 'dtablet'];
const formCount = (t, d) => { const n = Object.keys(d.forms || {}).length; return n < 2 ? '' : `<em>${WAYS.includes(t) ? `置き方${n}` : `${n}種類`}</em>`; };
