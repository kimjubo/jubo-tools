/* 간판 꾸미기: 내 가게 하나를 골라 그림·글자·색을 직접 놓고, 지나가는 손님의 솔직한 반응을 듣는다.
   마지막에 정한 간판은 result()로 나가서 마을의 가게 간판이 된다. 그리는 일은 js/kit.js의 G.signBoard가 한다. */
'use strict';
(() => {
const { box, sph, cyl, cone, tor } = G.lp, { rot, group, at, clamp, lerp } = G;
const COL = G.SIGN_COLORS, SIZES = [$t('작게'), $t('보통'), $t('크게')], RATIO = .245, KIND = [$t('빵집'), $t('카페'), $t('마켓'), $t('공방'), $t('전자 가게')];

/* ── 간판 재기 ── 너비 1, 높이 .245인 판에서 글자와 그림이 차지하는 네모. G.signBoard의 셈과 같아야 한다. */
let pen; /* 처음 잴 때 만든다. test.cjs는 화면 없이 이 파일을 읽는다. */
const wide = (t, px) => { pen ??= document.createElement('canvas').getContext('2d'); pen.font = `${px}px ${G.FONT}`; return pen.measureText(t).width; };
const extents = {};
const picSize = (kind, pic) => extents[kind + ',' + pic] ??= (() => { const p = G.prop(G.SIGN_PICS[kind][pic]), b = new THREE.Box3().setFromObject(p); G.dispose(p); return [b.min.x, b.max.x, b.min.y, b.max.y]; })();
G.signLayout = (name, kind, d) => {
  const W = 768, H = Math.round(W * RATIO), sub = G.SIGN_SUBS[kind][d.sub]; let size = H * [.36, .48, .62][d.ts - 1]; const tw = wide(name, size); if (tw > W * .94) size *= W * .94 / tw;
  const half = Math.min(wide(name, size) / 2 + W * .02, W * .49), cx = clamp(d.tx * W, half, W - half), cy = clamp(d.ty * H, size * .5 + H * .04, H - (sub ? size * .82 : size * .5) - H * .05), text = [[(cx - half + W * .02) / W, (cx + half - W * .02) / W, (cy - size * .46) / H, (cy + size * .46) / H]];
  if (sub) { const w2 = wide(sub, H * .2), s2 = H * .2 * Math.min(1, W * .9 / w2), h2 = wide(sub, s2) / 2 + W * .02, x2 = clamp(cx, h2, W - h2), y2 = cy + size * .5 + s2 * .55; text.push([(x2 - h2 + W * .02) / W, (x2 + h2 - W * .02) / W, (y2 - s2 / 2) / H, (y2 + s2 / 2) / H]); }
  let pic = null; if (d.pic >= 0) { const e = picSize(kind, d.pic), s = [.62, .85, 1.12][d.ps - 1]; pic = [d.px + e[0] * s * RATIO, d.px + e[1] * s * RATIO, d.py - e[3] * s, d.py - e[2] * s]; }
  return { text, pic, letter: size / H, x: cx / W, y: cy / H };
};

/* ── 심사 ── 마을마다 손님의 부탁이 다르다. 항목 점수는 모두 0~1 */
/* 단풍 숲의 초록·밤색 속에서 얼마나 튀는가(색 번호 순서) */
const FOREST = [.95, 1, 1, .6, .9, 1, 1, .85, 0, .15, .9, .1], WEIGHT = { bright: .22, size: .17, pic: .15, lay: .16, bal: .1, ask: .2 };
const cut = (a, b) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[2], b[2])), area = a => (a[1] - a[0]) * (a[3] - a[2]);
const far = (a, b) => { const p = new THREE.Color(COL[a][1]), q = new THREE.Color(COL[b][1]); p.convertLinearToSRGB(); q.convertLinearToSRGB(); return Math.hypot(p.r - q.r, p.g - q.g, p.b - q.b); };
G.signJudge = (name, kind, d, town, near = []) => {
  const L = G.signLayout(name, kind, d), c = G.signContrast(d), r = {}, big = L.letter;
  r.bright = clamp((c - 1.3) / 3.2, 0, 1); r.size = town === 1 ? clamp((big - .3) / .28, 0, 1) : clamp((big - .28) / .18, 0, 1); if (c < 2) r.size *= .4;
  r.pic = d.pic < 0 ? 0 : G.SIGN_PICS[kind][d.pic] === 'star' ? .4 : 1;
  const over = L.pic ? Math.max(...L.text.map(t => cut(L.pic, t) / Math.min(area(L.pic), area(t)))) : 0, out = L.pic ? 1 - cut(L.pic, [-.005, 1.005, -.12, 1.12]) / area(L.pic) : 0; r.over = over; r.out = out;
  r.lay = L.pic ? clamp(1 - Math.max(0, over - .03) * 3 - out * 2, 0, 1) : .45;
  /* 그림과 글자를 묶어 보았을 때 한가운데에 있고, 너무 다닥다닥하지 않으면 균형이 좋다. */
  const all = [...L.text, ...(L.pic ? [L.pic] : [])], x0 = Math.min(...all.map(a => a[0])), x1 = Math.max(...all.map(a => a[1])), y0 = Math.min(...all.map(a => a[2])), y1 = Math.max(...all.map(a => a[3])), mid = Math.abs((x0 + x1) / 2 - .5), high = Math.abs((y0 + y1) / 2 - .5);
  r.mid = mid; r.full = all.reduce((v, a) => v + area(a), 0); r.bal = clamp(1.15 - Math.max(0, mid - .06) * 5 - Math.max(0, high - .1) * 2 - Math.max(0, r.full - .78) * 3, 0, 1);
  if (town === 1) r.ask = Math.min(clamp((big - .4) / .19, 0, 1), clamp((c - 2) / 3, 0, 1)) * .7 + (d.pic >= 0 && d.ps > 1 ? .3 : 0);
  else if (town === 2) r.ask = FOREST[d.bg] * .8 + (FOREST[d.frame] > .5 ? .2 : 0);
  else { r.same = near.some(n => far(n, d.bg) < .3); r.few = d.sub === 0 ? 1 : d.sub === 1 ? .6 : .2; r.ask = (r.same ? 0 : .6) + r.few * .4; }
  /* 읽을 수 없는 간판은 다른 것이 좋아도 제 몫을 못 한다. */
  r.total = Object.entries(WEIGHT).reduce((v, [k, w]) => v + w * r[k], 0) * (r.bright < .4 || r.lay < .2 ? .82 : 1); r.c = c; return r;
};
/* 항목마다: 이름, 잘했을 때 손님 말, 아쉬울 때 손님 말, 고치는 법, 왜 그런지 */
const ASK = [null,
  [$t('멀리 배에서 보기'), $t('바다 위 배에서도 한눈에 찾았어요!'), $t('배에서 보니 간판이 콩알만 해요'), $t('글자는 ‘크게’, 그림은 ‘보통’ 이상으로!'), $t('멀리서 볼 간판일수록 글자와 그림이 커야 해요.')],
  [$t('숲에서 눈에 띄기'), $t('숲 사이에서도 금방 보여요!'), $t('나무 색과 비슷해서 지나칠 뻔했어요'), $t('바탕을 초록·연두·밤색이 아닌 밝은 색으로 바꿔 봐요'), $t('둘레와 다른 색을 쓰면 눈이 먼저 그쪽으로 가요.')],
  [$t('불빛 거리에서 돋보이기'), $t('번쩍이는 거리에서도 여기만 딱 보여요!'), $t('옆 간판이랑 비슷해서 헷갈려요'), '', $t('간판이 많은 곳에서는 남과 다른 색과 짧은 말이 더 잘 기억돼요.')]];
const says = (k, r, d, kind, town, near) => {
  if (k === 'bright') return [$t('글자 색'), $t('글자가 또렷해서 바로 읽었어요!'), $t('글자랑 바탕이 비슷해서 눈이 아파요'), G.signLum(d.bg) > .35 ? $t('바탕이 밝으니 글자는 남색·밤색처럼 어두운 색이 좋아요') : $t('바탕이 어두우니 글자는 흰색·크림처럼 밝은 색이 좋아요'), $t('바탕과 글자의 밝기가 많이 다를수록 멀리서도 읽혀요.')];
  if (k === 'size') return [$t('글자 크기'), $t('멀리서도 이름이 보여요!'), $t('저기 뭐라고 쓰여 있는 거예요?'), d.ts < 3 ? $t`글자를 ‘${SIZES[d.ts]}’로 키워 봐요` : $t('글자 색을 바꾸면 더 커 보여요'), $t('손님은 걸으면서 보니까 이름이 가장 커야 해요.')];
  if (k === 'pic') return [$t('가게 그림'), $t`그림만 봐도 ${KIND[kind]}인 걸 알겠어요!`, d.pic < 0 ? $t('무엇을 파는 곳인지 모르겠어요') : $t('별 가게인가요? 별을 파나요?'), $t('가게에서 파는 물건 그림을 골라 봐요'), $t('글을 못 읽는 아이나 외국인도 그림은 바로 알아봐요.')];
  if (k === 'lay') return [$t('그림과 글자 자리'), $t('그림과 글자가 깔끔하게 놓였네요!'), d.pic < 0 ? $t('글자만 있으니 조금 심심해요') : r.out > .08 ? $t('그림이 간판 밖으로 나갔어요') : $t('그림이 글자를 가렸어요'), d.pic < 0 ? $t('그림을 하나 골라 글자 옆에 놓아 봐요') : r.out > .08 ? $t('그림을 판 안쪽으로 끌어 오거나 줄여 봐요') : $t('그림을 옆으로 끌어 글자와 떼어 봐요'), $t('겹치지 않아야 그림도 이름도 다 보여요.')];
  if (k === 'bal') return [$t('균형'), $t('보기에 참 편안한 간판이에요!'), r.full > .9 ? $t('너무 꽉 차서 답답해요') : $t('한쪽으로 쏠린 것 같아요'), r.full > .9 ? $t('한마디를 빼거나 크기를 조금 줄여 봐요') : $t('그림과 글자를 합친 모습이 가운데 오게 옮겨 봐요'), $t('둘레에 빈 자리가 조금 있어야 이름이 돋보여요.')];
  const a = [...ASK[town]]; if (town === 3) { a[3] = r.same ? $t('옆 가게들과 다른 바탕색으로 바꿔 봐요') : $t('한마디를 짧게 하거나 빼 봐요'); if (!r.same) a[2] = $t('글이 많아서 다 읽기 전에 지나쳤어요'); } return a;
};

/* ── 거리 풍경 ── 가게는 가운데에 하나. 앞(+z)이 길이고, 손님은 옆에서 걸어온다. */
const treeAt = (x, z, k, c) => { const t = group(cyl(.16, .24, 1.3, '#8a5f3c', 0, .65, 0), sph(1, c, 0, 2, 0, 1, 1.05, 1), sph(.7, c, .6, 1.7, .3), sph(.62, c, -.6, 1.6, .2)); t.scale.setScalar(k); return at(t, x, 0, z); };
const pine = (x, z, k, c) => { const t = group(cyl(.16, .22, .9, '#7a5238', 0, .45, 0), cone(1.05, 1.5, c, 0, 1.45, 0, 10), cone(.85, 1.3, c, 0, 2.2, 0, 10), cone(.58, 1.1, c, 0, 2.95, 0, 10)); t.scale.setScalar(k); return at(t, x, 0, z); };
const boat = () => group(G.extrude([[-1.7, .5], [-1.25, -.35], [1.25, -.35], [1.8, .55]], 1.2, '#ff8f7a', 0, .3, 0, .08), box(3.1, .16, 1.3, '#fffdf4', 0, .74, 0, .05), box(1, .8, .9, '#fffdf4', -.6, 1.15, 0, .1), box(1.15, .16, 1.05, '#4fa9c9', -.6, 1.6, 0, .05), rot(cyl(.17, .17, .06, '#8fd3f0', -.6, 1.2, .47), 1.57), cyl(.04, .04, 1.7, '#a8693f', .5, 1.6, 0), box(.7, .4, .04, '#ffcf45', .87, 2.2, 0, .02));
const TOWNS = {
  1(g) {
    g.scene.background = new THREE.Color('#aee6f7'); const s = group(at(box(90, .3, 24, '#f8e2b0'), 0, -.16, -1), at(box(90, .1, 3, '#eccb92'), 0, .02, 5.4), at(box(90, .1, 1.2, '#fff8e6'), 0, -.1, 11.2)); [[-7.5, -1, 1.2], [8, -1.8, 1.4], [-13, 1, 1], [13.5, .5, 1.1], [-19, -2, 1.3], [20, -2, 1.2]].forEach(([x, z, k]) => { const p = group(...[0, 1, 2, 3].map(i => rot(cyl(.17, .21, 1.05, i % 2 ? '#b98556' : '#c99566', Math.sin(i * .3) * .4, .5 + i * .95, 0), 0, 0, -.1))); for (let i = 0; i < 7; i++) p.add(at(rot(sph(.5, i % 2 ? '#62b566' : '#7ac777', 0, 0, 0, 2.6, .16, .7), 0, i * .9, -.35), .35 + Math.cos(i * .9) * 1, 4.05, -Math.sin(i * .9) * 1)); p.scale.setScalar(k); s.add(at(p, x, 0, z)); });
    s.add(at(group(cyl(.8, 1.1, 5, '#fffdf4', 0, 2.5, 0), cyl(.95, 1, .9, '#e2705c', 0, 1.6, 0), cyl(.84, .9, .9, '#e2705c', 0, 3.6, 0), cyl(.6, .6, .8, '#ffe9a0', 0, 5.4, 0), cone(.85, .8, '#e2705c', 0, 6.2, 0)), -11, 0, -7)); G.bake(s); g.scene.add(s, at(box(120, .2, 40, '#54c4dc'), 0, -.3, 31.5));
    const b = boat(); b.position.set(g.portrait ? -2 : -5, -.1, g.portrait ? 19 : 14); b.rotation.y = .35; const c = G.animal('duck', { shirt: '#ffffff', pants: '#39507a' }); c.root.scale.setScalar(.62); c.root.position.set(.75, .82, 0); c.root.rotation.y = 2.8; b.add(c.root); g.scene.add(b); return dt => { b.position.y = -.1 + Math.sin(g.t * 1.4) * .1; b.rotation.z = Math.sin(g.t * 1.1) * .04; c.update(dt, 0); };
  },
  2(g) {
    g.scene.background = new THREE.Color('#ffe3bd'); const s = group(at(box(90, .3, 60, '#c6bf78'), 0, -.16, 8), at(box(90, .1, 3.4, '#cfa877'), 0, .02, 5.6)), r = G.rng(7); [[-16, -16, 9, '#b7a98a'], [2, -20, 12, '#a99a80'], [19, -17, 10, '#bcae8e']].forEach(([x, z, k, c]) => s.add(cone(k * 1.1, k, c, x, k / 2 - .5, z, 9), cone(k * .36, k * .33, '#fffaf0', x, k * .85 - .4, z, 9)));
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (5.2 + r() * 13), z = -5 + r() * 6.5, c = ['#4f8a4a', '#6a9a4c', '#8a6a3e', '#3f7a46', '#7aa552'][i % 5]; s.add(i % 3 ? pine(x, z, 1.1 + r() * .8, c) : treeAt(x, z, 1.1 + r() * .6, i % 2 ? '#c98a3e' : '#7f9e48')); } for (const x of [-6.4, 7]) s.add(pine(x, 9.4, .8, '#4f8a4a')); G.bake(s); g.scene.add(s); return null;
  },
  3(g, near) {
    g.scene.background = new THREE.Color('#38407a'); g.scene.children.forEach(o => { if (o.isLight) o.intensity *= .72; }); const s = group(at(box(90, .3, 60, '#7d83a8'), 0, -.16, 8), at(box(90, .1, 3.6, '#b4b9d6'), 0, .02, 5.7), sph(1.6, G.mat('#fff0b8', { emissive: '#ffe08a', emissiveIntensity: .7 }), 13, 15, -19)), r = G.rng(5);
    for (let i = 0; i < 9; i++) { const h = 7 + r() * 8, x = (i - 4) * 5.2; s.add(box(4.4, h, 3, ['#4a5290', '#565aa0', '#414882'][i % 3], x, h / 2, -12, .1)); for (let a = 0; a < 3; a++) for (let b = 1; b < h / 1.6 - 1; b++) if (r() > .35) s.add(box(.75, .8, .1, G.windowMat, x + (a - 1) * 1.25, b * 1.6 + .6, -10.46, .03)); }
    [-1, 1].forEach((q, i) => [0, 1].forEach(j => { const x = q * (6.9 + j * 6.6), c = ['#ff9fc0', '#8fb8ee', '#ffcf8a', '#a9e0c8'][i * 2 + j]; s.add(box(5.6, 5.6, 4, c, x, 2.8, -.3, .15), box(5.9, .4, 4.3, '#5a5296', x, 5.7, -.3, .08), box(3.4, 1.7, .14, G.windowMat, x, 1.3, 1.74, .06), rot(box(4.6, .14, 1, '#fffaf0', x, 2.4, 2.1, .04), .3)); }));
    for (const x of [-4.1, 4.1]) s.add(cyl(.07, .1, 3.6, '#4a4f7f', x, 1.8, 4), sph(.3, G.mat('#fff0b8', { emissive: '#ffd45e', emissiveIntensity: .9 }), x, 3.7, 4)); G.bake(s); g.scene.add(s);
    /* 옆 가게 간판 네 개가 번갈아 반짝인다. 색은 이번 판에 정해진다. */
    const names = [$t('노래방'), $t('분식집'), $t('책방'), $t('꽃집')], bulbs = []; [-1, 1].forEach((q, i) => [0, 1].forEach(j => { const n = near[(i + j) % near.length], dark = G.signLum(n) < .35, o = G.sign(names[i * 2 + j], { w: 4.2, h: 1.05, bg: COL[n][1], fg: dark ? '#ffffff' : '#3a3350', frame: '#4a4f7f' }); o.position.set(q * (6.9 + j * 6.6), 3.7, 2); g.scene.add(o); o.traverse(m => { if (m.material?.emissiveMap) bulbs.push(m.material); }); }));
    return () => bulbs.forEach((m, i) => m.emissiveIntensity = .32 + Math.max(0, Math.sin(g.t * 3 + i * 1.6)) * .3);
  }
};

const css = `
.signp{padding:9px 10px;gap:7px}.signtabs{display:flex;gap:5px;width:100%}.signtabs .btn{flex:1;min-width:0;min-height:42px;padding:4px 2px;font-size:15px;white-space:nowrap}.signtabs .btn.on,.signp .signrow .btn.on{background:var(--sun)}
.signbox{width:100%;height:96px;display:grid;align-content:center;gap:6px}.signcol{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.signcol button{height:43px;border-radius:14px;box-shadow:0 0 0 2px #5b463626 inset,0 2px 0 #5b463622;position:relative;padding:0}.signcol button.on{outline:4px solid var(--coral);outline-offset:-1px}.signcol button.on::after{content:'✓';font:20px var(--round);color:#fff;text-shadow:0 0 3px #000,0 0 3px #000}
.signpics{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.signpics button{min-width:0;height:62px;border-radius:15px;background:#fff;box-shadow:0 0 0 2px var(--line) inset;padding:0;font-size:14px;display:grid;place-items:center}.signpics img{width:100%;max-width:58px;aspect-ratio:1;object-fit:contain}.signpics button.on{background:var(--sun);box-shadow:0 0 0 3px var(--coral) inset}
.signrow{display:flex;gap:6px;align-items:center;width:100%}.signrow>span{width:44px;font:15px var(--round);flex:none}.signrow .btn{flex:1;min-width:0;min-height:42px;padding:3px 6px;font-size:15px;line-height:1.15}.signsub{display:grid;grid-template-columns:1fr 1fr;gap:6px}.signsub .btn{min-height:43px;padding:3px 6px;font-size:14px;line-height:1.15}.signsub .btn.on{background:var(--sun)}
.signgo{display:flex;gap:7px;width:100%}.signgo .btn{flex:1;min-height:46px;padding:5px 8px;font-size:17px}.signgo .btn.primary{flex:1.7}
.signshops{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:7px;width:100%;max-height:190px;overflow:auto;pointer-events:auto;padding:3px}.signshops .btn{min-height:46px;padding:5px 8px;font-size:16px}.signshops .btn.on{background:var(--sun)}
.signmarks{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:100%}.signmarks span{background:#fff;border-radius:12px;padding:5px 4px;font:14px/1.25 var(--round);text-align:center;box-shadow:0 0 0 2px var(--line) inset}.signmarks span.no{background:#fff1ea;box-shadow:0 0 0 2px #f3b79f inset}.signmarks span.ok{background:#eaf7e6;box-shadow:0 0 0 2px #a9d8a2 inset}
@media(max-height:520px) and (min-aspect-ratio:1/1){.signp{padding:7px 9px;gap:5px}.signbox{height:84px;gap:5px}.signcol button{height:38px}.signtabs .btn,.signrow .btn,.signsub .btn{min-height:38px;font-size:14px}.signpics button{height:54px}.signgo .btn{min-height:42px}.signshops{max-height:140px}}`;
const dress = () => { if (document.getElementById('signcss')) return; const e = document.createElement('style'); e.id = 'signcss'; e.textContent = css; document.head.append(e); };

/* 일 목록 그림: 붓과 물감이 걸린 간판. 가운데 그림은 그 가게의 대표 물건 */
G.P.job_sign = arg => { const p = G.P[arg && G.P[arg] ? arg : 'star'](); p.scale.multiplyScalar(.5); p.position.set(-.18, .1, .16); return group(box(1.04, .62, .12, '#d9793f', 0, .08, 0, .06), box(.9, .48, .06, '#fff4d8', 0, .08, .05, .04), box(.3, .07, .04, '#5b4030', .23, .16, .09, .02), box(.22, .07, .04, '#5b4030', .19, .03, .09, .02), ...[-1, 1].map(s => cyl(.022, .022, .16, '#8a6a4a', s * .34, .46, 0)), box(.86, .06, .1, '#a8693f', 0, .53, 0, .03), at(rot(group(cyl(.045, .055, .5, '#ffcf45', 0, 0, 0), cyl(.07, .07, .1, '#c3cad6', 0, .28, 0), cone(.08, .2, '#ff6f7f', 0, .42, 0)), .1, 0, .75), .36, -.18, .22), p); };

G.PLAY.sign = {
  how: [['🎨', $t('색과 그림, 한마디를 골라요')], ['👆', $t('간판 위 그림과 글자를 끌어서 옮겨요')], ['🚶', $t('간판을 걸고 손님 말을 들은 뒤 고쳐요')]],
  keys: $t('끌기 · 숫자 1~5 탭 · 방향키로 옮기기 · 스페이스 그림↔글자 · 엔터 걸기'), tip: $t('바탕이 밝으면 글자는 어둡게, 바탕이 어두우면 글자는 밝게 하면 잘 읽혀요.'),
  time: 0,
  learn: [[$t('가독성'), $t('글을 쉽게 읽을 수 있는 정도예요.')], [$t('가독성'), $t('멀리서도 글을 쉽게 읽을 수 있는 정도예요. 글자가 크고 바탕과 밝기가 다를수록 좋아져요.')], [$t('첫인상'), $t('손님이 가게를 처음 보고 드는 느낌이에요. 몇 초 만에 정해지고 오래 남아서, 간판이 큰 몫을 해요.')], [$t('브랜드'), $t('이름·색·그림처럼 손님이 우리 가게를 떠올리게 하는 모습이에요. 늘 같은 모습을 지켜야 오래 기억돼요.')]],
  setup(g) {
    dress(); const T = clamp(g.meta.town || 1, 1, 3), own = (g.ctx?.shops || []).filter(b => b && Number.isInteger(b.id)), jobId = g.ctx?.shop ?? g.meta.shop, list = own.length ? [...own].sort((a, b) => (b.id === jobId) - (a.id === jobId)) : [{ id: jobId, name: Boss.stores[jobId].name, kind: g.meta.kind, sign: null }];
    /* 옆 가게 색: 처음 간판의 바탕과 비슷한 색을 하나 넣어, 별빛 마을에서는 꼭 색을 생각하게 한다. */
    const first = list[0].sign?.bg ?? 0, near = [first, ...G.shuffle([4, 5, 6, 10, 2, 3].filter(c => far(c, first) > .3)).slice(0, 1)], live = TOWNS[T](g, near), W = 4.92, MAXTRY = 3, LANE = 5.2;
    let state = 'shop', shop = list[0], d, model = null, board = null, spot = null, tab = 0, hold = 'text', drag = null, dirty = false, tries = 0, seen = null, order = [], at_ = 0, wait = 0, guests = [], judged = null, best = null, start = null, view = null, pose = null, moved = 0, fast = false;
    const stage = new THREE.Group(), pad = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), ring = group(...[0, 1, 2, 3].map(() => { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .03), new THREE.MeshBasicMaterial({ color: '#ff6f52', depthTest: false, transparent: true })); b.renderOrder = 9; return b; })); g.scene.add(stage); g.boss.root.scale.setScalar(.95); g.boss.root.position.set(-3.7, 0, 3.7); g.boss.root.rotation.y = .25; g.scene.add(g.boss.root);

    /* ── 가게와 간판 세우기 ── 가게 모형의 원래 간판 자리에 꾸민 간판을 건다. */
    const build = () => {
      if (model) { stage.remove(model); G.dispose(model); } if (spot) { stage.remove(spot); G.dispose(spot); } board = null; model = G.shopModel(shop.id, 1); const old = model.children[model.children.length - 2]; spot = new THREE.Group(); spot.position.copy(old.position); spot.rotation.copy(old.rotation); model.remove(old); G.dispose(old); spot.add(at(ring, 0, 0, .14)); stage.add(model, spot); pad.position.z = .12; spot.add(pad); paint(); G.pop(spot);
    };
    const paint = () => { dirty = false; if (board) { spot.remove(board); G.dispose(board); } board = G.signBoard(shop.name, shop.kind, d, { w: W }); if (T === 3) board.traverse(m => { if (m.material?.emissiveMap) m.material.emissiveIntensity = .5; }); spot.add(board); frame(); };
    const plain = () => ({ bg: 0, fg: 11, frame: 11, pic: -1, px: .14, py: .5, ps: 2, tx: .5, ty: .5, ts: 2, sub: 0 }), take = s => { shop = s; d = { ...(s.sign || plain()) }; start = JSON.stringify(d); };
    /* 지금 고른 그림이나 글자를 두르는 테두리 */
    const frame = () => { const L = G.signLayout(shop.name, shop.kind, d); if (hold === 'pic' && !L.pic) hold = 'text'; const b = hold === 'pic' ? L.pic : L.text.reduce((a, t) => [Math.min(a[0], t[0]), Math.max(a[1], t[1]), Math.min(a[2], t[2]), Math.max(a[3], t[3])]), H = W * RATIO, m = .05, x0 = (b[0] - .5) * W - m, x1 = (b[1] - .5) * W + m, y1 = (.5 - b[2]) * H + m, y0 = (.5 - b[3]) * H - m, th = .035; [[(x0 + x1) / 2, y0, x1 - x0, th], [(x0 + x1) / 2, y1, x1 - x0, th], [x0, (y0 + y1) / 2, th, y1 - y0], [x1, (y0 + y1) / 2, th, y1 - y0]].forEach(([x, y, w, h], i) => { const e = ring.children[i]; e.position.set(x, y, 0); e.scale.set(w, h, 1); }); ring.position.z = hold === 'pic' ? .12 + RATIO * W * [.62, .85, 1.12][d.ps - 1] * .3 : .14; ring.visible = state === 'edit'; };

    /* ── 카메라 ── 말풍선과 조작 판 사이 빈 곳에 정한 네모(가운데 x·y, 너비, 높이)를 꽉 채운다. */
    const SHOT = { edit: [0, 3.5, 5.5, 1.9, 2.9], shop: [0, 2.45, 7.4, 7, 2.9], far: T === 1 ? [0, 2, g.portrait ? 13 : 24, 12, 2.9] : [0, 3.2, g.portrait ? 11 : 17, 9, 2.9] };
    const aim = name => {
      const w = innerWidth, h = innerHeight, c = document.querySelector('#game .gctl').getBoundingClientRect(), panel = c.height > 8, side = panel && c.left > w * .3, x1 = side ? c.left : w, y0 = G.lowWide() ? 122 : 172, y1 = panel && !side ? c.top - 8 : h - 14, [cx, cy, bw, bh, z] = SHOT[name], tan = Math.tan(g.cam.fov * Math.PI / 360), asp = w / h, sx = (x1 - 16) / w, sy = Math.max(.12, (y1 - y0) / h), dist = Math.max(bw / 2 / (tan * asp * sx), bh / 2 / (tan * sy)), mx = (x1 / w - 1) * dist * tan * asp, my = ((y0 + y1) / h - 1) * dist * tan, tilt = name === 'edit' ? .06 : .16;
      const l = [cx - mx, cy + my, z]; return { p: [l[0], l[1] + dist * tilt, l[2] + dist * Math.sqrt(1 - tilt * tilt)], l };
    };
    const look = (name, dur = .7) => { const to = aim(name), from = pose; view = name; const set = k => { pose = { p: to.p.map((v, i) => lerp(from ? from.p[i] : v, v, k)), l: to.l.map((v, i) => lerp(from ? from.l[i] : v, v, k)) }; g.view(...pose.p, ...pose.l, .01); }; const id = ++moved; if (!from || !dur) return set(1); G.tween(dur, k => { if (id === moved) set(k); }, 'inout'); };

    /* ── 조작 판 ── */
    const TABS = [$t('바탕'), $t('글자'), $t('그림'), $t('한마디'), $t('테두리')], swatch = k => `<div class="signcol" role="group">${COL.map(([n, c], i) => `<button style="background:${c}" class="${d[k] === i ? 'on' : ''}" data-set="${k}" data-v="${i}" aria-label="${TABS[tab]} ${n}" aria-pressed="${d[k] === i}"></button>`).join('')}</div>`;
    const thumb = i => G.snap('signpic' + G.SIGN_PICS[shop.kind][i], () => { const p = G.prop(G.SIGN_PICS[shop.kind][i]); p.position.y = 1; return group(p); }, { y: 1, h: 1.05, dist: 2.5, yaw: 0, size: 120 }), sizes = (k, name) => `<div class="signrow"><span>${name}</span>${SIZES.map((s, i) => `<button class="btn ${d[k] === i + 1 ? 'on' : ''}" data-set="${k}" data-v="${i + 1}" aria-pressed="${d[k] === i + 1}">${s}</button>`).join('')}</div>`;
    let part = 'fg'; /* 글자·그림 탭은 ‘색/모양’과 ‘크기’를 번갈아 보여 준다 */
    const panel = () => {
      const body = tab === 0 ? swatch('bg') : tab === 4 ? swatch('frame') : tab === 1 ? part === 'size' ? sizes('ts', $t('크기')) : swatch('fg') : tab === 2 ? part === 'size' ? sizes('ps', $t('크기')) : `<div class="signpics">${G.SIGN_PICS[shop.kind].map((n, i) => `<button class="${d.pic === i ? 'on' : ''}" data-set="pic" data-v="${i}" aria-label="${$t`그림 ${i + 1}`}" aria-pressed="${d.pic === i}"><img src="${thumb(i)}" alt=""></button>`).join('')}<button class="${d.pic < 0 ? 'on' : ''}" data-set="pic" data-v="-1">${$t('없음')}</button></div>` : `<div class="signsub">${G.SIGN_SUBS[shop.kind].map((t, i) => `<button class="btn ${d.sub === i ? 'on' : ''}" data-set="sub" data-v="${i}" aria-pressed="${d.sub === i}">${t || $t('쓰지 않기')}</button>`).join('')}</div>`;
      const el = g.controls(`<div class="lpanel signp"><div class="signtabs">${TABS.map((t, i) => `<button class="btn ${tab === i ? 'on' : ''}" data-tab="${i}" aria-pressed="${tab === i}">${t}</button>`).join('')}</div><div class="signbox">${body}</div><div class="signgo">${tab === 1 || tab === 2 ? `<button class="btn" data-do="size">${part === 'size' ? tab === 1 ? $t('🎨 글자색') : $t('🖼️ 모양') : $t('↔️ 크기')}</button>` : ''}<button class="btn primary" data-do="hang">${$t('🔨 간판 걸기')}</button></div></div>`, 'choices lside');
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => setTab(+b.dataset.tab)); el.querySelectorAll('[data-set]').forEach(b => b.onclick = () => set(b.dataset.set, +b.dataset.v)); el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => b.dataset.do === 'hang' ? hang() : size());
    };
    const size = () => { if (state !== 'edit') return; part = part === 'size' ? 'fg' : 'size'; G.sfx('tap'); panel(); };
    const setTab = i => { if (state !== 'edit') return; tab = i; part = 'fg'; if (i === 1 || i === 3) hold = 'text'; if (i === 2 && d.pic >= 0) hold = 'pic'; G.sfx('tap'); frame(); panel(); };
    /* 그림을 처음 고르면 글자와 겹치지 않는 왼쪽에 놓고 글자를 조금 비켜 준다. */
    const set = (k, v) => { if (state !== 'edit' || d[k] === v) return; const was = d.pic; d[k] = v; if (k === 'pic') { hold = v < 0 ? 'text' : 'pic'; if (was < 0 && v >= 0) nest(); } G.sfx(k === 'pic' || k === 'sub' ? 'stamp' : 'tap'); paint(); G.tween(.22, q => board.scale.setScalar(1 + Math.sin(q * 3.14) * .035), 'lin'); panel(); };
    const nest = () => { const e = picSize(shop.kind, d.pic), s = [.62, .85, 1.12][d.ps - 1] * RATIO, w = (e[1] - e[0]) * s; d.px = .02 - e[0] * s; d.py = .5; const L = G.signLayout(shop.name, shop.kind, d), x0 = Math.min(...L.text.map(t => t[0])); if (x0 < w + .04) place('text', L.x + w + .04 - x0, L.y); };
    const REQ = [null, $t('⛵ “바다 위 <b>배에서도</b> 보였으면 해요!”'), $t('🌲 “<b>숲속에서도</b> 눈에 확 띄면 좋겠어요!”'), $t('🌃 “옆집과 <b>다른 색</b>, <b>짧은 말</b>이 좋아요!”')];
    const edit = () => { state = 'edit'; clear(); panel(); g.say($t`${REQ[T]}<br>그림과 글자를 끌어 옮겨요`); frame(); look('edit'); };

    /* ── 가게 고르기 ── */
    const choose = () => { state = 'shop'; const el = g.controls(`<div class="lpanel signp"><div class="signshops">${list.map((b, i) => `<button class="btn ${b === shop ? 'on' : ''}" data-shop="${i}" aria-pressed="${b === shop}">${b.name}</button>`).join('')}</div><div class="signgo"><button class="btn primary" data-do="ok">${$t('이 가게 꾸미기')}</button></div></div>`, 'choices lside'); el.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => pickShop(+b.dataset.shop)); el.querySelector('[data-do]').onclick = () => { if (state !== 'shop') return; G.sfx('open'); edit(); }; g.say($t('어느 가게의 간판을 꾸밀까요?<br>다 꾸미면 <b>진짜 간판</b>이 바뀌어요')); };
    const pickShop = i => { if (state !== 'shop' || !list[i] || list[i] === shop) return; take(list[i]); G.sfx('tap'); build(); choose(); };

    /* ── 걸고 반응 보기 ── */
    const clear = () => { guests.forEach(q => { g.scene.remove(q.root); G.dispose(q.root); }); guests = []; };
    /* 하나도 바꾸지 않고 다시 걸면 새로 꾸민 것이 아니라서 별을 주지 않는다. */
    const judge = () => ({ ...G.signJudge(shop.name, shop.kind, d, T, near), old: JSON.stringify(d) === start }), point = r => { const p = .2 + .9 * r.total ** 2.6; return r.old ? Math.min(p, .5) : p; };
    const hang = () => {
      if (state !== 'edit') return; drag = null; tries++; judged = judge(); state = 'walk'; frame(); clear(); order = ['ask', 'size', 'bright', 'pic', judged.lay <= judged.bal ? 'lay' : 'bal']; at_ = -1; wait = 1; fast = false; G.sfx('thud'); g.shake(.05); G.tween(.5, k => spot.rotation.z = (1 - k) * .06 * Math.sin(k * 22), 'lin', () => spot.rotation.z = 0);
      g.controls(`<div class="signgo" style="width:auto"><button class="btn" data-do="skip" style="flex:none;padding:5px 22px">${$t('⏩ 바로 결과 보기')}</button></div>`, 'choices').querySelector('button').onclick = () => { if (state === 'walk') result(); }; g.say($t('간판을 걸었어요!<br>먼 곳에서부터 손님이 걸어와요')); look('far', .9);
      const room = g.portrait ? 1.15 : 1.55; order.forEach((k, i) => { const c = G.randomGuest(); c.root.scale.setScalar(.8); c.root.position.set(13 + i * 1.3, 0, LANE); c.root.rotation.y = -1.57; c.x = (i - 2) * room; c.go = false; g.scene.add(c.root); guests.push(c); });
    };
    const react = () => {
      const k = order[at_], r = judged[k], t = says(k, judged, d, shop.kind, T, near), ok = r >= .7, c = guests[at_]; g.say(`${ok ? '💗' : '💭'} “${ok ? t[1] : t[2]}”`); c.act(ok ? 'cheer' : 'think', 1.6); c.mood(ok ? 'happy' : 'sad', 2); c.talk(.9); g.float(ok ? '💗' : '💭', c.x, 2.4, LANE); G.sfx(ok ? 'good' : 'bad', ok ? { rate: 1 + at_ * .09 } : {}); if (ok) g.fx.burst(c.x, 1.8, LANE, ['#ffcf45', '#ff9fb0', '#fff'], 8, 2.4); };
    const KEYS = ['bright', 'size', 'pic', 'lay', 'bal', 'ask'], weak = r => KEYS.map(k => [k, (1 - r[k]) * WEIGHT[k]]).sort((a, b) => b[1] - a[1])[0];
    const result = () => {
      state = 'result'; const p = point(judged), prev = best; seen = { d: { ...d }, p, r: judged }; if (!best || p > best.p) best = seen; const [k, loss] = weak(judged), t = says(k, judged, d, shop.kind, T, near), left = MAXTRY - tries;
      guests.forEach((c, i) => { c.go = true; c.root.position.x = c.x; c.root.rotation.y = 0; c.act(p >= .8 ? 'cheer' : 'think', 1.6); }); g.boss.act(p >= .8 ? 'cheer' : 'think', 2); if (p >= .8) { G.sfx('great'); g.fx.burst(0, 4.6, 3.6, ['#ffcf45', '#ff8f7a', '#7fd1c0', '#fff'], 34, 4.5); }
      g.say(judged.old ? $t('🤔 “늘 보던 간판이네요.”<br>💡 색이나 그림을 하나라도 바꿔 봐요') : loss > .025 ? `💡 <b>${t[3]}</b>` : $t('🌟 <b>누구나 한눈에 알아보는 간판이에요!</b>'));
      const el = g.controls(`<div class="lpanel signp"><div class="signmarks">${KEYS.map(k => { const r = judged[k]; return `<span class="${r >= .7 ? 'ok' : 'no'}">${r >= .7 ? '💗' : r >= .4 ? '🔺' : '💧'} ${k === 'ask' ? $t('손님 부탁') : says(k, judged, d, shop.kind, T, near)[0].replace($t('그림과 글자 자리'), $t('자리 잡기'))}</span>`; }).join('')}</div><div class="signgo">${left > 0 ? `<button class="btn" data-do="more">${$t`✏️ 고치기 (${left}번)`}</button>` : best.p > p + .01 ? `<button class="btn" data-do="back">${$t('↩️ 더 좋던 간판')}</button>` : ''}<button class="btn primary" data-do="fix">${$t('이 간판으로 정하기')}</button></div>${left > 0 && best.p > p + .01 ? `<div class="signgo"><button class="btn" data-do="back">${$t('↩️ 더 좋던 간판으로 되돌리기')}</button></div>` : ''}</div>`, 'choices lside');
      el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => ACT[b.dataset.do]()); look('shop');
      if (prev && prev !== seen && Math.abs(p - prev.p) > .01) g.float(p > prev.p ? $t('지난번보다 좋아졌어요!') : $t('지난번이 더 잘 보였어요'), 0, 2.2, 4, p > prev.p ? 'good' : 'bad');
    };
    const ACT = {
      more() { if (state !== 'result' || tries >= MAXTRY) return; G.sfx('open'); edit(); },
      back() { if (state !== 'result') return; d = { ...best.d }; judged = best.r; seen = best; G.sfx('paper'); paint(); result2(); },
      fix() { if (state !== 'result') return; state = 'end'; g.boss.act('cheer', 2); G.sfx('stamp'); g.say($t`🎉 <b>${shop.name}</b>의 새 간판이에요!<br>마을에 가면 이 간판이 걸려 있어요`); g.fx.burst(0, 4.6, 3.6, ['#ffcf45', '#ff8f7a', '#7fd1c0', '#fff'], 40, 5); g.finish(); }
    };
    const result2 = () => { const n = tries; result(); tries = n; g.say($t('더 좋았던 간판을 다시 걸었어요')); };

    /* ── 끌기 ── 간판을 품은 넓은 판에서 자리를 재므로 손가락이 밖으로 나가도 따라온다. 가운데에서는 살짝 붙는다. */
    const spotOf = p => { const uv = g.hitUV(p, pad); return uv ? [(uv.x - .5) * 40 / W + .5, .5 - (uv.y - .5) * 24 / (W * RATIO)] : null; }, snap = v => Math.abs(v - .5) < .022 ? .5 : v, inside = (b, q, m) => b && q[0] > b[0] - m && q[0] < b[1] + m && q[1] > b[2] - m * 4 && q[1] < b[3] + m * 4;
    const place = (what, x, y) => { if (what === 'pic') { const e = picSize(shop.kind, d.pic), s = [.62, .85, 1.12][d.ps - 1] * RATIO, mx = clamp(x, .02, .98); d.px = snap(clamp(mx, -e[0] * s * .5, 1 - e[1] * s * .5)); d.py = snap(clamp(y, 0, 1)); } else { d.tx = snap(clamp(x, 0, 1)); d.ty = clamp(y, 0, 1); const L = G.signLayout(shop.name, shop.kind, d); d.tx = L.x; d.ty = L.y; } dirty = true; };
    take(list[0]); g.controls(''); build(); if (list.length > 1) { choose(); look('shop', 0); } else { edit(); pose = null; look('edit', 0); }
    let sized = '';
    return {
      update(dt) {
        const z = `${innerWidth},${innerHeight},${Math.round(document.querySelector('#game .gctl').offsetHeight / 12)}`; if (z !== sized) { sized = z; if (view) look(view, sized ? .3 : 0); }
        if (dirty) paint(); live?.(dt); g.boss.update(dt, 0); if (state === 'edit') ring.children.forEach(c => c.material.color.set(Math.sin(g.t * 5) > 0 ? '#ff6f52' : '#ffb84d'));
        guests.forEach(c => { const p = c.root.position; if (c.go && p.x > c.x + .02) { p.x = Math.max(c.x, p.x - dt * 15); c.root.rotation.y = -1.57; c.update(dt, 4); } else { if (c.go) c.root.rotation.y = G.angle(c.root.rotation.y, state === 'walk' ? Math.PI * .82 : 0, 9, dt); c.update(dt, 0); } });
        if (state === 'walk' && (wait -= dt) <= 0) { if (at_ >= 0 && !guests[at_].said) { guests[at_].said = true; react(); wait = 1.35; } else if (++at_ >= order.length) result(); else { guests[at_].go = true; wait = .75; if (at_ === 1) look('shop', 3.4); } }
      },
      down(p) { if (state !== 'edit') return; const q = spotOf(p); if (!q) return; const L = G.signLayout(shop.name, shop.kind, d), onPic = !!L.pic && (inside(L.pic, q, .02) || !!g.ray(p, [board.children[2]])), onText = L.text.some(t => inside(t, q, .01)); if (!onPic && !onText) return; const what = onPic && onText ? hold : onPic ? 'pic' : 'text'; hold = what; drag = { what, dx: (what === 'pic' ? d.px : L.x) - q[0], dy: (what === 'pic' ? d.py : L.y) - q[1] }; G.sfx('tap'); const t = what === 'pic' ? 2 : 1; if (tab !== t && !(what === 'text' && tab === 3)) { tab = t; part = 'fg'; panel(); } frame(); },
      move(p) { if (!drag || state !== 'edit') return; const q = spotOf(p); if (q) place(drag.what, q[0] + drag.dx, q[1] + drag.dy); }, up() { if (drag) { drag = null; G.sfx('tick'); } },
      key(k) {
        if (k === 'Enter') return state === 'shop' ? (G.sfx('open'), edit()) : state === 'edit' ? hang() : state === 'walk' ? result() : ACT.fix(); if (state === 'shop') { const n = list.length, i = list.indexOf(shop); if (k === 'ArrowLeft') pickShop((i + n - 1) % n); if (k === 'ArrowRight') pickShop((i + 1) % n); return; } if (state === 'result') { if (k === 'Backspace') ACT.more(); return; }
        if (state !== 'edit') return; if (/^[1-5]$/.test(k)) return setTab(+k - 1); if (k === ' ') { hold = hold === 'pic' || d.pic < 0 ? 'text' : 'pic'; G.sfx('tap'); return frame(); } const m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.06], ArrowDown: [0, .06] }[k]; if (m) { const L = G.signLayout(shop.name, shop.kind, d); hold === 'pic' ? place('pic', d.px + m[0] * 1.2, d.py + m[1]) : place('text', L.x + m[0] * 1.2, L.y + m[1]); }
      },
      perf: () => seen ? seen.p : .22, status: () => state === 'shop' ? $t('🏠 가게 고르기') : `🪧 ${shop.name}`, detail: () => $t`${shop.name} 새 간판 · 손님 칭찬 ${seen ? KEYS.filter(k => seen.r[k] >= .7).length : 0}/6`,
      notes: () => { if (!seen) return []; const r = seen.r, use = seen.d, row = k => { const t = says(k, r, use, shop.kind, T, near), ok = r[k] >= .7; return { ok, t: `<b>${t[0]}</b> · “${ok ? t[1] : t[2]}”`, y: ok ? t[4] : $t`${t[4]} 다음에는: ${t[3]}.` }; }, rank = KEYS.filter(k => k !== 'ask').sort((a, b) => (1 - r[b]) * WEIGHT[b] - (1 - r[a]) * WEIGHT[a]); const good = rank.filter(k => r[k] >= .7).slice(0, 2), sad = rank.filter(k => r[k] < .7).slice(0, 2); return [row('ask'), ...sad.map(row), ...good.map(row)].slice(0, 4); },
      result: () => ({ sign: { shop: shop.id, design: { ...d } } }),
      bot() {
        if (state === 'shop') return edit(); if (state === 'result') return ACT.fix(); if (state !== 'edit' || dirty) return;
        const bg = [2, 1, 0, 6, 5].find(c => (T !== 3 || !near.some(n => far(n, c) < .3)) && (T !== 2 || FOREST[c] > .7)) ?? 1, want = [[0, 'bg', bg], [1, 'fg', 7], [4, 'frame', 7], [3, 'sub', 0], [2, 'pic', 0], [1, 'ts', 3], [2, 'ps', 2]]; for (const [t, k, v] of want) if (d[k] !== v) { if (tab !== t) return setTab(t); return set(k, v); }
        const L = G.signLayout(shop.name, shop.kind, d), len = L.text[0][1] - L.text[0][0], pw = L.pic[1] - L.pic[0], x0 = Math.max(.01, .5 - (len + pw + .02) / 2), px = x0 + pw / 2, tx = Math.min(x0 + pw + .02 + len / 2, 1 - len / 2 - .021); if (Math.abs(d.px - px) > .01) return place('pic', px, .5); if (Math.abs(L.x - tx) > .012 || Math.abs(L.y - .5) > .03) return place('text', tx, .5); hang();
      }
    };
  }
};
})();
