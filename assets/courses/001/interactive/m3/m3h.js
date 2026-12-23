/* M3 第五輪（2026-12-20）：動畫與圖解補強
   w-flow10（講義 p10）、w-agglo（p26–27）、w-dbgrow（p31）、w-pcaanim（p53）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M3 && window.M3.COL) || ['#0d6b67', '#b45309', '#2b6cb0', '#7c3aed', '#c0392b', '#2f7d4f'];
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
     A. 非監督式的流程差在哪（講義第 10 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-flow10'); if (!box) return;
    const W = 860, H = 470, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 16, X1 = 176, X2 = 516, CW = 330, RH = 62, Y0 = 46;
    T(sv, X1 + CW / 2, 26, '監督式（M2：迴歸、分類）', { a: 'middle', fs: 13, w: 700, c: '#5d6774' });
    T(sv, X2 + CW / 2, 26, '非監督式（M3：分群、降維）', { a: 'middle', fs: 13, w: 700, c: C.accent });
    const rows = [
      ['① 清理與遺失值', ['以訓練集統計量補值', '（避免測試集資訊洩漏）'], ['同樣必做：檢驗值先補值', '單位先統一（mg/dL vs mmol/L）'], false],
      ['② 特徵縮放', ['看模型：樹免縮放', '線性／距離模型建議縮放'], ['必做', '未縮放時面積欄占 99.1% 變異'], true],
      ['③ 切分與驗證', ['必切 Train / Test（如 80/20）', '在測試集算泛化誤差'], ['沒有答案欄可以對', '改換種子／抽子樣本看穩定性'], true],
      ['④ 評估與落地', ['指標明確：RMSE、R²、', 'AUC、F1、校準曲線'], ['指標只供參考', '看各群能否對應不同處置'], true]];
    const G = rows.map((r, i) => {
      const y = Y0 + i * RH, g0 = s('g', null, sv), g1 = s('g', { opacity: 0 }, sv), g2 = s('g', { opacity: 0 }, sv);
      R(g0, X0, y, 150, RH - 10, { f: '#f4f1ea', st: 'none' }); T(g0, X0 + 10, y + 31, r[0], { fs: 13, w: 700 });
      R(g1, X1, y, CW, RH - 10, { f: '#fff' }); T(g1, X1 + 12, y + 21, r[1][0], { fs: 12.5 }); T(g1, X1 + 12, y + 40, r[1][1], { fs: 12, c: 'var(--muted)' });
      R(g2, X2, y, CW, RH - 10, { f: r[3] ? '#fdf1e2' : C.soft, st: r[3] ? C.amber : C.accent, sw: r[3] ? 1.6 : 1 });
      T(g2, X2 + 12, y + 21, r[2][0], { fs: 12.5, w: 700, c: r[3] ? C.amber : C.accent }); T(g2, X2 + 12, y + 40, r[2][1], { fs: 12 });
      return [g1, g2];
    });
    const by = Y0 + 4 * RH + 8, gb = s('g', { opacity: 0 }, sv);
    R(gb, X0, by, W - 2 * X0, 150, { f: '#fbfaf6' });
    T(gb, X0 + 12, by + 22, '指標漂亮，不代表分得對：WDBC 569 例、K = 2', { fs: 13, w: 700 });
    T(gb, X0 + 12, by + 42, '未縮放時 Silhouette 很漂亮，和診斷的一致率反而較低', { fs: 12, c: 'var(--muted)' });
    const bars = [['Silhouette', .70, .34, v => v.toFixed(2)], ['與診斷一致率', .854, .905, v => (v * 100).toFixed(1) + '%']];
    const bx = 300, bw = 420, bh = 16, bEls = [];
    bars.forEach((b, i) => {
      const y0 = by + 58 + i * 46;
      T(gb, bx - 12, y0 + 24, b[0], { a: 'end', fs: 12.5, w: 600 });
      const r1 = R(gb, bx, y0, 0, bh, { f: '#a3abb4', st: 'none', rx: 3 }), r2 = R(gb, bx, y0 + bh + 4, 0, bh, { f: C.accent, st: 'none', rx: 3 });
      const t1 = T(gb, bx + 6, y0 + 13, '', { fs: 11.5 }), t2 = T(gb, bx + 6, y0 + bh + 17, '', { fs: 11.5, w: 700, c: C.accent });
      bEls.push([r1, r2, t1, t2, b]);
    });
    T(gb, bx + bw + 20, by + 82, '灰＝未縮放', { fs: 12, c: '#5d6774' }); T(gb, bx + bw + 20, by + 102, '綠＝Z-Score 後', { fs: 12, c: C.accent, w: 700 });
    const growBars = next => tween(1100, p => { const e = ease(p); bEls.forEach(([r1, r2, t1, t2, b]) => { const w1 = bw * b[1] * e, w2 = bw * b[2] * e; r1.setAttribute('width', w1); r2.setAttribute('width', w2); t1.setAttribute('x', bx + w1 + 6); t2.setAttribute('x', bx + w2 + 6); t1.textContent = b[3](b[1] * e); t2.textContent = b[3](b[2] * e); }); }, next);
    function play() {
      G.forEach(([a, b]) => { a.setAttribute('opacity', 0); b.setAttribute('opacity', 0); }); gb.setAttribute('opacity', 0);
      const steps = [];
      G.forEach(([a, b]) => { steps.push(fade(a, 350), 150, fade(b, 450), 350); });
      steps.push(fade(gb, 400), growBars);
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('四個環節裡只有「清理」照舊，其餘三個都要換做法：縮放變成必做；沒有測試集，改用換起點、抽子樣本看結果穩不穩；最後看各群能不能對應到不同處置，而不是 Silhouette 多高。下方長條就是例子：縮放後 Silhouette 從 0.70 降到 0.34，和診斷的一致率卻從 85.4% 升到 90.5%。'),
      src('數字取自講義第 10 頁（WDBC 乳癌細針抽吸資料，N = 569、30 個特徵）。穩定性檢驗可在下方「用穩定性檢驗取代測試集」自己跑。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 凝聚式分群：一步步合併，樹狀圖同步長高（講義第 26–27 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-agglo'); if (!box || !window.ML) return;
    const PT = [[1, 1], [1.5, 1.5], [5, 5], [5.5, 5.2], [9, 1]], N = ['P1', 'P2', 'P3', 'P4', 'P5'];
    const M = ML.agglomerative(PT, 'average'), CUT = 3;
    const W = 860, H = 340, sv = svgBox(wrap(), W, H), sq = seq();
    const k = 34, sx = v => 40 + v * k, sy = v => 296 - v * k;
    R(sv, 22, 20, 370, 300, { f: '#fff', rx: 0 });
    T(sv, 30, 36, '五個點（歐氏距離、平均連結）', { fs: 12, c: 'var(--muted)' });
    const hullG = s('g', null, sv), linkG = s('g', null, sv), ptG = s('g', null, sv);
    const dots = PT.map((p, i) => { const c = CI(ptG, sx(p[0]), sy(p[1]), 7, { f: '#5d6774' }); const off = [[-12, 20], [10, -8], [-26, -8], [10, -8], [10, -8]][i]; T(ptG, sx(p[0]) + off[0], sy(p[1]) + off[1], N[i], { fs: 12, w: 700 }); return c; });
    /* 樹狀圖 */
    const DX0 = 470, DX1 = 830, maxH = 7.5, dy = v => 290 - v * (250 / maxH);
    [0, 2, 4, 6].forEach(t => { L(sv, DX0 - 6, dy(t), DX1, dy(t), { c: '#eee', w: 1 }); T(sv, DX0 - 12, dy(t) + 4, t, { a: 'end', fs: 11 }); });
    T(sv, DX0 - 34, 30, '合併距離', { fs: 11, c: 'var(--muted)' });
    const order = M[M.length - 1].m, lx = {}; order.forEach((id, i) => lx[id] = DX0 + 30 + i * (DX1 - DX0 - 60) / 4);
    order.forEach(id => T(sv, lx[id], 310, N[id], { a: 'middle', fs: 12, w: 700 }));
    const dG = s('g', null, sv), cutG = s('g', { opacity: 0 }, sv);
    L(cutG, DX0 - 6, dy(CUT), DX1, dy(CUT), { c: C.bad, w: 2, dash: '6 4' }); T(cutG, DX1, dy(CUT) - 7, `切在 ${CUT.toFixed(1)} → 3 群`, { a: 'end', fs: 12, w: 700, c: C.bad });
    const st1 = T(sv, 470, 334, '', { fs: 12.5, w: 700 });
    /* 計算每次合併的位置 */
    const pos = {}; order.forEach(id => pos[id] = { x: lx[id], y: dy(0) });
    const lab = ML.cutTree(5, M, CUT);
    const groupOf = {}; PT.forEach((_, i) => groupOf[i] = [i]);
    function hull(mem, color) {
      const cx = mem.reduce((a, i) => a + PT[i][0], 0) / mem.length, cy = mem.reduce((a, i) => a + PT[i][1], 0) / mem.length;
      const rr = Math.max(...mem.map(i => Math.hypot(PT[i][0] - cx, PT[i][1] - cy))) + .55;
      return s('ellipse', { cx: sx(cx), cy: sy(cy), rx: rr * k, ry: rr * k, fill: color, 'fill-opacity': .08, stroke: color, 'stroke-width': 1.6 }, hullG);
    }
    function play() {
      hullG.innerHTML = ''; linkG.innerHTML = ''; dG.innerHTML = ''; cutG.setAttribute('opacity', 0); dots.forEach(d => d.setAttribute('fill', '#5d6774'));
      const pp = {}; Object.keys(pos).forEach(key => pp[key] = { ...pos[key] });
      const steps = [next => { st1.textContent = '起點：每個點自成一群（5 群）'; next(); }, 700];
      M.forEach((mg, i) => {
        const Y = dy(mg.d);
        steps.push(next => {
          linkG.innerHTML = '';
          const memA = mg.a < 5 ? [mg.a] : M.find(z => z.id === mg.a).m, memB = mg.b < 5 ? [mg.b] : M.find(z => z.id === mg.b).m;
          memA.forEach(a => memB.forEach(b => L(linkG, sx(PT[a][0]), sy(PT[a][1]), sx(PT[b][0]), sy(PT[b][1]), { c: C.amber, w: 1.2, dash: '4 3', op: .8 })));
          st1.textContent = `第 ${i + 1} 步：合併 {${memA.map(j => N[j]).join(',')}} 與 {${memB.map(j => N[j]).join(',')}}，平均距離 ${mg.d.toFixed(3)}`;
          return tween(500, () => {}, next);
        });
        steps.push(next => {
          const A = pp[mg.a], B = pp[mg.b];
          const color = mg.d <= CUT ? COL[lab[mg.m[0]] % COL.length] : '#8a929c';
          const e = mg.d <= CUT ? hull(mg.m, color) : s('g', null, hullG); e.setAttribute('opacity', 0);
          if (mg.d <= CUT) mg.m.forEach(j => dots[j].setAttribute('fill', color));
          const p = P(dG, `M${A.x},${A.y} V${Y} H${B.x} V${B.y}`, { c: color, w: 2.4 });
          p.setAttribute('pathLength', 1); p.setAttribute('stroke-dasharray', 1); p.setAttribute('stroke-dashoffset', 1);
          const tx = T(dG, (A.x + B.x) / 2, Y - 6, mg.d.toFixed(2), { a: 'middle', fs: 11, w: 600, op: 0 });
          pp[mg.id] = { x: (A.x + B.x) / 2, y: Y };
          return tween(900, q => { const e2 = ease(q); p.setAttribute('stroke-dashoffset', 1 - e2); e.setAttribute('opacity', e2); tx.setAttribute('opacity', e2); }, next);
        }, 650);
      });
      steps.push(next => { linkG.innerHTML = ''; st1.textContent = `第 2 步（${M[1].d.toFixed(2)}）到第 3 步（${M[2].d.toFixed(2)}）跳了 ${(M[2].d / M[1].d).toFixed(1)} 倍：切在這之前`; return tween(500, q => cutG.setAttribute('opacity', q), next); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note(`左圖每合併一次，右邊樹狀圖就長出一根「門」，門的高度＝這次合併的距離。前兩步都在 1 以內（近的點先湊對），第 3 步突然跳到 ${M[2].d.toFixed(2)}、第 4 步 ${M[3].d.toFixed(2)}——把不像的群硬湊在一起時，高度就會突然變大。在跳躍前橫切一刀，就得到 {P1,P2}、{P3,P4}、{P5} 三群。`),
      src(`座標與講義第 26–27 頁相同；群間距離用平均連結（兩群所有點對距離的平均）。最後一步 = (8.000 + 7.517 + 5.657 + 5.467) ÷ 4 = ${M[3].d.toFixed(2)}。`));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. DBSCAN 怎麼長出群：核心點 → 往外擴張 → 剩下的是雜訊（講義第 31 頁）
     ========================================================================== */
  (function () {
    const root = $('#w-dbgrow'); if (!root || !window.ML) return;
    let ds = 'lec', stop = null; const host = h('div');
    root.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, U.seg([['lec', '講義第 31 頁（132 筆）'], ['prac', '練習資料（137 筆）']], () => ds, v => ds = v, () => build())), host);
    function build() {
    if (stop) stop(); host.innerHTML = ''; const box = host;
    const r = U.rng(61); let X = [];
    [[2.8, 7, .55, 45], [7.2, 7.2, .5, 40], [5, 2.6, .7, 40]].forEach(([x, y, sd, n]) => { for (let i = 0; i < n; i++) X.push([x + sd * U.randn(r), y + sd * U.randn(r)]); });
    for (let i = 0; i < 12; i++) X.push([.5 + r() * 9, .5 + r() * 9]);
    if (ds === 'lec') X = window.M3.DB31;
    const EPS = .7, MP = 5, n = X.length, e2 = EPS * EPS;
    const nb = X.map(p => X.map((q, j) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 <= e2 ? j : -1).filter(j => j >= 0));
    const core = nb.map(a => a.length >= MP);
    /* 自己做 BFS 以記錄擴張的「波次」 */
    const lab = new Array(n).fill(-1), wave = new Array(n).fill(-1), waves = []; let c = 0;
    for (let i = 0; i < n; i++) {
      if (!core[i] || lab[i] >= 0) continue;
      lab[i] = c; wave[i] = 0; let front = [i]; const W0 = [[i]]; let w = 0;
      while (front.length) { const nf = []; front.forEach(p => { if (!core[p]) return; nb[p].forEach(q => { if (lab[q] < 0) { lab[q] = c; wave[q] = w + 1; nf.push(q); } }); }); w++; if (nf.length) W0.push(nf); front = nf; }
      waves.push(W0); c++;
    }
    const type = X.map((_, i) => core[i] ? 'core' : lab[i] >= 0 ? 'border' : 'noise');
    const cnt = { core: type.filter(t => t === 'core').length, border: type.filter(t => t === 'border').length, noise: type.filter(t => t === 'noise').length };
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const k = 34, sx = v => 30 + v * k, sy = v => 360 - v * k;
    R(sv, 30, 20, 340, 340, { f: '#fff', rx: 0 });
    const ringG = s('g', null, sv), ptG = s('g', null, sv);
    const dots = X.map(p => CI(ptG, sx(p[0]), sy(p[1]), 3.6, { f: '#c9ced4' }));
    const RX = 410;
    const st1 = T(sv, RX, 44, '', { fs: 14, w: 700 }), st2 = T(sv, RX, 68, '', { fs: 12.5 }), st3 = T(sv, RX, 90, '', { fs: 12.5, c: 'var(--muted)' });
    const kp = [['核心點', 'core', C.ink], ['邊界點', 'border', '#5d6774'], ['雜訊點', 'noise', C.bad], ['群數', 'k', C.accent]];
    const kv = {}; kp.forEach(([lb, key, col], i) => { const x = RX + i * 108; R(sv, x, 116, 98, 58, { f: '#fbfaf6' }); T(sv, x + 10, 136, lb, { fs: 12, c: 'var(--muted)' }); kv[key] = T(sv, x + 10, 162, '0', { fs: 20, w: 700, c: col }); });
    T(sv, RX, 210, `參數：eps = ${EPS}、min_samples = ${MP}（含自己）`, { fs: 12.5, mono: true });
    const lg = s('g', null, sv);
    CI(lg, RX + 8, 240, 5, { f: COL[0], st: C.ink, sw: 1.4 }); T(lg, RX + 20, 244, '核心點：半徑內 ≥ 5 點，可以往外擴張', { fs: 12 });
    CI(lg, RX + 8, 264, 3.6, { f: COL[0], op: .5 }); T(lg, RX + 20, 268, '邊界點：被核心點收編，但自己不再擴張', { fs: 12 });
    CI(lg, RX + 8, 288, 3.6, { f: '#fff', st: C.bad, sw: 1.6 }); T(lg, RX + 20, 292, '雜訊點：兩者皆非，不屬於任何群', { fs: 12 });
    T(sv, RX, 330, '虛線圈＝核心點的 eps 鄰域；群會順著重疊的圈一路長出去。', { fs: 12, c: 'var(--muted)' });
    const setK = (key, v) => kv[key].textContent = v;
    function play() {
      ringG.innerHTML = ''; dots.forEach(d => { d.setAttribute('fill', '#c9ced4'); d.setAttribute('r', 3.6); d.setAttribute('stroke', 'none'); d.setAttribute('opacity', 1); }); ['core', 'border', 'noise', 'k'].forEach(key => setK(key, 0));
      const steps = [next => { st1.textContent = '① 先數鄰居：誰是核心點？'; st2.textContent = '每個點畫半徑 eps 的圈，圈內 ≥ 5 點就是核心點'; st3.textContent = '還沒有任何群'; next(); }, 400,
        next => tween(1300, p => { const m = Math.round(ease(p) * n); let cc = 0; for (let i = 0; i < m; i++) if (core[i]) { cc++; dots[i].setAttribute('stroke', C.ink); dots[i].setAttribute('stroke-width', 1.4); dots[i].setAttribute('r', 4.6); } setK('core', cc); }, next), 500];
      waves.forEach((W0, ci) => {
        steps.push(next => { st1.textContent = `② 從一個核心點出發，長出第 ${ci + 1} 群`; st2.textContent = '鄰域裡的點加入；其中的核心點再往外擴'; st3.textContent = '邊界點加入，但不再往外擴'; setK('k', ci + 1); next(); });
        W0.forEach(layer => {
          steps.push(next => {
            const rings = layer.filter(i => core[i]).map(i => CI(ringG, sx(X[i][0]), sy(X[i][1]), EPS * k, { f: COL[ci], st: COL[ci], sw: 1, dash: '3 3', op: 0 }));
            rings.forEach(rg => rg.setAttribute('fill-opacity', .05));
            layer.forEach(i => { dots[i].setAttribute('fill', COL[ci]); if (!core[i]) dots[i].setAttribute('opacity', .5); });
            const bc = X.reduce((a, _, i) => a + (lab[i] >= 0 && !core[i] && dots[i].getAttribute('fill') !== '#c9ced4' ? 1 : 0), 0); setK('border', bc);
            return tween(260, p => rings.forEach(rg => rg.setAttribute('opacity', p * .9)), next);
          }, 90);
        });
        steps.push(next => { ringG.querySelectorAll('circle').forEach(rg => rg.setAttribute('opacity', .18)); next(); }, 300);
      });
      steps.push(next => {
        st1.textContent = '③ 剩下沒被收編的點＝雜訊'; st2.textContent = `${cnt.noise} 個點既不夠密、也不在任何核心點的圈內`; st3.textContent = '不必事先指定群數：密度夠的地方自己長成群';
        X.forEach((_, i) => { if (type[i] === 'noise') { dots[i].setAttribute('fill', '#fff'); dots[i].setAttribute('stroke', C.bad); dots[i].setAttribute('stroke-width', 1.6); } });
        return tween(700, p => setK('noise', Math.round(p * cnt.noise)), next);
      });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note(`DBSCAN 只看兩件事：圈多大（eps）、圈裡要幾個點（min_samples）。核心點會把圈內的點拉進來，拉進來的核心點再往外拉；邊界點只被拉進來，不再往外拉。都沒被拉到的就是雜訊。本例 ${n} 個點分出 ${c} 群：核心 ${cnt.core}、邊界 ${cnt.border}、雜訊 ${cnt.noise} 點${ds === 'lec' ? '，和講義第 31 頁相同' : ''}。`),
      src(ds === 'lec' ? '講義第 31 頁的同一份 132 筆模擬資料。想看 eps 怎麼改變結果，到上方「調 eps 與 min_samples」拖動看看（那裡用的是第 33 頁的資料）。' : '與上方「調 eps 與 min_samples」的練習資料相同，數字和講義不同。'));
    stop = () => sq.run([]);
    onVisible(sv, play);
    }
    build();
  })();

  /* ==========================================================================
     D. PCA 三步驟：置中 → 找主成分方向 → 投影到 PC1（講義第 53 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-pcaanim'); if (!box) return;
    /* 講義第 53–54 頁的 8 個點，特徵值與方向即時計算 */
    const RAW = [[2.5, 2.4], [.5, .7], [2.2, 2.9], [1.9, 2.2], [3.1, 3.0], [2.3, 2.7], [2.0, 1.6], [1.0, 1.1]];
    const MU = [0, 1].map(j => RAW.reduce((a, p) => a + p[j], 0) / 8), D = RAW.map(p => [p[0] - MU[0], p[1] - MU[1]]);
    const cxx = D.reduce((a, p) => a + p[0] * p[0], 0) / 7, cyy = D.reduce((a, p) => a + p[1] * p[1], 0) / 7, cxy = D.reduce((a, p) => a + p[0] * p[1], 0) / 7;
    const th0 = .5 * Math.atan2(2 * cxy, cxx - cyy), u0 = [Math.cos(th0), Math.sin(th0)];
    const mid = (cxx + cyy) / 2, rad = Math.hypot((cxx - cyy) / 2, cxy), L1 = mid + rad, L2 = mid - rad;
    const sc1 = D.map(p => p[0] * u0[0] + p[1] * u0[1]);
    const ang = Math.atan2(u0[1], u0[0]);
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const OX = 210, OY = 215, k = 60;
    const px = (x, y) => [OX + x * k, OY - y * k];
    R(sv, 20, 20, 390, 340, { f: '#fff', rx: 0 });
    L(sv, 30, OY, 400, OY, { c: '#d7d2c7', w: 1 }); L(sv, OX, 30, OX, 350, { c: '#d7d2c7', w: 1 });
    T(sv, 396, OY + 16, '特徵 1 →', { a: 'end', fs: 11, c: 'var(--muted)' }); T(sv, OX + 6, 40, '特徵 2 ↑', { fs: 11, c: 'var(--muted)' });
    const axG = s('g', null, sv), prG = s('g', null, sv), ptG = s('g', null, sv);
    const muDot = CI(sv, 0, 0, 5, { f: 'none', st: C.amber, sw: 2, op: 0 });
    const pc1 = L(axG, OX, OY, OX, OY, { c: C.bad, w: 2.6 }), pc2 = L(axG, OX, OY, OX, OY, { c: C.good, w: 2.2 });
    const pc1t = T(axG, 0, 0, 'PC1', { fs: 12, w: 700, c: C.bad, op: 0 }), pc2t = T(axG, 0, 0, 'PC2', { fs: 12, w: 700, c: C.good, op: 0 });
    const dots = RAW.map(p => { const q = px(p[0], p[1]); return CI(ptG, q[0], q[1], 6, { f: C.blue, op: .85 }); });
    /* 右側：步驟與一維結果 */
    const RX = 440;
    const stepT = [['① 原始資料', '兩個特徵高度相關，點呈斜向分布'], ['② 置中、找主成分方向', 'PC1＝投影後變異最大的方向；PC2 與它垂直'], ['③ 投影到 PC1', '每個點沿垂線落到 PC1 上，二維變一維']];
    const stG = stepT.map((t, i) => { const g = s('g', { opacity: .3 }, sv); R(g, RX, 24 + i * 58, 400, 50, { f: '#fbfaf6' }); T(g, RX + 12, 45 + i * 58, t[0], { fs: 13.5, w: 700 }); T(g, RX + 12, 65 + i * 58, t[1], { fs: 12 }); return g; });
    const oneD = s('g', { opacity: 0 }, sv), ly = 230, lx0 = RX + 20, lx1 = RX + 380, lsc = v => (lx0 + lx1) / 2 + v * 80;
    L(oneD, lx0, ly, lx1, ly, { c: C.bad, w: 2 }); [-2, -1, 0, 1, 2].forEach(t => { L(oneD, lsc(t), ly - 4, lsc(t), ly + 4, { c: C.bad, w: 1 }); T(oneD, lsc(t), ly + 18, t, { a: 'middle', fs: 11 }); });
    T(oneD, lx1, ly - 12, 'PC1 分數 →', { a: 'end', fs: 11, c: C.bad });
    sc1.forEach(v => CI(oneD, lsc(v), ly, 5, { f: C.blue, op: .85 }));
    const varG = s('g', { opacity: 0 }, sv), vy = 278, vw = 380;
    T(varG, RX + 10, vy, `λ₁ = ${L1.toFixed(3)}　λ₂ = ${L2.toFixed(3)}`, { fs: 12.5, mono: true });
    const b1 = R(varG, RX + 10, vy + 12, 0, 18, { f: C.bad, st: 'none', rx: 3 }), b2 = R(varG, RX + 10, vy + 12, 0, 18, { f: C.good, st: 'none', rx: 3 });
    const vt = T(varG, RX + 10, vy + 50, '', { fs: 12.5, w: 700 });
    const share = L1 / (L1 + L2);
    const setPts = f => RAW.forEach((p, i) => { const q = f(i); const z = px(q[0], q[1]); dots[i].setAttribute('cx', z[0]); dots[i].setAttribute('cy', z[1]); });
    function play() {
      prG.innerHTML = ''; [pc1, pc2].forEach(l => { l.setAttribute('x2', OX); l.setAttribute('y2', OY); }); [pc1t, pc2t].forEach(t => t.setAttribute('opacity', 0));
      oneD.setAttribute('opacity', 0); varG.setAttribute('opacity', 0); stG.forEach(g => g.setAttribute('opacity', .3)); setPts(i => RAW[i]);
      const m = px(MU[0], MU[1]); muDot.setAttribute('cx', m[0]); muDot.setAttribute('cy', m[1]); muDot.setAttribute('opacity', 0);
      sq.run([
        next => { stG[0].setAttribute('opacity', 1); return tween(600, p => muDot.setAttribute('opacity', p), next); }, 700,
        next => { stG[1].setAttribute('opacity', 1); return tween(1000, p => { const e = ease(p); setPts(i => [RAW[i][0] - MU[0] * e, RAW[i][1] - MU[1] * e]); const q = px(MU[0] * (1 - e), MU[1] * (1 - e)); muDot.setAttribute('cx', q[0]); muDot.setAttribute('cy', q[1]); }, next); }, 300,
        next => tween(1300, p => { const e = ease(p), a = lerp(0, ang, e), ln = 2.3 * Math.min(1, p * 1.6);
          const e1 = px(ln * Math.cos(a), ln * Math.sin(a)), e2p = px(1 * Math.cos(a + Math.PI / 2), 1 * Math.sin(a + Math.PI / 2));
          pc1.setAttribute('x1', OX - (e1[0] - OX)); pc1.setAttribute('y1', OY - (e1[1] - OY)); pc1.setAttribute('x2', e1[0]); pc1.setAttribute('y2', e1[1]);
          pc2.setAttribute('x1', OX - (e2p[0] - OX) * e); pc2.setAttribute('y1', OY - (e2p[1] - OY) * e); pc2.setAttribute('x2', OX + (e2p[0] - OX) * e); pc2.setAttribute('y2', OY + (e2p[1] - OY) * e);
          pc1t.setAttribute('x', e1[0] + 6); pc1t.setAttribute('y', e1[1] - 4); pc1t.setAttribute('opacity', e);
          pc2t.setAttribute('x', e2p[0] + 4); pc2t.setAttribute('y', e2p[1] - 2); pc2t.setAttribute('opacity', e); }, next), 500,
        next => { stG[2].setAttribute('opacity', 1);
          const lines = D.map(p => { const z = px(p[0], p[1]); return L(prG, z[0], z[1], z[0], z[1], { c: C.amber, w: 1.2, dash: '3 2' }); });
          return tween(1200, p => { const e = ease(p); setPts(i => { const q = [sc1[i] * u0[0], sc1[i] * u0[1]]; return [lerp(D[i][0], q[0], e), lerp(D[i][1], q[1], e)]; });
            D.forEach((pp, i) => { const q = px(sc1[i] * u0[0], sc1[i] * u0[1]); lines[i].setAttribute('x2', lerp(+lines[i].getAttribute('x1'), q[0], e)); lines[i].setAttribute('y2', lerp(+lines[i].getAttribute('y1'), q[1], e)); }); }, next); }, 300,
        next => tween(600, p => oneD.setAttribute('opacity', p), next), 200,
        next => { varG.setAttribute('opacity', 1); return tween(1000, p => { const e = ease(p); b1.setAttribute('width', vw * share * e); b2.setAttribute('x', RX + 10 + vw * share * e); b2.setAttribute('width', vw * (1 - share) * e); vt.textContent = `PC1 保留 ${(share * 100 * e).toFixed(1)}% 變異，PC2 只剩 ${((1 - share) * 100 * e).toFixed(1)}%`; }, next); }
      ]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('PCA 沒有刪掉任何欄位，而是「換一組座標軸」：先把資料搬到原點（置中），再把軸轉到資料最分散的方向（PC1），最後只留 PC1。這 8 個點投影後仍保留 95.9% 的變異——但保留多少變異不等於後續分群或預測一定一樣好，還是要回頭檢查。'),
      src('8 個點與講義第 53–54 頁相同，λ₁ = 1.361、λ₂ = 0.058 由瀏覽器即時計算。想自己轉軸找最大變異，回上方「自己轉座標軸」。'));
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
