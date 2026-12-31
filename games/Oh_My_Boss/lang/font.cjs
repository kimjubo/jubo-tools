/* 중국어판 글꼴을 필요한 글자만 남겨 vendor/fonts에 담는다. 번역에 새 글자가 생겨 test.cjs가 알려 주면 다시 돌린다.
   node lang/font.cjs <폴더> : 폴더에는 npm i subset-font, 구글 글꼴 저장소의 noto.ttf(Noto Sans SC)와 kuaile.ttf(ZCOOL KuaiLe)를 둔다. */
const fs = require('node:fs'), path = require('node:path'), G = path.join(__dirname, '..'), D = path.resolve(process.argv[2]), sub = require(D + '/node_modules/subset-font');
const js = d => fs.readdirSync(`${G}/${d}`).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`);
let gb = '', ascii = ''; const td = new TextDecoder('gb18030'); // 자주 쓰는 한자 3,755자: 손님이 짓는 이름에 쓴다.
for (let a = 0xB0; a <= 0xD7; a++) for (let b = 0xA1; b <= 0xFE; b++) { const c = td.decode(Uint8Array.of(a, b)); if (/^[\u4e00-\u9fff]$/.test(c)) gb += c; }
for (let i = 32; i < 127; i++) ascii += String.fromCharCode(i);
const code = ['engine.js', ...js('js'), ...js('js/play')].map(f => fs.readFileSync(`${G}/${f}`, 'utf8')).join('').replace(/[\uac00-\ud7a3\u3131-\u318e]/g, '');
const all = [...new Set(Object.values(require('./check.cjs').dictOf('zh')).join('') + ascii + code + gb)].filter(c => c >= ' ').sort(), out = G + '/vendor/fonts/'; fs.mkdirSync(out, { recursive: true });
const cut = async (name, src, text, o) => { const b = await sub(fs.readFileSync(`${D}/${src}`), text, { targetFormat: 'woff2', ...o }); fs.writeFileSync(out + name, b); console.log(name, Math.round(b.length / 1024) + 'KB'); };
Promise.all([cut('noto-sans-sc.woff2', 'noto.ttf', all.join(''), { variationAxes: { wght: 400 } }), cut('noto-sans-sc-num.woff2', 'noto.ttf', ascii + '¥·–—−', { variationAxes: { wght: 600 } }), cut('zcool-kuaile.woff2', 'kuaile.ttf', all.filter(c => c > '\u2fff').join(''))]).then(() => fs.writeFileSync(out + 'chars-sc.txt', all.filter(c => c > '\u2fff' && c < '\ud800' || c >= '\uff00' && c < '\ufff0').join('')));
