// node pack.mjs <폴더> : MP3를 js로 감싼다. 파일로 바로 열어도(file://) 소리가 나게 하려는 것이다.
import fs from 'node:fs'; const dir = process.argv[2], out = new URL('../', import.meta.url);
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.mp3'))) { const k = f.slice(0, -4), meta = fs.readFileSync(`${dir}/${k}.json`, 'utf8'); fs.writeFileSync(new URL(`${k}.js`, out), `G.audio.pack('${k}',${meta},'${fs.readFileSync(`${dir}/${f}`).toString('base64')}');\n`); }
