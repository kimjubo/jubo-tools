/* 전단 나눠 주기: 사장님이 광장을 뛰어다니며 우리 가게가 필요한 사람에게만 전단을 건넨다.
   누가 필요한지는 글로 알려 주지 않는다. 손에 든 물건과 머리 위 생각 그림을 보고 알아낸다.
   파도 빵집: 생각이 늘 보인다 · 단풍 마켓: 바쁜 사람, 이미 받은 사람, 함께 온 두 사람 · 별빛 공방: 겉모습이 비슷하고 가까이 가야 생각이 보인다 */
'use strict';
(() => {
const { box, sph, cyl, cone, caps, tor, lathe, extrude, puffy } = G.lp, { rot, group, at, prop, rand, pick, lerp, clamp } = G;
const both = f => [-1, 1].map(f), scaled = (o, s, x = 0, y = 0, z = 0) => { o.scale.multiplyScalar(s); return at(o, x, y, z); };
const HEART = [[0, -.3], [-.3, 0], [-.33, .16], [-.22, .28], [-.08, .26], [0, .15], [.08, .26], [.22, .28], [.33, .16], [.3, 0]].reverse();
/* 전단 한 장: 가게 색 띠, 대표 물건 자리, 글줄 */
const sheet = (c = '#ff8f7a') => group(box(.62, .82, .03, '#fffdf4', 0, 0, 0, .01), box(.52, .15, .035, c, 0, .29, .004, .01), box(.4, .05, .035, '#d9c6a4', 0, -.22, .004, .01), box(.28, .05, .035, '#d9c6a4', 0, -.32, .004, .01));

/* 일 아이콘: 부채처럼 편 전단 석 장. 맨 앞 장에 대표 물건이 튀어나와 있다. */
G.P.job_flyer = arg => { const it = G.P[arg || 'bread'](); it.scale.multiplyScalar(.42); it.position.set(0, .03, .16); return group(rot(at(sheet('#6fc3b5'), -.25, -.03, -.12), 0, 0, .3), rot(at(sheet('#ffcf5e'), .25, -.03, -.06), 0, 0, -.3), rot(group(sheet('#ff8f7a'), it), 0, 0, .03), rot(puffy(HEART.map(p => p.map(v => v * .5)), .07, '#ff6f82', .3, -.34, .12, .05, .1), 0, 0, -.2)); };

/* ── 생각 그림 ── 한 변이 1쯤 되는 작은 모형 */
const ICON = {
  plate: () => group(rot(lathe([[0, -.03], [.3, -.03], [.42, .05], [.4, .07], [.28, .01], [0, .01]], '#9fd6ea', 0, 0, 0), 1.35), box(.05, .62, .04, '#8f98aa', -.55, 0, 0, .02), ...[-.06, 0, .06].map(x => box(.03, .2, .04, '#8f98aa', -.55 + x, .36, 0, .01)), box(.07, .8, .04, '#8f98aa', .55, .02, 0, .03)),
  fish: () => group(sph(.34, '#6fb6e0', -.06, 0, 0, 1.25, .8, .45), puffy([[.3, 0], [.58, .26], [.52, 0], [.58, -.26]].reverse(), .08, '#4f93c4', 0, 0, 0), sph(.06, '#ffffff', -.3, .07, .14), sph(.035, '#40312c', -.32, .07, .18), rot(tor(.13, .02, '#4f93c4', -.1, 0, .15, 2.6), 0, 0, -1.3)),
  moon: () => group(rot(extrude(Array.from({ length: 13 }, (_, i) => [Math.cos(.9 + i * .3736) * .46 - .08, Math.sin(.9 + i * .3736) * .46]).concat(Array.from({ length: 9 }, (_, i) => [.25 + Math.cos(-1.71 - i * .3578) * .353, Math.sin(-1.71 - i * .3578) * .353])), .1, '#ffd25e', 0, 0, 0, .04), 0, 0, -.35), ...[[.24, 0, .5], [.44, .26, .75]].flatMap(([x, y, s]) => [box(.24 * s, .06 * s, .05, '#7d6bc4', x, y + .12 * s, 0, .01), rot(box(.3 * s, .06 * s, .05, '#7d6bc4', x, y, 0, .01), 0, 0, .8), box(.24 * s, .06 * s, .05, '#7d6bc4', x, y - .12 * s, 0, .01)])),
  clock: () => group(rot(cyl(.44, .44, .12, '#ff7f66', 0, 0, 0, 24), 1.57), rot(cyl(.35, .35, .14, '#fffdf4', 0, 0, 0, 24), 1.57), box(.05, .26, .04, '#40312c', 0, .11, .09, .02), rot(box(.05, .2, .04, '#40312c', .08, -.03, .09, .02), 0, 0, -1.9), ...both(s => sph(.12, '#ffcf45', s * .3, .42, 0))),
  ball: () => group(sph(.42, '#ffffff', 0, 0, 0), ...[0, 2.1, 4.2].map((a, i) => sph(.25, ['#ff7f66', '#ffcf45', '#6fb6e0'][i], Math.cos(a) * .2, Math.sin(a) * .2, .2, 1, 1, .85))),
  balloon: () => group(...[[-.25, .1, '#ff7f66'], [.24, .14, '#6fb6e0'], [0, .32, '#ffcf45']].flatMap(([x, y, c], i) => [sph(.21, c, x, y, i * .04, 1, 1.18, .8), rot(cyl(.012, .012, .5, '#a8693f', x * .5, y - .45, 0, 5), 0, 0, x * -.9)])),
  heart: () => puffy(HEART, .16, '#ff7f8f', 0, 0, 0, .1, .1), flyer: () => scaled(sheet('#8fb8ee'), 1.1), bread: () => G.P.shellbread(), apple: () => scaled(G.P.apple(), 1.4), pie: () => rot(G.P.pie(), .7, 0, 0), hammer: () => G.P.hammer(), robot: () => G.P.robot(), van: () => G.P.scooter(), house: () => scaled(G.P.house(), 1.1),
  broken: () => group(rot(group(box(.6, .1, .5, '#d29a62', 0, -.05, 0, .04), box(.6, .5, .09, '#d29a62', 0, .28, -.22, .04), box(.1, .4, .1, '#b87a4b', -.24, -.28, .18, .02), box(.1, .4, .1, '#b87a4b', -.24, -.28, -.18, .02), box(.1, .14, .1, '#b87a4b', .24, -.16, .18, .02)), 0, -.35, -.24), rot(box(.1, .32, .1, '#b87a4b', .38, -.42, .15, .02), 0, 0, 1.2), ...both(s => rot(box(.3, .07, .06, '#e4574d', .4, .28, .3, .02), 0, 0, s * .78))),
  crib: () => group(box(.95, .14, .5, '#fffdf4', 0, -.12, 0, .04), box(.55, .13, .46, '#8fd3f0', .14, .0, 0, .05), sph(.14, '#ffffff', -.3, .04, 0, 1.1, .6, 1.3), box(.08, .66, .52, '#d29a62', -.48, -.06, 0, .03), box(.08, .46, .52, '#d29a62', .48, -.14, 0, .03), sph(.1, '#ffcf45', -.1, .42, 0), cyl(.012, .012, .2, '#a8693f', -.1, .54, 0, 5)),
  /* 이미 산 사람: 우리 물건 그림에 초록 확인 표시를 겹친다. */
  got: it => group(scaled(G.P[it](), it === 'apple' ? 1.15 : .85, -.12, .06, 0), rot(box(.13, .3, .1, '#3fb573', .16, -.2, .36, .04), 0, 0, .8), rot(box(.13, .58, .1, '#3fb573', .4, -.06, .36, .04), 0, 0, -.6)),
  dots: () => group(...[-.28, 0, .28].map(x => sph(.1, '#b8a894', x, 0, 0)))
};
/* 생각 풍선: 몽글몽글한 구름과 작은 방울 두 개 */
const cloud = name => { const o = G.bake(group(sph(.5, '#ffffff', 0, 0, -.12, 1.15, .95, .3), sph(.3, '#ffffff', -.46, -.12, -.12, 1, 1, .4), sph(.3, '#ffffff', .46, -.1, -.12, 1, 1, .4), sph(.27, '#ffffff', -.3, .3, -.12, 1, 1, .4), sph(.29, '#ffffff', .28, .3, -.12, 1, 1, .4), sph(.12, '#ffffff', -.2, -.62, -.1, 1, .9, .6), sph(.075, '#ffffff', -.1, -.82, -.1), scaled(name.startsWith('got ') ? ICON.got(name.slice(4)) : ICON[name](), .78, 0, 0, .2))); o.children.forEach(m => m.castShadow = false); return o; };

/* ── 손에 드는 물건 ── c.parts.holdR은 손, body는 몸통이다. */
const HOLD = {
  rod: c => c.parts.holdR.add(G.bake(group(rot(cyl(.018, .035, 1.7, '#b87a4b', 0, .62, .25, 7), .32), rot(cyl(.07, .07, .09, '#e4574d', .06, .12, .1, 10), 0, 0, 1.57), cyl(.006, .006, .7, '#ffffff', 0, 1.08, .52, 4), sph(.05, '#ff7f66', 0, .72, .52)))),
  bag: c => c.parts.holdL.add(at(G.bake(group(scaled(G.P.bag(), .62), scaled(G.P.shellbread(), .34, .02, .2, .02))), 0, -.2, .05)),
  case: c => c.parts.holdR.add(G.bake(group(box(.4, .34, .18, '#4fa9c9', 0, -.24, .02, .05), box(.42, .05, .19, '#fff3da', 0, -.24, .02, .02), rot(tor(.08, .02, '#8a5a3c', 0, -.06, .02), 0, 0, 0)))),
  basket: c => c.parts.holdL.add(G.bake(group(lathe([[0, -.3], [.17, -.3], [.22, -.1], [.19, -.1], [.15, -.26], [0, -.26]], '#d9a05c', 0, 0, .04), tor(.18, .022, '#b87a4b', 0, -.1, .04, 3.14)))),
  picnic: c => c.parts.holdR.add(G.bake(group(box(.4, .24, .28, '#e2a86a', 0, -.28, .03, .04), box(.42, .06, .3, '#ff8f7a', 0, -.15, .03, .02), tor(.15, .022, '#b87a4b', 0, -.13, .03, 3.14)))),
  box: c => { c.load = true; c.parts.body.add(at(scaled(G.bake(group(box(.8, .6, .6, '#d9a870', 0, 0, 0, .03), box(.82, .1, .62, '#fff0d0', 0, .06, 0, .01), box(.16, .62, .62, '#c99558', 0, 0, 0, .01))), .62), 0, .22, .5)); },
  apples: c => { c.load = true; c.parts.body.add(at(scaled(prop('applebox'), .58), 0, .2, .5)); }, chair: c => { c.load = true; c.parts.body.add(at(scaled(prop('chair'), .62), 0, .3, .55)); },
  flyer: c => c.parts.holdR.add(rot(at(scaled(G.bake(sheet('#8fb8ee')), .5), 0, -.12, .08), -.3, 0, 0))
};
/* ── 지나가는 사람들 ── 가게 종류마다 [필요한 사람들, 필요 없는 사람들].
   who: 결과에 쓰는 이름, hold: 드는 물건, see: 생각 그림, say: 전단을 받고 하는 말, two: 함께 온 두 사람, fast: 바쁜 사람 */
const CAST = {
  0: [[{ who: '배고픈 어부', hold: 'rod', see: 'plate', say: '배고팠는데 잘됐다!' }, { who: '배고픈 여행객', hold: 'case', see: 'plate', say: '여기서 먹고 갈래요!' }, { who: '빵이 생각난 이웃', see: 'bread', say: '조개빵 좋아해요!' }, { who: '소풍 가는 가족', hold: 'picnic', see: 'bread', say: '소풍 간식으로 딱!', two: true }],
    [{ who: '빵을 이미 산 사람', hold: 'bag', see: 'got shellbread', say: '방금 빵을 샀어요' }, { who: '고기 잡을 생각뿐인 어부', hold: 'rod', see: 'fish', say: '지금은 물고기 생각뿐…' }, { who: '졸린 사람', see: 'moon', say: '졸려서 집에 가요' }, { who: '공놀이하러 가는 아이', see: 'ball', say: '공놀이하러 가요' }]],
  2: [[{ who: '사과가 먹고 싶은 사람', see: 'apple', say: '사과 먹고 싶었어요!' }, { who: '빈 바구니를 든 사람', hold: 'basket', see: 'pie', say: '파이 만들 사과다!' }, { who: '놀 곳을 찾는 두 사람', see: 'balloon', say: '축제에 같이 가자!', two: true }],
    [{ who: '사과를 이미 산 사람', hold: 'apples', see: 'got apple', say: '사과를 벌써 샀어요' }, { who: '바쁜 사람', see: 'clock', say: '바빠서 못 봐요!', fast: true }, { who: '전단을 이미 받은 사람', hold: 'flyer', see: 'flyer', say: '벌써 받았어요' }, { who: '망치를 사러 가는 사람', hold: 'basket', see: 'hammer', say: '망치를 사러 가요' }]],
  3: [[{ who: '이사하는 두 사람', hold: 'box', see: 'house', say: '새집에 놓을 가구다!', two: true }, { who: '의자가 부러진 사람', see: 'broken', say: '새 의자가 필요했어요!' }, { who: '아기 방을 꾸미는 사람', hold: 'basket', see: 'crib', say: '아기 침대를 볼래요!' }, { who: '새집으로 옮기는 사람', hold: 'box', see: 'house', say: '빈방을 채워야 해요!' }],
    [{ who: '상자를 배달하는 사람', hold: 'box', see: 'van', say: '배달하는 중이에요' }, { who: '의자를 이미 산 사람', hold: 'chair', see: 'got chair', say: '의자를 벌써 샀어요' }, { who: '바쁜 사람', hold: 'box', see: 'clock', say: '바빠서 못 봐요!', fast: true }, { who: '전단을 이미 받은 사람', hold: 'flyer', see: 'flyer', say: '벌써 받았어요' }, { who: '로봇을 사러 가는 사람', hold: 'basket', see: 'robot', say: '로봇을 보러 가요' }]]
};
const GOAL = { 0: '생각을 보고 <b>빵이 필요한 사람</b>을 찾아요', 2: '<b>사과 축제에 올 사람</b>을 찾아요', 3: '가까이 가서 <b>가구가 필요한 사람</b>을 찾아요' };

/* ── 광장 ── 가게는 늘 뒤쪽 한가운데 있고, 둘레만 마을마다 다르다. */
const plaza = (g, X, back) => { const T = g.meta.town, S = g.scene, add = (...o) => S.add(...o.map(q => G.bake(group(q)))), [a, b, line] = [['#f0dcb8', '#e8d0a6', '#d9bd8e'], ['#ecdfc6', '#e2d2b4', '#cdb890'], ['#efd9b6', '#e6caa0', '#d3b182'], ['#d6cfe8', '#cbc3e2', '#b1a7d0']][T];
  S.background = new THREE.Color(['#bfeaf8', '#aee3f5', '#ffdfb8', '#c9c2f2'][T]); const tex = G.canvas(512, 512, x => { x.fillStyle = line; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = -1; j < 4; j++) { x.fillStyle = (i * 3 + j) % 2 ? a : b; G.rr(x, j * 128 + (i % 2) * 64 + 3, i * 128 + 3, 122, 122, 16); x.fill(); } }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(12, 8); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), G.texMat(tex)); fl.rotation.x = -1.5708; fl.position.set(0, 0, back - 1.2 + 20); fl.receiveShadow = true; S.add(fl);
  const far = back - 1.2, lamp = x => at(group(cyl(.05, .07, 2.3, '#6b5a8c', 0, 1.15, 0, 8), cyl(.15, .18, .1, '#6b5a8c', 0, .05, 0, 12), sph(.2, G.mat('#fff0b0', { emissive: '#ffd860', emissiveIntensity: .7 }), 0, 2.45, 0), cone(.24, .16, '#6b5a8c', 0, 2.68, 0, 10)), x, 0, back + 1.1);
  if (T === 1 || !T) { const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), G.texMat((t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 5); return t; })(G.canvas(256, 256, x => { x.fillStyle = '#5fc4de'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#a8e6f2'; x.lineWidth = 7; x.lineCap = 'round'; for (const [q, y] of [[20, 50], [140, 110], [50, 180], [170, 225]]) { x.beginPath(); x.arc(q + 20, y, 20, .4, 2.7); x.arc(q + 58, y, 20, .4, 2.7); x.stroke(); } })))); sea.rotation.x = -1.5708; sea.position.set(0, -.35, far - 15); S.add(sea); S.userData.sea = sea;
    add(box(60, .5, .4, '#c9a16a', 0, -.18, far, .05), ...Array.from({ length: 9 }, (_, i) => cyl(.13, .15, .75, '#a8693f', (i - 4) * 2.6, .2, far + .05, 10)));
    const boat = (x, z, c) => at(group(extrude([[-1.3, .5], [1.3, .5], [.9, -.2], [-.9, -.2]], .9, c, 0, 0, 0, .1), cyl(.05, .05, 2.2, '#a8693f', 0, 1.4, 0, 8), extrude([[.1, .7], [1.2, .8], [.1, 2.4]], .04, '#fffaf0', 0, 0, 0, .01)), x, 0, z); S.userData.boats = [[-X * .72, far - 2.6, '#e2704f'], [X * .8, far - 4, '#4f93c4']].map(q => { const o = G.bake(group(boat(...q))); S.add(o); return o; });
    const crate = (x, z, s) => scaled(G.P.crate(), s, x, s * .37, z); add(crate(X * .8, back + .2, 1), crate(X * .8 + .75, back + .35, .8), scaled(G.P.crate('#d99a5c'), .7, X * .8 + .1, 1.0, back + .2)); add(at(group(...both(s => cyl(.3, .26, .62, '#b87a4b', s * .32, .31, 0, 14)), ...both(s => tor(.3, .03, '#8f98aa', s * .32, .31, 0)).map(o => rot(o, 1.57)), ...[-.42, -.24, .24, .4].map((x, i) => sph(.13, '#8fc4e0', x, .66, i % 2 ? .06 : -.08, 1.3, .6, .7))), -X * .82, 0, back + .4)); }
  if (T === 2) { const stall = (x, c, it) => at(group(box(1.9, .7, .9, '#c98d56', 0, .35, 0, .05), box(2, .1, 1, '#fff3da', 0, .74, 0, .03), ...both(s => cyl(.05, .05, 1.9, '#a8693f', s * .9, .95, -.35, 8)), ...[-2, -1, 0, 1, 2].map(i => rot(box(.42, .06, 1.25, i % 2 ? '#fffaf0' : c, i * .42, 1.9, .05, .03), .3)), ...[-.6, -.2, .2, .6].map((q, i) => scaled(G.P[i % 2 ? it : 'apple'](), .42, q, .93, .1))), x, 0, back + .1);
    const tree = (x, z, c, s) => scaled(group(cyl(.12, .17, 1.1, '#9a6540', 0, .55, 0, 8), sph(.62, c, 0, 1.55, 0), sph(.42, c, .42, 1.3, .15), sph(.42, c, -.42, 1.35, .1), sph(.36, '#ffc65e', .1, 1.95, .2)), s, x, 0, z); if (X > 5) add(stall(-X * .6, '#ff8f5a', 'pie'), stall(X * .6, '#e4574d', 'carrot')); add(...[-1.35, -1, 1, 1.35].map((q, i) => tree(q * X, back - 1 - (i % 2) * 1, ['#f08a4a', '#e8663f', '#f5a742', '#e8663f'][i], 1.35)), ...[-.72, -.42, .42, .75].map((q, i) => tree(q * X, back - 2.8, ['#f5a742', '#e8663f', '#f08a4a', '#f5a742'][i], 1.6)));
    add(...Array.from({ length: 15 }, (_, i) => { const k = (i - 7) / 7; return rot(cone(.14, .28, ['#ff7f66', '#ffcf45', '#6fc3b5'][i % 3], k * X, 3.3 - (1 - k * k) * .55, back + .9, 4), 3.14); })); }
  if (T === 3) { const r = G.rng(5), tower = (x, z, w, h, c) => at(group(box(w, h, 1.4, c, 0, h / 2, 0, .06), box(w + .12, .16, 1.5, '#fff3da', 0, h, 0, .03), ...Array.from({ length: Math.floor(h / .75) * 3 }, (_, i) => box(.28, .36, .06, r() > .3 ? G.mat('#ffe9a8', { emissive: '#ffcf5a', emissiveIntensity: .45 }) : '#8f86c8', (i % 3 - 1) * w * .29, .65 + Math.floor(i / 3) * .75, .7, .02))), x, 0, z); add(...[[-1.25, 2.4, 4.4, '#9d92dc'], [-.78, 2.1, 3.4, '#b7a5e6'], [.78, 2.1, 3.7, '#a5b1ec'], [1.25, 2.4, 4.8, '#9d92dc']].map(([q, w, h, c]) => tower(q * Math.max(X, 4.6), back - 1.2, w, h, c)), lamp(-X * .52), lamp(X * .52)); }
};

G.PLAY.flyer = {
  how: [['🏃', '바닥을 누른 채 움직이면 사장님이 따라 뛰어요'], ['💭', '든 물건과 생각을 보고 우리 가게가 필요한 사람을 찾아요'], ['📄', '그 사람을 누르면 달려가 전단을 건네요']],
  keys: '바닥·사람 터치 · 방향키로 뛰기, 스페이스로 건네기', tip: '아무에게나 주면 전단이 길에 버려져요. 생각 그림이 우리 물건과 이어지는지 봐요.',
  time: [55, 60, 60, 65],
  learn: [null, ['목표 고객', '우리 물건이 꼭 필요한 사람이에요. 전단 백 장을 아무에게나 주는 것보다 열 장을 알맞은 사람에게 주는 쪽이 나아요.'], ['도달과 반응', '전단을 받은 사람 수가 도달, 그걸 보고 움직인 사람 수가 반응이에요. 많이 뿌려도 반응이 없으면 광고비만 들어요.'], ['잠재 고객', '아직 사지 않았지만 곧 필요해질 사람이에요. 이사하는 사람은 머지않아 가구를 찾아요. 그 신호를 먼저 알아보는 게 홍보예요.']],
  setup(g) {
    const T = g.meta.town, K = CAST[g.meta.kind] ? g.meta.kind : 0, [NEED, NOT] = CAST[K], P = g.portrait, low = G.lowWide(), X = P ? 3.7 : low ? 8 : 7.2, ZB = P ? -4.6 : -2.6, Z1 = P ? 7.4 : low ? 3.5 : 4.2, back = ZB - 1.6, S = .74, COLOR = { 0: '#ff8f7a', 2: '#e4574d', 3: '#7d6bc4' }[K], hide = T > 2, total = [18, 18, 18, 19][T];
    if (P) g.view(0, 11.5, 13.5, 0, 0, .2, X * 2 + .3); else g.view(0, low ? 8.6 : 8.4, low ? 9 : 9.8, 0, 0, low ? -1.5 : -1.2, X * 2 + .4);
    plaza(g, X, back); const SC = .6, shop = G.shopModel(g.meta.shop, 1), front = back + 3.49 * SC - .55; shop.scale.setScalar(SC); shop.position.set(0, 0, back - .45); g.scene.add(shop); const DOOR = [-.68, front + .05];

    /* ── 사장님 ── */
    const me = g.boss, pos = new THREE.Vector2(0, P ? 2.5 : 1.6), vel = new THREE.Vector2(), stack = new THREE.Group(); me.root.scale.setScalar(.84); g.scene.add(me.root); const papers = Array.from({ length: 6 }, (_, i) => { const s = G.bake(sheet(COLOR)); s.scale.setScalar(.5); s.position.set(i * .012, -.04, .1 + i * .02); stack.add(s); return s; }); stack.rotation.x = -.25; me.parts.holdL.add(stack);
    const pet = G.pet(g.avatar.pet); pet.root.scale.setScalar(.8); g.scene.add(pet.root); const pp = new THREE.Vector2(-.9, pos.y + .5); let petRot = 0;
    const ring = (r0, r1, c) => { const m = rot(new THREE.Mesh(new THREE.RingGeometry(r0, r1, 32), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })), -1.5708); m.position.y = .04; g.scene.add(m); return m; }, aim = ring(.55, .7, '#ff8f4d'), goalRing = ring(.22, .34, '#ffffff');

    /* ── 지나가는 사람 ── 다음 사람을 한 명씩 미리 만들어 화면이 끊기지 않게 한다. */
    const TINT = ['#6fb6d9', '#f08a7a', '#ffcf5e', '#8dc48a', '#b79be0', '#ff9fbc', '#5fc0b5'], KIND = G.SPECIES.filter(s => s !== 'panda'), born = (spec, k, kid) => { const c = G.animal(pick(KIND), { shirt: spec.hold === 'rod' ? '#ffd75a' : pick(TINT), pants: pick(['#5b6b8a', '#7a5a48', '#4f7a68']), dress: spec.hold !== 'rod' && Math.random() > .55, bow: Math.random() > .75 ? '#ff7f9f' : null }); if (spec.hold && (!k || spec.hold === 'box')) HOLD[spec.hold](c); c.root.traverse(m => m.isMesh && (m.castShadow = false)); const sh = rot(new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: '#5b4030', transparent: true, opacity: .22, depthWrite: false })), -1.5708); sh.position.y = .03; c.root.add(sh); c.root.scale.setScalar(S * (kid ? .76 : 1)); return c; };
    let bag = [], people = [], litter = [], soon = null, wait = 0, mk = 0, flyers = total, near = null, chase = null, goal = null, cool = 0, press = null, tipT = 0, stepT = 0, ended = 0; const recent = [];
    const st = { given: 0, right: 0, guests: 0, wrong: {}, happy: {}, bad: 0, missed: 0, pairs: 0, picked: 0, pts: 0 };
    /* 필요한 사람과 아닌 사람이 여섯 가운데 셋씩 섞여 온다. 같은 사람이 잇달아 나오지 않게 고른다. */
    const next = () => { if (!bag.length) bag = G.shuffle([1, 1, 1, 0, 0, 0]); const L = bag.shift() ? NEED : NOT, free = L.filter(s => !recent.includes(s)), s = pick(free.length ? free : L); recent.push(s); if (recent.length > 2) recent.shift(); return { spec: s, need: L === NEED, cs: [], left: s.two ? 2 : 1 }; };
    const enter = w => { const s = Math.random() < .5 ? -1 : 1, z = () => rand(ZB + 1.7, Z1), n = P ? 3 : 2; w.x = s * (X + 1.1); w.z = z(); w.path = [...Array.from({ length: n }, (_, i) => [P ? rand(-X + .9, X - .9) : s * X * (n === 2 ? [.42, -.36][i] : 0) + rand(-1.3, 1.3), z()]), [-s * (X + 1.4), z()]]; if (w.spec.fast) w.path = [[rand(-1, 1), z()], w.path.at(-1)]; w.sp = w.spec.fast ? 3.1 : rand(1.15, 1.45) * (P ? .9 : 1); w.st = 'walk'; w.stop = 0; w.ry = -s * 1.57; w.seen = !hide; w.bub = cloud(hide ? 'dots' : w.spec.see); w.bub.quaternion.copy(g.cam.quaternion); g.scene.add(w.bub); w.cs.forEach(c => { c.root.position.set(w.x, 0, w.z); g.scene.add(c.root); }); G.pop(w.bub, 1); people.push(w); };
    const drop = o => { g.scene.remove(o); G.dispose(o); }, remove = w => { w.cs.forEach(c => drop(c.root)); if (w.bub) drop(w.bub); people = people.filter(q => q !== w); if (chase === w) chase = null; };
    const think = (w, name) => { drop(w.bub); w.bub = cloud(name); w.bub.quaternion.copy(g.cam.quaternion); g.scene.add(w.bub); G.pop(w.bub, 1); };
    const tell = (h, s = 4) => { g.say(h); tipT = s; }; g.say(GOAL[K]);

    /* ── 전단 건네기 ── */
    const paper = () => { const s = G.bake(sheet(COLOR)); s.scale.setScalar(.55); s.traverse(m => m.isMesh && (m.castShadow = false)); g.scene.add(s); return s; };
    const give = w => { if (cool > 0 || !flyers || w.st !== 'walk') return; cool = .4; chase = null; goal = null; flyers--; st.given++; w.st = 'take'; w.t = .28; papers.forEach((s, i) => s.visible = i < Math.ceil(flyers / total * 6)); G.sfx('paper'); me.act('wave', .45); me.root.rotation.y = Math.atan2(w.x - pos.x, w.z - pos.y); w.ry = Math.atan2(pos.x - w.x, pos.y - w.z); const s = paper(), x = pos.x, z = pos.y; G.tween(.28, k => { s.position.set(lerp(x, w.x, k), 1.05 + Math.sin(k * 3.14) * .5, lerp(z, w.z, k)); s.rotation.set(-.3, k * 6.28, 0); }, 'lin', () => { drop(s); react(w); }); };
    const react = w => { const q = w.spec, n = w.cs.length; if (w.need) { st.right++; st.guests += n; st.pts += n > 1 ? 1.8 : 1; st.happy[q.who] = (st.happy[q.who] || 0) + n; if (n > 1) st.pairs++; think(w, 'heart'); w.st = 'joy'; w.t = .75; w.cs.forEach(c => { c.act(c.load ? 'carry' : 'cheer', .8); c.mood('happy', 9); }); me.mood('happy', 1.2); g.hit(q.say, w.x, 2.6, w.z); g.fx.burst(w.x, 1.6, w.z, ['#ff9fb5', '#ffcf45', '#fff'], n > 1 ? 26 : 16, 3.4); if (n > 1) tell('함께 온 친구까지 <b>두 명</b>! 좋은 소식은 입에서 입으로 퍼져요'); }
      else { st.bad++; st.pts -= .35; st.wrong[q.who] = (st.wrong[q.who] || 0) + 1; w.st = 'walk'; w.done = true; w.stop = .9; w.cs[0].act('think', .9); w.cs.forEach(c => c.mood('sad', 2)); me.act('sad', .8); g.miss(q.say, w.x, 2.5, w.z); const s = paper(), a = rand(0, 6), x = w.x + Math.cos(a) * .6, z = clamp(w.z + .45, ZB + 1, Z1 + .4), x0 = w.x, z0 = w.z; G.tween(.55, k => { s.position.set(lerp(x0, x, k) + Math.sin(k * 9) * .16, lerp(1.1, .05, k), lerp(z0, z, k)); s.rotation.set(-1.5 * k, Math.sin(k * 8) * .4 * (1 - k), a * k); }, 'lin', () => litter.push({ o: s, x, z })); if (st.bad < 3) tell('필요 없는 전단은 길에 버려져요. 지나가며 <b>주워요</b>'); }
      if (!flyers) tell('전단을 다 썼어요!', 9); };
    const tap = w => { chase = w; goal = null; }, walk = (x, z) => { chase = null; goal = new THREE.Vector2(clamp(x, -X, X), clamp(z, ZB + 1.2, Z1 + .3)); };
    const hand = () => { if (near) give(near); else g.float('가까이 가서 건네요', pos.x, 2.4, pos.y); };

    /* ── 방향키 ── 틀은 누름만 알려 주므로, 떼는 순간은 여기서 직접 듣는다. 게임이 끝나면 스스로 떨어진다. */
    const held = new Set(); let real = false, lastKey = -9; const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, off = e => { if (G.game?.g !== g) { removeEventListener('keyup', off); removeEventListener('blur', off); return; } if (e.type === 'blur') held.clear(); else { real = true; held.delete(e.key); } }; addEventListener('keyup', off); addEventListener('blur', off);
    const caster = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ground = p => { caster.setFromCamera(v2.set(p.x, p.y), g.cam); return caster.ray.intersectPlane(flat, v3) ? [v3.x, v3.z] : null; };
    /* 손가락 크기를 생각해서, 누른 곳에서 가장 가까운 사람을 넉넉하게 찾는다. */
    const personAt = p => { let best = null, d0 = 46; for (const w of people) { if (w.st !== 'walk' || w.done) continue; for (const y of [.7, 1.3, 2.35]) { v3.set(w.x, y, w.z).project(g.cam); const d = Math.hypot((v3.x - p.x) * innerWidth / 2, (v3.y - p.y) * innerHeight / 2); if (d < d0) { d0 = d; best = w; } } } return best; };
    return {
      update(dt) {
        cool -= dt; if (tipT > 0 && (tipT -= dt) <= 0) g.say(GOAL[K]);
        if (++mk % 4 === 0) { soon ??= next(); if (soon.left) { soon.cs.push(born(soon.spec, soon.cs.length, soon.cs.length === 1 && K !== 3)); soon.left--; } }
        if ((wait -= dt) <= 0 && soon && !soon.left && people.length < (P ? 8 : 10)) { enter(soon); soon = null; wait = people.length < 3 ? .5 : [2.2, 2.05, 1.8, 1.75][T]; }
        /* 뛰기: 방향키 > 쫓아가는 사람 > 누른 곳. 속도를 부드럽게 올리고 내린다. */
        if (!real && g.t - lastKey > .7) held.clear(); let dx = 0, dz = 0, far = 9; for (const k of held) { dx += DIR[k][0]; dz += DIR[k][1]; } if (dx || dz) { chase = goal = null; } else { if (chase && (chase.st !== 'walk' || Math.abs(chase.x) > X + .6)) chase = null; const to = chase ? [chase.x, chase.z] : goal ? [goal.x, goal.y] : null; if (to) { dx = to[0] - pos.x; dz = to[1] - pos.y; far = Math.hypot(dx, dz); if (chase && far < 1.35) { give(chase); dx = dz = 0; } else if (!chase && far < .12) { goal = null; dx = dz = 0; } } }
        const len = Math.hypot(dx, dz) || 1, top = 5.6 * Math.min(1, chase ? 1 : far / .7), f = 1 - Math.exp(-(dx || dz ? 11 : 15) * dt); vel.x += ((dx / len) * top - vel.x) * f; vel.y += ((dz / len) * top - vel.y) * f; if (!dx && !dz && vel.length() < .05) vel.set(0, 0);
        pos.x = clamp(pos.x + vel.x * dt, -X, X); pos.y = clamp(pos.y + vel.y * dt, ZB + 1.2, Z1 + .3); const sp = vel.length(); me.root.position.set(pos.x, 0, pos.y); if (sp > .4) me.root.rotation.y = G.angle(me.root.rotation.y, Math.atan2(vel.x, vel.y), 15, dt); else if (cool <= 0) me.root.rotation.y = G.angle(me.root.rotation.y, 0, 5, dt); me.update(dt, sp * .8);
        if (sp > 2.5 && (stepT -= dt) <= 0) { stepT = .27; G.sfx('step', { vol: .45 }); g.fx.burst(pos.x, .1, pos.y, ['#fffaf0', '#e8d5b0'], 2, .8, .7); }
        { const ex = pos.x - pp.x, ez = pos.y - pp.y, d = Math.hypot(ex, ez), v = d > .95 ? Math.min(6.2, (d - .95) * 6) : 0; if (v) { pp.x += ex / d * v * dt; pp.y += ez / d * v * dt; petRot = Math.atan2(ex, ez); } pet.root.position.set(pp.x, 0, pp.y); pet.root.rotation.y = G.angle(pet.root.rotation.y, petRot, 10, dt); pet.update(dt, v); }
        near = null; let nd = 2.1;
        for (const w of [...people]) { let go = 0, tx, tz; const d = Math.hypot(w.x - pos.x, w.z - pos.y);
          if (w.st === 'take') { /* 전단이 날아오는 동안 멈춰 선다 */ } else if (w.st === 'joy') { if ((w.t -= dt) <= 0) { w.st = 'shop'; w.path = [[DOOR[0], DOOR[1] + 1], DOOR]; w.sp = 4.2; drop(w.bub); w.bub = null; } }
          else if (w.path.length && (w.stop -= dt) <= 0) { [tx, tz] = w.path[0]; const ex = tx - w.x, ez = tz - w.z, e = Math.hypot(ex, ez), v = w.sp * dt; if (e <= v) { w.path.shift(); if (w.st === 'walk' && w.path.length && !w.spec.fast) w.stop = rand(.5, 1.5); } else { w.x += ex / e * v; w.z += ez / e * v; w.ry = Math.atan2(ex, ez); go = w.sp; }
            /* 서로 겹치지 않게 살짝 비켜 간다. */
            if (w.st === 'walk') for (const o of people) if (o !== w && o.st === 'walk') { const ax = w.x - o.x, az = w.z - o.z, q = Math.hypot(ax, az); if (q < 1.25 && q > .01) { w.x += ax / q * dt * .7; w.z = clamp(w.z + az / q * dt * .9, ZB + 1.5, Z1 + .3); } } }
          if (!w.path.length) { if (w.st === 'shop') { G.sfx('register', { vol: .7 }); g.fx.burst(DOOR[0], 1.4, DOOR[1] + .3, ['#ffd04a', '#fff3b0'], 12, 3); G.tween(.18, k => { shop.scale.set(SC * (1 + Math.sin(k * 3.14) * .03), SC * (1 - Math.sin(k * 3.14) * .035), SC); }, 'lin'); } else if (w.need && !w.done) st.missed++; remove(w); continue; }
          if (w.st === 'walk' && !w.done && d < nd) { nd = d; near = w; } if (w.st === 'walk' && !w.seen && d < 3.1) { w.seen = true; think(w, w.spec.see); G.sfx('pop', { vol: .5 }); }
          w.cs.forEach((c, i) => { const k = w.cs.length > 1 ? (i - .5) * .82 : 0, r = c.root, s = Math.cos(w.ry), q = -Math.sin(w.ry); r.position.x = G.damp(r.position.x, w.x + (go ? k * .55 * s - (i ? .5 * Math.sin(w.ry) : 0) : k), go ? 14 : 8, dt); r.position.z = G.damp(r.position.z, w.z + (go ? k * .55 * q - (i ? .5 * Math.cos(w.ry) : 0) : 0), go ? 14 : 8, dt); r.rotation.y = G.angle(r.rotation.y, go || w.st === 'take' ? w.ry : w.ry * .25, 9, dt); if (c.load) c.act('carry', .3); c.update(dt, go); });
          if (w.bub) { w.bub.position.set(w.x, 2.5 + Math.sin(g.t * 2.2 + w.sp * 9) * .05, w.z); w.bub.visible = !w.done || w.stop > 0; if (w.spec.fast) w.bub.rotation.z = Math.sin(g.t * 16) * .08; } }
        const mark = chase || near; aim.material.opacity = G.damp(aim.material.opacity, mark ? .95 : 0, 14, dt); if (mark) { aim.position.x = mark.x; aim.position.z = mark.z; aim.scale.setScalar((mark.cs.length > 1 ? 1.45 : 1) * (1 + Math.sin(g.t * 9) * .07)); } goalRing.material.opacity = G.damp(goalRing.material.opacity, goal ? .85 : 0, 14, dt); if (goal) { goalRing.position.x = goal.x; goalRing.position.z = goal.y; }
        litter = litter.filter(l => { if (Math.hypot(l.x - pos.x, l.z - pos.y) > .85) return true; st.picked++; st.pts += .2; G.sfx('pop'); g.float('거리를 깨끗하게!', l.x, 1.8, l.z); G.tween(.25, k => { l.o.position.y = .05 + k; l.o.scale.setScalar(.55 * (1 - k) + .001); }, 'lin', () => drop(l.o)); return false; });
        const sea = g.scene.userData.sea; if (sea) { sea.material.map.offset.x += dt * .02; g.scene.userData.boats.forEach((b, i) => { b.rotation.z = Math.sin(g.t * 1.1 + i * 2) * .04; b.position.y = Math.sin(g.t * 1.4 + i) * .06; }); }
        /* 전단이 떨어지면 마지막 손님이 가게에 들어갈 만큼만 기다렸다가 끝낸다. */
        if (!flyers && !people.some(w => ['take', 'joy', 'shop'].includes(w.st)) && (ended += dt) > .8) g.finish();
      },
      down(p) { const w = personAt(p), f = ground(p); press = { ...p, w }; if (w) { tap(w); G.sfx('tap'); } else if (f) walk(...f); },
      move(p) { if (!press) return; if (press.w && Math.hypot((p.x - press.x) * innerWidth, (p.y - press.y) * innerHeight) < 44) return; press.w = null; const f = ground(p); if (f) walk(...f); }, up() { press = null; },
      key(k) { if (DIR[k]) { held.add(k); lastKey = g.t; } if (k === ' ' || k === 'Enter') hand(); },
      perf: () => .2 + .88 * Math.max(0, st.pts) / [17.5, 17.5, 20, 21.5][T] - st.bad * .04, status: () => `📄 ${flyers}장　🙂 ${st.guests}명`, detail: () => `찾아온 손님 ${st.guests}명 · 버려진 전단 ${st.bad}장`,
      notes() { if (!st.given) return [{ ok: false, t: '전단을 한 장도 건네지 않았어요', y: '생각 그림을 보고 우리 물건이 필요한 사람을 눌러 봐요.' }]; const n = [], top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0], per = st.guests ? st.given / st.guests : 0, h = top(st.happy), w = top(st.wrong);
        n.push({ ok: st.right / st.given >= .75, t: `건넨 전단 ${st.given}장 가운데 <b>${st.right}장</b>이 꼭 맞는 사람에게 갔어요`, y: st.guests ? `한 장에 200원이라면 손님 한 명을 부르는 데 ${Math.round(per * 200).toLocaleString('ko-KR')}원이 든 셈이에요. 맞는 사람만 고를수록 싸져요.` : '한 장에 200원씩 들었지만 찾아온 손님이 없었어요.' });
        if (h) n.push({ ok: true, t: `가장 많이 온 손님: <b>${h[0]}</b> ${h[1]}명`, y: '이런 사람이 모이는 곳과 시간을 알면 다음 전단은 더 잘 통해요.' }); if (w) n.push({ ok: false, t: `전단을 버린 사람: <b>${w[0]}</b>${st.bad > w[1] ? ` 말고도 ${st.bad - w[1]}명` : ''}`, y: { '바쁜 사람': '바쁜 사람은 읽을 틈이 없어요. 천천히 걷는 사람에게 건네요.', '전단을 이미 받은 사람': '같은 전단을 두 번 주면 종이만 버려져요.', '상자를 배달하는 사람': '상자를 들었다고 모두 이사하는 건 아니에요. 생각까지 살펴봐요.' }[w[0]] || '지금 다른 것이 필요한 사람에게는 좋은 전단도 짐이 돼요.' });
        if (st.missed) n.push({ ok: st.missed < 4, t: `그냥 지나간 우리 손님 <b>${st.missed}명</b>`, y: st.missed < 4 ? '모두 만날 수는 없어요. 가까운 사람부터 만난 건 좋은 방법이에요.' : '필요한 사람을 먼저 찾아 두고 짧은 길로 움직이면 더 많이 만나요.' }); if (st.pairs) n.push({ ok: true, t: `전단 한 장으로 두 명이 온 일 <b>${st.pairs}번</b>`, y: '한 사람이 마음에 들어 옆 사람에게 말해 주는 것을 입소문이라고 해요.' }); else if (st.picked) n.push({ ok: true, t: `버려진 전단 <b>${st.picked}장</b>을 주웠어요`, y: '거리를 어지럽히지 않아야 가게 이름도 좋게 남아요.' }); return n; },
      /* easy가 참이면 처음 해 보는 아이처럼 생각 그림을 셋에 한 번은 잘못 읽는다. */
      bot(easy) { if (chase || !flyers || cool > 0) return; const on = people.filter(w => w.st === 'walk' && !w.done && Math.abs(w.x) < X - .2), d = w => Math.hypot(w.x - pos.x, w.z - pos.y), by = L => L.sort((a, b) => d(a) - d(b))[0]; if (easy && Math.random() < .3) { const w = by(on); if (w) { press = null; tap(w); } return; } const w = by(on.filter(q => q.seen && q.need)); if (w) return tap(w); const u = by(on.filter(q => !q.seen)); if (u) walk(u.x, u.z); }
    };
  }
};
})();
