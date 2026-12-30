/* 사장님 아바타(얼굴·옷·펫 각 8종), 직원 96명(이름난 16명 + 옷과 색을 바꾼 동물 이웃 80명), 동물 이웃 11종. 모두 코드로 깎은 자체 모델이다.
   모양 원칙: 넓은 볼과 짧은 턱, 배가 볼록한 몸, 벙어리장갑 손. 머리카락·귀·꼬리는 끝이 뾰족한 덩어리로 깎아 멀리서도 윤곽이 읽힌다. */
'use strict';
(() => {
const { box, cone, caps, extrude, rot, group, at, bake } = G, V = THREE.Vector3, geo = new Map();
/* 캐릭터는 여럿이 한 화면에 서므로 작은 부품은 마을 소품보다 성기게 깎는다. */
const keep = (k, f) => { if (!geo.has(k)) { const g = f(); g.userData.shared = true; geo.set(k, g); } return geo.get(k); };
const sph = (r, c, x, y, z, a = 1, b = 1, d = 1) => { const m = G.mesh(keep('s' + r, () => new THREE.SphereGeometry(r, ...(r > .42 ? [24, 16] : r > .19 ? [14, 9] : r > .11 ? [11, 7] : r > .05 ? [9, 6] : [6, 4]))), c, x, y, z); m.scale.set(a, b, d); return m; };
const cyl = (a, b, h, c, x, y, z, n = Math.max(a, b) > .25 ? 18 : 10) => G.cyl(a, b, h, c, x, y, z, n);
const tor = (r, w, c, x, y, z, arc = Math.PI * 2) => G.mesh(keep('t' + [r, w, arc], () => new THREE.TorusGeometry(r, w, 5, r > .25 ? 20 : 12, arc)), c, x, y, z);
const lathe = (pts, c, x, y, z) => G.mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), Math.max(...pts.map(p => p[0])) > .2 ? 20 : 10), c, x, y, z);
const INK = '#40312c', both = fn => { fn(-1); fn(1); }, shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

/* ── 표정 ── 캔버스에 그려 얼굴 곡면에 붙인다. 상태: open blink happy talk sad */
const FW = 512, FH = 360, faceCache = new Map();
const star = (x, a, b, r, k = .45) => { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * k : r, t = i * Math.PI / 5 - Math.PI / 2; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.closePath(); x.fill(); };
const heart = (x, a, b, r) => { x.beginPath(); x.moveTo(a, b + r); x.bezierCurveTo(a - r * 1.7, b - r * .1, a - r * .85, b - r * 1.25, a, b - r * .35); x.bezierCurveTo(a + r * .85, b - r * 1.25, a + r * 1.7, b - r * .1, a, b + r); x.fill(); };
function drawFace(x, f, st) {
  const cx = FW / 2, ey = FH * (f.eyeY || .49), gap = f.gap || 92, my = FH * (f.mouthY || .735), ink = f.ink || INK;
  x.lineCap = x.lineJoin = 'round';
  if (!f.noBlush) for (const s of [-1, 1]) { const bx = cx + s * (gap + 50), by = ey + 66, g = x.createRadialGradient(bx, by, 4, bx, by, 34); g.addColorStop(0, f.blush || '#ff9d8f'); g.addColorStop(.55, f.blush || '#ff9d8f'); g.addColorStop(1, (f.blush || '#ff9d8f') + '00'); x.globalAlpha = f.cheek === 1 ? 1 : .62; x.fillStyle = g; x.beginPath(); x.ellipse(bx, by, 36, 23, 0, 0, 7); x.fill(); }
  x.globalAlpha = 1;
  if (f.freckles) { x.fillStyle = '#c47a4d'; for (const s of [-1, 1]) for (const [a, b] of [[36, 54], [54, 62], [70, 51]]) { x.beginPath(); x.arc(cx + s * (gap - 34 + a), ey + b, 4.5, 0, 7); x.fill(); } }
  if (f.patch) { x.fillStyle = f.patch; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * (gap + 5), ey + 10, 52, 66, s * .5, 0, 7); x.fill(); } }
  if (f.spot) { x.fillStyle = f.spot; x.beginPath(); x.ellipse(cx + gap + 4, ey - 4, 54, 68, .25, 0, 7); x.fill(); }
  if (f.cheek >= 0) { const bx = s => cx + s * (gap + 44), by = ey + 62; x.lineCap = 'round';
    if (f.cheek === 3) { x.fillStyle = '#ff7d9c'; for (const s of [-1, 1]) heart(x, bx(s), by, 17); } else if (f.cheek === 4) { x.fillStyle = '#ffc531'; star(x, bx(1), by, 24, .5); x.fillStyle = '#ff8fb0'; star(x, bx(1) - 36, by + 20, 13, .5); }
    else if (f.cheek === 5) { x.fillStyle = '#4a2f28'; x.beginPath(); x.arc(cx + gap - 18, my - 8, 6.5, 0, 7); x.fill(); } else if (f.cheek === 6) { x.save(); x.translate(bx(-1), by + 2); x.rotate(-.35); x.fillStyle = '#f0b07c'; x.beginPath(); x.roundRect(-31, -12, 62, 24, 12); x.fill(); x.fillStyle = '#ffd9b3'; x.fillRect(-11, -12, 22, 24); x.fillStyle = '#c98a5a'; for (const [a, b] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { x.beginPath(); x.arc(a, b, 2, 0, 7); x.fill(); } x.restore(); }
    else if (f.cheek === 7) { x.strokeStyle = '#ff6f7d'; x.lineWidth = 6; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(bx(s) + k * 15 + 5, by - 11); x.lineTo(bx(s) + k * 15 - 5, by + 11); x.stroke(); } } }
  const line = f.patch ? '#fff' : ink;
  for (const s of [-1, 1]) {
    const px = cx + s * gap; x.strokeStyle = line; x.lineWidth = 12;
    const arc = up => { x.beginPath(); x.arc(px, ey + (up ? 16 : -12), 30, up ? Math.PI * 1.12 : Math.PI * .12, up ? Math.PI * 1.88 : Math.PI * .88); x.stroke(); };
    if (f.noEyes) { /* 눈을 입체로 만든 동물 */ }
    else if (st === 'shock') { x.fillStyle = '#fff'; x.strokeStyle = ink; x.lineWidth = 8; x.beginPath(); x.ellipse(px, ey, 39, 45, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(px, ey + 2, 11, 0, 7); x.fill(); }
    else if (st === 'blink') arc(false);
    else if (st === 'happy' || (f.eye === 'smile' && st !== 'sad')) arc(true);
    else {
      const [w, h] = { round: [32, 37], tall: [28, 46], spark: [37, 43], sleepy: [35, 36], lash: [32, 42], cat: [31, 41], dot: [21, 26], fox: [27, 36], star: [37, 43], heart: [37, 43] }[f.eye] || [30, 40];
      if (f.patch) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px, ey, w + 5, h + 5, 0, 0, 7); x.fill(); }
      x.save(); if (f.eye === 'sleepy') { x.beginPath(); x.rect(px - 60, ey - 8, 120, 90); x.clip(); } x.beginPath(); x.ellipse(px, ey, w, h, s * .06, 0, 7); x.fillStyle = ink; x.fill(); x.clip();
      if (f.eye === 'star') { x.fillStyle = f.iris || '#ffd34d'; star(x, px, ey + 5, 31, .5); } else if (f.eye === 'heart') { x.fillStyle = f.iris || '#ff6f91'; heart(x, px, ey + 7, 22); }
      else if (f.eye !== 'dot') { const g = x.createLinearGradient(0, ey - h * .3, 0, ey + h); g.addColorStop(0, ink); g.addColorStop(1, f.iris || '#8a6a58'); x.fillStyle = g; x.beginPath(); x.ellipse(px, ey + h * .2, w * .8, h * .72, 0, 0, 7); x.fill(); x.fillStyle = ink; x.beginPath(); x.ellipse(px, ey - h * .02, w * .42, h * .42, 0, 0, 7); x.fill(); }
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px - w * .3, ey - h * (f.eye === 'sleepy' ? -.12 : .4), w * .36, h * (f.eye === 'sleepy' ? .2 : .27), -.3, 0, 7); x.fill(); x.beginPath(); x.arc(px + w * .36, ey + h * .38, w * .17, 0, 7); x.fill(); x.restore();
      x.strokeStyle = ink;
      if (f.eye === 'sleepy') { x.lineWidth = 12; x.beginPath(); x.moveTo(px - 39, ey - 5); x.quadraticCurveTo(px, ey - 12, px + 39, ey - 5); x.stroke(); }
      if (f.eye === 'lash') { x.lineWidth = 9; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(px + s * (17 + k * 6), ey - 35 + k * 12); x.lineTo(px + s * (33 + k * 8), ey - 50 + k * 16); x.stroke(); } }
      if (f.eye === 'cat' || f.eye === 'fox') { x.lineWidth = 10; x.beginPath(); x.moveTo(px - s * 20, ey - 36); x.quadraticCurveTo(px + s * 14, ey - 50, px + s * 42, ey - 36); x.stroke(); }
    }
    if (st === 'angry') { x.strokeStyle = ink; x.lineWidth = 17; x.beginPath(); x.moveTo(px + s * 42, ey - 62); x.lineTo(px - s * 36, ey - 28); x.stroke(); }
    else if (f.brow && !f.noBrow) { x.strokeStyle = f.brow; x.lineWidth = f.browW || 12; const b = st === 'sad' ? -15 : (f.browTilt || 0), y = ey - 68; x.beginPath(); const L = f.browL || 24; x.moveTo(px - L, y + (s < 0 ? -b : b) * .5); x.quadraticCurveTo(px, y - L / 2, px + L, y + (s < 0 ? b : -b) * .5); x.stroke(); }
  }
  if (f.noMouth) return;
  x.strokeStyle = f.lip || '#8c4a42'; x.lineWidth = 9;
  if (st === 'shock') { x.fillStyle = '#a13f40'; x.beginPath(); x.ellipse(cx, my + 12, 17, 25, 0, 0, 7); x.fill(); x.stroke(); }
  else if (st === 'angry') { x.fillStyle = '#a13f40'; x.beginPath(); x.moveTo(cx - 40, my + 32); x.quadraticCurveTo(cx, my - 34, cx + 40, my + 32); x.quadraticCurveTo(cx, my + 14, cx - 40, my + 32); x.closePath(); x.fill(); x.stroke(); }
  else if (st === 'talk' || st === 'happy' || f.mouth === 'open' && st !== 'sad') {
    const d = st === 'talk' ? 34 : 42; x.beginPath(); x.moveTo(cx - 34, my - 8); x.quadraticCurveTo(cx, my, cx + 34, my - 8); x.quadraticCurveTo(cx + 28, my + d, cx, my + d); x.quadraticCurveTo(cx - 28, my + d, cx - 34, my - 8); x.closePath(); x.save(); x.fillStyle = '#a13f40'; x.fill(); x.clip(); x.fillStyle = '#ff9a93'; x.beginPath(); x.ellipse(cx, my + d - 3, 21, 14, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, my - 8, 24, 9, 0, 0, 7); x.fill(); x.restore();
  } else if (st === 'sad') { x.beginPath(); x.arc(cx, my + 25, 24, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); }
  else if (f.mouth === 'cat') { for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 14, my - 6, 14, .1, Math.PI - .1); x.stroke(); } }
  else if (f.mouth === 'smirk') { x.beginPath(); x.moveTo(cx - 20, my + 3); x.quadraticCurveTo(cx + 12, my + 16, cx + 28, my - 10); x.stroke(); }
  else if (f.mouth === 'small') { x.beginPath(); x.arc(cx, my - 6, 13, .2, Math.PI - .2); x.stroke(); }
  else if (f.mouth === 'lips') { x.fillStyle = '#e2647a'; x.beginPath(); x.moveTo(cx - 32, my - 2); x.quadraticCurveTo(cx - 14, my - 20, cx, my - 9); x.quadraticCurveTo(cx + 14, my - 20, cx + 32, my - 2); x.quadraticCurveTo(cx, my + 32, cx - 32, my - 2); x.fill(); x.strokeStyle = '#a83e55'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 27, my - 1); x.quadraticCurveTo(cx, my + 9, cx + 27, my - 1); x.stroke(); }
  else { if (f.mouth === 'tongue') { x.fillStyle = '#ff8b94'; x.beginPath(); x.ellipse(cx + 8, my + 18, 13, 19, 0, 0, 7); x.fill(); x.stroke(); } x.beginPath(); x.arc(cx, my - 20, 30, .35, Math.PI - .35); x.stroke(); if (f.mouth === 'fang') { x.fillStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx + 9, my + 9); x.lineTo(cx + 16, my + 24); x.lineTo(cx + 24, my + 4); x.closePath(); x.fill(); x.stroke(); } }
}
const faceMat = (f, st) => {
  const k = JSON.stringify(f) + st;
  if (faceCache.size > 140) for (const [q, m] of faceCache) { if (faceCache.size <= 100) break; m.map.dispose(); m.dispose(); faceCache.delete(q); }
  if (!faceCache.has(k)) { const m = new THREE.MeshStandardMaterial({ map: G.canvas(FW, FH, x => drawFace(x, f, st)), transparent: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2 }); m.userData.shared = true; faceCache.set(k, m); }
  return faceCache.get(k);
};

/* ── 깎기 도구 ── */
const R = .5, D2 = Math.PI / 180;
/* 볼은 넓게, 턱은 짧고 납작하게. 머리·머리카락·얼굴 그림에 똑같이 쓴다. */
const jowl = v => { const k = Math.exp(-(((v.y + .2) / .19) ** 2)); v.x *= 1 + .085 * k; v.z *= 1 + .035 * k; if (v.y < -.3) v.y = -.3 + (v.y + .3) * .72; return v; };
/* 배는 볼록하게 */
const belly = v => { const k = 1 + .15 * Math.exp(-(((v.y - .05) / .17) ** 2)); v.x *= k; v.z *= k; return v; };
const swap = g => { g.computeVertexNormals(); g.userData = {}; return g; };
/* 모둠 안의 모든 점을 모둠 좌표에서 옮긴다. */
function mold(root, fn) {
  root.updateMatrixWorld(true); const base = root.matrixWorld.clone().invert(), m = new THREE.Matrix4(), inv = new THREE.Matrix4(), v = new V();
  const walk = o => { for (const c of o.children) { if (c.userData.live) continue; if (c.isMesh) { m.multiplyMatrices(base, c.matrixWorld); inv.copy(m).invert(); const g = c.geometry.clone(), p = g.attributes.position; let hit = false; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); const x = v.x, y = v.y, z = v.z; fn(v); if (Math.abs(v.x - x) + Math.abs(v.y - y) + Math.abs(v.z - z) > 1e-5) { hit = true; v.applyMatrix4(inv); p.setXYZ(i, v.x, v.y, v.z); } } if (hit) c.geometry = swap(g); } walk(c); } };
  walk(root);
}
/* 얼굴형: 기본(넓은 볼)과 꾸밈방에서 고르는 다섯 가지 */
const puff = (v, y, w, a, b = a * .4) => { const k = Math.exp(-(((v.y - y) / w) ** 2)); v.x *= 1 + a * k; v.z *= 1 + b * k; }, chin = (v, k, y = -.3) => { if (v.y < y) v.y = y + (v.y - y) * k; return v; };
const MOLDS = [v => { puff(v, -.16, .25, .02); return chin(v, .9); }, v => { const k = G.clamp((.05 - v.y) / .5, 0, 1); v.x *= 1 - .17 * k; return chin(v, 1.06, -.2); }, v => { puff(v, -.27, .15, .17, .06); return chin(v, .5, -.29); }, v => { puff(v, -.02, .17, .08, .03); const k = G.clamp((-.13 - v.y) / .34, 0, 1); v.x *= 1 - .3 * k; return chin(v, .95); }, v => { puff(v, -.2, .18, .18, .08); return chin(v, .62); }], moldOf = f => MOLDS[f.shape] || jowl, faceGeos = new Map();
const faceGeoOf = f => { const k = f.shape ?? -1; if (!faceGeos.has(k)) { const g = new THREE.SphereGeometry(R * 1.012, 20, 14, Math.PI / 2 - 1, 2, 1.02, 1.42), p = g.attributes.position, v = new V(), fn = moldOf(f); for (let i = 0; i < p.count; i++) { fn(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); g.userData.shared = true; faceGeos.set(k, g); } return faceGeos.get(k); };
/* 길을 따라 부풀었다가 뾰족하게 모이는 덩어리: 머리카락 한 가닥, 귀, 꼬리, 리본 끝.
   flat 납작한 정도, base 시작 굵기, fat 가장 굵은 곳, end 끝 굵기, n 바깥 방향(없으면 원점에서 바깥) */
function sweep(pts, r, c, { flat = .55, base = .55, fat = .4, end = 0, n = null, sides = 6, seg = 6, from = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new V(...p))), P = [], I = [], T = new V(), N = new V(), S = new V(), o = from || new V();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = curve.getPoint(t), k = t < fat ? base + (1 - base) * Math.sin(t / fat * Math.PI / 2) : end + (1 - end) * Math.pow(Math.cos((t - fat) / (1 - fat) * Math.PI / 2), .8), w = Math.max(.004, r * k);
    curve.getTangent(t, T); n ? N.set(...n) : N.copy(p).sub(o); N.addScaledVector(T, -N.dot(T)).normalize(); S.crossVectors(T, N);
    for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2, ca = Math.cos(a) * w, sa = Math.sin(a) * w * flat; P.push(p.x + S.x * ca + N.x * sa, p.y + S.y * ca + N.y * sa, p.z + S.z * ca + N.z * sa); }
  }
  const A = curve.getPoint(0), Z = curve.getPoint(1), a0 = (seg + 1) * sides; P.push(A.x, A.y, A.z, Z.x, Z.y, Z.z);
  for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides; I.push(a, a + sides, b, b, a + sides, b + sides); }
  for (let j = 0; j < sides; j++) { I.push(a0, j, (j + 1) % sides, a0 + 1, seg * sides + (j + 1) % sides, seg * sides + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return G.mesh(g, c);
}
/* 머리 위 자리: yaw 0이 얼굴 앞, 90이 옆, 180이 뒤 · pitch 90이 정수리 · lift는 머리에서 뜬 높이 */
const spot = (yaw, pitch, lift = 0) => { const a = yaw * D2, b = pitch * D2, q = R * (1 + lift); return new V(Math.sin(a) * Math.cos(b) * q, Math.sin(b) * q, Math.cos(a) * Math.cos(b) * q); };
const lock = (h, c, pts, r, o = {}) => { const m = sweep(pts.map(p => spot(...p)), r, c, o); h.add(m); return m; };
const mirror = (h, c, pts, r, o) => both(s => lock(h, c, pts.map(p => [p[0] * s, p[1], p[2]]), r, o));
const top = m => { m.userData.top = true; return m; };
const bow = (c, s, x, y, z, ry = 0) => at(rot(group(...[-1, 1].map(k => rot(sph(s, c, k * s * .95, 0, 0, 1.1, .78, .5), 0, 0, k * .35)), sph(s * .45, shade(c, .86), 0, 0, s * .15), ...[-1, 1].map(k => sweep([[0, 0, 0], [k * s * .5, -s * .8, .01], [k * s * .75, -s * 1.7, 0]], s * .42, c, { flat: .35, fat: .8, end: .7, n: [0, 0, 1], seg: 4, sides: 6 }))), 0, ry), x, y, z);
const flower = (s, c, mid = '#ffd34d') => group(...[0, 1, 2, 3, 4].map(i => sph(s * .5, c, Math.cos(i * 1.257 + .3) * s * .58, Math.sin(i * 1.257 + .3) * s * .58, 0, 1, 1, .5)), sph(s * .36, mid, 0, 0, s * .2, 1, 1, .7));
/* 머리 표면에 장식을 바깥을 보게 붙인다. */
const pin = (h, m, yaw, pitch, lift = .08) => { const p = spot(yaw, pitch, lift); m.position.copy(p); m.quaternion.setFromUnitVectors(new V(0, 0, 1), p.clone().normalize()); h.add(m); return m; };

/* ── 뼈대 ── */
function rig() {
  const root = new THREE.Group(), all = new THREE.Group(); root.add(all);
  const p = { root, all };
  for (const n of ['body', 'head', 'armL', 'armR', 'legL', 'legR']) { p[n] = new THREE.Group(); }
  p.body.position.y = .4; p.head.position.set(0, .52, 0); p.armL.position.set(-.25, .4, 0); p.armR.position.set(.25, .4, 0); p.armL.rotation.z = -.42; p.armR.rotation.z = .42;
  p.legL.position.set(-.145, .4, 0); p.legR.position.set(.145, .4, 0);
  p.body.add(p.head, p.armL, p.armR); all.add(p.body, p.legL, p.legR);
  /* 머리·팔은 몸에 딸려 있으므로 각각 따로 병합한다. */
  p.head.userData.live = p.armL.userData.live = p.armR.userData.live = true;
  p.holdL = at(new THREE.Group(), 0, -.42, .05); p.holdR = at(new THREE.Group(), 0, -.42, .05);
  p.holdL.userData.live = p.holdR.userData.live = true; p.armL.add(p.holdL); p.armR.add(p.holdR);
  return p;
}
const TORSO = [[0, -.03], [.25, -.03], [.312, .02], [.322, .1], [.302, .22], [.245, .37], [.165, .47], [0, .5]];
const torso = (p, c) => p.body.add(lathe(TORSO, c));
const rad = y => { for (let i = 2; i < 6; i++) { const [a, b] = TORSO[i], [d, e] = TORSO[i + 1]; if (y <= e) return a + (d - a) * Math.max(0, (y - b) / (e - b)); } return .16; };
/* 몸통 표면(각도 a, 높이 y)에 물건을 눕혀 붙인다. */
const on = (p, m, a, y, off = 0) => { const r = rad(y) + off, sl = (rad(y + .04) - rad(y - .04)) / .08; m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); m.rotation.set(Math.atan(sl), a, m.rotation.z, 'YXZ'); p.body.add(m); return m; };
const hand = (a, side, skin) => a.add(sph(.098, skin, 0, -.365, .005, .95, 1.02, .9), sph(.045, skin, -side * .075, -.335, .035, 1, 1.25, 1));
const sleeves = (p, c, skin, long = true, puff = 0, cuff = null) => [[p.armL, -1], [p.armR, 1]].forEach(([a, s]) => {
  if (long) { a.add(lathe([[0, -.3], [.095 + puff, -.3], [.112 + puff, -.26], [.102 + puff, -.12], [.088 + puff, .01], [.05, .075], [0, .085]], c)); if (cuff) a.add(rot(tor(.1 + puff, .024, cuff, 0, -.285, 0), Math.PI / 2)); }
  else { a.add(lathe([[0, -.15], [.115 + puff, -.15], [.128 + puff, -.12], [.112 + puff, -.02], [.05, .08], [0, .088]], c), caps(.068, .16, skin, 0, -.2, 0)); if (cuff) a.add(rot(tor(.12 + puff, .018, cuff, 0, -.14, 0), Math.PI / 2)); }
  hand(a, s, skin);
});
const legs = (p, c, shoe, skin, long = true, sole = null) => [p.legL, p.legR].forEach(l => {
  if (long) l.add(lathe([[0, -.29], [.118, -.29], [.138, -.25], [.142, -.12], [.13, .02], [0, .03]], c)); else l.add(lathe([[0, -.18], [.14, -.18], [.15, -.14], [.14, 0], [0, .02]], c), cyl(.085, .08, .22, skin, 0, -.22, 0));
  l.add(sph(.14, shoe, 0, -.325, .045, 1.02, .68, 1.38)); if (sole !== false) l.add(sph(.143, sole || shade(shoe, .72), 0, -.378, .047, 1.05, .22, 1.4));
});
const skirt = (p, c, w = .43, h = .3, trim, pleat = 0) => { const m = lathe([[.2, -.05], [w - .035, -h - .005], [w, -h + .012], [w - .015, -h + .05], [.335, .0], [.24, .14]], c); if (pleat) { const g = m.geometry, q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), y = q.getY(i), k = 1 + pleat * G.clamp(-y / h, 0, 1) * Math.cos(Math.atan2(x, z) * 12); q.setX(i, x * k); q.setZ(i, z * k); } g.computeVertexNormals(); } p.body.add(m); if (trim) p.body.add(rot(tor(w - .006, .03, trim, 0, -h + .01, 0), Math.PI / 2)); };
/* 몸통 곡면을 따라 앞을 감싸는 천. pts는 아래에서 위로. */
const drape = (p, pts, c, arc, lined, turn = 0) => { const f = q => p.body.add(rot(G.mesh(new THREE.LatheGeometry(q.map(a => new THREE.Vector2(a[0], a[1])), 12, -arc / 2, arc), c), 0, turn)); f(pts); if (lined) f(pts.map(a => [a[0] - .012, a[1]]).reverse()); };
const hug = (y0, y1, off = .015, n = 5) => Array.from({ length: n }, (_, i) => { const y = y0 + (y1 - y0) * i / (n - 1); return [rad(y) + off, y]; });
const collar = (p, c, w = .17) => both(s => p.body.add(sweep([[s * .015, .4, .235], [s * .1, .455, .19], [s * .17, .485, .06]], w * .42, c, { flat: .32, base: .25, fat: .5, end: .5, from: new V(0, .3, 0) })));
const buttons = (p, c, n = 3, a = 0, y0 = .33, gap = .1, r = .023) => { for (let i = 0; i < n; i++) on(p, sph(r, c, 0, 0, 0, 1, 1, .6), a, y0 - i * gap, .012); };
const pocket = (p, c, a, y, w = .13, h = .1, trim) => { on(p, box(w, h, .03, c, 0, 0, 0, .025), a, y, .012); if (trim) on(p, box(w * 1.04, .025, .036, trim, 0, 0, 0, .01), a, y + h * .45, .012); };
const hood = (p, c, lining) => p.body.add(rot(tor(.185, .075, c, 0, .465, -.02), 1.72), sweep([[0, .5, -.12], [0, .42, -.27], [0, .22, -.35]], .2, c, { flat: .5, base: .8, fat: .35, n: [0, .4, -1] }), ...(lining ? [rot(tor(.15, .035, lining, 0, .5, -.01), 1.72)] : []));

/* ── 얼굴 8종 ── */
const cap = (c, tilt = -.42, size = 1.07, open = 1.42) => { const g = new THREE.SphereGeometry(R * size, 22, 11, 0, Math.PI * 2, 0, open); return rot(G.mesh(g, c), tilt); };
/* 앞머리: [시작 yaw, 끝 yaw, 끝 pitch, 굵기]. 정수리에서 내려와 끝이 뾰족하게 모인다. */
const fringe = (h, c, list, py = 62) => list.forEach(([a, b, e, r = .14, lift = .13]) => lock(h, c, [[a, py, .05], [a * .7 + b * .3, (py + e) / 2 + 9, lift], [b, e, .075]], r, { base: .7, fat: .45, flat: .5 }));
const glasses = (h, c, w = .13) => { both(s => { h.add(rot(tor(w, .018, c, s * .178, -.035, .497), .04, s * .34)); h.add(sweep([[s * .3, -.02, .44], [s * .45, .0, .27], [s * .53, -.01, .06]], .017, c, { flat: 1, base: 1, end: .8, sides: 5, seg: 4 })); }); h.add(rot(tor(.05, .014, c, 0, -.03, .555, Math.PI), 0)); };
const mustache = (h, c) => both(s => h.add(sweep([[s * .015, -.2, .56], [s * .11, -.235, .555], [s * .22, -.2, .51], [s * .29, -.1, .475]], .075, c, { flat: .6, base: .6, fat: .35, n: [0, .1, 1] })));
G.FACES = [
  { name: $t('햇살 단발'), desc: $t('늘 웃는 해바라기 사장님'), skin: '#ffdcc0', hair: '#8f5a38', eye: 'round', iris: '#c0783c', mouth: 'open', brow: '#754a2e',
    build(h, c) { h.add(cap(c, -.36)); for (const a of [180, 148, -148, 116, -116]) lock(h, c, [[a, 55, .07], [a, 5, .13], [a * .96, -36, .2], [a * .9, -44, .4]], .2, { base: .8, fat: .55, flat: .5 }); mirror(h, c, [[70, 50, .08], [78, 0, .13], [68, -32, .15], [82, -43, .38]], .15, { base: .7, fat: .5 }); fringe(h, c, [[-34, -52, 14, .13], [-20, -27, 19, .145], [4, 2, 23, .14], [26, 34, 17, .15], [44, 60, 10, .12]]); top(pin(h, flower(.13, '#ffcf45', '#8a5a3a'), 50, 38, .2)); } },
  { name: $t('단정한 안경'), desc: $t('숫자에 강한 꼼꼼한 사장님'), skin: '#ffd5b5', hair: '#30324a', eye: 'dot', mouth: 'small', brow: '#30324a', browW: 14,
    build(h, c) { h.add(cap(c, -.42)); fringe(h, c, [[28, -6, 27, .16, .2], [30, -36, 19, .16, .2], [34, 52, 18, .14]], 58); top(lock(h, c, [[34, 62, .04], [0, 78, .22], [-40, 62, .24], [-62, 40, .1]], .15, { fat: .45 })); top(lock(h, c, [[160, 74, .03], [150, 86, .2], [120, 80, .36]], .06, { flat: .8 })); mirror(h, c, [[78, 36, .06], [84, 8, .08], [76, -12, .05]], .1); both(s => h.add(sph(.09, this.skin, s * .53, -.07, -.02, .55, 1, .8))); }, extra(h) { glasses(h, '#d47b3f', .135); } },
  { name: $t('몽글 곱슬'), desc: $t('주근깨가 매력인 개구쟁이'), skin: '#f8c9a0', hair: '#cf6536', eye: 'spark', iris: '#5fae66', mouth: 'smirk', freckles: true, brow: '#a84c28',
    build(h, c) { h.add(cap(c, -.35)); for (let i = 0; i < 24; i++) { const y = 1 - (i + .5) / 24 * 1.25, q = Math.sqrt(1 - y * y), a = i * 2.39996 + .5, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > .35 && y < .45) continue; const m = sph(.175, c, x * .51, y * .5 + .02, z * .5 - .03); h.add(y > .3 ? top(m) : m); } [[-40, 24], [-14, 32], [14, 30], [40, 23]].forEach(([a, e], i) => { const p = spot(a, e, .06); h.add(sph(i % 2 ? .135 : .125, c, p.x, p.y, p.z)); }); both(s => h.add(sph(.15, c, s * .5, -.02, .03), sph(.125, c, s * .5, -.2, -.04))); } },
  { name: $t('양갈래 땋기'), desc: $t('눈빛이 반짝이는 아이디어왕'), skin: '#ffe0cd', hair: '#64417c', eye: 'cat', iris: '#a06fe0', mouth: 'cat', brow: '#5b3a6e', blush: '#ff8fae',
    build(h, c) { h.add(cap(c, -.4)); fringe(h, c, [[-38, -47, 13, .125], [-20, -23, 20, .13], [0, -2, 25, .125], [20, 21, 20, .13], [38, 46, 13, .125]]); mirror(h, c, [[62, 40, .05], [66, 5, .1], [58, -20, .08]], .085); both(s => { const b = new THREE.Group(); b.userData.back = -.2; h.add(b); [[.6, -.1, .15], [.68, -.27, .135], [.7, -.42, .115]].forEach(([x, y, r]) => b.add(sph(r, c, s * x, y, -.06, 1, .9, 1))); b.add(sweep([[s * .69, -.52, -.06], [s * .74, -.64, -.05], [s * .84, -.7, -.03]], .1, c, { flat: .9, base: .6, fat: .35 }), rot(tor(.07, .034, '#ff7f9f', s * .69, -.52, -.06), 1.4, 0, s * .2)); b.add(bow('#ff8fb0', .1, s * .56, .06, .02, s * .7)); }); } },
  { name: $t('은빛 쪽머리'), desc: $t('골목을 다 아는 푸근한 사장님'), skin: '#f5cda9', hair: '#dddbe8', eye: 'smile', mouth: 'smile', brow: '#b9b6c4', blush: '#ff8f7d',
    build(h, c) { h.add(cap(c, -.42)); both(s => { lock(h, c, [[s * 3, 72, .05], [s * 26, 48, .13], [s * 52, 20, .1], [s * 80, -4, .07]], .17, { base: .5, fat: .4 }); lock(h, c, [[s * 20, 78, .05], [s * 62, 52, .12], [s * 96, 22, .1], [s * 118, 0, .06]], .17, { base: .5, fat: .4 }); }); h.add(top(sph(.2, c, 0, .6, -.16, 1.1, .9, 1.05)), top(rot(tor(.13, .06, shade(c, .9), 0, .62, -.16), 1.35)), top(rot(cyl(.02, .02, .66, '#5fa98a', 0, .62, -.16), 0, 0, 1.25)), top(sph(.055, '#ff7a6b', .32, .72, -.16))); both(s => h.add(sph(.05, '#7ed0b2', s * .53, -.23, .04))); } },
  { name: $t('콧수염 신사'), desc: $t('카리스마 넘치는 멋쟁이'), skin: '#e8b48b', hair: '#5a3a2c', eye: 'tall', iris: '#9a6238', noMouth: true, brow: '#54382b', browW: 18, browTilt: 8,
    build(h, c) { h.add(cap(c, -.46, 1.05, 1.42)); [[-30, -14, .15], [-8, 8, .17], [16, 30, .17], [40, 54, .14]].forEach(([a, b, r], i) => top(lock(h, c, [[a, 36, .06], [(a + b) / 2, 52, .3], [b, 74, .28], [b + 20, 88, .06]], r, { base: .6, fat: .4, flat: .75 }))); fringe(h, c, [[-30, -50, 28, .12], [0, -14, 34, .13], [30, 44, 28, .12]], 60); mirror(h, c, [[76, 40, .05], [82, 5, .1], [74, -26, .07]], .11); }, extra(h, c) { mustache(h, c); } },
  { name: $t('높은 포니테일'), desc: $t('에너지 넘치는 운동파'), skin: '#a86f4c', hair: '#33252f', eye: 'lash', iris: '#a5602f', mouth: 'open', brow: '#2b2028', blush: '#e2694f', lip: '#7a2f2c',
    build(h, c) { h.add(cap(c, -.46, 1.06)); fringe(h, c, [[-12, -48, 22, .14], [6, 4, 33, .12], [20, 50, 22, .14]], 64); mirror(h, c, [[60, 40, .05], [66, 6, .1], [56, -24, .1]], .075); const t = group(rot(tor(.13, .055, '#ffd34d', 0, .5, -.3), -.7), sweep([[0, .5, -.28], [.06, .82, -.46], [.2, .82, -.72], [.3, .42, -.8], [.24, .06, -.66], [.36, -.12, -.6]], .25, c, { flat: .85, base: .4, fat: .42, seg: 12, from: new V(.1, .3, -.45) }), sweep([[0, .52, -.3], [-.1, .72, -.5], [-.12, .5, -.72], [-.04, .22, -.72]], .15, c, { flat: .85, base: .5, from: new V(0, .3, -.45) })); t.userData.low = [.8, -.52, -.24]; h.add(t); const band = rot(tor(.548, .03, '#ff7a5f', 0, .06, .0), 1.18); h.add(top(band)); both(s => h.add(rot(tor(.075, .017, '#ffd34d', s * .55, -.24, .03), 0, 1.2))); } },
  { name: $t('졸린 민트'), desc: $t('느긋하지만 할 땐 하는 사장님'), skin: '#ffe6d6', hair: '#79d6bd', eye: 'sleepy', iris: '#3fa39c', mouth: 'small', brow: '#4fa892', blush: '#ffb0a3',
    build(h, c) { h.add(cap(c, -.36)); [[-70, 34, -96, 30, .62], [70, 34, 96, 30, .62], [-40, 62, -62, 58, .72], [40, 62, 62, 58, .72], [0, 78, 12, 82, .78], [180, 60, 180, 48, .6], [130, 40, 140, 26, .55], [-130, 40, -140, 26, .55], [160, 10, 165, -8, .42], [-160, 10, -165, -8, .42]].forEach(([a, b, d, e, l]) => { const m = lock(h, c, [[a, b, -.02], [(a + d) / 2, (b + e) / 2 + 2, l * .5], [d, e, l]], .17, { base: .95, fat: .15, flat: .8, seg: 6 }); if (b > 20) top(m); }); fringe(h, c, [[-36, -48, 8, .125], [-16, -22, 13, .14], [6, 6, 20, .13], [26, 29, 11, .14], [42, 54, 6, .11]]); mirror(h, c, [[74, 30, .06], [80, -8, .12], [68, -34, .16]], .11);  } }
];
/* 직원용 추가 얼굴 */
const STAFF_FACES = [
  { skin: '#ffdcc0', hair: '#b06f3e', eye: 'round', iris: '#a8642f', mouth: 'open', brow: '#8a5630', build(h, c) { h.add(cap(c, -.38)); fringe(h, c, [[-26, -46, 16, .14], [-4, -16, 23, .15], [22, 18, 22, .15], [40, 50, 13, .13]]); mirror(h, c, [[70, 46, .05], [84, 6, .13], [90, -30, .22], [72, -48, .3]], .16); for (const a of [180, 140, -140]) lock(h, c, [[a, 50, .06], [a, 5, .12], [a, -40, .2]], .2, { base: .8 }); } },
  { skin: '#ffd9bd', hair: '#5c3d33', eye: 'tall', iris: '#a5684a', mouth: 'smile', brow: '#54382f', build(h, c) { h.add(cap(c, -.42)); both(s => { lock(h, c, [[s * 4, 72, .05], [s * 28, 46, .13], [s * 56, 16, .11], [s * 72, -16, .1]], .17, { base: .5 }); lock(h, c, [[s * 66, 30, .06], [s * 72, -8, .11], [s * 60, -36, .16]], .08); }); h.add(sph(.24, c, 0, .6, -.12, 1.1, .92, 1), sweep([[0, .82, -.12], [.08, .9, -.12], [.17, .86, -.1]], .05, c, { flat: .8 }), rot(tor(.2, .045, '#6fc49f', 0, .46, -.08), 1.4), bow('#6fc49f', .1, .2, .5, .1, .5)); } },
  null,
  { skin: '#ffd6bc', hair: '#d24d3f', eye: 'lash', iris: '#b05a35', mouth: 'open', brow: '#a23a32', build(h, c) { h.add(cap(c, -.4)); fringe(h, c, [[20, -20, 24, .16, .18], [22, -48, 14, .15, .18], [28, 50, 17, .15]]); mirror(h, c, [[66, 36, .05], [72, -4, .1], [60, -28, .12]], .08); h.add(sweep([[-.2, .46, -.2], [-.5, .66, -.36], [-.74, .4, -.4], [-.66, .02, -.34], [-.84, -.2, -.26]], .23, c, { flat: .85, base: .45, fat: .45, seg: 11, from: new V(-.45, .25, -.3) }), bow('#5fd0cf', .14, -.24, .52, -.06, -.5)); } },
  null,
  { skin: '#ffd5b5', hair: '#6a4b3f', eye: 'round', iris: '#8d6249', mouth: 'smile', brow: '#584238', build(h, c) { h.add(cap(c, -.4)); [[-60, 50, -84, 46, .4], [60, 50, 84, 46, .4], [-20, 74, -34, 78, .46], [28, 74, 40, 74, .46], [180, 60, 180, 56, .4]].forEach(([a, b, d, e, l]) => lock(h, c, [[a, b, -.02], [(a + d) / 2, (b + e) / 2, l * .5], [d, e, l]], .17, { base: .95, fat: .15, flat: .8, seg: 6 })); fringe(h, c, [[-34, -48, 15, .13], [-10, -22, 21, .15], [16, 8, 24, .14], [36, 40, 16, .14]]); mirror(h, c, [[76, 34, .06], [82, 0, .1], [74, -22, .07]], .1); }, extra(h) { glasses(h, '#5d4a40', .13); } }
];

/* ── 옷 8종 ── hat(h)은 모자를 켰을 때만 붙는다. */
/* 중국에서 초록 모자는 놀림이 되므로 중국어판의 카페 베레모는 밤색이다. */
const BERET = $t.lang === 'zh' ? ['#b5713c', '#8a5228'] : ['#4f9a77', '#3d7f60'];
const chefHat = h => h.add(cyl(.36, .35, .2, '#ffffff', 0, .5, -.05), rot(tor(.355, .022, '#e9e2d6', 0, .415, -.05), Math.PI / 2), sph(.25, '#ffffff', -.2, .69, -.03), sph(.25, '#ffffff', .2, .69, -.03), sph(.25, '#ffffff', 0, .71, .13), sph(.25, '#ffffff', 0, .71, -.22), sph(.27, '#ffffff', 0, .8, -.04));
/* 모자가 머리카락을 누르는 자리. y 위쪽 머리카락을 (0, cy, cz) 둘레 반지름 r 안으로 모은다. */
chefHat.fit = { y: .41, r: .33, flat: .57 };
const knotTie = (p, c) => p.body.add(rot(tor(.17, .055, c, 0, .455, .02), 1.35), sph(.06, c, 0, .385, .235), ...[-1, 1].map(s => sweep([[0, .38, .24], [s * .05, .31, .3], [s * .1, .24, .33]], .055, c, { flat: .35, base: .4, fat: .6, end: .2, n: [0, .2, 1], seg: 5 })));
const backBow = (p, c, y = .08) => p.body.add(bow(c, .1, 0, y, -(rad(y) + .05), Math.PI));
G.OUTFITS = [
  { name: $t('제빵사'), desc: $t('갓 구운 빵 냄새가 나는 옷'), color: '#ffffff', build(p, sk) { torso(p, '#fffdf8'); sleeves(p, '#fffdf8', sk, true, .005, '#f0a24a'); legs(p, '#6f8fb5', '#8a5a3c', sk); drape(p, hug(.04, .42, .014), '#ffffff', 1.05, true, .12); both(s => buttons(p, '#f0a24a', 3, s * .3, .33, .095)); skirt(p, '#f3e6d0', .385, .17, '#f0a24a'); knotTie(p, '#e2584f'); backBow(p, '#f3e6d0', .03); }, hat: chefHat },
  { name: $t('사장님 정장'), desc: $t('중요한 계약이 있는 날'), color: '#37507e', build(p, sk) { torso(p, '#3a5488'); sleeves(p, '#3a5488', sk, true, 0, '#ffffff'); legs(p, '#2f4468', '#4a3028', sk); skirt(p, '#3a5488', .365, .11); drape(p, hug(.17, .46, .006), '#ffffff', .62, false); p.body.add(sweep([[0, .43, .215], [0, .33, .285], [0, .17, .335]], .062, '#e4574d', { flat: .35, base: .5, fat: .72, end: .1, n: [0, .3, 1] }), sph(.042, '#c9443b', 0, .415, .235, 1.1, .9, .8)); both(s => p.body.add(sweep([[s * .13, .47, .1], [s * .155, .36, .232], [s * .1, .24, .305], [s * .025, .13, .338]], .072, '#2c416b', { flat: .28, base: .5, fat: .45, from: new V(0, .2, 0) }))); buttons(p, '#ffd66b', 2, 0, .09, .09); on(p, box(.08, .035, .03, '#ffd66b', 0, 0, 0, .01), .62, .28, .01); collar(p, '#ffffff', .15); }, hat: h => h.add(lathe([[0, .82], [.36, .82], [.385, .79], [.35, .45], [0, .45]].reverse(), '#2d3f63', 0, 0, -.05), rot(sph(.56, '#2d3f63', 0, .44, -.05, 1.04, .06, 1), 0), cyl(.366, .362, .09, '#e4574d', 0, .51, -.05), rot(sweep([[.34, .52, .1], [.42, .68, .06], [.5, .8, -.02]], .06, '#ffd66b', { flat: .4, n: [1, 0, .5] }), 0)), fit: { y: .42, r: .33, flat: .6 } },
  { name: $t('카페 앞치마'), desc: $t('커피 향이 밴 초록 앞치마'), color: '#4f9a77', build(p, sk) { torso(p, '#fff6e6'); for (let i = 0; i < 4; i++) { const y = .05 + i * .1; p.body.add(rot(tor(rad(y) - .004, .02, '#c9805a', 0, y, 0), Math.PI / 2)); } sleeves(p, '#fff6e6', sk, false, 0, '#c9805a'); legs(p, '#5a4a42', '#3f302b', sk, true, '#fff6e6'); drape(p, hug(.05, .37, .02), '#4f9a77', 1.1, true); drape(p, [[.4, -.22], [.385, -.1], [.352, .06], [.336, .11]], '#4f9a77', 2.5, true); p.body.add(rot(tor(.335, .018, '#3d7f60', 0, .1, 0), Math.PI / 2)); backBow(p, '#3d7f60', .1); on(p, box(.2, .1, .03, '#3d7f60', 0, 0, 0, .025), 0, -.02, .05); on(p, group(sph(.05, '#fff6e6', 0, 0, 0, 1, .9, .4), rot(tor(.026, .01, '#fff6e6', .05, 0, 0), 0)), 0, .24, .03); both(s => p.body.add(sweep([[s * .15, .36, .24], [s * .16, .46, .1], [s * .1, .48, -.12]], .032, '#3d7f60', { flat: .4, base: 1, end: 1, from: new V(0, .2, 0) }))); }, hat: h => h.add(rot(sph(.45, BERET[0], .06, .43, -.03, 1.22, .48, 1.2), .06, 0, -.1), rot(tor(.44, .038, BERET[1], .01, .33, -.03), 1.63, 0), sweep([[.09, .62, -.04], [.1, .7, -.04], [.15, .75, -.03]], .035, BERET[1], { flat: 1, base: 1, end: .6 })), fit: { y: .3, r: .44, cz: -.02, flat: .48 } },
  { name: $t('뚝딱 멜빵'), desc: $t('무엇이든 고치는 작업복'), color: '#4d7fc0', build(p, sk) { torso(p, '#ffd25a'); sleeves(p, '#ffd25a', sk, false, 0, '#f0b93a'); legs(p, '#4d7fc0', '#b5713c', sk); [p.legL, p.legR].forEach(l => l.add(rot(tor(.128, .028, '#86b0e4', 0, -.255, 0), Math.PI / 2))); p.body.add(lathe([[0, -.045], [.262, -.045], [.328, .02], [.338, .1], [.33, .16], [.31, .165], [0, .1]], '#4d7fc0')); drape(p, hug(.1, .36, .022), '#4d7fc0', 1.15, true); on(p, box(.17, .11, .03, '#3e6aa5', 0, 0, 0, .025), 0, .25, .03); on(p, box(.03, .13, .03, '#ff7f5f', 0, 0, 0, .01), .1, .29, .045); both(s => { p.body.add(sweep([[s * .14, .35, .25], [s * .16, .46, .1], [s * .1, .475, -.17], [s * .06, .32, -.31], [s * .02, .14, -.355]], .036, '#4d7fc0', { flat: .4, base: 1, end: 1, from: new V(0, .2, 0) })); on(p, sph(.034, '#ffe9a8', 0, 0, 0, 1, 1, .6), s * .46, .345, .035); }); both(s => pocket(p, '#3e6aa5', s * 1.15, .07, .11, .1)); }, hat: h => { const g = new THREE.SphereGeometry(.53, 20, 9, 0, 6.3, 0, 1.35); h.add(at(G.mesh(g, '#ffc531'), 0, .14, -.03), sph(.6, '#ffc531', 0, .245, .05, 1, .05, 1.08), rot(tor(.525, .05, '#ffe08a', 0, .15, -.03, Math.PI - .5), 0, 1.571, .25)); }, fit: { y: .15, cy: .14, cz: -.03, r: .5 } },
  { name: $t('고운 한복'), desc: $t('명절에도, 개업날에도'), color: '#ff9db0', build(p, sk) { torso(p, '#fff3d6'); [[p.armL, -1], [p.armR, 1]].forEach(([a, s]) => { a.add(lathe([[0, -.29], [.13, -.31], [.155, -.27], [.14, -.14], [.09, .02], [.05, .08], [0, .09]], '#fff3d6'), rot(tor(.135, .032, '#e86a86', 0, -.29, 0), Math.PI / 2)); hand(a, s, sk); }); legs(p, '#ffffff', '#fffaf0', sk, true, '#e86a86'); skirt(p, '#f0708d', .49, .335, '#ffd66b', .035); drape(p, hug(.17, .47, .02), '#fff3d6', 6.28, false); p.body.add(rot(tor(.313, .02, '#e86a86', 0, .175, 0), Math.PI / 2), sweep([[-.13, .485, .12], [-.03, .41, .26], [.08, .3, .305]], .045, '#e86a86', { flat: .3, base: .8, end: .7, from: new V(0, .2, 0) }), sweep([[.13, .485, .12], [.05, .42, .25], [.0, .37, .275]], .045, '#e86a86', { flat: .3, base: .8, end: .7, from: new V(0, .2, 0) }), rot(sph(.06, '#8b5fb0', .09, .29, .315, 1.3, .7, .5), 0, 0, .5), sweep([[.09, .28, .325], [.07, .1, .37], [.1, -.14, .45]], .042, '#8b5fb0', { flat: .3, base: .7, fat: .7, end: .8, n: [0, .1, 1] }), sweep([[.1, .28, .32], [.15, .14, .35], [.17, -.02, .4]], .038, '#a57bc8', { flat: .3, base: .7, fat: .7, end: .8, n: [0, .1, 1] })); }, hat: h => h.add(rot(cyl(.19, .23, .1, '#3a3038', 0, .54, .02), .1), rot(tor(.2, .02, '#ffd66b', 0, .5, .015), Math.PI / 2 + .1), sph(.075, '#ffd66b', 0, .62, .03), sph(.055, '#e86a86', .13, .6, .05), sph(.055, '#5fb99b', -.13, .6, .05), ...[-1, 1].map(s => sweep([[s * .1, .55, -.12], [s * .16, .4, -.4], [s * .14, .12, -.56]], .045, '#e86a86', { flat: .3, base: .6, fat: .7, end: .7 }))) },
  { name: $t('포근 후드'), desc: $t('음악을 들으며 일하는 날'), color: '#7fd1c0', build(p, sk) { torso(p, '#7fd1c0'); sleeves(p, '#7fd1c0', sk, true, .02, '#5fb8a6'); legs(p, '#4b4f63', '#ffffff', sk, true, '#ff8a6b'); hood(p, '#7fd1c0', '#5fb8a6'); p.body.add(rot(tor(.3, .035, '#5fb8a6', 0, -.005, 0), Math.PI / 2)); drape(p, [[.345, .03], [.35, .08], [.34, .14], [.325, .18]], '#66bcaa', 1.25, true); const st = G.lp?.starry; on(p, st ? st(.075, '#fff6d8', 0, 0, 0, .04, .03) : sph(.07, '#fff6d8', 0, 0, 0, 1, 1, .4), .62, .27, .012); both(s => p.body.add(caps(.014, .1, '#ffffff', s * .06, .345, .268), sph(.024, '#ff8a6b', s * .06, .28, .302))); }, hat: h => { h.add(rot(tor(.585, .045, '#ff8a6b', 0, .02, 0, Math.PI)), rot(tor(.59, .03, '#ffe3d6', 0, .02, 0, 1.6), 0, 0, .77)); both(s => h.add(rot(cyl(.16, .18, .12, '#ff8a6b', s * .56, -.02, 0, 18), 0, 0, s * -1.57), rot(cyl(.13, .13, .14, '#ffe3d6', s * .53, -.02, 0), 0, 0, 1.57), rot(cyl(.09, .09, .13, '#ffd25a', s * .567, -.02, 0, 14), 0, 0, 1.57))); }, fit: { ear: .47, band: .525 } },
  { name: $t('노란 우비'), desc: $t('비 오는 날 배달도 거뜬'), color: '#ffd23f', build(p, sk) { torso(p, '#ffd23f'); sleeves(p, '#ffd23f', sk, true, .025, '#f0b41e'); legs(p, '#ffd23f', '#3f7fc4', sk, false); [p.legL, p.legR].forEach(l => l.add(cyl(.12, .12, .2, '#3f7fc4', 0, -.24, 0), rot(tor(.12, .025, '#8fc0f0', 0, -.15, 0), Math.PI / 2))); skirt(p, '#ffd23f', .435, .21, '#f0b41e', .02); hood(p, '#ffd23f', '#f0b41e'); drape(p, [[.44, -.19], [.352, -.02], [.342, .08], [.32, .22], [.262, .37], [.18, .47]], '#f0b41e', .13); for (let i = 0; i < 3; i++) on(p, rot(caps(.02, .05, '#ffffff', 0, 0, 0), 0, 0, 1.57), 0, .32 - i * .11, .03); both(s => pocket(p, '#ffc52a', s * .75, .06, .13, .1, '#f0b41e')); }, hat: h => h.add(at(G.mesh(new THREE.SphereGeometry(.58, 20, 9, 0, 6.3, 0, 1.36), '#ffd23f'), 0, .13, -.02), lathe([[.52, -.05], [.74, -.13], [.745, -.095], [.56, .015]], '#f7c62f', 0, .26, -.02), rot(tor(.577, .02, '#f0b41e', 0, .27, -.02), Math.PI / 2), sph(.05, '#f0b41e', 0, .71, -.02, 1, .6, 1)), fit: { y: .19, cy: .13, cz: -.02, r: .555 } },
  { name: $t('여름 휴가'), desc: $t('마음만은 바닷가 사장님'), color: '#ff7f5f', build(p, sk) { torso(p, '#fffaf0'); drape(p, hug(-.02, .45, .024, 6).map((q, i) => i ? q : [q[0] + .02, q[1]]), '#ff7f5f', 5.1, true, Math.PI); sleeves(p, '#ff7f5f', sk, false, .015, '#ffd34d'); legs(p, '#f7e7c6', '#c98d56', sk, false); [p.legL, p.legR].forEach(l => l.add(sph(.115, sk, 0, -.31, .05, 1, .65, 1.35), rot(tor(.1, .022, '#7a4f30', 0, -.29, .06), .5))); [.95, 1.6, 2.3, 3.1, 3.9, 4.6, 5.3].forEach((a, i) => { on(p, rot(flower(.06, ['#fff2c4', '#ffd34d', '#8fe0d0'][i % 3], '#ffffff'), 0, 0, i), a, i % 2 ? .1 : .27, .03); }); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; p.body.add(sph(.052, ['#ff9fc0', '#ffd34d', '#ffffff', '#b79be0'][i % 4], Math.sin(a) * .215, .43 - Math.cos(a) * .055, Math.cos(a) * .2 + .03, 1, .8, 1)); } }, hat: h => h.add(at(G.mesh(new THREE.SphereGeometry(.53, 20, 9, 0, 6.3, 0, 1.3), '#efcf8c'), 0, .16, -.02), lathe([[.48, .0], [.8, -.035], [.86, .0], [.83, .035], [.5, .045]], '#efcf8c', 0, .28, -.03), cyl(.51, .53, .1, '#ff7f5f', 0, .36, -.02), at(rot(flower(.12, '#ffffff', '#ffd34d'), -.2, .6), .3, .37, .43)), fit: { y: .265, cy: .16, cz: -.02, r: .495 } }
];
const STAFF_OUTFITS = [
  { build(p, sk) { torso(p, '#ffffff'); sleeves(p, '#ffffff', sk, true, 0, '#7db4e6'); legs(p, '#5a7fae', '#8a5a3c', sk); drape(p, hug(.06, .37, .02), '#7db4e6', 1.15, true); skirt(p, '#7db4e6', .41, .2, '#ffffff', .025); backBow(p, '#ffffff', .06); pocket(p, '#ff9a8a', .5, .02, .13, .1, '#ffffff'); knotTie(p, '#ff8f7a'); }, hat: chefHat },
  { build(p, sk) { torso(p, '#7dbb9e'); sleeves(p, '#7dbb9e', sk, true, .015, '#ffffff'); legs(p, '#fff', '#8a5a3c', sk); skirt(p, '#ffb9bd', .455, .3, '#ff9aa4', .03); drape(p, hug(.1, .46, .012), '#fff8ea', .34, false); buttons(p, '#e8a24d', 3, 0, .34, .1); collar(p, '#ffffff'); p.body.add(sweep([[-.17, .47, -.05], [-.08, .3, .3], [.3, .02, .16]], .028, '#8a5533', { flat: .4, base: 1, end: 1, from: new V(0, .2, 0) })); } },
  null,
  { build(p, sk) { torso(p, '#e84f7d'); sleeves(p, '#e84f7d', sk, true, .01, '#ffd66b'); legs(p, '#fff7ea', '#ef5b68', sk); skirt(p, '#e84f7d', .38, .1); drape(p, hug(.08, .46, .012), '#fffaf0', .5, false); collar(p, '#fffaf0'); p.body.add(rot(tor(.325, .032, '#5a3a4a', 0, .05, 0), 1.57)); on(p, box(.09, .07, .04, '#ffd66b', 0, 0, 0, .015), 0, .05, .02); on(p, flower(.06, '#ffd66b', '#ffffff'), .65, .31, .02); } },
  null,
  { build(p, sk) { torso(p, '#7f9fe0'); sleeves(p, '#ffffff', sk, true, 0, '#7f9fe0'); legs(p, '#8a6650', '#5a3a2c', sk); drape(p, hug(.24, .46, .01), '#ffffff', .6, false); collar(p, '#fff'); p.body.add(sweep([[0, .43, .22], [0, .33, .29], [0, .2, .33]], .05, '#3a5fc0', { flat: .35, base: .5, fat: .72, end: .1, n: [0, .3, 1] })); for (const y of [.03, .13]) p.body.add(rot(tor(rad(y), .016, '#6080c8', 0, y, 0), 1.57)); pocket(p, '#6888cc', .7, .24, .09, .08); } }
];

/* ── 움직임 ── */
function animate(p, faceSpec, face) {
  let t = Math.random() * 9, blink = 2, mood = null, moodT = 0, act = null, actT = 0, talk = 0;
  const show = st => { if (face) { const m = faceMat(faceSpec, st); if (face.material !== m) face.material = m; } if (p.lids) p.lids.forEach(e => e.scale.y = st === 'blink' ? .1 : st === 'happy' ? .45 : 1); };
  return {
    root: p.root, parts: p, height: 1.95,
    mood(m, s = 1.5) { mood = m; moodT = s; }, act(a, s = 1.4) { act = a; actT = s; }, talk(s) { talk = s; },
    update(dt, speed = 0) {
      t += dt * (speed > .1 ? 1 + speed * .9 : 1); blink -= dt; moodT -= dt; actT -= dt; talk -= dt; if (blink < -.12) blink = G.rand(1.6, 4.5); if (actT <= 0) act = null;
      show(talk > 0 && Math.sin(t * 24) > 0 ? 'talk' : moodT > 0 ? mood : blink < 0 ? 'blink' : 'open');
      const w = G.clamp(speed / 3, 0, 1), s = Math.sin(t * 3.2), b = Math.sin(t * 2.1);
      const L = G.damp(p.legL.rotation.x, s * .85 * w, 14, dt); p.legL.rotation.x = L; p.legR.rotation.x = -L;
      let aL = -s * .8 * w, aR = s * .8 * w, zL = -.42, zR = .42, hop = 0;
      if (act === 'wave') { aR = 0; zR = 2.55 + Math.sin(t * 13) * .3; } if (act === 'cheer') { zL = -2.6 + Math.sin(t * 12) * .15; zR = 2.6 - Math.sin(t * 12) * .15; hop = Math.abs(Math.sin(t * 7)) * .22; }
      if (act === 'think') { aR = -2; zR = -.35; } if (act === 'carry') { aL = aR = -1.35; zL = .12; zR = -.12; } if (act === 'drive') { aL = aR = -1.15; zL = -.2; zR = .2; } if (act === 'sad') { p.head.rotation.x = .3; }
      p.armL.rotation.x = G.damp(p.armL.rotation.x, aL, 14, dt); p.armR.rotation.x = G.damp(p.armR.rotation.x, aR, 14, dt); p.armL.rotation.z = G.damp(p.armL.rotation.z, zL, 14, dt); p.armR.rotation.z = G.damp(p.armR.rotation.z, zR, 14, dt);
      p.all.position.y = Math.abs(Math.cos(t * 3.2)) * .07 * w + hop; p.body.scale.set(1 - b * .008, 1 + b * .015, 1 - b * .008);
      p.head.rotation.z = Math.sin(t * 1.1) * .03 + s * .035 * w; if (act !== 'sad') p.head.rotation.x = G.damp(p.head.rotation.x, w * .07, 8, dt); p.all.rotation.z = -s * .035 * w;
    }
  };
}
const HY = .41;
/* 모자 아래 머리카락을 눌러 담아 모자 밖으로 뚫고 나오지 않게 한다. */
function press(hair, f) {
  if (!f) return; const cy = f.cy, cz = f.cz ?? -.05;
  mold(hair, v => {
    if (f.ear) { const lim = f.ear + 3 * Math.max(0, Math.abs(v.y + .015) - .17, Math.abs(v.z) - .17); if (Math.abs(v.x) > lim) v.x = Math.sign(v.x) * lim; if (v.y > .1 && Math.abs(v.z) < .16) { const q = Math.hypot(v.x, v.y); if (q > f.band) { v.x *= f.band / q; v.y *= f.band / q; } } }
    else {
      /* 모자 바로 아래는 비스듬히 눌러 선반처럼 튀어나오지 않게 한다. */
      const R1 = f.r + 2.2 * Math.max(0, f.y - v.y);
      if (cy === undefined) { const q = Math.hypot(v.x, v.z - cz); if (q > R1) { const k = R1 / q; v.x *= k; v.z = cz + (v.z - cz) * k; if (v.y > f.y) v.y = f.y - .01; } if (v.y > f.flat) v.y = f.flat; }
      else { const y = v.y - cy, z = v.z - cz, q = Math.hypot(v.x, y, z); if (q > R1) { const k = R1 / q; v.set(v.x * k, cy + y * k, cz + z * k); } }
    }
  });
}
function human(faceSpec, outfit, hat = true) {
  const p = rig(), hd = at(new THREE.Group(), 0, HY, 0); hd.scale.set(1.08, .97, 1);
  const skull = group(sph(R, faceSpec.skin, 0, 0, 0), ...(faceSpec.noseOf ? faceSpec.noseOf(faceSpec.skin) : [sph(.042, faceSpec.skin, 0, -.095, .507, 1.15, .85, .9)])), fit = moldOf(faceSpec); hd.add(skull);
  const hair = new THREE.Group(); faceSpec.build(hair, faceSpec.hair); if (!faceSpec.bald) hair.add(cap(faceSpec.hair, -1.72, 1.045, 1.36));
  if (hat && outfit.hat) { [...hair.children].forEach(o => { if (o.userData.top) hair.remove(o); const q = o.userData.low; if (o.userData.back && (outfit.fit || {}).ear) o.position.z = o.userData.back; if (q) { o.scale.setScalar(q[0]); o.position.set(0, q[1], q[2]); } }); press(hair, outfit.fit || outfit.hat.fit); outfit.hat(hd); }
  outfit.wear?.(hd, p); faceSpec.extra?.(hair, faceSpec.hair);
  mold(skull, fit); mold(hair, fit); hd.add(hair); p.head.add(hd);
  outfit.build(p, faceSpec.skin); p.body.add(cyl(.09, .1, .1, faceSpec.skin, 0, .5, 0));
  return finish(p, hd, faceSpec);
}
function finish(p, hd, spec) {
  mold(p.body, belly);
  [p.head, p.armL, p.armR, p.legL, p.legR].forEach(bake); bake(p.body);
  const face = new THREE.Mesh(faceGeoOf(spec), faceMat(spec, 'open')); face.position.copy(hd.position); face.scale.copy(hd.scale); p.head.add(face);
  return animate(p, spec, face);
}
/* 휴가지에서 산 기념품을 목에 두른다. id는 engine.js의 WEARS */
G.wear = (c, id) => {
  const b = c.parts?.body; if (!b || c.worn === id) return c; if (c.wornG) { b.remove(c.wornG); G.dispose(c.wornG); } c.worn = id; c.wornG = null; const g = new THREE.Group(), ring = (n, fn) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, f = Math.cos(a), y = .405 - f * .085, r = rad(y) + .07; fn(Math.sin(a) * r, y, f * r, i); } };
  if (id === 3) ring(15, (x, y, z, i) => g.add(sph(.064, ['#ff8fb0', '#ffd45e', '#ffffff'][i % 3], x, y, z, 1, .85, 1), sph(.024, '#ff9f3e', x * 1.17, y + .012, z * 1.17)));
  else if (id === 8) { g.add(rot(tor(.235, .085, '#e4574d', 0, .4, .02), 1.4)); for (let i = 0; i < 3; i++) g.add(box(.17, .1, .06, i % 2 ? '#fff6ea' : '#e4574d', .13, .27 - i * .1, .34 + i * .015, .03)); }
  else if (id === 13) { for (const s of [-1, 1]) g.add(sweep([[s * .2, .44, .05], [s * .15, .32, .28], [0, .16, .38]], .035, '#4f7fd8', { flat: .4, base: 1, end: 1 })); g.add(rot(cyl(.11, .11, .04, G.mat('#ffcf45', { metalness: .4, roughness: .35 }), 0, .1, .4, 18), 1.5), sph(.05, '#fff6cf', 0, .1, .43)); }
  if (g.children.length) { bake(g); b.add(g); c.wornG = g; } return c;
};
G.boss = a => { const q = a.x ? G.look(a) : null, c = human(q ? q.face : G.FACES[a.face], q ? q.outfit : G.OUTFITS[a.outfit], a.hat !== false); c.isBoss = true; return a.wear >= 0 ? G.wear(c, a.wear) : c; };

/* ── 동물 이웃 ── w·h는 머리 비율. 종마다 귀·볼·꼬리로 윤곽을 다르게 한다. */
const SPEC = {
  bear: { c: '#b9845a', m: '#f3dcb8', w: 1.16, h: .95, nose: '#5a3a2c', iris: '#7a4a2e' }, cat: { c: '#f5b566', m: '#fff4e0', w: 1.14, h: .92, nose: '#e88b86', mouth: 'cat', eye: 'cat', iris: '#5fae7a' }, rabbit: { c: '#fdeef2', m: '#ffffff', w: 1.04, h: .98, nose: '#f191a3', inner: '#ffb3c4', eye: 'tall', iris: '#d0607e' },
  dog: { c: '#ecd3ab', m: '#fffaf0', w: 1.1, h: .95, earC: '#a86c44', spot: '#c08a5e', nose: '#4a3630', iris: '#7a5233' }, duck: { c: '#ffefa8', beak: '#ff9f43', w: 1.03, h: .98, eye: 'tall', iris: '#5a7fc0' }, pig: { c: '#ffc3c8', m: '#ff9fab', w: 1.16, h: .93, snout: true, iris: '#a05568' }, frog: { c: '#97d678', m: '#e2f5bd', w: 1.2, h: .86, wide: true, noEyes: true },
  sheep: { c: '#fff9ee', skin: '#ecc9aa', w: 1.04, h: .97, eye: 'round', iris: '#8a6a9e' }, panda: { c: '#fffdf8', m: '#ffffff', w: 1.17, h: .93, earC: '#3b3438', nose: '#3b3438', patch: '#3b3438', limb: '#3b3438', iris: '#6a5a60' }, fox: { c: '#f08d4c', m: '#fff6e8', w: 1.1, h: .92, nose: '#3f2f2b', limb: '#6a4336', eye: 'fox', iris: '#c98a2e' }, mouse: { c: '#c5c3d8', m: '#f5f2fa', w: 1.06, h: .95, nose: '#f191a3', inner: '#ffc0cf', eye: 'round', iris: '#6a5f9a' }
};
G.SPECIES = Object.keys(SPEC);
/* 뾰족귀: 바깥 귀 위에 속귀를 살짝 얹는다. */
const pointy = (h, c, inner, yaw, len, r, tip) => both(s => { const a = spot(s * yaw, 48, -.12), b = spot(s * (yaw + 3), 53, len * .55), e = spot(s * (yaw + 2), 58, len); h.add(sweep([a, b, e], r, c, { flat: .5, base: 1, fat: .02, n: [s * .25, .1, 1], seg: 6 })); h.add(sweep([a, b, e].map(p => p.clone().multiplyScalar(.93).add(new V(0, .01, r * .37))), r * .62, inner, { flat: .4, base: 1, fat: .02, n: [s * .25, .1, 1], seg: 5 })); if (tip) h.add(sweep([b.clone().lerp(e, .28), b.clone().lerp(e, .7), e.clone().multiplyScalar(1.02)], r * .66, tip, { flat: .56, base: 1, fat: .02, n: [s * .25, .1, 1], seg: 4 })); });
const EARS = {
  bear(h, q) { both(s => h.add(sph(.175, q.c, s * .36, .4, -.02, 1, 1, .7), sph(.105, q.m, s * .36, .4, .085, 1, 1, .45))); lock(h, q.c, [[0, 62, .02], [6, 72, .12], [-14, 78, .2]], .09, { base: .8 }); },
  cat(h, q) { pointy(h, q.c, '#ffc2b8', 36, .52, .19); const d = '#d98f42'; [[0, .05], [-15, .04], [15, .04]].forEach(([a, r]) => lock(h, d, [[a, 32, .0], [a * .9, 48, .015], [a * .7, 64, .0]], r, { flat: .5, base: .3 })); mirror(h, q.c, [[62, -16, -.02], [78, -24, .1], [88, -22, .27]], .12, { base: .9, fat: .1 }); mirror(h, d, [[84, 6, -.01], [96, 4, .02], [110, 6, 0]], .045, { base: .3 }); },
  rabbit(h, q) { [[-1, [[-.17, .4, -.03], [-.24, .7, -.05], [-.27, .97, -.03]]], [1, [[.17, .4, -.03], [.25, .7, -.05], [.36, .87, .02], [.5, .77, .1]]]].forEach(([s, pts]) => { h.add(sweep(pts, .135, q.c, { flat: .55, base: .7, fat: .55, n: [s * -.2, .25, 1], seg: 10 }), sweep(pts.map(p => [p[0], p[1] + .01, p[2] + .058]), .078, q.inner, { flat: .4, base: .5, fat: .55, n: [s * -.2, .25, 1], seg: 9 })); }); fringe(h, '#ffffff', [[-10, -16, 34, .1], [8, 10, 30, .1]], 66); mirror(h, '#ffffff', [[60, -22, -.02], [72, -30, .1], [80, -28, .2]], .1, { base: .9, fat: .1 }); },
  dog(h, q) { both(s => h.add(sweep([[s * .3, .4, -.04], [s * .56, .3, .02], [s * .66, .02, .04], [s * .6, -.22, .06]], .17, q.earC, { flat: .42, base: .55, fat: .7, end: .3, seg: 9 }))); fringe(h, q.c, [[-8, -14, 38, .1], [8, 6, 34, .1]], 70); },
  duck(h, q) { [[0, .34, .11], [-16, .24, .085], [18, .22, .08]].forEach(([a, l, r]) => lock(h, q.c, [[180, 86, -.03], [a * 2, 84, l * .7], [a, 70, l + .12]], r, { base: .8, flat: .8 })); mirror(h, q.c, [[80, -14, -.02], [94, -20, .06], [112, -16, .16]], .1, { base: .8, fat: .15 }); },
  pig(h, q) { both(s => { h.add(sweep([[s * .22, .4, .02], [s * .36, .6, .1], [s * .42, .5, .3]], .16, q.c, { flat: .4, base: .9, fat: .1, n: [s * .2, .5, 1], seg: 7 }), sweep([[s * .24, .43, .09], [s * .36, .58, .155], [s * .41, .5, .31]], .095, q.m, { flat: .35, base: .9, fat: .1, n: [s * .2, .5, 1], seg: 6 })); }); },
  frog(h, q) { both(s => h.add(sph(.2, q.c, s * .27, .4, .12, 1, 1, .95))); lock(h, shade(q.c, .86), [[180, 60, 0], [180, 85, .02], [0, 72, 0]], .08, { flat: .4 }); mirror(h, '#ffa08e', [[50, -14, -.02], [55, -15, .0], [60, -14, -.02]], .06, { flat: .3, base: .8, end: .8 }); },
  sheep(h, q) { for (let i = 0; i < 20; i++) { const y = 1 - (i + .5) / 20 * 1.2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + .3, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .3 && y < .5) continue; h.add(sph(.175, q.c, x * .49, y * .49 + .03, z * .47 - .03)); } [[-26, 36], [0, 42], [26, 36]].forEach(([a, e]) => { const p = spot(a, e, .04); h.add(sph(.13, q.c, p.x, p.y, p.z)); }); both(s => { h.add(sweep([[s * .5, .14, -.02], [s * .66, .1, .02], [s * .78, -.04, .06]], .1, q.skin, { flat: .5, base: .7, fat: .5, n: [0, .5, 1] })); h.add(sweep([[s * .4, .36, -.04], [s * .62, .42, -.12], [s * .74, .24, -.08], [s * .66, .1, .08], [s * .78, .06, .2]], .085, '#d9b98a', { flat: .9, base: 1, fat: .05, seg: 10, from: new V(s * .6, .26, -.02) })); }); },
  panda(h, q) { both(s => h.add(sph(.175, q.earC, s * .37, .4, -.03, 1, 1, .7), sph(.1, '#6a5f66', s * .37, .4, .075, 1, 1, .4))); lock(h, q.c, [[0, 64, .02], [8, 74, .12], [-12, 80, .2]], .085, { base: .8 }); },
  fox(h, q) { pointy(h, q.c, q.m, 34, .66, .21, '#5a3a30'); mirror(h, q.m, [[54, -18, -.03], [72, -26, .1], [84, -24, .34]], .16, { base: .9, fat: .12 }); mirror(h, q.m, [[60, -34, -.03], [74, -42, .06], [84, -44, .2]], .11, { base: .9, fat: .12 }); fringe(h, q.c, [[0, 12, 34, .11], [-4, -14, 38, .1]], 66); },
  mouse(h, q) { both(s => h.add(sph(.28, q.c, s * .46, .38, -.06, 1, 1, .34), sph(.2, q.inner, s * .46, .38, .02, 1, 1, .24))); fringe(h, q.c, [[0, 12, 40, .09], [-4, -12, 44, .08]], 70); mirror(h, q.c, [[62, -20, -.02], [76, -26, .06], [84, -24, .16]], .09, { base: .9, fat: .1 }); }
};
const TAILS = {
  cat: (b, q) => b.add(sweep([[0, .0, -.28], [.05, .0, -.52], [.14, .2, -.66], [.1, .45, -.62], [.2, .56, -.6]], .075, q.c, { flat: 1, base: 1, fat: .8, end: .6, seg: 12 }), sph(.055, q.m, .2, .56, -.6)),
  fox: (b, q) => b.add(sweep([[0, .02, -.26], [.1, -.02, -.52], [.18, .2, -.76], [.12, .44, -.8]], .2, q.c, { flat: .9, base: .3, fat: .55, end: .55, seg: 11, from: new V(.1, .3, -.4) }), sweep([[.17, .28, -.79], [.13, .44, -.8], [.05, .62, -.74]], .165, q.m, { flat: .9, base: .82, fat: .1, seg: 6, from: new V(.1, .3, -.4) })),
  mouse: (b, q) => b.add(sweep([[0, .0, -.28], [-.08, -.12, -.5], [-.2, -.05, -.66], [-.16, .12, -.72]], .035, '#f0a9b8', { flat: 1, base: 1, fat: .1, end: .3, seg: 10 })),
  dog: (b, q) => b.add(sweep([[0, .04, -.27], [0, .12, -.46], [.03, .3, -.52], [.07, .4, -.42]], .075, q.c, { flat: .9, base: .7, fat: .5, end: .3 }), sph(.045, '#fffaf0', .07, .4, -.42)),
  pig: (b, q) => b.add(sweep([[0, .06, -.31], [.05, .1, -.38], [.02, .16, -.4], [-.04, .12, -.42], [0, .06, -.46], [.05, .08, -.48]], .028, q.m, { flat: 1, base: 1, end: .5, seg: 12, n: [0, 0, 1] })),
  duck: (b, q) => b.add(sweep([[0, .0, -.27], [0, .06, -.42], [0, .2, -.5]], .12, q.c, { flat: .5, base: .9, fat: .2 }))
};
for (const k of ['bear', 'rabbit', 'panda', 'sheep']) TAILS[k] = (b, q) => b.add(sph(k === 'rabbit' ? .13 : .1, q.earC || (k === 'bear' ? q.c : '#ffffff'), 0, .03, -.37));
function animal(sp, { shirt = '#6fb6d9', pants = '#5b6b8a', dress = false, coat = null, goggles = false, bow: ribbon = null, scale = 1, eye, wear = null } = {}) {
  const q = SPEC[sp], p = rig(), skin = q.skin || q.c, limb = q.limb || skin, hd = at(new THREE.Group(), 0, HY, 0); hd.scale.set(q.w, q.h, 1);
  const spec = { skin, eye: eye || q.eye || 'round', iris: q.iris, mouth: q.mouth || 'smile', mouthY: q.m ? .8 : .74, noMouth: !!q.beak || !!q.snout, patch: q.patch, noEyes: q.noEyes, gap: q.patch ? 98 : 106, eyeY: .43, spot: q.spot };
  const h = new THREE.Group(); h.add(sph(R, skin));
  if (q.snout) { h.add(rot(cyl(.16, .175, .12, q.m, 0, -.1, .5), 1.5), rot(tor(.155, .025, shade(q.m, 1.06), 0, -.096, .56), -.07)); both(s => h.add(sph(.034, '#b8566a', s * .06, -.095, .57, .8, 1.25, .5))); }
  else if (q.m) { if (q.wide) h.add(sph(.3, q.m, 0, -.2, .24, 1.45, .74, .9)); else h.add(sph(.135, q.m, -.075, -.2, .42, 1.12, .8, .78), sph(.135, q.m, .075, -.2, .42, 1.12, .8, .78), sph(.12, q.m, 0, -.25, .395, 1.2, .8, .8)); if (q.nose) h.add(sph(.055, q.nose, 0, -.122, .53, 1.35, .85, .75), sph(.015, '#ffffff', -.02, -.102, .566, 1.3, .8, .6)); }
  if (sp === 'frog') both(s => h.add(sph(.014, '#5c9a4c', s * .05, -.03, .525)));
  if (q.beak) h.add(sweep([[0, -.09, .42], [0, -.1, .56], [0, -.045, .7]], .2, q.beak, { flat: .42, base: .8, fat: .5, end: .55, n: [0, 1, .15], seg: 7, sides: 10 }), sweep([[0, -.15, .42], [0, -.18, .54], [0, -.16, .62]], .15, shade(q.beak, .86), { flat: .3, base: .9, fat: .4, end: .5, n: [0, 1, .1], seg: 5, sides: 10 }), ...[-1, 1].map(s => sph(.013, '#c46f22', s * .05, -.03, .565)));
  EARS[sp](h, q); mold(h, jowl); hd.add(h);
  if (ribbon) hd.add(bow(ribbon, .13, .27, sp === 'rabbit' ? .4 : .47, .2, .35));
  if (goggles && q.noEyes) p.body.add(rot(tor(.2, .034, '#8a5a3c', 0, .44, .03), 1.2), ...[-1, 1].flatMap(s => [rot(cyl(.095, .095, .08, '#e0a94c', s * .1, .345, .29), 1.3), rot(cyl(.07, .07, .095, '#9bdcff', s * .1, .347, .295), 1.3)]));
  else if (goggles) { hd.add(rot(tor(.496, .034, '#8a5a3c', 0, .145, -.05), 1.2)); both(s => hd.add(rot(cyl(.135, .135, .1, '#e0a94c', s * .15, .41, .33), .75), rot(cyl(.1, .1, .12, '#9bdcff', s * .15, .42, .34), .75), rot(sph(.025, '#ffffff', s * .15 - .035, .47, .37, 1.4, .6, .8), .75))); }
  /* 개구리 눈은 툭 튀어나온 입체 눈이라 깜빡일 때 납작해진다. */
  if (q.noEyes) p.lids = [-1, 1].map(s => { const e = at(new THREE.Group(), s * .285, .425, .27); e.userData.live = true; e.add(sph(.115, '#fffdf4', 0, 0, 0, 1, 1.06, .62), sph(.07, INK, 0, -.005, .048, 1, 1.18, .5), sph(.022, '#ffffff', -.022, .035, .083, 1, 1, .5)); hd.add(e); return e; });
  wear?.(hd, p); p.head.add(hd);
  const main = coat || shirt; torso(p, main); sleeves(p, main, limb, !!coat || !dress, 0, coat ? shade(coat, .84) : dress ? '#ffffff' : null);
  if (dress) { skirt(p, shirt, .44, .27, '#ffffff', .03); legs(p, limb, limb, limb, false, false); collar(p, '#ffffff'); buttons(p, '#ffffff', 2, 0, .33, .1); } else legs(p, pants, q.limb ? limb : '#8a5a3c', limb);
  if (coat) { skirt(p, coat, .42, .24, shade(coat, .84)); drape(p, hug(.08, .46, .01), shirt, .5, false); both(s => p.body.add(sweep([[s * .14, .47, .1], [s * .17, .34, .245], [s * .1, .18, .315], [s * .075, .06, .335]], .06, shade(coat, .84), { flat: .3, base: .6, fat: .4, end: .3, from: new V(0, .2, 0) }))); pocket(p, shade(coat, .92), .85, .06, .12, .09, shade(coat, .8)); }
  else if (!dress) { const y = .14; p.body.add(rot(tor(rad(y), .028, '#ffffff', 0, y, 0), 1.57), rot(tor(rad(.0) + .01, .026, shade(shirt, .84), 0, 0, 0), 1.57), rot(tor(.17, .035, shade(shirt, .84), 0, .46, .01), 1.45)); }
  if (TAILS[sp]) { const b = new THREE.Group(); TAILS[sp](b, q); b.position.z = coat || dress ? -.07 : -.01; if (coat || dress) b.position.y = .03; p.body.add(b); }
  const c = finish(p, hd, spec); c.root.scale.setScalar(scale); return c;
}
G.animal = animal;
/* 단골 외우기(js/play/regular.js)의 손님: 있던 모자·안경을 사람과 동물에게 자유롭게 씌운다. 원래 인물의 모습에는 영향이 없다.
   look: { sp 동물 이름 또는 face 얼굴 번호, outfit 옷 번호, hat 모자 이름, specs 안경 색, shades 선글라스 색, scarf 목도리 색, 그 밖은 animal의 옷 설정 } */
const HAT = { chef: 0, top: 1, beret: 2, helmet: 3, crown: 4, phones: 5, rain: 6, straw: 7 };
const eyewear = (h, c, lens, animalFace) => { const gx = animalFace ? .205 : .182, y = animalFace ? .01 : -.03, w = .142; both(s => { h.add(rot(tor(w, .026, c, s * gx, y, .505), .02, s * .36)); if (lens) h.add(rot(sph(w * .96, lens, s * gx, y, .497, 1, 1, .16), .02, s * .36)); h.add(sweep([[s * (gx + .13), y + .01, .44], [s * .48, y + .03, .27], [s * .55, y + .02, .04]], .024, c, { flat: 1, base: 1, end: .8, sides: 5, seg: 4 })); }); h.add(tor(.05, .02, c, 0, y + .005, .555, Math.PI)); };
G.guest = ({ sp, face = 0, outfit = 0, hat, specs, shades, scarf, ...rest }) => {
  const o = G.OUTFITS[HAT[hat]], wear = (h, p) => {
    if (specs) eyewear(h, specs, null, !!sp); if (shades) eyewear(h, shades, '#2f3340', !!sp);
    if (scarf) p.body.add(rot(tor(.2, .075, scarf, 0, .455, .02), 1.45), sweep([[.12, .43, .22], [.15, .28, .34], [.13, .1, .36]], .085, scarf, { flat: .4, base: .8, fat: .6, end: .8, n: [.2, .2, 1], seg: 5 }));
    /* 동물은 귀와 털이 있어 모자를 조금 크게, 조금 높게 얹는다. */
    if (sp && o) { const g = new THREE.Group(); o.hat(g); const k = sp === 'sheep' ? 1.2 : hat === 'phones' ? 1.02 : 1.06; g.scale.setScalar(k); g.position.y = hat === 'phones' ? 0 : .03; h.add(g); }
  };
  if (sp) return animal(sp, { ...rest, wear });
  return human(G.FACES[face], { ...G.OUTFITS[outfit], hat: o?.hat, fit: o?.fit, wear }, !!o);
};
G.randomGuest = () => animal(G.pick(G.SPECIES.filter(x => x !== 'panda')), { shirt: G.pick(['#6fb6d9', '#f08a7a', '#ffcf5e', '#8dc48a', '#b79be0', '#ff9fbc', '#5fc0b5']), pants: G.pick(['#5b6b8a', '#7a5a48', '#4f7a68']), dress: Math.random() > .55, bow: Math.random() > .7 ? '#ff7f9f' : null });

/* ── 컴보이64 ── */
function robot() {
  const p = rig(), hd = at(new THREE.Group(), 0, HY, 0), T = '#45bfd0', W = '#fff6e6', D = '#454a5c', O = '#e0a146';
  hd.add(box(1.05, .8, .74, T, 0, 0, 0, .2), box(.94, .68, .7, W, 0, 0, .06, .16), box(.8, .54, .06, '#1d2a3a', 0, 0, .4, .08), cyl(.03, .03, .22, D, 0, .5, 0), sph(.1, G.mat('#7ff0ff', { emissive: '#4fe0ff', emissiveIntensity: .9 }), 0, .66, 0)); both(s => hd.add(rot(cyl(.13, .13, .1, O, s * .56, 0, 0), 0, 0, 1.57)));
  p.head.add(hd); p.body.add(box(.6, .52, .46, T, 0, .2, 0, .14), box(.42, .36, .06, W, 0, .2, .23, .04), box(.62, .07, .48, '#9a78d0', 0, .1, 0, .02), sph(.05, '#7ab85a', -.04, .28, .27, 1.2, .7, .4), sph(.05, '#7ab85a', .05, .3, .27, 1.2, .7, .4));
  [p.armL, p.armR].forEach(a => a.add(caps(.06, .1, D, 0, -.06, 0), caps(.11, .1, T, 0, -.22, 0), sph(.09, D, 0, -.38, 0))); [p.legL, p.legR].forEach(l => l.add(cyl(.07, .07, .2, D, 0, -.1, 0), sph(.17, T, 0, -.3, .04, 1, .75, 1.3)));
  const f = { ink: '#7ff0ff', eye: 'smile', mouth: 'smile', lip: '#7ff0ff', noBlush: true, skin: '#1d2a3a', gap: 76, mouthY: .72 };
  [p.head, p.armL, p.armR, p.legL, p.legR].forEach(bake); bake(p.body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.74, .52), faceMat(f, 'open')); face.geometry.userData.shared = true; face.position.set(0, HY + .01, .437); p.head.add(face);
  return animate(p, f, face);
}
/* 새 동료 열 명은 동물 이웃이다. 호두는 진짜 강아지라서 펫 모델을 쓴다. */
const CREW = { 6: ['rabbit', { shirt: '#c98d6b', dress: true, bow: '#7a4632' }], 7: ['dog', { shirt: '#4f9fd6', pants: '#33507a', scale: .95 }], 8: ['bear', { shirt: '#e0803f', pants: '#4a5f7d', scale: 1.08 }], 9: ['cat', { coat: '#5b5f8f', shirt: '#ffcf45', pants: '#3d4163' }], 11: ['duck', { shirt: '#ffffff', pants: '#39507a', scale: .92 }], 12: ['sheep', { coat: '#8fcab8', shirt: '#ffffff', pants: '#6a8f86' }], 13: ['fox', { coat: '#2f5d8a', shirt: '#ff8f6b', pants: '#263f5e' }], 14: ['frog', { shirt: '#d9695a', pants: '#54627a', goggles: true }], 15: ['mouse', { coat: '#ffffff', shirt: '#7dbb9e', pants: '#7a86a0', goggles: true, scale: .95 }] };
const dogCrew = () => { const p = G.pet(0), root = new THREE.Group(); p.root.scale.setScalar(1.75); root.add(p.root); return { root, height: 1.4, mood() {}, talk() {}, act() { p.joy(1.2); }, update: (dt, sp) => p.update(dt, sp) }; };
G.staff = id => {
  if (id >= 16) { const i = id - 16, W = ['#6fb6d9', '#f08a7a', '#ffcf5e', '#8dc48a', '#b79be0', '#ff9fbc', '#5fc0b5', '#e0803f'], P = ['#5b6b8a', '#7a5a48', '#4f7a68', '#54476e'], sp = G.SPECIES.filter(x => x !== 'panda'); return animal(sp[i % sp.length], { shirt: W[(i * 3 + Math.floor(i / 8)) % 8], pants: P[(i + Math.floor(i / 10)) % 4], coat: i % 3 === 1 ? W[(i * 5 + 2) % 8] : undefined, dress: i % 4 === 2, bow: i % 5 === 0 ? '#ff7f9f' : null, goggles: i % 7 === 3, scale: .94 + i % 4 * .04 }); }
  if (id === 10) return dogCrew(); if (CREW[id]) return animal(...CREW[id]);
  if (id === 2) return animal('panda', { coat: '#c3a8ec', shirt: '#6f9a72', pants: '#5a8a6c', goggles: true });
  if (id === 4) return robot();
  const c = human(STAFF_FACES[id], STAFF_OUTFITS[id]);
  if (id === 0) { const b = bake(group(cyl(.2, .15, .14, '#b9834f', 0, 0, .12), sph(.11, '#e0a05a', -.07, .1, .12, 1.4, .7, .8), sph(.1, '#eab671', .08, .1, .15, 1, .8, 1))); b.rotation.x = .2; c.parts.holdL.add(b); }
  if (id === 1) c.parts.holdL.add(rot(box(.2, .26, .06, '#7a4632', 0, 0, .1, .02), .3)); if (id === 3) c.parts.holdR.add(bake(group(rot(cyl(.06, .15, .26, '#fff', 0, 0, .18), -1.57), rot(cyl(.155, .155, .03, '#e8453c', 0, 0, .31), 1.57)))); if (id === 5) c.parts.holdR.add(rot(box(.16, .22, .04, '#4b6b7c', 0, 0, .1, .02), .3));
  return c;
};

/* ── 펫 8종 ── 머리를 크게, 앞가슴은 도톰하게 */
const eyes = (g, y, z, gap = .1, r = .04) => both(s => g.add(sph(r, '#2f2622', s * gap, y, z, 1, 1.22, .6), sph(r * .4, '#ffffff', s * gap - r * .28, y + r * .5, z + r * .47), sph(r * .2, '#ffffff', s * gap + r * .35, y - r * .5, z + r * .5)));
const blushes = (g, x, y, z, c = '#ffab9a') => both(s => g.add(rot(sph(.032, c, s * x, y, z, 1.15, .7, .35), 0, s * .6)));
const fine = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = G.mesh(new THREE.SphereGeometry(r, 16, 11), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
const paws = (g, c, foot = c, w = .115) => both(s => g.add(sph(.072, c, s * w, .1, .13, .9, 1.2, .9), sph(.07, foot, s * w, .045, .16, 1.02, .68, 1.25), sph(.085, c, s * (w + .015), .11, -.13, .9, 1.1, 1.1), sph(.07, foot, s * (w + .02), .045, -.1, 1.05, .68, 1.3)));
const petEar = (h, c, inner, x, y, len, r, lean = .1) => both(s => { const a = [s * x, y, -.01], b = [s * (x + lean * .6), y + len * .55, 0], e = [s * (x + lean), y + len, .01]; h.add(sweep([a, b, e], r, c, { flat: .5, base: 1, fat: .02, n: [s * .3, .1, 1], seg: 5 }), sweep([a, b, e].map(p => [p[0] * .98, p[1] - .015, p[2] + r * .36]), r * .6, inner, { flat: .4, base: 1, fat: .02, n: [s * .3, .1, 1], seg: 4 })); });
G.PETS = [
  { name: $t('시바 "콩이"'), desc: $t('꼬리로 말해요'), build(g, t) { const c = '#ee9f52', w = '#fff6e6'; paws(g, c, w); g.add(fine(.2, c, 0, .25, -.02, 1, .92, 1.25), fine(.145, w, 0, .235, .115, .95, 1.05, .9), rot(tor(.13, .026, '#5fb8d0', 0, .345, .1), 1.15), sph(.03, '#ffd34d', 0, .285, .23)); const h = at(group(fine(.245, c, 0, 0, 0, 1.12, .93, .95), sph(.1, w, -.075, -.075, .15, 1.15, .85, .85), sph(.1, w, .075, -.075, .15, 1.15, .85, .85), sph(.085, w, 0, -.08, .195, 1.1, .8, .8), sph(.034, '#3a2c28', 0, -.03, .258, 1.25, .85, .8), sph(.03, '#ff8f8f', 0, -.12, .25, .9, 1, .5)), 0, .5, .13); eyes(h, .025, .213, .115); petEar(h, c, w, .15, .14, .2, .095); both(s => h.add(sph(.03, w, s * .1, .115, .19, 1.2, .8, .5), sweep([[s * .19, -.08, .08], [s * .27, -.11, .04], [s * .32, -.09, 0]], .06, w, { base: .9, fat: .1 }))); t.add(sweep([[0, 0, .02], [0, .14, -.08], [0, .26, .0], [0, .22, .11], [0, .13, .09]], .085, c, { flat: .95, base: .6, fat: .5, end: .6, seg: 11, n: [1, 0, 0] }), sph(.05, w, 0, .135, .09)); at(t, 0, .33, -.24); return h; } },
  { name: $t('고양이 "나비"'), desc: $t('도도하지만 다정해요'), build(g, t) { const c = '#8a8aa6', w = '#ffffff', d = '#65657f'; paws(g, c, w, .1); g.add(fine(.185, c, 0, .24, -.03, 1, .95, 1.28), fine(.125, w, 0, .235, .115, .95, 1.1, .9), rot(tor(.12, .024, '#ff7f8f', 0, .335, .09), 1.15), sph(.032, '#ffd34d', 0, .28, .21)); const h = at(group(fine(.245, c, 0, 0, 0, 1.17, .9, .93), sph(.075, w, -.05, -.075, .195, 1.15, .85, .75), sph(.075, w, .05, -.075, .195, 1.15, .85, .75), sph(.022, '#ff9aa5', 0, -.04, .252, 1.3, .9, .8)), 0, .49, .13); eyes(h, .025, .213, .118, .043); petEar(h, c, '#ffb8c0', .165, .12, .2, .1, .04); [0, -.075, .075].forEach(x => h.add(sweep([[x, .13, .185], [x * .95, .19, .125], [x * .8, .225, .03]], x ? .018 : .022, d, { flat: .6, base: .4 }))); both(s => { [0, 1].forEach(k => h.add(sweep([[s * .1, -.065 - k * .025, .235], [s * .22, -.05 - k * .045, .215], [s * .33, -.02 - k * .07, .16]], .007, w, { flat: 1, base: 1, end: .4, sides: 4, seg: 4 }))); h.add(sweep([[s * .22, -.07, .06], [s * .29, -.1, .03], [s * .34, -.08, 0]], .055, c, { base: .9, fat: .1 })); }); t.add(sweep([[0, 0, 0], [.03, .06, -.16], [-.03, .24, -.2], [.02, .42, -.14], [.06, .47, -.06]], .042, c, { flat: 1, base: 1, fat: .8, end: .8, seg: 12, n: [1, 0, 0] }), sph(.046, w, .06, .47, -.055)); at(t, 0, .27, -.24); return h; } },
  { name: $t('토끼 "솜이"'), desc: $t('깡충깡충 앞장서요'), hop: 1.8, build(g, t) { const c = '#fff4ee', p = '#ffb0c2'; both(s => g.add(sph(.06, c, s * .085, .055, .17, 1, .75, 1.2), sph(.12, c, s * .13, .14, -.07, .75, 1, 1.15), sph(.065, c, s * .14, .04, .02, .9, .6, 1.9))); g.add(fine(.2, c, 0, .24, -.03, 1, 1, 1.05), sph(.1, '#ffffff', 0, .31, .13, 1.25, .85, .9)); const h = at(group(fine(.225, c, 0, 0, 0, 1.08, .95, .95), sph(.062, '#ffffff', -.04, -.065, .185, 1.1, .85, .7), sph(.062, '#ffffff', .04, -.065, .185, 1.1, .85, .7), sph(.02, '#f0869c', 0, -.035, .235, 1.3, .9, .8)), 0, .49, .1); eyes(h, .025, .195, .108); blushes(h, .17, -.045, .155, p); [[-1, [[-.085, .16, -.02], [-.12, .36, -.05], [-.13, .55, -.06]]], [1, [[.085, .16, -.02], [.13, .36, -.04], [.2, .46, .02], [.27, .4, .06]]]].forEach(([s, q]) => h.add(sweep(q, .07, c, { flat: .55, base: .75, fat: .55, end: .15, n: [0, .2, 1], seg: 9 }), sweep(q.map(a => [a[0], a[1], a[2] + .031]), .04, p, { flat: .4, base: .6, fat: .55, n: [0, .2, 1], seg: 8 }))); h.add(bow('#7fc8e8', .05, .1, .19, .1, .3)); t.add(sph(.095, '#ffffff'), sph(.055, '#ffffff', .03, .06, -.02)); at(t, 0, .22, -.25); return h; } },
  { name: $t('병아리 "삐약"'), desc: $t('뒤뚱뒤뚱 따라와요'), build(g, t) { const c = '#ffdb58', o = '#ff9838'; both(s => { g.add(cyl(.018, .018, .08, o, s * .08, .07, 0)); [-.5, 0, .5].forEach(k => g.add(rot(caps(.017, .05, o, s * .08 + Math.sin(k) * .045, .02, .02 + Math.cos(k) * .045), 1.57, 0, -k))); g.add(sweep([[s * .17, .34, .03], [s * .25, .24, 0], [s * .27, .16, -.08], [s * .32, .16, -.14]], .1, '#ffc93a', { flat: .4, base: .5, fat: .45, from: new V(0, .25, 0) })); }); g.add(fine(.215, c, 0, .26, 0, 1.03, .93, 1), sph(.15, '#fff0b0', 0, .24, .1, 1, 1, .85)); const h = at(group(fine(.21, c, 0, 0, 0, 1.06, .96, 1), sweep([[0, -.025, .17], [0, -.03, .24], [0, -.045, .29]], .055, o, { flat: .6, base: 1, fat: .05, n: [0, 1, .2], seg: 4 }), sweep([[0, .18, 0], [-.01, .29, -.02], [-.07, .34, .02]], .045, c, { flat: .7, base: .8 }), sweep([[0, .18, 0], [.05, .27, -.01], [.12, .28, .03]], .04, c, { flat: .7, base: .8 })), 0, .5, .04); eyes(h, .03, .187, .1); blushes(h, .155, -.035, .15, '#ff9f70'); t.add(sweep([[0, 0, .04], [0, .04, -.06], [0, .13, -.12]], .075, c, { flat: .5, base: .9, fat: .15, n: [0, 1, 0] })); at(t, 0, .28, -.2); return h; } },
  { name: $t('아기 판다 "구름"'), desc: $t('대나무 간식을 좋아해요'), build(g, t) { const w = '#fffdf8', k = '#3b3438'; paws(g, k); g.add(fine(.215, w, 0, .26, -.03, 1.03, .96, 1.1), fine(.2, k, 0, .325, .0, 1.1, .5, 1.12)); both(s => g.add(sph(.08, k, s * .13, .25, .13, .85, 1.3, .85))); g.add(rot(group(cyl(.022, .022, .34, '#7fbf5a', 0, 0, 0, 7), tor(.024, .007, '#5f9f42', 0, .05, 0), rot(sph(.05, '#8fd06a', .05, .17, 0, 1.3, .5, .3), 0, 0, .5), rot(sph(.04, '#8fd06a', -.04, .15, 0, 1.3, .5, .3), 0, 0, -.5)), .4, 0, -.9)); g.children.at(-1).position.set(.04, .21, .225); const h = at(group(fine(.265, w, 0, 0, 0, 1.14, .92, .93), sph(.062, w, 0, -.075, .215, 1.5, .85, .7), sph(.03, k, 0, -.045, .258, 1.35, .85, .8)), 0, .54, .1); both(s => h.add(sph(.085, k, s * .205, .195, -.02, 1, 1, .7), rot(sph(.075, k, s * .118, .0, .203, .88, 1.2, .5), 0, s * .4, s * .55), sph(.032, '#ffffff', s * .108, .015, .24, 1, 1.15, .6), sph(.02, k, s * .105, .012, .258, 1, 1.2, .5))); blushes(h, .215, -.075, .15); h.add(sweep([[0, .22, .05], [.02, .28, .04], [-.03, .33, .05]], .04, w, { base: .8 })); t.add(sph(.06, w)); at(t, 0, .24, -.28); return h; } },
  { name: $t('펭귄 "뽀득"'), desc: $t('배로 미끄러지는 게 특기'), build(g, t) { const b = '#4a68a6', w = '#ffffff', o = '#ffae35'; both(s => { g.add(sph(.075, o, s * .09, .035, .07, 1.1, .5, 1.45)); g.add(sweep([[s * .16, .38, .02], [s * .27, .27, .0], [s * .31, .15, -.03], [s * .37, .1, -.05]], .095, b, { flat: .35, base: .6, fat: .4, from: new V(0, .27, 0) })); }); g.add(fine(.215, b, 0, .27, -.01, 1.03, 1.1, 1), fine(.178, w, 0, .245, .072, 1, 1.12, .9)); const h = at(group(fine(.215, b, 0, 0, 0, 1.08, .96, 1), sph(.115, w, -.07, -.015, .115, 1, 1.08, .92), sph(.115, w, .07, -.015, .115, 1, 1.08, .92), sph(.1, w, 0, -.08, .125, 1.2, .8, .95), sweep([[0, -.035, .19], [0, -.045, .25], [0, -.065, .3]], .05, o, { flat: .6, base: 1, fat: .05, n: [0, 1, .2], seg: 4 }), sweep([[0, .19, -.01], [.0, .27, -.05], [.03, .3, -.12]], .04, b, { base: .8 }), rot(tor(.165, .045, '#ff7566', 0, -.175, .01), 1.57), sweep([[.09, -.18, .17], [.13, -.27, .21], [.15, -.38, .2]], .05, '#ff7566', { flat: .4, base: .8, fat: .6, end: .8, n: [.4, 0, 1] })), 0, .57, .02); eyes(h, .02, .212, .085, .036); blushes(h, .15, -.045, .165); t.add(sweep([[0, .04, .06], [0, .0, -.05], [0, .02, -.14]], .07, b, { flat: .45, base: .9, fat: .15, n: [0, 1, 0] })); at(t, 0, .1, -.18); return h; } },
  { name: $t('거북이 "느림"'), desc: $t('느려도 꾸준한 게 최고'), build(g, t) { const c = '#93d47c', d = '#a8744a', l = '#cf9a62'; both(s => g.add(sph(.085, c, s * .19, .065, .13, 1.1, .8, 1.15), sph(.08, c, s * .19, .06, -.19, 1.1, .75, 1.1))); g.add(at(G.mesh(new THREE.SphereGeometry(.29, 18, 9, 0, 6.3, 0, 1.57), d), 0, .13, -.03), rot(tor(.28, .05, '#f0d49c', 0, .145, -.03), 1.57), sph(.23, '#f6e3b4', 0, .12, -.02, 1, .35, 1.05)); g.children.at(-3).scale.set(1, 1.05, 1.08); const plate = (x, z, r, y) => { const m = cyl(r * .8, r, .05, l, x, y, z - .03, 6), n = new V(x, y - .13, z).normalize(); m.quaternion.setFromUnitVectors(new V(0, 1, 0), n); g.add(m); }; plate(0, 0, .095, .425); for (let i = 0; i < 6; i++) plate(Math.cos(i * 1.047) * .195, Math.sin(i * 1.047) * .21, .078, .338); g.add(sweep([[0, .43, -.03], [.0, .5, -.03], [.02, .54, -.02]], .014, '#5fa04a', { flat: 1, base: 1, end: .8 }), sweep([[.02, .53, -.02], [.08, .59, -.01], [.15, .58, 0]], .045, '#8fd06a', { flat: .3, base: .3, n: [0, 1, .3] }), sweep([[.02, .53, -.02], [-.04, .58, -.01], [-.1, .56, .01]], .04, '#7cc25c', { flat: .3, base: .3, n: [0, 1, .3] })); const h = at(group(fine(.185, c, 0, 0, 0, 1.08, .95, 1), sph(.1, c, 0, -.1, -.08), sph(.085, '#c9eba8', 0, -.075, .115, 1.35, .7, .8)), 0, .36, .32); eyes(h, .03, .165, .092, .038); blushes(h, .145, -.035, .125); t.add(sweep([[0, 0, .05], [0, -.01, -.05], [0, .03, -.13]], .05, c, { flat: .8, base: 1, fat: .1 })); at(t, 0, .1, -.3); return h; } },
  { name: $t('고슴도치 "밤송이"'), desc: $t('놀라면 동글동글 말아요'), build(g, t) { const c = '#f8dcb6', b = '#8f6248', l = '#b98662'; both(s => g.add(sph(.062, c, s * .11, .045, .17, 1, .7, 1.25), sph(.062, c, s * .13, .045, -.1, 1, .7, 1.25))); g.add(fine(.215, c, 0, .22, .03, 1.02, .9, 1.05), fine(.225, b, 0, .27, -.06, 1.05, .95, 1.05)); for (let i = 0; i < 64; i++) { const y = 1 - (i + .5) / 64 * 1.3, q = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > .42) continue; const A = [x * .19, .27 + y * .17, z * .19 - .06], B = [x * .29, .275 + y * .26, z * .29 - .09], C = [x * .35, .27 + y * .33, z * .36 - .17]; g.add(sweep([A, B, C], .064, i % 3 ? b : l, { flat: .8, base: 1, fat: .05, sides: 5, seg: 3, from: new V(0, .2, 0) })); } g.add(sph(.06, '#ff6f5f', .05, .53, -.12, 1, .92, 1), sweep([[.05, .575, -.12], [.06, .61, -.12], [.1, .63, -.12]], .012, '#6a8f3a', { flat: 1, base: 1, end: .7, sides: 5, seg: 3 })); const h = at(group(fine(.185, c, 0, 0, 0, 1.08, .95, .95), sweep([[0, -.045, .12], [0, -.04, .21], [0, -.015, .265]], .085, c, { flat: .9, base: 1, fat: .05, end: .35, n: [0, 1, 0], seg: 5 }), sph(.032, '#3a2c28', 0, -.012, .272)), 0, .33, .2); eyes(h, .04, .158, .09, .036); blushes(h, .145, -.035, .125); both(s => h.add(sph(.055, c, s * .14, .135, .02, 1, 1, .6), sph(.032, '#ffb0a0', s * .14, .135, .05, 1, 1, .4))); [-24, 0, 24].forEach(a => h.add(sweep([[Math.sin(a * D2) * .1, .13, .06], [Math.sin(a * D2) * .14, .22, .04], [Math.sin(a * D2) * .17, .25, -.04]], .055, a ? b : l, { base: 1, fat: .05, flat: .7 }))); return h; } }
];
G.pet = i => {
  const P = G.PETS[i], root = new THREE.Group(), body = new THREE.Group(), tail = new THREE.Group(); const head = P.build(body, tail); head.userData.live = tail.userData.live = true; body.add(head, tail); bake(head); bake(tail); bake(body); root.add(body); body.scale.setScalar(1.12);
  let t = Math.random() * 5, joy = 0;
  return { root, joy(s = 1.2) { joy = s; }, update(dt, speed = 0) { joy -= dt; t += dt * (1 + speed * .7); const w = G.clamp(speed / 2.5, 0, 1), k = Math.abs(Math.sin(t * 4)); body.position.y = k * .11 * w * (P.hop || 1) + (joy > 0 ? Math.abs(Math.sin(t * 9)) * .28 : 0); body.scale.set(1.12, 1.12 * (1 + (k - .5) * .1 * w + Math.sin(t * 2.4) * .012), 1.12); head.rotation.z = Math.sin(t * 1.3) * .08; head.rotation.x = Math.sin(t * .9) * .06; tail.rotation.z = Math.sin(t * (joy > 0 || w ? 13 : 5)) * .45; } };
};

/* ── 썸네일 ── 화면 밖 렌더러로 한 번 찍어 이미지로 재사용 */
let shot; const shots = new Map();
const booth = G.booth = () => { if (!shot) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new THREE.Scene(); r.setPixelRatio(1); s.add(new THREE.HemisphereLight('#ffffff', '#ffe0c0', 2.1)); const d = new THREE.DirectionalLight('#fff3df', 2.2); d.position.set(2, 4, 5); s.add(d); shot = { r, s, c: new THREE.PerspectiveCamera(30, 1, .1, 60) }; } return shot; };
G.snap = (key, make, { size = 220, y = 1.1, dist = 3.2, h = 1.5, yaw = .3, bg = null } = {}) => {
  if (shots.has(key)) return shots.get(key);
  booth();
  const o = make(), root = o.root || o; o.update?.(.016, 0); root.rotation.y = yaw; shot.s.add(root); shot.r.setSize(size, size, false); shot.c.far = 60; shot.r.setClearColor(bg || '#000000', bg ? 1 : 0);
  shot.c.position.set(0, h, dist); shot.c.lookAt(0, y, 0); shot.r.render(shot.s, shot.c); const u = shot.r.domElement.toDataURL('image/webp', .9); shot.s.remove(root); G.dispose(root); if (shots.size > 900) for (const q of shots.keys()) if (q[0] === 'x') shots.delete(q); shots.set(key, u); return u;
};
G.faceShot = i => G.snap('f' + i, () => G.boss({ face: i, outfit: 5, hat: false }), { y: 1.42, h: 1.5, dist: 3.15 });
G.outfitShot = (i, face, hat) => G.snap(`o${i}-${face}-${hat}`, () => G.boss({ face, outfit: i, hat }), { y: 1.02, h: 1.35, dist: 4.6 });
G.petShot = i => G.snap('p' + i, () => G.pet(i), { y: .48, h: .8, dist: 2.6, yaw: .5 });
G.staffShot = i => G.snap('s' + i, () => G.staff(i), i === 10 ? { y: .68, h: .95, dist: 3.1 } : { y: 1.1, h: 1.4, dist: 4.5 });
G.guestShot = sp => G.snap('g' + sp, () => animal(sp, { shirt: '#6fb6d9' }), { y: 1.1, h: 1.4, dist: 4.5 });
/* 살아 있는 초상화: 같은 렌더러로 매 장면 그려 작은 캔버스에 옮긴다. */
const LIVE = 224;
G.livePortraits = chars => {
  chars.forEach(c => { c.root.visible = false; booth().s.add(c.root); });
  return {
    paint(dt, canvases) { const { r, s, c } = booth(), z = r.domElement; if (z.width !== LIVE || z.height !== LIVE) r.setSize(LIVE, LIVE, false); r.setClearColor('#000000', 0); c.position.set(0, 1.4, 4.7); c.lookAt(0, 1.08, 0);
      chars.forEach((o, i) => { o.update(dt, 0); const cv = canvases[i]; if (!cv) return; if (cv.width !== LIVE) cv.width = cv.height = LIVE; o.root.visible = true; r.render(s, c); o.root.visible = false; const x = cv.getContext('2d'); x.clearRect(0, 0, LIVE, LIVE); x.drawImage(z, 0, 0); }); },
    dispose() { chars.forEach(o => { shot.s.remove(o.root); G.dispose(o.root); }); }
  };
};
/* js/looks.js가 함께 쓰는 깎기 도구 */
G.sculpt = { R, V, sph, cyl, tor, lathe, both, shade, sweep, spot, lock, mirror, top, bow, flower, pin, torso, rad, on, hand, sleeves, legs, skirt, drape, hug, collar, buttons, pocket, backBow, knotTie, cap, fringe, glasses, eyewear, mustache, STAFF_FACES };
G.bossShot = a => G.snap(`b${a.face}${a.outfit}${a.hat}${a.x ? JSON.stringify(a.x) : ''}`, () => G.boss(a), { y: 1.43, h: 1.5, dist: 3.35 });
G.keeperShot = (k, make) => G.snap('k' + k, make, { y: 1.38, h: 1.45, dist: 3.4 });
})();
