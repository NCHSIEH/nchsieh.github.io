/* M6 第四輪（2026-12-12）：w-negladder（p07 挽救語序的四階處方）、w-deliver（p10 交付分類結果的清單） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, Store } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const chip = (t, col, strike) => h('span', { style: { display: 'inline-block', padding: '2px 9px', margin: '3px 4px 3px 0', borderRadius: '999px', fontSize: '13.5px', fontWeight: 600, background: col === 'neg' ? '#e8f0fa' : col === 'pos' ? '#fdecea' : '#eef4f3', color: col === 'neg' ? C.blue : col === 'pos' ? C.bad : C.accent, border: '1px solid ' + (col === 'neg' ? C.blue : col === 'pos' ? C.bad : C.accent), textDecoration: strike ? 'line-through' : 'none' } }, t);

  /* ========== P07 挽救語序的四階處方（講義第 28 頁） ========== */
  (function () {
    const el = $('#w-negladder'); if (!el) return;
    const SENT = [
      { t: '病人否認胸痛、心悸、呼吸困難及頭暈。', tok: ['病人', '否認', '胸痛', '、', '心悸', '、', '呼吸困難', '及', '頭暈', '。'], sym: ['胸痛', '心悸', '呼吸困難', '頭暈'], neg: ['胸痛', '心悸', '呼吸困難', '頭暈'] },
      { t: '無發燒，但有咳嗽及喉嚨痛。', tok: ['無', '發燒', '，', '但', '有', '咳嗽', '及', '喉嚨痛', '。'], sym: ['發燒', '咳嗽', '喉嚨痛'], neg: ['發燒'] },
      { t: '主訴頭暈，否認跌倒，今晨有嘔吐。', tok: ['主訴', '頭暈', '，', '否認', '跌倒', '，', '今晨', '有', '嘔吐', '。'], sym: ['頭暈', '跌倒', '嘔吐'], neg: ['跌倒'] }];
    const NEGW = ['否認', '無', '沒有', '未'], STOP = ['，', '。', '但', '；'];
    const LV = [['u', '詞袋（Unigram）'], ['b', '① N-gram（加 Bigram）'], ['n', '② NegEx 否定範圍'], ['d', '③ 依存句法'], ['t', '④ Transformer']];
    let si = 0, lv = 'b'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg(SENT.map((x, i) => [String(i), `例 ${i + 1}`]), () => String(si), v => si = +v, draw)));
      const S = SENT[si];
      out.append(h('div', { style: { fontSize: '17px', fontWeight: 700, margin: '8px 0' } }, S.t));
      out.append(h('div', { class: 'row' }, seg(LV, () => lv, v => lv = v, draw)));
      // 依層級決定每個症狀判成陰或陽
      const judged = {}; S.sym.forEach(x => judged[x] = 'pos');
      const feats = [];
      if (lv === 'u') S.tok.filter(t => !STOP.includes(t) && t !== '、' && t !== '及').forEach(t => feats.push([t, S.sym.includes(t) ? 'pos' : '']));
      if (lv === 'b') { const tk = S.tok.filter(t => t !== '、' && t !== '及'); tk.forEach((t, i) => { if (STOP.includes(t)) return; feats.push([t, S.sym.includes(t) ? 'pos' : '']); const nx = tk[i + 1]; if (nx && !STOP.includes(nx)) { const isNeg = NEGW.includes(t) && S.sym.includes(nx); feats.push([t + '_' + nx, isNeg ? 'neg' : '']); if (isNeg) judged[nx] = 'neg'; } }); }
      if (lv === 'n') { let inNeg = false; S.tok.forEach(t => { if (NEGW.includes(t)) { inNeg = true; return; } if (STOP.includes(t)) { inNeg = false; return; } if (t === '、' || t === '及') return; if (S.sym.includes(t)) { feats.push([(inNeg ? 'NEG_' : '') + t, inNeg ? 'neg' : 'pos']); if (inNeg) judged[t] = 'neg'; } else feats.push([t, '']); }); }
      if (lv === 'd' || lv === 't') { S.neg.forEach(x => judged[x] = 'neg'); S.sym.forEach(x => feats.push([(judged[x] === 'neg' ? '否定 → ' : '') + x, judged[x]])); }
      const wrong = S.sym.filter(x => (judged[x] === 'neg') !== S.neg.includes(x));
      out.append(h('div', { style: { marginTop: '10px', fontSize: '13px', color: 'var(--muted)' } }, '模型看到的特徵：'), h('div', null, feats.map(([t, c]) => chip(t, c))));
      out.append(h('div', { style: { marginTop: '8px', fontSize: '13px', color: 'var(--muted)' } }, '每個症狀最後被判成（藍＝陰性、紅＝陽性；刪除線＝判錯）：'), h('div', null, S.sym.map(x => chip(x + (judged[x] === 'neg' ? '：無' : '：有'), judged[x], (judged[x] === 'neg') !== S.neg.includes(x)))));
      const cost = { u: '零成本', b: '極低：改 1 個參數 ngram_range=(1, 2)', n: '低：約 10 行規則或套 negspacy', d: '中高：需句法模型', t: '高：需 GPU 或雲端，成本高很多' }[lv];
      const msg = { u: '純詞袋分不出「無胸痛」與「胸痛」——否定詞跟症狀被拆成兩個獨立的詞。', b: S.neg.length > 1 ? '開了 Bigram 只救回緊鄰否定詞的第一個症狀（「否認_胸痛」），後面的心悸、呼吸困難、頭暈仍被判成陽性。' : 'Bigram 剛好救回緊鄰的那一個否定。但只要否定詞後面隔了不只一個詞，就抓不到。', n: 'NegEx 從否定詞開始、遇到標點或「但」為止，範圍內的症狀全部加上 NEG_ 前綴——一個否定詞修飾好幾個症狀也能處理。很便宜，建議先做這一階；但還是會漏，要抽查。', d: '依存句法理論上最精確，但病歷多為破碎短句與省略句，句法樹常解析失敗，實務較少單獨使用。', t: '語序與轉折理解力最強，但看不到單一詞的權重，也要較多算力。' }[lv];
      out.append(h('div', { class: 'kpi', style: { margin: '8px 0' } }, h('div', null, h('div', { class: 'k' }, '判錯的症狀'), h('div', { class: 'v ' + (wrong.length ? 'bad' : 'good') }, wrong.length + ' / ' + S.sym.length)), h('div', null, h('div', { class: 'k' }, '工程成本'), h('div', { class: 'v', style: { fontSize: '14px' } }, cost))));
      out.append(note(msg + ' 務實升級階梯：先開 Unigram＋Bigram（至少出現在 3 篇才保留，min_df=3）→ 加 10 行 NegEx → 還不夠才換 BERT／LLM（M7）。'));
      out.append(src('對應講義 M6 第 28 頁；NegEx：Chapman et al.（2001）、ConText：Harkema et al.（2009）。依存句法與 Transformer 兩階在此以理想結果示意。'));
    }
    el.append(out); draw();
  })();

  /* ========== P10 交付一份文本分類結果，該附上什麼（講義第 41 頁） ========== */
  (function () {
    const el = $('#w-deliver'); if (!el) return;
    const MUST = [['混淆矩陣，不是只有準確率', '只給「準確率 92%」，看不出漏掉的是哪一類'], ['Precision／Recall／F1，並說明優先哪一個、為什麼', '漏報高風險通報與多看一筆的代價不同'], ['類別分布', '讓人看得出不平衡程度：92% 可能只是全猜多數類'], ['模型看重的前十個詞', '「病人」「今日」排前面，代表模型學到雜訊'], ['誤判案例：各挑 3–5 筆假陽性與假陰性，附原文', '看原文最快找到否定詞、斷詞錯誤的問題']];
    const PLUS = [['與基準線比較', '全猜多數類、關鍵字規則各是多少'], ['不同子群的表現', '不同科別、不同時期會不會掉'], ['標註一致性（Kappa）', '兩人標註有多一致'], ['失效情況的誠實說明', '例如遇到新的縮寫或新的通報表單就會變差'], ['上線後怎麼監測', '準確率掉了誰會發現——最常被忘記的一項']];
    const st = Store.get('m6:deliver', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      const sec = (title, list, pre, col) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: '#fff' } }, h('b', { style: { color: col } }, title), ...list.map(([t, d], i) => { const k = pre + i; const c = h('input', { type: 'checkbox' }); c.checked = !!st[k]; c.onchange = () => { st[k] = c.checked; Store.set('m6:deliver', st); draw(); }; return h('label', { style: { display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '5px 0', borderTop: '1px solid var(--line)', fontSize: '14.5px' } }, c, h('span', null, h('span', { style: { fontWeight: 600 } }, t), h('br'), h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, d))); }));
      out.append(h('div', { class: 'grid2' }, sec('一定要有的五樣', MUST, 'm', C.bad), sec('加上這些，別人會更信任你', PLUS, 'p', C.accent)));
      const nm = MUST.filter((_, i) => st['m' + i]).length, np = PLUS.filter((_, i) => st['p' + i]).length;
      out.append(note(nm < MUST.length ? `一定要有的還缺 ${MUST.length - nm} 項。缺任何一項，看報告的人都無法判斷這個分類器能不能用。` : np < 3 ? `一定要有的都有了（加分項 ${np}/5）。建議至少補「基準線比較」與「上線後怎麼監測」。` : `一定要有的都齊了、加分項 ${np}/5。語言會變、業務會變，今天準的模型半年後可能就不準了——監測計畫要寫清楚誰負責。`, nm < MUST.length ? 'warn' : ''));
      out.append(src('對應講義 M6 第 41 頁；勾選狀態只存在你的瀏覽器，可當作業交件前的自我檢核。'));
    }
    el.append(out); draw();
  })();
})();
