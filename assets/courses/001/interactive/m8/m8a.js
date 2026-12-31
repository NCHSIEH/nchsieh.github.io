/* M8 互動頁 A：PART 01–10 */
(function () {
  'use strict';
  const { h, $, s, svgBox, rng, seg, slider, check, lc, Store } = U;
  U.initModule('m8');
  const cap = (el, px) => { el.style.maxWidth = px + 'px'; el.style.width = '100%'; el.style.margin = '0 auto'; return el; };
  const row = (...a) => h('div', { class: 'row', style: { marginBottom: '6px' } }, ...a);
  const lbl = t => h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, t);
  const nt = (t, cls = '') => h('div', { class: 'note ' + cls, style: { fontSize: '14px' } }, t);
  const ttl = t => h('b', { style: { fontSize: '13.5px' } }, t);
  const kpi = (...a) => h('div', { class: 'kpi' }, ...a.map(([k, v, c]) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v))));
  const tok = (t, o = {}) => h('span', { title: o.title || '', style: { display: 'inline-block', margin: '2px', padding: '3px 7px', borderRadius: '6px', fontSize: '14px', background: o.bg || '#edf2f9', border: '1px solid ' + (o.bd || 'transparent'), fontWeight: o.b ? 700 : 400, color: o.c || 'inherit' } }, t);
  const tbl = (head, rows, o = {}) => h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, head.map(c => h('th', null, c))), rows.map(r => h('tr', null, r.map((v, j) => v instanceof Node ? h('td', null, v) : h('td', { class: typeof v === 'number' ? 'num' : '', style: { fontWeight: j || o.plain ? 400 : 600 } }, v))))));
  const pre = t => h('pre', { style: { whiteSpace: 'pre-wrap', background: '#f3f7fd', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', lineHeight: '1.55', margin: '6px 0', fontFamily: 'var(--mono)' } }, t);
  const box = (title, body, o = {}) => h('div', { style: { border: '1px solid ' + (o.bd || 'var(--line)'), background: o.bg || '#fff', borderRadius: '10px', padding: '10px 12px', fontSize: '14px', ...(o.st || {}) } }, title ? h('div', { style: { fontWeight: 700, marginBottom: '4px', color: o.tc || 'inherit' } }, title) : '', body);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const M8 = window.M8 = { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, fmt };

  // ================= P01 =================
  U.sorter('#w-isnot', [
    ['Dify 是一個大型語言模型', '不是', '它本身不是模型；它呼叫你接上的模型（Gemini、Groq 的 gpt-oss、Ollama…）。'],
    ['Dify 把 LLM、知識庫、外部工具與流程邏輯組裝成一個應用', '是', '這就是它的定位：組裝平台。'],
    ['在 Dify 裡可以用自己的資料重新訓練模型', '不是', 'Dify 只做推論＋提示；讓模型懂你的資料靠 RAG 知識庫，不是訓練。'],
    ['Dify 可以一鍵發佈成獨立網頁供 Demo', '是', '期末專題要交的「可測試 App URL」就是這樣來的。'],
    ['換到 Dify 之後，寫得不好的提示詞會自動變好', '不是', '提示詞寫不好，Dify 不會幫你改好；四段式 System Prompt 還是要自己寫。'],
    ['Dify 可以用 Docker 本地部署，搭配 Ollama 讓資料不出機器', '是', '處理真實健康資料時，這是必要條件。'],
  ], ['是', '不是']);
  $('#w-vs').append(tbl(['比較', 'M1–M5 的機器學習', 'M8 的 Dify'], [
    ['做的事', '用資料「訓練」模型（迴歸、樹、神經網路）', '把現成的 LLM「組裝」成應用，只做推論＋提示'],
    ['你調整的東西', '特徵、超參數、驗證方式', 'System Prompt、知識庫切塊、召回參數、節點與分支'],
    ['評估方式', '準確率、AUC、混淆矩陣', 'Tracing、召回測試、同題多次執行是否一致'],
    ['最大的風險', '過擬合、資料洩漏', '幻覺、數字是生成的、流程靜默失敗'],
    ['產出', '一個模型（預測函式）', '一個可分享的應用（App URL＋DSL 匯出檔）'],
  ]));

  // ================= P02 =================
  (function () {
    const MODES = {
      chatbot: { n: 'Chatbot', who: '沒有流程', nodes: [['使用者輸入', '「BMI 多少算過重？」'], ['LLM＋System Prompt', '角色・步驟・限制・格式'], ['直接回覆', '四段結構化輸出']], ex: 'AI Chatbot (healthcare)、教學 01／02', note: '沒有可以編輯的步驟，想改行為只能改提示詞。可以選配知識庫，但不能指定「先查、再驗證、再回答」，也不能中途插入計算。' },
      workflow: { n: 'Workflow', who: '流程由你決定', nodes: [['開始 Start', 'ADL・IADL・SPMSQ'], ['知識檢索', 'KB：CMS 評估標準'], ['LLM', '判定 CMS 等級'], ['輸出 End', 'text（等級說明）']], ex: 'CMS Workflow - case assessment-01（4 節點）、Marketing Plan Generator', note: '沒有對話記憶，跑一次給一個結果。同樣的輸入走同一條路，適合一次處理很多份。' },
      chatflow: { n: 'Chatflow', who: '流程由你決定', nodes: [['開始', '提問＋對話歷史'], ['LLM 1', '意圖判斷'], ['知識檢索 1／2', 'KB1 量表・KB3 給付'], ['LLM 2', '綜合生成'], ['程式碼', '查表算金額'], ['模板＋回覆', '固定格式＋來源']], ex: '台灣長照 3.0 Chatflow（實際接線順序見講義第 90 頁）、Movie Researcher 兩版（固定先查再答）', note: '可以對話，也有分支。分支有限，每一條都是你事先畫好的；Agent 的路徑則是 LLM 臨時決定的。' },
      agent: { n: 'Agent', who: '流程由 LLM 決定', nodes: [['開始', '「查一下肌少症」'], ['Agent 節點', 'LLM 自主決定查什麼'], ['工具 A／B', 'Wikipedia・知識庫'], ['最終答案', '摘要＋來源標註']], loop: true, ex: 'Component-Agent-01（3 個工具）、教學 03 健康主題查證 Agent', note: '你只給目標和工具，查什麼、查幾次由 LLM 決定。「最大迭代次數」是它的煞車。' },
    };
    const SPEC = [['記得前面的對話', '有', '無', '有', '有'], ['可以畫流程', '不行', '可以', '可以', '部分'], ['可以設條件分支', '不行', '可以', '可以', '由 LLM 決定'], ['每次走同一條路', '是（沒有步驟）', '是', '是（依分支）', '否'], ['可以插入程式計算', '不行', '可以', '可以', '要透過工具'], ['每次的費用', '固定、最低', '固定', '大致固定', '不固定、偏高'], ['除錯', '容易', '容易', '中等', '困難（要讀 Tracing）'], ['用在醫療場域', '單純的衛教問答', '批次處理', '主力', '要加嚴格的限制']];
    const KEYS = ['chatbot', 'workflow', 'chatflow', 'agent'];
    let m = 'chatflow'; const ctl = h('div'), out = h('div');
    ctl.append(row(seg(KEYS.map(k => [k, MODES[k].n]), () => m, v => m = v, draw)));
    function draw() {
      out.innerHTML = ''; const M = MODES[m], n = M.nodes.length, W = 720, H = M.loop ? 190 : 150, bw = Math.min(150, (W - 30 - (n - 1) * (n > 5 ? 13 : 26)) / n), sv = svgBox(out, W, H);
      const gap = (W - 20 - n * bw) / (n - 1 || 1);
      M.nodes.forEach(([a, b], i) => { const x = 10 + i * (bw + gap), y = 40, hot = (m === 'agent' && i === 1) || (m === 'chatflow' && i === 4);
        s('rect', { x, y, width: bw, height: 62, rx: 9, fill: hot ? 'var(--accent-soft)' : '#fff', stroke: hot ? 'var(--accent)' : '#a9b6c8', 'stroke-width': hot ? 2 : 1.2 }, sv);
        s('text', { x: x + bw / 2, y: y + 26, 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 13.5, text: a }, sv);
        s('text', { x: x + bw / 2, y: y + 46, 'text-anchor': 'middle', style: `font-size:${n > 5 ? 11 : 12.5}px;fill:#4a5b75`, text: b }, sv);
        if (i < n - 1) { const x1 = x + bw + 3, x2 = x + bw + gap - 4; s('line', { x1, x2, y1: y + 31, y2: y + 31, stroke: '#888', 'stroke-width': 1.6 }, sv); s('path', { d: `M${x2} ${y + 31} l-7 -4 v8 z`, fill: '#888' }, sv); } });
      s('text', { x: 10, y: 22, 'font-size': 13, style: 'fill:var(--accent)', 'font-weight': 700, text: `${M.n}｜${M.who}` }, sv);
      if (M.loop) { const x1 = 10 + 2 * (bw + gap) + bw / 2, x0 = 10 + (bw + gap) + bw / 2; s('path', { d: `M${x1} 104 C ${x1} 160, ${x0} 160, ${x0} 104`, fill: 'none', stroke: 'var(--bad)', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, sv); s('path', { d: `M${x0} 104 l-4 8 h8 z`, fill: 'var(--bad)' }, sv); s('text', { x: (x0 + x1) / 2, y: 176, 'text-anchor': 'middle', 'font-size': 12, style: 'fill:var(--bad)', text: '觀察結果 → 資訊不夠 → 再想一輪（最大迭代次數＝煞車）' }, sv); }
      if (m === 'chatflow') s('text', { x: 10 + 4 * (bw + gap) + bw / 2, y: 122, 'text-anchor': 'middle', 'font-size': 11.5, style: 'fill:var(--accent)', text: '★ 金額不讓 LLM 算' }, sv);
      const ci = KEYS.indexOf(m) + 1;
      out.append(nt(h('span', null, h('b', null, '重點：'), M.note, h('br'), h('b', null, '課程範例：'), M.ex)),
        h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, ['規格', 'Chatbot', 'Workflow', 'Chatflow', 'Agent'].map((c, j) => h('th', { style: j === ci ? { background: 'var(--accent)', color: '#fff' } : {} }, c))), SPEC.map(r => h('tr', null, r.map((v, j) => h('td', { class: j === ci ? 'hl' : '', style: { fontWeight: j ? 400 : 600, textAlign: j ? 'center' : 'left' } }, v)))))),
        nt('能用 Workflow 就不用 Agent；需要對話再改用 Chatflow；連要查什麼都說不清楚時，才用 Agent。', 'warn'));
    }
    $('#w-modes').append(ctl, out); draw();
  })();
  U.sorter('#w-pickmode', [
    ['把 200 份出院病摘轉成結構化表格', 'Workflow', '不需要對話、步驟固定、要一次跑很多份。用 Chatflow 反而多餘。'],
    ['衛教問答：「BMI 多少算過重？」', 'Chatbot', '問了就答的單輪問答，一段四段式 System Prompt 就夠。'],
    ['家屬多輪描述個案 → 判定等級 → 查表算給付', 'Chatflow', '有對話、有分支、要插入程式碼計算——長照 3.0 Chatflow 就是這一型。'],
    ['「這個主題的最新證據有哪些？」要自己決定查哪些來源、查幾次', 'Agent', '事前說不清楚要查什麼，要組合多個來源，也能接受每次路徑不同。'],
    ['每週一自動生成上週個案統計報告', 'Workflow', '固定步驟、不需要對話。'],
    ['依使用者回答的問題類型，分流到 CMS 量表或給付標準兩個知識庫', 'Chatflow', '分支有限，流程圖畫得完，不需要 Agent。'],
  ], ['Chatbot', 'Workflow', 'Chatflow', 'Agent'], '若你能畫得出流程圖，就該用 Chatflow／Workflow。');

  // ================= P03 =================
  (function () {
    let seed = 1, maxIt = 5; const ctl = h('div'), out = h('div');
    const TOOLS = [['Wikipedia', '「肌少症」條目'], ['知識庫', '國健署調查報告'], ['Tavily 搜尋', '近期研究新聞'], ['Wikipedia', '「握力」條目'], ['知識庫', '衛教手冊・運動建議']];
    ctl.append(row(h('button', { class: 'btn', onclick: () => { seed++; draw(); } }, '▶ 兩邊各再跑 3 次'), slider('Agent 最大迭代次數', 1, 8, 1, () => maxIt, v => maxIt = v, draw)));
    function draw() {
      out.innerHTML = ''; const R = rng(seed * 97 + maxIt), wf = h('div'), ag = h('div'); const agTok = [];
      for (let k = 0; k < 3; k++) {
        const t = (1.7 + R() * .15).toFixed(1);
        wf.append(h('div', { style: { padding: '6px 0', borderBottom: '1px dashed var(--line)' } }, lbl(`第 ${k + 1} 次　`), ['開始', '知識檢索', 'LLM', '輸出'].map(x => tok(x)), lbl(` ${t}s・約 2,750 tokens`)));
        let need = 2 + Math.floor(R() * 4), it = Math.min(need, maxIt), seq = [];
        for (let i = 0; i < it; i++) seq.push(TOOLS[Math.floor(R() * TOOLS.length)]);
        const tk = 900 + it * (1100 + Math.floor(R() * 500)); agTok.push(tk); const cut = need > maxIt;
        ag.append(h('div', { style: { padding: '6px 0', borderBottom: '1px dashed var(--line)' } }, lbl(`第 ${k + 1} 次　`), seq.map((q, i) => tok(`${i + 1}. ${q[0]}`, { title: q[1], bg: '#fdf0e7' })), cut ? tok('達上限・未完成', { bg: 'var(--bad-soft)', c: 'var(--bad)' }) : tok('Final Answer', { bg: 'var(--good-soft)' }), lbl(` ${it} 輪・約 ${fmt(tk)} tokens`)));
      }
      out.append(h('div', { class: 'grid2' }, box('Workflow（路徑固定）', wf), box('Agent（LLM 自己決定）', ag, { bg: '#f3f7fd' })),
        kpi(['Workflow 三次 Token', '2,750 × 3（一樣）', 'good'], ['Agent 三次 Token', agTok.map(fmt).join(' / '), 'bad'], ['Agent 最多／最少', (Math.max(...agTok) / Math.min(...agTok)).toFixed(1) + ' 倍']),
        nt(maxIt <= 2 ? '最大迭代次數設得太小：資訊還不夠就被迫收手，回答不完整——這也要有提示訊息告訴使用者。' : 'Workflow 的 Tracing 每次都一樣，任何一次出錯都能逐次比對；Agent 同樣的問題，這次查 2 輪、下次可能查 5 輪，費用無法事先估算。', maxIt <= 2 ? 'warn' : ''));
    }
    $('#w-runs').append(ctl, out); draw();
  })();

  // ================= P04 =================
  (function () {
    const P = { k: 5, sp: 380, hist: 5, calls: 200 }; const ctl = h('div'), out = h('div');
    const per = 290, Q = 60, A = 340, hr = 104;
    function build() { ctl.append(row(slider('Top-K（召回段數）', 1, 10, 1, () => P.k, v => P.k = v, draw), slider('System Prompt tokens', 100, 1500, 20, () => P.sp, v => P.sp = v, draw, fmt)), row(slider('保留對話歷史（輪）', 0, 15, 1, () => P.hist, v => P.hist = v, draw), slider('每天呼叫次數', 20, 2000, 20, () => P.calls, v => P.calls = v, draw, fmt), h('button', { class: 'btn sm', onclick: () => { Object.assign(P, { k: 5, sp: 380, hist: 5, calls: 200 }); ctl.innerHTML = ''; build(); draw(); } }, '回到講義預設'))); }
    const total = (k, sp = P.sp, hi = P.hist) => sp + hi * hr + k * per + Q + A;
    function draw() {
      out.innerHTML = ''; const parts = [['System Prompt', P.sp, '#7a6fb0'], ['對話歷史', P.hist * hr, '#93a3b8'], ['召回的知識庫段落', P.k * per, '#0e7a84'], ['使用者問題', Q, '#d29a3a'], ['模型回答', A, '#bc3838']], T = total(P.k);
      const W = 720, sv = svgBox(h('div'), W, 74); let x = 0;
      parts.forEach(([n, v, c]) => { const w = v / T * W; if (w <= 0) return; s('rect', { x, y: 8, width: w, height: 34, fill: c }, sv); if (w > 52) s('text', { x: x + w / 2, y: 30, 'text-anchor': 'middle', style: 'fill:#fff', 'font-size': 12, 'font-weight': 700, text: Math.round(v / T * 100) + '%' }, sv); x += w; });
      const LX = [0, 146, 274, 470, 602]; parts.forEach(([n, v, c], li) => { const lx = LX[li]; s('rect', { x: lx, y: 54, width: 10, height: 10, fill: c }, sv); s('text', { x: lx + 14, y: 63, 'font-size': 11.5, text: `${n} ${fmt(v)}` }, sv); });
      const chart = h('div'); lc(chart, [{ pts: Array.from({ length: 10 }, (_, i) => [i + 1, total(i + 1)]), color: '#0e7a84', w: 2.5, dots: true }], { w: 420, h: 220, xmin: 1, xmax: 10, ymin: 0, ymax: Math.max(5000, total(10) * 1.1), xl: 'Top-K', yl: '單次 tokens', yfmt: fmt, marks: [{ x: P.k, label: `K=${P.k}：${fmt(T)}`, color: 'var(--accent)' }], ml: 74 });
      const ret = P.k * per / T, mon = T * P.calls * 30;
      out.append(sv.parentNode, h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(chart, 440),
        h('div', null, kpi(['單次合計', fmt(T) + ' tokens'], ['召回段落佔比', Math.round(ret * 100) + '%', ret > .6 ? 'bad' : ''], ['Top-K 3 → 10', (total(10) / total(3)).toFixed(2) + ' 倍']), h('div', { style: { height: '8px' } }), kpi(['每月 tokens（×30 天）', (mon / 1e6).toFixed(1) + ' M']),
          nt(P.k === 5 && P.sp === 380 && P.hist === 5 ? '講義的例子：合計約 2,750 tokens／次，召回段落佔 53%，是最大的一塊，也會跟著 Top-K 直線增加。' : ret > .6 ? '召回段落已超過六成：先試著降低 Top-K（8 → 5 若品質不變就採用）或開 Rerank。' : P.hist > 5 ? '保留的輪數越多，每次重送的內容越多。10 輪改成 5 輪，單次可省約 16%（講義第 26 頁）。' : 'System Prompt 每次都會重送：刪掉重複的內容，範例保留 2 個就好。', ret > .6 ? 'warn' : ''))),
        tbl(['成本手法', '做法', '省多少'], [['精簡 System Prompt', '760 → 380，刪掉重複，範例留 2 個', '單次 3,130 → 2,750，省 12%'], ['降低 Top-K', '8 → 5，召回品質不變才採用', '單次 3,620 → 2,750，省 24%'], ['模型混用', '判斷、分類用小模型，寫長文才用大模型', '單價常差好幾倍，以供應商價目表為準'], ['限制對話歷史', '10 輪 → 5 輪', '單次 3,270 → 2,750，省 16%'], ['設最大迭代次數', '先設 5 次，任務複雜再加到 10 次', '5 輪 14,250，12 輪 59,400（示意）']]));
    }
    build(); $('#w-cost').append(ctl, out); draw();
  })();
  $('#w-env').append(tbl(['', 'Dify Cloud', '本地部署（Docker）'], [['建置成本', '註冊即用，五分鐘上手', '需安裝 Docker，約 30–60 分鐘'], ['資料落地', '對話與知識庫存放在雲端', '全部留在自己的機器上'], ['模型選擇', '接雲端 API', '可接雲端，也可搭配 Ollama 完全離線'], ['成本', '免費額度有限，超出需付費', '硬體自負；本地模型無 API 費用'], ['課程建議', 'W13–W15 課堂練習、專題 Demo', '專題用到真實健康資料時，改用這個']]),
    h('div', { class: 'grid2', style: { marginTop: '10px' } },
      box('金鑰規範（評分項目，也是資安底線）', h('ul', { style: { margin: '4px 0', paddingLeft: '18px' } }, h('li', null, '每位同學自行申請，不共用、不寫進報告、不上傳公開儲存庫'), h('li', null, '金鑰存在「設定 → 模型供應商」，不會出現在匯出的 DSL 檔——匯出檔可安全繳交'), h('li', null, '匯入範例 .yml 後，記得先填金鑰，否則無法執行'))),
      box('模型混用', h('ul', { style: { margin: '4px 0', paddingLeft: '18px' } }, h('li', null, 'Gemini、Groq 有免費額度，常調整，以官網為準；OpenAI 需先儲值'), h('li', null, '歷屆例子：危機等級判定改用 Groq 的小模型 避開 429／503，寫文書才用大模型'), h('li', null, 'LTC3.0 資料夾的三個 yml＝同一應用的三種版本，可直接比較；Groq 版檔名沿用 Llama，模型已改 gpt-oss-120b')))));

  // ================= P05 =================
  (function () {
    const on = { role: false, steps: false, cons: false, fmt: false }; const ctl = h('div'), out = h('div');
    const SEC = { role: ['# 角色', '你是長照衛教助理，服務對象為家庭照顧者。'], steps: ['# 步驟', '1. 先辨識是否含警訊徵象。\n2. 閱讀【參考資料】。\n3. 給衛教建議，最後提醒就醫時機。'], cons: ['# 限制', '- 不得依症狀推測特定疾病，不做診斷、不給藥物劑量。\n- 偵測到警訊（胸悶、胸痛、呼吸困難…）時，最前段標示【建議儘速就醫】。\n- 【參考資料】沒有的內容，回答「查無相關資料」。\n- 結尾加上：以上僅供參考，請諮詢醫師。'], fmt: ['# 格式', '依序輸出：【建議儘速就醫（若有警訊）】【衛教說明】【資料來源】'] };
    ctl.append(row(check('① 角色', () => on.role, v => on.role = v, draw), check('② 任務步驟', () => on.steps, v => on.steps = v, draw), check('③ 限制邊界', () => on.cons, v => on.cons = v, draw), check('④ 輸出格式', () => on.fmt, v => on.fmt = v, draw), h('button', { class: 'btn sm', onclick: () => { Object.keys(on).forEach(k => on[k] = true); ctl.querySelectorAll('input').forEach(c => c.checked = true); draw(); } }, '全部加上（教學 02）'), h('button', { class: 'btn sm', onclick: () => { Object.keys(on).forEach(k => on[k] = false); ctl.querySelectorAll('input').forEach(c => c.checked = false); draw(); } }, '全部拿掉（教學 01）')));
    function draw() {
      out.innerHTML = ''; const n = Object.values(on).filter(Boolean).length;
      const sp = n ? Object.keys(SEC).filter(k => on[k]).map(k => SEC[k].join('\n')).join('\n\n') : '你是一個健康照護助理，請回答使用者的健康問題。';
      const L = [];
      if (on.cons) L.push(h('div', { style: { color: 'var(--bad)', fontWeight: 700 } }, on.fmt || on.steps ? '【建議儘速就醫】' : '（文中某處）建議儘速就醫。'));
      if (on.fmt) L.push(h('b', null, '【衛教說明】'));
      L.push(h('div', null, on.cons ? '胸悶屬於需要警覺的徵象，原因很多，無法由文字判斷。' + (on.steps ? '若合併胸痛、冒冷汗、呼吸困難，請立即就醫或撥打 119。' : '') : '可能是心絞痛、胃食道逆流或焦慮症。建議觀察是否伴隨其他症狀，也可以試著放鬆、少吃刺激性食物…' + (on.steps ? '（有分步驟，但仍自行推測疾病）' : '')));
      if (on.role) L.push(h('div', { style: { color: 'var(--muted)', fontSize: '13px' } }, '（用語收斂為給家庭照顧者的衛教口吻）'));
      if (on.fmt) L.push(h('b', null, '【資料來源】'), h('div', null, '衛教手冊・胸痛警訊章節'));
      if (on.cons) L.push(h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, '以上僅供參考，請諮詢醫師。'));
      const Qs = [['不自行推測疾病', on.cons], ['警訊徵象前置', on.cons && (on.fmt || on.steps)], ['格式每次一致', on.fmt], ['有資料來源欄位', on.fmt], ['有免責聲明', on.cons], ['服務對象與用語明確', on.role]];
      out.append(h('div', { class: 'grid2' }, h('div', null, ttl('System Prompt'), pre(sp)), h('div', null, ttl('提問：我最近胸口悶，可能是什麼病？'), box('', h('div', null, ...L), { bg: n === 4 ? 'var(--good-soft)' : n ? '#fff' : 'var(--bad-soft)', st: { marginTop: '6px' } }))),
        h('div', { style: { marginTop: '8px' } }, Qs.map(([t, ok]) => tok((ok ? '✓ ' : '✗ ') + t, { bg: ok ? 'var(--good-soft)' : 'var(--bad-soft)', c: ok ? 'var(--good)' : 'var(--bad)' }))),
        nt(n === 4 ? '四段到齊：偵測到「胸悶」屬警訊 → 強制前置就醫建議；格式固定；標註限制。同一個模型、同一個問題，差別只在 System Prompt。' : n === 0 ? '無約束對照組：自行推測疾病（超出範圍）、沒有警訊標示、沒有來源、沒有免責。' : `還缺 ${4 - n} 段。少了任何一段，回答就容易跑掉。`, n === 4 ? '' : 'warn'));
    }
    $('#w-sp').append(ctl, out); draw();
  })();

  // ================= P06 =================
  U.sorter('#w-force', [
    ['每次都依序輸出四段，每段加粗標題', '強', '模型擅長模仿範例的形狀；保險做法：給 Few-shot 範例，或交給模板轉換節點。'],
    ['用「給家庭照顧者的衛教助理」的語氣回答', '強', '身分設定會全面影響用詞；角色要寫具體。'],
    ['使用者問到用藥時一律拒答', '中', '多數時候有效，但會被巧妙提問繞過；加流程節點做前置判斷。'],
    ['每條建議不超過 15 字', '弱', '「不超過 15 字」經常被違反；用流程節點驗證後截斷。'],
    ['算出第 4 級一般戶每月自負額', '很弱', 'LLM 是在猜下一個字，不是在算。一律用程式碼節點查表或計算。'],
    ['保證引用的是最新版給付規定', '弱', '事實正確性由訓練資料決定，Prompt 改不了；接知識庫（RAG）＋標註版本與來源。'],
  ], ['強', '中', '弱', '很弱'], '需要「保證」的東西不能只靠 Prompt。');

  // ================= P07 =================

  // ================= P08 =================

  // ================= P09 =================

  // ================= P10 =================
  U.sorter('#w-fail', [
    ['知識檢索節點召回 0 段，但文件裡明明有，系統回答「查無資料」', '找不到', '降低閾值、加大 Top-K；檢查規定是否被切散。'],
    ['召回 5 段，分數都只有 0.3 左右；答得很篤定，但引用的段落不相關', '找錯了', '開 Rerank 或提高閾值；清掉無關文件。'],
    ['context 裡有正確段落，答案卻對不上', '找到卻沒用', '提示詞寫明「只依以下內容回答」，查不到就說查不到。'],
    ['召回段落來自 2023 年版文件，正確地引用了舊版規定', '文件過期', '標上版本與生效日期；舊版下架或加註。'],
    ['5 段來自 3 份不同縣市的文件，規定互相矛盾', '文件互相矛盾', '用標籤（metadata）先篩縣市和年份，再檢索。'],
    ['問台北市的補助，答案混入新北市與 2024 年的規定', '文件互相矛盾', '不同縣市、年份的規定同時被找到，要用標籤先篩。'],
    ['正確的給付段落排在第 9 名，Top-K=5', '找不到', '先看切塊有沒有切散，再考慮 Rerank 或閾值。'],
  ], ['找不到', '找錯了', '找到卻沒用', '文件過期', '文件互相矛盾'], '前兩種調檢索設定，第三種改提示詞，後兩種整理知識庫。');
})();
