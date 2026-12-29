// node render.mjs <출력 폴더> [이름...] : 곡·환경음·효과음을 WAV로 만든다. 이름을 비우면 전부.
import fs from 'node:fs'; import { SONGS } from './songs.mjs'; import { AMBIENT, sprite } from './effects.mjs'; import { wav, SR, loudness, chord } from './synth.mjs';
const [, , out, ...names] = process.argv; fs.mkdirSync(out, { recursive: true }); const all = [...Object.keys(SONGS), ...Object.keys(AMBIENT), 'sfx'];
for (const k of names.length ? names : all) {
  if (k === 'sfx') { const { data, map } = sprite(); fs.writeFileSync(`${out}/sfx.wav`, wav(data)); fs.writeFileSync(`${out}/sfx.json`, JSON.stringify(map)); console.log('sfx', (data[0].length / SR).toFixed(2) + '초', Object.keys(map).length + '개'); continue; }
  const [s, lv, mx] = SONGS[k] ? SONGS[k]() : [], ch = s ? s.mix(lv, mx) : AMBIENT[k](); fs.writeFileSync(`${out}/${k}.wav`, wav(ch, .2, .4)); fs.writeFileSync(`${out}/${k}.json`, JSON.stringify({ sec: ch[0].length / SR })); const pk = Math.max(...ch.map(c => c.reduce((m, x) => Math.max(m, Math.abs(x)), 0))); console.log(k, (ch[0].length / SR).toFixed(2) + '초', loudness(ch).toFixed(1) + ' LUFS', '최고 ' + pk.toFixed(2));
}
