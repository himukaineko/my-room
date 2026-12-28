// テンプレートの部屋。床の物 [種類, x, z, 向き, 追加] / 直前の床の物の上 ['^', 種類, 右へ, 手前へ, 向き, 追加] / 壁の物 ['@n', 種類, 横, 高さ, 追加]
// x と z に 'w' 'e' 'n' 's' と書くと、その壁にぴったりつける。一覧の絵は plans/<id>.jpg
const PLANS = [
  ['sea', 'modern', '海の見えるリビング', { w: 5.5, d: 4.5, paper: 'matte', wallc: '#e7e6e1', floor: 'plank', floorc: '#c3a47c', time: 'morning', view: 'sea' }, [
    ['mrug', 0.5, -0.5, 0], ['msofa', 0.5, 'n', 0, { m: 'fabric', c: '#cfc8bb' }], ['^', 'cat', 0.45, 0.1, 0, { pose: 'side', coat: 'saba' }], ['mcoffee', 0.5, -0.625, 0], ['^', 'mbook', -0.1, 0.1], ['^', 'mcup', 0.2, -0.1],
    ['mtvboard', 'w', -0.375, 1, { lit: true }], ['mboucle', 2, -0.25, 3], ['mtree', 2.375, 'n', 0], ['mside', -0.8125, 'n', 0], ['^', 'mcone', 0, 0, 0, { lit: true }],
    ['mdining', 0.625, 1.25, 0], ['^', 'mvase', 0, 0], ['mshell', 0.25, 0.6875, 0], ['mshell', 1, 0.6875, 0], ['mshell', 0.25, 1.875, 2], ['mshell', 1, 1.875, 2], ['mglobe', 'w', 1.9375, 0, { lit: false }], ['lpbar', 0.625, 1.25, 0, { lit: true }],
    ['@n', 'mwindow', 0.5, 1.6], ['@n', 'mwindow', -1.625, 1.6], ['@w', 'mmirror', 1.25, 1.1], ['@e', 'mglassdoor', 1.25]]],
  ['study', 'modern', '夜の書斎', { w: 4.5, d: 4, paper: 'concrete', wallc: '#a9a8a4', floor: 'herring', floorc: '#6b452e', time: 'night', view: 'city' }, [
    ['mdesk', 0.25, 'n', 0, { c: '#7a5238' }], ['^', 'pmonitor', 0, -0.08], ['^', 'mcone', -0.55, -0.1, 0, { lit: true }], ['^', 'mcup', 0.5, 0.15], ['mchair', 0.25, -1.0625, 2], ['mrack', 'w', -1.5, 1], ['mrack', 'w', -0.5625, 1],
    ['mshag', -0.375, 0.9375, 0], ['mlounge', -1.25, 0.9375, 1], ['mside', -1.25, 0.1875, 0], ['^', 'rmush', 0, 0, 0, { lit: true, c: '#e9e2d4' }], ['cat', 0, 1, 1, { pose: 'loaf', coat: 'gray' }], ['mside', 1.25, 'n', 0], ['^', 'mpot', 0, 0], ['mtree', 1.875, 'n', 0],
    ['mpaper', 1.75, 1.5, 0, { lit: true }], ['@n', 'mwindow', 0.25, 1.7], ['@w', 'mart', 1.0625, 1.6], ['@n', 'mbracket', 1.375, 1.6, { lit: true }], ['@s', 'mdoor', -1]]],
  ['herb', 'country', '朝のキッチン', { w: 5, d: 4, paper: 'siding', wallc: '#dfe3d6', floor: 'plank', floorc: '#a87848', time: 'morning', view: 'leaf', ceil: 'board', ceilc: '#d2cabb' }, [
    ['ckitchen', -0.3125, 'n', 0, { c: '#a9b592' }], ['^', 'cbread', 0.56, 0.06], ['ccupboard', -1.875, 'n', 0, { c: '#e6e0d2', fc: '#b5443c' }], ['cstove', 1.0625, 'n', 0, { lit: true }], ['cchest', 2, 'n', 0], ['^', 'clamp', -0.15, 0, 0, { lit: true }], ['^', 'cteapot', 0.2, 0.05, 0, { c: '#a8372c' }],
    ['crug', 0.25, 0.5, 0, { c: '#a9563f' }], ['ctable', 0.25, 0.5625, 0], ['^', 'cjug', 0, 0], ['^', 'mcup', -0.4, 0.15], ['^', 'mcup', 0.4, -0.1], ['cchair', -0.125, 0, 0], ['cchair', 0.625, 0, 0], ['cbench', 0.25, 1.25, 0, { c: '#a9b592' }], ['crocker', 'w', 0.5, 1], ['^', 'cat', 0, 0, 1, { pose: 'curl', coat: 'cha' }], ['cbasket', 'w', 1.5, 0, { c2: '#efe4cf' }], ['lpmilk', 0.25, 0.5625, 0, { lit: true }],
    ['@n', 'cwindow', -0.3125, 1.7], ['@n', 'cwreath', 1.0625, 1.75], ['@n', 'cpeg', 1.9375, 1.75, { fc: '#b5443c' }], ['@w', 'cwindow', 0.5, 1.6], ['@e', 'cdoor', 1]]],
  ['attic', 'country', '雪の日の寝室', { w: 4, d: 4, paper: 'floral', wallc: '#8b9bb0', floor: 'plank', floorc: '#8a6248', time: 'evening', view: 'snow', ceil: 'board', ceilc: '#8a5d3e' }, [
    ['cbed', 0.25, 'n', 0], ['^', 'bear', -0.2, -0.55], ['cchest', -1.5625, 'n', 0, { c: '#e6e0d2' }], ['^', 'clamp', 0, 0, 0, { lit: true, c: '#5f7a9c' }], ['cbench', 0.25, 0.3125, 0, { c: '#e6e0d2' }], ['^', 'mbook', 0, 0], ['cstove', 1.625, 'n', 0, { lit: true, c2: '#4f6a8c' }],
    ['crug', -0.375, 1.1875, 0, { c: '#5f7a9c' }], ['crocker', -1.375, 0.25, 1, { c2: '#5f7a9c' }], ['^', 'cat', 0.03, 0, 1, { pose: 'loaf', coat: 'siam' }], ['cbasket', 'w', 1.625, 0, { c2: '#efe4cf' }], ['floorcushion', 0, 1.1875, 0, { c: '#e6dccb' }], ['clantern', 1.625, 0, 0, { lit: true }], ['lpchand', -0.375, 1.1875, 0, { lit: true }],
    ['@n', 'cwindow', 0.25, 1.75, { c2: '#5f7a9c' }], ['@n', 'cwreath', 1.5, 1.7], ['@w', 'cwindow', 0.125, 1.65, { c2: '#5f7a9c' }], ['@w', 'cpeg', 1.375, 1.7, { fc: '#5f7a9c' }], ['@e', 'cdoor', 1]]],
  ['hbara', 'romance', 'バラの寝室', { w: 5, d: 4.5, paper: 'floral', wallc: '#d9b3ad', low: 'frame', lowc: '#f3ece1', floor: 'herring', floorc: '#b98a5e', time: 'morning', view: 'leaf' }, [
    ['mshag', 0.25, 0.25, 0, { c: '#f3ece1' }], ['hbed', 0.25, 'n', 0, { pose: 'futari' }], ['^', 'cat', 0.35, 0.55, 0, { pose: 'curl', coat: 'white' }], ['^', 'scush', -0.3, -0.25, 0, { pose: 'heart', c: '#c98d8b' }], ['hcanopy', 0.25, 'n', 0, { pose: 'futari' }],
    ['hside', -0.8125, 'n', 0], ['^', 'htlamp', 0, 0, 0, { lit: true }], ['hside', 1.3125, 'n', 0, { pose: 'maru' }], ['^', 'hrose', 0, 0], ['hchest', 2, 'n', 0, { pose: 'hosoi' }],
    ['hdress', 'w', -0.75, 1], ['^', 'hmake', 0.05, 0.25, 1], ['hseat', -1.6875, -0.75, 3], ['hsofa', -1.5625, 1.125, 1, { pose: 'hitori' }], ['^', 'scush', -0.05, 0, 1, { pose: 'furiru', c: '#f3ece1' }], ['hround', -0.625, 1.25, 0, { pose: 'hikui' }], ['^', 'htea', 0, 0, 0, { pose: 'pot' }],
    ['hgown', 2, -0.6875, 3, { pose: 'torso' }], ['lslip', 1.375, 0, 0, { pose: 'ballet', c: '#e6bdb6' }], ['hchand', 0.25, 0.875, 0, { lit: true }],
    ['@n', 'hmirror', -1.6875, 0.94, { pose: 'sugata' }], ['@n', 'hframe', 2, 1.9], ['@w', 'hwin', 1.125, 1.15, { open: 1 }], ['@e', 'hdoor', 1]]],
  ['hsalon', 'romance', 'お茶会のサロン', { w: 5, d: 4, paper: 'matte', wallc: '#c3ccb4', low: 'frame', lowc: '#f3ece1', floor: 'herring', floorc: '#a87848', time: 'noon', view: 'leaf' }, [
    ['mshag', 0.875, -0.375, 0, { c: '#f3ece1' }], ['hsofa', 0.875, 'n', 0], ['^', 'scush', -0.4, 0.05, 0, { pose: 'furiru', c: '#f3ece1' }], ['^', 'cat', 0.35, 0.05, 0, { pose: 'loaf', coat: 'siam' }], ['hround', 0.875, -0.625, 0, { pose: 'hikui' }], ['^', 'htea', 0, 0],
    ['hsofa', -0.375, -0.5, 1, { pose: 'hitori' }], ['hsofa', 2, -0.5, 3, { pose: 'hitori' }], ['hstand', 2.1875, 'n', 0, { lit: true }],
    ['hround', -1.0625, 1.0625, 0], ['^', 'hrose', 0, 0], ['hseat', -1.0625, 0.375, 0], ['hseat', -1.0625, 1.75, 2], ['hchest', 'w', -1.3125, 1], ['^', 'htlamp', 0, 0.25, 1, { lit: true }], ['^', 'hrose', 0, -0.2, 1, { pose: 'dry', c: '#a8736c' }], ['hchand', 0.875, -0.5, 0, { lit: true }],
    ['@n', 'hwin', -1.0625, 1.15, { open: 1 }], ['@n', 'hframe', 0.875, 1.65, { pose: 'niwa' }], ['@w', 'hmirror', -1.3125, 1.6], ['@w', 'hdoor', 0.75, 1.11, { pose: 'ryo' }]]],
  ['htsuki', 'romance', '月夜のドレスルーム', { w: 4.5, d: 4, paper: 'matte', wallc: '#8f86a3', low: 'frame', lowc: '#e4dde6', floor: 'plank', floorc: '#7a5238', time: 'night', view: 'mountain' }, [
    ['mshag', -0.125, 0.25, 0, { c: '#e9dfe6' }], ['hdress', -1.375, 'n', 0, { pose: 'furiru' }], ['^', 'hmake', 0.2, 0.05], ['^', 'htlamp', -0.32, 0.03, 0, { lit: true }], ['hseat', -1.375, -1.125, 2, { pose: 'furiru', c3: '#b9a3c4' }],
    ['hrack', 1.6875, 'n', 0, { pose: 'dress', c: '#eee7da', fc: '#c9a9c4' }], ['hgown', 1.875, -0.75, 3, { pose: 'torso', c: '#a99bc0' }], ['hlong', 1.875, 0, 3, { pose: 'ltorso' }], ['hchest', 'w', -0.5625, 1, { pose: 'hosoi' }], ['^', 'hrose', 0, 0, 1],
    ['hsofa', -0.125, 0.5, 0, { c: '#a99bc0' }], ['^', 'cat', 0.35, 0.05, 0, { pose: 'curl', coat: 'black' }], ['^', 'scush', -0.4, 0.05, 0, { pose: 'heart', c: '#d9a9a6' }], ['lslip', -0.125, 1.25, 0, { pose: 'usagi', c: '#f6f0e6' }], ['hstand', -1.25, 0.625, 0, { lit: true }], ['hchand', 0.25, 0, 0, { lit: true }],
    ['@n', 'hwin', 0.25, 1.15, { c: '#8a7ba3', open: 1 }], ['@w', 'hframe', 0.8125, 1.6, { pose: 'haku' }], ['@w', 'hmirror', 1.6, 0.94, { pose: 'sugata' }], ['@e', 'hdoor', 1.25]]],
  ['tea', 'japan', '茶の間', { w: 4, d: 4, paper: 'plaster', wallc: '#cdbf9f', floor: 'tatami', floorc: '#b9b878', time: 'morning', view: 'mountain', ceil: 'wa' }, [
    ['jgoza', 0.25, 0.3125, 0], ['jchabu', 0.25, 0.3125, 0], ['^', 'jtea', 0, 0], ['jzabu', 0.25, -0.375, 0], ['jzabu', 0.25, 1, 2, { c: '#7d2a32' }], ['jzabu', -0.4375, 0.3125, 1], ['^', 'cat', 0, 0, 1, { pose: 'loaf', coat: 'mike', collar: '#c4384a' }], ['jzabu', 0.9375, 0.3125, 3, { c: '#7d2a32' }],
    ['jbyobu', -0.4375, 'n', 0], ['jdesk', 1.375, 'n', 0], ['^', 'jikebana', 0.15, 0], ['^', 'mbook', -0.2, 0], ['jandon', 'w', 'n', 0, { lit: true }], ['jhibachi', 'w', -0.75, 0, { lit: true }], ['jkaidan', 'w', 1.25, 1], ['lppaper', 0.25, 0.3125, 0, { lit: true }],
    ['@n', 'jkake', 1.375, 1.55], ['@w', 'jshoji', -0.375, 1.4], ['@s', 'jfusuma', -0.5]]],
  ['ryokan', 'japan', '旅館の夜', { w: 4.5, d: 4, paper: 'wagara', wallc: '#b9a883', floor: 'tatami', floorc: '#c3bd86', time: 'night', view: 'snow', ceil: 'wa', ceilc: '#b98a5e' }, [
    ['jfuton', -1.375, -0.625, 0], ['jfuton', 0.25, -0.625, 0, { c: '#7d2a32' }], ['^', 'cat', 0, 0.45, 0, { pose: 'curl', coat: 'black' }], ['jandon', -0.5625, -1.5, 0, { lit: true }], ['jtansu', 1.75, 'n', 0], ['^', 'jbonsai', 0, 0],
    ['jchabu', 0.3125, 1.25, 0], ['^', 'jtea', 0, 0], ['jzaisu', -0.4375, 1.25, 1], ['jzaisu', 1.0625, 1.25, 3], ['jhibachi', 1.8125, 0.25, 0, { lit: true }], ['jandon', 1.9375, 1.6875, 0, { lit: true }],
    ['@n', 'jshoji', -0.5625, 1.4], ['@n', 'jkake', 1.75, 1.7], ['@w', 'jfusuma', 0.75], ['@s', 'jfusuma', 0.5]]],
  ['showa', 'retro', '昭和の居間', { w: 4.5, d: 4, paper: 'stripe', wallc: '#c9b48c', floor: 'tatami', floorc: '#b9b878', time: 'evening', view: 'sakura', ceil: 'wa' }, [
    ['jgoza', 0.125, 0.5, 0, { c: '#7d2a32' }], ['jchabu', 0.125, 0.5, 0], ['^', 'jtea', -0.1, 0.05], ['^', 'rsoda', 0.3, -0.1], ['jzabu', 0.125, -0.1875, 0], ['jzabu', -0.5625, 0.5, 1], ['^', 'cat', 0, 0, 1, { pose: 'sit', coat: 'cha' }], ['jzabu', 0.8125, 0.5, 3], ['jtansu', -1.4375, 'n', 0], ['^', 'rstain', 0.2, 0, 0, { lit: true }], ['^', 'bear', -0.2, 0],
    ['rrecord', 0.25, -1.75, 0], ['^', 'rtv', -0.2, 0, 0, { lit: true }], ['^', 'rphone', 0.35, 0.05], ['guitar', 1.1875, 'n', 0, { pose: 'real' }], ['rfridge', 1.875, 'n', 0], ['jkaidan', 'w', 1.3125, 1], ['jhibachi', 'w', -0.375, 0, { lit: true }], ['lpwashi', 0.125, 0.5, 0, { lit: true }],
    ['@n', 'rclock', 0.25, 1.9], ['@n', 'rposter', -1.3125, 1.95], ['@w', 'mwindow', -0.125, 1.6, { m: 'wood', c: '#7a4a30' }], ['@s', 'rdoor', 1]]],
  ['diner', 'retro', '真夜中のダイナー', { w: 5, d: 4, paper: 'matte', wallc: '#8a3b38', floor: 'slab', floorc: '#efece6', time: 'night', view: 'city' }, [
    ['rjuke', 'w', 'n', 0, { lit: true }], ['rsofa', -0.6875, 'n', 0], ['rtable', -0.6875, -0.9375, 0], ['^', 'rsoda', -0.15, 0], ['^', 'mcup', 0.15, 0.1], ['rsofa', -0.6875, -0.25, 2], ['rsofa', 1, 'n', 0], ['rtable', 1, -0.9375, 0], ['^', 'rsoda', 0, 0.05, 0, { c: '#c9384a' }], ['rsofa', 1, -0.25, 2], ['rfridge', 2.125, 'n', 0, { c: '#c9384a' }],
    ['rrecord', 'w', 0.9375, 1], ['^', 'rstain', 0, 0.35, 0, { lit: true }], ['^', 'rphone', 0, -0.1, 1], ['rstool', -1.8125, 0.625, 0], ['rstool', -1.8125, 1.25, 0], ['^', 'cat', 0, 0, 3, { pose: 'sit', coat: 'hachi', collar: '#c4384a' }], ['rrug', 0.75, 1.0625, 0], ['rball', 1.0625, 1.125, 0], ['mside', 0.1875, 1.25, 0], ['^', 'rmush', 0, 0, 0, { lit: true }], ['lpstain', -0.6875, -0.9375, 0, { lit: true }], ['lpstain', 1, -0.9375, 0, { lit: true }],
    ['@n', 'mwindow', -0.6875, 1.7, { m: 'metal', c: '#c9ced6' }], ['@n', 'mwindow', 1, 1.7, { m: 'metal', c: '#c9ced6' }], ['@w', 'rclock', -0.5, 1.8], ['@w', 'rposter', 0.9375, 1.7], ['@s', 'rdoor', 0.5]]],
  ['gheya', 'dim', '仄暗い一室', { w: 4, d: 4, paper: 'plaster', wallc: '#a9a797', floor: 'plank', floorc: '#6f5c49', time: 'evening', view: 'woods', soil: 'boro', soilf: 'boro', soilp: 0.65, ceil: 'concrete' }, [
    ['gpbed', -1.4375, -0.9375, 0], ['gdesk', 1.0625, 'n', 0], ['^', 'gcandle', -0.32, -0.05, 0, { pose: 'sara', lit: true }], ['gchair', 0.875, -1.0625, 2], ['gchair', 0.625, 1.125, 0, { pose: 'taoreta' }], ['glocker', 'w', 1.25, 1, { pose: 'aku' }], ['gcrate', -0.5625, 'n', 0], ['gpaper', 0.5, 0.125, 0], ['gbulb', 0, 0, 0, { lit: true }],
    ['@n', 'gbars', -0.625, 1.75], ['@n', 'gpipes', 1.125, 2.1875], ['@w', 'gcrack', -0.875, 1.5, { pose: 'hagare' }], ['@e', 'mdoor', 1]]],
  ['gzashiki', 'dim', '座敷牢', { w: 4.5, d: 4, paper: 'plaster', wallc: '#8f8067', floor: 'wood', floorc: '#5b4636', time: 'night', view: 'mountain', soil: 'kusumi', soilf: 'shimi', soilp: 0.7, glow: 1.7, ceil: 'wa', ceilc: '#8a5d3e' }, [
    ['gkoushi', -1.75, -0.0625, 0], ['gkoushido', -0.75, -0.0625, 0], ['gkoushi', 0.25, -0.0625, 0], ['gkoushi', 1.5, -0.0625, 0, { pose: 'haba15' }],
    ['jgoza', -1.1875, -1.125, 0, { c: '#3a3a38' }], ['jgoza', 1.0625, -1.125, 0, { c: '#3a3a38' }], ['jfuton', -1.125, -1.3125, 1, { pose: 'senbei', c: '#8b8f83' }], ['gcandle', 0.25, -1.625, 0, { lit: true }], ['gzen', 0.1875, -0.5, 0], ['jdesk', 1.375, 'n', 0], ['^', 'gcandle', 0.3, 0, 0, { lit: true }], ['^', 'jkami', -0.1, 0],
    ['jzabu', 0.75, 0.875, 2, { c: '#6b3a35' }], ['jhibachi', 0.0625, 0.9375, 0, { lit: true, c: '#2b2a2a' }], ['jandon', 1.8125, 0.5625, 0, { lit: true }], ['jkaidan', 'w', 1.25, 1], ['jtea', 1.375, 1.1875, 0],
    ['@n', 'gbars', 0.125, 1.9375, { pose: 'ki' }], ['@n', 'gcrack', -1.375, 1.5, { pose: 'shimi' }], ['@w', 'tkabe', -0.75, 1.375], ['@e', 'jfusuma', 1]]],
  ['gbyou', 'dim', '廃病室', { w: 5, d: 4, paper: 'plaster', wallc: '#a3aca2', floor: 'tile', floorc: '#a7a899', time: 'morning', view: 'woods', soil: 'boro', soilf: 'shimi', soilp: 0.6, ceil: 'concrete' }, [
    ['gpbed', -1.875, -0.9375, 0, { pose: 'mat' }], ['dtsui', -1.0625, -0.4375, 1], ['gpbed', -0.25, -0.9375, 0, { pose: 'hone' }], ['gcrate', 0.6875, 'n', 0], ['^', 'dbin', 0.02, 0, 0], ['dkan', 1.8125, 'n', 0, { pose: 'baketsu', c: '#a7abaa' }],
    ['bkuruma', 1.5, 0.5, 3], ['bten', -1.0625, -1.625, 0], ['gpaper', 0.4375, 0.75, 0], ['glocker', 'w', 1.25, 1], ['dkeikou', 0.125, 0.125, 0, { pose: 'katamuki', lit: true }],
    ['@n', 'dita', -0.25, 1.625], ['@n', 'dsen', 1.4375, 0.8125], ['@n', 'dkagami', 1.4375, 1.5625], ['@w', 'gcrack', -0.75, 1.5, { pose: 'hibi' }], ['@n', 'dkumo', -2.0625, 2.125], ['@e', 'ddoor', 0.75]]],
  ['gope', 'dim', '手術室の跡', { w: 4.5, d: 4.5, paper: 'concrete', wallc: '#8fa79c', floor: 'concrete', floorc: '#8b958c', time: 'night', view: 'woods', soil: 'boro', soilf: 'boro', soilp: 0.55, glow: 1.3, ceil: 'concrete' }, [
    ['bdai', 0, -0.375, 0], ['blight', 0, -0.25, 0, { lit: true }], ['bwagon', 0.875, -0.625, 1], ['bten', -0.75, -1.125, 0], ['bkuruma', 1.375, 1.1875, 0, { pose: 'taoreta' }], ['dtsui', -1.4375, 0.4375, 0], ['dkan', -1.9375, 'n', 0, { pose: 'baketsu', c: '#a7abaa' }], ['gpaper', -0.75, 1.375, 0],
    ['@n', 'brento', -0.875, 1.5625, { lit: true }], ['@n', 'dsen', 1.3125, 0.8125], ['@n', 'dkagami', 1.3125, 1.5625], ['@w', 'gpipes', 0, 2.125], ['@w', 'gcrack', -1, 1.4375, { pose: 'shimi' }], ['@e', 'ddoor', 0.75]]],
  ['tkitchen', 'toy', '海のキッチン', { w: 5, d: 4, paper: 'stripe', wallc: '#a9c4e0', floor: 'tile', time: 'morning', view: 'sea' }, [
    ['fridge', 'w', 'n', 0, { c: '#4c8fb8' }], ['kitchen', -1, 'n', 0, { c: '#f7f3ec' }], ['^', 'mug', 0.0625, 0.05], ['shelf', 0.5, 'n', 0], ['chest', 1.375, 'n', 0, { c: '#f3eee4' }], ['^', 'radio', 0, 0, 0, { c: '#4c8fb8' }], ['plant', 2.1875, 'n', 0], ['roundrug', 0.375, 0.6875, 0, { c: '#f2b33d' }], ['round', 0.375, 0.6875, 0], ['^', 'sprout', 0, 0], ['^', 'mug', 0.25, 0.2], ['^', 'mug', -0.25, -0.15],
    ['chair', 0.375, 0.0625, 0], ['chair', 0.375, 1.3125, 2], ['chair', -0.5, 0.6875, 1], ['^', 'cat', 0.05, 0, 1, { pose: 'sit', coat: 'white' }], ['chair', 1, 0.6875, 3], ['lowshelf', 'w', 0.625, 1, { c: '#f3eee4', fc: 'blue' }], ['^', 'cactus', 0, 0.3], ['^', 'stack', 0, -0.2, 1], ['lpdome', 0.375, 0.6875, 0, { lit: true, c: '#f2b33d' }],
    ['@n', 'window', -1, 1.55, { c: '#f2b33d' }], ['@w', 'window', 0.625, 1.55, { c: '#f2b33d' }], ['@n', 'clock', 0.5, 2.1], ['@n', 'picture', 1.4375, 1.6], ['@e', 'door', 0.5]]],
  ['tstars', 'toy', '星空の寝室', { w: 4.5, d: 4, paper: 'dot', wallc: '#5b5a78', floor: 'carpet', time: 'night', view: 'mountain' }, [
    ['bigrug', 0, 0.75, 0, { c: '#7b6bb5' }], ['dbed', 0, 'n', 0, { c: '#4c8fb8' }], ['^', 'bear', -0.4, -0.3], ['^', 'cat', 0.3, 0.55, 0, { pose: 'curl', coat: 'gray' }], ['chest', -1.5, 'n', 0, { c: '#f3eee4' }], ['^', 'moon', 0, 0, 0, { lit: true }], ['lowshelf', 1.5, 'n', 0, { c: '#f3eee4' }], ['^', 'desklamp', 0.3, 0, 0, { lit: true }], ['^', 'stack', -0.1, 0],
    ['low', 0.125, 1.0625, 0], ['^', 'mug', 0.25, 0], ['^', 'laptop', -0.15, 0], ['bean', -1, 1.125, 1, { c: '#f2b33d' }], ['guitar', 'w', 0, 1], ['plant', 1.9375, 0.5, 0], ['lpstar', 0.125, 1.0625, 0, { lit: true }],
    ['@n', 'window', 0, 1.5], ['@n', 'garland', 0, 2.2, { lit: true }], ['@w', 'window', 0.75, 1.55], ['@w', 'poster', -0.8125, 1.6], ['@e', 'door', 0]]],
  ['tkotatsu', 'toy', 'こたつの部屋', { w: 4.5, d: 4, paper: 'panel', wallc: '#f5e3c8', floor: 'tatami', time: 'evening', view: 'snow', ceil: 'wa' }, [
    ['kotatsu', 0.25, 0.3125, 0, { c: '#e8694a' }], ['^', 'cat', 0.35, 0.3, 0, { pose: 'loaf', coat: 'cha' }], ['^', 'mug', -0.2, 0.1], ['^', 'mug', 0.1, -0.35], ['^', 'stack', -0.25, -0.25], ['floorcushion', -0.6875, 0.3125, 1, { c: '#f2b33d' }], ['floorcushion', 0.25, -0.625, 0, { c: '#f3eee4' }], ['floorcushion', 1.1875, 0.3125, 3, { c: '#f2b33d' }], ['^', 'bear', 0, 0, 3], ['floorcushion', 0.25, 1.25, 2, { c: '#f3eee4' }],
    ['chest', -1.5625, 'n', 0], ['^', 'radio', 0, 0], ['lowshelf', 0.25, 'n', 0, { fc: 'antique' }], ['^', 'tv', 0, 0, 0, { lit: true }], ['shelf', 1.75, 'n', 0], ['andon', 'w', -0.6875, 0, { lit: true }], ['plant', 'w', 1.625, 0], ['lpwashi', 0.25, 0.3125, 0, { lit: true }],
    ['@n', 'poster', -1.5, 1.6], ['@n', 'clock', 0.25, 2], ['@w', 'bigwindow', 0.4375, 1.3], ['@e', 'door', 0.5]]],
];
// 書き方を、保存データと同じ形に直す
function planRoom([, taste, , room, list]) {
  const items = [], real = taste !== 'toy'; let root = null;
  for (const e of list) {
    const id = items.length + 1;
    if (e[0][0] === '@') { const [, t, u, y, more] = e; items.push({ id, t, wall: e[0][1], u, y: y ?? CATALOG[t].y, ...more }); continue; }
    if (e[0] === '^') { const [, t, dx, dz, r = 0, more] = e; items.push({ id, t, p: root.id, x: root.x + dx, z: root.z + dz, r, ...more }); continue; }
    const [t, x, z, r = 0, more] = e, def = FORMS[t]?.[more?.pose] || CATALOG[t], [w, d] = r % 2 ? [def.d, def.w] : [def.w, def.d];
    items.push(root = { id, t, x: x === 'w' ? (w - room.w) / 2 : x === 'e' ? (room.w - w) / 2 : x, z: z === 'n' ? (d - room.d) / 2 : z === 's' ? (room.d - d) / 2 : z, r, ...more });
  }
  return { ...room, items };
}
