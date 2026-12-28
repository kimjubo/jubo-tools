// 이 게임을 위해 새로 쓴 곡들. 여기 10곡은 햇살 마을의 계절과 밤, 일터에 쓰고, 마을마다 다른 10곡은 towns.mjs, 건물마다 다른 13곡은 places.mjs에 있다.
import { Song } from './synth.mjs'; import { PLACES } from './places.mjs'; import { TOWNS } from './towns.mjs';
const P = Song.prog;

export const SONGS = {
  /* 타이틀: 볕 드는 골목. 통기타 셔플과 휘파람 */
  title() {
    const s = new Song({ bpm: 94, bars: 24, swing: .62, seed: 3 }), A = P('F | Dm7 | Gm7 | C7 | F | F7 | Bb Bbm6 | F C7'), B = P('Bb | C7 | Am7 | Dm7 | Gm7 | C7 | F | C7'), Z = P('F | Dm7 | Gm7 | C7 | F | F7 | Bb Bbm6 | F');
    const a = 'C5:2 D5:2 F5:4 A5:6 G5:2 | F5:4 D5:2 F5:6 r:4 | D5:2 F5:2 G5:4 Bb5:6 A5:2 | G5:4 E5:2 G5:6 r:4 | A5:4 C6:2 A5:6 F5:4 | Eb5:4 F5:2 A5:6 C6:4 | D6:6 Bb5:2 C#6:4 Bb5:4';
    s.mel(0, a + ' | A5:8 G5:4 E5:4', 'whistle', .72, { with: 'celesta', withUp: 0, withV: .3, pan: .1 });
    s.mel(8, 'D5:4 F5:4 Bb5:8 | E5:4 G5:4 C6:8 | C6:4 G5:2 E5:6 C5:4 | D5:4 F5:4 A5:8 | Bb5:4 A5:2 G5:6 D5:4 | E5:4 G5:2 Bb5:6 G5:4 | A5:6 G5:2 F5:4 C5:4 | D5:4 E5:4 G5:8', 'clarinet', .72, { pan: -.12, up: -12 });
    s.mel(8, 'D5:4 F5:4 Bb5:8 | E5:4 G5:4 C6:8 | C6:4 G5:2 E5:6 C5:4 | D5:4 F5:4 A5:8 | Bb5:4 A5:2 G5:6 D5:4 | E5:4 G5:2 Bb5:6 G5:4 | A5:6 G5:2 F5:4 C5:4 | D5:4 E5:4 G5:8', 'vibes', .3, { pan: .3 });
    s.mel(16, a + ' | F5:8 r:8', 'whistle', .74, { with: 'celesta', withUp: 0, withV: .34, pan: .1 }); s.mel(16, 'r:16 | r:8 A4:4 C5:4 | Bb4:12 r:4 | r:8 E4:4 G4:4 | F4:8 A4:8 | C5:8 Eb5:8 | D5:8 C#5:8 | C5:12 r:4', 'clarinet', .42, { pan: -.35, log: false });
    for (const [b, p] of [[0, A], [8, B], [16, Z]]) { s.comp(b, p, 'b...x.^.b...x.^.', 'nylon', { lo: 55, v: .55, d: 3, strum: .011, pan: -.3 }); s.low(b, p, 'r.......5.....~.', { v: .8, d: 7 }); }
    s.comp(8, B, '..0.1.2...0.2.1.', 'uke', { lo: 67, v: .32, d: 3, pan: .42 }); s.comp(16, Z, '..0.1.2...0.2.1.', 'uke', { lo: 67, v: .34, d: 3, pan: .42 }); s.pad(8, B, 'strings', { lo: 55, v: .2 }); s.pad(16, Z, 'strings', { lo: 60, v: .2 });
    s.beat(0, 24, { x: 'x.-.X.-.x.-.X.-.' }, .55); s.beat(4, 20, { k: 'x.......x.....-.', b: '....x.......x...' }, .75); s.beat(8, 8, { t: 'x...............' }, .35); s.beat(15, 1, { b: '....x.......x-xx' }, .6); s.beat(23, 1, { w: '........x.x.x...' }, .4);
    return [s, { whistle: [.62, .34], celesta: [.85, .5], clarinet: [.62, .3], vibes: [.95, .35], nylon: [.62, .16, ['pk', 210, 1.2, 3], ['hp', 90]], uke: [.75, .2, ['hp', 220]], bass: [.72, .04], strings: [.8, .45, ['hp', 200]], kick: [.6, .03], drum: [.5, .16] }];
  },
  /* 봄: 꽃길 산책. 보사노바 기타와 플루트 */
  spring() {
    const s = new Song({ bpm: 106, bars: 32, swing: .53, seed: 11 }), A = P('Cmaj7 | Am7 | Dm7 | G7 | Em7 | A7 | Dm7 | G7sus4 G7'), Z = P('Cmaj7 | Am7 | Dm7 | G7 | Em7 | A7 | Dm7 G7 | C6'), B = P('Fmaj7 | G7 | Em7 | Am7 | Fmaj7 | Fm6 | Cmaj7 A7 | Dm7 G7');
    const a = 'E5:3 G5:3 E5:2 D5:4 C5:4 | r:2 A4:2 C5:2 E5:6 D5:4 | F5:3 A5:3 F5:2 E5:4 D5:4 | r:2 B4:2 D5:2 G5:6 F5:4 | E5:3 G5:3 B5:2 A5:4 G5:4 | r:2 E5:2 G5:2 C#5:6 E5:4';
    s.mel(0, a + ' | F5:3 E5:3 D5:2 A4:4 C5:4 | D5:4 C5:4 B4:4 r:4', 'flute', .74, { pan: .08 }); s.mel(8, a + ' | A5:3 G5:3 F5:2 B4:4 D5:4 | C5:10 r:6', 'flute', .78, { pan: .08, with: 'marimba', withUp: 0, withV: .5 });
    const b = 'A5:6 G5:2 F5:4 E5:4 | D5:6 E5:2 F5:4 G5:4 | G5:6 E5:2 B4:8 | C5:4 D5:4 E5:8 | A5:6 G5:2 F5:4 A5:4 | G#5:6 F5:2 D5:8 | E5:4 G5:4 C#5:4 E5:4 | D5:4 F5:4 B4:8'; s.mel(16, b, 'vibes', .72, { pan: -.15 }); s.mel(16, b, 'flute', .4, { up: 0, log: false, pan: .25 });
    s.mel(24, a + ' | A5:3 G5:3 F5:2 B4:4 D5:4 | C5:10 r:6', 'flute', .8, { pan: .08, with: 'marimba', withUp: 0, withV: .55 }); s.mel(24, 'r:8 G4:4 B4:4 | A4:12 r:4 | A4:8 C5:8 | B4:12 r:4 | G4:8 D5:8 | C#5:8 E4:8 | F4:8 F4:8 | E4:10 r:6', 'clarinet', .42, { pan: -.38, log: false });
    for (const [q, p] of [[0, A], [8, Z], [16, B], [24, Z]]) { s.comp(q, p, ['x..x..x...x..x..', 'x..x..x...x...x.'], 'nylon', { lo: 55, v: .52, d: 2.6, strum: .006, pan: -.32 }); s.low(q, p, 'r.....55r.....5~', { v: .78, d: 6 }); }
    s.comp(8, Z, '..0.2.1...3.2.1.', 'marimba', { lo: 60, v: .26, d: 2, pan: .4 }); s.comp(24, Z, '..0.2.1...3.2.1.', 'marimba', { lo: 60, v: .28, d: 2, pan: .4 }); s.pad(16, B, 'strings', { lo: 55, v: .26 }); s.pad(24, Z, 'strings', { lo: 60, v: .18 });
    s.beat(0, 32, { x: 'x.--X.--x.--X.--', r: ['x..x..x...x..x..', '..x...x..x..x...'] }, .5); s.beat(4, 28, { k: 'x.....--x.....-.' }, .62); s.beat(16, 16, { t: '........x.......', C: '......x.......x-', c: '.......x........' }, .4);
    return [s, { flute: [.66, .34], marimba: [.85, .22], vibes: [.8, .34], clarinet: [.55, .32], nylon: [.64, .15, ['pk', 210, 1.2, 3], ['hp', 90]], bass: [.72, .04], strings: [.8, .5, ['hp', 200]], kick: [.6, .03], drum: [.5, .16] }];
  },
  /* 여름: 바닷바람. 우쿨렐레와 마림바 */
  summer() {
    const s = new Song({ bpm: 118, bars: 32, swing: .52, seed: 21 }), A = P('G | D | Em7 | C | G | D7 | C D7 | G'), B = P('C | Bm7 | Am7 | D7 | C | Bm7 E7 | Am7 | D7');
    const a = 'B4:3 D5:3 G5:2 r:2 F#5:2 E5:2 D5:2 | A4:3 D5:3 F#5:2 r:2 E5:2 D5:4 | G5:3 E5:3 B4:2 r:2 D5:2 E5:4 | E5:3 D5:3 C5:2 E5:4 G5:4 | D5:3 G5:3 B5:2 r:2 A5:2 G5:4 | F#5:3 A5:3 C6:2 r:2 A5:2 F#5:4 | E5:3 G5:3 E5:2 F#5:4 A5:4 | G5:8 r:8', b = 'G5:4 E5:4 C5:4 E5:4 | F#5:4 D5:4 B4:8 | E5:4 C5:4 A4:4 C5:4 | D5:6 E5:2 F#5:8 | G5:4 A5:4 G5:4 E5:4 | F#5:4 D5:4 G#5:4 B5:4 | A5:6 G5:2 E5:4 C5:4 | D5:4 E5:4 F#5:4 A5:4';
    s.mel(0, a, 'marimba', .85, { pan: .1 }); s.mel(8, a, 'whistle', .7, { pan: .05, with: 'marimba', withUp: 0, withV: .6 }); s.mel(16, b, 'vibes', .74, { pan: .1 }); s.mel(16, b, 'flute', .42, { log: false, pan: -.25, up: 0 }); s.mel(24, a, 'whistle', .74, { pan: .05, with: 'marimba', withUp: 0, withV: .65 });
    s.mel(24, 'r:12 B4:4 | r:12 A4:4 | r:12 G4:4 | r:8 G4:4 C5:4 | r:12 D5:4 | r:12 C5:4 | C5:8 C5:8 | B4:8 r:8', 'accordion', .4, { pan: -.4, log: false });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, 'x...^.x..^x.^.x.', 'uke', { lo: 62, v: .56, d: 2.4, strum: .009, pan: -.34 }); s.low(q, p, ['r.....5...r...5.', 'r.....5...r..5~.'], { v: .8, d: 5 }); }
    s.comp(8, A, '0..2..1...0.2.1.', 'nylon', { lo: 55, v: .34, d: 3, pan: .36 }); s.comp(16, B, '0..2..1...0.2.1.', 'nylon', { lo: 55, v: .38, d: 3, pan: .36 }); s.comp(24, A, '0..2..1...0.2.1.', 'nylon', { lo: 55, v: .36, d: 3, pan: .36 }); s.pad(16, B, 'strings', { lo: 60, v: .2 });
    s.beat(0, 32, { x: 'x-x-X-x-x-x-X-x-' }, .5); s.beat(4, 28, { k: 'x.......x.....x.', c: ['x.......x.......', 'x.......x..x....'], C: ['...x..x.....x.x.', '...x..x....x.xx.'] }, .58); s.beat(8, 24, { r: '....x.......x...' }, .5); s.beat(16, 1, { z: 'x...............' }, .3); s.beat(24, 1, { z: 'x...............' }, .3);
    return [s, { marimba: [1.0, .2], whistle: [.58, .32], vibes: [.8, .3], flute: [.55, .34], accordion: [.9, .28], uke: [.78, .13, ['hp', 200], ['pk', 480, 1, 2]], nylon: [.7, .16, ['hp', 110]], bass: [.76, .04], strings: [.8, .45, ['hp', 220]], kick: [.66, .03], drum: [.55, .15] }];
  },
  /* 가을: 낙엽 왈츠. 아코디언과 피아노 */
  autumn() {
    const s = new Song({ bpm: 98, bars: 32, beats: 3, swing: .54, seed: 31 }), A = P('D | A7 | Bm7 | F#m7 | G | D | Em7 | A7'), Z = P('D | A7 | Bm7 | F#m7 | G | D | A7 | D'), B = P('Bm7 | F#m7 | G | D | Em7 | B7 | Em7 | A7');
    const a = 'F#5:6 E5:2 D5:4 | C#5:6 E5:6 | D5:6 C#5:2 B4:4 | A4:8 C#5:4 | B4:4 D5:4 G5:4 | F#5:6 D5:6', b = 'F#5:4 B5:4 F#5:4 | E5:4 C#5:4 A4:4 | B4:4 D5:4 G5:4 | F#5:8 D5:4 | G5:4 B5:4 G5:4 | F#5:4 D#5:4 B4:4 | E5:4 G5:4 B5:4 | A5:8 G5:4';
    s.mel(0, a + ' | E5:4 F#5:4 G5:4 | E5:8 r:4', 'accordion', .72, { pan: .08 }); s.mel(8, a + ' | G5:4 F#5:4 E5:4 | D5:10 r:2', 'accordion', .74, { pan: .08, with: 'piano', withUp: 12, withV: .3 }); s.mel(16, b, 'clarinet', .74, { pan: -.05 }); s.mel(24, a + ' | G5:4 F#5:4 E5:4 | D5:10 r:2', 'accordion', .76, { pan: .08, with: 'piano', withUp: 12, withV: .34 });
    s.mel(24, 'A4:12 | G4:12 | F#4:12 | E4:12 | D4:6 G4:6 | A4:12 | G4:12 | F#4:10 r:2', 'clarinet', .42, { pan: -.4, log: false });
    for (const [q, p] of [[0, A], [8, Z], [16, B], [24, Z]]) { s.comp(q, p, '....x...x...', 'nylon', { lo: 57, v: .5, d: 3, strum: .01, pan: -.32 }); s.low(q, p, ['r...........', 'r.......5...'], { v: .8, d: 9 }); }
    s.comp(16, B, '0.1.2.3.2.1.', 'piano', { lo: 62, v: .32, d: 3, pan: .34 }); s.comp(24, Z, '0.1.2.4.2.1.', 'piano', { lo: 62, v: .3, d: 3, pan: .34 }); s.pad(8, Z, 'strings', { lo: 55, v: .18 }); s.pad(16, B, 'strings', { lo: 55, v: .28 }); s.pad(24, Z, 'strings', { lo: 55, v: .24 });
    s.beat(4, 28, { b: '....x...x...', k: 'x...........' }, .52); s.beat(16, 16, { t: ['x...........', '............'], g: '......x.....' }, .4);
    return [s, { accordion: [.76, .26], piano: [.8, .3], clarinet: [.62, .32], nylon: [.72, .17, ['pk', 210, 1.2, 3], ['hp', 90]], bass: [.74, .05], strings: [.85, .5, ['hp', 180]], kick: [.5, .04], drum: [.5, .22] }, { rt: 1.8 }];
  },
  /* 겨울: 첫눈. 피아노와 첼레스타, 현 */
  winter() {
    const s = new Song({ bpm: 80, bars: 32, swing: .5, seed: 41 }), A = P('Fmaj7 | C7 Am7 | Dm7 | Am7 | Bbmaj7 | Am7 D7 | Gm7 | C7'), Z = P('Fmaj7 | C7 Am7 | Dm7 | Am7 | Bbmaj7 | Am7 D7 | Gm7 C7 | F'), B = P('Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | C7sus4 C7');
    const a = 'C5:4 F5:4 A5:6 G5:2 | E5:8 C5:8 | D5:4 F5:4 A5:6 C6:2 | G5:8 E5:8 | D5:4 F5:4 A5:4 Bb5:4 | C6:4 A5:4 F#5:8', b = 'F5:6 D5:2 F5:4 A5:4 | G5:6 E5:2 C5:8 | E5:6 C5:2 E5:4 G5:4 | F5:12 r:4 | Bb5:6 A5:2 G5:4 F5:4 | E5:4 G5:4 Bb5:8 | A5:6 G5:2 F5:4 C5:4 | D5:4 F5:4 G5:8';
    s.mel(0, a + ' | G5:4 Bb5:4 D6:4 Bb5:4 | G5:8 E5:8', 'piano', .74); s.mel(8, a + ' | Bb5:4 A5:4 G5:4 E5:4 | F5:12 r:4', 'celesta', .8, { pan: .12 }); s.mel(16, b, 'flute', .66, { pan: -.08 }); s.mel(24, a + ' | Bb5:4 A5:4 G5:4 E5:4 | F5:12 r:4', 'piano', .78, { with: 'celesta', withUp: 12, withV: .32 });
    for (const [q, p] of [[0, A], [8, Z], [16, B], [24, Z]]) { s.comp(q, p, '0...1...2...1.3.', 'piano', { lo: 53, v: .36, d: 5, pan: -.2 }); s.low(q, p, 'r...........5...', { v: .62, d: 10, lo: 29 }); s.pad(q, p, 'strings', { lo: q === 16 ? 57 : 53, v: q ? .28 : .16 }); }
    s.pad(16, B, 'choir', { lo: 60, v: .24 }); s.pad(24, Z, 'choir', { lo: 60, v: .2 }); s.mel(24, 'r:8 C5:8 | Bb4:8 C5:8 | A4:16 | C5:16 | D5:16 | E5:8 D5:8 | D5:8 Bb4:8 | A4:12 r:4', 'flute', .34, { pan: -.35, log: false });
    s.beat(8, 24, { j: 'x...-...x...-...' }, .5); s.beat(16, 16, { b: '........x.......', k: 'x...............' }, .42); s.beat(16, 1, { t: 'x...............' }, .5); s.beat(24, 1, { t: 'x...............' }, .5);
    return [s, { piano: [.72, .34], celesta: [1.05, .5], flute: [.55, .45], bass: [.66, .06], strings: [.72, .55, ['hp', 160]], choir: [.55, .7, ['hp', 200]], kick: [.45, .05], drum: [.45, .3] }, { rt: 2.4, dark: 4600, lufs: -18 }];
  },
  /* 밤: 가로등 아래. 전기 피아노와 비브라폰 */
  night() {
    const s = new Song({ bpm: 74, bars: 24, swing: .6, seed: 51 }), A = P('Fmaj7 | Em7 | Dm7 | Cmaj7 | Fmaj7 | Em7 A7 | Dm7 | G7'), B = P('Am7 | Em7 | Fmaj7 | Cmaj7 | Dm7 | Em7 | Fmaj7 | G7sus4 G7');
    const a = 'r:4 A4:2 C5:2 E5:8 | r:4 G4:2 B4:2 D5:8 | r:4 F4:2 A4:2 C5:6 D5:2 | E5:12 r:4 | r:4 C5:2 E5:2 A5:8 | G5:6 E5:2 C#5:8 | D5:6 F5:2 A5:4 C6:4 | B5:12 r:4', b = 'E5:8 C5:4 A4:4 | B4:8 G4:8 | A4:4 C5:4 E5:8 | G5:12 r:4 | F5:8 D5:4 A4:4 | G5:8 E5:4 B4:4 | A5:8 G5:4 E5:4 | D5:12 r:4';
    s.mel(0, a, 'vibes', .7, { pan: .15 }); s.mel(8, b, 'clarinet', .62, { pan: -.08, up: 0 }); s.mel(16, a, 'vibes', .74, { pan: .15 }); s.mel(16, 'C5:16 | B4:16 | A4:16 | G4:16 | A4:16 | B4:8 C#5:8 | A4:16 | F4:8 B4:8', 'flute', .3, { pan: -.3, log: false });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.comp(q, p, ['x.....^...^.....', 'x.....^.....^...'], 'ep', { lo: 53, v: .46, d: 6, strum: .012, pan: -.18 }); s.low(q, p, ['r.....r...5.....', 'r.........5...~.'], { v: .78, d: 7 }); }
    s.comp(8, B, '..0...2...1...3.', 'nylon', { lo: 60, v: .3, d: 4, pan: .4 }); s.pad(8, B, 'strings', { lo: 55, v: .2 }); s.pad(16, A, 'strings', { lo: 55, v: .18 });
    s.beat(2, 22, { k: 'x.......-.x.....', b: '....x.......x...', h: '..-...-...-...-.' }, .5); s.beat(8, 16, { g: '..x.......x...x.' }, .35); s.beat(8, 1, { R: 'x...............' }, .4); s.beat(16, 1, { R: 'x...............' }, .4);
    return [s, { vibes: [.78, .5], clarinet: [.55, .45], flute: [.5, .5], ep: [.68, .25, ['hp', 120], ['pk', 700, .8, -1.5]], bass: [.8, .05], nylon: [.95, .3, ['hp', 120]], strings: [.85, .55, ['hp', 180]], kick: [.6, .05], drum: [.8, .25] }, { rt: 2.1, dark: 4200, lufs: -18.5 }];
  },
  /* 바쁜 일터: 배달·진열·철거. 통통 튀는 폴카 */
  rush() {
    const s = new Song({ bpm: 152, bars: 32, swing: .5, seed: 61 }), A = P('C | Am | F | G7 | C | A7 | D7 G7 | C'), B = P('F | C | G7 | C | F | C | D7 | G7');
    const a = 'G5:2 E5:2 C5:2 E5:2 G5:4 r:4 | A5:2 E5:2 C5:2 E5:2 A5:4 r:4 | A5:2 F5:2 C5:2 F5:2 A5:2 B5:2 C6:4 | B5:2 A5:2 G5:2 F5:2 D5:4 r:4 | G5:2 E5:2 C5:2 E5:2 G5:4 C6:4 | C#6:2 B5:2 A5:2 G5:2 E5:4 r:4 | F#5:2 A5:2 D6:4 B5:2 A5:2 G5:2 F5:2 | E5:2 D5:2 C5:4 r:8', b = 'A5:4 r:2 A5:2 G5:2 F5:2 A5:4 | G5:4 r:2 G5:2 E5:2 C5:2 G5:4 | F5:4 r:2 F5:2 D5:2 B4:2 F5:4 | E5:2 F5:2 E5:2 D5:2 C5:4 r:4 | A5:2 C6:2 A5:2 F5:2 C5:4 F5:4 | G5:2 C6:2 G5:2 E5:2 C5:4 E5:4 | F#5:2 G5:2 A5:2 B5:2 C6:4 A5:4 | B5:2 A5:2 G5:2 F5:2 D5:4 G5:4';
    s.mel(0, a, 'clarinet', .8, { leg: .72, pan: .08 }); s.mel(8, a, 'clarinet', .8, { leg: .72, pan: .08, with: 'marimba', withUp: 0, withV: .7 }); s.mel(16, b, 'accordion', .76, { leg: .75, pan: -.05 }); s.mel(24, a, 'whistle', .7, { leg: .8, pan: .08, with: 'marimba', withUp: 0, withV: .75 });
    s.mel(8, 'r:12 E4:2 G4:2 | r:12 C5:2 A4:2 | r:16 | r:8 G4:2 A4:2 B4:2 D5:2 | r:12 G4:4 | r:8 A4:2 B4:2 C#5:2 E5:2 | r:16 | r:8 G5:2 E5:2 C5:4', 'pizz', .7, { log: false, pan: -.35 }); s.mel(24, 'r:12 E4:2 G4:2 | r:12 C5:2 A4:2 | r:16 | r:8 G4:2 A4:2 B4:2 D5:2 | r:12 G4:4 | r:8 A4:2 B4:2 C#5:2 E5:2 | r:16 | r:8 G5:2 E5:2 C5:4', 'clarinet', .55, { log: false, pan: -.35, leg: .7 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, '..x...x...x...x.', q === 16 ? 'uke' : 'nylon', { lo: 57, v: .56, d: 1.4, strum: .005, pan: -.3 }); s.low(q, p, ['r...5...r...5...', 'r...5...r...3.~.'], { v: .86, d: 3 }); }
    s.comp(16, B, '..x...x...x...x.', 'pizz', { lo: 60, v: .4, d: 1, pan: .38 });
    s.beat(0, 32, { K: 'x.......x.......', b: '....x.......x...', h: '..x...x...x...x.' }, .7); s.beat(8, 24, { x: 'x-x-x-x-x-x-x-x-' }, .4); s.beat(16, 8, { w: '......x.......x.', W: '...x.......x....' }, .5); s.beat(15, 1, { s: '........x.x.xxxx' }, .55); s.beat(31, 1, { s: '........x.x.xxxx' }, .5); for (const q of [8, 16, 24]) s.beat(q, 1, { z: 'x...............' }, .32);
    return [s, { clarinet: [.6, .2], marimba: [.8, .16], accordion: [.84, .18], whistle: [.68, .24], pizz: [.72, .2], nylon: [.72, .1, ['hp', 140]], uke: [.7, .1, ['hp', 200]], bass: [.7, .03], kick: [.62, .02], drum: [.58, .1] }, { rt: 1.1, lufs: -16.5 }];
  },
  /* 생각하는 일터: AI 훈련·회계·오타. 살금살금 피치카토 */
  think() {
    const s = new Song({ bpm: 112, bars: 24, swing: .56, seed: 71 }), A = P('Am7 | D7 | Am7 | D7 | Fmaj7 | E7 | Am7 | E7'), B = P('Dm7 | G7 | Cmaj7 | Fmaj7 | Bm7b5 | E7 | Am7 | E7');
    const a = 'A4:2 C5:2 E5:2 r:2 D5:2 C5:2 A4:4 | F#4:2 A4:2 C5:2 r:2 D5:2 C5:2 A4:4 | A4:2 C5:2 E5:2 r:2 G5:2 E5:2 C5:4 | D5:2 C5:2 A4:2 r:2 F#5:4 D5:4 | A5:4 r:2 E5:2 C5:4 F5:4 | G#5:4 r:2 E5:2 B4:4 D5:4 | C5:2 B4:2 A4:2 C5:2 E5:4 A5:4 | G#5:2 E5:2 D5:2 B4:2 E5:4 r:4', b = 'F5:4 A5:2 F5:6 D5:4 | B4:4 D5:2 F5:6 G5:4 | E5:4 G5:2 B5:6 G5:4 | A5:4 E5:2 C5:6 A4:4 | D5:4 F5:2 A5:6 F5:4 | E5:4 G#5:2 B5:6 D5:4 | C5:4 E5:2 A5:6 E5:4 | D5:4 B4:4 G#4:4 r:4';
    s.mel(0, a, 'marimba', .8, { pan: .12 }); s.mel(8, b, 'vibes', .7, { pan: .12 }); s.mel(8, b, 'clarinet', .4, { log: false, up: -12, pan: -.2 }); s.mel(16, a, 'marimba', .84, { pan: .12, with: 'flute', withUp: 0, withV: .62 });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.comp(q, p, ['0...2.1...3...1.', '0...2.1...3.2.1.'], 'pizz', { lo: 57, v: .6, d: 2, pan: -.3 }); s.low(q, p, ['r.....r.5.......', 'r.....r.5.....~.'], { v: .8, d: 4 }); } s.comp(8, B, '....x.......x...', 'ep', { lo: 55, v: .32, d: 3, pan: .3 }); s.comp(16, A, '....x.......x...', 'ep', { lo: 55, v: .3, d: 3, pan: .3 });
    s.beat(0, 24, { w: ['x.....x.........', 'x.....x...x.....'], W: ['...x........x...', '...x........x.x.'] }, .42); s.beat(4, 20, { k: 'x.......x.......', x: '..x...x...x...x.' }, .58); s.beat(8, 16, { b: '....x.......x...' }, .5); s.beat(16, 1, { t: 'x...............' }, .45);
    return [s, { marimba: [.74, .22], vibes: [.74, .34], clarinet: [.5, .3], flute: [.5, .32], pizz: [.85, .22], ep: [.6, .2, ['hp', 160]], bass: [.8, .04], kick: [.6, .03], drum: [.55, .16] }, { rt: 1.3, lufs: -17.5 }];
  },
  /* 도난 감시: 고양이 걸음 탐정 스윙 */
  sneak() {
    const s = new Song({ bpm: 104, bars: 24, swing: .66, seed: 81 }), A = P('Dm6 | Dm6 | Gm7 | A7 | Dm6 | Bb7 | A7 | Dm6'), B = P('Gm7 | C7 | Fmaj7 | Bbmaj7 | Em7b5 | A7 | Dm6 | A7');
    const a = 'D4:2 F4:2 A4:2 r:2 G#4:2 A4:2 r:4 | F4:2 A4:2 D5:2 r:2 C#5:2 D5:2 r:4 | Bb4:2 A4:2 G4:2 r:2 D5:4 Bb4:4 | A4:2 G4:2 E4:2 r:2 C#5:4 r:4 | D5:2 A4:2 F4:2 r:2 G#4:2 A4:2 r:4 | F5:2 D5:2 Bb4:2 r:2 G#4:4 Bb4:4 | A4:2 C#5:2 E5:2 G5:2 E5:4 C#5:4 | D5:4 r:12', b = 'D5:6 Bb4:2 G4:8 | E5:6 C5:2 Bb4:8 | C5:6 A4:2 F4:4 A4:4 | D5:6 A4:2 F4:8 | E5:4 D5:4 Bb4:4 G4:4 | C#5:4 E5:4 G5:8 | F5:4 E5:2 D5:6 A4:4 | G4:4 A4:4 C#5:8';
    s.mel(0, a, 'clarinet', .76, { pan: .08, leg: .8 }); s.mel(8, b, 'vibes', .74, { pan: .1 }); s.mel(16, a, 'clarinet', .8, { pan: .08, leg: .8, with: 'pizz', withUp: 12, withV: .6 });
    for (const [q, p] of [[0, A], [8, B], [16, A]]) { s.low(q, p, 'r...3...5...~...', { v: .9, d: 3.6 }); s.comp(q, p, ['......x.........', '......x.......^.'], q === 8 ? 'ep' : 'pizz', { lo: 57, v: .55, d: 2, pan: -.32 }); } s.comp(16, A, '......^.........', 'ep', { lo: 55, v: .34, d: 2, pan: .34 }); s.pad(8, B, 'strings', { lo: 55, v: .18 });
    s.beat(0, 24, { n: '....x.......x...' }, .55); s.beat(4, 20, { R: ['x...x.x.x...x.x.', 'x...x.x.x...x...'], k: '-.......-.......' }, .42); s.beat(8, 16, { b: '....x.......x...' }, .42); s.beat(7, 1, { w: '....x.x...x.....' }, .5); s.beat(23, 1, { w: '....x.x...x.....' }, .5);
    return [s, { clarinet: [.66, .3], vibes: [.78, .36], pizz: [1, .24], ep: [.62, .24, ['hp', 160]], strings: [.8, .5, ['hp', 180]], bass: [.72, .05], kick: [.55, .04], drum: [.8, .22] }, { rt: 1.6, lufs: -17.5 }];
  },
  /* 손님맞이와 꾸밈방: 카페 보사노바 */
  cafe() {
    const s = new Song({ bpm: 128, bars: 32, swing: .52, seed: 91 }), A = P('Fmaj7 | D7 | Gm7 | C7 | Am7 | D7 | Gm7 | C7'), B = P('Bbmaj7 | Bbm6 | Am7 | D7 | Gm7 | C7 | Fmaj7 | C7');
    const a = 'A5:3 G5:3 E5:4 C5:6 | F#5:3 E5:3 C5:4 A4:6 | Bb4:3 D5:3 F5:4 A5:6 | G5:3 E5:3 D5:4 Bb4:6 | C5:3 E5:3 G5:4 B5:6 | A5:3 F#5:3 C5:4 D5:6 | F5:3 D5:3 Bb4:4 A4:6 | Bb4:3 D5:3 E5:4 r:6', b = 'D5:6 F5:2 A5:8 | C#5:6 F5:2 G5:8 | C5:6 E5:2 G5:8 | F#5:6 A5:2 C6:8 | Bb5:4 A5:4 G5:4 F5:4 | E5:4 G5:4 Bb5:4 D5:4 | C5:6 E5:2 A5:8 | G5:4 E5:4 D5:4 C5:4';
    s.mel(0, a, 'piano', .74, { pan: .1 }); s.mel(8, a, 'flute', .68, { pan: .08, with: 'piano', withUp: 0, withV: .42 }); s.mel(16, b, 'vibes', .74, { pan: .12 }); s.mel(16, b, 'clarinet', .42, { up: -12, log: false, pan: -.25 }); s.mel(24, a, 'piano', .78, { pan: .1, with: 'vibes', withUp: 0, withV: .4 });
    for (const [q, p] of [[0, A], [8, A], [16, B], [24, A]]) { s.comp(q, p, ['x..x..x...x..x..', '..x...x..x..x...'], 'nylon', { lo: 55, v: .52, d: 2.2, strum: .005, pan: -.34 }); s.low(q, p, 'r.....55r.....5~', { v: .82, d: 6 }); } s.comp(8, A, '......x.......^.', 'ep', { lo: 58, v: .3, d: 3, pan: .34 }); s.pad(16, B, 'strings', { lo: 57, v: .2 });
    s.beat(0, 32, { x: 'x-x-X-x-x-x-X-x-', r: ['x..x..x...x..x..', '..x...x..x..x...'] }, .46); s.beat(4, 28, { k: 'x.....xxx.....xx' }, .46); s.beat(16, 8, { R: 'x...x...x...x...' }, .34); s.beat(24, 1, { t: 'x...............' }, .4);
    return [s, { piano: [1.0, .24], flute: [.58, .32], vibes: [.72, .32], clarinet: [.5, .3], nylon: [.54, .13, ['pk', 210, 1.2, 3], ['hp', 90]], ep: [.6, .2, ['hp', 160]], bass: [.76, .04], strings: [.8, .48, ['hp', 200]], kick: [.56, .03], drum: [.5, .15] }, { rt: 1.4, lufs: -17.5 }];
  }
};

Object.assign(SONGS, TOWNS, PLACES);
