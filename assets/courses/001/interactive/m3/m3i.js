/* M3 逐步動畫（2026-12-28）：w-hand、w-steps、w-scale、w-sil、w-iso
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, fmt, C, rng, seg, slider, scale, svgBox } = U, { tween, lerp, player, autoplay, RM } = Motion, { COL } = M3;
  const GR = '#93a3b8', small = { fontSize: '14px', color: 'var(--muted)' };
  const dot = c => h('span', { class: 'dot', style: { background: c } });
  const kpi = (k, v, cls) => { const e = h('div', { class: 'v ' + (cls || '') }, v); return { box: h('div', null, h('div', { class: 'k' }, k), e), v: e }; };
  const halo = 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;';
  const col3 = (a, b, p) => { const f = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), u = f(a), v = f(b); return `rgb(${u.map((q, i) => Math.round(lerp(q, v[i], p))).join()})`; };
  function axes(sv, x, y, x0, x1, y0, y1, xt, yt, xl, yl) {
    xt.forEach(t => { s('line', { x1: x(t), x2: x(t), y1: y(y0), y2: y(y1), class: 'grid' }, sv); s('text', { x: x(t), y: y(y0) + 17, 'text-anchor': 'middle', text: t.toLocaleString('en-US') }, sv); });
    yt.forEach(t => { s('line', { x1: x(x0), x2: x(x1), y1: y(t), y2: y(t), class: 'grid' }, sv); s('text', { x: x(x0) - 7, y: y(t) + 4, 'text-anchor': 'end', text: t }, sv); });
    s('path', { d: `M${x(x0)},${y(y1)} V${y(y0)} H${x(x1)}`, fill: 'none', class: 'axis' }, sv);
    if (xl) s('text', { x: x(x1), y: y(y0) + 34, 'text-anchor': 'end', text: xl }, sv);
    if (yl) s('text', { x: x(x0) + 7, y: y(y1) + 11, text: yl }, sv);
  }
  const cross = (g, r, c) => { s('circle', { r: r + 5, fill: '#fff', stroke: c, 'stroke-width': 2.6 }, g); s('path', { d: `M${-r},0 H${r} M0,${-r} V${r}`, stroke: c, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g); };

  // ================= 04 手算：六位病人、K = 2 =================
  (function () {
    const X = [[2, 2], [3, 3], [2.5, 2], [8, 8], [9, 7], [8.5, 9]], N = 'ABCDEF';
    const INIT = { bad: [[2, 2], [3, 3]], good: [[2, 2], [8, 8]], weird: [[8, 8], [9, 7]] };
    let init = 'bad', km, H, F, fi = 0, anim = null;
    const W = 480, HH = 440, x = scale(0, 10, 34, W - 12), y = scale(0, 10, HH - 40, 12), box = h('div'), sv = svgBox(box, W, HH);
    axes(sv, x, y, 0, 10, 0, 10, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], '特徵 1', '特徵 2');
    const gT = s('g', null, sv), gL = s('g', null, sv), gM = s('g', null, sv), gP = s('g', null, sv), gC = s('g', null, sv);
    const trail = [0, 1].map(c => s('polyline', { points: '', fill: 'none', stroke: COL[c], 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: .75 }, gT));
    const link = X.map(p => s('line', { x1: x(p[0]), y1: y(p[1]), x2: x(p[0]), y2: y(p[1]), stroke: GR, 'stroke-width': 2, opacity: 0 }, gL));
    const meas = [0, 1].map(c => ({ l: s('line', { stroke: COL[c], 'stroke-width': 2.4, 'stroke-dasharray': '7 4', opacity: 0 }, gM), t: s('text', { 'text-anchor': 'middle', opacity: 0, style: `font-size:14px;font-weight:700;fill:${COL[c]};${halo}` }, gM) }));
    const ring = s('circle', { r: 15, fill: 'none', stroke: '#e08a2c', 'stroke-width': 3, opacity: 0 }, gP);
    const LP = [[-15, 19], [13, -8], [12, 19], [-20, 4], [14, 5], [13, -6]];
    const dots = X.map((p, i) => { const c = s('circle', { cx: x(p[0]), cy: y(p[1]), r: 8, fill: GR, stroke: '#fff', 'stroke-width': 1.5 }, gP); s('text', { x: x(p[0]) + LP[i][0], y: y(p[1]) + LP[i][1], text: N[i], style: `font-size:15px;font-weight:700;fill:#14274a;${halo}` }, gP); return { c, col: GR }; });
    const cen = [0, 1].map(c => { const g = s('g', null, gC); cross(g, 6, COL[c]); s('text', { x: 0, y: -16, 'text-anchor': 'middle', text: 'C' + (c + 1), style: `font-size:13px;font-weight:700;fill:${COL[c]};${halo}` }, g); return { g, p: [0, 0] }; });
    const calc = h('div', { class: 'mv-calc tall', 'aria-live': 'polite' }), th1 = h('th'), th2 = h('th');
    const rows = X.map((p, i) => { const a = h('td', { class: 'num' }), b = h('td', { class: 'num' }), c = h('td'); return { tr: h('tr', null, h('td', { style: { fontWeight: 700 } }, N[i]), h('td', { class: 'num' }, p[0]), h('td', { class: 'num' }, p[1]), a, b, c), a, b, c }; });
    const table = h('table', { class: 'dt' }, h('tr', null, h('th', null, '點'), h('th', null, 'x'), h('th', null, 'y'), th1, th2, h('th', { style: { minWidth: '112px' } }, '歸屬')), rows.map(r => r.tr));
    const traj = h('table', { class: 'dt' }), msg = h('div', { class: 'note', style: { fontSize: '14px' } });
    const f2 = v => v.toFixed(2), co = c => `(${c.map(v => +v.toFixed(2)).join(', ')})`;
    function build() { km = ML.kmeans(X, 2, { init: INIT[init] }); H = km.hist; F = [{ k: 'start', t: 0 }]; for (let t = 1; t < H.length; t++) { if (t === 1) X.forEach((_, i) => F.push({ k: 'one', t, i })); else F.push({ k: 'all', t }); F.push({ k: 'move', t }); } F.push({ k: 'end', t: H.length - 1 }); fi = 0; }
    function show(animate) {
      if (anim) anim.stop();
      const f = F[fi], last = H.length - 1, Cd = H[Math.max(0, f.t - 1)].C, lab = f.t ? H[f.t].lab : null, old = f.t > 1 ? H[f.t - 1].lab : null;
      const moved = f.k === 'move' || f.k === 'end', Cp = moved ? H[f.t].C : Cd;
      const known = i => f.k !== 'start' && !(f.k === 'one' && i > f.i);
      const from = cen.map(c => c.p.slice()), c0 = dots.map(d => d.col), c1 = X.map((_, i) => known(i) ? COL[lab[i]] : GR);
      const lk = X.map((_, i) => (f.k === 'all' || f.k === 'move') && known(i) ? .6 : f.k === 'one' && i < f.i ? .35 : 0), lk0 = link.map(l => +l.getAttribute('opacity'));
      meas.forEach(m => { m.l.setAttribute('opacity', 0); m.t.setAttribute('opacity', 0); }); ring.setAttribute('opacity', 0);
      trail.forEach((tr, c) => tr.dataset.base = H.slice(0, moved ? f.t : Math.max(1, f.t)).map(q => `${x(q.C[c][0])},${y(q.C[c][1])}`).join(' '));
      const at = p => {
        cen.forEach((c, j) => { c.p = [lerp(from[j][0], Cp[j][0], p), lerp(from[j][1], Cp[j][1], p)]; c.g.setAttribute('transform', `translate(${x(c.p[0])} ${y(c.p[1])})`); trail[j].setAttribute('points', trail[j].dataset.base + ` ${x(c.p[0])},${y(c.p[1])}`); });
        dots.forEach((d, i) => d.c.setAttribute('fill', p >= 1 || c0[i] === c1[i] ? c1[i] : col3(c0[i], c1[i], p)));
        link.forEach((l, i) => { l.setAttribute('opacity', lerp(lk0[i], lk[i], p)); if (lab && known(i)) { const c = cen[lab[i]].p; l.setAttribute('x2', x(c[0])); l.setAttribute('y2', y(c[1])); l.setAttribute('stroke', COL[lab[i]]); } });
        if (f.k === 'one') { const q = X[f.i]; ring.setAttribute('cx', x(q[0])); ring.setAttribute('cy', y(q[1])); ring.setAttribute('opacity', 1);
          meas.forEach((m, j) => { const c = Cd[j], ex = lerp(x(q[0]), x(c[0]), p), ey = lerp(y(q[1]), y(c[1]), p), len = Math.hypot(x(c[0]) - x(q[0]), y(c[1]) - y(q[1])); m.l.setAttribute('x1', x(q[0])); m.l.setAttribute('y1', y(q[1])); m.l.setAttribute('x2', ex); m.l.setAttribute('y2', ey); m.l.setAttribute('opacity', 1);
            if (len > 90 && p >= 1) { const u = j ? .36 : .62; m.t.textContent = f2(Math.sqrt(ML.d2(q, c))); m.t.setAttribute('x', lerp(x(q[0]), x(c[0]), u) + (j ? 20 : -20)); m.t.setAttribute('y', lerp(y(q[1]), y(c[1]), u) + (j ? 16 : -6)); m.t.setAttribute('opacity', 1); } }); }
      };
      anim = tween(animate ? (f.k === 'move' ? 900 : 480) : 0, at); dots.forEach((d, i) => d.col = c1[i]);
      // 表格
      th1.textContent = `到 C1 (${Cd[0].map(f2).join(', ')})`; th2.textContent = `到 C2 (${Cd[1].map(f2).join(', ')})`;
      X.forEach((p, i) => { const r = rows[i], ok = known(i), d = [0, 1].map(j => Math.sqrt(ML.d2(p, Cd[j]))), ch = ok && old && old[i] !== lab[i];
        r.a.textContent = ok ? f2(d[0]) : '…'; r.b.textContent = ok ? f2(d[1]) : '…'; r.a.className = 'num' + (ok && lab[i] === 0 ? ' near' : ''); r.b.className = 'num' + (ok && lab[i] === 1 ? ' near' : '');
        r.c.innerHTML = ''; if (ok) r.c.append(dot(COL[lab[i]]), '群 ' + (lab[i] + 1) + (ch ? '（換群）' : '')); else r.c.append('…');
        r.tr.className = f.k === 'one' && i === f.i || f.k === 'all' && ch ? 'now' : ''; });
      const nt = moved ? f.t : Math.max(0, f.t - 1);
      traj.innerHTML = ''; traj.append(h('tr', null, ['輪次', 'C1', 'C2'].map(c => h('th', null, c))), ...H.map((q, i) => h('tr', { style: { visibility: i > nt ? 'hidden' : 'visible' } }, h('td', null, i ? `第 ${i} 輪後` : '起始'), h('td', { class: 'mono' }, co(q.C[0])), h('td', { class: 'mono' }, co(q.C[1])))));
      // 算給你看
      calc.innerHTML = '';
      const ln = (...a) => calc.append(h('div', null, ...a)), m = t => h('span', { class: 'm' }, t);
      if (f.k === 'start') { ln(h('b', null, '起始　'), `C1 放在 ${co(Cp[0])}，C2 放在 ${co(Cp[1])}。`); ln('六個點都還沒有歸屬（灰色）。'); }
      if (f.k === 'one') { const p = X[f.i], d = [0, 1].map(j => Math.sqrt(ML.d2(p, Cd[j])));
        ln(h('b', null, `第 1 輪　① 指派 ${N[f.i]}`)); [0, 1].forEach(j => ln(m(`到 C${j + 1} = √((${p[0]}−${Cd[j][0]})² + (${p[1]}−${Cd[j][1]})²) = ${f2(d[j])}`))); ln(`C${lab[f.i] + 1} 比較近 → ${N[f.i]} 歸群 ${lab[f.i] + 1}`); }
      if (f.k === 'all') { const ch = X.map((_, i) => i).filter(i => old[i] !== lab[i]); ln(h('b', null, `第 ${f.t} 輪　① 重新指派`)); ln('用移動後的中心，把六個點的距離重算一次。'); ln(ch.length ? `${ch.map(i => N[i] + ' 改歸群 ' + (lab[i] + 1)).join('、')}。` : '沒有人換群。'); }
      if (f.k === 'move') { ln(h('b', null, `第 ${f.t} 輪　② 更新中心`)); [0, 1].forEach(j => { const g = X.map((_, i) => i).filter(i => lab[i] === j); if (g.length) ln(m(`C${j + 1} = ${g.map(i => N[i]).join('、')} 的平均 = (${[0, 1].map(k => g.length > 1 ? `(${g.map(i => X[i][k]).join('+')})/${g.length}` : X[g[0]][k]).join(', ')}) = ${co(H[f.t].C[j])}`)); }); }
      if (f.k === 'end') { ln(h('b', null, '收斂')); ln(`第 ${last} 輪中心不再移動，停止。Inertia = `, m(km.inertia.toFixed(3))); }
      msg.textContent = f.k === 'start' ? '起始中心已選好。每一輪做兩件事：① 每點歸給最近的中心　② 中心移到該群的平均位置。' : f.k === 'end' || (f.k === 'move' && f.t === last) ? `第 ${last} 輪中心不再移動 → 收斂。最終：群1 = {${N.split('').filter((_, i) => lab[i] === 0).join(' ')}}、群2 = {${N.split('').filter((_, i) => lab[i] === 1).join(' ')}}；Inertia = ${km.inertia.toFixed(3)}。` : init === 'bad' && f.t === 1 ? '起始中心都在左下角，第 1 輪把 B 分到群 2，分錯了。但中心移動後，下一輪會自己修正（講義第 16–17 頁）。' : f.k === 'move' ? '中心移到該群成員的平均位置。' : '中心移動了，重新把每個點歸給最近的中心。';
    }
    build(); cen.forEach((c, j) => c.p = H[0].C[j].slice()); show(false);
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: i => ({ start: 1500, one: 1500, all: 2200, move: 2300, end: 1500 })[F[i].k] });
    const out = h('div', null, h('div', { class: 'row' }, h('span', { style: small }, '起始中心'), seg([['bad', 'A、B（刻意選差）'], ['good', 'A、D'], ['weird', 'D、E']], () => init, v => { init = v; }, () => { p.stop(); build(); show(true); p.sync(); })),
      p.el, h('div', { class: 'grid2 stage' }, box, h('div', null, calc, h('div', { class: 'tscroll' }, table), h('div', { class: 'tscroll', style: { marginTop: '8px' } }, traj))), msg);
    $('#w-hand').append(out); autoplay(box, p);
  })();

  // ================= 04 在 180 筆資料上一步步跑 =================
  (function () {
    const X = M3.blobs.X; let k = 3, seed = 2, fi = 0, H, anim = null, cen = [], cols = X.map(() => GR);
    const W = 520, HH = 430, x = scale(0, 10, 14, W - 14), y = scale(0, 10, HH - 14, 14), box = h('div'), sv = svgBox(box, W, HH);
    s('rect', { x: 14, y: 14, width: W - 28, height: HH - 28, rx: 10, fill: '#f7faff', stroke: '#dce3ed' }, sv);
    const gT = s('g', null, sv), dots = X.map(p => s('circle', { cx: x(p[0]), cy: y(p[1]), r: 4.2, fill: GR, 'fill-opacity': .85 }, sv)), gC = s('g', null, sv);
    const kR = kpi('目前輪次', ''), kI = kpi('Inertia', ''), kC = kpi('這一步換群', ''), head = h('b', { style: { fontSize: '16px' } }), msg = h('div', { class: 'note', style: { fontSize: '14px' } });
    function build() { const r = rng(seed * 101), init = Array.from({ length: k }, () => [r() * 10, r() * 10]); H = ML.kmeans(X, k, { init }).hist; fi = 0; gC.innerHTML = ''; gT.innerHTML = ''; cen = H[0].C.map((c, j) => { const g = s('g', null, gC); cross(g, 6, COL[j]); return { g, p: c.slice(), t: s('polyline', { points: '', fill: 'none', stroke: '#14274a', 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, gT) }; }); }
    // 影格：0 起始；2t−1 第 t 輪指派；2t 第 t 輪移動中心
    function show(animate) {
      if (anim) anim.stop();
      const last = H.length - 1, t = Math.ceil(fi / 2), mv = fi > 0 && fi % 2 === 0, Cp = H[fi === 0 ? 0 : mv ? t : t - 1].C, lab = t ? H[t].lab : null, prev = t > 1 ? H[t - 1].lab : null;
      const from = cen.map(c => c.p.slice()), c1 = X.map((_, i) => lab ? COL[lab[i]] : GR), c0 = cols; cols = c1;
      const base = cen.map((_, c) => H.slice(0, Math.max(1, t)).map(q => `${x(q.C[c][0])},${y(q.C[c][1])}`).join(' '));
      const diff = X.map((_, i) => i).filter(i => c0[i] !== c1[i]);
      anim = tween(animate ? (mv ? 700 : 450) : 0, p => { cen.forEach((c, j) => { c.p = [lerp(from[j][0], Cp[j][0], p), lerp(from[j][1], Cp[j][1], p)]; c.g.setAttribute('transform', `translate(${x(c.p[0])} ${y(c.p[1])})`); c.t.setAttribute('points', base[j] + ` ${x(c.p[0])},${y(c.p[1])}`); }); diff.forEach(i => { dots[i].setAttribute('fill', p >= 1 ? c1[i] : col3(c0[i], c1[i], p)); dots[i].setAttribute('r', 4.2 + 3 * Math.sin(Math.PI * p)); }); });
      dots.forEach((d, i) => { if (!diff.includes(i)) { d.setAttribute('fill', c1[i]); d.setAttribute('r', 4.2); } });
      kR.v.textContent = `${t} / ${last}`; kI.v.textContent = lab ? fmt(X.reduce((q, z, i) => q + ML.d2(z, Cp[lab[i]]), 0), 1) : '—';
      kC.v.textContent = !lab ? '—' : mv ? '0 人' : `${prev ? lab.filter((l, i) => l !== prev[i]).length : X.length} 人`;
      head.textContent = fi === 0 ? '起始：中心隨機放' : mv ? `第 ${t} 輪　② 中心移到成員的平均位置` : `第 ${t} 輪　① 每點歸給最近的中心`;
      msg.textContent = fi === 2 * last ? '沒有人換群，停止（收斂）。多換幾次起始中心：結果偶爾會不同，例如兩個中心擠在同一團。所以 AI Studio 要設 max runs，多跑幾次，取 Inertia 最小的那次。' : '虛線是中心移動的軌跡：每一輪都移向該群所有點的平均位置。';
    }
    build(); show(false);
    const p = player({ count: () => 2 * (H.length - 1) + 1, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 1100 });
    const again = () => { p.stop(); build(); show(false); p.sync(); };
    $('#w-steps').append(h('div', { class: 'row' }, slider('K', 2, 5, 1, () => k, v => k = v, again), h('button', { class: 'btn sm', onclick: () => { seed++; again(); p.play(); } }, '隨機換起始中心'), h('button', { class: 'btn sm', onclick: () => { p.stop(); p.go(1e9); } }, '跑到收斂')), p.el,
      h('div', { class: 'grid2 stage' }, box, h('div', null, head, h('div', { class: 'kpi', style: { marginTop: '10px' } }, kR.box, kI.box, kC.box), msg, h('p', { class: 'ai' }, '優點：快，中心點可以當成該群的代表。限制：要先給 K；適合圓團、大小相近的群；怕極端值；結果會隨起始中心改變（講義第 18 頁）。'))));
    autoplay(box, p);
  })();

  // ================= 03 縮放：K-Means 眼中的距離 =================
  (function () {
    const { X, Z, lab: L } = M3.SC;
    const W = 860, HH = 340, box = h('div'), sv = svgBox(box, W, HH), PX = 40, PW = W - 80, mid = 158;
    s('rect', { x: 20, y: 12, width: W - 40, height: 292, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv);
    // 兩軸用同一把尺：畫面上的距離＝演算法算的距離
    const mi = S.mean(X.map(p => p[1])), ma = S.mean(X.map(p => p[0])), uR = PW / 1300, uZ = 66;
    const pos = { raw: X.map(p => [W / 2 + (p[1] - 750) * uR, mid - (p[0] - ma) * uR]), z: Z.map(p => [W / 2 + p[1] * uZ, mid - p[0] * uZ]) };
    const dots = X.map(() => s('circle', { r: 4.6, 'fill-opacity': .82 }, sv));
    s('text', { x: W - 34, y: 296, 'text-anchor': 'end', text: '收入 →', style: 'font-size:14px' }, sv); s('text', { x: 34, y: 34, text: '↑ 年齡', style: 'font-size:14px' }, sv);
    const bar = s('line', { x1: 40, x2: 40, y1: 324, y2: 324, stroke: '#14274a', 'stroke-width': 4, 'stroke-linecap': 'round' }, sv), bt = s('text', { x: 40, y: 329, style: 'font-size:14px;fill:#14274a' }, sv);
    let mode = 'raw', cur = pos.raw.map(q => q.slice()), an = null, cc = L.raw.map(l => COL[l]);
    const pu = m => Math.round(M3.purity(L[m], M3.SC.T, 3) * 100), cap = h('div', { class: 'note', style: { fontSize: '14px' } });
    function show(d) { if (an) an.stop(); const a = cur.map(q => q.slice()), b = pos[mode], c0 = cc, c1 = L[mode].map(l => COL[l]), bl = mode === 'raw' ? 100 * uR : uZ, b0 = +bar.getAttribute('x2') - 40; cc = c1;
      an = tween(d ? 1300 : 0, p => { cur = a.map((q, i) => [lerp(q[0], b[i][0], p), lerp(q[1], b[i][1], p)]); dots.forEach((e, i) => { e.setAttribute('cx', cur[i][0]); e.setAttribute('cy', cur[i][1]); e.setAttribute('fill', p >= 1 ? c1[i] : col3(c0[i], c1[i], p)); }); const w = lerp(b0, bl, p); bar.setAttribute('x2', 40 + w); bt.setAttribute('x', 50 + w); });
      bt.textContent = mode === 'raw' ? '100（收入差 100 千元，或年齡差 100 歲，都是這麼長）' : '1 個標準差（收入、年齡都是這麼長）';
      cap.textContent = mode === 'raw' ? `未縮放：兩欄用同一把尺量，年齡被壓成扁扁一條，看起來幾乎沒有差別。K-Means 只能沿著收入切，純度 ${pu('raw')}%。` : `Z-Score 後：兩欄都換成「離平均幾個標準差」，年齡的差距出來了，三群自然分開，純度 ${pu('z')}%。`; }
    show(false);
    const sg = seg([['raw', '未縮放'], ['z', 'Z-Score 後']], () => mode, v => mode = v, () => show(true));
    $('#w-scale').prepend(h('div', { class: 'row' }, h('b', { style: { fontSize: '16px' } }, 'K-Means 眼中的距離'), sg, h('span', { style: small }, '切換看看，同一批人怎麼移動')), h('div', { style: { overflowX: 'auto' } }, box), cap, h('b', { style: { display: 'block', margin: '18px 0 8px', fontSize: '16px' } }, '畫在一般座標軸上，並排比較'));
    let done = false; if (!RM && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !done) { done = true; io.disconnect(); setTimeout(() => { if (mode === 'raw') sg.lastChild.click(); }, 1800); } }, { threshold: .6 }); io.observe(box); sg.addEventListener('pointerdown', () => { done = true; }); }
  })();

  // ================= 05 手算一個點的 Silhouette =================
  (function () {
    const X = [[2, 2], [3, 3], [2.5, 2], [8, 8], [9, 7], [8.5, 9]], N = 'ABCDEF', lab = [0, 0, 0, 1, 1, 1]; let p = 0, an = null;
    const W = 480, HH = 420, x = scale(0, 10, 30, W - 12), y = scale(0, 10, HH - 40, 12), box = h('div'), sv = svgBox(box, W, HH);
    axes(sv, x, y, 0, 10, 0, 10, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], '特徵 1', '特徵 2');
    const gl = s('g', null, sv), LP = [[-15, 19], [13, -8], [12, 19], [-20, 4], [14, 5], [13, -6]];
    const ring = s('circle', { r: 15, fill: 'none', stroke: '#e08a2c', 'stroke-width': 3, cx: x(2), cy: y(2) }, sv);
    X.forEach((q, i) => { const c = s('circle', { cx: x(q[0]), cy: y(q[1]), r: 8, fill: COL[lab[i]], stroke: '#fff', 'stroke-width': 1.5, style: 'cursor:pointer' }, sv); c.addEventListener('click', () => sg.children[i].click()); s('text', { x: x(q[0]) + LP[i][0], y: y(q[1]) + LP[i][1], text: N[i], style: `font-size:15px;font-weight:700;fill:#14274a;${halo}` }, sv); });
    const calc = h('div', { class: 'mv-calc' }), meter = h('div');
    const msv = svgBox(meter, 460, 66); s('rect', { x: 20, y: 24, width: 210, height: 12, fill: '#f3cfcf' }, msv); s('rect', { x: 230, y: 24, width: 210, height: 12, fill: '#cfe6d6' }, msv);
    [[-1, '−1 可能分錯'], [0, '0 在邊界'], [1, '分得很好 +1']].forEach(([v, t], i) => s('text', { x: [20, 230, 440][i], y: 56, 'text-anchor': ['start', 'middle', 'end'][i], text: t, style: 'font-size:13px' }, msv));
    const nd = s('circle', { cx: 230, cy: 30, r: 9, fill: '#14274a', stroke: '#fff', 'stroke-width': 2 }, msv), nt = s('text', { x: 230, y: 14, 'text-anchor': 'middle', style: 'font-size:14px;font-weight:700;fill:#14274a' }, msv);
    function draw(d) { if (an) an.stop(); gl.innerHTML = '';
      const oi = [0, 1, 2, 3, 4, 5].filter(i => i !== p), own = oi.filter(i => lab[i] === lab[p]), oth = oi.filter(i => lab[i] !== lab[p]), D = i => Math.sqrt(ML.d2(X[p], X[i]));
      const da = own.map(D), db = oth.map(D), a = S.mean(da), b = S.mean(db), v = (b - a) / Math.max(a, b);
      const ln = oi.map(i => ({ i, o: own.includes(i), l: s('line', { x1: x(X[p][0]), y1: y(X[p][1]), stroke: own.includes(i) ? COL[lab[p]] : '#e08a2c', 'stroke-width': own.includes(i) ? 3.4 : 2, 'stroke-dasharray': own.includes(i) ? null : '6 4' }, gl) }));
      const rx = +ring.getAttribute('cx'), ry = +ring.getAttribute('cy'), n0 = +nd.getAttribute('cx');
      an = tween(d ? 800 : 0, q => { ln.forEach(z => { const g = z.o ? Math.min(1, q * 2) : Math.max(0, q * 2 - 1); z.l.setAttribute('x2', lerp(x(X[p][0]), x(X[z.i][0]), g)); z.l.setAttribute('y2', lerp(y(X[p][1]), y(X[z.i][1]), g)); }); const g = Math.min(1, q * 2); ring.setAttribute('cx', lerp(rx, x(X[p][0]), g)); ring.setAttribute('cy', lerp(ry, y(X[p][1]), g)); const nx = lerp(n0, 230 + 210 * v, q); nd.setAttribute('cx', nx); nt.setAttribute('x', Math.min(410, nx)); });
      nt.textContent = `s(${N[p]}) = ${v.toFixed(3)}`; calc.innerHTML = '';
      calc.append(h('div', { class: 'm' }, h('b', null, '實線 a'), ` = 同群平均距離 = (${da.map(t => t.toFixed(3)).join(' + ')}) / ${da.length} = ${a.toFixed(3)}`), h('div', { class: 'm' }, h('b', null, '虛線 b'), ` = 最近他群平均距離 = (${db.map(t => t.toFixed(2)).join(' + ')}) / ${db.length} = ${b.toFixed(3)}`), h('div', { class: 'm', style: { fontWeight: 700, fontSize: '15.5px', marginTop: '4px' } }, `s(${N[p]}) = (${b.toFixed(3)} − ${a.toFixed(3)}) / ${Math.max(a, b).toFixed(3)} = ${v.toFixed(3)}`)); }
    const sg = seg(N.split('').map((n, i) => [i, n]), () => p, v => p = v, () => draw(true));
    $('#w-sil').append(h('div', { class: 'row', style: { marginBottom: '10px' } }, h('span', { style: small }, '選一個點（也可以點圖上的點）'), sg), h('div', { class: 'grid2 stage' }, box, h('div', null, calc, meter, h('div', { class: 'concept' }, h('div', null, h('b', null, 'a 越小越好'), '與自己群其他成員的平均距離'), h('div', null, h('b', null, 'b 越大越好'), '與最近另一群全部成員的平均距離'), h('div', null, h('b', null, '整體 Silhouette'), '每點的 s 取平均；AI Studio 內建沒有，可用 Execute Python（sklearn silhouette_score）')))));
    draw(false);
  })();

  // ================= 10 Isolation Forest：一刀一刀切 =================
  (function () {
    const X = M3.AN, DENSE = 86; let sel = 181, seed = 1, fi = 0, cuts, avg, an = null;
    const W = 480, HH = 420, x = scale(0, 10, 14, W - 14), y = scale(0, 10, HH - 14, 14), box = h('div'), sv = svgBox(box, W, HH);
    s('rect', { x: 14, y: 14, width: W - 28, height: HH - 28, fill: '#f1f4f9' }, sv);
    const rg = s('rect', { fill: '#fff', stroke: '#14274a', 'stroke-width': 2.6 }, sv), gc = s('g', null, sv);
    const dots = X.map((p, i) => { const c = s('circle', { cx: x(p[0]), cy: y(p[1]), r: 4, style: 'cursor:pointer' }, sv); s('title', { text: '點我追蹤' }, c); c.addEventListener('click', () => { sel = i; seed = 1; again(true); }); return c; });
    const kN = kpi('切了幾刀', ''), kL = kpi('框裡還有幾個點', ''), kA = kpi('100 次平均刀數', ''), head = h('b', { style: { fontSize: '16px' } }), msg = h('div', { class: 'note', style: { fontSize: '14px' } });
    let rc = [0, 10, 0, 10];
    function build() { const r = rng(seed * 37 + sel); let b = [0, 10, 0, 10], ids = X.map((_, i) => i); cuts = [{ box: b.slice(), ids }];
      while (ids.length > 1 && cuts.length <= 40) { const j = r() < .5 ? 0 : 1, lo = Math.min(...ids.map(i => X[i][j])), hi = Math.max(...ids.map(i => X[i][j])); if (lo === hi) break; const c = lo + r() * (hi - lo), left = X[sel][j] < c, pb = b.slice(); ids = ids.filter(i => (X[i][j] < c) === left); if (j === 0) { if (left) b[1] = c; else b[0] = c; } else { if (left) b[3] = c; else b[2] = c; } cuts.push({ j, c, pb, box: b.slice(), ids }); }
      let t = 0; for (let q = 0; q < 100; q++) { const rr = rng(q * 7 + 3 + sel); let ii = X.map((_, i) => i), c = 0; while (ii.length > 1 && c < 40) { const j = rr() < .5 ? 0 : 1, lo = Math.min(...ii.map(i => X[i][j])), hi = Math.max(...ii.map(i => X[i][j])); if (lo === hi) break; const v = lo + rr() * (hi - lo), l = X[sel][j] < v; ii = ii.filter(i => (X[i][j] < v) === l); c++; } t += c; } avg = t / 100; fi = 0; }
    function show(d) { if (an) an.stop(); const f = cuts[fi], inn = new Set(f.ids), a = rc.slice(), b = f.box; gc.innerHTML = ''; let nw = null;
      cuts.slice(1, fi + 1).forEach((c, i) => { const q = c.pb, l = c.j === 0 ? s('line', { x1: x(c.c), x2: x(c.c), y1: y(q[2]), y2: y(q[3]) }, gc) : s('line', { x1: x(q[0]), x2: x(q[1]), y1: y(c.c), y2: y(c.c) }, gc); const now = i === fi - 1; l.setAttribute('stroke', now ? '#e08a2c' : C.blue); l.setAttribute('stroke-width', now ? 3.4 : 1.2); if (now) nw = [l, c.j === 0 ? 'y2' : 'x2', c.j === 0 ? y(q[2]) : x(q[0]), c.j === 0 ? y(q[3]) : x(q[1])]; });
      dots.forEach((e, i) => { e.setAttribute('fill', i === sel ? C.bad : inn.has(i) ? '#4a6fa8' : '#c3cedd'); e.setAttribute('r', i === sel ? 8 : 4); });
      an = tween(d ? 600 : 0, p => { if (nw) nw[0].setAttribute(nw[1], lerp(nw[2], nw[3], Math.min(1, p * 2))); const g = Math.max(0, p * 2 - 1), k = p >= 1 ? 1 : nw ? g : p; rc = a.map((v, i) => lerp(v, b[i], k)); rg.setAttribute('x', x(rc[0])); rg.setAttribute('y', y(rc[3])); rg.setAttribute('width', x(rc[1]) - x(rc[0])); rg.setAttribute('height', y(rc[2]) - y(rc[3])); });
      kN.v.textContent = fi; kL.v.textContent = f.ids.length; kA.v.textContent = avg.toFixed(1); kA.v.className = 'v ' + (avg < 6 ? 'bad' : '');
      const end = fi === cuts.length - 1;
      head.textContent = fi === 0 ? '還沒切：184 個點都在框裡' : `第 ${fi} 刀：${f.j ? '橫' : '直'}切，框裡剩 ${f.ids.length} 個點` + (end ? ' → 孤立了' : '');
      msg.textContent = avg < 6 ? '離群的點：三刀左右就被單獨隔開 → 異常分數高。' : '密集區的點：要切很多刀，框裡才只剩它自己 → 正常。'; }
    build(); show(false);
    const p = player({ count: () => cuts.length, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 1000 });
    const again = go => { p.stop(); build(); show(false); p.sync(); if (go) p.play(); };
    $('#w-iso').append(h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { sel = DENSE; seed = 1; again(true); } }, '追蹤密集區的點'), h('button', { class: 'btn sm', onclick: () => { sel = 181; seed = 1; again(true); } }, '追蹤離群點'), h('button', { class: 'btn sm', onclick: () => { seed++; again(true); } }, '重新隨機切一次')), p.el,
      h('div', { class: 'grid2 stage' }, box, h('div', null, head, h('div', { class: 'kpi', style: { marginTop: '10px' } }, kN.box, kL.box, kA.box), msg, h('p', { class: 'ai' }, '橘線＝剛切的一刀（隨機選一個特徵、在範圍內隨機選切點），粗框＝追蹤點目前所在、還沒被切開的區域。重複很多棵樹，取平均刀數：越少，異常分數越高。不必算距離，欄位多也能用。講義第 47 頁就是「密集區的點」與「離群點」這兩張圖（同一份 184 筆資料）。'))));
    autoplay(box, p);
  })();

  Motion.init({ skip: ['p12', 'p13', 'p14'] });
})();
