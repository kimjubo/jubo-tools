/* 라테 그림 그리기: 잔을 위에서 내려다보며 점선을 따라 우유를 붓는다.
   알맞은 빠르기로 부으면 또렷한 흰 거품이 남는다. 너무 빠르면 가늘고 흐려지고, 멈칫하면 거품이 뭉치고, 선을 벗어나면 번진다.
   파도 마을: 하트·파도·조개·물고기 · 단풍 마을: 잎 그림에 선이 더 가늘고, 셋째 잔부터 잔이 천천히 돈다. */
'use strict';
(() => {
const { box, sph, cyl, tor, lathe } = G.lp, { rot, group, at, prop, pick, lerp, clamp } = G, TAU = Math.PI * 2;
const won = n => Math.round(n / 100) * 100, money = n => $t.small(won(n));

/* ── 밑그림 ── 잔 반지름이 1인 좌표(위가 +y)에서 한 번에 이어 그리는 선이다. 처음 쓸 때 계산한다. */
const smooth = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), closed, 'centripetal').getPoints(pts.length * 14).map(p => [p.x, p.y]);
const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/* 거울처럼 양쪽이 같은 잎: 오른쪽 점만 적으면 왼쪽을 뒤집어 잇는다. */
const twin = right => [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
const SHAPES = {
  heart: { name: $t('하트'), fill: true, pts: () => curve(120, t => { const a = t * TAU; return [16 * Math.sin(a) ** 3 / 25, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 25 + .07]; }) },
  wave: { name: $t('파도'), sea: true, pts: () => smooth([[-.74, -.22], [-.48, -.18], [-.24, .06], [-.04, .4], [.26, .56], [.55, .42], [.66, .12], [.5, -.12], [.24, -.12], [.12, .06], [.24, .21]]) },
  shell: { name: $t('조개'), fill: true, ribs: true, pts: () => { const p = [[-.1, -.6], [-.36, -.32], [-.6, .02]]; for (let i = 0; i < 5; i++) { const a = Math.PI * (.93 - i * .172), b = a - Math.PI * .086; p.push([Math.cos(a) * .58, .06 + Math.sin(a) * .5], [Math.cos(b) * .74, .06 + Math.sin(b) * .66]); } p.push([Math.cos(.07 * Math.PI) * .58, .06 + Math.sin(.07 * Math.PI) * .5], [.6, .02], [.36, -.32], [.1, -.6]); return [...smooth(p), [-.1, -.6]]; } },
  fish: { name: $t('물고기'), fill: true, eye: [-.42, .08], pts: () => curve(140, t => { const a = t * TAU + Math.PI * .5; return [-.68 * (Math.cos(a) - Math.sin(a) ** 2 / 1.41) - .2, .98 * Math.cos(a) * Math.sin(a)]; }) },
  leaf: { name: $t('나뭇잎'), fill: true, vein: true, pts: () => [...smooth(twin([[0, -.68], [.3, -.44], [.46, -.1], [.36, .3], [0, .7]]).slice(0, 9)), [0, -.68]] },
  ginkgo: { name: $t('은행잎'), fill: true, ribs: true, pts: () => [...smooth([[-.04, -.66], [-.08, -.3], [-.42, -.06], [-.7, .22], [-.46, .5], [-.2, .56], [0, .24], [.2, .56], [.46, .5], [.7, .22], [.42, -.06], [.08, -.3], [.04, -.66]]), [-.04, -.66]] },
  rosetta: { name: $t('물결 나뭇잎'), stem: true, thin: .76, pts: () => smooth([[-.44, -.36], [.5, -.28], [-.52, -.02], [.46, .06], [-.4, .28], [.3, .34], [-.17, .52], [0, .68], [0, .3], [0, -.2], [0, -.7]]) },
  maple: { name: $t('단풍잎'), fill: true, vein: true, pts: () => twin([[0, -.72], [.05, -.36], [.42, -.46], [.38, -.24], [.74, -.02], [.54, .08], [.62, .42], [.34, .3], [.24, .36], [.2, .56], [0, .78]]) }
};
/* 고른 간격으로 다시 나눈다. */
const even = pts => { const out = [], D = [0]; for (let i = 1; i < pts.length; i++) D.push(D[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = D[D.length - 1], n = Math.round(L / .03); for (let i = 0, k = 0; i <= n; i++) { const d = L * i / n; while (k < D.length - 2 && D[k + 1] < d) k++; const q = clamp((d - D[k]) / (D[k + 1] - D[k] || 1), 0, 1); out.push([lerp(pts[k][0], pts[k + 1][0], q), lerp(pts[k][1], pts[k + 1][1], q)]); } return { p: out, L, n: n + 1 }; };
const line = k => { const s = SHAPES[k]; return s.line ||= even(s.pts()); };
/* 마을마다 나오는 차례. 다 그리면 어려운 것 가운데서 고른다. */
const ORDER = [['heart', 'leaf'], ['heart', 'wave', 'shell', 'fish'], ['leaf', 'ginkgo', 'rosetta', 'maple'], ['rosetta', 'maple', 'shell', 'ginkgo']];

/* ── 거품 그리기 ── */
const S = 640, mid = S / 2, K = S * .5, X = x => mid + x * K, Y = y => mid - y * K, FOAM = '#fff8ea', TAN = '#c98a52';
/* 큰 테두리는 각이 보이지 않게 촘촘히 깎는다. */
const hoop = (r, w, c, y) => rot(G.mesh(new THREE.TorusGeometry(r, w, 8, 64), c, 0, y, 0), Math.PI / 2);
const layer = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
/* 크레마: 가운데가 밝고 가장자리가 진한 커피에 잔거품을 흩뿌린다. */
const drawCoffee = x => {
  const g = x.createRadialGradient(mid, mid * .94, K * .1, mid, mid, K); g.addColorStop(0, '#b4713c'); g.addColorStop(.62, '#a2612f'); g.addColorStop(.86, '#844821'); g.addColorStop(1, '#5e3015'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  const r = G.rng(77); x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = r() * TAU, q = K * (.25 + r() * .68), w = .3 + r() * .7; x.globalAlpha = .1; x.strokeStyle = r() > .5 ? '#d99a5c' : '#6f3b19'; x.lineWidth = 3 + r() * 9; x.beginPath(); x.arc(mid, mid, q, a, a + w); x.stroke(); }
  for (let i = 0; i < 90; i++) { const a = r() * TAU, q = K * (.8 + r() * .18), z = 1 + r() * 3.4; x.globalAlpha = .35; x.fillStyle = '#d8a873'; x.beginPath(); x.arc(mid + Math.cos(a) * q, mid + Math.sin(a) * q, z, 0, 7); x.fill(); } x.globalAlpha = 1;
};
const trace = (x, pts, close) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); if (close) x.closePath(); };

/* 일 목록 그림: 하트가 그려진 라테 잔과 우유 주전자 */
const jug = () => {
  const m = G.mat('#dfe6ee', { metalness: .35, roughness: .32 }), d = G.mat('#b9c5d2', { metalness: .35, roughness: .4 });
  return group(lathe([[0, 0], [.4, 0], [.47, .05], [.48, .2], [.38, .55], [.36, .78], [.41, .92], [.37, .92], [.32, .78], [.33, .5], [.42, .2], [0, .1]], m, 0, 0, 0, 24), rot(G.lp.puffy([[0, -.2], [.12, .06], [.2, .2], [-.2, .2], [-.12, .06]], .06, m, 0, .82, .43, .05), -.55), cyl(.34, .33, .03, '#fffdf5', 0, .8, 0, 24), rot(tor(.24, .05, d, 0, .5, -.5), 0, Math.PI / 2), tor(.02, .02, d, 0, .3, -.4));
};
G.P.job_latte = arg => {
  const cup = group(lathe([[0, -.14], [.2, -.14], [.36, .02], [.43, .2], [.4, .22], [.36, .14], [0, .12]], '#fffdf8', 0, 0, 0, 24), cyl(.385, .385, .02, '#a2612f', 0, .165, 0, 24), rot(G.lp.heart(.46, '#fff8ea', 0, .185, .02, .03), -Math.PI / 2), rot(tor(.13, .04, '#fffdf8', .5, .03, 0), 0, 0, 0), lathe([[0, -.18], [.4, -.18], [.58, -.12], [.56, -.09], [0, -.13]], '#8fcdb8', 0, 0, 0, 24)), j = jug();
  cup.rotation.x = .62; cup.position.set(-.06, -.2, 0); j.scale.setScalar(.42); j.rotation.set(.5, -.9, .75); j.position.set(.5, .22, -.05);
  return group(cup, j, rot(cyl(.022, .03, .3, '#fff8ea', .12, .12, .16), .1));
};

const css = () => { if (document.querySelector('#latte-css')) return; const e = document.createElement('style'); e.id = 'latte-css'; e.textContent = `
.latte-pad{display:flex;gap:12px;align-items:center;background:#fffaebee;border-radius:24px;padding:8px 10px 8px 18px}
.latte-meter{width:min(330px,46vw);font:14px var(--round);text-align:center}.latte-meter>b{display:block;font-weight:400;font-size:17px;min-height:24px}
.latte-track{position:relative;height:14px;border-radius:9px;margin:3px 0;background:linear-gradient(90deg,#8fb8ee 0 20%,#6fc98f 28% 66%,#ff9a6b 76%)}.latte-track i{position:absolute;top:-5px;width:12px;height:24px;margin-left:-6px;border-radius:7px;background:#fff;border:3px solid #5b4636;left:0}
.latte-pad .btn{min-height:46px;white-space:nowrap}
@media(max-height:520px) and (min-aspect-ratio:1/1){.latte-pad{padding:5px 8px 5px 14px;flex-direction:column;gap:5px}.latte-meter{width:210px}.latte-pad .btn{min-height:42px;padding:4px 18px}.gctl.latte{left:auto;right:12px;padding:0;bottom:16px}}`; document.head.append(e); };

G.PLAY.latte = {
  how: [['⭐', $t('별에서 시작해 점선을 따라 우유를 부어요')], ['🥛', $t('반짝이는 점과 비슷한 빠르기로 움직여요. 서두르면 흐려져요')], ['💰', $t('그림이 또렷할수록 손님이 기꺼이 값을 더 내요')]], keys: $t('끌어서 붓기 · 스페이스 저절로 붓기 + 화살표로 흔들림 잡기'), tip: $t('빠르기 막대가 초록일 때가 딱 좋아요. 손을 떼면 우유가 멈춰요. 이어서 부어도 괜찮아요.'),
  time: 45,
  learn: [[$t('정성'), $t('작은 일도 마음을 담아 하는 거예요. 손님은 그 차이를 알아봐요.')], [$t('부가 가치'), $t('재료에 솜씨를 더해 새로 만들어 낸 값어치예요. 같은 커피와 우유도 예쁜 그림을 그리면 더 비싸게 팔 수 있어요.')], [$t('차별화'), $t('다른 가게에는 없는 특별함을 만드는 일이에요. 우리만의 단풍 라테가 있으면 값을 낮추지 않아도 손님이 찾아와요.')], [$t('품질 관리'), $t('만들 때마다 똑같이 좋은 물건이 나오게 살피는 일이에요. 한 잔만 잘 만들기보다 모든 잔이 고르게 좋아야 믿음이 생겨요.')]],
  setup(g) {
    css(); const T = g.meta.town ?? 1, low = G.lowWide(), order = ORDER[T], tol = [.15, .135, .105, .1][T], fast = [1.6, 1.45, 1.22, 1.2][T], slow = .3, IDEAL = [.8, .85, .85, .88][T], BASE = [3000, 3500, 4000, 4500][T], SKILL = [2000, 2500, 3500, 4000][T], R = 1.9, H = .98, goal = [4.8, 5, 4.4, 4.4][T];
    G.playRoom(g, '#d9a873'); const sx = low ? 3.25 : 0; g.portrait ? g.view(0, 9.2, 4.6, 0, .3, -1.05, 4.9) : low ? g.view(sx, 6.7, 3.1, sx, .2, -.85, 6) : g.view(0, 8.5, 5, 0, .2, -.2, 6);
    /* 나무 탁자와 소품 */
    g.scene.add(box(20, .5, 6.4, '#e8bd8a', 0, -.26, 1.2, .15)); for (let i = 0; i < 4; i++) g.scene.add(box(19.9, .02, .03, '#cf9c66', 0, 0, -.9 + i * 1.4, .005));
    const trim = G.TOWN_TRIM[T], mat = box(5.4, .05, 5, ['#ffd9a8', '#bfe4f0', '#f6c89a', '#cfc8f0'][T], 0, .02, .1, .02); g.scene.add(mat, box(4.9, .02, 4.5, '#fffaf0', 0, .05, .1, .01));
    const deco = (n, x, z, s) => { const p = prop(n); p.scale.setScalar(s); p.position.set(x, .35, z); p.rotation.set(-.5, .4, 0); g.scene.add(p); }; if (!g.portrait && !low) { deco(T === 1 ? 'shellbread' : 'pie', -4.1, .9, 1.1); deco('milk', 4.7, -.1, 1.2); }
    for (let i = 0; i < 9; i++) g.scene.add(rot(sph(.1, i % 2 ? '#6b3d20' : '#7f4a28', -3.1 + Math.cos(i * 2.4) * .28 * Math.sqrt(i), .08, 2.2 + Math.sin(i * 2.4) * .28 * Math.sqrt(i), 1.25, .7, .9), 0, i));
    /* 잔: 돌 수 있게 한 덩어리로 묶는다. */
    const cup = new THREE.Group(), glaze = ['#ff9d7a', '#6fbfd8', '#e8894f', '#8f80d6'][T]; g.scene.add(cup);
    cup.add(lathe([[0, .04], [1.5, .04], [2.45, .16], [2.62, .26], [2.55, .3], [1.6, .16], [0, .14]], '#fffaf0', 0, 0, 0, 64), hoop(2.57, .05, glaze, .27), lathe([[0, .1], [1.1, .1], [1.5, .3], [1.92, .8], [2.04, 1.12], [2.0, 1.17], [1.93, 1.12], [1.9, .9], [0, .85]], glaze, 0, 0, 0, 64), hoop(1.99, .06, '#fffaf0', 1.13), rot(tor(.42, .13, glaze, 2.25, .72, 0), Math.PI / 2, 0, 0));
    let tiltT = .25, key = '', L = null, prog = -1, q = null, off = 0, blob = 0, drawn = [], pen = null, want = null, down = false, auto = false, ox = 0, oy = 0, dx = 0, dy = 0, turnT = 0, dirty = true, state = 'pour', reveal = 0, cups = 0, sum = 0, earn = 0, speed = 0, still = 0, spin = 0, talkT = 0, begun = false, next = null, sTime = 0, tips = 0; const log = [], cause = { fast: 0, slow: 0, off: 0 };
    const base = layer(), foam = layer(), fx = foam.getContext('2d'); drawCoffee(base.getContext('2d'));
    const tex = G.canvas(S, S, x => paint(x)); const face = new THREE.Mesh(new THREE.CircleGeometry(R, 56), new THREE.MeshStandardMaterial({ map: tex, roughness: .55 })); face.rotation.x = -Math.PI / 2; face.position.y = H; face.receiveShadow = true; cup.add(face);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); sheet.rotation.x = -Math.PI / 2; sheet.position.y = H + .02; g.scene.add(sheet);
    /* 주전자의 주둥이 끝이 모둠의 원점이다. */
    const hold = new THREE.Group(), pot = jug(), tilt = new THREE.Group(); pot.position.set(0, -.92, -.55); tilt.add(pot); hold.add(tilt); hold.scale.setScalar(g.portrait ? .9 : .92); tilt.rotation.y = -2.25; g.scene.add(hold); const stream = cyl(.05, .035, 1, '#fffaf0', 0, 0, 0, 10); stream.visible = false; g.scene.add(stream);
    const boss = g.boss; boss.root.scale.setScalar(g.portrait ? 1 : .98); boss.root.position.set(g.portrait ? -1.45 : low ? 4.1 : -3.8, 0, g.portrait ? -2.95 : low ? -1.1 : -2.1); boss.root.rotation.set(0, .35, 0); if (!low) g.scene.add(boss.root); /* 눕힌 폰에서는 말풍선에 가려서 손님만 세운다 */
    const gx = g.portrait ? 1.4 : low ? 5.1 : 3.9, gz = g.portrait ? -2.95 : low ? -.35 : -2.1; let guest = null, leaving = [];
    const call = () => { if (guest) { const o = guest; leaving.push(o); G.tween(.5, k => o.root.position.x = gx + 6 * k, 'lin', () => { g.scene.remove(o.root); G.dispose(o.root); leaving = leaving.filter(x => x !== o); }); } const c = guest = G.randomGuest(); c.root.scale.setScalar(g.portrait ? 1 : .98); c.root.rotation.y = -.35; g.scene.add(c.root); G.tween(.5, k => c.root.position.set(lerp(gx + 5, gx, k), 0, gz)); };

    const ui = g.controls(`<div class="latte-pad"><div class="latte-meter"><b aria-live="polite">${$t('별에서 시작해요')}</b><div class="latte-track" aria-hidden="true"><i></i></div></div><button class="btn">${$t('☕ 이대로 내기')}</button></div>`, 'latte'), word = ui.querySelector('b'), needle = ui.querySelector('i'); ui.querySelector('button').onclick = () => { if (state !== 'pour') return; if (prog < L.n * .3) return g.float($t('그림이 아직 모자라요'), 0, 1.6, 0); serve(); };
    const say = t => { if (word.textContent !== t) word.textContent = t; };
    /* 캔버스 합치기: 커피 → 점선 → 거품 → 안내 점 */
    function paint(x) {
      x.drawImage(base, 0, 0); if (!L) return; const s = SHAPES[key];
      if (state === 'pour') { x.lineJoin = x.lineCap = 'round'; x.globalAlpha = .2; x.strokeStyle = '#ffe9c4'; x.lineWidth = tol * 1.7 * K; trace(x, L.p); x.stroke(); x.globalAlpha = 1; x.setLineDash([3, 17]); x.strokeStyle = '#ffeec9'; x.lineWidth = 9; trace(x, L.p); x.stroke(); x.setLineDash([]); }
      if (reveal > 0 && s.fill && drawn.length > 8) finishArt(x, s); x.drawImage(foam, 0, 0); if (reveal > 0) veins(x, s);
      if (state === 'pour') { const i = Math.min(L.n - 1, Math.max(0, prog + 1)), a = L.p[Math.min(L.n - 1, prog < 0 ? 0 : i + 5)], z = prog < 0 ? 26 + Math.sin(g.t * 6) * 4 : 15 + Math.sin(g.t * 9) * 3; star(x, X(a[0]), Y(a[1]), z); if (prog < 0) { const b = L.p[7], c = Math.atan2(Y(b[1]) - Y(a[1]), X(b[0]) - X(a[0])); x.save(); x.translate(X(b[0]) + Math.cos(c) * 26, Y(b[1]) + Math.sin(c) * 26); x.rotate(c); x.fillStyle = '#ffd34d'; x.strokeStyle = '#7a4a20'; x.lineWidth = 3; x.beginPath(); x.moveTo(17, 0); x.lineTo(-9, 14); x.lineTo(-9, -14); x.closePath(); x.fill(); x.stroke(); x.restore(); } }
    }
    const star = (x, a, b, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5 - Math.PI / 2, z = i % 2 ? r * .5 : r; x.lineTo(a + Math.cos(w) * z, b + Math.sin(w) * z); } x.closePath(); x.lineJoin = 'round'; x.strokeStyle = '#7a4a20'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#ffd34d'; x.fill(); };
    /* 완성: 부은 선 안쪽으로 우유가 퍼지며 속이 찬다. 플레이어가 실제로 그린 선을 그대로 쓴다. */
    const finishArt = (x, s) => { x.save(); trace(x, drawn, true); x.clip(); const cx = X(0), cy = Y(0); x.fillStyle = FOAM; x.globalAlpha = .96; x.beginPath(); x.arc(cx, cy, K * 1.1 * reveal, 0, 7); x.fill(); x.restore(); };
    const veins = (x, s) => { x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = TAN; x.globalAlpha = .55 * reveal; if (s.fill && drawn.length > 8) { trace(x, drawn, true); x.clip(); }
      const seg = (a, b, c, d, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(X(a), Y(b)); x.quadraticCurveTo(X((a + c) / 2), Y((b + d) / 2 - .03), X(c), Y(d)); x.stroke(); };
      if (s.sea) { x.globalAlpha = reveal; x.strokeStyle = FOAM; for (const [y, w, l] of [[-.42, 20, .62], [-.62, 14, .4]]) { x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1; x.lineTo(X(u * l), Y(y + Math.sin(u * 9) * .035)); } x.stroke(); } } else if (s.stem) seg(0, -.64, 0, .6, 8); else if (s.ribs) for (const i of [-2, -1, 0, 1, 2]) seg(i * .02, -.5, i * .24, .5 - Math.abs(i) * .1, 6); else if (s.vein) { seg(0, -.62, 0, .56, 7); for (const y of [-.3, -.04, .2]) { seg(0, y, .26, y + .16, 5); seg(0, y, -.26, y + .16, 5); } } else if (s.eye) { x.fillStyle = '#6b3a1a'; x.globalAlpha = reveal; x.beginPath(); x.arc(X(s.eye[0]), Y(s.eye[1]), 11, 0, 7); x.fill(); x.globalAlpha = .5 * reveal; for (const k of [0, .17]) { x.lineWidth = 6; x.beginPath(); x.arc(X(-.28 + k), Y(0), 38, -1, 1); x.stroke(); } } else if (s.fill) for (const k of [.72, .44]) { x.lineWidth = 6; const c = drawn.reduce((a, p) => [a[0] + p[0] / drawn.length, a[1] + p[1] / drawn.length], [0, 0]); trace(x, drawn.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]), true); x.stroke(); } x.restore(); };
    /* 우유 한 방울: 바깥에 갈색 테를 옅게 두르고 안을 희게 채워 또렷한 거품으로 보이게 한다. */
    const drop = (x, y, r, a, soft) => { const px = X(x), py = Y(y), rr = r * K; fx.save(); fx.beginPath(); fx.arc(mid, mid, K * .965, 0, 7); fx.clip(); if (soft) { const h = fx.createRadialGradient(px, py, 0, px, py, rr * 1.5); h.addColorStop(0, `rgba(255,244,222,${a})`); h.addColorStop(1, 'rgba(255,236,205,0)'); fx.fillStyle = h; fx.beginPath(); fx.arc(px, py, rr * 1.5, 0, 7); fx.fill(); } else { fx.globalCompositeOperation = 'destination-over'; fx.globalAlpha = .3; fx.fillStyle = '#e6b47e'; fx.beginPath(); fx.arc(px, py, rr + 5, 0, 7); fx.fill(); fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = a; fx.fillStyle = FOAM; fx.beginPath(); fx.arc(px, py, rr, 0, 7); fx.fill(); } fx.restore(); dirty = true; };

    const fresh = () => {
      const pool = order.filter(k => k !== key); key = cups < order.length ? order[cups] : pick(T < 2 ? pool : pool.filter(k => k !== 'leaf')); L = line(key); prog = -1; q = new Float32Array(L.n); off = blob = still = sTime = 0; drawn = []; pen = null; down = auto = false; want = null; ox = oy = dx = dy = 0; begun = false; reveal = 0; state = 'pour'; fx.clearRect(0, 0, S, S); dirty = true; next = null;
      spin = T > 1 && cups > 1 ? (cups % 2 ? 1 : -1) * Math.min(.22, .13 + cups * .015) : T === 1 && cups > 3 ? .1 * (cups % 2 ? 1 : -1) : 0; cup.rotation.y = 0; call(); say($t('별에서 시작해요'));
      g.say($t`<b>${SHAPES[key].name}</b> 라테 주세요!${spin ? `<br>${$t('잔이 살살 돌아요. 점선을 놓치지 마세요')}` : cups ? '' : `<br>${$t('⭐에서 시작해 점선을 따라 끌어요')}`}`); };
    /* 화면 좌표 → 도는 잔 위의 좌표 */
    const local = p => { const uv = g.hitUV(p, sheet); if (!uv) return null; const x = (uv.x - .5) * 16 / R, y = (uv.y - .5) * 16 / R, a = -cup.rotation.y; return { wx: x, wy: y, x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; };
    const world = (x, y) => { const a = cup.rotation.y; return [(x * Math.cos(a) - y * Math.sin(a)) * R, -(x * Math.sin(a) + y * Math.cos(a)) * R]; };
    const near = (x, y) => { let best = 9, k = 0; const a = Math.max(0, prog - 6), b = Math.min(L.n - 1, prog + 17); for (let i = prog < 0 ? 0 : a; i <= b; i++) { const d = Math.hypot(L.p[i][0] - x, L.p[i][1] - y); if (d < best - 1e-4) { best = d; k = i; } } return [best, k]; };
    /* 한 자리에 붓는다. v는 지금 빠르기 */
    const pour = (x, y, v, dl) => {
      if (Math.hypot(x, y) > .97) return; const [d, i] = near(x, y), hot = v > fast, r = (SHAPES[key].thin || 1) * clamp(.088 - (v - IDEAL) * .036, .038, .1) + (v < slow ? Math.min(.05, still * .05) : 0); drop(x, y, r, hot ? clamp(.75 - (v - fast) * .35, .18, .7) : 1, hot);
      if (d < tol * 2.4) { const near1 = 1 - clamp((d - tol * .22) / (tol * 1.15), 0, 1), sp = hot ? clamp(1 - (v - fast) * 1.3, .08, 1) : 1, val = near1 * sp; for (let j = Math.max(0, prog + 1); j <= i; j++) q[j] = j < i - 5 ? val * .4 : val; /* 건너뛴 자리는 조금만 쳐 준다 */ q[i] = Math.max(q[i], val); if (i > prog) { prog = i; drawn.push([x, y]); } if (hot) cause.fast += dl; if (near1 < .45) cause.off += dl * .6; } else { off += dl; cause.off += dl; } };
    const quality = () => { let a = 0; for (const v of q) a += v; return clamp(a / L.n * 1.03 - Math.min(.35, off * .16) - Math.min(.25, blob * .07), 0, 1); };
    const serve = () => {
      if (state !== 'pour') return; const s = quality(), pct = Math.round(s * 100), extra = SKILL * s ** 1.4, price = won(BASE + (s < .3 ? 0 : extra)); state = 'show'; down = auto = false; pen = null; cups++; sum += s * s; earn += s < .3 ? BASE : price; log.push({ s, name: SHAPES[key].name, off, blob, price }); dirty = true;
      G.tween(.45, k => { reveal = k; dirty = true; }, 'out'); const good = s >= .72, great = s >= .88, mid2 = s >= .45; tips = great ? tips + 1 : tips;
      guest.act(good ? 'cheer' : mid2 ? 'wave' : 'think', 1.2); guest.mood(good ? 'happy' : mid2 ? 'talk' : 'sad', 1.4); if (good) boss.act('cheer', 1);
      const why = off > blob && off > .25 ? $t('선 밖으로 번졌어요') : blob > .8 ? $t('거품이 뭉쳤어요') : prog < L.n * .85 ? $t('그림이 덜 됐어요') : $t('조금 흐려졌어요');
      if (mid2) { g.hit(great ? $t('최고의 솜씨!') : good ? $t('또렷해요!') : $t('귀여워요'), 0, 1.9, -.6); g.fx.burst(0, 1.4, 0, ['#ffcf45', '#fff', '#ff9fb0'], great ? 34 : good ? 20 : 8, 4); G.sfx('register'); } else g.miss(why, 0, 1.9, -.6);
      g.say($t`점선과 <b>${pct}%</b> 닮음 · ${great ? $t('“작품이네요!”') : good ? $t('“정말 예뻐요!”') : mid2 ? $t('“마음이 느껴져요”') : `“${why}…”`}<br>${G.chips([[$t('커피'), money(BASE)], [$t('솜씨 값'), '+' + money(price - BASE)]])}`); say(great ? $t('완벽한 솜씨!') : good ? $t('좋은 솜씨!') : why); next = .95; };
    fresh();
    return {
      update(dt) {
        boss.update(dt, 0); guest.update(dt, 0); leaving.forEach(c => c.update(dt, 3));
        if (state === 'show') { if ((next -= dt) <= 0) { const o = cup; G.tween(.2, k => o.position.x = -9 * k, 'lin', () => { fresh(); G.tween(.25, k => o.position.x = lerp(9, 0, k), 'out'); }); state = 'swap'; } }
        else if (state === 'pour') {
          cup.rotation.y += spin * dt;
          if (auto) { /* 저절로 붓기: 선을 따라 나아가되 손이 떨린다. 화살표로 떨림을 잡는다. */
            if ((turnT -= dt) <= 0) { turnT = G.rand(.9, 1.6); const a = Math.random() * TAU, z = [.06, .085, .1, .11][T]; dx = Math.cos(a) * z; dy = Math.sin(a) * z; } ox += dx * dt; oy += dy * dt; sTime += dt * IDEAL / .03; const i = Math.min(L.n - 1, sTime), a = L.p[Math.floor(i)], b = L.p[Math.min(L.n - 1, Math.floor(i) + 1)], f = i % 1; if (Math.hypot(ox, oy) > tol * 2.6 || sTime > L.n + 25) { auto = false; pen = null; ox = oy = 0; off += .4; g.miss($t('우유가 빗나갔어요'), 0, 1.9, -.6); } want = { x: lerp(a[0], b[0], f) + ox, y: lerp(a[1], b[1], f) + oy }; }
          else if (down && down !== true) want = local(down);
          const on = (down || auto) && want; if (on) {
            if (!pen) { pen = { x: want.x, y: want.y }; speed = IDEAL; }
            const tx = auto ? want.x : G.damp(pen.x, want.x, 26, dt), ty = auto ? want.y : G.damp(pen.y, want.y, 26, dt), l = Math.hypot(tx - pen.x, ty - pen.y); speed = G.damp(speed, l / Math.max(dt, .004), 9, dt);
            if (!begun && near(tx, ty)[0] < tol * 2.1 && near(tx, ty)[1] < 12) { begun = true; G.sfx('pop'); }
            if (begun) { const n = Math.max(1, Math.ceil(l / .02)); for (let i = 1; i <= n; i++) pour(lerp(pen.x, tx, i / n), lerp(pen.y, ty, i / n), speed, l / n); if (speed < slow) { still += dt; if (still > .3) { blob += dt; cause.slow += dt; } } else still = 0; } else if (Math.hypot(tx, ty) < 1) say($t('⭐ 별에서 시작해요'));
            pen.x = tx; pen.y = ty; if (begun) say(near(tx, ty)[0] > tol * 1.7 ? $t('⭐ 쪽으로 돌아가요') : speed > fast ? $t('너무 빨라요! 흐려져요') : speed < slow ? $t('조금 더 움직여요') : $t('딱 좋아요!'));
            needle.style.left = clamp(speed / (fast * 1.45), 0, 1) * 100 + '%'; if (prog >= L.n - 3) serve();
          } else { pen = null; still = 0; if (begun && state === 'pour') say($t('이어서 부어요')); }
          dirty = true; }
        /* 주전자와 우유 줄기 */
        const flow = state === 'pour' && (down || auto) && pen && begun, h = flow ? .75 : 1.5, p = pen ? world(pen.x, pen.y) : L && prog >= 0 && state === 'pour' ? world(...L.p[prog]) : state === 'pour' ? world(...L.p[0]) : [3.5, 1.7]; hold.position.set(G.damp(hold.position.x, p[0], pen ? 40 : 11, dt), G.damp(hold.position.y, H + h, 12, dt), G.damp(hold.position.z, p[1], pen ? 40 : 11, dt)); tilt.rotation.x = 0; pot.rotation.x = 0; tilt.rotation.z = 0; tiltT = G.damp(tiltT, flow ? .95 : .25, 10, dt); tilt.rotation.order = 'YXZ'; tilt.rotation.x = tiltT;
        stream.visible = !!flow; if (flow) { const y = hold.position.y - H, w = clamp(1.25 - speed * .3, .55, 1.3); stream.scale.set(w, y, w); stream.position.set(hold.position.x, H + y / 2, hold.position.z); }
        if (dirty) { tex.userData.redraw(); dirty = false; }
      },
      down(p) { if (state !== 'pour') return; auto = false; down = { x: p.x, y: p.y }; pen = null; }, move(p) { if (down) down = { x: p.x, y: p.y }; }, up() { down = false; },
      key(k) {
        if (state !== 'pour') return; if (k === ' ' || k === 'Enter') { auto = !auto; down = false; pen = null; if (auto) { sTime = Math.max(0, prog); G.sfx('tap'); } return; }
        const n = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k]; if (n && auto) { const a = -cup.rotation.y, c = Math.cos(a), s = Math.sin(a); ox += (n[0] * c - n[1] * s) * .035; oy += (n[0] * s + n[1] * c) * .035; } },
      perf: () => .2 + .85 * sum / goal, status: () => $t`☕ ${cups}잔　💰 ${earn.toLocaleString($t.loc)}원`, detail: () => $t`라테 ${cups}잔 · 평균 ${cups ? Math.round(log.reduce((a, l) => a + l.s, 0) / cups * 100) : 0}% 닮음 · ${earn.toLocaleString($t.loc)}원`,
      notes() {
        const out = []; if (!log.length) return [{ ok: false, t: $t('완성한 라테가 없어요'), y: $t('별에서 시작해 점선 끝까지 천천히 따라가 봐요.') }]; const best = log.reduce((a, l) => l.s > a.s ? l : a), low2 = log.reduce((a, l) => l.s < a.s ? l : a), made = log.reduce((a, l) => a + l.price - BASE, 0);
        out.push({ ok: made > cups * SKILL * .45, t: $t`커피 값 ${money(BASE)}에 솜씨 값을 모두 <b>${made.toLocaleString($t.loc)}원</b> 더 받았어요`, y: $t('재료는 똑같아요. 더 받은 돈은 솜씨가 만든 값어치예요.') });
        out.push({ ok: best.s >= .72, t: $t`가장 잘 그린 잔은 <b>${best.name}</b> (${Math.round(best.s * 100)}%)`, y: best.s >= .72 ? $t`이 잔은 ${money(best.price)}에 팔렸어요. 예쁜 잔은 사진으로 퍼져 새 손님도 데려와요.` : $t('빠르기 막대를 초록에 맞추면 그림이 훨씬 또렷해져요.') });
        const w = Object.entries(cause).sort((a, b) => b[1] - a[1])[0]; if (low2.s < .72) out.push({ ok: false, t: $t`<b>${low2.name}</b> 라테는 ${Math.round(low2.s * 100)}%만 닮았어요`, y: { fast: $t('너무 빨리 부으면 우유가 얇게 퍼져 흐려져요. 서두르면 한 잔은 빨라도 값은 떨어져요.'), slow: $t('한곳에 오래 부으면 거품이 뭉쳐요. 멈추지 말고 고르게 움직여요.'), off: $t('선 밖으로 나가면 그림이 번져요. 반짝이는 별을 눈으로 먼저 따라가요.') }[w[0]] });
        if (T > 1) out.push({ ok: tips > 1, t: $t`아주 잘 그린 잔이 <b>${tips}잔</b>이에요`, y: $t('다른 가게에 없는 그림이라면 손님은 값보다 특별함을 보고 찾아와요.') }); return out; },
      bot() { if (state !== 'pour') return; if (!auto) return this.key(' '); const a = cup.rotation.y, c = Math.cos(a), s = Math.sin(a), x = ox * c - oy * s, y = ox * s + oy * c; if (Math.abs(x) > .02) this.key(x > 0 ? 'ArrowLeft' : 'ArrowRight'); if (Math.abs(y) > .02) this.key(y > 0 ? 'ArrowDown' : 'ArrowUp'); },
      now: () => ({ state, L, prog, cup, R, H, world, q: L && quality(), key })
    };
  }
};
G.PLAY.latte.shapes = SHAPES;
})();
