/* M0 第五輪（2026-12-20）：動畫與圖解補強
   w-patient（第 01 節，講義 p10）、w-nlpanim（第 02 節，p22）、w-learn4（第 03 節，p14）、
   w-fire（第 04 節，p26）、w-phases（第 08 節，p53）
   動畫一律可暫停、可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, seg, svgBox, slider } = U;
  const C = U.C;
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);
  const T = (sv, x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'start', text: t, opacity: o.op ?? null, style: `font-size:${o.fs || 12}px;fill:${o.c || 'var(--ink)'};font-weight:${o.w || 400}` }, sv);
  const R = (sv, x, y, w, hh, o = {}) => s('rect', { x, y, width: Math.max(0, w), height: Math.max(0, hh), rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || C.line, 'stroke-width': o.sw || 1, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, sv);
  const L = (sv, x1, y1, x2, y2, o = {}) => s('line', { x1, y1, x2, y2, stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null, opacity: o.op ?? null }, sv);
  const CI = (sv, cx, cy, r, o = {}) => s('circle', { cx, cy, r, fill: o.f || C.accent, stroke: o.st || 'none', 'stroke-width': o.sw || 1, opacity: o.op ?? null }, sv);
  const P = (sv, d, o = {}) => s('path', { d, fill: o.f || 'none', stroke: o.c || C.gray, 'stroke-width': o.w || 1.5, 'stroke-dasharray': o.dash || null, 'marker-end': o.m || null, opacity: o.op ?? null }, sv);
  function arrow(sv, id, color) { const d = s('defs', null, sv); const m = s('marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, d); s('path', { d: 'M0,0 L10,5 L0,10 z', fill: color }, m); return `url(#${id})`; }
  const wrap = () => h('div', { class: 'm0g-sv' });
  const btn = (t, f, cls) => { const b = h('button', { class: 'btn sm' + (cls ? ' ' + cls : '') }, t); b.onclick = f; return b; };
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rng(seed) { let a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function randn(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
  /* 連續動畫：tween(毫秒, 每格回呼(p), 完成回呼)；回傳可停止的物件 */
  function tween(dur, f, done) {
    if (RM) { f(1); if (done) done(); return { stop() {} }; }
    let st = null, id = 0, alive = true;
    const step = t => { if (!alive) return; if (st == null) st = t; const p = Math.min(1, (t - st) / dur); f(p); if (p < 1) id = requestAnimationFrame(step); else if (done) done(); };
    id = requestAnimationFrame(step); return { stop() { alive = false; cancelAnimationFrame(id); } };
  }
  /* 逐步動畫：每 ms 毫秒呼叫一次 fn，fn 回傳 false 即停止 */
  function ticker(ms, fn) {
    let alive = true, last = 0, id = 0;
    const loop = t => { if (!alive) return; if (t - last >= ms) { last = t; if (fn() === false) { alive = false; return; } } id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop); return { stop() { alive = false; cancelAnimationFrame(id); }, get on() { return alive; } };
  }
  /* 進入畫面時自動播放一次 */
  function onVisible(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: .35 });
    io.observe(el);
  }
  document.head.append(h('style', null,
    '.m0g-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m0g-sv svg.chart{min-width:680px}}' +
    '.m0g-bar{height:14px;border-radius:4px;transition:width .9s ease}' +
    '.m0g-chip{display:inline-block;border:1px solid var(--line2);border-radius:8px;padding:5px 10px;margin:3px;background:#fff;cursor:pointer;font-size:14px;user-select:none}' +
    '.m0g-chip.sel{outline:2px solid var(--accent)}.m0g-chip.ok{border-color:var(--good);background:var(--good-soft)}.m0g-chip.ng{border-color:var(--bad);background:var(--bad-soft)}' +
    '.m0g-zone{border:2px dashed var(--line2);border-radius:10px;padding:8px;min-height:92px;background:#fff;cursor:pointer}.m0g-zone:hover{border-color:var(--accent)}' +
    '.m0g-beam{transition:transform .8s cubic-bezier(.3,1.4,.5,1)}'));

  /* ==========================================================================
     A. 第 01 節　一位個案、四年、四種資料（講義第 10 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-patient'); if (!box) return;
    let tab = 'life', anim = null; const out = h('div');
    const stop = () => { if (anim) anim.stop(); anim = null; };
    function draw() {
      stop(); out.innerHTML = '';
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } },
        seg([['life', '① 一位個案的四年'], ['miss', '② 誰不在資料裡'], ['cost', '③ 漏診 vs 誤報'], ['why', '④ 分數 vs 依據']], () => tab, v => tab = v, draw)));
      ({ life, miss, cost, why })[tab]();
    }

    /* ① 時間軸動畫 */
    function life() {
      const W = 820, H = 330, x0 = 150, x1 = 800, yr = t => x0 + (t - 2023) / 4 * (x1 - x0);
      const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      const LANES = [['結構化檢驗', 'eGFR・HbA1c・用藥', C.accent], ['文字病歷', '主訴・交班紀錄', C.amber], ['醫學影像', '胸部 X 光・心電圖', C.blue], ['連續生理訊號', '居家血壓・穿戴血氧', '#7b4fa0']];
      const ly = i => 46 + i * 56;
      LANES.forEach((l, i) => { R(sv, 6, ly(i) - 20, x1 + 8, 44, { f: i % 2 ? '#fff' : '#f7faff', st: 'none', rx: 4 }); T(sv, 12, ly(i) - 2, l[0], { fs: 13, w: 700, c: l[2] }); T(sv, 12, ly(i) + 14, l[1], { fs: 11, c: 'var(--muted)' }); });
      const STAGE = [[2023, '2023 門診追蹤'], [2024, '2024 急診住院'], [2025, '2025 出院準備'], [2026, '2026 社區長照']];
      STAGE.forEach(([t, l]) => { L(sv, yr(t), 24, yr(t), 268, { c: C.line, w: 1, dash: '3 3' }); T(sv, yr(t) + 6, 18, l, { fs: 12, w: 600, c: 'var(--muted)' }); });
      const EV = [[2023.15, 0, 'HbA1c 8.1%'], [2023.3, 1, '門診：活動後會喘'], [2023.7, 0, 'eGFR 58'], [2024.25, 2, '胸部 X 光'], [2024.3, 1, '急診交班紀錄'], [2024.62, 2, '心電圖'], [2024.55, 0, '利尿劑加量'],
        [2025.1, 0, 'eGFR 44'], [2025.2, 1, '出院準備評估'], [2025.35, 3, '居家血壓開始'], [2026.05, 1, '長照評估 CMS 5'], [2026.3, 3, '穿戴血氧開始'], [2026.45, 0, 'HbA1c 7.6%']];
      const gEv = EV.map(([t, ln, lab], k) => {
        const g = s('g', { opacity: 0 }, sv), x = yr(t), y = ln === 3 ? ly(ln) - 12 : ly(ln) + (k % 2 ? 8 : -8);
        CI(g, x, ly(ln), 6, { f: LANES[ln][2] }); T(g, x + 9, y + 4, lab, { fs: 11.5, c: LANES[ln][2], w: 600 }); return [t, g];
      });
      // 連續訊號：血壓（2025.35 起）與血氧（2026.3 起）
      const wave = (t0, amp, per, off) => { let d = ''; for (let t = t0; t <= 2026.98; t += 0.01) { const x = yr(t), y = ly(3) + off + amp * Math.sin((t - t0) * per) + amp * .4 * Math.sin((t - t0) * per * 3.1); d += (d ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; };
      const w1 = P(sv, wave(2025.35, 6, 60, 4), { c: '#7b4fa0', w: 1.4 }), w2 = P(sv, wave(2026.3, 4, 90, 14), { c: '#b07cd6', w: 1.4 });
      [w1, w2].forEach(p => { const len = p.getTotalLength ? p.getTotalLength() : 1000; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.dataset.len = len; });
      const head = L(sv, x0, 26, x0, 270, { c: C.bad, w: 2 });
      const cnt = T(sv, x1, 296, '', { a: 'end', fs: 12.5, w: 700, c: C.bad });
      const end = s('g', { opacity: 0 }, sv);
      R(end, x0, 280, 380, 40, { f: 'var(--good-soft)', st: C.good, rx: 8 });
      T(end, x0 + 12, 298, '標籤明確＋可介入：預測 30 天再入院', { fs: 13, w: 700, c: C.good });
      T(end, x0 + 12, 313, '→ 出院前由個管師介入（縱貫性強、價值密度高）', { fs: 12, c: C.good });
      const frame = p => {
        const t = 2023 + p * 3.98, x = yr(t); head.setAttribute('x1', x); head.setAttribute('x2', x);
        let n = 0; const mods = new Set();
        gEv.forEach(([te, g], k) => { const on = te <= t; g.setAttribute('opacity', on ? 1 : 0); if (on) { n++; mods.add(EV[k][1]); } });
        [[w1, 2025.35], [w2, 2026.3]].forEach(([w, t0]) => { const len = +w.dataset.len, q = clamp((t - t0) / (2026.98 - t0), 0, 1); w.style.strokeDashoffset = len * (1 - q); if (q > 0) mods.add(3); });
        cnt.textContent = `已累積 ${n} 筆紀錄＋${t >= 2025.35 ? '連續訊號' : '尚無連續訊號'}｜${mods.size} 種模態`;
        end.setAttribute('opacity', p >= 1 ? 1 : 0);
      };
      const play = () => { stop(); anim = tween(9000, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 重播四年', play, 'primary'), btn('⏭ 直接看全部', () => { stop(); frame(1); })));
      out.append(note('同一個人、跨四年、四種資料型態並存：表格（檢驗）、文字（病歷）、影像（X 光）、訊號（穿戴）。這正是健康照護資料的價值，也是難處——每一種模態在本課由不同單元處理（M1 表格、M5 影像、M6–M7 文字）。'));
      out.append(src('個案為教學示意（心衰竭合併糖尿病），數值與時間點為虛構。'));
      frame(0); onVisible(sv, play);
    }

    /* ② 誰不在資料裡 */
    function miss() {
      const N = 48, cols = 8, W = 820, H = 300;
      // 固定配置：need=高照護需求、acc=就醫不便
      const need = new Set([2, 5, 9, 13, 17, 20, 26, 30, 33, 38, 41, 45]);
      const acc = new Set([5, 9, 20, 33, 41, 45, 7, 23, 36, 47]);
      const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      R(sv, 10, 30, 300, 240, { f: '#f7faff', st: C.line, rx: 10 }); T(sv, 160, 22, '社區裡的 48 位長者（真實情況）', { a: 'middle', fs: 13, w: 700 });
      R(sv, 500, 30, 310, 240, { f: 'var(--blue-soft)', st: C.blue, rx: 10 }); T(sv, 655, 22, '醫院資料庫（模型看得到的）', { a: 'middle', fs: 13, w: 700, c: C.blue });
      const ar = arrow(sv, 'm0g-ar-miss', C.gray); L(sv, 330, 150, 480, 150, { c: C.gray, w: 2, m: ar }); T(sv, 405, 140, '有就醫才有紀錄', { a: 'middle', fs: 12, c: 'var(--muted)' });
      const home = i => [40 + (i % cols) * 35, 62 + Math.floor(i / cols) * 36];
      let slot = 0; const dest = {};
      for (let i = 0; i < N; i++) if (!acc.has(i)) { dest[i] = [530 + (slot % 8) * 35, 62 + Math.floor(slot / 8) * 36]; slot++; }
      const dots = [];
      for (let i = 0; i < N; i++) {
        const g = s('g', null, sv), [x, y] = home(i);
        const c = CI(g, 0, 0, 12, { f: need.has(i) ? C.bad : '#cfd6dd', st: acc.has(i) ? C.amber : 'none', sw: acc.has(i) ? 3 : 1 });
        if (acc.has(i)) T(g, 0, 4, '⌂', { a: 'middle', fs: 11, c: '#fff', w: 700 });
        g.setAttribute('transform', `translate(${x},${y})`); dots.push([g, x, y, c]);
      }
      // 圖例
      const lg = (x, f, st, t) => { CI(sv, x, 288, 7, { f, st, sw: st ? 3 : 1 }); T(sv, x + 12, 292, t, { fs: 12 }); };
      lg(20, C.bad, null, '高照護需求'); lg(130, '#cfd6dd', null, '需求較低'); lg(240, '#cfd6dd', C.amber, '就醫不便（偏鄉、獨居、行動不便）');
      const nNeed = need.size, inDb = N - acc.size, needDb = [...need].filter(i => !acc.has(i)).length, lost = nNeed - needDb;
      const kpi = h('div', { class: 'kpi', style: { margin: '8px 0', opacity: 0, transition: 'opacity .6s' } },
        h('div', null, h('div', { class: 'k' }, '社區真實高需求比例'), h('div', { class: 'v' }, `${nNeed}/${N} = ${(nNeed / N * 100).toFixed(1)}%`)),
        h('div', null, h('div', { class: 'k' }, '資料庫看到的高需求比例'), h('div', { class: 'v bad' }, `${needDb}/${inDb} = ${(needDb / inDb * 100).toFixed(1)}%`)),
        h('div', null, h('div', { class: 'k' }, '完全沒進資料庫的高需求者'), h('div', { class: 'v bad' }, `${lost} 人`)));
      const frame = p => {
        const q = ease(p);
        dots.forEach(([g, x, y, c], i) => {
          if (acc.has(i)) { g.setAttribute('opacity', p > .3 ? 1 - .45 * q : 1); g.setAttribute('transform', `translate(${x},${y})`); return; }
          const [dx, dy] = dest[i]; g.setAttribute('transform', `translate(${x + (dx - x) * q},${y + (dy - y) * q})`);
        });
        kpi.style.opacity = p >= 1 ? 1 : 0;
      };
      const play = () => { stop(); frame(0); anim = tween(3200, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '4px' } }, btn('▶ 把有紀錄的人送進資料庫', play, 'primary')), kpi);
      out.append(note(`資料庫裡只剩 ${inDb} 人，高需求比例從 ${(nNeed / N * 100).toFixed(0)}% 掉到 ${(needDb / inDb * 100).toFixed(0)}%；有 ${lost} 位最需要幫助的人根本不在資料裡——對模型來說他們不是「低風險」，而是「不存在」。建模前永遠要先問：誰不在這份資料裡？`, 'warn'));
      out.append(src('人數為教學示意。真實案例：Obermeyer 等（Science 2019）以醫療花費當健康需求的代理標籤，就醫障礙大的病人花得少、被判為較健康（講義第 91 頁）。'));
      frame(0); onVisible(sv, play);
    }

    /* ③ 漏診 vs 誤報：門檻與代價 */
    function cost() {
      const r = rng(1010), pts = [];
      for (let i = 0; i < 200; i++) { const y = i < 20 ? 1 : 0; pts.push({ y, p: clamp(y ? .6 + .17 * randn(r) : .3 + .14 * randn(r), .01, .99) }); }
      let th = .7, k = 10; const res = h('div');
      function redraw() {
        res.innerHTML = '';
        let TP = 0, FP = 0, FN = 0, TN = 0; pts.forEach(d => { const yh = d.p >= th; if (d.y && yh) TP++; else if (d.y) FN++; else if (yh) FP++; else TN++; });
        const acc = (TP + TN) / 200, rec = TP / 20, costV = FN * k + FP;
        const W = 820, H = 210; const sv = svgBox(wrap(), W, H); res.append(sv.parentNode);
        // 分數軸
        const x = v => 30 + v * 470;
        L(sv, x(0), 150, x(1), 150, { c: C.ink, w: 1 }); [0, .25, .5, .75, 1].forEach(v => T(sv, x(v), 166, v.toFixed(2), { a: 'middle', fs: 11, c: 'var(--muted)' }));
        T(sv, x(.5), 186, '模型給的風險分數（200 位出院病人，其中 20 位真的會再入院）', { a: 'middle', fs: 12, c: 'var(--muted)' });
        const rj = rng(77);
        pts.forEach(d => { const yy = d.y ? 40 + rj() * 40 : 92 + rj() * 50; const hit = d.p >= th; CI(sv, x(d.p), yy, d.y ? 4.5 : 3, { f: d.y ? (hit ? C.good : C.bad) : (hit ? C.amber : '#cfd6dd'), op: .9 }); });
        T(sv, 32, 34, '● 會再入院（綠＝抓到、紅＝漏診）', { fs: 11.5, c: C.good, w: 600 }); T(sv, 32, 104, '● 不會再入院（橘＝誤報、灰＝正確排除）', { fs: 11.5, c: C.amber, w: 600 });
        L(sv, x(th), 24, x(th), 150, { c: C.ink, w: 2, dash: '5 3' }); T(sv, x(th) + 4, 22, '門檻 ' + th.toFixed(2), { fs: 12, w: 700 });
        // 天平
        const cx = 685, cy = 70, wL = FN * k, wR = FP, ang = clamp((wL - wR) / Math.max(40, wL + wR) * 14, -12, 12);
        s('polygon', { points: `${cx - 14},150 ${cx + 14},150 ${cx},${cy + 4}`, fill: '#cfd6dd' }, sv);
        const beam = s('g', { class: 'm0g-beam', style: `transform-origin:${cx}px ${cy}px;transform:rotate(${-ang}deg)` }, sv);
        L(beam, cx - 95, cy, cx + 95, cy, { c: C.ink, w: 3 });
        [[-95, wL, C.bad, `漏診 ${FN} × ${k}`], [95, wR, C.amber, `誤報 ${FP} × 1`]].forEach(([dx, w, col, lab]) => {
          L(beam, cx + dx, cy, cx + dx - 26, cy + 34, { c: C.gray, w: 1 }); L(beam, cx + dx, cy, cx + dx + 26, cy + 34, { c: C.gray, w: 1 });
          R(beam, cx + dx - 34, cy + 34, 68, 8, { f: col, st: col, rx: 3 });
          const hh = clamp(Math.sqrt(w) * 4, 2, 48); R(beam, cx + dx - 18, cy + 34 - hh, 36, hh, { f: col, st: col, rx: 3, op: .55 });
          T(beam, cx + dx, cy + 60, lab, { a: 'middle', fs: 12, w: 700, c: col });
        });
        T(sv, cx, 196, '天平往哪邊沉＝哪一種錯付出的代價大', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
        res.append(h('div', { class: 'kpi', style: { margin: '6px 0' } },
          h('div', null, h('div', { class: 'k' }, '整體準確率 Accuracy'), h('div', { class: 'v' }, (acc * 100).toFixed(1) + '%')),
          h('div', null, h('div', { class: 'k' }, '抓到幾成 Recall'), h('div', { class: 'v ' + (rec < .6 ? 'bad' : 'good') }, (rec * 100).toFixed(0) + '%')),
          h('div', null, h('div', { class: 'k' }, '誤報（多打的電話）'), h('div', { class: 'v' }, FP)),
          h('div', null, h('div', { class: 'k' }, '總代價（漏診×' + k + '＋誤報）'), h('div', { class: 'v bad' }, costV))));
        let best = 1, bc = 1e9; for (let t = .05; t <= .95; t += .05) { let fn = 0, fp = 0; pts.forEach(d => { const yh = d.p >= t; if (d.y && !yh) fn++; if (!d.y && yh) fp++; }); const c = fn * k + fp; if (c < bc) { bc = c; best = t; } }
        res.append(note(`若乾脆全部判「不會再入院」，準確率仍有 90%，但 20 位該追蹤的人一個都沒抓到。若漏診代價是誤報的 ${k} 倍，這組資料總代價最低的門檻約在 ${best.toFixed(2)}（總代價 ${bc}）——門檻要依臨床代價決定，不是看 Accuracy（W5、M2-2）。`));
      }
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '14px' } },
        slider('判定高風險的門檻', .05, .95, .05, () => th, v => th = v, redraw, v => (+v).toFixed(2)),
        slider('漏診代價是誤報的幾倍', 1, 30, 1, () => k, v => k = v, redraw, v => v + ' 倍')), res);
      out.append(src('風險分數為模擬資料（固定亂數種子）；代價倍數請依你的場景討論，例如「病人回家惡化」對比「個管師多打一通電話」。'));
      redraw();
    }

    /* ④ 只給分數 vs 給依據 */
    function why() {
      const REASONS = [['近 30 天急診 2 次', .21], ['eGFR 由 58 降到 44', .15], ['獨居、主要照顧者不在台北', .09], ['出院帶回 9 種藥物', .07], ['近一年住院 3 次', .06]];
      const bars = [];
      const left = h('div', { style: { border: '1px solid var(--line)', borderRadius: '12px', padding: '14px', background: '#fff', textAlign: 'center' } },
        h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, '系統畫面 A'), h('div', { style: { fontSize: '15px', margin: '10px 0 4px' } }, '王伯伯（78 歲）'),
        h('div', { style: { fontFamily: 'var(--mono)', fontSize: '40px', fontWeight: 700, color: C.bad } }, '0.84'), h('div', { style: { fontSize: '14px', color: C.bad, fontWeight: 700 } }, '高風險'),
        h('div', { class: 'note bad', style: { textAlign: 'left', fontSize: '13.5px' } }, '個管師：「為什麼？我要先打給誰、先做什麼？」——說不出依據，臨床不敢用。'));
      const right = h('div', { style: { border: '1.5px solid var(--accent)', borderRadius: '12px', padding: '14px', background: '#fff' } },
        h('div', { style: { fontSize: '13px', color: 'var(--muted)', textAlign: 'center' } }, '系統畫面 B'),
        h('div', { style: { fontSize: '15px', margin: '10px 0 2px', textAlign: 'center' } }, '王伯伯（78 歲）　風險 ', h('b', { style: { color: C.bad, fontFamily: 'var(--mono)' } }, '0.84')),
        h('div', { style: { fontSize: '13px', color: 'var(--muted)', margin: '6px 0' } }, '主要推高風險的因素（對分數的貢獻）'),
        ...REASONS.map(([t, v]) => { const b = h('div', { class: 'm0g-bar', style: { width: '0%', background: C.amber } }); bars.push([b, v]);
          return h('div', { style: { display: 'grid', gridTemplateColumns: '170px 1fr 48px', gap: '8px', alignItems: 'center', fontSize: '13.5px', margin: '4px 0' } }, h('span', null, t), h('div', { style: { background: '#eef3fa', borderRadius: '4px' } }, b), h('span', { style: { fontFamily: 'var(--mono)', color: C.amber } }, '+' + v.toFixed(2))); }),
        h('div', { class: 'note', style: { fontSize: '13.5px' } }, '建議動作：出院前 48 小時內安排腎功能回診＋藥事人員整合用藥；聯絡家屬確認照顧安排。（需個管師確認）'));
      const grid = h('div', { class: 'grid2' }, left, right); out.append(grid);
      const play = () => { bars.forEach(([b]) => b.style.width = '0%'); setTimeout(() => bars.forEach(([b, v], i) => setTimeout(() => b.style.width = (v / .21 * 100) + '%', RM ? 0 : i * 180)), 60); };
      out.append(h('div', { class: 'row', style: { marginTop: '6px' } }, btn('▶ 重播依據', play)));
      out.append(note('同一個 0.84：畫面 A 只給數字，畫面 B 說出「為什麼」並連到可做的行動。M9 會教 SHAP 等方法算出每個因素的貢獻；同時要符合個資與醫材法規。'));
      out.append(src('貢獻值為教學示意，非真實模型輸出。'));
      onVisible(grid, play);
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     B. 第 02 節　同一句病歷，逐字看兩套 NLP 管線（講義第 22 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-nlpanim'); if (!box) return;
    let mode = 'trad', anim = null, stepN = 0; const out = h('div');
    const SENT = '病患否認胸痛，但訴呼吸喘三日';
    const stop = () => { if (anim) anim.stop(); anim = null; };
    const TR = [['斷詞', '把連續的字切成詞：中文沒有空格，要靠字典或斷詞器。'], ['否定偵測', '規則：「否認」後面的症狀標為陰性；「但」之後的症狀恢復為陽性。'], ['特徵表', '每個詞變成一欄，值可以是有無（0/1）或 TF-IDF 權重；人看得懂每一欄。'], ['分類器判讀', '決策樹／Naive Bayes 依特徵輸出類別；判錯時查得出是哪一步錯。']];
    const MO = [['子詞切分', 'Tokenizer 把句子切成子詞並轉成編號，不需人工斷詞規則。'], ['自注意力', '每個字都去「看」其他字；模型自己學到「否認」修飾「胸痛」。'], ['稠密向量', '整句被壓成數百到數千維的數字向量；人看不懂每一維的意思。'], ['直接生成', '輸出流暢的摘要文字；可能出錯或補出原文沒有的內容，要對照原文覆核。']];
    function draw() {
      stop(); out.innerHTML = ''; stepN = 0;
      const steps = mode === 'trad' ? TR : MO, col = mode === 'trad' ? C.accent : C.blue;
      const W = 820, H = 300; const sv = svgBox(wrap(), W, H);
      const cap = h('div', { class: 'note', style: { marginTop: '6px', minHeight: '44px' } });
      const dots = h('div', { class: 'row', style: { gap: '6px' } });
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } },
        seg([['trad', '① 傳統 NLP（白箱，M6）'], ['mod', '② 現代 NLP（黑箱，M7–M8）']], () => mode, v => mode = v, draw)), sv.parentNode, dots, cap);
      // 原句
      const chars = [...SENT], cx = i => 60 + i * 50;
      T(sv, 20, 22, '原句', { fs: 12, c: 'var(--muted)', w: 700 });
      const gChars = chars.map((c, i) => { const g = s('g', null, sv); R(g, cx(i) - 20, 32, 40, 34, { f: '#fff', st: C.line, rx: 6 }); T(g, cx(i), 56, c, { a: 'middle', fs: 18, w: 600 }); return g; });
      const layer = s('g', null, sv);
      const SEGS = [[0, 2, '病患'], [2, 4, '否認'], [4, 6, '胸痛'], [6, 7, '，'], [7, 8, '但'], [8, 9, '訴'], [9, 12, '呼吸喘'], [12, 14, '三日']];
      const SUB = [['病', 4821], ['患', 9133], ['否認', 31207], ['胸', 5402], ['痛', 6871], ['，', 236], ['但', 1047], ['訴', 22918], ['呼吸', 15570], ['喘', 27341], ['三', 1092], ['日', 812]];
      function show(n) {
        layer.innerHTML = ''; stepN = n;
        dots.innerHTML = ''; steps.forEach((st, i) => { const b = btn(`${i + 1}. ${st[0]}`, () => { stop(); show(i + 1); }, i + 1 === n ? 'on' : ''); dots.append(b); });
        cap.innerHTML = ''; if (n) cap.append(h('b', null, `步驟 ${n}　${steps[n - 1][0]}：`), steps[n - 1][1]); else cap.append('按「▶ 逐步播放」或點上方步驟。');
        if (!n) return;
        if (mode === 'trad') {
          // 1 斷詞
          SEGS.forEach(([a, b, w], k) => { const x = cx(a) - 22, ww = (b - a) * 50 - 6; R(layer, x, 74, ww, 26, { f: col, st: col, rx: 6, op: .14 }); T(layer, x + ww / 2, 92, w, { a: 'middle', fs: 13, w: 700, c: col }); });
          if (n >= 2) {
            const ar = arrow(layer, 'm0g-ar-neg', C.bad);
            P(layer, `M${cx(2) + 25},${102} C${cx(3) + 10},${130} ${cx(4) + 10},${130} ${cx(4) + 25},${104}`, { c: C.bad, w: 2, m: ar });
            T(layer, cx(4) + 25, 140, '胸痛（−）陰性', { a: 'middle', fs: 13, w: 700, c: C.bad });
            T(layer, cx(10), 140, '呼吸喘（＋）陽性', { a: 'middle', fs: 13, w: 700, c: C.good });
            T(layer, cx(7), 128, '「但」結束否定範圍', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
          }
          if (n >= 3) {
            const F = [['胸痛', '0（已否定）', .0], ['呼吸喘', '1', .62], ['持續天數', '3', .41], ['發燒', '0', .0]];
            R(layer, 40, 156, 420, 132, { f: '#fff', st: C.line, rx: 8 }); T(layer, 52, 176, '特徵表（一列＝這一筆病歷）', { fs: 12.5, w: 700 });
            F.forEach(([k, v, w], i) => { const y = 198 + i * 22; T(layer, 56, y, k, { fs: 12.5 }); T(layer, 150, y, v, { fs: 12.5, c: 'var(--muted)' }); R(layer, 260, y - 11, 180, 12, { f: '#eef3fa', st: 'none', rx: 3 }); R(layer, 260, y - 11, 180 * w, 12, { f: col, st: col, rx: 3 }); T(layer, 446, y, w.toFixed(2), { a: 'end', fs: 11, c: 'var(--muted)' }); });
            T(layer, 446, 176, 'TF-IDF 權重（示意）', { a: 'end', fs: 11, c: 'var(--muted)' });
          }
          if (n >= 4) {
            const ar = arrow(layer, 'm0g-ar-out', col); L(layer, 466, 222, 520, 222, { c: col, w: 2, m: ar });
            R(layer, 526, 170, 270, 110, { f: 'var(--accent-soft)', st: col, rx: 10 });
            T(layer, 540, 194, '分類結果', { fs: 13, w: 700, c: col }); T(layer, 540, 218, '胸痛：否', { fs: 13 }); T(layer, 540, 240, '呼吸道症狀：是（持續 3 日）', { fs: 13 });
            T(layer, 540, 266, '✔ 每一步都能打開檢查與修改', { fs: 12, c: C.good, w: 600 });
          }
        } else {
          // 1 子詞
          let x = 40; const pos = [];
          SUB.forEach(([t, id], k) => { const w = t.length > 1 ? 58 : 44; R(layer, x, 76, w - 4, 40, { f: col, st: col, rx: 6, op: .12 }); T(layer, x + (w - 4) / 2, 93, t, { a: 'middle', fs: 13, w: 700, c: col }); T(layer, x + (w - 4) / 2, 109, id, { a: 'middle', fs: 10.5, c: 'var(--muted)' }); pos.push(x + (w - 4) / 2); x += w + 8; });
          if (n >= 2) {
            const pairs = [[2, 3, 3.2], [2, 4, 3.2], [6, 8, 1.6], [6, 9, 2.2], [9, 11, 1.2], [3, 0, .8], [7, 9, 1.4], [8, 9, 2.4]];
            pairs.forEach(([a, b, w]) => { const x1 = pos[a], x2 = pos[b], mid = (x1 + x2) / 2, hgt = Math.min(48, 26 + Math.abs(x2 - x1) * .12); P(layer, `M${x1},118 Q${mid},${118 + hgt} ${x2},118`, { c: w > 3 ? C.bad : col, w, op: w > 3 ? .9 : .45 }); });
            T(layer, (pos[2] + pos[4]) / 2, 178, '「否認」→「胸痛」注意力最強', { a: 'middle', fs: 12, w: 700, c: C.bad });
          }
          if (n >= 3) {
            const r = rng(22); T(layer, 40, 204, '整句向量（768 維，只畫前 48 維；顏色＝數值正負）', { fs: 12, c: 'var(--muted)' });
            for (let i = 0; i < 48; i++) { const v = randn(r) * .6; R(layer, 40 + i * 9.4, 212, 8.4, 22, { f: v > 0 ? C.blue : C.amber, st: 'none', rx: 1, op: clamp(Math.abs(v), .15, 1) }); }
            T(layer, 40, 252, '[0.14, −0.62, 0.33, … ]　人無法直接解讀每一維', { fs: 12, c: 'var(--muted)' });
          }
          if (n >= 4) {
            R(layer, 520, 190, 280, 96, { f: 'var(--blue-soft)', st: col, rx: 10 }); T(layer, 534, 212, '生成的交班摘要', { fs: 13, w: 700, c: col });
            const msg = '主訴呼吸喘 3 日，否認胸痛。', t = T(layer, 534, 240, '', { fs: 14 });
            T(layer, 534, 270, '⚠ 要對照原文覆核（可能出現幻覺）', { fs: 12, c: C.amber, w: 600 });
            const all = [...msg]; anim = tween(RM ? 1 : 1400, p => { t.textContent = all.slice(0, Math.ceil(p * all.length)).join(''); });
          }
        }
      }
      const play = () => { stop(); let i = 0; show(0); anim = ticker(1500, () => { i++; show(i); return i < steps.length; }); };
      out.insertBefore(h('div', { class: 'row', style: { gap: '8px', margin: '6px 0' } }, btn('▶ 逐步播放', play, 'primary')), sv.parentNode);
      show(0); onVisible(sv, play);
      out.append(src(mode === 'trad' ? 'TF-IDF 權重為示意值。傳統管線的特點：每一步都有明確規則，可稽核。' : '子詞切分與編號、注意力強度、向量數值皆為示意，實際依模型而異。'));
    }
    box.append(out); draw();
    box.parentNode.append(note('醫療場域常兩者並用：先用規則／關鍵字篩出高風險病歷或固定欄位（可稽核），再交給 LLM 摘要（效能強），最後由人覆核。'));
  })();

  /* ==========================================================================
     C. 第 03 節　四種學習方式的回饋訊號（講義第 14 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-learn4'); if (!box) return;
    let tab = 'sup', anim = null; const out = h('div');
    const stop = () => { if (anim) anim.stop(); anim = null; };
    const HEAD = {
      sup: ['監督式學習', '回饋＝預測和已知答案 y 的差距', '每畫一次，模型就把線往「讓紅色誤差變短」的方向挪一點。'],
      uns: ['非監督式學習', '回饋＝群內的點彼此有多近', '沒有答案欄。演算法反覆做兩件事：每個點歸到最近的中心、中心移到該群的平均位置。'],
      rl: ['強化學習', '回饋＝採取行動後得到的獎勵', '在模擬排班環境中反覆試：大多選目前最好的人力，偶爾試試別的；獎勵＝−（等候時間成本＋加班成本）。'],
      ssl: ['自監督學習（延伸）', '回饋＝資料本身被遮住的那一塊', '把病歷遮掉一個詞，讓模型猜；答案就在原文裡，不需要人逐筆標註。這是 BERT、GPT 預訓練的方法。']
    };
    function draw() {
      stop(); out.innerHTML = '';
      const [nm, fb, how] = HEAD[tab];
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } }, seg([['sup', '監督式'], ['uns', '非監督式'], ['rl', '強化學習'], ['ssl', '自監督（延伸）']], () => tab, v => tab = v, draw)),
        h('div', { style: { margin: '8px 0 4px', fontSize: '15px' } }, h('b', null, nm + '｜'), h('span', { style: { color: C.accent, fontWeight: 700 } }, fb)),
        h('div', { class: 'hint', style: { margin: '0 0 6px', fontSize: '13.5px', color: 'var(--muted)' } }, how));
      ({ sup, uns, rl, ssl })[tab]();
    }
    const ctl = (play, extra) => h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 播放', play, 'primary'), btn('⏸ 暫停', stop), ...(extra || []));

    function sup() {
      const r = rng(314), D = []; for (let i = 0; i < 26; i++) { const a = 62 + r() * 28; D.push([a, clamp(2 + .2 * (a - 62) + randn(r) * 1.1, .5, 12)]); }
      const W = 820, H = 280, x = a => 60 + (a - 60) / 32 * 440, y = v => 250 - v / 12 * 220;
      const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      L(sv, 60, 250, 500, 250, { c: C.ink, w: 1 }); L(sv, 60, 30, 60, 250, { c: C.ink, w: 1 });
      [60, 70, 80, 90].forEach(a => T(sv, x(a), 266, a, { a: 'middle', fs: 11, c: 'var(--muted)' })); [0, 4, 8, 12].forEach(v => T(sv, 52, y(v) + 4, v, { a: 'end', fs: 11, c: 'var(--muted)' }));
      T(sv, 280, 278, '年齡', { a: 'middle', fs: 12, c: 'var(--muted)' }); T(sv, 66, 26, '住院天數（已知答案 y）', { fs: 12, c: 'var(--muted)' });
      const res = D.map(() => L(sv, 0, 0, 0, 0, { c: C.bad, w: 1.6, op: .8 }));
      D.forEach(([a, v]) => CI(sv, x(a), y(v), 4.5, { f: C.ink }));
      const line = L(sv, 0, 0, 0, 0, { c: C.accent, w: 3 });
      // 右側：誤差曲線
      R(sv, 540, 30, 260, 200, { f: '#fff', st: C.line, rx: 8 }); T(sv, 552, 50, '平均平方誤差 MSE（越低越好）', { fs: 12, w: 700 });
      const curve = P(sv, '', { c: C.bad, w: 2 }); const lab = T(sv, 552, 222, '', { fs: 12.5, w: 700, c: C.bad });
      let w = 0, b = 2, it = 0; const hist = [];
      const mse = () => D.reduce((s, [a, v]) => s + Math.pow(b + w * (a - 76) - v, 2), 0) / D.length;
      const render = () => {
        line.setAttribute('x1', x(60)); line.setAttribute('y1', y(b + w * (60 - 76))); line.setAttribute('x2', x(92)); line.setAttribute('y2', y(b + w * (92 - 76)));
        D.forEach(([a, v], i) => { const yh = b + w * (a - 76); res[i].setAttribute('x1', x(a)); res[i].setAttribute('x2', x(a)); res[i].setAttribute('y1', y(v)); res[i].setAttribute('y2', y(clamp(yh, 0, 12))); });
        const m0 = hist[0] || 1; let d = ''; hist.forEach((m, i) => { d += (i ? 'L' : 'M') + (556 + i / 60 * 230).toFixed(1) + ',' + (205 - m / m0 * 140).toFixed(1); }); curve.setAttribute('d', d);
        lab.textContent = `第 ${it} 次修正　MSE ＝ ${mse().toFixed(2)}`;
      };
      const reset = () => { stop(); w = 0; b = 2; it = 0; hist.length = 0; hist.push(mse()); render(); };
      const play = () => { stop(); if (it >= 60) reset(); anim = ticker(90, () => {
        let gw = 0, gb = 0; D.forEach(([a, v]) => { const e = b + w * (a - 76) - v; gw += e * (a - 76); gb += e; });
        w -= .0035 * gw / D.length; b -= .12 * gb / D.length; it++; hist.push(mse()); render(); return it < 60; }); };
      out.append(ctl(play, [btn('↺ 重來', reset)]));
      reset(); onVisible(sv, play);
      out.append(note('紅線＝預測和真實答案的差距。有了答案 y，模型才知道「錯多少、往哪裡改」——M2 的迴歸與分類都是這樣學的。'));
      out.append(src('模擬資料 26 筆（固定亂數種子），以梯度下降逐步修正；AI Studio 的 Linear Regression 直接用最小平方法一次算出答案。'));
    }

    function uns() {
      const r = rng(2718), CEN = [[2, 120], [8, 45], [15, 14]], D = [];
      CEN.forEach(([a, b]) => { for (let i = 0; i < 22; i++) D.push([clamp(a + randn(r) * 1.6, 0, 20), clamp(b + randn(r) * 14, 3, 170)]); });
      const W = 820, H = 280, x = v => 60 + v / 20 * 440, y = v => 250 - v / 180 * 220;
      const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      L(sv, 60, 250, 500, 250, { c: C.ink, w: 1 }); L(sv, 60, 30, 60, 250, { c: C.ink, w: 1 });
      T(sv, 280, 274, '一年就醫次數', { a: 'middle', fs: 12, c: 'var(--muted)' }); T(sv, 66, 26, '平均就醫間隔（天）　※ 沒有答案欄', { fs: 12, c: 'var(--muted)' });
      const COL = [C.accent, C.amber, C.blue];
      const dots = D.map(([a, b]) => CI(sv, x(a), y(b), 4.5, { f: '#b8c0c8' }));
      let cen = [[3, 30], [4, 40], [5, 50]], asg = D.map(() => -1), it = 0, phase = 0;
      const cg = cen.map((c, k) => { const g = s('g', null, sv); CI(g, 0, 0, 10, { f: '#fff', st: COL[k], sw: 3 }); T(g, 0, 4, '✕', { a: 'middle', fs: 11, w: 700, c: COL[k] }); return g; });
      const trail = cen.map((c, k) => P(sv, '', { c: COL[k], w: 1.5, dash: '4 3' })); const tr = cen.map(c => [[...c]]);
      R(sv, 540, 30, 260, 200, { f: '#fff', st: C.line, rx: 8 }); T(sv, 552, 50, '群內距離總和（越低越好）', { fs: 12, w: 700 });
      const info = h('div'); const lab = T(sv, 552, 80, '', { fs: 13, w: 700, c: C.accent }); const lab2 = T(sv, 552, 106, '', { fs: 12, c: 'var(--muted)' });
      const bars = []; for (let i = 0; i < 12; i++) bars.push(R(sv, 556 + i * 19, 210, 14, 0, { f: C.accent, st: 'none', rx: 2 }));
      const sse = () => D.reduce((s, [a, b], i) => { const c = cen[Math.max(0, asg[i])]; return s + Math.hypot((a - c[0]) / 20, (b - c[1]) / 180); }, 0);
      const hist = [];
      const render = () => {
        dots.forEach((d, i) => d.setAttribute('fill', asg[i] < 0 ? '#b8c0c8' : COL[asg[i]]));
        cg.forEach((g, k) => g.setAttribute('transform', `translate(${x(cen[k][0])},${y(cen[k][1])})`));
        trail.forEach((p, k) => p.setAttribute('d', tr[k].map((c, i) => (i ? 'L' : 'M') + x(c[0]) + ',' + y(c[1])).join('')));
        lab.textContent = it ? `第 ${it} 輪　總和 ${sse().toFixed(1)}` : '先隨便放 3 個中心';
        lab2.textContent = phase === 1 ? '步驟一：每個點找最近的中心' : phase === 2 ? '步驟二：中心移到該群平均位置' : '';
        const m0 = hist[0] || 1; bars.forEach((b, i) => { const v = hist[i]; const hh = v ? v / m0 * 86 : 0; b.setAttribute('y', 210 - hh); b.setAttribute('height', hh); });
      };
      const assign = () => { let ch = 0; D.forEach(([a, b], i) => { let bi = 0, bd = 1e9; cen.forEach((c, k) => { const d = Math.hypot((a - c[0]) / 20, (b - c[1]) / 180); if (d < bd) { bd = d; bi = k; } }); if (asg[i] !== bi) ch++; asg[i] = bi; }); return ch; };
      const reset = () => { stop(); cen = [[3, 30], [4, 40], [5, 50]]; tr.forEach((t, k) => { t.length = 0; t.push([...cen[k]]); }); asg = D.map(() => -1); it = 0; phase = 0; hist.length = 0; render(); };
      let changed = 1;
      const play = () => { stop(); if (it && !changed) reset(); anim = ticker(800, () => {
        if (phase !== 1) { changed = assign(); phase = 1; it++; hist.push(sse()); render(); return true; }
        const from = cen.map(c => [...c]);
        const to = cen.map((c, k) => { const m = D.filter((_, i) => asg[i] === k); return m.length ? [m.reduce((s, d) => s + d[0], 0) / m.length, m.reduce((s, d) => s + d[1], 0) / m.length] : c; });
        phase = 2; tween(500, p => { cen = from.map((f, k) => [f[0] + (to[k][0] - f[0]) * ease(p), f[1] + (to[k][1] - f[1]) * ease(p)]); render(); }, () => tr.forEach((t, k) => t.push([...to[k]])));
        return changed > 0 && it < 12; }); };
      out.append(ctl(play, [btn('↺ 重來', reset)]), info);
      reset(); onVisible(sv, play);
      out.append(note('從頭到尾沒有人告訴演算法「誰屬於哪一群」。它只追求「群內彼此靠近」，幾輪後自己分出：常來且間隔短、偶爾來、很少來三種就醫型態。分出的群要靠你解釋意義（M3）。'));
      out.append(src('模擬資料 66 筆；距離以兩軸各自的範圍標準化後計算。'));
    }

    function rl() {
      const ACT = [2, 3, 4, 5, 6], TRUE = [-60, -35, -27, -31, -41], r = rng(99);
      let Q = ACT.map(() => 0), N = ACT.map(() => 0), ep = 0, hist = [], last = -1;
      const W = 820, H = 280; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      T(sv, 20, 22, '每一回合：選夜班護理人力 → 模擬一晚 → 得到獎勵（越接近 0 越好）', { fs: 12.5, w: 700 });
      const bx = i => 50 + i * 86, base = 60, sc = 2.6;
      T(sv, 20, base - 8, '模型估計的每種選擇平均獎勵（長條越短越好）', { fs: 11.5, c: 'var(--muted)' });
      const rects = ACT.map((a, i) => { T(sv, bx(i) + 30, 262, a + ' 人', { a: 'middle', fs: 13, w: 700 }); R(sv, bx(i), base, 60, 180, { f: '#f7faff', st: C.line, rx: 4 }); return [R(sv, bx(i), base, 60, 0, { f: C.accent, st: 'none', rx: 4 }), T(sv, bx(i) + 30, base + 16, '', { a: 'middle', fs: 11.5, w: 700, c: '#fff' }), T(sv, bx(i) + 30, 248, '', { a: 'middle', fs: 11, c: 'var(--muted)' })]; });
      const agent = s('g', null, sv); s('polygon', { points: '0,0 -8,-14 8,-14', fill: C.bad }, agent);
      R(sv, 500, 40, 300, 200, { f: '#fff', st: C.line, rx: 8 }); T(sv, 512, 60, '近 10 回合平均獎勵', { fs: 12, w: 700 });
      const curve = P(sv, '', { c: C.amber, w: 2 }); const lab = T(sv, 512, 232, '', { fs: 12.5, w: 700, c: C.amber });
      const render = () => {
        ACT.forEach((a, i) => { const hh = N[i] ? -Q[i] * sc : 0; const [rc, t1, t2] = rects[i]; rc.setAttribute('height', hh); rc.setAttribute('fill', N[i] && Q[i] === Math.max(...Q.filter((_, j) => N[j]))? C.good : C.accent); t1.textContent = N[i] ? Q[i].toFixed(0) : ''; t2.textContent = `試了 ${N[i]} 次`; });
        if (last >= 0) agent.setAttribute('transform', `translate(${bx(last) + 30},${base - 2})`);
        const avg = hist.map((_, i) => { const w = hist.slice(Math.max(0, i - 9), i + 1); return w.reduce((s, v) => s + v, 0) / w.length; });
        curve.setAttribute('d', avg.map((v, i) => (i ? 'L' : 'M') + (514 + i / 80 * 276).toFixed(1) + ',' + (80 + (-v - 20) / 50 * 130).toFixed(1)).join(''));
        lab.textContent = `第 ${ep} 回合　最新獎勵 ${hist.length ? hist[hist.length - 1].toFixed(0) : '—'}`;
      };
      const reset = () => { stop(); Q = ACT.map(() => 0); N = ACT.map(() => 0); ep = 0; hist = []; last = -1; agent.setAttribute('transform', 'translate(-50,-50)'); render(); };
      const play = () => { stop(); if (ep >= 80) reset(); anim = ticker(140, () => {
        const tried = N.map((n, i) => [n, i]).filter(d => d[0]); let a;
        if (!tried.length || r() < .2 || tried.length < ACT.length && ep < 10) a = Math.floor(r() * ACT.length); else { let bi = -1; Q.forEach((q, i) => { if (N[i] && (bi < 0 || q > Q[bi])) bi = i; }); a = bi; }
        const rew = TRUE[a] + randn(r) * 8; N[a]++; Q[a] += (rew - Q[a]) / N[a]; hist.push(rew); last = a; ep++; render(); return ep < 80; }); };
      out.append(ctl(play, [btn('↺ 重來', reset)]));
      reset(); onVisible(sv, play);
      out.append(note('沒有人告訴模型「正確答案是 4 人」。它靠一回合回合的獎勵自己找出：2 人等太久、6 人加班成本太高，4 人最划算。真實病房不能這樣反覆試錯，所以強化學習多在模擬環境中訓練（本課不實作）。'));
      out.append(src('排班模擬為教學示意：各人力的平均獎勵設為 −60、−35、−27、−31、−41，每晚加上隨機波動；探索機率 20%。'));
    }

    function ssl() {
      const S = [
        { w: ['病人', '主訴', '胸悶', '，', '否認', '胸痛', '，', '夜間', '血氧', '下降'], m: 8, c: [['血氧', .61], ['血壓', .17], ['體溫', .09], ['心跳', .07]] },
        { w: ['出院', '前', '安排', '腎功能', '回診', '並', '整合', '用藥'], m: 3, c: [['腎功能', .48], ['肝功能', .22], ['血糖', .14], ['心臟', .08]] },
        { w: ['居服員', '回報', '個案', '近', '一週', '食慾', '明顯', '變差'], m: 5, c: [['食慾', .53], ['睡眠', .19], ['精神', .15], ['行動', .07]] }];
      let k = 0; const W = 820, H = 230; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      const run = () => {
        stop(); sv.innerHTML = ''; const it = S[k];
        T(sv, 20, 24, '原始病歷（不需要任何人工標註）', { fs: 12, c: 'var(--muted)', w: 700 });
        let x = 20; const boxes = [];
        it.w.forEach((w, i) => { const ww = 16 * w.length + 20; const g = s('g', null, sv); const rc = R(g, x, 36, ww, 36, { f: '#fff', st: C.line, rx: 6 }); const t = T(g, x + ww / 2, 60, w, { a: 'middle', fs: 15, w: 600 }); boxes.push([rc, t, x, ww]); x += ww + 6; });
        const [mrc, mt, mx, mw] = boxes[it.m];
        T(sv, 20, 104, '模型的猜測（機率）', { fs: 12, c: 'var(--muted)', w: 700 });
        const rows = it.c.map(([w, p], i) => { const y = 116 + i * 26; T(sv, 20, y + 14, w, { fs: 13.5, w: i ? 400 : 700 }); R(sv, 100, y + 2, 400, 16, { f: '#eef3fa', st: 'none', rx: 3 }); return [R(sv, 100, y + 2, 0, 16, { f: i ? C.gray : C.accent, st: 'none', rx: 3 }), T(sv, 510, y + 14, '', { fs: 12, c: 'var(--muted)' }), p]; });
        const verdict = T(sv, 560, 150, '', { fs: 14, w: 700, c: C.good });
        mrc.setAttribute('fill', '#14274a'); mt.textContent = '[遮住]'; mt.setAttribute('style', 'font-size:13px;fill:#fff;font-weight:700');
        anim = tween(1800, p => { rows.forEach(([rc, t, pr]) => { rc.setAttribute('width', 400 * pr * ease(p)); t.textContent = (pr * ease(p) * 100).toFixed(0) + '%'; }); }, () => {
          setTimeout(() => { mrc.setAttribute('fill', 'var(--good-soft)'); mrc.setAttribute('stroke', C.good); mt.textContent = it.w[it.m]; mt.setAttribute('style', `font-size:15px;fill:${C.good};font-weight:700`);
            verdict.textContent = `答案就是原文的「${it.w[it.m]}」：猜對了`; s('text', { x: 560, y: 174, text: '猜錯時，差距就是訓練訊號', style: 'font-size:12px;fill:var(--muted)' }, sv); }, RM ? 0 : 500); });
      };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 遮一個詞讓模型猜', run, 'primary'), btn('換一句 →', () => { k = (k + 1) % S.length; run(); })));
      onVisible(sv, run);
      out.append(note('「答案」直接取自資料本身，所以能用幾十億句文字練習而不必人工標註。學會語言規律後，再用少量標註資料微調成分類器，或直接拿來生成文字（M7）。'));
      out.append(src('候選詞機率為教學示意，非實際模型輸出。'));
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     D. 第 04 節　切分防線：11 步流程與兩條回繞迴圈（講義第 26 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-fire'); if (!box) return;
    const out = h('div');
    // ---- 上半：動畫流程 ----
    const STEPS = ['問題理解', '資料蒐集', '基礎清理', '資料切分', 'EDA 特徵', '建立模型', '模型評估', '超參調校', '結果溝通', '系統部署', '持續監控'];
    const W = 880, H = 312, ny = 120; const sv = svgBox(wrap(), W, H);
    const pos = STEPS.map((_, i) => [40 + i * 76 + (i >= 4 ? 18 : 0) + (i >= 8 ? 18 : 0), ny]);
    const zone = [[0, 2, '①–③ 切分前：不看分布的清理', '#f7faff'], [4, 7, '⑤–⑧ 訓練開發區（只用訓練集 fit）', 'var(--accent-soft)'], [8, 10, '⑨–⑪ 落地交付區（最常卡關）', 'var(--amber-soft)']];
    zone.forEach(([a, b, t, f]) => { const x1 = pos[a][0] - 34, x2 = pos[b][0] + 34; R(sv, x1, 56, x2 - x1, 120, { f, st: 'none', rx: 10 }); T(sv, x1 + 6, 72, t, { fs: 11.5, w: 700, c: 'var(--muted)' }); });
    const fx = pos[3][0] + 46; R(sv, fx - 4, 40, 8, 160, { f: C.bad, st: 'none', rx: 3 }); T(sv, fx, 34, '✂ 切分防線', { a: 'middle', fs: 12.5, w: 700, c: C.bad });
    const nodes = STEPS.map((t, i) => { const g = s('g', null, sv), [x, y] = pos[i]; const rc = R(g, x - 32, y - 28, 64, 56, { f: '#fff', st: i === 3 ? C.bad : C.line2, sw: i === 3 ? 2 : 1, rx: 8 });
      T(g, x, y - 8, String.fromCharCode(0x2460 + i), { a: 'middle', fs: 13, w: 700, c: C.accent }); const parts = t.split(' '); T(g, x, y + 10, parts[0], { a: 'middle', fs: 12 }); if (parts[1]) T(g, x, y + 24, parts[1], { a: 'middle', fs: 12 }); return rc; });
    for (let i = 0; i < 10; i++) L(sv, pos[i][0] + 32, ny, pos[i + 1][0] - 32, ny, { c: C.gray, w: 1.2 });
    // 測試集保險箱路徑（④ → ⑦）
    const vaultY = 222; P(sv, `M${pos[3][0]},${ny + 28} L${pos[3][0]},${vaultY} L${pos[6][0]},${vaultY} L${pos[6][0]},${ny + 28}`, { c: C.gray, w: 1.5, dash: '5 4' });
    T(sv, (pos[3][0] + pos[6][0]) / 2, vaultY + 18, '🔒 測試集鎖進保險箱，直到 ⑦ 才拿出來驗收一次', { a: 'middle', fs: 12, c: 'var(--muted)', w: 600 });
    // 迴圈
    const loopIn = P(sv, `M${pos[6][0]},${ny - 28} C${pos[6][0]},${ny - 72} ${pos[4][0]},${ny - 72} ${pos[4][0]},${ny - 30}`, { c: C.amber, w: 2, dash: '6 4', op: .25 });
    const loopOut = P(sv, `M${pos[10][0]},${ny + 28} C${pos[10][0]},${332} ${pos[1][0]},${332} ${pos[1][0]},${ny + 30}`, { c: C.blue, w: 2, dash: '6 4', op: .25 });
    const pk = s('g', { opacity: 0 }, sv); CI(pk, 0, 0, 9, { f: C.accent, st: '#fff', sw: 2 });
    const pk2 = s('g', { opacity: 0 }, sv); CI(pk2, 0, 0, 8, { f: C.gray, st: '#fff', sw: 2 }); T(pk2, 0, 4, '🔒', { a: 'middle', fs: 9 });
    const cap = h('div', { class: 'note', style: { minHeight: '44px', marginTop: '6px' } }, '按下方按鈕看資料怎麼流過 11 步。');
    let anim = null; const stop = () => { if (anim) anim.stop(); anim = null; };
    const hi = i => nodes.forEach((n, j) => n.setAttribute('fill', j === i ? 'var(--accent-soft)' : '#fff'));
    const along = (path, p) => { const L0 = path.getTotalLength ? path.getTotalLength() : 0; return L0 ? path.getPointAtLength(L0 * p) : { x: 0, y: 0 }; };
    const MSG = ['先問：誰在何時用這個預測？一列代表誰？', '只收集預測當下拿得到的欄位。', '刪完全重複列、修錯字、統一日期格式——不算跨列統計量，可在切分前做。', '切開！測試集從這裡起鎖起來。', '補值、標準化、特徵篩選：規則只從訓練集學。', '在訓練集上訓練，搭配交叉驗證。', '測試集第一次、也是唯一一次拿出來驗收。', '用交叉驗證調參，不能拿測試集調。', '說出決策者聽得懂的結論與限制。', '嵌進第一線工作流程。', '監測資料與表現是否飄移。'];
    function flow() {
      stop(); loopIn.setAttribute('opacity', .25); loopOut.setAttribute('opacity', .25); pk.setAttribute('opacity', 1); pk2.setAttribute('opacity', 0);
      anim = tween(11000, p => {
        const f = p * 10, i = Math.min(10, Math.floor(f + .5)), a = Math.floor(f), b = Math.min(10, a + 1), q = f - a;
        const x = pos[a][0] + (pos[b][0] - pos[a][0]) * q; pk.setAttribute('transform', `translate(${x},${ny - 40})`); hi(i);
        if (f >= 3 && f < 6) { pk2.setAttribute('opacity', 1); const qq = (f - 3) / 3, x2 = pos[3][0] + (pos[6][0] - pos[3][0]) * qq; pk2.setAttribute('transform', `translate(${x2},${vaultY})`); } else pk2.setAttribute('opacity', f >= 6 && f < 6.6 ? 1 : 0);
        if (f >= 6 && f < 6.6) pk2.setAttribute('transform', `translate(${pos[6][0]},${vaultY - (f - 6) / .6 * (vaultY - ny - 28)})`);
        cap.innerHTML = ''; cap.append(h('b', null, `${String.fromCharCode(0x2460 + i)} ${STEPS[i]}：`), MSG[i]);
      }, () => hi(-1));
    }
    function loop(which) {
      stop(); pk2.setAttribute('opacity', 0); pk.setAttribute('opacity', 1);
      const path = which === 'in' ? loopIn : loopOut; loopIn.setAttribute('opacity', which === 'in' ? 1 : .25); loopOut.setAttribute('opacity', which === 'out' ? 1 : .25);
      hi(which === 'in' ? 6 : 10);
      cap.innerHTML = ''; cap.append(which === 'in' ? h('span', null, h('b', null, '內迴圈：'), '⑦ 評估不如預期 → 回到 ⑤ 增刪或轉換特徵，再重新訓練。注意：只能看交叉驗證分數來回，不能拿測試集來回調。')
        : h('span', null, h('b', null, '外迴圈：'), '⑪ 上線後發現資料或概念飄移（例：健保給付規則改版、新增檢驗項目）→ 回到 ② 重新收案，整條流程再走一次。'));
      anim = tween(2600, p => { const pt = along(path, ease(p)); pk.setAttribute('transform', `translate(${pt.x},${pt.y})`); }, () => hi(which === 'in' ? 4 : 1));
    }
    out.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 資料流過一次', flow, 'primary'), btn('↺ 內迴圈：評估不如預期', () => loop('in')), btn('↺ 外迴圈：上線後飄移', () => loop('out'))), sv.parentNode, cap);
    onVisible(sv, flow);

    // ---- 下半：放在防線的哪一邊？ ----
    const OPS = [['刪除完全重複的列', 'pre', '只比對同一列內容，不必計算整欄統計量。'], ['修正錯字、統一類別寫法（男／M）', 'pre', '逐筆修正，與其他列無關。'], ['統一日期格式（民國→西元）', 'pre', '固定的轉換規則，不看分布。'], ['把代碼 999 轉成缺值', 'pre', '依資料字典定義，不用其他列的數字。'], ['血糖單位換算 mmol/L → mg/dL', 'pre', '固定係數 ×18，不看分布。'],
      ['用平均數補缺值', 'post', '平均數是跨列統計量；用全部資料算就混入了測試集（第 27 頁 111.0 vs 126.4）。'], ['標準化（減平均、除標準差）', 'post', '平均數與標準差只能從訓練集算，再套到測試集。'], ['挑出和 y 最相關的特徵', 'post', '用到了 y！先篩再切，純雜訊也能考 80 分（第 28 頁）。'], ['SMOTE 過抽樣', 'post', '合成樣本是從鄰近資料產生；要包在訓練折裡面做。'], ['PCA 降維', 'post', '主成分方向是從資料的共變異算出來的，只能用訓練集學。']];
    const ans = {}; let sel = -1, checked = false; const game = h('div', { style: { marginTop: '16px', borderTop: '1px dashed var(--line2)', paddingTop: '12px' } });
    function g() {
      game.innerHTML = '';
      game.append(h('div', { style: { fontWeight: 700, fontSize: '15px' } }, '練習：這 10 個處理該放在防線哪一邊？'), h('div', { class: 'hint', style: { fontSize: '13.5px', color: 'var(--muted)', margin: '2px 0 8px' } }, '先點一張卡，再點左邊或右邊的區域。判斷口訣：會不會算「跨列統計量」或用到 y？'));
      const pool = h('div'); OPS.forEach((o, i) => { if (ans[i]) return; const c = h('span', { class: 'm0g-chip' + (sel === i ? ' sel' : '') }, o[0]); c.onclick = () => { sel = sel === i ? -1 : i; g(); }; pool.append(c); });
      const zoneEl = (k, t, col) => { const z = h('div', { class: 'm0g-zone', style: { borderColor: col } }, h('div', { style: { fontWeight: 700, color: col, fontSize: '14px', marginBottom: '4px' } }, t));
        z.onclick = () => { if (sel >= 0) { ans[sel] = k; sel = -1; checked = false; g(); } };
        OPS.forEach((o, i) => { if (ans[i] !== k) return; const ok = o[1] === k; const c = h('span', { class: 'm0g-chip' + (checked ? (ok ? ' ok' : ' ng') : '') }, (checked ? (ok ? '✓ ' : '✗ ') : '') + o[0]); c.title = '點一下移回上方'; c.onclick = ev => { if (sel >= 0) return; ev.stopPropagation(); delete ans[i]; checked = false; g(); }; z.append(c); }); return z; };
      game.append(pool.childNodes.length ? pool : h('div', { class: 'ai' }, '卡片都放好了，按「檢查」。'), h('div', { class: 'grid2', style: { marginTop: '8px' } }, zoneEl('pre', '③ 切分前可以做', C.ink), zoneEl('post', '⑤ 切分後、只用訓練集學', C.accent)));
      const nOk = OPS.filter((o, i) => ans[i] === o[1]).length, nAns = Object.keys(ans).length;
      game.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '8px' } }, btn('檢查', () => { checked = true; g(); }, 'primary'), btn('全部重來', () => { for (const k in ans) delete ans[k]; sel = -1; checked = false; g(); })));
      if (checked) {
        game.append(note(`答對 ${nOk} / ${OPS.length}（已放 ${nAns} 張）。` + (nOk === OPS.length ? '全對！右邊這些處理都要「在訓練集學規則，再套到測試集」，AI Studio 裡要放進 Cross Validation 的訓練端。' : '點紅色卡片可移回重放。'), nOk === OPS.length ? '' : 'warn'));
        const wrong = OPS.map((o, i) => [o, i]).filter(([o, i]) => ans[i] && ans[i] !== o[1]);
        if (wrong.length) game.append(h('ul', { style: { margin: '4px 0 0 1.2em', fontSize: '14px' } }, wrong.map(([o]) => h('li', null, h('b', null, o[0] + '：'), o[2]))));
      }
    }
    out.append(game); g();
    out.append(src('流程依講義第 26 頁（課程自製，CRISP-DM 改編）。延伸閱讀：Ambroise & McLachlan（2002）特徵篩選偏誤。'));
    box.append(out);
  })();

  /* ==========================================================================
     E. 第 08 節　同一個題目走三個階段（講義第 53 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-phases'); if (!box) return;
    let ph = 'A', anim = null; const out = h('div');
    const stop = () => { if (anim) anim.stop(); anim = null; };
    const INFO = {
      A: ['Phase A｜W1–W6，Task 1 期中發表 W10｜AI Studio', '做成一個結構化預測問題', '有沒有表格 X 與 y？只有法規問答、沒有可預測的個案欄位，Phase A 會很難交差。'],
      B: ['Phase B｜W7–W10，Task 1 同場比較（作業二另用指定的糖尿病資料，W12 交）｜AI Studio', '換成進階模型，有沒有比較好？', '重在公平比較：同一份資料、同一套交叉驗證。表格小樣本時簡單模型贏是正常的，說出原因就是好答案。'],
      C: ['Phase C｜W11–W16，W14 構想書、W16 期末發表｜Dify', '算出風險之後，第一線人員該怎麼做？', '要準備 1–3 份可檢索的公開文件（給付基準、量表、SOP）；回答要附來源，送出前要有人覆核。']
    };
    function draw() {
      stop(); out.innerHTML = '';
      const [t1, t2, chk] = INFO[ph];
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } }, seg([['A', 'Phase A 預測'], ['B', 'Phase B 比較'], ['C', 'Phase C 應用']], () => ph, v => ph = v, draw)),
        h('div', { style: { margin: '8px 0 4px' } }, h('span', { class: 'tag' }, t1), '　', h('b', null, t2)));
      const W = 820, H = 260; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      ({ A: pa, B: pb, C: pc })[ph](sv);
      out.append(note(chk), src('題目示例：長照新收個案三個月內照護需求變動。表格、分數與 Recall 皆為教學示意。'));
    }
    function pa(sv) {
      const COLS = ['年齡', 'CMS', '初次 ADL', '共病數', '獨居', 'y：時數增逾 30%'];
      const ROWS = [[82, 5, 55, 3, '是', 1], [71, 3, 80, 1, '否', 0], [88, 6, 40, 4, '是', 1], [76, 4, 70, 2, '否', 0], [79, 4, 60, 3, '是', 1]];
      const cw = [56, 50, 70, 60, 50, 130], x0 = 20; let x = x0; const cx = cw.map(w => { const c = x; x += w; return c; });
      COLS.forEach((c, i) => { R(sv, cx[i], 20, cw[i], 26, { f: i === 5 ? 'var(--amber-soft)' : 'var(--accent-soft)', st: C.line, rx: 0 }); T(sv, cx[i] + cw[i] / 2, 38, c, { a: 'middle', fs: 11.5, w: 700, c: i === 5 ? C.amber : C.accent }); });
      const cells = ROWS.map((r, j) => r.map((v, i) => { R(sv, cx[i], 46 + j * 26, cw[i], 26, { f: '#fff', st: C.line, rx: 0 }); return T(sv, cx[i] + cw[i] / 2, 64 + j * 26, v, { a: 'middle', fs: 12.5, op: 0 }); }));
      T(sv, x0, 196, '輸入特徵 X（綠）＋目標 y（橘）＝一個結構化預測問題', { fs: 12, c: 'var(--muted)' });
      const ar = arrow(sv, 'm0g-ar-pa', C.accent); const al = L(sv, 446, 110, 500, 110, { c: C.accent, w: 2, m: ar, op: 0 });
      const mod = s('g', { opacity: 0 }, sv); R(mod, 506, 30, 300, 170, { f: '#fff', st: C.accent, rx: 10 }); T(mod, 520, 52, '基準線模型（AI Studio）', { fs: 13, w: 700, c: C.accent });
      const bars = [['邏輯斯迴歸', .71], ['決策樹', .66]].map(([n, v], i) => { T(mod, 520, 86 + i * 40, n, { fs: 12.5 }); R(mod, 610, 74 + i * 40, 160, 16, { f: '#eef3fa', st: 'none', rx: 3 }); return [R(mod, 610, 74 + i * 40, 0, 16, { f: C.accent, st: 'none', rx: 3 }), T(mod, 776, 86 + i * 40, '', { a: 'end', fs: 11.5, w: 700, c: '#fff' }), v]; });
      T(mod, 520, 168, 'Recall（抓到幾成需求會增加的個案）', { fs: 11.5, c: 'var(--muted)' }); T(mod, 520, 188, '為什麼看 Recall：漏掉的人會延誤追蹤', { fs: 11.5, c: C.amber });
      anim = tween(3200, p => {
        cells.forEach((r, j) => r.forEach((t, i) => t.setAttribute('opacity', clamp(p * 2.2 - j * .2 - i * .03, 0, 1))));
        const q = clamp((p - .55) / .45, 0, 1); al.setAttribute('opacity', q > 0 ? 1 : 0); mod.setAttribute('opacity', q > 0 ? 1 : 0);
        bars.forEach(([rc, t, v]) => { rc.setAttribute('width', 160 * v * ease(q)); t.textContent = q > .3 ? (v * ease(q)).toFixed(2) : ''; t.setAttribute('x', 606 + 160 * v * ease(q)); });
      });
    }
    function pb(sv) {
      const M = [['邏輯斯迴歸', .71, .04, 'A 的基準線'], ['決策樹', .66, .06, 'A 的基準線'], ['隨機森林', .74, .04, '集成'], ['梯度提升', .75, .05, '集成'], ['多層神經網路', .70, .08, '深度學習']];
      const x = v => 210 + (v - .5) / .4 * 560; T(sv, 20, 22, '同一份資料、同一套 10 折交叉驗證：Recall 平均 ± 標準差', { fs: 12.5, w: 700 });
      [.5, .6, .7, .8, .9].forEach(v => { L(sv, x(v), 32, x(v), 226, { c: C.line, w: 1 }); T(sv, x(v), 244, v.toFixed(1), { a: 'middle', fs: 11, c: 'var(--muted)' }); });
      const items = M.map(([n, m, sd, kind], i) => { const y = 50 + i * 36; T(sv, 170, y + 14, n, { a: 'end', fs: 13, w: i < 2 ? 400 : 700 }); T(sv, 170, y + 28, kind, { a: 'end', fs: 10.5, c: 'var(--muted)' });
        const col = i < 2 ? C.gray : i === 4 ? C.blue : C.accent; const bar = L(sv, x(m - sd), y + 12, x(m - sd), y + 12, { c: col, w: 3 }); const dot = CI(sv, x(.5), y + 12, 6, { f: col }); const lab = T(sv, 0, y + 16, '', { fs: 11.5, w: 700, c: col }); return [bar, dot, lab, m, sd]; });
      anim = tween(2600, p => items.forEach(([bar, dot, lab, m, sd], i) => { const q = clamp(p * 1.6 - i * .15, 0, 1), e = ease(q), mm = .5 + (m - .5) * e;
        dot.setAttribute('cx', x(mm)); bar.setAttribute('x1', x(mm - sd * e)); bar.setAttribute('x2', x(mm + sd * e)); lab.setAttribute('x', x(m + sd) + 8); lab.textContent = q >= 1 ? `${m.toFixed(2)} ± ${sd.toFixed(2)}` : ''; }));
    }
    function pc(sv) {
      const N = [['個管師輸入', '高風險個案情境', C.ink], ['知識檢索 RAG', '長照 3.0 給付基準', C.blue], ['Code 節點', '查表試算額度', C.amber], ['LLM 草擬', '建議＋引用條文', C.accent], ['人工覆核', '個管師確認／修改', C.bad], ['送出', '附來源的建議', C.good]];
      const px = i => 20 + i * 134; const ar = arrow(sv, 'm0g-ar-pc', C.gray);
      const boxes = N.map(([a, b, col], i) => { const g = s('g', null, sv); const rc = R(g, px(i), 60, 118, 70, { f: '#fff', st: col, sw: 1.5, rx: 10 }); T(g, px(i) + 59, 88, a, { a: 'middle', fs: 13, w: 700, c: col }); T(g, px(i) + 59, 110, b, { a: 'middle', fs: 11.5, c: 'var(--muted)' }); if (i < 5) L(sv, px(i) + 118, 95, px(i + 1) - 2, 95, { c: C.gray, w: 1.5, m: ar }); return rc; });
      R(sv, px(1), 150, 252, 64, { f: 'var(--blue-soft)', st: 'none', rx: 8 }); T(sv, px(1) + 10, 170, '知識庫（1–3 份公開文件）', { fs: 12, w: 700, c: C.blue }); T(sv, px(1) + 10, 190, '給付基準・CMS 量表・機構 SOP', { fs: 11.5, c: 'var(--muted)' }); T(sv, px(1) + 10, 206, '回答時附上條文出處', { fs: 11.5, c: 'var(--muted)' });
      P(sv, `M${px(4) + 59},130 C${px(4) + 59},200 ${px(3) + 59},200 ${px(3) + 59},134`, { c: C.bad, w: 1.5, dash: '5 4', m: ar }); T(sv, px(4) - 8, 222, '不同意 → 退回修改', { a: 'middle', fs: 11.5, c: C.bad });
      const pk = CI(sv, px(0) + 59, 40, 8, { f: C.accent, st: '#fff', sw: 2 }); T(sv, 20, 24, '個管師：「王伯伯 ADL 由 60 降到 45，下週要加派居服時數嗎？」', { fs: 12.5, w: 600 });
      anim = tween(6000, p => { const f = p * 5, i = Math.min(5, Math.floor(f)), q = f - i; const x = px(i) + 59 + (i < 5 ? q * 134 : 0); pk.setAttribute('cx', x); boxes.forEach((b, j) => b.setAttribute('fill', j === Math.round(f) ? 'var(--accent-soft)' : '#fff')); });
    }
    box.append(out); draw();
    onVisible(box, () => { if (ph === 'A') draw(); });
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
