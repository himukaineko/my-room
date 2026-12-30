// ロフト下のベッド(oshita)。ロフトベッド(loft.js)と同じ作りの、背の低いベッド。1つだけでも使え、ロフトベッドの柱の間にぴったり入って2段ベッドになる
// ほかのファイルと名前がぶつからないように、全体を関数で囲む。外で使うのは makeNidan だけ(game.js の Nidan)
const makeNidan = (() => {
const W = 0.865, L = 1.95, H = 0.74, P = 0.05, BEAM = 0.2, BED = 0.44, X = L / 2 - P / 2, Z = W / 2 - P / 2;
const wave = (a, b) => Math.sin(a * 5.1 + b * 2.3) * 0.5 + Math.sin(a * 11.7 - b * 6.1 + 1.3) * 0.3 + Math.sin(a * 23 + b * 9) * 0.2, soft = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const duvet = () => sheet('nidanfuton', (u, v) => { // 横木の内がわに収まる、ふっくらしたふとん。u: 奥から手前、v: 頭から足
  const x = -0.335 + v * 1.25, s = u * 2 - 1, edge = soft((1 - Math.abs(s)) / 0.2) * soft(v / 0.07) * soft((1 - v) / 0.1), z = s * 0.386 * (1 + 0.012 * wave(x * 1.7, 5));
  const q = Math.pow(Math.abs(Math.sin(Math.PI * (u * 3)) * Math.sin(Math.PI * v * 4.5)), 0.35); return [x + 0.012 * wave(s * 2, 2), BED - 0.085 + edge * (0.098 + 0.028 * q + 0.014 * wave(x + 2, s)), z]; }, 60, 104, 0.78, 1.25);
function build(kit) { // ロフトベッドと同じ向き(横に長く、左が頭)で作って、ふつうのベッドの向き(奥が頭)に回す
  const k = kit.sub(0, 0, 0, 0, -Math.PI / 2), c = k.c, long = (y, z, h, d) => k.box(2 * X, h, d, 0, y, z, c, 0.006), cross = (y, x, h = 0.045, d = 0.026) => k.box(d, h, 2 * Z, x, y, 0, c, 0.006);
  for (const x of [-X, X]) for (const z of [-Z, Z]) { k.box(P, (x < 0 ? H : BEAM + 0.42) - 0.012, P, x, 0.012, z, c, 0.008); k.box(P - 0.012, 0.012, P - 0.012, x, 0, z, M('matte', '#3a3632'), 0.003); k.disc(0.0085, 0.004, x, BEAM + 0.0625, z + Math.sign(z) * (P / 2 + 0.001), IRON); }
  for (const z of [-Z, Z]) long(BEAM, z, 0.125, 0.034); for (const x of [-X, X]) { cross(BEAM, x, 0.125, 0.034); cross(BEAM + 0.345, x); } cross(H - 0.05, -X);
  for (let i = 0; i < 10; i++) k.box(0.085, 0.018, 2 * Z - 0.03, -0.846 + i * 0.188, BEAM + 0.055, 0, shade(c, -0.03), 0.004); k.box(2 * X - 0.03, 0.035, 0.05, 0, BEAM + 0.02, 0, c, 0.006);
  k.box(1.855, 0.13, 0.775, 0, BEAM + 0.073, 0, M('fabric', '#efeae0'), 0.035);
  k.add(duvet(), bothSides(k.c2), 0, 0, 0); const r = k.puff(0.2, 0.066, 0.775, -0.305, BED - 0.025, 0, shade(k.c2, 0.1), { r: 0.032, dep: 0, soft: 0.009, seed: 6 }); r.rotation.z = 0.05; // えりの折り返し
  const p = k.puff(0.38, 0.13, 0.58, -0.71, BED - 0.05, 0, M('fabric', '#f7f3ea'), { r: 0.062, dep: 0.024, soft: 0.014, pow: 0.3, seed: 9 }); p.rotation.z = 0.2;
}
joinCatalog({ oshita: { nidan: true, group: 'rest', name: 'ロフト下のベッド', w: W, d: L, h: H, top: BED + 0.03, deck: [0.77, 1.84, 0, 0, BED + 0.03], pillow: [-0.52, BED + 0.08], m: 'metal', rc: '#2b2b2d', two: ['フレーム', 'ふとん', M('fabric', '#8c97a3'), FABRIC], build } }, 'modern');

// 2段ベッドにするしくみ。ロフトベッド b の柱の間の、決まった1か所(home)に入ったベッドは、b と一緒に動く
return G => {
  const IN = -0.0475, near = (a, b, e = 0.002) => Math.abs(a.x - b.x) < e && Math.abs(a.z - b.z) < e; // IN: 柱の間のまん中は、ロフトベッドのまん中より少し奥
  const isBed = o => !!CATALOG[o.t].nidan, isLoft = o => o.t === 'oloft', open = o => isLoft(o) && !!G.defOf(o).loft && !G.defOf(o).loft.desk, odd = (a, b) => (a.r + b.r) % 2 === 1;
  const home = b => { const [x, z] = G.TURN[b.r](0, IN); return { x: b.x + x, z: b.z + z }; }, bedIn = b => G.S.items.find(o => isBed(o) && odd(o, b) && near(o, home(b))), loftOf = it => G.S.items.find(o => open(o) && odd(o, it) && near(it, home(o)));
  const move = (it, to) => { const was = G.frameOf(it); Object.assign(it, to); G.carry(it, was); }, whole = o => G.fits(o) && G.kids(o).every(G.fits), show = o => [o, ...G.kids(o)].forEach(G.placeView);
  const KEYS = ['c', 'm', 'c2', 'm2'], dye = (it, o) => { for (const k of KEYS) if (o[k]) it[k] = o[k]; };
  return {
    isBed, loftOf,
    // 足したとき。ロフトベッドがあれば、その下へ(選んでいる物が先)。ロフトベッドを足したときは、先に置いてあるベッドの上へ。色もそろえる
    add(it) {
      const first = l => l.sort((a, b) => (b.id === G.selected) - (a.id === G.selected)), base = { ...it }, undo = () => { for (const k in it) delete it[k]; Object.assign(it, base); };
      if (isBed(it)) { for (const b of first(G.S.items.filter(open))) { Object.assign(it, home(b), { r: (b.r + 1) % 4 }); if (G.fits(it)) { dye(it, b); return true; } } undo(); return false; }
      if (!open(it)) return false;
      for (const o of first(G.S.items.filter(o => isBed(o) && !loftOf(o)))) for (const q of [3, 1]) {
        const at = { x: o.x, z: o.z }, r = (o.r + q) % 4, [x, z] = G.TURN[r](0, IN); Object.assign(it, { x: o.x - x, z: o.z - z, r }); G.keepIn(it); const to = home(it);
        if (Math.hypot(to.x - o.x, to.z - o.z) < 0.2) { move(o, to); if (whole(o) && G.fits(it)) { dye(it, o); show(o); return true; } move(o, at); } // 壁ぎわのベッドは、柱の分だけ手前に出す
      }
      undo(); return false;
    },
    // ロフトベッドが動く前に呼ぶ。返した関数を動いた後に呼ぶと、下のベッドと、その上の物もついてくる
    ride(it) { const o = isLoft(it) && bedIn(it), was = o && { x: it.x, z: it.z, r: it.r }; return () => { if (!o) return; const t = (it.r - was.r + 4) % 4; move(o, { ...home(it), r: (o.r + t) % 4 }); }; },
    ok: it => { const o = isLoft(it) && bedIn(it); return !o || whole(o); }, show: it => { const o = isLoft(it) && bedIn(it); if (o) show(o); },
    // つかんで動かしているとき。ロフトベッドの下に近づいたら、向きを合わせて入れる。離れたら、前の向きにもどす
    snug(it, from, want) { // want: 指している場所(壁で止まる前)
      if (isLoft(it)) { if (!open(it) || bedIn(it)) return; for (const o of G.S.items) if (isBed(o) && odd(o, it)) { const [x, z] = G.TURN[it.r](0, IN), to = { x: o.x - x, z: o.z - z }; if (near(it, to, 0.13)) return Object.assign(it, to); } return; }
      if (!isBed(it)) return; it.r = from.r;
      const at = { x: it.x, z: it.z, r: it.r }; for (const b of G.S.items.filter(open)) { const to = home(b); if (Math.hypot(to.x - want.x, to.z - want.z) > 0.36) continue; Object.assign(it, to, { r: odd(at, b) ? at.r : (b.r + 1) % 4 }); if (G.fits(it)) return; Object.assign(it, at); }
    },
    // 柱の間では、頭と足を入れかえるだけ
    flip(it) { if (!isBed(it) || !loftOf(it)) return false; move(it, { r: (it.r + 2) % 4 }); show(it); return true; },
  };
};
})();
