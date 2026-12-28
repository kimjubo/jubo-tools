'use strict';
// 다른 페이지 안에 끼워져 열리면 토큰 입력을 받지 않고 바깥으로 나온다.
if (window.top !== window.self) {
  try { window.top.location = window.location.href; } catch { /* 막히면 아래에서 화면을 비움 */ }
  document.body.textContent = '이 화면은 새 창에서 직접 열어야 한다.';
  throw new Error('framed');
}

const API = 'https://api.github.com/repos/kimjubo/jubo-tools/contents/bookmarks.json';
const BRANCH = 'main';
const $ = id => document.getElementById(id);

let token = '';      // 메모리에만 둔다. localStorage 금지: 같은 도메인의 다른 페이지가 읽을 수 있음.
let sha = '';
let tabs = [];
let base = '';       // 마지막으로 저장된 상태
let undoStack = [];
let current = 0;
let editing = null;
let saving = false;
let nextId = 1;

const clean = i => {
  const { _id, ...rest } = i;
  return rest;
};
// 한 줄에 링크 하나씩. 커밋에서 무엇이 바뀌었는지 보기 쉽다.
const serialize = list => '[\n' + list.map(t =>
  `{"tab":${JSON.stringify(t.tab)},"items":[\n` +
  t.items.map(i => JSON.stringify(clean(i))).join(',\n') + (t.items.length ? '\n' : '') + ']}'
).join(',\n') + '\n]\n';
const snapshot = () => JSON.stringify({ tabs, current });
const flat = list => new Map(list.flatMap(t => t.items.map(i => [i._id, t.tab + JSON.stringify(clean(i))])));
let baseItems = new Map();

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}

async function api(options = {}) {
  let r;
  try {
    r = await fetch(options.method ? API : `${API}?ref=${BRANCH}`, {
      cache: 'no-store',
      ...options,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error('GitHub에 연결하지 못했다. 인터넷을 확인하고 다시 해 봐.');
  }
  if (r.ok) return r.json();
  if (r.status === 401) throw new Error('토큰이 틀렸거나 만료됐다.');
  if (r.status === 409 || r.status === 422) throw new Error('다른 곳에서 목록이 먼저 바뀌었다. 화면을 새로고침하고 다시 수정해야 한다.');
  if (r.status === 403 || r.status === 404) throw new Error('권한이 없다. 토큰에 jubo-tools의 Contents 쓰기 권한이 있는지 확인해 봐.');
  throw new Error(`GitHub 오류 (${r.status}). 잠시 뒤 다시 해 봐.`);
}

function markSaved() {
  base = serialize(tabs);
  baseItems = flat(tabs);
  undoStack = [];
}

$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = e.submitter || $('loginForm').querySelector('button');
  token = $('token').value.trim();
  $('loginMsg').textContent = '';
  btn.disabled = true;
  try {
    if (!/^[\x21-\x7e]+$/.test(token)) throw new Error('토큰 형식이 아니다. 다시 붙여넣어 봐.');
    const file = await api();
    const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, '')), c => c.charCodeAt(0));
    tabs = JSON.parse(new TextDecoder().decode(bytes));
    tabs.forEach(t => t.items.forEach(i => { i._id = nextId++; }));
    sha = file.sha;
    markSaved();
    $('login').hidden = true;
    $('editor').hidden = $('bar').hidden = false;
    $('token').value = '';
    render();
  } catch (err) {
    token = '';
    $('loginMsg').textContent = err instanceof SyntaxError ? 'bookmarks.json 형식이 깨져 있다.' : err.message;
  } finally {
    btn.disabled = false;
  }
});

function change(fn) {
  if (saving) return;
  undoStack.push(snapshot());
  fn();
  current = Math.max(0, Math.min(current, tabs.length - 1));
  render();
}

function summary() {
  const now = flat(tabs);
  let add = 0, edit = 0, del = 0;
  now.forEach((v, id) => { if (!baseItems.has(id)) add++; else if (baseItems.get(id) !== v) edit++; });
  baseItems.forEach((_, id) => { if (!now.has(id)) del++; });
  return [add && `추가 ${add}`, edit && `수정 ${edit}`, del && `삭제 ${del}`].filter(Boolean).join(', ') || '순서·탭 변경';
}
const dirty = () => serialize(tabs) !== base;

function setStatus(text, bad = false) {
  $('status').textContent = text;
  $('status').classList.toggle('bad', bad);
}

function renderBar() {
  const d = dirty();
  $('save').disabled = !d || saving;
  $('undo').disabled = !undoStack.length || saving;
  setStatus(d ? `저장 안 됨: ${summary()}` : '변경 없음');
}

function row(item, tab) {
  const peers = tab.items.filter(i => i.cat === item.cat);
  const pos = peers.indexOf(item);
  const swap = d => change(() => {
    const a = tab.items.indexOf(item), b = tab.items.indexOf(peers[pos + d]);
    [tab.items[a], tab.items[b]] = [tab.items[b], tab.items[a]];
  });
  const btn = (text, label, fn, off = false) => {
    const b = el('button', { type: 'button', textContent: text, disabled: off, onclick: fn });
    b.setAttribute('aria-label', `${item.title} ${label}`);
    return b;
  };
  const div = el('div', { className: 'item' },
    el('div', { className: 'info' },
      el('b', { textContent: item.title }),
      el('span', { textContent: item.desc || '' }),
      el('span', {}, el('a', { href: item.url, target: '_blank', rel: 'noopener noreferrer', textContent: item.url.length > 80 ? item.url.slice(0, 80) + '…' : item.url }))),
    el('div', { className: 'acts' },
      btn('↑', '위로', () => swap(-1), pos === 0),
      btn('↓', '아래로', () => swap(1), pos === peers.length - 1),
      btn('수정', '수정', () => openDialog(item, tab)),
      btn('삭제', '삭제', () => change(() => { tab.items.splice(tab.items.indexOf(item), 1); }))));
  div.classList.toggle('changed', baseItems.get(item._id) !== tab.tab + JSON.stringify(clean(item)));
  return div;
}

function group(tab, items, prefix = '') {
  const cats = new Map();
  items.forEach(i => cats.set(i.cat, [...(cats.get(i.cat) || []), i]));
  return [...cats].flatMap(([cat, list]) => [el('h3', { textContent: prefix + cat }), ...list.map(i => row(i, tab))]);
}

function render() {
  const q = $('q').value.trim().toLowerCase();
  $('tabs').replaceChildren(...tabs.map((t, n) => {
    const b = el('button', { type: 'button', textContent: `${t.tab} ${t.items.length}`, onclick: () => { current = n; $('q').value = ''; render(); } });
    b.setAttribute('aria-current', String(!q && n === current));
    return b;
  }));
  $('tabTools').hidden = !!q;
  const tab = tabs[current];
  for (const b of $('tabTools').children) {
    const k = b.dataset.tab;
    b.disabled = k !== 'add' && (!tab || (k === 'left' && current === 0) || (k === 'right' && current === tabs.length - 1) || (k === 'delete' && tab.items.length > 0));
  }
  const rows = q
    ? tabs.flatMap(t => group(t, t.items.filter(i => [i.title, i.url, i.cat, i.desc].join('\n').toLowerCase().includes(q)), `${t.tab} · `))
    : tab ? group(tab, tab.items) : [];
  $('list').replaceChildren(...(rows.length ? rows : [el('p', { className: 'empty', textContent: q ? '검색 결과 없음' : '링크 없음' })]));
  renderBar();
}

$('q').addEventListener('input', render);
$('add').addEventListener('click', () => openDialog(null, tabs[current]));
$('undo').addEventListener('click', () => {
  if (saving || !undoStack.length) return;
  ({ tabs, current } = JSON.parse(undoStack.pop()));
  render();
});

$('tabTools').addEventListener('click', e => {
  const kind = e.target.dataset.tab;
  if (!kind) return;
  const tab = tabs[current];
  if (kind === 'add' || kind === 'rename') {
    const name = (prompt('탭 이름', kind === 'rename' ? tab.tab : '') || '').trim();
    if (!name || (kind === 'rename' && name === tab.tab)) return;
    if (tabs.some(t => t.tab === name)) return alert('같은 이름의 탭이 있다.');
    change(() => {
      if (kind === 'rename') tab.tab = name;
      else { tabs.push({ tab: name, items: [] }); current = tabs.length - 1; }
    });
  } else if (kind === 'delete') {
    if (!tab.items.length) change(() => tabs.splice(current, 1));
  } else {
    const to = current + (kind === 'left' ? -1 : 1);
    change(() => { [tabs[current], tabs[to]] = [tabs[to], tabs[current]]; current = to; });
  }
});

function fillCats() {
  const tab = tabs[$('fTab').value];
  $('cats').replaceChildren(...[...new Set(tab.items.map(i => i.cat))].map(c => el('option', { value: c })));
}
$('fTab').addEventListener('change', fillCats);

function openDialog(item, tab) {
  if (saving) return;
  if (!tabs.length) return alert('탭부터 만들어야 한다.');
  editing = item;
  $('dlgTitle').textContent = item ? '링크 수정' : '링크 추가';
  $('fUrl').value = item?.url || '';
  $('fTitle').value = item?.title || '';
  $('fDesc').value = item?.desc || '';
  $('fTab').replaceChildren(...tabs.map((t, n) => el('option', { value: n, textContent: t.tab })));
  $('fTab').value = tabs.indexOf(tab);
  $('fCat').value = item?.cat || '';
  $('itemMsg').textContent = '';
  fillCats();
  $('dlg').showModal();
  $('fUrl').focus();
}
$('cancel').addEventListener('click', () => $('dlg').close());

function parseUrl(raw) {
  raw = raw.trim();
  if (!raw) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(raw) || /^[^/:]+:\d+(\/|$)/.test(raw)) raw = 'https://' + raw;
  try {
    const u = new URL(raw);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? raw : null;
  } catch { return null; }
}

$('itemForm').addEventListener('submit', e => {
  e.preventDefault();
  const url = parseUrl($('fUrl').value);
  const title = $('fTitle').value.trim();
  const fail = (msg, id) => { $('itemMsg').textContent = msg; $(id).focus(); };
  if (!url) return fail('주소가 올바르지 않다. http나 https 주소만 된다.', 'fUrl');
  if (!title) return fail('제목을 적어라.', 'fTitle');
  const same = u => u.replace(/\/$/, '');
  for (const t of tabs) {
    const dup = t.items.find(i => i !== editing && same(i.url) === same(url));
    if (dup) return fail(`이미 있는 주소다: ${t.tab} › ${dup.title}`, 'fUrl');
  }
  const to = tabs[$('fTab').value];
  const next = { title, url, cat: $('fCat').value.trim() || '기타', desc: $('fDesc').value.trim() };
  const target = editing;
  $('dlg').close();
  if (target && to.items.includes(target) && Object.keys(next).every(k => next[k] === target[k])) return;
  change(() => {
    if (!target) to.items.push({ ...next, _id: nextId++ });
    else {
      Object.assign(target, next);
      if (!to.items.includes(target)) {
        const from = tabs.find(t => t.items.includes(target));
        from.items.splice(from.items.indexOf(target), 1);
        to.items.push(target);
      }
    }
    if (!$('q').value) current = tabs.indexOf(to);
  });
});

$('save').addEventListener('click', async () => {
  if (saving || !dirty()) return;
  saving = true;
  const text = serialize(tabs);
  const message = `즐겨찾기: ${summary()}`;
  renderBar();
  setStatus('저장 중…');
  let result = '저장했다. 1분쯤 뒤 사이트에 보인다.', bad = false;
  try {
    let bin = '';
    new TextEncoder().encode(text).forEach(b => { bin += String.fromCharCode(b); });
    const r = await api({ method: 'PUT', body: JSON.stringify({ message, content: btoa(bin), sha, branch: BRANCH }) });
    sha = r.content.sha;
    markSaved();
  } catch (err) {
    result = err.message;
    bad = true;
  }
  saving = false;
  render();
  setStatus(result, bad);
});

window.addEventListener('beforeunload', e => { if (base && dirty()) e.preventDefault(); });
