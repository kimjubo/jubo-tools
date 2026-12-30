/* 배달 길 그리기: 가게에서 모든 집까지 선 하나로 잇는다. 기름은 정해져 있고, 짧은 길일수록 배송비가 준다.
   길은 바둑판 모양 마을이고 한 칸에 기름 1칸이 든다. 가장 짧은 길은 미리 정확히 셈해 두고 다 달린 뒤에 견준다.
   파도 마을은 길만 고르고, 단풍 마을은 기름이 2칸 드는 오르막과 막힌 길이, 별빛 마을은 일방통행과 '먼저' 갈 집이 더해진다. */
'use strict';
(() => {
const { box, sph, cyl, cone, tor, puffy } = G.lp, { rot, group, at, rand, pick, clamp, damp } = G;

/* a × b: 짧은 쪽과 긴 쪽 갈림길 수. slack: 가장 짧은 길보다 더 주는 기름의 비율 */
const TOWN = [null,
  { a: 4, b: 5, homes: [3, 4, 4, 5], slack: .45, cut: 5, steep: 0, block: 0, oneway: 0, first: false },
  { a: 4, b: 6, homes: [4, 4, 5, 5], slack: .35, cut: 4, steep: 7, block: 3, oneway: 0, first: false },
  { a: 5, b: 6, homes: [4, 5, 5, 6], slack: .3, cut: 6, steep: 0, block: 2, oneway: 9, first: true }];
const MAPS = 4, OIL = 500, BASE = 6000; /* 기름 한 칸 값과 차 한 대를 쓰는 값(원) */
const won = n => $t.small(Math.round(n));

/* ── 지도 만들기 ── */
/* 한 길을 한 번만 지나는 가장 짧은 길. 남은 집을 도는 최소 기름을 먼저 표로 구해 두고, 그보다 짧을 수 없는 갈래는 버린다. */
const solve = m => {
  const n = m.N, K = m.homes.length, D = Array.from({ length: n }, (_, i) => { const d = Array(n).fill(1e9); d[i] = 0; return d; }); m.adj.forEach((l, i) => l.forEach(e => { if (e.ok) D[i][e.to] = e.cost; }));
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (D[i][k] < 1e9) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
  const H = Array.from({ length: 1 << K }, () => Array(K).fill(0)); for (let s = 1; s < 1 << K; s++) for (let h = 0; h < K; h++) { let b = 1e9; for (let q = 0; q < K; q++) if (s >> q & 1) b = Math.min(b, D[m.homes[h]][m.homes[q]] + H[s & ~(1 << q)][q]); H[s][h] = b; }
  const low = (v, s) => { if (!s) return 0; let b = 1e9; for (let q = 0; q < K; q++) if (s >> q & 1 && !(m.first && s & 1 && q)) b = Math.min(b, D[v][m.homes[q]] + H[s & ~(1 << q)][q]); return b; };
  const all = (1 << K) - 1, seen = Array(n).fill(false), path = [m.shop]; let work = 0; seen[m.shop] = true;
  const go = (v, s, left) => { if (!s) return true; if (++work > 30000) return false; for (const e of m.adj[v]) { if (!e.ok || seen[e.to] || e.cost > left) continue; const h = m.homes.indexOf(e.to); if (h > 0 && m.first && s & 1) continue; const t = h < 0 ? s : s & ~(1 << h); if (e.cost + low(e.to, t) > left) continue; seen[e.to] = true; path.push(e.to); if (go(e.to, t, left - e.cost)) return true; path.pop(); seen[e.to] = false; } return false; };
  const h0 = low(m.shop, all); if (h0 >= 1e9) return null; for (let L = h0; L <= h0 + 7; L++) { if (go(m.shop, all, L)) { /* 가까운 집부터 가는 길과 다르면 생각할 거리가 있는 지도다 */ let v = m.shop, s = all, near = 0; while (s) { let q = -1; for (let i = 0; i < K; i++) if (s >> i & 1 && !(m.first && s & 1 && i) && (q < 0 || D[v][m.homes[i]] < D[v][m.homes[q]])) q = i; near += D[v][m.homes[q]]; v = m.homes[q]; s &= ~(1 << q); } return { path: [...path], len: L, near }; } if (work > 30000) return null; } return null;
};
const draw = (o, no) => {
  const K = o.homes[no], N = o.a * o.b, id = (i, j) => i * o.b + j; let keep = null;
  for (let t = 0; t < 400; t++) {
    const edges = []; for (let i = 0; i < o.a; i++) for (let j = 0; j < o.b; j++) { if (j < o.b - 1) edges.push({ a: id(i, j), b: id(i, j + 1) }); if (i < o.a - 1) edges.push({ a: id(i, j), b: id(i + 1, j) }); }
    /* 길 몇 개를 지운다. 막다른 골목이 많아지지 않게 갈림길마다 두 길은 남긴다. */
    const deg = Array(N).fill(0); edges.forEach(e => { deg[e.a]++; deg[e.b]++; }); let gone = 0; for (const e of G.shuffle(edges)) { if (gone >= o.cut) break; if (deg[e.a] > 2 && deg[e.b] > 2) { deg[e.a]--; deg[e.b]--; e.gone = true; gone++; } }
    const road = G.shuffle(edges.filter(e => !e.gone)); let k = 0; road.slice(0, o.steep).forEach(e => e.steep = true); k = o.steep; for (const e of road.slice(k)) { if ((e2 => e2 >= o.block)(road.filter(x => x.block).length)) break; if (deg[e.a] > 2 && deg[e.b] > 2) { deg[e.a]--; deg[e.b]--; e.block = true; } }
    road.filter(e => !e.block && !e.steep).slice(0, o.oneway).forEach(e => { e.one = true; if (Math.random() < .5) [e.a, e.b] = [e.b, e.a]; });
    const adj = Array.from({ length: N }, () => []); road.forEach(e => { const cost = e.steep ? 2 : 1; adj[e.a].push({ to: e.b, e, cost, ok: !e.block }); adj[e.b].push({ to: e.a, e, cost, ok: !e.block && !e.one }); });
    const ij = v => [Math.floor(v / o.b), v % o.b], far = (p, q) => { const [a, b] = ij(p), [c, d] = ij(q); return Math.abs(a - c) + Math.abs(b - d); }, rim = [...Array(N).keys()].filter(v => { const [i, j] = ij(v); return i === 0 || j === 0 || i === o.a - 1 || j === o.b - 1; }), shop = pick(rim), homes = [];
    for (const v of G.shuffle([...Array(N).keys()])) if (homes.length < K && far(v, shop) > 1 && homes.every(h => far(h, v) > 1)) homes.push(v); if (homes.length < K) continue;
    const m = { N, a: o.a, b: o.b, edges: road, adj, shop, homes, first: o.first && no > 0, ij }; m.best = solve(m); if (!m.best) continue;
    m.limit = m.best.len + Math.max(3, Math.round(m.best.len * o.slack)); keep = m; const used = m.best.path.length;
    if (m.best.len < K + 2 + no || t < 300 && m.best.len > 5 + K * 2) continue; if (o.oneway && !m.best.path.some((v, i) => i && m.adj[m.best.path[i - 1]].find(e => e.to === v).e.one)) continue; if (no > 0 && t < 250 && m.best.near <= m.best.len) continue; if (used > 3) return m;
  }
  return keep;
};

/* ── 모형 ── */
/* 글자 팻말: 늘 화면을 본다 */
const tag = (text, bg, fg = '#fff', w = .62) => { const t = G.canvas(192, 80, x => { x.fillStyle = '#fff'; G.rr(x, 2, 2, 188, 76, 36); x.fill(); x.fillStyle = bg; G.rr(x, 8, 8, 176, 64, 30); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `44px ${G.FONT}`; x.fillText(text, 96, 43, 156); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(w, w * 80 / 192, 1); s.renderOrder = 9; s.userData.live = true; return s; };
const ROOF = ['#ff8f7a', '#6fb7e8', '#ffc24d', '#8fcf8a', '#b79ae8', '#f59ab5'];
const lit = () => G.mat('#ffe9a0', { emissive: '#ffc64d', emissiveIntensity: .9 }); /* 부를 때 만든다. test.cjs는 화면 없이 이 파일을 읽는다 */
/* 이미 합친 모형을 다시 합치면 색을 잃으니, 일 목록 그림에는 raw로 낱개를 넘긴다 */
const raw = o => o;
const home = (T, i, bake = G.bake) => { const c = ROOF[i % 6], w = T === 3 ? lit() : '#9fdcf5'; return bake(group(box(.4, .32, .36, T === 2 ? '#d9a873' : '#fff6e6', 0, .16, 0, .04), puffy([[-.29, .0], [-.25, -.05], [.25, -.05], [.29, 0], [.05, .24], [-.05, .24]], .42, c, 0, .35, 0, .001), box(.07, .16, .07, '#fff6e6', .13, .52, -.06, .02), box(.1, .18, .03, '#a8693f', -.08, .1, .18, .02), box(.1, .1, .03, w, .1, .18, .18, .02))); };
const store = T => { const c = ['', '#4fa9c9', '#d9793f', '#7d6bc4'][T], g = group(box(.6, .42, .44, '#fff3dc', 0, .21, 0, .05), box(.66, .08, .5, c, 0, .45, 0, .03), box(.14, .24, .03, '#8a5a3c', .16, .13, .225, .02), box(.24, .16, .03, T === 3 ? lit() : '#bdeaff', -.13, .2, .225, .02)); for (let i = 0; i < 6; i++) g.add(rot(box(.11, .03, .2, i % 2 ? '#ffffff' : c, (i - 2.5) * .108, .36, .3, .01), .45)); return G.bake(g); };
const van = (T, bake = G.bake) => { const c = ['', '#ff8f6b', '#ffc24d', '#6fd0c0'][T], g = group(box(.34, .2, .22, '#ffffff', -.05, .18, 0, .04), box(.35, .05, .23, c, -.05, .12, 0, .02), box(.14, .15, .21, c, .18, .14, 0, .04), box(.05, .08, .17, '#cdeeff', .235, .175, 0, .02), sph(.02, '#fff3a8', .25, .09, .07), sph(.02, '#fff3a8', .25, .09, -.07)); [-.14, .15].forEach(x => [-1, 1].forEach(s => g.add(rot(cyl(.055, .055, .05, '#454a5c', x, .05, s * .1), Math.PI / 2)))); return bake(g); };
const TREE = { 1: ['#7fc98a', '#96d681'], 2: ['#f08a4b', '#e5b33f', '#d9604f', '#8fb765'], 3: ['#5f9f8a', '#6fae95'] };
const tree = T => { const c = pick(TREE[T]), s = rand(.8, 1.15); return Math.random() < .5 && T === 2 ? group(cyl(.025, .03, .1, '#8a5a3c', 0, .05, 0, 6), cone(.13 * s, .2 * s, '#5f9f6f', 0, .17, 0, 8), cone(.1 * s, .17 * s, '#74b37f', 0, .27, 0, 8)) : group(cyl(.025, .035, .14, '#8a5a3c', 0, .07, 0, 6), sph(.12 * s, c, 0, .2, 0, 1, 1, 1, 2), sph(.08 * s, c, .08, .16, .03, 1, 1, 1, 1)); };
const deco = T => { const r = Math.random();
  if (T === 2 && r < .4) { const s = rand(.8, 1.25); return group(cone(.2 * s, .36 * s, '#a08a78', 0, .17 * s, 0, 8), cone(.085 * s, .15 * s, '#ffffff', 0, .29 * s, 0, 8), cone(.13 * s, .22 * s, '#b59c88', .17, .1, .06, 7)); }
  if (T === 3 && r < .62) { const h = rand(.28, .62), g = group(box(.3, h, .28, pick(['#7f86bd', '#9a8fc9', '#6f9dc0', '#a592b8']), 0, h / 2, 0, .03), box(.32, .04, .3, '#c9c4ea', 0, h, 0, .01)); for (let y = .1; y < h - .06; y += .13) [-.08, .08].forEach(x => { if (Math.random() < .75) g.add(box(.07, .06, .02, lit(), x, y, .145, .01)); }); return g; }
  if (T === 1 && r < .25) return group(cyl(.012, .012, .3, '#a8693f', 0, .15, 0, 6), cone(.17, .1, pick(['#ff8f7a', '#ffd36b', '#6fc0e8']), 0, .3, 0, 10), cyl(.09, .09, .02, '#ffffff', .12, .03, .08, 12));
  return group(tree(T), at(tree(T), rand(.12, .18), 0, rand(-.14, .14))); };

/* 일 목록 그림: 작은 지도판 위 가게에서 집들로 이어진 길 */
G.P.job_route = arg => { const line = (x0, z0, x1, z1) => box(Math.abs(x1 - x0) + .09, .05, Math.abs(z1 - z0) + .09, '#ff6f52', (x0 + x1) / 2, .0, (z0 + z1) / 2, .02), h = (i, x, z) => { const o = home(1, i, raw); o.scale.setScalar(.5); return at(o, x, -.02, z); }, p = G.P[G.P[arg] ? arg : 'crate'](), v = van(1, raw); p.scale.setScalar(.3); v.scale.setScalar(.95);
  return rot(group(box(1.1, .12, .94, '#fffaf0', 0, -.12, 0, .05), box(1.02, .06, .86, '#a9d98a', 0, -.06, 0, .03), box(.98, .03, .13, '#8d95a8', 0, -.025, .26, .01), box(.13, .03, .8, '#8d95a8', .02, -.025, 0, .01), box(.98, .03, .13, '#8d95a8', 0, -.025, -.24, .01), line(-.36, .26, .02, .26), line(.02, .26, .02, -.24), line(.02, -.24, .4, -.24), h(0, -.3, -.04), h(1, .33, .02), h(2, -.16, -.36), at(v, -.3, .02, .26), at(group(p), .42, .14, -.24)), .55, 0, 0); };

const css = () => { if (document.getElementById('route-style')) return; const s = document.createElement('style'); s.id = 'route-style'; s.textContent = `
.route-fuel{display:inline-flex;align-items:center;gap:8px;font-family:var(--round);white-space:nowrap}.route-fuel i{display:inline-flex;gap:2px}.route-fuel u{width:min(13px,calc((100vw - 210px)/var(--n)));height:18px;border-radius:4px;background:#ff9a4d;text-decoration:none}.route-fuel u.off{background:#eadfc2}.route-fuel.hot u:not(.off){background:#e5563f}.route-fuel+small{display:block;font-size:16px}
.gctl.route-ctl{gap:8px}.gctl.route-ctl .btn{min-width:104px;padding:9px 12px}.gctl.route-ctl.low{left:auto;right:12px;bottom:14px;width:140px;padding:0;flex-direction:column}.route-ctl .ready{animation:route-pop .5s infinite alternate}@keyframes route-pop{to{transform:scale(1.06)}}.gctl.route-ctl .btn:disabled{opacity:.5}
@media(max-height:520px) and (min-aspect-ratio:1/1){.route-fuel+small{display:inline;margin-left:10px;font-size:15px}.route-fuel u{height:14px;width:8px}}`; document.head.append(s); };

G.PLAY.route = {
  how: [['🏪', $t('가게에서 시작해 길을 따라 선을 그어요')], ['🏠', $t('선 하나로 모든 집에 들러요. 되돌아가면 선이 지워져요')], ['⛽', $t('기름이 정해져 있어요. 짧은 길일수록 배송비가 줄어요')]],
  keys: $t('손가락이나 마우스로 긋기 · 방향키로 긋기, 지우기 키로 되돌리기, 스페이스 출발'), tip: $t('가까운 집부터 무조건 가지 말고, 마지막 집까지 어떻게 이어질지 먼저 눈으로 그려 봐요.'), time: [75, 75, 80, 85],
  learn: [null, [$t('배송비'), $t('물건을 손님 집까지 보내는 데 드는 돈이에요. 길이 짧을수록 기름을 덜 써서 배송비가 줄어요.')], [$t('고정비와 변동비'), $t('차를 쓰는 값처럼 늘 같은 돈은 고정비, 기름값처럼 달린 만큼 늘어나는 돈은 변동비예요. 길을 잘 고르면 변동비가 줄어요.')], [$t('경로 최적화'), $t('들를 곳과 지켜야 할 규칙을 모두 따져 가장 좋은 길을 찾는 일이에요. 큰 배송 회사는 매일 컴퓨터로 이 계산을 해요.')]],
  setup(g) {
    css(); const T = clamp(g.meta.town || 1, 1, 3), o = TOWN[T], RULE = [0, $t('가게에서 모든 집까지 선을 한 번에 그어요'), $t('주황 오르막은 기름 2칸, 바위 길은 못 가요'), $t('파란 길은 화살표 쪽으로만 갈 수 있어요')][T], ITEM = [0, 'crate', 'gear', 'cabbage'][T], done = [];
    let m = null, no = 0, board = null, path = [], used = 0, phase = 'draw', size = '', pos = [], scr = [], gap = 60, drag = false, last = null, homes = [], shopO = null, shown = '', ctlKey = '', warnAt = 0, note = '', drive = null, rest = 0, wide = false, best = 0, undoN = 0;
    g.scene.background = new THREE.Color([0, '#bfe8f5', '#ffe3bf', '#4a4f82'][T]); if (T === 3) g.scene.children.forEach(l => { if (l.isLight) l.intensity *= .78; });
    const ink = G.mat('#ff5a3d', { emissive: '#ff5a3d', emissiveIntensity: .35 }), goldM = G.mat('#ffd23f', { emissive: '#ffb400', emissiveIntensity: .6 }), lines = new THREE.Group(), gold = new THREE.Group(); g.scene.add(lines, gold);
    const ring = tor(.17, .035, G.mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .5 }), 0, .16, 0); ring.rotation.x = Math.PI / 2; g.scene.add(ring); const car = van(T); car.scale.setScalar(1.15); g.scene.add(car);
    const dots = Array.from({ length: 4 }, () => { const d = sph(.07, G.mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .5 }), 0, .1, 0, 1, .5, 1); d.castShadow = false; g.scene.add(d); return d; });
    const v3 = new THREE.Vector3(), toPx = (x, y, z) => { v3.set(x, y, z).project(g.cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; };

    /* 넓은 화면은 지도를 옆으로, 세로 화면은 위아래로 길게 놓는다 */
    const place = () => { pos = Array.from({ length: m.N }, (_, v) => { const [i, j] = m.ij(v), a = i - (m.a - 1) / 2, b = j - (m.b - 1) / 2, [u, w] = m.shift[v]; return wide ? { x: b + u, z: a + w } : { x: a + u, z: b + w }; }); };
    const layout = () => { size = innerWidth + 'x' + innerHeight; const X = innerWidth, Y = innerHeight, low = G.lowWide(); wide = X / Y > 1; place(); const bw = (wide ? m.b : m.a) + .15, bh = (wide ? m.a : m.b) + .15, rect = low ? [14, 126, X - 166, Y - 8] : wide ? [40, 178, X - 40, Y - 88] : [8, 176, X - 8, Y - 92], tilt = low ? .82 : wide ? 1.04 : 1.24, sin = Math.sin(tilt), cos = Math.cos(tilt), up = .9;
      let lx = 0, lz = 0, D = 12; for (let k = 0; k < 14; k++) { g.view(lx, D * sin, lz + D * cos, lx, 0, lz, .01); g.cam.updateMatrixWorld(); const c = [[-1, -1, up], [1, -1, up], [-1, 1, 0], [1, 1, 0]].map(([a, b, y]) => toPx(a * bw / 2, y, b * bh / 2)), x0 = Math.min(...c.map(q => q[0])), x1 = Math.max(...c.map(q => q[0])), y0 = Math.min(...c.map(q => q[1])), y1 = Math.max(...c.map(q => q[1])), u = (x1 - x0) / bw; lx += ((x0 + x1) / 2 - (rect[0] + rect[2]) / 2) / u; lz += ((y0 + y1) / 2 - (rect[1] + rect[3]) / 2) / u * 1.1; D *= Math.max((x1 - x0) / (rect[2] - rect[0]), (y1 - y0) / (rect[3] - rect[1])); }
      g.view(lx, D * sin, lz + D * cos, lx, 0, lz, .01); g.cam.updateMatrixWorld(); scr = pos.map(p => toPx(p.x, .08, p.z)); gap = Math.min(...m.edges.map(e => Math.hypot(scr[e.a][0] - scr[e.b][0], scr[e.a][1] - scr[e.b][1]))); build(bw, bh); };
    const strip = (a, b, w, h, y, c, grow = 0) => { const L = Math.hypot(b.x - a.x, b.z - a.z), s = box(L + grow, h, w, c, (a.x + b.x) / 2, y, (a.z + b.z) / 2, .01); s.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); return s; };
    const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k });

    const build = (bw, bh) => {
      if (board) { g.scene.remove(board); G.dispose(board); } board = new THREE.Group(); g.scene.add(board); const s = group(), LAND = [0, '#b7dc8e', '#d3c07a', '#6b74a8'][T], ROAD = [0, '#98a0b2', '#b98f6a', '#454a70'][T], SIDE = [0, '#fff6df', '#efd9b4', '#8f97c9'][T];
      s.add(box(bw + .16, .3, bh + .16, T === 3 ? '#383c66' : '#fffaf0', 0, -.2, 0, .12), box(bw, .12, bh, LAND, 0, -.06, 0, .06));
      s.add(box(60, .1, 60, [0, '#8fd6ec', '#f3cf9f', '#4f5590'][T], 0, -.45, 0, .02));
      if (T === 1) for (let i = 0; i < 46; i++) { const x = rand(-9, 9), z = rand(-7, 7); if (Math.abs(x) > bw / 2 + .3 || Math.abs(z) > bh / 2 + .3) s.add(box(rand(.2, .5), .02, .04, '#d9f5fb', x, -.39, z, .005)); }
      if (T === 1 && wide) [[-1, .4], [1, -.6]].forEach(([k, z]) => s.add(at(rot(group(box(.6, .16, .28, '#ff8f7a', 0, .02, 0, .06), box(.5, .05, .2, '#fff3da', 0, .11, 0, .02), cyl(.02, .02, .55, '#a8693f', 0, .35, 0, 6), rot(puffy([[0, 0], [.32, .04], [0, .42]], .02, '#ffffff', .03, .15, 0, .02), 0, 0, 0)), 0, .5 * k, 0), k * (bw / 2 + 1), -.38, z)));
      if (T === 2 && wide) for (let i = 0; i < 10; i++) { const k = i % 2 ? 1 : -1, t = group(tree(2)); t.scale.setScalar(2.2); s.add(at(t, k * (bw / 2 + rand(.6, 2.4)), -.4, rand(-bh / 2, bh / 2))); }
      if (T === 3) for (let i = 0; i < 60; i++) { const x = rand(-9, 9), z = rand(-6, 6); if (Math.abs(x) > bw / 2 + .2 || Math.abs(z) > bh / 2 + .2) s.add(sph(rand(.02, .05), lit(), x, -.38, z)); }
      m.edges.forEach(e => { const a = pos[e.a], b = pos[e.b]; s.add(strip(a, b, .34, .03, .005, SIDE, .1), strip(a, b, .25, .03, .018, e.steep ? '#ee8a3e' : e.one ? '#4a90e2' : e.block ? '#a59c94' : ROAD, .04));
        const turn = -Math.atan2(b.z - a.z, b.x - a.x);
        if (e.steep) { for (const k of [.32, .5, .68]) { const p = mix(a, b, k); s.add(rot(box(.05, .03, .2, '#ffe0b8', p.x, .03, p.z, .005), 0, turn, 0)); } const p = mix(a, b, .5), h = Math.abs(b.x - a.x) > Math.abs(b.z - a.z); board.add(at(tag($t('기름 2'), '#d9661f', '#fff', .44), p.x + (h ? 0 : 0), .16, p.z)); }
        else if (e.one) for (const k of [.36, .64]) { const p = mix(a, b, k), w = group(rot(box(.17, .03, .055, '#ffffff', 0, 0, .042, .005), 0, .72, 0), rot(box(.17, .03, .055, '#ffffff', 0, 0, -.042, .005), 0, -.72, 0)); w.rotation.y = turn; s.add(at(w, p.x, .036, p.z)); }
        else if (e.block) { const p = mix(a, b, .5); s.add(at(T === 2 ? group(sph(.12, '#9b8f86', -.04, .08, 0, 1.1, .85, 1, 1), sph(.09, '#b0a499', .1, .06, .05, 1, .8, 1, 1), sph(.07, '#857a72', .03, .05, .11, 1, .8, 1, 1)) : rot(group(box(.32, .09, .04, '#ffffff', 0, .16, 0, .01), box(.08, .095, .045, '#e5563f', -.1, .16, 0, .01), box(.08, .095, .045, '#e5563f', .08, .16, 0, .01), box(.03, .2, .06, '#6b7080', -.12, .08, 0, .01), box(.03, .2, .06, '#6b7080', .12, .08, 0, .01)), 0, Math.abs(b.z - a.z) > .5 ? 0 : Math.PI / 2, 0), p.x, .02, p.z)); }
        else { const p = mix(a, b, .5); if (T !== 2) for (const k of [.35, .5, .65]) { const q = mix(a, b, k); s.add(rot(box(.08, .02, .022, '#ffffff', q.x, .028, q.z, .003), 0, turn, 0)); } } });
      pos.forEach((p, v) => { if (m.adj[v].length) s.add(cyl(.17, .17, .03, SIDE, p.x, .006, p.z, 16), cyl(.125, .125, .03, ROAD, p.x, .02, p.z, 16)); });
      /* 집은 길을 가리지 않게 갈림길 뒤쪽 모퉁이에 둔다. 나머지 빈터는 꾸민다. */
      const corner = v => ({ x: pos[v].x + (pos[v].x > bw / 2 - .75 ? -.42 : .42), z: pos[v].z - .4 }), taken = [m.shop, ...m.homes].map(corner); homes = m.homes.map((v, i) => { const h = home(T, i), c = corner(v), r = new THREE.Group(); r.position.set(c.x, 0, c.z); r.add(h); const pad = cyl(.2, .2, .03, ROOF[i % 6], pos[v].x, .03, pos[v].z); board.add(pad, strip(pos[v], c, .13, .03, .012, ROOF[i % 6])); const it = G.prop(ITEM); it.scale.setScalar(.2); it.position.set(0, .82, 0); r.add(it); board.add(r); if (i === 0 && m.first) { const f = tag($t('먼저'), '#e5403a', '#fff', .6); f.position.set(0, 1.02, 0); it.position.x = .32; it.position.y = .7; r.add(f); } return { v, r, h, it, pad, in: false, got: false, hop: 0 }; });
      shopO = group(store(T)); const sc = corner(m.shop); shopO.position.set(sc.x, 0, sc.z); const st = tag($t('가게'), ['', '#2f86a8', '#c2602a', '#6a56b8'][T]); st.position.set(0, .72, 0); shopO.add(st); board.add(strip(pos[m.shop], sc, .13, .03, .012, '#ffffff'), shopO, at(cyl(.22, .22, .035, '#ffffff', 0, 0, 0), pos[m.shop].x, .03, pos[m.shop].z));
      const X0 = wide ? m.b : m.a, Z0 = wide ? m.a : m.b; for (let i = 0; i < X0 - 1; i++) for (let j = 0; j < Z0 - 1; j++) { const x = i - (X0 - 1) / 2 + .5 + rand(-.08, .08), z = j - (Z0 - 1) / 2 + .5 + rand(-.05, .1); if (taken.every(c => Math.hypot(c.x - x, c.z - z) > .5)) { const d = deco(T); s.add(at(d, x, 0, z)); } }
      board.add(G.bake(s)); refresh(); };

    /* ── 선 긋기 ── */
    const link = (a, b) => m.adj[a].find(e => e.to === b), clear = o3 => { while (o3.children.length) o3.remove(o3.children[0]); };
    /* a에서 b로 갈 수 없으면 까닭을 돌려준다 */
    const bar = (a, b) => { const e = link(a, b); if (!e) return $t('이어진 길이 없어요'); if (e.e.block) return T === 2 ? $t('바위로 막힌 길이에요') : $t('공사 중인 길이에요'); if (!e.ok) return $t('일방통행이라 못 가요'); if (m.first && m.homes.indexOf(b) > 0 && !path.includes(m.homes[0])) return $t('‘먼저’ 집부터 가야 해요'); if (used + e.cost > m.limit) return $t('기름이 모자라요! 되돌아가 봐요'); return ''; };
    const ready = () => m.homes.every(h => path.includes(h));
    const refresh = () => { used = 0; clear(lines); path.forEach((v, i) => { const p = pos[v]; lines.add(cyl(.085, .085, .07, ink, p.x, .075, p.z, 14)); if (i) { used += link(path[i - 1], v).cost; lines.add(strip(pos[path[i - 1]], p, .15, .07, .075, ink)); } });
      homes.forEach(h => { const on = path.includes(h.v); if (on && !h.in) h.hop = 1; h.in = on; }); const end = pos[path.at(-1)]; ring.position.set(end.x, .13, end.z); if (phase === 'draw') { const a = pos[m.shop]; car.position.set(a.x, .06, a.z); car.rotation.y = 0; }
      const nx = m.adj[path.at(-1)].filter(e => !path.includes(e.to) && !bar(path.at(-1), e.to)); dots.forEach((d, i) => { const e = phase === 'draw' && nx[i]; d.visible = !!e; if (e) { const p = mix(end, pos[e.to], .5); d.position.set(p.x, .1, p.z); } }); say(); ctl(); };
    const warn = (t, v) => { if (g.t < warnAt) return; warnAt = g.t + 1.1; const p = pos[v]; G.sfx('bad', { vol: .6 }); g.float(t, p.x, .4, p.z, 'bad'); };
    /* 한 칸 나아가거나, 지나온 곳이면 거기까지 지운다 */
    const step = v => { if (phase !== 'draw') return false; const i = path.indexOf(v), end = path.at(-1); if (v === end) return false; if (i >= 0) { path.length = i + 1; undoN++; G.sfx('tick', { vol: .6 }); refresh(); return true; }
      const why = bar(end, v); if (why) { warn(why, v); return false; } path.push(v); const h = m.homes.indexOf(v); if (h >= 0) { const left = m.homes.filter(q => !path.includes(q)).length; G.sfx('good', { rate: 1 + (m.homes.length - left) * .08, vol: .8 }); g.fx.burst(pos[v].x, .3, pos[v].z, [ROOF[h % 6], '#fff'], 8, 1.6, .6); if (!left) note = $t('모든 집을 이었어요! 출발해 볼까요?'); } else G.sfx('hop', { vol: .45, rate: 1 + path.length * .02 }); refresh(); return true; };
    const trace = (x, y, first) => { let v = -1, d0 = 1e9; scr.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < d0) { d0 = d; v = i; } }); if (d0 > gap * (first ? .6 : .42)) return; const end = path.at(-1), i = path.indexOf(v); if (v === end) return; if (i >= 0) { if (first || i === path.length - 2 || d0 < gap * .3) step(v); return; } if (link(end, v)) return void step(v);
      /* 손가락이 모퉁이를 가로질렀으면 사이의 갈림길을 채워 준다 */
      const mid = m.adj[end].filter(e => !path.includes(e.to) && !bar(end, e.to) && link(e.to, v)?.ok).sort((a, b) => Math.hypot(scr[a.to][0] - (last?.[0] ?? x), scr[a.to][1] - (last?.[1] ?? y)) - Math.hypot(scr[b.to][0] - (last?.[0] ?? x), scr[b.to][1] - (last?.[1] ?? y)))[0]; if (mid && d0 < gap * .36) { step(mid.to); step(v); } };
    const at2 = p => [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight];

    const say = () => { let t; if (phase === 'draw') { const left = m.homes.filter(h => !path.includes(h)).length; t = left ? path.length < 2 ? m.first ? $t('‘먼저’ 집부터 들러요. 파란 길은 한쪽으로만!') : RULE : $t`남은 집 ${left}곳　기름 ${m.limit - used}칸 남음` : note; } else t = note; const n = m.limit, html = `<span class="route-fuel ${n - used <= 1 ? 'hot' : ''}" style="--n:${n}">⛽<i>${Array.from({ length: n }, (_, i) => `<u class="${i < n - used ? '' : 'off'}"></u>`).join('')}</i>${n - used}/${n}</span><small>${t}</small>`; if (html !== shown) g.say(shown = html); };
    const ctl = () => { const k = phase + (phase === 'draw' ? ready() + '' + (path.length > 1) : '') + G.lowWide(); if (k === ctlKey) return; ctlKey = k; const low = G.lowWide() ? ' low' : '';
      if (phase === 'draw') { const e = g.controls(`<button class="btn" data-u ${path.length > 1 ? '' : 'disabled'}>${$t('↩ 한 칸')}</button><button class="btn" data-x ${path.length > 1 ? '' : 'disabled'}>${$t('🧽 지우기')}</button><button class="btn primary ${ready() ? 'ready' : ''}" data-s ${ready() ? '' : 'disabled'}>${$t('🚚 출발!')}</button>`, 'route-ctl' + low); e.querySelector('[data-u]').onclick = back; e.querySelector('[data-x]').onclick = () => { if (path.length > 1) step(m.shop); }; e.querySelector('[data-s]').onclick = go; }
      else if (phase === 'show') g.controls(`<button class="btn primary" data-n>${no < MAPS - 1 ? $t('다음 지도 ▶') : $t('배달 마치기')}</button>`, 'route-ctl' + low).querySelector('[data-n]').onclick = next; else g.controls(`<button class="btn" data-n>${$t('⏩ 빨리 보기')}</button>`, 'route-ctl' + low).querySelector('[data-n]').onclick = skip; };
    const back = () => { if (phase === 'draw' && path.length > 1) step(path.at(-2)); };

    const start = () => { m = draw(o, no); m.shift = Array.from({ length: m.N }, () => [rand(-.07, .07), rand(-.07, .07)]); path = [m.shop]; phase = 'draw'; note = ''; clear(gold); ring.visible = true; g.paused2 = false; drag = false; layout(); board.scale.setScalar(.8); const b = board; G.tween(.35, k => b.scale.setScalar(.8 + .2 * k), 'back'); };
    /* 출발: 그린 길을 2초 안에 달리며 집마다 짐을 내린다 */
    const go = () => { if (phase !== 'draw' || !ready()) return; phase = 'drive'; g.paused2 = true; drag = false; note = $t('배달하러 가요!'); drive = { k: 0, n: path.length - 1, time: Math.min(2.2, .5 + path.length * .15), got: new Set() }; ring.visible = false; G.sfx('go', { vol: .7 }); refresh(); };
    const give = h => { if (h.got) return; h.got = true; h.hop = 1; G.sfx('coin'); const p = h.r.position; g.fx.burst(p.x, .6, p.z, ['#ffcf45', '#ff8f7a', '#fff'], 9, 2, .7); const it = h.it, y = it.position.y; G.tween(.3, k => { it.position.y = y - .5 * k; it.scale.setScalar(Math.max(.001, .2 * (1 - k))); }, 'out'); };
    const arrive = () => { phase = 'show'; rest = 6; homes.forEach(give); const extra = used - m.best.len, q = clamp(1 - extra / m.best.len * 1.8, .35, 1), K = m.homes.length, fee = (BASE + used * OIL) / K; best += extra ? 0 : 1; done.push({ used, best: m.best.len, q, K, fee, extra, first: m.first });
      const c = pos[m.homes.at(-1)]; if (!extra) { g.hit($t('가장 짧은 길!'), 0, .8, 0); G.sfx('great'); for (let i = 0; i < 4; i++) g.fx.burst(rand(-1.5, 1.5), .5, rand(-1, 1), ['#ffcf45', '#fff', '#ff8f7a', '#6fc3a5'], 12, 3, .8); note = $t`가장 짧은 ${used}칸! 한 집에 배송비 ${won(fee)}`; }
      else { g.combo = 0; g.float($t('모두 배달했어요'), c.x, .6, c.z, 'good'); note = $t`노란 길이 ${extra}칸 짧아요. 기름값 ${won(extra * OIL)} 차이!`; const P = m.best.path; P.slice(1).forEach((v, i) => { const s = strip(pos[P[i]], pos[v], .075, .06, .15, goldM, .06); s.visible = false; gold.add(s); G.tween(.08 * i + .01, () => 0, 'lin', () => s.visible = true); }); } ctlKey = ''; refresh(); };
    const skip = () => { if (phase === 'drive') drive.k = 1; }, next = () => { if (phase !== 'show') return; if (++no >= MAPS) { no = MAPS - 1; phase = 'end'; return g.finish(); } G.sfx('open'); ctlKey = ''; start(); };
    start(); let botAt = 0;
    return {
      update(dt) {
        if (size !== innerWidth + 'x' + innerHeight) { ctlKey = ''; clear(gold); const got = homes.map(h => h.got); layout(); homes.forEach((h, i) => { h.got = got[i]; h.it.visible = !got[i]; }); }
        homes.forEach((h, i) => { h.hop = Math.max(0, h.hop - dt * 2.4); const s = Math.sin(h.hop * Math.PI); h.h.position.y = s * .16; h.h.scale.set(1 + s * .06, 1 + s * .14, 1 + s * .06); if (!h.got) { h.it.rotation.y += dt * 1.6; h.it.position.y = (i === 0 && m.first ? .7 : .8) + Math.sin(g.t * 3 + i) * .03; h.it.scale.setScalar(h.in ? .26 : .2); } });
        const w = 1 + Math.sin(g.t * 6) * .12; ring.scale.set(w, w, 1); dots.forEach(d => d.scale.set(w, .5, w));
        if (phase === 'drive') { drive.k = Math.min(1, drive.k + dt / drive.time); const f = drive.k * drive.n, i = Math.min(drive.n - 1, Math.floor(f)), a = pos[path[i]], b = pos[path[i + 1]], p = mix(a, b, f - i); car.position.set(p.x, .1 + Math.abs(Math.sin(f * 6)) * .012, p.z); car.rotation.y = G.angle(car.rotation.y, -Math.atan2(b.z - a.z, b.x - a.x), 18, dt); homes.forEach(h => { if (path.indexOf(h.v) <= f + .1) give(h); }); if (drive.k >= 1) arrive(); }
        else if (phase === 'show' && (rest -= dt) <= 0) next();
      },
      down(p) { if (phase === 'drive') return skip(); if (phase === 'show') return rest < 5.5 ? next() : undefined; drag = true; last = null; const q = at2(p); trace(q[0], q[1], true); last = q; },
      move(p) { if (!drag || phase !== 'draw') return; const q = at2(p), l = last || q, n = Math.max(1, Math.ceil(Math.hypot(q[0] - l[0], q[1] - l[1]) / 10)); for (let i = 1; i <= n; i++) { const r = [l[0] + (q[0] - l[0]) * i / n, l[1] + (q[1] - l[1]) * i / n]; trace(r[0], r[1]); last = r; } },
      up() { drag = false; last = null; },
      key(k) { if (phase !== 'draw') { if (k === ' ' || k === 'Enter') phase === 'drive' ? skip() : next(); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
        if (d) { const a = path.at(-1); let v = -1, s = .7; pos.forEach((q, i) => { const x = q.x - pos[a].x, z = q.z - pos[a].z, L = Math.hypot(x, z); if (i !== a && L < 1.35 && (x * d[0] + z * d[1]) / L > s) { s = (x * d[0] + z * d[1]) / L; v = i; } }); if (v >= 0) { if (path.includes(v) && path.at(-2) !== v) warn($t('이미 지나온 곳이에요'), v); else step(v); } }
        if (k === 'Backspace') back(); if (k === ' ' || k === 'Enter') ready() ? go() : warn($t('아직 들르지 않은 집이 있어요'), path.at(-1)); },
      perf: () => .2 + .95 * done.reduce((a, d) => a + d.q, 0) / MAPS,
      status: () => `🗺️ ${Math.min(no + 1, MAPS)}/${MAPS}　👑 ${best}`, detail: () => $t`배달한 지도 ${done.length}/${MAPS} · 가장 짧은 길 ${best}번`,
      notes: () => { const a = [], far = [...done].sort((p, q) => q.extra - p.extra)[0], top = done.filter(d => !d.extra), sum = k => done.reduce((n, d) => n + d[k], 0);
        if (top.length) a.push({ ok: true, t: $t`가장 짧은 길을 <b>${top.length}번</b> 찾았어요`, y: $t`기름을 한 칸도 헛쓰지 않아서 한 집에 배송비가 ${won(Math.min(...top.map(d => d.fee)))}까지 내려갔어요.` });
        if (far?.extra) a.push({ ok: far.extra <= 2, t: $t`${done.indexOf(far) + 1}번 지도는 <b>${far.used}칸</b>을 달렸어요. 가장 짧은 길은 ${far.best}칸이에요`, y: $t`돌아간 ${far.extra}칸 때문에 기름값 ${won(far.extra * OIL)}이 더 들었어요. 매일 배달하면 큰돈이 돼요.` });
        if (done.length) a.push(T === 2 ? { ok: true, t: $t`차를 쓰는 값은 한 번에 ${won(BASE)}, 기름값은 모두 <b>${won(sum('used') * OIL)}</b>이었어요`, y: $t('차를 쓰는 값은 길이 짧아도 똑같아요. 우리가 줄일 수 있는 것은 달린 만큼 드는 기름값이에요.') } : { ok: true, t: $t`차 한 대로 <b>${sum('K')}집</b>에 배달했어요`, y: $t`한 집씩 따로 가면 차를 쓰는 값 ${won(BASE)}이 집마다 들어요. 묶어서 가면 여러 집이 나눠 내요.` });
        if (T === 3 && done.some(d => d.first)) a.push({ ok: true, t: $t('‘먼저’ 받을 집을 지키며 길을 짰어요'), y: $t('약속한 시간을 지키는 일이 짧은 길보다 먼저예요. 그 안에서 가장 짧은 길을 찾아요.') });
        if (done.length < MAPS) a.push({ ok: false, t: $t`지도 <b>${MAPS - done.length}장</b>은 다 돌지 못했어요`, y: $t('집들을 눈으로 먼저 묶어 보고, 어느 쪽으로 한 바퀴 돌지 정하면 빨리 그릴 수 있어요.') });
        if (a.length < 2) a.push({ ok: !!undoN, t: undoN ? $t`길을 <b>${undoN}번</b> 고쳐 그렸어요` : $t('길을 고쳐 그려 보지 않았어요'), y: $t('떠나기 전에 고치면 기름이 들지 않아요. 실제 배달도 계획을 고치는 값이 가장 싸요.') }); return a.slice(0, 5); },
      /* 시험용: 갈림길의 화면 위치와 가장 짧은 길 */
      look: () => ({ phase, no, path: [...path], best: m.best, limit: m.limit, scr, gap, homes: m.homes, first: m.first, adj: m.adj.map(l => l.filter(e => e.ok).map(e => [e.to, e.cost])) }),
      bot() { if (phase === 'show') { if (rest < 4.6) next(); return; } if (phase !== 'draw' || g.t < botAt) return; const P = m.best.path, i = path.length; if (path.some((v, k) => P[k] !== v)) return step(m.shop); if (i < P.length) { step(P[i]); botAt = g.t + .3; } else { go(); botAt = g.t + 1; } }
    };
  }
};
})();
