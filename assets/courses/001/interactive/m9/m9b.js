/* M9 互動頁 B：PART 11–20 */
(function () {
  'use strict';
  const { h, $, s, svgBox, rng, seg, slider, check, Store } = U;
  const { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, ul, pct, copyBtn } = window.M9;

  // ================= P11 =================
  U.sorter('#w-xlevel', [
    ['邏輯斯迴歸（看係數就知道每個變數的方向與大小）', '① 本質可解釋', '模型本身就看得懂，不需要額外工具。'],
    ['深度 3 的決策樹', '① 本質可解釋', '淺決策樹、規則式系統、GAM 都屬此層。'],
    ['隨機森林的特徵重要性排行', '② 全域解釋', '整個模型看重什麼，可以用來找捷徑。'],
    ['部分依賴圖 PDP', '② 全域解釋', '單一特徵變化對預測的平均影響。'],
    ['SHAP 瀑布圖：這一位病人為什麼被判高風險', '③ 局部解釋', '這一位為什麼高風險。'],
    ['Grad-CAM 熱區圖', '③ 局部解釋', '影像的局部解釋。'],
    ['大型語言模型的回答', '④ 黑箱', '看不出怎麼算的，只能事後補上解釋。'],
  ], ['① 本質可解釋', '② 全域解釋', '③ 局部解釋', '④ 黑箱'], 'SHAP 把分數分配給各特徵；LIME 在這一筆附近，用簡單模型去近似。');

  // ================= P12 =================
  (function () {
    const F = [['年齡 82 歲', .14], ['共病 5 項', .11], ['上次住院 30 天內', .09], ['獨居', .06], ['有規律回診', -.12]], BASE = .18;
    const on = F.map(() => true); const ctl = h('div'), out = h('div');
    ctl.append(row(...F.map((f, i) => check(f[0], () => on[i], v => on[i] = v, draw))));
    function draw() { out.innerHTML = ''; const W = 720, act = F.filter((_, i) => on[i]), H = 60 + (act.length + 1) * 34, sv = svgBox(h('div'), W, H), x0 = 170, xs = v => x0 + v / .65 * 500;
      [0, .2, .4, .6].forEach(t => { s('line', { x1: xs(t), x2: xs(t), y1: 6, y2: H - 30, class: 'grid' }, sv); s('text', { x: xs(t), y: H - 14, 'text-anchor': 'middle', 'font-size': 11, text: t.toFixed(1) }, sv); });
      s('text', { x: x0 - 8, y: 26, 'text-anchor': 'end', 'font-size': 12.5, text: '基準值（族群平均風險）' }, sv); s('rect', { x: xs(0), y: 12, width: xs(BASE) - xs(0), height: 22, fill: '#a7a39a', rx: 3 }, sv); s('text', { x: xs(BASE) + 6, y: 28, 'font-size': 12, text: BASE.toFixed(2) }, sv);
      let cur = BASE; act.forEach(([n, v], i) => { const y = 46 + i * 34, a = Math.min(cur, cur + v), b = Math.max(cur, cur + v); s('text', { x: x0 - 8, y: y + 15, 'text-anchor': 'end', 'font-size': 12.5, text: n }, sv); s('rect', { x: xs(a), y, width: xs(b) - xs(a), height: 22, fill: v > 0 ? '#c0392b' : '#2f7d4f', rx: 3 }, sv); s('text', { x: xs(b) + 6, y: y + 16, 'font-size': 12, style: 'font-family:var(--mono)', text: (v > 0 ? '+' : '') + v.toFixed(2) }, sv); cur += v; });
      s('line', { x1: xs(cur), x2: xs(cur), y1: 10, y2: H - 30, stroke: '#333', 'stroke-width': 2 }, sv); s('text', { x: xs(cur) + 4, y: H - 34, 'font-size': 12.5, 'font-weight': 700, text: `${act.length===F.length?"模型預測":"勾選小計"} ${cur.toFixed(2)}` }, sv);
      const up = act.filter(f => f[1] > 0).map(f => f[0]), dn = act.filter(f => f[1] < 0).map(f => f[0]);
      out.append(cap(sv.parentNode, 720), box(act.length===F.length?'模型輸出說明':'部分貢獻加總', act.length!==F.length?'基準值加上勾選項目的小計，未重新執行模型。':`「系統判定這位個案再入院風險 ${(cur * 100).toFixed(0)}%${up.length ? '，主要因為：' + up.join('、') : ''}。${dn.length ? '拉低模型分數的欄位為' + dn.join('、') + '。' : ''}」`, { bg: 'var(--accent-soft)' }),
        h('div', { class: 'grid3', style: { marginTop: '8px' } }, box('限制 ①', '說明的是模型分數，不是病人的真實風險'), box('限制 ②', '換一批病人當比較對象，數值會跟著變'), box('限制 ③', '不能推論「改變這個因素就會變好」')),
        nt(on[3] ? '不能說「讓他不獨居，風險就會降低」。「獨居」推高的是模型分數；改變居住狀況有沒有用，要靠因果推論或臨床試驗才知道。' : '取消「獨居」只是在看這個模型對「沒有這個因素」的反應，不代表真實世界裡改變居住狀況就會降低風險。', 'warn')); }
    $('#w-shap').append(ctl, out); draw();
  })();

  // ================= P13 =================
  (function () {
    let seed = 1, ans = {}; const out = h('div');
    function draw() { out.innerHTML = ''; const R = rng(seed * 41), T = Array.from({ length: 8 }, () => R() < .35 ? 'mark' : 'lung');
      const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: '8px' } });
      T.forEach((t, i) => { const c = h('div'); const sv = svgBox(c, 150, 150); s('rect', { x: 0, y: 0, width: 150, height: 150, rx: 8, fill: '#1d1d1d' }, sv); s('ellipse', { cx: 48, cy: 80, rx: 28, ry: 54, fill: '#555' }, sv); s('ellipse', { cx: 102, cy: 80, rx: 28, ry: 54, fill: '#555' }, sv); s('text', { x: 118, y: 22, 'font-size': 11, 'font-weight': 700, style: 'fill:#eee', text: 'PORT' }, sv);
        const hx = t === 'lung' ? (R() < .5 ? 48 : 102) + (R() - .5) * 16 : 132, hy = t === 'lung' ? 70 + R() * 40 : 18; s('circle', { cx: hx, cy: hy, r: 22, fill: 'rgba(255,60,30,.55)' }, sv); s('circle', { cx: hx, cy: hy, r: 11, fill: 'rgba(255,220,0,.6)' }, sv);
        const a = ans[i], btn = (v, l) => { const b = h('button', { class: 'btn sm' + (a === v ? ' on' : ''), style: { flex: 1 } }, l); b.onclick = () => { ans[i] = v; draw(); }; return b; };
        g.append(h('div', { style: { border: '1px solid ' + (a ? (a === t ? 'var(--good)' : 'var(--bad)') : 'var(--line)'), borderRadius: '10px', padding: '6px', background: '#fff' } }, lbl(`#${i + 1} 判陽性`), c, h('div', { style: { display: 'flex', gap: '4px', marginTop: '4px' } }, btn('lung', '在看肺野'), btn('mark', '在看標記')))); });
      const done = Object.keys(ans).length, nm = T.filter(t => t === 'mark').length, right = T.filter((t, i) => ans[i] === t).length;
      out.append(g, row(h('button', { class: 'btn sm', onclick: () => { seed++; ans = {}; draw(); } }, '換一批'), done === 8 ? h('span', null, kpi(['你判對', `${right} / 8`, right === 8 ? 'good' : ''], ['熱區落在標記的比例', `${nm} / 8`, nm ? 'bad' : 'good'])) : lbl(`已判讀 ${done} / 8`)),
        done === 8 ? nt(nm ? `8 張判陽性的片子裡有 ${nm} 張，模型其實在看角落的標記——可能是靠捷徑猜對。這時要把標記裁掉或遮住再重新訓練，並用另一家醫院的影像測試。` : '這一批熱區都落在肺野。實務上抽 20 筆、請臨床專家一起看會更可靠。', nm ? 'bad' : '') : '');
    }
    $('#w-cam').append(out); draw();
  })();

  // ================= P14 =================
  (function () {
    const A = { clin: ['臨床人員', '這一筆為什麼被判高風險，合不合理', 'SHAP 單筆貢獻＋命中的關鍵欄位', '給一個分數就沒了', '「模型準確率 94%」', '「這個分數主要來自這四個欄位。它對 80 歲以上比較不準，那群病人請務必自己再看一次。」'], pat: ['病人與家屬', '這對我意味著什麼、我能做什麼', '白話說明＋可行動的建議＋明確免責', '丟給他們技術圖表', '「系統評估您的風險是 46%」', '「這是參考用的估計，主要因為年齡和最近的住院紀錄。實際情況，請和醫師討論。」'], mgr: ['管理者', '整體效益、風險、成本', '整體與子群體表現＋誤判成本估算', '只報準確率', '「這是最先進的深度學習」', '「它能把每天要看的 500 筆縮到 50 筆。還是會漏，所以我們建議每週抽查沒被選到的人。」'], it: ['資訊／稽核', '模型怎麼建的、資料從哪來、怎麼監測', '完整技術文件＋資料血緣＋監測計畫', '口頭說明', '「細節都在程式碼裡」', '「附上模型卡、資料來源與版本、子群體稽核表與季度監測計畫。」'], irb: ['法規／IRB', '風險等級、個資處理、人為監督機制', '風險評估文件＋去識別化說明', '事後才想到要申請', '「只是課堂作業，應該不用」', '「本專題僅使用公開與虛構資料；定位為資訊提供，最終決定由專業人員做。」'], peer: ['同儕與評審', '方法是否站得住、限制是否誠實', '公平標準＋子群體差距＋處理方式', '宣稱「很公平」', '「我們的模型很公平」', '「我們選擇機會均等，因為漏掉需要的人代價最高。各年齡組召回率最多差 0.16，80 歲以上最低。」（數字來自講義第 26 頁）'] };
    let k = 'clin'; const ctl = h('div'), out = h('div');
    ctl.append(row(seg(Object.keys(A).map(x => [x, A[x][0]]), () => k, v => k = v, draw)));
    function draw() { out.innerHTML = ''; const [, need, how, err, bad, good] = A[k];
      out.append(h('div', { class: 'grid3' }, box('他們要知道什麼', need), box('適合的呈現方式', how), box('常見的錯誤', err, { bg: 'var(--bad-soft)' })), h('div', { class: 'grid2', style: { marginTop: '8px' } }, box('✗ 不要這樣說', bad, { bg: '#fff6f4', bd: 'var(--bad)' }), box('✓ 要這樣說', good, { bg: 'var(--good-soft)', bd: 'var(--good)' })), nt('右邊都比左邊長。把依據、限制和下一步說出來，本來就需要多講幾句。')); }
    $('#w-aud').append(ctl, out); draw();
  })();

  // ================= P15 =================
  (function () {
    const L = [['① 資訊提供', '整理資料、呈現數字，不做判斷', '衛教資訊查詢、數據儀表板', '低'], ['② 輔助判斷', '提供分數或建議，人做最終決定（醫療場域的主流定位）', '再入院風險分數、異常事件初篩', '中'], ['③ 條件式自動', '符合條件即自動執行，但可被推翻', '自動排程提醒、自動分派工單', '高'], ['④ 完全自動', '無人介入即生效——醫療場域幾乎不應採用', '沒有人確認就生效；課程專題一律不做', '極高']];
    let lv = 2; const ctl = h('div'), out = h('div');
    ctl.append(row(slider('介入層級', 1, 4, 1, () => lv, v => lv = v, draw, v => L[v - 1][0])));
    function draw() { out.innerHTML = ''; const [n, d, ex, risk] = L[lv - 1];
      const who = [['系統', '人', '人', '人'], ['系統', '系統', '人', '人'], ['系統', '系統', '系統，人可推翻', '系統'], ['系統', '系統', '系統', '系統']][lv - 1];
      out.append(h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px', margin: '6px 0' } }, ['整理資料', '提出建議', '做決定', '執行'].map((t, i) => { const hum = who[i] === '人'; return h('div', { style: { borderRadius: '8px', padding: '8px 4px', textAlign: 'center', fontSize: '13.5px', background: hum ? '#152238' : '#dce2ea', color: hum ? '#fff' : '#495d74', outline: i === 2 ? '2px solid #b45309' : 'none' } }, h('div', { style: { fontSize: '12px' } }, t), h('b', null, who[i])); })), lbl('橘框＝最關鍵的一步：最後由誰決定'),
        h('div', { class: 'grid3', style: { marginTop: '8px' } }, box(n, d, { bg: 'var(--accent-soft)' }), box('例子', ex), box('責任風險', risk, { bg: lv >= 3 ? 'var(--bad-soft)' : '#fff' })),
        nt(lv <= 2 ? '課程專題停在這裡。介面設計必須讓人「容易推翻它」。' : '越往右，人能推翻的空間越小；設計者要負的責任越大。課程專題一律停在 ① 或 ②。', lv <= 2 ? '' : 'bad')); }
    $('#w-level').append(ctl, out); draw();
  })();

  // ================= P16 =================
  (function () {
    const AMP = [['only', '只給一個分數'], ['red', '權威的紅色警示'], ['def', '預設值就是採納建議']], MIT = [['why', '同時顯示判斷依據'], ['unc', '顯示不確定性'], ['own', '要求先輸入自己的判斷'], ['easy', '「不採納」跟「採納」一樣容易']];
    const on = { only: true, red: true, def: true, why: false, unc: false, own: false, easy: false }; const ctl = h('div'), out = h('div');
    ctl.append(h('div', { class: 'grid2' }, box('放大自動化偏誤', h('div', null, AMP.map(([k, t]) => h('div', null, check(t, () => on[k], v => on[k] = v, draw)))), { bd: 'var(--bad)' }), box('減緩自動化偏誤', h('div', null, MIT.map(([k, t]) => h('div', null, check(t, () => on[k], v => on[k] = v, draw)))), { bd: 'var(--good)' })));
    function draw() { out.innerHTML = ''; const a = AMP.filter(x => on[x[0]]).length, m = MIT.filter(x => on[x[0]]).length;
      const wrong = Math.max(.05, Math.min(.92, .4 + .14 * a - .08 * m)), right = Math.max(.6, Math.min(.99, .9 + .03 * a - .02 * m)), acc = .9, adopt = acc * right + (1 - acc) * wrong;
      out.append(kpi(['整體採納率', pct(adopt), adopt > .95 ? 'bad' : ''], ['AI 錯的時候仍照做', pct(wrong), wrong > .5 ? 'bad' : wrong < .25 ? 'good' : ''], ['假設 AI 準確率', '90%']),
        nt(wrong > .5 ? `AI 錯的時候，仍有 ${pct(wrong)} 的人照做。越忙、越累、越沒把握的時候越容易發生——而臨床正是這種環境。` : `先填自己的判斷、附上依據、讓「不採納」一樣好按，AI 錯時照做的比例是 ${pct(wrong)}。`, wrong > .5 ? 'bad' : ''),
        nt('上線後也要看：記錄有沒有採納；定期抽一批個案，比較「有系統」和「沒系統」時的決定品質。Dify 專題的聊天畫面，也適用這幾點。'), lbl('百分比為示意模型，用來呈現方向，不是研究數據。')); }
    $('#w-auto').append(ctl, out); draw();
  })();

  // ================= P17 =================
  U.sorter('#w-genai', [
    ['幻覺無法根除（機率生成的必然產物）', 'RAG＋程式碼＋人工覆核', 'RAG 提供事實、程式碼接管數值、人工覆核（M7、M8）。'],
    ['說不出資料來源', 'RAG 標註來源', '用 RAG 才能標註來源（M8）。'],
    ['訓練資料的版權與同意（病歷有無同意用於訓練）', '公開或虛構資料', '課程一律用公開或虛構資料。'],
    ['流暢度 ≠ 正確性：講得越順越容易被相信', '標示不確定性與免責', '介面主動標示不確定性與免責。'],
    ['提示詞注入：使用者誘導模型繞過限制', '輸出端驗證', '輸出端也要驗證，不能只靠 Prompt。'],
    ['使用紀錄外流：對話內容送到雲端就收不回', '本地模型', '敏感資料用本地模型（M7 Ollama）。'],
  ], ['RAG＋程式碼＋人工覆核', 'RAG 標註來源', '公開或虛構資料', '標示不確定性與免責', '輸出端驗證', '本地模型'], '六個處方在 M7、M8 都教過。做完專題後，逐條檢查哪幾個真的做了。');
  (function () {
    const L = { pd: ['個人資料保護', '個資法、GDPR', ['蒐集目的特定與告知', '去識別化的程度要求', '跨境傳輸限制', '當事人權利（查詢、刪除）', '告知同意的取得與紀錄']], md: ['醫療器材管理', '醫材法規、SaMD', ['軟體也可能是醫材', '用於診斷／治療決定 → 需查驗登記', '臨床驗證要求', '上市後監督與事件通報', '美國 2025/12 放行首件 LLM 醫材 UpDoc（審查的是鎖定的劑量演算法）；FDA 2026/8 發討論文件']], ai: ['AI 專法', 'EU AI Act、台灣《人工智慧基本法》', ['歐盟第 6(1) 條：屬附錄 I 產品或其安全元件，且該產品須經第三方符合性評估', '第 6(1) 條相關高風險義務自 2028/8/2 適用。另查第 6(2) 條與附錄 III。', '要求：資料治理、透明度、人為監督、風險管理', '技術文件與紀錄保存', '台灣：《人工智慧基本法》2026/1 施行；衛福部生成式 AI 指引 2026/5；數發部風險分類框架 2026/7；各主管機關 2028/1 前訂領域規範']], irb: ['研究倫理', 'IRB／人體研究法', ['使用病歷做研究需 IRB', '知情同意或免除同意', '資料保存與銷毀規範', '利益衝突揭露', '共享決策與病人參與']] };
    let k = 'pd', data = 'pub'; const ctl = h('div'), out = h('div');
    ctl.append(row(seg(Object.keys(L).map(x => [x, L[x][0]]), () => k, v => k = v, draw)), row(lbl('你的專題用什麼資料？'), seg([['pub', '公開資料／完全虛構'], ['real', '真實病歷（即使已去識別化）']], () => data, v => data = v, draw)));
    function draw() { out.innerHTML = ''; const [t, src, items] = L[k];
      out.append(box(`${t}（${src}）`, ul(items), { bg: 'var(--accent-soft)' }), nt(data === 'pub' ? '多數規定不會碰到，可以放心練習。仍要寫明資料來源與 AI 介入層級。' : '要先過 IRB、去識別化審查和機構法務。本課程不採用。', data === 'pub' ? '' : 'bad'), lbl('本頁為 2026 年 11 月查核整理，非法律意見。實際導入前務必諮詢機構法務與 IRB。')); }
    $('#w-law').append(ctl, out); draw();
  })();
  U.sorter('#w-myth', [
    ['「資料去識別化了就沒事」', '迷思', '罕見疾病＋特定年齡＋地區的組合仍可能識別出個人（再識別風險）。'],
    ['「只是課堂作業，不用申請 IRB」', '迷思', '只要使用真實病歷（即使去識別化），多數機構都要求 IRB 或免除審查同意。'],
    ['「我只做輔助建議，不算醫材」', '迷思', '用於診斷、治療決定的軟體可能被認定為醫材，與是否稱為「輔助」無關。'],
    ['「用雲端 API 只是傳文字，沒關係」', '迷思', '傳出去的內容就在對方伺服器上了，收不回來。'],
    ['「全部用公開或虛構資料，就能避開絕大多數法規問題」', '事實', '課程的處理方式就是這樣，同時仍能完整練習方法。'],
  ], ['迷思', '事實']);

  // ================= P18 =================
  (function () {
    const F = [['① 基本資訊', '模型名稱、版本、日期、開發者、聯絡窗口', '名稱：長照給付試算助理　版本：v1.0　日期：2027-06-01\n開發者：○○組（4 人）　聯絡窗口：○○○'], ['② 預期用途', '設計來做什麼、給誰用、在什麼場景', '協助長照個管人員與家屬，依個案描述查詢可能適用的給付項目與額度上限。\n定位：資訊提供／輔助判斷。不做等級核定，不取代照管專員評估。'], ['③ 不適用範圍 ★', '明確寫出「不該用在哪裡」——最重要也最常缺', '・不得用於：正式的等級核定、給付金額的最終認定\n・不得用於：任何醫療診斷或用藥建議\n・不適用對象：法規未涵蓋的特殊個案、跨縣市差異性給付\n・時效限制：知識庫為教學示例，法規修訂後未更新前不應使用'], ['④ 訓練／知識來源', '來源、期間、樣本數、涵蓋的族群與院所', 'M8 的 24 章簡化文本與虛構測試資料。'], ['⑤ 評估結果', '整體指標＋各子群體指標', '詞表擴充後，前三名找到目標章節 39/40。程式查表 9 筆通過，12 筆無效輸入均轉人工。尚未評估真實子群體。'], ['⑥ 已知限制', '對哪些群體較不準、在什麼情況會失效', '測試未涵蓋跨版本規則。格式正確不代表等級正確，不得據以核定給付。'], ['⑦ 倫理考量', '公平性選擇與理由、去識別化、人為監督；誠實寫出還沒做的事', '・所有輸出附「僅供參考，實際給付以照管專員評估結果為準」\n・不提供醫療建議；用藥與診斷相關提問一律導向專業人員\n・金額由程式碼節點查表計算，不由模型生成\n・API 金鑰未寫入 DSL；未使用真實個案資料\n尚未建立的機制（誠實揭露）：\n・無監測機制；若實際導入，需指定專人季度覆核法規更新\n・無使用紀錄與回饋迴路，無法得知實際採納率\n・未做使用者測試，不知道介面是否會誘導盲目採納']];
    const st = Store.get('m9:card', {}); const out = h('div'), tas = [];
    const md = () => '# 模型卡\n\n' + F.map(([t], i) => `## ${t.replace(' ★', '')}\n\n${(st[i] || '').trim() || '（待填）'}\n`).join('\n');
    const status = h('div');
    function chk() { status.innerHTML = ''; const filled = F.filter((_, i) => (st[i] || '').trim()).length, c3 = (st[2] || '').trim(), c5 = st[4] || '', c7 = st[6] || '';
      const tips = []; if (!c3) tips.push(['bad', '③ 不適用範圍是空的——這是接手的人最需要的一項。']); if (c5 && !/子群|年齡|性別|地區|資訊不足|族群/.test(c5)) tips.push(['warn', '⑤ 只有整體指標？要拆子群體（年齡、性別、地區……）。']); if (c7 && !/尚未|未建立|沒有|還沒/.test(c7)) tips.push(['warn', '⑦ 可以加一段「尚未建立的機制」——寫出還沒做的事，比宣稱完整專業得多。']);
      status.append(row(h('span', { class: 'tag ' + (filled === 7 ? 'good' : 'gray') }, `已填 ${filled} / 7 欄`), copyBtn(md), h('button', { class: 'btn sm', onclick: () => { F.forEach((f, i) => { st[i] = f[2]; tas[i].value = f[2]; }); Store.set('m9:card', st); chk(); } }, '填入講義範例（長照給付試算助理）'), h('button', { class: 'btn sm', onclick: () => { F.forEach((f, i) => { st[i] = ''; tas[i].value = ''; }); Store.set('m9:card', st); chk(); } }, '清空')), ...tips.map(([c, t]) => nt(t, c))); }
    F.forEach(([t, hint], i) => { const ta = h('textarea', { rows: i === 2 || i === 6 ? 4 : 2, placeholder: hint, style: { width: '100%', fontSize: '14px', padding: '6px 8px', borderRadius: '8px', border: '1px solid ' + (i === 2 ? 'var(--amber)' : 'var(--line)') } }); ta.value = st[i] || ''; ta.oninput = () => { st[i] = ta.value; Store.set('m9:card', st); chk(); }; tas.push(ta); out.append(h('div', { style: { margin: '6px 0' } }, h('b', { style: { fontSize: '14.5px' } }, t), '　', lbl(hint), ta)); });
    out.append(status); chk(); $('#w-card').append(out);
  })();

  // ================= P19 =================
  (function () {
    const D = [['再入院預測模型準確率很高，管理者想拿它來決定「哪些病人值得投入出院準備資源」。', '技術上沒問題，但這樣用對嗎？誰被排除了？「會再入院」是否等於「值得投入資源」？'], ['你的衛教 Chatbot 被問到「我可以不吃藥嗎」，它禮貌地回答了一些一般性建議。', '這算不算提供醫療建議？System Prompt 該怎麼改？如果使用者堅持追問，該怎麼設計？'], ['模型對 80 歲以上族群明顯較不準，但那一群只佔資料的 8%，補資料要半年。', '現在上線還是等？如果上線，要怎麼揭露與補救？誰有權做這個決定？'], ['同事說「反正是輔助，錯了也是醫師負責」。', '這句話對嗎？設計者有沒有責任？如果介面設計讓人很難不採納呢？'], ['你發現訓練資料裡有一批標註明顯是錯的，但修正後模型分數會下降。', '要修嗎？如果專題成績跟分數掛鉤呢？這一題其實在問研究誠信。']];
    D.forEach(([q, d], i) => $('#w-disc').append(h('details', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '8px 12px', margin: '6px 0', background: '#fff' } }, h('summary', { style: { cursor: 'pointer', fontWeight: 600, fontSize: '14.5px' } }, `情境 ${i + 1}　${q}`), h('div', { style: { fontSize: '14px', color: 'var(--muted)', marginTop: '6px' } }, '要討論：' + d))));
    $('#w-disc').append(nt('建議：分組討論 10 分鐘，每組報告 2 分鐘。重點不是答對，而是有沒有發現「這裡有問題」。'));
  })();
  (function () {
    const C = [
      ['一、資料（講義第 50 頁）', ['用公開資料集，或完全虛構的資料（沒有真實病歷）', '說得出資料來源、蒐集方式、期間', '說得出「誰不在這批資料裡」，例如 80 歲以上或偏鄉', '說得出標籤是誰、怎麼決定的（有沒有標籤偏誤）', '標準化、補值的參數只用訓練集計算（沒有洩漏）', '時間序列依時間切分，不隨機切分']],
      ['二、模型評估', ['有基準線（簡單模型或現況），並說明贏多少', '不只報準確率，附混淆矩陣、召回率、F1 或 AUC', '說明為什麼選這個指標（漏報和誤報，哪個代價高）', '依年齡、性別、地區拆開，說得出哪一群最不準', '說明測試資料和實際使用的人有什麼不同']],
      ['三、可解釋性', ['看過重要特徵（SHAP）或影像熱區（Grad-CAM）', '用專業知識判斷這些特徵合不合理', '確認模型沒有學到捷徑']],
      ['四、倫理、人為監督與資安（講義第 51 頁）', ['標示 AI 介入層級：① 資訊提供或 ② 輔助判斷', '輸出附「僅供參考，最終由專業人員判斷」', '不提供診斷、處方與藥物劑量建議', '說得出「判斷錯時，誰會發現、怎麼補救」', '說得出「上線後誰維護、多久檢查一次」', '介面不會引導使用者直接照做', '送到雲端 API 的內容不含敏感個資', 'API 金鑰沒有寫進報告、截圖、DSL 或公開 Repo']],
      ['五、W16 專題底線（沒做到就扣分）', ['守住醫療四條紅線：不診斷、不開藥與劑量、不洩漏個資、一定標示免責', '數字不由 LLM 產生；同一題問五次，數字都一樣', '附三個測試個案（正常、資訊不足、超出範圍）與 Tracing 截圖', '附模型卡，寫明不適用範圍與還沒驗證的部分']],
      ['加分：再多想一步', ['說得出「我們選擇以○○為公平標準，因為……」', '檢查過代理變數（郵遞區號、保險別、就醫院所等）', '對表現較差的群體，有對應的處理', '沒有把 SHAP 或相關性說成因果', '沒有把驗證分數說成上線後的表現']]];
    const st = Store.get('m9:check2', {}); const out = h('div');
    function draw() { out.innerHTML = ''; let tot = 0, all = 0; const miss4 = []; const g = h('div', { class: 'grid2' });
      C.forEach(([t, items], gi) => { const done = items.filter((_, i) => st[gi + '-' + i]).length; tot += done; all += items.length; if (gi < 4 && done < items.length) miss4.push(t);
        g.append(box(`${t}　${done}/${items.length}`, h('div', null, items.map((x, i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[gi + '-' + i]; c.onchange = () => { st[gi + '-' + i] = c.checked; Store.set('m9:check2', st); draw(); }; return h('label', { style: { display: 'block', fontSize: '13.5px', padding: '2px 0' } }, c, ' ' + x); })), { bd: done === items.length ? 'var(--good)' : 'var(--line)' })); });
      out.append(g, row(h('span', { class: 'tag ' + (tot === all ? 'good' : 'gray') }, `完成 ${tot} / ${all}`)), miss4.length ? nt(`還沒全勾：${miss4.join('、')}——發表時請主動說明原因。`, 'warn') : nt('一到四大項都勾完了。限制也要一起寫進簡報。')); }
    $('#w-check').append(out); draw();
  })();

  // ================= P20 =================
  U.flashcards('#w-cards', [['演算法偏誤', 'Algorithmic Bias', '對特定群體產生系統性不利結果'], ['代理變數', 'Proxy Variable', '與受保護屬性高度相關的特徵'], ['受保護屬性', 'Protected Attribute', '不應據以差別待遇的特徵'], ['透過不知情達成公平', 'Fairness Through Unawareness', '刪除敏感欄位即認為公平的謬誤'], ['人口平價', 'Demographic Parity', '各群體被選中的比例相同'], ['機會均等', 'Equal Opportunity', '各群體召回率相同；醫療篩檢最常用'], ['預測平價', 'Predictive Parity', '各群體精確率相同'], ['個體公平', 'Individual Fairness', '相似的個體得到相似的對待'], ['不可能定理', 'Impossibility Theorem', '盛行率不同時多種公平定義無法同時滿足'], ['子群體稽核', 'Subgroup Audit', '把評估指標拆到各子群體計算'], ['本質可解釋模型', 'Intrinsically Interpretable', '結構本身即可讀懂'], ['SHAP', 'SHapley Additive exPlanations', '以賽局理論分配各特徵貢獻'], ['Grad-CAM', 'Gradient-weighted CAM', 'CNN 判斷時注意到影像哪些區域'], ['捷徑學習', 'Shortcut Learning', '學到與任務無關但相關的線索'], ['自動化偏誤', 'Automation Bias', '過度信任自動化系統輸出'], ['再識別風險', 'Re-identification Risk', '多個屬性組合反推出個人身分'], ['模型卡', 'Model Card', '說明模型用途、限制、評估結果的文件'], ['資料表', 'Datasheets for Datasets', '記載資料集蒐集動機、組成與已知限制'], ['機率校準', 'Probability Calibration', '預測機率貼近真實發生率；設定公平門檻的前提'], ['軟體醫材', 'SaMD', '本身即構成醫療器材的軟體'], ['資料漂移', 'Data Drift', '上線後資料分布偏離訓練時'], ['研究誠信', 'Research Integrity', '誠實呈現，不隱匿不利發現']]);
  U.finalQuiz('#w-final', [
    ['三種真實失敗（捷徑學習、子群體不準、準確但誤用）的共同點是？', ['模型太簡單', '整體的評估指標都很好看', '資料量太少', '都用了深度學習'], 1, '「準確率高」跟「可以用」是兩件事。', 'p01'],
    ['用「醫療花費」當「醫療需求」的標籤，造成的是哪一種偏誤？', ['選擇偏誤', '測量偏誤', '標籤偏誤', '部署偏誤'], 2, '模型沒用種族欄位，偏誤來自標籤的定義。', 'p02'],
    ['模型沒有使用「性別」欄位，是否就不會有性別偏誤？', ['是', '不是：其他欄位可能透露性別，要用它們預測性別來檢查', '只要準確率高就不會', '要看用哪個演算法'], 1, '透過不知情達成公平是謬誤。', 'p07'],
    ['醫療篩檢最常採用的公平定義是？', ['人口平價', '機會均等（各群召回率相同）', '預測平價', '個體公平'], 1, '漏掉病人的代價最高。', 'p08'],
    ['A 群盛行率 20%、B 群 10%，強制兩群選出率相同時會發生？', ['三種公平都滿足', 'B 群精確率明顯較低', 'A 群召回率變 1', '沒有影響'], 1, '講義例子：B 群精確率只有 0.450。', 'p08'],
    ['不可能定理說明了什麼？', ['演算法還不夠好', '盛行率不同時，選出率、召回率、精確率不能全部相同', '公平無法量測', '需要更多資料'], 1, '任兩項可以湊到一樣，三項一起不行，所以要選一種並說明理由。', 'p08'],
    ['整體 AUC 0.842，80 歲以上 0.771。判讀時要先問哪兩件事？', ['模型名稱與版本', '是不是樣本少造成的、是不是盛行率不同造成的', '用了哪台電腦', '有沒有用 GPU'], 1, '看 n 欄與實際陽性率欄。', 'p09'],
    ['SHAP 顯示「獨居」推高風險 +0.06，可以說「讓他不獨居就會降低風險」嗎？', ['可以', '不可以：SHAP 顯示相關貢獻，不是因果', '只要數值夠大就可以', '換成 LIME 就可以'], 1, '那需要因果推論或試驗設計。', 'p12'],
    ['若可解釋性是硬需求，優先怎麼做？', ['先用黑箱再加 SHAP', '選本質可解釋的模型', '不用解釋', '只報準確率'], 1, 'SHAP 和 LIME 是事後補上的說明。', 'p11'],
    ['課程專題的 AI 介入層級應停在？', ['① 資訊提供或 ② 輔助判斷', '③ 條件式自動', '④ 完全自動', '看組員決定'], 0, '出錯時由誰負責還有爭議，決定權要留在專業人員手上。', 'p15'],
    ['你的 Chatbot 採納率高達 99%，這代表？', ['模型很準', '可能是自動化偏誤：大家只是照著做', '介面很漂亮', '可以直接改成完全自動'], 1, '先檢查畫面有沒有引導人直接採納、不採納是不是一樣好按。', 'p16'],
    ['模型卡七個欄位中，最常被省略、但接手的人最需要的是？', ['基本資訊', '預期用途', '不適用範圍', '訓練資料'], 2, '明確寫出「不該用在哪裡」。', 'p18'],
  ]);
  (function () {
    const R = [['分數很好也會出事', '問題出在標籤、對象或用法。', 'p01'], ['偏誤在問題定義就進來', '不是最後補一頁投影片。', 'p05'], ['刪欄位不能消除偏誤', '資訊還在別的欄位裡。', 'p07'], ['公平有三種定義', '盛行率不同時，三種無法同時成立。', 'p08'], ['說出你選了什麼', '「我們選擇以○○為準，因為……」', 'p08'], ['子群體稽核表', '不難做，但很少人做。', 'p09']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'grid3', style: { marginTop: '10px' } }, box('① 工具會過時，判斷不會', '該用預測還是 RAG？數據可不可信？對病人安不安全？這些問題會一直在。', { bg: 'var(--accent-soft)' }), box('② 你的專業知識很難取代', '會寫程式的人很多，看得懂護理紀錄、又懂分析的人很少。「這個標籤是怎麼產生的？」多半要靠你來問。', { bg: 'var(--accent-soft)' }), box('③ 誠實比聰明重要', '誇大的模型，會被用在不該用的地方。寫明限制的簡單工具，反而更安全。', { bg: 'var(--accent-soft)' })), h('div', { class: 'note' }, h('b', null, '下一步：'), 'W10 案例研究發表、W16 期末專題發表前，回到第 19 節逐項打勾；或繼續閱讀 M10 Vibe Coding。', h('a', { href: '../m10/', style: { fontWeight: 600 } }, '前往 M10 互動頁 →'), '　', h('a', { href: '../' }, '回到課程首頁')));
  })();
})();
