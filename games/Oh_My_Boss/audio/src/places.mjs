// 건물마다 흐르는 13곡. 마을 곡보다 짧은 고리(27~45초)이고, 창을 읽는 동안 거슬리지 않게 조금 낮게 섞는다.
import { Song } from './synth.mjs';
const P = Song.prog, PK = ['pk', 210, 1.2, 3], HP = (f = 90) => ['hp', f];

export const PLACES = {
  /* 우리 동네 부동산: 열쇠 꾸러미를 흔들며 걷는 우쿨렐레와 휘파람 */
  estate() {
    const s = new Song({ bpm: 114, bars: 16, swing: .58, seed: 101 }), A = P('C | Am7 | Dm7 | G7 | C | E7 | F | G7'), B = P('F | G7 | Em7 | Am7 | Dm7 | G7 | C | G7');
    s.mel(0, 'E5:2 G5:2 C6:4 B5:2 A5:2 G5:4 | E5:2 A5:2 C6:4 A5:4 r:4 | F5:2 A5:2 D6:4 C6:2 A5:2 F5:4 | G5:2 B5:2 D6:4 G5:4 r:4 | E5:2 G5:2 C6:4 D6:2 C6:2 G5:4 | G#5:4 B5:4 E6:4 D6:4 | C6:4 A5:2 C6:2 A5:4 F5:4 | G5:4 B5:2 D6:2 B5:4 r:4', 'whistle', .7, { pan: .1, with: 'celesta', withUp: 0, withV: .3 });
    s.mel(8, 'A5:4 C6:4 F5:8 | B5:4 D6:4 G5:8 | G5:4 B5:4 E5:8 | C6:4 E6:4 A5:8 | D6:4 C6:2 A5:2 F5:8 | B5:4 A5:2 G5:2 D5:8 | E5:2 G5:2 C6:4 E6:8 | D6:4 B5:4 G5:8', 'clarinet', .68, { pan: -.12, with: 'pizz', withUp: 0, withV: .4 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, ['..x...x...x.x.x.', '..x...x.x.x...x.'], 'uke', { lo: 60, v: .5, d: 2, strum: .008, pan: -.32 }); s.low(q, p, 'r.......5.....~.', { v: .8, d: 6 }); } s.pad(8, B, 'strings', { lo: 55, v: .16 });
    s.beat(0, 16, { x: 'x.-.X.-.x.-.X.-.', k: 'x.......x.......', j: '....x.......x...' }, .5); s.beat(8, 8, { w: ['x..x..x.........', '........x..x..x.'] }, .3);
    return [s, { whistle: [.62, .3], celesta: [.6, .35], clarinet: [.6, .28], pizz: [.7, .2], uke: [.66, .14, HP(160)], bass: [.76, .04], strings: [.8, .45, HP(200)], kick: [.5, .03], drum: [.5, .15] }, { rt: 1.3, lufs: -18 }];
  },
  /* 인재 사무소: 새 식구를 맞는 설렘. 통통 튀는 클라리넷과 마림바 */
  hire() {
    const s = new Song({ bpm: 122, bars: 16, seed: 102 }), A = P('G | Em7 | Am7 | D7 | G | B7 | C | D7'), B = P('C | D7 | Bm7 | E7 | Am7 | D7 | G | D7');
    s.mel(0, 'D5:3 G5:3 B5:2 A5:4 G5:4 | E5:3 G5:3 B5:2 G5:8 | C5:3 E5:3 A5:2 C6:4 A5:4 | F#5:3 A5:3 D5:2 A5:8 | D5:3 G5:3 B5:2 D6:4 B5:4 | D#5:3 F#5:3 B5:2 A5:8 | E5:3 G5:3 C6:2 B5:4 G5:4 | A5:4 F#5:4 D5:4 r:4', 'clarinet', .74, { pan: .1, with: 'marimba', withUp: 0, withV: .45 });
    s.mel(8, 'E5:4 G5:4 C6:8 | D6:6 C6:2 A5:8 | B5:4 D6:4 F#5:8 | G#5:4 B5:4 E5:8 | A5:4 C6:4 E6:8 | D6:4 C6:4 A5:4 F#5:4 | G5:6 B5:2 D6:8 | C6:4 A5:4 F#5:4 D5:4', 'flute', .72, { pan: -.1, with: 'vibes', withUp: 0, withV: .35 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, '..x...x...x...x.', 'nylon', { lo: 55, v: .48, d: 2, strum: .005, pan: -.35 }); s.comp(q, p, '0.1.2.1.0.1.2.1.', 'marimba', { lo: 60, v: .26, d: 2, pan: .36 }); s.low(q, p, 'r...5...r...5.~.', { v: .8, d: 3 }); }
    s.beat(0, 16, { k: 'x.......x.......', n: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, .4); s.beat(15, 1, { w: '........x.x.X...' }, .4);
    return [s, { clarinet: [.62, .28], marimba: [.7, .22], flute: [.6, .32], vibes: [.7, .3], nylon: [.54, .13, PK, HP()], bass: [.76, .04], kick: [.55, .03], drum: [.46, .16] }, { rt: 1.3, lufs: -18 }];
  },
  /* 사장님 집무실: 차분하지만 꿈이 커지는 피아노와 현 */
  office() {
    const s = new Song({ bpm: 94, bars: 16, swing: .54, seed: 103 }), A = P('Bbmaj7 | Gm7 | Cm7 | F7 | Bbmaj7 | D7 | Ebmaj7 | F7'), B = P('Ebmaj7 | F7 | Dm7 | Gm7 | Cm7 | F7 | Bbmaj7 | F7');
    s.mel(0, 'F5:6 D5:2 Bb5:8 | D5:6 F5:2 G5:8 | G5:6 Eb5:2 C6:8 | A5:4 G5:4 F5:8 | F5:6 D5:2 Bb5:4 C6:4 | D6:6 C6:2 A5:8 | Bb5:4 G5:4 Eb5:4 G5:4 | F5:4 A5:4 C6:8', 'piano', .74, { pan: .08 });
    s.mel(8, 'G5:4 Bb5:4 D6:8 | C6:4 A5:4 F5:8 | F5:4 A5:4 D6:8 | Bb5:4 G5:4 D5:8 | Eb5:4 G5:4 C6:8 | A5:4 C6:4 Eb6:8 | D6:6 C6:2 Bb5:8 | A5:4 F5:4 C5:8', 'flute', .66, { pan: -.08, with: 'piano', withUp: 0, withV: .5 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, 'b...x.....x.x...', 'piano', { lo: 55, v: .34, d: 4, pan: -.2 }); s.low(q, p, 'r.........5...~.', { v: .74, d: 8 }); s.pad(q, p, 'strings', { lo: 55, v: q ? .26 : .18 }); } s.comp(8, B, '....0...1...2...', 'celesta', { lo: 72, v: .26, d: 4, pan: .4 });
    s.beat(0, 16, { x: '....x.......x...', k: 'x.........x.....' }, .42); s.beat(8, 8, { b: '....x.......x...' }, .4);
    return [s, { piano: [1, .24], flute: [.56, .34], strings: [.85, .5, HP(180)], celesta: [.55, .4], bass: [.74, .04], kick: [.5, .03], drum: [.42, .16] }, { rt: 1.7, lufs: -18.5 }];
  },
  /* 대나무 은행: 대숲 바람처럼 느긋한 비브라폰 */
  bank() {
    const s = new Song({ bpm: 88, bars: 16, swing: .6, seed: 104 }), A = P('Fmaj7 | Dm7 | Gm7 | C7 | Fmaj7 | D7 | Gm7 | C7'), B = P('Bbmaj7 | Am7 | Gm7 | Fmaj7 | Bbmaj7 | A7 | Dm7 | C7');
    s.mel(0, 'A5:6 C6:2 F5:8 | A5:6 F5:2 D5:8 | Bb5:6 D6:2 G5:8 | E5:6 G5:2 C5:8 | A5:6 C6:2 F6:8 | F#5:6 A5:2 C6:8 | Bb5:4 A5:4 G5:4 F5:4 | E5:4 G5:4 C6:8', 'vibes', .72, { pan: .1 });
    s.mel(8, 'D6:6 Bb5:2 F5:8 | C6:6 A5:2 E5:8 | Bb5:6 G5:2 D5:8 | A5:6 F5:2 C5:8 | D5:4 F5:4 Bb5:8 | C#6:4 E6:4 A5:8 | F5:4 A5:4 D6:8 | C6:4 Bb5:4 G5:8', 'flute', .64, { pan: -.12, up: -12, with: 'vibes', withUp: 12, withV: .4 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, 'b...x...2.1.x...', 'nylon', { lo: 53, v: .48, d: 4, strum: .012, pan: -.3 }); s.low(q, p, 'r.......r.5.....', { v: .76, d: 6 }); } s.comp(0, A, '......^.......^.', 'ep', { lo: 58, v: .28, d: 4, pan: .34 }); s.pad(8, B, 'choir', { lo: 57, v: .13 });
    s.beat(0, 16, { x: 'x-..X-..x-..X-..', k: 'x.........x.....', w: '......x.......-.' }, .4);
    return [s, { vibes: [.85, .34], flute: [.6, .34], nylon: [.58, .16, PK, HP()], ep: [.6, .22, HP(160)], choir: [.7, .5, HP(220)], bass: [.76, .04], kick: [.5, .03], drum: [.42, .2] }, { rt: 1.7, lufs: -18.5 }];
  },
  /* 증권거래소: 숫자판이 넘어가듯 재빠른 피치카토 */
  market() {
    const s = new Song({ bpm: 140, bars: 24, seed: 105 }), A = P('Dm | Dm | Gm | A7 | Dm | Bb | Gm | A7'), B = P('F | C7 | Gm7 | Dm | F | C7 | Bb | A7'), a = 'D5:2 F5:2 A5:2 D6:2 r:2 C6:2 A5:4 | D5:2 F5:2 A5:2 F5:2 E5:4 D5:4 | G5:2 Bb5:2 D6:2 G6:2 r:2 F6:2 D6:4 | C#6:2 E6:2 A5:2 G5:2 E5:4 r:4 | D5:2 F5:2 A5:2 D6:2 r:2 E6:2 F6:4 | F6:2 D6:2 Bb5:2 D6:2 F5:8 | G5:2 Bb5:2 D6:2 Bb5:2 G5:4 Bb5:4 | A5:2 C#6:2 E6:2 G6:2 A5:4 r:4';
    s.mel(0, a, 'pizz', .8, { pan: .12, with: 'marimba', withUp: 0, withV: .45 }); s.mel(8, 'A5:4 C6:2 A5:2 F5:8 | G5:4 Bb5:2 G5:2 E5:8 | Bb5:4 D6:2 Bb5:2 G5:8 | A5:4 F5:2 A5:2 D5:8 | C6:4 A5:2 C6:2 F6:8 | E6:4 C6:2 E6:2 G5:8 | F5:2 Bb5:2 D6:4 F6:8 | E6:4 C#6:4 A5:8', 'clarinet', .74, { pan: -.1, with: 'vibes', withUp: 0, withV: .3 }); s.mel(16, a, 'marimba', .82, { pan: .12, with: 'flute', withUp: 0, withV: .5 });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.comp(q, p, ['..x...x...x...x.', '..x...x...x.x...'], 'pizz', { lo: 55, v: .5, d: 1, pan: -.36 }); s.low(q, p, 'r...5...r...5.~.', { v: .82, d: 3 }); } s.comp(8, B, 'x.......x.......', 'accordion', { lo: 57, v: .22, d: 7, pan: .34 }); s.pad(16, A, 'strings', { lo: 57, v: .15 });
    s.beat(0, 24, { h: 'x.x-x.x-x.x-x.x-', k: 'x.......x.......', r: '....x.......x...' }, .44); s.beat(8, 16, { x: '-x-x-x-x-x-x-x-x' }, .3); s.beat(23, 1, { w: 'x.x.W.x.x...X...' }, .4);
    return [s, { pizz: [.92, .2], marimba: [.72, .22], clarinet: [.6, .28], vibes: [.66, .3], flute: [.52, .32], accordion: [.55, .24, HP(180)], strings: [.75, .45, HP(200)], bass: [.78, .04], kick: [.55, .03], drum: [.46, .14] }, { rt: 1.2, lufs: -18 }];
  },
  /* 꾸밈방: 거울 앞에서 한 바퀴. 반짝이는 보사노바 */
  closet() {
    const s = new Song({ bpm: 122, bars: 16, seed: 106 }), A = P('Amaj7 | F#m7 | Bm7 | E7 | C#m7 | F#7 | Bm7 | E7'), B = P('Dmaj7 | Dm6 | C#m7 | F#7 | Bm7 | E7 | Amaj7 | E7');
    s.mel(0, 'C#6:3 B5:3 A5:4 E5:6 | A5:3 G#5:3 F#5:4 C#5:6 | D5:3 F#5:3 A5:4 D6:6 | B5:3 G#5:3 E5:4 D5:6 | E5:3 G#5:3 B5:4 C#6:6 | C#6:3 A#5:3 F#5:4 E5:6 | D5:3 F#5:3 B5:4 A5:6 | G#5:3 B5:3 D6:4 r:6', 'flute', .72, { pan: .1, with: 'celesta', withUp: 0, withV: .42 });
    s.mel(8, 'F#5:6 A5:2 C#6:8 | F5:6 A5:2 B5:8 | E5:6 G#5:2 B5:8 | A#5:6 C#6:2 E6:8 | D6:4 C#6:4 B5:4 A5:4 | G#5:4 B5:4 D6:4 F#5:4 | E5:6 G#5:2 A5:8 | B5:4 G#5:4 E5:8', 'vibes', .78, { pan: .1, with: 'clarinet', withUp: -12, withV: .4 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, ['x..x..x...x..x..', '..x...x..x..x...'], 'nylon', { lo: 55, v: .5, d: 2.2, strum: .005, pan: -.34 }); s.low(q, p, 'r.....55r.....5~', { v: .8, d: 6 }); } s.pad(8, B, 'strings', { lo: 57, v: .18 });
    s.beat(0, 16, { x: 'x-x-X-x-x-x-X-x-', r: ['x..x..x...x..x..', '..x...x..x..x...'], k: 'x.....xxx.....xx' }, .42); s.beat(0, 1, { t: 'x...............' }, .4); s.beat(8, 1, { t: 'x...............' }, .4);
    return [s, { flute: [.6, .34], celesta: [.6, .38], vibes: [.76, .32], clarinet: [.5, .3], nylon: [.54, .13, PK, HP()], strings: [.8, .48, HP(200)], bass: [.76, .04], kick: [.52, .03], drum: [.46, .16] }, { rt: 1.5, lufs: -17.5 }];
  },
  /* 경영 일지 책방: 책장 넘기는 소리 사이의 첼레스타 */
  library() {
    const s = new Song({ bpm: 90, bars: 16, swing: .56, seed: 107 }), A = P('Dmaj7 | Bm7 | Em7 | A7 | F#m7 | B7 | Em7 | A7'), B = P('Gmaj7 | F#m7 | Em7 | Dmaj7 | Gmaj7 | F#7 | Bm7 | A7');
    s.mel(0, 'F#5:4 A5:4 D6:8 | D6:4 C#6:4 B5:8 | B5:4 G5:4 E5:8 | G5:4 E5:4 C#5:8 | A5:4 C#6:4 F#5:8 | D#5:4 F#5:4 A5:8 | G5:4 B5:4 E6:8 | E6:4 C#6:4 A5:8', 'celesta', .74, { pan: .12 });
    s.mel(8, 'B5:4 D6:4 F#5:8 | A5:4 C#6:4 E5:8 | G5:4 B5:4 D5:8 | F#5:4 A5:4 C#5:8 | B5:4 D6:4 G5:8 | A#5:4 C#6:4 F#5:8 | D5:4 F#5:4 B5:8 | C#6:4 B5:4 A5:8', 'piano', .66, { pan: .06, with: 'celesta', withUp: 0, withV: .34 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, 'b.0.1.2.3.2.1.0.', 'nylon', { lo: 54, v: .42, d: 4, pan: -.28 }); s.low(q, p, 'r...............', { v: .62, d: 12 }); s.pad(q, p, 'strings', { lo: 54, v: q ? .2 : .13 }); } s.mel(4, 'r:16 | r:16 | r:8 B4:8 | C#5:8 E5:8', 'clarinet', .4, { pan: -.35, log: false });
    s.beat(0, 16, { g: '....x.......x...' }, .35);
    return [s, { celesta: [.82, .4], piano: [.9, .28], nylon: [.62, .2, PK, HP()], strings: [.8, .5, HP(180)], clarinet: [.5, .34], bass: [.7, .04], drum: [.4, .24] }, { rt: 1.9, lufs: -19 }];
  },
  /* 마을 안내소: 어서 오세요! 손을 흔드는 아코디언 */
  info() {
    const s = new Song({ bpm: 118, bars: 16, swing: .56, seed: 108 }), A = P('G | C | G | D7 | G | C | Am7 D7 | G'), B = P('Em7 | Bm7 | C | G | Am7 | D7 | G | D7');
    s.mel(0, 'G5:4 B5:2 D6:2 B5:4 G5:4 | C6:4 E5:2 G5:2 C6:8 | B5:4 D6:2 B5:2 G5:4 D5:4 | F#5:4 A5:4 D5:8 | G5:4 B5:2 D6:2 G6:4 D6:4 | E6:4 C6:2 G5:2 E5:8 | C6:4 A5:4 F#5:4 A5:4 | G5:8 r:8', 'accordion', .76, { pan: .1, with: 'celesta', withUp: 0, withV: .3 });
    s.mel(8, 'E5:4 G5:4 B5:8 | D5:4 F#5:4 B5:8 | E5:4 G5:4 C6:8 | D5:4 G5:4 B5:8 | C6:2 B5:2 A5:4 E5:8 | F#5:2 A5:2 C6:4 D6:8 | B5:4 G5:4 D5:8 | A5:4 F#5:4 D5:8', 'whistle', .68, { pan: -.08, with: 'marimba', withUp: 0, withV: .4 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, '....x.......x.x.', 'uke', { lo: 62, v: .5, d: 2, strum: .008, pan: -.34 }); s.comp(q, p, '..0.1.2...0.2.1.', 'nylon', { lo: 55, v: .34, d: 3, pan: .32 }); s.low(q, p, 'r.......5.....~.', { v: .8, d: 6 }); }
    s.beat(0, 16, { k: 'x.......x.......', b: '....x.......x...', x: 'x.-.x.-.x.-.x.-.' }, .48); s.beat(7, 1, { p: '........x...x...' }, .4); s.beat(8, 8, { j: '....x.......x...' }, .4);
    return [s, { accordion: [.78, .26, HP(160)], celesta: [.6, .35], whistle: [.6, .32], marimba: [.66, .24], uke: [.62, .14, HP(160)], nylon: [.5, .14, PK, HP()], bass: [.76, .04], kick: [.55, .03], drum: [.48, .15] }, { rt: 1.3, lufs: -18 }];
  },
  /* 빵집: 갓 구운 아침의 왈츠 */
  bakery() {
    const s = new Song({ bpm: 156, bars: 32, beats: 3, seed: 109 }), A = P('C | C | F | C | Am | D7 | G7 | G7'), Z = P('C | C7 | F | Fm | C | G7 | C | C'), B = P('F | C | G7 | C | F | E7 | Am | G7'), a = 'G5:4 E5:4 G5:4 | C6:8 G5:4 | A5:4 C6:4 A5:4 | G5:8 E5:4 | A5:4 C6:4 E6:4 | D6:8 A5:4 | B5:4 D6:4 F5:4 | G5:8 r:4', z = 'G5:4 E5:4 G5:4 | C6:8 Bb5:4 | A5:4 C6:4 F6:4 | Ab5:8 C6:4 | G5:4 C6:4 E6:4 | D6:4 B5:4 G5:4 | C6:8 G5:4 | C6:4 r:8';
    s.mel(0, a, 'accordion', .76, { pan: .1 }); s.mel(8, z, 'accordion', .78, { pan: .1, with: 'celesta', withUp: 0, withV: .34 }); s.mel(16, 'A5:4 F5:4 C6:4 | G5:8 E5:4 | F5:4 D5:4 B5:4 | E5:8 C5:4 | C6:4 A5:4 F5:4 | B5:8 G#5:4 | A5:4 C6:4 E6:4 | D6:8 B5:4', 'clarinet', .74, { pan: -.1, with: 'vibes', withUp: 0, withV: .3 }); s.mel(24, z, 'flute', .74, { pan: .08, with: 'accordion', withUp: 0, withV: .4 });
    for (const [q, p] of [[0, A], [8, Z], [16, B], [24, Z]]) { s.comp(q, p, '....x...x...', 'nylon', { lo: 55, v: .5, d: 2.4, strum: .006, pan: -.32 }); s.low(q, p, ['r...........', '5...........'], { v: .8, d: 8 }); } s.pad(16, B, 'strings', { lo: 57, v: .16 });
    s.beat(0, 32, { k: 'x...........', b: '....x...x...' }, .4); s.beat(16, 16, { t: ['x...........', '............', '............', '............'] }, .3);
    return [s, { accordion: [.74, .26, HP(160)], celesta: [.6, .35], clarinet: [.6, .28], vibes: [.66, .3], flute: [.58, .32], nylon: [.56, .15, PK, HP()], strings: [.8, .45, HP(200)], bass: [.78, .04], kick: [.5, .03], drum: [.42, .18] }, { rt: 1.4, lufs: -18 }];
  },
  /* 카페: 늦은 오후의 흔들리는 전기 피아노와 클라리넷 */
  coffee() {
    const s = new Song({ bpm: 98, bars: 16, swing: .64, seed: 110 }), A = P('Bbmaj7 | G7 | Cm7 | F7 | Dm7 | G7 | Cm7 | F7'), B = P('Ebmaj7 | Ebm6 | Dm7 | G7 | Cm7 | F7 | Bbmaj7 | F7');
    s.mel(0, 'D5:2 F5:2 A5:2 Bb5:6 r:4 | B5:2 A5:2 F5:2 D5:6 r:4 | Eb5:2 G5:2 Bb5:2 C6:6 r:4 | A5:2 G5:2 Eb5:2 C5:6 r:4 | F5:2 A5:2 C6:2 D6:6 r:4 | F6:2 D6:2 B5:2 G5:6 r:4 | Eb5:2 F5:2 G5:2 Bb5:6 G5:4 | A5:2 C6:2 Eb6:2 C6:6 r:4', 'clarinet', .74, { pan: .1, up: -12 });
    s.mel(8, 'G5:4 Bb5:4 D6:8 | F#5:4 Bb5:4 C6:8 | F5:4 A5:4 C6:8 | B5:4 D6:4 F5:8 | Eb5:4 G5:4 Bb5:8 | A5:4 C6:4 Eb5:8 | D5:4 F5:4 A5:8 | C6:4 A5:4 F5:8', 'vibes', .74, { pan: .12 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, ['x.....x.....x...', '..x...x...x.....'], 'ep', { lo: 57, v: .44, d: 4, pan: -.25 }); s.low(q, p, 'r...3...5...~...', { v: .78, d: 4 }); }
    s.beat(0, 16, { z: '....x.......x...', h: '......x.......x.', k: 'x.........-.....' }, .36); s.beat(0, 16, { s: '....-.......-...' }, .2); s.beat(8, 8, { r: '......-.....-...' }, .3);
    return [s, { clarinet: [.7, .3], vibes: [.8, .34], ep: [.8, .22, HP(130)], bass: [.8, .05], kick: [.5, .03], drum: [.44, .2] }, { rt: 1.6, lufs: -18.5 }];
  },
  /* 마켓: 아침 장이 서는 소리. 마림바와 셰이커 */
  grocer() {
    const s = new Song({ bpm: 126, bars: 16, seed: 111 }), A = P('D | G | A7 | D | D | G | A7 | A7'), B = P('Bm | F#m | G | D | Em7 | A7 | D | A7');
    s.mel(0, 'D5:2 F#5:2 A5:3 A5:3 F#5:2 A5:4 | B5:2 A5:2 G5:3 B5:3 D6:2 B5:4 | C#6:2 B5:2 A5:3 G5:3 E5:2 G5:4 | F#5:4 A5:4 D5:4 r:4 | D5:2 F#5:2 A5:3 D6:3 C#6:2 A5:4 | B5:2 D6:2 G6:3 D6:3 B5:2 G5:4 | A5:2 C#6:2 E6:3 C#6:3 A5:2 G5:4 | E5:4 C#5:4 A5:4 r:4', 'marimba', .84, { pan: .1, with: 'whistle', withUp: 0, withV: .42 });
    s.mel(8, 'D6:4 B5:4 F#5:8 | C#6:4 A5:4 F#5:8 | B5:4 G5:4 D5:8 | A5:4 F#5:4 D5:8 | G5:4 B5:4 E6:8 | C#6:4 E6:4 A5:8 | F#5:2 A5:2 D6:4 F#6:8 | E6:4 C#6:4 A5:8', 'flute', .72, { pan: -.1, with: 'marimba', withUp: 0, withV: .5 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, ['x..x..x...x.x...', 'x..x..x...x...x.'], 'uke', { lo: 60, v: .46, d: 2, strum: .006, pan: -.34 }); s.low(q, p, 'r.....5.r...5...', { v: .82, d: 4 }); }
    s.beat(0, 16, { x: 'x-xXx-xXx-xXx-xX', c: ['x......x....x...', 'x......x..x.....'], C: ['...x......x...x.', '...x..........x.'], k: 'x.......x.......' }, .42); s.beat(15, 1, { w: 'x..x..x.....X...' }, .4);
    return [s, { marimba: [.8, .24], whistle: [.5, .3], flute: [.6, .32], uke: [.62, .14, HP(160)], bass: [.78, .04], kick: [.54, .03], drum: [.5, .15] }, { rt: 1.2, lufs: -18 }];
  },
  /* 공방: 뚝딱뚝딱, 망치와 대팻밥의 박자 */
  workshop() {
    const s = new Song({ bpm: 108, bars: 16, swing: .58, seed: 112 }), A = P('Em | Em | Am | B7 | Em | C | Am | B7'), B = P('G | D | C | G | Am | Em | B7 | B7');
    s.mel(0, 'E5:2 r:2 G5:2 B5:2 E6:4 B5:4 | G5:2 r:2 E5:2 G5:2 B5:8 | A5:2 r:2 C6:2 E6:2 C6:4 A5:4 | B5:2 A5:2 F#5:4 D#5:4 r:4 | E5:2 r:2 G5:2 B5:2 E6:4 G6:4 | E6:2 r:2 C6:2 G5:2 E5:8 | C6:2 B5:2 A5:4 E5:4 C5:4 | B4:4 D#5:4 F#5:4 r:4', 'clarinet', .78, { pan: .1, up: -12, with: 'pizz', withUp: 0, withV: .5 });
    s.mel(8, 'D6:4 B5:4 G5:8 | A5:4 F#5:4 D5:8 | G5:4 C6:4 E6:8 | D6:4 B5:4 G5:8 | C6:4 A5:4 E5:8 | B5:4 G5:4 E5:8 | F#5:2 A5:2 B5:4 D#6:8 | F#6:4 D#6:4 B5:8', 'accordion', .7, { pan: -.1, with: 'marimba', withUp: 0, withV: .4 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, '....x.......x...', 'nylon', { lo: 52, v: .5, d: 2, strum: .007, pan: -.32 }); s.low(q, p, 'r.......5...~...', { v: .84, d: 5 }); }
    s.beat(0, 16, { r: ['x...x.x.x...x...', 'x...x.x.x.x.x...'], w: ['......x.......x.', '..x...x.......x.'], k: 'x.......x.......', g: ['............x...', '....x.......x...'] }, .5); s.beat(8, 8, { t: ['....x...........', '............x...'] }, .3);
    return [s, { clarinet: [.72, .26], pizz: [.82, .2], accordion: [.64, .26, HP(160)], marimba: [.7, .24], nylon: [.56, .14, PK, HP()], bass: [.8, .04], kick: [.56, .03], drum: [.56, .16] }, { rt: 1.2, lufs: -18 }];
  },
  /* 전자 가게: 별빛처럼 깜박이는 회로 */
  lab() {
    const s = new Song({ bpm: 126, bars: 16, seed: 113 }), A = P('Cmaj7 | D | Cmaj7 | D | Em7 | A7 | Dm7 | G7'), B = P('Fmaj7 | G | Em7 | Am7 | Fmaj7 | G | C | D');
    s.mel(0, 'E5:2 G5:2 B5:2 E6:2 D6:4 B5:4 | F#5:2 A5:2 D6:2 F#6:2 E6:4 D6:4 | G5:2 B5:2 C6:2 E6:2 G6:8 | F#6:4 D6:4 A5:8 | E5:2 G5:2 B5:2 D6:2 E6:4 B5:4 | C#6:2 E6:2 G5:2 A5:2 C#6:8 | F5:2 A5:2 C6:2 D6:2 F6:8 | D6:4 B5:4 G5:4 r:4', 'celesta', .78, { pan: .12, with: 'vibes', withUp: 0, withV: .4 });
    s.mel(8, 'A5:6 C6:2 E6:8 | D6:6 B5:2 G5:8 | G5:6 B5:2 E6:8 | C6:6 A5:2 E5:8 | A5:4 C6:4 F6:8 | G6:4 D6:4 B5:8 | E6:4 C6:4 G5:8 | F#5:4 A5:4 D6:8', 'whistle', .66, { pan: -.06, with: 'celesta', withUp: 0, withV: .4 });
    for (const [q, p] of [[0, A], [8, B]]) { s.comp(q, p, '0.1.2.3.0.1.2.3.', 'ep', { lo: 60, v: .32, d: 2, pan: -.36 }); s.comp(q, p, 'x.....x...x.....', 'ep', { lo: 52, v: .3, d: 4, pan: .2 }); s.low(q, p, 'r..r..r.r..r..5.', { v: .76, d: 2 }); } s.pad(8, B, 'choir', { lo: 57, v: .13 });
    s.beat(0, 16, { k: 'x...x...x...x...', h: '..x...x...x...x.', n: '....x.......x...' }, .4); s.beat(8, 8, { h: 'x-x-x-x-x-x-x-x-' }, .24); s.beat(7, 1, { w: '........x.x.x.X.' }, .36);
    return [s, { celesta: [.84, .38], vibes: [.7, .34], whistle: [.56, .34], ep: [.78, .24, HP(120)], choir: [.7, .5, HP(220)], bass: [.76, .04], kick: [.54, .03], drum: [.44, .16] }, { rt: 1.6, lufs: -18 }];
  }
};
