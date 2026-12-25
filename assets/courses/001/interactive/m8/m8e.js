/* M8 互動站強化（2026-11-15）：對應講義第 7、17、25、27–28、31、33–34、43、52、54–58、68、70、72、74、82、89、94、96 頁與官方連結 */
(function () {
  'use strict';
  const $ = U.$;
  CaseW($('#w-newagent'), { tabs: [
    { id: 'a', label: '多了什麼／風險', cards: [
      ['多了什麼', 'Dify 1.16（Beta）起有獨立的 Dify Agent：在 Linux 沙盒執行，可上傳技能與檔案、連接工具與知識庫，可發布成網頁應用，也能在 Workflow 裡當可重複使用的資源；1.17 起有工作區層級技能與迴圈內人工輸入。', '功能'],
      ['風險一：權限變大', '能在沙盒裡執行程式與指令，權限比「查資料」大得多；官方提醒只提供給可信任的使用者。', '風險'],
      ['風險二：技能來源', '技能是可重複使用的指令與檔案，來源與內容要先審。', '風險'],
      ['風險三：改版很快', 'v1.20 加入上傳檔惡意程式掃描；v1.21（2026/12）加入 Agent 工具呼叫上限。升級前先看 Release Notes。', '風險'],
      ['對你的專題', '課程範例仍是「Agent 節點＋工具」，概念相同；介面以你安裝的版本為準。不論哪一版，最大迭代次數、失敗分支與人工確認都要自己設。', '提醒']],
      note: '查核時點 2026/12；新版 Agent 仍是 Beta，以你安裝的版本與官方發布說明為準。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '新版 Dify Agent 能在沙盒執行程式與指令。對期末專題最合理的做法是？', o: ['直接開放給所有使用者，反正是沙盒', '只給可信任的使用者，並審查技能來源、設最大迭代次數與人工確認'], a: 1, w: '權限比查資料大得多，官方提醒只提供給可信任的使用者；技能來源要先審。' }] }
  ], src: '講義 M8 第 17 頁。' });

  CaseW($('#w-topics'), { tabs: [
    { id: 'c', label: '臨床照護', cards: [
      ['化療副作用照護決策支援', '附來源、CTCAE 分級、同時處理多種症狀。', ''],
      ['EMT 救護處置助理', '依當地法規、需線上醫師授權、產生 ePCR 草稿。', ''],
      ['智慧復健姿勢回饋', '依病人狀況判斷，疼痛（VAS）過高就停止。', '']] },
    { id: 'l', label: '長照與社區', cards: [
      ['高齡運動處方生成', 'ICOPE＋FITT；有風險自動降級，先列出停止條件。', ''],
      ['居服員 ISBAR 通報', '三段分工、人工核對、督導回饋。', ''],
      ['聽損輔具補助導航', '依縣市規定查詢、備援時說明、產出申請清單。', '']] },
    { id: 'e', label: '教育與公衛', cards: [
      ['校園心理危機守門員', '納入保護因子、提供和家長談話的範例、事實與評估分開寫。', '']],
      note: '共同特徵：都是第一線人員每天遇到、目前靠經驗與紙本處理的問題。你的題目應該在第 1 週就選好，現在只是把它做成 Agent。' }
  ], src: '講義 M8 第 84 頁。' });

  CaseW($('#w-pickwhich'), { tabs: [
    { id: 't', label: '五種需求', cards: [
      ['衛教問答機器人＋知識庫', '用 Dify：內建 RAG，約半天；n8n 要自己接向量庫，約兩三天。', 'Dify'],
      ['每天 08:00 抓資料寄報表', '用 n8n：排程和寄信都有現成節點；Dify 1.10 起有排程觸發，但寄信要另外接。', 'n8n'],
      ['表單提交後 AI 摘要並存檔', '用 n8n：Webhook、Sheets 都有現成節點；Dify 1.10 起可用 webhook 觸發，寫回要另外接。', 'n8n'],
      ['多輪對話的個案評估助理', '用 Dify：Chatflow 本來就會記住對話；n8n 要自己管理。', 'Dify'],
      ['兼具 AI 與整合的完整系統', 'Dify 單用 AI 強但整合弱，n8n 單用整合強但 AI 弱。', '兩者一起用']],
      note: '這張表可當期末專題選型參考，時間為粗估。多數專題落在第一列與第四列，所以課程主軸放 Dify。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '「表單提交後，AI 摘要並寫回試算表」主要工作是整合與寫回。較合適的起點？', o: ['n8n（Webhook＋Sheets 節點現成）', 'Dify（寫回要另外接）'], a: 0, w: '整合為主的需求用 n8n；AI 推理再交給 Dify 呼叫即可。' }] }
  ], src: '講義 M8 第 98 頁。' });

  CaseW($('#w-n8ntips'), { tabs: [
    { id: 'e', label: '環境', cards: [
      ['比 Dify 輕', '一個 Docker 容器、約 2 GB 記憶體；Dify 要用 docker compose 啟動多個容器，至少 4 GB。', ''],
      ['雲端版', '可直接註冊試用，不想自架也行。', '']] },
    { id: 'n', label: '節點＋憑證', cards: [
      ['節點', '一個動作（讀試算表、發訊息）。', ''],
      ['憑證 Credentials', '存放各服務的授權。授權不寫在節點欄位，匯出時才不會流出去。', ''],
      ['AI Agent 節點', '基於 LangChain，可掛工具與記憶。', '']] },
    { id: 'p', label: '課程定位', cards: [
      ['不列入必修', '也不列入期末專題評分項目，屬於【自學】層級。', ''],
      ['補充教材', '《n8n 入門與 AI Agent 實作》含兩個完整範例，供自學。', '']],
      note: '本節為 2026 年查證之工具現況；此領域變動快，以官方文件為準。' }
  ], src: '講義 M8 第 101 頁。' });

  CaseW($('#w-nogen'), { tabs: [
    { id: 'w', label: '為什麼／怎麼做／怎麼驗證', cards: [
      ['為什麼', '給付金額、藥物劑量、風險分數這類數字，錯了傷害最大。它看起來很正常，忙碌的使用者不會逐一查證。', '規則'],
      ['怎麼做', '從知識庫抄原文，或用程式碼查表。提示詞寫明「不得自行計算或推估任何金額與劑量」，輸出附來源段落。', '做法'],
      ['怎麼驗證', '同一題問五次，看數字會不會變，會變就是 LLM 寫的。五次相同只代表穩定，還要拿公告的金額核對一次。專題驗收會檢查這兩項。', '驗收']],
      note: '課程範例：CMS Workflow - case assessment-01.yml 先查知識庫，再由 LLM 判定；金額要另接程式碼節點。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '同一個問題問五次，LLM 給的金額每次略有不同。這代表什麼？', o: ['數字是生成的，應改由檢索或程式計算', '再把 Temperature 調低就解決了'], a: 0, w: '會變的數字就是生成的；規則是數字不由 LLM 生成。' }] }
  ], src: '講義 M8 第 56 頁。' });

  CaseW($('#w-tracefive'), { tabs: [
    { id: 't', label: '五個欄位', cards: [
      ['節點執行順序', '看流程實際走了哪條路。走了沒預期的分支 → 條件設錯。', ''],
      ['各節點輸入／輸出', '看變數有沒有正確傳遞。下游收到空值 → 變數綁定錯誤。', ''],
      ['召回結果', '看召回了哪幾段、分數多少。正確段落沒被召回 → 調切塊或閾值。', ''],
      ['Agent 的思考過程', 'Thought → Call Tool → Observation。沒有調用工具 → 工具描述太模糊。', ''],
      ['Token 消耗與耗時', '看哪個節點最貴、最慢。單一節點暴增 → 檢查 Top-K 或 Prompt 長度。', '']],
      note: '期末專題要求附上 Tracing 截圖，展示 Agent 某次測試的完整軌跡（Thought → Call Tool → Output → Final Answer）。' },
    { id: 'q', label: '判斷', quiz: [
      { t: 'Tracing 顯示下游節點收到空值。最先該懷疑什麼？', o: ['變數綁定錯誤', '切塊大小太大'], a: 0, w: '下游收到空值是變數綁定錯誤的典型徵兆。' }] }
  ], src: '講義 M8 第 72 頁。' });

  CaseLinks('w-isnot', [
    ['Dify 工作流程與對話流程', 'https://docs.dify.ai/en/cloud/use-dify/build/workflow-chatflow'], ['知識檢索', 'https://docs.dify.ai/en/cloud/use-dify/nodes/knowledge-retrieval'], ['追蹤執行紀錄', 'https://docs.dify.ai/en/cloud/use-dify/monitor/logs']
  ], 'Dify 的四層：接模型、查資料、跑流程、發佈與追蹤（講義第 7 頁）。');
  CaseLinks('w-newagent', [
    ['Dify GitHub Releases (v1.16–v1.21)', 'https://github.com/langgenius/dify/releases']
  ]);
  CaseLinks('w-tools', [
    ['Model Context Protocol (MCP) Official Spec', 'https://modelcontextprotocol.io/']
  ], 'MCP 為 AI 連接外部工具的開放標準；Dify v1.6+ 支援雙向 MCP。');
  CaseLinks('w-aircan', [
    ['裁決全文（BC Civil Resolution Tribunal）', 'https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do'],
    ['McCarthy Tétrault 案例評析', 'https://www.mccarthy.ca/en/insights/blogs/techlex/moffatt-v-air-canada-misrepresentation-ai-chatbot']
  ], '案號 Moffatt v. Air Canada, 2024 BCCRT 149；2024/2/14 裁決。');
  CaseLinks('w-updoc', [
    ['FDA 510(k) K253281 Official Record', 'https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=K253281'],
    ['Innolitics：UpDoc 清了什麼（2026/6/25）', 'https://innolitics.com/articles/updoc-fda-cleared-ai-agent/'],
    ['HLTH：UpDoc 發表首件 FDA 核准的病人端 LLM（2026/7/2）', 'https://hlth.com/insights/news/updoc-debuts-first-fda-cleared-patient-facing-clinical-llm-for-insulin-management']
  ], 'FDA 510(k) K253281，2025/12/23 核准；公開報導指出劑量決定仍在確定性演算法內，LLM 只負責對話介面。');
  CaseLinks('w-n8ntips', [
    ['n8n 流程元件', 'https://docs.n8n.io/build/understand-workflows/workflow-components'], ['管理憑證', 'https://docs.n8n.io/administer/manage-credentials'], ['n8n 與 LangChain', 'https://docs.n8n.io/build/integrate-ai/langchain-in-n8n']
  ]);

  function addNote(id, title, bullets) {
    const b = document.getElementById(id); if (!b || !b.parentNode) return;
    const list = Array.isArray(bullets)
      ? U.h('ul', { style: { margin: '6px 0 0', paddingLeft: '18px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets.map(t => U.h('li', null, t)))
      : U.h('div', { style: { marginTop: '6px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets);
    b.parentNode.append(U.h('details', { class: 'details-note' }, U.h('summary', null, title), list));
  }
  addNote('w-swap', '換模型前先準備好的事（講義第 28、79 頁）', [
    '嵌入模型不要輕易更換，一換，整座知識庫要重新轉向量。金額與規定放在程式碼節點和知識庫，換模型也不受影響。',
    '留 10–20 題標準題（常規 50%、邊界 30%、紅旗 20%），每次換模型全部重跑。'
  ]);
  addNote('w-sp', '四段式 System Prompt 骨架（講義第 31、52 頁）', [
    '# 角色 → # 步驟（先讀【參考資料】再判定）。',
    '# 限制（查無資料時要說的話；不診斷、不開藥、不推估金額）→ # 格式（固定欄位、免責聲明，用 {{#context#}} 帶入查到的段落）。'
  ]);
  addNote('w-topk', 'Top-K 管幾段，閾值管幾分（講義第 42 頁）', [
    '10 段召回分數排序 0.82、0.76、0.71、0.66、0.58…，答案在 #2 與 #4：Top-K = 3 會切掉 #4；Top-K = 5 加閾值 0.5，兩段都在。按上方「講義第 42 頁：10 段」可以自己試。',
    '向量找意思像的：問 Metformin，找得到「二甲雙胍」。全文找字一樣的：「第 4 條第 2 項」要比對字面。混合檢索兩種一起用。'
  ]);
  addNote('w-code', '為什麼要整欄比對（講義第 54 頁）', [
    '只找片段的話，「CMS 40」會被看成 4，「不是第 4 級」也會被當成第 4 級。整欄比對可以擋下這兩種。',
    '三個測試：「第 4 級」→ 18580、「CMS 6」→ 28070、「CMS 40」→ 無法判定，轉人工。amount 是 0 代表沒查到，不是給付 0 元。'
  ]);
  addNote('w-nogen', '同一題問五次：LLM 生成 vs Code 查表（講義第 55–56 頁）', [
    'LLM 直接回答：17,960、18,240、18,580、18,850、19,100 元，最多差 1,140 元（示意）。',
    'Code 節點查表：五次都是 18,580 元。但五次相同只代表穩定；表格若過期，每次都會給出同一個舊金額。'
  ]);
  addNote('w-fallback', '每一種失敗都先接好一條路（講義第 74 頁）', [
    '沒回應（429、503、逾時）→ 換備援模型；API 改版 → 通知管理者；網路搜尋失效 → 改查內建知識庫，並說明非即時資訊。',
    '知識庫查不到 → 固定回覆「查無相關資料」；使用者講得不清楚 → 反問缺少的項目。',
    '模型拒答，或迭代次數用完 → 停止，轉人工。'
  ]);
  addNote('w-labs', '接線步驟與 40 題實驗摘要（講義第 90–91 頁）', [
    'LTC3.0 improved.yml 的八步：開始 → 查 KB1 → LLM 整理成 JSON → 程式碼算額度與自負率 → 查 KB3 服務碼 → LLM 擬計畫 → 模板 → 回覆。匯入後要重新綁定知識庫。',
    '40 題實驗中，120 字切塊加入 25% 重疊後，BM25 前三塊命中從 30 題增至 32 題。另一項 TF-IDF 章節檢索按詞表擴充後，前三名命中從 32 題增至 39 題。這是固定題庫的結果，不能用來核定給付。'
  ]);
})();
