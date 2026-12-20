/* M5 第五輪（2026-12-20）：動畫與圖解補強
   w-backprop（講義 p12、14）、w-ebianim（p28）、w-dropout（p30）、w-ae（p57）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M5 && window.M5.COL) || ['#0d6b67', '#b45309', '#2b6cb0', '#7c3aed', '#c0392b', '#2f7d4f'];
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
     A. 反向傳播：誤差怎麼一層層往回傳（講義第 12、14 頁同一個網路）
     ========================================================================== */
  (function () {
    const box = $('#w-backprop'); if (!box) return;
    const X = [.8, 1.2, .5], LR = .5;
    const W1 = [[.5, -.3, .8], [.2, .6, -.4]], B1 = [.1, -.2], W2 = [1.2, -.7], B2 = .3;
    const sig = z => 1 / (1 + Math.exp(-z)), relu = z => Math.max(0, z);
    function fwd(W1, B1, W2, B2) { const z1 = W1.map((w, j) => w[0] * X[0] + w[1] * X[1] + w[2] * X[2] + B1[j]), h1 = z1.map(relu); const z2 = W2[0] * h1[0] + W2[1] * h1[1] + B2, p = sig(z2); return { z1, h1, z2, p, L: -Math.log(p) }; }
    const F = fwd(W1, B1, W2, B2), dz2 = F.p - 1;
    const gW2 = F.h1.map(h => dz2 * h), gB2 = dz2;
    const dh = W2.map(w => dz2 * w), dz1 = dh.map((d, j) => F.z1[j] > 0 ? d : 0);
    const gW1 = dz1.map(d => X.map(x => d * x)), gB1 = dz1;
    const nW1 = W1.map((w, j) => w.map((v, i) => v - LR * gW1[j][i])), nB1 = B1.map((b, j) => b - LR * gB1[j]), nW2 = W2.map((w, j) => w - LR * gW2[j]), nB2 = B2 - LR * gB2;
    const F2 = fwd(nW1, nB1, nW2, nB2);
    const W = 860, H = 400, sv = svgBox(wrap(), W, H), sq = seq();
    const IN = [[70, 90], [70, 180], [70, 270]], HID = [[250, 130], [250, 240]], OUT = [430, 185], LOSS = [538, 185];
    const NM = ['年齡', '住院天數', '共病數'];
    const e1 = [], e2 = [];
    HID.forEach((hp, j) => IN.forEach((ip, i) => e1.push({ j, i, el: L(sv, ip[0] + 22, ip[1], hp[0] - 22, hp[1], { c: '#c9ced4', w: 1.6 }) })));
    HID.forEach((hp, j) => e2.push({ j, el: L(sv, hp[0] + 22, hp[1], OUT[0] - 24, OUT[1], { c: '#c9ced4', w: 1.6 }) }));
    const eL = L(sv, OUT[0] + 24, OUT[1], LOSS[0] - 40, LOSS[1], { c: '#c9ced4', w: 1.6 });
    const node = (p, r, t, sub) => { const c = CI(sv, p[0], p[1], r, { f: '#fff', st: '#5d6774', sw: 1.6 }); const v = T(sv, p[0], p[1] + 5, '', { a: 'middle', fs: 13, w: 700, mono: true }); T(sv, p[0], p[1] - r - 8, t, { a: 'middle', fs: 11.5, c: 'var(--muted)' }); return { c, v }; };
    const nIn = IN.map((p, i) => node(p, 22, NM[i])), nH = HID.map((p, j) => node(p, 22, 'h' + (j + 1) + '（ReLU）')), nO = node(OUT, 24, '輸出（Sigmoid）');
    R(sv, LOSS[0] - 40, LOSS[1] - 26, 92, 52, { f: '#fbfaf6', st: C.bad, sw: 1.5 }); T(sv, LOSS[0] + 6, LOSS[1] - 34, '損失 L（y = 1）', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
    const lossT = T(sv, LOSS[0] + 6, LOSS[1] + 6, '', { a: 'middle', fs: 15, w: 700, mono: true, c: C.bad });
    const pulseG = s('g', null, sv);
    /* 右側：梯度表 */
    const TX = 606; T(sv, TX, 26, '權重　原值 → 梯度 → 新值', { fs: 12, w: 700 });
    const rowsW = [['w(h1→出)', W2[0], gW2[0], nW2[0]], ['w(h2→出)', W2[1], gW2[1], nW2[1]], ['w(年齡→h1)', W1[0][0], gW1[0][0], nW1[0][0]], ['w(天數→h1)', W1[0][1], gW1[0][1], nW1[0][1]], ['w(共病→h1)', W1[0][2], gW1[0][2], nW1[0][2]], ['w(年齡→h2)', W1[1][0], gW1[1][0], nW1[1][0]], ['w(天數→h2)', W1[1][1], gW1[1][1], nW1[1][1]], ['w(共病→h2)', W1[1][2], gW1[1][2], nW1[1][2]]];
    const rT = rowsW.map((r, i) => { const y = 50 + i * 24; T(sv, TX, y, r[0], { fs: 11.5 }); return [T(sv, TX + 96, y, '', { fs: 11.5, mono: true }), T(sv, TX + 146, y, '', { fs: 11.5, mono: true, c: C.amber, w: 700 }), T(sv, TX + 196, y, '', { fs: 11.5, mono: true, c: C.accent, w: 700 })]; });
    const st1 = T(sv, 30, 350, '', { fs: 14, w: 700 }), st2 = T(sv, 30, 374, '', { fs: 12.5 }), st3 = T(sv, 30, 394, '', { fs: 12, c: 'var(--muted)' });
    function pulse(x1, y1, x2, y2, col, dur) { const c = CI(pulseG, x1, y1, 5, { f: col }); return tween(dur, p => { const e = ease(p); c.setAttribute('cx', lerp(x1, x2, e)); c.setAttribute('cy', lerp(y1, y2, e)); if (p >= 1) c.remove(); }); }
    const multi = (arr, col, dur) => next => { arr.forEach(([a, b], k) => { const t = pulse(a[0], a[1], b[0], b[1], col, dur); }); return tween(dur, () => {}, next); };
    const gw = g => Math.min(5, 1.2 + Math.abs(g) * 7);
    function reset() {
      pulseG.innerHTML = ''; nIn.forEach((n, i) => { n.v.textContent = X[i]; n.c.setAttribute('stroke', '#5d6774'); }); [...nH, nO].forEach(n => { n.v.textContent = ''; n.c.setAttribute('fill', '#fff'); n.c.setAttribute('stroke', '#5d6774'); });
      [...e1, ...e2].forEach(e => { e.el.setAttribute('stroke', '#c9ced4'); e.el.setAttribute('stroke-width', 1.6); }); eL.setAttribute('stroke', '#c9ced4'); lossT.textContent = '';
      rT.forEach((r, i) => { r[0].textContent = rowsW[i][1].toFixed(2); r[1].textContent = ''; r[2].textContent = ''; });
    }
    function play() {
      reset();
      sq.run([
        next => { st1.textContent = '① 前向傳播：由左往右算出預測'; st2.textContent = '每個神經元：加權求和 → 激活函數'; st3.textContent = '數字同講義第 12 頁'; next(); }, 400,
        multi(e1.map(e => [[IN[e.i][0] + 22, IN[e.i][1]], [HID[e.j][0] - 22, HID[e.j][1]]]), C.accent, 700),
        next => { nH.forEach((n, j) => { n.v.textContent = F.h1[j].toFixed(2); n.c.setAttribute('fill', C.soft); }); e1.forEach(e => e.el.setAttribute('stroke', C.accent)); next(); }, 300,
        multi(e2.map(e => [[HID[e.j][0] + 22, HID[e.j][1]], [OUT[0] - 24, OUT[1]]]), C.accent, 600),
        next => { nO.v.textContent = F.p.toFixed(3); nO.c.setAttribute('fill', C.soft); e2.forEach(e => e.el.setAttribute('stroke', C.accent)); next(); }, 300,
        multi([[[OUT[0] + 24, OUT[1]], [LOSS[0] - 40, LOSS[1]]]], C.bad, 450),
        next => { lossT.textContent = F.L.toFixed(3); eL.setAttribute('stroke', C.bad); st2.textContent = `預測 ${(F.p * 100).toFixed(1)}%，答案是「會再入院」→ 損失 −ln(${F.p.toFixed(3)}) = ${F.L.toFixed(3)}`; next(); }, 900,
        next => { st1.textContent = '② 反向傳播：誤差由右往左傳'; st2.textContent = `輸出端的誤差訊號 = 預測 − 答案 = ${dz2.toFixed(3)}`; st3.textContent = '連鎖律：每經過一個權重，就乘上那條線的數值'; next(); }, 300,
        multi([[[LOSS[0] - 40, LOSS[1]], [OUT[0] + 24, OUT[1]]]], C.amber, 450),
        next => { nO.c.setAttribute('stroke', C.amber); e2.forEach((e, j) => { e.el.setAttribute('stroke', C.amber); e.el.setAttribute('stroke-width', gw(gW2[j])); }); rT[0][1].textContent = gW2[0].toFixed(3); rT[1][1].textContent = gW2[1].toFixed(3); next(); }, 300,
        multi(e2.map(e => [[OUT[0] - 24, OUT[1]], [HID[e.j][0] + 22, HID[e.j][1]]]), C.amber, 600),
        next => { nH.forEach(n => n.c.setAttribute('stroke', C.amber)); e1.forEach(e => { e.el.setAttribute('stroke', C.amber); e.el.setAttribute('stroke-width', gw(gW1[e.j][e.i])); }); for (let k = 0; k < 6; k++) rT[2 + k][1].textContent = gW1[Math.floor(k / 3)][k % 3].toFixed(3);
          st3.textContent = `例：h1 收到 ${dz2.toFixed(3)} × 1.2 = ${dz1[0].toFixed(3)}；h2 收到 ${dz2.toFixed(3)} × (−0.7) = ${dz1[1].toFixed(3)}`; next(); }, 900,
        next => { st1.textContent = `③ 梯度下降：每個權重 −= 學習率 ${LR} × 梯度`; st2.textContent = '梯度為負 → 權重變大；梯度為正 → 權重變小'; st3.textContent = '線越粗＝梯度越大＝這次調得越多';
          return tween(700, p => rT.forEach((r, i) => { r[2].textContent = lerp(rowsW[i][1], rowsW[i][3], p).toFixed(2); }), next); }, 600,
        next => { nO.v.textContent = F2.p.toFixed(3); lossT.textContent = F2.L.toFixed(3);
          st1.textContent = '④ 用新權重再算一次'; st2.textContent = `預測 ${(F.p * 100).toFixed(1)}% → ${(F2.p * 100).toFixed(1)}%，損失 ${F.L.toFixed(3)} → ${F2.L.toFixed(3)}`; st3.textContent = '這就是一次訓練迭代；實際訓練要重複成千上萬次'; next(); }
      ]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note(`前向傳播算出預測與損失；反向傳播從損失出發，用連鎖律把「該往哪邊調、調多少」一路傳回每一條權重；梯度下降再照著調。只做一次更新，再入院機率就從 ${(F.p * 100).toFixed(1)}% 升到 ${(F2.p * 100).toFixed(1)}%，損失從 ${F.L.toFixed(3)} 降到 ${F2.L.toFixed(3)}。`),
      src(`網路、權重與輸入同講義第 12 頁；學習率 ${LR}（示意，為了讓一步的變化看得出來）。輸出層用 Sigmoid ＋ 交叉熵，所以輸出端的誤差訊號剛好是「預測 − 答案」。`));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. Epoch、Batch、Iteration：資料一批批送進網路（講義第 28 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-ebianim'); if (!box) return;
    const N = 1000, EP = 3;
    const W = 860, H = 360, sv = svgBox(wrap(), W, H), sq = seq();
    T(sv, 24, 24, '訓練集 1,000 筆（每一格 = 10 筆）', { fs: 12.5, w: 700 });
    const cells = []; for (let i = 0; i < 100; i++) cells.push(R(sv, 24 + (i % 25) * 15, 34 + Math.floor(i / 25) * 15, 12, 12, { f: '#c9ced4', st: 'none', rx: 2 }));
    R(sv, 440, 40, 120, 64, { f: C.soft, st: C.accent, sw: 1.5 }); T(sv, 500, 66, '神經網路', { a: 'middle', fs: 13, w: 700, c: C.accent }); T(sv, 500, 88, '前向＋反向', { a: 'middle', fs: 11.5 });
    const kp = [['batch_size', 'bs'], ['Iteration（更新次數）', 'it'], ['Epoch', 'ep']], kv = {};
    kp.forEach(([lb, k], i) => { const x = 590 + i * 90; R(sv, x, 34, 84, 70, { f: '#fbfaf6' }); T(sv, x + 8, 52, lb.split('（')[0], { fs: 11, c: 'var(--muted)' }); kv[k] = T(sv, x + 8, 86, '0', { fs: 22, w: 700, c: k === 'it' ? C.amber : C.ink }); });
    /* 損失曲線 */
    const cx0 = 60, cx1 = 820, cy0 = 150, cy1 = 320; R(sv, cx0, cy0, cx1 - cx0, cy1 - cy0, { f: '#fff', rx: 0 });
    T(sv, cx0, cy0 - 8, '訓練損失（每更新一次記一點）', { fs: 12, w: 700 }); T(sv, cx1, cy1 + 18, 'Iteration →', { a: 'end', fs: 11.5, c: 'var(--muted)' });
    const lossG = s('g', null, sv), epG = s('g', null, sv);
    const st = T(sv, 24, 352, '', { fs: 12.5 });
    const COLB = [C.accent, C.blue, C.amber, '#7c3aed', C.good, '#c0392b', '#0e7490', '#a16207', '#9333ea', '#15803d'];
    let BS = 100;
    function play() {
      lossG.innerHTML = ''; epG.innerHTML = ''; const nb = N / BS, per = BS / 10, total = nb * EP, r = U.rng(BS);
      kv.bs.textContent = BS; kv.it.textContent = 0; kv.ep.textContent = 0; cells.forEach(c => c.setAttribute('fill', '#c9ced4'));
      const sx = i => cx0 + 10 + (i / Math.max(1, total)) * (cx1 - cx0 - 20), sy = v => cy1 - 10 - (v / 1.2) * (cy1 - cy0 - 20);
      let it = 0, prev = null; const steps = [];
      for (let e = 0; e < EP; e++) {
        steps.push(next => { const ord = [...Array(100).keys()].sort(() => r() - .5); cells.forEach((c, k) => { c._b = Math.floor(ord.indexOf(k) / per); c.setAttribute('fill', '#c9ced4'); c.setAttribute('opacity', 1); });
          st.textContent = `第 ${e + 1} 個 Epoch 開始：先洗牌，切成 ${nb} 批，每批 ${BS} 筆`; return tween(350, () => {}, next); });
        for (let b = 0; b < nb; b++) steps.push(next => {
          cells.forEach(c => { if (c._b === b) c.setAttribute('fill', COLB[b % 10]); });
          it++; kv.it.textContent = it;
          const base = .15 + .95 * Math.exp(-it * 3 / total), noise = (r() - .5) * .9 / Math.sqrt(BS / 10), v = Math.max(.05, base + noise * .35);
          const x = sx(it), y = sy(v); if (prev) L(lossG, prev[0], prev[1], x, y, { c: C.amber, w: 1.4, op: .8 }); CI(lossG, x, y, 2.4, { f: C.amber }); prev = [x, y];
          return tween(nb > 20 ? 60 : nb > 4 ? 260 : 600, p => cells.forEach(c => { if (c._b === b) c.setAttribute('opacity', 1 - .65 * p); }), next);
        });
        steps.push(next => { kv.ep.textContent = e + 1; const x = sx(it); L(epG, x, cy0 + 4, x, cy1 - 4, { c: C.accent, w: 1, dash: '4 3' }); T(epG, x - 4, cy0 + 16, `Epoch ${e + 1}`, { a: 'end', fs: 11, w: 700, c: C.accent });
          st.textContent = `全部 ${N} 筆都看過一次 → Epoch ${e + 1} 完成（本 Epoch 更新 ${nb} 次）`; return tween(500, () => {}, next); });
      }
      steps.push(next => { st.textContent = `${EP} 個 Epoch × 每個 ${nb} 次 = ${total} 次權重更新。batch 越小，更新越多、曲線越抖`; next(); });
      sq.run(steps);
    }
    const seg3 = [50, 100, 250, 1000].map(v => btn(`batch = ${v}`, () => { BS = v; seg3.forEach(b => b.classList.toggle('primary', b === bt[v])); play(); }));
    const bt = { 50: seg3[0], 100: seg3[1], 250: seg3[2], 1000: seg3[3] }; seg3[1].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, ...seg3), sv.parentNode,
      note('每送進一批（batch）就做一次前向＋反向、更新一次權重，這叫一個 Iteration；整個訓練集都送過一次，才算一個 Epoch。同樣 3 個 Epoch，batch = 100 更新 30 次，batch = 1,000 只更新 3 次，batch = 50 則更新 60 次但曲線抖得最厲害。'),
      src('1,000 筆、batch 100 的設定同講義第 28 頁；損失曲線為示意，用來呈現更新次數與雜訊的差別。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. Dropout：訓練時隨機關燈，預測時全開（講義第 30 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-dropout'); if (!box) return;
    const LAY = [4, 6, 6, 1], W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const lx = [70, 230, 390, 540], pos = LAY.map((n, l) => Array.from({ length: n }, (_, i) => [lx[l], 190 + (i - (n - 1) / 2) * 50]));
    const edges = [];
    for (let l = 0; l < 3; l++) pos[l].forEach((a, i) => pos[l + 1].forEach((b, j) => edges.push({ l, i, j, el: L(sv, a[0] + 14, a[1], b[0] - 14, b[1], { c: '#b8c0c8', w: 1 }) })));
    const nodes = pos.map((ps, l) => ps.map(p => ({ c: CI(sv, p[0], p[1], 14, { f: l === 0 ? '#eef2f5' : l === 3 ? C.soft : '#fff', st: '#5d6774', sw: 1.5 }), x: T(sv, p[0], p[1] + 5, '', { a: 'middle', fs: 15, w: 700, c: C.bad }) })));
    ['輸入', '隱藏層 1', '隱藏層 2', '輸出'].forEach((t, l) => T(sv, lx[l], 26, t, { a: 'middle', fs: 12, c: 'var(--muted)' }));
    const RX = 600;
    const st1 = T(sv, RX, 60, '', { fs: 14, w: 700 }), st2 = T(sv, RX, 86, '', { fs: 12.5 }), st3 = T(sv, RX, 108, '', { fs: 12.5 }), st4 = T(sv, RX, 130, '', { fs: 12, c: 'var(--muted)' });
    const hist = s('g', null, sv); T(sv, RX, 170, '每個神經元被關掉的次數', { fs: 12, w: 700 });
    const cnt = []; for (let k = 0; k < 12; k++) { const x = RX + k * 20; R(hist, x, 180, 16, 120, { f: '#f4f1ea', st: 'none', rx: 2 }); cnt.push(R(hist, x, 300, 16, 0, { f: C.bad, st: 'none', rx: 2, op: .75 })); T(hist, x + 8, 316, (k < 6 ? 'a' : 'b') + (k % 6 + 1), { a: 'middle', fs: 9.5, c: 'var(--muted)' }); }
    let P = .5;
    function setDrop(off) {
      edges.forEach(e => { const dead = (e.l === 0 && off[1][e.j]) || (e.l === 1 && (off[1][e.i] || off[2][e.j])) || (e.l === 2 && off[2][e.i]); e.el.setAttribute('opacity', dead ? .06 : 1); e.el.setAttribute('stroke', dead ? '#b8c0c8' : C.accent); });
      [1, 2].forEach(l => nodes[l].forEach((n, i) => { n.c.setAttribute('fill', off[l][i] ? '#e5e7eb' : '#fff'); n.c.setAttribute('stroke', off[l][i] ? '#c9ced4' : '#5d6774'); n.x.textContent = off[l][i] ? '×' : ''; }));
    }
    function play() {
      const r = U.rng(30 + Math.round(P * 10)), counts = new Array(12).fill(0), K = 8; cnt.forEach(c => { c.setAttribute('y', 300); c.setAttribute('height', 0); });
      const steps = [next => { setDrop([[], new Array(6).fill(false), new Array(6).fill(false)]); st1.textContent = `訓練時：每次更新隨機關掉 ${Math.round(P * 100)}% 的神經元`; st2.textContent = ''; st3.textContent = ''; st4.textContent = ''; next(); }, 500];
      for (let k = 0; k < K; k++) steps.push(next => {
        const off = [[], [], []]; [1, 2].forEach(l => { off[l] = Array.from({ length: 6 }, () => r() < P); if (off[l].every(Boolean)) off[l][Math.floor(r() * 6)] = false; });
        setDrop(off); [1, 2].forEach(l => off[l].forEach((o, i) => { if (o) counts[(l - 1) * 6 + i]++; }));
        cnt.forEach((c, i) => { const hh = counts[i] / K * 120; c.setAttribute('y', 300 - hh); c.setAttribute('height', hh); });
        const n1 = off[1].filter(Boolean).length, n2 = off[2].filter(Boolean).length;
        st2.textContent = `第 ${k + 1} 次更新：關掉 ${n1 + n2} 個（第 1 層 ${n1}、第 2 層 ${n2}）`; st3.textContent = '每次是一個不同的「子網路」在學';
        st4.textContent = '沒有哪個神經元能一直被依賴'; return tween(650, () => {}, next);
      }, 250);
      steps.push(next => { setDrop([[], new Array(6).fill(false), new Array(6).fill(false)]); st1.textContent = '預測時：全部神經元都打開';
        st2.textContent = `訓練時的輸出已先放大 1 ÷ ${(1 - P).toFixed(1)} 倍補償`; st3.textContent = '所以預測時不必再調整（inverted dropout）'; st4.textContent = '效果像把很多子網路的預測平均起來'; next(); });
      sq.run(steps);
    }
    const bp = [.2, .5].map(v => btn(`丟棄率 ${v}`, () => { P = v; bp.forEach((b, i) => b.classList.toggle('primary', [.2, .5][i] === v)); play(); }));
    bp[1].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, ...bp), sv.parentNode,
      note('Dropout 每次更新都隨機關掉一部分隱藏神經元，所以網路不能把答案押在少數幾個神經元上，只好讓每個神經元都學到有用的東西。右邊長條是 8 次更新中各神經元被關掉的次數，大致平均。預測時全部打開——不是隨機的，同一筆資料每次結果都一樣。'),
      src('常用丟棄率 0.2–0.5（講義第 30 頁）。主流框架用 inverted dropout：訓練時把留下來的輸出放大 1/(1−p)，預測時不必再縮放。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 自編碼器：重建誤差抓出「沒見過」的樣態（講義第 57 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-ae'); if (!box) return;
    const D = 16, base = i => .5 + .32 * Math.sin(i / (D - 1) * Math.PI * 2 - .6);
    const r0 = U.rng(57);
    const normX = Array.from({ length: D }, (_, i) => base(i) + (r0() - .5) * .08), normR = normX.map((v, i) => base(i) + (v - base(i)) * .55 + (r0() - .5) * .03);
    const anX = normX.map((v, i) => i >= 9 && i <= 11 ? v + [.32, .42, .28][i - 9] : v), anR = anX.map((v, i) => base(i) + (r0() - .5) * .05);
    const err = (a, b) => Math.sqrt(a.reduce((s0, v, i) => s0 + (v - b[i]) ** 2, 0) / D);
    const eN = err(normX, normR), eA = err(anX, anR);
    const pop = Array.from({ length: 200 }, () => Math.max(.005, eN * (.55 + .9 * r0()) + (r0() - .5) * .01)), THR = [...pop].sort((a, b) => a - b)[Math.floor(.99 * pop.length)];
    const W = 860, H = 420, sv = svgBox(wrap(), W, H), sq = seq();
    /* 沙漏 */
    const LAY = [[60, 16, '輸入 50 維'], [150, 10, '20 維'], [240, 4, '瓶頸 5 維'], [330, 10, '20 維'], [420, 16, '重建 50 維']];
    LAY.forEach(([x, n, t], k) => { const hh = n * 9; R(sv, x - 16, 110 - hh / 2, 32, hh, { f: k === 2 ? '#fdf1e2' : C.soft, st: k === 2 ? C.amber : C.accent }); T(sv, x, 110 + 16 * 9 / 2 + 18, t, { a: 'middle', fs: 11.5, c: 'var(--muted)' });
      if (k < 4) { const [x2, n2] = LAY[k + 1]; P(sv, `M${x + 16},${110 - hh / 2} L${x2 - 16},${110 - n2 * 4.5} M${x + 16},${110 + hh / 2} L${x2 - 16},${110 + n2 * 4.5}`, { c: '#c9ced4', w: 1 }); } });
    T(sv, 150, 24, '編碼器（壓縮）', { a: 'middle', fs: 12, w: 700, c: C.accent }); T(sv, 375, 24, '解碼器（還原）', { a: 'middle', fs: 12, w: 700, c: C.accent });
    const dot = CI(sv, 60, 110, 7, { f: C.blue, op: 0 });
    /* 訊號圖：原始 vs 重建 */
    const PX = 500, PW = 330, PY = 40, PH = 150, px = i => PX + 10 + i * (PW - 20) / (D - 1), py = v => PY + PH - 10 - v * (PH - 20);
    R(sv, PX, PY, PW, PH, { f: '#fff', rx: 0 }); const ttl = T(sv, PX, PY - 10, '', { fs: 12.5, w: 700 });
    const gapG = s('g', null, sv), pX = P(sv, '', { c: C.blue, w: 2.2 }), pR = P(sv, '', { c: C.amber, w: 2.2, dash: '5 3' });
    T(sv, PX + 8, PY + PH + 16, '— 原始', { fs: 11.5, c: C.blue, w: 700 }); T(sv, PX + 70, PY + PH + 16, '- - 重建', { fs: 11.5, c: C.amber, w: 700 }); const errT = T(sv, PX + PW, PY + PH + 16, '', { a: 'end', fs: 12, w: 700, mono: true });
    const path = a => a.map((v, i) => `${i ? 'L' : 'M'}${px(i)},${py(v)}`).join('');
    /* 誤差分布 */
    const HX = 60, HW = 770, HY = 250, HH = 120, maxE = Math.max(eA * 1.15, THR * 1.6), hx = v => HX + Math.sqrt(v / maxE) * HW;
    T(sv, HX, HY - 10, '200 筆正常資料的重建誤差分布（橫軸為平方根刻度）', { fs: 12.5, w: 700 }); L(sv, HX, HY + HH, HX + HW, HY + HH, { c: '#8a929c', w: 1 });
    const bins = new Array(30).fill(0); pop.forEach(v => bins[Math.min(29, Math.floor(Math.sqrt(v / maxE) * 30))]++); const mb = Math.max(...bins);
    const histG = s('g', { opacity: 0 }, sv); bins.forEach((c, k) => { const hh = c / mb * (HH - 10); R(histG, HX + k * HW / 30 + 1, HY + HH - hh, HW / 30 - 2, hh, { f: '#a3abb4', st: 'none', rx: 1 }); });
    const thrG = s('g', { opacity: 0 }, sv); L(thrG, hx(THR), HY, hx(THR), HY + HH, { c: C.bad, w: 2, dash: '5 4' }); T(thrG, hx(THR) + 6, HY + 14, `門檻（第 99 百分位）${THR.toFixed(3)}`, { fs: 11.5, w: 700, c: C.bad });
    const mN = s('g', { opacity: 0 }, sv); CI(mN, hx(eN), HY + HH - 6, 7, { f: C.blue, st: '#fff', sw: 1.5 }); T(mN, hx(eN), HY + HH + 18, '正常病人', { a: 'middle', fs: 11.5, w: 700, c: C.blue });
    const mA = s('g', { opacity: 0 }, sv); CI(mA, hx(eA), HY + HH - 6, 8, { f: C.bad, st: '#fff', sw: 1.5 }); T(mA, hx(eA), HY + HH + 18, '異常 → 待覆核', { a: 'middle', fs: 11.5, w: 700, c: C.bad });
    const st = T(sv, 24, 412, '', { fs: 12.5 });
    function show(x, rr, title, e, col, next) { ttl.textContent = title; pX.setAttribute('d', path(x)); errT.textContent = `重建誤差 ${e.toFixed(3)}`; errT.setAttribute('style', `font-size:12px;font-weight:700;font-family:var(--mono);fill:${col}`);
      gapG.innerHTML = ''; return tween(700, p => { pR.setAttribute('d', path(rr.map((v, i) => lerp(.5, v, p)))); if (p >= 1) x.forEach((v, i) => { if (Math.abs(v - rr[i]) > .12) L(gapG, px(i), py(v), px(i), py(rr[i]), { c: C.bad, w: 3, op: .5 }); }); }, next); }
    const travel = next => { dot.setAttribute('opacity', 1); return tween(1100, p => { const x = lerp(60, 420, p); dot.setAttribute('cx', x); dot.setAttribute('r', 7 - 4 * Math.sin(p * Math.PI)); if (p >= 1) dot.setAttribute('opacity', 0); }, next); };
    function play() {
      [histG, thrG, mN, mA].forEach(g => g.setAttribute('opacity', 0)); pX.setAttribute('d', ''); pR.setAttribute('d', ''); gapG.innerHTML = ''; errT.textContent = ''; ttl.textContent = '';
      sq.run([
        next => { st.textContent = '① 只用正常資料訓練：模型學會「正常的樣子長怎樣」'; return tween(600, p => histG.setAttribute('opacity', p), next); }, 400,
        next => { st.textContent = '② 新病人 A（正常）：壓縮到 5 維再還原'; dot.setAttribute('fill', C.blue); return travel(next); },
        next => show(normX, normR, '病人 A：重建得很像', eN, C.blue, next), next => tween(400, p => mN.setAttribute('opacity', p), next), 700,
        next => { st.textContent = '③ 新病人 B：第 10–12 維突然異常升高'; dot.setAttribute('fill', C.bad); return travel(next); },
        next => show(anX, anR, '病人 B：模型只會畫「正常的樣子」，峰值重建不出來', eA, C.bad, next), 300,
        next => tween(500, p => { thrG.setAttribute('opacity', p); mA.setAttribute('opacity', p); }, next),
        next => { st.textContent = `④ B 的誤差 ${eA.toFixed(3)} 超過門檻 ${THR.toFixed(3)} → 列入覆核清單（原因仍要人看）`; next(); }
      ]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('自編碼器被迫把 50 維擠進 5 維再還原，所以只學得會「常見樣態」。正常病人重建得很像；病人 B 有一段沒見過的峰值，模型還原不出來，重建誤差就變大。門檻通常取正常資料誤差分布的高百分位——超過只代表「跟訓練資料不像」，原因還是要人確認。'),
      src('訊號與誤差為示意；50 → 20 → 5 → 20 → 50 的結構同講義第 57 頁。M4 的 IQR、LOF、Isolation Forest 不需要先有乾淨的正常資料，建議先試。'));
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
