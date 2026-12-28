/* M7 逐步動畫（2026-12-28）：w-diff、w-attn、w-emb、w-cos、w-temp
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, C, rng, seg, slider, scale, svgBox } = U, { tween, lerp, player, autoplay } = Motion, { lbl, tbl, tok, softT, samp } = window.M7;
  const GR = '#93a3b8', NAVY = '#14274a', OR = '#e08a2c', PALE = '#dfe7f2', VI = '#6b49a8', fs14 = { fontSize: '14px' };
  document.head.append(h('style', null, '.m7-w{overflow-x:auto}.m7-w svg.chart{min-width:560px}#w-attn tr.q td{outline:0;box-shadow:inset 0 2px #bc3838,inset 0 -2px #bc3838}#w-temp .chips{min-height:76px;margin:6px 0}#w-temp .chips>span{animation:fi .3s ease}.m7-strip{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.m7-strip button{border:2px solid transparent;border-radius:8px;background:none;padding:4px;cursor:pointer;font-size:13px;color:var(--muted)}.m7-strip button.on{border-color:#e08a2c;color:var(--ink)}#w-tasks .tag{align-self:center}#w-timeline table.dt td{white-space:normal}'));
  const kpi = (k, v, cls) => { const e = h('div', { class: 'v ' + (cls || '') }, v), t = h('div', { class: 'k' }, k); return { box: h('div', null, t, e), v: e, k: t }; };
  const wide = b => h('div', { class: 'm7-w' }, b), row = (...a) => h('div', { class: 'row' }, ...a), m = t => h('span', { class: 'm' }, t), HALO = 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;';
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || NAVY};${o.halo ? HALO : ''}` }, g);
  const lines = (el, ...a) => { el.innerHTML = ''; a.filter(Boolean).forEach(x => el.append(h('div', null, ...(Array.isArray(x) ? x : [x])))); };
  /* 先量出每一步最高的文字框，固定高度，播放時版面不跳動 */
  function lock(els, count, get, set) { let w = 0; const go = () => { const q = els[0].clientWidth; if (!q || q === w) return; w = q; const N = count(), k = get(), mx = els.map(() => 0); els.forEach(e => e.style.minHeight = ''); for (let i = 0; i < N; i++) { set(i); els.forEach((e, j) => mx[j] = Math.max(mx[j], e.offsetHeight)); } els.forEach((e, j) => e.style.minHeight = mx[j] + 'px'); set(k); }; if ('ResizeObserver' in window) new ResizeObserver(go).observe(els[0]); return () => { w = 0; go(); }; }

  // ================= P03 Diffusion：從雜訊一步步還原 =================
  /* 手機上圖比畫面寬時，自動捲到目前的位置（f：0–1 的橫向比例） */
  function follow(el, f, anim) { let w = el; for (let i = 0; i < 4 && w; i++, w = w.parentElement) if (w.scrollWidth > w.clientWidth + 4 && getComputedStyle(w).overflowX !== 'visible') { w.scrollTo({ left: f * w.scrollWidth - w.clientWidth / 2, behavior: anim && !Motion.RM ? 'smooth' : 'auto' }); return; } }

  (function () {
    const N = 18, IMG = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => ((i >= 6 && i <= 11 && j >= 2 && j <= 15) || (j >= 6 && j <= 11 && i >= 2 && i <= 15)) ? 1 : 0)), r = rng(303), NOISE = Array.from({ length: N }, () => Array.from({ length: N }, () => r()));
    const fill = (i, j, tt) => { const aa = tt / 10, v = IMG[i][j] * (1 - aa) + NOISE[i][j] * aa, c = Math.round(245 - v * 200); return `rgb(${c},${Math.round(c * .97 + 8)},${Math.round(c * .95 + 12)})`; };
    const pic = (W, t) => { const bx = h('div'), sv = svgBox(bx, 180, 180), cs = 180 / N, R = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) R.push(s('rect', { x: j * cs, y: i * cs, width: cs + .5, height: cs + .5, fill: fill(i, j, t) }, sv)); bx.style.width = W; return { bx, set: v => R.forEach((e, k) => e.setAttribute('fill', fill(Math.floor(k / N), k % N, v))) }; };
    let fi = 0, cur = 10, an = null; const big = pic('min(100%,320px)', 10); big.bx.style.margin = '0 auto'; const calc = h('div', { class: 'mv-calc' }), msg = h('div', { class: 'note', style: fs14 });
    const mb = h('div'), mv = svgBox(mb, 420, 74); T(mv, 0, 16, '這張圖裡，雜訊占多少'); s('rect', { x: 0, y: 28, width: 420, height: 20, rx: 5, fill: '#e4f3f4' }, mv); const bar = s('rect', { x: 0, y: 28, width: 420, height: 20, rx: 5, fill: GR }, mv), bt = T(mv, 0, 68, '', { w: 700 });
    const strip = h('div', { class: 'm7-strip' }, [['純雜訊（第 10 步）', 10], ['第 7 步', 7], ['第 4 步', 4], ['清晰（第 0 步）', 0]].map(([n, t]) => { const q = pic('104px', t), b = h('button', { 'data-t': t, onclick: () => { p.stop(); p.go(10 - t); } }, q.bx, h('div', null, n)); return b; }));
    function show(anim) { if (an) an.stop(); const t = 10 - fi, a = cur; an = tween(anim ? 520 : 0, q => { cur = lerp(a, t, q); big.set(cur); bar.setAttribute('width', 42 * cur); }); bt.textContent = `雜訊 ${t * 10}%、影像 ${100 - t * 10}%`; strip.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.t === t));
      lines(calc, h('b', null, t === 10 ? '第 10 步：純雜訊' : t ? `目前：第 ${t} 步` : '第 0 步：清晰'), t === 10 ? '一片隨機的灰點，看不出是什麼。' : t ? `模型猜出這一步的雜訊，拿掉一點，還剩 ${t} 步。` : '10 步走完，十字清楚了。');
      msg.textContent = t > 6 ? '從純雜訊開始。訓練時模型學的是反過來的事：給一張被加了雜訊的圖，猜出「加了哪些雜訊」。' : t > 0 ? '每一步只去掉一點點雜訊，形狀慢慢浮現。生成新影像，就是從一張新的隨機雜訊開始，一步一步去噪。' : '雜訊去完了。主流的影像生成多用這個原理；文字生成則以 Transformer 為主。'; }
    const p = player({ count: () => 11, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 850 });
    $('#w-diff').append(p.el, h('div', { class: 'grid2 stage' }, big.bx, h('div', null, calc, mb, msg)), h('div', { style: { marginTop: '10px' } }, strip)); lock([calc, msg], () => 11, () => fi, i => { fi = i; show(false); }); show(false); autoplay(big.bx, p);
  })();

  // ================= P05 Attention：分數 → softmax → 權重 =================
  (function () {
    const K = ['這', '病', '人', '血', '糖', '他'], raw = [[1, .22, .18, .10, .08, .15], [.22, 1, .90, .30, .26, .85], [.18, .90, 1, .28, .24, .92], [.10, .30, .28, 1, .88, .35], [.08, .26, .24, .88, 1, .30], [.15, .85, .92, .35, .30, 1]];
    const A = raw.map(row => { const e = row.map(x => Math.exp(x - Math.max(...row))); return e.map(x => x / e.reduce((a, b) => a + b, 0)); });
    let q = 5, vw = 'w', fi = 8, an = null, hs = K.map(() => 0); const N = 9, W = 640, box = h('div'), sv = svgBox(box, W, 372), X = i => 88 + i * 98, B = 338, HM = 96;
    const gA = s('g', null, sv), arc = K.map((_, j) => s('path', { fill: 'none', stroke: C.accent, 'stroke-linecap': 'round', opacity: 0 }, gA));
    const boxes = K.map((t, i) => { const g = s('g', { style: 'cursor:pointer' }, sv), r = s('rect', { x: X(i) - 24, y: 146, width: 48, height: 40, rx: 8, fill: '#fff', stroke: NAVY }, g), x = T(g, X(i), 173, t, { a: 'middle', f: 20, w: 700 }); g.addEventListener('click', () => { q = i; again(); }); return { r, x }; });
    const cap = T(sv, 20, 212, '', { w: 700 }); s('line', { x1: 40, x2: W - 30, y1: B, y2: B, stroke: '#aebdd3' }, sv);
    const bars = K.map((t, i) => ({ r: s('rect', { x: X(i) - 24, width: 48, y: B, height: 0, rx: 4, fill: C.accent }, sv), t: T(sv, X(i), B, '', { a: 'middle', w: 700, halo: 1 }), n: T(sv, X(i), B + 20, t, { a: 'middle', c: '#4a5b75' }) }));
    const calc = h('div', { class: 'mv-calc' }), tb = h('div', { class: 'tscroll' }), msg = h('div', { class: 'note', style: fs14 });
    function table() { tb.innerHTML = ''; const D = vw === 'w' ? A : raw; tb.append(h('table', { class: 'dt' }, h('tr', null, h('th', null, ''), K.map(x => h('th', { style: { textAlign: 'center' } }, x))), D.map((r, i) => h('tr', { class: i === q ? 'q' : '' }, h('td', { style: { fontWeight: 700 } }, K[i]), r.map(v => h('td', { style: { textAlign: 'center', fontFamily: 'var(--mono)', background: `rgba(14,122,132,${v * .8})`, color: v > .5 ? '#fff' : 'var(--ink)' } }, v.toFixed(2)))))));
      msg.textContent = `「${K[q]}」這一列的權重加起來是 ${A[q].reduce((a, b) => a + b, 0).toFixed(3)}（表格為四捨五入）。除了自己，權重最高的是「${K[A[q].indexOf(Math.max(...A[q].filter((_, i) => i !== q)))]}」。注意力高只代表模型多參考那個字，不能當成「他」就是誰的證明。`; }
    function show(anim) {
      if (an) an.stop(); const st = fi === 0 ? 'start' : fi < 7 ? 'score' : fi === 7 ? 'exp' : 'w', R = raw[q], E = R.map(Math.exp), Z = S.sum(E), top = A[q].indexOf(Math.max(...A[q].filter((_, i) => i !== q))), now = st === 'score' ? fi - 1 : -1;
      const val = st === 'start' ? K.map(() => null) : st === 'score' ? R.map((v, i) => i <= now ? v : null) : st === 'exp' ? E : A[q], mx = st === 'exp' ? Math.E : st === 'w' ? .34 : 1, to = val.map(v => v == null ? 0 : Math.min(1, v / mx) * HM), fr = hs.slice();
      boxes.forEach((b, i) => { b.r.setAttribute('fill', i === q ? NAVY : i === now ? '#fdf0e7' : '#fff'); b.r.setAttribute('stroke', i === now ? OR : NAVY); b.r.setAttribute('stroke-width', i === now ? 3 : 1); b.x.style.fill = i === q ? '#fff' : NAVY; });
      arc.forEach((e, j) => { if (j === q) { e.setAttribute('opacity', 0); return; } const x1 = X(q), x2 = X(j), hh = 30 + Math.abs(x1 - x2) * .4, w = A[q][j], on = st === 'w' || j <= now; e.setAttribute('d', `M${x1},142 Q${(x1 + x2) / 2},${142 - hh} ${x2},142`); e.setAttribute('stroke', st === 'w' ? (j === top ? C.bad : C.accent) : j === now ? OR : GR); e.setAttribute('stroke-width', st === 'w' ? 1 + w * 22 : j === now ? 3.4 : 2); e.setAttribute('opacity', on ? (st === 'w' ? .35 + w * 2 : j === now ? 1 : .5) : st === 'exp' ? .4 : 0); });
      bars.forEach((b, i) => { b.r.setAttribute('fill', i === now ? OR : st === 'w' ? (i === top ? C.bad : i === q ? NAVY : C.accent) : GR); b.t.textContent = val[i] == null ? '' : val[i].toFixed(2); });
      cap.textContent = st === 'start' || st === 'score' ? '① 分數：和「' + K[q] + '」有多相關' : st === 'exp' ? '② 取指數 e 的分數次方：都變成正數，才能換成比例' : '③ 除以總和，變成加起來等於 1 的權重';
      an = tween(anim ? 480 : 0, p => { hs = fr.map((v, i) => lerp(v, to[i], p)); bars.forEach((b, i) => { b.r.setAttribute('y', B - hs[i]); b.r.setAttribute('height', hs[i]); b.t.setAttribute('y', B - hs[i] - 7); }); });
      follow(box, X(now >= 0 ? now : q) / W, anim);
      if (st === 'start') lines(calc, h('b', null, `輪到「${K[q]}」：它該參考哪些字？`), '先和每一個字算一次「有多相關」的分數。');
      else if (st === 'score') lines(calc, h('b', null, `「${K[q]}」對「${K[now]}」：分數 ${R[now].toFixed(2)}`), now === q ? '每個字也會看自己。' : R[now] > .5 ? '分數高，關係近。' : '分數低，關係遠。');
      else if (st === 'exp') lines(calc, h('b', null, '② 每個分數取指數'), m(E.map((v, i) => `${K[i]} ${v.toFixed(2)}`).join('　')), m(`總和 = ${Z.toFixed(2)}`));
      else lines(calc, h('b', null, '③ 除以總和，得到權重'), m(`「${K[top]}」= ${E[top].toFixed(2)} ÷ ${Z.toFixed(2)} = ${A[q][top].toFixed(2)}`), '線越粗，參考得越多；紅色是除了自己之外最高的。');
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i === 7 ? 2200 : i ? 1050 : 1500 }), again = () => { p.stop(); fi = 0; table(); lk(); show(false); p.play(); };
    $('#w-attn').append(p.el, calc, wide(box), row(lbl('表格顯示'), seg([['w', '權重（softmax 之後）'], ['s', '分數（講義第 19 頁右圖）']], () => vw, v => vw = v, table)), h('div', { class: 'grid2', style: { alignItems: 'center', marginTop: '8px' } }, tb, msg), h('p', { class: 'ai' }, '否定詞要小心：向量檢索常把「有胸痛」和「無胸痛」當成很像。高風險的條件，要加規則或人工確認（M6）。'));
    table(); const lk = lock([calc], () => N, () => fi, i => { fi = i; show(false); }); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(box, p);
  })();

  // ================= P07 語意空間與 RAG 召回 =================
  (function () {
    const WD = [['糖尿病', .75, 4.0, 'd'], ['高血壓', 1.3, 3.35, 'd'], ['心臟病', .65, 2.8, 'd'], ['胰島素', 4.3, 4.3, 'm'], ['降血壓藥', 4.5, 3.6, 'm'], ['止痛藥', 5.2, 3.0, 'm'], ['護理師', 2.0, 1.2, 'p'], ['醫師', 2.8, .7, 'p'], ['藥師', 1.8, .5, 'p']];
    const D = [['A', '糖尿病照護指引', 2.2, 3.796], ['B', '血糖監測方法', 2.65, 3.845], ['C', '高血壓用藥', 3.1, 2.914], ['D', '長照給付標準', 4.9, 2.19]];
    const Q = [['血糖控制', 2.4, 3.6], ['降壓藥怎麼吃', 3.4, 3.1], ['長照怎麼申請', 4.7, 1.95], ['誰可以開藥', 2.8, 1.1]];
    let qi = 0, K = 2, th = .4, fi = 6, an = null, R, cq = [Q[0][1], Q[0][2]]; const N = 7, U1 = 80, W = 540, H = 446, x = v => 14 + v * U1, y = v => 14 + (5.2 - v) * U1, box = h('div'), sv = svgBox(box, W, H), GC = { d: C.blue, m: VI, p: C.good };
    const cid = s('clipPath', { id: 'm7emb' }, s('defs', null, sv)); s('rect', { x: 14, y: 14, width: 512, height: 416, rx: 10 }, cid); s('rect', { x: 14, y: 14, width: 512, height: 416, rx: 10, fill: '#f7faff', stroke: '#dce3ed' }, sv);
    const gC = s('g', { 'clip-path': 'url(#m7emb)' }, sv), cK = s('circle', { fill: C.good, 'fill-opacity': .07, stroke: C.good, 'stroke-width': 2, opacity: 0 }, gC), cT = s('circle', { fill: 'none', stroke: C.bad, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: 0 }, gC);
    [['疾病名稱', .5, 4.6, 'd'], ['藥物', 4.4, 4.8, 'm'], ['醫療人員', 1.7, 1.7, 'p']].forEach(([t, a, b, g]) => T(sv, x(a), y(b), t, { f: 13, w: 700, c: GC[g] }));
    WD.forEach(([t, a, b, g]) => { s('circle', { cx: x(a), cy: y(b), r: 4.5, fill: GC[g], 'fill-opacity': .7 }, sv); T(sv, x(a) + 8, y(b) + 5, t, { f: 13, c: '#4a5b75' }); });
    T(sv, 520, 424, '語意維度 1（示意）→', { a: 'end', f: 12, c: '#4a5b75' }); T(sv, 22, 30, '↑ 語意維度 2（示意）', { f: 12, c: '#4a5b75' });
    const ln = D.map(() => s('line', { stroke: GR, 'stroke-width': 2, opacity: 0 }, sv)), bx = D.map(d => { const g = s('g', null, sv), r = s('rect', { x: x(d[2]) - 11, y: y(d[3]) - 11, width: 22, height: 22, rx: 5, fill: '#fff', stroke: NAVY, 'stroke-width': 1.4 }, g); return { r, t: T(g, x(d[2]), y(d[3]) + 5, d[0], { a: 'middle', f: 13, w: 700 }) }; }), lt = D.map(() => T(sv, 0, 0, '', { a: 'middle', w: 700, halo: 1 }));
    const qg = s('g', null, sv); s('path', { d: 'M0,-11 l10,18 h-20 z', fill: C.amber, stroke: NAVY }, qg); const qt = T(qg, 15, 12, '', { w: 700, c: C.amber, halo: 1 }); lt.forEach(e => sv.append(e));
    const calc = h('div', { class: 'mv-calc' }), tb = h('div'), msg = h('div', { class: 'note', style: fs14 });
    const run = () => { const [, qx, qy] = Q[qi]; R = D.map(([id, n, a, b], i) => { const d = Math.hypot(a - qx, b - qy); return { i, id, n, d, s: 1 / (1 + d) }; }); };
    function show(anim) {
      if (an) an.stop(); const [qn, qx, qy] = Q[qi], O = R.slice().sort((a, b) => a.d - b.d), got = O.filter((r, i) => i < K && r.s >= th), fr = cq.slice(), now = fi >= 1 && fi <= 4 ? fi - 1 : -1, rk = fi >= 5, end = fi === 6, kd = O[K - 1].d, td = th > 0 ? 1 / th - 1 : 99;
      qt.textContent = '問題：' + qn; { const left = x(qx) + 20 + qt.textContent.length * 14.5 > 520; qt.setAttribute('x', left ? -15 : 15); qt.setAttribute('text-anchor', left ? 'end' : 'start'); } const list = rk ? O : R;
      bx.forEach((b, i) => { const g = got.includes(R[i]), inK = O.indexOf(R[i]) < K, f = end ? g : rk && inK; b.r.setAttribute('fill', f ? C.good : i === now ? '#fdf0e7' : '#fff'); b.t.style.fill = f ? '#fff' : NAVY; ln[i].setAttribute('stroke', f ? C.good : i === now ? OR : GR); ln[i].setAttribute('stroke-width', f || i === now ? 3 : 1.6); ln[i].setAttribute('stroke-dasharray', rk && !f ? '5 4' : 'none'); ln[i].setAttribute('opacity', i <= now || rk ? 1 : 0); lt[i].textContent = i === now ? R[i].d.toFixed(2) : ''; });
      cK.setAttribute('opacity', fi === 5 ? 1 : end ? .35 : 0); cT.setAttribute('opacity', end && td < 7 ? 1 : 0); const k0 = +cK.getAttribute('r') || 0, t0 = +cT.getAttribute('r') || 0, k1 = rk ? kd * U1 + 3 : 0, t1 = end ? td * U1 : 0;
      an = tween(anim ? 560 : 0, p => { cq = [lerp(fr[0], qx, p), lerp(fr[1], qy, p)]; const a = x(cq[0]), b = y(cq[1]); qg.setAttribute('transform', `translate(${a} ${b})`); cK.setAttribute('cx', a); cK.setAttribute('cy', b); cT.setAttribute('cx', a); cT.setAttribute('cy', b); cK.setAttribute('r', lerp(k0, k1, p)); cT.setAttribute('r', lerp(t0, t1, p));
        ln.forEach((l, i) => { const e = i === now && anim ? p : 1, X1 = lerp(a, x(D[i][2]), e), Y1 = lerp(b, y(D[i][3]), e); l.setAttribute('x1', a); l.setAttribute('y1', b); l.setAttribute('x2', X1); l.setAttribute('y2', Y1); if (i === now) { const L = Math.hypot(x(D[i][2]) - a, y(D[i][3]) - b), far = L > 70; const dx = x(D[i][2]) - a, dy = y(D[i][3]) - b, sg = dx < 0 ? -1 : 1; lt[i].setAttribute('x', far ? a + dx * .68 - sg * (dy > 0 ? 26 : 0) : x(D[i][2]) + sg * 34); lt[i].setAttribute('y', far ? b + dy * .68 + (dy > 0 ? 12 : -10) : y(D[i][3]) + 5); } }); });
      tb.innerHTML = ''; tb.append(tbl(['段落', '距離', '相似度分數', '召回？'], list.map((r, i) => { const k = rk || r.i <= now; return [`${r.id} ${r.n}`, k ? r.d.toFixed(2) : '…', k ? r.s.toFixed(2) : '…', end ? (got.includes(r) ? h('span', { class: 'tag good' }, '✔ 召回') : h('span', { class: 'tag gray' }, i >= K ? '超出 Top-K' : '低於門檻')) : h('span', { class: 'tag gray', style: { opacity: fi === 5 && i < K ? 1 : 0 } }, `第 ${i + 1} 近`)]; }))); if (now >= 0) tb.querySelectorAll('tr')[now + 1].classList.add('now');
      if (!fi) lines(calc, h('b', null, `把問題「${qn}」也變成一個點`), '意思相近的文字，在這張圖上會靠在一起。'); else if (now >= 0) lines(calc, h('b', null, `量問題到 ${R[now].id}「${R[now].n}」的距離`), m(`距離 ${R[now].d.toFixed(2)} → 分數 1 ÷ (1 + ${R[now].d.toFixed(2)}) = ${R[now].s.toFixed(2)}`));
      else if (fi === 5) lines(calc, h('b', null, `Top-K = ${K}：由近到遠排，只留前 ${K} 段`), `綠圈裡就是最近的 ${K} 段：${O.slice(0, K).map(r => r.id).join('、')}。`); else lines(calc, h('b', null, `再看門檻：分數至少 ${th.toFixed(2)}`), th > 0 ? `門檻 ${th.toFixed(2)} 等於距離要在 ${td.toFixed(2)} 以內${td < 7 ? '（紅色虛線圈）' : '，比這張圖還大，等於沒擋'}。` : '門檻是 0，不會擋掉任何段落。', got.length ? `送給 LLM：${got.map(r => r.id).join('、')}。` : '沒有段落過關。');
      msg.className = 'note' + (!got.length ? ' warn' : ''); msg.textContent = !got.length ? '沒有段落通過門檻，表示知識庫裡沒有夠像的內容。這時應該回答「查無相關資料」，不要讓 LLM 自己編（M8）。' : qi === 0 ? '查「血糖控制」找到了「糖尿病照護指引」，雖然裡面沒有這四個字：比的是意思，不是字面。距離和講義第 27 頁相同；相似度分數用 1 ÷（1＋距離）換算，是這裡的示意算法。' : 'Top-K 調大或門檻調低，找到的段落變多，但不相干的也會混進來，而且每一段都要付錢。';
    }
    run(); const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i ? 1500 : 1700 }), end = () => { p.stop(); fi = 6; run(); lk(); show(true); p.sync(); };
    $('#w-emb').prepend(row(lbl('查詢'), seg(Q.map((q, i) => [i, q[0]]), () => qi, v => qi = v, () => { p.stop(); run(); lk(); fi = 0; show(true); p.play(); })), row(slider('Top-K', 1, 4, 1, () => K, v => K = v, end), slider('相似度門檻', 0, .8, .05, () => th, v => th = v, end, v => (+v).toFixed(2))), p.el, h('div', { class: 'grid2 stage' }, box, h('div', null, calc, tb, msg)),
      h('div', { class: 'concept' }, h('div', null, h('b', null, '① 選支援中文的嵌入模型'), '看模型卡有沒有寫支援中文，例如 bge-m3、multilingual-e5'), h('div', null, h('b', null, '② 換模型，索引要重建'), '不同模型的向量不能互相比較'), h('div', null, h('b', null, '③ 相似，不代表答對'), '問「第 4 級給付多少」，可能找到「第 4 級的評估標準」，裡面沒有金額')));
    const lk = lock([calc, tb, msg], () => N, () => fi, i => { fi = i; show(false); }); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(box, p);
  })();

  // ================= P07 餘弦相似度手算 =================
  (function () {
    const Q = [.8, .6, .1, 0], A = [.7, .7, .1, .1], B = [.1, 0, .9, .4], f = v => +v.toFixed(2), CO = { Q: C.blue, A: C.good, B: C.amber }; let fi = 8, an = null, ang = [0, 0], AN;
    const cs = (a, b) => { const d = a.reduce((q, v, i) => q + v * b[i], 0), na = Math.sqrt(a.reduce((q, v) => q + v * v, 0)), nb = Math.sqrt(b.reduce((q, v) => q + v * v, 0)); return { d, na, nb, c: na && nb ? d / (na * nb) : 0 }; };
    const N = 9, b1 = h('div'), s1 = svgBox(b1, 430, 300), X = i => 62 + i * 100, Bs = 212, HM = 150; T(s1, 6, 18, '四個維度，各有多高', { w: 700 }); s('line', { x1: 10, x2: 424, y1: Bs, y2: Bs, stroke: '#aebdd3' }, s1);
    const hl = s('rect', { x: 0, y: 30, width: 96, height: 262, rx: 8, fill: '#fff3df', opacity: 0 }, s1); s1.insertBefore(hl, s1.firstChild);
    const G = [0, 1, 2, 3].map(i => { const mk = (dx, c) => s('rect', { x: X(i) + dx, width: 22, rx: 3, fill: c }, s1), g = { q: mk(-37, CO.Q), a: mk(-12, CO.A), b: mk(13, CO.B) }; T(s1, X(i), Bs + 20, `第 ${i + 1} 維`, { a: 'middle', c: '#4a5b75' }); g.t = T(s1, X(i), Bs + 46, '', { a: 'middle', f: 13, w: 700 }); g.v = T(s1, X(i), Bs + 68, '', { a: 'middle', w: 700, c: C.good }); return g; });
    const b2 = h('div'), s2 = svgBox(b2, 400, 316), O = [40, 272], L = 220; T(s2, 6, 18, '夾角：把長度都縮成 1 再比', { w: 700 }); s('path', { d: `M${O[0] + L},${O[1]} A${L},${L} 0 0 0 ${O[0]},${O[1] - L}`, fill: 'none', stroke: '#cdd8e8', 'stroke-dasharray': '5 4' }, s2);
    s('line', { x1: O[0], y1: O[1], x2: O[0] + L + 40, y2: O[1], stroke: '#cdd8e8' }, s2); s('line', { x1: O[0] + L / 2, x2: O[0] + L / 2, y1: O[1] - 40, y2: O[1] + 14, stroke: C.bad, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, s2); T(s2, O[0] + L / 2, O[1] + 32, '門檻 0.50', { a: 'middle', f: 13, c: C.bad, w: 700 });
    const vec = k => { const g = s('g', null, s2), sh = s('line', { stroke: CO[k], 'stroke-width': 7, 'stroke-opacity': .35, 'stroke-linecap': 'round' }, g), dr = s('line', { stroke: CO[k], 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, g), l = s('line', { stroke: CO[k], 'stroke-width': 4, 'stroke-linecap': 'round' }, g), c = s('circle', { r: 6, fill: CO[k] }, g), t = T(g, 0, 0, k, { f: 16, w: 700, c: CO[k], halo: 1 }); return { g, sh, dr, l, c, t }; }, VB = vec('B'), VA = vec('A'), VQ = vec('Q');
    const put = (v, a, sh) => { const px = O[0] + L * Math.cos(a), py = O[1] - L * Math.sin(a); v.l.setAttribute('x1', O[0]); v.l.setAttribute('y1', O[1]); v.l.setAttribute('x2', px); v.l.setAttribute('y2', py); v.c.setAttribute('cx', px); v.c.setAttribute('cy', py); v.t.setAttribute('x', px + 12); v.t.setAttribute('y', py - 6); [v.sh, v.dr].forEach(e => e.setAttribute('opacity', sh ? 1 : 0)); v.sh.setAttribute('x1', O[0]); v.sh.setAttribute('x2', px); v.sh.setAttribute('y1', O[1] + (v === VB ? 7 : 0)); v.sh.setAttribute('y2', O[1] + (v === VB ? 7 : 0)); v.dr.setAttribute('x1', px); v.dr.setAttribute('x2', px); v.dr.setAttribute('y1', py); v.dr.setAttribute('y2', O[1]); }; put(VQ, 0, false); VQ.t.setAttribute('y', O[1] + 6);
    const tb = h('div'), calc = h('div', { class: 'mv-calc' }), txt = h('div', { class: 'note', style: { fontFamily: 'var(--mono)', fontSize: '13px' } }), k1 = kpi('cos(Q, A)'), k2 = kpi('cos(Q, B)'), k3 = kpi('夾角'), k4 = kpi('門檻 0.50');
    function stat() { const a = cs(Q, A), b = cs(Q, B); AN = [a, b].map(q => Math.acos(Math.min(1, q.c)));
      tb.innerHTML = ''; tb.append(tbl(['向量', '內容（示意 4 維）', '值'], [['查詢 Q', '「病人的血糖偏高」', `[${Q.map(f).join(', ')}]`], ['段落 A', '「糖尿病的血糖監測方式」', `[${A.map(f).join(', ')}]`], ['段落 B', '「長照給付額度標準」', `[${B.map(f).join(', ')}]`]]));
      lines(txt, `Q·A = ${Q.map((v, i) => `${f(v)}×${f(A[i])}`).join(' + ')} = ${a.d.toFixed(3)}`, [`|Q| = ${a.na.toFixed(3)}，|A| = ${a.nb.toFixed(3)} → cos(Q,A) = ${a.d.toFixed(3)} / (${a.na.toFixed(3)} × ${a.nb.toFixed(3)}) = `, h('b', null, a.c.toFixed(3))], [`cos(Q,B) = ${b.d.toFixed(3)} / (${b.na.toFixed(3)} × ${b.nb.toFixed(3)}) = `, h('b', null, b.c.toFixed(3))]);
      G.forEach((g, i) => [[g.q, Q], [g.a, A], [g.b, B]].forEach(([e, v]) => { e.setAttribute('y', Bs - v[i] * HM); e.setAttribute('height', Math.max(1, v[i] * HM)); }));
    }
    function show(anim) {
      if (an) an.stop(); const a = cs(Q, A), b = cs(Q, B), dm = fi >= 1 && fi <= 4 ? fi - 1 : -1, end = fi === 8, isB = fi === 7, V = isB ? B : A, deg = AN.map(v => Math.round(v * 180 / Math.PI)), vis = [fi >= 6, fi >= 7], fr = ang.slice(), to = AN.map((v, i) => vis[i] ? v : 0);
      hl.setAttribute('opacity', dm >= 0 ? 1 : 0); if (dm >= 0) hl.setAttribute('x', X(dm) - 48);
      G.forEach((g, i) => { const on = isB || i <= dm || fi === 5 || fi === 6; g.t.textContent = on ? `${f(Q[i])}×${f(V[i])}` : ''; g.v.textContent = on ? '= ' + f(Q[i] * V[i]) : ''; g.v.style.fill = isB ? CO.B : CO.A; g.a.setAttribute('opacity', isB ? .25 : 1); g.b.setAttribute('opacity', fi && fi < 7 ? .25 : 1); });
      an = tween(anim ? 750 : 0, p => { ang = fr.map((v, i) => lerp(v, to[i], p)); put(VA, ang[0], vis[0]); put(VB, ang[1], vis[1]); }); VA.g.setAttribute('opacity', vis[0] ? 1 : 0); VB.g.setAttribute('opacity', vis[1] ? 1 : 0);
      if (!fi) lines(calc, h('b', null, '三段文字，各變成 4 個數字'), '藍＝查詢 Q，綠＝段落 A，橘＝段落 B。高低越像，意思越近。');
      else if (dm >= 0) lines(calc, h('b', null, `① 第 ${dm + 1} 維：Q 和 A 相乘`), m(`${f(Q[dm])} × ${f(A[dm])} = ${f(Q[dm] * A[dm])}`), m(`加到目前 = ${Q.slice(0, dm + 1).reduce((z, v, i) => z + v * A[i], 0).toFixed(3)}`));
      else if (fi === 5) lines(calc, h('b', null, '② 算兩個向量的長度'), m(`|Q| = √(${Q.map(v => f(v) + '²').join(' + ')}) = ${a.na.toFixed(3)}`), m(`|A| = √(${A.map(v => f(v) + '²').join(' + ')}) = ${a.nb.toFixed(3)}`));
      else if (fi === 6) lines(calc, h('b', null, `③ 相除：Q 和 A 差 ${deg[0]}°`), m(`${a.d.toFixed(3)} ÷ (${a.na.toFixed(3)} × ${a.nb.toFixed(3)}) = ${a.c.toFixed(3)}`), '箭頭在底線上的影子長度，就是這個數字。');
      else if (isB) lines(calc, h('b', null, `④ 換成 B：差 ${deg[1]}°`), m(`${b.d.toFixed(3)} ÷ (${b.na.toFixed(3)} × ${b.nb.toFixed(3)}) = ${b.c.toFixed(3)}`), '夾角越大，影子越短。');
      else lines(calc, h('b', null, '⑤ 和門檻 0.50 比'), `A 的影子${a.c >= .5 ? '超過' : '沒到'}門檻：${a.c >= .5 ? '取回' : '不取'}；B 的影子${b.c >= .5 ? '超過' : '沒到'}門檻：${b.c >= .5 ? '取回' : '不取'}。`);
      [...txt.children].forEach((d, i) => { d.style.transition = 'opacity .3s'; d.style.opacity = fi >= [4, 6, 7][i] ? 1 : .15; });
      k1.v.textContent = fi >= 6 ? a.c.toFixed(3) : '—'; k1.v.className = 'v ' + (fi < 6 ? '' : a.c >= .5 ? 'good' : 'bad'); k2.v.textContent = fi >= 7 ? b.c.toFixed(3) : '—'; k2.v.className = 'v ' + (fi < 7 ? '' : b.c >= .5 ? 'good' : 'bad'); k3.v.textContent = fi >= 7 ? `Q 和 A 差 ${deg[0]}°；Q 和 B 差 ${deg[1]}°` : '—'; k4.v.textContent = end ? `${a.c >= .5 ? 'A 取回' : 'A 不取'}；${b.c >= .5 ? 'B 取回' : 'B 不取'}` : '—';
    }
    stat(); const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i >= 1 && i <= 4 ? 1300 : 2300 }), end = () => { p.stop(); fi = 8; stat(); lk(); show(true); p.sync(); }, ctl = h('div'), ks = h('div', { class: 'kpi' }, k1.box, k2.box, k3.box, k4.box);
    function build() { ctl.innerHTML = ''; ctl.append(row(lbl('段落 A：'), ...[0, 1, 2, 3].map(i => slider(`第 ${i + 1} 維`, 0, 1, .1, () => A[i], v => A[i] = v, end, v => (+v).toFixed(1))), h('button', { class: 'btn sm', onclick: () => { A.splice(0, 4, .7, .7, .1, .1); build(); end(); } }, '↺ 講義數值'))); }
    build(); $('#w-cos').append(ctl, p.el, calc, h('div', { class: 'grid2' }, b1, b2), tb, txt, ks); const lk = lock([calc, ks], () => N, () => fi, i => { fi = i; show(false); }); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(b1, p);
  })();

  // ================= P09 Temperature 與 Top-p =================
  (function () {
    const W = ['穩定', '良好', '改善', '惡化', '波動', '起伏'], Z = [2.0, 1.5, 1.4, .8, .6, .5]; let Te = .7, P = 1, seed = 1, fi, an = null, M, bw = W.map(() => 0);
    // 封面小工具：和本節用同一組分數與溫度公式
    (function previewTemperature() {
      const panel = document.querySelector('.cover .demo'); if (!panel) return; const range = panel.querySelector('input'), chart = panel.querySelector('svg');
      function update() { const temp = Number(range.value), probs = softT(Z, temp), percent = p => (100 * p).toFixed(1) + '%'; panel.querySelector('output').textContent = temp.toFixed(1); chart.setAttribute('aria-label', W.map((w, i) => w + ' ' + percent(probs[i])).join('，'));
        chart.innerHTML = W.map((w, i) => `<g transform="translate(0,${24 * i + 3})"><text x="0" y="14">${w}</text><rect x="43" y="2" width="191" height="14" rx="4" fill="#ffffff17"/><rect x="43" y="2" width="${191 * probs[i]}" height="14" rx="4" fill="${i === 0 ? '#86e8da' : '#91bdf8'}"/><text x="299" y="14" text-anchor="end">${percent(probs[i])}</text></g>`).join(''); panel.querySelector('small').textContent = '「穩定」被選中的機率為 ' + percent(probs[0]); }
      range.addEventListener('input', update); update();
    })();
    const N = 24, box = h('div'), sv = svgBox(box, 720, 268), X0 = 62, BW = 300, Y = i => 54 + i * 34, head = T(sv, X0, 22, '', { w: 700 }), h2 = T(sv, 452, 22, '', { w: 700 }), h3 = T(sv, 452, 40, '', { f: 12, c: '#4a5b75' });
    const rows = W.map((w, i) => { const t = T(sv, 54, Y(i) + 15, w, { a: 'end', w: 700, f: 15 }); s('rect', { x: X0, y: Y(i), width: BW, height: 21, rx: 5, fill: '#e9eff8' }, sv); return { t, r: s('rect', { x: X0, y: Y(i), height: 21, rx: 5 }, sv), v: T(sv, 0, Y(i) + 15, '', { w: 700, halo: 1 }) }; }), gd = s('g', null, sv), pk = s('rect', { x: 4, width: 360, height: 29, rx: 7, fill: 'none', stroke: OR, 'stroke-width': 2.6, opacity: 0 }, sv);
    const calc = h('div', { class: 'mv-calc' }), chips = h('div', { class: 'chips' }), k1 = kpi('出現幾種不同的詞'), k2 = kpi('候選池（Top-p 內）'), msg = h('div');
    function run() { const p = softT(Z, Te), ord = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); let c = 0; const nuc = new Set(); ord.forEach(([v, i]) => { if (c < P - 1e-9) { nuc.add(i); c += v; } }); const pn = p.map((v, i) => nuc.has(i) ? v : 0), sn = S.sum(pn), pf = pn.map(v => v / sn), r = rng(seed * 97 + Math.round(Te * 100)), d = Array.from({ length: 20 }, () => samp(pf, r)); M = { p, nuc, pf, sn, d, uniq: new Set(d).size };
      msg.innerHTML = ''; msg.append(h('div', { class: 'note' + (Te >= 1 ? ' bad' : ''), style: fs14 }, Te === 0 ? '溫度 0：每次都選「穩定」，不會抽到別的詞；如果它是錯的，就每次都錯。' : Te <= .3 ? '低溫：幾乎都選「穩定」，但仍可能抽到別的詞，也可能每次都錯在同一個地方。' : Te < 1 ? '中溫：多半選「穩定」，偶爾換詞。' : `高溫：各個詞的機率變接近，連「惡化」也常被抽到。同一位病人，可能寫成相反的意思，不適合查資料的問答。${P < 1 ? 'Top-p 把機率低的候選（灰色）排除，不會被抽到。' : '試著調低 Top-p。'}`),
        h('div', { class: 'note warn', style: fs14 }, h('b', null, '要記得：'), '溫度只影響怎麼挑詞，不會讓答案變正確。設成 0，只是每次都選機率最高的那個；如果那個是錯的，就每次都錯。要減少編造，得給它資料（RAG），再由人核對。')); }
    function show(anim, back) {
      if (an) an.stop(); const k = Math.max(0, fi - 3), done = fi === N - 1, zero = Te <= .001, zt = Z.map(v => zero ? 0 : v / Te), val = fi === 0 ? Z : fi === 1 ? (zero ? Z : zt) : fi === 2 ? M.p : M.pf, mx = fi === 0 ? Math.max(...Z) * 1.2 : fi === 1 ? Math.max(...val) * 1.2 : 1, to = val.map(v => v / mx * BW), fr = bw.slice(), last = k ? M.d[k - 1] : -1;
      rows.forEach((r, i) => { const out = fi >= 3 && !M.nuc.has(i), col = out ? '#c3cedd' : i === 0 ? C.bad : i === 3 ? OR : C.accent; r.r.setAttribute('fill', fi < 2 ? GR : col); r.t.setAttribute('opacity', out ? .4 : 1); r.v.textContent = fi === 1 && zero ? '' : out ? '排除' : val[i].toFixed(2); });
      head.textContent = ['① 模型給每個詞的分數', zero ? '② 溫度 0：直接取分數最高的' : `② 分數 ÷ 溫度 ${Te.toFixed(1)}`, `③ 變成機率（溫度 ${Te.toFixed(1)}）`][fi] || `④ 只留 Top-p ${P.toFixed(2)} 內的詞`; h2.textContent = fi >= 3 ? `抽 ${k} 次` : ''; h3.textContent = fi >= 3 ? '一點＝抽到一次' : '';
      const cnt = W.map(() => 0); gd.innerHTML = ''; let nw = null; M.d.slice(0, k).forEach((w, j) => { const cx = 460 + (cnt[w] % 20) * 13, e = s('circle', { cx, cy: Y(w) + 11, r: 5.4, fill: w === 0 ? C.bad : w === 3 ? OR : C.accent }, gd); cnt[w]++; if (j === k - 1) nw = [e, cx]; });
      pk.setAttribute('opacity', last >= 0 && !done ? 1 : 0); if (last >= 0) pk.setAttribute('y', Y(last) - 4);
      an = tween(anim ? (fi > 3 ? 220 : 620) : 0, p => { bw = fr.map((v, i) => lerp(v, to[i], p)); rows.forEach((r, i) => { r.r.setAttribute('width', Math.max(0, bw[i])); r.v.setAttribute('x', X0 + bw[i] + 7); }); if (nw && anim && !back) nw[0].setAttribute('cx', lerp(X0 + bw[last], nw[1], p)); });
      follow(box, fi >= 3 ? .82 : .1, anim);
      if (chips.childElementCount > k) chips.innerHTML = ''; for (let j = chips.childElementCount; j < k; j++) { const d = W[M.d[j]]; chips.append(tok(d, { bg: d === '穩定' ? '#fbe4e4' : d === '惡化' ? '#fdeedd' : undefined })); }
      if (fi === 0) lines(calc, h('b', null, '「這位病人的病情 ___」'), '模型先替每個候選詞打分數，還不是機率。'); else if (fi === 1) lines(calc, h('b', null, zero ? '溫度 0：不除，直接選最高分' : `每個分數除以 ${Te.toFixed(1)}`), zero ? '只剩「穩定」一個可能。' : m(`穩定 ${Z[0].toFixed(1)} ÷ ${Te.toFixed(1)} = ${zt[0].toFixed(2)}，起伏 ${Z[5].toFixed(1)} ÷ ${Te.toFixed(1)} = ${zt[5].toFixed(2)}`), zero ? '' : Te < 1 ? '溫度低於 1，差距被放大。' : Te > 1 ? '溫度高於 1，差距被縮小。' : '溫度等於 1，差距不變。');
      else if (fi === 2) lines(calc, h('b', null, '換算成加起來等於 1 的機率'), `「穩定」${M.p[0].toFixed(2)}，「惡化」${M.p[3].toFixed(2)}。`); else if (fi === 3) lines(calc, h('b', null, `Top-p ${P.toFixed(2)}：從高到低加，加到 ${P.toFixed(2)} 為止`), M.nuc.size === 6 ? '六個詞都留下。' : `留下 ${M.nuc.size} 個詞：${[...M.nuc].map(i => M.p[i].toFixed(2)).join('＋')}，加起來約 ${M.sn.toFixed(2)}。其餘排除，再重新分配成 1。`); else lines(calc, h('b', null, done ? '抽完 20 次' : `第 ${k} 次：抽到「${W[last]}」`), done ? W.map((w, i) => cnt[i] ? `${w} ${cnt[i]}` : '').filter(Boolean).join('、') + ' 次。' : '照機率抽籤，機率高的比較容易中。');
      k1.v.textContent = done ? String(M.uniq) : '—'; k1.v.className = 'v ' + (done ? (M.uniq > 3 ? 'bad' : 'good') : ''); k2.v.textContent = fi >= 3 ? M.nuc.size + ' 個' : '—';
    }
    run(); fi = N - 1; const p = player({ count: () => N, get: () => fi, set: i => { const b = i < fi; fi = i; show(true, b); }, ms: i => i < 3 ? 1900 : i === 3 ? 1500 : 330 }), end = () => { p.stop(); fi = N - 1; run(); lk(); show(true, true); p.sync(); }, replay = from => { p.stop(); run(); lk(); fi = from; chips.innerHTML = ''; show(true); p.play(); };
    const s1 = slider('Temperature', 0, 2, .1, () => Te, v => Te = +v.toFixed(1), end, v => (+v).toFixed(1)), s2 = slider('Top-p', .1, 1, .05, () => P, v => P = +v.toFixed(2), end, v => (+v).toFixed(2));
    const setTP = (t, q) => { [[s1, t], [s2, q]].forEach(([e, v]) => { const i = e.querySelector('input'); i.value = v; i.dispatchEvent(new Event('input')); }); Te = t; P = q; replay(0); };
    $('#w-temp').prepend(row(s1, s2, h('button', { class: 'btn sm', onclick: () => { seed++; replay(3); } }, '再抽 20 次')), row(lbl('講義第 36–37 頁'), ...[[.3, 1, '溫度 0.3'], [.7, 1, '溫度 0.7'], [1.4, 1, '溫度 1.4'], [.7, .8, '溫度 0.7＋Top-p 0.8']].map(([t, q, n]) => h('button', { class: 'btn sm', onclick: () => setTP(t, q) }, n))), p.el, calc, wide(box), chips, h('div', { class: 'kpi' }, k1.box, k2.box), msg,
      tbl(['參數', '它做什麼', '先這樣設', '設錯會怎樣'], [['Temperature', '調整機率集中或分散', '查資料的問答先用 0–0.3', '太高：用詞和格式不穩定'], ['Top-p', '只留機率高的詞，加起來到 p 為止', '先固定溫度，再改它', '太高：冷門的詞也會被抽到'], ['Max Tokens', '超過就停', '估計字數，多留 20%', '太小：句子被切斷'], ['Frequency Penalty', '用過的詞會扣分', '先設 0', '太高：術語被迫換詞'], ['Seed', '讓抽樣盡量可以重現', '測試時固定一個數字', '不固定：不知道差別是不是抽樣造成的']]), h('p', { class: 'ai' }, '候選詞的分數為示意，和講義第 36 頁相同。課堂練習：溫度 0.3、0.7、1.4，同一題各問幾次，比較答案。'));
    const lk = lock([calc, chips], () => N, () => fi, i => { fi = i; show(false); }); fi = Motion.RM ? N - 1 : 0; chips.innerHTML = ''; show(false); p.sync(); autoplay(box, p);
  })();

  Motion.init({ skip: ['p13', 'p17', 'p18'] });
})();
