/* Dify 實作手冊 第五輪（2026-12-20）：動畫與圖解補強
   w-memory（手冊 p20）、w-paramflow（p27）、w-gates（p38–40）、w-template（p43）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (null) || ['#0d6b67', '#b45309', '#2b6cb0', '#7c3aed', '#c0392b', '#2f7d4f'];
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, opacity: o.op ?? null, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}${o.mono ? ';font-family:var(--mono)' : ''}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: Math.max(0, w), height: Math.max(0, hh), rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, sv);
  const CI = (sv, cx, cy, r, o = {}) => s('circle', { cx, cy, r, fill: o.f || C.accent, stroke: o.st || 'none', 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, sv);
  const P = (sv, d, o = {}) => s('path', { d, fill: o.f || 'none', stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, sv);
  const wrap = () => h('div', { class: 'mxh-sv' });
  const btn = (t, f, cls) => { const b = h('button', { class: 'btn sm' + (cls ? ' ' + cls : '') }, t); b.onclick = f; return b; };
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  function tween(dur, f, done) {
    if (RM) { f(1); if (done) done(); return { stop() {} }; }
    let st = null, id = 0, alive = true;
    const step = t => { if (!alive) return; if (st == null) st = t; const p = Math.min(1, (t - st) / dur); f(p); if (p < 1) id = requestAnimationFrame(step); else if (done) done(); };
    id = requestAnimationFrame(step); return { stop() { alive = false; cancelAnimationFrame(id); } };
  }
  /* 依序執行動畫步驟；任何時候重播都會中止上一輪 */
  function seq() {
    let gen = 0, cur = null;
    return {
      run(steps) {
        const g = ++gen; if (cur) cur.stop();
        let i = 0;
        const nxt = () => { if (g !== gen || i >= steps.length) return; const st = steps[i++];
          if (typeof st === 'number') { if (RM) nxt(); else setTimeout(nxt, st); return; }
          const r = st(nxt); if (r && r.stop) cur = r; };
        nxt();
      }
    };
  }
  function onVisible(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: .35 });
    io.observe(el);
  }
  const fade = (el, dur = 400) => next => { el.setAttribute('opacity', 0); return tween(dur, p => el.setAttribute('opacity', p), next); };
  document.head.append(h('style', null, '.mxh-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.mxh-sv svg.chart{min-width:700px}}'));


  /* ==========================================================================
     A. 對話記憶：文字生成器記不住上一句，Chatbot 會把歷史帶進去（手冊第 20 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-memory'); if (!box) return;
    const TURNS = [['我媽媽 82 歲，中風後右側無力。', '了解。中風後右側無力，日常活動可能需要協助……', '了解。中風後右側無力，日常活動可能需要協助……'],
      ['她可以申請哪些服務？', '要看是哪一位長者、失能程度如何，請補充更多資訊。', '82 歲、中風後右側無力，可先申請長照需要等級評估……'],
      ['我剛才說她幾歲？', '抱歉，我沒有先前的對話內容。', '您說她 82 歲。']];
    const TOK = [[60, 60], [55, 140], [50, 230]];
    const W = 860, H = 400, sv = svgBox(wrap(), W, H), sq = seq();
    const LX = [20, 440], LW = 400;
    ['文字生成器：每次呼叫都是獨立的', 'Chatbot：把對話歷史帶進 Context'].forEach((t, k) => { R(sv, LX[k], 12, LW, 300, { f: k ? '#f2f8f7' : '#fbfaf6', st: C.line }); T(sv, LX[k] + 12, 34, t, { fs: 12.5, w: 700, c: k ? C.accent : C.blue }); });
    const lanes = [0, 1].map(k => ({ g: s('g', null, sv), ctx: s('g', null, sv), tok: T(sv, LX[k] + LW - 12, 34, '', { a: 'end', fs: 11, mono: true, c: 'var(--muted)' }) }));
    const s1 = T(sv, 24, 340, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 362, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 384, '', { fs: 12, c: C.accent, w: 700 });
    const bubble = (g, x, y, w, t, me, col) => { const lines = []; let cur = ''; for (const ch of t) { cur += ch; if (cur.length >= Math.floor((w - 20) / 12)) { lines.push(cur); cur = ''; } } if (cur) lines.push(cur);
      const hh = 10 + lines.length * 16; R(g, me ? x + LW - 24 - w : x, y, w, hh, { f: me ? '#fff' : col, st: me ? C.line : 'none', rx: 8 }); lines.forEach((l, i) => T(g, (me ? x + LW - 24 - w : x) + 10, y + 18 + i * 16, l, { fs: 11.5 })); return hh; };
    function play() {
      lanes.forEach(l => { l.g.innerHTML = ''; l.ctx.innerHTML = ''; l.tok.textContent = ''; }); s1.textContent = s2.textContent = s3.textContent = '';
      const ys = [48, 48], cum = [0, 0], steps = [];
      TURNS.forEach(([q, a0, a1], i) => {
        steps.push(next => { s1.textContent = `第 ${i + 1} 句：「${q}」`; s2.textContent = i === 0 ? '兩邊都答得出來：答案就在這一句裡' : i === 1 ? '左邊不知道「她」是誰；右邊把上一輪一起送進模型' : '關鍵測試：記得才算成功';
          [0, 1].forEach(k => { const L0 = lanes[k]; const hq = bubble(L0.g, LX[k] + 12, ys[k], 230, q, true); ys[k] += hq + 6; cum[k] += TOK[i][k]; L0.tok.textContent = `這次送出約 ${TOK[i][k]} tokens`; });
          return tween(RM ? 1 : 500, () => {}, next); }, 500,
          next => { [0, 1].forEach(k => { const ha = bubble(lanes[k].g, LX[k] + 12, ys[k], 300, k ? a1 : a0, false, k ? '#dff0ec' : (i === 2 ? '#fdecea' : '#eef4fb')); ys[k] += ha + 10; }); return tween(RM ? 1 : 400, () => {}, next); }, 700);
      });
      steps.push(next => { s1.textContent = '差別在送進模型的內容，不在模型本身'; s2.textContent = `代價：Chatbot 每一輪都重送歷史，三輪合計約 ${cum[1]} tokens，文字生成器約 ${cum[0]}`;
        s3.textContent = '長對話要設記憶視窗（Chatflow 的 LLM 節點可設要帶幾輪），太長既貴也容易被前面的內容干擾'; next(); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('模型本身沒有記憶。Chatbot 之所以能接續對話，是因為 Dify 每次呼叫都把前面的對話一起放進 Context；文字生成器每次只送這一句，所以第三句一定答不出來。手冊建議的驗證方法就是這個：先講一件事，再問「我剛才說什麼」。'),
      src('對話內容與 token 數為示意；Ex2 的三個關鍵設定見手冊第 20 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 工具參數誰來填：Workflow 你事先填好，Agent 執行時自己決定（手冊第 27 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-paramflow'); if (!box) return;
    const W = 860, H = 400, sv = svgBox(wrap(), W, H), sq = seq();
    R(sv, 16, 10, 828, 128, { f: '#f7f9fb', st: C.line }); T(sv, 28, 30, 'Workflow：你來填參數', { fs: 12.5, w: 700, c: C.blue });
    R(sv, 16, 150, 828, 182, { f: '#fbf7f0', st: C.line }); T(sv, 28, 170, 'Agent：它自己決定查什麼、查幾次', { fs: 12.5, w: 700, c: C.amber });
    const node = (x, y, w, t1, t2, col) => { const r = R(sv, x, y, w, 46, { f: '#fff', st: col, sw: 1.4 }); T(sv, x + 10, y + 19, t1, { fs: 11.5, w: 700 }); const t = T(sv, x + 10, y + 37, t2, { fs: 10.5, mono: true, c: 'var(--muted)' }); return { r, t }; };
    const w1 = node(28, 44, 180, '開始：keyword', '「喘息服務 申請」', C.blue), w2 = node(250, 44, 300, '搜尋工具：query 綁定', '{{#start.keyword#}}', C.blue), w3 = node(592, 44, 238, '結果 → LLM 整理', '', C.blue);
    L(sv, 208, 67, 250, 67, { c: '#b8bec6', w: 1.6 }); L(sv, 550, 67, 592, 67, { c: '#b8bec6', w: 1.6 });
    const wq = T(sv, 260, 120, '', { fs: 11, mono: true, c: C.blue });
    const a1 = node(28, 184, 180, '目標', '「研究喘息服務怎麼申請」', C.amber), a2 = node(250, 184, 220, 'LLM 自己生成 query', '', C.amber);
    L(sv, 208, 207, 250, 207, { c: '#b8bec6', w: 1.6 });
    const aq = [0, 1, 2].map(i => { const g = s('g', { opacity: 0 }, sv); R(g, 500, 182 + i * 44, 330, 36, { f: '#fff', st: C.amber, rx: 6 }); const t = T(g, 512, 205 + i * 44, '', { fs: 11, mono: true }); return { g, t }; });
    const atr = T(sv, 28, 262, '', { fs: 11.5, w: 700, c: C.amber }), atr2 = T(sv, 28, 282, '', { fs: 11 }), atr3 = T(sv, 28, 302, '', { fs: 11 });
    const pk = CI(sv, -20, -20, 7, { f: C.blue, st: '#fff', sw: 2 });
    const s1 = T(sv, 24, 358, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 382, '', { fs: 12, c: 'var(--muted)' });
    const Q = ['search("喘息服務 申請資格")', 'search("喘息服務 2026 年度額度")', 'search("新北 喘息服務 據點")'];
    function play() {
      [w1, w2, w3, a1, a2].forEach(n => n.r.setAttribute('fill', '#fff')); w3.t.textContent = ''; wq.textContent = ''; aq.forEach(q => { q.g.setAttribute('opacity', 0); q.t.textContent = ''; }); atr.textContent = atr2.textContent = atr3.textContent = ''; s1.textContent = s2.textContent = '';
      sq.run([
        next => { w1.r.setAttribute('fill', '#eef4fb'); s1.textContent = 'Workflow：查什麼，是你在設計時就寫死的'; s2.textContent = '開始節點的 keyword 綁到搜尋工具的 query 欄位'; return tween(RM ? 1 : 700, p => { pk.setAttribute('cx', lerp(118, 400, ease(p))); pk.setAttribute('cy', 67); }, next); },
        next => { w2.r.setAttribute('fill', '#eef4fb'); wq.textContent = '實際送出：search("喘息服務 申請")　·　1 次'; return tween(RM ? 1 : 600, p => pk.setAttribute('cx', lerp(400, 710, ease(p))), next); },
        next => { w3.r.setAttribute('fill', C.soft); w3.t.textContent = '每次都一樣，可重現'; s2.textContent = '上線前就能審核「它會查什麼」；限制是你得事先知道要查什麼'; return tween(400, () => {}, next); }, 800,
        next => { pk.setAttribute('fill', C.amber); a1.r.setAttribute('fill', '#fdf1e2'); s1.textContent = 'Agent：只給目標，查詢詞由 LLM 在執行時產生'; s2.textContent = '它會判斷資訊夠不夠，不夠就換個詞再查'; return tween(RM ? 1 : 700, p => { pk.setAttribute('cx', lerp(118, 360, ease(p))); pk.setAttribute('cy', 207); }, next); },
        ...Q.map((q, i) => next => { a2.r.setAttribute('fill', '#fdf1e2'); aq[i].t.textContent = q; return tween(RM ? 1 : 500, p => aq[i].g.setAttribute('opacity', p), next); }).flatMap(f => [f, 350]),
        next => { atr.textContent = '這三個查詢詞，上線前沒有人看過'; atr2.textContent = '・同一個目標再問一次，查詢詞與次數可能不同'; atr3.textContent = '・查了什麼、對不對，只能事後打開 Tracing 看';
          s1.textContent = '醫療場域：需要可稽核，就選 Workflow'; s2.textContent = '任務模糊、需要探索時才用 Agent，並設迭代上限、保留 Tracing'; return tween(300, () => {}, next); }]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('兩者都會呼叫同一個搜尋工具，差別在參數是誰填的。Workflow 的參數是你綁好的變數，事前就能審核、每次結果一致；Agent 的參數由模型臨場決定，能處理模糊的任務，但它查了什麼只能事後在 Tracing 裡看。手冊因此建議：需要可稽核的醫療流程，優先用 Workflow。'),
      src('查詢詞為示意；兩種參數處理方式的對照見手冊第 27 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. Code 節點的三層防呆：每一層擋一種真實會發生的錯（手冊第 38–40 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-gates'); if (!box) return;
    const CAPS = { 2: 10020, 3: 15460, 4: 18580, 5: 24100, 6: 28070, 7: 32090, 8: 36180 };
    const CASES = [['```json\n{"cms_level": "6"}\n```', '多包了 ```json'], ['{"cms_level": "第 7 級"}', '寫成「第 7 級」'], ['{"cms_level": "重度"}', '沒有等級數字'], ['{"cms_level": 9}', '超出 2–8'], ['{"cms_level": "4-5"}', '寫成區間'], ['我認為是第 5 級。', '根本不是 JSON']];
    function run(raw) { let s0 = raw.replace(/```json/g, '').replace(/```/g, '').trim(), d; const log = [];
      try { d = JSON.parse(s0); log.push(['ok', raw.includes('```') ? '清掉 ``` 後解析成功' : '解析成功']); } catch (e) { log.push(['fail', 'JSON 解析失敗']); return { log, at: 0 }; }
      let lv = d.cms_level; if (typeof lv === 'string') { const m = lv.match(/^\s*(?:CMS\s*)?第?\s*([2-8])\s*級?\s*$/); lv = m ? +m[1] : null; log.push([lv ? 'ok' : 'warn', lv ? `「${d.cms_level}」→ ${lv}` : `「${d.cms_level}」不是單一等級`]); } else log.push(['ok', `已是整數 ${lv}`]);
      if (!Number.isInteger(lv) || lv < 2 || lv > 8) { log.push(['fail', '等級不在 2–8']); return { log, at: 2 }; }
      log.push(['ok', '在 2–8 之間']); return { log, at: 3, lv }; }
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const GX = [210, 370, 530, 690], GN = ['① 清洗標記', '② 轉成整數', '③ 範圍驗證', '查表算金額'];
    T(sv, 24, 28, 'LLM 1 回傳', { fs: 12, w: 700 });
    const raw = R(sv, 24, 38, 160, 84, { f: '#1f2933', st: 'none', rx: 6 }); const rawT = [0, 1, 2].map(i => T(sv, 34, 60 + i * 18, '', { fs: 10.5, mono: true, c: '#e6edf3' }));
    const gates = GN.map((t, i) => { const r = R(sv, GX[i], 46, 140, 66, { f: '#fff', st: i === 3 ? C.accent : C.line, sw: 1.6 }); T(sv, GX[i] + 70, 70, t, { a: 'middle', fs: 12, w: 700 }); const m = T(sv, GX[i] + 70, 94, '', { a: 'middle', fs: 10.5 }); if (i < 3) L(sv, GX[i] - 26 + (i ? 0 : 0), 79, GX[i], 79, { c: '#b8bec6', w: 1.6 }); return { r, m }; });
    L(sv, 184, 79, 210, 79, { c: '#b8bec6', w: 1.6 }); L(sv, 664, 79, 690, 79, { c: '#b8bec6', w: 1.6 });
    const pk = CI(sv, -20, -20, 8, { f: C.amber, st: '#fff', sw: 2 });
    const res = s('g', { opacity: 0 }, sv); const resR = R(res, 24, 146, 812, 84, { f: C.soft, st: C.accent, sw: 1.5 }); const resT = T(res, 40, 176, '', { fs: 14, w: 700 }), resS = T(res, 40, 202, '', { fs: 12 });
    const old = s('g', { opacity: 0 }, sv); R(old, 24, 242, 812, 56, { f: '#fdecea', st: 'none' }); const oldT = T(old, 40, 266, '', { fs: 12.5, w: 700, c: C.bad }), oldS = T(old, 40, 286, '', { fs: 11.5 });
    const s1 = T(sv, 24, 330, '', { fs: 13, w: 700 }), s2 = T(sv, 24, 352, '', { fs: 12, c: 'var(--muted)' });
    let ci = 0;
    function play() {
      const [rw, why] = CASES[ci], r = run(rw); rw.split('\n').concat(['', '']).slice(0, 3).forEach((l, i) => rawT[i].textContent = l);
      gates.forEach(g => { g.r.setAttribute('fill', '#fff'); g.m.textContent = ''; }); res.setAttribute('opacity', 0); old.setAttribute('opacity', 0); s1.textContent = `輸入：${why}`; s2.textContent = '';
      const steps = [next => tween(RM ? 1 : 500, p => { pk.setAttribute('cx', lerp(184, GX[0] + 70, ease(p))); pk.setAttribute('cy', 79); pk.setAttribute('fill', C.amber); }, next)];
      r.log.forEach(([st, msg], i) => {
        steps.push(next => { const g = gates[i]; g.m.textContent = msg; g.m.style.fill = st === 'fail' ? C.bad : st === 'warn' ? C.amber : C.good; g.r.setAttribute('fill', st === 'fail' ? '#fdecea' : st === 'warn' ? '#fdf1e2' : C.soft); if (st === 'fail') pk.setAttribute('fill', C.bad); return tween(RM ? 1 : 400, () => {}, next); }, 300);
        if (r.log[i][0] !== 'fail' && i < 3) steps.push(next => tween(RM ? 1 : 500, p => pk.setAttribute('cx', lerp(GX[i] + 70, GX[i + 1] + 70, ease(p))), next));
      });
      steps.push(next => {
        if (r.lv) { gates[3].r.setAttribute('fill', C.soft); gates[3].m.textContent = `CAPS[${r.lv}] = ${CAPS[r.lv].toLocaleString()}`; gates[3].m.style.fill = C.accent; resR.setAttribute('fill', C.soft); resR.setAttribute('stroke', C.accent);
          resT.textContent = `✓ 第 ${r.lv} 級，每月額度上限 ${CAPS[r.lv].toLocaleString()} 元`; resS.textContent = '金額從查表來，從頭到尾沒有經過任何一個 LLM'; s2.textContent = '三層都過了，才會去查表'; }
        else { resR.setAttribute('fill', '#fdecea'); resR.setAttribute('stroke', C.bad); resT.textContent = '✘ 無法判定：不給等級、不給金額，needs_review = True'; resS.textContent = '模板改顯示「需人工覆核」，交給照管專員'; s2.textContent = `在第 ${r.at + 1} 層就停下來`;
          oldT.textContent = '原手冊寫法：解析失敗就退回第 2 級'; oldS.textContent = '等於悄悄給出 10,020 元——看起來很合理，使用者看不出是錯的'; old.setAttribute('opacity', 1); }
        return tween(400, p => res.setAttribute('opacity', p), next); });
      sq.run(steps);
    }
    const bs = CASES.map(([, why], i) => btn(why, () => { ci = i; bs.forEach((b, k) => b.classList.toggle('primary', k === i)); play(); })); bs[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), ...bs), sv.parentNode,
      note('Prompt 寫得再清楚，模型還是可能多包一層 ```json、把 6 寫成「第 6 級」、或回一個不在 2–8 的數字。三層防呆分別擋這三種錯：清洗、轉型、驗證範圍。任何一層沒過就回「無法判定」並轉人工——寧可說不知道，也不要給一個看似合理的錯金額。'),
      src('程式邏輯與 CAPS 額度表同手冊第 38–39 頁（教學值，實際以衛福部公告為準）；三層防呆的說明見第 40 頁，200 筆回歸測試見第 53 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 模板節點：固定段落由程式決定，內容由前面節點填入（手冊第 43 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-template'); if (!box) return;
    const W = 860, H = 410, sv = svgBox(wrap(), W, H), sq = seq();
    const card = (x, y, w, hh, t, col) => { R(sv, x, y, w, hh, { f: '#fff', st: col, sw: 1.4 }); T(sv, x + 10, y + 20, t, { fs: 11.5, w: 700, c: col }); };
    card(20, 20, 250, 96, 'arg1：評估結果（LLM 1＋Code）', C.blue); card(20, 130, 250, 110, 'arg2：照顧計畫與費用（LLM 2）', C.amber);
    const a1 = [0, 1, 2].map(i => T(sv, 30, 64 + i * 20, '', { fs: 11 })), a2 = [0, 1, 2, 3].map(i => T(sv, 30, 172 + i * 20, '', { fs: 11 }));
    R(sv, 320, 20, 520, 300, { f: '#fbfaf6', st: C.accent, sw: 1.6 }); T(sv, 332, 42, '節點 6 模板 → 一份完整的建議書', { fs: 12, w: 700, c: C.accent });
    const fixed = (y, t) => T(sv, 340, y, t, { fs: 12.5, w: 700 });
    fixed(70, '【長照 3.0 評估建議書】'); fixed(100, '一、評估結果'); const sec2 = fixed(184, '二、建議照顧計畫與費用'); const disc = T(sv, 340, 306, '※ 本建議僅供參考，最終以照管專員評估為準。', { fs: 11, c: 'var(--muted)' });
    const f1 = [0, 1, 2].map(i => T(sv, 356, 122 + i * 20, '', { fs: 11.5, c: C.blue })), f2 = [0, 1, 2, 3].map(i => T(sv, 356, 206 + i * 20, '', { fs: 11.5, c: C.amber }));
    const pk1 = CI(sv, -20, -20, 7, { f: C.blue, st: '#fff', sw: 2 }), pk2 = CI(sv, -20, -20, 7, { f: C.amber, st: '#fff', sw: 2 });
    const s1 = T(sv, 24, 352, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 376, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 398, '', { fs: 12, c: C.accent, w: 700 });
    let review = false;
    function play() {
      const A1 = review ? ['狀態：無法判定', 'needs_review = True', '原因：等級不在 2–8'] : ['CMS 第 7 級（重度失能）', '每月額度上限 32,090 元', '一般戶自付 16%'];
      const A2 = review ? ['（未產生計畫）', '', '', ''] : ['BA07 協助沐浴及洗頭', 'BA16 代購或代領或代送服務', 'CA07 IADLs 復能、ADLs 復能照護', '費用由 Code 節點核算：未超過上限'];
      A1.forEach((t, i) => a1[i].textContent = t); A2.forEach((t, i) => a2[i].textContent = t); f1.forEach(t => t.textContent = ''); f2.forEach(t => t.textContent = ''); sec2.textContent = '二、建議照顧計畫與費用'; s1.textContent = s2.textContent = s3.textContent = '';
      sq.run([
        next => { s1.textContent = '標題與段落結構寫死在模板裡'; s2.textContent = '不是拜託 LLM「請照這個格式」，而是程式保證每一份都長一樣'; return tween(500, () => {}, next); }, 400,
        next => { s1.textContent = '{{ arg1 }} 填進第一段'; return tween(RM ? 1 : 700, p => { pk1.setAttribute('cx', lerp(270, 350, ease(p))); pk1.setAttribute('cy', lerp(68, 122, ease(p))); }, next); },
        next => { A1.forEach((t, i) => f1[i].textContent = '・' + t); pk1.setAttribute('cx', -20); return tween(300, () => {}, next); }, 300,
        next => { s1.textContent = review ? '需要人工覆核時，第二段換成固定的轉介說明' : '{{ arg2 }} 填進第二段'; return tween(RM ? 1 : 700, p => { pk2.setAttribute('cx', lerp(270, 350, ease(p))); pk2.setAttribute('cy', lerp(180, 206, ease(p))); }, next); },
        next => { pk2.setAttribute('cx', -20);
          if (review) { sec2.textContent = '二、需人工覆核'; f2[0].textContent = '・本次無法自動判定等級，不提供計畫與金額'; f2[1].textContent = '・請照管專員到宅評估，或撥 1966 長照專線'; }
          else A2.forEach((t, i) => f2[i].textContent = '・' + t);
          s2.textContent = review ? '模板依 needs_review 選段落：不會出現「沒有金額卻排了計畫」的矛盾' : '評估與排程拆給不同節點，模板只負責組合——每個節點的任務都更單純';
          s3.textContent = '免責聲明也寫在模板裡：不靠 LLM 記得加'; return tween(300, () => {}, next); }]);
    }
    const b1 = btn('一般個案', () => { review = false; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('需人工覆核', () => { review = true; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('如果讓 LLM 2 直接寫完整報告，它同時要判斷病況、算預算、還要排版，很容易出錯。拆開之後：前面的節點各做一件事，模板節點只把結果放進固定的格子。段落結構、免責聲明、需要人工覆核時的轉介文字，都由模板保證，不是靠 Prompt 拜託。'),
      src('服務項目為示意；第 7 級額度 32,090 元為手冊第 38 頁教學值。模板節點的設計理由見手冊第 43 頁，needs_review 的用途見第 39 頁。'));
    onVisible(sv, play);
  })();

  /* 講義深層連結：#w-xxx 進站後捲到該互動框並閃一下 */
  (function () {
    if (window.__deepLinkFix) return; window.__deepLinkFix = true;
    document.head.append(h('style', null, '@keyframes dlflash{0%{box-shadow:0 0 0 4px rgba(180,83,9,.55)}100%{box-shadow:0 0 0 4px rgba(180,83,9,0)}}.dl-hit{animation:dlflash 2.4s ease-out 1}'));
    function go() {
      const id = decodeURIComponent((location.hash || '').slice(1)); if (!id) return;
      const el = document.getElementById(id); if (!el) return;
      const tgt = el.closest('.wd') || el, bar = document.querySelector('.topbar');
      const off = (bar ? bar.getBoundingClientRect().height : 0) + 14;
      window.scrollTo({ top: tgt.getBoundingClientRect().top + window.pageYOffset - off, behavior: 'auto' });
      tgt.classList.remove('dl-hit'); void tgt.offsetWidth; tgt.classList.add('dl-hit');
    }
    const run = () => { go(); setTimeout(go, 450); setTimeout(go, 1300); };
    if (document.readyState === 'complete') run(); else window.addEventListener('load', run);
    window.addEventListener('hashchange', go);
  })();
})();
