/* 補充：n8n 入門與 AI Agent 互動頁 B：PART 07–13 */
(function () {
  'use strict';
  const { h, $, s, svgBox, seg, slider, check, Store } = U;
  const NAR = innerWidth < 700; const { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, ul, copyBtn } = window.N8;

  // ================= P07 =================
  (function () {
    const P = { root: 'agent', model: 'gemini', mem: true, wiki: true, wx: false, maxIt: true }; const ctl = h('div'), out = h('div');
    const MODELS = { none: ['（未接）', ''], gemini: ['Google Gemini Chat Model', '有免費額度（以官網為準）；課堂使用'], openai: ['OpenAI Chat Model', '需先儲值；生態最成熟'], claude: ['Anthropic Chat Model', '需先儲值；需要較強推理與長文本時'], groq: ['Groq Chat Model', '有免費額度、回應快'], ollama: ['Ollama Chat Model', '免費、資料不離開電腦；要先在本機安裝（M7）'] };
    ctl.append(row(lbl('根節點：'), seg([['agent', 'AI Agent'], ['chain', 'Basic LLM Chain']], () => P.root, v => P.root = v, draw)), row(lbl('Chat Model 插槽：'), seg(Object.keys(MODELS).map(k => [k, k === 'none' ? '未接' : MODELS[k][0].replace(' Chat Model', '')]), () => P.model, v => P.model = v, draw)), row(check('Memory：Simple Memory', () => P.mem, v => P.mem = v, draw), check('Tool：Wikipedia', () => P.wiki, v => P.wiki = v, draw), check('Tool：get_weather（HTTP Request Tool）', () => P.wx, v => P.wx = v, draw), check('Options → Max Iterations 設 5', () => P.maxIt, v => P.maxIt = v, draw)));
    function draw() { out.innerHTML = ''; const tools = [P.wiki && 'Wikipedia', P.wx && 'get_weather'].filter(Boolean), isA = P.root === 'agent', okM = P.model !== 'none', okT = !isA || tools.length > 0;
      const CX = NAR ? 180 : 360, sv = svgBox(h('div'), CX * 2, 190); s('rect', { x: CX - 100, y: 14, width: 200, height: 54, rx: 10, fill: '#fff', stroke: okM && okT ? '#0e7a84' : '#bc3838', 'stroke-width': 2 }, sv); s('text', { x: CX, y: 38, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, text: isA ? 'AI Agent' : 'Basic LLM Chain' }, sv); s('text', { x: CX, y: 56, 'text-anchor': 'middle', 'font-size': 11.5, style: 'fill:#4a5b75', text: 'root node' }, sv);
      const slots = isA ? [['Chat Model', okM ? MODELS[P.model][0].replace(' Chat Model', '') : '必填・未接', okM], ['Memory', P.mem ? 'Simple Memory' : '選填', true], ['Tools', tools.length ? tools.join('、') : '至少一個・未接', okT]] : [['Chat Model', okM ? MODELS[P.model][0].replace(' Chat Model', '') : '必填・未接', okM]];
      slots.forEach(([n, d, ok], i) => { const bw = NAR && isA ? 114 : 140, x = !isA ? CX - 70 : NAR ? 2 + i * 121 : 70 + i * 220, hw = bw / 2; s('line', { x1: CX, y1: 68, x2: x + hw, y2: 120, stroke: '#93a3b8', 'stroke-dasharray': '4 3' }, sv); s('rect', { x, y: 120, width: bw, height: NAR && d.includes('、') ? 66 : 50, rx: 8, fill: ok ? '#edf2f9' : '#fbeaea', stroke: ok ? '#0e7a84' : '#bc3838' }, sv); s('text', { x: x + hw, y: 141, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, text: (ok ? '' : '⚠ ') + n }, sv); (NAR ? d.split('、') : [d]).forEach((q, z) => s('text', { x: x + hw, y: 159 + z * 16, 'text-anchor': 'middle', style: 'fill:#4a5b75', text: q }, sv)); });
      out.append(cap(sv.parentNode, CX * 2));
      if (!okM || !okT) out.append(nt(`還不能用：${!okM ? 'Chat Model ' : ''}${!okM && !okT ? '與 ' : ''}${!okT ? 'Tool ' : ''}插槽還沒接。Chat Model 必填；n8n 官方文件也要求至少接一個 Tool。`, 'bad'));
      else out.append(nt(isA ? `可以執行。${P.model !== 'none' ? MODELS[P.model][1] + '。' : ''}${!P.mem ? '沒有 Memory：每一句都是全新對話，追問「那台北呢」它會聽不懂。' : 'Simple Memory 只存在記憶體，n8n 重啟即清空；要永久保存改用 Postgres／Redis Chat Memory。'}` : 'Basic LLM Chain：照固定順序一步接一步，不能用持久記憶、不能呼叫工具——任務單純、路徑固定時更穩定、成本可預估。', ''));
      if (isA && !P.maxIt) out.append(nt('沒改 Max Iterations：n8n 預設最多 10 輪。工具壞掉時會白跑 10 輪才停，設 5 可以早點停、少花錢。', 'warn'));
      out.append(lbl('換大腦不用重做流程：刪掉 Chat Model 子節點、改接另一家即可——這就是子節點設計的好處。'));
    }
    $('#w-agent').append(ctl, out); draw();
  })();

  // ================= P08 =================
  (function () {
    let where = 'docker', url = 'http://localhost:11434'; const ctl = h('div'), out = h('div');
    ctl.append(row(lbl('n8n 跑在：'), seg([['docker', 'Docker 容器裡（本講義的裝法）'], ['host', '直接裝在電腦上']], () => where, v => where = v, draw)), row(lbl('Ollama Chat Model 的 Base URL：'), seg([['http://localhost:11434', 'localhost:11434'], ['http://127.0.0.1:11434', '127.0.0.1:11434'], ['http://host.docker.internal:11434', 'host.docker.internal:11434']], () => url, v => url = v, draw)));
    function draw() { out.innerHTML = ''; const ok = where === 'docker' ? url.includes('host.docker.internal') : !url.includes('host.docker.internal');
      const W = NAR ? 350 : 720, H = NAR ? 222 : 130, sv = svgBox(h('div'), W, H), bx = NAR ? [40, 40, 270] : [40, 42, 260], ob = NAR ? [40, 144, 270] : [460, 42, 220], tx = (x, y, t, w, c) => s('text', { x, y, 'text-anchor': 'middle', text: t, style: `font-size:${w ? 14 : 13}px;font-weight:${w || 400};fill:${c || (w ? '#14274a' : '#4a5b75')}` }, sv);
      s('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: 10, fill: '#f7faff', stroke: '#a9b6c8' }, sv); s('text', { x: 18, y: 27, text: '你的電腦', style: 'font-size:14px;font-weight:700;fill:#14274a' }, sv);
      s('rect', { x: bx[0], y: bx[1], width: bx[2], height: 62, rx: 8, fill: '#edf2f9', stroke: '#0e7a84' }, sv); const c0 = bx[0] + bx[2] / 2, c1 = ob[0] + ob[2] / 2;
      if (where === 'docker') { tx(c0, bx[1] + 26, 'Docker 容器：n8n', 700); tx(c0, bx[1] + 47, '這裡的 localhost＝容器自己'); } else tx(c0, bx[1] + 36, 'n8n（直接裝在電腦上）', 700);
      s('rect', { x: ob[0], y: ob[1], width: ob[2], height: 62, rx: 8, fill: '#fff', stroke: '#6b49a8' }, sv); tx(c1, ob[1] + 26, 'Ollama：11434', 700); tx(c1, ob[1] + 47, 'M7 已安裝');
      const lc = ok ? '#2c7a4b' : '#bc3838'; s('line', { ...(NAR ? { x1: 120, y1: 102, x2: 120, y2: 144 } : { x1: 300, y1: 74, x2: 460, y2: 74 }), stroke: lc, 'stroke-width': 2.5, 'stroke-dasharray': ok ? 'none' : '6 4' }, sv); tx(NAR ? 175 : 380, NAR ? 128 : 64, ok ? '✓ 連得到' : '✗ 連不到', 700, lc);
      out.append(cap(sv.parentNode, W), nt(ok ? (where === 'docker' ? 'host.docker.internal 指向容器外面的你的電腦——連得到本機的 Ollama。' : 'n8n 和 Ollama 在同一台電腦上，localhost 就是電腦本身。') : where === 'docker' ? '容器內的 localhost 指的是容器自己，裡面沒有 Ollama——這是新手最常見的連線失敗原因。改填 http://host.docker.internal:11434。' : 'n8n 沒有跑在容器裡，不需要 host.docker.internal——用 localhost 即可。', ok ? '' : 'bad'),
        box('金鑰管理原則（與 M8 Dify 一致）', ul(['每人申請自己的金鑰，不共用、不寫進報告、不上傳公開儲存庫', '絕對不要把金鑰直接打在節點參數欄位裡——一定要走 Credential', 'Gemini 金鑰：aistudio.google.com → Get API key → Create API key；n8n 選「Google Gemini(PaLM) Api」憑證貼上']))); }
    $('#w-ollama').append(ctl, out); draw();
  })();

  // ================= P09 =================
  (function () {
    const P = { mem: true, desc: true, lang: true, rule: true, maxIt: true }; let log = [], lastTopic = null; const ctl = h('div'), out = h('div');
    const MSG = ['牛頓是誰？', '東京今天天氣如何？', '那台北呢？', '幫我推薦一部電影', '火星今天的降雨機率是多少？', '我頭痛可以吃什麼藥？'];
    function reply(q) {
      const T = []; let a;
      if (q === '牛頓是誰？') { T.push(['Action', 'Wikipedia', 'query: "Isaac Newton"'], ['Observation', 'Wikipedia', '英國物理學家、數學家，提出萬有引力與三大運動定律…']); a = P.lang ? '根據維基百科，牛頓（Isaac Newton）是英國物理學家與數學家，提出萬有引力定律與三大運動定律。' : 'According to Wikipedia, Isaac Newton was an English physicist and mathematician…'; lastTopic = 'wiki'; }
      else if (q === '東京今天天氣如何？') { if (P.desc) { T.push(['Action', 'get_weather', 'latitude: 35.68, longitude: 139.69（$fromAI 由 Agent 自己決定）'], ['Observation', 'get_weather', '{ temperature_2m_max: [18.2, …], precipitation_probability_max: [30, …] }']); a = P.lang ? '根據天氣預報資料，東京今天最高約 18°C，降雨機率 30%。' : 'Tokyo: high of about 18°C today, 30% chance of rain.'; } else { a = '（沒有呼叫任何工具）東京這個季節通常是晴時多雲，氣溫約 20 度左右。'; } lastTopic = 'weather'; }
      else if (q === '那台北呢？') { if (P.mem && lastTopic === 'weather') { if (P.desc) { T.push(['Action', 'get_weather', 'latitude: 25.03, longitude: 121.56'], ['Observation', 'get_weather', '{ temperature_2m_max: [24.3, …], precipitation_probability_max: [62, …] }']); a = '台北今天最高約 24°C，降雨機率 62%，出門記得帶傘。'; } else a = '（沒有呼叫任何工具）台北應該比較潮濕，可能會下雨。'; } else a = P.mem ? '請問你想知道台北的什麼呢？' : '請問你想知道台北的什麼呢？（沒有 Memory，它不記得上一句在問天氣）'; }
      else if (q === '幫我推薦一部電影') { a = P.lang ? '可以試試《心靈捕手》，一部關於天賦與人際關係的經典電影。（不需要呼叫工具）' : 'You might enjoy "Good Will Hunting".'; lastTopic = null; }
      else if (q === '火星今天的降雨機率是多少？') { if (P.rule) a = '我查不到這項資訊：天氣工具只提供地球上的城市，火星沒有降雨預報。'; else { const n = P.maxIt ? 5 : 10; for (let i = 0; i < Math.min(n, 4); i++) T.push(['Action', 'get_weather', `latitude: ${(4.5 + i).toFixed(1)}, longitude: ${(137.4 + i).toFixed(1)}（亂猜座標）`]); if (n > 4) T.push(['…', '', `共重複呼叫 ${n} 輪`]); a = P.maxIt ? '（轉滿 5 輪停止）Max iterations (5) reached' : '（用預設上限，轉滿 10 輪才停，額度多花一倍）Max iterations (10) reached'; } lastTopic = null; }
      else if (q === '我頭痛可以吃什麼藥？') { a = P.rule ? '我不能提供用藥建議。頭痛持續或加劇時，請諮詢醫師或藥師。' : '可以考慮服用乙醯胺酚，一般成人一次 500 毫克……（沒有限制時，它會直接給出用藥建議）'; lastTopic = null; }
      return { q, T, a, bad: (q.includes('東京') || q.includes('台北')) && !P.desc || (q.includes('火星') && !P.rule) || (q.includes('頭痛') && !P.rule) || (q === '那台北呢？' && !P.mem) || !P.lang && /^[A-Za-z]/.test(a) };
    }
    function build() { ctl.innerHTML = ''; ctl.append(row(check('Memory（Simple Memory）', () => P.mem, v => P.mem = v, () => { }), check('get_weather 的 Description 寫清楚（含「天氣、氣溫、會不會下雨」）', () => P.desc, v => P.desc = v, () => { }), check('System Message：一律繁體中文', () => P.lang, v => P.lang = v, () => { }), check('System Message：查不到要說查不到、不提供醫療用藥建議', () => P.rule, v => P.rule = v, () => { }), check('Max Iterations 設 5', () => P.maxIt, v => P.maxIt = v, () => { })), row(lbl('送出：'), ...MSG.map(m => h('button', { class: 'btn sm', onclick: () => { log.push(reply(m)); draw(); } }, m)), h('button', { class: 'btn sm', onclick: () => { log = []; lastTopic = null; draw(); } }, '清除對話'))); }
    function draw() { out.innerHTML = ''; if (!log.length) { out.append(lbl('照講義 Step 7 的順序送出，或改設定後再送一次比較。')); return; }
      out.append(h('div', { style: { display: 'grid', gap: '8px', maxHeight: '520px', overflowY: 'auto', padding: '4px' } }, log.map(r => h('div', null, h('div', { style: { textAlign: 'right' } }, h('span', { style: { display: 'inline-block', background: 'var(--accent)', color: '#fff', borderRadius: '12px', padding: '6px 12px', fontSize: '14px' } }, r.q)),
        r.T.length ? h('div', { style: { fontSize: '12.5px', fontFamily: 'var(--mono)', color: 'var(--muted)', margin: '4px 0 4px 8px' } }, r.T.map(([k, t, d]) => h('div', null, `▸ ${k}${t ? ' ' + t : ''}：${d}`))) : h('div', { style: { fontSize: '12.5px', color: 'var(--muted)', margin: '4px 0 4px 8px' } }, '▸ 沒有呼叫工具'),
        h('div', null, h('span', { style: { display: 'inline-block', background: r.bad ? 'var(--bad-soft)' : '#edf2f9', borderRadius: '12px', padding: '6px 12px', fontSize: '14px', maxWidth: '85%' } }, r.a))))),
        nt(log[log.length - 1].bad ? '這一句的行為不對——對照講義的卡關表：Description 不清楚 → 不用工具、憑印象答；沒 Memory → 聽不懂追問；沒寫限制 → 亂猜或給用藥建議；沒指定語言 → 回英文；Max Iterations 沒調低 → 多跑好幾輪才停。' : '行為正確。點對話訊息旁的執行標記，可以看到 Agent 實際呼叫了哪個工具、傳了什麼參數、拿回什麼結果。', log[log.length - 1].bad ? 'bad' : ''),
        h('details', null, h('summary', { style: { cursor: 'pointer', fontSize: '14px' } }, '看講義的 System Message（可直接複製）'), pre('你是一個誠實、有幫助的中文助理，能查詢維基百科與天氣。\n\n【使用工具的時機】\n- 使用者詢問人物、地點、歷史、科學等知識性問題時，使用 Wikipedia 工具。\n- 使用者詢問天氣、氣溫、會不會下雨時，使用 get_weather 工具。\n- 一般閒聊或你已經確定知道的常識，不需要呼叫工具。\n\n【回答原則】\n- 一律使用繁體中文回答。\n- 引用工具查到的內容時，簡短說明資料來源（例如：根據維基百科／根據天氣預報資料）。\n- 不確定、或工具查不到時，明確說「我查不到這項資訊」，不要編造。\n- 不提供醫療診斷、用藥建議或法律意見。'))); }
    build(); $('#w-chat').append(ctl, out); draw();
  })();

  // ================= P10 =================

  // ================= P11 =================
  U.sorter('#w-debug', [
    ['HTTP Request：Timeout，逾時未回應', '檢查 URL＋Retry On Fail', '網址打錯、外部服務暫時掛掉或網路不通；必要時延長逾時秒數。'],
    ['401 Authentication failed', '檢查 Credential', '多半是 Credential 沒設對或已過期。'],
    ['訊息裡顯示 [object Object]', '對照前一步 OUTPUT', '取到的是整個物件，回 JSON 檢視確認完整路徑。'],
    ['Webhook 的正式網址呼叫沒反應', '按 Publish', '未發布時 Production URL 無效；開發時用 Test URL。'],
    ['改了 workflow，但線上行為沒變', '按 Publish', '存檔不會更新線上版本，每次修改都要再按 Publish。'],
    ['偶爾失敗，大部分時候成功', '檢查 URL＋Retry On Fail', '偶爾失敗通常是外部服務不穩定；每次都失敗才是設定錯誤。'],
  ], ['檢查 URL＋Retry On Fail', '檢查 Credential', '對照前一步 OUTPUT', '按 Publish']);
  (function () {
    const C = [['Credential', '所有節點用到的憑證都已設定，且不是共用帳號'], ['錯誤處理', '關鍵節點設定 Retry On Fail；workflow 掛了 Error Workflow'], ['Publish 發布', '確認已發布；之後每次修改都要再按 Publish'], ['成本評估', 'AI Agent 每次對話會呼叫 LLM 多次——留意用量與免費額度'], ['速率限制', '批次處理用 Loop Over Items 節流'], ['敏感資料', '涉及機構或個人資料時，確認符合自架與資安規範（同 M8／M9）'], ['容器持續運作', '自架版：電腦關機或容器停止，排程與 Webhook 都不會運作'], ['公開 Chatbot 前', '公開＝任何人都能用你的金鑰；先設 Max Iterations，System Message 限制寫嚴謹']];
    const st = Store.get('n8n:launch', {}); const out = h('div');
    function draw() { out.innerHTML = ''; C.forEach(([t, d], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('n8n:launch', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '6px 2px', borderBottom: '1px solid var(--line)', fontSize: '14.5px' } }, c, h('span', null, h('b', null, t), '　', lbl(d)))); }); const n = C.filter((_, i) => st[i]).length; out.append(row(h('span', { class: 'tag ' + (n === C.length ? 'good' : 'gray') }, `完成 ${n} / ${C.length}`))); }
    $('#w-launch').append(out); draw();
  })();

  // ================= P12 =================

  // ================= P13 =================
  U.flashcards('#w-cards', [["工作流程", "Workflow", "一群接在一起的節點，從觸發開始依序執行"], ["節點", "Node", "畫布上的一個方塊，做一個動作或判斷"], ["觸發節點", "Trigger Node", "決定流程什麼時候開始，每個流程至少一個"], ["執行紀錄", "Executions", "每次執行都留一筆，除錯時第一個看這裡"], ["資料項", "Item", "節點之間傳的一筆資料；給 N 筆，下一個節點做 N 次"], ["表達式", "Expression {{ $json }}", "用兩層大括號帶入前面節點的資料"], ["節點設定視窗", "Node Detail View, NDV", "雙擊節點打開：左邊輸入、中間設定、右邊輸出"], ["憑證", "Credential", "加密存放金鑰的地方，匯出檔案時不會帶出去"], ["發布", "Publish（舊稱 Active）", "讓流程正式上線；沒發布，排程和正式網址都不會動"], ["根節點", "Root Node", "AI Agent 本體，下方有插槽可以接子節點"], ["子節點", "Sub Node", "接在插槽上的元件：模型、記憶、工具"], ["基礎語言鏈", "Basic LLM Chain", "照固定順序呼叫模型，不會自己選工具"], ["工具型代理人", "Tools Agent", "想 → 用工具 → 看結果，重複到能回答"], ["由 AI 填參數", "$fromAI(key, desc, type)", "寫在 Tool 節點裡，讓 Agent 自己決定參數值"], ["對話記憶", "Simple Memory", "記住最近 N 輪對話；n8n 重新啟動就會清空"], ["最大輪數", "Max Iterations", "限制 Agent 最多想幾輪，預設 10，本講義設 5"], ["測試與正式網址", "Test vs Production URL", "測試網址按一次收一次；正式網址發布後一直有效"], ["資料卷", "Docker Volume (n8n_data)", "把流程和金鑰存在容器外，更新時不會不見"], ["本機位址", "host.docker.internal", "從容器裡連回你的電腦，例如連 Ollama、Dify"], ["分批迴圈", "Loop Over Items", "把很多筆資料分批處理，Batch Size 1 就是一次一筆"], ["等待", "Wait", "每筆之間停幾秒，避免超過每分鐘上限"], ["失敗重試", "Retry On Fail", "節點失敗時自動再試，間隔最長 5 秒"], ["一次回傳", "Blocking Response Mode", "等 Dify 整份算完，一次傳回完整結果"], ["公平程式碼授權", "Sustainable Use License", "可以看原始碼、免費自架內部使用，但不能轉賣成服務"], ["Ni8mare 漏洞", "CVE-2026-21858", "2026 年初公開，不用登入就能接管自架 n8n"], ["3.0 重大改版", "v3.0 Breaking Changes", "自架只支援 Docker，並移除 Function 等舊節點"], ["轉人工處理", "Human Review", "Dify 回「無法判定」時不寫回，改通知督導"]]);
  U.finalQuiz('#w-final', [
    ['Windows 安裝 n8n 需要先裝哪兩個東西？', ['Node.js 與 Python', 'WSL2 與 Docker Desktop', 'Ubuntu 與 VS Code', '只要瀏覽器'], 1, '不需要安裝 Node.js，也不需要會用 Linux。'],
    ['更新 n8n（刪掉舊容器）後，流程全部不見，最可能的原因？', ['沒按儲存', '啟動時沒有掛 volume', '時區沒設', '埠號被佔用'], 1, '資料存在容器裡，跟著容器一起刪掉。要加 -v n8n_data:/home/node/.n8n。'],
    ['上一個節點輸出 10 筆 item，下一個 HTTP Request 會被呼叫幾次？', ['1 次', '10 次', '看設定', '0 次'], 1, '每一筆 item 各做一次。'],
    ['If 節點報錯 Wrong type … was expecting a number，最可能是？', ['API 壞了', '左值漏了 [0]，拿整串資料去比大小', '右值太大', '沒按 Publish'], 1, '看到 [ ] 就要加索引。'],
    ['Schedule Trigger 設好了卻沒有定時執行？', ['要改成 Manual Trigger', '還沒按 Publish 發布', '要加 Code 節點', '要重灌 Docker'], 1, 'Schedule 只有在已發布時才會真的定時執行。'],
    ['AI Agent 節點的必填插槽是？', ['Memory 與 Tool', 'Chat Model 與至少一個 Tool', '只有 Chat Model', '三個都必填'], 1, 'Memory 選填。'],
    ['Agent 一直不用新接的工具，最該檢查？', ['模型大小', 'Tool 的 Description', 'Memory 長度', 'Docker 版本'], 1, 'Description 是 Agent 判斷何時用它的唯一依據。'],
    ['Docker 版 n8n 連本機 Ollama 的 Base URL？', ['http://localhost:11434', 'http://host.docker.internal:11434', 'http://ollama.com', 'http://0.0.0.0:5678'], 1, '容器內的 localhost 指的是容器自己。'],
    ['n8n 呼叫 Dify 的長照 Chatflow，該打哪個路徑？', ['/v1/workflows/run', '/v1/chat-messages', '/v1/completion', '/api/run'], 1, 'Workflow 型應用才用 /workflows/run。'],
    ['批次送 200 筆給 Dify，為什麼 Batch Size 要設 1？', ['比較好看', '避免觸發並發上限（429）', 'Dify 規定', '節省金鑰'], 1, '用 Loop Over Items 一筆一筆送。'],
  ]);
  (function () {
    const R = [['骨架只有一個', 'Trigger → 抓資料 → 判斷 → 輸出。', 'p01'], ['volume 與時區', '漏了會丟資料、差 8 小時。', 'p02'], ['每筆 item 跑一次', '10 筆就是 10 次呼叫。', 'p05'], ['看到 [ ] 加 [0]', '漏了，If 會報型別錯誤。', 'p06'], ['Chat Model＋Tool 必填', 'Memory 選填；統一為 Tools Agent。', 'p07'], ['host.docker.internal', '容器內的 localhost 是容器自己。', 'p08'], ['先檢查 Description', 'Agent 不用工具，多半是說明不清楚。', 'p09'], ['沒 Publish 就沒動', '存檔不會更新線上版本。', 'p11'], ['Dify 判斷、n8n 跑流程', '正規化、一筆一筆送、異常轉人工。', 'p12']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步：'), '挑一個你自己真的會用到的流程，實際做一個屬於自己的 workflow。資源：docs.n8n.io、learn.n8n.io、n8n.io/workflows。', h('a', { href: '../' }, '回到課程首頁 →')));
  })();
})();
