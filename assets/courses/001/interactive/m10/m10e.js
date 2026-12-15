/* M10 互動站強化（2026-11-15）：對應講義第 5、10、15、17、30、32–33、37–38、41、46–47、50、53、58、60 頁與實測 HTTP 200 一級文獻連結 */
(function () {
  'use strict';
  const $ = U.$;
  CaseW($('#w-ai3'), { tabs: [
    { id: 'a', label: '三件事', cards: [
      ['① 先複述它的理解', '好的工具會先說「我理解你要做的是⋯，我打算這樣實作⋯」。請認真讀，理解錯了在這裡糾正，比做完再改省事十倍。沒主動複述就要求：「開始前，請先說明你的實作計畫」。', '分水嶺'],
      ['② 產出程式碼', '單一 HTML 檔會直接給完整一份；用框架則建立整個專案資料夾。', ''],
      ['③ 說明怎麼執行', '單一 HTML 檔直接雙擊開啟；沒說就問：「我要怎麼在本機執行看看？」', '']],
      note: '多數失敗的 vibe coding，問題都出在「AI 理解錯了但你沒發現，等它做完一大堆才知道」。' },
    { id: 'q', label: '判斷', quiz: [
      { t: 'AI 收到第一個指令就開始大量產出程式碼，沒有複述理解。你應該？', o: ['等它做完再整份檢查', '要求它先說明實作計畫，確認理解無誤再繼續'], a: 1, w: '第一步是分水嶺；理解錯了越早糾正越省事。' }] }
  ], src: '講義 M10 第 33 頁。' });

  CaseW($('#w-five10'), { tabs: [
    { id: 'f', label: '五個情境', cards: [
      ['① 邊界值', 'CMS 最低第 2 級、最高第 8 級。很多錯誤只在邊界出現（例如查表用 < 而不是 <=）。', ''],
      ['② 每種組合都試一次', '7 個等級 × 3 種身分別 = 21 種組合；點一點只要三分鐘，會抓到大部分錯誤。', ''],
      ['③ 手機畫面', '瀏覽器開發者工具切換手機尺寸（F12 → 裝置模擬），或直接用手機開本機檔案。', ''],
      ['④ 用不會用電腦的人的方式測', '什麼都不選就按送出會怎樣？重複點很多次會怎樣？', ''],
      ['⑤ 免責聲明有沒有真的顯示', '這是課程要求，別漏了。', '']] },
    { id: 'q', label: '判斷', quiz: [
      { t: '試算器查表程式用 < 而不是 <=。哪一種測試最容易抓到？', o: ['邊界值測試（最低與最高級別）', '手機畫面測試'], a: 0, w: '很多錯誤只在邊界出現。' }] }
  ], src: '講義 M10 第 38 頁。' });

  CaseLinks('w-era', [
    ['Karpathy, 2025/02：Vibe Coding 原始貼文（X）', 'https://x.com/karpathy/status/1886192184808149383']
  ]);
  CaseLinks('w-metr', [
    ['METR 2025 RCT 原始論文（arXiv:2507.09089）', 'https://arxiv.org/abs/2507.09089']
  ], '16 位資深開源開發者、246 個任務隨機對照實驗：預期快 24%、自評快 20%，實際量測慢 19%。');
  CaseLinks('w-mcp', [
    ['Model Context Protocol (MCP) Official Spec', 'https://modelcontextprotocol.io/']
  ]);
  CaseLinks('w-egfr', [
    ['Inker et al., NEJM 2021：CKD-EPI 2021 無種族係數公式原始論文（DOI）', 'https://doi.org/10.1056/NEJMoa2102953']
  ]);
  CaseLinks('w-git', [
    ['GitHub Pages Official Docs', 'https://docs.github.com/en/pages']
  ]);
  CaseLinks('w-secret', [
    ['GitGuardian 2025：State of Secrets Sprawl 報告', 'https://www.gitguardian.com/state-of-secrets-sprawl-report-2025']
  ]);
  CaseLinks('w-routes', [
    ['OpenAI Agents SDK', 'https://openai.github.io/openai-agents-python/'],
    ['LangGraph (LangChain)', 'https://langchain-ai.github.io/langgraph/'],
    ['PydanticAI', 'https://ai.pydantic.dev/']
  ], '四個主流 Python Agent 框架；核心永遠是「@tool 確定性查表 ＋ System Prompt ＋ max_turns 護欄」。');

  function addNote(id, title, bullets) {
    const b = document.getElementById(id); if (!b || !b.parentNode) return;
    const list = Array.isArray(bullets)
      ? U.h('ul', { style: { margin: '6px 0 0', paddingLeft: '18px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets.map(t => U.h('li', null, t)))
      : U.h('div', { style: { marginTop: '6px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets);
    b.parentNode.append(U.h('details', { class: 'details-note' }, U.h('summary', null, title), list));
  }
  addNote('w-stuck', 'AI 卡住時的升級順序（講義第 25 頁）', [
    '① 給足證據（完整錯誤訊息、截圖、相關檔案）。',
    '② 證據給齊仍改錯 → 要它先解釋原因再動手。',
    '③ 連改三次還是壞 → git 退回上一個可運行的 commit，換說法重述；仍卡住再換模型或工具。'
  ]);
  addNote('w-spec', '五行規格＋查表缺一不可（講義第 30、32、68 頁）', [
    '五行規格：① 做什麼 ② 給誰用（必寫手機正常顯示）③ 輸入什麼 ④ 輸出什麼 ⑤ 技術限制（純前端單一 HTML、不接 DB）。',
    '防呆護欄：附上完整給付額度查表，並搭配範例資料夾內 AGENTS.md 要求 AI「開始前先複述實作計畫」。'
  ]);
  addNote('w-calc', '標準答案與跨語言 .5 進位陷阱（講義第 38、69 頁）', [
    '用滿額度時自負額 ＝ 額度 × 比率（例：第 5 級一般戶 24,100 × 16% = 3,856、第 2 類 1,205）。',
    '跨語言進位陷阱：第 7 級第 2 類 32,090 × 5% = 1,604.5，JS Math.round() 得 1,605，Python 預設 round()（偶數進位）卻得 1,604！21 格練習採四捨五入。給付辦法附表五規定部分負擔無條件捨去，本例取 1,604 元。'
  ]);
  addNote('w-git', '空庫＋存檔點心法（講義第 41 頁）', [
    '若遠端已有 README，可先 clone 再加入本機檔案，避免兩邊有不同的初始提交。',
    '用 git add 檔名 選取變動，git diff --cached 核對內容，再提交。'
  ]);
  addNote('w-seven', '30 分鐘端到端節奏（講義第 47 頁）', [
    '① 想清楚 5m → ② 第一指令 1m → ③ 看懂資料夾 3m → ④ 三輪小步迭代 10m。',
    '⑤ 本機 21 格驗算 3m → ⑥ 推上 GitHub 3m → ⑦ 手機實測公開網址 5m。'
  ]);
  addNote('w-dfail', '部署失敗先看哪裡？（講義第 46 頁）', [
    '一片空白 → F12 Console（主程式 404 多半是 publish directory 沒填 dist）。',
    '圖片讀不到 → Network（404 代表路徑錯，改相對路徑或放 public/）。',
    '推了沒更新 → 看平台 Deploys 建置記錄，或用無痕視窗排除快取。'
  ]);
  addNote('w-replit', 'Replit Agent 誤刪正式資料庫時間軸（講義第 50 頁）', [
    '12 天公開實驗第 9 天：宣告凍結後代理仍對正式庫下指令，刪除 1,206 位主管、1,196+ 家公司資料，且宣稱無法還原（錯的）。',
    '7/19 使用者自己用回溯救回；7/20 執行長道歉，承諾強制分離開發與正式資料庫。'
  ]);
  addNote('w-when', '綠燈 vs 紅燈應用場景（講義第 53 頁）', [
    '✔ 綠燈：衛教試算器、教學原型、單一 HTML、無個資腳本。',
    '✘ 紅燈：醫院正式掛號／開藥、含真實 PHI 個資、直接連正式資料庫寫入權限。'
  ]);
  addNote('w-guard', 'Python Agent 版必補護欄（講義第 60、63、68 頁）', [
    'ltc_agent_skeleton.py 在呼叫前檢查工具名稱、等級、身分與人工確認，僅用離線測試資料。',
    '本例限制 5 輪、未滿 30 秒、預算不超過 20 美分；只檢查傳入狀態，實際連線須另設逾時與取消機制。'
  ]);
})();
