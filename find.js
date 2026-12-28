// 一覧を探しやすくするしくみ。「小物」の中を分けるボタンと、言いかえも効く検索
// 小物の分け方。左がボタンの名前、右が order.js の種類の名前。新しい種類を足したら、ここにも必ず書く(書き忘れるとコンソールに出る)
const SUBS = {
  '食器・食べもの': 'カップ お茶 くだもの ごはん コーヒーの道具 お酒 おやつとパン なべと調味料',
  '植物・花': '大きな植物 鉢植え サボテン 盆栽 花',
  '猫・ぬいぐるみ': '猫 ぬいぐるみ',
  '本・趣味': '本 原稿用紙 書道 楽器',
  'クッション・布': 'クッション ブランケット',
  '服・靴': '服とバッグ 靴とスリッパ メイク道具',
  'かざり': 'つぼと香り 写真と絵',
  '生活感': 'ティッシュ 洗濯物 段ボール ゴミ箱',
  '間仕切り': '衝立とびょうぶ',
};
// 種類ごとの言いかえ。その種類の家具がぜんぶ見つかる。新しい家具は、種類が合っていれば何も書かなくてよい
const KIND_WORDS = {
  ベッド: 'べっど 寝具 しんぐ 布団 ふとん 寝る', ソファ: 'そふぁ そふぁー 長椅子', ひとりがけ: 'いす 椅子 ちぇあ', 床に座る物: '座布団 ざぶとん 座椅子 ざいす くっしょん',
  つくえ: '机 つくえ ですく', ドレッサー: '鏡台 化粧台 けしょうだい', 食卓: 'てーぶる 机 つくえ しょくたく', 低いテーブル: 'てーぶる 机 つくえ', バーカウンター: 'ばー', いす: '椅子 いす ちぇあ', '背のないいす': '椅子 いす すつーる',
  棚: 'たな 本棚 ほんだな しぇるふ らっく', たんす: '箪笥 たんす ちぇすと 引き出し 食器棚', 洋服ラック: 'ふく 服 はんがー くろーぜっと', キッチン: 'きっちん 台所 だいどころ 流し', 冷蔵庫: 'れいぞうこ',
  天井の明かり: '照明 しょうめい 電気 らいと 明かり あかり 電球 でんきゅう', 床に置く明かり: '照明 しょうめい 電気 らいと らんぷ 明かり あかり', 大きな照明: '照明 しょうめい らいと らんぷ', 上に置く明かり: '照明 しょうめい 電気 らいと らんぷ すたんど 明かり あかり', 壁の明かり: '照明 しょうめい らいと 明かり あかり', 間接照明: '照明 しょうめい らいと あかり', 火: '暖炉 だんろ すとーぶ 暖房 だんぼう',
  テレビ: 'てれび もにたー', パソコン: 'ぱそこん pc もにたー', スピーカー: '音楽 おんがく', 電話: 'でんわ すまほ 携帯', キッチンの家電: '家電 かでん 台所 だいどころ きっちん',
  猫: 'ねこ ネコ にゃんこ ペット 動物 どうぶつ', 大きな植物: '植物 しょくぶつ 観葉植物 木 緑 みどり', 鉢植え: '植物 しょくぶつ はちうえ 緑 みどり', サボテン: '植物 しょくぶつ 多肉', 盆栽: 'ぼんさい 植物 しょくぶつ', 花: 'はな お花 花瓶 かびん 花びん 植物',
  つぼと香り: 'つぼ 壺 あろま かおり', 本: 'ほん 読書 どくしょ ぶっく', 原稿用紙: 'げんこうようし 紙 かみ 小説 作家', 書道: 'しょどう 習字 しゅうじ 墨 すみ',
  カップ: 'コップ マグ 湯のみ 食器 しょっき 飲み物 のみもの', お茶: 'おちゃ 紅茶 こうちゃ コップ カップ 湯のみ 食器 しょっき 飲み物 のみもの', メイク道具: '化粧品 けしょうひん コスメ',
  くだもの: '果物 フルーツ 食べ物 たべもの', ごはん: '食べ物 たべもの 食事 しょくじ', コーヒーの道具: '珈琲 飲み物 のみもの', お酒: 'おさけ さけ アルコール 飲み物 のみもの', おやつとパン: 'お菓子 おかし スイーツ デザート 食べ物 たべもの', なべと調味料: '鍋 なべ 料理 りょうり 台所 だいどころ',
  クッション: 'まくら 枕', ブランケット: '毛布 もうふ ひざかけ 布 ぬの', 服とバッグ: 'ふく 洋服 ようふく 衣装 かばん 鞄', ぬいぐるみ: '人形 にんぎょう 動物 どうぶつ', 写真と絵: 'しゃしん フォトフレーム え', 楽器: 'がっき 音楽 おんがく',
  靴とスリッパ: 'くつ シューズ', ティッシュ: 'ティシュー ちり紙', タオル掛け: 'たおるかけ タオルハンガー', 洗濯物: 'せんたくもの 物干し ものほし', 段ボール: 'ダンボール 箱 はこ 引っ越し', ゴミ箱: 'ごみばこ くずかご', 衝立とびょうぶ: 'ついたて 屏風 仕切り しきり パーテーション',
  クリスマス: 'くりすます 冬', お正月: 'しょうがつ 正月 冬', 秋: 'ハロウィン お月見', 四角いラグ: 'カーペット 絨毯 じゅうたん 敷物', まるいラグ: 'カーペット 絨毯 じゅうたん 敷物', ござ: '敷物 畳', 玄関マット: 'げんかん 敷物', ドア: '扉 とびら', 窓: 'まど カーテン', 床までの窓: 'まど カーテン', 障子: 'しょうじ 窓 まど', 絵: 'え 額 がく ポスター', 時計: 'とけい', 鏡: 'かがみ ミラー', キッチンツール: '台所 だいどころ 包丁 ほうちょう',
};
// 1つの家具だけの言いかえ
const ITEM_WORDS = { khob: 'こんろ ガス台 料理', kkettle: 'やかん', lmikan: 'ミカン 蜜柑', lbeer: 'ビール', cactus: '多肉植物', lgenko: 'げんこう', lcup: 'ラーメン' };
const KIND_OF = {}; for (const kinds of Object.values(KIND_ORDER)) for (const [k, ids] of Object.entries(kinds)) for (const t of ids.split(' ')) KIND_OF[t] = k;
const SUB_IDS = {}; for (const [n, ks] of Object.entries(SUBS)) { const on = ks.split(' '); for (const k of on) if (!KIND_ORDER.small[k]) console.warn('find.js: 種類の名前が違います', k); SUB_IDS[n] = new Set(Object.keys(CATALOG).filter(t => CATALOG[t].group === 'small' && on.includes(KIND_OF[t]))); }
for (const t in CATALOG) if (CATALOG[t].group === 'small' && !Object.values(SUB_IDS).some(s => s.has(t))) console.warn('find.js: 小物の分け方に入っていません', t);
// ひらがな、カタカナ、全角、のばす棒の違いを気にせず比べる
const plain = s => String(s).normalize('NFKC').toLowerCase().replace(/<br>/g, '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/[ー・、\s()]/g, '');
const words = s => (s || '').split(' ').filter(Boolean).map(plain);
const told = s => LANG.now === 'ja' ? [s] : [s, LANG.say(s)]; // 英語や韓国語で遊んでいる人は、その言葉でも探せる
const FIND = Object.entries(CATALOG).filter(([, d]) => GROUPS.some(g => g[0] === d.group)).map(([t, d]) => ({ t, d, name: [d.name, d.label].filter(Boolean).flatMap(told).map(plain), own: words(ITEM_WORDS[t]), kind: [plain(KIND_OF[t] || ''), ...words(KIND_WORDS[KIND_OF[t]])], forms: Object.entries(d.pats || d.forms || {}).flatMap(([p, f]) => told(f.name || (Array.isArray(f) ? f[0] : f)).map(n => [p, plain(n)])) }));
// 点が小さいほど上に出る。種類の名前(「羊」のぬいぐるみなど)で見つかったら、その形の画像で出す
function findItems(text) {
  const q = plain(text); if (!q) return [];
  return FIND.map(e => {
    const f = e.forms.find(([, n]) => n === q) || q.length > 1 && e.forms.find(([, n]) => n.includes(q)), at = l => l.some(w => w.startsWith(q)), inside = l => q.length > 1 && l.some(w => w.includes(q)), one = q.length === 1 && !/[ぁ-ん]/.test(q) && e.name.some(w => w.includes(q));
    const s = e.name.includes(q) || e.own.includes(q) ? 0 : e.kind.includes(q) ? 1 : f && f[1] === q ? 1 : at(e.name) || at(e.own) ? 2 : inside(e.name) ? 3 : f ? 4 : at(e.kind) ? 5 : one ? 6 : 0.5;
    return s === 0.5 ? null : [e.t, e.d, s, s && f && !at(e.name) && !e.own.includes(q) ? f[0] : undefined];
  }).filter(Boolean).sort((a, b) => a[2] - b[2] || GROUPS.findIndex(g => g[0] === a[1].group) - GROUPS.findIndex(g => g[0] === b[1].group) || byKind(a, b));
}
