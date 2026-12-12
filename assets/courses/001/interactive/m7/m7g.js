/* M7 第四輪（2026-12-12）：w-embtrap（p07 Embedding 的三個陷阱：像≠有答案）、w-ruler5（p11 看懂規格表的五把尺） */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const card = (...c) => h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 14px', background: 'var(--paper)', marginTop: '8px' } }, ...c);

  /* ========== P07 Embedding 的三個實務陷阱（講義第 29 頁） ========== */
  (function () {
    const el = $('#w-embtrap'); if (!el) return;
    const P = [
      ['A', '第 4 級的評估標準：日常生活活動需他人部分協助、經照管專員評估認定。', .89, false, false],
      ['B', '各級每月照顧及專業服務給付額度上限如附表：第 4 級每月 18,580 元。', .81, true, true],
      ['C', '第 4 級個案可申請居家服務、日間照顧與家庭托顧。', .78, false, false],
      ['D', '交通接送服務依縣市距離分四類，額度另計。', .64, false, true],
      ['E', '喘息服務每年額度依 CMS 等級核定。', .61, false, true]];
    let mode = 'top1'; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { style: { fontSize: '15px', margin: '2px 0 8px' } }, h('b', null, '使用者問：'), '「第 4 級的給付額度是多少？」'));
      out.append(h('div', { class: 'row' }, seg([['top1', '只取 Top-1（向量相似度）'], ['top3', 'Top-3'], ['hybrid', '混合檢索（向量＋關鍵字「額度」）']], () => mode, v => mode = v, draw)));
      const score = p => mode === 'hybrid' ? p[2] * .7 + (p[4] ? .3 : 0) + (/第 4 級/.test(p[1]) ? .1 : 0) : p[2];
      const ranked = P.slice().sort((a, b) => score(b) - score(a)), k = mode === 'top1' ? 1 : 3, picked = ranked.slice(0, k), hit = picked.some(p => p[3]);
      const list = h('div');
      ranked.forEach((p, i) => { const on = i < k; list.append(h('div', { style: { display: 'grid', gridTemplateColumns: '38px 1fr 130px', gap: '10px', alignItems: 'center', padding: '7px 10px', marginTop: '6px', borderRadius: '8px', border: '1.5px solid ' + (on ? (p[3] ? C.good : C.amber) : 'var(--line)'), background: on ? (p[3] ? '#eef7f1' : '#fdf6ec') : '#fff', opacity: on ? 1 : .6 } },
        h('b', { style: { fontSize: '16px' } }, p[0]), h('span', { style: { fontSize: '14px' } }, p[1], p[3] ? h('span', { class: 'tag good', style: { marginLeft: '6px' } }, '答案在這') : ''),
        h('div', null, h('div', { style: { height: '10px', background: '#ebe7de', borderRadius: '5px' } }, h('div', { style: { width: Math.min(100, score(p) * 100) + '%', height: '10px', background: on ? C.accent : C.gray, borderRadius: '5px' } })), h('div', { style: { fontSize: '12px', color: 'var(--muted)', fontFamily: 'var(--mono)' } }, (mode === 'hybrid' ? '混合分數 ' : '相似度 ') + score(p).toFixed(2))))); });
      out.append(list);
      out.append(h('div', { class: 'kpi', style: { margin: '8px 0' } }, h('div', null, h('div', { class: 'k' }, '送給 LLM 的段落'), h('div', { class: 'v' }, picked.map(p => p[0]).join('、'))), h('div', null, h('div', { class: 'k' }, '答案有沒有被召回'), h('div', { class: 'v ' + (hit ? 'good' : 'bad') }, hit ? '有' : '沒有'))));
      out.append(note(mode === 'top1' ? '段落 A 用字和問題幾乎一樣（0.89），排第一，但裡面沒有額度；答案在用字較不同的 B（0.81）。只取 Top-1，LLM 拿不到答案，就可能自己編一個數字——這就是 M8「召回對了、答案不對」的根源。' : mode === 'top3' ? 'Top-3 把 B 也帶進來，答案有了；代價是上下文變長，而且還要靠 LLM 從三段裡挑對。' : '加上關鍵字「額度」的混合檢索後，B 直接排到第一。像「額度、劑量、日期」這類要精確數字的問題，最適合混合檢索或表格欄位查詢。', hit ? '' : 'bad'));
      out.append(card(h('b', null, '另外兩個陷阱'), h('ul', { style: { margin: '4px 0 0 1.2em', padding: 0, fontSize: '14px' } }, h('li', null, '中文要選對嵌入模型：英文語料訓練的模型處理中文明顯變差，看模型卡是否支援中文（如 bge-m3、multilingual-e5）。'), h('li', null, '換嵌入模型＝全部重算：不同模型的向量不在同一個空間，Dify 換嵌入模型時整個知識庫要重新索引、重新計費。'))));
      out.append(src('段落 A、B 與相似度 0.89／0.81 取自講義 M7 第 29 頁（示意）；C、D、E 與混合分數為教學補充。'));
    }
    el.append(out); draw();
  })();

  /* ========== P11 看懂規格表的五把尺（講義第 44 頁） ========== */
  (function () {
    const el = $('#w-ruler5'); if (!el) return;
    const RU = ['① 參數量', '② 訓練資料', '③ 上下文長度', '④ 多模態', '⑤ 推理思考鏈'];
    const MODELS = [['模型甲', '4B 輕量', '繁中醫療比重高', '128K', '文字', '無'], ['模型乙', '14B 筆電可跑', '通用多語', '128K', '文字＋影像', '無'], ['模型丙', '大型 MoE（雲端）', '兆級通用語料', '1M', '文字＋影像＋語音', '有（慢、貴 5–20 倍）']];
    const TASK = [
      { n: '院內衛教問答（病歷不可出院）', need: [0, 1], pick: 0, why: '資料不能上雲，先看參數量能不能在院內機器跑，再看繁中醫療語料。甲夠用；別為簡單問答開推理模型。' },
      { n: '藥袋／檢驗單拍照轉文字', need: [3, 0], pick: 1, why: '關鍵是多模態（影像）。乙支援影像又能在筆電跑，比丙便宜也不必上傳照片。' },
      { n: '長照給付多步試算 Agent', need: [4, 2], pick: 2, why: '要拆解條件、對照法規、產出結論，推理思考鏈決定 Agent 品質；上下文也要夠長放規定。丙最合適，但慢又貴，只在這類任務開。' },
      { n: '把一整本 300 頁病歷丟進去問', need: [2], pick: -1, why: '標稱 1M Token 不代表全都記得住——上下文有 U 型記憶曲線，中間最容易被忽略。正解是 M8 的 RAG 精準檢索，而不是塞滿上下文。' }];
    let ti = 0; const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }, TASK.map((t, i) => { const b = h('button', { class: 'btn' + (i === ti ? ' primary' : '') }, t.n); b.onclick = () => { ti = i; draw(); }; return b; })));
      const t = TASK[ti];
      const tb = h('table', { class: 'dt', style: { marginTop: '10px' } }, h('tr', null, h('th', null, '把尺'), MODELS.map((m, j) => h('th', { style: j === t.pick ? { background: '#d8eeea', color: 'var(--accent-ink)' } : null }, m[0] + (j === t.pick ? ' ✓' : '')))),
        RU.map((r, i) => h('tr', null, h('td', { style: { fontWeight: t.need.includes(i) ? 700 : 400, color: t.need.includes(i) ? C.bad : 'var(--ink)' } }, r + (t.need.includes(i) ? '　★這題要看' : '')), MODELS.map((m, j) => h('td', { class: t.need.includes(i) ? 'hl' : '', style: { whiteSpace: 'normal' } }, m[i + 1])))));
      out.append(h('div', { class: 'tscroll' }, tb));
      out.append(note(t.why + ' 不要背「今天哪個模型排第一」——榜首每隔幾個月就換；學會這五把尺，任何新模型發布都能在 2 分鐘內判斷適不適合你的專案。'));
      out.append(src('模型甲、乙、丙為虛構規格，用來練習判讀；實際選型請以各家最新 Model Card 為準。對應講義 M7 第 44 頁。'));
    }
    el.append(out); draw();
  })();
})();
