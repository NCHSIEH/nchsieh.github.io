/* M10 逐步動畫（2026-12-30）：w-metr、w-calc 的 21 組測試、w-egfr、w-git、w-guard
   資料、判斷與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, C, seg, slider, check, svgBox } = U, { tween, lerp, player, autoplay } = Motion, M = window.M10, { row, lbl, nt, ttl, pre } = M;
  const INK = '#14274a', OR = '#e08a2c', GR = '#93a3b8', RM = Motion.RM;
  document.head.append(h('style', null, `
.m10-w{overflow-x:auto}.m10-w svg.chart{min-width:560px}
#w-calc .m10-t td{font-size:12.5px;text-align:left;font-weight:400;height:54px;padding-block:3px;transition:background .25s}
#w-calc .m10-t td:first-child{font-weight:600;white-space:nowrap}
#w-calc .m10-t{table-layout:fixed;width:100%;min-width:436px}#w-calc .m10-t th:first-child{width:58px}#w-calc .m10-t small{display:block;font-size:12px;margin-left:-6px;white-space:nowrap}
#w-calc .m10-t tr>:first-child{position:sticky;left:0;z-index:1;background:#eaf1fa}
#w-calc .m10-t td.wait{color:#93a3b8;background:#fff}
#w-calc .m10-t td.cur{box-shadow:inset 0 0 0 2.5px ${OR}}
@media(min-width:900px) and (max-width:1260px){#w-calc .grid2.stage{grid-template-columns:440px minmax(0,1fr)}}
.m10-mx{display:grid;grid-template-columns:minmax(122px,1.5fr) repeat(5,minmax(30px,1fr));gap:3px;font-size:12.5px}
.m10-mx>.c{text-align:center;border-radius:4px;font-weight:700;padding:1px 0}
.m10-mx>.me{outline:1.5px solid ${INK}}
.m10-mx>.cur{outline:2.5px solid ${OR}}
.m10-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--muted);margin-top:4px}
.m10-git{display:grid;grid-template-columns:minmax(104px,1.35fr) repeat(4,minmax(44px,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff;font-size:13.5px;align-content:start}
.m10-git>div{padding:5px 6px;border-top:1px solid #e6edf7;min-height:34px;display:flex;align-items:center;justify-content:center;min-width:0}
.m10-git>.hd{border-top:0;background:#eaf1fa;flex-direction:column;text-align:center;line-height:1.35;font-weight:700;color:#2b4468}
.m10-git>.hd small{font-weight:400;font-size:12px}
.m10-git>.nm{justify-content:flex-start;font-family:var(--mono);font-size:12.5px;overflow-wrap:anywhere;line-height:1.3}
.m10-git>.c4{background:#fbf6f0}.m10-git>.hd.c4{background:#fbe9dc}
.m10-git>.on{background:#fff3df}.m10-git>.hd.on{background:#ffe2b8}
.m10-git .tk{display:inline-block;width:24px;height:20px;border-radius:5px;background:#2c67b5;color:#fff;font-size:12px;font-weight:700;line-height:20px;text-align:center;position:relative;z-index:1}
.m10-git .tk.bad{background:#bc3838}
.m10-git .ig{font-size:12px;color:#8294ad}
.m10-git>.ft{font-size:12.5px;line-height:1.45;color:var(--muted);overflow-wrap:anywhere;text-align:center}
@media(max-width:620px){.m10-git>.hd small{display:none}.m10-git>.hd,.m10-git{font-size:12px}.m10-git>.nm{font-size:11.5px}.m10-git>div{padding:4px 3px}}
.m10-g{display:grid;gap:6px}
.m10-g>div{border-left:4px solid;border-radius:6px;padding:6px 10px;font-size:14px;transition:opacity .3s,box-shadow .3s}
.m10-g>.off{opacity:0}.m10-g>.cur{box-shadow:0 0 0 2px ${OR}}
#w-guard pre span{display:block;border-radius:4px;padding:0 4px;margin:0 -4px;transition:background .3s}
#w-guard pre span.cur{background:#3a4d74}
#w-metr .m10-in{display:flex;gap:8px 18px;flex-wrap:wrap;align-items:center;margin-bottom:6px}`));
  const HALO = 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;';
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || INK};${o.m ? 'font-family:var(--mono);' : ''}${o.halo ? HALO : ''}` }, g);
  const lines = (el, ...a) => { el.innerHTML = ''; a.filter(Boolean).forEach(x => el.append(h('div', null, ...(Array.isArray(x) ? x : [x])))); };
  const kpi = (k, v, c) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v));
  /* 量出每一步最高的文字框並固定高度，播放時版面不跳動 */
  function lock(els, count, get, set, back) {
    let w = 0; els.forEach(e => { if (e.tagName === 'DIV' && !e.className) e.style.display = 'flow-root'; });
    const go = () => { const q = els[0].clientWidth; if (!q || q === w) return; w = q; const k = get(), mx = els.map(() => 0); els.forEach(e => e.style.minHeight = ''); for (let i = 0; i < count(); i++) { set(i); els.forEach((e, j) => mx[j] = Math.max(mx[j], e.offsetHeight)); } els.forEach((e, j) => e.style.minHeight = mx[j] + 'px'); if (back) back(); else set(k); };
    if ('ResizeObserver' in window) new ResizeObserver(go).observe(els[0]);
    return () => { w = 0; go(); };
  }
  /* 手機上圖比畫面寬時，自動捲到目前的位置（f：0–1 的橫向比例） */
  function follow(w, f, anim) { if (w.scrollWidth > w.clientWidth + 4) w.scrollTo({ left: f * w.scrollWidth - w.clientWidth / 2, behavior: anim && !RM ? 'smooth' : 'auto' }); }

  // ================= P03 METR：先猜，再逐條揭曉 =================
  (function () {
    const BARS = M.metr, NAR = innerWidth < 620, W = NAR ? 400 : 640, RH = 34, LW = NAR ? 130 : 170, FS = NAR ? 13.5 : 12.5, n = BARS.length + 1, H = n * RH + 30;
    let guess = -20, fi = 0, an = null;
    /* 揭曉順序：你的猜測 → 四個預測 → 實際測量 */
    const ORD = [5, 0, 1, 2, 3, 4], val = i => i === 5 ? guess : BARS[i][1], name = i => i === 5 ? '你的猜測' : BARS[i][0], sg = v => (v > 0 ? '+' : '') + v + '%', col = i => i === 4 ? C.bad : i === 5 ? OR : GR;
    const btn = h('button', { class: 'btn primary', onclick: () => { if (fi) { p.stop(); p.go(0); } else p.play(); } }), ch = h('div'), sv = svgBox(ch, W, H), x = U.scale(-60, 40, LW, W - (NAR ? 34 : 50)), msg = h('div', { class: 'note', style: { marginTop: '10px' } });
    [-60, -40, -20, 0, 20, 40].forEach(t => { s('line', { x1: x(t), x2: x(t), y1: 6, y2: H - 22, class: t ? 'grid' : 'axis' }, sv); T(sv, x(t), H - 6, sg(t), { a: 'middle', f: FS, c: '#4a5b75' }); });
    const R = ORD.map((_, i) => { const y = 10 + i * RH; return { t: T(sv, LW - 8, y + 18, name(i), { a: 'end', f: FS, w: i >= 4 ? 700 : 400 }), r: s('rect', { x: x(0), y: y + 3, width: 0, height: RH - 12, rx: 3, fill: col(i) }, sv), v: T(sv, 0, y + 18, '', { f: FS, m: 1, w: 700, halo: 1 }) }; });
    function bar(i, q) { const v = val(i) * q, o = R[i]; o.r.setAttribute('x', Math.min(x(0), x(v))); o.r.setAttribute('width', Math.abs(x(v) - x(0))); const inn = val(i) < -44, rt = val(i) >= 0 || inn; o.v.setAttribute('x', rt ? x(v) + 6 : x(v) - 6); o.v.setAttribute('text-anchor', rt ? 'start' : 'end'); o.v.textContent = q ? sg(val(i)) : ''; }
    const STEP = ['', () => `你猜 ${sg(guess)}。負值代表變快，正值代表變慢。接著看專家怎麼猜。`, () => '經濟學專家預測會快 39%。', () => '機器學習專家預測會快 38%，和經濟學專家差不多。', () => '開發者動手前，預測自己會快 24%。', () => '做完之後再問一次，開發者仍覺得自己快了 20%。最後看碼表量到的結果。'];
    function show(anim) {
      if (an) an.stop(); ORD.forEach((b, k) => bar(b, k < fi ? 1 : 0)); const now = ORD[fi - 1];
      R.forEach((o, i) => o.t.style.fill = i === now ? '#b84c14' : INK);
      if (fi && anim) an = tween(650, q => bar(now, q)); btn.textContent = fi ? '再猜一次' : '揭曉結果'; msg.className = 'note' + (fi === 6 ? ' warn' : '');
      msg.innerHTML = '';
      if (!fi) msg.append('實驗設計：16 位有經驗的開源軟體開發者，在自己長期維護的大型專案上完成 246 個真實任務；每個任務隨機分成「可以用 AI」或「不能用 AI」，記錄實際花費的時間。用的是 2025 年初的工具（Cursor Pro 搭配 Claude 3.5／3.7 Sonnet）。拖動上面的滑桿，按「揭曉結果」。');
      else if (fi < 6) msg.append(STEP[fi]());
      else msg.append(h('b', null, '看懂了什麼：'), `所有人都預測 AI 會讓任務變快 20–39%，連開發者自己做完後都覺得快了 20%——實際測量卻是慢了 19%。主觀感受和客觀測量差了將近 40 個百分點。${guess > 0 ? '你猜對了方向，和大多數專家不同。' : guess === 0 ? '你猜不變，比大多數專家保守。' : guess > -20 ? `你猜 ${guess}%，方向和專家一樣，但幅度比較小。` : guess >= -39 ? `你猜 ${guess}%，和大多數專家一樣。` : `你猜 ${guess}%，比專家還樂觀。`}這不代表 AI 沒用：研究對象是在自己非常熟悉的大型專案上工作的資深開發者，工具也是 2025 年初的版本；對不熟悉的程式語言、小型新專案，結果可能完全不同。METR 在 2026 年 2 月更新：後來的工具可能已經讓開發者變快，但資料有選樣問題，證據還很弱。所以寫自學紀錄時，請記下實際花的時間，不要只憑感覺。`);
    }
    const p = player({ count: () => 7, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i === 5 ? 1900 : 1300 });
    $('#w-metr').prepend(h('div', { class: 'm10-in' }, slider('先猜：允許用 AI 後，完成任務的時間會變多少？', -60, 40, 1, () => guess, v => { guess = v; }, () => { p.stop(); show(false); }, sg), btn), p.el, h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginBottom: '4px' } }, '負值＝AI 讓任務變快（時間縮短）、正值＝變慢'), ch, msg);
    lock([msg], () => 7, () => fi, i => { fi = i; show(false); }); show(false);
  })();

  // ================= P11 試算器：21 種組合逐格測 =================
  (function () {
    let fi = 0, D = null, key = null; const IDS = ['一般戶', '第 2 類', '第 1 類'], RT = { '一般戶': '16%', '第 2 類': '5%', '第 1 類': '0%' };
    const tb = h('table', { class: 'dt m10-t' }, h('tr', null, h('th', null, '等級'), IDS.map(I => h('th', null, I)))), cells = [];
    [2, 3, 4, 5, 6, 7, 8].forEach(L => tb.append(h('tr', null, h('td', null, `第 ${L} 級`), IDS.map(() => { const c = h('td'); cells.push(c); return c; }))));
    const calc = h('div', { class: 'mv-calc tall' }), kp = h('div', { class: 'kpi' }), msg = h('div'), left = h('div', { class: 'tscroll' }, tb);
    function show() {
      if (!D) return; const N = D.length, bad = D.slice(0, fi).filter(t => !t.ok), ok = fi - bad.length, t = D[fi - 1];
      D.forEach((q, i) => { const c = cells[i]; c.className = i < fi ? (q.ok ? 'ok' : 'miss') : 'wait'; if (i === fi - 1 && fi < N) c.classList.add('cur'); c.innerHTML = ''; if (i >= fi) c.append('未測'); else if (q.ok) c.append('✓ ' + q.got); else c.append(`✗ ${q.got}`, h('small', null, `（應為 ${q.exp}）`)); });
      if (!t) lines(calc, h('b', null, '準備開始'), '7 個等級 × 3 種身分別＝21 組。', '每一格都是「每月額度／自付額」。');
      else lines(calc, h('b', null, `第 ${fi} 組：第 ${t.L} 級、${t.I}`), ['講義：', h('span', { class: 'm' }, t.exp), t.I === '第 1 類' ? '（自付 0）' : `（額度 × ${RT[t.I]}）`], ['程式：', h('span', { class: 'm' }, t.got)], h('b', { style: { color: t.ok ? '#8fe3b0' : '#ffb3a6' } }, t.ok ? '✓ 一樣，通過' : '✗ 不一樣，記下來'));
      kp.innerHTML = ''; kp.append(kpi('已測', `${fi} / ${N}`), kpi('通過', `${ok} / ${fi === N ? N : fi}`, bad.length ? 'bad' : fi ? 'good' : ''), kpi('不通過', bad.length + ' 組', bad.length ? 'bad' : ''));
      if (fi === N) left.scrollTo({ left: 0, behavior: RM ? 'auto' : 'smooth' }); else if (t) follow(left, (58 + ((fi - 1) % 3 + .5) * 126) / 436, true);
      msg.innerHTML = ''; const all = D.filter(q => !q.ok);
      msg.append(fi < N ? nt(bad.length ? '測到不一樣的格子先記下來，繼續測完。錯在哪幾格，常常就說明了原因。' : '手動點只會試兩三格。每一格都測，才看得到錯在哪裡。') : nt(all.length ? `${all.length} 組錯誤${all.some(q => q.L === 8) ? '：第 8 級全錯——典型的邊界錯誤（查表用 < 而不是 <=）' : ''}${all.some(q => q.I === '第 1 類' && q.L !== 8) ? '；第 1 類的自付額不是 0' : ''}。把「現象」貼給 AI，不要直接叫它「改成 0」。` : '21 組全部正確。別忘了還有：手機畫面、什麼都不選就按、免責聲明。', all.length ? 'bad' : ''));
    }
    const p = player({ count: () => 22, get: () => fi, set: i => { fi = i; show(); }, ms: () => 520 });
    const el = h('div', { style: { marginTop: '8px' } }, p.el, h('div', { class: 'grid2 stage' }, left, h('div', null, calc, kp, msg)));
    const relock = lock([calc, msg, left], () => D ? 22 : 0, () => fi, i => { fi = i; show(); });
    /* 同一次測試重畫時保留進度；按「跑 21 種組合」或換版本才重新開始 */
    M.sweep = data => { if (data !== key) { key = D = data; p.stop(); fi = RM ? 21 : 0; show(); p.sync(); requestAnimationFrame(() => { relock(); if (!RM && el.isConnected) p.play(); }); } return el; };
    M.sweepOff = () => { p.stop(); key = null; };
  })();

  // ================= P11 eGFR：8 個手寫測試 → 一萬組隨機輸入 =================
  (function () {
    const { V, RES, HAND, RAND, reference, stage } = M.egfr, NS = [10, 30, 100, 300, 1000, 3000, RAND.length], N = 9 + NS.length, pc = v => (v * 100).toFixed(1) + '%';
    let vi = 2, sex = 'F', fi = 0;
    /* 每個版本先算好各批的累計數字 */
    const CUM = V.map(v => { const out = []; let bad = 0, mis = 0, dang = 0, maxE = 0; const pts = { F: [], M: [] }; RAND.forEach(([s0, a, c], k) => { const r0 = reference(s0, a, c), e = v.f(s0, a, c); if (Math.abs(e - r0) > 1) bad++; if (stage(e) !== stage(r0)) { mis++; if (e > r0) dang++; pts[s0].push([k, a, c]); } maxE = Math.max(maxE, Math.abs((e - r0) / r0)); if (NS.includes(k + 1)) out.push({ n: k + 1, bad: bad / (k + 1), mis: mis / (k + 1), m: mis, dang: dang / (k + 1), maxE }); }); return { out, pts }; });
    const code = h('div', { style: { fontFamily: 'var(--mono)', fontSize: '13px', background: '#edf2f9', borderRadius: '6px', padding: '6px 10px', marginBottom: '10px' } }), kp = h('div', { class: 'kpi', style: { marginBottom: '10px' } }), calc = h('div', { class: 'mv-calc' }), mx = h('div', { class: 'm10-mx' }), cap = h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginBottom: '4px' } }), fix = h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginTop: '6px' } }), msg = h('div');
    const W = 420, H = 270, ml = 40, mb = 30, nx = 39, ny = 30, cw = (W - ml - 8) / nx, chh = (H - mb - 8) / ny, bx = h('div'), sv = svgBox(bx, W, H), heat = s('g', null, sv), HR = [];
    const X = a => ml + (a - 18) / 2 * cw, Y = c => 8 + (ny - Math.log(c / .4) / Math.log(10) * ny) * chh;
    s('defs', null, sv).append(s('clipPath', { id: 'm10-cp' }, sv)); const cp = sv.querySelector('#m10-cp'); s('rect', { x: ml, y: 8, width: nx * cw, height: ny * chh }, cp);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) HR.push([18 + i * 2, Math.exp(Math.log(.4) + (j + .5) / ny * Math.log(10)), s('rect', { x: ml + i * cw, y: 8 + (ny - 1 - j) * chh, width: cw + .3, height: chh + .3 }, heat)]);
    const dots = s('path', { fill: 'none', stroke: INK, 'stroke-width': 3.2, 'stroke-linecap': 'round', 'clip-path': 'url(#m10-cp)' }, sv);
    const HD = HAND.map(([s0, a, c]) => s('circle', { cx: X(a), cy: Y(c), r: 6, 'stroke-width': 2.2 }, sv));
    [20, 40, 60, 80].forEach(a => T(sv, X(a), H - 12, a + ' 歲', { a: 'middle', f: 12.5, c: '#4a5b75' })); [.5, 1, 2, 4].forEach(c => T(sv, ml - 4, Y(c) + 4, c, { a: 'end', f: 12.5, c: '#4a5b75' }));
    function paint() { const v = V[vi]; HR.forEach(([age, scr, r]) => { const r0 = reference(sex, age, scr), d = (v.f(sex, age, scr) - r0) / r0, t = Math.min(1, Math.abs(d) / .1); r.setAttribute('fill', Math.abs(d) < .005 ? '#eef3fa' : d > 0 ? `rgba(188,56,56,${.15 + .85 * t})` : `rgba(44,103,181,${.15 + .85 * t})`); });
      code.textContent = v.code; cap.textContent = `${v.n}的誤差熱圖（${sex === 'F' ? '女性' : '男性'}）：橫軸年齡、縱軸肌酸酐；紅＝高估、藍＝低估（誤差 10% 以上為最深色）`; fix.textContent = v.fix ? '使用者回報 → ' + v.fix : '\u00a0'; }
    /* 圖上只畫目前性別、肌酸酐 4 以下的判錯輸入 */
    const seen = b => { const me = sex === 'F' ? '女性' : '男性', ot = sex === 'F' ? '男性' : '女性', q = CUM[vi].pts[sex].filter(z => z[0] < b.n), k = q.filter(z => z[2] <= 4).length; return !q.length ? `判錯的都是${ot}，切換上方的「${ot}」才看得到小點。` : !k ? `其中${me} ${q.length} 組，肌酸酐都超過 4，不在圖上。` : `其中${me} ${q.length.toLocaleString()} 組，圖上的深藍小點就是。`; };
    function show() {
      const r = RES[vi], v = V[vi], hd = Math.min(fi, 8), b = fi > 8 ? CUM[vi].out[fi - 9] : null, end = fi === N - 1, okN = r.hand.slice(0, hd).filter(Boolean).length;
      kp.innerHTML = ''; const nn = end ? '一萬組隨機輸入' : b ? `隨機輸入 ${b.n.toLocaleString()} 組` : '隨機輸入', D = '—';
      kp.append(kpi('手寫 8 個測試（看 G 分類）', hd < 8 ? `${okN} / ${hd} 通過` : `${okN} / 8 通過`, !hd ? '' : okN === hd ? 'good' : 'bad'), kpi(nn + '：誤差 > 1', b ? pc(b.bad) : D, b ? (b.bad > .01 ? 'bad' : 'good') : ''), kpi('G 分類判錯', b ? (b.mis * 100).toFixed(2) + '%' : D, b ? (b.mis > .005 ? 'bad' : 'good') : ''), kpi('高估且錯類／全部', b ? pc(b.dang) : D, b && b.dang > .005 ? 'bad' : ''), kpi('最大相對誤差', b ? (b.maxE * 100).toFixed(0) + '%' : D));
      mx.innerHTML = ''; mx.append(h('b', null, '性別・年齡・肌酸酐'), ...V.map((q, i) => h('b', { style: { textAlign: 'center', color: i === vi ? C.accent : 'inherit' } }, 'v' + (i + 1))));
      HAND.forEach(([s0, a, c], t) => { mx.append(h('div', { style: { fontFamily: 'var(--mono)' } }, `${s0 === 'F' ? '女' : '男'} ${a} 歲 ${c}`)); RES.forEach((rr, i) => { const me = i === vi, seen = !me || t < hd; mx.append(h('div', { class: 'c' + (me ? (t === fi - 1 ? ' cur' : ' me') : ''), style: { background: !seen ? '#fff' : rr.hand[t] ? '#e3f1e8' : '#fbe3df', color: !seen ? '#93a3b8' : rr.hand[t] ? C.good : C.bad, opacity: me ? 1 : .55 } }, seen ? (rr.hand[t] ? '✓' : '✗') : '·')); }); });
      mx.append(h('b', null, '一萬組分類錯'), ...RES.map((rr, i) => h('div', { style: { textAlign: 'center', fontFamily: 'var(--mono)', fontSize: '11.5px', opacity: i === vi ? 1 : .7, color: i === vi && !end ? '#93a3b8' : rr.mis > .005 ? C.bad : C.good, fontWeight: i === vi ? 700 : 400 } }, i === vi && !end ? '未測完' : pc(rr.mis))));
      HD.forEach((c, k) => { const on = k < hd, same = HAND[k][0] === sex, ok = r.hand[k], cl = ok ? C.good : C.bad; c.setAttribute('visibility', on ? 'visible' : 'hidden'); c.setAttribute('fill', same ? cl : '#fff'); c.setAttribute('stroke', same ? '#fff' : cl); c.setAttribute('r', k === fi - 1 ? 9 : 6); });
      dots.setAttribute('d', b ? CUM[vi].pts[sex].filter(q => q[0] < b.n).map(q => `M${X(q[1]).toFixed(1)} ${Y(q[2]).toFixed(1)}h.01`).join('') : '');
      if (!fi) lines(calc, h('b', null, '準備開始'), '先跑 8 個手寫測試，再跑一萬組隨機輸入。', '答案和參考實作的 G 分類一樣才算通過。');
      else if (fi < 9) { const [s0, a, c] = HAND[fi - 1], e = v.f(s0, a, c), r0 = reference(s0, a, c); lines(calc, h('b', null, `手寫測試 ${fi}／8：${s0 === 'F' ? '女' : '男'} ${a} 歲，肌酸酐 ${c}`), ['參考實作：', h('span', { class: 'm' }, `${r0.toFixed(1)} → ${stage(r0)}`)], [`${v.n}：`, h('span', { class: 'm' }, `${e.toFixed(1)} → ${stage(e)}`), r.hand[fi - 1] ? '　✓ 分類相同' : '　✗ 分類不同']); }
      else lines(calc, h('b', null, `隨機輸入：已測 ${b.n.toLocaleString()} 組`), `G 分類判錯 ${b.m.toLocaleString()} 組（${(b.mis * 100).toFixed(2)}%）`, b.m ? seen(b) : '沒有任何一組判錯，圖上沒有小點。');
      const miss = 8 - r.hand.filter(Boolean).length; let m;
      if (!end) m = fi < 9 ? '手寫測試好寫也好懂，但只有 8 筆，圖上沒有圓點的地方都沒測到。' : r.mis ? '輸入越多，判錯的比例越穩定，也越看得出判錯集中在哪裡。' : '輸入越多，越能確定沒有漏掉的錯。';
      else if (vi === 2) m = `第 3 版最難發現：8 個手寫測試全部通過（只看 G 分類），一萬組隨機輸入卻有 ${(r.mis * 100).toFixed(2) + '%'} G 分類判錯——0.9938 被打成 0.993，誤差隨年齡越來越大（熱圖越往右越藍），只有接近分類邊界的病人才會被分錯。手動挑幾個數字試，很難剛好挑到。`;
      else if (vi === 1) m = `第 2 版：肌酸酐高於 ${sex === 'F' ? '0.7' : '0.9'} 時本來該往下修正的項完全失效（熱圖上半部全紅），高估最多 ${(r.maxE * 100).toFixed(0)}%；${pc(r.dang)} 的輸入同時出現高估與分類錯誤。注意它是在「修第 1 版」時引入的：AI 改 A 壞 B，所以每次修改後都要重跑全部測試（回歸測試）。`;
      else if (vi === 3) m = `第 4 版：parseInt 把 1.9 變成 1、0.8 變成 0（程式再補成 0.1），熱圖出現一條條色帶。手寫測試有 ${miss} 個沒過，算是容易抓的錯；但如果你的手寫測試剛好都用整數肌酸酐，就會全部通過。`;
      else if (vi === 0) m = `第 1 版：男女常數寫反。女性高估、男性低估（切換熱圖看兩邊顏色相反），手寫測試抓到 ${miss} 個。`;
      else m = '第 5 版與參考實作一致：手寫測試與一萬組隨機輸入全部通過。做法要點：①先寫一個你信得過的參考版本（或用公開計算器的結果）②請 AI 寫函式時也寫測試 ③每改一次就重跑全部測試 ④隨機輸入 + 邊界值（G 分類切點、男女、極端年齡）一起測。';
      msg.innerHTML = ''; msg.append(h('div', { class: 'note' + (end && vi < 4 ? ' warn' : ''), style: { marginTop: '10px' } }, end ? h('b', null, '看懂了什麼：') : '', m));
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(); }, ms: i => i < 8 ? 800 : i === 8 ? 1500 : 1000 });
    const NAR = innerWidth < 760, mxb = h('div', null, h('div', { style: { fontSize: '13px', color: 'var(--muted)', margin: '8px 0 4px' } }, '手寫測試 × 五個版本（✓＝G 分類和參考實作一樣）'), mx);
    const reset = () => { p.stop(); fi = N - 1; paint(); show(); p.sync(); relock(); };
    $('#w-egfr').prepend(h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', marginBottom: '10px' } }, lbl('版本'), seg(V.map((v, i) => [i, v.n]), () => vi, v => vi = v, reset), lbl('熱圖顯示'), seg([['F', '女性'], ['M', '男性']], () => sex, v => sex = v, () => { p.stop(); paint(); show(); })), code, p.el, kp,
      h('div', { class: 'grid2', style: { gap: '18px', alignItems: 'start' } }, h('div', null, calc, NAR ? '' : mxb), h('div', null, cap, bx, h('div', { class: 'm10-leg' }, h('span', null, h('i', { class: 'dot', style: { background: C.good } }), '手寫測試通過'), h('span', null, h('i', { class: 'dot', style: { background: C.bad } }), '手寫測試沒過'), h('span', null, '空心＝另一個性別'), h('span', null, h('i', { class: 'dot', style: { background: INK, width: '6px', height: '6px', verticalAlign: '2px' } }), '隨機輸入判錯（圖只畫到肌酸酐 4）'))), NAR ? mxb : ''), fix, msg);
    const relock = lock([msg, calc, kp], () => N, () => fi, i => { fi = i; show(); });
    if (RM) fi = N - 1; paint(); show(); p.sync(); autoplay(bx, p);
  })();

  // ================= P13 Git：檔案一格一格往右搬 =================
  (function () {
    const F = [['index.html', 0], ['src/App.jsx', 0], ['package.json', 0], ['node_modules/', 'size'], ['dist/', 'size'], ['.env', 'key'], ['data/real_cases.csv', 'real']], IG = ['node_modules/', 'dist/', '.env', 'data/real_cases.csv'], MSG = '初始版本：長照給付試算器';
    const isBad = x => ['.env', 'data/real_cases.csv', 'node_modules/'].includes(x), kind = f => F.find(x => x[0] === f)[1];
    const S0 = () => ({ ign: {}, un: {}, rmv: 0, staged: [], commits: [], remote: [], leaked: [], log: [], act: '', col: 0 });
    const cp = o => ({ ign: { ...o.ign }, un: { ...o.un }, rmv: o.rmv, staged: o.staged.slice(), commits: o.commits.slice(), remote: o.remote.slice(), leaked: o.leaked.slice(), log: o.log.slice(), act: '', col: 0 });
    let msgV = MSG;
    /* 進過暫存區或 commit 的檔案就是「已追蹤」，加進 .gitignore 也不會停止追蹤，要 git rm --cached */
    const track = (o, f) => o.staged.includes(f) || (!o.un[f] && [...o.commits, ...o.remote].some(c => c.f.includes(f)));
    const OP = {
      ign(o, k, v) { o.ign[k] = v; o.act = 'ign'; o.col = 0; },
      ignAll(o) { IG.forEach(k => o.ign[k] = true); o.act = 'ign'; },
      add(o) { o.staged = F.map(f => f[0]).filter(f => !o.ign[f] || o.staged.includes(f)); o.staged.forEach(f => delete o.un[f]); o.log.push(`$ git add .  → 暫存 ${o.staged.length} 項`); o.act = 'add'; o.col = 2; },
      rm(o) { const L = IG.filter(f => o.ign[f] && track(o, f)); if (!L.length) { o.log.push('$ git rm -r --cached → 沒有「已排除、但還在追蹤」的檔案'); o.act = 'none'; return; } L.forEach(f => { if ([...o.commits, ...o.remote].some(c => c.f.includes(f))) o.rmv++; o.un[f] = true; }); o.staged = o.staged.filter(f => !L.includes(f)); o.log.push(`$ git rm -r --cached ${L.join(' ')}  → 停止追蹤 ${L.length} 項，檔案還在電腦`); o.act = 'rm'; o.col = 1; },
      commit(o, m = msgV) { if (!o.staged.length && !o.rmv) { o.log.push('$ git commit → nothing to commit（先 git add）'); o.act = 'none'; return; } o.commits.push({ m, f: o.staged.slice() }); o.log.push(`$ git commit -m "${m}"${/^\s*(update|修改|改)\s*$/i.test(m) ? '  ⚠ 訊息太模糊，之後找問題靠它' : ''}`); o.staged = []; o.rmv = 0; o.act = 'commit'; o.col = 3; },
      push(o) { if (!o.commits.length) { o.log.push('$ git push → 沒有新的 commit'); o.act = 'none'; return; } o.commits.forEach(c => { o.remote.push(c); c.f.forEach(f => { const t = kind(f); if ((t === 'key' || t === 'real') && !o.leaked.includes(f)) o.leaked.push(f); }); }); o.log.push(`$ git push → 推上 ${o.commits.length} 個 commit`); o.commits = []; o.act = 'push'; o.col = 4; }
    };
    const run = list => { const H = [S0()]; list.forEach(([k, ...a]) => { const o = cp(H[H.length - 1]); OP[k](o, ...a); H.push(o); }); return H; };
    const PRE = { bad: () => run([['add'], ['commit', MSG], ['push'], ['ignAll'], ['rm'], ['add'], ['commit', '補上 .gitignore'], ['push']]), good: () => run([['ignAll'], ['add'], ['commit', MSG], ['push']]) };
    const LONG = PRE.bad(); let mode = 'bad', H = PRE.bad(), fi = RM ? H.length - 1 : 0, last = -1, an = null;
    const ign = h('div', null, IG.map(k => { const c = h('input', { type: 'checkbox', 'data-k': k }); c.onchange = () => act('ign', k, c.checked); return h('label', { style: { display: 'inline-block', marginRight: '14px', fontSize: '14px', fontFamily: 'var(--mono)' } }, c, ' ' + k); }));
    const msgIn = h('input', { type: 'text', value: msgV, 'aria-label': 'commit 訊息', style: { width: '260px', maxWidth: '100%', padding: '4px 6px' } }); msgIn.oninput = () => { msgV = msgIn.value; };
    const ps = [['bad', '① 沒設 .gitignore 就推'], ['good', '② 先排除再推']].map(([k, t]) => h('button', { class: 'btn sm', 'data-m': k, onclick: () => { p.stop(); mode = k; H = PRE[k](); fi = 0; last = -1; if (RM) { fi = H.length - 1; show(false); p.sync(); } else { show(false); p.play(); } } }, t));
    const calc = h('div', { class: 'mv-calc' }), grid = h('div', { class: 'm10-git' }), logB = h('pre', { style: { whiteSpace: 'pre-wrap', background: '#14274a', color: '#dce8fb', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', lineHeight: 1.6, minHeight: '146px', margin: '0', boxSizing: 'border-box', overflowWrap: 'anywhere' } }), msg = h('div');
    /* 自己操作：從目前這一步往後接，之後的步驟作廢 */
    function act(k, ...a) { p.stop(); mode = ''; const o = cp(H[fi]); OP[k](o, ...a); H = H.slice(0, fi + 1); H.push(o); fi++; show(true); p.sync(); }
    const has = (o, j, f) => j === 1 ? true : j === 2 ? o.staged.includes(f) : j === 3 ? o.commits.some(c => c.f.includes(f)) : o.remote.some(c => c.f.includes(f));
    const HEAD = [['你的電腦', ''], ['暫存區', 'add 之後'], ['本機版本庫', '未推送 commit'], ['GitHub', '公開']];
    function show(anim) {
      if (an) an.stop(); const o = H[fi], pr = fi && last === fi - 1 ? H[fi - 1] : null; last = fi;
      ps.forEach(b => b.classList.toggle('on', b.dataset.m === mode)); ign.querySelectorAll('input').forEach(c => c.checked = !!o.ign[c.dataset.k]);
      grid.innerHTML = ''; const mv = [], on = j => o.col === j && fi ? ' on' : '';
      grid.append(h('div', { class: 'hd' }, '檔案'), ...HEAD.map(([a, b], j) => h('div', { class: `hd c${j + 1}${on(j + 1)}` }, a, b ? h('small', null, b) : '')));
      F.forEach(([f]) => { grid.append(h('div', { class: 'nm', style: { color: isBad(f) && !o.ign[f] ? C.bad : 'inherit' } }, f.split('/').flatMap((q, i) => i ? ['/', h('wbr'), q] : [q])));
        [1, 2, 3, 4].forEach(j => { const c = h('div', { class: `c${j}${on(j)}` }); if (j === 1 && o.ign[f]) c.append(track(o, f) ? h('span', { class: 'ig', style: { color: C.bad, fontWeight: 700 } }, '仍追蹤') : h('span', { class: 'ig' }, '不追蹤')); else if (has(o, j, f)) { const k = h('span', { class: 'tk' + (isBad(f) ? ' bad' : ''), title: f + (isBad(f) ? '（不該上傳）' : '') }, isBad(f) ? '✗' : '✓'); c.append(k); if (pr && anim && j === o.col && j > 1 && has(pr, j - 1, f)) mv.push(k); } grid.append(c); }); });
      const m3 = o.commits.map(c => `"${c.m}"`).join('、'), m4 = o.remote.length ? `${o.remote.length} 個 commit` : '';
      grid.append(h('div', { class: 'nm', style: { fontFamily: 'inherit', color: 'var(--muted)' } }, 'commit 訊息'), h('div', { class: 'ft c3', style: { gridColumn: 'span 3', justifyContent: 'flex-end', minHeight: '52px' } }, m3 || '—'), h('div', { class: 'ft c4' }, m4 || '—'));
      if (mv.length) { const w = grid.querySelector('.c1').offsetWidth; an = tween(750, q => mv.forEach((k, i) => { const z = Math.max(0, Math.min(1, q * 1.5 - i * .5 / mv.length)); k.style.transform = `translateX(${-(1 - z) * w}px)`; })); }
      logB.textContent = o.log.slice(-6).join('\n') || '（還沒有執行指令）';
      const rf = [...new Set(o.remote.flatMap(c => c.f))], nb = o.staged.filter(isBad), nIg = IG.filter(k => o.ign[k]).length, still = IG.filter(k => o.ign[k] && track(o, k)), gone = o.leaked.length && !o.rmv && o.leaked.every(f => o.un[f]);
      lines(calc, h('b', null, { '': '起點：檔案都在你的電腦', ign: '改 .gitignore', rm: 'git rm -r --cached', add: 'git add .', commit: 'git commit', push: 'git push', none: '沒有東西可以搬' }[o.act]),
        o.act === '' ? '還沒有任何檔案進到 Git。' : o.act === 'rm' ? '從追蹤清單移除，電腦裡的檔案還在。commit、push 之後，GitHub 的最新版才會拿掉它們。' : o.act === 'ign' ? `${still.length ? `.gitignore 只管還沒追蹤的檔案。${still.join('、')} 已經進過 Git，要再執行 git rm --cached 才會停止追蹤。` : nIg ? `已排除 ${nIg} 項，之後的 git add 會跳過它們。` : '目前沒有排除任何檔案。'}${o.leaked.length ? '但 GitHub 那一欄的紅色檔案沒有消失。' : ''}` : o.act === 'add' ? (nb.length ? `把沒排除的檔案都放進暫存區，連 ${nb.join('、')} 也進去了。` : `放進暫存區的有 ${o.staged.length} 項，沒有不該上傳的檔案。`) : o.act === 'commit' ? '在你的電腦留下一個版本。這時還沒公開，發現夾帶了不該上傳的檔案還來得及處理。' : o.act === 'push' ? (gone ? `GitHub 的最新版已經沒有 ${o.leaked.join('、')}，但點開舊的 commit 還是看得到，所以這一欄仍標紅色。` : o.leaked.length ? `公開了。${o.leaked.join('、')} 任何人都看得到，之後再推也收不回來。` : '本機的版本送上 GitHub，大家看得到的就是這一欄。') : '照順序來：先 add，再 commit，最後 push。');
      msg.innerHTML = ''; msg.append(o.leaked.length ? nt(h('span', null, h('b', null, `✗ 已外洩：${o.leaked.join('、')}`), '——推上公開儲存庫就等於公開了；就算現在把檔案刪掉、加進 .gitignore，它還在歷史紀錄裡。金鑰要立刻作廢重發；真實個案資料是課程紅線。'), 'bad') : rf.includes('node_modules/') ? nt('⚠ node_modules 被推上去了：幾萬個檔案，應該在 .gitignore 排除。', 'warn') : rf.length ? nt('✓ 推上去了，而且沒有夾帶 node_modules、金鑰與真實資料。之後每次改完只要三行：add → commit → push。') : nt('正確做法：金鑰放 .env（只留在本機）→ .gitignore 排除它 → 部署平台的環境變數欄位填入。'));
    }
    const p = player({ count: () => H.length, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i ? 1900 : 1200 });
    $('#w-git').prepend(h('div', { class: 'row', style: { marginBottom: '4px' } }, lbl('看示範：'), ps), p.el, h('div', { class: 'grid2 stage' }, h('div', null, grid), h('div', null, calc, logB)), msg,
      h('div', { style: { marginTop: '12px', padding: '10px 12px', border: '1px dashed #b9c9de', borderRadius: '10px' } }, ttl('自己操作：從目前這一步接著做'), h('div', { style: { margin: '6px 0' } }, lbl('.gitignore（勾選＝排除；假設每次 add 之前，你都改過自己寫的程式檔）')), ign, row(h('button', { class: 'btn', onclick: () => act('add') }, 'git add .'), h('button', { class: 'btn', onclick: () => act('rm') }, 'git rm --cached'), h('button', { class: 'btn', onclick: () => act('commit') }, 'git commit -m'), msgIn, h('button', { class: 'btn', onclick: () => act('push') }, 'git push'), h('button', { class: 'btn sm', onclick: () => { p.stop(); mode = ''; H = [S0()]; fi = 0; last = -1; show(false); p.sync(); } }, '重來（新的儲存庫）'))));
    /* 用內容最長的示範量高度 */
    lock([calc, msg, grid, logB], () => LONG.length, () => fi, i => { const keep = H, f0 = fi; H = LONG; fi = i; show(false); H = keep; fi = f0; }, () => show(false));
    show(false); autoplay(grid, p);
  })();

  // ================= P16 護欄：六種狀況一個一個來 =================
  (function () {
    const G = M.guard, N = G.length; const on = {}; G.forEach(g => on[g[0]] = true); let fi = RM ? N : 0, an = null;
    const W = 760, H = 168, bx = h('div', { class: 'm10-w' }), sv = svgBox(bx, W, H), gx = i => 178 + i * 82, YY = 78;
    s('line', { x1: 116, y1: YY, x2: 640, y2: YY, stroke: '#cfd9e6', 'stroke-width': 3 }, sv);
    s('rect', { x: 8, y: YY - 34, width: 108, height: 68, rx: 10, fill: '#f0ebf8', stroke: '#6b49a8', 'stroke-width': 1.8 }, sv); T(sv, 62, YY - 4, 'Agent', { a: 'middle', f: 15, w: 700 }); T(sv, 62, YY + 16, '遇到狀況', { a: 'middle', f: 12.5, c: '#4a5b75' });
    const wr = s('rect', { x: 640, y: YY - 34, width: 112, height: 68, rx: 10, 'stroke-width': 1.8 }, sv); T(sv, 696, YY - 4, '使用者與資料', { a: 'middle', f: 14, w: 700 }); const wt = T(sv, 696, YY + 17, '', { a: 'middle', f: 13, w: 700 });
    const NM = ['輪數', '工具', '成本', '驗證', '回退', '個資'], gate = G.map((g, i) => ({ r: s('rect', { x: gx(i) - 8, y: YY - 40, width: 16, height: 80, rx: 5, 'stroke-width': 1.6 }, sv), n: T(sv, gx(i), YY - 50, '①②③④⑤⑥'[i] + ' ' + NM[i], { a: 'middle', f: 13.5, w: 700 }), v: T(sv, gx(i), YY + 62, '', { a: 'middle', f: 13, w: 700 }) }));
    const dot = s('circle', { r: 9, cy: YY, fill: OR, stroke: '#fff', 'stroke-width': 2.5 }, sv);
    const calc = h('div', { class: 'mv-calc' }), code = h('pre', { style: { whiteSpace: 'pre-wrap', background: '#14274a', color: '#dce8fb', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', lineHeight: 1.6, margin: '0', overflowWrap: 'anywhere' } }), rows = h('div', { class: 'm10-g' }), msg = h('div');
    function show(anim) {
      if (an) an.stop(); const off = G.filter(g => !on[g[0]]), end = fi === N, cur = fi - 1, hit = G.slice(0, fi).filter(g => !on[g[0]]).length;
      gate.forEach((q, i) => { const ok = on[G[i][0]], seen = i < fi; q.r.setAttribute('fill', ok ? '#cfe8d9' : '#fff'); q.r.setAttribute('stroke', ok ? C.good : C.bad); q.r.setAttribute('stroke-dasharray', ok ? 'none' : '4 4'); q.n.style.fill = i === cur ? '#b84c14' : INK; q.v.textContent = seen ? (ok ? '擋下' : '沒擋') : ''; q.v.style.fill = ok ? C.good : C.bad; });
      const box = n => { wr.setAttribute('fill', n ? '#fbeaea' : '#eef6f7'); wr.setAttribute('stroke', n ? C.bad : C.accent); wt.textContent = n ? `出事 ${n} 件` : '平安'; wt.style.fill = n ? C.bad : C.good; };
      const stopX = cur < 0 ? 116 : on[G[cur][0]] ? gx(cur) - 18 : 632; dot.setAttribute('fill', cur < 0 ? OR : on[G[cur][0]] ? C.good : C.bad);
      if (anim && cur >= 0) { box(hit - (on[G[cur][0]] ? 0 : 1)); dot.setAttribute('fill', OR); an = tween(on[G[cur][0]] ? 650 : 1000, q => { dot.setAttribute('cx', lerp(116, stopX, q)); if (q >= 1) { dot.setAttribute('fill', on[G[cur][0]] ? C.good : C.bad); box(hit); } }); } else { dot.setAttribute('cx', stopX); box(hit); }
      code.innerHTML = ''; code.append(h('span', null, 'agent = Agent('), h('span', null, '    instructions = SYSTEM,'), ...G.map((g, i) => h('span', { class: i === cur ? 'cur' : '', style: { color: on[g[0]] ? 'inherit' : '#ffb3a6' } }, (on[g[0]] ? '    ' : '    # （拿掉了）') + g[2] + ',')), h('span', null, ')'));
      rows.innerHTML = ''; G.forEach(([k, t, , bad, good], i) => rows.append(h('div', { class: (i < fi ? '' : 'off') + (i === cur && !end ? ' cur' : ''), style: { borderLeftColor: on[k] ? C.good : C.bad, background: on[k] ? 'var(--good-soft)' : 'var(--bad-soft)' } }, h('b', null, t + '：'), on[k] ? '✓ ' + good : '✗ ' + bad)));
      if (cur < 0) lines(calc, h('b', null, '六道護欄，六種狀況'), '橘點是 Agent 遇到的狀況，一次來一個。', '實線門會擋下，虛線門已經拿掉。'); else { const g = G[cur], ok = on[g[0]]; lines(calc, h('b', null, g[1]), ['狀況：' + g[3] + '。'], h('b', { style: { color: ok ? '#8fe3b0' : '#ffb3a6' } }, ok ? '→ 有這道護欄：' + g[4] : '→ 沒有這道護欄：狀況直接發生')); }
      msg.innerHTML = ''; msg.append(end ? nt(off.length ? `拿掉了 ${off.length} 道護欄。這六件事在 Dify 裡多半是介面上的設定欄位；換到程式碼，每一項都得自己寫——這是換路線的隱藏成本。` : '六道護欄都在。5 輪、30 秒、20 美分和範例檔 ltc_agent_skeleton.py 相同。', off.length ? 'bad' : '') : nt('深色程式碼裡亮起來的那一行，就是這道護欄對應的設定。'));
      follow(bx, (cur < 0 ? 62 : stopX) / W, anim);
    }
    const p = player({ count: () => N + 1, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 1900 });
    $('#w-guard').prepend(row(...G.map(g => check(g[1], () => on[g[0]], v => on[g[0]] = v, () => { p.stop(); fi = N; show(false); p.sync(); relock(); }))), p.el, bx, calc, h('div', { class: 'grid2 stage' }, rows, h('div', null, code, msg)), lbl('參數名稱為示意；例如 OpenAI Agents SDK 的 max_turns 是在執行時（Runner.run）設定，不是寫在 Agent 裡。'));
    const relock = lock([calc, msg], () => N + 1, () => fi, i => { fi = i; show(false); }); show(false); p.sync(); autoplay(bx, p);
  })();

  Motion.init({ skip: ['p17', 'p18', 'p19'] });
})();
