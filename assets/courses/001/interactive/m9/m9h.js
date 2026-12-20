/* M9 第五輪（2026-12-20）：動畫與圖解補強
   w-biaspipe（講義 p13）、w-feedback（p6、13）、w-shapley（p53、58）、w-smalln（p26）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M9 && window.M9.COL) || ['#0d6b67', '#b45309', '#2b6cb0', '#7c3aed', '#c0392b', '#2f7d4f'];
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
     A. 偏誤一環疊一環：六個環節走完，兩群的差距怎麼被放大（講義第 13 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-biaspipe'); if (!box) return;
    const ST = [['① 問題定義', '用「花費」代替「需求」', 'B 群看病少、花費低，需求被低估', 97, 82],
      ['② 資料蒐集', '誰進得了資料庫', '偏鄉就醫紀錄少，B 群樣本不到三成', 95, 72],
      ['③ 標註', '標註者主觀、不一致', '同樣狀況，B 群較常被標成「不需轉介」', 94, 66],
      ['④ 特徵選擇', '代理變數', '郵遞區號、院所層級把「非都會」帶回模型', 93, 61],
      ['⑤ 建模', '多數群主導', '損失函數被多數群主導，少數群被平均掉', 92, 56],
      ['⑥ 部署使用', '自動化偏誤', '分數低就沒人再看一眼，漏掉的不會被補回', 90, 49]];
    const W = 860, H = 360, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 70, CW = 128, Y0 = 70, BH = 190, sy = v => Y0 + BH - v / 100 * BH;
    T(sv, 24, 24, '需要額外照護的人當中，最後真的被系統找到的比例', { fs: 13, w: 700 });
    CI(sv, 560, 20, 6, { f: COL[0] }); T(sv, 570, 24, 'A 群（都會）', { fs: 12 }); CI(sv, 680, 20, 6, { f: COL[1] }); T(sv, 690, 24, 'B 群（非都會）', { fs: 12 });
    [0, 50, 100].forEach(v => { L(sv, X0 - 6, sy(v), X0 + CW * 6, sy(v), { c: '#eef0f2', w: 1 }); T(sv, X0 - 10, sy(v) + 4, v + '%', { a: 'end', fs: 10.5, mono: true, c: 'var(--muted)' }); });
    const cols = ST.map(([t1, t2], i) => { const x = X0 + i * CW;
      const hd = R(sv, x + 6, 36, CW - 12, 26, { f: '#f4f5f7', st: C.line, rx: 5 }); T(sv, x + CW / 2, 53, t1, { a: 'middle', fs: 12, w: 700 });
      const a = R(sv, x + 22, sy(0), 34, 0, { f: COL[0], st: 'none', rx: 3 }), b = R(sv, x + 62, sy(0), 34, 0, { f: COL[1], st: 'none', rx: 3 });
      const av = T(sv, x + 39, 0, '', { a: 'middle', fs: 11, w: 700, mono: true, c: COL[0] }), bv = T(sv, x + 79, 0, '', { a: 'middle', fs: 11, w: 700, mono: true, c: COL[1] });
      T(sv, x + CW / 2, Y0 + BH + 18, t2, { a: 'middle', fs: 10.5, c: 'var(--muted)' }); return { hd, a, b, av, bv }; });
    const gapP = P(sv, '', { c: C.bad, w: 2, dash: '5 4' });
    const s1 = T(sv, 24, 320, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 342, '', { fs: 12, c: 'var(--muted)' });
    function play() {
      cols.forEach(c => { [c.a, c.b].forEach(r => { r.setAttribute('height', 0); r.setAttribute('y', sy(0)); }); c.av.textContent = c.bv.textContent = ''; c.hd.setAttribute('fill', '#f4f5f7'); c.hd.setAttribute('stroke', C.line); });
      gapP.setAttribute('d', ''); s1.textContent = ''; s2.textContent = ''; const pts = [];
      const steps = ST.map(([t1, , why, va, vb], i) => next => { const c = cols[i]; c.hd.setAttribute('fill', '#fdf1e2'); c.hd.setAttribute('stroke', C.amber);
        if (i) { cols[i - 1].hd.setAttribute('fill', '#f4f5f7'); cols[i - 1].hd.setAttribute('stroke', C.line); }
        s1.textContent = `${t1}：A 群 ${va}%、B 群 ${vb}%，差距 ${va - vb} 個百分點`; s2.textContent = why;
        pts.push([X0 + i * CW + 79, sy(vb)]);
        return tween(650, p => { const e = ease(p);
          [[c.a, c.av, va, 39], [c.b, c.bv, vb, 79]].forEach(([r, t, v, dx]) => { const hh = v / 100 * BH * e; r.setAttribute('height', hh); r.setAttribute('y', sy(0) - hh); t.setAttribute('x', X0 + i * CW + dx); t.setAttribute('y', sy(0) - hh - 5); t.textContent = Math.round(v * e); });
          gapP.setAttribute('d', pts.map((q, k) => (k ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' ')); }, next); });
      const seqSteps = []; steps.forEach(st => { seqSteps.push(st, 650); });
      seqSteps.push(next => { cols[5].hd.setAttribute('fill', '#f4f5f7'); cols[5].hd.setAttribute('stroke', C.line);
        s1.textContent = '走完六環：A 群找到 90%，B 群只剩 49%——每一環看起來都只差一點'; s2.textContent = '第 ① ② 環就決定了大半差距，後面的技術處理很難補回來；所以要從選題那天就逐環檢查'; return tween(300, () => {}, next); });
      sq.run(seqSteps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('每一環單獨看，都只是一個「很合理」的技術決定，差距也只多幾個百分點；但它們會疊在一起。等到模型上線、使用者又照分數做事時，B 群需要幫忙的人已經有一半被漏掉。這也是為什麼偏誤檢查要從問題定義開始，不是模型做完再補。'),
      src('各環節的比例為示意，用來呈現「累積」的形狀；花費代替需求的機制見講義第 6–7 頁（Obermeyer et al., 2019）。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 回饋迴圈：用偏誤的結果重新訓練，下一版更偏（講義第 6–7、13 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-feedback'); if (!box) return;
    const ACC = [.80, .70, .61, .54, .48], SLOT = 800, NG = 1000;
    const shareB = a => { const b = Math.max(0, NG * (1 - 1.2 / (a + 1))); return b / SLOT; };
    const W = 860, H = 360, sv = svgBox(wrap(), W, H), sq = seq();
    // 左：迴圈
    const CX = 190, CY = 170, RR = 110, NODES = [['模型打分數', '依「花費」排序'], ['分配照護名額', '2,000 人選 800'], ['實際就醫紀錄', 'B 群沒拿到照護'], ['下一版訓練資料', 'B 群花費更低']];
    const pos = NODES.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 2; return [CX + RR * Math.cos(a), CY + RR * Math.sin(a)]; });
    s('circle', { cx: CX, cy: CY, r: RR, fill: 'none', stroke: '#d5d9de', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, sv);
    const nd = NODES.map(([t1, t2], i) => { const [x, y] = pos[i]; const r = R(sv, x - 66, y - 24, 132, 48, { f: '#fff', st: C.line, sw: 1.4 }); T(sv, x, y - 4, t1, { a: 'middle', fs: 12, w: 700 }); const t = T(sv, x, y + 14, t2, { a: 'middle', fs: 10.5, c: 'var(--muted)' }); return { r, t }; });
    const rnd = T(sv, CX, CY + 5, '', { a: 'middle', fs: 15, w: 700, c: C.bad });
    const pk = CI(sv, -20, -20, 7, { f: C.amber, st: '#fff', sw: 2 });
    // 右：B 群名額占比
    const X0 = 450, X1 = 830, Y0 = 50, Y1 = 270, sx = r => X0 + 30 + r * (X1 - X0 - 60) / 4, sy = v => Y1 - v / .6 * (Y1 - Y0);
    T(sv, X0, 30, 'B 群拿到的照護名額占比', { fs: 12.5, w: 700 });
    [0, .2, .4, .6].forEach(v => { L(sv, X0, sy(v), X1, sy(v), { c: '#eef0f2', w: 1 }); T(sv, X0 - 6, sy(v) + 4, Math.round(v * 100) + '%', { a: 'end', fs: 10.5, mono: true, c: 'var(--muted)' }); });
    for (let r = 0; r < 5; r++) T(sv, sx(r), Y1 + 18, `第 ${r + 1} 版`, { a: 'middle', fs: 10.5, c: 'var(--muted)' });
    L(sv, X0, sy(.5), X1, sy(.5), { c: C.good, w: 1.8, dash: '6 4' }); T(sv, X1, sy(.5) - 6, '依真實需求應得 50%', { a: 'end', fs: 11, w: 700, c: C.good });
    const line = P(sv, '', { c: C.bad, w: 2.4 }), dots = [];
    const s1 = T(sv, 24, 320, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 342, '', { fs: 12, c: 'var(--muted)' });
    let fix = false;
    function play() {
      line.setAttribute('d', ''); dots.forEach(d => d.remove()); dots.length = 0; nd.forEach(n => n.r.setAttribute('stroke', C.line));
      nd[0].t.textContent = fix ? '依「需求」排序' : '依「花費」排序'; nd[2].t.textContent = fix ? '低分者人工覆核' : 'B 群沒拿到照護'; nd[3].t.textContent = fix ? '標籤改用需求' : 'B 群花費更低';
      line.setAttribute('stroke', fix ? C.good : C.bad); s1.textContent = ''; s2.textContent = '';
      const pts = [], steps = [];
      for (let r = 0; r < 5; r++) {
        const sh = fix ? .5 - .02 * Math.max(0, 1 - r) : shareB(ACC[r]);
        steps.push(next => { rnd.textContent = `第 ${r + 1} 版`; return tween(RM ? 1 : 1400, p => { const a = -Math.PI / 2 + p * Math.PI * 2; pk.setAttribute('cx', CX + RR * Math.cos(a)); pk.setAttribute('cy', CY + RR * Math.sin(a)); nd.forEach((n, i) => n.r.setAttribute('stroke', Math.floor(p * 4 - 1e-9) === i ? C.amber : C.line)); }, next); },
          next => { pts.push([sx(r), sy(sh)]); line.setAttribute('d', pts.map((q, k) => (k ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' '));
            dots.push(CI(sv, sx(r), sy(sh), 5, { f: fix ? C.good : C.bad }), T(sv, sx(r), sy(sh) - 10, (sh * 100).toFixed(0) + '%', { a: 'middle', fs: 11.5, w: 700, mono: true, c: fix ? C.good : C.bad }));
            s1.textContent = fix ? `第 ${r + 1} 版：B 群占 ${(sh * 100).toFixed(0)}%` : `第 ${r + 1} 版：B 群只拿到 ${(sh * 100).toFixed(0)}% 的名額`;
            s2.textContent = fix ? '標籤改成需求、低分者有人覆核：迴圈斷掉，名額回到依需求分配' : (r < 4 ? '沒拿到照護 → 就醫紀錄更少 → 下一版模型以為 B 群更「健康」' : '每重訓一次就更偏：模型沒有變壞，是它忠實學會了上一版造成的結果');
            return tween(200, () => {}, next); }, 300);
      }
      sq.run(steps);
    }
    const b1 = btn('照原本做法重訓', () => { fix = false; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('改用需求標籤＋人工覆核', () => { fix = true; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('部署之後，模型的決定會變成下一版的訓練資料。B 群一開始就因為「花費低」被低估，沒拿到照護，下一年的就醫紀錄更少，重新訓練後被低估得更厲害——偏誤會自己長大。打斷迴圈的方法不是調模型參數，而是換掉有偏的標籤，並在低分區留人工覆核。'),
      src('兩群各 1,000 人、需求分布相同；B 群「花費／需求」比例每版遞減（0.80 → 0.48），為示意數字。講義第 53 頁的模擬資料：依花費排序前 200 名，非都會區只占 11%，依需求排序則占 29%（母體 30%）。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. Shapley 值怎麼算：把三個特徵的 6 種加入順序都走一遍再平均（講義第 32、53 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-shapley'); if (!box) return;
    const F = [['年齡 68', COL[0]], ['BMI 27.4', COL[2]], ['血糖 156', COL[1]]];
    const V = { '': .357, '0': .40, '1': .39, '2': .62, '01': .48, '02': .70, '12': .58, '012': .857 };
    const key = s0 => [...s0].sort().join('');
    const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const contrib = o => { const c = [0, 0, 0]; let cur = ''; o.forEach(f => { const nx = key(cur + f); c[f] = V[nx] - V[cur]; cur = nx; }); return c; };
    const CS = ORD.map(contrib), PHI = [0, 1, 2].map(f => CS.reduce((s0, c) => s0 + c[f], 0) / 6);
    const W = 860, H = 420, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 190, XW = 560, sx = v => X0 + (v - .3) / .6 * XW;
    [.3, .4, .5, .6, .7, .8, .9].forEach(v => { L(sv, sx(v), 40, sx(v), 330, { c: '#f0f1f3', w: 1 }); T(sv, sx(v), 346, v.toFixed(1), { a: 'middle', fs: 10.5, mono: true, c: 'var(--muted)' }); });
    L(sv, sx(.357), 36, sx(.357), 330, { c: '#8a929c', w: 1.4, dash: '4 3' }); T(sv, sx(.357), 30, '基準 0.357', { a: 'middle', fs: 11, c: 'var(--muted)' });
    L(sv, sx(.857), 36, sx(.857), 330, { c: C.bad, w: 1.4, dash: '4 3' }); T(sv, sx(.857), 30, '預測 0.857', { a: 'middle', fs: 11, c: C.bad, w: 700 });
    F.forEach(([t, c], i) => { R(sv, 400 + i * 100, 6, 12, 12, { f: c, st: 'none', rx: 2 }); T(sv, 416 + i * 100, 17, t, { fs: 11.5 }); });
    const rows = ORD.map((o, r) => { const y = 50 + r * 38; T(sv, 24, y + 17, `順序 ${r + 1}：` + o.map(f => F[f][0].split(' ')[0]).join('→'), { fs: 11.5 });
      const segs = o.map(f => { const g = s('g', null, sv); const rc = R(g, 0, y, 0, 24, { f: F[f][1], st: '#fff', sw: 1, rx: 0 }); const tt = T(g, 0, y + 16, '', { a: 'middle', fs: 10.5, w: 700, c: '#fff', mono: true }); return { f, rc, tt }; });
      return { o, segs, y }; });
    const avgY = 290; T(sv, 24, avgY + 17, '6 種平均 = SHAP', { fs: 12, w: 700, c: C.bad });
    const avg = [0, 1, 2].map(f => { const rc = R(sv, 0, avgY, 0, 28, { f: F[f][1], st: '#fff', sw: 1, rx: 0 }); const tt = T(sv, 0, avgY + 19, '', { a: 'middle', fs: 11.5, w: 700, c: '#fff', mono: true }); return { rc, tt }; });
    const s1 = T(sv, 24, 376, '', { fs: 13, w: 700 }), s2 = T(sv, 24, 398, '', { fs: 11.5, c: 'var(--muted)' });
    function layRow(rw, ci, p) { let x = .357; rw.segs.forEach(sg => { const v = ci[sg.f] * p, a = Math.min(x, x + v), bb = Math.max(x, x + v); sg.rc.setAttribute('x', sx(a)); sg.rc.setAttribute('width', Math.max(0, sx(bb) - sx(a))); sg.rc.setAttribute('opacity', v < 0 ? .45 : 1); sg.tt.setAttribute('x', sx(x + v / 2)); sg.tt.textContent = p > .9 && Math.abs(ci[sg.f]) > .06 ? (ci[sg.f] > 0 ? '+' : '') + ci[sg.f].toFixed(2) : ''; x += v; }); }
    function play() {
      rows.forEach(rw => layRow(rw, [0, 0, 0], 0)); avg.forEach(a => { a.rc.setAttribute('width', 0); a.tt.textContent = ''; }); s1.textContent = ''; s2.textContent = '';
      const steps = [];
      rows.forEach((rw, r) => steps.push(next => { const c = CS[r];
        s1.textContent = `順序 ${r + 1}：依序加入 ${rw.o.map(f => F[f][0].split(' ')[0]).join('、')}，每加一個就看機率漲多少`;
        const fm = v => (v >= 0 ? '+' : '') + v.toFixed(3); s2.textContent = `年齡 ${fm(c[0])}、BMI ${fm(c[1])}、血糖 ${fm(c[2])}——同一個特徵，排的位置不同，分到的功勞就不同`;
        return tween(700, p => layRow(rw, c, ease(p)), next); }, 450));
      steps.push(next => { s1.textContent = `平均起來：年齡 +${PHI[0].toFixed(3)}、BMI +${PHI[1].toFixed(3)}、血糖 +${PHI[2].toFixed(3)}`;
        s2.textContent = `0.357 + ${PHI[0].toFixed(3)} + ${PHI[1].toFixed(3)} + ${PHI[2].toFixed(3)} = ${(0.357 + PHI[0] + PHI[1] + PHI[2]).toFixed(3)}：剛好等於預測值（加總公理）`;
        return tween(800, p => { let x = .357; [0, 1, 2].forEach(f => { const v = PHI[f] * ease(p); avg[f].rc.setAttribute('x', sx(x)); avg[f].rc.setAttribute('width', Math.max(0, sx(x + v) - sx(x))); avg[f].tt.setAttribute('x', sx(x + v / 2)); avg[f].tt.textContent = p > .9 ? '+' + PHI[f].toFixed(3) : ''; x += v; }); }, next); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('只看一種加入順序，功勞會因為排在誰後面而大不相同：年齡最先加入只分到 +0.04，接在血糖與 BMI 之後卻有 +0.28；BMI 甚至可能是負的。這是因為特徵之間會互相影響。SHAP 把所有順序都走一遍再平均，所以三個數字加起來剛好等於「預測 − 基準」。但它分的是「模型分數」的功勞，不代表改變這個特徵，病人的真實風險就會跟著降。'),
      src('三個 SHAP 值同講義第 53 頁個案 C01（基準 0.357、預測 0.857；年齡 +0.135、BMI +0.070、血糖 +0.295）；各子集合的中間機率為示意，選來讓平均結果與講義一致。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 小樣本的子群體：同樣的真實召回率，抽樣結果可以差很多（講義第 25–26、53 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-smalln'); if (!box) return;
    const TRUE = .62, GS = [['都會區', 300], ['80 歲以上', 30], ['某交叉組', 3]], NS = 20;
    let seed = 9; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const wilson = (k, n) => { const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - m, c + m]; };
    const W = 860, H = 330, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 180, XW = 620, sx = v => X0 + v * XW;
    [0, .2, .4, .6, .8, 1].forEach(v => { L(sv, sx(v), 40, sx(v), 250, { c: '#f0f1f3', w: 1 }); T(sv, sx(v), 266, v.toFixed(1), { a: 'middle', fs: 10.5, mono: true, c: 'var(--muted)' }); });
    T(sv, X0 + XW / 2, 284, '抽到的召回率（Recall）', { a: 'middle', fs: 11, c: 'var(--muted)' });
    L(sv, sx(TRUE), 34, sx(TRUE), 250, { c: C.good, w: 2, dash: '6 4' }); T(sv, sx(TRUE), 28, `真實召回率 ${TRUE}（三群都一樣）`, { a: 'middle', fs: 11, w: 700, c: C.good });
    const rows = GS.map(([nm, n], i) => { const y = 70 + i * 66; T(sv, 24, y + 4, nm, { fs: 13, w: 700 }); T(sv, 24, y + 22, `陽性 ${n} 人`, { fs: 11, c: 'var(--muted)' });
      L(sv, X0, y, X0 + XW, y, { c: '#e5e7eb', w: 1 }); const g = s('g', null, sv); const ci = s('g', { opacity: 0 }, sv); return { y, n, g, ci }; });
    const s1 = T(sv, 24, 306, '', { fs: 13, w: 700 }), s2 = T(sv, 24, 324, '', { fs: 11.5, c: 'var(--muted)' });
    function play() {
      seed = 9; rows.forEach(r => { r.g.innerHTML = ''; r.ci.innerHTML = ''; r.ci.setAttribute('opacity', 0); }); s1.textContent = ''; s2.textContent = '';
      const draws = rows.map(r => Array.from({ length: NS }, () => { let k = 0; for (let j = 0; j < r.n; j++) if (rnd() < TRUE) k++; return k / r.n; }));
      const steps = [next => { s1.textContent = '同一個模型、同樣的真實召回率，每一群各抽 20 次樣本來算'; s2.textContent = '每個點代表一次抽樣得到的召回率'; return tween(300, () => {}, next); }];
      steps.push(next => tween(RM ? 1 : 2600, p => { const m = Math.floor(p * NS + 1e-9); rows.forEach((r, i) => { while (r.g.childNodes.length < Math.min(m, NS)) { const k = r.g.childNodes.length, v = draws[i][k];
          CI(r.g, sx(v), r.y + ((k % 5) - 2) * 4, 4.5, { f: i === 0 ? COL[0] : i === 1 ? COL[2] : COL[1], op: .75 }); } }); }, next), 300);
      steps.push(next => { rows.forEach((r, i) => { const k = Math.round(TRUE * r.n), [lo, hi] = wilson(k, r.n), y = r.y + 18;
          L(r.ci, sx(lo), y, sx(hi), y, { c: '#1c2430', w: 2.2 }); L(r.ci, sx(lo), y - 5, sx(lo), y + 5, { c: '#1c2430', w: 2 }); L(r.ci, sx(hi), y - 5, sx(hi), y + 5, { c: '#1c2430', w: 2 });
          const lab = `${k}/${r.n} 的 95% 區間 [${lo.toFixed(2)}, ${hi.toFixed(2)}]`; if (hi > .8) T(r.ci, sx(lo) - 8, y + 4, lab, { a: 'end', fs: 10.5, mono: true, w: 700 }); else T(r.ci, sx(hi) + 8, y + 4, lab, { fs: 10.5, mono: true, w: 700 }); });
        s1.textContent = '陽性只有 3 人時，同一個模型可以「算出」0、0.33、0.67 或 1.00';
        s2.textContent = '所以子群體表看到最差的那組，先看樣本數與信賴區間，再決定是「真的差」還是「資料太少」';
        return tween(600, p => rows.forEach(r => r.ci.setAttribute('opacity', p)), next); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重新抽樣', play, 'primary')), sv.parentNode,
      note('子群體稽核拆得越細，每組人數越少，數字就越會亂跳。陽性 300 人的群體，20 次抽樣都落在真實值附近；只有 3 人時，同一個模型可能看起來很好，也可能看起來很糟。報告子群體指標時要附上樣本數與 95% 信賴區間，太小的組別寫「資料不足，需補樣本」，而不是直接下結論。'),
      src('真實召回率 0.62 與抽樣為模擬；區間用 Wilson 法。講義第 53 頁：65–79 歲男性、非都會區、榮民眷屬共 17 人，3 名陽性找出 2 人，召回率 0.667，區間 [0.208, 0.939]。'));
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
