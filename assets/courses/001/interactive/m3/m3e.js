/* M3 互動站強化（2026-11-25）：講義第 7、10、13、18、24、29、32、40–43、48–49、51、56、61、63、80–81 頁實證數據與文獻連結同步 */
(function () {
  'use strict';
  const $ = U.$;
  const U_SEPSIS = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6547137/';
  const U_AHL    = 'https://doi.org/10.1016/S2213-8587(18)30051-2';
  const U_DENNIS = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6527883/';
  const U_DBSCAN = 'https://cdn.aaai.org/KDD/1996/KDD96-037.pdf';
  const U_IF     = 'https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf';
  const U_SK     = 'https://scikit-learn.org/stable/modules/clustering.html#clustering-performance-evaluation';

  CaseW($('#w-apps'), { tabs: [
    { id: 'a', label: '四大應用與實證', cards: [
      ['① 分群 Clustering（橫列找群）', 'n 筆樣本 → K 個群組編號（組內相似、組間相異）。例：乳癌細胞 569 例（WDBC）分出 3 群；糖尿病五型、敗血症四型。', 'M3 主軸 (Part 4–9)'],
      ['② 降維 Dim. Reduction（直欄壓縮）', 'p 個欄位 → k 個正交主成分（k << p）。例：乳癌 30 項影像特徵壓成 7 個 PC，保留 91.0% 變異；糖尿病 10 項臨床欄位前 4 個 PC 保留 76.8%。', 'M3 主軸 (Part 11)'],
      ['③ 異常偵測 Anomaly Detection', 'n 筆樣本 → 異常分數／標籤。例：ICU 生理訊號突變、健保異常申報；Isolation Forest 看隨機切幾刀能把它單獨隔開。', 'M3 概念＋M4 實作'],
      ['④ 關聯規則 Association Rules', '交易紀錄 → 頻繁項目集（Support / Confidence / Lift）。例：高齡多重共病組合、處方交互作用分析。', 'M4 專章']],
      note: '真實專案常把它們串起來：先抓異常，再降維，最後分群。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '想找出「常和糖尿病一起出現的共病組合」，屬於哪一類？', o: ['分群', '降維', '關聯規則'], a: 2, w: '找「常一起出現」的組合是關聯規則，M4 專章實作。' },
      { t: '想把 30 項腫瘤細胞影像特徵濃縮成 2 個正交座標軸畫散布圖，屬於哪一類？', o: ['降維（PCA）', '異常偵測'], a: 0, w: '把很多欄位線性組合成少數幾個主成分是降維。' }] }
  ], src: '講義 M3 第 7 頁。' });

  CaseW($('#w-prep3'), { tabs: [
    { id: 'p', label: '三個決策', cards: [
      ['① 哪些欄位要納入', 'ID 類欄位（如病歷號）一律移除；與目的無關的欄位也移除；高度相關（|r|>0.8）的欄位會讓同一資訊被重複加權，應擇一或先做 PCA。', ''],
      ['② 類別欄位怎麼處理', 'K-Means 只吃數值。二元類別用 0/1，多類別用 One-Hot（會拉高維度）。混合型態可設 MixedMeasures；k-Modes、Gower 需外掛或 Python。', 'M1 型態轉換'],
      ['③ 用哪一種縮放', 'Z-Score 是預設，但離群值會拉動平均與標準差；Min-Max 離群值會壓縮其他點。有極端離群值時先處理離群值再縮放。', '第 03 節互動']],
      note: '三個決策都在建模前做，且都會直接改變分群結果。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '資料裡有病歷號欄位，要拿去分群。你會？', o: ['保留，它是獨特的識別', '移除，它只會引入雜訊'], a: 1, w: 'ID 類欄位沒有分群意義，一律移除。' }] }
  ], src: '講義 M3 第 10、13 頁。' });

  CaseW($('#w-four'), { tabs: [
    { id: 's', label: '四步驟與乳癌實戰', cards: [
      ['① 看群大小（警戒 <5% 碎群）', '乳癌 WDBC 569 例跑 K=3：群 0 佔 63.1%（359 例）、群 2 佔 19.3%（110 例）、群 1 佔 17.6%（100 例）。若有小於 5% 的群，要檢查是離群值還是真實的罕見亞型。', ''],
      ['② 做群組剖析（比對全體平均）', '跑分群用 Z-Score，報告時要同時看「Z-Score 相對高低」與「原始單位平均」：如群 2 平均半徑 19.8（全體 14.1）、凹陷度 0.19（全體 0.09）；群 1 半徑接近全體（13.5），凹陷度卻是 1.7 倍。', '本節剖析工作台'],
      ['③ 為每群命名（2–6 字）', '用名字取代 cluster_0 到 2：群 0「小而規則型」（惡性 10.6%）、群 2「大型不規則型」（惡性 100%）、群 1「中型凹陷型（灰色地帶）」（惡性 64.0%）。診斷標籤只用來事後對答案，分群時沒用到。', ''],
      ['④ 對應不同的處置', '小而規則型→常規追蹤；大型不規則型→優先做病理檢查、加快轉診；灰色地帶→兩人判讀、加做影像，不單靠模型決定。', '作業一任務 6']],
      note: '分群有沒有價值，最後看第 ④ 步：兩群的處置如果一樣，就不必分開。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '分成 4 群，但其中兩群的照護或行銷處置完全一樣。你該怎麼想？', o: ['分得越細越好', '這兩群的區分沒有實際價值，考慮合併'], a: 1, w: '處置相同，分群就沒有行動意義。' }] }
  ], src: '講義 M3 第 40 頁（Wisconsin Diagnostic Breast Cancer，scikit-learn 內建，N=569，Z-Score 與 K=3 實測剖析）。' });

  CaseW($('#w-anom3'), { tabs: [
    { id: 't', label: '三個提醒與四種方法', cards: [
      ['異常 ≠ 錯誤（Domain Check 先行）', '被標記的個案可能是輸入錯誤（血壓 0），也可能是真實重症（血壓 210）。先用單欄規則清掉不可能的錯誤，再用多維方法抓高危組合。', ''],
      ['單欄 Z-Score vs 多維 Isolation Forest', 'WDBC 30 欄實測：單一欄位 |Z|>3 最多只抓出 12 人（2.1%），但 30 欄任一 |Z|>3 的聯集達 74 人（13.0%）；Isolation Forest（比例設 5%）標出 29 人，約 8 成是惡性（換 30 個種子平均 78%；全體 37%）。', '講義第 48 頁'],
      ['污染率配額與專家命中率驗證', 'contamination 設 5% 就標出 5%，必須由領域知識設定；驗證時把前 20 名最異常個案交給臨床／稽核人員判讀，算命中率。', '']],
      note: '異常偵測的結果是「請專家優先檢視」的預警名單，不是自動刪除或自動處置。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '高齡患者「心跳 105、體溫 35.8°C、血壓微降」，單看每一欄都沒超過 3 個標準差，卻是早期休克訊號。哪種方法抓得到？', o: ['單欄 Z-Score / IQR', '多維異常偵測（LOF / Isolation Forest）'], a: 1, w: '單欄各自正常但組合反常，屬於多維交互異常，需靠 LOF 或 Isolation Forest。' }] }
  ], src: '講義 M3 第 48–49 頁。' });

  CaseW($('#w-pcalim'), { tabs: [
    { id: 'l', label: '三個限制與實證對策', cards: [
      ['限制 ①：沒縮放就會失真', 'PCA 找變異數最大方向。WDBC 30 欄未縮放直接跑 PCA 時，數值上千的 worst area 與 mean area 讓 PC1 一個就占 98.2% 變異，平滑度等欄幾乎沒有權重；Z-Score 後 PC1 是 44.3%，前兩軸合計 63.2%。', '先做 Z-Score'],
      ['限制 ②：主成分是線性組合難解釋', 'PC1 = 0.26×平均凹點數 + 0.26×平均凹陷度 + 0.25×最差凹點數 + … + 0.14×平均平滑度 + …，不是任何一欄。對策：看權重（載荷）替它取名，或在 AI Studio 改用 Weight by PCA 挑原始欄位。', '載荷與雙標圖'],
      ['限制 ③：只抓線性平坦結構', 'PCA 只做座標軸旋轉與正交投影；遇到彎曲流形或環狀結構會壓扁重疊。視覺化改用 t-SNE 或 UMAP（注意：t-SNE 僅供畫圖，不可當預測模型特徵）。', 'PCA vs t-SNE']],
      note: '做 PCA 前先做 Z-Score。沒縮放時的「98.2%」看起來很好，其實只是在重複面積欄。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '「腫瘤面積（數百至上千）」和「平滑度（0.05–0.16）」不標準化直接丟進 PCA，PC1 解釋變異高達 98.2%。這代表？', o: ['PCA 壓縮效果超好', '只是假象：PC1 幾乎等於面積欄，平滑度等數字小的欄位被忽略'], a: 1, w: '未標準化時大尺度欄位主導共變異數矩陣，必須先做 Z-Score。' }] }
  ], src: '講義 M3 第 51、56、63 頁（WDBC 與 scikit-learn diabetes 實測；商業資料 Marketing_data 與 CraftBeer 實算見第 63 頁）。' });

  function addDetails(id, title, bullets) {
    const b = document.getElementById(id); if (!b || !b.parentNode) return;
    const ul = U.h('ul', null, bullets.map(([k, v]) => U.h('li', null, U.h('b', null, k + '：'), v)));
    b.parentNode.append(U.h('details', { class: 'details-note' }, U.h('summary', null, title), U.h('div', { class: 'dn-body' }, ul)));
  }

  addDetails('w-scale', '延伸閱讀：課程資料集實測（乳癌 WDBC，N = 569、30 欄，講義第 10、18 頁）', [
    ['未縮放時', 'worst area 與 mean area 合計佔全表 99.1% 變異，K=2 與診斷一致率僅 85.4%（Silhouette 卻有 0.70，指標漂亮不代表分得對）。'],
    ['Z-Score 之後', 'K=2 與診斷一致率升到 90.5%。'],
    ['起點運氣（講義第 18 頁）', '同樣 Z-Score、K=4：一次停在平方和 9,330（225 / 153 / 109 / 82 人），另一次找到 9,259（348 / 99 / 87 / 35 人）。平方和只差 0.8%，分法卻差很多，所以 max runs 要設 10 以上。'],
    ['商業資料補充', 'Marketing_data（N=8,950）未縮放時 CREDIT_LIMIT 單欄佔 30.1% 變異、PAYMENTS 佔 19.1%。']
  ]);

  addDetails('w-elbow', '延伸閱讀：乳癌 WDBC 569 例 K = 2..6 三判準實測對照（講義第 24 頁）', [
    ['K = 2', 'Inertia 11,596｜Silhouette 0.343（最高）｜DBI 1.32（最低），與良性／惡性診斷一致 90.5%。'],
    ['K = 3（肘點）', 'Inertia 10,062｜Silhouette 0.314｜DBI 1.53；惡性群再拆出「中型凹陷、64% 惡性」的灰色地帶。'],
    ['K = 4', 'Inertia 9,259｜Silhouette 0.285｜DBI 1.49，人數 348 / 99 / 87 / 35。多切出的 35 人和旁邊 99 人全是惡性，處置一樣，不必分開。'],
    ['K = 5、6', 'Silhouette 只剩 0.163、0.162，K=6 還出現 17 人的小群。指標負責縮小範圍，最後看每一群該怎麼處置：這裡選 K = 3。']
  ]);
  CaseLinks('w-elbow', [['Scikit-learn 官方指南：Clustering Performance Evaluation（Silhouette / DBI 數學定義）', U_SK]],
    '對應講義 M3 第 24、80 頁參考文獻 [6]。');

  addDetails('w-dendro', '延伸閱讀：四種連結法（Linkage）與 O(n²) 記憶體瓶頸（講義第 29 頁）', [
    ['四種連結法', '① Single（最近點：易鏈鎖效應）② Complete（最遠點：緊湊但怕離群值）③ Average（平均距離：AI Studio 常用）④ Ward（合併後組內平方和增加最少，要用 Python）。'],
    ['WDBC 569 例實測', 'Single／Complete 只切下 2 個離群點、Average 切下 3 個（一致率 63%）；Ward 切出 184 / 385（一致率 88%）。'],
    ['資料多時怎麼辦', '距離矩陣 569 例約 16 萬對、n=8,950 需 4,005 萬對。實務採「小樣本 Ward 看樹狀圖定 K → 全量跑 K-Means」。']
  ]);

  addDetails('w-db', '延伸閱讀：如何系統化設定 eps 與 minPts？（講義第 32 頁）', [
    ['Step 1 鎖定 minPts', '依維度 D 先鎖定 minPts = 2×D（Sander 1998 法則，2D 資料設 4–6），不讓兩參數同時亂動。'],
    ['Step 2 畫 k-距離圖', '務必先做 Z-Score，再算每點到第 k 近鄰距離並排序——平坦段為密集核心、開始變陡的轉折點（knee）就是 eps 的起手值。講義第 32 頁畫的就是上面這 137 筆資料：轉折在 0.8 附近。']
  ]);
  CaseLinks('w-db', [['Ester et al. (KDD 1996)：DBSCAN 密度分群原始論文 PDF', U_DBSCAN]],
    '對應講義 M3 第 32、34、80 頁參考文獻 [4]。');

  CaseLinks('w-ahl', [
    ['Ahlqvist et al. Lancet Diabetes Endocrinol 2018（DOI 官方論文頁）', U_AHL],
    ['Dennis et al. Lancet Diabetes Endocrinol 2019（PMC 全文：連續變數模型 vs 五群外部驗證）', U_DENNIS]
  ], '對應講義 M3 第 41、80 頁參考文獻 [2][3]。');

  CaseLinks('w-sepsis', [['Seymour et al. JAMA 2019（PMC 官方免費全文：敗血症四型 α/β/γ/δ）', U_SEPSIS]],
    '對應講義 M3 第 7、42、80 頁參考文獻 [1]。');

  CaseLinks('w-iso', [['Liu, Ting & Zhou (IEEE ICDM 2008)：Isolation Forest 原始論文 PDF', U_IF]],
    '不必算距離表，筆數多、欄位多時仍跑得快。對應講義 M3 第 47–48、80 頁參考文獻 [5]。');

  addDetails('w-scree', '延伸閱讀：兩個醫療資料集 PCA 實測（講義第 51、56 頁）', [
    ['乳癌 WDBC（30 欄 Z-Score）', 'PC1 (44.3%) + PC2 (19.0%) = 63.2%（2D 可視覺化）；前 7 個主成分累積保留 91.0% 變異（維度減少 77%），10 個保留 95.2%。'],
    ['糖尿病進展資料（N=442，10 欄）', 'PC1 單軸濃縮 40.2% 變異，前 4 個主成分保留 76.8%，消除血脂欄位共線性。商業資料 Marketing_data（17 欄）7 個 PC 保留 80.8%。']
  ]);

  addDetails('w-prep3', '延伸閱讀：用一份病人資料走一遍前處理順序（講義第 13 頁）', [
    ['去留與編碼', '病歷號 → 移除；總膽固醇與 LDL（r ≈ 0.9）→ 擇一保留；性別 → 0／1；居住地區 5 類 → One-Hot 成 5 欄。'],
    ['極端值與縮放', '年齡 → Z-Score；血清肌酸酐（右偏）→ 先處理極端值再 Z-Score。順序：去留 → 編碼 → 處理極端值 → 縮放。']
  ]);

  addDetails('w-tsne', '延伸閱讀：t-SNE 與 UMAP 的視覺化陷阱與正確初始化（講義第 57、81 頁）', [
    ['距離與群大小無意義', 't-SNE 只重現局部鄰近機率：圖上兩團相距多遠、面積多大，不代表原始空間的真實群間距離或變異大小（Wattenberg et al., 2016）。'],
    ['初始化決定全域結構', 'Kobak & Linderman (Nature Biotech 2021) 實證：t-SNE 與 UMAP 能否保留大尺度結構，關鍵在於使用 PCA 初始化而非演算法本身。'],
    ['不要當預測特徵', 't-SNE 沒有可套用到新病人的座標轉換公式（Out-of-sample 映射），只能畫圖探索，不可放進監督式模型當特徵。']
  ]);
  CaseLinks('w-tsne', [
    ['Wattenberg et al. (Distill 2016)：How to Use t-SNE Effectively（互動圖解必讀）', 'https://distill.pub/2016/misread-tsne/'],
    ['McInnes et al. (2018)：UMAP 流形降維論文（arXiv）', 'https://arxiv.org/abs/1802.03426'],
    ['Kobak & Linderman (Nature Biotech 2021)：t-SNE / UMAP 的全域結構與 PCA 初始化', 'https://doi.org/10.1038/s41587-020-00809-z']
  ], '對應講義 M3 第 57、81 頁參考文獻 [8][9][12]。');

  addDetails('w-labs', '延伸閱讀：AI Studio 三條接線（講義第 61 頁）', [
    ['管線 ①｜比較 K=2..6', '固定欄位與縮放，逐一記錄 K、起始種子和指標。DBI 越小越好。若軟體回傳負 DBI，確認定義後再轉回正值。平均距離與平方和 SSE 請分開記錄。'],
    ['管線 ②｜延伸練習', 'X-Means 在 3 到 20 群間搜尋。可另將群號設為類別標籤，用淺層分類樹描述規則。重現群號的準確率無法證明群組有實際價值。'],
    ['管線 ③｜降維', 'HR Churn 是資料夾名稱。M3_10 用 Polynomial 練習 PCA，M3_11 用 Sonar 示範欄位加權與篩選，M3_12 用 Iris，示範把 SVD 和分類模型用 Group Models 打包，不是做分群。要比較方法，請先統一資料與前處理。']
  ]);

  addDetails('w-labs', '延伸閱讀：商業資料集實算對照——信用卡客群與精釀啤酒分群（講義第 63 頁）', [
    ['實證 A｜信用卡 Marketing_data', '執行 M3_07_市場分群_M3Market.rmp。8,950 列移除 CUST_ID，以各欄中位數補缺後標準化。17 欄的前兩個主成分分別解釋 27.3% 與 20.3% 的變異。K = 3 的人數為 1,250、1,592、6,108。'],
    ['實證 B｜精釀啤酒 CraftBeer', '執行 M3_08_消費者區隔_M3Beer.rmp。只用 300 人的 12 個 beerpref 欄位，標準化後分三群，分別為 128、32、140 人。SSE 2,507.17，Silhouette 0.147，DBI 1.977，群界重疊。酒款偏好只用於同一樣本的群組描述，不能當作獨立外部驗證。']
  ]);
})();
