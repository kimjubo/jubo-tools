/* 소리: audio/의 녹음 파일을 필요할 때 읽어 장면에 맞게 이어 튼다. 곡과 효과음을 만드는 코드는 audio/src에 있다. */
'use strict';
(() => {
const VER = '3d-36', LAG = .1, packs = {}, bufs = {}, jobs = {}, last = {}, used = [];
const S = G.audio = { ctx: null, music: .5, sfx: .7, now: {}, /** main.js가 채운다: { music, air, soft, fast, winter } */ scene: () => ({}) };
S.pack = (k, meta, b64) => { packs[k] = { meta, b64 }; };
const script = k => packs[k] || bufs[k] ? Promise.resolve() : new Promise((ok, no) => { const e = document.createElement('script'); e.src = `audio/${k}.js?v=${VER}`; e.onload = () => { e.remove(); ok(); }; e.onerror = () => { e.remove(); no(Error('소리 파일을 읽지 못함: ' + k)); }; document.head.append(e); });
const decode = async k => {
  if (bufs[k]) return bufs[k]; await script(k); const { meta, b64 } = packs[k], s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const data = await new Promise((ok, no) => S.ctx.decodeAudioData(u.buffer, ok, no)); delete packs[k]; let lag = 0;
  if (k === 'sfx') { const x = data.getChannelData(0), n = data.sampleRate * .4; for (let i = 0; i < n; i++) if (Math.abs(x[i]) > .3) { lag = i / data.sampleRate - LAG; break; } }
  return bufs[k] = { data, meta, lag };
};
const load = k => jobs[k] ??= decode(k).catch(e => { delete jobs[k]; throw e; });

S.start = () => {
  if (S.ctx) { if (S.ctx.state !== 'running' && !document.hidden) S.ctx.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = S.ctx = new C({ latencyHint: 'interactive' }), gain = () => c.createGain();
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15; lim.connect(c.destination);
  S.mg = gain(); S.duck = gain(); S.tone = c.createBiquadFilter(); S.tone.type = 'lowpass'; S.tone.frequency.value = 18000; S.tone.Q.value = .4; S.ag = gain(); S.sg = gain();
  S.duck.connect(S.tone).connect(S.mg).connect(lim); S.ag.connect(lim); S.sg.connect(lim); S.volume(); load('sfx').catch(() => {}); setInterval(S.follow, 250); S.follow();
};
S.volume = () => { if (!S.ctx) return; const t = S.ctx.currentTime, set = (g, v) => g.gain.setTargetAtTime(v, t, .04); set(S.mg, S.music ** 1.4 * 1.15); set(S.ag, S.sfx ** 1.4 * 1.1); set(S.sg, S.sfx ** 1.2 * 1.15); };

/* ── 배경음악·환경음 ── 장면이 바뀌면 다음 곡을 읽은 뒤 서로 겹쳐 넘긴다. */
const fadeOut = (v, s) => { const t = S.ctx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, s / 3); v.src.stop(t + s * 2); };
async function turn(ch, k, out, s) {
  const cur = S.now[ch]; if ((cur?.k ?? null) === (k ?? null)) return; const me = S.now[ch] = { k }, live = cur?.src ? cur : cur?.old; if (!k) { if (live) fadeOut(live, s); return; } me.old = live;
  let b; try { b = await load(k); } catch { if (S.now[ch] === me) { S.now[ch] = me.old ?? {}; S.retry = performance.now() + 15000; } return; }
  if (S.now[ch] !== me) return; const c = S.ctx, t = c.currentTime, src = c.createBufferSource(), g = c.createGain(); src.buffer = b.data; src.loop = true; src.loopStart = .15; src.loopEnd = .15 + b.meta.sec; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (me.old ? s : .12)); src.connect(g).connect(out); src.start(t, ch === 'air' ? Math.random() * b.meta.sec : .2); if (me.old) fadeOut(me.old, s); Object.assign(me, { src, g, t0: t, old: null });
  if (ch === 'music') { const i = used.indexOf(k); if (i >= 0) used.splice(i, 1); used.push(k); while (used.length > 3) { const o = used.shift(); delete bufs[o]; delete jobs[o]; } }
}
/* 곡 목록을 받으면 한 곡을 두 번 돌린 뒤 다음 곡으로 넘긴다. 다른 장면에 다녀와도 다음 곡부터 튼다. */
const heard = {}, pickSong = m => {
  if (!Array.isArray(m)) return m; const cur = S.now.music, key = m[0], at = cur ? m.indexOf(cur.k) : -1;
  if (at >= 0 && !(m.length > 1 && cur.src && S.ctx.currentTime - cur.t0 > bufs[cur.k].meta.sec * 2 - 1.5)) return heard[key] = cur.k;
  return heard[key] = m[((at >= 0 ? at : m.indexOf(heard[key])) + 1) % m.length];
};
let soft = false, dip = 0;
S.follow = () => {
  if (S.ctx?.state !== 'running' || performance.now() < (S.retry || 0)) return; if (!bufs.sfx) load('sfx').catch(() => { S.retry = performance.now() + 15000; }); const q = S.scene(), t = S.ctx.currentTime; turn('music', S.music > 0 ? pickSong(q.music) : null, S.duck, 1.4); turn('air', S.sfx > 0 ? q.air : null, S.ag, 2);
  if (soft !== !!q.soft) { soft = !!q.soft; S.tone.frequency.setTargetAtTime(soft ? 1500 : 18000, t, .12); } S.duck.gain.setTargetAtTime(t < dip ? .28 : soft ? .75 : 1, t, t < dip ? .06 : .35);
  const m = S.now.music; if (m?.src) m.src.playbackRate.setTargetAtTime(q.fast ? 1.06 : 1, t, .15);
};
S.dip = s => { if (S.ctx) { dip = S.ctx.currentTime + s; S.follow(); } };

/* ── 효과음 ── */
const VARY = { step: ['step1', 'step2', 'step3', 'step4', 'step5', 'step6'], snow: ['snow1', 'snow2', 'snow3', 'snow4'] }, LOUD = { win: 3.2, lose: 2.6 };
const shot = (k, rate, vol) => { const b = bufs.sfx, m = b?.meta[k]; if (!m || S.ctx?.state !== 'running' || !S.sfx) return; const t = S.ctx.currentTime, src = S.ctx.createBufferSource(), g = S.ctx.createGain(); src.buffer = b.data; src.playbackRate.value = rate; g.gain.value = vol; src.connect(g).connect(S.sg); src.start(t, m[0] + b.lag, m[1] + .03); };
G.sfx = (n, o = {}) => { const now = performance.now(); if (now - (last[n] || 0) < 35) return; last[n] = now; if (n === 'step' && S.scene().winter) n = 'snow'; const v = VARY[n], j = v ? .08 : n in LOUD || n === 'count' || n === 'go' ? 0 : .015; if (LOUD[n]) S.dip(LOUD[n]); shot(v ? G.pick(v) : n, (o.rate || 1) * (1 + (Math.random() - .5) * 2 * j), o.vol || 1); };
/** 연속 성공은 음계를 따라 올라간다. */
G.combo = n => G.sfx(n > 2 ? 'great' : 'good', { rate: 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, Math.max(0, n - 1))] / 12) });
/** 말소리: 글자의 첫소리와 모음에 맞는 짧은 소리를 낸다. */
const MED = 'aeaeveveoaeeouveiuxxi', INI = 'kknkknnkkss ssskkks';
G.voice = (ch, pitch = 1) => { const c = ch.charCodeAt(0) - 44032; let k; if (c >= 0 && c < 11172) { const i = INI[Math.floor(c / 588)]; k = 'v' + MED[Math.floor(c % 588 / 28)] + (i === ' ' ? '' : i); } else if (/[\p{L}\d]/u.test(ch)) { const c = ch.charCodeAt(0); k = 'v' + 'aeiou'[c % 5] + ['', 'k', 'n', 's'][(c >> 2) % 4]; } else return; shot(k, pitch * (.94 + Math.random() * .14), .62); };
document.addEventListener('visibilitychange', () => { if (S.ctx) document.hidden ? S.ctx.suspend() : S.ctx.resume(); });
/** 첫 곡과 효과음은 미리 받아 둔다. */
S.warm = () => { for (const k of ['sfx', 'title']) script(k).catch(() => {}); };
})();
