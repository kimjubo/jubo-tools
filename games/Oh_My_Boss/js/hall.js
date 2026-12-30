/* 연말 총회: 걱정하는 이웃(주주)에게 알맞은 동료가 근거 있는 답을 한다. 규칙은 engine.js의 hall* 함수에 있다. */
'use strict';
(() => {
const B = Boss, $ = q => document.querySelector(q), money = B.won;
G.WORRY = [['🎁', $t('품질'), $t('제품')], ['💗', $t('사람'), $t('서비스')], ['📣', $t('앞날'), $t('홍보')]];
const FOLK = [['sheep', $t('포근 할머니')], ['fox', $t('날쌘 기자')], ['pig', $t('든든 농부')], ['rabbit', $t('깡총 선생님')], ['frog', $t('퐁당 어부')], ['duck', $t('뒤뚱 우체부')], ['bear', $t('우람 목수')], ['cat', $t('새침 화가')]];
G.SPEECH = { boss: $t('이기면 경험 +1'), proof: $t('틀린 답 하나를 지워요'), calm: $t('틀려도 지지율이 안 내려가요'), charm: $t('맞히면 지지율 +3 더') };
/* 해마다 첫 품질 질문은 우리 회사의 진짜 숫자를 묻는다. */
const reportQuestion = base => { const p = base.profit, d = Math.max(100, Math.round(Math.abs(p) * .035) * 10); return [$t('올해 순이익은 모두 얼마였나요?'), [money(p), money(p + d), money(p - Math.round(d * .8))], $t`올해 네 분기의 순이익을 더하면 ${money(p)}이에요. 준비 화면의 보고서에 있었어요.`]; };

G.playHall = (s, esc) => new Promise(done => {
  const el = $('#hall'), base = B.hallBase(s), listed = s.listed, folk = listed ? $t('주주') : $t('이웃'), shot = id => id === null ? G.bossShot(s.avatar) : G.staffShot(id), nameOf = id => id === null ? esc(s.avatar.name) : B.people[id][0];
  const all = [null, ...s.staff.map(p => p.id)], power = id => { const m = B.hallStart(s, [id]).team[0]; return { m, v: m.power.map(x => Math.round(x * 10)) }; }, info = new Map(all.map(id => [id, power(id)]));
  /* 처음에는 걱정마다 가장 잘 답할 사람을 골라 둔다. */
  let team = []; for (let k = 0; k < 3; k++) { const b = all.filter(id => !team.includes(id)).sort((a, c) => info.get(c).v[k] - info.get(a).v[k])[0]; if (b !== undefined) team.push(b); }
  let h = null, sel = 0, mem = null, opts = [], result = null, askedReport = false, lock = false; const picked = new Map();
  /* 질문하는 이웃은 움직이는 3D 모델이다. 말하고, 안심하면 웃고, 답이 틀리면 갸웃한다. */
  let crowd = [], live = null, raf = 0, before = 0;
  const paint = dt => live.paint(dt, [...el.querySelectorAll('.folk canvas')]), tick = t => { raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - before) / 1000); before = t; if (!document.hidden) paint(Math.max(.001, dt)); };
  const enter = () => { crowd = h.rows.map(r => { const c = G.animal(FOLK[r.who][0], { shirt: '#6fb6d9' }); c.root.rotation.y = .15; return c; }); live = G.livePortraits(crowd); before = performance.now(); raf = requestAnimationFrame(tick); }, leave = () => { cancelAnimationFrame(raf); live.dispose(); };
  const ask = () => { if (h.rows[sel].doubt > 0) { crowd[sel].talk(1.8); crowd[sel].act('wave', 1.1); } };
  const react = x => { const c = crowd[sel]; c.talk(0); if (x.won) { c.act('cheer', 2.6); c.mood('happy', 1e9); } else if (x.ok) { c.act(null, 0); c.mood('happy', 2.6); } else { c.act('think', 2.6); c.mood('sad', 2.6); } };
  const nums = G.statBars;
  /* 질문은 이웃마다 한 번 정해지면 답할 때까지 바뀌지 않는다. */
  const question = i => { const r = h.rows[i], key = i + ':' + r.kind + ':' + r.q; if (!picked.has(key)) { const real = r.kind === 0 && !askedReport; if (real) askedReport = true; picked.set(key, real ? reportQuestion(base) : G.MEET[r.kind][r.q]); } return picked.get(key); };
  const head = () => `<div class="hhead"><div><span class="tag">${$t`${base.y + 1}년째 연말`}</span><h2>${listed ? $t('연말 주주총회') : $t('연말 이웃 보고회')}</h2></div>${h ? `<div class="row turnrow">${step || result ? '' : `<button class="btn help" data-help>${$t('❓ 방법')}</button>`}<div class="turns">${$t`남은 차례 <b>${Math.max(0, h.rounds - h.round + 1)}</b>`}</div></div>` : ''}</div>`;
  const bar = v => `<div class="support"><div class="slabel"><span>${$t('👏 지지율')}</span><b>${v}%</b></div><div class="sbar" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${$t('지지율')}"><i class="${v >= 50 ? 'ok' : ''}" style="width:${v}%"></i><s></s></div><small>${$t('끝날 때 50%를 넘기거나, 모두의 걱정을 풀면 성공이에요.')}</small></div>`;

  function prep() {
    el.innerHTML = `<div class="hallbox prep">${head()}<div class="hcols"><div class="card"><h3>${$t('📊 올해 보고서')}</h3><table><tr><td>${$t('올해 순이익')}</td><td><b>${money(base.profit)}</b></td></tr>${base.y ? `<tr><td>${$t('지난해 순이익')}</td><td>${money(base.last)}</td></tr>` : ''}${base.why.map(([t, v]) => `<tr><td>${t}</td><td class="${v < 0 ? 'down' : 'up'}">${v < 0 ? '−' : '+'}${Math.abs(v)}</td></tr>`).join('')}<tr class="sum"><td>${$t('시작 지지율')}</td><td>${base.support}%</td></tr></table></div><div class="card"><h3>${$t('이렇게 해요')}</h3><p>${$t('1. 걱정하는 분을 직접 골라요. 순서는 마음대로예요.')}</p><p>${$t('2. 그 걱정을 잘 아는 동료를 골라요.')}</p><p>${$t('3. 가장 근거 있는 답을 골라요.')}</p><p class="hmatch">${G.WORRY.map(w => `<span>${$t`${w[0]} ${w[1]} 걱정 → <b>${w[2]}</b> 능력`}</span>`).join('')}</p></div></div><h3>${$t`함께 나갈 세 사람 <small>${team.length}/3</small>`}</h3><div class="hteam pick">${all.map(id => { const q = info.get(id); return `<button class="hm" data-t="${id}" aria-pressed="${team.includes(id)}"><img src="${shot(id)}" alt=""><b>${nameOf(id)}</b>${nums(q.v)}<small>${G.SPEECH[q.m.skill]}</small></button>`; }).join('')}</div><button class="btn primary big" data-go ${team.length ? '' : 'disabled'}>${$t('발표 시작하기')}</button></div>`;
  }
  function talk() {
    const r = h.rows[sel], w = G.WORRY[r.kind], q = question(sel);
    if (result) return `<div class="htalk tail ${result.ok ? 'good' : 'bad'}" aria-live="polite"><h3>${result.ok ? result.won ? $t`😊 ${result.who}의 걱정이 모두 풀렸어요!` : $t('🙂 고개를 끄덕였어요') : $t('🤔 고개를 갸웃했어요')}</h3>${result.ok && !result.boss ? '' : `<p>${result.boss ? $t('사장님의 답은') : $t('좋은 답은')} <b>“${result.right}”</b></p>`}<p>${result.why}</p><p class="effs"><span class="eff ${result.support < 0 ? 'down' : 'up'}">${$t`👏 지지율 ${result.support < 0 ? '−' : '+'}${Math.abs(result.support)}`}</span>${result.hit ? `<span class="eff up">${$t`걱정 −${result.hit}`}</span>` : ''}</p><button class="btn primary" data-next>${B.hallOver(h) ? $t('결과 보기') : $t('다음 차례')}</button></div>`;
    return `<div class="htalk tail"><span class="tag">${$t`${w[0]} ${w[1]} 걱정`}</span><h3>“${q[0]}”</h3>${mem === null ? `<p class="fine">${$t`아래에서 누가 답할지 골라요. <b>${w[2]}</b> 능력이 높을수록 잘 설득해요.`}</p>` : `<div class="hopts">${opts.map(i => `<button class="btn choice" data-o="${i}">${q[1][i]}</button>`).join('')}</div>`}</div>`;
  }
  function draw() {
    const r = h.rows[sel], tired = h.team.every(m => m.breath < 1);
    el.innerHTML = `<div class="hallbox" style="--at:${sel + .5};--n:${h.rows.length}">${head()}${bar(h.support)}<div class="folk n${h.rows.length}">${h.rows.map((q, i) => { const f = FOLK[q.who], ok = q.doubt <= 0; return `<button data-f="${i}" class="${ok ? 'ok' : ''}" aria-pressed="${i === sel}" ${ok || result ? 'disabled' : ''}><canvas aria-hidden="true"></canvas><b>${f[1]}</b>${ok ? `<span class="tag">${$t('😊 안심했어요')}</span>` : `<span class="tag off">${G.WORRY[q.kind][0]} ${G.WORRY[q.kind][1]}</span>`}<span class="doubt" aria-label="${$t`남은 걱정 ${q.doubt}`}"><i style="width:${q.doubt / q.max * 100}%"></i></span><small>${ok ? $t('걱정 끝') : `${$t('걱정')} ` + q.doubt}</small></button>`; }).join('')}</div>${talk()}<div class="hteam">${h.team.map((m, i) => { const v = info.get(m.id).v; return `<button class="hm" data-m="${i}" aria-pressed="${mem === i}" ${m.breath < 1 || result ? 'disabled' : ''}><img src="${shot(m.id)}" alt=""><b>${nameOf(m.id)}</b>${nums(v, r.kind)}<small>${m.breath < 1 ? $t('숨이 차요') : $t`설득 힘 ${B.hit(m, r.kind)}`} · ${'💬'.repeat(m.breath) || '–'}</small></button>`; }).join('')}</div>${result ? '' : `<div class="acts">${h.boss ? `<button class="btn" data-boss>${$t('🙋 사장이 직접 나서요 <small>사장이 직접 나서서 설명합니다.</small>')}</button>` : ''}${tired && !h.boss ? `<button class="btn primary" data-end>${$t('여기서 마치기')}</button>` : ''}</div>`}</div>`; paint(.001); coach();
  }
  /* 튜토리얼: 처음 여는 총회에서 한 단계씩 짚어 준다. 짚은 곳만 누를 수 있고, 제목 옆 버튼으로 다시 볼 수 있다. */
  let step = s.quests.hallTip ? 0 : 1;
  const TIPS = [null,
    ['.folk', true, () => [$t('누구에게 먼저 답할지 골라요'), $t('질문하는 분은 <b>직접 고를 수 있어요.</b> 답하기 쉬운 걱정부터 골라도 좋아요. 한 분을 눌러 보세요!'), $t('다음')]],
    ['.htalk', false, () => [$t('고른 분의 질문이에요'), $t`말풍선 꼬리가 가리키는 분이 묻고 있어요. 지금은 <b>${G.WORRY[h.rows[sel].kind][1]}</b> 걱정이에요. 다른 분을 고르면 질문도 바뀌어요.`, $t('다음')]],
    ['.htalk + .hteam', true, () => [$t('답할 동료를 골라요'), $t`이 걱정에는 <b>${G.WORRY[h.rows[sel].kind][2]}</b> 능력이 중요해요. 노란 줄의 막대가 가장 긴 동료를 눌러 보세요!`]],
    ['.htalk', false, () => [$t('가장 근거 있는 답을 골라요'), $t('맞히면 걱정이 줄고 지지율이 올라요. 틀리면 지지율이 내려갈 수 있어요.')]],
    ['.htalk', false, () => [$t('이렇게 하면 돼요!'), $t('남은 차례 안에 되풀이해요. 동료는 답할 때마다 💬를 하나씩 써요. 어려운 질문에는 한 번 <b>사장이 직접 나서요</b>를 눌러 보세요.'), $t('알겠어요')]]];
  const coach = () => {
    if (!step) return; const [q, above, make] = TIPS[step], [head, text, go] = make(), t = el.querySelector(q), c = document.createElement('div'); t.classList.add('glow'); c.className = 'coach'; c.setAttribute('role', 'status');
    c.innerHTML = `<small>${$t`총회 배우기 ${step}/5`}</small><h3>${head}</h3><p>${text}</p><div class="row">${step < 5 ? `<button class="btn ghost" data-skip>${$t('건너뛰기')}</button>` : ''}${go ? `<button class="btn primary" data-tip>${go}</button>` : ''}</div>`; above ? t.before(c) : t.after(c); c.scrollIntoView({ block: 'center' });
  };
  const learned = () => { step = 0; s.quests.hallTip = true; };
  const next = () => { if (step === 5) learned(); result = null; mem = null; if (B.hallOver(h)) { leave(); el.hidden = true; el.innerHTML = ''; el.onclick = null; done(h); return; } if (h.rows[sel].doubt <= 0) sel = h.rows.findIndex(r => r.doubt > 0); ask(); draw(); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || lock) return; const d = b.dataset;
    if (d.skip !== undefined) { G.sfx('close'); learned(); return draw(); }
    if (d.tip !== undefined) { G.sfx('tap'); if (step === 5) learned(); else step++; return draw(); }
    if (d.help !== undefined) { G.sfx('open'); step = 1; mem = null; return draw(); }
    if (h && step && !b.closest('.glow')) return;
    if (d.f !== undefined && step === 1) step = 2; if (d.m !== undefined && step === 3) step = 4; if (d.o !== undefined && step === 4) step = 5;
    if (d.t !== undefined) { const id = d.t === 'null' ? null : +d.t; if (team.includes(id)) team = team.filter(x => x !== id); else { if (team.length > 2) team.shift(); team.push(id); } G.sfx('tap'); const y = el.scrollTop, x = el.querySelector('.pick').scrollTop; prep(); el.scrollTop = y; el.querySelector('.pick').scrollTop = x; el.querySelector(`[data-t="${d.t}"]`).focus({ preventScroll: true }); return; }
    if (d.go !== undefined) { h = B.hallStart(s, team); G.sfx('open'); enter(); ask(); draw(); el.scrollTop = 0; return; }
    if (d.f !== undefined) { if (sel !== +d.f) { sel = +d.f; mem = null; ask(); } G.sfx('tap'); draw(); el.querySelector(`[data-f="${d.f}"]`).focus({ preventScroll: true }); return; }
    if (d.m !== undefined) { if (mem !== +d.m) { mem = +d.m; opts = G.shuffle(h.team[mem].skill === 'proof' ? [0, 1 + (h.round + sel) % 2] : [0, 1, 2]); } G.sfx('tap'); draw(); el.querySelector('.htalk').scrollIntoView({ block: 'nearest' }); el.querySelector('[data-o]').focus({ preventScroll: true }); return; }
    if (d.o !== undefined || d.boss !== undefined) { const q = question(sel), boss = d.boss !== undefined, ok = boss || d.o === '0', x = boss ? B.hallBoss(h, sel) : B.hallSay(h, sel, mem, ok); if (!x) return; result = { ...x, ok, boss, right: q[1][0], why: q[2], who: FOLK[h.rows[sel].who][1] }; react(result); G.sfx(!ok ? 'bad' : x.won ? 'great' : 'good'); draw(); el.querySelector('.htalk').scrollIntoView({ block: 'nearest' }); el.querySelector('[data-next]').focus({ preventScroll: true }); return; }
    if (d.next !== undefined) { G.sfx('tap'); return next(); }
    if (d.end !== undefined) { h.round = h.rounds + 1; next(); }
  };
  el.hidden = false; prep(); el.scrollTop = 0; el.querySelector('[data-go]').focus({ preventScroll: true });
});
})();
