/* M4 逐步動畫（2026-12-28）：w-boot、w-ada、w-gb、w-lof、w-wf
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, C, rng, randn, seg, slider, scale, svgBox } = U, { tween, lerp, player, autoplay } = Motion, { lbl } = window.M4;
  const GR = '#93a3b8', NAVY = '#14274a', OR = '#e08a2c', PALE = '#dfe7f2', fs14 = { fontSize: '14px' };
  document.head.append(h('style', null, '.m4-w{overflow-x:auto}.m4-w svg.chart{min-width:600px}.m4-lines{font-family:var(--mono);font-size:13px}.m4-lines>div{transition:opacity .3s}.m4-lines>div.off{opacity:.12}#w-wf rect{transition:fill .3s,opacity .3s}#w-tasks .tag{align-self:center}'));
  const kpi = (k, v, cls) => { const e = h('div', { class: 'v ' + (cls || '') }, v), t = h('div', { class: 'k' }, k); return { box: h('div', null, t, e), v: e, k: t }; };
  const wide = b => h('div', { class: 'm4-w' }, b), row = (...a) => h('div', { class: 'row' }, ...a), m = t => h('span', { class: 'm' }, t), HALO = 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round;';
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || NAVY};${o.halo ? HALO : ''}` }, g);
  const lines = (el, ...a) => { el.innerHTML = ''; a.filter(Boolean).forEach(x => el.append(h('div', null, ...(Array.isArray(x) ? x : [x])))); };
  const legend = (...a) => h('div', { class: 'legend', style: { margin: '4px 0' } }, a.map(([c, t]) => h('span', null, h('i', { style: { background: c } }), t)));

  /* 先量出每一步最高的文字框，固定高度，播放時版面不跳動 */
  function lock(els, count, get, set) { let w = 0; const go = () => { const q = els[0].clientWidth; if (!q || q === w) return; w = q; const N = count(), k = get(), mx = els.map(() => 0); els.forEach(e => e.style.minHeight = ''); for (let i = 0; i < N; i++) { set(i); els.forEach((e, j) => mx[j] = Math.max(mx[j], e.offsetHeight)); } els.forEach((e, j) => e.style.minHeight = mx[j] + 'px'); set(k); }; if ('ResizeObserver' in window) new ResizeObserver(go).observe(els[0]); return () => { w = 0; go(); }; }

  // ================= P04 Bootstrap =================
  (function () {
    const LEC = [4, 10, 9, 3, 6, 10, 8, 10, 2, 10]; let n = 10, seed = 1, lec = true, sq, F, fi, avg, an = null, E;
    const W = 640, box = h('div'), calc = h('div', { class: 'mv-calc', style: { minHeight: '84px' } }), k1 = kpi('這次 OOB 比例'), k2 = kpi('200 次平均'), k3 = kpi('(1 − 1/n)ⁿ');
    function build() {
      const r = rng(seed * 13 + n); sq = lec ? LEC.map(v => v - 1) : Array.from({ length: n }, () => Math.floor(r() * n));
      avg = 0; const r2 = rng(99 + n); for (let k = 0; k < 200; k++) { const c = new Array(n).fill(0); for (let i = 0; i < n; i++) c[Math.floor(r2() * n)]++; avg += c.filter(v => !v).length / n; } avg /= 200;
      const st = n <= 10 ? 1 : n / 10; F = [0]; for (let k = st; k <= n; k += st) F.push(k); fi = F.length - 1;
      if (n > 100) { const sv = svgBox(box, W, 60); T(sv, W / 2, 36, 'n = 1000 時格子太多，只顯示統計結果。', { a: 'middle' }); E = null; return; }
      const cols = n <= 30 ? 10 : 20, rows = n / cols, cw = 600 / cols, ch = Math.min(cw, 40), gh = rows * ch, sv = svgBox(box, W, 2 * gh + 86), P = (i, y0) => [20 + (i % cols + .5) * cw, y0 + (Math.floor(i / cols) + .5) * ch], y1 = 28, y2 = 28 + gh + 44, w = cw - 4, hh = ch - 4;
      T(sv, 20, 18, `原始資料：${n} 筆（抽完放回，所以同一筆可能再被抽到）`, { w: 700 }); T(sv, 20, y2 - 10, `抽出來的訓練資料：也是 ${n} 筆`, { w: 700 });
      const f = n <= 10 ? 15 : n <= 30 ? 13 : 10, src = Array.from({ length: n }, (_, i) => { const [x, y] = P(i, y1); return { r: s('rect', { x: x - w / 2, y: y - hh / 2, width: w, height: hh, rx: 6, fill: '#fff', stroke: GR }, sv), t: T(sv, x, y + f * .35, '#' + (i + 1), { a: 'middle', f, w: 600 }), b: T(sv, x + w / 2 - 3, y - hh / 2 + 10, '', { a: 'end', f: Math.min(11, f), w: 700, c: '#fff' }) }; });
      for (let i = 0; i < n; i++) { const [x, y] = P(i, y2); s('rect', { x: x - w / 2, y: y - hh / 2, width: w, height: hh, rx: 6, fill: '#f3f7fd', stroke: '#cdd8e8', 'stroke-dasharray': '3 3' }, sv); }
      const ball = sq.map((v, i) => { const g = s('g', { opacity: 0 }, sv); s('rect', { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 6, fill: C.accent }, g); T(g, 0, f * .35, '#' + (v + 1), { a: 'middle', f, w: 700, c: '#fff' }); return { g, a: P(v, y1), b: P(i, y2) }; });
      E = { src, ball };
    }
    function show(anim, back) {
      if (an) an.stop(); const k = F[fi], cnt = new Array(n).fill(0); sq.slice(0, k).forEach(v => cnt[v]++); const oob = cnt.filter(c => !c).length, done = k === n, th = (1 - 1 / n) ** n, k0 = fi ? F[fi - 1] : 0;
      if (E) {
        E.src.forEach((q, i) => { const c = cnt[i], miss = done && !c; q.r.setAttribute('fill', c ? C.accent : miss ? '#fdf0e7' : '#fff'); q.r.setAttribute('fill-opacity', c ? Math.min(1, .3 + c * .2) : 1); q.r.setAttribute('stroke', miss ? C.amber : c ? C.accent : GR); q.r.setAttribute('stroke-width', miss ? 2.4 : 1); q.r.setAttribute('stroke-dasharray', miss ? '5 3' : 'none'); q.t.style.fill = c > 1 ? '#fff' : miss ? C.amber : NAVY; q.b.textContent = c > 1 && n <= 30 ? '×' + c : ''; });
        E.ball.forEach((b, i) => { b.g.setAttribute('opacity', i < k ? 1 : 0); b.g.setAttribute('transform', `translate(${b.b})`); });
        const mv = E.ball.slice(k0, k); if (anim && mv.length && !back) an = tween(n <= 10 ? 620 : 500, p => mv.forEach(b => b.g.setAttribute('transform', `translate(${lerp(b.a[0], b.b[0], p)} ${lerp(b.a[1], b.b[1], p)})`)));
      }
      const last = k ? sq[k - 1] : -1;
      if (!k) lines(calc, h('b', null, '還沒開始抽'), `每次從 ${n} 筆裡隨機抽 1 筆，記下來再放回去，共抽 ${n} 次。`);
      else if (!done) lines(calc, h('b', null, `第 ${k} 次：抽到 #${last + 1}`), cnt[last] > 1 ? `#${last + 1} 已經被抽到 ${cnt[last]} 次。` : '記下來，放回去。', `到目前為止，還有 ${oob} 筆沒被抽到。`);
      else lines(calc, h('b', null, lec ? '講義範例：依序抽到 ' + LEC.map(v => '#' + v).join('、') : `抽完 ${n} 次`), `${oob} 筆從頭到尾沒被抽到（橘色虛線框）：這些就是袋外樣本 OOB。`, m(`OOB 比例 = ${oob} ÷ ${n} = ${(oob / n * 100).toFixed(1)}%`));
      k1.v.textContent = done ? (oob / n * 100).toFixed(1) + '%' : '—'; k2.v.textContent = (avg * 100).toFixed(1) + '%'; k3.v.textContent = (th * 100).toFixed(1) + '%';
    }
    build(); const p = player({ count: () => F.length, get: () => fi, set: i => { const b = i < fi; fi = i; show(true, b); }, ms: () => 950 });
    const again = go => { p.stop(); build(); lk(); if (go && n <= 100) fi = 0; show(false); p.sync(); if (go && n <= 100) p.play(); };
    const sg = seg([[10, '10'], [30, '30'], [100, '100'], [1000, '1000']], () => n, v => { n = v; lec = false; }, () => again());
    $('#w-boot').append(row(lbl('資料筆數 n'), sg, h('button', { class: 'btn sm', onclick: () => { lec = false; seed++; again(true); } }, '再抽一次'), h('button', { class: 'btn sm', onclick: () => { n = 10; lec = true; sg.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === 0)); again(); } }, '↺ 講義範例')), p.el, calc, wide(box), h('div', { class: 'kpi', style: { marginTop: '8px' } }, k1.box, k2.box, k3.box),
      h('div', { class: 'note', style: fs14 }, 'n → ∞ 時 (1 − 1/n)ⁿ → 1/e ≈ 36.8%。每棵樹都有約三分之一的資料沒看過，可以拿來當驗證資料（OOB）。Python 設 oob_score=True；AI Studio 官方文件的輸出沒有列 OOB，請用 Cross Validation。'));
    const lk = lock([calc], () => F.length, () => fi, i => { fi = i; show(false); }); fi = 0; show(false); p.sync(); autoplay(box, p);
  })();

  // ================= P05 AdaBoost 三輪手算 =================
  (function () {
    let W0 = [[0, 1, 2], [3, 4, 5], [6, 7]], ed = 0, H, F, fi, an = null, hs = null; const I10 = [...Array(10).keys()], sm = i => i + 1;
    const W = 720, HH = 300, box = h('div'), sv = svgBox(box, W, HH), X = i => 74 + i * 64, B = 250; let yHi = .3;
    const yy = v => B - v / yHi * 196, gA = s('g', null, sv), head = T(sv, 46, 18, '', { w: 700 });
    const bars = I10.map(i => { const r = s('rect', { x: X(i) - 20, width: 40, y: B, height: 0, rx: 4, fill: C.accent }, sv), t = T(sv, X(i), B, '', { a: 'middle', f: 13, w: 700, halo: 1 }), n = s('g', { style: 'cursor:pointer' }, sv), c = s('circle', { cx: X(i), cy: B + 24, r: 14, fill: '#fff', stroke: GR, 'stroke-width': 1.6 }, n), l = T(n, X(i), B + 29, sm(i), { a: 'middle', w: 700 }); n.addEventListener('click', () => flip(i)); return { r, t, c, l }; });
    const calc = h('div', { class: 'mv-calc', style: { minHeight: '112px' } }), txt = h('div', { class: 'note m4-lines' }), end = h('div'), sel = h('div', { class: 'row', style: { gap: '4px' } });
    function run() { let w = new Array(10).fill(.1); H = [{ w: w.slice() }];
      for (let t = 0; t < 3; t++) { const wr = new Set(W0[t]), eps = S.sum(W0[t].map(i => w[i])); if (eps <= 0 || eps >= .5) { H.push({ eps, bad: true, w: w.slice(), before: w.slice(), wr }); break; } const a = .5 * Math.log((1 - eps) / eps), before = w.slice(); w = w.map((v, i) => v * Math.exp(wr.has(i) ? a : -a)); const z = S.sum(w); w = w.map(v => v / z); H.push({ eps, a, w: w.slice(), before, wr }); } }
    let score, fw, AL;
    function build() {
      run(); yHi = Math.ceil(Math.max(.3, ...H.flatMap(q => q.w)) * 10) / 10; F = [['init', 0]]; H.slice(1).forEach((q, k) => { F.push(['wrong', k + 1]); if (!q.bad) F.push(['alpha', k + 1], ['w', k + 1]); }); const ok = H.every(q => !q.bad); if (ok) F.push(['vote', 3]); fi = F.length - 1;
      AL = H.slice(1).filter(q => !q.bad); score = I10.map(i => S.sum(AL.map(q => q.wr.has(i) ? -q.a : q.a))); fw = score.map((v, i) => v > 0 ? null : i + 1).filter(Boolean);
      txt.innerHTML = ''; const add = (t, k, st) => { const d = h('div', { style: st || {} }, t); d.dataset.k = k; txt.append(d); }; add('【初始】每筆權重 w = 1/10 = 0.100', 0);
      H.slice(1).forEach((q, k) => { const ws = [...q.wr].map(sm).join(', '); if (q.bad) { add(`【第 ${k + 1} 輪】分錯 {${ws}}，ε = ${q.eps.toFixed(4)}：${q.eps <= 0 ? '全對，α 無限大——一個分類器就完美，不需要 Boosting' : 'ε ≥ 0.5，比亂猜還差，AdaBoost 會丟棄這個分類器'}。`, k * 3 + 1, { color: 'var(--bad)' }); return; }
        const i0 = [...q.wr][0], j0 = I10.find(i => !q.wr.has(i)); add(`【第 ${k + 1} 輪】h${k + 1} 分錯 {${ws}}：ε = ${[...q.wr].map(i => q.before[i].toFixed(4)).join(' + ')} = ${q.eps.toFixed(4)}；α = 0.5 × ln(${(1 - q.eps).toFixed(4)} / ${q.eps.toFixed(4)}) = ${q.a.toFixed(4)}`, k * 3 + 2);
        add(`→ 分錯者 ${q.before[i0].toFixed(4)} → ${q.w[i0].toFixed(4)}（×${(q.w[i0] / q.before[i0]).toFixed(2)}）；分對者 ${q.before[j0].toFixed(4)} → ${q.w[j0].toFixed(4)}`, k * 3 + 3, { paddingLeft: '1.2em', color: 'var(--muted)' }); });
      if (ok) add(`【最終】H(x) = sign( ${AL.map((q, k) => `${q.a.toFixed(4)}·h${k + 1}`).join(' + ')} )`, F.length - 1, { marginTop: '4px', fontWeight: 700 });
      end.innerHTML = ''; if (ok) { const e = fw.length ? fw[0] - 1 : -1; end.append(h('div', { class: 'note' + (fw.length ? ' warn' : ''), style: fs14 }, fw.length ? `最終投票：樣本 ${fw.join('、')} 的加權票 ≤ 0，仍被 H(x) 判錯。例如樣本 ${e + 1}：${AL.map(q => `${q.wr.has(e) ? '−' : '+'}${q.a.toFixed(3)}`).join(' ')} = ${score[e].toFixed(3)}。三輪還不夠，實務上會繼續加分類器。錯誤率一輪比一輪低，只是這個例子剛好如此。` : '最終加權投票把十筆都判對了：每一筆被分錯的那一輪，都被其他輪的票數蓋過。')); }
      sel.innerHTML = ''; sel.append(lbl(`點樣本切換「第 ${ed + 1} 輪分錯」：`), ...I10.map(i => { const on = W0[ed].includes(i), b = h('button', { class: 'btn sm', style: on ? { background: 'var(--bad)', color: '#fff', borderColor: 'var(--bad)' } : {} }, i + 1); b.onclick = () => flip(i); return b; }));
    }
    function flip(i) { W0[ed] = W0[ed].includes(i) ? W0[ed].filter(q => q !== i) : [...W0[ed], i].sort((a, b) => a - b); again(); }
    function show(anim) {
      if (an) an.stop(); const [k, t] = F[fi], q = H[t], vote = k === 'vote', w = vote ? score : k === 'w' || k === 'init' ? q.w : q.before, col = I10.map(i => vote ? (score[i] > 0 ? C.good : C.bad) : k === 'init' ? C.accent : q.wr.has(i) ? C.bad : C.accent), mx = Math.max(...score.map(Math.abs), .1), Z = 134;
      gA.innerHTML = ''; if (vote) { s('line', { x1: 40, x2: W - 10, y1: Z, y2: Z, stroke: NAVY, 'stroke-width': 1.4 }, gA); T(gA, 34, Z + 4, '0', { a: 'end', f: 12 }); } else [0, 1 / 3, 2 / 3, 1].forEach(f => { s('line', { x1: 40, x2: W - 10, y1: yy(f * yHi), y2: yy(f * yHi), class: 'grid' }, gA); T(gA, 34, yy(f * yHi) + 4, (f * yHi).toFixed(1), { a: 'end', f: 12, c: '#4a5b75' }); });
      head.textContent = vote ? '三輪加權投票：往上＝判對，往下＝判錯' : k === 'init' ? '每筆樣本的權重' : k === 'w' ? `第 ${t} 輪後的權重` : `第 ${t} 輪開始時的權重（紅＝這一輪分錯）`;
      const to = w.map(v => vote ? (v >= 0 ? [Z - v / mx * 96, v / mx * 96] : [Z, -v / mx * 96]) : [yy(v), B - yy(v)]), fr = hs || to; hs = to;
      an = tween(anim ? (k === 'w' || vote ? 1000 : 450) : 0, p => bars.forEach((b, i) => { const y = lerp(fr[i][0], to[i][0], p), g = Math.max(1, lerp(fr[i][1], to[i][1], p)); b.r.setAttribute('y', y); b.r.setAttribute('height', g); b.t.setAttribute('y', vote && w[i] < 0 ? y + g + 15 : y - 6); }));
      bars.forEach((b, i) => { const bad = k !== 'init' && (vote ? score[i] <= 0 : q.wr.has(i)); b.r.setAttribute('fill', col[i]); b.t.textContent = vote ? (w[i] < 0 ? '−' : '+') + Math.abs(w[i]).toFixed(2) : w[i].toFixed(3); b.c.setAttribute('fill', bad ? C.bad : '#fff'); b.c.setAttribute('stroke', bad ? C.bad : GR); b.l.style.fill = bad ? '#fff' : NAVY; });
      txt.querySelectorAll('[data-k]').forEach(d => d.classList.toggle('off', +d.dataset.k > fi)); end.style.visibility = vote ? 'visible' : 'hidden';
      const i0 = q.wr && [...q.wr][0], j0 = q.wr && I10.find(i => !q.wr.has(i));
      if (k === 'init') lines(calc, h('b', null, '起點：十筆樣本一樣重'), m('每筆權重 = 1 ÷ 10 = 0.100'), '分錯的樣本，下一輪會變重，讓下一個分類器先顧好它。');
      if (k === 'wrong') lines(calc, h('b', null, `第 ${t} 輪　① 找出分錯的樣本`), m(`ε = 分錯者的權重加起來 = ${q.wr.size ? [...q.wr].map(i => q.before[i].toFixed(3)).join(' + ') + ' = ' : ''}${q.eps.toFixed(4)}`), q.bad ? (q.eps <= 0 ? '全部分對，不必再做下去。' : 'ε ≥ 0.5，比亂猜還差，停止。') : t > 1 ? '前面被加重的樣本，現在一錯就占很多。' : 'ε 是「加權的」錯誤率，不是單純數錯幾筆。');
      if (k === 'alpha') lines(calc, h('b', null, `第 ${t} 輪　② 這個分類器說話有多大聲`), m(`α = 0.5 × ln(${(1 - q.eps).toFixed(4)} ÷ ${q.eps.toFixed(4)}) = ${q.a.toFixed(4)}`), `錯得越少，α 越大，最後投票時越有份量。`);
      if (k === 'w') lines(calc, h('b', null, `第 ${t} 輪　③ 分錯的加重，分對的減輕`), m(`分錯者 ${q.before[i0].toFixed(4)} → ${q.w[i0].toFixed(4)}（×${(q.w[i0] / q.before[i0]).toFixed(2)}）`), m(`分對者 ${q.before[j0].toFixed(4)} → ${q.w[j0].toFixed(4)}`), '調整後十筆加起來仍是 1；分錯的那幾筆合計正好占一半。');
      if (vote) lines(calc, h('b', null, '最後：三個分類器加權投票'), '每筆樣本：分對的那輪加 α，分錯的那輪減 α。', fw.length ? `樣本 ${fw.join('、')} 的總分 ≤ 0，還是判錯。` : '十筆的總分都大於 0，全部判對。');
    }
    build(); fi = 0; show(false);
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: i => ({ init: 1800, wrong: 2300, alpha: 2300, w: 2700, vote: 1000 })[F[i][0]] }), lk = lock([calc], () => F.length, () => fi, i => { fi = i; show(false); }), again = () => { p.stop(); build(); lk(); show(true); p.sync(); };
    $('#w-ada').append(row(lbl('編輯'), seg([[0, '第 1 輪'], [1, '第 2 輪'], [2, '第 3 輪']], () => ed, v => ed = v, () => { const k = fi; build(); fi = k; }), h('button', { class: 'btn sm', onclick: () => { W0 = [[0, 1, 2], [3, 4, 5], [6, 7]]; again(); } }, '↺ 講義例子')), h('div', { style: { height: '8px' } }), sel, p.el, calc, wide(box), txt, end);
    autoplay(box, p);
  })();

  // ================= P06 梯度提升：一棵一棵補殘差 =================
  (function () {
    const f = x => Math.sin(x) * 1.2 + .25 * x, r = rng(606), mk = N => Array.from({ length: N }, () => { const x = r() * 10; return [x, f(x) + .45 * randn(r)]; }), TR = mk(60), VA = mk(80), Ys = TR.map(p => p[1]), m0 = S.mean(Ys);
    const rtree = (X, R, d) => { if (d === 0 || X.length < 4) return { v: S.mean(R) }; const id = X.map((_, i) => i).sort((a, b) => X[a] - X[b]); let best = null, sl = 0, sl2 = 0; const st = S.sum(R), st2 = S.sum(R.map(v => v * v)), n = R.length;
      for (let k = 0; k < n - 1; k++) { const v = R[id[k]]; sl += v; sl2 += v * v; if (k < 1 || X[id[k]] === X[id[k + 1]]) continue; const nl = k + 1, nr = n - nl, sse = sl2 - sl * sl / nl + (st2 - sl2) - (st - sl) ** 2 / nr; if (!best || sse < best.sse) best = { sse, t: (X[id[k]] + X[id[k + 1]]) / 2 }; }
      if (!best) return { v: S.mean(R) }; const L = [], RR = [], LX = [], RX = []; X.forEach((x, i) => x <= best.t ? (LX.push(x), L.push(R[i])) : (RX.push(x), RR.push(R[i]))); return { t: best.t, l: rtree(LX, L, d - 1), r: rtree(RX, RR, d - 1) }; };
    const tp = (t, x) => { while (t.t != null) t = x <= t.t ? t.l : t.r; return t.v; }, MAXN = 300, G = Array.from({ length: 101 }, (_, i) => i / 10), cache = {};
    const fit = (lr, d) => { const key = lr + '|' + d; if (cache[key]) return cache[key]; const X = TR.map(p => p[0]); let F = TR.map(() => m0), Fv = VA.map(() => m0); const trees = [], tr = [], va = [], pr = [F];
      for (let k = 1; k <= MAXN; k++) { const res = Ys.map((y, i) => y - F[i]), t = rtree(X, res, d); trees.push(t); F = F.map((v, i) => v + lr * tp(t, X[i])); Fv = Fv.map((v, i) => v + lr * tp(t, VA[i][0])); pr.push(F); tr.push(S.mean(F.map((v, i) => (v - Ys[i]) ** 2))); va.push(S.mean(Fv.map((v, i) => (v - VA[i][1]) ** 2))); }
      return cache[key] = { trees, tr, va, pr, best: va.indexOf(Math.min(...va)) + 1 }; };
    const curve = (R, k) => { const c = R.cv = R.cv || [G.map(() => m0)]; while (c.length <= k) { const t = R.trees[c.length - 1], q = c[c.length - 1]; c.push(G.map((x, i) => q[i] + R.lr * tp(t, x))); } return c[k]; };
    let lr = .1, d = 2, n = 1, an = null, cur = null; const ST = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 40, 60, 80, 100, 150, 200, 250, 300];
    const W = 480, H = 470, box = h('div'), sv = svgBox(box, W, H), x = scale(0, 10, 34, W - 10), y = scale(-2, 4.5, 268, 26), z = scale(-3, 3, 446, 312), cp = s('clipPath', { id: 'm4gb' }, s('defs', null, sv)); s('rect', { x: 34, y: 0, width: W - 44, height: H }, cp);
    T(sv, 34, 16, '目前的預測（紅線）與還差多少（橘色短線）', { w: 700 }); T(sv, 34, 302, '這一棵樹要學的：前面剩下的殘差', { w: 700 });
    [-2, 0, 2, 4].forEach(t => { s('line', { x1: 34, x2: W - 10, y1: y(t), y2: y(t), class: 'grid' }, sv); T(sv, 28, y(t) + 4, t, { a: 'end', f: 12, c: '#4a5b75' }); }); [-2, 0, 2].forEach(t => { s('line', { x1: 34, x2: W - 10, y1: z(t), y2: z(t), class: t ? 'grid' : 'axis' }, sv); T(sv, 28, z(t) + 4, t, { a: 'end', f: 12, c: '#4a5b75' }); }); [0, 2, 4, 6, 8, 10].forEach(t => T(sv, x(t), 462, t, { a: 'middle', f: 12, c: '#4a5b75' }));
    const g = s('g', { 'clip-path': 'url(#m4gb)' }, sv); VA.forEach(p => s('circle', { cx: x(p[0]), cy: y(p[1]), r: 2.6, fill: '#c3cedd' }, g));
    const rs = TR.map(p => s('line', { x1: x(p[0]), x2: x(p[0]), y1: y(p[1]), stroke: OR, 'stroke-width': 2, opacity: .7 }, g)); TR.forEach(p => s('circle', { cx: x(p[0]), cy: y(p[1]), r: 3.6, fill: C.blue }, g));
    s('polyline', { points: G.map(v => `${x(v)},${y(f(v))}`).join(' '), fill: 'none', stroke: NAVY, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, g); const ln = s('polyline', { fill: 'none', stroke: C.bad, 'stroke-width': 3 }, g), rd = TR.map(p => s('circle', { cx: x(p[0]), r: 3.4, fill: OR }, g)), tl = s('polyline', { fill: 'none', stroke: C.good, 'stroke-width': 3 }, g);
    const eb = h('div'), W2 = 420, H2 = 250; let ev, ex, ey, em;
    const calc = h('div', { class: 'mv-calc', style: { minHeight: '112px' } }), k1 = kpi('訓練 MSE'), k2 = kpi('驗證 MSE'), k3 = kpi('早停建議棵數', '', 'good'), msg = h('div', { class: 'note', style: { ...fs14, minHeight: '96px' } });
    function errs() { const R = fit(lr, d), mx = Math.min(Math.max(R.va[0], R.tr[0]) * 1.05, 2.5); ev = svgBox(eb, W2, H2); ex = scale(1, MAXN, 40, W2 - 10); ey = scale(0, mx, H2 - 40, 14); U.ticks(0, mx, 4).forEach(t => { s('line', { x1: 40, x2: W2 - 10, y1: ey(t), y2: ey(t), class: 'grid' }, ev); T(ev, 34, ey(t) + 4, t, { a: 'end', f: 12, c: '#4a5b75' }); }); [1, 100, 200, 300].forEach(t => T(ev, ex(t), H2 - 22, t, { a: 'middle', f: 12, c: '#4a5b75' })); T(ev, W2 - 10, H2 - 4, '棵數', { a: 'end', f: 13, c: '#4a5b75' }); T(ev, 46, 24, 'MSE', { f: 13, c: '#4a5b75' });
      const cy = v => ey(Math.min(mx, v)); s('line', { x1: ex(R.best), x2: ex(R.best), y1: 14, y2: H2 - 40, stroke: C.good, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, ev); const rt = ex(R.best) > 300; T(ev, ex(R.best) + (rt ? -6 : 6), 42, '早停點', { f: 13, w: 700, c: C.good, a: rt ? 'end' : 'start', halo: 1 });
      [[R.tr, C.accent], [R.va, C.bad]].forEach(([q, c]) => s('polyline', { points: q.map((v, i) => `${ex(i + 1)},${cy(v)}`).join(' '), fill: 'none', stroke: c, 'stroke-width': 2.4 }, ev)); em = { l: s('line', { y1: 14, y2: H2 - 40, stroke: OR, 'stroke-width': 2 }, ev), a: s('circle', { r: 6, fill: C.accent, stroke: '#fff', 'stroke-width': 1.5 }, ev), b: s('circle', { r: 6, fill: C.bad, stroke: '#fff', 'stroke-width': 1.5 }, ev), cy }; }
    function show(ms) {
      if (an) an.stop(); const R = fit(lr, d); R.lr = lr; const c = curve(R, n), P0 = R.pr[n - 1], t = R.trees[n - 1], rz = Ys.map((v, i) => v - P0[i]), step = G.map(v => tp(t, v)), to = { c, p: R.pr[n], r: rz, s: step, e: [n, R.tr[n - 1], R.va[n - 1]] }, fr = cur || to; const L = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
      an = tween(ms, p => { const q = cur = { c: L(fr.c, to.c, p), p: L(fr.p, to.p, p), r: L(fr.r, to.r, p), s: L(fr.s, to.s, p), e: L(fr.e, to.e, p) }; ln.setAttribute('points', G.map((v, i) => `${x(v)},${y(q.c[i])}`).join(' ')); rs.forEach((e, i) => e.setAttribute('y2', y(q.p[i]))); rd.forEach((e, i) => e.setAttribute('cy', z(q.r[i]))); tl.setAttribute('points', G.map((v, i) => `${x(v)},${z(q.s[i])}`).join(' ')); const X = ex(q.e[0]); em.l.setAttribute('x1', X); em.l.setAttribute('x2', X); em.a.setAttribute('cx', X); em.b.setAttribute('cx', X); em.a.setAttribute('cy', em.cy(q.e[1])); em.b.setAttribute('cy', em.cy(q.e[2])); });
      const over = n > R.best * 1.6 && R.va[n - 1] > R.va[R.best - 1] * 1.08, under = n < R.best * .4;
      lines(calc, h('b', null, `第 ${n} 棵樹`), n === 1 ? `起點是全部的平均 ${m0.toFixed(2)}，橘點是每一筆和它差多少。` : `橘點是前 ${n - 1} 棵加起來之後，還剩下的差距。`, '綠線是這棵樹學到的（一段一段的平均）。', m(`新預測 = 舊預測 + ${lr} × 綠線`));
      k1.v.textContent = R.tr[n - 1].toFixed(3); k2.v.textContent = R.va[n - 1].toFixed(3); k2.v.className = 'v' + (over ? ' bad' : ''); k3.v.textContent = R.best; msg.className = 'note' + (over || under ? ' warn' : '');
      msg.textContent = under ? `只有 ${n} 棵、學習率 ${lr}：每棵只補一點點殘差，還沒走到——欠擬合。` : over ? `已經過了早停點（第 ${R.best} 棵）：訓練誤差還在降，驗證誤差卻回升——開始擬合雜訊。` : `接近早停點（第 ${R.best} 棵）。學習率 ${lr} 時最佳棵數約 ${R.best}；把學習率減半，需要的樹大約加倍（講義第 22 頁的曲線是示意，棵數和這裡不同）。`;
    }
    let drg = false; const near = () => { let i = 0; ST.forEach((v, j) => { if (v <= n) i = j; }); return i; };
    const ns = slider('棵數', 1, MAXN, 1, () => n, v => { n = v; drg = true; }, () => { p.stop(); show(80); }), syncN = () => { ns.querySelector('input').value = n; ns.querySelector('.val').textContent = n; };
    errs(); show(0); const p = player({ count: () => ST.length, get: near, set: i => { n = ST[i]; syncN(); show(600); }, ms: i => i < 6 ? 1500 : 950 }), re = () => { p.stop(); errs(); show(600); };
    $('#w-gb').append(row(lbl('學習率'), seg([[.05, '0.05'], [.1, '0.1'], [.3, '0.3'], [1, '1.0']], () => lr, v => lr = v, re), lbl('樹深'), seg([[1, '1（樁）'], [2, '2'], [4, '4']], () => d, v => d = v, re), ns), p.el, h('div', { class: 'grid2 stage' }, h('div', null, box, legend([C.blue, '訓練點'], ['#c3cedd', '驗證點'], [NAVY, '真實關係（虛線）'], [C.bad, '預測'])), h('div', null, calc, h('b', { style: fs14 }, '誤差曲線（綠線＝驗證誤差最低點）'), eb, legend([C.accent, '訓練誤差'], [C.bad, '驗證誤差'], [OR, '目前']), h('div', { class: 'kpi' }, k1.box, k2.box, k3.box), msg)));
    let keep = 0; lock([calc, msg], () => { keep = n; return ST.length; }, () => -1, i => { n = i < 0 ? keep : ST[i]; show(0); }); autoplay(box, p);
  })();

  // ================= P10 全域距離 vs LOF =================
  (function () {
    const { X1, X2, iA, iB } = window.M4.LOF; let ds = 'lec', X = X1, D, k = 20, fi = 0, R, an = null;
    const dist = Q => Q.map(a => Q.map(b => Math.sqrt(ML.d2(a, b)))), lof = k => { const nn = X.map((_, i) => D[i].map((d, j) => [d, j]).filter(p => p[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, k)), kd = nn.map(l => l[k - 1][0]), lrd = nn.map((l, i) => 1 / (S.mean(l.map(([d, j]) => Math.max(kd[j], d))) || 1e-9)); return { nn, kd, L: nn.map((l, i) => S.mean(l.map(([, j]) => lrd[j])) / lrd[i]) }; };
    const top = q => new Set(q.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(o => o[1])), CA = C.blue, CB = C.amber;
    const W = 620, H = 440, box = h('div'), two = h('div', { class: 'grid2' }), calc = h('div', { class: 'mv-calc', style: { minHeight: '112px' } }), msg = h('div', { class: 'note', style: fs14 }); let sv, x, y, dots, gN, gC, la, lb;
    function build() { D = dist(X); sv = svgBox(box, W, H); s('rect', { x: 6, y: 6, width: W - 12, height: H - 12, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv); const cp = s('clipPath', { id: 'm4lof' }, s('defs', null, sv)); s('rect', { x: 6, y: 6, width: W - 12, height: H - 12, rx: 12 }, cp);
      const u = ds === 'lec' ? 54 : 43, x0 = ds === 'lec' ? 12 : 100, xm = ds === 'lec' ? 0 : 1; x = v => x0 + (v - xm) * u; y = v => H - 12 - (v - xm) * u; const g = s('g', { 'clip-path': 'url(#m4lof)' }, sv); gC = s('g', null, g); gN = s('g', null, g); dots = X.map((p, i) => s('circle', { cx: x(p[0]), cy: y(p[1]), r: 4, fill: GR }, g)); la = T(g, x(X[iA][0]) + 12, y(X[iA][1]) - 10, 'A', { f: 17, w: 700, c: CA, halo: 1 }); lb = T(g, x(X[iB][0]) + 12, y(X[iB][1]) - 10, 'B', { f: 17, w: 700, c: CB, halo: 1 }); R = lof(k); }
    function panels() { two.innerHTML = ''; [['全域：第 ' + k + ' 近鄰距離（紅＝前 6 名）', R.kd], ['LOF：跟鄰居的密度比（紅＝前 6 名）', R.L]].forEach(([t, sc]) => { const b = h('div'), st = top(sc), lec = ds === 'lec'; U.scatter(b, X.map((p, i) => ({ x: p[0], y: p[1], c: i === iA || i === iB ? C.ink : st.has(i) ? C.bad : C.gray, r: i === iA || i === iB ? 6 : st.has(i) ? 5 : 3, op: .85 })), { w: 330, h: lec ? 250 : 290, xmin: lec ? 0 : 1, xmax: lec ? 11 : 10.5, ymin: lec ? 0 : 1, ymax: lec ? 8 : 10, noGrid: true, over: [(v, a, c) => [[iA, 'A'], [iB, 'B']].forEach(([i, n]) => U.s('text', { x: a(X[i][0]) + 8, y: c(X[i][1]) - 6, text: `${n}：${sc[i].toFixed(2)}`, style: 'font-size:13px;font-weight:700;fill:#14274a;' + HALO }, v))] }); two.append(h('div', null, h('b', { style: { fontSize: '13.5px' } }, t), b)); });
      msg.textContent = `到第 ${k} 個鄰居的距離：A ${R.kd[iA].toFixed(2)}、B ${R.kd[iB].toFixed(2)}。LOF 則是 A ${R.L[iA].toFixed(2)}、B ${R.L[iB].toFixed(2)}。A 的鄰居彼此很擠，只有它落單，所以 LOF 明顯大於 1；B 那一帶本來就稀疏，LOF 接近 1。單看距離，紅點多半是稀疏群的點，反而排在 A 前面。多大算異常要看資料，沒有固定值。`; }
    function show(anim) {
      if (an) an.stop(); gN.innerHTML = ''; gC.innerHTML = ''; const u = x(1) - x(0), foc = { 1: [[iA, CA]], 2: [[iB, CB]], 3: [[iA, CA]], 4: [[iB, CB]], 5: [[iA, CA], [iB, CB]] }[fi] || [], nb = fi === 3 || fi === 4, inn = new Set(foc.flatMap(([i]) => R.nn[i].map(q => q[1])));
      dots.forEach((e, i) => { const me = i === iA || i === iB; e.setAttribute('r', me ? 8 : 4); e.setAttribute('fill', i === iA ? CA : i === iB ? CB : inn.has(i) ? '#4a6fa8' : fi ? '#c3cedd' : GR); e.setAttribute('stroke', me ? '#fff' : 'none'); e.setAttribute('stroke-width', 1.6); });
      const cs = [], ls = []; foc.forEach(([i, c]) => { cs.push([s('circle', { cx: x(X[i][0]), cy: y(X[i][1]), fill: c, 'fill-opacity': .07, stroke: c, 'stroke-width': 2.6, 'stroke-dasharray': '7 4' }, gC), R.kd[i] * u, nb]); if (!nb && fi < 5) R.nn[i].forEach(([, j]) => ls.push([s('line', { x1: x(X[i][0]), y1: y(X[i][1]), stroke: c, 'stroke-width': 1.6, opacity: .6 }, gN), i, j])); if (nb) R.nn[i].forEach(([, j]) => cs.push([s('circle', { cx: x(X[j][0]), cy: y(X[j][1]), fill: 'none', stroke: '#4a6fa8', 'stroke-width': 1.1, opacity: .55 }, gN), R.kd[j] * u])); });
      an = tween(anim ? 800 : 0, p => { cs.forEach(([e, r, st]) => e.setAttribute('r', st ? r : r * p)); ls.forEach(([e, i, j]) => { e.setAttribute('x2', lerp(x(X[i][0]), x(X[j][0]), p)); e.setAttribute('y2', lerp(y(X[i][1]), y(X[j][1]), p)); }); });
      const av = i => S.mean(R.nn[i].map(q => R.kd[q[1]])), a = R.kd[iA].toFixed(2), b = R.kd[iB].toFixed(2), sa = (i, n, q) => [h('b', null, `${n} 的鄰居，自己周圍有多擠？`), `每個藍圈＝那位鄰居到「它的第 ${k} 個鄰居」的距離。`, m(`${n} 的圈 ${R.kd[i].toFixed(2)}；鄰居的圈平均 ${av(i).toFixed(2)}`), q];
      la.textContent = fi === 5 ? 'A　LOF ' + R.L[iA].toFixed(2) : 'A'; lb.textContent = fi === 5 ? 'B　LOF ' + R.L[iB].toFixed(2) : 'B';
      if (!fi) lines(calc, h('b', null, '兩個可疑的點'), 'A 在密集群旁邊；B 在稀疏群裡。', '先問：它們離鄰居多遠？再問：它們的鄰居平常有多擠？');
      if (fi === 1) lines(calc, h('b', null, `A 要走多遠，才湊滿 ${k} 個鄰居？`), m(`虛線圈半徑 = ${a}`), '這就是「全域距離」的分數。');
      if (fi === 2) lines(calc, h('b', null, `B 也湊滿 ${k} 個鄰居`), m(`虛線圈半徑 = ${b}（A 是 ${a}）`), Math.abs(R.kd[iA] - R.kd[iB]) < .15 ? '兩個圈幾乎一樣大：只看距離，分不出 A 和 B。' : '只看距離，還不知道哪一個真的奇怪。');
      if (fi === 3) lines(calc, ...sa(iA, 'A', av(iA) < R.kd[iA] * .75 ? '鄰居都擠在一起，只有 A 落單 → 可疑。' : '鄰居的圈和 A 差不多大。'));
      if (fi === 4) lines(calc, ...sa(iB, 'B', av(iB) > R.kd[iB] * .75 ? '鄰居的圈也一樣大：這一帶本來就稀疏 → 正常。' : '鄰居比 B 擠一些。'));
      if (fi === 5) lines(calc, h('b', null, 'LOF＝鄰居的密度 ÷ 自己的密度'), m(`A = ${R.L[iA].toFixed(2)}　B = ${R.L[iB].toFixed(2)}`), '接近 1：和鄰居一樣擠。明顯大於 1：比鄰居孤單。', '下面兩張圖比較兩種方法各標出誰。');
    }
    build(); panels(); show(false); const p = player({ count: () => 6, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2600 }), lk = lock([calc], () => 6, () => fi, i => { fi = i; show(false); }), re = () => { p.stop(); build(); panels(); lk(); show(true); p.sync(); };
    $('#w-lof').prepend(row(seg([['lec', '講義範例'], ['alt', '另一組資料']], () => ds, v => { ds = v; X = v === 'lec' ? X1 : X2; }, re), slider('鄰居數 k', 3, 25, 1, () => k, v => k = v, re)), p.el, h('div', { class: 'grid2 stage' }, box, h('div', null, calc, msg)), h('b', { style: { display: 'block', margin: '16px 0 8px', fontSize: '16px' } }, '兩種方法各標出哪 6 點'), two);
    autoplay(box, p);
  })();

  // ================= P14 Walk-forward =================
  (function () {
    let K = 4, mode = 'exp', fi = 3, kf, E; const N = 30, W = 760, box = h('div'), calc = h('div', { class: 'mv-calc', style: { minHeight: '84px' } }), msg = h('div', { class: 'note', style: fs14 }), TRN = C.accent, TST = C.amber, NO = '#e3eaf4';
    const kind = (k, i) => { if (mode === 'kfold') return kf[i] === k ? 2 : 1; const a = Math.round(N * .4) + Math.round(k * (N * .6) / K), b = Math.round(N * .4) + Math.round((k + 1) * (N * .6) / K); return i >= a && i < b ? 2 : i < a && (mode === 'exp' || i >= a - Math.round(N * .4)) ? 1 : 0; };
    function build() { const r = rng(3), rh = 38, sv = svgBox(box, W, K * rh + 34), cw = (W - 90) / N; kf = mode === 'kfold' ? Array.from({ length: N }, (_, i) => i % K).sort(() => r() - .5) : null; E = [];
      for (let k = 0; k < K; k++) { const y = 8 + k * rh; E.push({ t: T(sv, 74, y + 19, `第 ${k + 1} 折`, { a: 'end', w: 700 }), c: Array.from({ length: N }, (_, i) => s('rect', { x: 84 + i * cw, y, width: cw - 2, height: rh - 9, rx: 3, fill: NO }, sv)) }); } T(sv, 84, K * rh + 26, '時間 →（一格＝一段時間）'); }
    function show() { E.forEach((e, k) => { e.t.style.opacity = k <= fi ? 1 : .35; e.c.forEach((c, i) => { const q = kind(k, i); c.setAttribute('fill', k > fi ? NO : q === 2 ? TST : q === 1 ? TRN : NO); c.setAttribute('opacity', k < fi ? .5 : 1); }); });
      const id = Array.from({ length: N }, (_, i) => i), tr = id.filter(i => kind(fi, i) === 1), te = id.filter(i => kind(fi, i) === 2), fu = tr.filter(i => i > te[0]).length;
      if (mode === 'kfold') lines(calc, h('b', null, `第 ${fi + 1} 折：測試格散在各處`), m(`訓練 ${tr.length} 格、測試 ${te.length} 格`), `最早的測試格是第 ${te[0] + 1} 格，訓練卻用到它之後的 ${fu} 格：等於先看了未來。`);
      else lines(calc, h('b', null, `第 ${fi + 1} 折：站在第 ${te[0]} 格，預測後面 ${te.length} 格`), m(`訓練：第 ${tr[0] + 1}–${tr[tr.length - 1] + 1} 格（${tr.length} 格）　測試：第 ${te[0] + 1}–${te[te.length - 1] + 1} 格`), mode === 'exp' ? '考完之後，這段測試資料併進訓練，再往前走一步。' : '訓練長度不變，最舊的資料退出。'); }
    const note = () => { msg.className = 'note' + (mode === 'kfold' ? ' warn' : ''); msg.textContent = mode === 'kfold' ? '一般 K-Fold：測試折散布在整條時間軸上，大部分折都在「用未來預測過去」——時間序列不能用。' : mode === 'exp' ? '擴張視窗：每一折都用「到那時為止」的全部資料訓練，測試永遠在訓練之後。' : '滑動視窗：訓練長度固定，適合資料型態會隨時間改變（舊資料不再代表現在）時。'; };
    build(); show(); note(); const p = player({ count: () => K, get: () => fi, set: i => { fi = i; show(); }, ms: () => 1700 }), lk = lock([calc], () => K, () => fi, i => { fi = i; show(); }), re = () => { p.stop(); fi = K - 1; build(); lk(); show(); note(); p.sync(); };
    $('#w-wf').append(row(seg([['exp', 'Walk-forward（擴張視窗）'], ['slide', 'Walk-forward（滑動視窗）'], ['kfold', '✗ 一般 K-Fold']], () => mode, v => mode = v, re), slider('折數', 3, 6, 1, () => K, v => K = v, re)), p.el, calc, wide(box), h('div', { style: { fontSize: '13px', color: 'var(--muted)' } }, '綠＝訓練　橘＝測試　灰＝不使用'), msg);
    autoplay(box, p);
  })();

  Motion.init({ skip: ['p18', 'p19', 'p20'] });
})();
