/* 공용 도구: 재질·도형·병합·글자판·트윈·소리. THREE는 vendor/three.min.js의 전역 객체다. */
'use strict';
const G = {};
(() => {
/* 통나무처럼 둥글게 말리는 마을. 마을 카메라(near ≥ 0.4)에서만 휘고 스튜디오·미니게임·그림자에서는 평평하다. */
const BEND = 0.0042, BEND_FROM = 15;
/* 마을 보기는 near를 2까지 올려 덜 휘게 한다. 셰이더와 같은 식을 쓴다. */
G.near = .5; const flat = near => 1 - .8 * Math.min(1, Math.max(0, (near - .55) / 1.4));
G.bendAt = depth => { const d = Math.max(0, depth - BEND_FROM); return d * d * BEND * flat(G.near); };
const bendGLSL = `
if (projectionMatrix[2][3] < -0.5 && projectionMatrix[3][2] < -0.7) { float bd = max(0.0, -mvPosition.z - ${BEND_FROM.toFixed(1)}); mvPosition.y -= bd * bd * ${BEND} * (1.0 - 0.8 * clamp((-projectionMatrix[3][2] * 0.5 - 0.55) / 1.4, 0.0, 1.0)); }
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
/* 능력치 막대: 숫자 대신 길이로 보여 준다. 100이면 가득 차고, 화면 읽기 프로그램에는 값을 읽어 준다. */
const ABILITY = [['🎁', $t('제품')], ['💗', $t('서비스')], ['📣', $t('홍보')]];
G.gauge = (v, i, name = ABILITY[i][1]) => `<span class="gauge g${i} ${v >= 100 ? 'full' : ''}" role="img" aria-label="${name} ${v}"><i style="width:${v > 0 ? G.clamp(v, 3, 100) : 0}%"></i></span>`;
G.statBars = (list, on = -1, hid = -1) => `<span class="nums">${list.map((v, i) => `<span class="nrow ${i === on ? 'on' : ''}"><small>${ABILITY[i][0]}<em> ${ABILITY[i][1]}</em></small>${i === hid ? `<span class="secret">${$t('? 가려져 있어요')}</span>` : G.gauge(v, i)}</span>`).join('')}</span>`;
/* 고르기 목록에는 그림을 넣을 수 없어서 높이가 다른 글자 막대를 쓴다. */
G.statMini = list => list.map((v, i) => ABILITY[i][0] + '▁▂▃▄▅▆▇█'[G.clamp(Math.floor(v / 12.5), 0, 7)]).join(' ');
G.dispose = root => root.traverse(o => {
  if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
  if (o.material && !o.material.userData.shared) { o.material.map?.dispose(); o.material.dispose(); }
});

G.canvas = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { redraw: () => { x.clearRect(0, 0, w, h); draw(x, w, h); t.needsUpdate = true; } };
  return t;
};
G.FONT = $t.font[0];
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

/* 사장님이 꾸민 간판. 저장 모양은 engine.js의 safeSign과 같다:
   { bg, fg, frame: 색 번호, pic: 그림 번호(-1은 없음), px·py·ps: 그림 자리(0~1)와 크기(1~3), tx·ty·ts: 글자 자리와 크기, sub: 덧붙인 말 번호(0은 없음) } */
G.SIGN_COLORS = [[$t('크림'), '#fff4d8'], [$t('흰색'), '#ffffff'], [$t('노랑'), '#ffd451'], [$t('주황'), '#ff9a4d'], [$t('빨강'), '#d9453c'], [$t('분홍'), '#ffa9c0'], [$t('하늘'), '#8fd3f0'], [$t('남색'), '#2f4a86'], [$t('초록'), '#2f8f62'], [$t('연두'), '#b9dc7a'], [$t('보라'), '#7d5fc4'], [$t('밤색'), '#5b4030']];
G.SIGN_PICS = [['bread', 'loaf', 'cake', 'pie', 'starcake', 'star'], ['coffee', 'juice', 'ade', 'coldbrew', 'cake', 'star'], ['cabbage', 'apple', 'carrot', 'milk', 'applebox', 'star'], ['hammer', 'chair', 'table', 'frame', 'crate', 'star'], ['robot', 'speaker', 'torch', 'gear', 'camera', 'star']];
G.SIGN_SUBS = [['', $t('갓 구운 빵'), $t('매일 아침 굽는 빵'), $t('동네 1등 맛집을 꿈꾸는 곳')], ['', $t('커피와 쉼'), $t('잠깐 쉬어 가세요'), $t('향이 좋은 커피 한 잔')], ['', $t('신선한 장보기'), $t('오늘 들어온 채소'), $t('없는 것 빼고 다 있어요')], ['', $t('고치고 만들고'), $t('튼튼한 나무 가구'), $t('무엇이든 뚝딱 고쳐요')], ['', $t('쉬운 전자제품'), $t('써 보고 고르세요'), $t('똑똑한 물건이 가득')]];
G.signLum = i => { const c = new THREE.Color(G.SIGN_COLORS[i][1]), f = v => v; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
/* 글자와 바탕의 밝기 차이: 1(똑같음)~21. 4.5를 넘으면 잘 읽힌다. */
G.signContrast = d => { const a = G.signLum(d.bg), b = G.signLum(d.fg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
G.signBoard = (name, kind, d, { w = 4.6, h = w * .245 } = {}) => {
  const W = 768, H = Math.round(W * h / w), fg = G.SIGN_COLORS[d.fg][1], sub = G.SIGN_SUBS[kind][d.sub];
  const tex = G.canvas(W, H, x => { x.fillStyle = G.SIGN_COLORS[d.bg][1]; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = H * [.36, .48, .62][d.ts - 1]; x.font = `${size}px ${G.FONT}`; const tw = x.measureText(name).width; if (tw > W * .94) { size *= W * .94 / tw; x.font = `${size}px ${G.FONT}`; }
    const half = Math.min(x.measureText(name).width / 2 + W * .02, W * .49), cx = G.clamp(d.tx * W, half, W - half), low = (sub ? size * .82 : size * .5) + H * .05, cy = G.clamp(d.ty * H, size * .5 + H * .04, H - low); x.fillText(name, cx, cy);
    if (sub) { let s2 = H * .2; x.font = `${s2}px ${G.FONT}`; const t2 = x.measureText(sub).width; if (t2 > W * .9) s2 *= W * .9 / t2; x.font = `${s2}px ${G.FONT}`; const h2 = x.measureText(sub).width / 2 + W * .02; x.globalAlpha = .88; x.fillText(sub, G.clamp(cx, h2, W - h2), cy + size * .5 + s2 * .55); } });
  signTextures.push(tex); const g = G.group(G.box(w + .26, h + .26, .2, G.SIGN_COLORS[d.frame][1], 0, 0, 0, .1)), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow }));
  signMats.add(face.material); face.material.addEventListener('dispose', () => { signMats.delete(face.material); const i = signTextures.indexOf(tex); if (i >= 0) signTextures.splice(i, 1); }); face.position.z = .115; face.userData.live = true; g.add(face);
  if (d.pic >= 0) { const p = G.prop(G.SIGN_PICS[kind][d.pic]), s = h * [.62, .85, 1.12][d.ps - 1]; p.scale.setScalar(s); p.position.set((d.px - .5) * w, (.5 - d.py) * h, .12 + s * .3); g.add(p); }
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
})();
