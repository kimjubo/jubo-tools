/* 사장님 아바타(얼굴·옷·펫 각 8종), 직원 6명, 동물 이웃. 모두 코드로 만든 자체 모델이다. */
'use strict';
(() => {
const { box, sph, cyl, cone, caps, tor, lathe, extrude, rot, group, at, bake } = G;
const INK = '#40312c';

/* ── 표정 ── 캔버스에 그려 얼굴 곡면에 붙인다. 상태: open blink happy talk sad */
const FW = 512, FH = 360, faceCache = new Map();
function drawFace(x, f, st) {
  const cx = FW / 2, ey = FH * .47, gap = f.gap || 86, my = FH * (f.mouthY || .72);
  x.lineCap = x.lineJoin = 'round';
  x.fillStyle = f.blush || '#ff9d8f'; x.globalAlpha = .5;
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * (gap + 50), ey + 58, 30, 19, 0, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  if (f.freckles) { x.fillStyle = '#c47a4d'; for (const s of [-1, 1]) for (const [a, b] of [[34, 44], [52, 52], [68, 42]]) { x.beginPath(); x.arc(cx + s * (gap - 34 + a), ey + b, 4, 0, 7); x.fill(); } }
  if (f.patch) { x.fillStyle = f.patch; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * (gap + 4), ey + 8, 46, 58, s * .45, 0, 7); x.fill(); } }
  const line = f.patch ? '#fff' : (f.ink || INK);
  for (const s of [-1, 1]) {
    const px = cx + s * gap; x.strokeStyle = line; x.fillStyle = f.ink || INK; x.lineWidth = 11;
    const arc = (up) => { x.beginPath(); x.arc(px, ey + (up ? 14 : -12), 27, up ? Math.PI * 1.12 : Math.PI * .12, up ? Math.PI * 1.88 : Math.PI * .88); x.stroke(); };
    if (st === 'blink') arc(false);
    else if (st === 'happy' || (f.eye === 'smile' && st !== 'sad')) arc(true);
    else {
      const w0 = { round: 24, tall: 22, spark: 28, sleepy: 27, lash: 24, cat: 23, dot: 15 }[f.eye] || 23, h0 = { round: 27, tall: 38, spark: 34, sleepy: 27, lash: 32, cat: 32, dot: 18 }[f.eye] || 32, w = w0 * 1.22, h = h0 * 1.2;
      if (f.patch) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px, ey, w + 5, h + 5, 0, 0, 7); x.fill(); }
      x.fillStyle = f.ink || INK; x.beginPath(); x.ellipse(px, ey, w, h, 0, 0, 7); x.fill();
      if (f.iris) { x.fillStyle = f.iris; x.beginPath(); x.ellipse(px, ey + h * .3, w * .68, h * .55, 0, 0, 7); x.fill(); x.fillStyle = f.ink || INK; x.beginPath(); x.ellipse(px, ey + h * .12, w * .38, h * .36, 0, 0, 7); x.fill(); }
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px - w * .32, ey - h * .38, w * .34, h * .28, 0, 0, 7); x.fill(); x.beginPath(); x.arc(px + w * .34, ey + h * .35, w * .17, 0, 7); x.fill();
      if (f.eye === 'sleepy') { x.fillStyle = f.skin; x.fillRect(px - 36, ey - 42, 72, 34); x.beginPath(); x.moveTo(px - 32, ey - 7); x.lineTo(px + 32, ey - 7); x.stroke(); }
      if (f.eye === 'lash') { x.lineWidth = 8; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(px + s * (12 + k * 6), ey - 28 + k * 11); x.lineTo(px + s * (25 + k * 9), ey - 43 + k * 15); x.stroke(); } }
      if (f.eye === 'cat') { x.lineWidth = 9; x.beginPath(); x.moveTo(px - s * 20, ey - 30); x.quadraticCurveTo(px + s * 14, ey - 40, px + s * 36, ey - 25); x.stroke(); }
    }
    if (f.brow) { x.strokeStyle = f.brow; x.lineWidth = f.browW || 11; const b = st === 'sad' ? -13 : (f.browTilt || 0); x.beginPath(); x.moveTo(px - 24, ey - 61 + (s < 0 ? -b : b) * .5); x.quadraticCurveTo(px, ey - 72, px + 24, ey - 61 + (s < 0 ? b : -b) * .5); x.stroke(); }
  }
  if (f.noMouth) return;
  x.strokeStyle = f.lip || '#8c4a42'; x.lineWidth = 9;
  if (st === 'talk' || st === 'happy' || f.mouth === 'open' && st !== 'sad') {
    x.fillStyle = '#a13f40'; x.beginPath(); x.moveTo(cx - 34, my - 7); x.quadraticCurveTo(cx, my + 1, cx + 34, my - 7); x.quadraticCurveTo(cx + 26, my + (st === 'talk' ? 32 : 40), cx, my + (st === 'talk' ? 32 : 40)); x.quadraticCurveTo(cx - 26, my + 36, cx - 34, my - 7); x.fill();
    x.fillStyle = '#ff9a93'; x.beginPath(); x.ellipse(cx, my + 25, 15, 8, 0, 0, 7); x.fill();
  } else if (st === 'sad') { x.beginPath(); x.arc(cx, my + 25, 24, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); }
  else if (f.mouth === 'cat') { for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 13, my - 5, 13, .1, Math.PI - .1); x.stroke(); } }
  else if (f.mouth === 'smirk') { x.beginPath(); x.moveTo(cx - 18, my + 3); x.quadraticCurveTo(cx + 12, my + 14, cx + 26, my - 9); x.stroke(); }
  else if (f.mouth === 'small') { x.beginPath(); x.arc(cx, my - 6, 12, .2, Math.PI - .2); x.stroke(); }
  else { x.beginPath(); x.arc(cx, my - 20, 29, .35, Math.PI - .35); x.stroke(); }
}
const faceMat = (f, st) => {
  const k = JSON.stringify(f) + st;
  if (!faceCache.has(k)) { const m = new THREE.MeshStandardMaterial({ map: G.canvas(FW, FH, x => drawFace(x, f, st)), transparent: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2 }); m.userData.shared = true; faceCache.set(k, m); }
  return faceCache.get(k);
};
const R = .5;
const faceGeo = new THREE.SphereGeometry(R * 1.006, 30, 20, Math.PI / 2 - 1, 2, 1.02, 1.42); faceGeo.userData.shared = true;

/* ── 뼈대 ── */
function rig() {
  const root = new THREE.Group(), all = new THREE.Group(); root.add(all);
  const p = { root, all };
  for (const n of ['body', 'head', 'armL', 'armR', 'legL', 'legR']) { p[n] = new THREE.Group(); }
  p.body.position.y = .4; p.head.position.set(0, .52, 0); p.armL.position.set(-.235, .4, 0); p.armR.position.set(.235, .4, 0); p.armL.rotation.z = -.42; p.armR.rotation.z = .42;
  p.legL.position.set(-.135, .4, 0); p.legR.position.set(.135, .4, 0);
  p.body.add(p.head, p.armL, p.armR); all.add(p.body, p.legL, p.legR);
  /* 머리·팔은 몸에 딸려 있으므로 각각 따로 병합한다. */
  p.head.userData.live = p.armL.userData.live = p.armR.userData.live = true;
  p.holdL = at(new THREE.Group(), 0, -.42, .05); p.holdR = at(new THREE.Group(), 0, -.42, .05);
  p.holdL.userData.live = p.holdR.userData.live = true; p.armL.add(p.holdL); p.armR.add(p.holdR);
  return p;
}
const both = fn => { fn(-1); fn(1); };
const torso = (p, c) => p.body.add(lathe([[0, -.03], [.27, -.03], [.315, .05], [.305, .2], [.245, .38], [.15, .48], [0, .5]], c));
const sleeves = (p, c, skin, long = true, puff = 0) => [p.armL, p.armR].forEach(a => {
  if (long) a.add(caps(.088 + puff, .2, c, 0, -.15, 0)); else a.add(caps(.1 + puff, .06, c, 0, -.07, 0), caps(.07, .2, skin, 0, -.18, 0));
  a.add(sph(.092, skin, 0, -.36, 0));
});
const legs = (p, c, shoe, skin, long = true) => [p.legL, p.legR].forEach(l => {
  if (long) l.add(cyl(.125, .115, .32, c, 0, -.15, 0)); else l.add(cyl(.135, .14, .16, c, 0, -.08, 0), cyl(.085, .08, .22, skin, 0, -.22, 0));
  l.add(sph(.135, shoe, 0, -.33, .045, 1, .66, 1.4));
});
const skirt = (p, c, w = .43, h = .3, trim) => { p.body.add(lathe([[.25, .12], [.33, -.02], [w, -h], [w - .03, -h - .01], [.2, -.05]], c)); if (trim) p.body.add(rot(tor(w - .01, .022, trim, 0, -h, 0), Math.PI / 2)); };
const collar = (p, c) => both(s => p.body.add(rot(box(.15, .05, .1, c, s * .085, .455, .15, .02), .6, s * .3, s * -.5)));
const buttons = (p, c, n = 3, x0 = 0) => { for (let i = 0; i < n; i++) p.body.add(sph(.022, c, x0, .32 - i * .11, .272 + i * .022)); };

/* ── 얼굴 8종 ── */
const cap = (c, tilt = -.42, size = 1.07, open = 1.42) => { const g = new THREE.SphereGeometry(R * size, 30, 16, 0, Math.PI * 2, 0, open); return rot(G.mesh(g, c), tilt); };
const bangs = (h, c, list) => list.forEach(([x, y, z, sx, sy, r]) => h.add(rot(sph(.2, c, x, y, z, sx, sy, .5), -.25, x * .9, r || 0)));
const top = m => { m.userData.top = true; return m; };
G.FACES = [
  { name: '햇살 단발', desc: '늘 웃는 해바라기 사장님', skin: '#ffdcc0', hair: '#8a5a3a', eye: 'round', iris: '#a86a3b', mouth: 'open', brow: '#754a2e',
    build(h, c) { h.add(cap(c, -.36)); both(s => h.add(sph(.26, c, s * .4, -.12, -.1, .62, 1.35, 1))); h.add(sph(.44, c, 0, -.1, -.18, 1.02, 1, .8)); bangs(h, c, [[-.24, .29, .37, .95, .55, .35], [.05, .33, .41, 1, .5, -.1], [.28, .27, .35, .8, .55, -.4]]); h.add(top(rot(tor(.5, .035, '#ffc94f', 0, .06, .02, Math.PI), .12)), top(sph(.08, '#ff8f6b', .34, .39, .1))); } },
  { name: '단정한 안경', desc: '숫자에 강한 꼼꼼한 사장님', skin: '#ffd5b5', hair: '#2f3040', eye: 'dot', mouth: 'small', brow: '#2f3040', browW: 13,
    build(h, c) { h.add(cap(c, -.44)); bangs(h, c, [[-.2, .34, .33, 1.25, .55, .5], [.2, .33, .35, 1.2, .52, -.32]]); h.add(top(sph(.2, c, .12, .47, .12, 1.5, .5, 1))); both(s => { h.add(rot(tor(.125, .017, '#c8743c', s * .165, .025, .5), -.05, s * .3)); h.add(sph(.09, this.skin, s * .52, -.04, 0, .6, 1, .8)); }); h.add(rot(box(.08, .02, .02, '#c8743c', 0, .035, .54, .01))); } },
  { name: '몽글 곱슬', desc: '주근깨가 매력인 개구쟁이', skin: '#f8c9a0', hair: '#c65f36', eye: 'spark', iris: '#5c9a63', mouth: 'smirk', freckles: true, brow: '#a84c28',
    build(h, c) { h.add(cap(c, -.35)); const r = G.rng(5); for (let i = 0; i < 30; i++) { const a = r() * 6.28, b = r() * 1.45, y = Math.cos(b) * .46 + .1, q = Math.sin(b) * .5, z = Math.sin(a) * q; if (z > .2 && y < .32) continue; const m = sph(.15, c, Math.cos(a) * q * 1.05, y, z - .04); h.add(y > .32 ? top(m) : m); } both(s => h.add(sph(.15, c, s * .46, -.02, .05), sph(.14, c, s * .46, -.2, -.06))); } },
  { name: '양갈래 땋기', desc: '눈빛이 반짝이는 아이디어왕', skin: '#ffe0cd', hair: '#5b3a6e', eye: 'cat', iris: '#8d63c4', mouth: 'cat', brow: '#5b3a6e', blush: '#ff8fae',
    build(h, c) { h.add(cap(c, -.4)); bangs(h, c, [[-.26, .28, .36, .75, .7, .2], [-.09, .3, .43, .65, .68, .05], [.09, .3, .43, .65, .68, -.05], [.26, .28, .36, .75, .7, -.2]]); both(s => { h.add(sph(.06, '#ffd05c', s * .5, -.02, -.08)); [[.55, -.13, .14], [.59, -.29, .12], [.6, -.43, .1], [.58, -.55, .075]].forEach(([x, y, r]) => h.add(sph(r, c, s * x, y, -.04))); h.add(sph(.05, '#ff7f9f', s * .59, -.5, -.03, 1.4, .6, 1.4)); }); } },
  { name: '은빛 쪽머리', desc: '골목을 다 아는 푸근한 사장님', skin: '#f5cda9', hair: '#d9d8e2', eye: 'smile', mouth: 'smile', brow: '#b9b6c4', blush: '#ff8f7d',
    build(h, c) { h.add(cap(c, -.42)); bangs(h, c, [[-.22, .33, .34, 1.2, .5, .42], [.22, .33, .34, 1.2, .5, -.42]]); h.add(top(sph(.2, c, 0, .56, -.12)), top(rot(cyl(.022, .022, .55, '#5fa98a', 0, .56, -.12), 0, 0, 1.3)), top(sph(.05, '#ff7a6b', .27, .63, -.12))); both(s => h.add(sph(.045, '#7ed0b2', s * .5, -.16, .05))); } },
  { name: '콧수염 신사', desc: '카리스마 넘치는 멋쟁이', skin: '#e8b48b', hair: '#54382b', eye: 'tall', noMouth: true, brow: '#54382b', browW: 17, browTilt: 7,
    build(h, c) { h.add(cap(c, -.5, 1.05, 1.42)); h.add(top(rot(sph(.24, c, -.06, .42, .22, 1.7, .55, .9), 0, 0, .2)), top(sph(.17, c, .24, .43, .24, 1.1, .62, .9))); both(s => { h.add(rot(sph(.12, c, s * .1, -.185, .485, 1.15, .5, .5), 0, s * .2, s * .35)); h.add(rot(sph(.055, c, s * .235, -.17, .455, 1.3, .55, .6), 0, s * .4, s * .7)); h.add(sph(.1, c, s * .48, -.02, .02, .5, 1.3, 1)); }); } },
  { name: '높은 포니테일', desc: '에너지 넘치는 운동파', skin: '#a86f4c', hair: '#2b2028', eye: 'lash', iris: '#6b3e26', mouth: 'open', brow: '#2b2028', blush: '#e2694f', lip: '#7a2f2c',
    build(h, c) { h.add(cap(c, -.5, 1.06)); bangs(h, c, [[-.17, .37, .31, 1.3, .4, .45], [.2, .36, .32, 1.1, .4, -.45]]); const t = group(sph(.13, '#ffd34d', 0, .47, -.3, 1.2, .7, 1.2), sph(.25, c, 0, .7, -.36), sph(.25, c, .2, .62, -.52), sph(.22, c, .4, .42, -.52, .9, 1.2, .9), sph(.16, c, .5, .17, -.48, .8, 1.4, .8), sph(.09, c, .53, -.02, -.44, .7, 1.4, .7)); h.add(t); both(s => h.add(rot(tor(.07, .016, '#ffd34d', s * .52, -.17, .04), 0, 1.2))); } },
  { name: '졸린 민트', desc: '느긋하지만 할 땐 하는 사장님', skin: '#ffe6d6', hair: '#74cdb6', eye: 'sleepy', iris: '#3c8f8a', mouth: 'small', brow: '#4fa892', blush: '#ffb0a3',
    build(h, c) { h.add(cap(c, -.36)); [[-.3, .46, .05, .5], [-.1, .56, .08, .15], [.12, .55, .05, -.2], [.32, .44, .03, -.55], [0, .5, -.22, 0], [-.25, .4, -.3, .5], [.25, .4, -.3, -.5]].forEach(([x, y, z, r]) => h.add(top(rot(cone(.15, .32, c, x, y, z, 10), z < -.1 ? -.6 : .1, 0, r)))); bangs(h, c, [[-.27, .27, .36, .6, .78, .35], [-.08, .26, .44, .6, .85, .12], [.12, .29, .43, .6, .72, -.12], [.29, .27, .35, .6, .75, -.35]]); both(s => h.add(sph(.15, c, s * .45, -.08, .04, .55, 1.4, .9))); } }
];
/* 직원용 추가 얼굴 */
const STAFF_FACES = [
  { skin: '#ffdcc0', hair: '#a9693c', eye: 'round', iris: '#8a5630', mouth: 'open', brow: '#8a5630', build(h, c) { G.FACES[0].build.call(this, h, c); } },
  { skin: '#ffd9bd', hair: '#54382f', eye: 'tall', iris: '#7a4a35', mouth: 'smile', brow: '#54382f', build(h, c) { h.add(cap(c, -.42)); bangs(h, c, [[-.22, .32, .35, 1.1, .55, .5], [.22, .32, .35, 1.1, .55, -.5]]); h.add(sph(.23, c, 0, .56, -.1), rot(tor(.2, .05, '#6fb89a', 0, .43, -.06), 1.4)); both(s => h.add(rot(sph(.1, '#6fb89a', s * .15, .4, .12, 1.3, .7, .5), 0, 0, s * .5), sph(.09, c, s * .47, -.15, .1, .5, 1.6, .7))); } },
  null,
  { skin: '#ffd6bc', hair: '#c4493f', eye: 'lash', iris: '#8a4a2b', mouth: 'open', brow: '#a23a32', build(h, c) { h.add(cap(c, -.4)); bangs(h, c, [[-.2, .32, .37, 1.1, .6, .35], [.18, .33, .38, 1.1, .55, -.3]]); h.add(sph(.25, c, -.3, .45, -.28), sph(.22, c, -.5, .26, -.32), sph(.18, c, -.58, .04, -.28), sph(.12, c, -.56, -.14, -.2)); both(s => h.add(rot(sph(.11, '#5fd0cf', -.2 + s * .12, .52, -.08, 1.3, .75, .5), 0, 0, s * .5))); } },
  null,
  { skin: '#ffd5b5', hair: '#584238', eye: 'round', iris: '#6a4a38', mouth: 'smile', brow: '#584238', build(h, c) { G.FACES[7].build.call(this, h, c); both(s => h.add(rot(tor(.13, .016, '#5d4a40', s * .17, .02, .5), 0, s * .3))); } }
];

/* ── 옷 8종 ── hat(h)은 모자를 켰을 때만 붙는다. */
const chefHat = h => h.add(cyl(.36, .35, .2, '#ffffff', 0, .5, -.05), sph(.25, '#ffffff', -.2, .68, -.03), sph(.25, '#ffffff', .2, .68, -.03), sph(.25, '#ffffff', 0, .7, .13), sph(.25, '#ffffff', 0, .7, -.22), sph(.24, '#ffffff', 0, .78, -.04));
G.OUTFITS = [
  { name: '제빵사', desc: '갓 구운 빵 냄새가 나는 옷', color: '#ffffff', build(p, sk) { torso(p, '#fffdf8'); sleeves(p, '#fffdf8', sk); legs(p, '#6f8fb5', '#8a5a3c', sk); both(s => buttons(p, '#e8a34d', 3, s * .09)); p.body.add(rot(tor(.17, .05, '#e2584f', 0, .45, .02), 1.35), sph(.06, '#e2584f', 0, .39, .22)); skirt(p, '#f6efe2', .36, .16); }, hat: chefHat },
  { name: '사장님 정장', desc: '중요한 계약이 있는 날', color: '#37507e', build(p, sk) { torso(p, '#37507e'); sleeves(p, '#37507e', sk); legs(p, '#2f4468', '#3a2a26', sk); p.body.add(rot(extrude([[-.1, .2], [.1, .2], [0, -.16]], .03, '#ffffff', 0, .27, .255, .01), -.22), rot(extrude([[-.035, .16], [.035, .16], [.05, -.13], [0, -.19], [-.05, -.13]], .02, '#e4574d', 0, .27, .29, .008), -.22), box(.09, .06, .03, '#ffd66b', .17, .3, .235, .01)); collar(p, '#ffffff'); }, hat: h => h.add(cyl(.35, .37, .36, '#2d3f63', 0, .62, -.05), cyl(.55, .55, .045, '#2d3f63', 0, .44, -.05), cyl(.375, .378, .09, '#e4574d', 0, .5, -.05)) },
  { name: '카페 앞치마', desc: '커피 향이 밴 초록 앞치마', color: '#4f9a77', build(p, sk) { torso(p, '#fff6e6'); for (let i = 0; i < 4; i++) p.body.add(rot(tor(.312 - i * .017 - (i > 2 ? .02 : 0), .018, '#c9805a', 0, .06 + i * .1, 0), Math.PI / 2)); sleeves(p, '#fff6e6', sk, false); legs(p, '#5a4a42', '#3f302b', sk); p.body.add(rot(box(.34, .34, .05, '#4f9a77', 0, .2, .275, .04), -.2), rot(box(.44, .28, .05, '#4f9a77', 0, -.04, .31, .05), -.05), rot(box(.2, .1, .03, '#3d7f60', 0, -.03, .35, .02), -.05)); both(s => p.body.add(rot(box(.045, .3, .03, '#3d7f60', s * .11, .4, .15, .01), -.9))); }, hat: h => h.add(sph(.42, '#4f9a77', .08, .44, -.04, 1.15, .42, 1.1), cyl(.03, .03, .1, '#3d7f60', .1, .64, -.04)) },
  { name: '뚝딱 멜빵', desc: '무엇이든 고치는 작업복', color: '#4d7fc0', build(p, sk) { torso(p, '#ffd25a'); sleeves(p, '#ffd25a', sk, false); legs(p, '#4d7fc0', '#b5713c', sk); p.body.add(lathe([[0, -.04], [.285, -.04], [.33, .05], [.32, .16], [.3, .16], [0, .1]], '#4d7fc0'), rot(box(.32, .24, .05, '#4d7fc0', 0, .24, .265, .03), -.2), rot(box(.18, .1, .03, '#3e6aa5', 0, .24, .3, .02), -.2)); both(s => p.body.add(rot(box(.055, .3, .03, '#4d7fc0', s * .125, .4, .16, .01), -.85), sph(.03, '#ffe9a8', s * .125, .34, .245))); }, hat: h => { const g = new THREE.SphereGeometry(.53, 24, 12, 0, 6.3, 0, 1.35); h.add(at(G.mesh(g, '#ffc531'), 0, .14, -.03), cyl(.62, .62, .045, '#ffc531', 0, .24, .03), box(.13, .1, .85, '#ffe08a', 0, .62, -.03, .05)); } },
  { name: '고운 한복', desc: '명절에도, 개업날에도', color: '#ff9db0', build(p, sk) { torso(p, '#fff3d6'); sleeves(p, '#fff3d6', sk, true, .03); [p.armL, p.armR].forEach(a => a.add(cyl(.12, .125, .06, '#e86a86', 0, -.28, 0))); legs(p, '#ffffff', '#e86a86', sk); skirt(p, '#ee6f8b', .47, .33, '#ffd66b'); p.body.add(rot(box(.055, .36, .03, '#e86a86', -.045, .37, .22, .01), -.3, 0, -.45), rot(box(.055, .36, .03, '#e86a86', .045, .37, .215, .01), -.3, 0, .45), rot(box(.07, .33, .025, '#8b5fb0', .06, .13, .315, .01), -.05, 0, .08), rot(box(.18, .06, .04, '#8b5fb0', .09, .28, .28, .02), 0, 0, .3)); }, hat: h => h.add(rot(cyl(.2, .22, .1, '#3a3038', 0, .54, .02), .1), sph(.07, '#ffd66b', 0, .62, .03), sph(.05, '#e86a86', .13, .6, .05), sph(.05, '#5fb99b', -.13, .6, .05)) },
  { name: '포근 후드', desc: '음악을 들으며 일하는 날', color: '#7fd1c0', build(p, sk) { torso(p, '#7fd1c0'); sleeves(p, '#7fd1c0', sk, true, .015); legs(p, '#4b4f63', '#ffffff', sk); p.body.add(rot(tor(.2, .085, '#66bcaa', 0, .45, -.04), 1.75), rot(box(.3, .15, .06, '#66bcaa', 0, .08, .3, .05), -.05), sph(.09, '#fff6d8', 0, .28, .245, 1, 1, .35)); both(s => p.body.add(caps(.013, .1, '#ffffff', s * .06, .33, .25))); }, hat: h => { h.add(rot(tor(.56, .045, '#ff8a6b', 0, .02, 0, Math.PI))); both(s => h.add(rot(cyl(.17, .17, .12, '#ff8a6b', s * .56, -.02, 0), 0, 0, 1.57), rot(cyl(.13, .13, .14, '#ffe3d6', s * .53, -.02, 0), 0, 0, 1.57))); } },
  { name: '노란 우비', desc: '비 오는 날 배달도 거뜬', color: '#ffd23f', build(p, sk) { torso(p, '#ffd23f'); sleeves(p, '#ffd23f', sk, true, .02); legs(p, '#ffd23f', '#3f7fc4', sk, false); [p.legL, p.legR].forEach(l => l.add(cyl(.12, .12, .2, '#3f7fc4', 0, -.24, 0))); skirt(p, '#ffd23f', .42, .2, '#f0b41e'); p.body.add(box(.02, .5, .02, '#f0b41e', 0, .14, .32, .01)); buttons(p, '#ffffff', 3, .06); }, hat: h => h.add(at(G.mesh(new THREE.SphereGeometry(.58, 24, 12, 0, 6.3, 0, 1.36), '#ffd23f'), 0, .13, -.02), rot(lathe([[.48, 0], [.7, -.09], [.71, -.12], [.48, -.04]], '#f7c62f', 0, .27, -.03), .1)) },
  { name: '여름 휴가', desc: '마음만은 바닷가 사장님', color: '#ff7f5f', build(p, sk) { torso(p, '#ff7f5f'); sleeves(p, '#ff7f5f', sk, false, .01); legs(p, '#f7e7c6', '#c98d56', sk, false); const r = G.rng(9); for (let i = 0; i < 16; i++) { const a = i * .83, y = .02 + r() * .33, q = y > .22 ? .275 - (y - .22) * .3 : .315; p.body.add(sph(.042, G.pick(['#fff2c4', '#ffd34d', '#5fc4b0']), Math.sin(a) * q, y, Math.cos(a) * q, 1, 1, .6)); } collar(p, '#ff9a7e'); p.body.add(rot(tor(.2, .035, '#ff9fc0', 0, .43, .03), 1.25)); }, hat: h => h.add(at(G.mesh(new THREE.SphereGeometry(.53, 24, 10, 0, 6.3, 0, 1.3), '#efcf8c'), 0, .16, -.02), cyl(.8, .83, .045, '#efcf8c', 0, .29, -.03), cyl(.51, .53, .1, '#ff7f5f', 0, .35, -.02)) }
];
const STAFF_OUTFITS = [
  { build(p, sk) { torso(p, '#ffffff'); sleeves(p, '#ffffff', sk); legs(p, '#5a7fae', '#8a5a3c', sk); p.body.add(rot(box(.36, .3, .05, '#7db4e6', 0, .2, .275, .04), -.2)); skirt(p, '#7db4e6', .39, .2); p.body.add(rot(box(.13, .1, .03, '#ff9a8a', .14, -.06, .385, .02), -.2)); }, hat: chefHat },
  { build(p, sk) { torso(p, '#7dbb9e'); sleeves(p, '#7dbb9e', sk); legs(p, '#fff', '#8a5a3c', sk); skirt(p, '#ffb9bd', .43, .3, '#ff9aa4'); p.body.add(rot(box(.1, .36, .04, '#fff8ea', 0, .25, .265, .02), -.18)); p.body.add(rot(box(.16, .15, .09, '#8a5533', -.35, -.02, .1, .03), 0, -.9)); } },
  null,
  { build(p, sk) { torso(p, '#e84f7d'); sleeves(p, '#e84f7d', sk); legs(p, '#fff7ea', '#ef5b68', sk); p.body.add(rot(box(.15, .4, .05, '#fffaf0', 0, .23, .27, .02), -.18), rot(tor(.31, .03, '#4a3a3a', 0, .02, 0), 1.57)); } },
  null,
  { build(p, sk) { torso(p, '#7f9fe0'); sleeves(p, '#ffffff', sk); legs(p, '#8a6650', '#5a3a2c', sk); collar(p, '#fff'); p.body.add(rot(box(.06, .22, .03, '#3a5fc0', 0, .33, .25, .01), -.3)); for (const y of [.02, .12]) p.body.add(rot(tor(.315, .012, '#6888cc', 0, y, 0), 1.57)); } }
];

/* ── 움직임 ── */
function animate(p, faceSpec, face) {
  let t = Math.random() * 9, blink = 2, mood = null, moodT = 0, act = null, actT = 0, talk = 0;
  const show = st => { if (face) { const m = faceMat(faceSpec, st); if (face.material !== m) face.material = m; } };
  return {
    root: p.root, parts: p, height: 1.95,
    mood(m, s = 1.5) { mood = m; moodT = s; }, act(a, s = 1.4) { act = a; actT = s; }, talk(s) { talk = s; },
    update(dt, speed = 0) {
      t += dt * (speed > .1 ? 1 + speed * .9 : 1); blink -= dt; moodT -= dt; actT -= dt; talk -= dt; if (blink < -.12) blink = G.rand(1.6, 4.5); if (actT <= 0) act = null;
      show(talk > 0 && Math.sin(t * 24) > 0 ? 'talk' : moodT > 0 ? mood : blink < 0 ? 'blink' : 'open');
      const w = G.clamp(speed / 3, 0, 1), s = Math.sin(t * 3.2), b = Math.sin(t * 2.1);
      const L = G.damp(p.legL.rotation.x, s * .85 * w, 14, dt); p.legL.rotation.x = L; p.legR.rotation.x = -L;
      let aL = -s * .8 * w, aR = s * .8 * w, zL = -.42, zR = .42, hop = 0;
      if (act === 'wave') { aR = 0; zR = 2.55 + Math.sin(t * 13) * .3; } if (act === 'cheer') { zL = -2.6 + Math.sin(t * 12) * .15; zR = 2.6 - Math.sin(t * 12) * .15; hop = Math.abs(Math.sin(t * 7)) * .22; }
      if (act === 'think') { aR = -2; zR = -.35; } if (act === 'carry') { aL = aR = -1.35; zL = .12; zR = -.12; } if (act === 'drive') { aL = aR = -1.15; zL = -.2; zR = .2; } if (act === 'sad') { p.head.rotation.x = .3; }
      p.armL.rotation.x = G.damp(p.armL.rotation.x, aL, 14, dt); p.armR.rotation.x = G.damp(p.armR.rotation.x, aR, 14, dt); p.armL.rotation.z = G.damp(p.armL.rotation.z, zL, 14, dt); p.armR.rotation.z = G.damp(p.armR.rotation.z, zR, 14, dt);
      p.all.position.y = Math.abs(Math.cos(t * 3.2)) * .07 * w + hop; p.body.scale.set(1 - b * .008, 1 + b * .015, 1 - b * .008);
      p.head.rotation.z = Math.sin(t * 1.1) * .03 + s * .035 * w; if (act !== 'sad') p.head.rotation.x = G.damp(p.head.rotation.x, w * .07, 8, dt); p.all.rotation.z = -s * .035 * w;
    }
  };
}
const HY = .41;
function human(faceSpec, outfit, hat = true) {
  const p = rig(), hd = at(new THREE.Group(), 0, HY, 0); hd.scale.set(1.07, .97, 1);
  hd.add(sph(R, faceSpec.skin, 0, 0, 0), sph(.045, faceSpec.skin, 0, -.055, .505, 1.1, .85, .9));
  const hair = new THREE.Group(); faceSpec.build(hair, faceSpec.hair); if (hat && outfit.hat) { [...hair.children].forEach(o => o.userData.top && hair.remove(o)); outfit.hat(hair); }
  hd.add(hair); p.head.add(hd);
  outfit.build(p, faceSpec.skin); p.body.add(cyl(.09, .1, .1, faceSpec.skin, 0, .5, 0));
  return finish(p, hd, faceSpec);
}
function finish(p, hd, spec) {
  [p.head, p.armL, p.armR, p.legL, p.legR].forEach(bake); bake(p.body);
  const face = new THREE.Mesh(faceGeo, faceMat(spec, 'open')); face.position.copy(hd.position); face.scale.copy(hd.scale); p.head.add(face);
  return animate(p, spec, face);
}
G.boss = a => { const c = human(G.FACES[a.face], G.OUTFITS[a.outfit], a.hat !== false); c.isBoss = true; return c; };

/* ── 동물 이웃 ── */
const SPEC = {
  bear: { c: '#b9845a', m: '#f1d8b4', ear: 'round', nose: '#5a3a2c' }, cat: { c: '#f2b36b', m: '#fff1da', ear: 'point', nose: '#e88b86', mouth: 'cat', eye: 'cat' }, rabbit: { c: '#fbe9ee', m: '#ffffff', ear: 'long', nose: '#f191a3', inner: '#ffb9c6' },
  dog: { c: '#e9d2ae', m: '#fffaf0', ear: 'flop', earC: '#a6714a', nose: '#4a3630' }, duck: { c: '#fff0b8', beak: '#ff9f43', ear: 'none' }, pig: { c: '#ffc0c4', m: '#ff9fa9', ear: 'fold', snout: true }, frog: { c: '#9bd27c', m: '#d9f0b8', ear: 'frog', wide: true },
  sheep: { c: '#fff7ec', skin: '#e8c5a6', ear: 'wool' }, panda: { c: '#fffdf8', m: '#ffffff', ear: 'round', earC: '#3b3438', nose: '#3b3438', patch: '#3b3438', limb: '#3b3438' }, fox: { c: '#ec8a4e', m: '#fff6e8', ear: 'point', nose: '#3f2f2b', limb: '#6a4336', eye: 'cat' }, mouse: { c: '#c5c3d3', m: '#f3f0f7', ear: 'big', nose: '#f191a3', inner: '#ffc3cf' }
};
G.SPECIES = Object.keys(SPEC);
function animal(sp, { shirt = '#6fb6d9', pants = '#5b6b8a', dress = false, coat = null, goggles = false, bow = null, scale = 1, eye } = {}) {
  const q = SPEC[sp], p = rig(), skin = q.skin || q.c, limb = q.limb || skin, hd = at(new THREE.Group(), 0, HY, 0); hd.scale.set(1.1, .96, 1);
  const spec = { skin, eye: eye || q.eye || (sp === 'mouse' ? 'dot' : 'round'), mouth: q.mouth || 'smile', mouthY: q.m ? .775 : .72, noMouth: !!q.beak || q.snout, patch: q.patch, gap: q.patch ? 92 : 98 };
  hd.add(sph(R, skin));
  if (q.m) { const w = q.wide ? 1.9 : 1.15; if (q.snout) { hd.add(rot(cyl(.15, .16, .1, q.m, 0, -.07, .5), 1.5)); both(s => hd.add(sph(.03, '#c96b78', s * .055, -.065, .56, .8, 1.2, .5))); } else { hd.add(sph(.2, q.m, 0, -.17, .355, w, .74, .72)); if (q.nose) hd.add(sph(.058, q.nose, 0, -.075, .515, 1.3, .85, .8)); } }
  if (q.beak) { hd.add(sph(.17, q.beak, 0, -.08, .5, 1.15, .42, 1), sph(.14, q.beak, 0, -.14, .48, 1, .3, .9)); }
  if (q.belly) hd.add(sph(.44, q.belly, 0, -.04, .1, .88, .85, .93));
  const ec = q.earC || skin;
  both(s => {
    if (q.ear === 'round') hd.add(sph(.16, ec, s * .37, .37, -.02, 1, 1, .7), sph(.095, q.earC ? ec : q.m, s * .37, .37, .08, 1, 1, .5)); if (q.ear === 'big') hd.add(sph(.25, ec, s * .45, .36, -.05, 1, 1, .4), sph(.17, q.inner, s * .45, .36, .03, 1, 1, .3));
    if (q.ear === 'point') hd.add(rot(cone(.19, .34, ec, s * .31, .46, 0, 12), 0, 0, s * -.35), rot(cone(.11, .22, q.m, s * .31, .45, .08, 10), .1, 0, s * -.35));
    if (q.ear === 'long') hd.add(rot(caps(.11, .42, ec, s * .19, .72, -.03), 0, 0, s * -.16), rot(caps(.06, .34, q.inner, s * .19, .71, .055), 0, 0, s * -.16));
    if (q.ear === 'flop') hd.add(rot(sph(.2, ec, s * .5, .08, 0, .45, 1.35, .85), 0, 0, s * .22)); if (q.ear === 'fold') hd.add(rot(cone(.15, .22, '#ff9fa9', s * .33, .44, .06, 10), .5, 0, s * -.5));
    if (q.ear === 'frog') hd.add(sph(.18, skin, s * .25, .42, .1)); if (q.ear === 'wool') hd.add(rot(sph(.14, skin, s * .55, .04, 0, 1.2, .55, .6), 0, 0, s * -.4));
  });
  if (q.ear === 'wool') { const r = G.rng(3); for (let i = 0; i < 26; i++) { const a = r() * 6.28, b = r() * 1.5, y = Math.cos(b) * .5, z = Math.sin(a) * Math.sin(b) * .48; if (z > .24 && y < .3) continue; hd.add(sph(.15, q.c, Math.cos(a) * Math.sin(b) * .5, y + .05, z)); } }
  if (sp === 'duck') hd.add(rot(cone(.07, .2, skin, 0, .56, -.02), -.4), rot(cone(.06, .16, skin, .07, .54, -.04), -.3, 0, -.5));
  if (bow) both(s => hd.add(rot(sph(.11, bow, .22 + s * .11, .48, .15, 1.2, .75, .5), 0, 0, s * .4)));
  if (goggles) { hd.add(rot(tor(.5, .04, '#8a5a3c', 0, .16, 0), 1.2)); both(s => hd.add(rot(cyl(.13, .13, .1, '#e0a94c', s * .15, .4, .33), .75), rot(cyl(.1, .1, .12, '#9bdcff', s * .15, .41, .34), .75))); }
  p.head.add(hd);
  torso(p, coat || shirt); sleeves(p, coat || shirt, limb, !!coat || !dress); if (dress) { skirt(p, shirt, .42, .26, '#ffffff'); legs(p, limb, limb, limb, false); } else legs(p, pants, q.limb ? limb : '#8a5a3c', limb);
  if (coat) { skirt(p, coat, .4, .24); p.body.add(rot(box(.16, .42, .05, shirt, 0, .2, .272, .02), -.17)); } else if (!dress) p.body.add(rot(tor(.31, .02, '#ffffff', 0, .13, 0), 1.57));
  if (['cat', 'fox', 'mouse', 'dog'].includes(sp)) p.body.add(rot(caps(sp === 'fox' ? .12 : .05, .32, ec, 0, .1, -.42), -1)); if (['bear', 'rabbit', 'panda', 'sheep'].includes(sp)) p.body.add(sph(.1, q.m || q.c, 0, .03, -.34));
  const c = finish(p, hd, spec); c.root.scale.setScalar(scale); return c;
}
G.animal = animal;
G.randomGuest = () => animal(G.pick(G.SPECIES.filter(x => x !== 'panda')), { shirt: G.pick(['#6fb6d9', '#f08a7a', '#ffcf5e', '#8dc48a', '#b79be0', '#ff9fbc', '#5fc0b5']), pants: G.pick(['#5b6b8a', '#7a5a48', '#4f7a68']), dress: Math.random() > .55, bow: Math.random() > .7 ? '#ff7f9f' : null });

/* ── 컴보이64 ── */
function robot() {
  const p = rig(), hd = at(new THREE.Group(), 0, HY, 0), T = '#45bfd0', W = '#fff6e6', D = '#454a5c', O = '#e0a146';
  hd.add(box(1.05, .8, .74, T, 0, 0, 0, .2), box(.94, .68, .7, W, 0, 0, .06, .16), box(.8, .54, .06, '#1d2a3a', 0, 0, .4, .08), cyl(.03, .03, .22, D, 0, .5, 0), sph(.1, G.mat('#7ff0ff', { emissive: '#4fe0ff', emissiveIntensity: .9 }), 0, .66, 0)); both(s => hd.add(rot(cyl(.13, .13, .1, O, s * .56, 0, 0), 0, 0, 1.57)));
  p.head.add(hd); p.body.add(box(.6, .52, .46, T, 0, .2, 0, .14), box(.42, .36, .06, W, 0, .2, .23, .04), box(.62, .07, .48, '#9a78d0', 0, .1, 0, .02), sph(.05, '#7ab85a', -.04, .28, .27, 1.2, .7, .4), sph(.05, '#7ab85a', .05, .3, .27, 1.2, .7, .4));
  [p.armL, p.armR].forEach(a => a.add(caps(.06, .1, D, 0, -.06, 0), caps(.11, .1, T, 0, -.22, 0), sph(.09, D, 0, -.38, 0))); [p.legL, p.legR].forEach(l => l.add(cyl(.07, .07, .2, D, 0, -.1, 0), sph(.17, T, 0, -.3, .04, 1, .75, 1.3)));
  const f = { ink: '#7ff0ff', eye: 'smile', mouth: 'smile', lip: '#7ff0ff', blush: 'rgba(0,0,0,0)', skin: '#1d2a3a', gap: 76, mouthY: .72 };
  [p.head, p.armL, p.armR, p.legL, p.legR].forEach(bake); bake(p.body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.74, .52), faceMat(f, 'open')); face.geometry.userData.shared = true; face.position.set(0, HY + .01, .437); p.head.add(face);
  return animate(p, f, face);
}
/* 새 동료 열 명은 동물 이웃이다. 호두는 진짜 강아지라서 펫 모델을 쓴다. */
const CREW = { 6: ['rabbit', { shirt: '#c98d6b', dress: true, bow: '#7a4632' }], 7: ['dog', { shirt: '#4f9fd6', pants: '#33507a', scale: .95 }], 8: ['bear', { shirt: '#e0803f', pants: '#4a5f7d', scale: 1.08 }], 9: ['cat', { coat: '#5b5f8f', shirt: '#ffcf45', pants: '#3d4163' }], 11: ['duck', { shirt: '#ffffff', pants: '#39507a', scale: .92 }], 12: ['sheep', { coat: '#8fcab8', shirt: '#ffffff', pants: '#6a8f86' }], 13: ['fox', { coat: '#2f5d8a', shirt: '#ff8f6b', pants: '#263f5e' }], 14: ['frog', { shirt: '#d9695a', pants: '#54627a', goggles: true }], 15: ['mouse', { coat: '#ffffff', shirt: '#7dbb9e', pants: '#7a86a0', goggles: true, scale: .95 }] };
const dogCrew = () => { const p = G.pet(0), root = new THREE.Group(); p.root.scale.setScalar(1.75); root.add(p.root, rot(tor(.3, .05, '#e84f5d', 0, .62, .2), 1.35)); return { root, height: 1.4, mood() {}, talk() {}, act() { p.joy(1.2); }, update: (dt, sp) => p.update(dt, sp) }; };
G.staff = id => {
  if (id === 10) return dogCrew(); if (CREW[id]) return animal(...CREW[id]);
  if (id === 2) return animal('panda', { coat: '#c3a8ec', shirt: '#6f9a72', pants: '#5a8a6c', goggles: true });
  if (id === 4) return robot();
  const c = human(STAFF_FACES[id], STAFF_OUTFITS[id]);
  if (id === 0) { const b = bake(group(cyl(.2, .15, .14, '#b9834f', 0, 0, .12), sph(.11, '#e0a05a', -.07, .1, .12, 1.4, .7, .8), sph(.1, '#eab671', .08, .1, .15, 1, .8, 1))); b.rotation.x = .2; c.parts.holdL.add(b); }
  if (id === 1) c.parts.holdL.add(rot(box(.2, .26, .06, '#7a4632', 0, 0, .1, .02), .3)); if (id === 3) c.parts.holdR.add(bake(group(rot(cyl(.06, .15, .26, '#fff', 0, 0, .18), -1.57), rot(cyl(.155, .155, .03, '#e8453c', 0, 0, .31), 1.57)))); if (id === 5) c.parts.holdR.add(rot(box(.16, .22, .04, '#4b6b7c', 0, 0, .1, .02), .3));
  return c;
};

/* ── 펫 8종 ── */
const eyes = (g, y, z, gap = .1, r = .032) => both(s => g.add(sph(r, '#2f2622', s * gap, y, z, 1, 1.2, .6), sph(r * .35, '#ffffff', s * gap - r * .3, y + r * .5, z + r * .5)));
const quad = (g, c, foot = c) => both(s => g.add(sph(.075, foot, s * .12, .06, .15, 1, .8, 1.1), sph(.075, foot, s * .12, .06, -.13, 1, .8, 1.1)));
G.PETS = [
  { name: '시바 "콩이"', desc: '꼬리로 말해요', build(g, t) { const c = '#eaa35c', w = '#fff6e6'; quad(g, c, w); g.add(sph(.21, c, 0, .23, -.02, 1, .9, 1.25), sph(.17, w, 0, .19, .08, .85, .8, 1)); const h = at(group(sph(.23, c, 0, 0, 0, 1.05, .95, .95), sph(.13, w, 0, -.07, .13, 1.35, .8, .9), sph(.036, '#3a2c28', 0, -.03, .245)), 0, .47, .14); eyes(h, .04, .2); both(s => h.add(rot(cone(.085, .16, c, s * .14, .22, 0, 10), 0, 0, s * -.25), sph(.028, w, s * .09, .11, .185))); t.add(sph(.075, c, 0, .08, 0), sph(.07, w, 0, .15, .05)); at(t, 0, .33, -.26); return h; } },
  { name: '고양이 "나비"', desc: '도도하지만 다정해요', build(g, t) { const c = '#8c8a9a', w = '#ffffff'; quad(g, c, w); g.add(sph(.19, c, 0, .22, -.02, 1, .9, 1.3)); const h = at(group(sph(.23, c, 0, 0, 0, 1.1, .92, .92), sph(.1, w, 0, -.07, .15, 1.3, .75, .9), sph(.025, '#ff9aa5', 0, -.035, .245)), 0, .46, .14); eyes(h, .03, .2, .105, .036); both(s => { h.add(rot(cone(.09, .17, c, s * .15, .21, 0, 4), 0, .78, s * -.2)); [-.02, .03].forEach(y => h.add(rot(box(.16, .008, .008, '#ffffff', s * .22, -.06 + y, .18, .003), 0, s * .5, s * y * 6))); }); [.06, 0, -.06].forEach(x => h.add(box(.025, .08, .02, '#6a6878', x, .19, .1, .01))); t.add(rot(caps(.035, .3, c, 0, .16, 0), -.2), sph(.045, w, 0, .34, -.03)); at(t, 0, .25, -.25); return h; } },
  { name: '토끼 "솜이"', desc: '깡충깡충 앞장서요', hop: 1.8, build(g, t) { const c = '#fff4ee', p = '#ffb6c4'; quad(g, c); g.add(sph(.21, c, 0, .22, -.03, 1, .95, 1.15)); const h = at(group(sph(.21, c), sph(.022, p, 0, -.03, .205)), 0, .46, .12); eyes(h, .03, .18); both(s => h.add(rot(caps(.055, .22, c, s * .09, .32, -.02), -.1, 0, s * -.15), rot(caps(.028, .17, p, s * .09, .32, .025), -.1, 0, s * -.15), sph(.03, p, s * .15, -.05, .145, 1, .6, .4))); t.add(sph(.085, '#ffffff')); at(t, 0, .24, -.28); return h; } },
  { name: '병아리 "삐약"', desc: '뒤뚱뒤뚱 따라와요', build(g, t) { const c = '#ffdc5c'; both(s => g.add(sph(.05, '#ff9f3c', s * .08, .03, .03, 1, .5, 1.5), rot(sph(.1, '#ffcf3a', s * .2, .24, 0, .4, .85, 1.1), 0, 0, s * .3))); g.add(sph(.22, c, 0, .24, 0, 1, .95, 1)); const h = at(group(sph(.18, c), rot(cone(.045, .1, '#ff9f3c', 0, -.02, .2, 8), 1.57), rot(cone(.03, .1, c, 0, .2, 0, 6), -.3), rot(cone(.025, .08, c, .035, .19, 0, 6), -.2, 0, -.5)), 0, .48, .05); eyes(h, .03, .16, .085); both(s => h.add(sph(.03, '#ffab7a', s * .12, -.04, .13, 1, .6, .4))); t.add(rot(cone(.06, .12, c, 0, 0, 0, 8), -2)); at(t, 0, .3, -.22); return h; } },
  { name: '아기 판다 "구름"', desc: '대나무 간식을 좋아해요', build(g, t) { const w = '#fffdf8', k = '#3b3438'; quad(g, k); g.add(sph(.23, w, 0, .25, -.02, 1.02, .95, 1.1), sph(.2, k, 0, .29, .06, 1.12, .55, .85)); const h = at(group(sph(.25, w, 0, 0, 0, 1.1, .92, .92), sph(.03, k, 0, -.045, .235, 1.3, .8, .8)), 0, .53, .12); both(s => h.add(sph(.08, k, s * .2, .19, -.02), rot(sph(.07, k, s * .1, .015, .19, .9, 1.2, .5), 0, 0, s * .5), sph(.024, '#ffffff', s * .095, .03, .23), sph(.013, k, s * .095, .03, .25))); t.add(sph(.06, w)); at(t, 0, .25, -.28); return h; } },
  { name: '펭귄 "뽀득"', desc: '배로 미끄러지는 게 특기', build(g, t) { const b = '#4f6a9a', w = '#ffffff', o = '#ffb03b'; both(s => g.add(sph(.065, o, s * .09, .035, .06, 1.1, .5, 1.5), rot(sph(.13, b, s * .22, .27, 0, .35, 1.1, .7), 0, 0, s * .35))); g.add(sph(.22, b, 0, .27, 0, 1, 1.12, .95), sph(.19, w, 0, .25, .06, .95, 1.05, .9)); const h = at(group(sph(.2, b), sph(.155, w, 0, -.02, .075, 1.05, .9, .9), rot(cone(.04, .1, o, 0, -.03, .23, 8), 1.57), rot(tor(.17, .045, '#ff7a6b', 0, -.16, 0), 1.57)), 0, .57, .02); eyes(h, .035, .19, .08); t.add(rot(cone(.06, .1, b, 0, 0, 0, 6), -2)); at(t, 0, .12, -.2); return h; } },
  { name: '거북이 "느림"', desc: '느려도 꾸준한 게 최고', build(g, t) { const c = '#8ecb7a', s1 = '#a9794c'; quad(g, c); g.add(at(G.mesh(new THREE.SphereGeometry(.28, 20, 10, 0, 6.3, 0, 1.57), s1), 0, .13, -.03), rot(tor(.27, .045, '#e4c58c', 0, .14, -.03), 1.57), sph(.09, '#c08f5e', 0, .38, -.03, 1, .4, 1)); for (let i = 0; i < 6; i++) g.add(sph(.07, '#c08f5e', Math.cos(i * 1.047) * .19, .3, Math.sin(i * 1.047) * .19 - .03, 1, .6, 1)); const h = at(group(sph(.16, c, 0, 0, 0, 1, 1, 1.05), sph(.09, c, 0, -.1, -.08)), 0, .33, .32); eyes(h, .03, .145, .075); both(s => h.add(sph(.028, '#ff9f8a', s * .11, -.04, .11, 1, .6, .4))); t.add(rot(cone(.045, .12, c, 0, 0, 0, 8), -1.8)); at(t, 0, .1, -.32); return h; } },
  { name: '고슴도치 "밤송이"', desc: '놀라면 동글동글 말아요', build(g, t) { const c = '#f2d3aa', b = '#8a6048'; quad(g, c); g.add(sph(.22, c, 0, .22, .03, 1, .9, 1.05)); const r = G.rng(12); for (let i = 0; i < 60; i++) { const a = r() * 6.28, q = r() * 1.7, x = Math.sin(q) * Math.cos(a), y = Math.cos(q), z = Math.sin(q) * Math.sin(a) * .95; if (z > .45) continue; const m = cone(.045, .15, i % 3 ? b : '#a87a5c', x * .24, .25 + y * .23, z * .27 - .05, 5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z - .3).normalize()); g.add(m); } const h = at(group(sph(.165, c, 0, 0, 0), rot(cone(.075, .14, c, 0, -.03, .17, 10), 1.57), sph(.035, '#3a2c28', 0, -.03, .25)), 0, .31, .2); eyes(h, .04, .145, .08); both(s => h.add(sph(.05, c, s * .12, .13, .02), sph(.028, '#ff9f8a', s * .11, -.04, .11, 1, .6, .4))); return h; } }
];
G.pet = i => {
  const P = G.PETS[i], root = new THREE.Group(), body = new THREE.Group(), tail = new THREE.Group(); const head = P.build(body, tail); head.userData.live = tail.userData.live = true; body.add(head, tail); bake(head); bake(tail); bake(body); root.add(body); body.scale.setScalar(1.12);
  let t = Math.random() * 5, joy = 0;
  return { root, joy(s = 1.2) { joy = s; }, update(dt, speed = 0) { joy -= dt; t += dt * (1 + speed * .7); const w = G.clamp(speed / 2.5, 0, 1), k = Math.abs(Math.sin(t * 4)); body.position.y = k * .11 * w * (P.hop || 1) + (joy > 0 ? Math.abs(Math.sin(t * 9)) * .28 : 0); body.scale.set(1.12, 1.12 * (1 + (k - .5) * .1 * w + Math.sin(t * 2.4) * .012), 1.12); head.rotation.z = Math.sin(t * 1.3) * .08; head.rotation.x = Math.sin(t * .9) * .06; tail.rotation.z = Math.sin(t * (joy > 0 || w ? 13 : 5)) * .45; } };
};

/* ── 썸네일 ── 화면 밖 렌더러로 한 번 찍어 이미지로 재사용 */
let shot; const shots = new Map();
G.snap = (key, make, { size = 220, y = 1.1, dist = 3.2, h = 1.5, yaw = .3, bg = null } = {}) => {
  if (shots.has(key)) return shots.get(key);
  if (!shot) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new THREE.Scene(); r.setPixelRatio(1); s.add(new THREE.HemisphereLight('#ffffff', '#ffe0c0', 2.1)); const d = new THREE.DirectionalLight('#fff3df', 2.2); d.position.set(2, 4, 5); s.add(d); shot = { r, s, c: new THREE.PerspectiveCamera(30, 1, .1, 60) }; }
  const o = make(), root = o.root || o; o.update?.(.016, 0); root.rotation.y = yaw; shot.s.add(root); shot.r.setSize(size, size, false); shot.r.setClearColor(bg || '#000000', bg ? 1 : 0);
  shot.c.position.set(0, h, dist); shot.c.lookAt(0, y, 0); shot.r.render(shot.s, shot.c); const u = shot.r.domElement.toDataURL('image/webp', .9); shot.s.remove(root); G.dispose(root); shots.set(key, u); return u;
};
G.faceShot = i => G.snap('f' + i, () => G.boss({ face: i, outfit: 5, hat: false }), { y: 1.36, h: 1.45, dist: 2.75 });
G.outfitShot = (i, face, hat) => G.snap(`o${i}-${face}-${hat}`, () => G.boss({ face, outfit: i, hat }), { y: .98, h: 1.35, dist: 4.4 });
G.petShot = i => G.snap('p' + i, () => G.pet(i), { y: .45, h: .8, dist: 2.35, yaw: .5 });
G.staffShot = i => G.snap('s' + i, () => G.staff(i), i === 10 ? { y: .68, h: .95, dist: 3.1 } : { y: 1.05, h: 1.35, dist: 4.1 });
G.guestShot = sp => G.snap('g' + sp, () => animal(sp, { shirt: '#6fb6d9' }), { y: 1.05, h: 1.35, dist: 4.1 });
G.bossShot = a => G.snap(`b${a.face}${a.outfit}${a.hat}`, () => G.boss(a), { y: 1.38, h: 1.45, dist: 3 });
G.keeperShot = (k, make) => G.snap('k' + k, make, { y: 1.3, h: 1.4, dist: 3.1 });
})();
