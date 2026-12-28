/* M2-1 第四輪（2026-12-12）：具體化與圖解補強
   w-varsel（p06 變數選擇四策略）、w-metric4（p07 四個指標＋基準線）、w-qq（p08 Q-Q 圖）、w-think21（p13 必答思考題） */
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
  const box = () => h('div', { class: 'm2g-sv' });
  document.head.append(h('style', null, '.m2g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m2g-sv svg.chart{min-width:680px}}'));
  const fmt = (v, d = 2) => U.fmt(v, d);

  /* ========== P06 變數選擇的四種策略（講義第 28 頁） ========== */
  (function () {
    const el = $('#w-varsel'); if (!el) return;
    const r = U.rng(28), N = 160, V = ['年齡', '共病數', 'BMI', '性別', '收入'];
    const X = [], y = [];
    for (let i = 0; i < N; i++) { const age = U.randn(r), com = .4 * age + .9 * U.randn(r), bmi = U.randn(r), sex = r() < .5 ? 1 : 0, inc = -.85 * age + .55 * U.randn(r);
      X.push([age, com, bmi, sex, inc]); y.push(7 + 1.4 * age + 1.8 * com + .7 * bmi + 0 * sex + 0 * inc + 1.6 * U.randn(r)); }
    function adjR2(cols) { if (!cols.length) return 0; const Z = X.map(row => cols.map(j => row[j])); const b = ML.ols(Z, y); const pr = Z.map(z => ML.predict(b, z)); const my = S.mean(y); const sse = S.sum(y.map((v, i) => (v - pr[i]) ** 2)), sst = S.sum(y.map(v => (v - my) ** 2)); const r2 = 1 - sse / sst; return 1 - (1 - r2) * (N - 1) / (N - cols.length - 1); }
    function forward() { const st = [[]]; let cur = []; while (cur.length < 5) { let best = null; for (let j = 0; j < 5; j++) { if (cur.includes(j)) continue; const v = adjR2([...cur, j]); if (!best || v > best.v) best = { j, v }; } if (best.v <= adjR2(cur) + 1e-4) break; cur = [...cur, best.j]; st.push(cur); } return st; }
    function backward() { const st = [[0, 1, 2, 3, 4]]; let cur = [0, 1, 2, 3, 4]; while (cur.length > 1) { let best = null; cur.forEach(j => { const v = adjR2(cur.filter(k => k !== j)); if (!best || v > best.v) best = { j, v }; }); if (best.v < adjR2(cur) - 1e-4) break; cur = cur.filter(k => k !== best.j); st.push(cur); } return st; }
    function domain() { const lock = [0, 1]; const st = [lock.slice()]; let cur = lock.slice(); [2, 3, 4].forEach(() => { let best = null; for (let j = 2; j < 5; j++) { if (cur.includes(j)) continue; const v = adjR2([...cur, j]); if (!best || v > best.v) best = { j, v }; } if (best && best.v > adjR2(cur) + 1e-3) { cur = [...cur, best.j]; st.push(cur); } }); return st; }
    const PLANS = { all: { n: '全部放入', st: [[0, 1, 2, 3, 4]], pro: '不遺漏；係數是控制其他全部變數後的淨效果', con: '變數多時過擬合；共線性嚴重' }, fwd: { n: '前向選擇', st: forward(), pro: '計算快；變數很多時適用', con: '早期選錯回不去；忽略組合效果' }, bwd: { n: '後向淘汰', st: backward(), pro: '考慮了變數間的相互調整', con: '變數數 > 樣本數時無法起步' }, dom: { n: '領域先驗 ★', st: domain(), pro: '醫學研究的標準做法；可解釋、可辯護', con: '需要領域專家投入時間' } };
    let plan = 'fwd'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg(Object.entries(PLANS).map(([k, p]) => [k, p.n]), () => plan, v => plan = v, draw)));
      const P = PLANS[plan], W = 820, rh = 46, top = 34, H = top + P.st.length * rh + 14; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      T(sv, 10, 20, '步驟', { fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 90, 20, '模型裡的變數（深色＝放入；鎖頭＝臨床必納）', { fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 640, 20, '調整後 R²', { fs: 12, w: 700, c: 'var(--muted)' });
      P.st.forEach((cols, i) => { const y0 = top + i * rh; T(sv, 20, y0 + 26, String(i), { fs: 14, w: 700 });
        V.forEach((v, j) => { const on = cols.includes(j), lock = plan === 'dom' && j < 2, added = i > 0 && on && !P.st[i - 1].includes(j), removed = i > 0 && !on && P.st[i - 1].includes(j);
          R(sv, 90 + j * 105, y0 + 6, 96, 30, { f: on ? (lock ? C.ink : C.accent) : '#fff', st: removed ? C.bad : added ? C.amber : on ? C.accent : C.line2 || '#cdd8e8', sw: added || removed ? 2.5 : 1, rx: 15, dash: removed ? '4 3' : null });
          T(sv, 138 + j * 105, y0 + 26, (lock ? '🔒 ' : '') + v, { a: 'middle', fs: 12.5, w: 600, c: on ? '#fff' : removed ? C.bad : 'var(--faint)' }); });
        const a = adjR2(cols); R(sv, 640, y0 + 12, 120, 18, { f: '#eef3fa', st: 'none', rx: 3 }); R(sv, 640, y0 + 12, 120 * Math.max(0, a), 18, { f: C.accent, st: 'none', rx: 3 }); T(sv, 766, y0 + 26, a.toFixed(3), { fs: 12.5, w: 700, c: C.accent }); });
      const fin = P.st[P.st.length - 1];
      out.append(h('div', { class: 'grid2', style: { marginTop: '6px' } }, card(h('b', { style: { color: C.good } }, '✓ 優點　'), P.pro), card(h('b', { style: { color: C.bad } }, '✗ 風險　'), P.con)));
      const msg = { all: '五個全放：「性別」「收入」對住院天數其實沒有作用（資料就是這樣產生的），但它們還是佔了位置；收入又跟年齡高度負相關，係數會不穩。', fwd: `前向選擇最後留下「${fin.map(j => V[j]).join('、')}」。注意它每一步只看「加哪一個最好」，一旦先選了某個變數就回不去。`, bwd: `後向淘汰從五個開始，逐一剔除貢獻最小的，最後剩「${fin.map(j => V[j]).join('、')}」。`, dom: `先依臨床知識鎖定年齡與共病數，再讓統計決定其餘三個要不要放；最後是「${fin.map(j => V[j]).join('、')}」。這樣的模型最好向審查委員辯護。` }[plan];
      const noise = fin.filter(j => j >= 3).map(j => V[j]);
      const extra = (plan === 'fwd' || plan === 'bwd') && noise.length ? `其中「${noise.join('、')}」對住院天數其實沒有作用（資料就是這樣產生的），卻因為調整後 R² 小幅上升而被留下——只看樣本內指標挑變數，就會這樣。` : '';
      out.append(note(msg + extra + ' 逐步法（stepwise）挑出的變數，其 p 值在多次篩選後已經失真，不能當正式統計推論。'));
      out.append(src(`模擬 ${N} 位病人（固定亂數種子）：真實作用只有年齡、共病數與 BMI；收入與年齡相關 r≈−0.85。對應講義 M2-1 第 28 頁。`));
    }
    el.append(out); draw();
  })();

  /* ========== P07 四個指標速查與基準線（講義第 33 頁） ========== */
  (function () {
    const el = $('#w-metric4'); if (!el) return;
    const base = [['病人 A', 3, 4], ['病人 B', 9, 8], ['病人 C', 14, 12], ['病人 D', 5, 4], ['病人 E', 20, 10]];
    let ext = true, zero = false; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, U.check('病人 E 差 10 天（極端誤判）', () => ext, v => ext = v, draw), U.check('加一位當日出院（實際 0 天）', () => zero, v => zero = v, draw)));
      let D = base.map(d => d.slice()); if (!ext) D[4] = ['病人 E', 20, 19]; if (zero) D.push(['病人 F', 0, 1]);
      const err = D.map(d => Math.abs(d[1] - d[2])), mae = S.mean(err), rmse = Math.sqrt(S.mean(err.map(e => e * e))), mse = S.mean(err.map(e => e * e));
      const mape = D.some(d => d[1] === 0) ? Infinity : S.mean(D.map(d => Math.abs(d[1] - d[2]) / d[1])) * 100;
      const my = S.mean(D.map(d => d[1])), bR = Math.sqrt(S.mean(D.map(d => (d[1] - my) ** 2)));
      const W = 820, rh = 30, H = 24 + D.length * rh + 6; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      T(sv, 10, 16, '病人', { fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 90, 16, '實際', { fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 150, 16, '預測', { fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 220, 16, '絕對誤差 |y − ŷ|（天）', { fs: 12, w: 700, c: 'var(--muted)' });
      D.forEach((d, i) => { const y0 = 24 + i * rh, e = err[i]; T(sv, 10, y0 + 19, d[0], { fs: 13 }); T(sv, 104, y0 + 19, d[1], { a: 'middle', fs: 13, w: d[1] === 0 ? 700 : 400, c: d[1] === 0 ? C.bad : 'var(--ink)' }); T(sv, 164, y0 + 19, d[2], { a: 'middle', fs: 13 });
        R(sv, 220, y0 + 6, Math.max(2, e * 52), 18, { f: e >= 5 ? C.bad : C.accent, st: 'none', rx: 3 }); T(sv, 226 + e * 52, y0 + 20, e + ' 天', { fs: 12, w: 700, c: e >= 5 ? C.bad : C.accent }); });
      const kp = (k, v, sub, cls) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v' + (cls ? ' ' + cls : '') }, v), h('div', { style: { fontSize: '11.5px', color: 'var(--muted)' } }, sub));
      out.append(h('div', { class: 'kpi', style: { margin: '8px 0' } }, kp('MAE', fmt(mae) + ' 天', '單位同 y、好解釋'), kp('RMSE', fmt(rmse) + ' 天', '重罰大誤差', rmse > mae * 1.3 ? 'bad' : ''), kp('MSE', fmt(mse) + ' 天²', '訓練用，少直接報'), kp('MAPE', isFinite(mape) ? fmt(mape, 1) + '%' : '∞（除以 0）', 'y≈0 時會爆', isFinite(mape) ? '' : 'bad'), kp('基準：永遠猜平均', fmt(bR) + ' 天', `模型 RMSE 降 ${fmt((1 - rmse / bR) * 100, 0)}%`, 'good')));
      const msgs = [];
      msgs.push(`RMSE 比 MAE 高 ${fmt((rmse / mae - 1) * 100, 0)}%${ext ? '——就是病人 E 那一筆差 10 天造成的。RMSE 遠大於 MAE 時，回頭看殘差最大的個案' : '；沒有極端誤判時兩者很接近'}。`);
      if (zero) msgs.push('實際 0 天的病人讓 MAPE 分母為 0、直接發散——急診回診次數、自費金額這類含 0 的 y，不能用 MAPE。');
      msgs.push(`「RMSE ${fmt(rmse)} 天」本身沒有好壞，要跟「永遠猜平均」的 ${fmt(bR)} 天比，才知道模型值不值得。`);
      out.append(note(msgs.join(' ')));
      out.append(src('誤差組合依講義 M2-1 第 33 頁（[1, 1, 2, 1, 10]）。黃金組合：MAE 與 RMSE 一起報，並附常數基準線。'));
    }
    el.append(out); draw();
  })();

  /* ========== P08 Q-Q 圖判斷殘差常態性（講義第 36 頁） ========== */
  (function () {
    const el = $('#w-qq'); if (!el) return;
    const n = 300; const r = U.rng(37);
    const SETS = { norm: Array.from({ length: n }, () => U.randn(r)), skew: Array.from({ length: n }, () => { const v = Math.exp(.75 * U.randn(r)); return v; }), heavy: Array.from({ length: n }, () => { const z = U.randn(r), w = U.randn(r) ** 2 + U.randn(r) ** 2 + U.randn(r) ** 2; return z / Math.sqrt(w / 3); }) };
    // 將各組標準化
    Object.keys(SETS).forEach(k => { const a = SETS[k], m = S.mean(a), sd = S.sd(a); SETS[k] = a.map(v => (v - m) / sd); });
    const INFO = { norm: ['① 常態殘差（理想）', '點貼著對角線', '假設成立，p 值與信賴區間可以照常解讀。'], skew: ['② 右偏', '點呈向上彎的弧形，右端往上翹', '醫療費用、住院天數常見。處方：對 y 取對數，再看一次。'], heavy: ['③ 厚尾', '兩端都翹離對角線', '極端值比常態多。先檢查是不是資料錯誤，再考慮穩健迴歸。'] };
    const qn = p => { // 常態分位數（Acklam 近似）
      const a = [-39.6968, 220.946, -275.929, 138.358, -30.6648, 2.50663], b = [-54.4761, 161.586, -155.699, 66.8013, -13.2807], c = [-.00778489, -.322396, -2.40076, -2.54973, 4.37466, 2.93820], d = [.00778470, .322467, 2.44513, 3.75441];
      if (p < .02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      if (p > 1 - .02425) return -qn(1 - p);
      const q = p - .5, rr = q * q; return (((((a[0] * rr + a[1]) * rr + a[2]) * rr + a[3]) * rr + a[4]) * rr + a[5]) * q / (((((b[0] * rr + b[1]) * rr + b[2]) * rr + b[3]) * rr + b[4]) * rr + 1); };
    let k = 'skew'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['norm', '① 常態'], ['skew', '② 右偏'], ['heavy', '③ 厚尾']], () => k, v => k = v, draw)));
      const a = S.sorted(SETS[k]), th = a.map((_, i) => qn((i + .5) / n));
      const W = 820, H = 320; const hold = box(); const sv = svgBox(hold, W, H); out.append(hold);
      // 左：直方圖
      const lim = Math.max(4, Math.ceil(Math.max(...a.map(Math.abs)))); const bins = 30, bw = 2 * lim / bins, cnt = new Array(bins).fill(0); a.forEach(v => { const i = Math.min(bins - 1, Math.max(0, Math.floor((v + lim) / bw))); cnt[i]++; });
      const hx = U.scale(-lim, lim, 30, 380), hy = U.scale(0, Math.max(...cnt) * 1.1, 280, 30);
      T(sv, 30, 20, '殘差的直方圖', { fs: 12.5, w: 700 });
      cnt.forEach((c, i) => R(sv, hx(-lim + i * bw) + .5, hy(c), hx(bw) - hx(0) - 1, 280 - hy(c), { f: C.accent, st: 'none', rx: 0 }));
      // 常態曲線
      s('path', { d: Array.from({ length: 81 }, (_, i) => { const x = -lim + i * 2 * lim / 80; const yy = n * bw * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI); return (i ? 'L' : 'M') + hx(x) + ',' + hy(yy); }).join(' '), fill: 'none', stroke: C.amber, 'stroke-width': 2 }, sv);
      L(sv, 30, 280, 380, 280, { c: C.line2 || '#cdd8e8', w: 1 }); [-lim, 0, lim].forEach(t => T(sv, hx(t), 296, t, { a: 'middle', fs: 11, c: 'var(--muted)' }));
      T(sv, 380, 46, '橘線＝若是常態該有的樣子', { a: 'end', fs: 11, c: C.amber });
      // 右：Q-Q
      const ql = Math.max(lim, 3.2), qx = U.scale(-3.2, 3.2, 450, 800), qy = U.scale(-ql, ql, 290, 30);
      T(sv, 450, 20, 'Q-Q 圖', { fs: 12.5, w: 700 });
      R(sv, 450, 30, 350, 260, { f: '#f7faff', st: C.line, rx: 0 });
      L(sv, qx(-3.2), qy(-3.2), qx(3.2), qy(3.2), { c: C.amber, w: 2, dash: '5 4' });
      a.forEach((v, i) => s('circle', { cx: qx(th[i]), cy: qy(Math.max(-ql, Math.min(ql, v))), r: 2.6, fill: Math.abs(v - th[i]) > .6 ? C.bad : C.accent, opacity: .8 }, sv));
      T(sv, 625, 312, '理論常態分位數 →', { a: 'middle', fs: 11, c: 'var(--muted)' }); T(sv, 444, 40, '實際', { a: 'end', fs: 11, c: 'var(--muted)' }); T(sv, 444, 54, '分位數', { a: 'end', fs: 11, c: 'var(--muted)' });
      T(sv, 795, 266, '虛線＝「若真是常態，點該落在這裡」', { a: 'end', fs: 11, c: C.amber });
      const off = a.filter((v, i) => Math.abs(v - th[i]) > .6).length;
      const I = INFO[k];
      out.append(note(`${I[0]}：${I[1]}（偏離超過 0.6 的紅點 ${off} 個）。${I[2]} 直方圖要靠肉眼比形狀，Q-Q 圖把「像不像常態」變成「貼不貼直線」，偏離的方向就是處方箋。樣本數上百時，常態假設對 p 值的影響會變小。`));
      out.append(src('每組 300 筆模擬殘差（固定亂數種子，已標準化）：右偏為對數常態、厚尾為 t 分布（自由度 3）。對應講義 M2-1 第 36 頁。'));
    }
    el.append(out); draw();
  })();

  /* ========== P13 必答思考題（講義第 77 頁） ========== */
  (function () {
    const el = $('#w-think21'); if (!el) return;
    const Q = [
      ['你的模型贏過「指標相配的常數基準」多少？這個差距值得部署嗎？', '從使用者的角度回答：預測誤差縮小的那幾天、那些錢，對誰有什麼實際意義？', '先算基準：RMSE 對照「永遠猜平均」、MAE 對照「永遠猜中位數」。例如基準 RMSE 5.8 天、模型 3.2 天，降了 45%。接著翻成使用者語言：個管師排床時，誤差從約 6 天縮到約 3 天，是否足以改變他提早安排出院準備的時間點？如果改變不了任何行動，再準也不值得部署。'],
      ['如果只能保留三個變數，你留哪三個？依據是什麼？', 'p 值、係數大小、領域知識三者可能指向不同答案——說明你如何取捨。', '先用領域知識鎖定臨床上一定要有的（例如年齡、共病數）；係數大小要在同一尺度下比（標準化後）；p 值小只代表「不太可能是 0」，不代表重要。三者衝突時，寫出你採用哪個理由、放棄了什麼，並用交叉驗證比較留三個與全放的測試誤差。'],
      ['你的資料違反了哪些假設？你處理了嗎？沒處理的話，報告中該怎麼誠實聲明？', '「本模型之預測區間在高值區可能失準」這類聲明是專業，不是示弱。', '逐一對照五個假設：殘差圖看線性與等變異、Q-Q 圖看常態、VIF 看共線性、資料結構看獨立性（同一病人多次就診？）。處理過的寫做法（如對 y 取對數）；沒處理的寫影響範圍，例如「住院超過 20 天的長住個案殘差變大，預測區間在高值區可能偏窄」。']];
    const st = Store.get('m21:think', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      Q.forEach(([q, hint, ans], i) => {
        const k = 'q' + i;
        const ab = h('button', { class: 'btn sm' + ((st[k] || '').trim() ? ' primary' : ''), disabled: !(st[k] || '').trim() && !st[k + 'a'] }, st[k + 'a'] ? '收起參考思路' : '對照參考思路'); ab.onclick = () => { st[k + 'a'] = !st[k + 'a']; Store.set('m21:think', st); draw(); };
        const ta = h('textarea', { rows: 2, placeholder: '先寫下你的想法（只存在你的瀏覽器）', style: { width: '100%', font: 'inherit', fontSize: '14px', padding: '6px 8px', border: '1px solid var(--line2)', borderRadius: '6px', marginTop: '6px' } });
        ta.value = st[k] || ''; ta.oninput = () => { st[k] = ta.value; Store.set('m21:think', st); ab.disabled = !ta.value.trim() && !st[k + 'a']; ab.classList.toggle('primary', !!ta.value.trim()); };
        const hb = h('button', { class: 'btn sm' }, st[k + 'h'] ? '收起提示' : '看提示'); hb.onclick = () => { st[k + 'h'] = !st[k + 'h']; Store.set('m21:think', st); draw(); };
        out.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginBottom: '10px' } },
          h('div', { style: { fontWeight: 700, fontSize: '15px' } }, `Q${i + 1}　${q}`), ta,
          h('div', { class: 'row', style: { marginTop: '6px' } }, hb, ab, h('span', { style: { fontSize: '12.5px', color: 'var(--faint)' } }, '寫了想法才能對照參考思路')),
          st[k + 'h'] ? h('div', { class: 'note warn', style: { fontSize: '14px' } }, '提示：' + hint) : '',
          st[k + 'a'] ? h('div', { class: 'note', style: { fontSize: '14px' } }, h('b', null, '參考思路：'), ans) : ''));
      });
      out.append(src('對應講義 M2-1 第 77 頁（寫入作業報告）。參考思路不是標準答案。'));
    }
    el.append(out); draw();
  })();
})();
