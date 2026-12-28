/* M4 第五輪（2026-12-20）：動畫與圖解補強
   w-oof（講義 p24）、w-isoanim（p36）、w-pav（p45）、w-lagslide（p65）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M4 && window.M4.COL) || ['#0e7a84', '#c8561b', '#2c67b5', '#6b49a8', '#bc3838', '#2c7a4b'];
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
     A. Stacking 的 out-of-fold 預測怎麼做出來（講義第 24 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-oof'); if (!box) return;
    const Y = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0], N = Y.length, K = 5, fold = i => Math.floor(i / 2);
    const MN = ['樹', 'kNN', '邏輯', 'SVM'], r = U.rng(24);
    const skill = [.55, .35, .62, .3];
    const oof = Y.map(y => skill.map(sk => Math.min(.97, Math.max(.03, .5 + (y ? 1 : -1) * sk * (.35 + .5 * r()) + (r() - .5) * .25))));
    oof[0] = [.82, .71, .90, .65]; /* 第 1 筆＝講義第 24 頁的四個預測值 */
    const ins = Y.map((y, i) => [y ? 1 : 0, oof[i][1], Math.min(.99, Math.max(.01, oof[i][2] + (y ? .06 : -.06))), oof[i][3]]);
    const W = 860, H = 420, sv = svgBox(wrap(), W, H), sq = seq();
    const cx = [24, 70, 120, 178, 246, 314, 382], cw = 62, RH = 30, TY = 52;
    ['#', '摺', 'y', ...MN].forEach((t, j) => T(sv, cx[j] + (j > 2 ? cw / 2 : 12), TY - 12, t, { a: 'middle', fs: 12.5, w: 700, c: j > 2 ? C.accent : 'var(--ink)' }));
    T(sv, 280, 24, '第一層預測（成為第二層的特徵）', { a: 'middle', fs: 12, c: 'var(--muted)' });
    const rowBg = [], cells = [];
    Y.forEach((y, i) => {
      const yy = TY + i * RH;
      rowBg.push(R(sv, 14, yy - 2, 430, RH - 4, { f: '#fff', st: C.line, rx: 4 }));
      T(sv, cx[0] + 12, yy + 17, i + 1, { a: 'middle', fs: 12 }); T(sv, cx[1] + 12, yy + 17, 'F' + (fold(i) + 1), { a: 'middle', fs: 12, c: 'var(--muted)' });
      T(sv, cx[2] + 12, yy + 17, y, { a: 'middle', fs: 13, w: 700, c: y ? C.bad : '#4a5b75' });
      cells.push(MN.map((_, j) => T(sv, cx[3 + j] + cw / 2, yy + 17, '·', { a: 'middle', fs: 12.5, mono: true, c: '#c9ced4' })));
    });
    const RX = 470;
    const st1 = T(sv, RX, 40, '', { fs: 14, w: 700 }), st2 = T(sv, RX, 64, '', { fs: 12.5 }), st3 = T(sv, RX, 86, '', { fs: 12.5, c: 'var(--muted)' });
    const fb = []; for (let k = 0; k < K; k++) { const x = RX + k * 74; fb.push([R(sv, x, 108, 66, 34, { f: '#eef3fa', st: 'none' }), T(sv, x + 33, 130, 'F' + (k + 1), { a: 'middle', fs: 13, w: 700 })]); }
    const lg = s('g', null, sv);
    R(lg, RX, 158, 14, 14, { f: C.soft, st: C.accent, rx: 3 }); T(lg, RX + 20, 170, '用這四摺訓練', { fs: 12 });
    R(lg, RX + 130, 158, 14, 14, { f: '#fdf0e7', st: C.amber, rx: 3 }); T(lg, RX + 150, 170, '這一摺只拿來預測（模型沒看過）', { fs: 12 });
    const meta = s('g', { opacity: 0 }, sv);
    R(meta, RX, 200, 370, 92, { f: '#f7faff', st: C.accent, sw: 1.5 });
    T(meta, RX + 14, 224, '第二層 Meta-Learner（邏輯斯迴歸）', { fs: 13.5, w: 700, c: C.accent });
    T(meta, RX + 14, 248, '輸入：四欄 out-of-fold 預測　目標：y', { fs: 12.5 });
    const mt = T(meta, RX + 14, 272, '', { fs: 12.5, w: 700 });
    const bad = s('g', { opacity: 0 }, sv);
    R(bad, RX, 306, 370, 96, { f: '#fdecea', st: C.bad, sw: 1.5 });
    T(bad, RX + 14, 330, '✘ 錯誤做法：用全部資料訓練、再預測同一批', { fs: 13, w: 700, c: C.bad });
    T(bad, RX + 14, 354, '樹在自己看過的資料上 10 題全對（1.00／0.00）', { fs: 12.5 });
    T(bad, RX + 14, 376, '第二層就只學到「相信樹」→ 驗證分數虛高、上線後變差', { fs: 12.5 });
    const setRow = (i, mode) => { rowBg[i].setAttribute('fill', mode === 'test' ? '#fdf0e7' : mode === 'train' ? C.soft : '#fff'); rowBg[i].setAttribute('stroke', mode === 'test' ? C.amber : mode === 'train' ? C.accent : C.line); };
    const showVals = (M, rows, col) => rows.forEach(i => cells[i].forEach((c, j) => { c.textContent = M[i][j].toFixed(2); c.setAttribute('style', `font-size:12.5px;font-family:var(--mono);fill:${col || 'var(--ink)'};font-weight:${col ? 700 : 400}`); }));
    let mode = 'oof';
    function reset() { for (let i = 0; i < N; i++) { setRow(i, ''); cells[i].forEach(c => { c.textContent = '·'; c.setAttribute('style', 'font-size:12.5px;fill:#c9ced4'); }); } fb.forEach(([b]) => b.setAttribute('fill', '#eef3fa')); meta.setAttribute('opacity', 0); bad.setAttribute('opacity', 0); }
    function playOOF() {
      mode = 'oof'; reset();
      const steps = [next => { st1.textContent = '5 摺交叉驗證：每摺輪流當「考卷」'; st2.textContent = '每個樣本的預測值，都來自沒看過它的模型'; st3.textContent = '10 筆資料、每摺 2 筆'; next(); }, 500];
      for (let k = 0; k < K; k++) {
        steps.push(next => {
          st1.textContent = `第 ${k + 1} 摺：用其餘 4 摺訓練四個模型`; st2.textContent = `預測 F${k + 1} 的 2 筆，寫進表格`;
          fb.forEach(([b], j) => b.setAttribute('fill', j === k ? '#fdf0e7' : C.soft));
          for (let i = 0; i < N; i++) setRow(i, fold(i) === k ? 'test' : 'train');
          return tween(600, () => {}, next);
        }, next => { showVals(oof, [2 * k, 2 * k + 1]); return tween(450, () => {}, next); }, 450);
      }
      steps.push(next => {
        for (let i = 0; i < N; i++) setRow(i, ''); fb.forEach(([b]) => b.setAttribute('fill', C.soft));
        st1.textContent = '表格填滿：每一格都是「沒看過答案」的預測'; st2.textContent = '這四欄才可以拿去訓練第二層'; st3.textContent = '';
        mt.textContent = '學到：各模型什麼時候可信，而不是取平均'; return tween(500, p => meta.setAttribute('opacity', p), next);
      });
      sq.run(steps);
    }
    function playBad() {
      mode = 'bad'; reset();
      sq.run([next => { st1.textContent = '錯誤做法：同一批資料訓練又預測'; st2.textContent = '不分摺，模型先看過全部答案'; st3.textContent = ''; for (let i = 0; i < N; i++) setRow(i, 'train'); return tween(500, () => {}, next); },
        next => { showVals(ins, [...Array(N).keys()]); cells.forEach(c => c[0].setAttribute('style', 'font-size:12.5px;font-family:var(--mono);fill:' + C.bad + ';font-weight:700')); return tween(500, () => {}, next); },
        next => tween(500, p => bad.setAttribute('opacity', p), next)]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 正確做法：out-of-fold', playOOF, 'primary'), btn('✘ 錯誤做法：直接重用訓練預測', playBad)), sv.parentNode,
      note('Stacking 的第二層要學「哪個模型在什麼情況下比較可信」，所以餵給它的預測必須像上線時一樣——模型沒看過那筆資料。用 5 摺輪流預測，十格全部填滿後才訓練第二層。錯誤做法裡，深樹在訓練資料上 10 題全對，第二層自然只相信樹；驗證分數很漂亮，上線後就變差。'),
      src('數值為示意（10 筆、4 個模型、5 摺）；第一層模型和第 1 筆的四個預測值，同講義第 24 頁。想看實際分數差多少，回上方「Stacking 的洩漏實驗」。'));
    onVisible(sv, playOOF);
  })();

  /* ==========================================================================
     B. Isolation Forest：切幾刀能把它孤立（講義第 36 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-isoanim'); if (!box) return;
    const r0 = U.rng(36), X = [];
    for (let i = 0; i < 120; i++) X.push([5 + 1.1 * U.randn(r0), 5 + 1.1 * U.randn(r0)]);
    X.push([9.2, 1.4]); const OUT = 120;
    const NORM = X.reduce((bi, p, i) => i < 120 && Math.hypot(p[0] - 5, p[1] - 5) < Math.hypot(X[bi][0] - 5, X[bi][1] - 5) ? i : bi, 0);
    /* 對單一點做一次隨機孤立：回傳每一刀 */
    function isolate(rr, idx, maxD = 30) {
      let ids = X.map((_, i) => i), box = [0, 10, 0, 10]; const cuts = [];
      while (ids.length > 1 && cuts.length < maxD) {
        const f = rr() < .5 ? 0 : 1, vs = ids.map(i => X[i][f]), lo = Math.min(...vs), hi = Math.max(...vs);
        if (hi - lo < 1e-9) break;
        const v = lo + (hi - lo) * rr(); const left = X[idx][f] < v;
        ids = ids.filter(i => (X[i][f] < v) === left);
        const b2 = box.slice(); if (f === 0) { if (left) b2[1] = v; else b2[0] = v; } else { if (left) b2[3] = v; else b2[2] = v; }
        cuts.push({ f, v, box: box.slice(), nb: b2, n: ids.length }); box = b2;
      }
      return cuts;
    }
    /* 找一組具代表性的示範：異常點 3–5 刀孤立；正常點只示範前 8 刀，框內仍有多個點 */
    let seed = 1, cO, cN;
    for (; seed < 2000; seed++) { cO = isolate(U.rng(seed), OUT); cN = isolate(U.rng(seed + 1000), NORM, 8); if (cO.length === 4 && cN.length === 8 && cN[7].n >= 8 && cN.filter(c => c.f === 1).length >= 3 && cN.filter(c => c.f === 0).length >= 3) break; }
    /* 100 棵樹的平均路徑長 */
    const rr = U.rng(7), T100 = k => { let s0 = 0; for (let t = 0; t < 100; t++) s0 += isolate(rr, k).length; return s0 / 100; };
    const hO = T100(OUT), hN = T100(NORM), n = X.length, cn = 2 * (Math.log(n - 1) + .5772156649) - 2 * (n - 1) / n;
    const scO = Math.pow(2, -hO / cn), scN = Math.pow(2, -hN / cn);
    const W = 860, H = 400, sv = svgBox(wrap(), W, H), sq = seq();
    const k = 31, PW = 310, panels = [[30, '異常點：很快就被孤立', OUT, cO, C.bad], [440, '正常點：切很多刀還在人群裡', NORM, cN, C.accent]];
    const G = panels.map(([x0, title, idx, cuts, col]) => {
      const sx = v => x0 + v * k, sy = v => 40 + (10 - v) * k;
      T(sv, x0, 26, title, { fs: 13.5, w: 700, c: col });
      R(sv, x0, 40, PW, PW, { f: '#fff', rx: 0 });
      const cutG = s('g', null, sv), ptG = s('g', null, sv);
      X.forEach((p, i) => { if (i !== idx) CI(ptG, sx(p[0]), sy(p[1]), 2.6, { f: '#a3abb4' }); });
      CI(ptG, sx(X[idx][0]), sy(X[idx][1]), 6, { f: col, st: '#fff', sw: 1.5 });
      const frame = R(sv, x0, 40, PW, PW, { f: 'none', st: col, sw: 2.6, rx: 0 });
      const cnt = T(sv, x0 + PW, 26, '', { a: 'end', fs: 13.5, w: 700, mono: true, c: col });
      return { sx, sy, cutG, frame, cnt, cuts, col, x0 };
    });
    const res = s('g', { opacity: 0 }, sv);
    function play() {
      res.setAttribute('opacity', 0);
      G.forEach(g => { g.cutG.innerHTML = ''; g.frame.setAttribute('x', g.x0); g.frame.setAttribute('y', 40); g.frame.setAttribute('width', PW); g.frame.setAttribute('height', PW); g.cnt.textContent = '0 刀'; });
      const steps = [500], maxC = Math.max(cO.length, cN.length);
      for (let c = 0; c < maxC; c++) {
        steps.push(next => tween(520, p => {
          G.forEach(g => {
            const ct = g.cuts[c]; if (!ct) return;
            if (!ct._el) { const [a, b, cc, d] = ct.box; ct._el = ct.f === 0 ? L(g.cutG, g.sx(ct.v), g.sy(d), g.sx(ct.v), g.sy(d), { c: g.col, w: 1.2, op: .85 }) : L(g.cutG, g.sx(a), g.sy(ct.v), g.sx(a), g.sy(ct.v), { c: g.col, w: 1.2, op: .85 });
              const lb = T(g.cutG, 0, 0, c + 1, { fs: 10, w: 700, c: g.col, op: .9 }); ct._lb = lb; }
            const [a, b, cc, d] = ct.box, e = ease(p);
            if (ct.f === 0) { ct._el.setAttribute('y2', lerp(g.sy(d), g.sy(cc), e)); ct._lb.setAttribute('x', g.sx(ct.v) + 2); ct._lb.setAttribute('y', g.sy(cc) - 4); }
            else { ct._el.setAttribute('x2', lerp(g.sx(a), g.sx(b), e)); ct._lb.setAttribute('x', c % 2 ? g.sx(b) - 9 : g.sx(a) + 2 + (c % 4) * 6); ct._lb.setAttribute('y', g.sy(ct.v) - 3); }
            const [na, nb2, nc, nd] = ct.nb;
            g.frame.setAttribute('x', lerp(g.sx(a), g.sx(na), e)); g.frame.setAttribute('width', lerp(g.sx(b) - g.sx(a), g.sx(nb2) - g.sx(na), e));
            g.frame.setAttribute('y', lerp(g.sy(d), g.sy(nd), e)); g.frame.setAttribute('height', lerp(g.sy(cc) - g.sy(d), g.sy(nc) - g.sy(nd), e));
            g.cnt.textContent = `${c + 1} 刀　框內 ${ct.n} 點`;
          });
        }, next), 260);
      }
      steps.push(next => tween(600, p => res.setAttribute('opacity', p), next));
      sq.run(steps);
    }
    T(res, 30, 376, `種 100 棵隨機樹取平均：異常點 ${hO.toFixed(1)} 刀、正常點 ${hN.toFixed(1)} 刀`, { fs: 13, w: 700 });
    T(res, 30, 396, `異常分數 s = 2^(−平均刀數 ÷ ${cn.toFixed(2)})：異常點 ${scO.toFixed(2)}、正常點 ${scN.toFixed(2)}（越接近 1 越可疑）`, { fs: 12.5, c: 'var(--muted)' });
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note(`每一刀都是隨機挑一個特徵、在目前範圍內隨機挑切點，粗框是被追蹤的點所在的區塊。孤立在邊緣的點只要幾刀（本例 ${cO.length} 刀）就被單獨框住；擠在人群中間的點切了 8 刀，框裡還有 ${cN[7].n} 個點。單一棵樹有運氣成分，所以要種很多棵、看平均刀數——刀數越少，越可疑。`),
      src(`模擬資料：121 個點（120 個常態分布 + 1 個邊緣點），和講義第 36 頁不是同一組，所以框內剩下的點數不同。異常分數公式取自 Liu, Ting & Zhou（2008）；c(n) 為 n 個點時的平均路徑長。`));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. 保序迴歸（Isotonic）的 PAV 演算法：違反單調就合併（講義第 45 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-pav'); if (!box) return;
    const S0 = [.05, .12, .18, .25, .31, .38, .45, .52, .6, .68, .77, .85, .92], Y = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1];
    /* 依序記錄 PAV 每次合併 */
    let B = S0.map((v, i) => ({ lo: i, hi: i, sum: Y[i], n: 1 })); const hist = [B.map(b => ({ ...b }))], merges = [];
    for (;;) { let j = -1; for (let i = 0; i < B.length - 1; i++) if (B[i].sum / B[i].n > B[i + 1].sum / B[i + 1].n + 1e-12) { j = i; break; }
      if (j < 0) break; const a = B[j], b = B[j + 1];
      merges.push({ a: { ...a }, b: { ...b } }); B.splice(j, 2, { lo: a.lo, hi: b.hi, sum: a.sum + b.sum, n: a.n + b.n }); hist.push(B.map(x => ({ ...x }))); }
    /* Platt：一維邏輯斯迴歸（梯度下降） */
    let A = 0, Bb = 0; for (let it = 0; it < 4000; it++) { let gA = 0, gB = 0; S0.forEach((s0, i) => { const p = 1 / (1 + Math.exp(-(A * s0 + Bb))); gA += (p - Y[i]) * s0; gB += p - Y[i]; }); A -= .5 * gA; Bb -= .5 * gB; }
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const x = v => 60 + v * 470, y = v => 320 - v * 260;
    [0, .25, .5, .75, 1].forEach(t => { L(sv, x(0), y(t), x(1), y(t), { c: '#eee', w: 1 }); T(sv, x(0) - 8, y(t) + 4, t, { a: 'end', fs: 11 }); T(sv, x(t), 340, t, { a: 'middle', fs: 11 }); });
    T(sv, x(.5), 362, '模型原始分數 s（已排序）', { a: 'middle', fs: 12, c: 'var(--muted)' });
    T(sv, 18, 30, '校準後機率', { fs: 12, c: 'var(--muted)' });
    const xs = i => x(S0[i]), half = 16;
    S0.forEach((s0, i) => CI(sv, xs(i), y(Y[i]) + (Y[i] ? -6 : 6), 5, { f: Y[i] ? C.bad : '#8a929c', op: .85 }));
    const segG = s('g', null, sv), platt = P(sv, '', { c: C.blue, w: 2.2, dash: '6 4', op: 0 });
    const pts = []; for (let i = 0; i <= 60; i++) { const s0 = i / 60; pts.push(`${i ? 'L' : 'M'}${x(s0)},${y(1 / (1 + Math.exp(-(A * s0 + Bb))))}`); } platt.setAttribute('d', pts.join(''));
    const RX = 580;
    const st1 = T(sv, RX, 40, '', { fs: 14, w: 700 }), st2 = T(sv, RX, 64, '', { fs: 12.5 }), st3 = T(sv, RX, 86, '', { fs: 12.5 }), st4 = T(sv, RX, 108, '', { fs: 12.5, c: 'var(--muted)' });
    const lg = s('g', null, sv);
    CI(lg, RX + 6, 150, 5, { f: C.bad }); T(lg, RX + 18, 154, '實際發生（y = 1）', { fs: 12 });
    CI(lg, RX + 6, 172, 5, { f: '#8a929c' }); T(lg, RX + 18, 176, '未發生（y = 0）', { fs: 12 });
    L(lg, RX, 196, RX + 14, 196, { c: C.accent, w: 3.5 }); T(lg, RX + 18, 200, '區塊平均＝校準後機率', { fs: 12 });
    const pl = s('g', { opacity: 0 }, sv); L(pl, RX, 220, RX + 14, 220, { c: C.blue, w: 2.2, dash: '6 4' }); T(pl, RX + 18, 224, 'Platt：只有 2 個參數的 S 形曲線', { fs: 12 });
    const cnt = T(sv, RX, 270, '', { fs: 13, w: 700, mono: true });
    function draw(Bs, hi) {
      segG.innerHTML = '';
      Bs.forEach(b => { const m = b.sum / b.n, isH = hi && b.lo === hi.lo && b.hi === hi.hi, col = isH ? C.bad : C.accent;
        const x1 = xs(b.lo) - (b.lo === b.hi ? half : 8), x2 = xs(b.hi) + (b.lo === b.hi ? half : 8);
        R(segG, x1, y(m) - 3, x2 - x1, 6, { f: col, st: 'none', rx: 3, op: .95 });
        if (b.n > 1 || isH) T(segG, (x1 + x2) / 2, y(m) - 8, m.toFixed(2), { a: 'middle', fs: 11, w: 700, c: col }); });
      cnt.textContent = `區塊數：${Bs.length}`;
    }
    function play() {
      platt.setAttribute('opacity', 0); pl.setAttribute('opacity', 0);
      draw(hist[0]); st1.textContent = '起點：每個樣本自成一塊'; st2.textContent = '保序迴歸只要求：分數越高，機率不能變低'; st3.textContent = ''; st4.textContent = '';
      const steps = [900];
      merges.forEach((m, k) => {
        const ma = m.a.sum / m.a.n, mb = m.b.sum / m.b.n, mm = (m.a.sum + m.b.sum) / (m.a.n + m.b.n);
        steps.push(next => { draw(hist[k], m.a); const bb = hist[k].find(b => b.lo === m.b.lo);
          segG.querySelectorAll('rect').forEach(rc => {}); st1.textContent = `第 ${k + 1} 次合併`;
          st2.textContent = `左塊 ${ma.toFixed(2)} ＞ 右塊 ${mb.toFixed(2)}：違反單調`; st3.textContent = `合併成一塊，取平均 ＝ ${mm.toFixed(2)}`; st4.textContent = `（${m.a.sum + m.b.sum} 個陽性 ÷ ${m.a.n + m.b.n} 筆）`;
          return tween(700, () => {}, next); }, next => { draw(hist[k + 1]); return tween(500, () => {}, next); }, 250);
      });
      steps.push(next => { st1.textContent = '完成：一條只升不降的階梯'; st2.textContent = `合併 ${merges.length} 次，剩 ${hist[hist.length - 1].length} 塊`; st3.textContent = '順序沒有顛倒，但同一階分數變一樣'; st4.textContent = '所以 AUC 可能略變；資料少時容易過擬合';
        return tween(600, p => { platt.setAttribute('opacity', p); pl.setAttribute('opacity', p); }, next); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('PAV（Pool Adjacent Violators）只做一件事：由左往右看，只要左邊一塊的平均比右邊高，就把兩塊併起來取平均，直到整條線只升不降。結果是一條階梯，形狀完全由資料決定；Platt 則只能是一條 S 形曲線。樣本夠多、失準形狀不規則時用保序迴歸，樣本少時 Platt 比較穩。'),
      src('13 筆校準集為示意資料。兩種方法都必須在獨立的校準集上擬合，不能用原訓練集（講義第 45 頁）。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 滯後特徵：滑動視窗把序列變成表格（講義第 65 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-lagslide'); if (!box) return;
    const V = [142, 138, 155, 149, 163, 171, 150, 146, 141, 158], DW = ['一', '二', '三', '四', '五', '六', '日', '一', '二', '三'];
    const W = 860, H = 430, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 40, CWd = 76, TY = 34;
    T(sv, X0, 22, '① 原始時間序列：2027 年 3 月急診每日人次', { fs: 13, w: 700 });
    const dcell = V.map((v, i) => { const x = X0 + i * CWd; const rc = R(sv, x, TY, CWd - 6, 52, { f: '#fff' }); T(sv, x + (CWd - 6) / 2, TY + 18, `3/${i + 1}（${DW[i]}）`, { a: 'middle', fs: 11, c: 'var(--muted)' }); T(sv, x + (CWd - 6) / 2, TY + 41, v, { a: 'middle', fs: 15, w: 700 }); return rc; });
    T(sv, X0, 112, '② 展開成監督式表格：每一天一列', { fs: 13, w: 700 });
    const cols = ['日期', 'lag_1', 'lag_2', 'lag_3', 'ma_3', '星期', '目標 y'], cxs = [X0, 150, 230, 310, 390, 480, 560], RH = 27, TY2 = 140;
    cols.forEach((c, j) => T(sv, cxs[j] + (j ? 30 : 0), TY2 - 8, c, { a: j ? 'middle' : 'start', fs: 12.5, w: 700, c: j === 6 ? C.amber : j ? C.accent : 'var(--ink)' }));
    const rows = V.map((v, i) => {
      const g = s('g', { opacity: 0 }, sv), yy = TY2 + i * RH;
      const bg = R(g, X0 - 6, yy, 640, RH - 3, { f: '#fff', st: C.line, rx: 4 });
      const lag = k => i - k >= 0 ? V[i - k] : null, ma = i >= 3 ? (V[i - 1] + V[i - 2] + V[i - 3]) / 3 : null;
      const vals = [`3/${i + 1}`, lag(1), lag(2), lag(3), ma == null ? null : ma.toFixed(1), DW[i], v];
      vals.forEach((t, j) => T(g, cxs[j] + (j ? 30 : 0), yy + 17, t == null ? 'NA' : t, { a: j ? 'middle' : 'start', fs: 12.5, mono: j > 0 && j < 5, w: j === 6 ? 700 : 400, c: t == null ? C.bad : j === 6 ? C.amber : 'var(--ink)' }));
      const strike = L(g, X0 - 6, yy + 12, X0 + 634, yy + 12, { c: C.bad, w: 1.6, op: 0 });
      const tag = T(g, X0 + 640, yy + 17, '', { a: 'end', fs: 11.5, w: 700, c: C.bad });
      return { g, bg, strike, tag, na: i < 3 };
    });
    const RX = 700;
    const st1 = T(sv, RX, 160, '', { fs: 13, w: 700 }), st2 = T(sv, RX, 182, '', { fs: 12 }), st3 = T(sv, RX, 202, '', { fs: 12 });
    const rule = s('g', { opacity: 0 }, sv);
    R(rule, RX - 6, 240, 160, 120, { f: '#fdf0e7', st: C.amber });
    ['ma_3 只用', '「昨天以前」3 天', '不可把今天 y', '算進去，否則', '就是偷看答案'].forEach((t, i) => T(rule, RX + 4, 262 + i * 20, t, { fs: 12, w: i < 2 ? 700 : 400, c: i < 2 ? C.amber : 'var(--ink)' }));
    const hl = (i) => dcell.forEach((c, j) => { const isY = j === i, isL = j < i && j >= i - 3; c.setAttribute('fill', isY ? '#fdf0e7' : isL ? C.soft : '#fff'); c.setAttribute('stroke', isY ? C.amber : isL ? C.accent : C.line); c.setAttribute('stroke-width', isY || isL ? 1.8 : 1); });
    function play() {
      rows.forEach(rw => { rw.g.setAttribute('opacity', 0); rw.strike.setAttribute('opacity', 0); rw.tag.textContent = ''; }); rule.setAttribute('opacity', 0); hl(-1);
      const steps = [400];
      V.forEach((_, i) => steps.push(next => {
        hl(i); st1.textContent = `預測 3/${i + 1}`; st2.textContent = i ? `往回看 ${Math.min(3, i)} 天（綠框）` : '沒有任何過去資料';
        st3.textContent = i < 3 ? '歷史不足 3 天 → 有 NA' : `ma_3 ＝ (${V[i - 1]}＋${V[i - 2]}＋${V[i - 3]}) ÷ 3`;
        return tween(i < 5 ? 650 : 380, p => rows[i].g.setAttribute('opacity', p), next);
      }, i < 5 ? 450 : 180));
      steps.push(next => { hl(-1); st1.textContent = '前 3 列有 NA'; st2.textContent = '整列刪除，只用 3/4 以後'; st3.textContent = '訓練資料少 3 列';
        rows.forEach(rw => { if (rw.na) rw.tag.textContent = '刪除'; });
        return tween(600, p => rows.forEach(rw => { if (rw.na) { rw.strike.setAttribute('opacity', p); rw.g.setAttribute('opacity', 1 - .55 * p); } }), next); }, 300,
        next => tween(500, p => rule.setAttribute('opacity', p), next));
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('滑動視窗每往右移一天，就多一列訓練資料：綠框是「過去」（變成 lag 與 ma 欄位），橘框是「今天」（變成目標 y）。做完這一步，時間序列就變成 M2 熟悉的表格，隨機森林、GBDT 都能直接用。代價是開頭幾天歷史不足，必須刪掉。'),
      src('3/1–3/5 的數字與講義第 65 頁相同；3/6–3/10 為示意。2027 年 3 月 1 日是星期一。'));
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
