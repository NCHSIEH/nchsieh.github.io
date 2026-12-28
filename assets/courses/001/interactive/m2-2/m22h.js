/* M2-2 第五輪（2026-12-20）：動畫與圖解補強
   w-rocbuild（講義 p35）、w-smote（p54）、w-treedrop（p62–63）、w-svm（p95）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox } = U;
  const C = U.C;
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, opacity: o.op ?? null, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}${o.mono ? ';font-family:var(--mono)' : ''}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: Math.max(0, w), height: Math.max(0, hh), rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null, opacity: o.op ?? null }, sv);
  const CI = (sv, cx, cy, r, o = {}) => s('circle', { cx, cy, r, fill: o.f || C.accent, stroke: o.st || 'none', 'stroke-width': o.sw || 1, opacity: o.op ?? null }, sv);
  const P = (sv, d, o = {}) => s('path', { d, fill: o.f || 'none', stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null, opacity: o.op ?? null }, sv);
  function arrow(sv, id, color) { const d = s('defs', null, sv); const m = s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d); s('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }, m); return `url(#${id})`; }
  const wrap = () => h('div', { class: 'mxh-sv' });
  const btn = (t, f, cls) => { const b = h('button', { class: 'btn sm' + (cls ? ' ' + cls : '') }, t); b.onclick = f; return b; };
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) { let a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function randn(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  function tween(dur, f, done) {
    if (RM) { f(1); if (done) done(); return { stop() {} }; }
    let st = null, id = 0, alive = true;
    const step = t => { if (!alive) return; if (st == null) st = t; const p = Math.min(1, (t - st) / dur); f(p); if (p < 1) id = requestAnimationFrame(step); else if (done) done(); };
    id = requestAnimationFrame(step); return { stop() { alive = false; cancelAnimationFrame(id); } };
  }
  function onVisible(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: .35 });
    io.observe(el);
  }
  document.head.append(h('style', null, '.mxh-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.mxh-sv svg.chart{min-width:680px}}'));

  const slider = U.slider;

  /* ==========================================================================
     A. 第 06 節　ROC 曲線是怎麼一格一格畫出來的（講義第 35 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-rocbuild'); if (!box) return;
    const r = rng(3535), D = [];
    for (let i = 0; i < 30; i++) { const y = i < 9 ? 1 : 0; D.push({ y, p: clamp(y ? .62 + .18 * randn(r) : .36 + .17 * randn(r), .02, .98) }); }
    D.sort((a, b) => b.p - a.p);
    const P0 = D.filter(d => d.y).length, N0 = D.length - P0;
    let k = 0, anim = null; const out = h('div');
    const W = 840, H = 360; const sv = svgBox(wrap(), W, H);
    // 左：排序清單（兩欄 15 列）
    T(sv, 20, 20, '依模型分數由高到低排序（紅＝真的再入院）', { fs: 12.5, w: 700 });
    const cell = (i) => [20 + Math.floor(i / 15) * 170, 34 + (i % 15) * 21];
    const rows = D.map((d, i) => { const [x, y] = cell(i); const g = s('g', null, sv); const rc = R(g, x, y, 160, 19, { f: '#fff', st: C.line, rx: 4 }); CI(g, x + 12, y + 9.5, 5, { f: d.y ? C.bad : C.gray }); T(g, x + 24, y + 14, `#${String(i + 1).padStart(2, '0')}　分數 ${d.p.toFixed(2)}`, { fs: 11.5, mono: true }); return rc; });
    // 右：ROC
    const ox = 380, oy = 330, S = 260, X = v => ox + v * S, Yv = v => oy - v * S;
    R(sv, ox, oy - S, S, S, { f: '#fff', st: C.line, rx: 0 });
    L(sv, X(0), Yv(0), X(1), Yv(1), { c: C.gray, w: 1, dash: '4 4' });
    [0, .5, 1].forEach(v => { T(sv, X(v), oy + 14, v, { a: 'middle', fs: 11, c: 'var(--muted)' }); T(sv, ox - 6, Yv(v) + 4, v, { a: 'end', fs: 11, c: 'var(--muted)' }); });
    T(sv, X(.5), oy + 28, 'FPR（被誤報的比例）', { a: 'middle', fs: 11.5, c: 'var(--muted)' }); T(sv, ox, Yv(1) - 8, 'TPR / Recall（抓到的比例）', { fs: 11.5, c: 'var(--muted)' });
    const area = s('path', { d: '', fill: 'rgba(13,107,103,.12)', stroke: 'none' }, sv);
    const path = P(sv, '', { c: C.accent, w: 2.5 });
    const dot = CI(sv, X(0), Yv(0), 6, { f: C.bad, st: '#fff', sw: 2 });
    const info = T(sv, ox + S + 12, 60, '', { fs: 12.5, w: 700 }); const info2 = T(sv, ox + S + 12, 82, '', { fs: 12 }); const info3 = T(sv, ox + S + 12, 102, '', { fs: 12 });
    const aucT = T(sv, ox + S + 12, 150, '', { fs: 14, w: 700, c: C.accent });
    const thr = L(sv, 0, 0, 0, 0, { c: C.ink, w: 2.5 });
    // 預算 AUC（成對比較）
    let pairs = 0, good = 0; D.forEach(a => D.forEach(b => { if (a.y && !b.y) { pairs++; good += a.p > b.p ? 1 : a.p === b.p ? .5 : 0; } }));
    const AUC = good / pairs;
    function render() {
      let tp = 0, fp = 0; const pts = [[0, 0]];
      D.slice(0, k).forEach(d => { if (d.y) tp++; else fp++; pts.push([fp / N0, tp / P0]); });
      const dP = pts.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ',' + Yv(q[1]).toFixed(1)).join('');
      path.setAttribute('d', dP); area.setAttribute('d', dP + `L${X(pts[pts.length - 1][0])},${Yv(0)}Z`);
      const last = pts[pts.length - 1]; dot.setAttribute('cx', X(last[0])); dot.setAttribute('cy', Yv(last[1]));
      rows.forEach((rc, i) => rc.setAttribute('fill', i < k ? (D[i].y ? 'var(--bad-soft)' : '#eef3fa') : '#fff'));
      const [cx0, cy0] = k === 0 ? [cell(0)[0], 33] : [cell(k - 1)[0], cell(k - 1)[1] + 20];
      thr.setAttribute('x1', cx0 - 4); thr.setAttribute('x2', cx0 + 164); thr.setAttribute('y1', cy0); thr.setAttribute('y2', cy0);
      const cut = k === 0 ? '> 最高分' : k >= 30 ? '≤ 最低分' : `≥ ${D[k - 1].p.toFixed(2)}`;
      info.textContent = `門檻 ${cut}：前 ${k} 人判「會」`;
      info2.textContent = `抓到 ${tp} / ${P0} 位 → TPR ${(tp / P0).toFixed(2)}`;
      info3.textContent = `誤報 ${fp} / ${N0} 位 → FPR ${(fp / N0).toFixed(2)}`;
      aucT.textContent = k >= 30 ? `AUC ＝ ${AUC.toFixed(3)}` : '';
    }
    const sl = slider('門檻往下移幾位', 0, 30, 1, () => k, v => { if (anim) anim.stop(); k = v; }, render);
    const play = () => { if (anim) anim.stop(); k = 0; render(); anim = { stop() { clearInterval(iv); } }; const iv = setInterval(() => { k++; render(); const inp = sl.querySelector('input'), val = sl.querySelector('.val'); if (inp) inp.value = k; if (val) val.textContent = k; if (k >= 30) clearInterval(iv); }, RM ? 1 : 330); };
    out.append(h('div', { class: 'row', style: { gap: '12px', flexWrap: 'wrap' } }, btn('▶ 門檻從高往低掃', play, 'primary'), sl), sv.parentNode);
    out.append(note(`門檻每往下移一位，就多判一個人「會再入院」：他真的會 → 曲線往上走一格（1/${P0}）；他其實不會 → 往右走一格（1/${N0}）。整條曲線就是所有門檻一次畫完。AUC ＝ 隨機挑一位真陽性與一位真陰性，模型把陽性排在前面的機率；這組資料是 ${AUC.toFixed(3)}。`));
    out.append(src('30 位模擬病人（9 位陽性，固定亂數種子）；AUC 以全部陽性×陰性配對即時計算。'));
    box.append(out); render(); onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 第 07 節　SMOTE 在做什麼：在少數類之間內插（講義第 54 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-smote'); if (!box) return;
    const r = rng(5454), MAJ = [], MIN = [];
    for (let i = 0; i < 70; i++) MAJ.push([clamp(.42 + .2 * randn(r), .02, .98), clamp(.45 + .2 * randn(r), .02, .98)]);
    [[.72, .74], [.8, .66], [.68, .84], [.86, .8], [.76, .9], [.62, .7], [.9, .62], [.55, .88]].forEach(p => MIN.push(p));
    let anim = null; const out = h('div');
    const W = 840, H = 320; const sv = svgBox(wrap(), W, H);
    const X = v => 30 + v * 430, Yv = v => 300 - v * 280;
    R(sv, 30, 20, 430, 280, { f: '#fff', st: C.line, rx: 0 });
    MAJ.forEach(p => CI(sv, X(p[0]), Yv(p[1]), 4, { f: C.blue, op: .55 }));
    const tri = (g, x, y, sz, fill, stroke) => s('polygon', { points: `${x},${y - sz} ${x - sz * .9},${y + sz * .7} ${x + sz * .9},${y + sz * .7}`, fill, stroke: stroke || 'none', 'stroke-width': 1.6 }, g);
    MIN.forEach(p => tri(sv, X(p[0]), Yv(p[1]), 7, C.bad));
    const lay = s('g', null, sv), synG = s('g', null, sv);
    T(sv, 30, 14, '特徵 2 ↑　／　特徵 1 →', { fs: 11, c: 'var(--muted)' });
    const lg = s('g', null, sv); CI(lg, 490, 40, 4, { f: C.blue, op: .6 }); T(lg, 500, 44, `多數類（不會再入院）${MAJ.length} 筆`, { fs: 12 });
    tri(lg, 490, 64, 6, C.bad); T(lg, 500, 68, `少數類（會再入院）${MIN.length} 筆`, { fs: 12 });
    tri(lg, 490, 88, 6, '#fff', C.bad); T(lg, 500, 92, 'SMOTE 合成的樣本', { fs: 12 });
    const st1 = T(sv, 490, 130, '', { fs: 13, w: 700 }), st2 = T(sv, 490, 154, '', { fs: 12 }), st3 = T(sv, 490, 176, '', { fs: 12 }), cnt = T(sv, 490, 220, '', { fs: 14, w: 700, c: C.bad });
    const nn = (i, k) => MIN.map((q, j) => [j, Math.hypot(q[0] - MIN[i][0], q[1] - MIN[i][1])]).filter(d => d[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, k).map(d => d[0]);
    let syn = [];
    function one(idx, done) {
      const i = idx % MIN.length, ns = nn(i, 3), j = ns[Math.floor(r() * 3)], lam = .15 + r() * .7, a = MIN[i], b = MIN[j];
      const sp = [a[0] + lam * (b[0] - a[0]), a[1] + lam * (b[1] - a[1])];
      lay.innerHTML = '';
      CI(lay, X(a[0]), Yv(a[1]), 13, { f: 'none', st: C.bad, sw: 2 });
      ns.forEach(q => L(lay, X(a[0]), Yv(a[1]), X(MIN[q][0]), Yv(MIN[q][1]), { c: C.bad, w: 1, dash: '3 3', op: .6 }));
      const seg2 = L(lay, X(a[0]), Yv(a[1]), X(a[0]), Yv(a[1]), { c: C.bad, w: 2.2 });
      st1.textContent = `① 選一個少數類樣本`; st2.textContent = `② 找它最近的 3 個少數類鄰居，隨機挑一個`; st3.textContent = `③ 在兩點連線上取 λ = ${lam.toFixed(2)} 的位置`;
      anim = tween(RM ? 1 : 900, p => { seg2.setAttribute('x2', X(a[0] + (b[0] - a[0]) * p * lam)); seg2.setAttribute('y2', Yv(a[1] + (b[1] - a[1]) * p * lam)); }, () => { syn.push(sp); tri(synG, X(sp[0]), Yv(sp[1]), 6, '#fff', C.bad); cnt.textContent = `少數類：${MIN.length} 真實 ＋ ${syn.length} 合成`; done && done(); });
    }
    const play = () => { if (anim) anim.stop(); syn = []; synG.innerHTML = ''; let k = 0; const nxt = () => { if (k >= 16) { lay.innerHTML = ''; st1.textContent = '完成：少數類從 8 筆變 24 筆'; st2.textContent = '合成點全落在真實樣本之間的連線上'; st3.textContent = '——沒有創造新資訊，只是「填空」'; return; } one(k++, () => setTimeout(nxt, RM ? 0 : 250)); }; nxt(); };
    out.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 合成 16 個樣本', play, 'primary')), sv.parentNode);
    out.append(note('SMOTE 不是複製，也不是憑空創造——它只在已知的少數類樣本之間「內插」。所以：① 只能在訓練集（交叉驗證的訓練折）內做，否則合成點會帶著測試資訊；② 少數類若混在多數類中間，連線會穿過多數類區域，合成出錯誤的樣本；③ 評估一定要用沒做過 SMOTE 的原始測試集。講義第 54 頁的例子：A（78 歲、9 天）往 B（70 歲、7 天）走 40%，得到 74.8 歲、8.2 天——這位病人並不存在。性別、診斷這類欄位不能取中間值，要改用 SMOTE-NC 或先編碼。'));
    out.append(src('示意資料（固定亂數種子）；k = 3、λ 在 0.15–0.85 之間隨機。AI Studio：SMOTE Upsampling（放在 Cross Validation 的訓練端）。'));
    box.append(out); onVisible(sv, play);
  })();

  /* ==========================================================================
     C. 第 08 節　一位病人怎麼走過一棵樹（講義第 62–63 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-treedrop'); if (!box) return;
    const N = {
      root: { x: 420, y: 40, t: '年齡 ≥ 65？', s: '100 人，30 位再入院（30%）' },
      L: { x: 210, y: 130, t: '共病數 ≥ 2？', s: '50 人，8 位（16%）' },
      R: { x: 630, y: 130, t: '出院去向＝護理之家？', s: '50 人，22 位（44%）' },
      LL: { x: 100, y: 235, t: '低風險 8%', s: 'n = 26（2 位）', leaf: C.good }, LR: { x: 320, y: 235, t: '中風險 25%', s: 'n = 24（6 位）', leaf: C.amber },
      RL: { x: 520, y: 235, t: '中風險 33%', s: 'n = 27（9 位）', leaf: C.amber }, RR: { x: 740, y: 235, t: '高風險 57%', s: 'n = 23（13 位）', leaf: C.bad }
    };
    const E = [['root', 'L', '否'], ['root', 'R', '是'], ['L', 'LL', '否'], ['L', 'LR', '是'], ['R', 'RL', '否'], ['R', 'RR', '是']];
    let age = 72, com = 1, dest = 'home', anim = null; const out = h('div');
    const W = 840, H = 300; const sv = svgBox(wrap(), W, H);
    const eEl = {};
    E.forEach(([a, b, l]) => { const A2 = N[a], B2 = N[b]; eEl[a + b] = L(sv, A2.x, A2.y + 24, B2.x, B2.y - 24, { c: C.gray, w: 2 }); T(sv, (A2.x + B2.x) / 2 + (B2.x > A2.x ? 16 : -16), (A2.y + B2.y) / 2 - 1, l, { a: B2.x > A2.x ? 'start' : 'end', fs: 12, c: 'var(--muted)', w: 700 }); });
    const nEl = {};
    Object.entries(N).forEach(([k, n]) => { const w = n.leaf ? 150 : 200; nEl[k] = R(sv, n.x - w / 2, n.y - 24, w, 48, { f: n.leaf ? '#fff' : '#fff', st: n.leaf || C.accent, sw: 1.6, rx: 10 }); T(sv, n.x, n.y - 3, n.t, { a: 'middle', fs: 13, w: 700, c: n.leaf || C.accent }); T(sv, n.x, n.y + 15, n.s, { a: 'middle', fs: 11, c: 'var(--muted)' }); });
    const ball = s('g', { opacity: 0 }, sv); CI(ball, 0, 0, 11, { f: C.blue, st: '#fff', sw: 2 }); T(ball, 0, 4, '人', { a: 'middle', fs: 10.5, w: 700, c: '#fff' });
    const cap = h('div', { class: 'note', style: { minHeight: '44px', marginTop: '6px' } });
    function route() { const p = ['root']; if (age >= 65) { p.push('R'); p.push(dest === 'nh' ? 'RR' : 'RL'); } else { p.push('L'); p.push(com >= 2 ? 'LR' : 'LL'); } return p; }
    function play() {
      if (anim) anim.stop(); const p = route();
      Object.values(nEl).forEach(r2 => r2.setAttribute('stroke-width', 1.6)); Object.values(eEl).forEach(l => { l.setAttribute('stroke', C.gray); l.setAttribute('stroke-width', 2); });
      ball.setAttribute('opacity', 1);
      const Q = ['root', 'L', 'R'], ask = { root: `年齡 ${age} 歲 ${age >= 65 ? '≥' : '<'} 65 → ${age >= 65 ? '是' : '否'}`, L: `共病數 ${com} ${com >= 2 ? '≥' : '<'} 2 → ${com >= 2 ? '是' : '否'}`, R: `出院去向：${dest === 'nh' ? '護理之家 → 是' : '返家 → 否'}` };
      cap.innerHTML = ''; void Q;
      anim = tween(RM ? 1 : 3600, q => {
        const f = q * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), t2 = f - i, A2 = N[p[i]], B2 = N[p[i + 1]];
        const x = lerp(A2.x, B2.x, ease(t2)), y = lerp(A2.y, B2.y, ease(t2)) - 27; ball.setAttribute('transform', `translate(${x},${y})`);
        for (let j = 0; j <= i; j++) { const e = eEl[p[j] + p[j + 1]]; if (j < i || t2 > .05) { e.setAttribute('stroke', C.blue); e.setAttribute('stroke-width', 4); } }
        nEl[p[Math.min(p.length - 1, Math.round(f))]].setAttribute('stroke-width', 3.5);
        cap.innerHTML = ''; cap.append(h('b', null, '路徑：'), p.slice(0, Math.min(p.length - 1, Math.floor(f)) + 1).filter(k => ask[k]).map(k => ask[k]).join('　→　') || '從根節點開始問第一個問題');
      }, () => { const leaf = N[p[2]]; cap.innerHTML = ''; cap.append(h('b', null, `結果：${leaf.t}　`), `這片葉子 ${leaf.s}。` + (p[2] === 'RR' ? '23 人的 57%：95% 信賴區間約 37–74%，人數少時區間很寬，報告要把人數一起寫。' : '同一片葉子的人都拿到同一個風險——樹給的是「這群人過去的比例」。')); });
    }
    const ageS = slider('年齡', 40, 95, 1, () => age, v => age = v, () => {}, v => v + ' 歲');
    const comS = slider('共病數', 0, 6, 1, () => com, v => com = v, () => {}, v => v + ' 種');
    const dS = seg([['home', '返家'], ['nh', '護理之家']], () => dest, v => dest = v, () => {});
    const preset = (a, c, d) => () => { age = a; com = c; dest = d; [[ageS, a], [comS, c]].forEach(([el, v]) => { const i = el.querySelector('input'), t = el.querySelector('.val'); i.value = v; t.textContent = el === ageS ? v + ' 歲' : v + ' 種'; }); dS.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', (k === 1) === (d === 'nh'))); play(); };
    out.append(h('div', { class: 'row', style: { gap: '12px', flexWrap: 'wrap' } }, ageS, comS, h('span', null, '出院去向 ', dS), btn('▶ 放進樹裡', play, 'primary')),
      h('div', { class: 'row', style: { gap: '8px', margin: '6px 0' } }, h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, '試試三位病人：'), btn('58 歲、共病 3 種', preset(58, 3, 'home')), btn('72 歲、返家', preset(72, 1, 'home')), btn('80 歲、去護理之家', preset(80, 2, 'nh'))),
      sv.parentNode, cap);
    out.append(note('決策樹的預測就是「一路回答是／否，落到哪片葉子」。注意 58 歲那位：他的共病數很多，卻因為第一刀先看年齡，走到左邊後只問共病數——樹的每一條路徑問的問題不一樣，這也是它容易解釋的原因。'));
    out.append(src('樹的結構與人數取自講義第 62 頁（教學示意數字）。'));
    box.append(out); onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 第 12 節　SVM：在所有分得開的直線裡，找間隔最寬的那條（講義第 95 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-svm'); if (!box) return;
    const r = rng(9595), A2 = [], B2 = [];
    for (let i = 0; i < 18; i++) A2.push([clamp(.3 + .11 * randn(r), .04, .96), clamp(.62 + .11 * randn(r), .04, .96)]);
    for (let i = 0; i < 18; i++) B2.push([clamp(.68 + .11 * randn(r), .04, .96), clamp(.36 + .11 * randn(r), .04, .96)]);
    // 對每個方向 θ（法向量），計算兩類投影的間隙
    function gapAt(th) { const n = [Math.cos(th), Math.sin(th)], pa = A2.map(p => p[0] * n[0] + p[1] * n[1]), pb = B2.map(p => p[0] * n[0] + p[1] * n[1]);
      const g1 = Math.min(...pb) - Math.max(...pa), g2 = Math.min(...pa) - Math.max(...pb);
      if (g1 >= g2) return { g: g1, n, c: (Math.min(...pb) + Math.max(...pa)) / 2, sa: pa.indexOf(Math.max(...pa)), sb: pb.indexOf(Math.min(...pb)) };
      return { g: g2, n: [-n[0], -n[1]], c: -(Math.min(...pa) + Math.max(...pb)) / 2, sa: pa.indexOf(Math.min(...pa)), sb: pb.indexOf(Math.max(...pb)) }; }
    const TH = []; for (let i = 0; i <= 180; i++) TH.push(-Math.PI / 2 + i / 180 * Math.PI);
    const GAPS = TH.map(gapAt); let bi = 0; GAPS.forEach((g, i) => { if (g.g > GAPS[bi].g) bi = i; });
    let anim = null; const out = h('div');
    const W = 840, H = 320; const sv = svgBox(wrap(), W, H);
    const X = v => 30 + v * 380, Yv = v => 300 - v * 280;
    const defs = s('defs', null, sv); const cl = s('clipPath', { id: 'svm-clip' }, defs); s('rect', { x: 30, y: 20, width: 380, height: 280 }, cl);
    R(sv, 30, 20, 380, 280, { f: '#fff', st: C.line, rx: 0 });
    const G = s('g', { 'clip-path': 'url(#svm-clip)' }, sv);
    const band = s('polygon', { points: '', fill: 'rgba(13,107,103,.12)' }, G);
    const m1 = L(G, 0, 0, 0, 0, { c: C.accent, w: 1.2, dash: '5 4' }), m2 = L(G, 0, 0, 0, 0, { c: C.accent, w: 1.2, dash: '5 4' }), ln = L(G, 0, 0, 0, 0, { c: C.ink, w: 2.5 });
    const dA = A2.map(p => CI(sv, X(p[0]), Yv(p[1]), 5, { f: C.blue })), dB = B2.map(p => CI(sv, X(p[0]), Yv(p[1]), 5, { f: C.amber }));
    // 右：間隔 vs 角度
    const gx = 450, gy = 270, gw = 360, gh = 200, gmax = Math.max(...GAPS.map(g => g.g)), gmin = Math.min(0, ...GAPS.map(g => g.g));
    const GX = i => gx + i / 180 * gw, GY = v => gy - (v - gmin) / (gmax - gmin) * gh;
    R(sv, gx, gy - gh, gw, gh, { f: '#fff', st: C.line, rx: 0 }); L(sv, gx, GY(0), gx + gw, GY(0), { c: C.gray, w: 1, dash: '3 3' });
    T(sv, gx, gy - gh - 10, '每個方向能撐出的最寬間隔（負值＝分不開）', { fs: 12, w: 700 }); T(sv, gx + gw / 2, gy + 18, '直線的方向（旋轉 180°）', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
    const gp = P(sv, '', { c: C.accent, w: 2 }), gd = CI(sv, 0, 0, 5, { f: C.bad });
    const lab = T(sv, gx, gy + 40, '', { fs: 13, w: 700 });
    function draw(i, showAll) {
      const g = GAPS[i], n = g.n, d = [-n[1], n[0]], c = g.c, half = Math.max(0, g.g / 2);
      const pt = off => [n[0] * (c + off), n[1] * (c + off)];
      const lineAt = (el, off) => { const p0 = pt(off); el.setAttribute('x1', X(p0[0] - d[0] * 2)); el.setAttribute('y1', Yv(p0[1] - d[1] * 2)); el.setAttribute('x2', X(p0[0] + d[0] * 2)); el.setAttribute('y2', Yv(p0[1] + d[1] * 2)); };
      lineAt(ln, 0); lineAt(m1, -half); lineAt(m2, half);
      const pa = pt(-half), pb = pt(half); band.setAttribute('points', [[pa, -2], [pa, 2], [pb, 2], [pb, -2]].map(([p0, s2]) => `${X(p0[0] + d[0] * s2)},${Yv(p0[1] + d[1] * s2)}`).join(' '));
      band.setAttribute('fill', g.g > 0 ? 'rgba(13,107,103,.12)' : 'rgba(192,57,43,.10)');
      dA.forEach((e, k) => e.setAttribute('stroke', k === g.sa && g.g > 0 ? C.ink : 'none')); dB.forEach((e, k) => e.setAttribute('stroke', k === g.sb && g.g > 0 ? C.ink : 'none'));
      dA.forEach((e, k) => e.setAttribute('stroke-width', 3)); dB.forEach(e => e.setAttribute('stroke-width', 3));
      const upto = showAll ? 180 : i; gp.setAttribute('d', GAPS.slice(0, upto + 1).map((q, j) => (j ? 'L' : 'M') + GX(j).toFixed(1) + ',' + GY(q.g).toFixed(1)).join(''));
      gd.setAttribute('cx', GX(i)); gd.setAttribute('cy', GY(g.g));
      lab.textContent = g.g > 0 ? `這個方向：間隔寬 ${g.g.toFixed(3)}` + (i === bi ? '　★ 最寬，就是 SVM 的答案' : '') : '這個方向：兩類分不開';
    }
    const play = () => { if (anim) anim.stop(); anim = tween(RM ? 1 : 5200, p => { const i = Math.round(p * 180); draw(p >= 1 ? bi : i, p >= 1); }); };
    out.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 旋轉直線，找最寬的間隔', play, 'primary'), btn('直接看答案', () => { if (anim) anim.stop(); draw(bi, true); })), sv.parentNode);
    out.append(note('能把兩類分開的直線有無限多條。SVM 挑的是「離兩邊最近的點都盡量遠」的那一條：綠色帶子就是間隔，黑框的點是撐住帶子的支援向量（Support Vectors）——只有它們決定答案，其他點移動不影響結果。資料分不開時，參數 C 決定容忍多少點跑進帶子裡；彎曲邊界則用 kernel。'));
    out.append(src('36 筆模擬資料（固定亂數種子）；對 181 個方向逐一計算兩類投影的最大間隙（硬間隔），即時繪出。'));
    box.append(out); draw(0, false); onVisible(sv, play);
  })();
  /* 深層連結：講義上的連結帶 #w-xxx，等所有互動框畫完後再捲到該框的標題，並短暫標示 */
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
