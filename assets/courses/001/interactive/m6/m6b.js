/* M6 互動頁 B：PART 11–20 */
(function () {
  'use strict';
  const { h, $, S, C, rng, seg, slider, check, lc, Store } = U;
  const { cap, row, lbl, nt, ttl, kpi, tok, tbl, BASE, MED, PUNC, segment, tfidf, cos } = window.M6;
  const dl = (name, csv) => { const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })); const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  const COL = ['#0e7a84', '#c8561b', '#2c67b5', '#6b49a8', '#bc3838', '#2c7a4b']; window.M6.COL = COL;

  // ================= P11 NMF =================

  // ================= P12 情感分析 =================
  (function () {
    const LEX = { 細心: 1, 親切: 1, 專業: 1, 乾淨: 1, 滿意: 1, 合理: 1, 清楚: 1, 久: -1, 太: -1, 吵: -1, 慢: -1, 混亂: -1, 貴: -1, 不耐煩: -1 };
    const ASP = [['護理人員', '護理態度'], ['護理師', '護理態度'], ['等待時間', '等待時間'], ['病房', '環境'], ['晚上', '環境'], ['醫師', '醫師說明'], ['批價', '行政流程'], ['費用', '費用']];
    const SEN = ['這次 住院 的 護理人員 很 細心 ， 不過 等待時間 實在 太 久 了 。', '病房 很 乾淨 ， 但是 晚上 很 吵 。', '醫師 說明 很 專業 ， 批價 櫃台 動線 混亂 。', '護理師 很 親切 ， 費用 也 合理 。'];
    let si = 0; const ctl = h('div'), out = h('div');
    function draw() { out.innerHTML = ''; const T = SEN[si].split(' '), tot = S.sum(T.map(t => LEX[t] || 0));
      const clauses = []; let cur = []; T.forEach(t => { if (['，', '。', '不過', '但是', '但'].includes(t)) { if (cur.length) clauses.push(cur); cur = []; } else cur.push(t); }); if (cur.length) clauses.push(cur);
      const asp = clauses.map(c => { const a = ASP.find(([k]) => c.includes(k)); return { a: a ? a[1] : '（未指明）', sc: S.sum(c.map(t => LEX[t] || 0)), c }; });
      out.append(h('div', { style: { padding: '8px', background: '#fff', border: '1px solid var(--line)', borderRadius: '8px', marginBottom: '8px' } }, T.map(t => tok(t, LEX[t] > 0 ? { bg: '#d7ecec', b: true } : LEX[t] < 0 ? { bg: '#fbe3df', b: true } : ASP.some(([k]) => k === t) ? { bd: C.blue } : {}))),
        h('div', { class: 'grid3' }, h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px', background: '#fff' } }, h('b', null, '① 字典法：整句加總'), h('div', { class: 'mono', style: { fontSize: '13px', margin: '6px 0' } }, T.filter(t => LEX[t]).map(t => `${t} ${LEX[t] > 0 ? '+' : ''}${LEX[t]}`).join('　') || '（沒有情感詞）'), h('div', null, `總分 ${tot} → `, h('span', { class: 'tag ' + (tot > 0 ? 'good' : tot < 0 ? 'bad' : 'gray') }, tot > 0 ? '正面' : tot < 0 ? '負面' : '中性')), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' } }, '看不出「對什麼」正負')),
          h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px', background: '#fff' } }, h('b', null, '② 傳統 ML：TF-IDF＋分類器'), h('div', { style: { fontSize: '13px', margin: '6px 0' } }, '需要幾百筆已標註的評論訓練；輸出整句一個正負機率。'), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)' } }, '△ 看得出整體偏向，同樣分不出「對什麼」')),
          h('div', { style: { border: '2px solid ' + C.accent, borderRadius: '10px', padding: '10px', background: '#fff' } }, h('b', null, '③ 面向情感分析'), ...asp.map(o => h('div', { style: { display: 'flex', justifyContent: 'space-between', margin: '4px 0', fontSize: '14px' } }, h('span', null, o.a), h('span', { class: 'tag ' + (o.sc > 0 ? 'good' : o.sc < 0 ? 'bad' : 'gray') }, o.sc > 0 ? '正面' : o.sc < 0 ? '負面' : '中性'))), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)' } }, '知道哪裡要改、哪裡維持'))),
        nt(`${tot <= 0 && asp.some(o => o.sc > 0) ? '字典法給整句「' + (tot < 0 ? '負面' : '中性') + '」——錯了：' : ''}這句話對「${asp.filter(o => o.sc > 0).map(o => o.a).join('、') || '—'}」是正面、對「${asp.filter(o => o.sc < 0).map(o => o.a).join('、') || '—'}」是負面。留言常在一句裡又誇又罵，想知道該改哪裡，就要分面向看。`), h('p', { class: 'ai' }, '本頁的面向分析是示意：以逗號與轉折詞切成子句、子句內找面向詞與情感詞。實務上用現代模型＋指定面向（M7），能處理更複雜的句子。')); }
    ctl.append(row(lbl('句子'), seg(SEN.map((s, i) => [i, s.replace(/ /g, '').slice(0, 12) + '…']), () => si, v => si = v, draw)));
    $('#w-senti').append(ctl, out); draw();
  })();

  // ================= P13 NER =================
  (function () {
    const DEF = '王小明先生於2027年3月5日至臺北護理健康大學附設醫院就診，診斷為第二型糖尿病，處方Metformin 500mg每日兩次。病歷號A123456，聯絡電話0912-345-678。家屬陳美華女士陪同，主訴口渴、多尿。';
    const DIAG = ['第二型糖尿病', '高血壓', '慢性腎臟病', '心房顫動', '慢性阻塞性肺病', '肺炎'], SUR = ['林志強', '張雅婷', '黃建宏', '吳淑芬'];
    const RULES = [['PER', '姓名', /([王陳林張李黃吳劉蔡楊許鄭謝郭洪][一-鿿]{1,2})(?=先生|女士|小姐)/g, C.bad], ['DATE', '日期', /\d{4}(?:年\d{1,2}月\d{1,2}日|[/-]\d{1,2}[/-]\d{1,2})/g, C.amber], ['ORG', '機構', /[一-鿿]{2,14}(?:醫院|診所)/g, C.blue], ['ID', '病歷號', /[A-Z]\d{6,8}/g, C.bad], ['TEL', '電話', /09\d{2}-\d{3}-\d{3}/g, C.bad], ['DRUG', '藥物', /[A-Z][a-z]+ ?\d+ ?mg/g, '#6b49a8'], ['DIAG', '診斷', new RegExp(DIAG.join('|'), 'g'), C.accent]];
    let text = DEF, mode = 'tag'; const ctl = h('div'), out = h('div'), ta = h('textarea', { rows: 3, style: { width: '100%', padding: '8px', fontSize: '14px' } }); ta.value = DEF; ta.oninput = () => { text = ta.value; draw(); };
    function draw() { out.innerHTML = ''; const ents = []; RULES.forEach(([k, n, re, c]) => { re.lastIndex = 0; let m; while ((m = re.exec(text))) { const s = m[1] || m[0], st = m.index; if (!ents.some(e => st < e.st + e.s.length && e.st < st + s.length)) ents.push({ k, n, s, st, c }); } }); ents.sort((a, b) => a.st - b.st);
      const pmap = {}; let pi = 0; const sur = e => { if (e.k === 'PER') { if (!pmap[e.s]) pmap[e.s] = SUR[pi++ % SUR.length]; return pmap[e.s]; } if (e.k === 'DATE') { const m = e.s.match(/(\d{4})/); return `${m[1]}年[日期]`; } if (e.k === 'ID') return 'Z' + String(100000 + (e.s.charCodeAt(1) * 7919) % 900000); if (e.k === 'TEL') return '09XX-XXX-XXX'; if (e.k === 'ORG') return '[某醫院]'; return e.s; };
      const sens = ['PER', 'DATE', 'ID', 'TEL', 'ORG'], parts = []; let p = 0; ents.forEach(e => { parts.push(text.slice(p, e.st)); const isS = sens.includes(e.k); const show = mode === 'tag' ? e.s : mode === 'redact' && isS ? `[${e.n}]` : mode === 'sur' && isS ? sur(e) : e.s; parts.push(h('span', { style: { background: mode === 'tag' || !isS ? e.c + '22' : '#e4eaf3', borderBottom: `2px solid ${e.c}`, padding: '0 2px', borderRadius: '3px' } }, show, mode === 'tag' ? h('sub', { style: { fontSize: '10px', color: e.c, marginLeft: '2px' } }, e.k) : '')); p = e.st + e.s.length; }); parts.push(text.slice(p));
      out.append(h('div', { style: { padding: '10px', background: '#fff', border: '1px solid var(--line)', borderRadius: '8px', lineHeight: '2', fontSize: '15px' } }, ...parts), h('div', { class: 'grid2', style: { marginTop: '8px' } }, tbl(['欄位', '值', '類型'], ents.map(e => [e.n, e.s, h('span', { style: { color: e.c, fontWeight: 700 } }, e.k)])),
        nt(mode === 'tag' ? '通用 NER 認得人名、日期、機構；診斷、藥物、劑量要用醫療專用模型或自訂規則。抽出來的欄位就能統計、查詢——這是病歷結構化。' : mode === 'redact' ? '遮蔽：直接換成 [姓名]、[日期]。最簡單，但看不出兩筆紀錄是不是同一個人。' : '代換：換成假的但格式一致的值；同一個人在全文中換成同一個假名（研究用途多半選代換，以保留關聯）。日期只留年；90 歲以上合成一組（HIPAA 規定超過 89 歲要合併）。', mode === 'tag' ? '' : 'warn'))); }
    ctl.append(ta, row(seg([['tag', '① 標記實體'], ['redact', '② 遮蔽 Redaction'], ['sur', '③ 代換 Surrogate']], () => mode, v => mode = v, draw), h('button', { class: 'btn sm', onclick: () => { ta.value = DEF; text = DEF; draw(); } }, '↺ 範例文字')));
    $('#w-ner').append(ctl, out, h('p', { class: 'ai' }, '本頁為規則式（正規表示式＋詞典）示範，範例為虛構。實務可用 ckiplab/bert-base-chinese-ner 等模型。HIPAA Safe Harbor 列出 18 類識別資訊；台灣另依個資法、人體研究法與 IRB。')); draw();
  })();

  // ================= P14 任務地圖 =================
  U.sorter('#w-taskmap', [['有 800 筆已標註的異常通報，要自動分類，且要能說明依據', '傳統（TF-IDF＋ML）', '有標註、要解釋、不用 GPU。'], ['沒有任何標註，想先把諮詢紀錄分成「醫療品質／行政流程／環境」', '現代（零樣本）', '只要想出類別名稱就能開始。'], ['把長篇交班紀錄濃縮成三句摘要', '現代（生成）', '傳統做不到；摘要可能加入原文沒有的內容，必須人工覆核。'], ['3,000 則問卷開放題，想知道大家在講什麼', '兩者皆可', '小資料 NMF；大資料或短句 BERTopic。'], ['從病歷抽出藥名與診斷', '兩者皆可', '規則＋詞典可起步；醫療 NER 模型更完整。'], ['判斷「否認胸痛」「疑似肺炎」這類否定與不確定語句', '現代（懂語序）', '詞袋處理不了；或先用否定規則補強。']], ['傳統（TF-IDF＋ML）', '現代（零樣本）', '現代（生成）', '現代（懂語序）', '兩者皆可'], '新方法不一定比較好。資料少、要解釋、沒有 GPU 時，傳統方法往往就是合適的選擇。');

  // ================= P15 相似度 =================
  (function () {
    const N = ['傷口滲液增加，予以換藥', '傷口乾淨無滲液，換藥後覆蓋', '主訴傷口疼痛，給予止痛藥', '家屬詢問出院後照顧方式', '已完成出院衛教，家屬了解'], SW = new Set(['後', '已', '無', '予以', '給予', '的']);
    const prep = t => segment(t, BASE).filter(w => !PUNC.has(w) && !SW.has(w));
    let q = '病人出院前家屬想了解怎麼照顧', th = .3; const ctl = h('div'), out = h('div'), inp = h('input', { type: 'text', style: { width: '100%', maxWidth: '420px', padding: '6px 8px' } }); inp.value = q; inp.oninput = () => { q = inp.value; draw(); };
    function draw() { out.innerHTML = ''; const docs = N.map(prep), T = tfidf(docs), M = T.M, Sm = M.map(a => M.map(b => cos(a, b)));
      const qt = prep(q), qv = T.V.map((w, j) => qt.filter(x => x === w).length * T.idf[j]), qs = M.map(v => cos(qv, v)), rank = qs.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
      const grp = N.map((_, i) => i); for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (Sm[i][j] >= th) { const a = grp[i], b = grp[j]; grp.forEach((g, k) => { if (g === b) grp[k] = a; }); }
      const gids = [...new Set(grp)];
      const t = h('table', { class: 'dt' }, h('tr', null, h('th', null, ''), N.map((_, i) => h('th', { style: { textAlign: 'center' } }, 'N' + (i + 1)))), Sm.map((r, i) => h('tr', null, h('td', { style: { fontWeight: 700, whiteSpace: 'nowrap' } }, `N${i + 1}`), r.map((v, j) => h('td', { style: { textAlign: 'center', fontFamily: 'var(--mono)', background: `rgba(13,107,103,${i === j ? .1 : v * .85})`, color: v > .5 && i !== j ? '#fff' : 'var(--ink)', outline: i !== j && v >= th ? '2px solid ' + C.amber : '', outlineOffset: '-2px' } }, v.toFixed(2))))));
      out.append(h('div', { class: 'grid2' }, h('div', null, N.map((n, i) => h('div', { style: { fontSize: '14px', padding: '3px 0' } }, h('b', { style: { color: COL[gids.indexOf(grp[i]) % 6] } }, `N${i + 1}　`), n, h('span', { class: 'mono', style: { fontSize: '12px', color: 'var(--muted)', marginLeft: '6px' } }, prep(n).join('｜')))), h('div', { style: { marginTop: '6px', fontSize: '13px' } }, `相似度 ≥ ${th} 就併成一群 → ${gids.length} 群：`, gids.map((g, k) => h('span', { class: 'tag', style: { marginRight: '4px', background: COL[k % 6] + '22', color: COL[k % 6] } }, N.map((_, i) => grp[i] === g ? 'N' + (i + 1) : null).filter(Boolean).join('、'))))), h('div', { class: 'tscroll' }, t)),
        h('div', { style: { marginTop: '10px' } }, ttl('檢索：輸入一個問題，找最相近的紀錄'), h('div', null, inp), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)', margin: '4px 0' } }, '斷詞後：' + (qt.join('｜') || '—')), ...rank.slice(0, 3).map(([v, i], k) => h('div', { style: { fontSize: '14px', padding: '2px 0' } }, `${k + 1}. N${i + 1}「${N[i]}」　`, h('b', { class: 'mono' }, v.toFixed(3))))),
        nt(rank[0][0] === 0 ? '查詢裡沒有任何詞出現在這五筆紀錄中——TF-IDF 只認得「一模一樣的詞」，不懂「醫生」和「醫師」是同一件事。M7 的嵌入向量解決的就是這個。' : '整個過程只用到 TF-IDF 向量之間的距離，不需要任何標籤。把問題與文件都變成向量、找最近的——這就是 M8「知識檢索」的原型，只是那裡改用嵌入向量。', rank[0][0] === 0 ? 'warn' : '')); }
    ctl.append(row(slider('分群門檻', .1, .8, .05, () => th, v => th = v, draw, v => (+v).toFixed(2))));
    $('#w-sim').append(ctl, out, h('p', { class: 'ai' }, '用迷你斷詞器即時計算，數字和講義第 44 頁相同（N1–N2 0.54、N4–N5 0.30、門檻 0.30）。實務用途：找重複（複製貼上）的紀錄、把幾千筆通報自動分群、找相似個案。')); draw();
  })();

  // ================= P16 Kappa =================

  // ================= P17 =================
  U.sorter('#w-chal', [['「否認胸痛」與「胸痛」在向量上幾乎一樣', '否定與不確定', '否定偵測規則（NegEx）或懂上下文的模型。'], ['「疑似肺炎」被當成確診', '否定與不確定', '不確定語氣也要標記。'], ['BP、血壓、Blood Pressure 被當成三個詞', '縮寫與同義詞', '建同義詞對照表，前處理時歸一。'], ['「二尖瓣脫垂」被切成二／尖／瓣／脫垂', '專有名詞被切碎', '自訂詞典。'], ['紀錄裡有病人姓名與病歷號', '個資與去識別化', '先用 NER 找出來遮蔽或代換，再做任何分析。'], ['HTN 和高血壓分開計數', '縮寫與同義詞', '同義詞歸一。']], ['否定與不確定', '縮寫與同義詞', '專有名詞被切碎', '個資與去識別化']);

  // ================= P18 =================
  $('#w-apps').append(tbl(['應用', '用到的方法', '資料從哪來', '難度'], [['病人滿意度開放題分析', '面向情感分析＋主題模型', '院內調查（需去識別化）或公開評論', '中'], ['異常事件通報自動分類', '斷詞＋TF-IDF＋分類器（或零樣本）', '通報敘述欄；可先用虛構資料建模', '中'], ['衛教需求盤點', '主題模型＋詞頻分析', '公開資料：線上問答平台的公開提問', '低'], ['護理紀錄品質稽核', '文件相似度（找複製貼上）＋規則檢查', '護理紀錄（需去識別化）', '中'], ['文獻回顧輔助', '關鍵詞抽取＋文件分群＋摘要', '公開資料：PubMed 摘要', '低'], ['長照需求分析', 'NER＋分群', '公開資料：長照公開問答、法規文件', '中']]), nt('標「公開資料」的三項適合當第一個專題。公開資料也可能夾著姓名、帳號，使用前先看平台的使用條款，再把能認出人的內容拿掉。講義第 65 頁的示意案例：星等只說「4.2 分，比上月低 0.3」；分面向看，才知道等待時間的負面比例從 12% 升到 31%，要先查這一項。'));
  (function () {
    const Q = [['① 資料拿得到嗎？合法嗎？', 'IRB、資料使用同意、去識別化通常比分析更花時間；先用公開資料把方法跑通', true], ['② 資料量夠嗎？', '分類要幾百筆有標註；主題模型要幾百篇；少於 100 筆人工讀完比較快', true], ['③ 我要的答案真的需要文字分析嗎？', '有時一個結構化欄位就能回答；先問「這個答案會改變什麼決策」', false], ['④ 結果要給誰看？看得懂嗎？', '給臨床看的要能解釋為什麼——會影響你選哪一代方法', false], ['⑤ 錯了會怎樣？', '高風險場景要留人工覆核；設計時就想好判錯的那幾筆誰會發現', false]];
    const A = {}; const out = h('div');
    function draw() { out.innerHTML = ''; Q.forEach(([q, d, gate], i) => out.append(h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', padding: '7px 4px', borderBottom: '1px solid var(--line)' } }, h('div', { style: { flex: 1 } }, h('b', null, q), gate ? h('span', { class: 'tag amber', style: { marginLeft: '6px' } }, '門檻題') : '', h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, d)), ...['是', '否'].map(v => { const b = h('button', { class: 'btn sm' + (A[i] === v ? ' on' : '') }, v); if (A[i] === v && v === '否') b.style.cssText = 'background:var(--bad);color:#fff;border-color:var(--bad)'; b.onclick = () => { A[i] = v; draw(); }; return b; }))));
      const fail = [0, 1].filter(i => A[i] === '否'), done = Object.keys(A).length === 5;
      out.append(nt(fail.length ? `${fail.map(i => Q[i][0].slice(0, 1)).join('、')} 沒過——這兩題決定「做不做得成」，過不了就先換題目，或改用人工閱讀。工具要配合資料量。` : done ? (A[2] === '否' ? '第 ③ 題答「否」：也許不需要文字分析——先確認一個結構化欄位能不能回答。' : '五題都想過了，可以開始。這五題不只適用於文字探勘，任何資料科學專案開始前都值得問一遍。') : '逐題回答。', fail.length ? 'bad' : done ? '' : 'warn')); }
    $('#w-five').append(out); draw();
  })();

  // ================= P19 =================
  (function () {
    const steps = ['開 M6_01，看 Text 物件怎麼建立', '執行 M6_08，看每一步怎麼處理文字', '逐一開關 Tokenize、Filter Stopwords、Stem，看詞表變化', '執行 M6_09，確認 3,089 筆去掉缺值後剩 2,994 筆', '找出詞表在哪一步建立。正式評估要在每折訓練資料內建', '看混淆矩陣：好評差評各幾筆？Recall 各是多少？', '用 Alexa.csv 跑 verify_M6.py，和講義第 57 頁對照'];
    const st = Store.get('m6:labs', {}); const out = h('div');
    function draw() { out.innerHTML = ''; steps.forEach((s, i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('m6:labs', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '8px', padding: '4px 0', fontSize: '14px', cursor: 'pointer' } }, c, h('span', { style: { textDecoration: c.checked ? 'line-through' : 'none' } }, `${i + 1}. ${s}`))); });
      out.append(h('div', { class: 'mono', style: { fontSize: '12px', color: 'var(--muted)' } }, '範例 ▸ ML (AI Studio) ▸ M6. NLP 與文字探勘/ M6_01_建立文字物件_example.rmp、Alexa.csv、M6_08_文字物件處理_JobPosts.rmp、M6_09_情緒分析_Amazonalexa.rmp；另有 M6_15_郵件分類_maildemo.rmp（和PART 05的手算比較）、M6_03_文件相似與分群_JobPosts.rmp（對應文件相似度）'), nt('預期：比較詞表大小與差評指標，觀察不同處理的影響；類別若不平衡，準確率會虛高。')); }
    $('#w-labs').append(out); draw();
  })();
  (function () {
    const M = ['(a) 空白切分', '(b) 小寫與斷詞', '(c) 去停用詞，保留否定', '(d) 同 c＋小詞典'], st = Store.get('m6:t1', {}); const out = h('div');
    function draw() { out.innerHTML = ''; const v = (i, k) => { const x = (st[i] || {})[k]; return x === '' || x == null ? null : +x; };
      const t = h('table', { class: 'dt' }, h('tr', null, ['設定', '準確率', 'Recall', 'F1', '與前一組相比（F1）'].map(c => h('th', null, c))), M.map((m, i) => { const inp = k => { const e = h('input', { type: 'number', step: 'any', min:0, max:1, 'aria-label':M[i]+' '+k, value: (st[i] || {})[k] ?? '', style: { width: '84px' } }); e.onchange = () => { if(!e.checkValidity()){e.reportValidity();return;} st[i] = { ...(st[i] || {}), [k]: e.value }; Store.set('m6:t1', st); draw(); }; return h('td', null, e); }; const d = i && v(i, 'f1') != null && v(i - 1, 'f1') != null ? v(i, 'f1') - v(i - 1, 'f1') : null;
        return h('tr', null, h('td', { style: { fontWeight: 600 } }, m), inp('acc'), inp('rec'), inp('f1'), h('td', { class: 'num ' + (d == null ? '' : d < 0 ? 'hl' : '') }, d == null ? '—' : (d > 0 ? '+' : '') + d.toFixed(3))); }));
      const ds = [1, 2, 3].map(i => v(i, 'f1') != null && v(i - 1, 'f1') != null ? [i, v(i, 'f1') - v(i - 1, 'f1')] : null).filter(Boolean);
      const msg = ds.length ? (() => { const b = ds.reduce((a, c) => c[1] > a[1] ? c : a), w = ds.filter(c => c[1] < 0); return `相鄰設定的 F1 差值最高：${M[b[0]]}（F1 ${b[1] >= 0 ? '+' : ''}${b[1].toFixed(3)}）。${w.length ? `反而變差的：${w.map(c => M[c[0]]).join('、')}——想想為什麼（例如停用詞表也刪掉了 back 這類有用的詞？）。` : ''}寫進那 200 字。`; })() : '填入四組實驗的結果（0–1）。其他條件固定，只改前處理。';
      const btn = h('button', { class: 'btn primary sm', onclick: () => dl('M6_任務一_前處理實驗.csv', '設定,準確率,差評 Recall,差評 F1\n' + M.map((m, i) => { const r = st[i] || {}; return [`"${m}"`, r.acc ?? '', r.rec ?? '', r.f1 ?? ''].join(','); }).join('\n')) }, '下載 CSV');
      out.append(row(btn, h('button', { class: 'btn sm', onclick: () => { M.forEach((_, i) => delete st[i]); Store.set('m6:t1', st); draw(); } }, '清除')), h('div', { class: 'tscroll' }, t), nt(msg)); }
    $('#w-t1').append(out); draw();
  })();
  (function () {
    const st = Store.get('m6:t2', { s: '病人主訴二尖瓣脫垂合併心房顫動\n病人有壓力性損傷需要換藥', d: '二尖瓣脫垂\n心房顫動\n壓力性損傷' }); const out = h('div');
    const ts = h('textarea', { rows: 6, style: { width: '100%', padding: '6px', fontSize: '14px' } }), td = h('textarea', { rows: 6, style: { width: '100%', padding: '6px', fontSize: '14px' } }); ts.value = st.s; td.value = st.d;
    const save = () => { st.s = ts.value; st.d = td.value; Store.set('m6:t2', st); draw(); }; ts.oninput = save; td.oninput = save;
    function draw() { out.innerHTML = ''; const S1 = st.s.split('\n').map(x => x.trim()).filter(Boolean), D = st.d.split('\n').map(x => x.trim()).filter(Boolean), R = S1.map(s => [s, segment(s, BASE).join('／'), segment(s, [...BASE, ...D]).join('／')]);
      const btn = h('button', { class: 'btn primary sm', onclick: () => dl('M6_任務二_斷詞前後對照.csv', '句子,預設詞典,加入自訂詞典\n' + R.map(r => r.map(x => `"${x}"`).join(',')).join('\n')) }, '下載 CSV');
      out.append(row(btn, h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, `${S1.length} 句（作業要 10 句）；自訂詞典 ${D.length} 個詞（作業至少 15 個）`)), tbl(['句子', '只用基本詞典', '加入自訂詞典'], R)); }
    $('#w-t2').append(h('div', { class: 'grid2' }, h('label', { style: { fontSize: '13px' } }, '句子（一行一句，虛構）', ts), h('label', { style: { fontSize: '13px' } }, '自訂詞典（一行一詞）', td)), out); draw();
  })();
  (function () {
    const T = [['任務一　前處理的影響實驗（40%）', 'Alexa.csv 和 verify_M6.py。用相同五折切分比較四組前處理，記錄準確率、差評 Recall 與 F1，寫 200 字分析。', 'PART 02、04'], ['任務二　中文斷詞與自訂詞典（35%）', '自寫 10 句含醫護術語的虛構句子 → jieba 預設斷詞 → 自訂詞典至少 15 個詞重新斷詞 → 前後對照表＋150 字', 'PART 03'], ['任務三　主題模型探索（25%）', '公開中文評論或問卷開放題（≥ 300 筆；找不到就用資料包的 satisfaction_demo.csv）→ NMF（改 topic_M6.py）或 AI Studio LDA，主題數 3、5、8 → 人工命名並說明依據 → 150 字', 'PART 06']];
    const st = Store.get('m6:tasks', {}); const out = h('div');
    function draw() { out.innerHTML = ''; T.forEach(([t, d, p], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('m6:tasks', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '8px 4px', borderBottom: '1px solid var(--line)', cursor: 'pointer' } }, c, h('div', { style: { flex: 1 } }, h('b', { style: { textDecoration: st[i] ? 'line-through' : 'none' } }, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d)), h('span', { class: 'tag gray', style: { alignSelf: 'flex-start' } }, p))); });
      out.append(h('p', { class: 'ai' }, `已完成 ${T.filter((_, i) => st[i]).length} / 3。繳交：PDF 一份（流程截圖與結果表），檔名 M6_學號_姓名.pdf；W12 上課前。★ 一律使用公開資料集或虛構資料。`)); }
    $('#w-tasks').append(out); draw();
  })();

  // ================= P20 =================
  $('#w-repr').append(tbl(['面向', '詞頻／TF-IDF（M6）', '詞向量 Word2Vec', '上下文向量 BERT（M7）'], [['維度', '幾千～幾萬（稀疏）', '300 左右（稠密）', '768 以上（稠密）'], ['同義詞', '看不出關係', '位置相近', '位置相近'], ['一詞多義', '無法區分', '無法區分', '可以區分（看上下文）'], ['語序', '丟失（N-gram 可部分補救）', '丟失', '保留'], ['可解釋性', '高：每一欄就是一個詞', '中', '低'], ['算力需求', '很低', '低', '高']]), nt('M6 → M7 → M8 是同一條線：Tokenization 是斷詞的進階版、Embedding 是 TF-IDF 的進階版；M8 的 RAG 就是文件檢索、切塊就是文本前處理、召回就是相似度計算。沒有哪一種最好，看資料量、算力、個資限制和要不要解釋。'));
  U.flashcards('#w-cards', [["自然語言處理", "Natural Language Processing, NLP", "讓電腦處理與理解人類語言的技術領域"], ["文字探勘", "Text Mining", "從非結構化文字中萃取有用資訊與模式"], ["語料庫", "Corpus", "用於分析或訓練的文本集合"], ["斷詞／分詞", "Word Segmentation / Tokenization", "把連續文字切成詞；中文沒有空格，所以特別難"], ["自訂詞典", "User Dictionary", "補上斷詞器沒收錄的專有名詞；醫療文本一定要補"], ["停用詞", "Stop Words", "沒有實質意義的高頻詞；小心否定詞也被列進去"], ["詞形還原", "Lemmatization", "把詞還原為原形（running → run）；主要用於英文"], ["詞幹提取", "Stemming", "用規則截去詞尾，較粗糙，可能切壞字根"], ["詞性標註", "Part-of-Speech Tagging, POS", "標出名詞、動詞等詞性，可用來篩選"], ["向量化", "Vectorization", "把文字轉成數值形式，供機器學習使用"], ["詞袋模型", "Bag of Words, BoW", "只計次數、不管語序的文本表示法"], ["文件—詞矩陣", "Document-Term Matrix, DTM", "列為文件、欄為詞的矩陣，值可為次數或權重"], ["詞頻", "Term Frequency, TF", "某個詞在一篇文件裡出現幾次"], ["逆文件頻率", "Inverse Document Frequency, IDF", "出現在越少文件的詞權重越高"], ["TF-IDF", "Term Frequency–Inverse Document Frequency", "詞頻乘以逆文件頻率，常用來比較詞在各篇的重要程度"], ["稀疏矩陣", "Sparse Matrix", "大多數格子是 0 的矩陣，DTM 就是典型例子"], ["N-gram", "N-gram", "連續 N 個詞的組合，可部分保留語序資訊"], ["樸素貝氏", "Naive Bayes", "假設詞和詞互不影響的分類器，簡單又常常夠用"], ["拉普拉斯平滑", "Laplace Smoothing", "分子加 1、分母加 k，避免機率為零"], ["主題模型", "Topic Modeling", "從無標籤文本中找出潛在主題"], ["非負矩陣分解", "Non-negative Matrix Factorization, NMF", "把 DTM 分解為文件—主題與主題—詞兩矩陣"], ["潛在狄利克雷分配", "Latent Dirichlet Allocation, LDA", "機率式主題模型，一文可屬多主題"], ["情感分析", "Sentiment Analysis", "判斷文本的情緒傾向"], ["面向情感分析", "Aspect-Based Sentiment Analysis, ABSA", "針對每個面向分別判斷好惡，適合分析滿意度"], ["命名實體辨識", "Named Entity Recognition, NER", "找出並標記人名、地名、日期、藥名等實體"], ["否定偵測", "Negation Detection", "辨認「否認」「無」等否定語句"], ["去識別化", "De-identification", "移除或代換可識別個人身分的資訊"], ["零樣本分類", "Zero-shot Classification", "不需標註資料，只要給類別名稱，就由預訓練模型分類"], ["少樣本學習", "Few-shot Learning", "在提示中放幾個例子，引導模型完成任務"], ["摘要生成", "Summarization", "把長紀錄縮成重點；生成的摘要一定要人工確認"], ["餘弦相似度", "Cosine Similarity", "用兩個向量的夾角衡量相近程度（M8 檢索也用）"], ["標註一致性係數", "Cohen's Kappa (κ)", "扣掉碰巧一致後，兩人標註有多一致；低於 0.6 先修手冊"], ["詞嵌入向量", "Word / Contextual Embedding", "把詞或句子變成較短的向量，意思相近的位置相近"], ["jieba 結巴斷詞", "jieba Word Segmenter", "輕量的開源中文斷詞套件，醫療文本要加自訂詞典"], ["中研院詞庫模型", "CKIP Transformers", "用臺灣繁體語料訓練，提供斷詞、詞性標註與 NER"], ["預訓練推論管線", "Hugging Face Pipeline / spaCy", "用幾行程式呼叫預訓練模型，或處理一般 NLP 流程"]]);
  U.finalQuiz('#w-final', [
    ['醫療場域今天仍大量使用規則式與 TF-IDF，主要原因是？', ['比較準', '可解釋、可稽核、不用算力', '比較新', '法規規定'], 1, '新的沒有淘汰舊的。', 'p01'],
    ['預設中文停用詞表最容易在醫療文本造成什麼問題？', ['詞太多', '把否定詞刪掉，分不出「有」與「沒有」', '斷詞變慢', '數字被刪'], 1, '先做否定標記，再去停用詞。', 'p02'],
    ['「二尖瓣脫垂」被切成四段，先做什麼最划算？', ['換深度模型', '加入自訂詞典', '改用英文', '去停用詞'], 1, '詞典沒有的術語就會切錯，先補詞典。', 'p03'],
    ['四篇病歷中「病人」出現在 3 篇，用 sklearn 公式 idf = ?', ['ln(5/4)+1 = 1.223', 'ln(4/3) = 0.288', '3/4', '1.916'], 0, '出現越多篇，權重越低。', 'p05'],
    ['詞袋模型最大的限制是？', ['太慢', '丟失語序', '不能用中文', '需要 GPU'], 1, '只記次數，看不出「否認」在說「胸痛」。', 'p04'],
    ['否定範圍標記沒有設邊界，「否認胸痛，主訴頭痛」會？', ['正確', '把頭痛也標成否定', '把否認刪掉', '無法執行'], 1, '標點與轉折詞是天然邊界。', 'p07'],
    ['Naive Bayes 例子中 P(spam)=0.4，P(免費|spam)=0.667，P(會議|spam)=0.167，不含會議時 spam 分數 = ?', ['0.0445', '0.2222', '0.2668', '0.798'], 1, '0.4 × (4/6) × (5/6) ≈ 0.2222。', 'p09'],
    ['異常事件分類準確率 93.7%，但全猜「否」也有 92%，應優先看？', ['準確率', 'Recall', '訓練時間', '詞彙量'], 1, '準確率看不出漏掉幾筆。Recall ＝ 抓到的 ÷ 實際有的；再搭配 Precision 一起看。', 'p10'],
    ['主題模型跑出「疼痛 止痛 不適 部位 加劇」，主題名稱由誰決定？', ['演算法', '你（領域知識）', 'TF-IDF', '隨機'], 1, '演算法只給詞的組合。', 'p11'],
    ['病人滿意度開放題最適合哪種情感分析？', ['整句字典法', '面向情感分析', '不用分析', '只看星等'], 1, '一句話裡通常同時誇跟罵。', 'p12'],
    ['研究用途的去識別化多半選「代換」而非「遮蔽」，因為？', ['比較快', '保留「同一個人」的關聯', '比較安全', '法規要求'], 1, '同一個人換成同一個假名。', 'p13'],
    ['兩人標註一致率 85%、期望一致率 51%，κ ≈ ?', ['0.34', '0.69', '0.85', '0.51'], 1, '(0.85 − 0.51) / (1 − 0.51) = 0.694。', 'p16'],
  ]);
  (function () {
    const R = [['你看得懂這些文字', '醫院裡很多線索寫在文字裡。', 'p01'], ['三個時代並存', '規則式與 TF-IDF 可稽核。', 'p01'], ['大部分時間花在前處理', '詞切錯了，後面都會受影響。', 'p03'], ['先補自訂詞典', '詞典沒有的術語會被切碎。', 'p03'], ['TF-IDF 讓稀有詞浮出來', '「病人」權重最低。', 'p05'], ['先否定標記、再去停用詞', 'bigram → 否定標記 → 才換模型。', 'p07'], ['Naive Bayes 天真但好用', '資料少時先試它。', 'p09'], ['主題名字是你取的', '主題是探索起點，不是結論。', 'p11'], ['κ < 0.6 先修手冊', '標註不一致，評估分數也不可信。', 'p16']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步：'), 'M7 生成式 AI 基礎：從 Transformer 到 LLM。', h('a', { href: '../m7/', style: { fontWeight: 600 } }, '前往 M7 互動頁 →'), '　', h('a', { href: '../' }, '回到課程首頁')));
  })();
})();
