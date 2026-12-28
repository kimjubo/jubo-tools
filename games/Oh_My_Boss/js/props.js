/* 소품: 둥글고 통통한 로우폴리. 도형은 면이 은은하게 보이도록 법선을 조금만 각지게 섞는다. 간판 장식·마을·미니게임이 함께 쓴다. */
'use strict';
(() => {
const { rot, group, at } = G, TAU = Math.PI * 2, V = THREE.Vector3;

/* ── 도형 바탕 ── */
/* 넓이가 없는 면을 버리고, 매끈한 법선에 면 법선을 k만큼 섞는다. */
const facet = (src, k = .38) => {
  const g = src.index ? src.toNonIndexed() : src, p = g.attributes.position, n = g.attributes.normal, P = [], N = [], a = new V(), b = new V(), c = new V(), f = new V(), v = new V();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    f.copy(b).sub(a).cross(v.copy(c).sub(a)); if (f.lengthSq() < 1e-12) continue; f.normalize();
    [a, b, c].forEach((q, j) => { v.fromBufferAttribute(n, i + j).lerp(f, k).normalize(); P.push(q.x, q.y, q.z); N.push(v.x, v.y, v.z); });
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  return o;
};
const solid = (pos, idx, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setIndex(idx); g.computeVertexNormals(); return facet(g, k); };
const store = new Map(), keep = (key, make) => { if (!store.has(key)) { const g = make(); g.userData.shared = true; store.set(key, g); } return store.get(key); };
const id = (t, ...n) => t + n.map(v => Math.round(v * 1000)).join();

/* 모서리를 넉넉히 깎은 상자: 44면. 아주 가는 판은 12면. */
const chamfer = (w, h, d, r) => {
  const H = [w / 2, h / 2, d / 2], pos = [], nor = [], out = [], at3 = (ax, s) => { const n = [0, 0, 0]; n[ax] = s; const [u, v] = [(ax + 1) % 3, (ax + 2) % 3]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = [0, 0, 0]; p[ax] = s * H[ax]; p[u] = i * (H[u] - r); p[v] = j * (H[v] - r); return { p, n, key: [0, 1, 2].map(q => q === ax ? s : q === u ? i : j).join() }; }); };
  const tri = (a, b, c) => { const e = new V(...b.p).sub(new V(...a.p)).cross(new V(...c.p).sub(new V(...a.p))), m = new V(...a.p).add(new V(...b.p)).add(new V(...c.p)); (e.dot(m) < 0 ? [a, c, b] : [a, b, c]).forEach(q => { pos.push(...q.p); nor.push(...q.n); }); };
  const F = [0, 1, 2].flatMap(ax => [-1, 1].map(s => at3(ax, s))); F.forEach(q => { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); });
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const e = F[i].filter(q => F[j].some(t => t.key === q.key)); if (e.length === 2) { const [a, b] = e, c = F[j].find(t => t.key === a.key), dd = F[j].find(t => t.key === b.key); tri(a, b, dd); tri(a, dd, c); } }
  for (const q of F[0].concat(F[1])) { const t = F.flat().filter(o => o.key === q.key); tri(t[0], t[1], t[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return facet(g, .3);
};
const box = (w, h, d, c, x, y, z, r = .08) => { const R = Math.min(r * 1.6, w * .24, h * .32, d * .24); return G.mesh(keep(id('b', w, h, d, r), () => r <= .02 ? facet(new THREE.BoxGeometry(w, h, d), 0) : R >= .095 ? facet(new THREE.RoundedBoxGeometry(w, h, d, 1, R), .3) : chamfer(w, h, d, R)), c, x, y, z); };
/* 고른 삼각형으로 이룬 공 */
const ball = (r, detail) => keep(id('i', r, detail), () => { const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, n = g.attributes.normal, v = new V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return facet(g); });
const bead = r => keep(id('d', r), () => facet(new THREE.SphereGeometry(r, 6, 4), .2));
const sph = (r, c, x, y, z, sx = 1, sy = 1, sz = 1, detail = r > .8 ? 5 : r > .42 ? 4 : r > .19 ? 2 : r > .1 ? 1 : 0) => { const m = G.mesh(detail ? ball(r, detail) : bead(r), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
const turn = (pts, n, k) => facet(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n), k);
const lathe = (pts, c, x, y, z, n = 15) => G.mesh(keep(id('l' + n + ':', ...pts.flat()), () => turn(pts, n)), c, x, y, z);
/* 위아래 테를 둥글린 원기둥. 가는 막대와 각기둥은 깎지 않는다. */
const cyl = (a, b, h, c, x, y, z, n = 0) => {
  const R = Math.max(a, b), s = !n ? R < .09 ? 6 : R < .3 ? 12 : R < .7 ? 16 : 20 : n > 12 ? Math.max(12, Math.round(n * .8)) : n;
  return G.mesh(keep(id('c', a, b, h, s), () => {
    if (s <= 6 || R < .09) return facet(new THREE.CylinderGeometry(a, b, h, s), .2);
    const e = Math.min(h * .28, R * .22, .12), at = y => b + (a - b) * (y / h + .5), t = h / 2;
    return turn(a ? [[0, -t], [b - e, -t], [at(-t + e), -t + e], [at(t - e), t - e], [Math.max(a - e, a * .5), t], [0, t]] : [[0, -t], [b - e, -t], [b * .97, -t + e], [R * .13, t * .88], [0, t]], s);
  }), c, x, y, z);
};
const cone = (r, h, c, x, y, z, n) => cyl(0, r, h, c, x, y, z, n);
const caps = (r, h, c, x, y, z) => G.mesh(keep(id('p', r, h), () => facet(new THREE.CapsuleGeometry(r, h, 2, r > .1 ? 8 : 6))), c, x, y, z);
const tor = (r, t, c, x, y, z, arc = TAU) => G.mesh(keep(id('t', r, t, arc), () => facet(new THREE.TorusGeometry(r, t, r > 1 ? 6 : 5, r > 1 ? 22 : Math.max(5, Math.round(16 * arc / TAU)), arc))), c, x, y, z);
/* 납작한 그림을 방석처럼 부풀린다. rim이 있으면 테두리가 한 번 더 둥글다. */
const puffy = (pts, t, c, x, y, z, bulge = t * .6, rim = 0) => G.mesh(keep(id('f', t, bulge, rim, ...pts.flat()), () => {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, pos = [], idx = [], ring = (s, zz) => pts.forEach(p => pos.push([cx + (p[0] - cx) * s, cy + (p[1] - cy) * s, zz]));
  if (rim) ring(1 - rim, -t - bulge * .6); ring(1, -t / 2); ring(1, t / 2); if (rim) ring(1 - rim, t + bulge * .6);
  const R = pos.length / n; for (let k = 0; k < R - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  pos.push([cx, cy, -t / 2 - bulge], [cx, cy, t / 2 + bulge]); for (let i = 0; i < n; i++) idx.push(R * n, (i + 1) % n, i, R * n + 1, (R - 1) * n + i, (R - 1) * n + (i + 1) % n);
  return solid(pos, idx, .35);
}), c, x, y, z);
const extrude = (...a) => G.extrude(...a);
G.lp = { box, sph, cyl, cone, caps, tor, lathe, extrude, puffy };

/* ── 자주 쓰는 그림 ── */
const HEART = [[0, -.5], [.3, -.24], [.5, .06], [.45, .32], [.22, .42], [0, .24], [-.22, .42], [-.45, .32], [-.5, .06], [-.3, -.24]];
const heart = (s, c, x, y, z, t = .05) => puffy(HEART.map(p => [p[0] * s, p[1] * s]), t, c, x, y, z, t * .5);
const starPts = (R, q = .56) => Array.from({ length: 5 }, (_, i) => { const a = i * TAU / 5 + Math.PI / 2, P = (r, b) => [Math.cos(b) * r, Math.sin(b) * r]; return [P(R, a - .13), P(R, a + .13), P(R * q, a + TAU / 10)]; }).flat();
const starry = (R, c, x, y, z, t = .12, b = .07) => puffy(starPts(R), t, c, x, y, z, b);
/* 다섯 잎 꽃송이. 하늘을 본다. */
const bloom = (r, c, x, y, z, tilt = 0) => at(rot(group(puffy(Array.from({ length: 20 }, (_, i) => { const a = (i >> 2) * TAU / 5 + [-.63, -.36, 0, .36][i % 4], q = r * [.55, .94, 1.04, .94][i % 4]; return [Math.cos(a) * q, Math.sin(a) * q]; }), r * .2, c, 0, 0, 0, -r * .05), sph(r * .36, c === '#ffd34d' || c === '#ffcf45' ? '#fff6da' : '#ffcf45', 0, 0, r * .16, 1, 1, .7)), -Math.PI / 2 + tilt), x, y, z);
const LEAF = [[0, -.5], [.24, -.22], [.27, .1], [0, .5], [-.27, .1], [-.24, -.22]];
const leaf = (s, c, x, y, z) => puffy(LEAF.map(p => [p[0] * s, p[1] * s]), s * .08, c, x, y, z, s * .08);
Object.assign(G.lp, { heart, starry, bloom, leaf });
/* 겹겹이 감싼 잎 한 장 */
const wrap = (R, c, turnY, top) => rot(G.mesh(keep(id('w', R, top), () => {
  const pos = [], idx = [], U = 5, T = 4; for (const o of [0, -.022]) for (let j = 0; j <= T; j++) for (let i = 0; i <= U; i++) { const v = j / T, u = i / U * 2 - 1, w = .3 + .66 * Math.sin(v * 2.5), a = u * w, e = -1.25 + v * (top + 1.25 - u * u * .3), r = R + o + v * v * .07 + 0; pos.push([Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r]); }
  const n = U + 1, L = n * (T + 1); for (let j = 0; j < T; j++) for (let i = 0; i < U; i++) { const a = j * n + i; idx.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); idx.push(L + a, L + a + n + 1, L + a + 1, L + a, L + a + n, L + a + n + 1); }
  return solid(pos, idx, .3);
}), c), 0, turnY);
const croissant = (a, b, o = {}) => {
  const g = group(), S = .62, N = [[1.3, .095], [.92, .165], [.5, .23], [0, .275]];
  N.forEach(([t, r], i) => (t ? [-1, 1] : [1]).forEach(s => { const k = s * t * .82, m = lathe(t ? [[0, -.12], [r * .62, -.1], [r, 0], [r * .94, .1], [r * .5, .2], [0, .22]] : [[0, -.2], [r * .7, -.17], [r, -.06], [r, .06], [r * .7, .17], [0, .2]], G.mat(i % 2 ? a : b, o), Math.sin(k) * S, Math.cos(k) * S - S + .12, 0, 12); m.rotation.z = t ? s > 0 ? -(Math.PI / 2 + k) : Math.PI / 2 - k : Math.PI / 2; g.add(m); }));
  return g;
};
const gold = { metalness: .2, roughness: .36 }, glow = e => ({ emissive: e, emissiveIntensity: .8 });

const fit = (s, y, m) => { m.scale.setScalar(s); m.position.y = y; return group(m); };

/* ── 소품 ── */
const P = G.P = {
  bread: () => croissant('#e9a552', '#d88b3d'),
  loaf: () => { const g = group(sph(.21, '#dd9650', 0, 0, 0, 1.85, .95, 1.05)); [-.19, 0, .19].forEach((x, i) => g.add(rot(box(.07, .06, .27, '#f8dfae', x, .165 - (i % 2 ? 0 : .015), .01, .03), 0, .45, x * -.6))); return g; },
  gold: () => croissant('#ffd75a', '#ffc02e', { emissive: '#ffb000', emissiveIntensity: .4, ...gold }),
  coffee: () => group(lathe([[0, -.27], [.18, -.27], [.29, -.19], [.35, -.02], [.375, .2], [.35, .25], [.31, .17], [0, .17]], '#fffdf8', 0, 0, 0, 16), lathe([[.335, .185], [0, .195]], '#8a5636', 0, 0, 0), rot(heart(.32, '#fbe9cf', 0, .215, .02, .03), -1.57), tor(.15, .055, '#fffdf8', .39, .01, 0), lathe([[0, -.34], [.36, -.34], [.58, -.26], [.55, -.22], [.3, -.28], [0, -.28]], '#ffb3c2', 0, 0, 0)),
  cabbage: () => { const g = group(sph(.335, '#d9f2a6', 0, .02, 0, 1, .96, 1, 3)); for (let i = 0; i < 4; i++) g.add(wrap(.345, i % 2 ? '#b4df7c' : '#c4e98d', i * 1.571 + .2, 1.02)); for (let i = 0; i < 5; i++) g.add(wrap(.375, i % 2 ? '#7fc55f' : '#93d170', i * 1.257 - .35, .5 + (i % 2) * .22)); g.position.y = -.02; return group(g); },
  hammer: () => rot(group(cyl(.065, .085, .92, '#d29a62', 0, -.12, 0, 6), cyl(.1, .1, .12, '#a8693f', 0, -.53, 0, 6), rot(cyl(.17, .17, .42, '#8f9bb0', .06, .4, 0), 0, 0, 1.57), rot(cyl(.215, .215, .2, '#ff8a5c', -.25, .4, 0), 0, 0, 1.57)), 0, 0, -.5),
  robot: () => group(box(.84, .64, .58, '#8fd8ec', 0, 0, 0, .13), box(.66, .42, .08, '#2b3f58', 0, .01, .28, .07), ...[-1, 1].flatMap(s => [sph(.07, G.mat('#9ff6ff', glow('#5fe6ff')), s * .15, .05, .325, .85, 1.25, .5), sph(.045, '#ff9fb5', s * .25, -.08, .325, 1.2, .8, .4), rot(cyl(.13, .13, .1, '#ff9d6b', s * .45, 0, 0, 6), 0, 0, 1.57)]), rot(tor(.055, .016, G.mat('#9ff6ff', glow('#5fe6ff')), 0, -.03, .325, Math.PI), 0, 0, Math.PI), cyl(.025, .035, .18, '#7f8fae', 0, .4, 0), sph(.095, '#ff8a5c', 0, .53, 0, 1, 1, 1, 1)),
  desk: () => group(box(.95, .15, .6, '#c08a55', 0, -.06, 0, .05), lathe([[.36, .02], [.35, .1], [.3, .24], [.17, .34], [0, .37]], G.mat('#ffcf45', gold), 0, 0, 0), cyl(.38, .4, .07, '#e2a93a', 0, .04, 0), sph(.085, '#e4574d', 0, .41, 0, 1, .8, 1, 1)),
  crown: () => {
    const n = 10, R = [[-.1, .36], [0, .41]], pos = [], idx = [], ring = (r, y, z) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, up = i % 2 ? 0 : z; pos.push([Math.cos(a) * (r + up * .22), y + up, Math.sin(a) * (r + up * .22)]); } };
    ring(.37, -.12, 0); ring(.4, .1, .27); ring(.35, .1, .27); ring(.32, -.12, 0); for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; idx.push(a, b + n, b, a, a + n, b + n); }
    const g = group(G.mesh(solid(pos, idx, .35), G.mat('#ffcf45', gold)), lathe([[.36, -.2], [.42, -.17], [.42, -.07], [.37, -.05]], G.mat('#ffbe2e', gold), 0, 0, 0, 10), sph(.31, '#e8606f', 0, -.02, 0, 1, .75, 1, 1)); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.add(sph(.075, i % 2 ? '#ff8fa3' : '#7fd0ee', Math.cos(a) * .47, .41, Math.sin(a) * .47)); } return rot(g, 0, .3);
  },
  key: () => rot(group(tor(.24, .085, G.mat('#ffcf45', gold), 0, .32, 0), heart(.2, '#ff8fa3', 0, .33, 0, .07), cyl(.065, .065, .58, G.mat('#ffcf45', gold), 0, -.27, 0), cyl(.115, .115, .1, G.mat('#ffbe2e', gold), 0, .02, 0, 8), box(.2, .12, .11, G.mat('#ffcf45', gold), .12, -.35, 0, .04), box(.15, .12, .11, G.mat('#ffcf45', gold), .1, -.52, 0, .04)), 0, 0, -.5),
  friends: () => { const g = group(); [[-.27, '#ff9d7a', '#9a6540', .05], [.27, '#7dc3ea', '#4a4552', -.05]].forEach(([x, c, h, t]) => g.add(rot(group(sph(.25, '#ffdfc6', 0, .17, 0, 1.05, .95, 1), sph(.265, h, 0, .235, -.05, 1.05, .9, 1), sph(.1, h, .06, .4, .12, 1.7, .8, .9), lathe([[0, -.45], [.2, -.44], [.25, -.32], [.18, -.1], [.08, 0], [0, 0]], c, 0, 0, 0, 10), ...[-1, 1].flatMap(s => [sph(.028, '#4a3a34', s * .1, .15, .235, 1, 1.4, .5), sph(.04, '#ffab9d', s * .165, .075, .205, 1.2, .8, .4), sph(.07, c, s * .21, -.24, .05, 1, 1.6, 1)])), 0, 0, t))); [...g.children].forEach((q, i) => q.position.x = i ? .27 : -.27); return g; },
  coin: () => { const c = G.mat('#ffd04a', gold); return group(rot(lathe([[0, -.035], [.29, -.035], [.33, -.085], [.41, -.07], [.44, 0], [.41, .07], [.33, .085], [.29, .035], [0, .035]], c, 0, 0, 0, 18), 1.57), starry(.25, G.mat('#ffab2e', gold), 0, 0, 0, .09, .05)); },
  chart: () => { const g = group(box(1.04, .1, .36, '#fff3da', 0, -.43, 0, .04)); [[-.36, .28, '#7dc3ea'], [-.12, .46, '#ffcf45'], [.12, .64, '#92d07a'], [.36, .84, '#ff8a75']].forEach(([x, h, c]) => g.add(box(.21, h, .25, c, x, h / 2 - .4, 0, .05))); g.add(starry(.13, '#ffcf45', .36, .57, 0, .06, .04)); return g; },
  book: () => rot(group(box(.74, .07, .58, '#d9604f', 0, -.12, 0, .03), box(.68, .18, .52, '#fff8e8', .02, 0, 0, .02), box(.74, .07, .58, '#e8705e', 0, .12, 0, .03), rot(cyl(.12, .12, .58, '#d9604f', -.35, 0, 0, 8), 1.57), box(.09, .02, .2, '#ffcf45', .24, .02, .33, .01), rot(heart(.27, '#ffe3a1', .03, .165, 0, .04), -1.57)), .75, -.3, .15),
  shirt: () => group(puffy([[.1, .27], [.26, .27], [.48, .1], [.38, -.07], [.26, 0], [.27, -.33], [0, -.36], [-.27, -.33], [-.26, 0], [-.38, -.07], [-.48, .1], [-.26, .27], [-.1, .27], [0, .2]], .12, '#ff93b2', 0, 0, 0, .05, .16), rot(tor(.105, .035, '#fff6f8', 0, .27, 0), 1.2), heart(.2, '#fffaf4', 0, -.07, .125, .05), ...[-1, 1].map(s => rot(box(.09, .2, .2, '#fff6f8', s * .425, .025, 0, .04), 0, 0, s * -.53))),
  gear: () => { const g = group(tor(.27, .125, '#93b8cf', 0, 0, 0)); for (let i = 0; i < 8; i++) g.add(rot(box(.2, .19, .23, '#a5c8dc', Math.cos(i * .785) * .42, Math.sin(i * .785) * .42, 0, .05), 0, 0, i * .785)); g.add(rot(cyl(.19, .19, .12, '#7fa6bf', 0, 0, 0), 1.57), sph(.13, '#ffcf45', 0, 0, .05, 1, 1, .8)); return g; },
  scooter: () => group(...[-.36, .38].flatMap(x => [rot(cyl(.18, .18, .13, '#4a4552', x, -.25, 0, 10), 1.57), rot(cyl(.08, .08, .15, '#fff3da', x, -.25, 0, 6), 1.57)]), box(.56, .1, .28, '#ff8a68', .03, -.17, 0, .04), sph(.26, '#ff8a68', -.27, -.02, 0, 1.1, .85, .68, 1), box(.4, .1, .25, '#6b4a3e', -.24, .2, 0, .05), rot(box(.11, .56, .31, '#ff8a68', .34, .05, 0, .06), 0, 0, .25), rot(cyl(.035, .035, .5, '#5a5560', .27, .37, 0), 1.57), sph(.09, '#fff0b8', .35, .28, 0, .7, 1, 1), box(.34, .28, .34, '#ffe08a', -.33, .39, 0, .06), heart(.15, '#ff8a68', -.33, .39, .175, .03)),
  crate: (c = '#e2a86a') => group(box(.72, .72, .72, c, 0, 0, 0, .08), box(.75, .13, .75, '#fff3da', 0, 0, 0, .05), box(.14, .75, .75, '#fff3da', 0, 0, 0, .05), heart(.24, '#ff8f7a', 0, 0, .385, .04)),
  ball: () => group(sph(.38, G.mat('#646b7c', { metalness: .3, roughness: .45 }), 0, 0, 0, 1, 1, 1, 3), cyl(.13, .17, .12, '#8f98aa', 0, .37, 0, 8), tor(.105, .045, '#aab3c4', 0, .52, 0)),
  register: () => { const g = group(box(.88, .28, .64, '#ff9d7a', 0, -.2, 0, .07), rot(box(.8, .3, .44, '#ffc0a4', 0, .06, -.06, .07), -.5), box(.54, .27, .12, '#fffaf0', 0, .37, -.2, .05), box(.42, .15, .02, '#7fcf9d', 0, .37, -.13, .01), box(.24, .06, .06, '#fff3da', 0, -.19, .33, .02)); for (let i = 0; i < 6; i++) g.add(rot(box(.12, .06, .1, ['#7dc3ea', '#fffaf0', '#ffcf45'][i % 3], (i % 3 - 1) * .19, .205 - (i > 2) * .075, .04 + (i > 2) * .135, .02), .55)); return g; },
  pencil: () => rot(group(cyl(.13, .13, .68, '#ffcb45', 0, .04, 0, 6), cyl(.138, .138, .1, '#c3cad6', 0, .42, 0, 6), lathe([[.13, .46], [.14, .56], [.09, .64], [0, .66]], '#ff96aa', 0, 0, 0, 6), rot(cone(.13, .24, '#f8dfb8', 0, -.42, 0, 6), Math.PI), rot(cone(.055, .1, '#4a4552', 0, -.5, 0, 6), Math.PI)), 0, 0, -.7),
  camera: () => rot(group(box(.66, .36, .38, '#fbfcff', 0, .1, 0, .09), box(.5, .07, .46, '#8fc4ee', -.02, .3, 0, .03), rot(cyl(.2, .2, .14, '#59617a', .36, .09, 0), 0, 0, 1.57), rot(cyl(.13, .13, .1, '#8fe0ff', .42, .09, 0, 8), 0, 0, 1.57), sph(.045, '#ffffff', .47, .14, .05), sph(.045, '#ff5f5f', -.2, .16, .19), cyl(.05, .06, .3, '#9aa3b5', -.1, -.18, 0), cyl(.15, .17, .08, '#9aa3b5', -.1, -.35, 0, 8)), 0, -.5, -.1),
  talk: () => group(sph(.42, '#ffffff', 0, .05, 0, 1.18, .86, .55), rot(cone(.14, .28, '#ffffff', -.24, -.31, 0, 7), 2.6), ...[['#ff8f7a', -.22], ['#ffcf45', 0], ['#7bcdae', .22]].map(([c, x]) => sph(.075, c, x, .06, .2 + (x ? 0 : .02), 1, 1, .6))),
  chat: (n = 'bread') => { const m = P[n](); m.scale.multiplyScalar(.66); m.position.set(0, .06, .32 + (['chair', 'table'].includes(n) ? .2 : .04)); return group(sph(.5, '#ffffff', 0, .05, 0, 1.18, .9, .5), rot(cone(.17, .32, '#ffffff', -.28, -.38, 0, 7), 2.6), m); },
  menu: (c = '#5fbfae') => group(box(.76, .94, .1, '#b87a4b', 0, 0, 0, .05), box(.62, .76, .03, '#fffdf4', 0, -.03, .05, .02), box(.3, .13, .12, '#ffcf45', 0, .44, .03, .04), heart(.15, '#ff8f7a', 0, .24, .075, .03), ...[.08, -.08, -.24].map((y, i) => box(i === 1 ? .28 : .42, .06, .02, i === 1 ? '#ffcf45' : c, i === 1 ? -.07 : 0, y, .07, .01)), at(rot(P.pencil(), 0, 0, .15), .34, -.18, .16)),
  oven: () => group(box(1, .3, .66, '#b9694a', 0, -.38, 0, .06), rot(cyl(.48, .48, .62, '#ea9a6c', 0, .02, 0, 18), 1.57), rot(tor(.35, .075, '#fff0d8', 0, .04, .3), 0), rot(cyl(.33, .33, .06, G.mat('#ff9a4a', { emissive: '#ff6a1f', emissiveIntensity: .6 }), 0, .04, .27, 10), 1.57), cyl(.13, .13, .3, '#c9774c', .2, .54, -.1, 8), ...[-1, 1].map(s => sph(.14, '#e9a552', s * .15, -.13, .37, 1.05, .8, 1)), box(.62, .06, .3, '#c9774c', 0, -.24, .36, .03)),
  juice: () => group(lathe([[0, -.42], [.22, -.42], [.26, -.37], [.3, -.12]], '#ff8f9f', 0, 0, 0, 10), lathe([[.3, -.12], [.345, .12]], '#fff6e8', 0, 0, 0, 10), lathe([[.345, .12], [.4, .15], [.41, .25], [.36, .3], [0, .33]], '#ffcb55', 0, 0, 0, 10), sph(.13, '#ff6468', .1, .4, .1), rot(cyl(.045, .045, .62, '#6cc9b8', -.13, .48, 0), 0, 0, .25), rot(puffy(Array.from({ length: 10 }, (_, i) => [Math.cos(i * .628) * .18, Math.sin(i * .628) * .18]), .05, '#ffa24a', .33, .34, .06, .01), 0, .3), sph(.05, '#7cc76a', .13, .52, .1, 1.6, .5, .8)),
  nail: () => group(at(P.hammer(), 0, .12, 0), box(.98, .19, .42, '#e0ae74', 0, -.52, 0, .05), cyl(.045, .045, .26, '#a9b4c6', .36, -.32, .05), cyl(.13, .13, .07, '#bcc6d6', .36, -.17, .05, 8)),
  star: (c = '#ffd23f') => group(starry(.44, G.mat(c, { emissive: '#ffae00', emissiveIntensity: .25, roughness: .45 }), 0, 0, 0, .17, .1)),
  apple: () => group(lathe([[0, -.21], [.09, -.25], [.2, -.2], [.28, -.02], [.27, .13], [.17, .23], [.07, .21], [0, .15]], '#ff6a5e', 0, 0, 0, 16), rot(cyl(.02, .03, .17, '#8a5a3c', .01, .26, 0, 5), 0, 0, -.2), rot(leaf(.27, '#86c964', .14, .3, 0), .3, .2, -1.1), sph(.05, '#ffb3a4', -.12, .1, .2, 1, 1.4, .5)),
  milk: () => group(box(.38, .42, .38, '#ffffff', 0, -.1, 0, .03), rot(G.mesh(keep('milkroof', () => solid([[-.19, 0, -.19], [.19, 0, -.19], [.19, 0, .19], [-.19, 0, .19], [-.17, .17, 0], [.17, .17, 0]], [3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5], 1)), '#8fc9f0', 0, .1, 0), 0), box(.36, .09, .05, '#6fb7e8', 0, .29, 0, .02), box(.4, .13, .4, '#8fc9f0', 0, -.22, 0, .02), heart(.17, '#ff93b2', 0, -.03, .195, .03)),
  carrot: () => rot(group(lathe([[0, -.38], [.05, -.35], [.12, -.08], [.165, .13], [.11, .24], [0, .25]], '#ff9a4c', 0, 0, 0, 8), ...[[-.07, .3], [.07, -.3], [0, 0]].map(([x, a]) => rot(cone(.055, .28, x ? '#86c964' : '#6fbf5a', x, .34, 0, 4), 0, 0, a))), 0, 0, .6),
  cake: () => group(lathe([[.3, -.18], [.34, -.12], [.34, .04]], '#fff3dc', 0, 0, 0), lathe([[.36, .01], [.375, .08], [.31, .15], [0, .16]], '#ffa9bd', 0, 0, 0), rot(lathe([[0, -.15], [.07, -.08], [.115, .03], [.07, .09], [0, .09]], '#ff5f63', 0, .24, 0, 7), Math.PI), rot(cone(.08, .06, '#7cc76a', 0, .16, 0, 5), 0), ...[0, 1, 2].map(i => sph(.06, '#fffdf8', Math.cos(i * 2.09 + .5) * .24, .17, Math.sin(i * 2.09 + .5) * .24)), lathe([[0, -.24], [.38, -.24], [.47, -.19], [.36, -.19], [0, -.19]], '#d6e9f5', 0, 0, 0, 12)),
  tree: () => group(lathe([[.15, -.44], [.085, -.36], [.07, -.18], [.1, -.06]], '#a8754c', 0, 0, 0, 7), sph(.31, '#84cb70', 0, .12, 0), sph(.21, '#96d681', .19, .2, .08), sph(.21, '#76bd64', -.2, .15, .03, 1, 1, 1, 1), sph(.19, '#96d681', -.04, .36, .02, 1, .85, 1, 1), ...[[.1, .04, .28], [-.17, .22, .2], [.22, .28, .24]].map(p => sph(.06, '#fffaf0', ...p))),
  house: () => group(box(.62, .46, .52, '#fff3dc', 0, -.15, 0, .04), puffy([[-.45, .03], [-.4, -.05], [.4, -.05], [.45, .03], [.07, .39], [-.07, .39]], .62, '#ee7b66', 0, .1, 0, .001), box(.13, .22, .13, '#fff3dc', .23, .36, -.1, .02), box(.17, .28, .05, '#a2694a', -.1, -.24, .26, .03), box(.15, .15, .04, G.windowMat, .15, -.13, .26, .01)),
  car: () => group(box(.86, .25, .46, '#7cc0ee', 0, -.09, 0, .08), box(.5, .27, .4, '#ecf8ff', -.04, .13, 0, .08), box(.44, .07, .42, '#7cc0ee', -.04, .28, 0, .04), ...[-1, 1].flatMap(s => [...[-1, 1].map(q => rot(cyl(.125, .125, .1, '#4a4552', s * .25, -.2, q * .21, 9), 1.57)), sph(.055, '#fff0b8', .43, -.07, s * .14, .6, 1, 1)]), box(.1, .07, .4, '#fff3da', .43, -.17, 0, .03)),
  cone: () => group(box(.64, .1, .64, '#ff8a4d', 0, .05, 0, .05), lathe([[.25, .09], [.2, .27]], '#ff8a4d', 0, 0, 0, 10), lathe([[.205, .27], [.15, .47]], '#fffaf0', 0, 0, 0, 10), lathe([[.15, .47], [.085, .7], [.04, .75], [0, .76]], '#ff8a4d', 0, 0, 0, 10)),
  bag: () => group(box(.44, .5, .3, '#e0b07a', 0, -.02, 0, .04), box(.47, .08, .33, '#f0c794', 0, .22, 0, .03), heart(.2, '#fff6e2', 0, -.05, .155, .03), rot(caps(.07, .26, '#eab264', -.09, .34, 0), 0, 0, .2), rot(caps(.065, .22, '#dd9650', .09, .32, .03), 0, 0, -.22)),
  /* 새 마을의 상품 */
  shellbread: () => { const n = 7, pts = []; for (let i = 0; i <= n * 2; i++) { const a = -1.12 + i / (n * 2) * 2.24, r = i % 2 ? .8 : .72; pts.push([Math.sin(a) * r, Math.cos(a) * r - .38]); } const g = group(puffy([[-.1, -.42], ...pts, [.1, -.42]].reverse(), .16, '#dc9245', 0, 0, 0, .1, .1)); for (let i = 0; i < n; i++) { const a = -1.12 + (i + .5) / n * 2.24, m = sph(.2, i % 2 ? '#f0b465' : '#eaa654', Math.sin(a) * .4, Math.cos(a) * .4 - .38, .13, .72, 1.85, .66); m.rotation.z = -a; g.add(m); } g.add(sph(.15, '#d88b3d', 0, -.4, .1, 1.5, .7, .9)); return rot(g, -.25); },
  lunch: () => rot(group(box(1.02, .24, .7, '#c9604f', 0, -.12, 0, .07), box(.92, .06, .6, '#3d3340', 0, .0, 0, .03), box(.42, .14, .52, '#fffdf6', -.23, .05, 0, .06), ...[[-.33, -.1], [-.16, .08], [-.28, .16]].map(([x, z]) => sph(.03, '#4a4552', x, .13, z)), sph(.17, '#8fbbd8', .2, .1, -.06, 1.35, .6, .8), rot(puffy([[-.06, 0], [-.12, -.12], [.04, 0], [-.12, .12]], .06, '#6f9fc2', .46, .1, -.06), 1.57, 0, Math.PI), sph(.03, '#2f3a4a', .05, .17, .02), sph(.09, '#ffcf45', .14, .07, .2, 1.2, .7, .8), sph(.09, '#86c964', .34, .07, .2, 1, .8, .8)), .55),
  frame: () => { const s = (x, y, c, r) => group(puffy([[-.03, -.12], [-.13, .02], [-.08, .1], [0, .13], [.08, .1], [.13, .02], [.03, -.12]].reverse(), .06, c, x, y, .1, .05)); return group(box(1, .84, .1, '#fff6e2', 0, 0, -.03, .03), box(.62, .46, .04, '#8fd3ea', 0, 0, .04, .01), sph(.1, '#ffe27a', .14, .08, .06, 1, 1, .3), box(.62, .13, .03, '#f3d9a4', 0, -.165, .06, .01), ...[[0, .43, 1, .14], [0, -.43, 1, .14]].map(([x, y, w, h]) => box(w + .12, h, .15, '#c98d56', x, y, 0, .04)), ...[-.5, .5].map(x => box(.14, .86, .15, '#c98d56', x, 0, 0, .04)), s(-.47, -.39, '#ff9fae'), s(.47, -.39, '#fff0c8'), s(.47, .39, '#ffb98a'), s(-.47, .39, '#c7b6f0')); },
  torch: () => fit(0.84, -0.07, rot(group(cyl(.17, .17, .58, '#ffcf45', 0, -.18, 0, 12), cyl(.31, .18, .22, '#4f7fb5', 0, .2, 0, 14), cyl(.33, .33, .1, '#3f6a9a', 0, .34, 0, 14), cyl(.27, .27, .05, G.mat('#fff6b8', glow('#ffd75a')), 0, .4, 0, 14), cyl(.18, .18, .09, '#4f7fb5', 0, -.48, 0, 12), box(.1, .17, .07, '#ff8a68', 0, -.1, .17, .02), ...[[-.3, .62], [0, .7], [.3, .62]].map(([x, y]) => rot(caps(.03, .11, '#ffcf45', x, y, 0), 0, 0, -x * 1.4)), ...[[.34, -.1], [-.36, .02]].map(([x, y]) => sph(.075, '#7dc9ee', x, y, .1, .8, 1.25, .8))), .15, 0, -.5)),
  pie: () => { const g = group(lathe([[0, -.18], [.36, -.18], [.5, .02], [.54, .08], [.44, .12], [0, .1]], '#d99a55', 0, 0, 0, 18), cyl(.42, .42, .05, '#8a5636', 0, .11, 0, 18)); for (let i = -1; i < 2; i++) g.add(box(.82 - Math.abs(i) * .12, .05, .09, '#f0c07a', 0, .16, i * .22, .02), box(.09, .05, .82 - Math.abs(i) * .12, '#e8b469', i * .22, .175, 0, .02)); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.add(sph(.08, '#e5a860', Math.cos(a) * .47, .11, Math.sin(a) * .47)); } g.add(sph(.13, '#b9713a', 0, .29, 0, 1, 1.15, 1), sph(.14, '#7a4a30', 0, .37, 0, 1, .55, 1), cyl(.02, .02, .1, '#7a4a30', 0, .47, 0, 5)); return rot(g, .5); },
  chair: () => { const w = '#d29a62', d = '#b87a4b'; return group(box(.66, .1, .6, w, 0, -.08, 0, .04), ...[-1, 1].flatMap(s => [box(.1, .44, .1, d, s * .26, -.33, .23, .03), box(.1, 1.08, .1, d, s * .26, 0, -.25, .03)]), box(.6, .16, .08, w, 0, .43, -.25, .04), box(.44, .1, .06, w, 0, .17, -.25, .03), box(.5, .07, .46, '#ff9d7a', 0, .0, .03, .03)); },
  table: () => { const w = '#e0ae74', d = '#b87a4b'; return group(box(1.12, .1, .62, w, 0, .16, 0, .04), ...[-1, 1].flatMap(s => [-1, 1].map(q => box(.09, .56, .09, d, s * .47, -.16, q * .23, .03))), box(.34, .26, .5, '#fff3da', .27, -.03, 0, .03), box(.26, .16, .03, '#ffcf45', .27, -.03, .26, .01), sph(.03, '#a8693f', .27, -.03, .29), box(.26, .05, .2, '#7dc3ea', -.22, .235, .04, .01), lathe([[0, .21], [.08, .21], [.1, .4], [.08, .4]], '#ff9d7a', .36, 0, -.1, 10)); },
  speaker: () => fit(0.86, -0.06, group(box(.66, .86, .5, '#8a5a3c', 0, -.06, 0, .1), box(.56, .76, .04, '#fff0d8', 0, -.06, .25, .02), rot(cyl(.21, .21, .06, '#4a4552', 0, -.2, .28, 16), 1.57), sph(.1, '#8f9bb0', 0, -.2, .3, 1, 1, .5), rot(cyl(.1, .1, .06, '#4a4552', 0, .16, .28, 12), 1.57), sph(.15, '#6fb7ee', 0, .48, 0, 1.15, 1, 1), sph(.1, '#6fb7ee', .06, .62, .06), rot(cone(.04, .1, '#ffb04a', .1, .61, .17, 5), 1.57), sph(.02, '#2f3a4a', .0, .65, .15), sph(.02, '#2f3a4a', .13, .65, .11), rot(cone(.09, .22, '#4f97d0', -.2, .5, -.04, 5), 0, 0, 1.3))),
  ade: () => fit(0.84, -0.08, group(lathe([[0, -.42], [.22, -.42], [.26, -.37], [.3, -.12]], '#3f9fd8', 0, 0, 0, 10), lathe([[.3, -.12], [.35, .16]], '#8fdcf2', 0, 0, 0, 10), lathe([[.35, .16], [.4, .19], [.4, .26], [.34, .29], [0, .27]], '#ffffff', 0, 0, 0, 10), ...[[-.1, .1], [.12, -.06]].map(([x, z], i) => rot(box(.15, .15, .15, '#dff6ff', x, .33, z, .03), .3, i + .4, .2)), rot(cyl(.17, .17, .05, '#ffe066', .3, .38, .06, 12), 1.57, 0, .3), rot(cyl(.04, .04, .6, '#ff8a75', -.16, .5, -.05, 6), 0, 0, .22))),
  coldbrew: () => fit(0.84, -0.09, group(lathe([[0, -.45], [.23, -.45], [.26, -.4], [.33, .2]], '#5a3a2c', 0, 0, 0, 12), lathe([[.33, .2], [.37, .22], [.37, .28], [.33, .3], [0, .3]], '#e8f6ff', 0, 0, 0, 12), box(.3, .26, .05, '#fff3da', 0, -.1, .28, .02), puffy([[.02, .1], [-.07, .06], [-.1, 0], [-.07, -.06], [.02, -.1], [-.03, 0]], .03, '#ffcf45', .02, -.1, .32), rot(cyl(.04, .04, .56, '#ffcf45', .1, .5, 0, 6), 0, 0, -.16))),
  starcake: () => group(lathe([[0, -.3], [.44, -.3], [.46, -.24], [.46, -.02], [.4, .02], [0, .02]], '#c7b6f0', 0, 0, 0, 18), lathe([[0, .02], [.29, .02], [.31, .06], [.31, .24], [.26, .28], [0, .28]], '#fff3f8', 0, 0, 0, 16), ...Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return sph(.06, ['#ff9fc0', '#8fd3ea', '#ffe066', '#a8e0a0'][i % 4], Math.cos(a) * .385, .05, Math.sin(a) * .385); }), starry(.21, G.mat('#ffd23f', { emissive: '#ffae00', emissiveIntensity: .25 }), 0, .46, 0, .09, .05)),
  applebox: () => group(box(.98, .1, .66, '#c98d56', 0, -.38, 0, .03), ...[-1, 1].flatMap(s => [box(.98, .17, .07, '#e2a86a', 0, -.24, s * .32, .03), box(.98, .17, .07, '#d99a5c', 0, -.03, s * .32, .03), box(.07, .4, .62, '#c98d56', s * .47, -.17, 0, .03)]), ...[[-.28, .12], [0, .15], [.28, .12], [-.15, -.14], [.15, -.14]].map(([x, z], i) => group(at(sph(.17, i === 3 ? '#a8d672' : '#ff6a5e', 0, 0, 0, 1, .92, 1), x, .12, z), cyl(.015, .02, .09, '#8a5a3c', x, .3, z, 5), at(rot(leaf(.12, '#86c964', .05, .31, 0), .3, .2, -1.1), x, 0, z))))
};
G.jobShot = i => G.snap('job' + i, () => { const g = group(G.prop(G.GAMES[i].icon, G.GAMES[i].arg)); g.position.y = 1; return group(g); }, { y: 1, h: 1.05, dist: 2.95, yaw: -.3 });
G.prop = (n, a) => group(G.bake(P[n](a)));
})();
