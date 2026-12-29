/* 꾸밈방의 세부 꾸미기 모델. 이름·값·열리는 레벨은 engine.js의 LOOKS에 있고, 여기 배열은 그 순서를 그대로 따른다. */
'use strict';
(() => {
const { R, V, sph, cyl, tor, lathe, both, shade, sweep, spot, lock, mirror, top, bow, flower, pin, torso, rad, on, hand, sleeves, legs, skirt, drape, hug, collar, buttons, pocket, backBow, cap, fringe, glasses, eyewear, mustache, STAFF_FACES } = G.sculpt, { box, rot, at, group } = G;
const dome = (c, r, y = .14, open = 1.35) => at(G.mesh(new THREE.SphereGeometry(r, 20, 9, 0, 6.3, 0, open), c), 0, y, -.03);
const up = { y: .42, r: .33, flat: .57 }, bowl = { y: .15, cy: .14, cz: -.03, r: .5 };

const SKIN = ['#fff0e6', '#ffd9c4', '#fbcfa6', '#eeb57f', '#cf935f', '#a86f4c', '#84543a', '#5f3c2c', '#bfeadb', '#d9c8f5'];
const HUE = ['#2b2a33', '#4a3128', '#8f5a38', '#e9bf62', '#dd7a3c', '#c23f38', '#d6d6e2', '#f59ab8', '#86c4ee', '#8d62b5', '#a5cf63', '#2f7f9c'];
const IRIS = ['#7a4a30', '#d18a2c', '#3f9a5c', '#4fb0e0', '#2c62b0', '#8a57c4', '#ee6f9b', '#7d8794'];
const EYE = ['round', 'tall', 'spark', 'lash', 'cat', 'fox', 'sleepy', 'smile', 'dot', 'star', 'heart'];
const BROW = [{ browW: 6 }, { browW: 21 }, { browW: 12, browTilt: 16 }, { browW: 14, browTilt: -16 }, { browW: 20, browL: 9 }, { noBrow: true }];
const MOUTH = ['smile', 'open', 'small', 'smirk', 'cat', 'fang', 'tongue', 'lips'];
const NOSE = [
  c => [sph(.028, shade(c, .93), 0, -.095, .507)],
  c => [sph(.072, shade(c, .97), 0, -.105, .51, 1.15, .9, .85)],
  c => [sweep([[0, .02, .49], [0, -.05, .535], [0, -.115, .56]], .046, shade(c, .97), { flat: .9, base: .35, fat: .85, end: .7, n: [0, .2, 1] })],
  c => [sweep([[0, -.07, .47], [0, -.085, .6], [0, -.12, .73]], .058, shade(c, .97), { flat: 1, base: 1, fat: .5, end: .75, n: [0, 1, .1], sides: 8 }), sph(.05, shade(c, .97), 0, -.121, .72)],
  c => [sph(.056, shade(c, .97), 0, -.1, .505, 1.75, .7, .7)],
  c => [sph(.045, '#ff9a8c', 0, -.095, .507, 1.15, .9, .9)],
  () => [sph(.08, '#e8413a', 0, -.095, .54), sph(.02, '#ffffff', -.026, -.065, .607)],
  () => [sph(.056, '#3a2c2a', 0, -.085, .515, 1.4, .95, .85), sph(.013, '#ffffff', -.024, -.064, .56)]
];
const CHEEK = [{ noBlush: true }, {}, { freckles: true }, { noBlush: true }, { noBlush: true }, {}, { noBlush: true }, { noBlush: true }];

/* 머리 모양: 얼굴 8종과 직원의 머리를 어느 얼굴에나 씌우고, 두 가지를 더한다. */
const staffHair = (i, tops = 0) => function (h, c) { STAFF_FACES[i].build.call(this, h, c); if (tops) h.children.slice(-tops).forEach(top); };
const LONG = function (h, c) { h.add(cap(c, -.4)); fringe(h, c, [[-36, -48, 12, .13], [-14, -24, 20, .14], [6, 6, 24, .13], [26, 30, 18, .14], [42, 54, 10, .12]]);
  both(s => { h.add(sweep([[s * .36, .3, .22], [s * .53, .02, .16], [s * .55, -.3, .13], [s * .47, -.62, .2]], .13, c, { flat: .55, base: .5, fat: .5, end: .15, seg: 8 })); });
  for (const [x, r] of [[-.36, .2], [-.13, .22], [.13, .22], [.36, .2]]) h.add(sweep([[x * .8, .25, -.4], [x * 1.15, -.1, -.5], [x * 1.2, -.5, -.45], [x * 1.05, -.86, -.42]], r, c, { flat: .5, base: .7, fat: .5, end: .3, seg: 8, n: [x * .6, 0, -1] })); };
const STYLE = [...G.FACES.map(f => f.build), staffHair(0), staffHair(1, 4), staffHair(3, 2), staffHair(5), LONG, null];

/* 옷차림 */
const stripe = (p, c, y, w = .022) => p.body.add(rot(tor(rad(y) - .003, w, c, 0, y, 0), Math.PI / 2));
const TOP = [
  { build(p, k) { torso(p, '#ffffff'); for (let i = 0; i < 5; i++) stripe(p, '#3a5fa8', .04 + i * .085, .024); sleeves(p, '#ffffff', k, true, 0, '#3a5fa8'); [p.armL, p.armR].forEach(a => [-.06, -.16].forEach(y => a.add(rot(tor(.098, .02, '#3a5fa8', 0, y, 0), Math.PI / 2)))); legs(p, '#4d6f9e', '#e4574d', k, true, '#ffffff'); p.body.add(rot(tor(.318, .026, '#8a5a3c', 0, .0, 0), Math.PI / 2), box(.08, .06, .03, '#ffd66b', 0, 0, .335, .01)); } },
  { build(p, k) { const c = '#4b3a38'; torso(p, '#fff6e6'); drape(p, hug(-.02, .46, .028, 6).map((q, i) => i ? q : [q[0] + .02, q[1]]), c, 5.25, true, Math.PI); sleeves(p, c, k, true, .012, '#2f2524'); legs(p, '#39465f', '#2f2524', k); both(s => { p.body.add(sweep([[s * .15, .485, .05], [s * .19, .4, .235], [s * .13, .27, .325]], .085, '#5f4a46', { flat: .3, base: .5, fat: .45, from: new V(0, .2, 0) })); on(p, rot(box(.12, .016, .02, '#d9dde4', 0, 0, 0, .006), 0, 0, s * .5), s * .85, .12, .045); }); on(p, group(sph(.05, '#e4574d', 0, 0, 0, 1, 1, .4)), 0, .22, .02); p.body.add(rot(tor(.33, .024, '#2f2524', 0, -.01, 0), Math.PI / 2)); } },
  { build(p, k) { const c = '#e0934f'; torso(p, c); sleeves(p, c, k, true, .02, '#fff1da'); legs(p, '#6b5a48', '#8a5a3c', k); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) on(p, rot(box(.05, .05, .02, r === 1 ? '#c94f45' : '#fff1da', 0, 0, 0, .008), 0, 0, .785), i / 12 * 6.283 + r * .26, .11 + r * .085, .004); p.body.add(rot(tor(.18, .052, '#fff1da', 0, .455, .01), 1.45), rot(tor(.315, .036, '#fff1da', 0, -.005, 0), Math.PI / 2)); } },
  { build(p, k) { const c = '#7fb3ea'; torso(p, c); sleeves(p, c, k, false, .03, '#ffffff'); legs(p, k, '#e8637f', k, false, '#ffffff'); skirt(p, c, .48, .3, '#ffffff', .04); collar(p, '#ffffff', .2); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .2; on(p, rot(flower(.05, ['#ffffff', '#ffe08a', '#ffb3c8'][i % 3], '#ff9f5a'), 0, 0, i), a, i % 2 ? .13 : .27, .012); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; p.body.add(at(rot(flower(.055, ['#ffe08a', '#ffffff', '#ffb3c8'][i % 3], '#ff9f5a'), -.5, a), Math.sin(a) * .42, -.14, Math.cos(a) * .42)); } p.body.add(rot(tor(.33, .024, '#e8637f', 0, .02, 0), Math.PI / 2)); p.body.add(bow('#e8637f', .08, 0, .37, .28)); backBow(p, '#e8637f', .03); } },
  { build(p, k) { const c = '#2f7fd6'; torso(p, c); sleeves(p, c, k, true, .01, '#ffffff'); legs(p, c, '#ffffff', k, true, '#ff7a5f'); drape(p, hug(.0, .45, .014), '#ffffff', .1); both(s => { drape(p, hug(.0, .4, .01), '#ffd34d', .16, false, s * 1.35); [s < 0 ? p.legL : p.legR].forEach(l => l.add(box(.03, .24, .07, '#ffd34d', s * .135, -.12, 0, .012))); [s < 0 ? p.armL : p.armR].forEach(a => a.add(box(.026, .26, .06, '#ffd34d', s * .1, -.13, 0, .01))); }); p.body.add(rot(tor(.175, .045, c, 0, .46, .01), 1.45), rot(tor(.315, .032, '#ffffff', 0, -.01, 0), Math.PI / 2)); on(p, sph(.05, '#ff7a5f', 0, 0, 0, 1, 1, .4), .55, .29, .012); }, hat: h => h.add(rot(tor(.548, .045, '#ff7a5f', 0, .12, .0), 1.35)) },
  { build(p, k) { const c = '#2a2c3a'; torso(p, c); sleeves(p, c, k, true, 0, '#ffffff'); legs(p, c, '#17181f', k); skirt(p, c, .36, .1); drape(p, hug(.06, .46, .006), '#ffffff', .72); drape(p, hug(.0, .11, .012), '#b8354a', 6.28); both(s => p.body.add(sweep([[s * .13, .48, .1], [s * .17, .37, .235], [s * .12, .24, .312], [s * .03, .1, .345]], .078, '#4b4f68', { flat: .28, base: .5, fat: .45, from: new V(0, .2, 0) }))); both(s => p.body.add(rot(sph(.06, '#b8354a', s * .06, .415, .24, 1.2, .8, .5), 0, 0, s * .3))); p.body.add(sph(.028, '#8a2536', 0, .415, .265)); buttons(p, '#ffd66b', 2, 0, .3, .085, .018); on(p, flower(.045, '#ffffff', '#ffd34d'), .72, .3, .035); } },
  { build(p, k) { const c = '#f3f5fa'; torso(p, c); sleeves(p, c, k, true, .035, '#ff8a4d'); [p.armL, p.armR].forEach(a => { a.add(rot(tor(.13, .02, '#c9d0dc', 0, -.13, 0), Math.PI / 2), sph(.106, '#ff8a4d', 0, -.365, .005, .95, 1.02, .92)); }); legs(p, c, '#c9d0dc', k, true, '#ff8a4d'); [p.legL, p.legR].forEach(l => l.add(rot(tor(.143, .022, '#ff8a4d', 0, -.17, 0), Math.PI / 2))); p.body.add(rot(tor(.21, .06, '#c9d0dc', 0, .465, .01), 1.5), box(.44, .42, .2, '#dfe4ee', 0, .22, -.36, .07), cyl(.03, .03, .16, '#ff8a4d', .14, .47, -.38), sph(.045, '#ffd34d', .14, .57, -.38)); on(p, box(.25, .15, .06, '#c9d0dc', 0, 0, 0, .03), 0, .2, .02); [['#e4574d', -.07], ['#ffd34d', 0], ['#5fb99b', .07]].forEach(([q, x]) => on(p, sph(.024, q, 0, 0, 0), x * 3, .215, .06)); p.body.add(rot(tor(.32, .03, '#ff8a4d', 0, .0, 0), Math.PI / 2)); } },
  { build(p, k) { const c = '#6f3f96', red = '#c9343f'; torso(p, c); sleeves(p, c, k, true, .025, '#ffd66b'); legs(p, '#fff6e6', '#8a4a2c', k); skirt(p, c, .4, .17, '#ffd66b'); drape(p, [[.56, -.34], [.47, -.06], [.4, .18], [.29, .4], [.2, .49]], red, 3.5, true, Math.PI); p.body.add(rot(tor(.215, .085, '#ffffff', 0, .455, .01), 1.4)); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; p.body.add(sph(.022, '#2f2a33', Math.sin(a) * .27, .465 - Math.cos(a) * .05, Math.cos(a) * .27 + .01)); } p.body.add(rot(tor(.332, .03, '#ffd66b', 0, .05, 0), Math.PI / 2)); on(p, sph(.055, '#ffd66b', 0, 0, 0, 1, 1, .5), 0, .05, .03); on(p, sph(.03, '#e4574d', 0, 0, 0), 0, .05, .06); buttons(p, '#ffd66b', 2, 0, .29, .09); } }
];

/* 모자 */
const crown = h => { h.add(cyl(.35, .32, .17, '#ffcf45', 0, .5, -.04), rot(tor(.33, .035, '#ffffff', 0, .425, -.04), Math.PI / 2), sph(.3, '#c9343f', 0, .57, -.04, 1, .55, 1)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, x = Math.sin(a) * .325, z = Math.cos(a) * .325 - .04; h.add(G.cone(.085, .2, '#ffcf45', x, .66, z, 8), sph(.04, i % 2 ? '#e4574d' : '#6fd0c0', x * 1.02, .775, z), sph(.036, i % 2 ? '#6fd0c0' : '#e4574d', Math.sin(a) * .355, .5, Math.cos(a) * .355 - .04)); } }; crown.fit = up;
const wizard = h => { const c = '#4a4fa8'; h.add(sph(.66, c, 0, .4, -.04, 1, .075, 1), sweep([[0, .36, -.04], [0, .62, -.06], [.03, .86, -.1], [.13, 1.05, -.16], [.27, 1.08, -.2]], .38, c, { flat: 1, base: 1, fat: .02, end: .06, sides: 14, seg: 9, n: [0, 0, 1] }), rot(tor(.365, .04, '#ffcf45', 0, .455, -.04), Math.PI / 2)); [[-.12, .66, .25], [.14, .56, .29], [.03, .82, .13], [-.3, .54, .1], [.27, .68, .08]].forEach(([x, y, z], i) => h.add(sph(i % 2 ? .03 : .042, '#ffe27a', x, y, z))); h.add(sph(.05, '#ffe27a', .29, 1.08, -.21)); }; wizard.fit = { y: .4, r: .33, flat: .5 };
const ball = h => { h.add(dome('#e4574d', .535), sph(.34, '#c9443b', 0, .2, .47, 1.05, .09, 1), sph(.045, '#ffffff', 0, .675, -.03, 1, .6, 1), at(rot(sph(.1, '#ffffff', 0, 0, 0, 1, 1, .3), -.62), 0, .42, .42)); }; ball.fit = bowl;
const beanie = h => { h.add(dome('#5b8fd6', .56, .12, 1.38), rot(tor(.548, .07, '#fff6ea', 0, .2, -.03), Math.PI / 2), sph(.14, '#fff6ea', 0, .73, -.03)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; h.add(sph(.035, '#ffcf45', Math.sin(a) * .5, .4, Math.cos(a) * .5 - .03)); } }; beanie.fit = bowl;
const band = (h, c) => h.add(rot(tor(.555, .035, c, 0, .02, -.02, Math.PI), 0));
const bear = h => { band(h, '#8a5a3c'); both(s => h.add(sph(.17, '#a8714a', s * .37, .47, -.02, 1, 1, .55), sph(.1, '#f3cfa6', s * .37, .47, .06, 1, 1, .4))); };
const bunny = h => { band(h, '#ffb3c8'); both(s => { const q = [[s * .2, .5, -.02], [s * .25, .78, -.04], [s * .32, 1.06, -.02]]; h.add(sweep(q, .13, '#ffffff', { flat: .45, base: .6, fat: .5, end: .3, n: [0, 0, 1], sides: 8 }), sweep(q.map(([x, y, z]) => [x, .06 + y * .93, z + .045]), .075, '#ffb3c8', { flat: .35, base: .5, fat: .5, end: .2, n: [0, 0, 1] })); }); };
const wreath = h => { h.add(rot(tor(.53, .035, '#6fa85a', 0, .26, -.02), Math.PI / 2 - .12)); for (let i = 0; i < 13; i++) { const a = i / 13 * 360, f = Math.cos(a * Math.PI / 180); pin(h, flower(i % 2 ? .11 : .14, ['#ff9fc0', '#ffffff', '#ffd76b', '#b79be0'][i % 4], i % 4 === 2 ? '#e8803f' : '#ffcf45'), a, 29 + f * 5, .16); } };
const grad = h => { h.add(cyl(.4, .42, .2, '#2d3350', 0, .42, -.04), at(rot(box(.86, .045, .86, '#2d3350', 0, 0, 0, .015), 0, .785), 0, .56, -.04), sph(.045, '#ffcf45', 0, .595, -.04, 1, .6, 1), sweep([[0, .6, -.04], [.27, .6, .15], [.45, .53, .24]], .018, '#ffcf45', { flat: 1, base: 1, end: 1 }), sweep([[.45, .56, .24], [.46, .42, .25], [.46, .3, .25]], .05, '#ffcf45', { flat: 1, base: .4, fat: .8, end: .8 })); }; grad.fit = { y: .36, r: .39, flat: .5 };
const HAT = [...G.OUTFITS.map(o => ({ hat: o.hat, fit: o.fit || o.hat.fit })), ...[crown, wizard, ball, beanie, bear, bunny, wreath, grad].map(f => ({ hat: f, fit: f.fit }))];
TOP[7].hat = crown; TOP[7].fit = up;

/* 얼굴 장식 */
const square = (h, c) => { both(s => { const q = group(box(.27, .026, .03, c, 0, .1, 0, .01), box(.27, .026, .03, c, 0, -.1, 0, .01), box(.026, .22, .03, c, .125, 0, 0, .01), box(.026, .22, .03, c, -.125, 0, 0, .01)); h.add(at(rot(q, .04, s * .34), s * .178, -.035, .5), sweep([[s * .31, -.02, .44], [s * .46, .0, .27], [s * .53, -.01, .06]], .019, c, { flat: 1, base: 1, end: .8, sides: 5, seg: 4 })); }); h.add(box(.09, .024, .026, c, 0, -.02, .55, .01)); };
const side = (h, m) => pin(h, m, -48, 24, .24);
const ACC = [h => glasses(h, '#b5713c', .135), h => square(h, '#30324a'), h => eyewear(h, '#2b2d38', '#2f3340'), h => eyewear(h, '#ff7fa5', '#ffb3cb'), h => { h.add(at(rot(tor(.14, .02, '#e0b040', 0, 0, 0), .04, .34), .178, -.035, .5), sweep([[.3, -.1, .43], [.38, -.25, .36], [.36, -.4, .3]], .012, '#e0b040', { flat: 1, base: 1, end: 1 })); }, h => both(s => h.add(sph(.04, '#ffcf45', s * .53, -.2, .24), rot(tor(.075, .02, '#ffcf45', s * .54, -.31, .25), 0, s * .5))), h => side(h, flower(.15, '#ff9fc0', '#ffcf45')), h => side(h, bow('#e4574d', .12, 0, 0, 0)), (h, c) => mustache(h, c), (h, c) => { for (let i = -5; i <= 5; i++) { const p = spot(i * 15, -44 + Math.abs(i) * 5.5, .02); h.add(sph(.12 - Math.abs(i) * .006, c, p.x, p.y, p.z, 1, 1, .8)); } }];

/* 고른 부위를 얼굴·옷 위에 덧입힌다. 고르지 않은 부위는 얼굴과 옷의 원래 모습 그대로다. */
G.look = a => {
  const x = a.x || {}, has = k => x[k] >= 0, f = { ...G.FACES[a.face] }; let o = G.OUTFITS[a.outfit]; const base = f.build;
  if (has('skin')) { f.skin = SKIN[x.skin]; if (x.skin > 4 && x.skin < 8) { f.blush = '#d9604c'; f.lip = '#6e2a28'; } }
  if (has('hue')) { f.hair = HUE[x.hue]; f.brow = shade(f.hair, .78); }
  if (has('eye')) { f.eye = EYE[x.eye]; if (x.eye > 8) delete f.iris; }
  if (has('iris')) f.iris = IRIS[x.iris];
  if (has('brow')) { delete f.browW; delete f.browTilt; Object.assign(f, BROW[x.brow]); }
  if (has('mouth')) { f.mouth = MOUTH[x.mouth]; if (f.noMouth) { delete f.noMouth; delete f.extra; } }
  if (has('nose')) { f.noseOf = NOSE[x.nose]; }
  if (has('cheek')) { delete f.freckles; Object.assign(f, CHEEK[x.cheek], { cheek: x.cheek }); }
  if (has('shape')) f.shape = x.shape;
  if (has('style')) { f.build = STYLE[x.style] || (() => {}); f.bald = !STYLE[x.style]; } else f.build = base;
  if (has('acc')) { if (f.noMouth && x.acc !== 8) { delete f.noMouth; f.mouth = 'smile'; } f.extra = ACC[x.acc]; if (x.acc === 8) f.noMouth = true; }
  if (has('top')) o = { ...TOP[x.top] };
  if (has('hat')) o = { ...o, ...HAT[x.hat] };
  return { face: f, outfit: o };
};
G.SWATCH = { skin: SKIN, hue: HUE, iris: IRIS };
G.lookCount = { skin: SKIN, hue: HUE, eye: EYE, iris: IRIS, brow: BROW, mouth: MOUTH, nose: NOSE, cheek: CHEEK, shape: Array(5), style: STYLE, top: TOP, hat: HAT, acc: ACC };
/* 부위 하나만 바꾼 모습을 찍는다. 옷과 모자는 온몸, 나머지는 얼굴. */
G.lookShot = (a, k, i) => { const x = { ...a.x }; if (i < 0) delete x[k]; else x[k] = i; if (k !== 'hat' && k !== 'top') delete x.hat; const b = { face: a.face, outfit: a.outfit, hat: k === 'hat', x }, body = k === 'top'; return G.snap('x' + JSON.stringify(b), () => G.boss(b), body ? { y: .98, h: 1.3, dist: 4.4, size: 180 } : k === 'hat' ? { y: 1.6, h: 1.65, dist: 4, size: 180 } : k === 'style' ? { y: 1.36, h: 1.5, dist: 4.1, yaw: .45, size: 180 } : { y: 1.4, h: 1.45, dist: k === 'acc' || k === 'shape' ? 2.9 : 2.5, yaw: k === 'nose' ? .55 : .12, size: 180 }); };
})();
