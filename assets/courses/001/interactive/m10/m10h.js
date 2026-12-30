/* M10 第五輪（2026-12-20）：動畫與圖解補強
   w-agentanim（講義 p8）、w-context（p21、25）、w-cicd（p43、46）、w-codeloop（p57、60）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M10 && window.M10.COL) || ['#0e7a84', '#c8561b', '#2c67b5', '#6b49a8', '#bc3838', '#2c7a4b'];
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, opacity: o.op ?? null, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}${o.mono ? ';font-family:var(--mono);white-space:pre' : ''}` }, sv);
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
     A. Copilot 式 vs Agentic 式：同樣一個需求，兩種協作節奏（講義第 8 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-agentanim'); if (!box) return;
    const W = 860, H = 400, sv = svgBox(wrap(), W, H), sq = seq();
    const LX = 20, RX = 440, PW = 400;
    R(sv, LX, 14, PW, 300, { f: '#f7faff', st: C.line }); R(sv, RX, 14, PW, 300, { f: '#f7f9fb', st: C.line });
    T(sv, LX + 12, 36, '① Copilot 式（Level 1–2）：你寫一行，它補一段', { fs: 12.5, w: 700, c: C.blue });
    T(sv, RX + 12, 36, '② Agentic 式（Level 3–4）：你給目標，它跑整圈', { fs: 12.5, w: 700, c: C.amber });
    // 左：編輯器
    R(sv, LX + 12, 50, PW - 24, 150, { f: '#14274a', st: 'none', rx: 6 });
    const code = [T(sv, LX + 26, 74, '', { fs: 12, mono: true, c: '#9fb3c8' }), T(sv, LX + 26, 96, '', { fs: 12, mono: true, c: '#e6edf3' }), T(sv, LX + 26, 118, '', { fs: 12, mono: true, c: '#e6edf3' }), T(sv, LX + 26, 140, '', { fs: 12, mono: true, c: '#e6edf3' })];
    const tabHint = T(sv, LX + PW - 26, 190, '', { a: 'end', fs: 11, c: '#f5c26b', w: 700 });
    const lst = T(sv, LX + 12, 228, '', { fs: 12, w: 700 }), lst2 = T(sv, LX + 12, 250, '', { fs: 11.5, c: 'var(--muted)' });
    // 右：步驟＋檔案
    const STEPS = ['人給規格（五行需求）', '① 讀專案、擬計畫', '② 同步改多個檔案', '③ 跑測試、看報錯自修', '人審 Diff 驗收'];
    const st = STEPS.map((t, i) => { const y = 52 + i * 30; const r = R(sv, RX + 12, y, 176, 24, { f: '#fff', st: C.line, rx: 5 }); T(sv, RX + 22, y + 16, t, { fs: 11.5 }); return r; });
    const FILES = [['index.html', 64], ['calc.js', 41], ['rates.js', 23], ['tests.js', 52]];
    const fl = FILES.map(([n], i) => { const y = 52 + i * 30; const r = R(sv, RX + 204, y, 184, 24, { f: '#fff', st: C.line, rx: 5 }); T(sv, RX + 214, y + 16, n, { fs: 11.5, mono: true }); const v = T(sv, RX + 380, y + 16, '', { a: 'end', fs: 11, mono: true, w: 700, c: C.good }); return { r, v }; });
    const tst = T(sv, RX + 204, 190, '', { fs: 12, w: 700, mono: true });
    const rst = T(sv, RX + 12, 228, '', { fs: 12, w: 700 }), rst2 = T(sv, RX + 12, 250, '', { fs: 11.5, c: 'var(--muted)' });
    // 底部比較條
    T(sv, 24, 338, '你要親自審查的行數', { fs: 12, w: 700 });
    const bl = R(sv, 170, 326, 0, 16, { f: C.blue, st: 'none', rx: 3 }), blT = T(sv, 0, 339, '', { fs: 11, mono: true, w: 700, c: C.blue });
    const br = R(sv, 170, 350, 0, 16, { f: C.amber, st: 'none', rx: 3 }), brT = T(sv, 0, 363, '', { fs: 11, mono: true, w: 700, c: C.amber });
    const foot = T(sv, 24, 392, '', { fs: 11.5, c: 'var(--muted)' });
    const typeIn = (el, txt, dur) => next => tween(dur, p => { el.textContent = txt.slice(0, Math.round(txt.length * p)); }, next);
    function play() {
      code.forEach(c => c.textContent = ''); code[1].style.opacity = 1; tabHint.textContent = ''; lst.textContent = lst2.textContent = '';
      st.forEach(r => { r.setAttribute('fill', '#fff'); r.setAttribute('stroke', C.line); }); fl.forEach(f => { f.r.setAttribute('fill', '#fff'); f.v.textContent = ''; }); tst.textContent = ''; rst.textContent = rst2.textContent = '';
      [bl, br].forEach(b => b.setAttribute('width', 0)); blT.textContent = brT.textContent = ''; foot.textContent = '';
      const on = i => { st.forEach((r, k) => { r.setAttribute('fill', k === i ? '#fdf0e7' : k < i ? C.soft : '#fff'); r.setAttribute('stroke', k === i ? C.amber : C.line); }); };
      sq.run([
        typeIn(code[0], '# 第 4 級：查表取得每月額度', 700), 200,
        next => { [1, 2, 3].forEach(i => code[i].style.opacity = .45); code[1].textContent = 'const amount = RATES["4"];'; code[2].textContent = 'const copay = Math.round(amount * rate);'; tabHint.textContent = '灰字預覽 → 按 Tab 收下'; return tween(700, () => {}, next); }, 500,
        next => { [1, 2].forEach(i => code[i].style.opacity = 1); tabHint.textContent = '✓ 已收下 2 行'; lst.textContent = '只動到眼前這個檔案的 2 行'; lst2.textContent = '每一行你都當場看過，錯了立刻看得見'; return tween(600, p => { bl.setAttribute('width', 2 / 200 * 600 * p + 2); blT.setAttribute('x', 178 + 2 / 200 * 600 * p); blT.textContent = '2 行'; }, next); }, 400,
        next => { on(0); rst.textContent = '你：「依 @PRD.md 做長照試算器」'; return tween(600, () => {}, next); }, 300,
        next => { on(1); rst2.textContent = '它先讀整個專案，列出要改哪些檔案'; return tween(700, () => {}, next); }, 300,
        next => { on(2); return tween(1200, p => fl.forEach((f, i) => { const q = Math.max(0, Math.min(1, p * 4 - i)); if (q > 0) { f.r.setAttribute('fill', '#fdf0e7'); f.v.textContent = '+' + Math.round(FILES[i][1] * q); } }), next); }, 300,
        next => { on(3); tst.textContent = '測試：3 / 5 通過 ✘'; tst.style.fill = C.bad; rst2.textContent = '它自己看報錯、再改一次'; return tween(900, () => {}, next); }, 400,
        next => { tst.textContent = '測試：5 / 5 通過 ✓'; tst.style.fill = C.good; fl[1].v.textContent = '+45'; return tween(600, () => {}, next); }, 300,
        next => { on(4); const tot = 64 + 45 + 23 + 52; rst.textContent = `一次改了 4 個檔案、${tot} 行`; rst2.textContent = '測試全過 ≠ 邏輯正確：金額表、自付比率仍要你逐項核對';
          return tween(900, p => { br.setAttribute('width', tot / 200 * 600 * p); brT.setAttribute('x', 178 + tot / 200 * 600 * p); brT.textContent = tot + ' 行'; }, next); },
        next => { foot.textContent = 'Agentic 一次做完很多事，所以動手前一定先 git commit——改壞了才有退路。'; next(); }
      ]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('Copilot 式像身邊有人幫你補完下一句：範圍小、每一行你都當場看過。Agentic 式像把整件事交給助理：它自己規劃、改好幾個檔案、跑測試、修到通過，速度快很多，但最後你要審查的量也大很多。熟悉、要精準微調時用 Copilot 式；從零做原型時用 Agentic 式，並且先 commit。'),
      src('行數與測試結果為示意；兩種作法的定義同講義第 7–8 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 上下文視窗：規則寫在對話裡會被擠掉，寫進 AGENTS.md 才會一直在（講義第 21、25 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-context'); if (!box) return;
    const CAP = 10, W = 860, H = 370, sv = svgBox(wrap(), W, H), sq = seq();
    const TURNS = [['你', '做長照試算器（金額一律查表）', 'rule'], ['AI', '計畫：3 個檔案'], ['你', '加上第 1 類選項'], ['AI', '已修改 calc.js'], ['你', '按鈕改大一點'], ['AI', '已調整樣式'],
      ['你', '加列印功能'], ['AI', '已新增 print()'], ['你', '手機版跑版了'], ['AI', '已修 CSS'], ['你', '加第 8 級'], ['AI', '已加入，改用公式推算…', 'bad']];
    T(sv, 24, 26, '模型每次看得到的內容（上下文視窗，示意：只放得下 10 格）', { fs: 12.5, w: 700 });
    const X0 = 24, BW = 83, BY = 42, BH = 70;
    for (let i = 0; i < CAP; i++) R(sv, X0 + i * BW, BY, BW - 6, BH, { f: '#f4f5f7', st: '#e5e7eb', rx: 6, dash: '3 3' });
    const pin = s('g', { opacity: 0 }, sv); R(pin, X0, BY, BW - 6, BH, { f: '#e6f3eb', st: C.good, sw: 2, rx: 6 }); T(pin, X0 + 38, BY + 24, 'AGENTS.md', { a: 'middle', fs: 10.5, w: 700, mono: true, c: C.good }); T(pin, X0 + 38, BY + 42, '金額一律查表', { a: 'middle', fs: 9.5, c: C.good }); T(pin, X0 + 38, BY + 56, '📌 每次都帶上', { a: 'middle', fs: 9, c: C.good });
    const slots = s('g', null, sv);
    const out = s('g', null, sv); T(sv, 24, 142, '被擠出視窗、模型已經看不到的：', { fs: 11.5, c: 'var(--muted)' });
    const s1 = T(sv, 24, 316, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 338, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 360, '', { fs: 12, c: C.accent, w: 700 });
    const ans = s('g', { opacity: 0 }, sv); const ansR = R(ans, 24, 228, 812, 60, { f: '#fdecea', st: C.bad, sw: 1.5 }); const ansT = T(ans, 38, 252, '', { fs: 13, w: 700 }), ansS = T(ans, 38, 275, '', { fs: 11.5 });
    let mode = 'chat';
    function drawBox(g, x, y, t) { const isU = t[0] === '你'; const r = R(g, x, y, BW - 6, BH, { f: t[2] === 'rule' ? '#fdf0e7' : isU ? '#fff' : '#eef4fb', st: t[2] === 'rule' ? C.amber : t[2] === 'bad' ? C.bad : C.line, sw: t[2] ? 2 : 1, rx: 6 });
      T(g, x + 6, y + 16, t[0], { fs: 10, w: 700, c: isU ? C.amber : C.blue }); const words = t[1]; const br = words.length > 6 ? words.lastIndexOf(' ', 6) : -1; (br > 0 ? [words.slice(0, br), words.slice(br + 1)] : [words.slice(0, 6), words.slice(6, 12), words.slice(12)]).forEach((q, k) => T(g, x + 6, y + 33 + k * 15, q, { fs: 11 })); return r; }
    function play() {
      slots.innerHTML = ''; out.innerHTML = ''; ans.setAttribute('opacity', 0); s1.textContent = s2.textContent = s3.textContent = '';
      const pinned = mode === 'rules'; pin.setAttribute('opacity', pinned ? 1 : 0);
      const cap = pinned ? CAP - 1 : CAP, start = pinned ? 1 : 0;
      const turns = TURNS.map(t => pinned && t[2] === 'rule' ? [t[0], '做長照試算器'] : (pinned && t[2] === 'bad' ? ['AI', '已加入（查表）'] : t));
      const steps = [], hist = [];
      turns.forEach((t, k) => steps.push(next => { hist.push(t); const vis = hist.slice(-cap), gone = hist.slice(0, Math.max(0, hist.length - cap));
        slots.innerHTML = ''; vis.forEach((u, i) => drawBox(slots, X0 + (start + i) * BW, BY, u));
        out.innerHTML = ''; gone.forEach((u, i) => { const g = s('g', { opacity: .55 }, out); drawBox(g, X0 + i * BW, 152, u); });
        s1.textContent = `第 ${k + 1} 則訊息`;
        s2.textContent = gone.some(u => u[2] === 'rule') ? '最早那句「金額一律查表」已經被擠出去了' : pinned ? 'AGENTS.md 佔掉一格，但每次都會帶上、不會被擠掉' : '規則只出現在對話的第一句';
        return tween(RM ? 1 : 260, () => {}, next); }, 260));
      steps.push(next => { if (pinned) { ansR.setAttribute('fill', C.soft); ansR.setAttribute('stroke', C.accent); ansT.textContent = 'AI：第 8 級已加入，金額 36,180 元取自查表 RATES["8"]。'; ansS.textContent = '規則一直在視窗裡，第 12 則訊息照樣遵守'; }
        else { ansR.setAttribute('fill', '#fdecea'); ansR.setAttribute('stroke', C.bad); ansT.textContent = 'AI：第 8 級已加入，金額用前幾級的差距推算。'; ansS.textContent = '它不是故意違規——那句規則已經不在它看得到的範圍裡'; }
        s3.textContent = '長期有效的規則寫進 AGENTS.md；對話太長、開始亂改時，就開新對話重述重點'; return tween(500, p => ans.setAttribute('opacity', p), next); });
      sq.run(steps);
    }
    const b1 = btn('規則只寫在對話裡', () => { mode = 'chat'; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('規則寫進 AGENTS.md', () => { mode = 'rules'; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('模型每次回答時，只看得到「上下文視窗」裡的內容。對話越聊越長，最早的訊息就會被截掉或被壓縮成摘要——如果「金額一律查表」只在第一句說過，到後面它就可能不見了。專案規則檔（AGENTS.md、CLAUDE.md）每次都會被帶上，所以技術棧、禁忌這類長期規則要寫在那裡。'),
      src('視窗大小與訊息內容為示意；實際工具的視窗大得多，超過時多半會自動摘要較早的內容，細節一樣可能遺失。第 8 級 36,180 元為講義第 60 頁的教學值。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. 連 GitHub 自動部署：push 一次，線上網址自己更新；建置失敗，舊版照常上線（講義第 43、46 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-cicd'); if (!box) return;
    const W = 860, H = 330, sv = svgBox(wrap(), W, H), sq = seq();
    const NODES = [['本機', 'git push'], ['GitHub', '收到新 commit'], ['Vercel', '安裝套件'], ['Vercel', '建置 build'], ['上線', '切換到新版']];
    const nx = i => 30 + i * 166;
    const nd = NODES.map(([a, b], i) => { const r = R(sv, nx(i), 60, 136, 60, { f: '#fff', st: C.line, sw: 1.4 }); T(sv, nx(i) + 68, 84, a, { a: 'middle', fs: 13, w: 700 }); const t = T(sv, nx(i) + 68, 104, b, { a: 'middle', fs: 11.5, c: 'var(--muted)' }); if (i < 4) L(sv, nx(i) + 136, 90, nx(i + 1), 90, { c: '#b8bec6', w: 1.6 }); return { r, t }; });
    const pk = CI(sv, -20, -20, 8, { f: C.blue, st: '#fff', sw: 2 });
    const clk = T(sv, 836, 30, '', { a: 'end', fs: 13, w: 700, mono: true, c: 'var(--muted)' });
    T(sv, 30, 150, '線上網址 ltc-calc.vercel.app 目前提供的版本', { fs: 12, w: 700 });
    const live = R(sv, 30, 160, 800, 44, { f: C.soft, st: C.accent, sw: 1.5 }), liveT = T(sv, 44, 188, '', { fs: 13, w: 700, mono: true });
    const log = [0, 1, 2].map(i => T(sv, 30, 232 + i * 20, '', { fs: 11.5, mono: true }));
    const s1 = T(sv, 30, 302, '', { fs: 13, w: 700 }), s2 = T(sv, 30, 322, '', { fs: 11.5, c: 'var(--muted)' });
    let fail = false;
    const lit = (i, col) => nd.forEach((n, k) => { n.r.setAttribute('fill', k === i ? (col || '#eef4fb') : k < i ? C.soft : '#fff'); n.r.setAttribute('stroke', k === i ? (col === '#fdecea' ? C.bad : C.blue) : C.line); });
    function play() {
      lit(-1); liveT.textContent = 'v1　a3f9c2　「修正第 1 類自付額」'; live.setAttribute('fill', C.soft); live.setAttribute('stroke', C.accent); log.forEach(l => { l.textContent = ''; l.style.fill = ''; }); s1.textContent = s2.textContent = ''; clk.textContent = '0 秒';
      const go = (i, secs, msg, sub) => next => { lit(i); s1.textContent = msg; s2.textContent = sub || ''; const x0 = i ? nx(i - 1) + 68 : nx(0) + 68, x1 = nx(i) + 68;
        return tween(RM ? 1 : 700, p => { pk.setAttribute('cx', lerp(x0, x1, ease(p))); pk.setAttribute('cy', 60 + 30 * Math.sin(Math.PI * p) ** 2); clk.textContent = Math.round(lerp(secs[0], secs[1], p)) + ' 秒'; }, next); };
      const steps = [
        go(0, [0, 1], '① 你在本機改好並執行 git push', 'commit 訊息：「加入第 8 級」'), 300,
        go(1, [1, 3], '② GitHub 收到新的 commit，通知 Vercel', '連過一次 GitHub 之後，這一步全自動'), 300,
        go(2, [3, 20], '③ Vercel 在雲端準備環境、安裝套件', ''), 300];
      if (!fail) steps.push(
        go(3, [20, 52], '④ 建置成功', ''), next => { log[0].textContent = '✓ Build completed'; log[0].style.fill = C.good; next(); }, 300,
        go(4, [52, 60], '⑤ 約一分鐘後，網址自動換成新版', '不用重新上傳檔案；手機重新整理就看得到'),
        next => { liveT.textContent = 'v2　7c1e08　「加入第 8 級」'; return tween(400, p => live.setAttribute('opacity', .4 + .6 * p), next); });
      else steps.push(
        next => { lit(3, '#fdecea'); s1.textContent = '④ 建置失敗'; s2.textContent = '線上網址不受影響，仍然是上一個成功的版本';
          log[0].textContent = "✘ Error: Cannot find module './rates.js'"; log[0].style.fill = C.bad; log[1].textContent = '  at calc.js:2'; log[2].textContent = '→ 把這段錯誤訊息原封不動貼給 AI'; log[2].style.fill = C.accent;
          return tween(RM ? 1 : 900, p => clk.textContent = Math.round(lerp(20, 38, p)) + ' 秒', next); }, 400,
        next => { s1.textContent = '修好後再 git push 一次，整個流程重跑'; s2.textContent = '部署錯誤的訊息通常寫得很清楚：缺檔、路徑大小寫、環境變數沒設，是最常見的三種'; next(); });
      sq.run(steps);
    }
    const b1 = btn('建置成功', () => { fail = false; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('建置失敗', () => { fail = true; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('把 GitHub 儲存庫連上 Vercel 或 Netlify 之後，每次 git push 都會自動觸發一次建置與上線，大約一分鐘網址就更新。建置失敗時，新版不會上線，網址仍是上一個成功的版本，所以不會把壞掉的版本推給使用者；你只要把錯誤訊息貼給 AI 修好，再 push 一次。'),
      src('秒數、網址與錯誤訊息為示意；「約 60 秒取得公開網址」與「git push 自動觸發更新」見講義第 43 頁，常見部署失敗見第 46 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 程式碼版 Agent 的迴圈：框架跑迴圈，你寫工具與護欄（講義第 57、60–61 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-codeloop'); if (!box) return;
    const CODE = [['messages = [system_prompt, user_question]', 'fw'], ['for turn in range(MAX_TURNS):        # 護欄：最多 5 輪', 'you'], ['    reply = llm(messages, tools)      # LLM 決定下一步', 'fw'],
      ['    if reply.tool_call is None:', 'fw'], ['        return reply.text             # 直接回答 → 結束', 'fw'], ['    result = run(reply.tool_call)     # 執行你寫的工具', 'you'],
      ['    messages.append(result)           # 寫回記憶，再繞一圈', 'fw'], ['return "已達上限，轉人工覆核"           # 護欄觸發', 'you']];
    const SC = [
      { q: '第 4 級、一般戶，要自付多少？', trace: [[0], [1, 2], [5, '呼叫 lookup_ltc_payment(4, "一般戶")', '額度 18580、自付 2973'], [6], [1, 2], [3, 4, '回答：額度 18,580 元，用滿時自付 2,973 元（查表）。僅供參考，以照管中心核定為準']] },
      { q: '我媽大概四級還五級吧？', trace: [[0], [1, 2], [5, '呼叫 lookup_ltc_payment("4或5", …)', 'error：invalid input'], [6], [1, 2], [3, 4, '回答：等級需由照管專員確認，請洽 1966；確認後可再幫你查表']] },
      { q: '幫我查所有縣市補助（工具一直失敗）', trace: [[0], ...[1, 2, 3, 4, 5].flatMap(k => [[1, 2], [5, `第 ${k} 輪：呼叫 search_subsidy(...)`, '{"error": "逾時"}'], [6]]), [7, '已達 MAX_TURNS = 5 → 停下來，轉人工覆核']] }];
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    R(sv, 16, 14, 520, 216, { f: '#14274a', st: 'none', rx: 8 });
    const hl = R(sv, 22, 0, 508, 22, { f: '#3a4d74', st: 'none', rx: 3, op: 0 });
    const lines = CODE.map(([t, who], i) => T(sv, 30, 38 + i * 25, t, { fs: 11.5, mono: true, c: who === 'you' ? '#f5c26b' : '#c9d4df' }));
    R(sv, 30, 238, 12, 12, { f: '#c9d4df', st: 'none', rx: 2 }); T(sv, 48, 248, '框架幫你寫好的迴圈', { fs: 11 }); R(sv, 190, 238, 12, 12, { f: '#f5c26b', st: 'none', rx: 2 }); T(sv, 208, 248, '你要自己寫：工具函式、MAX_TURNS 與失敗出口', { fs: 11 });
    R(sv, 552, 14, 290, 236, { f: '#f7faff', st: C.line }); T(sv, 564, 34, '執行紀錄', { fs: 12, w: 700 });
    const logs = Array.from({ length: 9 }, (_, i) => T(sv, 564, 58 + i * 21, '', { fs: 10.5 }));
    const turnT = T(sv, 830, 34, '', { a: 'end', fs: 11.5, w: 700, mono: true, c: C.amber });
    const qT = T(sv, 24, 284, '', { fs: 13.5, w: 700 }), aT = T(sv, 24, 312, '', { fs: 12.5, w: 700 }), aS = T(sv, 24, 336, '', { fs: 11.5, c: 'var(--muted)' });
    let si = 0;
    function play() {
      const S = SC[si]; qT.textContent = `使用者：「${S.q}」`; aT.textContent = aS.textContent = ''; logs.forEach(l => { l.textContent = ''; l.style.fill = ''; }); turnT.textContent = ''; hl.setAttribute('opacity', 0);
      let li = 0, turn = 0; const push = (t, c) => { if (li >= logs.length) { for (let k = 0; k < logs.length - 1; k++) { logs[k].textContent = logs[k + 1].textContent; logs[k].style.fill = logs[k + 1].style.fill; } li = logs.length - 1; } logs[li].textContent = t; logs[li].style.fill = c || ''; li++; };
      const steps = [];
      S.trace.forEach(ev => {
        ev.filter(x => typeof x === 'number').forEach(n => steps.push(next => { hl.setAttribute('y', 22 + n * 25); hl.setAttribute('opacity', 1);
          if (n === 2) { turn++; turnT.textContent = `turn ${turn} / 5`; push(`turn ${turn}：LLM 讀完訊息，決定下一步`); }
          return tween(RM ? 1 : 380, () => {}, next); }, 120));
        const txt = ev.filter(x => typeof x === 'string');
        if (txt.length) steps.push(next => { if (ev[0] === 5) { push('→ ' + txt[0], C.blue); push('← ' + txt[1], txt[1].includes('error') ? C.bad : C.good); }
          else if (ev.includes(4)) { aT.textContent = txt[0]; aS.textContent = '金額來自工具查表、等級不確定就轉人工——這兩條都是「你寫的」，不是框架給的'; push('✓ 結束', C.good); }
          else { aT.textContent = txt[0]; aT.style.fill = C.bad; aS.textContent = '沒有 MAX_TURNS，它會一直重試、一直燒 Token；有了上限，至少會停下來並交給人'; push('■ 護欄觸發', C.bad); }
          return tween(400, () => {}, next); }, 300);
      });
      aT.style.fill = '';
      sq.run(steps);
    }
    const qb = SC.map((S, i) => btn(['問題 1：等級明確', '問題 2：等級不確定', '問題 3：工具一直失敗'][i], () => { si = i; qb.forEach((b, j) => b.classList.toggle('primary', j === i)); play(); }));
    qb[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), ...qb), sv.parentNode,
      note('所有 Agent 框架做的事都差不多：把對話交給 LLM、看它要不要呼叫工具、執行工具、把結果放回對話，再繞一圈。框架只幫你寫好這個迴圈；查表的工具函式、等級不確定時轉人工、最多跑幾輪——這些臨床邏輯與安全邊界，跟在 Dify 裡一樣，都要你自己決定、自己寫進去。'),
      src('程式為教學用虛擬碼，結構對應講義第 57 頁的四步迴圈；lookup_ltc_payment 與 max_turns=5 同第 60 頁。各框架實際寫法不同，但都有工具、系統提示與迴圈上限這三樣設定。'));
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
