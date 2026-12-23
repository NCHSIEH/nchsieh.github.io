/* M5 互動頁 B：PART 13–22（CNN、架構、遷移學習、何時不該用、醫學影像、自動化、作業） */
(function () {
  'use strict';
  const { h, $, S, C, rng, randn, seg, slider, check, lc, Store } = U;
  const { cap, row, lbl, nt, ttl, kpi } = window.M5;
  const dl = (name, csv) => { const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const tbl = (head, rows) => h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, head.map(c => h('th', null, c))), rows.map(r => h('tr', null, r.map((v, j) => v instanceof Node ? h('td', null, v) : h('td', { class: typeof v === 'number' ? 'num' : '', style: { fontWeight: j ? 400 : 600 } }, v))))));
  const fmtN = n => n.toLocaleString();

  // ================= P13 卷積 =================
  (function () {
    const IMG = { v: () => Array.from({ length: 5 }, () => [10, 10, 10, 0, 0]), hz: () => [[10, 10, 10, 10, 10], [10, 10, 10, 10, 10], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], d: () => Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => j <= i ? 10 : 0)) };
    const KER = { v: ['垂直邊緣', [[1, 0, -1], [1, 0, -1], [1, 0, -1]]], h: ['水平邊緣', [[1, 1, 1], [0, 0, 0], [-1, -1, -1]]], blur: ['模糊（平均）', [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map(r => r.map(v => v / 9))], sharp: ['銳化', [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]] };
    let im = 'v', X = IMG.v(), k = 'v', pad = 0, st = 1, sel = [0, 0]; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const K = KER[k][1], N = 5 + 2 * pad, P = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => { const a = i - pad, b = j - pad; return a >= 0 && a < 5 && b >= 0 && b < 5 ? X[a][b] : 0; })), O = Math.floor((5 - 3 + 2 * pad) / st) + 1;
      const Y = Array.from({ length: O }, (_, i) => Array.from({ length: O }, (_, j) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += P[i * st + a][j * st + b] * K[a][b]; return s; }));
      if (sel[0] >= O || sel[1] >= O) sel = [0, 0]; const [si, sj] = sel, r0 = si * st, c0 = sj * st;
      const cellS = { width: '38px', height: '38px', textAlign: 'center', fontFamily: 'var(--mono)', fontSize: '13px', border: '1px solid var(--line)' };
      const tin = h('table', { style: { borderCollapse: 'collapse' } }, P.map((rw, i) => h('tr', null, rw.map((v, j) => { const inWin = i >= r0 && i < r0 + 3 && j >= c0 && j < c0 + 3, isPad = i < pad || j < pad || i >= 5 + pad || j >= 5 + pad; const td = h('td', { style: { ...cellS, background: isPad ? '#f3f1ec' : v ? '#e7e2d6' : '#3c4652', color: isPad ? '#b0aaa0' : v ? 'var(--ink)' : '#fff', outline: inWin ? '3px solid ' + C.bad : '', outlineOffset: '-2px', cursor: isPad ? 'default' : 'pointer' } }, String(+v.toFixed(2))); if (!isPad) td.onclick = () => { X[i - pad][j - pad] = X[i - pad][j - pad] ? 0 : 10; draw(); }; return td; }))));
      const tk = h('table', { style: { borderCollapse: 'collapse' } }, K.map(rw => h('tr', null, rw.map(v => h('td', { style: { ...cellS, background: v > 0 ? '#d7ece9' : v < 0 ? '#f6dcd7' : '#fff', fontWeight: 700 } }, String(+v.toFixed(2)))))));
      const mx = Math.max(1, ...Y.flat().map(Math.abs)), to = h('table', { style: { borderCollapse: 'collapse' } }, Y.map((rw, i) => h('tr', null, rw.map((v, j) => { const td = h('td', { style: { ...cellS, background: v >= 0 ? `rgba(13,107,103,${Math.abs(v) / mx * .75})` : `rgba(192,57,43,${Math.abs(v) / mx * .75})`, color: Math.abs(v) / mx > .5 ? '#fff' : 'var(--ink)', outline: i === si && j === sj ? '3px solid ' + C.bad : '', outlineOffset: '-2px', cursor: 'pointer', fontWeight: 700 } }, String(+v.toFixed(1))); td.onclick = () => { sel = [i, j]; draw(); }; return td; }))));
      const terms = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) terms.push(`${+P[r0 + a][c0 + b].toFixed(2)}×${+K[a][b].toFixed(2)}`);
      const box = (t, el) => h('div', { style: { textAlign: 'center' } }, h('div', { style: { fontSize: '13px', fontWeight: 700, marginBottom: '4px' } }, t), h('div', { style: { display: 'inline-block' } }, el));
      out.append(h('div', { style: { display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' } }, box(`輸入 ${N}×${N}${pad ? '（含補零）' : ''}`, tin), h('div', { style: { fontSize: '22px' } }, '×'), box(`卷積核：${KER[k][0]}`, tk), h('div', { style: { fontSize: '22px' } }, '='), box(`輸出特徵圖 ${O}×${O}`, to)),
        h('div', { class: 'note', style: { fontFamily: 'var(--mono)', fontSize: '13px' } }, `第 (${si + 1}, ${sj + 1}) 格 = ${terms.join(' + ')} = ${+Y[si][sj].toFixed(2)}`),
        kpi(['輸出尺寸公式', `(5 − 3 + 2×${pad}) / ${st} + 1 = ${O}`]), nt(k === 'v' && Y.flat().some(v => v) ? '左右亮度相同的地方輸出 0，碰到亮暗交界就變大。點左上角那格（紅框）是 0，點中間那格是 30，和講義第 36 頁一樣。把影像換成「上亮下暗」，垂直邊緣核就沒有反應了。' : '補零 1 圈、步幅 1，大小不變；步幅 2，邊長約減半。真正的 CNN 不用手寫卷積核，數值是訓練學出來的。')); }
    ctl.append(row(lbl('輸入影像'), seg([['v', '左亮右暗（講義）'], ['hz', '上亮下暗'], ['d', '對角']], () => im, v => { im = v; X = IMG[v](); }, draw), lbl('卷積核'), seg(Object.entries(KER).map(([kk, v]) => [kk, v[0]]), () => k, v => k = v, draw)), row(lbl('padding'), seg([[0, '0'], [1, '1（same）']], () => pad, v => pad = v, draw), lbl('stride'), seg([[1, '1'], [2, '2']], () => st, v => st = v, draw)));
    $('#w-conv').append(ctl, out); draw();
  })();

  // ================= P14 池化、CNN 流程 =================
  (function () {
    const M0 = [[12, 20, 30, 0], [8, 12, 2, 0], [34, 70, 37, 4], [112, 100, 25, 12]]; let mode = 'max', shift = false; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const M = shift ? M0.map(r => [0, ...r.slice(0, 3)]) : M0, Q = [[0, 0], [0, 2], [2, 0], [2, 2]].map(([a, b]) => { const v = [M[a][b], M[a][b + 1], M[a + 1][b], M[a + 1][b + 1]]; return mode === 'max' ? Math.max(...v) : S.mean(v); });
      const QC = ['#d7ece9', '#f6e3c8', '#dde7f5', '#ece0f7'], cs = { width: '44px', height: '40px', textAlign: 'center', fontFamily: 'var(--mono)', border: '2px solid #fff' };
      const t1 = h('table', { style: { borderCollapse: 'collapse' } }, M.map((r, i) => h('tr', null, r.map((v, j) => { const q = (i >= 2 ? 2 : 0) + (j >= 2 ? 1 : 0), blk = [M[i - i % 2][j - j % 2], M[i - i % 2][j - j % 2 + 1], M[i - i % 2 + 1][j - j % 2], M[i - i % 2 + 1][j - j % 2 + 1]], isMax = mode === 'max' && v === Math.max(...blk); return h('td', { style: { ...cs, background: QC[q], fontWeight: isMax ? 800 : 400, textDecoration: isMax ? 'underline' : 'none' } }, v); }))));
      const t2 = h('table', { style: { borderCollapse: 'collapse' } }, [0, 1].map(i => h('tr', null, [0, 1].map(j => h('td', { style: { ...cs, width: '64px', height: '56px', background: QC[i * 2 + j], fontWeight: 800, fontSize: '16px' } }, +Q[i * 2 + j].toFixed(1))))));
      out.append(h('div', { style: { display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' } }, h('div', null, ttl(`特徵圖 4×4${shift ? '（整張右移一格）' : ''}`), t1), h('div', { style: { fontSize: '20px' } }, `→ ${mode === 'max' ? '取每區塊最大值' : '取每區塊平均'} →`), h('div', null, ttl('2×2'), t2)),
        nt(shift ? (mode === 'max' ? '整張右移一格後，最大池化有兩格不變（右上 30、左下 112），另外兩格變了（20→12、37→100）。所以只能說「比較耐得住小幅移動」，不是完全不變。' : '同樣右移一格，平均池化的四格全都變了（13、8、79、19.5 → 5、16、36.5、58）。') : '最大池化留下最強的反應，影像分類最常用；平均池化比較平滑，常放在網路最後面。池化沒有參數要學。醫學影像要小心：病灶的精確位置很重要時，池化太多次會把位置資訊丟掉。', shift && mode === 'max' ? '' : '')); }
    ctl.append(row(seg([['max', '最大池化'], ['avg', '平均池化']], () => mode, v => mode = v, draw), check('把輸入右移一格（平移）', () => shift, v => shift = v, draw)));
    $('#w-pool').append(ctl, out); draw();
  })();
  (function () {
    let f1 = 32, f2 = 64, k = 3, pad = 'valid', d = 0; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const p = pad === 'same' ? (k - 1) / 2 : 0, c1 = 28 - k + 2 * p + 1, p1 = Math.floor(c1 / 2), c2 = p1 - k + 2 * p + 1, p2 = Math.floor(c2 / 2), flat = p2 * p2 * f2;
      const L = [['輸入影像', `28×28×1`, 0, '灰階手寫數字'], [`卷積 ${k}×${k} ×${f1} ＋ ReLU`, `${c1}×${c1}×${f1}`, (k * k * 1 + 1) * f1, '淺層：邊緣、線條'], ['最大池化 2×2', `${p1}×${p1}×${f1}`, 0, '尺寸減半'], [`卷積 ${k}×${k} ×${f2} ＋ ReLU`, `${c2}×${c2}×${f2}`, (k * k * f1 + 1) * f2, '中層：紋理、形狀'], ['最大池化 2×2', `${p2}×${p2}×${f2}`, 0, '再減半'], ['展平 Flatten', String(flat), 0, '攤成一維'], ...(d ? [[`全連接 ${d} ＋ ReLU`, String(d), (flat + 1) * d, '整合特徵']] : []), ['全連接 10 ＋ Softmax', '10 類', ((d || flat) + 1) * 10, '輸出 0–9']];
      const tot = S.sum(L.map(l => l[2])), fc = 784 * 128 + 128 * 10;
      out.append(tbl(['層', '輸出尺寸', '參數量', '這一層在做什麼'], L.map(([a, b, c, e]) => [a, b, c ? fmtN(c) : '—', e])), kpi(['CNN 總參數', fmtN(tot)], ['對照：784 → 128 → 10 全連接', fmtN(fc)], ['影像 224×224×3 接 1000 神經元（第一層）', fmtN(224 * 224 * 3 * 1000), 'bad']),
        nt(`空間尺寸逐步縮小（28 → ${c1} → ${p1} → ${c2} → ${p2}），通道數逐步增加（1 → ${f1} → ${f2}）：位置資訊逐步換成語意資訊。${d ? '' : '講義的設定（32、64、3×3、不補零、無中間全連接層）展平後是 1,600 維，總參數 34,826。'}卷積層靠權重共享，參數量遠少於把影像展平直接接全連接。注意參數大多集中在最後的全連接層——VGG 之後的架構改用全域平均池化，省下的就是這一段。`)); }
    ctl.append(row(lbl('第 1 層卷積核數'), seg([[8, '8'], [16, '16'], [32, '32'], [64, '64']], () => f1, v => f1 = v, draw), lbl('第 2 層'), seg([[16, '16'], [32, '32'], [64, '64'], [128, '128']], () => f2, v => f2 = v, draw)), row(lbl('卷積核'), seg([[3, '3×3'], [5, '5×5']], () => k, v => k = v, draw), lbl('padding'), seg([['valid', '不補零'], ['same', 'same']], () => pad, v => pad = v, draw), lbl('中間全連接層'), seg([[0, '無'], [128, '128']], () => d, v => d = v, draw)));
    $('#w-flow').append(ctl, out); draw();
  })();

  // ================= P15 參數量 =================
  (function () {
    let Cn = 64; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const s = Math.max(1, Math.round(Cn / 8)), e = Cn / 2;
      const P = [['VGG：等效 5×5', '一個 5×5', 25 * Cn * Cn, '兩個 3×3 堆疊', 18 * Cn * Cn, '每層之間都有 ReLU：非線性多一倍'], ['VGG：等效 7×7', '一個 7×7', 49 * Cn * Cn, '三個 3×3 堆疊', 27 * Cn * Cn, '感受野相同、參數更少'], ['SqueezeNet：Fire Module', '一般 3×3 卷積', 9 * Cn * Cn, `1×1 壓到 ${s} → 1×1 與 3×3 各展開 ${e}`, Cn * s + s * e + 9 * s * e, '先用 1×1 把通道壓下來，再展開'], ['Xception：深度可分離卷積', '標準 3×3 卷積', 9 * Cn * Cn, '逐通道 3×3 ＋ 1×1 混合', 9 * Cn + Cn * Cn, '空間關聯與通道關聯分開處理（MobileNet 也採用）']];
      const g = h('div', { class: 'grid2' }); P.forEach(([t, a, va, b, vb, why]) => { const red = 1 - vb / va, bx = h('div'), sv = U.svgBox(bx, 360, 86), x = U.scale(0, va, 120, 350);
        [[a, va, '#9aa3ad'], [b, vb, C.accent]].forEach(([n, v, c], i) => { U.s('text', { x: 114, y: 26 + i * 34, 'text-anchor': 'end', text: n.length > 12 ? n.slice(0, 12) + '…' : n, style: 'font-size:11px' }, sv); U.s('rect', { x: 120, y: 12 + i * 34, width: Math.max(2, x(v) - 120), height: 22, fill: c, rx: 3 }, sv); U.s('text', { x: Math.min(x(v) + 4, 300), y: 28 + i * 34, text: fmtN(v), style: `font-size:11px;font-weight:700;fill:${v / va > .8 ? '#fff' : '#1c2430'}`, dx: v / va > .8 ? -60 : 0 }, sv); });
        g.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px', background: '#fff' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, ttl(t), h('span', { class: 'tag good' }, `少 ${(red * 100).toFixed(1)}%`)), cap(bx, 380), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)' } }, b + '。' + why))); });
      out.append(g, nt(`通道數 C = ${Cn}（不含偏差）。講義的數字：C = 64 時 5×5 為 102,400、兩個 3×3 為 73,728；Fire Module 在 C = 128 時為 12,288（vs 147,456）；深度可分離卷積在 C = 256 時為 67,840（vs 589,824）。為什麼在意參數量：模型要放進手機、平板或床邊裝置時，檔案大小和速度都有上限；VGG16 有 528 MB。`)); }
    ctl.append(row(lbl('通道數 C'), seg([[64, '64'], [128, '128'], [256, '256'], [512, '512']], () => Cn, v => Cn = v, draw)));
    $('#w-params').append(ctl, out); draw();
  })();
  (function () {
    const Z = [['SimpleCNN', .55, 2, '教學、第一個基準', '—'], ['SqueezeNet', 1.2, 5, '小裝置、手機', '57.5%'], ['Xception', 22.9, 88, '效率與準確率兼顧', '79.0%'], ['ResNet50', 25.6, 98, '遷移學習的常用起點', '74.9%'], ['VGG16', 138, 528, '學架構觀念', '71.3%'], ['VGG19', 144, 549, '比 VGG16 更大', '71.3%']];
    const b = h('div'), sv = U.svgBox(b, 640, 230), x = U.scale(Math.log10(.5), Math.log10(800), 110, 560);
    [1, 10, 100, 600].forEach(t => { U.s('line', { x1: x(Math.log10(t)), x2: x(Math.log10(t)), y1: 8, y2: 200, class: 'grid' }, sv); U.s('text', { x: x(Math.log10(t)), y: 218, 'text-anchor': 'middle', text: t + ' MB' }, sv); });
    Z.forEach(([n, p, mb], i) => { const y = 22 + i * 31; U.s('text', { x: 104, y: y + 4, 'text-anchor': 'end', text: n, style: 'font-weight:600' }, sv); U.s('rect', { x: 110, y: y - 9, width: x(Math.log10(mb)) - 110, height: 18, fill: n === 'ResNet50' ? C.accent : n === 'SqueezeNet' ? C.blue : n === 'SimpleCNN' ? C.amber : '#b0b7be', rx: 3 }, sv); U.s('text', { x: x(Math.log10(mb)) + 5, y: y + 4, text: `${mb < 1 ? '< 1' : mb} MB · ${p}M 參數`, style: 'font-size:11px' }, sv); });
    $('#w-zoo').append(cap(b, 660), tbl(['模型', '參數量', '檔案', 'ImageNet Top-1', '適合的用途'], Z.map(([n, p, mb, u, t1]) => [n, p + 'M', (mb < 1 ? '< 1' : mb) + ' MB', t1, u])), nt('課程建議的實驗順序：① SimpleCNN 建立基準線 → ② ResNet50 遷移學習 → ③ 有部署限制時才考慮 SqueezeNet。公平比較：同一份資料、同樣的訓練輪數與資料增強，只換架構。選型三問：資料域接近嗎？資料量夠嗎？要部署在哪裡？Top-1 出自 Keras 官方表，SqueezeNet 為原論文數字；在你的資料上，名次可能不同。同樣是 VGG16，用不同圖片訓練，學到的東西就不同，所以也要看權重的來源。'));
  })();

  // ================= P16 ResNet =================
  (function () {
    let D = 30, seed = 1; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const r = rng(seed), plain = [0], res = [0]; for (let l = 1; l < D; l++) { const a = .45 + .5 * r(), f = (r() - .5) * .4; plain.push(plain[l - 1] + Math.log10(a)); res.push(res[l - 1] + Math.log10(1 + f * .5)); }
      const Ls = Array.from({ length: D }, (_, i) => D - i), b = h('div');
      lc(b, [{ pts: plain.map((v, i) => [D - i, v]), color: C.bad, w: 2.4 }, { pts: res.map((v, i) => [D - i, v]), color: C.accent, w: 2.4 }], { w: 480, h: 250, xmin: 1, xmax: D, ymin: Math.min(-1, Math.floor(Math.min(...plain))), ymax: 1, yfmt: t => '10^' + Math.round(t), xl: '第幾層（右＝靠近輸出，左＝第 1 層）', yl: '傳回來的梯度（相對大小）', legend: [['一般深層網路', C.bad], ['殘差網路 x + F(x)', C.accent]], legW: 140 });
      const g1 = 10 ** plain[D - 1];
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(b, 500), h('div', null, kpi(['一般網路：第 1 層剩', g1 < 1e-3 ? g1.toExponential(1) : g1.toFixed(3), g1 < .01 ? 'bad' : ''], ['殘差網路：第 1 層剩', (10 ** res[D - 1]).toFixed(2), 'good']),
        nt(`一般網路每往回一層，梯度乘上一個小於 1 的數；${D} 層後，前面幾層就很難學。殘差塊多了一條捷徑，梯度是 1 + F′(x)，不會一直變小。另一個好處：兩層只要學「差多少」，不必改時，F(x) 學成 0 就好。`), h('p', { class: 'ai' }, '示意模擬：每層的局部梯度為隨機值，用來說明捷徑對梯度的好處。實測：ImageNet Top-1 錯誤率，一般網路 18 層 27.94%、34 層 28.54%，變深反而變差；ResNet 18 層 27.88%、34 層 25.03%（He et al., 2016，表 2，講義第 50 頁）。原論文的一般網路已用批次正規化，梯度並沒有消失，所以這種「退化」不能只用梯度消失來解釋。')))); }
    ctl.append(row(slider('網路深度（層）', 5, 100, 1, () => D, v => D = v, draw), h('button', { class: 'btn sm', onclick: () => { seed++; draw(); } }, '重抽隨機值')));
    $('#w-res').append(ctl, out); draw();
  })();
  $('#w-evo').append(tbl(['年代', '架構', '核心創新', '解決的問題', '留下的問題'], [['2012', 'AlexNet', 'GPU 訓練深層 CNN＋ReLU＋Dropout', '證明深的 CNN 行得通', '卷積核大小沒有規則'], ['2014', 'VGG', '只用 3×3，一層一層往上疊', '規則簡單、好擴充', '全連接層太大，再深就難訓練'], ['2015', 'ResNet', '加捷徑：y = F(x) + x', '上百層也訓練得起來', '運算量仍然不小'], ['2016', 'SqueezeNet', 'Fire Module（1×1 壓縮）', '參數約為 AlexNet 的 1/50', '準確率不高'], ['2017', 'Xception', '深度可分離卷積', '同樣參數下準確率更好', '速度與準確率要取捨'], ['2020+', 'Vision Transformer', '影像切塊當序列，用注意力', '資料很多時表現好', '從頭訓練需要大量影像']]), nt('醫院專題的影像通常不多，先微調預訓練的 CNN。新的架構不一定適合你的資料。'));

  // ================= P17 遷移學習 =================
  (function () {
    const NS = [100, 300, 1000, 3000, 10000, 30000, 100000]; let ni = 2, sim = 'mid'; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const n = NS[ni]; let k, name, time, why;
      if (n < 1000) { k = 4; name = '① 特徵抽取'; time = '分鐘級'; why = '資料很少：凍結全部卷積層，只訓練最後的分類層。'; }
      else if (n < 10000 || sim !== 'far') { k = sim === 'near' ? 3 : 2; name = '② 部分微調'; time = '小時級'; why = sim === 'near' ? '領域相近：凍結大部分，只解凍最深一層＋分類層。' : '最常用的折衷：凍結淺層（通用的邊緣偵測器），解凍深層＋分類層。'; }
      else { k = 0; name = '③ 全部微調'; time = '小時～天'; why = '資料充足且領域差異大：全部解凍，用小學習率重訓。'; }
      const layers = ['卷積層 1（淺）：邊緣、線條', '卷積層 2', '卷積層 3', '卷積層 4（深）：物件部件', '分類層（新）'];
      const dia = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '360px' } }, layers.map((t, i) => { const fr = i < k; return h('div', { style: { padding: '9px 12px', borderRadius: '8px', background: fr ? '#e9e6df' : i === 4 ? C.bad : C.accent, color: fr ? 'var(--muted)' : '#fff', fontSize: '13.5px', display: 'flex', justifyContent: 'space-between' } }, h('span', null, t), h('b', null, fr ? '🔒 凍結' : '訓練')); }));
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, dia, h('div', null, kpi(['建議策略', name, 'good'], ['訓練時間', time]), nt(why), nt(`兩步驟：先鎖住其他層，用 10⁻³ 練新的分類層；再解凍後面幾層，學習率縮小到 10⁻⁴–10⁻⁵。太大會把原本學好的權重沖掉，叫做災難性遺忘。輸入也要對齊：灰階複製成 3 通道，縮放到 0–1，再用原模型的平均與標準差做標準化。`, 'warn')))); }
    ctl.append(row(slider('影像張數', 0, NS.length - 1, 1, () => ni, v => ni = v, draw, v => NS[v].toLocaleString() + ' 張'), lbl('與預訓練資料（ImageNet）的相似度'), seg([['near', '相近'], ['mid', '中等'], ['far', '差異大']], () => sim, v => sim = v, draw)));
    $('#w-tl').append(ctl, out, h('p', { class: 'ai' }, '預訓練來源：ImageNet（自然影像）泛化性較好，是通用起點；資料極少時醫學影像專用預訓練常較佳，資料多時差距縮小（RadImageNet，Mei et al., 2022）。')); draw();
  })();

  // ================= P18 何時不該用 =================
  (function () {
    const Q = [['① 資料型態', '是影像、語音、波形或長文本嗎？', '不是 → 先用樹模型（M4）。中型表格資料上，樹模型多半領先（Grinsztajn et al., 2022）；TabPFN 在一萬筆以內的小表格也很有競爭力。'], ['② 資料量', '從零訓練：有上萬筆嗎？遷移學習：有幾百到幾千筆嗎？', '不夠 → 先用預訓練模型抽特徵，或先收資料。'], ['③ 可解釋性', '說不清楚判斷理由，也能接受嗎？', '不能 → 改用看得懂的模型，或加上人工覆核。'], ['④ 算力與維運', '有 GPU、也有人長期維護嗎？', '沒有 → 先別開始。沒人維護的模型會慢慢失準。']];
    const A = [null, null, null, null]; const out = h('div');
    function draw() { out.innerHTML = ''; let stop = -1; for (let i = 0; i < 4; i++) { if (A[i] === false) { stop = i; break; } if (A[i] == null) break; }
      Q.forEach(([t, q, no], i) => { const active = (stop < 0 || i <= stop) && (i === 0 || A[i - 1] === true || (A[i - 1] === false && false)); const reached = i === 0 || A.slice(0, i).every(v => v === true);
        out.append(h('div', { style: { display: 'flex', gap: '12px', alignItems: 'center', padding: '8px 10px', margin: '4px 0', borderRadius: '10px', border: '1px solid ' + (A[i] === false ? C.bad : A[i] ? C.accent : 'var(--line)'), background: reached ? '#fff' : '#f3f1ec', opacity: reached ? 1 : .5 } }, h('b', { style: { width: '110px' } }, t), h('div', { style: { flex: 1, fontSize: '14px' } }, q, A[i] === false ? h('div', { style: { color: 'var(--bad)', fontSize: '13px' } }, no) : ''), ...(reached ? [h('button', { class: 'btn sm' + (A[i] === true ? ' on' : ''), onclick: () => { A[i] = true; for (let j = i + 1; j < 4; j++) if (A[j] === false) A[j] = null; draw(); } }, '是'), h('button', { class: 'btn sm', style: A[i] === false ? { background: 'var(--bad)', color: '#fff', borderColor: 'var(--bad)' } : {}, onclick: () => { A[i] = false; for (let j = i + 1; j < 4; j++) A[j] = null; draw(); } }, '否')] : []))); });
      const all = A.every(v => v === true); out.append(nt(all ? '四關都過：深度學習是合適的工具。先選預訓練模型，並和簡單的基準比較。' : stop >= 0 ? `停在${Q[stop][0]}：先照上面的建議做，暫時不要投入深度學習。` : '從第一關開始回答。', all ? '' : stop >= 0 ? 'warn' : ''), h('button', { class: 'btn sm', onclick: () => { A.fill(null); draw(); } }, '↺ 重來')); }
    $('#w-gate').append(out); draw();
  })();
  U.sorter('#w-cases', [['預測 30 天再入院（病歷欄位 8,000 筆）', 'XGBoost（M4）', '表格、量不大、需要解釋。'], ['胸部 X 光異常篩檢（影像 3,000 張）', '遷移學習', '影像但資料少：凍結卷積層。'], ['護理紀錄分類（文字 5,000 筆）', 'TF-IDF＋邏輯斯（M6）', '先建立傳統基準線，或微調小型語言模型。'], ['急診人次預測（3 年日資料）', '樹模型＋滯後特徵', '序列太短，LSTM 會過擬合。'], ['語音轉文字', '現成預訓練模型', '不要自己訓練——用 Whisper 等成熟模型。']], ['XGBoost（M4）', '遷移學習', 'TF-IDF＋邏輯斯（M6）', '樹模型＋滯後特徵', '現成預訓練模型'], '五個任務中，只有胸部 X 光需要自己訓練深度學習，而且是微調別人的模型。對應講義第 61 頁。');

  // ================= P19 捷徑學習 =================
  (function () {
    const auc = (s, y) => { const o = s.map((v, i) => [v, y[i]]).sort((a, b) => a[0] - b[0]); let rk = 0, sp = 0, np = 0; o.forEach(([, yy], i) => { if (yy) { sp += i + 1; np++; } }); const nn = o.length - np; return (sp - np * (np + 1) / 2) / (np * nn); };
    const gen = (r, N, pm1, pm0) => Array.from({ length: N }, () => { const y = r() < .3 ? 1 : 0; return { x: [y * 1 + 1.25 * randn(r), (r() < (y ? pm1 : pm0)) ? 1 : 0], y }; });
    const R = rng(1919), TR = gen(R, 600, .85, .15), TA = gen(R, 600, .85, .15), TB = gen(R, 600, .3, .3);
    let useM = true, ext = false; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const F = p => useM ? p.x : [p.x[0]], b = ML.logistic(TR.map(F), TR.map(p => p.y), null, { lr: .5, iters: 500 }), sc = P => P.map(p => ML.predict(b, F(p)));
      const aA = auc(sc(TA), TA.map(p => p.y)), aB = auc(sc(TB), TB.map(p => p.y)), w = b.slice(1).map(Math.abs), sw = S.sum(w);
      const bars = h('div', null, h('div', { style: { fontSize: '13px', fontWeight: 700, marginBottom: '4px' } }, '模型主要在看什麼（係數比例）'), ...[['肺部病灶訊號', w[0] / sw, C.accent], ...(useM ? [['片子上的「PORT」標記（攜帶式 X 光機）', w[1] / sw, C.bad]] : [])].map(([n, v, c]) => h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', margin: '5px 0' } }, h('div', { style: { width: '220px', fontSize: '13px' } }, n), h('div', { style: { flex: 1, height: '14px', background: 'var(--line)', borderRadius: '7px', overflow: 'hidden' } }, h('div', { style: { width: v * 100 + '%', height: '100%', background: c } })), h('span', { class: 'mono' }, Math.round(v * 100) + '%'))));
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, bars, kpi(['院內測試 AUC', aA.toFixed(3), aA > .8 ? 'good' : ''], ['外院（外部驗證）AUC', ext ? aB.toFixed(3) : '？ 還沒做', ext ? (aB < aA - .1 ? 'bad' : 'good') : 'bad'])),
        nt(!ext ? '院內 AUC 很漂亮，所有指標都通過。但這家醫院裡，重症（陽性）病人多半用攜帶式 X 光機拍，片子上有「PORT」標記。打開「外部驗證」看看。' : useM ? `換到外院（標記與病情無關）AUC 掉到 ${aB.toFixed(3)}：模型太依賴標記，標記和病情無關時就失靈。要靠外部驗證，或用 Grad-CAM 看模型在注意哪裡（M9），才會發現。` : `移除標記後，院內 AUC 降到 ${aA.toFixed(3)}，但外院也有 ${aB.toFixed(3)}，兩邊接近，這才是模型看病灶的真正能力。前處理時移除可能洩漏的資訊（標記、日期、機器型號）。`, ext && useM ? 'bad' : ''),
        h('p', { class: 'ai' }, '模擬資料：陽性盛行率 30%；院內 85% 的陽性有標記、15% 的陰性有標記；外院一律 30%。真實案例（Zech et al., 2018）：同院 0.931、外院 0.815，見講義第 64 頁。')); }
    ctl.append(row(check('做外部驗證（換一家醫院）', () => ext, v => ext = v, draw), check('模型可以看到標記', () => useM, v => useM = v, draw)));
    $('#w-short').append(ctl, out, h('div', { class: 'concept' }, ...[['① 資料量永遠不夠', '標註要專科醫師 → 遷移學習＋資料增強＋跨機構合作'], ['② 類別極度不平衡', '陽性往往 < 5% → 代價敏感（M4）＋看 Recall 與 PR 曲線'], ['③ 捷徑學習', '看的可能不是病灶（上面的模擬）'], ['④ 跨機構泛化差', '外部驗證是必要的，不是加分項'], ['⑤ 標註本身有歧異', '多人標註＋算 Kappa'], ['⑥ 法規與責任', '課堂專題請避開「診斷」類應用']].map(([a, b]) => h('div', null, h('b', null, a), b)))); draw();
  })();
  U.sorter('#w-aug', [['胸部 X 光左右翻轉', '不建議', '翻轉後心臟會跑到右胸，變成極少見的右位心，等於教模型錯的解剖位置。'], ['小角度旋轉（±10°）', '可以', '角度太大會偏離真實拍攝條件。'], ['隨機裁切，但可能裁掉邊緣的病灶', '不建議', '別裁掉病灶。'], ['調整亮度／對比', '可以', '模擬不同機器的曝光，常有助於換醫院時的表現。'], ['加入隨機雜訊', '可以', '模擬影像品質變異。'], ['局部彈性形變', '可以', '模擬器官的自然形變，醫學影像常用。'], ['把影像旋轉 90°', '不建議', '真實拍攝不會這樣擺。']], ['可以', '不建議'], '原則：增強後的影像「在真實世界中應該有可能出現」。');

  // ================= P20 自動化、漂移、錯誤 =================
  (function () {
    const f = (a) => Math.exp(-((a - .73) ** 2) / .006) * .12 + .78; let seed = 1; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const G = []; [.15, .5, .85].forEach(a => [.15, .5, .85].forEach(b => G.push([a, b]))); const r = rng(seed * 7), Rn = Array.from({ length: 9 }, () => [r(), r()]);
      const best = P => P.reduce((m, p) => f(p[0]) > f(m[0]) ? p : m), bg = best(G), br = best(Rn);
      const mk = (title, P, bp) => { const b = h('div'); U.scatter(b, P.map(p => ({ x: p[0], y: p[1], c: p === bp ? C.bad : C.accent, r: p === bp ? 7 : 5, op: .9 })), { w: 300, h: 280, xmin: 0, xmax: 1, ymin: 0, ymax: 1, xlabel: '參數 A（重要）', ylabel: '參數 B（其實不重要）', under: [(sv, x, y) => { for (let i = 0; i < 60; i++) { const a = i / 60; U.s('rect', { x: x(a), y: y(1), width: x(1 / 60) - x(0) + .5, height: y(0) - y(1), fill: C.amber, opacity: (f(a + 1 / 120) - .78) / .12 * .45 }, sv); } }] }); return h('div', null, ttl(title), b, h('div', { class: 'mono', style: { fontSize: '13px' } }, `找到的最佳分數：${f(bp[0]).toFixed(3)}`)); };
      out.append(h('div', { class: 'grid2' }, mk('網格搜尋（3 × 3）', G, bg), mk('隨機搜尋（9 次）', Rn, br)), nt(`橘色帶＝參數 A 的好區域（最佳在 0.73 附近）；參數 B 完全不影響分數。網格搜尋 9 次只試了 3 個不同的 A 值，另外 6 次浪費在不重要的 B 上；隨機搜尋 9 次就試了 9 個不同的 A。同樣的預算下，隨機搜尋通常更快找到好解。實務順序：先手動試幾組 → 隨機搜尋擴大範圍 → 貝氏最佳化精修（AI Studio 內建 Grid 與 Evolutionary；貝氏需 Python，如 Optuna）。`)); }
    ctl.append(row(h('button', { class: 'btn sm', onclick: () => { seed++; draw(); } }, '重抽隨機搜尋點')));
    $('#w-search').append(ctl, out); draw();
  })();
  (function () {
    let mon = 'q', th = .8, re = true; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const r = rng(2020), every = { m: 1, q: 3, n: 999 }[mon], pts = [], marks = []; let acc = .86, drift = 0, lastRe = 0;
      for (let t = 0; t <= 24; t++) { if (t >= 8) drift += .012; let a = acc - drift + .008 * randn(r); if (re && every < 999 && t % every === 0 && t > 0 && a < th) { drift = 0; a = acc + .008 * randn(r); marks.push(t); } pts.push([t, a]); }
      const b = h('div'); lc(b, [{ pts, color: C.accent, w: 2.4, dots: true }, { pts: [[0, th], [24, th]], color: C.bad, w: 1.4, dash: '5 4' }], { w: 560, h: 240, xmin: 0, xmax: 24, ymin: .55, ymax: .92, xt: [0, 3, 6, 9, 12, 15, 18, 21, 24], xl: '上線後的月份', yl: '實際準確率', marks: [{ x: 8, color: C.amber, label: '換新檢驗儀器' }, ...marks.map(m => ({ x: m, color: C.good, label: '再訓練', dy: 14 }))] });
      const below = pts.filter(p => p[1] < th).length;
      out.append(cap(b, 580), kpi(['低於告警門檻的月數', below + ' 個月', below > 3 ? 'bad' : 'good'], ['再訓練次數', String(marks.length)]), nt(mon === 'n' ? `沒有人監測：模型不會報錯，只會慢慢變不準。24 個月中有 ${below} 個月低於門檻，最後剩 ${(pts[24][1] * 100).toFixed(1)}%。技術上不難，難在沒有人被指定做這件事。` : `每${mon === 'm' ? '月' : '季'}抽樣人工覆核一次，低於門檻就再訓練（重訓後一定要重新驗證）。監測頻率越低，掉在門檻下的時間越長。上線前就要把這件事寫進交付文件、指定負責的人。`, mon === 'n' ? 'bad' : '')); }
    ctl.append(row(lbl('監測頻率'), seg([['m', '每月'], ['q', '每季'], ['n', '沒人監測']], () => mon, v => mon = v, draw), slider('告警門檻', .7, .85, .01, () => th, v => th = v, draw, v => Math.round(v * 100) + '%'), check('低於門檻就再訓練', () => re, v => re = v, draw)));
    $('#w-drift').append(ctl, out, h('p', { class: 'ai' }, '資料漂移的常見來源：換了新的檢驗儀器、改了紀錄方式、人口結構改變、季節或疫情。偵測：監測輸入特徵的分布與缺值率、預測為陽性的比例、定期抽樣人工覆核。寫報告時，就算沒有實作，也請寫出要監測什麼、多久看一次、誰負責。')); draw();
  })();
  (function () {
    const E = [['忘記標準化特徵', '訓練不收斂或極慢', '縮放參數用訓練資料計算'], ['資料量太少卻用大網路', '嚴重過擬合', '先試小網路，看驗證曲線'], ['用測試集調參', '分數虛高，上線後變差', '切三份：訓練／驗證／測試'], ['標準化參數用全部資料算', '資料洩漏', '只用訓練資料算，再套用到其他資料'], ['多標籤問題用 Softmax', '機率被迫加總為 1', '多標籤要用 Sigmoid'], ['沒開早停', '一直訓練到過擬合', '留驗證資料，打開早停'], ['只看準確率', '有病的很少時，看不出漏診', '看 Recall、PR-AUC（M2-2）'], ['學習率沒調就說模型不好', 'Loss 亂跳或完全不動', '先調學習率，再換模型'], ['沒有跟簡單模型比', '不知道有沒有進步', '先跑 Logistic 和梯度提升樹'], ['時間序列資料隨機切分', '用未來的資料預測過去', '依時間切（M4）']];
    const st = Store.get('m5:err', {}); const out = h('div');
    function draw() { out.innerHTML = ''; E.forEach(([e, c, a], i) => { const cb = h('input', { type: 'checkbox' }); cb.checked = !!st[i]; cb.onchange = () => { st[i] = cb.checked; Store.set('m5:err', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '6px 4px', borderBottom: '1px solid var(--line)', cursor: 'pointer', alignItems: 'baseline' } }, cb, h('b', { class: 'mono', style: { color: 'var(--accent)', width: '22px' } }, i + 1), h('div', { style: { flex: 1 } }, h('b', null, e), h('span', { style: { color: 'var(--bad)', fontSize: '13px' } }, '　→ ' + c), h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, '避免：' + a)))); });
      out.append(h('p', { class: 'ai' }, `我的專題已檢查 ${E.filter((_, i) => st[i]).length} / 10 項。依發生頻率排序；第 9 項最常被忽略：先花幾分鐘跑基準模型，再決定值不值得花兩週調深度學習。`)); }
    $('#w-err').append(out); draw();
  })();

  // ================= P21 實作與作業 =================
  (function () {
    const LABS = [['實作 1｜Iris 與 Titanic：逐步加深網路（W8）', 'M5. 深度學習/M5_01–M5_06', ['M5_01 用 H2O，M5_02 用 DL4J，都用 Iris 的保留資料評分', 'M5_03 看訓練紀錄；M5_04 是 Abalone 迴歸', 'M5_05 用 Titanic：先從訓練資料切出驗證集，再調整網路', '改成 2 層 [50, 50]，比較訓練與驗證的差距', '改成 4 層 [200, 200, 200, 200]，看有沒有過擬合', '在過擬合的那個設定加上 Dropout 0.3，再跑一次', '用相同特徵、相同保留資料，和 GBT 比較'], '加深不一定變好，小表格尤其明顯。訓練分數上升時，看驗證分數有沒有跟著升。'],
      ['實作 2｜MNIST 手寫數字辨識與 Fine-tune（W9）', 'M5. 深度學習/M5_07–M5_09、M5_11', ['M5_07 先跑兩輪，確認流程沒問題；正式調參時，從 train 另切驗證集', '打開網路設定，對照講義第 38 頁的流程圖，找出每一層在做什麼', '記下原本的卷積核數量，減半後再跑，比較速度與驗證分數', '跑 M5_09（層數更多），看是不是真的更好', 'M5_08 示範微調：先核對預訓練權重與輸入尺寸', '比較前，資料與切分要一致', '用驗證集選好模型，最後才用保留的 120 張影像測試一次'], '資料共 600 張：train 480 張、test 120 張。M5_11 是 Abalone 的續訓示範，不是 MNIST。'],
      ['實作 3｜比較視覺架構（延伸）', 'M5. 深度學習/M5_07、M5_16', ['固定資料、訓練輪數和資料增強，只換架構', 'SimpleCNN 從零訓練，記錄準確率、時間、大小', 'VGG16（ImageNet 權重），凍結卷積層', 'ResNet50（ImageNet 權重），凍結卷積層', 'SqueezeNet 遷移學習', '做成一張表：準確率、訓練時間、模型大小、推論速度', '寫下：如果要放進平板，你選哪一個？為什麼？'], '先確認環境裡有哪些預訓練權重可用。沒有執行的架構，請註明「未測」。'],
      ['實作 4｜自動模型選擇與超參數最佳化', 'M2-2_23 自動選模、M5_10 Telco、M5_14 CLV', ['M2-2_23 示範自動選模，M5_10 預測流失，M5_14 預測顧客價值', 'Optimize Parameters (Grid)：2 個參數各 3 個值 ＝ 9 組', '看執行時間：組合數是相乘，不是相加', '改用 Optimize Parameters (Evolutionary)，比較最佳解', '比較 GBT 與神經網路時，資料、切分、指標都要一樣', '匯出模型，再用 Apply Model 載入，確認能重複使用', '不要把 Telco 的結果填進 Pima 的紀錄表'], '用同樣的次數比較最佳驗證分數。演化搜尋不保證比網格好，要看結果。']];
    const st = Store.get('m5:labs:2027c', {}); const out = h('div');
    function draw() { out.innerHTML = ''; const g = h('div', { class: 'grid2' });
      LABS.forEach(([t, path, steps, exp], li) => { const done = steps.filter((_, i) => st[li + ':' + i]).length; g.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '12px 14px', background: '#fff' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, t), h('span', { class: 'tag ' + (done === steps.length ? 'good' : 'gray') }, `${done} / ${steps.length}`)), h('div', { class: 'mono', style: { fontSize: '12px', color: 'var(--muted)', margin: '4px 0 6px' } }, '範例 / ML (AI Studio) / ' + path),
        steps.map((s, i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[li + ':' + i]; c.onchange = () => { st[li + ':' + i] = c.checked; Store.set('m5:labs:2027c', st); draw(); }; return h('label', { style: { display: 'flex', gap: '8px', padding: '3px 0', fontSize: '14px', cursor: 'pointer' } }, c, h('span', { style: { textDecoration: c.checked ? 'line-through' : 'none' } }, `${i + 1}. ${s}`)); }), h('div', { class: 'note', style: { fontSize: '13px', marginTop: '6px' } }, h('b', null, '預期結果：'), exp))); });
      out.append(g); }
    $('#w-labs').append(out); draw();
  })();
  (function () {
    const M = ['Logistic Regression（基準）', 'Gradient Boosted Trees（基準）', '[10]', '[50, 50]', '[200, 200]', '[200, 200, 200, 200]', '[16]', '[50, 50] ＋ Dropout 0.3（選做對照）'], st = Store.get('m5:t1:2027b', {}); const out = h('div');
    function draw() { out.innerHTML = ''; const v = (i, k) => { const x = (st[i] || {})[k]; return x === '' || x == null ? null : +x; };
      const t = h('table', { class: 'dt' }, h('tr', null, ['設定', '訓練準確率', '驗證準確率', '差距', 'AUC', '訓練時間（秒）'].map(c => h('th', null, c))), M.map((m, i) => { const tr = v(i, 'tr'), va = v(i, 'va'), gap = tr != null && va != null ? tr - va : null, inp = k => { const e = h('input', { type: 'number', step: 'any', value: (st[i] || {})[k] ?? '', style: { width: '84px' } }); e.min=0;if(k!=="time")e.max=1;e.onchange = () => { if(!e.reportValidity()){e.value=(st[i]||{})[k]??"";return;} st[i] = { ...(st[i] || {}), [k]: e.value }; Store.set('m5:t1:2027b', st); draw(); }; return h('td', null, e); };
        return h('tr', null, h('td', { style: { fontWeight: 600 } }, m), inp('tr'), inp('va'), h('td', { class: 'num ' + (gap != null && gap > .05 ? 'hl' : '') }, gap == null ? '—' : (gap > 0 ? '+' : '') + gap.toFixed(3) + (gap > .05 ? ' 需檢查' : '')), inp('auc'), inp('time')); }));
      const vs = M.map((_, i) => v(i, 'va')), have = vs.filter(x => x != null).length; let msg = '填入 AI Studio 的結果（準確率用 0–1）。差距超過 0.05 會提示檢查，請搭配驗證曲線判讀。';
      if (have >= 3) { const bi = vs.reduce((b, x, i) => x != null && (b < 0 || x > vs[b]) ? i : b, -1), dl1 = vs.slice(2).filter(x => x != null), bestDL = dl1.length ? Math.max(...dl1) : null, base = Math.max(vs[0] ?? -1, vs[1] ?? -1);
        msg = `驗證準確率最高的是「${M[bi]}」。${bestDL != null && base > 0 ? (bestDL > base ? `最好的深度學習設定（${bestDL.toFixed(3)}）贏過基準線（${base.toFixed(3)}）——差多少？值得多付出的成本與可解釋性嗎？` : `深度學習最好只有 ${bestDL.toFixed(3)}，沒有贏過基準線（${base.toFixed(3)}）。任務三要從資料型態（表格）與資料量（768 筆）分析原因。`) : ''}`; }
      const btn = h('button', { class: 'btn primary sm', onclick: () => dl('M5_作業二_任務一.csv', '設定,訓練準確率,驗證準確率,差距,AUC,訓練時間\n' + M.map((m, i) => { const r = st[i] || {}; const g = r.tr != null && r.va != null && r.tr !== '' && r.va !== '' ? (r.tr - r.va).toFixed(3) : ''; return [`"${m}"`, r.tr ?? '', r.va ?? '', g, r.auc ?? '', r.time ?? ''].join(','); }).join('\n')) }, '下載 CSV');
      const demo = h('button', { class: 'btn sm', onclick: () => { [[0.77604, 0.77209, 0.83655, 0.00693], [0.92578, 0.76296, 0.82598, 0.24898], [0.7959, 0.76432, 0.83087, 0.94538], [0.94889, 0.74093, 0.78185, 2.05504], [1.0, 0.71098, 0.7754, 8.01615], [1.0, 0.70182, 0.77359, 8.68469], [0.8099, 0.7617, 0.83411, 0.98091]].forEach(([a, b, c, d], i) => st[i] = { tr: a, va: b, auc: c, time: d }); Store.set('m5:t1:2027b', st); draw(); } }, '填入 5-Fold 參考基準');
      const clr = h('button', { class: 'btn sm', onclick: () => { M.forEach((_, i) => delete st[i]); Store.set('m5:t1:2027b', st); draw(); } }, '清除');
      out.append(row(btn, demo, clr), h('div', { class: 'tscroll' }, t), nt(msg), h('p', { class: 'ai' }, '參考數字為 Pima 的 Python 五折實測值（第 77 頁）。時間為本機每折平均秒數。Dropout 列留給自行實驗，部分模型達 150 輪上限；繳交作業請填入你自己於 AI Studio 跑出的結果，並附上至少兩張 Loss 曲線截圖（一張健康、一張過擬合）。')); }
    $('#w-t1').append(out); draw();
  })();
  (function () {
    const T = [['任務一　網路架構實驗（40%）', 'Pima Indians Diabetes（768 筆；先處理假裝成 0 的缺值，見 M1）：Logistic 與 GBT 基準線 → 至少五組深度學習設定 → 每組記錄訓練／驗證分數、差距、時間 → 兩張以上 Loss 曲線（一張健康、一張過擬合）', '第 06–11 節'], ['任務二　CNN 影像分類（35%）', 'MNIST mini（不得使用真實醫療影像）：跑通基本 CNN → 「卷積核數量」與「層數」各做兩組變化 → 一組 Fine-tune（M5_08）→ 三組結果做成表', '第 13–17 節'], ['任務三　判斷與論述（25%）', '深度學習有贏過 Logistic 與 GBT 嗎？沒有的話原因是什麼（資料型態、資料量）？若要在服務單位導入其中一個，選哪一個？技術理由＋非技術理由（誰維護、出錯怎麼辦、如何說服同仁）。400 字以上', '第 18–20 節']];
    const st = Store.get('m5:tasks', {}); const out = h('div');
    function draw() { out.innerHTML = ''; T.forEach(([t, d, p], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('m5:tasks', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '8px 4px', borderBottom: '1px solid var(--line)', cursor: 'pointer' } }, c, h('div', { style: { flex: 1 } }, h('b', { style: { textDecoration: st[i] ? 'line-through' : 'none' } }, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d)), h('span', { class: 'tag gray', style: { alignSelf: 'flex-start' } }, p))); });
      out.append(h('p', { class: 'ai' }, `已完成 ${T.filter((_, i) => st[i]).length} / 3。繳交：PDF 報告（含流程截圖、Loss 曲線、結果表）＋ .rmp，壓縮為一個檔案；檔名 M5_學號_姓名；W12 繳交。★ 不得使用任何真實醫療影像或病歷資料。`)); }
    $('#w-tasks').append(out); draw();
  })();

  // ================= P22 =================
  U.flashcards('#w-cards', [['深度學習', 'Deep Learning', '多層神經網路自動學表徵'], ['表徵學習', 'Representation Learning', '模型自己學特徵'], ['神經元', 'Neuron', '加權求和＋激活'], ['前向傳播', 'Forward Propagation', '輸入逐層算到輸出'], ['反向傳播', 'Backpropagation', '連鎖律把誤差往回傳'], ['梯度下降', 'Gradient Descent', '沿梯度反方向更新權重'], ['學習率', 'Learning Rate', '步伐大小；不穩時先檢查'], ['Adam', 'Adaptive Moment Estimation', '動量＋自適應學習率；預設'], ['激活函數', 'Activation Function', '引入非線性'], ['ReLU', 'Rectified Linear Unit', 'max(0,x)；隱藏層預設'], ['Softmax', 'Softmax', '多分類；機率加總為 1'], ['梯度消失', 'Vanishing Gradient', '梯度傳回時趨近 0'], ['全連接層', 'Dense Layer', '連到前一層所有神經元'], ['Dropout', 'Dropout', '訓練時隨機關閉神經元'], ['批次正規化', 'Batch Normalization', '每層輸出重新標準化'], ['Epoch', 'Epoch', '整個訓練集掃過一次'], ['批次', 'Batch', '一次送入的樣本數'], ['迭代', 'Iteration', '一次權重更新'], ['交叉熵', 'Cross-Entropy', '分類的標準損失'], ['早停', 'Early Stopping', '驗證不再進步就停'], ['實體嵌入', 'Entity Embedding', '把上萬種代碼各自變成一小串數字'], ['多模態融合', 'Multimodal Fusion', '影像、波形、表格各自抽特徵，接在一起訓練'], ['卷積', 'Convolution', '卷積核滑動做局部加權求和'], ['卷積核', 'Kernel / Filter', '學出來的特徵偵測器'], ['特徵圖', 'Feature Map', '卷積的輸出'], ['步幅', 'Stride', '滑動間隔'], ['補零', 'Padding', '邊緣補零維持尺寸'], ['感受野', 'Receptive Field', '一個輸出對應的輸入範圍'], ['池化', 'Pooling', '取最大或平均縮小特徵圖'], ['全域平均池化', 'Global Average Pooling (GAP)', '每個通道只留一個平均值，省下大量參數'], ['平移不變性', 'Translation Invariance', '物體稍微移動，輸出仍然相近'], ['展平', 'Flatten', '多維攤成一維'], ['殘差連接', 'Residual Connection', '讓輸入跳過幾層直接相加，深的網路較好訓練'], ['自編碼器', 'Autoencoder', '先壓縮再還原；還原得差的可能是異常'], ['遷移學習', 'Transfer Learning', '以預訓練模型為起點'], ['凍結', 'Freezing', '固定權重不訓練'], ['微調', 'Fine-tuning', '解凍並以小學習率續訓'], ['災難性遺忘', 'Catastrophic Forgetting', '學習率太大破壞預訓練知識'], ['資料增強', 'Data Augmentation', '真實世界可能出現的變換'], ['捷徑學習', 'Shortcut Learning', '學到無關但相關的線索'], ['外部驗證', 'External Validation', '換機構、換機型測試'], ['隨機搜尋', 'Random Search', '同預算下常優於網格'], ['資料漂移', 'Data Drift', '上線後輸入分布改變']]);
  U.finalQuiz('#w-final', [
    ['深度學習與傳統 ML 最核心的差別是？', ['模型比較準', '誰決定特徵', '需要 GPU', '層數比較多'], 1, '把特徵工程交給模型。', 'p01'],
    ['講義手算例中，h1 = ReLU(0.54)、h2 = ReLU(0.48)，輸出 z = 1.2×0.54 − 0.7×0.48 + 0.3 = ？', ['0.312', '0.612', '0.948', '1.020'], 1, 'Sigmoid(0.612) = 0.648。', 'p03'],
    ['所有隱藏層都不用激活函數，100 層網路等於？', ['100 倍強', '1 層線性模型', '隨機森林', '無法訓練'], 1, '線性疊線性還是線性。', 'p04'],
    ['Loss 上下亂跳，第一個該懷疑的是？', ['層數', '學習率', 'Dropout', '標準化'], 1, '先降學習率。', 'p05'],
    ['一位病人可能同時有多個診斷，輸出層應該用？', ['1 個 Sigmoid', 'N 個 Softmax', 'N 個 Sigmoid', '不用激活'], 2, 'Softmax 會強迫機率加總為 1。', 'p06'],
    ['權重全部初始化為 0，會發生什麼？', ['訓練更快', '所有隱藏神經元學到一模一樣的東西', '梯度爆炸', '沒有影響'], 1, '對稱永遠打不破。', 'p07'],
    ['1,000 筆、batch_size = 100、30 個 epoch，權重共更新幾次？', ['30', '100', '300', '3,000'], 2, '10 × 30 = 300。', 'p09'],
    ['訓練 Loss 持續降、驗證 Loss 從第 12 epoch 開始升，最先做的是？', ['加 Dropout', '早停在第 12 epoch', '加深網路', '換優化器'], 1, '順序：早停 → 縮小網路 → 才加 Dropout。', 'p11'],
    ['5×5 輸入、3×3 卷積核、padding 0、stride 1，輸出尺寸是？', ['2×2', '3×3', '4×4', '5×5'], 1, '(5 − 3 + 0) / 1 + 1 = 3。', 'p13'],
    ['兩個 3×3 卷積堆疊取代一個 5×5，好處不包括？', ['參數更少', '非線性更多', '感受野相同', '感受野更大'], 3, '感受野相同（都是 5×5）。', 'p16'],
    ['醫學影像只有 600 張，遷移學習最合適的策略是？', ['從零訓練', '特徵抽取（凍結全部卷積層）', '全部微調', '不能做'], 1, '資料 < 1,000 張的首選。', 'p15'],
    ['X 光模型院內準確率 94%，導入前最不可少的是？', ['再加一層', '外部驗證', '換成 VGG', '提高學習率'], 1, '院內分數看不出捷徑學習，要換一家醫院測。', 'p19'],
  ]);
  (function () {
    const R = [['誰決定特徵', '深度學習＝把特徵工程交給模型。', 'p01'], ['神經元只做兩件事', '加權求和，再通過激活函數。', 'p03'], ['一定要有激活函數', '沒有激活函數，100 層等於 1 層。', 'p04'], ['先看 Loss 曲線', '四種樣態與處方。', 'p10'], ['過擬合處理順序', '早停 → 縮小網路 → Dropout 與正則化。', 'p11'], ['先試小網路，看驗證曲線', '比較小網路與大網路。', 'p06'], ['不要從零訓練', '醫學影像：遷移學習＋資料增強。', 'p15'], ['什麼時候不該用', '表格資料先用樹模型。', 'p18'], ['外部驗證是必要條件', '換一家醫院測，才看得出捷徑學習。', 'p19']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步：'), 'M6 NLP 與文字探勘：讓電腦讀懂文字。', h('a', { href: '../m6/', style: { fontWeight: 600 } }, '前往 M6 互動頁 →'), '　', h('a', { href: '../' }, '回到課程首頁')));
  })();
})();
