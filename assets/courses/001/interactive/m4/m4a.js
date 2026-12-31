/* M4 互動頁 A：共用工具、PART 01–08（集成） */
(function () {
  'use strict';
  const { h, $, S, fmt, C, rng, randn, seg, slider, check } = U;
  U.initModule('m4');
  const cap = (el, px) => { el.style.maxWidth = Math.round(px * 1.25) + 'px'; el.style.width = '100%'; el.style.margin = '0 auto'; return el; };
  const COL = ['#0e7a84', '#c8561b', '#2c67b5', '#6b49a8', '#bc3838', '#2c7a4b'];
  const row = (...a) => h('div', { class: 'row', style: { marginBottom: '6px' } }, ...a);
  const lbl = t => h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, t);
  const nt = (t, cls = '') => h('div', { class: 'note ' + cls, style: { fontSize: '14px' } }, t);
  const ttl = t => h('b', { style: { fontSize: '13.5px' } }, t);
  /* 通用折線圖：series=[{pts:[[x,y]],color,w,dash,dots}]；o: w,h,xmin..,xl,yl,yfmt,marks:[{x,label,color}],over */
  function lc(box, series, o = {}) {
    const W = o.w || 420, H = o.h || 240, m = { l: o.ml || 46, r: 12, t: 12, b: 36 }, sv = U.svgBox(box, W, H);
    const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.flatMap(s => s.pts.map(p => p[1])).filter(Number.isFinite);
    const x0 = o.xmin ?? Math.min(...xs), x1 = o.xmax ?? Math.max(...xs), y0 = o.ymin ?? Math.min(...ys), y1 = o.ymax ?? Math.max(...ys);
    const x = U.scale(x0, x1, m.l, W - m.r), y = U.scale(y0, y1, H - m.b, m.t), cy = v => y(Math.max(y0, Math.min(y1, v)));
    (o.yt || U.ticks(y0, y1, 4)).forEach(t => { U.s('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: 'grid' }, sv); U.s('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', text: o.yfmt ? o.yfmt(t) : +(+t).toFixed(3) }, sv); });
    (o.xt || U.ticks(x0, x1, 5)).forEach(t => U.s('text', { x: x(t), y: H - m.b + 16, 'text-anchor': 'middle', text: o.xfmt ? o.xfmt(t) : t }, sv));
    U.s('line', { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: 'axis' }, sv);
    (o.under || []).forEach(f => f(sv, x, y));
    series.forEach(s => { if (s.pts.length > 1 && !s.dotsOnly) U.s('polyline', { points: s.pts.map(p => `${x(p[0])},${cy(p[1])}`).join(' '), fill: 'none', stroke: s.color || C.accent, 'stroke-width': s.w || 2, 'stroke-dasharray': s.dash || null, opacity: s.op ?? 1 }, sv); if (s.dots) s.pts.forEach(p => U.s('circle', { cx: x(p[0]), cy: cy(p[1]), r: s.r || 3, fill: s.color || C.accent, 'fill-opacity': s.dop ?? .8 }, sv)); });
    (o.marks || []).forEach(mk => { U.s('line', { x1: x(mk.x), x2: x(mk.x), y1: m.t, y2: H - m.b, stroke: mk.color || C.ink, 'stroke-dasharray': '4 3', 'stroke-width': 1.4 }, sv); if (mk.label) U.s('text', { x: x(mk.x) + 4, y: m.t + 26 + (mk.dy || 0), text: mk.label, style: `font-size:11px;fill:${mk.color || C.ink}` }, sv); });
    if (o.xl) U.s('text', { x: (m.l + W - m.r) / 2, y: H - 3, 'text-anchor': 'middle', text: o.xl, style: 'font-size:12px;fill:#4a5b75' }, sv);
    if (o.yl) U.s('text', { x: 12, y: (m.t + H - m.b) / 2, 'text-anchor': 'middle', transform: `rotate(-90 12 ${(m.t + H - m.b) / 2})`, text: o.yl, style: 'font-size:12px;fill:#4a5b75' }, sv);
    if (o.legend) o.legend.forEach(([t, c, d], i) => { const lx = m.l + 8 + i * (o.legW || 92); U.s('line', { x1: lx, x2: lx + 16, y1: m.t + 4, y2: m.t + 4, stroke: c, 'stroke-width': 2.4, 'stroke-dasharray': d || null }, sv); U.s('text', { x: lx + 20, y: m.t + 8, text: t, style: 'font-size:11px' }, sv); });
    (o.over || []).forEach(f => f(sv, x, y)); return { sv, x, y };
  }
  const invNorm = p => { const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924], b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857], c = [-7.78489400243029e-3, -.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878], d = [7.78469570904146e-3, .32246712907004, 2.445134137143, 3.75440866190742], pl = .02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) return -invNorm(1 - p); const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); };
  const map2 = (box, f, pts, o = {}) => U.scatter(box, pts.map((p, i) => ({ x: p.x[0], y: p.x[1], c: p.y ? C.bad : C.blue, r: o.r ? o.r(i) : 3.2, op: .9 })), { w: o.w || 340, h: o.h || 300, xmin: 0, xmax: 9, ymin: 0, ymax: 9, noGrid: true, xlabel: '特徵 1', ylabel: '特徵 2', under: [(sv, x, y) => ML.regionMap(sv, x, y, (a, b) => f([a, b]), 0, 9, 0, 9, o.n || 48, o.n || 48)], over: o.over || [] });
  const acc = (f, P) => S.mean(P.map(p => ((f(p.x) >= .5 ? 1 : 0) === p.y) ? 1 : 0));
  const M4 = window.M4 = { cap, COL, row, lbl, nt, ttl, lc, invNorm, map2, acc };

  // ================= P01 =================
  U.sorter('#w-map', [
    ['已有再入院預測模型（AUC 0.81），想再提高幾個百分點', '集成', '有標註、已經有模型 → 集成。'],
    ['加護病房監視器：找出訊號突然怪異的時段，幾乎沒有標註', '異常偵測', '沒標註、想找怪的。'],
    ['哪些藥品常同時開在同一張處方上？', '關聯規則', '沒有 Y 要預測，要找「常一起出現」。'],
    ['預測下個月每天的急診人次以排班', '時間序列', '資料有時間順序，切分方式要改。'],
    ['決策樹換一批資料就長得完全不同，結果不穩', '集成', '換資料就差很多，是高變異 → Bagging／隨機森林。'],
    ['健保申報資料中找出可能的異常申報，交稽核人員覆核', '異常偵測', '定位成「縮小範圍的工具」。'],
    ['糖尿病病人常同時有哪些共病？', '關聯規則', '注意：一筆交易＝一位病人。'],
    ['預測未來四週的衛材耗用量', '時間序列', '先建基準線：這週＝上週同期。'],
  ], ['集成', '異常偵測', '關聯規則', '時間序列']);

  // ================= P02 偏誤—變異 =================
  (function () {
    const f = x => Math.sin(2 * Math.PI * x) * .9 + .6 * x, n = 18, sd = .32;
    const sample = r => { const x = Array.from({ length: n }, () => r()), y = x.map(v => f(v) + sd * randn(r)); return { x, y }; };
    const G = Array.from({ length: 101 }, (_, i) => i / 100);
    let deg = 3, seed = 1; const ctl = h('div'), out = h('div');
    const stats = {}; const getStats = d => { if (stats[d]) return stats[d]; const r = rng(500 + d), preds = []; for (let k = 0; k < 60; k++) { const s = sample(r), g = ML.polyfit(s.x, s.y, d, 0, 1); preds.push(G.map(v => Math.max(-3, Math.min(3, g(v))))); } const avg = G.map((_, j) => S.mean(preds.map(p => p[j])));
      const bias2 = S.mean(G.map((v, j) => (avg[j] - f(v)) ** 2)), vr = S.mean(G.map((_, j) => S.mean(preds.map(p => (p[j] - avg[j]) ** 2)))); return stats[d] = { bias2, vr }; };
    function draw() { out.innerHTML = ''; const r = rng(seed * 31 + 7), fits = []; let lastS; for (let k = 0; k < 6; k++) { const s = sample(r); lastS = s; fits.push(ML.polyfit(s.x, s.y, deg, 0, 1)); }
      const avgF = v => S.mean(fits.map(g => g(v))), st = getStats(deg);
      const mk = (title, ser) => { const b = h('div'); lc(b, ser, { w: 300, h: 230, xmin: 0, xmax: 1, ymin: -1.6, ymax: 2.2, xt: [0, .5, 1], yt: [-1, 0, 1, 2] }); return h('div', null, ttl(title), b); };
      const truth = { pts: G.map(v => [v, f(v)]), color: C.ink, w: 3 };
      const thin = fits.map((g, i) => ({ pts: G.map(v => [v, g(v)]), color: COL[i % 6], w: 1.2, op: .75 }));
      const grid = h('div', { class: 'grid3' }, mk('① 一次抽樣的模型', [{ pts: lastS.x.map((v, i) => [v, lastS.y[i]]), dots: true, dotsOnly: true, color: C.gray }, truth, thin[5]]), mk('② 六次抽樣的六個模型', [truth, ...thin]), mk('③ 六個模型的平均（集成）', [truth, ...thin.map(t => ({ ...t, op: .18 })), { pts: G.map(v => [v, avgF(v)]), color: C.bad, w: 2.6, dash: '6 3' }]));
      const bb = h('div'), sv = U.svgBox(bb, 360, 96), mx = Math.max(.12, st.bias2 + st.vr + sd * sd), xs = U.scale(0, mx, 110, 340);
      [['偏誤²', st.bias2, C.amber], ['變異', st.vr, C.blue], ['雜訊（不可約）', sd * sd, C.gray]].forEach(([t, v, c], i) => { U.s('text', { x: 104, y: 20 + i * 28, 'text-anchor': 'end', text: t }, sv); U.s('rect', { x: 110, y: 8 + i * 28, width: Math.max(1, xs(Math.min(v, mx)) - 110), height: 18, fill: c, rx: 3 }, sv); U.s('text', { x: Math.min(xs(Math.min(v, mx)) + 4, 300), y: 21 + i * 28, text: v.toFixed(3), style: 'font-size:11px;font-weight:600' }, sv); });
      const msg = deg <= 1 ? '一次式：六條線幾乎一樣（變異小），但都離真相很遠——高偏誤（欠擬合）。平均起來還是錯的：太弱的模型，平均起來還是偏；要換 Boosting 或加特徵。' : deg >= 7 ? '高次式：每次抽樣差很多（變異大），抓到的是雜訊——高變異（過擬合）。但右圖把六條平均後，抖動互相抵消，回到真相附近：這就是 Bagging 的原理。' : '中等複雜度：偏誤很小、變異中等。把六條平均（右圖）仍能再收斂一些，但進步有限，不一定要用集成。';
      out.append(grid, h('div', { class: 'grid2', style: { alignItems: 'center', marginTop: '6px' } }, h('div', null, ttl(`誤差分解（60 次抽樣估計，${deg} 次式）`), cap(bb, 380)), nt(msg, deg >= 7 || deg <= 1 ? 'warn' : ''))); }
    ctl.append(row(slider('模型複雜度（多項式次數）', 1, 10, 1, () => deg, v => deg = v, draw, v => v + ' 次'), h('button', { class: 'btn sm', onclick: () => { seed++; draw(); } }, '重新抽六批資料')));
    $('#w-bv').append(ctl, out, h('p', { class: 'ai' }, '一句話記住：Bagging 常藉平均降低變異；Boosting 常先改善偏誤。模型不穩定（換資料差很多）→ Bagging；模型太弱（怎麼調都不準）→ Boosting。')); draw();
  })();
  U.sorter('#w-diag', [
    ['訓練 0.68、測試 0.66', '高偏誤', '兩邊都差 → 換更強的模型、加特徵、用 Boosting。'],
    ['訓練 0.99、測試 0.71', '高變異', '訓練好測試差 → 減少複雜度、正則化、Bagging／隨機森林。'],
    ['訓練 0.91、測試 0.88（±0.09）', '變異偏高', '平均不錯但各折差很多 → 集成可降波動；也檢查資料量是否太少。'],
    ['訓練 0.91、測試 0.89（±0.02）', '健康', '已經夠好又穩，不需要集成。'],
    ['訓練 1.00、測試 0.80（±0.07）', '高變異', '單棵深樹的典型樣子 → 隨機森林。'],
    ['訓練 0.74、測試 0.73（±0.01）', '高偏誤', '很穩但不準 → 加特徵或 Boosting。'],
  ], ['高偏誤', '高變異', '變異偏高', '健康'], '「測試分數 ±」是交叉驗證各折的標準差——只看平均看不出穩不穩定。');

  // ================= P03 多樣性 =================
  (function () {
    const P = { same: ['1101101101', '1101101101', '1101101101'], diff: ['1101101101', '1011110111', '0111111011'], all: ['1111111111', '1111111111', '1111111111'] };
    let M = P.same.map(s => s.split('').map(Number)); const out = h('div');
    function draw() { out.innerHTML = ''; const vote = Array.from({ length: 10 }, (_, j) => M.reduce((s, r) => s + r[j], 0) >= 2 ? 1 : 0), accs = M.map(r => S.mean(r)), va = S.mean(vote);
      const cell = (v, on) => h('td', { style: { textAlign: 'center', cursor: on ? 'pointer' : 'default', color: v ? C.good : C.bad, fontWeight: 700, fontSize: '16px', background: v ? '' : 'var(--bad-soft)' } }, v ? '○' : '✕');
      const t = h('table', { class: 'dt' }, h('tr', null, h('th', null, ''), Array.from({ length: 10 }, (_, j) => h('th', { style: { textAlign: 'center' } }, '第' + (j + 1) + '題')), h('th', null, '準確率')),
        M.map((r, i) => h('tr', null, h('td', { style: { fontWeight: 600 } }, '模型 ' + (i + 1)), r.map((v, j) => { const c = cell(v, true); c.onclick = () => { M[i][j] = 1 - M[i][j]; draw(); }; return c; }), h('td', { class: 'num' }, Math.round(accs[i] * 100) + '%'))),
        h('tr', { style: { borderTop: '2px solid var(--ink)' } }, h('td', { style: { fontWeight: 700 } }, '多數決'), vote.map(v => cell(v, false)), h('td', { class: 'num hl', style: { fontWeight: 700 } }, Math.round(va * 100) + '%')));
      const ov = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => M[a].filter((v, j) => !v && !M[b][j]).length), best = Math.max(...accs);
      const msg = va > best ? `多數決 ${Math.round(va * 100)}% 高於最好的單一模型（${Math.round(best * 100)}%）——成員錯在不同的題目，彼此互補。` : va === best && ov.every(o => o === Math.min(...M.map(r => r.filter(v => !v).length))) ? '三個模型錯在同樣的題目，多數決結果與單一模型完全相同——集成沒有幫助。' : `多數決 ${Math.round(va * 100)}%，沒有超過最好的單一模型。看看哪幾題有兩個以上的模型同時答錯。`;
      out.append(row(h('button', { class: 'btn sm', onclick: () => { M = P.same.map(s => s.split('').map(Number)); draw(); } }, '錯在同樣題目'), h('button', { class: 'btn sm', onclick: () => { M = P.diff.map(s => s.split('').map(Number)); draw(); } }, '錯在不同題目'), h('button', { class: 'btn sm', onclick: () => { M = P.all.map(s => s.split('').map(Number)); draw(); } }, '全部改成答對')),
        h('div', { class: 'tscroll' }, t), h('div', { style: { fontSize: '13px', color: 'var(--muted)', margin: '4px 0' } }, `兩兩同時答錯的題數：模型1&2 ${ov[0]} 題、1&3 ${ov[1]} 題、2&3 ${ov[2]} 題`), nt(msg, va > best ? '' : 'warn')); }
    $('#w-div').append(out); draw();
  })();
  (function () {
    let p = .7, rho = .3, M = 25; const ctl = h('div'), out = h('div'), cache = {};
    const binom = (p, M) => { let s = 0, c = 1; for (let k = 0; k <= M; k++) { if (k) c = c * (M - k + 1) / k; if (k > M / 2) s += c * p ** k * (1 - p) ** (M - k); } return s; };
    const sim = (p, rho, M, N = 12000) => { if (rho <= 0) return binom(p, M); if (rho >= 1) return p; const key = [p.toFixed(2), rho.toFixed(1), M].join('|'); return cache[key] ?? (cache[key] = simRaw(p, rho, M, N)); };
    const simRaw = (p, rho, M, N) => { const r = rng(42), th = invNorm(p); let ok = 0; for (let k = 0; k < N; k++) { const z = randn(r); let c = 0; for (let m = 0; m < M; m++) if (Math.sqrt(rho) * z + Math.sqrt(1 - rho) * randn(r) < th) c++; if (c > M / 2) ok++; } return ok / N; };
    function draw() { out.innerHTML = ''; const Ms = [1, 3, 5, 7, 9, 15, 25], cur = sim(p, rho, M);
      const ser = [0, .3, .7, 1].map((rr, i) => ({ pts: Ms.map(m => [m, sim(p, rr, m)]), color: ['#2c7a4b', '#2c67b5', '#c8561b', '#bc3838'][i], w: 2, dots: true }));
      const b = h('div'); lc(b, ser, { w: 440, h: 250, xmin: 1, xmax: 25, ymin: .5, ymax: 1, xt: Ms, yfmt: t => Math.round(t * 100) + '%', xl: '成員數', legend: [['ρ = 0', '#2c7a4b'], ['ρ = 0.3', '#2c67b5'], ['ρ = 0.7', '#c8561b'], ['ρ = 1', '#bc3838']], legW: 70, over: [(sv, x, y) => U.s('circle', { cx: x(M), cy: y(cur), r: 7, fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, sv)] });
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(b, 460), h('div', null, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, '單一成員'), h('div', { class: 'v' }, Math.round(p * 100) + '%')), h('div', null, h('div', { class: 'k' }, `${M} 個成員多數決`), h('div', { class: 'v ' + (cur - p > .05 ? 'good' : '') }, (cur * 100).toFixed(1) + '%'))),
        nt(rho >= .9 ? '錯誤幾乎完全相關：加再多成員也一樣，等於同一個模型投了很多票。' : p < .5 ? '成員比亂猜還差：多數決反而更差。成員至少要「比隨機猜好一點」。' : `錯誤相關 ρ = ${rho}：成員越多越準，但相關越高，越快就不再進步。ρ 是模擬用的共同因素強度；ρ ＝ 0 和 1 用公式算，其餘是 12,000 次模擬，和講義第 12 頁會有小數差。`, rho >= .9 || p < .5 ? 'warn' : '')))); }
    ctl.append(row(slider('成員準確率 p', .45, .9, .05, () => p, v => p = v, draw, v => Math.round(v * 100) + '%'), slider('錯誤相關 ρ', 0, 1, .1, () => rho, v => rho = v, draw, v => (+v).toFixed(1)), slider('成員數', 1, 25, 2, () => M, v => M = v, draw)));
    $('#w-corr').append(ctl, out); draw();
  })();

  // ================= P04 =================
  U.sorter('#w-tax', [['Bagging', '平行', '各自用不同的 bootstrap 樣本獨立訓練。'], ['隨機森林', '平行', 'Bagging＋每次分裂隨機抽特徵。'], ['Extra Trees', '平行', '連分裂點也隨機取。'], ['AdaBoost', '序列', '下一個要知道前一個分錯哪些樣本（調權重）。'], ['Gradient Boosting', '序列', '下一棵擬合前面的殘差。'], ['XGBoost／LightGBM／CatBoost', '序列', 'GBDT 的三大實作。'], ['硬投票／軟投票', '異質', '不同演算法各自預測再投票。'], ['Stacking', '異質', '第二層只用第一層的「預測值」。']], ['平行', '序列', '異質'], '平行主要降低變異；序列主要降低偏誤；異質要看成員怎麼搭配。');
  $('#w-tax').append(h('div', { class: 'tscroll', style: { marginTop: '10px' } }, h('table', { class: 'dt' }, h('tr', null, ['方法', '抽樣本', '抽特徵', '分裂點', '特點'].map(c => h('th', null, c))), [['Bagging', '有放回抽樣', '全部使用', '找最佳', '最基本；可搭配任何模型'], ['隨機森林', '有放回抽樣', '每次分裂隨機抽（常用 √p；AI Studio 預設 log₂p＋1）', '在抽到的特徵中找最佳', '多樣性更高；分類問題預設起點'], ['Extra Trees', '通常用全部資料', '每次分裂隨機抽', '隨機取，不找最佳', '更快、變異更低，偏誤略高']].map(r => h('tr', null, r.map((v, j) => h('td', { style: { fontWeight: j ? 400 : 600 } }, v)))))));
  (function () {
    const gen = (r, N) => Array.from({ length: N }, () => { const x = [r() * 9, r() * 9], d = Math.hypot(x[0] - 4.5, x[1] - 4.5), sc = 2.6 - d + .35 * Math.sin(2.2 * x[0]); let y = sc > 0 ? 1 : 0; if (r() < .12) y = 1 - y; return { x, y }; });
    const R = rng(404), TE = gen(R, 700), TR = Array.from({ length: 10 }, () => gen(R, 110));
    const NT = 25, models = { tree: [], bag: [], rf: [] };
    TR.forEach((P, k) => { const r = rng(800 + k); models.tree.push((t => x => ML.treeP(t, x))(ML.cart(P, 9, { minLeaf: 1 })));
      const B = [], F = []; for (let t = 0; t < NT; t++) { const bs = P.map(() => P[Math.floor(r() * P.length)]); B.push(ML.cart(bs, 9, { minLeaf: 1 })); const bs2 = P.map(() => P[Math.floor(r() * P.length)]); F.push(ML.cart(bs2, 9, { minLeaf: 1, rng: r, mtry: 1 })); }
      models.bag.push(x => S.mean(B.map(t => ML.treeP(t, x)))); models.rf.push(x => S.mean(F.map(t => ML.treeP(t, x)))); });
    const A = {}; Object.keys(models).forEach(k => A[k] = models[k].map(f => acc(f, TE)));
    const NM = { tree: '單棵深樹', bag: `Bagging（${NT} 棵）`, rf: `隨機森林（${NT} 棵）` };
    let bi = 0; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const g = h('div', { class: 'grid3' });
      Object.keys(models).forEach(k => { const b = h('div'); map2(b, models[k][bi], TR[bi], { w: 290, h: 260, n: 44 }); g.append(h('div', null, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, ttl(NM[k]), h('span', { class: 'tag gray' }, '測試 ' + (A[k][bi] * 100).toFixed(1) + '%')), b)); });
      const dp = h('div'), sv = U.svgBox(dp, 520, 150), lo = Math.min(...Object.values(A).flat()) - .01, hi = Math.max(...Object.values(A).flat()) + .01, x = U.scale(lo, hi, 140, 500);
      U.ticks(lo, hi, 5).forEach(t => { U.s('line', { x1: x(t), x2: x(t), y1: 8, y2: 128, class: 'grid' }, sv); U.s('text', { x: x(t), y: 144, 'text-anchor': 'middle', text: Math.round(t * 100) + '%' }, sv); });
      Object.keys(A).forEach((k, i) => { const yy = 28 + i * 38, m = S.mean(A[k]), s = S.sd(A[k]); U.s('text', { x: 134, y: yy + 4, 'text-anchor': 'end', text: `${NM[k]}`, style: 'font-weight:600' }, sv); U.s('line', { x1: x(m - s), x2: x(m + s), y1: yy, y2: yy, stroke: COL[i], 'stroke-width': 6, opacity: .25 }, sv); A[k].forEach((a, j) => U.s('circle', { cx: x(a), cy: yy, r: j === bi ? 6 : 4, fill: COL[i], 'fill-opacity': j === bi ? 1 : .55, stroke: j === bi ? C.ink : null }, sv)); U.s('line', { x1: x(m), x2: x(m), y1: yy - 10, y2: yy + 10, stroke: C.ink, 'stroke-width': 2 }, sv); });
      const st = k => `${(S.mean(A[k]) * 100).toFixed(1)}% ± ${(S.sd(A[k]) * 100).toFixed(1)}`;
      out.append(g, h('div', { class: 'grid2', style: { marginTop: '8px', alignItems: 'center' } }, h('div', null, ttl('十批訓練資料的測試準確率（點＝一批；淡色帶＝±1 標準差）'), cap(dp, 540)),
        nt(h('span', null, `單棵樹 ${st('tree')}；Bagging ${st('bag')}；隨機森林 ${st('rf')}。`, h('br'), (() => { const d1 = (S.mean(A.bag) - S.mean(A.tree)) * 100, sdT = S.sd(A.tree), sdR = S.sd(A.rf); return `單棵深樹會跟著每批資料的雜訊亂切（看那些零碎的小方塊）；把 25 棵平均後，邊界平滑許多。這份資料裡，Bagging 平均提高 ${d1.toFixed(1)} 個百分點${sdR < sdT * .8 ? '；隨機森林多了「抽特徵」這層隨機，各批之間的 ± 也明顯縮小' : ''}。實務上要同時看平均與 ±：Bagging 家族主要降的是變異，在 AI Studio 裡就看 10-fold CV 的標準差。`; })())))); }
    ctl.append(row(slider('看第幾批訓練資料', 1, 10, 1, () => bi + 1, v => bi = v - 1, draw)));
    $('#w-bag').append(ctl, out); draw();
  })();

  // ================= P05 AdaBoost =================
  (function () {
    const gen = (r, N) => Array.from({ length: N }, () => { const x = [r() * 9, r() * 9]; let y = (x[1] > 1.2 + .55 * x[0] + 1.2 * Math.sin(x[0])) ? 1 : 0; if (r() < .06) y = 1 - y; return { x, y }; });
    const R = rng(55), TR = gen(R, 120), TE = gen(R, 600), yy = TR.map(p => p.y ? 1 : -1);
    const stump = w => { let best = null; [0, 1].forEach(j => { const s = TR.map((p, i) => i).sort((a, b) => TR[a].x[j] - TR[b].x[j]); let wl = 0; const tot = S.sum(TR.map((p, i) => yy[i] * w[i]));
      for (let k = 0; k < s.length - 1; k++) { wl += yy[s[k]] * w[s[k]]; const t = (TR[s[k]].x[j] + TR[s[k + 1]].x[j]) / 2; [1, -1].forEach(pol => { const sc = pol * (-wl + (tot - wl)); if (!best || sc > best.sc) best = { sc, j, t, pol }; }); } }); return best; };
    const T = 60, ST = []; let w = TR.map(() => 1 / TR.length); const WH = [w.slice()];
    for (let t = 0; t < T; t++) { const s = stump(w), hp = x => (x[s.j] > s.t ? 1 : -1) * s.pol, err = S.sum(TR.map((p, i) => hp(p.x) !== yy[i] ? w[i] : 0)), e = Math.min(Math.max(err, 1e-6), .499), a = .5 * Math.log((1 - e) / e); ST.push({ ...s, a, hp });
      w = w.map((v, i) => v * Math.exp(-a * yy[i] * hp(TR[i].x))); const z = S.sum(w); w = w.map(v => v / z); WH.push(w.slice()); }
    const F = (k, x) => S.sum(ST.slice(0, k).map(s => s.a * s.hp(x))), accK = (k, P) => S.mean(P.map(p => ((F(k, p.x) > 0 ? 1 : 0) === p.y) ? 1 : 0));
    const curve = [1, 2, 3, 5, 8, 12, 20, 30, 45, 60].map(k => [k, accK(k, TR), accK(k, TE)]);
    let k = 1; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const wk = WH[k], last = ST[k - 1], b = h('div');
      map2(b, x => F(k, x) > 0 ? 1 : 0, TR, { w: 380, h: 340, n: 50, r: i => 1.8 + Math.sqrt(wk[i] * TR.length) * 2.4, over: [(sv, x, y) => { if (last.j === 0) U.s('line', { x1: x(last.t), x2: x(last.t), y1: y(0), y2: y(9), stroke: C.amber, 'stroke-width': 2.4, 'stroke-dasharray': '6 3' }, sv); else U.s('line', { x1: x(0), x2: x(9), y1: y(last.t), y2: y(last.t), stroke: C.amber, 'stroke-width': 2.4, 'stroke-dasharray': '6 3' }, sv); }] });
      const c = h('div'); lc(c, [{ pts: curve.map(r => [r[0], r[1]]), color: C.accent, dots: true }, { pts: curve.map(r => [r[0], r[2]]), color: C.bad, dots: true }], { w: 330, h: 220, xmin: 1, xmax: 60, ymin: .6, ymax: 1, xt: [1, 10, 20, 30, 40, 50, 60], yfmt: t => Math.round(t * 100) + '%', xl: '棵數（決策樁）', marks: [{ x: k, color: C.amber }], legend: [['訓練', C.accent], ['測試', C.bad]], legW: 60 });
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(b, 400), h('div', null, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, '第 ' + k + ' 刀的 α'), h('div', { class: 'v' }, last.a.toFixed(3))), h('div', null, h('div', { class: 'k' }, '測試準確率'), h('div', { class: 'v' }, (accK(k, TE) * 100).toFixed(1) + '%'))), cap(c, 340),
        nt(k === 1 ? '一刀只能畫一條直線（橘色虛線）——很弱的分類器。往右拉，看邊界怎麼一刀一刀變彎。' : '每一刀都只是一條直線，但疊起來就能逼近彎曲的邊界：多個弱但互補的模型組成強模型。大點＝目前權重高的樣本，多半在邊界附近或是標錯的點——標錯的點會被一路放大。')))); }
    ctl.append(row(slider('疊幾刀', 1, T, 1, () => k, v => k = v, draw)));
    $('#w-adamap').append(ctl, out); draw();
  })();

  // ================= P06 梯度提升 =================
  (function () {
    const tree = (sv, ox, edges, leafs, hl) => { edges.forEach(([a, b]) => U.s('line', { x1: ox + a[0], y1: a[1], x2: ox + b[0], y2: b[1], stroke: '#8a929c', 'stroke-width': 1.6 }, sv)); const nodes = new Map(); edges.forEach(([a, b]) => { nodes.set(a.join(), a); nodes.set(b.join(), b); });
      nodes.forEach(p => { const leaf = leafs.some(l => l[0] === p[0] && l[1] === p[1]); U.s('circle', { cx: ox + p[0], cy: p[1], r: 7, fill: leaf ? '#fff' : (hl && hl.some(q => q[0] === p[0] && q[1] === p[1]) ? C.amber : C.accent), stroke: C.accent, 'stroke-width': 2 }, sv); }); };
    const b = h('div'), sv = U.svgBox(b, 720, 200);
    const L1 = [[[90, 20], [45, 75]], [[90, 20], [135, 75]], [[45, 75], [20, 135]], [[45, 75], [70, 135]], [[135, 75], [110, 135]], [[135, 75], [160, 135]]];
    tree(sv, 30, L1, [[20, 135], [70, 135], [110, 135], [160, 135]]);
    const L2 = [[[60, 15], [25, 55]], [[60, 15], [95, 55]], [[95, 55], [70, 95]], [[95, 55], [125, 95]], [[125, 95], [105, 140]], [[125, 95], [150, 140]]];
    tree(sv, 270, L2, [[25, 55], [70, 95], [105, 140], [150, 140]], [[95, 55], [125, 95]]);
    tree(sv, 480, L1, [[20, 135], [70, 135], [110, 135], [160, 135]]); U.s('text', { x: 480 + 155, y: 24, text: '年齡 ≥ 65？', style: 'font-size:11px' }, sv); U.s('text', { x: 480 + 160, y: 80, text: '白蛋白 < 3.2？', style: 'font-size:11px' }, sv);
    [['XGBoost：逐層生長', 120], ['LightGBM：逐葉生長', 360], ['CatBoost：對稱樹', 570]].forEach(([t, x]) => U.s('text', { x, y: 180, 'text-anchor': 'middle', text: t, style: 'font-weight:700;font-size:13px' }, sv));
    $('#w-grow').append(cap(b, 740), h('div', { class: 'concept' }, h('div', null, h('b', null, 'XGBoost 逐層'), '一層切完才往下一層，樹形比較平均，較不容易過擬合。想要穩定、文件齊全時先選它'), h('div', null, h('b', null, 'LightGBM 逐葉'), '每次只切改善最多的葉子（橘色），樹會往一邊長深。資料大、要快時選它；資料少時容易過擬合，要限制葉子數'), h('div', null, h('b', null, 'CatBoost 對稱'), '同一層的節點都問同一個問題，樹形對稱，預測很快。類別欄位（診斷碼、藥品碼）多時選它，不必自己編碼')),
      h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, ['參數', '作用', '建議起點'].map(c => h('th', null, c))), [['learning_rate 學習率', '每棵樹的貢獻比例', '0.05 – 0.1'], ['n_estimators 棵數', '總共長幾棵', '設大一點（500–1,000）＋早停'], ['max_depth 樹深', '單棵樹的複雜度', '3 – 6（比隨機森林淺）'], ['subsample', '每棵樹用多少資料', '0.8'], ['early_stopping 早停', '驗證分數不再進步就停', '一定要開，用驗證資料決定']].map(r => h('tr', null, r.map((v, j) => h('td', { style: { fontWeight: j ? 400 : 600 } }, v)))))),
      h('p', { class: 'ai' }, '演進：AdaBoost（1997，調樣本權重）→ Gradient Boosting（2001，擬合殘差）→ XGBoost（2016，加上懲罰、可處理缺值）→ LightGBM（2017，數值先分格、逐葉生長）→ CatBoost（2018，類別欄位）。AI Studio 內建 Gradient Boosted Trees；LightGBM、CatBoost 需透過 Python。'));
  })();

  // ================= P07 投票與 Stacking =================
  (function () {
    const P = [['決策樹', .55], ['kNN', .52], ['邏輯斯迴歸', .10]]; let th = .5; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const votes = P.filter(p => p[1] >= th).length, hard = votes >= 2, avg = S.mean(P.map(p => p[1])), soft = avg >= th;
      const bars = h('div', null, P.map(([n, p]) => h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', margin: '6px 0' } }, h('div', { style: { width: '84px', fontWeight: 600, fontSize: '14px' } }, n), h('div', { style: { flex: 1, height: '14px', background: 'var(--line)', borderRadius: '7px', position: 'relative', overflow: 'hidden' } }, h('div', { style: { width: p * 100 + '%', height: '100%', background: p >= th ? C.bad : C.blue } }), h('div', { style: { position: 'absolute', left: th * 100 + '%', top: 0, bottom: 0, width: '2px', background: C.ink } })), h('span', { class: 'mono', style: { width: '40px' } }, p.toFixed(2)), h('span', { class: 'tag ' + (p >= th ? 'bad' : 'blue') }, p >= th ? '投「是」' : '投「否」'))));
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, bars, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, `硬投票（${votes}:${3 - votes}）`), h('div', { class: 'v ' + (hard ? 'bad' : '') }, hard ? '會再入院' : '不會')), h('div', null, h('div', { class: 'k' }, `軟投票（平均 ${avg.toFixed(2)}）`), h('div', { class: 'v ' + (soft ? 'bad' : '') }, soft ? '會再入院' : '不會')))),
        nt(hard !== soft ? `兩種投票給出相反的答案：${hard ? '兩張勉強過半的票，蓋過一張很有把握的票' : '軟投票保留了「有多確定」，一個很有把握的模型就能改變結果'}。哪一種比較準，要用驗證資料比較；平均之前，各模型的機率要先校準（PART 04）。` : '兩種投票結論一致。試著把某個模型拉到很確定（接近 0 或 1），看兩者何時分歧。', hard !== soft ? 'warn' : '')); }
    const setP = v => { P.forEach((p, j) => p[1] = v[j]); th = .5; ctl.innerHTML = ''; mk(); draw(); };
    const mk = () => { ctl.append(h('div', { style: { flexBasis: '100%', display: 'flex', gap: '6px', flexWrap: 'wrap' } }, h('button', { class: 'btn sm', onclick: () => setP([.55, .52, .10]) }, '講義第 26 頁：0.55、0.52、0.10'), h('button', { class: 'btn sm', onclick: () => setP([.48, .48, .96]) }, '講義第 25 頁：0.48、0.48、0.96'))); P.forEach(p => ctl.append(slider(p[0], 0, 1, .01, () => p[1], v => p[1] = v, draw, v => (+v).toFixed(2))));
    ctl.append(slider('判定門檻', .1, .9, .05, () => th, v => th = v, draw, v => (+v).toFixed(2))); }; mk();
    ctl.className = 'row'; $('#w-vote').append(ctl, out); draw();
  })();
  (function () {
    const gen = (r, N) => Array.from({ length: N }, () => { const y = r() < .5 ? 1 : 0, x = y ? [5.4 + 1.5 * randn(r), 5.2 + 1.5 * randn(r)] : [3.6 + 1.5 * randn(r), 3.8 + 1.5 * randn(r)]; return { x, y }; });
    const R = rng(707), TR = gen(R, 200), TE = gen(R, 1000);
    const knn1 = (P, x, skip) => { let b = Infinity, y = 0; P.forEach((p, i) => { if (i === skip) return; const d = ML.d2(p.x, x); if (d < b) { b = d; y = p.y; } }); return y; };
    const lg = P => { const b = ML.logistic(P.map(p => [(p.x[0] - 4.5) / 1.8, (p.x[1] - 4.5) / 1.8]), P.map(p => p.y), null, { lr: .5, iters: 300 }); return x => ML.sigmoid(ML.predict(b, [(x[0] - 4.5) / 1.8, (x[1] - 4.5) / 1.8])); };
    const LG = lg(TR), K = 5, fold = TR.map((_, i) => i % K);
    const inS = TR.map(p => [knn1(TR, p.x), LG(p.x)]);
    const oof = TR.map(() => [0, 0]); for (let k = 0; k < K; k++) { const tr = TR.filter((_, i) => fold[i] !== k), l = lg(tr); TR.forEach((p, i) => { if (fold[i] === k) oof[i] = [knn1(tr, p.x), l(p.x)]; }); }
    const teF = TE.map(p => [knn1(TR, p.x), LG(p.x)]);
    const meta = F => ML.logistic(F, TR.map(p => p.y), null, { lr: .8, iters: 600 });
    const evalM = (b, F, Y) => S.mean(F.map((f, i) => ((ML.sigmoid(ML.predict(b, f)) >= .5 ? 1 : 0) === Y[i]) ? 1 : 0));
    const bIn = meta(inS), bOof = meta(oof), Ytr = TR.map(p => p.y), Yte = TE.map(p => p.y);
    const res = { in: { b: bIn, tr: evalM(bIn, inS, Ytr), te: evalM(bIn, teF, Yte) }, oof: { b: bOof, tr: evalM(bOof, oof, Ytr), te: evalM(bOof, teF, Yte) } };
    const base1 = S.mean(teF.map((f, i) => (f[0] === Yte[i]) ? 1 : 0)), base2 = S.mean(teF.map((f, i) => ((f[1] >= .5 ? 1 : 0) === Yte[i]) ? 1 : 0));
    let mode = 'in'; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const F = mode === 'in' ? inS : oof, r = res[mode];
      const t = h('table', { class: 'dt' }, h('tr', null, ['病人', '1-NN 預測', '邏輯斯 機率', '實際'].map(c => h('th', null, c))), F.slice(0, 8).map((f, i) => h('tr', null, h('td', null, '#' + (i + 1)), h('td', { class: 'num' + (f[0] === TR[i].y ? '' : ' hl') }, f[0]), h('td', { class: 'num' }, f[1].toFixed(2)), h('td', { class: 'num' }, TR[i].y))));
      const w = r.b.slice(1), ws = Math.abs(w[0]) + Math.abs(w[1]);
      out.append(h('div', { class: 'grid2' }, h('div', null, ttl(mode === 'in' ? '第二層看到的特徵：第一層「訓練時」的預測' : '第二層看到的特徵：5 折 out-of-fold 預測'), h('div', { class: 'tscroll' }, t), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)' } }, mode === 'in' ? '1-NN 對訓練資料的預測就是它自己的標籤——永遠「全對」。' : '每一筆的預測都來自沒看過它的那 4 折模型；1-NN 開始會錯（標色）。')),
        h('div', null, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, '第二層給 1-NN 的權重比例'), h('div', { class: 'v ' + (mode === 'in' ? 'bad' : '') }, Math.round(Math.abs(w[0]) / ws * 100) + '%')), h('div', null, h('div', { class: 'k' }, '你看到的訓練分數'), h('div', { class: 'v' }, (r.tr * 100).toFixed(1) + '%')), h('div', null, h('div', { class: 'k' }, '上線後（測試）'), h('div', { class: 'v ' + (mode === 'in' ? 'bad' : 'good') }, (r.te * 100).toFixed(1) + '%'))),
          h('div', { style: { fontSize: '13px', color: 'var(--muted)', margin: '6px 0' } }, `對照：單獨 1-NN 測試 ${(base1 * 100).toFixed(1)}%；單獨邏輯斯 ${(base2 * 100).toFixed(1)}%`),
          nt(mode === 'in' ? `第二層學到的是「1-NN 永遠對」——這只是它記住了答案。訓練分數 ${(r.tr * 100).toFixed(0)}% 很漂亮，上線後只剩 ${(r.te * 100).toFixed(1)}%，跟單獨用 1-NN 差不多。` : `用 out-of-fold 預測後，第二層知道 1-NN 其實常錯，把權重移到邏輯斯迴歸；訓練分數變得誠實，上線表現 ${(r.te * 100).toFixed(1)}%。`, mode === 'in' ? 'bad' : '')))); }
    ctl.append(row(seg([['in', '✗ 用訓練時的預測'], ['oof', '✓ 用 out-of-fold 預測']], () => mode, v => mode = v, draw)));
    $('#w-stack').append(ctl, out, h('p', { class: 'ai' }, '實務順序：先試軟投票（簡單、不易出錯）；只有在軟投票明顯不夠、且你有時間仔細處理 out-of-fold 時，才上 Stacking。AI Studio 的 Stacking 運算子：注意 meta-learner 的設定。')); draw();
  })();

  // ================= P08 代價 =================
  (function () {
    let a1 = .88, a2 = .89, ex = true, rt = false, dirty = false, chg = false; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const g = a2 - a1, R = [];
      if (dirty) R.push(['bad', '先修資料', '資料不可靠、標籤不一致、欄位沒有訊號時，再多模型也沒有用。先回去修資料。']);
      if (g <= 0) R.push(['bad', '不用集成', '集成沒有比單一模型好。']);
      else if (g < .02 && !chg) R.push(['bad', `+${g.toFixed(3)} 不值得`, '進步太小，也不會改變任何病人的處置；維護成本和可解釋性的損失比較大。']);
      else if (g < .02 && chg) R.push(['warn', `+${g.toFixed(3)} 可以考慮`, '增益小但會改變決策（例如多抓到需要介入的病人）——先量化它換來幾個病人。']);
      else R.push(['good', `+${g.toFixed(3)} 有實質增益`, '集成值得一試。']);
      if (ex && g > 0 && !dirty) R.push(['warn', '需要逐案解釋', '單棵樹可以印給臨床看，100 棵樹不行。折衷：預測用集成、解釋用單一模型或 SHAP（M9，但那是另一層近似）。']);
      if (rt && g > 0 && !dirty) R.push(['warn', '即時預測', '預測時每一筆都要跑過所有成員。床邊監測要先確認延遲可接受。']);
      out.append(...R.map(([c, t, d]) => h('div', { class: 'note ' + (c === 'good' ? '' : c), style: { fontSize: '14px' } }, h('b', null, t + '：'), d))); }
    ctl.append(row(slider('單一模型 AUC', .6, .95, .01, () => a1, v => a1 = v, draw, v => (+v).toFixed(2)), slider('集成 AUC', .6, .97, .01, () => a2, v => a2 = v, draw, v => (+v).toFixed(2))), row(check('需要向臨床逐案解釋判斷依據', () => ex, v => ex = v, draw), check('需要即時（床邊）預測', () => rt, v => rt = v, draw), check('資料品質有疑慮（標註不可靠、缺值多）', () => dirty, v => dirty = v, draw), check('這個增益會改變臨床決策', () => chg, v => chg = v, draw)));
    $('#w-worth').append(ctl, out); draw();
  })();
})();
