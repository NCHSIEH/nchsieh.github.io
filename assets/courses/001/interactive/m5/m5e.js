/* M5 互動站強化（2026-11-25）：對應 95 頁進階優化版講義（含 p76 接線藍圖、p77 Pima 5-Fold 實證與 [1]–[12] 文獻） */
(function () {
  'use strict';
  const $ = U.$;
  CaseW($('#w-three'), { tabs: [
    { id: 'c', label: '三個核心觀念', cards: [
      ['① 參數規模與樣本需求（幾十個 vs 幾千萬個）', '邏輯斯迴歸僅數十個權重，小樣本（N=500–5,000）即可穩定收斂；深度學習動輒數萬至上億權重（如 VGG16 達 1.38 億），若 N_params ≫ N 且從頭訓練，必淪為死背雜訊的查表機。', 'M1–M4 原則照樣適用'],
      ['② 結構化表格誰當家？（GBDT 仍是首選）', '各欄位具明確臨床／物理意義（年齡、肌酸酐）時，XGBoost / LightGBM / Random Forest 在速度、準確率與可解釋性全面領先；拿到表格請永遠先跑 GBDT 當基準線。', '先建 GBDT 基準線'],
      ['③ 非結構化怎麼落地？（絕不從頭訓練！）', 'X 光、眼底圖、病理切片、12 導程原始 ECG 波形是深度學習主場！但實務上 95% 採用「預訓練模型（如 ImageNet / RadImageNet 135 萬張醫療影像）＋遷移學習微調」，而非從隨機權重練起。', '整個模組的主軸']],
      note: '專案啟動 10 秒法則：結構化表格先跑 GBDT（M4）；原始影像／生理波形進入 CNN 與遷移學習（M5）。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '手上有 8,000 筆病歷欄位資料，要預測再入院。第一個基準線應該是？', o: ['深度學習，因為比較新', '樹模型（如 XGBoost / LightGBM）'], a: 1, w: '表格資料樹模型長期領先，訓練快且可解釋。' },
      { t: '醫院只有 600 張胸部 X 光片想做病灶分類，最務實的做法是？', o: ['自己設計 16 層 CNN 從隨機權重開始訓練', '載入預訓練骨幹（如 ResNet / RadImageNet）凍結前段做遷移學習'], a: 1, w: '小樣本從頭訓練百萬參數必嚴重過擬合；遷移學習才是標準解法。' }] }
  ], src: '講義 M5 第 8 頁。' });

  CaseW($('#w-tabdl'), { tabs: [
    { id: 'y', label: '有機會的三種破局場景', cards: [
      ['場景 ①：超高基數類別＋大樣本', '當表格含有上萬種 ICD-10 診斷碼、健保藥品碼時，One-Hot 會產生萬維稀疏正交向量；改用 Entity Embedding（壓成 16–32 維稠密向量，經驗公式 d ≈ min(50, ⌈M^0.25⌉×4)）能自動把共病診斷拉近！', '講義第 25–26 頁'],
      ['場景 ②：多任務共同學習 (Multi-Task)', 'GBDT 預設一次只預測單一目標 y；神經網路可共享底層隱藏層、接多個輸出頭，同時預測「30 天再入院＋ICU 轉入＋住院天數」，在小樣本下互相提供正則化訊號。', '共享底層生理表徵'],
      ['場景 ③：多模態特徵融合 (Multimodal)', '急診同時有「胸部 X 光（CNN 抽 512 維）＋心電圖波形（1D-CNN 抽 128 維）＋抽血表格（MLP）」，唯有神經網路能透過梯度下降在同一個潛在空間端到端聯合訓練。', '不可取代的優勢']],
      note: '進階大招：也可以用神經網路學好 ICD-10 的 16 維 Embedding 後匯出成連續欄位，再餵給 XGBoost 訓練！' },
    { id: 'n', label: '多數純表格仍用樹模型', cards: [
      ['資料型態與規模', '純數值與低基數類別（≤15 類）、樣本數 N < 5 萬筆、單一預測目標 → XGBoost / LightGBM / CatBoost 或 TabPFN 完勝。', ''],
      ['臨床解釋性需求', '需要向醫師解釋單一欄位的切分門檻與 SHAP 貢獻度。', ''],
      ['工程資源與除錯成本', '沒有 GPU、不想處理標準化／學習率震盪／梯度消失等繁瑣調參。', '']],
      note: '先用樹模型建基準線，確認有上述三大結構性需求再動用深度學習。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '專題要同時用胸部 X 光和病歷欄位預測風險。哪一類模型最合適？', o: ['只用樹模型', '神經網路，可把影像與表格兩種輸入透過多模態融合接在一起'], a: 1, w: '跨模態端到端特徵融合是神經網路的主場。' },
      { t: '面對 10,000 種 ICD-10 診斷碼，為什麼 Entity Embedding 優於 One-Hot？', o: ['因為 One-Hot 無法放進電腦', 'Embedding 將萬維稀疏向量壓成 16–32 維稠密向量，且讓臨床結局相似的診斷碼在向量空間自然靠近'], a: 1, w: '兼顧維度壓縮（約 600 倍）與語意相似性學習（講義 p24）。' }] }
  ], src: '講義 M5 第 25–26 頁。' });

  CaseW($('#w-families'), { tabs: [
    { id: 'f', label: '四大架構與歸納偏置', cards: [
      ['MLP 多層感知器', '無空間／時間先驗假設，每層全連接（高自由度、易過擬合）。用於表格搭配 Entity Embedding、多任務或多模態拼接。', '歸納偏置：無特定結構'],
      ['CNN 卷積網路 (2D / 1D)', '局部感受野＋空間權重共享＋池化平移不變性。2D 看 X 光／眼底圖；1D 沿時間軸滑動看 12 導程原始 ECG 波形（Nature Medicine 2024 AI-ECG 減死 31% 即採用深度 CNN）。', '歸納偏置：空間／局部平移'],
      ['RNN／LSTM 循環網路', '跨時間步共享權重＋隱藏狀態傳遞記憶，LSTM 以門控防梯度消失。用於 ICU 逐小時生命徵象、連續血糖監測 (CGM)。', '歸納偏置：時間順序'],
      ['Transformer 自注意力', 'Self-Attention 全局平行計算任意兩位置關聯度，解決長距離遺忘。用於出院病摘 NLP、醫療 LLM、基因序列與病理切片 ViT。', '歸納偏置：全局長距離依賴']],
      note: '挑架構的核心判準：你的資料具備什麼物理結構（Inductive Bias）？' },
    { id: 'a', label: '務實落地替代方案（免重練）', cards: [
      ['MLP → GBDT (XGBoost / LightGBM)', '一般中小型結構化病歷表格：直接用 M4 的 GBDT 或 TabPFN，5 秒內拿到最高準確率且具可解釋性。', ''],
      ['CNN → 預訓練遷移學習', 'X 光、CT、眼底照片：凍結或微調 ResNet / RadImageNet（135 萬張醫療影像預訓練），絕不從零訓練。', ''],
      ['RNN／LSTM → 滯後特徵＋GBDT', '門診日次序列、近 7 天抽血趨勢：用 M4 p55 的 Lag 1/7、滾動平均與斜率餵給 GBDT，數千筆規模下比從頭練 LSTM 更穩。', ''],
      ['Transformer → 現成預訓練大模型', '護理紀錄、出院病摘：直接透過 API / Prompt / RAG 或抽取 Embedding（M7），不要自己從頭訓練。', '']],
      note: '2026 務實 AI 開發哲學：真正需要你「從隨機權重開始訓練」的場景不到 5%。' },
    { id: 'ae', label: '自編碼器 (Autoencoder)', cards: [
      ['沙漏型瓶頸結構', '輸入 → 壓縮到低維瓶頸 (Latent Bottleneck) → 解碼還原回原尺寸；無監督訓練目標是讓輸出盡量等於輸入。', '例：50→20→5→20→50 維'],
      ['與 PCA 的關係', '強迫模型在瓶頸層只留下最關鍵的結構資訊，相當於「非線性版的 PCA 降維（M3）」。', ''],
      ['怎麼做異常偵測', '只用「正常生理波形／正常 X 光」訓練；遇到罕見病變時模型不會還原，重建誤差 ‖x − x̂‖² 暴增即觸發異常預警。', ''],
      ['與 M4 異常偵測分工', '表格資料優先用 M4 的 IQR / MAD / Isolation Forest；高維度影像或連續波形才動用自編碼器。', '']],
      note: '資料是影像或高維訊號，且傳統統計／孤立森林不夠用時，才動用自編碼器。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '要用護理紀錄文字做分類。最務實的做法？', o: ['自己從零訓練 Transformer', '用現成預訓練模型再微調或直接使用'], a: 1, w: '不要自己訓練，用現成預訓練模型（M7）。' },
      { t: '只有 300 位病人的連續生理統計欄位，要預測惡化。你先試？', o: ['從頭訓練深層 LSTM', '滯後特徵（Lag / 滾動平均）加 GBDT 樹模型'], a: 1, w: 'RNN/LSTM 需大量資料，小樣本表格序列用樹模型加滯後特徵更穩（講義 p54）。' }] }
  ], src: '講義 M5 第 55–57 頁。' });

  CaseW($('#w-six'), { tabs: [
    { id: 's', label: '六個挑戰', cards: [
      ['① 資料量永遠不夠', '標註要專科醫師，成本極高。對策：遷移學習（RadImageNet / ImageNet）＋資料增強＋跨機構合作。', ''],
      ['② 類別極度不平衡', '陽性個案往往不到 5%。對策：代價敏感（M4）＋看 Recall 與 PR 曲線。', ''],
      ['③ 捷徑學習', '模型學到的可能不是病灶，曾有模型靠「片子上的醫院標記」判斷。最值得警惕：準確率很高，學到的卻是錯的東西。', '本節捷徑學習模擬'],
      ['④ 跨機構泛化差', '換一台機器、換一家醫院就掉分。對策：外部驗證是必要的，不是加分項。', ''],
      ['⑤ 標註本身有歧異', '兩位放射科醫師可能判讀不同。對策：多人標註＋算 Kappa。', ''],
      ['⑥ 法規與責任', '醫材法規、臨床決策責任歸屬。課堂專題請避開「診斷」類應用。', '']],
      note: '第 ③ 點只有做外部驗證（換一家醫院）才會露餡。' },
    { id: 'z', label: '著名案例', cards: [
      ['某肺炎判讀模型', '在原醫院 AUC 0.93，換到外院明顯下降（Zech et al., 2018）。', ''],
      ['事後發現', '它學的是「攜帶式 X 光機的標記」，因為重症病人才用攜帶式。', '準確率與 AUC 都漂亮']],
      note: '內部驗證看不出這個問題。' },
    { id: 'q', label: '判斷', quiz: [
      { t: '模型在原醫院 AUC 0.93，外院掉到 0.75。最可能的原因之一是？', o: ['外院的病人比較健康', '模型學到了院內特有的捷徑（如設備標記）'], a: 1, w: '跨機構掉分常是捷徑學習或資料分布不同；需外部驗證。' }] }
  ], src: '講義 M5 第 63 頁。Zech et al., 2018（PLOS Medicine）。' });

  CaseLinks('w-aiecg', [
    ['[1] Lin et al. Nature Medicine 2024（三總 15,965 人 AI-ECG 隨機臨床試驗原始論文）', 'https://www.nature.com/articles/s41591-024-02961-4']]);
  CaseLinks('w-dr', [
    ['[2] Abràmoff et al. npj Digital Medicine 2018（FDA 首款全自動眼底 AI IDx-DR 900 人臨床試驗）', 'https://www.nature.com/articles/s41746-018-0040-6'],
    ['[3] Beede et al. ACM CHI 2020（泰國 11 家診所觀察與護理師訪談）', 'https://research.google/pubs/a-human-centered-evaluation-of-a-deep-learning-system-deployed-in-clinics-for-the-detection-of-diabetic-retinopathy/']]);
  CaseLinks('w-res', [
    ['[4] He et al. CVPR 2016（ResNet 殘差學習 y = F(x) + x 原始論文）', 'https://arxiv.org/abs/1512.03385']]);
  CaseLinks('w-opt', [
    ['[5] Kingma & Ba ICLR 2015（Adam 自適應動量優化器原始論文）', 'https://arxiv.org/abs/1412.6980']]);
  CaseLinks('w-tl', [
    ['[6] Mei et al. Radiology: AI 2022（RadImageNet 135 萬張醫療影像預訓練遷移學習基準）', 'https://doi.org/10.1148/ryai.210315']]);
  CaseLinks('w-evo', [
    ['[7] Dosovitskiy et al. ICLR 2021（Vision Transformer ViT 16×16 圖塊注意力原始論文）', 'https://arxiv.org/abs/2010.11929'],
    ['[8] Google DeepMind 2025（MedGemma 開放醫療多模態視覺語言模型）', 'https://deepmind.google/models/gemma/medgemma/']]);
  CaseLinks('w-short', [
    ['[9] Zech et al. PLOS Medicine 2018（胸腔 X 光肺炎 CNN 跨院捷徑學習經典研究）', 'https://doi.org/10.1371/journal.pmed.1002683']]);
  CaseLinks('w-gate', [
    ['[10] Grinsztajn et al. NeurIPS 2022（為什麼樹模型在典型表格資料上仍勝過深度學習？）', 'https://arxiv.org/abs/2207.08815']]);
  CaseLinks('w-search', [
    ['[11] Bergstra & Bengio JMLR 2012（超參數隨機搜尋優於網格搜尋之經典理論與實證）', 'https://jmlr.org/papers/v13/bergstra12a.html']]);
  CaseLinks('w-ovf', [
    ['[12] Srivastava et al. JMLR 2014（Dropout 隨機丟棄神經元防過擬合原始論文）', 'https://jmlr.org/papers/v15/srivastava14a.html']]);

  function addNote(id, title, bullets) {
    const b = document.getElementById(id); if (!b || !b.parentNode) return;
    const list = Array.isArray(bullets)
      ? U.h('ul', { style: { margin: '6px 0 0', paddingLeft: '18px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets.map(t => U.h('li', null, t)))
      : U.h('div', { style: { marginTop: '6px', fontSize: '13.5px', lineHeight: 1.6 } }, bullets);
    b.parentNode.append(U.h('details', { class: 'details-note' }, U.h('summary', null, title), list));
  }
  addNote('w-vanish', '連乘效應實算與四大現代處方（講義 p22）', [
    '梯度消失：Sigmoid 導數最大值僅 0.25，連乘 10 層後只剩 0.25¹⁰ ≈ 9.5×10⁻⁷。',
    '梯度爆炸：若每層因子 > 2，連乘 10 層達 2¹⁰ = 1,024，Loss 直接跳 NaN。',
    '現代處方：① 隱藏層用 ReLU＋He 初始化 ② 加 Batch Normalization ③ 超深網路用 ResNet 殘差捷徑 y = F(x)+x ④ 梯度爆炸加 Gradient Clipping 並降學習率。'
  ]);
  addNote('w-arch', '乳癌 WDBC（N≈512、10 特徵）參數規模震撼教育（講義 p19）', [
    'H2O 預設隱藏層 [200, 200]：總參數達 42,802 個（樣本數的 約 84 倍，需檢查泛化）。',
    '務實漏斗型 [8, 4]：總參數僅 134 個（約樣本數的 1/4，計算成本較低），仍需檢查是否欠擬合。'
  ]);
  addNote('w-init', '為什麼訓練前必做標準化與對稱破除？（講義 p21）', [
    '未做 Z-score 標準化（如年收入 50 萬 vs 肌酸酐 1.2）：加權和瞬間落入飽和區（梯度 ≈ 0），損失曲面成極端峽谷。',
    '權重全設 0：同層所有神經元輸出與梯度完全相同，100 個退化成 1 個。',
    '初始化原則：ReLU 配 He（Var = 2/n_in）；Sigmoid/Tanh 配 Xavier（Var = 2/(n_in+n_out)）。'
  ]);
  addNote('w-h2o', 'AI Studio 三種神經網路算子與 H2O 實戰口訣（講義 p30–31）', [
    '三種算子：① Neural Net（舊版 Sigmoid，僅教學） ② Deep Learning (H2O，表格主力，預設 ADADELTA) ③ Deep Learning (DL4J 套件，支援 CNN/LSTM)。',
    'H2O 中小型表格必做三件事：① hidden_layer_sizes 由 [200, 200] 改小為 [32, 16] ② 勾選 reproducible 鎖定種子 ③ 勾選 compute_variable_importances（開 Dropout 需改 RectifierWithDropout）。'
  ]);
  addNote('w-conv', '實算第一層權重數：全連接 vs 卷積（講義 p34、38）', [
    '224×224×3 影像展平接 1,000 個神經元：150,528,000 個權重。',
    '一層 3×3、64 個濾鏡卷積：3×3×3×64 = 1,728 個權重（含偏置 1,792），相差約 87,000 倍。'
  ]);
  addNote('w-flow', '必背 CNN 輸出維度公式（講義 p38）', [
    '公式：O = ⌊(W − K + 2P) / S⌋ + 1。',
    '224×224×3 經 64 個 3×3 濾鏡（Same Padding P=1, S=1）→ 輸出 224×224×64（長寬不變、通道變 64）。',
    '再經 2×2 MaxPool（P=0, S=2）→ 輸出 112×112×64（長寬折半、0 可學參數）。'
  ]);
  addNote('w-tl', '遷移學習三大魔鬼細節（講義 p42）', [
    '領域差距：醫療灰階 CT/超音波與自然照差異大，Python 可優先選用 135 萬張醫療影像預訓練的 RadImageNet [6]。',
    '防災難性遺忘：先凍結骨幹用 lr=1e-3 練好新分類頭，再解凍後段並把學習率除以 10（1e-4～1e-5）微調。',
    '輸入對齊：單通道灰階需轉 3 通道，並套用與預訓練一致的 mean/std 正規化。'
  ]);
  addNote('w-zoo', '同一個 VGG16 架構、三種預訓練記憶（講義 p48）', [
    'ImageNet（120 萬張 224×224 自然照）：通用與一般醫療首選。',
    'CIFAR-10（6 萬張 32×32 超小圖）：切勿誤用於高解析醫療影像。',
    'VGGFace（260 萬張人臉）：適合病房疼痛微表情與顏面神經麻痺對稱度評估。'
  ]);
  addNote('w-short', '捷徑學習真實數字（Zech et al., 2018；講義 p63）', [
    '同院測試 AUC 0.931，換到 Indiana 外院驟降至 0.815。',
    'CNN 直接認出影像來自哪家醫院的準確度高達 99.95%（NIH）與 99.98%（Mount Sinai）——學的是醫院與機器線索。'
  ]);
  addNote('w-search', '同樣試 9 次：網格搜尋 vs 隨機搜尋（講義 p68–69）', [
    '3×3 網格在重要參數上只試到 3 個值，另外 6 次浪費在不重要的參數。',
    '隨機搜尋 9 次可在重要參數上試到 9 個不同值（Bergstra & Bengio 2012 [11]）。'
  ]);
  addNote('w-labs', '實戰接線藍圖：AI Studio 四大標準管線（講義 p76）', [
    '管線 A（表格 H2O）：Retrieve → Set Role → Cross Validation（折內獨立 Replace Missing + Normalize + H2O Deep Learning [32,16] 對決 GBT）。',
    '管線 B（DL4J 疊積木與 Loss 監控）：Nominal to Numerical → Normalize → DL4J Sequential（內嵌 Dense + Dropout + Output Layer）→ 開啟 Training UI 截圖 Loss 曲線。',
    '管線 C（DL4J 影像 CNN）：Read Image Meta Data → Pre-Process Images（縮放 0..1）→ DL4J Tensor（Conv→Pool→FC）→ Group Models 綁定前處理與 CNN → Apply Model (Generic)。',
    '管線 D（預訓練微調與自動調參）：載入預訓練架構 → Fine-Tune Model（凍結前段、小學習率續訓）＋ Optimize Parameters（Grid vs Evolutionary）。'
  ]);
  addNote('w-t1', '第 77 頁｜Pima 五折分層交叉驗證（768 筆）', [
    '驗證準確率：Logistic 77.2%、GBT 76.3%、MLP [10] 76.4%、MLP [50,50] 74.1%、MLP [200,200] 71.1%、MLP [200×4] 70.2%、MLP [16] 76.2%。',
    'scikit-learn 1.6.1，種子 42。五個指定欄位的 0 視為缺值，只用各訓練折估計中位數及標準化參數。MLP 最多 150 輪，部分折達上限。這組數字不代表 AI Studio 預設模型。',
    'Titanic 與 MNIST 另做流程演練。請記錄自己使用的資料與測試結果，不可跨資料集比較準確率。'
  ]);
})();
