/* 로봇 길 가르치기: 앞으로·돌기·집기 카드를 늘어놓아 로봇을 움직인다. 틀리면 어느 카드인지 알려 주고, 카드는 그대로 남아 고칠 수 있다.
   파도 마을은 카드만, 별빛 마을은 되풀이되는 일을 적는 ‘묶음’ 줄이 더 있다(공방은 반복, 전자는 다른 곳에서 다시 쓰기).
   가장 짧은 답은 solve가 찾는다. 지도를 고치면 solve로 답이 있는지 꼭 확인한다. */
'use strict';
(() => {
const { box, sph, cyl, cone, tor, lathe } = G.lp, { rot, group, at, prop, pick, clamp, lerp } = G;

/* 부풀린 납작 도형. 점을 시계 방향으로 적어도 겉면이 바깥을 보게 뒤집어 준다. */
const puffy = (pts, ...a) => G.lp.puffy(pts.reduce((v, p, i) => { const q = pts[(i + 1) % pts.length]; return v + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? [...pts].reverse() : pts, ...a);

/* ── 규칙 ── 카드: F 앞으로, L 왼쪽 돌기, R 오른쪽 돌기, P 집기, 1·2·3 묶음을 그만큼 하기 */
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
/* 지도 읽기: . 바닥, # 막힌 칸, * 물건, G 도착, 빈칸은 길이 없는 곳, ^>v< 는 로봇의 자리와 방향 */
const read = rows => {
  const W = Math.max(...rows.map(r => r.length)), H = rows.length, m = { W, H, cell: [], items: [] };
  rows.forEach((r, y) => { for (let x = 0; x < W; x++) { const c = r[x] || ' ', i = y * W + x; m.cell[i] = c; if (c === '*') m.items.push(i); if (c === 'G') m.goal = i; if ('^>v<'.includes(c)) m.start = { i, d: '^>v<'.indexOf(c), got: 0 }; } });
  return m;
};
/* 좌우로 뒤집은 지도: 길이는 같고 도는 방향만 반대라 다시 해도 새롭다. */
const flip = rows => rows.map(r => [...r.padEnd(Math.max(...rows.map(q => q.length)))].reverse().map(c => ({ '>': '<', '<': '>' })[c] || c).join(''));
/* 한 줄짜리 긴 길은 세로 화면에서 세워야 크게 보인다. */
const upright = row => [...(row[0] === '>' ? row : flip([row])[0])].reverse().map(c => c === '>' ? '^' : c);
const ahead = (m, s) => { const x = s.i % m.W + DX[s.d], y = Math.floor(s.i / m.W) + DY[s.d]; return x < 0 || y < 0 || x >= m.W || y >= m.H ? -1 : y * m.W + x; };
/* 카드 한 장을 해 본 다음 상태. 할 수 없으면 null */
const step = (m, s, c) => {
  if (c === 'L') return { ...s, d: (s.d + 3) % 4 };
  if (c === 'R') return { ...s, d: (s.d + 1) % 4 };
  if (c === 'P') { const k = m.items.indexOf(s.i); return k < 0 || s.got >> k & 1 ? null : { ...s, got: s.got | 1 << k }; }
  const i = ahead(m, s); return i < 0 || '# '.includes(m.cell[i]) ? null : { ...s, i };
};
const done = (m, s) => s.i === m.goal && s.got === (1 << m.items.length) - 1;
/* 가장 적은 카드로 끝내는 법. 묶음에 넣을 카드 줄을 하나씩 정해 놓고, 나머지를 너비 우선으로 찾는다. */
const BODY_MAX = 5, BODY = [''], grow = b => { for (const c of 'FLRP') { const e = b + c; if (/LR|RL|LL|PP|RRR/.test(e)) continue; BODY.push(e); if (e.length < BODY_MAX) grow(e); } }; grow(''); BODY.sort((a, b) => a.length - b.length);
const solve = (m, reps = [], cap = 30, from = m.start) => {
  const area = m.W * m.H, N = area * 4 << m.items.length, id = s => (s.got * area + s.i) * 4 + s.d, un = n => ({ d: n % 4, i: (n >> 2) % area, got: Math.floor((n >> 2) / area) }), NO = -1, FIN = -2, one = {};
  for (const c of 'FLRP') one[c] = Array.from({ length: N }, (_, n) => { const s = step(m, un(n), c); return s ? done(m, s) ? FIN : id(s) : NO; });
  let best = null;
  for (const b of reps.length ? BODY : ['']) {
    if (b.length === 1) continue; if (best && b.length + 1 >= best.cost) break;
    const via = [], seen = new Map([[id(from), null]]), limit = Math.min(cap, best ? best.cost - b.length - 1 : cap); let q = [id(from)], hit = null;
    const go = (n, c) => { if (one[c]) return one[c][n]; for (let k = 0; k < +c && n >= 0; k++) n = via[n] ??= [...b].reduce((e, x) => e < 0 ? e : one[x][e], n); return n; };
    for (let d = 0; d < limit && q.length && !hit; d++) { const next = []; out: for (const n of q) for (const c of ['F', 'L', 'R', 'P', ...(b ? reps : [])]) { const e = go(n, c); if (e === FIN) { hit = [n, c]; break out; } if (e !== NO && !seen.has(e)) { seen.set(e, [n, c]); next.push(e); } } q = next; }
    if (hit) { const main = [hit[1]]; for (let p = seen.get(hit[0]); p; p = seen.get(p[0])) main.unshift(p[1]); best = { main, body: [...b], cost: main.length + b.length }; }
  }
  return best;
};
G.botRules = { read, flip, step, done, solve };

/* ── 지도 ── 단계마다 여러 장 가운데 하나를 고르고, 절반은 좌우를 뒤집는다. */
const MAPS = {
  beach: [[['.G.', '*#.', '^..'], ['#..', '.*G', '^#.']], [['..#G', '.*..', '^#..'], ['*..', '.#G', '.#.', '^..']], [['*.*', '.#.', '^#G'], ['G#..', '..*.', '.##*', '...^']]],
  wood: [[['>***G'], ['>*.*.*G']], [['   G', '  .*', ' .* ', '>*  '], ['>.# ', '#*.#', '.#*G'], ['>*#.', '#.*#', '.#.*', '..#G']], [['>***.', '###.*', '.#..*', '...#G'], ['*..*', '.##.', '.#..', '^#G*']], [['*..*', '.##.', '.##G', '^..*'], ['.*.*.', '*###G', '.#...', '*#...', '.#...', '^#...']]],
  home: [[['G.*', '.#.', '>.*'], ['.*G', '.#.', '*#.', '.#.', '^..']], [['  *G', '  . ', '>.* '], ['*.*.*', '.#.#.', '^#.#G']], [['G.*.*', '.###.', '.#..*', '.#...', '>.*.*']], [['..*..', '.#.#.', '*###*', '.###.', '^###G'], ['>.*.*', '####.', '*.*.*', 'G####']]]
};
MAPS.town1 = MAPS.beach;

/* ── 모양 ── 물건·막힌 것·도착은 놀이터마다 다르다. */
const both = f => [-1, 1].flatMap(f);
const THEME = {
  beach: {
    ic: '🏖️', tile: ['#ffe9bd', '#ffdf9f'], edge: '#e3bd7a', goalName: $t('재활용통'), goalIc: '♻️', thing: $t('쓰레기'), reps: [],
    items: [
      [$t('빈 병'), () => group(lathe([[0, -.34], [.15, -.34], [.17, -.28], [.17, .04], [.07, .18], [.07, .32], [0, .32]], G.mat('#7fd3a0', { roughness: .25 }), 0, 0, 0), cyl(.085, .085, .09, '#ff8f6b', 0, .35, 0), cyl(.176, .176, .16, '#fffdf4', 0, -.12, 0, 14))],
      [$t('빈 캔'), () => rot(group(cyl(.19, .19, .5, '#ff7f73', 0, 0, 0, 16), cyl(.165, .19, .06, '#e3e9f0', 0, .27, 0, 16), cyl(.19, .165, .06, '#e3e9f0', 0, -.27, 0, 16), tor(.05, .018, '#aab4c4', 0, .31, 0), box(.2, .16, .04, '#fff8e8', 0, .02, .18, .02)), .2, 0, .5)],
      [$t('과자 봉지'), () => rot(group(puffy([[-.25, -.34], [.25, -.34], [.29, -.1], [.29, .1], [.25, .34], [-.25, .34], [-.29, .1], [-.29, -.1]], .12, '#6f9fe8', 0, 0, 0, .05), box(.54, .08, .08, '#ffcf45', 0, .34, 0, .02), box(.54, .08, .08, '#ffcf45', 0, -.34, 0, .02), sph(.15, '#fffdf4', 0, .02, .1, 1.1, 1, .35), sph(.08, '#ff8f6b', .02, .02, .15, 1.2, 1, .4)), -.8)]
    ],
    blocks: [
      [$t('바위'), () => group(sph(.46, '#b7a996', 0, .28, 0, 1.15, .85, 1), sph(.28, '#cbbfae', .3, .2, .3, 1, .8, 1), sph(.13, '#9fce8a', -.2, .62, .1, 1.5, .5, 1))],
      [$t('모래성'), () => group(box(.95, .4, .95, '#f0c67e', 0, .2, 0, .08), cyl(.26, .3, .5, '#f6d391', 0, .62, 0), cone(.32, .34, '#ff8f7a', 0, 1.03, 0), ...both(s => both(q => [cyl(.13, .15, .42, '#f6d391', s * .36, .42, q * .36), cone(.17, .2, '#6fc3e0', s * .36, .72, q * .36)])), box(.2, .26, .06, '#a8693f', 0, .14, .47, .04))],
      [$t('파라솔'), () => group(cyl(.05, .05, 1.2, '#fffdf4', 0, .6, 0), ...Array.from({ length: 8 }, (_, i) => { const q = group(rot(puffy([[-.05, 0], [.05, 0], [.27, .66], [0, .72], [-.27, .66]], .03, i % 2 ? '#fffdf4' : '#ff8f7a', 0, 0, 0, .05), 1.95)); q.position.y = 1.32; q.rotation.y = i * Math.PI / 4; return q; }), sph(.08, '#ffcf45', 0, 1.36, 0), cyl(.4, .46, .12, '#e9c886', 0, .06, 0))]
    ],
    goal: () => group(box(1, .74, .5, '#4fa9d9', 0, .4, 0, .09), box(1.08, .14, .58, '#3b8bbd', 0, .82, 0, .05), box(.44, .05, .2, '#23516e', 0, .9, 0, .02), tor(.17, .045, '#fffdf4', 0, .42, .27), ...[0, 1, 2].map(i => rot(cone(.085, .13, '#fffdf4', Math.cos(i * 2.09 + .5) * .17, .42 + Math.sin(i * 2.09 + .5) * .17, .27, 4), 0, 0, i * 2.09 + .5)))
  },
  wood: {
    ic: '🪚', tile: ['#f3d6a8', '#e9c48d'], edge: '#b98a58', goalName: $t('조립대'), goalIc: '🛠️', thing: $t('재료'), reps: ['2', '3'],
    items: [
      [$t('나무판'), () => rot(group(...[0, 1, 2].map(i => group(box(.72, .09, .3, ['#e2a86a', '#d2935a', '#ecbd84'][i], (i - 1) * .04, i * .1 - .1, 0, .02), box(.5, .012, .02, '#b87a4b', (i - 1) * .04, i * .1 - .05, .06, .005)))), .35, .4)],
      [$t('나무 기둥'), () => rot(group(...[[-.13, -.08], [.13, -.08], [0, .13]].map(([x, y]) => group(rot(cyl(.12, .12, .66, '#c98d56', x, y, 0), 1.57), rot(cyl(.085, .085, .68, '#f3d6a8', x, y, 0), 1.57)))), .2, .6)],
      [$t('나사 상자'), () => group(box(.5, .32, .42, '#6fa6d9', 0, -.1, 0, .05), box(.4, .06, .32, '#3f5f80', 0, .06, 0, .02), ...[[-.1, .05], [.1, -.05], [.02, .1]].map(([x, z]) => group(cyl(.03, .03, .2, '#c3cad6', x, .12, z), cyl(.075, .075, .05, '#e3e9f0', x, .23, z, 6))))]
    ],
    blocks: [
      [$t('나무 상자'), () => at(G.P.crate(), 0, .44, 0)],
      [$t('통나무'), () => group(...[[-.3, .24, 0], [.3, .24, 0], [0, .68, 0]].map(([x, y, z]) => group(rot(cyl(.25, .25, .95, '#a8693f', x, y, z), 1.57), rot(cyl(.19, .19, .98, '#f3d6a8', x, y, z), 1.57), rot(tor(.09, .015, '#c98d56', x, y, .5), 0))))],
      [$t('톱밥 통'), () => group(cyl(.42, .34, .72, '#6fa6d9', 0, .36, 0, 16), tor(.42, .05, '#4f86b8', 0, .72, 0).rotateX(1.57), sph(.38, '#f0cf94', 0, .7, 0, 1, .55, 1), rot(cyl(.03, .03, .8, '#a8693f', .15, 1, 0), 0, 0, -.4))]
    ],
    goal: () => group(box(1.24, .13, .56, '#c98d56', 0, .62, 0, .04), ...both(s => [box(.13, .58, .46, '#a8693f', s * .5, .3, 0, .03)]), box(.9, .08, .4, '#b87a4b', 0, .2, 0, .02), box(.2, .16, .24, '#7d8798', .5, .76, 0, .03), rot(cyl(.03, .03, .3, '#ff8f6b', .5, .78, .16), 0, 0, 1.57)),
    make: ['chair', 'table', 'frame', 'house']
  },
  home: {
    ic: '🏠', tile: ['#f7f0ff', '#e6dcfa'], edge: '#b9a8df', goalName: $t('정리 바구니'), goalIc: '🧺', thing: $t('집안 물건'), reps: ['1', '2'],
    items: [
      [$t('양말'), () => rot(group(puffy([[-.13, .34], [.13, .34], [.14, -.06], [.36, -.16], [.36, -.32], [-.06, -.34], [-.14, -.2]], .1, '#ff9fbc', 0, 0, 0, .07), box(.3, .1, .2, '#fffdf4', 0, .32, 0, .04), sph(.05, '#fffdf4', 0, .08, .11), sph(.05, '#fffdf4', .1, -.16, .11)), -.4)],
      [$t('컵'), () => group(lathe([[0, -.24], [.17, -.24], [.23, -.16], [.25, .2], [.21, .2], [.19, -.1], [0, -.12]], '#7fd1c0', 0, 0, 0), rot(tor(.12, .035, '#7fd1c0', .27, 0, 0), 0), sph(.06, '#fffdf4', 0, .02, .24, 1, 1, .4))],
      [$t('장난감 블록'), () => group(box(.3, .3, .3, '#ffcf5e', -.17, -.12, .05, .05), box(.3, .3, .3, '#8fb8ee', .17, -.12, -.05, .05), rot(box(.3, .3, .3, '#ff8f7a', 0, .18, 0, .05), 0, .5))]
    ],
    blocks: [
      [$t('화분'), () => group(lathe([[0, 0], [.27, 0], [.36, .4], [.42, .4], [.42, .52], [0, .5]], '#ff9d7a', 0, 0, 0), ...Array.from({ length: 6 }, (_, i) => rot(sph(.24, i % 2 ? '#7cc26a' : '#5fae5c', Math.cos(i * 1.05) * .22, .82, Math.sin(i * 1.05) * .22, .55, 1.4, .3), 0, -i * 1.05, .4)), sph(.16, '#ffb3c6', 0, 1.18, 0))],
      [$t('푹신한 의자'), () => group(box(.98, .36, .9, '#7dbfe0', 0, .22, 0, .12), box(.98, .6, .26, '#68aed2', 0, .62, -.34, .12), ...both(s => [box(.2, .5, .84, '#68aed2', s * .42, .38, .02, .09)]), box(.5, .16, .5, '#ffe3a0', 0, .44, .08, .07))],
      [$t('책 더미'), () => group(...['#ff8f7a', '#ffcf5e', '#7fc79a', '#8fa8ee'].map((c, i) => rot(group(box(.82, .18, .6, c, 0, .1 + i * .19, 0, .03), box(.76, .12, .58, '#fffdf4', .05, .1 + i * .19, 0, .02)), 0, [.1, -.25, .2, -.1][i])))]
    ],
    goal: () => group(lathe([[0, 0], [.42, 0], [.52, .5], [.57, .5], [.57, .6], [.47, .6], [.4, .1], [0, .08]], '#e0b07a', 0, 0, 0, 20), tor(.505, .035, '#c08a55', 0, .34, 0).rotateX(1.57), tor(.46, .035, '#c08a55', 0, .17, 0).rotateX(1.57), ...both(s => [rot(tor(.14, .04, '#c08a55', s * .56, .6, 0), 0, 1.57)]))
  }
};
const S = 1.5, BIG = .74, FACE = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
const palm = (x, z, k = 1) => { const t = group(...[0, 1, 2, 3, 4].map(i => rot(cyl(.17 - i * .015, .2 - i * .015, .75, i % 2 ? '#b98556' : '#c99566', Math.sin(i * .32) * .5, .36 + i * .68, 0), 0, 0, -.1 - i * .05))); for (let i = 0; i < 7; i++) { const l = group(rot(at(puffy([[0, 0], [.3, .5], [.26, 1.2], [0, 1.9], [-.26, 1.2], [-.3, .5]], .05, i % 2 ? '#62b566' : '#7ac777', 0, 0, 0, .03), 0, 0, 0), 1.95)); l.rotation.y = i * .9; l.position.set(.52, 3.5, 0); t.add(l); } t.add(sph(.17, '#8a5a3a', .4, 3.35, .15), sph(.17, '#7a4a32', .65, 3.33, .1)); t.scale.setScalar(k); return at(t, x, 0, z); };
/* 풍경과 판은 G.bake로 합치므로 소품은 이미 합쳐진 G.prop 대신 G.P로 만든다(두 번 합치면 색이 사라진다). */
/* 판 둘레 풍경. 판이 가장 클 때(너비 7칸, 깊이 6칸)도 닿지 않게 둔다. */
const SCENE = {
  beach(g) {
    g.scene.background = new THREE.Color('#aee6f4'); g.scene.add(at(box(70, .3, 40, '#f9e2ac'), 0, -.35, 12), at(box(70, .2, 1.4, '#fff8e6'), 0, -.3, -8.1)); const sea = box(70, .2, 30, '#54c4dc', 0, -.34, -23); const foam = [0, 1].map(i => box(70, .08, .5, '#d8f6fb', 0, -.2, -9.4 - i * 2, .04)); g.scene.add(sea, ...foam);
    const deco = group(palm(-8.6, -3.6, 1.1), palm(9.4, -4.4, 1.25), palm(-13.5, -1, 1), palm(14.6, -2, .95)); for (const [x, z, c] of [[-7.4, 2.4, '#ff9fb0'], [7.8, 1.2, '#ffb45e'], [-10.6, 4.6, '#ffcf5e'], [11.6, 3.6, '#ff9fb0']]) deco.add(rot(at(G.lp.starry(.34, c, 0, 0, 0, .12, .06), x, -.12, z), -1.57, 0, x)); deco.add(at(group(rot(cone(.9, .7, '#ff8f7a', 0, 1.9, 0, 8), .2), rot(cyl(.05, .05, 2, '#fffdf4', 0, 1, 0), 0, 0, 0), box(1.1, .16, 2, '#7fd1e0', 1.2, .1, .3, .06), box(1.1, .5, .16, '#7fd1e0', 1.2, .35, -.7, .06)), 9.6, -.2, .6)); G.bake(deco); g.scene.add(deco);
    return () => { foam.forEach((f, i) => f.position.z = -9.2 - i * 2 + Math.sin(g.t * .9 + i) * .5); };
  },
  wood(g) {
    g.scene.background = new THREE.Color('#d9d4f6'); const d = group(at(box(50, .3, 40, '#c79a6b'), 0, -.35, 10), at(box(50, 16, .3, '#efe6ff'), 0, 7, -7.6), box(50, .4, .2, '#7d6bc4', 0, 0, -7.4, .04)); for (let i = -11; i <= 11; i++) d.add(box(.05, .02, 40, '#b08555', i * 2, -.19, 10, .005));
    d.add(box(7, 2.6, .16, '#d8b283', 0, 2.6, -7.35, .06)); ['hammer', 'gear', 'frame', 'nail', 'hammer'].forEach((n, i) => { const p = G.P[n](); p.position.set((i - 2) * 1.3, 2.7, -7); d.add(p); });
    both(s => { const w = group(box(3, 2.8, .2, '#7d6bc4', 0, 0, 0, .08), box(2.6, 2.4, .1, '#3a4280', 0, 0, .1, .04), sph(.38, G.mat('#ffe9a0', { emissive: '#ffd45e', emissiveIntensity: .6 }), .6, .5, .12, 1, 1, .3), ...[[-.7, .6], [-.3, -.2], [.4, -.6], [-.8, -.7]].map(([x, y]) => sph(.06, '#fff6c8', x, y, .16))); d.add(at(w, s * 7, 3, -7.3)); });
    both(s => { d.add(at(group(...[0, 1, 2, 3, 4].map(i => rot(box(.28, 3.4, .14, ['#d9a468', '#c08f5e', '#e6b982'][i % 3], i * .34, 1.6, 0, .03), -.12, 0, 0))), s * 9.2 - .7, -.2, -6.5), at(G.P.crate(), s * 8.6, .15, 2.6), at(G.P.crate(), s * 9.5, .15, 3), at(G.P[s < 0 ? 'chair' : 'table'](), s * 8.6, .5, -1)); }); G.bake(d); g.scene.add(d); return null;
  },
  home(g) {
    g.scene.background = new THREE.Color('#ffe9f0'); const d = group(at(box(50, .3, 40, '#eccfa6'), 0, -.35, 10), at(box(50, 16, .3, '#fff0e2'), 0, 7, -7.6), box(50, .4, .2, '#ffffff', 0, 0, -7.4, .04), at(cyl(7.6, 7.6, .06, '#ffd9e2', 0, 0, 0, 40), 0, -.2, 0), at(cyl(7, 7, .06, '#fff4f7', 0, 0, 0, 40), 0, -.18, 0));
    both(s => { d.add(at(group(box(2.8, 2.6, .2, '#ffffff', 0, 0, 0, .08), box(2.4, 2.2, .1, '#4a5a9f', 0, 0, .1, .04), box(.1, 2.3, .14, '#ffffff', 0, 0, .12, .02), box(2.4, .1, .14, '#ffffff', 0, 0, .12, .02), sph(.3, G.mat('#ffe9a0', { emissive: '#ffd45e', emissiveIntensity: .6 }), s * .6, .6, .12, 1, 1, .3), rot(box(.6, 3, .2, '#ff9fbc', -1.6, -.1, .1, .1), 0, 0, .04), rot(box(.6, 3, .2, '#ff9fbc', 1.6, -.1, .1, .1), 0, 0, -.04)), s * 5.2, 3, -7.3)); });
    d.add(at(group(box(2.8, 1, 1.1, '#8fc9a8', 0, .5, 0, .2), box(2.8, 1.1, .4, '#7ab894', 0, 1.1, -.4, .18), ...both(s => [box(.4, 1, 1.1, '#7ab894', s * 1.4, .7, 0, .16)]), box(.7, .6, .24, '#ffcf5e', .6, 1.2, 0, .12)), 0, -.2, -6.4), at(group(box(1.8, 3, .7, '#d9a468', 0, 1.5, 0, .06), ...[0, 1, 2].map(y => box(1.5, .75, .2, '#8a5f3c', 0, .55 + y * .95, .28, .03)), ...Array.from({ length: 12 }, (_, i) => box(.2, .56, .3, ['#ff8f7a', '#7fc79a', '#8fa8ee', '#ffcf5e'][i % 4], (i % 4 - 1.5) * .32, .5 + Math.floor(i / 4) * .95, .34, .03))), 9.2, -.2, -6), at(group(cyl(.4, .5, .12, '#a8693f', 0, .06, 0), cyl(.05, .05, 2.6, '#a8693f', 0, 1.3, 0), lathe([[.3, 2.9], [.62, 2.1], [.56, 2.1], [.26, 2.9]], G.mat('#ffe3a0', { emissive: '#ffc85e', emissiveIntensity: .5 }), 0, 0, 0)), -8.4, -.2, -5.6), at(group(sph(.55, '#ff8f7a', 0, 0, 0), tor(.55, .07, '#fffdf4', 0, 0, 0).rotateX(1.2)), 8.4, .35, 2)); G.bake(d); g.scene.add(d);
    const cat = G.pet(1); cat.root.scale.setScalar(1.5); cat.root.position.set(-8.3, -.1, 1.4); cat.root.rotation.y = .8; g.scene.add(cat.root); return dt => cat.update(dt, 0);
  }
};

/* ── 카드 그림 ── */
const svg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CARD = { F: [svg('<path d="M12 20V5M5.5 11 12 4.5 18.5 11"/>'), $t('앞으로')], L: [svg('<path d="M18 20v-6a6 6 0 0 0-6-6H5M9.5 3.5 5 8l4.5 4.5"/>'), $t('왼쪽 돌기')], R: [svg('<path d="M6 20v-6a6 6 0 0 1 6-6h7M14.5 3.5 19 8l-4.5 4.5"/>'), $t('오른쪽 돌기')], P: ['<span class="bothand">✋</span>', $t('집기')], '?': ['?', $t('빈칸')] };
const css = `
.botp{padding:8px 10px;gap:6px}.botrow{display:flex;flex-wrap:wrap;gap:4px;align-items:center;width:100%;border-radius:16px;padding:5px;background:#f3e8cc;box-shadow:0 0 0 2px transparent inset}.botrow.on{box-shadow:0 0 0 3px var(--sun) inset;background:#fff6d8}
.botrow .botname{min-height:40px;padding:0 6px;font-size:14px;background:none;line-height:1.15;border-radius:12px;width:52px}
.botc{position:relative;width:41px;height:40px;border-radius:12px;display:grid;place-items:center;color:#fff;box-shadow:0 2px 0 #5b463633;padding:0;font-size:17px;transition:transform .12s}.botc svg{width:23px;height:23px}
.botc s{position:absolute;right:3px;bottom:0;font:11px/1.3 var(--round);text-decoration:none;opacity:.95}
.botF{background:#4c9fd8}.botL{background:#e58a2f}.botR{background:#d9628c}.botP{background:#4fa37c}.bot1,.bot2,.bot3{background:#7d65c9}.botq{background:#fff;color:var(--coral);box-shadow:0 0 0 2px var(--coral) inset}
.botslot{width:41px;height:40px;border-radius:12px;box-shadow:0 0 0 2px #d9c79c inset;opacity:.65;padding:0;background:none}
.botc.sel{transform:translateY(-4px);outline:3px solid var(--coral);outline-offset:1px}.botc.now{transform:scale(1.16);outline:4px solid var(--sun);z-index:2}.botc.bad{outline:4px solid #e0412c;animation:nod .16s 6 alternate}
.botpal{display:flex;gap:6px;width:100%}.botpal .btn{flex:1;min-width:0;min-height:52px;padding:4px 2px;font-size:14px;line-height:1.1;display:grid;justify-items:center;gap:1px;color:#fff;border-radius:16px;box-shadow:0 3px 0 #5b463644}.bothand{font:20px/1.1 sans-serif}.botpal .big3{font-size:19px;line-height:24px}
.botrun{display:flex;gap:6px;width:100%}.botrun .btn{min-height:46px;padding:5px 12px;font-size:16px;flex:1;white-space:nowrap}.botrun .btn.primary{flex:2;font-size:19px}
@media(max-width:430px){.botrow:has(.botname){gap:3px;padding:5px 3px}.botrow .botname{width:36px;padding:0;font-size:12.5px}.botrow:has(.botname) .botc,.botrow:has(.botname) .botslot{width:36.5px}}
@media(max-height:520px) and (min-aspect-ratio:1/1){.botp{padding:6px 8px;gap:4px}.botrow{padding:3px 4px}.botpal .btn{min-height:42px;grid-auto-flow:column;align-items:center;justify-content:center;font-size:12.5px;gap:3px;border-radius:13px}.botpal svg{width:17px;height:17px}.botpal .bothand{font-size:15px}.botpal .big3{font-size:15px}.botrun .btn{min-height:40px;font-size:15px}.botc,.botslot{width:38px;height:36px}.botrow .botname{min-height:36px;width:50px;font-size:13px}}`;
const dress = () => { if (document.getElementById('botcss')) return; const e = document.createElement('style'); e.id = 'botcss'; e.textContent = css; document.head.append(e); };

/* 일 목록 그림: 타일 길 위의 로봇과 화살표 */
G.P.job_bot = arg => {
  const g = group(...[[-.34, .3], [0, .3], [.34, .3], [.34, -.04]].map(([x, z], i) => box(.31, .1, .31, i % 2 ? '#ffe3a0' : '#fff6de', x, -.38, z, .04)), ...[[0, .3, -1.57], [.34, .3, 0]].map(([x, z, r]) => { const a = group(rot(puffy([[0, .1], [.09, -.01], [.035, -.01], [.035, -.1], [-.035, -.1], [-.035, -.01], [-.09, -.01]], .02, '#4c9fd8', 0, 0, 0, .01), -1.57)); a.rotation.y = r; return at(a, x, -.31, z); }));
  const r = G.P.robot(); r.scale.setScalar(.72); r.position.set(-.16, .1, -.06); g.add(r); const t = G.P[arg && arg !== 'robot' && G.P[arg] ? arg : 'star'](); t.scale.multiplyScalar(.34); t.position.set(.36, -.13, -.04); g.add(t); return g;
};
/* 별빛 마을의 두 일은 놀이가 달라서 배울 말도 다르게 붙인다. */
const LEARN3 = { 3: [$t('자동화'), $t('되풀이되는 일을 기계에 맡기는 거예요. 사람은 새 물건을 생각하는 데 시간을 더 쓸 수 있어요.')], 4: [$t('업무 효율'), $t('같은 결과를 더 적은 힘과 시간으로 내는 거예요. 잘 만든 순서는 저장해 두고 다시 써요.')] };
G.GAMES.forEach(m => { if (m.base === 'bot' && m.town === 3) m.learn = LEARN3[m.kind]; });

G.PLAY.bot = {
  how: [['🃏', $t('카드를 눌러 로봇이 할 일을 차례로 놓아요')], ['▶️', $t('‘실행’을 누르면 로봇이 카드대로 움직여요')], ['🔧', $t('틀린 카드를 알려 주면 그 카드만 바꿔서 다시 해요')]],
  keys: $t('↑ 앞으로 · ← → 돌기 · 스페이스 집기 · 엔터 실행 · 백스페이스 지우기'), tip: $t('왼쪽과 오른쪽은 로봇이 바라보는 쪽에서 생각해요. 로봇 발 앞의 화살표를 보세요.'),
  time: 0,
  learn: [[$t('순서'), $t('일을 차례대로 하는 거예요.')], [$t('알고리즘'), $t('일을 끝내는 순서를 하나하나 정해 놓은 거예요. 틀린 곳을 찾아 고치는 일은 ‘디버깅’이라고 해요.')], [$t('디버깅'), $t('틀린 곳을 찾아 고치는 일이에요.')], null],
  setup(g) {
    dress(); const T = g.meta.town || 0, key = T < 3 ? 'beach' : g.meta.kind === 3 ? 'wood' : 'home', Q = THEME[key], reps = Q.reps, live = SCENE[key](g);
    const maps = MAPS[key].map(l => { const r = pick(l); return read(g.portrait && r.length === 1 ? upright(r[0]) : Math.random() < .5 ? flip(r) : r); }), n = maps.length, notes = [], qs = [];
    const bot = G.staff(4), stack = new THREE.Group(); bot.root.scale.setScalar(BIG); stack.position.y = 2; stack.scale.setScalar(.95); bot.root.add(stack);
    const arrow = rot(puffy([[0, .34], [.3, -.02], [.12, -.02], [.12, -.3], [-.12, -.3], [-.12, -.02], [-.3, -.02]], .06, '#ff7f5e', 0, .08, 1.05, .03), 1.57, 0, 0); arrow.scale.y = 1; bot.root.add(arrow); g.scene.add(bot.root);
    g.boss.root.scale.setScalar(.95); g.scene.add(g.boss.root);
    let k = 0, m, best, board = null, items = [], state = 'edit', s, main = [], body = [], row = 'main', sel = null, prog = [], pc = 0, wait = 0, fast = false, fails = 0, hints = 0, fixed = '', top = 0, bad = null, cap = 7, moving = 0, spin = 0, prize = null;
    const X = i => (i % m.W - (m.W - 1) / 2) * S, Z = i => (Math.floor(i / m.W) - (m.H - 1) / 2) * S, list = r => r === 'body' ? body : main, count = () => [...main, ...body].filter(c => c !== '?').length;

    /* 말풍선과 조작 판 사이 빈 곳에 판이 꽉 차도록 카메라를 맞춘다. */
    let seen = '';
    const aim = () => {
      const w = innerWidth, h = innerHeight, c = document.querySelector('#game .gctl').getBoundingClientRect(), side = c.left > w * .3, topY = G.lowWide() ? 128 : 176, x1 = side ? c.left : w, y1 = side ? h - 8 : c.top - 6;
      const R = { x: [-1 + 20 / w, x1 / w * 2 - 1 - 20 / w], y: [1 - y1 / h * 2, 1 - topY / h * 2] }, a = .98, dir = [0, Math.sin(a), Math.cos(a)], up = [0, Math.cos(a), -Math.sin(a)], cam = g.cam, v = new THREE.Vector3(), hw = m.W * S / 2 + .25, hd = m.H * S / 2 + .2; let t = [0, 0, 0], d = 14;
      cam.aspect = w / h; cam.updateProjectionMatrix(); const tan = Math.tan(cam.fov * Math.PI / 360);
      for (let i = 0; i < 24; i++) {
        cam.position.set(t[0] + dir[0] * d, t[1] + dir[1] * d, t[2] + dir[2] * d); cam.lookAt(...t); cam.updateMatrixWorld(); const px = [], py = [];
        for (const x of [-hw, hw]) for (const z of [-hd, hd]) for (const y of [-.2, z < 0 ? 1.3 : .2]) { v.set(x, y, z).project(cam); px.push(v.x); py.push(v.y); }
        const bx = [Math.min(...px), Math.max(...px)], by = [Math.min(...py), Math.max(...py)], big = Math.max((bx[1] - bx[0]) / (R.x[1] - R.x[0]), (by[1] - by[0]) / (R.y[1] - R.y[0]));
        d = clamp(d * lerp(1, big, .7), 9, 60); const sx = (bx[0] + bx[1] - R.x[0] - R.x[1]) / 2 * d * tan * cam.aspect, sy = (by[0] + by[1] - R.y[0] - R.y[1]) / 2 * d * tan; t = [t[0] + sx, t[1] + up[1] * sy, t[2] + up[2] * sy];
      }
      g.view(...t.map((q, i) => q + dir[i] * d), ...t, .01);
    };

    const home = () => { s = { ...m.start }; bot.root.position.set(X(s.i), 0, Z(s.i)); bot.root.rotation.y = spin = FACE[s.d]; stack.clear(); items.forEach(it => { it.o.position.set(X(it.i), .5, Z(it.i)); it.o.scale.setScalar(1.2); it.o.rotation.y = 0; if (it.o.parent !== board) board.add(it.o); it.on = true; }); };
    const load = () => {
      if (board) { stack.clear(); g.scene.remove(board); G.dispose(board); } if (prize) { g.scene.remove(prize); G.dispose(prize); prize = null; }
      m = maps[k]; best = solve(m, reps, 7 + (reps.length ? 0 : 7)); cap = reps.length ? 7 : Math.min(14, best.cost + 3); board = new THREE.Group(); const still = new THREE.Group(); m.block = {}; const kinds = G.shuffle(Q.blocks), goods = G.shuffle(Q.items); let b = 0;
      m.cell.forEach((c, i) => { if (c === ' ') return; const x = X(i), z = Z(i), odd = (i % m.W + Math.floor(i / m.W)) % 2; still.add(box(S - .07, .34, S - .07, Q.edge, x, -.24, z, .1), box(S - .09, .14, S - .09, c === 'G' ? '#a9e2b4' : Q.tile[odd], x, -.07, z, .07));
        if (c === '#') { const t = kinds[b++ % kinds.length], o = t[1](); o.position.set(x, 0, z); m.block[i] = t[0]; still.add(o); }
        if (c === 'G') { const o = Q.goal(); o.position.set(x, 0, z - .42); o.scale.setScalar(.86); still.add(o); }
        if (i === m.start.i) still.add(at(tor(.52, .05, '#ff9d7a', 0, 0, 0).rotateX(1.57), x, .02, z)); });
      G.bake(still); board.add(still);
      items = m.items.map((i, j) => { const t = goods[j % goods.length], o = t[1](), ring = at(tor(.5, .045, '#ffcf45', 0, 0, 0).rotateX(1.57), X(i), .02, Z(i)); board.add(ring); return { i, name: t[0], o, ring, on: true }; });
      g.scene.add(board); g.boss.root.position.set(-(m.W / 2 + .75) * S, -.2, -m.H / 2 * S + .6); g.boss.root.rotation.y = .7;
      main = []; body = []; row = 'main'; sel = null; bad = null; fails = 0; hints = 0; fixed = ''; top = 0; state = 'edit'; home(); G.pop(bot.root, BIG); brief(); draw(); aim();
    };
    const brief = () => g.say(k === 0 && reps.length ? $t`되풀이할 카드는 <b>묶음</b>에 한 번만 넣어요.<br>위 줄에는 <b>${key === 'wood' ? $t('반복') : $t('묶음')} 카드</b>를 놓아요.` : $t`<b>${k + 1}/${n}</b> ${Q.thing} ${m.items.length}개를 집고<br>${Q.goalIc} <b>${Q.goalName}</b>까지 보내 주세요`);

    /* ── 카드 놓기 ── */
    const repName = c => key === 'wood' ? $t`${c}번 반복` : c === '1' ? $t('묶음') : $t`묶음 ×${c}`, name = c => CARD[c]?.[1] || repName(c), face = c => CARD[c]?.[0] || `×${c}`;
    const chip = (c, i, r) => `<button class="botc bot${c === '?' ? 'q' : c} ${sel && sel[0] === r && sel[1] === i ? 'sel' : ''} ${bad && (r === 'body' ? bad.b : bad.a) === i ? 'bad' : ''}" data-chip="${r}${i}" aria-label="${$t`${r === 'body' ? `${$t('묶음')} ` : ''}${i + 1}번 ${name(c)}`}">${face(c)}<s>${i + 1}</s></button>`;
    const line = (r, max, label) => `<div class="botrow ${reps.length && row === r && state === 'edit' ? 'on' : ''}" data-row="${r}">${label ? `<button class="botname" data-line="${r}">${label}</button>` : ''}${list(r).map((c, i) => chip(c, i, r)).join('')}${Array.from({ length: Math.max(0, max - list(r).length) }, () => `<button class="botslot" data-line="${r}" aria-label="${$t('빈칸')}" tabindex="-1"></button>`).join('')}</div>`;
    const draw = () => {
      const pal = ['F', 'L', 'R', 'P', ...reps].map(c => `<button class="btn bot${c}" data-card="${c}">${CARD[c] ? CARD[c][0] : `<span class="big3">×${c}</span>`}<span>${CARD[c] ? reps.length ? CARD[c][1].replace(` ${$t('돌기')}`, '') : CARD[c][1] : key === 'wood' ? $t('반복') : $t('묶음')}</span></button>`).join('');
      const tools = state === 'run' ? `<button class="btn" data-do="stop">${$t('■ 멈추기')}</button><button class="btn ${fast ? 'on' : ''}" data-do="fast">⏩ ${fast ? $t('천천히') : $t('빨리')}</button>`
        : state === 'win' ? `${count() > best.cost ? `<button class="btn" data-do="again">${$t('✂️ 더 짧게')}</button>` : ''}<button class="btn primary" data-do="next">${k < n - 1 ? $t('다음 길로') : $t('일 마치기')}</button>`
        : sel ? `<button class="btn" data-do="left" aria-label="${$t('앞 차례로 옮기기')}">◀</button><button class="btn" data-do="right" aria-label="${$t('뒤 차례로 옮기기')}">▶</button><button class="btn" data-do="gap">${$t('➕ 끼우기')}</button><button class="btn" data-do="cut">${$t('🗑️ 빼기')}</button>`
        : `${fails > 3 ? `<button class="btn" data-do="skip">${$t('건너뛰기')}</button>` : count() ? `<button class="btn" data-do="clear" aria-label="${$t('카드 모두 지우기')}">${$t('↺ 비우기')}</button>` : ''}${fails > 1 && !hints ? `<button class="btn" data-do="hint">${$t('💡 힌트')}</button>` : ''}<button class="btn primary" data-do="run" ${count() ? '' : 'disabled'}>${$t('▶ 실행')}</button>`;
      const el = g.controls(`<div class="lpanel botp">${line('main', cap, reps.length ? $t('차례') : '')}${reps.length ? line('body', BODY_MAX, $t('📦 묶음')) : ''}${state === 'edit' ? `<div class="botpal">${pal}</div>` : ''}<div class="botrun">${tools}</div></div>`, 'choices lside');
      el.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => choose(b.dataset.chip.slice(0, 4), +b.dataset.chip.slice(4))); el.querySelectorAll('[data-line]').forEach(b => b.onclick = () => setRow(b.dataset.line)); el.querySelectorAll('[data-card]').forEach(b => b.onclick = () => put(b.dataset.card)); el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => DO[b.dataset.do]());
    };
    const full = () => { G.sfx('bad'); g.float($t('칸이 꽉 찼어요'), 0, .8, 0, 'bad'); };
    const setRow = r => { if (state !== 'edit' || !reps.length) return; row = r; sel = null; G.sfx('tap'); draw(); };
    const choose = (r, i) => { if (state !== 'edit' || !list(r)[i]) return; const same = sel && sel[0] === r && sel[1] === i; sel = same ? null : [r, i]; row = r; bad = null; G.sfx('tap'); draw(); if (sel) g.say($t('새 카드를 누르면 <b>그 자리가 바뀌어요</b>')); else brief(); };
    /* 카드를 고른 상태면 그 카드를 바꾸고, 아니면 줄 끝에 놓는다. 반복 카드는 늘 위 줄에 간다. */
    const put = c => {
      if (state !== 'edit') return; const rep = /\d/.test(c); if (rep && !reps.includes(c)) return;
      if (sel && !(rep && sel[0] === 'body')) { list(sel[0])[sel[1]] = c; sel = null; brief(); }
      else { const r = rep ? 'main' : row; if (list(r).length >= (r === 'body' ? BODY_MAX : cap)) return full(); list(r).push(c); sel = null; if (rep && !body.length) { row = 'body'; g.say($t('이제 <b>묶음</b>에 넣을 카드를 골라요')); } }
      bad = null; G.sfx('tap'); draw();
    };
    const DO = {
      left: () => shift(-1), right: () => shift(1),
      gap() { if (!sel) return; const [r, i] = sel; if (list(r).length >= (r === 'body' ? BODY_MAX : cap)) return full(); list(r).splice(i, 0, '?'); G.sfx('tap'); draw(); g.say($t('빈칸에 넣을 카드를 아래에서 골라요')); },
      cut() { if (!sel) return; list(sel[0]).splice(sel[1], 1); sel = null; G.sfx('paper'); brief(); draw(); },
      clear() { if (state !== 'edit') return; main = []; body = []; row = 'main'; sel = bad = null; G.sfx('paper'); brief(); draw(); },
      hint() { if (hints || state !== 'edit') return; hints = 1; G.sfx('open'); trail(); g.say($t('노란 화살표를 따라가면 돼요. 발자국을 카드로 바꿔 봐요')); draw(); },
      run() { start(); }, stop() { if (state !== 'run') return; state = 'edit'; home(); brief(); draw(); }, fast() { fast = !fast; G.sfx('tap'); draw(); mark(); },
      again() { if (state !== 'win') return; state = 'edit'; if (prize) { g.scene.remove(prize); G.dispose(prize); prize = null; } home(); G.sfx('tap'); g.say($t`카드 <b>${best.cost}장</b>으로도 할 수 있어요.<br>줄일 곳을 찾아봐요`); draw(); },
      next() { if (state !== 'win') return; const extra = top; notes.push(note(extra)); if (++k >= n) { k = n - 1; state = 'end'; g.finish(); } else load(); },
      skip() { if (fails < 4 || state !== 'edit') return; qs[k] = Math.max(qs[k] || 0, .15); notes.push(qs[k] > .15 ? note(top) : { ok: false, t: $t`${k + 1}번 길은 아직 풀지 못했어요`, y: $t('긴 길은 두 칸씩 나누어 실행해 보면 틀린 곳을 찾기 쉬워요.') }); G.sfx('tap'); if (++k >= n) { k = n - 1; state = 'end'; g.finish(); } else load(); }
    };
    const shift = d => { if (!sel) return; const [r, i] = sel, a = list(r), j = i + d; if (j < 0 || j >= a.length) return G.sfx('bad'); [a[i], a[j]] = [a[j], a[i]]; sel = [r, j]; G.sfx('tap'); draw(); };
    const note = cards => { const extra = cards - best.cost; return { ok: fails < 2 && extra <= 1, t: $t`${k + 1}번 길: 카드 <b>${cards}장</b>${extra > 0 ? $t`, 가장 짧은 답은 ${best.cost}장` : $t(', 가장 짧은 답!')}${fails ? ` ${$t`· 고친 횟수 ${fails}번`}` : ` ${$t('· 한 번에 성공')}`}`, y: extra > 1 ? reps.length ? $t('같은 카드가 되풀이되는 곳을 묶음으로 바꾸면 훨씬 짧아져요.') : $t('돌아가는 길이나 필요 없이 도는 카드가 있었어요.') : fails ? $t`처음에는 ${fixed} 틀린 카드만 찾아 고쳐서 끝냈어요.` : $t('실행하기 전에 로봇이 갈 길을 머릿속으로 그려 보았어요.') }; };

    /* ── 실행 ── */
    const where = p => p.b >= 0 ? $t`묶음 ${p.b + 1}번` : $t`${p.a + 1}번`;
    const start = () => {
      if (state !== 'edit') return; main = main.filter(c => c !== '?'); body = body.filter(c => c !== '?'); sel = bad = null; if (!main.length) { if (body.length) { G.sfx('bad'); g.say($t`묶음은 <b>${repName(reps[0])}</b> 카드로 불러야 움직여요.<br>위 줄에 놓아 주세요`); row = 'main'; } return draw(); }
      if (main.some(c => +c) && !body.length) { G.sfx('bad'); g.say($t('<b>묶음</b>이 비어 있어요.<br>되풀이할 카드를 먼저 넣어 주세요')); row = 'body'; return draw(); }
      prog = main.flatMap((c, a) => +c ? Array.from({ length: +c }, () => body.map((x, b) => ({ c: x, a, b }))).flat() : [{ c, a, b: -1 }]); pc = 0; wait = .25; state = 'run'; home(); G.sfx('beep'); g.say($t`🤖 카드 ${main.length + body.length}장을 차례로 해 볼게요!`); draw();
    };
    const mark = (cls = 'now') => { document.querySelectorAll('#game .botc').forEach(e => e.classList.remove('now', 'bad')); const p = prog[pc]; if (!p) return; for (const q of ['main' + p.a, p.b >= 0 ? 'body' + p.b : '']) if (q) document.querySelector(`#game [data-chip="${q}"]`)?.classList.add(cls); };
    const act = () => {
      const p = prog[pc]; if (!p) return fail(null); mark(); const to = step(m, s, p.c), dur = fast ? .15 : .36; wait = dur + (fast ? .03 : .1); if (!to) return fail(p);
      if (p.c === 'F') { const a = [X(s.i), Z(s.i)], b = [X(to.i), Z(to.i)]; moving = dur; G.sfx('step'); G.tween(dur, q => { bot.root.position.x = lerp(a[0], b[0], q); bot.root.position.z = lerp(a[1], b[1], q); }, 'inout'); }
      if (p.c === 'L' || p.c === 'R') { const a = spin; spin += p.c === 'L' ? Math.PI / 2 : -Math.PI / 2; const b = spin; G.sfx('tick'); G.tween(dur, q => bot.root.rotation.y = lerp(a, b, q), 'back'); }
      if (p.c === 'P') { const it = items[m.items.indexOf(s.i)], j = stack.children.length; it.on = false; bot.act('cheer', .5); G.sfx('good', { rate: 1 + j * .12 }); g.fx.burst(X(s.i), 1, Z(s.i), ['#ffcf45', '#fff'], 8, 2); stack.attach(it.o); const a = it.o.position.clone(); G.tween(dur, q => { it.o.position.set(lerp(a.x, 0, q), lerp(a.y, .1 + j * .46, q) + Math.sin(q * 3.14) * .8, lerp(a.z, 0, q)); }, 'out'); }
      s = to; pc++; if (done(m, s)) { state = 'arrive'; G.tween(wait + .05, () => {}, 'lin', win); }
    };
    const fail = p => {
      fails++; state = 'oops'; const it = p && m.items.indexOf(s.i), end = prog[prog.length - 1]; let why, short;
      if (!p) { const left = items.filter(q => q.on); why = left.length ? $t`카드가 끝났는데 <b>${Q.thing} ${left.length}개</b>가 남았어요` : $t`카드가 끝났는데 <b>${Q.goalName}</b>까지 못 갔어요`; short = left.length ? $t('집기를 빠뜨려서') : $t('카드가 모자라서'); bad = null; }
      else if (p.c === 'P') { why = $t`<b>${where(p)} 집기</b>: ${it >= 0 ? $t('이미 집은 물건이에요') : $t('발밑에 물건이 없어요')}`; short = $t('집는 차례가 어긋나서'); g.miss($t('집을 게 없어요'), X(s.i), 1.6, Z(s.i)); }
      else { const i = ahead(m, s), w = m.block[i]; why = $t`<b>${where(p)} 앞으로</b>: ${w ? $t`${w}에 부딪혔어요` : $t('길 밖으로 나가요')}`; short = w ? $t`${w}에 부딪혀서` : $t('길 밖으로 나가서'); g.miss($t('쿵!'), X(s.i), 1.8, Z(s.i)); G.sfx('thud'); g.shake(.14); const a = bot.root.position.clone(); G.tween(.3, q => { const b = Math.sin(q * 3.14) * .42; bot.root.position.set(a.x + DX[s.d] * b, 0, a.z + DY[s.d] * b); }, 'lin'); }
      if (!p) { G.sfx('bad'); g.float($t('아직이에요'), X(s.i), 1.8, Z(s.i), 'bad'); } if (p) { bad = p; mark('bad'); }
      if (!fixed) fixed = short + ` ${$t('멈췄어요.')}`; bot.act('sad', 1.4); bot.mood('sad', 1.4); g.boss.act('think', 1.4);
      let more = $t('카드는 그대로 있어요. 틀린 곳만 바꿔요'); if (fails > 1) { const w = stray(); if (w) more = $t`🔎 <b>${where(w)} ${name(w.c)}</b>부터 살펴봐요`; else if (!p) more = $t`🔎 ${where(end)} 다음에 카드를 더 놓아요`; } g.say(`${why}<br>${more}`); wait = 1; mood();
    };
    const mood = () => { if (qs[k] === undefined && fails >= 4) g.boss.act('wave', 1.2); };
    /* 남은 길이 줄지 않은 첫 카드: 부딪힌 카드보다 앞에서 이미 틀린 때가 많다. */
    const stray = () => { let q = { ...m.start }, d = solve(m, [], 40, q).cost; for (const p of prog) { const t = step(m, q, p.c); if (!t) return p; if (done(m, t)) return null; const e = solve(m, [], 40, t)?.cost ?? 99; if (e >= d) return p; q = t; d = e; } return null; };
    const trail = () => { let q = { ...m.start }; for (const c of solve(m).main) { const t = step(m, q, c); if (c === 'F') { const o = group(rot(puffy([[0, .24], [.22, -.04], [.09, -.04], [.09, -.2], [-.09, -.2], [-.09, -.04], [-.22, -.04]], .05, G.mat('#ffc21e', { emissive: '#ffae00', emissiveIntensity: .4 }), 0, 0, 0, .02), 1.57)); o.rotation.y = FACE[q.d]; o.position.set((X(q.i) + X(t.i)) / 2, .1, (Z(q.i) + Z(t.i)) / 2); board.add(o); G.pop(o); } q = t; } };
    const win = () => {
      const c = main.length + body.length, extra = Math.max(0, c - best.cost), q = Math.max(.35, 1 - .1 * Math.min(4, fails) - .06 * Math.min(5, extra) - .12 * hints); qs[k] = Math.max(qs[k] || 0, q); top = top ? Math.min(top, c) : c; state = 'win'; bad = null;
      const x = X(m.goal), z = Z(m.goal); [...stack.children].forEach((o, i) => { board.attach(o); const a = o.position.clone(); G.tween(.4 + i * .1, v => { o.position.set(lerp(a.x, x, v), lerp(a.y, .75, v) + Math.sin(v * 3.14) * 1.1, lerp(a.z, z - .42, v)); o.scale.setScalar(lerp(.6, .35, v)); }, 'inout', () => { G.sfx('thud'); if (Q.make) o.scale.setScalar(.001); }); });
      if (Q.make) { prize = prop(Q.make[k % 4]); prize.position.set(x, 1.05, z - .42); prize.scale.setScalar(.001); g.scene.add(prize); const p = prize; G.tween(.6, () => {}, 'lin', () => { if (p === prize) { G.pop(p, .8); g.fx.burst(x, 1.2, z, ['#ffcf45', '#e2a86a', '#fff'], 20, 3.4); } }); }
      bot.root.rotation.y = 0; spin = 0; bot.act('cheer', 2.4); bot.mood('happy', 2.6); g.boss.act('cheer', 2); g.hit(extra ? $t('성공!') : $t('완벽해요!'), x, 2, z); g.fx.burst(x, 1.4, z, ['#ffcf45', '#ff8f7a', '#7fd1c0', '#fff'], 28, 4.2);
      g.say(extra ? $t`성공! 카드 <b>${c}장</b>을 썼어요.<br>${best.cost}장으로 줄일 수도 있어요` : $t`완벽해요! 카드 <b>${c}장</b>이 가장 짧은 답이에요.${Q.make ? `<br>${$t('새 가구도 완성!')}` : ''}`); draw();
    };
    load();
    return {
      update(dt) {
        const z = `${innerWidth},${innerHeight},${Math.round((document.querySelector('#game .gctl')?.offsetHeight || 0) / 24)}`; if (state === 'edit' && z !== seen && !sel) { seen = z; aim(); }
        moving = Math.max(0, moving - dt); bot.update(dt, moving > 0 ? 3 : 0); g.boss.update(dt, 0); live?.(dt); items.forEach((it, i) => { it.ring.visible = it.on; if (it.on) { it.o.rotation.y = Math.sin(g.t * 1.3 + i) * .6; it.o.position.y = .5 + Math.sin(g.t * 2.6 + i) * .07; } }); if (prize) prize.rotation.y += dt;
        if (state === 'run' && (wait -= dt) <= 0) act(); else if (state === 'oops' && (wait -= dt) <= 0) { state = 'edit'; const keep = bad; home(); G.pop(bot.root, BIG); bad = keep; draw(); }
      },
      key(c) {
        const map = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R', ' ': 'P' }; if (c === 'Enter') return state === 'win' ? DO.next() : start(); if (state !== 'edit') return;
        if (map[c]) return put(map[c]); if (/^[1-3]$/.test(c)) return put(c); if (c === 'ArrowDown' || c === 'Tab') return setRow(row === 'main' ? 'body' : 'main');
        if (c === 'Backspace' || c === 'Delete') { if (!sel && list(row).length) sel = [row, list(row).length - 1]; return DO.cut(); } if (c === '[' || c === ']') { const a = list(row); if (a.length) { const i = sel ? (sel[1] + (c === '[' ? -1 : 1) + a.length) % a.length : a.length - 1; sel = null; choose(row, i); } }
      },
      perf: () => .2 + .9 * qs.reduce((a, b) => a + (b || 0), 0) / n, status: () => $t`${Q.ic} ${Math.min(n, k + 1)}/${n}　🃏 ${count()}장`,
      detail: () => $t`로봇이 배운 길 ${qs.filter(q => q > .2).length}/${n}`, notes: () => notes,
      bot() { if (state === 'win') return DO.next(); if (state !== 'edit') return; const b = best; if (body.length < b.body.length) { if (row !== 'body') return setRow('body'); return put(b.body[body.length]); } if (main.length < b.main.length) { if (row !== 'main') return setRow('main'); return put(b.main[main.length]); } start(); }
    };
  }
};
})();
