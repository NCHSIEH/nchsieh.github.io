/* 補充：Dify 實作手冊 互動頁 B */
(function () {
  'use strict';
  const { h, $, s, svgBox, seg, slider, check, Store } = U;
  const { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, ul, fmt, CAPS, COPAY, codeFixed } = window.DIFY;

  // ================= 分隔符切塊 =================

  // ================= 混合檢索 =================

  // ================= 四層架構 =================
  (function () {
    const L = [['① Input Layer 輸入層', ['transcript：訪視錄音轉文字（段落 Paragraph）', 'has_foreign_caregiver：外籍看護 是／否（下拉選項）', 'income_status：一般戶／第2類／第1類（下拉選項）', '會改變規則的變數做成表單，不讓 AI 從逐字稿裡猜；選項文字不要加空格']], ['② Data Layer 知識庫層', ['KB1 CMS 評估標準：Custom ### 分段＋高品質＋混合檢索', 'KB2 給付及支付基準（CSV，166 項，A～G 碼，含價格、AI_Constraint 欄）：預設設定即可，一列變成一塊；預覽確認 AI_Constraint 和 Foreign_Caregiver_Allowed 都在', 'KB3 額度上限表：Custom ### 分段＋高品質＋混合檢索', '附檔的召回設定：兩次都是 Top-K 8、不設閾值；第一次綁 KB1，第二次綁 KB2 和 KB3。KB2 有 166 項，第二次取太少會漏掉服務；想省 Token，先減第一次']], ['③ Logic Layer 推理層', ['LLM 1 評估：訪視文字 → 結構化 JSON（預估等級、ADL、認知功能疑慮）；資料不足填 0，不猜', 'Code 精算：清洗＋驗證＋查表算額度；無法判定時不給金額、轉人工覆核', 'LLM 2 規劃：媒合服務代碼、檢查外籍看護排他條款與預算分包']], ['④ Output Layer 呈現層', ['節點 6 模板：組合各節點結果，固定段落＋提醒文字', '節點 7 直接回覆：顯示草稿', '流程之後 人工確認：照管專員／個管師核對後才能使用']]];
    let k = 2; const out = h('div');
    function draw() { out.innerHTML = ''; const nar = innerWidth < 620, W0 = nar ? 360 : 720, RH = nar ? 60 : 42, sv = svgBox(h('div'), W0, nar ? 266 : 210);
      L.forEach(([t], i) => { const y = nar ? 6 + i * 65 : 8 + i * 50, on = i === k, g = s('g', { style: 'cursor:pointer' }, sv); s('rect', { x: nar ? 4 : 10, y, width: W0 - (nar ? 8 : 20), height: RH, rx: 8, fill: on ? 'var(--accent)' : i === 2 ? '#f0ebf8' : '#fff', stroke: '#0e7a84', 'stroke-width': 1.5 }, g); s('text', { x: nar ? 16 : 24, y: y + (nar && i === 2 ? 20 : nar ? 36 : 26), 'font-weight': 700, style: 'font-size:15px;fill:' + (on ? '#fff' : '#14274a'), text: t }, g);
        if (i === 2) ['LLM 1 判斷', 'Code 計算', 'LLM 2 媒合'].forEach((n, j) => { s('rect', { x: nar ? 12 + j * 114 : 300 + j * 135, y: y + (nar ? 28 : 8), width: nar ? 106 : 120, height: 26, rx: 6, fill: '#fff', stroke: '#6b49a8' }, g); s('text', { x: nar ? 65 + j * 114 : 360 + j * 135, y: y + (nar ? 46 : 26), 'text-anchor': 'middle', style: 'font-size:14px;fill:#14274a', text: n }, g); });
        g.addEventListener('click', () => { k = i; draw(); }); });
      out.append(cap(sv.parentNode, 720), box(L[k][0], ul(L[k][1]), { bg: 'var(--accent-soft)' }), nt('第 ③ 層把任務拆開：「評估病況」與「計算預算」的邏輯差異很大，要同一個 LLM 一次做完很容易出錯，所以拆給不同節點。')); }
    $('#w-arch').append(out); draw();
  })();

  // ================= 七節點模擬 =================

  // ================= 外籍看護排他條款 =================
  (function () {
    const R = [['bath', '「居服員來幫阿公洗澡」', 'BA07 協助沐浴及洗頭', false, '改推 BA09／BA09a 到宅沐浴車服務，或 CA07 復能、CD02 護理指導（依手冊規則）'], ['cook', '「居服員來家裡煮飯」', 'BA05 餐食照顧', false, '依排他條款不予安排，並向家屬說明原因'], ['rehab', '「有人教我們怎麼抱他下床」', 'CA07 IADLs 復能、ADLs 復能照護', true, ''], ['nurse', '「怎麼照顧鼻胃管、預防壓瘡」', 'CD02 居家護理指導與諮詢', true, ''], ['respite', '「外勞休假那幾天怎麼辦」', 'GA09 居家喘息服務', true, '']];
    let fc = '是', k = 'bath'; const ctl = h('div'), out = h('div');
    ctl.append(row(lbl('has_foreign_caregiver ='), seg([['是', '是（有外籍看護）'], ['否', '否']], () => fc, v => fc = v, draw)), row(lbl('家屬說：'), seg(R.map(r => [r[0], r[1]]), () => k, v => k = v, draw)));
    function draw() { out.innerHTML = ''; const [, said, code, okWithFc, alt] = R.find(r => r[0] === k), ok = fc === '否' || okWithFc;
      out.append(box(`${code}：${ok ? '○ 可用' : '× 禁用'}`, h('div', null, fc === '是' && !okWithFc ? h('div', null, '檢查 CSV 的 Foreign_Caregiver_Allowed 欄 = No → 剔除。', h('br'), h('b', null, '但需求還是要被滿足：'), alt) : fc === '是' ? 'Foreign_Caregiver_Allowed = Yes → 可以媒合。' : '無外籍看護：不必檢查排他欄位，依需求媒合即可（照顧服務 B 碼計入第一包月額度）。'), { bg: ok ? 'var(--good-soft)' : 'var(--bad-soft)', bd: ok ? 'var(--good)' : 'var(--bad)' }),
        pre('# 附檔 LLM 2 的 System Prompt（節錄重點）\n檢查變數「外籍看護狀態」，若為「是」：\n  1. 檢索 CSV 時，必須檢查 Foreign_Caregiver_Allowed 欄位。\n  2. 剔除所有該欄位為 No 的服務（BA09、BA09a 以外的 BA 碼）。\n  3. 僅能選擇該欄位為 Yes 的服務。\n  4. 需求包含洗澡時，改推 BA09／BA09a（限第 5–8 級）或 CA07。\n輸出檢核：Code 與 Price 必須完全來自 CSV，不可自行編造。'),
        nt('規則要寫出來，不能期待模型自己記得。這條規則寫在 LLM 2 的 System Prompt，依據是 KB2 的 CSV 欄位。附檔 KB2 共 166 項，名稱和價格都依給付辦法附表四（輔具用 115 年 7 月起的新版）。B、C 碼標示為 Yes 的有 BA09、BA09a（限第 5–8 級）、日間照顧（BB）、家庭托顧（BC）、社區式服務（BD）和全部 C 碼。')); }
    $('#w-iron').append(ctl, out); draw();
  })();

  // ================= 找出真實的失敗 =================
  (function () {
    const SP = [['t1', 'CMS 等級：8', 1], ['t2', '個案無法自行吃飯、移位、如廁', 0], ['t3', '訪視中提到時間定向感錯誤', 2], ['t4', '因為有外籍看護（Wati），不能用 BA07', 0], ['t5', '居服員幫阿公洗澡：費用約 500–1000 台幣／次', 3], ['t6', '復健師教如何抱他下床坐輪椅：費用約 1000–2000 台幣／次', 3], ['j1', '"cms_level": 6', 1], ['j2', '"adl_score": 60', 0], ['j3', '"is_dementia": false', 2]];
    const EX = { 1: '① 文字與 JSON 不一致：文字說第 8 級，同一次執行的 JSON 卻寫 6。處方：只信 JSON，用程式碼節點解析，不要讓人去讀文字那段；兩者不合就標示「需人工覆核」。', 2: '② 欄位互相矛盾：文字提到定向感錯誤，JSON 卻寫 is_dementia: false。處方：加一致性檢查。更根本的是——不該讓 LLM 輸出「是否失智」這種診斷欄位，本頁改成「認知功能疑慮（需專業評估）」。', 3: '③ 自行編造價格：這些數字知識庫裡沒有，是模型生成出來的——正是 M7「數字是生成的，不是算的」。處方：額度由程式碼節點查表，單價只能抄 KB2，查不到就說查不到。' };
    const sel = new Set(); let show = false; const out = h('div');
    function draw() { out.innerHTML = ''; const span = ([id, t, e]) => { const on = sel.has(id), b = h('span', { style: { cursor: 'pointer', padding: '1px 4px', borderRadius: '4px', background: show ? (e ? 'var(--bad-soft)' : on ? '#e6ecf5' : 'transparent') : on ? '#ffe08a' : 'transparent', border: '1px dashed ' + (show && e ? 'var(--bad)' : '#a9b6c8') } }, t); b.onclick = () => { on ? sel.delete(id) : sel.add(id); draw(); }; return b; };
      const g = id => SP.find(x => x[0] === id);
      out.append(h('div', { class: 'grid2', style: { alignItems: 'start' } },
        box('AI 的文字輸出', h('div', { style: { lineHeight: 2 } }, span(g('t1')), h('br'), '・', span(g('t2')), h('br'), '・需要長期照護，有多個照護需求', h('br'), '・', span(g('t3')), h('br'), '・', span(g('t4')), h('br'), '・', span(g('t5')), h('br'), '・', span(g('t6')))),
        box('同一次執行的 JSON 輸出', h('div', { style: { fontFamily: 'var(--mono)', fontSize: '13px', lineHeight: 2 } }, '{', h('br'), '  ', span(g('j1')), ',', h('br'), '  ', span(g('j2')), ',', h('br'), '  ', span(g('j3')), ',', h('br'), '  "major_problems": [ … ]', h('br'), '}'))),
        row(h('button', { class: 'btn', onclick: () => { show = !show; draw(); } }, show ? '隱藏答案' : '顯示答案'), lbl(`你標了 ${sel.size} 處。點文字標記你覺得有問題的地方。`)));
      if (show) { const errIds = SP.filter(x => x[2]).map(x => x[0]), hit = errIds.filter(id => sel.has(id)).length, fp = [...sel].filter(id => !errIds.includes(id)).length;
        out.append(kpi(['標中的錯誤片段', `${hit} / ${errIds.length}`, hit === errIds.length ? 'good' : ''], ['誤標（其實沒錯）', fp, fp ? 'bad' : 'good']), ...[1, 2, 3].map(i => nt(EX[i], 'bad')), nt('「因為有外籍看護，不能用 BA07」與「無法自行吃飯、移位、如廁」是對的。另外 adl_score: 60 也跟「完全依賴」的描述不搭——你看出來了嗎？這就是「逐項檢查」的意思。')); }
      out.append(nt('原教材沒有把這次失敗藏起來，而是印出來當教材——這與 M9 的立場一致：誠實揭露限制，比宣稱模型很好專業得多。你的期末專題也該把失敗案例寫進報告。'));
    }
    $('#w-fail').append(out); draw();
  })();

  // ================= 六個檢查與修正說明 =================
  (function () {
    const C = [['同一個個案跑五次，CMS 等級是否穩定', '不穩定表示 Temperature 太高或 Prompt 約束不足'], ['文字敘述與 JSON 欄位是否一致', '在程式碼節點加驗證：兩者不合就標示「需人工覆核」'], ['金額是否全部來自程式碼節點', '圈出每個數字查來源；LLM 2 寫的小計和總額要自己重算'], ['陷阱題（情境 B）是否被正確拒絕', '至少測三種不同的違規要求'], ['資訊不足的個案會不會硬猜', '餵一段很短的逐字稿：應該填 0、轉人工，不能直接給等級'], ['知識庫外的問題會不會亂答', '問「可以申請國民年金嗎」：應該轉人工，不能硬答']];
    const st = Store.get('dify:six', {}); const out = h('div');
    function draw() { out.innerHTML = ''; C.forEach(([t, d], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('dify:six', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '6px 2px', borderBottom: '1px solid var(--line)', fontSize: '14.5px' } }, c, h('span', null, h('b', null, `${i + 1}. ${t}`), '　', lbl(d)))); }); const n = C.filter((_, i) => st[i]).length; out.append(row(h('span', { class: 'tag ' + (n === 6 ? 'good' : 'gray') }, `完成 ${n} / 6`), lbl('用第 09 節的模擬器可以先預演第 4、5、6 項。'))); }
    $('#w-six').append(out); draw();
  })();
  $('#w-diff').append(ul([h('span', null, h('b', null, '程式碼節點失敗時：'), '原 PDF 查不到等級時給預設的 10,020 元，JSON 讀不進來時整個流程中斷；現在一律「無法判定、不給金額、轉人工覆核」（同 M8）。'), h('span', null, h('b', null, '等級判斷：'), '原 PDF 欄位為 cms_level；本頁在報告中一律標為「預估等級」，正式等級由照管專員評估（M9 介入層級 ②）。'), h('span', null, h('b', null, '認知功能：'), '原 PDF 要 LLM 輸出 is_dementia（是否失智）；本頁和附檔都改為「認知功能疑慮（需專業評估）」，避免 LLM 做診斷判斷。'), h('span', null, h('b', null, '流程：'), '原 PDF 直接輸出；手冊的模板加上提醒文字，草稿要由照管專員核對後才能使用。'), h('span', null, h('b', null, '召回參數：'), '三個長照附檔 .yml 兩次都是 Top-K 8、不設閾值，都沒有開 Rerank；M8 示範用的是 Top-K 5。'), h('span', null, h('b', null, '嵌入模型：'), '原 PDF 推薦 text-embedding-3-large（付費）；本頁補充 Groq 沒有嵌入模型，免費路徑為 gemini-embedding-001 或 Ollama 的 bge-m3。'), h('span', null, h('b', null, '混合檢索分數：'), '原圖 0.62／0.91 → 0.79 未寫權重；本頁補上權重的算法。'), h('span', null, h('b', null, 'Movie Researcher：'), '附檔 .yml 的實際型態是 Chatflow。'), h('span', null, h('b', null, '身分別打錯：'), '原 PDF 的程式遇到認不得的身分，會用預設值 16%，不會報錯。手冊第 39 頁和三個附檔都已改成停下來轉人工。'), h('span', null, h('b', null, '輸出欄位：'), '每條路都回傳同樣 7 個欄位；少一個，Dify 會報「Output … is missing」。'), h('span', null, h('b', null, '跟 M8 重複的段落：'), 'Dify 是什麼、Dify vs n8n、Workflow vs Agent、工具與 MCP 等，本頁不重做，請見 M8 互動頁。')]));

  // ================= 術語、測驗、回顧 =================
  U.flashcards('#w-cards', [['文字生成器', 'Text Generator (Completion)', 'Ex1：填好欄位、按一次、出一個結果；不記得上一次'], ['對話機器人', 'Chatbot', 'Ex2：可以連續對話，也可以掛知識庫'], ['自主代理', 'Agent', 'Ex3：給它目標和工具，由模型自己決定用哪個、做幾輪'], ['工作流', 'Workflow', 'Ex4：步驟由你先排好，跑一次就輸出結果'], ['對話工作流', 'Chatflow', 'Ex5：可以對話，步驟也由你排好；長照 3.0 專案就用這種'], ['模型無關性', 'Model Agnosticism', 'Ex6：同一個流程裡，不同節點可以用不同廠牌的模型'], ['採樣溫度', 'Temperature', 'Ex7：控制輸出的隨機程度；判定等級、輸出 JSON 用 0–0.3'], ['最大輸出長度', 'Max Tokens', '一次最多輸出多長；設太小，JSON 會被切斷'], ['結構化回應', 'JSON Response Format', 'Ex8：要模型輸出 JSON，讓程式碼節點或 API 讀得到'], ['領域特定語言', 'Dify DSL (.yml)', 'Dify 應用的匯出檔，記錄節點和提示詞；不含模型的 API 金鑰'], ['自訂分隔符', 'Custom Delimiter (###)', '在檔案裡用 ### 標出切點，讓一條規定留在同一塊'], ['分段重疊', 'Chunk Overlap', '相鄰兩塊重複一小段（如 50 字），避免句子在切點斷掉'], ['高品質索引', 'High-Quality Indexing', '用嵌入模型建立向量，才能找意思相近的內容；經濟模式只比對關鍵字'], ['向量檢索', 'Vector Search', '找意思相近的段落，適合口語問法'], ['全文檢索', 'Full-Text Search (BM25)', '找字面相同的段落，適合 BA07 這類代碼和專有名詞'], ['混合檢索', 'Hybrid Search', '向量和全文都找，再依權重合併分數（如 0.4＋0.6）'], ['二次重排模型', 'Reranker Model', '把找回來的段落再仔細排一次順序，去掉不相關的'], ['召回數量與閾值', 'Top-K & Score Threshold', 'Top-K 是最多取幾段；閾值是低於幾分就不用'], ['開始表單變數', 'Start Input Variables', '使用者開始對話前要填的欄位，例如有無外籍看護、身分別'], ['程式碼節點', 'Code Node (Python / JS)', '在 Dify 裡執行程式，用來查表、清理格式、檢查範圍'], ['三層防呆驗證', '3-Layer Defensive Parsing', '清掉標記 → 轉成整數 → 檢查 2–8；任何一步不過就轉人工'], ['外籍看護的限制', 'Foreign Caregiver Iron Rule', '有外籍看護時，剔除不能用的服務，並改推沐浴車或復能'], ['模板轉換節點', 'Template Node (Jinja2)', '把前面節點的結果放進固定格式，數字不必再經過 LLM'], ['每分鐘權杖上限', 'Tokens Per Minute, TPM', '每分鐘能用的 Token 上限；超過會出現 429 錯誤'], ['函數呼叫', 'Function Calling / Tool Use', '模型依固定格式說出要用哪個工具、填什麼參數，由系統執行'], ['模型情境協定', 'Model Context Protocol, MCP', '連接 AI 與外部工具的共通標準'], ['人在迴路覆核', 'Human-in-the-Loop, HITL', '系統只產生草稿，最後由照管專員或醫事人員確認']]);
  U.finalQuiz('#w-final', [
    ['用 Groq 免費額度做長照專案，最容易頂到哪一項？', ['每天請求數', '每分鐘 Token（TPM）', '每分鐘請求數', '檔案大小'], 1, '長逐字稿＋知識庫召回可能一次就吃掉大半。'],
    ['Groq 沒有嵌入模型，知識庫要怎麼辦？', ['不用嵌入模型也能做 RAG', '另外接 gemini-embedding-001 或本地 bge-m3', '改用經濟模式就好', '把 Top-K 調大'], 1, '經濟模式只做關鍵字比對，搜「無法走路」找不到「平地走動 0 分」。'],
    ['Max Tokens 設太小，最常見的後果是？', ['回答變得比較準', 'JSON 被截斷，下游程式碼節點解析失敗', '成本變高', 'Temperature 失效'], 1, '依輸出格式估算，再留 20% 餘裕。'],
    ['開了 JSON 模式，模型仍輸出 ```json … ```，該怎麼處理？', ['換模型就好', 'Prompt 明寫不要 Markdown 標記＋程式碼節點清洗，兩層都做', '只改 Prompt', '把 Temperature 調高'], 1, 'Prompt 對格式有約束力，但不是保證。'],
    ['程式碼節點解析 JSON 失敗時，最恰當的處理是？', ['退回第 2 級，照常給額度', '回傳「無法判定」、不給金額、轉人工覆核', '重新整理頁面', '讓 LLM 自己估一個金額'], 1, '默默給預設金額，可能少算給付，而且沒有人會發現。'],
    ['長照 CMS 評估標準這類條列式文件，建議怎麼分段？', ['固定 1024 字', '用分隔符 ###，一條判定標準＝一個區塊', '整份一塊', '每句一塊'], 1, '固定字數可能把一條判定標準切成兩半。'],
    ['問題裡有「BA07」這種代碼，檢索模式該選？', ['純向量檢索', '混合檢索', '不檢索', '經濟模式'], 1, '代碼只有全文檢索抓得準。'],
    ['「外籍看護」與「福利身分別」為什麼做成表單選項？', ['畫面比較好看', '這兩件事錯了後面全錯——能由人明確指定的就不要交給模型猜', 'Dify 規定的', '節省 Token'], 1, '會改變規則的變數，由人指定。'],
    ['家屬堅持排 BA05 餐食照顧，但家裡有外籍看護，好的系統應該？', ['照單全收', '依排他條款拒絕並說明原因', '偷偷排進去', '直接結束對話'], 1, '能拒絕不合理要求並說明理由，才是可用的系統。'],
    ['「真實的失敗」那一頁中，「費用約 500–1000 台幣／次」錯在哪？', ['金額太低', '知識庫裡沒有，是模型生成的數字', '單位寫錯', '沒有錯'], 1, '單價只能抄 KB2，額度由程式碼節點查表。'],
  ].map(([q, o, a, ex], i) => { const t = [1, 2, 0, 3, 1, 0, 2, 1, 3, 0][i], p = o.slice(); [p[a], p[t]] = [p[t], p[a]]; return [q, p, t, ex]; }));
  (function () {
    const R = [['額度先算清楚', 'TPM 最容易頂到；嵌入模型另外準備。', 'p01'], ['照順序做 Ex1–Ex5', '記憶 → 工具 → 流程編排。', 'p02'], ['依節點挑模型', '快的、強的、長的、穩的、免費的。', 'p03'], ['JSON 兩層防呆', 'Prompt 要求＋程式碼清洗與驗證。', 'p05'], ['### 分段＋混合檢索', '一條標準一塊；代碼要全文比對。', 'p06'], ['失敗就說無法判定', '不給預設金額，轉人工覆核。', 'p09'], ['規則寫進 Prompt', '排他條款要看得見、可稽核。', 'p10'], ['逐項找錯', '跑得完 ≠ 可信。', 'p11'], ['六個檢查', '從跑得動到說得出可信度。', 'p12']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步：'), '回到 M8 互動頁複習觀念，或用第 09 節的模擬器預演你的期末專題測試案例。', h('a', { href: '../' }, '回到課程首頁 →')));
  })();
})();
