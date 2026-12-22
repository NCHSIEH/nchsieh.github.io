/* M2-2 第四輪（2026-12-12）：具體化與圖解補強
   w-dist（p03 三種距離）、w-bound4（p04 四種模型四種邊界）、w-cm3（p06 3×3 混淆矩陣＋F1）、w-nested（p10 巢狀交叉驗證）、
   w-fimp（p11 特徵重要性怎麼被騙）、w-ada（p12 AdaBoost 每一輪＋Bagging vs Boosting）、w-think22（p14 必答思考題） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, Store, S } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const card = (...c) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginTop: '10px' } }, ...c);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null }, sv);
  let arN = 0; function arrow(sv, color) { const id = 'm22gar' + (arN++); const d = s('defs', null, sv); const m = s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d); s('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }, m); return `url(#${id})`; }
  const box = () => h('div', { class: 'm22g-sv' });
  document.head.append(h('style', null, '.m22g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m22g-sv svg.chart{min-width:680px}}'));
  const fmt = (v, d = 2) => U.fmt(v, d);

  /* ========== P03 距離的三種算法（講義第 89 頁） ========== */
  (function () {
    const el = $('#w-dist'); if (!el) return;
    let A = [2, 1], B = [6, 3]; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const dx = B[0] - A[0], dy = B[1] - A[1], eu = Math.hypot(dx, dy), mh = Math.abs(dx) + Math.abs(dy);
      const cos = (A[0] * B[0] + A[1] * B[1]) / (Math.hypot(...A) * Math.hypot(...B) || 1), ang = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
      const W = 820, H = 340; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const X = U.scale(0, 8, 40, 400), Y = U.scale(0, 8, 310, 20);
      for (let i = 0; i <= 8; i++) { L(sv, X(i), Y(0), X(i), Y(8), { c: C.line, w: 1 }); L(sv, X(0), Y(i), X(8), Y(i), { c: C.line, w: 1 }); T(sv, X(i), 326, i, { a: 'middle', fs: 10.5, c: 'var(--muted)' }); if (i) T(sv, 32, Y(i) + 4, i, { a: 'end', fs: 10.5, c: 'var(--muted)' }); }
      T(sv, 400, 338, '藥物甲 次數', { a: 'end', fs: 11, c: 'var(--muted)' }); T(sv, 44, 14, '藥物乙 次數', { fs: 11, c: 'var(--muted)' });
      const hit = s('rect', { x: X(0), y: Y(8), width: X(8) - X(0), height: Y(0) - Y(8), fill: 'transparent', style: 'cursor:crosshair' }, sv);
      hit.addEventListener('click', ev => { const pt = sv.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const p = pt.matrixTransform(sv.getScreenCTM().inverse()); B = [Math.max(0, Math.min(8, Math.round(X.inv(p.x)))), Math.max(0, Math.min(8, Math.round(Y.inv(p.y))))]; if (B[0] === A[0] && B[1] === A[1]) B = [A[0] + 1, A[1]]; draw(); });
      // 餘弦：原點射線
      L(sv, X(0), Y(0), X(A[0] * 4), Y(A[1] * 4), { c: '#c9a3e0', w: 1, dash: '3 4' }); L(sv, X(0), Y(0), X(B[0]), Y(B[1]), { c: '#9b59b6', w: 2 }); L(sv, X(0), Y(0), X(A[0]), Y(A[1]), { c: '#9b59b6', w: 2 });
      // 曼哈頓
      s('path', { d: `M${X(A[0])},${Y(A[1])} L${X(B[0])},${Y(A[1])} L${X(B[0])},${Y(B[1])}`, fill: 'none', stroke: C.amber, 'stroke-width': 3, 'stroke-dasharray': '7 4' }, sv);
      // 歐氏
      L(sv, X(A[0]), Y(A[1]), X(B[0]), Y(B[1]), { c: C.accent, w: 3 });
      s('circle', { cx: X(A[0]), cy: Y(A[1]), r: 8, fill: C.blue }, sv); T(sv, X(A[0]) - 10, Y(A[1]) + 18, `A (${A})`, { a: 'end', fs: 12, w: 700, c: C.blue });
      s('circle', { cx: X(B[0]), cy: Y(B[1]), r: 8, fill: C.bad }, sv); T(sv, X(B[0]) + 10, Y(B[1]) - 8, `B (${B})`, { fs: 12, w: 700, c: C.bad });
      const rows = [[C.accent, '① 歐氏距離', `√(${dx}² + ${dy}²) = ${fmt(eu)}`, '直線斜邊；平方會放大單一欄的差距'], [C.amber, '② 曼哈頓距離', `|${dx}| + |${dy}| = ${mh}`, '沿棋盤街道走；對單欄離群值較穩健'], ['#9b59b6', '③ 餘弦相似度', `cos θ = ${fmt(cos, 3)}（θ = ${fmt(ang, 0)}°）`, '只看方向比例，不看總量']];
      rows.forEach(([c, n, f, d], i) => { const y0 = 40 + i * 86; R(sv, 440, y0, 370, 74, { f: '#fff', st: c, sw: 2, rx: 10 }); T(sv, 456, y0 + 22, n, { fs: 14, w: 700, c }); T(sv, 456, y0 + 44, f, { fs: 14, w: 700 }); T(sv, 456, y0 + 64, d, { fs: 11.5, c: 'var(--muted)' }); });
      T(sv, 440, 310, '點左圖任一格，移動病人 B', { fs: 12, c: 'var(--faint)' });
      const same = Math.abs(cos - 1) < 1e-6;
      out.append(note(same
        ? `B 的用藥次數是 A 的 ${fmt(Math.hypot(...B) / Math.hypot(...A), 1)} 倍，但兩人「藥物甲：藥物乙」的比例一樣——歐氏距離 ${fmt(eu)} 說他們很遠，餘弦卻說他們是同一型（cos = 1）。住院 30 天的老病號和住院 3 天的新病人，用藥組合可以一模一樣。`
        : `歐氏 ${fmt(eu)}、曼哈頓 ${mh}，兩者都在量「差多少」；餘弦只問「方向像不像」。比較檢驗值用歐氏（先標準化），比較用藥組合或文字詞頻用餘弦。試著點 (4, 2) 或 (8, 4)。`));
      out.append(src('AI Studio：k-NN 的 measure types（NumericalMeasures → Euclidean／Manhattan／CosineSimilarity）。對應講義 M2-2 第 89 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P04 四種模型，四種邊界（講義第 70–71 頁） ========== */
  (function () {
    const el = $('#w-bound4'); if (!el) return;
    function gen(n, seed) { const r = U.rng(seed), P = []; for (let i = 0; i < n; i++) { const a = r() * 9, b = r() * 9; const z = 1.6 * (b - (1.4 + .22 * (a - 4.5) ** 2)); P.push({ x: [a, b], y: r() < 1 / (1 + Math.exp(-z)) ? 1 : 0 }); } return P; }
    const TR = gen(180, 26), TE = gen(600, 260);
    const lr = ML.logistic(TR.map(p => p.x.map(v => v / 9)), TR.map(p => p.y), null, { iters: 900, lr: 1.2 });
    const tree = ML.cart(TR, 4, { minLeaf: 4 }), rf = ML.forest(TR, 50, 5, 11);
    const knn = (x, k = 15) => { const d = TR.map(p => [(p.x[0] - x[0]) ** 2 + (p.x[1] - x[1]) ** 2, p.y]).sort((u, v) => u[0] - v[0]); return S.mean(d.slice(0, k).map(z => z[1])); };
    const M = { lr: ['Logistic', x => ML.sigmoid(ML.predict(lr, x.map(v => v / 9))), '一條直線。簡潔、可解釋，但彎的關係只能用直線近似。'], tree: ['決策樹（深度 4）', x => ML.treeP(tree, x), '軸平行的階梯——每一刀只問一個特徵。'], knn: ['k-NN（k=15）', x => knn(x), '貼著資料的曲線邊界，交界處最忠實，也最容易被雜訊帶著走。'], rf: ['隨機森林（50 棵）', x => rf(x), '把很多棵樹的階梯平均，邊界變平滑——這就是集成的效果。'] };
    const acc = (f, P) => S.mean(P.map(p => (f(p.x) >= .5 ? 1 : 0) === p.y ? 1 : 0));
    const RES = {}; Object.keys(M).forEach(k => RES[k] = [acc(M[k][1], TR), acc(M[k][1], TE)]);
    let sel = 'all'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['all', '並排'], ['lr', 'Logistic'], ['tree', '決策樹'], ['knn', 'k-NN'], ['rf', '隨機森林']], () => sel, v => sel = v, draw)));
      const keys = sel === 'all' ? Object.keys(M) : [sel];
      const grid = h('div', { style: { display: 'grid', gridTemplateColumns: sel === 'all' ? 'repeat(auto-fit,minmax(300px,1fr))' : '1fr', gap: '10px', marginTop: '8px' } });
      keys.forEach(k => { const c = h('div', { style: { maxWidth: sel === 'all' ? 'none' : '520px' } }); M22.map(c, M[k][1], TR, { w: 360, h: 320, r: 3, nx: 48, ny: 48 });
        grid.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '8px 10px', background: '#fff' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, M[k][0]), h('span', { class: 'tag ' + (RES[k][0] - RES[k][1] > .06 ? 'amber' : '') }, `訓練 ${fmt(RES[k][0] * 100, 0)}%｜測試 ${fmt(RES[k][1] * 100, 0)}%`)), c, h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, M[k][2]))); });
      out.append(grid);
      const best = Object.keys(M).sort((a, b) => RES[b][1] - RES[a][1])[0];
      out.append(note(`同一份 180 筆資料，真正的分界是一條往上彎的曲線。Logistic 只能畫直線，測試準確率 ${fmt(RES.lr[1] * 100, 0)}%；決策樹用階梯去逼近；k-NN 與隨機森林能彎過去。這次測試集上最好的是 ${M[best][0]}（${fmt(RES[best][1] * 100, 0)}%）。訓練與測試差距越大，越可能過擬合（黃色標籤）。`));
      out.append(src('模擬資料（固定亂數種子）：特徵 1、2 為 0–9 標準化分數；藍＝未再入院、紅＝再入院；底色＝模型判定區域。測試集另抽 600 筆。對應講義 M2-2 第 70–71 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P06 多元分類 3×3 與 F1（講義第 32–33 頁） ========== */
  (function () {
    const el = $('#w-cm3'); if (!el) return;
    const M = [[48, 10, 2], [12, 76, 12], [2, 10, 28]], LAB = ['1 級', '2 級', '3 級'];
    let view = 'cm', ci = 0, P = .9, Rr = .1; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['cm', '檢傷三級的 3×3 混淆矩陣'], ['f1', 'F1：調和平均在懲罰什麼']], () => view, v => view = v, draw)));
      if (view === 'cm') {
        const rowS = M.map(r => S.sum(r)), colS = [0, 1, 2].map(j => S.sum(M.map(r => r[j]))), tot = S.sum(rowS);
        const prec = [0, 1, 2].map(j => M[j][j] / colS[j]), rec = [0, 1, 2].map(i => M[i][i] / rowS[i]), f1 = prec.map((p, i) => 2 * p * rec[i] / (p + rec[i]));
        const micro = (M[0][0] + M[1][1] + M[2][2]) / tot, macro = S.mean(f1);
        out.append(h('div', { class: 'row', style: { margin: '8px 0' } }, h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '聚焦哪一級：'), seg(LAB.map((l, i) => [String(i), l]), () => String(ci), v => ci = +v, draw)));
        const W = 820, H = 260; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
        const x0 = 150, y0 = 50, cw = 92, ch = 46;
        T(sv, x0 + cw * 1.5, 22, '預測 →', { a: 'middle', fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 20, y0 + ch * 1.5, '實際 ↓', { fs: 12, w: 700, c: 'var(--muted)' });
        LAB.forEach((l, j) => T(sv, x0 + j * cw + cw / 2, y0 - 8, l, { a: 'middle', fs: 12, w: 600 }));
        M.forEach((r, i) => { T(sv, x0 - 10, y0 + i * ch + 28, LAB[i] + `（${rowS[i]}）`, { a: 'end', fs: 12, w: 600 });
          r.forEach((v, j) => { const diag = i === j, inRow = i === ci, inCol = j === ci, sev = Math.abs(i - j) === 2;
            R(sv, x0 + j * cw, y0 + i * ch, cw, ch, { f: diag ? (inRow ? C.accent : '#cfe7e4') : sev ? '#f6c9c2' : (inRow || inCol) ? '#fdf1e2' : '#fff', st: sev ? C.bad : C.line, sw: sev ? 2 : 1, rx: 0 });
            T(sv, x0 + j * cw + cw / 2, y0 + i * ch + 29, v, { a: 'middle', fs: 16, w: 700, c: diag && inRow ? '#fff' : sev ? C.bad : 'var(--ink)' }); }); });
        T(sv, x0 + cw * 3 + 14, y0 + 28, '← 橫列看 Recall', { fs: 11.5, c: C.amber }); T(sv, x0 + cw * 2.5, y0 + ch * 3 + 20, '↑ 直行看 Precision', { a: 'middle', fs: 11.5, c: C.amber });
        T(sv, x0, y0 + ch * 3 + 44, '紅框：差兩級（1 級判成 3 級、3 級判成 1 級，各 2 例）', { fs: 12, w: 600, c: C.bad });
        // 右側指標
        const rx = 560; T(sv, rx, 40, `${LAB[ci]}`, { fs: 14, w: 700, c: C.accent });
        [['Recall', rec[ci], `${M[ci][ci]} ÷ ${rowS[ci]}`], ['Precision', prec[ci], `${M[ci][ci]} ÷ ${colS[ci]}`], ['F1', f1[ci], '2PR ÷ (P+R)']].forEach(([k, v, f], i) => { const y = 64 + i * 34; T(sv, rx, y + 14, k, { fs: 12.5, c: 'var(--muted)' }); R(sv, rx + 76, y + 2, 120, 16, { f: '#ebe7de', st: 'none', rx: 3 }); R(sv, rx + 76, y + 2, 120 * v, 16, { f: C.accent, st: 'none', rx: 3 }); T(sv, rx + 204, y + 15, fmt(v), { fs: 13, w: 700 }); T(sv, rx + 76, y + 30, f, { fs: 10.5, c: 'var(--faint)' }); });
        T(sv, rx, 186, `Micro-F1 ${fmt(micro)}（被大類主導）`, { fs: 12.5, w: 700 }); T(sv, rx, 208, `Macro-F1 ${fmt(macro)}（每類平權）`, { fs: 12.5, w: 700 });
        out.append(note(`整體正確率 ${fmt(micro)}（對角線 ${M[0][0] + M[1][1] + M[2][2]} ÷ ${tot}）看起來不錯，但 3 級的 Recall 只有 ${fmt(rec[2])}。40 位漏掉 12 位。假如 3 級是你最不能漏的等級，就該先看它。多元分類一律附完整混淆矩陣，逐級看 Recall；等級有順序時還要看「錯到哪一格」，1 級判成 3 級比判成 2 級嚴重。`));
      } else {
        out.append(h('div', { class: 'row', style: { margin: '8px 0' } }, U.slider('Precision', 0.05, 1, .05, () => P, v => P = v, draw, v => (+v).toFixed(2)), U.slider('Recall', 0.05, 1, .05, () => Rr, v => Rr = v, draw, v => (+v).toFixed(2))));
        const am = (P + Rr) / 2, f1 = 2 * P * Rr / (P + Rr);
        const W = 820, H = 210; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
        const X = U.scale(0, 1, 160, 760);
        [['Precision', P, C.blue], ['Recall', Rr, C.amber], ['一般平均', am, C.gray], ['F1（調和平均）', f1, C.accent]].forEach(([k, v, c], i) => { const y = 14 + i * 44; T(sv, 150, y + 22, k, { a: 'end', fs: 13, w: 700 }); R(sv, X(0), y + 8, X(1) - X(0), 22, { f: '#ebe7de', st: 'none', rx: 4 }); R(sv, X(0), y + 8, Math.max(2, X(v) - X(0)), 22, { f: c, st: 'none', rx: 4 }); T(sv, X(v) + 8, y + 24, fmt(v, 3), { fs: 13, w: 700, c }); });
        const pre = [['A', .5, .5], ['B', .9, .1], ['C', .7, .3]].map(([n, p, r]) => h('button', { class: 'btn sm' }, `模型 ${n}：P ${p}、R ${r}`)); pre.forEach((b, i) => b.onclick = () => { [P, Rr] = [[.5, .5], [.9, .1], [.7, .3]][i]; draw(); });
        out.append(h('div', { class: 'row' }, h('span', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, '講義的三個模型：'), ...pre));
        out.append(note(`一般平均 ${fmt(am, 3)}、F1 ${fmt(f1, 3)}。${Math.abs(P - Rr) > .4 ? '兩者差很多時，F1 會被比較低的那個拖下來——高 Precision、低 Recall 的模型「只喊最有把握的、漏掉大半」，一般平均看不出這有多糟。' : 'P 與 R 接近時，F1 與一般平均差不多。'}F1 把漏診與誤報看成一樣重要；醫療上兩者代價通常不相等，此時改看 F2 或直接算期望成本。`));
      }
      out.append(src('3×3 數字取自講義 M2-2 第 33 頁（行列合計已驗算），F1 三個模型取自第 32 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P10 巢狀交叉驗證（講義第 107 頁） ========== */
  (function () {
    const el = $('#w-nested'); if (!el) return;
    let outer = 0, inner = -1, ncfg = 30; const out = h('div');
    function simN(n) { const r = U.rng(80 + n), sg = [], ns = []; for (let t = 0; t < 300; t++) { const cv = Array.from({ length: n }, () => .70 + .025 * U.randn(r)); sg.push(Math.max(...cv)); ns.push(.70 + .025 * U.randn(r)); } return [sg, ns]; }
    function draw() {
      out.innerHTML = '';
      const W = 820, H = 230; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      T(sv, 10, 18, '外層 CV：估效能（點一列）', { fs: 12.5, w: 700 });
      for (let i = 0; i < 3; i++) { const y = 28 + i * 34, on = i === outer; const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { outer = i; inner = -1; draw(); };
        T(g, 10, y + 20, `外層 ${i + 1}`, { fs: 12, w: on ? 700 : 400 }); for (let j = 0; j < 3; j++) { const te = i === j; R(g, 70 + j * 100, y + 4, 96, 24, { f: te ? C.amber : on ? C.accent : '#cfe3e1', st: on ? C.ink : 'none', sw: on ? 1.5 : 0, rx: 3 }); T(g, 118 + j * 100, y + 21, te ? '測試' : '訓練', { a: 'middle', fs: 11.5, w: 700, c: '#fff' }); } }
      const ar = arrow(sv, C.gray);
      s('path', { d: `M${370},${45 + outer * 34} C430,${45 + outer * 34} 420,60 470,60`, fill: 'none', stroke: C.gray, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', 'marker-end': ar }, sv);
      T(sv, 480, 18, `內層 CV：只在「外層 ${outer + 1}」的訓練部分裡再切，選超參數`, { fs: 12.5, w: 700 });
      for (let i = 0; i < 3; i++) { const y = 28 + i * 34, on = i === inner; const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { inner = i; draw(); };
        T(g, 480, y + 20, `內層 ${i + 1}`, { fs: 12, w: on ? 700 : 400 }); for (let j = 0; j < 3; j++) { const va = i === j; R(g, 540 + j * 88, y + 4, 84, 24, { f: va ? C.blue : C.accent, st: on ? C.ink : 'none', sw: on ? 1.5 : 0, rx: 3, }); T(g, 582 + j * 88, y + 21, va ? '驗證' : '訓練', { a: 'middle', fs: 11.5, w: 700, c: '#fff' }); } }
      T(sv, 480, 150, '→ 選出最佳超參數 → 回外層的訓練部分重訓一次', { fs: 12, c: 'var(--muted)' });
      T(sv, 480, 170, `→ 在外層 ${outer + 1} 的橘色測試部分打一次分數`, { fs: 12, c: C.amber, w: 700 });
      T(sv, 10, 150, '橘色的測試部分從頭到尾沒有參與選參數；', { fs: 12.5, w: 600 }); T(sv, 10, 170, '三個外層分數的平均，才是可以對外報告的效能。', { fs: 12.5, w: 600 });
      T(sv, 10, 210, '單層 CV 同時「選參數」又「報成績」：從 30 組裡挑最高分的那組報出去，等於挑了運氣最好的那次。', { fs: 12, c: C.bad, w: 600 });
      // 模擬
      out.append(h('div', { class: 'row', style: { marginTop: '10px' } }, h('b', { style: { fontSize: '14px' } }, '模擬：每組超參數的真實準確率都是 70%'), U.slider('候選超參數組數', 1, 60, 1, () => ncfg, v => ncfg = v, draw)));
      const [sg, ns] = simN(ncfg); const hd = h('div'); out.append(hd);
      U.hist(hd, [{ values: ns.map(v => v * 100), color: C.accent }, { values: sg.map(v => v * 100), color: C.bad }], { w: 820, h: 200, min: 60, max: 84, bins: 48, marks: [{ x: 70, label: '真實 70%', color: C.ink }] });
      out.append(h('div', { class: 'kpi', style: { margin: '6px 0' } }, h('div', null, h('div', { class: 'k' }, '單層：報最高的那組（平均）'), h('div', { class: 'v bad' }, fmt(S.mean(sg) * 100, 1) + '%')), h('div', null, h('div', { class: 'k' }, '巢狀：外層測試分數（平均）'), h('div', { class: 'v good' }, fmt(S.mean(ns) * 100, 1) + '%'))));
      out.append(note(`紅色是單層 CV 的報告值、綠色是巢狀 CV 的外層分數，各重複 300 次。候選 ${ncfg} 組時，單層平均報出 ${fmt(S.mean(sg) * 100, 1)}%，比真實的 70% 高了 ${fmt(S.mean(sg) * 100 - 70, 1)} 個百分點——調的參數越多，挑到「運氣好」的機會越大。要對外報告效能，或比較好幾個調過參數的模型時，就要用巢狀。`));
      out.append(src('模擬：每組超參數的 CV 估計 ＝ 真實 70% ＋ 隨機誤差（標準差 2.5 個百分點），固定亂數種子。AI Studio：兩層 Cross Validation 巢狀擺放。對應講義 M2-2 第 107 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P11 特徵重要性怎麼被騙（講義第 67–68 頁） ========== */
  (function () {
    const el = $('#w-fimp'); if (!el) return;
    const OK = [['共病數', .24], ['住院天數', .19], ['年齡', .16], ['出院去向', .14], ['急診次數', .11], ['檢驗值 A', .08], ['性別', .05], ['保險別', .03]];
    const BAD = [['病歷號', .42], ['就診序號', .21], ['共病數', .12], ['住院天數', .09], ['年齡', .07], ['出院去向', .05], ['急診次數', .03], ['性別', .01]];
    let withId = true; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const b = h('button', { class: 'btn ' + (withId ? 'primary' : '') }, withId ? '刪掉病歷號、就診序號，重跑' : '↺ 放回 ID 欄位'); b.onclick = () => { withId = !withId; draw(); };
      out.append(h('div', { class: 'row' }, b));
      const D = withId ? BAD : OK; const W = 820, rh = 30, H = 20 + D.length * rh + 30; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const X = U.scale(0, .45, 140, 700);
      [0, .1, .2, .3, .4].forEach(t => { L(sv, X(t), 10, X(t), 10 + D.length * rh, { c: C.line, w: 1 }); T(sv, X(t), 26 + D.length * rh, fmt(t, 1), { a: 'middle', fs: 11, c: 'var(--muted)' }); });
      D.forEach(([n, v], i) => { const y = 12 + i * rh, id = /病歷號|就診序號/.test(n); T(sv, 130, y + 19, n, { a: 'end', fs: 13, w: id ? 700 : 500, c: id ? C.bad : 'var(--ink)' }); R(sv, X(0), y + 5, X(v) - X(0), rh - 10, { f: id ? C.bad : C.accent, st: 'none', rx: 3 }); T(sv, X(v) + 6, y + 20, fmt(v), { fs: 12, w: 700, c: id ? C.bad : C.accent }); });
      T(sv, 140, H - 4, '重要性（不純度下降總和）', { fs: 11, c: 'var(--muted)' });
      if (withId) { R(sv, 720, 12, 96, 60, { f: '#fdecea', st: C.bad, rx: 8 }); T(sv, 768, 36, '查！', { a: 'middle', fs: 16, w: 700, c: C.bad }); T(sv, 768, 58, 'ID 不該有預測力', { a: 'middle', fs: 10.5, c: C.bad }); }
      out.append(note(withId
        ? '病歷號和就診序號排在最前面。ID 本來不該有預測力——但病歷號隱含時間順序（越晚來號碼越大），模型抓到的是「什麼時候來的」，不是「病人多重」。這幾乎確定是資料洩漏。按上方按鈕刪掉重跑。'
        : '刪掉 ID 之後，前幾名變成共病數、住院天數、年齡，臨床上說得通。排序大變，代表原本那個模型是假的。另外兩個常見陷阱：類別很多的欄位（例如郵遞區號）容易被不純度重要性高估；兩個高度相關的欄位會互相分走重要性——可改用排列重要性（permutation importance）交叉確認。', withId ? 'bad' : ''));
      out.append(src('示意數值，取自講義 M2-2 第 68 頁：兩張圖是同一份病人資料，只差右邊多留了兩個 ID 欄位。'));
    }
    el.append(out); draw();
  })();

  /* ========== P12 AdaBoost 每一輪在做什麼＋Bagging vs Boosting（講義第 115、122 頁） ========== */
  (function () {
    const el = $('#w-ada'); if (!el) return;
    const r = U.rng(107), P = []; for (let i = 0; i < 80; i++) { const a = r() * 9, b = r() * 9; let y = b > 9.6 - a + .9 * Math.sin(a * 1.1) ? 1 : 0; if (r() < .06) y = 1 - y; P.push({ x: [a, b], y }); }
    const N = P.length, Y = P.map(p => p.y ? 1 : -1);
    const rounds = []; { let w = new Array(N).fill(1 / N); const H = [];
      for (let t = 0; t < 12; t++) { rounds.push({ w: w.slice(), H: H.slice() }); let best = null;
        for (let j = 0; j < 2; j++) { const vals = [...new Set(P.map(p => p.x[j]))].sort((u, v) => u - v); for (let k = 0; k < vals.length - 1; k++) { const th = (vals[k] + vals[k + 1]) / 2; for (const pol of [1, -1]) { let e = 0; P.forEach((p, i) => { const pr = (p.x[j] <= th ? 1 : -1) * pol; if (pr !== Y[i]) e += w[i]; }); if (!best || e < best.e) best = { j, th, pol, e }; } } }
        const e = Math.max(1e-6, best.e), al = .5 * Math.log((1 - e) / e); H.push({ ...best, al });
        w = w.map((wi, i) => wi * Math.exp(-al * Y[i] * ((P[i].x[best.j] <= best.th ? 1 : -1) * best.pol))); const sw = S.sum(w); w = w.map(v => v / sw); }
      rounds.push({ w, H: H.slice() }); }
    const F = (H, x) => H.reduce((s2, st) => s2 + st.al * ((x[st.j] <= st.th ? 1 : -1) * st.pol), 0);
    let view = 'ada', t = 1; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['ada', 'AdaBoost 一輪一輪看'], ['flow', 'Bagging vs Boosting 流程']], () => view, v => view = v, draw)));
      if (view === 'ada') {
        const prev = h('button', { class: 'btn sm', disabled: t <= 1 }, '← 上一輪'); prev.onclick = () => { t--; draw(); };
        const next = h('button', { class: 'btn sm primary', disabled: t >= 10 }, '下一輪 →'); next.onclick = () => { t++; draw(); };
        out.append(h('div', { class: 'row', style: { margin: '8px 0' } }, prev, next, h('b', null, `第 ${t} 輪開始時`), h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, t === 1 ? '點的大小＝樣本權重；還沒有任何弱模型' : '點的大小＝樣本權重；底色＝前 ' + (t - 1) + ' 個弱模型加權後的判定區域')));
        const R0 = rounds[t - 1], grid = h('div', { class: 'grid2' });
        const c = h('div'); const H = R0.H;
        U.scatter(c, P.map((p, i) => ({ x: p.x[0], y: p.x[1], c: p.y ? C.bad : C.blue, r: Math.max(2, Math.min(16, Math.sqrt(R0.w[i] * N) * 4)), op: .85 })), { w: 400, h: 360, xmin: 0, xmax: 9, ymin: 0, ymax: 9, noGrid: true, xlabel: '特徵 1', ylabel: '特徵 2', under: H.length ? [(sv, x, y) => ML.regionMap(sv, x, y, (a, b) => F(H, [a, b]) > 0 ? 1 : 0, 0, 9, 0, 9, 54, 54)] : [], over: t > 0 && rounds[t] ? [(sv, x, y) => { const st = rounds[t].H[t - 1]; if (!st) return; if (st.j === 0) s('line', { x1: x(st.th), x2: x(st.th), y1: y(0), y2: y(9), stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, sv); else s('line', { x1: x(0), x2: x(9), y1: y(st.th), y2: y(st.th), stroke: C.ink, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, sv); }] : [] });
        const accNow = H.length ? S.mean(P.map((p, i) => ((F(H, p.x) > 0 ? 1 : -1) === Y[i] ? 1 : 0))) : null;
        const wmax = Math.max(...R0.w), top = R0.w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 8).reduce((s2, z) => s2 + z[0], 0);
        const st = rounds[t] && rounds[t].H[t - 1];
        grid.append(c, h('div', null, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, '最大權重 ÷ 平均'), h('div', { class: 'v' }, fmt(wmax * N, 1) + ' 倍')), h('div', null, h('div', { class: 'k' }, '權重前 8 點占'), h('div', { class: 'v' }, fmt(top * 100, 0) + '%')), h('div', null, h('div', { class: 'k' }, t === 1 ? '目前的訓練準確率' : `前 ${t - 1} 個弱模型合起來的訓練準確率`), h('div', { class: 'v good' }, accNow == null ? '—' : fmt(accNow * 100, 0) + '%'))),
          card(h('b', null, `這一輪的弱模型（黑色虛線）`), h('div', { style: { fontSize: '14px', marginTop: '4px' } }, st ? `只切一刀：特徵 ${st.j + 1} ${st.pol === 1 ? '≤' : '>'} ${fmt(st.th, 2)} 判為紅。加權錯誤率 ${fmt(st.e, 3)} → 發言權 α = ${fmt(st.al, 2)}。答錯的點下一輪會變大。` : '—')),
          note(t === 1 ? '第 1 輪每個點一樣大（權重都是 1/80）。按「下一輪」。' : t < 4 ? '被分錯的點變大了——下一個弱模型會被迫優先處理它們。底色的邊界開始長出階梯。' : `到第 ${t} 輪，大點集中在交界處，還有幾個是標錯的雜訊（本資料有 6% 標籤是故意翻轉的）。Boosting 會越陷越深去追它們——這是它的弱點。`)));
        out.append(grid);
        out.append(src('瀏覽器裡實際執行 AdaBoost（弱模型＝只切一刀的決策樹樁），80 筆模擬資料、6% 標籤翻轉。對應講義 M2-2 第 122 頁。'));
      } else {
        const W = 820, H = 300; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
        const ag = arrow(sv, C.accent), aa = arrow(sv, C.amber);
        T(sv, 200, 18, 'Bagging：平行、獨立 → 降低變異', { a: 'middle', fs: 13.5, w: 700, c: C.accent });
        R(sv, 140, 30, 120, 34, { f: '#fff', st: C.accent, rx: 8 }); T(sv, 200, 52, '原始資料', { a: 'middle', fs: 12.5, w: 700 });
        for (let i = 0; i < 4; i++) { const x = 20 + i * 92; L(sv, 200, 64, x + 40, 92, { c: C.accent, m: ag }); R(sv, x, 96, 80, 30, { f: '#e3f1ef', st: C.accent, rx: 6 }); T(sv, x + 40, 116, `抽樣 ${i + 1}`, { a: 'middle', fs: 12 }); L(sv, x + 40, 126, x + 40, 148, { c: C.accent, m: ag }); R(sv, x, 152, 80, 30, { f: C.accent, st: C.accent, rx: 6 }); T(sv, x + 40, 172, `模型 ${i + 1}`, { a: 'middle', fs: 12, w: 700, c: '#fff' }); L(sv, x + 40, 182, 200, 214, { c: C.accent, m: ag }); }
        R(sv, 130, 218, 140, 34, { f: '#fff', st: C.accent, sw: 2, rx: 8 }); T(sv, 200, 240, '平均／投票', { a: 'middle', fs: 13, w: 700, c: C.accent });
        T(sv, 200, 276, '四條路同時跑 → 可平行、快', { a: 'middle', fs: 12, c: 'var(--muted)' }); T(sv, 200, 294, '治「不穩」（高變異）→ 隨機森林', { a: 'middle', fs: 12, w: 600, c: C.accent });
        T(sv, 620, 18, 'Boosting：序列、相依 → 降低偏誤', { a: 'middle', fs: 13.5, w: 700, c: C.amber });
        for (let i = 0; i < 4; i++) { const y = 34 + i * 54; R(sv, 450, y, 110, 32, { f: '#fdf1e2', st: C.amber, rx: 6 }); T(sv, 505, y + 21, `加權資料 ${i + 1}`, { a: 'middle', fs: 12 }); L(sv, 560, y + 16, 590, y + 16, { c: C.amber, m: aa }); R(sv, 594, y, 90, 32, { f: C.amber, st: C.amber, rx: 6 }); T(sv, 639, y + 21, `模型 ${i + 1}`, { a: 'middle', fs: 12, w: 700, c: '#fff' });
          if (i < 3) { s('path', { d: `M639,${y + 32} C639,${y + 44} 505,${y + 40} 505,${y + 52}`, fill: 'none', stroke: C.amber, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', 'marker-end': aa }, sv); if (i === 0) T(sv, 520, y + 50, '↓ 答錯的權重調高，交給下一個', { fs: 10.5, c: C.amber }); } L(sv, 684, y + 16, 730, 140, { c: C.amber, w: 1 }); }
        R(sv, 730, 122, 84, 34, { f: '#fff', st: C.amber, sw: 2, rx: 8 }); T(sv, 772, 144, '加權相加', { a: 'middle', fs: 12.5, w: 700, c: C.amber });
        T(sv, 620, 276, '後一個要等前一個 → 不能平行、慢', { a: 'middle', fs: 12, c: 'var(--muted)' }); T(sv, 620, 294, '治「學不夠」（高偏誤）→ 梯度提升', { a: 'middle', fs: 12, w: 600, c: C.amber });
        out.append(note('Boosting 不是「更多模型一起投票」：後一個模型是為了補前一個的錯才訓練的，所以必須排隊。模型不穩、想要穩健的基準先試 Bagging（AI Studio：Random Forest）；學不夠、想再提高效能再試 Boosting（Gradient Boosted Trees）——選哪個用交叉驗證分數說話。'));
        out.append(src('對應講義 M2-2 第 115 頁。'));
      }
    }
    el.append(out); draw();
  })();

  /* ========== P14 必答思考題（講義第 128 頁） ========== */
  (function () {
    const el = $('#w-think22'); if (!el) return;
    const Q = [
      ['AUC 0.85 的模型和 AUC 0.83 但 Recall 高很多的模型，你部署哪個？', 'AUC 衡量整體排序能力。部署表現取決於選定的門檻。', '先定下部署時的門檻（例如每天只能追蹤前 10%，或漏診代價是誤報的 5 倍），再在那個門檻上比兩個模型的 Recall、Precision 與期望成本。AUC 差 0.02 往往在信賴區間內；若 0.83 那個在你的操作點上多抓到不少再入院，又不讓追蹤名單爆量，就部署它。'],
      ['你的決策樹第一刀切在哪個變數？臨床上說得通嗎？如果說不通，下一步是什麼？', '說不通的第一刀通常指向資料洩漏或編碼錯誤，而不是「有趣的發現」。', '說得通的例子：共病數、近一年住院次數。說不通的例子：病歷號、就診序號、結案註記、出院後才有的欄位。說不通時先查：這欄在預測當下拿得到嗎？是不是 ID 隱含時間？編碼有沒有把缺失變成某個值？刪掉後重跑，看重要性與測試分數掉多少。'],
      ['隨機森林比單棵樹準，卻更難解釋。你的場域裡，這個交換值得嗎？', '想想誰要為判斷負責、誰需要推翻模型的能力。', '若輸出只是排序名單、最後由個管師訪視判斷，準確度提升可能值得，再搭配特徵重要性或 SHAP 說明個案原因。若輸出會直接觸發給付、拒絕服務等決定，使用者需要看懂並能推翻，單棵淺樹或 Logistic 可能更合適。把「多準多少」和「誰承擔錯誤」一起寫出來再做選擇。'],
      ['把你的模型從醫院推到社區（盛行率降為 1/5），哪些指標會變、哪些不變？', '敏感度／特異度 vs PPV／NPV 的本質差別——這題就是 PART 05 的核心。', '敏感度（Recall）與特異度只看「實際有病／沒病的人裡判對多少」，理論上不隨盛行率改變（前提是病人組成類似）。PPV（Precision）會大幅下降：陽性變少，誤報占比變高；NPV 會上升。所以同一個模型在社區用，被喊陽性的人裡真的有事的比例會掉很多，門檻與後續流程都要重新設計。']];
    const st = Store.get('m22:think', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      Q.forEach(([q, hint, ans], i) => {
        const k = 'q' + i;
        const ab = h('button', { class: 'btn sm' + ((st[k] || '').trim() ? ' primary' : ''), disabled: !(st[k] || '').trim() && !st[k + 'a'] }, st[k + 'a'] ? '收起參考思路' : '對照參考思路'); ab.onclick = () => { st[k + 'a'] = !st[k + 'a']; Store.set('m22:think', st); draw(); };
        const ta = h('textarea', { rows: 2, placeholder: '先寫下你的想法（只存在你的瀏覽器）', style: { width: '100%', font: 'inherit', fontSize: '14px', padding: '6px 8px', border: '1px solid var(--line2)', borderRadius: '6px', marginTop: '6px' } });
        ta.value = st[k] || ''; ta.oninput = () => { st[k] = ta.value; Store.set('m22:think', st); ab.disabled = !ta.value.trim() && !st[k + 'a']; ab.classList.toggle('primary', !!ta.value.trim()); };
        const hb = h('button', { class: 'btn sm' }, st[k + 'h'] ? '收起提示' : '看提示'); hb.onclick = () => { st[k + 'h'] = !st[k + 'h']; Store.set('m22:think', st); draw(); };
        out.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginBottom: '10px' } },
          h('div', { style: { fontWeight: 700, fontSize: '15px' } }, `Q${i + 1}　${q}`), ta,
          h('div', { class: 'row', style: { marginTop: '6px' } }, hb, ab, h('span', { style: { fontSize: '12.5px', color: 'var(--faint)' } }, '寫了想法才能對照參考思路')),
          st[k + 'h'] ? h('div', { class: 'note warn', style: { fontSize: '14px' } }, '提示：' + hint) : '',
          st[k + 'a'] ? h('div', { class: 'note', style: { fontSize: '14px' } }, h('b', null, '參考思路：'), ans) : ''));
      });
      out.append(src('對應講義 M2-2 第 128 頁（寫入作業報告）。參考思路不是標準答案。'));
    }
    el.append(out); draw();
  })();
})();
