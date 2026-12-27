/* node test.cjs: 경영 규칙·저장 호환·데이터 구성을 검사한다. 3D 화면은 브라우저에서 확인한다. */
const assert = require('node:assert/strict'), fs = require('node:fs'), B = require('./engine.js'), A = B.act, clone = o => JSON.parse(JSON.stringify(o));
let s = B.fresh(); assert.equal(B.level(s), 1); assert.equal(B.spend(s, 1600), false); assert.equal(B.spend(s, NaN), false); assert.equal(s.cash, 1500);
const f0 = B.forecast(s); s.stores[0].stats[0]++; assert(B.forecast(s).sales > f0.sales); s.stores[0].green = true; assert(B.forecast(s).overhead < f0.overhead); s.debt = 1000; s.bank = 500; assert.equal(B.forecast(s).interest, 30); assert.equal(B.forecast(s).deposit, 5);
{ const r = B.forecast(s), c = s.cash; B.settle(s, 1); assert.equal(s.cash, c + r.profit); assert.equal(s.turn, 1); assert.equal(s.stars, 6); }
s = B.fresh(); for (let i = 0; i < 80; i++) B.settle(s, 1); assert.equal(s.history.length, 20); assert.equal(B.level(s), 10); assert(s.log.length <= 30);
/* 실패한 행동은 상태를 바꾸지 않는다 */
s = B.fresh(); s.cash = 0; for (const fn of [() => A.upgrade(s, 0, 0), () => A.green(s, 0), () => A.buy(s, 1), () => A.hire(s, 1), () => A.train(s, 0), () => A.fire(s, 0), () => A.deposit(s, 100), () => A.withdraw(s, 1), () => A.loan(s, 3500), () => A.repay(s, 1), () => A.sell(s, 0), () => A.merge(s, 0, 1), () => A.list(s), () => A.issue(s), () => A.meeting(s, true), () => A.rescue(s), () => A.deposit(s, -5), () => A.deposit(s, NaN)]) { const b = clone(s); assert.equal(fn().ok, false); assert.deepEqual(clone(s), b); }
/* 가게·직원·금융 */
s = B.fresh(); s.cash = 50000; assert(A.buy(s, 1).ok && !A.buy(s, 1).ok); assert(A.buy(s, 2).ok); assert(A.hire(s, 1).ok && !A.hire(s, 1).ok); assert(A.assign(s, 1, 2).ok && !A.assign(s, 1, 4).ok); assert(A.train(s, 1).ok); assert(A.upgrade(s, 2, 0).ok); assert(A.merge(s, 1, 2).ok); assert.equal(s.staff[1].store, 1); assert.deepEqual(s.stores.find(b => b.id === 1).stats, [2, 2, 2]); assert(A.sell(s, 1).ok); assert.equal(s.staff[1].store, 0);
{ const n = B.net(s); A.deposit(s, 500); A.withdraw(s, 500); A.loan(s, 500); A.repay(s, 500); assert.equal(B.net(s), n); }
/* 상장·총회·증자·회생·열매 */
s = B.fresh(); s.cash = 50000; s.xp = 12; s.rep = 80; assert(A.list(s).ok && !A.list(s).ok); assert(A.issue(s).ok && !A.issue(s).ok); assert(A.meeting(s, true).ok && !A.meeting(s, true).ok); assert.equal(s.rep, 85); s.cash = 200000; assert(A.win(s).ok && !A.win(s).ok);
s = B.fresh(); s.cash = -4000; assert(A.canRescue(s) && A.rescue(s).ok); assert.equal(s.cash, 500); s = B.fresh(); s.cash = -100; assert(!A.canRescue(s));
s = B.fresh(); for (let i = 0; i < 3; i++) assert(A.find(s).ok); assert(!A.find(s).ok); s.turn = 1; assert(A.find(s).ok); s.turn = 2; assert(A.event(s) && A.answerEvent(s, true).ok && !A.event(s));
/* 2D판 저장을 그대로 이어받는다 */
const old = { version: 1, turn: 7, cash: 3210, debt: 500, bank: 100, stars: 8, xp: 9, rep: 70, listed: false, stock: 120, issued: false, staff: [{ id: 0, level: 2, store: 0 }], stores: [{ id: 0, stats: [3, 1, 1], green: true }, { id: 1, stats: [1, 1, 1], green: false }], history: [{ turn: 7, profit: 5, sales: 9, score: 1 }], log: ['a'], eventTurn: 6, won: false };
const up = B.load(clone(old)); for (const k of Object.keys(old)) assert.deepEqual(up[k], old[k]); assert.equal(up.avatar, null); assert(up.quests.work && up.quests.research && up.quests.expand); assert(B.load(clone(up)));
for (const bad of [null, {}, { ...old, version: 2 }, { ...old, cash: '1' }, { ...old, stores: [] }, { ...old, stores: [{ id: 9, stats: [1, 1, 1] }] }, { ...old, staff: [{ id: 0, level: 9, store: 0 }] }, { ...old, history: [{}] }, { ...old, log: [1] }]) assert.equal(B.load(bad), null);
assert.equal(B.safeAvatar({ face: 8, outfit: 0, pet: 0 }), null); assert(!/[<>]/.test(B.safeAvatar({ face: 1, outfit: 1, pet: 1, name: '<b>x</b>' }).name));
{ const q = B.fresh(); assert.equal(B.quest(q).id, 'work'); q.quests.work = true; assert.equal(B.quest(q).id, 'research'); }
/* 꾸미기 8종씩, 미니게임 11종, 참조 파일 */
const src = fs.readFileSync(__dirname + '/js/characters.js', 'utf8'), sec = (a, b) => (src.split(a)[1].split(b)[0].match(/\{ name: '/g) || []).length; assert.equal(sec('G.FACES = [', '\n];'), 8); assert.equal(sec('G.OUTFITS = [', '\n];'), 8); assert.equal(sec('G.PETS = [', '\n];'), 8); assert.equal((fs.readFileSync(__dirname + '/js/games.js', 'utf8').match(/^D\[\d+\] = \{/gm) || []).length, 11);
/* 문제: 가게별 손님 이야기 15개, 문서마다 틀린 말 3개, 총회 16개 */
{ const G = {}; new Function('G', fs.readFileSync(__dirname + '/js/questions.js', 'utf8'))(G); const all = Object.values(G.TALKS); assert.equal(all.length, 4); for (const l of all) { assert.equal(l.length, 15); for (const [q, a, why] of l) assert(q && why && a.length === 3 && new Set(a).size === 3); } assert.equal(new Set(all.flat().map(q => q[0])).size, 60); assert.equal(G.DOCS.length, 25); for (const d of G.DOCS) { const w = d.s.split('*').filter((_, i) => i % 2); assert(w.length === 3 && w.every(x => x.split('|').length === 3 && x.split('|')[0] !== x.split('|')[1]), d.t); } assert.equal(G.MEET.length, 16);
  const used = [...fs.readFileSync(__dirname + '/js/world.js', 'utf8').matchAll(/docs: \[([^\]]+)\]/g)].flatMap(m => m[1].split(',').map(Number)).sort((a, b) => a - b); assert.deepEqual(used, G.DOCS.map((_, i) => i)); }
/* 외관 단계 */
{ const b = { id: 0, stats: [1, 1, 1] }; assert.equal(B.stage(b), 1); assert.equal(B.toNext(b), 5); b.stats = [4, 2, 2]; assert.equal(B.stage(b), 2); assert.equal(B.toNext(b), 6); b.stats = [8, 5, 1]; assert.equal(B.stage(b), 3); assert.equal(B.toNext(b), 0); }
for (const [, p] of fs.readFileSync(__dirname + '/index.html', 'utf8').matchAll(/(?:src|href)="((?:js|vendor|style|engine)[^"?]*)/g)) assert(fs.existsSync(__dirname + '/' + p), p);
console.log('PASS: 경영 규칙, 실패 시 상태 보존, 상장·회생·이벤트, 2D판 저장 호환, 얼굴·옷·펫 각 8종, 미니게임 11종, 문제 묶음, 외관 단계');
