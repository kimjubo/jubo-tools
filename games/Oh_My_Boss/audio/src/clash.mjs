// node clash.mjs : 긴 가락 음이 화음 구성음과 반음으로 부딪히는 곳을 찾는다.
import { Song } from './synth.mjs'; import { SONGS } from './songs.mjs';
Song.prototype.note = () => {}; const comp = Song.prototype.comp; Song.prototype.comp = function (b, p, ...a) { (this.pr ??= []).push([b, p]); }; for (const k of ['low', 'pad', 'beat', 'mix']) Song.prototype[k] = () => {};
const mel = Song.prototype.mel; Song.prototype.mel = function (b, t, i, v, o = {}) { return mel.call(this, b, t, i, v, { ...o, log: true, up: 0 }); };
const PC = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']; let bad = 0;
for (const [k, f] of Object.entries(SONGS)) { const [s] = f(); for (const [bar, st, m, d] of s.notes) { const e = s.pr.filter(([b, p]) => bar >= b && bar < b + p.length).at(-1), c = s.at(e[1], bar - e[0], st), n = m % 12; if (d >= 4 && !c.pcs.includes(n) && c.pcs.some(p => (n - p + 12) % 12 === 1)) { bad++; console.log(k, bar + 1 + '마디', st, PC[n], d, c.name); } } } console.log('충돌', bad);
