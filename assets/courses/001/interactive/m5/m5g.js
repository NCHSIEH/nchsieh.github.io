/* M5 第四輪（2026-12-12）：w-width（p06 層數與寬度：參數量護欄）、w-cnnshape（p14 CNN 形狀計算器：長寬折半、通道翻倍） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null }, sv);
  const box = () => h('div', { class: 'm5g-sv' });
  document.head.append(h('style', null, '.m5g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m5g-sv svg.chart{min-width:680px}}'));
  const n0 = v => Math.round(v).toLocaleString('en-US');

  /* ========== P06 層數與寬度：參數量不能超過樣本數（講義第 19 頁） ========== */
  (function () {
    const el = $('#w-width'); if (!el) return;
    const PRE = { h2o: ['H2O 預設 [200, 200]', [200, 200]], small: ['務實縮小 [8, 4]', [8, 4]], mid: ['起手式 [32, 16]', [32, 16]], wide: ['全設超寬 [500, 500]', [500, 500]], deep: ['疊太深 [64, 64, 64, 64, 64]', [64, 64, 64, 64, 64]] };
    let key = 'h2o', nIn = 10, nOut = 2, N = 512; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg(Object.entries(PRE).map(([k, v]) => [k, v[0]]), () => key, v => key = v, draw)));
      out.append(h('div', { class: 'row', style: { marginTop: '6px' } }, U.slider('訓練樣本數 N', 100, 20000, 100, () => N, v => N = v, draw, v => n0(v)), U.slider('輸入特徵數', 4, 60, 1, () => nIn, v => nIn = v, draw)));
      const hid = PRE[key][1], dims = [nIn, ...hid, nOut];
      const layers = []; for (let i = 0; i < dims.length - 1; i++) layers.push({ a: dims[i], b: dims[i + 1], p: dims[i] * dims[i + 1] + dims[i + 1] });
      const tot = layers.reduce((a, l) => a + l.p, 0), ratio = tot / N;
      const W = 820, H = 250; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const maxD = Math.max(...dims), x0 = 30, gap = (W - 290) / (dims.length - 1);
      dims.forEach((d, i) => { const hh = 16 + 130 * Math.sqrt(d / Math.max(200, maxD)); const x = x0 + i * gap; R(sv, x, 125 - hh / 2, 34, hh, { f: i === 0 ? C.blue : i === dims.length - 1 ? C.amber : C.accent, st: 'none', rx: 4 }); T(sv, x + 17, 218, d, { a: 'middle', fs: 12.5, w: 700 }); T(sv, x + 17, 236, i === 0 ? '輸入' : i === dims.length - 1 ? '輸出' : `隱藏 ${i}`, { a: 'middle', fs: 11, c: 'var(--muted)' });
        if (i < dims.length - 1) { const l = layers[i]; T(sv, x + 17 + gap / 2, 40, n0(l.p), { a: 'middle', fs: 11.5, w: 700, c: C.accent }); T(sv, x + 17 + gap / 2, 54, `${l.a}×${l.b}+${l.b}`, { a: 'middle', fs: 10, c: 'var(--muted)' }); } });
      const rx = W - 200; T(sv, rx, 40, '總參數', { fs: 12, c: 'var(--muted)' }); T(sv, rx, 66, n0(tot), { fs: 22, w: 700, c: ratio > .5 ? C.bad : C.good });
      T(sv, rx, 100, '樣本數 N', { fs: 12, c: 'var(--muted)' }); T(sv, rx, 122, n0(N), { fs: 18, w: 700 });
      T(sv, rx, 156, '參數 ÷ 樣本', { fs: 12, c: 'var(--muted)' }); T(sv, rx, 182, ratio >= 1 ? ratio.toFixed(1) + ' 倍' : '1/' + (1 / ratio).toFixed(1), { fs: 18, w: 700, c: ratio > .5 ? C.bad : C.good });
      T(sv, rx, 206, ratio > .5 ? '✗ 超過護欄（N 的 1/2）' : '✓ 在護欄內', { fs: 12.5, w: 700, c: ratio > .5 ? C.bad : C.good });
      const msg = ratio > 1 ? `總參數 ${n0(tot)} 是樣本數的 ${ratio.toFixed(0)} 倍——沒有極強的 Dropout／L2，網路會淪為「查表死背機」，驗證 Loss 很快反彈。H2O 的 [200, 200] 是為百萬筆資料設計的預設值，跑幾百筆醫療資料時請手動改小。` : ratio > .5 ? `總參數 ${n0(tot)}，超過樣本數的一半。先縮小網路，或固定 [64, 32] 再加 Dropout 0.2–0.3 與早停。` : `總參數 ${n0(tot)}，低於樣本數的一半。表格資料 2–3 層、漏斗型遞減（例如 32 → 16）就夠；先確認能收斂，欠擬合再加寬。`;
      out.append(note(msg + (hid.length > 3 ? ' 另外，表格資料超過 3 層幾乎不會更準，反而容易梯度消失。' : '')));
      out.append(src('預設數字對應講義 M5 第 19 頁的乳癌 WDBC 例（訓練集約 512 筆、10 個特徵、2 類輸出：[200, 200] 共 42,802 個參數，[8, 4] 共 134 個）。全連接層參數＝輸入×輸出＋偏置。'));
    }
    el.append(out); draw();
  })();

  /* ========== P14 CNN 形狀計算器（講義第 38 頁） ========== */
  (function () {
    const el = $('#w-cnnshape'); if (!el) return;
    const OPS = { c32: ['卷積 3×3、32 個', { t: 'conv', k: 3, f: 32 }], c64: ['卷積 3×3、64 個', { t: 'conv', k: 3, f: 64 }], c128: ['卷積 3×3、128 個', { t: 'conv', k: 3, f: 128 }], pool: ['最大池化 2×2', { t: 'pool' }], c5: ['卷積 5×5、64 個', { t: 'conv', k: 5, f: 64 }], s2: ['卷積 3×3、64 個、步幅 2', { t: 'conv', k: 3, f: 64, s: 2 }] };
    let stack = ['c64', 'pool', 'c128', 'pool'], pad = 'same', inW = 224; const out = h('div');
    function shapes() { let W = inW, Cn = 3; const rows = [{ name: '輸入影像', W, C: Cn, p: 0 }];
      stack.forEach(k => { const o = OPS[k][1]; if (o.t === 'conv') { const P = pad === 'same' ? (o.k - 1) / 2 : 0, S = o.s || 1; const nw = Math.floor((W - o.k + 2 * P) / S) + 1; const p = (o.k * o.k * Cn + 1) * o.f; rows.push({ name: OPS[k][0], W: nw, C: o.f, p, f: `⌊(${W} − ${o.k} + 2×${P}) / ${S}⌋ + 1 = ${nw}` }); W = nw; Cn = o.f; } else { const nw = Math.floor((W - 2) / 2) + 1; rows.push({ name: OPS[k][0], W: nw, C: Cn, p: 0, f: `⌊(${W} − 2) / 2⌋ + 1 = ${nw}` }); W = nw; } });
      return rows; }
    function draw() {
      out.innerHTML = '';
      const add = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }, h('span', { style: { fontSize: '13.5px', color: 'var(--muted)', alignSelf: 'center' } }, '加一層：'));
      Object.entries(OPS).forEach(([k, v]) => { const b = h('button', { class: 'btn sm', disabled: stack.length >= 8 }, '＋ ' + v[0]); b.onclick = () => { stack.push(k); draw(); }; add.append(b); });
      const undo = h('button', { class: 'btn sm', disabled: !stack.length }, '↶ 拿掉最後一層'); undo.onclick = () => { stack.pop(); draw(); };
      const reset = h('button', { class: 'btn sm' }, 'VGG 式範例'); reset.onclick = () => { stack = ['c64', 'c64', 'pool', 'c128', 'c128', 'pool']; draw(); };
      out.append(add, h('div', { class: 'row', style: { marginTop: '6px' } }, undo, reset, h('span', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, 'Padding：'), seg([['same', 'Same（補一圈 0）'], ['valid', 'Valid（不補）']], () => pad, v => pad = v, draw), seg([['224', '224×224 眼底圖'], ['28', '28×28 手寫數字']], () => String(inW), v => inW = +v, draw)));
      const rows = shapes(); const W = 820, H = 300; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      const n = rows.length, gap = Math.min(110, (W - 40) / n);
      rows.forEach((r, i) => { const side = 16 + 90 * Math.sqrt(r.W / inW), depth = 6 + 40 * Math.log2(1 + r.C / 3) / Math.log2(1 + 512 / 3); const x = 20 + i * gap, y = 140 - side / 2;
        const col = i === 0 ? C.blue : /池化/.test(r.name) ? C.amber : C.accent;
        s('path', { d: `M${x},${y} l${depth},${-depth * .6} l${side * .6},0 l0,${side} l${-depth},${depth * .6} z`, fill: col, opacity: .35 }, sv);
        R(sv, x, y, side * .6, side, { f: col, st: 'none', rx: 2 });
        T(sv, x + side * .3, 225, `${r.W}×${r.W}×${r.C}`, { a: 'middle', fs: 11.5, w: 700 });
        T(sv, x + side * .3, 242, r.name.replace('卷積 ', '').replace('、', ' '), { a: 'middle', fs: 9.5, c: 'var(--muted)' });
        if (r.p) T(sv, x + side * .3, 258, n0(r.p) + ' 參數', { a: 'middle', fs: 10, c: C.accent }); else if (i) T(sv, x + side * .3, 258, '0 參數', { a: 'middle', fs: 10, c: C.amber }); });
      T(sv, 20, 22, '公式：輸出邊長 O ＝ ⌊(W − K + 2P) / S⌋ ＋ 1　｜　卷積層參數 ＝ (K × K × C_in ＋ 1) × C_out（跟影像長寬無關）', { fs: 12, w: 600 });
      const last = rows[rows.length - 1], conv = rows.filter(r => r.p).reduce((a, r) => a + r.p, 0), flat = last.W * last.W * last.C;
      const tb = h('table', { class: 'dt', style: { marginTop: '6px' } }, h('tr', null, ['層', '輸出形狀', '怎麼算', '參數'].map(c => h('th', null, c))), rows.slice(1).map(r => h('tr', null, h('td', null, r.name), h('td', { class: 'num' }, `${r.W}×${r.W}×${r.C}`), h('td', { style: { fontFamily: 'var(--mono)', fontSize: '12.5px' } }, r.f), h('td', { class: 'num' }, n0(r.p)))));
      out.append(h('div', { class: 'tscroll' }, tb));
      const bad = rows.some(r => r.W < 1);
      out.append(note(bad ? '長寬已經縮到 0 以下——Valid（不補零）加上太多池化，影像會被吃光，接全連接層時就報錯。' : `卷積層合計 ${n0(conv)} 個參數，最後特徵圖 ${last.W}×${last.W}×${last.C}，攤平後是 ${n0(flat)} 維。口訣：卷積配 Same padding「保持長寬、加深通道」，2×2 池化「長寬折半」，池化層 0 個可學參數。${pad === 'valid' ? '切到 Valid 後每過一層 3×3 卷積，邊長少 2。' : ''}`, bad ? 'bad' : ''));
      out.append(src('對應講義 M5 第 38 頁：224×224×3 經 64 個 3×3 濾鏡（P=1、S=1）→ 224×224×64，參數 1,792；再經 2×2 MaxPool → 112×112×64。'));
    }
    el.append(out); draw();
  })();
})();
