/* M6 逐步動畫（2026-12-28）：w-dtm、w-neg、w-nb、w-kappa、w-nmf
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, S, C, rng, seg, slider, check, scale, svgBox } = U, { tween, lerp, player, autoplay, RM } = Motion, { tok, tbl, nt, row, lbl, tfidf, DOCS, COL } = window.M6;
  const INK = '#14274a', LITE = '#d3dce9', small = { fontSize: '14px', color: 'var(--muted)' }, f14 = { fontSize: '14px' };
  document.head.append(h('style', null, `
.m6x-ed{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px}.m6x-ed label{font-size:13px;min-width:0}.m6x-ed input{width:100%;font-family:var(--mono)}
.m6x-ch{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px;min-height:31px}.m6x-c{padding:2px 8px;border-radius:7px;background:#edf2f9;color:#8294ad;font-size:14px;transition:background .25s,color .25s}
.m6x-c.on{background:#d9e8f8;color:${INK}}.m6x-c.now{background:#e08a2c;color:#fff;font-weight:700}
.m6x-fly{position:absolute;z-index:5;padding:2px 8px;border-radius:7px;background:#e08a2c;color:#fff;font-size:14px;font-weight:700;pointer-events:none;transition:transform .42s cubic-bezier(.4,0,.2,1),opacity .15s .38s}
table.m6x-t th,table.m6x-t td{text-align:center;transition:background .25s}table.m6x-t td{font-family:var(--mono)}table.m6x-t .hid{color:transparent}table.m6x-t td.z{color:#a9b6c8}table.m6x-t td.hv{background:#d7ecec;color:${INK};font-weight:700}table.m6x-t td.nw,table.m6x-t th.nw{background:#ffe2b8!important;color:${INK}}table.m6x-t td.d{font-family:inherit;font-weight:700}
.m6x-scan{display:flex;flex-wrap:wrap;gap:8px 6px;padding:14px 12px 8px;border:1px solid var(--line);border-radius:10px;background:#f7faff}
.m6x-k{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:40px;transition:opacity .3s}.m6x-k b{padding:6px 11px;border-radius:8px;border:2px solid #dce5f1;background:#fff;font-size:16px;font-weight:600;transition:background .25s,border-color .25s,color .25s}.m6x-k i{font-style:normal;font-size:12px;color:var(--muted);height:17px;white-space:nowrap}
.m6x-k.cue b{background:${C.amber};border-color:${C.amber};color:#fff}.m6x-k.neg b{background:#fbeaea;border-color:${C.bad};color:${C.bad}}.m6x-k.neg i{color:${C.bad};font-weight:700}.m6x-k.stop b{background:#e4eaf3;color:#4a5b75}.m6x-k.now b{box-shadow:0 0 0 4px #ffd9a3}.m6x-k.out{opacity:.35}.m6x-k.out b{text-decoration:line-through}
.m6x-res{padding:9px 10px;background:#fff;border:1px solid var(--line);border-radius:10px;margin-top:6px}
.m6x-w{overflow-x:auto}.m6x-hide{visibility:hidden}#w-tasks .tag{align-self:center}
@media(max-width:640px){#w-neg .seg{flex-wrap:wrap}.m6x-ed{grid-template-columns:1fr}.m6x-w svg{min-width:600px}}`));
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, opacity: o.op ?? null, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || INK}` }, g);
  const kpi = (k, v, cls) => { const t = h('div', { class: 'k' }, k), e = h('div', { class: 'v ' + (cls || '') }, v); return { box: h('div', null, t, e), v: e, set(x, c) { e.textContent = x; e.className = 'v ' + (c || ''); } }; };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = t => h('span', { class: 'm' }, t), ln = (...a) => h('div', null, ...a);
  /* 預留最高的高度，播放時版面不跳動 */
  function steady(el, variants) {
    let w = 0; const go = () => { if (!el.offsetWidth || el.offsetWidth === w) return; w = el.offsetWidth; const c = el.cloneNode(false); c.style.cssText += ';position:absolute;visibility:hidden;min-height:0;width:' + w + 'px'; el.parentNode.append(c); let mx = 0; variants().forEach(v => { c.innerHTML = ''; c.append(...[].concat(v)); mx = Math.max(mx, c.offsetHeight); }); c.remove(); el.style.minHeight = mx + 'px'; };
    if ('ResizeObserver' in window) new ResizeObserver(go).observe(el); el._refit = () => { w = 0; go(); };
  }
  function crowd(g, n, r) {
    const P = Array.from({ length: n }, () => ({ e: s('circle', { r }, g), v: [0, 0, r, ...rgb(LITE)], c: '' })); let an = null;
    return { P, move(to, dur) { if (an) an.stop(); const J = [];
      P.forEach((p, i) => { const q = to(i), z = [q[0], q[1], q[3] ?? r, ...rgb(q[2])]; if (!p.c || z.some((u, k) => Math.abs(u - p.v[k]) > .01)) J.push([p, p.c ? p.v.slice() : z, z, q[2]]); });
      an = tween(dur, q => J.forEach(([p, a, z, c]) => { p.v = z.map((u, k) => lerp(a[k], u, q)); const v = p.v; p.e.setAttribute('cx', v[0].toFixed(1)); p.e.setAttribute('cy', v[1].toFixed(1)); p.e.setAttribute('r', v[2].toFixed(2)); p.c = q >= 1 ? c : `rgb(${v.slice(3).map(Math.round).join()})`; p.e.setAttribute('fill', p.c); })); } };
  }

  // ================= 04 四篇病歷變成一張表 =================
  (function () {
    const D = DOCS.slice(); let F, fi, docs, V, M, cells, heads, chips;
    const calc = h('div', { class: 'mv-calc' }), wrap = h('div', { style: { position: 'relative' } }), eds = h('div', { class: 'm6x-ed' }), t = h('table', { class: 'dt m6x-t' }), k1 = kpi('矩陣大小'), k2 = kpi('0 的比例（稀疏度）'), msg = h('div', { class: 'note', style: f14 });
    const strips = D.map((d, i) => { const inp = h('input', { type: 'text', value: d, 'aria-label': 'D' + (i + 1) }), st = h('div', { class: 'm6x-ch' }); inp.oninput = () => { D[i] = inp.value; p.stop(); build(); show(false); p.sync(); }; eds.append(h('label', null, `D${i + 1}　`, inp, st)); return st; });
    function build() {
      docs = D.map(d => d.trim().split(/\s+/).filter(Boolean)); V = []; docs.forEach(d => d.forEach(x => { if (!V.includes(x)) V.push(x); })); M = docs.map(d => V.map(x => d.filter(y => y === x).length));
      chips = docs.map((d, i) => { strips[i].innerHTML = ''; return d.map(x => { const c = h('span', { class: 'm6x-c' }, x); strips[i].append(c); return c; }); });
      heads = V.map(v => h('th', null, v)); cells = M.map(r => r.map(() => h('td')));
      t.innerHTML = ''; t.append(h('tr', null, h('th', null, '文件＼詞'), heads), ...cells.map((r, i) => h('tr', null, h('td', { class: 'd' }, 'D' + (i + 1)), r)));
      F = []; docs.forEach((d, i) => d.forEach((_, j) => F.push([i, j]))); if (docs[0].length > 1) F.push(['rev']); F.push(['end']); fi = F.length - 1;
      const z = M.flat().filter(v => !v).length, n = M.flat().length, d1 = docs[0], rev = d1.slice().reverse(), same = V.every(v => d1.filter(x => x === v).length === rev.filter(x => x === v).length);
      k1.set(`${docs.length} × ${V.length}`); k2.set(`${z} / ${n} = ${Math.round(z / n * 100)}%`);
      msg.textContent = `順序沒了：「${d1.join(' ')}」與「${rev.join(' ')}」${same ? '在矩陣裡是同一列' : ''}。講義第 21 頁用的就是這張 4 × 15 的表，60 格有 39 格是 0（65%）。真實資料有幾萬個詞，每篇只用到幾十個，0 常占 99% 以上。`;
    }
    const text = f => f[0] === 'end' ? [ln(h('b', null, '完成')), ln(`${docs.length} 篇、${V.length} 個不同的詞。沒出現的詞都記 0。`)] : f[0] === 'rev' ? [ln(h('b', null, '把 D1 的詞倒過來排')), ln('重新數一次，D1 那一列完全一樣：詞袋不記順序。')]
      : (() => { const w = docs[f[0]][f[1]], k = V.indexOf(w), first = !F.slice(0, F.indexOf(f)).some(q => docs[q[0]][q[1]] === w), c = docs[f[0]].slice(0, f[1] + 1).filter(x => x === w).length; return [ln(h('b', null, `D${f[0] + 1} 的第 ${f[1] + 1} 個詞：${w}`)), ln(first ? `第一次看到這個詞 → 新增第 ${k + 1} 欄，記 ${c}。` : `已經有「${w}」這一欄 → 直接在 D${f[0] + 1} 這一列記 ${c}。`)]; })();
    function show(anim) {
      const f = F[fi], done = typeof f[0] === 'string', upto = done ? 1e9 : fi, seen = new Set(), cnt = M.map(r => r.map(() => 0));
      F.forEach((q, i) => { if (i <= upto && typeof q[0] === 'number') { const w = docs[q[0]][q[1]]; seen.add(w); cnt[q[0]][V.indexOf(w)]++; } });
      const kn = done ? -1 : V.indexOf(docs[f[0]][f[1]]);
      heads.forEach((e, k) => { e.className = (seen.has(V[k]) ? '' : 'hid') + (k === kn ? ' nw' : ''); });
      cells.forEach((r, i) => r.forEach((e, k) => { const v = cnt[i][k], vis = done || (seen.has(V[k]) && i <= f[0]); e.textContent = v; e.className = !vis ? 'hid' : v ? 'hv' : 'z'; if (!done && i === f[0] && k === kn) e.className = 'hv nw'; if (f[0] === 'rev' && i === 0 && v) e.className = 'hv nw'; }));
      chips.forEach((r, i) => r.forEach((e, j) => { e.className = 'm6x-c' + (!done && i === f[0] && j === f[1] ? ' now' : done || i < f[0] || (i === f[0] && j < f[1]) ? ' on' : ''); }));
      const s0 = strips[0], back = f[0] === 'rev', first = s0.firstChild, isRev = first && first !== chips[0][0];
      if (back !== !!isRev && chips[0].length > 1) { const a = chips[0].map(e => e.getBoundingClientRect()); (back ? chips[0].slice().reverse() : chips[0]).forEach(e => s0.append(e)); if (anim && !RM) chips[0].forEach((e, j) => { const b = e.getBoundingClientRect(); e.animate([{ transform: `translate(${a[j].left - b.left}px,${a[j].top - b.top}px)` }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); }); }
      calc.innerHTML = ''; calc.append(...text(f));
      wrap.querySelectorAll('.m6x-fly').forEach(e => e.remove());
      if (anim && !RM && !done) { const a = chips[f[0]][f[1]].getBoundingClientRect(), b = cells[f[0]][kn].getBoundingClientRect(), o = wrap.getBoundingClientRect(), sc = t.parentNode.getBoundingClientRect(); if (b.right <= sc.right + 4 && b.left >= sc.left - 4) { const e = h('span', { class: 'm6x-fly', style: { left: a.left - o.left + 'px', top: a.top - o.top + 'px' } }, docs[f[0]][f[1]]); wrap.append(e); void e.offsetWidth; e.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top}px) scale(.8)`; e.style.opacity = 0; setTimeout(() => e.remove(), 600); } }
    }
    build();
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: i => F[i][0] === 'rev' ? 3200 : 850 });
    wrap.append(p.el, calc, eds, h('div', { class: 'tscroll', style: { marginTop: '10px' } }, t)); $('#w-dtm').append(wrap, h('div', { class: 'kpi', style: { marginTop: '10px' } }, k1.box, k2.box), msg);
    show(false); steady(calc, () => F.map(text)); autoplay(eds, p);
  })();

  // ================= 04 否定範圍標記：一個詞一個詞掃過去 =================
  (function () {
    const SS = ['病人 否認 胸痛 ， 主訴 頭痛', '無 發燒 ， 但 有 咳嗽 及 喘', '未 見 傷口 紅腫 滲液 ， 疼痛 加劇', '排除 肺炎 可能 ， 持續 觀察 血氧', '病人 表示 頭暈 已 緩解'];
    const CUE = new Set(['否認', '無', '未', '沒有', '不曾', '排除', '非']), STOP = new Set(['，', '。', '但', '然而', '不過']), SW = new Set(['無', '未', '不', '及', '的', '已', '有']);
    let si = 0, win = 5, bnd = true, order = 'neg', F, fi, R, el;
    const calc = h('div', { class: 'mv-calc' }), scan = h('div', { class: 'm6x-scan' }), res = h('div', { class: 'm6x-res' }), msg = h('div', { class: 'note', style: f14 });
    function mark(T) { const o = []; let left = 0; T.forEach(t => { if (CUE.has(t)) { left = win; o.push([t, 'cue', left]); return; } if (STOP.has(t)) { const was = left; if (bnd) left = 0; o.push([t, 'stop', left, was]); return; } if (left > 0) { o.push(['NEG_' + t, 'neg', --left]); } else o.push([t, '', 0]); }); return o; }
    function build() {
      const A = SS[si].split(' '), keep = order === 'stop' ? A.filter(t => !SW.has(t)) : A, K = mark(keep); let j = 0;
      R = A.map(t => order === 'stop' && SW.has(t) ? { t, out0: true } : { t, k: K[j][1], o: K[j][0], left: K[j][2], was: K[j++][3], drop: order === 'neg' && K[j - 1][1] === '' && SW.has(t) });
      F = [['start']]; if (order === 'stop') F.push(['drop']); R.forEach((r, i) => { if (!r.out0) F.push(['at', i]); }); if (order === 'neg' && R.some(r => r.drop)) F.push(['drop']); F.push(['end']); fi = F.length - 1;
      scan.innerHTML = ''; el = R.map(r => { const b = h('b', null, r.t), i = h('i'), e = h('div', { class: 'm6x-k' }, b, i); scan.append(e); return { e, i }; });
      const final = R.filter(r => !r.out0 && !r.drop); res.innerHTML = ''; final.forEach(r => { r.chip = tok(r.o, r.k === 'cue' ? { bg: C.amber, c: '#fff', b: true } : r.k === 'neg' ? { bg: '#fbe3df', c: C.bad, b: true } : r.k === 'stop' ? { bg: '#e4eaf3', c: 'var(--muted)' } : {}); res.append(r.chip); });
      const has = x => final.some(r => r.o === x), wrong = (si === 0 && has('NEG_頭痛')) || (si === 2 && has('NEG_疼痛')) || (si === 1 && has('NEG_咳嗽')), noCue = order === 'stop' && !final.some(r => r.k === 'cue');
      msg.className = 'note ' + (order === 'stop' || wrong ? 'bad' : '');
      msg.textContent = noCue ? '先去停用詞：否定詞「無」「未」被刪掉了，否定標記找不到起點。要先做否定標記，再去停用詞（或從停用詞表中把否定詞刪掉）。' : wrong ? '沒有邊界：逗號、「但」之後的詞也被標成否定。「否認胸痛，主訴頭痛」的頭痛是有的，卻被標成沒有。遇到標點和轉折詞就要停。' : si === 4 ? '「已緩解」是隱含否定，規則抓不到。中文的否定表達很多樣：「未見」「並無」「查無」「已改善」——建議從自己的語料統計，不要只抄現成清單。' : '加上 NEG_ 之後，同一個詞的「有」和「沒有」就是兩個不同的特徵了。視窗建議 3–5 個詞，太長容易誤標。';
    }
    const text = f => { const r = R[f[1]]; if (f[0] === 'start') return [ln(h('b', null, '從左到右，一次看一個詞')), ln(`遇到否定詞就打開範圍，往後管 ${win} 個詞。`)];
      if (f[0] === 'drop') return order === 'stop' ? [ln(h('b', null, '先去停用詞')), ln(R.some(q => q.out0) ? `刪掉：${R.filter(q => q.out0).map(q => q.t).join('、')}` : '這一句沒有停用詞。')] : [ln(h('b', null, '標完之後，才去停用詞')), ln(`刪掉：${R.filter(q => q.drop).map(q => q.t).join('、')}`)];
      if (f[0] === 'end') { const n = R.filter(q => q.k === 'neg').map(q => q.o); return [ln(h('b', null, '掃完了')), ln(n.length ? `被標成否定：${n.join('、')}` : '沒有任何詞被標成否定。')]; }
      if (r.k === 'cue') return [ln(h('b', null, `「${r.t}」是否定詞`)), ln(`打開否定範圍，接下來最多管 ${win} 個詞。`)];
      if (r.k === 'stop') return [ln(h('b', null, `「${r.t}」是${r.t.length === 1 && '，。'.includes(r.t) ? '標點' : '轉折詞'}`)), ln(!r.was ? '現在沒有打開的否定範圍，直接往下。' : bnd ? '關閉否定範圍，後面的詞不受影響。' : `沒有設邊界，範圍繼續往後管（還剩 ${r.was} 個詞）。`)];
      if (r.k === 'neg') return [ln(h('b', null, `「${r.t}」在否定範圍內`)), ln(m(`${r.t} → NEG_${r.t}`), `　還剩 ${r.left} 個詞`)];
      return [ln(h('b', null, `「${r.t}」不在否定範圍內`)), ln('維持原樣。')]; };
    function show() {
      const f = F[fi], end = f[0] === 'end', last = F.slice(0, fi + 1).reduce((a, q) => q[0] === 'at' ? q[1] : a, -1), dropped = end || F.slice(0, fi + 1).some(q => q[0] === 'drop');
      R.forEach((r, i) => { const done = end || (!r.out0 && i <= last), e = el[i]; e.e.className = 'm6x-k' + (done && r.k ? ' ' + r.k : '') + (f[0] === 'at' && f[1] === i ? ' now' : '') + ((r.out0 || r.drop) && dropped ? ' out' : '');
        e.i.textContent = (r.out0 || r.drop) && dropped ? '刪掉' : !done ? '' : r.k === 'cue' ? '開始' : r.k === 'neg' ? 'NEG_' : r.k === 'stop' && r.was && bnd ? '停' : ''; if (r.chip) r.chip.style.visibility = done ? 'visible' : 'hidden'; });
      calc.innerHTML = ''; calc.append(...text(f)); msg.style.visibility = end ? 'visible' : 'hidden';
    }
    build();
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(); }, ms: () => 1250 }), again = () => { p.stop(); build(); show(); p.sync(); [calc, msg].forEach(e => e._refit()); };
    $('#w-neg').prepend(row(lbl('句子'), seg(SS.map((q, i) => [i, q.replace(/ /g, '')]), () => si, v => si = v, again)), row(slider('否定視窗（詞數）', 1, 8, 1, () => win, v => win = v, again), check('遇到標點或轉折詞就關閉否定範圍', () => bnd, v => bnd = v, again)), row(lbl('順序'), seg([['neg', '✓ 先否定標記，再去停用詞'], ['stop', '✗ 先去停用詞']], () => order, v => order = v, again)), p.el, calc, scan, h('div', { style: { ...small, marginTop: '10px' } }, '交給模型的特徵'), res, msg);
    show(); steady(calc, () => F.map(text)); steady(msg, () => [document.createTextNode(msg.textContent)]);
  })();

  // ================= 05 Naive Bayes：證據一個一個乘上去 =================
  (function () {
    const W = { 免費: { s: 3, h: 1, st: 1 }, 會議: { s: 0, h: 4, st: 0 }, 連結: { s: 3, h: 1, st: -1 } }, ns = 4, nh = 6; let lap = true, F, fi, Q, an = null;
    const WW = 860, H = 262, box = h('div', { class: 'm6x-w' }), sv = svgBox(box, WW, H), RY = [46, 146], NM = ['垃圾信 spam', '正常信 ham'], CO = [C.bad, C.blue], N = [ns, nh], BX = 400, BW = 400;
    T(sv, 14, 22, '訓練資料：10 封信', { w: 700, f: 15 }); const ttl = T(sv, BX, 22, '', { w: 700, f: 15 });
    const mail = [0, 1].map(c => { s('rect', { x: 8, y: RY[c] - 10, width: 360, height: 88, rx: 10, fill: '#f7faff', stroke: '#dce3ed' }, sv); T(sv, 22, RY[c] + 12, `${NM[c]}：${N[c]} 封`, { w: 700, c: CO[c] }); return Array.from({ length: N[c] }, (_, i) => { const x = 22 + i * 56, y = RY[c] + 24, r = s('rect', { x, y, width: 46, height: 34, rx: 5, fill: '#fff', stroke: CO[c], 'stroke-width': 1.8 }, sv); const f = s('path', { d: `M${x},${y + 2} l23,17 l23,-17`, fill: 'none', stroke: CO[c], 'stroke-width': 1.6 }, sv); return [r, f]; }); });
    const bars = [0, 1].map(c => { s('rect', { x: BX, y: RY[c] + 16, width: BW, height: 38, rx: 6, fill: '#eef3fa' }, sv); const gh = s('rect', { x: BX, y: RY[c] + 16, width: 0, height: 38, rx: 6, fill: CO[c], opacity: .18 }, sv), b = s('rect', { x: BX, y: RY[c] + 16, width: 0, height: 38, rx: 6, fill: CO[c] }, sv); return { gh, b, w: 0, l: T(sv, BX, RY[c] + 8, '', { w: 700, c: CO[c] }), v: T(sv, BX + BW + 8, RY[c] + 41, '', { w: 700, f: 15 }) }; });
    const foot = T(sv, BX, 248, '', { f: 13, c: '#4a5b75' });
    const calc = h('div', { class: 'mv-calc' }), body = h('tbody'), k1 = kpi('P(spam | 這封信)'), k2 = kpi('判定'), msg = h('div', { class: 'note', style: f14 });
    function build() {
      const cp = (k, n) => lap ? (k + 1) / (n + 2) : k / n, used = Object.entries(W).filter(([, v]) => v.st >= 0), ps = ns / (ns + nh), ph = nh / (ns + nh); let ss = ps, sh = ph;
      const L = [['先驗機率', `P(spam) = ${ns}/${ns + nh} = ${ps.toFixed(3)}`, `P(ham) = ${nh}/${ns + nh} = ${ph.toFixed(3)}`]]; F = [{ k: 'prior', a: ss, b: sh }];
      used.forEach(([w, v]) => { const a = cp(v.s, ns), b = cp(v.h, nh), fa = v.st ? a : 1 - a, fb = v.st ? b : 1 - b;
        L.push([`「${w}」${v.st ? '出現' : '沒出現'}`, `P(${w}|spam) = ${lap ? `(${v.s}+1)/(${ns}+2)` : `${v.s}/${ns}`} = ${a.toFixed(3)}${v.st ? '' : `　→ 用 1 − ${a.toFixed(3)}`}`, `P(${w}|ham) = ${lap ? `(${v.h}+1)/(${nh}+2)` : `${v.h}/${nh}`} = ${b.toFixed(3)}${v.st ? '' : `　→ 用 1 − ${b.toFixed(3)}`}`]);
        F.push({ k: 'word', w, v, a0: ss, b0: sh, fa, fb, a: ss *= fa, b: sh *= fb }); });
      const p = ss + sh ? ss / (ss + sh) : .5; L.push(['相乘', `spam 分數 = ${(ss + 1e-9).toFixed(4)}`, `ham 分數 = ${(sh + 1e-9).toFixed(4)}`]); F.push({ k: 'end', a: ss, b: sh, p }); fi = F.length - 1;
      body.innerHTML = ''; body.append(h('tr', null, ['步驟', NM[0], NM[1]].map(c => h('th', null, c)))); Q = L.map(r => { const c = r.map((t, j) => h('td', { style: { fontWeight: j ? 400 : 600 } }, t)), tr = h('tr', null, c); body.append(tr); return { tr, c }; });
      const zero = !lap && used.some(([, v]) => (v.st && v.s === 0) || (!v.st && v.s === ns)); msg.className = 'note ' + (zero ? 'warn' : '');
      msg.textContent = zero ? '沒有 Laplace 平滑：「會議」在 spam 中出現 0 次，機率為 0，整個乘積歸零——一個沒看過的詞就讓結果變成 0。分子加 1、分母加 2 就避開了這個問題。' : `${used.map(([w, v]) => `${v.st ? '含' : '不含'}「${w}」`).join('、')} → ${(p * 100).toFixed(1)}% 是垃圾信。「天真」是指假設詞和詞互不影響。實際上不成立，分類卻常常夠用。`;
    }
    const text = f => f.k === 'prior' ? [ln(h('b', null, '① 還沒看內容，先看比例')), ln(`10 封裡有 ${ns} 封垃圾信、${nh} 封正常信。`), ln(m(`spam ${f.a.toFixed(3)}　ham ${f.b.toFixed(3)}`))]
      : f.k === 'word' ? [ln(h('b', null, `② 這封信${f.v.st ? '有' : '沒有'}「${f.w}」，乘上機率`)), ln(m(`spam：${f.a0.toFixed(4)} × ${f.fa.toFixed(3)} = ${(f.a + 1e-9).toFixed(4)}`)), ln(m(`ham：${f.b0.toFixed(4)} × ${f.fb.toFixed(3)} = ${(f.b + 1e-9).toFixed(4)}`))]
      : [ln(h('b', null, '③ 兩個分數換算成百分比')), ln(m(f.a + f.b ? `${(f.a + 1e-9).toFixed(4)} ÷ (${(f.a + 1e-9).toFixed(4)} + ${(f.b + 1e-9).toFixed(4)}) = ${(f.p * 100).toFixed(1)}%` : '兩邊都是 0，無法判斷')), ln('比例沒變，只是放大到加起來 100%。')];
    function show(anim) {
      if (an) an.stop(); const f = F[fi], end = f.k === 'end', to = end ? [f.p, 1 - f.p] : [f.a, f.b], g0 = f.k === 'word' ? [f.a0, f.b0] : [0, 0], w0 = bars.map(b => b.w);
      bars.forEach((b, c) => { b.gh.setAttribute('width', g0[c] * BW); b.l.textContent = f.k === 'word' ? `${c ? 'ham' : 'spam'}　× ${(c ? f.fb : f.fa).toFixed(3)}` : c ? 'ham' : 'spam'; b.v.textContent = end ? (to[c] * 100).toFixed(1) + '%' : to[c].toFixed(3); });
      an = tween(anim ? 850 : 0, q => bars.forEach((b, c) => { b.w = lerp(w0[c], to[c], q); b.b.setAttribute('width', b.w * BW); }));
      mail.forEach((r, c) => r.forEach(([e, fl], i) => { const has = f.k === 'word' && i < (c ? f.v.h : f.v.s), hit = f.k === 'word' && has === !!f.v.st; e.setAttribute('fill', hit ? CO[c] : '#fff'); e.setAttribute('fill-opacity', hit ? .85 : 1); fl.setAttribute('stroke', hit ? '#fff' : CO[c]); }));
      ttl.textContent = end ? '換算成百分比' : f.k === 'prior' ? '先驗機率' : '分數越乘越小，看誰縮得多'; foot.textContent = f.k === 'word' ? `填滿顏色＝${f.v.st ? '有' : '沒有'}「${f.w}」的信；淡色長條＝乘之前` : '';
      Q.forEach((r, i) => { const on = i <= fi; r.c.slice(1).forEach(e => e.classList.toggle('m6x-hide', !on)); r.tr.className = i === fi && !end ? 'now' : ''; });
      k1.set(end ? (f.p * 100).toFixed(1) + '%' : '—', end ? (f.p > .5 ? 'bad' : 'good') : ''); k2.set(end ? (f.p > .5 ? '垃圾信' : '正常信') : '—'); calc.innerHTML = ''; calc.append(...text(f)); msg.style.visibility = end ? 'visible' : 'hidden';
    }
    build();
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2900 }), again = () => { p.stop(); build(); show(true); p.sync(); [calc, msg].forEach(e => e._refit()); };
    const wctl = Object.keys(W).map(w => h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', marginRight: '10px' } }, h('b', null, w), seg([[1, '出現'], [0, '沒出現'], [-1, '不考慮']], () => W[w].st, v => W[w].st = v, again)));
    $('#w-nb').prepend(row(...wctl), row(slider('「免費」在 spam 中出現幾封', 0, 4, 1, () => W.免費.s, v => W.免費.s = v, again), slider('「會議」在 spam 中出現幾封', 0, 4, 1, () => W.會議.s, v => W.會議.s = v, again), check('Laplace 平滑', () => lap, v => lap = v, again)), p.el, calc, box, h('div', { class: 'tscroll', style: { marginTop: '8px' } }, h('table', { class: 'dt' }, body)), h('div', { class: 'kpi', style: { marginTop: '10px' } }, k1.box, k2.box), msg);
    $('#w-nb').append(tbl(['標註數量', '先試', '為什麼'], [['0 筆標註', '規則＋零樣本分類，先標 200 筆', '由人修正、算 Kappa，再開始訓練'], ['幾百到 1 萬筆', 'Naive Bayes 或邏輯斯迴歸', '參數少、幾秒跑完，比較不會過擬合'], ['1 萬到 100 萬筆', '邏輯斯迴歸（加正則化）', '結果穩定，看得到每個詞的係數'], ['更多，或要看上下文', '微調 BERT 類模型（M7）', '要懂轉折、隱喻時才划算；只看字面用線性模型']]));
    show(false); steady(calc, () => F.map(text)); steady(msg, () => [document.createTextNode(msg.textContent)]); autoplay(box, p);
  })();

  // ================= 05 Kappa：扣掉碰巧一致 =================
  (function () {
    const V = [35, 10, 5, 50]; let fi = 3, X; const W = 480, H = 380, box = h('div'), sv = svgBox(box, W, H), X0 = [84, 252], Y0 = [44, 188], CW = 160, CH = 136, OK = [[1, 0], [0, 1]];
    ['B：是', 'B：否'].forEach((t, j) => T(sv, X0[j] + CW / 2, 30, t, { a: 'middle', w: 700, f: 15 })); ['A：是', 'A：否'].forEach((t, i) => T(sv, 40, Y0[i] + CH / 2 + 5, t, { a: 'middle', w: 700, f: 15 })); T(sv, 446, 30, '合計', { a: 'middle', f: 13, c: '#4a5b75' }); T(sv, 40, 350, '合計', { a: 'middle', f: 13, c: '#4a5b75' });
    const bg = [0, 1].map(i => [0, 1].map(j => s('rect', { x: X0[j], y: Y0[i], width: CW, height: CH, rx: 10, 'stroke-width': 3 }, sv))), num = [0, 1].map(i => [0, 1].map(j => T(sv, X0[j] + CW - 9, Y0[i] + 22, '', { a: 'end', w: 700, f: 18 }))), rs = [0, 1].map(i => T(sv, 446, Y0[i] + CH / 2 + 5, '', { a: 'middle', f: 15 })), cs = [0, 1].map(j => T(sv, X0[j] + CW / 2, 350, '', { a: 'middle', f: 15 })), gt = T(sv, 446, 350, '', { a: 'middle', f: 15, w: 700 }), cap = T(sv, 252, 374, '', { a: 'middle', f: 13, c: '#4a5b75' });
    const NMAX = 200, cr = crowd(s('g', null, sv), NMAX, 4);
    // 一致率長條：0 到 1
    const b2 = h('div'), bv = svgBox(b2, 460, 118), x = scale(0, 1, 14, 446); s('rect', { x: 14, y: 42, width: 432, height: 26, rx: 5, fill: '#eef3fa' }, bv);
    const pe = s('rect', { x: 14, y: 42, width: 0, height: 26, fill: '#a9b8cd' }, bv), po = s('rect', { x: 14, y: 42, width: 0, height: 26, fill: C.good }, bv), pet = T(bv, 0, 88, '', { a: 'middle', f: 13, c: '#4a5b75' }), pot = T(bv, 0, 34, '', { a: 'middle', f: 13, w: 700, c: C.good }), br = s('path', { fill: 'none', stroke: INK, 'stroke-width': 1.6 }, bv), brt = T(bv, 0, 112, '', { a: 'middle', f: 13 }); T(bv, 14, 88, '0', { f: 13, c: '#4a5b75' }); T(bv, 446, 34, '完全一致 1', { a: 'end', f: 13, c: '#4a5b75' });
    const gb = h('div', { style: { maxWidth: '460px' } }), gv = svgBox(gb, 420, 50), gx = scale(0, 1, 10, 410); [[0, .2, '輕微', '#efc1c1'], [.2, .4, '尚可', '#f3cdb0'], [.4, .6, '中等', '#f6dfc3'], [.6, .8, '良好', '#c3e0cc'], [.8, 1, '極佳', '#a5d2d2']].forEach(([a, b, l, c]) => { s('rect', { x: gx(a), y: 11, width: gx(b) - gx(a) - 1, height: 17, fill: c }, gv); T(gv, (gx(a) + gx(b)) / 2, 45, l, { a: 'middle', f: 13, c: '#4a5b75' }); }); const nd = s('path', { fill: INK }, gv);
    const inp = V.map((v, i) => { const e = h('input', { type: 'number', min: 0, value: v, 'aria-label': ['A 是 B 是', 'A 是 B 否', 'A 否 B 是', 'A 否 B 否'][i], style: { width: '62px', textAlign: 'center' } }); e.onchange = () => { V[i] = Math.max(0, +e.value || 0); again(); }; return e; });
    const calc = h('div', { class: 'mv-calc' }), l1 = h('div'), l2 = h('div'), l3 = h('div', { style: { fontWeight: 700, fontSize: '15px' } }), l0 = h('div', { class: 'note', style: { fontFamily: 'var(--mono)', fontSize: '13.5px' } }, l1, l2, l3), k1 = kpi('Cohen\'s κ'), k2 = kpi('等級（Landis & Koch, 1977）'), msg = h('div', { class: 'note', style: f14 });
    function build() { const [a, b, c, d] = V, n = a + b + c + d || 1, Po = (a + d) / n, Pe = ((a + b) * (a + c) + (c + d) * (b + d)) / (n * n), k = Pe < 1 ? (Po - Pe) / (1 - Pe) : 1, E = [(a + b) * (a + c) / n, (a + b) * (b + d) / n, (c + d) * (a + c) / n, (c + d) * (b + d) / n]; X = { a, b, c, d, n, Po, Pe, k, E, lv: k <= .2 ? '輕微' : k <= .4 ? '尚可' : k <= .6 ? '中等' : k <= .8 ? '良好' : '極佳' };
      l1.textContent = `觀察一致率 Po = (${a}+${d}) / ${n} = ${Po.toFixed(3)}`; l2.textContent = `期望一致率 Pe = (${a + b}×${a + c} + ${c + d}×${b + d}) / ${n}² = ${Pe.toFixed(3)}`; l3.textContent = `κ = (${Po.toFixed(3)} − ${Pe.toFixed(3)}) / (1 − ${Pe.toFixed(3)}) = ${k.toFixed(3)}`;
      msg.className = 'note ' + (k < .6 ? 'warn' : ''); msg.textContent = k < .6 ? `κ = ${k.toFixed(2)}，低於 0.60：先別急著訓練模型，回頭修標註手冊（每個類別的定義、正例、反例、模稜兩可時怎麼辦），兩人再標一輪。` : `一致率 ${Math.round(Po * 100)}% 聽起來很高，但兩人各依自己的比例隨機標也會有 ${Math.round(Pe * 100)}% 一致；扣掉之後 κ = ${k.toFixed(3)}。`; }
    const TX = [() => [ln(h('b', null, `① ${X.n} 筆，兩位護理師各標一次`)), ln(`一點＝${X.n > NMAX ? '約 ' + (X.n / NMAX).toFixed(1) + ' ' : '一'}筆。落在哪一格，看 A 和 B 各標什麼。`), ln('綠＝兩人一致，紅＝不一致。')],
      () => [ln(h('b', null, '② 有多少筆標得一樣？')), ln('數對角線的兩格（綠色）。'), ln(m(`Po = (${X.a} + ${X.d}) ÷ ${X.n} = ${X.Po.toFixed(3)}`))],
      () => [ln(h('b', null, '③ 如果兩人都不看內容，隨機標呢？')), ln(`A 說「是」的比例不變（${X.a + X.b}），B 也不變（${X.a + X.c}），點會重新散成這樣。`), ln(m(`碰巧一致 Pe = (${X.E[0].toFixed(1)} + ${X.E[3].toFixed(1)}) ÷ ${X.n} = ${X.Pe.toFixed(3)}`))],
      () => [ln(h('b', null, '④ 扣掉碰巧，剩下多少是真的？')), ln('分母：碰巧以外還有多少空間；分子：兩人真的做到多少。'), ln(m(`κ = ${(X.Po - X.Pe).toFixed(3)} ÷ ${(1 - X.Pe).toFixed(3)} = ${X.k.toFixed(3)}`))]];
    function show(dur) {
      const v = fi === 2 ? X.E : [X.a, X.b, X.c, X.d], sc = X.n > NMAX ? NMAX / X.n : 1, tot = Math.min(NMAX, Math.round(X.n)); let q = v.map(u => Math.round(u * sc)); q[3] += tot - S.sum(q); const own = [X.a, X.b, X.c, X.d].map(u => Math.round(u * sc)); own[3] += tot - S.sum(own);
      const base = own.flatMap((u, c) => Array(Math.max(0, u)).fill(c)), asg = base.slice(); /* 先留在原格，多的再搬到不足的格 */ const need = q.map((u, c) => u - own[c]), pool = []; for (let i = asg.length - 1; i >= 0; i--) if (need[asg[i]] < 0) { need[asg[i]]++; pool.push(i); } pool.forEach(i => { const c = need.findIndex(u => u > 0); if (c >= 0) { asg[i] = c; need[c]--; } });
      const mx = Math.max(...q, 1), st = Math.min(13, Math.sqrt((CW - 20) * (CH - 36) / mx) * .97), cols = Math.floor((CW - 18) / st), cnt = [0, 0, 0, 0];
      cr.move(i => { if (i >= asg.length) return [252, 190, LITE, 0]; const c = asg[i], k = cnt[c]++, I = c >> 1, J = c & 1; return [X0[J] + 13 + (k % cols) * st, Y0[I] + 36 + Math.floor(k / cols) * st, OK[I][J] ? C.good : C.bad, st * .38]; }, dur);
      [0, 1].forEach(i => [0, 1].forEach(j => { const ok = OK[i][j], u = v[i * 2 + j]; bg[i][j].setAttribute('fill', ok ? '#e6f3eb' : '#fbeaea'); bg[i][j].setAttribute('stroke', fi && ok ? C.good : 'transparent'); num[i][j].textContent = fi === 2 ? u.toFixed(1) : u; num[i][j].setAttribute('opacity', fi === 0 || fi === 3 || ok || fi === 2 ? 1 : .35); }));
      rs[0].textContent = X.a + X.b; rs[1].textContent = X.c + X.d; cs[0].textContent = X.a + X.c; cs[1].textContent = X.b + X.d; gt.textContent = X.a + X.b + X.c + X.d; cap.textContent = fi === 2 ? '合計不變，只是假設兩人隨機標' : '實際標註結果';
      calc.innerHTML = ''; calc.append(...TX[fi]()); l0.style.visibility = fi ? 'visible' : 'hidden'; [[l1, 1], [l2, 2], [l3, 3]].forEach(([e, k]) => e.style.visibility = fi >= k ? '' : 'hidden');
      const a = fi >= 1 ? X.Po : 0, b = fi >= 2 ? X.Pe : 0, lo = Math.min(a, b); po.setAttribute('x', x(lo)); po.setAttribute('width', x(a) - x(lo)); po.setAttribute('fill', a < b ? C.bad : C.good); pe.setAttribute('width', x(b) - 14); const cl = (u, w) => Math.max(14 + w, Math.min(446 - w, u));
      pot.textContent = fi >= 1 ? `Po ${X.Po.toFixed(3)}` : ''; pot.setAttribute('x', Math.min(330, cl(x(a), 34))); pet.textContent = fi >= 2 ? `碰巧 ${X.Pe.toFixed(3)}` : ''; pet.setAttribute('x', cl(x(b), 60));
      br.setAttribute('d', fi === 3 ? `M${x(X.Pe)},94 v5 H446 v-5` : ''); brt.textContent = fi === 3 ? `這一段才算數：做到 ${X.k.toFixed(3)}` : ''; brt.setAttribute('x', Math.min(350, (x(X.Pe) + 446) / 2));
      const end = fi === 3; k1.set(end ? X.k.toFixed(3) : '—', end ? (X.k > .6 ? 'good' : 'bad') : ''); k2.set(end ? X.lv : '—'); nd.setAttribute('d', end ? `M${gx(Math.max(0, X.k))},11 l-6,-9 h12 z` : ''); msg.style.visibility = end ? 'visible' : 'hidden';
    }
    build();
    const p = player({ count: () => 4, get: () => fi, set: i => { fi = i; show(900); }, ms: () => 3300 }), again = () => { p.stop(); build(); show(700); p.sync(); [calc, msg].forEach(e => e._refit()); }, ex = (t, v) => h('button', { class: 'btn sm', onclick: () => { v.forEach((u, i) => { V[i] = u; inp[i].value = u; }); again(); } }, t);
    $('#w-kappa').prepend(row(ex('講義例子', [35, 10, 5, 50]), ex('兩人各自隨機標', [18, 27, 22, 33]), ex('陽性很少時', [8, 4, 6, 82])), row(lbl('自己填：'), ...['都說是', 'A 是 B 否', 'A 否 B 是', '都說否'].map((t, i) => h('label', { class: 'ctl' }, t, inp[i]))), p.el,
      h('div', { class: 'grid2 stage' }, box, h('div', null, calc, b2, l0, h('div', { class: 'kpi' }, k1.box, k2.box), gb)), msg);
    $('#w-kappa').append(h('div', { class: 'concept' }, h('div', null, h('b', null, '① 先寫標註手冊'), '定義、正例、反例、邊界案例怎麼辦'), h('div', null, h('b', null, '② 兩人先標 50–100 筆算 κ'), '低於 0.6 先停下來修手冊'), h('div', null, h('b', null, '③ 不一致找第三人仲裁'), '結果回饋進手冊；爭議清單最有研究價值'), h('div', null, h('b', null, '④ 記錄誰標、何時標'), '疲勞影響品質：每 50 筆一批、中間休息')));
    show(0); steady(calc, () => TX.map(f => f())); steady(msg, () => [document.createTextNode(msg.textContent)]); autoplay(box, p);
  })();

  // ================= 06 NMF：主題怎麼一輪一輪浮出來 =================
  (function () {
    const TOP = { 疼痛管理: '疼痛 止痛 不適 部位 加劇 止痛藥 評分 夜間'.split(' '), 飲食衛教: '飲食 鹽分 血壓 控制 蔬果 少油 體重 菜單'.split(' '), 照顧者支持: '家屬 照顧 負擔 喘息 服務 長照 申請 壓力'.split(' '), 傷口照護: '傷口 換藥 引流 癒合 感染 滲液 敷料 紅腫'.split(' ') };
    const TN = Object.keys(TOP), GEN = '病人 護理 衛教 說明 詢問'.split(' '), STOPW = '的 了 是 有 在 和 也'.split(' ');
    const r = rng(1111), RAW = Array.from({ length: 80 }, (_, i) => { const t = TN[i % 4], t2 = r() < .2 ? TN[(i + 1 + Math.floor(r() * 3)) % 4] : null, d = []; for (let k = 0; k < 6; k++) d.push(TOP[t][Math.floor(r() * 8)]); if (t2) for (let k = 0; k < 2; k++) d.push(TOP[t2][Math.floor(r() * 8)]); for (let k = 0; k < 2; k++) d.push(GEN[Math.floor(r() * 5)]); for (let k = 0; k < 4; k++) d.push(STOPW[Math.floor(r() * 7)]); return { d: d.sort(() => r() - .5), t }; });
    const IT = [0, 1, 2, 3, 5, 8, 12, 20, 40, 100, 250]; let K = 4, rmStop = true, useTfidf = true, seed = 1, fi = IT.length - 1, R, cards; const names = {};
    const W = 860, H = 232, box = h('div', { class: 'm6x-w' }), sv = svgBox(box, W, H), gb = s('g', null, sv), cr = crowd(s('g', null, sv), 80, 6.6), lg = s('g', null, sv);
    TN.forEach((t, i) => { s('circle', { cx: 20 + i * 122, cy: 221, r: 6, fill: COL[i] }, lg); T(lg, 31 + i * 122, 226, t, { f: 13, c: '#4a5b75' }); }); T(lg, 846, 226, '顏色＝當初產生它的真實主題（實務上看不到）', { a: 'end', f: 13, c: '#4a5b75' });
    const calc = h('div', { class: 'mv-calc' }), g = h('div', { class: 'grid2' }), msg = h('div', { class: 'note', style: f14 }), tail = h('p', { class: 'ai' });
    function nmf(V, K, it = 250) { const snap = [], n = V.length, m = V[0].length, rr = rng(seed * 13); let W = Array.from({ length: n }, () => Array.from({ length: K }, () => rr() + .1)), H = Array.from({ length: K }, () => Array.from({ length: m }, () => rr() + .1)), e = 1e-9; snap.push({ W, H });
      for (let t = 0; t < it; t++) { const WtV = Array.from({ length: K }, (_, a) => Array.from({ length: m }, (_, j) => { let s = 0; for (let i = 0; i < n; i++) s += W[i][a] * V[i][j]; return s; })), WtW = Array.from({ length: K }, (_, a) => Array.from({ length: K }, (_, b) => { let s = 0; for (let i = 0; i < n; i++) s += W[i][a] * W[i][b]; return s; }));
        H = H.map((rw, a) => rw.map((v, j) => { let d = 0; for (let b = 0; b < K; b++) d += WtW[a][b] * H[b][j]; return v * WtV[a][j] / (d + e); }));
        const VHt = Array.from({ length: n }, (_, i) => Array.from({ length: K }, (_, a) => { let s = 0; for (let j = 0; j < m; j++) s += V[i][j] * H[a][j]; return s; })), HHt = Array.from({ length: K }, (_, a) => Array.from({ length: K }, (_, b) => { let s = 0; for (let j = 0; j < m; j++) s += H[a][j] * H[b][j]; return s; }));
        W = W.map((rw, i) => rw.map((v, a) => { let d = 0; for (let b = 0; b < K; b++) d += W[i][b] * HHt[b][a]; return v * VHt[i][a] / (d + e); })); if (IT.includes(t + 1)) snap.push({ W, H }); } return snap; }
    function build() {
      const docs = RAW.map(o => o.d.filter(t => !rmStop || !STOPW.includes(t))), Q = tfidf(docs), V = useTfidf ? Q.M : docs.map(d => Q.V.map(t => d.filter(x => x === t).length));
      R = nmf(V, K).map(z => { const tops = z.H.map(hw => hw.map((v, j) => [Q.V[j], v]).sort((a, b) => b[1] - a[1]).slice(0, 6)), asg = z.W.map(w => w.indexOf(Math.max(...w))); let q = 0; for (let k = 0; k < K; k++) { const c = {}; RAW.forEach((o, i) => { if (asg[i] === k) c[o.t] = (c[o.t] || 0) + 1; }); q += Math.max(0, ...Object.values(c)); } return { tops, asg, purity: q / RAW.length }; });
      const L = R[R.length - 1]; gb.innerHTML = ''; const w = (W - 16 - (K - 1) * 10) / K; for (let k = 0; k < K; k++) { s('rect', { x: 8 + k * (w + 10), y: 6, width: w, height: 198, rx: 10, fill: '#f7faff', stroke: '#dce3ed' }, gb); T(gb, 20 + k * (w + 10), 28, `主題 ${k + 1}`, { w: 700, f: 15 }); }
      g.innerHTML = ''; cards = L.tops.map((_, k) => { const key = `${K}-${rmStop}-${useTfidf}-${k}`, inp = h('input', { type: 'text', value: names[key] || '', placeholder: '替這個主題命名', style: { width: '150px' } }); inp.oninput = () => names[key] = inp.value; const b = h('b'), ws = h('div', { style: { minHeight: '36px' } }), bad = h('div', { style: { fontSize: '13px', color: 'var(--bad)', minHeight: '26px' } }); g.append(h('div', { style: { border: '1px solid var(--line)', borderLeft: `4px solid ${INK}`, borderRadius: '8px', padding: '8px 10px', background: '#fff' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, b, inp), ws, bad)); return { b, ws, bad }; });
      msg.className = 'note ' + (!rmStop ? 'bad' : K !== 4 ? 'warn' : ''); msg.textContent = !rmStop ? '停用詞沒去乾淨：主題裡塞滿「的、了、是」，每個主題都差不多。主題亂的時候，先回頭檢查前處理。' : K < 4 ? `主題數 ${K}：有些主題被併在一起了（看一個主題裡是否混了兩種東西）。` : K > 4 ? `主題數 ${K}：有主題被硬拆開，或出現由通用詞組成、說不出名字的主題。跟 M3 的 K 一樣沒有標準答案——跑 3～10 個，人工看哪一組最說得通。` : `主題數 4：看第一個主題的詞「${L.tops[0].slice(0, 4).map(t => t[0]).join('、')}」——演算法只給你一組詞，名字要由懂內容的人取。`;
      tail.textContent = `這份虛構語料其實由 4 個主題產生；目前分群與真實主題的一致度 ${Math.round(L.purity * 100)}%（真實情況下你不會知道這個數字）。主題是統計模式，不是客觀事實：換主題數、換演算法結果就會變——當成探索的起點，不是結論。`; fi = IT.length - 1;
    }
    const text = i => { const q = R[i], mv = i ? q.asg.filter((a, j) => a !== R[i - 1].asg[j]).length : 0; return [ln(h('b', null, i === 0 ? '起點：全部用亂數' : i === IT.length - 1 ? `第 ${IT[i]} 輪：停止` : `第 ${IT[i]} 輪`)), ln(i === 0 ? '每篇的主題、每個主題的代表詞，都是隨便給的。' : mv ? `和前一格比，有 ${mv} 篇換了主題。` : '和前一格比，沒有人換主題。'), ln('兩件事輪流做：用目前的分法修正代表詞，再用代表詞重新分文件。')]; };
    function show(dur) {
      const q = R[fi], w = (W - 16 - (K - 1) * 10) / K, cnt = Array(K).fill(0), mx = Math.max(...Array.from({ length: K }, (_, k) => q.asg.filter(a => a === k).length)), st = Math.min(20, Math.sqrt((w - 24) * 158 / mx) * .93), cols = Math.max(1, Math.floor((w - 20) / st));
      const ord = RAW.map((_, i) => i).sort((a, b) => TN.indexOf(RAW[a].t) - TN.indexOf(RAW[b].t) || a - b), pos = {}; ord.forEach(i => { const k = q.asg[i], n = cnt[k]++; pos[i] = [18 + st / 2 + k * (w + 10) + (n % cols) * st, 42 + st / 2 + Math.floor(n / cols) * st]; });
      cr.move(i => [...pos[i], COL[TN.indexOf(RAW[i].t)], Math.min(7, st * .38)], dur);
      cards.forEach((c, k) => { c.b.textContent = `主題 ${k + 1}（${q.asg.filter(a => a === k).length} 篇）`; c.ws.innerHTML = ''; c.ws.append(...q.tops[k].map(([t]) => { const i = TN.findIndex(n => TOP[n].includes(t)); return tok(t, { bg: STOPW.includes(t) || GEN.includes(t) ? '#eceff4' : COL[i] + '22', c: STOPW.includes(t) ? 'var(--muted)' : undefined }); })); c.bad.textContent = q.tops[k].filter(([t]) => STOPW.includes(t) || GEN.includes(t)).length >= 3 ? '多半是停用詞或通用詞——說不出這是什麼主題' : ''; });
      calc.innerHTML = ''; calc.append(...text(fi)); const end = fi === IT.length - 1; msg.style.visibility = tail.style.visibility = end ? 'visible' : 'hidden';
    }
    build();
    const p = player({ count: () => IT.length, get: () => fi, set: i => { fi = i; show(750); }, ms: i => i ? 1300 : 2200 }), again = () => { p.stop(); build(); show(600); p.sync(); [calc, msg].forEach(e => e._refit()); };
    $('#w-nmf').prepend(row(slider('主題數 K', 2, 6, 1, () => K, v => K = v, again), check('去停用詞', () => rmStop, v => rmStop = v, again), check('輸入用 TF-IDF（NMF 建議）', () => useTfidf, v => useTfidf = v, again), h('button', { class: 'btn sm', onclick: () => { seed++; again(); } }, '換起始值重跑')), p.el, calc, h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginBottom: '4px' } }, '一點＝一篇諮詢，共 80 篇。例：', RAW.slice(0, 2).map(o => h('span', { class: 'mono', style: { marginRight: '12px' } }, '「' + o.d.join(' ') + '」'))), box, g, msg, tail);
    $('#w-nmf').append(tbl(['演算法', '適合', '特點', '注意'], [['NMF 非負矩陣分解', '幾百到幾萬篇', '代表詞容易看懂；可用詞頻或 TF-IDF', '主題數要自己定；起始值不同，結果可能不同'], ['LDA', '較長的文章', '每篇可以屬於多個主題，算得出比例', '輸入用詞頻，不用 TF-IDF；短句效果較差'], ['BERTopic', '短句、換句話說很多', '用嵌入向量，能處理意思相近的說法', '要載入語言模型；離群的句子歸到 −1 類']]), nt('三個常見誤用：① 資料量太小就跑（少於 200 篇多半是雜訊；50 份開放題直接人工讀完）② 沒做好前處理就跑 ③ 把主題當成客觀事實。', 'warn'));
    show(0); steady(calc, () => IT.map((_, i) => text(i))); steady(msg, () => [document.createTextNode(msg.textContent)]);
  })();

  Motion.init({ skip: ['p19', 'p20'] });
})();
