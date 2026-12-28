/* M1 逐步動畫（2026-12-28）：w-impute、w-out、w-hand、w-knn、w-group
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, fmt, C, rng, randn, seg, slider, check, scale, svgBox } = U, { tween, lerp, player, RM } = Motion;
  const GR = '#93a3b8', fs14 = { fontSize: '14px' }, small = { fontSize: '14px', color: 'var(--muted)' };
  const halo = 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;';
  document.head.append(h('style', null, ':is(#w-dag,#w-multiout,#w-preport,#w-mech,#w-bin,#w-log,#w-vif) svg.chart text{paint-order:stroke;stroke:#fff;stroke-width:3.5px;stroke-linejoin:round}.m1i-sv{overflow-x:auto}.m1i-sv.wide svg{min-width:600px}.mv-calc.t3{min-height:102px}.mv-calc.t4{min-height:158px}.m1i-in input{width:64px}.m1i-in td:nth-child(n+4){min-width:62px}'));
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 13}px;font-weight:${o.w || 400};fill:${o.c || '#14274a'};${o.halo ? halo : ''}` }, g);
  const wrap = (sv, w) => h('div', { class: 'm1i-sv' + (w ? ' wide' : '') }, sv.parentNode);
  const mk = (W, H) => svgBox(h('div'), W, H);
  const kpi = (k, cls, sub) => { const v = h('div', { class: 'v ' + (cls || '') }), t = h('div', { class: 'k' }, k), u = sub ? h('div', { class: 'k' }) : null; return { box: h('div', null, t, v, u), v, t, u }; };
  const setA = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  /* 把一組數值從目前值平順帶到新值 */
  function mover(n0) { let cur = n0, an = null; return (to, dur, f, done) => { if (an) an.stop(); const a = cur.slice(); an = tween(dur, p => { cur = to.map((v, i) => lerp(a[i] == null || !isFinite(a[i]) ? v : a[i], v, p)); f(cur, p); }, done); }; }

  // ================= 06 填補方式比較 =================
  (function () {
    const N = 600, r = rng(11), X = [], u = [];
    for (let i = 0; i < N; i++) { X.push(Math.min(318, Math.exp(4.4 + .55 * randn(r)))); u.push(r()); }
    let rate = .45, meth = 'mean', fi = 2, M;
    const W = 560, H = 350, x = scale(0, 320, 40, W - 12), sv = mk(W, H), B0 = 236; let y;
    const gA = s('g', null, sv), bin = v => Math.min(31, Math.floor(v / 10)), cnt = a => { const c = new Array(32).fill(0); a.forEach(v => c[bin(v)]++); return c; };
    const all = cnt(X), bw = x(10) - x(0);
    const miss = all.map((_, i) => s('rect', { x: x(i * 10) + .8, width: bw - 1.6, fill: C.amber, opacity: .3, rx: 1 }, sv)), solid = all.map((_, i) => s('rect', { x: x(i * 10) + .8, width: bw - 1.6, fill: C.accent, opacity: .85, rx: 1 }, sv)), spike = s('rect', { width: bw - 1.6, fill: C.amber, rx: 1 }, sv);
    const ghost = all.map((_, i) => s('rect', { x: x(i * 10) + .5, width: bw - 1, fill: 'none', stroke: '#6b7a92', 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }, sv));
    const fly = Array.from({ length: 90 }, () => s('circle', { r: 3.4, fill: C.amber, opacity: 0 }, sv)), mark = T(sv, 0, 14, '', { f: 13, w: 700, c: C.amber });
    s('line', { x1: 40, x2: W - 12, y1: B0, y2: B0, class: 'axis' }, sv); [0, 50, 100, 150, 200, 250, 300].forEach(t => T(sv, x(t), B0 + 17, t, { a: 'middle', c: '#4a5b75' })); T(sv, W - 12, B0 + 34, '胰島素值', { a: 'end', c: '#4a5b75' });
    // 平均 ± 1 個標準差
    const band = [['真實', '#6b7a92', 296], ['處理後', C.accent, 326]].map(([t, c, Y]) => { T(sv, 4, Y + 5, t, { w: 700, c }); return { l: s('line', { y1: Y, y2: Y, stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .35 }, sv), d: s('circle', { cy: Y, r: 6, fill: c }, sv), t: T(sv, 0, Y + 5, '', { c }) }; });
    const NM = { del: '① 刪除', mean: '② 平均填補', med: '③ 中位數填補' }, calc = h('div', { class: 'mv-calc t3' }), tb = h('table', { class: 'dt' }), msg = h('div', { class: 'note warn', style: fs14 });
    function build() { const ms = u.map(v => v < rate), obs = X.filter((_, i) => !ms[i]), mean = S.mean(obs), med = S.median(obs); M = { ms, obs, mean, med, res: { del: obs, mean: X.map((v, i) => ms[i] ? mean : v), med: X.map((v, i) => ms[i] ? med : v) }, co: cnt(obs), nm: N - obs.length };
      const top = Math.max(...['mean', 'med'].map(k => Math.max(...cnt(M.res[k])))) * 1.05; y = scale(0, top, B0, 24); gA.innerHTML = ''; U.ticks(0, top, 4).forEach(t => { s('line', { x1: 40, x2: W - 12, y1: y(t), y2: y(t), class: 'grid' }, gA); T(gA, 34, y(t) + 4, t, { a: 'end', c: '#4a5b75' }); }); }
    const mv = mover([]);
    function show(d) {
      const fill = meth === 'mean' ? M.mean : meth === 'med' ? M.med : null, fb = fill == null ? 0 : bin(fill), end = fi === 2, A = end ? M.res[meth] : fi === 1 ? M.obs : X, m = S.mean(A), sd = S.sd(A);
      const to = [...M.co, ...all.map((c, i) => fi === 0 ? c : 0), end && fill != null ? M.nm : 0, fb, m, sd, S.mean(X), S.sd(X)], from = fi === 2;
      const src = []; if (from && fill != null) M.ms.forEach((q, i) => { if (q && src.length < 90 && i % 3 === 0) src.push(X[i]); });
      ghost.forEach((e, i) => setA(e, { y: y(all[i]), height: B0 - y(all[i]) }));
      mv(to, d ? 900 : 0, (v, p) => { for (let i = 0; i < 32; i++) { const h0 = v[32 + i], a = M.co[i]; setA(solid[i], { y: y(v[i]), height: Math.max(0, B0 - y(v[i])) }); const top = Math.max(v[i], h0); setA(miss[i], { y: y(top), height: Math.max(0, y(v[i]) - y(top)) }); }
        const base = v[Math.round(v[65])] || 0, sx = x(Math.round(v[65]) * 10); setA(spike, { x: sx + .8, y: y(base + v[64]), height: Math.max(0, y(base) - y(base + v[64])) });
        fly.forEach((e, i) => { if (!d || i >= src.length || p >= 1) { e.setAttribute('opacity', 0); return; } const q = Math.max(0, Math.min(1, p * 1.5 - .5 * i / src.length)), b = bin(src[i]); setA(e, { opacity: q <= 0 || q >= 1 ? 0 : .9, cx: lerp(x(b * 10 + 5), x(fb * 10 + 5), q), cy: lerp(y(M.co[b] + 4), y(M.co[fb] + M.nm * .6), q) - 40 * Math.sin(Math.PI * q) }); });
        [[v[68], v[69]], [v[66], v[67]]].forEach(([a, b], i) => { setA(band[i].l, { x1: x(Math.max(0, a - b)), x2: x(a + b) }); band[i].d.setAttribute('cx', x(a)); band[i].t.setAttribute('x', x(a + b) + 12); }); });
      band[0].t.textContent = `標準差 ${fmt(S.sd(X), 1)}`; band[1].t.textContent = `標準差 ${fmt(sd, 1)}`; mark.textContent = end && fill != null ? `填補值 ${fmt(fill, 0)}` : ''; mark.setAttribute('x', x(fb * 10 + 10) + 5);
      calc.innerHTML = ''; const ln = (...a) => calc.append(h('div', null, ...a));
      if (fi === 0) { ln(h('b', null, '真實的 600 人（實務上看不到）')); ln(`平均 ${fmt(m, 1)}，標準差 ${fmt(sd, 1)}。多數人偏低，少數人很高。`); }
      if (fi === 1) { ln(h('b', null, `拿掉缺失：${M.nm} 人沒有值`)); ln(`只剩 ${M.obs.length} 人。虛線是原本的樣子。`); }
      if (end) { ln(h('b', null, NM[meth])); ln(fill == null ? `直接用剩下的 ${M.obs.length} 人，少了 ${M.nm} 人。` : `${M.nm} 個空格都填 ${fmt(fill, 1)}，全部擠進同一根長條。`); ln(`標準差 ${fmt(S.sd(X), 1)} → ${fmt(sd, 1)}`); }
      const row = (k, n, a) => h('tr', { class: end && k === meth ? 'now' : '' }, h('td', null, n), h('td', { class: 'num' }, a.length), ...[S.mean(a), S.median(a), S.sd(a), S.q(a, .75) - S.q(a, .25)].map(v => h('td', { class: 'num' }, fmt(v, 1))));
      tb.innerHTML = ''; tb.append(h('tr', null, ['', 'n', '平均', '中位數', '標準差', 'IQR'].map(t => h('th', null, t))), row('', '真實（看不到）', X), ...['del', 'mean', 'med'].map(k => row(k, NM[k], M.res[k])));
      const sT = S.sd(X), sM = S.sd(M.res.mean); msg.textContent = `平均填補讓標準差從 ${fmt(sT, 1)} 降到 ${fmt(sM, 1)}（低估 ${fmt((1 - sM / sT) * 100, 0)}%）——中間長出一根不存在的尖峰。偏態資料（平均 ${fmt(M.mean, 0)} ≫ 中位數 ${fmt(M.med, 0)}）用中位數較貼近多數人。`;
    }
    build(); show(false);
    const p = player({ count: () => 3, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2300 });
    $('#w-impute').append(h('div', { class: 'row' }, seg([['del', '① 刪除'], ['mean', '② 平均填補'], ['med', '③ 中位數填補']], () => meth, v => meth = v, () => { p.stop(); fi = 2; show(true); p.sync(); }), slider('缺失比例', .05, .65, .01, () => rate, v => rate = v, () => { p.stop(); build(); show(false); }, v => Math.round(v * 100) + '%')), p.el,
      h('div', { class: 'grid2 stage' }, h('div', null, wrap(sv), h('div', { class: 'legend' }, h('span', null, h('i', { style: { border: '1.5px dashed #6b7a92', background: 'transparent' } }), '真實分布'), h('span', null, h('i', { style: { background: C.accent } }), '處理後'), h('span', null, h('i', { style: { background: C.amber } }), '被灌入的填補值')), h('p', { class: 'ai' }, '下方兩條橫線＝平均 ± 1 個標準差，越短代表資料越集中。')), h('div', null, calc, h('div', { class: 'tscroll' }, tb), msg)));
  })();

  // ================= 07 三種視角：極端值把門檻撐寬 =================
  (function () {
    const r = rng(5), base = []; for (let i = 0; i < 300; i++) base.push(Math.round(79 + 8 * randn(r)));
    const ext = [138, 132, 145, 128, 150, 141, 135, 147, 129, 152];
    let k = 3, zero = false, zt = 3, ik = 1.5;
    const W = 860, H = 384, x = scale(-5, 160, 44, W - 14), sv = mk(W, H), B0 = 226, nb = 55, bw = 3, cnt = a => { const c = new Array(nb).fill(0); a.forEach(v => { const i = Math.min(nb - 1, Math.floor((v + 5) / bw)); if (i >= 0) c[i]++; }); return c; };
    const cb = cnt(base), y = scale(0, Math.max(...cb) * 1.08, B0, 40);
    U.ticks(0, Math.max(...cb) * 1.08, 4).forEach(t => { s('line', { x1: 44, x2: W - 14, y1: y(t), y2: y(t), class: 'grid' }, sv); T(sv, 38, y(t) + 4, t, { a: 'end', c: '#4a5b75' }); });
    const zone = s('rect', { y: 26, height: B0 - 26, fill: '#eaf2fc' }, sv); cb.forEach((c, i) => { if (c) s('rect', { x: x(-5 + i * bw) + .8, y: y(c), width: x(bw) - x(0) - 1.6, height: B0 - y(c), fill: C.accent, 'fill-opacity': .82, rx: 1 }, sv); });
    s('line', { x1: 44, x2: W - 14, y1: B0, y2: B0, class: 'axis' }, sv); [0, 20, 40, 60, 80, 100, 120, 140, 160].forEach(t => T(sv, x(t), B0 + 17, t, { a: 'middle', c: '#4a5b75' })); T(sv, W - 14, B0 + 36, '舒張壓 mmHg', { a: 'end', c: '#4a5b75' });
    const old = { l: s('line', { y1: 44, y2: B0, stroke: '#8fa0b8', 'stroke-width': 2, 'stroke-dasharray': '2 4' }, sv), t: T(sv, 0, 38, '', { a: 'middle', c: '#4a5b75' }) }, lim = D => { const m = S.mean(D), sd = S.sd(D), a = S.q(D, .25), b = S.q(D, .75); return [m + zt * sd, b + ik * (b - a)]; };
    const zl = [0, 1].map(() => ({ l: s('line', { y1: 26, y2: B0, stroke: C.bad, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, sv), t: T(sv, 0, 18, '', { a: 'middle', w: 700, c: C.bad }) }));
    // 盒鬚圖
    const Y = 312; T(sv, 4, Y + 5, '盒鬚圖', { w: 700 }); const bx = { w: s('line', { y1: Y, y2: Y, stroke: C.accent, 'stroke-width': 2 }, sv), a: s('line', { y1: Y - 9, y2: Y + 9, stroke: C.accent, 'stroke-width': 2 }, sv), b: s('line', { y1: Y - 9, y2: Y + 9, stroke: C.accent, 'stroke-width': 2 }, sv), r: s('rect', { y: Y - 17, height: 34, fill: '#d7eced', stroke: C.accent, 'stroke-width': 2, rx: 3 }, sv), m: s('line', { y1: Y - 17, y2: Y + 17, stroke: C.accent, 'stroke-width': 3.4 }, sv) };
    const il = [0, 1].map(i => ({ l: s('line', { y1: Y - 32, y2: Y + 28, stroke: C.amber, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, sv), t: T(sv, 0, Y + 50, '', { a: i ? 'start' : 'end', w: 700, c: C.amber }) })), gO = s('g', null, sv);
    // 極端值：上圖一個點、下圖一個點
    const pt = ext.concat([0, 0, 0]).map((v, i) => ({ v, up: s('circle', { cx: x(v), cy: -20, r: 7, 'stroke-width': 2.4 }, sv), dn: s('circle', { cx: x(v), cy: Y, r: 5.5, opacity: 0 }, sv) }));
    const head = h('div', { class: 'mv-calc', style: { minHeight: '104px' } }), k1 = kpi('平均 / 標準差'), k2 = kpi('', '', 1), k3 = kpi('', '', 1), mv = mover([]);
    const on = i => i < 10 ? i < k : zero;
    let cy = pt.map(() => -20);
    function show(d) {
      const D = base.concat(ext.slice(0, k), zero ? [0, 0, 0] : []), m = S.mean(D), sd = S.sd(D), lo = m - zt * sd, hi = m + zt * sd, q1 = S.q(D, .25), q3 = S.q(D, .75), md = S.median(D), iqr = q3 - q1, a = q1 - ik * iqr, b = q3 + ik * iqr, ins = D.filter(v => v >= a && v <= b), zF = D.filter(v => v < lo || v > hi), iF = D.filter(v => v < a || v > b);
      const stack = {}, ty = pt.map((q, i) => { if (!on(i)) return -20; const g = Math.round(q.v / 4); const n = stack[g] = (stack[g] || 0) + 1; return B0 - 10 - (n - 1) * 16; });
      gO.innerHTML = ''; base.filter(v => v < a || v > b).forEach(v => s('circle', { cx: x(v), cy: Y, r: 4.5, fill: C.bad, 'fill-opacity': .75 }, gO));
      const c0 = cy.slice(); mv([lo, hi, q1, q3, md, S.min(ins), S.max(ins), a, b], d ? 700 : 0, (v, p) => {
        const X = v.map(q => Math.max(44, x(q))); [0, 1].forEach(i => { setA(zl[i].l, { x1: X[i], x2: X[i] }); zl[i].t.setAttribute('x', X[i]); setA(il[i].l, { x1: X[7 + i], x2: X[7 + i] }); il[i].t.setAttribute('x', X[7 + i] + (i ? 5 : -5)); }); setA(zone, { x: X[0], width: Math.max(0, X[1] - X[0]) });
        setA(bx.r, { x: X[2], width: X[3] - X[2] }); setA(bx.m, { x1: X[4], x2: X[4] }); setA(bx.w, { x1: X[5], x2: X[6] }); setA(bx.a, { x1: X[5], x2: X[5] }); setA(bx.b, { x1: X[6], x2: X[6] });
        pt.forEach((q, i) => { cy[i] = lerp(c0[i], ty[i], p); q.up.setAttribute('cy', cy[i]); q.up.setAttribute('opacity', cy[i] < 0 ? 0 : 1); }); });
      pt.forEach((q, i) => { const z = q.v < lo || q.v > hi, I = q.v < a || q.v > b; setA(q.up, { fill: z ? C.bad : '#fff', stroke: z ? '#fff' : C.bad }); setA(q.dn, { opacity: on(i) ? .9 : 0, fill: I ? C.bad : '#fff', stroke: C.bad }); });
      zl[0].t.textContent = `z=−${zt}`; zl[1].t.textContent = `z=+${zt}`; il[1].t.textContent = `Q3+${ik}×IQR = ${fmt(b, 0)}`; il[0].t.textContent = `Q1−${ik}×IQR = ${fmt(a, 0)}`;
      const added = pt.filter((_, i) => on(i)).map(q => q.v), cz = added.filter(v => v < lo || v > hi).length, ci = added.filter(v => v < a || v > b).length; head.innerHTML = '';
      const [h0, b0] = lim(base), gone = added.length - cz; setA(old.l, { x1: x(h0), x2: x(h0), opacity: added.length ? 1 : 0 }); old.t.textContent = added.length && hi - h0 > 7 ? `原本 ${fmt(h0, 0)}` : ''; old.t.setAttribute('x', x(h0));
      head.append(h('div', null, h('b', null, added.length ? `已加入 ${added.length} 個極端值` : '還沒加入極端值'), added.length ? `　標準差法抓到 ${cz} 個，盒鬚圖抓到 ${ci} 個。` : '　按播放，一次加一個，看紅色門檻怎麼往外移。'),
        h('div', null, added.length ? `標準差法上界 ${fmt(h0, 0)} → ${fmt(hi, 0)}，盒鬚圖上界 ${fmt(b0, 0)} → ${fmt(b, 0)}。` : '藍色區＝標準差法認為正常的範圍。'),
        h('div', null, !added.length ? '' : gone ? `空心圓就是逃掉的 ${gone} 個：極端值把標準差撐大，門檻退到它們外面。` : k >= 8 && !zero ? '再勾選「加入 3 筆 0」，看紅線還會退多遠；也可以調高 z 門檻。' : '極端值越多，紅線退得越遠；盒鬚圖幾乎不動。'));
      k1.v.textContent = `${fmt(m, 1)} / ${fmt(sd, 1)}`; k2.t.textContent = `標準差法門檻 (|z|>${zt})`; k2.v.textContent = `${fmt(lo, 0)} ～ ${fmt(hi, 0)}`; k2.u.textContent = `標記 ${zF.length} 筆`; k3.t.textContent = `IQR 法門檻 (${ik} 倍)`; k3.v.textContent = `${fmt(a, 0)} ～ ${fmt(b, 0)}`; k3.u.textContent = `標記 ${iF.length} 筆`;
    }
    show(false);
    const sk = slider('加入極端高值', 0, 10, 1, () => k, v => { p.stop(); k = v; }, () => { show(true); p.sync(); }, v => v + ' 個'), set = v => { k = v; sk.querySelector('input').value = v; sk.querySelector('.val').textContent = v + ' 個'; show(true); };
    const p = player({ count: () => 11, get: () => k, set, ms: () => 1300 }), re = () => { p.stop(); show(true); };
    $('#w-out').append(h('div', { class: 'row' }, sk, check('加入 3 筆「0（未量測）」', () => zero, v => zero = v, re), slider('z 門檻', 2, 4, .1, () => zt, v => zt = v, re, v => (+v).toFixed(1)), h('label', { class: 'ctl' }, 'IQR 倍數', seg([[1.5, '1.5'], [3, '3']], () => ik, v => ik = v, re))), p.el, head, wrap(sv, 1), h('div', { class: 'kpi', style: { marginTop: '6px' } }, k1.box, k2.box, k3.box),
      h('div', { class: 'note warn', style: fs14 }, '觀察：極端值與「0」越多，標準差被撐得越大，z 門檻跟著退得越遠，比較不極端的就可能逃掉（遮蔽效應）。四分位數幾乎不動，所以 IQR 法較穩健。血壓 0 是遺失，不是離群值——應先轉成遺失再偵測。'),
      h('p', { class: 'ai' }, h('b', null, '另外兩種方法：'), '距離法（第 k 個最近鄰居有多遠，須先縮放）與密度法 LOF（周圍密度比鄰居稀疏多少，LOF 明顯 > 1）。W7 異常偵測會深入。AI Studio：Detect Outlier 系列會新增 outlier 欄位。'));
  })();

  // ================= 09 手算 r：六位病人 =================
  (function () {
    const O = [[120, 78], [132, 85], [118, 74], [145, 94], [138, 90], [126, 82]], D = O.map(d => d.slice()); let fi = 8, an = null;
    const W = 480, H = 400, sv = mk(W, H), gA = s('g', null, sv), gR = s('g', null, sv), gM = s('g', null, sv), gP = s('g', null, sv);
    const heads = ['病人', '收縮壓 x', '舒張壓 y', 'x−x̄', 'y−ȳ', '(x−x̄)(y−ȳ)', '(x−x̄)²', '(y−ȳ)²'], rows = D.map((d, i) => { const inp = [0, 1].map(j => { const e = h('input', { type: 'number', value: d[j], 'aria-label': `P${i + 1} ${j ? '舒張壓' : '收縮壓'}` }); e.oninput = () => { const v = parseFloat(e.value); if (!isNaN(v)) { D[i][j] = v; p.stop(); fi = 8; show(false); p.sync(); } }; return e; }), c = [0, 1, 2, 3, 4].map(q => h('td', { class: 'num' + (q === 2 ? ' hl' : '') })); return { inp, c, tr: h('tr', null, h('td', null, 'P' + (i + 1)), inp.map(e => h('td', null, e)), c) }; });
    const B = { style: { fontWeight: 700 } }, ft = [h('td', { class: 'num' }), h('td', { class: 'num' }), h('td'), h('td'), h('td', { class: 'num hl', ...B }), h('td', { class: 'num', ...B }), h('td', { class: 'num', ...B })];
    const calc = h('div', { class: 'mv-calc t4' }), form = h('div', { class: 'note', style: { fontSize: '15px', fontFamily: 'var(--mono)' } });
    function show(d) {
      if (an) an.stop(); const x = D.map(q => q[0]), y = D.map(q => q[1]), mx = S.mean(x), my = S.mean(y), dx = x.map(v => v - mx), dy = y.map(v => v - my), P = dx.map((v, i) => v * dy[i]), sp = S.sum(P), sx = S.sum(dx.map(v => v * v)), sy = S.sum(dy.map(v => v * v)), den = Math.sqrt(sx * sy), r = sp / den;
      const x0 = Math.min(112, S.min(x) - 5), x1 = Math.max(150, S.max(x) + 5), y0 = Math.min(66, S.min(y) - 5), y1 = Math.max(100, S.max(y) + 5), X = scale(x0, x1, 40, W - 12), Y = scale(y0, y1, H - 42, 14);
      gA.innerHTML = gR.innerHTML = gM.innerHTML = gP.innerHTML = ''; U.ticks(x0, x1, 5).forEach(t => { s('line', { x1: X(t), x2: X(t), y1: 14, y2: H - 42, class: 'grid' }, gA); T(gA, X(t), H - 24, t, { a: 'middle', c: '#4a5b75' }); }); U.ticks(y0, y1, 5).forEach(t => { s('line', { x1: 40, x2: W - 12, y1: Y(t), y2: Y(t), class: 'grid' }, gA); T(gA, 34, Y(t) + 4, t, { a: 'end', c: '#4a5b75' }); }); T(gA, W - 12, H - 6, '收縮壓 x', { a: 'end', c: '#4a5b75' }); T(gA, 46, 26, '舒張壓 y', { c: '#4a5b75' });
      const now = fi - 2, upto = fi >= 8 ? 5 : now, rc = [];
      if (fi >= 1) { s('line', { x1: X(mx), x2: X(mx), y1: 14, y2: H - 42, stroke: '#14274a', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, gM); s('line', { x1: 40, x2: W - 12, y1: Y(my), y2: Y(my), stroke: '#14274a', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, gM); T(gM, X(mx) + 5, H - 48, 'x̄=' + fmt(mx, 2), { w: 700, halo: 1 }); T(gM, W - 14, Y(my) - 6, 'ȳ=' + fmt(my, 2), { a: 'end', w: 700, halo: 1 }); }
      for (let i = 0; i <= upto && fi >= 2; i++) { const c = P[i] >= 0 ? C.blue : C.amber, hot = i === now && fi < 8; rc.push([s('rect', { fill: c, 'fill-opacity': hot ? .42 : .16, stroke: c, 'stroke-width': hot ? 2.6 : 1 }, gR), i, hot && d]); if (hot) { const tiny = Math.abs(X(x[i]) - X(mx)) < 80 || Math.abs(Y(y[i]) - Y(my)) < 26, rt = x[i] >= mx; T(gP, tiny ? X(x[i]) + (rt ? 16 : -14) : (X(x[i]) + X(mx)) / 2, tiny ? Y(y[i]) + 22 : (Y(y[i]) + Y(my)) / 2 + 5, (P[i] >= 0 ? '+' : '−') + fmt(Math.abs(P[i]), 2), { a: tiny ? (rt ? 'start' : 'end') : 'middle', f: 15, w: 700, c, halo: 1 }); } }
      an = tween(d ? 600 : 0, p => rc.forEach(([e, i, g]) => { const q = g ? p : 1, ex = lerp(X(mx), X(x[i]), q), ey = lerp(Y(my), Y(y[i]), q); setA(e, { x: Math.min(ex, X(mx)), y: Math.min(ey, Y(my)), width: Math.abs(ex - X(mx)), height: Math.abs(ey - Y(my)) }); }));
      D.forEach((q, i) => { s('circle', { cx: X(q[0]), cy: Y(q[1]), r: i === now && fi < 8 ? 9 : 7, fill: i === now && fi < 8 ? '#e08a2c' : '#14274a', stroke: '#fff', 'stroke-width': 1.6 }, gP); T(gP, X(q[0]) - 12, Y(q[1]) - 9, 'P' + (i + 1), { a: 'end', w: 700, halo: 1 }); });
      rows.forEach((q, i) => { const ok = fi >= 2 && i <= upto; [dx[i], dy[i], P[i], dx[i] ** 2, dy[i] ** 2].forEach((v, j) => q.c[j].textContent = ok ? fmt(v, 2) : '…'); q.tr.className = i === now && fi < 8 ? 'now' : ''; });
      const e = fi === 8; ft[0].textContent = fi >= 1 ? 'x̄=' + fmt(mx, 2) : '…'; ft[1].textContent = fi >= 1 ? 'ȳ=' + fmt(my, 2) : '…'; ft[4].textContent = e ? fmt(sp, 2) : '…'; ft[5].textContent = e ? fmt(sx, 2) : '…'; ft[6].textContent = e ? fmt(sy, 2) : '…';
      calc.innerHTML = ''; const ln = (...a) => calc.append(h('div', null, ...a)), m = t => h('span', { class: 'm' }, t), sg = v => (v >= 0 ? '+' : '−') + fmt(Math.abs(v), 2);
      if (fi === 0) { ln(h('b', null, '六位病人，每人一個點')); ln('收縮壓高的人，舒張壓是不是也高？'); }
      if (fi === 1) { ln(h('b', null, '先畫出兩條平均線')); ln(m(`x̄ = ${fmt(S.sum(x), 0)} ÷ 6 = ${fmt(mx, 2)}`)); ln(m(`ȳ = ${fmt(S.sum(y), 0)} ÷ 6 = ${fmt(my, 2)}`)); ln('平均線把圖切成四塊。'); }
      if (fi >= 2 && fi < 8) { const same = P[now] >= 0; ln(h('b', null, `P${now + 1}：離兩個平均各多遠`)); ln(m(`x−x̄ = ${sg(dx[now])}，y−ȳ = ${sg(dy[now])}`)); ln(m(`相乘 = ${sg(P[now])}（方塊面積）`)); ln(same ? '同方向偏離 → 藍色，讓 r 變大。' : '反方向偏離 → 橘色，讓 r 變小。'); ln(m(`到目前為止加總 = ${sg(S.sum(P.slice(0, now + 1)))}`)); }
      if (e) { ln(h('b', null, '全部加起來')); ln(m(`分子＝方塊面積加總 = ${fmt(sp, 2)}`)); ln(m(`r = ${fmt(sp, 2)} ÷ ${fmt(den, 2)} = ${isNaN(r) ? '—' : r.toFixed(4)}`)); ln(P.every(v => v >= 0) ? '六個方塊都是藍色，所以 r 很接近 1。' : `有 ${P.filter(v => v < 0).length} 個橘色方塊在扣分，r 就被拉低。`); }
      const hv = { style: { visibility: e ? 'visible' : 'hidden' } }; form.innerHTML = ''; form.append(h('div', null, 'r = Σ(x−x̄)(y−ȳ) ÷ √( Σ(x−x̄)² × Σ(y−ȳ)² )'), h('div', hv, `分子 = ${fmt(sp, 2)}`), h('div', hv, `分母 = √(${fmt(sx, 2)} × ${fmt(sy, 2)}) = ${fmt(den, 2)}`), h('div', { style: { ...hv.style, fontSize: '18px', fontWeight: 700, color: Math.abs(r) >= .8 ? 'var(--bad)' : 'var(--ink)' } }, `r = ${fmt(sp, 2)} ÷ ${fmt(den, 2)} = ${isNaN(r) ? '—' : r.toFixed(4)}`));
    }
    const p = player({ count: () => 9, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i < 2 ? 1800 : 2000 }), load = () => { rows.forEach((q, i) => q.inp.forEach((e, j) => e.value = D[i][j])); p.stop(); fi = 8; show(false); p.sync(); };
    $('#w-hand').append(h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { O.forEach((d, i) => D[i] = d.slice()); load(); } }, '還原講義數字'), h('button', { class: 'btn sm', onclick: () => { D[3][1] = 70; load(); } }, 'P4 改成 70'), h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '試試：把 P4 的舒張壓改成 70，r 會掉多少？')), p.el,
      h('div', { class: 'grid2 stage' }, sv.parentNode, h('div', null, calc, form)), h('div', { class: 'tscroll m1i-in', style: { marginTop: '10px' } }, h('table', { class: 'dt' }, h('tr', null, heads.map(c => h('th', null, c))), rows.map(q => q.tr), h('tr', null, h('td', B, '合計'), ft))),
      h('p', { class: 'ai' }, '分子：x 與 y 是否一起偏離各自的平均（同方向 → 正）。分母：把單位除掉，所以 r 無單位、落在 −1 到 +1。★ 本例為教學用數字；真實族群收縮壓與舒張壓 r 約 0.6–0.75。AI Studio：Correlation Matrix 一次算完。'));
    show(false); Motion.autoplay($('#w-hand'), p);
  })();

  // ================= 10 不縮放時，年齡等於不存在（k-NN） =================
  (function () {
    const r = rng(31), P = []; for (let i = 0; i < 120; i++) P.push({ age: 20 + r() * 60, inc: Math.max(150, Math.min(1200, 550 + 230 * randn(r))) });
    const ma = S.mean(P.map(p => p.age)), sa = S.sd(P.map(p => p.age)), mi = S.mean(P.map(p => p.inc)), si = S.sd(P.map(p => p.inc));
    let q = { age: 30, inc: 600 }, z = false;
    const nn = z => P.map((p, i) => { const da = z ? (p.age - q.age) / sa : p.age - q.age, di = z ? (p.inc - q.inc) / si : p.inc - q.inc; return { i, d: Math.sqrt(da * da + di * di), da2: da * da, di2: di * di }; }).sort((a, b) => a.d - b.d).slice(0, 5);
    // 上圖：兩軸用同一把尺
    const W = 860, H = 300, sv = mk(W, H), CX = 430, CY = 138, uR = .72, uZ = 58; s('rect', { x: 10, y: 8, width: W - 20, height: 258, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv);
    const pos = (p, z) => z ? [CX + (p.inc - mi) / si * uZ, CY - (p.age - ma) / sa * uZ] : [CX + (p.inc - 650) * uR, CY - (p.age - ma) * uR];
    const ring = s('circle', { fill: '#fdeee2', stroke: C.amber, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, sv), gl = s('g', null, sv), dots = P.map(() => s('circle', { r: 4.4 }, sv)), qd = s('circle', { r: 8, fill: C.bad, stroke: '#fff', 'stroke-width': 2 }, sv);
    T(sv, 24, 30, '↑ 年齡', { f: 14 }); T(sv, W - 24, 256, '收入 →', { f: 14, a: 'end' }); const bar = s('line', { x1: 20, y1: 284, y2: 284, stroke: '#14274a', 'stroke-width': 4, 'stroke-linecap': 'round' }, sv), bt = T(sv, 0, 289, '', { f: 14 });
    const mv = mover([]), cap = h('div', { class: 'mv-calc', style: { minHeight: '76px' } }), pan = h('div', { class: 'grid2' }), msg = h('div', { class: 'note', style: fs14 });
    function stage(d) { const NB = nn(z), set = new Set(NB.map(n => n.i)), Q = pos(q, z), R = NB[4].d * (z ? uZ : uR), to = [...P.flatMap(p => pos(p, z)), ...Q, R, z ? uZ : 100 * uR];
      gl.innerHTML = ''; const ls = NB.map(n => [n.i, s('line', { stroke: C.amber, 'stroke-width': 1.8 }, gl)]); dots.forEach((e, i) => setA(e, { fill: set.has(i) ? C.amber : GR, 'fill-opacity': set.has(i) ? 1 : .55, r: set.has(i) ? 6 : 4.4 }));
      mv(to, d ? 1200 : 0, v => { const n = 240; dots.forEach((e, i) => setA(e, { cx: v[2 * i], cy: v[2 * i + 1] })); setA(qd, { cx: v[n], cy: v[n + 1] }); setA(ring, { cx: v[n], cy: v[n + 1], r: Math.max(0, v[n + 2]) }); ls.forEach(([i, l]) => setA(l, { x1: v[n], y1: v[n + 1], x2: v[2 * i], y2: v[2 * i + 1] })); bar.setAttribute('x2', 20 + v[n + 3]); bt.setAttribute('x', 30 + v[n + 3]); });
      bt.textContent = z ? '1 個標準差（收入、年齡都是這麼長）' : '100（收入差 100 千元，或年齡差 100 歲，都是這麼長）';
      const ages = NB.map(n => P[n.i].age), sh = Math.round(S.mean(NB.map(n => n.di2 / (n.da2 + n.di2 || 1))) * 100); cap.innerHTML = '';
      cap.append(h('div', null, h('b', null, z ? 'Z-Score 後：兩欄都換成「幾個標準差」' : '未縮放：年齡被壓成扁扁一條')), h('div', null, `圈起來的 5 個最近鄰居，年齡 ${fmt(S.min(ages), 0)}–${fmt(S.max(ages), 0)} 歲；距離裡收入佔 ${sh}%、年齡佔 ${100 - sh}%。`)); }
    function panel(title, z) { const NB = nn(z), set = new Set(NB.map(n => n.i)), box = h('div');
      const g = U.scatter(box, P.map((p, i) => ({ x: p.age, y: p.inc, c: set.has(i) ? C.amber : GR, r: set.has(i) ? 5 : 3, op: set.has(i) ? 1 : .55 })), { w: 380, h: 280, xmin: 18, xmax: 82, ymin: 100, ymax: 1250, xlabel: '年齡', ylabel: '收入（千元）', over: [(sv, x, y) => { NB.forEach(n => s('line', { x1: x(q.age), y1: y(q.inc), x2: x(P[n.i].age), y2: y(P[n.i].inc), stroke: C.amber, 'stroke-width': 1.4 }, sv)); s('circle', { cx: x(q.age), cy: y(q.inc), r: 7, fill: C.bad, stroke: '#fff', 'stroke-width': 2 }, sv); }] });
      const yl = Array.from(g.sv.querySelectorAll('text')).pop(); if (yl && yl.textContent === '收入（千元）') { yl.removeAttribute('transform'); setA(yl, { x: 50, y: 24, 'text-anchor': 'start' }); }
      g.sv.style.cursor = 'crosshair'; g.sv.addEventListener('click', e => { const pt = g.sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const c = pt.matrixTransform(g.sv.getScreenCTM().inverse()); q = { age: Math.max(20, Math.min(80, g.x.inv(c.x))), inc: Math.max(150, Math.min(1200, g.y.inv(c.y))) }; draw(true); });
      const ages = NB.map(n => P[n.i].age), share = S.mean(NB.map(n => n.di2 / (n.da2 + n.di2 || 1))); return h('div', null, h('div', { style: { fontWeight: 600, fontSize: '14px' } }, title), box, h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, `5 個鄰居年齡：${fmt(S.min(ages), 0)}–${fmt(S.max(ages), 0)} 歲　·　距離中收入佔 ${Math.round(share * 100)}%`)); }
    function draw(d) { stage(d); pan.innerHTML = ''; pan.append(panel('① 原始尺度的 5 個最近鄰居', false), panel('② Z-Score 後的 5 個最近鄰居', true)); msg.textContent = `查詢點：${fmt(q.age, 0)} 歲、收入 ${fmt(q.inc, 0)} 千元。原始尺度下，收入差 50 與年齡差 5 平方後，收入的貢獻是年齡的 100 倍——鄰居落在一條水平帶上，年齡幾乎沒作用。Z-Score 後兩者都變成「離平均幾個標準差」，等權參與。影響所有用距離的方法：k-NN、K-Means、PCA、SVM、神經網路。`; }
    const sg = seg([[false, '未縮放'], [true, 'Z-Score 後']], () => z, v => z = v, () => stage(true));
    $('#w-knn').append(h('div', { class: 'row', style: { marginBottom: '10px' } }, h('b', { style: { fontSize: '16px' } }, 'k-NN 眼中的距離'), sg, h('span', { style: small }, '切換看看，最近的 5 個人換成誰')), cap, wrap(sv, 1), h('b', { style: { display: 'block', margin: '18px 0 8px', fontSize: '16px' } }, '畫在一般座標軸上，並排比較（點圖換查詢點）'), pan, msg); draw(false);
    if (!RM && 'IntersectionObserver' in window) { let done = false; const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !done) { done = true; io.disconnect(); setTimeout(() => { if (!z && !used) sg.lastChild.click(); }, 1800); } }, { threshold: .6 }); let used = false; sg.addEventListener('pointerdown', () => { used = true; }); io.observe(sv); }
  })();

  // ================= 12 同一位病人不能同時出現在訓練與測試 =================
  (function () {
    const V = []; [['A', 3], ['B', 4], ['C', 2], ['D', 3]].forEach(([p, n]) => { for (let i = 1; i <= n; i++) V.push(p + i); });
    const PC = { A: C.accent, B: C.amber, C: C.blue, D: '#6b49a8' }, PT = ['A', 'B', 'C', 'D']; let mode = 'visit', seed = 3, fi = 2;
    function split() { const r = rng(seed); if (mode === 'visit') { const idx = V.map((v, i) => [r(), i]).sort((a, b) => a[0] - b[0]), t = new Set(idx.slice(0, 3).map(x => V[x[1]])); return v => t.has(v); } const tp = PT[Math.floor(r() * 4)]; return v => v[0] === tp; }
    const W = 860, H = 268, sv = mk(W, H), bA = s('g', { opacity: 0 }, sv), bB = s('g', null, sv);
    PT.forEach((p, i) => { s('rect', { x: 14 + i * 211, y: 34, width: 199, height: 190, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, bA); T(bA, 28 + i * 211, 56, `病人 ${p}`, { f: 15, w: 700, c: PC[p] }); });
    s('rect', { x: 14, y: 34, width: 540, height: 190, rx: 12, fill: '#eef5ff', stroke: '#b9cfee' }, bB); s('rect', { x: 598, y: 34, width: 248, height: 190, rx: 12, fill: '#fdf0e7', stroke: '#eec3a5' }, bB); const tA = T(bB, 28, 56, '', { f: 15, w: 700 }), tB = T(bB, 612, 56, '', { f: 15, w: 700 });
    s('line', { x1: 576, x2: 576, y1: 24, y2: 234, stroke: C.bad, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, bB); T(bB, 576, 254, '切分', { a: 'middle', w: 700, c: C.bad });
    const gl = s('g', null, sv), chip = V.map(v => { const g = s('g', null, sv), rc = s('rect', { x: -26, y: -17, width: 52, height: 34, rx: 9, fill: PC[v[0]], stroke: '#fff', 'stroke-width': 0 }, g); T(g, 0, 6, v, { a: 'middle', f: 16, w: 700, c: '#fff' }); return { g, rc }; });
    const home = V.map(v => { const p = PT.indexOf(v[0]), i = +v[1] - 1; return [14 + p * 211 + 44 + (i % 3) * 56, 118 + Math.floor(i / 3) * 52]; }), cnt = h('div', { class: 'mv-calc', style: { minHeight: '76px' } }), msg = h('div', { class: 'note', style: { ...fs14, minHeight: '68px' } }), mv = mover(home.flat());
    function show(d) {
      const isT = split(), tr = V.filter(v => !isT(v)), te = V.filter(isT), a = new Set(tr.map(v => v[0])), inter = [...new Set(te.map(v => v[0]))].filter(p => a.has(p)), sp = fi >= 1;
      const slot = (n, x0, w) => [x0 + (n % w) * 66, 118 + Math.floor(n / w) * 48]; let i1 = 0, i2 = 0; const to = V.map((v, i) => !sp ? home[i] : isT(v) ? slot(i2++, 646, 3) : slot(i1++, 60, 7));
      gl.innerHTML = ''; const ls = []; if (fi === 2) te.forEach(v => { if (inter.includes(v[0])) tr.filter(q => q[0] === v[0]).forEach(q => ls.push([V.indexOf(v), V.indexOf(q), s('path', { fill: 'none', stroke: C.bad, 'stroke-width': 2.2, 'stroke-dasharray': '5 4', opacity: .75 }, gl)])); });
      const o0 = +bA.getAttribute('opacity'); mv(to.flat(), d ? 900 : 0, (v, p) => { chip.forEach((c, i) => c.g.setAttribute('transform', `translate(${v[2 * i]} ${v[2 * i + 1]})`)); ls.forEach(([x, y, l]) => { const [ax, ay, bx, by] = [v[2 * x], v[2 * x + 1] - 17, v[2 * y], v[2 * y + 1] - 17]; l.setAttribute('d', `M${ax},${ay} Q${(ax + bx) / 2},${Math.min(ay, by) - 40} ${bx},${by}`); }); const o = lerp(o0, sp ? 0 : 1, p); bA.setAttribute('opacity', o); bB.setAttribute('opacity', 1 - o); });
      chip.forEach((c, i) => { const hot = fi === 2 && inter.includes(V[i][0]); setA(c.rc, { stroke: hot ? C.bad : '#fff', 'stroke-width': hot ? 4 : 0 }); c.g.setAttribute('opacity', fi === 2 && inter.length && !hot ? .35 : 1); }); tA.textContent = `訓練集（${tr.length}）`; tB.textContent = `測試集（${te.length}）`;
      cnt.innerHTML = ''; const ln = (...a) => cnt.append(h('div', null, ...a)); if (fi === 0) { ln(h('b', null, '① 4 位病人、12 次就診')); ln('同一種顏色是同一位病人。'); } if (fi === 1) { ln(h('b', null, mode === 'visit' ? '② 不看病人是誰，隨機抽 3 次就診當測試' : '② 抽一位病人，他的就診全部當測試')); ln(mode === 'visit' ? '同一位病人的就診可能被拆到兩邊。' : '同一位病人的就診一定在同一邊。'); } if (fi === 2) { ln(h('b', null, '③ 檢查：有沒有人兩邊都出現？')); ln(inter.length ? `紅線連起來的是同一位病人：${inter.join('、')}。` : '沒有紅線，兩邊沒有共同的病人。'); }
      msg.style.visibility = fi === 2 ? 'visible' : 'hidden'; msg.className = 'note' + (inter.length ? ' bad' : ''); msg.textContent = inter.length ? `交集：${inter.join('、')} 共 ${inter.length} 人 → 洩漏。模型在測試時認出「老朋友」，分數虛高。` : '交集：0 人 → 測試集全是新病人。AI Studio：病歷號設成 batch 角色，Cross Validation 勾選 split on batch attribute。';
    }
    show(false); const p = player({ count: () => 3, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2300 }), re = () => { p.stop(); fi = 2; show(true); p.sync(); };
    $('#w-group').append(h('div', { class: 'row' }, seg([['visit', '✗ 依就診隨機切'], ['patient', '✓ 依病人切']], () => mode, v => mode = v, re), h('button', { class: 'btn sm', onclick: () => { seed++; re(); } }, '重新隨機切'), h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, '4 位病人、12 次就診')), p.el, cnt, wrap(sv, 1), msg);
  })();

  Motion.init({ skip: ['p13', 'p14'] });
})();
