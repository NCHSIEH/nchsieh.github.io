/* M2-1 逐步動畫（2026-12-28）：w-ols、w-lever、w-coll、w-poly、w-cv
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, fmt, C, rng, randn, seg, slider, check, scale, svgBox } = U, { tween, lerp, player, autoplay, RM } = Motion;
  const GR = '#93a3b8', NAVY = '#14274a', OR = '#e08a2c', fs14 = { fontSize: '14px' }, FOLD = ['#2c67b5', '#c8561b', '#2c7a4b', '#6b49a8', '#bc3838', '#0e7a84', '#906212', '#c23b79', '#4a5b75', '#5b8def'];
  document.head.append(h('style', null, '#w-eda svg text,#w-log svg text{paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}#w-tasks .tag{align-self:center}.m21-w{overflow-x:auto}.m21-w svg.chart{min-width:620px}.m21-sl label.ctl{flex-wrap:nowrap;white-space:nowrap}.m21-sl input{min-width:70px;flex:1 1 110px}.m21-fold{min-height:27px;display:flex;align-items:center;gap:8px;padding:2px 4px;border-radius:6px}.m21-fold.now{background:#fff3df}.m21-fold i{flex:1;height:18px;border-radius:4px;background:#d6e4f3;transition:background .3s}'));
  const kpi = (k, v, cls) => { const e = h('div', { class: 'v ' + (cls || '') }, v), t = h('div', { class: 'k' }, k); return { box: h('div', null, t, e), v: e, k: t }; };
  const wide = b => h('div', { class: 'm21-w' }, b), T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || NAVY}` }, g);
  let cid = 0;
  /* 座標軸：回傳裁切過的繪圖層 */
  function plot(sv, x, y, xr, yr, xt, yt, xl, yl) {
    xt.forEach(t => { s('line', { x1: x(t), x2: x(t), y1: y(yr[0]), y2: y(yr[1]), class: 'grid' }, sv); s('text', { x: x(t), y: y(yr[0]) + 17, 'text-anchor': 'middle', text: t }, sv); });
    yt.forEach(t => { s('line', { x1: x(xr[0]), x2: x(xr[1]), y1: y(t), y2: y(t), class: 'grid' }, sv); s('text', { x: x(xr[0]) - 7, y: y(t) + 4, 'text-anchor': 'end', text: t }, sv); });
    s('path', { d: `M${x(xr[0])},${y(yr[1])} V${y(yr[0])} H${x(xr[1])}`, fill: 'none', class: 'axis' }, sv);
    if (xl) s('text', { x: x(xr[1]), y: y(yr[0]) + 34, 'text-anchor': 'end', text: xl }, sv);
    if (yl) s('text', { x: x(xr[0]) + 7, y: y(yr[1]) + 12, text: yl }, sv);
    const id = 'm21c' + (++cid), cp = s('clipPath', { id }, s('defs', null, sv)); s('rect', { x: x(xr[0]), y: y(yr[1]), width: x(xr[1]) - x(xr[0]), height: y(yr[0]) - y(yr[1]) }, cp);
    return s('g', { 'clip-path': `url(#${id})` }, sv);
  }
  const rmse = (y, p) => Math.sqrt(S.mean(y.map((v, i) => (v - p[i]) ** 2)));
  const fitLine = (x, y) => { const b = ML.ols(x.map(v => [v]), y); return { a: b[0], b: b[1] }; };

  // ================= 03 最小平方法手算：五位病人 =================
  (function () {
    const D0 = window.M21.OLS_D, D = D0.map(r => r.slice()); let q, an = null, cur = null;
    const F = [['mean'], ...D.map((_, i) => ['dev', i]), ['slope'], ['tot'], ['sse'], ['res']]; let fi = F.length - 1;
    const W = 500, H = 370, box = h('div'); let sv, X, Y, el;
    const inputs = D.map((d, i) => [1, 2].map(j => { const e = h('input', { type: 'number', value: d[j], style: { width: '58px' }, 'aria-label': `${d[0]} ${j === 1 ? '年齡' : '天數'}` }); e.onchange = () => { const v = parseFloat(e.value); if (!isNaN(v)) { D[i][j] = v; reset(); } }; return e; }));
    const cells = D.map(() => Array.from({ length: 6 }, () => h('td', { class: 'num' }))), rows = D.map((d, i) => h('tr', null, h('td', null, d[0]), inputs[i].map(e => h('td', null, e)), cells[i])), sum = Array.from({ length: 8 }, () => h('td', { class: 'num', style: { fontWeight: 700 } }));
    const table = h('table', { class: 'dt' }, h('tr', null, ['病人', '年齡 x', '天數 y', 'x−x̄', 'y−ȳ', '(x−x̄)(y−ȳ)', '(x−x̄)²', '預測 ŷ', '殘差 e'].map(c => h('th', null, c))), rows, h('tr', null, h('td', { style: { fontWeight: 700 } }, '合計'), sum));
    const calc = h('div', { class: 'mv-calc tall', 'aria-live': 'polite' }), k1 = kpi('SS_tot（只用平均值猜）'), k2 = kpi('SS_res（用了模型）'), k3 = kpi('R² = 1 − SS_res/SS_tot', '', 'good'), say = h('p', { class: 'ai' });
    function build() {
      const x = D.map(d => d[1]), y = D.map(d => d[2]), mx = S.mean(x), my = S.mean(y), sxy = S.sum(x.map((v, i) => (v - mx) * (y[i] - my))), sxx = S.sum(x.map(v => (v - mx) ** 2)), b = sxx ? sxy / sxx : 0, a = my - b * mx, pr = x.map(v => a + b * v), e = y.map((v, i) => v - pr[i]), sse = S.sum(e.map(v => v * v)), sst = S.sum(y.map(v => (v - my) ** 2));
      q = { x, y, mx, my, sxy, sxx, b, a, pr, e, sse, sst, r2: sst ? 1 - sse / sst : 0 };
      const X0 = Math.min(...x) - 6, X1 = Math.max(...x) + 6, Y1 = Math.max(...y) + 3; sv = svgBox(box, W, H); X = scale(X0, X1, 34, W - 10); Y = scale(0, Y1, H - 42, 10);
      const g = plot(sv, X, Y, [X0, X1], [0, Y1], U.ticks(X0, X1, 5), U.ticks(0, Y1, 5), '年齡', '住院天數');
      el = { X0, X1, mv: s('line', { x1: X(mx), x2: X(mx), y1: Y(0), y2: Y(Y1), stroke: GR, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g), mh: s('line', { x1: X(X0), x2: X(X1), y1: Y(my), y2: Y(my), stroke: C.bad, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g), dv: s('rect', { opacity: 0, stroke: OR, 'stroke-width': 2, fill: OR, 'fill-opacity': .22 }, g), sq: D.map(() => s('rect', { opacity: 0, 'fill-opacity': .26, 'stroke-width': 1.6 }, g)), re: D.map((_, i) => s('line', { x1: X(x[i]), x2: X(x[i]), y1: Y(y[i]), y2: Y(pr[i]), stroke: C.bad, 'stroke-width': 5, opacity: 0 }, g)), rt: D.map((_, i) => T(g, X(x[i]) + 11, Y(Math.min(y[i], pr[i])) + 17, (e[i] > 0 ? '+' : '') + fmt(e[i], 2), { f: 13, w: 700, c: C.bad })), ln: s('line', { x1: X(X0), x2: X(X1), stroke: C.accent, 'stroke-width': 3.2 }, g), c: s('circle', { cx: X(mx), cy: Y(my), r: 6, fill: '#fff', stroke: NAVY, 'stroke-width': 2.4 }, g), ring: s('circle', { r: 14, fill: 'none', stroke: OR, 'stroke-width': 3, opacity: 0 }, g) };
      D.forEach((d, i) => { s('circle', { cx: X(x[i]), cy: Y(y[i]), r: 5, fill: NAVY, stroke: '#fff', 'stroke-width': 1 }, g); T(g, X(x[i]) - 9, Y(y[i]) - 10, d[0], { f: 13, w: 700, a: 'end' }); });
      cur = null;
    }
    function show(anim) {
      if (an) an.stop(); const f = F[fi], k = f[0], { x, y, mx, my } = q, line = fi >= 6, base = k === 'tot' ? D.map(() => my) : q.pr, ppu = Y(0) - Y(1), sqOn = k === 'tot' || k === 'sse';
      const to = { sl: line && k !== 'tot' ? q.b : 0, lo: line && k !== 'tot' ? 1 : 0, mh: k === 'mean' || k === 'dev' || k === 'tot' ? 1 : 0, mv: k === 'mean' || k === 'dev' ? 1 : 0, sq: sqOn ? 1 : 0, re: k === 'res' ? 1 : 0, b: base.slice(), sc: k === 'tot' ? 0 : 1 }, fr = cur || to;
      if (k === 'slope') fr.lo = 1;
      const at = p => { const z = {}; for (const n in to) z[n] = n === 'b' ? to.b.map((v, i) => lerp(fr.b[i], v, p)) : lerp(fr[n], to[n], p); cur = z; const L = v => my + z.sl * (v - mx);
        el.ln.setAttribute('y1', Y(L(el.X0))); el.ln.setAttribute('y2', Y(L(el.X1))); el.ln.setAttribute('opacity', z.lo); el.mh.setAttribute('opacity', z.mh); el.mv.setAttribute('opacity', z.mv); el.c.setAttribute('opacity', z.mv || k === 'slope' ? 1 : 0);
        el.re.concat(el.rt).forEach(r => r.setAttribute('opacity', z.re)); el.sq.forEach((r, i) => { const w = Math.abs(y[i] - z.b[i]) * ppu; r.setAttribute('x', X(x[i])); r.setAttribute('y', Math.min(Y(y[i]), Y(z.b[i]))); r.setAttribute('width', w); r.setAttribute('height', w); r.setAttribute('fill', k === 'tot' ? C.bad : C.good); r.setAttribute('stroke', k === 'tot' ? C.bad : C.good); r.setAttribute('opacity', z.sq); });
        if (k === 'dev') { const i = f[1], w = (X(x[i]) - X(mx)) * p, u = (Y(y[i]) - Y(my)) * p; el.dv.setAttribute('x', X(mx) + Math.min(0, w)); el.dv.setAttribute('y', Y(my) + Math.min(0, u)); el.dv.setAttribute('width', Math.abs(w)); el.dv.setAttribute('height', Math.abs(u)); } };
      el.dv.setAttribute('opacity', k === 'dev' ? 1 : 0); el.ring.setAttribute('opacity', k === 'dev' ? 1 : 0); if (k === 'dev') { el.ring.setAttribute('cx', X(x[f[1]])); el.ring.setAttribute('cy', Y(y[f[1]])); }
      an = tween(anim ? (k === 'slope' || k === 'sse' ? 1100 : 600) : 0, at);
      D.forEach((_, i) => { const dn = k !== 'mean' && (k !== 'dev' || i <= f[1]), v = [x[i] - mx, y[i] - my, (x[i] - mx) * (y[i] - my), (x[i] - mx) ** 2, q.pr[i], q.e[i]]; v.forEach((t, j) => { const on = j < 4 ? dn : line; cells[i][j].textContent = on ? (j === 5 && t > 0 ? '+' : '') + fmt(t, j >= 4 ? 2 : 1) : '…'; cells[i][j].className = 'num' + (j === 5 && line ? ' hl' : ''); }); rows[i].className = k === 'dev' && i === f[1] ? 'now' : ''; });
      const all = line || (k === 'dev' && f[1] === D.length - 1); ['x̄=' + fmt(mx, 1), 'ȳ=' + fmt(my, 1), '', '', all ? fmt(q.sxy, 1) : '…', all ? fmt(q.sxx, 1) : '…', '', line ? 'SSE ' + fmt(q.sse, 3) : '…'].forEach((t, i) => sum[i].textContent = t);
      calc.innerHTML = ''; const ln = (...t) => calc.append(h('div', null, ...t)), m = t => h('span', { class: 'm' }, t), sg = v => (v < 0 ? '−' : '') + fmt(Math.abs(v), 1), eq = `ŷ = ${q.a.toFixed(2)} ${q.b < 0 ? '−' : '+'} ${Math.abs(q.b).toFixed(4)} x`;
      if (k === 'mean') { ln(h('b', null, '① 先找中心')); ln(m(`平均年齡 x̄ = ${fmt(mx, 1)}，平均天數 ȳ = ${fmt(my, 1)}`)); ln('迴歸線一定通過這個中心點（白圈）。'); }
      if (k === 'dev') { const i = f[1], a = x[i] - mx, b = y[i] - my; ln(h('b', null, `② ${D[i][0]} 離中心多遠`)); ln(m(`年齡差 ${sg(a)}，天數差 ${sg(b)}`)); ln(m(`相乘 = ${sg(a * b)}（橘框面積）；年齡差平方 = ${fmt(a * a, 1)}`)); ln(a * b >= 0 ? '兩個差同方向：支持「年齡越大、住越久」。' : '兩個差反方向：把斜率往下拉。'); }
      if (k === 'slope' || k === 'res') { ln(h('b', null, k === 'slope' ? '③ 相除得到斜率，線繞著中心轉過去' : '⑥ 殘差：每位病人差多少（紅線與數字）')); ln(m(`斜率 b = ${fmt(q.sxy, 1)} ÷ ${fmt(q.sxx, 1)} = ${q.b.toFixed(4)}`)); ln(m(`截距 a = ${fmt(my, 2)} − ${q.b.toFixed(4)} × ${fmt(mx, 1)} = ${q.a.toFixed(2)}`)); ln(h('span', { class: 'm', style: { fontWeight: 700, fontSize: '16px' } }, eq)); }
      if (k === 'tot') { ln(h('b', null, '④ 只用平均值猜，會錯多少')); ln('每個紅方塊＝一位病人的誤差平方。'); ln(m(`SS_tot = 方塊面積加起來 = ${fmt(q.sst, 2)}`)); }
      if (k === 'sse') { ln(h('b', null, '⑤ 換成迴歸線，方塊縮小了')); ln(m(`SS_res = ${fmt(q.sse, 3)}`)); ln(m(`R² = 1 − ${fmt(q.sse, 3)} ÷ ${fmt(q.sst, 2)} = ${q.r2.toFixed(3)}`)); ln('R²＝誤差平方少掉的比例。'); }
      k1.v.textContent = fi >= 7 ? fmt(q.sst, 2) : '—'; k2.v.textContent = fi >= 8 ? fmt(q.sse, 3) : '—'; k3.v.textContent = fi >= 8 ? q.r2.toFixed(3) : '—';
      say.textContent = `解讀：在樣本年齡範圍內，年齡每增 1 歲，預測住院平均增加約 ${q.b.toFixed(2)} 天。截距是 0 歲時的預測值，沒有現實意義。R² 的本質：跟直接用平均值猜相比，模型好多少。本例只有五筆且刻意造得線性；真實醫療資料 R² 常在 0.2–0.6。`;
      if (sgm) Array.from(sgm.children).forEach((b, i) => b.classList.toggle('on', ['res', 'tot', 'sse'][i] === k));
    }
    let sgm = null, view = 'res'; build(); show(false);
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: i => ({ mean: 1800, dev: 1900, slope: 2600, tot: 2400, sse: 2600, res: 1500 })[F[i][0]] });
    function reset() { p.stop(); build(); fi = F.length - 1; show(false); p.sync(); }
    sgm = seg([['res', '殘差'], ['tot', 'SS_tot 方塊'], ['sse', 'SS_res 方塊']], () => view, v => view = v, () => { p.stop(); p.go(F.findIndex(f => f[0] === view)); });
    $('#w-ols').append(h('div', { class: 'row', style: { marginBottom: '8px' } }, h('button', { class: 'btn sm', onclick: () => { D0.forEach((d, i) => { D[i] = d.slice(); inputs[i][0].value = d[1]; inputs[i][1].value = d[2]; }); reset(); } }, '還原講義數字'), h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, '試試：把 P5 的天數改成 4，看 R² 掉多少。')), p.el, h('div', { class: 'tscroll' }, table),
      h('div', { class: 'grid2 stage', style: { marginTop: '12px' } }, h('div', null, h('div', { class: 'row', style: { marginBottom: '6px' } }, sgm), box), h('div', null, calc, h('div', { class: 'kpi' }, k1.box, k2.box, k3.box), say)));
    autoplay(box, p);
  })();

  // ================= 04 一個點就能扭轉整條線 =================
  (function () {
    const r = rng(41), P = []; for (let i = 0; i < 40; i++) { const a = 40 + r() * 45; P.push({ x: a, y: .6 + .115 * a + 1.1 * randn(r) }); }
    let inc = false, py = 3, an = null; const px = 95, L0 = fitLine(P.map(p => p.x), P.map(p => p.y));
    const W = 540, H = 360, box = h('div'), sv = svgBox(box, W, H), x = scale(38, 100, 32, W - 10), y = scale(0, 15, H - 42, 10), g = plot(sv, x, y, [38, 100], [0, 15], [40, 50, 60, 70, 80, 90, 100], [0, 5, 10, 15], '年齡', '住院天數');
    P.forEach(p => s('circle', { cx: x(p.x), cy: y(p.y), r: 4, fill: GR, 'fill-opacity': .8 }, g));
    s('line', { x1: x(38), y1: y(L0.a + L0.b * 38), x2: x(100), y2: y(L0.a + L0.b * 100), stroke: C.accent, 'stroke-width': 2.6 }, g);
    const gi = s('g', { opacity: 0 }, g), wedge = s('path', { fill: C.bad, 'fill-opacity': .1 }, gi), l1 = s('line', { x1: x(38), x2: x(100), stroke: C.bad, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, gi), pull = s('line', { x1: x(px), x2: x(px), stroke: OR, 'stroke-width': 3, 'stroke-dasharray': '3 3' }, gi), dot = s('circle', { cx: x(px), r: 10, fill: C.bad, stroke: '#fff', 'stroke-width': 2, style: 'cursor:ns-resize;touch-action:none' }, gi);
    const kA = kpi('不含此點斜率', '+' + L0.b.toFixed(3)), kB = kpi('含此點斜率', '—', 'bad'), kC = kpi("Cook's D（> 4/n = 0.098 值得查）", '—'), tip = h('div', { class: 'mv-calc', style: { minHeight: '112px' } });
    const go = h('button', { class: 'btn sm primary' }, '▶ 看線怎麼被拉走'), sl = slider('他的住院天數', 1, 14, .5, () => py, v => { stop(); py = v; }, () => draw(), v => v + ' 天'), ck = check('加入一位 95 歲的病人', () => inc, v => { stop(); inc = v; }, () => draw());
    const setP = v => { py = v; sl.querySelector('input').value = v; sl.querySelector('.val').textContent = (Math.round(v * 2) / 2) + ' 天'; };
    function draw() {
      const Q = P.concat([{ x: px, y: py }]), L1 = fitLine(Q.map(p => p.x), Q.map(p => p.y)), n = Q.length, mx = S.mean(Q.map(p => p.x)), sxx = S.sum(Q.map(p => (p.x - mx) ** 2)), e = Q.map(p => p.y - (L1.a + L1.b * p.x)), mse = S.sum(e.map(v => v * v)) / (n - 2), hh = 1 / n + (px - mx) ** 2 / sxx, cook = e[n - 1] ** 2 / (2 * mse) * hh / (1 - hh) ** 2;
      const A = L1.a + L1.b * 38, B = L1.a + L1.b * 100; l1.setAttribute('y1', y(A)); l1.setAttribute('y2', y(B)); dot.setAttribute('cy', y(py)); pull.setAttribute('y1', y(py)); pull.setAttribute('y2', y(L0.a + L0.b * px)); wedge.setAttribute('d', `M${x(38)},${y(L0.a + L0.b * 38)} L${x(100)},${y(L0.a + L0.b * 100)} L${x(100)},${y(B)} L${x(38)},${y(A)} Z`);
      gi.setAttribute('opacity', inc ? 1 : 0); gi.style.pointerEvents = inc ? '' : 'none'; sl.style.visibility = inc ? '' : 'hidden'; ck.querySelector('input').checked = inc;
      kB.v.textContent = inc ? (L1.b >= 0 ? '+' : '') + L1.b.toFixed(3) : '—'; kC.v.textContent = inc ? cook.toFixed(2) : '—'; kC.v.className = 'v ' + (inc && cook > 4 / 41 ? 'bad' : '');
      tip.innerHTML = ''; tip.append(h('div', null, h('b', null, inc ? `95 歲、住院 ${(Math.round(py * 2) / 2)} 天` : '40 位病人的迴歸線')), h('div', null, inc ? `照原本的趨勢，他該住 ${(L0.a + L0.b * px).toFixed(1)} 天。${Math.abs(L1.b - L0.b) < .01 ? '實際差不多，線幾乎不動。' : `差了 ${Math.abs(py - L0.a - L0.b * px).toFixed(1)} 天，把整條線往${py < L0.a + L0.b * px ? '下' : '上'}拉。`}` : '勾選「加入一位 95 歲的病人」，再上下拖動紅點。'));
    }
    function stop() { if (an) { an.stop(); an = null; go.textContent = '▶ 看線怎麼被拉走'; } }
    go.onclick = () => { if (an) { stop(); return; } inc = true; const a = 12, b = 1; setP(a); draw(); go.textContent = '⏸ 停止'; an = { stop() {} }; an = tween(5200, p => { setP(lerp(a, b, p)); draw(); }, () => { an = null; setP(1); draw(); go.textContent = '↺ 再看一次'; }); if (RM) an = null; };
    dot.addEventListener('pointerdown', ev => { ev.preventDefault(); stop(); const mv = e => { const b = sv.getBoundingClientRect(); setP(Math.round(Math.max(1, Math.min(14, y.inv((e.clientY - b.top) * H / b.height))) * 2) / 2); draw(); }, up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); });
    $('#w-lever').append(h('div', { class: 'row', style: { marginBottom: '8px' } }, go, ck, sl), h('div', { class: 'grid2 stage' }, box, h('div', null, tip, h('div', { class: 'kpi' }, kA.box, kB.box, kC.box), h('div', { class: 'note', style: fs14 }, '高槓桿：x 遠離其他資料，對線有很大的拉力；高影響：同時偏離趨勢，加入後斜率明顯改變。先查是不是輸入錯誤；確認是真實個案時，分別跑含與不含的版本並報告差異。'))));
    draw();
  })();

  // ================= 05 共線性：重抽 40 次的係數 =================
  (function () {
    const n = 60, r0 = rng(77), z = [], e = [], ny = []; for (let i = 0; i < n; i++) { z.push(randn(r0)); e.push(randn(r0)); ny.push(randn(r0)); }
    const BS = []; const rb = rng(99); for (let k = 0; k < 40; k++) BS.push(Array.from({ length: n }, () => Math.floor(rb() * n)));
    let rho = .95, fi = 40, R, an = null;
    const W = 860, H = 390, box = h('div'), sv = svgBox(box, W, H), x = scale(-3, 3, 34, 400), y = scale(-3, 3, H - 44, 38), X = scale(-2.5, 3, 484, 850), Y = scale(-2.5, 3, H - 44, 38);
    T(sv, 34, 20, '這一次抽到的 60 位（圈越大＝被抽中越多次）', { w: 700 }); T(sv, 484, 20, '每次算出的一組係數', { w: 700 });
    const g1 = plot(sv, x, y, [-3, 3], [-3, 3], [-2, 0, 2], [-2, 0, 2], '身高（標準化）', '體重（標準化）'), g2 = plot(sv, X, Y, [-2.5, 3], [-2.5, 3], [-2, -1, 0, 1, 2, 3], [-2, -1, 0, 1, 2, 3], '身高係數', '體重係數');
    s('rect', { x: X(0), y: Y(3), width: X(3) - X(0), height: Y(0) - Y(3), fill: C.good, 'fill-opacity': .07 }, g2); s('path', { d: `M${X(0)},${Y(3)} V${Y(-2.5)} M${X(-2.5)},${Y(0)} H${X(3)}`, stroke: C.bad, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g2);
    const dots = z.map(() => s('circle', { fill: C.blue, 'fill-opacity': .5, r: 4 }, g1)), cf = BS.map(() => s('circle', { r: 5.5, 'fill-opacity': .82 }, g2)); s('circle', { cx: X(.4), cy: Y(.5), r: 9, fill: 'none', stroke: NAVY, 'stroke-width': 2.8 }, g2); const ring = s('circle', { r: 11, fill: 'none', stroke: OR, 'stroke-width': 3, opacity: 0 }, g2);
    const kv = kpi('VIF ≈ 1/(1−r²)'), ks = kpi('係數標準差（身高／體重）'), kr = kpi('R²（全樣本）'), kf = kpi('翻成負的次數'), say = h('div', { class: 'mv-calc', style: { minHeight: '58px' } }), msg = h('div', { class: 'note', style: { ...fs14, minHeight: '72px' } });
    function calc() { const wgt = z.map((v, i) => rho * v + Math.sqrt(1 - rho * rho) * e[i]), yy = z.map((v, i) => .4 * z[i] + .5 * wgt[i] + 1.5 * ny[i]), coefs = BS.map(idx => { const b = ML.ols(idx.map(i => [z[i], wgt[i]]), idx.map(i => yy[i])); return [b[1], b[2]]; }), full = ML.ols(z.map((v, i) => [v, wgt[i]]), yy), pred = z.map((v, i) => full[0] + full[1] * v + full[2] * wgt[i]), my = S.mean(yy);
      R = { wgt, coefs, r2: 1 - S.sum(yy.map((v, i) => (v - pred[i]) ** 2)) / S.sum(yy.map(v => (v - my) ** 2)), sdH: S.sd(coefs.map(c => c[0])), sdW: S.sd(coefs.map(c => c[1])), vif: 1 / (1 - rho * rho) }; }
    const neg = c => c[0] < 0 || c[1] < 0;
    function show(anim, moved) {
      if (an) an.stop(); const full = fi === 40 && !anim || fi === 40, cnt = new Array(n).fill(0); if (fi && !(fi === 40 && moved !== 'step')) BS[fi - 1].forEach(i => cnt[i]++); else cnt.fill(1);
      dots.forEach((d, i) => { d.setAttribute('cx', x(z[i])); d.setAttribute('cy', y(R.wgt[i])); d.setAttribute('r', cnt[i] ? 2.6 + 2.2 * cnt[i] : 2); d.setAttribute('fill-opacity', cnt[i] ? .5 : .15); });
      const c = fi ? R.coefs[fi - 1] : null; cf.forEach((d, i) => { const q = R.coefs[i]; d.setAttribute('cx', X(q[0])); d.setAttribute('cy', Y(q[1])); d.setAttribute('fill', neg(q) ? C.bad : C.accent); d.setAttribute('opacity', i < fi ? 1 : 0); d.setAttribute('r', 5.5); });
      const step = moved === 'step' && fi; ring.setAttribute('opacity', step ? 1 : 0); if (step) { ring.setAttribute('cx', X(c[0])); ring.setAttribute('cy', Y(c[1])); an = tween(180, p => cf[fi - 1].setAttribute('r', lerp(13, 5.5, p))); }
      const flips = R.coefs.filter(neg).length, sofar = R.coefs.slice(0, fi).filter(neg).length;
      kv.v.textContent = fmt(R.vif, 1); kv.v.className = 'v ' + (R.vif > 10 ? 'bad' : R.vif > 5 ? '' : 'good'); ks.v.textContent = `${R.sdH.toFixed(2)} / ${R.sdW.toFixed(2)}`; kr.v.textContent = R.r2.toFixed(2); kf.v.textContent = `${sofar} / ${fi}`;
      say.innerHTML = ''; say.append(h('div', null, h('b', null, step ? `第 ${fi} 次重抽　` : fi ? '40 次重抽的結果　' : '準備重抽　'), step ? h('span', { class: 'm' }, `身高係數 ${c[0] >= 0 ? '+' : '−'}${Math.abs(c[0]).toFixed(2)}，體重係數 ${c[1] >= 0 ? '+' : '−'}${Math.abs(c[1]).toFixed(2)}`) : fi ? '點越散，係數越不穩。' : '從 60 位病人中抽 60 次（可重複），每次重算一組係數。', step && neg(c) ? '　→ 有係數翻成負的！' : ''));
      msg.className = 'note ' + (R.vif > 10 ? 'bad' : ''); msg.textContent = `重抽 40 次，有 ${flips} 次至少一個係數翻成負的（紅點）。黑圈是真實係數 (0.4, 0.5)。${R.vif > 10 ? '資訊高度重疊：係數不穩、正負翻轉，無法回答「哪個比較重要」——但 R² 幾乎沒變。受害的是解釋，不是預測。' : '相關不高時，係數穩定地聚在真實值附近。'}`;
    }
    calc(); show(false);
    const p = player({ count: () => 41, get: () => fi, set: i => { fi = i; show(true, 'step'); }, ms: i => i < 6 ? 900 : 260 });
    $('#w-coll').append(h('div', { class: 'row' }, slider('身高與體重的相關 r', 0, .99, .01, () => rho, v => rho = v, () => { p.stop(); fi = 40; calc(); show(false); p.sync(); }, v => (+v).toFixed(2))), p.el, say, wide(box),
      h('div', { class: 'legend', style: { margin: '4px 0 8px' } }, h('span', null, h('i', { style: { background: C.accent } }), '兩係數皆正'), h('span', null, h('i', { style: { background: C.bad } }), '至少一係數翻負'), h('span', null, '○ 真實係數 (0.4, 0.5)')), h('div', { class: 'kpi' }, kv.box, ks.box, kr.box, kf.box), msg, h('p', { class: 'ai' }, '處理三選一：刪一個、合成新變數（如 BMI）、或改用 Ridge。目的只是預測可以容忍；要解釋因素影響就必須處理。'));
    autoplay(box, p);
  })();

  // ================= 08 多項式次數實驗 =================
  (function () {
    const r = rng(26), f0 = x => 1 + 1.6 * x - .17 * x * x, TR = [], TE = [];
    for (let i = 0; i < 12; i++) { const x = .3 + r() * 7.4; TR.push({ x, y: f0(x) + .7 * randn(r) }); }
    for (let i = 0; i < 60; i++) { const x = .5 + r() * 7; TE.push({ x, y: f0(x) + .7 * randn(r) }); }
    const FN = Array.from({ length: 9 }, (_, i) => ML.polyfit(TR.map(p => p.x), TR.map(p => p.y), i + 1, 0, 8)), ALL = FN.map((f, i) => ({ d: i + 1, tr: rmse(TR.map(p => p.y), TR.map(p => f(p.x))), te: rmse(TE.map(p => p.y), TE.map(p => f(p.x))) })), best = ALL.reduce((a, b) => b.te < a.te ? b : a);
    const gx = []; for (let v = .3; v <= 7.7; v += .04) gx.push(v); const V = FN.map(f => gx.map(v => Math.max(-6, Math.min(13, f(v))))), VT = FN.map(f => TR.map(p => f(p.x)));
    let deg = 1, cur = V[0].slice(), ct = VT[0].slice(), an = null;
    const W = 860, H = 360, box = h('div'), sv = svgBox(box, W, H), x = scale(0, 8, 34, 440), y = scale(-2, 9, H - 42, 34), X = scale(1, 9, 520, 836), Y = scale(0, 4, H - 42, 34);
    T(sv, 34, 18, '曲線怎麼貼資料', { w: 700 }); T(sv, 506, 18, '複雜度曲線（RMSE）', { w: 700 });
    const g = plot(sv, x, y, [0, 8], [-2, 9], [0, 2, 4, 6, 8], [-2, 0, 2, 4, 6, 8], '特徵 x', 'y'); const xx = v => v;
    [0, 1, 2, 3, 4].forEach(t => { s('line', { x1: 506, x2: 850, y1: Y(t), y2: Y(t), class: 'grid' }, sv); s('text', { x: 500, y: Y(t) + 4, 'text-anchor': 'end', text: t }, sv); }); for (let d = 1; d <= 9; d++) s('text', { x: X(d), y: Y(0) + 17, 'text-anchor': 'middle', text: d }, sv); s('text', { x: 850, y: Y(0) + 34, 'text-anchor': 'end', text: '多項式次數' }, sv);
    TE.forEach(p => s('circle', { cx: x(p.x), cy: y(p.y), r: 3.2, fill: GR, 'fill-opacity': .5 }, g));
    const rs = TR.map(p => s('line', { x1: x(p.x), x2: x(p.x), y1: y(p.y), stroke: C.bad, 'stroke-width': 2, opacity: .55 }, g)), pl = s('polyline', { fill: 'none', 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, g); TR.forEach(p => s('circle', { cx: x(p.x), cy: y(p.y), r: 6, fill: NAVY, stroke: '#fff', 'stroke-width': 1.5 }, g));
    [['tr', GR], ['te', C.blue]].forEach(([k, c]) => s('polyline', { points: ALL.map(a => `${X(a.d)},${Y(Math.min(4, a[k]))}`).join(' '), fill: 'none', stroke: c, 'stroke-width': 3 }, sv));
    T(sv, X(best.d), Y(Math.min(4, best.te)) - 40, '甜蜜點', { a: 'middle', w: 700, c: C.accent, f: 13 }); s('path', { d: `M${X(best.d)},${Y(best.te) - 34} V${Y(best.te) - 10}`, stroke: C.accent, 'stroke-width': 2 }, sv);
    const vl = s('line', { y1: Y(4), y2: Y(0), stroke: C.amber, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, sv), d1 = s('circle', { r: 7, fill: GR, stroke: '#fff', 'stroke-width': 2 }, sv), d2 = s('circle', { r: 7, fill: C.blue, stroke: '#fff', 'stroke-width': 2 }, sv); let vx = 1;
    const k1 = kpi('訓練 RMSE'), k2 = kpi('測試 RMSE'), k3 = kpi('判定'), msg = h('div', { class: 'note', style: { ...fs14, minHeight: '70px' } });
    function show(anim) {
      if (an) an.stop(); const c = ALL[deg - 1], v0 = cur.slice(), t0 = ct.slice(), x0 = vx, at = (k, v) => { const i = Math.min(7, Math.floor(v - 1)); return lerp(ALL[i][k], ALL[i + 1][k], v - 1 - i); };
      const state = deg < best.d ? ['欠擬合', '模型太簡單，訓練與測試誤差都高', 'warn'] : deg === best.d ? ['剛好', '訓練與測試接近且都不高——偏誤與變異的平衡點', ''] : c.te > c.tr * 1.6 ? ['過擬合', '訓練誤差很低，測試誤差回升——開始背雜訊', 'bad'] : ['略複雜', '測試誤差已不再下降', 'warn'];
      pl.setAttribute('stroke', deg === best.d ? C.accent : deg > 4 ? C.bad : C.amber);
      an = tween(anim ? 650 : 0, p => { cur = v0.map((v, i) => lerp(v, V[deg - 1][i], p)); ct = t0.map((v, i) => lerp(v, VT[deg - 1][i], p)); vx = lerp(x0, deg, p); pl.setAttribute('points', gx.map((v, i) => `${x(v).toFixed(1)},${y(cur[i]).toFixed(1)}`).join(' ')); rs.forEach((l, i) => l.setAttribute('y2', y(ct[i]))); vl.setAttribute('x1', X(vx)); vl.setAttribute('x2', X(vx)); d1.setAttribute('cx', X(vx)); d2.setAttribute('cx', X(vx)); d1.setAttribute('cy', Y(Math.min(4, at('tr', vx)))); d2.setAttribute('cy', Y(Math.min(4, at('te', vx)))); });
      k1.v.textContent = c.tr.toFixed(2); k2.v.textContent = c.te > 9 ? '> 9' : c.te.toFixed(2); k2.v.className = 'v ' + (state[2] === 'bad' ? 'bad' : ''); k3.v.textContent = state[0]; msg.className = 'note ' + state[2]; msg.textContent = state[1] + '。這條曲線到處都是：k-NN 的 k、樹的深度、正則化的 λ——換個參數名，同一個故事。';
      if (sl) { sl.querySelector('input').value = deg; sl.querySelector('.val').textContent = deg; }
    }
    let sl = null; const p = player({ count: () => 9, get: () => deg - 1, set: i => { deg = i + 1; show(true); }, ms: () => 1700 });
    sl = slider('多項式次數', 1, 9, 1, () => deg, v => { deg = v; }, () => { p.stop(); show(true); p.sync(); }); p.el.querySelector('.mv-bar').replaceWith(h('span', { class: 'm21-sl', style: { flex: '1 1 20px', display: 'flex', justifyContent: 'center' } }, sl)); show(false);
    $('#w-poly').append(p.el, wide(box), h('div', { class: 'legend', style: { margin: '4px 0 8px' } }, h('span', null, h('i', { style: { background: NAVY } }), '訓練 12 筆（紅線＝訓練誤差）'), h('span', null, h('i', { style: { background: GR } }), '測試 60 筆／訓練 RMSE'), h('span', null, h('i', { style: { background: C.blue } }), '測試 RMSE')), h('div', { class: 'kpi' }, k1.box, k2.box, k3.box), msg);
    autoplay(box, p);
  })();

  // ================= 08 交叉驗證 =================
  (function () {
    const r = rng(52), P = []; for (let i = 0; i < 120; i++) { const x = r() * 10; P.push({ x, y: 2 + .8 * x + 1.6 * randn(r) }); }
    let k = 5, seed = 1, singles = [], fi, Q, an = null; const fitEval = (tr, te) => { const b = ML.ols(tr.map(p => [p.x]), tr.map(p => p.y)); return { b, e: rmse(te.map(p => p.y), te.map(p => b[0] + b[1] * p.x)) }; };
    const W = 500, H = 360, box = h('div'), sv = svgBox(box, W, H), x = scale(0, 10, 32, W - 10), y = scale(-2, 15, H - 42, 10), g = plot(sv, x, y, [0, 10], [-2, 15], [0, 2, 4, 6, 8, 10], [0, 5, 10, 15], '特徵 x', 'y'), gr = s('g', null, g), dots = P.map(p => s('circle', { cx: x(p.x), cy: y(p.y), r: 4.4 }, g)), ln = s('line', { x1: x(0), x2: x(10), stroke: NAVY, 'stroke-width': 3, opacity: 0 }, g);
    const grid = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '8px' } }), say = h('div', { class: 'mv-calc', style: { minHeight: '106px' } }), kv = kpi('', ''), strip = h('div'); let lb = [2, .8], rows = [];
    function calc() { const rr = rng(seed * 31), idx = P.map((_, i) => [rr(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]), folds = Array.from({ length: k }, (_, f) => idx.filter((_, j) => j % k === f)), R = folds.map(f => { const te = f.map(i => P[i]), tr = P.filter((_, i) => !f.includes(i)); return fitEval(tr, te); }); const of = []; folds.forEach((f, j) => f.forEach(i => of[i] = j)); Q = { folds, R, of, sc: R.map(q => q.e) };
      rows = folds.map((_, f) => { const cells = folds.map(() => h('i')), t = h('span', { class: 'mono', style: { width: '92px', fontSize: '13px' } }); return { cells, t, el: h('div', { class: 'm21-fold' }, h('span', { class: 'mono', style: { width: '56px', fontSize: '13px', color: 'var(--muted)' } }, `第 ${f + 1} 折`), cells, t) }; }); grid.innerHTML = ''; grid.append(...rows.map(q => q.el)); fi = k + 1; }
    function show(anim) {
      if (an) an.stop(); const f = fi - 1, one = fi >= 1 && fi <= k, end = fi === k + 1, sc = Q.sc; gr.innerHTML = '';
      dots.forEach((d, i) => { const te = one && Q.of[i] === f; d.setAttribute('fill', one ? (te ? C.amber : '#7fa6d6') : FOLD[Q.of[i]]); d.setAttribute('fill-opacity', one && !te ? .4 : .85); d.setAttribute('r', te ? 6 : 4.4); });
      const b1 = one ? Q.R[f].b : end ? [S.mean(Q.R.map(q => q.b[0])), S.mean(Q.R.map(q => q.b[1]))] : lb, b0 = lb.slice(), rl = one ? Q.folds[f].map(i => [P[i], s('line', { x1: x(P[i].x), x2: x(P[i].x), y1: y(P[i].y), y2: y(P[i].y), stroke: C.amber, 'stroke-width': 2, opacity: .7 }, gr)]) : [];
      ln.setAttribute('opacity', one ? 1 : 0); an = tween(anim ? 700 : 0, p => { lb = [lerp(b0[0], b1[0], p), lerp(b0[1], b1[1], p)]; ln.setAttribute('y1', y(lb[0])); ln.setAttribute('y2', y(lb[0] + 10 * lb[1])); rl.forEach(([q, l]) => l.setAttribute('y2', y(lerp(q.y, b1[0] + b1[1] * q.x, p)))); });
      rows.forEach((q, i) => { const dn = i < fi; q.t.textContent = dn ? 'RMSE ' + sc[i].toFixed(2) : ''; q.el.classList.toggle('now', one && i === f); q.cells.forEach((c, j) => c.style.background = fi === 0 ? FOLD[j] : dn && j === i ? C.amber : ''); });
      say.innerHTML = ''; const l = (...t) => say.append(h('div', null, ...t)), m = t => h('span', { class: 'm' }, t);
      if (!fi) { l(h('b', null, `① 洗牌後分成 ${k} 份`)); l(`120 筆，每份 ${120 / k} 筆，同色是同一份。`); }
      if (one) { l(h('b', null, `② 第 ${fi} 折：第 ${fi} 份當驗證`)); l(`用另外 ${120 - 120 / k} 筆（藍）畫線，再考這 ${120 / k} 筆（橘）。`); l(m(`RMSE = ${sc[f].toFixed(2)}`)); }
      if (end) { l(h('b', null, '③ 平均起來，再看差多少')); l(m(`平均 ${S.mean(sc).toFixed(2)}，標準差 ${S.sd(sc).toFixed(2)}`)); l('每一筆都剛好當過一次驗證資料。'); }
      kv.k.textContent = `${k}-fold CV RMSE`; kv.v.textContent = end ? `${S.mean(sc).toFixed(2)} ± ${S.sd(sc).toFixed(2)}` : '—';
      strip.innerHTML = ''; if (singles.length) { const c = h('div'); strip.append(h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginTop: '6px' } }, `20 次單次切分的 RMSE：${S.min(singles).toFixed(2)}–${S.max(singles).toFixed(2)}（灰點）；橘線為 CV 平均`), c); const v = svgBox(c, 420, 60), z = scale(1, 2.4, 20, 400); [1.2, 1.6, 2, 2.4].forEach(t => s('text', { x: z(t), y: 56, 'text-anchor': 'middle', text: t }, v)); singles.forEach(q => s('circle', { cx: z(q), cy: 22, r: 5, fill: GR, 'fill-opacity': .7 }, v)); s('line', { x1: z(S.mean(sc)), x2: z(S.mean(sc)), y1: 6, y2: 38, stroke: C.amber, 'stroke-width': 3 }, v); }
    }
    calc(); show(false);
    const p = player({ count: () => k + 2, get: () => fi, set: i => { fi = i; show(true); }, ms: () => k === 5 ? 1900 : 1200 }), again = () => { p.stop(); calc(); show(false); p.sync(); };
    $('#w-cv').append(h('div', { class: 'row' }, seg([[5, '5-fold'], [10, '10-fold']], () => k, v => k = v, again), h('button', { class: 'btn sm', onclick: () => { seed++; again(); } }, '重新洗牌'), h('button', { class: 'btn sm', onclick: () => { const rs = rng(Date.now() % 1e6); singles = Array.from({ length: 20 }, () => { const id = P.map((_, i) => [rs(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]); return fitEval(id.slice(0, 96).map(i => P[i]), id.slice(96).map(i => P[i])).e; }); show(false); } }, '單次 80/20 切分 ×20')), p.el,
      h('div', { class: 'grid2 stage' }, box, h('div', null, say, grid, h('div', { class: 'kpi' }, kv.box), strip)), h('div', { class: 'note', style: fs14 }, '正確寫法：「5-fold CV：RMSE 2.3 ± 0.2 天」。只寫一個數字，讀者無從判斷它有多可信。小資料集：驗證集可用交叉驗證取代，但測試集仍要獨立保留、只看一次。'));
    autoplay(box, p);
  })();

  Motion.init({ skip: ['p13', 'assignment', 'p14'] });
})();
