/* M0 逐步動畫（2026-12-28）：w-fit、w-split、w-impute、w-funnel、w-simpson
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, fmt, C, rng, seg, slider, check, scale, svgBox } = U, { tween, lerp, player, RM } = Motion, { MPG, ols, rmse, r2 } = window.M0;
  const GR = '#93a3b8', fs14 = { fontSize: '14px' };
  const kpi = (k, v, cls) => { const e = h('div', { class: 'v ' + (cls || '') }, v), t = h('div', { class: 'k' }, k); return { box: h('div', null, t, e), v: e, k: t }; };
  function axes(sv, x, y, xr, yr, xt, yt, xl, yl) {
    xt.forEach(t => { s('line', { x1: x(t), x2: x(t), y1: y(yr[0]), y2: y(yr[1]), class: 'grid' }, sv); s('text', { x: x(t), y: y(yr[0]) + 17, 'text-anchor': 'middle', text: t }, sv); });
    yt.forEach(t => { s('line', { x1: x(xr[0]), x2: x(xr[1]), y1: y(t), y2: y(t), class: 'grid' }, sv); s('text', { x: x(xr[0]) - 7, y: y(t) + 4, 'text-anchor': 'end', text: t }, sv); });
    s('path', { d: `M${x(xr[0])},${y(yr[1])} V${y(yr[0])} H${x(xr[1])}`, fill: 'none', class: 'axis' }, sv);
    s('text', { x: x(xr[1]), y: y(yr[0]) + 34, 'text-anchor': 'end', text: xl }, sv); s('text', { x: x(xr[0]) + 7, y: y(yr[1]) + 11, text: yl }, sv);
  }

  // ================= 05 自己畫迴歸線 =================
  (function () {
    let a = 38, b = -4, showRes = false, showBest = false, run = null; const best = ols(MPG), bb = rmse(MPG, best.a, best.b);
    const W = 540, H = 380, x = scale(1.4, 5.3, 36, W - 10), y = scale(0, 45, H - 42, 10), box = h('div'), sv = svgBox(box, W, H);
    axes(sv, x, y, [1.4, 5.3], [0, 45], [2, 3, 4, 5], [0, 10, 20, 30, 40], '車重（千磅）', '每加侖里程 mpg');
    const id = 'fitclip'; const cp = s('clipPath', { id }, s('defs', null, sv)); s('rect', { x: 36, y: 10, width: W - 46, height: H - 52 }, cp);
    const g = s('g', { 'clip-path': `url(#${id})` }, sv), gr = s('g', { opacity: 0 }, g);
    const res = MPG.map(p => s('line', { x1: x(p.w), x2: x(p.w), y1: y(p.y), y2: y(p.y), stroke: C.amber, 'stroke-width': 1.6, 'stroke-opacity': .55 }, gr));
    MPG.forEach(p => s('circle', { cx: x(p.w), cy: y(p.y), r: 3.6, fill: GR, 'fill-opacity': .8 }, g));
    const lb = s('line', { x1: x(1.4), x2: x(5.3), y1: y(best.a + best.b * 1.4), y2: y(best.a + best.b * 5.3), stroke: C.accent, 'stroke-width': 2.6, 'stroke-dasharray': '7 5', opacity: 0 }, g), lm = s('line', { x1: x(1.4), x2: x(5.3), stroke: C.bad, 'stroke-width': 3.2 }, g);
    // RMSE 下降曲線
    const cb = h('div', { style: { display: 'none', marginTop: '8px' } }), cv = svgBox(cb, 460, 130), cx = scale(0, 30, 40, 446), cy = scale(2, 9, 104, 12);
    [3, 5, 7, 9].forEach(t => { s('line', { x1: 40, x2: 446, y1: cy(t), y2: cy(t), class: 'grid' }, cv); s('text', { x: 34, y: cy(t) + 4, 'text-anchor': 'end', text: t }, cv); }); s('text', { x: 446, y: 124, 'text-anchor': 'end', text: '調整次數' }, cv); s('text', { x: 46, y: 20, text: 'RMSE' }, cv);
    const cl = s('polyline', { points: '', fill: 'none', stroke: C.bad, 'stroke-width': 2.6 }, cv), cd = s('circle', { r: 5, fill: C.bad }, cv);
    const eq = h('div', { class: 'mv-calc', style: { minHeight: '0', fontFamily: 'var(--mono)' } }), k1 = kpi('我的 RMSE'), k2 = kpi('我的 R²'), k3 = kpi(''), msg = h('div', { class: 'note', style: fs14 });
    const sa = slider('截距', 25, 60, .1, () => a, v => { stop(); a = v; }, () => draw(), v => (+v).toFixed(1)), sb = slider('斜率', -12, 0, .05, () => b, v => { stop(); b = v; }, () => draw(), v => (+v).toFixed(2));
    const setS = (el, v, t) => { el.querySelector('input').value = v; el.querySelector('.val').textContent = t; };
    const auto = h('button', { class: 'btn sm primary' }, '▶ 看電腦怎麼找'), fit = h('button', { class: 'btn sm' }), snap = h('button', { class: 'btn sm' }, '把我的線移到最佳解'), rst = h('button', { class: 'btn sm' }, '↺ 重設');
    function draw(shape) {
      lm.setAttribute('y1', y(a + b * 1.4)); lm.setAttribute('y2', y(a + b * 5.3)); MPG.forEach((p, i) => res[i].setAttribute('y2', y(a + b * p.w))); gr.setAttribute('opacity', showRes || run ? 1 : 0); lb.setAttribute('opacity', showBest ? 1 : 0);
      const my = rmse(MPG, a, b), diff = my - bb, ok = diff < .15 ? ' good' : '';
      eq.textContent = `我的模型：mpg = ${a.toFixed(1)} ${b < 0 ? '−' : '+'} ${Math.abs(b).toFixed(2)} × 車重`;
      k1.v.textContent = fmt(my, 2); k1.v.className = 'v' + ok; k2.v.textContent = fmt(r2(MPG, a, b), 3);
      k3.k.textContent = showBest ? '最佳解 RMSE' : '距最佳解差距'; k3.v.textContent = showBest ? fmt(bb, 2) : diff < .05 ? '幾乎完美！' : '+' + fmt(diff, 2); k3.v.className = 'v' + (showBest ? ' good' : ok);
      fit.textContent = showBest ? '隱藏最佳解' : '顯示最小平方法'; fit.classList.toggle('on', showBest); snap.style.display = showBest ? '' : 'none'; if (shape) return;
      msg.className = 'note' + (showBest || run ? '' : ' warn');
      msg.textContent = run ? '橘色線段是每一筆的誤差。電腦看誤差往哪個方向會變小，就把線往那裡挪一點，重複做到降不下去。這是「梯度下降」，M5 的神經網路也這樣學；AI Studio 的 Linear Regression 直接用公式一次算出，終點相同。'
        : showBest ? `最小平方法：mpg = ${best.a.toFixed(1)} − ${Math.abs(best.b).toFixed(2)} × 車重，R² = ${fmt(r2(MPG, best.a, best.b), 2)}。斜率的意思：車重每多 1 千磅，每加侖少跑約 ${Math.abs(best.b).toFixed(1)} 英里。Linear Regression 就是在找「殘差平方和最小」的那條線。` : 'RMSE＝預測誤差的典型大小（單位同 mpg）。R²＝模型解釋了多少變異。試著把 RMSE 壓到 3 左右（越接近 0 差距代表越貼近最小平方法）。';
    }
    function sync() { setS(sa, a, a.toFixed(1)); setS(sb, b, b.toFixed(2)); }
    function stop() { if (run) { run.stop(); run = null; } auto.textContent = '▶ 看電腦怎麼找'; }
    const move = (a1, b1, done) => { const a0 = a, b0 = b; return tween(650, p => { a = lerp(a0, a1, p); b = lerp(b0, b1, p); draw(true); }, () => { a = a1; b = b1; sync(); draw(); if (done) done(); }); };
    auto.onclick = () => {
      if (run) { stop(); draw(); return; }
      // 從一條明顯不對的線開始，做 30 步梯度下降（車重先標準化，步長 0.12）
      const mw = S.mean(MPG.map(p => p.w)), sw = Math.sqrt(S.mean(MPG.map(p => (p.w - mw) ** 2))); let c = 28, d = 0; const path = [[c - d * mw / sw, d / sw]];
      for (let i = 0; i < 30; i++) { const e = MPG.map(p => c + d * (p.w - mw) / sw - p.y); c -= .24 * S.mean(e); d -= .24 * S.mean(MPG.map((p, j) => e[j] * (p.w - mw) / sw)); path.push([c - d * mw / sw, d / sw]); }
      const R = path.map(q => rmse(MPG, q[0], q[1])); showBest = false; cb.style.display = ''; auto.textContent = '⏸ 停止';
      let cur; run = { stop() { if (cur) cur.stop(); } }; [a, b] = path[0]; draw();
      cur = tween(RM ? 0 : 7000, p => { const q = Math.min(30, p * 30), i = Math.min(29, Math.floor(q)), f = q - i; a = lerp(path[i][0], path[i + 1][0], f); b = lerp(path[i][1], path[i + 1][1], f); const rr = lerp(R[i], R[i + 1], f); cl.setAttribute('points', R.slice(0, i + 1).map((v, j) => `${cx(j)},${cy(v)}`).join(' ') + ` ${cx(q)},${cy(rr)}`); cd.setAttribute('cx', cx(q)); cd.setAttribute('cy', cy(rr)); draw(true); }, () => { sync(); draw(); auto.textContent = '↺ 再看一次'; run = null; });
    };
    fit.onclick = () => { stop(); showBest = !showBest; draw(); }; snap.onclick = () => { stop(); move(+best.a.toFixed(1), +best.b.toFixed(2)); }; rst.onclick = () => { stop(); showBest = false; cb.style.display = 'none'; move(38, -4); };
    $('#w-fit').append(h('div', { class: 'row', style: { marginBottom: '8px' } }, sa, sb, check('顯示殘差', () => showRes, v => showRes = v, () => draw())), h('div', { class: 'row', style: { marginBottom: '10px' } }, auto, fit, snap, rst),
      h('div', { class: 'grid2 stage' }, box, h('div', null, eq, h('div', { class: 'kpi' }, k1.box, k2.box, k3.box), cb, msg, h('p', { class: 'ai' }, '模擬 MPG 型態資料 200 筆（橫軸單位：千磅；下方有 392 筆真實 Auto MPG 完整資料）。本週先看懂 RMSE 與 R²，M2 才深入。'))));
    draw();
  })();

  // ================= 05 切分、訓練、評估 =================
  (function () {
    let ratio = .8, seed = 1, swap = false, fi = 4, M, an = null;
    const W = 860, H = 370, box = h('div', { style: { overflowX: 'auto' } }), sv = svgBox(box, W, H); sv.style.minWidth = '620px';
    const x = scale(1.4, 5.3, 34, 400), y = scale(5, 45, H - 44, 34), X = scale(5, 45, 494, 848), Y = scale(5, 45, H - 44, 34);
    axes(sv, x, y, [1.4, 5.3], [5, 45], [2, 3, 4, 5], [10, 20, 30, 40], '車重（千磅）', 'mpg'); axes(sv, X, Y, [5, 45], [5, 45], [10, 20, 30, 40], [10, 20, 30, 40], '實際 mpg', '預測 mpg');
    s('text', { x: 34, y: 18, text: '資料與模型', style: 'font-size:14px;font-weight:700;fill:#14274a' }, sv); s('text', { x: 494, y: 18, text: '測試集：預測 vs 實際', style: 'font-size:14px;font-weight:700;fill:#14274a' }, sv);
    s('line', { x1: X(5), y1: Y(5), x2: X(45), y2: Y(45), stroke: C.ink, 'stroke-dasharray': '5 4' }, sv);
    const ln = s('line', { stroke: C.accent, 'stroke-width': 3.2, opacity: 0 }, sv), gv = s('g', null, sv), dots = MPG.map(p => s('circle', { cx: x(p.w), cy: y(p.y), r: 3.6, fill: GR }, sv));
    const k = [kpi('訓練筆數'), kpi('測試筆數'), kpi('測試 RMSE'), kpi('squared correlation')], head = h('div', { class: 'mv-calc', style: { minHeight: '56px' } }), msg = h('div', { class: 'note', style: fs14 });
    function calc() { const r = rng(seed * 97 + 5), idx = MPG.map((_, i) => [r(), i]).sort((p, q) => p[0] - q[0]).map(q => q[1]), n = Math.round(MPG.length * ratio); let tr = idx.slice(0, n), te = idx.slice(n); if (swap) [tr, te] = [te, tr]; const m = ols(tr.map(i => MPG[i])), T = te.map(i => MPG[i]), pr = T.map(p => m.a + m.b * p.w); M = { tr, te, m, pr, sc: S.r(pr, T.map(p => p.y)) ** 2, e: rmse(T, m.a, m.b), pos: MPG.map(p => [x(p.w), y(p.y)]) }; }
    const NM = ['① 全部 200 筆資料', '② 隨機切成兩份：藍點訓練、橘點測試', '③ 只用藍點找出一條線', '④ 遮住橘點的答案，用線預測', '⑤ 預測和實際比一比，算出 RMSE'];
    let cur = MPG.map(p => [x(p.w), y(p.y)]);
    function show(d) { if (an) an.stop(); const te = new Set(M.te), from = cur.map(q => q.slice()), to = MPG.map((p, i) => te.has(i) && fi === 3 ? [x(p.w), y(M.m.a + M.m.b * p.w)] : te.has(i) && fi === 4 ? [X(p.y), Y(M.m.a + M.m.b * p.w)] : [x(p.w), y(p.y)]);
      const inTr = i => !te.has(i); gv.innerHTML = '';
      if (fi === 3) M.te.forEach(i => s('line', { x1: x(MPG[i].w), x2: x(MPG[i].w), y1: y(MPG[i].y), y2: y(M.m.a + M.m.b * MPG[i].w), stroke: C.amber, 'stroke-width': 1.6, opacity: .5 }, gv));
      dots.forEach((e, i) => { e.setAttribute('fill', fi === 0 ? GR : inTr(i) ? C.blue : C.amber); e.setAttribute('fill-opacity', fi === 0 ? .8 : fi === 2 && !inTr(i) ? .15 : fi >= 3 && inTr(i) ? .25 : .85); e.setAttribute('r', fi >= 3 && te.has(i) ? 4.6 : 3.6); });
      ln.setAttribute('x1', x(1.5)); ln.setAttribute('y1', y(M.m.a + M.m.b * 1.5)); const l0 = +ln.getAttribute('opacity');
      an = tween(d ? 850 : 0, p => { cur = from.map((q, i) => [lerp(q[0], to[i][0], p), lerp(q[1], to[i][1], p)]); dots.forEach((e, i) => { e.setAttribute('cx', cur[i][0]); e.setAttribute('cy', cur[i][1]); }); const g = fi === 2 && d ? p : 1; ln.setAttribute('x2', lerp(x(1.5), x(5.2), g)); ln.setAttribute('y2', lerp(y(M.m.a + M.m.b * 1.5), y(M.m.a + M.m.b * 5.2), g)); ln.setAttribute('opacity', fi >= 2 ? 1 : lerp(l0, 0, p)); });
      head.innerHTML = ''; head.append(h('b', null, NM[fi]), fi === 2 ? h('div', { class: 'm' }, `mpg = ${M.m.a.toFixed(1)} ${M.m.b < 0 ? '−' : '+'} ${Math.abs(M.m.b).toFixed(2)} × 車重`) : '');
      k[0].v.textContent = fi ? M.tr.length : '—'; k[1].v.textContent = fi ? M.te.length : '—'; k[2].v.textContent = fi === 4 ? fmt(M.e, 2) : '—'; k[3].v.textContent = fi === 4 ? fmt(M.sc, 3) : '—';
      msg.className = 'note' + (swap ? ' warn' : ''); msg.textContent = swap ? `接反了：模型只用 ${M.tr.length} 筆訓練，卻在 ${M.te.length} 筆上測試。這組資料很單純所以影響不大，但在複雜資料上 RMSE 會明顯變差——RMSE 異常偏高時先檢查這裡。` : '理想狀態是所有點落在對角線上；偏離越遠預測越不準。換幾次隨機切分，看 RMSE 跳動多少——這就是為什麼 W4–W5 會改用交叉驗證。'; }
    calc(); show(false);
    const p = player({ count: () => 5, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2200 }), again = () => { p.stop(); calc(); show(true); p.sync(); };
    $('#w-split').append(h('div', { class: 'row' }, slider('訓練比例', .5, .9, .05, () => ratio, v => ratio = v, again, v => Math.round(v * 100) + '%'), h('button', { class: 'btn sm', onclick: () => { seed++; again(); } }, '換一組隨機切分'), check('Split Data 兩個輸出接反', () => swap, v => swap = v, again)), p.el, head, box, h('div', { class: 'kpi', style: { marginTop: '8px' } }, k.map(q => q.box)), msg, h('p', { class: 'ai' }, '這裡是 200 筆模擬資料：切 80/20 時，RMSE 多在 2.4–3.5。真實 MPG 資料的誤差比較大，隨機切 80/20 多在 3.6–5.2。squared correlation 不完全等於測試集 R²。'));
  })();

  // ================= 03 先補值還是先切分 =================
  (function () {
    const D = [['P01', 98, '訓練'], ['P02', 105, '訓練'], ['P03', 112, '訓練'], ['P04', null, '訓練'], ['P05', 120, '訓練'], ['P06', 101, '訓練'], ['P07', 130, '訓練'], ['P08', 180, '測試'], ['P09', null, '測試'], ['P10', 165, '測試']];
    const orig = JSON.parse(JSON.stringify(D)); let F, fi;
    const rows = D.map((d, i) => { const inp = h('input', { type: 'text', placeholder: '?', style: { width: '60px' }, 'aria-label': d[0] + ' 血糖' }), gb = h('button', { class: 'btn sm' }), a = h('td', { class: 'num' }), b = h('td', { class: 'num' });
      inp.onchange = () => { const v = inp.value.trim(); D[i][1] = v === '' || isNaN(+v) ? null : +v; reset(); }; gb.onclick = () => { D[i][2] = D[i][2] === '訓練' ? '測試' : '訓練'; reset(); };
      return { tr: h('tr', null, h('td', null, d[0]), h('td', null, inp), h('td', null, gb), a, b), inp, gb, a, b }; });
    const calc = h('div', { class: 'mv-calc tall' }), side = h('div'), hs = ['病人', '血糖', '分組', '✗ 先補再切', '✓ 先切再補'].map(c => h('th', null, c));
    const kn = () => D.map((d, i) => i).filter(i => D[i][1] != null), tr = () => kn().filter(i => D[i][2] === '訓練');
    function build() { F = []; kn().forEach((_, j) => F.push(['w', j])); F.push(['wf']); tr().forEach((_, j) => F.push(['r', j])); F.push(['rf']); F.push(['end']); fi = F.length - 1; }
    function show() {
      const f = F[fi], K = kn(), T = tr(), te = K.filter(i => D[i][2] === '測試'), mean = q => q.length ? S.mean(q.map(i => D[i][1])) : NaN, wrong = mean(K), right = mean(T), tm = mean(te), end = f[0] === 'end';
      const use = f[0] === 'w' ? K.slice(0, f[1] + 1) : f[0] === 'r' ? T.slice(0, f[1] + 1) : [], phase = f[0][0], now = use[use.length - 1];
      const wDone = fi >= F.findIndex(q => q[0] === 'wf'), rDone = fi >= F.findIndex(q => q[0] === 'rf');
      rows.forEach((r, i) => { const d = D[i], miss = d[1] == null, isTe = d[2] === '測試'; if (document.activeElement !== r.inp) r.inp.value = miss ? '' : d[1]; r.gb.textContent = d[2]; r.gb.classList.toggle('on', isTe);
        r.a.textContent = miss && wDone ? fmt(wrong, 1) : ''; r.b.textContent = miss && rDone ? fmt(right, 1) : ''; r.a.className = 'num' + (miss && wDone ? ' hl' : ''); r.b.className = 'num' + (miss && rDone ? ' ok' : '');
        r.tr.className = i === now ? 'now' : use.includes(i) ? 'used' : ''; r.tr.style.opacity = phase === 'r' && isTe && !(f[0] === 'rf') ? .4 : 1; });
      calc.innerHTML = ''; const ln = (...a) => calc.append(h('div', null, ...a)), m = t => h('span', { class: 'm' }, t), sum = q => S.sum(q.map(i => D[i][1]));
      if (f[0] === 'w') { ln(h('b', null, '✗ 先補值：用全部有值的人算平均')); ln(m(use.map(i => D[i][1]).join(' + ') + ` = ${sum(use)}`)); if (D[now][2] === '測試') ln(`${D[now][0]} 是測試集，答案被偷看了！`); }
      if (f[0] === 'wf') { ln(h('b', null, '✗ 補進缺值')); ln(m(`${sum(K)} ÷ ${K.length} = ${fmt(wrong, 1)}`)); ln('這個數字混進了測試集的資訊。'); }
      if (f[0] === 'r') { ln(h('b', null, '✓ 先切分：測試集先收起來，只用訓練集')); ln(m(use.map(i => D[i][1]).join(' + ') + ` = ${sum(use)}`)); }
      if (f[0] === 'rf') { ln(h('b', null, '✓ 補進缺值')); ln(m(`${sum(T)} ÷ ${T.length} = ${fmt(right, 1)}`)); ln('測試集的缺值也補同一個數字。'); }
      if (end) { ln(h('b', null, '兩種順序比一比')); if (T.length && K.length) { ln(m(`${fmt(wrong, 1)} − ${fmt(right, 1)}，差 ${fmt(Math.abs(wrong - right), 1)} mg/dL`)); ln('按「重播」看兩個平均各用了哪些人。'); } }
      side.innerHTML = ''; side.append(!T.length ? h('div', { class: 'note warn', style: fs14 }, '訓練集目前沒有有值的資料，無法計算訓練平均。請至少保留 1 筆有值的「訓練」列。') : '',
        h('div', { class: 'note bad', style: fs14 }, h('b', null, '✗ 先補值、再切分：'), K.length ? `用全部 ${K.length} 筆有值的平均 ${sum(K)} ÷ ${K.length} = ${fmt(wrong, 1)}——偷用了測試集${te.length ? `（測試平均 ${fmt(tm, 1)}）` : ''}的資訊。` : '目前沒有有效數值。'),
        h('div', { class: 'note', style: fs14 }, h('b', null, '✓ 先切分、再補值：'), T.length ? `只用訓練集 ${T.length} 筆：${sum(T)} ÷ ${T.length} = ${fmt(right, 1)}；測試集的缺值也補這個數字。` : '需至少 1 筆訓練集數值。'),
        h('div', { class: 'kpi' }, kpi('補值差異（偷看到的量）', T.length && K.length ? fmt(Math.abs(wrong - right), 1) + ' mg/dL' : '—', 'bad').box), h('p', { class: 'ai' }, 'AI Studio：Replace Missing Values 的 pre 埠輸出補值模型，用 Apply Model 套到測試集（M1 實作）。'));
      side.style.visibility = 'visible'; }
    build(); show();
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(); }, ms: i => F[i][0].length > 1 ? 2200 : 750 });
    function reset() { p.stop(); build(); show(); p.sync(); }
    $('#w-impute').append(h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { orig.forEach((o, i) => D[i] = o.slice()); reset(); } }, '還原講義數字')), p.el, h('div', { class: 'grid2 stage' }, h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, hs), rows.map(r => r.tr))), h('div', null, calc, side)));
  })();

  // ================= 10 從資料到決策：每一層都在流失 =================
  (function () {
    const L = [['原始資料', '機構裡實際存在的所有資料', null], ['可取得', '權限審查、法規限制、系統無法互通——擋掉最多', .4], ['可用', '遺失、錯誤值、單位不一致、重複', .7], ['有訊號', '多數欄位沒有預測力；還要扣掉洩漏欄位', .6], ['模型輸出', '指標選錯、門檻未校準', .85], ['實際決策', '不信任、看不懂、與流程不相容——流失往往最嚴重', .35]];
    const bars = [], end = h('div', { class: 'note warn', style: fs14 }), COL = ['#2c67b5', '#2a72ad', '#1f7f9c', '#0e7a84', '#0e7a84', C.bad];
    const list = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px' } }, L.map((l, i) => { const bar = h('div', { class: 'fn-bar', style: { background: COL[i], width: '0%' } }), pc = h('b', { class: 'mono' }); bars.push([bar, pc]);
      return h('div', { class: 'funnel-row' }, h('b', { style: fs14 }, l[0]), h('div', null, h('div', { class: 'fn-track' }, bar, pc), h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginTop: '3px' } }, l[1])), i ? slider('保留', .1, 1, .05, () => l[2], v => l[2] = v, draw, v => Math.round(v * 100) + '%') : h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, '起點（100%）')); }));
    let shown = RM ? 6 : 0;
    function draw() { let v = 1; L.forEach((l, i) => { if (i) v *= l[2]; bars[i][0].style.width = (i < shown ? Math.max(.8, v * 100) : 0) + '%'; bars[i][1].textContent = i < shown ? (v * 100).toFixed(v < .1 ? 1 : 0) + '%' : ''; });
      end.textContent = `最後真正改變第一線行動的只剩 ${(v * 100).toFixed(1)}%。多數 AI 專案的失敗不在「模型不準」，而在最上面兩層（拿不到可用資料）與最下面一層（做出來沒人用）。技術只佔中間三層，而那正是最容易的部分。`; }
    let tm = 0; const go = () => { clearInterval(tm); shown = 0; draw(); tm = setInterval(() => { shown++; draw(); if (shown >= 6) clearInterval(tm); }, RM ? 0 : 650); };
    list.addEventListener('pointerdown', () => { clearInterval(tm); shown = 6; draw(); }, true); list.addEventListener('input', () => { if (shown < 6) { clearInterval(tm); shown = 6; draw(); } }, true);
    $('#w-funnel').append(h('div', { class: 'row', style: { marginBottom: '6px' } }, h('button', { class: 'btn sm primary', onclick: go }, '▶ 從頭看流失')), list, end, h('p', { class: 'ai' }, '各層比例為示意，請試著調整看看哪一層的改善最有效。')); draw();
    if (!RM && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); if (!shown) go(); } }, { threshold: .4 }); io.observe(list); } else { shown = 6; draw(); }
  })();

  // ================= 11 腎結石：辛普森悖論 =================
  (function () {
    const D = { A: { small: [81, 87], large: [192, 263] }, B: { small: [234, 270], large: [55, 80] } }, NAME = { A: '療法 A：開放式手術', B: '療法 B：經皮腎造廔取石' }, CO = { A: C.accent, B: C.blue };
    const pc = v => Math.round(v * 100) + '%'; let strat = false, an = null;
    const W = 860, H = 392, box = h('div', { style: { overflowX: 'auto' } }), sv = svgBox(box, W, H); sv.style.minWidth = '640px';
    const gx = { A: 12, B: 440 }, G = {}, T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || '#14274a'}` }, g);
    ['A', 'B'].forEach(k => { const x0 = gx[k], d = D[k], tot = [d.small[0] + d.large[0], d.small[1] + d.large[1]], N = 25, Z = 14.6;
      s('rect', { x: x0, y: 6, width: 408, height: H - 12, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv); T(sv, x0 + 16, 32, NAME[k], { w: 700, f: 16 });
      // 每個點是一位病人：[結石大小, 是否成功]
      const P = []; ['small', 'large'].forEach(z => { for (let i = 0; i < d[z][1]; i++) P.push([z, i < d[z][0], i]); });
      const px = i => [x0 + 24 + (i % N) * Z, Math.floor(i / N) * Z]; let a = 0, b = tot[0];
      const pool = P.map(q => { const [X, Y] = px(q[1] ? a++ : b++); return [X, 72 + Y]; });
      const yS = 78, yL = yS + Math.ceil(d.small[1] / N) * Z + 34, part = P.map(q => { const [X, Y] = px(q[2]); return [X, (q[0] === 'small' ? yS : yL) + Y]; });
      const g0 = s('g', null, sv), g1 = s('g', { opacity: 0 }, sv);
      T(g0, x0 + 16, 56, `${tot[1]} 人，成功 ${tot[0]} 人`); T(g0, x0 + 392, 366, pc(tot[0] / tot[1]), { a: 'end', f: 34, w: 700, c: CO[k] }); T(g0, x0 + 16, 364, '整體成功率', { c: '#4a5b75' });
      [['small', '小結石（< 2 公分）', yS], ['large', '大結石（≥ 2 公分）', yL]].forEach(([z, n, Y]) => { T(g1, x0 + 16, Y - 14, `${n}：${d[z][1]} 人，成功 ${d[z][0]} 人`); T(g1, x0 + 392, Y - 12, pc(d[z][0] / d[z][1]), { a: 'end', f: 20, w: 700, c: CO[k] }); });
      const dots = P.map((q, i) => s('circle', { cx: pool[i][0], cy: pool[i][1], r: 5.2, fill: q[1] ? CO[k] : '#d3dbe7' }, sv)); G[k] = { dots, pool, part, g0, g1 }; });
    let t = 0; function go() { if (an) an.stop(); const t0 = t, t1 = strat ? 1 : 0; an = tween(1300, p => { t = lerp(t0, t1, p); for (const k in G) { const g = G[k]; g.dots.forEach((e, i) => { const q = Math.max(0, Math.min(1, t * 1.35 - .35 * (i / g.dots.length))); e.setAttribute('cx', lerp(g.pool[i][0], g.part[i][0], q)); e.setAttribute('cy', lerp(g.pool[i][1], g.part[i][1], q)); }); g.g0.setAttribute('opacity', Math.max(0, 1 - t * 2)); g.g1.setAttribute('opacity', Math.max(0, t * 2 - 1)); } }); text(); }
    const ta = [273, 350], tb = [289, 350], msg = h('div', { class: 'note', style: { marginTop: '10px' } });
    function text() { msg.innerHTML = ''; msg.append(h('b', null, '看懂了什麼：'), strat ? '分開看：不論小結石還是大結石，療法 A 的成功率都比較高。但合起來卻是 B 贏——原因是 A 收的病人裡 75% 是比較難治的大結石（263／350），B 只有 23%（80／350）。「結石大小」同時影響「選哪個療法」和「會不會成功」，它就是干擾因子。' : `合在一起看，療法 B 成功率 ${pc(tb[0] / tb[1])}，比 A 的 ${pc(ta[0] / ta[1])} 高，好像該選 B？切到「依結石大小分開」再看一次。這是 1986 年發表在 BMJ 的真實資料，也是辛普森悖論最常被引用的例子。`); }
    text();
    $('#w-simpson').prepend(h('div', { class: 'row', style: { gap: '10px', marginBottom: '10px' } }, h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '看法'), seg([[false, '全部合在一起'], [true, '依結石大小分開']], () => strat, v => strat = v, go), h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, '一點＝一位病人；有顏色＝成功')), box,
      h('div', { class: 'kpi', style: { marginTop: '10px' } }, kpi('整體成功率', `A ${pc(ta[0] / ta[1])}　B ${pc(tb[0] / tb[1])}`).box, kpi('小結石', `A ${pc(81 / 87)}　B ${pc(234 / 270)}`, 'good').box, kpi('大結石', `A ${pc(192 / 263)}　B ${pc(55 / 80)}`, 'good').box, kpi('大結石病人分到 A 的比例', pc(263 / 350)).box), msg);
  })();

  Motion.init({ skip: ['p08', 'p12'] });
})();
