/* 〈월간 자영업〉 만화 연출. 대사와 순서는 magazine.js에 있고, 여기서는 칸마다 구도·연기·말풍선·효과를 정한다.
   인물은 게임 모델을 칸 크기에 맞춰 한 장씩 찍고, 배경은 파이어플라이로 만든 그림(assets/comic)과 코드로 지은 세트를 쓴다. */
'use strict';
(() => {
const { P, group, at, rot, bake } = G, { box, sph, cyl, cone, tor, lathe, caps } = G.lp, INK = '#4a332a';

/* ── 소품 ── */
const EX = {
  clock: () => group(rot(cyl(.4, .4, .16, '#ff8f6b', 0, 0, 0, 24), 1.57), rot(cyl(.32, .32, .04, '#fffdf4', 0, 0, .08, 24), 1.57), box(.045, .24, .03, INK, 0, .1, .12, .01), rot(box(.045, .17, .03, INK, -.06, -.05, .12, .01), 0, 0, -.7), ...[-1, 1].map(s => sph(.13, '#ffcf45', s * .24, .38, 0))),
  extinguisher: () => group(cyl(.19, .19, .62, '#e8504a', 0, 0, 0, 16), sph(.19, '#e8504a', 0, .31, 0, 1, .6, 1), cyl(.06, .06, .14, '#4a4048', 0, .45, 0), box(.26, .05, .08, '#4a4048', .06, .53, 0, .01), rot(tor(.17, .025, '#4a4048', .2, .33, 0), 0), box(.24, .2, .03, '#fffdf4', 0, .02, .19, .01)),
  boards: () => group(at(rot(box(.56, .74, .07, '#ff7b6e', 0, 0, 0, .05), 0, 0, .15), -.34, 0, 0), at(rot(box(.56, .74, .07, '#7cc26a', 0, 0, 0, .05), 0, 0, -.15), .34, 0, .02)),
  board: () => { const g = group(box(.95, .08, .6, '#d9a468', 0, 0, 0, .04), sph(.2, '#e8736a', -.18, .12, 0, 1.4, .55, 1), sph(.08, '#fff3ea', -.12, .19, .1, 1.3, .5, 1)), c = P.cabbage(); c.scale.setScalar(.6); g.add(at(c, .26, .16, 0)); return g; },
  paper: () => group(box(.56, .74, .03, '#fffdf4', 0, 0, 0, .02), ...[0, 1, 2, 3].map(i => box(i === 3 ? .22 : .38, .035, .02, '#b9a894', i === 3 ? -.08 : 0, .2 - i * .12, .02, .005)), rot(tor(.07, .02, '#e8504a', .16, -.24, .02), 0)),
  flyers: () => group(...[0, 1, 2, 3, 4].map(i => rot(box(.44, .56, .02, ['#ffcf5e', '#ff9fb5', '#8fd3f0', '#fffdf4', '#b6e08f'][i], (i - 2) * .09, i * .03, i * .03, .01), 0, 0, (2 - i) * .16))),
  ramen: () => group(lathe([[.2, -.16], [.36, .02], [.42, .16], [.36, .16]], '#e8504a', 0, 0, 0, 20), cyl(.37, .37, .03, '#ffcf6e', 0, .12, 0, 20), ...[0, 1, 2].map(i => rot(tor(.12 + i * .06, .025, '#fff0b8', 0, .15, 0), 1.57)), ...[-1, 1].map(s => rot(cyl(.018, .018, .75, '#a8693f', .12 + s * .04, .32, 0, 6), 0, 0, -.6))),
  meat: () => group(sph(.34, '#e2705c', 0, 0, 0, 1.35, .8, .55), sph(.22, '#ff9c86', .02, .02, .12, 1.35, .7, .5), rot(cyl(.05, .05, .4, '#fffaf0', -.5, -.1, 0), 0, 0, 1.2)),
  piggy: () => group(sph(.36, '#ffb3c4', 0, 0, 0, 1.2, 1, 1), cyl(.13, .13, .1, '#ff93ad', 0, 0, .38), ...[-1, 1].flatMap(s => [cone(.1, .16, '#ff93ad', s * .2, .33, .1, 4), sph(.035, INK, s * .14, .1, .33), cyl(.07, .07, .16, '#ff93ad', s * .2, -.34, .12)]), box(.2, .03, .06, INK, 0, .36, 0, .01)),
  wrench: () => group(cyl(.06, .06, .7, '#a9b4c6', 0, 0, 0, 8), rot(tor(.15, .06, '#a9b4c6', 0, .46, 0, 4.4), 0, 0, 2.5)),
  receipt: () => group(...[0, 1, 2, 3].map(i => rot(box(.4, .34, .02, '#fffdf4', 0, .4 - i * .32, Math.sin(i * 1.6) * .06, .01), i % 2 ? .2 : -.2)), ...[0, 1, 2, 3, 4, 5].map(i => box(.26, .03, .02, '#b9a894', 0, .48 - i * .2, .1, .005))),
  suds: () => group(...Array.from({ length: 13 }, (_, i) => sph(.07 + i % 4 * .04, i % 3 ? '#ffffff' : '#d6f1ff', Math.cos(i * 2.4) * .06 * Math.sqrt(i) * 2, Math.sin(i * 2.4) * .05 * Math.sqrt(i) * 2, i % 2 * .08))),
  chair: () => group(box(.7, .1, .66, '#d9a468', 0, 0, 0, .04), box(.7, .8, .1, '#c98d56', 0, .42, -.3, .08), ...[-1, 1].flatMap(a => [-1, 1].map(b => cyl(.05, .04, .55, '#a8693f', a * .27, -.3, b * .24)))),
  dough: () => group(sph(.34, '#fff0cf', 0, 0, 0, 1.3, .8, 1), ...[-1, 1].map(s => sph(.035, INK, s * .13, .06, .32)), rot(tor(.09, .018, INK, 0, -.04, .34, 3.14), 0, 0, 3.14)),
  loan: () => group(...[0, 1, 2].map(i => box(.62, .1, .34, i % 2 ? '#8fcf8a' : '#79bd78', (i - 1) * .02, i * .11, 0, .02)), box(.14, .34, .36, '#fff3c4', 0, .11, 0, .02))
};
const make = n => { const g = (EX[n] || P[n])(); return bake(g); };

/* ── 코드로 지은 배경 세트 ── */
const SET = {
  bank: () => { const g = group(box(16, .2, 8, '#efe0c4', 0, -.1, 0, .02), box(16, 7, .2, '#fbf1da', 0, 3.4, -3, .02), box(16, .9, .3, '#7fbf96', 0, .45, -2.85, .02), rot(cyl(1.5, 1.5, .4, '#c9ced8', -3.2, 2.1, -2.7, 36), 1.57), rot(cyl(1.15, 1.15, .5, '#e4e8ef', -3.2, 2.1, -2.6, 36), 1.57), rot(tor(.55, .08, '#ffcf45', -3.2, 2.1, -2.3), 0), box(5.2, 1.5, .9, '#5fa37c', 3, .75, -2.2, .1), box(5.5, .16, 1.15, '#d9a468', 3, 1.55, -2.2, .05), box(4.9, 1.7, .08, '#dff2ea', 3, 2.55, -2.2, .05)); for (let i = 0; i < 6; i++) g.add(rot(tor(1.32, .07, '#aab1bf', -3.2, 2.1, -2.48, .5), 0, 0, i * 1.05)); for (const x of [-6.2, -.6, 6.6]) { g.add(cyl(.4, .32, .7, '#e59a70', x, .35, -2)); for (let i = 0; i < 4; i++) g.add(cyl(.08, .09, 3.2 + i * .3, '#8cc46a', x + (i - 1.5) * .16, 2.1, -2.1 + i % 2 * .2), sph(.3, '#6fb25d', x + (i - 1.5) * .4, 3 + i * .3, -2, 1.4, .3, .7)); } return g; },
  storage: () => { const g = group(box(16, .2, 8, '#b8906a', 0, -.1, 0, .02), box(16, 7, .2, '#d8c2a4', 0, 3.4, -3, .02), box(1.9, 3.3, .2, '#7a9a86', 5.6, 1.6, -2.85, .08), sph(.08, '#ffcf45', 5, 1.6, -2.65), box(1.6, .5, .1, '#6fc39a', 5.6, 3.7, -2.85, .06), cyl(.03, .03, 1, INK, 1, 6.2, -1), cone(.5, .4, '#ffcf5e', 1, 5.6, -1, 14)), r = G.rng(12); for (const [x, n, w] of [[-6.4, 4, 1.7], [-4.8, 3, 1.5], [-3.3, 4, 1.4], [-1.9, 2, 1.5], [-.3, 3, 1.4], [1.3, 1, 1.5], [2.9, 2, 1.5], [7.4, 4, 1.5]]) { let y = 0; for (let i = 0; i < n; i++) { const h = .9 + r() * .4, q = w * (.85 + r() * .2); g.add(rot(group(box(q, h, 1.3, ['#d6a56e', '#c99559', '#e0b47f'][i % 3], 0, 0, 0, .04), box(.2, h + .01, 1.32, '#f2dcb0', 0, 0, 0, .02)), 0, (r() - .5) * .35)); at(g.children.at(-1), x + (r() - .5) * .2, y + h / 2, -2 + r() * .3); y += h; } } return g; },
  workshop: () => { const g = group(box(16, .2, 8, '#caa071', 0, -.1, 0, .02), box(16, 7, .2, '#f0d3a2', 0, 3.4, -3, .02), box(5.4, .24, 1.4, '#c98d56', -3.4, 1.45, -2.1, .05), ...[-5.7, -1.1].map(x => box(.3, 1.4, 1.2, '#a8693f', x, .7, -2.1, .04)), box(4.6, 2, .1, '#b57b4a', -3.4, 3.6, -2.85, .05), rot(box(2.6, 2.2, .1, '#fff3c9', 5.4, 3.4, -2.86, .08), 0), box(.1, 2.2, .14, '#a8693f', 5.4, 3.4, -2.8, .01), box(2.6, .1, .14, '#a8693f', 5.4, 3.4, -2.8, .01)); [-5, -4.1, -3.2, -2.2].forEach((x, i) => { const p = P[i % 2 ? 'nail' : 'hammer'](); p.scale.setScalar(1.1); g.add(at(rot(p, 0, 0, i * .3 - .4), x, 3.6, -2.6)); }); for (let i = 0; i < 6; i++) g.add(rot(box(.34, 4.2, .16, i % 2 ? '#dcae74' : '#c8935a', 1.2 + i * .4, 2, -2.5 + i * .03, .03), .08, 0, .06 * (i - 3))); const c = EX.chair(); c.scale.setScalar(1.7); g.add(at(rot(c, 0, -.6), 6, .95, -1.4)); return g; }
};
const bgCache = new Map(), IMG = { office: 1, bakery: 1, street: 1, rain: 1, kitchen: 1 };
function backdrop(n) {
  if (IMG[n]) return `assets/comic/${n}.webp`; if (bgCache.has(n)) return bgCache.get(n);
  const { r, s, c } = G.booth(), o = bake(SET[n]()); s.add(o); r.setSize(1000, 571, false); r.setClearColor('#ffe9c8', 1); c.fov = 34; c.aspect = 1000 / 571; c.near = .1; c.far = 60; c.position.set(0, 2.5, 9.2); c.lookAt(0, 2.35, 0); c.updateProjectionMatrix(); r.render(s, c);
  const u = r.domElement.toDataURL('image/webp', .86); s.remove(o); G.dispose(o); reset(c); bgCache.set(n, u); return u;
}
const reset = c => { c.fov = 30; c.aspect = 1; c.up.set(0, 1, 0); c.updateProjectionMatrix(); };

/* ── 연출표 ── 호마다 칸 배치(l)와 네 칸.
   b 배경 · s 구도(wide two mid close over low high, 뒤에 /를 붙이면 기울임) · p 자세 · m 표정(말하는 이부터가 아니라 나온 순서대로)
   q 말풍선(shout think soft robot sing) · f 효과(focus flash gloom warm speed) · x 효과 글자 [글, 가로%, 세로%, 기울기, 색] · e 감정 표시 · o 소품 [이름, 크기, 들고 있는 이(-1은 사이 바닥)] */
const L = { A: ['w', 'l', 'r', 'w'], B: ['l', 'r', 'w', 'w'], C: ['w', 'w', 'l', 'r'], D: ['L', 's', 'S', 'R'] };
const SHOW = [
  { l: 'A', c: [
    { b: 'rain', s: 'wide', p: ['think', 'idle'], m: ['open', 'open'], q: 'think', x: [$t('주룩주룩'), 80, 40, 8, '#5f86b8'] },
    { b: 'rain', s: 'high', p: ['slump', 'idle'], m: ['sad', 'sad'], q: 'soft', f: 'gloom' },
    { b: 'bakery', s: 'over', p: ['point', 'idle'], m: ['talk', 'open'], o: ['clock', .8, 0], x: [$t('째깍'), 14, 66, -8, '#e2704f'] },
    { b: 'street', s: 'low', p: ['cheer', 'cheer'], m: ['happy', 'happy'], q: 'shout', f: 'flash' }] },
  { l: 'B', c: [
    { b: 'bakery', s: 'mid', p: ['carry', 'idle'], m: ['happy', 'open'], o: ['bread', .7, 0], f: 'warm' },
    { b: 'bakery', s: 'close', p: ['think', 'idle'], m: ['talk', 'open'], o: ['receipt', .7, 0], e: '?' },
    { b: 'office', s: 'two', p: ['carry', 'shock'], m: ['talk', 'shock'], o: ['receipt', 1, 0], x: [$t('촤르륵'), 50, 62, -6, '#e2704f'] },
    { b: 'bakery', s: 'wide', p: ['carry', 'idle'], m: ['sad', 'happy'], q: 'soft', f: 'gloom', o: ['bread', .75, 0], e: 'sweat' }] },
  { l: 'A', c: [
    { b: 'bakery', s: 'low/', p: ['cheer', 'idle'], m: ['happy', 'open'], q: 'shout', f: 'focus' },
    { b: 'bakery', s: 'mid', p: ['slump', 'idle'], m: ['sad', 'sad'], q: 'soft', e: 'sweat', o: ['crate', .9, -1] },
    { b: 'office', s: 'close', p: ['point', 'idle'], m: ['open', 'open'], q: 'robot', x: [$t('삐빅!'), 20, 70, 10, '#4f86c6'] },
    { b: 'office', s: 'two', p: ['carry', 'cheer'], m: ['happy', 'open'], o: ['book', 1, 0], f: 'warm', e: 'heart' }] },
  { l: 'C', c: [
    { b: 'bakery', s: 'low', p: ['cheer', 'cheer'], m: ['happy', 'happy'], q: 'shout', f: 'flash', o: ['meat', 1, 0] },
    { b: 'office', s: 'two', p: ['carry', 'think'], m: ['talk', 'open'], o: ['receipt', 1, 0], x: [$t('톡톡톡'), 50, 60, -6, '#8d6cab'] },
    { b: 'office', s: 'close/', p: ['point', 'idle'], m: ['open', 'shock'], f: 'focus' },
    { b: 'bakery', s: 'mid', p: ['carry', 'idle'], m: ['happy', 'happy'], o: ['ramen', 1, 0], e: 'sweat' }] },
  { l: 'A', c: [
    { b: 'bank', s: 'wide', p: ['cheer', 'idle'], m: ['happy', 'open'], q: 'shout', o: ['oven', 1, -1], f: 'warm' },
    { b: 'kitchen', s: 'over', p: ['idle', 'shock'], m: ['shock', 'shock'], q: 'shout', f: 'speed', o: ['wrench', .9, 1], x: [$t('콸콸콸!'), 24, 72, -10, '#3f8fc4'] },
    { b: 'bank', s: 'close', p: ['shock', 'idle'], m: ['shock', 'open'], q: 'soft', f: 'gloom', e: 'sweat' },
    { b: 'bank', s: 'two', p: ['carry', 'think'], m: ['happy', 'open'], o: ['piggy', 1, 0], f: 'warm' }] },
  { l: 'D', c: [
    { b: 'bank', s: 'low', p: ['cheer', 'idle'], m: ['happy', 'open'], q: 'shout', f: 'flash', o: ['loan', .9, 0] },
    { b: 'bank', s: 'close', p: ['idle', 'idle'], m: ['open', 'open'] },
    { b: 'bank', s: 'mid', p: ['point', 'idle'], m: ['talk', 'open'], e: '!' },
    { b: 'bank', s: 'two', p: ['carry', 'cheer'], m: ['happy', 'happy'], o: ['book', 1, 0], f: 'warm' }] },
  { l: 'B', c: [
    { b: 'bakery', s: 'mid', p: ['carry', 'idle'], m: ['sad', 'open'], q: 'soft', o: ['cake', 1, 0], f: 'gloom' },
    { b: 'bakery', s: 'over/', p: ['think', 'hips'], m: ['open', 'angry'], q: 'soft', e: 'sweat' },
    { b: 'bakery', s: 'two', p: ['bow', 'idle'], m: ['sad', 'open'], q: 'shout', f: 'focus', x: [$t('꾸벅'), 14, 62, -8, '#e2704f'] },
    { b: 'street', s: 'wide', p: ['carry', 'cheer'], m: ['happy', 'happy'], o: ['cake', 1.1, 0], f: 'warm', e: 'heart' }] },
  { l: 'D', c: [
    { b: 'bakery', s: 'close/', p: ['hips', 'idle'], m: ['angry', 'sad'], q: 'shout', f: 'focus', e: 'anger' },
    { b: 'bakery', s: 'high', p: ['slump', 'slump'], m: ['sad', 'sad'], q: 'soft', f: 'gloom', e: 'sweat' },
    { b: 'bakery', s: 'over', p: ['stop', 'hips'], m: ['open', 'angry'], x: [$t('척!'), 88, 84, 8, '#e2704f'] },
    { b: 'bakery', s: 'two', p: ['wave', 'idle'], m: ['happy', 'happy'], f: 'warm', e: 'heart' }] },
  { l: 'A', c: [
    { b: 'street', s: 'low', p: ['carry', 'idle'], m: ['happy', 'open'], q: 'shout', o: ['flyers', 1, 0], f: 'speed', x: [$t('헉헉'), 88, 44, 8, '#5f86b8'] },
    { b: 'bakery', s: 'mid', p: ['carry', 'idle'], m: ['happy', 'open'], o: ['loaf', 1.2, 0] },
    { b: 'bakery', s: 'close', p: ['wave', 'idle'], m: ['happy', 'happy'], f: 'flash', e: 'heart' },
    { b: 'street', s: 'wide', p: ['slump', 'wave'], m: ['shock', 'happy'], q: 'soft', o: ['flyers', .9, 0], e: 'sweat' }] },
  { l: 'A', c: [
    { b: 'kitchen', s: 'wide', p: ['cheer', 'idle'], m: ['happy', 'open'], q: 'shout', f: 'speed', x: [$t('휙!'), 50, 70, -10, '#3f8fc4'] },
    { b: 'kitchen', s: 'close/', p: ['point', 'idle'], m: ['talk', 'shock'], f: 'gloom', e: '!' },
    { b: 'kitchen', s: 'mid', p: ['carry', 'idle'], m: ['open', 'open'], o: ['suds', .9, 0], x: [$t('보글보글'), 70, 88, -6, '#5fb0c9'] },
    { b: 'kitchen', s: 'two', p: ['carry', 'cheer'], m: ['happy', 'happy'], q: 'sing', o: ['suds', .9, 0], f: 'warm', e: 'note' }] },
  { l: 'D', c: [
    { b: 'kitchen', s: 'mid', p: ['carry', 'idle'], m: ['happy', 'shock'], o: ['board', .9, 0], e: 'note' },
    { b: 'kitchen', s: 'close/', p: ['stop', 'idle'], m: ['shock', 'open'], q: 'shout', f: 'focus' },
    { b: 'kitchen', s: 'mid', p: ['carry', 'idle'], m: ['open', 'open'], o: ['boards', .85, 0] },
    { b: 'kitchen', s: 'two', p: ['point', 'cheer'], m: ['happy', 'happy'], f: 'warm', x: [$t('척척'), 50, 56, -6, '#4f9c7c'] }] },
  { l: 'C', c: [
    { b: 'storage', s: 'wide', p: ['think', 'idle'], m: ['open', 'open'], e: '?' },
    { b: 'storage', s: 'high', p: ['think', 'hips'], m: ['sleepy', 'sad'], q: 'soft', e: 'sweat', o: ['crate', 1.2, -1] },
    { b: 'storage', s: 'close/', p: ['point', 'idle'], m: ['angry', 'open'], f: 'focus' },
    { b: 'storage', s: 'low', p: ['carry', 'cheer'], m: ['happy', 'happy'], q: 'shout', f: 'flash', o: ['extinguisher', 1, 0] }] },
  { l: 'B', c: [
    { b: 'office', s: 'mid', p: ['wave', 'idle'], m: ['happy', 'sad'], e: 'note' },
    { b: 'office', s: 'close', p: ['stop', 'idle'], m: ['angry', 'open'], f: 'focus' },
    { b: 'office', s: 'two', p: ['carry', 'idle'], m: ['talk', 'open'], o: ['paper', 1, 0], x: [$t('쓱쓱'), 50, 58, -6, '#8d6cab'] },
    { b: 'office', s: 'wide', p: ['carry', 'cheer'], m: ['happy', 'happy'], o: ['paper', 1, 0], f: 'warm', e: 'heart' }] },
  { l: 'A', c: [
    { b: 'bakery', s: 'high/', p: ['carry', 'idle'], m: ['sleepy', 'open'], q: 'soft', o: ['dough', 1, 0], f: 'gloom', x: [$t('비틀비틀'), 82, 58, 8, '#8d6cab'] },
    { b: 'bakery', s: 'close', p: ['shock', 'slump'], m: ['shock', 'sad'], q: 'shout', f: 'focus' },
    { b: 'office', s: 'mid', p: ['point', 'idle'], m: ['open', 'open'], o: ['clock', .8, 0] },
    { b: 'bakery', s: 'two', p: ['carry', 'cheer'], m: ['happy', 'happy'], o: ['bread', .75, 0], f: 'warm', e: 'heart' }] },
  { l: 'A', c: [
    { b: 'workshop', s: 'high', p: ['slump', 'idle'], m: ['sad', 'open'], q: 'soft', f: 'gloom' },
    { b: 'workshop', s: 'mid', p: ['carry', 'idle'], m: ['happy', 'open'], o: ['hammer', 1.1, 0], x: [$t('뚝딱'), 50, 86, -8, '#c98d56'] },
    { b: 'workshop', s: 'close/', p: ['cheer', 'idle'], m: ['happy', 'happy'], q: 'shout', f: 'flash' },
    { b: 'workshop', s: 'two', p: ['wave', 'cheer'], m: ['happy', 'happy'], o: ['chair', 1, -1], f: 'warm', e: 'heart' }] }
];
G.COMIC = SHOW;

/* ── 자세 ── 팔: [왼팔 앞뒤, 왼팔 벌림, 오른팔 앞뒤, 오른팔 벌림] */
const POSE = { idle: [0, -.42, 0, .42], cheer: [0, -2.5, 0, 2.5], wave: [0, -.42, -.2, 2.5], think: [0, -.5, -2, -.35], point: [0, -.5, -1.65, .25], stop: [0, -.5, -1.5, .1], carry: [-1.25, .14, -1.25, -.14], hips: [.25, -1.05, .25, 1.05], slump: [.15, -.18, .15, .18], shock: [-.5, -2, -.5, 2], bow: [.1, -.2, .1, .2] };
const actor = (who, a) => { const c = who === 'me' ? G.boss(a) : typeof who === 'number' ? G.staff(who) : G.animal(who, { shirt: { fox: '#7a5fa0', pig: '#8fbf6f', sheep: '#e39ab0', rabbit: '#6fb6d9', panda: '#6fae8a', dog: '#e8b45a' }[who] || '#6fb6d9' }); return c; };
function pose(c, p, m) {
  c.mood?.(m === 'sleepy' ? 'blink' : m, 99); if (m === 'open') c.mood?.('open', 99); for (let i = 0; i < 3; i++) c.update(.016, 0);
  const q = c.parts, v = POSE[p] || POSE.idle; if (!q?.armL) return;
  q.armL.rotation.set(v[0], 0, v[1]); q.armR.rotation.set(v[2], 0, v[3]); if (p === 'cheer') q.all.position.y = .12; if (p === 'bow') { q.body.rotation.x = .75; q.head.rotation.x = .2; } if (p === 'slump') { q.head.rotation.x = .28; q.body.rotation.x = .08; } if (p === 'shock') q.body.rotation.x = -.1; if (p === 'think') q.head.rotation.z = .12;
}

/* 한 칸을 찍는다. 말하는 이의 머리 자리(칸의 %)를 함께 돌려준다. */
const FOV = 24, K = 1 / (2 * Math.tan(FOV * Math.PI / 360));
function shoot(cut, dir, side, avatar, w, h) {
  const [who, sp] = cut, [shot, tilt] = [dir.s.replace('/', ''), dir.s.includes('/')], { r, s, c } = G.booth(), asp = w / h, root = new THREE.Group(), list = who.map((x, i) => { const a = actor(x, avatar); pose(a, dir.p[i], dir.m[i]); return a; });
  const S = side[sp], wide = asp > 1.9, only = shot === 'close', d = { wide: wide ? 1.35 : .95, two: wide ? 1.2 : .85, mid: wide ? 1.05 : .72, low: wide ? 1.15 : .78, high: wide ? 1.05 : .74 }[shot] || .8;
  const spot = who.map((_, i) => { const k = side[i]; if (shot === 'over') return i === sp ? [k * (wide ? .9 : .5), 0, -k * .35] : [k * (wide ? 1.5 : .95), 1.9, -k * .85 + Math.PI]; if (only) return i === sp ? [k * (wide ? .95 : .36), 0, -k * .32] : [k * 9, 0, 0]; return [k * d, i === sp ? .1 : -.1, -k * .72]; });
  list.forEach((a, i) => { const [x, z, y] = spot[i], g = a.root; g.position.set(x, 0, z); g.rotation.y = y; g.visible = !(only && i !== sp); const sh = new THREE.Mesh(new THREE.CircleGeometry(.62, 28), new THREE.MeshBasicMaterial({ color: '#3a2418', transparent: true, opacity: .22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, .01, z); sh.scale.y = .62; sh.visible = g.visible; root.add(g, sh); });
  if (dir.o) { const [n, k, on] = dir.o, o = make(n); o.scale.setScalar(k); if (on < 0) { const bb = new THREE.Box3().setFromObject(o); at(o, 0, -bb.min.y, -.5); root.add(o); } else { const [x, z, y] = spot[on], q = n === 'wrench' ? .5 : .56, bb = new THREE.Box3().setFromObject(o); at(o, x + Math.sin(y) * q, Math.min(.78, .98 - bb.max.y), z + Math.cos(y) * q); o.rotation.y = y * .6; root.add(o); } }
  s.add(root); const px = Math.min(2, 1500 / w); r.setSize(Math.round(w * px), Math.round(h * px), false); r.setClearColor('#000000', 0);
  /* 화면에 담는 높이 V와 화면 아래 끝의 높이 b. 말풍선 자리는 늘 위에 남긴다. */
  const [V0, b, up] = { wide: [3.7, -.3, .15], two: [2.95, .08, .1], mid: [2.55, .42, .05], close: [1.9, .72, 0], over: [2.7, .3, .28], low: [3.3, -.1, -.62], high: [3.1, -.1, 1.5] }[shot], V = Math.max(V0, ({ close: 1.5, over: 2, wide: 2.9 }[shot] || 2.65) / asp), ty = b + V / 2, dist = V * K, cx = 0;
  c.fov = FOV; c.aspect = asp; c.up.set(tilt ? S * .13 : 0, 1, 0).normalize(); const e = up; c.position.set(cx, ty + e * 1.7, Math.sqrt(Math.max(4, dist * dist - (e * 1.7) ** 2))); c.lookAt(cx, ty, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); r.render(s, c);
  const url = r.domElement.toDataURL('image/webp', .92), hd = new THREE.Vector3(), rr = new THREE.Vector3(), head = list[sp].parts?.head || list[sp].root; head.updateWorldMatrix(true, false); hd.set(0, .38, 0).applyMatrix4(head.matrixWorld); rr.copy(hd).add(new THREE.Vector3(0, .56, 0)); hd.project(c); rr.project(c);
  s.remove(root); list.forEach(a => G.dispose(a.root)); G.dispose(root); reset(c); const X = (hd.x + 1) * w / 2, Y = (1 - hd.y) * h / 2; return { url, x: X, y: Y, r: Math.hypot((rr.x - hd.x) * w / 2, (rr.y - hd.y) * h / 2) };
}

/* ── 말풍선과 효과(SVG) ── */
const f1 = n => n.toFixed(1);
function bubble(q, x, y, w, h, tx, ty) {
  const cx = x + w / 2, cy = y + h / 2, a = w / 2, b = h / 2, ang = Math.atan2(ty - cy, tx - cx), pts = []; let body, tail = '';
  if (q === 'shout') { const n = Math.max(18, Math.round((w + h) / 17)), rd = G.rng(Math.round(w * 7 + h)); for (let i = 0; i < n * 2; i++) { const t = i / (n * 2) * 6.283, k = i % 2 ? 1.02 : 1.17 + rd() * .1, e = 3.2, ct = Math.cos(t), st = Math.sin(t), R = 1 / Math.pow(Math.pow(Math.abs(ct), e) + Math.pow(Math.abs(st), e), 1 / e); pts.push([cx + ct * R * (a + 4 + (k - 1) * 46), cy + st * R * (b + 3 + (k - 1) * 46)]); } body = 'M' + pts.map(p => p.map(f1).join(' ')).join('L') + 'Z'; }
  else if (q === 'think') { const n = Math.max(9, Math.round((w + h) / 32)); for (let i = 0; i < n; i++) { const t = i / n * 6.283, ct = Math.cos(t), st = Math.sin(t), e = 3, R = 1 / Math.pow(Math.pow(Math.abs(ct), e) + Math.pow(Math.abs(st), e), 1 / e); pts.push([cx + ct * R * a, cy + st * R * b]); } body = 'M' + pts[0].map(f1).join(' '); for (let i = 1; i <= n; i++) { const p = pts[i % n], o = pts[i - 1], R = Math.hypot(p[0] - o[0], p[1] - o[1]) * .54; body += `A${f1(R)} ${f1(R)} 0 0 1 ${p.map(f1).join(' ')}`; } body += 'Z'; }
  else { const e = q === 'robot' ? 12 : 3.6; for (let i = 0; i < 72; i++) { const t = i / 72 * 6.283, ct = Math.cos(t), st = Math.sin(t), R = 1 / Math.pow(Math.pow(Math.abs(ct), e) + Math.pow(Math.abs(st), e), 1 / e), k = q === 'soft' ? Math.sin(t * 16) * 1.6 : q === 'sing' ? Math.sin(t * 9) * 3.2 : 0; pts.push([cx + ct * R * (a + k), cy + st * R * (b + k)]); } body = 'M' + pts.map(p => p.map(f1).join(' ')).join('L') + 'Z'; }
  /* 꼬리: 풍선 안쪽에서 시작해 입 쪽으로 휘며 가늘어진다 */
  const sx = G.clamp(cx + Math.cos(ang) * a * .62, x + 22, x + w - 22), sy = cy + Math.sin(ang) * b * .55, L = Math.hypot(tx - sx, ty - sy) || 1, nx = -(ty - sy) / L, ny = (tx - sx) / L, W = Math.min(11, w * .09);
  if (q === 'think') tail = [[.55, 6.5], [.78, 4.4], [.96, 2.8]].map(([k, R]) => { const X = sx + (tx - sx) * k, Y = Math.max(y + h + 4, sy + (ty - sy) * k); return `M${f1(X - R)} ${f1(Y)}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0Z`; }).join('');
  else { const mx = (sx + tx) / 2 + nx * 7, my = (sy + ty) / 2 + ny * 7; tail = `M${f1(sx + nx * W)} ${f1(sy + ny * W)}Q${f1(mx + nx * W * .5)} ${f1(my + ny * W * .5)} ${f1(tx)} ${f1(ty)}Q${f1(mx - nx * W * .5)} ${f1(my - ny * W * .5)} ${f1(sx - nx * W)} ${f1(sy - ny * W)}Z`; }
  const sw = q === 'shout' ? 7 : q === 'soft' ? 4 : 5.5; return `<g stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" fill="${INK}"><path d="${tail}"/><path d="${body}"/></g><path d="${tail}" fill="#fff"/><path d="${body}" fill="#fff"/>`;
}
function rays(w, h, x, y, n, col, inner, op, seed) { const rd = G.rng(seed), R = Math.hypot(w, h); let d = ''; for (let i = 0; i < n; i++) { const t = (i + rd() * .7) / n * 6.283, k = .006 + rd() * .022, r0 = inner * (1 + rd() * .45); d += `M${f1(x + Math.cos(t) * r0)} ${f1(y + Math.sin(t) * r0 * .82)}L${f1(x + Math.cos(t - k) * R)} ${f1(y + Math.sin(t - k) * R)}L${f1(x + Math.cos(t + k) * R)} ${f1(y + Math.sin(t + k) * R)}Z`; } return `<path d="${d}" fill="${col}" opacity="${op}"/>`; }
const star = (x, y, r) => `<path d="M${f1(x)} ${f1(y - r)}Q${f1(x)} ${f1(y)} ${f1(x + r)} ${f1(y)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y + r)}Q${f1(x)} ${f1(y)} ${f1(x - r)} ${f1(y)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y - r)}Z" fill="#fffbe0"/>`;
const FX = {
  focus: (w, h, p, z) => rays(w, h, p.x, p.y, 74, INK, p.r * 2.1, .72, z), speed: (w, h, p, z) => { const rd = G.rng(z); let o = ''; for (let i = 0; i < 26; i++) { const y = rd() * h, l = w * (.2 + rd() * .5), x = rd() * w - l * .3; o += `<path d="M${f1(x)} ${f1(y)}l${f1(l)} ${f1(1 + rd() * 2.4)}l${f1(-l)} ${f1(1 + rd())}Z" fill="#fff" opacity="${f1(.45 + rd() * .4)}"/>`; } return o; },
  flash: (w, h, p, z) => `<rect width="${w}" height="${h}" fill="#ffd45e" opacity=".5"/>` + rays(w, h, p.x, p.y, 30, '#fffdf0', p.r * .8, .95, z) + rays(w, h, p.x, p.y, 40, '#ff9a4d', p.r * 2.4, .5, z + 5),
  gloom: (w, h, p, z) => { const rd = G.rng(z); let d = ''; for (let i = 0; i < w / 7; i++) { const x = i * 7 + rd() * 4, l = h * (.24 + rd() * .34); d += `M${f1(x)} 0l1.6 0l-.8 ${f1(l)}Z`; } return `<rect width="${w}" height="${h}" fill="#4b568c" opacity=".42"/><path d="${d}" fill="#2c3358" opacity=".55"/>`; },
  warm: (w, h, p, z) => { const rd = G.rng(z); let o = `<rect width="${w}" height="${h}" fill="url(#cw)"/>`; for (let i = 0; i < 13; i++) { const x = rd() * w, y = rd() * h * .95; o += i % 3 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4 + rd() * 12)}" fill="#fff" opacity=".28"/>` : star(x, y, 7 + rd() * 7); } return o; }
};
const EMO = {
  sweat: (x, y, r, k) => `<path transform="translate(${f1(x + k * r * 1.02)} ${f1(y - r * .55)}) scale(${f1(r / 34 + .35)})" d="M0 -11C6 -2 8 2 8 6A8 8 0 0 1 -8 6C-8 2 -6 -2 0 -11Z" fill="#9adcf7" stroke="${INK}" stroke-width="2.6"/>`,
  anger: (x, y, r, k) => `<g transform="translate(${f1(x + k * r * .86)} ${f1(y - r * .8)}) scale(${f1(r / 34 + .3)})" fill="none" stroke="#e23b3b" stroke-width="5" stroke-linecap="round"><path d="M-4 -13Q-4 -4 -13 -4M4 -13Q4 -4 13 -4M-4 13Q-4 4 -13 4M4 13Q4 4 13 4"/></g>`,
  heart: (x, y, r, k) => [[1.1, -.5, 1], [1.5, -.95, .65]].map(([a, b, s]) => `<path transform="translate(${f1(x + k * r * a)} ${f1(y + r * b)}) rotate(${k * 14}) scale(${f1(s * (r / 40 + .4))})" d="M0 10C-14 0 -11 -11 -5 -11C-2 -11 0 -9 0 -6C0 -9 2 -11 5 -11C11 -11 14 0 0 10Z" fill="#ff7f98" stroke="${INK}" stroke-width="2.6"/>`).join(''),
  note: (x, y, r, k) => [[1.15, -.45, 1], [1.6, -.95, .8]].map(([a, b, s]) => `<g transform="translate(${f1(x + k * r * a)} ${f1(y + r * b)}) rotate(${k * 10}) scale(${f1(s * (r / 40 + .5))})"><path d="M4 -12v18M4 -12q9 2 8 10" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><ellipse cy="7" rx="6" ry="4.6" fill="${INK}"/></g>`).join('')
};
for (const m of ['?', '!']) EMO[m] = (x, y, r, k) => `<text x="${f1(x + k * r * 1.15)}" y="${f1(y - r * .42)}" class="fxt" style="font-size:${f1(r * .95)}px" transform="rotate(${k * 12} ${f1(x + k * r)} ${f1(y - r * .4)})" fill="#ff6f52">${m}</text>`;

/* 칸 모양: 나란한 두 칸은 사이를 비스듬히 자른다 */
const poly = (t, w, h) => { const s = 9; return /[lLS]/.test(t) ? [[0, 0], [w, 0], [w - s * 2, h], [0, h]] : /[rRs]/.test(t) ? [[s * 2, 0], [w, 0], [w, h], [0, h]] : [[0, 0], [w, 0], [w, h], [0, h]]; };

G.comicHtml = (i, m) => { const lay = L[SHOW[i].l]; return `<div class="cuts lay${SHOW[i].l}">${m.cuts.map(([, , text], k) => { const d = SHOW[i].c[k]; return `<figure class="cut ${lay[k]}" style="animation-delay:${k * .12}s"><img class="bg" src="${backdrop(d.b)}" alt=""><svg class="fx" aria-hidden="true"></svg><img class="act" alt=""><svg class="top" aria-hidden="true"></svg><p class="say q-${d.q || 'say'}">${text}</p></figure>`; }).join('')}</div>`; };
/* 칸이 화면에 놓인 뒤 크기를 재서 인물을 찍고 말풍선을 그린다. 창 크기가 바뀌면 다시 한다. */
G.comicMount = (el, i, m, avatar) => {
  const lay = L[SHOW[i].l], seat = new Map(), sides = m.cuts.map(([who]) => { let a = seat.get(who[0]), b = who[1] !== undefined ? seat.get(who[1]) : undefined; if (a === undefined && b === undefined) a = -1; if (a === undefined) a = -b; if (b === undefined || b === a) b = -a; who.forEach((x, j) => seat.has(x) || seat.set(x, j ? b : a)); return [a, b]; });
  let last = '';
  const draw = () => { if (!el.isConnected) return; const key = el.clientWidth + 'x' + el.clientHeight; if (key === last || !el.clientWidth) return; last = key;
    el.querySelectorAll('figure').forEach((f, k) => {
      const cut = m.cuts[k], d = SHOW[i].c[k], w = f.clientWidth, h = f.clientHeight, half = lay[k] !== 'w' && w < 420, p = shoot(cut, d, sides[k], avatar, w, h), S = sides[k][cut[1]], shot = d.s.replace('/', ''), z = i * 10 + k + 1;
      f.querySelector('.act').src = p.url; const bg = f.querySelector('.bg'), zoom = { wide: 1.02, two: 1.18, mid: 1.35, close: 1.9, over: 1.45, low: 1.25, high: 1.3 }[shot]; bg.style.transform = `scale(${zoom + (d.s.includes('/') ? .3 : 0)}) rotate(${d.s.includes('/') ? S * 7 : 0}deg)`; bg.style.transformOrigin = `${50 + S * -12}% ${{ low: 78, high: 100, wide: 100 }[shot] || 70}%`; bg.style.filter = { close: 'blur(3px)', mid: 'blur(1.4px)', over: 'blur(1.8px)' }[shot] || 'none';
      const v = `0 0 ${w} ${h}`, fx = f.querySelector('.fx'), top = f.querySelector('.top'), say = f.querySelector('.say'), pt = poly(lay[k], w, h); for (const q of [fx, top]) q.setAttribute('viewBox', v); f.style.clipPath = `polygon(${pt.map(q => `${f1(q[0])}px ${f1(q[1])}px`).join(',')})`;
      fx.innerHTML = `<defs><radialGradient id="cw" cx="50%" cy="60%"><stop offset="0" stop-color="#fff3c0" stop-opacity=".75"/><stop offset="1" stop-color="#ffb37a" stop-opacity=".25"/></radialGradient></defs>` + (d.f ? FX[d.f](w, h, p, z) : '');
      /* 말풍선 자리: 넓은 칸과 클로즈업은 말하는 이의 옆 위, 좁은 칸은 위쪽 가운데 */
      say.style.maxWidth = half ? w - 44 + 'px' : Math.min(330, w * .5) + 'px'; const bw = say.offsetWidth, bh = say.offsetHeight, pad = { shout: 17, think: 22 }[d.q] || 12; let x = half ? (w - bw) / 2 : p.x - S * (shot === 'close' || p.y - p.r < bh + 26 ? p.r * 1.35 + bw / 2 : bw * .28) - bw / 2; x = G.clamp(x, pad + 8, w - bw - pad - 8); const y = pad; say.style.left = x + 'px'; say.style.top = y + 'px';
      const bx = x + bw / 2, by = y + bh / 2, L2 = Math.hypot(p.x - bx, p.y - by) || 1, gap = p.r * 1.02, tx = p.x - (p.x - bx) / L2 * gap, ty = Math.max(p.y - (p.y - by) / L2 * gap, y + bh + 8);
      let o = ''; if (d.e) o += (EMO[d.e])(p.x, Math.max(p.y, y + bh + p.r * .75), p.r, S); if (d.x) { const [t, X, Y, a, c] = d.x, tight = w < 420, F = tight ? 21 : half ? 25 : 34, X1 = G.clamp(w * X / 100, t.length * F * .55 + 12, w - t.length * F * .55 - 12), Y1 = tight ? h * .92 : h * Y / 100; o += `<text x="${f1(X1)}" y="${f1(Y1)}" class="fxt" style="font-size:${F}px" fill="${c}" transform="rotate(${a} ${f1(X1)} ${f1(Y1)})">${t}</text>`; }
      top.innerHTML = o + bubble(d.q, x, y, bw, bh, tx, ty) + `<polygon points="${pt.map(q => q.map(f1).join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`; f.classList.add('on');
    }); };
  draw(); let t = 0; const ro = new ResizeObserver(() => { if (!el.isConnected) return ro.disconnect(); clearTimeout(t); t = setTimeout(draw, 120); }); ro.observe(el); document.fonts?.ready.then(() => { last = ''; draw(); });
};
})();
