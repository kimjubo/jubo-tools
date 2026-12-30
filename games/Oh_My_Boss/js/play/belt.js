/* 공장 길 잇기: 컨베이어 조각을 돌려 재료가 기계를 순서대로 지나 나가는 곳까지 가게 한다.
   퍼즐은 정답 길을 먼저 만들고 조각을 돌려 섞으므로 언제나 풀린다. 재료는 이어진 데까지 스스로 가서 어디가 끊겼는지 보여 준다. */
'use strict';
(() => {
const { box, sph, cyl, cone, caps, tor, lathe, puffy, heart, starry } = G.lp, { rot, group, at, prop, rand, pick, lerp, clamp } = G, HALF = Math.PI / 2;
/* 방향 번호: 0 오른쪽, 1 아래(앞), 2 왼쪽, 3 위(뒤) */
const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1], PORT = { I: [0, 2], L: [0, 1] };

/* ── 기계 ── ga는 이름 뒤에 붙는 말까지 적은 것, why는 이 일을 먼저 해야 하는 까닭 */
const OP = {
  cut: { n: $t('자르기'), ga: $t('자르기가'), c: '#ff8f6b', why: $t('크기에 맞게 잘라야 다음 기계가 일할 수 있어요.'), icon: () => { const g = group(rot(cyl(.17, .17, .04, '#dfe6f0', 0, 0, 0, 16), HALF), rot(cyl(.06, .06, .07, '#ff6f52', 0, 0, 0, 10), HALF)); for (let i = 0; i < 10; i++) { const a = i * .628; g.add(rot(box(.07, .07, .04, '#c3ccda', Math.cos(a) * .175, Math.sin(a) * .175, 0, .01), 0, 0, a + .5)); } return g; } },
  sand: { n: $t('다듬기'), ga: $t('다듬기가'), c: '#ffc94f', why: $t('거친 나무를 먼저 다듬어야 칠이 매끈하게 붙어요.'), icon: () => group(rot(cyl(.13, .13, .34, '#d9905a', 0, 0, 0, 14), 0, 0, HALF), ...[-.1, 0, .1].map(x => rot(tor(.132, .014, '#fff0d0', x, 0, 0), 0, HALF)), ...[-1, 1].map(s => rot(cyl(.05, .05, .08, '#8f98aa', s * .2, 0, 0, 8), 0, 0, HALF))) },
  paint: { n: $t('칠하기'), ga: $t('칠하기가'), c: '#64b4ee', why: $t('포장하기 전에 칠하고 말려야 해요.'), icon: () => group(lathe([[0, -.15], [.15, -.15], [.17, .1], [.15, .1], [0, .08]], '#fffaf0', 0, 0, 0, 16), cyl(.145, .145, .03, '#ff7f92', 0, .09, 0, 16), sph(.05, '#ff7f92', .1, .02, .13, .8, 1.7, .6), rot(group(cyl(.025, .025, .3, '#c98d56', 0, .18, 0, 6), box(.1, .09, .05, '#8f98aa', 0, .03, 0, .01)), 0, 0, -.55)) },
  pack: { n: $t('포장'), ga: $t('포장이'), c: '#a48be8', why: $t('마지막에 포장해야 상처 없이 손님에게 가요.'), icon: () => group(box(.3, .24, .3, '#ffe3a8', 0, 0, 0, .03), box(.32, .06, .32, '#ffd27a', 0, .11, 0, .02), box(.07, .27, .33, '#ff7f92', 0, .01, 0, .01), box(.33, .27, .07, '#ff7f92', 0, .01, 0, .01), ...[-1, 1].map(s => rot(tor(.055, .022, '#ff7f92', s * .06, .19, 0), .4, 0, 0))) },
  dough: { n: $t('반죽'), ga: $t('반죽이'), c: '#f3c27a', why: $t('밀가루와 달걀을 섞은 반죽이 있어야 구울 수 있어요.'), icon: () => group(lathe([[0, -.13], [.1, -.13], [.19, .04], [.2, .09], [.17, .08], [0, .05]], '#8fd3ea', 0, 0, 0, 16), sph(.15, '#fff3d0', 0, .07, 0, 1, .5, 1), rot(group(cyl(.022, .022, .24, '#8f98aa', 0, .2, 0, 6), sph(.07, '#c3ccda', 0, .08, 0, .8, 1.3, .8)), 0, 0, -.45)) },
  bake: { n: $t('굽기'), ga: $t('굽기가'), c: '#e2694a', why: $t('굽기 전에 장식하면 크림이 오븐에서 녹아요.'), icon: () => group(lathe([[0, -.16], [.12, -.13], [.16, -.02], [.1, .1], [.03, .24], [0, .26]], G.mat('#ff9a3c', { emissive: '#ff6a1f', emissiveIntensity: .5 }), 0, 0, 0, 12), lathe([[0, -.1], [.07, -.08], [.085, 0], [.03, .1], [0, .12]], G.mat('#ffe27a', { emissive: '#ffcf45', emissiveIntensity: .6 }), 0, -.03, .09, 10)) },
  berry: { n: $t('딸기'), ga: $t('딸기 장식이'), c: '#ff8fb2', why: $t('케이크 이름에 맞는 장식을 올려야 손님이 알아봐요.'), icon: () => rot(group(lathe([[0, -.26], [.06, -.23], [.15, -.08], [.2, .06], [.17, .15], [0, .17]], '#ff4f66', 0, 0, 0, 14), ...[0, 1, 2, 3, 4, 5].map(i => rot(cone(.045, .16, '#6fbf5a', Math.cos(i * 1.047) * .08, .18, Math.sin(i * 1.047) * .08, 5), Math.sin(i * 1.047) * 1.2, 0, -Math.cos(i * 1.047) * 1.2)), ...[[-.09, .07, .16], [.09, .07, .16], [0, .08, .185], [-.05, -.04, .155], [.05, -.04, .155], [0, -.13, .115]].map(([x, y, z]) => sph(.018, '#ffe9a0', x, y, z, 1, 1.5, .6))), -.95) /* 눕혀서 뾰족한 끝과 씨가 위에서도 보이게 */ },
  choco: { n: $t('초코'), ga: $t('초코 장식이'), c: '#8f5f42', why: $t('케이크 이름에 맞는 장식을 올려야 손님이 알아봐요.'), icon: () => rot(group(box(.36, .28, .07, '#5f3826', 0, 0, 0, .02), ...[-1, 0, 1].flatMap(x => [-1, 1].map(y => box(.095, .11, .05, '#7d4d35', x * .113, y * .063, .035, .015)))), -.35, 0, .12) }
};
/* 마을별 물건: ops는 전체 순서, trap은 이 물건에 필요 없는 기계 */
const GOODS = { frame: { n: $t('조개 액자'), ops: ['cut', 'sand', 'paint', 'pack'], raw: $t('나무') }, chair: { n: $t('의자'), ops: ['cut', 'sand', 'paint', 'pack'], raw: $t('나무') }, berry: { n: $t('딸기 케이크'), e: '🍓', ops: ['dough', 'bake', 'berry'], raw: $t('밀가루'), c: '#ff8fb2' }, choco: { n: $t('초코 케이크'), e: '🍫', ops: ['dough', 'bake', 'choco'], raw: $t('밀가루'), c: '#a8714e' } };

/* 끝낸 일에 따라 재료 모양이 바뀐다 */
const log = () => group(rot(cyl(.17, .17, .72, '#a8693f', 0, .17, 0, 12), 0, 0, HALF), ...[-1, 1].flatMap(s => [rot(cyl(.145, .145, .02, '#f0cf9c', s * .36, .17, 0, 12), 0, 0, HALF), rot(tor(.075, .012, '#c98d56', s * .372, .17, 0), 0, HALF)]), sph(.05, '#8a5432', .1, .32, .06, 1.2, .5, 1));
const packed = m => { m.scale.multiplyScalar(.86); m.position.y += .1; return group(m, box(.78, .12, .7, '#ffe3a8', 0, .06, 0, .03), ...[-1, 1].flatMap(s => [box(.78, .2, .04, '#ffd27a', 0, .13, s * .34, .015), box(.04, .2, .7, '#ffd27a', s * .38, .13, 0, .015)]), rot(tor(.09, .034, '#ff7f92', -.09, .27, .37), 0, 0, .5), rot(tor(.09, .034, '#ff7f92', .09, .27, .37), 0, 0, -.5), sph(.05, '#ff7f92', 0, .25, .39)); };
const goods = (kind, done) => {
  const h = o => done.includes(o);
  if (kind === 'frame') {
    if (!h('cut')) return log(); const c = h('paint') ? '#5fb7e0' : h('sand') ? '#f3d3a0' : '#c99058', r = h('sand') || h('paint') ? .05 : .01, gap = h('sand') || h('paint') ? 0 : .035;
    const m = group(...[-1, 1].flatMap(s => [rot(box(.72, .09, .14, c, s * gap, .06, s * .25, r), 0, r < .02 ? s * .09 : 0), rot(box(.14, .09, .38, c, s * (.29 + gap), .062, 0, r), 0, r < .02 ? -s * .07 : 0)]));
    if (h('paint')) m.add(box(.48, .03, .36, '#fff6e2', 0, .04, 0, .01), ...[[-.29, -.24], [.3, .24], [.29, -.24], [-.28, .25]].map(([x, z], i) => at(rot(group(puffy([[-.03, -.07], [-.09, .01], [-.05, .07], [0, .085], [.05, .07], [.09, .01], [.03, -.07]].reverse(), .04, i % 2 ? '#fff6e2' : '#ffb3c2', 0, 0, 0, .03)), -HALF, 0, i), x, .13, z)), sph(.07, '#ffd75a', .08, .06, -.05, 1, .3, 1)); return h('pack') ? packed(m) : m;
  }
  if (kind === 'chair') {
    if (!h('cut')) return log(); const p = h('paint'), c = p ? '#5fb08f' : h('sand') ? '#f0cd98' : '#c08850', d = p ? '#4a9478' : h('sand') ? '#e2b880' : '#a87040', r = p || h('sand') ? .03 : .005;
    const m = group(box(.5, .07, .46, c, 0, .3, 0, r), ...[-1, 1].flatMap(s => [box(.075, .3, .075, d, s * .2, .14, .18, r), box(.075, .78, .075, d, s * .2, .38, -.19, r)]), box(.46, .12, .06, c, 0, .68, -.19, r), box(.36, .07, .05, c, 0, .5, -.19, r)); if (p) m.add(box(.4, .07, .36, '#ffd27a', 0, .36, .01, .03), heart(.1, '#ffd27a', 0, .68, -.15, .03)); return h('pack') ? packed(m) : m;
  }
  const ch = kind === 'choco'; if (!h('dough')) return group(box(.34, .38, .24, '#fff6e6', -.12, .19, 0, .06), box(.36, .07, .26, ch ? '#a8714e' : '#ff8fb2', -.12, .3, 0, .02), sph(.1, ch ? '#a8714e' : '#ffd9a0', .19, .11, .06, .85, 1.1, .85), sph(.1, '#fff0dc', .17, .1, -.13, .85, 1.1, .85));
  if (!h('bake')) return group(lathe([[0, 0], [.2, 0], [.33, .2], [.35, .26], [.3, .25], [0, .22]], ch ? '#c9e4ef' : '#ffd9e4', 0, 0, 0, 18), sph(.28, ch ? '#b98762' : '#ffeec2', 0, .22, 0, 1, .4, 1));
  const m = group(lathe([[0, 0], [.33, 0], [.35, .04], [.35, .25], [.31, .29], [0, .3]], ch ? '#7d4d35' : '#e8ae62', 0, 0, 0, 20)); if (h('berry') || h('choco')) { m.add(cyl(.4, .42, .035, '#fffaf0', 0, .01, 0, 20), lathe([[.35, .17], [.37, .2], [.37, .29], [.32, .335], [0, .35]], ch ? '#4f2f22' : '#fff3f6', 0, 0, 0, 20)); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.add(sph(.06, ch ? '#ffe3a8' : '#ff9fb8', Math.cos(a) * .26, .36, Math.sin(a) * .26), sph(.05, ch ? '#4f2f22' : '#fff3f6', Math.cos(a + .5) * .36, .16, Math.sin(a + .5) * .36, 1, 1.5, .7)); } m.add(ch ? at(starry(.13, '#ffcf45', 0, 0, 0, .06, .03), 0, .47, 0) : rot(lathe([[0, -.13], [.06, -.08], [.11, .03], [.07, .08], [0, .08]], '#ff4f5e', 0, .43, 0, 9), Math.PI)); } return m;
};

/* ── 조각 모양 ── 띠는 텍스처를 흘려 움직이는 것처럼 보이게 하려고 직접 만든다 */
const ribs = {}, ribbon = (t, flip) => ribs[t + flip] ??= (() => {
  const n = t === 'I' ? 1 : 12, pos = [], uv = [], idx = [], w = .24;
  for (let i = 0; i <= n; i++) { const f = i / n, a = f * HALF; for (const s of [-1, 1]) {
    if (t === 'L') { const r = .5 + s * w; pos.push(.5 - Math.sin(a) * r, 0, .5 - Math.cos(a) * r); } else if (t === 'V') pos.push(-s * w, hump(f), .5 - f); else pos.push(.5 - f, 0, s * w);
    uv.push(s > 0 ? 1 : 0, flip ? 2 - f * 2 : f * 2); } }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(...(t === 'L' ? [a, a + 1, a + 2, a + 1, a + 3, a + 2] : [a, a + 2, a + 1, a + 1, a + 2, a + 3])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.shared = true; return g;
})();
/* 다리의 높이 */
const hump = f => .46 * Math.sin(Math.PI * clamp(f, 0, 1)) ** 1.4;
const beltTex = (bg, fg, arrow) => { const t = G.canvas(64, 64, x => { x.fillStyle = bg; x.fillRect(0, 0, 64, 64); if (arrow) { x.strokeStyle = fg; x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(14, 42); x.lineTo(32, 22); x.lineTo(50, 42); x.stroke(); } else { x.fillStyle = fg; for (const y of [8, 40]) x.fillRect(0, y, 64, 7); } }); t.wrapT = THREE.RepeatWrapping; return t; };
const RAIL = '#e9f0f6', FOOT = '#8c9bb5';
const rail = (t) => t === 'I' ? [-1, 1].map(s => box(1, .1, .07, RAIL, 0, .16, s * .28, .03)) : [.22, .78].map(r => rot(tor(r, .042, RAIL, .5, .16, .5, HALF), HALF, 0, Math.PI));
/* 기계 이름판: 언제나 화면을 본다 */
const plate = (no, name, c) => { const tex = G.canvas(256, 104, (x, W, H) => { x.fillStyle = '#fffdf4'; G.rr(x, 3, 3, W - 6, H - 6, 30); x.fill(); x.lineWidth = 9; x.strokeStyle = c; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; let l = 0; if (no) { x.fillStyle = c; x.beginPath(); x.arc(47, H / 2, 33, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `54px ${G.FONT}`; x.fillText(no, 47, H / 2 + 4); l = 72; } x.fillStyle = '#5b4030'; x.font = `${name.length > 2 ? 56 : 62}px ${G.FONT}`; x.fillText(name, (l + W) / 2 + 2, H / 2 + 4, W - l - 16); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .366), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); m.renderOrder = 2; return m; };

/* ── 퍼즐 만들기 ── */
const outOf = (t, side) => { if (t.t === 'X') return (side + 2) % 4; const p = PORT[t.t].map(q => (q + t.r) % 4), i = p.indexOf(side); return i < 0 ? -1 : p[1 - i]; };
/* 들어가는 곳에서 나가는 곳까지 되짚어 가며 길 하나를 놓는다. cross면 곧은 길을 가로질러 다리를 놓을 수 있다. */
const walk = (map, C, R, L, min, max, cross) => {
  let budget = 900; const path = [];
  const step = (x, z, side) => {
    if (--budget < 0) return false; const k = x + ',' + z, old = map.get(k), last = x === L.out[0] && z === L.out[1], fwd = (side + 2) % 4;
    const ways = old ? cross && old.t === 'I' && !old.x2 && old.side % 2 !== side % 2 ? [fwd] : [] : (Math.random() < .55 ? [fwd, ...G.shuffle([(side + 1) % 4, (side + 3) % 4])] : [...G.shuffle([(side + 1) % 4, (side + 3) % 4]), fwd]);
    for (const o of ways) { const c = old ? Object.assign(old, { x2: true }) : { t: o === fwd ? 'I' : 'L', side, o, L }; map.set(k, c); path.push({ x, z, side, o, c });
      if (last && o === L.dir && path.length >= min) return true; const nx = x + DX[o], nz = z + DZ[o]; if (path.length < max && nx >= 0 && nz >= 0 && nx < C && nz < R && step(nx, nz, (o + 2) % 4)) return true;
      path.pop(); if (old) old.x2 = false; else map.delete(k); } return false; };
  return step(...L.in, (L.dir + 2) % 4) ? path : null;
};
const make = (T, n, portrait) => {
  const U = [0, 4, 5, 6][T], V = [0, 3, 4, 4][T], C = portrait ? V : U, R = portrait ? U : V, dir = portrait ? 1 : 0, kinds = T === 1 ? ['frame'] : T === 2 ? ['chair'] : ['berry', 'choco'];
  /* 첫 판은 짧게 시작해 기계를 하나씩 늘린다. 앞 단계를 뺄 때는 그 일이 끝난 재료가 들어온다. */
  const opsOf = k => { const o = GOODS[k].ops; if (T === 3) return n ? o : o.slice(1); const c = T === 1 ? [2, 3, 3, 4][Math.min(n, 3)] : [3, 4][Math.min(n, 1)]; return T === 1 && c === 2 ? ['cut', 'paint'] : o.slice(0, c); };
  const len = T === 1 ? [5 + Math.min(n, 2), 9] : T === 2 ? [8, 14] : [6, 11]; let best = null;
  for (let tr = 0; tr < 400; tr++) {
    const map = new Map(), rows = G.shuffle([...Array(V).keys()]), outs = G.shuffle([...Array(V).keys()]), lines = kinds.map((kind, i) => { const a = rows[i], b = outs[i]; return { kind, i, ops: opsOf(kind), dir, in: portrait ? [a, 0] : [0, a], out: portrait ? [b, R - 1] : [C - 1, b] }; });
    if (!lines.every(L => L.path = walk(map, C, R, L, len[0], len[1], T > 1))) continue;
    /* 기계는 곧은 조각에만 놓는다 */
    if (!lines.every(L => { const s = L.path.map((p, i) => i).filter(i => L.path[i].c.t === 'I' && !L.path[i].c.x2); if (s.length < L.ops.length) return false; const on = G.shuffle(s).slice(0, L.ops.length).sort((a, b) => a - b); on.forEach((i, k) => L.path[i].c.m = L.ops[k]); return true; })) continue;
    const tiles = []; map.forEach((c, k) => { const [x, z] = k.split(',').map(Number); tiles.push({ x, z, t: c.x2 ? 'X' : c.t, m: c.m || null, r: 0, sol: c.x2 ? null : [c.side, c.o], L: c.L }); });
    if (T > 1 && n === 1 && T === 2 && !tiles.some(t => t.t === 'X') && tr < 200) continue; if (T === 3 && n && !tiles.some(t => t.t === 'X') && tr < 150) continue;
    const fill = [0, .45, .75, .8][T]; for (let x = 0; x < C; x++) for (let z = 0; z < R; z++) if (!map.has(x + ',' + z) && Math.random() < fill) tiles.push({ x, z, t: Math.random() < .5 ? 'I' : 'L', m: null, r: 0, sol: null });
    /* 헷갈리게 하는 기계: 단풍 마을부터, 이 물건에 필요 없는 것을 길 옆에 놓는다. */
    if (T > 1) { const free = G.shuffle(tiles.filter(t => !t.sol && t.t === 'I')); if (free[0]) free[0].m = T === 2 ? 'bake' : 'pack'; }
    const P = { C, R, tiles, lines, portrait }; mix(P); best = P; if (T === 1 || lines.some(L => traps(P, L))) return P;
  }
  return best;
};
const fits = (t, s = t.sol) => !s || outOf(t, s[0]) === s[1];
/* 조각을 돌려 섞는다. 정답 길의 조각은 대부분 틀어 놓아 처음부터 풀려 있지 않게 한다. */
const mix = P => { P.tiles.forEach(t => { if (t.t === 'X') return; t.r = Math.floor(Math.random() * 4); if (t.sol && Math.random() < .8) while (fits(t)) t.r = (t.r + 1) % 4; }); P.lines.forEach(L => { const f = P.tiles.find(t => t.sol && t.L === L && t.t !== 'X'); while (f && fits(f)) f.r = (f.r + 1) % 4; }); };
/* 잘못된 순서로 가는 길이 하나라도 있는지. 있어야 순서를 따져 보게 된다. */
const traps = (P, L) => { let n = 700; const map = new Map(P.tiles.map(t => [t.x + ',' + t.z, t])), seen = new Set(), go = (x, z, side, need) => { if (--n < 0) return false; const k = x + ',' + z, t = map.get(k); if (!t || seen.has(k)) return false; if (t.m) { if (t.m !== L.ops[need]) return true; need++; } if (t.t !== 'X') seen.add(k); const f = (side + 2) % 4; let hit = false; for (const o of t.t === 'L' ? [(side + 1) % 4, (side + 3) % 4] : [f]) { if (x === L.out[0] && z === L.out[1] && o === L.dir) { if (need < L.ops.length) hit = true; } else if (go(x + DX[o], z + DZ[o], (o + 2) % 4, need)) hit = true; if (hit) break; } seen.delete(k); return hit; }; return go(...L.in, (L.dir + 2) % 4, 0); };

/* 만질 것이 말풍선과 단추에 가리지 않도록, 점들이 [위, 아래] 픽셀 안에 꽉 차는 카메라 자리를 찾는다. */
const aim = (g, pts, tilt, top, bot, side = 12) => { const cam = g.cam, v = new THREE.Vector3(), l = [0, 0, 0]; let d = 24; for (let i = 0; i < 26; i++) { g.view(l[0], l[1] + d * Math.sin(tilt), l[2] + d * Math.cos(tilt), ...l, .01); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { v.set(...p).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    const hi = 1 - top / innerHeight * 2, lo = bot / innerHeight * 2 - 1, k = Math.max((x1 - x0) / (2 - side * 4 / innerWidth), (y1 - y0) / (hi - lo)), h = Math.tan(cam.fov * Math.PI / 360) * d; d *= lerp(1, k, .8); l[0] += (x0 + x1) / 2 * h * cam.aspect; l[2] -= ((y0 + y1) / 2 - (hi + lo) / 2) * h / Math.sin(tilt); } };

const css = () => { if (document.querySelector('#belt-css')) return; const s = document.createElement('style'); s.id = 'belt-css'; s.textContent = '.belt-ops{display:flex;gap:4px;align-items:center;justify-content:center;font-size:16px;white-space:nowrap}.belt-ops i{font-style:normal;background:#fff;border-radius:12px;padding:1px 9px;box-shadow:0 0 0 2px var(--line) inset}.belt-ops i.ok{background:#bfe8c8}.belt-ops i.now{background:var(--sun)}.belt-ops s{text-decoration:none;opacity:.5}@media(min-aspect-ratio:1/1){#game .gctl.belt-help{justify-content:flex-end;padding-right:12px}}@media(max-width:400px){.belt-ops{font-size:14.5px;gap:3px}.belt-ops i{padding:1px 7px}}@media(max-height:520px) and (min-aspect-ratio:1/1){#game .belt-ops{display:inline-flex;margin:0 7px}#game .gctl.belt-help{bottom:10px;padding-right:12px}.belt-help .btn{min-height:42px;padding:4px 12px;font-size:15px}}'; document.head.append(s); };

/* 일 목록 아이콘: 기계를 지나는 컨베이어와 그 가게의 물건 */
G.P.job_belt = (n = 'chair') => { const it = G.P[n](); it.scale.setScalar(.42); it.position.set(.3, .08, .12); const b = '#5b6f94', sweet = /cake|bread|pie/.test(n), c = sweet ? '#e2694a' : '#ff8f6b'; return rot(group(box(1.12, .14, .5, '#e9f0f6', 0, -.24, .08, .05), box(1.08, .04, .36, b, 0, -.16, .08, .01), ...[-.1, .2, .5].map(x => at(rot(group(rot(box(.14, .02, .045, '#ffe27a', 0, 0, .04, .005), 0, .7), rot(box(.14, .02, .045, '#ffe27a', 0, 0, -.04, .005), 0, -.7)), 0, Math.PI), x, -.135, .08)), ...[-.42, .42].map(x => box(.1, .22, .36, '#8c9bb5', x, -.4, .08, .03)), box(.4, .1, .62, c, -.28, .32, .06, .04), ...[-1, 1].map(s => box(.36, .48, .1, c, -.28, .07, .06 + s * .26, .03)), (() => { const w = OP[sweet ? 'bake' : 'cut'].icon(); w.scale.setScalar(1.05); w.position.set(-.28, .52, .1); return w; })(), it), .12, 0, 0); };

G.PLAY.belt = {
  how: [['🔄', $t('조각을 누르면 오른쪽으로 돌아가요. 끊긴 길을 이어요')], ['🔢', $t('재료가 1, 2, 3번 기계를 순서대로 지나야 해요')], ['📦', $t('나가는 곳까지 이으면 완성! 여러 개 만들수록 좋아요')]], keys: $t('조각 터치 · 방향키로 고르고 스페이스로 돌리기 · H 힌트'), tip: $t('나가는 곳에서 거꾸로 따라가 보면 길이 빨리 보여요.'),
  time: [0, 80, 95, 110],
  learn: [null, [$t('공정'), $t('재료가 물건이 될 때까지 거치는 일의 순서예요. 순서가 뒤바뀌면 다시 만들어야 해서 시간과 재료가 아까워요.')], [$t('재공품'), $t('아직 다 만들어지지 않은 물건이에요. 길 중간에 오래 쌓이면 재료를 산 돈이 묶여서, 끊긴 곳을 빨리 찾아 이어야 해요.')], [$t('자동화 투자'), $t('기계를 들여 일을 맡기는 거예요. 처음에 큰돈이 들지만, 많이 만들수록 하나를 만드는 돈이 줄어요. 그래서 얼마나 팔릴지 먼저 따져 봐요.')]],
  setup(g) {
    css(); g.cam.fov = 30; const T = clamp(g.meta.town || 1, 1, 3), S = 1.5, goal = [0, 5, 4.4, 3][T], por = g.portrait, low = G.lowWide(), LIT = T === 3 ? ['#ff7fa6', '#b57a4e'] : ['#43c07f'];
    g.scene.background = new THREE.Color(G.TOWN_SKY[T]);
    /* 바닥과 둘레 */
    const floor = G.canvas(256, 256, x => { x.fillStyle = ['', '#cfe6ea', '#e6cba6', '#cbc7e8'][T]; x.fillRect(0, 0, 256, 256); x.fillStyle = ['', '#c3dee4', '#dfc098', '#c1bce2'][T]; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); }); floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(14, 14); const fl = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), G.texMat(floor)); fl.rotation.x = -HALF; fl.position.y = -.32; fl.receiveShadow = true; g.scene.add(fl);
    const off = new THREE.MeshStandardMaterial({ map: beltTex('#7c8aa6', '#6c7a97', false), roughness: .8 }), lit = LIT.map(c => new THREE.MeshStandardMaterial({ map: beltTex(c, '#ffffff', true), roughness: .6, emissive: c, emissiveIntensity: .28 })); [off, ...lit].forEach(m => m.userData.shared = true);
    let P = null, B = null, no = 0, made = 0, quality = 0, lock = true, stuck = 0, hints = 0, used = 0, cool = 0, turns = 0, wrongs = {}, skip = {}, cur = null, curOn = false, size = '', t0 = 0, fast = 99;
    const world = (x, z, y = 0) => [(x - (P.C - 1) / 2) * S, y * S, (z - (P.R - 1) / 2) * S];
    const ring = group(rot(tor(.5, .045, G.mat('#ff6f52', { emissive: '#ff6f52', emissiveIntensity: .5 }), 0, 0, 0), HALF, 0, Math.PI / 4)); ring.visible = false;
    g.boss.root.scale.setScalar(.62); g.scene.add(g.boss.root);
    const frame = () => { const low = G.lowWide(); size = innerWidth + 'x' + innerHeight; const w = (P.C / 2 + (por ? .12 : .95)) * S, h = (P.R / 2 + (por ? .85 : .1)) * S, pts = []; for (const x of [-w, w]) for (const z of [-h, h]) pts.push([x, 0, z]); pts.push([-w * .8, .8 * S, -h * (por ? .8 : 1)], [w * .8, .8 * S, -h * (por ? .8 : 1)]); aim(g, pts, 1.1, low ? 120 : por ? 178 : 158, low ? 8 : por ? 84 : 26, low ? 60 : 8); };

    /* 조각 하나 */
    const tileOf = t => {
      const o = new THREE.Group(), spin = new THREE.Group(), base = group(box(.95, .14, .95, t.m ? '#fff3da' : '#fbfdff', 0, .02, 0, .05)); o.add(spin); spin.add(base); t.o = o; t.spin = spin; t.belts = [];
      const strip = (k, y) => { const m = new THREE.Mesh(ribbon(k, 0), off); m.position.y = y; m.receiveShadow = true; m.userData.live = true; m.userData.k = k; spin.add(m); t.belts.push(m); };
      if (t.t === 'X') { base.add(...rail('I')); strip('I', .125); strip('V', .13); for (let i = 0; i < 8; i++) { const f = (i + .5) / 8, y = hump(f), s = (hump(f + .06) - hump(f - .06)) / .12; [-1, 1].forEach(q => base.add(rot(box(.07, .1, .17, '#ffd98a', q * .28, y + .15, .5 - f, .02), Math.atan(s)))); } base.add(...[-1, 1].flatMap(q => [-1, 1].map(w => box(.08, .36, .08, '#e8b25f', q * .28, .22, w * .2, .02)))); }
      else { base.add(...rail(t.t)); strip(t.t, .125); if (t.t === 'L') base.add(cyl(.09, .11, .1, FOOT, .42, .13, .42, 10)); }
      if (t.m) { const q = OP[t.m], idx = P.lines[0].ops.indexOf(t.m) + 1 || P.lines[1]?.ops.indexOf(t.m) + 1 || 0; base.add(...[-1, 1].map(s => box(.46, .34, .15, q.c, 0, .22, s * .37, .04)), box(.5, .12, .9, q.c, 0, .42, 0, .05), ...[-1, 1].flatMap(s => [-1, 1].map(w => box(.12, .2, .15, q.c, s * .43, .18, w * .34, .04)))); const up = t.up = new THREE.Group(), ic = t.icon = q.icon(); ic.position.set(0, .62, -.16); ic.scale.setScalar(1.1); up.add(ic); const pl = plate(idx, q.n, q.c); pl.position.set(0, .56, .34); pl.rotation.x = -1.05; up.add(pl); o.add(up); }
      G.bake(base); const hit = G.hitBox(1, t.m ? .95 : .2, 1, 0, t.m ? .45 : .08, 0); o.add(hit); o.position.set(t.x, 0, t.z); spin.rotation.y = -t.r * HALF; t.turn = t.r; return o;
    };
    const pad = (L, out) => { const [x, z] = out ? L.out : L.in, s = out ? 1 : -1, o = new THREE.Group(), c = T === 3 ? LIT[L.i] : out ? '#ff8f6b' : '#5fb0e0'; o.position.set(x + DX[L.dir] * s * .98, 0, z + DZ[L.dir] * s * .98); const b = group(box(.98, .14, .8, c, 0, .02, 0, .05), ...rail('I')); b.rotation.y = -L.dir * HALF; o.add(b); const m = new THREE.Mesh(ribbon('I', 1), lit[L.i]); m.position.y = .125; b.add(m); m.userData.live = true;
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(.86, .34), new THREE.MeshBasicMaterial({ transparent: true, map: G.canvas(220, 88, (x, W, H) => { x.fillStyle = c; G.rr(x, 2, 2, W - 4, H - 4, 28); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `54px ${G.FONT}`; x.fillText((T === 3 ? L.i ? `${$t('초코')} ` : `${$t('딸기')} ` : '') + (out ? $t('도착') : $t('출발')), W / 2, H / 2 + 3, W - 20); }) })); /* 두 줄이 나란해도 이름표끼리 겹치지 않게 자기 받침 위에 둔다. */ tag.position.set(0, .34, por ? s * .24 : .3); tag.rotation.x = -1.1; o.add(tag); return o; };

    /* 길 따라가기 */
    const find = (x, z) => P.tiles.find(t => t.x === x && t.z === z);
    const trace = L => { let [x, z] = L.in, side = (L.dir + 2) % 4, need = 0; const way = []; let err = null, done = false, miss = null, else_ = false; for (let i = 0; i < 60; i++) { const t = find(x, z); if (!t) break; const o = outOf(t, side); if (o < 0) break; if (t.m) { if (t.m !== L.ops[need]) { err = t; break; } need++; } way.push({ t, side, o }); const nx = x + DX[o], nz = z + DZ[o]; if (nx < 0 || nz < 0 || nx >= P.C || nz >= P.R) { if (x === L.out[0] && z === L.out[1] && o === L.dir) { if (need < L.ops.length) miss = L.ops[need]; else done = true; } else if (P.lines.some(q => q !== L && x === q.out[0] && z === q.out[1] && o === q.dir)) else_ = true; break; } x = nx; z = nz; side = (o + 2) % 4; } return { way, err, done, miss, else_, need }; };
    const posAt = (L, s) => { const w = L.tr.way, n = w.length; if (s < 0 || !n) return [L.in[0] + DX[L.dir] * (Math.min(s, 0) - .5), .14, L.in[1] + DZ[L.dir] * (Math.min(s, 0) - .5)]; if (s >= n) { const q = w[n - 1], k = .5 + s - n; return [q.t.x + DX[q.o] * k, .14, q.t.z + DZ[q.o] * k]; }
      const i = Math.floor(s), f = s - i, { t, side, o } = w[i], a = [DX[side] * .5, DZ[side] * .5], b = [DX[o] * .5, DZ[o] * .5]; if ((side + 2) % 4 === o) return [t.x + lerp(a[0], b[0], f), .14 + (t.t === 'X' && side % 2 ? hump(f) : 0), t.z + lerp(a[1], b[1], f)]; const c = [a[0] + b[0], a[1] + b[1]], q = f * HALF; return [t.x + c[0] + (a[0] - c[0]) * Math.cos(q) + (b[0] - c[0]) * Math.sin(q), .14, t.z + c[1] + (a[1] - c[1]) * Math.cos(q) + (b[1] - c[1]) * Math.sin(q)]; };
    /* 재료의 지금 모양 */
    const dress = (L, fx) => { const before = GOODS[L.kind].ops.slice(0, GOODS[L.kind].ops.indexOf(L.ops[0])), done = [...before, ...L.ops.slice(0, L.stage)]; if (L.tok) { L.hold.remove(L.tok); G.dispose(L.tok); } L.tok = group(G.bake(goods(L.kind, done))); L.hold.add(L.tok); if (fx) G.pop(L.tok, 1); };
    const chipsNow = () => P.lines.map(L => `<span class="belt-ops">${GOODS[L.kind].e || ''}${L.ops.map((o, i) => `<i class="${i < L.stage ? 'ok' : i === L.stage ? 'now' : ''}">${i + 1} ${OP[o].n}</i>`).join('<s>→</s>')}</span>`).join('');
    const tell = () => g.say(chipsNow());
    const shine = () => { P.tiles.forEach(t => t.belts.forEach(m => { m.material = off; })); P.lines.forEach(L => L.tr.way.forEach(({ t, side }) => { const m = t.belts[t.t === 'X' ? side % 2 : 0], a = t.t === 'X' ? side % 2 : (PORT[t.t][0] + t.r) % 4; m.material = lit[L.i]; m.geometry = ribbon(m.userData.k, a === side ? 0 : 1); })); };
    const retrace = first => { P.lines.forEach(L => { const old = L.tr, tr = L.tr = trace(L); if (old) { let k = 0; while (k < old.way.length && k < tr.way.length && old.way[k].t === tr.way[k].t && old.way[k].side === tr.way[k].side && old.way[k].o === tr.way[k].o) k++; if (L.s > k) L.s = k ? k - .12 : -.4; }
        const st = tr.way.slice(0, Math.floor(L.s + .5)).filter(w => w.t.m).length; if (st < L.stage) { L.stage = st; dress(L); tell(); }
        if (first) return; const p = tr.way.length ? tr.way[tr.way.length - 1].t : null;
        if (tr.err && (!old || old.err !== tr.err)) { const t = tr.err, want = L.ops[tr.need], use = L.ops.includes(t.m); if (!L.bad.has(t)) { L.bad.add(t); stuck++; const key = use && want ? want : 'x'; wrongs[key] = (wrongs[key] || 0) + 1; } g.miss(use && want && tr.need <= L.ops.indexOf(t.m) ? $t`${OP[want].ga} 먼저예요` : use ? $t`${OP[t.m].n}, 이미 했어요` : $t`${OP[t.m].n}, 필요 없어요`, ...world(t.x, t.z, .9)); G.tween(.4, k => t.up.rotation.z = Math.sin(k * 18) * .16 * (1 - k)); }
        else if (tr.miss && (!old || old.miss !== tr.miss)) { if (!L.bad.has(tr.miss)) { L.bad.add(tr.miss); stuck++; skip[tr.miss] = (skip[tr.miss] || 0) + 1; } g.miss($t`${OP[tr.miss].n}, 빼먹었어요`, ...world(p.x, p.z, .9)); }
        else if (tr.else_ && !old?.else_) g.miss($t('다른 케이크가 나가는 곳이에요'), ...world(p.x, p.z, .9)); else if (tr.done && !old?.done && P.lines.length > 1 && !P.lines.every(q => q.tr?.done)) { g.float($t('한 줄 이었어요!'), ...world(p.x, p.z, .9), 'good'); G.sfx('good'); } });
      shine(); if (!first && P.lines.every(L => L.tr.done)) { lock = true; g.paused2 = true; G.sfx('good'); } };
    const turn = t => { if (lock || !t) return; if (t.t === 'X') { g.float($t('다리는 두 길이 다 지나가요'), ...world(t.x, t.z, .6)); G.sfx('tap'); G.tween(.25, k => t.spin.scale.y = 1 + Math.sin(k * Math.PI) * .15); return; } t.r = (t.r + 1) % 4; const a = t.spin.rotation.y; t.turn++; const b = -t.turn * HALF; turns++; G.sfx('tap'); G.tween(.22, k => { t.spin.rotation.y = lerp(a, b, k); t.spin.position.y = Math.sin(clamp(k, 0, 1) * Math.PI) * .1; }, 'back', () => { t.spin.rotation.y = -t.turn * HALF; t.spin.position.y = 0; }); retrace(); };
    /* 정답 길에서 아직 틀어진 첫 조각 */
    const wrongTile = () => { for (const L of P.lines) if (!L.tr.done) for (const p of L.path) { const t = find(p.x, p.z); if (!fits(t)) return t; } for (const t of P.tiles) if (!fits(t)) return t; return null; };
    const hint = () => { if (lock || g.t < cool) return; const t = wrongTile(); if (!t) return; cool = g.t + 4; hints++; used++; btn.disabled = true; let n = 0; while (!fits(t) && n++ < 4 && !lock) { t.r = (t.r + 1) % 4; t.turn++; } const a = t.spin.rotation.y; G.tween(.35, k => { t.spin.rotation.y = lerp(a, -t.turn * HALF, k); }, 'back', () => t.spin.rotation.y = -t.turn * HALF); g.fx.burst(...world(t.x, t.z, .3), ['#ffe27a', '#fff'], 14, 2.4); G.sfx('pop'); g.float($t('여기를 이렇게!'), ...world(t.x, t.z, .6), 'good'); retrace(); };

    const open = () => {
      P = make(T, no, por); B = new THREE.Group(); B.scale.setScalar(S); B.position.set(-(P.C - 1) / 2 * S, 0, -(P.R - 1) / 2 * S); g.scene.add(B); const trim = G.TOWN_TRIM[T], pw = P.C + .3, ph = P.R + .3; B.add(at(group(box(pw, .2, ph, trim, 0, -.16, 0, .1), box(P.C + .1, .06, P.R + .1, ['', '#a5d3e0', '#e0ab78', '#a9a0da'][T], 0, -.06, 0, .02)), (P.C - 1) / 2, 0, (P.R - 1) / 2));
      P.lines.forEach(L => B.add(pad(L, false), pad(L, true))); P.tiles.forEach((t, i) => { B.add(tileOf(t)); t.o.scale.setScalar(.001); G.tween(.22 + (t.x + t.z) * .035, k => t.o.scale.setScalar(Math.max(.001, k)), 'back'); });
      /* 빈 칸은 가끔 소품으로 채운다 */
      const D = ['crate', 'gear', 'tree', 'crate']; for (let x = 0; x < P.C; x++) for (let z = 0; z < P.R; z++) if (!find(x, z) && Math.random() < .6) { const p = prop(pick(D)); p.scale.setScalar(.5); p.position.set(x, .2, z); p.rotation.y = rand(-.5, .5); B.add(p); }
      P.lines.forEach(L => { L.s = -1.2; L.stage = 0; L.bad = new Set(); L.tr = null; L.hold = new THREE.Group(); L.hold.scale.setScalar(.66); B.add(L.hold); dress(L); }); B.add(ring); cur = [0, 0]; hints = 0; stuck = 0; t0 = g.t; lock = false; g.paused2 = false; retrace(true); tell();
      const L = P.lines[0], far = por ? (L.out[0] < P.C / 2 ? P.C - .75 : -.25) : (Math.max(...P.lines.map(q => q.out[1])) < P.R / 2 ? P.R - .7 : -.1), b = por ? world(far, P.R - .02) : world(P.C + (P.lines.length > 1 ? 1.05 : .05), far); g.boss.root.visible = T < 3 || !por; g.boss.root.position.set(b[0], -.3, b[2]); g.boss.root.rotation.set(-.5, por ? 0 : -.3, 0); if (size !== innerWidth + 'x' + innerHeight) frame();
    };
    const btn = g.controls(`<button class="btn" data-hint>${$t('💡 힌트')}</button>`, 'belt-help').querySelector('button'); btn.onclick = hint;
    open(); frame();
    /* 다 이어지면 완성품이 커졌다가 다음 판으로 바뀐다 */
    const finishBoard = () => { made += P.lines.length; const q = Math.max(.3, 1 - hints * .2 - stuck * .07); quality += q; fast = Math.min(fast, g.t - t0); no++; const old = B; P.lines.forEach(L => { const p = [...L.hold.position.toArray()], c = [(P.C - 1) / 2, 1.1, (P.R - 1) / 2 + (P.lines.length > 1 ? (L.i - .5) * (por ? 2.1 : 0) : 0)]; if (P.lines.length > 1 && !por) c[0] += (L.i - .5) * 1.8; G.tween(.42, k => { L.hold.position.set(...p.map((v, i) => lerp(v, c[i], k))); L.hold.scale.setScalar(lerp(.66, 2, k)); L.hold.rotation.y = k * 1.2 - .6; }, 'back'); }); g.hit(P.lines.length > 1 ? $t('케이크 두 개 완성!') : $t`${GOODS[P.lines[0].kind].n} 완성!`, 0, 2.4, 0); g.fx.burst(0, 1.8, 0, ['#ffcf45', '#ff8f7a', '#7bcdae', '#fff'], 34, 5); g.boss.act('cheer', 1.4); g.boss.mood('happy', 2); G.sfx('register');
      G.tween(.85, () => {}, 'lin', () => { G.tween(.18, k => old.scale.setScalar(S * Math.max(.001, 1 - k)), 'lin', () => { old.remove(ring); g.scene.remove(old); G.dispose(old); open(); }); }); };
        return {
      update(dt) {
        g.boss.update(dt, 0); lit.forEach(m => m.map.offset.y -= dt * 1.8); if (size !== innerWidth + 'x' + innerHeight) frame(); if (btn.disabled && g.t >= cool) btn.disabled = false;
        P.tiles.forEach(t => { if (t.icon) { const want = P.lines.some(L => L.ops[L.stage] === t.m); t.icon.position.y = .62 + (want ? Math.abs(Math.sin(g.t * 3.2)) * .09 : 0); if (t.m === 'cut') t.icon.rotation.z -= dt * (want ? 5 : 1); else t.icon.rotation.y = Math.sin(g.t * 1.6 + t.x) * .35; } });
        let all = true;
        P.lines.forEach(L => { const n = L.tr.way.length, end = L.tr.done ? n + .5 : n ? n - (L.tr.err ? .04 : .2) : -.4; if (L.s < end) L.s = Math.min(end, L.s + dt * (lock ? 9 : 6)); else if (L.s > end) L.s = end; if (!(L.tr.done && L.s >= end)) all = false; const p = posAt(L, L.s), h = L.hold.position; h.set(G.damp(h.x, p[0], 26, dt), G.damp(h.y, p[1] + (L.s < end ? 0 : Math.abs(Math.sin(g.t * 4)) * .03), 26, dt), G.damp(h.z, p[2], 26, dt));
          const st = L.tr.way.slice(0, Math.floor(L.s + .5)).filter(w => w.t.m).length; if (st > L.stage) { const t = L.tr.way.filter(w => w.t.m)[st - 1].t; L.stage = st; dress(L, true); tell(); g.fx.burst(...world(t.x, t.z, .5), [OP[t.m].c, '#fff', '#ffe27a'], 10, 2.2); G.sfx('beep', { rate: 2 ** (st * 3 / 12) }); G.tween(.3, k => t.o.scale.set(1 + Math.sin(k * Math.PI) * .12, 1 - Math.sin(k * Math.PI) * .14, 1 + Math.sin(k * Math.PI) * .12)); } });
        if (lock && all && B.scale.x === S && !P.fin) { P.fin = true; finishBoard(); }
        ring.visible = curOn && !lock; if (curOn) ring.position.set(cur[0], .3 + Math.sin(g.t * 5) * .03, cur[1]);
      },
      down(p) { curOn = false; const o = g.ray(p, P.tiles.map(t => t.o)); if (o) turn(P.tiles.find(t => t.o === o)); },
      key(k) { const d = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 }[k]; if (d !== undefined) { if (curOn) cur = [clamp(cur[0] + DX[d], 0, P.C - 1), clamp(cur[1] + DZ[d], 0, P.R - 1)]; curOn = true; G.sfx('tick'); } if (k === ' ' || k === 'Enter') { curOn = true; turn(find(...cur)); } if (k === 'h' || k === 'H' || k === 'ㅗ') hint(); },
      perf: () => { const now = P.fin ? 0 : P.lines.reduce((a, L) => a + L.stage / L.ops.length, 0) / P.lines.length * .3; return .25 + .75 * (quality + now) / goal; },
      status: () => $t`📦 ${made}개`, detail: () => $t`완성 ${made}개 · 힌트 ${used}번`,
      notes() {
        const name = T === 3 ? $t('케이크') : GOODS[P.lines[0].kind].n, a = [{ ok: no >= goal * .6, t: $t`${name} <b>${made}개</b> 완성${no ? $t`, 가장 빠른 판 ${Math.round(fast)}초` : ''}`, y: no >= goal * .6 ? $t('길이 끊기지 않아서 기계가 쉬지 않고 일했어요.') : $t('나가는 곳에서 거꾸로 따라가면 끊긴 곳을 더 빨리 찾아요.') }], w = Object.entries(wrongs).sort((x, y) => y[1] - x[1]);
        if (w[0]) a.push(w[0][0] === 'x' ? { ok: false, t: $t`필요 없는 기계로 간 길 <b>${w[0][1]}번</b>`, y: $t('필요 없는 일을 더하면 시간과 전기만 쓰여요.') } : { ok: false, t: $t`<b>${OP[w[0][0]].n}</b> 차례를 건너뛴 길 ${w[0][1]}번`, y: OP[w[0][0]].why }); const s = Object.keys(skip)[0]; if (s) a.push({ ok: false, t: $t`<b>${OP[s].n}</b> 없이 나갈 뻔했어요`, y: OP[s].why }); if (!w[0] && !s && no) a.push({ ok: true, t: $t('기계 순서를 <b>한 번도 틀리지 않았어요</b>'), y: $t('순서를 먼저 읽고 길을 정하면 다시 만들 일이 없어요.') });
        if (P.lines.some(L => L.stage) && !P.fin) a.push({ ok: false, t: $t('길 위에 <b>만들다 만 물건</b>이 남았어요'), y: $t('다 만들어 팔아야 재료를 산 돈이 돌아와요.') }); if (used) a.push({ ok: used < 3, t: $t`힌트 <b>${used}번</b>`, y: $t('모를 때 묻는 건 좋아요. 다음에는 먼저 길을 눈으로 그려 봐요.') }); return a.slice(0, 5);
      },
      bot() { if (!lock) turn(wrongTile()); }
    };
  }
};
})();
