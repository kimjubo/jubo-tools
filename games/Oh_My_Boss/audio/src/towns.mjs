// 마을마다 흐르는 10곡. 햇살은 계절 곡에 낮 곡 하나를 더하고, 나머지 마을은 낮 두 곡과 밤 한 곡씩이다.
import { Song } from './synth.mjs';
const P = Song.prog, PK = ['pk', 210, 1.2, 3], HP = (f = 90) => ['hp', f];

export const TOWNS = {
  /* 햇살 마을 낮: 장날 아침. 성큼성큼 걷는 피아노와 손뼉 */
  sunny() {
    const s = new Song({ bpm: 128, bars: 32, swing: .58, seed: 201 }), A = P('A | F#m7 | D | E7 | A | C#7 | D E7 | A'), B = P('D | E7 | C#m7 | F#m7 | Bm7 | E7 | A | E7');
    const a = 'C#5:2 E5:2 A5:4 G#5:2 A5:2 E5:4 | F#5:2 A5:2 C#6:4 A5:4 F#5:4 | D5:2 F#5:2 A5:4 B5:2 A5:2 F#5:4 | E5:4 G#5:2 B5:2 E5:4 r:4 | C#5:2 E5:2 A5:4 C#6:2 B5:2 A5:4 | G#5:4 F5:2 G#5:2 B5:8 | A5:4 F#5:4 G#5:4 B5:4 | A5:8 r:8';
    s.mel(0, a, 'piano', .8, { pan: .1 }); s.mel(8, a, 'clarinet', .74, { pan: .1, with: 'piano', withUp: 12, withV: .36 }); s.mel(16, 'F#5:6 A5:2 D6:8 | B5:6 G#5:2 E5:8 | G#5:6 B5:2 E6:8 | C#6:6 A5:2 F#5:8 | D5:4 F#5:4 B5:4 D6:4 | G#5:4 B5:4 E6:8 | C#6:6 B5:2 A5:8 | G#5:4 E5:4 B4:8', 'accordion', .7, { pan: -.12 }); s.mel(24, a, 'whistle', .72, { pan: .08, with: 'piano', withUp: 0, withV: .55 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, ['....x.......x...', '....x.......x.x.'], 'piano', { lo: 57, v: .38, d: 2, pan: -.3 }); s.low(q, p, 'r.......5.....~.', { v: .84, d: 5 }); }
    s.comp(8, A, '..x...x...x...x.', 'uke', { lo: 62, v: .4, d: 1.6, strum: .006, pan: .4 }); s.comp(24, A, '..x...x...x...x.', 'uke', { lo: 62, v: .42, d: 1.6, strum: .006, pan: .4 }); s.pad(16, B, 'strings', { lo: 57, v: .2 });
    s.beat(0, 32, { k: 'x.......x.......', x: 'x.-.x.-.x.-.x.-.' }, .5); s.beat(8, 8, { p: '....x.......x...' }, .4); s.beat(16, 8, { r: '....x.......x.x.' }, .4); s.beat(24, 8, { p: '....x.......x...', j: 'x...x...x...x...' }, .4);
    return [s, { piano: [.9, .2], clarinet: [.62, .28], accordion: [.68, .26, HP(160)], whistle: [.58, .32], uke: [.62, .14, HP(180)], bass: [.76, .04], strings: [.8, .46, HP(200)], kick: [.58, .03], drum: [.5, .15] }, { rt: 1.3 }];
  },
  /* 파도 마을 낮 1: 배 들어오는 항구. 여섯 박 뱃노래 */
  harbor() {
    const s = new Song({ bpm: 152, bars: 48, beats: 3, seed: 202 }), A = P('G | G | F | G | G | C | D | G'), B = P('Em | C | G | D | Em | C | D | D');
    const a = 'D5:4 G5:2 B5:4 G5:2 | D6:4 B5:2 G5:6 | C6:4 A5:2 F5:4 A5:2 | B5:4 G5:2 D5:6 | D5:4 G5:2 B5:4 D6:2 | E6:4 C6:2 G5:6 | F#5:4 A5:2 D6:4 C6:2 | B5:4 A5:2 G5:4 r:2', b = 'E5:6 G5:4 B5:2 | C6:6 G5:6 | B5:6 G5:4 D5:2 | F#5:6 A5:6 | G5:6 B5:4 E6:2 | E6:6 C6:4 G5:2 | D6:6 A5:4 F#5:2 | A5:10 r:2';
    s.mel(0, a, 'accordion', .76, { pan: .1 }); s.mel(8, a, 'whistle', .74, { pan: .1, with: 'accordion', withUp: 0, withV: .5 }); s.mel(16, b, 'clarinet', .76, { pan: -.12 }); s.mel(24, a, 'accordion', .78, { pan: .1, with: 'pizz', withUp: 0, withV: .6 }); s.mel(32, b, 'flute', .74, { pan: -.1, with: 'clarinet', withUp: -12, withV: .5 }); s.mel(40, a, 'whistle', .76, { pan: .08, with: 'accordion', withUp: 0, withV: .6 });
    for (let q = 0; q < 48; q += 8) { const p = q === 16 || q === 32 ? B : A; s.comp(q, p, '....x.....x.', 'nylon', { lo: 55, v: .5, d: 2, strum: .007, pan: -.34 }); s.low(q, p, 'r.....5.....', { v: .86, d: 5 }); if (q > 8) s.pad(q, p, 'strings', { lo: 55, v: .14 }); }
    s.beat(0, 48, { K: 'x...........', b: '......x.....', x: 'x...x.x...x.' }, .46); s.beat(8, 40, { p: ['............', '......x.....'] }, .34); s.beat(24, 24, { j: '......x...x.' }, .4); for (const q of [16, 32]) s.beat(q, 1, { z: 'x...........' }, .32);
    return [s, { accordion: [.74, .25, HP(160)], whistle: [.56, .32], clarinet: [.62, .28], pizz: [.7, .2], flute: [.58, .32], nylon: [.6, .14, PK, HP()], bass: [.78, .04], strings: [.78, .46, HP(200)], kick: [.56, .05], drum: [.5, .18] }, { rt: 1.5 }];
  },
  /* 파도 마을 낮 2: 야자수 그늘. 느긋한 섬 박자와 마림바 */
  palm() {
    const s = new Song({ bpm: 96, bars: 32, swing: .55, seed: 203 }), A = P('F | Dm7 | Bb | C7 | F | Dm7 | Gm7 C7 | F'), B = P('Bb | C7 | Am7 | Dm7 | Gm7 | C7 | F | C7sus4');
    const a = 'A5:3 C6:3 A5:2 F5:4 r:4 | F5:3 A5:3 D6:2 C6:4 A5:4 | D5:3 F5:3 Bb5:2 A5:2 F5:2 D5:4 | E5:4 G5:4 C5:4 r:4 | A5:3 C6:3 F6:2 C6:4 A5:4 | D6:3 C6:3 A5:2 F5:8 | Bb5:4 G5:4 E5:4 G5:4 | F5:8 r:8';
    s.mel(0, a, 'marimba', .86, { pan: .12 }); s.mel(8, a, 'marimba', .84, { pan: .12, with: 'celesta', withUp: 0, withV: .5 }); s.mel(16, 'D6:6 Bb5:2 F5:8 | E5:4 G5:4 Bb5:8 | C6:6 A5:2 E5:8 | F5:4 A5:4 D6:8 | Bb5:4 D6:2 Bb5:2 G5:8 | E5:4 G5:4 C6:8 | A5:4 F5:4 C5:8 | F5:4 G5:4 C6:8', 'flute', .72, { pan: -.1 }); s.mel(24, a, 'whistle', .7, { pan: .08, with: 'marimba', withUp: 0, withV: .7 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, '....x.......x.^.', 'ep', { lo: 58, v: .44, d: 1.3, pan: -.32 }); s.low(q, p, ['r..r..5.....r.5.', 'r..r..5...5...~.'], { v: .88, d: 3 }); }
    s.comp(8, A, '0..1..2...1.0...', 'uke', { lo: 65, v: .34, d: 2, pan: .4 }); s.comp(24, A, '0..1..2...1.0...', 'uke', { lo: 65, v: .36, d: 2, pan: .4 }); s.pad(16, B, 'choir', { lo: 57, v: .13 });
    s.beat(0, 32, { k: '........x.......', r: '........x.....-.', h: '..x...x...x...x.', C: ['...........x..x.', '.......-......xx'] }, .5); s.beat(8, 24, { x: 'x.-xx.-xx.-xx.-x', c: ['x...............', 'x.....x.........'] }, .34); s.beat(16, 1, { z: 'x...............' }, .3);
    return [s, { marimba: [.94, .22], celesta: [.56, .36], flute: [.62, .34], whistle: [.54, .32], ep: [.72, .16, HP(150)], uke: [.64, .16, HP(180)], choir: [.7, .5, HP(220)], bass: [0.64, .04], kick: [.6, .03], drum: [0.62, .16] }, { rt: 1.4 }];
  },
  /* 파도 마을 밤: 등대 불빛과 잔물결 자장가 */
  waveNight() {
    const s = new Song({ bpm: 74, bars: 24, seed: 204 }), A = P('Ebmaj7 | Cm7 | Abmaj7 | Bb7 | Gm7 | Cm7 | Fm7 | Bb7'), B = P('Abmaj7 | Bb7 | Gm7 | Cm7 | Abmaj7 | Abm6 | Ebmaj7 | Bb7sus4');
    const a = 'G5:6 Bb5:2 Eb5:8 | G5:4 Eb5:4 C5:8 | C5:4 Eb5:4 G5:8 | F5:6 D5:2 Bb4:8 | D5:4 F5:4 Bb5:8 | G5:4 Eb5:4 C5:8 | Ab5:4 G5:2 F5:2 C5:8 | D5:4 F5:4 Bb4:8';
    s.mel(0, a, 'vibes', .72, { pan: .12 }); s.mel(8, 'C6:6 Ab5:2 Eb5:8 | D5:4 F5:4 Ab5:8 | Bb5:6 G5:2 D5:8 | Eb5:4 G5:4 C6:8 | C6:4 Bb5:2 Ab5:2 Eb5:8 | B5:6 Ab5:2 F5:8 | G5:4 Bb5:4 Eb5:8 | F5:4 Eb5:4 Bb4:8', 'whistle', .58, { pan: -.08 }); s.mel(16, a, 'flute', .6, { pan: .06, with: 'vibes', withUp: 0, withV: .5 });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.comp(q, p, '0.1.2.3.2.1.2.1.', 'nylon', { lo: 54, v: .42, d: 5, pan: -.28 }); s.low(q, p, 'r.........5.....', { v: .62, d: 9 }); s.pad(q, p, 'strings', { lo: 55, v: q ? .2 : .13 }); }
    s.comp(8, B, '......3.......2.', 'celesta', { lo: 70, v: .28, d: 4, pan: .4 }); s.beat(0, 24, { g: ['x.......-.......', '....x.......-...'] }, .34); s.beat(8, 1, { t: 'x...............' }, .3); s.beat(16, 1, { t: 'x...............' }, .3);
    return [s, { vibes: [.82, .4], whistle: [.56, .42], flute: [.56, .38], nylon: [.64, .22, PK, HP()], celesta: [1, .45], strings: [.82, .5, HP(180)], bass: [.7, .04], drum: [.42, .3] }, { rt: 2.1, lufs: -19 }];
  },
  /* 단풍 마을 낮 1: 굿거리 같은 어깨춤 장단. 다섯 음 가락의 피리와 뜯는 줄 */
  leaf() {
    const s = new Song({ bpm: 138, bars: 48, beats: 3, seed: 205 }), A = P('G | Em | C | G | Em | C | D | G'), B = P('Em | Bm | C | G | Am | Em | C | D');
    const a = 'D5:4 E5:2 G5:6 | B5:4 A5:2 G5:4 E5:2 | E5:4 G5:2 A5:2 G5:4 | D5:10 r:2 | G5:4 A5:2 B5:4 D6:2 | E6:4 D6:2 G5:6 | A5:4 D6:2 A5:6 | G5:10 r:2', b = 'E6:6 D6:2 B5:4 | D6:4 B5:2 F#5:6 | E5:4 G5:2 C6:6 | B5:4 A5:2 G5:6 | A5:4 C6:2 E6:6 | D6:2 B5:4 G5:6 | E5:4 G5:2 A5:2 G5:4 | A5:6 D5:4 r:2';
    s.mel(0, a, 'nylon', .82, { pan: .12, bus: 'lead' }); s.mel(8, a, 'flute', .76, { pan: .08, with: 'pizz', withUp: 0, withV: .6 }); s.mel(16, b, 'flute', .78, { pan: -.06 }); s.mel(24, a, 'clarinet', .76, { pan: .1, with: 'pizz', withUp: 12, withV: .45 }); s.mel(32, b, 'flute', .78, { pan: -.06, with: 'clarinet', withUp: -12, withV: .5 }); s.mel(40, a, 'flute', .8, { pan: .08, with: 'pizz', withUp: 0, withV: .65 });
    for (let q = 0; q < 48; q += 8) { const p = q === 16 || q === 32 ? B : A; s.comp(q, p, ['0...1.2...1.', '0.....2.1.0.'], 'nylon', { lo: 55, v: .42, d: 3, pan: -.34 }); s.low(q, p, ['r...........', 'r.......5...'], { v: .74, d: 8 }); if (q >= 16) s.pad(q, p, 'strings', { lo: 55, v: .15 }); }
    s.beat(0, 48, { K: ['x...........', '......x.....'], c: ['......x...x.', 'x.......x.x.'], C: ['x.....x.....', '....x.....x.'] }, .48); s.beat(16, 32, { r: ['....x.....-.', '..x...x.....'] }, .36); for (const q of [0, 16, 32]) s.beat(q, 1, { t: 'x...........' }, .4);
    return [s, { lead: [1.15, .24, HP(120)], flute: [0.48, .36], pizz: [.78, .22], clarinet: [.58, .3], nylon: [.62, .18, HP()], strings: [.8, .5, HP(200)], bass: [.72, .05], kick: [0.8, .08], drum: [0.78, .2] }, { rt: 1.8 }];
  },
  /* 단풍 마을 낮 2: 과수원 수확 잔치. 줄을 빠르게 뜯는 시골 춤곡 */
  orchard() {
    const s = new Song({ bpm: 118, bars: 32, swing: .53, seed: 206 }), A = P('E | E | A | E | C#m | A | B7 | E'), B = P('A | B7 | E | C#m | A | B7 | E | B7');
    const a = 'B4:2 E5:2 G#5:2 B5:2 G#5:4 E5:4 | G#5:2 F#5:2 E5:2 G#5:2 B5:8 | C#6:2 B5:2 A5:2 C#6:2 E6:4 C#6:4 | B5:2 G#5:2 E5:2 F#5:2 G#5:8 | E5:2 G#5:2 C#6:2 E6:2 C#6:4 G#5:4 | A5:2 B5:2 C#6:2 A5:2 E5:8 | F#5:2 A5:2 B5:2 D#6:2 B5:4 F#5:4 | E5:8 r:8';
    s.mel(0, a, 'pizz', .86, { pan: .12, with: 'nylon', withUp: 0, withV: .7 }); s.mel(8, a, 'accordion', .74, { pan: .1, with: 'pizz', withUp: 0, withV: .6 }); s.mel(16, 'C#6:4 E6:4 A5:8 | D#6:4 B5:4 F#5:8 | G#5:4 B5:4 E6:8 | C#6:4 G#5:4 E5:8 | A5:4 C#6:2 B5:2 A5:8 | B5:4 A5:2 F#5:2 D#5:8 | E5:4 G#5:4 B5:8 | F#5:4 A5:4 B5:4 r:4', 'clarinet', .76, { pan: -.1 }); s.mel(24, a, 'whistle', .74, { pan: .08, with: 'pizz', withUp: 0, withV: .7 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, '0121021201210212', 'uke', { lo: 59, v: .4, d: 1.5, pan: -.36 }); s.comp(q, p, '....x.......x...', 'nylon', { lo: 55, v: .42, d: 2, strum: .006, pan: .34 }); s.low(q, p, 'r.......5.......', { v: .86, d: 4 }); } s.pad(16, B, 'strings', { lo: 57, v: .18 });
    s.beat(0, 32, { K: 'x.......x.......', b: '....x.......x...' }, .5); s.beat(8, 24, { x: 'x-x-x-x-x-x-x-x-', w: ['..............x.', '............x.x.'] }, .34); s.beat(24, 8, { p: '....x.......x...' }, .4);
    return [s, { pizz: [.9, .2], nylon: [.6, .16, PK, HP()], accordion: [.68, .24, HP(160)], clarinet: [.64, .28], whistle: [.56, .3], uke: [.7, .12, HP(170)], bass: [.78, .04], strings: [.78, .46, HP(200)], kick: [.54, .04], drum: [.48, .16] }, { rt: 1.3 }];
  },
  /* 단풍 마을 밤: 모닥불 곁의 기타와 낮은 클라리넷 */
  mapleNight() {
    const s = new Song({ bpm: 80, bars: 24, swing: .54, seed: 207 }), A = P('Am | Em | F | C | Dm | Am | E7 | Am'), B = P('F | G | C | Am | Dm | F | E7 | E7');
    const a = 'E5:6 C5:2 A4:8 | B4:4 E5:4 G5:8 | A5:6 G5:2 F5:4 C5:4 | E5:8 G4:4 r:4 | F5:6 E5:2 D5:4 A4:4 | C5:4 E5:4 A5:8 | G#5:6 F5:2 E5:4 B4:4 | A4:10 r:6';
    s.mel(0, a, 'clarinet', .66, { pan: .1 }); s.mel(8, 'A5:4 C6:4 F5:8 | B5:4 G5:4 D5:8 | G5:4 E5:4 C5:8 | E5:4 C5:4 A4:8 | D5:4 F5:4 A5:8 | C6:4 A5:4 F5:8 | B5:4 G#5:4 E5:8 | D5:4 B4:4 E5:4 r:4', 'piano', .66, { pan: .08 }); s.mel(16, a, 'accordion', .56, { pan: .06, with: 'clarinet', withUp: -12, withV: .55 });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.comp(q, p, 'b.0.1.2.b.2.1.0.', 'nylon', { lo: 52, v: .48, d: 4, pan: -.28 }); s.low(q, p, 'r...............', { v: .56, d: 12 }); if (q) s.pad(q, p, 'strings', { lo: 53, v: .18 }); }
    s.beat(0, 24, { r: ['......-.........', '...........-..-.'], g: '....x.......x...' }, .28);
    return [s, { clarinet: [.68, .36], piano: [.86, .32], accordion: [.56, .32, HP(150)], nylon: [.74, .2, PK, HP()], strings: [.82, .5, HP(170)], bass: [.68, .04], drum: [.4, .3] }, { rt: 2, lufs: -19 }];
  },
  /* 별빛 시내 낮 1: 유리 건물 사이. 네 박 북과 통통 뛰는 베이스의 도시 음악 */
  skyline() {
    const s = new Song({ bpm: 110, bars: 32, seed: 208 }), A = P('Dbmaj7 | Eb7 | Cm7 | Fm7 | Dbmaj7 | C7 | Fm7 | Bbm7 Eb7'), B = P('Bbm7 | Eb7 | Abmaj7 | Fm7 | Bbm7 | C7 | Fm7 | Eb7');
    const a = 'F5:2 Ab5:2 C6:4 r:2 Ab5:2 F5:4 | G5:2 Bb5:2 Db6:4 Bb5:4 G5:4 | Eb5:2 G5:2 Bb5:4 r:2 C6:2 G5:4 | Ab5:6 G5:2 F5:4 C5:4 | F5:2 Ab5:2 C6:4 r:2 Eb6:2 C6:4 | E5:2 G5:2 Bb5:4 C6:4 G5:4 | Ab5:4 C6:4 Eb6:4 C6:4 | Db6:4 Bb5:4 G5:4 Eb5:4';
    s.mel(0, a, 'vibes', .8, { pan: .1 }); s.mel(8, a, 'whistle', .7, { pan: .08, with: 'vibes', withUp: 0, withV: .6 }); s.mel(16, 'Db6:6 C6:2 Bb5:4 F5:4 | G5:4 Bb5:4 Db6:8 | C6:6 Bb5:2 Ab5:4 Eb5:4 | F5:4 Ab5:4 C6:8 | Db6:4 F6:4 Db6:4 Bb5:4 | C6:6 Bb5:2 G5:4 E5:4 | F5:4 Ab5:4 C6:4 Eb6:4 | Db6:4 Bb5:4 G5:4 r:4', 'flute', .74, { pan: -.08, with: 'celesta', withUp: 0, withV: .4 }); s.mel(24, a, 'flute', .74, { pan: .08, with: 'vibes', withUp: 0, withV: .65 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, ['x.....x...x.....', '..x...x.....x...'], 'ep', { lo: 56, v: .44, d: 2.4, pan: -.28 }); s.low(q, p, 'r..r..o.r..r..5~', { v: .84, d: 2 }); s.pad(q, p, 'strings', { lo: 58, v: q ? .2 : .1 }); } s.comp(8, A, '..2.0.1...2.0.1.', 'pizz', { lo: 68, v: .34, d: 1, pan: .42 }); s.comp(24, A, '..2.0.1...2.0.1.', 'pizz', { lo: 68, v: .36, d: 1, pan: .42 });
    s.beat(0, 32, { K: 'x...x...x...x...', h: 'x-X-x-X-x-X-x-X-' }, .42); s.beat(4, 28, { s: '....x.......x...' }, .34); s.beat(8, 24, { p: '....x.......x...', o: '..............x.' }, .28); for (const q of [8, 16, 24]) s.beat(q, 1, { z: 'x...............' }, .3);
    return [s, { vibes: [.8, .3], whistle: [.54, .32], flute: [.6, .32], celesta: [.56, .36], ep: [.78, .2, HP(130)], pizz: [.6, .2], strings: [.8, .46, HP(210)], bass: [0.64, .04], kick: [0.8, .02], drum: [0.72, .14] }, { rt: 1.4 }];
  },
  /* 별빛 시내 낮 2: 전차 타고 한 바퀴. 걷는 베이스의 스윙 재즈 */
  tram() {
    const s = new Song({ bpm: 150, bars: 40, swing: .66, seed: 209 }), A = P('Gm7 | C7 | Fmaj7 | Bbmaj7 | Em7b5 | A7 | Dm7 | D7'), B = P('Gm7 | C7 | Am7 | D7 | Gm7 | C7 | Fmaj7 | D7');
    const a = 'D5:4 G5:2 Bb5:6 A5:2 G5:2 | E5:4 G5:4 Bb5:4 r:4 | A5:4 C6:2 A5:6 F5:4 | D5:4 F5:4 A5:4 r:4 | Bb5:4 G5:2 E5:6 G5:4 | C#6:4 A5:4 G5:4 E5:4 | F5:4 A5:2 D6:6 A5:4 | C6:4 A5:4 F#5:4 r:4', b = 'Bb5:6 D6:2 F6:8 | E6:6 C6:2 Bb5:8 | C6:6 A5:2 G5:8 | F#5:4 A5:4 C6:8 | D6:4 Bb5:4 G5:4 Bb5:4 | C6:4 G5:4 E5:8 | A5:4 C6:4 E6:8 | D6:4 C6:4 A5:4 F#5:4';
    s.mel(0, a, 'clarinet', .78, { pan: .1 }); s.mel(8, a, 'vibes', .82, { pan: .12, with: 'clarinet', withUp: -12, withV: .5 }); s.mel(16, b, 'flute', .74, { pan: -.1 }); s.mel(24, 'G5:2 Bb5:2 D6:2 F6:2 D6:2 Bb5:2 G5:4 | E5:2 G5:2 Bb5:2 C6:2 E6:4 r:4 | C6:2 A5:2 F5:2 A5:2 C6:2 E6:2 C6:4 | D6:2 Bb5:2 F5:2 D5:2 F5:4 r:4 | E5:2 G5:2 Bb5:2 D6:2 Bb5:2 G5:2 E5:4 | C#5:2 E5:2 G5:2 A5:2 C#6:4 r:4 | D6:2 A5:2 F5:2 A5:2 D6:2 F6:2 D6:4 | C6:2 A5:2 F#5:2 A5:2 D5:4 r:4', 'piano', .78, { pan: .1 }); s.mel(32, a, 'clarinet', .78, { pan: .1, with: 'vibes', withUp: 0, withV: .6 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A], [32, A]]) { s.comp(q, p, ['x.....x.........', '......x.....x...'], 'ep', { lo: 57, v: .42, d: 2, pan: -.3 }); s.low(q, p, 'r...3...5...~...', { v: .86, d: 4 }); }
    s.beat(0, 40, { R: 'x...x.x.x...x.x.', n: '....x.......x...', k: 'x.......-.......' }, .4); s.beat(8, 32, { r: ['..............-.', '......-.........'] }, .36); for (const q of [16, 32]) s.beat(q, 1, { z: 'x...............' }, .28);
    return [s, { clarinet: [.7, .26], vibes: [.82, .32], flute: [.6, .3], piano: [.86, .2], ep: [.74, .18, HP(130)], bass: [0.66, .05], kick: [0.7, .03], drum: [0.85, .16] }, { rt: 1.3 }];
  },
  /* 별빛 시내 밤: 창가의 불빛. 졸린 전기 피아노와 첼레스타 별 */
  starNight() {
    const s = new Song({ bpm: 78, bars: 24, swing: .58, seed: 210 }), A = P('Gbmaj7 | Fm7 | Ebm7 | Ab7 | Dbmaj7 | Bbm7 | Ebm7 | Ab7sus4'), B = P('Gbmaj7 | Ab7 | Fm7 | Bbm7 | Ebm7 | Ab7 | Dbmaj7 | Ab7');
    const a = 'F5:6 Db5:2 Bb4:8 | Ab5:6 F5:2 C5:8 | Gb5:4 Bb5:4 Db6:8 | C6:6 Ab5:2 Eb5:8 | F5:4 Ab5:4 C6:8 | Db6:6 Bb5:2 F5:8 | Bb5:4 Gb5:4 Eb5:8 | Db5:4 Eb5:4 Ab5:8';
    s.mel(0, a, 'celesta', .74, { pan: .12 }); s.mel(8, 'Bb5:4 Db6:4 F6:8 | Eb6:4 C6:4 Ab5:8 | C6:4 Ab5:4 F5:8 | Db5:4 F5:4 Ab5:8 | Gb5:4 Bb5:4 Db6:8 | C6:4 Ab5:4 Gb5:8 | F5:4 Ab5:4 Db6:8 | C6:4 Bb5:2 Ab5:2 Eb5:4 r:4', 'flute', .6, { pan: -.08 }); s.mel(16, a, 'vibes', .74, { pan: .1, with: 'celesta', withUp: 12, withV: .3 });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.comp(q, p, ['x.........^.....', 'x.....^.....x...'], 'ep', { lo: 55, v: .44, d: 6, strum: .014, pan: -.2 }); s.low(q, p, 'r.....r...5.....', { v: .74, d: 5 }); if (q) s.pad(q, p, 'choir', { lo: 58, v: .12 }); }
    s.beat(0, 24, { k: 'x.........x.....', r: '....x.......x...', h: '..-...-...-...-.' }, .34); s.beat(8, 1, { t: 'x...............' }, .3); s.beat(16, 1, { t: 'x...............' }, .3);
    return [s, { celesta: [1.15, .45], flute: [.56, .38], vibes: [.8, .38], ep: [0.66, .26, HP(120)], choir: [.7, .5, HP(220)], bass: [.76, .04], kick: [.5, .03], drum: [0.6, .22] }, { rt: 2, lufs: -19 }];
  }
};
