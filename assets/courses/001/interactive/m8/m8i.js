/* M8 逐步動畫（2026-12-28）：w-chunk、w-topk、w-agentic、w-flow、w-loop
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, C, rng, seg, slider, check, svgBox } = U, { tween, lerp, player, autoplay } = Motion, { row, lbl, nt, ttl, tok, box, kpi, fmt } = window.M8;
  const INK = '#14274a', LITE = '#cfd9e6', OR = '#e08a2c';
  document.head.append(h('style', null, `
.m8x-w{overflow-x:auto}.m8x-w svg.chart{display:block}
.m8x-doc{font-size:14.5px;line-height:2;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:#fff}
.m8x-doc span{transition:background .4s;border-radius:3px;padding:2px 0}.m8x-doc.cut span.o{background:#e7eff9}.m8x-doc.cut span.e{background:#f3f7fd}
.m8x-doc i{font-style:normal;color:${C.bad};font-size:12px;opacity:0;transition:opacity .4s;margin:0 1px}.m8x-doc.cut i{opacity:1}
.m8x-doc mark,.m8x-cs mark{border-radius:3px;padding:0 1px}
.m8x-cs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.m8x-c{min-width:128px;border:2px solid #dce5f1;background:#fff;border-radius:9px;padding:6px 9px;font-size:13.5px;line-height:1.55;transition:opacity .35s,transform .35s,border-color .35s,background .35s}
.m8x-c .hd{font-family:var(--mono);font-size:12px;color:var(--muted)}.m8x-c .sc{transition:opacity .35s}.m8x-c .br{height:6px;border-radius:3px;background:#eaf0f8;margin:3px 0;overflow:hidden}.m8x-c .br b{display:block;height:100%;border-radius:3px;background:#8fb0db;width:0;transition:width .6s,background .3s}
.m8x-0 .m8x-c{opacity:0;transform:translateY(-14px)}.m8x-0 .sc,.m8x-1 .sc{opacity:0}
.m8x-3 .m8x-c{opacity:.5}.m8x-3 .m8x-c.best{opacity:1;border-color:${OR};background:#fff7ec}.m8x-3 .m8x-c.best .br b{background:${OR}}
.m8x-hide{visibility:hidden}
.m8x-tr{display:grid;gap:5px}.m8x-tr>div{display:flex;gap:8px;align-items:flex-start;border-left:4px solid;border-radius:7px;padding:6px 9px;font-size:14px;transition:opacity .3s,box-shadow .3s}.m8x-tr b{min-width:92px}.m8x-tr span{overflow-wrap:anywhere;min-width:0}
.m8x-tr .off,.m8x-r .off{opacity:0}.m8x-tr .now,.m8x-r .now{box-shadow:0 0 0 2px ${OR}}
.m8x-r{display:grid;gap:7px}.m8x-r>div{border:1px solid var(--line);border-radius:10px;padding:8px 11px;font-size:14px;line-height:1.6;transition:opacity .3s,box-shadow .3s}.m8x-r p{margin:0;transition:opacity .3s}.m8x-r p.off{opacity:0}
.m8x-ans{transition:opacity .4s}.m8x-ans.off{opacity:0}
@media(max-width:700px){.m8x-w svg.big{min-width:620px}.m8x-tr>div{flex-direction:column;gap:0}}`));
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, opacity: o.op ?? null, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || INK}${o.halo ? ';paint-order:stroke;stroke:#fff;stroke-width:4px' : ''}` }, g);
  const ln = (...a) => h('div', null, ...a), m = t => h('span', { class: 'm' }, t), B = t => h('b', null, t);
  /* 預留最高的高度，播放時版面不跳動 */
  function steady(el, variants) {
    let w = 0; const go = () => { if (!el.offsetWidth || el.offsetWidth === w) return; w = el.offsetWidth; const c = el.cloneNode(false); c.style.cssText += ';position:absolute;visibility:hidden;min-height:0;width:' + w + 'px'; el.parentNode.append(c); let mx = 0; variants().forEach(v => { c.innerHTML = ''; c.append(...[].concat(v)); mx = Math.max(mx, c.offsetHeight); }); c.remove(); el.style.minHeight = mx + 'px'; };
    if ('ResizeObserver' in window) new ResizeObserver(go).observe(el); el._refit = () => { w = 0; go(); };
  }
  const put = (el, v) => { el.innerHTML = ''; el.append(...[].concat(v)); };
  const mix = (a, b, p) => { const f = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), u = f(a), v = f(b); return `rgb(${u.map((q, i) => Math.round(lerp(q, v[i], p))).join()})`; };

  // ================= 05 切塊 =================
  (function () {
    const DOC = '第三章 給付基準。一、照顧及專業服務依長照需要等級（CMS）核定每月給付額度。CMS 第 2 級每月給付額度為 10,020 元。CMS 第 3 級每月給付額度為 15,460 元。CMS 第 4 級每月給付額度為 18,580 元，自付額依身分別分為一般戶 16%、第 2 類 5%、第 1 類 0%。CMS 第 5 級每月給付額度為 24,100 元。CMS 第 6 級每月給付額度為 28,070 元。CMS 第 7 級每月給付額度為 32,090 元。CMS 第 8 級每月給付額度為 36,180 元。二、交通接送、輔具及居家無障礙環境改善、喘息服務另有額度，不與上述額度合併計算。三、申請流程：向各縣市照管中心申請，由照管專員到宅評估後核定。';
    const P = { size: 20, ov: 0, sep: false }, TERMS = [['第 4 級', 3], ['CMS', 1], ['每月', 1], ['給付額度', 1]]; let fi = 3, D;
    const ctl = h('div'), calc = h('div', { class: 'mv-calc' }), doc = h('div', { class: 'm8x-doc' }), cards = h('div', { class: 'm8x-cs' }), foot = h('div'), stage = h('div', null, doc, cards);
    const mark = t => t.replace(/(CMS 第 4 級|第 4 級)/g, '<mark style="background:#ffe08a">$1</mark>').replace(/18,580/g, '<mark style="background:#bfe3d2">18,580</mark>');
    function chunks() {
      const size = P.size, ov = Math.round(size * P.ov / 100), C = [];
      if (P.sep) { const sent = DOC.split(/(?<=。)/); let cur = '', st = 0, pos = 0; sent.forEach(x => { if (cur && cur.length + x.length > size) { C.push([st, cur]); const keep = ov ? cur.slice(-ov) : ''; st = pos - keep.length; cur = keep; } cur += x; pos += x.length; }); if (cur) C.push([st, cur]); return C; }
      for (let i = 0; i < DOC.length; i += Math.max(1, size - ov)) { C.push([i, DOC.slice(i, i + size)]); if (i + size >= DOC.length) break; } return C;
    }
    const text = i => i === 0 ? [ln(B('一份文件')), ln('要回答問題，需要兩樣東西：黃底的「第 4 級」和綠底的「18,580」。它們在原文裡是同一句話。')]
      : i === 1 ? [ln(B(`① 切塊：切成 ${D.C.length} 段`)), ln(P.sep ? '只在句號切，一句話不會斷成兩半。' : `每 ${P.size * 10} 字一刀，不管句子有沒有講完。`, P.ov ? `前後兩段重疊 ${P.ov}%。` : '')]
        : i === 2 ? [ln(B('② 拿問題去比每一段')), ln('出現「第 4 級」加最多分，「CMS」「每月」「給付額度」各加一點；段落越長，分數打折越多。')]
          : [ln(B(`③ 召回第 1 名：第 ${D.best + 1} 段，相關 ${D.sc[D.best].toFixed(2)}`)), ln(`這一段${D.bt.includes('第 4 級') ? '有' : '沒有'}等級、${D.bt.includes('18,580') ? '有' : '沒有'}金額。`, D.full ? 'LLM 看得到完整答案。' : 'LLM 只看得到這一段，答不出正確金額。')];
    function calcu() {
      const C = chunks(), sc = C.map(([, t]) => { let r = 0; TERMS.forEach(([w, k]) => { if (t.includes(w)) r += k; }); return r / (1 + t.length / 90); }), best = sc.indexOf(Math.max(...sc)), bt = C[best][1];
      D = { C, sc, best, bt, full: bt.includes('第 4 級') && bt.includes('18,580'), split: !C.some(([, t]) => t.includes('第 4 級每月給付額度為 18,580')), noise: 1 - 25 / bt.length };
      // 原文：標出每一刀的位置
      const cut = new Set(C.map(c => c[0])), hl = []; [/CMS 第 4 級/g, /18,580/g].forEach((re, j) => { let q; while ((q = re.exec(DOC))) for (let x = 0; x < q[0].length; x++) hl[q.index + x] = j ? '#bfe3d2' : '#ffe08a'; });
      doc.innerHTML = ''; let n = -1, sp = null; for (let i = 0; i < DOC.length; i++) { if (cut.has(i)) { n++; if (i) doc.append(h('i', { 'aria-hidden': 'true' }, '✂')); sp = h('span', { class: n % 2 ? 'o' : 'e' }); doc.append(sp); } if (hl[i]) { let j = i; while (hl[j] === hl[i] && (j === i || !cut.has(j))) j++; sp.append(h('mark', { style: { background: hl[i] } }, DOC.slice(i, j))); i = j - 1; } else sp.append(DOC[i]); }
      const mx = Math.max(...sc) || 1; cards.innerHTML = '';
      C.forEach(([, t], i) => { const has4 = t.includes('第 4 級'), hasA = t.includes('18,580'), bar = h('b'); bar.dataset.w = sc[i] / mx * 100;
        cards.append(h('div', { class: 'm8x-c' + (i === best ? ' best' : ''), style: { flex: `1 1 ${Math.min(100, 12 + t.length * 1.4)}%`, transitionDelay: Math.min(500, i * 35) + 'ms' } }, h('div', { class: 'hd' }, `#${i + 1}・${t.length * 10} 字`, h('span', { class: 'sc' }, `・相關 ${sc[i].toFixed(2)}${i === best ? '・★ 召回第 1' : ''}${has4 && !hasA ? '・缺金額' : ''}${hasA && !has4 ? '・缺等級' : ''}`)), h('div', { class: 'br' }, bar), h('div', { html: mark(t) }))); });
      const { full, split, noise } = D;
      put(foot, [kpi(['切出段數', C.length], ['召回第 1 段', full ? '等級＋金額都在' : '不完整', full ? 'good' : 'bad'], ['召回段的雜訊', Math.max(0, Math.round(noise * 100)) + '%', noise > .7 ? 'bad' : ''], ['召回段 tokens（約）', fmt(bt.length * 10 * 1.1)]),
        nt(!full ? (split ? '「第 4 級」和「18,580 元」沒有完整留在同一段：問「第 4 級給付多少」，召回的那一段缺了完整金額，答不出來。試著改用分隔符切塊，或加大重疊。' : '金額所在的那段沒有排到第 1：句子被切在中間，含「第 4 級」的那段反而沒有金額。') : noise > .7 ? '答案有召回，但整段幾乎都是無關內容：Prompt 被雜訊塞滿、成本高，多段候選長得都很像，召回精準度下降。' : '等級和金額在同一塊，雜訊也少。條列式規定可以從 600 字、重疊 15%（90 字）、依句號切開始，再用召回測試確認。', !full ? 'bad' : noise > .7 ? 'warn' : '')]);
    }
    function show() { stage.className = 'm8x-' + fi; doc.classList.toggle('cut', fi > 0); cards.querySelectorAll('.br b').forEach(b => b.style.width = fi >= 2 ? b.dataset.w + '%' : '0'); foot.className = fi < 3 ? 'm8x-hide' : ''; put(calc, text(fi)); }
    const p = player({ count: () => 4, get: () => fi, set: i => { fi = i; show(); }, ms: () => 2400 });
    const re = () => { p.stop(); ctl.querySelectorAll('button[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === P.size)); calcu(); fi = 3; if (calc._refit) calc._refit(); show(); p.sync(); };
    function build() { put(ctl, [row(lbl('講義三種切法：'), ...[[20, '200 字'], [60, '600 字'], [150, '1500 字']].map(([v, t]) => h('button', { 'data-v': v, class: 'btn sm' + (P.size === v ? ' on' : ''), onclick: () => { P.size = v; build(); re(); } }, t)), slider('切塊大小（縮 1:10）', 12, 160, 2, () => P.size, v => P.size = v, re, v => v * 10 + ' 字')), row(slider('重疊 Overlap', 0, 30, 1, () => P.ov, v => P.ov = v, re, v => v + '%'), check('依句號「。」分隔再合併（分隔符切塊）', () => P.sep, v => P.sep = v, re))]); }
    calcu(); steady(calc, () => [0, 1, 2, 3].map(text)); build(); $('#w-chunk').append(ctl, p.el, calc, stage, foot); show(); autoplay(doc, p);
  })();

  // ================= 05 Top-K、閾值、Rerank =================
  (function () {
    const SETS = { a: { sim: [.82, .78, .74, .71, .69, .66, .63, .61, .58, .55, .52, .49, .46, .44, .41, .38, .35, .31, .27, .22],
      lab: ['CMS 量表：第 4 級評估項目', '第 3 級每月給付額度', '第 5 級每月給付額度', '給付額度總說明', '自負額比例總表', '第 4 級個案服務範例', '喘息服務額度', '照管中心申請流程', '★ 第 4 級每月給付額度 18,580 元', '交通接送額度', '輔具及無障礙額度', '★ 第 4 級自負額（一般戶 16%）', '長照 2.0 舊制說明', '中低收入戶資格', '居家護理說明', '失智症照護說明', '專業服務項目', '住宿式機構補助', '家庭照顧者支持', '其他縣市補助'],
      rr: [.41, .52, .48, .66, .55, .45, .2, .25, .93, .18, .22, .84, .3, .28, .15, .12, .35, .14, .1, .16], ex: [0, 5, 8, 11] },
    b: { sim: [.82, .76, .71, .66, .58, .52, .47, .41, .36, .30], lab: ['CMS 量表：第 4 級評估項目', '★ 第 4 級每月給付額度 18,580 元', '給付額度總說明', '★ 第 4 級自負額（一般戶 16%）', '第 5 級每月給付額度', '喘息服務額度', '照管中心申請流程', '交通接送額度', '輔具及無障礙額度', '住宿式機構補助'], rr: [.45, .93, .66, .84, .48, .2, .25, .18, .22, .14], ex: [0, 1, 3] } };
    let ds = 'a', fi = 0, F = [], D, an = null, bars = [], cur = [];
    const P = { k: 5, th: .5, rr: false, hy: false }, W = 780, H = 312, L = 40, base = H - 56, y = v => base - v * 226, ctl = h('div'), wrap = h('div', { class: 'm8x-w' }), sv = svgBox(wrap, W, H); sv.classList.add('big');
    const calc = h('div', { class: 'mv-calc' }), k = h('div'), chips = h('div', { style: { margin: '8px 0' } }), msg = h('div');
    [0, .2, .4, .6, .8, 1].forEach(t => { s('line', { x1: L, x2: W - 10, y1: y(t), y2: y(t), class: 'grid' }, sv); T(sv, L - 6, y(t) + 4, t.toFixed(1), { a: 'end', f: 12.5, c: '#4a5b75' }); });
    const zone = s('rect', { y: y(1) - 4, height: base - y(1) + 26, rx: 8, fill: '#eaf2fc', stroke: C.blue, 'stroke-dasharray': '6 4', opacity: 0 }, sv), zt = T(sv, 0, y(1) - 10, '', { f: 13.5, w: 700, c: C.blue, op: 0 }), gb = s('g', null, sv);
    const tl = s('line', { x1: L, x2: W - 10, stroke: C.bad, 'stroke-dasharray': '6 4', 'stroke-width': 2, opacity: 0 }, sv), tt = T(sv, W - 12, 0, '', { a: 'end', f: 13.5, w: 700, c: C.bad, op: 0, halo: 1 }), cap = T(sv, L, H - 8, '', { f: 13, c: '#4a5b75' });
    const legend = h('div', { class: 'legend' }, [['進 Prompt', C.blue], ['過閾值、被 Top-K 擋掉', '#e0a34a'], ['低於閾值不召回', LITE]].map(([t, c]) => h('span', null, h('i', { style: { background: c } }), t)));
    function calcu(remake) {
      const S = SETS[ds], N = S.sim.length, sim = S.sim.map((v, i) => +(Math.min(.99, v + (P.hy && S.ex.includes(i) ? .2 : 0))).toFixed(2));
      const pass = sim.map((v, i) => i).filter(i => sim[i] >= P.th), order = P.rr ? pass.slice(0, 20).sort((a, b) => S.rr[b] - S.rr[a]) : pass.slice().sort((a, b) => sim[b] - sim[a]), inP = new Set(order.slice(0, P.k));
      D = { S, N, sim, pass, order, inP, got: [...inP].filter(i => S.lab[i][0] === '★').length };
      F = ['sim']; if (P.hy) F.push('hy'); F.push('th'); if (P.rr) F.push('rr'); F.push('k');
      if (remake) { gb.innerHTML = ''; const bw = (W - L - 10) / N; bars = S.sim.map((v, i) => { const g = s('g', null, gb), star = S.lab[i][0] === '★'; s('title', { text: `${i + 1}. ${S.lab[i]}` }, g); return { r: s('rect', { x: 3, width: bw - 6, rx: 3 }, g), n: T(g, bw / 2, base + 17, i + 1, { a: 'middle', f: 13, w: star ? 700 : 400, c: star ? C.bad : '#4a5b75' }), st: star ? T(g, bw / 2, 0, '★', { a: 'middle', f: 17, c: C.bad }) : null, g }; }); cur = S.sim.map((v, i) => [i, v, '#9db9de']); }
      const { got } = D, noise = inP.size - got, LAB = S.lab;
      put(k, kpi(['進 Prompt 段數', inP.size], ['含答案的段落 ★', `${got} / 2`, got === 2 ? 'good' : got ? '' : 'bad'], ['雜訊段落', noise, noise > 5 ? 'bad' : ''], ['context tokens（約）', fmt(inP.size * 290)]));
      put(chips, order.slice(0, P.k).map(i => tok(`${i + 1}. ${LAB[i]}`, { bg: LAB[i][0] === '★' ? 'var(--good-soft)' : '#edf2f9' })));
      put(msg, nt(inP.size === 0 ? '閾值設太高：一段都沒召回，系統只能回「查無資料」。' : got === 0 ? (pass.some(i => LAB[i][0] === '★') ? (ds === 'a' && P.k === 5 && P.th === .5 && !P.rr && !P.hy ? '兩段答案都被擋在外面：一段在第 9 名（輸在名次），一段在第 12 名、0.49 分（輸在分數）。按「套用：閾值 .3＋Rerank＋取 5」，看它們變成第 1、第 2 名。' : '含答案的段落過了閾值，但名次在 Top-K 之外。不要急著把 Top-K 開到 20；先看切塊，再考慮 Rerank 或混合檢索。') : '正確段落連閾值都沒過：閾值太高，或檢索模式抓不到精確詞彙。') : noise > 6 ? 'Top-K 開太大：無關段落太多，答案反而變差，費用也變高。' : got === 2 ? '兩段答案都進了提示詞，雜訊也不多。要進提示詞，必須同時過閾值、又排進前 K 名。' : (ds === 'b' && P.k === 3 ? 'Top-K = 3 拿到 #1–#3，含答案的 #4 被切掉。改成 5，兩段答案都在（講義第 42 頁）。' : '只拿到一段答案，再調調看。'), got === 2 && noise <= 6 ? '' : 'warn'));
    }
    const star = f => D.S.lab.map((_, i) => i).filter(i => D.S.lab[i][0] === '★' && f(i)).map(i => `第 ${i + 1} 段`).join('、') || '沒有';
    const text = f => f === 'sim' ? [ln(B(`① 向量檢索：${D.N} 段依相似度排好`)), ln('★ 是含答案的段落。分數高只代表「意思像」，不代表「有答案」。')]
      : f === 'hy' ? [ln(B('＋ 混合檢索：全文比對「第 4 級」')), ln(`字面對得上的 ${D.S.ex.length} 段各加 0.2 分，重新排名。`)]
        : f === 'th' ? [ln(B(`② 先過閾值 ${P.th.toFixed(2)}`)), ln(`過關 ${D.pass.length} 段，淘汰 ${D.N - D.pass.length} 段。過關的 ★：${star(i => D.pass.includes(i))}。`)]
          : f === 'rr' ? [ln(B('③ Rerank：把過關的段落重新讀一次、重新給分')), ln('長條換成重排分數，由高到低重新站位。沒過閾值的退到最右邊。')]
            : [ln(B(`${P.rr ? '④' : '③'} 取前 ${P.k} 名`)), ln(`進提示詞 ${D.inP.size} 段，其中 ★ ${D.got} 段。`, D.got < 2 ? 'LLM 看不到沒進來的段落。' : '')];
    function show(anim) {
      if (an) an.stop(); const f = F[fi], { sim, S, N, pass, order, inP } = D, bw = (W - L - 10) / N, ok = i => pass.includes(i), byS = sim.map((_, i) => i).sort((a, b) => sim[b] - sim[a] || a - b), late = f === 'rr' || f === 'k', rk = P.rr && late ? [...order, ...byS.filter(i => !ok(i))] : P.hy && f !== 'sim' ? byS : sim.map((_, i) => i);
      const to = sim.map((v, i) => [rk.indexOf(i), P.rr && late && ok(i) ? S.rr[i] : f === 'sim' ? S.sim[i] : v, f === 'sim' || f === 'hy' ? (f === 'hy' && S.ex.includes(i) ? '#5d8fd0' : '#9db9de') : !ok(i) ? LITE : f === 'k' ? (inP.has(i) ? C.blue : '#e0a34a') : '#5d8fd0']), from = cur.map(q => q.slice()); cur = to.map(q => q.slice());
      const thO = f === 'th' ? 1 : f === 'k' && !P.rr ? 1 : 0, zO = f === 'k' && inP.size ? 1 : 0, t0 = +tl.getAttribute('opacity'), z0 = +zone.getAttribute('opacity');
      tl.setAttribute('y1', y(P.th)); tl.setAttribute('y2', y(P.th)); tt.setAttribute('y', y(P.th) - 7); tt.textContent = `閾值 ${P.th.toFixed(2)}`; if (zO) { zone.setAttribute('x', L); zone.setAttribute('width', bw * inP.size); zt.setAttribute('x', inP.size > 2 || inP.size * bw > 90 ? L + 6 : L + bw * inP.size + 6); zt.textContent = `前 ${inP.size} 名`; }
      cap.textContent = P.rr && late ? '依 Rerank 分數排名（沒過閾值的放最右邊）；數字＝段落編號' : P.hy && f !== 'sim' ? '依加分後的相似度排名；數字＝段落編號' : '依向量相似度由高到低排名；數字＝段落編號';
      an = tween(anim ? (f === 'rr' || f === 'hy' ? 1200 : 600) : 0, p => { bars.forEach((b, i) => { const x = L + lerp(from[i][0], to[i][0], p) * bw, v = lerp(from[i][1], to[i][1], p); b.g.setAttribute('transform', `translate(${x.toFixed(1)} 0)`); b.r.setAttribute('y', y(v)); b.r.setAttribute('height', base - y(v)); b.r.setAttribute('fill', p >= 1 || from[i][2] === to[i][2] ? to[i][2] : mix(from[i][2], to[i][2], p)); if (b.st) b.st.setAttribute('y', y(v) - 5); }); const o = lerp(t0, thO, p); tl.setAttribute('opacity', o); tt.setAttribute('opacity', o); const z = lerp(z0, zO, p); zone.setAttribute('opacity', z); zt.setAttribute('opacity', z); });
      const e = f !== 'k'; [k, chips, msg, legend].forEach(q => q.classList.toggle('m8x-hide', e)); put(calc, text(f)); }
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: i => F[i] === 'rr' ? 2800 : 2200 });
    const re = remake => { p.stop(); calcu(remake === true); fi = F.length - 1; if (calc._refit) calc._refit(); show(true); p.sync(); };
    function build() { put(ctl, [row(seg([['a', '講義第 41 頁：20 段'], ['b', '講義第 42 頁：10 段']], () => ds, v => { ds = v; Object.assign(P, { k: v === 'b' ? 3 : 5, th: .5, rr: false, hy: false }); build(); }, () => re(true))), row(slider('Top-K', 1, 20, 1, () => P.k, v => P.k = v, re), slider('相似度閾值', 0, .9, .05, () => P.th, v => P.th = +v.toFixed(2), re, v => (+v).toFixed(2))), row(check('Rerank（先召回 20，重排後取前 K）', () => P.rr, v => P.rr = v, re), check('混合檢索（全文比對「第 4 級」加分）', () => P.hy, v => P.hy = v, re), h('button', { class: 'btn sm', onclick: () => { Object.assign(P, { k: 5, th: .3, rr: true, hy: false }); build(); re(); p.play(); } }, '套用：閾值 .3＋Rerank＋取 5'), h('button', { class: 'btn sm', onclick: () => { Object.assign(P, { k: 5, th: .5, rr: false, hy: false }); build(); re(); } }, '重設'))]); }
    calcu(true); fi = F.length - 1; steady(calc, () => F.map(text)); build(); p.sync(); $('#w-topk').append(ctl, p.el, calc, wrap, legend, k, chips, msg); show(false); autoplay(wrap, p);
  })();

  // ================= 05 Agentic RAG =================
  (function () {
    let mode = 'agentic', maxIt = 3, F = [], fi = 0, D, an = null;
    const R = [{ q: '跌倒 長照服務項目', hits: [['居家無障礙環境改善（扶手、防滑）', .71], ['輔具補助（助行器、便盆椅）', .66]], ev: '有服務項目了，但缺「怎麼申請」——不夠。' }, { q: '長照 申請流程 照管中心', hits: [['照管中心申請流程與到宅評估', .74]], ev: '服務項目＋申請管道都有了——夠了。' }];
    const W = 780, H = 190, x = v => 60 + v * 660, wrap = h('div', { class: 'm8x-w' }), sv = svgBox(wrap, W, H), calc = h('div', { class: 'mv-calc' }), list = h('div', { class: 'm8x-r' }), k = h('div', { style: { marginTop: '10px' } }), msg = h('div'); sv.classList.add('big');
    s('rect', { x: x(.5), y: 58, width: x(1) - x(.5), height: 86, fill: '#e6f3eb', rx: 6 }, sv); s('rect', { x: x(0), y: 58, width: x(.5) - x(0), height: 86, fill: '#f1f4f9', rx: 6 }, sv);
    s('line', { x1: x(0), x2: x(1), y1: 144, y2: 144, class: 'axis' }, sv); [0, .25, .5, .75, 1].forEach(v => T(sv, x(v), 162, v.toFixed(2), { a: 'middle', f: 12.5, c: '#4a5b75' }));
    s('line', { x1: x(.5), x2: x(.5), y1: 52, y2: 148, stroke: C.bad, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, sv); T(sv, x(.5) + 6, 74, '過閾值 0.5 才算找到', { f: 13, w: 700, c: C.good }); T(sv, x(1), 183, '段落和查詢的相似度 →', { a: 'end', f: 13, c: '#4a5b75' });
    const qb = s('rect', { x: 60, y: 6, height: 34, rx: 9, fill: INK }, sv), qt = T(sv, 74, 28, '', { f: 15, w: 700, c: '#fff' }), gd = s('g', null, sv);
    const RAW = '「我媽最近常跌倒，長照可以幫什麼？」', DOTS = [[.38, '最高分 0.38', C.bad, 118, -1]], AD = [[.71, '無障礙改善 0.71', C.good, 128, 0], [.66, '輔具補助 0.66', C.good, 106, 0], [.74, '申請流程 0.74', C.blue, 86, 1]];
    function calcu() {
      put(list, []); D = {};
      if (mode === 'plain') { F = [['ask'], ['find', -1], ['end']];
        list.append(box('檢索一次', h('div', null, '查詢：「我媽最近常跌倒，長照可以幫什麼？」（口語原句）', h('br'), '召回：最高分 0.38（< 閾值 0.5）→ 0 段'), { bd: 'var(--bad)' }), box('生成答案', '查無相關資料，建議洽詢當地照管中心。', { bg: 'var(--bad-soft)' }));
        list.children[0].dataset.at = 1; list.children[1].dataset.at = 2;
        put(k, kpi(['檢索輪數', 1], ['Token（約）', '1,200'], ['來源數', 0, 'bad'])); put(msg, nt('查一次沒找到，就只能回答「查無相關資料」。好處是費用算得出來。', 'warn')); return; }
      F = [['think']]; let used = 0, done = false; const srcs = [];
      const b0 = box('① 分析意圖', '使用者要知道：跌倒相關的長照服務有哪些？要怎麼申請？', { bg: '#f3f7fd' }); b0.dataset.at = 0; list.append(b0);
      for (let i = 0; i < maxIt && !done; i++) { const r = R[i]; used++; r.hits.forEach(q => srcs.push(q[0])); const a = F.length; F.push(['ask', i], ['find', i], ['judge', i]);
        const l = [['② 改寫查詢：', B(r.q)], ['③ 檢索：', r.hits.map(([t, v]) => tok(`${t} ${v.toFixed(2)}`))], ['④ 評估證據：', r.ev]].map((c, j) => { const e = h('p', null, ...c.flat()); e.dataset.at = a + j; return e; }), b = box(`第 ${i + 1} 輪`, h('div', null, l)); b.dataset.at = a; list.append(b); if (i === 1) done = true; }
      const e = box('生成答案', done ? '可申請居家無障礙環境改善與輔具補助；請向所在縣市照管中心申請，照管專員會到宅評估後核定。【資料來源】' + srcs.join('、') : '目前查到可申請的服務項目（無障礙改善、輔具），但尚未查到申請管道。⚠ 已達最大迭代次數，資訊可能不完整，建議洽詢當地照管中心。', { bg: done ? 'var(--good-soft)' : 'var(--amber-soft)' }); e.dataset.at = F.length; list.append(e); F.push(['end']); D = { used, done, n: srcs.length };
      put(k, kpi(['檢索輪數', used], ['Token（約）', fmt(800 + used * 1900)], ['來源數', srcs.length, done ? 'good' : ''])); put(msg, nt(done ? (maxIt > 2 ? `上限設 ${maxIt}，這次 2 輪就收手；下一次同樣的問題可能查 4 輪，所以費用無法事先估算。` : '剛好 2 輪就夠。') : '迭代上限太小：證據還不夠就被迫收手——要告知使用者限制。', done ? '' : 'warn'));
    }
    const text = ([f, i]) => f === 'think' ? [ln(B('先想清楚要查什麼')), ln('口語原句直接拿去查，字面和意思都對不上規定裡的寫法。')] : f === 'ask' ? [ln(B(i == null ? '直接拿原句去查' : `第 ${i + 1} 輪：把問題改寫成查詢詞`)), ln(i == null ? '不改寫、只查一次。' : i ? '上一輪缺申請方式，這一輪只查缺的部分。' : '改用規定裡會出現的詞。')]
      : f === 'find' ? [ln(B(i < 0 ? '最高只有 0.38 分' : `找到 ${R[i].hits.length} 段過關`)), ln(i < 0 ? '沒過閾值，等於一段都沒找到。' : `分數 ${R[i].hits.map(q => q[1].toFixed(2)).join('、')}，都在閾值 0.5 右邊。`)]
        : f === 'judge' ? [ln(B('夠回答了嗎？')), ln(R[i].ev)] : [ln(B(mode === 'plain' ? '只能回答「查無」' : D.done ? '證據夠了，開始回答' : '上限到了，只能先回答一半')), ln(mode === 'plain' ? '換成 Agentic RAG，看同一個問題怎麼查到。' : `共查 ${D.used} 輪，用到 ${D.n} 個來源。`)];
    function show(anim) {
      if (an) an.stop(); const [f, i] = F[fi], plain = mode === 'plain', last = plain ? -1 : f === 'think' ? null : i ?? Math.min(maxIt, 2) - 1, q = plain ? RAW : last == null ? RAW : R[last].q; qt.textContent = q; qb.setAttribute('width', 28 + [...q].reduce((a, c) => a + (c === ' ' ? 5 : 15.2), 0)); qb.setAttribute('fill', q === RAW ? INK : C.amber);
      if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollTo({ left: f === 'ask' || f === 'think' ? 0 : wrap.scrollWidth, behavior: anim ? 'smooth' : 'auto' }); gd.innerHTML = ''; const seen = plain ? (fi ? DOTS : []) : AD.filter(d => F.findIndex(z => z[0] === 'find' && z[1] === d[4]) <= fi && F.some(z => z[0] === 'find' && z[1] === d[4])), mv = [];
      seen.forEach(([v, t, c, yy, r]) => { const fresh = f === 'find' && r === i && anim, d = s('circle', { r: 8, fill: c, stroke: '#fff', 'stroke-width': 2 }, gd), l = T(gd, x(v) + (v < .5 ? -14 : 14), yy + 5, t, { f: 14, w: 700, c, a: v < .5 ? 'end' : 'start' }); mv.push([d, l, fresh, v, yy]); });
      an = tween(anim ? 800 : 0, p => mv.forEach(([d, l, fr, v, yy]) => { d.setAttribute('cx', fr ? lerp(110, x(v), p) : x(v)); d.setAttribute('cy', fr ? lerp(30, yy, p) : yy); l.setAttribute('opacity', fr ? Math.max(0, p * 4 - 3) : 1); }));
      list.querySelectorAll('[data-at]').forEach(e => { const a = +e.dataset.at; e.classList.toggle('off', a > fi); if (e.parentNode === list) e.classList.toggle('now', a === fi && fi < F.length - 1); });
      const e = fi < F.length - 1; k.classList.toggle('m8x-hide', e); msg.classList.toggle('m8x-hide', e); put(calc, text(F[fi])); }
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 1900 }), re = () => { p.stop(); calcu(); fi = F.length - 1; if (calc._refit) calc._refit(); show(false); p.sync(); };
    calcu(); fi = F.length - 1; steady(calc, () => F.map(text)); p.sync();
    $('#w-agentic').append(row(seg([['plain', '一般 RAG（一次性）'], ['agentic', 'Agentic RAG（可迭代）']], () => mode, v => mode = v, () => { re(); p.play(); }), slider('最大迭代次數', 1, 5, 1, () => maxIt, v => maxIt = v, re)), p.el, calc, wrap, list, k, msg); show(false); autoplay(wrap, p);
  })();

  // ================= 06 Chatflow 模擬器 =================
  (function () {
    const { P, hist, ctl } = M8.flow, NM = ['開始', '知識檢索', 'LLM', 'IF/ELSE', '程式碼', '模板轉換', '直接回覆'], CC = { ok: ['var(--good-soft)', 'var(--good)', '✓', '#2c7a4b'], warn: ['var(--amber-soft)', 'var(--amber)', '!', '#c8561b'], bad: ['var(--bad-soft)', 'var(--bad)', '✗', '#bc3838'] }; let fi = 6, last, an = null, px = 0;
    const W = 860, wrap = h('div', { class: 'm8x-w' }), sv = svgBox(wrap, W, 92), nx = i => 10 + i * 121, tr = h('div', { class: 'm8x-tr', style: { marginTop: '4px' } }), ans = h('div', { class: 'm8x-ans', style: { marginTop: '4px' } }), more = h('div'), body = h('div', null, wrap, h('div', { class: 'grid2' }, h('div', null, ttl('Tracing（最近一次）'), tr), h('div', null, ttl('使用者看到的回覆'), ans)), more), idle = nt('按「執行」開始。'); sv.classList.add('big');
    NM.forEach((n, i) => { if (i) { s('line', { x1: nx(i) - 17, x2: nx(i) - 5, y1: 46, y2: 46, stroke: '#93a3b8', 'stroke-width': 2 }, sv); s('path', { d: `M${nx(i) - 2} 46 l-8 -5 v10 z`, fill: '#93a3b8' }, sv); } });
    const N = NM.map((n, i) => { const r = s('rect', { x: nx(i), y: 22, width: 102, height: 48, rx: 10, 'stroke-width': 2 }, sv), a = T(sv, nx(i) + 51, 43, `${i + 1}`, { a: 'middle', f: 13, w: 700 }), t = T(sv, nx(i) + 51, 60, n, { a: 'middle', f: 14, w: 700 }); return { r, a, t }; }), pk = s('circle', { cy: 22, r: 8, fill: OR, stroke: '#fff', 'stroke-width': 2 }, sv);
    function make() {
      last = hist[hist.length - 1]; put(tr, last.nodes.map(([n, d, st], i) => h('div', { style: { background: CC[st][0], borderColor: CC[st][1] } }, h('b', { style: { color: CC[st][1] } }, `${CC[st][2]} ${i + 1}. ${n}`), h('span', null, d)))); put(ans, box('', last.ans));
      const amts = hist.slice(-5).map(r => r.amount).filter(v => v != null), kinds = new Set(amts).size;
      put(more, [hist.length > 1 ? h('div', { style: { marginTop: '8px' } }, lbl('最近 5 次的給付金額：'), hist.slice(-5).map(r => tok(r.amount != null ? fmt(r.amount) : '—', { b: true, bg: kinds > 1 ? 'var(--bad-soft)' : 'var(--good-soft)' }))) : '',
        nt(!P.bind ? '上下文沒綁，LLM 收到空白，就自己編一段。答案很流暢，但完全沒有來源。看起來像幻覺，其實是接線問題。' : kinds > 1 ? `5 次金額有 ${kinds} 種答案：金額是 LLM 寫的：程式碼節點沒接上，或模板沒引用它的 amount。每一個看起來都像正確答案。` : last.amount ? `讀出${last.lv ? `第 ${last.lv} 級` : '等級'}後，由程式碼節點查表。同樣的等級，每次都是同樣的金額。表格是不是最新，仍要拿公告核對。${hist.length < 5 ? '試試「重複執行 5 次」。' : ''}` : last.nodes[1][2] === 'warn' ? '個案 C：知識庫沒有這個主題，回答「查無相關資料」，沒有回答國民年金。✓' : '沒有寫明等級：列出還缺哪些資訊，不給等級，也不給金額。✓', !P.bind || kinds > 1 ? 'bad' : '')]);
    }
    function show(anim) {
      if (an) an.stop(); N.forEach((n, i) => { const st = i <= fi ? CC[last.nodes[i][2]][3] : null; n.r.setAttribute('fill', st || '#fff'); n.r.setAttribute('stroke', i === fi && fi < 6 ? OR : st || '#c3d0e2'); n.a.style.fill = st ? '#fff' : '#4a5b75'; n.t.style.fill = st ? '#fff' : INK; n.a.textContent = (i <= fi ? CC[last.nodes[i][2]][2] + ' ' : '') + (i + 1); });
      [...tr.children].forEach((e, i) => { e.classList.toggle('off', i > fi); e.classList.toggle('now', i === fi && fi < 6); }); ans.classList.toggle('off', fi < 6); more.className = fi < 6 ? 'm8x-hide' : ''; const a = px, b = nx(fi) + 51; if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollTo({ left: b / W * wrap.scrollWidth - wrap.clientWidth / 2, behavior: anim ? 'smooth' : 'auto' }); an = tween(anim ? 500 : 0, p => { px = lerp(a, b, p); pk.setAttribute('cx', px); }); }
    const p = player({ count: () => 7, get: () => fi, set: i => { fi = i; if (hist.length) show(true); }, ms: () => 1300 });
    M8.flowDraw = n => { p.stop(); const on = !!hist.length; [p.el, body].forEach(e => e.style.display = on ? '' : 'none'); idle.style.display = on ? 'none' : ''; if (!on) return; make(); fi = 6; show(false); p.sync(); if (n === 1) p.play(); };
    $('#w-flow').append(ctl, idle, p.el, body); ctl.addEventListener('input', () => { if (!hist.length) M8.flowDraw(0); }); M8.flowDraw(0); autoplay(wrap, p);
  })();

  // ================= 07 Agent 思考迴圈 =================
  (function () {
    const P = { max: 5, desc: true, fail: false, fb: true, seed: 1 }; let F = [], fi = 0, D, an = null, ang = 0;
    const W = 400, H = 330, wrap = h('div'), sv = svgBox(wrap, W, H), list = h('div', { class: 'm8x-r' }), k = h('div', { style: { marginTop: '10px' } }), msg = h('div'), calc = h('div', { class: 'mv-calc' });
    const cx = 200, cy = 146, rr = 98, at = a => [cx + rr * Math.sin(a), cy - rr * Math.cos(a)], TAU = Math.PI * 2;
    s('circle', { cx, cy, r: rr, fill: 'none', stroke: '#c3d0e2', 'stroke-width': 3, 'stroke-dasharray': '7 6' }, sv);
    [60, 180, 300].forEach(d => { const a = d * Math.PI / 180, q = at(a); s('path', { d: 'M-7 -7 L7 0 L-7 7 Z', fill: '#93a3b8', transform: `translate(${q[0]} ${q[1]}) rotate(${d})` }, sv); });
    const arc = T(sv, cx, cy - 14, '', { a: 'middle', f: 22, w: 700 }), arc2 = T(sv, cx, cy + 8, '', { a: 'middle', f: 13.5, c: '#4a5b75' });
    const NN = [['① Thought', '想：還缺什麼'], ['② Call Tool', '調用一個工具'], ['③ Observation', '讀回傳結果']].map(([a, b], i) => { const q = at(i * TAU / 3), g = s('g', null, sv), r = s('rect', { x: q[0] - 66, y: q[1] - 26, width: 132, height: 52, rx: 12, 'stroke-width': 2.4 }, g); return { r, a: T(g, q[0], q[1] - 3, a, { a: 'middle', f: 15, w: 700 }), b: T(g, q[0], q[1] + 16, b, { a: 'middle', f: 12.5 }) }; });
    s('line', { x1: cx, x2: cx, y1: 252, y2: 272, stroke: '#93a3b8', 'stroke-width': 2 }, sv); const er = s('rect', { x: cx - 118, y: 274, width: 236, height: 44, rx: 12, 'stroke-width': 2.4 }, sv), et = T(sv, cx, 301, '④ 夠了 → Final Answer', { a: 'middle', f: 15, w: 700 }), pk = s('circle', { r: 9, fill: OR, stroke: '#fff', 'stroke-width': 2.5 }, sv);
    const PLAN = [['先弄清楚定義', 'Wikipedia', '「肌少症」條目', '定義：與年齡相關的肌肉量與肌力流失'], ['缺台灣本地盛行率', 'Tavily 搜尋', '肌少症 台灣 盛行率', '國健署調查報告摘要'], ['缺診斷常用指標', '知識庫', '衛教手冊・肌少症篩檢', '握力、步行速度、小腿圍'], ['缺運動建議', '知識庫', '衛教手冊・阻力運動', '漸進式阻力運動建議']];
    function calcu() {
      const R = rng(P.seed * 53), need = 2 + Math.floor(R() * 3), rounds = [], src = []; let stopped = false, silent = false, note = '';
      if (!P.desc) rounds.push(['我知道肌少症是什麼，直接回答即可。', '（沒有調用任何工具）', '—']);
      else { for (let i = 0; i < Math.min(need, P.max); i++) { const [th, tool, arg, obs] = PLAN[i];
        if (tool === 'Tavily 搜尋' && P.fail) { if (P.fb) { rounds.push([th, `${tool}（${arg}）`, '503 Service Unavailable → 失敗分支：改查內建知識庫', 'warn']); src.push('內建知識庫（非即時）'); note = '⚠ 網路搜尋暫時無法使用，以下盛行率來自內建知識庫，非即時資訊。'; } else { rounds.push([th, `${tool}（${arg}）`, '503 → 沒有失敗分支：流程靜默中斷／用記憶補', 'bad']); silent = true; break; } }
        else { rounds.push([th, `${tool}（${arg}）`, obs]); src.push(tool === 'Wikipedia' ? 'Wikipedia' : tool === '知識庫' ? arg : '國健署調查報告'); } } stopped = need > P.max && !silent; }
      D = { rounds, src, stopped, silent, need, fin: !P.desc ? '沒查資料 → 直接回答' : silent ? '流程中斷' : stopped ? '到上限 → 只能先回答' : '④ 夠了 → Final Answer' }; F = []; rounds.forEach((_, i) => F.push([i, 0], [i, 1], [i, 2])); F.push(['end']);
      put(list, rounds.map(([t, c, o, st], i) => h('div', { style: { borderColor: st === 'bad' ? 'var(--bad)' : st === 'warn' ? 'var(--amber)' : '', background: st === 'bad' ? 'var(--bad-soft)' : st === 'warn' ? 'var(--amber-soft)' : '#fff' } }, h('p', null, h('b', { class: 'mono' }, `第 ${i + 1} 輪　`), B('① Thought：'), t), h('p', null, B('② Call Tool：'), c), h('p', null, B('③ Observation：'), o))));
      const fin = !P.desc ? '肌少症是老化導致肌肉流失的疾病，建議多運動、多吃蛋白質。（無來源——全部來自模型內建知識）' : silent ? '（流程中斷，或給出沒有依據的盛行率數字）' : stopped ? '⚠ 已達最大迭代次數，資訊不完整：' + src.join('、') + '。建議洽詢專業人員。' : `${note}肌少症為與年齡相關的肌肉量與肌力流失；篩檢常用握力、步行速度與小腿圍。【資料來源】${src.join('、')}`;
      list.append(box(D.fin, fin, { bg: !P.desc || silent ? 'var(--bad-soft)' : stopped ? 'var(--amber-soft)' : 'var(--good-soft)' }));
      put(msg, nt(!P.desc ? '工具描述被刪掉或寫得模糊：Agent 可能完全不用工具，直接憑記憶回答。' : silent ? '遇到 429／503 卻沒有失敗分支，流程會默默中斷，或給出錯誤答案。這是「邏輯穩定性」20% 的檢查點。' : stopped ? `這次需要 ${need} 輪，但上限只有 ${P.max}——任務未完成時要明確告知使用者。` : `這次跑了 ${rounds.length} 輪；按「再跑一次」，同樣的問題可能是 2 輪也可能是 4 輪。看 Tracing 時每一輪都要讀：它想了什麼、調了哪個工具、拿回什麼。`, !P.desc || silent ? 'bad' : stopped || P.fail ? 'warn' : ''));
    }
    const text = ([i, j]) => { if (i === 'end') return [ln(B(!P.desc ? '沒查資料就回答' : D.silent ? '流程中斷' : D.stopped ? `到上限 ${P.max} 輪，被迫停下` : '資料夠了，停止迴圈')), ln(`共 ${D.rounds.length} 輪，約 ${fmt(600 + D.rounds.length * 1300)} tokens。`)];
      const r = D.rounds[i]; return [ln(B(`第 ${i + 1} 輪　${['① 想', '② 調用工具', '③ 看結果'][j]}`)), ln(r[j])]; };
    function show(anim) {
      if (an) an.stop(); const f = F[fi], end = f[0] === 'end', n = D.rounds.length, i = end ? n - 1 : f[0], j = end ? 2 : f[1], done = end ? n : i + (j === 2 ? 1 : 0), bad = D.rounds[i][3], a0 = ang, a1 = end ? (i + .5) * TAU + 0 : i * TAU + j * TAU / 3;
      NN.forEach((q, z) => { const on = !end && z === j, c = on ? (z === 2 && bad ? (bad === 'bad' ? C.bad : C.amber) : C.blue) : '#fff'; q.r.setAttribute('fill', c); q.r.setAttribute('stroke', on ? c : '#c3d0e2'); q.a.style.fill = q.b.style.fill = on ? '#fff' : INK; });
      const ec = !P.desc || D.silent ? C.bad : D.stopped ? C.amber : C.good; er.setAttribute('fill', end ? ec : '#fff'); er.setAttribute('stroke', end ? ec : '#c3d0e2'); et.style.fill = end ? '#fff' : INK; et.textContent = end ? D.fin : '④ 夠了 → Final Answer'; arc.textContent = end ? `${n} 輪` : `第 ${i + 1} 輪`; arc2.textContent = `上限 ${P.max} 輪`;
      ang = a1; an = tween(anim ? 650 : 0, p => { const a = lerp(a0, a1, p), q = at(a); pk.setAttribute('cx', q[0]); pk.setAttribute('cy', lerp(q[1] - 26, 274, end ? Math.max(0, p * 2 - 1) : 0)); });
      [...list.children].forEach((e, z) => { const fin = z === n; e.classList.toggle('off', fin ? !end : z > i); e.classList.toggle('now', !end && z === i); if (!fin) [...e.children].forEach((c, w) => c.classList.toggle('off', z === i && w > j)); });
      put(k, kpi(['迭代輪數', done], ['Token（約）', fmt(600 + done * 1300)], ['來源數', !P.desc ? 0 : end ? D.src.length : Math.min(done, D.src.length), !P.desc || D.silent ? 'bad' : ''])); msg.className = end ? '' : 'm8x-hide'; put(calc, text(f)); }
    const p = player({ count: () => F.length, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 1300 }), re = () => { p.stop(); calcu(); fi = F.length - 1; ang = 0; if (calc._refit) calc._refit(); show(false); p.sync(); };
    calcu(); fi = F.length - 1; steady(calc, () => F.map(text)); p.sync();
    $('#w-loop').append(row(slider('最大迭代次數', 1, 8, 1, () => P.max, v => P.max = v, re), h('button', { class: 'btn sm', onclick: () => { P.seed++; re(); p.play(); } }, '再跑一次')), row(check('工具描述寫清楚', () => P.desc, v => P.desc = v, re), check('Tavily 回傳 503', () => P.fail, v => P.fail = v, re), check('工具節點有失敗分支', () => P.fb, v => P.fb = v, re)), p.el,
      h('div', { class: 'grid2 stage' }, h('div', null, calc, wrap, k), list), msg); show(false); autoplay(wrap, p);
  })();

  Motion.init({ skip: ['p17', 'p18', 'p20'] });
})();
