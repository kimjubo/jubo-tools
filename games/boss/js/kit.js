/* 공용 도구: 재질·도형·병합·글자판·트윈·소리. THREE는 vendor/three.min.js의 전역 객체다. */
'use strict';
const G = {};
(() => {
/* 통나무처럼 둥글게 말리는 마을. 마을 카메라(near ≥ 0.4)에서만 휘고 스튜디오·미니게임·그림자에서는 평평하다. */
const BEND = 0.0042, BEND_FROM = 15;
G.bendAt = depth => { const d = Math.max(0, depth - BEND_FROM); return d * d * BEND; };
const bendGLSL = `
if (projectionMatrix[2][3] < -0.5 && projectionMatrix[3][2] < -0.7) { float bd = max(0.0, -mvPosition.z - ${BEND_FROM.toFixed(1)}); mvPosition.y -= bd * bd * ${BEND}; }
gl_Position = projectionMatrix * mvPosition;`;
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', bendGLSL);

/* 가장자리에 은은한 빛을 더해 펠트 인형 같은 질감을 낸다. */
const soft = m => {
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
      `float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
       outgoingLight += diffuseColor.rgb * rimF * 0.28;
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'soft';
  return m;
};
const cache = new Map();
G.mat = (color, o = {}) => {
  const key = color + JSON.stringify(o);
  if (!cache.has(key)) {
    const m = soft(new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o }));
    m.userData.simple = !Object.keys(o).length; m.userData.shared = true;
    cache.set(key, m);
  }
  return cache.get(key);
};
const vertexMat = soft(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }));
vertexMat.userData.shared = true;
G.windowMat = new THREE.MeshStandardMaterial({ color: '#ffe9b0', emissive: '#ffb84d', emissiveIntensity: .25, roughness: .4 });
G.windowMat.userData.shared = true;
G.texMat = (map, o = {}) => { const m = new THREE.MeshStandardMaterial({ map, roughness: .8, ...o }); return m; };

const geo = new Map();
const cachedGeo = (key, make) => { if (!geo.has(key)) { const g = make(); g.userData.shared = true; geo.set(key, g); } return geo.get(key); };
G.mesh = (g, color, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(g, typeof color === 'string' ? G.mat(color) : color);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
const r3 = n => Math.round(n * 1000) / 1000;
G.box = (w, h, d, c, x, y, z, r = .08) => G.mesh(cachedGeo(`b${[w, h, d, r].map(r3)}`, () => new THREE.RoundedBoxGeometry(w, h, d, r > .09 ? 2 : 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01))), c, x, y, z);
G.sph = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = G.mesh(cachedGeo('s' + r3(r), () => new THREE.SphereGeometry(r, ...(r > .42 ? [26, 18] : r > .19 ? [16, 11] : r > .07 ? [11, 8] : [7, 5]))), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
G.cyl = (a, b, h, c, x, y, z, n = 18) => G.mesh(cachedGeo(`c${[a, b, h, n].map(r3)}`, () => new THREE.CylinderGeometry(a, b, h, n)), c, x, y, z);
G.cone = (r, h, c, x, y, z, n = 18) => G.cyl(0, r, h, c, x, y, z, n);
G.caps = (r, h, c, x, y, z) => G.mesh(cachedGeo(`p${r3(r)},${r3(h)}`, () => new THREE.CapsuleGeometry(r, h, 3, r > .1 ? 12 : 8)), c, x, y, z);
G.tor = (r, t, c, x, y, z, arc = Math.PI * 2) => G.mesh(cachedGeo(`t${[r, t, arc].map(r3)}`, () => new THREE.TorusGeometry(r, t, 6, 20, arc)), c, x, y, z);
G.lathe = (pts, c, x, y, z) => G.mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 24), c, x, y, z);
G.extrude = (pts, depth, c, x, y, z, bevel = .06) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2);
  return G.mesh(g, c, x, y, z);
};
G.rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
G.group = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => k && g.add(k)); return g; };
G.at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

/* 고정된 부품들을 재질별 하나의 메시로 합쳐 그리기 횟수를 줄인다. */
G.bake = root => {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), buckets = new Map(), drop = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.live) return;
    for (let p = o.parent; p && p !== root; p = p.parent) if (p.userData.live) return;
    const simple = o.material.userData.simple, key = simple ? 'v' : o.material.uuid;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const n of Object.keys(g.attributes)) if (!['position', 'normal'].includes(n) && (simple || n !== 'uv')) g.deleteAttribute(n);
    if (simple) {
      const n = g.attributes.position.count, a = new Float32Array(n * 3), c = o.material.color;
      for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    if (!buckets.has(key)) buckets.set(key, { mat: simple ? vertexMat : o.material, list: [] });
    buckets.get(key).list.push(g); drop.push(o);
  });
  drop.forEach(o => o.removeFromParent());
  for (const { mat, list } of buckets.values()) {
    const m = new THREE.Mesh(THREE.mergeGeometries(list), mat); m.castShadow = m.receiveShadow = true; root.add(m); list.forEach(g => g.dispose());
  }
  return root;
};
G.dispose = root => root.traverse(o => {
  if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
  if (o.material && !o.material.userData.shared) { o.material.map?.dispose(); o.material.dispose(); }
});

G.canvas = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { redraw: () => { x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; } };
  return t;
};
G.FONT = '"Jua","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const signTextures = [], signMats = new Set(); let glow = .12;
G.signGlow = v => { glow = v; signMats.forEach(m => m.emissiveIntensity = v); };
G.redrawText = () => signTextures.forEach(t => t.userData.redraw());
G.rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
/* 나무 간판: 테두리·나뭇결·큰 글자 */
G.sign = (text, { w = 4.6, h = 1.15, bg = '#fff4d8', fg = '#5b4030', frame = '#9a6a43', sub = '' } = {}) => {
  const W = 640, H = Math.round(W * h / w);
  const tex = G.canvas(W, H, (x) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = .1; x.strokeStyle = '#7a4a20'; x.lineWidth = 3;
    for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, H * i / 5); x.bezierCurveTo(W * .3, H * i / 5 - 10, W * .6, H * i / 5 + 12, W, H * i / 5); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = H * (sub ? .52 : .68); x.font = `${size}px ${G.FONT}`;
    const tw = x.measureText(text).width; if (tw > W * .9) { size *= W * .9 / tw; x.font = `${size}px ${G.FONT}`; }
    x.fillText(text, W / 2, H * (sub ? .39 : .53));
    if (sub) { x.globalAlpha = .75; x.font = `${H * .22}px ${G.FONT}`; x.fillText(sub, W / 2, H * .8); }
  });
  signTextures.push(tex);
  const g = G.group(G.box(w + .26, h + .26, .2, frame, 0, 0, 0, .1));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow }));
  signMats.add(face.material); face.material.addEventListener('dispose', () => { signMats.delete(face.material); const i = signTextures.indexOf(tex); if (i >= 0) signTextures.splice(i, 1); });
  face.position.z = .115; face.userData.live = true; g.add(face);
  return g;
};

/* 트윈 */
const tweens = new Set();
G.ease = { out: t => 1 - (1 - t) ** 3, inout: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, lin: t => t, bounce: t => { const n = 7.56, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984; } };
G.tween = (dur, fn, ease = 'out', done) => { const t = { t: 0, dur, fn, e: G.ease[ease], done, scope: G.scope }; tweens.add(t); return t; };
G.scope = null; /* 미니게임을 나갈 때 그 게임의 트윈만 지운다 */
G.killScope = s => tweens.forEach(t => t.scope === s && tweens.delete(t));
G.tick = dt => { for (const t of [...tweens]) { if (!tweens.has(t)) continue; t.t += dt; const k = Math.min(1, t.t / t.dur); t.fn(t.e(k), k); if (k >= 1) { tweens.delete(t); t.done?.(); } } };
G.pop = (o, s = 1) => G.tween(.35, k => o.scale.setScalar(Math.max(.001, s * k)), 'back');
G.lerp = (a, b, t) => a + (b - a) * t; G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
G.damp = (a, b, l, dt) => G.lerp(a, b, 1 - Math.exp(-l * dt));
G.angle = (a, b, l, dt) => { let d = (b - a + Math.PI) % (Math.PI * 2) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * (1 - Math.exp(-l * dt)); };
G.rand = (a, b) => a + Math.random() * (b - a); G.pick = a => a[Math.floor(Math.random() * a.length)];
G.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
G.rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* 반짝이·먼지 입자 */
G.particles = (scene, n = 90) => {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshBasicMaterial(), n), ps = Array.from({ length: n }, () => ({ life: 0 })), o = new THREE.Object3D(), col = new THREE.Color();
  m.frustumCulled = false; let i = 0; for (let j = 0; j < n; j++) { m.setColorAt(j, col.set('#fff')); } scene.add(m);
  return {
    burst(x, y, z, colors, count = 14, power = 3, size = 1) { for (let k = 0; k < count; k++) { const p = ps[i], a = Math.random() * 6.28; Object.assign(p, { x, y, z, vx: Math.cos(a) * power * Math.random(), vy: power * (.5 + Math.random()), vz: Math.sin(a) * power * Math.random(), life: 1, size: size * G.rand(.6, 1.4) }); m.setColorAt(i, col.set(G.pick(colors))); i = (i + 1) % n; } m.instanceColor.needsUpdate = true; },
    update(dt) { ps.forEach((p, j) => { if (p.life > 0) { p.life -= dt * 1.3; p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; o.position.set(p.x, p.y, p.z); o.rotation.set(p.life * 6, p.life * 4, 0); o.scale.setScalar(Math.max(0, p.life) * p.size); } else o.scale.setScalar(0); o.updateMatrix(); m.setMatrixAt(j, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
  };
};

/* 소리: 파일 없이 브라우저에서 합성한다. */
const S = G.audio = { ctx: null, music: .5, sfx: .7, timer: null, step: 0, mood: 'town' };
S.start = () => {
  if (S.ctx) { if (S.ctx.state === 'suspended' && !document.hidden) S.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  S.ctx = new C(); S.mg = S.ctx.createGain(); S.sg = S.ctx.createGain(); S.mg.connect(S.ctx.destination); S.sg.connect(S.ctx.destination); S.volume();
  S.next = S.ctx.currentTime + .1; S.timer = setInterval(S.schedule, 120);
};
S.volume = () => { if (S.ctx) { S.mg.gain.value = S.music * .32; S.sg.gain.value = S.sfx * .5; } };
const note = (out, f, t, d, type = 'sine', v = .3, slide = 0) => {
  const o = S.ctx.createOscillator(), g = S.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
};
const hz = m => 440 * 2 ** ((m - 69) / 12);
const chords = { town: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65], [53, 57, 60, 64], [52, 56, 59, 62], [57, 60, 64, 67], [55, 58, 62, 65]], game: [[60, 64, 67, 69], [57, 60, 64, 67], [53, 57, 60, 65], [55, 59, 62, 67]] };
const rnd = G.rng(77), mel = Array.from({ length: 128 }, () => rnd());
S.schedule = () => {
  if (!S.ctx || S.ctx.state !== 'running') return; if (S.next < S.ctx.currentTime) S.next = S.ctx.currentTime + .05;
  while (S.next < S.ctx.currentTime + .4) {
    const list = chords[S.mood], len = S.mood === 'game' ? .19 : .27, bar = Math.floor(S.step / 8), ch = list[bar % list.length], b = S.step % 8, t = S.next + (b % 2 ? len * .18 : 0), r = mel[S.step % 128];
    if (S.music > 0) {
      if (b === 0) note(S.mg, hz(ch[0] - 12), t, len * 5, 'triangle', .5); if (b === 4) note(S.mg, hz(ch[2] - 12), t, len * 3, 'triangle', .35);
      if (b === 2 || b === 5) ch.slice(1).forEach((n, i) => note(S.mg, hz(n), t + i * .012, len * 2.4, 'sine', .16));
      if (r > .42) { const n = ch[Math.floor(r * 40) % 4] + 12 + (r > .9 ? 12 : 0); note(S.mg, hz(n), t, len * 3, 'sine', .26); note(S.mg, hz(n + 12), t, len * 1.2, 'sine', .06); }
      if (b % 2 === 1) note(S.mg, 5200, t, .035, 'square', .012);
    }
    S.next += len; S.step++;
  }
};
const sfx = {
  tap: (o, t) => note(o, 620, t, .08, 'sine', .3, 260), open: (o, t) => [523, 659, 784].forEach((f, i) => note(o, f, t + i * .05, .16, 'sine', .25)), close: (o, t) => [659, 494].forEach((f, i) => note(o, f, t + i * .06, .14, 'sine', .22)),
  coin: (o, t) => { note(o, 988, t, .09, 'square', .09); note(o, 1319, t + .07, .3, 'square', .09); }, good: (o, t) => [659, 880].forEach((f, i) => note(o, f, t + i * .06, .2, 'triangle', .35)),
  great: (o, t) => [659, 784, 988, 1319].forEach((f, i) => note(o, f, t + i * .06, .28, 'triangle', .32)), bad: (o, t) => { note(o, 220, t, .28, 'triangle', .4, -110); note(o, 165, t + .08, .25, 'triangle', .3, -70); },
  win: (o, t) => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(o, f, t + i * .11, .4, 'triangle', .3)), lose: (o, t) => [392, 370, 349, 294].forEach((f, i) => note(o, f, t + i * .17, .35, 'triangle', .28)),
  count: (o, t) => note(o, 523, t, .18, 'triangle', .4), go: (o, t) => note(o, 1047, t, .45, 'triangle', .4), step: (o, t) => note(o, 170 + Math.random() * 50, t, .05, 'sine', .12, -60), hop: (o, t) => note(o, 330, t, .14, 'sine', .25, 330),
  crash: (o, t) => { note(o, 130, t, .35, 'sawtooth', .22, -80); note(o, 75, t, .4, 'square', .16, -30); }, thud: (o, t) => note(o, 120, t, .16, 'sine', .6, -60), shake: (o, t) => [0, .07, .14].forEach(d => note(o, 900 + Math.random() * 500, t + d, .06, 'triangle', .09)), tick: (o, t) => note(o, 1400, t, .03, 'square', .05), stamp: (o, t) => { note(o, 95, t, .18, 'sine', .7, -40); note(o, 480, t + .02, .05, 'square', .08); }
};
G.sfx = n => { if (S.ctx?.state === 'running' && S.sfx) sfx[n](S.sg, S.ctx.currentTime); };
G.voice = (ch, pitch = 1) => { if (S.ctx?.state === 'running' && S.sfx && /[가-힣a-z0-9]/i.test(ch)) note(S.sg, (300 + ch.charCodeAt(0) % 12 * 22) * pitch, S.ctx.currentTime, .06, 'triangle', .17, 40); };
document.addEventListener('visibilitychange', () => { if (S.ctx) document.hidden ? S.ctx.suspend() : S.ctx.resume(); });
})();
