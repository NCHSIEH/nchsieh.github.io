/* M6 互動站：前處理技巧、否定偵測、文本分類提醒、三階段主線與補充說明（文字依 2026-12 新版講義） */
(function () {
  'use strict';
  const $ = U.$;
  CaseW($('#w-prep6'), { tabs: [
    { id: 't', label: '六個技巧', cards: [
      ['① 轉小寫 Lowercasing', '讓 Fever 和 fever 算同一個詞。先不要做：縮寫有特定寫法時，例如 US（超音波）會變成 us（我們），HER2 這類基因名也一樣。', ''],
      ['② 去標點 Punctuation', '拿掉逗號、句號、驚嘆號。先不要做：還沒標否定之前，逗號告訴你「否認」管到哪裡；情感分析時，「等超久！！！」的驚嘆號也有意義。', '先標否定再去標點'],
      ['③ 斷詞 Tokenization', '把句子切成詞，中文一定要做。先載入醫療詞典，專有名詞才不會被切碎。', '講義第 16 頁'],
      ['④ 去停用詞 Stop Words', '拿掉「的、了、是」這類沒有主題的詞。小心：網路上的停用詞表常把「不、無、未、沒」也列進去，照抄之後「無發燒」會變成「發燒」。醫療文本可以另外加「病人、主訴、予」這類每篇都有的詞。', '最容易出錯'],
      ['⑤ 詞形還原 Lemmatization', 'running、ran 都還原成 run。中文沒有詞形變化，只用在英文病歷。', ''],
      ['⑥ 詞性標註 POS Tagging', '標出名詞、動詞、形容詞。一般分類不必篩詞性；只想統計症狀名詞時才用。', '']],
      note: '建議的順序：抽出數字和日期 → 載入詞典再斷詞 → 同義詞歸一 → 標出否定範圍 → 最後才去停用詞和標點。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '要判斷病歷裡「有沒有胸痛」。停用詞表和順序該怎麼設？', o: ['直接用網路上的停用詞表，並先去標點', '把否定詞移出停用詞表，標完否定範圍後才去標點和停用詞'], a: 1, w: '否定詞和標點先被刪掉的話，「否認胸痛，主訴頭痛」就看不出誰被否定（講義第 13、29 頁）。' },
      { t: '做滿意度情感分析時，「批價等超久！！！」的標點要怎麼處理？', o: ['去除，統一格式', '先保留，連續的驚嘆號帶有情緒'], a: 1, w: '情感分析時，標點和表情符號可能有用，先保留再比較效果。' }] }
  ], src: '講義 M6 第 13 頁。' });

  CaseW($('#w-neg3'), { tabs: [
    { id: 'n', label: '三個地方', cards: [
      ['① 否定詞被停用詞表刪掉', '中文停用詞表常有「不、無、沒、未」。先標否定，再去停用詞；或先把這些詞移出詞表。', '順序不能反'],
      ['② 否定範圍沒有設邊界', '「病人否認胸痛、心悸，主訴頭痛」：遇到逗號、句號或「但」就要停，頭痛才不會也被標成沒有。頓號「、」是並列，不算邊界。', '本節否定範圍互動'],
      ['③ 說法很多種', '明講的有否認、無、未見、排除、不曾、並無、查無；沒明講的有已改善、已緩解、恢復正常。同樣的規則也能標時間（五年前中風）和當事人（母親有乳癌），見 ConText [4]；「疑似、R/O」則可以自己加一種標記。', '從自己的資料補清單']],
      note: '標完之後，「胸痛」和「NEG_胸痛」是兩個不同的特徵，模型可以給不同的權重（講義第 28–31 頁）。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '「否認胸痛、心悸及呼吸困難，但主訴頭痛」。為什麼只開 Bigram 不夠？', o: ['因為 Bigram 不能處理中文', '因為 Bigram 只綁得住緊鄰的「否認_胸痛」，後面的心悸、呼吸困難仍會被當成有'], a: 1, w: '否定標記會從「否認」一路標到「，」或「但」為止，中間的症狀都算到（講義第 28–29 頁）。' }] }
  ], src: '講義 M6 第 28–31 頁。' });

  CaseW($('#w-textpit'), { tabs: [
    { id: 'c', label: '文本分類', cards: [
      ['為什麼常先用線性模型', 'TF-IDF 動輒幾千欄，大多是 0。線性模型能把整篇的詞一次加總；單棵樹每次只看一個詞。1 萬筆以下先試 Naive Bayes 或邏輯斯迴歸，再用相同切分比較其他模型。', '講義第 36 頁'],
      ['提醒 ①：要找的個案很少', '10,000 筆裡只有 100 筆高風險時，全部猜「正常」也有 99% 準確率，Recall 卻是 0。可以調高少數類的權重（只在訓練折內做），再依漏掉一個的代價調門檻；0.5 只是軟體預設。', '講義第 42 頁'],
      ['提醒 ②：說得出是哪些詞', '把影響最大的詞直接標在原文上，護理師比較容易覆核。也要看整體前十名的詞：第一名如果是「8A 病房」，模型可能只是記住重症都住 8A。', '講義第 42 頁']],
      note: '交付時一定要有五樣：混淆矩陣、Precision／Recall／F1、類別分布、重要的詞、誤判原文（講義第 41 頁）。' },
    { id: 'm', label: '主題模型', cards: [
      ['三種方法', '• NMF：把文件—詞表拆成兩張小表，可用詞頻或 TF-IDF。起始值不同，結果可能不同。\n• LDA [5]：假設每篇混合幾個主題，輸入用詞頻，不用 TF-IDF。\n• BERTopic [6]：句子變向量 → UMAP 降維 → HDBSCAN 分群 → c-TF-IDF 取代表詞，適合短句。', '講義第 46 頁'],
      ['誤用 ①：資料太少', '少於 200 篇時，主題常常只是雜訊。問卷只有 50 份回覆，直接讀完更快也更準。', '講義第 47 頁'],
      ['誤用 ②③：沒整理好就跑、把主題當成事實', '停用詞和詞典沒處理好，主題會是一堆碎字。主題是統計上常一起出現的詞，換主題數就會變；拿來找方向，再回原文確認。', '講義第 47 頁']],
      note: '主題的名字要由懂內容的人取，並對照原文確認。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '跑 LDA 時，應該輸入哪一種矩陣？', o: ['TF-IDF', '詞頻（Count）；NMF 才可以用 TF-IDF'], a: 1, w: 'LDA 假設詞是一個一個抽出來的，所以用次數；NMF 只要求數字不小於 0（講義第 24、46 頁）。' },
      { t: '跌倒通報分類器準確率 98%，但跌倒只佔 2%。先看什麼？', o: ['Recall、Precision 和 F1', '準確率已經夠高'], a: 0, w: '全部猜「不是」也有 98% 準確率（講義第 37、42 頁）。' }] }
  ], src: '講義 M6 第 36、41–42、46–47 頁。' });

  CaseW($('#w-line'), { tabs: [
    { id: 'l', label: '三個階段', cards: [
      ['M6（本週）：斷詞與 TF-IDF [3]', '每一欄對應一個詞，看得到權重，不用 GPU。', '評估：Recall、F1、κ'],
      ['M7（下週）：Transformer 與 LLM', '切成更小的 token，用嵌入向量表示，再用 Attention 看上下文。意思相近的詞會靠近，但不容易說明是哪個詞影響結果。', '還要看有沒有亂編內容'],
      ['M8（第 13 週起）：Dify 應用開發', '把文件切塊、變成向量存進知識庫，問題進來就找最相近的段落（RAG）。常把字面比對（TF-IDF／BM25）和嵌入向量合用。', '還要看有沒有找對段落']],
      note: '這週學的前處理、相似度和評估，到 M8 做期末專題時還會再用一次。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '有了嵌入向量，M8 為什麼常常還留著字面比對（TF-IDF／BM25）？', o: ['只是為了多用一點算力', '藥品批號、基因型（EGFR L858R）差一個字就不同，字面比對比較可靠'], a: 1, w: '嵌入向量擅長找同義的說法，字面比對擅長找一模一樣的字，兩種可以互補（講義第 24、70 頁）。' }] }
  ], src: '講義 M6 第 24、69–71 頁。' });

  CaseLinks('w-nursing', [
    ['[1] 工商時報：高雄榮總導入生成式 AI 輔助護理交班與病歷文書報導（2025/05/14）', 'https://www.ctee.com.tw/news/20250514701484-431207'],
    ['[8] 衛生福利部（2026/05/29）：醫療機構應用生成式人工智慧指引', 'https://www.mohw.gov.tw/cp-18-86695-1.html']],
    '三家醫院共同原則：「AI 寫草稿、護理師確認修改並簽名後才寫回 HIS」；評估時必問遺漏率、幻覺錯誤率與去識別化部署位置。');
  CaseLinks('w-seg', [
    ['[2] 中研院資訊所詞庫小組 CKIP Transformers 繁體中文斷詞／POS／NER 官方開源專案', 'https://github.com/ckiplab/ckip-transformers']]);
  CaseLinks('w-tfidf', [
    ['[3] Scikit-learn User Guide：Text Feature Extraction（TF-IDF 平滑公式與 L2 正規化官方指南）', 'https://scikit-learn.org/stable/modules/feature_extraction.html'],
    ['[12] Manning, Raghavan & Schütze (2008) Introduction to Information Retrieval（TF-IDF 與 Naive Bayes 經典教材）', 'https://nlp.stanford.edu/IR-book/html/htmledition/tf-idf-weighting-1.html'], ['詞頻與加一平滑（第 13 章）', 'https://nlp.stanford.edu/IR-book/html/htmledition/naive-bayes-text-classification-1.html']]);
  CaseLinks('w-neg', [
    ['[4] Harkema & Chapman et al. (J. Biomed. Inform. 2009) ConText 臨床病歷否定與時態演算法論文', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2757457/'],
    ['[9] Chapman et al. (J. Biomed. Inform. 2001) NegEx 臨床出院病摘否定偵測原始論文', 'https://doi.org/10.1006/jbin.2001.1029']]);
  CaseLinks('w-nmf', [
    ['[5] Blei, Ng & Jordan (JMLR 2003) Latent Dirichlet Allocation (LDA) 主題模型開山論文', 'https://www.jmlr.org/papers/v3/blei03a.html'],
    ['[6] Grootendorst (2022) BERTopic：結合語意嵌入、UMAP/HDBSCAN 與 c-TF-IDF 之現代主題模型論文', 'https://arxiv.org/abs/2203.05794']]);
  CaseLinks('w-ner', [
    ['[7] U.S. HHS HIPAA Safe Harbor 18 類個人健康識別資訊去識別化官方規範', 'https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html']]);
  CaseLinks('w-kappa', [
    ['[10] Landis & Koch (Biometrics 1977) Cohen\'s Kappa 標註一致性係數分級標準原始論文', 'https://doi.org/10.2307/2529310']]);

  function addNote(id, title, bullets) {
    const b = document.getElementById(id); if (!b || !b.parentNode) return;
    const list = Array.isArray(bullets)
      ? U.h('ul', { style: { margin: '6px 0 0', paddingLeft: '18px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets.map(t => U.h('li', null, t)))
      : U.h('div', { style: { marginTop: '6px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets);
    b.parentNode.append(U.h('details', { class: 'details-note' }, U.h('summary', null, title), list));
  }
  addNote('w-rule', '高風險篩檢怎麼把三種方法串起來（講義第 8 頁）', [
    '規則：明確字眼（「不想活」）先抓出來，再用否定規則排除「否認有自殺意念」。規則抓得到的有限，仍會漏。',
    '模型：找出委婉的說法（「想一直睡，不用再醒」），要用真實情境驗證。',
    '個管師：逐筆確認後才介入。不能只靠一個模型。'
  ]);
  addNote('w-tpr', '一則虛構通報可以分析出什麼（講義第 5 頁）', [
    '2024 Q2 共 18,152 件、Q3 共 19,500 件；Q3 藥物 7,495 件（38%）、跌倒 4,540 件（23%）。件數只是通報的數量，實際發生多少次並不知道。',
    '例：「夜間 2 時病人自行下床如廁，於床旁滑倒，否認頭部撞擊，右膝擦傷，未使用助行器。」',
    '文本分類：歸到「跌倒」。主題模型：找出夜間、如廁、未用輔具。否定偵測：「否認頭部撞擊」不能算成頭部外傷。'
  ]);
  addNote('w-seg', 'jieba 實際會怎麼切（講義第 16 頁）', [
    'jieba 0.42.1 預設詞典：病人／主訴／二尖瓣／脫垂合／併／心房／顫動／，／否認／胸痛。「脫垂」和「合併」被切成「脫垂合｜併」。',
    '詞典加入「二尖瓣脫垂、心房顫動、合併」後：病人／主訴／二尖瓣脫垂／合併／心房顫動／，／否認／胸痛。',
    '這裡的迷你斷詞器用小詞典和最大匹配法，切法和 jieba 不同，但道理一樣：詞典沒有的術語就會切錯。'
  ]);
  addNote('w-seg', '詞典和同義詞表從哪裡來（講義第 18–19 頁）', [
    '① 官方名稱檔：ICD-10 中文名稱、健保用藥品項、LOINC。',
    '② 自己的紀錄：找出連續的單字；或算點互資訊（PMI），看兩個詞是不是幾乎都一起出現。',
    '③ 縮寫與同義詞：喘、呼吸急促、SOB、dyspnea 歸成「呼吸困難」。同一個縮寫在不同科別意思可能不同，要分開。',
    '④ 持續更新：新藥和新縮寫一直出現，要指定人定期維護。'
  ]);
  addNote('w-tfidf', '為什麼 D1 權重最高的是「三」（講義第 22–23 頁）', [
    '「三」只在 D1 出現，df ＝ 1，所以 idf 最高，正規化後是 0.553。少見不等於重要。',
    '體溫 38.7°C、血壓 142/88 這類數字也一樣。先抽成欄位，不要混在詞裡。'
  ]);
  addNote('w-kw', '分類別的 TF-IDF 與其他方法（講義第 33 頁）', [
    'c-TF-IDF [6]：把 1 星留言合成一篇、5 星留言合成一篇再比較，看得出各自的關鍵詞。',
    '只有一篇長文、沒有其他文件可以比較時，可考慮 TextRank 或 KeyBERT。'
  ]);
  addNote('w-taskmap', '用 Hugging Face 先試三件事（講義第 51 頁）', [
    'zero-shot-classification：給類別名稱就能分。summarization：把長紀錄縮成幾句，要人確認。ner：找出人名、日期、機構。',
    '要指定 model，否則會載入英文模型。中文可用 joeddav/xlm-roberta-large-xnli、ckiplab/bert-base-chinese-ner [2]。',
    'summarization 管線在 transformers 5 已移除，要用這個寫法請安裝 4.x 版。'
  ]);
  addNote('w-chal', '處理的順序（講義第 59 頁）', [
    '0 去識別化 → 1 抽出數字 → 2 載入詞典斷詞 → 3 同義詞歸一 → 4 標否定與不確定。',
    '同義詞表要依科別分開：MS 在神經科是多發性硬化症，在心臟科是二尖瓣狹窄。'
  ]);
  addNote('w-labs', '訓練詞表與差評評估（講義第 56–57 頁）', [
    '先看評論欄的型別。Nominal 欄要先用 Nominal to Text 轉換。正式評估時，詞表和 IDF 要在每折的訓練資料內建立。',
    'M6_06 把訓練詞表（wor）直接接到新文件，不會寫入 Repository。M6_07 把向量化和模型一起套用。',
    'Python 五折驗算：(b) 抓到 162 筆差評、漏 95 筆、誤報 180 筆，F1 0.541。(c) 多抓 7 筆，誤報也多約 40 筆，F1 降到 0.522。',
    '全部猜好評也有 91.8% 準確率，卻一筆差評都沒抓到。'
  ]);
})();
