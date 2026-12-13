/* M1 第四輪（2026-12-12）：具體化與圖解補強
   w-mtree（p06 遺失機制判斷三問＋處理策略）、w-multiout（p07 組合異常）、w-vif（p09 VIF 實算）、
   w-leak5（p12 五種洩漏在流程哪裡混進來）、w-preport（p12 AI Studio pre 埠接線）、w-think1（p14 課後思考題） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, Store } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const card = (...c) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginTop: '10px' } }, ...c);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null }, sv);
  let arN = 0; function arrow(sv, color) { const id = 'm1gar' + (arN++); const d = s('defs', null, sv); const m = s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d); s('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }, m); return `url(#${id})`; }
  const box = () => h('div', { class: 'm1g-sv' });
  document.head.append(h('style', null, '.m1g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m1g-sv svg.chart{min-width:680px}}'));

  /* 貫穿資料簡易清理：去完全重複、身高單位修正、剔除 0／不合理值 */
  function cleanMain() {
    const L0 = (window.M1DATA && window.M1DATA.main || '').trim().split('\n'); const seen = new Set(); const out = [];
    L0.slice(1).forEach(l => { if (seen.has(l)) return; seen.add(l); const r = l.split(','); let ht = +r[6]; const wt = +r[7], sb = +r[8], db = +r[9], by = +r[5]; if (ht > 0 && ht < 3) ht *= 100; if (!(ht > 100 && wt > 20 && sb > 60 && db > 30 && by > 1900)) return; out.push({ id: r[1], ht, wt, bmi: wt / (ht / 100) ** 2, sbp: sb, dbp: db, age: 2026 - by }); });
    return out;
  }
  function r2(y, Z) { const n = y.length, p = Z[0].length + 1; const A = Array.from({ length: p }, () => Array(p + 1).fill(0));
    for (let i = 0; i < n; i++) { const x = [1, ...Z[i]]; for (let a = 0; a < p; a++) { for (let c = 0; c < p; c++) A[a][c] += x[a] * x[c]; A[a][p] += x[a] * y[i]; } }
    for (let i = 0; i < p; i++) { let m = i; for (let k = i + 1; k < p; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; for (let k = 0; k < p; k++) { if (k === i) continue; const f = A[k][i] / A[i][i]; for (let c = i; c <= p; c++) A[k][c] -= f * A[i][c]; } }
    const b = A.map((r, i) => r[p] / r[i]); const my = y.reduce((a, v) => a + v, 0) / n; let ss = 0, sr = 0;
    for (let i = 0; i < n; i++) { const x = [1, ...Z[i]]; const yh = x.reduce((a, v, j) => a + v * b[j], 0); ss += (y[i] - my) ** 2; sr += (y[i] - yh) ** 2; } return 1 - sr / ss; }

  /* ========== P06 遺失機制：三個問題走到答案，再決定怎麼處理（講義第 35、41 頁） ========== */
  (function () {
    const el = $('#w-mtree'); if (!el) return;
    const CASES = [
      { t: '健檢資料的「收入」欄缺了 8%', d: '模擬系統以固定機率隨機漏存收入，與所有欄位無關。', a: [true], mech: 'MCAR', strat: '比較完整個案與填補結果', why: '本例由隨機漏存機制支持 MCAR。缺失率本身不能決定刪列是否無偏。' },
      { t: '急診的「體重」欄缺了 39%', d: '急診檢傷常來不及量體重；年長、臥床、由救護車送來的病人特別容易缺。', a: [false, true], mech: 'MAR', strat: '模型填補（k-NN／迴歸／MICE）', why: '有值組與缺失組的年齡、到院方式明顯不同（第 1 問：否），而且用年齡、到院方式就能預測誰會缺（第 2 問：是）。用這些可見欄位去推估體重。' },
      { t: '門診的「HbA1c」缺了 60%', d: '醫師覺得沒有糖尿病風險就不開單，所以沒驗的人多半血糖正常。', a: [false, false, true], mech: 'MNAR', strat: '新增 is_missing 指示欄＋敏感度分析', why: '開不開單取決於那個看不到的真實值本身（第 3 問：是）。「有沒有驗」本身就是訊號，填平均會把沒驗的人當成有糖尿病風險的人。' },
      { t: '「家中寵物數」缺了 72%', d: '只有長照評估表有這一欄，而且跟你要預測的再就診無關。', a: [null], mech: '—', strat: '整欄刪除', why: '缺失超過 50% 且這欄不關鍵，第一步就可以整欄刪除，不必判斷機制。但若它其實是重要預測因子，就不能刪。' }];
    const Q = ['① 有值組與缺失組，在其他欄位的分布幾乎相近嗎？', '② 用其他可見欄位，預測得出「誰會缺」嗎？', '③ 開不開單／填不填，取決於那個看不到的真實值本身嗎？'];
    const OUT = [['傾向 MCAR（完全隨機遺失）', C.good, '評估刪列後的代表性與樣本量'], ['傾向 MAR（隨機遺失）', C.blue, '用其他欄位做模型填補'], ['傾向 MNAR（非隨機遺失）', C.bad, '加 is_missing 指示欄、做敏感度分析']];
    let cur = 1, step = 0; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const c = CASES[cur], path = c.a;
      const bar = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } });
      CASES.forEach((x, i) => { const b = h('button', { class: 'btn sm' + (i === cur ? ' primary' : '') }, x.t); b.onclick = () => { cur = i; step = 0; draw(); }; bar.append(b); });
      out.append(bar, h('div', { style: { fontSize: '14.5px', margin: '8px 0' } }, h('b', null, '情境：'), c.d));
      const W = 820, H = 300; const holder = box(); const sv = svgBox(holder, W, H); out.append(holder);
      const am = arrow(sv, C.accent), ag = arrow(sv, C.gray);
      const skip = path[0] === null;
      // 第 0 關：缺失 > 50% 且不關鍵
      const on0 = step >= 1;
      R(sv, 10, 10, 250, 40, { f: skip && on0 ? '#fde9d4' : '#fff', st: skip && on0 ? C.amber : C.line2 || '#d3ccbe', sw: skip && on0 ? 2 : 1 });
      T(sv, 135, 35, '0 缺 > 50% 且這欄不關鍵？', { a: 'middle', fs: 12.5, w: 700 });
      R(sv, 290, 10, 140, 40, { f: skip && on0 ? C.amber : '#f4f2ed', st: C.amber, dash: skip && on0 ? null : '4 3' }); T(sv, 360, 35, '整欄刪除', { a: 'middle', fs: 13, w: 700, c: skip && on0 ? '#fff' : C.amber });
      L(sv, 260, 30, 286, 30, { c: skip && on0 ? C.amber : C.gray, m: skip && on0 ? am : ag }); T(sv, 273, 24, '是', { a: 'middle', fs: 11, c: 'var(--muted)' });
      for (let i = 0; i < 3; i++) {
        const y = 70 + i * 72, reached = !skip && step >= i + 1 && path.slice(0, i).every(v => v === false), ans = path[i], yes = reached && ans === true;
        L(sv, 135, y - 20, 135, y - 2, { c: reached ? C.accent : C.gray, w: reached ? 2.5 : 1.2, m: reached ? am : ag }); T(sv, 145, y - 6, i === 0 ? '否' : '否', { fs: 11, c: 'var(--muted)' });
        R(sv, 10, y, 470, 44, { f: reached ? '#e3f1ef' : '#fff', st: reached ? C.accent : C.line2 || '#d3ccbe', sw: reached ? 2 : 1 });
        T(sv, 22, y + 27, Q[i], { fs: 13, w: reached ? 700 : 400 });
        L(sv, 480, y + 22, 556, y + 22, { c: yes ? OUT[i][1] : C.gray, w: yes ? 2.5 : 1.2, m: yes ? am : ag }); T(sv, 518, y + 16, '是', { a: 'middle', fs: 11, c: 'var(--muted)' });
        R(sv, 560, y, 250, 44, { f: yes ? OUT[i][1] : '#fff', st: OUT[i][1], sw: yes ? 2 : 1.2, dash: yes ? null : '4 3' });
        T(sv, 685, y + 19, OUT[i][0], { a: 'middle', fs: 12.5, w: 700, c: yes ? '#fff' : OUT[i][1] }); T(sv, 685, y + 36, OUT[i][2], { a: 'middle', fs: 11, c: yes ? '#fff' : 'var(--muted)' });
      }
      T(sv, 10, 292, 'MAR 與 MNAR 在已觀測的資料上長得一樣——第 ③ 問靠的是臨床流程知識，不是 p 值', { fs: 11.5, c: C.bad, w: 600 });
      // 互動：逐題作答
      const total = skip ? 1 : path.length;
      if (step < total) {
        const qText = skip ? '0 缺失超過 50%，而且這欄不關鍵嗎？' : Q[step];
        const right = skip ? true : path[step];
        const row = h('div', { class: 'row', style: { marginTop: '8px' } }, h('b', null, '換你判斷：' + qText));
        [['是', true], ['否', false]].forEach(([l, v]) => { const b = h('button', { class: 'btn' }, l); b.onclick = () => { if (v === right) { step++; draw(); } else { b.textContent = l + '？再想想'; b.disabled = true; } }; row.append(b); });
        out.append(row);
      } else {
        out.append(card(h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, '結論：' + (c.mech === '—' ? '不必判斷機制' : c.mech)), h('span', { class: 'tag' }, '處理：' + c.strat)), h('div', { style: { fontSize: '14.5px', marginTop: '4px' } }, c.why)));
        out.append(note('先問「為什麼缺」，再決定「怎麼補」。同樣是缺 39% 與 60%，一個用模型填補、一個絕不能填平均——差別不在比例，而在缺失的原因。不論哪一種，填補參數一律只用訓練集計算。'));
      }
      out.append(src('情境為教學示意。判斷流程與處理策略整理自講義 M1 第 35、41 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P07 每一欄都正常，合起來不正常（講義第 45 頁） ========== */
  (function () {
    const el = $('#w-multiout'); if (!el) return;
    const base = cleanMain().map(d => ({ x: d.ht, y: d.wt, id: d.id }));
    const seen = new Set(); const pts = base.filter(p => { const k = p.id + p.x + p.y; if (seen.has(k)) return false; seen.add(k); return true; });
    const PLANT = [{ x: 184, y: 44, id: '甲', plant: true }, { x: 146, y: 88, id: '乙', plant: true }];
    let mode = 'iqr', scaled = true; const out = h('div');
    const q = (a, p) => { a = [...a].sort((x, y) => x - y); const i = (a.length - 1) * p, l = Math.floor(i); return a[l] + (a[Math.ceil(i)] - a[l]) * (i - l); };
    function draw() {
      out.innerHTML = '';
      const all = pts.concat(PLANT);
      out.append(h('div', { class: 'row' }, seg([['iqr', '單變量：每欄各自用 IQR'], ['knn', '多變量：k-NN 距離（k=5）']], () => mode, v => mode = v, draw),
        mode === 'knn' ? seg([['1', '先 Z-Score 標準化'], ['0', '不標準化（身高用公尺、體重用公斤）']], () => scaled ? '1' : '0', v => scaled = v === '1', draw) : ''));
      const fx = (() => { const q1 = q(pts.map(p => p.x), .25), q3 = q(pts.map(p => p.x), .75); return [q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)]; })();
      const fy = (() => { const q1 = q(pts.map(p => p.y), .25), q3 = q(pts.map(p => p.y), .75); return [q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)]; })();
      let flag;
      if (mode === 'iqr') flag = all.map(p => p.x < fx[0] || p.x > fx[1] || p.y < fy[0] || p.y > fy[1]);
      else {
        const mx = U.S.mean(all.map(p => p.x)), sx = U.S.sd(all.map(p => p.x)), my = U.S.mean(all.map(p => p.y)), sy = U.S.sd(all.map(p => p.y));
        const Zr = scaled ? all.map(p => [(p.x - mx) / sx, (p.y - my) / sy]) : all.map(p => [p.x / 100, p.y]);
        const dk = Zr.map((a, i) => { const ds = Zr.map((b, j) => i === j ? Infinity : Math.hypot(a[0] - b[0], a[1] - b[1])).sort((u, v) => u - v); return ds[4]; });
        const thr = [...dk].sort((u, v) => v - u)[9];
        flag = dk.map(d => d >= thr);
      }
      const W = 820, H = 380, m = { l: 56, r: 230, t: 14, b: 40 };
      const holder = box(); const sv = svgBox(holder, W, H); out.append(holder);
      const X = U.scale(135, 200, m.l, W - m.r), Y = U.scale(30, 125, H - m.b, m.t);
      if (mode === 'iqr') {
        R(sv, X(fx[0]), m.t, X(fx[1]) - X(fx[0]), H - m.b - m.t, { f: 'rgba(13,107,103,.06)', st: 'none', rx: 0 });
        R(sv, m.l, Y(fy[1]), W - m.r - m.l, Y(fy[0]) - Y(fy[1]), { f: 'rgba(13,107,103,.06)', st: 'none', rx: 0 });
        [fx[0], fx[1]].forEach(v => L(sv, X(v), m.t, X(v), H - m.b, { c: C.amber, dash: '4 3' })); [fy[0], fy[1]].forEach(v => L(sv, m.l, Y(v), W - m.r, Y(v), { c: C.amber, dash: '4 3' }));
        T(sv, X(fx[1]) + 4, m.t + 12, `身高 IQR 上界 ${fx[1].toFixed(0)}`, { fs: 11, c: C.amber }); T(sv, m.l + 4, Y(fy[1]) - 4, `體重 IQR 上界 ${fy[1].toFixed(0)}`, { fs: 11, c: C.amber });
      }
      // BMI 等值線
      [[12.3, '#c0392b'], [18.5, C.gray], [24, C.gray], [35, '#c0392b']].forEach(([b, col]) => { const seg2 = []; for (let hx = 135; hx <= 200; hx += 1) { const ww = b * (hx / 100) ** 2; if (ww >= 30 && ww <= 125) seg2.push([hx, ww]); } if (seg2.length < 2) return; s('path', { d: seg2.map((p2, i) => (i ? 'L' : 'M') + X(p2[0]) + ',' + Y(p2[1])).join(' '), stroke: col, 'stroke-width': 1, 'stroke-dasharray': '2 4', fill: 'none' }, sv); const lp = seg2[seg2.length - 1]; T(sv, X(lp[0]) - 4, Y(lp[1]) - 4, 'BMI ' + b, { a: 'end', fs: 10.5, c: col }); });
      U.ticks(140, 200, 6).forEach(t => { T(sv, X(t), H - m.b + 16, t, { a: 'middle', fs: 11, c: 'var(--muted)' }); }); U.ticks(30, 125, 5).forEach(t => T(sv, m.l - 6, Y(t) + 4, t, { a: 'end', fs: 11, c: 'var(--muted)' }));
      L(sv, m.l, H - m.b, W - m.r, H - m.b, { c: C.line2 || '#d3ccbe', w: 1 }); L(sv, m.l, m.t, m.l, H - m.b, { c: C.line2 || '#d3ccbe', w: 1 });
      T(sv, (m.l + W - m.r) / 2, H - 6, '身高 cm', { a: 'middle', fs: 12, c: 'var(--muted)' }); T(sv, 14, m.t + 4, 'kg', { fs: 12, c: 'var(--muted)' });
      all.forEach((p, i) => { if (p.plant) return; s('circle', { cx: X(p.x), cy: Y(p.y), r: flag[i] ? 4.5 : 3, fill: flag[i] ? C.bad : C.accent, opacity: flag[i] ? .95 : .45 }, sv); });
      PLANT.forEach((p, k) => { const i = pts.length + k, f = flag[i]; s('circle', { cx: X(p.x), cy: Y(p.y), r: 8, fill: f ? C.bad : '#fff', stroke: C.bad, 'stroke-width': 2.5 }, sv); T(sv, X(p.x) + 12, Y(p.y) + 4, `${p.id}：${p.x} cm／${p.y} kg`, { fs: 12, w: 700, c: C.bad }); });
      const nF = flag.filter(Boolean).length, caught = PLANT.map((_, k) => flag[pts.length + k]);
      // 右側說明
      T(sv, W - m.r + 30, 40, '甲 BMI', { fs: 12, c: 'var(--muted)' }); T(sv, W - m.r + 30, 60, (44 / 1.84 ** 2).toFixed(1) + '（極瘦）', { fs: 15, w: 700, c: C.bad });
      T(sv, W - m.r + 30, 96, '乙 BMI', { fs: 12, c: 'var(--muted)' }); T(sv, W - m.r + 30, 116, (88 / 1.46 ** 2).toFixed(1) + '（重度肥胖）', { fs: 15, w: 700, c: C.bad });
      T(sv, W - m.r + 30, 160, '被標記', { fs: 12, c: 'var(--muted)' }); T(sv, W - m.r + 30, 182, nF + ' 筆', { fs: 15, w: 700 });
      T(sv, W - m.r + 30, 220, '甲 ' + (caught[0] ? '✓ 抓到' : '✗ 沒抓到'), { fs: 14, w: 700, c: caught[0] ? C.good : C.bad }); T(sv, W - m.r + 30, 244, '乙 ' + (caught[1] ? '✓ 抓到' : '✗ 沒抓到'), { fs: 14, w: 700, c: caught[1] ? C.good : C.bad });
      let msg;
      if (mode === 'iqr') msg = `甲的身高 184 cm、體重 44 kg，乙的 146 cm、88 kg，各自都落在 IQR 範圍內（陰影帶），所以單變量方法一個都抓不到；它標記的 ${nF} 筆是單一欄位特別重或特別高的人。切到「多變量」看看。`;
      else if (scaled) msg = `標準化後用「到第 5 近鄰居的距離」找出最孤立的 10 筆：${caught.every(Boolean) ? '甲、乙都被抓到' : caught.some(Boolean) ? '抓到其中一個' : '這次沒抓到'}——它們不是哪一欄特別大，而是「身高和體重的組合」遠離所有人。這就是距離法、LOF 的價值。`;
      else msg = `不標準化時，距離幾乎只由數值大的那一欄決定（本圖把身高換成公尺，體重的數字就主導距離），${caught.every(Boolean) ? '雖然這次仍抓到甲乙，但' : '甲乙因此'}標出來的多半只是「最重的人」。k-NN 與 LOF 執行前一定要先 Z-Score。`;
      out.append(note(msg));
      out.append(src(`散點為貫穿資料簡易清理後 ${pts.length} 筆（去重、修正 1.76 m 這類單位錯誤、剔除 0）；甲、乙兩筆為示範植入。虛線為 BMI 等值線。對應講義 M1 第 45 頁，W7（M4）會深入 LOF 與 Isolation Forest。`));
    }
    el.append(out); draw();
  })();

  /* ========== P09 VIF：兩兩 |r| 抓不到的多變數共線（講義第 58 頁） ========== */
  (function () {
    const el = $('#w-vif'); if (!el) return;
    const D = cleanMain();
    const V = [['wt', '體重 kg'], ['bmi', 'BMI'], ['ht', '身高 cm'], ['sbp', '收縮壓'], ['dbp', '舒張壓'], ['age', '年齡']];
    const st = { wt: true, bmi: true, ht: true, sbp: true, dbp: true, age: true }; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const row = h('div', { class: 'row' }, h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '放進迴歸的欄位：'));
      V.forEach(([k, l]) => row.append(U.check(l, () => st[k], v => st[k] = v, draw)));
      out.append(row);
      const use = V.filter(([k]) => st[k]);
      const kpis = h('div', { class: 'kpi', style: { margin: '8px 0' } });
      const rr = U.S.r(D.map(d => d.ht), D.map(d => d.bmi)), rw = U.S.r(D.map(d => d.ht), D.map(d => d.wt)), rb = U.S.r(D.map(d => d.wt), D.map(d => d.bmi));
      [['身高 × BMI 的 |r|', Math.abs(rr)], ['身高 × 體重 的 |r|', Math.abs(rw)]].forEach(([k, v]) => kpis.append(h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v' + (v >= .8 ? ' bad' : '') }, v.toFixed(2)))));
      out.append(kpis);
      if (use.length < 2) { out.append(h('p', null, '至少選兩個欄位。')); return; }
      const vif = use.map(([k]) => { const y = D.map(d => d[k]); const Z = D.map(d => use.filter(u => u[0] !== k).map(u => d[u[0]])); const R2 = r2(y, Z); return Math.min(999, 1 / (1 - R2)); });
      const W = 820, rh = 34, top = 20, H = top + V.length * rh + 30; const holder = box(); const sv = svgBox(holder, W, H); out.append(holder);
      const lw = 110, X = v => lw + Math.log10(Math.max(1, v)) / Math.log10(200) * (W - lw - 120);
      [1, 2, 5, 10, 20, 50, 100, 200].forEach(t => { L(sv, X(t), top - 6, X(t), top + V.length * rh, { c: t === 10 ? C.bad : t === 5 ? C.amber : C.line, w: t === 10 || t === 5 ? 1.5 : 1, dash: t === 10 || t === 5 ? '4 3' : null }); T(sv, X(t), top + V.length * rh + 16, t, { a: 'middle', fs: 11, c: t === 10 ? C.bad : 'var(--muted)' }); });
      T(sv, X(10) + 4, 12, '嚴重 > 10', { fs: 11, c: C.bad, w: 600 }); T(sv, X(5) - 4, 12, '嚴格 > 5', { a: 'end', fs: 11, c: C.amber, w: 600 });
      V.forEach(([k, l], i) => { const y = top + i * rh, j = use.findIndex(u => u[0] === k); T(sv, lw - 10, y + 21, l, { a: 'end', fs: 13, w: 600, c: j < 0 ? 'var(--faint)' : 'var(--ink)' });
        if (j < 0) { T(sv, X(1) + 6, y + 21, '已移除', { fs: 12, c: 'var(--faint)' }); return; }
        const v = vif[j], col = v > 10 ? C.bad : v > 5 ? C.amber : C.accent; R(sv, X(1), y + 8, Math.max(3, X(v) - X(1)), rh - 16, { f: col, st: col, rx: 3 }); T(sv, X(v) + 6, y + 22, v.toFixed(2), { fs: 12.5, w: 700, c: col }); });
      T(sv, lw, H - 2, 'VIF（對數刻度）＝ 1 ÷ (1 − R²)，R² 是用其餘欄位預測這一欄', { fs: 11, c: 'var(--muted)' });
      const mx = Math.max(...vif);
      out.append(note(mx > 10
        ? `身高 × BMI 的 |r| 只有 ${Math.abs(rr).toFixed(2)}、身高 × 體重 ${Math.abs(rw).toFixed(2)}，都沒到 0.8 的警戒線；但 VIF 最高到 ${mx.toFixed(0)}——因為 BMI ＝ 體重 ÷ 身高²，三個欄位合起來幾乎可以互相算出來。試著取消勾選「體重 kg」。`
        : `所有 VIF 都在 ${mx.toFixed(2)} 以下，共線性消失。衍生出 BMI 或脈壓後，做線性／邏輯斯迴歸要移除至少一個原始來源欄；樹模型不受係數正負號影響，但特徵重要性會被稀釋。`, mx > 10 ? 'warn' : ''));
      out.append(src(`依貫穿資料即時計算：簡易清理後 ${D.length} 筆（去重、修正單位、剔除 0）。講義第 58 頁用 751 筆乾淨版（含補值）算得體重 115.8、BMI 61.8、身高 34.0，量級一致。`));
    }
    el.append(out); draw();
  })();

  /* ========== P12 五種洩漏：在流程的哪一步混進來（講義第 74 頁） ========== */
  (function () {
    const el = $('#w-leak5'); if (!el) return;
    const LK = [
      ['① 前處理洩漏', 2, '切分前就做 Normalize、Replace Missing 或篩特徵', '測試集的平均、極值偷滲進訓練參數（M0 實測：純雜訊先篩特徵也能考 80%）', '放進 Split Data 之後，或 Cross Validation 子流程內'],
      ['② 時間洩漏', 0, '用了預測時間點「之後」才發生的資訊', '貫穿資料放入「出院後30天門診次數」→ 單獨一欄 Accuracy 直衝 100%', '畫出預測時間線，事後欄位一律移除'],
      ['③ 目標洩漏', 0, '某個特徵其實是由 y 改寫或事後登錄', '「結案註記（回診追蹤／結案）」完全對應再就診30天 → Accuracy 100%', '看特徵重要性：單一欄位獨大時，拿掉重跑'],
      ['④ 重複樣本洩漏', 1, '同一位病人的多次就診分到訓練與測試兩邊', '751 筆隨機切 7:3，測試集有 80% 的就診，病人其實在訓練集出現過', '先去重，以「病歷號」為單位切分（Group Split）'],
      ['⑤ 過取樣洩漏', 2, 'SMOTE 在切分「之前」就先合成少數類', '測試集的少數類是訓練集鄰居內插出來的雙胞胎', 'SMOTE／取樣節點只放在切分後的訓練集那一側']];
    const STG = ['挑欄位', '切分（防火牆）', '前處理與取樣', '訓練', '測試評估'];
    let sel = 0; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const W = 820, H = 220; const holder = box(); const sv = svgBox(holder, W, H); out.append(holder);
      const am = arrow(sv, C.gray);
      const xs = [20, 180, 340, 520, 670], wd = [140, 140, 160, 130, 130];
      STG.forEach((t, i) => { const fw = i === 1; R(sv, xs[i], 20, wd[i], 44, { f: fw ? C.ink : '#fff', st: fw ? C.ink : C.line2 || '#d3ccbe', rx: 8 }); T(sv, xs[i] + wd[i] / 2, 47, t, { a: 'middle', fs: 13, w: 700, c: fw ? '#fff' : 'var(--ink)' }); if (i < 4) L(sv, xs[i] + wd[i] + 2, 42, xs[i + 1] - 4, 42, { m: am }); });

      // 洩漏標記：位置 0=挑欄位（時間、目標）、1=切分（重複樣本）、2=前處理（前處理、過取樣）
      const LX = [470, 75, 200, 325, 610];
      LK.forEach((l, i) => { const p = l[1], x = LX[i], cx = xs[p] + wd[p] / 2, on = i === sel;
        const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { sel = i; draw(); };
        s('path', { d: `M${x},112 C${x},90 ${cx},92 ${cx},68`, fill: 'none', stroke: on ? C.bad : '#e2a39b', 'stroke-width': on ? 2.5 : 1.5, 'stroke-dasharray': '4 3' }, g);
        R(g, x - 58, 112, 116, 34, { f: on ? C.bad : '#fff', st: C.bad, sw: on ? 2 : 1.2, rx: 17 }); T(g, x, 134, l[0], { a: 'middle', fs: 12.5, w: 700, c: on ? '#fff' : C.bad }); });
      T(sv, 20, 180, '紅色＝洩漏混進來的位置（點選看細節）。三個問題秒抓洩漏：', { fs: 12, c: 'var(--muted)' });
      T(sv, 20, 202, '這欄在預測當下存在嗎？　同一病歷號有沒有兩邊都出現？　拿掉第一名特徵後 AUC 會不會暴跌？', { fs: 12.5, w: 600 });
      const l = LK[sel];
      out.append(card(h('b', { style: { color: C.bad } }, l[0] + '（在「' + STG[l[1] === 0 ? 0 : l[1] === 1 ? 1 : 2] + '」混入）'),
        h('div', { style: { fontSize: '14.5px', marginTop: '4px' } }, h('b', null, '怎麼混入：'), l[2]),
        h('div', { style: { fontSize: '14.5px', marginTop: '2px' } }, h('b', null, '後果：'), l[3]),
        h('div', { style: { fontSize: '14.5px', marginTop: '2px', color: 'var(--accent-ink)' } }, h('b', null, 'AI Studio 防堵：'), l[4])));
      out.append(note('五種洩漏有兩種發生在「挑欄位」（拿了不該拿的資訊），一種發生在「切分」（同一個人兩邊都有），兩種發生在「切分前就先算」（偷看測試集）。把切分當成防火牆：會跨列計算平均、標準差、相關係數或合成樣本的動作，只能在防火牆後的訓練集做。'));
      out.append(src('對應講義 M1 第 74 頁。Kapoor & Narayanan（Patterns, 2023）整理 17 個領域近 300 篇論文因洩漏無法重現；TRIPOD+AI（BMJ, 2024）要求交代前處理與切分方式。'));
    }
    el.append(out); draw();
  })();

  /* ========== P12 AI Studio 接線：pre 埠把訓練集參數帶到測試集（講義第 78 頁） ========== */
  (function () {
    const el = $('#w-preport'); if (!el) return;
    let wrong = false, view = 'A'; const out = h('div');
    const node = (sv, x, y, w, t, sub, o = {}) => { R(sv, x, y, w, 50, { f: o.f || '#fff', st: o.st || C.accent, sw: o.sw || 1.5, rx: 8 }); T(sv, x + w / 2, y + 22, t, { a: 'middle', fs: 13, w: 700, c: o.c || 'var(--ink)' }); if (sub) T(sv, x + w / 2, y + 39, sub, { a: 'middle', fs: 11, c: o.sc || 'var(--muted)' }); };
    const port = (sv, x, y, t, col) => { s('circle', { cx: x, cy: y, r: 4.5, fill: col || C.accent }, sv); if (t) T(sv, x + 8, y + 14, t, { fs: 10.5, w: 700, c: col || C.accent }); };
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['A', '寫法 A：單次切分＋pre 埠'], ['B', '寫法 B：交叉驗證子流程']], () => view, v => view = v, draw),
        view === 'A' ? U.check('模擬新手最常接錯的一條線', () => wrong, v => wrong = v, draw) : ''));
      const W = 820, H = view === 'A' ? 300 : 280; const holder = box(); const sv = svgBox(holder, W, H); out.append(holder);
      if (view === 'A') {
        const ag = arrow(sv, C.accent), ab = arrow(sv, C.blue), ar = arrow(sv, C.bad);
        node(sv, 10, 110, 110, 'Split Data', '70 / 30');
        node(sv, 170, 30, 140, 'Replace Missing', '訓練集算平均值'); node(sv, 350, 30, 130, 'Normalize', '訓練集算 μ、σ'); node(sv, 530, 30, 130, '模型', '如邏輯斯迴歸');
        node(sv, 350, 130, 130, 'Group Models', '打包 pre', { st: C.blue, c: C.blue });
        node(sv, 530, 210, 130, 'Apply Model', '套到測試集', { st: C.blue, c: C.blue }); node(sv, 700, 210, 110, 'Performance', '真實泛化指標');
        // par1 → 訓練鏈
        s('path', { d: 'M120,125 C145,125 145,55 166,55', fill: 'none', stroke: C.accent, 'stroke-width': 2, 'marker-end': ag }, sv); T(sv, 124, 118, 'par 1 (70%)', { fs: 10.5, w: 700, c: C.accent });
        L(sv, 310, 55, 346, 55, { c: C.accent, w: 2, m: ag }); L(sv, 480, 55, 526, 55, { c: C.accent, w: 2, m: ag });
        // pre 埠
        port(sv, 240, 80, 'pre', C.blue); port(sv, 415, 80, 'pre', C.blue);
        s('path', { d: 'M240,80 C240,150 300,150 346,150', fill: 'none', stroke: C.blue, 'stroke-width': 2, 'marker-end': ab }, sv);
        L(sv, 415, 80, 415, 126, { c: C.blue, w: 2, m: ab });
        s('path', { d: 'M595,80 C595,110 500,110 484,140', fill: 'none', stroke: C.blue, 'stroke-width': 2, 'marker-end': ab }, sv); T(sv, 600, 98, 'mod', { fs: 10.5, w: 700, c: C.blue });
        s('path', { d: 'M480,165 C520,165 520,225 526,228', fill: 'none', stroke: C.blue, 'stroke-width': 2, 'marker-end': ab }, sv); T(sv, 492, 200, 'mod', { fs: 10.5, w: 700, c: C.blue });
        L(sv, 660, 235, 696, 235, { c: C.accent, w: 2, m: ag });
        if (!wrong) { s('path', { d: 'M120,145 C200,145 200,250 526,250', fill: 'none', stroke: C.accent, 'stroke-width': 2, 'marker-end': ag }, sv); T(sv, 124, 166, 'par 2 (30%) → unl', { fs: 10.5, w: 700, c: C.accent }); }
        else { s('path', { d: 'M415,30 C415,4 700,4 700,120 C700,190 520,190 526,250', fill: 'none', stroke: C.bad, 'stroke-width': 2.5, 'stroke-dasharray': '6 4', 'marker-end': ar }, sv); T(sv, 805, 16, '✗ 誤把 Normalize 的輸出（訓練集）接進 unl', { a: 'end', fs: 11.5, w: 700, c: C.bad }); port(sv, 120, 145, 'par 2 沒接', C.bad); }
        T(sv, 10, 292, '藍線＝訓練集算出的參數（補值平均、μ、σ）與模型權重，打包後一起套到測試集', { fs: 11.5, c: C.blue, w: 600 });
        out.append(note(wrong
          ? '接錯時程式不會報錯：測試集（par 2）整包沒用到，Apply Model 拿到的是已經縮放過的訓練集，再被 pre 縮放第二次——Performance 量的是「模型考訓練題」，分數漂亮但毫無意義。'
          : 'pre（preprocessing model）埠裡裝的就是「訓練集算出的補值平均、平均 μ、標準差 σ」。Group Models 把前處理和模型綁成一顆，測試集只「套用」不「重算」。上線時醫院進來 1 位新病人，沒辦法算整批平均，照樣能用這顆模型推論。', wrong ? 'bad' : ''));
      } else {
        const ag = arrow(sv, C.accent);
        R(sv, 10, 10, 800, 230, { f: '#fbfaf6', st: C.line2 || '#d3ccbe', rx: 10 }); T(sv, 24, 32, 'Cross Validation（雙擊進入）— 每一折自動重做一次', { fs: 13, w: 700 });
        R(sv, 24, 46, 450, 180, { f: '#fff', st: C.accent, rx: 8, dash: '5 4' }); T(sv, 36, 66, 'Training（K−1 折）', { fs: 12, w: 700, c: C.accent });
        R(sv, 490, 46, 306, 180, { f: '#fff', st: C.blue, rx: 8, dash: '5 4' }); T(sv, 502, 66, 'Testing（第 K 折）', { fs: 12, w: 700, c: C.blue });
        node(sv, 40, 90, 120, '補值＋縮放', '輸出 pre'); node(sv, 180, 90, 120, '預測模型', '如邏輯斯迴歸'); node(sv, 320, 90, 130, 'Group Models', '綁成一顆 mod', { st: C.blue, c: C.blue });
        L(sv, 160, 115, 176, 115, { c: C.accent, w: 2, m: ag }); L(sv, 300, 115, 316, 115, { c: C.accent, w: 2, m: ag });
        node(sv, 510, 90, 130, 'Apply Model', '一鍵套用全鏈', { st: C.blue, c: C.blue }); node(sv, 660, 90, 120, 'Performance', '每折一個分數');
        L(sv, 450, 115, 506, 115, { c: C.blue, w: 2.5, m: ag }); T(sv, 478, 108, 'mod', { a: 'middle', fs: 10.5, w: 700, c: C.blue }); L(sv, 640, 115, 656, 115, { c: C.accent, w: 2, m: ag });
        for (let k = 0; k < 5; k++) { const x = 60 + k * 140; for (let j = 0; j < 5; j++) R(sv, x + j * 22, 172, 20, 16, { f: j === k ? C.blue : C.accent, st: 'none', rx: 2 }); T(sv, x + 54, 205, `第 ${k + 1} 折`, { a: 'middle', fs: 11, c: 'var(--muted)' }); }
        T(sv, 10, 268, '每一折：補值與縮放參數只從藍色以外的 4 份算，再套到藍色那份——零洩漏的黃金標準', { fs: 12, w: 600 });
        out.append(note('交叉驗證把「訓練集算參數、測試集只套用」自動做 K 次。只要前處理放在左側 Training 子流程裡，就不可能偷看到測試折。'));
      }
      out.append(src('對應講義 M1 第 78 頁；實作檔：範例/ML (AI Studio)/M1. 資料工程/M1 醫療版模擬資料/5. 防資料洩漏的正確順序（PART 12）.rmp。'));
    }
    el.append(out); draw();
  })();

  /* ========== P14 課後思考題（講義第 92 頁） ========== */
  (function () {
    const el = $('#w-think1'); if (!el) return;
    const Q = [
      ['你的貫穿主線資料裡，有沒有「偽裝成有效值」的遺失？怎麼找出來？', '接 Statistics 看每個數值欄位的最小值，逐欄問這個值在你的領域裡可能嗎。', '在 Statistics 逐欄看最小值與最大值：血壓 0、身高 0、出生年 1899、費用 0 都可疑。再看「某一個值特別多」——例如體重剛好 0 或 999 的比例突然暴增。找到後先轉成遺失，再回頭判斷遺失機制。'],
      ['如果一個欄位有 40% 缺失，但它是你認為最重要的預測因子，你會怎麼做？', '先判斷遺失機制。若是 MNAR，「有沒有這筆資料」本身可能就是一個有用的特徵。', '不刪欄。先走一遍三個問題：若是 MAR，用其他欄位做模型填補；若是 MNAR，加 is_missing 指示欄，同時用中位數或模型填補數值，並做敏感度分析（換一種填補方式，結論變不變）。所有填補參數只從訓練集算。'],
      ['為什麼決策樹不需要縮放，但 k-NN 需要？', '想想這兩個演算法各自「怎麼比較兩筆資料」——一個比大小，一個算距離。', '決策樹每次只問「這一欄大於某個值嗎」，把欄位乘以 100 不會改變誰大誰小，切點也跟著等比例移動。k-NN 算的是多欄合起來的距離，數值大的欄位（收入、費用）會淹沒數值小的欄位（年齡），所以要先縮放讓各欄等權參與。'],
      ['你的專題如果要做「預測」，哪些欄位是預測當下其實拿不到的？', '把時間軸畫出來，標出預測發生的時間點，然後逐欄檢查取得時間。', '先寫下「預測在什麼時候做」（例如出院前一天早上）。在那之後才產生的一律不能用：出院結帳金額、出院後門診次數、結案註記、最終診斷碼。看到某一欄單獨就讓 Accuracy 接近 100%，先懷疑它是時間洩漏或目標洩漏。']];
    const st = Store.get('m1:think', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      Q.forEach(([q, hint, ans], i) => {
        const k = 'q' + i, ta = h('textarea', { rows: 2, placeholder: '先寫下你的想法（只存在你的瀏覽器）', style: { width: '100%', font: 'inherit', fontSize: '14px', padding: '6px 8px', border: '1px solid var(--line2)', borderRadius: '6px', marginTop: '6px' } });
        ta.value = st[k] || ''; ta.oninput = () => { st[k] = ta.value; Store.set('m1:think', st); ab.disabled = !ta.value.trim() && !st[k + 'a']; ab.classList.toggle('primary', !!ta.value.trim()); };
        const hb = h('button', { class: 'btn sm' }, st[k + 'h'] ? '收起提示' : '看提示'); hb.onclick = () => { st[k + 'h'] = !st[k + 'h']; Store.set('m1:think', st); draw(); };
        const ab = h('button', { class: 'btn sm' + ((st[k] || '').trim() ? ' primary' : ''), disabled: !(st[k] || '').trim() && !st[k + 'a'] }, st[k + 'a'] ? '收起參考思路' : '對照參考思路'); ab.onclick = () => { st[k + 'a'] = !st[k + 'a']; Store.set('m1:think', st); draw(); };
        out.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginBottom: '10px' } },
          h('div', { style: { fontWeight: 700, fontSize: '15px' } }, `Q${i + 1}　${q}`), ta,
          h('div', { class: 'row', style: { marginTop: '6px' } }, hb, ab, h('span', { style: { fontSize: '12.5px', color: 'var(--faint)' } }, '寫了想法才能對照參考思路')),
          st[k + 'h'] ? h('div', { class: 'note warn', style: { fontSize: '14px' } }, '提示：' + hint) : '',
          st[k + 'a'] ? h('div', { class: 'note', style: { fontSize: '14px' } }, h('b', null, '參考思路：'), ans) : ''));
      });
      out.append(src('對應講義 M1 第 92 頁。作業報告的四個必答題見第 89 頁。參考思路不是標準答案。'));
    }
    el.append(out); draw();
  })();
})();
