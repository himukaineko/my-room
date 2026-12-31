// 公開版に出してよい物の一覧。ここに書いていない物は、公開版では隠れる(手元では、全部見える)
// 新しい物を足したときは、何も書かなくてよい。日向さんが「公開していい」と言った物だけを、ここに書き足す
// 隠すしくみは drafts.js。公開版でどう見えるかは「公開版の見え方.bat」で、手元で確かめられる
// 一度公開した物は、ここから消さない。消すと、遊んでいる人の部屋に置いてある物まで消える
const RELEASED = {
  // 家具と小物。「家具の名前:出してよい種類や柄」と書く。種類や柄を1つも書かない家具は、種類を選ぶ欄が出ず、もとの形だけになる
  家具: [
    // 寝る・くつろぐ
    `
    bed:kawaii,real dbed:kawaii,real sofa:kawaii,real armchair:kawaii,real bean floorcushion:kawaii,real mbed msofa mboucle mlounge cbed csofa crocker
    jfuton:futsu,senbei jzaisu jzabu rsofa rball hbed:hitori,futari hcanopy:hitori,futari hsofa:futari,hitori oloft:nani,desk,chill
    gpbed:futon,mat,hone dsofa:kawa,nuno danro:marble,renga,yoko bdai oshita
    `,
    // 机・椅子
    `
    desk:kawaii,real low:kawaii,real round:kawaii,real kotatsu:kawaii,real chair:kawaii,real stool:kawaii,real mdesk mchair mshell mdining mcoffee mside
    ctable cchair cbench jchabu jdesk rtable rstool jdai:maru,kaku bcounter:dosshiri,hosoi bstool:maru,se hdress:neko,furiru hseat:isu,stool,furiru
    hround:taka,hikui hside:hikidashi,maru gchair:hiraku,tatamu,taoreta gdesk bkuruma:futsu,taoreta jzataku:kyaku,nuri,ita
    `,
    // 収納
    `
    shelf:kawaii,real lowshelf:kawaii,real chest:kawaii,real wardrobe:kawaii,real fridge:kawaii,kannon,nidoa,america kitchen msideboard mrack:kawaii,real,kara ccupboard
    cchest ckitchen jtansu jlow jkaidan rrecord rfridge dopen hrack:iroiro,shirt,mens,dress,nashi kunit:tobira,miseru,hoso,country hchest:hikui,hosoi
    glocker:shimaru,aku gcrate dtansu:shimaru,hiraku ktsuri:tobira,miseru,hoso,country,chosoi,fan
    `,
    // 照明
    `
    floorlamp:kawaii,real desklamp:kawaii,real moon:kawaii,real andon:kawaii,real garland:kawaii,real mglobe mcone mbracket mpaper cstove clamp clantern
    jandon jhibachi rmush rstain hchand hstand htlamp oarc:dome,tama otripod:kasa,stage oobje:ring,tama,nejiri oup:kubi,tsutsu,hira lpceil lpdome lpglobe
    lpbar lppaper lpwashi lpmilk lpbasket lpchand lpstain lplayer lpcloud lpstar gdown:three,two,one gcove gbar
    gbulb gcandle:teshoku,sara dkeikou:futsu,katamuki blight brento pdenshoku:tsubu,maru,hoshi,tsurara
    `,
    // テレビ・家電
    `
    laptop:kawaii,real tv:kawaii,real radio:kawaii,real mplayer pmonitor rjuke rtv rphone mwalltv mtvboard mscreen lphone aspk:open,net abook:open,net
    abar dtablet:tatsu,neru krange:shikaku,retro ktoast:oven,pop krice kcoffee kkettle:denki,yakan khob:gas,ih,gas1,ih1 kwater:bottle,slim
    `,
    // 小物・植物
    `
    plant:kawaii,real cactus:kawaii,real sprout:kawaii,real stack:kawaii,glasses,plain mug:kawaii,real bear:bear,penguin,elephant guitar:kawaii,real mtree
    mvase mpot mdiffuser mbook mcup pstand cbasket cjug cbread cteapot jbyobu jbonsai jtea jikebana rsoda dbear:bear,bunny,dino,sheep ceasel
    lblanket:drape,heap,fold,line,muji lcardi:drape,heap lslip:futsu,babu,beru,slide,usagi,ballet ltote:kaimono,school lcookie dscreen
    dglass:reed,clear,smoke dlouver tpedal tbasket:chira,sukkiri jfude:oki,tate jsuzuri jkami:blank,yume,neko cat cattower catsteps catstep bcush:shikaku,maru,ami
    kpan:ryote,fry,katate kspice:chomi,tool scush:kaku,fusa,maru,furiru,heart,neko scush2:natural,chic,kawaii,neko htea:set,stand,pot
    hmake:tray,brush,compact hgown:hiroge,torso hlong:lace,ltorso hrose:nama,dry hlace:ldrape,lheap,lfold lmikan:kago,muki ltissue:hako,case
    shoem:kawa,sneaker shoef:pumps,sandal,boots lgenko:taba,kaki,chira lcard:hana,ie,ribon lbeer:kan,glass,tsubure,chira kdry:hoshi,kago kdan:tsumi,ake,tatami
    lcup:men,fukuro,kara kdrip:set,mug lasa:you,wa lpan:atsu,fuwa,berry lyomi jtsui:kumiko,matsu
    dmaki:kago,dogu gkoushi:haba1,haba05,haba15,hashira gkoushido:shimaru,aku gzen gpaper dbin:kusuri,isshou,taoreta dkan:itto,baketsu dtsui bten bwagon
    pgarland:hata,iwai,wakka,fusa pfusen:taba,hoshi,koro pcake:ichigo,choco,kiri pgoods:boushi,pon pkanpai:kanpai,cooler lplate:curry,omu,napo
    psujik:0,1,2,3,4,5,6,7,8,9 psujio:0,1,2,3,4,5,6,7,8,9
    `,
    // 季節
    `
    xtree xgift nkagami nkado hhina kkoi ttana tsukimi hghost hpump jhitsuji:toki,ki nosechi:hiraku,futa nshime:wa,hana ndaruma:ryoume,katame nneko:migi,hidari
    `,
    // ラグ
    `
    rug:kawaii,real bigrug:kawaii,real roundrug:kawaii,real mat:kawaii,real mrug mshag crug cplaid jgoza rrug
    `,
    // ドア・窓・壁
    `
    window bigwindow door:kawaii,real picture:kawaii,real poster:kawaii,real clock:kawaii,real wallshelf:kawaii,real,vase mirror:kawaii,real mwindow mtall mart
    mline mclock mledge mmirror psquare pcanvas cwindow cwreath cplates cpeg jshoji jmaru jkake jnoren rclock rposter dsash dlace dfrench dshoji dshoji4
    pposter:live,sea,leaf,moon jfuda:anzen,reifu,neko jfuin hmirror:kabe,sugata hwin:naga,koshi hdoor:kata,ryo hframe:bara,niwa,haku
    ktool:rail,board,magnet ktaoru:bar,ki,ring,hook,line,muji,check,nashi mdoor mglassdoor cdoor jfusuma rdoor
    gpipes:yoko,tate gbars:tetsu,ki gcrack:hibi,hagare,shimi dsen ddoor:tetsu,kugi dita dkagami dtokei dkumo:hidari,migi,maru
    dkusari:tareru,wataru tkabe:tetsu,kawa tbed:tejou,kawa jkamid:issha,sansha,hako kkabe kclo:muji,louver,kamachi,hoso kwic:hiraki,hiki
    josi:futsu,ten,han kita:ita,ude,ashi,mimi
    `,
  ].join(' '),
  素材: 'wood leather fabric boucle knit velvet concrete marble metal matte shabby rattan gingham stripe floral wagara gloss rust furuki shimi', // リアルの「素材」の欄
  テーマ: 'modern country romance japan retro basic dim', // 一覧の「テーマ」と、レイアウトのボタン
  見本の部屋: 'modern country japan retro toy sea study herb attic hbara hsalon htsuki tea ryokan showa diner tkitchen tstars tkotatsu gheya gzashiki gbyou gope',
  部屋の設定: 'floor wall low ceil view light size soil', // 「部屋の設定」の中のボタン
  リアルの壁: 'concrete plaster brick board matte marble siding floral stripe wagara',
  シンプルの壁: 'plain stripe dot check panel',
  リアルの床: 'concrete plank herring slab tatami tatami1 carpet',
  シンプルの床: 'wood dark tatami tatami1 tile carpet',
  リアルの天井: 'white board wa concrete wall',
  シンプルの天井: 'white board wa wall',
  下の壁: 'frame slat',
  景色: 'leaf sakura sky sea city mountain snow woods avenue clouds shore tower highland snowwood garden momiji',
  壁のよごれ: 'kusumi shimi kabi hagare boro',
  床のよごれ: 'hokori shimi hibi boro',
  猫の姿: 'sit loaf curl side walk belly claw',
  猫の毛: 'kiji cha saba mike hachi black white gray siam sabi',
  中身の色: 'mono natural blue green antique pink colorful', // 棚の本など
  // 物を足すのではなく、もう公開している物を変えるときは、コードの中で isOut('変更', '名前') と書いて分けておき、公開するときに名前をここに書く
  // まだ出していない変更: 服をかける(コートかけと服を出すときに、いっしょに書く)
  変更: '部屋のバックアップ リアルの部屋への入口 かざり棚のまとめ 火の家具の引っ越し シンプルの呼び名 和の朝ごはんの作り込み 果物の明るさ 置いた物の数 シャンパンの栓 部屋ごとの床 部屋ごとの壁 照らす明かりの選び方 すりガラス ブラインドの上げ下げ',
};
