/* 트럭 채우기: 크기가 다른 상자를 네모난 짐칸에 빈틈없이 넣어 내보낸다.
   문제는 늘 '꽉 찬 짐칸'을 잘라서 만들기 때문에 100%로 채우는 방법이 반드시 있다.
   파도 마을은 상자만 맞추고, 단풍 마을은 남는 상자가 섞이고, 별빛 마을은 무거운 가구를 앞쪽에 실어야 한다. */
'use strict';
(() => {
const { box, sph, cyl, tor, puffy } = G.lp, { rot, group, at, rand, pick, clamp, damp } = G;

/* 마을마다 짐칸 크기(칸), 트럭마다 상자 수, 별 셋에 필요한 점수(꽉 찬 트럭 한 대가 1점) */
const TOWN = [null,
  { w: 5, h: 4, n: [4, 5, 5, 6, 6], goal: 2.5, extra: 0, zone: 0 },
  { w: 6, h: 4, n: [5, 6, 6, 7, 7], goal: 2.2, extra: 1, zone: 0 },
  { w: 7, h: 5, n: [6, 7, 7, 8, 8], goal: 1.9, extra: 1, zone: 3 }];
const ONE = 3000; /* 꽉 채웠을 때 한 칸에 드는 배송비(원). 트럭 한 대 값 = 칸 수 × ONE */
const FULL = 3; /* 꽉 찬 트럭을 이만큼 보내거나 위 막대가 끝까지 차면 시간이 남아도 끝난다 */
const won = n => $t.small(Math.round(n));
/* 트럭 한 대는 몇 칸을 실어도 같은 돈이 든다. 반만 채우면 남는 것이 없고, 100%가 확실히 가장 좋다. */
const worth = f => f >= 1 ? 1 : Math.max(0, f - .5) * 1.1;

/* 꽉 찬 네모를 n조각으로 자른다. 한 칸짜리와 너무 긴 조각은 다시 자른다. */
const cut = (W, H, n, zone) => {
  let last = null;
  for (let t = 0; t < 600; t++) {
    const a = [{ c: 0, r: 0, w: W, h: H }];
    while (a.length < n) {
      a.sort((p, q) => q.w * q.h - p.w * p.h); const i = Math.random() < .7 ? 0 : Math.floor(Math.random() * a.length), b = a[i];
      const wide = b.w === b.h ? Math.random() < .5 : (b.w > b.h) === (Math.random() < .8), L = wide ? b.w : b.h; if (L < 2) break;
      const k = 1 + Math.floor(Math.random() * (L - 1));
      a.splice(i, 1, ...(wide ? [{ ...b, w: k }, { ...b, c: b.c + k, w: b.w - k }] : [{ ...b, h: k }, { ...b, r: b.r + k, h: b.h - k }]));
    }
    if (a.length < n || a.some(b => b.w * b.h < 2)) continue;
    last = a; const kinds = new Set(a.map(b => Math.min(b.w, b.h) + 'x' + Math.max(b.w, b.h))).size;
    if (a.every(b => Math.max(b.w, b.h) <= 4 && b.w * b.h <= 9) && a.filter(b => Math.min(b.w, b.h) === 1).length <= n / 2 && kinds >= Math.ceil(n * .55) && (!zone || a.filter(b => b.c + b.w <= zone).length >= 2)) return a;
  }
  return last;
};

/* ── 상자 모양: 한 칸에 내용물이 하나씩 보여서 크기를 셀 수 있다 ── */
const FISH = [[-.4, 0], [-.27, .13], [-.05, .18], [.14, .09], [.22, .03], [.4, .17], [.36, 0], [.4, -.17], [.22, -.03], [.14, -.09], [-.05, -.18], [-.27, -.13]].reverse();
const fish = c => group(puffy(FISH, .07, c, 0, 0, 0, .06), sph(.028, '#3b4252', -.25, .035, .085), rot(box(.03, .15, .03, '#ffffff', -.14, 0, .08, .01), 0, 0, .15));
const FURN = [
  /* 의자, 소파, 침대, 옷장, 스탠드. 위에서 보이게 눕혀 놓는다. */
  () => group(box(.34, .4, .07, '#c98d56', 0, .16, 0, .04), box(.44, .12, .1, '#e8b27a', 0, -.06, .02, .04), box(.07, .26, .07, '#a8693f', -.16, -.22, 0, .02), box(.07, .26, .07, '#a8693f', .16, -.22, 0, .02)),
  () => group(box(.76, .3, .08, '#f08f86', 0, .1, 0, .07), box(.6, .16, .1, '#ffb3a8', 0, -.08, .04, .05), box(.14, .3, .12, '#e4776d', -.37, -.04, .03, .05), box(.14, .3, .12, '#e4776d', .37, -.04, .03, .05)),
  () => group(box(.74, .46, .07, '#7fb6d9', 0, 0, 0, .06), box(.2, .34, .1, '#ffffff', -.23, 0, .04, .05), box(.07, .54, .12, '#a8693f', -.4, 0, .02, .03)),
  () => group(box(.5, .7, .08, '#b9855a', 0, 0, 0, .04), box(.21, .6, .04, '#dcab7b', -.115, 0, .06, .02), box(.21, .6, .04, '#dcab7b', .115, 0, .06, .02), sph(.03, '#ffcf45', -.04, 0, .1), sph(.03, '#ffcf45', .04, 0, .1)),
  () => group(puffy([[-.24, .06], [-.13, .34], [.13, .34], [.24, .06]].reverse(), .07, '#ffd76b', 0, 0, 0, .05), box(.05, .3, .05, '#8b6a4f', 0, -.12, 0, .02), box(.3, .07, .07, '#8b6a4f', 0, -.29, 0, .03))];
const weight = () => group(sph(.24, '#4a5068', 0, -.06, 0, 1.05, .95, .4), tor(.12, .045, '#4a5068', 0, .2, 0), box(.2, .06, .05, '#ffffff', 0, -.06, .1, .02));
const model = (T, w, h, i, heavy) => {
  const g = group(), W = w - .1, H = h - .1, up = (o, x, y, z, s = 1, turn = 0) => { o.rotation.set(-Math.PI / 2, 0, turn); o.scale.setScalar(s); g.add(at(o, x, y, z)); };
  const cells = f => { for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) f(c - w / 2 + .5, r - h / 2 + .5, r * w + c); };
  if (T === 1) {
    const c = ['#6fc0e8', '#ffb47a', '#7fd0b8', '#f29ab0', '#a7a5ec', '#ffd36b', '#8fc4f2'][i % 7];
    g.add(box(W, .5, H, c, 0, .25, 0, .1), box(W - .2, .1, H - .2, '#e2f7ff', 0, .5, 0, .05));
    cells((x, z, k) => { up(fish(['#8fa7c4', '#ff9a86', '#6fa8d8'][(i + k) % 3]), x, .6, z, .92, w >= h ? .12 * (k % 2 ? 1 : -1) : 1.57 + .12 * (k % 2 ? 1 : -1)); g.add(rot(box(.13, .1, .13, '#ffffff', x + .3, .57, z + (k % 2 ? .28 : -.28), .03), .2, k, .1)); });
  } else if (T === 2) {
    const c = ['#d99a5c', '#e8b070', '#c98d56', '#dba878'][i % 4], d = '#b57a47';
    g.add(box(W - .06, .16, H - .06, d, 0, .08, 0, .03), box(W, .42, .09, c, 0, .25, H / 2 - .05, .03), box(W, .42, .09, c, 0, .25, -H / 2 + .05, .03), box(.09, .42, H, c, W / 2 - .05, .25, 0, .03), box(.09, .42, H, c, -W / 2 + .05, .25, 0, .03));
    const a = ['#ff6a5e', '#a8d672', '#ffc24d'][i % 3]; cells((x, z, k) => g.add(sph(.34, a, x, .32, z, 1, .85, 1, 2), cyl(.02, .025, .12, '#8a5a3c', x, .65, z, 5), rot(sph(.09, '#6fb653', x + .09, .64, z, 1.3, .3, .7, 1), 0, k, 0)));
  } else {
    const c = heavy ? '#d9604f' : ['#e6b780', '#f0d3a2', '#bcd9b0', '#c3cdf0', '#f2c1cb'][i % 5], line = heavy ? '#b84a3c' : '#ffffff';
    g.add(box(W, .55, H, c, 0, .275, 0, .07)); for (let k = 1; k < w; k++) g.add(box(.035, .02, H - .14, line, k - w / 2, .555, 0, .005)); for (let k = 1; k < h; k++) g.add(box(W - .14, .02, .035, line, 0, .555, k - h / 2, .005));
    if (heavy) [-1, 1].forEach(a => [-1, 1].forEach(b => g.add(box(.22, .59, .22, '#5b6072', a * (W / 2 - .09), .29, b * (H / 2 - .09), .04))));
    up(heavy ? weight() : FURN[i % 5](), 0, .62, 0, Math.min(w, h) > 1 ? 1.5 : 1, 0);
  }
  return G.bake(g);
};

/* ── 트럭. 짐칸 가운데가 원점, 운전석은 왼쪽 ── */
const CAB = ['#ff8f6b', '#59b7a4', '#5f9fe0', '#f2b43c', '#b08be0'];
const CABL = 2.6; /* 운전석 길이(칸). 화면 배치(layout)도 이 값으로 자리를 잡는다 */
const truck = (o, n) => {
  const { w, h, zone } = o, c = CAB[n % CAB.length], g = group(), x = -w / 2 - .3 - CABL / 2;
  g.add(box(w + .3, .2, h + .3, '#7b8494', 0, -.14, 0, .06), box(w + .34, .5, .14, '#ffffff', 0, .06, -h / 2 - .1, .05), box(w + .34, .5, .14, '#ffffff', 0, .06, h / 2 + .1, .05), box(.14, .5, h + .34, '#ffffff', -w / 2 - .1, .06, 0, .05), box(w + .36, .1, .16, c, 0, .32, -h / 2 - .1, .04), box(w + .36, .1, .16, c, 0, .32, h / 2 + .1, .04), box(.16, .1, h + .36, c, -w / 2 - .1, .32, 0, .04));
  for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) g.add(box(.95, .08, .95, q < zone ? (q + r) % 2 ? '#ffb3a4' : '#ffc4b7' : (q + r) % 2 ? '#e8d3ad' : '#f3e3c4', q - w / 2 + .5, -.04, r - h / 2 + .5, .03));
  const H = h * .84; /* 앞에서부터 범퍼, 보닛, 앞유리, 지붕 */
  g.add(box(1.2, .72, H, c, x - .7, .1, 0, .24), box(1.75, 1.1, H, c, x + .42, .28, 0, .24), rot(box(.62, .1, H * .84, '#bfe6ff', x - .42, .68, 0, .05), 0, 0, .62), box(1.2, .14, H * .88, '#fffaf0', x + .6, .86, 0, .07), box(.14, .24, H * .86, '#59617a', x - 1.3, -.12, 0, .05), box(.5, .05, H * .5, '#ffffff', x - .85, .46, 0, .02));
  [-1, 1].forEach(s => { g.add(sph(.17, '#fff3a8', x - 1.24, .16, s * H * .36, .7, 1, 1), box(.14, .12, .34, c, x - .25, .56, s * (H / 2 + .16), .05), box(.7, .3, .05, '#bfe6ff', x + .5, .5, s * H / 2, .02)); [x - .55, -w / 4, w / 4].forEach((q, k) => g.add(rot(cyl(.36, .36, .3, '#454a5c', q, -.22, s * (k ? h / 2 + .24 : H / 2 + .02)), Math.PI / 2))); });
  /* 뒷문은 100%가 되면 닫힌다 */
  const doors = [-1, 1].map(s => { const d = group(box(.12, .5, h / 2 + .16, '#ffffff', 0, .06, -s * (h / 4 + .1), .05), box(.14, .1, h / 2 + .16, c, 0, .32, -s * (h / 4 + .1), .04)); d.position.set(w / 2 + .12, 0, s * (h / 2 + .2)); d.rotation.y = s * -4.71; d.userData.live = true; d.userData.s = s; g.add(d); return d; });
  G.bake(g); g.userData.doors = doors; return g;
};

/* 일 목록 그림: 옆에서 본 트럭에 크기가 다른 상자가 꼭 맞게 들어 있다 */
G.P.job_truck = arg => group(
  box(.72, .08, .46, '#7b8494', .12, -.26, 0, .03), box(.05, .5, .46, '#ffffff', .48, .0, 0, .02), box(.05, .5, .46, '#ffffff', -.25, 0, 0, .02),
  box(.3, .28, .4, '#ffb47a', -.07, -.08, 0, .04), box(.3, .2, .4, '#7fd0b8', -.07, .17, 0, .04), box(.34, .18, .4, '#8fc4f2', .27, -.13, 0, .04), box(.34, .3, .4, '#ffd36b', .27, .12, 0, .04),
  box(.36, .5, .44, '#ff8f6b', -.46, -.01, 0, .08), box(.2, .28, .42, '#ff8f6b', -.68, -.12, 0, .07), box(.16, .2, .36, '#cdeeff', -.6, .1, 0, .04), box(.18, .18, .46, '#cdeeff', -.42, .1, 0, .03), sph(.05, '#fff3a8', -.77, -.12, .14), ...[-.56, .02, .32].flatMap(x => [-1, 1].map(s => rot(cyl(.11, .11, .1, '#454a5c', x, -.33, s * .19), Math.PI / 2))),
  /* 도시락(생선 트럭)은 이름에 맞게 생선을 싣는다 */ (() => { if (arg === 'lunch') return at(rot(fish('#ff9a86'), 0, .2, .12), .08, .47, .06); const p = group(G.P[G.P[arg] ? arg : 'crate']()); p.scale.setScalar(.42); return at(p, .1, .42, .04); })());

const css = () => { if (document.getElementById('truck-style')) return; const s = document.createElement('style'); s.id = 'truck-style'; s.textContent = `
.truck-load{display:flex;align-items:center;gap:10px;justify-content:center;font-family:var(--round)}.truck-load b{font-size:32px;line-height:1.1;color:var(--coral);min-width:86px;text-align:right}.truck-load b.full{color:var(--green2)}
.truck-load i{display:block;width:min(210px,40vw);height:16px;border-radius:8px;background:#eadfc2;overflow:hidden}.truck-load u{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#ffd76b,#f79a4d);transition:width .2s}.truck-load b.full+i u{background:var(--green)}
.gctl.truck-ctl .btn{min-width:138px;touch-action:none}.gctl.truck-ctl.low{left:auto;right:12px;bottom:14px;width:136px;padding:0;flex-direction:column}
@media(max-height:520px) and (min-aspect-ratio:1/1){.truck-load{display:inline-flex}.truck-load b{font-size:24px;min-width:62px}.truck-load i{width:110px;height:12px}.truck-load+small{margin-left:10px}}.truck-load+small{font-size:16px}`; document.head.append(s); };

G.PLAY.truck = {
  how: [['📦', $t('상자를 끌어다 트럭 칸에 넣어요. 톡 누르면 돌아가요')], ['💯', $t('빈틈없이 100%를 채우면 트럭이 바로 출발해요')], ['🏁', $t`꽉 찬 트럭 ${FULL}대를 보내면 시간이 남아도 바로 끝나요`]],
  keys: $t('끌어서 넣기 · 톡 눌러 돌리기 · 키보드는 ← → 고르기, 스페이스 들기·놓기, R 돌리기'), tip: $t('큰 상자를 구석부터 넣고 작은 상자로 틈을 메워 봐요. 정 안 맞으면 ‘출고하기’로 먼저 보내도 돼요.'), time: 45,
  learn: [null, [$t('적재율'), $t('트럭 짐칸 가운데 물건이 찬 만큼을 말해요. 적재율이 높으면 같은 기름값으로 더 많이 보낼 수 있어요.')], [$t('물류비'), $t('물건을 옮기고 보관하는 데 드는 돈이에요. 꽉 찬 트럭 한 대가 반만 찬 트럭 두 대보다 훨씬 싸요.')], [$t('규모의 경제'), $t('한 번에 많이 만들거나 옮길수록 하나에 드는 돈이 줄어드는 거예요. 트럭 값은 같으니 가득 실을수록 한 칸 값이 내려가요.')]],
  setup(g) {
    css(); const T = clamp(g.meta.town || 1, 1, 3), o = TOWN[T], { w: W, h: H } = o, all = W * H, touch = matchMedia('(pointer: coarse)').matches, trips = [];
    let rig = null, pieces = [], held = null, press = null, sel = null, kb = null, phase = 'come', no = 0, bx = 0, bz = 0, tray = null, size = '', scale = 1, fingers = 0, msg = '', shown = '', wait = 0, spins = 0, wrongs = 0, heavyWrong = 0, cheer = 0, left = 0;

    /* 바닥과 짐 놓는 자리. 화면 크기가 정해진 뒤에 놓는다. */
    const GROUND = [0, '#e2bd8c', '#a9c77f', '#8f93b8'][T], PAD = [0, '#f7e2bb', '#f0dcae', '#c9cbe6'][T]; g.scene.background = new THREE.Color(GROUND); const floor = new THREE.Group(); g.scene.add(floor);
    const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, .05, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .4, depthTest: false })), edge = new THREE.Group(); ghost.renderOrder = 5; ghost.visible = false; const edgeMat = new THREE.MeshBasicMaterial({ depthTest: false, transparent: true });
    const bars = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .05, 1), edgeMat); m.renderOrder = 6; edge.add(m); return m; }); edge.visible = false; g.scene.add(ghost, edge);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(1, .06, 1), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); glow.visible = false; g.scene.add(glow);
    g.boss.root.scale.setScalar(.85); g.scene.add(g.boss.root);

    const ray = new THREE.Raycaster(), v = new THREE.Vector2(), hitp = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const ground = p => { ray.setFromCamera(v.set(p.x, p.y), g.cam); return ray.ray.intersectPlane(plane, hitp) ? { x: hitp.x, z: hitp.z } : null; }, px = (x, y) => ground({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 });
    /* 화면 크기에서 거꾸로 셈한다: 한 칸이 몇 픽셀인지 먼저 정하고 트럭과 상자 자리를 놓는다. */
    const layout = () => {
      size = innerWidth + 'x' + innerHeight; const X = innerWidth, Y = innerHeight, low = G.lowWide(), tall = X / Y < 1, top = low ? 128 : tall ? 176 : 170, bot = low ? 14 : tall ? 96 : 92, right = low ? 158 : 0;
      const U = tall ? Math.min(X / (W + .9 + CABL), (Y - top - bot) / (H * 2.1 + 1)) : Math.min((Y - top - bot) / (H + 1), (X - right - 40) / (W * 1.95 + 1.7 + CABL)), a = .13, D = Y / U / 2 / Math.tan(g.cam.fov * Math.PI / 360);
      g.view(0, D * Math.cos(a), D * Math.sin(a), 0, 0, 0, .01); g.cam.updateMatrixWorld(); let tx, r;
      if (tall) { tx = X / 2 + (CABL / 2 + .15) * U; const c = px(tx, top + (H / 2 + .35) * U); bx = c.x; bz = c.z; const y0 = top + (H + .95) * U; r = [14, y0, X - 14, Y - bot]; }
      else { const tw = Math.min(W * 1.02 * U + 40, X - right - 30 - (W + .9 + CABL) * U), all2 = (W + .9 + CABL) * U + tw, x0 = (X - right - all2) / 2; tx = x0 + (W / 2 + .6 + CABL) * U; const c = px(tx, (top + Y - bot) / 2); bx = c.x; bz = c.z; r = [x0 + (W + 1.15 + CABL) * U, top - 4, x0 + all2 + 8, Y - bot + 4]; }
      const A = px(r[0], r[1]), B = px(r[2], r[1]), C = px(r[0], r[3]), E = px(r[2], r[3]); tray = { x0: Math.max(A.x, C.x), x1: Math.min(B.x, E.x), z0: A.z, z1: C.z }; build(tall, low); if (rig && phase === 'load') rig.position.set(bx, 0, bz);
      if (pieces.length) { pack(); pieces.forEach(p => { if (p.on) spot(p); }); }
    };
    const build = (tall, low) => {
      [...floor.children].forEach(k => { floor.remove(k); G.dispose(k); }); const s = group(), t = tray, w = t.x1 - t.x0, d = t.z1 - t.z0, cx = (t.x0 + t.x1) / 2, cz = (t.z0 + t.z1) / 2; s.add(box(70, .3, 60, GROUND, 0, -.72, 0, .02));
      s.add(box(w + .1, .45, d + .1, '#ffffff', cx, -.3, cz, .18), box(w - .14, .06, d - .14, PAD, cx, -.05, cz, .02));
      const L = (x, y) => { const q = px(x, y); return [q.x, q.z]; }, put = (n, x, y, sc) => { const p = G.prop(n), [a, b] = L(x, y); p.scale.setScalar(sc); p.position.set(a, -.3, b); p.rotation.x = -.5; floor.add(p); };
      if (T === 1) { for (let i = -16; i < 17; i++) s.add(box(.05, .02, 60, '#cfa673', i * 1.7, -.565, 0, .005)); }
      if (T === 2) for (let i = 0; i < 60; i++) s.add(rot(box(.24, .03, .16, pick(['#f08a4b', '#e5b33f', '#d9604f', '#8fb765']), rand(-15, 15), -.55, rand(-11, 11), .01), 0, rand(0, 3), 0));
      /* 트럭이 드나드는 길 */
      s.add(box(60, .03, H + 1.5, T === 1 ? '#c9b59a' : T === 2 ? '#c8b48c' : '#6d7199', bx - 30 + W / 2 + .9, -.56, bz, .01)); for (let i = 0; i < 12; i++) s.add(box(.7, .02, .12, '#fff6d8', bx - W / 2 - 1.3 - CABL - i * 1.6, -.54, bz, .01));
      floor.add(G.bake(s)); const X = innerWidth, Y = innerHeight;
      if (!tall && !low) { put(T === 1 ? 'ball' : T === 2 ? 'tree' : 'cone', 60, Y - 60, 1.2); put(T === 1 ? 'crate' : T === 2 ? 'tree' : 'cone', X - 44, Y - 44, 1.1); put(T === 1 ? 'crate' : 'tree', X - 70, 110, 1.3); const [a, b] = L(118, 176); g.boss.root.visible = true; g.boss.root.position.set(a, -.4, b); g.boss.root.rotation.set(-.95, .15, 0); } else g.boss.root.visible = false;
    };
    /* 기다리는 상자를 줄지어 놓는다. 넣은 상자의 자리도 비워 두어 다른 상자가 움직이지 않게 한다. */
    const pack = () => { const w = tray.x1 - tray.x0 - .3, d = tray.z1 - tray.z0 - .3;
      for (scale = .92; scale > .3; scale -= .02) { const gap = .22, rows = [[]]; let x = 0; for (const p of pieces) { const pw = p.w * scale; if (x && x + pw > w) { rows.push([]); x = 0; } rows.at(-1).push(p); x += pw + gap; } const hs = rows.map(r => Math.max(...r.map(p => p.h * scale))), sum = hs.reduce((a, b) => a + b, 0) + gap * (rows.length - 1); if (sum > d || rows.some(r => r[0].w * scale > w)) continue;
        const free = (d - sum) / (rows.length + 1); let z = tray.z0 + .15 + free; rows.forEach((r, i) => { const rw = r.reduce((a, p) => a + p.w * scale, 0), sp = Math.min(.9, (w - rw) / (r.length + 1)); let q = (tray.x0 + tray.x1) / 2 - (rw + sp * (r.length - 1)) / 2; r.forEach(p => { p.hx = q + p.w * scale / 2; p.hz = z + hs[i] / 2; q += p.w * scale + sp; }); z += hs[i] + gap + free; }); return; } };
    const spot = p => { p.x = bx - W / 2 + p.on.c + p.w / 2; p.z = bz - H / 2 + p.on.r + p.h / 2; };

    const filled = () => pieces.reduce((a, p) => a + (p.on ? p.w * p.h : 0), 0), rate = () => filled() / all;
    /* 그 자리에 놓을 수 있으면 '', 아니면 까닭 */
    const clash = (p, c, r, w = p.w, h = p.h) => { if (c < 0 || r < 0 || c + w > W || r + h > H) return $t('짐칸 밖이에요'); if (pieces.some(q => q !== p && q.on && c < q.on.c + q.w && q.on.c < c + w && r < q.on.r + q.h && q.on.r < r + h)) return $t('다른 상자와 겹쳐요'); return p.heavy && c + w > o.zone ? $t('무거운 상자는 앞쪽 빨간 칸에!') : ''; };
    /* 든 상자에서 가장 가까운 칸을 찾는다. 조금 비껴도 들어갈 자리가 있으면 붙여 준다. */
    const snap = p => { const cf = p.x - bx + W / 2 - p.w / 2, rf = p.z - bz + H / 2 - p.h / 2; if (cf < -1.1 || rf < -1.1 || cf + p.w > W + 1.1 || rf + p.h > H + 1.1) return null; let best = null;
      for (let c = Math.floor(cf) - 1; c <= cf + 2; c++) for (let r = Math.floor(rf) - 1; r <= rf + 2; r++) { const d = Math.hypot(c - cf, r - rf); if (d < 1.05 && (!best || d < best.d) && !clash(p, c, r)) best = { c, r, d, why: '' }; } if (best) return best;
      const c = clamp(Math.round(cf), 0, W - p.w), r = clamp(Math.round(rf), 0, H - p.h); return p.w > W || p.h > H ? null : { c, r, why: clash(p, c, r) }; };

    const say = () => { const f = Math.round(rate() * 100), left = all - filled(), t = msg || (no === 1 && !filled() ? T === 1 ? $t('상자를 끌어 트럭 칸을 채워요. 톡 누르면 돌아가요') : T === 2 ? $t('상자가 하나 남아요. 꼭 맞는 것만 골라 실어요') : $t('빨간 상자는 무거워요. 앞쪽 빨간 칸에 실어요') : left ? $t`빈칸 ${left}개를 더 채워요` : $t('꽉 찼어요!')), html = `<span class="truck-load"><b class="${f >= 100 ? 'full' : ''}">${f}%</b><i><u style="width:${f}%"></u></i></span><small>${t}</small>`; if (html !== shown) g.say(shown = html); };
    const live = () => G.game?.state === 'play', ctl = () => { const e = g.controls(`<button class="btn" data-r>${$t('🔄 돌리기')}</button><button class="btn primary" data-go>${$t('🚚 출고하기')}</button>`, 'truck-ctl' + (G.lowWide() ? ' low' : ''));
      /* 한 손가락으로 상자를 든 채 다른 손가락으로도 돌릴 수 있게 누르는 순간 돈다 */
      let by = 0; e.querySelector('[data-r]').onpointerdown = () => { if (live()) { by = g.t; spin(); } }; e.querySelector('[data-r]').onclick = () => { if (g.t - by > .6) spin(); by = -9; }; e.querySelector('[data-go]').onclick = () => send(); };

    /* 새 트럭: 뒤로 들어와 선다 */
    const come = () => { const n = o.n[Math.min(no, o.n.length - 1)], cuts = cut(W, H, n, o.zone); no++; phase = 'come'; rig = truck(o, no - 1); rig.position.set(bx - 24, 0, bz); g.scene.add(rig); const r0 = rig; G.sfx('beep', { vol: .5 }); G.tween(.55, k => r0.position.x = bx - 24 * (1 - k), 'out', () => { if (rig === r0) { r0.position.set(bx, 0, bz); phase = 'load'; } });
      const list = cuts.map(q => ({ ...q })); let hv = 0; if (o.zone) G.shuffle(list.filter(q => q.c + q.w <= o.zone)).forEach(q => { if (hv < 2) { q.heavy = true; hv++; } });
      /* 남는 상자: 같은 크기가 이미 있으면 헷갈리지 않으니 다른 크기를 고른다 */
      if (o.extra) { const has = new Set(list.map(q => Math.min(q.w, q.h) + 'x' + Math.max(q.w, q.h))), c = G.shuffle([[2, 2], [1, 3], [3, 2], [1, 2], [2, 4], [1, 4]]), e = c.find(q => !has.has(Math.min(...q) + 'x' + Math.max(...q))) || c[0]; list.push({ w: e[0], h: e[1], extra: true }); }
      pieces = G.shuffle(list).sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h)).map((q, i) => { const p = { ...q, sol: q.extra ? null : { c: q.c, r: q.r, w: q.w, h: q.h }, on: null, turn: 0, a: 0, y: 0, s: .01, lift: 0, i }; p.root = model(T, q.w, q.h, i, q.heavy); /* 첫 트럭은 돌리지 않아도 맞는다 */ if (Math.random() < (no === 1 ? 0 : .45) && q.w !== q.h) { [p.w, p.h] = [p.h, p.w]; p.turn = p.a = 1; } g.scene.add(p.root); return p; });
      /* 여러 차례로 늘어놓아 보고 상자가 가장 크게 보이는 차례를 쓴다 */
      let top = 0, order = pieces; for (let i = 0; i < 80; i++) { pieces = i ? G.shuffle(pieces) : [...pieces].sort((a, b) => b.h - a.h); pack(); if (scale > top + .001) { top = scale; order = pieces; } } pieces = order; pack(); pieces.forEach(p => { p.x = p.hx; p.z = p.hz; p.root.position.set(p.x, 0, p.z); p.root.scale.setScalar(.01); }); sel = held = press = kb = null; };
    /* 출고: 꽉 차면 저절로, 아니면 단추로 */
    const sent = () => .2 + .8 * trips.reduce((a, t) => a + worth(t.f), 0) / o.goal, fulls = () => trips.filter(t => t.f >= 1).length, done = () => fulls() >= FULL || sent() >= 1.15;
    const send = () => { if (phase !== 'load' || held) return; const f = rate(), n = filled(); if (!n) { G.sfx('bad'); return g.float($t('빈 트럭은 보낼 수 없어요'), bx, .5, bz, 'bad'); }
      phase = 'go'; const cost = all * ONE, full = n === all, r0 = rig, old = pieces; trips.push({ f, n, boxes: old.filter(p => p.on).length, cost: cost / n, heavy: old.some(p => p.on && p.heavy) }); sel = null; press = null;
      msg = $t`트럭 값 ${won(cost)} ÷ ${n}칸 = 한 칸에 ${won(cost / n)}`; wait = 2.4;
      if (full) { g.hit($t('100% 가득!'), bx, .8, bz); G.sfx('great'); for (const x of [-W / 3, 0, W / 3]) g.fx.burst(bx + x, .8, bz, ['#ffcf45', '#fff', '#ff8f7a', '#6fc3a5'], 16, 4.5); g.boss.act('cheer', 1.6); g.boss.mood('happy', 2); } else { g.combo = 0; G.sfx('door'); g.float($t`${Math.round(f * 100)}%로 출발`, bx, .8, bz, f >= .85 ? '' : 'bad'); g.boss.act(f >= .85 ? 'wave' : 'think', 1.4); }
      old.forEach(p => { if (p.on) { p.gone = true; r0.attach(p.root); p.root.position.y = 0; p.root.scale.setScalar(1); p.root.rotation.y = p.turn * Math.PI / 2; } else G.tween(.25, k => p.root.scale.setScalar(Math.max(.001, scale * (1 - k))), 'out', () => { g.scene.remove(p.root); G.dispose(p.root); }); }); pieces = []; const doors = r0.userData.doors; G.tween(.2, k => doors.forEach(d => d.rotation.y = d.userData.s * -4.71 * (1 - k)), 'out');
      G.tween(full ? .32 : .15, k => { if (full) r0.position.y = Math.sin(k * Math.PI * 2) * .12; }, 'lin', () => { G.tween(.55, k => r0.position.x = bx - 26 * k * k, 'lin', () => { g.scene.remove(r0); G.dispose(r0); }); if (done()) { left = Math.ceil(g.left); msg = $t('목표를 모두 채웠어요!'); wait = 9; G.tween(.45, () => 0, 'lin', () => g.finish()); } else G.tween(.22, () => 0, 'lin', come); }); };

    const lift = p => { if (phase !== 'load' && phase !== 'come') return false; p.from = p.on ? { ...p.on, w: p.w, h: p.h, turn: p.turn } : null; p.on = null; held = sel = p; G.sfx('tap'); return true; };
    const home = p => { p.on = null; pack(); p.x = p.hx; p.z = p.hz; };
    const drop = () => { const p = held; if (!p) return; const s = phase === 'load' ? snap(p) : null; held = null; if (!kb) sel = null; kb = null;
      if (s && !s.why) { p.on = { c: s.c, r: s.r }; spot(p); G.sfx('thud', { rate: 1.25 - p.w * p.h * .05 }); g.fx.burst(p.x, .3, p.z, ['#ffffff', '#ffe27a'], 7, 1.8, .7); p.bump = 1; if (filled() === all) send(); return; }
      if (s) { wrongs++; if (s.why === $t('무거운 상자는 앞쪽 빨간 칸에!')) heavyWrong++; G.sfx('bad', { vol: .6 }); g.float(s.why, p.x, .6, p.z, 'bad'); const f = p.from; if (f) { if ((f.w !== p.w)) { p.w = f.w; p.h = f.h; p.turn = f.turn; } p.on = { c: f.c, r: f.r }; return spot(p); } } else G.sfx('tap'); home(p); };
    const spin = (p = held || sel) => { if (phase !== 'load' && phase !== 'come') return; if (!p) return g.float($t('돌릴 상자를 먼저 눌러요'), bx, .6, bz); const w = p.h, h = p.w;
      if (p.on) { let ok = null; for (let c = p.on.c - w + 1; c <= p.on.c + p.w - 1; c++) for (let r = p.on.r - h + 1; r <= p.on.r + p.h - 1; r++) { const d = Math.abs(c - p.on.c) + Math.abs(r - p.on.r); if ((!ok || d < ok.d) && !clash(p, c, r, w, h)) ok = { c, r, d }; } if (!ok) { p.shake = .35; G.sfx('bad', { vol: .5 }); return g.float($t('돌릴 자리가 없어요. 꺼내서 돌려요'), p.x, .6, p.z, 'bad'); } p.on = { c: ok.c, r: ok.r }; }
      p.w = w; p.h = h; p.turn++; spins++; G.sfx('hop', { vol: .7 }); if (p.on) spot(p); else if (p !== held) { pack(); } else if (kb) keep(); };
    const keep = () => { kb.c = clamp(kb.c, 0, W - held.w); kb.r = clamp(kb.r, 0, H - held.h); held.x = bx - W / 2 + kb.c + held.w / 2; held.z = bz - H / 2 + kb.r + held.h / 2; };
    const near = q => { let b = null, m = .55; pieces.forEach(p => { const s = p.on ? 1 : scale, x = p.on ? p.x : p.hx, z = p.on ? p.z : p.hz, d = Math.hypot(Math.max(0, Math.abs(q.x - x) - p.w * s / 2), Math.max(0, Math.abs(q.z - z) - p.h * s / 2)); if (d < m) { m = d; b = p; } }); return b; };
    const follow = q => { const p = held; if (touch) { press.ox = damp(press.ox, 0, 9, 1 / 60); p.x = q.x + press.ox; p.z = q.z - (p.h / 2 + .95); } else { p.x = q.x + press.ox; p.z = q.z + press.oz; } };

    layout(); ctl(); come(); say();
    let botAt = 0, botP = null;
    return {
      update(dt) {
        if (size !== innerWidth + 'x' + innerHeight) { layout(); ctl(); if (held && !kb) { const p = held; held = null; press = null; home(p); } }
        if (wait > 0 && (wait -= dt) <= 0) msg = ''; g.boss.update(dt, 0);
        pieces.forEach(p => { const on = p === held, s = on || p.on ? 1 : scale, c = g.cam.position, up = on ? 1 / c.y : 0; /* 든 상자는 카메라에 가까워 밖으로 밀려 보이므로 그만큼 당긴다 */ let tx = on || p.on ? p.x : p.hx, tz = on || p.on ? p.z : p.hz; tx += (c.x - tx) * up; tz += (c.z - tz) * up; if (!on && !p.on) { p.x = p.hx; p.z = p.hz; }
          const q = p.root.position, k = on ? 28 : 16; q.x = damp(q.x, tx, k, dt); q.z = damp(q.z, tz, k, dt); q.y = damp(q.y, on ? .75 : p === press?.p ? .25 : 0, 18, dt); p.s = damp(p.s, s * (p === press?.p && !on ? 1.06 : 1), 16, dt); p.bump = Math.max(0, (p.bump || 0) - dt * 4); p.root.scale.set(p.s * (1 + p.bump * .06), p.s * (1 - p.bump * .3), p.s * (1 + p.bump * .06)); p.a = damp(p.a, p.turn, 20, dt); p.shake = Math.max(0, (p.shake || 0) - dt); p.root.rotation.y = p.a * Math.PI / 2 + (p.shake ? Math.sin(p.shake * 50) * .07 : 0); });
        const s = held && phase === 'load' ? snap(held) : null; ghost.visible = edge.visible = !!s; if (s) { const x = bx - W / 2 + s.c + held.w / 2, z = bz - H / 2 + s.r + held.h / 2, c = s.why ? '#ff3b30' : '#22b45a', w = held.w, h = held.h; ghost.position.set(x, .06, z); ghost.scale.set(w - .06, 1, h - .06); ghost.material.color.set(c); edgeMat.color.set(c); [[0, -h / 2, w, .1], [0, h / 2, w, .1], [-w / 2, 0, .1, h], [w / 2, 0, .1, h]].forEach(([a, b, l, m], i) => { bars[i].position.set(x + a, .08, z + b); bars[i].scale.set(l + (i < 2 ? .1 : 0), 1, m); }); }
        glow.visible = !!sel && !held && pieces.includes(sel); if (glow.visible) { const q = sel.root.position, k = sel.on ? 1 : scale; glow.position.set(q.x, sel.on ? .5 : .02, q.z); glow.scale.set(sel.w * k + .12, 1, sel.h * k + .12); if (sel.on) glow.position.y = .02; }
        say();
      },
      down(p) { fingers++; if (held && !kb) return spin(); if (kb && held) { const h = held; held = kb = null; home(h); } const q = ground(p); if (!q) return; const b = near(q); if (!b) { sel = null; return; } press = { p: b, x: p.x, y: p.y, q }; sel = b; },
      move(p) { if (!press) return; if (Math.hypot(p.x - (press.lx ?? p.x), p.y - (press.ly ?? p.y)) > .7 && fingers > 1) return; press.lx = p.x; press.ly = p.y; const q = ground(p); if (!q) return;
        if (!held) { if (Math.hypot((p.x - press.x) * innerWidth, (p.y - press.y) * innerHeight) / 2 < 9) return; const b = press.p, k = b.on ? 1 : 1 / scale; press.ox = clamp((b.x - press.q.x) * k, -b.w / 2, b.w / 2); press.oz = clamp((b.z - press.q.z) * k, -b.h / 2, b.h / 2); if (!lift(b)) { press = null; return; } } follow(q); },
      up() { fingers = Math.max(0, fingers - 1); if (fingers) return; const p = press; press = null; if (held && !kb) drop(); else if (p && !held) spin(p.p); },
      key(k) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
        if (d) { if (held && kb) { kb.c += d[0]; kb.r += d[1]; keep(); G.sfx('tick', { vol: .5 }); } else if (pieces.length && !held) { const i = pieces.indexOf(sel); sel = pieces[(i + (d[0] + d[1] > 0 ? 1 : i < 0 ? 0 : -1) + pieces.length) % pieces.length]; G.sfx('tap'); } }
        if (k === ' ' && !press) { if (held) { const next = held; drop(); if (next.on) sel = pieces.find(p => !p.on) || null; } else { sel ||= pieces.find(p => !p.on); if (sel && phase === 'load') { const s = sel, on = s.on; if (lift(s)) { kb = on ? { c: on.c, r: on.r } : { c: 0, r: 0 }; if (!on) out: for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) if (!clash(s, c, r)) { kb = { c, r }; break out; } keep(); } } } }
        if (['r', 'R', 'ㄱ'].includes(k)) spin(); if (k === 'Backspace') { const p = kb ? held : sel; if (p) { held = kb = null; home(p); G.sfx('tap'); } } if (k === 'Enter') send(); },
      /* 싣는 중인 상자만으로는 막대가 끝까지 차지 않는다. 보내야 목표를 채운다. */
      perf: () => Math.max(sent(), phase === 'load' ? Math.min(1.14, sent() + .8 * worth(Math.min(rate(), .999)) / o.goal) : 0),
      status: () => { const n = trips.length; return $t`🚚 가득 ${fulls()}/${FULL}대${n > fulls() ? `　${$t`평균 ${Math.round(trips.reduce((a, t) => a + t.f, 0) / n * 100)}%`}` : ''}`; },
      detail: () => { const n = trips.length; return n ? $t`보낸 트럭 ${n}대 · 평균 적재율 ${Math.round(trips.reduce((a, t) => a + t.f, 0) / n * 100)}%${left ? ` ${$t`· ${left}초 남기고 끝`}` : ''}` : $t`출발한 트럭이 없어요 · 싣던 트럭 ${Math.round(rate() * 100)}%`; },
      notes: () => { const a = [], full = trips.filter(t => t.f >= 1), part = trips.filter(t => t.f < 1).sort((p, q) => p.f - q.f), left = rate(), P = t => Math.round(t.f * 100);
        if (full.length) a.push({ ok: true, t: $t`트럭 <b>${full.length}대</b>를 100%로 채웠어요`, y: $t`트럭 값 ${won(all * ONE)}을 ${all}칸이 나눠 내서, 한 칸에 ${won(ONE)}밖에 들지 않았어요.` });
        if (part.length) a.push({ ok: part[0].f >= .85, t: $t`가장 덜 찬 트럭은 <b>${P(part[0])}%</b>로 출발했어요`, y: $t`덜 채워도 트럭 값은 그대로예요. 그래서 한 칸에 ${won(part[0].cost)}, 꽉 채웠을 때보다 ${won(part[0].cost - ONE)} 더 들었어요.` });
        if (left > 0 && left < 1) a.push({ ok: left >= .8, t: $t`마지막 트럭은 <b>${Math.round(left * 100)}%</b>까지 실었어요`, y: $t('큰 상자를 구석부터 넣으면 작은 틈이 덜 생겨서 더 빨리 채울 수 있어요.') });
        if (!trips.length && !left) a.push({ ok: false, t: $t('트럭에 상자를 싣지 못했어요'), y: $t('상자를 끌어다 짐칸 위에 놓아 봐요. 초록 칸이 보이면 들어갈 수 있어요.') });
        if (o.zone && (heavyWrong || trips.some(t => t.heavy))) a.push(heavyWrong ? { ok: false, t: $t`무거운 상자를 뒤쪽에 놓으려 한 적이 <b>${heavyWrong}번</b> 있어요`, y: $t('무거운 짐이 뒤에 쏠리면 앞바퀴가 들려 위험해요. 앞쪽 자리부터 비워 둬요.') } : { ok: true, t: $t('무거운 가구를 모두 앞쪽에 잘 실었어요'), y: $t('무게가 앞쪽에 있으면 트럭이 흔들리지 않고 안전하게 달려요.') });
        else if (o.extra && full.length) a.push({ ok: true, t: $t('꼭 맞는 상자만 골라 실었어요'), y: $t('다 실을 수 없을 때는 빈틈이 가장 적은 짝을 고르고, 남은 상자는 다음 차로 보내요.') });
        else if (spins > 2 && a.length < 4) a.push({ ok: true, t: $t`상자를 <b>${spins}번</b> 돌려 가며 자리를 찾았어요`, y: $t('같은 상자도 방향을 바꾸면 꼭 맞는 자리가 생겨요. 창고에서도 이렇게 짐을 쌓아요.') });
        if (a.length < 2) a.push({ ok: wrongs < 4, t: $t`놓지 못한 자리는 <b>${wrongs}번</b>이었어요`, y: $t('놓기 전에 초록 칸인지 빨간 칸인지 보면 다시 옮기는 시간을 아낄 수 있어요.') }); return a.slice(0, 5); },
      /* 시험용: 상자와 놓을 자리의 화면 위치 */
      look: () => { const P = (x, z) => { const q = new THREE.Vector3(x, 0, z).project(g.cam); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; }; return { phase, touch, held: !!held, no, list: pieces.map(p => ({ on: !!p.on, turn: !!p.sol && p.w !== p.sol.w, extra: !p.sol, a: P(p.hx, p.hz), b: p.sol && P(bx - W / 2 + p.sol.c + p.sol.w / 2, bz - H / 2 + p.sol.r + p.sol.h / 2 + (touch ? p.sol.h / 2 + .95 : 0)) })) }; },
      /* 답을 아는 로봇: 사람처럼 상자 하나에 2초쯤 쓴다 */
      bot() { if (phase !== 'load' || g.t < botAt) return; if (held) { const s = held.sol; held.x = bx - W / 2 + s.c + held.w / 2 + .2; held.z = bz - H / 2 + s.r + held.h / 2 - .2; if (!botP) { botP = held; botAt = g.t + .4; return; } drop(); botP = null; botAt = g.t + .75; return; }
        const p = pieces.filter(p => !p.on && p.sol).sort((a, b) => b.w * b.h - a.w * a.h)[0]; if (!p) return; if (p.w !== p.sol.w) { sel = p; return spin(p); } if (lift(p)) { p.x = bx + 1; p.z = bz + .5; } }
    };
  }
};
})();
