/* M8 第五輪（2026-12-20）：動畫與圖解補強
   w-ragpipe（講義 p37–38）、w-hybrid（p41、48）、w-itercap（p26、67）、w-n8ndify（p96–97）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M8 && window.M8.COL) || ['#0e7a84', '#c8561b', '#2c67b5', '#6b49a8', '#bc3838', '#2c7a4b'];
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
     A. RAG 四步一次走完：索引（切塊→嵌入→存）＋ 查詢（嵌入→召回→生成）（講義第 37–38 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-ragpipe'); if (!box) return;
    const CH = [['段1', 'CMS 第 4 級額度', 640, 92], ['段2', 'CMS 第 5 級額度', 690, 118], ['段3', '申請流程', 790, 150], ['段4', '交通接送', 610, 226],
      ['段5', '輔具補助', 668, 238], ['段6', '喘息服務', 730, 212], ['段7', '自付比率', 735, 78], ['段8', '外籍看護條件', 575, 160]];
    const QS = [
      { q: '第 4 級每月給付多少？', x: 606, y: 96, sim: [.86, .74, .42, .25, .22, .24, .61, .30],
        a: '回答：第 4 級每月額度 18,580 元〔來源：段1〕', s: '只根據召回的段落回答並附來源；正式系統的金額仍交給程式碼節點查表', kind: 'ok' },
      { q: '請外籍看護，還能申請輔具嗎？', x: 600, y: 196, sim: [.28, .26, .40, .44, .69, .52, .31, .81],
        a: '回答：依段8、段5 說明可申請的項目與條件〔來源：段8、段5〕', s: '一個問題牽涉兩個主題，Top-K=3 讓兩段都進得來', kind: 'ok' },
      { q: '國民年金怎麼申請？', x: 812, y: 258, sim: [.18, .17, .38, .21, .16, .20, .33, .27],
        a: '回答：查無相關資料，建議洽詢勞保局（國民年金承辦單位）。', s: '沒有任何段落過閾值 0.5 → 走拒答出口，不讓模型自己編', kind: 'none' }];
    const K = 3, THR = .5;
    const W = 860, H = 500, sv = svgBox(wrap(), W, H), sq = seq();
    T(sv, 24, 22, '索引階段　事前做一次（文件變更才重做）', { fs: 12.5, w: 700, c: C.accent });
    R(sv, 24, 36, 96, 120, { f: '#f7faff', st: '#8294ad', sw: 1.4 });
    for (let i = 0; i < 6; i++) L(sv, 36, 60 + i * 14, 108, 60 + i * 14, { c: '#c3cedd', w: 3 });
    T(sv, 72, 150, '給付基準 PDF', { a: 'middle', fs: 11, w: 700 });
    const stepT = [T(sv, 150, 40, '① 切塊', { fs: 12, w: 700, op: .25 }), T(sv, 400, 22, '② 嵌入：每段變成一個向量', { fs: 12, w: 700, op: .25 })];
    const chG = CH.map(([id, t], i) => { const g = s('g', { opacity: 0 }, sv), x = 150 + (i % 2) * 118, y = 50 + Math.floor(i / 2) * 27;
      R(g, x, y, 110, 22, { f: '#fff', st: C.accent, rx: 4 }); T(g, x + 6, y + 15, `${id} ${t}`, { fs: 10.5 }); return { g, x: x + 110, y: y + 11 }; });
    R(sv, 540, 36, 300, 240, { f: '#f7f9fb', st: C.line }); T(sv, 552, 54, '向量空間（示意：1024 維畫成 2 維）', { fs: 11, c: 'var(--muted)' });
    const lineG = s('g', null, sv);
    const dots = CH.map(([id], i) => { const g = s('g', { opacity: 0 }, sv); const c = CI(g, 0, 0, 6, { f: C.accent }); const t = T(g, 9, 4, id, { fs: 10.5, w: 700 }); return { g, c, t }; });
    const setDot = (d, x, y) => d.g.setAttribute('transform', `translate(${x},${y})`);
    L(sv, 20, 290, 840, 290, { c: C.line, w: 1 });
    T(sv, 24, 312, '查詢階段　每一次提問都跑一遍', { fs: 12.5, w: 700, c: C.blue });
    const qG = s('g', { opacity: 0 }, sv); CI(qG, 0, 0, 8, { f: C.amber, st: '#fff', sw: 2 }); T(qG, -12, 4, '問題', { a: 'end', fs: 11, w: 700, c: C.amber });
    const qT = T(sv, 24, 336, '', { fs: 14, w: 700 }), stT = T(sv, 24, 358, '', { fs: 12, c: 'var(--muted)' });
    T(sv, 24, 382, `③ 召回：相似度排名（閾值 ${THR}、Top-K=${K}）`, { fs: 11.5, w: 700 });
    const rk = CH.map((_, i) => { const g = s('g', { opacity: 0 }, sv); const lab = T(g, 24, 0, '', { fs: 10.5 }); const bar = R(g, 120, -9, 0, 11, { f: '#c3cedd', st: 'none', rx: 2 }); const v = T(g, 0, 0, '', { fs: 10.5, mono: true }); return { g, lab, bar, v }; });
    const thrL = L(sv, 120 + THR * 220, 388, 120 + THR * 220, 496, { c: C.bad, w: 1.6, dash: '4 3' });
    const pr = s('g', { opacity: 0 }, sv); R(pr, 420, 300, 420, 104, { f: '#eef3fa', st: 'none' }); T(pr, 432, 320, '④ 生成：送進 LLM 的提示詞', { fs: 12, w: 700 });
    T(pr, 432, 342, '〔系統〕只依下方段落回答；找不到就說查無相關資料。', { fs: 11.5 });
    const prC = T(pr, 432, 364, '', { fs: 11.5, c: C.accent, w: 600 }), prQ = T(pr, 432, 386, '', { fs: 11.5 });
    const ans = s('g', { opacity: 0 }, sv), ansR = R(ans, 420, 414, 420, 76, { f: C.soft, st: C.accent, sw: 1.5 });
    const ansT = T(ans, 432, 440, '', { fs: 12.5, w: 700 }), ansS = T(ans, 432, 464, '', { fs: 11 }), ansS2 = T(ans, 432, 480, '', { fs: 11, c: 'var(--muted)' });
    let indexed = false, qi = 0;
    function indexSteps() {
      const st = [];
      st.push(next => { stepT[0].setAttribute('opacity', 1); return tween(900, p => chG.forEach((c, i) => c.g.setAttribute('opacity', Math.max(0, Math.min(1, p * 8 - i)))), next); }, 250);
      st.push(next => { stepT[1].setAttribute('opacity', 1); dots.forEach(d => d.g.setAttribute('opacity', 1));
        return tween(1100, p => dots.forEach((d, i) => { const e = ease(Math.max(0, Math.min(1, p * 1.6 - i * .08))); setDot(d, lerp(chG[i].x, CH[i][2], e), lerp(chG[i].y, CH[i][3], e)); }), next); }, 300);
      st.push(next => { indexed = true; next(); });
      return st;
    }
    function query() {
      const Q = QS[qi], order = Q.sim.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]), pass = order.filter(([v], r) => v >= THR && r < K).map(([, i]) => i);
      lineG.innerHTML = ''; qG.setAttribute('opacity', 0); [pr, ans].forEach(g => g.setAttribute('opacity', 0)); rk.forEach(r => r.g.setAttribute('opacity', 0));
      dots.forEach(d => { d.c.setAttribute('r', 6); d.c.setAttribute('fill', C.accent); });
      qT.textContent = `「${Q.q}」`; stT.textContent = '';
      return [
        next => { stT.textContent = '問題也用同一個嵌入模型轉成向量，落在空間裡'; qG.setAttribute('opacity', 1); return tween(700, p => { const e = ease(p); qG.setAttribute('transform', `translate(${lerp(150, Q.x, e)},${lerp(330, Q.y, e)})`); }, next); }, 250,
        next => { stT.textContent = '跟每一段算相似度：越近越像';
          const ls = CH.map((c, i) => L(lineG, Q.x, Q.y, Q.x, Q.y, { c: Q.sim[i] >= THR ? C.accent : '#c3cedd', w: 1 + Q.sim[i] * 2.5, dash: Q.sim[i] >= THR ? null : '3 3' }));
          return tween(800, p => ls.forEach((l, i) => { l.setAttribute('x2', lerp(Q.x, CH[i][2], p)); l.setAttribute('y2', lerp(Q.y, CH[i][3], p)); }), next); }, 200,
        next => { order.forEach(([v, i], r) => { const g = rk[r], y = 402 + r * 12.5; g.g.setAttribute('transform', `translate(0,${y - 402 + 10})`); g.g.setAttribute('opacity', 1);
            g.lab.setAttribute('y', 394); g.lab.textContent = `${CH[i][0]} ${CH[i][1]}`.slice(0, 11); g.bar.setAttribute('y', 385); g.v.setAttribute('y', 394);
            const ok = pass.includes(i); g.bar.setAttribute('fill', ok ? C.accent : v >= THR ? C.amber : '#c3cedd'); g.lab.style.fontWeight = ok ? 700 : 400; });
          return tween(700, p => order.forEach(([v], r) => { rk[r].bar.setAttribute('width', v * 220 * ease(p)); rk[r].v.setAttribute('x', 124 + v * 220 * ease(p)); rk[r].v.textContent = (v * ease(p)).toFixed(2); }), next); }, 250,
        next => { stT.textContent = pass.length ? `同時過閾值、又排進前 ${K} 的：${pass.map(i => CH[i][0]).join('、')}` : '沒有任何一段過閾值 0.5';
          pass.forEach(i => { dots[i].c.setAttribute('r', 9); dots[i].c.setAttribute('fill', C.amber); });
          prC.textContent = pass.length ? `〔參考資料〕${pass.map(i => CH[i][0] + ' ' + CH[i][1]).join('／')}` : '〔參考資料〕（空）'; prQ.textContent = `〔問題〕${Q.q}`;
          return tween(500, p => pr.setAttribute('opacity', p), next); }, 350,
        next => { ansT.textContent = Q.a; ansS.textContent = Q.s; ansS2.textContent = Q.kind === 'ok' ? 'LLM 只看得到找回來的這幾段；找錯了，就答不對' : '「找不到就說找不到」要寫進 System Prompt 的限制段';
          ansR.setAttribute('fill', Q.kind === 'ok' ? C.soft : '#fdecea'); ansR.setAttribute('stroke', Q.kind === 'ok' ? C.accent : C.bad);
          return tween(500, p => ans.setAttribute('opacity', p), next); }];
    }
    function play(reindex) {
      if (reindex) { indexed = false; chG.forEach(c => c.g.setAttribute('opacity', 0)); dots.forEach(d => d.g.setAttribute('opacity', 0)); stepT.forEach(t => t.setAttribute('opacity', .25)); }
      sq.run([...(indexed ? [] : indexSteps()), ...query()]);
    }
    const qb = QS.map((Q, i) => btn(['問題 1：查額度', '問題 2：跨兩個主題', '問題 3：知識庫外'][i], () => { qi = i; qb.forEach((b, j) => b.classList.toggle('primary', j === i)); play(false); }));
    qb[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 從索引重播', () => play(true)), ...qb), sv.parentNode,
      note('上半部只做一次：文件切塊、每段轉成向量存起來。下半部每問一次就跑一遍：問題也轉成向量，找最近的幾段，同時過閾值、又排進前 K 的才放進提示詞。三個問題分別示範：有答案、答案分散在兩段、知識庫裡沒有。第三種要回答「查無相關資料」。'),
      src('參數同講義第 38 頁（600 字、重疊 15%，60 頁文件約切成 120 塊；Top-K = 5、閾值 0.5）。這裡只畫 8 段、Top-K = 3，方便看清楚，向量位置與相似度為示意。第 4 級 18,580 元為講義教學值，實際以衛福部公告為準。'));
    onVisible(sv, () => play(true));
  })();

  /* ==========================================================================
     B. 混合檢索：向量找「意思像的」，全文找「字一樣的」，融合後兩邊互補（講義第 41、48 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-hybrid'); if (!box) return;
    const QS = [
      { q: 'CMS 第 4 級每月額度？', key: '「第 4 級」這種數字與條號，向量常分不清', docs: [
        ['CMS 第 5 級每月額度', .84, 2.0], ['CMS 第 4 級每月額度', .83, 7.2, 1], ['CMS 第 6 級每月額度', .81, 1.9], ['CMS 第 4 級評估標準', .72, 5.1], ['喘息服務年度額度', .70, .8]] },
      { q: '家人失智，可以用哪些服務？', key: '換個說法（同義詞），全文檢索就對不上', docs: [
        ['認知功能障礙者日間照顧', .78, 0, 1], ['失智症家屬支持團體', .74, 6.3], ['失智症診斷轉介流程', .69, 5.8], ['居家照顧服務項目', .66, 0], ['失能等級評估方式', .55, 0]] }];
    const KTOP = 3, W = 860, H = 330, sv = svgBox(wrap(), W, H), sq = seq();
    const qT = T(sv, 24, 26, '', { fs: 14, w: 700 }), kT = T(sv, 24, 46, '', { fs: 12, c: 'var(--muted)' });
    const COLX = [24, 302, 580], CW = 256, HD = ['向量檢索（語意）', '全文檢索 BM25（字面）', '混合：RRF 融合排名'], SUB = ['餘弦相似度', 'BM25 分數；0 = 沒有相同的字', 'RRF 分數 ×1000'];
    COLX.forEach((x, c) => { R(sv, x, 60, CW, 226, { f: c === 2 ? '#eef6f7' : '#f7faff', st: c === 2 ? C.accent : C.line, sw: c === 2 ? 1.6 : 1 }); T(sv, x + 10, 80, HD[c], { fs: 12.5, w: 700, c: c === 2 ? C.accent : 'var(--ink)' }); T(sv, x + 10, 96, SUB[c], { fs: 10.5, c: 'var(--muted)' }); });
    COLX.forEach(x => L(sv, x + 6, 106 + KTOP * 34 - 2, x + CW - 6, 106 + KTOP * 34 - 2, { c: C.bad, w: 1.2, dash: '4 3' })); T(sv, 836, 46, `紅虛線以上（前 ${KTOP} 名）才進 Prompt`, { a: 'end', fs: 11, c: C.bad, w: 700 });
    const cards = [0, 1, 2].map(() => [0, 1, 2, 3, 4].map(() => { const g = s('g', { opacity: 0 }, sv); const r = R(g, 0, 0, CW - 20, 28, { f: '#fff', rx: 5 }); const t = T(g, 8, 18, '', { fs: 11.5 }); const v = T(g, CW - 28, 18, '', { a: 'end', fs: 11, mono: true, w: 700 }); return { g, r, t, v }; }));
    const foot = T(sv, 24, 310, '', { fs: 12.5, w: 700 }), foot2 = T(sv, 24, 326, '', { fs: 11.5, c: 'var(--muted)' });
    let qi = 0;
    function rankOf(arr, f) { return arr.map((d, i) => [f(d), i]).filter(([v]) => v > 0).sort((a, b) => b[0] - a[0]).map(([, i]) => i); }
    function play() {
      const Q = QS[qi], D = Q.docs, rv = rankOf(D, d => d[1]), rkw = rankOf(D, d => d[2]);
      const rrf = D.map((_, i) => { let v = 0; const a = rv.indexOf(i), b = rkw.indexOf(i); if (a >= 0) v += 1 / (60 + a + 1); if (b >= 0) v += 1 / (60 + b + 1); return v; });
      const rh = D.map((_, i) => i).sort((a, b) => rrf[b] - rrf[a]);
      qT.textContent = `問題：「${Q.q}」`; kT.textContent = Q.key; foot.textContent = ''; foot2.textContent = '';
      cards.forEach(col => col.forEach(c => c.g.setAttribute('opacity', 0)));
      const lists = [rv, rkw, rh], vals = [i => D[i][1].toFixed(2), i => D[i][2].toFixed(1), i => (rrf[i] * 1000).toFixed(1)];
      const steps = [];
      lists.forEach((lst, c) => {
        steps.push(next => { lst.forEach((i, r) => { const cd = cards[c][r], star = D[i][3]; cd.t.textContent = (star ? '★ ' : '') + D[i][0]; cd.v.textContent = vals[c](i);
            cd.r.setAttribute('fill', r < KTOP ? (star ? '#fdf0e7' : C.soft) : '#fff'); cd.r.setAttribute('stroke', star ? C.amber : r < KTOP ? C.accent : C.line); cd.r.setAttribute('stroke-width', star ? 2 : 1); cd.t.style.fontWeight = star ? 700 : 400; });
          for (let r = lst.length; r < 5; r++) { const cd = cards[c][r]; cd.t.textContent = '（沒有相同的字，不會被找到）'; cd.v.textContent = ''; cd.r.setAttribute('fill', '#f3f4f6'); cd.r.setAttribute('stroke', C.line); cd.r.setAttribute('stroke-width', 1); cd.t.style.fontWeight = 400; }
          return tween(700, p => cards[c].forEach((cd, r) => { const e = ease(Math.max(0, Math.min(1, p * 2 - r * .2))); cd.g.setAttribute('opacity', e); cd.g.setAttribute('transform', `translate(${COLX[c] + 10},${106 + r * 34 + (1 - e) * 14})`); }), next); }, 450);
      });
      steps.push(next => { const sr = D.findIndex(d => d[3]), pv = rv.indexOf(sr), pk = rkw.indexOf(sr), ph = rh.indexOf(sr);
        const pos = r => r < 0 ? '找不到' : `第 ${r + 1} 名`;
        foot.textContent = `★ 含答案的段落：向量 ${pos(pv)}、全文 ${pos(pk)}、混合 ${pos(ph)}`;
        foot2.textContent = qi === 0 ? '向量把第 5 級排第一（數字差一點，語意幾乎一樣）；全文抓得到「第 4 級」，融合後正確段落回到第一' : '全文只認得「失智」兩個字，漏掉「認知功能障礙」；向量補上了它，融合後仍在前 3 名';
        return tween(400, () => {}, next); });
      sq.run(steps);
    }
    const qb = QS.map((Q, i) => btn(['問題 1：精確數字', '問題 2：同義詞'][i], () => { qi = i; qb.forEach((b, j) => b.classList.toggle('primary', j === i)); play(); }));
    qb[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), ...qb), sv.parentNode,
      note('向量檢索比的是「意思像不像」，所以第 4 級、第 5 級這種只差一個數字的段落會被當成幾乎一樣；全文檢索比的是「字有沒有出現」，數字、條號、藥名抓得很準，但換個說法就找不到。混合檢索把兩份排名合起來，兩種失誤可以互補。這就是講義第 48 頁 Q3 的答案。'),
      src('相似度與 BM25 分數為示意。RRF（Reciprocal Rank Fusion）以 1/(60+名次) 加總兩邊排名，是常見的融合方式；Dify 的混合檢索可選「權重設定」或「Rerank 模型」，原理相同：兩路召回再合併排序。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. Agent 迭代上限：每多一輪，整段上下文就重送一次（講義第 26、67、75 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-itercap'); if (!box) return;
    const KW = ['失智據點 地址', '失智 社區服務據點', '失智共照中心 新北', '新北 失智 據點 清單', '失智據點 最新', '長照 失智 服務據點', '失智關懷據點 名單', '失智 據點 電話', '失智據點 查詢', '社區失智 據點 2026', '失智據點 新店', '失智 據點 一覽'];
    const BASE = 1500, ADD = 600, OUT = 150, NMAX = 12, WF = 2750;
    const tok = n => BASE + ADD * (n - 1) + OUT, cum = n => { let s0 = 0; for (let i = 1; i <= n; i++) s0 += tok(i); return s0; };
    const W = 860, H = 396, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 70, Y0 = 40, CW = 470, CH = 270, YMAX = 60000, sx = i => X0 + (i - .5) * CW / NMAX, sy = v => Y0 + CH - v / YMAX * CH;
    [0, 20000, 40000, 60000].forEach(v => { L(sv, X0, sy(v), X0 + CW, sy(v), { c: '#eef0f2', w: 1 }); T(sv, X0 - 6, sy(v) + 4, v ? (v / 1000) + 'k' : '0', { a: 'end', fs: 10.5, mono: true, c: 'var(--muted)' }); });
    L(sv, X0, Y0 + CH, X0 + CW, Y0 + CH, { c: '#8294ad', w: 1.2 });
    for (let i = 1; i <= NMAX; i++) T(sv, sx(i), Y0 + CH + 16, i, { a: 'middle', fs: 10.5, mono: true, c: 'var(--muted)' });
    T(sv, X0 + CW / 2, Y0 + CH + 34, '迭代輪數', { a: 'middle', fs: 11, c: 'var(--muted)' }); T(sv, X0, 24, '累積 Token', { fs: 11.5, w: 700 });
    L(sv, X0, sy(WF), X0 + CW, sy(WF), { c: C.blue, w: 1.6, dash: '6 4' }); T(sv, X0 + CW - 4, sy(WF) - 6, `Workflow 一次約 ${WF.toLocaleString()}`, { a: 'end', fs: 10.5, c: C.blue, w: 700 });
    const capL = L(sv, 0, Y0, 0, Y0 + CH, { c: C.bad, w: 2, dash: '5 4', op: 0 }), capT = T(sv, 0, Y0 + 12, '上限 5 輪', { fs: 11, w: 700, c: C.bad, op: 0 });
    const bars = Array.from({ length: NMAX }, (_, i) => R(sv, sx(i + 1) - 13, Y0 + CH, 26, 0, { f: C.amber, st: 'none', rx: 2 }));
    const cumP = P(sv, '', { c: C.bad, w: 2.2 });
    R(sv, 570, 40, 270, 270, { f: '#f7faff', st: C.line }); T(sv, 582, 60, 'Tracing（Agent 每一輪）', { fs: 12, w: 700 });
    const logs = Array.from({ length: 9 }, (_, i) => T(sv, 582, 84 + i * 22, '', { fs: 11 }));
    const big = T(sv, 24, 368, '', { fs: 14, w: 700 }), sub = T(sv, 24, 388, '', { fs: 11.5, c: 'var(--muted)' });
    let capOn = true;
    function play() {
      const N = capOn ? 5 : NMAX, pts = [];
      bars.forEach(b => { b.setAttribute('height', 0); b.setAttribute('y', Y0 + CH); b.setAttribute('fill', C.amber); }); cumP.setAttribute('d', ''); logs.forEach(l => { l.textContent = ''; l.style.fill = ''; });
      capL.setAttribute('opacity', capOn ? 1 : 0); capT.setAttribute('opacity', capOn ? 1 : 0); const cx = X0 + 5 * CW / NMAX; capL.setAttribute('x1', cx); capL.setAttribute('x2', cx); capT.setAttribute('x', cx + 4);
      big.textContent = ''; sub.textContent = '任務：「幫我找離家最近的失智據點」——工具一直查不到，Agent 只好換關鍵字重查';
      const steps = [];
      for (let n = 1; n <= N; n++) {
        steps.push(next => { const c = cum(n), b = bars[n - 1], hh = tok(n) / YMAX * CH; pts.push([sx(n), sy(c)]);
          const li = Math.min(n - 1, 8), txt = `第 ${n} 輪：搜尋「${KW[n - 1]}」→ 查無`; if (n > 9) { logs.forEach((l, k) => { l.textContent = k < 8 ? logs[k + 1].textContent : ''; }); }
          logs[li].textContent = txt;
          big.textContent = `第 ${n} 輪送出 ${tok(n).toLocaleString()} tokens，累積 ${c.toLocaleString()}（Workflow 的 ${(c / WF).toFixed(1)} 倍）`;
          return tween(RM ? 1 : 380, p => { b.setAttribute('height', hh * p); b.setAttribute('y', Y0 + CH - hh * p); cumP.setAttribute('d', pts.map((q, k) => (k ? 'L' : 'M') + q[0] + ' ' + (k === pts.length - 1 ? lerp(Y0 + CH, q[1], p) : q[1])).join(' ')); }, next); }, 160);
      }
      steps.push(next => { const li = Math.min(N, 8);
        if (capOn) { logs[li].textContent = '已達最大迭代 5 次 → 走失敗分支'; logs[li].style.fill = C.bad; logs[Math.min(li + 1, 8)].textContent = '回覆：查無資料，請洽 1966 長照專線'; logs[Math.min(li + 1, 8)].style.fill = C.accent;
          sub.textContent = `有煞車：停在 ${cum(5).toLocaleString()} tokens，並明確告訴使用者下一步找誰`; }
        else { logs[8].textContent = '……還在換關鍵字（畫面只畫到第 12 輪）'; logs[8].style.fill = C.bad;
          sub.textContent = `沒有煞車：12 輪已累積 ${cum(12).toLocaleString()} tokens，是 5 輪上限的 ${(cum(12) / cum(5)).toFixed(1)} 倍，而且還沒停`; }
        return tween(300, () => {}, next); });
      sq.run(steps);
    }
    const b1 = btn('最大迭代 5 次', () => { capOn = true; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('不設上限', () => { capOn = false; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('Agent 每多想一輪，就要把 System Prompt、前面每一輪的思考與工具回傳「整段重送」一次，所以每輪的 Token 越來越多，累積成本是加速往上衝，不是直線。迭代上限就是煞車：到了上限就走失敗分支，誠實告訴使用者並給替代管道，不讓它一直查下去。'),
      src('每輪 Token 為示意：首輪 1,500＋每輪新增上下文 600＋輸出 150；Workflow 一次約 2,750 tokens 取自講義第 24 頁。上限先設 5 次、最多 10 次，見講義第 26、67、75 頁（Dify 1.21 起 Chatflow 的 Agent 節點也可設單一工具的呼叫上限）；1966 為長照專線。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. n8n ＋ Dify：一筆資料怎麼跑完整條正式流程（講義第 96–97 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-n8ndify'); if (!box) return;
    const W = 860, H = 390, sv = svgBox(wrap(), W, H), sq = seq();
    R(sv, 16, 26, 828, 128, { f: '#fdf6f0', st: '#f0d3c0' }); T(sv, 28, 46, 'n8n　負責「串接與觸發」', { fs: 12.5, w: 700, c: C.amber });
    R(sv, 250, 218, 360, 120, { f: '#eef6f7', st: '#bfdcd8' }); T(sv, 262, 328, 'Dify　負責「AI 推理」　POST /v1/workflows/run', { fs: 12.5, w: 700, c: C.accent });
    const N = {}, mk = (k, x, y, t1, t2, col) => { const g = s('g', null, sv); const r = R(g, x, y, 112, 52, { f: '#fff', st: col, sw: 1.4 }); T(g, x + 56, y + 22, t1, { a: 'middle', fs: 12, w: 700 }); const t = T(g, x + 56, y + 40, t2, { a: 'middle', fs: 10.5, c: 'var(--muted)' }); N[k] = { r, t, x, y, cx: x + 56, cy: y + 26, col }; };
    mk('trig', 28, 70, 'Trigger', '每日 08:00', C.amber); mk('get', 162, 70, '取得資料', '試算表 3 筆個案', C.amber); mk('http', 296, 70, 'HTTP 節點', '呼叫 Dify', C.amber);
    mk('wb', 430, 70, '寫回系統', '更新個案紀錄', C.amber); mk('if', 564, 70, 'IF 警訊？', '紅旗關鍵字', C.amber); mk('note', 698, 70, '通知', 'Slack／Mail', C.amber);
    mk('kb', 262, 256, '知識檢索', '長照法規庫', C.accent); mk('llm', 380, 256, 'LLM', '判定等級', C.accent); mk('code', 498, 256, '程式碼', '查表算金額', C.accent);
    const lk = s('g', null, sv); R(lk, 300, 128, 104, 20, { f: '#fff', st: C.blue, rx: 10 }); T(lk, 352, 142, '🔒 金鑰在 Credentials', { a: 'middle', fs: 9.5, c: C.blue, w: 700 });
    const ar = (x1, y1, x2, y2) => { L(sv, x1, y1, x2, y2, { c: '#b8bec6', w: 1.6 }); };
    [['trig', 'get'], ['get', 'http'], ['http', 'wb'], ['wb', 'if'], ['if', 'note']].forEach(([a, b]) => ar(N[a].x + 112, N[a].cy, N[b].x, N[b].cy));
    [['kb', 'llm'], ['llm', 'code']].forEach(([a, b]) => ar(N[a].x + 106, N[a].cy, N[b].x, N[b].cy));
    P(sv, 'M 352 148 L 352 200 L 318 200 L 318 256', { c: C.blue, w: 1.6, dash: '5 4' }); T(sv, 358, 186, 'API 請求', { fs: 10.5, c: C.blue });
    P(sv, 'M 554 256 L 554 200 L 486 200 L 486 122', { c: C.blue, w: 1.6, dash: '5 4' }); T(sv, 560, 196, '回傳 JSON', { fs: 10.5, c: C.blue });
    const js = T(sv, 622, 268, '', { fs: 11, mono: true, c: C.accent, w: 700 }), js2 = T(sv, 622, 286, '', { fs: 11, mono: true, c: C.accent }), js3 = T(sv, 622, 304, '', { fs: 11, mono: true, c: C.accent });
    const pk = CI(sv, -20, -20, 7, { f: C.blue, st: '#fff', sw: 2 });
    const st1 = T(sv, 24, 362, '', { fs: 13, w: 700 }), st2 = T(sv, 24, 382, '', { fs: 11.5, c: 'var(--muted)' });
    const lit = (k, on, col) => { const n = N[k]; n.r.setAttribute('fill', on ? (col || (n.col === C.amber ? '#fdf0e7' : C.soft)) : '#fff'); n.r.setAttribute('stroke-width', on ? 2.4 : 1.4); };
    const mv = (pts, dur) => next => tween(dur, p => { const e = ease(p), segs = pts.length - 1, f = Math.min(segs - 1e-9, e * segs), i = Math.floor(f), t = f - i;
      pk.setAttribute('cx', lerp(pts[i][0], pts[i + 1][0], t)); pk.setAttribute('cy', lerp(pts[i][1], pts[i + 1][1], t)); }, next);
    const at = k => [N[k].cx, N[k].cy];
    let fail = false;
    function play() {
      Object.keys(N).forEach(k => lit(k, false)); N.http.t.textContent = '呼叫 Dify'; N.note.t.textContent = 'Slack／Mail'; js.textContent = js2.textContent = js3.textContent = ''; pk.setAttribute('fill', C.blue);
      const steps = [
        next => { st1.textContent = '① 08:00 排程觸發，從試算表讀出今天待處理的個案'; st2.textContent = '觸發、讀資料都是 n8n 的現成節點，不用寫程式'; lit('trig', true); pk.setAttribute('cx', N.trig.cx); pk.setAttribute('cy', N.trig.cy); return mv([at('trig'), at('get')], 600)(next); },
        next => { lit('get', true); return mv([at('get'), at('http')], 600)(next); }];
      if (fail) {
        steps.push(next => { lit('http', true, '#fdecea'); pk.setAttribute('fill', C.bad); N.http.t.textContent = '第 1 次：503'; st1.textContent = '② Dify 暫時無法服務（503）'; st2.textContent = 'HTTP 節點開了「失敗時重試」：等 2 秒再送一次'; return tween(900, () => {}, next); }, 500,
          next => { N.http.t.textContent = '第 2 次：503'; st2.textContent = '再等 2 秒，第 3 次重試……'; return tween(900, () => {}, next); }, 500,
          next => { lit('http', true); pk.setAttribute('fill', C.blue); N.http.t.textContent = '第 3 次：200 OK'; st1.textContent = '② 第 3 次成功，請求送進 Dify'; st2.textContent = '若重試用完仍失敗，就走錯誤分支：通知管理者、這筆標成待重跑'; return tween(700, () => {}, next); });
      } else steps.push(next => { lit('http', true); st1.textContent = '② HTTP 節點帶著金鑰，呼叫 Dify 的 Workflow API'; st2.textContent = '金鑰放在 n8n 的 Credentials，不寫死在節點裡，匯出流程時才不會外洩'; return tween(500, () => {}, next); });
      steps.push(next => mv([at('http'), [352, 200], [318, 200], at('kb')], 800)(next),
        next => { lit('kb', true); st1.textContent = '③ Dify 內部：先查法規庫，再判定等級，最後用程式查表算金額'; st2.textContent = 'AI 邏輯全在這一邊；改 Prompt 或換模型時，n8n 那條流程完全不用動'; return mv([at('kb'), at('llm')], 600)(next); },
        next => { lit('llm', true); return mv([at('llm'), at('code')], 600)(next); },
        next => { lit('code', true); js.textContent = '{ "level": 4,'; js2.textContent = '  "amount": 18580,'; js3.textContent = '  "sources": ["段1"] }'; return mv([at('code'), [554, 200], [486, 200], at('wb')], 900)(next); },
        next => { lit('wb', true); st1.textContent = '④ 拿回 JSON：寫回個案紀錄，再判斷要不要通知'; st2.textContent = '金額是程式算的，JSON 欄位固定，下游節點才接得穩'; return mv([at('wb'), at('if')], 600)(next); },
        next => { lit('if', true); return mv([at('if'), [N.note.x, N.note.cy]], 600)(next); },
        next => { lit('note', true); N.note.t.textContent = '無警訊 → 寄摘要'; st1.textContent = fail ? '⑤ 完成：中途失敗兩次，流程自己重試接回來' : '⑤ 完成：6 個 n8n 節點負責接線，AI 推理只占 Dify 那一格'; return tween(400, () => {}, next); });
      sq.run(steps);
    }
    const b1 = btn('正常流程', () => { fail = false; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('Dify 回 503', () => { fail = true; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('兩個平台只靠一個 HTTP 呼叫連起來：n8n 管排程、讀寫外部系統、通知與重試；Dify 管檢索、推理與精確計算。出錯時先分清楚是「接線壞了」（看 n8n 的執行紀錄）還是「推理錯了」（看 Dify 的 Tracing），兩邊可以各自測試、各自改版。'),
      src('流程與 API 路徑同講義第 97 頁（Workflow：/v1/workflows/run；Chatflow：/v1/chat-messages）。n8n 的 HTTP Request 節點可在設定中開啟 Retry On Fail，指定重試次數與間隔；個案數字為示意。'));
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
