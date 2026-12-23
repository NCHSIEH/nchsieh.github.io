/* M3 第四輪（2026-12-12）：具體化與圖解補強
   w-stab3（p02 非監督式流程差在哪：穩定性取代測試集）、w-link（p05 合併順序與三種連結）、w-kdist（p06 k-距離圖定 eps）、
   w-pcahand（p10 PCA 手算五步）、w-think3（p13 必答思考題） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, Store, S } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const card = (...c) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginTop: '10px' } }, ...c);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null }, sv);
  const box = () => h('div', { class: 'm3g-sv' });
  document.head.append(h('style', null, '.m3g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m3g-sv svg.chart{min-width:680px}}'));
  const fmt = (v, d = 2) => U.fmt(v, d);
  const COL = (window.M3 && M3.COL) || [C.accent, C.amber, C.blue, '#8e44ad', C.bad];

  // 調整後 Rand 指數
  function ari(a, b) { const n = a.length, ka = Math.max(...a) + 1, kb = Math.max(...b) + 1; const M = Array.from({ length: ka }, () => new Array(kb).fill(0)); a.forEach((v, i) => M[v][b[i]]++); const c2 = x => x * (x - 1) / 2; let sij = 0; M.forEach(r => r.forEach(v => sij += c2(v))); const ra = M.map(r => S.sum(r)), cb = M[0].map((_, j) => S.sum(M.map(r => r[j]))); const sa = S.sum(ra.map(c2)), sb = S.sum(cb.map(c2)), e = sa * sb / c2(n), mx = (sa + sb) / 2; return mx === e ? 1 : (sij - e) / (mx - e); }

  /* ========== P02 非監督式沒有測試集，改做穩定性檢驗（講義第 10 頁） ========== */
  (function () {
    const el = $('#w-stab3'); if (!el) return;
    const blobs = M3.blobs.X;
    const r0 = U.rng(10), unif = Array.from({ length: 180 }, () => [1 + r0() * 8, 1 + r0() * 8]);
    let ds = 'blob', mode = 'seed'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['blob', '資料裡真的有群'], ['unif', '資料其實沒有群（均勻散布）']], () => ds, v => ds = v, draw), seg([['seed', '換 6 組隨機起點'], ['sub', '抽 6 次 80% 子樣本']], () => mode, v => mode = v, draw)));
      const X = ds === 'blob' ? blobs : unif, K = 3, runs = [];
      for (let t = 0; t < 6; t++) {
        if (mode === 'seed') { const res = ML.kmeans(X, K, { seed: [100, 107, 128, 142, 1393, 1000][t], runs: 1 }); runs.push({ idx: X.map((_, i) => i), lab: res.lab, C: res.C }); }
        else { const r = U.rng(500 + t), idx = X.map((_, i) => i).filter(() => r() < .8); const res = ML.kmeans(idx.map(i => X[i]), K, { seed: 3, runs: 4 }); const lab = X.map(p => { let b = 0, bd = Infinity; res.C.forEach((c, j) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; }); runs.push({ idx, lab, C: res.C }); }
      }
      // 以第 1 次為參照，重新對齊顏色
      const ref = runs[0].lab; runs.forEach(rn => { const perm = []; const used = new Set(); for (let j = 0; j < K; j++) { let best = -1, bc = -1; for (let k = 0; k < K; k++) { if (used.has(k)) continue; const c = rn.lab.filter((v, i) => v === j && ref[i] === k).length; if (c > bc) { bc = c; best = k; } } perm[j] = best; used.add(best); } rn.lab = rn.lab.map(v => perm[v]); rn.C = rn.C.map((c, j) => ({ c, j: perm[j] })); });
      const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: '8px', marginTop: '8px' } });
      const aris = [];
      runs.forEach((rn, t) => { if (t) aris.push(ari(ref, rn.lab)); const c = h('div'); M3.plot(c, X, rn.lab, { w: 260, h: 230, cent: rn.C.map(z => z.c), xl: ' ', yl: ' ' });
        grid.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '8px', padding: '4px 6px', background: '#fff' } }, h('div', { style: { fontSize: '13px', fontWeight: 700 } }, `第 ${t + 1} 次` + (t ? `　與第 1 次一致度 ARI = ${fmt(aris[t - 1])}` : '　（參照）')), c)); });
      out.append(grid);
      const m = S.mean(aris);
      out.append(h('div', { class: 'kpi', style: { margin: '8px 0' } }, h('div', null, h('div', { class: 'k' }, '平均一致度 ARI'), h('div', { class: 'v ' + (m > .9 ? 'good' : 'bad') }, fmt(m))), h('div', null, h('div', { class: 'k' }, '判讀'), h('div', { class: 'v', style: { fontSize: '16px' } }, m > .9 ? '穩定' : m > .6 ? '不太穩' : '不穩：可能是巧合'))));
      out.append(note(ds === 'blob'
        ? `資料裡真的有三群時，不論換起點或抽子樣本，六次分出來幾乎一樣（ARI ${fmt(m)}，1 代表完全相同）。`
        : `資料沒有群，K-Means 照樣切成三塊，而且每次切法不同（ARI 只有 ${fmt(m)}）。只看一次結果，你解讀的可能是巧合。`) );
      out.append(card(h('b', null, '非監督式的流程差在哪（以乳癌 WDBC 569 例為例）'), h('ul', { style: { margin: '4px 0 0 1.2em', padding: 0, fontSize: '14px' } },
        h('li', null, '縮放從「建議」變「必做」：未縮放時面積欄位占 99.1% 變異，K=2 與診斷一致率 85.4%；縮放後 90.5%。'),
        h('li', null, '沒有 y 可對答案 → 用穩定性檢驗取代測試集：換種子、抽子樣本重跑，看 ARI。'),
        h('li', null, '指標漂亮不代表分得對：未縮放時 Silhouette 0.70，縮放後 0.34，卻是縮放後和診斷更一致。最後看各群能否對應不同處置。'))));
      out.append(src('上方六張圖在瀏覽器即時執行 K-Means（K=3，每次只用一組起點）。ARI＝調整後 Rand 指數。WDBC 數字取自講義 M3 第 10 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P05 合併順序與三種連結（講義第 27–28 頁） ========== */
  (function () {
    const el = $('#w-link'); if (!el) return;
    const A = [[1.2, 2.0], [2.0, 3.4], [2.6, 1.6]], B = [[5.0, 3.6], [6.2, 4.6], [6.8, 2.8]];
    let mode = 'single'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['single', '單一連結 Single'], ['complete', '完全連結 Complete'], ['average', '平均連結 Average']], () => mode, v => mode = v, draw)));
      const pairs = []; A.forEach((a, i) => B.forEach((b, j) => pairs.push({ i, j, d: Math.hypot(a[0] - b[0], a[1] - b[1]) })));
      const dmin = Math.min(...pairs.map(p => p.d)), dmax = Math.max(...pairs.map(p => p.d)), davg = S.mean(pairs.map(p => p.d));
      const W = 820, H = 280; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const X = U.scale(0, 8, 30, 470), Y = U.scale(0, 6, 260, 20);
      s('ellipse', { cx: X(1.9), cy: Y(2.3), rx: 80, ry: 70, fill: 'rgba(13,107,103,.07)', stroke: C.accent, 'stroke-dasharray': '4 3' }, sv); T(sv, X(1.9), Y(4.6), '群 A', { a: 'middle', fs: 13, w: 700, c: C.accent });
      s('ellipse', { cx: X(6.0), cy: Y(3.7), rx: 80, ry: 70, fill: 'rgba(180,83,9,.07)', stroke: C.amber, 'stroke-dasharray': '4 3' }, sv); T(sv, X(6.0), Y(5.9), '群 B', { a: 'middle', fs: 13, w: 700, c: C.amber });
      pairs.forEach(p => { const on = mode === 'average' || (mode === 'single' && p.d === dmin) || (mode === 'complete' && p.d === dmax); L(sv, X(A[p.i][0]), Y(A[p.i][1]), X(B[p.j][0]), Y(B[p.j][1]), { c: on ? (mode === 'average' ? '#8e44ad' : C.bad) : '#e3dfd6', w: on ? (mode === 'average' ? 1.3 : 3) : 1 }); });
      A.forEach(p => s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 7, fill: C.accent }, sv)); B.forEach(p => s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 7, fill: C.amber }, sv));
      const rows = [['single', '單一連結：最短的一對', dmin, '容易產生鏈狀的長條群'], ['complete', '完全連結：最長的一對', dmax, '傾向大小相近的緊密群'], ['average', '平均連結：九對取平均', davg, '最常用的折衷']];
      rows.forEach(([k, n, d, t], i) => { const y = 40 + i * 70, on = k === mode; R(sv, 500, y, 310, 58, { f: on ? '#fff' : '#fbfaf6', st: on ? C.bad : C.line, sw: on ? 2 : 1, rx: 8 }); T(sv, 514, y + 22, n, { fs: 13, w: 700 }); T(sv, 514, y + 44, t, { fs: 11.5, c: 'var(--muted)' }); T(sv, 798, y + 34, 'd = ' + fmt(d), { a: 'end', fs: 15, w: 700, c: on ? C.bad : 'var(--muted)' }); });
      out.append(note(`同一組點，「兩群有多遠」三種定義差了將近一倍（${fmt(dmin)} ～ ${fmt(dmax)}）。換一種定義，合併順序可能改變，長出來的樹也不同。還有 Ward 法：挑「合併後組內平方和增加最少」的兩群（AI Studio 沒有，要用 Python）。`));
      // 合併順序
      out.append(h('div', { style: { fontWeight: 700, margin: '14px 0 4px' } }, '合併順序：從距離矩陣看（講義第 27 頁的五個點，平均連結）'));
      const MG = [['P3 + P4', .539], ['P1 + P2', .707], ['{P1,P2} + {P3,P4}', 5.55], ['全部 + P5', 6.66]];
      const W2 = 820, H2 = 190; const hold2 = box(); const sv2 = svgBox(hold2, W2, H2); out.append(hold2);
      const XX = U.scale(0, 7, 200, 760);
      MG.forEach(([n, d], i) => { const y = 14 + i * 36; T(sv2, 190, y + 19, `第 ${i + 1} 步　${n}`, { a: 'end', fs: 13, w: 600 }); R(sv2, XX(0), y + 5, XX(d) - XX(0), 20, { f: i < 2 ? C.accent : C.amber, st: 'none', rx: 3 }); T(sv2, XX(d) + 6, y + 20, fmt(d, d < 1 ? 3 : 2), { fs: 12.5, w: 700, c: i < 2 ? C.accent : C.amber }); });
      L(sv2, XX(3), 10, XX(3), 160, { c: C.bad, dash: '5 4', w: 2 }); T(sv2, XX(3) + 6, 178, '在這裡切：第 2 步 0.707 → 第 3 步 5.55，跳了 8 倍', { fs: 12, w: 700, c: C.bad });
      out.append(src('上圖六個點與講義第 28 頁相同（距離即時計算）。合併距離取自講義 M3 第 27 頁（歐氏距離，已驗算；若用單一連結，第 3 步為 4.95）。'));
    }
    el.append(out); draw();
  })();

  /* ========== P06 k-距離圖定 eps（講義第 32 頁） ========== */
  (function () {
    const el = $('#w-kdist'); if (!el) return;
    const r = U.rng(34), XS = [];
    [[2.5, 7, .55, 70], [7, 7.2, .7, 60], [5, 2.6, .9, 70]].forEach(([cx, cy, sd, n]) => { for (let i = 0; i < n; i++) XS.push([cx + sd * U.randn(r), cy + sd * U.randn(r)]); });
    for (let i = 0; i < 16; i++) XS.push([.5 + r() * 9, .5 + r() * 9]);
    /* kn：畫到第幾個鄰居（不含自己）；講義第 32 頁用第 5 個鄰居、min_samples = 5 */
    const mk = (X, minPts, kn) => { const kd = X.map((a, i) => { const ds = X.map((b, j) => i === j ? Infinity : Math.hypot(a[0] - b[0], a[1] - b[1])).sort((u, v) => u - v); return ds[kn - 1]; });
    const sorted = kd.slice().sort((u, v) => u - v);
    // 自動找膝點：離首尾連線最遠
    const n = sorted.length; let knee = 0, best = -1; for (let i = 0; i < n; i++) { const x0 = i / (n - 1), y0 = sorted[i] / sorted[n - 1]; const d = Math.abs(y0 - x0) / Math.SQRT2; if (d > best) { best = d; knee = i; } }
    return { X, minPts, kn, sorted, n, knee }; };
    const SET = { lec: mk(M3.DB33, 5, 5), sim: mk(XS, 4, 4) }; let ds = 'lec', eps = .8; const out = h('div');
    function draw() {
      out.innerHTML = ''; const { X, minPts, kn, sorted, n, knee } = SET[ds];
      out.append(h('div', { class: 'row' }, seg([['lec', '講義第 32–33 頁（137 筆）'], ['sim', '另一份資料（216 筆）']], () => ds, v => { ds = v; eps = v === 'lec' ? .8 : +SET.sim.sorted[SET.sim.knee].toFixed(2); }, draw)));
      out.append(h('div', { class: 'row' }, U.slider('eps（也可點左圖曲線）', .15, 2.5, .05, () => eps, v => eps = v, draw, v => (+v).toFixed(2)), h('button', { class: 'btn sm', onclick: () => { eps = +sorted[knee].toFixed(2); draw(); } }, '設到膝點'), h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, `minPts 固定為 ${minPts}（2 個欄位，用 4 或 5）`)));
      const grid = h('div', { class: 'grid2' });
      const W = 420, H = 300; const hold = box(); const sv = svgBox(hold, W, H);
      const XX = U.scale(0, n - 1, 50, 400), YY = U.scale(0, Math.max(2.6, sorted[n - 1] * 1.05), 260, 20);
      U.ticks(0, Math.max(2.6, sorted[n - 1]), 5).forEach(t => { L(sv, 50, YY(t), 400, YY(t), { c: C.line, w: 1 }); T(sv, 44, YY(t) + 4, t, { a: 'end', fs: 11, c: 'var(--muted)' }); });
      s('path', { d: sorted.map((v, i) => (i ? 'L' : 'M') + XX(i) + ',' + YY(v)).join(' '), fill: 'none', stroke: C.accent, 'stroke-width': 2.5 }, sv);
      L(sv, 50, YY(eps), 400, YY(eps), { c: C.bad, dash: '6 4', w: 2 }); T(sv, 56, YY(eps) - 6, 'eps = ' + eps.toFixed(2), { a: 'start', fs: 12, w: 700, c: C.bad });
      s('circle', { cx: XX(knee), cy: YY(sorted[knee]), r: 6, fill: 'none', stroke: C.amber, 'stroke-width': 2.5 }, sv); T(sv, XX(knee) - 8, YY(sorted[knee]) - 10, '膝點', { a: 'end', fs: 12, w: 700, c: C.amber });
      T(sv, 225, 290, `每個點到第 ${kn} 個鄰居的距離（由小到大排序）`, { a: 'middle', fs: 11.5, c: 'var(--muted)' });
      T(sv, 70, 40, '平坦段＝群內密集區', { fs: 11, c: C.accent }); T(sv, 395, 60, '陡升段＝稀疏雜訊', { a: 'end', fs: 11, c: C.bad });
      const hit = s('rect', { x: 50, y: 20, width: 350, height: 240, fill: 'transparent', style: 'cursor:crosshair' }, sv);
      hit.addEventListener('click', ev => { const pt = sv.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const p = pt.matrixTransform(sv.getScreenCTM().inverse()); eps = Math.max(.15, Math.min(2.5, +YY.inv(p.y).toFixed(2))); draw(); });
      const res = ML.dbscan(X, eps, minPts), cnt = { core: 0, border: 0, noise: 0 }; res.type.forEach(t => cnt[t]++);
      const c2 = h('div'); M3.plot(c2, X, res.lab, { w: 400, h: 300, r: i => res.type[i] === 'noise' ? 3 : 3.6 });
      grid.append(hold, c2); out.append(grid);
      out.append(h('div', { class: 'kpi', style: { margin: '6px 0' } }, h('div', null, h('div', { class: 'k' }, '分出群數'), h('div', { class: 'v' }, res.k)), h('div', null, h('div', { class: 'k' }, '雜訊點（灰）'), h('div', { class: 'v' }, cnt.noise)), h('div', null, h('div', { class: 'k' }, '真實結構'), h('div', { class: 'v', style: { fontSize: '15px' } }, ds === 'lec' ? '3 團＋12 個散點' : '3 團＋16 個散點'))));
      const msg = res.k > 3 ? 'eps 太小：大群碎成好幾塊小孤島，很多正常點被判成雜訊。' : res.k < 3 ? 'eps 太大：不同的群被連成同一大群，散點也被吸進群內。' : cnt.noise > 30 ? '群數對了，但雜訊點偏多，eps 可再放大一點。' : `${res.k} 群、${cnt.noise} 個雜訊點，合理。這個 eps 落在曲線開始變陡的地方。`;
      out.append(note(msg + ' 兩個參數不要一起調：先依欄位數定 minPts（約 2 倍），再用這張圖找 eps。真實資料要先做 Z-Score。'));
      out.append(src((ds === 'lec' ? '講義第 32–33 頁的同一份 137 筆模擬資料。' : '另一份 216 筆模擬資料。') + '瀏覽器即時執行 DBSCAN。「膝點」由程式自動估計，只是起手值。方法：Ester et al., KDD 1996。'));
    }
    el.append(out); draw();
  })();

  /* ========== P10 PCA 手算五步（講義第 54 頁） ========== */
  (function () {
    const el = $('#w-pcahand'); if (!el) return;
    const P = [[2.5, 2.4], [.5, .7], [2.2, 2.9], [1.9, 2.2], [3.1, 3.0], [2.3, 2.7], [2.0, 1.6], [1.0, 1.1]];
    const m = [S.mean(P.map(p => p[0])), S.mean(P.map(p => p[1]))], Z = P.map(p => [p[0] - m[0], p[1] - m[1]]);
    const cov = ML.covMatrix(P), eg = ML.eigSym(cov); let v1 = eg.vectors[0], v2 = eg.vectors[1]; if (v1[0] < 0) v1 = v1.map(x => -x); if (v2[1] < 0) v2 = v2.map(x => -x);
    const lam = eg.values, tot = lam[0] + lam[1];
    let step = 0; const ST = ['原始資料', '① 置中', '② 共變異數矩陣', '③ 特徵值', '④ 特徵向量＝新座標軸', '⑤ 投影到 PC1'];
    const out = h('div');
    function draw() {
      out.innerHTML = '';
      const bar = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }); ST.forEach((t, i) => { const b = h('button', { class: 'btn sm' + (i === step ? ' primary' : i < step ? ' on' : '') }, t); b.onclick = () => { step = i; draw(); }; bar.append(b); }); out.append(bar);
      const W = 820, H = 330; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const cen = step >= 1, D = cen ? Z : P, lo = cen ? -2 : 0, hi = cen ? 2 : 3.6;
      const X = U.scale(lo, hi, 40, 360), Y = U.scale(lo, hi, 310, 20);
      R(sv, 40, 20, 320, 290, { f: '#fbfaf6', st: C.line, rx: 0 });
      if (cen) { L(sv, X(0), 20, X(0), 310, { c: C.line2 || '#d3ccbe', w: 1 }); L(sv, 40, Y(0), 360, Y(0), { c: C.line2 || '#d3ccbe', w: 1 }); }
      if (step >= 4) { [[v1, C.bad, 'PC1'], [v2, C.blue, 'PC2']].forEach(([v, c, n], k) => { const sc = k ? 1.2 : 2; L(sv, X(-v[0] * sc), Y(-v[1] * sc), X(v[0] * sc), Y(v[1] * sc), { c, w: k ? 2 : 3 }); T(sv, X(v[0] * sc) + 4, Y(v[1] * sc) - 4, n, { fs: 13, w: 700, c }); }); }
      if (step >= 5) D.forEach(p => { const t = p[0] * v1[0] + p[1] * v1[1]; L(sv, X(p[0]), Y(p[1]), X(t * v1[0]), Y(t * v1[1]), { c: C.amber, w: 1.2, dash: '3 3' }); s('circle', { cx: X(t * v1[0]), cy: Y(t * v1[1]), r: 4, fill: C.amber }, sv); });
      D.forEach(p => s('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5.5, fill: C.accent, opacity: .9 }, sv));
      if (step === 0) { s('circle', { cx: X(m[0]), cy: Y(m[1]), r: 6, fill: 'none', stroke: C.bad, 'stroke-width': 2 }, sv); T(sv, X(m[0]) + 8, Y(m[1]) + 16, `平均 (${fmt(m[0])}, ${fmt(m[1])})`, { fs: 11.5, c: C.bad, w: 600 }); }
      T(sv, 200, 326, '特徵 1', { a: 'middle', fs: 11, c: 'var(--muted)' });
      // 右側算式
      const rx = 390; let y = 40; const line = (t, o = {}) => { T(sv, rx, y, t, { fs: o.fs || 13.5, w: o.w || 400, c: o.c || 'var(--ink)' }); y += o.gap || 26; };
      line(ST[step], { fs: 15, w: 700, c: C.accent, gap: 32 });
      if (step === 0) { line('8 筆二維資料（兩個特徵高度相關）'); line('目標：找一條軸，讓資料在上面散得最開'); }
      if (step >= 1) line(`每欄減去平均：x − ${fmt(m[0], 3)}、y − ${fmt(m[1], 3)}`, { fs: 12.5, c: step === 1 ? 'var(--ink)' : 'var(--muted)' });
      if (step >= 2) line(`Σ = [[${fmt(cov[0][0], 3)}, ${fmt(cov[0][1], 3)}], [${fmt(cov[1][0], 3)}, ${fmt(cov[1][1], 3)}]]`, { fs: 12.5, c: step === 2 ? 'var(--ink)' : 'var(--muted)' });
      if (step === 2) { line('對角線＝各特徵變異；非對角＝兩者一起變動', { fs: 12, c: 'var(--muted)' }); }
      if (step >= 3) line(`λ₁ = ${fmt(lam[0], 3)}　λ₂ = ${fmt(lam[1], 3)}`, { fs: 13, w: step === 3 ? 700 : 400, c: step === 3 ? 'var(--ink)' : 'var(--muted)' });
      if (step === 3) { line(`PC1 解釋 ${fmt(lam[0] / tot * 100, 1)}%、PC2 解釋 ${fmt(lam[1] / tot * 100, 1)}%`, { c: C.bad, w: 700 }); line('特徵值＝那個方向上的變異量', { fs: 12, c: 'var(--muted)' }); }
      if (step >= 4) line(`PC1 = (${fmt(v1[0], 3)}, ${fmt(v1[1], 3)})　PC2 = (${fmt(v2[0], 3)}, ${fmt(v2[1], 3)})`, { fs: 12.5, w: step === 4 ? 700 : 400, c: step === 4 ? 'var(--ink)' : 'var(--muted)' });
      if (step === 4) { line(`PC1 ＝ ${fmt(v1[0])} × 特徵1 ＋ ${fmt(v1[1])} × 特徵2`, { fs: 12.5, c: C.bad }); line('新軸是原始特徵的線性組合——這就是難解釋的原因', { fs: 12, c: 'var(--muted)' }); }
      if (step >= 5) { line('每個點垂直投影到 PC1（橘點）＝PC1 分數'); { const z = Z[0]; line(`第 1 筆：${fmt(v1[0], 3)} × ${fmt(z[0], 4)} ＋ ${fmt(v1[1], 3)} × ${fmt(z[1], 3)} ＝ ${fmt(z[0] * v1[0] + z[1] * v1[1])}`, { fs: 12.5 }); } line(`保留 PC1：維度減半，只丟掉 ${fmt(lam[1] / tot * 100, 1)}% 的變異`, { c: C.bad, w: 700 }); }
      if (step >= 3) { const bw = 330; R(sv, rx, 270, bw, 22, { f: '#ebe7de', st: 'none', rx: 4 }); R(sv, rx, 270, bw * lam[0] / tot, 22, { f: C.bad, st: 'none', rx: 4 }); T(sv, rx + 8, 286, `PC1 ${fmt(lam[0] / tot * 100, 1)}%`, { fs: 12, w: 700, c: '#fff' }); T(sv, rx + bw + 6, 286, `PC2 ${fmt(lam[1] / tot * 100, 1)}%`, { fs: 11.5, w: 700, c: C.blue }); }
      const nx = h('button', { class: 'btn sm primary', disabled: step >= 5 }, '下一步 →'); nx.onclick = () => { step++; draw(); };
      out.append(h('div', { class: 'row', style: { marginTop: '6px' } }, nx));
      out.append(note('PCA 就是對「置中後資料的共變異數矩陣」做特徵分解：特徵值決定每條新軸承載多少變異，特徵向量決定新軸的方向。第一主成分永遠最大，之後遞減。'));
      out.append(src('8 筆二維教學資料與講義第 53–54 頁相同，瀏覽器即時計算，可用 AI Studio 的 PCA Operator 對照。'));
    }
    el.append(out); draw();
  })();

  /* ========== P13 必答思考題（講義第 68 頁） ========== */
  (function () {
    const el = $('#w-think3'); if (!el) return;
    const Q = [
      ['為什麼用距離的演算法要先縮放？請用你實驗 A 與 B 的數字說明。', '不要只寫「因為單位不同」。要指出沒縮放時是哪一欄主導，以及各群平均差了多少。', '寫法示範：「未縮放時，年收入（數萬）主導距離，三群的收入平均差 4 萬、年齡平均只差 2 歲；Z-Score 後年齡差到 18 歲，群才有年齡上的意義。」用你自己的兩組剖析表數字，指出主導欄位與差距。'],
      ['你選的 K，三個判準（手肘、Silhouette、實際用途）各指向什麼？不一致時怎麼取捨？', '不一致很常見。重點是說明你為什麼相信其中一個。', '例如手肘不明顯、Silhouette 在 K=2 最高、實際需要 4 種方案。可以選 K=4，理由是用途需要，並附上 K=4 的 Silhouette 不算太差、換種子重跑穩定（ARI 高）的證據。關鍵是把取捨與證據寫出來。'],
      ['你替每一群取的名字，能對應到不同的行動嗎？兩群行動一樣，代表什麼？', '代表這兩群不需要分開。分群有沒有用，最後就看這一點。', '為每一群寫一句「對這群人要做什麼」。若「高消費年輕族」和「高消費中年族」都是推同一個方案，就合併成一群，K 可以減一。分群的價值不在統計上分得開，而在行動上分得開。'],
      ['如果這份資料多了 20 個欄位，你的流程要改哪些地方？', '想想維度詛咒、要不要先降維，以及演算法要不要換。', '維度一高，點與點的距離會越來越一樣，K-Means 與 DBSCAN 都變不可靠。流程要加：先刪除重複或高度相關的欄位、用 PCA 降到解釋 80–90% 變異的維度再分群；DBSCAN 的 minPts 要跟著維度調高；群的解讀改回原始欄位做剖析，不要直接解讀主成分。']];
    const st = Store.get('m3:think', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      Q.forEach(([q, hint, ans], i) => {
        const k = 'q' + i;
        const ab = h('button', { class: 'btn sm' + ((st[k] || '').trim() ? ' primary' : ''), disabled: !(st[k] || '').trim() && !st[k + 'a'] }, st[k + 'a'] ? '收起參考思路' : '對照參考思路'); ab.onclick = () => { st[k + 'a'] = !st[k + 'a']; Store.set('m3:think', st); draw(); };
        const ta = h('textarea', { rows: 2, placeholder: '先寫下你的想法（只存在你的瀏覽器）', style: { width: '100%', font: 'inherit', fontSize: '14px', padding: '6px 8px', border: '1px solid var(--line2)', borderRadius: '6px', marginTop: '6px' } });
        ta.value = st[k] || ''; ta.oninput = () => { st[k] = ta.value; Store.set('m3:think', st); ab.disabled = !ta.value.trim() && !st[k + 'a']; ab.classList.toggle('primary', !!ta.value.trim()); };
        const hb = h('button', { class: 'btn sm' }, st[k + 'h'] ? '收起提示' : '看提示'); hb.onclick = () => { st[k + 'h'] = !st[k + 'h']; Store.set('m3:think', st); draw(); };
        out.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginBottom: '10px' } },
          h('div', { style: { fontWeight: 700, fontSize: '15px' } }, `Q${i + 1}　${q}`), ta,
          h('div', { class: 'row', style: { marginTop: '6px' } }, hb, ab, h('span', { style: { fontSize: '12.5px', color: 'var(--faint)' } }, '寫了想法才能對照參考思路')),
          st[k + 'h'] ? h('div', { class: 'note warn', style: { fontSize: '14px' } }, '提示：' + hint) : '',
          st[k + 'a'] ? h('div', { class: 'note', style: { fontSize: '14px' } }, h('b', null, '參考思路：'), ans) : ''));
      });
      out.append(src('對應講義 M3 第 68 頁（寫入作業報告）。參考思路不是標準答案。'));
    }
    el.append(out); draw();
  })();
})();
