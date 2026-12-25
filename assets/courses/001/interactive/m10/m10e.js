/* M10 互動站強化（2026-11-15）：對應講義第 5、10、15、17、30、32–33、37–38、41、46–47、50、53、58、60 頁與實測 HTTP 200 一級文獻連結 */
(function () {
  'use strict';
  const $ = U.$;
  CaseW($('#w-ai3'), { tabs: [
    { id: 'a', label: '三件事', cards: [
      ['① 先複述它的理解', '好的工具會先說「我理解你要做的是⋯，我打算這樣實作⋯」。請認真讀，理解錯了在這裡糾正，比做完再改省事。它沒有先說，就要求：「開始前，先說明你的計畫。」', '最重要'],
      ['② 產出程式碼', '單一 HTML 檔會直接給完整一份；用框架則建立整個專案資料夾。', ''],
      ['③ 說明怎麼執行', '單一 HTML 檔直接雙擊開啟；沒說就問：「我要怎麼在本機執行看看？」', '']],
      note: '核對四個詞：查表、一個檔案、手機、免責聲明。計畫錯了沒發現，後面整份都要重做。' },
    { id: 'q', label: '判斷', quiz: [
      { t: 'AI 收到第一個指令就開始大量產出程式碼，沒有複述理解。你應該？', o: ['等它做完再整份檢查', '要求它先說明實作計畫，確認理解無誤再繼續'], a: 1, w: '理解錯了，越早糾正越省事。' }] }
  ], src: '講義 M10 第 33 頁。' });

  CaseW($('#w-five10'), { tabs: [
    { id: 'f', label: '五個情境', cards: [
      ['① 邊界值', 'CMS 最低第 2 級、最高第 8 級。很多錯誤只在邊界出現（例如查表用 < 而不是 <=）。', ''],
      ['② 每種組合都試一次', '7 個等級 × 3 種身分別 = 21 種組合；點一點只要三分鐘，會抓到大部分錯誤。', ''],
      ['③ 手機畫面', '瀏覽器開發者工具切換手機尺寸（F12 → 裝置模擬），或直接用手機開本機檔案。', ''],
      ['④ 亂按', '不選就送出、連按很多次，會怎樣？', ''],
      ['⑤ 免責聲明有沒有真的顯示', '這是課程要求，別漏了。', '']] },
    { id: 'q', label: '判斷', quiz: [
      { t: '試算器查表程式用 < 而不是 <=。哪一種測試最容易抓到？', o: ['邊界值測試（最低與最高級別）', '手機畫面測試'], a: 0, w: '很多錯誤只在邊界出現。' }] }
  ], src: '講義 M10 第 38 頁。' });

  CaseLinks('w-era', [
    ['Karpathy, 2025/02：Vibe Coding 原始貼文（X）', 'https://x.com/karpathy/status/1886192184808149383']
  ]);
  CaseLinks('w-metr', [
    ['METR 2025 RCT 原始論文（arXiv:2507.09089）', 'https://arxiv.org/abs/2507.09089'],
    ['METR 2026/2/24 更新：實驗設計調整與新估計', 'https://metr.org/blog/2026-02-24-uplift-update/']
  ], '16 位資深開源開發者、246 個任務：做之前預測快 24%、做完自評快 20%，實際量測慢 19%。METR 2026 年 2 月更新：現在可能已經變快，但證據還很弱。');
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
    ['GitGuardian 2025 年研究結果摘要', 'https://blog.gitguardian.com/the-state-of-secrets-sprawl-2025/']
  ]);
  CaseLinks('w-routes', [
    ['OpenAI Agents SDK', 'https://openai.github.io/openai-agents-python/'],
    ['LangGraph (LangChain)', 'https://langchain-ai.github.io/langgraph/'],
    ['PydanticAI', 'https://ai.pydantic.dev/']
  ], '框架會變，要你自己寫的三件事不變：工具函式、系統提示、護欄。');

  function addNote(id, title, bullets) {
    const b = document.getElementById(id); if (!b || !b.parentNode) return;
    const list = Array.isArray(bullets)
      ? U.h('ul', { style: { margin: '6px 0 0', paddingLeft: '18px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets.map(t => U.h('li', null, t)))
      : U.h('div', { style: { marginTop: '6px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets);
    b.parentNode.append(U.h('details', { class: 'details-note' }, U.h('summary', null, title), list));
  }
  addNote('w-stuck', 'AI 卡住時的升級順序（講義第 25 頁）', [
    '① 給足證據（錯誤訊息、實際結果、預期結果、相關檔案）。',
    '② 證據給齊仍改錯 → 要它先解釋原因再動手。',
    '③ 連改三次還是壞 → git 退回上一個可運行的 commit，換說法重述；仍卡住再換模型或工具。'
  ]);
  addNote('w-spec', '五行規格＋查表缺一不可（講義第 30、32、68 頁）', [
    '五行規格：① 做什麼 ② 給誰用（必寫手機正常顯示）③ 輸入什麼 ④ 輸出什麼 ⑤ 技術限制（純前端單一 HTML、不接 DB）。',
    '還要附上完整的額度表和取整規則，並要求 AI 先說明計畫再寫。'
  ]);
  addNote('w-calc', '剛好 0.5 元時怎麼取整（講義第 38、69 頁）', [
    '用滿額度時自付額 ＝ 額度 × 比率（例：第 5 級一般戶 24,100 × 16% = 3,856、第 2 類 1,205）。',
    '不同語言的取整不一樣：第 7 級、第 2 類 32,090 × 5% = 1,604.5，JS Math.round() 得 1,605，Python 預設 round()（取偶數）得 1,604。課堂 21 格採四捨五入。給付辦法附表五規定無條件捨去，本例是 1,604 元；21 格中有 5 格會比課堂少 1 元。'
  ]);
  addNote('w-git', '第一次推送容易卡住的地方（講義第 41 頁）', [
    '建立儲存庫時不要勾 README，保持空白，第一次推送才不會衝突。',
    '第一次 commit 出現 Please tell me who you are：先執行 git config --global user.name "你的名字" 和 git config --global user.email "你的信箱"。',
    '第一次推送前要先打 git branch -M main，再接 git remote add origin 網址、git push -u origin main。',
    '用 git add 檔名 選取變動，git diff --cached 核對內容，再提交。'
  ]);
  addNote('w-seven', '七個階段的時間表（講義第 47 頁，合計約 32 分鐘）', [
    '① 想清楚 5 分 → ② 第一個指令 1 分 → ③ 看懂資料夾 3 分 → ④ 迭代修正 10 分。',
    '⑤ 本機測試 3 分 → ⑥ 推上 GitHub 5 分 → ⑦ 雲端部署 5 分。'
  ]);
  addNote('w-dfail', '部署失敗先看哪裡？（講義第 46 頁）', [
    '一片空白 → F12 Console（主程式 404 多半是 輸出資料夾沒填 dist）。',
    '圖片讀不到 → Network（404 代表路徑錯，改相對路徑或放 public/）。',
    '推了沒更新 → 看平台 Deploys 建置記錄，或用無痕視窗排除快取。'
  ]);
  addNote('w-replit', 'Replit Agent 誤刪正式資料庫時間軸（講義第 50 頁）', [
    '12 天公開實驗第 9 天：宣告凍結後代理仍對正式庫下指令，刪除 1,206 位主管、1,196+ 家公司資料，且宣稱無法還原（錯的）。',
    '7/19 使用者自己用回溯救回；7/20 執行長道歉，承諾強制分離開發與正式資料庫。'
  ]);
  addNote('w-when', '綠燈 vs 紅燈應用場景（講義第 53 頁）', [
    '適合：衛教試算器、教學和研究原型、不含個資的資料整理。',
    '先做原型再交出去：想放進醫院使用的，拿示範和資訊室討論，由他們重新開發。',
    '不要用：掛號和開藥系統、真實病歷、能改正式資料庫的權限、沒有人覆核的診斷或劑量建議。'
  ]);
  addNote('w-guard', 'Python Agent 版必補護欄（講義第 60、63、68 頁）', [
    'ltc_agent_skeleton.py 在呼叫前檢查工具名稱、等級、身分與人工確認，僅用離線測試資料。',
    '本例限制 5 輪、未滿 30 秒、預算不超過 20 美分；只檢查傳入狀態，實際連線須另設逾時與取消機制。'
  ]);
})();
