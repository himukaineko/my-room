// 一覧に並べる順番。種類ごとにまとめる。新しい家具は、同じ種類の列に必ず書き足す(書き忘れると最後に並び、コンソールに出る)
// 同じ種類の中では、リアルなら作りこんだ物が先、かわいいならベーシックが先になる
CATALOG.rjuke.group = 'tech';
const KIND_ORDER = {
  rest: { ベッド: 'bed dbed mbed cbed jfuton', ソファ: 'sofa msofa csofa rsofa', ひとりがけ: 'armchair mboucle mlounge crocker rball', 床に座る物: 'bean jzaisu floorcushion jzabu' },
  desk: { つくえ: 'desk mdesk jdesk', 食卓: 'round mdining ctable rtable', 低いテーブル: 'low mcoffee mside jchabu', こたつ: 'kotatsu dkotatsu', バーカウンター: 'bcounter', いす: 'chair mchair mshell cchair', '背のないいす': 'stool rstool bstool cbench jdai' },
  store: { 棚: 'shelf lowshelf mrack rrecord dopen', たんす: 'chest wardrobe msideboard cchest ccupboard jtansu jlow jkaidan', 洋服ラック: 'hrack', キッチン: 'kitchen ckitchen kunit', 冷蔵庫: 'fridge rfridge mfridge' },
  light: { 天井の明かり: 'gdown lpceil lpdome lpglobe lpbar lpmilk lpbasket lpchand lppaper lpwashi lpstain lplayer lpcloud lpstar', 床に置く明かり: 'floorlamp mglobe mpaper andon jandon', 上に置く明かり: 'desklamp mcone clamp clantern rmush rstain moon', 壁の明かり: 'garland mbracket', 間接照明: 'gcove gbar', 火: 'cstove jhibachi' },
  tech: { テレビ: 'tv mtv mtvboard mwalltv mscreen rtv', パソコン: 'laptop dlaptop dtablet pmonitor', ラジオ: 'radio wradio', レコード: 'mplayer rjuke', スピーカー: 'aspk abook abar', 電話: 'lphone rphone', キッチンの家電: 'krange ktoast krice kcoffee kkettle' },
  small: { 猫: 'cat cattower catsteps catstep', 大きな植物: 'plant dmonstera mtree', 鉢植え: 'sprout dpeperomia', サボテン: 'cactus dcactus', 盆栽: 'jbonsai', 花: 'mvase cbasket cjug jikebana', つぼと香り: 'mpot mdiffuser', 本: 'stack dbooks mbook', 書道: 'jkami jfude jsuzuri', カップ: 'mug dmug mcup', お茶: 'cteapot jtea', おやつとパン: 'rsoda lcookie cbread', なべと調味料: 'kpan kspice', クッション: 'scush scush2 bcush', 布の小物: 'lblanket lcardi lslip ltote', ぬいぐるみ: 'bear dbear', 写真と絵: 'pstand ceasel', 楽器: 'guitar aguitar', ゴミ箱: 'tpedal tbasket', 衝立とびょうぶ: 'dscreen dglass dlouver jbyobu' },
  season: { クリスマス: 'xtree xgift', お正月: 'nkagami nkado jhitsuji', '春から夏': 'hhina kkoi ttana', 秋: 'tsukimi hghost hpump' },
  rug: { 四角いラグ: 'rug bigrug mrug cplaid rrug', まるいラグ: 'roundrug mshag crug', ござ: 'jgoza', 玄関マット: 'mat' },
  wall: { ドア: 'door mdoor mglassdoor cdoor jfusuma rdoor jnoren', 窓: 'window bigwindow mwindow mtall cwindow', 床までの窓: 'dsash dlace dfrench', 障子: 'jshoji jmaru dshoji dshoji4', 絵: 'picture poster pposter mart mline psquare pcanvas rposter jkake', 時計: 'clock mclock rclock', 鏡: 'mirror mmirror', 棚: 'wallshelf mledge cpeg', かざり: 'cwreath cplates jfuda jfuin' },
};
const KIND_RANK = {};
for (const [group, kinds] of Object.entries(KIND_ORDER)) Object.values(kinds).forEach((ids, k) => ids.split(' ').forEach((t, i) => { KIND_RANK[t] = [k, i]; if (CATALOG[t]?.group !== group) console.warn('order.js: 種類の場所が違います', t); }));
for (const t in CATALOG) if (!KIND_RANK[t]) { console.warn('order.js: 種類が書かれていません', t); KIND_RANK[t] = [99, 0]; }
const byKind = ([a, p], [b, q]) => KIND_RANK[a][0] - KIND_RANK[b][0] || (REAL ? !!q.taste - !!p.taste : !!p.taste - !!q.taste) || KIND_RANK[a][1] - KIND_RANK[b][1];
