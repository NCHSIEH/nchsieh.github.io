/* 補充教材 AI Studio × Python 互動頁 B：PART 10–18 */
(function () {
  'use strict';
  const { h, $, s, svgBox, rng, S, seg, slider, check, Store } = U;
  const { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, code, DATA, X } = window.AIS;

  // ================= P10 =================
  (function () {
    const P = { k: 10, depth: 3, seed: 1 }; const ctl = h('div'), out = h('div');
    ctl.append(row(slider('折數 k', 3, 10, 1, () => P.k, v => P.k = v, draw), slider('Decision Tree 最大深度', 1, 8, 1, () => P.depth, v => P.depth = v, draw), h('button', { class: 'btn sm', onclick: () => { P.seed++; draw(); } }, '重新洗牌')));
    const fit = (tr, te) => { const t = ML.cart(tr.map(d => ({ x: X(d), y: d.y })), P.depth, { minLeaf: 5 }); return te.filter(d => (ML.treeP(t, X(d)) >= .5 ? 1 : 0) === d.y).length / te.length; };
    function draw() {
      out.innerHTML = ''; const R = rng(P.seed * 31), idx = DATA.map((_, i) => i).sort(() => R() - .5), k = P.k, acc = [];
      for (let f = 0; f < k; f++) { const te = idx.filter((_, i) => i % k === f).map(i => DATA[i]), tr = idx.filter((_, i) => i % k !== f).map(i => DATA[i]); acc.push(fit(tr, te)); }
      const singles = [1, 2, 3, 4, 5].map(sd => { const r2 = rng(sd * 977 + P.seed), id2 = DATA.map((_, i) => i).sort(() => r2() - .5), n = Math.round(DATA.length * .7); return fit(id2.slice(0, n).map(i => DATA[i]), id2.slice(n).map(i => DATA[i])); });
      // 巢狀容器示意
      const NR = innerWidth < 620, W = NR ? 372 : 740, H = NR ? 160 + k * 18 : Math.max(120, 40 + k * 18), sv = svgBox(h('div'), W, H);
      s('rect', { x: 6, y: 6, width: 348, height: 104, rx: 10, fill: '#fff7eb', stroke: '#c8561b', 'stroke-width': 1.8 }, sv); s('text', { x: 18, y: 26, 'font-size': 13, 'font-weight': 700, text: `Cross Validation（k = ${k}）雙擊進入 ▾` }, sv);
      s('rect', { x: 16, y: 38, width: 120, height: 62, rx: 8, fill: '#fff', stroke: '#0e7a84' }, sv); s('text', { x: 76, y: 56, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, text: 'Training' }, sv); s('text', { x: 76, y: 78, 'text-anchor': 'middle', 'font-size': 11.5, text: 'Decision Tree' }, sv);
      s('rect', { x: 156, y: 38, width: 188, height: 62, rx: 8, fill: '#fff', stroke: '#0e7a84' }, sv); s('text', { x: 250, y: 56, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, text: 'Testing' }, sv); s('text', { x: 250, y: 78, 'text-anchor': 'middle', 'font-size': 11.5, text: 'Apply Model → Performance' }, sv);
      s('line', { x1: 136, x2: 156, y1: 69, y2: 69, stroke: '#0e7a84', 'stroke-width': 2 }, sv);
      const gx = NR ? 8 : 366, gy = NR ? 122 : 0, gw = NR ? 236 : 250, cw = gw / k;
      s('text', { x: gx, y: gy + 22, 'font-size': 12, style: 'fill:#4a5b75', text: '每一折：深色＝測試、淺色＝訓練' }, sv);
      acc.forEach((a, f) => { const y = gy + 32 + f * 18; for (let j = 0; j < k; j++) s('rect', { x: gx + j * cw + 1, y, width: cw - 2, height: 12, rx: 2, fill: j === f ? '#0e7a84' : '#d3e6e8' }, sv); s('text', { x: gx + gw + 8, y: y + 11, 'font-size': 11.5, style: 'font-family:var(--mono)', text: `第 ${f + 1} 折 ${(a * 100).toFixed(1)}%` }, sv); });
      const m = S.mean(acc), sd = S.sd(acc);
      out.append(sv.parentNode, h('div', { class: 'grid2', style: { alignItems: 'start' } }, h('div', null, kpi([`${k} 折平均準確率`, (m * 100).toFixed(1) + '%', 'good'], ['各折標準差', (sd * 100).toFixed(1) + ' 點']), h('div', { style: { height: '8px' } }), lbl('只切一次 70/30（換 5 種亂數）：'), h('div', null, singles.map(a => tok((a * 100).toFixed(1) + '%', { mono: true }))), lbl(`單次切分的結果在 ${(Math.min(...singles) * 100).toFixed(1)}%–${(Math.max(...singles) * 100).toFixed(1)}% 之間跳動。`)),
        h('div', null, ttl('等價的 Python'), pre(`scores = cross_val_score(\n    DecisionTreeClassifier(max_depth=${P.depth}),\n    X, y, cv=${k})\nprint(scores.mean(), scores.std())`))),
        nt('每一筆資料都輪流當過一次測試，平均起來比只切一次穩定。在 AI Studio 裡雙擊 Cross Validation：左邊 Training 放模型，右邊 Testing 放 Apply Model 與 Performance。'));
    }
    $('#w-cv').append(ctl, out); draw();
  })();
  (function () {
    const OPS = [['Decision Tree', true, true], ['Naive Bayes', true, true], ['Linear Regression', false, false], ['SVM', false, false], ['k-Means', false, false], ['PCA', false, false]];
    const P = { op: 'Linear Regression', n2n: false, rmv: false }; const ctl = h('div'), out = h('div');
    ctl.append(row(lbl('接到：'), seg(OPS.map(o => [o[0], o[0]]), () => P.op, v => P.op = v, draw)), row(check('前面加 Nominal to Numerical', () => P.n2n, v => P.n2n = v, draw), check('前面加 Replace Missing Values', () => P.rmv, v => P.rmv = v, draw)));
    function draw() { out.innerHTML = ''; const [, nomOK, misOK] = OPS.find(o => o[0] === P.op);
      const cols = [['Sex', P.n2n ? 'numerical（Sex = female → 0/1）' : 'nominal'], ['Pclass', 'numerical'], ['Age', P.rmv ? 'numerical（缺值已補）' : 'numerical（含缺值）'], ['Survived', 'binominal・label']];
      const e1 = !nomOK && !P.n2n, e2 = !misOK && !P.rmv;
      out.append(h('div', null, cols.map(([c, t]) => tok(`${c}：${t}`, { bg: (c === 'Sex' && e1) || (c === 'Age' && e2) ? 'var(--bad-soft)' : '#edf2f9' }))),
        e1 || e2 ? nt(h('span', null, e1 ? h('div', null, h('b', null, `✗ ${P.op}：Operator cannot handle nominal attributes`), '　→ 加 Nominal to Numerical 轉換') : '', e2 ? h('div', null, h('b', null, `✗ ${P.op}：Missing values are not allowed`), '　→ 加 Replace Missing Values 或 Filter Examples') : ''), 'bad') : nt(`✓ ${P.op} 可以接上。${nomOK && !P.n2n ? '它吃得下類別型資料，不一定要先轉數值。' : ''}`),
        lbl('很多「運算子灰掉不能連」的問題，都是型別不對。常用轉換：Nominal to Numerical、Numerical to Polynominal、Nominal to Text。（各運算子能力為教學示意，以 Help 面板為準）')); }
    $('#w-type').append(ctl, out); draw();
  })();

  // ================= P11 =================
  (function () {
    const F = [
      ['監督式－分類', [['Decision Tree', 25, 'DecisionTreeClassifier()', 'M0、M1、M2-2、M4、M5、Titanic'], ['Naive Bayes', 16, 'GaussianNB() / CategoricalNB()', 'M1、M2-2、M3、M4、M6'], ['k-NN', 9, 'KNeighborsClassifier()', 'M1、M2-2、M3、M6'], ['SVM', 7, 'SVC()', 'M2-2、M6'], ['Random Forest', 3, 'RandomForestClassifier()', 'M2-2'], ['Logistic Regression', 2, 'LogisticRegression()', 'M2-2'], ['Neural Net', 2, 'MLPClassifier()', 'M1、M5'], ['Gradient Boosted Trees', 1, 'GradientBoostingClassifier()', 'M2-2'], ['Rule Induction', 1, 'scikit-learn 無內建', 'M2-2']]],
      ['監督式－迴歸', [['Linear Regression', 6, 'LinearRegression()', 'M0、M2-1'], ['Deep Learning (H2O)', 5, 'MLPRegressor() 或深度學習框架', 'M2-2、M5'], ['Polynomial Regression', 0, 'PolynomialFeatures() ＋ LinearRegression()', ''], ['Generalized Linear Model', 0, 'statsmodels GLM', ''], ['Regression Tree', 0, 'DecisionTreeRegressor()', ''], ['SVM Regression', 0, 'SVR()', ''], ['kNN Regression', 0, 'KNeighborsRegressor()', '']]],
      ['非監督式', [['k-Means', 10, 'KMeans()', 'M2-2、M3、M6'], ['X-Means', 3, 'scikit-learn 無內建', 'M3、M4'], ['PCA', 2, 'PCA()', 'M3'], ['SVD', 1, 'TruncatedSVD()', 'M3'], ['DBSCAN', 0, 'DBSCAN()', ''], ['Agglomerative', 0, 'AgglomerativeClustering()', ''], ['Support Vector Clustering', 0, 'scikit-learn 無內建', ''], ['Self-Organizing Map', 0, 'scikit-learn 無內建', '']]],
      ['其他任務', [['FP-Growth（關聯規則）', 3, 'mlxtend 的 fpgrowth()', 'M4、M6'], ['Association Rules', 3, 'mlxtend 的 association_rules()', 'M4、M6'], ['LOF（離群偵測）', 3, 'LocalOutlierFactor()', 'M4'], ['Detect Outlier (Distances)', 2, 'NearestNeighbors() 算距離', 'M1、M4'], ['ARIMA（時間序列）', 1, 'statsmodels 的 ARIMA()', 'M4'], ['One-Class SVM', 0, 'OneClassSVM()', ''], ['Isolation Forest（要加裝）', 0, 'IsolationForest()', '']]],
    ];
    let only = false, sel = 'Decision Tree'; const ctl = h('div'), out = h('div');
    ctl.append(row(check('只看流程檔用到的 ★', () => only, v => only = v, draw)));
    function draw() { out.innerHTML = ''; const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '8px' } }); let pick = null;
      F.forEach(([fam, L]) => g.append(box(fam, h('div', null, L.filter(a => !only || a[1]).map(a => { if (a[0] === sel) pick = [fam, ...a]; const b = h('button', { class: 'btn sm' + (a[0] === sel ? ' on' : ''), style: { display: 'block', width: '100%', textAlign: 'left', margin: '3px 0' } }, (a[1] ? '★ ' : '') + a[0] + (a[1] ? `（${a[1]}）` : '')); b.onclick = () => { sel = a[0]; draw(); }; return b; })))));
      out.append(g); if (pick) out.append(nt(h('span', null, h('b', null, `${pick[1]}（${pick[0]}）`), '　Python：', code(pick[3]), pick[2] ? `　118 個流程檔中有 ${pick[2]} 個用到：${pick[4]}` : '　流程檔沒用到')));
      out.append(tbl(['模組', '流程數', '最常用到的運算子（次數）', '週次'], [['M0 導論', '4', 'Set Role（5）、Linear Regression（2）、Split Data（1）', 'W1'], ['M1 資料工程', '15', 'Aggregate（5）、Normalize（3）、Filter Examples（3）、Join（3）、Discretize（3）、Replace Missing Values（2）', 'W2–W3'], ['M2-1 迴歸', '4', 'Linear Regression（4）、Set Role（4）、Performance（4）', 'W4'], ['M2-2 分類', '23', 'Decision Tree（23）、Cross Validation（15）、Naive Bayes（12）、Compare ROCs（8）、k-NN（6）', 'W5'], ['M3 非監督式', '12', 'k-Means（8）、Normalize（6）、Cluster Model Visualizer（4）、X-Means（2）、PCA（2）', 'W6'], ['M4 進階監督式', '7', 'LOF（3）、FP-Growth（2）、Create Association Rules（2）；Bagging、AdaBoost、Vote、Stacking、ARIMA 各 1', 'W7'], ['M5 深度學習', '17', 'DL4J 的 Dense（24）、Output（17）、Convolutional（8）、Pooling（8）、Dropout（7）；H2O Deep Learning（2）', 'W8–W9'], ['M6 文字探勘', '19', 'Tokenize（20）、Transform Cases（18）、Filter Stopwords（17）、Process Documents from Data（15）', 'W11'], ['M7 生成式 AI', '6', 'Execute Python（5）、Extract Sentiment（1）', 'W12'], ['M8–M10', '9', 'Execute Python（每個流程各 1）', 'W10、W13 起'], ['Titanic（本教材）', '2', '講義第 22、42 頁的兩個流程', '第 1 週起']].map(r => [r[0], r[1], h('div', { style: { whiteSpace: 'normal', minWidth: '210px', lineHeight: '1.6' } }, r[2]), r[3]])),
        lbl('演算法後面的數字是用到它的流程檔數。想複習時，到那個模組的資料夾打開 .rmp 來看。')); }
    $('#w-algo').append(ctl, out); draw();
  })();

  // ================= P12 =================
  (function () {
    const E = [['core（核心）', 597, '內建運算子，例如 Retrieve、Apply Model、Performance', 0], ['Text Processing', 107, '斷詞、停用詞、TF-IDF、n-gram。M6 主力，14 個流程', 1], ['Concurrency', 100, 'Decision Tree、Cross Validation、k-Means 等平行版本。49 個流程', 0], ['Deep Learning', 94, 'DL4J 的各種層與網路。M5 主力，18 個流程', 1], ['Blending', 80, 'Set Role、Select Attributes 等欄位處理。40 個流程', 0], ['Image Handling', 21, '讀影像、縮放、轉灰階。M5 的 5 個影像流程', 2], ['Model Simulator', 18, 'One-Hot Encoding、群集視覺化等。14 個流程', 0], ['Python Scripting', 16, 'Execute Python。M5、M7–M10 和 Titanic，16 個流程（第 14 節）', 1], ['Web Mining', 14, '取出 HTML 裡的文字。M3、M6，8 個流程', 2], ['Operator Toolbox', 12, 'SMOTE、門檻最佳化、情緒分數等。M0、M2-2、M3、M6、M7，10 個流程，M0 就會用到', 2], ['H2O', 10, '表格資料的 Deep Learning、GBT、Logistic Regression。7 個流程；多半已隨軟體內建', 1], ['ND4J', 10, 'Deep Learning 需要的後端，裝 Deep Learning 時會一起裝。6 個流程', 1], ['Time Series', 5, '滯後特徵、ARIMA。2 個流程', 2], ['Utility', 2, '建立小型資料表。2 個流程', 0], ['Weka', 1, '階層式分群。M3 的 1 個流程，而且已停用', 2]];
    const KC = ['#a9b6c8', '#0e7a84', '#c8561b'], KN = ['隨軟體內建', '開課前先裝', '上到該模組再裝'];
    let sel = 1; const out = h('div');
    function draw() { out.innerHTML = ''; const NR = innerWidth < 620, W = NR ? 380 : 720, rh = 22, H = E.length * rh + 30, sv = svgBox(h('div'), W, H), x0 = NR ? 126 : 150, xw = NR ? 210 : 470, L = v => v / 600 * xw;
      (NR ? [200, 400, 600] : [100, 200, 300, 400, 500, 600]).forEach(t => { s('line', { x1: x0 + L(t), x2: x0 + L(t), y1: 4, y2: H - 22, class: 'grid' }, sv); s('text', { x: x0 + L(t), y: H - 6, 'text-anchor': 'middle', 'font-size': 11, text: t.toLocaleString() }, sv); });
      E.forEach(([n, v, d], i) => { const y = 6 + i * rh, kd = E[i][3], must = kd === 1, g = s('g', { style: 'cursor:pointer' }, sv);
        s('text', { x: x0 - 8, y: y + 14, 'text-anchor': 'end', 'font-size': 12.5, 'font-weight': must ? 700 : 400, text: n }, g);
        s('rect', { x: x0, y: y + 2, width: L(v), height: rh - 6, rx: 3, fill: KC[kd], stroke: i === sel ? '#14274a' : 'none', 'stroke-width': 2 }, g);
        s('text', { x: x0 + L(v) + 6, y: y + 14, 'font-size': 12, style: 'font-family:var(--mono)', text: v.toLocaleString() }, g); g.addEventListener('click', () => { sel = i; draw(); }); });
      out.append(cap(sv.parentNode, 720), nt(h('span', null, h('b', null, E[sel][0] + '：'), E[sel][2], `（${KN[E[sel][3]]}，出現 ${E[sel][1].toLocaleString()} 次）`)), h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px 16px', margin: '6px 0', fontSize: '13.5px' } }, KN.map((n, i) => h('span', null, h('i', { style: { display: 'inline-block', width: '12px', height: '12px', borderRadius: '3px', background: KC[i], marginRight: '6px' } }), n))), lbl('點長條看用途。118 個流程檔共 1,087 次；不計最外層 process，停用的 53 次也算在內，因為開檔時一樣要認得它。'), cover()); }
    /* 裝到哪裡，能完整打開幾個流程 */
    let step = 1;
    function cover() { const C3 = [[57, '只用內建', '沒裝任何擴充套件，也能完整打開 57 個。'], [93, '再裝四個', '加上 Text Processing、Deep Learning（含 ND4J）、H2O、Python Scripting，可以打開 93 個，約 79%。'], [115, '再裝三個', '加上 Image Handling、Web Mining、Operator Toolbox，可以打開 115 個，約 97%。'], [118, '全部', '最後 3 個要用 Time Series 或 Weka。']];
      const [n, , d] = C3[step], cells = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(12px,1fr))', gap: '3px', margin: '8px 0' } });
      for (let i = 0; i < 118; i++) cells.append(h('i', { style: { height: '12px', borderRadius: '2px', background: i < n ? 'var(--accent)' : '#dce5f1' } }));
      return h('div', { style: { borderTop: '1px solid var(--line)', marginTop: '14px', paddingTop: '12px' } }, ttl('裝到哪裡，能完整打開幾個流程？（一格＝一個流程檔）'), row(seg(C3.map((c, i) => [i, c[1]]), () => step, v => step = +v, draw)), cells, nt(h('span', null, h('b', null, `${n} / 118　`), d))); }
    $('#w-ext').append(out); draw();
  })();
  U.sorter('#w-extq', [
    ['Tokenize', 'Text Processing', 'M6 斷詞。'], ['Process Documents from Data', 'Text Processing', 'M6 文字轉向量（TF-IDF）。'], ['Add Convolutional Layer', 'Deep Learning', 'M5 的 DL4J 各層。'], ['Gradient Boosted Trees', 'H2O', 'M2-2 表格資料。多半已隨軟體內建。'], ['Execute Python', 'Python Scripting', 'M5、M7–M10 的範例都會用到。'], ['Extract HTML Text Content', 'Web Mining', 'M6 從網頁取出文字。'], ['Extract Sentiment', 'Operator Toolbox', 'M7_02 情緒分析。'], ['Read Image Meta Data', 'Image Handling', 'M5 的影像流程。'],
  ], ['Text Processing', 'Deep Learning', 'H2O', 'Python Scripting', 'Web Mining', 'Operator Toolbox', 'Image Handling'], '裝完要重開軟體才會生效。');

  // ================= P13 =================
  U.sorter('#w-tools3', [
    ['拿到新資料，想像 Excel 一樣先看看、試著清一清', 'Turbo Prep', '探索期快速試；改完記得一鍵轉成 Process。'],
    ['想先知道「大概什麼模型、準確率多少」當基準線', 'Auto Model', '自動試多種演算法並比較，產出模型比較表。'],
    ['專題要 Demo，讓別人用 REST API 呼叫你的模型', 'Deployments', '發佈成服務、排程、REST API；免費版有功能限制。'],
    ['M4 作業：比較 Bagging 與 AdaBoost', '自己拉流程', '作業與專題必須自己拉流程——要學的是「為什麼這樣做」。'],
    ['用 Turbo Prep 清好資料，但換台電腦要重現', '自己拉流程', 'Turbo Prep 改完要轉成 Process，否則換一台電腦就重現不了。'],
  ], ['Turbo Prep', 'Auto Model', 'Deployments', '自己拉流程']);

  // ================= P14 =================
  (function () {
    const IN = [{ id: 1, w: 62, h: 158, age: 81, note: 'BP 142/88，步態不穩' }, { id: 2, w: 75, h: 170, age: 67, note: '血壓 128/80，精神佳' }, { id: 3, w: 48, h: 152, age: 88, note: 'BP 165/95，夜間跌倒一次' }, { id: 4, w: 90, h: 175, age: 59, note: '今日未量血壓' }];
    const SN = {
      bp: { t: '複雜字串處理：從紀錄文字抽出收縮壓', ok: true, code: "import re\ndef rm_main(data):\n    # data = 上游 ExampleSet，已自動轉成 DataFrame\n    data['sbp'] = data['note'].str.extract(r'(\\d{2,3})/\\d{2,3}')[0].astype(float)\n    return data          # 回傳後再轉回 ExampleSet", add: ['sbp'], f: r => { const m = /(\d{2,3})\/\d{2,3}/.exec(r.note); return { sbp: m ? +m[1] : '?' }; }, why: '✓ 值得寫：正規表示式抽數字是現成運算子不好做的字串處理。抽不到的列會是缺值（?），下游要記得補。' },
      risk: { t: '特殊計算邏輯：自訂跌倒風險分數', ok: true, code: "def rm_main(data):\n    score = (data['age'] >= 80).astype(int) * 2\n    score += data['note'].str.contains('跌倒|步態不穩').astype(int) * 3\n    data['fall_risk'] = score\n    return data", add: ['fall_risk'], f: r => ({ fall_risk: (r.age >= 80 ? 2 : 0) + (/跌倒|步態不穩/.test(r.note) ? 3 : 0) }), why: '✓ 值得寫：多條件、混合文字比對的特殊邏輯。（分數規則為示意）' },
      bmi: { t: '計算 BMI（講義示範語法）', ok: false, code: "def rm_main(data):\n    data['bmi'] = data['w'] / (data['h'] / 100)**2\n    return data", add: ['bmi'], f: r => ({ bmi: +(r.w / (r.h / 100) ** 2).toFixed(1) }), why: '△ 語法示範用（w 是公斤，h 是公分）；實務上 Generate Attributes 就做得到——有現成運算子就別寫，用運算子，流程才看得懂。' },
      z: { t: '把 age 標準化', ok: false, code: "def rm_main(data):\n    data['age'] = (data['age'] - data['age'].mean()) / data['age'].std()\n    return data", add: ['age'], f: (r, all) => { const m = S.mean(all.map(x => x.age)), sd = S.sd(all.map(x => x.age)); return { age: +((r.age - m) / sd).toFixed(2) }; }, why: '✗ 不該寫：Normalize 運算子就是做這件事。' },
    };
    let k = 'bp'; const ctl = h('div'), out = h('div');
    ctl.append(row(seg(Object.keys(SN).map(x => [x, SN[x].t]), () => k, v => k = v, draw)));
    function draw() { out.innerHTML = ''; const sn = SN[k], OUT = IN.map(r => ({ ...r, ...sn.f(r, IN) }));
      const strip = h('div', { style: { display: 'flex', gap: '4px', alignItems: 'center', flexWrap: 'wrap', margin: '4px 0 8px' } }, ['Retrieve', '前處理運算子', 'Execute Python', 'Decision Tree', 'Performance'].map((t, i) => [i ? h('span', { style: { color: 'var(--muted)' } }, '→') : '', tok(t, { bg: i === 2 ? 'var(--amber-soft)' : '#edf2f9', b: i === 2 })]).flat());
      const T = (rows, hl) => h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, Object.keys(rows[0]).map(c => h('th', { style: hl.includes(c) ? { background: 'var(--amber)', color: '#fff' } : {} }, c))), rows.map(r => h('tr', null, Object.entries(r).map(([c, v]) => h('td', { class: hl.includes(c) ? 'hl' : '', style: { fontSize: '13px' } }, v))))));
      out.append(strip, h('div', { class: 'grid2', style: { alignItems: 'start' } }, h('div', null, ttl('Execute Python 裡面'), pre(sn.code)), h('div', null, ttl('上游 ExampleSet → DataFrame'), T(IN, []), ttl('回傳 → ExampleSet 接給下游'), T(OUT, sn.add))), nt(sn.why, sn.ok ? '' : k === 'z' ? 'bad' : 'warn'),
        lbl('ExampleSet ⇄ DataFrame 的轉換，Execute Python 幫你做掉了。先在熟悉的流程裡插一小段 Python，比一開始就整個換成程式碼溫和得多。（資料為虛構）')); }
    $('#w-pyop').append(ctl, out); draw();
  })();

  // ================= P15 =================
  U.sorter('#w-which', [
    ['學習與教學：想讓同學看見每一步資料怎麼流', 'AI Studio', '概念看得見。'],
    ['標準專案：讀檔 → 清理 → 建模 → 評估', 'AI Studio', '標準流程專案正是它的強項。'],
    ['要用上個月論文剛發表的新方法', 'Python', '最新的方法通常先有 Python 版。'],
    ['資料有五千萬列，需要分散式運算', 'Python', '單機工具，千萬列以上會明顯變慢。'],
    ['團隊裡有非工程背景的護理師要一起看流程', 'AI Studio', '畫出來的流程，不會寫程式的人也看得懂。'],
    ['需要版本控制與自動化測試（CI/CD）', 'Python', '.rmp 可以放進 Git，但很難看出兩版差在哪裡。'],
    ['先快速比較多種演算法建立基準線，確定方向後再正式部署', '兩者並用', '實務最常見：AI Studio 探索，Python 做正式實作。'],
  ], ['AI Studio', 'Python', '兩者並用'], '工具會換，流程不會。');

  // ================= P16 =================
  $('#w-keys').append(tbl(['操作', '方式', '為什麼有用'], [['執行流程', 'Ctrl + Enter（或 F11）', '最常用的動作'], ['看中間結果', '對連線按滑鼠中鍵，或設 Breakpoint After', '等同 print(df.head())，但不用改任何東西'], ['快速找運算子', 'Operators 搜尋框直接打名稱', '比在分類樹裡翻快得多'], ['加入運算子', '拖到「現有連線」上會自動插入', '不用手動重接線'], ['暫時停用運算子', '右鍵 → Disable Operator', '除錯時比刪掉再加回來方便'], ['加註解', '右鍵 → Add Comment', '別人才看得懂，交作業必做'], ['整理版面', '右鍵空白處 → Auto-Layout / Rearrange', '流程亂掉時一鍵整齊'], ['看運算子說明', '選中它，看右下角 Help 面板', '有參數說明，也有範例'], ['匯出流程', 'File → Export Process', '交作業用；含所有參數設定']]));
  U.sorter('#w-errmsg', [
    ['Input ExampleSet has no label attribute', '加 Set Role', '沒有指定目標欄——把目標欄設成 label。'],
    ['Operator cannot handle nominal attributes', '加 Nominal to Numerical', '運算子吃不下類別型資料。'],
    ['Missing values are not allowed', '加 Replace Missing Values', '資料還有缺值（或用 Filter Examples 濾掉）。'],
    ['Operator not found／紅色驚嘆號', '補裝擴充套件', 'Extensions → Marketplace 補裝，重開軟體。'],
    ['Cannot connect ports (type mismatch)', '檢查埠型別', '模型接模型埠、資料接資料埠。'],
    ['Java heap space / OutOfMemory', '先抽樣或調記憶體', '先 Sample；或調高 JVM 記憶體上限。'],
    ['Repository entry not found', '重新指定 Retrieve', '資料被搬走或改名。'],
  ], ['加 Set Role', '加 Nominal to Numerical', '加 Replace Missing Values', '補裝擴充套件', '檢查埠型別', '先抽樣或調記憶體', '重新指定 Retrieve'], '前三個原因相同：資料還沒準備好，就接到建模運算子。');

  // ================= P17 =================
  (function () {
    const T = [['RapidMiner Academy 微課程 1', '每個約 10–20 分鐘。課程頁已轉到 Siemens Xcelerator Academy，先看費用（2026/12/31 查）'], ['RapidMiner Academy 微課程 2', ''], ['RapidMiner Academy 微課程 3', '有餘力再做，不列入評量'], ['考一張 Professional 認證', '通過可得數位徽章，可放進履歷與 LinkedIn'], ['作業流程加 Comment、檔名有意義', '例：M4_集成比較_v2.rmp，不要叫 process(3).rmp'], ['資料放 Repository、流程用 Retrieve', '不寫死絕對路徑；資料夾用純英文'], ['每加一個運算子就用滑鼠中鍵看一次', '跟 Python「每寫幾行就 print 一次」是同一個習慣'], ['看一個 Goldmine 真實案例', '看別人怎麼組流程，比看教學更有感']];
    const st = Store.get('ais:todo', {}); const out = h('div');
    function draw() { out.innerHTML = ''; T.forEach(([t, d], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('ais:todo', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '6px 2px', borderBottom: '1px solid var(--line)', fontSize: '14.5px', alignItems: 'baseline' } }, c, h('span', null, h('b', null, t), d ? h('span', null, '　', lbl(d)) : ''))); });
      const n = T.filter((_, i) => st[i]).length; out.append(row(h('span', { class: 'tag ' + (n === T.length ? 'good' : 'gray') }, `完成 ${n} / ${T.length}`), lbl('遇到錯誤先看訊息本身，再搜 Community 論壇。'))); }
    $('#w-todo').append(out); draw();
  })();
  $('#w-limits').append(h('div', { class: 'grid2' }, box('① 最新的演算法會慢一拍', '新方法要等一段時間才有運算子，通常先有 Python 版。怎麼辦：用 Execute Python 插進流程。'), box('② 大規模資料會吃力', '它在一台電腦上跑，資料到千萬列會明顯變慢。怎麼辦：先抽樣試方向，確定後再換工具跑全部資料。'), box('③ 版本控制與協作較弱', '.rmp 可以放進 Git，但很難看出兩版差在哪裡；多人同時改，容易互相蓋掉。怎麼辦：拆成小流程，重要版本檔名加日期。'), box('④ 產業採用度不如 Python', '職缺多半要求 Python 或 R。怎麼辦：把它當鷹架，概念穩了再補 Python。')), nt('課堂作業和多數碩士論文的資料量，不會碰到前兩個限制。寫報告時主動說出限制，別人才能判斷結果可不可信（M9）。'));

  // ================= P18 =================
  U.flashcards('#w-cards', [['流程', 'Process', '整個分析流程，存成 .rmp'], ['運算子', 'Operator', '流程中的一個步驟＝一個函式呼叫'], ['埠', 'Port', '輸入輸出接點；連線＝變數傳遞'], ['資料集', 'ExampleSet', '≈ pandas DataFrame'], ['列', 'Example', '≈ row'], ['欄', 'Attribute', '≈ column'], ['角色', 'Role', 'regular／label／id／weight／prediction'], ['目標欄', 'label', "＝ Python 的 y = df['label']"], ['識別碼角色', 'ID Role', '保留病歷號供對帳，但建模時自動排除防過擬合'], ['套用模型', 'Apply Model', '＝ model.predict()；兩個輸入：mod＋測試集 unl'], ['交叉驗證', 'Cross Validation', '巢狀子流程＝cross_val_score()，輪流切 10 折評估'], ['子流程', 'Subprocess', '運算子裡面還有內層畫布，雙擊進入'], ['儲存庫', 'Repository', '受管理的資料夾；用 Retrieve 取用'], ['擴充套件', 'Extension', '從 Marketplace 安裝，裝完要重開軟體'], ['互動資料準備', 'Turbo Prep', '改完務必點 Create Process 轉成可重現流程'], ['自動建模', 'Auto Model', '建立基準線參考，作業須親手拉流程'], ['執行 Python', 'Execute Python', 'rm_main(data)：資料進出時自動轉換'], ['中鍵檢視斷點', 'Middle-Click / Breakpoint', '對連線按滑鼠中鍵看中間結果＝print(df.head())'], ['設定角色', 'Set Role', '指定哪一欄是答案 label、哪一欄是編號 id'], ['讀取儲存庫', 'Retrieve', '從 Repository 取出資料或模型，通常是流程的第一個方塊'], ['遺失值處理', 'Replace Missing Values', '用平均值、最小值、最大值、0 或指定的值補上缺值＝SimpleImputer'], ['類別轉數值', 'Nominal to Numerical', '把文字類別轉成 0／1 欄位，給線性或算距離的模型用＝get_dummies'], ['特徵正規化', 'Normalize', '把數值縮放到相近的範圍；k-NN、SVM、神經網路都需要＝StandardScaler'], ['資料切分', 'Split Data', '依比例（例如 70%／30%）切成訓練和測試兩份＝train_test_split'], ['績效評估', 'Performance', '比對答案和預測，算出混淆矩陣、AUC、RMSE 等'], ['參數最佳化', 'Optimize Parameters', '自動試不同的參數組合（例如樹深），找出最好的＝GridSearchCV'], ['流程檔案格式', '.rmp', '流程檔，內容是 XML 文字；資料不在裡面，要另外附上']]);
  U.finalQuiz('#w-final', [
    ['AI Studio 的 Set Role（label）對應到 Python 的哪一行？', ["model.fit(X, y)", "y = df['label']", 'train_test_split()', 'df.dropna()'], 1, '指定哪一欄是要預測的目標。'],
    ['Apply Model 對應到？', ['model.fit()', 'model.predict()', 'cross_val_score()', 'pd.read_csv()'], 1, '把訓練好的模型套到新資料上。'],
    ['Decision Tree 運算子的輸出是什麼？', ['預測值', '一個模型', '準確率', '混淆矩陣'], 1, '預測值要等 Apply Model 之後才出現。'],
    ['Apply Model 的兩個輸入應該接？', ['兩條都接 Split Data', '模型（Decision Tree）＋測試資料（Split Data）', '訓練資料＋測試資料', 'Retrieve＋Performance'], 1, '第 ⑤ 步最容易接錯。'],
    ['出現「Input ExampleSet has no label attribute」，最可能的原因？', ['擴充套件沒裝', '忘了 Set Role', '記憶體不足', '路徑含中文'], 1, '沒有指定哪一欄是答案，建模運算子就不能跑。'],
    ['開範例檔出現紅色驚嘆號、訊息寫 operator not found，該怎麼辦？', ['重灌作業系統', 'Extensions → Marketplace 補裝擴充套件並重開', '改用 Python', '刪掉那個運算子'], 1, '先裝的四個：Text Processing、Deep Learning、H2O、Python Scripting。'],
    ['ExampleSet 裡「一列」叫什麼？', ['Attribute', 'Example', 'Port', 'Role'], 1, '一列叫 Example、一欄叫 Attribute。'],
    ['本課程建議的免費授權路徑是？', ['用私人信箱註冊個人版', '用學校 email 走學生版', '購買商業授權', '只用 30 天試用版'], 1, '效期一年，到期可免費續約。'],
    ['什麼情況最適合插一段 Execute Python？', ['標準化一個欄位', '從紀錄文字用正規表示式抽出數字', '切分訓練測試', '讀取 CSV'], 1, '有現成運算子就別寫；值得寫的是特殊邏輯與複雜字串處理。'],
    ['關於 Auto Model，課程的立場是？', ['可以直接交作業', '可以建立基準線，但作業與專題必須自己拉流程', '禁止使用', '比自己拉流程更準所以優先'], 1, '要學的是「為什麼這樣做」。'],
  ]);
  (function () {
    const R = [['九個步驟', '換到 Python 都有對應的寫法。', 'p01'], ["Set Role ＝ y = df['label']", 'pandas 沒有 Role，AI Studio 有。', 'p08'], ['Apply Model ＝ predict()', '兩個輸入：模型＋測試資料。', 'p09'], ['CV 子流程＝cross_val_score()', '雙擊打開，左訓練、右測試。', 'p10'], ['學校 email 走學生版', '效期一年，到期可免費續約。', 'p05'], ['四個擴充套件', 'Text Processing、Deep Learning、H2O、Python Scripting。', 'p12'], ['四個核心概念', 'Process、Operator、Port、ExampleSet。', 'p08'], ['滑鼠中鍵', '每接一步就看一次，等於 print(df.head())。', 'p16'], ['鷹架不是終點', 'AI Studio 探索，Python 正式實作。', 'p15']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步：'), '拿這一頁的對照表，回到各模組的 .rmp 範例逐步對照。', h('a', { href: '../' }, '回到課程首頁 →')));
  })();
})();
