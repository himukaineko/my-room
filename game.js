// 部屋づくりゲーム本体。家具の定義は furniture.js
{
const $ = id => document.getElementById(id);
const WALL_H = 2.5, KEY = 'my-room-v1', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const snap = (v, s) => Math.round(v / s) * s;
const Ita = makeIta({ get S() { return S; }, get drag() { return drag; }, get TUCK() { return TUCK; }, byId: id => byId(id), defOf: it => defOf(it), hits: (...a) => hits(...a), area: it => area(it), fits: it => fits(it), kids: it => kids(it), carry: (...a) => carry(...a), keepIn: it => keepIn(it), frameOf: it => frameOf(it), tipOf: it => tipOf(it), baseOf: it => baseOf(it), wallLen: n => wallLen(n), wallShown: n => wallShown(n), faces: it => Kabe.faces(it), clamp, snap, placeView: it => placeView(it), get views() { return views; }, get selected() { return selected; }, buildView: it => buildView(it), showCard: () => showCard(), toast: t => toast(t) }); // カウンター板(ita.js)
const Tsuru = makeTsuru({ get S() { return S; }, get views() { return views; }, get selected() { return selected; }, get drag() { return drag; }, get camera() { return camera; }, get ray() { return ray; }, byId: id => byId(id), defOf: it => defOf(it), area: it => area(it), baseOf: it => baseOf(it), frameOf: it => frameOf(it), fits: it => fits(it), keepIn: it => keepIn(it), wallLen: n => wallLen(n), clamp, snap }); // 垂れる観葉植物と、絡めるつる(tsuru.js)
const Stick = makeStick({ Ita, Tsuru, fits: it => fits(it), kids: it => kids(it), carry: (...a) => carry(...a), get Kake() { return Kake; }, get S() { return S; }, get selected() { return selected; }, get drag() { return drag; }, get views() { return views; }, get camera() { return camera; }, get ray() { return ray; }, byId: id => byId(id), defOf: it => defOf(it), hits: (...a) => hits(...a), area: it => area(it), clamp, snap, placeView, findSpot, toast, get TUCK() { return TUCK; } }); // 家具の横に付ける物(stick.js)
const Eave = makeEave({ get S() { return S; }, defOf: it => defOf(it), area: it => area(it), hits: (...a) => hits(...a), fits: it => fits(it), keepIn: it => keepIn(it), lowOf: it => lowOf(it), wallShown: n => wallShown(n), partOf: (...a) => partOf(...a) }); // 吊戸棚(tsuri.js)
const Kake = makeKake({ get S() { return S; }, get selected() { return selected; }, get views() { return views; }, get camera() { return camera; }, get ray() { return ray; }, byId: id => byId(id), defOf: it => defOf(it), frameOf: it => frameOf(it), wallShown: n => wallShown(n) }); // コートかけと、かけた服(kake.js)
const Taka = makeTaka({ get S() { return S; }, get views() { return views; }, get selected() { return selected; }, byId: id => byId(id), defOf: it => defOf(it), isFace: n => Kabe.isFace(n), faces: it => Kabe.faces(it), fits: it => fits(it), keepIn: it => keepIn(it), wallLen: n => wallLen(n), wallShown: n => wallShown(n), placeView: it => placeView(it), buildView: it => buildView(it), showCard: () => showCard(), toast: t => toast(t), clamp, snap }); // 天井までの窓(taka.js)
const Kabe = makeKabe({ get Taka() { return Taka; },  get S() { return S; }, get selected() { return selected; }, get views() { return views; }, get camera() { return camera; }, get ray() { return ray; }, get house() { return house; }, get texCache() { return texCache; }, get cove() { return cove[0]; }, get env() { return timeNow().env; }, lowH: () => lowH(), get Yuka() { return Yuka; }, byId: id => byId(id), defOf: it => defOf(it), hits: (...a) => hits(...a), area: it => area(it), fits: it => fits(it), kids: it => kids(it), carry: (...a) => carry(...a), keepIn: it => keepIn(it), wallShown: n => wallShown(n), clamp, snap, placeView }); // 仕切り壁(kabe.js)

const Yuka = makeYuka({ get S() { return S; }, walls: () => Kabe.rects(), buildRoom: () => buildRoom(), redraw: () => redraw(), get house() { return house; }, get scene() { return scene; }, get texCache() { return texCache; }, get env() { return timeNow().env; } }); // 仕切られた所ごとの床(yuka.js)

// ---------- 部屋のデータ ----------
// items: { id, t:種類, c:色, 床の物は x z r(90度単位) p(乗っている家具のid), 壁の物は wall u y, 天井の物は x z r と len(コードの長さ), 明かりは lit と lc(光の色) }
const SAMPLE = {
  w: 5, d: 4, paper: 'plain', wallc: '#bcd8d2', floor: 'wood', time: 'evening', next: 40,
  items: [
    { id: 1, t: 'bed', x: -2, z: -1, r: 0, c: '#e8694a' }, { id: 2, t: 'desk', x: 0.4, z: -1.7, r: 0, c: '#e6c79c' },
    { id: 3, t: 'chair', x: 0.4, z: -1.125, r: 2, c: '#c98f5a' }, { id: 4, t: 'shelf', x: 1.6, z: -1.85, r: 0, c: '#c98f5a' },
    { id: 5, t: 'rug', x: 0.625, z: 0.75, r: 0, c: '#f2b33d' }, { id: 6, t: 'low', x: 0.625, z: 0.625, r: 0, c: '#c98f5a' },
    { id: 7, t: 'bean', x: -0.625, z: 0.75, r: 1, c: '#4c8fb8' }, { id: 8, t: 'floorlamp', x: -1.125, z: -1.75, r: 0, c: '#f2b33d', lit: true },
    { id: 9, t: 'plant', x: 2.25, z: -1.75, r: 0, c: '#f7f3ec' }, { id: 10, t: 'lowshelf', x: -2.3, z: 0.75, r: 1, c: '#f3eee4' },
    { id: 11, t: 'desklamp', x: 0.875, z: -1.75, r: 0, p: 2, c: '#e8694a', lit: true }, { id: 12, t: 'laptop', x: 0.375, z: -1.6875, r: 0, p: 2, c: '#c9ced6' },
    { id: 13, t: 'mug', x: 0.875, z: 0.625, r: 0, p: 6, c: '#4c8fb8' }, { id: 14, t: 'stack', x: 0.4375, z: 0.625, r: 0, p: 6, c: '#7b6bb5' },
    { id: 15, t: 'bear', x: -1.6875, z: -0.25, r: 0, p: 1, c: '#b98555' }, { id: 16, t: 'radio', x: -2.3125, z: 0.9375, r: 1, p: 10, c: '#e8694a' },
    { id: 17, t: 'sprout', x: -2.3125, z: 0.4375, r: 1, p: 10, c: '#f7f3ec' }, { id: 18, t: 'window', wall: 'n', u: 0.375, y: 1.5, c: '#f4efe6' },
    { id: 19, t: 'picture', wall: 'w', u: 0.75, y: 1.5, c: '#e6c79c' }, { id: 20, t: 'garland', wall: 'w', u: -1, y: 1.75, c: '#ffd98a', lit: true },
    { id: 21, t: 'clock', wall: 'n', u: 1.625, y: 2.125, c: '#e6c79c' },
  ],
};
const TIMES = {
  morning: { name: '朝', bg: '#f6c3ac', fg: '#3b1f33', sun: '#ffe1b8', sunI: 2, pos: [6, 5, 5], sky: '#fff0e4', gnd: '#e8c4b4', hemi: 2.05, lamp: 0.25, grad: ['#8fc6e8', '#ffe3c0'] },
  noon: { name: '昼', bg: '#86cbe6', fg: '#16303f', sun: '#fffaf0', sunI: 2.2, pos: [3, 8, 4.5], sky: '#ffffff', gnd: '#e6dccd', hemi: 2.25, lamp: 0.15, grad: ['#5db4ea', '#d4f0fb'] },
  evening: { name: '夕方', bg: '#ee7f5b', fg: '#34132b', sun: '#ffc795', sunI: 1.9, pos: [7, 5, 3.5], sky: '#ffeade', gnd: '#d09aa6', hemi: 1.75, lamp: 0.6, grad: ['#7a5aa6', '#ff9d5c'] },
  night: { name: '夜', bg: '#27244f', fg: '#fbf3e4', sun: '#8fa4ff', sunI: 0.5, pos: [4, 7, 5], sky: '#7d86d6', gnd: '#3a3060', hemi: 0.75, lamp: 1, grad: ['#121538', '#3d4488'] },
};
// リアルモードの見本と光。太陽は画面右奥の壁の向こうから差しこむ
const SAMPLE_REAL = {
  w: 5.5, d: 4, paper: 'plaster', wallc: '#e9e1d3', floor: 'herring', floorc: '#a88058', time: 'noon', view: 'leaf', next: 40,
  items: [
    { id: 1, t: 'mbed', x: 1.875, z: -0.9375, r: 0, c: '#e9e2d4', c2: '#c99a68' }, { id: 2, t: 'mside', x: 0.8125, z: -1.75, r: 0 }, { id: 3, t: 'rmush', p: 2, x: 0.8125, z: -1.75, r: 0, c: '#c9714f', lit: true },
    { id: 4, t: 'mrack', x: -2.5625, z: -1.5, r: 1, c: '#c99a68' }, { id: 5, t: 'mrack', x: -2.5625, z: -0.5625, r: 1, c: '#c99a68' },
    { id: 6, t: 'mshag', x: -0.625, z: -0.8125, r: 0 }, { id: 7, t: 'mlounge', x: -1.4375, z: -1, r: 1, c: '#b98a5c' }, { id: 8, t: 'mboucle', x: 0.1875, z: -0.875, r: 3, c: '#97a08d' }, { id: 9, t: 'mtree', x: -0.625, z: -1.625, r: 0, c: '#b7694a' },
    { id: 10, t: 'mdining', x: -1.125, z: 1.0625, r: 0, c: '#c99a68' }, { id: 11, t: 'mshell', x: -1.5, z: 0.4375, r: 0 }, { id: 12, t: 'mshell', x: -0.75, z: 0.4375, r: 0 }, { id: 13, t: 'mshell', x: -1.125, z: 1.6875, r: 2, c: '#c9714f' },
    { id: 14, t: 'mpot', p: 10, x: -1.125, z: 1, r: 0 }, { id: 15, t: 'mcup', p: 10, x: -0.6875, z: 1.125, r: 0 }, { id: 16, t: 'mbook', p: 10, x: -1.5625, z: 1.125, r: 0 }, { id: 17, t: 'mpaper', x: -2.4375, z: 0.3125, r: 0, lit: true },
    { id: 18, t: 'mtall', wall: 'n', u: -1.375, y: 1.25, c: '#eceae4' }, { id: 19, t: 'mtall', wall: 'n', u: 0.125, y: 1.25, c: '#eceae4' }, { id: 20, t: 'pcanvas', wall: 'n', u: 1.875, y: 1.625 },
    { id: 21, t: 'mline', wall: 'w', u: 0.75, y: 1.5 }, { id: 22, t: 'mline', wall: 'w', u: 1.375, y: 1.5 }, { id: 23, t: 'mglassdoor', wall: 'e', u: 1 }, { id: 24, t: 'lpglobe', x: -1.125, z: 1.0625, r: 0, lit: true },
  ],
};
const SAMPLES = { modern: SAMPLE_REAL,
  country: { w: 4.5, d: 4.5, paper: 'siding', wallc: '#e9e4d8', floor: 'plank', floorc: '#b98a5e', ceil: 'board', time: 'morning', view: 'mountain', items: [
    { id: 1, t: 'cbed', x: -1.1875, z: 1.1875, r: 1, c: '#71875c' }, { id: 2, t: 'ckitchen', x: 1.25, z: -1.9375, r: 0, c3: '#6b8a5a' }, { id: 3, t: 'ccupboard', x: -0.25, z: -2, r: 0, c: '#a9b592', fc: 'green' }, { id: 4, t: 'cstove', x: -1.75, z: -1.9375, r: 0, c2: '#4f6b48', lit: true },
    { id: 5, t: 'crug', x: 1, z: 0.25, r: 0, c: '#7f8f68' }, { id: 6, t: 'ctable', x: 1, z: 0.125, r: 0 }, { id: 7, t: 'cchair', x: 0.625, z: 0.8125, r: 2 }, { id: 8, t: 'cchair', x: 1.375, z: 0.8125, r: 2 }, { id: 9, t: 'cchair', x: 1, z: -0.5625, r: 0 },
    { id: 10, t: 'crocker', x: -1.5, z: -0.75, r: 1, c2: '#6b8a5a' }, { id: 11, t: 'cbench', x: 1.5, z: 1.9375, r: 0, c: '#a9b592' }, { id: 12, t: 'cbasket', x: 0.375, z: 1.875, r: 0, c2: '#efe4cf' },
    { id: 13, t: 'cteapot', p: 6, x: 1.0625, z: 0.0625, r: 0, c: '#a9b592' }, { id: 14, t: 'cjug', p: 6, x: 0.625, z: 0.0625, r: 0 }, { id: 15, t: 'cbread', p: 2, x: 1.8125, z: -1.875, r: 0 }, { id: 16, t: 'clantern', p: 11, x: 1.1875, z: 1.9375, r: 0, lit: true }, { id: 17, t: 'mcup', p: 6, x: 1.375, z: 0.25, r: 0 },
    { id: 18, t: 'cwindow', wall: 'n', u: 1.25, y: 1.625, c2: '#6b8a5a' }, { id: 19, t: 'cplates', wall: 'w', u: -0.25, y: 1.75, c: '#6b8a5a' }, { id: 20, t: 'cwreath', wall: 'w', u: 1.875, y: 1.625 }, { id: 21, t: 'cpeg', wall: 'w', u: 0.875, y: 1.625, fc: 'green' }, { id: 22, t: 'cdoor', wall: 'e', u: -1 }, { id: 23, t: 'lpbasket', x: 1, z: 0.125, r: 0, lit: true } ] },
  japan: { w: 4.5, d: 4, paper: 'plaster', wallc: '#c9b79a', floor: 'tatami', floorc: '#c3bd86', ceil: 'wa', time: 'noon', view: 'sakura', items: [
    { id: 1, t: 'jfuton', x: -1.1875, z: 1.25, r: 1 }, { id: 2, t: 'jtansu', x: -1.625, z: -1.75, r: 0 }, { id: 4, t: 'jchabu', x: 0.875, z: 0.25, r: 0 }, { id: 5, t: 'jzaisu', x: 0.875, z: -0.625, r: 0 }, { id: 6, t: 'jzabu', x: 1.75, z: 0.25, r: 3 }, { id: 7, t: 'jzabu', x: 0.875, z: 1.0625, r: 2, c: '#7d2a32' },
    { id: 8, t: 'jandon', x: -0.375, z: -1.75, r: 0, lit: true }, { id: 9, t: 'jhibachi', x: -0.375, z: -0.25, r: 0, lit: true }, { id: 10, t: 'jdesk', x: 1.625, z: -1.75, r: 0 }, { id: 11, t: 'jbonsai', p: 2, x: -1.75, z: -1.75, r: 0 }, { id: 12, t: 'jtea', p: 4, x: 0.875, z: 0.1875, r: 0 }, { id: 13, t: 'jikebana', p: 10, x: 1.8125, z: -1.75, r: 0 }, { id: 14, t: 'mbook', p: 10, x: 1.4375, z: -1.75, r: 0 },
    { id: 15, t: 'jshoji', wall: 'n', u: 0.75, y: 1.375 }, { id: 16, t: 'jkake', wall: 'w', u: -0.5, y: 1.5 }, { id: 17, t: 'jnoren', wall: 'w', u: 1, y: 1.75 }, { id: 18, t: 'jfusuma', wall: 's', u: 1 }, { id: 19, t: 'lpwashi', x: 0.875, z: 0.25, r: 0, lit: true } ] },
  retro: { w: 4.5, d: 4, paper: 'plaster', wallc: '#c79a5e', floor: 'herring', floorc: '#8a5d3e', time: 'evening', view: 'city', items: [
    { id: 1, t: 'rjuke', x: -1.8125, z: -1.625, r: 0, lit: true }, { id: 2, t: 'rrecord', x: -0.625, z: -1.75, r: 0 }, { id: 3, t: 'rfridge', x: 1.875, z: -1.625, r: 0 }, { id: 4, t: 'rsofa', x: -1.8125, z: 0.375, r: 1 }, { id: 5, t: 'rtable', x: -0.9375, z: 0.375, r: 1 }, { id: 6, t: 'rstool', x: -0.3125, z: 0.375, r: 0 },
    { id: 7, t: 'rrug', x: 1.125, z: 0.625, r: 0 }, { id: 8, t: 'rball', x: 1.125, z: 0.125, r: 0 }, { id: 9, t: 'mside', x: 1.9375, z: 0.375, r: 0 }, { id: 10, t: 'rtv', p: 2, x: -0.8125, z: -1.75, r: 0 }, { id: 11, t: 'rmush', p: 2, x: -0.3125, z: -1.75, r: 0, lit: true }, { id: 12, t: 'rsoda', p: 5, x: -0.875, z: 0.25, r: 0 }, { id: 13, t: 'rsoda', p: 5, x: -1, z: 0.5, r: 0, c: '#c9384a' }, { id: 14, t: 'rphone', p: 9, x: 1.9375, z: 0.375, r: 0 },
    { id: 15, t: 'mwindow', wall: 'n', u: 0.75, y: 1.5, c: '#5b3a28', m: 'wood' }, { id: 16, t: 'rclock', wall: 'n', u: -0.625, y: 1.875 }, { id: 17, t: 'rposter', wall: 'w', u: 0, y: 1.625 }, { id: 18, t: 'mart', wall: 'w', u: 1.0625, y: 1.625, c: '#7a4a30', m: 'wood' }, { id: 19, t: 'rdoor', wall: 's', u: -0.875 }, { id: 20, t: 'lplayer', x: -0.9375, z: 0.375, r: 0, lit: true } ] },
};
const REAL_TIMES = {
  morning: { bg: '#efe6dc', fg: '#2b2520', sun: '#ffdfb8', sunI: 6, pos: [1.6, 2.1, -2.6], sky: '#eef1ff', skyI: 3, env: 0.42, lamp: 0.35 },
  noon: { bg: '#fbf7f3', fg: '#262422', sun: '#fff3e2', sunI: 6.6, pos: [2.1, 3.5, -2.9], sky: '#f7f8ff', skyI: 3.7, env: 0.55, lamp: 0.3 },
  evening: { bg: '#e6c3a9', fg: '#2e1f1a', sun: '#ff9d54', sunI: 7, pos: [1.8, 1.55, -2.6], sky: '#dfc6d4', skyI: 1.8, env: 0.28, lamp: 0.7 },
  night: { bg: '#20232c', fg: '#f1ede6', sun: '#9db4ff', sunI: 0.7, pos: [2.1, 3, -2.9], sky: '#6f83c4', skyI: 0.6, env: 0.08, lamp: 1.35 },
};
const timeNow = () => (REAL ? REAL_TIMES : TIMES)[S.time];
// 天板の下に半分まで入れてよい組み合わせ
const TABLES = ['desk', 'round', 'mdesk', 'mdining', 'ctable', 'rtable', 'bcounter', 'hround', 'gdesk'], LOW = ['low', 'kotatsu', 'mcoffee', 'jchabu', 'jdesk', 'jzataku'];
const TUCK = { gchair: TABLES, chair: TABLES, stool: TABLES, mchair: TABLES, mshell: TABLES, cchair: TABLES, rstool: TABLES, bstool: ['bcounter'], hseat: [...TABLES, 'hdress'], floorcushion: [...TABLES, ...LOW], jzabu: LOW, jzaisu: LOW, pbench: ['gpiano'] };

const HUG = ['bten', 'bwagon', 'dsofa', 'gpbed', 'gdesk', 'gchair.tatamu', 'bed', 'dbed', 'sofa', 'desk', 'floorlamp', 'plant', 'guitar', 'mbed', 'msofa', 'mdesk', 'mglobe', 'mtree', 'cbed', 'csofa', 'cstove', 'cbench', 'jfuton', 'jdesk', 'jbyobu', 'jandon', 'rsofa', 'rjuke', 'mtvboard', 'ceasel', 'tv.real', 'xtree', 'nkado', 'ttana', 'cattower', 'aspk', 'tpedal', 'tbasket', 'gbar', 'hbed', 'hdress', 'hsofa', 'hstand', 'hside', 'gpiano', 'oarc', 'otripod', 'oobje', 'ohana', 'danro', 'oup', 'oloft', 'oshita'];

// 写真の番号。l: で始まる物は、このブラウザの中だけにある写真
const isPhotoId = v => typeof v === 'string' && /^(l:)?[\w-]{1,80}$/.test(v), ALBUM = 60;

VW = { get S() { return S; }, defOf: it => defOf(it), seeOut: it => outOf(it), isPhotoId, buildRoom: () => buildRoom(), setTime: () => setTime(), redraw: () => redraw(), toast: t => toast(t), commit: () => commit() }; // vista.js に渡す
const firstView = real => real ? 'leaf' : 'sky';
// 保存データは壊れていても落ちないように、知っている形だけ受け取る
const ITEM_MAX = isOut('変更', '置いた物の数') ? 300 : 0; // 1部屋に置ける数。公開版で出すまでは 0(数を出さず、止めない)
function clean(raw, lk) {
  if (!raw || !Array.isArray(raw.items)) return null;
  const num = (v, a, b, def) => Number.isFinite(v) ? clamp(v, a, b) : def, hex = (c, def) => /^#[0-9a-f]{6}$/i.test(c) ? c : def;
  const pick = (v, list, def) => list.some(e => e[0] === v) ? v : def;
  const kind = m => Object.hasOwn(KINDS, m) || !!imgOf(m), base = (v, list) => imgOf(v) ? v : pick(tileNow(v), list, list[0][0]), two = (o, k, kind, v) => { if (isTile(kind) && hex(v)) o[k] = v; }; // two: 2色のタイルの2色目
  const real = lk === 'real', WL = real ? REAL_WALLS : WALLPAPERS, FL = real ? REAL_FLOORS : FLOORS;
  const out = { w: num(raw.w, 3, 7, 5), d: num(raw.d, 3, 7, 4), paper: base(raw.paper, WL), wallc: hex(raw.wallc, real ? WL[0][2] : WALL_COLORS[0]), floor: base(raw.floor, FL), time: Object.hasOwn(TIMES, raw.time) ? raw.time : 'noon', view: imgOf(raw.view) ? raw.view : pick(raw.view, viewsFor(real), firstView(real)), next: 1, items: [] };
  const vset = readVista(raw.vset, real); if (vset) out.vset = vset; // 窓の外の見え方。書いていない景色は、ふつう
  if (ceilsFor(real).slice(1).some(e => e[0] === raw.ceil)) out.ceil = raw.ceil; if (hex(raw.ceilc)) out.ceilc = raw.ceilc; // 天井。書いていなければ白
  if (lowKinds(real).slice(1).some(e => e[0] === raw.low)) { out.low = raw.low; out.lowc = hex(raw.lowc, lowFirst(raw.low, real)); out.lowh = num(raw.lowh, DADO_MIN, DADO_MAX, DADO_H); two(out, 'lowc2', out.low, raw.lowc2); } two(out, 'wallc2', out.paper, raw.wallc2); two(out, 'floorc2', out.floor, raw.floorc2); // 下の壁。書いていなければ、なし
  const glow = num(raw.glow, 0.1, 2, 1); if (glow !== 1) out.glow = glow; // 明かりの強さ。1 がふつう
  for (const [k, list] of [['soil', SOILS], ['soilf', SOIL_FLOORS]]) if (outOnly(k === 'soil' ? '壁のよごれ' : '床のよごれ', list).some(e => e[0] === raw[k])) out[k] = raw[k]; if (Number.isFinite(raw.soilp)) out.soilp = clamp(raw.soilp, 0.1, 1); // よごれ(grime.js)。書いていなければ、なし
  const off = Object.keys(TIMES).filter(t => Array.isArray(raw.off) && raw.off.includes(t)); if (off.length) out.off = off; // 明かりをまとめて消している時間帯
  if (!real && isTile(out.floor)) out.floorc = hex(raw.floorc, TILE_TOY[out.floor]);
  if (real) out.floorc = hex(raw.floorc, (FL.find(e => e[0] === out.floor) || FL[0])[2]);
  const nuri = isOut('変更', '部屋ごとの壁') ? Yuka.readWalls(raw.nuri, f => !!imgOf(f) || WL.some(e => e[0] === f), f => lowKinds(real).slice(1).some(e => e[0] === f), hex, f => real ? (WL.find(e => e[0] === f) || WL[0])[2] : WALL_COLORS[0]) : []; if (nuri.length) out.nuri = nuri;
  const yuka = isOut('変更', '部屋ごとの床') ? Yuka.read(raw.yuka, f => !!imgOf(f) || FL.some(e => e[0] === f), hex, real && (f => (FL.find(e => e[0] === f) || FL[0])[2])) : []; if (yuka.length) out.yuka = yuka; // 仕切られた所ごとの床。書いていなければ、部屋じゅう同じ
  for (let i of raw.items.slice(0, ITEM_MAX ? 2000 : 300)) { // 前に 300 より多く置いた部屋も、消さずに読む
    const moved = { ldrape: 'hlace', lheap: 'hlace', lace: 'hlong', ltorso: 'hlong' }[i?.pose]; if (moved && ['lblanket', 'hgown'].includes(i.t)) i = { ...i, t: moved }; i = unmerge(i); // 前は、ブランケットとドレスの種類の1つだった
    if (i?.t === 'jfuton' && i.pose === 'wata') i = { ...i, pose: 'senbei' }; // 破れたふとんは、せんべい布団に変えた
    if (i?.t === 'lmuki') i = { ...i, t: 'lmikan', pose: 'muki' }; if (i?.t === 'shoef' && i.pose === 'canvas') i = { ...i, t: 'shoem', pose: 'sneaker' }; if (i?.t === 'lfruit' && (!i.pose || i.pose === 'mori' || i.pose === 'dan')) i = { ...i, pose: 'cut' }; // むいたみかんは、前は別の家具だった。レディースのスニーカーは、メンズのほうにまとめた。フルーツの盛り合わせとスタンドは、カットフルーツに変えた
    if (!i || !Object.hasOwn(CATALOG, i.t) || !Number.isInteger(i.id)) continue;
    const base = CATALOG[i.t], def = hoodDef(i) || base.mixed && base.forms && FORMS[i.t][Object.hasOwn(base.forms, i.pose) ? i.pose : 'kawaii'] || base, it = { id: i.id, t: i.t, c: hex(i.c, firstColor(def, real)) }, two = def.two || FORMS[i.t]?.[i.pose]?.two; // 取っ手などは、種類によってあったりなかったりする
    if (kind(i.m)) it.m = i.m; if (two && hex(i.c2)) it.c2 = i.c2; if (two && kind(i.m2)) it.m2 = i.m2;
    if (def.three && hex(i.c3)) it.c3 = i.c3; if (def.three && kind(i.m3)) it.m3 = i.m3;
    if (def.fill && (Object.hasOwn(def.mixes || MIXES, i.fc) || hex(i.fc))) it.fc = i.fc;
    if (def.photo && isPhotoId(i.ph)) { it.ph = i.ph; if (i.fit) it.fit = 1; if (Number.isFinite(i.pos)) it.pos = clamp(i.pos, 0, 1); }
    if (def.wall) Object.assign(it, { wall: 'nesw'.includes(i.wall) || /^\d+:[01]$/.test(i.wall) ? i.wall : 'n', u: num(i.u, -4, 4, 0), y: num(i.y, 0, WALL_H, def.y) }), def.stick && Stick.read(it, i), def.ita && Ita.read(it, i), def.pane && Taka.read(it, i);
    else Object.assign(it, { x: num(i.x, -4, 4, 0), z: num(i.z, -4, 4, 0), r: ((i.r | 0) % 4 + 4) % 4 });
    if (def.small && Number.isInteger(i.p)) { it.p = i.p; if (Number.isInteger(i.s) && i.s > 0) it.s = i.s; } if (def.small) Kake.read(it, i);
    if (def.ceil && !def.flush) it.len = num(i.len, shortest(def), longest(def), def.len); if (def.kabe) it.len = snap(num(i.len, 0.5, 7, 2), 0.25);
    if (def.vlen) Tsuru.read(it, i); // つるの長さ
    if (def.grow) it.size = Math.round(num(i.size, def.grow[0], def.grow[1], 1) * 4) / 4;
    if (def.slide && num(i.open, 0, 1, 0)) it.open = clamp(i.open, 0, 1); else if (def.ajar && i.open === 0) it.open = 0; if (FORMS[i.t]?.[i.pose]?.slide2 && num(i.open2, 0, 1, 0)) it.open2 = clamp(i.open2, 0, 1); // ajar: 開けぐあいを書いていなければ、開いている
    Suri.read(it, i, def);
    if (def.light || def.glows) it.lit = i.lit !== false; if (def.light && !def.screen && !def.still && hex(i.lc)) it.lc = i.lc; if (PICKLIT && def.light && (i.dim === 1 || i.dim === 2)) it.dim = i.dim; // dim: 1 光って見えるだけを選んだ / 2 数をこえたので光って見えるだけ
    if (def.cat) { it.pose = Object.hasOwn(POSES, i.pose) ? i.pose : 'sit'; it.coat = Object.hasOwn(COATS, i.coat) ? i.coat : 'kiji'; if (hex(i.collar)) it.collar = i.collar; }
    if (def.forms) it.pose = Object.hasOwn(def.forms, i.pose) ? i.pose : firstForm(def);
    if (def.eave && hoodDef(i)) it.hood = def.w < 1 ? 'c' : i.hood; // 吊戸棚の下のフラット換気扇
    if (def.pats && Object.hasOwn(def.pats, i.pat)) it.pat = i.pat; // 書いていなければ、先頭の柄
    out.items.push(it); out.next = Math.max(out.next, i.id + 1);
  }
  for (const it of out.items) if (it.p) { const o = out.items.find(o => o.id === it.p), c = CATALOG[o?.t]; if (!c?.top && !c?.steps && !FORMS[o?.t]?.[o.pose]?.top || c.pad && CATALOG[it.t].pad) delete it.p; if (it.s && !(it.p && (FORMS[o.t]?.[o.pose]?.steps || c.steps)?.[it.s])) delete it.s; }
  Kake.check(out.items); Stick.check(out.items); Kabe.check(out.items); if (['temae', 'low'].includes(raw.kabe) && out.items.some(Kabe.isKabe)) out.kabe = raw.kabe; /* 仕切り壁の見せ方。書いていなければ、天井まで */ if (PICKLIT) { if (raw.beams === 1 || raw.beams === 2) out.beams = raw.beams; trimBeams(out); } return out;
}

// 天井から吊るす物。コードの長さと、かさの下端の高さ
const shortest = def => def.least ?? 0.1, longest = def => def.flush ? 0 : WALL_H - def.h - 0.4, lenOf = it => it.len ?? CATALOG[it.t].len, lowOf = it => WALL_H - lenOf(it) - defOf(it).h;
const firstForm = def => def.forms.heap ? 'heap' : Object.keys(def.forms)[0];
const firstColor = (def, real) => real ? def.rc || KINDS[def.m].pal[0] : def.pal[0];

// 部屋は「シンプル」(toy)「リアル」で1つずつ。S は今見えているほう
let S, selected = null, history = [], cursor = -1, hadSave = false, savedAt = 0, look = 'real', rooms = {}, album = [];
const steps = {}; // もう片方の部屋の「もどす」の記録
// 前の見本の部屋を、さわらずにそのまま使っているか。そのときだけ新しい見本に入れかえる
const FIRST_ROOM = 'mbed-1.1875-0.8125mdesk-1.91.25mchair-1.1251.125msideboard1.375-2.03mrug11.25msofa0.93750.625mglobe-0.250.5mtree-1.875-1.9375mcoffee0.93751.625mplayer0.875-2.03mdiffuser1.375-2mvase1.8125-2.03mcone-1.93751.75laptop-1.81251.125mbook0.8751.6875mcup1.1251.4375mwindow-0.3751.5mbracket0.8751.5mart11.5mclock-0.6252';
function untouched(r) {
  if (r.w !== 4.5 || r.d !== 4.5 || r.paper !== 'concrete' || r.wallc !== '#bcbbb7' || r.floor !== 'concrete' || r.floorc !== '#b2b2b0') return false;
  const door = r.items.filter(i => i.t === 'mdoor'), rest = r.items.filter(i => i.t !== 'mdoor');
  return door.every(i => i.id === 21 && i.wall === 'e' && i.u === -1) && rest.map(i => i.t + (i.wall ? '' + i.u + i.y : '' + i.x + i.z)).join('') === FIRST_ROOM
    && r.items.every(i => i.c === (i.t === 'mrug' ? '#222224' : firstColor(CATALOG[i.t], true)) && !i.m && !i.c2 && !i.m2 && !i.c3 && !i.m3 && !i.fc && !i.ph);
}
const samples = (lk, taste) => clean(lk === 'real' ? SAMPLES[taste] || SAMPLE_REAL : SAMPLE, lk);
const fresh = r => r && !untouched(r) ? r : samples('real');
function unpack(raw) {
  if (raw?.rooms) return { album: Array.isArray(raw.album) ? [...new Set(raw.album.filter(isPhotoId))].slice(0, ALBUM) : [], look: raw.look === 'toy' ? 'toy' : 'real', rooms: { toy: clean(raw.rooms.toy, 'toy') || samples('toy'), real: fresh(clean(raw.rooms.real, 'real')) } };
  const old = clean(raw, 'toy'); return old && { album: [], look: 'real', rooms: { toy: old, real: samples('real') } }; // 前の版の保存データ
}
const pack = () => ({ look, album, rooms: { ...rooms, [look]: S } });
function useRooms(p) { rooms = p.rooms; album = p.album; look = p.look; REAL = look === 'real'; S = rooms[look]; delete steps.toy; delete steps.real; document.documentElement.dataset.look = look; }
function load() {
  try { const j = JSON.parse(localStorage.getItem(KEY)), p = unpack(j?.rooms ? j : j?.room); if (p) { hadSave = true; savedAt = +j.at || 0; return p; } } catch {}
  return unpack({ look: 'real', rooms: {} });
}
function setLook(to) {
  if (to === look) return;
  rooms[look] = S; steps[look] = { history, cursor }; look = to; REAL = to === 'real'; S = rooms[to]; document.documentElement.dataset.look = to;
  ({ history, cursor } = steps[to] || { history: [JSON.stringify(S)], cursor: 0 });
  selected = null; $('toast').hidden = true; planKind = ['now', 'mine', 'file'].includes(planKind) ? planKind : to === 'toy' ? 'toy' : 'modern'; rebuild(); openTab(tab); buttons(); layout(); save();
}

// ---------- 3D の準備 ----------
const canvas = $('view'), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.5, 200);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.025; sun.shadow.bias = -0.0004; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 25 });
scene.add(hemi, sun);
const PICKLIT = isOut('変更', '照らす明かりの選び方'), BEAMS = 8, BEAMS_MAX = 12; // 照らす明かりの数。ふつうは8つまでで、選べば12個まで
const lamps = Array.from({ length: PICKLIT ? BEAMS_MAX : BEAMS }, () => { const l = new THREE.PointLight('#ffc67a', 0, 6, 2); scene.add(l); return l; });
// ランプの光が、壁や床に何度もはね返って届く分。明かりが多いほど部屋全体が明るくなる
const BOUNCE = ['#ffe0bd', '#c99c74'], bounce = new THREE.HemisphereLight(...BOUNCE, 0); scene.add(bounce);
// ダウンライトのように、真下へ向ける明かり。部屋に1つもないときは描く手間をかけない
// d: 光の向き(aim)。なければ真下
const spotAt = (x, y, z, l, d) => { l.position.set(x, y, z); d ? l.target.position.set(x + d.x, y + d.y, z + d.z) : l.target.position.set(x, 0, z); }, newCone = () => { const l = new THREE.SpotLight('#ffcf9a', 0, 7, 0.62, 0.85, 2); l.visible = false; scene.add(l, l.target); return l; };
const CONES = 6, cones = Array.from({ length: PICKLIT ? BEAMS_MAX : CONES }, newCone);
const house = new THREE.Group(), furniture = new THREE.Group(); scene.add(house, furniture);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2, color: '#2a0f2a' }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.2; ground.receiveShadow = true; scene.add(ground);
const mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthTest: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
// 選んだ印の形。窓のときは、外の景色が白くかすまないように、ふちだけにする
const markPlane = mark.geometry, markFrame = (() => { const s = new THREE.Shape([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[-0.46, -0.46], [-0.46, 0.46], [0.46, 0.46], [0.46, -0.46]].map(p => new THREE.Vector2(...p)))); return new THREE.ShapeGeometry(s); })(), markRing = new THREE.RingGeometry(0.46, 0.5, 72), markDisc = new THREE.CircleGeometry(0.5, 72);
mark.renderOrder = 5; mark.visible = false; scene.add(mark);


// ---------- リアルモードの光 ----------
// 動いている間は軽い絵を出し、止まったら光の向きを少しずつ変えた絵を何枚も重ねて、写真のようなやわらかい影にする
const LAYERS = 160;
const skyLight = new THREE.DirectionalLight(), lampLight = new THREE.PointLight('#ffcf9a', 0, 7, 2); scene.add(skyLight, lampLight);
skyLight.castShadow = lampLight.castShadow = true; skyLight.visible = lampLight.visible = false;
skyLight.shadow.mapSize.set(1024, 1024); skyLight.shadow.normalBias = 0.02; skyLight.shadow.bias = -0.0006; Object.assign(skyLight.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 25 });
lampLight.shadow.mapSize.set(512, 512); lampLight.shadow.normalBias = 0.015; lampLight.shadow.bias = -0.002; lampLight.shadow.camera.near = 0.03; lampLight.shadow.camera.far = 8;
const coneLight = newCone(); coneLight.castShadow = true; coneLight.shadow.mapSize.set(1024, 1024); coneLight.shadow.normalBias = 0.015; coneLight.shadow.bias = -0.0008; coneLight.shadow.camera.near = 0.05; coneLight.shadow.camera.far = 7;
const realGround = new THREE.Mesh(ground.geometry, new THREE.ShadowMaterial({ opacity: 0.42, color: '#2a2320' })); realGround.rotation.x = -Math.PI / 2; realGround.position.y = -0.15; realGround.receiveShadow = true; realGround.visible = false; scene.add(realGround);
const quickly = { value: 0 }; // 動かしている間は1。空の光の影は前のコマの物なので使わない
realGround.material.onBeforeCompile = sh => { // 部屋の中のランプの影は、外の地面に落とさない
  sh.uniforms.quickly = quickly;
  sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmask_pars_fragment>', `uniform float quickly; float getShadowMask(){ float lit = 0.;
  #if NUM_DIR_LIGHT_SHADOWS > 1
  DirectionalLightShadow a = directionalLightShadows[0]; lit += .5 * getShadow(directionalShadowMap[0], a.shadowMapSize, a.shadowBias, a.shadowRadius, vDirectionalShadowCoord[0]);
  a = directionalLightShadows[1]; lit += .5 * mix(getShadow(directionalShadowMap[1], a.shadowMapSize, a.shadowBias, a.shadowRadius, vDirectionalShadowCoord[1]), .98, quickly);
  #endif
  return lit; }`);
};
const FLOAT = renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType;
const sheetRT = (type, extra) => new THREE.WebGLRenderTarget(4, 4, { type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...extra });
const quickRT = sheetRT(THREE.HalfFloatType, { samples: 4 }), oneRT = sheetRT(THREE.HalfFloatType); let sumRT = sheetRT(FLOAT, { depthBuffer: false }), nextRT = sheetRT(FLOAT, { depthBuffer: false });
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const quadScene = new THREE.Scene(); quadScene.add(quad);
const quadMat = frag => new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D a,b;uniform float k;varying vec2 p;' + frag });
const plainMat = quadMat('void main(){vec4 c=texture2D(a,p);if(c.a<.001){gl_FragColor=vec4(0.);return;}vec3 x=clamp(c.rgb/c.a,0.,1.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));gl_FragColor=vec4(x*c.a,c.a);}');
const tameMat = quadMat('void main(){gl_FragColor=mix(texture2D(a,p),min(texture2D(b,p),vec4(2.5)),k);}'); // ぼかすとき、強く光る点がつぶつぶに残らないようにする
// ぼかすときに重ねる1枚。重ねる枚数には限りがあるので、そのままだと絵と絵のすきまがつぶつぶに見える。奥行きを見て、すきまの分だけ1枚ずつやわらかくしておく
if (renderer.capabilities.isWebGL2) oneRT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
// 部屋の中では、ピントを合わせた物と後ろの壁が近く、レンズの計算だけではほとんどぼけない。back の分だけ、その物(mid と half の箱)から離れた所を多めにぼかす
const fillMat = quadMat(`uniform sampler2D d;uniform vec2 px;uniform float near,far,focus,size,turn,back,front,most;uniform mat4 inv;uniform vec3 mid,half3;
float ring(vec2 q,out float z){float t=texture2D(d,q).x,e=0.;z=near*far/(far-(far-near)*t);if(back>0.){vec4 w=inv*vec4(vec3(q,t)*2.-1.,1.);e=back*(1.-exp(-max(0.,length(max(abs(w.xyz/w.w-mid)-half3,0.))-.05)/.4));}return min(length(vec2(size*(1./z-1./focus),e)),most);}
void main(){float z,y,c=ring(p,z),r=max(c,front);vec4 m=min(texture2D(b,p),vec4(2.5)),s=vec4(0.);float n=0.;
if(r>.4){for(int i=0;i<20;i++){float l=sqrt((float(i)+fract(turn*.618))/20.)*r,a=float(i)*2.399963+turn;vec2 q=p+vec2(cos(a),sin(a))*l*px;float o=ring(q,y);if(y>z)o=min(o,c);float w=smoothstep(l-1.,l,o)*min(r*r/max(o*o,.25),12.);s+=min(texture2D(b,q),vec4(2.5))*w;n+=w;}
float h=max(.05,max(0.,20.-n)*(1.-smoothstep(.2,.7,c/r)));m=(s+m*h)/(n+h);}
gl_FragColor=mix(texture2D(a,p),m,k);}`);
Object.assign(fillMat.uniforms, { d: { value: oneRT.depthTexture }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 1 }, focus: { value: 1 }, size: { value: 0 }, turn: { value: 0 }, back: { value: 0 }, front: { value: 0 }, most: { value: 40 }, inv: { value: new THREE.Matrix4() }, mid: { value: new THREE.Vector3() }, half3: { value: new THREE.Vector3() } });
const mixMat = quadMat('void main(){gl_FragColor=mix(texture2D(a,p),texture2D(b,p),k);}');
const showMat = quadMat(`vec3 film(vec3 x){x*=1.02;vec3 y=x*(1.+x/7.)/(1.+x*.62);return mix(vec3(dot(y,vec3(.2126,.7152,.0722))),y,.96);}
void main(){vec4 c=mix(texture2D(a,p),texture2D(b,p),k);if(c.a<.001){gl_FragColor=vec4(0.);return;}vec3 x=clamp(film(max(c.rgb/c.a,0.)),0.,1.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));gl_FragColor=vec4(x*c.a,c.a);}`);
let layers = 0, spots = [];
function pass(mat, a, b, k, to) { quad.material = mat; mat.uniforms.a.value = a.texture; mat.uniforms.b.value = b.texture; mat.uniforms.k.value = k; renderer.setRenderTarget(to); renderer.render(quadScene, flat); renderer.setRenderTarget(null); }
const frac = v => v - Math.floor(v), sunDir = new THREE.Vector3(), side1 = new THREE.Vector3(), side2 = new THREE.Vector3();
function drawReal(fresh) {
  const t = timeNow();
  if (fresh) {
    layers = 0; sunDir.copy(sunAt).applyAxisAngle(UP, Math.floor(cam.az / (Math.PI / 2)) * Math.PI / 2).normalize(); side1.crossVectors(sunDir, UP).normalize(); side2.crossVectors(sunDir, side1);
    sun.position.copy(sunDir).multiplyScalar(12); hemi.intensity = t.skyI * 0.36; skyLight.intensity = 0; skyLight.shadow.autoUpdate = lampLight.shadow.autoUpdate = coneLight.shadow.autoUpdate = false; lampLight.intensity = coneLight.intensity = 0; for (const l of lamps) l.intensity = l.userData.power * 0.8; for (const l of cones) l.intensity = l.userData.power;
    quickly.value = 1; renderer.setRenderTarget(quickRT); renderer.render(scene, camera); quickly.value = 0; return pass(showMat, quickRT, quickRT, 0, null);
  }
  const i = layers++; if (!i) focusNow(); const a = frac(i * 0.7548777 + 0.13) * Math.PI * 2, y = 0.07 + 0.93 * frac(i * 0.5698403 + 0.5), h = Math.sqrt(1 - y * y), W = quickRT.width, H = quickRT.height;
  skyLight.position.set(Math.cos(a) * h, y, Math.sin(a) * h).multiplyScalar(12); skyLight.intensity = t.skyI; skyLight.shadow.autoUpdate = true; hemi.intensity = 0; for (const l of [...lamps, ...cones]) l.intensity = 0;
  const ja = i * 2.39996, jr = Math.sqrt(frac(i * 0.618034 + 0.3)) * 0.028; sun.position.copy(sunDir).addScaledVector(side1, Math.cos(ja) * jr).addScaledVector(side2, Math.sin(ja) * jr).multiplyScalar(12);
  const n = spots.length || 1, s = spots[i % n], turn = Math.floor(i / n); lampLight.shadow.autoUpdate = !!s && !s.cones; coneLight.shadow.autoUpdate = !!s?.cones; lampLight.intensity = coneLight.intensity = 0;
  if (s?.cones) { const p = s.cones[turn % s.cones.length], u = i * 2.39996, q = Math.sqrt(frac(turn * 0.618034)) * s.r; spotAt(p.x + Math.cos(u) * q, p.y, p.z + Math.sin(u) * q, coneLight, s.aim); coneLight.intensity = s.power * s.cones.length * n; coneLight.color.set(s.c); }
  else if (s?.strip) { lampLight.position.copy(s.strip[0]).lerp(s.strip[1], frac(turn * 0.618034 + 0.31)); lampLight.intensity = s.power * n; lampLight.color.set(s.c); }
  else if (s) { const u = frac(i * 0.8191725) * 6.283, v = frac(i * 0.6710436) * 2 - 1, q = Math.sqrt(1 - v * v) * s.r; lampLight.position.set(s.p.x + Math.cos(u) * q, s.p.y + v * s.r, s.p.z + Math.sin(u) * q); lampLight.intensity = s.power * spots.length; lampLight.color.set(s.c); }
  oneMore(i, W, H, frac(i * 0.7548777) + frac(i * 0.33) * 0.5 - 0.75, frac(i * 0.5698403) + frac(i * 0.71) * 0.5 - 0.75);
  pass(showMat, quickRT, sumRT, ramp(6, 30, layers), null);
}

// 1枚描いて、今までの絵に重ねる。写真モードのぼかしは、ピントの合う面を動かさずにカメラの位置を少しずつずらして作る(本物のレンズと同じ)
const eyeAt = new THREE.Vector3(), eyeX = new THREE.Vector3(), eyeY = new THREE.Vector3();
function oneMore(i, W, H, x, y) {
  const r = shot.on && shot.blur ? shot.radius : 0;
  if (r) {
    const a = frac(i * 0.4142136) * 6.283185, q = Math.sqrt(frac(i * 0.7320508 + 0.5)) * r, u = Math.cos(a) * q, v = Math.sin(a) * q, px = H / (2 * shot.far * Math.tan(camera.fov * Math.PI / 360));
    eyeAt.copy(camera.position); eyeX.setFromMatrixColumn(camera.matrixWorld, 0); eyeY.setFromMatrixColumn(camera.matrixWorld, 1); camera.position.addScaledVector(eyeX, u).addScaledVector(eyeY, v); x -= u * px; y += v * px;
  }
  camera.setViewOffset(W, H, x, y, W, H); renderer.setRenderTarget(oneRT); renderer.render(scene, camera); fillMat.uniforms.inv.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert(); camera.clearViewOffset(); if (r) { camera.position.copy(eyeAt); camera.updateMatrixWorld(); }
  if (r) { const u = fillMat.uniforms; u.px.value.set(1 / W, 1 / H); u.near.value = camera.near; u.far.value = camera.far; u.focus.value = shot.far; u.turn.value = i * 1.7; u.size.value = r * H / (2 * Math.tan(camera.fov * Math.PI / 360)) * 1.7 / Math.sqrt(clamp(i + 1, 16, LAYERS)); u.most.value = H * 0.04; u.back.value = shot.inside ? H * 0.026 * Math.pow(shot.blur, 1.8) : 0; shot.core.getCenter(u.mid.value); shot.core.getSize(u.half3.value).multiplyScalar(0.5); u.front.value = Math.min(H * 0.02, u.back.value * 0.3 + u.size.value * Math.max(0, 1 / (shot.inside ? 0.8 : shot.far * 0.75) - 1 / shot.far)); }
  pass(r ? oneRT.depthTexture ? fillMat : tameMat : mixMat, sumRT, oneRT, 1 / layers, nextRT); [sumRT, nextRT] = [nextRT, sumRT];
}
function drawToy() { // かわいいモードを重ねて描く。写真モードだけで使う
  const i = layers++; if (!i) focusNow(); oneMore(i, oneRT.width, oneRT.height, frac(i * 0.7548777) - 0.5, frac(i * 0.5698403) - 0.5);
  if (layers > 8) pass(plainMat, sumRT, sumRT, 0, null);
}

const sunAt = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
let dirty = true; const redraw = () => { dirty = true; };
const views = new Map(), anims = new Map(), walls = {};
const byId = id => S.items.find(i => i.id === id), defOf = it => it.hook !== undefined ? hungDef(it) : it.t === 'lfuku' ? Kake.def(it) : it.t === 'cat' ? CAT_FORMS[it.pose] || CATALOG.cat : CATALOG[it.t].pane ? Taka.def(it) : CATALOG[it.t].ita ? Ita.def(it) : CATALOG[it.t].crawl ? Tsuru.def(it) : it.len && CATALOG[it.t].kabe ? Kabe.def(it) : it.hood && hoodDef(it) || (CATALOG[it.t].grow ? grown(it) : FORMS[it.t]?.[it.pose] || CATALOG[it.t]);

// ---------- 部屋の箱 ----------
const texCache = {}; let ceilOld = true; // 部屋の箱を作り直したら、天井も次に見えるときに作り直す
// 画像を貼る平らな面。UVはメートルで、横は真ん中から、縦は下から up だけずらして数える
function planeUV(w, h, up) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * w, uv.getY(i) * h - up); return g; }
function buildRoom() {
  ceilOld = true;
  for (const m of [...house.children]) { house.remove(m); m.traverse(o => { if (o.userData.own || o.userData.geo) o.geometry.dispose(); if (o.userData.own) o.material.dispose(); }); }
  const own = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.userData.own = true; return m; };
  if (REAL) return buildRealRoom(own); holesNow = holeList();
  const T = 0.12, ownFloor = imgOf(S.floor), ownWall = imgOf(S.paper), mats = S.floor === 'tatami1', floorTex = !ownFloor && !mats && (isTile(S.floor) ? Yuka.toyFloor(S.floor, S.floorc, S.floorc2) : texCache[S.floor] || (texCache[S.floor] = floorTexture(S.floor)));
  if (floorTex) floorTex.repeat.set(S.w / 2, S.d / 2);
  const slab = own(new THREE.BoxGeometry(S.w + T * 2, 0.2, S.d + T * 2), new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 1 }));
  slab.position.y = -0.101; slab.castShadow = true;
  if (Yuka.on()) house.add(slab); else if (mats) house.add(slab, ...Tatami.lay(S.w, S.d, '', false, own)); else {
    const floor = own(ownFloor ? planeUV(S.w, S.d, S.d / 2) : new THREE.PlaneGeometry(S.w, S.d), ownFloor ? surface(S.floor, '', undefined, 0.5) : new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; house.add(slab, floor);
  }
  const wallCol = duo(S.paper, S.wallc, S.wallc2), key = S.paper + wallCol, tex = ownWall ? null : texCache.wallKey === key ? texCache.wall : (texCache.wall?.dispose(), texCache.wallKey = key, texCache.wall = wallTexture(S.paper, wallCol));
  for (const [n, len, x, z, ry] of [['n', S.w, 0, -S.d / 2, 0], ['s', S.w, 0, S.d / 2, Math.PI], ['w', S.d, -S.w / 2, 0, Math.PI / 2], ['e', S.d, S.w / 2, 0, -Math.PI / 2]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const body = own(new THREE.BoxGeometry(len + T * 2, WALL_H, T), new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 1 }));
    body.position.set(0, WALL_H / 2, -T / 2 - 0.002);
    const gaps = S.items.filter(i => i.wall === n && defOf(i).deep).map(i => { const q = defOf(i), u = n === 's' || n === 'w' ? -i.u : i.u; return [u - q.w / 2, u + q.w / 2, q.hole]; }).sort((a, b) => a[0] - b[0]), cut = (a, b) => { const s = new THREE.Shape([[a, 0], [b, 0], [b, WALL_H], [a, WALL_H]].map(p => new THREE.Vector2(...p))); for (const i of S.items) { const q = defOf(i); if (i.wall !== n || !q.deep) continue; const u = n === 's' || n === 'w' ? -i.u : i.u, w = q.w / 2 - q.hole, y0 = Math.max(i.y - q.h / 2 + q.hole, 0.01), y1 = i.y + q.h / 2 - q.hole; s.holes.push(new THREE.Path([[u - w, y0], [u - w, y1], [u + w, y1], [u + w, y0]].map(p => new THREE.Vector2(...p)))); } return s; }; // クローゼットの所は、壁に穴をあける(closet.js)
    if (gaps.length) { body.geometry.dispose(); body.geometry = new THREE.ExtrudeGeometry(cut(-len / 2 - T, len / 2 + T), { depth: T, bevelEnabled: false }).translate(0, -WALL_H / 2, -T / 2); }
    if (Yuka.walled()) { g.add(body); Yuka.paintWall(g, len, gaps.length ? new THREE.ShapeGeometry(cut(-len / 2, len / 2)) : new THREE.PlaneGeometry(len, WALL_H).translate(0, WALL_H / 2, 0), Yuka.sideOf(n), own, { front: 0, rects: h => dadoRects(n, h), gaps }); house.add(g); walls[n] = g; continue; }
    const geo = gaps.length ? new THREE.ShapeGeometry(cut(-len / 2, len / 2)) : ownWall ? planeUV(len, WALL_H, 0) : new THREE.PlaneGeometry(len, WALL_H), uv = geo.attributes.uv;
    if (gaps.length) { if (!ownWall) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) + len / 2, uv.getY(i) / WALL_H); } else { if (!ownWall) for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len);
    geo.translate(0, WALL_H / 2, 0); } const [upper, lower] = S.low ? cutAt(geo, lowH()) : [geo];
    const face = own(upper, ownWall ? surface(S.paper) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); face.receiveShadow = true;
    const base = own(new THREE.BoxGeometry(len, 0.09, 0.025), new THREE.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.9 })); base.position.set(0, 0.045, 0.0125); base.receiveShadow = true;
    g.add(body, face); if (S.low) { makeDado(g, len, lower, own, dadoOf(n)); base.geometry.dispose(); base.material.dispose(); } else { g.add(base); if (gaps.length) { base.geometry.dispose(); base.visible = false; let a = -len / 2; for (const [p, q] of [...gaps, [len / 2, 0]]) { if (p - a > 0.005) { const m = own(new THREE.BoxGeometry(p - a, 0.09, 0.025), base.material); m.position.set((p + a) / 2, 0.045, 0.0125); m.receiveShadow = true; g.add(m); } a = q; } } } house.add(g); walls[n] = g;
  }
  Soil.dress(S, walls, house, WALL_H); Kabe.stale(); Yuka.stale(); redraw();
}
// リアルモードの箱。窓のところは本当に穴をあけて、光を通す
let holesNow = '';
const outOf = it => seeOut(it) && !defOf(it).haze && !Suri.hides(it, defOf(it), openOf(it)); // 壁の外に、景色を置くか(すりガラスなら置かない。suri.js)
const openOf = it => it.open ?? (defOf(it).ajar ? defOf(it).slide : 0), seeOut = it => !!defOf(it).hole && (!defOf(it).slide || defOf(it).sheer || openOf(it) > 0); // 障子やカーテンは、閉めていると外が見えない(レースは見える)
// この壁に付いている物の四角 [左, 右, 下, 上]。出っぱりは、ここをよけて作る
const dadoRects = (n, h) => S.items.filter(i => i.wall === n && !defOf(i).prop).map(i => { const d = defOf(i), u = n === 's' || n === 'w' ? -i.u : i.u; return [u - d.w / 2, u + d.w / 2, i.y - d.h / 2, i.y + d.h / 2]; }).filter(r => r[2] < h);
const dadoKey = () => S.low || Yuka.lowMost() ? '#' + [S.low, S.lowc, S.lowc2, S.lowh, S.w, S.d].join() + ['n', 's', 'w', 'e'].map(n => dadoRects(n, Math.max(lowH(), Yuka.lowMost()) + 0.02).map(r => r.map(v => v.toFixed(3)).join()).join(';')).join('/') : '';
const lowH = () => S.lowh ?? DADO_H;
const dadoOf = n => ({ kind: S.low, h: lowH(), c: S.lowc || lowFirst(S.low, REAL), c2: S.lowc2, rects: dadoRects(n, lowH() + 0.02), cache: texCache });
const holeList = () => (REAL || S.items.some(i => defOf(i).deep) ? S.items.filter(i => defOf(i).hole && (REAL || defOf(i).deep) && !Kabe.isFace(i.wall)).map(i => [i.wall, i.u, i.y, i.t, i.pose, seeOut(i), outOf(i), ...(defOf(i).pane ? [i.len] : [])].join()).join('|') : '') + dadoKey() + Yuka.wallKey(); // 下の壁の枠や板は、壁の物をよけて作りなおす
function buildRealRoom(own) {
  const T = 0.12, H = WALL_H; holesNow = holeList();
  const slab = own(meterUV(new THREE.BoxGeometry(S.w + T * 2, 0.15, S.d + T * 2)), S.paper === 'board' || S.paper === 'brick' ? surface('concrete', '#a9a8a4') : imgOf(S.paper) || isTile(S.paper) ? surface('matte', '#dcd8d0') : surface(S.paper, S.wallc));
  slab.position.y = -0.0765; slab.castShadow = slab.receiveShadow = true;
  if (Yuka.on()) house.add(slab); else if (S.floor === 'tatami1') house.add(slab, ...Tatami.lay(S.w, S.d, S.floorc, true, own)); else {
  const fg = imgOf(S.floor) ? planeUV(S.w, S.d, S.d / 2) : new THREE.PlaneGeometry(S.w, S.d), fuv = fg.attributes.uv; if (!imgOf(S.floor)) for (let i = 0; i < fuv.count; i++) fuv.setXY(i, fuv.getX(i) * S.w, fuv.getY(i) * S.d);
  const floor = own(fg, surface(S.floor, duo(S.floor, S.floorc, S.floorc2), undefined, 0.5)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; house.add(slab, floor); }
  for (const [n, len, x, z, ry] of [['n', S.w, 0, -S.d / 2, 0], ['s', S.w, 0, S.d / 2, Math.PI], ['w', S.d, -S.w / 2, 0, Math.PI / 2], ['e', S.d, S.w / 2, 0, -Math.PI / 2]]) {
    let seen = 0; const g = new THREE.Group(), L = len / 2 + T, shape = new THREE.Shape([[-L, 0], [L, 0], [L, H], [-L, H]].map(p => new THREE.Vector2(...p))); g.position.set(x, 0, z); g.rotation.y = ry;
    for (const it of [...S.items].sort((a, b) => a.u - b.u)) {
      const def = defOf(it); if (!def.hole || it.wall !== n) continue; const pane = def.pane && Taka.hole(it); if (def.pane && !pane) continue; // つながった窓は、まとめて1つの穴にする(taka.js)
      const at = pane ? pane[0] : it.u, u = n === 's' || n === 'w' ? -at : at, a = (pane ? pane[1] : def.w) / 2 - def.hole, b = def.h / 2 - def.hole;
      const x0 = Math.max(u - a, -L + 0.02), x1 = Math.min(u + a, L - 0.02), y0 = Math.max(it.y - b, 0.01), y1 = Math.min(it.y + b, H - 0.02);
      const rim = def.arch ? archRim(u, it.y, a, b, x0, x1, y0, y1) : def.round ? Array.from({ length: 72 }, (_, i) => [clamp(u + Math.sin(i * Math.PI / 36) * a, x0, x1), clamp(it.y + Math.cos(i * Math.PI / 36) * b, y0, y1)]) : [[x0, y0], [x0, y1], [x1, y1], [x1, y0]];
      shape.holes.push(new THREE.Path(rim.map(p => new THREE.Vector2(...p))));
      if (outOf(it)) hangView(g, S.view, S.time, [x0, x1, y0, y1], 'nesw'.indexOf(n), seen++, T); if (def.deck && outOf(it)) hangDeck(g, def.deck, [x0, x1, y0], T);
    }
    if (Yuka.walled() || isTile(S.paper)) { Yuka.paintWall(g, len, new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false }), Yuka.sideOf(n), own, { front: T, rects: h => dadoRects(n, h), rest: isTile(S.paper) ? surface('matte', '#dcd8d0') : surface(S.paper, S.wallc) }); house.add(g); walls[n] = g; continue; } // 所ごとに壁を変えているとき。タイルのときも、てっぺんを無地にするためにこちらで作る
    const solid = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false }), [upper, lower] = S.low ? cutAt(solid, lowH(), z => z > T - 1e-4) : [solid]; if (lower) makeDado(g, len, lower.translate(0, 0, -T), own, dadoOf(n));
    const wall = own(upper, surface(S.paper, duo(S.paper, S.wallc, S.wallc2))); wall.position.z = -T; wall.castShadow = wall.receiveShadow = true; g.add(wall); house.add(g); walls[n] = g;
  }
  Soil.dress(S, walls, house, WALL_H); Kabe.stale(); Yuka.stale(); redraw();
}
const wallLen = n => Kabe.isFace(n) ? Kabe.width(n) : n === 'n' || n === 's' ? S.w : S.d;
const wallShown = n => Kabe.isFace(n) ? Kabe.shown(n) : ({ n: camera.position.z > -S.d / 2, s: camera.position.z < S.d / 2, w: camera.position.x > -S.w / 2, e: camera.position.x < S.w / 2 })[n];

onDeep = ok => { if (!ok) { buildRoom(); setTime(); } redraw(); };
function setTime() {
  const t = timeNow();
  paintSky(); if (shot.on) drawBacks();
  sun.color.set(t.sun); sun.intensity = t.sunI; sunAt.set(...t.pos); deckTone(S.time); drawHaze(S.view, S.time);
  hemi.color.set(t.sky); hemi.groundColor.set(t.gnd || t.sky); if (REAL) hemi.groundColor.multiplyScalar(0.55); hemi.intensity = t.hemi || 0;
  skyLight.visible = lampLight.visible = realGround.visible = REAL; ground.visible = !REAL; setLens();
  sun.shadow.normalBias = REAL ? 0.012 : 0.025; skyLight.color.set(t.sky); scene.environment = REAL ? scene.userData.env || (scene.userData.env = studio(renderer)) : null;
  if (REAL) { setEnvPower(t.env); house.traverse(o => { if (o.material) o.material.envMapIntensity = t.env; }); if (deepNow(S.view)) deepView(S.view, S.time); else { const v = plainOf(S.view); farView(CUTOUT[v] ? 'sky' : v, S.time); panoView(S.view, S.time); } } else skyTexture(t);
  document.querySelectorAll('#times button').forEach(b => b.setAttribute('aria-pressed', b.dataset.time === S.time));
  document.querySelectorAll('#looks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.look === look));
  if (builtOff !== roomOff()) { builtOff = roomOff(); S.items.forEach(i => { if (i.lit && isLamp(defOf(i))) buildView(i); }); if (selected) showCard(); }
  drawGlow(); setLamps(); Ambient.room(S);
}
function skyTexture(t) {
  SKY.map?.dispose(); const own = toyVista(S.view, S.time); if (own) { SKY.map = own; SKY.needsUpdate = true; return; }
  SKY.map = plainOf(S.view) !== 'sky' ? canvasTexture(512, 512, x => toyScene(x, S.view, S.time)) : canvasTexture(128, 128, x => {
    const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, t.grad[0]); g.addColorStop(1, t.grad[1]); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const disc = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
    if (S.time === 'night') { disc(76, 38, 12, '#fff3c9'); for (let i = 0; i < 26; i++) disc(rnd(i) * 128, rnd(i + 40) * 100, 0.9, '#ffffff'); }
    else if (S.time === 'evening') disc(38, 96, 14, '#ffe2a0');
    else for (const [a, b] of [[30, 48], [94, 78]]) for (const o of [-12, 0, 12]) disc(a + o, b - (o ? 0 : 5), 10, '#ffffff');
  });
  SKY.needsUpdate = true;
}
// 部屋の明かりをまとめて消す。テレビやストーブのように、明かりのためでない物はそのまま
// glows: 自分だけが光って見える物(ペンライト)。消せるが、部屋は照らさず、明かりの数にも入らない
const isLamp = def => !!def.light && !def.screen && !def.still && def.group !== 'tv', roomOff = () => !!S.off?.includes(S.time), litNow = it => !!it.lit && !!(defOf(it).light || defOf(it).glows) && !(roomOff() && isLamp(defOf(it)));
let builtOff = false;
const lampColor = it => it.lc || defOf(it).tint || (REAL ? '#ffcf9a' : '#ffc67a'), lightness = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
// 青や紫は暗く見えるので、色を選んだ明かりは、その分だけ強くする
const evenOut = it => it.lc ? clamp(Math.sqrt(lightness(new THREE.Color(REAL ? '#ffcf9a' : '#ffc67a')) / Math.max(0.02, lightness(new THREE.Color(it.lc)))), 0.85, 2.2) : 1;
// 明かりごとに「部屋を照らす」か「光って見えるだけ」かを選ぶ
// beams: 9個目をつけたときに聞いた答え。1 そのまま照らす(12個まで) / 2 9個目からは光って見えるだけ。8個以下に減らすと忘れて、次の9個目でまた聞く
const inOrder = (a, b) => !!defOf(a).screen - !!defOf(b).screen || !!defOf(b).ceil - !!defOf(a).ceil, turnedOn = s => s.items.filter(i => i.lit && i.dim !== 1 && defOf(i).light), beaming = s => turnedOn(s).filter(i => !i.dim);
function trimBeams(s) {
  const on = turnedOn(s); if (on.length <= BEAMS) { delete s.beams; for (const i of on) delete i.dim; return; }
  for (const i of beaming(s).sort(inOrder).slice(s.beams ? BEAMS_MAX : BEAMS)) i.dim = 2;
}
const freeBeams = () => S.beams === 1 ? BEAMS_MAX : BEAMS;
// 空きに入って照らしている物を、照らす物として決める。ほかの明かりを選んだときに、かわりに消えないように
function keepBeams(but) { trimBeams(S); let n = beaming(S).length; for (const i of S.items) if (i !== but && i.lit && i.dim === 2 && litNow(i) && !dark.has(i.id) && n < freeBeams()) { delete i.dim; n++; } }
let asking = 0; // 聞いている明かりの番号
// 明かりをつけたとき。9個目なら聞く。again: 前から置いてある明かり。前に選んで照らしていたなら、そのまま照らす
function claim(it, again) {
  if (!PICKLIT || !it.lit || !defOf(it).light || it.dim === 1) return; const mine = again && !it.dim;
  it.dim = 2; keepBeams(it); if (turnedOn(S).length <= BEAMS) return; const n = beaming(S).length + 1;
  if (!S.beams) { delete it.dim; S.beams = 1; asking = it.id; } else if (n <= (S.beams === 1 || mine ? BEAMS_MAX : BEAMS)) delete it.dim;
}
// it を「部屋を照らす」(on)か「光って見えるだけ」にする
function setBeam(it, on) {
  if (on) { it.dim = 2; keepBeams(it); if (beaming(S).length >= BEAMS_MAX) return toast(`部屋を照らせるのは、${BEAMS_MAX}個までです。ほかの明かりを「光って見えるだけ」にすると、これも照らせます`); if (it.dim && !S.beams && beaming(S).length >= BEAMS) { S.beams = 1; asking = it.id; } delete it.dim; }
  else { keepBeams(it); it.dim = 1; }
  setLamps(); if (selected) showCard(); commit();
}
// 9個目で聞く。聞いている間は照らしておき、「はい」なら光って見えるだけに変える
function askBeams() { if ($('beamask').open) return; $('beamask').returnValue = ''; $('beamask').showModal(); }
$('beamyes').onclick = () => $('beamask').close('yes'); $('beamno').onclick = () => $('beamask').close('');
$('beamask').addEventListener('close', () => {
  const it = byId(asking); asking = 0; if ($('beamask').returnValue !== 'yes' || !it) return;
  S.beams = 2; it.dim = 2; for (const i of beaming(S).sort(inOrder).slice(BEAMS)) i.dim = 2; if (cursor > 0) cursor--; setLamps(); if (selected) showCard(); commit();
});
let dark = new Set(), darkSpot = new Set();
// 照らせる数をこえて明かりをつけたときのお知らせ。dark: 8つをこえた分、darkSpot: かわいい部屋で、スポットの6つをこえた分
const darkNote = it => {
  if (PICKLIT) { if (litNow(it) && it.dim === 2 && S.beams === 1) toast(`${BEAMS_MAX + 1}個目からは、光って見えるライトに変更します`); return; }
  if (!litNow(it) || defOf(it).glows) return; const more = own => own ? 'ほかを消すと、これも照らします' : '代わりに、ほかの1つを休ませました';
  if (dark.size) toast(`明かりで照らせるのは、一度に${lamps.length}つまでです。` + more(dark.has(it.id)));
  else if (!REAL && darkSpot.size && defOf(it).cones) toast(`床置きスポットとダウンライトは、合わせて${cones.length}つまでです。` + more(darkSpot.has(it.id)));
};
function setLamps() {
  if (PICKLIT) trimBeams(S); const all = S.items.filter(i => litNow(i) && defOf(i).light).sort(inOrder), on = PICKLIT ? all.filter(i => !i.dim) : all, lit = on.slice(0, PICKLIT && S.beams ? BEAMS_MAX : BEAMS); if (PICKLIT) lit.push(...all.filter(i => i.dim === 2).slice(0, Math.max(0, freeBeams() - lit.length)));
  const v = new THREE.Vector3(), many = lit.reduce((n, it) => n + (defOf(it).cones?.length || 0), 0) > CONES; let used = 0; spots = []; dark = new Set(all.filter(i => !lit.includes(i)).map(i => i.id)); const room = lit.length > BEAMS ? BEAMS_MAX : BEAMS; lamps.forEach((l, i) => { l.visible = i < room; }); // 9個目からの光は、使うときだけ計算する
  darkSpot = new Set(); for (const l of cones) { l.intensity = 0; l.userData.power = 0; l.visible = lit.some(it => defOf(it).cones) && (cones.indexOf(l) < CONES || lit.filter(it => defOf(it).cones).length > CONES); } coneLight.visible = REAL && cones[0].visible;
  lamps.forEach((l, i) => {
    const it = lit[i]; l.intensity = l.userData.power = 0; if (!it) return;
    const [h, power] = defOf(it).light, [lx, lz] = defOf(it).lampAt || [0, 0], hung = defOf(it).ceil && [lx, -lenOf(it) - h, lz], g = views.get(it.id); g.updateMatrixWorld();
    v.set(...(hung || defOf(it).at || [0, h, defOf(it).wall ? 0.5 : 0])); g.localToWorld(v); l.position.copy(v); l.color.set(lampColor(it)); l.intensity = power * timeNow().lamp * (S.glow ?? 1) * evenOut(it);
    const def = defOf(it), one = { c: '#' + l.color.getHexString(), p: v.clone(), power: l.intensity, r: def.bulb || 0.06, own: it.lc }, at = (x, y, z) => g.localToWorld(new THREE.Vector3(x, y, z)); spots.push(one);
    if (def.strip) { const [a, b, y, z] = def.strip; one.strip = [at(a, y, z), at(b, y, z)]; }
    if (def.cones) { // 動かしている間とかわいいモードでは、使える数に限りがあるので、多すぎるときは1個を1灯にまとめる
      if (def.aim) one.aim = at(...def.aim).sub(at(0, 0, 0)); one.cones = def.cones.map(([x, z, y = -0.02]) => at(x, y, z)); l.intensity = 0; for (const p of many && !def.aim ? [at(0, -0.02, 0)] : one.cones) { const q = cones[used++]; if (!q) { darkSpot.add(it.id); break; } spotAt(p.x, p.y, p.z, q, one.aim); q.color.copy(l.color); q.intensity = q.userData.power = one.power; }
    }
    l.userData.power = l.intensity;
  });
  // 帯の明かりは、あまっている明かりも使って、いくつかの点に分けて並べる
  const strips = lit.map((it, i) => defOf(it).strip && i).filter(Number.isInteger), idle = lamps.filter((l, i) => i < room && (!lit[i] || defOf(lit[i]).cones)), more = Math.min(3, Math.floor(idle.length / (strips.length || 1)));
  for (const i of strips) {
    const def = defOf(lit[i]), [a, b] = def.strip, g = views.get(lit[i].id);
    [lamps[i], ...idle.splice(0, more)].forEach((l, k, all) => { l.position.copy(g.localToWorld(new THREE.Vector3(a + (b - a) * (k + 0.5) / all.length, def.at[1], def.at[2] + 0.14))); l.color.set(spots[i].c); l.intensity = l.userData.power = spots[i].power * (REAL ? 1 : 0.7) / all.length; });
  }
  bounce.color.set(BOUNCE[0]); bounce.groundColor.set(BOUNCE[1]);
  if (spots.some(s => s.own)) { // 部屋にはね返る光も、明かりの色に合わせる
    const sum = [bounce.color, bounce.groundColor].map((base, k) => { const mix = new THREE.Color(0, 0, 0), all = spots.reduce((n, s) => n + s.power, 0) || 1; for (const s of spots) { const c = s.own ? new THREE.Color(s.own).multiplyScalar(k ? 0.6 : 1) : base; mix.r += c.r * s.power / all; mix.g += c.g * s.power / all; mix.b += c.b * s.power / all; } return mix; }); bounce.color.copy(sum[0]); bounce.groundColor.copy(sum[1]);
  }
  bounce.intensity = Math.min(REAL ? 0.8 : 0.6, spots.reduce((s, q) => s + (q.cones ? q.aim ? 2.4 : 4.5 : q.power), 0) * (REAL ? 0.016 : 0.014)) * (S.time === 'night' ? 1 : 0.4);
  if (PICKLIT) for (const it of S.items) if (defOf(it).light) { const g = views.get(it.id), def = defOf(it), [h] = def.light, [lx, lz] = def.lampAt || [0, 0]; if (g) Halo.show(g, it.t + (it.pose ? '.' + it.pose : ''), dark.has(it.id), def.ceil ? [lx, -lenOf(it) - h, lz] : def.at || [0, h, 0], lampColor(it), timeNow().lamp * (S.glow ?? 1) * evenOut(it)); }
  redraw();
}

// ---------- 家具の表示 ----------
// 部分ごとの { 色, 素材 }。n は 0:本体 1:二つめ(two) 4:三つめ(three)
const KEYS = { 0: ['c', 'm'], 1: ['c2', 'm2'], 2: ['fc'], 4: ['c3', 'm3'], 5: ['lc'] }; // 5:明かりの色
const partOf = (def, it, n) => { if (!n) return { c: it.c || firstColor(def, REAL), m: it.m || def.m }; const first = n === 1 ? def.two[2] : def.three[1], d = n === 1 && def.pats?.[it.pat]?.[1] ? partOf(def, it, 0) : REAL ? realOf(first) : { c: hexOf(first) }, [c, m] = KEYS[n]; return { c: it[c] || d.c, m: it[m] || d.m }; };
const kitFor = (g, def, it) => {
  const f = n => { const p = partOf(def, it, n); return REAL || imgOf(p.m) ? p : p.c; }, k = new Kit(g, f(0), it.id ? litNow(it) : it.lit, def.two && f(1), def.three && f(4)), img = it.ph && getPhoto(it.ph).img;
  if (def.ceil) k.len = it.len ?? def.len; if (def.eave) k.free = !!it.id && Eave.free(it); if (def.ita) k.ita = Ita.spec(it); if (def.pane && it.id) k.pane = Taka.spec(it); if (def.vlen) Tsuru.spec(k, it, def); if (def.grow) k.size = it.size; if (def.slide) k.open = it.id ? openOf(it) : def.slide; if (def.slide2) k.open2 = it.open2 || 0; if (def.deep || def.vent || def.pane || def.arch) k.through = !!it.id && Kabe.inner(it); k.fog = Suri.on(it, def); k.fc = def.fill && it.fc; k.tint = isLamp(def) && it.lc || undefined; if (img) k.pic = { img, fit: it.fit, pos: it.pos ?? 0.5 }; if (def.cat) { k.pose = it.pose; k.coat = it.coat; k.collar = it.collar; }
  if (def.hang) k.layer = Kake.layer(it); k.worn = Kake.worn(it); if (def.grip) k.hold = Stick.hold(it); if (def.pats) k.pat = it.pat; if (def.forms) { k.pose = it.pose; if (hung(it)) k.under = underOf(it); } return k;
};
// 家具にかけた布。家具の形に沿わせるので、位置が変わったら作り直す
const hung = it => !!it.p && !!defOf(it).over;
// 布の重なる順。0: 布でない物 1: ブランケットなど 2: その上に広げるドレス
const layerOf = it => defOf(it).over ? defOf(it).layer || 1 : 0;
const nearCloth = (it, test) => S.items.some(o => o.id !== it.id && o.p === it.p && hung(o) && test(layerOf(o)) && Math.abs(o.x - it.x) < 0.5 && Math.abs(o.z - it.z) < 0.5);
const liftOf = it => layerOf(it) > 1 && nearCloth(it, n => n < layerOf(it)) ? 0.016 : 0;
function underOf(it) {
  const p = byId(it.p), [ox, oz] = TURN[(4 - p.r) % 4](it.x - p.x, it.z - p.z), a = area(p), m = defOf(p).top < 0.25 ? 0.5 : 0.055, W = S.w / 2 - 0.012, D = S.d / 2 - 0.012, back = TURN[(4 - it.r) % 4];
  const [x0, z0] = back(Math.max(a[0] - m, -W) - it.x, Math.max(a[2] - m, -D) - it.z), [x1, z1] = back(Math.min(a[1] + m, W) - it.x, Math.min(a[3] + m, D) - it.z);
  const lift = liftOf(it), get = underCloth(p.pose ? p.t + '.' + p.pose : p.t, (g, def) => def.build(kitFor(g, def, { pose: p.pose })), ox, oz, (it.r - p.r + 4) % 4, topAt(p, it), [Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
  return () => { const u = get(); return { ...u, lift, key: u.key + '/' + lift }; };
}
const clothKey = it => { if (!hung(it)) return 'floor'; const p = byId(it.p), a = area(p), r = v => v.toFixed(2); return [p.id, p.pose, r(it.x - p.x), r(it.z - p.z), it.r, p.r, r(Math.min(0.51, a[0] + S.w / 2)), r(Math.min(0.51, S.w / 2 - a[1])), r(Math.min(0.51, a[2] + S.d / 2)), r(Math.min(0.51, S.d / 2 - a[3])), liftOf(it)].join(); };
let clothTimer = 0;
const reshape = () => { clearTimeout(clothTimer); clothTimer = setTimeout(() => S.items.forEach(i => { if (defOf(i).over && views.get(i.id)?.userData.cloth !== clothKey(i)) buildView(i); }), 110); };
// かけた布の上に置いた物は、布の厚みだけ持ち上げる
const onCloth = it => defOf(it).over ? 0 : nearCloth(it, n => n > 1) ? 0.03 : nearCloth(it, n => n === 1) ? 0.014 : 0;
// 同じ素材の部品を1つの形にまとめる(描く回数を減らして軽くする)
function fuse(g) {
  g.updateMatrixWorld(true); const sets = new Map(), own = [];
  g.traverse(o => { if (o.isMesh && o.visible) { const k = o.material.uuid + o.castShadow + o.receiveShadow; sets.get(k)?.push(o) || sets.set(k, [o]); } });
  for (const list of sets.values()) {
    if (list.length < 2) continue; let nv = 0, ni = 0; for (const { geometry: q } of list) { nv += q.attributes.position.count; ni += q.index ? q.index.count : q.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let a = 0, b = 0;
    for (const o of list) {
      const { position: p, normal: n, uv } = o.geometry.attributes, idx = o.geometry.index; nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3); U[(a + i) * 2] = uv.getX(i); U[(a + i) * 2 + 1] = uv.getY(i); }
      const c = idx ? idx.count : p.count; for (let i = 0; i < c; i++) I[b + i] = a + (idx ? idx.getX(i) : i); a += p.count; b += c; o.parent.remove(o);
    }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.BufferAttribute(U, 2)); q.setIndex(new THREE.BufferAttribute(I, 1));
    const m = new THREE.Mesh(q, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; g.add(m); own.push(q);
  }
  g.userData.own = own;
}
function dropView(g) { if (!g) return; furniture.remove(g); g.userData.own?.forEach(q => q.dispose()); dropPics(g); }
function buildView(it) {
  dropView(views.get(it.id));
  const g = new THREE.Group(), def = defOf(it); def.build(kitFor(g, def, it)); if (!def.vent && Suri.on(it, def)) Suri.frost(g); const inner = Kabe.inner(it); if (inner) Kabe.inside(g); const cut = imgUV(g), lone = inner ? g.children.filter(o => o.userData.lone) : []; lone.forEach(o => g.remove(o)); fuse(g); g.userData.own = [...g.userData.own || [], ...cut]; g.userData.inner = inner; if (inner) g.userData.own.push(...Kabe.back(g)); // 仕切り壁の窓とドアは、裏からも見える
  for (const o of lone) { fuse(o); g.userData.own.push(...o.userData.own); g.add(o); } // 1組しかない物(クローゼットの戸)
 
  if (def.hit) { const m = new THREE.Mesh(roundBox(def.w, def.h, def.d, 0), paint('#000000')); m.position.y = def.ceil ? -lenOf(it) - def.h / 2 : def.h / 2; m.visible = false; g.add(m); }
  g.userData.id = it.id; g.userData.hang = Kake.key(it); g.userData.worn = Kake.worn(it).join(); if (def.eave) g.userData.free = Eave.free(it); if (def.ita) g.userData.ita = Ita.key(it); if (def.pane) g.userData.pane = Taka.key(it); if (def.vlen) g.userData.vine = Tsuru.key(it); if (def.grip) g.userData.hold = Stick.hold(it); if (def.over) g.userData.cloth = clothKey(it); views.set(it.id, g); furniture.add(g); placeView(it);
}
function placeView(it) {
  const g = views.get(it.id), def = defOf(it); if (!g) return; if (g.userData.hang !== Kake.key(it)) return buildView(it); // かけたか、はずした
  if (def.grip && g.userData.hold !== Stick.hold(it)) return buildView(it); // 掛ける棒の太さが変わった
  if (def.wall && !!g.userData.inner !== Kabe.inner(it)) return buildView(it); // 部屋の壁と仕切り壁の間を移った
  if (def.ita && g.userData.ita !== Ita.key(it)) return buildView(it); // カウンター板の大きさか、脚の長さが変わった
  if (def.pane && g.userData.pane !== Taka.key(it)) return buildView(it); // となりの窓と、つながったか離れた
  if (def.vlen && g.userData.vine !== Tsuru.key(it)) return buildView(it); // 置いた所のふちや、絡めた相手の形が変わった
  if (def.eave && g.userData.free !== Eave.free(it)) return buildView(it); // 吊戸棚が、壁に付いたか離れた
  if (it.on || Kabe.isFace(it.wall)) { const f = frameOf(it); g.position.set(f.x, f.y, f.z); g.rotation.y = f.r * Math.PI / 2; } // 家具に付けた物(stick.js)
  else if (def.wall) {
    const { wall: n, u, y } = it;
    g.position.set(n === 'w' ? -S.w / 2 : n === 'e' ? S.w / 2 : u, y, n === 'n' ? -S.d / 2 : n === 's' ? S.d / 2 : u);
    g.rotation.y = { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[n];
  } else {
    const parent = it.p && byId(it.p);
    g.position.set(it.x, def.ceil ? WALL_H : parent ? baseOf(it) : def.rug ? 0.003 + S.items.filter(i => defOf(i).rug).indexOf(it) * 0.006 : 0, it.z);
    if (def.reach) { const [x, z] = TURN[it.r](0, reachOf(it) || 0); g.position.x += x; g.position.z += z; }
    g.rotation.y = it.r * Math.PI / 2; if (def.over && g.userData.cloth !== clothKey(it)) reshape(); Stick.follow(it); if (def.kabe) Kabe.follow(it);
  }
  if (def.wall && !it.on) Stick.follow(it); // 壁のコートかけにかけた服
  if (def.ita) Ita.refresh(it); if (def.pane) Taka.refresh(it); redraw();
}
function pop(it) { if (!CALM) anims.set(it.id, performance.now()); redraw(); }
function rebuild() {
  countItems();
  views.forEach(dropView); views.clear(); anims.clear();
  builtOff = roomOff(); thumbLook(); buildRoom(); S.items.forEach(buildView); touchUp(); setTime(); Ita.know(); Taka.know(); Yuka.know();
  if (selected && !byId(selected)) selected = null;
  keepView(); showCard();
}

// ---------- 置けるかどうか ----------
// 家具にかけた布は、家具からはみ出して垂れるので、真ん中だけを場所として数える
const CORE = { w: 0.32, d: 0.26 }, size = it => { const d = it.p && defOf(it).over ? CORE : defOf(it); return it.r % 2 ? [d.d, d.w] : [d.w, d.d]; };
const area = it => { const [w, d] = size(it); return [it.x - w / 2, it.x + w / 2, it.z - d / 2, it.z + d / 2]; };
const hits = (a, b, e = 0.012) => a[0] < b[1] - e && b[0] < a[1] - e && a[2] < b[3] - e && b[2] < a[3] - e;
const inside = (x, z, a) => x > a[0] && x < a[1] && z > a[2] && z < a[3];
const tucked = (a, b) => TUCK[a.t]?.includes(b.t) && !defOf(b).shut && !inside(a.x, a.z, area(b)) && (!defOf(b).knee || TURN[(4 - b.r) % 4](a.x - b.x, a.z - b.z)[1] > defOf(b).d / 2 - 0.001); // knee: 前からだけ入れられる
const wallArea = it => { const d = defOf(it); return [it.u - d.w / 2, it.u + d.w / 2, it.y - d.h / 2, it.y + d.h / 2]; };
// 上に乗っている物。クッションの上の猫のように、重なっていれば全部
const kids = it => S.items.filter(i => i.p === it.id).flatMap(i => defOf(i).pad ? [i, ...kids(i)] : [i]);
// 物の置いてある場所と向き。壁に付けた物も、床の物と同じ形で返す
const frameOf = p => p.on ? Stick.frame(p) : Kabe.isFace(p.wall) ? Kabe.frame(p) : p.wall ? { x: p.wall === 'w' ? -S.w / 2 : p.wall === 'e' ? S.w / 2 : p.u, z: p.wall === 'n' ? -S.d / 2 : p.wall === 's' ? S.d / 2 : p.u, y: p.y, r: { n: 0, w: 1, s: 2, e: 3 }[p.wall] } : { x: p.x, z: p.z, y: 0, r: p.r };
// it が was から動いたとき、上の物を一緒に連れていく
function carry(it, was) {
  const now = frameOf(it), t = (now.r - was.r + 4) % 4;
  for (const k of kids(it)) { let x = k.x - was.x, z = k.z - was.z; for (let i = 0; i < t; i++) [x, z] = [z, -x]; k.x = now.x + x; k.z = now.z + z; k.r = (k.r + t) % 4; }
}
// キャットタワーのように段がある物は、it.s が何段目かを表す
const seatsOf = p => defOf(p).steps ? defOf(p).steps.map((_, i) => i) : [0];
const seat = (it, p, s) => { it.p = p; if (s) it.s = s; else delete it.s; };
// 上に物を置ける範囲。ソファや椅子は座面だけ
const deckOf = (p, s = 0) => {
  const k = defOf(p).steps?.[s] || defOf(p).deck; if (!k) return area(p);
  const f = frameOf(p), [w, d, x, z] = k, [cx, cz] = [[x, z], [z, -x], [-x, -z], [-z, x]][f.r], [hw, hd] = f.r % 2 ? [d / 2, w / 2] : [w / 2, d / 2]; return [f.x + cx - hw, f.x + cx + hw, f.z + cz - hd, f.z + cz + hd];
};
const topAt = (p, it) => { const d = defOf(p); if (d.nest && defOf(it).boxy) return 0.008; if (d.pad) return baseOf(p) + d.top; if (d.steps) return frameOf(p).y + d.steps[it.s || 0][4]; const X = it.x - p.x, Z = it.z - p.z; if (d.hob && Math.abs([X, -Z, -X, Z][p.r] - d.hob[0]) <= d.hob[2] / 2 && Math.abs([Z, X, -Z, -X][p.r] - d.hob[1]) <= d.hob[3] / 2) return d.hob[4]; if (d.dip) { const [x, z, w, l, y] = d.dip, r = Math.max(defOf(it).w, defOf(it).d) / 2; if (Math.abs([X, -Z, -X, Z][p.r] - x) + r <= w / 2 && Math.abs([Z, X, -Z, -X][p.r] - z) + r <= l / 2) return y; } return d.pillow && [Z, X, -Z, -X][p.r] < d.pillow[0] ? d.pillow[1] : d.top; }; // ベッドの枕の上だけ少し高い
const baseOf = it => it.p ? topAt(byId(it.p), it) + onCloth(it) : 0; // 置いてある高さ。pad(クッション)は、家具の上でも、さらに物を乗せられる
const tipOf = it => (it.p ? topAt(byId(it.p), it) : 0) + defOf(it).h; // 物のいちばん上の高さ
const over = it => defOf(it).cat || defOf(it).cozy ? 0.05 : 0.01; // 猫は、しっぽや足が少しはみ出してもよい

const LOFT = { defOf, area, hits, tipOf, kids, byId, TURN, TUCK };
// 箱(nest: hako.js)と猫。箱に収まるポーズの猫(STAYS)はそのまま入り、箱の真ん中に座る。長いポーズの猫は「ひょっこり」になる。出したら、前のポーズにもどる
const Nest = {
  STAYS: { sit: -0.01, loaf: -0.014, curl: -0.04, nozoki: 0.035 }, // 箱の真ん中から、猫の前へずらす長さ
  of: it => { const p = it.p && defOf(it).cat && byId(it.p); return p && defOf(p).nest ? p : null; },
  free: (p, it) => !S.items.some(o => o.p === p.id && o.id !== it.id && defOf(o).cat),
  enter(it, p) { if (!Object.hasOwn(Nest.STAYS, it.pose)) it.pose = 'nozoki'; it.r = p.r; },
  snug(it) { const p = Nest.of(it), far = p && Nest.STAYS[it.pose]; if (!p || far === undefined) return false; if (defOf(it).boxy && (it.r - p.r) % 2) it.r = p.r; const b = deckOf(p), [x, z] = TURN[it.r](0, far); it.x = (b[0] + b[1]) / 2 + x; it.z = (b[2] + b[3]) / 2 + z; return true; },
  drag(it, from) { // つかんで動かしているとき。from: つかむ前の猫
    const p = Nest.of(it), was = it.pose, home = from.p && byId(from.p); if (p && p === home) { it.pose = from.pose; it.r = from.r; } else if (p) { it.pose = from.pose; Nest.enter(it, p); } else { it.pose = home && defOf(home).nest && CAT_FORMS[from.pose].boxy ? 'sit' : from.pose; it.r = from.r; } if (it.pose !== was) buildView(it); },
};
// ロフト下のベッドと、2段ベッド(nidan.js)
const Nidan = makeNidan({ get S() { return S; }, get selected() { return selected; }, defOf, kids, carry, frameOf, TURN, fits: it => fits(it), keepIn: it => keepIn(it), placeView: it => placeView(it) });
function fits(it) {
  const def = defOf(it), e = 0.01; if (def.ita ? !Ita.clear(it) : !def.wall && !def.ceil && !def.rug && Ita.blocks(it)) return false; // カウンター板と、床や家具の上の物
  if (it.on) return Stick.fits(it); if (Kabe.isFace(it.wall)) return Kabe.fitsOn(it);
  if (def.wall) {
    const a = wallArea(it), L = wallLen(it.wall) / 2;
    return a[0] >= -L - e && a[1] <= L + e && a[2] >= -e && a[3] <= WALL_H + e && !S.items.some(o => o !== it && o.id !== it.id && o.wall === it.wall && !Taka.pair(it, o) && hits(a, wallArea(o))) && Taka.clear(it) && Kabe.freeOn(it);
  }
  const a = area(it);
  if (a[0] < -S.w / 2 - e || a[1] > S.w / 2 + e || a[2] < -S.d / 2 - e || a[3] > S.d / 2 + e) return false;
  if (it.p) {
    const p = byId(it.p), b = deckOf(p, it.s), q = over(it) + 1e-6, room = defOf(p).steps?.[it.s || 0][5] ?? defOf(p).head; if (def.h > room || topAt(p, it) + def.h > WALL_H) return false; if (a[0] < b[0] - q || a[1] > b[1] + q || a[2] < b[2] - q || a[3] > b[3] + q) return false;
    if (!loftRoom(it, S, LOFT)) return false; // ロフトベッドの下の家具に乗せた物(loft.js)
    const under = defOf(p).pad && p.p ? byId(p.p) : p; if (defOf(under).deck && !def.over && S.items.some(o => defOf(o).top && tucked(under, o) && hits(a, area(o)) && topAt(p, it) + def.h > defOf(o).top - 0.06)) return false; // 机に入れた椅子の上
  }
  if (def.kabe && !Kabe.ok(it)) return false; // 仕切り壁に付いた物や、当たる先の窓
  if (def.rug) return true; if (!armClear(it, S, { defOf, area, hits, lowOf, tipOf, TURN })) return false; // アーチランプの頭(oomono.js)
  // 吊るした物は、下まで届いているときだけ床の物とぶつかる
  if (def.ceil) return !S.items.some(o => o.id !== it.id && !defOf(o).wall && !defOf(o).rug && hits(a, area(o)) && (defOf(o).ceil || !def.veil && tipOf(o) > lowOf(it))); // veil: ベッドにかぶせる天蓋
  if (S.items.some(o => defOf(o).ceil && !defOf(o).veil && tipOf(it) > lowOf(o) && hits(a, area(o)))) return false;
  return !S.items.some(o => o.id !== it.id && !(def.kabe && defOf(o).kabe) && !defOf(o).wall && !defOf(o).rug && !defOf(o).ceil && (o.p || 0) === (it.p || 0) && (o.s || 0) === (it.s || 0) && (!it.p || layerOf(o) === layerOf(it)) && hits(a, area(o)) && !tucked(it, o) && !tucked(o, it) && !loftUnder(it, o, LOFT) && !loftUnder(o, it, LOFT));
}
function keepIn(it) { if (it.on) return Stick.keep(it); if (Nest.snug(it)) return;
  if (defOf(it).wall) {
    const d = defOf(it), L = wallLen(it.wall) / 2;
    it.u = clamp(it.u, Math.min(0, -L + d.w / 2), Math.max(0, L - d.w / 2)); it.y = d.onFloor ? d.y : clamp(it.y, d.h / 2, WALL_H - d.h / 2);
  } else {
    const [w, d] = size(it), q = over(it) - 0.01, room = [-S.w / 2, S.w / 2, -S.d / 2, S.d / 2], b = it.p ? deckOf(byId(it.p), it.s).map((v, i) => i % 2 ? Math.min(v + q, room[i]) : Math.max(v - q, room[i])) : room;
    it.x = clamp(it.x, b[0] + w / 2, Math.max(b[0] + w / 2, b[1] - w / 2)); it.z = clamp(it.z, b[2] + d / 2, Math.max(b[2] + d / 2, b[3] - d / 2));
  }
}
const canHold = (parent, it, s = 0) => { const { top, steps } = defOf(parent); if (defOf(parent).nest && defOf(it).cat) return Nest.free(parent, it); if (!(top || steps) || parent.id === it.id || defOf(it).reach || defOf(it).stands || s && !steps?.[s] || (defOf(parent).bunk || defOf(parent).shelves) && defOf(it).over || steps && defOf(it).cozy && !steps[s][6] || defOf(parent).pad && (defOf(it).pad || defOf(it).over) || defOf(parent).head && defOf(it).cozy || defOf(it).h > (steps?.[s][5] ?? defOf(parent).head)) return false; const [w, d] = defOf(it).over ? [0.32, 0.32] : size(it), a = deckOf(parent, s), q = over(it) * 2; return w <= a[1] - a[0] + q && d <= a[3] - a[2] + q; };
const fitsAll = it => fits(it) && kids(it).every(fits) && Ita.riders(it) && Nidan.ok(it);

// 爪とぎの猫。手の先から、すぐ前にある家具や壁の表面までの距離を測る。前に何もなければ null
const clawRay = new THREE.Raycaster();
function reachOf(it) {
  const [fx, fz] = TURN[it.r](0, 1), [sx, sz] = TURN[it.r](1, 0), front = defOf(it).d / 2, n = fx ? fx > 0 ? 'e' : 'w' : fz > 0 ? 's' : 'n', wall = (fx ? S.w : S.d) / 2 - (it.x * fx + it.z * fz) - front, near = wall < 0.03;
  const xs = [-0.01, 0.03].flatMap(k => [-0.04, 0.04].map(s => [it.x + fx * (front + k) + sx * s, it.z + fz * (front + k) + sz * s])), strip = [Math.min(...xs.map(p => p[0])), Math.max(...xs.map(p => p[0])), Math.min(...xs.map(p => p[1])), Math.max(...xs.map(p => p[1]))];
  const list = S.items.filter(o => o.id !== it.id && !o.p && (o.wall ? near && o.wall === n : !defOf(o).cat && !defOf(o).rug && !defOf(o).ceil && hits(strip, area(o), -0.002))).map(o => views.get(o.id)).filter(Boolean); list.forEach(v => v.updateMatrixWorld(true));
  const gaps = [-0.032, 0.032].map(s => { clawRay.set(new THREE.Vector3(it.x + sx * s, 0.44, it.z + sz * s), new THREE.Vector3(fx, 0, fz)); clawRay.far = front + 0.24; const h = clawRay.intersectObjects(list, true).find(q => q.object.visible); return h ? h.distance - front : near ? wall : null; });
  return gaps.includes(null) || Math.abs(gaps[0] - gaps[1]) > 0.035 ? null : Math.min(...gaps);
}
// 爪とぎできる場所。(x, z) に近い所を選ぶ。any でなければ、つめとぎの柱、ソファ、ほかの家具、壁の順に選びやすくする
function clawSpot(it, x, z, max, any) {
  const d = defOf(it).d / 2, list = [], add = (rank, r, a, posts) => { // a の外側から、向き r で手をかける
    const alongZ = r % 2, [lo, hi] = alongZ ? [a[2], a[3]] : [a[0], a[1]], want = alongZ ? z : x, mid = (lo + hi) / 2, edge = [a[2] - d, a[0] - d, a[3] + d, a[1] + d][r];
    const us = posts || (hi - lo < 0.24 ? [mid] : [clamp(snap(want, 0.0625), lo + 0.1, hi - 0.1), ...any ? [] : [mid, mid + (hi - lo) / 4, mid - (hi - lo) / 4]]);
    for (const u of us) { const p = alongZ ? { x: edge, z: u, r } : { x: u, z: edge, r }, far = Math.hypot(p.x - x, p.z - z); if (far <= max) list.push([far + (any ? 0 : rank), p]); }
  };
  for (const o of S.items) {
    const def = defOf(o); if (o.p || o.wall || def.rug || def.ceil || def.lean || !def.posts && !['rest', 'store', 'desk'].includes(def.group)) continue;
    for (let r = 0; r < 4; r++) add(def.posts ? 0 : def.group === 'rest' ? 1.5 : 3, r, area(o), def.posts?.map(q => { const [px, pz] = TURN[o.r](...q); return r % 2 ? o.z + pz : o.x + px; }));
  }
  const W = S.w / 2, D = S.d / 2; for (const [n, r, a] of [['s', 0, [-W, W, D, D]], ['e', 1, [W, W, -D, D]], ['n', 2, [-W, W, -D, -D]], ['w', 3, [-W, -W, -D, D]]]) if (wallShown(n)) add(5, r, a);
  for (const [, p] of list.sort((a, b) => a[0] - b[0])) { const t = { ...it, ...p }; delete t.p; delete t.s; if (fits(t) && reachOf(t) !== null) return p; }
  return null;
}
// ほかの家具が動いたあと、爪とぎの猫の手を合わせ直す
const touchUp = () => S.items.forEach(i => { if (defOf(i).reach || defOf(i).eave || defOf(i).trail || i.on) placeView(i); });

function findSpot(it) { if (Kake.find(it)) return true; if (defOf(it).eave && (Eave.over(it) || Eave.along(it))) return true; if (defOf(it).kabe) return Kabe.place(it); if (defOf(it).pane) return Taka.place(it); if (defOf(it).stick && Stick.find(it)) return true; if (defOf(it).ita) return Ita.place(it);
  if (defOf(it).reach) { const p = clawSpot(it, it.x, it.z, Infinity); if (p) { Object.assign(it, p); delete it.p; delete it.s; return true; } }
  const def = defOf(it), spots = (a, step) => {
    const list = []; for (let x = a[0]; x <= a[1] + 1e-6; x += step) for (let z = a[2]; z <= a[3] + 1e-6; z += step) list.push([x, z]);
    const cx = (a[0] + a[1]) / 2, cz = (a[2] + a[3]) / 2; return list.sort((p, q) => Math.hypot(p[0] - cx, p[1] - cz) - Math.hypot(q[0] - cx, q[1] - cz));
  };
  if (def.wall) { // ドアは、前に家具がない所を先に探す
    const open = () => { const a = it.u - def.w / 2, b = it.u + def.w / 2, W = S.w / 2, D = S.d / 2, m = 0.5, f = Kabe.isFace(it.wall) ? Kabe.front(it, m) : { n: [a, b, -D, m - D], s: [a, b, D - m, D], w: [-W, m - W, a, b], e: [W - m, W, a, b] }[it.wall]; return !S.items.some(o => !defOf(o).wall && !defOf(o).rug && !defOf(o).kabe && hits(f, area(o))); };
    for (const clear of def.onFloor ? [true, false] : [false]) for (const n of [...Kabe.faces(it), ...['n', 'w', 'e', 's'].filter(wallShown)]) for (const y of def.onFloor ? [def.y] : [def.y, 1.5, 1.25, 1.875, 1, 2.125, 0.75]) for (let i = 0; i < 60; i++) {
      Object.assign(it, { wall: n, y, u: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125 }); if (fits(it) && (!clear || open())) return true;
    }
    return false;
  }
  if (def.veil) for (const o of S.items.filter(o => defOf(o).pillow)) { const [x, z] = TURN[o.r](0, (def.d - defOf(o).d) / 2), r = it.r; Object.assign(it, { x: o.x + x, z: o.z + z, r: o.r }); keepIn(it); if (fits(it)) return true; it.r = r; } // まくらの真上
  if (def.ceil && !def.veil && !def.eave) { // まず机やテーブルの真上、なければ部屋の真ん中から
    for (const o of S.items.filter(o => [...TABLES, ...LOW].includes(o.t))) { it.x = o.x; it.z = o.z; keepIn(it); if (fits(it)) return true; }
  }
  const rack = defOf(byId(selected) || it).shelves ? byId(selected) : byId(byId(selected)?.p), onto = !S.items.includes(it) && !def.cat && rack && defOf(rack).shelves ? rack : null; // 棚だけの棚か、そこにのせた物を選んでいるときに足した小物は、その棚に置く
  const liked = o => o === onto || !!def.likes?.includes(o.t); // likes: 部屋にあれば、まずそこに置く相手
  if (def.small && (!def.low || S.items.some(liked))) { // low: 床から探す
    const soft = o => defOf(o).group === 'rest' || !!defOf(o).deck && !defOf(o).board || !!defOf(o).pad && !defOf(o).hard, liking = o => def.cozy ? soft(o) * 2 + (def.t0 === defOf(o).group) : def.cat ? !!defOf(o).nest * 16 + (!!defOf(o).steps && !defOf(o).split) * 4 + soft(o) * 2 + (defOf(o).group === 'rest') : def.tint || def.sound ? defOf(o).group === 'store' : 0; // board: deck があっても机。猫はキャットタワー、ソファ、ベッドの順に、テレビは棚の上から探す
    const mine = o => !defOf(o).nest || def.cat && (def.boxy || !S.items.includes(it)); // 箱には、新しく足した猫と、箱用のポーズの猫だけが自分から入る
    for (const p of S.items.filter(o => mine(o) && (liked(o) || !def.low && (def.cat && defOf(o).steps && !defOf(o).split ? !o.wall || wallShown(o.wall) : defOf(o).top < 1 && !defOf(o).head && !defOf(o).hard) && (def.cat || def.cozy === soft(o) || !def.cozy && !soft(o)))).sort((a, b) => liked(b) - liked(a) || liking(b) - liking(a)))
      for (const s of defOf(p).shelves ? [...new Set([byId(selected)?.p === p.id ? byId(selected).s || 0 : 2, 2, 3, 1, 4, 0])] : seatsOf(p).sort((a, b) => (defOf(p).steps?.[b][4] || 0) - (defOf(p).steps?.[a][4] || 0))) {
        const r = it.r, pose = it.pose; if (defOf(p).nest) { if (!Nest.free(p, it)) continue; Nest.enter(it, p); } if (p.wall || def.lean || def.turns) it.r = frameOf(p).r; // 壁の段では、部屋のほうを向く。lean: 背もたれに寄りかかる物は、ソファと同じ向き
        if (canHold(p, it, s)) { seat(it, p.id, s); const list = spots(deckOf(p, s), 0.0625), foot = def.over && defOf(p).pillow ? TURN[p.r](0, def.foot || 0.28) : def.lean ? TURN[p.r](-1, -2) : def.low && TURN[p.r](-9, 0); if (foot) list.sort((a, b) => Math.hypot(a[0] - p.x - foot[0], a[1] - p.z - foot[1]) - Math.hypot(b[0] - p.x - foot[0], b[1] - p.z - foot[1])); // ベッドなら足もとにかける。クッションは、背もたれのすみから。靴は、棚の左から
          for (const [x, z] of list) { it.x = x; it.z = z; keepIn(it); if (fits(it)) return true; } } it.r = r; if (defOf(p).nest) it.pose = pose;
      }
    delete it.p; delete it.s; if (def.over && !def.lie) return false; // かける布は、家具がなければ置けない
  } else if (def.small || def.stands) { delete it.p; delete it.s; } // stands: 小物でも、床に立つ形
  if (def.group === 'store' && (!def.split || def.shelves) || def.stands || HUG.includes(it.t) || HUG.includes(it.t + '.' + it.pose)) { // 大きな家具は、見えている壁ぎわから探す
    const r0 = it.r;
    for (const [n, turn] of [['n', 0], ['w', 1], ['e', 3], ['s', 2]]) {
      if (!wallShown(n)) continue; it.r = turn;
      for (let i = 0; i < 60; i++) {
        const u = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125, far = 9; if (Math.abs(u) > wallLen(n) / 2) break;
        it.x = n === 'w' ? -far : n === 'e' ? far : u; it.z = n === 'n' ? -far : n === 's' ? far : u; keepIn(it); if (fits(it)) return true;
      }
    }
    it.r = r0;
  }
  for (let turn = 0; turn < 2; turn++) { for (const [x, z] of spots([-S.w / 2, S.w / 2, -S.d / 2, S.d / 2], 0.125)) { it.x = x; it.z = z; keepIn(it); if (fits(it)) return true; } it.r = (it.r + 1) % 4; }
  return false;
}

// ---------- 操作 ----------
function countItems() { const n = S.items.length, el = $('count'); el.hidden = !ITEM_MAX; $('countnum').textContent = n + '/' + ITEM_MAX; el.classList.toggle('near', n >= ITEM_MAX * 0.9); }
const isFull = () => ITEM_MAX > 0 && S.items.length >= ITEM_MAX && (toast(`置けるのは${ITEM_MAX}個までです。何かしまうと、また置けます`), true);
function commit() { Ita.join(); Taka.join(); Stick.tidy(); for (const i of S.items) if (i.t === 'hrack' && views.get(i.id)?.userData.worn !== Kake.worn(i).join()) buildView(i); // 服をかけた所の、空のハンガーをよける
  countItems(); Yuka.settle(); if (!$('roomset').hidden) drawYuka();
  touchUp();
  if (!$('toastundo').hidden) $('toast').hidden = true; // 古い「もどす」で別の操作を取り消さないように
  history = history.slice(0, cursor + 1).slice(-79); history.push(JSON.stringify(S)); cursor = history.length - 1; buttons(); save(); Ambient.room(S); if (asking) askBeams();
}
function travel(step) {
  if (!history[cursor + step]) return;
  cursor += step; S = JSON.parse(history[cursor]); rebuild(); drawRoomTab(); buttons(); save(); Ambient.room(S);
}
function buttons() { $('undo').disabled = cursor <= 0; $('redo').disabled = cursor >= history.length - 1; }

// 部屋に相手(キッチン)があれば、色と種類をそろえて、すぐ横に置く。横が空いていなければ false
function besideOf(it, mates) {
  const m = S.items.find(i => mates.includes(i.t)); if (!m) return false;
  if (m.t === 'ckitchen') it.pose = 'country'; for (const k of ['c', 'm', 'c2', 'm2']) if (m[k]) it[k] = m[k];
  for (const s of [1, -1]) { const [x, z] = TURN[m.r](s * (defOf(m).w + defOf(it).w) / 2, 0); Object.assign(it, { x: m.x + x, z: m.z + z, r: m.r }); if (fits(it)) return true; }
  it.r = 0; return false;
}
// ベッドがあれば、まくらもとの横に置く。フリルのベッドとは、色もそろえる
function bedsideOf(it) {
  const base = { ...it };
  for (const m of S.items.filter(o => defOf(o).pillow).sort((a, b) => (b.t === 'hbed') - (a.t === 'hbed'))) {
    const b = defOf(m); if (m.t === 'hbed') for (const [to, from] of [['c', 'c2'], ['m', 'm2']]) if (m[from]) it[to] = m[from];
    for (const s of [1, -1]) { const [x, z] = TURN[m.r](s * ((b.w + defOf(it).w) / 2 + 0.03), (defOf(it).d - b.d) / 2); Object.assign(it, { x: m.x + x, z: m.z + z, r: m.r }); if (fits(it)) return true; }
    for (const k in it) delete it[k]; Object.assign(it, base);
  }
  return false;
}
// ベッドがあれば、足元に、ベッドと同じ向きで置く。footside はベッドとのすきま
function footOf(it) {
  const base = { ...it };
  for (const m of S.items.filter(o => KIND_ORDER.rest.ベッド.split(' ').includes(o.t) && !defOf(o).bunk)) { const [x, z] = TURN[m.r](0, (defOf(m).d + defOf(it).d) / 2 + defOf(it).footside); Object.assign(it, { x: m.x + x, z: m.z + z, r: m.r }); if (fits(it)) return true; }
  Object.assign(it, base); return false;
}
// 部屋に相手(ドレッサー、猫足の丸テーブル)があれば、色と形をそろえて、向かい合わせに置く。around の相手は、4つの向きの空いている所
function facingOf(it, mates) {
  const base = { ...it }, put = (to, m, from) => { if (m[from]) it[to] = m[from]; }; let first;
  for (const m of mates.flatMap(t => S.items.filter(i => i.t === t))) {
    const d = defOf(m); if (d.around && d.shut) continue; for (const k in it) delete it[k]; Object.assign(it, base);
    if (d.shut) { it.pose = 'furiru'; put('c', m, 'c3'); put('m', m, 'm3'); } else { put('c', m, 'c'); put('m', m, 'm'); } put('c2', m, 'c2'); put('m2', m, 'm2'); first ||= { ...it };
    for (const q of d.around ? [0, 2, 1, 3] : [0]) for (const o of d.around ? [0.12, 0.2] : d.shut ? [defOf(it).d / 2 + 0.05] : [0.2, 0.3]) { const [x, z] = TURN[(m.r + q) % 4](0, d.d / 2 + o); Object.assign(it, { x: m.x + x, z: m.z + z, r: (m.r + q + 2) % 4 }); if (fits(it)) return true; }
  }
  for (const k in it) delete it[k]; Object.assign(it, first || base, { r: 0 }); return false;
}
// 同じ物が部屋にあれば、色をそろえて、そのすぐ右に並べる(数字の風船)。選んでいる物の横を先に見る。空いていなければ false
function rowOf(it) {
  const m = [byId(selected), ...S.items.filter(i => i.t === it.t).reverse()].find(i => i?.t === it.t), base = { ...it }; if (!m) return false;
  for (const k of ['c', 'm', 'c2', 'm2']) if (m[k]) it[k] = m[k]; if (defOf(m).grow) it.size = m.size || 1; const w = (defOf(m).w + defOf(it).w) / 2;
  if (m.wall) Object.assign(it, { wall: m.wall, y: m.y, u: m.u + (m.wall === 's' || m.wall === 'w' || Kabe.isFace(m.wall) && Kabe.mirrored(m) ? -w : w) });
  else { const [x, z] = TURN[m.r](w, 0); Object.assign(it, { x: m.x + x, z: m.z + z, r: m.r }); delete it.p; delete it.s; if (m.p) it.p = m.p; if (m.s) it.s = m.s; }
  const want = { ...it }; keepIn(it); if (['x', 'z', 'u', 'y'].every(k => want[k] === undefined || Math.abs(want[k] - it[k]) < 0.001) && fits(it)) return true;
  const look = { c: it.c, m: it.m, c2: it.c2, m2: it.m2, size: it.size }; for (const k in it) delete it[k]; Object.assign(it, base); for (const k in look) if (look[k]) it[k] = look[k]; delete it.p; delete it.s; return false;
}
// 大きさを変えられる物(grow: [最小, 最大, はじめ])。it.size は倍率。横にくっついて並んでいる同じ物は、まとめて同じ大きさになる
const grownDefs = {}, grown = it => { const d = FORMS[it.t]?.[it.pose] || CATALOG[it.t], s = it.size || 1; return s === 1 ? d : grownDefs[[it.t, it.pose, s].join()] ||= { ...d, w: d.w * s, h: d.h * s, d: d.d * s }; };
const Grow = {
  hold: null,
  // 左から順に、横にくっついて並んでいる物
  row(it) {
    const f = frameOf(it), [tx, tz] = TURN[f.r](1, 0), at = o => { const q = frameOf(o); return [(q.x - f.x) * tx + (q.z - f.z) * tz, Math.abs((q.x - f.x) * tz - (q.z - f.z) * tx), q.r]; };
    const all = S.items.filter(o => o.t === it.t && o.wall === it.wall && o.p === it.p && (o.s || 0) === (it.s || 0) && (o.size || 1) === (it.size || 1) && Math.abs((o.y || 0) - (it.y || 0)) < 0.01).map(o => [o, ...at(o)]).filter(e => e[2] < 0.01 && e[3] === f.r).sort((a, b) => a[1] - b[1]), w = defOf(it).w;
    let a = all.findIndex(e => e[0] === it), b = a; while (a > 0 && all[a][1] - all[a - 1][1] < w + 0.02) a--; while (b < all.length - 1 && all[b + 1][1] - all[b][1] < w + 0.02) b++;
    return all.slice(a, b + 1).map(e => e[0]);
  },
  // 並びのまん中を動かさずに大きさを変える。入らなければ、少しずらしてさがし、それでもだめなら入る大きさまで
  to(it, want) {
    const [min, max] = defOf(it).grow; if (Grow.hold?.id !== it.id) { const l = Grow.row(it); Grow.hold = { id: it.id, list: l, was: l.map(o => ({ ...o })), size: it.size || 1 }; }
    const { list, was, size } = Grow.hold, n = list.length, r = frameOf(was[0]).r, [tx, tz] = TURN[r](1, 0), [nx, nz] = TURN[r](0, 1), mid = (was[0].wall ? 'u' : 'x') === 'u' ? { u: (was[0].u + was[n - 1].u) / 2 } : { x: (was[0].x + was[n - 1].x) / 2, z: (was[0].z + was[n - 1].z) / 2 }, way = n > 1 && was[0].wall ? Math.sign(was[n - 1].u - was[0].u) : 1, wall = !!was[0].wall;
    const seat = (s, a, b) => { list.forEach((o, i) => { o.size = s; const q = (i - (n - 1) / 2) * defOf(o).w + a; if (wall) { o.u = +(mid.u + way * q).toFixed(4); o.y = +(was[i].y + b).toFixed(4); } else { o.x = +(mid.x + tx * q + nx * b).toFixed(4); o.z = +(mid.z + tz * q + nz * b).toFixed(4); } }); return list.every(o => { const x = { ...o }; keepIn(x); return ['x', 'z', 'u', 'y'].every(k => o[k] === undefined || Math.abs(x[k] - o[k]) < 0.001) && (!o.p || canHold(byId(o.p), o, o.s)) && fits(o); }); };
    const G = 0.0625, near = []; for (let i = -20; i <= 20; i++) for (let j = -12; j <= 12; j++) near.push([i * G, j * G]); near.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
    want = clamp(Math.round(want * 4) / 4, min, max); for (let s = want; ; s += s > size ? -0.25 : 0.25) { if (Math.abs(s - size) < 0.01) break; if (near.some(([a, b]) => seat(s, a, b))) return list; if (s === size) break; }
    list.forEach((o, i) => { for (const k in o) delete o[k]; Object.assign(o, was[i]); }); return list;
  },
  say(it) { const s = Math.round((it.size || 1) * 40) + 'cm'; $('grow').nextElementSibling.textContent = s; $('grow').setAttribute('aria-valuetext', s); },
  draw(it) { const [min, max] = defOf(it).grow; Object.assign($('grow'), { min, max, value: it.size || 1 }); Grow.say(it); },
};
// 種類を変えて大きさや向きが変わった家具の、上に乗っている物を置きなおす
function reseat(it, old) {
  const q = (it.r - old.r + 4) % 4;
  for (const k of S.items.filter(i => i.p === it.id)) {
    const x0 = k.x, z0 = k.z, up = kids(k); let x = k.x - old.x, z = k.z - old.z; for (let i = 0; i < q; i++) [x, z] = [z, -x];
    k.x = it.x + x; k.z = it.z + z; k.r = (k.r + q) % 4; const ok = canHold(it, k, k.s) && (keepIn(k), fits(k)); if (!ok && !findSpot(k)) return false; for (const u of up) { u.x += k.x - x0; u.z += k.z - z0; }
  }
  return true;
}
function addItem(t, pose) { // pose: テーマで選んだ一覧の画像に写っていた種類(か柄)。そのまま置く
  if (isFull()) return;
  const def = CATALOG[t], pat = def.pats?.[pose] && pose; if (pat) pose = undefined; const it = { id: S.next, t, c: firstColor(pose ? FORMS[t][pose] : def, REAL) };
  if (!def.wall) it.r = 0; if (def.light || def.glows) it.lit = true; if (def.ceil && !def.flush) it.len = def.len; if (def.slide) it.open = def.slide; if (def.vlen) it.len = def.vlen[2]; if (def.grow) it.size = def.grow[2]; if (def.pane) it.len = def.w; if (def.cat) Object.assign(it, { pose: 'sit', coat: 'kiji' }); if (def.flat) { it.pose = firstForm(def); if (!findSpot(it)) it.pose = def.flat; } else if (def.forms && !def.forms.heap) it.pose = firstForm(def); else if (def.forms) { it.pose = 'drape'; if (!findSpot(it)) it.pose = 'heap'; } if (pose) it.pose = pose; if (pat) it.pat = pat; if (defOf(it).light) it.lit ??= true; if (def.ita) Object.assign(it, { len: def.w, dep: def.d, y: def.y });
  if (def.veil && S.items.some(o => defOf(o).pillow && defOf(o).w > 1.3)) it.pose = 'futari';
  const near = (def.nidan || t === 'oloft') && Nidan.add(it) || def.sink && Furo.join(it, pose, { S, defOf, fits }) || def.overSink && Furo.over(it, pose, { S, defOf, fits, wallShown }) || def.eave && Eave.join(it, pose) || def.bedside && bedsideOf(it) || def.footside && footOf(it) || def.beside && besideOf(it, pose ? [pose === 'country' ? 'ckitchen' : 'kitchen'] : def.beside) || def.facing && facingOf(it, def.facing) || def.row && rowOf(it); if (!near && !it.p && !findSpot(it)) return toast(def.wall ? '壁に空きがありません' : '置ける場所がありません。何か動かすか、部屋を広げてください');
  if (def.ita && it.on && !pose) it.pose = 'ashi'; // 家具から張り出すときは、脚で受ける形にする
  S.next++; S.items.push(it); claim(it); buildView(it); pop(it); setLamps(); fold(true); select(it.id); commit(); find(it); if (def.over) reshape(); darkNote(it);
  if (it.lit && !litNow(it)) toast(TIMES[S.time].name + 'は部屋の明かりを消しています');
}
function turnItem(it) {
  if (defOf(it).boxy && Nest.of(it)) { it.r = (it.r + 2) % 4; keepIn(it); placeView(it); pop(it); return commit(); } // 箱の中では、前と後ろだけ
  if (Nidan.flip(it)) { pop(it); showCard(); return commit(); } // ロフトベッドの下では、頭と足を入れかえる
  const before = JSON.stringify(S), list = [it, ...kids(it)], ride = Kabe.ride(it), rideOn = Ita.ride(it), rideUnder = Nidan.ride(it);
  list.forEach(k => { const x = k.x - it.x, z = k.z - it.z; k.x = it.x + z; k.z = it.z - x; k.r = (k.r + 1) % 4; });
  const x0 = it.x, z0 = it.z; keepIn(it); list.slice(1).forEach(k => { k.x += it.x - x0; k.z += it.z - z0; }); ride(); rideOn(); rideUnder();
  if (!list.every(fits) || !Ita.riders(it) || !Nidan.ok(it)) { S = JSON.parse(before); return toast('ここでは回せません。少し動かしてから試してください'); }
  list.forEach(k => { placeView(k); }); Nidan.show(it); pop(it); setLamps(); showCard(); commit();
}
function copyItem(it) {
  const n = { ...it, id: S.next }; if (defOf(it).boxy && Nest.of(it)) n.pose = 'sit'; delete n.p; delete n.s;
  if (isFull()) return;
  if (!(defOf(n).row && rowOf(n)) && !findSpot(n)) return toast('コピーを置ける場所がありません');
  S.next++; S.items.push(n); claim(n); buildView(n); pop(n); setLamps(); select(n.id); commit(); find(n); darkNote(n);
}
function removeItem(it) {
  const gone = [it, ...kids(it)], up = gone.length; const onWall = Kabe.of(it).flatMap(i => [i, ...kids(i)]); gone.push(...Stick.of(gone), ...onWall, ...Stick.of(onWall)); // 横に付けた物も一緒に
  S.items = S.items.filter(i => !gone.includes(i)); gone.forEach(i => { dropView(views.get(i.id)); views.delete(i.id); });
  S.items.forEach(placeView); select(null); setLamps(); commit();
  toast(gone.length > up ? `${defOf(it).name}と付けた物をしまいました` : up > 1 ? `${defOf(it).name}と上の小物をしまいました` : `${defOf(it).name}をしまいました`, true);
}
function nudge(it, dx, dz) {
  if (Kake.is(it)) { if (Kake.step(it, dx, dz)) { placeView(it); showCard(); commit(); } return; }
  const def = defOf(it), old = { ...it }, ks = kids(it), was = frameOf(it), step = def.small || def.eave || def.ita ? 0.0625 : 0.125;
  const ride = Kabe.ride(it), rideOn = Ita.ride(it), rideUnder = Nidan.ride(it); if (def.wall) { it.u += (it.wall === 's' || it.wall === 'w' || Kabe.isFace(it.wall) && Kabe.mirrored(it) ? -dx : dx) * step; it.y -= dz * step; }
  else { // 画面で見た上下左右に合わせる
    const q = Math.round(cam.az / (Math.PI / 2)), a = q * Math.PI / 2;
    it.x += Math.round(dx * Math.cos(a) + dz * Math.sin(a)) * step; it.z += Math.round(dz * Math.cos(a) - dx * Math.sin(a)) * step;
  }
  Kabe.snug(it); keepIn(it); carry(it, was); ride(); rideOn(); rideUnder(); if (!fitsAll(it)) { const now = frameOf(it), back = Kabe.ride(it), backOn = Ita.ride(it), backUnder = Nidan.ride(it); Object.assign(it, old); carry(it, now); back(); backOn(); backUnder(); return; }
  Nidan.show(it);
  ks.forEach(placeView);
  placeView(it); setLamps(); showCard(); commit();
}

let part = 0; // 0:本体 1:もう一つの部分 2:中身 3:写真
const isScreen = def => !!def.screen;
const flipCard = g => $('card').classList.toggle('flip', (g.position.clone().project(camera).x + 1) / 2 * stage.clientWidth > stage.clientWidth - 420);
function select(id) {
  if (id) Ambient.close();
  if (id !== selected) {
    part = id && defOf(byId(id)).photo ? 3 : id && defOf(byId(id)).mixes ? 2 : 0; dropArmed = false; if (texOpen === 'item') texOpen = ''; const g = id && views.get(id); // 右のほうの物を選んだら、隠れないようにカードを左に出す
    if (g) flipCard(g);
  }
  if (id !== selected) $('card').scrollTop = 0;
  selected = id; showCard(); if (id) $('hint').hidden = true;
}
function showCard() {
  const it = selected && byId(selected), card = $('card'); card.hidden = !it; mark.visible = !!it; redraw(); if (!it) return;
  const def = defOf(it); if (part && ![0, def.two, def.fill, def.photo, def.three, isLamp(def)][part]) part = 0; // 種類を変えて、選んでいた部分がなくなったとき
  $('cardname').textContent = def.name; $('turn').hidden = !!def.wall; $('lamp').hidden = !def.light && !def.glows; $('lamp').textContent = litNow(it) ? '消す' : 'つける';
  $('beam').hidden = !PICKLIT || !def.light || !litNow(it); if (!$('beam').hidden) $('beam').innerHTML = [['1', '部屋を照らす'], ['', '光って見えるだけ']].map(([k, n]) => `<button class="chip" data-beam="${k}" aria-pressed="${!dark.has(it.id) === !!k}">${n}</button>`).join('');
  $('hangwrap').hidden = !def.ceil || !!def.flush; if (!$('hangwrap').hidden) Object.assign($('hang'), { min: -longest(def), max: -shortest(def), value: -lenOf(it) });
  $('openwrap').hidden = !def.slide; $('open').value = openOf(it); $('open2wrap').hidden = !def.slide2; $('open2').value = it.open2 || 0; $('outside').hidden = !seeOut(it) || !!def.deep || Kabe.isFace(it.wall); $('spanwrap').hidden = !def.kabe && !def.pane; if (def.kabe || def.pane) Object.assign($('span'), { max: (def.pane ? Taka : Kabe).longest(it), value: it.len }); $('itawrap').hidden = !def.ita; if (def.ita) drawIta(it, true); $('vinewrap').hidden = !def.vlen; if (def.vlen) { $('vinewrap').firstChild.data = def.long || 'つるの長さ'; const [min, max] = Tsuru.range(it); Object.assign($('vine'), { min, max, value: Tsuru.lenOf(it) }); sayVine(it); } $('growwrap').hidden = !def.grow; if (def.grow) Grow.draw(it); drawPhotoCard(it);
  const texOn = drawTex('item'); $('kinds').hidden = texOn || !!def.kabe || !!def.dyed || !!def.plainColor || part === 2 || part === 3 || part === 5 || !!def.cat; $('colors').hidden = texOn || !!def.kabe || part === 3 || !!def.cat; $('catcard').hidden = !def.cat; if (def.cat) drawCatCard(it);
  $('forms').hidden = !def.forms; if (def.forms) $('forms').setAttribute('aria-label', def.forms.heap ? '置き方' : '種類'); if (def.forms) $('forms').innerHTML = Object.entries(def.forms).sort(([a], [b]) => REAL ? (a === 'kawaii') - (b === 'kawaii') : 0).map(([k, [n]]) => `<button class="chip" data-pose="${k}" aria-pressed="${it.pose === k}">${n}</button>`).join('');
  if (def.kabe) { $('forms').hidden = false; $('forms').setAttribute('aria-label', '見え方'); $('forms').innerHTML = Kabe.chips(); }
  const hoods = def.eave && Eave.chips(it); $('pats').hidden = !def.pats && !hoods; $('pats').setAttribute('aria-label', def.hows ? '置き方' : '柄'); if (def.pats) $('pats').innerHTML = Object.entries(def.pats).map(([k, [n]], i) => `<button class="chip" data-pat="${k}" aria-pressed="${it.pat ? it.pat === k : !i}">${n}</button>`).join('');
  if (hoods) { $('pats').setAttribute('aria-label', 'フラット換気扇'); $('pats').innerHTML = hoods.map(([k, n]) => `<button class="chip" data-hood="${k}" aria-pressed="${(it.hood || '') === k}">${n}</button>`).join(''); }
  if (Suri.can(def) && seeOut(it)) { $('pats').hidden = false; $('pats').setAttribute('aria-label', 'ガラス'); $('pats').innerHTML = [[0, '外を映す'], [1, 'すりガラス']].map(([k, n]) => `<button class="chip" data-fog="${k}" aria-pressed="${+Suri.on(it, def) === k}">${n}</button>`).join(''); }
  const now = part === 2 || part === 3 ? { c: /^#/.test(it.fc || def.first) ? it.fc || def.first : (def.mixes || MIXES)[it.fc || def.first]?.[1] || '#8f7c62' } : part === 5 ? { c: lampColor(it) } : partOf(def, it, part), dye = part === 4 && def.three[3] === 'color' || part === 1 && def.two[4] === 'color', pal = dye ? part === 4 ? def.three[2] : def.two[3] : REAL && !(def.ownPal && !part) ? KINDS[now.m]?.pal || def.two?.[3] || [] : part === 1 ? def.two[3] : part === 4 ? def.three[2] : def.pal;
  const names = [def.body || def.two?.[0] || (def.fill === '下の本以外' ? '下の本' : def.photo && !isScreen(def) ? '枠' : '本体'), def.pats?.[it.pat]?.[1] || def.two?.[1], def.fill, def.photo && '写真', def.three?.[0], isLamp(def) && '明かりの色'];
  $('parts').hidden = !!def.cat || names.filter(Boolean).length < 2; $('parts').innerHTML = [3, 0, 1, 4, 2, 5].map(n => [names[n], n]).map(([t, n]) => t ? `<button data-part="${n}" aria-pressed="${n === part}">${t}</button>` : '').join('');
  if (now.m === 'leaf' || dye) $('kinds').hidden = true; // 葉っぱと、飲み物など(three の4つめか、two の5つめが 'color')は色だけ選ぶ
  if (!$('kinds').hidden) $('kinds').innerHTML = `<button data-tex="item"><i>${PICTURE}</i><span>手持ちの画像</span></button>` + (REAL ? Object.entries(KINDS).filter(([k]) => k === now.m || isOut('素材', k)) : []).map(([k, v]) => `<button data-kind="${k}" aria-pressed="${k === now.m}"><img src="${kindThumb(k)}" alt="" width="44" height="44" draggable="false"><span>${v.name}</span></button>`).join('');
  if (part === 2 && def.mixes) $('swatches').innerHTML = Object.entries(def.mixes).map(([k, [t, ...p]]) => `<button class="mix" data-c="${k}" aria-pressed="${k === (it.fc || def.first)}"><i style="background:linear-gradient(90deg,${p.map((c, n) => `${c} ${n / p.length * 100}% ${(n + 1) / p.length * 100}%`).join()})"></i>${t}</button>`).join('') + LIGHT_TINTS.map(([c, n]) => `<button style="--c:${c}" data-c="${c}" title="${n}" aria-label="${n}" aria-pressed="${c === (it.fc || def.first)}"></button>`).join('');
  else if (part === 2) $('swatches').innerHTML = `<button class="mix" data-c="" aria-pressed="${!it.fc}">もとの色</button>` + outOnly('中身の色', Object.entries(MIXES)).map(([k, [t]]) => { const p = mixOf(k); return `<button class="mix" data-c="${k}" aria-pressed="${k === it.fc}"><i style="background:linear-gradient(90deg,${[0, 1, 2, 3].map(n => `${p[n]} ${n * 25}% ${n * 25 + 25}%`).join()})"></i>${t}</button>`; }).join('');
  else if (part === 5) $('swatches').innerHTML = `<button class="mix" data-c="" aria-pressed="${!it.lc}">もとの色</button>` + LIGHT_TINTS.map(([c, n]) => `<button style="--c:${c}" data-c="${c}" title="${n}" aria-label="${n}" aria-pressed="${c === it.lc}"></button>`).join('');
  else $('swatches').innerHTML = pal.slice(0, 9).map(c => `<button style="--c:${c}" data-c="${c}" aria-label="色 ${c}" aria-pressed="${c === now.c}"></button>`).join('');
  const own = $('swatches').querySelectorAll('button:not(.mix)'), used = roomColors([...own].map(b => b.dataset.c)); $('used').hidden = part === 5 || !used.length;
  $('usedlist').innerHTML = used.map(c => `<button style="--c:${c}" data-c="${c}" aria-label="部屋で使っている色 ${c}" aria-pressed="${c === now.c}"></button>`).join('');
  $('anycolor').value = now.c; drawMark(it, fits(it));
}
const COLLARS = ['#c4384a', '#2f5f9e', '#e0a92e', '#4f8a5b', '#26242a'];
function drawCatCard(it) {
  $('catposes').innerHTML = outOnly('猫の姿', Object.entries(POSES)).map(([k, [n]]) => `<button class="chip" data-pose="${k}" aria-pressed="${it.pose === k}">${n}</button>`).join('');
  $('catcoats').innerHTML = outOnly('猫の毛', Object.entries(COATS)).map(([k, [n, c]]) => `<button class="chip" data-coat="${k}" aria-pressed="${it.coat === k}"><i style="background:linear-gradient(90deg,${c.map((v, i) => `${v} ${i / c.length * 100}% ${(i + 1) / c.length * 100}%`).join()})"></i>${n}</button>`).join('');
  $('catcollars').innerHTML = `<button class="mix" data-collar="" aria-pressed="${!it.collar}">なし</button>` + COLLARS.map(c => `<button style="--c:${c}" data-collar="${c}" aria-label="首輪の色 ${c}" aria-pressed="${c === it.collar}"></button>`).join('');
  $('catneck').hidden = !CATS[it.pose]().neck;
  for (const row of [$('catposes'), $('catcoats')]) { const b = row.querySelector('[aria-pressed=true]'); if (b) row.scrollLeft += b.getBoundingClientRect().right - row.getBoundingClientRect().right + 24; } // スマホでは横に並ぶので、選んだ物を見える所に出す
}
// 下に入れられない種類に変えるときは、入れてあった椅子を前へ(丸テーブルでは外へ)引き出す。[椅子, もとに戻す] の一覧を返す
function slideOut(it) {
  const front = TURN[it.r](0, 1), out = [];
  for (const o of S.items.filter(o => !o.p && TUCK[o.t]?.includes(it.t) && hits(area(o), area(it)))) {
    const ex = o.x - it.x, ez = o.z - it.z, [fx, fz] = !defOf(it).around ? front : Math.abs(ex) > Math.abs(ez) ? [Math.sign(ex), 0] : [0, Math.sign(ez) || 1], was = frameOf(o), x = o.x, z = o.z, back = () => { const now = frameOf(o); o.x = x; o.z = z; carry(o, now); };
    for (let i = 0; i < 10 && hits(area(o), area(it)); i++) { o.x += fx * 0.0625; o.z += fz * 0.0625; } carry(o, was); if (fits(o)) out.push([o, back]); else back();
  }
  return out;
}
function changeCat(d) {
  if (d.fog !== undefined) { const it = byId(selected); Suri.set(it, defOf(it), +d.fog); buildView(it); showCard(); commit(); return; } // 窓のガラス
  if (d.hood !== undefined) { const it = byId(selected), lit = it.hood; if (!Eave.setHood(it, d.hood)) return toast('下の物に当たるので、付けられません。少し動かしてから試してください'); if (!lit && d.hood) claim(it); buildView(it); setLamps(); pop(it); showCard(); commit(); if (!lit && d.hood) darkNote(it); return; } // 吊戸棚のフラット換気扇
  const it = byId(selected), old = { ...it }, before = JSON.stringify(S), up = kids(it); let moved = false, lay = false, pushed = [];
  if (d.pose) { // 大きさが変わるので、入らなければ向きを変え、それでもだめなら別の場所へ
    const was = defOf(it); it.pose = d.pose; if ((was.plush || was.tinted) && it.c === firstColor(was, REAL)) it.c = firstColor(defOf(it), REAL); // ぬいぐるみ、おふだ、羊の置物は、色を選んでいなければ、その種類の色になる
    if (was.wall) { if (was.onFloor && !defOf(it).onFloor) it.y = defOf(it).y; keepIn(it); moved = !fits(it); if (moved && !findSpot(it)) { Object.assign(it, old); return toast('この大きさで貼れる場所がありません'); } }
    if (was.eave) Eave.reshape(it, was);
    const slid = defOf(it).shut ? slideOut(it) : []; pushed = slid.map(e => e[0]);
    const at = { x: it.x, z: it.z, r: it.r, p: it.p, s: it.s }; lay = !!(defOf(it).over && !defOf(it).lie || was.stands && defOf(it).cozy) && !it.p; const tries = was.wall || !lay && !defOf(it).reach && [0, 1, 3, 2].some(q => { Object.assign(it, at); it.r = (at.r + q) % 4; if (it.p && !canHold(byId(it.p), it, it.s)) return false; keepIn(it); return fits(it); });
    if (!tries) { Object.assign(it, at); moved = findSpot(it); if (!moved) { slid.forEach(e => e[1]()); for (const k in it) delete it[k]; Object.assign(it, old); return toast(FORMS[it.t]?.[d.pose]?.over && !FORMS[it.t][d.pose].lie ? 'かけられる家具がありません。ソファや椅子、ベッドを置いてください' : defOf(it).plush ? 'この大きさで置ける場所がありません' : defOf(it).forms ? 'この置き方で置ける場所がありません' : 'このポーズで置ける場所がありません'); } }
    if (!it.p) delete it.p; if (!it.s) delete it.s;
    if (up.length && !((was.ita || was.wall) && !moved ? up.every(fits) : reseat(it, old))) { S = JSON.parse(before); return toast('上に置いてある物の、行き場がありません。先に動かしてください'); }
  } else if (d.pat) { it.pat = d.pat; if (defOf(it).hows) { keepIn(it); if (!fits(it) && !findSpot(it)) { Object.assign(it, old); return toast('ここには置けません。少し動かしてから試してください'); } } } else if (d.coat) it.coat = d.coat; else if (d.collar) it.collar = d.collar; else delete it.collar;
  buildView(it); up.forEach(k => placeView(k)); pushed.forEach(o => [o, ...S.items.filter(k => k.p === o.id), ...S.items.filter(k => byId(k.p)?.p === o.id)].forEach(k => placeView(k))); if (d.pose) { const lights = defOf(it).light && it.lit === undefined; if (lights) { it.lit = true; claim(it); buildView(it); } if (!defOf(it).light && !defOf(it).glows) delete it.lit; setLamps(); pop(it); } showCard(); commit(); if (layerOf(it)) reshape(); if (moved && !defOf(it).reach) toast(lay ? it.p ? `${defOf(byId(it.p)).name}に${defOf(it).over ? 'かけ' : '置き'}ました` : '床に置きました' : 'ここには入らないので、別の場所へ移りました', true);
}
function drawMark(it, ok) {
  const def = defOf(it), g = views.get(it.id);
  mark.material.color.set(ok ? '#ffffff' : '#ff2d3f'); mark.material.opacity = ok ? 0.4 : 0.6;
  mark.position.copy(g.position); mark.rotation.set(0, g.rotation.y, 0);
  mark.geometry = def.arch ? archMark(def.w, def.h, !!ok) : def.round ? ok ? markRing : markDisc : def.hole && ok ? markFrame : markPlane;
  if (def.wall) mark.scale.set(def.w + 0.08, def.h + 0.08, 1);
  else { mark.rotation.set(-Math.PI / 2, 0, 0); const [w, d] = size(it); mark.scale.set(w + 0.08, d + 0.08, 1); mark.position.y = def.ceil ? 0.02 : mark.position.y + 0.012; }
  mark.material.depthTest = !!ok && !def.ceil; redraw();
}
// 部屋の家具で使っている色を、多い順に。ほとんど同じ色はまとめる
function roomColors(skip, max = 7) {
  const n = new Map(), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), near = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 26; };
  for (const it of S.items) { const def = defOf(it); if (def.cat) continue; for (const p of [0, def.two && 1, def.three && 4]) { if (!Number.isInteger(p)) continue; const { c, m } = partOf(def, it, p); if (!imgOf(m)) n.set(c, (n.get(c) || 0) + 1); } }
  const out = []; for (const [c] of [...n].sort((a, b) => b[1] - a[1])) if (out.length < max && !skip.includes(c) && !out.some(o => near(o, c))) out.push(c);
  return out;
}
function recolor(c, done) { const it = byId(selected); if (!it) return; const woke = part === 5 && !it.lit; if (woke) { it.lit = true; claim(it, true); } if (c) it[KEYS[part][0]] = c; else delete it[KEYS[part][0]]; buildView(it); setLamps(); if (done) { showCard(); commit(); if (part === 5 && !litNow(it)) toast(TIMES[S.time].name + 'は部屋の明かりを消しています'); else if (woke) darkNote(it); } }

function setKind(m) {
  const it = byId(selected), was = partOf(defOf(it), it, part), c = KINDS[was.m]?.pal.includes(was.c) || was.c === defOf(it).rc ? KINDS[m].pal[0] : was.c; // 自分で選んだ色は残す
  if (m === was.m) return; const [ck, mk] = KEYS[part]; it[mk] = m; it[ck] = c; buildView(it); setLamps(); showCard(); commit();
}

// ---------- プレビュー ----------
// 棚やカードを隠して、部屋だけを眺める。家具は動かせず、少し触らずにいるとボタンも消える
let viewing = false, idleTimer;
function wake() { clearTimeout(idleTimer); document.body.classList.remove('idle'); if (viewing && !shot.on && !Ambient.open) idleTimer = setTimeout(() => document.body.classList.add('idle'), 3500); }
// スマホの画面。compact:縦でも横でもせまい画面、lying:横に持っているとき
const compact = matchMedia('(max-width:640px),(max-height:500px) and (max-width:959px)'), lying = matchMedia('(min-width:560px) and (max-width:959px) and (max-height:500px) and (orientation:landscape)');
// せまい画面では、あまり使わないボタンをメニューの中へ移す。プレビューと写真の間は、もとの場所に出す
const [undoSet, snapSet] = [$('undo').parentNode, $('snapopen').parentNode], [menuLook, menuTime, menuRest] = $('menubox').children;
function setMenu() {
  const f = document.activeElement; openMenu(false);
  if (compact.matches && !viewing) { menuLook.append($('looks')); menuTime.append($('times')); menuRest.append($('redo'), $('preview'), $('soundopen'), $('install')); }
  else { undoSet.before($('install'), $('looks'), $('times')); undoSet.append($('redo')); snapSet.prepend($('preview')); snapSet.append($('soundopen')); }
  if (f !== document.activeElement && $('top').contains(f) && f.offsetParent) f.focus({ preventScroll: true });
}
function openMenu(on) { $('menubox').hidden = !on; $('menu').setAttribute('aria-expanded', on); }
$('menu').onclick = () => openMenu($('menubox').hidden);
$('menubox').addEventListener('click', e => { if (e.target.closest('#soundopen,#install')) openMenu(false); });
addEventListener('pointerdown', e => { if (!$('menubox').hidden && !e.target.closest('#menubox,#menu')) openMenu(false); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menubox').hidden) { e.stopPropagation(); openMenu(false); $('menu').focus(); } }, true);
compact.addEventListener('change', () => { setMenu(); makeRoom(); layout(); }); setMenu();
function setViewing(on) {
  if (!on && shot.on) closeSnap(); endDesign(); viewing = on; if (on) { select(null); $('toast').hidden = true; } document.body.classList.toggle('viewing', on); setMenu();
  $('preview').textContent = on ? '編集にもどる' : 'プレビュー'; canvas.style.cursor = 'grab'; wake(); layout();
}
$('preview').onclick = () => setViewing(!viewing);
// 下のアイテム欄をしまって、部屋を大きく見ながら配置を考えられるようにする
function stow(on) { document.body.classList.toggle('stowed', on); if (on) fold(true); layout(); $(on ? 'unstow' : 'stow').focus({ preventScroll: true }); }
$('stow').onclick = () => stow(true); $('unstow').onclick = () => stow(false);
// アイテム欄を、部屋の下に出すか横に出すか。スマホは、縦に持つと下、横に持つと横
const DOCKKEY = 'my-room-dock', roomy = matchMedia('(min-width:960px)'); let dockSide = false; try { dockSide = localStorage.getItem(DOCKKEY) === 'side'; } catch {}
const beside = () => lying.matches || dockSide && roomy.matches;
function setDock() {
  const on = beside(); document.body.classList.toggle('side', on); document.body.classList.toggle('lying', lying.matches); $('dock').lastElementChild.textContent = on ? '下に出す' : '横に出す'; $('dock').setAttribute('aria-label', on ? 'アイテム欄を下に出す' : 'アイテム欄を横に出す');
  $('dock').querySelector('.in').setAttribute('d', on ? 'M4 14h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z' : 'M4 7a2 2 0 0 1 2-2h4v14H6a2 2 0 0 1-2-2z'); document.querySelector('#tabs [aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
$('dock').onclick = () => { dockSide = !dockSide; try { localStorage.setItem(DOCKKEY, dockSide ? 'side' : 'bottom'); } catch {} setDock(); placeCard(); layout(); };
for (const q of [roomy, lying]) q.addEventListener('change', () => { setDock(); fold(folded); layout(); }); setDock();
for (const t of ['pointermove', 'pointerdown', 'keydown']) addEventListener(t, () => { if (viewing) wake(); }, { capture: true, passive: true });

// ---------- 「？」 使い方、写真の利用、作った人 ----------
const aboutTabs = [...$('abouttabs').children];
const aboutPics = Object.fromEntries([...$('aboutpic').querySelectorAll('img')].map(i => [i.dataset.pic, i])); // 絵は開いた時に読む。見た目に合わせて2種類ある
function aboutTab(b, move) { for (const t of aboutTabs) { const on = t === b; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('p-' + t.id.slice(2)).classList.toggle('on', on); aboutPics[t.id.slice(2)].classList.toggle('on', on); } if (move) b.focus(); }
$('help').onclick = () => { for (const k in aboutPics) aboutPics[k].src = `about/${k}_${REAL ? 'real' : 'toy'}.jpg`; $('about').showModal(); aboutTab(aboutTabs[0], true); };
$('abouttabs').onclick = e => { const b = e.target.closest('button'); if (b) aboutTab(b); };
$('abouttabs').onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) aboutTab(aboutTabs[(aboutTabs.indexOf(document.activeElement) + d + aboutTabs.length) % aboutTabs.length], true); };
$('aboutclose').onclick = () => $('about').close(); $('about').onclick = e => { if (e.target === $('about')) $('about').close(); };
// 更新の記録は、いちばん新しい日だけ開いておき、前の日は日付と件数の1行にたたむ
[...$('p-log').querySelectorAll('h3')].slice(1).forEach(h => {
  const d = document.createElement('details'), list = h.nextElementSibling; d.name = 'log'; d.innerHTML = `<summary>${h.textContent}<span>${list.children.length}件</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></summary>`;
  h.replaceWith(d); d.append(list); d.ontoggle = () => { if (d.open) d.scrollIntoView({ block: 'nearest', behavior: CALM ? 'auto' : 'smooth' }); };
});
if (window.claude?.use) $('aboutsave').textContent = '部屋と、入れた画像は、自動で保存されます。';

// ---------- 写真モード ----------
// 写真の形に合わせて画面を切りとり、撮るときは大きな絵を何枚も重ねて仕上げる
const SHAPES = { square: ['正方形', 1600, 1600], tall: ['たて', 1440, 1800], wide: ['よこ', 1920, 1080] };
const shot = { on: false, shape: 'square', inside: false, eye: 1.3, blur: 0, name: true, focus: null, core: new THREE.Box3(), far: 1, radius: 0, busy: null, tint: '' }; // tint = ミニチュアの背景に選んだ色。空なら時間帯の色
// ---------- 写真の背景の色 ----------
// 見た目の明るさがそろうように、[明るさ, あざやかさ, 色あい] で考える(OKLCH)
const toLch = hex => {
  const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; });
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0815 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  const A = 1.978 * l - 2.4286 * m + 0.4506 * s, B = 0.0259 * l + 0.7828 * m - 0.8087 * s; return [0.2105 * l + 0.7936 * m - 0.0041 * s, Math.hypot(A, B), Math.atan2(B, A)];
};
const fromLch = (L, C, h) => { // 画面に出せない色は、出せるまであざやかさを下げる
  const A = C * Math.cos(h), B = C * Math.sin(h), l = (L + 0.3963 * A + 0.2158 * B) ** 3, m = (L - 0.1056 * A - 0.0639 * B) ** 3, s = (L - 0.0895 * A - 1.2915 * B) ** 3;
  const v = [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2684 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s]; if (C > 0.002 && v.some(q => q < -0.002 || q > 1.002)) return fromLch(L, C * 0.92, h);
  return '#' + v.map(q => { q = clamp(q, 0, 1); return Math.round((q > 0.0031308 ? 1.055 * q ** (1 / 2.4) - 0.055 : 12.92 * q) * 255).toString(16).padStart(2, '0'); }).join('');
};
// 部屋の壁、床、いちばん目立つ家具の色から、似合いそうな背景を作る
function goodBacks() {
  const wall = toLch(S.wallc), floor = toLch(S.floorc || '#b98a5c'), bins = new Map(), apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (const it of S.items) { const def = defOf(it); if (def.cat) continue; for (const p of [0, def.two && 1, def.three && 4]) { if (!Number.isInteger(p)) continue; const { c, m } = partOf(def, it, p); if (imgOf(m)) continue;
    const q = toLch(c); if (q[1] < 0.045) continue; const much = q[1] * Math.sqrt(def.w * Math.max(def.d, def.h)) * (p ? 0.5 : 1) * (m === 'wood' || def.pal === WOOD || apart(q[2], floor[2]) < 0.35 && q[1] < 0.11 ? 0.15 : 1), k = Math.round(q[2] / 0.45), b = bins.get(k) || { much: 0, top: 0 }; b.much += much; if (much > b.top) { b.top = much; b.h = q[2]; } bins.set(k, b); } }
  const star = [...bins.values()].sort((a, b) => b.much - a.much)[0], plain = wall[1] < 0.03, hw = plain ? floor[2] : wall[2], ha = star ? star.h : plain ? 4.2 : wall[2] + Math.PI, soft = REAL ? 0.5 : 1;
  const list = [['壁になじむ淡い色', 0.93, plain ? 0.014 : Math.min(wall[1], 0.05), hw], ['床に合わせた色', 0.86, 0.06 * soft, floor[2]], ['家具に合わせた色', 0.8, 0.105 * soft, ha], ['家具を引き立てる反対の色', 0.83, 0.085 * soft, ha + Math.PI], ['壁に合わせた濃い色', 0.45, plain ? 0.012 : clamp(wall[1] * 1.3, 0.04, 0.08) * (REAL ? 0.75 : 1), hw], ['家具に合わせた深い色', 0.29, REAL ? 0.03 : 0.05, ha]];
  const out = []; for (const [n, L, C, h] of list) { const c = fromLch(L, C, h); if (![timeNow().bg, ...out.map(o => o[1])].some(o => { const a = toLch(o), b = toLch(c); return Math.hypot((a[0] - b[0]) * 1.2, a[1] * Math.cos(a[2]) - b[1] * Math.cos(b[2]), a[1] * Math.sin(a[2]) - b[1] * Math.sin(b[2])) < 0.03; })) out.push([n, c]); }
  return out;
}
const backNow = () => shot.on && !shot.inside && shot.tint || timeNow().bg;
function paintSky() { const root = document.documentElement.style, t = timeNow(), c = backNow(); root.setProperty('--sky', c); root.setProperty('--on-sky', c === t.bg ? t.fg : toLch(c)[0] > 0.62 ? '#262422' : '#f6f2ea'); }
function drawBacks() {
  const list = [['もとの色', ''], ...goodBacks()]; $('snapback').hidden = shot.inside; $('snapany').value = backNow();
  $('snapcolors').innerHTML = list.map(([n, c]) => `<button style="--c:${c || timeNow().bg}" data-back="${c}" title="${n}" aria-label="${n}" aria-pressed="${c === shot.tint}"></button>`).join('');
}
const plainFov = () => REAL ? 15 : 26, setLens = () => { const inside = shot.on && shot.inside; camera.fov = inside ? shot.shape === 'wide' ? 48 : 62 : plainFov(); camera.near = inside ? 0.05 : 0.5; camera.updateProjectionMatrix(); };
// 部屋の中から撮るときと、見上げたときだけ見える天井。光はさえぎらない
const CEILING = { morning: ['#cbc4ba', '#fff4e6'], noon: ['#d2cec7', '#fffaf2'], evening: ['#a98d7a', '#ffdcc0'], night: ['#332f2d', '#5a5680'] };
// 色は時間ごとに決めた下地に、部屋の明かりを足して見せる。cove は壁ぎわの細い木
const ceilPlane = new THREE.Mesh(), ceiling = new THREE.Group(), ceilBars = new THREE.Group(), barBox = ceilBar(); ceilPlane.rotation.x = Math.PI / 2; ceilPlane.receiveShadow = true;
const cove = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(barBox); m.receiveShadow = true; return m; }); ceiling.add(ceilPlane, ceilBars, ...cove); ceiling.position.y = WALL_H; ceiling.visible = false; scene.add(ceiling);
let barKey = '';
const holesUp = () => S.items.flatMap(i => defOf(i).aim ? [] : (defOf(i).cones || []).map(([x]) => i.r % 2 ? i.x : i.x + x)); // ダウンライトの横の位置
function buildCeiling() {
  ceilOld = false; const avoid = holesUp(); barKey = avoid.join(); for (const o of [ceilPlane, cove[0]]) o.material.dispose(); ceilPlane.geometry.dispose(); ceilBars.clear();
  const { geo, mat, trim, bars } = makeCeiling(S); ceilPlane.geometry = geo; ceilPlane.material = mat; for (const m of cove) { m.userData.on = !!trim; m.material = trim || mat; }
  if (bars) for (const x of barsAt(S.w, bars, avoid)) { const m = new THREE.Mesh(barBox, trim); m.scale.set(0.034, 0.028, S.d); m.position.set(x, -0.015, 0); m.receiveShadow = true; ceilBars.add(m); }
  Soil.overhead(S, ceilPlane);
}
function drawCeiling() {
  if (ceilOld || ceilBars.children.length && barKey !== holesUp().join()) buildCeiling();
  const c = CEILING[S.time][REAL ? 0 : 1], k = REAL ? { evening: 0.85, night: 0.55 }[S.time] || 1 : { evening: 0.45, night: 0.5 }[S.time] || 0.36, base = m => { m.emissive.set(c).multiplyScalar(k); for (const q of ['r', 'g', 'b']) m.emissive[q] /= CEIL_LIT[q]; }; base(ceilPlane.material);
  cove.forEach((m, i) => { const n = 'nswe'[i], s = i % 2 ? 1 : -1; if (i < 2) { m.scale.set(S.w, 0.045, 0.03); m.position.set(0, -0.0235, s * (S.d / 2 - 0.0155)); } else { m.scale.set(0.03, 0.045, S.d); m.position.set(s * (S.w / 2 - 0.0155), -0.0235, 0); } m.visible = m.userData.on && !!walls[n]?.visible; });
  if (cove[0].userData.on) { base(cove[0].material); cove[0].material.emissive.multiplyScalar(0.9); }
}
// カメラが中に入ってしまう家具は隠す
function blocking(it) {
  const def = defOf(it), m = 0.12 + shot.radius, { x, y, z } = camera.position; if (def.wall) return false;
  const a = area(it), low = def.ceil ? lowOf(it) : baseOf(it); return x > a[0] - m && x < a[1] + m && z > a[2] - m && z < a[3] + m && y > low - m && y < (def.ceil ? WALL_H : low + def.h) + m;
}
// 真ん中あたりに見えている家具。なければ、真ん中に見える床か壁
function middle() {
  const look = (x, y) => { ptr.set(x, y); ray.setFromCamera(ptr, camera); };
  for (const [x, y] of [[0, 0], [0, -0.15], [-0.15, -0.1], [0.15, -0.1], [0, -0.3], [-0.2, -0.3], [0.2, -0.3]]) { look(x, y); const hit = pick(), def = hit && defOf(hit.it); if (def && !def.rug && !def.wall && !def.ceil) return hit.point.clone(); }
  look(0, 0); return pointOn() || new THREE.Vector3(cam.x, cam.y, cam.z);
}
// ピントを合わせた物の大きさ。大きな家具なら、選んだ場所のまわりだけ
function coreOf(p) {
  const box = new THREE.Box3(), near = new THREE.Box3().setFromCenterAndSize(p, new THREE.Vector3(1.1, 1.1, 1.1)); let best = null, small = Infinity;
  views.forEach(v => { box.setFromObject(v); if (!box.clone().expandByScalar(0.02).containsPoint(p)) return; const s = box.getSize(new THREE.Vector3()), k = s.x * s.y * s.z; if (k < small) { small = k; best = box.clone(); } });
  return best ? best.intersect(near) : new THREE.Box3().setFromCenterAndSize(p, new THREE.Vector3(0.4, 0.4, 0.4));
}
// ピントの合う距離と、レンズの大きさを決める。場所を選んでいなければ、真ん中あたりの家具に合わせる
function focusNow() {
  if (!shot.on || !shot.blur) { shot.radius = 0; return; }
  const p = shot.focus || middle(); shot.core.copy(coreOf(p));
  const tall = 2 * Math.tan(camera.fov * Math.PI / 360), f = shot.far = Math.max(0.3, p.clone().sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3()))), o = 0.4 * tall * f, much = Math.pow(shot.blur, 2.2); // 弱いほうを細かく選べるようにする
  shot.radius = much * (shot.inside ? 0.014 : 0.03) * tall * f * (f + o) / o; if (shot.inside) shot.radius = Math.min(shot.radius, 0.12 * much);
}
function drawSnap() {
  for (const b of $('snapshape').children) b.setAttribute('aria-pressed', b.dataset.shape === shot.shape); for (const b of $('snaplens').children) b.setAttribute('aria-pressed', (b.dataset.lens === 'in') === shot.inside);
  Object.assign($('snapeye'), shot.inside ? { min: 0.15, max: 2.3 } : { min: 0, max: 1.45 }); $('snapeye').value = shot.inside ? shot.eye : goal.el; $('snapblur').value = shot.blur; $('snapname').checked = shot.name; paintSky(); drawBacks();
}
function useLens(inside) {
  shot.inside = inside; document.body.classList.toggle('inside', inside); shot.focus = null; shot.radius = 0; Object.assign(goal, inside ? { x: 0, y: 1, z: 0, zoom: 0.62 } : { ...shot.back, el: Math.max(shot.back.el, 0) }); Object.assign(cam, goal); setLens(); keepView(); drawSnap();
}
function openSnap() { loadMincho(); setViewing(true); shot.on = true; shot.back = { ...goal }; wake(); document.body.classList.add('shooting'); $('snapbar').hidden = false; $('snapopen').hidden = true; useLens(false); layout(); }
function closeSnap() {
  const back = shot.back; shot.on = shot.inside = false; shot.focus = null; shot.radius = 0; Object.assign(goal, back); Object.assign(cam, back); document.body.classList.remove('shooting', 'inside'); $('snapbar').hidden = true; $('snapopen').hidden = false; $('toast').hidden = true; paintSky(); setLens(); keepView();
}
function focusAt(e) { // タップした所にピントを合わせる
  const p = pointAt(e); if (!p) return; shot.focus = p; if (!shot.blur) { shot.blur = 0.5; drawSnap(); }
  const b = stage.getBoundingClientRect(), r = $('ring'); r.hidden = true; Object.assign(r.style, { left: e.clientX - b.left + 'px', top: e.clientY - b.top + 'px' }); void r.offsetWidth; r.hidden = false; redraw();
}
function takeShot() {
  if (shot.busy) return; const [, w, h] = SHAPES[shot.shape]; shot.busy = { w, h, total: shot.blur ? 320 : REAL ? 200 : 32 }; document.body.classList.add('busy'); $('snapgo').textContent = '現像中…'; $('toast').hidden = true;
}
function develop() { // 1コマに数枚ずつ重ねて、画面を止めない
  const d = shot.busy; if (!d.ready) { d.ready = true; Object.assign(cam, goal); setCanvas(d.w, d.h, 1); if (holesNow !== holeList()) buildRoom(); drawNow(); dirty = false; }
  for (let i = 0; i < Math.ceil(d.total / 80) && layers < d.total; i++) if (REAL) drawReal(false); else drawToy();
  $('snapgo').textContent = `現像中… ${Math.round(layers / d.total * 100)}%`; if (layers < d.total) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = d.w; c.height = d.h; x.fillStyle = backNow(); x.fillRect(0, 0, d.w, d.h); x.drawImage(canvas, 0, 0, d.w, d.h);
  shot.busy = null; document.body.classList.remove('busy'); $('snapgo').textContent = '撮る'; layout(); showShot(c);
}
let shotFile = null, shotPng = null, saver = null, posted = false; // posted = 写真をコピーしたのに、Xの画面だけ開けなかった
const POST = { text: '#あの子の部屋', url: 'https://anoko-room.com/' }; $('shotx').href = 'https://x.com/intent/post?' + Object.entries(POST).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
const stamp = () => { const n = new Date(), z = v => String(v).padStart(2, '0'); return `${n.getFullYear()}${z(n.getMonth() + 1)}${z(n.getDate())}-${z(n.getHours())}${z(n.getMinutes())}${z(n.getSeconds())}`; };
// 写真に入れる名前とアドレス。字の形は、写真モードを開いた時に使う分だけ読む。読めなければ手元の明朝体で書く
const SIGN = [LANG.say('あの子の部屋'), POST.url.replace(/^https:\/\/|\/$/g, '')], MINCHO = '"Zen Old Mincho","Hiragino Mincho ProN","Yu Mincho",serif';
let mincho = null;
function loadMincho() {
  return mincho ||= new Promise(ok => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400;500&display=swap&text=' + encodeURIComponent(SIGN.join(''));
    l.onload = () => Promise.all([500, 400].map((w, i) => document.fonts.load(`${w} 20px "Zen Old Mincho"`, SIGN[i]))).then(ok, ok); l.onerror = ok; setTimeout(ok, 3000); document.head.append(l);
  });
}
async function signShot(c) { // 下の真ん中に、題名のように入れる。後ろが明るければ濃い字、暗ければ白い字
  await loadMincho(); const x = c.getContext('2d'), u = Math.min(c.width, c.height) / 1000, y = c.height - 36 * u;
  const lines = [[SIGN[0], 500, 27 * u, 15 * u, y - 25 * u, 0.92], [SIGN[1], 400, 13.5 * u, 2 * u, y, 0.66]].map(([t, weight, size, gap, py, a]) => { const font = `${weight} ${size}px ${MINCHO}`; x.font = font; const each = [...t].map(ch => x.measureText(ch).width + gap); return { t, font, each, py, a, w: each.reduce((p, q) => p + q, -gap) }; });
  const w = Math.max(...lines.map(l => l.w)), q = x.getImageData(Math.round((c.width - w) / 2), Math.round(y - 52 * u), Math.round(w), Math.round(56 * u)).data; let sum = 0; for (let i = 0; i < q.length; i += 4) sum += q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11;
  const dark = sum / (q.length / 4) > 140; x.save(); x.shadowColor = dark ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.45)'; x.shadowBlur = 7 * u;
  for (const l of lines) { x.font = l.font; x.fillStyle = `rgba(${dark ? '38,28,30' : '255,255,255'},${l.a})`; let px = (c.width - l.w) / 2; [...l.t].forEach((ch, i) => { x.fillText(ch, px, l.py); px += l.each[i]; }); }
  x.restore();
}
async function showShot(c) {
  if (shot.name) await signShot(c);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.95)); if (!blob) return toast('写真を作れませんでした。もう一度撮ってみてください');
  shotFile = new File([blob], `あの子の部屋-${stamp()}.jpg`, { type: 'image/jpeg' });
  $('shotpic').src = c.toDataURL('image/jpeg', 0.95); $('shotpic').style.aspectRatio = c.width / c.height; const inClaude = !!window.claude?.use; $('shotsave').hidden = inClaude && !saver;
  let can = false; try { can = !inClaude && matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ files: [shotFile] }); } catch {} $('shotshare').hidden = !can; $('shotx').hidden = can; posted = false; if (!can && !inClaude) shotPng = new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(), 'image/png')), shotPng.catch(() => {}); $('shotnote').textContent = $('shotsave').hidden ? '写真を長押しか右クリックすると、保存できます' : ''; $('shot').showModal();
}
if (window.claude?.use) claude.use('downloads').then(d => { saver = d; }).catch(() => {});
$('shotsave').onclick = async () => {
  if (saver) { try { await saver.save({ filename: shotFile.name, data: shotFile }); $('shotnote').textContent = '保存しました'; } catch { $('shotnote').textContent = '保存していません。写真を長押しか右クリックしても、保存できます'; } return; }
  download(); $('shotnote').textContent = 'ダウンロードに保存しました';
};
function download(f = shotFile) { const a = document.createElement('a'), url = URL.createObjectURL(f); a.href = url; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000); }
$('shotshare').onclick = async () => { try { await navigator.share({ files: [shotFile], text: POST.text + '\n' + POST.url }); } catch (e) { if (e.name !== 'AbortError') $('shotnote').textContent = '共有できませんでした。「保存する」を使ってください'; } };
// リンクだけでは写真を渡せないので、写真をコピーしてからXを開き、貼り付けてもらう。コピーできなければ保存する
$('shotx').onclick = async e => {
  const note = t => { $('shotnote').textContent = t; };
  if (window.claude?.use) return note('写真を保存してから、Xの画面で付けてください');
  if (posted) { posted = false; return; } e.preventDefault(); let copied = false;
  try { await Promise.race([navigator.clipboard.write([new ClipboardItem({ 'image/png': shotPng })]), new Promise((_, no) => setTimeout(no, 2500))]); copied = true; } catch { download(); }
  const w = window.open($('shotx').href, '_blank'), key = matchMedia('(pointer:coarse)').matches ? '' : /Mac/.test(navigator.platform) ? '（⌘V）' : '（Ctrl+V）'; if (w) w.opener = null; posted = !w;
  note((copied ? '写真をコピーしました。' : '写真をダウンロードに保存しました。') + (!w ? 'もう一度「Xに共有」を押すと、Xが開きます' : copied ? `Xの入力欄に貼り付けてください${key}` : 'Xの画面で付けてください'));
};
$('shotclose').onclick = () => $('shot').close(); $('shot').onclick = e => { if (e.target === $('shot')) $('shot').close(); };
$('snapopen').onclick = openSnap; $('snapgo').onclick = takeShot;
$('snapshape').innerHTML = Object.entries(SHAPES).map(([k, [n]]) => `<button data-shape="${k}">${n}</button>`).join('');
$('snapshape').onclick = e => { const b = e.target.closest('button'); if (b) { shot.shape = b.dataset.shape; setLens(); layout(); drawSnap(); } };
$('snaplens').onclick = e => { const b = e.target.closest('button'); if (b && (b.dataset.lens === 'in') !== shot.inside) useLens(b.dataset.lens === 'in'); };
$('snapeye').oninput = () => { const v = +$('snapeye').value; if (shot.inside) shot.eye = v; else goal.el = cam.el = v; redraw(); };
$('snapblur').oninput = () => { const first = !shot.blur && !shot.focus; shot.blur = +$('snapblur').value; if (!shot.blur) shot.focus = null; else if (first) toast('写真の中をタップすると、そこにピントが合います'); redraw(); };
$('snapcolors').onclick = e => { const b = e.target.closest('button'); if (b) { shot.tint = b.dataset.back; paintSky(); drawBacks(); $('snapcolors').querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); } };
$('snapany').oninput = e => { shot.tint = e.target.value; paintSky(); for (const b of $('snapcolors').children) b.setAttribute('aria-pressed', false); };
$('snapname').onchange = () => { shot.name = $('snapname').checked; };

// ---------- マウス・タッチ ----------
const HOME = { x: 0, y: 0.7, z: 0 }, cam = { az: 0.72, el: 0.6, zoom: 1, ...HOME }, goal = { ...cam }; // x y z が画面の真ん中に来る場所
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), pointers = new Map(), plane = new THREE.Plane(), spot = new THREE.Vector3();
let drag = null, pinch = null, tap = null, roll = null;

function aim(e) { const b = canvas.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ptr, camera); }
function pick() {
  for (const h of ray.intersectObjects(furniture.children, true)) {
    let o = h.object; while (o && !o.userData.id) o = o.parent;
    if (o && o.visible && h.object.material.userData.oku) { const d = defOf(byId(o.userData.id)), a = o.worldToLocal(ray.ray.origin.clone()), b = o.worldToLocal(h.point.clone()), t = a.z / (a.z - b.z); a.lerp(b, t); if (b.z < 0 && (Math.abs(a.x) > d.w / 2 || Math.abs(a.y) > d.h / 2)) continue; } // クローゼットの中は、戸の所からだけつかめる
    if (o && o.visible) return { it: byId(o.userData.id), point: h.point };
  }
}
// 指した先にある場所。家具、なければ床か壁
function pointAt(e) {
  aim(e); return pointOn();
}
function pointOn() {
  const hit = pick(); if (hit) return hit.point.clone();
  const W = S.w / 2, D = S.d / 2, found = [onPlane(0, 1, 0, 0)?.clone(), ...['n', 's', 'w', 'e'].filter(wallShown).map(n => (n === 'n' || n === 's' ? onPlane(0, 0, 1, n === 'n' ? -D : D) : onPlane(1, 0, 0, n === 'w' ? -W : W))?.clone())];
  return found.filter(p => p && Math.abs(p.x) < W + 0.01 && Math.abs(p.z) < D + 0.01 && p.y > -0.01 && p.y < WALL_H).sort((a, b) => a.distanceTo(camera.position) - b.distanceTo(camera.position))[0] || null;
}
const distOf = zoom => { const v = Math.tan(camera.fov * Math.PI / 360), across = Math.hypot(S.w, S.d) / 2 + 0.35; return Math.max(across / (v * camera.aspect), (across * 0.62 + 1.25) / v) * zoom + across * 0.1; };
function keepView() { goal.x = clamp(goal.x, -S.w / 2, S.w / 2); goal.y = clamp(goal.y, 0, WALL_H); goal.z = clamp(goal.z, -S.d / 2, S.d / 2); const all = goal.zoom > 0.97 && Math.hypot(goal.x, goal.y - HOME.y, goal.z) < 0.05; $('goback').hidden = !wasView; $('goback').textContent = design?.away ? '近くで見る' : '元の見え方に戻す'; $('whole').hidden = all || !!wasView; $('stage').classList.toggle('near', !all || !!wasView); redraw(); }
// k 倍に引く。寄る時は p が画面の同じ所にとどまり、引く時は部屋の真ん中へ戻っていく
function zoomBy(k, p) {
  handled();  const was = goal.zoom; goal.zoom = clamp(was * k, 0.12, 1.6); const near = goal.zoom < was, to = near ? p : HOME;
  if (to) { const f = near ? distOf(goal.zoom) / distOf(was) : was < 1 ? clamp((1 - goal.zoom) / (1 - was), 0, 1) : 0; for (const a of 'xyz') goal[a] = to[a] + (goal[a] - to[a]) * f; }
  keepView();
}
function slide(dx, dy) { // 画面の上で dx, dy だけ部屋をずらす
  handled();  const s = 2 * Math.tan(camera.fov * Math.PI / 360) * distOf(goal.zoom) / canvas.clientHeight, a = -dx * s, b = dy * s / Math.max(Math.sin(cam.el), 0.4);
  goal.x += Math.cos(cam.az) * a - Math.sin(cam.az) * b; goal.z += -Math.sin(cam.az) * a - Math.cos(cam.az) * b; keepView();
}
const follow = () => { for (const a of ['x', 'y', 'z', 'zoom']) cam[a] = goal[a]; placeCamera(); };
// つかんだ場所 p が、いつもマウスや指の下に来るように部屋をずらす。真横に近い向きなど、うまく追えない時は動かした分だけずらす
function haul(e, last, p) {
  handled(); follow(); aim(e); const h = p && ray.ray.direction.y < -0.2 && camera.position.y - p.y > 0.5 && onPlane(0, 1, 0, p.y);
  if (h) { goal.x += p.x - h.x; goal.z += p.z - h.z; keepView(); } else slide(e.clientX - last[0], e.clientY - last[1]);
  follow();
}
// 見下ろす角度が EL_LOW より下がったら、カメラが床の近くへ降りて部屋に寄り、天井のほうを見上げる。0 はふつう、1 はいちばん見上げた所
const EL_LOW = 0.15, EL_UP = -0.45, rise = () => shot.on ? 0 : clamp((EL_LOW - cam.el) / (EL_LOW - EL_UP), 0, 1), mix = (a, b, k) => a + (b - a) * k;
function turnView(dx, dy) { handled(); goal.az = cam.az -= dx * 0.008; if (shot.on && shot.inside) goal.y = cam.y = clamp(cam.y + dy * 0.008, 0, WALL_H); else goal.el = cam.el = clamp(cam.el + dy * 0.006, shot.on ? 0 : EL_UP, 1.45); keepView(); }
// 天井を選んだら、見える所までカメラを下げる
function lookUp() { handled(); if (rise() < 0.5) { goal.el = -0.22; toast('天井が見えるように、カメラを下げました'); } keepView(); }
function comeClose(p) { handled(); Object.assign(goal, { x: p.x, y: p.y, z: p.z, zoom: Math.min(goal.zoom, 0.4) }); keepView(); }
function seeAll() { handled(); Object.assign(goal, HOME, { zoom: 1 }); keepView(); }
$('whole').onclick = () => { seeAll(); canvas.focus({ preventScroll: true }); };

// ---------- 置いた物を見つける ----------
// 置いた物がどのくらい見えているかを、小さな絵に描いて数える。見つけにくいときだけカメラを動かし、着いたら物の形をふわっと光らせる
const VIEW = ['az', 'el', 'zoom', 'x', 'y', 'z'], viewOf = v => Object.fromEntries(VIEW.map(k => [k, v[k]]));
const SMALL = 18, NEAR = 0.5; // 画面で SMALL(px)より小さい物には、NEAR まで寄る。部屋のようすも見えるくらいの近さ
let seek = null, wasView = null, tween = null; // wasView: カメラを動かす前の見え方
const seenRT = new THREE.WebGLRenderTarget(4, 4), shade = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }), othersMat = shade('#000000'), itemMat = shade('#ffffff');
// デザインを変えている間は、その物に寄る。終わったら(選ぶのをやめる、デザイン欄をたたむ)元の見え方に戻る
let design = null; // id: 変えている物、hand: 人がカメラを動かした、away: ボタンで元の見え方に戻している、wait: 寄るまでのコマ数
function designing() {
  const it = selected && byId(selected); if (!it || viewing) return; if (design?.id !== it.id) { endDesign(); design = { id: it.id, bar: !folded }; }
  if (!design.hand && !design.away) { seek = null; design.wait = 3; }
}
function endDesign() { if (!design) return; design = null; const v = wasView; wasView = null; if (v) glideTo(v); else keepView(); }
function designStep() {
  if (pointers.size) return; if (!design && selected && !folded && !wide.matches) designing(); // デザイン欄を開いたまま、別の物を選んだとき
  if (!design) return; if (selected !== design.id || !byId(design.id) || design.bar && folded && !wide.matches) return endDesign(); // つかんでいる間は、指の下で部屋が動かないように待つ
  if (!design.wait || --design.wait || anims.has(design.id) && (design.wait = 1)) return; const to = closeView(byId(design.id)); if (to) { wasView ||= viewOf(goal); glideTo(to); }
}
// デザインがよく見える所。もう近くで見えていれば null。なるべく今の向きのまま、裏側と陰は避ける
function closeView(it) { if (defOf(it).kabe) return null; // 壁は大きいので、寄らずに部屋ごと見る
  const now = viewOf(goal), def = defOf(it), want = Math.min(stage.clientWidth, stage.clientHeight) * 0.32, first = howSeen(it, now); if (first.seen >= 0.6 && first.size >= want * 0.6 && first.size <= want * 2) return null;
  const mid = new THREE.Box3().setFromObject(views.get(it.id)).getCenter(new THREE.Vector3()), front = frontOf(it), el = now.el < EL_LOW && !def.ceil ? 0.6 : now.el, at = v => ({ ...v, x: clamp(mid.x, -S.w / 2, S.w / 2), y: clamp(mid.y, 0, WALL_H), z: clamp(mid.z, -S.d / 2, S.d / 2) });
  let zoom = Math.min(now.zoom, 0.5); for (let i = 0; i < 2; i++) { const { size } = howSeen(it, at({ ...now, el, zoom, az: front ?? now.az })); zoom = clamp(zoom * (size || 1) / want, 0.14, 1); } // 1回目はおおまかに、2回目で合わせる
  const tries = []; for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, Math.PI]) for (const e of def.ceil ? [el] : [...new Set([el, Math.max(el, 1.05)])]) tries.push({ v: at({ ...now, zoom, el: e, az: now.az + turn }), cost: Math.abs(turn) + Math.abs(e - el) * 0.8 });
  tries.sort((a, b) => a.cost - b.cost); let best = null;
  for (const { v, cost } of tries) { const face = front == null ? 1 : Math.cos(v.az - front), ok = face > (wallOfItem(it) ? 0.4 : -0.1), { seen } = howSeen(it, v); if (ok && seen >= 0.6) return v; const score = seen - cost * 0.05 - (ok ? 0 : 0.3); if (!best || score > best.score) best = { score, v }; }
  return best.v;
}
const wallOfItem = it => it.wall || it.p && byId(it.p)?.wall || it.on && byId(it.on)?.wall, frontOf = it => { if (it.on) return frameOf(it).r * Math.PI / 2; const n = wallOfItem(it); return Kabe.isFace(n) ? frameOf(it.wall ? it : byId(it.p)).r * Math.PI / 2 : n ? { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[n] : defOf(it).ceil ? null : it.r * Math.PI / 2; };
$('card').addEventListener('click', e => { if (!e.target.closest('header')) designing(); });
$('card').addEventListener('input', () => { if (design?.id !== selected) designing(); });
function find(it) { dim(); seek = { id: it.id, wait: 3 }; }
function dim() { $('glow').hidden = true; }
// カメラを人が動かしたら、そこからはその見え方が元になる
function handled() { tween = null; if (design) design.hand = true; else wasView = null; if (seek?.go) seek = null; dim(); }
function stopThere() { if (tween) { tween = null; Object.assign(goal, viewOf(cam)); if (seek?.go) seek = null; keepView(); } }
function glideTo(v) { Object.assign(goal, v); tween = CALM ? null : { from: viewOf(cam), t0: performance.now() }; keepView(); }
// 物だけを白く描いた絵を返す。others なら、手前にある家具に隠れた所は黒くなる
function maskOf(it, w, h, others) {
  const g = views.get(it.id), hid = [], hide = o => { if (o.visible) { o.visible = false; hid.push(o); } }, size = g.scale.x, px = new Uint8Array(w * h * 4), auto = renderer.shadowMap.autoUpdate, shown = g.visible;
  scene.children.forEach(o => { if (o !== furniture && !o.isLight) hide(o); }); g.scale.setScalar(1); renderer.shadowMap.autoUpdate = false;
  seenRT.setSize(w, h); renderer.setRenderTarget(seenRT); renderer.setClearColor(0, 0); renderer.clear(); renderer.autoClear = false;
  if (others) {
    furniture.traverse(o => { const m = o.material; if (o.isMesh && (m.transmission > 0 || m.transparent && m.opacity < 0.6)) hide(o); }); // ガラスの向こうは見える
    g.visible = false; scene.overrideMaterial = othersMat; renderer.render(scene, camera);
    while (hid.length && hid[hid.length - 1].isMesh) hid.pop().visible = true;
    scene.children.forEach(o => { if (o !== furniture && !o.isLight) hide(o); });
  }
  furniture.children.forEach(o => { if (o !== g) hide(o); }); g.visible = true; scene.overrideMaterial = itemMat; renderer.render(scene, camera);
  renderer.readRenderTargetPixels(seenRT, 0, 0, w, h, px);
  scene.overrideMaterial = null; renderer.autoClear = true; renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = auto; hid.forEach(o => { o.visible = true; }); g.visible = shown; g.scale.setScalar(size); return px;
}
// v の見え方にしたとき、it がどのくらい見えるか。seen: 見えている割合、size: 画面での大きさ(px)
function howSeen(it, v) {
  const was = viewOf(cam), W = stage.clientWidth, H = stage.clientHeight, k = Math.min(1, 800 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k), c = $('card'), own = wide.matches && !cardSpots[spotKey()];
  Object.assign(cam, v); placeCamera(); showItems(rise() > 0); let seen = 0, all = 0;
  if (views.get(it.id).visible) {
    const s = stage.getBoundingClientRect(), b = c.hidden || own ? null : c.getBoundingClientRect(), under = (x, y) => b && x > b.left - s.left && x < b.right - s.left && y > b.top - s.top && y < b.bottom - s.top; // カードに隠れる所は数えない
    camera.setViewOffset(w, h, -w / 2, -h / 2, w * 2, h * 2); let px = maskOf(it, w, h, false); camera.clearViewOffset(); for (let i = 0; i < px.length; i += 4) if (px[i] > 127) all += 4; // 画面の外へはみ出した所も数える
    if (all) { px = maskOf(it, w, h, true); for (let i = 0; i < px.length; i += 4) if (px[i] > 127 && !under((i / 4 % w + 0.5) / k, H - (Math.floor(i / 4 / w) + 0.5) / k)) seen++; }
  }
  Object.assign(cam, was); placeCamera(); redraw(); return { seen: all ? Math.min(1, seen / all) : 0, size: Math.sqrt(all) / k };
}
function bestView(it) {
  const now = viewOf(goal), first = howSeen(it, now); if (first.seen >= 0.4 && first.size >= SMALL) return null;
  const def = defOf(it), mid = new THREE.Box3().setFromObject(views.get(it.id)).getCenter(new THREE.Vector3()), low = now.el < EL_LOW && !def.ceil, base = { ...now, el: low ? 0.6 : now.el }, on = v => ({ ...v, x: clamp(mid.x, -S.w / 2, S.w / 2), y: clamp(mid.y, 0, WALL_H), z: clamp(mid.z, -S.d / 2, S.d / 2) });
  // 大きさは、物が見える向きで測る。壁の物は、裏からだと数えられない
  const face = wallOfItem(it), turnTo = face ? { n: 0, s: Math.PI, w: Math.PI / 2, e: -Math.PI / 2 }[face] : now.az, { size } = howSeen(it, on({ ...base, az: turnTo })), most = Math.min(stage.clientWidth, stage.clientHeight) * 0.6;
  let zoom = now.zoom; if (size < SMALL) zoom = Math.min(zoom, NEAR); else if (size > most) zoom = Math.max(zoom, Math.min(1, zoom * size / most));
  const near = zoom < 0.97, tries = [], els = [...new Set([base.el, def.ceil ? base.el : Math.max(base.el, 1.05)])]; let best = null;
  for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, Math.PI]) for (const el of els) tries.push({ v: { ...base, zoom, el, az: now.az + turn }, cost: Math.abs(turn) + Math.abs(el - base.el) * 0.8 });
  tries.sort((a, b) => a.cost - b.cost); const full = howSeen(it, on({ ...base, zoom, az: turnTo })).size; // 壁の物は、ななめすぎて細く見える向きも避ける
  for (const center of near ? [true] : [false, true]) { // 部屋の全体が見えているときは、なるべく回すだけにする
    for (const { v, cost } of tries) { const to = center ? on(v) : v, s = howSeen(it, to), seen = s.seen * (face && full ? Math.min(1, s.size / full / 0.7) : 1); if (seen >= 0.6) return to; const score = seen - cost * 0.05; if (seen && (!best || score > best.score)) best = { score, seen, to }; }
    if (best?.seen > 0.3) break;
  }
  return best && (best.seen > first.seen + 0.1 || size < SMALL) ? best.to : null; // どこから見ても隠れる物は、動かさずに光だけで教える
}
function seekStep(now) {
  designStep();
  if (tween) {
    const t = Math.min(1, (now - tween.t0) / 1000), e = t * t * (3 - 2 * t); for (const k of VIEW) cam[k] = mix(tween.from[k], goal[k], Math.max(0, e)); dirty = true; if (t >= 1) tween = null;
  }
  if (!seek) return; const it = byId(seek.id); if (!it || selected !== it.id || viewing) { seek = null; return; }
  if (seek.go) { if (!tween && VIEW.every(k => Math.abs(goal[k] - cam[k]) < 0.002)) { seek = null; shine(it); } return; }
  if (pointers.size || anims.has(it.id) || --seek.wait > 0) return; // 置いた動きと、一覧がしまわれるのを待つ
  const to = bestView(it); seek.go = true;
  if (to) { wasView ||= viewOf(goal); glideTo(to); const was = viewOf(cam); Object.assign(cam, to); placeCamera(); flipCard(views.get(it.id)); Object.assign(cam, was); placeCamera(); }
}
// 物の形に光らせる。部屋の絵とは別の紙に描いて重ねるので、部屋の絵は荒れない
function shine(it) {
  const W = stage.clientWidth, H = stage.clientHeight, box = new THREE.Box3().setFromObject(views.get(it.id)), v = new THREE.Vector3(); let l = W, r = 0, t = H, b = 0; placeCamera();
  for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  l = Math.max(0, Math.floor(l) - 2); t = Math.max(0, Math.floor(t) - 2); const w = Math.min(W, Math.ceil(r) + 2) - l, h = Math.min(H, Math.ceil(b) + 2) - t; if (w < 1 || h < 1) return;
  const k = Math.min(2, devicePixelRatio), pw = Math.round(w * k), ph = Math.round(h * k); camera.setViewOffset(W, H, l, t, w, h); const px = maskOf(it, pw, ph, false); camera.clearViewOffset(); redraw();
  const c = $('glow'), im = new ImageData(pw, ph); for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const o = (y * pw + x) * 4; im.data[o] = 255; im.data[o + 1] = 244; im.data[o + 2] = 205; im.data[o + 3] = px[((ph - 1 - y) * pw + x) * 4] * 0.55; }
  // 小さい物は形だけでは気づきにくいので、まわりに輪も出す
  const R = Math.hypot(w, h) / 2 + 14, ring = Math.max(w, h) < 64, m = ring ? Math.ceil(R + 3 - Math.min(w, h) / 2) : 0, g = c.getContext('2d'); c.width = pw + m * 2 * k; c.height = ph + m * 2 * k; g.putImageData(im, m * k, m * k);
  if (ring) { g.strokeStyle = '#fff4cdd8'; g.lineWidth = 2 * k; g.beginPath(); g.arc(c.width / 2, c.height / 2, R * k, 0, Math.PI * 2); g.stroke(); }
  Object.assign(c.style, { left: l - m + 'px', top: t - m + 'px', width: c.width / k + 'px', height: c.height / k + 'px' }); c.hidden = true; void c.offsetWidth; c.hidden = false;
}
$('glow').onanimationend = dim; for (const t of ['pointerdown', 'keydown']) addEventListener(t, dim, true);
$('goback').onclick = () => { const v = wasView; if (!v) return; seek = null; dim(); if (design) { design.away = !design.away; design.hand = false; if (design.away) glideTo(v); else { designing(); keepView(); } } else { wasView = null; glideTo(v); } canvas.focus({ preventScroll: true }); };

// つかんだ物を動かす先。見上げていて床や棚の面をうまく指せないときは、横の動きを左右、縦の動きを奥と手前にする
function under(y) {
  const f = drag.flat; if (!f) return onPlane(0, 1, 0, y);
  const a = (ptr.x - f.x) * f.k * camera.aspect, b = (ptr.y - f.y) * f.k * (y > camera.position.y && f.ceil ? -2 : 2), s = Math.sin(cam.az), c = Math.cos(cam.az); return spot.set(f.p.x + c * a - s * b, y, f.p.z - s * a - c * b);
}
const onPlane = (nx, ny, nz, c) => { plane.normal.set(nx, ny, nz); plane.constant = -c; return ray.ray.intersectPlane(plane, spot); };

function dragItem(it) {
  if (Kake.drag(it)) { placeView(it); drawMark(it, fits(it)); return redraw(); } if (Kake.is(it)) Kake.loose(it);
  const def = defOf(it);
  if (def.wall) {
    const was = frameOf(it); if (def.ita) drag.load ??= Ita.load(it); if (def.stick && Stick.drag(it)) { placeView(it); if (def.ita) Ita.unload(it, drag.load); drawMark(it, fitsAll(it)); return redraw(); }
    let best = null; Stick.drop(it);
    for (const n of ['n', 's', 'w', 'e'].filter(wallShown)) {
      const alongX = n === 'n' || n === 's', c = { n: -S.d / 2, s: S.d / 2, w: -S.w / 2, e: S.w / 2 }[n];
      const p = alongX ? onPlane(0, 0, 1, c) : onPlane(1, 0, 0, c); if (!p) continue;
      const u = alongX ? p.x : p.z, L = wallLen(n) / 2, off = Math.max(0, Math.abs(u) - L) + Math.max(0, -p.y, p.y - WALL_H);
      if (!best || off < best.off) best = { off, n, u, y: p.y };
    }
    best = Kabe.aim(it) || best; if (!best) return;
    it.wall = best.n; it.u = snap(best.u - (best.n === drag.from.wall ? drag.dx : 0), 0.125); it.y = snap(best.y - drag.dy, 0.125); if (def.ita) Ita.settle(it, best, drag.from, best.n === drag.from.wall ? drag.dx : 0, drag.dy); keepIn(it); if (def.ita) Ita.unload(it, drag.load); else { carry(it, was); kids(it).forEach(placeView); }
  } else if (def.small) {
    let best = null; const was = frameOf(it), ks = kids(it);
    for (const p of S.items) for (const s of seatsOf(p)) {
      if (ks.includes(p) || p.wall && !wallShown(p.wall) || !canHold(p, it, s)) continue; const { steps, top } = defOf(p);
      const h = under(steps ? frameOf(p).y + steps[s][4] : defOf(p).pad ? topAt(p, it) : defOf(p).nest && def.cat ? 0.12 : top); if (!h || !inside(h.x, h.z, deckOf(p, s))) continue;
      const far = drag.flat ? Math.abs(h.clone().project(camera).y - ptr.y) : h.distanceTo(camera.position); if (!best || far < best.far) best = { far, p: p.id, s, x: h.x, z: h.z };
    }
    if (best) { if ((def.lean || def.turns) && it.p !== best.p) it.r = frameOf(byId(best.p)).r; seat(it, best.p, best.s); } else { delete it.p; delete it.s; const h = under(0); if (!h) return; best = { x: h.x, z: h.z }; }
    if (def.cat) Nest.drag(it, drag.from); const claw = defOf(it).reach && clawSpot(it, best.x, best.z, 0.45, true); if (claw) Object.assign(it, claw); else { it.x = snap(best.x, 0.0625); it.z = snap(best.z, 0.0625); keepIn(it); }
    if (ks.length) { carry(it, was); ks.forEach(placeView); } // クッションの上の猫も一緒に
  } else {
    const h = under(drag.y); if (!h) return;
    const x0 = it.x, z0 = it.z, was = frameOf(it), ride = Kabe.ride(it), rideOn = Ita.ride(it), rideUnder = Nidan.ride(it); const step = def.eave ? 0.0625 : 0.125; it.x = snap(h.x - drag.dx, step); it.z = snap(h.z - drag.dz, step); const want = { x: it.x, z: it.z }; Kabe.snug(it); keepIn(it); if (def.nidan || it.t === 'oloft') { rideUnder(); Nidan.snug(it, drag.from, want); keepIn(it); Nidan.show(it); } ride(); rideOn();
    if (def.nidan) { carry(it, was); kids(it).forEach(placeView); } else kids(it).forEach(k => { k.x += it.x - x0; k.z += it.z - z0; placeView(k); });
  }
  placeView(it); drawMark(it, fitsAll(it)); setLamps();
}

canvas.addEventListener('pointerdown', e => {
  if (e.button > 2) return; if (e.button === 1) e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  stopThere(); pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) { if (drag?.moved && drag.it) cancelDrag(); drag = tap = null; const [a, b] = [...pointers.values()], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, d = Math.hypot(a[0] - b[0], a[1] - b[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]); pinch = { d, x, y, t, d0: d, x0: x, y0: y, t0: t, p: pointAt({ clientX: x, clientY: y }) }; return; }
  if (pointers.size > 2) return;
  aim(e); const hit = e.button === 0 && !e.shiftKey && !viewing && pick();
  drag = { x: e.clientX, y0: e.clientY, moved: false, turn: shot.on && shot.inside ? e.button !== 2 : e.button === 2 };
  if (!hit && !drag.turn) drag.at = pointAt(e); // 空いた所は部屋をつかむ。右ボタンは回す。写真モードで部屋の中にいるときは逆で、ふつうのドラッグで見回す
  if (hit) {
    const { it, point } = hit, g = views.get(it.id).position;
    Object.assign(drag, { it, before: JSON.stringify(S), from: { ...it }, y: point.y, dx: Kabe.isFace(it.wall) ? Kabe.du(it, point, g) : it.wall ? (it.wall === 'n' || it.wall === 's' ? point.x - g.x : point.z - g.z) : point.x - g.x, dz: point.z - g.z, dy: point.y - g.y });
    if (rise() && !it.wall && (Math.abs(ray.ray.direction.y) < 0.22 || !defOf(it).ceil && camera.position.y < point.y + 0.3)) drag.flat = { ceil: defOf(it).ceil, x: ptr.x, y: ptr.y, p: (defOf(it).small ? g : point).clone(), k: Math.tan(camera.fov * Math.PI / 360) * point.clone().sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3())) };
    select(it.id);
  }
});
canvas.addEventListener('pointermove', e => {
  const last = pointers.get(e.pointerId);
  if (!last) { if (e.pointerType === 'mouse' && !viewing) { aim(e); canvas.style.cursor = pick() ? 'pointer' : 'grab'; } return; }
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) { const [a, b] = [...pointers.values()], d = Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, t = Math.atan2(b[1] - a[1], b[0] - a[0]), bend = from => Math.atan2(Math.sin(t - from), Math.cos(t - from)); if (!pinch) return;
    if (!pinch.mode) { // 指の間を広げたら拡大、ひねるか2本そろえて動かしたら回す
      pinch.mode = Math.abs(d - pinch.d0) > 22 ? 'zoom' : Math.hypot(x - pinch.x0, y - pinch.y0) > 14 ? 'turn' : Math.abs(bend(pinch.t0)) * pinch.d0 > 26 ? 'twist' : ''; if (pinch.mode) Object.assign(pinch, { d, x, y, t }); return;
    }
    if (pinch.mode === 'twist') { turnView(-bend(pinch.t) / 0.008, 0); pinch.t = t; return; }
    if (pinch.mode === 'turn') { turnView(x - pinch.x, y - pinch.y); Object.assign(pinch, { d, x, y }); return; }
    { zoomBy(pinch.d / d, pinch.p); slide(x - pinch.x, y - pinch.y); follow(); Object.assign(pinch, { d, x, y }); } return; }
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y0) < 5) return;
  drag.moved = true; canvas.style.cursor = 'grabbing';
  if (drag.it) { document.body.classList.add('moving'); aim(e); dragItem(drag.it); }
  else if (!drag.turn) haul(e, last, drag.at);
  else turnView(e.clientX - last[0], e.clientY - last[1]);
});
function cancelDrag() { const now = drag.it, was = drag.from; S = JSON.parse(drag.before); if (now && now.t === 'cat' && now.pose !== was.pose) buildView(byId(now.id)); S.items.forEach(placeView); touchUp(); setLamps(); showCard(); }
function release(e) {
  if (!pointers.delete(e.pointerId)) return; pinch = null; const spot = !pointers.size && drag && !drag.moved ? pointAt(e) : null; // 一覧が隠れて部屋の位置が変わる前に、押した所を覚える
  canvas.style.cursor = 'grab'; if (!pointers.size) { document.body.classList.remove('moving'); makeRoom(); }
  const d = drag; if (!d || pointers.size) return;
  if (d.moved || e.type !== 'pointerup' || e.button) tap = null;
  else if (tap && e.timeStamp - tap.t < 380 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 24) { // 2回押した場所をアップにする
    const p = tap.p; tap = drag = null; select(null); if (p) comeClose(p); return;
  } else tap = { t: e.timeStamp, x: e.clientX, y: e.clientY, p: spot };
  if (d.it && d.moved) {
    if (e.type === 'pointercancel') cancelDrag();
    else if (fitsAll(d.it)) { showCard(); if (JSON.stringify(S) !== d.before) commit(); }
    else { cancelDrag(); toast('ほかの物とぶつかるので、元の場所に戻しました'); }
  } else if (!d.it && !d.moved) { if (shot.on) { if (e.type === 'pointerup' && !e.button) focusAt(e); } else { select(null); if (spot && (spot.y < 0.02 || roomPart !== 'floor') && !$('roomset').hidden && yukaOn() && Yuka.tap(spot.x, spot.z)) { texOpen = ''; drawRoomTab(); showPicked(); } } }
  drag = null;
}
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => {
  e.preventDefault(); if (viewing) wake(); const same = roll && e.timeStamp - roll.t < 400 && Math.hypot(e.clientX - roll.x, e.clientY - roll.y) < 6;
  if (!same) roll = { x: e.clientX, y: e.clientY, p: pointAt(e) }; roll.t = e.timeStamp; zoomBy(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -300, 300) * 0.0012), roll.p);
}, { passive: false });

addEventListener('keydown', e => {
  if (e.target.matches('input') || e.altKey || drag || shot.busy || $('shot').open || $('about').open) return;
  const it = selected && byId(selected), k = e.key.toLowerCase();
  if (!e.ctrlKey && !e.metaKey) { if (k === '+' || k === ';' || k === '=') zoomBy(0.8, it ? views.get(it.id).position : goal); if (k === '-') zoomBy(1.25); if (k === '0') seeAll(); }
  if (viewing) { if (k === 'q' || k === 'arrowleft') orbit(-1); if (k === 'e' || k === 'arrowright') orbit(1); if (k === 'escape') setViewing(false); return; }
  if (e.ctrlKey || e.metaKey) { if (k === 'z') { e.preventDefault(); travel(e.shiftKey ? 1 : -1); } if (k === 'y') { e.preventDefault(); travel(1); } return; }
  if (k === 'q') orbit(-1); if (k === 'e') orbit(1);
  if (!it) return;
  if (k === 'r' && !defOf(it).wall) turnItem(it);
  if (k === 'd') copyItem(it);
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); removeItem(it); }
  if (k === 'escape') select(null);
  const arrow = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  if (arrow && !e.target.closest('#shelf')) { e.preventDefault(); nudge(it, ...arrow); }
});
function orbit(dir) { handled(); goal.az = (Math.round((goal.az - 0.72) / (Math.PI / 2)) + dir) * Math.PI / 2 + 0.72; if (CALM) cam.az = goal.az; keepView(); }

// ---------- 下の棚(カタログ)と部屋の設定 ----------
let thumbGL, thumbScene, thumbCam, thumbSun, thumbHemi; const thumbs = {};
function thumbLook() { if (thumbGL) { thumbScene.environment = REAL ? thumbScene.userData.env || (thumbScene.userData.env = studio(thumbGL)) : null; thumbSun.intensity = REAL ? 2 : 2.1; thumbHemi.intensity = REAL ? 0.5 : 1.7; } }
function shoot(key, fill, dir, tight, px = 176) {
  if (thumbs[key]) return thumbs[key];
  if (!thumbGL) {
    thumbGL = new THREE.WebGLRenderer({ antialias: true, alpha: true }); thumbGL.setSize(176, 176, false);
    thumbScene = new THREE.Scene(); thumbCam = new THREE.PerspectiveCamera(22, 1, 0.1, 50);
    thumbSun = new THREE.DirectionalLight('#fff', 2.1); thumbSun.position.set(3, 5, 4); thumbHemi = new THREE.HemisphereLight('#fff', '#d8c7c0', 1.7); thumbScene.add(thumbSun, thumbHemi); thumbLook();
  }
  const g = new THREE.Group(), keep = envPower; OKU.set(99, 99); fill(g); thumbScene.add(g); if (REAL) setEnvPower(0.62);
  const ball = new THREE.Box3().setFromObject(g).getBoundingSphere(new THREE.Sphere()), r = ball.radius / Math.sin(0.19) * tight;
  thumbCam.position.set(...dir).setLength(r).add(ball.center); thumbCam.lookAt(ball.center);
  if (px !== 176) thumbGL.setSize(px, px, false);
  thumbGL.render(thumbScene, thumbCam); thumbScene.remove(g); OKU.set(S.w / 2, S.d / 2); if (REAL) setEnvPower(keep);
  thumbs[key] = thumbGL.domElement.toDataURL(); if (px !== 176) thumbGL.setSize(176, 176, false);
  return thumbs[key];
}
const thumbKey = (t, pose) => look + t + (pose ? '.' + pose : '');
function thumb(t, pose) {
  const pat = CATALOG[t].pats?.[pose] && pose, def = pose && !pat ? FORMS[t][pose] : CATALOG[t];
  return shoot(thumbKey(t, pose), g => (def.icon || def.build)(kitFor(g, def, { pose: pat ? undefined : pose, pat, lit: !!def.light || !!def.glows, len: def.flush ? 0 : def.least ?? 0.14 })), def.ceil ? [0.6, def.flush ? -0.7 : 0.12, 1] : def.wall ? [0.45, 0.2, 1] : def.rug ? [0.5, 1.3, 1] : [0.75, 0.6, 1], 0.93);
}
const kindThumb = k => shoot('kind' + k, g => new Kit(g).ball(0.12, 0, 0, 0, { m: k, c: KINDS[k].pal[0] }), [0.4, 0.5, 1], 0.6);
let sub = '', roomPart = 'floor', tab = 'rest', taste = 'all', pumping = false;
// 一覧の画像は、1コマに少しずつ作る(家具が増えても画面が止まらないように)
function pump() {
  const t0 = performance.now(); let img; pumping = false;
  while ((img = document.querySelector('#goods img[data-thumb]'))) { if (performance.now() - t0 > 10) { pumping = true; requestAnimationFrame(pump); return; } try { img.src = thumb(img.dataset.thumb, img.dataset.pose); } catch (e) { console.error('一覧の絵を作れません', img.dataset.thumb, e); } img.removeAttribute('data-thumb'); }
}
const goodsHTML = list => list.map(([t, d, p]) => { const at = p ? ` data-pose="${p}"` : '', url = thumbs[thumbKey(t, p)]; return `<button data-add="${t}"${at}><img ${url ? `src="${url}"` : `data-thumb="${t}"${at}`} alt="" width="88" height="88" draggable="false"><span>${d.label || d.name}</span>${formCount(t, d)}</button>`; }).join('');
// 検索(find.js の findItems)。開いている間は、タブの代わりに文字を入れる欄を出す
const seeking = () => document.body.classList.contains('seeking');
function drawFound() {
  const q = $('seektext').value.trim(), list = findItems(q); $('seekclear').hidden = !q;
  $('seeknote').textContent = !q ? '家具と小物を、ぜんぶのタブから探します' : list.length ? `${list.length}件見つかりました` : '見つかりませんでした。短い言葉や、別の呼び方でも試してください';
  $('goods').innerHTML = goodsHTML(list.map(([t, d, , p]) => [t, d, p || formFor(t, 'all')])); $('goods').scrollLeft = $('goods').scrollTop = 0; if (!pumping) pump();
}
function seekMode(on) {
  document.body.classList.toggle('seeking', on); $('seekrow').hidden = $('seeknote').hidden = !on;
  if (!on) { openTab(tab); return $('seek').focus({ preventScroll: true }); }
  for (const k of ['tastes', 'subrow', 'plans', 'plankinds', 'roomset', 'roomkinds']) $(k).hidden = true;
  $('goods').hidden = false; $('goods').classList.remove('tall'); $('seektext').value = ''; drawFound(); $('seektext').focus();
}
function openTab(id) {
  if (seeking()) { if (id === tab) return drawFound(); document.body.classList.remove('seeking'); $('seekrow').hidden = $('seeknote').hidden = true; }
  tab = id; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === id));
  $('goods').hidden = id === 'room' || id === 'plans'; $('tastes').hidden = $('goods').hidden || id === 'season'; $('goods').classList.toggle('tall', id === 'season'); $('roomset').hidden = $('roomkinds').hidden = id !== 'room'; $('plans').hidden = $('plankinds').hidden = id !== 'plans';
  $('subrow').hidden = true; if (id === 'plans') return drawPlans();
  if (id === 'room') { drawRoomTab(); return showPicked(); }
const suits = (t, d) => id === 'season' || taste === 'all' || d.cat || d.steps && !d.split || inTaste(t, d, taste);
  const subs = id === 'small' ? Object.keys(SUBS).filter(n => [...SUB_IDS[n]].some(t => suits(t, CATALOG[t]))) : []; if (!subs.includes(sub)) sub = ''; // テーマに合う物がない種類のボタンは出さない
  $('subrow').hidden = !subs.length; $('subs').innerHTML = [['', 'すべて'], ...subs.map(n => [n, n])].map(([k, n]) => `<button data-sub="${k}" aria-pressed="${k === sub}">${n}</button>`).join('');
  $('tastesel').value = taste; $('tastepick').classList.toggle('on', taste !== 'all'); $('tastepick').firstElementChild.textContent = taste === 'all' ? 'テーマ' : $('tastesel').selectedOptions[0].textContent;
  const list = Object.entries(CATALOG).filter(([t, d]) => (sub ? SUB_IDS[sub].has(t) : tabOf(d) === id) && suits(t, d)).sort(byKind);
  $('goods').innerHTML = goodsHTML(list.map(([t, d]) => [t, d, id === 'season' ? undefined : formFor(t, taste)]));
  document.querySelectorAll('#tastes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.taste === taste)); if (!pumping) pump();
  $('goods').scrollLeft = $('goods').scrollTop = 0;
}
// 素材と景色の見本は tiles.jpg に横8つずつ並んでいる。at は最初の番号
const TILES = { real: { floor: 10, wall: 0, ceil: 16 }, toy: { floor: 25, wall: 20, ceil: 30 }, view: 33 }, ROOM_PARTS = [['floor', '床'], ['wall', '壁'], ['low', '下の壁'], ['ceil', '天井'], ['soil', 'よごれ'], ['view', '窓の外'], ['light', '明るさ'], ['size', '部屋の広さ']].filter(([k]) => isOut('部屋の設定', k)); if (ROOM_PARTS.length > 7) $('roomkinds').style.setProperty('--gap', '.95vw'); // ボタンが8つのときは、スマホで1列に入るようにつめる
const tile = (data, on, name, n) => `<button ${data} aria-pressed="${on}"><i${typeof n === 'number' ? ` style="background-position:${n % 8 / 7 * 100}% ${Math.floor(n / 8) / 5 * 100}%"></i>` : n}${name}</button>`;
function texTile(key) { const q = imgOf(TEX[key].get()), url = q && photos[q.id]?.url; return tile(`data-tex="${key}"`, !!q, '手持ちの画像', url ? ` class="pic" style="background-image:url('${url}')"></i>` : ` class="pic">${PICTURE}</i>`); }
function showPicked() { // 選んでいる素材が、横に並んだ列の外に隠れないようにする
  $('roomset').scrollTop = 0; for (const b of $('roomset').querySelectorAll('.tiles [aria-pressed=true]')) if (b.offsetWidth) { const r = b.parentNode, a = b.getBoundingClientRect(), c = r.getBoundingClientRect(); r.scrollLeft += a.left - c.left - (c.width - a.width) / 2; }
}
// 仕切り壁があるときの、床を変える所の見取り図。カメラの向きに合わせて、90度ずつ回す
let yukaTurn = 0; const yukaSide = () => Math.round((cam.az - 0.72) / (Math.PI / 2)), yukaOn = () => ['floor', 'wall', 'low'].includes(roomPart) && Yuka.many() && isOut('変更', roomPart === 'floor' ? '部屋ごとの床' : '部屋ごとの壁');
function drawYuka() {
  drawCut(); $('yukaset').hidden = !yukaOn(); if ($('yukaset').hidden) return; yukaTurn = yukaSide();
  const box = $('yukamap'), was = box.contains(document.activeElement) && document.activeElement.dataset.yuka; box.innerHTML = Yuka.map(roomPart); const s = box.firstChild, [x, y, w, h] = s.getAttribute('viewBox').split(' ');
  if (yukaTurn % 2) s.setAttribute('viewBox', [y, x, h, w].join(' ')); s.innerHTML = `<g transform="rotate(${yukaTurn * 90})">${s.innerHTML}</g>`; $('yukaall').setAttribute('aria-pressed', Yuka.at() < 0); if (was) box.querySelector(`[data-yuka="${was}"]`)?.focus({ preventScroll: true });
}
function turnYuka() { if (yukaTurn !== yukaSide() && !$('roomset').hidden && yukaOn()) drawYuka(); }
function pickYuka(i) { Yuka.pick(i); texOpen = ''; drawRoomTab(); showPicked(); }
$('yukamap').onclick = e => { const p = e.target.closest('[data-yuka]'); if (p) pickYuka(+p.dataset.yuka); };
$('yukamap').onkeydown = e => { const p = e.target.closest('[data-yuka]'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); pickYuka(+p.dataset.yuka); } };
$('yukaall').onclick = e => { e.stopPropagation(); pickYuka(-1); };
function drawRoomTab() {
  const at = TILES[look], wallN = (REAL ? REAL_WALLS : WALLPAPERS).findIndex(e => e[0] === S.paper), wl = Yuka.getWall(), own = imgOf(S.paper) && photos[imgOf(S.paper).id]?.url; $('roomset').dataset.part = roomPart; $('roomset').classList.remove('duo');
  $('roomkinds').innerHTML = ROOM_PARTS.map(([k, n]) => `<button data-part="${k}" aria-pressed="${k === roomPart}">${n}</button>`).join('');
  drawGlow();
  $('wnum').textContent = S.w.toFixed(1) + ' m'; $('dnum').textContent = S.d.toFixed(1) + ' m';
  $('papers').innerHTML = (REAL ? REAL_WALLS : WALLPAPERS).map(([k, n], i) => isOut(REAL ? 'リアルの壁' : 'シンプルの壁', k) ? tile(`data-paper="${k}"`, wl.paper === k, n, isTile(k) ? tilePic(k) : at.wall + i) : '').join('') + texTile('wall');
  drawTex('view'); drawVista();
  $('views').innerHTML = texTile('view') + viewsFor(REAL).map(([k, n], i) => isOut('景色', k) ? tile(`data-view="${k}"`, S.view === k, n, VIEW_PIC[k] ? ` class="pic" style="background-image:url('views/${k}.jpg')"></i>` : TILES.view + i) : '').join('');
  const fl = Yuka.get(); drawYuka();
  $('floors').innerHTML = (REAL ? REAL_FLOORS : FLOORS).map(([k, n], i) => isOut(REAL ? 'リアルの床' : 'シンプルの床', k) ? tile(`data-floor="${k}"`, fl.f === k, n, k === 'tatami1' || isTile(k) ? tilePic(k) : at.floor + i - (i > (REAL ? REAL_FLOORS : FLOORS).findIndex(e => e[0] === 'tatami1'))) : '').join('') + texTile('floor');
  $('wallcs').innerHTML = (isTile(wl.paper) ? tileColors() : REAL ? REAL_WALL_COLORS : WALL_COLORS).map(c => `<button style="--c:${c}" data-wallc="${c}" aria-label="壁の色 ${c}" aria-pressed="${wl.wallc === c}"></button>`).join('');
  $('wallany').value = wl.wallc || S.wallc; $('wallcolors').hidden = drawTex('wall'); $('floorcolors').hidden = drawTex('floor') || !fl.f || !REAL && !isTile(fl.f);
  drawDuo('wall', wl.paper, wl.wallc2); drawDuo('floor', fl.f, fl.c2);
  $('ceils').innerHTML = ceilsNow().map(([k, n], i) => !isOut(REAL ? 'リアルの天井' : 'シンプルの天井', k) ? '' : tile(`data-ceil="${k}"`, ceilOf(S)[0] === k, n, k === 'wall' ? own ? ` class="pic" style="background-image:url('${own}')"></i>` : isTile(S.paper) ? tilePic(S.paper) : at.wall + Math.max(0, wallN) : k === 'white' ? TILES.real.ceil : at.ceil + i)).join('');
  drawSoil(); drawLow(); const cc = S.ceilc || ceilOf(S)[2]; $('ceilcolors').hidden = !cc; $('ceilany').value = cc || '#ffffff'; $('ceilcs').innerHTML = (REAL ? REAL_CEIL_COLORS : TOY_CEIL_COLORS).map(c => `<button style="--c:${c}" data-ceilc="${c}" aria-label="天井の色 ${c}" aria-pressed="${cc === c}"></button>`).join('');
  if (REAL || isTile(fl.f)) { $('floorcs').innerHTML = (isTile(fl.f) ? tileColors() : REAL_FLOOR_COLORS).map(c => `<button style="--c:${c}" data-floorc="${c}" aria-label="床の色 ${c}" aria-pressed="${fl.c === c}"></button>`).join(''); $('floorany').value = fl.c || S.floorc || '#ffffff'; }
}
// タイルの2色目。key: floor(床) wall(壁) low(下の壁)
const tilePic = k => ` class="pic" style="background-image:url('floors/${k}${REAL ? '' : '-toy'}.jpg')"></i>`;
function drawDuo(key, kind, c2) {
  const box = $(key + 'colors2'); box.hidden = $(key + 'colors').hidden || !isTile(kind); if (roomPart === key) $('roomset').classList.toggle('duo', !box.hidden); if (box.hidden) return; const now = c2 || (kind === 'ichitile' ? tileTwo() : '');
  $(key + 'cs2').innerHTML = (kind === 'ichitile' ? '' : `<button class="none" data-duo="${key}" data-c="" aria-label="2色目なし" aria-pressed="${!now}"></button>`) + tileColors().filter((c, i) => i !== 2).map(c => `<button style="--c:${c}" data-duo="${key}" data-c="${c}" aria-label="2色目 ${c}" aria-pressed="${now === c}"></button>`).join(''); $(key + 'any2').value = now || '#ffffff';
}
function setDuo(key, c) { if (key === 'floor') { const f = Yuka.get(); if (f.f) Yuka.set(f.f, f.c, c); } else Yuka.setWall(w => { if (!isTile(key === 'low' ? w.low : w.paper)) return; if (c) w[key + 'c2'] = c; else delete w[key + 'c2']; }); }
function setOff(on) { const l = (S.off || []).filter(t => t !== S.time); if (on) l.push(S.time); if (l.length) S.off = l; else delete S.off; setTime(); }
$('lampson').onclick = $('lampsoff').onclick = e => { e.stopPropagation(); const on = e.currentTarget.id === 'lampsoff'; if (on === roomOff()) return; setOff(on); commit(); };
function drawGlow() { $('lampstime').textContent = TIMES[S.time].name + 'の明かり'; $('lampson').setAttribute('aria-pressed', !roomOff()); $('lampsoff').setAttribute('aria-pressed', roomOff()); const g = S.glow ?? 1, t = Math.round(g * 100) + '%'; $('glow').value = g; $('glow').setAttribute('aria-valuetext', t); $('glownum').textContent = t; $('glowback').disabled = g === 1; }
function setGlow(v) { if (v === 1) delete S.glow; else S.glow = v; setLamps(); drawGlow(); }
$('glow').oninput = () => setGlow(clamp(+$('glow').value, 0.1, 2));
$('glow').onchange = () => { if (!S.items.some(litNow)) toast('明かりをつけると、強さが変わります'); commit(); };
$('glowback').onclick = e => { e.stopPropagation(); setGlow(1); commit(); };
function resize(key, by) {
  const before = JSON.stringify(S), v = clamp(S[key] + by, 3, 7); if (v === S[key]) return;
  const roots = S.items.filter(i => !i.p).sort((a, b) => !!a.on - !!b.on).map(i => [i, frameOf(i)]); Kabe.stretch(key, S[key], v); Taka.stretch(key, S[key], v); S[key] = v;
  roots.forEach(([it, was]) => { keepIn(it); carry(it, was); });
  if (!S.items.every(i => i.on || fits(i))) { S = JSON.parse(before); return toast('家具がぶつかるので、これ以上せまくできません'); }
  rebuild(); drawRoomTab(); commit();
}
$('tabs').innerHTML = [['plans', 'レイアウト'], ['room', '部屋の設定'], ...GROUPS.filter(([k]) => Object.values(CATALOG).some(d => tabOf(d) === k))].map(([k, n]) => `<button role="tab" data-tab="${k}">${n}</button>`).join('');
$('tastes').innerHTML = [['all', 'すべて'], ['modern', 'モダン'], ['country', 'カントリー'], ['romance', 'ロマンティック'], ['japan', '和風'], ['retro', 'レトロ'], ['dim', '特殊'], ['basic', 'ベーシック']].filter(([k]) => k === 'all' || isOut('テーマ', k)).map(([k, n]) => `<button data-taste="${k}">${n}</button>`).join('');
$('tastesel').innerHTML = [...$('tastes').children].map(b => `<option value="${b.dataset.taste}">${b.textContent}</option>`).join('');
$('tastesel').onchange = e => { taste = e.target.value; openTab(tab); };
$('subs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = $('subs').scrollLeft; sub = b.dataset.sub; openTab(tab); $('subs').scrollLeft = x; $('subs').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };
$('seek').onclick = () => seekMode(true); $('seekclose').onclick = () => seekMode(false); $('seekclear').onclick = () => { $('seektext').value = ''; drawFound(); $('seektext').focus(); };
$('seektext').oninput = drawFound; $('seektext').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape' && !e.isComposing) seekMode(false); };
$('tastes').onclick = e => { const b = e.target.closest('button'); if (b) { taste = b.dataset.taste; openTab(tab); } };
$('roomkinds').onclick = e => { const b = e.target.closest('button'); if (b) { roomPart = b.dataset.part; texOpen = ''; drawRoomTab(); showPicked(); $('roomkinds').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) openTab(b.dataset.tab); };
$('goods').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (seeking() && innerWidth <= 640) seekMode(false); addItem(b.dataset.add, b.dataset.pose); };
$('goods').addEventListener('wheel', e => { if (!beside() && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('goods').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
$('roomset').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.closest('.tex')) return; const d = b.dataset;
  if (d.tex) return openTex(d.tex); texOpen = '';
  if (d.size) return resize(d.size, +d.by);
  if (d.duo) setDuo(d.duo, d.c); else if (d.soil !== undefined || d.soilf !== undefined) { const k = d.soil !== undefined ? 'soil' : 'soilf'; if (d[k]) S[k] = d[k]; else delete S[k]; } else if (d.low !== undefined) Yuka.setWall(w => { if (d.low) { const was = w.low; w.low = d.low; w.lowh ??= DADO_H; if (!was || !isRelief(was) || !isRelief(d.low)) w.lowc = lowFirst(d.low, REAL); } else { delete w.low; delete w.lowc; delete w.lowh; } if (!isTile(d.low)) delete w.lowc2; }); else if (d.lowc) Yuka.setWall(w => { if (w.low) w.lowc = d.lowc; }); else if (d.ceil) { S.ceil = d.ceil; if (d.ceil === 'white') delete S.ceil; delete S.ceilc; } else if (d.ceilc) S.ceilc = d.ceilc; else if (d.view) S.view = d.view; else if (d.paper) Yuka.setWall(w => { w.paper = d.paper; if (REAL) w.wallc = REAL_WALLS.find(e => e[0] === d.paper)[2]; else if (d.paper === 'ichitile' && new THREE.Color(w.wallc).getHSL({}).l > 0.8) w.wallc = TILE_TOY.ichitile; if (!isTile(d.paper)) delete w.wallc2; }); // シンプルの市松は、うすい色のままだと模様が見えない
   else if (d.floor) Yuka.set(d.floor, REAL && REAL_FLOORS.find(e => e[0] === d.floor)[2], Yuka.get().c2); else if (d.floorc) Yuka.set(Yuka.get().f, d.floorc, Yuka.get().c2); else if (d.wallc) Yuka.setWall(w => { w.wallc = d.wallc; }); else return;
  if (d.ceil || d.ceilc) { ceilOld = true; lookUp(); drawRoomTab(); return commit(); }
  buildRoom(); if (d.view) { setTime(); if (!S.items.some(i => defOf(i).hole)) toast('窓を置くと、外の景色が見えます'); } drawRoomTab(); commit();
};
// 部屋のよごれ(grime.js)の、選ぶ欄と強さ
function drawSoil() {
  if (roomPart !== 'soil') return; const p = Math.round((S.soilp ?? SOIL_P) * 100) + '%', row = (key, list, floor, base) => list.filter(([k]) => !k || isOut(floor ? '床のよごれ' : '壁のよごれ', k)).map(([k, n]) => tile(`data-${key}="${k}"`, (S[key] || '') === k, n, ` class="pic" style="background-image:url('${Soil.swatch(floor, k, base)}')"></i>`)).join('');
  $('soils').innerHTML = row('soil', SOILS, false, S.wallc); $('soilfs').innerHTML = row('soilf', SOIL_FLOORS, true, S.floorc || '#c99a68'); $('soilset').hidden = !S.soil && !S.soilf; $('soilp').value = S.soilp ?? SOIL_P; $('soilp').setAttribute('aria-valuetext', p); $('soilnum').textContent = p;
}
$('soilp').oninput = () => { S.soilp = clamp(+$('soilp').value, 0.1, 1); $('soilnum').textContent = Math.round(S.soilp * 100) + '%'; Soil.rough = true; buildRoom(); Soil.rough = false; }; // 動かしている間は、あらい絵で見せる
$('soilp').onchange = () => { buildRoom(); drawRoomTab(); commit(); };
// 下の壁の、選ぶ欄と色と高さ
const LOW_ART = { '': '<path d="M0 0h72v60H0z" fill="#ece7de"/><path d="M0 55h72v5H0z" fill="#fffdf8"/>', frame: '<path d="M0 0h72v24H0z" fill="#d9b8b0"/><path d="M0 24h72v36H0z" fill="#f1ebe0"/><path d="M0 23h72v3H0z" fill="#fffdf8"/><path d="M0 26h72v1H0z" fill="#b9ad9c"/><path d="M8 32h24v20H8zM40 32h24v20H40z" fill="none" stroke="#b9ad9c" stroke-width="1.6"/><path d="M0 56h72v4H0z" fill="#fffdf8"/>', slat: '<path d="M0 0h72v24H0z" fill="#d9b8b0"/><path d="M0 24h72v36H0z" fill="#f1ebe0"/><path d="M0 23h72v3H0z" fill="#fffdf8"/><path d="M0 26h72v1H0z" fill="#b9ad9c"/><path d="M9 27v29M18 27v29M27 27v29M36 27v29M45 27v29M54 27v29M63 27v29" stroke="#b9ad9c" stroke-width="1.4"/><path d="M0 56h72v4H0z" fill="#fffdf8"/>' };
function drawLow() {
  const wl = Yuka.getWall(), now = wl.low, at = TILES[look].wall, from = REAL ? REAL_WALLS : WALLPAPERS, c = wl.lowc;
  $('lows').innerHTML = lowKinds(REAL).filter(([k]) => !k || (DADO.some(e => e[0] === k) ? isOut('下の壁', k) : isOut(REAL ? 'リアルの壁' : 'シンプルの壁', k))).map(([k, n]) => tile(`data-low="${k}"`, now === k, n, k in LOW_ART ? ` class="art"><svg viewBox="0 0 72 60" preserveAspectRatio="none" aria-hidden="true">${LOW_ART[k]}</svg></i>` : isTile(k) ? tilePic(k) : at + from.findIndex(e => e[0] === k))).join('');
  $('lowcolors').hidden = $('lowset').hidden = !now; drawDuo('low', now, wl.lowc2); if (!now) return; const list = isTile(now) ? tileColors() : REAL ? REAL_LOW_COLORS : TOY_LOW_COLORS;
  $('lowcs').innerHTML = list.map(q => `<button style="--c:${q}" data-lowc="${q}" aria-label="下の壁の色 ${q}" aria-pressed="${c === q}"></button>`).join(''); $('lowany').value = c || '#efe9dd'; lowText(wl.lowh);
}
function lowText(h = lowH()) { const t = Math.round(h * 100) + ' cm'; $('lowh').value = h; $('lowh').setAttribute('aria-valuetext', t); $('lownum').textContent = t; }
$('lowh').oninput = () => { const h = clamp(+$('lowh').value, DADO_MIN, DADO_MAX); Yuka.setWall(w => { if (w.low) w.lowh = h; }); lowText(h); redraw(); };
$('lowany').oninput = e => { Yuka.setWall(w => { if (w.low) w.lowc = e.target.value; }); buildRoom(); };
$('lowh').onchange = $('lowany').onchange = () => { drawRoomTab(); commit(); };
$('wallany').oninput = e => { Yuka.setWall(w => { w.wallc = e.target.value; }); buildRoom(); };
$('floorany').oninput = e => { Yuka.set(Yuka.get().f || S.floor, e.target.value, Yuka.get().c2); buildRoom(); };
for (const k of ['floor', 'wall', 'low']) { $(k + 'any2').oninput = e => { setDuo(k, e.target.value); buildRoom(); }; $(k + 'any2').onchange = () => { drawRoomTab(); commit(); }; }
$('ceilany').oninput = e => { S.ceilc = e.target.value; ceilOld = true; lookUp(); };
$('floorany').onchange = $('wallany').onchange = $('ceilany').onchange = () => { drawRoomTab(); commit(); };
$('times').innerHTML = Object.entries(TIMES).map(([k, t]) => `<button data-time="${k}">${t.name}</button>`).join('');
$('times').onclick = e => { const b = e.target.closest('button'); if (b) { S.time = b.dataset.time; setTime(); commit(); } };
$('looks').onclick = e => { const b = e.target.closest('button'); if (b) setLook(b.dataset.look); };
$('parts').onclick = e => { const b = e.target.closest('button'); if (b) { part = +b.dataset.part; dropArmed = false; if (texOpen === 'item') texOpen = ''; showCard(); } };
$('kinds').onclick = e => { const b = e.target.closest('button'); if (b?.dataset.tex) return openTex('item'); if (b) { const x = $('kinds').scrollLeft; setKind(b.dataset.kind); $('kinds').scrollLeft = x; } };
// 仕切り壁の見せ方(kabe.js の pick)。部屋ごとに保存する
function setCut(v) { if (v) S.kabe = v; else delete S.kabe; if (selected) showCard(); drawCut(); commit(); redraw(); }
function drawCut() { $('kabeset').hidden = !Kabe.any(); if (!$('kabeset').hidden) $('kabecut').innerHTML = Kabe.chips(); }
$('kabecut').onclick = e => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') { e.stopPropagation(); setCut(b.dataset.cut); $('kabecut').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } };
$('forms').onclick = $('pats').onclick = $('catcard').onclick = e => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') { if (b.dataset.cut !== undefined) setCut(b.dataset.cut); else changeCat(b.dataset); } };
$('undo').onclick = () => travel(-1); $('redo').onclick = () => travel(1);
$('left').onclick = () => orbit(-1); $('right').onclick = () => orbit(1);
// 回すバー。横になぞると部屋が回り、縦になぞると見下ろす角度が変わる
const dial = $('dial'); let dialAt = null;
dial.onpointerdown = e => { if (e.button || dialAt) return; stopThere(); try { dial.setPointerCapture(e.pointerId); } catch {} dialAt = [e.pointerId, e.clientX, e.clientY]; };
dial.onpointermove = e => { if (dialAt?.[0] !== e.pointerId) return; const dx = e.clientX - dialAt[1], dy = e.clientY - dialAt[2]; if (dx || dy) dial.classList.add('used'); turnView(dx * 1.4, dy * 0.8); dialAt = [e.pointerId, e.clientX, e.clientY]; };
dial.onpointerup = dial.onpointercancel = dial.onlostpointercapture = e => { if (dialAt?.[0] === e.pointerId) dialAt = null; };
dial.onkeydown = e => { const s = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); turnView(...s); } };
$('turn').onclick = () => turnItem(byId(selected)); $('copy').onclick = () => copyItem(byId(selected)); $('del').onclick = () => removeItem(byId(selected));
$('outside').onclick = () => { select(null); roomPart = 'view'; openTab('room'); document.querySelector('[data-tab=room]').scrollIntoView({ block: 'nearest', inline: 'nearest' }); $('roomset').scrollTop = 0; $('views').querySelector('[aria-pressed=true]')?.focus(); };
$('lamp').onclick = () => { const it = byId(selected);
  if (roomOff() && isLamp(defOf(it))) { const was = it.lit; it.lit = true; if (!was) claim(it, true); setOff(false); showCard(); commit(); toast('部屋の明かりをつけました', true); return PICKLIT && darkNote(it); } // まとめて消しているとき
  it.lit = !it.lit; claim(it, true); buildView(it); setLamps(); showCard(); commit(); darkNote(it); };
$('beam').onclick = e => { const b = e.target.closest('button'), it = byId(selected); if (it && b && b.getAttribute('aria-pressed') !== 'true') setBeam(it, !!b.dataset.beam); };
// 吊るす高さ。下の物に当たる所までで止める
$('hang').oninput = () => { const it = byId(selected); if (!it) return;
  const low = shortest(defOf(it)); it.len = clamp(-$('hang').value, low, longest(defOf(it))); while (!fits(it) && it.len > low) it.len = Math.max(low, +(it.len - 0.05).toFixed(2)); buildView(it); setLamps(); drawMark(it, fits(it)); };
// 仕切り壁の長さ
$('span').oninput = () => { const it = byId(selected); if (!it) return; (defOf(it).pane ? Taka : Kabe).span(it, +$('span').value); buildView(it); drawMark(it, fits(it)); };
// 垂れる観葉植物と、絡めるつるの長さ
function sayVine(it) { const s = Math.round(Tsuru.lenOf(it) * 100) + 'cm'; $('vine').nextElementSibling.textContent = s; $('vine').setAttribute('aria-valuetext', s); }
$('vine').oninput = () => { const it = byId(selected); if (!it) return; Tsuru.size(it, +$('vine').value); buildView(it); sayVine(it); drawMark(it, fits(it)); };
$('vine').onchange = () => { if (byId(selected)) { showCard(); commit(); } };
// 数字の風船の大きさ
$('grow').oninput = () => { const it = byId(selected); if (!it) return; const s = it.size, l = Grow.to(it, +$('grow').value); if (it.size !== s) l.forEach(o => { buildView(o); placeView(o); }); Grow.say(it); drawMark(it, fits(it)); };
$('grow').onchange = () => { const it = byId(selected), want = +$('grow').value; Grow.hold = null; if (!it) return; showCard(); commit(); if (want > it.size) toast('ここで入る、いちばん大きいサイズにしました'); };
// カウンター板の長さ、奥行き、高さ
function drawIta(it, all) { for (const [k, [min, max, step, v]] of Object.entries(Ita.range(it))) { const el = $('ita' + k); if (all) Object.assign(el, { min, max, step, value: v }); const s = Math.round(v * 100) + 'cm'; el.nextElementSibling.textContent = s; el.setAttribute('aria-valuetext', s); } }
for (const k of ['len', 'dep', 'top']) { $('ita' + k).oninput = () => { const it = byId(selected); if (!it) return; Ita.size(it, k, +$('ita' + k).value); buildView(it); kids(it).forEach(placeView); drawIta(it); drawMark(it, fits(it)); }; $('ita' + k).onchange = () => { Ita.sized(); if (byId(selected)) { showCard(); commit(); } }; }
$('span').onchange = () => { Kabe.spanned(); Taka.spanned(); if (byId(selected)) { showCard(); commit(); } };
$('hang').onchange = () => { if (byId(selected)) { showCard(); commit(); } };
// 広い画面のカードは中がスクロールするので、スライダーを名前のすぐ下に置く
const wide = matchMedia('(min-width:960px)'), putSliders = () => { for (const w of [$('hangwrap'), ...(wide.matches ? [$('open2wrap'), $('openwrap')] : [$('openwrap'), $('open2wrap')]), $('spanwrap'), $('itawrap'), $('vinewrap'), $('growwrap')]) if (wide.matches) $('card').querySelector('header').after(w); else $('card').append(w); };
wide.addEventListener('change', putSliders); putSliders();
// せまい画面のカードは、ふだんは名前とボタンだけの細い帯。「デザイン」を押すとアイテム欄の場所に開き、その高さだけ部屋を上に詰めるので、部屋は隠れない
let folded = true;
function fold(on) {
  folded = on; $('card').classList.toggle('folded', on && !lying.matches); $('more').setAttribute('aria-expanded', !on); $('more').lastChild.textContent = on ? 'デザイン' : 'たたむ'; if (!on) showCard(); makeRoom();
}
function makeRoom() { // つかんでいる間は、指の下で部屋の大きさが変わらないように待つ
  if (pointers.size) return; const body = document.body, on = compact.matches && !viewing && !$('card').hidden; let moved = false;
  if (body.classList.contains('picked') !== on) { // スマホで家具を選んでいる間は、一覧をかくす。戻した時に、見ていた所がずれないようにする
    const rows = ['tabs', 'tastes', 'goods'].map($); if (on) for (const r of rows) r.dataset.at = [r.scrollLeft, r.scrollTop];
    body.classList.toggle('picked', on); moved = true; if (!on) for (const r of rows) [r.scrollLeft, r.scrollTop] = (r.dataset.at || '0,0').split(',');
  }
  const h = wide.matches || lying.matches || $('card').hidden || folded && !on ? '' : $('card').offsetHeight + 'px'; if ($('shelf').style.minHeight !== h) { $('shelf').style.minHeight = h; moved = true; } if (moved) layout();
}
new ResizeObserver(makeRoom).observe($('card')); wide.addEventListener('change', makeRoom); fold(true);
// 広い画面では、カードの上のほうをつかんで好きな所へ動かせる。ダブルクリックで、おまかせの場所に戻る。場所は、アイテム欄を下に出す時と横に出す時で別々に覚える
const CARDKEY = 'my-room-card'; const cardSpots = {}, spotKey = () => beside() ? 'side' : 'bottom'; let cardGrab = null; try { const j = JSON.parse(localStorage.getItem(CARDKEY)); for (const k of ['side', 'bottom']) if (Number.isFinite(j?.[k]?.x) && Number.isFinite(j[k].y)) cardSpots[k] = { x: j[k].x, y: j[k].y }; } catch {}
function placeCard() { // 覚えた場所のうち、部屋の画面からはみ出さない所に置く
  const c = $('card'), s = c.style, at = cardSpots[spotKey()]; if (!wide.matches || !at) { s.left = s.top = s.right = s.bottom = ''; return; } if (c.hidden) return;
  s.right = s.bottom = 'auto'; s.left = clamp(at.x, 8, Math.max(8, stage.clientWidth - c.offsetWidth - 8)) + 'px'; s.top = clamp(at.y, 8, Math.max(8, stage.clientHeight - c.offsetHeight - 8)) + 'px';
}
const cardHead = $('card').querySelector('header'), keepCard = () => { try { localStorage.setItem(CARDKEY, JSON.stringify(cardSpots)); } catch {} };
cardHead.addEventListener('pointerdown', e => { if (!wide.matches || e.button || e.target.closest('button')) return; const c = $('card'); cardGrab = { id: e.pointerId, dx: e.clientX - c.offsetLeft, dy: e.clientY - c.offsetTop, x: e.clientX, y: e.clientY, on: false }; cardHead.setPointerCapture(e.pointerId); });
cardHead.addEventListener('pointermove', e => { const g = cardGrab; if (!g || g.id !== e.pointerId) return; if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 4) return; g.on = true; $('card').classList.add('held'); cardSpots[spotKey()] = { x: e.clientX - g.dx, y: e.clientY - g.dy }; placeCard(); });
for (const t of ['pointerup', 'pointercancel']) cardHead.addEventListener(t, () => { if (cardGrab?.on) { cardSpots[spotKey()] = { x: $('card').offsetLeft, y: $('card').offsetTop }; keepCard(); } cardGrab = null; $('card').classList.remove('held'); });
cardHead.addEventListener('dblclick', e => { if (e.target.closest('button')) return; delete cardSpots[spotKey()]; keepCard(); placeCard(); });
const cardWatch = new ResizeObserver(placeCard); cardWatch.observe($('card')); cardWatch.observe(stage); wide.addEventListener('change', placeCard);
$('more').onclick = () => { fold(!folded); if (!folded) designing(); }; $('cardclose').onclick = () => { select(null); canvas.focus({ preventScroll: true }); };
// 障子の開けぐあい
$('open').oninput = () => { const it = byId(selected); if (!it) return; if (+$('open').value || defOf(it).ajar) it.open = +$('open').value; else delete it.open; buildView(it); redraw(); };
$('open2').oninput = () => { const it = byId(selected); if (!it) return; if (+$('open2').value) it.open2 = +$('open2').value; else delete it.open2; buildView(it); redraw(); }; // 押入れの天袋
$('open2').onchange = () => { if (byId(selected)) { showCard(); commit(); } };
$('open').onchange = () => { if (byId(selected)) { showCard(); commit(); } };
$('swatches').onclick = $('usedlist').onclick = e => { const b = e.target.closest('button'); if (b) recolor(b.dataset.c, true); };
$('anycolor').oninput = e => recolor(e.target.value); $('anycolor').onchange = e => recolor(e.target.value, true);

// ---------- レイアウト(自分で保存した部屋と、テンプレート) ----------
// 保存した部屋は { id, name, at, look, room, pic }。このブラウザと、claude.ai の自分専用の場所に1つずつ入れる
const PLANKEY = 'my-room-layouts-v1', PLANMAX = 40, esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let plans = [], unsent = [], dropped = [], planKind = 'mine', planArmed = '', naming = '', shelfDB = null, sending = false;
const ready = [...[['modern', '木もれびの寝室'], ['country', '山のコテージ'], ['japan', '桜の和室'], ['retro', '夕焼けの喫茶店']].map(([k, n]) => ({ id: k, taste: k, name: n, room: SAMPLES[k] })), { id: 'toy', taste: 'toy', name: 'はじめの部屋', room: SAMPLE }, ...PLANS.map(p => ({ id: p[0], taste: p[1], name: p[2], room: planRoom(p) }))];
function cleanPlan(v) {
  if (!v || typeof v.id !== 'string' || !/^[\w-]{1,40}$/.test(v.id)) return null;
  const lk = v.look === 'toy' ? 'toy' : 'real', room = clean(v.room, lk); if (!room) return null;
  return { id: v.id, name: String(v.name || 'レイアウト').slice(0, 24), at: +v.at || 0, look: lk, room, pic: typeof v.pic === 'string' && v.pic.length < 80000 && /^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(v.pic) ? v.pic : '' };
}
const sortPlans = () => plans.sort((a, b) => b.at - a.at);
function loadPlans() {
  try { const j = JSON.parse(localStorage.getItem(PLANKEY)), ids = l => (Array.isArray(l) ? l : []).filter(i => typeof i === 'string'); if (j) { plans = (Array.isArray(j.list) ? j.list : []).map(cleanPlan).filter(Boolean); unsent = ids(j.unsent); dropped = ids(j.dropped); sortPlans(); } } catch {}
}
function keepPlans() { try { localStorage.setItem(PLANKEY, JSON.stringify({ list: plans, unsent, dropped })); return true; } catch { return !!shelfDB; } }
function savePlan(p) { plans = [p, ...plans.filter(o => o.id !== p.id)]; sortPlans(); unsent = [...new Set([...unsent, p.id])]; dropped = dropped.filter(i => i !== p.id); const ok = keepPlans(); drawPlans(); sendPlans(); return ok; }
function dropPlan(id) { plans = plans.filter(o => o.id !== id); unsent = unsent.filter(i => i !== id); dropped = [...new Set([...dropped, id])]; keepPlans(); drawPlans(); sendPlans(); }
async function sendPlans() {
  if (!shelfDB || sending) return; sending = true;
  try {
    while (unsent.length || dropped.length) {
      if (dropped.length) { const id = dropped[0]; await shelfDB.doc('layout-' + id).delete(); dropped = dropped.filter(i => i !== id); }
      else { const id = unsent[0], p = plans.find(o => o.id === id); if (p) await shelfDB.doc('layout-' + id).set({ kind: 'layout', at: p.at, json: JSON.stringify(p) }); if (plans.find(o => o.id === id) === p) unsent = unsent.filter(i => i !== id); }
      keepPlans();
    }
  } catch (err) { console.warn('レイアウトを保存先に書けませんでした', err); } // 残りは次に保存したときか、次に開いたときに送る
  sending = false;
}
function watchPlans(col) {
  shelfDB = col;
  col.where('kind', '==', 'layout').onSnapshot(snap => {
    if (snap.metadata?.fromCache) return;
    const far = snap.docs.map(d => { try { return cleanPlan(JSON.parse(d.data().json)); } catch { return null; } }).filter(p => p && !dropped.includes(p.id) && !unsent.includes(p.id));
    plans = [...plans.filter(p => unsent.includes(p.id)), ...far]; sortPlans(); keepPlans(); if (tab === 'plans' && !naming) drawPlans();
  }, err => console.warn('保存したレイアウトを読めませんでした', err));
  sendPlans();
}
// 今の部屋の小さな絵。いつも同じ角度で、選んだ印は写さない
function snapRoom(turn = Math.round((goal.az - 0.72) / (Math.PI / 2)), big) { // big を渡すと、大きい絵も big.url に入れる
  const was = { ...cam }, marked = mark.visible; anims.forEach((_, id) => views.get(id)?.scale.setScalar(1)); anims.clear();
  mark.visible = false; Object.assign(cam, HOME, { az: 0.72 + turn * Math.PI / 2, el: 0.6, zoom: big ? 1.02 : 0.9 }); setCanvas(480, 320, big ? 1.5 : 1);
  if (holesNow !== holeList()) buildRoom(); if (selected) { const id = selected; selected = null; drawNow(); selected = id; } else drawNow(); if (REAL) for (let i = 0; i < 48; i++) drawReal(false);
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 300; c.height = 200; x.fillStyle = timeNow().bg; x.fillRect(0, 0, 300, 200); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, 300, 200);
  if (big) { const l = document.createElement('canvas'), y = l.getContext('2d'); l.width = 720; l.height = 480; y.fillStyle = timeNow().bg; y.fillRect(0, 0, 720, 480); y.drawImage(canvas, 0, 0, 720, 480); big.url = l.toDataURL('image/jpeg', 0.86); }
  Object.assign(cam, was); mark.visible = marked; layout(); return c.toDataURL('image/jpeg', 0.8);
}
const copyOf = o => JSON.parse(JSON.stringify(o));
function keepRoom() {
  if (plans.length >= PLANMAX) return toast(`保存できるのは${PLANMAX}個までです。使わないレイアウトを消してください`);
  if (!S.items.length) return toast('家具がまだありません。何か置いてから保存してください');
  let n = plans.length + 1; while (plans.some(p => p.name === LANG.say('レイアウト' + n))) n++;
  const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name: LANG.say('レイアウト' + n), at: Date.now(), look, room: copyOf(S), pic: snapRoom() };
  planKind = 'mine'; const ok = savePlan(p); $('plans').scrollLeft = 0; toast(ok ? `「${p.name}」として保存しました` : 'この画面では保存できません');
}
function useRoom(room, lk, name) {
  if (lk !== look) setLook(lk); S = clean(copyOf(room), lk); selected = null; rebuild(); commit(); toast(`「${name}」にしました`, true);
}
// 床や壁はそのままで、家具だけ全部しまう(empty)か、もう片方の見た目の部屋から家具と広さを写す(bring)
function startOver(how) {
  const time = S.time, other = rooms[REAL ? 'toy' : 'real'];
  S = clean(how === 'bring' ? { ...S, w: other.w, d: other.d, items: other.items } : { ...S, items: [] }, look); S.time = time; selected = null; rebuild(); commit(); toast(how === 'bring' ? '家具と広さを写してきました' : '家具を全部しまいました', true);
}
function drawPlans() {
  if (tab !== 'plans') return;
  $('plankinds').innerHTML = [['now', 'いまの部屋'], ['mine', '保存した部屋'], ...(isOut('変更', '部屋のバックアップ') ? [['file', 'バックアップ']] : []), ...(REAL ? [['modern', 'モダン'], ['country', 'カントリー'], ['romance', 'ロマンティック'], ['japan', '和風'], ['retro', 'レトロ'], ['dim', '特殊']].filter(([k]) => isOut('テーマ', k)) : [['toy', 'テンプレート']])].map(([k, n]) => `<button data-kind="${k}" aria-pressed="${k === planKind}">${n}</button>`).join('');
  if (planKind === 'now') { $('plans').innerHTML = `<div class="plan"><button class="go new" data-reset="empty"><b aria-hidden="true">□</b><span>からっぽにする</span><small>家具だけしまいます</small></button></div><div class="plan"><button class="go new" data-reset="bring"><b aria-hidden="true">←</b><span>${REAL ? SIMPLE : 'リアル'}から写す</span><small>家具と部屋の広さ</small></button></div><div class="plan"><button class="go new" data-give><b aria-hidden="true">↓</b>${isOut('変更', '部屋のバックアップ') ? '<span>HTMLで書き出す</span><small>今の部屋を眺める用</small>' : '<span>部屋だけ書き出す</span>'}</button></div>`; return; }
  if (planKind === 'file') { $('plans').innerHTML = `<div class="plan bakgo"><button class="go" data-bak="save"><svg viewBox="0 0 32 32" aria-hidden="true"><path class="f" d="M5 13.500 16 5l11 8.500V26a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M16 14v9M12 19.500l4 4 4-4"/></svg><span>ファイルに保存</span><small>機種変更のときなどに</small></button></div><div class="plan bakgo"><button class="go" data-bak="load"><svg viewBox="0 0 32 32" aria-hidden="true"><path class="f" d="M5 13.500 16 5l11 8.500V26a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M16 24v-9M12 18.500l4-4 4 4"/></svg><span>ファイルを読み込む</span><small>保存したファイルを選ぶ</small></button></div>`; return; }
  if (planKind !== 'mine') { $('plans').innerHTML = ready.filter(p => p.taste === planKind).map(p => `<div class="plan"><button class="go" data-ready="${p.id}"><img src="plans/${p.id}.jpg" alt="" width="128" height="85" draggable="false"><span>${p.name}</span></button></div>`).join('') + (planKind === 'toy' && isOut('変更', 'リアルの部屋への入口') ? '<div class="plan toreal"><button class="go" data-toreal><img src="plans/modern.jpg" alt="" width="128" height="85" draggable="false"><b aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M12.500 6.500 18 12l-5.500 5.500"/></svg></b><span>リアルの部屋を見る</span></button></div>' : ''); return; }
  const x = $('plans').scrollLeft;
  $('plans').innerHTML = `<div class="plan"><button class="go new" data-keep><b aria-hidden="true">＋</b><span>いまの部屋を保存</span></button></div>` + plans.map(p => `<div class="plan">${p.id === naming ? `<div class="go">${p.pic ? `<img src="${p.pic}" alt="" width="128" height="85">` : '<i></i>'}<input id="planname" maxlength="24" aria-label="レイアウトの名前" value="${esc(p.name)}"></div>` : `<button class="go" data-load="${p.id}">${p.pic ? `<img src="${p.pic}" alt="" width="128" height="85" draggable="false">` : '<i></i>'}<span translate="no">${esc(p.name)}</span></button>`}
    <div class="acts">${[['over', '上書き', '上書きする'], ['name', '名前', '決定'], ['drop', '消す', '本当に消す']].filter(([k]) => !planArmed.endsWith(':' + p.id) || planArmed === k + ':' + p.id).filter(([k]) => p.id !== naming || k === 'name').map(([k, a, b]) => `<button data-act="${k}" data-id="${p.id}">${planArmed === k + ':' + p.id || p.id === naming ? b : a}</button>`).join('')}${planArmed.endsWith(':' + p.id) ? `<button data-act="stop" data-id="${p.id}">やめる</button>` : ''}</div></div>`).join('');
  $('plans').scrollLeft = x; fillPics();
}
function endNaming(ok) {
  if (!naming) return; const p = plans.find(o => o.id === naming), name = $('planname')?.value.trim(); naming = '';
  if (ok && p && name && name !== p.name) savePlan({ ...p, name }); else drawPlans();
}
$('plankinds').onclick = e => { const b = e.target.closest('button'); if (b) { planKind = b.dataset.kind; planArmed = naming = ''; drawPlans(); $('plans').scrollLeft = 0; } };
$('plans').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, p = plans.find(o => o.id === (d.load || d.id));
  if ('give' in d) return openGive();
  if ('toreal' in d) { setLook('real'); planKind = 'modern'; drawPlans(); $('plans').scrollLeft = $('plans').scrollTop = 0; return; } // 部屋は変えず、リアルの見本の一覧を出す
  if (d.bak === 'save') return openBak(); if (d.bak === 'load') { $('bakpick').value = ''; return $('bakpick').click(); }
  if (d.reset) { planArmed = ''; drawPlans(); return startOver(d.reset); }
  if ('keep' in d) { planArmed = ''; return keepRoom(); }
  if (d.ready) { const r = ready.find(o => o.id === d.ready); return useRoom(r.room, r.taste === 'toy' ? 'toy' : 'real', r.name); }
  if (!p) return; if (d.load) { planArmed = ''; return useRoom(p.room, p.look, p.name); }
  if (d.act === 'name') { if (naming === p.id) return endNaming(true); planArmed = ''; naming = p.id; drawPlans(); return $('planname').select(); }
  if (d.act === 'stop') { planArmed = ''; return drawPlans(); }
  if (planArmed !== d.act + ':' + p.id) { planArmed = d.act + ':' + p.id; return drawPlans(); }
  planArmed = '';
  if (d.act === 'over') { savePlan({ ...p, look, room: copyOf(S), pic: snapRoom() }); toast(`「${p.name}」を今の部屋で上書きしました`, () => savePlan(p)); }
  else { dropPlan(p.id); toast(`「${p.name}」を消しました`, () => savePlan(p)); }
};
$('plans').addEventListener('keydown', e => { if (e.target.id !== 'planname' || e.isComposing) return; if (e.key === 'Enter') endNaming(true); if (e.key === 'Escape') endNaming(false); });
$('plans').addEventListener('focusout', e => { if (e.target.id === 'planname' && !e.relatedTarget?.dataset?.act) endNaming(true); });
$('plans').addEventListener('wheel', e => { if (!beside() && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('plans').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

// ---------- 部屋だけ書き出す(形は export.js) ----------
const ownPics = () => !!(imgOf(S.view) || imgOf(S.paper) || imgOf(S.floor) || S.yuka?.some(y => imgOf(y.f)) || S.nuri?.some(y => imgOf(y.paper)) || S.items.some(i => i.ph || ['m', 'm2', 'm3'].some(k => imgOf(i[k]))));
let giving = false;
if (isOut('変更', '部屋のバックアップ')) { $('givetitle').textContent = '今の部屋をHTMLで書き出す'; $('givetext').innerHTML = '回して眺められるファイルになります<br>読み込みや編集はできません<br>部屋を残すときは「バックアップ」へどうぞ'; } // バックアップと見分けやすい文にする
function openGive() {
  if (!S.items.length) return toast('家具がまだありません。何か置いてから書き出してください');
  $('givemine').checked = false; $('giveown').hidden = !ownPics(); $('givenote').textContent = '開くときは、ネットにつないでください'; $('givego').disabled = !RoomFile.can(); if (!RoomFile.can()) $('givenote').textContent = 'このブラウザでは書き出せません。新しいブラウザで試してください'; $('give').showModal();
}
// 手持ちの画像を、もとの絵や素材に戻した部屋
function plainRoom() {
  const r = copyOf(S); if (imgOf(r.view)) r.view = firstView(REAL); if (imgOf(r.paper)) r.paper = (REAL ? REAL_WALLS : WALLPAPERS)[0][0]; if (imgOf(r.floor)) r.floor = (REAL ? REAL_FLOORS : FLOORS)[0][0]; for (const y of r.yuka || []) if (imgOf(y.f)) y.f = (REAL ? REAL_FLOORS : FLOORS)[0][0]; for (const y of r.nuri || []) if (imgOf(y.paper)) y.paper = (REAL ? REAL_WALLS : WALLPAPERS)[0][0];
  for (const i of r.items) { delete i.ph; delete i.fit; delete i.pos; for (const k of ['m', 'm2', 'm3']) if (imgOf(i[k])) delete i[k]; } return r;
}
async function giveRoom(mine) {
  for (let i = 0; i < 100 && deepNow(S.view) && deepShown !== S.view + '-' + S.time; i++) await new Promise(r => setTimeout(r, 100)); // 窓の外の絵を待つ
  anims.forEach((_, id) => views.get(id)?.scale.setScalar(1)); anims.clear(); clearTimeout(clothTimer);
  S.items.forEach(i => { if (defOf(i).over && views.get(i.id)?.userData.cloth !== clothKey(i)) buildView(i); });
  const full = S, swap = !mine && ownPics(); let job;
  try { // ここは待ち時間なしで進むので、画像を外した部屋が保存されることはない
    if (swap) { S = plainRoom(); rebuild(); } if (holesNow !== holeList()) buildRoom(); Yuka.sync(); Kabe.sync(false, true);
    job = RoomFile.make({ house, furniture, walls, S, views, byId, lamps, cones, hemi, sun, bounce, spots, sunAt, t: timeNow(), bg: timeNow().bg, real: REAL });
  } finally { if (swap) { S = full; rebuild(); } }
  return job;
}
$('givego').onclick = async () => {
  if (giving) return; giving = true; $('givego').disabled = $('giveclose').disabled = true; $('givenote').textContent = '書き出しています…'; await new Promise(r => setTimeout(r, 60));
  try {
    const blob = await giveRoom($('givemine').checked), file = new File([blob], `あの子の部屋-${stamp()}.html`, { type: 'text/html' }), size = (file.size / 1048576).toFixed(1);
    if (saver) await saver.save({ filename: file.name, data: file }); else download(file);
    $('givenote').textContent = `書き出しました（${size} MB）`;
  } catch (e) { console.error('書き出せませんでした', e); $('givenote').textContent = '書き出せませんでした。もう一度試してください'; }
  giving = false; $('givego').disabled = $('giveclose').disabled = false;
};
$('giveclose').onclick = () => $('give').close(); $('give').addEventListener('cancel', e => { if (giving) e.preventDefault(); });

// ---------- 部屋のバックアップ(1つのファイルに保存して、読み込む) ----------
// 入れる物は、さわった部屋、保存したレイアウト、その中で使っている手持ちの画像。家具は「何をどこに、何色で」だけ
// 中身は JSON。スマホの共有は .json を受けつけないことがあるので、名前は .txt にする
const BAK = { app: 'anoko-room-backup', v: 1, max: 150e6 };
let bakFile = null, bakIn = null, bakBusy = false;
// 部屋で使っている画像の番号を fn に通して、入れかえた部屋を返す。fn がそのまま返せば、調べるだけにも使える
function mapPics(room, fn) {
  const r = copyOf(room), im = v => { const q = imgOf(v); return q ? 'img|' + fn(q.id) + v.slice(4 + q.id.length) : v; };
  for (const k of ['view', 'paper', 'floor']) r[k] = im(r[k]); for (const y of r.yuka || []) y.f = im(y.f); for (const y of r.nuri || []) y.paper = im(y.paper);
  for (const i of r.items) { if (i.ph) i.ph = fn(i.ph); for (const k of ['m', 'm2', 'm3']) if (i[k]) i[k] = im(i[k]); }
  if (r.vset) r.vset = Object.fromEntries(Object.entries(r.vset).map(([k, v]) => [isPhotoId(k) && !viewsFor(true).some(e => e[0] === k) && !viewsFor(false).some(e => e[0] === k) ? fn(k) : k, v]));
  return r;
}
const picsIn = list => { const ids = new Set(); for (const r of list) mapPics({ ...r, vset: undefined }, id => (ids.add(id), id)); return [...ids]; };
const ownRoom = (lk, r) => r.items.length > 0 && JSON.stringify(r.items) !== JSON.stringify(samples(lk).items); // はじめから置いてある部屋は、さわるまで入れない
async function picBlob(id) {
  if (id.startsWith('l:')) return await local('readonly', s => s.get(id)) || null;
  const r = await fetch('/_blob/' + id); return r.ok ? r.blob() : null;
}
const toData = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
function fromData(s) { const m = /^data:image\/(?:jpeg|png|webp);base64,([\w+/=]+)$/.exec(typeof s === 'string' ? s : ''); return m && new Blob([Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))], { type: s.slice(5, s.indexOf(';')) }); }
// もう片方の見た目の部屋も、いったん出して小さな絵を撮る
function snapOther(lk) {
  const was = look, sel = selected, view = { ...goal }, put = to => { rooms[look] = S; look = to; REAL = to === 'real'; S = rooms[to]; document.documentElement.dataset.look = to; selected = null; rebuild(); };
  try { put(lk); return snapRoom(); } finally { put(was); Object.assign(goal, view); selected = sel; showCard(); layout(); }
}
// 絵のない「保存した部屋」(引っこしで移した部屋など)の小さな絵を、一覧を開いたときに1つずつ撮って足す。今の部屋は変えない
const picTried = new Set(); let picBusy = false;
function snapPlan(p, deep) {
  const mine = S, was = look, sel = selected, view = { ...goal }, put = (room, lk) => { S = room; look = lk; REAL = lk === 'real'; document.documentElement.dataset.look = lk; selected = null; rebuild(); };
  try {
    put(clean(copyOf(p.room), p.look), p.look); S.items.forEach(i => { if (defOf(i).over && views.get(i.id)?.userData.cloth !== clothKey(i)) buildView(i); });
    if (deep) deepSet(S.view, S.time, deep); return snapRoom(0);
  } finally { put(mine, was); Object.assign(goal, view); selected = sel; showCard(); layout(); }
}
async function fillPics() {
  if (picBusy) return; picBusy = true; const rest = ms => new Promise(ok => setTimeout(ok, ms));
  try {
    for (let p; (p = plans.find(o => !o.pic && !picTried.has(o.id)));) {
      picTried.add(p.id); const ids = picsIn([p.room]); ids.forEach(getPhoto); let deep = null;
      if (p.look === 'real' && DEEP[p.room.view] && !deepBad.has(p.room.view)) deep = await Promise.race([deepReady(p.room.view, p.room.time), rest(8000)]).catch(() => null);
      for (let i = 0; i < 50 && ids.some(id => getPhoto(id).state === 'load'); i++) await rest(100);
      await rest(250); while (tab === 'plans' && (pointers.size || drag || naming || shot.on || shot.busy || giving || bakBusy || document.hidden || document.querySelector('dialog[open]'))) await rest(300); // さわっている間は待つ
      if (tab !== 'plans' || planKind !== 'mine') { picTried.delete(p.id); return; } // 一覧を閉じたら、次に開いたときに続きを撮る
      const pic = snapPlan(p, deep), now = plans.find(o => o.id === p.id); if (!now || now.pic || pic.length >= 80000) continue;
      now.pic = pic; keepPlans(); drawPlans();
    }
  } catch (e) { console.warn('保存した部屋の絵を撮れませんでした', e); } finally { picBusy = false; }
}
async function makeBak() {
  const all = { ...rooms, [look]: S }, own = {}; for (const lk of [look, look === 'real' ? 'toy' : 'real']) if (lk === look ? S.items.length : ownRoom(lk, all[lk])) own[lk] = copyOf(all[lk]);
  const list = [...plans], pics = {}, photos = {}, cover = {}; let lost = 0; for (const lk in own) pics[lk] = lk === look ? snapRoom(undefined, cover) : snapOther(lk);
  for (const id of picsIn([...Object.values(own), ...list.map(p => p.room)])) { let b = null; try { b = await picBlob(id); } catch {} if (b) photos[id] = await toData(b); else lost++; }
  const file = new File([JSON.stringify({ app: BAK.app, v: BAK.v, at: Date.now(), look, rooms: own, pics, cover: cover.url, plans: list, photos })], `あの子の部屋-バックアップ-${stamp()}.txt`, { type: 'text/plain' });
  return { file, pic: cover.url, thumbs: bakThumbs(pics, look, list), rooms: Object.keys(own).length, plans: list.length, photos: Object.keys(photos).length, lost };
}
// 上に大きく出す部屋の絵と、下に少し重ねて並べる、いっしょに入るほかの部屋の絵。大きい絵がなければ、ほかの部屋の絵を使う
const isPic = v => typeof v === 'string' && v.length < 600000 && /^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(v);
const bakThumbs = (pics, lk, list) => [pics[lk === 'real' ? 'toy' : 'real'], ...list.map(p => p.pic)].filter(isPic);
function bakPic(pic, thumbs) {
  const main = isPic(pic) ? pic : thumbs[0]; if (main !== pic) thumbs = thumbs.slice(1); const n = thumbs.length > 4 ? 3 : 4;
  $('bakpic').hidden = !main; $('bakpic').innerHTML = main ? `<img src="${main}" alt="">` + (thumbs.length ? `<div>${thumbs.slice(0, n).map(u => `<img src="${u}" alt="">`).join('')}${thumbs.length > n ? `<b translate="no">+${thumbs.length - n}</b>` : ''}</div>` : '') : '';
}
const bakList = l => $('baklist').innerHTML = l.filter(([n]) => n).map(([, t]) => `<li>${t}</li>`).join('');
const bakSum = b => [[b.rooms, '今の部屋'], [b.plans, `保存した部屋 ${b.plans}個`], [b.photos, `画像 ${b.photos}枚`]];
function bakShow(mode, title) { // mode は save(保存)か load(読み込み)
  $('baktitle').textContent = title; $('bakpic').hidden = false; $('bakpic').innerHTML = ''; $('baknote').textContent = ''; $('bakwhen').textContent = ''; bakList([]); for (const b of $('bak').querySelectorAll('[data-for]')) b.hidden = b.dataset.for !== mode;
  bakLock(true); if (!$('bak').open) $('bak').showModal();
}
function bakLock(on) { bakBusy = on; for (const b of $('bak').querySelectorAll('button')) b.disabled = on; }
async function openBak() {
  if (bakBusy) return; if (!S.items.length && !plans.length && !ownRoom(REAL ? 'toy' : 'real', rooms[REAL ? 'toy' : 'real'])) return toast('家具がまだありません。何か置いてから保存してください');
  bakFile = null; bakShow('save', '部屋をファイルに保存'); $('bakshare').hidden = true; $('baknote').textContent = 'ファイルを用意しています…'; await new Promise(r => setTimeout(r, 60));
  try {
    const b = await makeBak(); bakFile = b.file; bakPic(b.pic, b.thumbs); bakList([...bakSum(b), [1, `${Math.max(0.1, b.file.size / 1048576).toFixed(1)} MB`]]);
    let can = false; try { can = !window.claude?.use && matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ files: [bakFile] }); } catch {} $('bakshare').hidden = !can;
    $('baknote').textContent = b.lost ? `見つからない画像が${b.lost}枚あり、それは入っていません` : /Line\/|Twitter|Instagram|FBA[NV]/i.test(navigator.userAgent) ? 'ほかのアプリの中で開いているので、保存できないことがあります' : ''; bakLock(false);
  } catch (e) { console.error('バックアップを作れませんでした', e); bakLock(false); $('bakpic').hidden = true; $('baksave').disabled = true; $('baknote').textContent = 'ファイルを作れませんでした。もう一度試してください'; }
}
$('baksave').onclick = async () => {
  if (!bakFile) return;
  if (saver) { try { await saver.save({ filename: bakFile.name, data: bakFile }); $('baknote').textContent = '保存しました'; } catch { $('baknote').textContent = '保存していません'; } return; }
  download(bakFile); $('baknote').textContent = matchMedia('(pointer:coarse)').matches ? 'iPhoneは「ファイル」、Androidは「ダウンロード」の中に入ります' : 'ダウンロードのフォルダに入ります';
};
$('bakshare').onclick = async () => { try { await navigator.share({ files: [bakFile] }); } catch (e) { if (e.name !== 'AbortError') $('baknote').textContent = '共有できませんでした。「保存する」を使ってください'; } };

// 読み込んだファイルを、知っている形だけ受け取る。だめなら、理由の文を投げる
function readBak(text) {
  let j; try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { throw /^\s*<!doctype/i.test(text) ? 'これは「HTMLで書き出す」のファイルです。眺める用なので、読み込めません' : 'このファイルは読み込めません。「ファイルに保存」で作ったファイルを選んでください'; }
  if (j?.app !== BAK.app) throw 'このファイルは読み込めません。「ファイルに保存」で作ったファイルを選んでください';
  if (!(j.v <= BAK.v)) throw 'もっと新しい版で作ったファイルです。ページを開きなおしてから、もう一度試してください';
  const out = { at: +j.at || 0, look: j.look === 'toy' ? 'toy' : 'real', rooms: {}, pics: {}, cover: j.cover, plans: [], photos: {}, gone: 0 }, count = (a, b) => { out.gone += Math.max(0, a.items.length - b.items.length); };
  for (const lk of ['real', 'toy']) { const r = clean(j.rooms?.[lk], lk); if (r) { out.rooms[lk] = r; count(j.rooms[lk], r); out.pics[lk] = j.pics?.[lk]; } }
  for (const v of (Array.isArray(j.plans) ? j.plans : []).slice(0, PLANMAX)) { const p = cleanPlan(v); if (p && !out.plans.some(o => o.id === p.id)) { out.plans.push(p); count(v.room, p.room); } }
  if (!Object.keys(out.rooms).length && !out.plans.length) throw 'このファイルには、部屋が入っていません';
  for (const id of picsIn([...Object.values(out.rooms), ...out.plans.map(p => p.room)])) { let b = null; try { b = Object.hasOwn(j.photos || {}, id) && fromData(j.photos[id]); } catch {} if (b) out.photos[id] = b; }
  return out;
}
// 足すレイアウト。同じ物がもうあれば足さない。同じ番号でも中身が違えば、別の物として足す
function newPlans(b) {
  const out = [], add = p => { if (!plans.some(o => o.id === p.id)) out.push(p); }, both = Object.keys(b.rooms).length > 1;
  for (const lk in b.rooms) { const p = cleanPlan({ id: `bak-${b.at.toString(36)}-${lk}`, name: LANG.say('読み込んだ部屋') + (both ? ' ' + LANG.say(lk === 'toy' ? SIMPLE : 'リアル') : ''), at: b.at, look: lk, room: b.rooms[lk], pic: b.pics[lk] }); if (p) add(p); }
  for (const p of b.plans) { const o = plans.find(q => q.id === p.id); if (!o) add(p); else if (o.at !== p.at) add({ ...p, id: `${p.id.slice(0, 28)}-${p.at.toString(36)}` }); }
  return out;
}
async function openLoad(file) {
  if (!file || bakBusy) return; bakIn = null; bakShow('load', 'この部屋を読み込む'); $('bakagain').hidden = true; $('baknote').textContent = 'ファイルを読んでいます…';
  try {
    if (file.size > BAK.max) throw 'このファイルは大きすぎて、読み込めません';
    const b = bakIn = readBak(await file.text()), n = Object.keys(b.rooms).length + b.plans.length, pics = Object.keys(b.photos).length;
    bakPic(isPic(b.cover) ? b.cover : b.pics[b.look], bakThumbs(b.pics, b.look, b.plans));
    $('bakwhen').textContent = b.at ? new Date(b.at).toLocaleString(LANG.now, { dateStyle: 'medium', timeStyle: 'short' }) : ''; bakList([[n, `部屋 ${n}個`], [pics, `画像 ${pics}枚`]]); bakLock(false);
    const c = plans.length + newPlans(b).length - PLANMAX; $('bakadd').disabled = c > 0;
    $('baknote').textContent = c > 0 ? `保存した部屋は${PLANMAX}個までです。足すには、あと${c}個消してください` : b.gone ? `今の版にない家具が${b.gone}個あり、それは入りません` : '';
  } catch (e) {
    if (typeof e !== 'string') { console.warn('バックアップを読めませんでした', e); e = 'このファイルは読み込めませんでした。もう一度試してください'; }
    bakIn = null; bakLock(false); $('baktitle').textContent = '読み込めませんでした'; $('bakpic').hidden = $('bakadd').hidden = $('baklead').hidden = true; $('bakagain').hidden = false; $('baknote').textContent = e;
  }
}
// ファイルの画像をこの端末に入れて、[前の番号 → 新しい番号] を返す。途中でだめなら、入れた分を消す
async function putPics(list) {
  const map = {}, made = []; await Promise.race([assetsReady, new Promise(ok => setTimeout(ok, 15000))]);
  try {
    for (const [id, blob] of Object.entries(list)) {
      const mine = id.startsWith('l:') ? id : 'l:' + id; if (album.includes(id) && getPhoto(id).state !== 'bad') { map[id] = id; continue; }
      if (await local('readonly', s => s.get(mine))) { map[id] = mine; continue; }
      let b = blob; try { const i = await createImageBitmap(blob), big = Math.max(i.width, i.height) > 1600; i.close(); if (big) b = (await shrink(blob)).blob; } catch { continue; } // こわれた画像はとばす
      if (assets) map[id] = await keep(b); else { await local('readwrite', s => s.put(b, mine)); map[id] = mine; } made.push(map[id]);
      if (photos[map[id]]?.state === 'bad') delete photos[map[id]];
    }
  } catch (e) { for (const id of made) try { if (id.startsWith('l:')) await local('readwrite', s => s.delete(id)); else await assets.delete(id); } catch {} throw e; }
  return { map, made };
}
// 「保存した部屋」に足す。今の部屋は変えない
async function takeBak() {
  const b = bakIn; if (!b || bakBusy) return; bakLock(true); $('baknote').textContent = '読み込んでいます…';
  try {
    const fresh = Object.keys(b.photos).filter(id => !album.includes(id) && !album.includes('l:' + id)).length;
    if (album.length + fresh > ALBUM) { $('baknote').textContent = `アルバムに入るのは${ALBUM}枚までです。使わない写真や画像を消してください`; return; }
    const { map, made } = await putPics(b.photos), fix = r => mapPics(r, id => map[id] || id), add = newPlans(b).map(p => ({ ...p, room: fix(p.room) })), was = [plans, unsent, dropped];
    plans = [...add, ...plans]; sortPlans(); unsent = [...unsent, ...add.map(p => p.id)]; dropped = dropped.filter(i => !add.some(p => p.id === i));
    if (!keepPlans()) { [plans, unsent, dropped] = was; keepPlans(); for (const id of made) if (id.startsWith('l:')) await local('readwrite', s => s.delete(id)); $('baknote').textContent = 'この端末の空きが足りないので、読み込めませんでした。使わないレイアウトを消してください'; return; }
    album = [...new Set([...Object.values(map), ...album])]; $('bak').close(); planKind = 'mine'; planArmed = naming = ''; sendPlans();
    save(); drawPlans(); toast(add.length ? `「保存した部屋」に${add.length}個足しました` : 'ファイルの部屋は、もう全部入っています');
    $('plans').scrollLeft = 0;
  } catch (e) { console.warn('バックアップを読み込めませんでした', e); $('baknote').textContent = '読み込めませんでした。もう一度試してください'; }
  finally { bakLock(false); }
}
$('bakadd').onclick = takeBak;
$('bakagain').onclick = () => { $('bakpick').value = ''; $('bakpick').click(); };
$('bakpick').onchange = () => openLoad($('bakpick').files[0]);
$('bakclose').onclick = () => $('bak').close(); $('bak').addEventListener('cancel', e => { if (bakBusy) e.preventDefault(); }); $('bak').addEventListener('close', () => { bakFile = bakIn = null; });

// ---------- 写真 ----------
// 写真は小さくしてから、claude.ai のこのゲーム専用の置き場所(なければこのブラウザの中)に入れ、家具には番号だけを持たせる
const photos = {}; let assets = null, photoBusy = false, dropArmed = false;
const assetsReady = Promise.resolve(window.claude?.use?.('assets')).then(a => { assets = a || null; }).catch(() => {});
async function local(mode, work) {
  const db = await new Promise((ok, no) => { const r = indexedDB.open('my-room-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  return new Promise((ok, no) => { const t = db.transaction('photos', mode), q = work(t.objectStore('photos')); t.oncomplete = () => { db.close(); ok(q.result); }; t.onabort = t.onerror = () => { db.close(); no(t.error); }; });
}
async function openImage(url) {
  const img = new Image(); img.src = url; await img.decode();
  const x = document.createElement('canvas').getContext('2d'); x.drawImage(img, 0, 0, 1, 1); x.getImageData(0, 0, 1, 1); return img; // 3Dに貼れない画像なら、ここで分かる
}
function getPhoto(id) {
  if (photos[id]) return photos[id]; const p = photos[id] = { state: 'load' };
  (async () => {
    try {
      if (id.startsWith('l:')) { const b = await local('readonly', s => s.get(id)); if (!b) throw new Error('この端末にない写真'); p.url = URL.createObjectURL(b); p.img = await openImage(p.url); }
      else { p.url = '/_blob/' + id; try { p.img = await openImage(p.url); } catch { const r = await fetch(p.url); if (!r.ok) throw new Error('写真が見つからない'); p.img = await openImage(p.url = URL.createObjectURL(await r.blob())); } }
      p.state = 'ok';
    } catch (err) { p.state = 'bad'; console.warn('写真を読み込めませんでした', err); }
    if (p.img && [S.paper, S.floor, S.view, ...(S.yuka || []).map(y => y.f), ...(S.nuri || []).map(y => y.paper)].some(m => imgOf(m)?.id === id)) { buildRoom(); setTime(); }
    S.items.forEach(i => { if (i.ph === id || usesImg(i, id)) buildView(i); }); setLamps(); if (!$('roomset').hidden) drawRoomTab(); if (selected) showCard();
  })();
  return p;
}
async function shrink(file) {
  const b = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); b.close();
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.88)); if (!blob) throw new Error('変換できない'); return { img: c, blob };
}
async function keep(blob) {
  if (!assets) await Promise.race([assetsReady, new Promise(ok => setTimeout(ok, 15000))]);
  if (assets) try { return (await assets.upload(blob)).id; } catch (err) {
    if (err?.code === 'store_unavailable') { await new Promise(ok => setTimeout(ok, 1200)); return (await assets.upload(blob)).id; }
    if (!['capability_disabled', 'not_granted', 'capability_removed'].includes(err?.code)) throw err; assets = null;
  }
  const id = 'l:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); await local('readwrite', s => s.put(blob, id)); return id;
}
function addPhoto(file, id = selected) {
  const lk = look, t = byId(id)?.t; if (!file || !t || !CATALOG[t].photo) return;
  takeImage(file, ph => { const it = look === lk && byId(id); if (it && it.t === t) usePhoto(it, ph); else save(); });
}
// 画像を小さくして保存し、アルバムに加えてから use に渡す
async function takeImage(file, use, name = '写真') {
  if (!file || photoBusy) return;
  if (album.length >= ALBUM) return toast(`アルバムに入るのは${ALBUM}枚までです。使わない写真や画像を消してください`);
  let pic; photoBusy = true; drawImageCards(); toast(name + 'を入れています…'); clearTimeout(toastTimer);
  try {
    try { pic = await shrink(file); } catch { return toast('この画像は開けませんでした。JPEGかPNGの写真で試してください'); }
    let ph; try { ph = await keep(pic.blob); } catch (err) {
      console.warn('写真を保存できませんでした', err);
      return toast(err?.code === 'quota_or_state' ? 'これ以上写真を保存できません。使わない写真をアルバムから消してください' : err?.code === 'unsupported_type' ? err.message : '写真を保存できませんでした。少し待ってから、もう一度試してください');
    }
    photos[ph] = { img: pic.img, url: URL.createObjectURL(pic.blob), state: 'ok' }; album = [ph, ...album]; use(ph);
    toast(ph.startsWith('l:') ? `${name}を入れました。この${name}は、このブラウザの中にだけ保存されます` : name + 'を入れました');
  } finally { photoBusy = false; drawImageCards(); }
}
function usePhoto(it, ph) { let woke; if (ph) { it.ph = ph; if (defOf(it).light) { woke = !it.lit; it.lit = true; if (woke) claim(it, true); } } else delete it.ph; delete it.fit; delete it.pos; buildView(it); setLamps(); showCard(); commit(); if (PICKLIT && woke) darkNote(it); }
async function forgetPhoto(ph) {
  if (photoBusy) return; photoBusy = true;
  try { if (ph.startsWith('l:')) await local('readwrite', s => s.delete(ph)); else { await assetsReady; if (!assets) throw new Error('置き場所につながらない'); await assets.delete(ph); } }
  catch (err) { console.warn('写真を消せませんでした', err); return toast('写真を消せませんでした。少し待ってから、もう一度試してください'); } finally { photoBusy = false; }
  if (photos[ph]?.url?.startsWith('blob:')) URL.revokeObjectURL(photos[ph].url); photos[ph] = { state: 'bad' }; album = album.filter(a => a !== ph);
  for (const room of new Set([S, ...Object.values(rooms)])) for (const i of room.items) {
    const had = i.ph === ph || usesImg(i, ph); if (i.ph === ph) { delete i.ph; delete i.fit; delete i.pos; }
    for (const k of ['m', 'm2', 'm3']) if (imgOf(i[k])?.id === ph) delete i[k]; if (had && room === S) buildView(i);
  }
  for (const [k, room] of new Map([...Object.entries(rooms), [look, S]])) { const r = k === 'real'; if (imgOf(room.view)?.id === ph) room.view = firstView(r); if (room.vset) { delete room.vset[ph]; if (!Object.keys(room.vset).length) delete room.vset; } if (imgOf(room.paper)?.id === ph) room.paper = (r ? REAL_WALLS : WALLPAPERS)[0][0]; if (imgOf(room.floor)?.id === ph) room.floor = (r ? REAL_FLOORS : FLOORS)[0][0]; for (const y of room.yuka || []) if (imgOf(y.f)?.id === ph) y.f = (r ? REAL_FLOORS : FLOORS)[0][0]; for (const y of room.nuri || []) if (imgOf(y.paper)?.id === ph) y.paper = (r ? REAL_WALLS : WALLPAPERS)[0][0]; }
  buildRoom(); setTime(); if (!$('roomset').hidden) drawRoomTab(); showCard(); commit(); toast('写真を消しました');
}
function drawPhotoCard(it) {
  const def = it && defOf(it), box = $('photo'); box.hidden = !def?.photo || part !== 3; if (box.hidden) return;
  const p = it.ph && getPhoto(it.ph), on = p?.state === 'ok', screen = isScreen(def);
  $('pick').disabled = photoBusy; $('pick').textContent = it.ph ? '別の写真' : '写真を入れる'; $('unpick').hidden = !it.ph; $('unpick').textContent = screen ? 'もとの画面' : 'もとの絵';
  $('fit').hidden = !on; $('fit').textContent = it.fit ? '枠いっぱいに' : '全体を見せる'; $('poswrap').hidden = !on || !!it.fit; $('pos').value = Math.round((it.pos ?? 0.5) * 100);
  $('photonote').hidden = !it.ph || on; $('photonote').textContent = p?.state === 'load' ? '写真を読み込んでいます…' : 'この写真は見つかりません。消したか、別の端末にだけ保存された写真です';
  const list = album.filter(a => getPhoto(a).state !== 'bad'); $('albumrow').hidden = !list.length;
  $('album').innerHTML = list.map((a, n) => `<button data-ph="${a}" aria-label="アルバムの写真 ${n + 1}" aria-pressed="${a === it.ph}">${photos[a].url ? `<img src="${photos[a].url}" alt="" draggable="false">` : ''}</button>`).join('');
  $('forget').hidden = !on; $('forget').textContent = dropArmed ? '本当に消す' : '写真を消す';
}
// ---------- 手持ちの画像を、壁・床・家具の素材にする ----------
const PICTURE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m3.5 17 5-4.5 3.5 3 3.5-4 5 5"/></svg>';
const usesImg = (it, id) => ['m', 'm2', 'm3'].some(k => imgOf(it[k])?.id === id), texBase = {};
const TEX = { // size: はじめの大きさ(m)、min と max: 変えられる範囲
  item: { box: 'tex', size: 0.5, min: 0.05, max: 3, key: () => `${look}${selected}/${part}`, get: () => { const it = byId(selected); return it && KEYS[part]?.[1] && !defOf(it).cat ? it[KEYS[part][1]] : undefined; }, set: m => { const it = byId(selected), k = KEYS[part][1]; if (m) it[k] = m; else delete it[k]; buildView(it); setLamps(); }, draw: () => showCard() },
  wall: { box: 'walltex', size: 1.2, min: 0.1, max: 8, key: () => look + 'wall' + Yuka.name(), get: () => Yuka.getWall().paper, set: m => { Yuka.setWall(w => { w.paper = m || (REAL ? REAL_WALLS : WALLPAPERS)[0][0]; }); buildRoom(); setTime(); }, draw: () => drawRoomTab() },
  floor: { box: 'floortex', size: 1, min: 0.1, max: 8, key: () => look + 'floor' + Yuka.name(), get: () => Yuka.get().f, set: m => { Yuka.set(m || (REAL ? REAL_FLOORS : FLOORS)[0][0], Yuka.get().c); buildRoom(); setTime(); }, draw: () => drawRoomTab() },
  view: { box: 'viewtex', size: 1, min: 1, max: 1, key: () => look + 'view', get: () => S.view, set: m => { S.view = m || firstView(REAL); buildRoom(); setTime(); if (!S.items.some(i => defOf(i).hole)) toast('窓を置くと、外の景色が見えます'); }, draw: () => drawRoomTab() },
};
let texOpen = '', texFor = null; // 画像を選んでいる途中の場所
const drawImageCards = () => { if (selected) showCard(); if (!$('roomset').hidden) drawRoomTab(); };
const texName = v => v < 1 ? Math.round(v * 100) + ' cm' : v.toFixed(1) + ' m';
// 画像の設定を描く。出しているときは true
function drawTex(key) {
  const T = TEX[key], box = $(T.box), q = imgOf(T.get()), on = !!q || texOpen === key && (key !== 'item' || !!KEYS[part]?.[1]); box.hidden = !on; if (!on) return false;
  const p = q && getPhoto(q.id), list = album.filter(a => getPhoto(a).state !== 'bad'), x = box.querySelector('.strip')?.scrollLeft || 0;
  box.innerHTML = `<div class="row"><button class="chip go" data-do="pick" ${photoBusy ? 'disabled' : ''}>${q ? '別の画像' : '画像をえらぶ'}</button><button class="chip" data-do="off">${q ? key === 'view' ? '前の景色にする' : 'はがす' : 'やめる'}</button>${q && key !== 'view' ? `<button class="chip" data-do="flip" aria-pressed="${q.flip}">つなぎ目を反転</button>` : ''}</div>`
    + (q && key !== 'view' ? `<label class="txsize">大きさ<input type="range" min="0" max="100" step="1" value="${Math.round(Math.log(q.size / T.min) / Math.log(T.max / T.min) * 100)}" aria-valuetext="${texName(q.size)}"><output>${texName(q.size)}</output></label>` : '')
    + (p && p.state !== 'ok' ? `<p>${p.state === 'load' ? '画像を読み込んでいます…' : 'この画像は見つかりません。消したか、別の端末にだけ保存された画像です'}</p>` : '')
    + (list.length ? `<div class="albumrow"><div class="strip" role="group" aria-label="アルバム">${list.map((a, n) => `<button data-ph="${a}" aria-label="アルバムの画像 ${n + 1}" aria-pressed="${a === q?.id}">${photos[a].url ? `<img src="${photos[a].url}" alt="" draggable="false">` : ''}</button>`).join('')}</div>${q ? `<button class="drop" data-do="drop">${dropArmed ? '本当に消す' : '画像を消す'}</button>` : ''}</div>` : '');
  if (x) box.querySelector('.strip').scrollLeft = x; return true;
}
function openTex(key) { dropArmed = false; if (!imgOf(TEX[key].get())) texOpen = key; TEX[key].draw(); if (!album.length) pickTex(key); }
function pickTex(key) { texFor = key; $('texfile').value = ''; $('texfile').click(); }
function useTex(key, ph) {
  const T = TEX[key], q = imgOf(T.get()); if (!q) texBase[T.key()] = T.get(); texOpen = '';
  T.set(imgKind(ph, q?.size || (key === 'item' && defOf(byId(selected)).rug ? clamp(defOf(byId(selected)).w, T.min, T.max) : T.size), q?.flip)); T.draw(); commit();
}
function addTex(key, file) { const at = TEX[key].key(); takeImage(file, ph => { if (TEX[key].key() === at) useTex(key, ph); else save(); }, '画像'); }
$('texfile').onchange = () => { if ($('texfile').files[0]) addTex(texFor, $('texfile').files[0]); };
for (const [key, T] of Object.entries(TEX)) {
  const box = $(T.box), size = e => T.min * (T.max / T.min) ** (e.target.value / 100);
  box.onclick = e => {
    const b = e.target.closest('button'), q = imgOf(T.get()); if (!b) return; const d = b.dataset;
    if (d.do === 'drop') { if (dropArmed) { dropArmed = false; return forgetPhoto(q.id); } dropArmed = true; toast('アルバムと両方の部屋から消えます。もとに戻せません。よければ、もう一度押してください'); return drawTex(key); }
    dropArmed = false; if (d.do === 'pick') return pickTex(key); if (d.ph) return d.ph !== q?.id && useTex(key, d.ph);
    if (d.do === 'flip') T.set(imgKind(q.id, q.size, !q.flip)); else if (q) T.set(imgOf(texBase[T.key()]) ? null : texBase[T.key()]);
    texOpen = ''; T.draw(); if (q) commit();
  };
  box.oninput = e => { const q = imgOf(T.get()); if (!q || e.target.type !== 'range') return; const v = size(e); T.set(imgKind(q.id, v, q.flip)); box.querySelector('output').textContent = texName(v); e.target.setAttribute('aria-valuetext', texName(v)); };
  box.onchange = e => { if (e.target.type === 'range') commit(); };
}
$('pick').onclick = () => { $('file').value = ''; $('file').click(); };
$('file').onchange = () => addPhoto($('file').files[0]);
$('unpick').onclick = () => usePhoto(byId(selected), null);
$('fit').onclick = () => { const it = byId(selected); if (it.fit) delete it.fit; else it.fit = 1; buildView(it); showCard(); commit(); };
$('pos').oninput = () => { const it = byId(selected); if (it) { it.pos = $('pos').value / 100; buildView(it); redraw(); } };
$('pos').onchange = () => { if (byId(selected)) commit(); };
$('album').onclick = e => { const b = e.target.closest('button'), it = byId(selected); if (b && it && b.dataset.ph !== it.ph) { const x = $('album').scrollLeft; dropArmed = false; usePhoto(it, b.dataset.ph); $('album').scrollLeft = x; } };
$('forget').onclick = () => { const it = byId(selected); if (!dropArmed) { dropArmed = true; toast('アルバムと両方の部屋から消えます。もとに戻せません。よければ、もう一度押してください'); return drawPhotoCard(it); } dropArmed = false; forgetPhoto(it.ph); };
// 写真ファイルを、絵や画面の上に直接落としてもよい
addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
addEventListener('drop', e => {
  const file = e.dataTransfer?.files[0]; if (!file) return; e.preventDefault(); if (viewing) return; let it = selected && byId(selected);
  if (e.target === canvas) { aim(e); it = pick()?.it; } if (!it || defOf(it).cat || defOf(it).dyed) return toast('画像は、家具や絵の上に落としてください');
  if (!defOf(it).photo) { select(it.id); return addTex('item', file); }
  select(it.id); addPhoto(file, it.id);
});

let toastTimer;
let undoing = null; // 部屋の「もどす」以外の取り消し
function toast(text, undo) {
  undoing = typeof undo === 'function' ? undo : null;
  $('toasttext').textContent = text; $('toastundo').hidden = !undo; $('toast').hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, undo ? 6000 : Math.max(3500, text.length * 120));
}
$('toastundo').onclick = () => { $('toast').hidden = true; undoing ? undoing() : travel(-1); };

// ---------- 保存(このパソコンのブラウザ + claude.ai の自分専用の保存場所) ----------
let cloud = null, cloudReady = false, cloudTimer, writing = false, localOK = true;
function save() {
  savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify({ at: savedAt, ...pack() })); localOK = true; } catch { localOK = false; }
  status(); clearTimeout(cloudTimer); cloudTimer = setTimeout(pushCloud, 1200);
}
function status() { $('saved').classList.toggle('bad', !localOK && !cloudReady); $('saved').textContent = localOK || cloudReady ? '自動で保存されます' : 'この画面では保存できません'; }
async function pullCloud() {
  const snap = await cloud.get();
  if (snap.metadata?.fromCache) return;
  if (!cloudReady && snap.exists) {
    const v = snap.data(); let room = null; try { room = unpack(JSON.parse(v.json)); } catch {}
    // 初めて開いた端末なら、前に別の場所で保存した部屋を優先する
    if (room && (!hadSave || v.at > savedAt)) { useRooms(room); history = []; cursor = -1; selected = null; rebuild(); openTab(tab); layout(); commit(); }
  }
  cloudReady = true; status();
}
async function pushCloud() {
  if (!cloud || writing) return; writing = true; const at = savedAt;
  try { if (!cloudReady) await pullCloud(); if (cloudReady) await cloud.set({ at: savedAt, json: JSON.stringify(pack()) }); } catch (err) { console.warn('保存先に書けませんでした', err); }
  writing = false; if (cloudReady && savedAt !== at) { clearTimeout(cloudTimer); cloudTimer = setTimeout(pushCloud, 1200); }
}
async function connect() {
  if (!window.claude?.use) return;
  claude.use('desktop').then(async d => {
    if (!d?.install) return; const st = await d.install.state(); if (st !== 'available') return;
    $('install').hidden = false; $('install').onclick = () => d.install.request();
  }).catch(() => {});
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); const id = db && user && await user.id(); if (!id) return;
    cloud = db.doc(`data/users/${id}/room`); watchPlans(db.collection(`data/users/${id}`)); await pullCloud(); if (hadSave && cloudReady) pushCloud();
  } catch (err) { console.warn('保存先につながりませんでした', err); }
}

// ---------- 描画 ----------
let movedAt = 0; patternBusy = () => !!drag || performance.now() - movedAt < 250; patternDone = () => { if (REAL) redraw(); }; soilDone = redraw;
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || shot.busy) return; dim();
  if (shot.on) { // 写真の形に切りとる。下は回すボタンのために空けておく
    const [, sw, sh] = SHAPES[shot.shape], H = Math.max(80, h - (lying.matches ? 62 : 84)), fw = Math.round(Math.min(w - 24, H * sw / sh)), fh = Math.round(fw * sh / sw);
    Object.assign(canvas.style, { left: (w - fw) / 2 + 'px', top: 8 + (H - fh) / 2 + 'px', width: fw + 'px', height: fh + 'px' }); return setCanvas(fw, fh, Math.min(devicePixelRatio, 2, Math.sqrt(3.2e6 / (fw * fh))));
  }
  Object.assign(canvas.style, { left: '', top: '', width: '', height: '' });
  setCanvas(w, h, Math.min(devicePixelRatio, 2, REAL ? Math.sqrt(3.2e6 / (w * h)) : 2));
}
function setCanvas(w, h, ratio) {
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  if (REAL || shot.on) for (const t of [quickRT, oneRT, sumRT, nextRT]) t.setSize(canvas.width, canvas.height);
  camera.aspect = w / h; camera.updateProjectionMatrix(); redraw();
}
function frame(now) {
  requestAnimationFrame(frame); if (shot.busy) return develop();
  seekStep(now); if (!tween) for (const k of VIEW) { const d = goal[k] - cam[k]; if (Math.abs(d) > 0.0005) { cam[k] += d * (CALM ? 1 : 0.16); dirty = true; } }
  for (const [id, t0] of anims) {
    const t = Math.min(1, (now - t0) / 260), g = views.get(id); dirty = true;
    if (g) g.scale.setScalar(t >= 1 ? 1 : Math.max(0.01, 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2)); if (t >= 1) anims.delete(id);
  }
  if (!dirty) { if (layers < LAYERS) { if (REAL) drawReal(false); else if (shot.on && shot.blur) drawToy(); } return; } dirty = false; movedAt = now;
  if (holesNow !== holeList()) { buildRoom(); dirty = false; }
  drawNow();
}
function placeCamera() {
  const up = rise(), fov = mix(plainFov(), 55, up), near = up ? 0.05 : 0.5; if (!(shot.on && shot.inside) && (camera.fov !== fov || camera.near !== near)) { camera.fov = fov; camera.near = near; camera.updateProjectionMatrix(); }
  const dist = distOf(cam.zoom);
  if (shot.on && shot.inside) { // 壁の外へは出ない
    const m = 0.12 + shot.radius, W = S.w / 2 - m, D = S.d / 2 - m; camera.position.set(clamp(cam.x + Math.sin(cam.az) * dist, -W, W), shot.eye, clamp(cam.z + Math.cos(cam.az) * dist, -D, D)); camera.lookAt(cam.x, cam.y, cam.z); camera.updateMatrixWorld(); return;
  }
  if (up) {
    const far = dist * Math.cos(EL_LOW) * mix(1, 0.85, up);
    camera.position.set(cam.x + Math.sin(cam.az) * far, mix(cam.y + Math.sin(EL_LOW) * dist, 0.3, up), cam.z + Math.cos(cam.az) * far); camera.lookAt(cam.x, mix(cam.y, WALL_H * mix(1, 0.72, Math.min(cam.zoom, 1)), up), cam.z); camera.updateMatrixWorld(); return;
  }
  camera.position.set(cam.x + Math.sin(cam.az) * Math.cos(cam.el) * dist, cam.y + Math.sin(cam.el) * dist, cam.z + Math.cos(cam.az) * Math.cos(cam.el) * dist);
  camera.lookAt(cam.x, cam.y, cam.z); camera.updateMatrixWorld();
}
function showItems(inside) {
  for (const n in walls) walls[n].visible = wallShown(n); const wallSeen = n => Kabe.isFace(n) ? inside || Kabe.seen(n) : walls[n].visible;
  const wallOf = it => it.wall || it.p && byId(it.p)?.wall || it.on && byId(it.on)?.wall; // 壁の段に乗った猫は、壁と一緒に隠す
  for (const it of S.items) views.get(it.id).visible = (!wallOf(it) || wallSeen(wallOf(it))) && !(inside && blocking(it.on ? byId(it.on) : it));
  const sel = selected && byId(selected); if (sel && wallOf(sel)) mark.visible = wallSeen(wallOf(sel));
}
function drawNow() {
  layers = 0; OKU.set(S.w / 2, S.d / 2); placeCamera(); $('dial').style.setProperty('--at', (-cam.az * 90).toFixed(1) + 'px'); $('dial').style.setProperty('--up', (cam.el * 90).toFixed(1) + 'px'); $('dial').setAttribute('aria-valuenow', Math.round(((cam.az * 57.3) % 360 + 360) % 360));
  const inside = shot.on && shot.inside || rise() > 0; ceiling.visible = inside; if (inside) drawCeiling();
  if (shot.on && !shot.inside && document.activeElement !== $('snapeye')) $('snapeye').value = cam.el;
  Yuka.sync(); Kabe.sync(inside); showItems(inside); turnYuka();
  if (REAL) return drawReal(true);
  sun.position.copy(sunAt).applyAxisAngle(UP, cam.az - 0.72); // 光は見ている側から当てる
  renderer.render(scene, camera);
}

// 10万人のお礼(gift.js)。お知らせの絵(お礼のスチルの写真)のように、「10」の風船と、いろいろな電飾を部屋に飾るところ
// 電飾: 種類、「10」の壁か(1 ならとなりの壁)、真ん中から右へ、風船の上のはしから上へ、長さ
const TENLIGHTS = [['tsubu', 0, 0, 0.42, 2.5], ['tsurara', 0, 0, 0.17, 1.5], ['maru', 1, 0, 0.42, 2.5], ['hoshi', 1, 0, 0.17, 2]];
// 見えている壁の、空いている所へまとめて飾る。壁に大きな「10」が入らなければ、床に立てる。電飾は「10」の近くから順に、空いている所を探す。1回の「もどす」で全部片づく。壁に空きがなければ、場所だけ知らせる
function tenPut() {
  const start = S.items.length, id = S.next; if (ITEM_MAX && start + 2 + TENLIGHTS.length > ITEM_MAX) return toast(`置けるのは${ITEM_MAX}個までです。何かしまうと、また置けます`);
  const make = (t, pose, more) => ({ id: id + S.items.length - start, t, c: firstColor(FORMS[t][pose], REAL), pose, ...more }), put = it => { const u = it.u, y = it.y; keepIn(it); return Math.abs(it.u - u) < 0.01 && Math.abs(it.y - y) < 0.01 && fits(it) && !!S.items.push(it); };
  const walls = ['n', 'w', 'e', 's'].filter(wallShown), wide = wall => (wall === 'n' || wall === 's' ? S.w : S.d) / 2, way = wall => wall === 's' || wall === 'w' ? -1 : 1;
  const hidden = (wall, mid, half, low) => { const a = mid - half, b = mid + half, W = S.w / 2, D = S.d / 2, m = 0.9, f = { n: [a, b, -D, m - D], s: [a, b, D - m, D], w: [-W, m - W, a, b], e: [W - m, W, a, b] }[wall]; return S.items.some(o => !o.wall && !o.on && !defOf(o).ceil && frameOf(o).y + defOf(o).h > low && hits(f, area(o))); }; // 前に背の高い物があって見えない所
  const onWall = (sizes, clears) => { for (const clear of clears) for (const size of sizes) for (const wall of walls) { const w = 0.25 * size, room = wide(wall) - w;
    for (const y of [1.5, 1.375, 1.625, 1.25, 1.75, 1.875, 2]) for (let i = 0; i < 40; i++) { const mid = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.125; if (Math.abs(mid) > room || clear && hidden(wall, mid, w, y - 0.2 * size)) continue;
      if (['1', '0'].every((pose, n) => put(make('psujik', pose, { wall, y, u: +(mid + way(wall) * (n - 0.5) * w).toFixed(4), size })))) return { wall, mid, y, size }; S.items.length = start; } } return null; };
  const onFloor = () => { const cx = camera.position.x, cz = camera.position.z, r = Math.abs(cz) >= Math.abs(cx) ? cz > 0 ? 0 : 2 : cx > 0 ? 1 : 3, [rx, rz] = [[1, 0], [0, -1], [-1, 0], [0, 1]][r], fx = -rz, fz = rx, W = S.w / 2, D = S.d / 2, spots = []; // r: カメラのほうを向く向き
    for (let x = -W + 0.25; x < W; x += 0.125) for (let z = -D + 0.25; z < D; z += 0.125) spots.push([Math.hypot(x, z), x, z]); spots.sort((a, b) => a[0] - b[0]);
    for (const size of [2.5, 2, 1.5]) for (const [, x, z] of spots) { const w = 0.125 * size, a = [x - rx * w, x + rx * w, x + fx], b = [z - rz * w, z + rz * w, z + fz], f = [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)];
      if (S.items.some(o => !o.wall && !o.on && !defOf(o).ceil && defOf(o).h > 0.3 && hits(f, area(o)))) continue; // すぐ前に家具がある所は、よける
      if (['1', '0'].every((pose, n) => { const it = make('psujio', pose, { x: +(x + rx * (2 * n - 1) * w).toFixed(4), z: +(z + rz * (2 * n - 1) * w).toFixed(4), r, size }), { x: X, z: Z } = it; keepIn(it); return Math.hypot(it.x - X, it.z - Z) < 0.01 && fits(it) && S.items.push(it); })) return { wall: walls[0], mid: 0, y: 1.6, size: 2 }; S.items.length = start; } return null; };
  const at = onWall([2, 1.5], [true]) || onFloor() || onWall([1, 0.5], [true]) || onWall([2, 1.5, 1, 0.5], [false]); if (!at) return toast('壁に空きがないので、飾れませんでした。「小物・植物」と「照明」の中にあります');
  const next = walls.find(w => w !== at.wall) || at.wall;
  for (const [pose, side, dx, dy, long] of TENLIGHTS) { const home = side ? next : at.wall, top = at.y + 0.2 * at.size + dy, spots = [];
    for (const wall of walls) for (const len of [long, 1, 0.6]) for (let u = Math.ceil((len / 2 - wide(wall)) * 8) / 8; u <= wide(wall) - len / 2; u += 0.125) for (let y = 1.25; y <= 2.375; y += 0.0625) {
      const far = (wall === home ? 0 : 3) + Math.abs(u - (wall === at.wall ? at.mid + way(wall) * dx : 0)); spots.push([far + 1.5 * Math.abs(y - top) + (long - len) + (hidden(wall, u, len / 2, y - 0.2) ? 10 : 0), wall, u, y, len]); }
    spots.sort((a, b) => a[0] - b[0]); spots.some(([, wall, u, y, len]) => put(make('pdenshoku', pose, { wall, u, y, len, lit: true }))); }
  const list = S.items.slice(start); S.next = id + list.length; list.forEach(it => { buildView(it); pop(it); }); setLamps(); fold(true); select(null); commit(); find(list[0]); toast(list.length > 2 ? '「10」の風船と、いろいろな電飾を飾りました' : '「10」の風船を飾りました。壁に空きがないので、電飾は飾れませんでした', true);
}

function start(kept) {
  const k = kept && unpack(kept.rooms ? kept : kept.room), p = load(); useRooms(k && !hadSave ? k : p);
  loadPlans(); rebuild(); openTab(tab); history = [JSON.stringify(S)]; cursor = 0; buttons(); status();
  const watchSize = new ResizeObserver(layout); watchSize.observe(stage); layout();
  $('loading').remove(); requestAnimationFrame(frame); connect();
  offerGift([
    { name: '10man', key: 'my-room-gift-10man', has: !!CATALOG.psujik && !!CATALOG.pdenshoku, title: '10万人アクセスありがとうございます！', text: 'お礼のアイテムがあります。「小物・植物」と「照明」の中にもあるので、いつでも飾れます', wide: true, pic: () => 'orei-10man.jpg', add: tenPut },
    { name: 'card', key: GIFTKEY, has: !!CATALOG.lcard, title: '遊びに来てくれてありがとう！', text: 'お礼のグリーティングカードです。3種類あります。「小物・植物」の中にもあるので、いつでも飾れます', pic: () => { const def = FORMS.lcard.hana; return shoot('gift' + look, g => def.build(kitFor(g, def, { pose: 'hana' })), [0.18, 0.6, 1], 0.7, 720); }, add: () => addItem('lcard', 'hana') },
  ]);
  window.claude?.hot?.snapshot?.(pack);
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
}
