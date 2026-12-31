/* 演算法實驗室 · 分區顏色與插圖（2026-12-31） */
(function (G) {
  'use strict';
  const LAB = G.LAB, Y = '#f0b24a', W = '#fff';
  const COL = { S: '#4a6fa8', A: '#0e7a84', B: '#6b49a8', C: '#2c7a4b', D: '#94680c', E: '#bf541d', F: '#a83a6c', G: '#2c67b5', H: '#6b49a8', I: '#0e7a84', J: '#94680c' };
  const c = (x, y, r, f, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o || ''}/>`;
  const r = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${f}" ${o || ''}/>`;
  const p = (d, s, w, o) => `<path d="${d}" stroke="${s}" stroke-width="${w || 2.5}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${o || ''}/>`;
  const cells = (n, m, f) => { let t = ''; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) t += f(i, j); return t; };
  const ART = {
    S: () => p('M44 60H196M120 60V60', '#7fa2d6') + [20, 88, 156].map((x, i) => r(x, 40, 48, 40, i === 1 ? Y : '#35588f')).join('') + r(224, 40, 0, 0, W) + p('M204 60H222M215 53L222 60L215 67', '#cfe0f8') + p('M112 80V100M180 80V100M44 80V100', '#7fa2d6', 2, 'stroke-dasharray="4 5"') + [44, 112, 180].map(x => c(x, 106, 6, '#8fe0df')).join(''),
    A: () => cells(6, 4, (i, j) => { const k = (i === 1 && j === 2) || (i === 4 && j === 1); return r(30 + i * 30, 12 + j * 26, 25, 21, k ? Y : ['#15707a', '#125b66', '#1c8790'][(i * 2 + j) % 3], k ? 'class="la-blink"' : ''); }),
    B: () => p('M28 8V112H214', '#9aaed0', 2) + [[50, 88], [62, 72], [78, 94], [84, 66], [96, 84], [70, 52]].map(q => c(q[0], q[1], 5, '#b79bea')).join('') + [[140, 40], [158, 58], [170, 30], [186, 48], [150, 22], [196, 72]].map(q => c(q[0], q[1], 5, Y)).join('') + p('M76 8L178 112', W, 3, 'class="la-line"'),
    C: () => [[62, 42, '#7fd0a0'], [172, 40, Y], [120, 92, '#8db8f0']].map(q => c(q[0], q[1], 27, q[2], 'fill-opacity=".14" stroke="' + q[2] + '" stroke-dasharray="4 5"') + [[-12, -8], [9, -11], [13, 7], [-6, 11], [-15, 5]].map(d => c(q[0] + d[0], q[1] + d[1], 3.6, q[2])).join('') + c(q[0], q[1], 5.5, W)).join(''),
    D: () => [[1, 1, 0, 1], [1, 1, 1, 0], [0, 1, 0, 1], [1, 1, 0, 0]].map((a, j) => a.map((v, i) => r(38 + i * 44, 10 + j * 27, 36, 19, v ? (i < 2 ? Y : '#b58a34') : '#2d3f5f')).join('') + (a[0] && a[1] ? p(`M72 ${19.5 + j * 27}h10`, Y, 5) : '')).join(''),
    E: () => [58, 38, 50].map((w, i) => r(26 + [0, 64, 108][i], 14, w, 26, i === 1 ? Y : '#a5532b')).join('') + p('M120 48V62M113 56L120 63L127 56', '#cfe0f8') + [.35, .8, .5, .2, .65].map((v, i) => r(36 + i * 36, 112 - v * 44, 24, v * 44, i === 1 ? Y : '#e59a72')).join(''),
    F: () => { const L = [[40, [28, 60, 92]], [100, [16, 45, 75, 104]], [160, [30, 60, 90]], [212, [60]]]; let t = ''; L.slice(0, 3).forEach((l, k) => l[1].forEach(a => L[k + 1][1].forEach(b => { t += p(`M${l[0]} ${a}L${L[k + 1][0]} ${b}`, '#a86a92', 1); }))); return t + L.map((l, k) => l[1].map(a => c(l[0], a, 8.5, k === 3 ? Y : ['#e6a3c4', '#d680ad', '#c2649a'][k])).join('')).join(''); },
    G: () => p('M26 10V112H216', '#9aaed0', 2) + p('M32 84L48 58L62 76L78 46L94 66L110 38L126 58L142 32', '#8db8f0', 3) + p('M142 32L160 52L178 26L200 44', Y, 3, 'stroke-dasharray="6 6" class="la-flow"') + p('M142 12V112', W, 1.5, 'stroke-dasharray="3 4"'),
    H: () => p('M44 74C44 20 196 20 196 74M82 74C82 34 196 34 196 74M120 74C120 48 196 48 196 74', '#b79bea', 2) + p('M158 74C158 60 196 60 196 74', Y, 3) + [30, 68, 106, 144, 182].map((x, i) => r(x, 78, 29, 26, i === 4 ? Y : '#5a48a0')).join(''),
    I: () => p('M60 8V112', '#9aaed0', 2) + [[60, 70, Y], [130, 44, Y], [174, 26, Y], [146, 54, '#6fc3cc']].map((b, i) => r(b[0], 10 + i * 26, b[1], 19, b[2])).join('') + p('M130 29V36M174 55V62M200 81V88', '#cfe0f8', 2, 'stroke-dasharray="3 3"'),
    J: () => cells(6, 4, (i, j) => { const w = (i === 2 && j < 3) || (i === 4 && j > 0); return r(30 + i * 30, 8 + j * 27, 26, 23, w ? '#5b4a26' : '#22385f'); }) + p('M43 19.5V100.5H103V19.5H193V73', Y, 3, 'stroke-dasharray="6 6" class="la-flow"') + c(43, 19.5, 7, W) + c(193, 100.5, 8, '#8fe0df')
  };
  LAB.COL = COL;
  LAB.art = k => `<svg class="la" viewBox="14 0 212 120" aria-hidden="true">${ART[k] ? ART[k]() : ''}</svg>`;
})(window);
