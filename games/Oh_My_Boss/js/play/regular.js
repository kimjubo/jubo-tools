/* 단골 주문 외우기: 단골이 한 명씩 와서 늘 먹는 것을 알려 주고, 장사를 시작하면 뒤섞여 다시 온다.
   손님마다 모자·안경·옷·동물이 달라서 겉모습과 주문을 짝지어 외울 수 있다. 처음 온 손님은 ‘처음 오신 손님’으로 맞이해야 한다.
   단풍 마을: 단골 다섯 명과 처음 온 손님 · 별빛 마을: 안경이나 모자만 다른 닮은 단골, “늘 먹던 거에 하나 더”, 어제 처음 왔던 손님의 재방문 */
'use strict';
(() => {
const { box, sph, cyl, tor, heart } = G.lp, { rot, group, at, prop, rand, pick, lerp, clamp, shuffle } = G;

/* 가게마다 파는 것: [소품, 이름] */
const MENU = [
  [['bread', $t('크루아상')], ['loaf', $t('바게트')], ['shellbread', $t('조개빵')], ['pie', $t('파이')], ['cake', $t('딸기 케이크')], ['milk', $t('우유')]],
  [['coffee', $t('따뜻한 커피')], ['coldbrew', $t('콜드브루')], ['juice', $t('딸기주스')], ['ade', $t('블루 에이드')], ['cake', $t('딸기 케이크')], ['milk', $t('우유')]]
];
/* 겉모습. 단추처럼 작은 차이가 아니라 멀리서도 보이는 모자·안경·겉옷으로 가른다. key는 서로 겹치면 헷갈리는 종류 */
const LOOKS = [
  { label: $t('밀짚모자 토끼'), key: 'rabbit', sp: 'rabbit', hat: 'straw', shirt: '#ff9fbc', dress: true },
  { label: $t('빨간 안경 곰'), key: 'bear', sp: 'bear', specs: '#e2453c', shirt: '#6fb6d9', pants: '#4a5f7d' },
  { label: $t('노란 우비 오리'), key: 'duck', sp: 'duck', hat: 'rain', coat: '#ffd23f', shirt: '#ffffff', pants: '#3f7fc4' },
  { label: $t('선글라스 여우'), key: 'fox', sp: 'fox', shades: '#2f3340', coat: '#3a5488', shirt: '#ffffff', pants: '#2f4468' },
  { label: $t('헤드폰 판다'), key: 'panda', sp: 'panda', hat: 'phones', shirt: '#7fd1c0', pants: '#4b4f63' },
  { label: $t('안전모 강아지'), key: 'dog', sp: 'dog', hat: 'helmet', shirt: '#f0893f', pants: '#4d7fc0' },
  { label: $t('베레모 고양이'), key: 'cat', sp: 'cat', hat: 'beret', scarf: '#e2584f', shirt: '#fff6e6', pants: '#5a4a42' },
  { label: $t('초록 안경 양'), key: 'sheep', sp: 'sheep', specs: '#2f9a62', shirt: '#b79be0', dress: true },
  { label: $t('리본 돼지'), key: 'pig', sp: 'pig', bow: '#e2453c', shirt: '#8dc48a', dress: true },
  { label: $t('목도리 개구리'), key: 'frog', sp: 'frog', scarf: '#ff7f5f', shirt: '#ffcf5e', pants: '#4f7a68' },
  { label: $t('신사 모자 아저씨'), key: 'mister', face: 5, outfit: 1, hat: 'top' },
  { label: $t('한복 입은 손님'), key: 'hanbok', face: 4, outfit: 4, hat: 'crown' },
  { label: $t('안전모 언니'), key: 'worker', face: 6, outfit: 3, hat: 'helmet' },
  { label: $t('파란 안경 우비 손님'), key: 'raincoat', face: 3, outfit: 6, hat: 'rain', specs: '#2f6fd0' },
  { label: $t('휴가 온 선글라스 손님'), key: 'holiday', face: 0, outfit: 7, hat: 'straw', shades: '#e2453c' },
  { label: $t('헤드폰 민트 머리 손님'), key: 'mint', face: 7, outfit: 5, hat: 'phones' }
];
/* 별빛 마을의 닮은 두 사람: 한 가지만 다르다. 무엇이 다른지 이름에 드러난다. */
const TWINS = [
  [{ label: $t('안경 쓴 고양이'), key: 'cat', sp: 'cat', specs: '#e2453c', shirt: '#6fb6d9', pants: '#4a5f7d' }, { label: $t('안경 없는 고양이'), key: 'cat', sp: 'cat', shirt: '#6fb6d9', pants: '#4a5f7d' }],
  [{ label: $t('밀짚모자 강아지'), key: 'dog', sp: 'dog', hat: 'straw', shirt: '#8dc48a', pants: '#7a5a48' }, { label: $t('모자 없는 강아지'), key: 'dog', sp: 'dog', shirt: '#8dc48a', pants: '#7a5a48' }],
  [{ label: $t('빨간 안경 곰'), key: 'bear', sp: 'bear', specs: '#e2453c', shirt: '#ffcf5e', pants: '#4f7a68' }, { label: $t('선글라스 곰'), key: 'bear', sp: 'bear', shades: '#2f3340', shirt: '#ffcf5e', pants: '#4f7a68' }],
  [{ label: $t('신사 모자 아저씨'), key: 'mister', face: 5, outfit: 1, hat: 'top' }, { label: $t('베레모 아저씨'), key: 'mister', face: 5, outfit: 1, hat: 'beret' }]
];
/* 처음 온 손님: 꾸밈이 없거나 단골과 색이 다르다. */
const NEWBIES = [
  { label: $t('하늘 옷 토끼'), key: 'rabbit', sp: 'rabbit', shirt: '#6fb6d9', pants: '#5b6b8a' }, { label: $t('목도리 생쥐'), key: 'mouse', sp: 'mouse', scarf: '#5fb99b', shirt: '#f08a7a', pants: '#5b6b8a' },
  { label: $t('노란 옷 돼지'), key: 'pig', sp: 'pig', shirt: '#ffcf5e', pants: '#7a5a48' }, { label: $t('보라 옷 여우'), key: 'fox', sp: 'fox', shirt: '#b79be0', dress: true }, { label: $t('곱슬머리 손님'), key: 'curly', face: 2, outfit: 5 },
  { label: $t('파란 안경 생쥐'), key: 'mouse2', sp: 'mouse', specs: '#2f6fd0', coat: '#c9604f', shirt: '#fff6e6', pants: '#54476e' }, { label: $t('하늘 옷 오리'), key: 'duck', sp: 'duck', shirt: '#6fb6d9', dress: true }
];

/* 일 목록 그림: 모자와 안경을 쓴 단골, 말풍선에는 늘 먹는 것 */
G.P.job_regular = arg => {
  const c = G.guest({ sp: 'rabbit', hat: 'straw', specs: '#e2453c', shirt: '#6fb6d9', dress: true }); c.update(.016, 0); c.root.scale.setScalar(.47); c.root.position.set(-.2, -.56, 0); c.root.rotation.y = .1; c.root.userData.live = true;
  const it = G.P[arg || 'coffee'](); it.scale.setScalar(.36); it.position.set(.37, .3, .2);
  return group(c.root, sph(.29, '#ffffff', .37, .3, 0, 1, .92, .4), rot(G.lp.cone(.08, .2, '#ffffff', .2, .06, 0, 8), Math.PI, 0, -.5), it, heart(.24, '#ff6f7f', .42, -.32, .2, .09));
};

const css = () => { if (document.querySelector('#regular-css')) return; const e = document.createElement('style'); e.id = 'regular-css'; e.textContent = `
.gctl.regular{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;width:min(860px,100%);margin:0 auto}
.regular-item{display:grid;justify-items:center;align-content:center;padding:4px 4px 7px;border-radius:20px;font-size:16px;line-height:1.15;min-width:0;position:relative}
.regular-item img{width:66px;height:66px;margin:-4px 0 -4px}.regular-item i{position:absolute;left:8px;top:6px;font:12px sans-serif;opacity:.5}
.regular-item.on{background:#bfe8c8}.regular-item.no{opacity:.38}
.regular-new{grid-column:span 4;background:var(--sun);min-height:48px}.regular-note{grid-column:span 2;min-height:48px}
.regular-wait{display:block;height:7px;border-radius:9px;background:#e9dcc0;margin:5px auto 2px;width:min(240px,60vw);overflow:hidden}.regular-wait i{display:block;height:100%;border-radius:9px;background:var(--green2,#4fae84);width:100%}.regular-wait i.hot{background:#ff7a5c}
.gctl.regular-intro{justify-content:center}
@media(max-aspect-ratio:1/1){.gctl.regular{grid-template-columns:repeat(3,1fr)}.regular-new{grid-column:span 2;padding:6px 8px}.regular-note{grid-column:span 1;padding:6px 4px;font-size:15px}}
@media(max-height:520px) and (min-aspect-ratio:1/1){.gctl.regular{grid-template-columns:repeat(3,1fr);width:auto;gap:6px}.regular-item img{width:46px;height:46px}.regular-item{font-size:14px;padding:2px 2px 4px;border-radius:15px}.regular-new{grid-column:span 2;min-height:42px;padding:4px}.regular-note{grid-column:span 1;min-height:42px;padding:4px;font-size:15px}}`; document.head.append(e); };

G.PLAY.regular = {
  how: [['👓', $t('단골의 모자, 안경, 옷차림과 늘 먹는 것을 함께 외워요')], ['🙋', $t('다시 온 단골에게 말하지 않아도 늘 먹던 것을 내줘요')], ['👋', $t('못 보던 얼굴이면 ‘처음 오신 손님’을 눌러 인사해요')]], keys: $t('버튼 터치 · 숫자 1~6 · 0 처음 오신 손님 · N 수첩'), tip: $t('“밀짚모자 토끼는 파이”처럼 눈에 띄는 것과 주문을 짝지어 소리 내어 말해 봐요.'),
  time: 0,
  learn: [null, [$t('고객 응대'), $t('손님을 반갑게 맞고 필요한 것을 알아채는 일이에요. 첫인사 하나로 가게의 인상이 정해져요.')], [$t('단골 관리'), $t('자주 오는 손님을 기억하고 잘 대접하는 일이에요. 새 손님을 부르는 것보다 단골을 지키는 데 돈이 훨씬 덜 들어요.')], [$t('재방문율'), $t('왔던 손님 가운데 다시 온 손님의 비율이에요. 고객 정보를 잘 적어 두고 알맞게 쓰면 재방문율이 올라가요.')]],
  setup(g) {
    css(); const T = g.meta.town || 1, hard = T > 2, menu = MENU[g.meta.kind === 0 ? 0 : 1], low = G.lowWide(), PAT = hard ? 10 : 12;
    /* 무대: 손님이 크게 보이도록 계산대 바로 앞까지 다가온다. */
    G.playRoom(g); const sx = low ? 2.75 : 0, UP = .32; g.portrait ? g.view(0, 2.75, 8, 0, 1.3, 0, 3.8) : g.view(sx, 2.6, 6.6, sx, low ? 1.62 : 1.32, 0, 6);
    const trim = G.TOWN_TRIM[T]; g.scene.add(box(9, .5, 1, trim, 0, .2, 1.35, .1), box(9.3, .12, 1.2, '#fffaf0', 0, .5, 1.35, .05), cyl(.55, .6, .06, '#c98d56', 0, .59, 1.4, 24), box(9.4, .34, 2.4, G.TOWN_WALL[T], 0, .15, -.3, .05));
    for (const s of [-1, 1]) { g.scene.add(box(2.5, .1, .5, '#c98d56', s * 3, 2.05, -3.75, .03), box(2.5, .1, .5, '#c98d56', s * 3, 3.05, -3.75, .03)); for (let i = 0; i < 6; i++) { const p = prop(menu[(i + (s > 0 ? 3 : 0)) % 6][0]); p.scale.setScalar(.62); p.position.set(s * 3 + (i % 3 - 1) * .78, i < 3 ? 2.42 : 3.42, -3.7); g.scene.add(p); } }
    if (g.portrait) { const s = G.sign(g.meta.name, { w: 3, h: .62, frame: trim }); s.position.set(0, 3.75, -3.85); g.scene.add(s); }
    const boss = g.boss; boss.root.scale.setScalar(g.portrait ? .82 : 1); boss.root.position.set(g.portrait ? -1.35 : low ? -1.9 : -2.3, UP, g.portrait ? -.9 : .1); boss.root.rotation.y = .5; g.scene.add(boss.root);
    const pic = m => G.snap('regular-' + m[0], () => { const o = prop(m[0]); o.position.y = 1; return group(o); }, { size: 132, y: 1, h: 1.3, dist: 2.35, yaw: -.35 });

    /* 이번 판의 단골과 주문. 얼굴이 사장님과 같은 사람은 뺀다. */
    const same = l => !l.sp && (l.face === g.avatar.face || l.outfit === g.avatar.outfit), used = new Set(), fresh = list => { const l = shuffle(list).find(x => !used.has(x.key) && !same(x)); used.add(l.key); return l; };
    const items = shuffle([0, 1, 2, 3, 4, 5]), days = [[], []], nDay = T < 2 ? [2, 1] : hard ? [4, 2] : [3, 2];
    if (hard) shuffle(TWINS.filter(t => !same(t[0]))).slice(0, 2).forEach((t, d) => { used.add(t[0].key); days[d].push(...shuffle(t)); });
    days.forEach((d, i) => { while (d.length < nDay[i]) d.push(fresh(LOOKS)); });
    let k = 0; const regs = days.map(d => shuffle(d).map(look => ({ look, item: items[k++], known: true, ok: 0, n: 0 })));

    /* 손님이 오는 차례. 같은 사람이 이어서 오지 않게 섞는다. */
    const known = [], plan = d => {
      const v = known.map(r => ({ r })), extra = hard ? [1, 0] : [1, 1];
      shuffle(known).slice(0, extra[d]).forEach(r => v.push({ r }));
      if (hard) shuffle(v).slice(0, d ? 3 : 2).forEach(x => x.plus = true);
      let list; const mix = () => { list = shuffle(v); return list.some((x, i) => i && list[i - 1].r === x.r); }; for (let i = 0; mix() && i < 60; i++); 
      const news = Array.from({ length: hard ? 1 : 1 + d }, () => { const look = fresh(NEWBIES); return { r: { look, item: Math.floor(rand(0, 6)), known: false, ok: 0, n: 0 }, isNew: true }; });
      news.forEach((x, i) => { const p = hard ? 1 : 1 + i * 3 + Math.floor(rand(0, 2)); list.splice(p, 0, x); });
      /* 별빛 마을: 방금 처음 온 손님이 조금 뒤에 또 온다. */
      if (hard) list.splice(Math.min(list.length, 4 + Math.floor(rand(0, 2))), 0, { r: news[0].r, back: true });
      return list;
    };
    let day = 0, step = 0, state = 'intro', cur = null, it = null, line = [], pos = 0, wait = 0, left = 0, books = hard ? 2 : 3, total = 0, done = 0, quick = 0, slips = 0, got = [], leaving = [], ui = null, bar = null, floatT = 0; const log = [], st = { reg: 0, regOk: 0, neu: 0, neuOk: 0, book: 0 };
    const all = T < 2 ? 10 : hard ? 15 : 13, LOOKAT = hard ? 2.5 : 3;
    const X0 = g.portrait ? 3.2 : 5.2, face = look => { const c = G.guest(look); c.root.scale.setScalar(1.18); return c; };
    const enter = (look, then) => { cur = { c: face(look), walk: true }; const o = cur; o.c.root.position.set(X0, UP, 0); o.c.root.rotation.y = -1.45; g.scene.add(o.c.root); G.tween(.42, q => { o.c.root.position.x = lerp(X0, 0, q); }, 'out', () => { o.walk = false; o.c.root.rotation.y = 0; o.c.act('wave', .9); then?.(); }); };
    const leave = () => { const o = cur; cur = null; if (!o) return; leaving.push(o); o.walk = true; o.c.root.rotation.y = -1.45; G.tween(.5, q => { o.c.root.position.x = lerp(0, -X0 - 1, q); o.c.root.position.z = -.7 * Math.min(1, q * 4); }, 'lin', () => { g.scene.remove(o.c.root); G.dispose(o.c.root); leaving = leaving.filter(x => x !== o); }); };
    const clearItem = () => { if (it) { g.scene.remove(it); G.dispose(it); it = null; } }, showItem = m => { clearItem(); it = prop(menu[m][0]); it.position.set(g.portrait ? 1.12 : 1.55, 2, .5); g.scene.add(it); G.pop(it, g.portrait ? .85 : 1.05); };

    /* ── 소개: 한 명씩 얼굴과 주문을 보여 준다 ── */
    const intro = () => {
      const r = regs[day][step]; state = 'intro'; if (cur) leave(); clearItem(); wait = 99;
      g.say(day ? $t('새 단골이 생겼어요! 잘 봐 두어요') : $t('단골이 와요. 겉모습과 주문을 함께 외워요'));
      if (!ui || !ui.matches?.('.regular-intro')) { ui = g.controls(`<button class="btn big primary">${$t('기억했어요!')}</button>`, 'regular-intro lside'); ui.querySelector('button').onclick = skip; }
      enter(r.look, () => { if (state !== 'intro') return; showItem(r.item); cur.c.talk(1); G.sfx('pop'); g.say($t`<b>${r.look.label}</b> · 단골 ${known.length + 1}번<br>“저는 늘 <b>${menu[r.item][1]}</b>!”`); wait = LOOKAT; floatT = 0; });
    };
    const skip = () => { if (state !== 'intro' || wait > 50 || wait > LOOKAT - .35) return; G.sfx('tap'); introNext(); };
    const introNext = () => { known.push(regs[day][step]); if (++step < regs[day].length) return intro(); clearItem(); leave(); open(); };

    /* ── 장사: 뒤섞여 돌아온 손님 ── */
    const open = () => { line = plan(day); pos = 0; state = 'busy'; board(); g.say($t`<b>${day + 1}번째 날</b> 장사를 시작해요!<br>늘 먹던 것을 바로 내줘요`); G.sfx('open'); boss.act('cheer', 1); wait = 1; after = visit; };
    let after = null;
    const board = () => { ui = g.controls(menu.map((m, i) => `<button class="btn regular-item" data-i="${i}" aria-label="${m[1]}"><i>${i + 1}</i><img src="${pic(m)}" alt="">${m[1]}</button>`).join('') + `<button class="btn regular-new" data-new>${$t('👋 처음 오신 손님')}</button><button class="btn regular-note" data-book></button>`, 'regular lside'); ui.querySelectorAll('[data-i]').forEach(b => b.onclick = () => choose(+b.dataset.i)); ui.querySelector('[data-new]').onclick = () => choose('new'); ui.querySelector('[data-book]').onclick = book; bookText(); };
    const bookText = () => { const b = ui.querySelector('[data-book]'); b.textContent = $t`📒 수첩 ${books}`; b.disabled = !books; };
    const mark = () => ui.querySelectorAll('[data-i]').forEach(b => { b.classList.toggle('on', got.includes(+b.dataset.i)); b.classList.toggle('no', !!cur?.bad?.includes(+b.dataset.i)); });
    const ask = text => { g.say(`${text}<span class="regular-wait"><i></i></span>`); bar = document.querySelector('#game .regular-wait i'); };
    const visit = () => {
      clearItem(); got = []; const v = line[pos]; state = 'busy'; wait = 99;
      enter(v.r.look, () => { Object.assign(cur, { v, tries: 0, bad: [], book: false }); const pool = [0, 1, 2, 3, 4, 5].filter(i => i !== v.r.item); cur.plus = v.plus ? pick(pool) : -1; cur.need = [v.r.item, ...(v.plus ? [cur.plus] : [])]; left = PAT; state = 'ask'; mark(); G.sfx('pop'); cur.c.talk(.8);
        ask(v.plus ? $t`“늘 먹던 거에 <b>${menu[cur.plus][1]}</b> 하나 더요!”` : v.back ? $t('“또 왔어요! 저 기억하시죠?”') : v.isNew ? $t('“안녕하세요!”') : pick([$t('“안녕하세요!”'), $t('“저 왔어요!”'), $t('“좋은 아침이에요!”')])); });
    };
    const fly = i => { const o = prop(menu[i][0]), n = got.length - 1, tx = cur.need.length > 1 ? (n ? .38 : -.38) : 0; g.scene.add(o); o.scale.setScalar(.62); G.tween(.28, q => o.position.set(lerp(sx * .5, tx, q), lerp(.2, .88, q) + Math.sin(q * 3.14) * .5, lerp(3, 1.4, q)), 'out'); (cur.tray ||= []).push(o); };
    const clearTray = o => (o.tray || []).forEach(p => { G.tween(.25, q => p.scale.setScalar(.62 * (1 - q) + .001), 'lin', () => { g.scene.remove(p); G.dispose(p); }); });
    const choose = i => {
      if (state !== 'ask') return; const v = cur.v, r = v.r;
      if (i === 'new') { if (v.isNew) return welcome(); return wrong('new'); }
      if (got.includes(i) || cur.bad.includes(i)) return;
      if (v.isNew || !cur.need.includes(i)) return wrong(i);
      got.push(i); G.sfx('tap'); fly(i); mark(); if (got.length < cur.need.length) { ask($t`좋아요! <b>${i === r.item ? menu[cur.plus][1] : $t('늘 먹던 것')}</b>도 함께 드려요`); left = Math.min(PAT, left + 2); return; }
      finish(true, $t`“역시! <b>${menu[r.item][1]}</b>, 기억해 주셨네요!”`, v.back ? $t('다시 온 손님을 알아봤어요!') : cur.tries ? $t('이번엔 맞았어요!') : $t('단골 만족!'));
    };
    /* 처음 온 손님은 먼저 인사하고 주문을 묻는다. 그러면 스스로 알려 준다. */
    const welcome = () => { const r = cur.v.r; boss.act('wave', 1); got.push(r.item); fly(r.item); showItem(r.item); finish(true, $t`“반갑게 맞아 줘서 고마워요. <b>${menu[r.item][1]}</b> 주세요!”`, $t('첫인사 최고!')); };
    const wrong = i => {
      const v = cur.v, r = v.r; cur.tries++; slips++; cur.first ??= i; if (i !== 'new') cur.bad.push(i); cur.c.mood('sad', 1.2); mark();
      const name = r.look.label; if (cur.tries > 1) return finish(false, v.isNew ? $t('“저는 오늘 처음 왔어요…”') : $t`“저는 늘 <b>${menu[r.item][1]}</b>인데…”`, $t('손님이 서운해해요'));
      g.miss(i === 'new' ? $t('단골이에요!') : v.isNew ? $t('못 보던 얼굴이에요') : $t('그건 아니에요'), 0, low ? 1.2 : 3.1, 0); left = Math.min(PAT, left + 3);
      ask(i === 'new' ? $t`“저 단골인데요! <b>${name}</b>요!”` : v.isNew ? $t('“어? 저는 여기서 산 적이 없는데요?”') : $t('“음, 그거 말고요. 한 번 더 떠올려 봐요!”'));
    };
    const finish = (ok, words, cheer) => {
      const v = cur.v, r = v.r, o = cur; state = 'busy'; done++; bar = null; const sc = !ok ? 0 : (o.tries ? .3 : 1) * (o.book ? .6 : 1), clean = ok && !o.tries; total += sc; if (ok && !o.tries && left > PAT * .55) quick++;
      v.isNew ? (st.neu++, clean && st.neuOk++) : (st.reg++, clean && st.regOk++);
      log.push({ ok: clean, look: r.look.label, item: menu[r.item][1], v, first: o.first, book: o.book, late: !ok && left <= 0 });
      g.say(words); if (ok) { o.c.act('cheer', .9); o.c.mood('happy', 1.4); g.hit(cheer, 0, low ? 1.2 : 3.1, 0); g.fx.burst(0, 1.9, .8, ['#ff8fa3', '#ff6f7f', '#fff', '#ffcf45'], clean ? 22 : 10, 3.4); if (clean) boss.act('cheer', .9); G.sfx('register'); } else { o.c.act('sad', 1); g.miss(cheer, 0, low ? 1.2 : 3.1, 0); if (!v.isNew) showItem(r.item); boss.act('think', 1); }
      wait = ok ? .85 : 1; after = () => { clearTray(o); clearItem(); leave(); if (++pos < line.length) return visit(); if (day) { state = 'end'; g.finish(); return; } day = 1; step = 0; intro(); };
    };
    /* 고객 수첩: 이 손님의 기록을 찾아본다. 대신 기억으로 맞힌 것보다 점수가 낮다. */
    const book = () => { if (state !== 'ask' || !books || cur.book) return; books--; st.book++; cur.book = true; bookText(); G.sfx('open'); const r = cur.v.r; if (cur.v.isNew) ask($t('📒 수첩에 없는 얼굴이에요')); else { showItem(r.item); ask($t`📒 <b>${r.look.label}</b> · 늘 ${menu[r.item][1]}${cur.v.plus ? ` ${$t`+ 오늘은 ${menu[cur.plus][1]}`}` : ''}`); } };
    intro();
    return {
      update(dt) {
        boss.update(dt, 0); cur?.c.update(dt, cur.walk ? 3 : 0); leaving.forEach(o => o.c.update(dt, 3));
        if (it) { floatT += dt; it.rotation.y = Math.sin(floatT * 2) * .4; it.position.y = 2 + Math.sin(floatT * 3) * .06; }
        if (state === 'intro') { if (wait < 50 && (wait -= dt) <= 0) introNext(); return; }
        if (state === 'ask') { left -= dt; if (bar) { bar.style.width = clamp(left / PAT, 0, 1) * 100 + '%'; bar.classList.toggle('hot', left < 3.5); } if (left <= 0) { left = 0; cur.first ??= 'late'; finish(false, cur.v.isNew ? $t('“아무도 인사를 안 해 주네요…”') : $t`“바쁘신가 봐요… 늘 <b>${menu[cur.v.r.item][1]}</b>인데.”`, $t('너무 오래 기다렸어요')); } return; }
        if (state === 'busy' && wait < 50 && (wait -= dt) <= 0) { const f = after; after = null; wait = 99; f?.(); }
      },
      down(p) { if (state === 'intro' && cur && g.ray(p, [cur.c.root])) skip(); },
      key(k) { if (state === 'intro') { if (k === ' ' || k === 'Enter') skip(); return; } if (/^[1-6]$/.test(k)) choose(+k - 1); if (k === '0') choose('new'); if (/^[nNㅜ]$/.test(k)) book(); },
      /* 아무거나 눌러 보는 것보다 떠올려 보는 편이 낫도록 틀린 만큼 조금 깎는다. */
      perf: () => .2 + .82 * Math.max(0, total - slips * .12) / all + .1 * quick / all, status: () => state === 'intro' ? $t`👀 단골 ${known.length + 1}명째` : `💗 ${st.regOk + st.neuOk}/${all}`,
      detail: () => $t`단골 만족 ${st.regOk}/${st.reg} · 새 손님 인사 ${st.neuOk}/${st.neu}`,
      notes() {
        const out = [], bad = log.filter(l => !l.ok), rate = st.reg ? Math.round(st.regOk / st.reg * 100) : 0;
        out.push({ ok: rate >= 70, t: $t`다시 온 단골 ${st.reg}번 가운데 <b>${st.regOk}번</b>을 한 번에 기억했어요 (${rate}%)`, y: rate >= 70 ? $t('나를 기억해 주는 가게에는 또 가고 싶어져요. 그래서 단골이 늘면 매출이 꾸준해요.') : $t('기억해 주지 못하면 단골도 다른 가게로 갈 수 있어요. 특징과 주문을 짝지어 외워 봐요.') });
        bad.slice(0, 2).forEach(l => { const what = l.late ? $t('너무 오래 기다리게 했어요') : l.first === 'new' ? $t('처음 온 손님으로 착각했어요') : l.v.isNew ? $t('단골로 착각했어요') : $t`${menu[l.first]?.[1] || $t('다른 것')} 쪽으로 헷갈렸어요`; out.push({ ok: false, t: `<b>${l.look}</b> · ${what}`, y: l.v.isNew ? $t('처음 온 손님에게는 먼저 인사하고 무엇이 필요한지 물어봐야 해요.') : $t`정답은 ${l.item}. ‘${l.look}’ 하고 이름을 붙이면 주문이 함께 떠올라요.` }); });
        if (st.neu && st.neuOk === st.neu) out.push({ ok: true, t: $t('처음 온 손님을 모두 알아보고 인사했어요'), y: $t('첫 방문이 즐거우면 다시 와요. 단골도 처음에는 모두 새 손님이었어요.') });
        if (st.book) out.push({ ok: true, t: $t`고객 수첩을 <b>${st.book}번</b> 봤어요`, y: $t('손님 정보를 적어 두면 직원이 바뀌어도 똑같이 대접할 수 있어요. 대신 꼭 필요한 것만 적고 안전하게 지켜야 해요.') });
        if (hard) { const plus = log.filter(l => l.v.plus), n = plus.filter(l => l.ok).length; if (plus.length) out.push({ ok: n >= plus.length / 2, t: $t`“하나 더” 주문 ${plus.length}번 가운데 ${n}번을 바로 챙겼어요`, y: $t('단골이 하나씩 더 사면 손님 수가 그대로여도 매출이 늘어요.') }); }
        return out.slice(0, 5);
      },
      bot() { if (state === 'intro') return; if (state === 'ask') choose(cur.v.isNew ? 'new' : cur.need.find(i => !got.includes(i))); },
      now: () => ({ state, cur, menu })
    };
  }
};
G.PLAY.regular.looks = [...LOOKS, ...TWINS.flat(), ...NEWBIES];
})();
