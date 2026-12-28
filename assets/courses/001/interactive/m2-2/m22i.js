/* M2-2 逐步動畫（2026-12-28）：w-cm、w-prev、w-gini、w-depth、w-knnhand
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, fmt, C, seg, slider, check, scale, svgBox } = U, { tween, lerp, player, autoplay } = Motion, M22 = window.M22;
  const GR = '#93a3b8', INK = '#14274a', LITE = '#d3dce9', small = { fontSize: '14px', color: 'var(--muted)' }, f14 = { fontSize: '14px' };
  document.head.append(h('style', null, '.x22-pair .mv-calc{margin-bottom:8px}.x22-wide{overflow-x:auto}.x22-wide svg{min-width:660px}.x22-in{width:64px}details.details-note{background:#f7faff}#w-tasks .tag{align-self:center}'));
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || INK}${o.h ? ';paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round' : ''}` }, g);
  const kpi = (k, v, cls) => { const t = h('div', { class: 'k' }, k), e = h('div', { class: 'v ' + (cls || '') }, v); return { box: h('div', null, t, e), k: t, v: e }; };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const m = t => h('span', { class: 'm' }, t);
  /* 預留最高的高度，播放時版面不跳動：variants 為各影格的內容產生器 */
  function steady(el, variants) {
    let w = 0; const go = () => { if (!el.offsetWidth || el.offsetWidth === w) return; w = el.offsetWidth; const c = el.cloneNode(false); c.style.cssText += ';position:absolute;visibility:hidden;min-height:0;width:' + w + 'px'; el.parentNode.append(c); let mx = 0; variants().forEach(v => { c.innerHTML = ''; c.append(...[].concat(v)); mx = Math.max(mx, c.offsetHeight); }); c.remove(); el.style.minHeight = mx + 'px'; };
    if ('ResizeObserver' in window) new ResizeObserver(go).observe(el); el._refit = () => { w = 0; go(); };
  }
  /* 一群點的平順搬移：to(i) → [x, y, 顏色, 半徑?] */
  function crowd(g, n, r) {
    const P = Array.from({ length: n }, () => ({ e: s('circle', { r }, g), v: [0, 0, r, ...rgb(LITE)], c: '' })); let an = null;
    return { move(to, dur) { if (an) an.stop(); const J = [];
      P.forEach((p, i) => { const q = to(i), z = [q[0], q[1], q[3] || r, ...rgb(q[2])]; if (!p.c || z.some((u, k) => Math.abs(u - p.v[k]) > .01)) J.push([p, p.v.slice(), z, q[2]]); });
      an = tween(dur, q => J.forEach(([p, a, z, c]) => { p.v = z.map((u, k) => lerp(a[k], u, q)); const v = p.v; p.e.setAttribute('cx', v[0].toFixed(1)); p.e.setAttribute('cy', v[1].toFixed(1)); p.e.setAttribute('r', v[2].toFixed(2)); p.c = q >= 1 ? c : `rgb(${v.slice(3).map(Math.round).join()})`; p.e.setAttribute('fill', p.c); })); } };
  }


  // ================= 05 混淆矩陣：1,000 位病人各就各位 =================
  (function () {
    let th = .2, src = 'lec', li = 2; const LEC = M22.LEC, N = 1000;
    const W = 480, H = 400, box = h('div'), sv = svgBox(box, W, H), X0 = [74, 262], CW = 180, RY = [44, 158], RH = [104, 196];
    ['模型：會', '模型：不會'].forEach((t, j) => T(sv, X0[j] + CW / 2, 30, t, { a: 'middle', w: 700, f: 15 })); T(sv, 462, 30, '小計', { a: 'middle', f: 13, c: '#4a5b75' });
    [['實際', '會'], ['實際', '不會']].forEach((q, i) => q.forEach((t, k) => T(sv, 34, RY[i] + RH[i] / 2 - 4 + k * 19, t, { a: 'middle', w: 700, f: 15 })));
    const BG = [['#e6f3eb', '#fbeaea'], ['#fdf0e7', '#f0f4fa']], LB = [['TP 抓到', 'FN 漏掉'], ['FP 誤報', 'TN']], num = [[], []];
    [0, 1].forEach(i => [0, 1].forEach(j => { s('rect', { x: X0[j], y: RY[i], width: CW, height: RH[i], rx: 8, fill: BG[i][j] }, sv); T(sv, X0[j] + 10, RY[i] + 22, LB[i][j], { f: 13, c: '#4a5b75' }); num[i][j] = T(sv, X0[j] + CW - 10, RY[i] + 27, '', { a: 'end', f: 24, w: 700 }); }));
    const rs = [0, 1].map(i => T(sv, 462, RY[i] + RH[i] / 2 + 5, '', { a: 'middle', f: 15 })), cs = [0, 1].map(j => T(sv, X0[j] + CW / 2, 378, '', { a: 'middle', f: 15 })); T(sv, 34, 378, '小計', { a: 'middle', f: 13, c: '#4a5b75' }); T(sv, 462, 378, String(N), { a: 'middle', f: 15 });
    const g = s('g', null, sv), cr = crowd(g, N, 2.3), slot = (i, j, k) => i ? [X0[j] + 10 + (k % 30) * 5.5, RY[1] + 40 + Math.floor(k / 30) * 4.7] : [X0[j] + 13 + (k % 18) * 9, RY[0] + 44 + Math.floor(k / 18) * 14];
    const eq = h('div', { class: 'mv-calc' }), body = h('tbody'), note = h('div', { class: 'note warn', style: { ...f14, marginTop: '10px' } });
    const BASE = { 'Accuracy': '0.940', 'Precision（PPV）': '—', 'Recall（敏感度）': '0.000', '特異度': '1.000', 'NPV': '0.940', 'F1': '0.000', 'Balanced Accuracy': '0.500', 'MCC': '0.000*', 'G-mean': '0.000' };
    const get = i => src === 'lec' ? M22.lecCm(LEC[i ?? li][0]) : M22.cm(th);
    function calcLines(i) { const { tp, fp } = get(i), t = src === 'lec' ? LEC[i][0].toFixed(1) : th.toFixed(2); return [h('div', null, h('b', null, `門檻 ${t}：`), `${tp + fp} 人被判「會」`), h('div', null, m(`Recall = ${tp} ÷ 60 = ${(tp / 60).toFixed(3)}`), '　抓到幾成'), h('div', null, m(`Precision = ${tp} ÷ ${tp + fp} = ${(tp / (tp + fp || 1)).toFixed(3)}`), '　喊對幾成')]; }
    function noteText(i) { const lec = src === 'lec', { tp, fp, tn } = get(i), acc = (tp + tn) / N; return `「全判不會」的 Accuracy = 940/1000 = 0.940。${acc < .94 ? `模型的 ${acc.toFixed(3)} 反而比較低——但它抓到了 ${tp}/60 個真陽性。` : '模型略高，但這個數字幾乎全靠 TN 撐著。'} 抓到 ${tp} 位，代價是多追蹤 ${fp} 位——值不值得由臨床決定。${lec && LEC[i][0] === .5 ? '這就是講義第 28 頁的六個指標。' : lec ? '數字同講義第 35、38 頁。' : '這是另一個模型的分數，數字和講義不同，趨勢相同。'}`; }
    const old = {};
    function show(dur) {
      const { tp, fp, fn, tn } = get(), acc = (tp + tn) / N, prec = tp / (tp + fp || 1), rec = tp / (tp + fn), spec = tn / (tn + fp), npv = tn / (tn + fn || 1), f1 = 2 * prec * rec / (prec + rec || 1), bal = (rec + spec) / 2, gm = Math.sqrt(rec * spec), mcc = (tp * tn - fp * fn) / Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn) || 1);
      // 同一位病人的位子固定：由左格的尾端與右格的尾端互換，看得出誰換了格子
      cr.move(i => { if (i < 60) { const a = i < tp, q = slot(0, a ? 0 : 1, a ? i : 59 - i); return [q[0], q[1], a ? C.good : C.bad, 3.6]; } const k = i - 60, a = k < fp, q = slot(1, a ? 0 : 1, a ? k : 939 - k); return [q[0], q[1], a ? C.amber : '#a9b8cd', 2]; }, dur);
      [[tp, fn], [fp, tn]].forEach((r, i) => r.forEach((v, j) => num[i][j].textContent = v)); rs[0].textContent = tp + fn; rs[1].textContent = fp + tn; cs[0].textContent = tp + fp; cs[1].textContent = fn + tn;
      const M = [['Accuracy', acc, '(TP+TN)/N', acc < .94 ? 'bad' : ''], ['Precision（PPV）', prec, 'TP/(TP+FP)'], ['Recall（敏感度）', rec, 'TP/(TP+FN)'], ['特異度', spec, 'TN/(TN+FP)'], ['NPV', npv, 'TN/(TN+FN)'], ['F1', f1, '2PR/(P+R)'], ['Balanced Accuracy', bal, '(敏感度+特異度)/2'], ['MCC', mcc, '同時看四格；−1 到 +1'], ['G-mean', gm, '√(敏感度×特異度)']];
      body.innerHTML = ''; body.append(h('tr', null, ['指標', '這個模型', '全判不會', '公式'].map(c => h('th', null, c))), ...M.map(([n, v, f, c]) => { const u = old[n], a = u == null || Math.abs(u - v) < 5e-4 ? '' : v > u ? ' ▲' : ' ▼'; old[n] = v; return h('tr', null, h('td', null, n), h('td', { class: 'num ' + (c === 'bad' ? 'hl' : ''), style: { minWidth: '76px' } }, v.toFixed(3), a ? h('span', { style: { color: v > u ? 'var(--good)' : 'var(--bad)', fontSize: '11px' } }, a) : ''), h('td', { class: 'num', style: { color: 'var(--muted)' } }, BASE[n]), h('td', { class: 'mono', style: { fontSize: '12px' } }, f)); }));
      eq.innerHTML = ''; eq.append(...calcLines(li)); note.textContent = noteText(li); thSeg.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === li));
    }
    const thSeg = seg(LEC.map((q, i) => [i, q[0].toFixed(1)]), () => li, v => li = v, () => { p.stop(); show(700); p.sync(); });
    const p = player({ count: () => LEC.length, get: () => li, set: i => { li = i; show(700); }, ms: () => 2400 });
    const ctl = h('div', { class: 'row', style: { marginBottom: '8px' } }), sl = slider('門檻', .02, .9, .01, () => th, v => th = v, () => show(160), v => (+v).toFixed(2)), setTh = v => { th = v; sl.querySelector('input').value = v; sl.querySelector('.val').textContent = v.toFixed(2); show(700); };
    const lecRow = [h('span', { style: f14 }, '門檻'), thSeg], simRow = [sl, ...[['預設 0.50', .5], ['平衡 0.20', .2], ['高敏感 0.10', .1]].map(([t, v]) => h('button', { class: 'btn sm', onclick: () => setTh(v) }, t))], tag = h('span', { class: 'tag gray' }, '60 位再入院 / 940 位未再入院');
    function mode() { p.stop(); ctl.innerHTML = ''; ctl.append(...(src === 'lec' ? lecRow : simRow), tag); p.el.style.display = src === 'lec' ? '' : 'none'; for (const k in old) delete old[k]; show(700); [eq, note].forEach(e => e._refit && e._refit()); }
    $('#w-cm').prepend(h('div', { class: 'row', style: { marginBottom: '8px' } }, seg([['lec', '講義第 28 頁的模型'], ['sim', '另一份模擬資料：自由拉門檻']], () => src, v => src = v, mode)), ctl, p.el, h('div', { class: 'grid2 stage' }, h('div', { class: 'x22-pair' }, eq, box), h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, body), h('div', { class: 'ai' }, '「全判不會」什麼都沒做：好的指標要能看出它沒用。*MCC 此時無法計算，慣例記為 0（講義第 56 頁）。'))), note);
    mode(); steady(eq, () => (src === 'lec' ? LEC.map((_, i) => i) : [li]).map(calcLines)); steady(note, () => (src === 'lec' ? LEC.map((_, i) => i) : [li]).map(i => document.createTextNode(noteText(i))));
  })();

  // ================= 05 盛行率陷阱：誰被喊陽性 =================
  (function () {
    let se = .9, sp = .95, pv = .1, fi = 2; const DARK = '#6b49a8', TN = '#d5deea';
    const W = 860, H = 316, box = h('div', { class: 'x22-wide' }), sv = svgBox(box, W, H), PT = 9.3;
    [[8, '1,000 個人'], [456, '被喊陽性的人']].forEach(([x, t], i) => { s('rect', { x, y: 34, width: 396, height: 252, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv); T(sv, x + 4, 22, t, { w: 700, f: 15 }); });
    T(sv, 430, 168, '→', { a: 'middle', f: 26, w: 700, c: '#4a5b75' });
    const wait = T(sv, 654, 166, '按「下一步」，把喊陽性的人挑過來', { a: 'middle', c: '#607493' }), c1 = T(sv, 12, 306, ''), c2 = T(sv, 460, 306, '', { w: 700 }), cr = crowd(s('g', null, sv), 1000, 3.7);
    const L = i => [24 + (i % 40) * PT, 48 + Math.floor(i / 40) * PT], R = i => [472 + (i % 40) * PT, 48 + Math.floor(i / 40) * PT];
    const head = h('div', { class: 'mv-calc' }), k = [kpi('每萬人：真陽性'), kpi('每萬人：誤報'), kpi('PPV'), kpi('NPV')], note = h('div', { class: 'note', style: f14 });
    const calc = () => { const N = 10000, P = N * pv, tp = se * P, fn = P - tp, fp = (1 - sp) * (N - P), tn = N - P - fp; return { N, P, tp, fn, fp, tn, ppv: tp / (tp + fp), npv: tn / (tn + fn), a: Math.round(tp / 10), b: Math.round(fn / 10), c: Math.round(fp / 10) }; };
    function lines(i) { const q = calc(); return i === 0 ? [h('div', null, h('b', null, '① 先看真相：'), `盛行率 ${(pv * 100).toFixed(1)}%，1,000 人裡約 ${q.a + q.b} 人有病（紫色），其餘健康。`)] : i === 1 ? [h('div', null, h('b', null, '② 全部做檢測：'), `有病的人約 ${q.a} 位被抓到（綠）、${q.b} 位漏掉（紅）；健康的人約 ${q.c} 位被誤報（橘）。`)] : [h('div', null, h('b', null, '③ 只看被喊陽性的人：'), `約 ${q.a + q.c} 位，其中真的有病的約 ${q.a} 位。`, m(` PPV = ${Math.round(q.tp)} ÷ (${Math.round(q.tp)} + ${Math.round(q.fp)}) = ${(q.ppv * 100).toFixed(1)}%`))]; }
    function show(dur) { const q = calc(), { a, b, c } = q;
      cr.move(i => { const pos = i < a || (i >= a + b && i < a + b + c), col = fi === 0 ? (i < a + b ? DARK : TN) : i < a ? C.good : i < a + b ? C.bad : pos ? C.amber : TN; const t = fi === 2 && pos ? R(i < a ? i : i - b) : L(i); return [t[0], t[1], col]; }, dur);
      wait.setAttribute('opacity', fi === 2 ? 0 : 1); if (box.scrollWidth > box.clientWidth + 4) box.scrollTo({ left: fi === 2 ? box.scrollWidth : 0, behavior: dur ? 'smooth' : 'auto' }); c1.textContent = fi === 0 ? '紫＝有病　灰＝健康' : '綠＝真陽性　紅＝漏掉　橘＝誤報　灰＝真陰性'; c2.textContent = fi === 2 ? `綠的占 ${(q.ppv * 100).toFixed(1)}%，這就是 PPV` : '';
      head.innerHTML = ''; head.append(...lines(fi)); k[0].v.textContent = Math.round(q.tp); k[1].v.textContent = Math.round(q.fp); k[2].v.textContent = (q.ppv * 100).toFixed(1) + '%'; k[2].v.className = 'v ' + (q.ppv < .3 ? 'bad' : 'good'); k[3].v.textContent = (q.npv * 100).toFixed(1) + '%';
      note.className = 'note ' + (q.ppv < .3 ? 'bad' : ''); note.textContent = `模型沒變，敏感度 ${se.toFixed(2)}、特異度 ${sp.toFixed(2)}。盛行率 ${(pv * 100).toFixed(1)}% 時，健康人是病人的 ${((1 - pv) / pv).toFixed(0)} 倍；就算只誤判 ${((1 - sp) * 100).toFixed(0)}%，誤報仍${q.fp > q.tp ? `是真陽性的 ${(q.fp / q.tp).toFixed(1)} 倍` : '少於真陽性'}。對策：依部署場域重估 PPV、提高門檻、或兩階段篩檢。`; }
    const p = player({ count: () => 3, get: () => fi, set: i => { fi = i; show(1000); }, ms: () => 2800 });
    const SL = [['敏感度', .5, .99, .01, () => se, v => se = v, v => (+v).toFixed(2)], ['特異度', .5, .99, .01, () => sp, v => sp = v, v => (+v).toFixed(2)], ['盛行率', .005, .5, .005, () => pv, v => pv = v, v => (v * 100).toFixed(1) + '%']].map(q => ({ q, el: slider(q[0], q[1], q[2], q[3], q[4], q[5], () => { p.stop(); show(160); }, q[6]) }));
    const preset = v => { p.stop(); se = .9; sp = .95; pv = v; SL.forEach(o => { o.el.querySelector('input').value = o.q[4](); o.el.querySelector('.val').textContent = o.q[6](o.q[4]()); }); show(900); };
    $('#w-prev').prepend(h('div', { class: 'row', style: { marginBottom: '6px' } }, SL.map(o => o.el)), h('div', { class: 'row' }, [['高風險科別 10%', .1], ['社區篩檢 1%', .01], ['隨堂檢核：盛行率 2%', .02]].map(([t, v]) => h('button', { class: 'btn sm', onclick: () => preset(v) }, t))), p.el, head, box, h('div', { class: 'kpi', style: { marginTop: '8px' } }, k.map(q => q.box)), note);
    show(0); steady(head, () => [0, 1, 2].map(lines)); autoplay(box, p);
  })();

  // ================= 08 Gini 手算：兩個候選切點 =================
  (function () {
    const D0 = { n: 100, k: 30, an: 50, ak: 8, bn: 60, bk: 12 }, st = { ...D0 }, g = ML.gini, YES = C.bad, NO = '#8fb0dc'; let fi = 5, cand, win, g0, cr;
    const F = [['p'], ['s', 0], ['g', 0], ['s', 1], ['g', 1], ['end']], W = 860, H = 262, box = h('div', { class: 'x22-wide' }), sv = svgBox(box, W, H), bx = [0, 1].map(j => s('rect', { x: j ? 440 : 10, y: 40, width: 410, height: 210, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv)), hd = [0, 1].map(j => T(sv, j ? 454 : 24, 28, '', { w: 700, f: 15 })), gd = s('g', null, sv);
    const calc = h('div', { class: 'mv-calc' }), note = h('div', { class: 'note', style: f14 }), tag = h('span', { class: 'tag' }), one = [], inp = {};
    const num = k => { const i = h('input', { type: 'number', class: 'x22-in' }); inp[k] = i; i.onchange = () => { const v = Math.round(+i.value); if (!isNaN(v)) { st[k] = Math.max(+i.min, Math.min(+i.max, v)); st.k = Math.min(st.k, st.n); st.an = Math.max(1, Math.min(st.an, st.n - 1)); st.bn = Math.max(1, Math.min(st.bn, st.n - 1)); st.ak = Math.min(st.ak, st.k, st.an); st.bk = Math.min(st.bk, st.k, st.bn); } reset(); }; return i; };
    const rows = [0, 1].map(i => { const td = Array.from({ length: 6 }, () => h('td', { class: 'num' })); return { td, nm: td[5], tr: h('tr') }; });
    rows.forEach((r, i) => { r.name = h('td', { style: { fontWeight: 600, minWidth: '116px' } }); r.tr.append(r.name, h('td', null, num(i ? 'bn' : 'an')), h('td', null, num(i ? 'bk' : 'ak')), ...r.td.slice(0, 5)); });
    function comp() { g0 = g(st.k, st.n); cand = [['年齡 ≥ 65', st.an, st.ak], ['糖尿病 = 有', st.bn, st.bk]].map(([nm, ln, lk]) => { const rn = st.n - ln, rk = st.k - lk, gl = g(lk, ln), gr = g(rk, rn), w = (ln * gl + rn * gr) / st.n; return { nm, ln, lk, rn, rk, gl, gr, w, gain: g0 - w }; }); win = cand[0].gain >= cand[1].gain ? 0 : 1; }
    function people() { gd.innerHTML = ''; const pt = Math.min(26, Math.sqrt(388 * 190 / st.n) * .93); cr = crowd(gd, st.n, pt * .39); cr.pt = pt; cr.nc = Math.floor(388 / pt); }
    const f4 = v => v.toFixed(4), pr = (k, n) => (k / n).toFixed(2);
    function lines(i) { const f = F[i], c = cand[f[1]]; if (f[0] === 'p') return [h('div', null, h('b', null, `母節點：${st.n} 人，${st.k} 位再入院`)), h('div', null, m(`Gini = 1 − (${pr(st.k, st.n)}² + ${(1 - st.k / st.n).toFixed(2)}²) = ${f4(g0)}`)), h('div', null, '紅、藍混在一起，還不純。')];
      if (f[0] === 's') return [h('div', null, h('b', null, `候選${f[1] ? '二' : '一'}：用「${c.nm}」切開`)), h('div', null, m(`左 Gini = 1 − (${pr(c.lk, c.ln)}² + ${(1 - c.lk / c.ln).toFixed(2)}²) = ${f4(c.gl)}`)), h('div', null, m(`右 Gini = 1 − (${pr(c.rk, c.rn)}² + ${(1 - c.rk / c.rn).toFixed(2)}²) = ${f4(c.gr)}`))];
      if (f[0] === 'g') return [h('div', null, h('b', null, '按人數加權，算出增益')), h('div', null, m(`加權 = (${c.ln}×${f4(c.gl)} + ${c.rn}×${f4(c.gr)}) ÷ ${st.n} = ${f4(c.w)}`)), h('div', null, m(`增益 = ${f4(g0)} − ${f4(c.w)} = ${f4(c.gain)}`))];
      return [h('div', null, h('b', null, `比一比：第一刀切「${cand[win].nm}」`)), h('div', null, m(`${cand[0].nm}　增益 ${f4(cand[0].gain)}`)), h('div', null, m(`${cand[1].nm}　增益 ${f4(cand[1].gain)}`))]; }
    const noteT = () => `第一刀切「${cand[win].nm}」，增益 ${f4(cand[win].gain)} vs ${f4(cand[1 - win].gain)}。Gini＝隨機抽兩筆、類別不同的機率（0 全純、0.5 最亂）。演算法對每個特徵×每個切點都算一次增益，挑最大的切下去再遞迴。差距很小時換一批資料就可能翻盤——這就是單棵樹不穩定的根源。若第一刀切的是「病歷號 > 5000」，該做的是查洩漏。`;
    function show(dur) { const f = F[fi], one = f[0] === 'p', ci = f[0] === 'end' ? win : f[1], c = one ? null : cand[ci], { pt, nc } = cr;
      const px = innerWidth < 760 ? 10 : 225; bx[0].setAttribute('x', one ? px : 10); bx[1].setAttribute('opacity', one ? 0 : 1); hd[0].setAttribute('x', one ? px + 14 : 24);
      hd[0].textContent = one ? `全部 ${st.n} 人：再入院 ${st.k} 位` : `左：${c.ln} 人，再入院 ${c.lk} 位（${Math.round(c.lk / c.ln * 100)}%）`; hd[1].textContent = one ? '' : `右：${c.rn} 人，再入院 ${c.rk} 位（${Math.round(c.rk / c.rn * 100)}%）`;
      const at = (x0, i) => [x0 + 14 + pt / 2 + (i % nc) * pt, 52 + pt / 2 + Math.floor(i / nc) * pt];
      cr.move(i => { const y = i < st.k; let q; if (one) q = at(px, i); else if (y) q = i < c.lk ? at(10, i) : at(440, i - c.lk); else { const j = i - st.k, ln = c.ln - c.lk; q = j < ln ? at(10, c.lk + j) : at(440, c.rk + j - ln); } return [q[0], q[1], y ? YES : NO]; }, dur);
      calc.innerHTML = ''; calc.append(...lines(fi)); const end = f[0] === 'end';
      rows.forEach((r, i) => { const q = cand[i], sh = end || fi >= 1 + i * 2, sg = end || fi >= 2 + i * 2; r.name.textContent = q.nm + (i === win && end ? ' ★' : ''); r.name.className = i === win && end ? 'hl' : ''; r.tr.className = !end && f[1] === i ? 'now' : '';
        [[`${q.rk}/${q.rn}`, 1], [f4(q.gl), sh], [f4(q.gr), sh], [f4(q.w), sg], [f4(q.gain), sg]].forEach(([t, on], j) => { r.td[j].textContent = on ? t : '…'; r.td[j].style.minWidth = j ? '74px' : ''; r.td[j].className = 'num' + (j === 4 && end && i === win ? ' ok' : ''); }); });
      const lim = { n: [10, 1000], k: [0, st.n], an: [1, st.n - 1], bn: [1, st.n - 1], ak: [0, Math.min(st.k, st.an)], bk: [0, Math.min(st.k, st.bn)] }; for (const k in inp) { inp[k].min = lim[k][0]; inp[k].max = lim[k][1]; inp[k].value = st[k]; }
      tag.textContent = `母節點 Gini = 1 − (${pr(st.k, st.n)}² + ${(1 - st.k / st.n).toFixed(2)}²) = ${f4(g0)}`; note.textContent = noteT(); }
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(850); }, ms: i => F[i][0] === 'p' ? 2200 : 2800 });
    function reset() { p.stop(); comp(); fi = F.length - 1; people(); show(0); p.sync(); if (calc._refit) calc._refit(); }
    $('#w-gini').prepend(h('div', { class: 'row' }, h('label', { class: 'ctl' }, '母節點人數', num('n')), h('label', { class: 'ctl' }, '母節點再入院', num('k')), tag, h('button', { class: 'btn sm', onclick: () => { Object.assign(st, D0); reset(); } }, '還原講義數字')), p.el, calc, box, h('p', { class: 'ai' }, '一點＝一位病人；紅＝再入院，藍＝沒有。'), h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, ['候選切點', '左：人數', '左：再入院', '右（自動）', '左 Gini', '右 Gini', '加權 Gini', '增益'].map(c => h('th', null, c))), rows.map(r => r.tr))), note);
    comp(); people(); show(0); steady(calc, () => F.map((_, i) => lines(i))); autoplay(box, p);
  })();

  // ================= 08 深度旋鈕：樹一層一層切 =================
  (function () {
    const TR = M22.tr, TE = M22.te, cache = {}, tree = d => cache[d] || (cache[d] = ML.cart(TR, d, { minLeaf: 1 })), ac = d => { const t = tree(d), f = x => ML.treeP(t, x); return { tr: M22.acc(f, TR), te: M22.acc(f, TE) }; };
    const A = Array.from({ length: 10 }, (_, i) => ac(i + 1)), CV = [1, 2, 3, 4, 5, 6, 8, 10]; let d = 3, an = null;
    const W = 480, H = 440, x = scale(0, 9, 14, W - 14), y = scale(0, 9, H - 30, 10), box = h('div'), sv = svgBox(box, W, H), gR = s('g', null, sv), gL = s('g', null, sv);
    TR.forEach(p => s('circle', { cx: x(p.x[0]), cy: y(p.x[1]), r: 4.2, fill: p.y ? C.bad : C.blue, stroke: '#fff', 'stroke-width': 1 }, sv)); T(sv, W - 14, H - 10, '特徵 1 →', { a: 'end', f: 13, c: '#4a5b75' }); T(sv, 14, H - 10, '↑ 特徵 2', { f: 13, c: '#4a5b75' });
    /* 走訪樹：葉的矩形、每一刀的線段與所在層 */
    function parts(t) { const leaf = [], cut = []; (function go(n, b, dep) { if (n.leaf) { leaf.push([b, n.p >= .5]); return; } cut.push([n.j, n.t, b, dep]); const l = b.slice(), r = b.slice(); if (n.j === 0) { l[1] = n.t; r[0] = n.t; } else { l[3] = n.t; r[2] = n.t; } go(n.l, l, dep + 1); go(n.r, r, dep + 1); })(t, [0, 9, 0, 9], 1); return { leaf, cut }; }
    const cb = h('div'), CW = 440, CH = 230, cv = svgBox(cb, CW, CH), cx = scale(1, 10, 44, CW - 14), cy = scale(.6, 1, CH - 40, 12);
    [.6, .7, .8, .9, 1].forEach(v => { s('line', { x1: 44, x2: CW - 14, y1: cy(v), y2: cy(v), class: 'grid' }, cv); T(cv, 38, cy(v) + 4, v.toFixed(1), { a: 'end', f: 12, c: '#4a5b75' }); }); for (let i = 1; i <= 10; i++) T(cv, cx(i), CH - 22, i, { a: 'middle', f: 12, c: '#4a5b75' }); T(cv, CW / 2 + 15, CH - 4, 'maximal depth', { a: 'middle', f: 12, c: '#4a5b75' });
    [['tr', GR], ['te', C.blue]].forEach(([k, c]) => s('polyline', { points: A.map((q, i) => `${cx(i + 1)},${cy(q[k])}`).join(' '), fill: 'none', stroke: c, 'stroke-width': 2.6 }, cv));
    const vl = s('line', { y1: 12, y2: CH - 40, stroke: C.amber, 'stroke-dasharray': '5 4', 'stroke-width': 2 }, cv), pt = ['tr', 'te'].map((k, i) => s('circle', { r: 6, fill: i ? C.blue : GR, stroke: '#fff', 'stroke-width': 2 }, cv)); let px = 3;
    const k1 = kpi('訓練正確率'), k2 = kpi('測試正確率'), head = h('div', { class: 'mv-calc' }), note = h('div', { class: 'note', style: f14 }, '邊界是軸平行的階梯——每一刀只問一個特徵，斜線要切很多刀。同樣的曲線見過幾次了：多項式次數、λ、k、depth 都是控制模型複雜度的旋鈕。醫療小資料起手：depth 4–6、minimal leaf size ≥ 20、開啟剪枝；用 Optimize Parameters 包住 CV 掃描。');
    const best = A.reduce((b, q, i) => q.te > A[b].te + 1e-9 ? i : b, 0) + 1;
    const lines = i => { const q = parts(tree(i)), nw = q.cut.filter(c => c[3] === i).length; return [h('div', null, h('b', null, `最大深度 ${i}`), `　共 ${q.cut.length} 刀、${q.leaf.length} 片葉子；橘線是這一層新切的 ${nw} 刀。`), h('div', null, i === best ? '測試正確率在這裡最高。' : i > best ? `訓練 ${A[i - 1].tr.toFixed(2)}、測試 ${A[i - 1].te.toFixed(2)}：再切下去，多半是在記住個別的點。` : '還在找大方向。')]; };
    function show(anim) { if (an) an.stop(); const q = parts(tree(d)); gR.innerHTML = ''; gL.innerHTML = ''; const R = ([b, pos], op) => s('rect', { x: x(b[0]), y: y(b[3]), width: x(b[1]) - x(b[0]) + .4, height: y(b[2]) - y(b[3]) + .4, fill: pos ? '#f8d6d0' : '#d6e5f6', opacity: op }, gR);
      if (d > 1) parts(tree(d - 1)).leaf.forEach(l => R(l, 1)); const nr = q.leaf.map(l => R(l, 0));
      const NL = []; q.cut.forEach(([j, t, b, dep]) => { const now = dep === d, l = s('line', j === 0 ? { x1: x(t), x2: x(t), y1: y(b[2]), y2: y(b[3]) } : { x1: x(b[0]), x2: x(b[1]), y1: y(t), y2: y(t) }, gL); l.setAttribute('stroke', now ? '#e08a2c' : '#7189ab'); l.setAttribute('stroke-width', now ? 3.4 : 1.4); if (now) NL.push([l, j === 0 ? 'y2' : 'x2', j === 0 ? y(b[2]) : x(b[0]), j === 0 ? y(b[3]) : x(b[1])]); });
      const p0 = px, v = i => { const f = Math.min(9, Math.floor(i)), g = i - f; return ['tr', 'te'].map(k => lerp(A[f - 1][k], A[Math.min(9, f)][k], g)); };
      an = tween(anim ? 1000 : 0, p => { const a = Math.min(1, p * 1.8), b = Math.max(0, p * 2.2 - 1.2); NL.forEach(n => n[0].setAttribute(n[1], lerp(n[2], n[3], a))); nr.forEach(r => r.setAttribute('opacity', p >= 1 ? 1 : b)); px = lerp(p0, d, a); vl.setAttribute('x1', cx(px)); vl.setAttribute('x2', cx(px)); v(px).forEach((q, i) => { pt[i].setAttribute('cx', cx(px)); pt[i].setAttribute('cy', cy(q)); }); });
      k1.v.textContent = A[d - 1].tr.toFixed(2); k2.v.textContent = A[d - 1].te.toFixed(2); head.innerHTML = ''; head.append(...lines(d)); note.className = 'note' + (d >= 7 ? ' warn' : ''); }
    const p = player({ count: () => 10, get: () => d - 1, set: i => { d = i + 1; show(true); }, ms: () => 1900 });
    $('#w-depth').prepend(p.el, head, h('div', { class: 'grid2 stage' }, box, h('div', null, h('div', { class: 'kpi' }, k1.box, k2.box), cb, h('div', { class: 'legend' }, h('span', null, h('i', { style: { background: GR } }), '訓練'), h('span', null, h('i', { style: { background: C.blue } }), '測試')), note)));
    show(false); steady(head, () => A.map((_, i) => lines(i + 1)));
    M22.depthAt = ac;
  })();

  // ================= 11 k-NN 手算：P6 會不會再入院？ =================
  (function () {
    const D = [['P1', 55, 3, 0], ['P2', 78, 9, 1], ['P3', 62, 5, 0], ['P4', 81, 11, 1], ['P5', 70, 7, 1]], Q = [72, 8]; let k = 3, norm = true, fi = 6, M, an = null, cur = null;
    const W = 480, H = 440, box = h('div'), sv = svgBox(box, W, H); s('rect', { x: 8, y: 8, width: W - 16, height: H - 46, rx: 12, fill: '#f7faff', stroke: '#dce3ed' }, sv);
    const cp = s('clipPath', { id: 'x22knn' }, s('defs', null, sv)); s('rect', { x: 8, y: 8, width: W - 16, height: H - 46 }, cp);
    const ring = s('circle', { fill: '#e08a2c', 'fill-opacity': .1, stroke: '#e08a2c', 'stroke-width': 2, 'stroke-dasharray': '6 4', 'clip-path': 'url(#x22knn)', opacity: 0 }, sv), gl = s('g', null, sv), dl = T(sv, 0, 0, '', { a: 'middle', w: 700, h: 1 });
    const pts = D.map(q => { const c = s('circle', { r: 9, fill: q[3] ? C.bad : C.blue, stroke: '#fff', 'stroke-width': 1.5 }, sv); return { c, t: T(sv, 0, 0, q[0], { w: 700, f: 15, h: 1 }) }; }), me = { c: s('path', { fill: INK, stroke: '#fff', 'stroke-width': 1.5 }, sv), t: T(sv, 0, 0, 'P6', { w: 700, f: 15, h: 1 }) };
    const xa = T(sv, W - 10, H - 14, '', { a: 'end', f: 13, c: '#4a5b75' }); T(sv, 10, H - 14, '紅＝再入院　藍＝沒有　★＝P6', { f: 13, c: '#4a5b75' });
    const calc = h('div', { class: 'mv-calc' }), k1 = kpi('', '是 5 : 否 0'), k2 = kpi('判定'), k3 = kpi('機率（比例）'), note = h('div', { class: 'note', style: f14 }), th = h('th', { style: { minWidth: '132px' } });
    const rows = D.map(q => { const a = h('td', { style: { minWidth: '50px' } }), v = h('td', { class: 'mono' }), ds = h('td', { class: 'num', style: { minWidth: '62px' } }); return { a, v, ds, tr: h('tr', null, a, h('td', { class: 'num' }, q[1]), h('td', { class: 'num' }, q[2]), h('td', null, q[3] ? '是' : '否'), v, ds) }; }), qv = h('td', { class: 'mono' });
    function comp() { const all = D.map(q => [q[1], q[2]]).concat([Q]), mn = [0, 1].map(j => S.min(all.map(a => a[j]))), mx = [0, 1].map(j => S.max(all.map(a => a[j]))), tf = a => norm ? a.map((v, j) => (v - mn[j]) / (mx[j] - mn[j])) : a, q = tf(Q), R = D.map(e => { const v = tf([e[1], e[2]]); return { v, dist: Math.hypot(v[0] - q[0], v[1] - q[1]) }; }), ord = R.map((_, i) => i).sort((a, b) => R[a].dist - R[b].dist);
      // 兩軸同一把尺，圖上的距離就是算出來的距離
      const u = norm ? 340 : 400 / 26, px = v => norm ? [70 + v[0] * u, 372 - v[1] * u] : [40 + (v[0] - 55) * u, 262 - (v[1] - 3) * u];
      M = { q, R, ord, nn: ord.slice(0, k), yes: ord.slice(0, k).filter(i => D[i][3]).length, u, pos: R.map(o => px(o.v)).concat([px(q)]) }; }
    const c2 = v => v.map(z => fmt(z, 2)).join(', '), z2 = v => norm ? v.toFixed(2) : String(v);
    function lines(i) { if (i === 0) return [h('div', null, h('b', null, norm ? '① 正規化' : '① 沒有正規化')), h('div', null, norm ? '年齡、天數都換成 0 到 1，兩欄用同一把尺。' : '直接用原始數字，圖被年齡拉得很扁。'), h('div', null, m(`P6 = (${c2(M.q)})`))];
      if (i < 6) { const o = M.R[i - 1]; return [h('div', null, h('b', null, `② 算 P6 到 ${D[i - 1][0]} 的距離`)), h('div', null, m(`√((${z2(o.v[0])}−${z2(M.q[0])})² + (${z2(o.v[1])}−${z2(M.q[1])})²)`)), h('div', null, m(`= ${fmt(o.dist, 3)}`))]; }
      return [h('div', null, h('b', null, `③ 圈出最近 ${k} 位　④ 投票`)), h('div', null, M.nn.map(i => D[i][0] + (D[i][3] ? '（是）' : '（否）')).join('、')), h('div', null, `是 ${M.yes} 票、否 ${k - M.yes} 票 → `, h('b', null, M.yes * 2 > k ? '會再入院' : '不會'))]; }
    const noteT = () => norm ? '步驟：① 正規化 → ② 歐氏距離 → ③ 取最近 k 個 → ④ 多數決（或比例當機率）。' : '沒有正規化：年齡值域 26、天數值域 8，距離幾乎只由年齡決定，住院天數形同虛設——這是 k-NN 最常見的死法。';
    const star = (x, y) => 'M' + Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 5.4 : 13, a = Math.PI * (i / 5 - .5); return (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
    function show(dur) { if (an) an.stop(); const a = (cur || M.pos).map(q => q.slice()), b = M.pos, end = fi === 6; gl.innerHTML = '';
      const seen = i => end || i < fi, ln = D.map((_, i) => seen(i) ? s('line', { stroke: i === fi - 1 && !end ? '#e08a2c' : M.nn.includes(i) && end ? '#e08a2c' : '#b8c6da', 'stroke-width': i === fi - 1 && !end || end && M.nn.includes(i) ? 3 : 1.6 }, gl) : null), r1 = M.u * (k < 5 ? (M.R[M.ord[k - 1]].dist + M.R[M.ord[k]].dist) / 2 : M.R[M.ord[4]].dist * 1.06), r0 = +ring.getAttribute('r') || 0, mv = a.some((q, i) => Math.hypot(q[0] - b[i][0], q[1] - b[i][1]) > 1);
      dl.textContent = !end && fi > 0 ? fmt(M.R[fi - 1].dist, 3) : ''; ring.setAttribute('opacity', end ? 1 : 0);
      an = tween(dur, p => { cur = a.map((q, i) => [lerp(q[0], b[i][0], p), lerp(q[1], b[i][1], p)]); const [qx, qy] = cur[5]; pts.forEach((o, i) => { const [X, Y] = cur[i]; o.c.setAttribute('cx', X); o.c.setAttribute('cy', Y); o.t.setAttribute('x', X + 13); o.t.setAttribute('y', Y + (i % 2 ? -8 : 22)); o.c.setAttribute('fill-opacity', end && !M.nn.includes(i) ? .35 : 1); }); me.c.setAttribute('d', star(qx, qy)); me.t.setAttribute('x', qx - 16); me.t.setAttribute('y', qy - 12); me.t.setAttribute('text-anchor', 'end');
        ln.forEach((l, i) => { if (!l) return; const g = i === fi - 1 && !end && !mv ? p : 1; l.setAttribute('x1', qx); l.setAttribute('y1', qy); l.setAttribute('x2', lerp(qx, cur[i][0], g)); l.setAttribute('y2', lerp(qy, cur[i][1], g)); }); ring.setAttribute('cx', qx); ring.setAttribute('cy', qy); ring.setAttribute('r', end ? lerp(r0, r1, p) : 0); if (dl.textContent) { const c = cur[fi - 1], L = Math.hypot(c[0] - qx, c[1] - qy) || 1; dl.setAttribute('x', (c[0] + qx) / 2 + 26 * (c[1] - qy) / L); dl.setAttribute('y', (c[1] + qy) / 2 - 26 * (c[0] - qx) / L + 5); } });
      xa.textContent = norm ? '年齡 →　天數 ↑（都是 0–1）' : '年齡 →　天數 ↑（同一把尺）'; th.textContent = norm ? '正規化 (年齡, 天數)' : '原始座標'; qv.textContent = `(${c2(M.q)})`;
      rows.forEach((r, i) => { const n = end && M.nn.includes(i); r.a.textContent = D[i][0] + (n ? ' ★' : ''); r.a.className = n ? 'hl' : ''; r.v.textContent = `(${c2(M.R[i].v)})`; r.ds.textContent = seen(i) ? fmt(M.R[i].dist, 3) : '…'; r.ds.className = 'num' + (n ? ' hl' : ''); r.tr.className = !end && i === fi - 1 ? 'now' : ''; });
      calc.innerHTML = ''; calc.append(...lines(fi)); k1.k.textContent = `最近 ${k} 位投票`; k1.v.textContent = end ? `是 ${M.yes} : 否 ${k - M.yes}` : '—'; k2.v.textContent = end ? (M.yes * 2 > k ? '會再入院' : '不會') : '—'; k2.v.className = 'v ' + (end && M.yes * 2 > k ? 'bad' : ''); k3.v.textContent = end ? (M.yes / k).toFixed(2) : '—';
      note.className = 'note ' + (norm ? '' : 'warn'); note.textContent = noteT(); }
    comp(); [k1, k2].forEach(q => q.box.style.minWidth = '116px');
    const p = player({ count: () => 7, get: () => fi, set: i => { fi = i; show(700); }, ms: i => i ? 1700 : 2200 }), again = () => { p.stop(); comp(); show(900); };
    $('#w-knnhand').prepend(h('div', { class: 'row' }, seg([[1, 'k = 1'], [3, 'k = 3'], [5, 'k = 5']], () => k, v => k = v, again), check('先做 Min-Max 正規化', () => norm, v => norm = v, again)), p.el, h('div', { class: 'grid2 stage' }, box, h('div', null, calc, h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, ['病人', '年齡', '天數', '再入院'].map(c => h('th', null, c)), th, h('th', null, '距 P6')), rows.map(r => r.tr), h('tr', null, h('td', { style: { fontWeight: 700 } }, 'P6'), h('td', { class: 'num' }, Q[0]), h('td', { class: 'num' }, Q[1]), h('td', null, '？'), qv, h('td', null, '—')))), h('div', { class: 'kpi', style: { marginTop: '10px' } }, k1.box, k2.box, k3.box), note)));
    show(0); steady(calc, () => [0, 1, 2, 3, 4, 5, 6].map(lines)); steady(note, () => [true, false].map(v => { const o = norm; norm = v; const t = noteT(); norm = o; return document.createTextNode(t); })); autoplay(box, p);
  })();

  Motion.init({ skip: ['practice', 'p14'] });
  // 只有一個互動框的節，也用主要互動的樣式
  document.querySelectorAll('section.part').forEach(p => { const w = [...p.children].filter(c => c.classList.contains('wd')); if (w.length === 1 && !['practice', 'p14'].includes(p.id)) w[0].classList.add('main'); });
})();
