/* M9 逐步動畫（2026-12-30）：w-label、w-shortcut、w-fair、w-shap、w-auto
   資料、亂數種子與計算和原版相同，只改呈現方式。 */
(function () {
  'use strict';
  const { h, s, $, C, rng, randn, seg, slider, check, svgBox } = U, { tween, lerp, player, autoplay } = Motion, { row, lbl, nt, kpi, tbl, box, pct } = window.M9;
  const INK = '#14274a', MUT = '#4a5b75', GR = '#93a3b8', PALE = '#dbe4f0', OR = '#e08a2c', AX = '#aebdd3';
  document.head.append(h('style', null, `
.m9x-hide{visibility:hidden}
.m9x-w{overflow-x:auto}.m9x-w svg.chart{display:block}
.m9x-lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13.5px;color:var(--muted);margin:6px 0}.m9x-lg i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;box-sizing:border-box}`));
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, opacity: o.op ?? null, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 14}px;font-weight:${o.w || 400};fill:${o.c || INK}${o.halo ? ';paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round' : ''}` }, g);
  const B = t => h('b', null, t), m = t => h('span', { class: 'm' }, t);
  const put = (el, ...v) => { el.innerHTML = ''; el.append(...v.flat().filter(x => x != null && x !== '')); };
  const lines = (el, ...a) => put(el, a.filter(Boolean).map(x => h('div', null, x)));
  const legend = a => h('div', { class: 'm9x-lg' }, a.map(([t, st]) => h('span', null, h('i', { style: st }), t)));
  const at = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  /* 先量出每一步最高的文字框，固定高度，播放時版面不跳動 */
  function lock(els, count, get, set) { let w = 0; const go = () => { const q = els[0].clientWidth; if (!q || q === w) return; w = q; const N = count(), k = get(), mx = els.map(() => 0); els.forEach(e => e.style.minHeight = ''); for (let i = 0; i < N; i++) { set(i); els.forEach((e, j) => mx[j] = Math.max(mx[j], e.offsetHeight)); } els.forEach((e, j) => e.style.minHeight = mx[j] + 'px'); set(k); }; if ('ResizeObserver' in window) new ResizeObserver(go).observe(els[0]); return () => { w = 0; go(); }; }

  // ================= 案例一：標籤偏誤 =================
  (function () {
    const P = { acc: .7, src: 'lec' }, N = 5, CA = C.accent, CB = C.bad; let fi = 0, D, an = null, cur = null;
    const R = rng(909), PP = Array.from({ length: 2000 }, () => ({ g: R() < .3 ? 'B' : 'A', need: Math.exp(.6 * randn(R)), noise: Math.exp(.25 * randn(R)) }));
    /* readmission_fairness_audit_2000.csv：依健康需求分 10 組的平均年花費（千元） */
    const LEC = { A: [28.5, 39.6, 50.1, 58.9, 67.1, 78.8, 88.7, 101.5, 115.0, 152.2], B: [21.6, 29.3, 35.9, 45.5, 49.3, 57.4, 65.6, 74.2, 86.0, 117.0], thr: 124.8 };
    const calc = h('div', { class: 'mv-calc' }), foot = h('div'), sl = h('div'), b1 = h('div'), b2 = h('div'), s1 = svgBox(b1, 450, 330), s2 = svgBox(b2, 450, 330);
    const X = i => 56 + i * 41, Y = v => 272 - v * 218, gY = s('g', null, s1), yl = T(s1, 6, 18, '', { f: 14, w: 700 });
    s('line', { x1: 44, x2: 436, y1: Y(0), y2: Y(0), stroke: AX }, s1); for (let i = 0; i < 10; i++) T(s1, X(i), 292, i + 1, { a: 'middle', f: 13, c: MUT }); const xl = T(s1, 240, 316, '', { a: 'middle', f: 13.5, c: MUT });
    const tl = s('line', { x1: 44, x2: 436, stroke: OR, 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, s1), pA = s('polyline', { fill: 'none', stroke: CA, 'stroke-width': 3 }, s1), pB = s('polyline', { fill: 'none', stroke: CB, 'stroke-width': 3 }, s1);
    const gp = s('line', { x1: X(9), x2: X(9), stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '3 4', opacity: 0 }, s1), dA = [], dB = []; for (let i = 0; i < 10; i++) { dA.push(s('circle', { cx: X(i), r: 4.5, fill: CA }, s1)); dB.push(s('circle', { cx: X(i), r: 4.5, fill: CB }, s1)); }
    const tA = T(s1, 0, 0, '', { w: 700, c: CA, a: 'end', halo: 1 }), tB = T(s1, 0, 0, '', { w: 700, c: CB, halo: 1 }), tt = T(s1, 48, 0, '', { w: 700, c: '#a85d12', halo: 1, op: 0 });
    const t2 = T(s2, 8, 18, '需求最高的 200 人', { w: 700 }), hA = T(s2, 8, 46, '', { w: 700, c: CA }), hB = T(s2, 8, 0, '', { w: 700, c: CB }), cA = T(s2, 442, 46, '', { a: 'end', w: 700, c: CA }), cB = T(s2, 442, 0, '', { a: 'end', w: 700, c: CB });
    const dots = Array.from({ length: 200 }, () => s('circle', { r: 7, 'stroke-width': 2 }, s2));
    function calcu() {
      if (P.src === 'lec') D = { ...LEC, max: 160, f: v => v.toFixed(0), nA: 142, nB: 58, sA: 114, sB: 21, na: '都會區', nb: '非都會區', xl: '健康需求（1＝最輕，10＝最重）', yl: '平均年花費（千元）', th: '前 200 名門檻 124.8' };
      else {
        PP.forEach(d => { d.cost = d.need * (d.g === 'B' ? P.acc : 1) * d.noise; });
        const k = 200, byCost = PP.slice().sort((a, b) => b.cost - a.cost).slice(0, k), byNeed = PP.slice().sort((a, b) => b.need - a.need).slice(0, k), shB = a => a.filter(d => d.g === 'B').length / a.length, so = PP.slice().sort((a, b) => a.need - b.need), dec = i => so.slice(i * 200, i * 200 + 200);
        const mean = a => a.length ? a.reduce((q, d) => q + d.cost, 0) / a.length : NaN, L = g => Array.from({ length: 10 }, (_, i) => mean(dec(i).filter(d => d.g === g))), on = new Set(byCost), cnt = (g, q) => byNeed.filter(d => d.g === g && (!q || on.has(d))).length;
        D = { A: L('A'), B: L('B'), thr: byCost[k - 1].cost, max: 4, f: v => v.toFixed(0), nA: cnt('A'), nB: cnt('B'), sA: cnt('A', 1), sB: cnt('B', 1), na: 'A 群', nb: 'B 群', xl: '真實健康需求（十分位，1＝最輕 10＝最重）', yl: '模型風險分數（預測花費）', th: '前 200 名門檻', c: shB(byCost), n: shB(byNeed) };
      }
      gY.innerHTML = ''; for (let i = 0; i <= 4; i++) { const v = i / 4; s('line', { x1: 44, x2: 436, y1: Y(v), y2: Y(v), class: 'grid' }, gY); T(gY, 38, Y(v) + 5, D.f(v * D.max), { a: 'end', f: 13, c: MUT }); }
      yl.textContent = D.yl; xl.textContent = D.xl; tt.textContent = D.th; hA.textContent = `${D.na} ${D.nA} 人`; hB.textContent = `${D.nb} ${D.nB} 人`;
      const rowsA = Math.ceil(D.nA / 25), yB = 62 + rowsA * 17.5 + 24; at(hB, { y: yB }); at(cB, { y: yB });
      dots.forEach((e, i) => { const a = i < D.nA, k = a ? i : i - D.nA; at(e, { cx: 15 + (k % 25) * 17.4, cy: (a ? 62 : yB + 16) + Math.floor(k / 25) * 17.5, stroke: a ? CA : CB }); });
      if (P.src === 'lec') put(foot, kpi(['非都會區占全體', '30% (600／2,000)'], ['依花費選前 200 名', '11% (22 位)', 'bad'], ['依需求選前 200 名', '29% (58 位)', 'good'], ['需求最高 200 人中，都會區被選上', '80% (114／142)'], ['非都會區被選上', '36% (21／58)', 'bad']),
        nt('同樣的健康需求，非都會區的花費約少四分之一。所以就算模型完美預測花費，名單還是偏了：病得一樣重，非都會區被選上的機會不到一半。錯的是標籤，不是準確度。', 'bad'), nt('選標籤時問自己：「這個指標，對哪一群人特別不準？為什麼？」', 'warn'));
      else { const gap = 1 - P.acc; put(foot, kpi(['B 群占全體', '30%'], ['計畫名單中 B 群（依花費選）', pct(D.c), D.c < .25 ? 'bad' : ''], ['若依真實需求選', pct(D.n), 'good'], ['模型「預測花費」準不準', '完美（預測的就是花費）', 'good'], ['同樣需求下 B 群分數低', (gap * 100).toFixed(0) + '%', gap > .05 ? 'bad' : '']),
        nt(gap < .05 ? '兩群就醫可近性相同時，花費是需求的好代理，名單比例也接近 30%。' : `同樣病得那麼重，B 群的分數卻比較低，因為路遠、請不了假、付不起，花費本來就少。模型學到「花費少」，名單就把它當成「需求低」。B 群在計畫名單中只占 ${pct(D.c)}，依真實需求應有 ${pct(D.n)}。`, gap < .05 ? '' : 'bad'), nt('選標籤時問自己：「這個指標，對哪一群人特別不準？為什麼？」', 'warn')); }
    }
    const p1 = (a, b) => (a / b * 100).toFixed(0) + '%', same = () => P.src === 'sim' && P.acc > .95;
    function text(i) {
      if (i === 0) return [B('① 把 2,000 人依健康需求分成 10 組'), `先看${D.na}：病得越重，花費越高。`];
      if (i === 1) return [B(`② 再放上${D.nb}`), same() ? '兩條線幾乎重疊：同樣的病，花費也差不多。' : `${D.A.every((v, k) => v > D.B[k]) ? '每一組的病情一樣重，' + D.nb + '的花費卻都比較低。' : '病情一樣重，' + D.nb + '的花費幾乎每一組都比較低。'}`, same() ? '' : m(`第 10 組：${P.src === 'lec' ? D.A[9].toFixed(1) + ' 對 ' + D.B[9].toFixed(1) + ' 千元' : D.A[9].toFixed(2) + ' 對 ' + D.B[9].toFixed(2)}`)];
      if (i === 2) return [B('③ 依「預測花費」取前 200 名'), '橘色虛線以上才進得了名單。', D.B[9] * 1 < D.thr && D.A[9] > D.thr ? `最重的第 10 組，${D.na}平均過線，${D.nb}平均沒過線。` : `最重的第 10 組，兩群平均${D.B[9] > D.thr ? '都過線' : '都沒過線'}。`];
      if (i === 3) return [B('④ 真正最需要的 200 人，誰被選上？'), m(`${D.na} ${D.sA}／${D.nA} = ${p1(D.sA, D.nA)}　${D.nb} ${D.sB}／${D.nB} = ${p1(D.sB, D.nB)}`), '實心＝選上，空心＝病得重卻沒選上。'];
      return [B('⑤ 換標籤：改依「需求」取前 200 名'), '這 200 人全部進名單，沒有人因為花費低被漏掉。', m(`名單中${D.nb} ${D.nB} 人（${P.src === 'lec' ? p1(D.nB, 200) : pct(D.nB / 200)}）`)];
    }
    function show(anim) {
      if (an) an.stop(); const to = { a: D.A.map(v => v / D.max), b: D.B.map(v => v / D.max), t: D.thr / D.max, ra: 9, rb: fi >= 1 ? 9 : 0, o: fi === 2 || fi === 3 ? 1 : 0, g: fi === 1 && !same() ? 1 : 0, bo: fi >= 1 ? 1 : 0 }, fr = cur || { ...to, ra: 0 }; if (fi === 0 && anim) fr.ra = 0;
      const on = fi === 3 ? [D.sA, D.sB] : fi === 4 ? [D.nA, D.nB] : [0, 0];
      dots.forEach((e, i) => { const a = i < D.nA, k = a ? i : i - D.nA; e.style.transition = anim && !Motion.RM ? `fill .3s ${Math.min(900, k * 6)}ms` : 'none'; e.style.fill = k < on[a ? 0 : 1] ? (a ? CA : CB) : '#fff'; });
      cA.textContent = fi === 3 ? `選上 ${D.sA} 人` : fi === 4 ? `選上 ${D.nA} 人` : ''; cB.textContent = fi === 3 ? `選上 ${D.sB} 人` : fi === 4 ? `選上 ${D.nB} 人` : ''; t2.textContent = '需求最高的 200 人' + (fi === 3 ? '：依花費選' : fi === 4 ? '：依需求選' : '（一個圓圈是一個人）');
      const line = (pl, ds, v, r) => { const pt = []; v.forEach((q, i) => { const o = i <= r + .001; ds[i].setAttribute('cy', Y(q)); ds[i].setAttribute('opacity', o ? 1 : 0); if (o) pt.push(X(i) + ',' + Y(q).toFixed(1)); }); const k = Math.floor(r); if (r > k + .001 && k < 9) pt.push(lerp(X(k), X(k + 1), r - k).toFixed(1) + ',' + Y(lerp(v[k], v[k + 1], r - k)).toFixed(1)); pl.setAttribute('points', pt.join(' ')); };
      an = tween(anim ? 900 : 0, q => { const z = {}; for (const k in to) z[k] = Array.isArray(to[k]) ? to[k].map((v, i) => lerp(fr[k][i], v, q)) : lerp(fr[k], to[k], q); cur = z;
        line(pA, dA, z.a, z.ra); line(pB, dB, z.b, z.rb); dB.forEach(e => { if (z.bo < .05) e.setAttribute('opacity', 0); }); pB.setAttribute('opacity', z.bo); at(tB, { opacity: z.bo, x: X(6) + 8, y: Y(z.b[6]) + 26 }); at(tA, { x: X(6) + 2, y: Y(z.a[6]) - 12 }); at(tl, { y1: Y(z.t), y2: Y(z.t), opacity: z.o }); at(tt, { y: Y(z.t) - 8, opacity: z.o }); at(gp, { y1: Y(z.a[9]) + 6, y2: Y(z.b[9]) - 6, opacity: z.g }); });
      tA.textContent = D.na; tB.textContent = D.nb; lines(calc, ...text(fi)); foot.className = fi < N - 1 ? 'm9x-hide' : '';
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2600 }), set = i => { fi = i; show(false); };
    const re = () => { p.stop(); calcu(); lk(); fi = N - 1; show(true); p.sync(); };
    sl.append(row(slider('B 群就醫可近性（同樣的病，花費是 A 群的幾成）', .3, 1, .05, () => P.acc, v => P.acc = +v.toFixed(2), re, v => (v * 100).toFixed(0) + '%'))); sl.style.display = 'none';
    $('#w-label').append(row(lbl('資料：'), seg([['lec', '講義資料（第 7 頁）'], ['sim', '自己調']], () => P.src, v => P.src = v, () => { sl.style.display = P.src === 'lec' ? 'none' : ''; cur = null; re(); })), sl, p.el, calc, h('div', { class: 'grid2 stage' }, b1, b2), foot);
    calcu(); const lk = lock([calc], () => N, () => fi, set); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(b1, p);
  })();

  // ================= 案例二：捷徑學習 =================
  (function () {
    const P = { c: .93, cam: false }, N = 6; let fi = 0, an = null, cur = [0, 0, 0, 0], D;
    const calc = h('div', { class: 'mv-calc' }), tb = h('div'), foot = h('div'), b1 = h('div'), b2 = h('div'), s1 = svgBox(b1, 450, 344), s2 = svgBox(b2, 450, 344);
    const film = (x, name, hot) => { const g = s('g', null, s1), fr = s('rect', { x: x - 5, y: 3, width: 186, height: 176, rx: 11, fill: 'none', stroke: OR, 'stroke-width': 4, opacity: 0 }, g); s('rect', { x, y: 8, width: 176, height: 166, rx: 8, fill: '#1d1d1d' }, g); [58, 118].forEach(q => s('ellipse', { cx: x + q, cy: 94, rx: 28, ry: 60, fill: '#555' }, g)); T(g, x + 136, 27, 'PORT', { f: 13, w: 700, c: '#eee' });
      const hg = s('g', { opacity: 0 }, g), [a, b] = hot === 'lung' ? [x + 120, 122] : [x + 152, 24]; s('circle', { cx: a, cy: b, r: 24, fill: 'rgba(255,60,30,.55)' }, hg); s('circle', { cx: a, cy: b, r: 12, fill: 'rgba(255,220,0,.6)' }, hg); T(s1, x + 88, 200, name, { a: 'middle', w: 700 }); return { fr, hg }; };
    const FA = film(24, '模型甲：學會看肺野', 'lung'), FB = film(250, '模型乙：學會看標記', 'mark');
    const BW = 116, bars = [[24, '院內', 0], [24, '外院', 1], [250, '院內', 0], [250, '外院', 1]].map(([x, t, r]) => { const y = 218 + r * 34; T(s1, x, y + 17, t, { f: 14, c: MUT }); s('rect', { x: x + 34, y, width: BW, height: 24, rx: 4, fill: '#eaf0f8' }, s1); return { r: s('rect', { x: x + 34, y, width: 0, height: 24, rx: 4, fill: r ? OR : C.blue }, s1), t: T(s1, x + 34 + BW + 5, y + 17, '', { f: 14, w: 700 }) }; });
    s('line', { x1: 24 + 34 + BW / 2, x2: 24 + 34 + BW / 2, y1: 212, y2: 282, stroke: GR, 'stroke-dasharray': '4 4' }, s1); s('line', { x1: 250 + 34 + BW / 2, x2: 250 + 34 + BW / 2, y1: 212, y2: 282, stroke: GR, 'stroke-dasharray': '4 4' }, s1); T(s1, 24 + 34 + BW / 2, 299, '50%＝亂猜', { a: 'middle', f: 13, c: MUT }); T(s1, 250 + 34 + BW / 2, 299, '50%＝亂猜', { a: 'middle', f: 13, c: MUT });
    /* 右圖：重症 100 張、非重症 100 張。有標記的比例分別是 c 與 1−c，所以「有標記就判重症」的準確率剛好是 c */
    const tt = T(s2, 6, 18, '', { w: 700 }), l1 = T(s2, 6, 44, '重症 100 張', { w: 700 }), l2 = T(s2, 6, 192, '非重症 100 張', { w: 700 }), c1 = T(s2, 444, 44, '', { a: 'end', w: 700 }), c2 = T(s2, 444, 192, '', { a: 'end', w: 700 });
    const F = Array.from({ length: 200 }, (_, i) => { const k = i % 100, x = 7 + (k % 20) * 22, y = (i < 100 ? 54 : 202) + Math.floor(k / 20) * 23.5; return { r: s('rect', { x, y, width: 18, height: 19, rx: 3, 'stroke-width': 1.5 }, s2), m: s('rect', { x: x + 9, y: y + 2, width: 7, height: 6, rx: 1, fill: OR }, s2) }; });
    const ql = T(s2, 6, 338, '', { f: 13.5, c: MUT });
    const h2 = i => { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); }, rk = [0, 1].map(g => { const o = Array.from({ length: 100 }, (_, k) => k).sort((a, b) => h2(a + g * 100) - h2(b + g * 100)), r = []; o.forEach((k, j) => r[k] = j); return r; });
    const lungIn = .82, lungEx = .81, markEx = .5;
    function calcu() { const markIn = P.c, chosen = markIn > lungIn ? 'mark' : 'lung'; D = { markIn, chosen, v: [lungIn, lungEx, markIn, markEx] };
      put(foot, nt(chosen === 'mark' ? `標記在原醫院跟重症的相關高達 ${(P.c * 100).toFixed(0)}%：看標記的模型內測分數反而比較高，會被選上；到了外院（標記與病情無關），準確率掉到 ${pct(markEx)}。院內的測試資料和訓練資料來自同一家醫院，標記一樣有用，所以院內測試看不出問題，要用外院資料才看得到。` : '標記的相關性不夠強時，看肺野的模型勝出。但你事先不會知道資料裡有沒有捷徑，所以一定要做外部驗證。', chosen === 'mark' ? 'bad' : ''), P.cam ? '' : lbl('勾選「顯示 Grad-CAM 熱區」看兩個模型各在看哪裡。')); }
    const mk = () => D.chosen === 'mark', nm = () => mk() ? '模型乙' : '模型甲';
    function text(i) {
      const c = Math.round(P.c * 100);
      if (i === 0) return [B(c > 55 ? '① 原醫院的片子，標記和病情綁在一起' : '① 原醫院的片子，標記和病情幾乎無關'), `重症 100 張有 ${c} 張帶「PORT」標記，非重症${c > 55 ? '只' : '也'}有 ${100 - c} 張。橘色小方塊就是標記。`];
      if (i === 1) return [B('② 模型甲看肺野'), '有的看對、有的看錯。', m('院內準確率 82.0%')];
      if (i === 2) return [B('③ 模型乙不看肺，只看標記'), '規則很省力：有標記就判重症。', m(`院內準確率 ${pct(D.markIn)}`)];
      if (i === 3) return [B(`④ 依院內分數挑，會選${nm()}`), m(`${pct(D.markIn)} ${mk() ? '>' : D.markIn === lungIn ? '=' : '<'} 82.0%`), mk() ? '分數最高的，其實沒有在看病。' : '這次挑對了，但只是因為標記不夠明顯。'];
      if (i === 4) return [B('⑤ 換到外院：標記和病情無關'), '重症、非重症都有一半帶標記。看肺野的模型甲不受影響。', m('外院準確率 81.0%')];
      return [B('⑥ 模型乙到外院'), c > 55 ? '同一條規則「有標記就判重症」，現在只剩一半對，和亂猜一樣。' : '規則「有標記就判重症」在原醫院就接近亂猜，到外院也一樣。', m(`${pct(D.markIn)} → 50.0%`)];
    }
    function show(anim) {
      if (an) an.stop(); const ext = fi >= 4, tag = ext ? .5 : P.c, who = [null, 'A', 'B', null, 'A', 'B'][fi], rate = who === 'A' ? (ext ? lungEx : lungIn) : who === 'B' ? tag : null; let ok1 = 0, ok2 = 0;
      F.forEach((f, i) => { const g = i < 100 ? 0 : 1, r = rk[g][i % 100], has = g ? r < Math.round((1 - tag) * 100) : r < Math.round(tag * 100), ok = who === 'B' ? (g ? !has : has) : who === 'A' ? rk[1 - g][(i * 7 + 3) % 100] < Math.round(rate * 100) : null; if (ok) g ? ok2++ : ok1++;
        f.m.style.transition = f.r.style.transition = anim && !Motion.RM ? 'opacity .5s,fill .5s,stroke .5s' : 'none'; f.m.style.opacity = has ? 1 : 0; f.r.style.fill = ok == null ? '#e7edf6' : ok ? '#bfe0cc' : '#f3c9c9'; f.r.style.stroke = ok == null ? '#b9c7da' : ok ? C.good : C.bad; });
      tt.textContent = ext ? '外院的片子（標記與病情無關）' : '原醫院的片子'; c1.textContent = who ? `模型${who === 'A' ? '甲' : '乙'}判對 ${ok1}` : `有標記 ${Math.round(tag * 100)}`; c2.textContent = who ? `判對 ${ok2}` : `有標記 ${Math.round((1 - tag) * 100)}`; c1.style.fill = c2.style.fill = who ? C.good : '#a85d12'; ql.textContent = who ? '綠底＝判對，紅底＝判錯；橘色小方塊＝標記' : '橘色小方塊＝角落有「PORT」標記';
      FA.fr.setAttribute('opacity', who === 'A' || (fi === 3 && !mk()) ? 1 : 0); FB.fr.setAttribute('opacity', who === 'B' || (fi === 3 && mk()) ? 1 : 0); [FA, FB].forEach(q => q.hg.setAttribute('opacity', P.cam ? 1 : 0));
      const see = [fi >= 1, fi >= 4, fi >= 2, fi >= 5], to = D.v.map((v, i) => see[i] ? v : 0), fr = cur.slice(); an = tween(anim ? 800 : 0, q => { cur = to.map((v, i) => lerp(fr[i], v, q)); bars.forEach((b, i) => { b.r.setAttribute('width', cur[i] * BW); b.t.textContent = see[i] ? pct(q >= 1 ? D.v[i] : cur[i]) : ''; }); });
      const v = i => see[i] ? pct(D.v[i]) : '…', pick = k => fi >= 3 && D.chosen === k ? '◀ 選它' : ''; put(tb, tbl(['', '原醫院內測準確率', '外院驗證準確率', '依內測分數會選誰？'], [['模型甲（看肺野）', v(0), v(1), pick('lung')], ['模型乙（看標記）', v(2), v(3), pick('mark')]]));
      lines(calc, ...text(fi)); foot.className = fi < N - 1 ? 'm9x-hide' : '';
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2600 }), set = i => { fi = i; show(false); }, re = () => { p.stop(); calcu(); lk(); fi = N - 1; show(true); p.sync(); };
    $('#w-shortcut').append(row(slider('原醫院：重症病人用攜帶式機器的比例（標記與重症的相關）', .5, .98, .01, () => P.c, v => P.c = +v.toFixed(2), re, v => (v * 100).toFixed(0) + '%'), check('顯示 Grad-CAM 熱區', () => P.cam, v => P.cam = v, () => { p.stop(); calcu(); show(false); p.sync(); })), p.el, calc, h('div', { class: 'grid2 stage' }, b1, b2), tb, foot);
    calcu(); const lk = lock([calc, tb], () => N, () => fi, set); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(b2, p);
  })();

  // ================= 公平性不可能定理 =================
  (function () {
    const G = { A: { P: 200, k: 1.386 }, B: { P: 100, k: 1.145 } }, NTOT = 1000, N = 5, CG = { A: C.accent, B: C.bad };
    const TP = (g, n) => Math.min(n, G[g].P * (1 - Math.exp(-G[g].k * n / G[g].P))), nForRecall = (g, r) => -G[g].P / G[g].k * Math.log(1 - r), nForPrec = (g, p) => { let lo = 1, hi = NTOT; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if (TP(g, q) / q > p) lo = q; else hi = q; } return lo; };
    const P = { mode: 'dp', nA: 200, nB: 200 }; let fi = 0, an = null, cur = null, D;
    const ctl = h('div'), calc = h('div', { class: 'mv-calc' }), tb = h('div'), foot = h('div'), b1 = h('div'), b2 = h('div'), s1 = svgBox(b1, 450, 440), s2 = svgBox(b2, 450, 300), ST = 8.6;
    /* 每群 1,000 個點，依模型風險由左到右排；前 n 名裡有幾個真的會再入院，由同一條曲線決定 */
    const grp = ['A', 'B'].map((g, j) => { const y0 = j ? 260 : 30, hd = T(s1, 8, y0 - 10, '', { w: 700, c: CG[g] }), nt2 = T(s1, 442, y0 - 10, '', { a: 'end', w: 700 }), rg = s('path', { fill: '#fff1dc', stroke: OR, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, s1), d = Array.from({ length: NTOT }, (_, i) => { const pos = Math.round(TP(g, i + 1)) > Math.round(TP(g, i)); return { i, pos, e: s('circle', { cx: 14.3 + Math.floor(i / 20) * ST, cy: y0 + 5 + (i % 20) * ST, r: pos ? 3.4 : 2.6 }, s1) }; }); return { g, y0, hd, nt2, rg, d }; });
    T(s1, 8, 221, '← 模型認為風險高', { f: 13, c: MUT }); T(s1, 442, 221, '風險低 →', { a: 'end', f: 13, c: MUT });
    const path = (q, n) => { n = Math.max(0, n); const x0 = 9.6, x = k => x0 + k * ST, y = k => q.y0 + .7 + k * ST; if (n < .5) return ''; const c = Math.floor(n / 20), r = Math.round(n - c * 20); return c === 0 ? `M${x(0)},${y(0)}H${x(1)}V${y(r)}H${x(0)}Z` : `M${x(0)},${y(0)}H${x(r ? c + 1 : c)}V${y(r || 20)}H${x(c)}V${y(20)}H${x(0)}Z`; };
    const y = v => 230 - v * 190, M = [['選出率', 'sel'], ['召回率', 'rec'], ['精確率', 'prec']]; [0, .25, .5, .75, 1].forEach(t => { s('line', { x1: 42, x2: 444, y1: y(t), y2: y(t), class: 'grid' }, s2); T(s2, 36, y(t) + 5, t.toFixed(2), { a: 'end', f: 13, c: MUT }); });
    const BA = M.map(([n], i) => { const x0 = 58 + i * 134; T(s2, x0 + 53, 272, n, { a: 'middle', f: 15, w: 700 }); return { v: T(s2, x0 + 53, 293, '', { a: 'middle', w: 700 }), b: ['A', 'B'].map((g, j) => { const x = x0 + j * 56; T(s2, x + 25, 249, g + ' 群', { a: 'middle', f: 13, c: MUT }); return { r: s('rect', { x, width: 50, rx: 3, fill: CG[g] }, s2), t: T(s2, x + 25, 0, '', { a: 'middle', w: 700 }) }; }) }; });
    function calcu() { const mm = g => { const n = g === 'A' ? P.nA : P.nB, tp = Math.round(TP(g, n)); return { sel: n / NTOT, rec: tp / G[g].P, prec: tp / n, n, tp }; }, a = mm('A'), b = mm('B'); D = { a, b };
      const msg = { dp: `兩群都選 ${a.n} 人，選出率相同。但 B 群精確率只有 ${b.prec.toFixed(3)}——被選中的人，超過一半不會再入院。`, pp: `兩群精確率都約 ${a.prec.toFixed(3)}。但 B 群召回率只有 ${b.rec.toFixed(3)}——會再入院的人，有較多被漏掉。`, eo: `兩群召回率都約 ${a.rec.toFixed(3)}：真正需要的人在每一群被抓到的比例一樣。代價是 B 群精確率 ${b.prec.toFixed(3)}、選出率也不同。`, free: '試著讓三根長條同時相等——盛行率不同時做不到。' }[P.mode];
      put(foot, tbl(['', '選出人數', '命中（真的會再入院）', '盛行率'], [['A 群', Math.round(a.n), Math.round(a.tp), '20%'], ['B 群', Math.round(b.n), Math.round(b.tp), '10%']]), nt(msg, P.mode === 'eo' ? '' : 'warn'), nt('盛行率不同時，任兩項可以湊到一樣，三項一起就不行。所以不要說「我們的模型很公平」，要說「我們選擇以 ○○ 為準，因為……」，寫進模型卡，由負責的人簽核。')); }
    const f3 = v => v.toFixed(3), eq = k => Math.abs(D.a[k] - D.b[k]) < .02;
    function text(i) { const { a, b } = D;
      if (i === 0) return [B('① 兩群各 1,000 人，一點是一個人'), '深色點是真的會再入院的人：A 群 200 位，B 群 100 位。', '越左邊，模型認為風險越高。'];
      if (i === 1) return [B('② 選出率：全部的人裡，選了幾個？'), m(`A ${a.n} ÷ 1000 = ${f3(a.sel)}`), m(`B ${b.n} ÷ 1000 = ${f3(b.sel)}`)];
      if (i === 2) return [B('③ 召回率：會再入院的人裡，選中幾個？'), m(`A ${a.tp} ÷ 200 = ${f3(a.rec)}`), m(`B ${b.tp} ÷ 100 = ${f3(b.rec)}`)];
      if (i === 3) return [B('④ 精確率：選出的人裡，真的會再入院的有幾個？'), m(`A ${a.tp} ÷ ${a.n} = ${f3(a.prec)}`), m(`B ${b.tp} ÷ ${b.n} = ${f3(b.prec)}`)];
      const S0 = M.filter(q => eq(q[1])).map(q => q[0]), S1 = M.filter(q => !eq(q[1])).map(q => q[0]); return S0.length ? [B(`⑤ 相同：${S0.join('、')}`), `不同：${S1.join('、')}。`, '換一種選法，相同的那一項就會換掉，湊不齊三項。'] : [B('⑤ 三項都不同'), '調整人數，可以讓其中一項變成相同，但湊不齊三項。']; }
    function show(anim) {
      if (an) an.stop(); const { a, b } = D, sel = { A: a, B: b };
      grp.forEach(q => { const o = sel[q.g]; q.hd.textContent = `${q.g} 群：盛行率 ${q.g === 'A' ? 20 : 10}%`; q.nt2.textContent = fi === 0 ? `會再入院 ${G[q.g].P} 人` : fi === 1 ? `選出 ${o.n} 人` : fi === 2 ? `選中 ${o.tp}，漏掉 ${G[q.g].P - o.tp}` : fi === 3 ? `選出 ${o.n}，其中 ${o.tp} 位會` : `選出 ${o.n}，選中 ${o.tp}`;
        q.d.forEach(({ i, pos, e }) => { const ins = i < o.n; e.style.fill = pos ? (fi === 2 && !ins ? '#fff' : CG[q.g]) : fi === 2 ? '#edf1f7' : fi === 3 ? (ins ? '#8c9db5' : '#edf1f7') : '#c5d1e1'; e.style.stroke = pos && fi === 2 && !ins ? CG[q.g] : 'none'; e.style.strokeWidth = 1.6; e.style.opacity = fi === 3 && !ins ? .35 : 1; }); });
      const see = [fi >= 1, fi >= 2, fi >= 3], to = [fi >= 1 ? a.n : 0, fi >= 1 ? b.n : 0, ...M.flatMap(([, k], i) => [see[i] ? a[k] : 0, see[i] ? b[k] : 0])], fr = cur || to.map(() => 0);
      BA.forEach((q, i) => { const e = eq(M[i][1]); q.v.textContent = fi === N - 1 ? (e ? '○ 相同' : '× 不同') : ''; q.v.style.fill = e ? C.good : C.bad; });
      an = tween(anim ? 900 : 0, t => { cur = to.map((v, i) => lerp(fr[i], v, t)); grp.forEach((q, j) => q.rg.setAttribute('d', path(q, cur[j]))); BA.forEach((q, i) => q.b.forEach((r, j) => { const v = cur[2 + i * 2 + j]; at(r.r, { y: y(v), height: 230 - y(v) }); r.t.setAttribute('y', y(v) - 6); r.t.textContent = see[i] ? f3(t >= 1 ? to[2 + i * 2 + j] : v) : ''; })); });
      lines(calc, ...text(fi)); foot.className = fi < N - 1 ? 'm9x-hide' : '';
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2800 }), set = i => { fi = i; show(false); }, re = () => { p.stop(); calcu(); lk(); fi = N - 1; show(true); p.sync(); };
    function build() { put(ctl, row(seg([['dp', '① 人口平價（選出率相同）'], ['pp', '② 預測平價（精確率相同）'], ['eo', '③ 機會均等（召回率相同）'], ['free', '自己調']], () => P.mode, v => { P.mode = v; P.nA = 200; P.nB = v === 'dp' ? 200 : v === 'pp' ? Math.round(nForPrec('B', TP('A', 200) / 200)) : v === 'eo' ? Math.round(nForRecall('B', TP('A', 200) / 200)) : P.nB; }, () => { build(); re(); })), P.mode === 'free' ? row(slider('A 群選出人數', 20, 600, 5, () => P.nA, v => P.nA = v, re), slider('B 群選出人數', 20, 600, 5, () => P.nB, v => P.nB = v, re)) : ''); }
    build(); const lg = legend([['A 群會再入院', { background: CG.A }], ['B 群會再入院', { background: CG.B }], ['不會再入院', { background: '#c5d1e1' }], ['被選出的範圍', { background: '#fff1dc', border: '2px solid ' + OR, borderRadius: '3px' }]]);
    $('#w-fair').append(ctl, p.el, h('div', { class: 'grid2 stage' }, h('div', null, b1, lg), h('div', null, calc, b2)), foot);
    calcu(); const lk = lock([calc], () => N, () => fi, set); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(b1, p);
  })();

  // ================= SHAP 瀑布圖 =================
  (function () {
    const F = [['年齡 82 歲', .14], ['共病 5 項', .11], ['上次住院 30 天內', .09], ['獨居', .06], ['有規律回診', -.12]], BASE = .18, on = F.map(() => true); let fi = 0, an = null, D, cx = BASE;
    const calc = h('div', { class: 'mv-calc' }), foot = h('div'), wrap = h('div', { class: 'm9x-w' }), NAR = innerWidth < 700, W = NAR ? 400 : 720, RH = NAR ? 52 : 40, BH = NAR ? 24 : 28, Y = i => (NAR ? 26 : 14) + i * RH, YB = NAR ? Y(5) + BH + 8 : 254, H = YB + 38, sv = svgBox(wrap, W, H), x = v => (NAR ? 18 : 176) + v / .65 * (NAR ? 350 : 500), ny = i => NAR ? Y(i) - 6 : Y(i) + 19, na = NAR ? { halo: 1 } : { a: 'end' }, nx = NAR ? 10 : 168, ty = i => Y(i) + (NAR ? 17 : 19);
    [0, .1, .2, .3, .4, .5, .6].forEach(t => { s('line', { x1: x(t), x2: x(t), y1: 6, y2: YB, class: 'grid' }, sv); T(sv, x(t), YB + 18, t.toFixed(1), { a: 'middle', f: 13, c: MUT }); });
    const hl = s('rect', { x: 2, width: NAR ? W - 4 : 170, height: NAR ? RH - 2 : 34, rx: 7, fill: '#fdf0e7', opacity: 0 }, sv), cl = s('line', { y1: 8, y2: YB, stroke: INK, 'stroke-width': 2 }, sv);
    T(sv, nx, ny(0), '基準值（族群平均風險）', na); s('rect', { x: x(0), y: Y(0), width: x(BASE) - x(0), height: BH, rx: 4, fill: GR }, sv); T(sv, x(BASE) / 2 + x(0) / 2, ty(0), BASE.toFixed(2), { a: 'middle', w: 700, c: '#fff' });
    const R = F.map(([n], i) => ({ n: T(sv, nx, ny(i + 1), n, na), j: s('line', { stroke: MUT, 'stroke-dasharray': '3 3' }, sv), r: s('rect', { y: Y(i + 1), height: BH, rx: 4 }, sv), t: T(sv, 0, ty(i + 1), '', { w: 700, halo: 1 }) })), ct = T(sv, 0, YB + 34, '', { a: 'middle', w: 700 });
    const steps = () => D.act.length + 2, full = () => D.act.length === F.length;
    function calcu() { let c = BASE; const act = F.map((f, i) => i).filter(i => on[i]), pos = {}; act.forEach(i => { pos[i] = [c, c + F[i][1]]; c += F[i][1]; }); D = { act, pos, cur: c };
      const up = act.filter(i => F[i][1] > 0).map(i => F[i][0]), dn = act.filter(i => F[i][1] < 0).map(i => F[i][0]);
      put(foot, box(full() ? '模型輸出說明' : '部分貢獻加總', !full() ? '基準值加上勾選項目的小計，未重新執行模型。' : `「系統判定這位個案再入院風險 ${(c * 100).toFixed(0)}%${up.length ? '，主要因為：' + up.join('、') : ''}。${dn.length ? '拉低模型分數的欄位為' + dn.join('、') + '。' : ''}」`, { bg: 'var(--accent-soft)' }),
        h('div', { class: 'grid3', style: { marginTop: '8px' } }, box('限制 ①', '說明的是模型分數，不是病人的真實風險'), box('限制 ②', '換一批病人當比較對象，數值會跟著變'), box('限制 ③', '不能推論「改變這個因素就會變好」')),
        nt(on[3] ? '不能說「讓他不獨居，風險就會降低」。「獨居」推高的是模型分數；改變居住狀況有沒有用，要靠因果推論或臨床試驗才知道。' : '取消「獨居」只是在看這個模型對「沒有這個因素」的反應，不代表真實世界裡改變居住狀況就會降低風險。', 'warn')); }
    const sg = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2);
    function text(k) { const { act, pos, cur } = D;
      if (k === 0) return [B('從基準值 0.18 開始'), '還不知道這位病人的任何資料時，先猜大家的平均。'];
      if (k <= act.length) { const i = act[k - 1], [a, b] = pos[i]; return [B(`加入「${F[i][0]}」：${sg(F[i][1])}`), m(`${a.toFixed(2)} ${F[i][1] > 0 ? '+' : '−'} ${Math.abs(F[i][1]).toFixed(2)} = ${b.toFixed(2)}`), F[i][1] > 0 ? '紅色往右：把分數推高。' : '綠色往左：把分數拉低。']; }
      return [B(`${full() ? '全部加完：模型預測' : '勾選小計'} ${cur.toFixed(2)}`), m(`0.18${act.map(i => ` ${F[i][1] > 0 ? '+' : '−'} ${Math.abs(F[i][1]).toFixed(2)}`).join('')} = ${cur.toFixed(2)}`), act.length ? (full() ? '每一條是一個特徵分到的分數，加起來就是最後的分數。' : '這是勾選項目的加總，不是模型重新算出來的分數。') : '一個因素都沒勾，就停在基準值。']; }
    function show(anim) {
      if (an) an.stop(); const { act, pos, cur } = D, last = steps() - 1, now = fi >= 1 && fi <= act.length ? act[fi - 1] : -1, to = fi === 0 ? BASE : fi <= act.length ? pos[act[fi - 1]][1] : cur, fr = now >= 0 ? pos[now][0] : cx;
      R.forEach((r, i) => { const k = act.indexOf(i), v = F[i][1]; r.n.style.opacity = k < 0 ? .4 : 1; r.n.style.fontWeight = i === now ? 700 : 400; if (k < 0) { at(r.r, { width: 0, x: 0 }); r.t.textContent = '未勾選'; r.t.style.fill = GR; r.t.setAttribute('x', x(0) + 6); r.t.setAttribute('text-anchor', 'start'); at(r.j, { opacity: 0 }); return; }
        const see = k < fi, [a, b] = pos[i], done = see && i !== now; r.r.setAttribute('fill', v > 0 ? C.bad : C.good); r.t.style.fill = v > 0 ? C.bad : C.good; r.t.textContent = see ? sg(v).replace('−', '-') : ''; r.t.setAttribute('x', x(Math.max(a, b)) + 8); r.t.setAttribute('text-anchor', 'start'); at(r.j, { x1: x(a), x2: x(a), y1: Y(i) + 0, y2: Y(i + 1), opacity: see ? .8 : 0 }); { const pr = k ? act[k - 1] + 1 : 0; r.j.setAttribute('y1', Y(pr) + BH); }
        at(r.r, done ? { x: x(Math.min(a, b)), width: x(Math.max(a, b)) - x(Math.min(a, b)) } : { x: x(a), width: 0 }); });
      at(hl, now >= 0 ? { y: NAR ? Y(now + 1) - 22 : Y(now + 1) - 3, opacity: 1 } : { opacity: 0 });
      at(cl, { y1: Y(now >= 0 ? now + 1 : fi && act.length ? act[act.length - 1] + 1 : 0) + BH });
      an = tween(anim ? 700 : 0, q => { cx = lerp(fr, to, q); at(cl, { x1: x(cx), x2: x(cx) }); at(ct, { x: x(cx) }); if (now >= 0) { const a = pos[now][0]; at(R[now].r, { x: x(Math.min(a, cx)), width: Math.abs(x(cx) - x(a)) }); } });
      ct.textContent = `${fi === last ? (full() ? '模型預測' : '勾選小計') : '目前'} ${to.toFixed(2)}`; lines(calc, ...text(fi)); foot.className = fi < last ? 'm9x-hide' : '';
    }
    calcu();
    const p = player({ count: steps, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 1900 }), set = i => { fi = i; show(false); }, re = () => { p.stop(); calcu(); lk(); fi = steps() - 1; show(true); p.sync(); };
    $('#w-shap').append(row(...F.map((f, i) => check(f[0], () => on[i], v => on[i] = v, re))), p.el, calc, wrap, foot);
    const lk = lock([calc], steps, () => fi, set); fi = Motion.RM ? steps() - 1 : 0; show(false); p.sync(); autoplay(wrap, p);
  })();

  // ================= 自動化偏誤 =================
  (function () {
    const AMP = [['only', '只給一個分數'], ['red', '權威的紅色警示'], ['def', '預設值就是採納建議']], MIT = [['why', '同時顯示判斷依據'], ['unc', '顯示不確定性'], ['own', '要求先輸入自己的判斷'], ['easy', '「不採納」跟「採納」一樣容易']];
    const on = { only: true, red: true, def: true, why: false, unc: false, own: false, easy: false }, N = 4; let fi = 0, D, an = null, cur = [0, 0];
    const calc = h('div', { class: 'mv-calc' }), k = h('div'), foot = h('div'), bx = h('div'), sv = svgBox(bx, 450, 318);
    const t1 = T(sv, 6, 18, 'AI 對的 900 筆', { w: 700, c: C.good }), n1 = T(sv, 444, 18, '', { a: 'end', w: 700, c: C.good }), t2 = T(sv, 6, 214, 'AI 錯的 100 筆', { w: 700, c: C.bad }), n2 = T(sv, 444, 214, '', { a: 'end', w: 700, c: C.bad });
    const d1 = Array.from({ length: 900 }, (_, i) => s('circle', { cx: 11 + Math.floor(i / 18) * 8.75, cy: 34 + (i % 18) * 8.75, r: 3.1, 'stroke-width': 1.2, stroke: '#9cc5ac' }, sv)), d2 = Array.from({ length: 100 }, (_, i) => s('circle', { cx: 15 + Math.floor(i / 5) * 22, cy: 232 + (i % 5) * 18.5, r: 7, 'stroke-width': 2, stroke: C.bad }, sv));
    const more = () => { const r = MIT.filter(q => !on[q[0]]).map(q => ({ why: '附上依據', unc: '顯示不確定性', own: '先填自己的判斷', easy: '讓「不採納」一樣好按' })[q[0]]); return r.length ? `${r.join('、')}，${r.length > 1 ? '都' : '也'}能讓這個比例再低一些。` : AMP.some(q => on[q[0]]) ? '四項減緩做法都用上了；再拿掉左邊的放大因素，比例還會更低。' : '放大因素拿掉、減緩做法全用上，還是有人照做，所以上線後仍要定期抽查。'; };
    function calcu() { const a = AMP.filter(q => on[q[0]]).length, mm = MIT.filter(q => on[q[0]]).length, wrong = Math.max(.05, Math.min(.92, .4 + .14 * a - .08 * mm)), right = Math.max(.6, Math.min(.99, .9 + .03 * a - .02 * mm)), acc = .9, adopt = acc * right + (1 - acc) * wrong; D = { a, mm, wrong, right, adopt, r: Math.round(right * 900), w: Math.round(wrong * 100) };
      put(k, kpi(['整體採納率', pct(adopt), adopt > .95 ? 'bad' : ''], ['AI 錯的時候仍照做', pct(wrong), wrong > .5 ? 'bad' : wrong < .25 ? 'good' : ''], ['假設 AI 準確率', '90%']));
      put(foot, nt(wrong > .5 ? `AI 錯的時候，仍有 ${pct(wrong)} 的人照做。越忙、越累、越沒把握的時候越容易發生——而臨床正是這種環境。` : `目前的設計下，AI 錯時照做的比例是 ${pct(wrong)}。${more()}`, wrong > .5 ? 'bad' : ''), nt('上線後也要看：記錄有沒有採納；定期抽一批個案，比較「有系統」和「沒系統」時的決定品質。Dify 專題的聊天畫面，也適用這幾點。'), lbl('百分比為示意模型，用來呈現方向，不是研究數據。')); }
    function text(i) { const { r, w, adopt } = D;
      if (i === 0) return [B('① AI 給了 1,000 筆建議'), '假設準確率 90%：900 筆是對的，100 筆是錯的。用的人不知道哪一筆錯。'];
      if (i === 1) return [B('② AI 對的時候，人照做'), m(`900 筆中照做 ${r} 筆（${pct(D.right)}）`), '這部分是好事。'];
      if (i === 2) return [B('③ AI 錯的時候，人有沒有攔下來？'), m(`100 筆中仍照做 ${w} 筆，攔下 ${100 - w} 筆`), '紅色實心點就是跟著 AI 一起錯。'];
      return [B(`④ 只看整體採納率：${pct(adopt)}`), m(`（${r} + ${w}）÷ 1000 = ${pct(adopt)}`), '這個數字分不出是「信得有理」還是「沒有人在看」，要把 AI 錯的那 100 筆拆開看。']; }
    function show(anim) {
      if (an) an.stop(); const to = [fi >= 1 ? D.r : 0, fi >= 2 ? D.w : 0], fr = cur.slice();
      an = tween(anim ? 900 : 0, q => { cur = to.map((v, i) => lerp(fr[i], v, q)); d1.forEach((e, i) => { const f = i < cur[0] - .001 ? C.good : '#fff'; if (e._f !== f) { e._f = f; e.setAttribute('fill', f); } }); d2.forEach((e, i) => { const f = i < cur[1] - .001 ? C.bad : '#fff'; if (e._f !== f) { e._f = f; e.setAttribute('fill', f); } }); n1.textContent = fi >= 1 ? `照做 ${Math.round(q >= 1 ? D.r : cur[0])} 筆` : ''; n2.textContent = fi >= 2 ? `仍照做 ${Math.round(q >= 1 ? D.w : cur[1])} 筆` : ''; });
      lines(calc, ...text(fi)); [k, foot].forEach(e => e.className = fi < N - 1 ? 'm9x-hide' : '');
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 2600 }), set = i => { fi = i; show(false); }, re = () => { p.stop(); calcu(); lk(); fi = N - 1; show(true); p.sync(); }, cks = L => h('div', null, L.map(([q, t]) => h('div', null, check(t, () => on[q], v => on[q] = v, re))));
    $('#w-auto').append(h('div', { class: 'grid2' }, box('放大自動化偏誤', cks(AMP), { bd: 'var(--bad)' }), box('減緩自動化偏誤', cks(MIT), { bd: 'var(--good)' })), h('div', { style: { height: '8px' } }), p.el, h('div', { class: 'grid2 stage' }, h('div', null, bx, legend([['照做，AI 是對的', { background: C.good }], ['照做，但 AI 是錯的', { background: C.bad }], ['空心：沒有照做', { background: '#fff', border: '2px solid ' + GR }]])), h('div', null, calc, k)), foot);
    calcu(); const lk = lock([calc], () => N, () => fi, set); fi = Motion.RM ? N - 1 : 0; show(false); p.sync(); autoplay(bx, p);
  })();

  Motion.init({ skip: ['p19', 'p20'] });
})();
