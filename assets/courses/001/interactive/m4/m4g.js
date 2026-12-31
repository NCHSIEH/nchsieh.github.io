/* M4 第四輪（2026-12-12）：具體化與圖解補強
   w-fptree（p13 FP-Growth 前綴樹一筆一筆長出來，對照 Apriori 掃描次數）、w-cost4（p17 代價敏感的四種實作＋最佳門檻＋加權後要校準） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, S } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const card = (...c) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginTop: '10px' } }, ...c);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null }, sv);
  const box = () => h('div', { class: 'm4g-sv' });
  document.head.append(h('style', null, '.m4g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m4g-sv svg.chart{min-width:680px}}'));
  const fmt = (v, d = 2) => U.fmt(v, d);

  /* ========== P13 FP-Growth：把交易壓成一棵前綴樹（講義第 57 頁） ========== */
  (function () {
    const el = $('#w-fptree'); if (!el) return;
    const TX = [['止痛藥', '胃藥'], ['胃藥', '止痛藥'], ['止痛藥', '胃藥'], ['胃藥', '止痛藥'], ['止痛藥', '胃藥'], ['維他命', '止痛藥', '胃藥'], ['維他命', '降血壓', '胃藥'], ['降血壓', '胃藥'], ['胃藥', '降血壓', '安眠藥'], ['維他命', '降血壓']];
    const MIN = 2, cnt = {}; TX.forEach(t => t.forEach(i => cnt[i] = (cnt[i] || 0) + 1));
    const ORDER = Object.keys(cnt).filter(k => cnt[k] >= MIN).sort((a, b) => cnt[b] - cnt[a]);
    const sortTx = t => t.filter(i => cnt[i] >= MIN).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const COLS = { '胃藥': C.accent, '止痛藥': C.amber, '降血壓': C.blue, '維他命': '#8e44ad' };
    let step = 0; const out = h('div'); // step 0 原始；1 第一次掃描；2..11 插入第 k 筆；12 完成
    function build(k) { const root = { name: 'root', n: 0, ch: [] }; let last = []; for (let t = 0; t < k; t++) { let nd = root; last = []; sortTx(TX[t]).forEach(it => { let c = nd.ch.find(x => x.name === it); if (!c) { c = { name: it, n: 0, ch: [], isNew: true }; nd.ch.push(c); } c.n++; last.push(c); nd = c; }); } return { root, last }; }
    function layout(nd, depth, xs) { if (!nd.ch.length) { nd.x = xs.next++; } else { nd.ch.forEach(c => layout(c, depth + 1, xs)); nd.x = S.mean(nd.ch.map(c => c.x)); } nd.d = depth; }
    function draw() {
      out.innerHTML = '';
      const prev = h('button', { class: 'btn sm', disabled: step === 0 }, '← 上一步'); prev.onclick = () => { step--; draw(); };
      const next = h('button', { class: 'btn sm primary', disabled: step >= 12 }, step === 0 ? '開始：第 1 次掃描 →' : step === 1 ? '第 2 次掃描：逐筆掛上樹 →' : '下一筆 →'); next.onclick = () => { step++; draw(); };
      const all = h('button', { class: 'btn sm', disabled: step >= 12 }, '一次跑完'); all.onclick = () => { step = 12; draw(); };
      out.append(h('div', { class: 'row' }, prev, next, all, h('b', null, step === 0 ? '原始 10 筆處方' : step === 1 ? '第 1 次掃描：算每個品項出現次數、排序、剪掉不頻繁的' : step <= 11 ? `第 2 次掃描：把第 ${step - 1} 筆掛上樹` : '完成：之後都在樹上挖，不必再碰原始資料')));
      const W = 820, H = 380; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      // 左：交易清單
      T(sv, 10, 18, '處方（最低支持度＝出現 2 次）', { fs: 12, w: 700, c: 'var(--muted)' });
      TX.forEach((t, i) => { const y = 28 + i * 33, cur = step >= 2 && step <= 11 && i === step - 2, done = step >= 2 && i < step - 2 || step === 12;
        R(sv, 10, y, 300, 28, { f: cur ? '#fdf0e7' : done ? '#f4faf9' : '#fff', st: cur ? C.amber : C.line, sw: cur ? 2 : 1 }); T(sv, 20, y + 19, `T${i + 1}`, { fs: 11.5, w: 700, c: 'var(--muted)' });
        const items = step >= 1 ? sortTx(t).concat(t.filter(x => cnt[x] < MIN)) : t; let x = 56;
        items.forEach(it => { const bad = cnt[it] < MIN && step >= 1; const w = it.length * 13 + 14; R(sv, x, y + 5, w, 18, { f: bad ? '#fff' : (COLS[it] || C.gray), st: bad ? C.bad : 'none', rx: 9, dash: bad ? '3 2' : null }); T(sv, x + w / 2, y + 18, it, { a: 'middle', fs: 11.5, w: 600, c: bad ? C.bad : '#fff' }); if (bad) L(sv, x + 2, y + 14, x + w - 2, y + 14, { c: C.bad, w: 1.5 }); x += w + 6; }); });
      if (step === 1 || step >= 2) { // 計數
        T(sv, 340, 18, '第 1 次掃描的結果（依次數排序）', { fs: 12, w: 700, c: 'var(--muted)' });
        Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach((k, i) => { const y = 28 + i * 24, ok = cnt[k] >= MIN; T(sv, 400, y + 15, k, { a: 'end', fs: 12, w: 600, c: ok ? 'var(--ink)' : C.bad }); R(sv, 406, y + 4, cnt[k] * 16, 14, { f: ok ? COLS[k] : '#f2c4bd', st: 'none', rx: 3 }); T(sv, 410 + cnt[k] * 16, y + 15, cnt[k] + (ok ? '' : '　< 2，剪掉'), { fs: 11.5, w: 700, c: ok ? 'var(--ink)' : C.bad }); });
      }
      if (step >= 2) {
        const k = Math.min(10, step - 1), { root, last } = build(k);
        const xs = { next: 0 }; layout(root, 0, xs); const nLeaf = Math.max(1, xs.next);
        const ox = 340, ow = 470, oy = 200, dy = 46; const X = v => ox + (nLeaf === 1 ? ow / 2 : 30 + v / (nLeaf - 1) * (ow - 60)), Y = d => oy + d * dy;
        T(sv, ox, oy - 14, 'FP 前綴樹（共用的前綴只存一次）', { fs: 12, w: 700, c: 'var(--muted)' });
        const walk = (nd, f) => { f(nd); nd.ch.forEach(c => walk(c, f)); };
        walk(root, nd => nd.ch.forEach(c => L(sv, X(nd.x), Y(nd.d) + 12, X(c.x), Y(c.d) - 12, { c: last.includes(c) && step <= 11 ? C.amber : C.line2 || '#cdd8e8', w: last.includes(c) && step <= 11 ? 2.5 : 1.5 })));
        walk(root, nd => { const hl = last.includes(nd) && step <= 11; if (nd.name === 'root') { R(sv, X(nd.x) - 26, Y(0) - 12, 52, 24, { f: C.ink, st: C.ink, rx: 12 }); T(sv, X(nd.x), Y(0) + 5, 'root', { a: 'middle', fs: 11.5, w: 700, c: '#fff' }); return; }
          const lab = `${nd.name}:${nd.n}`, w = lab.length * 11 + 14; R(sv, X(nd.x) - w / 2, Y(nd.d) - 12, w, 24, { f: COLS[nd.name], st: hl ? C.ink : 'none', sw: hl ? 2.5 : 0, rx: 12 }); T(sv, X(nd.x), Y(nd.d) + 5, lab, { a: 'middle', fs: 12, w: 700, c: '#fff' }); });
        const nodes = (() => { let c = 0; walk(root, () => c++); return c - 1; })(), items = TX.slice(0, k).reduce((a, t) => a + sortTx(t).length, 0);
        T(sv, ox, 372, `已掛 ${k} 筆、共 ${items} 個品項 → 樹上只有 ${nodes} 個節點`, { fs: 12, w: 700, c: C.accent });
      }
      if (step === 12) out.append(h('div', { class: 'kpi', style: { margin: '8px 0' } }, h('div', null, h('div', { class: 'k' }, 'Apriori 掃資料庫'), h('div', { class: 'v bad' }, '3 次')), h('div', null, h('div', { class: 'k' }, 'FP-Growth 掃資料庫'), h('div', { class: 'v good' }, '2 次')), h('div', null, h('div', { class: 'k' }, '10 筆交易 → 樹'), h('div', { class: 'v' }, '7 個節點'))));
      const msg = step === 0 ? 'FP-Growth 只掃資料庫兩次。先按「開始」做第 1 次掃描。' : step === 1 ? '第 1 次掃描只做一件事：數每個品項出現幾次。安眠藥只出現 1 次（低於 2 次），直接去掉；其餘品項在每筆交易裡都改成「最常見的排前面」。' : step <= 11 ? `第 ${step - 1} 筆照「胃藥 → 止痛藥 → 降血壓 → 維他命」的順序往下走：路徑已存在就把次數 +1，不存在才長出新節點（黑框＝這一筆經過的節點）。` : '十筆交易壓成 7 個節點的樹：「胃藥 → 止痛藥」這段路徑有六筆共用，只存一次。之後找常見組合，都在樹上找。Apriori 每多一層就要重看一次資料；品項或交易很多時，通常用 FP-Growth（AI Studio 內建的就是它）。';
      out.append(note(msg));
      out.append(src('和 PART 05 前一節、講義第 57 頁是同樣 10 筆處方（胃藥 9、止痛藥 6、降血壓藥 4、維他命 3），樹也相同。只有 T9 多放了一個安眠藥，用來示範怎麼去掉太少的品項。Han et al.（2000）。'));
    }
    el.append(out); draw();
  })();

  /* ========== P17 代價敏感的四種實作＋最佳門檻＋加權後要校準（講義第 48 頁） ========== */
  (function () {
    const el = $('#w-cost4'); if (!el) return;
    const M = [
      ['① 調整決策門檻', '先試這個', '模型照常訓練，只把判定門檻從 0.5 改成 p*。', '完全不必重訓；床位或人力吃緊時可以隨時調。', '預測機率必須先校準，否則 p* 對不準。', 'AI Studio：Create／Apply Threshold'],
      ['② 調整類別權重', '一行參數', '訓練時把少數類錯分的懲罰放大 w 倍。', 'sklearn、XGBoost 內建，樹會更重視少數類。', '會把預測機率整體推高（失準），訓練後要再校準。', 'class_weight＝balanced'],
      ['③ 代價矩陣（MetaCost）', '包任何分類器', '直接輸入 2×2 錯誤代價表，演算法依期望代價重標樣本並重訓。', 'AI Studio 內建 MetaCost，直接輸出總代價最小的類別。', '要先和臨床主管把兩種錯誤換算成相對代價。', 'AI Studio：MetaCost'],
      ['④ 資料重抽樣', '與演算法無關', '訓練前過採樣少數類（SMOTE）或欠採樣多數類。', '任何不支援權重的算子都能套用。', '欠採樣丟資料；SMOTE 在高維易造假點，也會扭曲機率。', 'M2-2 PART 07']];
    let cfn = 200, cfp = 3, w = 10, p0 = .05, sel = 0; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, U.slider('漏報一位（FN）的代價', 10, 400, 10, () => cfn, v => cfn = v, draw), U.slider('誤報一次（FP）的代價', 1, 50, 1, () => cfp, v => cfp = v, draw)));
      const ps = cfp / (cfp + cfn);
      const W = 820, H = 150; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const X = U.scale(0, 1, 40, 790); R(sv, 40, 50, 750, 24, { f: '#eef3fa', st: 'none', rx: 4 }); R(sv, X(ps), 50, X(1) - X(ps), 24, { f: 'rgba(192,57,43,.25)', st: 'none', rx: 0 });
      [0, .25, .5, .75, 1].forEach(t => T(sv, X(t), 92, (t * 100) + '%', { a: 'middle', fs: 11, c: 'var(--muted)' }));
      L(sv, X(.5), 40, X(.5), 82, { c: C.gray, dash: '4 3', w: 2 }); T(sv, X(.5), 34, '預設門檻 0.5', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
      L(sv, X(ps), 30, X(ps), 82, { c: C.bad, w: 3 }); T(sv, X(ps) + 6, 22, `p* ＝ ${cfp} ÷ (${cfp} ＋ ${cfn}) ＝ ${fmt(ps * 100, 1)}%`, { fs: 13, w: 700, c: C.bad });
      T(sv, X(ps) + 6, 68, '機率高於這裡就示警', { fs: 11.5, w: 600, c: C.bad });
      T(sv, 40, 122, '推導：判陽性的期望代價 (1−p)·C_FP 小於判陰性的 p·C_FN 時就該判陽性 → 臨界點 p* ＝ C_FP ÷ (C_FP ＋ C_FN)', { fs: 12, c: 'var(--muted)' });
      // 四種方法
      const bar = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' } }); M.forEach((m, i) => { const b = h('button', { class: 'btn' + (i === sel ? ' primary' : '') }, m[0]); b.onclick = () => { sel = i; draw(); }; bar.append(b); }); out.append(bar);
      const m = M[sel];
      out.append(card(h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, m[0]), h('span', { class: 'tag' }, m[1])), h('div', { style: { fontSize: '14.5px', marginTop: '4px' } }, h('b', null, '做法：'), m[2]), h('div', { style: { fontSize: '14.5px', color: C.good } }, h('b', null, '優勢：'), m[3]), h('div', { style: { fontSize: '14.5px', color: C.bad } }, h('b', null, '限制：'), m[4]), h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginTop: '4px' } }, m[5])));
      // 加權推高機率
      out.append(h('div', { style: { fontWeight: 700, margin: '14px 0 4px' } }, '為什麼加了類別權重之後還要校準？'));
      out.append(h('div', { class: 'row' }, U.slider('少數類權重 w', 1, 30, 1, () => w, v => w = v, draw, v => v + ' 倍'), U.slider('病人的真實風險', .01, .3, .01, () => p0, v => p0 = v, draw, v => (v * 100).toFixed(0) + '%')));
      const pw = w * p0 / (w * p0 + 1 - p0);
      const W2 = 820, H2 = 128; const hold2 = box(); const sv2 = svgBox(hold2, W2, H2); out.append(hold2);
      R(sv2, 40, 46, 750, 20, { f: '#eef3fa', st: 'none', rx: 4 });
      [[p0, C.accent, '真實風險 ' + fmt(p0 * 100, 0) + '%', 30], [pw, C.amber, '加權後模型說 ' + fmt(pw * 100, 0) + '%', 92], [ps, C.bad, '最佳門檻 p* ' + fmt(ps * 100, 1) + '%', 118]].forEach(([v, c, t, ty]) => { L(sv2, X(v), 40, X(v), 72, { c, w: 3 }); T(sv2, Math.max(60, X(v)), ty, t, { a: X(v) < 60 ? 'start' : 'middle', fs: 12, w: 700, c }); });
      out.append(note(`漏報代價 ${cfn}、誤報 ${cfp} 時，最佳門檻只有 ${fmt(ps * 100, 1)}%，遠低於預設的 50%。但若訓練時把少數類權重放大 ${w} 倍，真實風險 ${fmt(p0 * 100, 0)}% 的病人會被模型報成 ${fmt(pw * 100, 0)}%——再拿去跟 p* 比，等於把代價算了兩次。落地三步：訓練模型排高低 → 在獨立校準集做 Platt 校準 → 依代價定門檻 p*。`));
      out.append(src('預設代價（漏報 200、誤報 3）取自講義 M4 第 47–48 頁的 1,000 人敗血症預警例。加權後機率依勝算乘以 w 換算。'));
    }
    el.append(out); draw();
  })();
})();
