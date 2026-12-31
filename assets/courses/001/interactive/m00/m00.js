/* 00 課程地圖：週次時間軸、單元因果圖、評量試算、第一週檢核 */
(function () {
  'use strict';
  const { h, $, s, Store } = U;
  U.initModule('m00');
  const PC = { A: ['#2c67b5', '#ebf3fb'], B: ['#bf541d', '#fbefe6'], C: ['#0e7a84', '#e6f4f5'], X: ['#5d6774', '#eceae4'] };
  const PN = { A: 'Phase A 資料科學基礎', B: 'Phase B 進階模型與深度學習', C: 'Phase C NLP 與生成式 AI 應用', X: '彈性週' };
  const get = (k, d) => { const v = Store.get(k, d); return v && typeof v === 'object' ? v : d; };

  // ================= P01 週次時間軸 =================
  // [週, 日期, 階段, 單元, 主題, 里程碑[[類型, 說明, 連結, 連結文字]], 單元頁, 按鈕文字]
  const WK = [
    [1, '2/25', 'A', '00・M0', '課程介紹、導論與工具鏈建置', [['事', '選定題目方向，第 4 週前都還能調整', '../m0/#p11', '選題健檢']], '../m0/', 'M0 導論與工具鏈'],
    [2, '3/4', 'A', 'M1', '資料存取、整理與合併', [['事', '上課前交一頁專案說明（不計分）', '../m0/#p10', '看專案界定'], ['事', 'Lab 1（算在課堂參與 10%）']], '../m1/', 'M1 資料工程'],
    [3, '3/11', 'A', 'M1', '資料品質、探索與特徵工程', [['事', 'Lab 2（算在課堂參與 10%）'], ['事', 'M1 資料工程練習（算在課堂參與 10%，W4 課前交）', '../m1/#p14', '看練習規格']], '../m1/#p06', 'M1 遺失值與後續段落'],
    [4, '3/18', 'A', 'M2-1', '監督式學習 I：迴歸', [['發', 'Task 1 案例研究：公布題目（占 30%，W10 發表）']], '../m2-1/', 'M2-1 迴歸'],
    [5, '3/25', 'A', 'M2-2', '監督式學習 II：分類與模型評估', [['事', 'M2 迴歸＋分類帶回家實作（算在課堂參與 10%，W6 課前交）', '../m2-2/#p14', '看實作規格']], '../m2-2/', 'M2-2 分類'],
    [6, '4/1', 'A', 'M3', '非監督式學習：分群與降維', [['發', '作業一 顧客分群（占 15%，W9 繳交）', '../m3/#p13', '看作業一']], '../m3/', 'M3 分群與降維'],
    [7, '4/8', 'B', 'M4', '集成與異常偵測（關聯規則、時間序列課後自學）', [['事', 'M4 隨堂 Lab（不另計分，W8 課前交）', '../m4/#p19', '看隨堂 Lab']], '../m4/', 'M4 進階監督式學習'],
    [8, '4/15', 'B', 'M5', '深度學習 I：基礎與網路設計', [['發', '作業二 深度學習分類器（占 15%，W12 繳交）', '../m5/#p21', '看作業二']], '../m5/', 'M5 深度學習'],
    [9, '4/22', 'B', 'M5', '深度學習 II：CNN 與實務', [['交', '作業一 顧客分群（15%）：PDF、截圖、流程檔', '../m3/#p13', '看作業一']], '../m5/#p13', 'M5 卷積與 CNN'],
    [10, '4/29', 'B', 'M9 前半', '倫理導論；期中發表 Task 1', [['交', 'Task 1 案例研究發表（30%）：簡報、流程檔、書面摘要', '../m9/#p19', '發表前檢核清單']], '../m9/', 'M9 倫理與偏誤'],
    [11, '5/6', 'C', 'M6', 'NLP 與文字探勘', [], '../m6/', 'M6 NLP 與文字探勘'],
    [12, '5/13', 'C', 'M7', '生成式 AI：從 Transformer 到 LLM', [['交', '作業二 深度學習分類器（15%）：PDF、截圖、流程檔', '../m5/#p21', '看作業二']], '../m7/', 'M7 生成式 AI 基礎'],
    [13, '5/20', 'C', 'M8', 'Dify I：平台入門、Chatbot 與提示詞', [['發', '期末專題構想書（占 10%，W14 繳交）', '../m8/#p17', '看期末專題']], '../m8/', 'M8 Dify 應用開發'],
    [14, '5/27', 'C', 'M8', 'Dify II：知識庫（RAG）', [['交', '期末專題構想書（10%）：2–3 頁 PDF', '../m8/#p17', '看期末專題']], '../m8/#p07', 'M8 RAG 與切塊'],
    [15, '6/3', 'C', 'M8', 'Dify III：Workflow、Agent 與工具', [['事', '領取 M9 自我檢核清單，依構想書回饋修正', '../m9/#p19', '檢核清單']], '../m8/#p14', 'M8 Agent 思考迴圈'],
    [16, '6/10', 'C', 'M9 後半', '可解釋性與責任邊界；期末發表 Demo', [['交', '專題 Demo（和 W18 報告合占 20%）：App 網址、DSL、Tracing 截圖', '../m9/#p19', '發表前檢核清單']], '../m9/#p11', 'M9 可解釋性與責任'],
    [17, '6/17', 'C', 'M10', '自學：Vibe Coding，用 AI 寫程式（不授課）', [['事', '交自學紀錄，算在課堂參與 10%', '../m10/#p18', '自學紀錄']], '../m10/', 'M10 Vibe Coding'],
    [18, '6/24', 'X', '彈性週', '期末報告與總結', [['交', '期末報告（和 W16 Demo 合占 20%）：附模型卡、三個測試個案', '../m8/#p17', '看期末專題']], null, null],
  ];
  const KD = { 發: ['發布', 'blue'], 交: ['繳交／發表', 'bad'], 事: ['要做的事', 'gray'] };
  (function () {
    let cur = 1; const out = h('div', { class: 'cm-out', 'aria-live': 'polite' }), grid = h('div', { class: 'cm-weeks' });
    const week = $('#week')
    const shortcuts = WK.map(w=>{
      const button=h('button',{type:'button',class:w[2],'aria-label':'第 '+w[0]+' 週 '+w[4]},String(w[0]));
      button.onclick=()=>{cur=w[0];draw()};
      $('.weeks').append(button);
      return button;
    });
    week.oninput = () => { cur = Number(week.value); draw(); }
    const btns = WK.map(w => { const [c, bg] = PC[w[2]], due = w[5].some(m => m[0] === '交'), pub = w[5].some(m => m[0] === '發');
      const b = h('button', { class: 'cm-wk', style: { background: bg, borderColor: c }, 'aria-label': `第 ${w[0]} 週 ${w[3]}${due ? '，有繳交或發表' : ''}${pub ? '，有作業發布' : ''}` }, h('span', { class: 'n', style: { color: c } }, 'W' + w[0]), h('b', null, w[3].replace('・', '・\u200b')), h('span', { class: 'mk' }, due ? h('i', { class: 'due' }, '交') : '', pub ? h('i', { class: 'pub' }, '發') : ''));
      b.onclick = () => { cur = w[0]; draw(); }; grid.append(b); return b; });
    function draw() {
      btns.forEach((b, i) => { b.classList.toggle('on', i + 1 === cur); b.setAttribute('aria-pressed', i + 1 === cur); });
      const w = WK[cur - 1]; out.innerHTML = '';
      week.value = cur;
      $('.week output').textContent = '第 '+cur+' 週 · '+w[1];
      $('.week small').textContent = w[4];
      shortcuts.forEach((button,i)=>{
        button.classList.toggle('active',i+1===cur);
        button.setAttribute('aria-pressed',i+1===cur);
      });
      out.append(h('div', { class: 'row' }, h('b', { style: { fontSize: '18px' } }, `第 ${w[0]} 週：${w[4]}`)),
        h('div', { class: 'row', style: { margin: '4px 0 8px' } }, h('span', { class: 'tag', style: { background: PC[w[2]][1], color: PC[w[2]][0] } }, PN[w[2]]), h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, `2027/${w[1]}（週四，暫定）`)));
      if (!w[5].length) out.append(h('p', { class: 'cm-ms' }, '這一週沒有作業發布或繳交。'));
      w[5].forEach(m => out.append(h('p', { class: 'cm-ms' }, h('span', { class: 'tag ' + KD[m[0]][1] }, KD[m[0]][0]), ' ', m[1], m[2] ? h('span', null, '　', h('a', { href: m[2] }, m[3])) : '')));
      out.append(h('div', { class: 'row', style: { marginTop: '10px' } }, w[6] ? h('a', { class: 'btn primary', href: w[6], style: { textDecoration: 'none' } }, `前往 ${w[7]} →`) : h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '這週沒有新單元，用來完成期末報告。')));
    }
    $('#w-weeks').append(grid, h('div', { class: 'legend', style: { margin: '10px 0' } }, h('span', null, h('i', { style: { background: '#c0392b' } }), '交＝繳交或發表'), h('span', null, h('i', { style: { background: '#2c67b5' } }), '發＝作業發布'), ['A', 'B', 'C'].map(k => h('span', null, h('i', { style: { background: PC[k][1], border: '1px solid ' + PC[k][0] } }), 'Phase ' + k))), out);
    draw();
  })();

  // ================= P02 單元因果圖 =================
  // 代號: [階段, 名稱, 週次, 為什麼需要, 解決（與海報一致）, 連結]
  const N = {
    '00': ['A', '課程介紹', 'W1', '先知道整學期要做什麼、怎麼評分，才能選好題目。', '為什麼組織需要資料科學人才', '#purpose'],
    'M0': ['A', '導論與工具鏈', 'W1', '把模糊的需求寫成做得到的專案，後面每一步才有方向。', '模糊需求 → 可執行專案', '../m0/'],
    'M1': ['A', '資料工程', 'W2–W3', '資料有缺值、離群值或洩漏，再好的模型也救不回來。', '髒資料 → 可建模資料', '../m1/'],
    'M2-1': ['A', '迴歸', 'W4', '要預測一個數字，就用迴歸；切分與評估的觀念也從這裡開始。', '房價、業績、顧客終身價值預測', '../m2-1/'],
    'M2-2': ['A', '分類', 'W5', '要判斷屬於哪一類，就用分類。混淆矩陣和交叉驗證後面還會一直用到。', '違約、流失、疾病風險分類', '../m2-2/'],
    'M3': ['A', '分群與降維', 'W6', '手上沒有標準答案時，用分群和降維找出資料裡的結構。', '顧客分群、精準行銷（作業一）', '../m3/'],
    'M4': ['B', '集成、異常與關聯', 'W7', '單一模型不夠準、異常又幾乎沒有標籤時，需要換一種做法。', '詐欺偵測、設備異常、商品推薦', '../m4/'],
    'M5': ['B', '深度學習', 'W8–W9', '影像不是表格，很難靠人設計特徵，要讓網路自己學。', '影像分類、醫學影像、糖尿病（作業二）', '../m5/'],
    'M9 前半': ['B', '倫理導論', 'W10', '模型已經會影響個人，要檢查它對誰不準、對誰不公平。', '模型越強，愈要先問「這樣做對嗎」', '../m9/'],
    'M6': ['C', 'NLP 與文字探勘', 'W11', '病歷、交班和問卷多半是文字，要先轉成可以分析的資料。', '客服文字分類、情感分析', '../m6/'],
    'M7': ['C', '生成式 AI 基礎', 'W12', '先懂 token、RAG 和幻覺，到 Dify 才知道每個設定在調什麼。', '用 LLM 生成內容、初步問答系統', '../m7/'],
    'M8': ['C', 'Dify 應用開發', 'W13–W15', '把模型、知識庫和程式組成別人能用的系統，期末專題就在這裡做。', '衛教 Chatbot、長照智能助理', '../m8/'],
    'M9 後半': ['C', '可解釋性與責任', 'W16', '交給別人用之前，要說得出為什麼這樣判斷、出錯誰負責。', '上線前說明「為什麼這樣判斷」', '../m9/#p11'],
    'M10': ['C', 'Vibe Coding', 'W17', '現成平台做不到時，請 AI 幫忙寫程式，把成果放上公開網址。', '把分析成果變成能上線的產品', '../m10/'],
  };
  // [前置, 後續, 傳下去的能力]：依各單元講義第 3 頁「需要先會」，與海報一致
  const E = [
    ['00', 'M0', '課程地圖'], ['M0', 'M1', '專案流程'], ['M1', 'M2-1', '缺值與離群、縮放、資料洩漏'], ['M2-1', 'M2-2', '建模流程與評估'], ['M1', 'M2-2', '資料洩漏'], ['M1', 'M3', '縮放'], ['M0', 'M3', '專案流程'],
    ['M2-2', 'M4', '混淆矩陣與交叉驗證'], ['M1', 'M4', '資料洩漏'], ['M2-2', 'M5', 'Logistic 迴歸與交叉驗證'], ['M4', 'M5', '梯度提升樹'], ['M2-2', 'M9 前半', '混淆矩陣'], ['M5', 'M9 前半', '捷徑學習'],
    ['M1', 'M6', '資料清理與特徵工程'], ['M2-2', 'M6', '分類評估'], ['M6', 'M7', '詞袋與 TF-IDF'], ['M0', 'M7', 'AI 基本概念'], ['M7', 'M8', 'Embedding 與 RAG、提示詞、四條紅線'],
    ['M9 前半', 'M9 後半', '子群體稽核'], ['M5', 'M9 後半', 'CNN（Grad-CAM 要解釋的模型）'], ['M8', 'M10', 'Agent 與工具調用'], ['M9 後半', 'M10', '四條紅線'],
  ];
  (function () {
    let cur = 'M2-2'; const map = h('div', { class: 'cm-map' }), out = h('div', { class: 'cm-out', 'aria-live': 'polite' }), B = {};
    const sv = s('svg', { class: 'cm-lines', 'aria-hidden': 'true' }, map);
    ['A', 'B', 'C'].forEach(p => { const r = h('div', { class: 'cm-nodes' }); Object.entries(N).filter(([, v]) => v[0] === p).forEach(([k, v]) => { const b = h('button', { class: 'cm-node', 'data-k': k, style: { borderColor: PC[p][0] } }, h('b', { style: { color: PC[p][0] } }, k), h('span', null, v[1])); b.onclick = () => { cur = k; draw(); }; B[k] = b; r.append(b); });
      map.append(h('div', { class: 'cm-lane', style: { background: PC[p][1] } }, h('div', { class: 'cm-ph', style: { color: PC[p][0] } }, 'Phase ' + p), r)); });
    function lines() {
      sv.innerHTML = ''; const R = map.getBoundingClientRect(); sv.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
      E.filter(e => e[0] === cur || e[1] === cur).forEach(([a, b]) => { const p = B[a].getBoundingClientRect(), q = B[b].getBoundingClientRect(), col = b === cur ? '#2c67b5' : '#b45309';
        // 同一列走上方弧線；跨列由上邊到下邊
        const same = Math.abs(p.top - q.top) < 8, dn = q.top > p.top, off = b === cur ? -6 : 6;
        const x1 = p.left + p.width / 2 - R.left + off, x2 = q.left + q.width / 2 - R.left + off, y1 = (same ? p.top : dn ? p.bottom : p.top) - R.top, y2 = (same ? q.top : dn ? q.top : q.bottom) - R.top, m = same ? y1 - 18 : (y1 + y2) / 2, d = same || dn ? -1 : 1;
        s('path', { d: `M${x1} ${y1} C${x1} ${m} ${x2} ${m} ${x2} ${y2 + 5 * d}`, fill: 'none', stroke: col, 'stroke-width': 2.2 }, sv);
        s('path', { d: `M${x2} ${y2} l-5 ${8 * d} h10 z`, fill: col }, sv); });
    }
    const list = (t, es, i, col, none) => h('div', { class: 'cm-list', style: { borderColor: col } }, h('b', { style: { color: col } }, t), es.length ? h('ul', null, es.map(e => h('li', null, h('button', { class: 'cm-link', onclick: () => { cur = e[i]; draw(); } }, e[i] + ' ' + N[e[i]][1]), '：' + e[2]))) : h('p', { style: { margin: '4px 0 0', fontSize: '14px' } }, none));
    function draw() {
      const pre = E.filter(e => e[1] === cur), nx = E.filter(e => e[0] === cur), P = new Set(pre.map(e => e[0])), Q = new Set(nx.map(e => e[1])), v = N[cur];
      for (const k in B) { const b = B[k]; b.classList.toggle('sel', k === cur); b.classList.toggle('pre', P.has(k)); b.classList.toggle('nxt', Q.has(k)); b.classList.toggle('dim', k !== cur && !P.has(k) && !Q.has(k)); b.setAttribute('aria-pressed', k === cur); }
      out.innerHTML = '';
      out.append(h('b', { style: { fontSize: '18px' } }, `${cur} ${v[1]}`), h('span', { style: { marginLeft: '8px', fontSize: '14px', color: 'var(--muted)' } }, v[2]), h('p', { style: { margin: '4px 0 2px' } }, h('b', null, '為什麼需要：'), v[3]), h('p', { style: { margin: '0 0 10px' } }, h('b', null, '解決：'), v[4]),
        h('div', { class: 'grid2' }, list('要先會', pre, 0, '#2c67b5', '不需要，這裡是起點。'), list('會用在', nx, 1, '#b45309', cur === 'M10' ? '這是最後一個單元。' : '後面單元的「需要先會」沒有列到它；作業一和你的專題會用到。')),
        h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn primary', href: v[5], style: { textDecoration: 'none' } }, cur === '00' ? '前往學習站首頁 →' : `前往 ${cur.split(' ')[0]} 互動頁 →`)));
      lines();
    }
    $('#w-graph').append(map, h('div', { class: 'legend', style: { margin: '10px 0' } }, h('span', null, h('i', { style: { background: '#2c67b5' } }), '藍＝要先會'), h('span', null, h('i', { style: { background: '#b45309' } }), '橘＝會用在')), out);
    draw(); if (window.ResizeObserver) new ResizeObserver(lines).observe(map); else addEventListener('resize', lines);
  })();

  // ================= P03 評量總覽 =================
  // [代號, 名稱, 占比, 發布, 繳交, 交付物, 顏色]
  const A = [
    ['part', '課堂參與', 10, '—', '整學期', 'Lab 完成度、討論與同儕回饋', '#5d6774'],
    ['task1', 'Task 1 案例研究', 30, 'W4', 'W10 發表', '簡報、流程檔、書面摘要', '#2c67b5'],
    ['hw1', '作業一 顧客分群', 15, 'W6', 'W9 繳交', 'PDF、截圖、流程檔', '#6e3899'],
    ['hw2', '作業二 深度學習分類器', 15, 'W8', 'W12 繳交', 'PDF、截圖、流程檔', '#bf541d'],
    ['plan', '期末專題 構想書', 10, 'W13', 'W14 繳交', '2–3 頁 PDF', '#28722d'],
    ['demo', '期末專題 Demo＋報告', 20, '—', 'W16 Demo、W18 報告', 'App 網址、DSL、報告、Tracing 截圖、模型卡、三個測試個案', '#0e7a84'],
  ];
  (function () {
    const v = get('m00:score', {}); let goal = 80; const out = h('div', { class: 'cm-out', id: 'cm-res', 'aria-live': 'polite' }), inp = {};
    const ok = x => typeof x === 'number' && x >= 0 && x <= 100, f1 = x => (Math.round(x * 10 + 1e-7) / 10).toFixed(1);
    const read = i => i.value.trim() === '' ? null : Number(i.value);
    const bar = h('div', { class: 'cm-bar', role: 'img', 'aria-label': A.map(a => `${a[1]} ${a[2]}%`).join('、') }, A.map(a => h('div', { style: { flex: a[2] + ' 0 0', background: a[6] } }, h('b', null, a[2] + '%'))));
    const rows = A.map(a => { const i = h('input', { type: 'number', min: 0, max: 100, step: 'any', inputmode: 'decimal', placeholder: '未填', 'aria-label': a[1] + '分數', id: 'sc-' + a[0] }); if (ok(v[a[0]])) i.value = v[a[0]]; inp[a[0]] = i;
      i.oninput = () => { const x = read(i); if (ok(x)) v[a[0]] = x; else delete v[a[0]]; Store.set('m00:score', v); draw(); };
      return h('div', { class: 'cm-as' }, h('i', { style: { background: a[6] } }), h('div', { class: 't' }, h('b', null, a[1]), h('span', null, a[5])), h('div', { class: 'd' }, a[3] === '—' ? '' : a[3] + ' 發布 → ', h('b', null, a[4])), h('div', { class: 'p' }, a[2] + '%'), i); });
    const gi = h('input', { type: 'number', min: 0, max: 100, id: 'sc-goal', 'aria-label': '目標總分' }); gi.value = goal; gi.oninput = () => { goal = read(gi); draw(); };
    const clr = h('button', { class: 'btn sm' }, '清除分數'); clr.onclick = () => { A.forEach(a => { inp[a[0]].value = ''; delete v[a[0]]; }); Store.set('m00:score', v); draw(); };
    function draw() {
      out.innerHTML = ''; let bad = false, w = 0, sum = 0;
      A.forEach(a => { const i = inp[a[0]], x = read(i), e = i.validity.badInput || (x !== null && !ok(x)); i.classList.toggle('err', e); if (e) bad = true; else if (x !== null) { w += a[2]; sum += a[2] * x; } });
      const got = sum / 100, left = 100 - w, kp = (k, t) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v' }, t));
      out.append(h('div', { class: 'kpi' }, kp('目前加權總分（未填當 0 分）', got.toFixed(2) + ' / 100'), kp('已填項目占比', w + '%'), kp('已填項目的平均', w ? f1(sum / w) : '—')));
      let t; if (bad) t = '紅框的分數要在 0 到 100 之間，修正前不列入計算。';
      else if (!ok(goal)) t = '目標總分要在 0 到 100 之間。';
      else if (!w) t = '填入已知的分數，就能看到目前總分，以及剩下的項目平均要幾分。';
      else if (!left) t = `六項都填完了，總分 ${got.toFixed(2)}，${sum >= goal * 100 ? '已達到' : '還沒達到'}目標 ${goal} 分。`;
      else { const need = (goal * 100 - sum) / left; t = need <= 0 ? `已經達到目標 ${goal} 分，剩下 ${left}% 的項目仍要繳交。` : need > 100 ? `剩下 ${left}% 就算都拿滿分，總分是 ${(got + left).toFixed(2)}，達不到 ${goal} 分。` : `剩下 ${left}% 的項目平均要 ${(Math.ceil(need * 10 - 1e-7) / 10).toFixed(1)} 分，總分才會到 ${goal} 分。`; }
      out.append(h('p', { id: 'cm-msg', style: { margin: '10px 0 0' } }, t));
    }
    $('#w-score').append(bar, h('div', { class: 'cm-tbl' }, rows), h('div', { class: 'row', style: { margin: '12px 0' } }, h('label', { class: 'ctl' }, '目標總分', gi), clr), out); draw();
  })();

  // ================= P04 第一週檢核 =================
  const CK = [
    ['pc', '帶筆電來上課', '建議記憶體 8GB 以上。深度學習那兩週比較吃資源，但一般筆電也能跑完，可以把 Epoch 調小。', '第 1 週帶來'],
    ['ais', '試裝 RapidMiner AI Studio', '用學校 email 申請學生版授權。裝不起來也沒關係，第 1 週課堂會協助。', '第 1 週前', '../ais/#p05', '安裝步驟'],
    ['disk', '確認磁碟空間', 'AI Studio 和課程檔案約需 5GB；之後要裝 Ollama 本機模型，再留 10GB。', '第 1 週前'],
    ['topic', '想一個你在意的問題', '這是整學期的主線題目。還沒想到也可以，第 1 週會發選題示例一起討論。', '第 1 週課堂討論', '../m0/#p11', '選題健檢'],
    ['key', '準備 Google 帳號', '之後在 Dify 會用它申請 Gemini 的 API 金鑰。免費額度常調整，以官網為準。', 'W12 前'],
  ];
  (function () {
    const d = get('m00:first', {}), sum = h('p', { id: 'cm-cks', 'aria-live': 'polite', style: { margin: '10px 0 0', fontWeight: 600 } });
    const draw = () => { const n = CK.filter(c => d[c[0]]).length, need = CK.slice(0, 4).filter(c => !d[c[0]]); sum.textContent = `完成 ${n} / ${CK.length}。` + (need.length ? `第 1 週還要處理：${need.map(c => c[1]).join('、')}。` : d.key ? '都準備好了。' : '第 1 週的項目都好了，Google 帳號 W12 前準備即可。'); };
    $('#w-first').append(...CK.map(c => { const i = h('input', { type: 'checkbox', id: 'ck-' + c[0] }); i.checked = !!d[c[0]]; i.onchange = () => { d[c[0]] = i.checked; Store.set('m00:first', d); draw(); };
      return h('div', { class: 'cm-ck' }, i, h('div', null, h('label', { for: 'ck-' + c[0] }, h('b', null, c[1])), ' ', h('span', { class: 'tag ' + (c[0] === 'key' ? 'gray' : 'amber') }, c[3]), h('p', null, c[2], c[4] ? h('span', null, ' ', h('a', { href: c[4] }, c[5])) : ''))); }), sum); draw();
  })();

  // Each prompt uses the same keyboard-accessible choice and explanation controls.
  function explore(id,items) {
    const panel=$('#w-'+id);
    const choices=h('div',{class:'cm-tabs',role:'group','aria-label':panel.previousElementSibling.textContent});
    const detail=h('div',{class:'cm-answer','aria-live':'polite'});
    const buttons=items.map(([label],i)=>h('button',{type:'button',onclick:()=>select(i)},label));
    function select(i) {
      const [,title,description,href,action]=items[i];
      buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
      detail.replaceChildren(h('b',null,title),h('p',null,description));
      if(href) detail.append(h('a',{href},action+' →'));
    }
    choices.append(...buttons);
    panel.append(choices,detail);
    select(0);
  }
  explore('purpose',[
    ['跟誰比？','先找一個基準','假設 100 人中有 95 人不會再入院。只要一律預測「不會」，準確率就有 95%，卻漏掉全部 5 位再入院者。','../m2-2/','複習分類指標'],
    ['換一家醫院呢？','先看測試資料來自哪裡','若模型只在原院測試，請團隊拿另一家醫院的資料驗證，再分群檢查哪些人更容易被漏掉。','../m9/#p09','練習子群體稽核'],
    ['誰會用？','把分數放進實際工作流程','舉例來說，列出高風險名單後，哪位同仁會覆核？如果資料不足，系統要怎麼提示？','#project','把問題寫成專題']
  ]);
  explore('phases',[
    ['A　資料科學基礎','第 1–6 週　從資料建立基準模型','選題後，先清理資料，再練習迴歸、分類與分群。第 6 週發布作業一，第 9 週繳交。','../m1/','看資料工程'],
    ['B　進階模型','第 7–10 週　比較模型與檢查偏誤','練習集成模型、異常偵測與深度學習。第 10 週發表案例研究，課堂也會討論偏誤與公平性。','../m5/','看深度學習'],
    ['C　生成式 AI','第 11–17 週　製作決策支援系統','從文字探勘與語言模型開始，使用 Dify 建立有來源的回答。第 16 週展示專題，第 17 週自學，第 18 週交期末報告。','../m8/','看 Dify 應用開發']
  ]);
  explore('project',[
    ['預測需求','哪些個案需要優先關注？','用初次評估時已有的欄位預測未來需求。說明漏掉高需求個案的代價，再選指標與基準模型比較。','../m0/#p10','界定專案'],
    ['比較模型','換成深度學習，結果有改善嗎？','用相同資料切分和指標比較兩個模型。記下差距，從資料量與資料型態解釋結果。','#compare-link','看講義實例'],
    ['提供建議','第一線人員下一步能做什麼？','讓助理查找相關指引，回答時列出依據。遇到資料不足或重要決定時，交給專業人員確認。','../m8/#p11','看長照試算流程']
  ]);
  explore('tools',[
    ['AI Studio','第 1 週起，建立資料分析流程','使用學校信箱申請學生版。先試著開啟課程資料，再練習清理資料與評估模型。','../ais/','安裝與操作'],
    ['Dify','第 13 週起，建立 AI 應用','串接知識庫、語言模型與工具，逐步測試 Chatbot 和工作流程。','../dify/','看實作手冊'],
    ['Ollama','第 12 週，在電腦上執行語言模型','依課堂指示安裝本機模型，避開名稱含有 -cloud 的版本。','../m7/','看生成式 AI'],
    ['Hugging Face','第 12 週，查找模型和資料集','先讀模型卡，確認模型用途、授權與適用限制。'],
    ['Anaconda','選讀，管理 Python 環境','想用 Python 重做分析時再準備，這項工具不計分。'],
    ['n8n','第 13 週起選讀，串接自動化流程','需要排程或連接外部系統時，可以用 n8n 呼叫 Dify。','../n8n/','看 n8n 教材']
  ]);
  explore('rubric',[
    ['概念 20%','概念理解','說明方法怎麼運作，以及為什麼適合這個問題。'],
    ['實作 25%','實作能力','讓同學用同一份資料重跑 AI Studio 或 Dify 流程，確認能得到相同結果。'],
    ['評估 20%','資料分析與模型評估','說明資料如何清理、選用指標的理由，以及結果和基準模型差多少。'],
    ['執行 20%','專案執行與批判思考','記錄改動、分析錯誤，檢查不同群體的表現。'],
    ['表達 15%','溝通與表達','用圖表說明發現和限制，並提供同學具體的回饋。']
  ]);
  explore('materials',[
    ['每週學習','13 份正課講義與互動站','上課前先讀本週講義，課後到演算法實驗室逐步檢查計算過程。','../lab/','開啟 86 個實驗'],
    ['找範例','三份補充教材','依需求選 AI Studio、Dify 或 n8n，先看和專題最接近的範例。','#tools','從工具找教材'],
    ['動手改','流程檔與範例資料','先重跑課堂示範，再修改流程檔、Dify 範例或長照知識庫素材。','../#downloads','前往教材下載']
  ]);
  explore('ethics',[
    ['實習紀錄','可以直接拿實習紀錄做專題嗎？','課程禁止使用實習或工作取得的個案紀錄。改用公開資料集或模擬個案，並在報告中註明。'],
    ['輸出限制','助理給出醫療相關建議時要提醒什麼？','標明「僅供參考，最終應由專業人員判斷」。遇到高風險徵象時，提醒使用者聯絡醫事人員。'],
    ['API 金鑰','交出流程之前要檢查什麼？','確認提示詞、截圖和報告都沒有金鑰。使用自己的金鑰，不與組員共用。'],
    ['AI 使用揭露','怎麼在報告裡交代 AI 的角色？','列出使用的工具、負責的工作和驗證方式。例如請 AI 產生測試資料，再逐筆和標準答案比對。','../m9/#p19','檢查發表清單']
  ]);
  explore('compare',[
    ['Logistic 迴歸','訓練 77.6%　驗證 77.2%','講義第 35 頁使用 768 筆糖尿病資料。試著比較其他模型在沒看過的資料上表現如何。'],
    ['小網路','訓練 79.6%　驗證 76.4%','10 個神經元的小網路與迴歸模型，驗證準確率只差 0.8 個百分點，無法據此斷定誰較好。'],
    ['中網路','訓練 94.9%　驗證 74.1%','兩層各 50 個神經元。訓練和驗證準確率差了 20.8 個百分點。'],
    ['大網路','訓練 100%　驗證 70.2%','四層各 200 個神經元。訓練資料全對，驗證表現卻最低，這是過擬合的警訊。','../m5/','複習過擬合']
  ]);
})();
