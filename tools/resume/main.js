'use strict';

// Cloudflare Worker를 배포하면 그 주소를 여기에 넣음. 비어 있으면 방문자의 메일 창을 띄움.
const CONTACT_ENDPOINT = '';
const CONTACT_EMAIL = 'hi@jubo.kim';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* 저장 불가 환경 */ } },
};
root.classList.add('js');

/* 한·영 전환: 주소의 ?lang=en, 이전 선택, 한국어 순 */
function setLang(lang) {
  root.lang = lang;
  const en = lang === 'en';
  $('lang').textContent = en ? '한국어' : 'EN';
  $('lang').setAttribute('aria-label', en ? '한국어로 전환' : 'Switch to English');
  $('theme').setAttribute('aria-label', en ? 'Dark mode' : '어두운 화면');
  document.querySelector('nav').setAttribute('aria-label', en ? 'Main menu' : '주 메뉴');
  $('viewer').setAttribute('aria-label', en ? 'Larger view' : '작품 크게 보기');
  document.querySelectorAll('option[data-en]').forEach((option) => {
    option.dataset.ko ??= option.textContent;
    option.textContent = en ? option.dataset.en : option.dataset.ko;
  });
  $('status').textContent = '';
  labelMore();
}
$('lang').addEventListener('click', () => {
  const next = root.lang === 'en' ? 'ko' : 'en';
  setLang(next);
  store.set('lang', next);
});

/* 어두운 화면 */
function setDark(on) {
  root.classList.toggle('dark', on);
  $('theme').setAttribute('aria-pressed', on);
  document.querySelector('meta[name=theme-color]').content = on ? '#0c1f17' : '#f2f5f1';
}
$('theme').addEventListener('click', () => {
  const on = !root.classList.contains('dark');
  setDark(on);
  store.set('theme', on ? 'dark' : 'light');
});

/* 이력서 */
function labelMore() {
  const open = $('career').classList.contains('all');
  const [ko, en] = $('more').children;
  ko.textContent = open ? '접기' : '전체 경력 12건 보기';
  en.textContent = open ? 'Show less' : 'Show all 12 jobs';
  $('more').setAttribute('aria-expanded', open);
}
$('more').addEventListener('click', () => { $('career').classList.toggle('all'); labelMore(); });
$('print').addEventListener('click', () => window.print());

let closedCerts = [];
addEventListener('beforeprint', () => {
  closedCerts = [...document.querySelectorAll('.certs details:not([open])')];
  closedCerts.forEach((item) => { item.open = true; });
});
addEventListener('afterprint', () => closedCerts.forEach((item) => { item.open = false; }));

/* 포트폴리오 메뉴: 고른 분류를 펼치고 이동 */
const menu = document.querySelector('.menu');
function openFromHash() {
  const target = location.hash.length > 1 && $(location.hash.slice(1));
  if (target && target.matches('.fold > details')) {
    target.open = true;
    target.scrollIntoView();
  }
}
menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  menu.open = false;
  if (link.hash === location.hash) openFromHash();
});
document.addEventListener('click', (event) => { if (!menu.contains(event.target)) menu.open = false; });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
});
addEventListener('hashchange', openFromHash);

/* 작품 크게 보기 */
const viewer = $('viewer');
document.querySelectorAll('.shot').forEach((shot) => shot.addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const caption = shot.querySelector(`span [lang=${root.lang}]`).textContent;
  viewer.querySelector('img').src = shot.href;
  viewer.querySelector('img').alt = caption;
  viewer.querySelector('p').textContent = caption;
  viewer.showModal();
}));
viewer.addEventListener('click', (event) => {
  if (event.target === viewer || event.target.closest('button')) viewer.close();
});

/* 첫 화면: 공구가 이름을 획 순서대로 깎음 */
const svg = $('cut');
const tool = $('tool');
const strokes = [...svg.querySelectorAll('.solid path')];
const lengths = strokes.map((path) => path.getTotalLength());
const totalLength = lengths.reduce((sum, length) => sum + length, 0);
const CUT_MS = 7500;
let frame = 0;

function finishCut() {
  strokes.forEach((path) => path.removeAttribute('style'));
  tool.setAttribute('transform', 'translate(945 290)');
}
function cut() {
  cancelAnimationFrame(frame);
  if (reduced.matches) { finishCut(); return; }
  let start = 0;
  const step = (now) => {
    start ||= now;
    const progress = (now - start) / CUT_MS;
    if (progress >= 1 || reduced.matches) { finishCut(); return; }
    let left = progress * totalLength;
    let point = null;
    strokes.forEach((path, i) => {
      const done = Math.max(0, Math.min(lengths[i], left));
      left -= lengths[i];
      path.style.visibility = done > 0 ? 'visible' : 'hidden';
      path.style.strokeDasharray = `${done} ${lengths[i] + 60}`;
      if (done > 0) point = path.getPointAtLength(done);
    });
    if (point) tool.setAttribute('transform', `translate(${point.x} ${point.y})`);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

/* 방문자가 직접 선 긋기 */
const mine = $('mine');
let line = '';
let drawing = false;
function spot(event) {
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}
svg.addEventListener('pointerdown', (event) => { drawing = true; line += `M${spot(event)}`; });
svg.addEventListener('pointermove', (event) => {
  if (!drawing) return;
  line += `L${spot(event)}`;
  mine.setAttribute('d', line);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => svg.addEventListener(type, () => { drawing = false; }));
$('again').addEventListener('click', () => { line = ''; mine.setAttribute('d', ''); cut(); });

/* 연락 양식 */
const MESSAGES = {
  ko: {
    sending: '보내는 중입니다.',
    sent: '보냈습니다. 메일로 답장드리겠습니다.',
    mail: `메일 창을 열었습니다. 창이 안 뜨면 ${CONTACT_EMAIL}으로 보내 주세요.`,
    paste: '내용이 길어 복사해 두었습니다. 열린 메일 창에 붙여넣어 주세요.',
    long: `내용이 길어 메일 창에 다 담지 못했습니다. 추가설명을 복사해 ${CONTACT_EMAIL}으로 보내 주세요.`,
    fail: `보내지 못했습니다. 적은 내용은 그대로 있습니다. 잠시 뒤 다시 누르거나 ${CONTACT_EMAIL}으로 보내 주세요.`,
  },
  en: {
    sending: 'Sending.',
    sent: 'Sent. I will reply by email.',
    mail: `Your mail app should be open. If it is not, write to ${CONTACT_EMAIL}.`,
    paste: 'Your message is long, so it was copied. Paste it into the mail window.',
    long: `Your message is too long for the mail window. Copy the details and send them to ${CONTACT_EMAIL}.`,
    fail: `It could not be sent. Your text is still here. Try again shortly or write to ${CONTACT_EMAIL}.`,
  },
};
const say = (key) => { $('status').textContent = MESSAGES[root.lang][key]; };

async function openMail(data) {
  const head = `이름: ${data.name}\n회신 이메일: ${data.email}\n의뢰 종류: ${data.kind}\n예상 비용: ${data.budget}\n\n`;
  const link = (body) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[의뢰] ${data.kind} - ${data.name}`)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
  const full = link(head + data.details);
  // 윈도우 메일 앱은 약 2,000자가 넘는 링크를 자르거나 안 여는 경우가 있음
  if (full.length < 1900) { say('mail'); location.href = full; return; }
  try { await navigator.clipboard.writeText(data.details); say('paste'); } catch { say('long'); }
  location.href = link(head);
}

$('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  const blank = ['name', 'details'].find((key) => !data[key]);
  if (blank) { form.elements[blank].value = ''; form.reportValidity(); return; }
  if (!CONTACT_ENDPOINT) { await openMail(data); return; }

  const button = form.querySelector('button');
  button.disabled = true;
  say('sending');
  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(String(response.status));
    form.reset();
    say('sent');
  } catch {
    say('fail');
  } finally {
    button.disabled = false;
  }
});

/* 시작 */
const asked = new URLSearchParams(location.search).get('lang') || store.get('lang');
setLang(asked === 'en' ? 'en' : 'ko');
setDark(store.get('theme') === 'dark');
openFromHash();
cut();
