// 효과음·말소리·환경음. 악기는 음악과 같은 것을 써서 한 세계의 소리로 들리게 한다.
import { SR, kit, midi, hz, biquad, around, rng, room, convolve, master } from './synth.mjs';
const { INST, DRUM, noise, tone, sum, gain, hit, run, bells, len } = kit, r = rng(404), TAU = Math.PI * 2;
/** [초, 소리, 크기]를 겹쳐 놓는다. */
const lay = (...L) => { const o = new Float32Array(Math.max(...L.map(([t, s]) => len(t) + s.length))); for (const [t, s, g = 1] of L) { const p = t ? len(t) : 0; for (let i = 0; i < s.length; i++) o[p + i] += s[i] * g; } return o; };
const N = (inst, n, d = .3, v = .8) => INST[inst](midi(n), d, v, r), D = k => DRUM[k](r), run2 = (list, inst, gap, d, v = .8, g = 1) => list.map((n, i) => [i * gap, N(inst, n, d, v), g]);
const bub = (f0, f1, d, a = .05) => { let p = 0; return hit(d, t => { p += TAU * (f0 + (f1 - f0) * Math.min(1, t / a)) / SR; return Math.sin(p) * Math.exp(-t / (d * .28)) * Math.min(1, t / .003); }); };
const metal = (fs, d, tau) => hit(d, t => fs.reduce((y, [f, a]) => y + a * Math.sin(TAU * f * t) * Math.exp(-t / (tau * (1 - f / 22000))), 0) * Math.min(1, t / .0008));
const sweep = (d, f0, f1, env, q = 1.2) => { const o = new Float32Array(len(d)); let l = 0, b = 0; for (let i = 0; i < o.length; i++) { const t = i / o.length, f = f0 * (f1 / f0) ** t, k = 2 * Math.sin(Math.PI * Math.min(f, 9000) / SR), h = r() * 2 - 1 - l - b / q; b += k * h; l += k * b; o[i] = b * env(t); } return o; };
const crunch = (d, n, f, q = 1) => lay(...Array.from({ length: n }, (_, i) => [r() * d, noise(r, .03, t => Math.exp(-t / .006), biquad('bp', f * (.7 + r() * .7), q)), .4 + r() * .6]));

/* 이름: [소리, 최고 크기, 울림] */
const SFX = {
  tap: () => [lay([0, bub(520, 880, .09, .03), .8], [0, D('w'), .28]), .42, .06],
  open: () => [lay(...run2(['G4', 'C5', 'E5', 'G5'], 'marimba', .045, .3, .75), [.02, sweep(.2, 700, 3200, t => Math.sin(Math.PI * t) ** 2 * .25)]), .5, .16],
  close: () => [lay(...run2(['E5', 'C5', 'G4'], 'marimba', .05, .3, .65), [0, sweep(.18, 2600, 600, t => Math.sin(Math.PI * t) ** 2 * .2)]), .42, .14],
  door: () => [lay([0, metal([[2093, 1], [5270, .5], [7900, .2]], 1.2, .4), .5], [.1, metal([[2637, 1], [6640, .5], [9400, .2]], 1.3, .45), .5], [.21, metal([[2093, 1], [5270, .4]], .9, .3), .24], [0, tone(.14, 190, 120, .03, .04), .5], [.02, noise(r, .1, t => Math.exp(-t / .03), biquad('lp', 1200)), .3]), .5, .2],
  coin: () => [lay([0, metal([[2489, 1], [6100, .5], [8700, .35]], .5, .09), .7], [.075, metal([[3322, 1], [7700, .5], [9900, .3]], .9, .24), .85]), .42, .14],
  register: () => [lay([0, D('r'), .7], [.03, crunch(.09, 14, 3000), .6], [.12, metal([[1975, .9], [2960, .8], [5220, .5], [7600, .3]], 1.5, .5), .8], [.14, tone(.2, 140, 80, .03, .06), .6], ...[.26, .33, .39, .47].map(t => [t, metal([[2900 + r() * 1400, 1], [7000 + r() * 1500, .5]], .3, .06), .3])), .55, .2],
  good: () => [lay(...run2(['E5', 'A5'], 'marimba', .07, .4, .85), [.07, N('celesta', 'A5', .5, .7), .8]), .5, .16],
  great: () => [lay(...run2(['E5', 'G5', 'B5', 'E6'], 'marimba', .06, .4, .85), ...run2(['E5', 'G5', 'B5', 'E6'], 'celesta', .06, .6, .75, .8), [.18, D('j'), .5]), .55, .2],
  bad: () => [lay([0, N('clarinet', 'Eb4', .1, .8)], [.13, N('clarinet', 'D4', .24, .8)], [0, N('pizz', 'Eb3', .2, .8), .7], [.13, N('pizz', 'D3', .2, .8), .7]), .46, .12],
  win: () => { const m = [['C5', 0, .16], ['C5', .18, .08], ['C5', .27, .08], ['F5', .36, .3], ['E5', .72, .16], ['F5', .9, .16], ['A5', 1.08, .8]], c = ['F4', 'A4', 'C5']; return [lay(...m.map(([n, t, d]) => [t, N('clarinet', n, d, .85), .75]), ...m.map(([n, t, d]) => [t, N('marimba', n, d, .85), .7]), ...m.map(([n, t]) => [t, N('celesta', n, .5, .7), .5]), ...c.map(n => [.36, N('nylon', n, .5, .7), .5]), ...['G4', 'Bb4', 'C5'].map(n => [.72, N('nylon', n, .4, .7), .5]), ...['F3', 'C4', 'F4', 'A4', 'C5'].map((n, i) => [1.08 + i * .014, N('nylon', n, 1.3, .8), .6]), [.36, N('bass', 'F2', .3, .9), .7], [.72, N('bass', 'C2', .3, .9), .7], [1.08, N('bass', 'F2', 1.2, .9), .8], [1.08, D('z'), .4], [1.08, D('t'), .4], [.36, D('k'), .7], [1.08, D('k'), .8]), .72, .24]; },
  lose: () => [lay([0, N('clarinet', 'A4', .22, .75)], [.28, N('clarinet', 'Ab4', .22, .72)], [.56, N('clarinet', 'G4', .22, .7)], [.84, N('clarinet', 'F4', .7, .7)], [0, N('pizz', 'F3', .3, .7), .7], [.28, N('pizz', 'E3', .3, .7), .7], [.56, N('pizz', 'Eb3', .3, .7), .7], [.84, N('bass', 'D2', .8, .8), .7], [.84, N('nylon', 'A3', .9, .5), .5]), .5, .24],
  count: () => [lay([0, N('marimba', 'G4', .3, .9)], [0, D('W'), .6]), .55, .14], go: () => [lay(...['C5', 'E5', 'G5', 'C6'].map((n, i) => [i * .008, N('marimba', n, .6, .9), .6]), [0, N('whistle', 'C6', .32, .8), .5], [0, D('j'), .7], [0, D('p'), .5]), .65, .2],
  step1: () => [lay([0, crunch(.045, 7, 1700, .7), .5], [0, tone(.07, 150, 85, .015, .018), .5]), .2, 0], step2: () => [lay([0, crunch(.05, 8, 1450, .7), .5], [0, tone(.07, 135, 80, .015, .018), .5]), .2, 0], step3: () => [lay([0, crunch(.045, 7, 1950, .7), .5], [0, tone(.07, 160, 90, .015, .018), .5]), .2, 0], step4: () => [lay([0, crunch(.055, 8, 1600, .7), .5], [0, tone(.07, 142, 82, .015, .018), .5]), .2, 0],
  snow1: () => [crunch(.09, 26, 2900, 1.4), .2, 0], snow2: () => [crunch(.1, 28, 2500, 1.4), .2, 0],
  hop: () => [lay([0, bub(300, 640, .16, .09), .8], [0, sweep(.14, 900, 2600, t => Math.sin(Math.PI * t) ** 2 * .22)]), .42, .05],
  crash: () => [lay([0, tone(.3, 190, 55, .03, .08)], [0, noise(r, .3, t => Math.exp(-t / .05), biquad('lp', 2600)), .8], [.02, crunch(.22, 24, 2300), .6], [.05, D('W'), .5], [.12, D('w'), .4], [.2, D('W'), .3]), .62, .12],
  smash: () => [lay([0, tone(.5, 130, 38, .05, .16), 1.1], [0, noise(r, .5, t => Math.exp(-t / .11), biquad('lp', 1500)), .9], [.01, crunch(.4, 46, 1300), .9], [.05, crunch(.5, 30, 3400), .5]), .75, .16],
  thud: () => [lay([0, tone(.2, 160, 62, .02, .06)], [0, noise(r, .06, t => Math.exp(-t / .012), biquad('lp', 1700)), .5], [0, D('W'), .35]), .55, .06],
  shake: () => [lay([0, sweep(.42, 2600, 5200, t => Math.sin(Math.PI * t) * (.6 + .4 * Math.sin(t * 40)) * .5, .8)], [0, crunch(.36, 34, 4600), .5]), .36, .08],
  tick: () => [lay([0, D('w'), .9], [0, noise(r, .01, t => Math.exp(-t / .002), biquad('hp', 4000)), .4]), .38, .05],
  stamp: () => [lay([0, tone(.18, 150, 58, .018, .05)], [0, noise(r, .05, t => Math.exp(-t / .01), biquad('lp', 2400)), .7], [.01, D('r'), .4], [.09, sweep(.09, 1400, 3400, t => Math.sin(Math.PI * t) * .2)]), .6, .08],
  paper: () => [lay([0, sweep(.13, 2200, 5200, t => Math.sin(Math.PI * t) ** 2 * .6, .7)], [.05, crunch(.07, 9, 4200), .4]), .34, .04],
  beep: () => [lay([0, INST.ep(midi('E6'), .09, .7, r)], [.07, INST.ep(midi('B6'), .16, .7, r)]), .4, .1],
  splash: () => [lay([0, bub(900, 260, .2, .12), .5], [0, noise(r, .3, t => Math.exp(-t / .07) * Math.min(1, t / .01), biquad('bp', 1500, .6)), .8]), .4, .1]
};
/* 말소리: 모음 7 × 첫소리 4. 성대 진동에 입 모양(포먼트)을 입힌다. */
const VOW = { a: [800, 1300, 2700], e: [560, 1950, 2650], v: [620, 1020, 2600], o: [440, 820, 2600], u: [340, 760, 2400], x: [370, 1400, 2500], i: [300, 2350, 3100] };
function voice([f1, f2, f3], on) {
  const n = len(.125), o = new Float32Array(n), b = [biquad('bp', f1, 6), biquad('bp', f2, 9), biquad('bp', f3, 10)], nas = biquad('bp', 270, 3), st = on === 's' ? .03 : on === 'k' ? .018 : 0; let ph = 0, lp = 0; const hp = biquad('hp', 3200), kb = biquad('bp', f2 * 1.1, 1.5);
  for (let i = 0; i < n; i++) { const t = i / SR, u = t - st; ph += 262 * (1.05 - .7 * Math.max(0, t - .02)) / SR; if (ph >= 1) ph -= 1; const g = u < 0 ? 0 : (ph < .62 ? .5 - .5 * Math.cos(TAU * ph / .62) : 0) - .31 + (ph > .6 && ph < .64 ? -.5 : 0), e = u < 0 ? 0 : Math.min(1, u / .008) * Math.min(1, Math.max(0, (.125 - t) / .035)), nz = r() * 2 - 1; const m = on === 'n' ? Math.min(1, Math.max(0, (t - .018) / .022)) : 1; lp += .5 * (g + nz * .03 - lp); const x = lp * e; o[i] = (b[0](x) * 1.3 + b[1](x) * .9 + b[2](x) * .4) * m + nas(x) * (1 - m) * 1.1 + (on === 's' ? hp(nz) * .16 * Math.sin(Math.PI * Math.min(1, t / .042)) : 0) + (on === 'k' ? kb(nz) * .5 * Math.exp(-t / .004) : 0); }
  return o;
}
for (const [v, f] of Object.entries(VOW)) for (const c of ['', 'k', 'n', 's']) SFX['v' + v + c] = () => [voice(f, c), .5, 0];

/** 모든 효과음을 한 파일에. 맨 앞 0.1초의 딱 소리로 MP3 지연을 잰다. */
export function sprite() {
  const parts = [], map = {}; let at = .5; const ir = room(.55, .006, 6000, 9)[0]; const click = new Float32Array(len(.5)); for (let i = 0; i < 60; i++) click[len(.1) + i] = .9 * Math.exp(-i / 12) * (i % 2 ? -1 : 1) * (i < 1 ? 0 : 1); click[len(.1)] = .95; parts.push([0, click]);
  for (const [k, f] of Object.entries(SFX)) { let [s, pk, wet] = f(); s = run(Float32Array.from(s), biquad('hp', 45)); if (wet) { const w = convolve(s, ir, false), o = new Float32Array(w.length); for (let i = 0; i < o.length; i++) o[i] = (s[i] ?? 0) + w[i] * wet * 1.6; s = o; } let m = 0; for (const x of s) m = Math.max(m, Math.abs(x)); let e = s.length; while (e > 1 && Math.abs(s[e - 1]) < m * .0025) e--; s = s.slice(0, e); for (let i = 0; i < s.length; i++) s[i] *= pk / m * Math.min(1, (s.length - i) / 220); map[k] = [+at.toFixed(5), +(s.length / SR).toFixed(4)]; parts.push([at, s]); at = Math.ceil((at + s.length / SR + .06) * 1000) / 1000; }
  const data = new Float32Array(len(at + .1)); for (const [t, s] of parts) { const p = Math.round(t * SR); for (let i = 0; i < s.length; i++) data[p + i] += s[i]; } return { data, map };
}

/* ── 환경음 ── 16초 고리 */
const SEC = 16, L = SEC * SR;
const bed = (f, q, amp, seed) => { const q0 = rng(seed); return [0, 1].map(c => { const o = new Float32Array(L).map(() => q0() * 2 - 1), a = biquad('bp', f, q), b = biquad('lp', f * 2.2); around(o, x => b(a(x))); for (let i = 0; i < L; i++) o[i] *= amp(i / SR, c); return o; }); };
const w = (k, p = 0) => t => .5 + .5 * Math.sin(TAU * (k * t / SEC + p)), mixIn = (A, B, g = 1) => A.forEach((a, c) => { for (let i = 0; i < L; i++) a[i] += B[c][i] * g; });
const drop = (A, t, s, g, pan) => { const p = Math.round(t * SR); for (let i = 0; i < s.length; i++) { const j = (p + i) % L; A[0][j] += s[i] * g * (1 - pan) / 2; A[1][j] += s[i] * g * (1 + pan) / 2; } };
const chirp = (f, d, up, tr = 0) => { let p = 0; return hit(d, t => { const x = t / d; p += TAU * f * (1 + up * x + tr * Math.sin(TAU * 28 * t)) / SR; return (Math.sin(p) + .12 * Math.sin(2 * p)) * Math.sin(Math.PI * x) ** 1.4; }); };
const waves = (g = 1) => { const A = bed(520, .4, (t, c) => .5 * w(2, .1 + c * .03)(t) ** 3 + .06, 21); mixIn(A, bed(2600, .5, (t, c) => .3 * w(2, .04 + c * .03)(t) ** 6, 22)); for (const a of A) for (let i = 0; i < L; i++) a[i] *= g; return A; };
const wet = (A, t, k) => { const ir = room(t, .02, 4500, 31); return A.map((a, c) => { const q = convolve(a, ir[c]); return a.map((x, i) => x + q[i] * k); }); };
export const AMBIENT = {
  airDay() { const A = [new Float32Array(L), new Float32Array(L)], q = rng(77); for (const [t0, pan, f] of [[.8, -.7, 3300], [4.1, .6, 4100], [7.4, -.2, 2700], [10.2, .8, 3600], [13.3, -.8, 4300]]) { const n = 3 + q() * 4 | 0, ty = q(); for (let i = 0; i < n; i++) drop(A, t0 + i * (.12 + ty * .12), chirp(f * (1 + (q() - .5) * .25), .06 + ty * .09, ty > .5 ? -.25 : .3, ty > .7 ? .05 : 0), .16 + q() * .08, pan); } const B = wet(A, 1.4, .5); mixIn(B, waves(.42)); mixIn(B, bed(900, .3, (t, c) => .05 + .05 * w(3, c * .1)(t), 5)); return master(B, { lufs: -31 }); },
  airSummer() { const A = waves(1), q = rng(5); const cic = bed(5200, 5, (t, c) => .28 * w(1, .2 + c * .02)(t) ** 2 * (.55 + .45 * Math.sin(TAU * 1312 * t / SEC)), 9); mixIn(A, cic); const G = [new Float32Array(L), new Float32Array(L)]; for (const t of [3, 3.5, 11.2]) drop(G, t, hit(.34, (() => { let p = 0; return x => { p += TAU * (1500 - 900 * x + 180 * Math.sin(x * 40)) / SR; return (Math.sin(p) + .5 * Math.sin(2 * p)) * Math.sin(Math.PI * x / .34); }; })()), .06 + q() * .04, q() * 1.6 - .8); mixIn(A, wet(G, 1.6, .7)); return master(A, { lufs: -30 }); },
  airNight() { const A = [new Float32Array(L), new Float32Array(L)]; const cr = (f, per, n, pan, g, off) => { const one = lay(...Array.from({ length: n }, (_, i) => [i * .042, chirp(f, .03, 0)])); for (let t = off; t < SEC + off - .01; t += per) drop(A, t % SEC, one, g, pan); }; cr(4550, 16 / 18, 3, -.6, .11, 0); cr(4980, 16 / 13, 4, .7, .08, .4); cr(3900, 16 / 7, 2, .1, .06, .9); const B = wet(A, 1.2, .35); for (const [t, p] of [[2.6, .5], [3.1, .5], [9.7, -.6], [10.2, -.6]]) drop(B, t, hit(.3, (() => { let p2 = 0; return x => { p2 += TAU * (330 - 40 * x) / SR; return Math.sin(p2) * Math.sin(Math.PI * x / .3) ** 2; }; })()), .05, p); mixIn(B, waves(.3)); return master(B, { lufs: -33 }); },
  airWinter() { const A = bed(420, .9, (t, c) => .3 + .5 * w(2, c * .12)(t) ** 2, 61); mixIn(A, bed(980, 4, (t, c) => .5 * w(3, .3 + c * .15)(t) ** 3, 62)); mixIn(A, bed(3800, .6, (t, c) => .05 * w(5, c * .2)(t), 63)); return master(A, { lufs: -32 }); }
};
