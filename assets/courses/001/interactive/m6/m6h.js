/* M6 第五輪（2026-12-20）：動畫與圖解補強
   w-mmanim（講義 p16–17）、w-tfidfanim（p23）、w-ngramslide（p27）、w-vecspace（p69）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M6 && window.M6.COL) || ['#0e7a84', '#c8561b', '#2c67b5', '#6b49a8', '#bc3838', '#2c7a4b'];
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
     A. 最大匹配法斷詞：自訂詞典改變了什麼（講義第 16–17 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-mmanim'); if (!box) return;
    const BASE = ['病人', '主訴', '脫垂', '合併', '心房', '顫動', '否認', '胸痛', '慢性', '阻塞', '肺病', '需要', '胃管', '灌食', '壓力', '損傷', '傷口', '滲液', '增加', '糖化', '血色素', '偏高', '注意', '血糖', '有'];
    const CUSTOM = ['二尖瓣脫垂', '心房顫動', '慢性阻塞性肺病', '鼻胃管', '壓力性損傷', '糖化血色素', '低血糖'];
    const SENT = ['病人主訴二尖瓣脫垂合併心房顫動，否認胸痛', '慢性阻塞性肺病病人需要鼻胃管灌食', '病人有壓力性損傷，傷口滲液增加', '糖化血色素偏高，注意低血糖'];
    const MAXL = 7;
    function fmm(s0, useC) {
      const D = new Set(useC ? BASE.concat(CUSTOM) : BASE), out = []; let i = 0;
      while (i < s0.length) {
        const tries = []; let hit = 1;
        for (let L = Math.min(MAXL, s0.length - i); L >= 1; L--) { const w = s0.substr(i, L); const ok = L === 1 || D.has(w); tries.push([w, ok]); if (ok) { hit = L; break; } }
        const w = s0.substr(i, hit); out.push({ w, i, tries, custom: useC && CUSTOM.includes(w), single: hit === 1 && !/[，、。]/.test(w) && !BASE.includes(w) && !CUSTOM.includes(w) }); i += hit;
      }
      return out;
    }
    const W = 860, H = 330, sv = svgBox(wrap(), W, H), sq = seq();
    const CW = 38, X0 = 30;
    const charG = s('g', null, sv), winR = R(sv, 0, 30, 0, 46, { f: 'none', st: C.amber, sw: 2.5, rx: 6, op: 0 });
    const tryT = T(sv, X0, 110, '', { fs: 14, w: 700 }), tryN = T(sv, W - 30, 110, '', { a: 'end', fs: 12.5, c: 'var(--muted)' });
    T(sv, X0, 150, '斷詞結果', { fs: 12.5, w: 700 }); const chipG = s('g', null, sv);
    const lg = s('g', null, sv);
    [[C.soft, C.accent, '基本詞典命中'], ['#e3f4e8', C.good, '自訂詞典命中'], ['#fdecea', C.bad, '被切成單字（可疑）']].forEach(([f, st0, t], k) => { R(lg, X0 + k * 180, 270, 16, 16, { f, st: st0, rx: 3 }); T(lg, X0 + k * 180 + 22, 283, t, { fs: 12 }); });
    const sum = T(sv, X0, 316, '', { fs: 12.5, w: 700 });
    let si = 0, useC = false;
    function play() {
      const s0 = SENT[si], res = fmm(s0, useC);
      charG.innerHTML = ''; chipG.innerHTML = ''; winR.setAttribute('opacity', 0); tryT.textContent = ''; tryN.textContent = ''; sum.textContent = '';
      [...s0].forEach((ch, k) => { R(charG, X0 + k * CW, 34, CW - 4, 38, { f: '#f7faff', st: C.line, rx: 4 }); T(charG, X0 + k * CW + (CW - 4) / 2, 60, ch, { a: 'middle', fs: 18, w: 600 }); });
      let cx = X0, cy = 168, nTry = 0; const steps = [300];
      res.forEach(tok => {
        tok.tries.forEach(([w, ok]) => steps.push(next => {
          nTry++; winR.setAttribute('opacity', 1); winR.setAttribute('x', X0 + tok.i * CW - 2); winR.setAttribute('width', w.length * CW);
          winR.setAttribute('stroke', ok ? C.good : C.amber);
          tryT.textContent = `從第 ${tok.i + 1} 字起試 ${w.length} 字：「${w}」${ok ? (w.length > 1 ? '　✓ 詞典裡有' : '　單字收下') : '　✗ 不在詞典'}`;
          tryT.setAttribute('style', `font-size:14px;font-weight:700;fill:${ok ? C.good : 'var(--ink)'}`); tryN.textContent = `已比對 ${nTry} 次`;
          return tween(ok ? 380 : (tok.tries.length > 4 ? 110 : 220), () => {}, next);
        }));
        steps.push(next => {
          const w = tok.w, wd = Math.max(30, w.length * 19 + 16); if (cx + wd > W - 30) { cx = X0; cy += 46; }
          const isP = /[，、。]/.test(w), f = tok.custom ? '#e3f4e8' : tok.single ? '#fdecea' : isP ? '#fff' : C.soft, st0 = tok.custom ? C.good : tok.single ? C.bad : isP ? C.line : C.accent;
          const g = s('g', { opacity: 0 }, chipG); R(g, cx, cy, wd, 34, { f, st: st0, sw: 1.5, rx: 6 }); T(g, cx + wd / 2, cy + 23, w, { a: 'middle', fs: 15, w: 700, c: tok.single ? C.bad : 'var(--ink)' });
          cx += wd + 8; return tween(220, p => g.setAttribute('opacity', p), next);
        });
      });
      steps.push(next => { winR.setAttribute('opacity', 0); const nS = res.filter(t => t.single).length, nC = res.filter(t => t.custom).length;
        tryT.textContent = useC ? '用「基本＋自訂」詞典斷完' : '只用基本詞典斷完';
        sum.textContent = `共 ${res.length} 個詞；可疑單字 ${nS} 個${useC ? `；自訂詞典命中 ${nC} 個` : ''}`; next(); });
      sq.run(steps);
    }
    const sb = SENT.map((t, k) => btn(`例 ${k + 1}`, () => { si = k; sb.forEach((b, j) => b.classList.toggle('primary', j === k)); play(); }));
    const db = [btn('只用基本詞典', () => { useC = false; db[0].classList.add('primary'); db[1].classList.remove('primary'); play(); }), btn('＋ 7 個醫療自訂詞', () => { useC = true; db[1].classList.add('primary'); db[0].classList.remove('primary'); play(); })];
    sb[0].classList.add('primary'); db[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, ...sb, h('span', { style: { width: '12px' } }), ...db), sv.parentNode,
      note('正向最大匹配法從左邊開始，先拿最長的 7 個字去查詞典，查不到就少一個字再查，直到查到為止（剩一個字就直接收下）。「二尖瓣脫垂」不在基本詞典裡，只能被切成「二｜尖｜瓣｜脫垂」；加進自訂詞典後，第一次就整段命中。換其他例句、切換詞典比較看看。'),
      src('例句、基本詞典的切法與 7 個自訂醫療詞同講義第 17 頁。jieba、CKIP 實際會用統計或模型挑切法，這裡只示範最大匹配的原理。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. TF-IDF 一步步算：df → idf → tf×idf → L2 正規化（講義第 23 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-tfidfanim'); if (!box) return;
    const DOCS = [['病人', '主訴', '胸痛', '三', '天'], ['病人', '主訴', '頭痛', '兩', '天'], ['病人', '否認', '胸痛', '但', '有', '頭痛'], ['護理', '指導', '衛教', '出院', '用藥']];
    const TERMS = ['病人', '主訴', '胸痛', '三', '天'], N = 4;
    const df = TERMS.map(t => DOCS.filter(d => d.includes(t)).length), idf = df.map(d => Math.log((1 + N) / (1 + d)) + 1);
    const norm = Math.sqrt(idf.reduce((a, v) => a + v * v, 0)), wN = idf.map(v => v / norm);
    const W = 860, H = 420, sv = svgBox(wrap(), W, H), sq = seq();
    const chips = DOCS.map((d, r) => { T(sv, 24, 40 + r * 38, 'D' + (r + 1), { fs: 13, w: 700, c: r ? 'var(--muted)' : C.accent }); let x = 60; return d.map(w => { const wd = w.length * 17 + 18; const g = { r: R(sv, x, 22 + r * 38, wd, 28, { f: '#fff', st: C.line, rx: 5 }), w }; T(sv, x + wd / 2, 41 + r * 38, w, { a: 'middle', fs: 13.5, w: 600 }); x += wd + 6; return g; }); });
    const RX = 470;
    const st1 = T(sv, RX, 36, '', { fs: 14, w: 700 }), st2 = T(sv, RX, 60, '', { fs: 12.5 }), st3 = T(sv, RX, 82, '', { fs: 12.5, mono: true, c: C.amber });
    T(sv, RX, 120, '平滑 idf = ln((1+N)/(1+df)) + 1，N = 4', { fs: 12, c: 'var(--muted)', mono: true });
    /* 下方：D1 五個詞的長條 */
    const BY = 200, BH = 34, BX = 150, BW = 520, sc = BW / 2.1;
    T(sv, 24, BY - 18, 'D1 五個詞的權重', { fs: 13, w: 700 });
    const bars = TERMS.map((t, k) => { const y = BY + k * (BH + 6); T(sv, BX - 12, y + 23, t, { a: 'end', fs: 14, w: 700 }); const dT = T(sv, 96, y + 23, '', { a: 'end', fs: 11.5, c: 'var(--muted)' });
      const b = R(sv, BX, y + 4, 0, BH - 8, { f: '#c9ced4', st: 'none', rx: 4 }); const v = T(sv, BX + 6, y + 23, '', { fs: 12.5, w: 700, mono: true }); return { b, v, dT }; });
    const nl = T(sv, BX, BY + 5 * (BH + 6) + 18, '', { fs: 12.5, w: 700, c: C.bad });
    const setBar = (k, val, col, label) => { const w = val * sc; bars[k].b.setAttribute('width', w); bars[k].b.setAttribute('fill', col); bars[k].v.setAttribute('x', BX + w + 8); bars[k].v.textContent = label; };
    function play() {
      chips.forEach(r => r.forEach(c => { c.r.setAttribute('fill', '#fff'); c.r.setAttribute('stroke', C.line); })); bars.forEach(b => { b.b.setAttribute('width', 0); b.v.textContent = ''; b.dT.textContent = ''; }); nl.textContent = '';
      const steps = [next => { st1.textContent = '① 數 df：每個詞出現在幾篇？'; st2.textContent = 'D1 的每個詞 tf 都是 1，差別全在 idf'; st3.textContent = ''; next(); }, 400];
      TERMS.forEach((t, k) => steps.push(next => {
        chips.forEach(r => r.forEach(c => { const on = c.w === t; c.r.setAttribute('fill', on ? '#fdf0e7' : '#fff'); c.r.setAttribute('stroke', on ? C.amber : C.line); }));
        bars[k].dT.textContent = `df = ${df[k]}`; st3.textContent = `「${t}」出現在 ${df[k]} 篇 → idf = ln(5/${1 + df[k]}) + 1 = ${idf[k].toFixed(3)}`;
        return tween(500, p => setBar(k, idf[k] * ease(p), C.amber, (idf[k] * ease(p)).toFixed(3)), next);
      }, 450));
      steps.push(next => { chips.forEach(r => r.forEach(c => { c.r.setAttribute('fill', '#fff'); c.r.setAttribute('stroke', C.line); }));
        st1.textContent = '② tf × idf（tf 都是 1，所以就等於 idf）'; st2.textContent = '越少文件出現的詞，權重越高'; st3.textContent = '「病人」三篇都有 → 1.223 最低'; next(); }, 1200,
        next => { st1.textContent = '③ L2 正規化：除以向量長度'; st2.textContent = '讓長病歷、短紀錄可以公平比較'; st3.textContent = `長度 = √(1.916² + 3×1.511² + 1.223²) = ${norm.toFixed(3)}`;
          return tween(1000, p => TERMS.forEach((t, k) => setBar(k, lerp(idf[k], wN[k], ease(p)), C.accent, lerp(idf[k], wN[k], ease(p)).toFixed(3))), next); },
        next => { nl.textContent = `「三」${wN[3].toFixed(3)} 拿到最高權重——只因為它最稀有，不代表最重要`; next(); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('TF-IDF 只看「多常出現」與「多少篇都有」：4 篇裡有 3 篇出現的「病人」權重最低，只在 D1 出現的「三」反而最高。L2 正規化之後，每篇病歷都變成長度 1 的向量，兩篇的內積就是餘弦相似度。稀有不等於重要——數字、時間這類詞要另外決定怎麼處理。'),
      src(`四篇語料、平滑公式與數字同講義第 23 頁（驗算：病人 ${wN[0].toFixed(3)}、主訴／胸痛／天 ${wN[1].toFixed(3)}、三 ${wN[3].toFixed(3)}）。`));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. N-gram 滑動視窗（講義第 27 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-ngramslide'); if (!box) return;
    const TOK = ['病人', '否認', '胸痛', '但', '有', '頭痛'];
    const W = 860, H = 300, sv = svgBox(wrap(), W, H), sq = seq();
    const tw = 96, X0 = 60;
    TOK.forEach((t, i) => { R(sv, X0 + i * (tw + 10), 30, tw, 44, { f: '#f7faff', st: C.line, rx: 6 }); T(sv, X0 + i * (tw + 10) + tw / 2, 58, t, { a: 'middle', fs: 17, w: 700 }); });
    const win = R(sv, 0, 24, 0, 56, { f: 'none', st: C.amber, sw: 3, rx: 8, op: 0 });
    const lab = T(sv, X0, 108, '', { fs: 13.5, w: 700 }), chipG = s('g', null, sv);
    const st = T(sv, X0, 282, '', { fs: 12.5 });
    let NG = 2;
    function play() {
      chipG.innerHTML = ''; win.setAttribute('opacity', 0); const n = NG, cnt = TOK.length - n + 1; let cx = X0, cy = 128;
      lab.textContent = `${n}-gram：視窗寬 ${n} 個詞，一次往右移一格`; st.textContent = '';
      const steps = [300];
      for (let i = 0; i < cnt; i++) steps.push(next => {
        win.setAttribute('opacity', 1); win.setAttribute('x', X0 + i * (tw + 10) - 5); win.setAttribute('width', n * tw + (n - 1) * 10 + 10);
        const g = TOK.slice(i, i + n).join('_'), star = g.includes('否認_胸痛'), wd = g.length * 15 + 26;
        if (cx + wd > W - 30) { cx = X0; cy += 48; }
        const cg = s('g', { opacity: 0 }, chipG); R(cg, cx, cy, wd, 36, { f: star ? '#fdf0e7' : C.soft, st: star ? C.amber : C.accent, sw: star ? 2 : 1.2, rx: 6 }); T(cg, cx + wd / 2, cy + 24, (star ? '★ ' : '') + g, { a: 'middle', fs: 14, w: 700 }); cx += wd + 10;
        return tween(n === 1 ? 300 : 450, p => cg.setAttribute('opacity', p), next);
      }, 250);
      steps.push(next => { win.setAttribute('opacity', 0);
        st.textContent = n === 1 ? '6 個特徵；「否認」和「胸痛」各自獨立，看不出誰修飾誰' : n === 2 ? '5 個特徵；★「否認_胸痛」成為一個特徵——否定被保留下來' : '4 個特徵；每個都很細碎，換一個字就對不上，容易過擬合'; next(); });
      sq.run(steps);
    }
    const nb = [1, 2, 3].map(v => btn(['Unigram（n=1）', 'Bigram（n=2）', 'Trigram（n=3）'][v - 1], () => { NG = v; nb.forEach((b, i) => b.classList.toggle('primary', i === v - 1)); play(); }));
    nb[1].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, ...nb), sv.parentNode,
      note('N-gram 就是一個寬度 n 的視窗沿著句子滑：n = 1 只看單詞，n = 2 把相鄰兩個詞綁在一起，所以「否認_胸痛」和「胸痛」變成不同特徵。代價是特徵數暴增、多數組合只出現一次——實務上用 unigram＋bigram，並只留至少出現在 3 篇的 bigram。'),
      src('例句為講義第 23 頁的 D3「病人 否認 胸痛 但 有 頭痛」；三種切法的比較同講義第 27 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 從 TF-IDF 的獨立欄位到詞向量空間（講義第 69 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-vecspace'); if (!box) return;
    const WD = ['醫師', '醫生', '護理師', '住院', '出院'];
    const EMB = [[.58, .72], [.80, .44], [.30, .62], [-.55, .38], [-.66, .12]];
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const OX = 230, OY = 200, Rr = 140;
    const ax = WD.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / WD.length; return [Math.cos(a), Math.sin(a)]; });
    const axG = s('g', null, sv);
    ax.forEach(([c, s0]) => L(axG, OX, OY, OX + c * (Rr + 20), OY + s0 * (Rr + 20), { c: '#cdd8e8', w: 1.2, dash: '4 3' }));
    const gridG = s('g', { opacity: 0 }, sv); L(gridG, OX - 170, OY, OX + 170, OY, { c: '#cdd8e8', w: 1 }); L(gridG, OX, OY - 170, OX, OY + 170, { c: '#cdd8e8', w: 1 });
    const linkG = s('g', null, sv);
    const pts = WD.map((w, i) => ({ c: CI(sv, 0, 0, 9, { f: i < 2 ? C.accent : i === 2 ? C.blue : C.amber, st: '#fff', sw: 1.5 }), t: T(sv, 0, 0, w, { fs: 14, w: 700, a: i === 2 ? 'end' : 'start' }) }));
    const place = t => WD.forEach((_, i) => { const a = [OX + ax[i][0] * Rr, OY + ax[i][1] * Rr], b = [OX + EMB[i][0] * 200, OY - EMB[i][1] * 200]; const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); pts[i].c.setAttribute('cx', x); pts[i].c.setAttribute('cy', y); pts[i].t.setAttribute('x', x + (i === 2 ? -12 : 12)); pts[i].t.setAttribute('y', y - 8); });
    const RX = 470, st1 = T(sv, RX, 44, '', { fs: 15, w: 700 }), st2 = T(sv, RX, 70, '', { fs: 12.5 }), st3 = T(sv, RX, 92, '', { fs: 12.5 });
    const cosG = s('g', null, sv); T(cosG, RX, 140, '「醫師」與「醫生」的餘弦相似度', { fs: 12.5, w: 700 });
    const cbar = R(cosG, RX, 152, 0, 22, { f: C.accent, st: 'none', rx: 4 }); R(cosG, RX, 152, 340, 22, { f: 'none', st: C.line, rx: 4 }); const cval = T(cosG, RX + 350, 168, '', { fs: 14, w: 700, mono: true });
    T(cosG, RX, 194, '0', { fs: 11, c: 'var(--muted)' }); T(cosG, RX + 340, 194, '1', { a: 'end', fs: 11, c: 'var(--muted)' });
    const warn = s('g', { opacity: 0 }, sv); R(warn, RX, 230, 370, 96, { f: '#fdf0e7', st: C.amber });
    ['詞向量是從大量語料的共現統計學來的', '意思相近 → 常出現在相似的上下文 → 位置相近', '這是 M7 的主題；位置與數值這裡只是示意'].forEach((t, k) => T(warn, RX + 12, 254 + k * 24, t, { fs: 12.5, w: k ? 400 : 700, c: k ? 'var(--ink)' : C.amber }));
    const cosE = (() => { const [a, b] = [EMB[0], EMB[1]]; return (a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b); })();
    function play() {
      place(0); axG.setAttribute('opacity', 1); gridG.setAttribute('opacity', 0); linkG.innerHTML = ''; warn.setAttribute('opacity', 0); cbar.setAttribute('width', 0); cval.textContent = '0.00';
      sq.run([
        next => { st1.textContent = 'M6：每個詞是獨立的一欄'; st2.textContent = '五個詞＝五個互相垂直的方向'; st3.textContent = '「醫師」和「醫生」沒有任何共同的欄位'; next(); }, 1600,
        next => { st1.textContent = 'M7：詞變成低維空間裡的點'; st2.textContent = '從大量文字學出每個詞的座標'; st3.textContent = '意思相近的詞，位置就靠近';
          return tween(1500, p => { const e = ease(p); place(e); axG.setAttribute('opacity', 1 - e); gridG.setAttribute('opacity', e); cbar.setAttribute('width', 340 * cosE * e); cval.textContent = (cosE * e).toFixed(2); }, next); }, 300,
        next => { const a = [OX + EMB[0][0] * 200, OY - EMB[0][1] * 200], b = [OX + EMB[1][0] * 200, OY - EMB[1][1] * 200]; L(linkG, a[0], a[1], b[0], b[1], { c: C.accent, w: 3 });
          const c2 = [OX + EMB[3][0] * 200, OY - EMB[3][1] * 200], d2 = [OX + EMB[4][0] * 200, OY - EMB[4][1] * 200]; L(linkG, c2[0], c2[1], d2[0], d2[1], { c: C.amber, w: 3 });
          st3.textContent = '醫師≈醫生；住院、出院聚在另一邊'; return tween(500, p => warn.setAttribute('opacity', p), next); }
      ]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('在 TF-IDF 裡，「醫師」與「醫生」是兩個互相垂直的欄位，餘弦相似度是 0——模型不知道它們同義。詞向量把每個詞放到一個低維空間，常在相似上下文出現的詞會被學到相近的位置，相似度就接近 1。這是 M6 和 M7 的分界線。'),
      src('座標為示意。詞向量反映的是語料中的共現規律，類比運算不保證每次都成立（講義第 69 頁）。'));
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
