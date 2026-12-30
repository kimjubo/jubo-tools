/* node lang/check.cjs : 코드의 $t 문장이 네 사전에 다 있는지, 자리와 태그가 맞는지 본다. test.cjs도 부른다. */
const fs = require('node:fs'), path = require('node:path'), D = path.join(__dirname, '..'), HAN = /[가-힣]/, LANGS = ['en', 'ja', 'zh', 'es'];
/** $t('…')와 $t`…`의 열쇠를 모은다. 템플릿 안의 템플릿도 따라간다. */
function keysOf(src) {
  const out = []; let i = 0;
  const str = q => { let s = ''; for (i++; src[i] !== q; i++) { if (src[i] === '\\') { i++; s += src[i] === 'n' ? '\n' : src[i]; } else s += src[i]; } i++; return s; };
  const tpl = () => { let s = '', n = 0; for (i++; src[i] !== '`';) { if (src[i] === '\\') { i++; s += src[i] === 'n' ? '\n' : src[i]; i++; } else if (src[i] === '$' && src[i + 1] === '{') { i += 2; code('}'); i++; s += `{${n++}}`; } else s += src[i++]; } i++; return s; };
  const code = end => { let deep = 0; while (i < src.length) { const c = src[i]; if (c === end && !deep) return; if (c === '{') deep++; if (c === '}') deep--; if (src.startsWith('/*', i)) { i = src.indexOf('*/', i) + 2; continue; } if (src.startsWith('//', i) && /[\s;{}]/.test(src[i - 1] || ' ')) { i = src.indexOf('\n', i); if (i < 0) i = src.length; continue; } if (c === '/' && /[(,=:[!&|?{};]\s*$/.test(src.slice(Math.max(0, i - 6), i))) { let set = false; for (i++; src[i] !== '/' || set; i++) { if (src[i] === '\\') i++; else if (src[i] === '[') set = true; else if (src[i] === ']') set = false; } i++; continue; } const t = src.slice(i - 2, i) === '$t' || src.slice(i - 3, i) === '$t('; if (c === "'" || c === '"') { const s = str(c); if (t) out.push(s); } else if (c === '`') { const s = tpl(); if (t) out.push(s); } else i++; } };
  code(null); return out;
}
const all = () => { const f = ['engine.js', ...fs.readdirSync(D + '/js').filter(f => f.endsWith('.js') && f !== 'i18n.js').map(f => 'js/' + f), ...fs.readdirSync(D + '/js/play').map(f => 'js/play/' + f)], k = new Set(f.flatMap(f => keysOf(fs.readFileSync(`${D}/${f}`, 'utf8').replace(/\r\n/g, '\n')))), h = fs.readFileSync(D + '/index.html', 'utf8'); for (const r of [/<title>([^<]*)/g, /data-t9>([^<]*)/g, /aria-label="([^"]*)"/g]) for (const m of h.matchAll(r)) k.add(m[1]); return [...k].filter(x => HAN.test(x) || x.endsWith('℃') || x === '{0} {1}'); };
const dictOf = l => { let d = {}; const $t = { add: x => { d = x; }, page() {} }; new Function('$t', fs.readFileSync(`${__dirname}/${l}.js`, 'utf8'))($t); return d; };
function check() {
  const keys = all(), bad = []; for (const l of LANGS) { const d = dictOf(l); for (const k of keys) { const v = d[k]; if (v === undefined) { bad.push(`${l} 없음: ${k.slice(0, 60)}`); continue; } if (HAN.test(v)) bad.push(`${l} 한글 남음: ${v.slice(0, 60)}`); const n = (k.match(/\{\d+\}/g) || []).length; for (const m of v.matchAll(/\{(\d+)/g)) if (+m[1] >= n) bad.push(`${l} 없는 자리 {${m[1]}}: ${k.slice(0, 60)}`); } const use = new Set(keys); for (const k in d) if (!use.has(k)) bad.push(`${l} 안 쓰는 문장: ${k.slice(0, 60)}`); }
  return { keys, bad };
}
module.exports = { check, all, dictOf, LANGS };
if (require.main === module) { const { keys, bad } = check(); console.log(`${keys.length}문장, 문제 ${bad.length}`); console.log(bad.slice(0, 40).join('\n')); }
