/* 연말 총회: 걱정하는 이웃(주주)에게 알맞은 동료가 근거 있는 답을 한다. 규칙은 engine.js의 hall* 함수에 있다. */
'use strict';
(() => {
const B = Boss, $ = q => document.querySelector(q), money = B.won;
G.WORRY = [['🎁', '품질', '제품'], ['💗', '사람', '서비스'], ['📣', '앞날', '홍보']];
const FOLK = [['sheep', '포근 할머니'], ['fox', '날쌘 기자'], ['pig', '든든 농부'], ['rabbit', '깡총 선생님'], ['frog', '퐁당 어부'], ['duck', '뒤뚱 우체부'], ['bear', '우람 목수'], ['cat', '새침 화가']];
G.SPEECH = { boss: '이기면 경험 +1', proof: '틀린 답 하나를 지워요', calm: '틀려도 지지율이 안 내려가요', charm: '맞히면 지지율 +3 더' };
/* 해마다 첫 품질 질문은 우리 회사의 진짜 숫자를 묻는다. */
const reportQuestion = base => { const p = base.profit, d = Math.max(100, Math.round(Math.abs(p) * .035) * 10); return ['올해 순이익은 모두 얼마였나요?', [money(p), money(p + d), money(p - Math.round(d * .8))], `올해 네 분기의 순이익을 더하면 ${money(p)}이에요. 준비 화면의 보고서에 있었어요.`]; };

G.playHall = (s, esc) => new Promise(done => {
  const el = $('#hall'), base = B.hallBase(s), listed = s.listed, folk = listed ? '주주' : '이웃', shot = id => id === null ? G.bossShot(s.avatar) : G.staffShot(id), nameOf = id => id === null ? esc(s.avatar.name) : B.people[id][0];
  const all = [null, ...s.staff.map(p => p.id)], power = id => { const m = B.hallStart(s, [id]).team[0]; return { m, v: m.power.map(x => Math.round(x * 10)) }; }, info = new Map(all.map(id => [id, power(id)]));
  /* 처음에는 걱정마다 가장 잘 답할 사람을 골라 둔다. */
  let team = []; for (let k = 0; k < 3; k++) { const b = all.filter(id => !team.includes(id)).sort((a, c) => info.get(c).v[k] - info.get(a).v[k])[0]; if (b !== undefined) team.push(b); }
  let h = null, sel = 0, mem = null, opts = [], result = null, askedReport = false, lock = false; const picked = new Map();
  const nums = (v, on) => `<span class="nums">${v.map((x, i) => `<i class="${i === on ? 'on' : ''}"><small>${G.WORRY[i][0]} ${G.WORRY[i][2]}</small>${x}</i>`).join('')}</span>`;
  /* 질문은 이웃마다 한 번 정해지면 답할 때까지 바뀌지 않는다. */
  const question = i => { const r = h.rows[i], key = i + ':' + r.kind + ':' + r.q; if (!picked.has(key)) { const real = r.kind === 0 && !askedReport; if (real) askedReport = true; picked.set(key, real ? reportQuestion(base) : G.MEET[r.kind][r.q]); } return picked.get(key); };
  const head = () => `<div class="hhead"><div><span class="tag">${base.y + 1}년째 연말</span><h2>${listed ? '연말 주주총회' : '연말 이웃 보고회'}</h2></div>${h ? `<div class="turns">남은 차례 <b>${Math.max(0, h.rounds - h.round + 1)}</b></div>` : ''}</div>`;
  const bar = v => `<div class="support"><div class="slabel"><span>👏 지지율</span><b>${v}%</b></div><div class="sbar" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="지지율"><i class="${v >= 50 ? 'ok' : ''}" style="width:${v}%"></i><s></s></div><small>끝날 때 50%를 넘기거나, 모두의 걱정을 풀면 성공이에요.</small></div>`;

  function prep() {
    el.innerHTML = `<div class="hallbox prep">${head()}<div class="hcols"><div class="card"><h3>📊 올해 보고서</h3><table><tr><td>올해 순이익</td><td><b>${money(base.profit)}</b></td></tr>${base.y ? `<tr><td>지난해 순이익</td><td>${money(base.last)}</td></tr>` : ''}${base.why.map(([t, v]) => `<tr><td>${t}</td><td class="${v < 0 ? 'down' : 'up'}">${v < 0 ? '−' : '+'}${Math.abs(v)}</td></tr>`).join('')}<tr class="sum"><td>시작 지지율</td><td>${base.support}%</td></tr></table></div><div class="card"><h3>이렇게 해요</h3><p>1. 걱정하는 ${folk}을 골라요.</p><p>2. 그 걱정을 잘 아는 동료를 골라요.</p><p>3. 가장 근거 있는 답을 골라요.</p><p class="hmatch">${G.WORRY.map(w => `<span>${w[0]} ${w[1]} 걱정 → <b>${w[2]}</b> 능력</span>`).join('')}</p></div></div><h3>함께 나갈 세 사람 <small>${team.length}/3</small></h3><div class="hteam pick">${all.map(id => { const q = info.get(id); return `<button class="hm" data-t="${id}" aria-pressed="${team.includes(id)}"><img src="${shot(id)}" alt=""><b>${nameOf(id)}</b>${nums(q.v)}<small>${G.SPEECH[q.m.skill]}</small></button>`; }).join('')}</div><button class="btn primary big" data-go ${team.length ? '' : 'disabled'}>발표 시작하기</button></div>`;
  }
  function talk() {
    const r = h.rows[sel], w = G.WORRY[r.kind], q = question(sel);
    if (result) return `<div class="htalk ${result.ok ? 'good' : 'bad'}" aria-live="polite"><h3>${result.ok ? result.won ? `😊 ${result.who}의 걱정이 모두 풀렸어요!` : '🙂 고개를 끄덕였어요' : '🤔 고개를 갸웃했어요'}</h3>${result.ok ? '' : `<p>좋은 답은 <b>“${result.right}”</b></p>`}<p>${result.why}</p><p class="effs"><span class="eff ${result.support < 0 ? 'down' : 'up'}">👏 지지율 ${result.support < 0 ? '−' : '+'}${Math.abs(result.support)}</span>${result.hit ? `<span class="eff up">걱정 −${result.hit}</span>` : ''}</p><button class="btn primary" data-next>${B.hallOver(h) ? '결과 보기' : '다음 차례'}</button></div>`;
    return `<div class="htalk"><span class="tag">${w[0]} ${w[1]} 걱정</span><h3>“${q[0]}”</h3>${mem === null ? `<p class="fine">아래에서 누가 답할지 골라요. <b>${w[2]}</b> 능력이 높을수록 잘 설득해요.</p>` : `<div class="hopts">${opts.map(i => `<button class="btn choice" data-o="${i}">${q[1][i]}</button>`).join('')}</div>`}</div>`;
  }
  function draw() {
    const r = h.rows[sel], tired = h.team.every(m => m.breath < 1);
    el.innerHTML = `<div class="hallbox">${head()}${bar(h.support)}<div class="folk n${h.rows.length}">${h.rows.map((q, i) => { const f = FOLK[q.who], ok = q.doubt <= 0; return `<button data-f="${i}" class="${ok ? 'ok' : ''}" aria-pressed="${i === sel}" ${ok || result ? 'disabled' : ''}><img src="${G.guestShot(f[0])}" alt=""><b>${f[1]}</b>${ok ? '<span class="tag">😊 안심했어요</span>' : `<span class="tag off">${G.WORRY[q.kind][0]} ${G.WORRY[q.kind][1]}</span>`}<span class="doubt" aria-label="남은 걱정 ${q.doubt}"><i style="width:${q.doubt / q.max * 100}%"></i></span><small>${ok ? '걱정 끝' : '걱정 ' + q.doubt}</small></button>`; }).join('')}</div>${talk()}<div class="hteam">${h.team.map((m, i) => { const v = info.get(m.id).v; return `<button class="hm" data-m="${i}" aria-pressed="${mem === i}" ${m.breath < 1 || result ? 'disabled' : ''}><img src="${shot(m.id)}" alt=""><b>${nameOf(m.id)}</b>${nums(v, r.kind)}<small>${m.breath < 1 ? '숨이 차요' : `설득 힘 ${B.hit(m, r.kind)}`} · ${'💬'.repeat(m.breath) || '–'}</small></button>`; }).join('')}</div>${result ? '' : `<div class="acts">${h.tea ? `<button class="btn" data-tea>🍵 차 한 잔 돌리기 <small>모두 💬 +1, 한 차례를 써요</small></button>` : ''}${tired && !h.tea ? '<button class="btn primary" data-end>여기서 마치기</button>' : ''}</div>`}</div>`;
  }
  const next = () => { result = null; mem = null; if (B.hallOver(h)) { el.hidden = true; el.innerHTML = ''; el.onclick = null; done(h); return; } if (h.rows[sel].doubt <= 0) sel = h.rows.findIndex(r => r.doubt > 0); draw(); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || lock) return; const d = b.dataset;
    if (d.t !== undefined) { const id = d.t === 'null' ? null : +d.t; if (team.includes(id)) team = team.filter(x => x !== id); else { if (team.length > 2) team.shift(); team.push(id); } G.sfx('tap'); const y = el.scrollTop, x = el.querySelector('.pick').scrollTop; prep(); el.scrollTop = y; el.querySelector('.pick').scrollTop = x; el.querySelector(`[data-t="${d.t}"]`).focus({ preventScroll: true }); return; }
    if (d.go !== undefined) { h = B.hallStart(s, team); G.sfx('open'); draw(); el.scrollTop = 0; return; }
    if (d.f !== undefined) { if (sel !== +d.f) { sel = +d.f; mem = null; } G.sfx('tap'); draw(); el.querySelector(`[data-f="${d.f}"]`).focus({ preventScroll: true }); return; }
    if (d.m !== undefined) { if (mem !== +d.m) { mem = +d.m; opts = G.shuffle(h.team[mem].skill === 'proof' ? [0, 1 + (h.round + sel) % 2] : [0, 1, 2]); } G.sfx('tap'); draw(); el.querySelector('.htalk').scrollIntoView({ block: 'nearest' }); el.querySelector('[data-o]').focus({ preventScroll: true }); return; }
    if (d.o !== undefined) { const q = question(sel), ok = d.o === '0', x = B.hallSay(h, sel, mem, ok); if (!x) return; result = { ...x, ok, right: q[1][0], why: q[2], who: FOLK[h.rows[sel].who][1] }; G.sfx(!ok ? 'bad' : x.won ? 'great' : 'good'); draw(); el.querySelector('.htalk').scrollIntoView({ block: 'nearest' }); el.querySelector('[data-next]').focus({ preventScroll: true }); return; }
    if (d.next !== undefined) { G.sfx('tap'); return next(); }
    if (d.tea !== undefined) { if (B.hallTea(h)) { G.sfx('coin'); next(); } return; }
    if (d.end !== undefined) { h.round = h.rounds + 1; next(); }
  };
  el.hidden = false; prep(); el.scrollTop = 0; el.querySelector('[data-go]').focus({ preventScroll: true });
});
})();
