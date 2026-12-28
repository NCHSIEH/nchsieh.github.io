/* M2-1 第五輪（2026-12-20）：動畫與圖解補強
   w-venn21（講義 p26）、w-bv（p43–45）、w-l1l2（p59）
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
     A. 第 05 節　多元迴歸的係數為什麼變小：重疊的資訊（講義第 26 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-venn21'); if (!box) return;
    let anim = null, step = 0; const out = h('div');
    const W = 840, H = 322; const sv = svgBox(wrap(), W, H);
    const defs = s('defs', null, sv);
    const cp = (id, cx, cy, r) => { const c = s('clipPath', { id }, defs); s('circle', { cx, cy, r }, c); };
    const Y = [250, 150, 110], A = [175, 110, 80], O = [210, 205, 88];
    cp('v21-y', ...Y); cp('v21-a', ...A);
    s('circle', { cx: Y[0], cy: Y[1], r: Y[2], fill: 'rgba(43,108,176,.10)', stroke: C.blue, 'stroke-width': 2 }, sv);
    s('circle', { cx: A[0], cy: A[1], r: A[2], fill: 'rgba(13,107,103,.08)', stroke: C.accent, 'stroke-width': 2 }, sv);
    const oC = s('circle', { cx: O[0], cy: O[1], r: O[2], fill: 'rgba(180,83,9,.08)', stroke: C.amber, 'stroke-width': 2, opacity: 0 }, sv);
    // A∩Y 著色
    const gAY = s('g', { 'clip-path': 'url(#v21-y)' }, sv); const ay = s('circle', { cx: A[0], cy: A[1], r: A[2], fill: C.accent, opacity: 0 }, gAY);
    // A∩Y∩O 改歸給其他欄位
    const gAYO = s('g', { 'clip-path': 'url(#v21-y)' }, sv); const g2 = s('g', { 'clip-path': 'url(#v21-a)' }, gAYO);
    const ayo = s('circle', { cx: O[0], cy: O[1], r: O[2], fill: C.amber, opacity: 0 }, g2);
    T(sv, Y[0] + 98, Y[1] - 74, 'y 入學機率', { fs: 13, w: 700, c: C.blue });
    T(sv, A[0] - 122, A[1] - 52, '學校評級', { fs: 13, w: 700, c: C.accent });
    const oT = T(sv, O[0] - 90, O[1] + 108, '其餘 6 欄（成績、推薦信…）', { fs: 13, w: 700, c: C.amber, op: 0 });
    // 右側長條
    const bx = 520, bw = 280;
    T(sv, bx, 40, '學校評級的係數（每升一級，入學機率多幾個百分點）', { fs: 12.5, w: 700 });
    const lab1 = T(sv, bx, 82, '簡單迴歸（只放評級）', { fs: 12.5 }), lab2 = T(sv, bx, 152, '多元迴歸（再控制其餘 6 欄）', { fs: 12.5, op: 0 });
    R(sv, bx, 90, bw, 22, { f: '#eef3fa', st: 'none', rx: 4 }); const b1 = R(sv, bx, 90, 0, 22, { f: C.accent, st: 'none', rx: 4 }); const t1 = T(sv, bx + 6, 106, '', { fs: 12.5, w: 700, c: '#fff' });
    const r2bg = R(sv, bx, 160, bw, 22, { f: '#eef3fa', st: 'none', rx: 4, op: 0 }); const b2 = R(sv, bx, 160, 0, 22, { f: C.accent, st: 'none', rx: 4 }); const t2 = T(sv, bx + 6, 176, '', { fs: 12.5, w: 700, c: C.accent });
    const sc = v => v / .0852 * bw;
    const cap = T(sv, bx, 222, '', { fs: 12.5, c: 'var(--muted)' }); const cap2 = T(sv, bx, 242, '', { fs: 12.5, c: 'var(--muted)' });
    void lab1;
    const frame = p => {
      const q1 = ease(clamp(p / .35, 0, 1)), q2 = ease(clamp((p - .45) / .4, 0, 1));
      ay.setAttribute('opacity', .55 * q1); b1.setAttribute('width', sc(.0852) * q1); t1.textContent = q1 > .5 ? '+0.0852（約 8.5 個百分點）' : '';
      oC.setAttribute('opacity', q2); oT.setAttribute('opacity', q2); ayo.setAttribute('opacity', .75 * q2); lab2.setAttribute('opacity', q2); r2bg.setAttribute('opacity', q2);
      const v = lerp(.0852, .0061, q2); b2.setAttribute('width', q2 > 0 ? sc(v) : 0); t2.setAttribute('x', bx + sc(v) + 6); t2.textContent = q2 > 0 ? `+${v.toFixed(4)}` + (q2 >= 1 ? '（約 0.6 個百分點）' : '') : '';
      cap.textContent = p < .45 ? '綠色重疊區：評級和入學機率一起變動的部分，' : '橘色區：評級和其他欄位「共享」的資訊，';
      cap2.textContent = p < .45 ? '簡單迴歸把這整塊都算在評級頭上。' : '多元迴歸不再算給評級——只剩綠色的獨有部分。';
    };
    const play = () => { if (anim) anim.stop(); anim = tween(5200, frame); };
    out.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 播放：從簡單迴歸到多元迴歸', play, 'primary')), sv.parentNode);
    out.append(note('係數縮小不代表評級「沒用」，而是評級好的學校，學生成績和推薦信通常也好——這部分資訊被重複計算了。多元迴歸的係數是「其他欄位都固定時」的條件關聯；仍然不是因果。'));
    out.append(src('係數為講義第 26 頁實算（入學資料去除完全重複列後 n = 503）；文氏圖面積為示意，不代表比例。'));
    box.append(out); frame(0); onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 第 08 節　偏誤與變異：重抽 20 次，曲線怎麼晃（講義第 43–45 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-bv'); if (!box) return;
    const f = x => 2 + 1.6 * Math.sin(2.6 * x + .3) + .6 * x;
    const NS = 20, n = 14, noise = .45;
    const sets = []; const r = rng(4521);
    for (let k = 0; k < NS; k++) { const d = []; for (let i = 0; i < n; i++) { const x = r() * 2; d.push([x, f(x) + randn(r) * noise]); } sets.push(d); }
    function solve(Aa, b) { const m = b.length; const M = Aa.map((row, i) => [...row, b[i]]); for (let c = 0; c < m; c++) { let p = c; for (let i = c + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < m; i++) if (i !== c) { const k = M[i][c] / M[c][c]; for (let j = c; j <= m; j++) M[i][j] -= k * M[c][j]; } } return M.map((row, i) => row[m] / row[i]); }
    function fit(d, deg) { const z = x => x - 1; const m = deg + 1; const XtX = Array.from({ length: m }, () => new Array(m).fill(0)), Xty = new Array(m).fill(0);
      d.forEach(([x, y]) => { const pw = []; for (let j = 0; j < m; j++) pw.push(Math.pow(z(x), j)); for (let a = 0; a < m; a++) { Xty[a] += pw[a] * y; for (let b = 0; b < m; b++) XtX[a][b] += pw[a] * pw[b]; } });
      for (let a = 0; a < m; a++) XtX[a][a] += 1e-6; const w = solve(XtX, Xty); return x => w.reduce((s2, c, j) => s2 + c * Math.pow(z(x), j), 0); }
    let deg = 1, anim = null; const out = h('div');
    function draw() {
      if (anim) anim.stop(); out.innerHTML = '';
      out.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, seg([['1', '1 次（直線）'], ['3', '3 次'], ['9', '9 次']], () => String(deg), v => deg = +v, draw)));
      const W = 840, H = 300, X = x => 40 + x / 2 * 470, Yv = y => 270 - (y + .5) / 6 * 250;
      const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      L(sv, 40, 270, 510, 270, { c: C.ink, w: 1 }); L(sv, 40, 20, 40, 270, { c: C.ink, w: 1 });
      const defs = s('defs', null, sv); const clip = s('clipPath', { id: 'bv-clip' }, defs); s('rect', { x: 40, y: 20, width: 470, height: 250 }, clip);
      const G = s('g', { 'clip-path': 'url(#bv-clip)' }, sv);
      const grid = []; for (let i = 0; i <= 80; i++) grid.push(i / 80 * 2);
      const fits = sets.map(d => fit(d, deg));
      const path = (fn) => grid.map((x, i) => (i ? 'L' : 'M') + X(x).toFixed(1) + ',' + Yv(clamp(fn(x), -2, 7)).toFixed(1)).join('');
      const curves = fits.map(fn => P(G, path(fn), { c: deg === 1 ? C.blue : deg === 3 ? C.accent : C.bad, w: 1.2, op: 0 }));
      const ptsG = s('g', null, G);
      P(G, path(f), { c: C.ink, w: 2.5, dash: '6 4' });
      const mean = x => fits.reduce((a, fn) => a + fn(x), 0) / NS;
      const meanP = P(G, path(mean), { c: C.amber, w: 3, op: 0 });
      // 偏誤² 與變異（在 x∈[0.1,1.9] 上平均）
      let b2 = 0, vv = 0, cnt = 0; grid.forEach(x => { if (x < .1 || x > 1.9) return; const m = mean(x); b2 += (m - f(x)) ** 2; vv += fits.reduce((a, fn) => a + (fn(x) - m) ** 2, 0) / NS; cnt++; }); b2 /= cnt; vv /= cnt;
      T(sv, 520, 40, '圖例', { fs: 12, w: 700, c: 'var(--muted)' });
      L(sv, 520, 58, 550, 58, { c: C.ink, w: 2.5, dash: '6 4' }); T(sv, 556, 62, '真實關係（模型看不到）', { fs: 12 });
      L(sv, 520, 80, 550, 80, { c: deg === 1 ? C.blue : deg === 3 ? C.accent : C.bad, w: 1.5 }); T(sv, 556, 84, '每一次抽樣訓練出的曲線', { fs: 12 });
      L(sv, 520, 102, 550, 102, { c: C.amber, w: 3 }); T(sv, 556, 106, '20 條曲線的平均', { fs: 12 });
      const cnt2 = T(sv, 520, 140, '', { fs: 13, w: 700 });
      const kb = T(sv, 520, 180, '', { fs: 13, w: 700, c: C.blue }), kv = T(sv, 520, 206, '', { fs: 13, w: 700, c: C.bad });
      T(sv, 520, 236, '偏誤²：平均曲線離真實關係多遠', { fs: 11.5, c: 'var(--muted)' }); T(sv, 520, 254, '變異：各條曲線彼此散得多開', { fs: 11.5, c: 'var(--muted)' });
      const frame = p => {
        const k = Math.min(NS, Math.floor(p * (NS + 2)));
        curves.forEach((c, i) => c.setAttribute('opacity', i < k ? (deg === 9 ? .45 : .5) : 0));
        ptsG.innerHTML = ''; const cur = sets[Math.min(k, NS - 1)]; if (p < 1) cur.forEach(([x, y]) => CI(ptsG, X(x), Yv(y), 3.5, { f: C.ink, op: .7 }));
        cnt2.textContent = `已抽樣 ${k} / ${NS} 次（每次 ${n} 位病人）`;
        meanP.setAttribute('opacity', p >= 1 ? 1 : 0);
        kb.textContent = p >= 1 ? `偏誤² ≈ ${b2.toFixed(2)}` : ''; kv.textContent = p >= 1 ? `變異 ≈ ${vv.toFixed(2)}` : '';
      };
      const play = () => { if (anim) anim.stop(); anim = tween(6000, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 重抽 20 次', play, 'primary')));
      const MSG = { 1: '直線每次都差不多（變異小），但平均起來也抓不到彎曲（偏誤大）——欠擬合。', 3: '3 次曲線平均起來貼近真實關係，各條之間也不太散——這就是甜蜜點附近。', 9: '9 次多項式平均起來很接近真實（偏誤小），但每換一批病人曲線就亂甩（變異大）——過擬合。' };
      out.append(note(MSG[deg] + ' 測試誤差 ≈ 偏誤² ＋ 變異 ＋ 無法消除的雜訊，所以太簡單、太複雜都會讓測試誤差變大。'));
      out.append(src('模擬資料：同一個真實關係抽 20 次樣本（每次 14 筆、雜訊標準差 0.45），每次重新擬合多項式；偏誤²與變異在瀏覽器即時計算。'));
      frame(0); onVisible(sv, play);
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     C. 第 10 節　Ridge 與 Lasso 的幾何：為什麼 Lasso 會把係數壓成 0（講義第 59 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-l1l2'); if (!box) return;
    const B = [2.0, 0.7], A = [[1, .55], [.55, 1.3]];
    const loss = (b1, b2) => { const d1 = b1 - B[0], d2 = b2 - B[1]; return A[0][0] * d1 * d1 + 2 * A[0][1] * d1 * d2 + A[1][1] * d2 * d2; };
    function opt(kind, t) {
      if ((kind === 'l2' ? Math.hypot(B[0], B[1]) : Math.abs(B[0]) + Math.abs(B[1])) <= t) return [...B];
      let best = null, bl = 1e9;
      for (let i = 0; i < 3600; i++) { const th = i / 3600 * 2 * Math.PI; let p;
        if (kind === 'l2') p = [t * Math.cos(th), t * Math.sin(th)];
        else { const c = Math.cos(th), s2 = Math.sin(th), k = t / (Math.abs(c) + Math.abs(s2)); p = [k * c, k * s2]; }
        const l = loss(p[0], p[1]); if (l < bl) { bl = l; best = p; } }
      return best;
    }
    let t = 2.8, anim = null; const out = h('div');
    const W = 840, H = 360; const sv = svgBox(wrap(), W, H);
    const pdefs = s('defs', null, sv);
    const panels = [['l2', 'Ridge（L2）：限制區是圓', 20], ['l1', 'Lasso（L1）：限制區是菱形', 430]];
    const els = panels.map(([kind, title, ox]) => {
      const cx = ox + 120, cy = 245, S = 62; const cpid = 'l1l2-' + kind; const cpe = s('clipPath', { id: cpid }, pdefs); s('rect', { x: ox, y: 80, width: 400, height: 275 }, cpe); const PG = s('g', { 'clip-path': `url(#${cpid})` }, sv); const X = v => cx + v * S, Yp = v => cy - v * S;
      T(sv, ox + 10, 22, title, { fs: 13, w: 700, c: kind === 'l2' ? C.blue : C.accent });
      L(sv, X(-1.3), cy, X(3.2), cy, { c: C.ink, w: 1 }); L(sv, cx, Yp(-1.4), cx, Yp(2.5), { c: C.ink, w: 1 });
      T(sv, X(3.2), cy + 16, 'b₁', { a: 'end', fs: 12, c: 'var(--muted)' }); T(sv, cx + 6, Yp(2.4), 'b₂', { fs: 12, c: 'var(--muted)' });
      const region = s('path', { d: '', fill: kind === 'l2' ? 'rgba(43,108,176,.15)' : 'rgba(13,107,103,.15)', stroke: kind === 'l2' ? C.blue : C.accent, 'stroke-width': 2 }, sv);
      const ell = s('path', { d: '', fill: 'none', stroke: C.amber, 'stroke-width': 1.6 }, PG);
      CI(sv, X(B[0]), Yp(B[1]), 5, { f: C.amber }); T(sv, X(B[0]) + 8, Yp(B[1]) - 6, 'OLS 解', { fs: 11.5, c: C.amber, w: 700 });
      const dot = CI(sv, 0, 0, 7, { f: C.bad, st: '#fff', sw: 2 });
      const rd = T(sv, ox + 10, 46, '', { fs: 13, w: 700 });
      const zero = T(sv, ox + 10, 66, '', { fs: 12.5, w: 700, c: C.bad });
      return { kind, X, Yp, region, ell, dot, rd, zero };
    });
    function render() {
      els.forEach(e => {
        const p = opt(e.kind, t);
        e.region.setAttribute('d', e.kind === 'l2' ? `M${e.X(t)},${e.Yp(0)} A${t * 62},${t * 62} 0 1 0 ${e.X(-t)},${e.Yp(0)} A${t * 62},${t * 62} 0 1 0 ${e.X(t)},${e.Yp(0)}Z` : `M${e.X(t)},${e.Yp(0)} L${e.X(0)},${e.Yp(t)} L${e.X(-t)},${e.Yp(0)} L${e.X(0)},${e.Yp(-t)}Z`);
        const c = loss(p[0], p[1]); let d = '';
        if (c > 1e-9) for (let i = 0; i <= 120; i++) { const th = i / 120 * 2 * Math.PI, u = [Math.cos(th), Math.sin(th)], q = A[0][0] * u[0] * u[0] + 2 * A[0][1] * u[0] * u[1] + A[1][1] * u[1] * u[1], rr = Math.sqrt(c / q); d += (i ? 'L' : 'M') + e.X(B[0] + rr * u[0]).toFixed(1) + ',' + e.Yp(B[1] + rr * u[1]).toFixed(1); }
        e.ell.setAttribute('d', d);
        e.dot.setAttribute('cx', e.X(p[0])); e.dot.setAttribute('cy', e.Yp(p[1]));
        const z2 = Math.abs(p[1]) < .02;
        e.rd.textContent = `b₁ = ${p[0].toFixed(2)}　b₂ = ${z2 && e.kind === 'l1' ? '0.00' : p[1].toFixed(2)}`;
        e.zero.textContent = e.kind === 'l1' && z2 ? '★ 碰到菱形的尖角：b₂ 被壓成 0（自動刪掉這個變數）' : e.kind === 'l2' && Math.abs(p[1]) < .25 && t < 2.1 ? 'b₂ 變小，但不會剛好是 0' : '';
      });
    }
    const sl = slider('限制預算 t（越小＝懲罰 λ 越大）', .3, 2.8, .05, () => t, v => t = v, render, v => (+v).toFixed(2));
    const play = () => { if (anim) anim.stop(); anim = tween(5000, p => { t = 2.8 - 2.5 * ease(p); render(); const inp = sl.querySelector('input'), val = sl.querySelector('.val'); if (inp) inp.value = t; if (val) val.textContent = t.toFixed(2); }); };
    out.append(h('div', { class: 'row', style: { gap: '12px', flexWrap: 'wrap' } }, btn('▶ 播放：把限制慢慢收緊', play, 'primary'), sl), sv.parentNode);
    out.append(note('橘色橢圓是「誤差一樣大」的等高線，紅點是在限制區內誤差最小的位置——也就是等高線第一次碰到限制區的地方。圓沒有尖角，碰到的點兩個係數通常都不是 0；菱形的尖角落在座標軸上，等高線很容易先碰到尖角，於是某個係數剛好變成 0。這就是 Lasso 能「選變數」、Ridge 只會「縮小」的原因。'));
    out.append(src('示意：OLS 解設為 (2.0, 0.7)，等高線形狀固定；紅點以數值搜尋限制區邊界上誤差最小的位置。實務上 λ 用交叉驗證選，正則化前要先標準化。'));
    box.append(out); render(); onVisible(sv, play);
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
