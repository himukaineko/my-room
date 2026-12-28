// 一覧に並べる順番。種類ごとにまとめる。新しい家具は、同じ種類の列に必ず書き足す(書き忘れると最後に並び、コンソールに出る)
// 同じ種類の中では、リアルなら作りこんだ物が先、かわいいならベーシックが先になる
CATALOG.rjuke.group = 'tech';
const KIND_ORDER = {
  rest: { ベッド: 'bed dbed mbed cbed hbed jfuton oloft', ベッドの天蓋: 'hcanopy', ソファ: 'sofa msofa csofa rsofa hsofa', ひとりがけ: 'armchair mboucle mlounge crocker rball', 床に座る物: 'bean jzaisu floorcushion jzabu' },
  desk: { つくえ: 'desk mdesk jdesk', ドレッサー: 'hdress', 食卓: 'round hround mdining ctable rtable', 低いテーブル: 'low mcoffee mside hside jchabu', こたつ: 'kotatsu', バーカウンター: 'bcounter', いす: 'chair mchair mshell cchair hseat', '背のないいす': 'stool rstool bstool cbench jdai' },
  store: { 棚: 'shelf lowshelf mrack rrecord dopen', たんす: 'chest wardrobe msideboard cchest hchest ccupboard jtansu jlow jkaidan', 洋服ラック: 'hrack', キッチン: 'kitchen ckitchen kunit', 冷蔵庫: 'fridge rfridge' },
  light: { 天井の明かり: 'gdown lpceil lpdome lpglobe lpbar lpmilk lpbasket lpchand hchand lppaper lpwashi lpstain lplayer lpcloud lpstar', 床に置く明かり: 'floorlamp hstand mglobe mpaper andon jandon', 大きな照明: 'oarc otripod oobje', 上に置く明かり: 'desklamp htlamp mcone clamp clantern rmush rstain moon', 壁の明かり: 'garland mbracket', 間接照明: 'gcove gbar oup', 火: 'cstove jhibachi' },
  tech: { テレビ: 'tv mtvboard mwalltv mscreen rtv', パソコン: 'laptop dtablet pmonitor', ラジオ: 'radio', レコード: 'mplayer rjuke', スピーカー: 'aspk abook abar', 電話: 'lphone rphone', キッチンの家電: 'kwater khob krange ktoast krice kcoffee kkettle' },
  small: { 猫: 'cat cattower catsteps catstep', 大きな植物: 'plant mtree', 鉢植え: 'sprout', サボテン: 'cactus', 盆栽: 'jbonsai', 花: 'mvase hrose cbasket cjug jikebana', つぼと香り: 'mpot mdiffuser', 本: 'stack mbook lyomi', 原稿用紙: 'lgenko', 書道: 'jkami jfude jsuzuri', カップ: 'mug mcup', お茶: 'cteapot htea jtea', メイク道具: 'hmake', くだもの: 'lmikan', ごはん: 'lasa lcup', コーヒーの道具: 'kdrip', お酒: 'lbeer', おやつとパン: 'lpan rsoda lcookie cbread', なべと調味料: 'kpan kspice', クッション: 'scush scush2 bcush', ブランケット: 'lblanket hlace', 服とバッグ: 'lcardi hgown hlong ltote', ぬいぐるみ: 'bear dbear', 写真と絵: 'pstand ceasel', 楽器: 'guitar', 靴とスリッパ: 'shoem shoef lslip', ティッシュ: 'ltissue', 洗濯物: 'kdry', 段ボール: 'kdan', ゴミ箱: 'tpedal tbasket', 衝立とびょうぶ: 'jtsui dscreen dglass dlouver jbyobu' },
  season: { クリスマス: 'xtree xgift', お正月: 'nkagami nkado jhitsuji', '春から夏': 'hhina kkoi ttana', 秋: 'tsukimi hghost hpump' },
  rug: { 四角いラグ: 'rug bigrug mrug cplaid rrug', まるいラグ: 'roundrug mshag crug', ござ: 'jgoza', 玄関マット: 'mat' },
  wall: { ドア: 'door mdoor mglassdoor cdoor hdoor jfusuma rdoor jnoren', 窓: 'window bigwindow mwindow mtall cwindow hwin', 床までの窓: 'dsash dlace dfrench', 障子: 'jshoji jmaru dshoji dshoji4', 絵: 'picture poster pposter mart mline psquare pcanvas hframe rposter jkake', 時計: 'clock mclock rclock', 鏡: 'mirror mmirror hmirror', 棚: 'wallshelf mledge cpeg', キッチンツール: 'ktool', タオル掛け: 'ktaoru', かざり: 'cwreath cplates jfuda jfuin' },
};
const KIND_RANK = {};
for (const [group, kinds] of Object.entries(KIND_ORDER)) Object.values(kinds).forEach((ids, k) => ids.split(' ').forEach((t, i) => { KIND_RANK[t] = [k, i]; if (CATALOG[t]?.group !== group) console.warn('order.js: 種類の場所が違います', t); }));
for (const t in CATALOG) if (!KIND_RANK[t]) { console.warn('order.js: 種類が書かれていません', t); KIND_RANK[t] = [99, 0]; }
const byKind = ([a, p], [b, q]) => KIND_RANK[a][0] - KIND_RANK[b][0] || (REAL ? !!(q.taste || q.real) - !!(p.taste || p.real) : !!p.taste - !!q.taste) || KIND_RANK[a][1] - KIND_RANK[b][1];
