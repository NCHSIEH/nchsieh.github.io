/* M0 第四輪（2026-12-12）：具體化與圖解補強
   w-skills（p01）、w-hype（p04）、w-five（p05）、w-branch（p06）、w-opmap（p09）、w-scopewalk（p10）、w-think（p12）
   另修：p06 包含圖垂直置中留白、p11 題目健檢卡片文字溢出 */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, Store } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const card = (...c) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)' } }, ...c);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null, style: o.style || null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null }, sv);
  function arrowDef(sv, id, color) { const d = s('defs', null, sv); const m = s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d); s('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }, m); return `url(#${id})`; }

  /* ---------- 小修正 ---------- */
  const fixCss = h('style', null, '#w-thread label.ctl{white-space:normal;align-items:flex-start}#w-thread .grid2>div{min-width:0}#w-nest .grid2{align-items:start!important}.m0f-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m0f-sv svg.chart{min-width:680px}}');
  document.head.append(fixCss);

  /* ========== P01 AI 時代：哪些工作變快、哪些更值錢（講義第 9 頁） ========== */
  (function () {
    const box = $('#w-skills'); if (!box) return;
    const TASKS = [
      ['寫資料清理與轉換腳本', 'imp', 10, 3], ['畫探索圖表、寫摘要初稿', 'imp', 6, 2], ['查語法、除錯', 'imp', 8, 2], ['套用標準模型管線', 'imp', 6, 2],
      ['界定問題：訪談使用者', 'jud', 6, 6], ['揪出資料洩漏、混淆、錯誤標籤', 'jud', 4, 5], ['依誤報／漏診代價設門檻與護欄', 'jud', 3, 4]];
    const ROLES = [
      ['臨床／長照專家', '你們的起點', ['定義現場痛點與「預測後能做什麼」', '檢核結果在生理與照護上說不說得通', '承擔最後決策'], C.amber],
      ['資料科學／分析人員', '本課要補的那一塊', ['資料清理、特徵工程、建模', '跨院外部驗證、偏誤檢核', '把結果講成決策語言'], C.accent],
      ['醫院資訊室（IT）', '讓系統真的上得去', ['權限審查、去識別化', 'EHR／長照系統串接', '院內本地端安全部署'], C.blue]];
    let yr = '2026', role = 0; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const k = yr === '2022' ? 2 : 3;
      const imp = TASKS.filter(t => t[1] === 'imp').reduce((a, t) => a + t[k], 0), jud = TASKS.filter(t => t[1] === 'jud').reduce((a, t) => a + t[k], 0);
      out.append(h('div', { class: 'row' }, seg([['2022', '2022：多半手工做'], ['2026', '2026：AI 輔助實作']], () => yr, v => yr = v, draw)));
      const W = 820, rh = 30, top = 26, H = top + TASKS.length * rh + 54; const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H); out.append(sv.parentNode);
      const lw = 250, x = v => lw + v / 10 * (W - lw - 70);
      T(sv, lw, 14, '每月工時（小時，教學示意）', { c: 'var(--muted)', fs: 12 });
      [0, 2, 4, 6, 8, 10].forEach(t => { L(sv, x(t), top - 4, x(t), top + TASKS.length * rh, { c: C.line, w: 1 }); T(sv, x(t), top + TASKS.length * rh + 14, t, { a: 'middle', c: 'var(--muted)', fs: 11 }); });
      TASKS.forEach((t, i) => {
        const y = top + i * rh, col = t[1] === 'imp' ? C.gray : C.accent;
        if (i === 4) L(sv, 0, y - 3, W, y - 3, { c: C.line2 || '#cdd8e8', w: 1, dash: '4 3' });
        T(sv, lw - 10, y + 18, t[0], { a: 'end', fs: 13 });
        if (yr === '2026') R(sv, x(0), y + 6, x(t[2]) - x(0), rh - 12, { f: 'none', st: C.gray, dash: '3 3', rx: 3 });
        R(sv, x(0), y + 6, x(t[k]) - x(0), rh - 12, { f: col, st: col, rx: 3 });
        T(sv, x(t[k]) + 6, y + 19, t[k] + ' 小時' + (yr === '2026' && t[3] !== t[2] ? `（原 ${t[2]}）` : ''), { fs: 12, c: t[1] === 'imp' ? 'var(--muted)' : C.accent, w: 600 });
      });
      const ly = top + TASKS.length * rh + 34;
      R(sv, lw, ly - 10, 12, 12, { f: C.gray, st: C.gray, rx: 2 }); T(sv, lw + 18, ly, '① 實作層：AI 正在加速', { fs: 12 });
      R(sv, lw + 200, ly - 10, 12, 12, { f: C.accent, st: C.accent, rx: 2 }); T(sv, lw + 218, ly, '② 判斷與設計層：AI 無法代勞，出錯由人承擔', { fs: 12 });
      const share = jud / (imp + jud) * 100;
      out.append(h('div', { class: 'kpi', style: { margin: '8px 0' } },
        h('div', null, h('div', { class: 'k' }, '總工時'), h('div', { class: 'v' }, (imp + jud) + ' 小時')),
        h('div', null, h('div', { class: 'k' }, '實作層'), h('div', { class: 'v' }, imp + ' 小時')),
        h('div', null, h('div', { class: 'k' }, '判斷層占比'), h('div', { class: 'v good' }, share.toFixed(0) + '%'))));
      out.append(note(yr === '2022'
        ? `總共 ${imp + jud} 小時，判斷層只占 ${share.toFixed(0)}%——大部分時間花在寫腳本和除錯。切到 2026 看看。`
        : `實作層從 30 小時降到 ${imp} 小時，但判斷層不減反增（13 → ${jud} 小時）：產出變快、變多，要檢查的結果也跟著變多。判斷層占比升到 ${share.toFixed(0)}%——AI 降低了「工具」的門檻，沒有降低「統計判讀」與「領域知識」的門檻。`));
      // 三人協作
      out.append(h('div', { style: { fontWeight: 700, margin: '14px 0 4px' } }, '醫療 AI 真實分工：沒人需要全能，關鍵是能對話'));
      const W2 = 820, H2 = 170; const sv2 = svgBox(h('div', { class: 'm0f-sv' }), W2, H2); out.append(sv2.parentNode);
      const pos = [[150, 85], [410, 85], [670, 85]];
      L(sv2, 235, 70, 325, 70, { c: C.gray }); L(sv2, 495, 70, 585, 70, { c: C.gray });
      T(sv2, 280, 62, '痛點、合理性', { a: 'middle', fs: 11, c: 'var(--muted)' }); T(sv2, 280, 92, '分數、依據', { a: 'middle', fs: 11, c: 'var(--muted)' });
      T(sv2, 540, 62, '模型、規格', { a: 'middle', fs: 11, c: 'var(--muted)' }); T(sv2, 540, 92, '權限、串接', { a: 'middle', fs: 11, c: 'var(--muted)' });
      ROLES.forEach((r, i) => {
        const [cx, cy] = pos[i], on = i === role;
        const g = s('g', { style: 'cursor:pointer' }, sv2); g.onclick = () => { role = i; draw(); };
        R(g, cx - 85, cy - 45, 170, 90, { f: on ? r[3] : '#fff', st: r[3], sw: 2, rx: 12 });
        T(g, cx, cy - 8, r[0], { a: 'middle', fs: 14, w: 700, c: on ? '#fff' : r[3] });
        T(g, cx, cy + 16, r[1], { a: 'middle', fs: 12, c: on ? '#fff' : 'var(--muted)' });
      });
      T(sv2, 410, 160, '點方塊看各自負責什麼', { a: 'middle', fs: 11, c: 'var(--faint)' });
      const r = ROLES[role];
      out.append(card(h('b', { style: { color: r[3] } }, r[0]), h('ul', { style: { margin: '4px 0 0 1.2em', padding: 0, fontSize: '14.5px' } }, r[2].map(t => h('li', null, t)))));
      out.append(src('工時為教學示意（依講義第 9 頁的分層整理）。實際數據：Anaconda State of Data Science 第 7 屆（2025/1）有 67% 受訪者用 AI 輔助清理、視覺化與分析；Stanford AI Index 2026 指出「技術能力」與「驗證治理」的落差正在擴大。對應講義 M0 第 9 頁。'));
    }
    box.append(out); draw();
  })();

  /* ========== P04 熱門但不急：定位圖（講義第 79 頁） ========== */
  (function () {
    const box = $('#w-hype'); if (!box) return;
    const P = [
      ['提示詞＋流程約束', 0.6, 2.0, 1, '把任務、格式、禁止事項寫清楚，用流程把模型關在框裡。', 'W12–W13、M7'],
      ['Dify RAG 知識庫', 2.4, 1.45, 1, '把規定、指引、衛教手冊放進知識庫，答案可標來源。', 'W14、M8'],
      ['單一 Agent＋人在迴路', 1.4, 0.8, 1, '一個 Agent 查資料、算分數、草擬建議，最後由人確認送出。', 'W15、M8'],
      ['現成小模型 Ollama', 1.6, 3.0, 1, '下載現成小模型在自己電腦跑，資料不出機構。', 'W12、M7'],
      ['多代理編排框架', 5.2, 5.3, 0, '多個 Agent 分工、互相交辦。', '單一 Agent 都還沒穩，多個只會更難除錯。', '單一 Agent 已穩定上線、真的需要分工時'],
      ['向量資料庫底層調校', 5.6, 6.6, 0, '索引結構、相似度演算法、分段策略的細部調整。', 'Dify 已經封裝好，預設值夠用。', '知識庫大到檢索變慢或常抓錯段落時'],
      ['MLOps 工具鏈', 6.6, 4.6, 0, '模型版本控管、自動重訓、上線監控。', '先要有值得部署的模型。', '模型要給多科室天天用、要追版本與監控時'],
      ['多模態模型微調', 7.2, 7.4, 0, '用成對的影像＋文字資料調整模型。', '需要大量成對的多模態標註。', '有大量已標註的影像報告配對、且現成模型不夠用時'],
      ['模型蒸餾與量化', 8.2, 5.8, 0, '把大模型壓成小模型、降低精度換速度。', '直接選現成的小模型就好。', '要把自己訓練的模型放進手機或邊緣設備時'],
      ['RLHF 人類回饋強化學習', 8.7, 8.2, 0, '用人類偏好排序來調整模型行為。', '屬於「做模型」的工作。', '留給模型廠；你會是使用者與微調者'],
      ['從頭預訓練大模型', 9.4, 9.3, 0, '從零開始用巨量文本訓練基礎模型。', '需要數百萬到數億美元的算力。', '留給模型廠']];
    const SIT = [
      ['我想讓 LLM 回答時依照院內規定', 1, '先用 RAG 知識庫：把規定文件放進去，答案附出處。不用微調模型。'],
      ['我的單一 Agent 已穩定，想拆成「查資料」與「寫報告」兩個分工', 4, '這時才值得看多代理編排——前提是單一 Agent 已經穩定。'],
      ['知識庫放了上萬份文件，常抓錯段落', 5, '這時回頭學向量庫與分段策略的調校。'],
      ['模型要給 8 個科室每天用，還要追蹤準確率有沒有掉', 6, '這時再學 MLOps：版本控管、監控、重訓。'],
      ['想讓模型更懂台灣醫療用語', 0, '先試提示詞（給術語表與範例）＋RAG；兩者都不夠時，再考慮微調。']];
    let sel = 0, sit = -1; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const W = 820, H = 380, m = { l: 96, r: 20, t: 16, b: 46 };
      const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H); out.append(sv.parentNode);
      const X = v => m.l + v / 10 * (W - m.l - m.r), Y = v => H - m.b - v / 10 * (H - m.t - m.b);
      R(sv, m.l, m.t, W - m.l - m.r, H - m.t - m.b, { f: '#f7faff', st: C.line, rx: 4 });
      R(sv, X(0.15), Y(4.1), X(4.6) - X(0.15), Y(0.15) - Y(4.1), { f: 'rgba(47,125,79,.10)', st: C.good, sw: 2, rx: 10 });
      T(sv, X(0.3), Y(3.75), '本課先做紮實（Phase C）', { fs: 12, w: 700, c: C.good });
      const ar = arrowDef(sv, 'hpar', C.gray);
      L(sv, m.l, H - m.b + 22, W - m.r, H - m.b + 22, { c: C.gray, m: ar });
      T(sv, m.l, H - m.b + 38, '應用端（你）', { fs: 12, c: 'var(--muted)' }); T(sv, W - m.r, H - m.b + 38, '模型開發／工程端', { a: 'end', fs: 12, c: 'var(--muted)' });
      L(sv, m.l - 26, H - m.b, m.l - 26, m.t, { c: C.gray, m: ar });
      T(sv, m.l - 34, H - m.b - 4, '現在要會', { a: 'end', fs: 12, c: 'var(--muted)' }); T(sv, m.l - 34, m.t + 12, '以後再學', { a: 'end', fs: 12, c: 'var(--muted)' });
      const hiIdx = sit >= 0 ? SIT[sit][1] : -1;
      P.forEach((p, i) => {
        const cx = X(p[1]), cy = Y(p[2]), on = i === sel, hi = i === hiIdx, col = p[3] ? C.good : C.amber;
        const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { sel = i; draw(); };
        if (hi) s('circle', { cx, cy, r: 17, fill: 'none', stroke: C.bad, 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }, g);
        s('circle', { cx, cy, r: on ? 10 : 7, fill: on ? col : '#fff', stroke: col, 'stroke-width': 2.5 }, g);
        const right = p[1] < 7.5;
        T(g, cx + (right ? 14 : -14), cy + 4, p[0], { a: right ? 'start' : 'end', fs: 12.5, w: on ? 700 : 500, c: on ? col : 'var(--ink)' });
      });
      const p = P[sel];
      out.append(card(h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, p[0]), h('span', { class: 'tag ' + (p[3] ? 'good' : 'amber') }, p[3] ? '本課要會' : '先不急')),
        h('div', { style: { fontSize: '14.5px', marginTop: '4px' } }, p[4]),
        p[3] ? h('div', { style: { fontSize: '14px', marginTop: '4px', color: 'var(--accent-ink)' } }, '本課對應：' + p[5])
          : h('div', { style: { fontSize: '14px', marginTop: '4px' } }, h('span', { style: { color: C.amber, fontWeight: 600 } }, '為什麼不急：'), p[5], h('br'), h('span', { style: { color: C.accent, fontWeight: 600 } }, '什麼時候回頭學：'), p[6])));
      out.append(h('div', { style: { fontWeight: 700, margin: '14px 0 6px' } }, '換你判斷：遇到這些情況，該學哪一項？'));
      const row = h('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } });
      SIT.forEach((q, i) => { const b = h('button', { class: 'btn' + (i === sit ? ' primary' : ''), style: { justifyContent: 'flex-start', textAlign: 'left' } }, q[0]); b.onclick = () => { sit = i; sel = q[1]; draw(); }; row.append(b); });
      out.append(row);
      if (sit >= 0) out.append(note(SIT[sit][2] + '（圖上紅色虛線圈）'));
      else out.append(note('判斷準則只有一條：這項技術解決的問題，是不是你現在真的遇到的？不是的話，知道它存在就夠了。'));
      out.append(src('位置為課程定位示意，不是量化評分。對應講義 M0 第 79 頁。'));
    }
    box.append(out); draw();
  })();

  /* ========== P05 健康照護的五個具體場景（講義第 84 頁） ========== */
  (function () {
    const box = $('#w-five'); if (!box) return;
    const SC = [
      { t: '再入院風險預測', k: '二元分類', inp: '表格：檢驗值、共病、住院史', tech: ['邏輯斯迴歸、決策樹', '集成學習', '不平衡處理＋門檻調整'], outp: '每人一個風險分數', wk: [5], unit: 'M2-2、M4', msg: '輸入每一列是一位出院病人、每一欄是一個數字；輸出是一個 0–1 的分數，個管師依分數排序決定先訪視誰。' },
      { t: '病人分群與照護路徑', k: '分群（無標籤）', inp: '表格：只用特徵 X', tech: ['K-Means、階層式分群', 'PCA 降維', '群組詮釋'], outp: '3–5 個族群＋各自照護重點', wk: [6], unit: 'M3', msg: '不使用目標 y，演算法只看誰跟誰相似；分完群之後，還要靠領域知識替每一群取名字、訂照護重點。' },
      { t: '醫學影像輔助判讀', k: '影像分類', inp: '影像：X 光、眼底、切片', tech: ['CNN', '遷移學習', 'Fine-tune'], outp: '類別＋可疑區域熱圖', wk: [9], unit: 'M5', msg: '輸入是像素矩陣；輸出除了類別，還要有熱圖告訴醫師「模型是看哪裡判斷的」，醫師才能核對。' },
      { t: '病歷文本摘要與分類', k: '文字分類與生成', inp: '文字：病程、交班、主訴', tech: ['TF-IDF、情感分析', 'LLM 摘要', '提示詞工程'], outp: '摘要草稿＋分類標籤', wk: [11, 12], unit: 'M6、M7', msg: '輸入是一段自由文字；輸出是「草稿」——摘要可能漏掉否定詞或編出不存在的數字，所以一定要人核對。' },
      { t: '長照給付與照護決策支援', k: '知識檢索＋多步驟決策', inp: '規定文件＋評估紀錄', tech: ['RAG 知識庫、Workflow', 'Agent 工具調用', '人在迴路 HITL'], outp: '附依據的建議，人確認後送出', wk: [14, 15], unit: 'M8', msg: '輸入同時有規定文件和個案紀錄；輸出是附出處的建議，按「確認」的是個管師，不是系統。' }];
    let cur = 0; const out = h('div');
    function xray(sv, x, y, w, hh) {
      const n = 16, cw = w / n, ch = hh / n, r = U.rng(11);
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        const u = (a + .5) / n, v = (b + .5) / n; let g = 70;
        if (Math.abs(u - .5) < .42 && v > .08) g = 150;
        const lung = (cx) => ((u - cx) / .17) ** 2 + ((v - .55) / .36) ** 2 < 1;
        if (lung(.3) || lung(.7)) g = 45;
        if (Math.abs(u - .5) < .05) g = 215;
        if (((u - .7) / .1) ** 2 + ((v - .62) / .11) ** 2 < 1) g = 135;
        g = Math.max(15, Math.min(240, g + (r() - .5) * 30)) | 0;
        R(sv, x + a * cw, y + b * ch, cw + .3, ch + .3, { f: `rgb(${g},${g},${g})`, st: 'none', rx: 0 });
      }
    }
    function inputArt(sv, i, x, y) {
      if (i === 0 || i === 1) {
        const cols = i === 0 ? ['年齡', '共病', '住院史', 'Hb', '再入院'] : ['年齡', 'ADL', '共病', '獨居', ''];
        const rows = i === 0 ? [['82', '4', '3', '9.8', '是'], ['67', '1', '0', '13.2', '否'], ['75', '3', '2', '10.5', '是'], ['58', '0', '1', '14.0', '否']] : [['82', '45', '4', '是'], ['67', '90', '1', '否'], ['75', '60', '3', '是'], ['58', '95', '0', '否']];
        const n = i === 0 ? 5 : 4, cw = 44;
        cols.slice(0, n).forEach((c, j) => { R(sv, x + j * cw, y, cw, 22, { f: j === 4 ? '#fde9d4' : '#eef3fa', st: C.line, rx: 0 }); T(sv, x + j * cw + cw / 2, y + 15, c, { a: 'middle', fs: 11, w: 600, c: j === 4 ? C.amber : 'var(--muted)' }); });
        rows.forEach((r, k) => r.slice(0, n).forEach((v, j) => { R(sv, x + j * cw, y + 22 + k * 22, cw, 22, { f: j === 4 ? '#fef6ec' : '#fff', st: C.line, rx: 0 }); T(sv, x + j * cw + cw / 2, y + 37 + k * 22, v, { a: 'middle', fs: 11.5 }); }));
        if (i === 1) T(sv, x + n * cw / 2, y + 132, '沒有「答案」欄', { a: 'middle', fs: 11.5, c: C.bad, w: 600 });
        else T(sv, x + n * cw / 2, y + 132, '最後一欄＝答案 y', { a: 'middle', fs: 11.5, c: C.amber, w: 600 });
      } else if (i === 2) {
        xray(sv, x, y, 176, 132);
        T(sv, x + 88, y + 148, '胸部 X 光（16×16 像素示意）', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
      } else if (i === 3) {
        R(sv, x, y, 200, 125, { f: '#fff' });
        ['病程紀錄 12/10', '病人主訴胸悶，否認胸痛。', '夜間 SpO2 降至 91%，', '給予 O2 2L/min 後回升。', '家屬詢問出院時間，', '明日復查胸部 X 光。'].forEach((t, k) => T(sv, x + 10, y + 20 + k * 18, t, { fs: k ? 11.5 : 11, w: k ? 400 : 700, c: k ? 'var(--ink)' : 'var(--muted)' }));
      } else {
        [['長照給付規定', '3.0 版 §4'], ['照顧計畫指引', '附錄三'], ['王伯伯評估紀錄', 'ADL 60→45']].forEach(([a, b], k) => { const xx = x + k * 14, yy = y + k * 44; R(sv, xx, yy, 200, 36, { f: k === 2 ? '#e8f0fa' : '#fff', st: k === 2 ? C.blue : '#cdd8e8' }); T(sv, xx + 10, yy + 23, a, { fs: 12.5, w: 700 }); T(sv, xx + 190, yy + 23, b, { a: 'end', fs: 11, c: 'var(--muted)' }); });
        T(sv, x, y + 148, '上兩份＝規定文件；藍色＝個案紀錄', { fs: 11, c: 'var(--muted)' });
      }
    }
    function outputArt(sv, i, x, y) {
      if (i === 0) {
        [['P01 82 歲', .78], ['P03 75 歲', .64], ['P02 67 歲', .21], ['P04 58 歲', .09]].forEach(([n, p], k) => { const yy = y + k * 30; T(sv, x, yy + 15, n, { fs: 11.5 }); R(sv, x + 72, yy + 4, 110, 14, { f: '#eef3fa', st: 'none', rx: 3 }); R(sv, x + 72, yy + 4, 110 * p, 14, { f: p > .5 ? C.bad : C.good, st: 'none', rx: 3 }); T(sv, x + 188, yy + 15, p.toFixed(2), { fs: 11.5, w: 700, c: p > .5 ? C.bad : C.good }); });
        T(sv, x, y + 136, '排序後：今天先訪視前 2 位', { fs: 11.5, c: C.accent, w: 600 });
      } else if (i === 1) {
        const r = U.rng(3), cs = [[40, 40, C.accent, '高齡獨居群'], [140, 50, C.amber, '多重共病群'], [90, 105, C.blue, '輕度失能群']];
        cs.forEach(([cx, cy, col]) => { for (let k = 0; k < 14; k++) s('circle', { cx: x + cx + U.randn(r) * 13, cy: y + cy + U.randn(r) * 10, r: 3.5, fill: col, opacity: .85 }, sv); });
        cs.forEach(([cx, cy, col, n]) => T(sv, x + cx, y + cy + (cy > 80 ? 30 : -22), n, { a: 'middle', fs: 11, w: 700, c: col }));
      } else if (i === 2) {
        xray(sv, x, y, 136, 104);
        s('ellipse', { cx: x + 136 * 0.70, cy: y + 104 * 0.62, rx: 16, ry: 15, fill: 'rgba(192,57,43,.45)', stroke: C.bad, 'stroke-width': 1.5 }, sv);
        T(sv, x + 145, y + 30, '疑似肺炎', { fs: 12, w: 700, c: C.bad }); T(sv, x + 145, y + 48, '機率 0.86', { fs: 11.5, c: C.bad }); T(sv, x + 145, y + 70, '紅區＝模型', { fs: 11, c: 'var(--muted)' }); T(sv, x + 145, y + 85, '看的位置', { fs: 11, c: 'var(--muted)' });
      } else if (i === 3) {
        R(sv, x, y, 210, 92, { f: '#f4faf9', st: C.accent });
        ['摘要草稿', '・胸悶，否認胸痛', '・夜間 SpO2 91%，給氧後回升', '・明日復查 X 光'].forEach((t, k) => T(sv, x + 10, y + 18 + k * 20, t, { fs: k ? 11.5 : 11, w: k ? 400 : 700, c: k ? 'var(--ink)' : C.accent }));
        [['呼吸系統', C.accent], ['需追蹤', C.amber]].forEach(([t, c], k) => { R(sv, x + k * 82, y + 102, 74, 22, { f: '#fff', st: c, rx: 11 }); T(sv, x + k * 82 + 37, y + 117, t, { a: 'middle', fs: 11, c, w: 600 }); });
      } else {
        R(sv, x, y, 215, 112, { f: '#fff', st: C.accent, sw: 1.5 });
        T(sv, x + 10, y + 20, '建議：下週加派 6 小時', { fs: 12.5, w: 700, c: C.accent });
        T(sv, x + 10, y + 40, '依據① ADL 60→45', { fs: 11 }); T(sv, x + 10, y + 56, '依據② 風險機率 0.78', { fs: 11 }); T(sv, x + 10, y + 72, '依據③ 規定 3.0 版 §4：尚餘 6 小時', { fs: 11 });
        R(sv, x + 10, y + 82, 92, 22, { f: C.accent, st: C.accent, rx: 5 }); T(sv, x + 56, y + 97, '個管師確認', { a: 'middle', fs: 11.5, c: '#fff', w: 700 });
        R(sv, x + 110, y + 82, 60, 22, { f: '#fff', st: C.line2 || '#cdd8e8', rx: 5 }); T(sv, x + 140, y + 97, '修改', { a: 'middle', fs: 11.5 });
      }
    }
    function draw() {
      out.innerHTML = '';
      const bar = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } });
      SC.forEach((c, i) => { const b = h('button', { class: 'btn' + (i === cur ? ' primary' : '') }, `${i + 1} ${c.t}`); b.onclick = () => { cur = i; draw(); }; bar.append(b); });
      out.append(bar);
      const c = SC[cur], W = 820, H = 300; const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H); out.append(sv.parentNode);
      const ar = arrowDef(sv, 'fvar', C.accent);
      [['輸入', 10], ['主要技術', 300], ['輸出', 560]].forEach(([t, x]) => T(sv, x, 16, t, { fs: 12.5, w: 700, c: 'var(--muted)' }));
      inputArt(sv, cur, 10, 30);
      L(sv, 250, 100, 292, 100, { c: C.accent, w: 2, m: ar });
      R(sv, 300, 32, 230, 150, { f: '#f4faf9', st: C.accent });
      T(sv, 415, 56, c.k, { a: 'middle', fs: 14, w: 700, c: C.accent });
      c.tech.forEach((t, k) => { R(sv, 318, 70 + k * 34, 194, 26, { f: '#fff', st: C.line, rx: 13 }); T(sv, 415, 88 + k * 34, t, { a: 'middle', fs: 12 }); });
      L(sv, 536, 100, 552, 100, { c: C.accent, w: 2, m: ar });
      outputArt(sv, cur, 560, 30);
      // 週次軸
      const y0 = 232, X = w => 40 + (w - 1) / 16 * 740;
      L(sv, X(1), y0, X(17), y0, { c: C.line2 || '#cdd8e8', w: 2 });
      for (let w = 1; w <= 17; w++) { const on = c.wk.includes(w); s('circle', { cx: X(w), cy: y0, r: on ? 7 : 3.5, fill: on ? C.amber : '#fff', stroke: on ? C.amber : C.gray, 'stroke-width': 1.5 }, sv); if (on || w === 1 || w === 17 || w % 4 === 1) T(sv, X(w), y0 + 22, 'W' + w, { a: 'middle', fs: 11, w: on ? 700 : 400, c: on ? C.amber : 'var(--muted)' }); }
      SC.forEach((sc, i) => sc.wk.forEach(w => { if (i !== cur) s('circle', { cx: X(w), cy: y0, r: 4, fill: C.gray }, sv); }));
      T(sv, X(17), y0 + 44, `本場景在第 ${c.wk.join('、')} 週（${c.unit}）`, { a: 'end', fs: 12, w: 600, c: C.amber });
      T(sv, X(1), y0 + 44, '本課週次軸', { fs: 11, c: 'var(--muted)' });
      out.append(note(c.msg + (cur === 4 ? '　由第 1 個看到第 5 個：資料從「表格」走向「影像、文字、規定文件」，輸出從「一個分數」走向「附依據的行動建議」——這正是本學期的進度順序。' : '')));
      out.append(src('圖中病人、數值與文件皆為教學示意。對應講義 M0 第 84 頁。'));
    }
    box.append(out); draw();
  })();

  /* ========== P06 AI 底下的三個分支＋NLP 應用（講義第 19、23 頁） ========== */
  (function () {
    const box = $('#w-branch'); if (!box) return;
    const BR = [
      ['電腦視覺 CV', '像人一樣「看」', ['影像辨識', '物件偵測', '醫學影像判讀', 'OCR'], ['病房攝影機偵測病人下床、即將跌倒', '傷口照片自動分級，追蹤癒合', '掃描藥袋與處方，OCR 轉成文字核對'], C.blue, 'M5'],
      ['自然語言處理 NLP', '像人一樣「讀與寫」', ['情感分析', '文本摘要', '命名實體辨識', '機器翻譯'], ['把病人意見回饋分成正面、負面', '交班紀錄自動摘要成三行', '從病程紀錄抓出藥名、劑量（命名實體）'], C.amber, 'M6、M7'],
      ['機器學習 ML', '像人一樣「從經驗學」', ['監督式', '非監督式', '強化學習', '深度學習'], ['用過去出院紀錄預測 30 天再入院', '把住民依失能型態分群', '排班或給藥時機的序列決策（強化學習，本課不深入）'], C.accent, 'M2–M5']];
    const NLP = [
      ['情感分析', '分類', 'Naive Bayes、TF-IDF', 'BERT 類編碼器', 'M6、M7', 4],
      ['文字分類', '分類', 'Naive Bayes、SVM', 'BERT 類編碼器', 'M6', 4],
      ['主題建模', '分群', 'NMF、LDA', '嵌入＋分群', 'M6', 3],
      ['文件相似度', '相似度', 'TF-IDF＋餘弦相似度', '句嵌入模型', 'M6', 3],
      ['命名實體辨識', '序列標註', '規則式、CRF', 'BERT 類編碼器', 'M7', 3],
      ['文本摘要', '生成', '抽取式（挑原句）', 'BART／T5、LLM', 'M7', 1.5],
      ['文字生成', '生成', '（傳統做不到）', '解碼器 LLM（GPT 類）', 'M7、M8', 0]];
    let view = 'tree', sel = 0; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['tree', '三個分支：在病房裡各做什麼'], ['nlp', 'NLP 應用：傳統方法做得到嗎？']], () => view, v => view = v, draw)));
      if (view === 'tree') {
        const W = 820, H = 270; const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H); out.append(sv.parentNode);
        R(sv, 330, 8, 160, 40, { f: C.ink, st: C.ink, rx: 20 }); T(sv, 410, 33, '人工智慧 AI', { a: 'middle', fs: 14, w: 700, c: '#fff' });
        const xs = [140, 410, 680];
        BR.forEach((b, i) => {
          const on = i === sel, x = xs[i];
          L(sv, 410, 48, x, 74, { c: b[4], w: on ? 3 : 1.5 });
          const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { sel = i; draw(); };
          R(g, x - 120, 74, 240, 54, { f: on ? b[4] : '#fff', st: b[4], sw: 2, rx: 10 });
          T(g, x, 97, b[0], { a: 'middle', fs: 14, w: 700, c: on ? '#fff' : b[4] }); T(g, x, 117, b[1], { a: 'middle', fs: 12, c: on ? '#fff' : 'var(--muted)' });
          b[2].forEach((t, k) => { const cx = x - 90 + (k % 2) * 120, cy = 140 + Math.floor(k / 2) * 30; R(sv, cx - 28, cy, 116, 24, { f: '#fff', st: C.line, rx: 12 }); T(sv, cx + 30, cy + 16, t, { a: 'middle', fs: 11.5 }); });
        });
        R(sv, 20, 210, 780, 46, { f: 'rgba(13,107,103,.08)', st: C.accent, dash: '5 4', rx: 8 });
        T(sv, 410, 230, '底層：現代 CV 與 NLP 幾乎都建在機器學習（尤其深度學習）之上', { a: 'middle', fs: 12.5, w: 700, c: C.accent });
        T(sv, 410, 248, '所以三者不是並列的三條路，而是「看、讀、學」三種任務共用一套學習方法', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
        const b = BR[sel];
        out.append(card(h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', { style: { color: b[4] } }, b[0] + '：在病房裡的例子'), h('span', { class: 'tag' }, '本課：' + b[5])), h('ul', { style: { margin: '4px 0 0 1.2em', padding: 0, fontSize: '14.5px' } }, b[3].map(t => h('li', null, t)))));
        out.append(note('資料科學家的定位不是三選一，而是組合並詮釋這三類技術。例如「長照家訪」：拍下的藥袋用 CV（OCR）、訪視紀錄用 NLP 摘要、最後用 ML 算風險。'));
      } else {
        const W = 820, rh = 36, top = 30, H = top + NLP.length * rh + 30; const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H); out.append(sv.parentNode);
        const cx = [0, 110, 190, 390, 560, 760];
        ['應用', '類別', '傳統技術', '現代技術', '傳統方法能做到多少', '本課'].forEach((t, j) => T(sv, cx[j], 18, t, { fs: 12, w: 700, c: 'var(--muted)' }));
        NLP.forEach((r, i) => {
          const y = top + i * rh; if (i % 2 === 0) R(sv, 0, y, W, rh, { f: '#f7f5f0', st: 'none', rx: 0 });
          T(sv, cx[0] + 4, y + 23, r[0], { fs: 13, w: 700 }); T(sv, cx[1], y + 23, r[1], { fs: 12, c: r[1] === '生成' ? C.amber : 'var(--muted)', w: r[1] === '生成' ? 700 : 400 });
          T(sv, cx[2], y + 23, r[2], { fs: 12, c: r[5] ? 'var(--ink)' : C.bad }); T(sv, cx[3], y + 23, r[3], { fs: 12, c: C.accent });
          for (let k = 0; k < 4; k++) { const fill = r[5] >= k + 1 ? 1 : r[5] > k ? r[5] - k : 0; R(sv, cx[4] + k * 44, y + 11, 38, 14, { f: '#eef3fa', st: 'none', rx: 3 }); if (fill) R(sv, cx[4] + k * 44, y + 11, 38 * fill, 14, { f: C.gray, st: 'none', rx: 3 }); }
          T(sv, cx[5], y + 23, r[4], { fs: 12, c: 'var(--muted)' });
        });
        T(sv, cx[4], H - 6, '灰格＝傳統方法能勝任的程度（課程示意）', { fs: 11, c: 'var(--faint)' });
        out.append(note('由上往下看：分類、相似度這類「判斷」任務，傳統方法仍然很能打（而且可解釋）；越往下走到摘要、自由生成，傳統方法越力有未逮——「流暢生成新文本」是大型語言模型才真正打開的能力。所以 M6 先教傳統方法，M7 才進 LLM。'));
      }
      out.append(src('對應講義 M0 第 19、23 頁。病房例子為教學情境。'));
    }
    box.append(out); draw();
  })();

  /* ========== P09 這條流程對應到工作流程的哪一步（講義第 42 頁） ========== */
  (function () {
    const box = $('#w-opmap'); if (!box) return;
    const OPS = [['Retrieve', 'MPG dataset', 1], ['Set Role', 'mpg → label', 2], ['Split Data', '0.8 / 0.2', 4], ['Linear Regression', '接訓練集', 4], ['Apply Model', 'model＋測試集', 4], ['Performance', 'RMSE 等指標', 4]];
    const STEPS = [['1 界定問題', true, '本例省略 → 本週作業補上：為誰預測什麼'], ['2 蒐集資料', false, '確認資料來源、時間範圍、納入排除條件'], ['3 清理資料', false, '設定目標變數與識別欄位；本例資料已清理過'], ['4 探索分析', true, '本例省略 → W3 補上：分布、相關矩陣、離群值'], ['5 建立模型', false, '切分 → 訓練 → 套用 → 評估；W4 談 MAE、RMSE 與交叉驗證，W5 再用到分類'], ['6 溝通部署', true, '本例省略 → Task 1 要求把結果講成決策建議']];
    let sel = -1, step = 4; const out = h('div');
    function draw() {
      out.innerHTML = '';
      const W = 820, rh = 46, top = 30, H = top + 6 * rh + 10; const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H); out.append(sv.parentNode);
      T(sv, 20, 18, 'MPG 流程裡的 Operator', { fs: 12, w: 700, c: 'var(--muted)' }); T(sv, 420, 18, '工作流程六步驟', { fs: 12, w: 700, c: 'var(--muted)' });
      const hiStep = sel >= 0 ? OPS[sel][2] : step;
      OPS.forEach((o, i) => { const y = top + i * rh, sy = top + o[2] * rh + rh / 2 - 4, on = o[2] === hiStep; s('path', { d: `M250,${y + rh / 2 - 4} C330,${y + rh / 2 - 4} 340,${sy} 420,${sy}`, fill: 'none', stroke: on ? C.accent : C.gray, 'stroke-width': on ? 2.5 : 1.2, opacity: on ? 1 : .5 }, sv); });
      OPS.forEach((o, i) => { const y = top + i * rh, on = o[2] === hiStep; const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { sel = i; step = o[2]; draw(); };
        R(g, 20, y, 230, rh - 8, { f: on ? '#e3f1ef' : '#fff', st: on ? C.accent : C.line2 || '#cdd8e8', sw: on ? 2 : 1 }); T(g, 32, y + 17, o[0], { fs: 13, w: 700 }); T(g, 32, y + 32, o[1], { fs: 11.5, c: 'var(--muted)' }); });
      STEPS.forEach((st, i) => { const y = top + i * rh, on = i === hiStep; const g = s('g', { style: 'cursor:pointer' }, sv); g.onclick = () => { step = i; sel = -1; draw(); };
        R(g, 420, y, 140, rh - 8, { f: st[1] ? '#f4f2ed' : on ? C.accent : '#fff', st: st[1] ? C.gray : C.accent, sw: on ? 2.5 : 1.2, dash: st[1] ? '5 4' : null });
        T(g, 432, y + 24, st[0], { fs: 13, w: 700, c: st[1] ? 'var(--muted)' : on ? '#fff' : C.accent });
        T(sv, 575, y + 24, st[1] ? '省略' : (i === 4 ? '4 個 Operator' : '1 個 Operator'), { fs: 12, w: 600, c: st[1] ? C.bad : C.accent }); });
      const st = STEPS[hiStep];
      out.append(card(h('b', null, st[0] + (st[1] ? '（今天省略）' : '')), h('div', { style: { fontSize: '14.5px', marginTop: '4px' } }, '實務上這一步還會做：' + st[2])));
      out.append(note('今天這條流程刻意省略了第 1、4、6 步（灰色虛線框），而第 5 步一口氣用了 4 個 Operator。整學期就是把這三個被省略的部分逐一補回來——工具裡最顯眼的是建模，但最決定成敗的是被省略的那三步。'));
      out.append(src('點左邊的 Operator 或右邊的步驟看對應。對應講義 M0 第 42 頁。'));
    }
    box.append(out); draw();
  })();

  /* ========== P10 一句模糊需求，六步後變成一頁（講義第 45–50 頁） ========== */
  (function () {
    const box = $('#w-scopewalk'); if (!box) return;
    const ST = [
      { t: '起點', q: '護理部主任：「我們用 AI 來降低再入院率吧。」', add: [], tip: '這句話裡沒有使用者、沒有時間點、也沒有「預測完要做什麼」。直接拿去建模，最常見的結局是 AUC 很漂亮、沒有人用。' },
      { t: '① 站在使用者角度', q: '使用者＝出院準備個管師', add: ['痛點：每天約 30 床出院，沒空逐一翻病歷，常漏掉獨居長者', '情境限制：出院前 24 小時、早交班就要名單', '可行決策：每天最多深度訪視 5 位'], tip: '去跟個管師聊 30 分鐘。三個必問：你現在怎麼處理？你會在哪個時間點看結果？漏掉一個高風險和白跑一趟，哪個嚴重？' },
      { t: '② 列問題', q: '問題清單（先別想 AI）', add: ['Q1 為什麼獨居長者常被漏掉？', 'Q2 早交班時，個管師手上有哪些資訊？', 'Q3 出院後 30 天內回來的人，事前有沒有跡象？'], tip: '禁止一開始就寫「我要用 AI 做…」。先把現場困擾問清楚，才不會拿著槌子找釘子。' },
      { t: '③ 比較解法', q: '資料科學只是候選解法之一', add: ['先做：規則「75 歲以上＋獨居」自動列入名單（2 週）', '同時：出院準備評估表加「照顧者能力」欄（1 個月，替未來準備特徵）', '再做：用歷史紀錄預測 30 天再入院排序（2–3 月）'], tip: '選資料科學的理由必須是「它比訪談、改表單或簡單規則更適合」。簡單解法常是前菜，還能幫模型累積特徵與標籤。' },
      { t: '④ 決定技術', q: '有「答案」欄（30 天內是否再入院）→ 監督式分類', add: ['技術：監督式分類，輸出機率後排序取前 5'], tip: '三個問題：一張交叉表能回答嗎？（不能）訓練時使用 y 嗎？（有）答案是數值還是類別？（類別）' },
      { t: '⑤ 釐清資料', q: '一列＝一次出院；只用「出院前一天拿得到」的欄位', add: ['現成：年齡、共病數、本次住院天數、近一年住院次數', '要衍生：近半年急診次數變化', '剔除：出院結帳總金額（出院後才產生＝時間洩漏）', '範圍：先用單一醫院近 2 年、5 個核心欄位做 MVP'], tip: '每個欄位都問「預測當下拿得到嗎？」。同一位病人的多次出院要放在同一邊（訓練或測試），否則會洩漏。' },
      { t: '⑥ 一頁範圍', q: '我想為「出院準備個管師」預測「出院病人 30 天內再入院的風險排序」，預測出來後他可以「每天早交班決定優先訪視的 5 位」。', add: ['成功定義：每天前 5 名中至少 3 位經個管師判定確需介入（Precision@5 ≥ 0.6）', '錯誤代價：漏掉高風險（Recall 低）→ 病人回家後惡化；誤報 → 浪費一次訪視', '輸出形式：前 5 床＋各自前 3 大原因，嵌進早交班'], tip: '這一頁要拿回去給個管師確認。注意成功定義不是「AUC 0.87」，而是使用者在乎的「前 5 位裡抓對幾個」。' }];
    let cur = 0; const out = h('div');
    function visual(i) {
      const W = 820, H = 190; const sv = svgBox(h('div', { class: 'm0f-sv' }), W, H);
      if (i === 0) {
        s('ellipse', { cx: 410, cy: 90, rx: 260, ry: 70, fill: '#f4f2ed', stroke: C.gray, 'stroke-dasharray': '6 5' }, sv);
        T(sv, 410, 80, '「用 AI 降低再入院率」', { a: 'middle', fs: 17, w: 700 });
        [['誰要用？', 200, 40], ['什麼時候看？', 640, 46], ['看完能做什麼？', 190, 150], ['怎樣算成功？', 630, 150]].forEach(([t, x, y]) => T(sv, x, y, t, { a: 'middle', fs: 13, w: 700, c: C.bad }));
        T(sv, 410, 108, '問號比答案多', { a: 'middle', fs: 12, c: 'var(--muted)' });
      } else if (i === 1) {
        const X = hh => 50 + hh / 72 * 720, y = 80;
        L(sv, X(0), y, X(72), y, { c: C.line2 || '#cdd8e8', w: 3 });
        [[0, '入院'], [24, '早交班 8:00（出院前一天）'], [48, '出院'], [58, '出院結帳'], [72, '回家']].forEach(([hh, t]) => { s('circle', { cx: X(hh), cy: y, r: 6, fill: hh === 24 ? C.accent : hh === 58 ? C.bad : '#fff', stroke: hh === 24 ? C.accent : hh === 58 ? C.bad : C.gray, 'stroke-width': 2 }, sv); T(sv, X(hh), y - 14, t, { a: 'middle', fs: 12, w: 600, c: hh === 24 ? C.accent : hh === 58 ? C.bad : 'var(--ink)' }); });
        R(sv, X(0), y + 20, X(24) - X(0), 30, { f: 'rgba(13,107,103,.12)', st: C.accent, rx: 4 }); T(sv, (X(0) + X(24)) / 2, y + 40, '模型只能用這段已存在的資料', { a: 'middle', fs: 12, c: C.accent, w: 600 });
        R(sv, X(24), y + 20, X(72) - X(24), 30, { f: 'rgba(192,57,43,.10)', st: C.bad, rx: 4, dash: '4 3' }); T(sv, (X(24) + X(72)) / 2, y + 40, '名單產出之後才發生的事＝不能用（例：出院結帳金額）', { a: 'middle', fs: 12, c: C.bad, w: 600 });
        T(sv, 410, 160, '「什麼時候看」決定「哪些特徵能用」——沒問這一句，就會做出偷用未來資訊的模型', { a: 'middle', fs: 12.5, w: 600 });
      } else if (i === 2) {
        R(sv, 30, 70, 150, 50, { f: '#fde9d4', st: C.amber, rx: 10 }); T(sv, 105, 100, '現場痛點', { a: 'middle', fs: 14, w: 700, c: C.amber });
        const ar = arrowDef(sv, 'swar', C.amber);
        ['為什麼獨居長者常被漏掉？', '早交班時手上有哪些資訊？', '回來的人事前有沒有跡象？'].forEach((t, k) => { const y = 20 + k * 58; L(sv, 180, 95, 268, y + 22, { c: C.amber, m: ar }); R(sv, 272, y, 300, 44, { f: '#fff', st: C.line2 || '#cdd8e8', rx: 8 }); T(sv, 286, y + 27, `Q${k + 1}　${t}`, { fs: 13 }); });
        T(sv, 600, 90, '先發散問題，', { fs: 13, c: 'var(--muted)' }); T(sv, 600, 110, '不要先想 AI', { fs: 13, c: 'var(--muted)', w: 700 });
      } else if (i === 3) {
        const OPT = [['訪談個管師 5 位', 1, '極低', C.good], ['規則：75 歲以上＋獨居', 2, '低', C.good], ['評估表加欄位', 4, '低', C.blue], ['預測模型', 10, '高', C.amber]];
        T(sv, 20, 16, '需要的時間（週，示意）', { fs: 12, c: 'var(--muted)' });
        const X = w => 220 + w / 12 * 560;
        OPT.forEach(([t, w, cst, col], k) => { const y = 22 + k * 34; T(sv, 210, y + 20, t, { a: 'end', fs: 13 }); R(sv, X(0), y + 6, X(w) - X(0), 22, { f: col, st: col, rx: 4 }); T(sv, X(w) + 8, y + 22, `${w === 10 ? '8–12' : w} 週・成本${cst}`, { fs: 12, w: 600, c: col }); });
        T(sv, 410, 182, '簡單解法先上線解決眼前問題，同時替模型累積特徵與標籤', { a: 'middle', fs: 12.5, w: 600 });
      } else if (i === 4) {
        const nodes = [[110, '一張交叉表能回答？', '不能'], [330, '訓練時用 y？', '有：30 天內是否再入院'], [570, '數值還是類別？', '類別']];
        const ar = arrowDef(sv, 'swar4', C.accent);
        nodes.forEach(([x, q, a], k) => { R(sv, x - 100, 30, 200, 46, { f: '#fff', st: C.accent, rx: 8 }); T(sv, x, 58, q, { a: 'middle', fs: 13, w: 700 }); T(sv, x, 96, a, { a: 'middle', fs: 12, c: C.accent, w: 600 }); if (k < 2) L(sv, x + 100, 53, nodes[k + 1][0] - 104, 53, { c: C.accent, w: 2, m: ar }); });
        L(sv, 670, 53, 700, 53, { c: C.accent, w: 2, m: ar });
        R(sv, 704, 28, 106, 50, { f: C.accent, st: C.accent, rx: 8 }); T(sv, 757, 50, '監督式', { a: 'middle', fs: 13, w: 700, c: '#fff' }); T(sv, 757, 68, '分類 → M2', { a: 'middle', fs: 12, c: '#fff' });
        T(sv, 410, 150, '輸出機率後不直接用 0.5 切，而是「排序取前 5」——因為個管師每天只能訪 5 位', { a: 'middle', fs: 12.5, w: 600 });
      } else if (i === 5) {
        const rows = [['P01', '3/01', '2'], ['P01', '5/04', '3'], ['P02', '4/12', '1']];
        T(sv, 20, 18, '原始：一列＝一次住院', { fs: 12, w: 700, c: 'var(--muted)' });
        ['病人', '出院日', '共病'].forEach((c, j) => { R(sv, 20 + j * 60, 26, 60, 22, { f: '#eef3fa', st: C.line, rx: 0 }); T(sv, 50 + j * 60, 41, c, { a: 'middle', fs: 11.5, w: 600 }); });
        rows.forEach((r, k) => r.forEach((v, j) => { R(sv, 20 + j * 60, 48 + k * 22, 60, 22, { f: k < 2 ? '#fdf6d8' : '#fff', st: C.line, rx: 0 }); T(sv, 50 + j * 60, 63 + k * 22, v, { a: 'middle', fs: 11.5 }); }));
        T(sv, 20, 132, 'P01 兩次住院要放同一邊', { fs: 11.5, c: C.amber, w: 600 }); T(sv, 20, 148, '（依病人切分，避免洩漏）', { fs: 11.5, c: C.amber });
        const F = [['年齡、共病數、住院天數', '現成', C.good], ['近一年住院次數', '現成', C.good], ['近半年急診次數變化', '要衍生', C.blue], ['照顧者能力', '理想但難拿', C.gray], ['出院結帳總金額', '洩漏 ✘', C.bad]];
        T(sv, 260, 18, '候選特徵：預測當下（出院前一天）拿得到嗎？', { fs: 12, w: 700, c: 'var(--muted)' });
        F.forEach(([t, k, c], j) => { const y = 28 + j * 30; R(sv, 260, y, 300, 24, { f: '#fff', st: c, rx: 6, dash: c === C.bad ? '4 3' : null }); T(sv, 272, y + 17, t, { fs: 12, c: c === C.bad ? C.bad : 'var(--ink)', w: c === C.bad ? 700 : 400 }); R(sv, 570, y + 2, 92, 20, { f: c, st: c, rx: 10 }); T(sv, 616, y + 16, k, { a: 'middle', fs: 11, w: 700, c: '#fff' }); });
        R(sv, 680, 28, 130, 140, { f: '#f4faf9', st: C.accent, rx: 8 }); T(sv, 745, 52, 'MVP', { a: 'middle', fs: 15, w: 700, c: C.accent });
        ['單一醫院', '近 2 年', '5 個核心欄位', '先跑通基準線'].forEach((t, k) => T(sv, 745, 78 + k * 22, t, { a: 'middle', fs: 12 }));
      } else {
        R(sv, 20, 10, 780, 170, { f: '#fff', st: C.accent, sw: 2, rx: 10 });
        T(sv, 40, 38, '我想為「出院準備個管師」預測「出院病人 30 天內再入院的風險排序」，', { fs: 13.5, w: 700 });
        T(sv, 40, 60, '預測出來後他可以「每天早交班決定優先訪視的 5 位」。', { fs: 13.5, w: 700 });
        [['技術', '監督式分類，排序取前 5'], ['一列', '一次出院（依病人切分）'], ['特徵', '出院前一天拿得到的 5 個欄位'], ['成功', '前 5 名中至少 3 位確需介入'], ['錯誤', '漏判 → 回家惡化；誤報 → 多一次訪視']].forEach(([k, v], j) => { const x = 40 + (j % 2) * 380, y = 90 + Math.floor(j / 2) * 28; R(sv, x, y - 14, 52, 20, { f: C.accent, st: C.accent, rx: 10 }); T(sv, x + 26, y + 1, k, { a: 'middle', fs: 11.5, w: 700, c: '#fff' }); T(sv, x + 62, y + 1, v, { fs: 12.5 }); });
      }
      return sv.parentNode;
    }
    function draw() {
      out.innerHTML = '';
      const bar = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' } });
      ST.forEach((st, i) => { const b = h('button', { class: 'btn sm' + (i === cur ? ' primary' : i < cur ? ' on' : '') }, st.t); b.onclick = () => { cur = i; draw(); }; bar.append(b); });
      const prev = h('button', { class: 'btn sm', disabled: cur === 0 }, '← 上一步'); prev.onclick = () => { cur--; draw(); };
      const next = h('button', { class: 'btn sm primary', disabled: cur === ST.length - 1 }, '下一步 →'); next.onclick = () => { cur++; draw(); };
      out.append(bar, h('div', { class: 'row', style: { margin: '8px 0' } }, prev, next));
      const st = ST[cur];
      out.append(h('div', { style: { fontSize: '16px', fontWeight: 700, margin: '4px 0 6px', color: cur === 6 ? C.accent : 'var(--ink)' } }, st.q));
      out.append(visual(cur));
      // 累積的範圍草稿
      const acc = h('div', { style: { fontSize: '14px' } });
      ST.slice(1, cur + 1).forEach((x, i) => x.add.forEach(a => acc.append(h('div', { style: { padding: '3px 0', borderTop: '1px solid var(--line)', background: i + 1 === cur ? 'var(--amber-soft)' : 'transparent' } }, h('span', { class: 'tag ' + (i + 1 === cur ? 'amber' : 'gray'), style: { marginRight: '6px' } }, x.t.slice(0, 1)), a))));
      out.append(h('div', { class: 'grid2', style: { marginTop: '8px' } },
        card(h('b', null, '範圍草稿（逐步累積，黃底＝這一步新增）'), cur === 0 ? h('div', { style: { color: 'var(--faint)', fontSize: '14px', marginTop: '4px' } }, '目前什麼都還沒有。按「下一步」。') : acc),
        h('div', { class: 'note warn', style: { margin: 0 } }, h('b', null, '這一步的重點：'), st.tip)));
      if (cur === 6) out.append(note('同樣是「再入院預測」：從技術出發的版本把 80 個欄位全丟進去、追 AUC、還用到出院結帳欄位，畫面只給「高風險 0.84」——上線即閒置。從使用者出發的版本每天早上 8 點給「前 5 床＋原因」，直接嵌進早交班。差別全在這六步。'));
      out.append(src('情境為教學示意，整理自講義 M0 第 45–50 頁的出院準備個管師與居家退案兩例。'));
    }
    box.append(out); draw();
  })();

  /* ========== P12 課後思考題（講義第 92 頁） ========== */
  (function () {
    const box = $('#w-think'); if (!box) return;
    const Q = [
      ['為什麼 1990 年代會出現「知識發現（Knowledge Discovery）」這個詞？它跟傳統統計分析的差別在哪？', '想想「人提出假設、電腦驗證」與「電腦從資料中找出假設」的差別。', '資料庫累積了大量紀錄，多到人想不完所有假設。傳統統計是人先有假設（例如「吸菸與肺癌有關」）再用樣本檢定；KDD 讓電腦在資料裡掃出可能的規律（例如哪些商品常一起買），再由人判斷有沒有意義。代價是：電腦找到的規律可能只是巧合——這正是 PART 03「純雜訊也能考 80 分」的根源。'],
      ['最大的語言模型仍在變大，為什麼同時出現大量小型模型，而且企業越來越常用？', '從成本、延遲、資料隱私三個角度想。哪一個對醫療場域最關鍵？', '大模型能力強但每次呼叫要錢、要等、資料要送出去；很多任務（分類、摘要固定格式文件）小模型已經夠用。對醫療最關鍵的是隱私：小模型能在院內或筆電上跑，病歷不出機構（如 MedGemma 2 E4B）。所以趨勢是「夠用、可控、可負擔」。'],
      ['同樣是「風險評分」，銀行的信用評分與醫院的再入院預測，技術上幾乎一樣。差別在哪？', '想想錯誤的代價、可解釋性的要求、以及誰有權推翻系統的判斷。', '錯誤代價不同：銀行誤判是少賺或呆帳，醫院漏判可能是病人回家後惡化。可解釋性要求不同：臨床人員要知道「為什麼高風險」才能行動，也才能發現模型錯了。推翻權不同：醫療決策最後必須由專業人員負責並可推翻系統——這決定了你要看 Recall 還是 Precision、要不要人在迴路（W5、M9）。']];
    const st = Store.get('m0:think', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      Q.forEach(([q, hint, ans], i) => {
        const k = 'q' + i, ta = h('textarea', { rows: 2, placeholder: '先寫下你的想法（只存在你的瀏覽器）', style: { width: '100%', font: 'inherit', fontSize: '14px', padding: '6px 8px', border: '1px solid var(--line2)', borderRadius: '6px', marginTop: '6px' } });
        ta.value = st[k] || ''; ta.oninput = () => { st[k] = ta.value; Store.set('m0:think', st); };
        const hb = h('button', { class: 'btn sm' }, st[k + 'h'] ? '收起提示' : '看提示'); hb.onclick = () => { st[k + 'h'] = !st[k + 'h']; Store.set('m0:think', st); draw(); };
        const ab = h('button', { class: 'btn sm' + ((st[k] || '').trim() ? ' primary' : ''), disabled: !(st[k] || '').trim() && !st[k + 'a'] }, st[k + 'a'] ? '收起參考思路' : '對照參考思路'); ab.onclick = () => { st[k + 'a'] = !st[k + 'a']; Store.set('m0:think', st); draw(); };
        ta.addEventListener('input', () => { ab.disabled = !ta.value.trim(); ab.classList.toggle('primary', !!ta.value.trim()); });
        out.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginBottom: '10px' } },
          h('div', { style: { fontWeight: 700, fontSize: '15px' } }, `Q${i + 1}　${q}`), ta,
          h('div', { class: 'row', style: { marginTop: '6px' } }, hb, ab, h('span', { style: { fontSize: '12.5px', color: 'var(--faint)' } }, '寫了想法才能對照參考思路')),
          st[k + 'h'] ? h('div', { class: 'note warn', style: { fontSize: '14px' } }, '提示：' + hint) : '',
          st[k + 'a'] ? h('div', { class: 'note', style: { fontSize: '14px' } }, h('b', null, '參考思路：'), ans) : ''));
      });
      out.append(src('對應講義 M0 第 92 頁。參考思路不是標準答案，下週課堂討論。'));
    }
    box.append(out); draw();
  })();
})();
