// 게임 음악용 합성기. 악기를 물리·가산 모델로 만들고, 고리 버퍼에 써서 끝과 처음이 이음매 없이 이어진다.
export const SR = 44100;
const TAU = Math.PI * 2, PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const hz = m => 440 * 2 ** ((m - 69) / 12);
export const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m) throw Error('음 이름: ' + n); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], '7sus4': [0, 5, 7, 10], m7b5: [0, 3, 6, 10], add9: [0, 4, 7, 14] };
export const chord = name => { const m = /^([A-G][#b]?)(.*)$/.exec(name), q = QUAL[m[2]]; if (!q) throw Error('화음: ' + name); const r = midi(m[1] + 1) % 12; return { root: r, pcs: q.map(i => (r + i) % 12), name }; };
/** 화음을 lo부터 한 옥타브 안에 모아 손이 덜 움직이는 자리로 만든다. */
export const voicing = (c, lo) => c.pcs.map(p => { let m = p; while (m < lo) m += 12; return m; }).sort((a, b) => a - b);

export const rng = seed => { let a = seed * 7919 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ── 필터 ── */
export function biquad(type, f, q = .707, db = 0) {
  const w = TAU * Math.min(f, SR * .47) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (db / 40); let b0, b1, b2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; } else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; } else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; }
  else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
  else { const s = 2 * Math.sqrt(A) * al, k = type === 'hs' ? -1 : 1; b0 = A * (A + 1 - k * (A - 1) * c + s); b1 = k * 2 * A * (A - 1 - k * (A + 1) * c); b2 = A * (A + 1 - k * (A - 1) * c - s); a0 = A + 1 + k * (A - 1) * c + s; a1 = -k * 2 * (A - 1 + k * (A + 1) * c); a2 = A + 1 + k * (A - 1) * c - s; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let z1 = 0, z2 = 0;
  return x => { const y = b0 * x + z1; z1 = b1 * x - a1 * y + z2; z2 = b2 * x - a2 * y; return y; };
}
/** 고리 버퍼에 필터를 건다. 끝부분으로 예열해 처음과 이어지게 한다. */
export const around = (buf, fn, warm = .6) => { const n = buf.length, w = Math.min(n, warm * SR | 0); for (let i = n - w; i < n; i++) fn(buf[i]); for (let i = 0; i < n; i++) buf[i] = fn(buf[i]); };
const run = (buf, ...fs) => { for (const f of fs) for (let i = 0; i < buf.length; i++) buf[i] = f(buf[i]); return buf; };

/* ── 악기 ── (m 음높이, d 길이 초, v 세기 0~1, r 난수) */
const len = s => Math.max(1, s * SR | 0);
/** 튕긴 줄: 지연선 + 감쇠 필터 + 올패스 조율. 뜯는 자리와 세기로 배음 크기를 정하고 위상만 흩어, 음마다 음색이 고르다. */
function string(m, d, v, r, { bright, t60, damp, rel, pick }) {
  const f = hz(m), P = SR / f - damp, N = Math.floor(P - .2), fr = P - N, c = (1 - fr) / (1 + fr), n = len(d + rel), out = new Float32Array(n), line = new Float32Array(N), g = 10 ** (-3 / (f * t60));
  const k = bright * (.45 + .55 * v), top = Math.min(N / 2, 15000 / f); for (let h = 1; h < top; h++) { const w = TAU * h / N, a = k / Math.sqrt(1 + (1 - k) ** 2 - 2 * (1 - k) * Math.cos(w)) * Math.sqrt(1.81 - 1.8 * Math.cos(w * Math.max(1, N * pick | 0))) * (.9 + r() * .2), p = r() * TAU, cw = Math.cos(w), sw = Math.sin(w); let x = Math.cos(p) * a, y = Math.sin(p) * a; for (let i = 0; i < N; i++) { line[i] += y; const q = x * cw - y * sw; y = x * sw + y * cw; x = q; } }
  let pk = 0; for (const x of line) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < N; i++) line[i] *= v / pk;
  let w = 0, prev = 0, ax = 0, ay = 0; const hold = len(d);
  for (let i = 0; i < n; i++) { const x = line[w]; let y = (1 - damp) * x + damp * prev; prev = x; const a = c * y + ax - c * ay; ax = y; ay = a; line[w] = a * g; w = (w + 1) % N; const e = i < hold ? 1 : 1 - (i - hold) / (n - hold); out[i] = x * e * e * Math.min(1, i / 24); }
  return out;
}
/** 양쪽 소리가 다른 음. put이 .R을 오른쪽에 쓴다. */
const stereo = (l, r) => { l.R = r; return l; };
/** 줄 한 가닥은 두 방향으로 떨리며 조금씩 다르게 사라진다. 몸통 울림 body는 [주파수, 폭, dB]. */
function plucked(m, d, v, r, o, body = []) {
  const a = string(m - .008, d, v, r, o), b = string(m + .012, d, v, r, { ...o, t60: o.t60 * .7 }), L = new Float32Array(a.length), R = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) { L[i] = a[i] * .82 + b[i] * .4; R[i] = a[i] * .82 - b[i] * .05 + b[Math.max(0, i - 9)] * .4; } for (const c of [L, R]) run(c, ...body.map(([f, q, g]) => biquad('pk', f, q, g)), biquad('hs', 5200, .7, 1.3)); return stereo(L, R);
}
/** 배음 더하기: parts = [[배수, 크기, 감쇠 초]] */
function bells(m, v, dur, parts, { det = 0, click = 0, r } = {}) {
  const n = len(dur), out = new Float32Array(n), f = hz(m);
  for (const [k, a, t] of parts) { const w = TAU * f * k / SR; if (f * k > 17000) continue; const dk = Math.exp(-6.9 / (t * SR)); for (const s of det ? [-det, det] : [0]) { let e = a * v * (det ? .5 : 1), ph = r ? r() * .4 : 0; const ww = w * 2 ** (s / 1200); for (let i = 0; i < n; i++) { out[i] += Math.sin(ph) * e; ph += ww; e *= dk; } } }
  if (click) { const bp = biquad('bp', 1900, .8); for (let i = 0; i < 700 && i < n; i++) out[i] += bp(r() * 2 - 1) * click * v * Math.exp(-i / 90); }
  const fade = Math.min(n, 900); for (let i = 0; i < 40 && i < n; i++) out[i] *= i / 40; for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade; return out;
}
/** 부는 악기: 배음 세기 표 + 비브라토 + 숨소리. */
function blown(m, d, v, r, { harm, a = .05, rel = .09, vib = .16, vibAt = .22, breath = .05, chiff = .1, scoop = 0, rate = 5.1 }) {
  const n = len(d + rel), out = new Float32Array(n), f = hz(m), bp = biquad('bp', Math.min(9000, f * 2.2), 1.1), bp2 = biquad('bp', f, 9), ph0 = r() * TAU; let ph = 0, br = 0, dr = 0, dg = r() * .06 - .03;
  const H = harm.map((h, i) => [i + 1, h]).filter(([k]) => k * f < 15000);
  for (let i = 0; i < n; i++) {
    const t = i / SR, on = Math.min(1, t / a), off = t > d ? Math.max(0, 1 - (t - d) / rel) : 1, e = on * on * (3 - 2 * on) * off * off * (1 - .12 * Math.min(1, t / 1.2)), vd = Math.min(1, Math.max(0, (t - vibAt) * 3.5)), lfo = Math.sin(TAU * rate * t + ph0 + .5 * Math.sin(TAU * .7 * t + ph0)); if (i % 512 === 0) dg = dg * .9 + (r() - .5) * .025; dr += (dg - dr) * .0006;
    ph += TAU * f * 2 ** ((vib * vd * lfo * (.85 + .15 * Math.min(1, t)) + dr - scoop * Math.exp(-t / .035)) / 12) / SR; let y = 0; const lum = (.45 + .55 * on * v) * (1 + .07 * vd * lfo + br * .3); for (const [k, h] of H) y += h * Math.sin(k * ph) * (k === 1 ? 1 : lum ** (k * .35));
    br += .12 * (r() - .5 - br); const nz = r() * 2 - 1; out[i] = v * (y * e * (1 + .1 * vd * lfo + br * .5) + (bp(nz) * .6 + bp2(nz) * 1.6) * (breath * e + chiff * Math.exp(-t / .02) * Math.min(1, t / .004)));
  }
  return out;
}
/** 여러 대가 함께 켜는 현. 연주자마다 음높이·떨림·활 세기가 다르고 좌우로 나뉘어 앉는다. */
function bowed(m, d, v, r, { voices = 10, spread = .13, a = .35, rel = .6, cut = 2200 }) {
  const n = len(d + rel), L = new Float32Array(n), R = new Float32Array(n);
  for (let q = 0; q < voices; q++) {
    let ph = r(), am = 1, at = 1; const u = q / (voices - 1) * 2 - 1, det = u * spread * (.8 + r() * .4), lf = r() * TAU, rt = 4.6 + r() * 1.2, vb = .06 + r() * .05, late = r() * .05, p = ((q * 7) % voices / (voices - 1) * 2 - 1) * .75, gl = Math.cos((p + 1) * Math.PI / 4) * 1.414, gr = Math.sin((p + 1) * Math.PI / 4) * 1.414;
    for (let i = 0; i < n; i++) { const t = i / SR, dt = hz(m + det + vb * Math.min(1, t * 2) * Math.sin(TAU * rt * t + lf)) / SR; ph += dt; if (ph >= 1) ph -= 1; let b = 0, p = ph; if (p < dt) { p /= dt; b = p + p - p * p - 1; } else if (p > 1 - dt) { p = (p - 1) / dt; b = p * p + p + p + 1; } if (i % 4096 === 0) at = .82 + r() * .36; am += (at - am) * .0002; const y = (2 * ph - 1 - b) * am * Math.min(1, Math.max(0, (t - late) / .08)); L[i] += y * gl; R[i] += y * gr; }
  }
  for (const o of [L, R]) { const l1 = biquad('lp', cut, .6), l2 = biquad('lp', cut * 1.6, .6), air = biquad('bp', 3400, .6); for (let i = 0; i < n; i++) { const t = i / SR, on = Math.min(1, t / a), off = t > d ? Math.max(0, 1 - (t - d) / rel) : 1; o[i] = (l2(l1(o[i])) / Math.sqrt(voices * 5) + air(r() * 2 - 1) * .006) * v * Math.sin(on * Math.PI / 2) * off * off; } } return stereo(L, R);
}
/** 피아노: 한 음에 줄 세 가닥. 처음에는 빨리, 나중에는 천천히 사라지고 높은 배음은 조금씩 벌어진다. */
function grand(m, d, v, r) {
  const f = hz(m), B = .00022 * 2 ** ((m - 60) / 9), n = len(Math.min(4.5, d + .4)), L = new Float32Array(n), R = new Float32Array(n), hold = len(d), top = Math.min(26, 13000 / f);
  for (let k = 1; k <= top; k++) { const amp = (k === 1 ? 1 : .85 / k ** (2.1 - v * .7)) * Math.max(.07, Math.abs(Math.sin(k * Math.PI * .13))) * 2.2 * v * .55 * (k > 14 ? Math.exp(-(k - 14) / 5) : 1), T = 5.5 * 2 ** ((60 - m) / 18) / (1 + k * .32), w0 = TAU * f * k * Math.sqrt(1 + B * k * k) / SR, p0 = r() * .4;
    for (const [c, gl, gr] of [[-1.1, .46, .24], [.15, .34, .34], [1.3, .24, .46]]) { const w = w0 * 2 ** (c / 1200), cw = Math.cos(w), sw = Math.sin(w), d1 = Math.exp(-6.9 / (T * .8 * SR)), d2 = Math.exp(-6.9 / (T * 2.2 * SR)); let x = Math.cos(p0) * amp, y = Math.sin(p0) * amp, e1 = .8, e2 = .2; for (let i = 0; i < n; i++) { const s = y * (e1 + e2); L[i] += s * gl; R[i] += s * gr; const q = x * cw - y * sw; y = x * sw + y * cw; x = q; e1 *= d1; e2 *= d2; } } }
  const knock = biquad('bp', 1900, .8), wood = biquad('bp', 240, 1.2); for (let i = 0; i < 2200 && i < n; i++) { const z = r() * 2 - 1, y = (knock(z) * .35 * Math.exp(-i / 90) + wood(z) * .3 * Math.exp(-i / 420)) * v; L[i] += y; R[i] += y; }
  for (const o of [L, R]) { for (let i = 0; i < 40 && i < n; i++) o[i] *= i / 40; for (let i = hold; i < n; i++) o[i] *= Math.exp(-(i - hold) / (SR * .09)); for (let i = 0; i < 900 && i < n; i++) o[n - 1 - i] *= i / 900; } return stereo(L, R);
}
/** 좌우로 천천히 도는 떨림. */
const spin = (o, depth, rate, lag) => { const R = o.slice(); for (let i = 0; i < o.length; i++) { const p = TAU * rate * i / SR; o[i] *= 1 - depth + depth * Math.sin(p); R[i] *= 1 - depth + depth * Math.sin(p + lag); } return stereo(o, R); };
const INST = {
  nylon: (m, d, v, r) => plucked(m, Math.min(d, 2.2), v, r, { bright: .42, t60: 3.4, damp: .36, rel: .14, pick: .21 }, [[108, 3, 2.5], [225, 4, 2], [410, 3, 1.5], [2600, 1, 1]]),
  uke: (m, d, v, r) => plucked(m, Math.min(d, .9), v, r, { bright: .5, t60: 1.15, damp: .4, rel: .1, pick: .28 }, [[295, 3, 2.5], [560, 4, 2], [2900, 1, 1]]),
  pizz: (m, d, v, r) => plucked(m, .32, v, r, { bright: .3, t60: .55, damp: .46, rel: .14, pick: .3 }, [[280, 2, 2], [460, 3, 1.5]]),
  bass: (m, d, v, r) => { const o = string(m, Math.min(d, 1.6), v, r, { bright: .16, t60: 2.4, damp: .42, rel: .1, pick: .16 }), f = hz(m); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = o[i] * .8 + v * .5 * Math.sin(TAU * f * t) * Math.exp(-t * 2.6) * Math.min(1, t / .012) * Math.min(1, (o.length - i) / 3000); } return o; },
  piano: grand,
  ep: (m, d, v, r) => { const n = len(Math.min(4.5, d + .3)), o = new Float32Array(n), f = hz(m), h = len(d); let p = 0; for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * f / SR; const y = Math.sin(p + (.25 + v * 1.1) * Math.exp(-t * 3) * Math.sin(p) + .22 * v * Math.exp(-t * 22) * Math.sin(p * 14)); o[i] = v * .6 * y * Math.exp(-t * (.75 + m / 90)) * Math.min(1, t / .004) * (i > h ? Math.exp(-(i - h) / (SR * .08)) : 1); } return spin(o, .05, .9, Math.PI); },
  marimba: (m, d, v, r) => bells(m, v * .8, .95, [[1, 1, 1.05 * 2 ** ((60 - m) / 20)], [3.93, .24 * v, .28], [9.4, .09 * v, .08]], { click: .55, r }),
  vibes: (m, d, v, r) => { const o = bells(m, v * .62, Math.min(4, d + .9), [[1, 1, 4.2], [4, .18 * v, 1.5], [10, .05 * v, .3]], { click: .18, r }); return spin(o, .15, 4.6, 1.7); },
  celesta: (m, d, v, r) => bells(m, v * .5, 1.9, [[1, 1, 2], [2.76, .22, .8], [4, .2, .7], [5.4, .1 * v, .35]], { det: 1.5, click: .12, r }),
  flute: (m, d, v, r) => blown(m, d, v * .6, r, { harm: [1, .34, .12, .05, .02], breath: .2, chiff: .3, a: .045 }),
  whistle: (m, d, v, r) => blown(m, d, v * .6, r, { harm: [1, .05, .015], breath: .11, chiff: .1, a: .04, vib: .28, scoop: .55, rate: 5.6 }),
  clarinet: (m, d, v, r) => blown(m, d, v * .5, r, { harm: [1, .05, .52, .04, .25, .03, .12, .02, .06], breath: .035, chiff: .08, a: .03, vib: .07, scoop: .25 }),
  accordion: (m, d, v, r) => { const H = { harm: [1, .62, .5, .3, .24, .15, .11, .08, .05, .03], breath: .02, chiff: .03, a: .05, rel: .07, vib: 0 }, a = blown(m - .05, d, v * .26, r, H), b = blown(m + .06, d, v * .26, r, H); const R = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; a[i] = x * 1.25 + y * .75; R[i] = x * .75 + y * 1.25; } return stereo(a, R); },
  strings: (m, d, v, r) => bowed(m, d, v, r, {}),
  choir: (m, d, v, r) => { const o = bowed(m, d, v, r, { cut: 3200, spread: .1, a: .5, rel: .8 }), form = o => { const F = [[620, 7, 1], [1080, 9, .55], [2600, 10, .16], [3300, 9, .08]].map(([f, q, g]) => [biquad('bp', f, q), g]); for (let i = 0; i < o.length; i++) { let y = 0; for (const [b, g] of F) y += b(o[i]) * g; o[i] = y * 3.2; } }; form(o); form(o.R); return o; }
};
/* ── 타악기 ── */
const hit = (d, fn) => { const n = len(d), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / SR, i) * Math.min(1, (n - i) / 300); return o; };
const noise = (r, d, env, ...fs) => run(hit(d, () => r() * 2 - 1), ...fs).map((x, i) => x * env(i / SR));
const tone = (d, f0, f1, tf, ta) => { let p = 0; return hit(d, t => { p += TAU * (f1 + (f0 - f1) * Math.exp(-t / tf)) / SR; return Math.sin(p) * Math.exp(-t / ta) * Math.min(1, t / .002); }); };
const sum = (...a) => { const o = new Float32Array(Math.max(...a.map(x => x.length))); for (const x of a) for (let i = 0; i < x.length; i++) o[i] += x[i]; return o; }, gain = (a, g) => a.map(x => x * g);
const DRUM = {
  k: r => sum(gain(tone(.32, 120, 47, .028, .1), .95), noise(r, .012, t => .25 * Math.exp(-t / .003), biquad('lp', 2600))),
  K: r => sum(gain(tone(.36, 170, 50, .03, .11), 1.1), noise(r, .02, t => .4 * Math.exp(-t / .004), biquad('lp', 4200))),
  s: r => sum(noise(r, .26, t => 1.1 * Math.exp(-t / .055) * Math.min(1, t / .001), biquad('hp', 900), biquad('pk', 3400, .8, 5)), gain(tone(.13, 260, 185, .02, .04), .55)),
  b: r => noise(r, .3, t => .9 * Math.min(1, t / .022) * Math.exp(-t / .085), biquad('bp', 3300, .55), biquad('hp', 900)),
  g: r => noise(r, .2, t => .5 * Math.min(1, t / .05) * Math.exp(-t / .05), biquad('bp', 4300, .6)),
  r: r => sum(gain(tone(.05, 1750, 1700, .01, .012), .6), gain(tone(.06, 520, 470, .01, .016), .6), noise(r, .02, t => .5 * Math.exp(-t / .004), biquad('hp', 1800))),
  h: r => noise(r, .09, t => .5 * Math.exp(-t / .016), biquad('hp', 7200), biquad('pk', 9500, 1.2, 5)),
  o: r => noise(r, .4, t => .4 * Math.exp(-t / .11), biquad('hp', 6400), biquad('pk', 8800, 1.2, 5)),
  x: r => noise(r, .1, t => .55 * Math.min(1, t / .018) * Math.exp(-Math.max(0, t - .018) / .02), biquad('hp', 5200), biquad('pk', 7600, 1, 6)),
  R: r => { const F = [3170, 4210, 5330, 6120, 7480, 8890].map(f => [f * (1 + r() * .01), r() * 6]); return hit(1.4, t => F.reduce((y, [f, p], i) => y + Math.sin(TAU * f * t + p + 2 * Math.sin(TAU * f * .37 * t)) * Math.exp(-t / (.32 - i * .02)), 0) * .045 + (r() - .5) * .3 * Math.exp(-t / .012)); },
  t: r => { const F = [[2090, 1], [5240, .7], [7180, .5], [9630, .35]]; return hit(1.8, t => F.reduce((y, [f, a]) => y + a * Math.sin(TAU * f * t), 0) * .13 * Math.exp(-t / .42) * Math.min(1, t / .001)); },
  j: r => { const F = Array.from({ length: 11 }, () => [4200 + r() * 5600, r() * 6, r() * .035]); return hit(.32, t => F.reduce((y, [f, p, q]) => t < q ? y : y + Math.sin(TAU * f * t + p) * Math.exp(-(t - q) / .06), 0) * .075); },
  w: () => sum(gain(tone(.09, 860, 830, .01, .022), .7), gain(tone(.06, 2050, 1980, .01, .01), .3)), W: () => sum(gain(tone(.09, 640, 615, .01, .024), .75), gain(tone(.06, 1520, 1480, .01, .011), .3)),
  c: r => sum(gain(tone(.3, 262, 212, .018, .085), .75), noise(r, .02, t => .3 * Math.exp(-t / .005), biquad('bp', 2100, .8))), C: r => sum(gain(tone(.24, 372, 322, .014, .06), .7), noise(r, .02, t => .42 * Math.exp(-t / .005), biquad('bp', 2700, .8))),
  n: r => noise(r, .16, t => 1.5 * (Math.exp(-t / .004) + (t > .011 ? .9 * Math.exp(-(t - .011) / .014) : 0)), biquad('bp', 2100, 1.6), biquad('hp', 900)),
  p: r => noise(r, .22, t => 1.1 * ([0, .011, .023].reduce((y, q) => t >= q ? y + Math.exp(-(t - q) / .005) * .6 : y, 0) + (t > .03 ? Math.exp(-(t - .03) / .045) * .7 : 0)), biquad('bp', 1500, .7), biquad('hp', 600)),
  z: r => noise(r, 2.2, t => .4 * Math.exp(-t / .6), biquad('hp', 4200), biquad('pk', 7000, .9, 4))
};

/* ── 울림 ── */
function fft(re, im, inv) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]];[im[i], im[j]] = [im[j], im[i]]; } }
  for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, a = TAU / L * (inv ? 1 : -1), C = new Float64Array(h), S = new Float64Array(h); for (let k = 0; k < h; k++) { C[k] = Math.cos(a * k); S[k] = Math.sin(a * k); } for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) { const u = i + k, w = u + h, x = re[w] * C[k] - im[w] * S[k], y = re[w] * S[k] + im[w] * C[k]; re[w] = re[u] - x; im[w] = im[u] - y; re[u] += x; im[u] += y; } }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** 방의 울림. 부드럽게 흩어진 첫 반사 뒤로 꼬리가 온다. 낮은 소리는 오래, 높은 소리는 금방 사라진다. */
export function room(t60 = 1.5, size = .02, dark = 5200, seed = 5) {
  const r = rng(seed); return [0, 1].map(() => {
    const n = len(t60 * 1.3), o = new Float32Array(n), bands = [[1.12, biquad('lp', 420, .6)], [1, biquad('bp', 1100, .45)], [.72, biquad('bp', 3000, .6)], [.42, biquad('bp', Math.min(9000, dark * 1.25), .7)]], amp = [.6, .86, .85, .75];
    bands.forEach(([k, f], q) => { for (let i = 0; i < n; i++) { const t = i / SR, x = f(r() * 2 - 1); if (t >= size) o[i] += x * amp[q] * 10 ** (-3 * t / (t60 * k)) * Math.min(1, (t - size) / .03); } });
    for (let q = 0; q < 14; q++) { const at = len(size * .5 + .004 + (q + r()) / 14 * .06), g = (r() < .5 ? -1 : 1) * (1.5 - q * .08); for (let i = 0; i < 30; i++) o[at + i] += g * (r() * 2 - 1) * Math.exp(-i / 9); }
    const h = biquad('hp', 190), l = biquad('lp', dark * 1.7, .6); let e = 0; for (let i = 0; i < n; i++) { o[i] = l(h(o[i])) * Math.min(1, (n - i) / 2000); e += o[i] ** 2; } e = 1 / Math.sqrt(e); return o.map(x => x * e);
  });
}
export function convolve(x, ir, wrap = true) {
  const n = x.length, M = ir.length; let N = 1; while (N < M * 2.5) N <<= 1; const B = N - M + 1, out = new Float32Array(wrap ? n : n + M), hr = new Float64Array(N), hi = new Float64Array(N); hr.set(ir); fft(hr, hi);
  for (let s = 0; s < n; s += B) { const re = new Float64Array(N), im = new Float64Array(N); re.set(x.subarray(s, Math.min(n, s + B))); fft(re, im); for (let i = 0; i < N; i++) { const a = re[i] * hr[i] - im[i] * hi[i]; im[i] = re[i] * hi[i] + im[i] * hr[i]; re[i] = a; } fft(re, im, true); const e = Math.min(N, Math.min(n - s, B) + M); for (let i = 0; i < e; i++) { const p = s + i; if (wrap) out[p % n] += re[i]; else if (p < out.length) out[p] += re[i]; } }
  return out;
}

/** 음량(LUFS, K 가중 전체 평균). */
export function loudness([L, R]) { let e = 0; for (const ch of [L, R]) { const a = biquad('hs', 1500, .707, 4), b = biquad('hp', 38, .5); for (let i = 0; i < ch.length; i++) { const y = b(a(ch[i])); e += y * y; } } return -.691 + 10 * Math.log10(e / L.length + 1e-12); }
/** 마무리: 저음 정리, 부드러운 포화, 목표 음량, 미리 보는 리미터. */
export function master([L, R], { lufs = -17, ceil = .84, loop = true } = {}) {
  const go = (b, f) => loop ? around(b, f) : run(b, f); for (const b of [L, R]) { go(b, biquad('hp', 32)); go(b, biquad('pk', 300, .8, -1.5)); go(b, biquad('hs', 8000, .7, 2.1)); }
  if (loop) { const S = new Float32Array(L.length); for (let i = 0; i < S.length; i++) S[i] = (L[i] - R[i]) / 2; const M = L.map((x, i) => (x + R[i]) / 2); go(S, biquad('hp', 130)); for (let i = 0; i < S.length; i++) { L[i] = M[i] + S[i]; R[i] = M[i] - S[i]; } }
  for (let pass = 0; pass < 2; pass++) { const g = 10 ** ((lufs - loudness([L, R])) / 20); for (const b of [L, R]) for (let i = 0; i < b.length; i++) { const x = b[i] * g; b[i] = pass ? x : Math.tanh(x * .7) / .7; } }
  const n = L.length, W = len(.004), need = new Float32Array(n); for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); need[i] = p > ceil ? ceil / p : 1; }
  const Q = new Float32Array(n).fill(1); for (let i = 0; i < n; i++) if (need[i] < 1) for (let k = -W; k <= W; k++) { const j = loop ? (i + k + n) % n : i + k; if (j >= 0 && j < n && need[i] < Q[j]) Q[j] = need[i]; }
  let g = 1; const rl = 1 - Math.exp(-1 / (.09 * SR)), at = 1 - Math.exp(-1 / (.0008 * SR)); const step = i => { g += (Q[i] - g) * (Q[i] < g ? at : rl); return g; }; if (loop) for (let i = n - len(.5); i < n; i++) step(i); for (let i = 0; i < n; i++) { const k = step(i); L[i] = Math.max(-.93, Math.min(.93, L[i] * k)); R[i] = Math.max(-.93, Math.min(.93, R[i] * k)); }
  return [L, R];
}
/** WAV(16비트). pre·post 초만큼 고리를 더 이어 붙여 MP3로 바뀌어도 반복 구간이 온전하다. */
export function wav(chs, pre = 0, post = 0) {
  const n = chs[0].length, a = Math.round(pre * SR), T = n + a + Math.round(post * SR), C = chs.length, b = Buffer.alloc(44 + T * 2 * C); b.write('RIFF', 0); b.writeUInt32LE(36 + T * 2 * C, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(C, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2 * C, 28); b.writeUInt16LE(2 * C, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(T * 2 * C, 40); const r = rng(9);
  for (let i = 0; i < T; i++) for (let c = 0; c < C; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chs[c][((i - a) % n + n) % n])) * 32766 + r() - r()), 44 + (i * C + c) * 2); return b;
}
export const kit = { INST, DRUM, noise, tone, sum, gain, hit, run, bells, blown, len };

/* ── 악보 ── */
export class Song {
  constructor({ bpm, bars, beats = 4, swing = .5, seed = 1 }) { Object.assign(this, { bpm, bars, beats, swing, S: beats * 4 }); this.n = Math.round(bars * beats * 60 / bpm * SR); this.r = rng(seed); this.bus = {}; this.cache = {}; this.notes = []; }
  /** 16분음표 칸 → 초. 스윙은 한 박 안에서 앞쪽을 길게 한다. */
  t(step) { const q = Math.floor(step / 4), p = step - q * 4, w = this.swing; return (q + (p < 2 ? p / 2 * w : w + (p - 2) / 2 * (1 - w))) * 60 / this.bpm; }
  put(bus, at, s, g, pan = 0) { const [l, r] = this.bus[bus] ??= [new Float32Array(this.n), new Float32Array(this.n)], n = this.n; let p = ((Math.round(at * SR) % n) + n) % n; const a = (pan + 1) * Math.PI / 4, gl = g * Math.cos(a) * 1.414, gr = g * Math.sin(a) * 1.414; const z = s.R ?? s; for (let i = 0; i < s.length; i++) { l[p] += s[i] * gl; r[p] += z[i] * gr; if (++p === n) p = 0; } }
  note(inst, m, step, steps, v = .7, o = {}) {
    const d = (this.t(step + steps) - this.t(step)) * (o.leg ?? .96), q = Math.max(1, Math.min(8, Math.round(v * 8))), c = this.cache, base = `${inst}|${m}|${d.toFixed(2)}|${q}`, k = c[base] = (c[base] ?? -1) + 1, key = `${base}#${k % 3}`; const s = c[key] ??= INST[inst](m, d, q / 8, this.r);
    this.put(o.bus ?? inst, this.t(step) + (this.r() - .5) * (o.loose ?? .011) + (o.lag ?? 0), s, (v / (q / 8)) * (.94 + this.r() * .12), (o.pan ?? 0) + (o.keys ? (m - 66) / 50 : 0));
  }
  /** "Cmaj7 | Dm7 G7 | ..." → 칸마다 화음 */
  static prog(txt) { return txt.split('|').map(b => b.trim().split(/\s+/).map(chord)); }
  at(prog, bar, step) { const b = prog[bar % prog.length]; return b[Math.min(b.length - 1, Math.floor(step / this.S * b.length))]; }
  /** 가락. 마디 길이가 어긋나면 바로 알려 준다. */
  mel(bar, txt, inst, v = .75, o = {}) {
    txt.split('|').forEach((b, i) => { let s = 0; const list = b.trim().split(/\s+/).map(x => x.split(':')); for (const [nm, dl] of list) { const d = +dl; if (nm !== 'r') { const acc = s % 8 === 0 ? 1.06 : s % 4 === 0 ? 1 : .92; const m = midi(nm) + (o.up ?? 0); this.note(inst, m, (bar + i) * this.S + s, d, v * acc, o); if (!o.up && o.log !== false) this.notes.push([bar + i, s, m, d]); if (o.with) this.note(o.with, m + (o.withUp ?? 12), (bar + i) * this.S + s, Math.min(d, 6), v * (o.withV ?? .4), { pan: -(o.pan ?? 0), bus: o.with }); } s += d; } if (s !== this.S) throw Error(`마디 ${bar + i} 길이 ${s}: ${b}`); });
  }
  /** 화음 반주. pat의 글자: x 모두, 숫자 n번째 음, b 근음(낮게), ^ 살짝 */
  comp(bar, prog, pat, inst, { lo = 55, v = .5, d = 4, strum = 0, bars = prog.length, ...o } = {}) {
    for (let i = 0; i < bars; i++) { const P = Array.isArray(pat) ? pat[i % pat.length] : pat; for (let s = 0; s < this.S; s++) { const ch = P[s % P.length]; if (ch === '.' || ch === undefined) continue; const c = this.at(prog, i, s), V = voicing(c, lo), step = (bar + i) * this.S + s; if (ch === 'x' || ch === '^') V.forEach((m, k) => this.note(inst, m, step, d, v * (ch === '^' ? .62 : 1) * (.92 + k * .03), { ...o, lag: (o.lag ?? 0) + (s % 8 < 4 ? k : V.length - k) * strum })); else if (ch === 'b') this.note(inst, V[0] - 12, step, d, v, o); else { const k = +ch; this.note(inst, V[k % V.length] + 12 * Math.floor(k / V.length), step, d, v * (s % 4 ? .85 : 1), o); } } }
  }
  /** 베이스. r 근음, 5 다섯째, 3 셋째, o 옥타브, ~ 다음 화음으로 다가가는 음 */
  low(bar, prog, pat, { inst = 'bass', v = .8, d = 4, bars = prog.length, lo = 28, ...o } = {}) {
    for (let i = 0; i < bars; i++) { const P = Array.isArray(pat) ? pat[i % pat.length] : pat; for (let s = 0; s < this.S; s++) { const ch = P[s % P.length]; if (ch === '.' || ch === undefined) continue; const c = this.at(prog, i, s); let m = c.root; while (m < lo) m += 12; const iv = k => (c.pcs[k] - c.root + 12) % 12; if (ch === '3') m += iv(1); if (ch === '5') m += iv(2) > 5 && m + iv(2) > lo + 16 ? iv(2) - 12 : iv(2); if (ch === 'o') m += 12; if (ch === '~') { const nx = this.at(prog, i + 1, 0); let t = nx.root; while (t < lo) t += 12; m = t + (t > m ? -1 : 1); } let e = 1; while (s + e < this.S && (P[(s + e) % P.length] ?? '.') === '.') e++; this.note(inst, m, (bar + i) * this.S + s, Math.min(e, d), v * (s ? .9 : 1), o); } }
  }
  /** 화음 바탕(길게). */
  pad(bar, prog, inst, { lo = 55, v = .3, bars = prog.length, ...o } = {}) { for (let i = 0; i < bars; i++) { const b = prog[i % prog.length], w = this.S / b.length; b.forEach((c, j) => voicing(c, lo).forEach((m, k) => this.note(inst, m, (bar + i) * this.S + j * w, w, v, { pan: (k - 1.5) * .28, loose: .03, leg: 1, ...o }))); } }
  /** 타악기 줄. 대문자가 아닌 x는 보통, X 세게, - 여리게 */
  beat(bar, bars, rows, v = 1, pans = {}) { for (const [k, P0] of Object.entries(rows)) for (let i = 0; i < bars; i++) { const P = Array.isArray(P0) ? P0[i % P0.length] : P0; for (let s = 0; s < this.S; s++) { const ch = P[s % P.length]; if (!ch || ch === '.') continue; const rr = this.r() * 6 | 0, smp = this.cache[`d${k}${rr}`] ??= DRUM[k](this.r); this.put('k K'.includes(k) ? 'kick' : 'drum', this.t((bar + i) * this.S + s) + (this.r() - .5) * .006, smp, v * (ch === 'X' ? 1.2 : ch === '-' ? .45 : .85) * (.9 + this.r() * .2), pans[k] ?? { h: .25, x: -.35, o: .25, R: .3, t: -.5, j: .4, w: -.4, W: .4, c: -.2, C: .15, g: .1 }[k] ?? 0); } } }
  /** mix: { 버스: [크기, 울림, ...EQ] } */
  mix(levels, { rt = 1.5, dark = 5200, wet = 1, lufs = -17 } = {}) {
    for (const b of Object.keys(this.bus)) if (!levels[b]) throw Error('섞기 설정 없음: ' + b);
    const n = this.n, L = new Float32Array(n), R = new Float32Array(n), sl = new Float32Array(n), sr = new Float32Array(n);
    for (const [b, [g, send, ...eq]] of Object.entries(levels)) { const B = this.bus[b]; if (!B) continue; B.forEach((ch, c) => { for (const e of eq) around(ch, biquad(...e)); const D = c ? R : L, W = c ? sr : sl; for (let i = 0; i < n; i++) { D[i] += ch[i] * g; W[i] += ch[i] * g * send; } }); }
    const [il, ir] = room(rt, .016, dark), a = convolve(sl, il), b = convolve(sr, ir); for (let i = 0; i < n; i++) { L[i] += (a[i] * .85 + b[i] * .15) * wet; R[i] += (b[i] * .85 + a[i] * .15) * wet; }
    return master([L, R], { lufs });
  }
}
