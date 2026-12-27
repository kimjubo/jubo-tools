/* 마을: 지형·계절·시간·간판 건물·이동·카메라·이웃 */
'use strict';
(() => {
const { box, sph, cyl, cone, caps, tor, lathe, extrude, rot, group, at, bake, sign } = G;
const both = fn => { fn(-1); fn(1); };

/* ── 소품 ── 간판 위 장식과 미니게임이 함께 쓴다. */
const P = {
  bread: () => { const g = group(); for (let i = -2; i <= 2; i++) g.add(rot(sph(.3 - Math.abs(i) * .055, i % 2 ? '#d98f45' : '#e9a859', i * .2, -(Math.abs(i) ** 1.6) * .07, 0, .72, 1, 1), 0, 0, i * -.28)); return g; },
  loaf: () => { const g = group(rot(caps(.17, .45, '#dd9a52'), 0, 0, 1.57)); [-.18, 0, .18].forEach(x => g.add(rot(box(.05, .05, .24, '#f6d9a4', x, .15, 0, .02), 0, .4))); return g; },
  gold: () => { const g = group(); for (let i = -2; i <= 2; i++) g.add(sph(.3 - Math.abs(i) * .055, G.mat('#ffcb3d', { emissive: '#ffb000', emissiveIntensity: .45, metalness: .2, roughness: .35 }), i * .2, -(Math.abs(i) ** 1.6) * .07, 0, .72, 1, 1)); return g; },
  coffee: () => group(cyl(.38, .27, .55, '#ffffff'), cyl(.33, .33, .03, '#7a4a30', 0, .27, 0), rot(tor(.17, .05, '#ffffff', .4, .02, 0)), cyl(.56, .5, .06, '#ffb9c4', 0, -.3, 0), sph(.09, '#f7e6d0', 0, .29, .05, 1.4, .3, 1)),
  cabbage: () => { const g = group(sph(.34, '#a9d873')); for (let i = 0; i < 7; i++) g.add(rot(sph(.27, i % 2 ? '#7fc05c' : '#95cc68', Math.cos(i * .9) * .2, -.07, Math.sin(i * .9) * .2, .9, .9, .55), 0, -i * .9 + 1.57)); return g; },
  hammer: () => rot(group(cyl(.07, .08, .95, '#c98d56', 0, -.1, 0), box(.72, .27, .27, '#7d8798', 0, .4, 0, .07), box(.18, .32, .32, '#ff8f5f', -.28, .4, 0, .06)), 0, 0, -.5),
  robot: () => group(box(.8, .6, .55, '#8fd3ea', 0, 0, 0, .15), box(.62, .38, .05, '#24364a', 0, 0, .28, .05), sph(.06, G.mat('#8ff3ff', { emissive: '#5fe6ff', emissiveIntensity: .9 }), -.14, .02, .31), sph(.06, G.mat('#8ff3ff', { emissive: '#5fe6ff', emissiveIntensity: .9 }), .14, .02, .31), cyl(.02, .02, .2, '#667', 0, .4, 0), sph(.07, '#ff8f5f', 0, .53, 0)),
  desk: () => group(box(.95, .12, .3, '#b9834f', 0, 0, 0), cyl(.2, .26, .35, '#e4574d', 0, .24, 0), sph(.2, '#e4574d', 0, .42, 0), cyl(.27, .27, .05, '#ffd66b', 0, .1, 0)),
  crown: () => { const g = group(cyl(.4, .36, .3, '#ffcf45')); for (let i = 0; i < 6; i++) { const a = i * 1.047; g.add(cone(.12, .3, '#ffcf45', Math.cos(a) * .32, .27, Math.sin(a) * .32, 8), sph(.065, i % 2 ? '#ff6f7f' : '#62c3e8', Math.cos(a) * .32, .44, Math.sin(a) * .32)); } return g; },
  key: () => rot(group(tor(.24, .075, '#ffcf45', 0, .3, 0), box(.1, .7, .1, '#ffcf45', 0, -.25, 0, .03), box(.2, .1, .1, '#ffcf45', .12, -.38, 0, .03), box(.2, .1, .1, '#ffcf45', .12, -.54, 0, .03)), 0, 0, -.5),
  friends: () => { const g = group(); [[-.28, '#ff9d7a', '#8a5a3a'], [.28, '#7dc0e8', '#40404f']].forEach(([x, c, h]) => g.add(sph(.22, '#ffdcc0', x, .16, 0), sph(.23, h, x, .22, -.05, 1, .85, 1), sph(.26, c, x, -.22, 0, 1, .8, .8))); return g; },
  coin: () => { const c = G.mat('#ffcb3d', { metalness: .25, roughness: .35 }), d = G.mat('#f0a92a', { metalness: .2, roughness: .4 }); return rot(group(cyl(.42, .42, .12, c, 0, 0, 0, 28), cyl(.33, .33, .14, d, 0, 0, 0, 28), box(.09, .16, .36, c, 0, 0, 0, .02), box(.32, .16, .09, c, 0, 0, 0, .02)), 1.57); },
  chart: () => { const g = group(); [[-.36, .3, '#7dc0e8'], [-.12, .48, '#ffcf45'], [.12, .66, '#8dc96f'], [.36, .92, '#ff7f6b']].forEach(([x, h, c]) => g.add(box(.19, h, .24, c, x, h / 2 - .4, 0, .04))); return g; },
  book: () => rot(group(box(.72, .14, .55, '#d9604f', 0, -.1, 0, .03), box(.66, .16, .52, '#fff8e8', .03, .03, 0, .02), box(.72, .06, .55, '#d9604f', 0, .13, 0, .02), box(.07, .02, .57, '#ffcf45', .15, .17, 0, .005)), .75, -.3, .15),
  shirt: () => group(box(.5, .55, .2, '#ff8fae', 0, -.06, 0, .08), rot(box(.26, .22, .19, '#ff8fae', -.32, .12, 0, .07), 0, 0, .6), rot(box(.26, .22, .19, '#ff8fae', .32, .12, 0, .07), 0, 0, -.6), sph(.08, '#fff', 0, -.05, .1, 1, 1, .4), rot(tor(.11, .03, '#fff', 0, .22, 0, Math.PI), 0, 0, Math.PI)),
  gear: () => { const g = group(rot(tor(.28, .11, '#8fb3c9'), 0)); for (let i = 0; i < 8; i++) g.add(rot(box(.16, .16, .2, '#8fb3c9', Math.cos(i * .785) * .42, Math.sin(i * .785) * .42, 0, .03), 0, 0, i * .785)); g.add(sph(.1, '#ffcf45')); return g; },
  scooter: () => group(rot(cyl(.17, .17, .1, '#3f4048', -.36, -.25, 0), 1.57), rot(cyl(.17, .17, .1, '#3f4048', .38, -.25, 0), 1.57), box(.62, .13, .27, '#ff7f5f', 0, -.12, 0, .06), box(.34, .3, .28, '#ff7f5f', -.22, .03, 0, .08), box(.36, .08, .25, '#5a4238', -.2, .2, 0, .04), rot(box(.11, .58, .22, '#ff7f5f', .36, .06, 0, .05), 0, 0, .25), rot(cyl(.025, .025, .46, '#444', .28, .36, 0), 1.57), box(.34, .3, .32, '#ffe08a', -.32, .4, 0, .05)),
  crate: (c = '#e2a86a') => group(box(.7, .7, .7, c, 0, 0, 0, .07), box(.74, .1, .74, '#fff3da', 0, 0, 0, .02), box(.12, .73, .73, '#fff3da', 0, 0, 0, .02)),
  ball: () => group(sph(.36, G.mat('#59606e', { metalness: .4, roughness: .4 })), tor(.1, .035, '#9aa3b2', 0, .42, 0), tor(.08, .03, '#9aa3b2', 0, .57, 0)),
  register: () => group(box(.85, .3, .6, '#ff9d7a', 0, -.18, 0, .08), rot(box(.78, .28, .4, '#ffb99c', 0, .1, -.06, .06), -.5), box(.5, .26, .1, '#fff', 0, .38, -.2, .04), box(.4, .16, .04, '#6fbf8f', 0, .38, -.14, .02)),
  pencil: () => rot(group(cyl(.12, .12, .75, '#ffc93d', 0, .05, 0, 6), cyl(.125, .125, .09, '#b9c0cc', 0, .46, 0), cyl(.12, .12, .14, '#ff8fa3', 0, .57, 0), rot(cone(.12, .22, '#f6d9ae', 0, -.43, 0, 6), Math.PI), rot(cone(.045, .085, '#40404a', 0, -.5, 0, 6), Math.PI)), 0, 0, -.7),
  camera: () => rot(group(box(.7, .34, .34, '#f2f4f8', 0, .1, 0, .1), rot(cyl(.17, .17, .16, '#4a5162', .4, .08, 0), 0, 0, 1.57), rot(cyl(.11, .11, .18, '#6fd0ff', .42, .08, 0), 0, 0, 1.57), sph(.04, '#ff4f4f', -.22, .22, .16), cyl(.05, .05, .4, '#8a93a5', -.1, -.2, 0)), 0, -.5, -.15),
  talk: () => group(sph(.42, '#ffffff', 0, .05, 0, 1.15, .82, .5), rot(cone(.12, .26, '#ffffff', -.22, -.33, 0, 10), 2.7), sph(.06, '#ff8f6b', -.2, .06, .2), sph(.06, '#ffcf45', 0, .06, .215), sph(.06, '#6fc3a5', .2, .06, .2)),
  chat: (n = 'bread') => { const m = P[n](); m.scale.setScalar(.62); m.position.set(0, .06, .3); return group(sph(.5, '#ffffff', 0, .05, 0, 1.15, .86, .5), rot(cone(.14, .3, '#ffffff', -.26, -.4, 0, 10), 2.7), m); },
  menu: (c = '#5fbfae') => group(box(.72, .92, .08, '#a8693f', 0, 0, 0, .05), box(.6, .8, .04, '#fffdf4', 0, 0, .04, .02), ...[.24, .06, -.12].map((y, i) => box(i === 1 ? .3 : .42, .06, .03, i === 1 ? '#ef4f45' : c, i === 1 ? -.06 : 0, y, .065, .01)), at(rot(P.pencil(), 0, 0, .1), .32, -.2, .2)),
  oven: () => group(box(.95, .4, .6, '#c9774c', 0, -.3, 0, .06), rot(cyl(.47, .47, .6, '#e08a5c', 0, .05, 0, 24), 1.57), rot(cyl(.34, .34, .06, G.mat('#ff9a4a', { emissive: '#ff6a1f', emissiveIntensity: .6 }), 0, .05, .3, 24), 1.57), at(P.loaf(), 0, 0, .42)),
  juice: () => group(cyl(.33, .25, .3, '#ff7f92', 0, -.25, 0), cyl(.38, .33, .26, '#fffaf0', 0, .03, 0), cyl(.41, .38, .16, '#ffc247', 0, .24, 0), sph(.13, '#ff5a5f', .12, .38, .08), rot(cyl(.04, .04, .75, '#5fbfae', -.12, .45, 0), 0, 0, .25)),
  nail: () => group(at(P.hammer(), 0, .12, 0), box(.95, .16, .4, '#d9a468', 0, -.52, 0, .03), cyl(.04, .04, .3, '#9aa6b8', .38, -.32, .05), cyl(.11, .11, .05, '#9aa6b8', .38, -.16, .05)),
  star: (c = '#ffd23f') => { const pts = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? .19 : .42; pts.push([Math.cos(a) * q, Math.sin(a) * q]); } return group(extrude(pts, .14, G.mat(c, { emissive: '#ffae00', emissiveIntensity: .3, roughness: .4 }), 0, 0, 0, .05)); },
  apple: () => group(sph(.26, '#ff6257', 0, 0, 0, 1.05, .95, 1), cyl(.02, .02, .14, '#7a4a30', 0, .28, 0), rot(sph(.09, '#7fc05c', .09, .31, 0, 1.4, .4, .8), 0, 0, .4)),
  milk: () => group(box(.34, .45, .34, '#ffffff', 0, -.05, 0, .03), box(.35, .16, .35, '#6fb7e8', 0, -.08, 0, .03), rot(box(.24, .24, .33, '#ffffff', 0, .17, 0, .02), 0, 0, .785)),
  carrot: () => rot(group(rot(cone(.14, .6, '#ff9440', 0, -.05, 0), Math.PI), sph(.07, '#6fbf5a', -.05, .3, 0, .7, 1.6, .7), sph(.07, '#7fcf66', .06, .3, 0, .7, 1.6, .7)), 0, 0, .6),
  cake: () => group(cyl(.34, .34, .26, '#fff3e0', 0, -.05, 0), cyl(.35, .35, .08, '#ff9fb5', 0, .1, 0), sph(.08, '#ff5a5f', 0, .2, 0), cyl(.44, .4, .04, '#d6e9f5', 0, -.2, 0)),
  tree: () => group(cyl(.07, .1, .35, '#a0704a', 0, -.25, 0), sph(.28, '#7cc26a', 0, .1, 0), sph(.2, '#8fd07a', .14, .24, .05), sph(.2, '#6fb55f', -.15, .2, 0)),
  house: () => group(box(.6, .45, .5, '#fff0d4', 0, -.15, 0, .04), extrude([[-.42, 0], [.42, 0], [0, .38]], .58, '#e8705a', 0, .08, 0, .02), box(.15, .26, .04, '#8a5a3c', 0, -.24, .26, .02)),
  car: () => group(box(.8, .24, .42, '#6fb7e8', 0, -.08, 0, .1), box(.44, .24, .38, '#e8f6ff', 0, .12, 0, .1), ...[-1, 1].flatMap(s => [rot(cyl(.1, .1, .06, '#3f4048', s * .24, -.2, .2), 1.57), rot(cyl(.1, .1, .06, '#3f4048', s * .24, -.2, -.2), 1.57)])),
  cone: () => group(cone(.27, .7, '#ff7a3d', 0, .4, 0), cyl(.16, .2, .13, '#ffffff', 0, .38, 0), box(.62, .08, .62, '#ff7a3d', 0, .04, 0, .03)),
  bag: () => group(box(.4, .48, .26, '#d9a468', 0, 0, 0, .03), box(.2, .2, .02, '#fff3da', 0, -.03, .135, .02), rot(caps(.06, .3, '#eab671', -.07, .32, 0), 0, 0, .2), rot(caps(.06, .26, '#dd9a52', .08, .3, .03), 0, 0, -.2))
};
G.jobShot = i => G.snap('job' + i, () => { const g = group(G.prop(G.GAMES[i].icon, G.GAMES[i].arg)); g.position.y = 1; return group(g); }, { y: 1, h: 1.05, dist: 2.95, yaw: -.3 });
G.prop = (n, a) => group(bake(P[n](a)));

/* ── 건물 ── */
function flowerBox(x, y, z, w = 1.1, c = ['#ff8fae', '#ffd34d', '#ffffff']) { const g = group(box(w, .22, .3, '#a8693f', 0, 0, 0, .05)); for (let i = 0; i < 7; i++) g.add(sph(.12, '#6fae5a', (i / 6 - .5) * w * .9, .13, G.rand(-.06, .06)), sph(.075, c[i % c.length], (i / 6 - .5) * w * .9, .24, .08 + (i % 2) * .05)); return at(g, x, y, z); }
function pot(x, z, s = 1, c = '#ffffff') { const g = group(cyl(.26, .19, .36, '#c9774c', 0, .18, 0), cyl(.29, .29, .07, '#d98a5e', 0, .36, 0)); [[0, .62, 0, .24], [.16, .5, .08, .17], [-.16, .52, .05, .17]].forEach(([a, b, d, r]) => g.add(sph(r, '#69a857', a, b, d))); for (let i = 0; i < 6; i++) g.add(sph(.06, c, Math.cos(i) * .2, .56 + (i % 3) * .1, .13 + Math.abs(Math.sin(i)) * .08)); g.scale.setScalar(s); return at(g, x, 0, z); }
function win(x, y, z, w = .8, h = 1, trim = '#fff', arch = true) { const g = group(box(w + .18, h + .16, .1, trim, 0, 0, 0, .05), box(w, h, .06, G.windowMat, 0, 0, .05, .02), box(.06, h, .05, trim, 0, 0, .08, .01), box(w, .06, .05, trim, 0, .05, .08, .01)); if (arch) g.add(rot(cyl(w / 2 + .09, w / 2 + .09, .1, trim, 0, h / 2, 0, 20), 1.57), rot(cyl(w / 2, w / 2, .1, G.windowMat, 0, h / 2, .02, 20), 1.57)); return at(g, x, y, z); }
function door(x, z, c = '#9a6238', trim = '#fff3da') { return at(group(box(1.22, 2, .12, trim, 0, 1, 0, .06), rot(cyl(.61, .61, .12, trim, 0, 2, 0, 20), 1.57), box(1, 1.95, .1, c, 0, .98, .05, .04), rot(cyl(.5, .5, .1, c, 0, 1.95, .05, 20), 1.57), box(.6, .62, .05, G.windowMat, 0, 1.65, .1, .06), sph(.06, '#ffd66b', .34, 1, .14), box(1.7, .16, .8, '#d8cdbd', 0, .06, .4, .06)), x, 0, z); }
function awning(x, y, z, w, c1, c2 = '#fff9ee', dep = 1.05) { const n = Math.round(w / .42), g = group(), sw = w / n; for (let i = 0; i < n; i++) { const c = i % 2 ? c2 : c1, X = (i + .5) * sw - w / 2; g.add(rot(box(sw + .005, .07, dep, c, X, 0, dep / 2 - .05, .01), .42), rot(cyl(sw / 2, sw / 2, .06, c, X, -.24, dep * .91, 12), 1.57), box(sw, .1, .06, c, X, -.2, dep * .91, .01)); } return at(g, x, y, z); }
function lamp(x, y, z) { return at(group(box(.06, .06, .3, '#4a4048', 0, .2, .12, .01), box(.2, .28, .2, G.windowMat, 0, 0, .27, .05), cone(.18, .14, '#4a4048', 0, .2, .27, 4)), x, y, z); }
function gable(w, h, d, c, rh) { const a = Math.atan2(rh, w / 2 + .35), L = Math.hypot(rh, w / 2 + .35) + .12, g = group(), dark = '#' + new THREE.Color(c).multiplyScalar(.86).getHexString(); both(s => { const r = new THREE.Group(); r.position.set(s * (w / 4 + .17), h + rh / 2 + .02, 0); r.rotation.z = -s * a; r.add(box(L, .16, d + .7, c, 0, 0, 0, .06)); const n = Math.round((d + .6) / .5); for (let i = 0; i < n; i++) r.add(rot(caps(.12, L - .28, i % 2 ? c : dark, 0, .07, (i + .5) * (d + .6) / n - (d + .6) / 2), 0, 0, 1.57)); g.add(r); }); g.add(rot(caps(.14, d + .5, dark, 0, h + rh + .08, 0), 1.57)); return g; }

/* 가게는 stage 2부터 한 층이 더 올라간다. 문·진열대·간판은 1층 높이 h, 지붕은 꼭대기 높이 H를 따른다. */
/* 단계별 새 단장. 2단계 꾸밈 위에 3단계 꾸밈이 더해진다. */
const balcony = (g, x, y, z, w, c) => { g.add(box(w, .14, .8, c, x, y, z + .4, .04), box(w, .08, .08, c, x, y + .62, z + .78, .02)); for (let i = 0; i <= 6; i++) g.add(box(.07, .6, .07, c, x + (i / 6 - .5) * (w - .08), y + .32, z + .78, .02)); };
const parasol = (x, y, z, c) => group(cyl(.05, .05, 1.7, '#a8693f', x, y + .85, z), cone(.95, .5, c, x, y + 1.8, z, 8), sph(.08, '#fff', x, y + 2.08, z), cyl(.45, .45, .07, '#fffaf0', x, y + .6, z));
const GROW = [
  { 2(g, w, h, F, H) { for (const x of [-1.95, 0, 1.95]) g.add(awning(x, h + 2.62, F, 1.15, '#ff8f6b', '#fff9ee', .5)); const r = group(box(.9, 1.5, .5, '#a8693f', 0, .75, 0, .05)); [.45, .95, 1.42].forEach((y, k) => { for (let i = -1; i <= 1; i++) { const p = P[k === 1 ? 'loaf' : 'bread'](); p.scale.setScalar(.36); p.position.set(i * .27, y + .12, .3); r.add(p); } }); g.add(at(r, 3.4, 0, F + .7)); },
    3(g, w, h, F, H) { const t = group(cyl(.75, 1.05, 3.6, '#fff3da', 0, 1.8, 0, 20), cone(1.05, 1, '#e2704f', 0, 4.1, 0, 20), rot(cyl(.16, .16, .5, '#a8693f', 0, 3.1, .9), 1.57)); for (let i = 0; i < 4; i++) { const b = group(box(.12, 1.9, .06, '#a8693f', 0, .95, 0, .02), box(.5, 1.35, .05, '#fffaf0', .2, 1.2, 0, .02)); b.rotation.z = i * 1.571 + .4; g.add(at(b, 1.7, H + 3.2, .2)); } g.add(at(t, 1.7, H + .1, -.95)); const c = group(cyl(.62, .66, .5, '#fff3e0', 0, .25, 0), cyl(.45, .47, .42, '#ffc1d3', 0, .7, 0), cyl(.27, .3, .36, '#fff3e0', 0, 1.08, 0), sph(.13, '#ff5a5f', 0, 1.35, 0)); for (let i = 0; i < 10; i++) c.add(sph(.08, '#ff9fb5', Math.cos(i * .628) * .6, .52, Math.sin(i * .628) * .6)); g.add(at(c, -3.55, .1, F + .5)); } },
  { 2(g, w, h, F, H) { balcony(g, 0, h + 1.2, F, 5, '#fffaf0'); both(s => g.add(flowerBox(s * 1.5, h + 1.35, F + .95, 1.6))); g.add(parasol(2.4, 0, F + 1.7, '#ff9fb5')); },
    3(g, w, h, F, H) { [[-1.9, .6, '#ff9fb5'], [1.9, .6, '#ffcf5e'], [0, -1.3, '#7fd1c0']].forEach(([x, z, c]) => g.add(parasol(x, H + .22, z, c))); both(s => both(q => g.add(cyl(.05, .05, 2.4, '#a8693f', s * 2.85, H + 1.4, q * 2.35)))); for (let i = 0; i <= 14; i++) both(q => g.add(sph(.1, G.windowMat, (i / 14 - .5) * 5.7, H + 2.55 - Math.cos((i / 14 - .5) * 3.14) * .5, q * 2.35))); g.add(cyl(.6, .45, .75, '#ffffff', -3.5, .55, F + .4), cyl(.54, .54, .05, '#7a4a30', -3.5, .93, F + .4), rot(tor(.26, .08, '#ffffff', -4.05, .55, F + .4), 0), cyl(.9, .8, .12, '#ffb9c4', -3.5, .12, F + .4)); } },
  { 2(g, w, h, F, H) { for (const x of [-1.95, 0, 1.95]) g.add(flowerBox(x, h + 1.25, F + .2, 1.1, ['#ff6257', '#ff9440', '#ffd34d'])); for (let i = 0; i < 12; i++) g.add(sph(.2, i % 2 ? '#5fa84f' : '#7cc26a', -w / 2 + .05 + (i % 3) * .2, .4 + i * .42, F + .08)); const m = P.crate(); m.scale.setScalar(.9); g.add(at(m, 3.55, .35, F + .3)); const a = P.apple(); a.scale.setScalar(1.5); g.add(at(a, 3.55, 1, F + .3)); },
    3(g, w, h, F, H) { const gl = G.mat('#bfeedd', { roughness: .15, emissive: '#8fe0c0', emissiveIntensity: .15 }); g.add(box(4, 1.3, 2.7, gl, 0, H + .95, -.7, .06), extrude([[-2.1, 0], [2.1, 0], [0, 1.1]], 2.8, gl, 0, H + 1.6, -.7, .02)); for (let i = 0; i <= 4; i++) g.add(box(.09, 1.35, .09, '#fff', (i - 2) * 1, H + .95, .68, .02)); g.add(box(4.1, .1, .1, '#fff', 0, H + 1.6, .7, .02)); for (let i = 0; i < 5; i++) { const p = P[['tree', 'carrot', 'cabbage', 'tree', 'apple'][i]](); p.scale.setScalar(.75); g.add(at(p, (i - 2) * 1.1, H + .6, 1.6)); } const c = group(box(1.1, .5, 1.5, '#c08f5e', 0, .55, 0, .05), rot(cyl(.35, .35, .1, '#7a5238', .6, .35, .3), 0, 0, 1.57), rot(cyl(.35, .35, .1, '#7a5238', -.6, .35, .3), 0, 0, 1.57)); for (let i = 0; i < 9; i++) c.add(sph(.24, ['#a9d873', '#ff9440', '#ff6257'][i % 3], (i % 3 - 1) * .32, .9, (Math.floor(i / 3) - 1) * .42)); g.add(at(c, -3.5, 0, F + .5)); } },
  { 2(g, w, h, F, H) { [[-2.75, h + 2.1, .5, '#ffcf5e'], [2.8, h + 2.05, .42, '#ff8f6b']].forEach(([x, y, r, c]) => { g.add(rot(tor(r, .13, c, x, y, F + .16), 0)); for (let i = 0; i < 8; i++) g.add(rot(box(.18, .18, .16, c, x + Math.cos(i * .785) * (r + .15), y + Math.sin(i * .785) * (r + .15), F + .16, .02), 0, 0, i * .785)); }); g.add(box(1.5, .14, .7, '#d9a468', 3.3, .8, F + .6, .03)); both(s => g.add(box(.12, .8, .6, '#a8693f', 3.3 + s * .6, .4, F + .6, .02))); const p = P.house(); p.scale.setScalar(.8); g.add(at(p, 3.3, 1.2, F + .6)); },
    3(g, w, h, F, H) { g.add(box(.45, 4.2, .45, '#ffcf45', -1.7, H + 1.9, -.9, .05), rot(box(5.2, .32, .32, '#ffcf45', .2, H + 4, -.9, .05), 0), box(.7, .55, .6, '#7d8798', -2.3, H + 3.85, -.9, .05), cyl(.03, .03, 1.5, '#5a5560', 2.4, H + 3.2, -.9)); for (let i = 0; i < 6; i++) g.add(rot(box(.08, .75, .08, '#e2a21f', -1.7, H + .4 + i * .6, -.66, .01), 0, 0, i % 2 ? .6 : -.6)); g.add(at(P.crate(), 2.4, H + 2.2, -.9)); const k = P.hammer(); k.scale.setScalar(2); g.add(at(k, -3.6, 1.1, F + .3)); both(s => g.add(cyl(.22, .26, 1.5, '#a98be0', 1.6 + s * .35, H + 1.7, -1.5), cyl(.28, .28, .16, '#fff3da', 1.6 + s * .35, H + 2.45, -1.5))); } },
  { 2(g, w, h, F, H) { both(s => g.add(cyl(.55, .6, 1.5, '#ffffff', s * 3.35, .75, .9, 22), sph(.55, '#8fbdf2', s * 3.35, 1.5, .9, 1, .8, 1), rot(cyl(.26, .26, .1, G.windowMat, s * 3.35, .95, 1.47, 18), 1.57))); g.add(cyl(.05, .05, 1.2, '#7f8fae', 0, H + 2.1, -.3), sph(.16, G.mat('#ff8f6b', { emissive: '#ff6a3d', emissiveIntensity: .7 }), 0, H + 2.75, -.3)); },
    3(g, w, h, F, H) { g.add(rot(tor(3.3, .11, G.mat('#ffcf45', { emissive: '#ffae00', emissiveIntensity: .4 }), 0, H + .5, -.3), 1.75, .22), rot(tor(3.75, .07, G.mat('#8ff3ff', { emissive: '#5fe6ff', emissiveIntensity: .6 }), 0, H + .5, -.3), 1.4, -.2)); [[3.5, H + 1.05, .8, '#ff9fb5'], [-3.1, H + 1.4, 1, '#ffcf5e']].forEach(([x, y, z, c]) => g.add(sph(.3, c, x, y, z))); const r = group(cyl(.42, .48, 2, '#ffffff', 0, 1.5, 0, 20), cone(.42, .9, '#ff7f6b', 0, 2.95, 0, 20), rot(cyl(.2, .2, .1, G.windowMat, 0, 1.9, .42, 16), 1.57), cyl(.5, .3, .3, '#7d8798', 0, .4, 0)); for (let i = 0; i < 3; i++) { const f = box(.1, .9, .5, '#ff7f6b', 0, .75, .6, .03), q = group(f); q.rotation.y = i * 2.094; r.add(q); } g.add(at(r, 3.65, 0, F + .5)); } }
];
function building(o, stage = 1) {
  o = { ...o, ...o.looks?.[stage] };
  const { w = 6, h = 3.1, d = 5, wall = '#ffd9d2', roof = '#e2704f', kind = 'gable', trim = '#fff6e6', aw = '#6fb7e8', door: dc = '#9a6238', props } = o, g = new THREE.Group(), F = d / 2, rh = o.rh || 1.7, H = h + (stage > 1 ? 2.8 : 0);
  g.add(box(w + .3, .3, d + .3, '#cfc3b2', 0, .1, 0, .08));
  if (kind === 'dome' && stage > 1) {
    const r = w * .41; g.add(cyl(w * .5, w * .53, h, wall, 0, h / 2, -.1, 34), cyl(w * .52, w * .5, .3, '#8fb8f0', 0, h + .05, -.1, 34), cyl(r, r, 2.7, wall, 0, h + 1.35, -.3, 34), cyl(r + .05, r + .05, .75, G.windowMat, 0, h + 1.75, -.3, 34), cyl(r + .12, r + .12, .22, '#8fb8f0', 0, H, -.3, 34), box(w * .74, h * .97, .8, wall, 0, h / 2, F - .55, .3)); for (let i = 0; i < 12; i++) g.add(box(.12, .8, .12, '#ffffff', Math.cos(i * .524) * (r + .06), h + 1.75, -.3 + Math.sin(i * .524) * (r + .06), .02)); const m = G.mesh(new THREE.SphereGeometry(r, 32, 14, 0, 6.3, 0, 1.57), roof, 0, H, -.3); m.scale.y = .7; g.add(m);
  } else if (kind === 'dome') {
    g.add(cyl(w * .5, w * .53, h, wall, 0, h / 2, -.1, 34), cyl(w * .515, w * .515, .22, '#8fb8f0', 0, h, -.1, 34)); const m = G.mesh(new THREE.SphereGeometry(w * .5, 32, 14, 0, 6.3, 0, 1.57), roof, 0, h, -.1); m.scale.y = .62; g.add(m);
    g.add(cyl(.06, .06, 1, '#7f8fae', 1.5, h + 2, -1), rot(G.mesh(new THREE.SphereGeometry(.7, 20, 8, 0, 6.3, 0, 1), '#e6e4fa', 1.35, h + 2.2, -.8), -.9, 0, .5), box(w * .74, h * .97, .8, wall, 0, h / 2, F - .55, .3));
  } else {
    g.add(box(w, H, d, wall, 0, H / 2, 0, .14)); both(s => g.add(box(.24, H, .24, trim, s * (w / 2 - .06), H / 2, F - .04, .05)));
    if (stage > 1) { g.add(box(w + .16, .2, d + .16, trim, 0, h + .05, 0, .05)); [-1.95, 0, 1.95].forEach(x => g.add(win(x, h + 1.85, F + .02, .85, .95, trim, false))); both(s => { const a = win(0, 0, 0, .85, .95, trim, false); a.rotation.y = s * 1.57; a.position.set(s * (w / 2 + .01), h + 1.7, -.3); g.add(a); }); }
    if (kind === 'deck') { g.add(box(w + .4, .28, d + .4, roof, 0, H + .06, 0, .08), box(w, .1, d, '#e2b27a', 0, H + .2, 0, .02)); const rail = (L, x, z, r) => { const f = group(box(L, .1, .1, trim, 0, .75, 0, .03)); for (let i = 0; i <= 8; i++) f.add(box(.09, .75, .09, trim, (i / 8 - .5) * L, .38, 0, .02)); f.rotation.y = r; g.add(at(f, x, H + .2, z)); }; both(s => { rail(w, 0, s * F, 0); rail(d, s * w / 2, 0, 1.57); }); }
    if (kind === 'gable') { g.add(extrude([[-w / 2, 0], [w / 2, 0], [0, rh]], d - .1, wall, 0, H - .02, 0, .02), gable(w, H, d, roof, rh)); if (o.chimney !== false) g.add(box(.6, 1.5, .6, '#f0e2cf', w * .3, H + rh * .75, -d * .22, .06), box(.74, .2, .74, roof, w * .3, H + rh * .75 + .78, -d * .22, .05)); }
    if (kind === 'temple') { g.add(box(w + .5, .35, d + .5, trim, 0, h + .1, 0, .06), extrude([[-w / 2 - .3, 0], [w / 2 + .3, 0], [0, 1.5]], d + .4, trim, 0, h + .25, 0, .04), extrude([[-w / 2 + .5, .14], [w / 2 - .5, .14], [0, 1.18]], d + .5, roof, 0, h + .27, 0, .02)); [-.42, -.24, .24, .42].forEach(k => g.add(cyl(.2, .23, h - .2, trim, k * w, h / 2, F + .32, 16), box(.6, .18, .6, trim, k * w, h - .08, F + .32, .04), box(.6, .2, .6, trim, k * w, .2, F + .32, .04))); }
    if (kind === 'flat') { g.add(box(w + .4, .4, d + .4, roof, 0, h + .1, 0, .12), box(w - .1, .3, d - .1, trim, 0, h + .3, 0, .06)); g.add(box(w * .55, 1.5, d * .6, wall, 0, h + 1, -.4, .12), box(w * .6, .3, d * .68, roof, 0, h + 1.8, -.4, .1), win(-1, h + 1, F - 1.36, .55, .6, trim), win(1, h + 1, F - 1.36, .55, .6, trim)); }
    if (kind === 'tower') { g.add(gable(w, h, d, roof, rh), extrude([[-w / 2, 0], [w / 2, 0], [0, rh]], d - .1, wall, 0, h - .02, 0, .02), box(2.3, h + 3.2, 2.3, wall, 0, (h + 3.2) / 2, .1, .1), box(2.7, .25, 2.7, trim, 0, h + 3.2, .1, .06), cone(2, 1.9, roof, 0, h + 4.25, .1, 4)); g.children.at(-1).rotation.y = .785; g.add(rot(cyl(.72, .72, .12, '#fffdf4', 0, h + 2.42, 1.28, 26), 1.57), rot(tor(.72, .07, '#ffcf45', 0, h + 2.42, 1.32)), box(.06, .5, .04, '#4a4048', 0, h + 2.62, 1.38, .01), rot(box(.06, .38, .04, '#4a4048', .15, h + 2.42, 1.38, .01), 0, 0, 1.57)); }
  }
  const dx = o.doorX ?? -w * .27; g.add(door(dx, F + .02, dc, trim), lamp(dx + (dx <= 0 ? -.95 : .95), 2.2, F + .02));
  if (o.counter !== false) { const X = -dx * .72, W = w * .5; g.add(box(W + .2, 1.75, .12, trim, X, 1.5, F + .01, .08), box(W, 1.55, .1, G.windowMat, X, 1.52, F + .05, .04), box(W + .35, .16, .5, '#b9834f', X, .74, F + .22, .04), box(W + .1, .66, .34, dc, X, .36, F + .14, .05)); if (props) props.forEach((n, i) => { const p = P[n](); p.scale.setScalar(.42); p.position.set(X + (i - (props.length - 1) / 2) * (W / props.length), 1.03, F + .24); g.add(p); }); g.add(awning(X, h - .32, F, W + .5, aw)); }
  else if (dx) g.add(win(-dx, 1.5, F + .02, .95, 1, trim));
  both(s => { const a = win(0, 1.6, 0, .8, .9, trim); a.rotation.y = s * 1.57; a.position.set(s * (w / 2 + .01), 1.6, -.3); if (kind !== 'dome') g.add(a, at(rot(flowerBox(0, 0, 0, 1), 0, 1.57), s * (w / 2 + .18), .98, -.3)); });
  g.add(pot(-w / 2 - .1, F + .55, 1, '#ff9fb5'), pot(w / 2 + .1, F + .55, 1.1, '#fff3a8'));
  if (o.extra) o.extra(g, w, h, F); for (let i = 2; i <= stage; i++) o.grow[i](g, w, h, F, H, stage);
  bake(g);
  const sy = kind === 'temple' ? h + .72 : kind === 'dome' ? h + .5 : kind === 'flat' ? h + .5 : h + .52, sw = o.sw || Math.min(5, w * .82), s = sign(o.sign, { w: sw, h: sw * .245, bg: o.sbg || '#fff4d8', fg: o.sfg || '#5b4030', frame: o.sframe || '#9a6a43' });
  s.position.set(0, sy, F + (kind === 'temple' ? .62 : kind === 'dome' ? .25 : .42)); s.rotation.x = -.1; g.add(s);
  const ic = G.prop(o.icon); ic.scale.setScalar(o.is || 1.55); ic.userData.live = true; const iy = stage > 1 ? kind === 'deck' ? H + 1.5 : H + (kind === 'dome' ? .4 : .75) : o.iy || sy + sw * .1225 + .75; ic.position.set(0, iy, s.position.z - .1); g.add(ic); g.userData = { icon: ic, iy };
  return g;
}

/* ── 장소 목록 ── */
const MENU = [
  { id: 'stores', x: -21.5, z: -13.5, a: 0.3, sign: '우리 동네 부동산', tip: '가게를 인수하고, 합치고, 팔아요', icon: 'key', wall: '#fff0cf', roof: '#5aa587', aw: '#ffb04a', props: ['house', 'house'], w: 6.4 },
  { id: 'people', x: -11, z: -17, a: 0.14, sign: '인재 사무소', tip: '동료를 만나고 교육해요', icon: 'friends', wall: '#ffd3c4', roof: '#d9695a', aw: '#6fc3a5', props: ['book', 'coffee'], w: 6.4 },
  { id: 'office', x: 0, z: -18.2, a: 0, sign: '사장님 집무실', tip: '회사 현황과 다음 목표를 봐요', icon: 'crown', wall: '#fff7e4', roof: '#4f7fb5', kind: 'tower', counter: false, doorX: 0, w: 8.4, h: 3.5, rh: 1.6, sw: 5, chimney: false, door: '#6a7fb5', is: 1.05, extra(g, w, h, F) { both(s => g.add(win(s * 2.6, 1.7, F + .02, 1.1, 1.2), flowerBox(s * 2.6, .9, F + .22, 1.4))); both(s => g.add(cyl(.05, .05, 3, '#d8cdbd', s * 3.9, 1.5, F + 1), box(.9, .55, .05, s < 0 ? '#ff8f6b' : '#ffcf45', s * 3.9 + .45, 2.7, F + 1, .02))); } },
  { id: 'finance', x: 11.4, z: -16.6, a: -0.14, sign: '대나무 은행', tip: '예금과 대출을 관리해요', icon: 'coin', wall: '#e9f3dd', roof: '#7fb069', kind: 'temple', counter: false, doorX: 0, w: 6.8, h: 3.3, sfg: '#3f6b3a', extra(g, w, h, F) { both(s => { g.add(win(s * 2.05, 1.6, F + .02, .8, 1.1)); for (let i = 0; i < 4; i++) g.add(cyl(.09, .09, 2.2 + i * .35, i % 2 ? '#8cc063' : '#79ae54', s * (w / 2 + .5 + (i % 2) * .3), 1.1, F - .8 - i * .5, 8), sph(.25, '#9ad36f', s * (w / 2 + .55), 2.3 + i * .2, F - .8 - i * .5, 1, .5, 1)); }); } },
  { id: 'stock', x: 22, z: -13, a: -0.3, sign: '증권거래소', tip: '상장하고 주주를 만나요', icon: 'chart', wall: '#dbe7fb', roof: '#6a7fc0', kind: 'flat', aw: '#ff8f6b', props: ['chart', 'chart'], w: 6.4, h: 2.9, iy: 6.1 },
  { id: 'closet', x: -25, z: -2.8, a: 0.32, sign: '꾸밈방', tip: '얼굴·옷·펫을 바꿔요', icon: 'shirt', wall: '#ffd9e8', roof: '#b77fd0', aw: '#ff8fae', props: ['shirt', 'star'], w: 6, sw: 3.6 },
  { id: 'records', x: -13.4, z: -5.8, a: 0.2, sign: '경영 일지 책방', tip: '지난 성적과 최고 기록을 봐요', icon: 'book', wall: '#ffe7b8', roof: '#c0704f', aw: '#7fb0d9', props: ['book', 'book', 'book'], w: 6 },
  { id: 'settings', x: 13, z: -5.2, a: -0.2, sign: '마을 안내소', tip: '소리·저장·도움말', icon: 'gear', wall: '#cfeee6', roof: '#e8a04a', aw: '#5fb0c9', props: ['talk'], w: 6 }
];
const SHOPS = [
  { sign: '내일 빵집', icon: 'bread', wall: '#ffc9c0', roof: '#e2704f', aw: '#6fb7ee', props: ['bread', 'loaf', 'cake'], door: '#a9693c' },
  { sign: '모레 카페', icon: 'coffee', wall: '#5fbfae', roof: '#e2704f', aw: '#ff9fb5', props: ['coffee', 'cake', 'coffee'], door: '#2f8f80', extra(g, w, h, F) { g.add(cyl(.55, .55, .07, '#c98d56', 2.4, .85, F + 1.7), cyl(.06, .06, .85, '#5a4238', 2.4, .42, F + 1.7), sph(.1, '#ff8fae', 2.4, .98, F + 1.7)); both(s => g.add(cyl(.27, .27, .08, '#fff3da', 2.4 + s * .85, .48, F + 1.7), cyl(.05, .05, .48, '#5a4238', 2.4 + s * .85, .24, F + 1.7))); } },
  { sign: '초록 마켓', icon: 'cabbage', wall: '#8ccf86', roof: '#e2704f', aw: '#3fa56a', props: ['apple', 'carrot', 'cabbage'], door: '#2f7f4f', extra(g, w, h, F) { [['#ff6257', .9], ['#ff9440', 1.8], ['#a9d873', 2.7]].forEach(([c, x]) => { g.add(rot(box(.85, .4, .7, '#c08f5e', x, .4, F + .95, .04), .25)); for (let i = 0; i < 6; i++) g.add(sph(.14, c, x - .26 + (i % 3) * .26, .66 - (i > 2) * .06, F + .82 + (i > 2) * .27)); }); } },
  { sign: '뚝딱 공방', icon: 'hammer', wall: '#c9b3ec', roof: '#e2704f', aw: '#ffcf5e', props: ['hammer', 'crate'], door: '#7f5fae', extra(g, w, h, F) { for (let i = 0; i < 4; i++) g.add(rot(box(.16, 2, .12, i % 2 ? '#d9a468' : '#c08f5e', w / 2 + .3 + i * .1, 1, F - .4 - i * .25, .02), 0, 0, -.14)); for (let i = 0; i < 9; i++) g.add(sph(.17, i % 2 ? '#a98be0' : '#c3aaf0', -w / 2 + .1 + (i % 5) * .28, h - .2 - (i % 3) * .22, F + .16)); } },
  { sign: '구름 연구소', icon: 'robot', wall: '#f2f6ff', roof: '#8fbdf2', kind: 'dome', aw: '#8fb8f0', props: ['robot', 'milk'], door: '#5f8fd8', sbg: '#e4f2ff', sfg: '#2f4f8a', sframe: '#6f9fe0' }
];
/* 가게마다 어울리는 일 세 가지. 번호는 최고 기록 저장에 쓰이므로 바꾸지 않는다. base는 규칙을 함께 쓰는 게임이다. */
G.GAMES = [
  { shop: 0, name: '골목 배달', icon: 'scooter', emoji: '🛵', time: 40, line: '빵을 싣고 손님에게 쏙!' },
  { shop: 2, name: '상품 진열', icon: 'crate', emoji: '📦', time: 35, line: '색을 맞춰 높이높이' },
  { shop: 3, name: '철거 작업', icon: 'ball', emoji: '🏗️', time: 45, line: '철구를 당겨 와르르' },
  { shop: 4, name: 'AI 훈련', icon: 'robot', emoji: '🤖', time: 45, line: '로봇에게 세상을 알려 줘요' },
  { shop: 2, name: '마켓 계산대', icon: 'register', emoji: '🧮', time: 45, line: '거스름돈을 척척' },
  { shop: 4, name: '연구 문서 검토', icon: 'pencil', emoji: '✏️', time: 0, line: '틀린 말을 꼼꼼하게 찾아요', docs: [5, 6, 7, 8, 9, 13, 14, 16, 17, 18, 21, 23] },
  { shop: 2, name: '도난 감시', icon: 'camera', emoji: '📹', time: 45, line: '수상한 손님을 찾아요' },
  { shop: 0, name: '빵집 손님 응대', icon: 'chat', arg: 'bread', item: 'cake', emoji: '💬', time: 60, line: '마음을 듣고 풀어 줘요', talks: 'bakery' },
  { shop: 0, name: '빵 굽기', icon: 'oven', emoji: '🥐', time: 45, line: '노릇노릇할 때 꺼내요' },
  { shop: 1, name: '음료 만들기', icon: 'juice', emoji: '🥤', time: 50, line: '주문대로 차곡차곡' },
  { shop: 3, name: '못 박기', icon: 'nail', emoji: '🔨', time: 40, line: '솟은 못을 톡톡톡' },
  { shop: 1, name: '카페 손님 응대', icon: 'chat', arg: 'coffee', item: 'coffee', emoji: '💬', time: 60, line: '편안한 쉼을 만들어요', base: 7, talks: 'cafe' },
  { shop: 3, name: '수리 상담', icon: 'chat', arg: 'hammer', item: 'gear', emoji: '💬', time: 60, line: '고칠 방법을 함께 찾아요', base: 7, talks: 'workshop' },
  { shop: 4, name: '연구소 상담', icon: 'chat', arg: 'robot', item: 'robot', emoji: '💬', time: 60, line: '어려운 기술을 쉽게 설명해요', base: 7, talks: 'lab' },
  { shop: 1, name: '메뉴판 검토', icon: 'menu', emoji: '📋', time: 0, line: '카페 글에서 틀린 말을 찾아요', base: 5, docs: [0, 1, 2, 3, 4, 10, 11, 12, 15, 19, 20, 22, 24] }
];
SHOPS.forEach((o, i) => o.grow = GROW[i]); SHOPS[1].looks = { 3: { kind: 'deck' } }; SHOPS[2].looks = { 3: { kind: 'deck' } };
/* 가게 자리: 광장을 감싸며 조금씩 돌아앉는다 */
[[-20, 8.5, .14], [-8.2, 8, .06], [3.4, 11.2, -.04], [13.8, 7.2, -.14], [24, 10.8, -.26]].forEach(([x, z, a], i) => Object.assign(SHOPS[i], { x, z, a }));
/* 건물 기준 좌표 → 마을 좌표 */
const spot = (p, x, z) => [p.x + x * Math.cos(p.a) + z * Math.sin(p.a), p.z - x * Math.sin(p.a) + z * Math.cos(p.a)];
/* 굽은 길: [폭, 지나는 점들]. 바닥 그림·이웃의 산책·나무와 꽃 자리가 모두 이 길을 따른다. */
const ROADS = [
  [2.7, [[-27, -6.2], [-20.4, -8.7], [-10.6, -12.3], [0, -13.2], [10.8, -12], [20.8, -8.4], [27.2, -7.4]]],
  [2.6, [[-28, 3.8], [-23.4, 2.2], [-13.6, .2], [-6.4, -2.4], [0, -3], [6.4, -2], [12.4, .8], [19, 3], [28.4, 4.6]]],
  [2.7, [[-28, 11.4], [-19.4, 13.3], [-8.6, 12.9], [-2.6, 15], [3.2, 16.4], [8.6, 14.4], [13.4, 12.2], [18.4, 13.4], [23, 15.6], [28, 14.6]]],
  [2.2, [[-16.6, -9.8], [-19.2, -4.6], [-18.6, 1.2]]], [3, [[0, -13.2], [.5, -8], [0, -3], [-1.4, 4], [-2.4, 9.6], [-2.6, 15], [-1.2, 20.4], [1.2, 25], [.2, 31]]], [2.2, [[16.8, -10], [18.4, -4], [17.4, 2.6]]],
  [2.1, [[-14.4, .4], [-13.9, 6.4], [-14.6, 13]]], [2.1, [[6.2, -2], [8.5, 5.2], [8.4, 14.4]]], [2.1, [[18.6, 3], [19, 8], [18.2, 13.4]]],
  [1.9, [[-20.4, 13.2], [-22.4, 18.6], [-15.4, 23.6], [-6.6, 25.8], [1.2, 25], [10.4, 26.2], [19.4, 23.4], [23.2, 15.6]]]
].map(([w, p]) => { const c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z))); return { w, pts: c.getSpacedPoints(Math.round(c.getLength() / .8)).map(v => [v.x, v.z]) }; });
const lane = ROADS.flatMap(r => r.pts.map(p => [...p, r.w])), offRoad = (x, z) => Math.min(...lane.map(p => Math.hypot(p[0] - x, p[1] - z) - p[2] / 2));
[...MENU, ...SHOPS].forEach(p => { const [x, z] = spot(p, p.doorX === 0 ? 0 : -(p.w || 6) * .27, 2.9), n = ROADS.flatMap(r => r.pts).reduce((a, b) => Math.hypot(b[0] - x, b[1] - z) < Math.hypot(a[0] - x, a[1] - z) ? b : a); ROADS.push({ w: 1.6, pts: [[x, z], [(x + n[0]) / 2 + .15, (z + n[1]) / 2], n] }); });
const SEASONS = [
  { name: '봄', grass: '#9bd48a', grass2: '#8bc97b', leaf: ['#ffc1d3', '#ffb0c8', '#8fd07a'], fall: '#ffc7d8', flower: 1 }, { name: '여름', grass: '#83c96f', grass2: '#74bd62', leaf: ['#6fbf5f', '#5fb055', '#82cb68'], fall: '#fff2a0', flower: 1 },
  { name: '가을', grass: '#c3c477', grass2: '#b6b56a', leaf: ['#f0963f', '#e06a43', '#f2bf4a'], fall: '#ee9445', flower: 1 }, { name: '겨울', grass: '#eef4f8', grass2: '#dfeaf2', leaf: ['#f4f9fc', '#e6f0f6', '#d3e6dc'], fall: '#ffffff', flower: 0 }
];
G.SEASONS = SEASONS;

/* ── 마을 본체 ── */
const CX = 0, CZ = 3.5, HX = 34, HZ = 29;
const shore = (x, z) => (Math.abs((x - CX) / HX) ** 4 + Math.abs((z - CZ) / HZ) ** 4) ** .25;
G.World = function (renderer) {
  const W = { scene: new THREE.Scene(), places: [], npcs: [], mode: 'title', season: -1, night: 0, pan: 0, speedScale: 1 }, scene = W.scene;
  const cam = W.camera = new THREE.PerspectiveCamera(36, 1, .5, 160), look = new THREE.Vector3(0, 1, 0), want = new THREE.Vector3(), wantLook = new THREE.Vector3();
  scene.fog = new THREE.Fog('#cdeefa', 55, 110);
  const hemi = new THREE.HemisphereLight('#f4fbff', '#d8c9a2', 1.75), sun = new THREE.DirectionalLight('#fff0d2', 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 1; sun.shadow.camera.far = 120; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 3; scene.add(hemi, sun, sun.target);

  /* 땅 */
  const TW = 80, TH = 70, TC = 2048; let S = SEASONS[0];
  const ground = G.canvas(TC, Math.round(TC * TH / TW), (x, w, h) => {
    const k = w / TW, X = v => (v + TW / 2) * k, Z = v => (v - CZ + TH / 2) * k, r = G.rng(42);
    x.fillStyle = '#f3dfae'; x.fillRect(0, 0, w, h);
    const blob = f => { x.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = f / ((Math.abs(c) ** 4 + Math.abs(s) ** 4) ** .25) * (1 + Math.sin(a * 9) * .008 + Math.sin(a * 23) * .004); x.lineTo(X(CX + c * q * HX), Z(CZ + s * q * HZ)); } x.closePath(); };
    x.fillStyle = '#e6cc94'; for (let i = 0; i < 1500; i++) x.fillRect(r() * w, r() * h, 3, 3);
    blob(.925); x.fillStyle = S.grass2; x.fill(); blob(.905); x.fillStyle = S.grass; x.fill(); x.save(); x.clip();
    x.fillStyle = S.grass2; x.globalAlpha = .55; for (let i = 0; i < 2600; i++) { const a = r() * w, b = r() * h, s = 5 + r() * 6; x.beginPath(); x.moveTo(a, b); x.lineTo(a + s, b + s * 1.5); x.lineTo(a - s, b + s * 1.5); x.fill(); } x.globalAlpha = 1; x.restore();
    const road = (pts, wd) => { x.beginPath(); pts.forEach((p, i) => x.lineTo(X(p[0]), Z(p[1]))); x.lineWidth = wd * k; x.stroke(); };
    x.lineCap = x.lineJoin = 'round';
    for (const [c, e] of [['#cfae7c', .5], ['#eed7a8', 0]]) { x.strokeStyle = c; for (const r of ROADS) road(r.pts, r.w + e); }
    for (const [R, c] of [[6.6, '#cdb08a'], [6.3, '#f2e3c6'], [4.9, '#e6cfa8'], [4.7, '#f7ecd6']]) { x.fillStyle = c; x.beginPath(); x.arc(X(0), Z(-3), R * k, 0, 7); x.fill(); }
    x.strokeStyle = '#dcc49b'; x.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; x.beginPath(); x.moveTo(X(Math.cos(a) * 2.4), Z(-3 + Math.sin(a) * 2.4)); x.lineTo(X(Math.cos(a) * 6.3), Z(-3 + Math.sin(a) * 6.3)); x.stroke(); }
  });
  const gg = new THREE.PlaneGeometry(TW, TH, 100, 88); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, CZ);
  { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const f = shore(p.getX(i), p.getZ(i)); if (f > .95) p.setY(i, -Math.min(2.4, (f - .95) * 13)); } gg.computeVertexNormals(); }
  const land = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: ground, roughness: .95 })); land.receiveShadow = true; scene.add(land);
  const waves = G.canvas(512, 512, (x, w) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, w); x.fillStyle = '#e2f6ff'; const r = G.rng(8); for (let i = 0; i < 34; i++) { x.beginPath(); x.ellipse(r() * w, r() * w, 18 + r() * 30, 4 + r() * 4, 0, 0, 7); x.fill(); } x.fillStyle = '#d3f0fb'; for (let i = 0; i < 22; i++) { x.beginPath(); x.ellipse(r() * w, r() * w, 14 + r() * 20, 4, 0, 0, 7); x.fill(); } });
  waves.wrapS = waves.wrapT = THREE.RepeatWrapping; waves.repeat.set(16, 14);
  const sg = new THREE.PlaneGeometry(260, 200, 90, 70); sg.rotateX(-Math.PI / 2); const sea = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: waves, color: '#6fd0e6', roughness: .35 })); sea.position.set(0, -.62, -10); sea.receiveShadow = true; scene.add(sea);
  const foamPts = []; for (let i = 0; i <= 140; i++) { const a = i / 140 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1.0 / ((Math.abs(c) ** 4 + Math.abs(s) ** 4) ** .25); foamPts.push(new THREE.Vector3(CX + c * q * HX, 0, CZ + s * q * HZ)); }
  const foam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(foamPts, true), 260, .3, 5, true), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 })); foam.scale.y = .2; foam.position.y = -.58; scene.add(foam);

  /* 장애물·길찾기 (0.5 단위 격자) */
  const solids = []; const block = (x, z, w, d, h, id, a = 0) => { const b = { x, z, w, d, h, id, c: Math.cos(a), s: Math.sin(a) }; solids.push(b); return b; };
  const inside = (b, x, z, rw, rd) => { const dx = x - b.x, dz = z - b.z; return Math.abs(dx * b.c - dz * b.s) < rw && Math.abs(dx * b.s + dz * b.c) < rd; };
  const free = (x, z, r = .38) => { if (shore(x, z) > .975) return false; for (const b of solids) if (inside(b, x, z, b.w / 2 + r, b.d / 2 + r)) return false; return true; };
  const CELL = .75, N = 100, cid = (x, z) => [Math.round(x / CELL) + N / 2, Math.round(z / CELL) + N / 2 - 4], cpos = (i, j) => [(i - N / 2) * CELL, (j - N / 2 + 4) * CELL]; let grid = null;
  const buildGrid = () => { grid = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [x, z] = cpos(i, j); grid[j * N + i] = free(x, z, .42) ? 1 : 0; } };
  const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .3); for (let i = 1; i <= n; i++) if (!free(G.lerp(a[0], b[0], i / n), G.lerp(a[1], b[1], i / n), .4)) return false; return true; };
  W.path = (sx, sz, tx, tz) => {
    if (clear([sx, sz], [tx, tz])) return [[tx, tz]]; if (!grid) buildGrid();
    const near = (x, z) => { const [i, j] = cid(x, z); let best = -1, bd = 1e9; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= N || J >= N || !grid[J * N + I]) continue; const d = a * a + b * b; if (d < bd) { bd = d; best = J * N + I; } } return best; };
    const s = near(sx, sz), t = near(tx, tz); if (s < 0 || t < 0) return []; const prev = new Int32Array(N * N).fill(-1), q = [t]; prev[t] = t;
    for (let h = 0; h < q.length; h++) { const c = q[h]; if (c === s) break; const i = c % N, j = (c / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const I = i + a, J = j + b, n = J * N + I; if (I < 0 || J < 0 || I >= N || J >= N || prev[n] >= 0 || !grid[n]) continue; if (a && b && (!grid[j * N + I] || !grid[J * N + i])) continue; prev[n] = c; q.push(n); } }
    if (prev[s] < 0) return []; const pts = []; for (let c = s; c !== t; c = prev[c]) pts.push(cpos(c % N, (c / N) | 0)); pts.push(free(tx, tz) ? [tx, tz] : cpos(t % N, (t / N) | 0));
    const out = []; let cur = [sx, sz], i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(cur, pts[j])) j--; out.push(pts[j]); cur = pts[j]; i = j + 1; } return out;
  };

  /* 건물 세우기 */
  const add = (id, group, x, z, box, door, extra) => { group.position.set(x, 0, z); group.rotation.y = extra.a; scene.add(group); const p = { id, group, x, z, door: door || [x, z + box[1] / 2 + 1.3], solid: block(x, z, box[0], box[1], box[2], id, extra.a), ...extra }; W.places.push(p); return p; };
  for (const m of MENU) { const b = building(m), d = m.d || 5; add(m.id, b, m.x, m.z, [m.w + .4, d + .6, 6], spot(m, m.doorX === 0 ? 0 : -m.w * .27, d / 2 + 1.35), { a: m.a, kind: 'menu', label: m.sign, tip: m.tip }); }
  const shopPlaces = SHOPS.map((s, i) => add('store' + i, new THREE.Group(), s.x, s.z, [6.4, 5.6, 6], spot(s, -1.6, 3.85), { a: s.a, kind: 'shop', store: i, label: s.sign, tip: '' }));
  G.shopModel = (i, stage) => building(SHOPS[i], stage);
  function lot(i, price) { const s = SHOPS[i], g = group(box(5.8, .12, 4.8, '#d9bd88', 0, .05, 0, .05)); for (const [x, z, r] of [[-2.9, 0, 1], [2.9, 0, 1], [0, -2.4, 0]]) { const L = r ? 4.6 : 5.6, f = group(); for (let k = 0; k <= 7; k++) f.add(box(.18, .75, .08, '#fffaf0', (k / 7 - .5) * L, .42, 0, .04)); f.add(box(L, .1, .05, '#fffaf0', 0, .5, 0, .01), box(L, .1, .05, '#fffaf0', 0, .26, 0, .01)); f.rotation.y = r * 1.57; f.position.set(x, 0, z); g.add(f); } both(k => g.add(box(.16, 2.5, .16, '#a8693f', k * 1.6, 1.25, .8, .03))); g.add(at(rot(P.crate(), 0, .4), -1.9, .5, -1), at(rot(P.crate('#d3985c'), 0, .1), -1.1, .5, -1.4), at(P.cone(), 1.9, .1, -1)); bake(g); g.add(at(sign(s.sign, { w: 4, h: 1.25, sub: `인수 ${price.toLocaleString('ko-KR')}만원`, bg: '#fffaf0', frame: '#e2704f' }), 0, 2.45, .9)); const ic = G.prop(s.icon); ic.userData.live = true; ic.position.set(0, 4, .8); ic.scale.setScalar(1.25); g.add(ic); g.userData = { icon: ic, iy: 4 }; return g; }
  W.sync = (state, celebrate) => {
    shopPlaces.forEach((p, i) => {
      const own = state.stores.find(b => b.id === i), sum = own ? own.stats.reduce((a, b) => a + b, 0) : 0, key = own ? `o${sum}${own.green}` : 'lot'; if (p.key === key) return; const first = !p.key; p.key = key;
      if (p.group.children.length) { scene.remove(p.group); G.dispose(p.group); }
      const was = p.stage; p.stage = own ? Boss.stage(own) : 0; const g = own ? building(SHOPS[i], p.stage) : lot(i, Boss.stores[i].price); p.owned = !!own; p.tip = own ? '영업하고, 연구하고, 꾸며요' : '부동산에서 인수할 수 있어요'; p.solid.h = own ? p.stage > 1 ? 8.8 : 6 : 3;
      /* 연구 한 번마다 가게 앞 줄에 깃발이 하나씩 늘어난다 */
      if (sum > 3) { const b = group(); for (let k = 0; k < sum - 3; k++) { const x = (k / 20 - .5) * 6.6; b.add(rot(cone(.14, .3, ['#ff8f6b', '#ffcf45', '#6fc3a5', '#7db4e6'][k % 4], x, 2.72 - Math.cos(x / 3.3 * 1.5) * .28, 3.95, 3), Math.PI)); } for (let k = 0; k < 20; k++) { const x = ((k + .5) / 20 - .5) * 6.7; b.add(box(.36, .03, .03, '#c98d56', x, 2.88 - Math.cos(x / 3.3 * 1.5) * .28, 3.95, .01)); } both(s => b.add(cyl(.05, .06, 2.9, '#c98d56', s * 3.4, 1.45, 3.95))); g.add(bake(b)); }
      if (own?.green) { const v = bake(group(rot(box(1.7, .08, 1.2, '#3f6fae', 0, 0, 0, .02), 0), ...[-.5, 0, .5].map(x => box(.04, .1, 1.2, '#dff0ff', x, .01, 0, .005)))); if (p.stage > 1) { v.position.set(-3.75, 2.3, -.6); v.rotation.x = .5; g.add(cyl(.06, .08, 2.3, '#7f8fae', -3.75, 1.15, -.6)); } else { v.position.set(-1.75, 4.25, -.6); v.rotation.z = .55; if (i === 4) v.position.set(-1.2, 5, 1); } g.add(v); }
      g.position.set(p.x, 0, p.z); g.rotation.y = p.a; p.group = g; scene.add(g); if (!first && celebrate !== false) { G.pop(g); const big = p.stage !== was; W.fx.burst(p.x, 3, p.z + 3, ['#ffcf45', '#ff8f6b', '#6fc3a5', '#ffffff'], big ? 70 : 24, big ? 8 : 5, 2); }
    }); grid = null; W.staffSync(state);
    if (state.turn % 4 !== W.season) W.setSeason(state.turn % 4);
  };
  /* 남쪽 잔디 공원: 소풍 자리와 꽃밭 */
  { const g = group(); [[5.8, 21.3, '#ff9fb5'], [15.6, 19.6, '#7db4e6'], [-13, 18.6, '#8dc96f']].forEach(([x, z, c], i) => { const q = group(box(3, .05, 2.2, c, 0, .04, 0, .02), box(3, .055, .35, '#fffaf0', 0, .04, 0, .02), box(.35, .055, 2.2, '#fffaf0', 0, .04, 0, .02), at(P.bag(), -.9, .32, -.4)); [['bread', .3, .4], ['coffee', .9, -.3], ['apple', -.4, .5]].forEach(([n, a, b]) => { const p = P[n](); p.scale.setScalar(.55); p.position.set(a, .25, b); q.add(p); }); q.rotation.y = i * .5 - .3; g.add(at(q, x, 0, z)); });
    [[-6.2, 20.6], [11.2, 21.8], [-18.4, 17.8]].forEach(([x, z], i) => { g.add(cyl(1.7, 1.8, .22, '#d8cdbd', x, .1, z, 26), cyl(1.5, 1.5, .1, '#a8794f', x, .2, z, 26)); for (let k = 0; k < 19; k++) { const r = k ? k < 7 ? .6 : 1.15 : 0, a = k * (k < 7 ? 1.05 : .524); g.add(sph(.17, '#6fae5a', x + Math.cos(a) * r, .33, z + Math.sin(a) * r), sph(.13, [['#ff8fae', '#ffd34d', '#fff'], ['#b79be0', '#fff', '#ff9fbc'], ['#ff8f6b', '#ffcf45', '#fff']][i][k % 3], x + Math.cos(a) * r, .52, z + Math.sin(a) * r)); } block(x, z, 3, 3, .5); });
    /* 바닷가 나무 다리 */ for (let i = 0; i < 9; i++) g.add(box(2.4, .14, .72, i % 2 ? '#d9a468' : '#c98d56', .2, -.08, 29.6 + i * .8, .03)); both(s => { for (let i = 0; i < 4; i++) g.add(cyl(.12, .12, 1.7, '#a8693f', .2 + s * 1.2, -.1, 30 + i * 2.1, 8)); });
    /* 길가 바위와 덤불 */ [[-24.4, -8.8], [-5.6, -9.6], [6.4, -9], [25.4, 1], [-9.6, 3], [20.6, 19.4], [-10.6, 22], [8.4, 18.6], [-26.6, 15.4], [16.6, 25.6]].forEach(([x, z], i) => { if (offRoad(x, z) < .8) return; g.add(sph(.55, '#c3bdb0', x, .16, z, 1.2, .7, 1), sph(.34, '#d3cdc0', x + .6, .1, z + .25, 1.1, .7, 1), sph(.5, '#79b866', x - .7, .25, z + .1, 1.1, .8, 1), sph(.38, '#8cc979', x - 1.15, .18, z + .35)); });
    scene.add(bake(g)); }

  /* 분수·공원·나무 */
  const fountain = bake(group(cyl(2, 2.15, .55, '#e4d8c6', 0, .27, 0, 30), cyl(1.75, 1.75, .1, G.mat('#8fe0f2', { roughness: .2 }), 0, .53, 0, 30), cyl(.3, .42, 1.4, '#efe4d2', 0, .9, 0), cyl(.95, .5, .3, '#e4d8c6', 0, 1.6, 0, 24), sph(.34, '#ffcf45', 0, 2.05, 0))); at(fountain, 0, 0, -3); scene.add(fountain); block(0, -3, 3.9, 3.9, 1.6);
  const jets = Array.from({ length: 14 }, (_, i) => { const m = sph(.09, G.mat('#dff8ff', { roughness: .2 })); m.castShadow = false; scene.add(m); return { m, a: i / 14 * 6.28, p: i % 2 * .5 }; });
  const benches = group(); [[-4.6, -6.4, .7], [4.6, -6.4, -.7], [-4.6, .4, 2.4], [4.6, .4, -2.4]].forEach(([x, z, r]) => { benches.add(at(rot(group(box(1.7, .12, .5, '#d9a468', 0, .5, 0, .04), rot(box(1.7, .4, .1, '#d9a468', 0, .85, -.25, .04), -.15), box(.12, .5, .45, '#7f6a5c', -.65, .25, 0, .03), box(.12, .5, .45, '#7f6a5c', .65, .25, 0, .03)), 0, r), x, 0, z)); block(x, z, 1.4, 1.2, 1); });
  const lampPos = [[-23.6, -10.4], [-5.4, -10.6], [6, -10.4], [15.4, -8.6], [-16.4, -1.8], [-9.4, -3.8], [15, 3.6], [22.4, 6.4], [-16.4, 6.6], [-12.4, 15.2], [-4.4, 11.4], [6.6, 6.2], [10.4, 15.6], [20.6, 11.6], [1.4, 20], [-1.2, 28.4]].filter(([x, z]) => offRoad(x, z) > .25 && free(x, z, .5)); lampPos.forEach(([x, z]) => { benches.add(cyl(.07, .1, 2.8, '#5a5560', x, 1.4, z), cyl(.2, .24, .16, '#5a5560', x, .08, z), sph(.27, G.windowMat, x, 2.95, z), cone(.3, .22, '#5a5560', x, 3.22, z, 10)); block(x, z, .3, .3, 1); });
  benches.add(at(group(cyl(3.4, 3.4, .12, '#e9d6ab', 0, .02, 0, 30), cyl(2.9, 2.9, .13, G.mat('#7fd6ea', { roughness: .2 }), 0, .04, 0, 30), ...[[1, .8], [-1.2, -.6], [.2, -1.5]].map(([x, z]) => cyl(.45, .45, .05, '#7fc46a', x, .12, z, 14)), sph(.13, '#ff9fb5', 1, .2, .8, 1, .7, 1)), 24, 0, -2.6)); scene.add(bake(benches)); block(24, -2.6, 5.6, 5.6, .4);
  const leafMats = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: .9 })), trunk = bake(group(cyl(.2, .32, 1.7, '#a0704a', 0, .8, 0, 10), rot(cyl(.07, .1, .7, '#a0704a', .3, 1.4, 0, 8), 0, 0, -.8))).children[0], blobs = bake(group(sph(1.05, '#fff', 0, 2.5, 0), sph(.8, '#fff', .75, 2.2, .2), sph(.8, '#fff', -.7, 2.25, .15), sph(.72, '#fff', .1, 2.15, .75), sph(.78, '#fff', -.05, 3.25, 0), sph(.7, '#fff', .1, 2.3, -.7))).children[0], pine = bake(group(cone(1.15, 1.5, '#fff', 0, 1.7, 0, 16), cone(.95, 1.35, '#fff', 0, 2.5, 0, 16), cone(.68, 1.2, '#fff', 0, 3.25, 0, 16))).children[0];
  W.trees = []; const tr = G.rng(21), treeAt = [
    /* 북쪽 숲 */ [-28.4, -16.4], [-26.6, -19], [-23.4, -20.6], [-17.2, -20.8], [-15.4, -22.6], [-5.8, -21.6], [-7.2, -23.4], [5.9, -22], [16.6, -21.6], [18.6, -20.4], [26.2, -19], [28.2, -16.6], [28.6, -12.8], [-16.3, -13.6], [16.6, -13.6],
    /* 집 사이 */ [-29.6, -7.8], [-30.2, -1], [-8.2, -8.4], [-7.4, -6.8], [8.2, -7.6], [21, .9], [29.8, -5.4], [30, .4], [-28.6, 7.4], [-26.6, 6], [-25.4, 8.4], [-2.2, 1], [3.6, 5.4], [5.2, 4], [29.4, 9.4],
    /* 남쪽 공원과 바닷가 숲 */ [-28.4, 16.8], [-27, 19.6], [-25.6, 22.4], [-23.4, 24.6], [-20.2, 26.8], [-17.2, 27.4], [-10.2, 29], [-9.6, 17.6], [-3.8, 29], [5.4, 29.2], [8.6, 28.8], [14.8, 28.6], [18.6, 27], [22.4, 25.4], [25.6, 22.6], [27.4, 19.4], [28.6, 16.8], [18.8, 20.6], [13.4, 17.2]].filter(([x, z]) => offRoad(x, z) > .7 && free(x, z, .9) && !W.places.some(p => Math.abs(x - p.x) < 4.2 && z > p.z && z < p.z + 6));
  treeAt.forEach(([x, z], i) => { const g = new THREE.Group(), pn = i % 5 === 1, t = new THREE.Mesh(trunk.geometry, trunk.material), l = new THREE.Mesh((pn ? pine : blobs).geometry, leafMats[pn ? 2 : i % 3]); [t, l].forEach(m => m.castShadow = m.receiveShadow = true); const s = .85 + tr() * .35; g.scale.setScalar(s); g.rotation.y = tr() * 6; g.add(t, l); g.position.set(x, 0, z); scene.add(g); block(x, z, .8, .8, 3.6 * s, 'tree' + i); W.trees.push({ g, x, z, shake: 0 }); });
  const clump = group(); for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * .22, z = Math.sin(a) * .22; clump.add(cyl(.018, .018, .26, '#6fae5a', x, .13, z, 5), sph(.085, '#ffffff', x, .29, z, 1, .6, 1), sph(.04, '#ffd34d', x, .33, z)); } bake(clump);
  const fm = new THREE.InstancedMesh(clump.children[0].geometry, clump.children[0].material, 130), o3 = new THREE.Object3D(), fc = ['#ff9fb5', '#ffffff', '#ffd76b', '#b7a3ee', '#ff8f7a'].map(c => new THREE.Color(c)); { const r = G.rng(33); let n = 0, guard = 0; while (n < 130 && guard++ < 4000) { const x = (r() - .5) * 60, z = CZ + (r() - .5) * 52; if (shore(x, z) > .87 || !free(x, z, .7) || offRoad(x, z) < .4 || Math.hypot(x, z + 3) < 7) continue; o3.position.set(x, 0, z); o3.rotation.y = r() * 6; o3.scale.setScalar(.8 + r() * .7); o3.updateMatrix(); fm.setMatrixAt(n, o3.matrix); fm.setColorAt(n, fc[(x * .2 + z * .17 + 60 | 0) % 5]); n++; } } fm.receiveShadow = true; scene.add(fm);
  const clouds = Array.from({ length: 7 }, (_, i) => { const g = bake(group(sph(1.6, '#ffffff', 0, 0, 0, 1.3, .8, 1), sph(1.2, '#ffffff', 1.7, -.2, 0, 1.2, .75, 1), sph(1.1, '#ffffff', -1.7, -.25, 0, 1.2, .7, 1))); g.children[0].castShadow = false; g.position.set(i * 17 - 52, 13 + i % 3 * 2, -34 - i % 2 * 8); scene.add(g); return g; });
  const boat = bake(group(extrude([[-1.3, .5], [1.3, .5], [.9, -.2], [-.9, -.2]], 1, '#e2704f', 0, 0, 0, .1), cyl(.05, .05, 2.4, '#a8693f', 0, 1.5, 0), extrude([[.1, .7], [1.3, .8], [.1, 2.6]], .04, '#fffaf0', 0, 0, 0, .01))); scene.add(boat);
  W.fx = G.particles(scene, 160);
  const FALL = 90, fallMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(.09, 6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), FALL), falls = Array.from({ length: FALL }, () => ({ x: G.rand(-22, 22), y: G.rand(0, 12), z: G.rand(-22, 14), s: Math.random() })); fallMesh.frustumCulled = false; scene.add(fallMesh);

  W.setSeason = n => { W.season = n; S = SEASONS[n]; ground.userData.redraw(); leafMats.forEach((m, i) => m.color.set(S.leaf[i])); fm.visible = !!S.flower; fallMesh.material.color.set(S.fall); fallMesh.count = n === 1 ? 18 : n === 3 ? FALL : 55; };
  W.setNight = v => { W.night = v; const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), v); hemi.color.copy(c('#f4fbff', '#8ea2e8')); hemi.groundColor.copy(c('#d8c9a2', '#6a6590')); hemi.intensity = G.lerp(1.75, 1.45, v); sun.color.copy(c('#fff0d2', '#b9c4ff')); sun.intensity = G.lerp(2.3, .85, v); G.windowMat.emissiveIntensity = G.lerp(.2, 1.15, v); G.signGlow(G.lerp(.12, .55, v)); scene.fog.color.copy(c('#d3f0fa', '#3b4a86')); sea.material.color.copy(c('#6fd0e6', '#4a73b8')); document.documentElement.style.setProperty('--sky1', '#' + c('#7fcdf2', '#1f2a5c').getHexString()); document.documentElement.style.setProperty('--sky2', '#' + c('#d9f3fb', '#4d5c9c').getHexString()); };

  /* 사장님과 펫 */
  const me = W.me = { x: -19, z: 14.6, a: 0, v: 0, path: [], goal: null, char: null, pet: null, px: -17.8, pz: 14.9, pa: 0 };
  W.setAvatar = a => { [me.char, me.pet].forEach(o => { if (o) { scene.remove(o.root); G.dispose(o.root); } }); me.char = G.boss(a); me.pet = G.pet(a.pet); scene.add(me.char.root, me.pet.root); me.char.act('wave'); };
  W.place = id => W.places.find(p => p.id === id);
  W.goTo = id => { const p = W.place(id); if (!p) return; me.goal = id; me.path = W.path(me.x, me.z, ...p.door); if (!me.path.length) W.arrive(id); };
  W.walkTo = (x, z) => { me.goal = null; me.path = W.path(me.x, me.z, x, z); };
  W.warp = (id, face = Math.PI) => { const p = W.place(id); [me.x, me.z] = p.door; me.a = face; me.px = me.x + 1; me.pz = me.z + .5; me.path = []; me.goal = null; };
  W.arrive = id => { me.goal = null; me.a = Math.PI; W.onEnter?.(id); };
  W.input = { x: 0, z: 0 };
  /* 이웃과 직원 */
  const spots = ROADS.slice(0, 10).flatMap(r => r.pts.filter((_, i) => i % 7 === 3)).filter(([x, z]) => free(x, z, .6)), lines = ['오늘 바람이 참 좋죠? 이런 날엔 빵 냄새가 더 멀리 간대요.', '서비스 연구를 하면 저 같은 단골이 늘어날 거예요!', '분수대 앞 벤치, 제가 제일 좋아하는 자리예요.', '나무를 톡 건드려 보세요. 가끔 열매가 떨어지거든요.', '친환경 가게로 바꾸면 관리비가 줄어든대요. 멋지죠?', '현금은 조금 남겨 두는 게 좋아요. 급여 날이 금방 오니까요.', '평판이 높으면 손님이 더 많이 찾아와요. 저도 소문내고 있어요!', '일하고 별 세 개를 받으면 성장의 별도 준대요.', '사장님 펫, 정말 귀여워요! 이름이 뭐예요?', '가게가 늘면 직원도 더 뽑을 수 있대요. 가게마다 다섯 명씩이요.'];
  const addNpc = (char, x, z, o) => { const n = { char, x, z, a: Math.random() * 6, path: [], wait: Math.random() * 4, ...o }; scene.add(char.root); W.npcs.push(n); return n; };
  const names = { bear: '곰곰이', cat: '치즈', rabbit: '토리', dog: '바둑이', duck: '꽥순이', pig: '꿀꿀이', frog: '개굴이', sheep: '몽실이', panda: '대나무', fox: '여울이', mouse: '찍찍이' };
  const cols = ['#6fb6d9', '#f08a7a', '#ffcf5e', '#8dc48a', '#b79be0', '#ff9fbc', '#5fc0b5', '#e8a04a'];
  W.populate = n => { G.shuffle(G.SPECIES.filter(s => s !== 'panda')).slice(0, n).forEach((sp, i) => { const [x, z] = G.pick(spots); addNpc(G.animal(sp, { shirt: cols[i % 8], dress: i % 3 === 0, bow: i % 4 === 1 ? '#ff7f9f' : null }), x, z, { name: names[sp], sp, line: () => G.pick(lines), pitch: 1 + (i % 4) * .14 }); }); };
  W.staffSync = state => { W.npcs = W.npcs.filter(n => { if (n.staff === undefined || state.staff.some(p => p.id === n.staff)) return true; scene.remove(n.char.root); return false; });
    state.staff.forEach((p, k) => { let n = W.npcs.find(q => q.staff === p.id); const s = shopPlaces[p.store], i = state.staff.filter(q => q.store === p.store).indexOf(p), [hx, hz] = spot(s, .6 + i * 1.15, 4.1 + (i % 2) * .5); if (!n) n = addNpc(G.staff(p.id), hx, hz, { staff: p.id, name: Boss.people[p.id][0], home: true, pitch: [1.2, 1.1, .75, 1.35, 1.6, .95][p.id], line: () => G.pick([['갓 구운 빵, 하나 드셔 보실래요?', '제품 연구를 하면 신메뉴를 만들 수 있어요!'], ['단골손님 이름은 전부 외웠어요.', '서비스가 좋아지면 손님이 오래 머물러요.'], ['새로운 아이디어가 떠올랐어요! …대나무 식빵?', '연구는 실패해도 배우는 게 있어요.'], ['우리 가게 이야기, 온 동네에 알릴게요!', '홍보 연구, 저한테 맡겨 주세요!'], ['삐빅. 오늘도 정상 작동 중.', '반복 업무는 제가 할게요. 삐빅.'], ['매출에서 원가와 급여를 빼야 진짜 이익이에요.', '현금 흐름표, 정리해 두었어요.']][p.id]) }); n.hx = hx; n.hz = hz; n.x = hx; n.z = hz; n.a = 0; }); };

  /* 화면 → 마을 좌표. 땅이 휘어 있으므로 광선을 따라가며 휘기 전 좌표로 되돌려 검사한다. */
  const v = new THREE.Vector3();
  W.pick = (nx, ny, signs) => { const t = Math.tan(cam.fov * Math.PI / 360), dx = nx * t * cam.aspect, dy = ny * t; let best = null;
    if (!signs) for (const n of W.npcs) { const p = W.project(n.x, 1, n.z); if (p.z < 1 && Math.abs(p.nx - nx) < 1.1 / (p.depth * t * cam.aspect) * .5 && Math.abs(p.ny - ny) < 1.2 / (p.depth * t) * .85) if (!best || p.depth < best.depth) best = { npc: n, depth: p.depth }; }
    for (let d = 2; d < 95; d += .15) { v.set(dx * d, dy * d + G.bendAt(d), -d).applyMatrix4(cam.matrixWorld); if (best && d > best.depth) return best; if (v.y < 10) for (const b of solids) if (b.id && !(signs && b.id.startsWith('tree')) && v.y < b.h && inside(b, v.x, v.z, (b.w / 2 + .1) * (b.h > 5 ? G.clamp(1 - (v.y - b.h + 2.5) / 2.6, .16, 1) : 1), b.d / 2 + .1)) return b.id.startsWith('tree') ? { tree: +b.id.slice(4) } : { place: b.id }; if (v.y <= 0) return { x: v.x, z: v.z }; } return best; };
  W.project = (x, y, z) => { v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); const depth = -v.z; v.y -= G.bendAt(depth); v.applyMatrix4(cam.projectionMatrix); return { nx: v.x, ny: v.y, z: v.z, depth }; };
  W.shake = i => { const t = W.trees[i]; t.shake = 1; G.sfx('shake'); W.fx.burst(t.x, 2.8, t.z, [S.fall, S.leaf[0]], 12, 2, 1.4); };
  W.highlight = null; let T = 0;
  const beacon = group(rot(cone(.34, .55, G.mat('#ff8f5f', { emissive: '#ff7a3d', emissiveIntensity: .5 }), 0, 0, 0, 4), Math.PI), rot(tor(.7, .05, G.mat('#ffcf45', { emissive: '#ffb000', emissiveIntensity: .6 })), 1.57)); beacon.children.forEach(m => m.castShadow = false); scene.add(beacon);
  W.resize = (w, h) => { cam.aspect = w / h; cam.fov = cam.aspect < .8 ? 44 : 36; cam.updateProjectionMatrix(); };
  W.panLimit = () => { const half = Math.tan(cam.fov * Math.PI / 360) * cam.aspect * W.dist(); return Math.max(0, 31 - half); };
  W.dist = () => G.clamp(36 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect), 40, cam.aspect > 1 ? 63 : 54);
  function camera(dt) { let k = 3.5; const a = cam.aspect;
    if (W.mode === 'title') { const q = Math.sin(T * .12), X = a < .8 ? -20 : -16; want.set(X + q * 1.8 + .8, 4.2, a < .8 ? 29 : 27.5); wantLook.set(X + q * .5, a < .8 ? 3.6 : 3.5, 9); }
    else if (W.mode === 'overview') { const D = W.dist(); W.pan = G.clamp(W.pan, -W.panLimit(), W.panLimit()); want.set(W.pan, D * .76, .5 + D * .67); wantLook.set(W.pan, 0, .5); }
    else if (W.mode === 'focus' && W.focus) { const p = W.focus, side = a > 1.1 ? 3.3 : 0; const far = p.z < 0, up = p.owned ? p.stage - 1 : 0; want.set(p.x + side - .5, far ? 10.5 : 4.4 + Math.min(up, 1) * .9, p.z + (a > 1.1 ? 13.5 : 17) + (far ? 1 : 0) + up * 2.4); wantLook.set(p.x + side, (a > 1.1 ? 2.4 : -1.6) + Math.min(up, 1) * 1.1 + up * .4, p.z + 1); }
    else if (W.mode === 'talk' && W.focus) { const p = W.focus; want.set((p.x + me.x) / 2 + 1.2, 2.7, Math.max(p.z, me.z) + 6.2); wantLook.set((p.x + me.x) / 2, a > 1 ? .75 : .2, (p.z + me.z) / 2); }
    else { let behind = solids.some(b => b.h > 4 && Math.abs(me.x - b.x) < b.w / 2 + 1 && me.z < b.z - b.d / 2 + .5 && me.z > b.z - b.d / 2 - 6.5); const tall = a < .8, H = behind ? 14.5 : tall ? 11 : 7.6, Z = behind ? 7 : tall ? 12.4 : 12; want.set(me.x, H, me.z + Z); wantLook.set(me.x, 1.35, me.z - 1.2); k = 4.5; }
    if (W.snapCam) { k = 1e4; W.snapCam = false; } cam.position.lerp(want, 1 - Math.exp(-k * dt)); look.lerp(wantLook, 1 - Math.exp(-k * dt)); cam.lookAt(look); }
  /* 한 가게를 비출 때 카메라와 가게 사이를 가리는 나무와 건물은 잠시 감춘다 */
  const clearView = () => { const f = W.mode === 'title' ? shopPlaces[0] : W.mode === 'focus' ? W.focus : null, hide = (x, z) => !!f && z > f.z + 3.5 && z < f.z + 21 && Math.abs(x - f.x) < (W.mode === 'title' ? 16 : 9); W.trees.forEach(t => t.g.visible = !hide(t.x, t.z)); W.places.forEach(p => p.group.visible = p === f || !hide(p.x, p.z)); };
  const stepTo = (o, sp, dt) => { const [tx, tz] = o.path[0], dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz), s = sp * dt; o.a = G.angle(o.a, Math.atan2(dx, dz), 12, dt); if (d <= s) { o.x = tx; o.z = tz; o.path.shift(); } else { o.x += dx / d * s; o.z += dz / d * s; } };
  let stepT = 0;
  W.update = dt => { T += dt; W.fx.update(dt);
    waves.offset.x = T * .006; waves.offset.y = Math.sin(T * .2) * .02; foam.scale.set(1 + Math.sin(T * .9) * .006, .2, 1 + Math.sin(T * .9) * .006);
    boat.position.set(((T * .6 + 20) % 110) - 55, -.5 + Math.sin(T) * .08, -34); boat.rotation.z = Math.sin(T * .9) * .06; clouds.forEach((c, i) => { c.position.x += dt * (.25 + i % 3 * .1); if (c.position.x > 62) c.position.x = -62; });
    jets.forEach(j => { const p = (T * .75 + j.p) % 1; j.m.position.set(Math.cos(j.a) * p * 1.35, 1.8 + p * 1.6 - p * p * 2.9, -3 + Math.sin(j.a) * p * 1.35); j.m.scale.setScalar(1.1 - p * .5); });
    falls.forEach((f, i) => { if (i >= fallMesh.count) return; f.y -= dt * (.55 + f.s * .5) * (W.season === 1 ? .15 : 1); f.x += Math.sin(T + i) * dt * .7; if (f.y < 0) { f.y = 11; f.x = G.rand(-22, 22); f.z = G.rand(-24, 12); } o3.position.set(look.x + f.x, W.season === 1 ? 1 + (f.y % 2.5) + Math.sin(T * 2 + i) * .3 : f.y, look.z + f.z); o3.rotation.set(T * (1 + f.s) + i, T * .8 + i, 0); o3.scale.setScalar(W.season === 3 ? .8 : 1.25); o3.updateMatrix(); fallMesh.setMatrixAt(i, o3.matrix); }); fallMesh.instanceMatrix.needsUpdate = true;
    W.trees.forEach((t, i) => { t.shake = Math.max(0, t.shake - dt * 1.6); t.g.rotation.z = Math.sin(T * 1.2 + i) * .012 + Math.sin(T * 32) * .07 * t.shake; });
    for (const p of W.places) { const ic = p.group.userData.icon, hot = W.highlight === p.id; if (ic) { ic.rotation.y = Math.sin(T * .9 + p.x) * .45; ic.position.y = p.group.userData.iy + Math.sin(T * 1.7 + p.x) * .09; } p.hot = G.damp(p.hot || 0, hot ? 1 : 0, 10, dt); if (p.hot > .005) { p.group.scale.setScalar(1 + p.hot * .06); p.was = 1; } else if (p.was) { p.group.scale.setScalar(1); p.was = 0; } }
    if (me.char) { let sp = 0; const ix = W.input.x, iz = W.input.z, m = Math.hypot(ix, iz);
      if (W.mode === 'follow') { if (m > .15) { me.path = []; me.goal = null; sp = 5.4 * Math.min(1, m); const nx = me.x + ix / m * sp * dt, nz = me.z + iz / m * sp * dt; if (free(nx, me.z)) me.x = nx; if (free(me.x, nz)) me.z = nz; me.a = G.angle(me.a, Math.atan2(ix, iz), 12, dt); } else if (me.path.length) { sp = 6.2; stepTo(me, sp, dt); if (!me.path.length && me.goal) W.arrive(me.goal); } }
      me.v = G.damp(me.v, sp, 12, dt); me.char.root.position.set(me.x, 0, me.z); me.char.root.rotation.y = me.a; me.char.update(dt, me.v); if (me.v > 2) { stepT -= dt; if (stepT < 0) { stepT = .27; G.sfx('step'); } }
      const bx = me.x - Math.sin(me.a) * 1.15 + Math.cos(me.a) * .55, bz = me.z - Math.cos(me.a) * 1.15 - Math.sin(me.a) * .55, dx = bx - me.px, dz = bz - me.pz, d = Math.hypot(dx, dz), ps = d > .35 ? Math.min(d * 4, 7) : 0; if (d > 9) { me.px = bx; me.pz = bz; } else if (ps) { me.px += dx / d * ps * dt; me.pz += dz / d * ps * dt; me.pa = G.angle(me.pa, Math.atan2(dx, dz), 10, dt); } else me.pa = G.angle(me.pa, me.a, 3, dt); me.pet.root.position.set(me.px, 0, me.pz); me.pet.root.rotation.y = me.pa; me.pet.update(dt, ps); }
    for (const n of W.npcs) { let sp = 0; if (n.talking) n.a = G.angle(n.a, Math.atan2(me.x - n.x, me.z - n.z), 8, dt); else if (n.path.length) { sp = 1.9; stepTo(n, sp, dt); } else { n.wait -= dt; if (n.wait < 0) { if (n.home) { n.wait = G.rand(4, 9); n.char.act(G.pick(['wave', 'cheer', 'think']), 1.6); } else { n.wait = G.rand(1.5, 6); n.path = W.path(n.x, n.z, ...G.pick(spots.filter(q => Math.hypot(q[0] - n.x, q[1] - n.z) < 20))); } } } n.char.root.position.set(n.x, 0, n.z); n.char.root.rotation.y = n.a; n.char.root.visible = Math.hypot(n.x - look.x, n.z - look.z) < 38 && (W.mode === 'follow' || W.focus === n || n.staff !== undefined && W.mode !== 'talk' || Math.hypot(n.x - cam.position.x, n.z - cam.position.z) > 12); if (n.char.root.visible) n.char.update(dt, sp); }
    const b = W.beacon && W.place(W.beacon); beacon.visible = !!b && W.mode === 'follow'; if (beacon.visible) { beacon.position.set(b.door[0], 2.7 + Math.sin(T * 4) * .15, b.door[1]); beacon.rotation.y = T * 2; beacon.children[1].position.y = -2.5 - Math.sin(T * 4) * .15; }
    clearView(); camera(dt); const sx = W.mode === 'follow' || W.mode === 'talk' ? me.x : look.x, sz = W.mode === 'follow' || W.mode === 'talk' ? me.z - 4 : look.z, ex = W.mode === 'overview' || W.mode === 'title' ? 32 : 21; const q = sun.shadow.camera; if (q.right !== ex) { q.left = q.bottom = -ex; q.right = q.top = ex; q.updateProjectionMatrix(); } sun.target.position.set(Math.round(sx), 0, Math.round(sz)); sun.position.set(Math.round(sx) - 16, 38, Math.round(sz) + 20); };
  W.near = () => { let best = null, bd = 2.3; for (const p of W.places) { const d = Math.hypot(p.door[0] - me.x, p.door[1] - me.z); if (d < bd) { bd = d; best = { place: p }; } } for (const n of W.npcs) { const d = Math.hypot(n.x - me.x, n.z - me.z); if (d < Math.min(bd, 1.7)) { bd = d; best = { npc: n }; } } return best; };
  W.setSeason(0); W.setNight(0); W.solids = solids; W.free = free; return W;
};
})();
