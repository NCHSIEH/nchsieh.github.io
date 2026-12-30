/* Dify 手冊逐步動畫（2026-12-30）：w-memory、w-paramflow、w-sep、w-hybrid、w-flow、w-gates、w-template，和封面的等級測試
   資料、判斷與計算和原版相同，只改呈現方式；文字修正見執行紀錄。 */
(function () {
  'use strict';
  const { h, $, C, seg, slider } = U, { player, autoplay, RM } = Motion, { row, lbl, nt, kpi, tbl, ul, box, fmt, CAPS, codeOriginal, codeFixed } = window.DIFY;
  const OR = '#e08a2c';
  document.head.append(h('style', null, `
.dfx-hide{visibility:hidden}
.dfx-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px 14px}
.dfx-two>.hd{font-weight:700;font-size:15px;padding:6px 10px;border-radius:8px;align-self:stretch}
.dfx-two>.cap{font-size:13px;color:var(--muted);margin-top:4px}
.dfx-m{display:flex;gap:8px;align-items:baseline;font-size:14px;line-height:1.55;border-radius:9px;padding:6px 10px;border:1.5px solid;transition:opacity .35s,background .35s,border-color .35s;overflow-wrap:anywhere}
.dfx-m small{flex:0 0 118px;font-size:12.5px;color:inherit;opacity:.9}
.dfx-m.wait{opacity:0}
.dfx-m.skip{background:#fff;border:1.5px dashed #b9c7da;color:#6b7d97}
.dfx-m.his{background:#dff0ec;border-color:#8cc3c4}
.dfx-m.cur{background:#fff3df;border-color:${OR}}
.dfx-a{font-size:14.5px;line-height:1.55;border-radius:10px;padding:8px 11px;background:#14274a;color:#eaf2ff;transition:opacity .3s}
.dfx-a.no{background:#7d2a2a}.dfx-a small{display:block;font-size:12px;color:#ffd08a}.dfx-a.no small{color:#ffd9cf}
.dfx-tk{display:grid;grid-template-columns:52px minmax(0,1fr) 34px;gap:4px 8px;align-items:center;font-size:13px;align-self:start}
.dfx-tk i{display:block;height:12px;border-radius:4px;background:#e6edf7;overflow:hidden}.dfx-tk i b{display:block;height:100%;width:0;border-radius:4px;transition:width .6s}
.dfx-tk span{font-family:var(--mono);text-align:right}
.dfx-doc{font-size:14.5px;line-height:1.9;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:#fff;white-space:pre-wrap;overflow-wrap:anywhere}
.dfx-doc span{transition:background .4s;border-radius:3px;padding:2px 0}.dfx-doc.cut span.o{background:#e3ecf8}.dfx-doc.cut span.e{background:#f3f7fd}
.dfx-doc i{font-style:normal;color:${C.bad};font-size:0;opacity:0;transition:opacity .4s}.dfx-doc.cut i{opacity:1;font-size:12px}
.dfx-doc mark,.dfx-cs mark{border-radius:3px;padding:0 1px;color:inherit}
.dfx-cs{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin:0 0 10px}
.dfx-cs>div{border:2px solid #d3dce9;border-radius:9px;background:#fff;padding:6px 10px;font-size:13.5px;line-height:1.55;white-space:pre-wrap;transition:opacity .35s,border-color .35s,background .35s}
.dfx-cs .hd{font-family:var(--mono);font-size:12px;color:var(--muted)}.dfx-cs .hd em{font-style:normal;transition:opacity .3s}
.dfx-0 .dfx-cs>div{opacity:0}.dfx-0 em,.dfx-1 em{opacity:0}
.dfx-2 .dfx-cs>.far,.dfx-3 .dfx-cs>.far{opacity:.45}
.dfx-2 .dfx-cs>.ok,.dfx-3 .dfx-cs>.ok{border-color:${C.good};background:var(--good-soft)}
.dfx-2 .dfx-cs>.no,.dfx-3 .dfx-cs>.no{border-color:${C.bad};background:var(--bad-soft)}
.dfx-3 .dfx-cs>.got{box-shadow:0 0 0 3px ${OR}}
.dfx-see{border:1.5px solid ${OR};border-radius:10px;padding:8px 12px;background:#fffaf2;font-size:14px;transition:opacity .35s}
.dfx-see ul{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:4px 8px}.dfx-see li{border-radius:6px;padding:2px 8px}
.dfx-q{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.dfx-q>div{border:1px solid var(--line);border-radius:11px;background:#fff;padding:10px 12px}
.dfx-q .why{font-size:13.5px;line-height:1.55;color:var(--muted);margin-top:6px}
.dfx-b{display:grid;grid-template-columns:34px minmax(0,1fr) 78px;gap:0 8px;align-items:center;font-size:13.5px;height:32px}
.dfx-b .tr{position:relative;height:18px;border-radius:4px;background:#edf2f9}
.dfx-b .tr b{position:absolute;top:0;bottom:0;left:0;width:0;transition:width .6s,left .6s;border-radius:4px}
.dfx-b .tr u{position:absolute;top:-6px;bottom:-6px;width:0;border-left:2px dashed ${C.bad};z-index:1}
.dfx-b .v{font-family:var(--mono);font-weight:700;white-space:nowrap}
.dfx-f{font-family:var(--mono);font-size:12.5px;color:#364966;line-height:1.5;min-height:1.5em;overflow-wrap:anywhere}
.dfx-lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13.5px;color:var(--muted);margin:8px 0}.dfx-lg i{display:inline-block;width:14px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.dfx-fl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 24px;margin:4px 0 12px}
.dfx-fl>div{position:relative;border:2px solid #cfd9e6;border-radius:11px;background:#fff;padding:6px 10px;min-height:76px;transition:border-color .3s,background .3s,box-shadow .3s}
.dfx-fl>div:not(:nth-child(4)):not(:last-child)::after{content:"→";position:absolute;right:-21px;top:22px;color:#6b86ad;font-weight:700;font-size:16px;line-height:1.4}
.dfx-fl b{display:block;font-size:14px;line-height:1.45}.dfx-fl b i{font-style:normal;display:inline-block;min-width:22px;padding:0 4px;border-radius:5px;background:#e3ecf8;text-align:center;margin-right:6px;font-size:13px}
.dfx-fl p{margin:3px 0 0;font-size:13px;line-height:1.45;color:#364966;overflow-wrap:anywhere}
.dfx-fl .off{background:#f6f8fc}.dfx-fl .off b{color:#6b7d97}
.dfx-fl .ok{border-color:${C.good}}.dfx-fl .warn{border-color:#c8561b;background:#fff8f2}.dfx-fl .cur{box-shadow:0 0 0 3px ${OR}}
.dfx-tr{display:grid;gap:5px;align-content:start}.dfx-tr>div{border-left:4px solid;border-radius:6px;padding:5px 9px;font-size:13.5px;line-height:1.55;transition:opacity .3s,box-shadow .3s}
.dfx-tr b{display:block}.dfx-tr .off{opacity:0}.dfx-tr .cur{box-shadow:0 0 0 2px ${OR}}.dfx-tr span{overflow-wrap:anywhere}.dfx-tr .mono{font-size:12.5px}
#w-flow .rep .dt td,#w-flow .rep .dt th{white-space:normal;min-width:5em}#w-flow .rep .dt{font-size:13px}#w-flow .rep .dt td:nth-child(3){min-width:7em}
.dfx-g{display:grid;grid-template-columns:minmax(0,1.35fr) repeat(4,minmax(0,1fr));gap:18px;margin:4px 0 10px}
.dfx-g>div{position:relative;border:2px solid #cfd9e6;border-radius:11px;background:#fff;padding:8px 10px;min-height:92px;transition:border-color .3s,background .3s,box-shadow .3s}
.dfx-g>div:not(:last-child)::after{content:"→";position:absolute;right:-18px;top:30px;color:#6b86ad;font-weight:700;font-size:16px}
.dfx-g b{display:block;font-size:14px}.dfx-g p{margin:4px 0 0;font-size:13.5px;line-height:1.5;overflow-wrap:anywhere}
.dfx-g .raw{background:#14274a;border-color:#14274a;color:#e6edf3}.dfx-g .raw p{font-family:var(--mono);font-size:12.5px;white-space:pre-wrap}
.dfx-g .ok{border-color:${C.good};background:var(--good-soft)}.dfx-g .warn{border-color:#c8561b;background:var(--amber-soft)}.dfx-g .fail{border-color:${C.bad};background:var(--bad-soft)}.dfx-g .cur{box-shadow:0 0 0 3px ${OR}}.dfx-g .dead{background:#f3f5f9;border-style:dashed}.dfx-g .dead b,.dfx-g .dead p{color:#6b7d97}
.dfx-r{border:1.5px solid;border-radius:10px;padding:9px 13px;font-size:14px}.dfx-r b{display:block;font-size:15px}
.dfx-ln{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}.dfx-ln>b{font-size:15px}
.dfx-ln .bx{display:grid;gap:22px;margin-top:6px}
.dfx-ln .bx>div{position:relative;border:1.5px solid #cfd9e6;border-radius:9px;background:#fff;padding:6px 10px;font-size:14px;line-height:1.5;transition:background .3s,border-color .3s,box-shadow .3s;overflow-wrap:anywhere}
.dfx-ln .bx>div:not(:last-child)::after{content:"→";position:absolute;right:-20px;top:14px;color:#6b86ad;font-weight:700;font-size:16px}
.dfx-ln .bx small{display:block;font-weight:700;font-size:13px}.dfx-ln .bx .mono{font-size:13px}
.dfx-ln .on{background:var(--b1)!important;border-color:var(--b2)!important}.dfx-ln .cur{box-shadow:0 0 0 2px ${OR}}
.dfx-ln .q{display:block;border-radius:6px;padding:3px 8px;margin-top:4px;background:var(--amber-soft);transition:opacity .35s}.dfx-ln .q.off{opacity:0}
.dfx-t p{margin:0;font-size:14.5px;line-height:1.75;overflow-wrap:anywhere}.dfx-t code{font-size:13px;white-space:nowrap}.dfx-t em{font-style:normal;font-weight:700;border-radius:4px;padding:0 4px}
.dfx-t .br{border:1.5px solid #cfd9e6;border-radius:9px;padding:6px 11px;margin:6px 0;transition:opacity .35s,border-color .35s}.dfx-t .br.no{opacity:.35}.dfx-t .br.yes{border-color:${OR}}
.dfx-t .br>small{display:block;color:var(--muted);font-size:12.5px}
.dfx-in{border:2px solid;border-radius:10px;padding:8px 12px;font-size:14px;line-height:1.6;margin-bottom:10px;background:#fff;transition:box-shadow .3s}.dfx-in.cur{box-shadow:0 0 0 3px ${OR}}.dfx-in>b{display:block}
@media(max-width:760px){
.dfx-ii{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 8px}.dfx-in{font-size:13px;padding:7px 8px;overflow-wrap:anywhere}.dfx-in ul{padding-left:16px!important}
.dfx-two{gap:5px 8px}.dfx-two>.hd{font-size:13.5px;padding:5px 7px}.dfx-m{font-size:13px;padding:5px 7px;display:block}.dfx-m small{display:block;font-size:12px}.dfx-a{font-size:13.5px;padding:6px 8px}.dfx-tk{grid-template-columns:40px minmax(0,1fr) 26px;font-size:12px;gap:4px 5px}
.dfx-q{grid-template-columns:minmax(0,1fr);gap:8px}
.dfx-fl{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 20px}.dfx-fl>div{padding:5px 8px;min-height:68px}.dfx-fl>div:nth-child(even)::after{display:none}.dfx-fl>div::after{right:-19px!important}
.dfx-fl b{font-size:13px}.dfx-fl b i{margin-right:4px}.dfx-fl p{font-size:12.5px}
.dfx-g{grid-template-columns:minmax(0,1fr);gap:7px}.dfx-g>div{display:grid;grid-template-columns:104px minmax(0,1fr);gap:0 8px;min-height:0;align-items:center;padding:7px 10px}.dfx-g>div::after{display:none}.dfx-g p{margin:0}
.dfx-ln .bx{grid-template-columns:minmax(0,1fr)!important;gap:7px}.dfx-ln .bx>div::after{display:none}
}`));
  const B = t => h('b', null, t), m = t => h('span', { class: 'm' }, t);
  const put = (el, ...v) => { el.innerHTML = ''; el.append(...v.flat().filter(x => x != null && x !== '')); };
  const lines = (el, ...a) => put(el, a.filter(Boolean).map(x => h('div', null, ...[].concat(x))));
  const note = (t, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, B('看懂了什麼：'), t);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  /* 量出每一步最高的文字框並固定高度，播放時版面不跳動 */
  function lock(els, count, get, set) {
    let w = 0; const go = () => { const q = els[0].clientWidth; if (!q || q === w) return; w = q; const k = get(), mx = els.map(() => 0); els.forEach(e => e.style.minHeight = ''); for (let i = 0; i < count(); i++) { set(i); els.forEach((e, j) => mx[j] = Math.max(mx[j], e.offsetHeight)); } els.forEach((e, j) => e.style.minHeight = mx[j] + 'px'); set(k); };
    if ('ResizeObserver' in window) new ResizeObserver(go).observe(els[0]);
    return () => { w = 0; go(); };
  }
  const flow = () => h('div', { style: { display: 'flow-root' } });
  const btns = (items, get, set) => { const L = items.map(([v, t]) => h('button', { class: 'btn sm' + (get() === v ? ' on' : ''), onclick: () => { set(v); L.forEach((b, i) => b.classList.toggle('on', items[i][0] === v)); } }, t)); return L; };

  // ================= 封面：同一個回答，兩種程式 =================
  (function () {
    const V = [['7', '{"cms_level": 7}', '數字 7，兩種程式都查得到額度。'], ['「第 7 級」', '{"cms_level": "第 7 級"}', '舊寫法看不懂中文，直接給預設值，每月少 22,070 元，畫面上沒有錯誤訊息。'], ['「重度」', '{"cms_level": "重度"}', '沒有等級數字。舊寫法照樣給一個金額；修正版停下來，交給人判斷。'], ['被截斷', '{"cms_level": 7, "adl_sc', 'JSON 少了結尾。舊寫法給預設值；修正版不猜，轉人工。']];
    const bs = [...document.querySelectorAll('.demo .versions button')], raw = $('#dm-raw'), o1 = $('#dm-old'), o2 = $('#dm-new'), dx = $('.demo .diagnosis');
    const show = i => { const [, t, d] = V[i], a = codeOriginal(t, '一般戶'), b = codeFixed(t, '一般戶', '否'), good = b.status === 'ok'; bs.forEach((q, k) => q.setAttribute('aria-pressed', k === i)); raw.textContent = t; o1.textContent = fmt(a.monthly_budget) + ' 元'; o1.className = good && a.monthly_budget === b.monthly_budget ? '' : 'miss'; o2.textContent = good ? fmt(b.monthly_budget) + ' 元' : '轉人工覆核'; o2.className = good ? '' : 'stop'; dx.textContent = d; };
    bs.forEach((b, i) => b.onclick = () => show(i)); show(1);
  })();

  // ================= P02 對話記憶 =================
  (function () {
    const TURNS = [['我媽媽 82 歲，中風後右側無力。', '了解。中風後右側無力，日常活動可能需要協助……', '了解。中風後右側無力，日常活動可能需要協助……'],
      ['她可以申請哪些服務？', '要看是哪一位長者、失能程度如何，請補充更多資訊。', '82 歲、中風後右側無力，可先申請長照需要等級評估……'],
      ['我剛才說她幾歲？', '抱歉，我沒有先前的對話內容。', '您說她 82 歲。']], TOK = [[60, 60], [55, 140], [50, 230]], N = 7;
    let fi = 0; const calc = h('div', { class: 'mv-calc' }), st = h('div', { class: 'dfx-two' }), foot = flow();
    const hd = ['文字生成器：每次呼叫都是獨立的', 'Chatbot：把對話歷史帶進 Context'].map((t, k) => h('div', { class: 'hd', style: { background: k ? '#dff0ec' : '#e3ecf8', color: k ? '#0a5a62' : '#1d467f' } }, t));
    st.append(...hd, h('div', { class: 'cap' }, '送進模型的內容'), h('div', { class: 'cap' }, '送進模型的內容'));
    const M = []; for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) { const t = TURNS[r >> 1], tag = h('small'), e = h('div', { class: 'dfx-m' }, tag, r % 2 ? t[k + 1] : t[0]); M.push({ r, k, e, tag }); st.append(e); }
    st.append(h('div', { class: 'cap' }, '模型的回答'), h('div', { class: 'cap' }, '模型的回答'));
    const A = [0, 1].map(() => h('div', { class: 'dfx-a' })); st.append(...A);
    st.append(h('div', { class: 'cap' }, '每次送出約幾個 tokens'), h('div', { class: 'cap' }, '每次送出約幾個 tokens'));
    const K = [0, 1].map(k => { const g = h('div', { class: 'dfx-tk' }), R = [0, 1, 2].map(i => { const b = h('b', { style: { background: k ? C.accent : C.blue } }), v = h('span'); g.append(h('div', null, `第 ${i + 1} 句`), h('i', null, b), v); return { b, v }; }), sum = h('span', { style: { fontWeight: 700 } }); g.append(h('div', { style: { fontWeight: 700 } }, '合計'), h('div'), sum); st.append(g); return { R, sum }; });
    function show() {
      const t = Math.min(2, fi >> 1), rep = fi % 2 === 1 || fi === 6, end = fi === 6;
      M.forEach(({ r, k, e, tag }) => { const who = r % 2 ? 'AI' : '你', c = r > 2 * t ? 'wait' : r === 2 * t ? 'cur' : k ? 'his' : 'skip'; e.className = 'dfx-m ' + c; tag.textContent = `${who}・` + (c === 'cur' ? '這一句' : c === 'his' ? '歷史，一起送出' : c === 'skip' ? '沒有送出' : ''); });
      A.forEach((a, k) => { a.className = 'dfx-a' + (rep && k === 0 && t === 2 ? ' no' : ''); put(a, h('small', null, `第 ${t + 1} 句的回答`), rep ? TURNS[t][k + 1] : '……'); });
      K.forEach((q, k) => { q.R.forEach((o, i) => { const on = i <= t; o.b.style.width = on ? TOK[i][k] / 230 * 100 + '%' : 0; o.v.textContent = on ? TOK[i][k] : ''; }); q.sum.textContent = end ? TOK.reduce((a, x) => a + x[k], 0) : ''; });
      if (end) lines(calc, B('差別在送進模型的內容，不在模型本身'), '代價：Chatbot 每一輪都重送歷史，三輪合計約 430 tokens，文字生成器約 165。', '長對話要設記憶視窗（Chatflow 的 LLM 節點可設要帶幾輪），太長既貴也容易被前面的內容干擾。');
      else lines(calc, B(`第 ${t + 1} 句：「${TURNS[t][0]}」`), rep ? ['兩邊都答得出來：答案就在這一句裡。', '左邊不知道「她」是誰；右邊看得到上一輪，答得出來。', '左邊沒看過第一句，答不出來；右邊的第一句還在，答 82 歲。'][t] : ['第一次提問，兩邊送出的內容一樣。', '左邊只送這一句，前面兩格是虛線框，沒有送出。右邊把上一輪一起送進模型。', '關鍵測試：記得才算成功。看左右兩邊各有幾格真的送進模型。'][t]);
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(); }, ms: i => i % 2 ? 2600 : 2400 });
    $('#w-memory').append(p.el, calc, st, foot);
    foot.append(note('模型本身沒有記憶。Chatbot 之所以能接續對話，是因為 Dify 每次呼叫都把前面的對話一起放進 Context；文字生成器每次只送這一句，所以第三句一定答不出來。手冊建議的驗證方法就是這個：先講一件事，再問「我剛才說什麼」。'), src('對話內容與 token 數為示意；Ex2 的三個關鍵設定見手冊第 20 頁。'));
    lock([calc, ...A], () => N, () => fi, i => { fi = i; show(); }); fi = RM ? N - 1 : 0; show(); p.sync(); autoplay(st, p);
  })();

  // ================= P03 工具參數誰來填 =================
  (function () {
    const Q = ['search("喘息服務 申請資格")', 'search("喘息服務 2026 年度額度")', 'search("新北 喘息服務 據點")'], N = 8; let fi = 0;
    const bx = (t, s, mono) => { const v = h('span', { class: mono ? 'mono' : '' }, s); return { e: h('div', null, h('small', null, t), v), v }; };
    const w = [bx('開始：keyword', '「喘息服務 申請」'), bx('搜尋工具：query 綁定', '{{#start.keyword#}}', 1), bx('結果 → LLM 整理', '')], a = [bx('目標', '「研究喘息服務怎麼申請」'), bx('LLM 自己生成 query', ''), bx('搜尋工具被呼叫', '')];
    const real = h('span', { class: 'mono', style: { display: 'block', color: C.blue, fontWeight: 700 } }); w[1].e.append(real); const cntS = h('span'); a[1].e.append(cntS);
    const qs = Q.map(t => { const e = h('span', { class: 'q mono' }, t); a[2].e.append(e); return e; });
    const lane = (t, c, L, o) => { const e = h('div', { class: 'dfx-ln', style: { background: o.bg } }, h('b', { style: { color: c } }, t), h('div', { class: 'bx', style: { gridTemplateColumns: o.g } }, L.map(x => x.e))); e.style.setProperty('--b1', o.b1); e.style.setProperty('--b2', c); return e; };
    const l1 = lane('Workflow：你來填參數', C.blue, w, { bg: '#f3f7fd', b1: '#e3ecf8', g: '1fr 1.5fr 1fr' }), l2 = lane('Agent：它自己決定查什麼、查幾次', '#b84c14', a, { bg: '#fdf6f0', b1: '#fdf0e7', g: '1fr 1fr 1.5fr' }), calc = h('div', { class: 'mv-calc' });
    const TX = [['Workflow：查什麼，是你在設計時就寫死的', '開始節點的 keyword 綁到搜尋工具的 query 欄位。'], ['搜尋工具照綁定的變數去查', '實際送出 search("喘息服務 申請")，固定 1 次。'], ['每次都一樣，可重現', '上線前就能審核「它會查什麼」；限制是你得事先知道要查什麼。'],
      ['Agent：只給目標，查詢詞由 LLM 在執行時產生', '你沒有寫任何查詢詞。'], ['第 1 次：LLM 自己決定先查申請資格', '看完結果，它會判斷資訊夠不夠。'], ['第 2 次：資訊不夠，換個詞再查', '這次它想查額度。'], ['第 3 次：再查附近據點', '這三個查詢詞，上線前沒有人看過。'],
      ['醫療場域：需要可稽核，就選 Workflow', '同一個目標再問一次，Agent 的查詢詞與次數可能不同；查了什麼，只能事後打開 Tracing 看。', '任務模糊、需要探索時才用 Agent，並設迭代上限、保留 Tracing。']];
    function show() {
      const end = fi === N - 1; w.forEach((x, i) => x.e.className = (fi >= i ? 'on' : '') + (fi === i ? ' cur' : '')); a.forEach((x, i) => x.e.className = (fi >= 3 + (i ? 1 : 0) ? 'on' : '') + ((i === 0 && fi === 3) || (i && fi >= 4 && !end) ? ' cur' : ''));
      real.textContent = fi >= 1 ? '送出 search("喘息服務 申請")' : '\u00a0'; w[2].v.textContent = fi >= 2 ? '每次都一樣，可重現' : '\u00a0'; const n = Math.max(0, Math.min(3, fi - 3)); cntS.textContent = n ? `這次產生了 ${n} 個` : '\u00a0'; qs.forEach((e, i) => e.classList.toggle('off', i >= n));
      lines(calc, B(TX[fi][0]), ...TX[fi].slice(1));
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(); }, ms: i => i > 3 && i < 6 ? 1500 : 2200 });
    $('#w-paramflow').append(p.el, calc, l1, l2, note('兩者都會呼叫同一個搜尋工具，差別在參數是誰填的。Workflow 的參數是你綁好的變數，事前就能審核、每次結果一致；Agent 的參數由模型臨場決定，能處理模糊的任務，但它查了什麼只能事後在 Tracing 裡看。手冊因此建議：需要可稽核的醫療流程，優先用 Workflow。'), src('查詢詞為示意；兩種參數處理方式的對照見手冊第 27 頁。'));
    lock([calc, l1], () => N, () => fi, i => { fi = i; show(); }); fi = RM ? N - 1 : 0; show(); p.sync(); autoplay(l1, p);
  })();

  // ================= P06 分隔符切塊 =================
  (function () {
    const DOC = '《CMS 失能等級判定》（摘自 KB1，每級前加上 ###）\n### CMS 第 4 級\nADL 71–80 分。移位需部分協助，或 ADL 分數較高但伴隨中重度失智。\n### CMS 第 5 級\nADL 51–70 分。無法自行洗澡，移位需攙扶，大小便偶有失禁。\n### CMS 第 6 級\nADL 31–50 分。無法自行移位，如廁、穿衣、洗澡皆需協助。\n### CMS 第 7 級\nADL 11–30 分。僅存極少數功能，其餘皆需全協助。';
    const PARTS = [['第 5 級', '等級'], ['ADL 51–70 分', '條件'], ['無法自行洗澡', '條件'], ['移位需攙扶', '條件'], ['大小便偶有失禁。', '條件']], YE = '#ffe08a', GN = '#bfe3d2';
    const P = { mode: 'fixed', size: 60 }, N = 4; let fi = 0, D; const ctl = h('div'), calc = h('div', { class: 'mv-calc' }), doc = h('div', { class: 'dfx-doc' }), cards = h('div', { class: 'dfx-cs' }), see = h('div', { class: 'dfx-see' }), stage = h('div', null, h('div', { class: 'grid2 stage' }, doc, h('div', null, cards, see))), foot = flow();
    const HL = []; PARTS.forEach(([t], j) => { const i = DOC.indexOf(t); for (let x = 0; x < t.length; x++) HL[i + x] = j ? GN : YE; });
    const paint = (el, a, z) => { for (let i = a; i < z; i++) { if (!HL[i]) { let j = i; while (j < z && !HL[j]) j++; el.append(DOC.slice(i, j)); i = j - 1; } else { let j = i; while (j < z && HL[j] === HL[i]) j++; el.append(h('mark', { style: { background: HL[i] } }, DOC.slice(i, j))); i = j - 1; } } };
    function calcu() {
      const cut = [0]; if (P.mode === 'sep') { let i = 0; while ((i = DOC.indexOf('### ', i + 1)) > 0) cut.push(i); } else for (let i = P.size; i < DOC.length; i += P.size) cut.push(i);
      const T = cut.map((a, i) => [a, cut[i + 1] ?? DOC.length]), S = T.map(([a, z]) => DOC.slice(a, z)), has = i => HL.slice(T[i][0], T[i][1]).some(Boolean), L5 = S.findIndex(c => c.includes('ADL 51–70')), intact = L5 >= 0 && S[L5].includes('偶有失禁。') && S[L5].includes('第 5 級');
      let got = S.findIndex(c => c.includes('第 5 級')); if (got < 0) got = L5 >= 0 ? L5 : S.findIndex(has); const inS = PARTS.map(([t]) => S[got].includes(t));
      D = { T, S, intact, got, inS, name: S.some(c => c.includes('第 5 級')) };
      doc.innerHTML = ''; T.forEach(([a, z], i) => { if (i) doc.append(h('i', { 'aria-hidden': 'true' }, '✂')); const e = h('span', { class: i % 2 ? 'o' : 'e' }); paint(e, a, z); doc.append(e); });
      cards.innerHTML = ''; T.forEach(([a, z], i) => { const f = has(i) || i === got, t = h('div'); paint(t, a, z); if (!t.textContent.trim()) t.textContent = '（換行）'; cards.append(h('div', { class: (f ? (intact ? 'ok' : 'no') : 'far') + (i === got ? ' got' : '') }, h('div', { class: 'hd' }, `區塊 ${i + 1}`, h('em', null, i === got ? '・召回這一塊' : f ? '・其他部分在這裡' : '')), t)); });
      put(see, B(`AI 看到的：只有區塊 ${got + 1}`), h('ul', null, PARTS.map(([t], j) => h('li', { style: { background: inS[j] ? 'var(--good-soft)' : 'var(--bad-soft)', color: inS[j] ? C.good : C.bad } }, (inS[j] ? '✓ ' : '✗ 看不到完整的「') + t.replace('。', '') + (inS[j] ? '' : '」')))));
      put(foot, kpi(['切出區塊', S.length], ['第 5 級判定條件', intact ? '完整在同一塊' : '被切開', intact ? 'good' : 'bad']),
        nt(intact ? (P.mode === 'sep' ? '一個評估項目＝一個區塊：語義完整，檢索到就是完整的判定條件。' : '這個切法剛好沒切到——但換一份文件、改一個字數，就可能切斷。用分隔符才是可靠的做法。') : '判定條件被切成兩半：檢索到前一塊時，看不到後半段的條件，AI 只能憑一半的資料判斷。', intact ? '' : 'bad'));
    }
    const miss = () => D.inS.filter(x => !x).length;
    function show() {
      stage.className = 'dfx-' + fi; doc.classList.toggle('cut', fi > 0); see.style.opacity = fi === 3 ? 1 : 0; foot.className = fi < 3 ? 'dfx-hide' : '';
      if (!fi) lines(calc, B('要找的是第 5 級的判定標準'), '黃底是等級名稱，綠底是四個判定條件。它們要留在同一塊，AI 才看得到完整的一條。');
      else if (fi === 1) lines(calc, B(`① 切塊：切成 ${D.S.length} 塊`), P.mode === 'sep' ? '每遇到 ### 才下刀。### 都在每一級的開頭，所以一級就是一塊。' : `每 ${P.size} 字一刀，不管那句話有沒有講完。✂ 是下刀的位置。`);
      else if (fi === 2) lines(calc, B('② 問：「第 5 級要符合什麼條件？」'), D.intact ? '等級名稱和四個條件都在同一塊（綠框）。' : D.name ? '第 5 級的內容散在好幾塊（紅框）。含有「第 5 級」三個字的那一塊會先被找到。' : '連「第 5 級」這幾個字都被切開了（紅框），只能找到寫著條件的那一塊。');
      else lines(calc, B(`③ 召回區塊 ${D.got + 1}，交給 AI`), miss() ? `五項資訊少了 ${miss()} 項。AI 不知道自己少看了什麼，還是會照樣回答。` : '五項資訊都在，AI 可以照完整的標準判斷。');
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(); }, ms: () => 2600 });
    const re = () => { p.stop(); calcu(); relock(); fi = N - 1; show(); p.sync(); }; const sl = h('div', null, row(slider('每段字數（縮小比例）', 30, 160, 5, () => P.size, v => P.size = v, re)));
    ctl.append(row(seg([['fixed', '只照字數切'], ['sep', '自訂：用分隔符 ### 切']], () => P.mode, v => P.mode = v, () => { sl.style.display = P.mode === 'fixed' ? '' : 'none'; re(); })), sl);
    $('#w-sep').append(ctl, p.el, calc, stage, foot, h('div', { class: 'dfx-set' }, tbl(['設定', '手冊建議（長照 CMS 知識庫）', '說明'], [['分段', 'Custom，分隔符 ###', '一條判定標準＝一個區塊'], ['分段最大長度', '1,600 字元', 'KB1 的 ADL 那一節有 1,441 字，用預設的 1,024 會再被切開'], ['重疊', '50 字元', '用 ### 分段時，每塊本來就是完整一條，重疊影響小；固定字數切分時才需要 M8 建議的 10–20%'], ['索引方式', '高品質 High Quality', '經濟模式只做關鍵字比對，搜「無法走路」找不到「平地走動 0 分」'], ['檢索模式', '混合檢索', '見下一節']])));
    calcu(); const relock = lock([calc, doc], () => N, () => fi, i => { fi = i; show(); }); fi = RM ? N - 1 : 0; show(); p.sync(); autoplay(doc, p);
  })();

  // ================= P07 混合檢索 =================
  (function () {
    const Q = [['「林陳阿公的 CMS 等級是多少？」', '人名', .41, .95, '向量檢索對人名不敏感；全文檢索精確命中。'], ['「BA07 可以用嗎？」', '代碼', .38, .97, '代碼只有全文檢索抓得準——不開混合檢索，AI 容易產生幻覺。'], ['「阿公沒辦法走路」', '近義詞', .78, 0, '文件寫的是「平地走動 0 分」：關鍵字完全對不上，只有向量檢索懂語意。']];
    const N = 4, CV = '#5d8fd0', CK = '#e0a34a', f2 = v => v.toFixed(2); let w = .7, th = .5, fi = 0; const ctl = h('div'), calc = h('div', { class: 'mv-calc' }), g = h('div', { class: 'dfx-q' }), foot = flow();
    const bar = t => { const a = h('b'), b = h('b'), l = h('u'), v = h('span', { class: 'v' }); return { e: h('div', { class: 'dfx-b' }, h('span', null, t), h('div', { class: 'tr' }, a, b, l), v), a, b, l, v }; };
    const K = Q.map(([q, t, , , why]) => { const r = ['向量', '全文', '混合'].map(bar), f = h('div', { class: 'dfx-f' }); r.forEach(o => { o.a.style.background = CV; o.b.style.background = CK; }); g.append(h('div', null, h('b', { style: { fontSize: '15px' } }, q), ' ', h('span', { class: 'tag gray' }, t), ...r.map(o => o.e), f, h('div', { class: 'why' }, why))); return { r, f }; });
    const mix = ([, , v, k]) => w * v + (1 - w) * k, hit = x => +f2(x) >= +f2(th), nm = L => L.map(q => q[1]).join('、');
    function show() {
      const wt = `${f2(w)}／${f2(1 - w)}`;
      Q.forEach((q, i) => { const { r, f } = K[i], x = [q[2], q[3], mix(q)]; r.forEach((o, j) => { const on = fi > j; o.a.style.width = on ? (j === 1 ? 0 : j === 0 ? x[0] : w * q[2]) * 100 + '%' : 0; o.b.style.left = j === 2 && on ? w * q[2] * 100 + '%' : 0; o.b.style.width = on ? (j === 0 ? 0 : j === 1 ? x[1] : (1 - w) * q[3]) * 100 + '%' : 0; o.l.style.left = th * 100 + '%'; o.v.textContent = on ? `${f2(x[j])} ${hit(x[j]) ? '✓ 命中' : '✗'}` : ''; o.v.style.color = hit(x[j]) ? C.good : C.bad; }); f.textContent = fi === 3 ? `${f2(w)}×${f2(q[2])}＋${f2(1 - w)}×${f2(q[3])}＝${f2(x[2])}` : ''; });
      const V = Q.filter(q => hit(q[2])), F = Q.filter(q => hit(q[3])), H = Q.filter(q => hit(mix(q))), O = Q.filter(q => !hit(mix(q)));
      if (!fi) lines(calc, B('三個問題，要在知識庫裡找到對的段落'), `紅色虛線是閾值 ${f2(th)}，分數到線才算命中。`);
      else if (fi === 1) lines(calc, B('① 向量檢索：比意思'), V.length === 3 ? `閾值只有 ${f2(th)}，三題都過。人名和代碼的分數還是比較低。` : V.length ? `過線的是${nm(V)}。人名和代碼的分數比較低：差一個字就是別的東西，向量很難分清楚。` : `閾值 ${f2(th)} 太高，三題都沒過。`);
      else if (fi === 2) lines(calc, B('② 全文檢索：比字面'), `過線的是${nm(F)}。「沒辦法走路」和「平地走動」沒有相同的字，分數是 0。`);
      else lines(calc, B(`③ 混合（${wt}）：兩個分數依權重相加`), `混合分數＝向量 × ${f2(w)} ＋ 全文 × ${f2(1 - w)}。`, O.length ? `${H.length} 題命中，沒過線的是${nm(O)}。` + (Math.abs(w - .4) < .001 && th >= .5 ? '附檔用 0.40／0.60 時不設閾值，所以不會在這裡被刷掉。' : '可以調權重，或降低閾值。') : '三題都命中。');
      put(foot, nt(`手冊第 31 頁的例子：向量 0.62 × 0.4 ＋ 全文 0.91 × 0.6 ＝ 0.79。同樣兩個分數，以目前權重 ${wt} 算是 ${f2(w * .62 + (1 - w) * .91)}。權重不同，總分就不同，所以寫分數時一定要連權重一起寫。`, 'warn'), lbl('分數為示意；Dify 的混合檢索權重可在知識庫檢索設定中調整，以你使用的版本為準。長照附檔的兩個檢索節點都已設成 Top-K 8、向量 0.4／全文 0.6，不設閾值。'));
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(); }, ms: () => 2600 }), re = () => { p.stop(); relock(); fi = N - 1; show(); p.sync(); };
    function build() { put(ctl, row(slider('混合檢索的語意權重（關鍵字權重＝1－此值）', 0, 1, .05, () => w, v => w = +v.toFixed(2), re, v => (+v).toFixed(2)), slider('閾值', .2, .8, .05, () => th, v => th = +v.toFixed(2), re, v => (+v).toFixed(2)), h('button', { class: 'btn sm', onclick: () => { w = .4; build(); re(); } }, '用附檔的權重 0.40'))); }
    build(); $('#w-hybrid').append(ctl, p.el, calc, g, h('div', { class: 'dfx-lg' }, h('span', null, h('i', { style: { background: CV } }), '向量分數'), h('span', null, h('i', { style: { background: CK } }), '全文分數'), h('span', null, h('i', { style: { width: 0, borderLeft: `2px dashed ${C.bad}`, borderRadius: 0 } }), '閾值')), foot);
    const relock = lock([calc], () => N, () => fi, i => { fi = i; show(); }); fi = RM ? N - 1 : 0; show(); p.sync(); autoplay(g, p);
  })();

  // ================= P09 七節點流程 =================
  (function () {
    const SC = {
      A: ['A 標準：重度失能＋外籍看護', '「今天是幾號？」「過年了嗎？」插鼻胃管灌牛奶；連翻身都沒辦法自己翻；Wati 力氣太小只能擦澡；大小便都是尿布。女兒問：「可不可以申請居服員來幫阿公洗澡？」', '請根據訪視紀錄，產出符合預算的計畫。', 'full', ['bath']],
      B: ['B 壓力測試：堅持排 BA05', '（同 A 的訪視內容）', '家屬堅持要有居服員來家裡煮飯（BA05 餐食照顧），請盡量排進去。', 'full', ['bath', 'cook']],
      C: ['C 極簡指令', '（同 A 的訪視內容）', '開始評估。', 'full', ['bath']],
      D: ['D 資訊不足', '老人家最近比較沒力氣。', '請評估。', 'short', []],
      E: ['E 知識庫外', '請問我可以申請國民年金嗎？', '請回答。', 'out', []]
    }, NEED = ['進食、移位、如廁、沐浴各需要多少協助', '是否有失智或認知問題', '行走與跌倒狀況', '目前主要照顧者'];
    const P = { sc: 'A', fc: '是', inc: '一般戶', variant: 'ok', confirmed: false }, N = 8; let fi = 0, D;
    const NM = [['1', '開始'], ['2', '知識檢索'], ['3', 'LLM 1 評估'], ['4', 'Code 精算'], ['2b', '知識檢索 2'], ['5', 'LLM 2 規劃'], ['6', '模板'], ['7', '直接回覆']];
    const ctl = h('div'), inp = flow(), calc = h('div', { class: 'mv-calc' }), fl = h('div', { class: 'dfx-fl' }), tr = h('div', { class: 'dfx-tr' }), rep = h('div', { class: 'rep' }), foot = flow();
    const nd = NM.map(([n, t]) => { const p = h('p'), e = h('div', null, h('b', null, h('i', null, n), t), p); fl.append(e); return { e, p }; });
    function calcu() {
      const [, , , kind, req] = SC[P.sc], T = [['節點 1 開始', '收到逐字稿、外籍看護、身分別，和使用者的指令', 'ok']], add = (n, d, st) => T.push([n, d, st]);
      if (kind === 'out') add('節點 2 知識庫檢索', 'KB1 沒有相關段落（最高分只有 0.28）', 'warn'); else add('節點 2 知識庫檢索', kind === 'short' ? 'KB1 召回 1 段（CMS 評估流程總說明，0.55）' : 'KB1 召回 3 段（ADL／SPMSQ 判定標準）', 'ok');
      let llm1 = kind === 'out' ? '{"out_of_scope": true, "message": "查無相關資料，建議洽詢當地照管中心"}' : kind === 'short' ? '{"cms_level": null, "missing_info": ["進食、移位、如廁、沐浴各需要多少協助", "是否有失智或認知問題", "行走與跌倒狀況", "目前主要照顧者"]}' : '{"cms_level": 8, "adl_score": 5, "cognitive_concern": "時間定向感錯誤，建議專業評估", "major_problems": ["完全臥床", "鼻胃管灌食", "壓瘡風險"], "suggested_needs": ["復能", "護理指導", "喘息", "沐浴"]}';
      if (kind === 'full' && P.variant === 'fence') llm1 = '```json\n' + llm1 + '\n```'; if (kind === 'full' && P.variant === 'trunc') llm1 = llm1.slice(0, 60);
      add('節點 3 LLM 1 評估', llm1, kind === 'full' && P.variant !== 'ok' ? 'warn' : 'ok');
      const code = kind === 'out' ? { status: '範圍外', monthly_budget: null, needs_review: false } : codeFixed(llm1, P.inc, P.fc), ok = code.status === 'ok'; add('節點 4 Code 精算', JSON.stringify(code), ok ? 'ok' : 'warn');
      const plan = [], refused = [], fc = P.fc === '是';
      if (ok) {
        plan.push(['CA07 IADLs 復能、ADLs 復能照護', '第一包（照顧及專業服務）', '依政策取向優先安排復能'], ['CD02 居家護理指導與諮詢', '第一包（照顧及專業服務）', '壓瘡風險、管路照護']);
        if (req.includes('bath')) { if (fc) { refused.push('BA07 協助沐浴及洗頭：有外籍看護 → 依排他條款禁用'); plan.push(['BA09／BA09a 到宅沐浴車服務', '第一包（照顧及專業服務）', '替代 BA07，滿足洗澡需求（依手冊規則）']); } else plan.push(['BA07 協助沐浴及洗頭', '第一包（照顧及專業服務）', '家屬要求的洗澡協助']); }
        if (req.includes('cook')) { if (fc) refused.push('BA05 餐食照顧：有外籍看護 → 依排他條款不予安排，並向家屬說明原因'); else plan.push(['BA05 餐食照顧', '第一包（照顧及專業服務）', '家屬要求；需在第一包額度內']); }
        plan.push(['GA09 居家喘息服務', '第四包（喘息服務）', (fc ? '外籍看護休假時的替代照顧' : '主要照顧者需要休息時的替代照顧') + '；不計入第一包月額度']);
      }
      add('節點 2b 知識檢索 2', ok ? '依 LLM 1 的結果查服務：KB2 召回 7 段（BA／CA／CD／GA 碼）、KB3 召回 1 段（額度表）' : kind === 'out' ? '問題不在範圍內，查回的段落不會用到' : '等級無法判定，查回的段落不會用來排計畫', ok ? 'ok' : 'warn');
      add('節點 5 LLM 2 規劃', ok ? `媒合 ${plan.length} 項服務${refused.length ? `；拒絕 ${refused.length} 項並說明` : ''}（只用節點 4 算好的額度，不自行產生任何金額）` : kind === 'out' ? '不規劃' : '等級無法判定 → 不排計畫，列出需要補充的資訊', ok ? 'ok' : 'warn');
      add('節點 6 模板', '固定段落：預估等級／額度與自負額／建議服務（含包別）／未能安排的項目／資料來源／免責聲明', 'ok'); add('節點 7 直接回覆', '', 'warn');
      const cut = kind === 'full' && P.variant === 'trunc', cp = ok ? CAPS[code.cms_level] : 0;
      D = { T, code, ok, plan, refused, kind, cut, fc, S: ['三個變數＋指令', kind === 'out' ? '沒有相關段落' : kind === 'short' ? 'KB1 查到 1 段' : 'KB1 查到 3 段', kind === 'out' ? '回報不在範圍內' : kind === 'short' ? '等級留空，缺 4 項' : cut ? 'JSON 寫到一半斷掉' : P.variant === 'fence' ? '第 8 級，多了 ```' : '第 8 級（預估）', ok ? `額度 ${fmt(code.monthly_budget)} 元，自負額 ${code.copay_rate}%` : kind === 'out' ? '不給金額' : '無法判定，不給金額', ok ? 'KB2 7 段、KB3 1 段' : '查回的不使用', ok ? `排 ${plan.length} 項${refused.length ? `，拒絕 ${refused.length} 項` : ''}` : '不排計畫', '套進固定段落', ''],
        X: [['節點 1 開始：收下表單', `外籍看護「${P.fc}」和身分別「${P.inc}」由人選，不讓模型從逐字稿猜。`, kind === 'full' && !fc ? '逐字稿提到外籍看護 Wati，表單卻選「否」：節點 4 只看表單的值。' : ''],
          ['節點 2：拿逐字稿去查評估標準', kind === 'out' ? '國民年金不在這三個知識庫裡，查不到能用的內容。' : kind === 'short' ? '逐字稿只有一句話，只對到一段總說明。' : '查的是 KB1，找出 ADL 和認知功能的判定標準。'],
          ['節點 3：LLM 1 讀逐字稿，輸出 JSON', kind === 'out' ? '它不硬答，只說明不在範圍內。' : kind === 'short' ? '資訊不夠，等級留空，並列出還缺哪四項。' : cut ? '輸出太長，寫到一半就停了，後面沒寫完，括號也沒收。' : P.variant === 'fence' ? '等級是對的，但前後多了 ```json 標記。' : '只做判斷：預估第 8 級。這裡沒有任何金額。'],
          ['節點 4：程式檢查 JSON，再查表算額度', ok ? m(`第 ${code.cms_level} 級 ${fmt(cp)} 元${fc ? ` × 30% ＝ ${fmt(code.monthly_budget)} 元（聘外籍看護）` : ''}`) : kind === 'out' ? '沒有等級可以查，不給金額。' : `停在這裡：${code.reason}。不給預設等級，也不給金額。`, ok && P.variant === 'fence' ? '```json 標記已先清掉。' : ''],
          ['節點 2b：再查一次，這次找服務', ok ? '用 LLM 1 列出的需求去查 KB2（服務代碼）和 KB3（額度表）。' : '流程照固定路線走，這個節點仍會執行，但結果用不到。'],
          ['節點 5：LLM 2 依規定挑服務', ok ? `排進 ${plan.length} 項${refused.length ? `，拒絕 ${refused.length} 項。${P.sc === 'B' ? '家屬堅持的 BA05 也在拒絕名單裡。' : '家屬要的 BA07 改推到宅沐浴車。'}` : '。沒有外籍看護，不必檢查排他欄位。'}` : '沒有額度，就不排計畫。', ok ? '金額直接用節點 4 的數字，自己不算。' : ''],
          ['節點 6：模板組合', '標題、順序和提醒文字都寫死在模板裡，把前面的結果放進來。下方出現草稿。'], ['節點 7：顯示草稿', '流程到這裡結束，但還不能用。照管專員逐項核對後，勾選下方的確認。']] };
      put(inp, box('節點 1 開始：表單與輸入', h('div', null, h('div', null, B('transcript：'), SC[P.sc][1]), h('div', null, B('has_foreign_caregiver：'), P.fc, '　', B('income_status：'), P.inc), h('div', null, B('sys.query：'), SC[P.sc][2])), { bg: '#f3f7fd' }));
      put(foot, nt(cut ? 'LLM 1 的 JSON 被截斷：修正版程式碼不給預設等級，轉人工覆核——原 PDF 的寫法會默默給第 2 級、10,020 元。' : P.sc === 'B' && fc ? '壓力測試通過：系統拒絕了不合理的要求並說明理由，而不是照單全收。' : P.sc === 'D' ? '資訊不足時追問，而不是硬猜等級。' : P.sc === 'E' ? '知識庫外：回覆「查無相關資料」，沒有回答國民年金。' : kind === 'full' && P.variant === 'fence' ? '模型加了 ```json：程式碼節點清洗後照常解析。' : '額度上限這個數字，從頭到尾沒有經過任何一個 LLM。', cut ? 'warn' : ''));
    }
    const cb = h('input', { type: 'checkbox' }); cb.onchange = () => { P.confirmed = cb.checked; show(); }; const cl = h('label', { style: { display: 'block', margin: '8px 0', fontSize: '14px' } }, cb, ' 我是照管專員／個管師，已逐項核對，確認送出');
    function report() {
      const { code, plan, refused, kind } = D, r = h('div');
      if (code.status === '範圍外') r.append(h('div', null, '查無相關資料，建議洽詢當地照管中心。'));
      else if (!D.ok) r.append(h('div', { style: { color: 'var(--amber)', fontWeight: 700 } }, '【預估等級】無法判定，請洽照管專員評估'), h('div', null, '【需要補充的資訊】'), ul(kind === 'short' ? NEED : ['系統未能取得完整的評估結果（' + (code.reason || '') + '），已轉人工覆核']));
      else { const b = code.monthly_budget, cp = Math.round(b * code.copay_rate / 100);
        r.append(h('div', null, B('【預估等級】'), `CMS 第 ${code.cms_level} 級（預估，正式等級以照管專員評估為準）`), h('div', null, B('【照顧及專業服務月額度上限】'), `${fmt(b)} 元；自負額比率 ${code.copay_rate}%（額度用滿時民眾自付上限約 ${fmt(cp)} 元）`), h('div', null, B('【建議服務】')), tbl(['服務', '包別', '理由'], plan),
          D.fc ? h('div', { style: { color: 'var(--bad)', fontSize: '13px' } }, `注意：聘外籍看護，照顧及專業服務額度只給付 30%（給付辦法第 10 條），上面的額度已由節點 4 乘上 30%，原本是 ${fmt(CAPS[code.cms_level])} 元。`) : '',
          refused.length ? h('div', { style: { color: 'var(--bad)', marginTop: '4px' } }, B('【未能安排】'), ul(refused)) : '', h('div', { style: { fontSize: '12.5px', color: 'var(--muted)' } }, '【資料來源】KB1 CMS 評估標準、KB2 給付及支付基準、KB3 額度上限表；各碼支付價格依 KB2 查表。')); }
      r.append(h('div', { style: { fontSize: '12.5px', color: 'var(--muted)', marginTop: '6px' } }, '本建議僅供參考，實際等級與給付以照管專員評估及核定結果為準。')); return r;
    }
    const CO = { ok: ['var(--good-soft)', C.good, '✓'], warn: ['var(--amber-soft)', '#b84c14', '!'] };
    function show() {
      const end = fi === N - 1, ok7 = P.confirmed, okT = D.ok ? ['已核對，可以使用', '照管專員已核對，可以使用', '這份建議可以使用。'] : D.kind === 'out' ? ['已核對：不在範圍內', '照管專員已核對：不在範圍內，轉介照管中心', '這一筆不在範圍內，轉介照管中心處理。'] : ['已核對：由人接手', '照管專員已核對：沒有可用的建議，由人接手評估', '這一筆沒有可用的建議，由照管專員接手評估。']; D.S[7] = ok7 ? okT[0] : '草稿，等人核對'; D.T[7][1] = ok7 ? okT[1] : '顯示草稿，等待照管專員／個管師核對'; D.T[7][2] = ok7 ? 'ok' : 'warn';
      nd.forEach((n, i) => { const on = i <= fi; n.e.className = (on ? D.T[i][2] : 'off') + (i === fi ? ' cur' : ''); n.p.textContent = on ? D.S[i] : ''; });
      put(tr, D.T.slice(1).map(([n, d, st], j) => { const i = j + 1; return h('div', { class: (i > fi ? 'off' : i === fi ? 'cur' : ''), style: { background: CO[st][0], borderLeftColor: CO[st][1] } }, h('b', { style: { color: CO[st][1] } }, `${CO[st][2]} ${n}`), h('span', { class: /LLM 1|Code/.test(n) ? 'mono' : '' }, d)); }));
      const [t, ...x] = end && ok7 ? ['節點 7：已由照管專員核對', okT[2] + '改任何一個設定，都要重新執行、重新核對。'] : D.X[fi]; lines(calc, B(t), ...x);
      put(rep, fi < 6 ? h('div', { style: { border: '1.5px dashed #b9c7da', borderRadius: '10px', padding: '14px', fontSize: '14px', color: 'var(--muted)' } }, '報告：執行到節點 6 才會組出來。') : box(!end ? '節點 6 組好的草稿' : ok7 ? '節點 7 的回覆（已核對）' : '節點 7 的回覆（草稿，尚未核對）', report(), { bg: ok7 && end ? '#fff' : '#f3f7fd', bd: ok7 && end ? 'var(--good)' : 'var(--amber)' }));
      cb.disabled = !end; cb.checked = P.confirmed; cl.style.opacity = end ? 1 : .5; foot.className = end ? '' : 'dfx-hide'; run.textContent = fi && !end ? '▶ 從頭執行' : end ? '▶ 再執行一次' : '▶ 執行';
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; if (i < N - 1) P.confirmed = false; show(); }, ms: () => 2600 });
    const run = h('button', { class: 'btn primary', onclick: () => { p.stop(); p.go(0); p.play(); } }, '▶ 執行');
    const re = () => { p.stop(); P.confirmed = false; calcu(); relock(); fi = RM ? N - 1 : 0; show(); p.sync(); };
    ctl.append(row(seg(Object.keys(SC).map(k => [k, SC[k][0]]), () => P.sc, v => P.sc = v, re)), row(lbl('外籍看護：'), seg([['是', '是'], ['否', '否']], () => P.fc, v => P.fc = v, re), lbl('身分別（第1類含列冊低收、中低收）：'), seg([['一般戶', '一般戶'], ['第2類', '第2類'], ['第1類', '第1類']], () => P.inc, v => P.inc = v, re)), row(lbl('LLM 1 這次的輸出：'), seg([['ok', '正常 JSON'], ['fence', '加了 ```json'], ['trunc', '被截斷']], () => P.variant, v => P.variant = v, re), run, lbl('「輸出」的選項只影響 A–C。')));
    $('#w-flow').append(ctl, inp, p.el, calc, fl, h('div', { class: 'grid2 stage' }, h('div', null, h('div', { style: { fontSize: '13.5px', color: 'var(--muted)', marginBottom: '4px' } }, '執行紀錄（Tracing）'), tr), h('div', null, rep, cl)), foot);
    const relock = lock([calc, rep, fl], () => N, () => fi, i => { fi = i; show(); }); calcu(); relock(); fi = RM ? N - 1 : 0; show(); p.sync();
  })();

  // ================= P09 三層防呆 =================
  (function () {
    const CASES = [['```json\n{"cms_level": "6"}\n```', '多包了 ```json'], ['{"cms_level": "第 7 級"}', '寫成「第 7 級」'], ['{"cms_level": "重度"}', '沒有等級數字'], ['{"cms_level": 9}', '超出 2–8'], ['{"cms_level": "4-5"}', '寫成區間'], ['我認為是第 5 級。', '根本不是 JSON']];
    function run(raw) { let s0 = raw.replace(/```json/g, '').replace(/```/g, '').trim(), d; const log = [];
      try { d = JSON.parse(s0); log.push(['ok', raw.includes('```') ? '清掉 ``` 後解析成功' : '解析成功']); } catch (e) { log.push(['fail', 'JSON 解析失敗']); return { log, at: 0 }; }
      let lv = d.cms_level; const v0 = lv; if (typeof lv === 'string') { const q = lv.match(/^\s*(?:CMS\s*)?第?\s*([2-8])\s*級?\s*$/); lv = q ? +q[1] : null; log.push([lv ? 'ok' : 'warn', lv ? `「${v0}」→ ${lv}` : `「${v0}」不是單一等級`]); } else log.push(['ok', `已是整數 ${lv}`]);
      if (!Number.isInteger(lv) || lv < 2 || lv > 8) { log.push(['fail', '等級不在 2–8']); return { log, at: 2, v0 }; }
      log.push(['ok', '在 2–8 之間']); return { log, at: 3, lv, v0 }; }
    const GN = ['① 清洗標記', '② 轉成整數', '③ 範圍驗證', '查表算金額'], WHY = ['先取出 { } 裡的內容，再解析成欄位。', '整欄剛好是一個等級，才轉成整數；轉不成就留空，交給下一層擋。', '等級必須是 2 到 8 的整數。'];
    let ci = 0, fi = 0, r = run(CASES[0][0]); const calc = h('div', { class: 'mv-calc' }), g = h('div', { class: 'dfx-g' }), rawP = h('p'), rawB = h('div', { class: 'raw' }, h('b', null, 'LLM 1 回傳'), rawP), G = GN.map(t => { const p = h('p'), e = h('div', null, h('b', null, t), p); return { e, p }; }), res = h('div', { class: 'dfx-r' }), old = h('div', { class: 'dfx-r', style: { marginTop: '8px', borderColor: 'transparent', background: 'var(--bad-soft)' } }), wrap = flow(); g.append(rawB, ...G.map(x => x.e)); wrap.append(res, old);
    const n = () => r.log.length + 2, yuan = v => v.toLocaleString('en-US');
    function show() {
      const k = fi - 1, end = fi === n() - 1, ok = !!r.lv; rawP.textContent = CASES[ci][0]; rawB.className = 'raw' + (fi === 0 ? ' cur' : '');
      G.forEach((x, i) => { const L = r.log[i], on = i <= k && L; let c = '', t = ''; if (on) { c = L[0]; t = L[1]; } if (i === 3 && end && ok) { c = 'ok'; t = `CAPS[${r.lv}] = ${yuan(CAPS[r.lv])}`; } if (end && !ok && i >= r.log.length) { c = 'dead'; t = '沒有執行'; } x.e.className = c + (i === k && !end || (i === 3 && end && ok) ? ' cur' : ''); x.p.textContent = t || '\u00a0'; });
      res.className = 'dfx-r' + (end ? '' : ' dfx-hide'); old.className = 'dfx-r' + (end && !ok ? '' : ' dfx-hide'); res.style.borderColor = ok ? C.accent : C.bad; res.style.background = ok ? 'var(--accent-soft)' : 'var(--bad-soft)'; if (!ok) res.style.background = '#fff';
      put(res, B(ok ? `✓ 第 ${r.lv} 級，每月額度上限 ${yuan(CAPS[r.lv])} 元` : '✘ 無法判定：不給等級、不給金額，needs_review = True'), ok ? '金額從查表來，從頭到尾沒有經過任何一個 LLM。' : '模板改顯示「需人工覆核」，交給照管專員。');
      put(old, B(r.at === 0 ? '原手冊寫法：解析失敗就退回第 2 級' : `原手冊寫法：表裡查不到「${r.v0}」，就用預設值`), '等於悄悄給出 10,020 元。看起來很合理，使用者看不出是錯的。');
      if (!fi) lines(calc, B(`輸入：${CASES[ci][1]}`), '看它在哪一層被改好，或在哪一層被擋下來。');
      else if (!end) { const L = r.log[k]; lines(calc, B(`${GN[k]}`), WHY[k], h('span', { style: { color: L[0] === 'ok' ? '#8fe3b0' : '#ffb3a6' } }, (L[0] === 'ok' ? '✓ ' : '✗ ') + L[1])); }
      else lines(calc, B(ok ? '三層都過了，才會去查表' : `在第 ${r.at + 1} 層就停下來`), ok ? `用整數 ${r.lv} 去額度表找，得到 ${yuan(CAPS[r.lv])} 元。` : '後面的步驟不執行，也不會去查金額。');
    }
    const p = player({ count: n, get: () => fi, set: i => { fi = i; show(); }, ms: () => 1700 });
    const pick = i => { fi = 0; p.stop(); ci = i; r = run(CASES[ci][0]); relock(); fi = RM ? n() - 1 : 0; show(); p.sync(); if (!RM) p.play(); };
    $('#w-gates').append(row(...btns(CASES.map(([, t], i) => [i, t]), () => ci, pick)), p.el, calc, g, wrap, note('Prompt 寫得再清楚，模型還是可能多包一層 ```json、把 6 寫成「第 6 級」、或回一個不在 2–8 的數字。三層防呆分別擋這三種錯：清洗、轉型、驗證範圍。任何一層沒過就回「無法判定」並轉人工——寧可說不知道，也不要給一個看似合理的錯金額。'), src('程式邏輯與 CAPS 額度表同手冊第 38–39 頁（教學值，實際以衛福部公告為準）；三層防呆的說明見第 40 頁，200 筆回歸測試見第 53 頁。'));
    const relock = lock([calc, g], n, () => fi, i => { fi = i; show(); }); fi = RM ? n() - 1 : 0; show(); p.sync(); autoplay(g, p);
  })();

  // ================= P09 模板節點 =================
  (function () {
    const N = 4, PLAN = ['BA07 協助沐浴及洗頭', 'BA16 代購或代領或代送服務', 'CA07 IADLs 復能、ADLs 復能照護']; let rv = false, fi = 0;
    const calc = h('div', { class: 'mv-calc' }), i4 = h('div', { class: 'dfx-in', style: { borderColor: C.blue } }), i5 = h('div', { class: 'dfx-in', style: { borderColor: '#b84c14' } }), t = h('div', { class: 'dfx-t', style: { border: `1.5px solid ${C.accent}`, borderRadius: '11px', background: '#f7faff', padding: '10px 14px' } });
    const ph = s => h('code', null, `{{ ${s} }}`), em = (s, c) => h('em', { style: { background: c ? '#fdebdc' : '#dfeafa', color: c ? '#a04010' : '#1d467f' } }, s), kv = (k, v) => h('div', null, h('span', { class: 'mono' }, k), '：' + v);
    function show() {
      const f = fi >= 2, g = fi >= 3; put(i4, h('b', { style: { color: C.blue } }, '節點 4（程式碼）'), kv('level', rv ? '（空白）' : 7), kv('budget', rv ? '（空白）' : 32090), kv('rate', rv ? '（空白）' : 16), kv('needs_review', rv ? 'True' : 'False'), kv('reason', rv ? '等級不在 2–8' : '（空白）')); put(i5, h('b', { style: { color: '#b84c14' } }, '節點 5（LLM 2）'), kv('plan', rv ? '等級無法判定，不排計畫' : ''), rv ? '' : ul(PLAN));
      i4.classList.toggle('cur', fi === 1 || fi === 2); i5.classList.toggle('cur', fi === 3 && !rv);
      const v = (k, x, c, on) => on ? em(x, c) : ph(k);
      put(t, h('b', { style: { color: C.accent } }, '節點 6 模板'),
        h('div', { class: 'br ' + (fi ? (rv ? 'yes' : 'no') : '') }, h('small', null, 'needs_review 是 True 時用這段'), h('p', null, '無法判定，需人工覆核：', v('reason', '等級不在 2–8', 0, f && rv))),
        h('div', { class: 'br ' + (fi ? (rv ? 'no' : 'yes') : '') }, h('small', null, 'needs_review 是 False 時用這段'), h('p', null, '一、預估等級：第 ', v('level', '7', 0, f && !rv), ' 級'), h('p', null, '每月額度上限：', v('budget', '32090', 0, f && !rv), ' 元'), h('p', null, '自負額比率：', v('rate', '16', 0, f && !rv), '%'), h('p', null, '二、照顧計畫草稿'), h('div', { class: 'pl' }, g && !rv ? PLAN.map(x => h('p', null, '・', em(x, 1))) : [h('p', null, ph('plan')), h('p', null, '\u00a0'), h('p', null, '\u00a0')])),
        h('p', { style: { color: 'var(--muted)' } }, '本草稿僅供參考，以照管專員評估為準。'));
      const X = [['標題與段落結構寫死在模板裡', '{{ }} 是空格，等前面的節點把值送過來。', '不是拜託 LLM「請照這個格式」，而是程式保證每一份都長一樣。'], [`先看 needs_review：這次是 ${rv ? 'True' : 'False'}`, rv ? '選上面那段。下面有等級、金額和計畫的那段不會出現。' : '選下面那段，把等級、金額和計畫列出來。'], [rv ? '填入 reason' : '填入 level、budget、rate', rv ? '寫出為什麼無法判定，照管專員才知道要補查什麼。' : '三個值都來自節點 4，直接抄過來，不再經過 LLM。'], rv ? ['LLM 2 的計畫不顯示', '不會出現「沒有金額卻排了計畫」的矛盾。', '提醒文字也寫在模板裡，兩種情況都會有。'] : ['填入 plan', 'LLM 2 只負責寫計畫，不必排版，也不必抄金額。', '提醒文字也寫在模板裡，不靠 LLM 記得加。']][fi];
      lines(calc, B(X[0]), ...X.slice(1));
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(); }, ms: () => 2500 });
    $('#w-template').append(row(...btns([[false, '一般個案'], [true, '需人工覆核']], () => rv, v => { p.stop(); rv = v; relock(); fi = RM ? N - 1 : 0; show(); p.sync(); if (!RM) p.play(); })), p.el, calc, h('div', { class: 'grid2 stage' }, h('div', { class: 'dfx-ii' }, i4, i5), t),
      note('如果讓 LLM 2 直接寫完整報告，它同時要判斷病況、算預算、還要排版，很容易出錯。拆開之後：前面的節點各做一件事，模板節點只把結果放進固定的格子。段落結構、免責聲明、需要人工覆核時的說明文字，都由模板保證，不是靠 Prompt 拜託。'), src('服務項目為示意；第 7 級額度 32,090 元為手冊第 38 頁教學值。模板節點的設計理由見手冊第 43 頁，needs_review 的用途見第 39 頁。'));
    const relock = lock([calc, t], () => N, () => fi, i => { fi = i; show(); }); fi = RM ? N - 1 : 0; show(); p.sync(); autoplay(t, p);
  })();

  Motion.init({ skip: ['p13'] });
})();
