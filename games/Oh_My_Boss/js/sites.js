/* 가게 자리: 마을마다 12곳의 위치와 모양(건물, 2층, 시장 좌판, 푸드트럭, 물가 매점), 네 동네의 풍경과 버스 정류장 */
'use strict';
(() => {
const { rot, group, at, bake, sign, P } = G, { box, sph, cyl, cone, tor, lathe, extrude } = G.lp;
const both = fn => { fn(-1); fn(1); };
/* 앞의 다섯은 광장을 감싼 중심가, 그다음은 서쪽 주택가 셋, 동쪽 학교 앞 둘, 남쪽 물가 둘. 순서는 engine.js의 SITES와 같다. */
const SPOTS = [[-20, 8.5, .14], [-8.2, 8, .06], [3.4, 11.2, -.04], [13.8, 7.2, -.14], [24, 10.8, -.26], [-39.4, -13, .16], [-39.4, 3.2, .1], [-38.8, 13.2, .14], [39.2, 5.2, -.12], [38.6, -5.6, -.1], [13, 38.8, -.08], [-13, 38.8, .08]];
/* box: 부딪히는 크기, door: 사장님이 서는 곳, h: 높이 */
const SHAPE = { building: { box: [6.4, 5.6], door: [-1.6, 3.85], h: 6 }, upper: { box: [6.8, 6.2], door: [-1.2, 4.2], h: 9 }, stall: { box: [5, 2.6], door: [0, 2.6], h: 3.2 }, truck: { box: [5.6, 2.8], door: [-.5, 2.7], h: 3.4 }, kiosk: { box: [4.2, 3.8], door: [0, 3.1], h: 4.4 } };
const BUS = [[-6.3, 16.8, 0], [-28.4, -1.2, .1], [28.6, -1.4, -.1], [5.4, 30, 0]];

const legs = (w, d, h, c, y = 0) => { const g = group(); both(a => both(b => g.add(cyl(.08, .1, h, c, a * w / 2, y + h / 2, b * d / 2, 8)))); return g; };
const goods = (g, props, w, y, z, s = .45) => (props || []).forEach((n, i, l) => { const p = P[n](); p.scale.setScalar(s); g.add(at(p, (i - (l.length - 1) / 2) * w / l.length, y, z)); });
const bulbs = (g, w, y, z, sag = .35) => { for (let i = 0; i <= 10; i++) { const t = i / 10 - .5; g.add(sph(.1, i % 2 ? G.windowMat : '#ff8fae', t * w, y - Math.cos(t * 3.14) * sag, z)); } };
const flag = (x, y, z, c) => group(cyl(.04, .05, 1.5, '#a8693f', x, y + .75, z, 6), extrude([[0, 0], [.85, .22], [0, .5]], .05, c, x + .04, y + .92, z, .01));
const table = (x, z, c) => group(cyl(.05, .05, 1.9, '#a8693f', x, .95, z, 8), cone(1, .5, c, x, 1.95, z, 8), cyl(.5, .5, .07, '#fffaf0', x, .72, z, 18), cyl(.24, .24, .42, c, x - .75, .21, z + .15, 12), cyl(.24, .24, .42, c, x + .75, .21, z + .15, 12));

const FORM = {
  /* 바퀴 달린 가게. 2단계에 파라솔 자리, 3단계에 뒷수레와 전구 */
  truck(o, stage, g) {
    const w = o.wall, r = o.roof; g.add(box(3.9, 1.9, 2.1, w, -.55, 1.55, 0, .22), box(3.95, .5, 2.14, r, -.55, .72, 0, .1), box(1.35, 1.25, 2, r, 2, 1.1, 0, .25), box(1.1, .75, 1.8, G.windowMat, 2.02, 1.95, 0, .18), box(1.25, .14, 2, r, 1.95, 2.38, 0, .06), box(4.1, .16, 2.3, '#fffaf0', -.55, 2.56, 0, .06));
    for (const x of [-1.7, 1.75]) both(z => g.add(rot(cyl(.42, .42, .26, '#4a4552', x, .42, z * .98, 16), 1.57), rot(cyl(.2, .2, .3, '#fffaf0', x, .42, z * .98, 12), 1.57)));
    both(z => g.add(sph(.13, '#fff0b8', 2.68, .95, z * .65)));
    g.add(box(2.5, 1, .08, G.windowMat, -.6, 1.75, 1.06, .04), box(2.75, .12, .55, '#b9834f', -.6, 1.2, 1.28, .04), G.awning(-.6, 2.5, 1.02, 2.9, o.aw)); goods(g, o.props, 2.4, 1.42, 1.3);
    g.add(group(box(.75, 1.05, .08, '#5a4238', -3, .6, 1.5, .03), box(.6, .85, .06, '#3f5a4a', -3, .62, 1.55, .02), box(.4, .05, .03, '#fffaf0', -3, .82, 1.59, .01), box(.3, .05, .03, '#ffcf5e', -3, .64, 1.59, .01)));
    if (stage > 1) { g.add(table(2.6, 2.1, o.aw), box(3.2, .5, .1, r, -.55, 2.85, -.9, .05), cyl(.22, .28, .6, '#c7ccd6', -1.9, 2.9, -.4, 12), cyl(.34, .34, .1, '#8f97a8', -1.9, 3.25, -.4, 12)); }
    if (stage > 2) { bulbs(g, 3.6, 2.95, 1.1, .2); g.add(table(-2.9, 2.6, '#ffcf5e'), flag(1.4, 2.6, -.6, '#ff8f6b'), flag(-2.3, 2.6, -.8, '#6fc3a5')); }
    return { y: 3.05, z: .9, w: 3.3 };
  },
  /* 나무 탁자와 줄무늬 천막. 단계마다 진열대와 천막이 늘어난다. */
  stall(o, stage, g) {
    g.add(legs(4.2, 1.9, 2.4, '#a8693f'), box(4.1, .16, 1.5, '#c98d56', 0, .95, .15, .04), box(4, .8, .1, o.wall, 0, .5, .86, .04), box(4.5, .1, .1, '#a8693f', 0, 2.42, .95, .02), box(4.5, .1, .1, '#a8693f', 0, 2.42, -.95, .02));
    g.add(G.awning(0, 2.78, -.15, 4.7, o.aw, '#fff9ee', 1.45)); { const b = G.awning(0, 2.78, 0, 4.7, o.aw, '#fff9ee', 1.45); b.rotation.y = Math.PI; b.position.z = .05; g.add(b); }
    for (let i = 0; i < 3; i++) g.add(rot(box(1.1, .28, .85, '#e2b27a', (i - 1) * 1.3, 1.15, .3, .04), .22)); goods(g, o.props, 3.9, 1.5, .32, .55); goods(g, o.props, 3.6, 1.42, -.2, .42);
    if (stage > 1) { both(s => { const c = P.crate(); c.scale.setScalar(.95); g.add(at(rot(c, 0, s * .3), s * 2.75, .4, .6)); goods2(g, o, s * 2.75, 1, .6); }); g.add(sph(.24, G.windowMat, -1.9, 2.1, 1), sph(.24, G.windowMat, 1.9, 2.1, 1)); }
    if (stage > 2) { g.add(legs(2.6, 1.1, .9, '#a8693f', 2.75)); const t = G.awning(0, 3.95, -.1, 3.1, o.roof, '#fff9ee', .95), u = G.awning(0, 3.95, 0, 3.1, o.roof, '#fff9ee', .95); u.rotation.y = Math.PI; g.add(t, u, flag(-1.5, 3.9, 0, '#ffcf45'), flag(1.35, 3.9, 0, '#ff8f6b')); }
    return { y: stage > 2 ? 3.15 : 3.05, z: 1.15, w: 3.4 };
  },
  /* 물가의 나무 바닥 위 둥근 오두막 */
  kiosk(o, stage, g) {
    const R = 1.45; for (let i = 0; i < 6; i++) g.add(box(4.3, .14, .62, i % 2 ? '#d9a468' : '#c98d56', 0, .22, (i - 2.5) * .64, .03)); g.add(cyl(R, R * 1.05, 2.3, o.wall, 0, 1.4, -.35, 24), cyl(R * 1.03, R * 1.03, .2, o.roof, 0, .4, -.35, 24));
    for (const [r, y, c] of [[2.15, 2.75, '#e6c98a'], [1.6, 3.3, '#d9b872'], [1, 3.85, '#e6c98a']]) g.add(cone(r, .85, c, 0, y, -.35, 16)); g.add(sph(.18, o.roof, 0, 4.35, -.35));
    g.add(box(2, 1, .3, G.windowMat, 0, 1.75, .92, .06), box(2.4, .14, .6, '#b9834f', 0, 1.18, 1.2, .04)); goods(g, o.props, 2.1, 1.42, 1.22, .42); both(s => g.add(G.lp.sph(.3, '#7cc067', s * 1.85, .55, 1.4), cyl(.24, .2, .35, '#d5835a', s * 1.85, .38, 1.4, 12)));
    if (stage > 1) { g.add(rot(tor(.5, .16, '#ff8f7a', -1.75, 1.5, .3), 0, -.7), table(2.6, 1.9, '#7fd1e0')); [['#ffcf5e', 0], ['#ff8fae', .5]].forEach(([c, x]) => g.add(rot(sph(.5, c, -2.3 - x, 1.05, -.5, .45, 2, .16), 0, 0, .12))); }
    if (stage > 2) { g.add(table(-2.8, 2.2, '#ffcf5e'), flag(0, 4.3, -.35, '#ff8f6b')); }
    return { y: 2.75, z: 1.35, w: 2.9 };
  }
};
const goods2 = (g, o, x, y, z) => { const p = P[o.props[0]](); p.scale.setScalar(.6); g.add(at(p, x, y, z)); };
/* 1층은 이웃집, 2층이 우리 가게. 바깥 계단으로 오른다. */
const ground = () => { const g = group(box(7, .3, 6.2, '#cfc3b2', 0, .1, .2, .08), box(6.6, 3, 5.6, '#efe2cc', 0, 1.6, .1, .12), box(7, .22, 6.6, '#b9834f', 0, 3.15, .4, .05)); g.add(box(1.7, 1.5, .1, '#8a6f5e', -.4, 1.35, 2.93, .05)); for (let i = 0; i < 5; i++) g.add(box(1.6, .06, .05, '#a58a76', -.4, .8 + i * .27, 2.99, .01)); g.add(box(1, 1.9, .1, '#7f9a8a', -2.3, 1.15, 2.93, .05), sph(.06, '#ffd66b', -2, 1.15, 3.01));
  for (let i = 0; i < 9; i++) g.add(box(1.15, .14, .5, i % 2 ? '#c98d56' : '#d9a468', 2.45, .3 + i * .34, 5.2 - i * .29, .03)); both(s => g.add(rot(box(.09, .09, 4, '#a8693f', 2.45 + s * .55, 2.35, 4.05, .02), .86))); both(s => g.add(box(.1, .1, 3.2, '#a8693f', s * 3.4, 3.85, 2, .02))); g.add(box(5.1, .1, .1, '#a8693f', -.85, 3.85, 3.6, .02)); for (let i = 0; i < 7; i++) g.add(box(.08, .65, .08, '#a8693f', -3.35 + i * .83, 3.55, 3.6, .02)); return g; };

/* 가게 모형: 자리 모양에 맞춰 만든다. 아이콘과 간판은 따로 움직이거나 바뀌므로 굽지 않는다. */
const shop = (o, form = 'building', stage = 1) => {
  if (form === 'building') return G.building(o, stage);
  if (form === 'upper') { const top = G.building({ ...o, extra: null }, stage), g = group(); top.scale.setScalar(.78); top.position.set(0, 3.22, -.1); g.add(bake(ground()), top); const u = top.userData; g.userData = { icon: u.icon, iy: u.iy }; return g; }
  const g = new THREE.Group(), q = FORM[form](o, stage, g); bake(g); const own = G.shopSigns[o.shop], s = own ? G.signBoard(o.sign, o.kindNo, own, { w: q.w }) : sign(o.sign, { w: q.w, h: q.w * .245, bg: o.sbg || '#fff4d8', fg: o.sfg || '#5b4030', frame: o.sframe || '#9a6a43' });
  s.position.set(0, q.y, q.z); s.rotation.x = -.1; g.add(s); const ic = G.prop(o.icon), iy = q.y + q.w * .1225 + (form === 'building' ? .75 : .7); ic.scale.setScalar(1.2); ic.userData.live = true; ic.position.set(0, iy, q.z - .1); g.add(ic); g.userData = { icon: ic, iy }; return g;
};
/* 빈자리: 모양을 짐작할 수 있는 터와 팻말 */
const lot = (form, area) => {
  const g = group(), F = Boss.FORMS[form]; let y = 1.7, z = 1.5;
  if (form === 'building') { g.add(box(5.8, .12, 4.8, '#d9bd88', 0, .05, 0, .05)); for (const [x, q, r] of [[-2.9, 0, 1], [2.9, 0, 1], [0, -2.4, 0]]) { const L = r ? 4.6 : 5.6, f = group(); for (let k = 0; k <= 7; k++) f.add(box(.18, .75, .08, '#fffaf0', (k / 7 - .5) * L, .42, 0, .04)); f.add(box(L, .1, .05, '#fffaf0', 0, .5, 0, .01), box(L, .1, .05, '#fffaf0', 0, .26, 0, .01)); f.rotation.y = r * 1.57; f.position.set(x, 0, q); g.add(f); } g.add(at(rot(P.crate(), 0, .4), -1.9, .5, -1), at(P.cone(), 1.9, .1, -1)); }
  if (form === 'upper') { g.add(ground(), box(4.4, .08, 3, '#fffaf0', 0, 3.3, -.6, .02), at(P.crate(), -1.8, 3.7, -1)); y = 4.6; z = 3.2; }
  if (form === 'stall') { g.add(legs(4.2, 1.9, 2.4, '#a8693f'), box(4.1, .16, 1.5, '#c98d56', 0, .95, .15, .04), box(4.5, .1, .1, '#a8693f', 0, 2.42, .95, .02), box(4.5, .1, .1, '#a8693f', 0, 2.42, -.95, .02)); y = 2.75; z = 1.1; }
  if (form === 'truck') { g.add(box(5.8, .07, 3, '#c9c3b8', 0, .03, 0, .02)); both(s => g.add(box(.14, .09, 2.8, '#fffaf0', s * 2.75, .05, 0, .01))); g.add(box(5.6, .09, .14, '#fffaf0', 0, .05, -1.35, .01), at(P.cone(), -2.2, .1, -.8), at(P.cone(), 2.2, .1, -.8)); z = 0; }
  if (form === 'kiosk') { for (let i = 0; i < 6; i++) g.add(box(4.3, .14, .62, i % 2 ? '#d9a468' : '#c98d56', 0, .22, (i - 2.5) * .64, .03)); g.add(legs(3.8, 3.2, 1, '#a8693f')); z = .6; }
  if (form !== 'upper' && form !== 'stall') both(s => g.add(box(.14, y, .14, '#a8693f', s * 1.3, y / 2, z - .08, .03)));
  bake(g); g.add(at(sign($t('빈자리'), { w: 3.2, h: 1.05, sub: `${area} · ${F.name}`, bg: '#fffaf0', frame: '#6fae7a' }), 0, y + .2, z)); g.userData = { iy: y + .3 }; return g;
};

/* 네 동네의 풍경. add(모형, x, z, 크기)로 부딪히는 자리까지 함께 놓는다. */
const house = (w, r, dc = '#a9693c') => { const g = group(box(4.3, .24, 3.7, '#cfc3b2', 0, .08, 0, .06), box(4, 2.4, 3.4, w, 0, 1.3, 0, .1), extrude([[-2, 0], [2, 0], [0, 1.4]], 3.3, w, 0, 2.48, 0, .02)); both(s => { g.add(at(rot(box(2.75, .18, 4.1, r, 0, 0, 0, .06), 0, 0, -s * .61), s * 1.12, 3.2, 0)); }); g.add(box(.5, 1.2, .5, '#f0e2cf', 1.1, 3.7, -.7, .05), box(1.05, 1.75, .1, '#fff6e6', -.9, .98, 1.72, .05), box(.85, 1.6, .1, dc, -.9, .92, 1.77, .05), sph(.05, '#ffd66b', -.62, .92, 1.85), box(1.2, 1, .1, '#fff6e6', .95, 1.5, 1.72, .05), box(1, .8, .1, G.windowMat, .95, 1.5, 1.77, .03), box(1.3, .22, .3, '#b87a4b', .95, .88, 1.85, .05)); for (let i = 0; i < 4; i++) g.add(sph(.13, ['#ff8fae', '#ffd34d', '#ffffff', '#ff9fb5'][i], .5 + i * .3, 1.06, 1.88)); return g; };
const school = () => { const g = group(box(8.8, .3, 4.6, '#cfc3b2', 0, .1, 0, .08), box(8.4, 4.6, 4, '#fbe3c0', 0, 2.4, 0, .12), box(8.9, .4, 4.5, '#d9785f', 0, 4.8, 0, .1), box(2.6, 6, 2.2, '#fff3da', 0, 3, 1.1, .1), rot(cone(2.05, 1.5, '#d9785f', 0, 6.75, 1.1, 4), 0, 0), rot(cyl(.68, .68, .12, '#fffdf4', 0, 5, 2.22, 24), 1.57), rot(tor(.68, .07, '#ffcf45', 0, 5, 2.26), 0), box(.07, .45, .05, '#4a4048', 0, 5.18, 2.32, .01), box(.34, .07, .05, '#4a4048', .14, 5, 2.32, .01), box(1.7, 2, .1, '#6fa08a', 0, 1.15, 2.24, .05), box(.06, 1.9, .05, '#fff3da', 0, 1.1, 2.3, .01)); for (const y of [1.6, 3.5]) both(s => [2.1, 3.4].forEach(x => g.add(box(1, 1.05, .1, '#fffaf0', s * x, y, 2.02, .04), box(.84, .9, .1, G.windowMat, s * x, y, 2.05, .03)))); g.children[4].rotation.y = .785; return g; };
const goal = () => { const g = group(); both(s => g.add(cyl(.07, .07, 1.5, '#ffffff', s * 1.2, .75, 0, 8))); g.add(rot(cyl(.07, .07, 2.4, '#ffffff', 0, 1.5, 0, 8), 0, 0, 1.57)); for (let i = 0; i < 6; i++) g.add(rot(cyl(.02, .02, 1.65, '#eef4f8', (i - 2.5) * .44, .72, -.35, 4), .48)); return g; };
const swing = () => { const g = group(); both(s => both(q => g.add(rot(cyl(.07, .07, 2.5, '#ff8f6b', s * 1.4, 1.2, q * .45, 8), -q * .36)))); g.add(rot(cyl(.07, .07, 2.8, '#ff8f6b', 0, 2.35, 0, 8), 0, 0, 1.57)); both(s => { g.add(box(.6, .08, .3, '#ffcf45', s * .6, .6, 0, .03)); both(q => g.add(cyl(.02, .02, 1.75, '#8f97a8', s * .6 + q * .25, 1.47, 0, 4))); }); return g; };
const slide = () => { const g = group(legs(1, 1, 1.6, '#6fb7ee'), box(1.1, .12, 1.1, '#ffcf45', 0, 1.6, 0, .03), rot(box(.85, .1, 2.5, '#ff8fae', 0, .85, 1.55, .04), .72)); both(s => g.add(rot(box(.1, .25, 2.5, '#ffb9c9', s * .45, .95, 1.55, .03), .72))); for (let i = 0; i < 4; i++) g.add(box(.8, .07, .07, '#6fb7ee', 0, .35 + i * .35, -.55, .02)); return g; };
const parasol = (c, t) => group(cyl(.05, .05, 2.2, '#fffaf0', 0, 1.1, 0, 8), cone(1.35, .6, c, 0, 2.3, 0, 10), box(.8, .1, 1.9, t, 1, .3, .2, .05), rot(box(.8, .1, .8, t, 1, .55, -.95, .05), -.7), rot(box(.8, .1, 1.9, '#fffaf0', -1, .06, .3, .05), 0, .1));
const rowboat = c => { const g = group(sph(1, c, 0, .42, 0, 1.55, .5, .72), sph(1, '#8a5a38', 0, .56, 0, 1.38, .3, .58), tor(1, .07, '#fffaf0', 0, 0, 0), box(.28, .1, 1.1, '#d9a468', -.45, .82, 0, .03), box(.28, .1, 1.1, '#d9a468', .5, .82, 0, .03), rot(cyl(.04, .04, 2.4, '#d9a468', .1, .95, .3, 6), 0, .5, 1.5)), r = g.children[2]; r.rotation.x = 1.5708; r.scale.set(1.5, .7, 1); r.position.y = .72; return g; };
const barrow = c => { const g = group(box(1.7, .5, 1, '#c08f5e', 0, .75, 0, .05), rot(cyl(.32, .32, .1, '#7a5238', -.5, .34, .55, 14), 1.57), rot(cyl(.32, .32, .1, '#7a5238', .5, .34, .55, 14), 1.57), legs(1.5, .8, 1.3, '#a8693f', .9), G.awning(0, 2.35, -.35, 1.9, c, '#fff9ee', .95)); for (let i = 0; i < 8; i++) g.add(sph(.2, ['#ff6257', '#ff9440', '#a9d873', '#ffd34d'][i % 4], (i % 4 - 1.5) * .38, 1.08, i < 4 ? -.2 : .2)); return g; };
const fence = (n, c = '#fffaf0') => { const g = group(); for (let i = 0; i < n; i++) g.add(box(.17, .7, .08, c, (i - (n - 1) / 2) * .42, .35, 0, .04)); g.add(box(n * .42, .09, .05, c, 0, .48, 0, .01), box(n * .42, .09, .05, c, 0, .22, 0, .01)); return g; };
function scenery(town, fx, put) {
  const C = [['#ffe0c2', '#e2704f'], ['#dcefdc', '#5aa587'], ['#ffd9e2', '#c96a86'], ['#dfe9fb', '#5f86c4'], ['#fff0c9', '#d99a45'], ['#ece0fb', '#8a75c0']], roof = [null, ['#3f8fc4', '#e2705c'], ['#a8553a', '#c0783c'], ['#6a5fb0', '#4f6fb5']][town];
  [[37, -26.6, -.16], [-37, -26.4, .16], [-26.4, -31.6, .1], [-17, -32.4, .05], [17.4, -32.4, -.05], [26.6, -31.6, -.1]].forEach(([x, z, a], i) => put(house(C[i][0], roof ? roof[i % 2] : C[i][1]), x, z, a, [4.4, 4, 5]));
  [[-40.4, -25, 1.7], [40.4, -25.2, -1.7]].forEach(([x, z, a]) => put(fence(6), x, z, a, [.4, .4, 1]));
  put(barrow('#ff8f6b'), -34.8, 17, .2, [2, 1.3, 2]); put(barrow('#6fb7ee'), -42.2, 15.6, .5, [2, 1.3, 2]);
  put(school(), 39.6, -15.6, -.14, [8.8, 4.8, 7]); put(goal(), 41.6, 13.6, -.3, [2.6, .7, 1]); put(swing(), 37.4, 19.4, -.4, [3, 1.2, 2]); put(slide(), 35.6, 23.6, -.5, [1.3, 3, 2]); put(group(box(2.6, .2, 2, '#c98d56', 0, .08, 0, .05), box(2.3, .22, 1.7, '#f3dfae', 0, .1, 0, .03), cone(.4, .5, '#e6cc94', .5, .4, 0, 10)), 40.4, 17.4, .3, [2.6, 2, .4]);
  put(group(cyl(.06, .08, 5, '#d8cdbd', 0, 2.5, 0, 8), box(1.3, .8, .05, '#6fc3a5', .7, 4.5, 0, .02), sph(.14, '#ffcf45', 0, 5.05, 0)), 34.9, -13.4, 0, [.4, .4, 2]);
  [[-22, 36.8, '#ff8f7a', '#ffcf5e'], [22.4, 36.6, '#7fd1e0', '#ff9fb5'], [-28.4, 33.4, '#ffcf5e', '#7fd6b4']].forEach(([x, z, c, t], i) => put(parasol(c, t), x, z, i * .4 - .3, [2.6, 2, 2])); put(rowboat('#e2704f'), 3.6, 45.6, .5, [2.7, 1.3, 1]); put(rowboat('#5f9fd8'), -3.4, 46.4, -.4, [2.7, 1.3, 1]); put(rowboat('#6fc3a5'), 6.4, 40.2, .5, [2.7, 1.3, 1]);
}
const busStop = () => { const g = bake(group(box(3, .12, 1.7, '#d8cdbd', 0, .05, 0, .04), box(2.8, .14, 1.7, '#5fb0c9', 0, 2.5, 0, .06), box(2.6, 1.6, .08, G.mat('#dff4ff', { transparent: true, opacity: .5 }), 0, 1.45, -.7, .03), legs(2.5, 1.3, 2.4, '#8f97a8'), box(1.8, .12, .5, '#e2ae74', 0, .55, -.3, .05), box(.14, .5, .4, '#8a6f5e', -.7, .28, -.3, .03), box(.14, .5, .4, '#8a6f5e', .7, .28, -.3, .03), cyl(.06, .07, 2.7, '#8f97a8', 1.8, 1.35, .5, 8), rot(cyl(.48, .48, .1, '#ffcf45', 1.8, 2.75, .5, 24), 1.57), box(.5, .32, .06, '#3f6fae', 1.8, 2.78, .57, .06), box(.4, .12, .04, '#dff4ff', 1.8, 2.84, .61, .02), sph(.055, '#3a3340', 1.68, 2.62, .6), sph(.055, '#3a3340', 1.92, 2.62, .6))); g.userData = { iy: 2.4 }; return g; };
/* 마을 축제: 투표함이 있는 무대와 광장을 두르는 깃발 줄 */
const FC = ['#ff8f6b', '#ffcf45', '#6fc3a5', '#7db4e6', '#ff9fb5'];
const festStage = () => {
  const g = group(); for (let i = 0; i < 6; i++) g.add(box(5.4, .3, .56, i % 2 ? '#d9a468' : '#c98d56', 0, .15, (i - 2.5) * .57, .04)); g.add(box(5, 2.6, .16, '#6a8fc9', 0, 1.7, -1.5, .08), box(1.9, .16, .5, '#c98d56', 0, .08, 1.95, .04));
  for (let i = 0; i < 9; i++) g.add(sph(.11, G.windowMat, (i - 4) * .56, 2.72 - Math.cos((i - 4) * .36) * .2, -1.32)); for (let i = 0; i < 3; i++) g.add(rot(G.lp.starry(.34, '#ffe27a', (i - 1) * 1.35, 1.75 + (i === 1 ? .2 : 0), -1.36), 0));
  both(s => { g.add(cyl(.09, .1, 3.5, '#fffaf0', s * 2.6, 1.9, -1.4, 10), cyl(.09, .1, 3.1, '#fffaf0', s * 2.6, 1.7, 1.2, 10), box(.7, .8, .6, '#4a4552', s * 1.95, .7, -.9, .08), rot(cyl(.22, .22, .08, '#8f97a8', s * 1.95, .72, -.58, 16), 1.57)); [['#ff8fae', 0, 2.75], ['#ffcf45', .34, 2.4], ['#7fd1e0', -.3, 2.3]].forEach(([c, x, y]) => g.add(sph(.32, c, s * 3.1 + x, y, .9, 1, 1.15, 1), cyl(.012, .012, y - .6, '#fffaf0', s * 3.1 + x * .5, y / 2 + .1, .9, 4))); g.add(box(.3, .3, .3, '#ff8f6b', s * 3.1, .15, .9, .04)); });
  g.add(G.awning(0, 3.5, -.2, 5.6, '#ff8f6b', '#fff9ee', 1.6));
  g.add(box(.95, .85, .75, '#ff8f6b', 0, .72, .5, .1), box(1.05, .14, .85, '#fffaf0', 0, 1.2, .5, .05), box(.5, .04, .1, '#5b4030', 0, 1.28, .5, .01), rot(box(.34, .42, .03, '#ffffff', .06, 1.42, .5, .01), 0, 0, .15), box(.5, .34, .04, '#fffaf0', 0, .72, .89, .03), rot(G.lp.starry(.13, '#ffcf45', 0, .72, .93), 0));
  bake(g); g.add(at(sign($t('마을 축제'), { w: 4, h: 1.1, bg: '#fff4d8', frame: '#e2704f' }), 0, 4.15, 1.05)); g.userData = { iy: 5 }; return g;
};
const festRing = () => {
  const g = group(), R = 6.9, N = 8, pt = i => { const a = (i + .5) / N * Math.PI * 2; return [Math.cos(a) * R, Math.sin(a) * R]; };
  for (let i = 0; i < N; i++) { const [x, z] = pt(i), [u, w] = pt(i + 1), turn = -Math.atan2(w - z, u - x); g.add(cyl(.07, .09, 3.7, '#fffaf0', x, 1.85, z, 8), sph(.17, '#ffcf45', x, 3.78, z));
    for (let k = 0; k < 9; k++) { const q = (k + .5) / 9, y = 3.6 - Math.sin(q * Math.PI) * .6, X = x + (u - x) * q, Z = z + (w - z) * q; g.add(rot(box(.6, .03, .03, '#fffaf0', X, y, Z, .01), 0, turn)); if (k === 4) g.add(sph(.24, G.windowMat, X, y - .28, Z, 1, 1.1, 1)); else { const f = extrude([[-.2, 0], [.2, 0], [0, -.42]], .03, FC[(k + i) % 5], 0, 0, 0, .005); f.position.set(X, y, Z); f.rotation.y = turn; g.add(f); } } }
  return bake(g);
};
G.SITE = { festStage, festRing, SPOTS, SHAPE, BUS, shop, lot, scenery, busStop };
})();
