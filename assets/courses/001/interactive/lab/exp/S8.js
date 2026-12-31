/* S8 模型可解釋性與上線監控流程（XAI 歸因校正 vs MLOps 飄移監控 2 條管線） */
(function () {
  'use strict';
  const M = LAB.M, f = LAB.f;
  const COLS = [
    { key: 'id', label: '#', type: 'int' },
    { key: 'bmi', label: 'BMI', type: 'num' },
    { key: 'glu', label: '血糖', type: 'num' },
    { key: 'prob', label: '預測機率', type: 'num' },
    { key: 'dm', label: '糖尿病', type: 'bin' }
  ];

  function makeRows(seed) {
    return LAB.data.clinic(seed, 8).map(o => ({
      id: o.id, bmi: o.bmi, glu: o.glu, dm: o.dm,
      prob: Number(M.clamp((o.glu - 85) / 80, 0.08, 0.95).toFixed(2))
    }));
  }

  function simulate(rows, p) {
    const isOps = p.focus_mode === 'mlops';
    /* 都由資料實算：基準值＝平均預測機率；此模型的機率只由血糖決定，BMI 不影響輸出，
       所以 BMI 的 SHAP＝0、血糖的 SHAP＝該病人機率−基準值（精確解）；門檻在 0.10–0.90 之間找「5×漏診＋1×誤報」最小者（同分取較小門檻） */
    const baseVal = M.mean(rows.map(r => r.prob));
    const ti = M.argmax(rows.map(r => r.prob)), topId = rows[ti].id, topShap = rows[ti].prob - baseVal;
    const costAt = t => rows.reduce((s0, r) => s0 + (r.prob >= t ? (r.dm === 1 ? 0 : 1) : (r.dm === 1 ? 5 : 0)), 0);
    let optTh = 0.10; for (let t = 0.10; t <= 0.9001; t += 0.05) { const tt = Math.round(t * 100) / 100; if (costAt(tt) < costAt(optTh) - 1e-9) optTh = tt; }
    return { isOps, baseVal, topShap, topId, optTh, cost50: costAt(0.5), costOpt: costAt(optTh), driftScore: 0.18 };
  }

  LAB.register({
    id: 'S8', group: 'S', title: '可解釋性與上線監控',
    module: { name: 'M9 PART 03', url: '../m9/#p11' },
    goal: '透過全寬動畫流程圖展示模型訓練完後的最後一哩路：「XAI 臨床可解釋與反事實試算 (I1 / I2 + B16)」以及「上線飄移監控、重訓與適應性驗證 (MLOps + J2)」。',
    data: {
      name: 'xai_mlops_flow',
      scenario: '8 位門診病人模型預測機率，示範訓練完成後如何解釋、校準門檻並監控上線表現',
      columns: COLS,
      small: makeRows
    },
    params: [
      { key: 'focus_mode', label: '落地管線類型', type: 'choice', value: 'xai', options: [{ v: 'xai', label: 'XAI 解釋＋門檻校正 (I1+B16)' }, { v: 'mlops', label: '上線監控＋飄移重訓 (MLOps)' }] }
    ],
    pseudo: [
      '1. 取得通過測試集驗收的最終模型',
      '2. 計算全域排列重要度 (整體看誰重要)',
      '3. 計算單筆 SHAP 歸因 (對個別病人解釋)',
      '4. 依醫療誤診代價校正判定門檻',
      '5. 上線推論並監控資料／概念飄移',
      '6. 觸發警報時以新資料重訓並 A/B 驗證'
    ],
    build(rows, p) {
      const R = simulate(rows, p), steps = [];

      const ALGO_ROWS = [
        { id: 's0', st: '1. 驗收後模型', alg: 'B7 / B9 / B12 / NN', use: '先通過 S2 測試集驗收才能進入落地階段' },
        { id: 's1', st: '2. 全域重要度', alg: 'I1 排列重要度 · I2 PDP 曲線', use: '打亂欄位看掉分，並以 PDP 檢視非線性邊際風險' },
        { id: 's2', st: '3. 單筆解釋歸因', alg: 'I1 SHAP · I2 LIME / 反事實', use: '向醫師說明分數來源；用 I2 反事實看改什麼會跨過門檻' },
        { id: 's3', st: '4. 決策門檻校正', alg: 'B16 ROC / PR 曲線找切點', use: '篩檢重 Recall 調低門檻；確診重 Precision' },
        { id: 's4', st: '5. 上線監控重訓', alg: R.isOps ? 'PSI 分布飄移 + G3 滾動重訓' : '定期稽核＋醫師回饋閉環', use: R.isOps ? '發現季節／群體變化即回流重訓' : '結合人機協作確保臨床安全' }
      ];

      function views(st) {
        const done = k => st.stage > k;
        const act = k => st.stage === k;
        const clsOf = k => act(k) ? 'hl' : (done(k) ? 'good' : 'c5');
        const layers = [
          [
            { id: 'mod', label: '1a. 驗收後模型', value: '已通過 S2', shape: 'box', w: 142, cls: clsOf(0), hl: act(0), sub: 'B7/B9/B12/NN' },
            { id: 'base', label: '1b. 基準特徵分布', value: 'PSI 基準線', shape: 'box', w: 142, cls: R.isOps ? clsOf(0) : 'c5', hl: act(0), dim: !R.isOps, sub: '存訓練期分布快照' }
          ],
          [
            { id: 'glb', label: '2a. 全域重要度/PDP', value: st.stage >= 1 ? '血糖最關鍵' : '待分析', shape: 'box', w: 142, cls: clsOf(1), hl: act(1), sub: 'I1 排列 · I2 PDP 曲線' },
            { id: 'leak', label: '2b. 假線索稽核', value: '排除洩漏欄', shape: 'box', w: 142, cls: clsOf(1), hl: act(1), sub: '防學到病床號等雜訊' }
          ],
          [
            { id: 'loc', label: '3a. SHAP / LIME 歸因', value: st.stage >= 2 ? 'φ=+' + f(R.topShap, 2) : '待歸因', shape: 'box', w: 142, cls: clsOf(2), hl: act(2), sub: 'I1 SHAP · I2 LIME 代理' },
            { id: 'rsn', label: '3b. 反事實試算', value: '假設輸入', shape: 'box', w: 142, cls: clsOf(2), hl: act(2), sub: 'I2 比較模型分數' }
          ],
          [
            { id: 'cal', label: '4a. 預測機率校準', value: st.stage >= 3 ? '對齊真實率' : '校準檢查', shape: 'box', w: 142, cls: clsOf(3), hl: act(3), sub: '確保 p=0.8 即 80% 風險' },
            { id: 'thr', label: '4b. 醫療成本切點', value: st.stage >= 3 ? 'p ≥ ' + f(R.optTh, 2) : '預設 0.50', shape: 'box', w: 142, cls: clsOf(3), hl: act(3), sub: 'B16 篩檢下修門檻防漏診' }
          ],
          [
            { id: 'ops', label: '5a. 診間預警上線', value: st.stage >= 4 ? '即時推論' : '待部署', shape: 'box', w: 142, cls: clsOf(4), hl: act(4), sub: 'HIS/EMR 系統串接' },
            { id: 'hitl', label: '5b. 醫師覆核把關', value: '人機協作', shape: 'box', w: 142, cls: clsOf(4), hl: act(4), sub: '收集臨床處置回饋' }
          ],
          [
            { id: 'psi', label: '6a. PSI 分布飄移', value: st.stage >= 4 && R.isOps ? '監控輸入變化' : '定期稽核', shape: 'box', w: 142, cls: R.isOps ? clsOf(4) : 'c5', hl: act(4) && R.isOps, dim: !R.isOps, sub: '抓季節/人口結構改變' },
            { id: 'ret', label: '6b. 滾動重訓閉環', value: st.stage >= 4 && R.isOps ? 'G3 觸發重訓' : '版本更新', shape: 'box', w: 142, cls: clsOf(4), hl: act(4), sub: '效能衰退即回流更新' }
          ]
        ];
        const edges = [
          { from: 'mod', to: 'glb', active: st.stage === 1, cls: done(0) ? 'good' : 'c5' },
          { from: 'mod', to: 'leak', active: st.stage === 1, cls: done(0) ? 'good' : 'c5' },
          { from: 'glb', to: 'loc', active: st.stage === 2, cls: done(1) ? 'good' : 'c5' },
          { from: 'leak', to: 'rsn', active: st.stage === 2, cls: done(1) ? 'good' : 'c5' },
          { from: 'loc', to: 'cal', active: st.stage === 3, cls: done(2) ? 'good' : 'c5' },
          { from: 'rsn', to: 'thr', active: st.stage === 3, cls: done(2) ? 'good' : 'c5' },
          { from: 'cal', to: 'ops', active: st.stage === 4, cls: done(3) ? 'good' : 'c5' },
          { from: 'thr', to: 'hitl', active: st.stage === 4, cls: done(3) ? 'good' : 'c5' },
          { from: 'ops', to: 'psi', active: st.stage === 4 && R.isOps, dim: !R.isOps, cls: done(3) ? 'good' : 'c5' },
          { from: 'hitl', to: 'ret', active: st.stage === 4, cls: done(3) ? 'good' : 'c5' },
          { from: 'ret', to: 'base', active: st.stage === 4 && R.isOps, back: true, cls: 'c3', label: '飄移回流重訓' }
        ];
        const main = {
          type: 'network', slot: 'main', w: 1480, h: 225,
          title: '模型落地與監控全流程圖（' + (R.isOps ? 'MLOps 監控重訓' : 'XAI 解釋與校正') + '）',
          layerLabels: ['1. 模型與基準', '2. 全域可解釋性', '3. 單筆臨床歸因', '4. 校準與門檻', '5. 臨床部署把關', '6. 飄移監控閉環'],
          layers, edges
        };
        const th = st.stage >= 3 ? R.optTh : 0.50;
        const side = {
          type: 'table', slot: 'side',
          title: '病人預測機率與門檻判定 (p ≥ ' + f(th, 2) + ')',
          cols: [{ key: 'id', label: '#' }, { key: 'glu', label: '血糖', num: true, digits: 0 }, { key: 'p', label: '機率', num: true, digits: 2 }, { key: 'tag', label: '判定' }],
          rows: rows.slice(0, 6).map(r => {
            const pos = r.prob >= th;
            return {
              id: r.id,
              cells: [r.id, r.glu, r.prob, { v: pos ? '高風險' : '低風險', cls: pos ? 'c1' : 'c0' }],
              hl: st.stage === 3 && Math.abs(r.prob - th) < 0.08
            };
          })
        };
        const bottom = {
          type: 'table', slot: 'bottom',
          title: '步驟與可用演算法對照（' + (R.isOps ? 'MLOps 監控重訓管線' : 'XAI 解釋與校正管線') + '）',
          cols: [{ key: 'st', label: '步驟' }, { key: 'alg', label: '可用演算法 / 方法' }, { key: 'use', label: '臨床落地意義' }],
          rows: ALGO_ROWS.map((ar, idx) => ({
            id: ar.id,
            cells: [ar.st, { v: ar.alg, cls: idx === Math.min(st.stage, 4) ? 'hl' : (idx < st.stage ? 'good' : 'c0') }, ar.use],
            hl: idx === Math.min(st.stage, 4)
          }))
        };
        return [main, side, bottom];
      }

      const st = { stage: 0 };
      const add = (line, title, say, calc) => steps.push({ line, title, say, calc: calc || [], views: views(st), focus: [] });

      add(0, '1. 取得驗收模型', '模型準確率高還不夠。臨床上線前必須能解釋「為什麼這樣猜」、設定合理門檻並持續監控。', [
        '起點：通過 S2 測試集驗收的模型'
      ]);
      st.stage = 1;
      add(1, '2. 全域排列重要度 (I1)', '打亂各欄位看模型掉分多少，確認模型真的學到「血糖、BMI」等醫學合理特徵，而非病歷編號等假線索。', [
        '對應實驗：I1 排列重要度'
      ]);
      st.stage = 2;
      add(2, '3. 單筆 SHAP 歸因', '面對個別病人，用 SHAP 把預測機率拆成基準 φ₀ 加上每個特徵的貢獻，讓醫師知道風險來源。', [
        '例：#' + R.topId + ' 基準 ' + f(R.baseVal, 2) + ' + 血糖貢獻 +' + f(R.topShap, 2) + '（BMI 貢獻 0）'
      ]);
      st.stage = 3;
      add(3, '4. 醫療門檻校正 (B16)', '不直接套用預設的 p ≥ 0.50。篩檢任務漏診代價高（本頁設漏診 5 倍於誤報），依成本找到門檻 ' + f(R.optTh, 2) + '。', [
        '門檻 0.50 → ' + f(R.optTh, 2) + '：總成本 ' + R.cost50 + ' → ' + R.costOpt + '（8 人小樣本，僅示範算法）'
      ]);
      st.stage = 4;
      add(4, '5. 上線監控資料飄移', '上線後定期監控新進病人的特徵分布是否偏移（Data Drift）或效能是否下降（Concept Drift）。', [
        R.isOps ? '橙色回流：偵測到飄移即收集新標籤觸發重訓' : '搭配醫師人工稽核形成人機安全閉環'
      ]);
      st.stage = 5;
      add(5, '6. 安全重訓與 A/B 驗證', '重訓後的新版本模型需先經過與舊版對照（Shadow / A/B 測試），確認更穩定才正式切換。', [
        '完整閉環：前處理(S1) → 訓練(S2) → 解釋與監控(S8)'
      ]);
      add(5, '反事實試算 (I2)', '除了 I1 SHAP 說明「為何高風險」，更可結合 I2 LIME、PDP 與反事實解釋，檢查哪些輸入改變會讓模型跨過門檻，無法據此判定介入效果。', [
        '對應實驗：I2 LIME、PDP 與反事實解釋'
      ]);
      add(5, '線上適應性驗證 (J2)', '傳統線上 A/B 測試需固定分流一半流量給舊版；若改用 J2 多臂老虎機（UCB 信賴上界），可以邊驗證，邊把更多病人導向目前表現較好的模型。', [
        '對應實驗：J2 多臂老虎機：UCB 與適應性試驗'
      ]);
      add(5, '臨床 AI 落地三原則', '可解釋（I1/I2）、可校準（B16 門檻）、可監控與適應（G3 滾動重訓＋J2 線上試驗），缺一不可。', [
        '目前管線：' + (R.isOps ? 'MLOps 飄移監控' : 'XAI 解釋與門檻校正')
      ]);
      add(5, '點擊編號直達實驗', '點擊對照表的 I1、I2、B16、G3、J2 編號，可以動手計算 SHAP 瀑布圖與反事實試算。', [
        '建議路線：I1 SHAP → I2 反事實解釋 → B16 PR 門檻 → J2 UCB 試驗'
      ]);
      return steps;
    },
    keys(steps, rows, p) {
      const R = simulate(rows, p);
      return {
        n_rows: rows.length, base_val: R.baseVal, top_shap: R.topShap,
        opt_th: R.optTh, cost_050: R.cost50, cost_opt: R.costOpt, mean_prob: M.mean(rows.map(r => r.prob))
      };
    },
    explain(steps, rows, p) {
      return [
        '模型通過測試集只是起點，落地前需做全域排列重要度與單筆 SHAP 歸因（I1），避免模型學到資料洩漏或假相關。',
        '臨床決策門檻必須依漏診與誤報的醫療成本調整（B16），而非固定用 0.50。',
        '上線後應持續監控特徵分布與預測誤差飄移，必要時回流新資料安全重訓（MLOps）。'
      ];
    },
    aistudio: {
      operators: ['Apply Model', 'Explain Predictions', 'Find Threshold', 'Apply Threshold', 'Performance'],
      params: [['Explain Predictions', '看單筆權重與 global weights'], ['Find Threshold', 'Cost-sensitive']],
      note: 'AI Studio 的 Explain Predictions 運算子可產出每筆預測的局部權重（不是 SHAP）。Find Threshold 依設定的誤判成本找門檻，再用 Apply Threshold 套用。',
      expect: () => ['得到每筆的局部權重，以及調整門檻後的判定'],
      python: 'import shap\nexplainer = shap.Explainer(model, X_train)\nshap_values = explainer(X_test)',
      confirmed: false
    }
  });
})();
