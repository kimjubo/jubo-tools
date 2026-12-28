/* 새 마을 미니게임의 공통 도구. 게임마다 js/play/에 파일이 하나씩 있고 G.PLAY에 자신을 넣는다. 어느 가게에서 어떤 게임을 하는지는 js/lessons.js의 표가 정한다. */
'use strict';
(() => {
const { box, at } = { ...G.lp, at: G.at };
G.PLAY = {};
/* 낮은 가로 화면인가. 이때는 조작 판을 오른쪽에 두고(controls의 'lside') 무대를 왼쪽으로 민다. */
G.lowWide = () => innerHeight < 520 && innerWidth > innerHeight;
/* 마을 순서대로: 햇살, 파도, 단풍, 별빛 */
G.TOWN_SKY = ['#ffe9cf', '#cfeefb', '#ffe0bd', '#d9d4f6']; G.TOWN_WALL = ['#fff3dc', '#eefaff', '#fff2dd', '#f1edff']; G.TOWN_TRIM = ['#c98d56', '#4fa9c9', '#d9793f', '#7d6bc4'];
/* 마을 색에 맞춘 실내 바닥과 벽 */
G.playRoom = (g, floor = '#e6c39a') => { const t = g.meta.town || 0; g.scene.background = new THREE.Color(G.TOWN_SKY[t]); g.scene.add(at(box(40, .3, 24, floor), 0, -.2, 0), at(box(40, 14, .3, G.TOWN_WALL[t]), 0, 6, -4.2), box(40, .24, .2, G.TOWN_TRIM[t], 0, 1, -4, .04)); };
/* 뜻이 있는 숫자만 보여 주는 한 줄: G.chips([['주문', '3개'], …]) */
G.chips = a => `<span class="lchips">${a.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</span>`;
/* 보이지 않는 누르기 판 */
G.hitBox = (w, h, d, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); m.position.set(x, y, z); return m; };
})();
