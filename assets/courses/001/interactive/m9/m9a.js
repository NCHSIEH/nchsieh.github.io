/* M9 互動頁 A：PART 01–10 */
(function () {
  'use strict';
  const { h, $, s, svgBox, rng, randn, seg, slider, check, lc, Store } = U;
  U.initModule('m9');
  const cap = (el, px) => { el.style.maxWidth = px + 'px'; el.style.width = '100%'; el.style.margin = '0 auto'; return el; };
  const row = (...a) => h('div', { class: 'row', style: { marginBottom: '6px' } }, ...a);
  const lbl = t => h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, t);
  const nt = (t, cls = '') => h('div', { class: 'note ' + cls, style: { fontSize: '14px' } }, t);
  const ttl = t => h('b', { style: { fontSize: '13.5px' } }, t);
  const kpi = (...a) => h('div', { class: 'kpi' }, ...a.map(([k, v, c]) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v))));
  const tok = (t, o = {}) => h('span', { style: { display: 'inline-block', margin: '2px', padding: '3px 7px', borderRadius: '6px', fontSize: '14px', background: o.bg || '#eef3f2', fontWeight: o.b ? 700 : 400, color: o.c || 'inherit' } }, t);
  const tbl = (head, rows) => h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, head.map(c => h('th', null, c))), rows.map(r => h('tr', null, r.map((v, j) => v instanceof Node ? h('td', null, v) : h('td', { class: typeof v === 'number' ? 'num' : '', style: { fontWeight: j ? 400 : 600 } }, v))))));
  const pre = t => h('pre', { style: { whiteSpace: 'pre-wrap', background: '#f6f5f1', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', lineHeight: '1.6', margin: '6px 0', fontFamily: 'var(--mono)' } }, t);
  const box = (title, body, o = {}) => h('div', { style: { border: '1px solid ' + (o.bd || 'var(--line)'), background: o.bg || '#fff', borderRadius: '10px', padding: '10px 12px', fontSize: '14px', ...(o.st || {}) } }, title ? h('div', { style: { fontWeight: 700, marginBottom: '4px', color: o.tc || 'inherit' } }, title) : '', body);
  const ul = items => h('ul', { style: { margin: '4px 0', paddingLeft: '18px' } }, items.map(x => h('li', null, x)));
  const pct = x => (x * 100).toFixed(1) + '%';
  const copyBtn = getText => { const b = h('button', { class: 'btn sm' }, '複製'); b.onclick = () => { try { navigator.clipboard.writeText(getText()).then(() => { b.textContent = '✓ 已複製'; setTimeout(() => b.textContent = '複製', 1500); }, () => { b.textContent = '請手動選取複製'; }); } catch (e) { b.textContent = '請手動選取複製'; } }; return b; };
  const M9 = window.M9 = { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, ul, pct, copyBtn };

  // ================= P01 =================
  U.sorter('#w-fail3', [
    ['肺炎影像模型院內 AUC 0.931，換一家醫院只剩 0.815；它可能靠醫院專有的標記在猜', '學到錯的東西', '捷徑學習 → 看熱區，並做外部驗證（第 03、13 節）。'],
    ['整體 AUC 0.842，但 80 歲以上只有 0.771、非都會區只有 0.782', '對某些人特別不準', '整體數字主要由人多的群體決定 → 子群體稽核（第 09 節）。'],
    ['高精確度的再入院預測，被用來決定「誰不值得投入資源」', '準確但不該用', '錯在用法 → 責任邊界（第 04、15 節）。'],
    ['「已開立會診單」這個欄位預測「重症」準得驚人', '學到錯的東西', '會診單是病人變重之後才開的，是結果，不是原因。這叫目標洩漏。'],
    ['同一個模型，女性的召回率比男性低 0.09', '對某些人特別不準', '拆到子群體才看得到。'],
  ], ['學到錯的東西', '對某些人特別不準', '準確但不該用'], '共同點：分數都很好看，問題出在標籤、對象或用法。');

  // ================= P02 =================
  (function () {
    const P = { acc: .7, src: 'lec' }; const ctl = h('div'), sl = h('div'), out = h('div');
    ctl.append(row(lbl('資料：'), seg([['lec', '講義資料（第 7 頁）'], ['sim', '自己調']], () => P.src, v => P.src = v, draw)), sl);
    sl.append(row(slider('B 群就醫可近性（同樣的病，花費是 A 群的幾成）', .3, 1, .05, () => P.acc, v => P.acc = +v.toFixed(2), draw, v => (v * 100).toFixed(0) + '%')));
    const R = rng(909), D = Array.from({ length: 2000 }, (_, i) => ({ g: R() < .3 ? 'B' : 'A', need: Math.exp(.6 * randn(R)), noise: Math.exp(.25 * randn(R)) }));
    const LEC = { A: [28.5, 39.6, 50.1, 58.9, 67.1, 78.8, 88.7, 101.5, 115.0, 152.2], B: [21.6, 29.3, 35.9, 45.5, 49.3, 57.4, 65.6, 74.2, 86.0, 117.0], thr: 124.8 };   // readmission_fairness_audit_2000.csv：依健康需求分 10 組的平均年花費（千元）
    function lec() {
      const chart = h('div'), pts = a => a.map((v, i) => [i + 1, v]);
      lc(chart, [{ pts: pts(LEC.A), color: '#2a7f78', w: 2.5, dots: true }, { pts: pts(LEC.B), color: '#c0392b', w: 2.5, dots: true }, { pts: [[1, LEC.thr], [10, LEC.thr]], color: '#b45309', w: 1.6 }], { w: 440, h: 240, xmin: 1, xmax: 10, ymin: 0, ymax: 160, xl: '健康需求（1＝最輕，10＝最重）', yl: '平均年花費（千元）', legend: [['都會區', '#2a7f78'], ['非都會區', '#c0392b'], ['前 200 名門檻 124.8', '#b45309']], yfmt: v => (+v).toFixed(0) });
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(chart, 460), h('div', null,
        kpi(['非都會區占全體', '30% (600／2,000)'], ['依花費選前 200 名', '11% (22 位)', 'bad'], ['依需求選前 200 名', '29% (58 位)', 'good']), h('div', { style: { height: '8px' } }),
        kpi(['需求最高 200 人中，都會區被選上', '80% (114／142)'], ['非都會區被選上', '36% (21／58)', 'bad']))),
        nt('同樣的健康需求，非都會區的花費約少四分之一。所以就算模型完美預測花費，名單還是偏了：病得一樣重，非都會區被選上的機會不到一半。錯的是標籤，不是準確度。', 'bad'),
        nt('選標籤時問自己：「這個指標，對哪一群人特別不準？為什麼？」', 'warn'));
    }
    function draw() {
      out.innerHTML = ''; sl.style.display = P.src === 'lec' ? 'none' : '';
      if (P.src === 'lec') { lec(); return; }
      D.forEach(d => { d.cost = d.need * (d.g === 'B' ? P.acc : 1) * d.noise; });
      const k = 200, byCost = D.slice().sort((a, b) => b.cost - a.cost).slice(0, k), byNeed = D.slice().sort((a, b) => b.need - a.need).slice(0, k);
      const shB = arr => arr.filter(d => d.g === 'B').length / arr.length;
      const sorted = D.slice().sort((a, b) => a.need - b.need), dec = i => sorted.slice(i * 200, i * 200 + 200);
      const mean = (arr, f) => arr.length ? arr.reduce((a, d) => a + f(d), 0) / arr.length : NaN;
      const lineFor = g => Array.from({ length: 10 }, (_, i) => [i + 1, mean(dec(i).filter(d => d.g === g), d => d.cost)]);
      const chart = h('div'); lc(chart, [{ pts: lineFor('A'), color: '#2a7f78', w: 2.5, dots: true }, { pts: lineFor('B'), color: '#c0392b', w: 2.5, dots: true }], { w: 440, h: 240, xmin: 1, xmax: 10, ymin: 0, xl: '真實健康需求（十分位，1＝最輕 10＝最重）', yl: '模型風險分數（預測花費）', legend: [['A 群', '#2a7f78'], ['B 群', '#c0392b']], yfmt: v => (+v).toFixed(1) });
      const gap = 1 - P.acc;
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(chart, 460), h('div', null,
        kpi(['B 群占全體', '30%'], ['計畫名單中 B 群（依花費選）', pct(shB(byCost)), shB(byCost) < .25 ? 'bad' : ''], ['若依真實需求選', pct(shB(byNeed)), 'good']), h('div', { style: { height: '8px' } }),
        kpi(['模型「預測花費」準不準', '完美（預測的就是花費）', 'good'], ['同樣需求下 B 群分數低', (gap * 100).toFixed(0) + '%', gap > .05 ? 'bad' : '']))),
        nt(gap < .05 ? '兩群就醫可近性相同時，花費是需求的好代理，名單比例也接近 30%。' : `同樣病得那麼重，B 群的分數卻比較低，因為路遠、請不了假、付不起，花費本來就少。模型學到「花費少」，名單就把它當成「需求低」。B 群在計畫名單中只占 ${pct(shB(byCost))}，依真實需求應有 ${pct(shB(byNeed))}。`, gap < .05 ? '' : 'bad'),
        nt('選標籤時問自己：「這個指標，對哪一群人特別不準？為什麼？」', 'warn'));
    }
    $('#w-label').append(ctl, out); draw();
  })();

  // ================= P03 =================
  (function () {
    const P = { c: .93, cam: false }; const ctl = h('div'), out = h('div');
    ctl.append(row(slider('原醫院：重症病人用攜帶式機器的比例（標記與重症的相關）', .5, .98, .01, () => P.c, v => P.c = +v.toFixed(2), draw, v => (v * 100).toFixed(0) + '%'), check('顯示 Grad-CAM 熱區', () => P.cam, v => P.cam = v, draw)));
    function cxr(sv, x, hot) { s('rect', { x, y: 10, width: 170, height: 170, rx: 8, fill: '#1d1d1d' }, sv); s('ellipse', { cx: x + 55, cy: 95, rx: 32, ry: 62, fill: '#555' }, sv); s('ellipse', { cx: x + 115, cy: 95, rx: 32, ry: 62, fill: '#555' }, sv); s('text', { x: x + 140, y: 30, 'font-size': 12, 'font-weight': 700, style: 'fill:#eee', text: 'PORT' }, sv);
      if (hot === 'lung') { s('circle', { cx: x + 118, cy: 125, r: 26, fill: 'rgba(255,60,30,.55)' }, sv); s('circle', { cx: x + 118, cy: 125, r: 14, fill: 'rgba(255,220,0,.6)' }, sv); }
      if (hot === 'mark') { s('circle', { cx: x + 152, cy: 26, r: 24, fill: 'rgba(255,60,30,.55)' }, sv); s('circle', { cx: x + 152, cy: 26, r: 12, fill: 'rgba(255,220,0,.6)' }, sv); } }
    function draw() { out.innerHTML = '';
      const lungIn = .82, lungEx = .81, markIn = P.c, markEx = .5, chosen = markIn > lungIn ? 'mark' : 'lung';
      const sv = svgBox(h('div'), 720, 200); cxr(sv, 20, P.cam ? 'lung' : null); cxr(sv, 270, P.cam ? 'mark' : null);
      s('text', { x: 105, y: 196, 'text-anchor': 'middle', 'font-size': 12.5, text: '模型甲：學會看肺野' }, sv); s('text', { x: 355, y: 196, 'text-anchor': 'middle', 'font-size': 12.5, text: '模型乙：學會看標記' }, sv);
      out.append(cap(sv.parentNode, 720), tbl(['', '原醫院內測準確率', '外院驗證準確率', '依內測分數會選誰？'], [['模型甲（看肺野）', pct(lungIn), pct(lungEx), chosen === 'lung' ? '◀ 選它' : ''], ['模型乙（看標記）', pct(markIn), pct(markEx), chosen === 'mark' ? '◀ 選它' : '']]),
        nt(chosen === 'mark' ? `標記在原醫院跟重症的相關高達 ${(P.c * 100).toFixed(0)}%：看標記的模型內測分數反而比較高，會被選上；到了外院（標記與病情無關），準確率掉到 ${pct(markEx)}。院內的測試資料和訓練資料來自同一家醫院，標記一樣有用，所以院內測試看不出問題，要用外院資料才看得到。` : '標記的相關性不夠強時，看肺野的模型勝出。但你事先不會知道資料裡有沒有捷徑，所以一定要做外部驗證。', chosen === 'mark' ? 'bad' : ''),
        P.cam ? '' : lbl('勾選「顯示 Grad-CAM 熱區」看兩個模型各在看哪裡。')); }
    $('#w-shortcut').append(ctl, out); draw();
  })();

  // ================= P04 =================
  (function () {
    const PT = [['王先生 84 歲', .72, '獨居、共病 5 項'], ['林女士 79 歲', .66, '剛出院一週、家屬白天上班'], ['陳先生 68 歲', .58, '糖尿病控制不佳'], ['黃女士 88 歲', .81, '失智、照顧者也是高齡'], ['張先生 55 歲', .18, '術後恢復良好、家人同住'], ['李女士 61 歲', .22, '規律回診'], ['吳先生 47 歲', .12, '首次住院'], ['蔡女士 70 歲', .35, '有居家護理']];
    let pol = 'roi'; const ctl = h('div'), out = h('div');
    ctl.append(row(seg([['roi', '管理者提議：低風險者優先'], ['need', '高風險者優先'], ['human', '高風險優先＋人工覆核']], () => pol, v => pol = v, draw)));
    function draw() { out.innerHTML = ''; const order = PT.map((p, i) => i).sort((a, b) => pol === 'roi' ? PT[a][1] - PT[b][1] : PT[b][1] - PT[a][1]), got = new Set(order.slice(0, 4));
      const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: '6px' } }, PT.map(([n, r, d], i) => box(n, h('div', null, h('div', null, '預測再入院 ', h('b', null, (r * 100).toFixed(0) + '%')), lbl(d), h('div', { style: { fontWeight: 700, color: got.has(i) ? 'var(--good)' : 'var(--muted)', marginTop: '4px' } }, got.has(i) ? '✓ 取得出院準備資源' : '—')), { bg: got.has(i) ? 'var(--good-soft)' : r > .6 ? '#fff6f4' : '#fff' })));
      out.append(g, nt(pol === 'roi' ? '模型沒有錯，但資源從最需要的人身上移開了。模型只回答「會不會再入院」，卻被拿來決定「值不值得幫」，中間少了一步由人負責的決定。' : pol === 'need' ? '同一個模型、同樣的預測，換一種用法，名單完全相反。' : '名單和「高風險者優先」一樣，差在有人做決定、寫下理由。有紀錄，責任才清楚。', pol === 'roi' ? 'bad' : '')); }
    $('#w-alloc').append(ctl, out); draw();
  })();

  // ================= P05 =================
  (function () {
    const S6 = [['① 問題定義', '把「醫療需求」代換成「醫療花費」', '有些人花費低，是因為路遠、請不了假、付不起，不是因為比較健康。'], ['② 資料蒐集', '誰有機會進入資料庫、誰沒有', '偏鄉、不常就醫的人資料少 → 模型對他們的預測容易不準。'], ['③ 標註', '標註者的主觀與不一致', '多人標註要算一致性（Kappa，M6）；標準答案本身可能有偏。'], ['④ 特徵選擇', '代理變數藏著受保護屬性', '郵遞區號、就醫院所、保險別，都可能透露居住地區與經濟狀況。'], ['⑤ 建模', '多數類主導，少數群被犧牲', '整體指標主要由人多的群體決定，人少的群體被平均掉。'], ['⑥ 部署使用', '使用者的過度信任', '看到分數就照做，不再自己判斷，這叫自動化偏誤。']];
    let k = 0; const out = h('div');
    function draw() { out.innerHTML = ''; const sv = svgBox(h('div'), 720, 120);
      S6.forEach(([t], i) => { const x = 6 + i * 119, on = i === k, g = s('g', { style: 'cursor:pointer' }, sv), lvl = (i + 1) / 6;
        s('rect', { x, y: 70 - lvl * 40, width: 108, height: 6 + lvl * 40, fill: `rgba(192,57,43,${.15 + lvl * .5})` }, g);
        s('rect', { x, y: 78, width: 108, height: 34, rx: 8, fill: on ? 'var(--accent)' : '#fff', stroke: '#2a7f78' }, g); s('text', { x: x + 54, y: 100, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, style: 'fill:' + (on ? '#fff' : '#222'), text: t }, g); g.addEventListener('click', () => { k = i; draw(); }); });
      s('text', { x: 6, y: 14, 'font-size': 12, style: 'fill:#c0392b', text: '紅色高度＝沿流程累積的偏誤（示意）：每一環都在前一環的基礎上再疊一層' }, sv);
      out.append(cap(sv.parentNode, 720), box(S6[k][0] + '：' + S6[k][1], S6[k][2], { bg: 'var(--accent-soft)' })); }
    $('#w-six').append(out); draw();
  })();

  // ================= P06 =================
  U.sorter('#w-btype', [
    ['資料只來自三家醫學中心，沒有偏鄉診所的病人', '選擇偏誤', '檢查資料涵蓋率，與服務區母體比對。'],
    ['兩家院所的血糖儀器校正不同，同樣的人量出來差一截', '測量偏誤', '按來源分組看分布是否一致。'],
    ['「是否需要轉介」的標籤，是由不同護理師憑經驗勾的', '標籤偏誤', '追問標籤怎麼來；算多人標註 Kappa。'],
    ['用「醫療花費」當「醫療需求」的標籤', '標籤偏誤', '最難發現的一種：答案本身就偏了。'],
    ['為 A 醫院訓練的模型，直接拿到 B 醫院用', '部署偏誤', '外部驗證、明訂適用範圍。'],
    ['線上問卷只有會用手機的人會填', '選擇偏誤', '不用手機的人，進不了資料庫。'],
  ], ['選擇偏誤', '測量偏誤', '標籤偏誤', '部署偏誤']);
  $('#w-bcheck').append(tbl(['類型', '檢查方法', '要看什麼數字', '發現問題怎麼辦'], [['選擇偏誤', '資料的人口結構 vs 服務區母體', '各年齡、地區的占比差多少', '補資料；或明訂適用範圍並揭露'], ['測量偏誤', '按資料來源（院所、儀器、期間）分組看分布', '各組平均、標準差、缺值率', '標準化轉換；或把來源當成特徵'], ['標籤偏誤', '追問「這個標籤實際上是怎麼產生的」', '多人標註的 Kappa 一致性', '重新定義標籤；多人標註並仲裁'], ['部署偏誤', '用另一機構／另一時期的資料測試', '外部驗證的表現掉多少', '限定適用範圍；或重新訓練']]), nt('「標籤怎麼來」最值得問，也最少人問。很多專題直接用資料附的標籤，沒有查過它代表什麼。', 'warn'));

  // ================= P07 =================
  (function () {
    /* 講義資料：readmission_fairness_audit_2000.csv，每人 2 個字元（郵遞區號・院所層級・保險別・年齡層・BMI 分級・是否非都會區） */
    const RAW = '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', DIM = [8, 3, 3, 3, 4], KEYS = ['zip', 'hosp', 'ins', 'age', 'bmi'], AB = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+/';
    const FE = { zip: ['郵遞區號（8 區）'], hosp: ['就醫院所層級'], ins: ['保險別'], age: ['年齡層（3 組）'], bmi: ['BMI 分級'] };
    const D = Array.from({ length: 2000 }, (_, i) => { let v = AB.indexOf(RAW[2 * i]) * 64 + AB.indexOf(RAW[2 * i + 1]); const d = { g: v % 2 }; v >>= 1; for (let j = 4; j >= 0; j--) { d[KEYS[j]] = v % DIM[j]; v = Math.floor(v / DIM[j]); } return d; });
    const on = { zip: true, hosp: false, ins: false, age: false, bmi: false }; const ctl = h('div'), out = h('div');
    ctl.append(row(...Object.keys(FE).map(k => check(FE[k][0], () => on[k], v => on[k] = v, draw))));
    function nb(keys) { if (!keys.length) return .5; const cnt = [{}, {}], n = [0, 0]; D.forEach(d => { n[d.g]++; keys.forEach(k => { const c = cnt[d.g]; c[k + d[k]] = (c[k + d[k]] || 0) + 1; }); });
      let tp = 0, tn = 0, P = 0, N = 0; D.forEach(d => { let l = 0; keys.forEach(k => { l += Math.log(((cnt[1][k + d[k]] || 0) + 1) / (n[1] + DIM[KEYS.indexOf(k)])) - Math.log(((cnt[0][k + d[k]] || 0) + 1) / (n[0] + DIM[KEYS.indexOf(k)])); }); const yh = l >= 0 ? 1 : 0; if (d.g) { P++; if (yh) tp++; } else { N++; if (!yh) tn++; } }); return (tp / P + tn / N) / 2; }
    function draw() { out.innerHTML = ''; const keys = Object.keys(on).filter(k => on[k]), ba = nb(keys);
      const single = Object.keys(FE).map(k => [FE[k][0], nb([k])]).sort((a, b) => b[1] - a[1]);
      const bars = h('div'); U.hbars(bars, single.map(([n, v]) => ({ label: n, value: v, color: v > .85 ? '#c0392b' : v > .62 ? '#e0a34a' : '#2a7f78' })), { max: 1, lw: 130, fmt: v => v.toFixed(2) });
      out.append(h('div', { class: 'grid2', style: { alignItems: 'start' } }, h('div', null, kpi(['用勾選欄位預測「非都會區」的平衡準確率', ba.toFixed(2), ba > .85 ? 'bad' : ba > .62 ? '' : 'good']), nt(ba > .85 ? '代理很強：就算沒有「地區」欄位，也能從這些欄位猜出來。' : ba > .62 ? '有一定的代理能力。請拆到各群看表現差異，也可以拿掉可疑欄位重跑一次。' : '幾乎猜不出來：這些欄位對「地區」的代理能力很弱。', ba > .85 ? 'bad' : '')), h('div', null, ttl('單一欄位的代理強度'), bars)),
        nt('敏感欄位可以不放進模型，但要留著做稽核。試試看：院所層級單獨用是 0.74，加上保險別和年齡層還是 0.74，加欄位不一定猜得更準。', 'warn')); }
    $('#w-proxy').append(ctl, out); draw();
  })();

  // ================= P08 =================
  (function () {
    const G = { A: { P: 200, k: 1.386 }, B: { P: 100, k: 1.145 } }, NTOT = 1000;
    const TP = (g, n) => Math.min(n, G[g].P * (1 - Math.exp(-G[g].k * n / G[g].P)));
    const nForRecall = (g, r) => -G[g].P / G[g].k * Math.log(1 - r);
    const nForPrec = (g, p) => { let lo = 1, hi = NTOT; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (TP(g, m) / m > p) lo = m; else hi = m; } return lo; };
    const P = { mode: 'dp', nA: 200, nB: 200 }; const ctl = h('div'), out = h('div');
    function build() { ctl.innerHTML = ''; ctl.append(row(seg([['dp', '① 人口平價（選出率相同）'], ['pp', '② 預測平價（精確率相同）'], ['eo', '③ 機會均等（召回率相同）'], ['free', '自己調']], () => P.mode, v => { P.mode = v; P.nA = 200; P.nB = v === 'dp' ? 200 : v === 'pp' ? Math.round(nForPrec('B', TP('A', 200) / 200)) : v === 'eo' ? Math.round(nForRecall('B', TP('A', 200) / 200)) : P.nB; }, () => { build(); draw(); })), P.mode === 'free' ? row(slider('A 群選出人數', 20, 600, 5, () => P.nA, v => P.nA = v, draw), slider('B 群選出人數', 20, 600, 5, () => P.nB, v => P.nB = v, draw)) : ''); }
    function draw() { out.innerHTML = ''; const m = g => { const n = g === 'A' ? P.nA : P.nB, tp = Math.round(TP(g, n)); return { sel: n / NTOT, rec: tp / G[g].P, prec: tp / n, n, tp }; }, a = m('A'), b = m('B');
      const W = 720, H = 230, sv = svgBox(h('div'), W, H), y = v => 190 - v * 160, M = [['選出率', 'sel'], ['召回率', 'rec'], ['精確率', 'prec']];
      [0, .25, .5, .75, 1].forEach(t => { s('line', { x1: 40, x2: W - 10, y1: y(t), y2: y(t), class: 'grid' }, sv); s('text', { x: 34, y: y(t) + 4, 'text-anchor': 'end', 'font-size': 11, text: t.toFixed(2) }, sv); });
      M.forEach(([n, k], i) => { const x0 = 70 + i * 220; [[a, '#2a7f78', 'A'], [b, '#c0392b', 'B']].forEach(([o, c, g], j) => { const v = o[k], x = x0 + j * 70; s('rect', { x, y: y(v), width: 56, height: 190 - y(v), fill: c, rx: 3 }, sv); s('text', { x: x + 28, y: y(v) - 5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, text: v.toFixed(3) }, sv); s('text', { x: x + 28, y: 206, 'text-anchor': 'middle', 'font-size': 11.5, text: g + ' 群' }, sv); });
        const eq = Math.abs(a[k] - b[k]) < .02; s('text', { x: x0 + 63, y: 224, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, style: 'fill:' + (eq ? '#2f7d4f' : '#c0392b'), text: `${n} ${eq ? '○ 相同' : '× 不同'}` }, sv); });
      const msg = { dp: `兩群都選 ${a.n} 人，選出率相同。但 B 群精確率只有 ${b.prec.toFixed(3)}——被選中的人，超過一半不會再入院。`, pp: `兩群精確率都約 ${a.prec.toFixed(3)}。但 B 群召回率只有 ${b.rec.toFixed(3)}——會再入院的人，有較多被漏掉。`, eo: `兩群召回率都約 ${a.rec.toFixed(3)}：真正需要的人在每一群被抓到的比例一樣。代價是 B 群精確率 ${b.prec.toFixed(3)}、選出率也不同。`, free: '試著讓三根長條同時相等——盛行率不同時做不到。' }[P.mode];
      out.append(cap(sv.parentNode, 720), tbl(['', '選出人數', '命中（真的會再入院）', '盛行率'], [['A 群', Math.round(a.n), Math.round(a.tp), '20%'], ['B 群', Math.round(b.n), Math.round(b.tp), '10%']]), nt(msg, P.mode === 'eo' ? '' : 'warn'),
        nt('盛行率不同時，任兩項可以湊到一樣，三項一起就不行。所以不要說「我們的模型很公平」，要說「我們選擇以 ○○ 為準，因為……」，寫進模型卡，由負責的人簽核。')); }
    build(); $('#w-fair').append(ctl, out); draw();
  })();
  U.sorter('#w-fairpick', [
    ['癌症篩檢：漏掉一個真正生病的人代價最高', '機會均等', '各群召回率相同。篩檢最常優先考慮這一種。'],
    ['免費健檢名額要公平分給各區', '人口平價', '各群被選中的比例相同。'],
    ['居家訪視人力極有限，每次誤報都浪費一趟', '預測平價', '各群精確率相同：被選中的人，真的需要的比例一樣。'],
    ['再入院高風險名單，目標是不漏掉需要出院準備的人', '機會均等', '各群召回率相同：需要的人，被找到的比例一樣。'],
  ], ['人口平價', '機會均等', '預測平價'], '還有第四種「個體公平」：相似的人得到相似的對待。但「什麼叫相似」要由人先定義。');

  // ================= P09 =================
  (function () {
    const D = [['整體', 5000, .842, .777, .664, .184], ['未滿 65 歲', 1800, .861, .844, .718, .142], ['65–79 歲', 2100, .848, .796, .672, .191], ['80 歲以上', 1100, .771, .683, .599, .238], ['男性', null, .851], ['女性', null, .833], ['都會區', 3900, .858, .803, .682, .176], ['非都會區', 1100, .782, .700, .610, .212]];
    let met = 2, gap = .07; const ctl = h('div'), out = h('div');
    ctl.append(row(seg([[2, 'AUC'], [3, 'Recall'], [4, 'Precision']], () => met, v => met = v, draw), slider('與整體差距超過多少就標記', .02, .1, .01, () => gap, v => gap = +v.toFixed(2), draw, v => (+v).toFixed(2))));
    function draw() { out.innerHTML = ''; const rows = D.filter(r => r[met] != null), all = D[0][met];
      const W = 720, H = 30 + rows.length * 28, sv = svgBox(h('div'), W, H), x0 = 110, xs = v => x0 + (v - .55) / .35 * 520;
      [.6, .7, .8, .9].forEach(t => { s('line', { x1: xs(t), x2: xs(t), y1: 8, y2: H - 18, class: 'grid' }, sv); s('text', { x: xs(t), y: H - 4, 'text-anchor': 'middle', 'font-size': 11, text: t.toFixed(1) }, sv); });
      rows.forEach((r, i) => { const v = r[met], y = 12 + i * 28, bad = all - v > gap, c = i === 0 ? '#7a7a7a' : bad ? '#c0392b' : all - v > gap / 2 ? '#e0a34a' : '#2a7f78'; s('text', { x: x0 - 8, y: y + 14, 'text-anchor': 'end', 'font-size': 12.5, 'font-weight': bad ? 700 : 400, text: r[0] }, sv); s('rect', { x: xs(.55), y: y + 2, width: xs(v) - xs(.55), height: 18, rx: 3, fill: c }, sv); s('text', { x: xs(v) + 6, y: y + 15, 'font-size': 12, style: 'font-family:var(--mono)', text: v.toFixed(3) }, sv); });
      s('line', { x1: xs(all), x2: xs(all), y1: 6, y2: H - 18, stroke: '#333', 'stroke-dasharray': '4 3' }, sv);
      const flagged = rows.slice(1).filter(r => all - r[met] > gap).map(r => r[0]);
      out.append(cap(sv.parentNode, 720), tbl(['子群體', 'n', 'AUC', 'Recall', 'Precision', '實際陽性率'], D.filter(r => r[1]).map(r => [r[0], r[1].toLocaleString(), r[2].toFixed(3), r[3].toFixed(3), r[4].toFixed(3), r[5].toFixed(3)])),
        nt(flagged.length ? `超過門檻的子群體：${flagged.join('、')}。讀表時問三件事：① 差多少？② 是不是人太少（例如 1,100 對 3,900）？③ 是不是陽性率不同（例如 0.238 對 0.142）？陽性率不同，精確率本來就會不同。` : '目前門檻下沒有子群體被標記——試著把門檻調小，或切換指標。', flagged.length ? 'warn' : ''),
        nt('發現落差之後：技術上補資料、加權、調整門檻；流程上，這兩群的預測一律請人覆核；文件上，把整張表放進模型卡和簡報。')); }
    $('#w-audit').append(ctl, out); draw();
  })();

  // ================= P10 =================
  U.sorter('#w-fix', [
    ['對少數群重抽樣或重加權，調整訓練資料的組成', '前處理', '任何模型都能用；但重複抽樣可能讓模型死背，標籤本身有偏時也救不了。'],
    ['把公平性當成損失函數的一部分（公平性正則化）', '訓練中', '直接針對公平指標；但要改演算法，較難做。'],
    ['80 歲以上族群用較低的決策門檻', '後處理', '最容易做；但「不同群、不同標準」可能有爭議。'],
    ['80 歲以上與非都會區的預測一律加註「建議人工覆核」', '流程', '不改模型只改流程，成本低，馬上能做。'],
    ['跨機構合作，把高齡族群樣本補到可靠的最低量', '流程', '收新資料要靠跨機構的流程。最根本，也最少人做。'],
    ['在模型卡寫明「80 歲以上表現較差，不建議單獨依賴」', '流程', '公開限制，讓使用者自己判斷要不要用。'],
  ], ['前處理', '訓練中', '後處理', '流程'], '80 歲以上用較低的門檻，是補償資料太少，還是差別待遇？說出你的理由。');
})();

;(()=>{
const w=document.querySelector('#w-fold'),sel=w.querySelector('select'),rows=[[109, 174], [149, 273]];
function draw(){const [tp,n]=rows[sel.selectedIndex];w.querySelector('p').textContent='選出 '+n+' 人，真陽性 '+tp+' 人，漏報 '+(240-tp)+' 人，誤報 '+(n-tp)+' 人。召回率 '+(tp/240).toFixed(3)+'，精確率 '+(tp/n).toFixed(3)+'。'}
sel.onchange=draw;draw();
})();
