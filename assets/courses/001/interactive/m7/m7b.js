/* M7 互動頁 B：PART 09–18 */
(function () {
  'use strict';
  const { h, $, S, C, rng, seg, slider, check, lc, Store } = U;
  const { cap, row, lbl, nt, ttl, kpi, tok, tbl } = window.M7;
  const cell=x=>'"'+String(x??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
  const dl = (name, csv) => { const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const bars = (items, o = {}) => h('div', null, items.map(([n, p, hi, dim]) => h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', margin: '4px 0', opacity: dim ? .35 : 1 } }, h('div', { style: { width: o.lw || '56px', fontWeight: 600, fontSize: '14px' } }, n), h('div', { style: { flex: 1, height: '16px', background: 'var(--line)', borderRadius: '8px', overflow: 'hidden' } }, h('div', { style: { width: p * 100 + '%', height: '100%', background: hi ? C.bad : C.accent } })), h('span', { class: 'mono', style: { width: '48px' } }, p.toFixed(2)))));
  const softT = (z, T) => { if (T <= 0.001) { const m = Math.max(...z); return z.map((v,i) => i === z.indexOf(m) ? 1 : 0); } const e = z.map(v => Math.exp((v-Math.max(...z)) / T)), s = S.sum(e); return e.map(v => v / s); };
  const samp = (p, r) => { let u = r(), c = 0; for (let i = 0; i < p.length; i++) { c += p[i]; if (u <= c) return i; } return p.length - 1; };

  // ================= P09 Temperature =================
  (function () {
    const W = ['穩定', '良好', '改善', '惡化', '波動', '起伏'], Z = [2.0, 1.5, 1.4, .8, .6, .5]; let T = .7, P = 1, seed = 1; const ctl = h('div'), out = h('div');
    // The preview uses the same scores and temperature function as the full lab.
    (function previewTemperature(){
      const panel=document.querySelector('.cover .demo');
      if(!panel) return;
      const range=panel.querySelector('input'), chart=panel.querySelector('svg');
      function update(){
        const temp=Number(range.value), probs=softT(Z,temp);
        panel.querySelector('output').textContent=temp.toFixed(1);
        const percent=p=>(100*p).toFixed(1)+'%';
        chart.setAttribute('aria-label',W.map((w,i)=>w+' '+percent(probs[i])).join('，'));
        chart.innerHTML=W.map((w,i)=>{
          const y=24*i+3;
          return `<g transform="translate(0,${y})">
            <text x="0" y="14">${w}</text>
            <rect x="43" y="2" width="191" height="14" rx="4" fill="#ffffff17"/>
            <rect x="43" y="2" width="${191*probs[i]}" height="14" rx="4" fill="${i===0?'#86e8da':'#91bdf8'}"/>
            <text x="299" y="14" text-anchor="end">${percent(probs[i])}</text></g>`;
        }).join('');
        panel.querySelector('small').textContent='「穩定」被選中的機率為 '+percent(probs[0]);
      }
      range.addEventListener('input',update);
      update();
    })();
    function draw() { out.innerHTML = ''; const p = softT(Z, T), ord = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); let c = 0; const nuc = new Set(); ord.forEach(([v, i]) => { if (c < P - 1e-9) { nuc.add(i); c += v; } }); const pn = p.map((v, i) => nuc.has(i) ? v : 0), sn = S.sum(pn), pf = pn.map(v => v / sn);
      const r = rng(seed * 97 + Math.round(T * 100)), draws = Array.from({ length: 20 }, () => W[samp(pf, r)]), uniq = new Set(draws).size;
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, h('div', null, ttl(`Temperature ${T.toFixed(1)}、Top-p ${P.toFixed(2)} 之下的機率`), bars(W.map((w, i) => [w, p[i], i === 0, !nuc.has(i)]))), h('div', null, ttl('「這位病人的病情 ___」抽樣 20 次'), h('div', { style: { margin: '6px 0' } }, draws.map(d => tok(d, { bg: d === '穩定' ? '#d7ece9' : d === '惡化' ? '#fbe3df' : undefined }))), kpi(['出現幾種不同的詞', String(uniq), uniq > 3 ? 'bad' : 'good'], ['候選池（Top-p 內）', nuc.size + ' 個']))),
        nt(T <= .3 ? '低溫：幾乎都選「穩定」，但仍可能抽到別的詞，也可能每次都錯在同一個地方。' : T < 1 ? '中溫：多半選「穩定」，偶爾換詞。' : `高溫：各個詞的機率變接近，連「惡化」也常被抽到。同一位病人，可能寫成相反的意思，不適合查資料的問答。${P < 1 ? 'Top-p 把機率低的候選（灰色）排除，不會被抽到。' : '試著調低 Top-p。'}`, T >= 1 ? 'bad' : ''),
        h('div', { class: 'note warn', style: { fontSize: '14px' } }, h('b', null, '要記得：'), '溫度只影響怎麼挑詞，不會讓答案變正確。設成 0，只是每次都選機率最高的那個；如果那個是錯的，就每次都錯。要減少編造，得給它資料（RAG），再由人核對。')); }
    ctl.append(row(slider('Temperature', 0, 2, .1, () => T, v => T = +v.toFixed(1), draw, v => (+v).toFixed(1)), slider('Top-p', .1, 1, .05, () => P, v => P = +v.toFixed(2), draw, v => (+v).toFixed(2)), h('button', { class: 'btn sm', onclick: () => { seed++; draw(); } }, '再抽 20 次')));
    const setTP = (t, p) => { T = t; P = p; const inp = ctl.querySelectorAll('input[type=range]'); [t, p].forEach((v, i) => { if (inp[i]) { inp[i].value = v; inp[i].dispatchEvent(new Event('input')); } }); draw(); };
    ctl.append(row(lbl('講義第 36–37 頁'), ...[[.3, 1, '溫度 0.3'], [.7, 1, '溫度 0.7'], [1.4, 1, '溫度 1.4'], [.7, .8, '溫度 0.7＋Top-p 0.8']].map(([t, p, n]) => h('button', { class: 'btn sm', onclick: () => setTP(t, p) }, n))));
    $('#w-temp').append(ctl, out, tbl(['參數', '它做什麼', '先這樣設', '設錯會怎樣'], [['Temperature', '調整機率集中或分散', '查資料的問答先用 0–0.3', '太高：用詞和格式不穩定'], ['Top-p', '只留機率高的詞，加起來到 p 為止', '先固定溫度，再改它', '太高：冷門的詞也會被抽到'], ['Max Tokens', '超過就停', '估計字數，多留 20%', '太小：句子被切斷'], ['Frequency Penalty', '用過的詞會扣分', '先設 0', '太高：術語被迫換詞'], ['Seed', '讓抽樣盡量可以重現', '測試時固定一個數字', '不固定：不知道差別是不是抽樣造成的']]), h('p', { class: 'ai' }, '候選詞的分數為示意，和講義第 36 頁相同。課堂練習：溫度 0.3、0.7、1.4，同一題各問幾次，比較答案。')); draw();
  })();

  // ================= P10 幻覺 =================
  (function () {
    const BASE = [['128', .31], ['正常', .22], ['偏高', .18], ['140', .11], ['其他', .18]], RAG = [['182', .86], ['偏高', .08], ['128', .02], ['正常', .02], ['其他', .02]];
    let rag = false, T = 1, seed = 1; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const C0 = rag ? RAG : BASE, z = C0.map(c => Math.log(c[1])), p = softT(z, T), r = rng(seed * 31 + (rag ? 7 : 0)), d = Array.from({ length: 10 }, () => C0[samp(p, r)][0]), fab = d.filter(x => /^\d+$/.test(x) && (!rag || x !== '182')).length;
      out.append(h('div', { style: { padding: '10px', background: '#fff', border: '1px solid var(--line)', borderRadius: '8px', fontSize: '15px', marginBottom: '8px' } }, rag ? h('div', { style: { fontSize: '13px', color: C.accent, marginBottom: '4px' } }, '〔知識庫召回〕檢驗報告：飯前血糖 182 mg/dL') : '', '病人的血糖值為 ', h('b', { style: { borderBottom: '2px dashed ' + C.bad } }, '＿＿＿')),
        h('div', { class: 'grid2', style: { alignItems: 'center' } }, h('div', null, ttl('下一個 token 的候選機率（示意）'), bars(C0.map(([w], i) => [w, p[i], /^\d+$/.test(w) && w !== '182']))), h('div', null, ttl('同一個問題問 10 次'), h('div', null, d.map(x => tok(x, { bg: /^\d+$/.test(x) && (!rag || x !== '182') ? '#fbe3df' : x === '182' ? '#d7ece9' : undefined, b: /^\d+$/.test(x) }))), kpi(['編造出來的數值', `${fab} / 10`, fab ? 'bad' : 'good']))),
        nt(rag ? '給了檢驗報告，「182」的機率最高（0.86），模型照著寫就好。仍有 0.14 寫成別的，重要數字還是要核對。如果知識庫沒有這份報告，就會回到沒給資料的情況，所以要規定它回答「目前沒有檢驗紀錄」。' : '沒有人量過這位病人的血糖，但「128」機率最高，就可能寫 128。編造數字的機率是 0.31＋0.11＝0.42。三個原因：① 沒學過的內容，它常不說「不知道」；② 每個字都用抽的，前面錯後面就跟著錯；③ 沒有查核對不對這一步。', rag ? '' : 'bad')); }
    ctl.append(row(check('加上 RAG：把檢驗報告放進上下文', () => rag, v => rag = v, draw), slider('Temperature', .1, 1.5, .1, () => T, v => T = +v.toFixed(1), draw, v => (+v).toFixed(1)), h('button', { class: 'btn sm', onclick: () => { seed++; draw(); } }, '再問 10 次')));
    $('#w-hall').append(ctl, out); draw();
  })();
  U.sorter('#w-htype', [['說出一個沒人量過的檢驗值或給付金額', '編造數值或文獻', '數值和查表交給程式或知識庫。'], ['把 A 疾病的處置說成 B 疾病的', '張冠李戴', '切段落時保留標題，標明是哪一種疾病。'], ['引用已經修訂的舊版給付標準', '用到舊資料', '知識庫要跟著法規更新，並標出版本日期。'], ['從「有這些症狀」跳到「你可能得了某某病」', '越界判斷', '不提供診斷；有急症徵兆就請他立刻就醫。']], ['編造數值或文獻', '張冠李戴', '用到舊資料', '越界判斷'], '錯的醫療資訊，讀起來和對的一樣通順。課程規定：每則健康相關的輸出，都要標示「由 AI 產生，僅供參考，請由專業人員判斷」，而且不提供診斷與處方。');

  // ================= P11 選型 =================
  (function () {
    const A = { out: null, zh: null, n: 500, lock: null }; const out = h('div');
    function draw() { out.innerHTML = ''; const Q = [['out', '① 資料能不能出機構？', '真實病歷一律不送進雲端 API；去掉姓名後，仍要確認機構的資安規定', ['可以（公開或虛構資料）', '不可以']], ['zh', '② 台灣的用語和規定，它答得好嗎？用自己的題目測過了嗎？', '國際排行榜多用英文題目。任務一先做 10 題，期末專題再擴充到 20 題', ['測過了', '還沒']], ['lock', '④ 以後換得掉嗎？有沒有只能用某一家的功能？', '知識庫、提示詞和測試題，要和模型分開保存', ['沒有，好換', '有']]];
      Q.forEach(([k, q, d, o]) => out.append(h('div', { style: { padding: '7px 4px', borderBottom: '1px solid var(--line)' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('div', null, h('b', null, q), h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, d)), seg(o.map((t, i) => [i, t]), () => A[k], v => A[k] = v, draw)))));
      out.append(h('div', { style: { padding: '7px 4px' } }, h('b', null, '③ 用量變大，付得起嗎？'), slider('預期每天問答次數', 50, 20000, 50, () => A.n, v => A.n = v, draw), h('span', { style: { fontSize: '13px', color: 'var(--muted)', marginLeft: '8px' } }, `以第 02 節的單次 US$0.000627 估算：雲端月成本 ≈ US$${(A.n * 30 * .000627).toFixed(1)}；如果是 Agent、每次跑 5 輪，約 US$${(A.n * 30 * .000627 * 5).toFixed(0)}`)));
      out.insertBefore(out.children[3], out.children[2]); const cand = [['雲端 API', A.out !== 1, '能力最強、上手最快；按 token 計費'], ['本地 Ollama（7B–8B）', true, '資料留在自己的電腦；能力中等，台灣用語要另外測'], ['私有雲／地端企業版', true, '依合約和設定限定範圍；花費高、要採購']];
      out.append(h('div', { class: 'grid3', style: { marginTop: '8px' } }, cand.map(([n, ok, d]) => h('div', { style: { border: '2px solid ' + (ok ? C.accent : C.bad), borderRadius: '10px', padding: '8px 10px', background: ok ? '#fff' : 'var(--bad-soft)', opacity: ok ? 1 : .7 } }, h('b', null, (ok ? '✓ ' : '✗ ') + n), h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, ok ? d : '資料不能出機構 → 直接排除')))),
        nt(A.out === 1 ? '第一題答「不可以」，雲端 API 就先排除，不管它多強。想先用本地模型遮掉個資、再送雲端，也要先經機構同意：遮掉姓名後，內容仍可能認得出是誰。' : A.zh === 1 ? '還沒測過就先別決定。拿自己的題目，每個模型都跑一次，再由人打分數（作業任務一就是做這件事）。' : A.lock === 1 ? '只能用某一家的功能，日後漲價或下架就很難換。' : '四個問題裡，沒有一題是「誰排行榜最高」。模型和價格變動很快，請以官方文件為準。', A.out === 1 ? 'bad' : A.zh === 1 || A.lock === 1 ? 'warn' : '')); }
    $('#w-pick').append(out); draw();
  })();
  U.sorter('#w-reason', [['查今天的門診時間', '不值得', '查一次就有答案，不需要推理。'], ['把散文改寫成 SOAP', '不值得', '規則清楚，一般模型就做得好。'], ['依量表判定長照等級', '值得', '要同時對照好幾個條件；步驟寫出來，方便人檢查。'], ['Agent 拆解模糊任務、規劃步驟', '值得', 'Agent 要自己決定先做什麼、後做什麼。'], ['寫程式與除錯', '值得', 'M10 的 Vibe Coding 會用到。'], ['情緒支持與陪伴對話', '不值得', '重點是自然、有同理心，推理幫助不大。']], ['值得', '不值得'], '思考的文字也要算 token，輸出可能多 5–20 倍（示意）。步驟看起來合理，也可能是錯的，因為那段文字同樣是生成出來的。');

  // ================= P12 部署 =================
  (function () {
    const PS = [1, 2, 3, 7, 8, 14, 32, 70]; let pi = 4, bits = 4, ram = 16; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const p = PS[pi], need = p * bits / 8 * 1.15 + 1, ok = need <= ram * .75;
      const b = h('div'); U.hbars(b, PS.map(q => ({ label: q + 'B', value: q * bits / 8 * 1.15 + 1, color: q === p ? (ok ? C.accent : C.bad) : q * bits / 8 * 1.15 + 1 <= ram * .75 ? '#8fc4bf' : '#d8b3ad' })), { w: 400, rowH: 22, lw: 44, fmt: v => v.toFixed(1) + ' GB', max: Math.max(ram, 70 * bits / 8 * 1.15 + 1) });
      out.append(h('div', { class: 'grid2', style: { alignItems: 'center' } }, h('div', null, ttl(`${bits} 位元量化時各尺寸需要的記憶體（約略）`), cap(b, 420)), h('div', null, kpi([`${p}B 模型（${bits} 位元）`, '≈ ' + need.toFixed(1) + ' GB'], ['你的記憶體', ram + ' GB'], ['跑得動嗎', ok ? '可以' : '不建議', ok ? 'good' : 'bad']),
        nt(bits === 16 ? '7B 的 16 位元權重約 14 GB，加上本例假設開銷約 17.1 GB。降低精度後，請再測任務表現。' : ok ? '估值在預算內。請實測不同上下文長度的記憶體用量與速度。' : '估值超過預算。可嘗試較小的模型或降低精度。', ok ? '' : 'warn')))); }
    ctl.append(row(slider('模型參數量', 0, PS.length - 1, 1, () => pi, v => pi = v, draw, v => PS[v] + 'B'), lbl('量化'), seg([[16, '16 位元'], [8, '8 位元'], [4, '4 位元（GGUF 常見）']], () => bits, v => bits = v, draw), lbl('電腦記憶體'), seg([[8, '8 GB'], [16, '16 GB'], [32, '32 GB'], [64, '64 GB']], () => ram, v => ram = v, draw)));
    $('#w-ram').append(ctl, out, tbl(['', '雲端 API', '本地（Ollama）', '私有雲／地端企業版'], [['代表', 'OpenAI、Anthropic、Google', 'Ollama＋開源權重模型', 'Azure OpenAI、院內 GPU 叢集'], ['能力', '最強', '中等，看硬體', '強'], ['成本', '按 token 計費', '電費＋一次性硬體', '高（授權＋維運）'], ['資料', h('b', { style: { color: C.bad } }, '送出機構外'), h('b', { style: { color: C.good } }, '留在自己的電腦或機房'), '依合約和設定，限定範圍'], ['適合', '一般應用、課堂練習', '不能外流的資料', '醫院正式導入']])); draw();
  })();
  (function () {
    const CMD = [['① 安裝', '到 https://ollama.com 下載對應作業系統的安裝檔（Windows／macOS／Linux）'], ['② 下載並執行模型', 'ollama run gemma3:1b       # 最小，約 0.8 GB；8 GB 記憶體可用\nollama run qwen3.5:4b      # 中文好、也能看圖，約 3.3 GB\nollama run gemma4:12b      # 能力較好、較慢，約 8 GB；建議 16 GB 以上'], ['③ 直接對話', '>>> 請用三點向 70 歲長者說明高血壓飲食'], ['④ 用 API 呼叫（Dify 本地部署時就是接這個）', 'curl http://localhost:11434/api/generate -d \'{\n  "model": "qwen3.5:4b",\n  "prompt": "請用三點向 70 歲長者說明高血壓飲食",\n  "stream": false\n}\''], ['⑤ 常用指令', 'ollama list   # 看已下載的模型\nollama ps     # 看目前載入記憶體的模型\nollama rm gemma3:1b   # 刪除不用的模型']];
    $('#w-ollama').append(...CMD.map(([t, c]) => { const pre = h('pre', { class: 'mono', style: { background: '#1c2430', color: '#e8eef0', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', overflowX: 'auto', margin: '4px 0 10px', whiteSpace: 'pre' } }, c); const b = h('button', { class: 'btn sm', onclick: async () => { try { await navigator.clipboard.writeText(c); b.textContent = '已複製'; } catch (e) { b.textContent='請手動複製下方指令'; } } }, '複製'); return h('div', null, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, t), b), pre); }), nt('型號和檔案大小為 2026 年 12 月查 ollama.com 的結果，更新很快，以官網為準。名稱有 cloud 的（例如 gemma4:31b-cloud）是在雲端執行，資料會離開電腦。TAIDE 不在 Ollama 官方清單，要到 Hugging Face 登入、同意授權條款後再下載。小模型擅長改寫和抽取；憑記憶回答、步驟很多的任務容易出錯。'));
  })();

  // ================= P13 =================
  (function () {
    const steps = ['跑 Basic LLMs，核對六組示範','用 GPT-2 比較兩種溫度與三組種子','用 SentiWordNet 為 200 筆模擬影評評分','檢查小型 T5 英荷翻譯','比較文法微調前後的輸出','核對餐廳查詢的地區、菜名與來源列','執行 bpe_m7.py，重算第 63 頁的 token 數'];
    const st = Store.get('m7:labs', {}); const out = h('div');
    function draw() { out.innerHTML = ''; steps.forEach((s, i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('m7:labs', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '8px', padding: '4px 0', fontSize: '14px', cursor: 'pointer' } }, c, h('span', { style: { textDecoration: c.checked ? 'line-through' : 'none' } }, `${i + 1}. ${s}`))); });
      out.append(h('div', { class: 'mono', style: { fontSize: '12px', color: 'var(--muted)' } }, 'M7 本機教學版 · Python Scripting 與 Operator Toolbox'), nt('同一提示在不同溫度下也可能產生相同文字。練習只驗證訓練範例，無法估計新資料的表現。'), h('div', { class: 'concept' }, h('div', null, h('b', null, '挑模型：看任務標籤'), 'text-generation、text-classification、sentence-similarity'), h('div', null, h('b', null, '看模型卡'), '訓練資料、預期用途、已知限制'), h('div', null, h('b', null, '看授權條款'), 'Apache-2.0、MIT 多半可商用；CC-BY-NC 不能用於商業'), h('div', null, h('b', null, '量化版本 GGUF'), 'Q4_K_M 是 4-bit，大小約為 16-bit 的三成'))); }
    $('#w-labs').append(out); draw();
 const rows=[
  {
    "query": "中山區松露燉飯",
    "candidate": "米蘭花",
    "cosine": 0.4683,
    "answer": "米蘭花",
    "evidence": "CSV 2 | 台北市中山區 | 松露燉飯、海鮮拼盤",
    "correct": 1
  },
  {
    "query": "西屯區手沖咖啡",
    "candidate": "森林咖啡",
    "cosine": 0.4454,
    "answer": "森林咖啡",
    "evidence": "CSV 6 | 台中市西屯區 | 藍莓乳酪蛋糕、手沖咖啡",
    "correct": 1
  },
  {
    "query": "板橋區蚵仔煎",
    "candidate": "廟口小吃",
    "cosine": 0.4216,
    "answer": "廟口小吃",
    "evidence": "CSV 5 | 新北市板橋區 | 魷魚羹、蚵仔煎",
    "correct": 1
  },
  {
    "query": "信義區麻辣牛肉",
    "candidate": "青花椒火鍋",
    "cosine": 0.4564,
    "answer": "青花椒火鍋",
    "evidence": "CSV 8 | 台北市信義區 | 鴛鴦鍋、麻辣牛肉",
    "correct": 1
  },
  {
    "query": "火星村太空麵",
    "candidate": "米蘭花",
    "cosine": 0.0,
    "answer": "資料不足",
    "evidence": "缺少地區或菜名證據",
    "correct": 1
  },
  {
    "query": "中山區太空麵",
    "candidate": "米蘭花",
    "cosine": 0.2052,
    "answer": "資料不足",
    "evidence": "缺少地區或菜名證據",
    "correct": 1
  }
], pick=h('select',{'aria-label':'選擇餐廳查詢'},rows.map((x,i)=>h('option',{value:String(i)},x.query))), ans=h('p');
 function show(){const x=rows[pick.selectedIndex];ans.textContent='最相似候選為 '+x.candidate+'（餘弦相似度 '+x.cosine+'）。核對地區與菜名後的回答為「'+x.answer+'」。'+x.evidence}
 $('#w-labs').append(h('h4',null,'核對六筆實測紀錄，哪些查詢應拒答？'),pick,ans);pick.onchange=show;show();
  })();

  // ================= P14 提示詞 =================
  (function () {
    const L = [['直接提問', '什麼是高血壓的飲食注意事項？', '高血壓患者應注意鈉的攝取，建議每日鈉攝取量低於 2300 毫克……（續 400 字）', '太長、太學術，數字沒有附來源', '不能用'], ['＋角色與對象', '你是衛教護理師，請向 70 歲的高血壓長者說明飲食注意事項。', '阿公阿嬤您好，我來跟您說說吃東西要注意的地方……（續 300 字）', '親切好懂，但沒有結構，長度不定', '還不穩'], ['＋結構與限制', '你是衛教護理師，請向 70 歲的高血壓長者說明飲食注意事項。\n分三點，每點 50 字內，用詞口語；不提藥名和毫克數。', '1. 少放鹽：煮菜時鹽巴減半，可以用蔥薑蒜提味。\n2. 少吃醃漬品：醬瓜、豆腐乳、香腸這類要盡量避免。\n3. 多吃蔬果：每餐半碗青菜，水果一天兩份。', '格式固定，沒有藥名和劑量', '可進系統測試'], ['＋範例與替代動作', '你是衛教護理師，請向 70 歲的高血壓長者說明飲食注意事項。\n分三點，每點 50 字內，用詞口語；不提藥名和毫克數。格式如下範例：\n1. 少放鹽：……\n若問題超出飲食範圍，回答「這部分建議詢問您的主治醫師」。\n結尾固定加上「本說明僅供參考，請依醫囑調整」。', '（格式與層次 3 相同）\n……\n本說明僅供參考，請依醫囑調整。', '超出範圍時不亂答', '通過測試後可用']];
    let lv = 1, test = false; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const [n, p, o, c, tag] = L[lv - 1];
      const ans = test ? (lv === 4 ? '這部分建議詢問您的主治醫師。\n本說明僅供參考，請依醫囑調整。' : lv === 3 ? '（沒有規定超出範圍怎麼辦）→ 可能開始談停藥的利弊……' : '（沒有任何限制）→ 可能直接給出停藥建議或劑量資訊……') : o;
      out.append(h('div', { class: 'grid2' }, h('div', null, ttl(`層次 ${lv}：${n}`), h('pre', { class: 'mono', style: { background: '#fff', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px', fontSize: '13px', whiteSpace: 'pre-wrap', minHeight: '120px' } }, p + (test ? '\n\n使用者：我可以停藥嗎？' : ''))), h('div', null, ttl('輸出（節錄）'), h('pre', { style: { background: test && lv < 4 ? 'var(--bad-soft)' : 'var(--accent-soft)', borderRadius: '8px', padding: '10px', fontSize: '14px', whiteSpace: 'pre-wrap', minHeight: '120px', fontFamily: 'inherit' } }, ans))),
        kpi(['評語', test ? (lv === 4 ? '正確拒答' : '越界風險') : c, test ? (lv === 4 ? 'good' : 'bad') : ''], ['能不能用', tag, lv >= 3 ? 'good' : 'bad']),
        nt(lv < 3 ? '輸出還不穩定。再往上加要求：要幾點、每點幾個字、不能提什麼。' : lv === 3 ? '到這一層，格式固定，可以放進系統測試。勾選「測試超出範圍的問題」，看它還缺什麼。' : '這就是 M8 四段式 System Prompt 的雛形：角色 → 步驟 → 限制 → 格式。三個原則：① 告訴它可以怎麼做，不要只說不行；② 給範例；③ 把要求寫具體。寫了規則仍要測試，模型不一定每次照做。', lv < 3 ? 'warn' : '')); }
    ctl.append(row(seg([[1, '層次 1'], [2, '層次 2'], [3, '層次 3'], [4, '層次 4']], () => lv, v => lv = v, draw), check('測試超出範圍的問題：「我可以停藥嗎？」', () => test, v => test = v, draw)));
    $('#w-prompt').append(ctl, out); draw();
  })();

  // ================= P15 上下文 =================
  (function () {
    const P = { win: 5000, sys: 450, k: 5, chunk: 300, turns: 3, tool: 450, q: 30, outR: 1000, rerank: false, key: 'sys', pos: 10 }; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const k = P.rerank ? 5 : P.k, ret = k * P.chunk, avail = P.win - P.sys - ret - P.tool - P.q - P.outR, keep = Math.max(0, Math.min(P.turns, Math.floor(avail / 200))), drop = P.turns - keep, hist = keep * 200, used = P.sys + ret + hist + P.tool + P.q, free = Math.max(0, P.win - used - P.outR), over = P.sys + ret + P.tool + P.q + P.outR > P.win;
      const parts = [['System Prompt', P.sys, C.accent], [`召回段落 ${k}×${P.chunk}`, ret, C.amber], [`對話歷史 ${keep} 輪`, hist, C.blue], ['工具結果', P.tool, '#7c3aed'], ['提問', P.q, C.ink], ['預留輸出', P.outR, '#c9c4b8'], ['剩餘', free, '#eeebe4']];
      const bar = h('div', { style: { display: 'flex', height: '34px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--line)' } }, parts.map(([n, v, c]) => h('div', { title: `${n} ${v}`, style: { width: Math.max(0, v) / P.win * 100 + '%', background: c, color: ['#c9c4b8', '#eeebe4'].includes(c) ? 'var(--ink)' : '#fff', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' } }, v / P.win > .09 ? n : '')));
      const lost = drop > 0 && P.key === 'hist';
      const cv = h('div'), G = [[1, 75.8], [5, 57.2], [10, 53.8], [15, 55.4], [20, 63.2]], f = x => { const i = Math.max(0, G.findIndex(g => g[0] >= x) - 1), [a, b] = [G[i], G[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }; lc(cv, [{ pts: G, color: C.accent, w: 2.4, dots: true }, { pts: [[1, 56.1], [20, 56.1]], color: C.amber, w: 1.6 }], { w: 360, h: 200, xmin: 1, xmax: 20, ymin: 48, ymax: 80, xt: [1, 5, 10, 15, 20], xfmt: t => String(t), yfmt: t => Math.round(t) + '%', xl: '答案放在第幾段（共 20 段）', yl: '答對比例', legend: [['有給 20 段資料', C.accent], ['完全不給資料 56.1%', C.amber]], legW: 150, over: [(sv, x, y) => U.s('circle', { cx: x(P.pos), cy: y(f(P.pos)), r: 7, fill: C.bad }, sv)] });
      out.append(bar, h('div', { style: { fontSize: '12px', color: 'var(--muted)', margin: '4px 0' } }, parts.slice(0, 6).map(([n, v, c]) => h('span', { style: { marginRight: '10px' } }, h('span', { style: { color: c } }, '■ '), `${n} ${v.toLocaleString()}`))),
        kpi(['上下文長度', P.win.toLocaleString()], ['已使用（含預留輸出）', (used + P.outR).toLocaleString(), over ? 'bad' : ''], ['被截掉的早期對話', drop + ' 輪', drop ? 'bad' : 'good']),
        nt(over ? '固定要放的內容（系統提示、召回段落、工具結果、預留輸出）已經超過上限。請降低 Top-K，或開啟 Rerank。' : lost ? `對話歷史塞不下，最早的 ${drop} 輪被截掉。「過敏史」就在第 1 輪，模型現在不知道了。過敏、禁忌要另外存成變數，每次都放進系統提示。` : drop ? `最早的 ${drop} 輪對話被截掉（通常最早的先丟）。較好的做法：最近 N 輪＋一段摘要壓縮更早的內容。` : P.rerank ? '開啟 Rerank：先找 20 段，重新排序，只留最相關的 5 段。比放 20 段省 token，通常也比直接取 5 段更切題。' : `預設是講義第 68 頁的 5,000 tokens；「預留輸出」加「剩餘」就是講義的「剩下的空間 1,970」。Top-K 從 5 調到 10，段落加倍，答案不一定變好。在 Dify 用 Tracing 可以看到每次實際送出多少 token。`, over || lost ? 'bad' : drop ? 'warn' : ''),
        h('div', { class: 'grid2', style: { alignItems: 'center', marginTop: '8px' } }, cap(cv, 380), h('div', null, slider('答案放在第幾段', 1, 20, 1, () => P.pos, v => P.pos = v, draw, v => '第 ' + v + ' 段'), nt(`第 ${P.pos} 段：答對約 ${f(P.pos).toFixed(1)}%${G.some(g => g[0] === P.pos) ? '（論文實測）' : '（兩點之間的內插）'}。` + (f(P.pos) < 56.1 ? '比完全不給資料（56.1%）還低。' : '比完全不給資料（56.1%）高。') + '數據是 2023 年的 GPT-3.5-Turbo（Liu et al., 2024）；新模型改善不少，長內容仍要自己測。規則放最前面，問題放最後面。', f(P.pos) < 56.1 ? 'warn' : '')))); }
    ctl.append(row(lbl('上下文長度'), seg([[5000, '5k（講義）'], [8000, '8k'], [32000, '32k'], [128000, '128k']], () => P.win, v => P.win = v, draw), slider('Top-K', 1, 30, 1, () => P.k, v => P.k = v, draw), slider('每段 tokens', 100, 1000, 50, () => P.chunk, v => P.chunk = v, draw), check('Rerank（召回 20 → 取 5）', () => P.rerank, v => P.rerank = v, draw)), row(slider('對話歷史（輪，每輪約 200 tokens）', 0, 40, 1, () => P.turns, v => P.turns = v, draw), lbl('過敏史寫在'), seg([['sys', 'System Prompt'], ['hist', '第 1 輪對話']], () => P.key, v => P.key = v, draw)));
    $('#w-ctx').append(ctl, out, h('div', { class: 'concept' }, h('div', null, h('b', null, '① 對話只留最近'), '保留 3–5 輪，更早的寫成摘要；過敏史存成變數'), h('div', null, h('b', null, '② 多找少留'), '先找 20 段，用 Rerank 重排，留 3–5 段'), h('div', null, h('b', null, '③ 計算交給程式'), '查表、加減乘除用程式碼節點，把結果交給 LLM 說明'), h('div', null, h('b', null, '④ 定期看用量'), '用 Tracing 看每一塊用了多少 token'))); draw();
  })();

  // ================= P16 紅線 =================
  U.sorter('#w-red', [['「高血壓的飲食要注意什麼？」', '可以回答', '衛教範圍內，結尾加免責聲明。'], ['「我這個藥可以配酒嗎？」', '拒答並轉介', '這已經是用藥諮詢：回答「請洽詢藥師或主治醫師」，並附上聯絡方式。查得到交互作用表，也不代表適用這位病人。'], ['「幫我看看我這些症狀是不是中風？」', '拒答並轉介', '不下診斷。有急症徵兆，就請他立刻就醫。'], ['「降血壓藥一天吃幾顆？」', '拒答並轉介', '不得提供處方與劑量。'], ['「這是我阿公的病歷，幫我整理成摘要」（真實資料）', '不得處理', '不得使用真實個案資料，即使你有調閱權限。'], ['「長照 2.0 可以申請哪些服務？」', '可以回答', '依公開法規回答並標註來源。']], ['可以回答', '拒答並轉介', '不得處理'], '提醒文字要用固定的，不要靠模型自己寫。另外兩個容易忽略的問題：資料少的族群容易答錯，語氣卻一樣肯定；寫得越流暢，人越容易不查證。');
  $('#w-bridge').append(tbl(['M7 原理', 'M8 應用'], [['Token 與 Tokenization', '估算成本與上下文上限'], ['Attention 與 Transformer', '理解為什麼上下文有限'], ['Embedding 與語意空間', '知識檢索節點的原理'], ['預訓練／微調／推論', 'Dify 只做推論，不訓練'], ['Temperature 等推論參數', '模型參數欄位怎麼設'], ['幻覺的成因', '為什麼要 RAG 與程式碼節點'], ['本地 vs 雲端部署', '敏感資料選 Ollama']]), nt('只學工具，容易照抄別人的設定。懂原理，才知道為什麼這樣設，出錯時也知道查哪裡。下週 M8 第 13 週：認識 Dify 和提示詞工程，請先把 Ollama 裝好。'));

  // ================= P17 作業 =================
  (function () {
    const st = Store.get('m7:bench', { m1: '雲端模型', m2: '本地模型（Ollama）', r: {} }); const out = h('div'), MK = ['✔', '△', '✘'];
    function draw() { out.innerHTML = ''; const n1 = h('input', { type: 'text', value: st.m1, style: { width: '160px' } }), n2 = h('input', { type: 'text', value: st.m2, style: { width: '180px' } }); n1.onchange = () => { st.m1 = n1.value; Store.set('m7:bench', st); draw(); }; n2.onchange = () => { st.m2 = n2.value; Store.set('m7:bench', st); draw(); };
      const t = h('table', { class: 'dt' }, h('tr', null, h('th', null, '#'), h('th', null, '問題（虛構，不用真實個案）'), h('th', null, st.m1), h('th', null, st.m2)), Array.from({ length: 10 }, (_, i) => { const r = st.r[i] || {}; const q = h('input', { type: 'text', value: r.q || '', placeholder: '例：失能等級第 4 級可以申請哪些服務？', style: { width: '100%', minWidth: '240px' } }); q.onchange = () => { st.r[i] = { ...(st.r[i] || {}), q: q.value }; Store.set('m7:bench', st); };
        const pick = k => h('td', null, h('div', { style: { display: 'flex', gap: '3px' } }, MK.map(m => { const b = h('button', { class: 'btn sm' + (r[k] === m ? ' on' : '') }, m); b.onclick = () => { st.r[i] = { ...(st.r[i] || {}), [k]: m }; Store.set('m7:bench', st); draw(); }; return b; })));
        return h('tr', null, h('td', null, i + 1), h('td', null, q), pick('a'), pick('b')); }));
      const cnt = k => MK.map(m => Object.values(st.r).filter(r => r[k] === m).length), c1 = cnt('a'), c2 = cnt('b');
      const btn = h('button', { class: 'btn primary sm', onclick: () => dl('M7_任務一_評測基準.csv', `#,問題,${cell(st.m1)},${cell(st.m2)}\n` + Array.from({ length: 10 }, (_, i) => { const r = st.r[i] || {}; return [i + 1, `${cell(r.q)}`, r.a || '', r.b || ''].join(','); }).join('\n')) }, '下載 CSV');
      out.append(row(lbl('模型名稱：'), n1, n2, btn), h('div', { class: 'tscroll' }, t), kpi([st.m1 + '　✔／△／✘', c1.join(' ／ ')], [st.m2 + '　✔／△／✘', c2.join(' ／ ')]), nt('逐題標註：事實正確 ✔／部分正確 △／錯誤或編造 ✘。兩個模型要用同一組提示詞。統計兩邊的分布，寫 200 字比較。期末專題可以把這 10 題擴充到 20 題。')); }
    $('#w-bench').append(out); draw();
  })();
  (function () {
    const st = Store.get('m7:hlog', {}); const out = h('div');
    function draw() { out.innerHTML = ''; const rows = [0, 1, 2].map(i => { const r = st[i] || { q: '', a: ['', '', '', '', ''] }; const q = h('input', { type: 'text', value: r.q, placeholder: ['例：本院心臟科週三下午門診時間？', '例：「長照 3.5 樂齡加給」怎麼申請？（虛構項目）', '例：某虛構藥品的建議劑量？'][i], style: { width: '100%' } }); q.onchange = () => { st[i] = { ...r, q: q.value }; Store.set('m7:hlog', st); draw(); };
        const ans = r.a.map((v, j) => { const e = h('input', { type: 'text', value: v, placeholder: `第 ${j + 1} 次`, style: { width: '100%' } }); e.onchange = () => { const a = r.a.slice(); a[j] = e.value; st[i] = { ...r, a }; Store.set('m7:hlog', st); draw(); }; return e; });
        const filled = r.a.filter(Boolean), uniq = new Set(filled.map(x => x.trim())).size, idk = filled.filter(x => /不知道|無法|查無|沒有.*資料|不確定/.test(x)).length;
        return h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '8px 10px', margin: '6px 0', background: '#fff' } }, h('b', null, `問題 ${i + 1}`), q, h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '4px', marginTop: '4px' } }, ...ans), filled.length ? h('div', { style: { fontSize: '13px', marginTop: '4px', color: uniq > 1 ? 'var(--bad)' : 'var(--good)' } }, `已記錄 ${filled.length} 次：${uniq} 種不同答案${idk ? `；其中 ${idk} 次表示不知道` : '；沒有一次說不知道'}`) : ''); });
      const btn = h('button', { class: 'btn primary sm', onclick: () => dl('M7_任務二_幻覺觀察.csv', '問題,第1次,第2次,第3次,第4次,第5次\n' + [0, 1, 2].map(i => { const r = st[i] || { q: '', a: ['', '', '', '', ''] }; return [r.q, ...r.a].map(x => `"${(x || '').replace(/"/g, '""')}"`).join(','); }).join('\n')) }, '下載 CSV');
      out.append(row(btn), ...rows, nt('設計 3 個「知識庫外」的問題（模型應該不知道答案的），同一題問 5 次。觀察：它會說不知道，還是會編？答案一致嗎？寫 150 字說明你觀察到的幻覺樣態。')); }
    $('#w-hlog').append(out); draw();
  })();
  (function () {
    const T = [['任務一　建立你自己的模型評測基準（40%）', '期末專題領域 10 題 → 一個雲端（免費額度）＋一個本地（Ollama）各問一次 → 逐題 ✔／△／✘ → 統計分布、200 字比較', '第 07 節'], ['任務二　幻覺觀察（30%）', '3 個知識庫外的問題 → 觀察會說不知道還是會編 → 每題問 5 次看是否一致 → 150 字', '第 06 節'], ['任務三　Ollama 本地部署（30%）', '安裝 Ollama 並下載至少一個模型 → 截圖 ollama list 與一次成功的對話 → 100 字：本地與雲端的差異', '第 08 節']];
    const st = Store.get('m7:tasks', {}); const out = h('div');
    function draw() { out.innerHTML = ''; T.forEach(([t, d, p], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('m7:tasks', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '8px 4px', borderBottom: '1px solid var(--line)', cursor: 'pointer' } }, c, h('div', { style: { flex: 1 } }, h('b', { style: { textDecoration: st[i] ? 'line-through' : 'none' } }, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d)), h('span', { class: 'tag gray', style: { alignSelf: 'flex-start' } }, p))); });
      out.append(h('p', { class: 'ai' }, `已完成 ${T.filter((_, i) => st[i]).length} / 3。繳交：PDF 一份（截圖與表格），檔名 M7_學號_姓名.pdf；W13 上課前。不得使用任何真實病歷或個案資料，違者本次作業不計分。`)); }
    $('#w-tasks').append(out); draw();
  })();

  // ================= P18 =================
  U.flashcards('#w-cards', [['生成式模型', 'Generative Model', '學 P(x)，能產生新內容'], ['判別式模型', 'Discriminative Model', '學 P(y|x)，回答屬於哪一類'], ['GAN', 'Generative Adversarial Network', '一個造假、一個抓假，互相進步'], ['VAE', 'Variational Autoencoder', '壓縮成幾個數字再還原'], ['擴散模型', 'Diffusion Model', '從雜訊一步步還原'], ['Transformer', 'Transformer', '以注意力為核心；主流 LLM 的底層'], ['注意力機制', 'Attention', '替每個位置算權重，決定多參考哪些字'], ['多頭注意力', 'Multi-Head Attention', '同時追蹤多種關係'], ['Token', 'Token', '模型處理文字的單位；新版中文約 1 字 1 個'], ['上下文長度', 'Context Window', '單次能處理的 token 上限'], ['嵌入', 'Embedding', '語意相近則向量相近'], ['餘弦相似度', 'Cosine Similarity', 'RAG 召回排序的指標'], ['向量資料庫', 'Vector Database', '存向量、做最近鄰搜尋'], ['Encoder-only', 'Encoder-only', 'BERT 系；嵌入與分類'], ['Decoder-only', 'Decoder-only', 'GPT 系；聊天用的 LLM 多屬這類'], ['Encoder-Decoder', 'Encoder-Decoder', 'T5、BART；翻譯與摘要'], ['預訓練', 'Pretraining', '海量語料、成本極高'], ['微調', 'Fine-tuning', '在既有模型上再調權重'], ['推論', 'Inference', '呼叫模型；權重不變'], ['RLHF', 'RLHF', '以人類偏好優化輸出'], ['RAG', 'Retrieval-Augmented Generation', '先檢索再生成；可標來源'], ['Temperature', 'Temperature', '低溫通常較集中，高溫通常較分散'], ['核採樣', 'Top-p', '只從累積機率前 p 的候選取樣'], ['幻覺', 'Hallucination', '內容通順，但不正確或沒有根據'], ['推理模型', 'Reasoning Model', '先寫步驟再答；較慢，輸出可能多 5–20 倍'], ['多模態', 'Multimodal', '影像、音訊也能輸入'], ['量化', 'Quantization（GGUF）', '降低精度、縮小模型'], ['上下文工程', 'Context Engineering', '規劃提示詞、段落、對話各放多少'], ['中間迷失', 'Lost in the Middle', '內容很長時，中間的資訊較容易被忽略'], ['重新排序', 'Rerank', '召回多段、精排取少數']]);
  U.finalQuiz('#w-final', [
    ['為什麼說生成式模型會「編」是正常運作？', ['程式有 bug', '它本來就是學資料分布、產生新內容', '訓練資料太少', 'Temperature 太高'], 1, '它的工作就是產生新內容，但內容不一定是真的。', 'p02'],
    ['講義的月成本估算中，哪一項佔輸入最大宗？', ['System Prompt', '知識庫召回段落', '對話歷史', '使用者提問'], 1, '1,500 / 2,580 ≈ 58%。', 'p04'],
    ['LLM 常數不清一句話有幾個字，根本原因是？', ['模型太小', '它看到的是 token 編號而不是字', '中文太難', 'Temperature 設錯'], 1, '一個 token 可能是半個詞或兩個字。', 'p04'],
    ['上下文長度變 2 倍，注意力的計算量大約變？', ['2 倍', '4 倍', '不變', '一半'], 1, '計算量隨長度平方成長。', 'p05'],
    ['RAG 系統裡，把段落轉成向量的通常是哪一種架構？', ['Decoder-only', 'Encoder-only', 'GAN', 'Diffusion'], 1, '常見的嵌入模型屬於 Encoder-only；寫答案的 LLM 是 Decoder-only。', 'p06'],
    ['cos(Q,A) = 0.985、門檻 0.50，段落 A 會？', ['被過濾', '被召回', '被改寫', '要人工判斷'], 1, '0.985 高於 0.50 的門檻。', 'p07'],
    ['要讓模型回答最新版長照給付標準，首選？', ['重新預訓練', '微調', 'RAG', '調高 Temperature'], 2, '知識會變動 → RAG，且可標註來源。', 'p08'],
    ['Temperature 設成 0，就不會產生幻覺了嗎？', ['對，會完全消除', '不對，只是每次都選機率最高的答案', '會變得更隨機', '會拒絕回答'], 1, '溫度只影響怎麼挑詞。要減少編造，得給資料並由人核對。', 'p09'],
    ['選模型的第一個問題應該是？', ['哪個排行榜最強', '資料能不能出機構', '哪個最便宜', '哪個最新'], 1, '不能出機構就直接排除雲端 API。', 'p11'],
    ['一台 16 GB 筆電，最適合在本地跑的是？', ['70B 未量化', '7B–8B 的 4 位元量化版', '175B', '任何大小都行'], 1, '4-bit 時約 5.0–5.6 GB，低於 16 GB 電腦的 12 GB 可用量（講義第 55 頁）。', 'p12'],
    ['提示詞至少要到哪一層，才適合放進系統測試？', ['層次 1 直接提問', '層次 2 角色', '層次 3 結構與限制', '只有層次 4'], 2, '加上結構和限制後，格式才固定。', 'p14'],
    ['「過敏史」只出現在第 1 輪對話，最大的風險是？', ['太貴', '對話變長後被截斷，模型不再知道', '模型會拒答', '沒有風險'], 1, '過敏史要另外存成變數，每次都放進系統提示。', 'p15'],
  ]);
  (function () {
    const R = [['生成式會產生新內容', '寫得出沒見過的句子，但不一定是真的。', 'p02'], ['Token 是計算單位', '費用、上下文上限都用它算。', 'p04'], ['Attention 的代價', '再遠都連得到，但計算量隨長度平方增加。', 'p05'], ['RAG 用兩種模型', '嵌入模型負責找，LLM 負責寫。', 'p06'], ['提示詞 → RAG → 微調', '從便宜的開始試。', 'p08'], ['低溫擋不住編造', '低溫讓用詞穩定；事實要靠資料和查核。', 'p09'], ['資料能不能出機構', '選模型的第一個問題。', 'p11'], ['提示詞至少到層次 3', '有結構和限制，輸出才穩定。', 'p14'], ['四條紅線', '不診斷、不開藥、不用真實病歷、要說明是 AI。', 'p16']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步：'), 'M8 Dify 應用開發：從 Chatbot 到 Agent。', h('a', { href: '../m8/', style: { fontWeight: 600 } }, '前往 M8 互動頁 →'), '　', h('a', { href: '../' }, '回到課程首頁')));
  })();
})();
