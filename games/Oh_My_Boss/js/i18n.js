/* 언어: 코드 속 한국어 문장을 $t로 감싸 두고, 고른 언어의 사전(lang/*.js)에서 옮긴 문장을 찾는다.
   $t('문장'), $t`${n}개`처럼 쓴다. 템플릿의 자리는 사전에서 {0}, {1}이 되고, 옮긴 문장은 순서를 바꿔 쓸 수 있다.
   {0|coin|coins} 하나일 때와 여럿일 때 · {0$} 만원 단위의 금액 · {0w} 원 단위의 금액.
   {$5000} 5,000만원 · {w500} 500원처럼 정해진 금액도 자리로 적는다. 같은 말의 뜻이 둘이면 $t('하루~기간')처럼 뒤에 구분을 붙인다.
   언어를 바꾸면 화면을 새로 연다. */
'use strict';
(root => {
const doc = root.document, KEY = 'jubo-boss-lang', LANGS = { ko: ['한국어', 'ko-KR'], en: ['English', 'en-US'], ja: ['日本語', 'ja-JP'], zh: ['简体中文', 'zh-CN'], es: ['Español', 'es-ES'] };
let lang = 'ko'; if (doc) { let k = null; try { k = localStorage.getItem(KEY); } catch { /* 저장소를 못 쓰면 브라우저 언어를 따른다 */ } lang = LANGS[k] ? k : [...(navigator.languages || [navigator.language || 'ko'])].map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS[l]) || 'en'; }
let dict = {}; const miss = new Set(), num = v => typeof v === 'number' ? v : parseFloat(String(v).replace(/<[^>]*>|[^\d.-]/g, ''));
const loc = LANGS[lang][1], fmt = (n, d = 0) => n.toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }), cents = n => fmt(n, Number.isInteger(+n.toFixed(2)) ? 0 : 2);
/* 돈: 게임 속 계산은 원으로 하고 보일 때만 바꾼다. 1,000원 = 1달러 = 1유로 = 100엔 = 10위안이라 셈이 늘 딱 떨어진다. */
const big = (n, unit, top, tail) => { const s = n < 0 ? '-' : '', a = Math.abs(n), e = Math.floor(a / 1e8), m = +((a - e * 1e8) / 1e4).toFixed(2); if (a < 1e4) return s + fmt(a) + tail; return s + (e ? fmt(e) + top : '') + (m || !e ? m.toLocaleString(loc) + unit : '') + tail; };
const CASH = {
  ko: { won: n => { const a = Math.abs(n), e = Math.floor(a / 10000), m = a % 10000; return (n < 0 ? '-' : '') + (e ? fmt(e) + '억' : '') + (e && m ? ' ' : '') + (m || !e ? fmt(m) + '만' : '') + '원'; }, small: v => fmt(v) + '원', face: v => fmt(v) },
  en: { won: n => (n < 0 ? '-$' : '$') + fmt(Math.abs(n) * 10), small: v => (v < 0 ? '-$' : '$') + cents(Math.abs(v) / 1000), face: v => v < 1000 ? v / 10 + '¢' : '$' + v / 1000 },
  es: { won: n => fmt(n * 10) + ' €', small: v => cents(v / 1000) + ' €', face: v => v < 1000 ? v / 10 + ' c' : v / 1000 + ' €' },
  ja: { won: n => big(n * 1000, '万', '億', '円'), small: v => (v / 10).toLocaleString(loc) + '円', face: v => fmt(v / 10) },
  zh: { won: n => big(n * 100, '万', '亿', '元'), small: v => (v / 100).toLocaleString(loc) + '元', face: v => fmt(v / 100) }
}[lang];
const won = n => CASH.won(Math.round(n) || 0), small = v => CASH.small(+num(v) || 0);
const bare = k => k.replace(/~[^~ ]+$/, ''), fill = (s, a) => s.replace(/\{([$w])([\d.]+)\}/g, (m, c, n) => c === '$' ? won(+n) : small(+n)).replace(/\{(\d+)(?:([$w])|\|([^|{}]*)\|([^{}]*))?\}/g, (m, i, money, one, many) => money === '$' ? won(num(a[i])) : money ? small(a[i]) : one !== undefined ? Math.abs(num(a[i])) === 1 ? one : many : a[i]);
const $t = root.$t = (k, ...a) => {
  if (typeof k !== 'string') { if (lang === 'ko') return k.reduce((o, x, i) => o + a[i - 1] + x); k = k.reduce((o, x, i) => o + `{${i - 1}}` + x); } else if (lang === 'ko') return bare(k);
  const v = Object.hasOwn(dict, k) ? dict[k] : (miss.add(k), bare(k)); return fill(v, a);
};
Object.assign($t, { lang, loc, LANGS, miss, won, small, face: v => CASH.face(v), num: v => v.toLocaleString(loc),
  /** 띄어 쓰지 않는 글 */ dense: lang === 'ja' || lang === 'zh', /** 이름 길이 */ long: lang === 'en' || lang === 'es' ? 12 : 8,
  /** 사전 파일이 부른다. */ add: d => { dict = Object.assign(dict, d); },
  pick: l => { if (!LANGS[l] || l === lang) return; try { localStorage.setItem(KEY, l); } catch { return; } location.reload(); },
  font: { ko: ['"Jua","Malgun Gothic","Apple SD Gothic Neo",sans-serif', '"Gowun Dodum","Malgun Gothic",sans-serif'], en: ['"Fredoka","Jua",sans-serif', '"Nunito","Segoe UI",sans-serif'], es: ['"Fredoka","Jua",sans-serif', '"Nunito","Segoe UI",sans-serif'], ja: ['"Kiwi Maru","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif', '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif'], zh: ['"ZCOOL KuaiLe","PingFang SC","Microsoft YaHei",sans-serif', '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif'] }[lang] });
if (!doc) return;
doc.documentElement.lang = { zh: 'zh-Hans' }[lang] || lang; const st = doc.documentElement.style; st.setProperty('--round', $t.font[0]); st.setProperty('--body', $t.font[1]);
const css = { ko: 'Gowun+Dodum&family=Jua', en: 'Fredoka:wght@500&family=Jua&family=Nunito:wght@500', es: 'Fredoka:wght@500&family=Jua&family=Nunito:wght@500', ja: 'Kiwi+Maru:wght@500&family=Zen+Maru+Gothic:wght@500' }[lang], l = doc.createElement(css ? 'link' : 'style');
if (css) { l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${css}&display=swap`; }
/* 중국 본토에서는 구글 글꼴이 막힐 수 있어 중국어 글꼴은 게임에 담았다. 제목 글꼴의 0이 口처럼 보여서 숫자와 로마자는 노토 산스로 그린다. */
else l.textContent = [['Noto Sans SC', 'noto-sans-sc', ''], ['ZCOOL KuaiLe', 'noto-sans-sc-num', 'U+20-7E,U+A5,U+B7,U+2013-2014,U+2212'], ['ZCOOL KuaiLe', 'zcool-kuaile', 'U+3000-9FFF,U+FF00-FFEF']].map(([n, f, u]) => `@font-face{font-family:"${n}";src:url(vendor/fonts/${f}.woff2) format("woff2");font-display:swap${u && ';unicode-range:' + u}}`).join('');
doc.head.append(l);
/** index.html에 적힌 글을 옮긴다. */
$t.page = () => { if (lang === 'ko') return; doc.title = $t(doc.title); for (const e of doc.querySelectorAll('[data-t9]')) e.textContent = $t(e.textContent); for (const e of doc.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', $t(e.getAttribute('aria-label'))); };
if (lang !== 'ko') doc.write(`<script src="lang/${lang}.js?v=${doc.currentScript.src.split('v=')[1] || ''}"><\/script>`);
})(typeof window === 'undefined' ? globalThis : window);
