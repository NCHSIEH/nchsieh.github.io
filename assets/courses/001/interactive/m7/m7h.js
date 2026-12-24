/* M7 第五輪（2026-12-20）：動畫與圖解補強
   w-bpe（講義 p15、63）、w-ragflow（p28–29、33–34）、w-lora（p32、63）、w-autoreg（p38–39）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (window.M7 && window.M7.COL) || ['#0d6b67', '#b45309', '#2b6cb0', '#7c3aed', '#c0392b', '#2f7d4f'];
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
     A. BPE：最常一起出現的兩個單元，就合併成一個 token（講義第 15、63 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-bpe'); if (!box) return;
    const WORDS = [['低血糖', 4], ['高血糖', 5], ['血糖值', 3], ['血壓', 4], ['高血壓', 3]];
    let seg0 = WORDS.map(([w, c]) => ({ t: [...w], c }));
    function pairs(seg) { const m = new Map(); seg.forEach(({ t, c }) => { for (let i = 0; i < t.length - 1; i++) { const k = t[i] + '|' + t[i + 1]; m.set(k, (m.get(k) || 0) + c); } }); return [...m.entries()].sort((a, b) => b[1] - a[1]); }
    const hist = [seg0.map(x => ({ t: x.t.slice(), c: x.c }))], merges = [];
    for (let r = 0; r < 5; r++) { const cur = hist[hist.length - 1], ps = pairs(cur); if (!ps.length) break; const [k, n] = ps[0], [a, b] = k.split('|');
      merges.push({ a, b, n, ps: ps.slice(0, 5) });
      hist.push(cur.map(({ t, c }) => { const o = []; for (let i = 0; i < t.length; i++) { if (i < t.length - 1 && t[i] === a && t[i + 1] === b) { o.push(a + b); i++; } else o.push(t[i]); } return { t: o, c }; })); }
    const tokCount = seg => seg.reduce((s0, { t, c }) => s0 + t.length * c, 0);
    const W = 860, H = 360, sv = svgBox(wrap(), W, H), sq = seq();
    T(sv, 24, 24, '語料（每個詞出現的次數）', { fs: 12.5, w: 700 });
    const rowG = s('g', null, sv), pairG = s('g', null, sv);
    T(sv, 470, 24, '相鄰兩個單元一起出現幾次（前 5 名）', { fs: 12.5, w: 700 });
    const st1 = T(sv, 24, 300, '', { fs: 14, w: 700 }), st2 = T(sv, 24, 324, '', { fs: 12.5 }), cnt = T(sv, W - 24, 300, '', { a: 'end', fs: 14, w: 700, mono: true, c: C.accent });
    const vocab = T(sv, 24, 350, '', { fs: 12, c: 'var(--muted)' });
    function drawRows(seg, hiA, hiB) {
      rowG.innerHTML = '';
      seg.forEach(({ t, c }, r) => { const y = 40 + r * 46; T(rowG, 24, y + 24, '×' + c, { fs: 12.5, w: 700, c: 'var(--muted)', mono: true });
        let x = 70; t.forEach((tok, i) => { const hit = hiA && ((tok === hiA && t[i + 1] === hiB) || (tok === hiB && t[i - 1] === hiA)); const wd = tok.length * 20 + 18;
          R(rowG, x, y, wd, 34, { f: hit ? '#fdf1e2' : tok.length > 1 ? C.soft : '#fff', st: hit ? C.amber : tok.length > 1 ? C.accent : C.line, sw: hit ? 2 : 1.2, rx: 6 }); T(rowG, x + wd / 2, y + 23, tok, { a: 'middle', fs: 16, w: 700 }); x += wd + 6; }); });
    }
    function drawPairs(ps) { pairG.innerHTML = ''; const mx = ps.length ? ps[0][1] : 1; ps.forEach(([k, n], i) => { const y = 40 + i * 46, [a, b] = k.split('|'); T(pairG, 470, y + 23, `${a} ＋ ${b}`, { fs: 14, w: 700 }); R(pairG, 590, y + 6, n / mx * 200, 22, { f: i === 0 ? C.amber : '#c9ced4', st: 'none', rx: 4 }); T(pairG, 590 + n / mx * 200 + 8, y + 23, n, { fs: 13, w: 700, mono: true, c: i === 0 ? C.amber : 'var(--muted)' }); }); }
    function play() {
      drawRows(hist[0]); pairG.innerHTML = ''; st1.textContent = '起點：每個字都是一個單元'; st2.textContent = ''; cnt.textContent = `總 token 數 ${tokCount(hist[0])}`; vocab.textContent = '詞表：低、高、血、糖、值、壓';
      const voc = ['低', '高', '血', '糖', '值', '壓'], steps = [900];
      merges.forEach((m, k) => {
        steps.push(next => { drawPairs(m.ps); drawRows(hist[k], m.a, m.b); st1.textContent = `第 ${k + 1} 輪：數所有相鄰的組合`; st2.textContent = `「${m.a}＋${m.b}」一起出現 ${m.n} 次，最多 → 合併成「${m.a + m.b}」`; return tween(900, () => {}, next); }, 500,
          next => { drawRows(hist[k + 1]); voc.push(m.a + m.b); cnt.textContent = `總 token 數 ${tokCount(hist[k + 1])}`; vocab.textContent = '詞表：' + voc.join('、'); return tween(500, () => {}, next); }, 500);
      });
      steps.push(next => { st1.textContent = `合併 ${merges.length} 輪：${tokCount(hist[0])} → ${tokCount(hist[hist.length - 1])} 個 token`; st2.textContent = '常見的詞變成一個 token；少見的字組仍然拆開'; next(); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('BPE 每一輪只做一件事：數出哪兩個相鄰單元最常一起出現，就把它們合併成一個新 token，加進詞表。常用詞（如「血糖」）很快就變成一個 token，少見的組合仍然拆成單字。所以同一段中文要幾個 token，看模型的詞表學過多少中文：講義第 15 頁的例句，GPT-4 要 25 個，GPT-4o 只要 17 個。'),
      src('語料為示意；講義第 63 頁用兩份長照教學文本實算：合併 400 次後，token 數從 4,900 降到 2,578（原來的 52.6%）。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. RAG 一次走完：嵌入 → 比相似度 → 過門檻 → 放進提示詞 → 回答或拒答（講義第 28–29、33–34 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-ragflow'); if (!box) return;
    const KB = [['A', '糖尿病的血糖監測方式', [.7, .7, .1, .1], '飯前血糖 80–130 mg/dL 為一般目標；偏高時應記錄並告知醫護。'], ['B', '長照給付額度標準', [.1, 0, .9, .4], '依失能等級核定每月給付額度。'], ['C', '低鹽飲食衛教單', [.2, .9, .1, 0], '每日鈉攝取建議低於 2,000 毫克。']];
    const QS = [['病人的血糖偏高', [.8, .6, .1, 0], 'ok'], ['長照機構的停車費多少？', [0, 0, .3, .9], 'trap'], ['火星的天氣如何？', [0, .05, 0, .05], 'none']];
    const THR = .5, cos = (a, b) => { const d = a.reduce((s0, v, i) => s0 + v * b[i], 0), na = Math.hypot(...a), nb = Math.hypot(...b); return na && nb ? d / na / nb : 0; };
    const W = 860, H = 440, sv = svgBox(wrap(), W, H), sq = seq();
    const qBox = R(sv, 20, 20, 250, 70, { f: '#fbfaf6', st: C.blue, sw: 1.5 }); T(sv, 30, 40, '使用者問題', { fs: 11.5, c: 'var(--muted)' });
    const qT = T(sv, 30, 64, '', { fs: 14, w: 700 }), qV = T(sv, 30, 82, '', { fs: 11, mono: true, c: C.blue });
    T(sv, 300, 40, '知識庫段落', { fs: 11.5, c: 'var(--muted)' });
    const kb = KB.map(([id, t], i) => { const y = 50 + i * 54; const r0 = R(sv, 300, y, 250, 44, { f: '#fff' }); T(sv, 310, y + 18, `段落 ${id}`, { fs: 11, c: 'var(--muted)' }); T(sv, 310, y + 36, t, { fs: 13, w: 700 });
      const bar = R(sv, 570, y + 12, 0, 20, { f: '#c9ced4', st: 'none', rx: 4 }); const v = T(sv, 576, y + 27, '', { fs: 12.5, w: 700, mono: true }); return { r0, bar, v, y }; });
    const thrX = 570 + THR * 220; L(sv, thrX, 44, thrX, 212, { c: C.bad, w: 1.8, dash: '5 4' }); T(sv, thrX + 4, 40, `門檻 ${THR.toFixed(2)}`, { fs: 11.5, w: 700, c: C.bad });
    T(sv, 570, 40, '餘弦相似度', { fs: 11.5, c: 'var(--muted)' });
    const pr = s('g', { opacity: 0 }, sv); R(pr, 20, 232, 530, 124, { f: '#f4f1ea', st: 'none' }); T(pr, 32, 252, '送進 LLM 的提示詞', { fs: 12, w: 700 });
    T(pr, 32, 274, '〔系統〕只根據下方段落回答；找不到答案就說「資料不足」。', { fs: 12 });
    const prC = T(pr, 32, 298, '', { fs: 12, c: C.accent, w: 600 }), prC2 = T(pr, 32, 320, '', { fs: 12, c: C.amber, w: 600 }), prQ = T(pr, 32, 342, '', { fs: 12 });
    const ans = s('g', { opacity: 0 }, sv); const ansR = R(ans, 20, 368, 820, 60, { f: C.soft, st: C.accent, sw: 1.5 }); const ansT = T(ans, 34, 392, '', { fs: 13.5, w: 700 }), ansS = T(ans, 34, 416, '', { fs: 12 });
    const side = T(sv, 570, 262, '', { fs: 12.5, w: 700 }), side2 = T(sv, 570, 286, '', { fs: 12 }), side3 = T(sv, 570, 308, '', { fs: 12, c: 'var(--muted)' });
    let qi = 0;
    function play() {
      const [q, qv, kind] = QS[qi], sc = KB.map(k => cos(qv, k[2])), best = sc.indexOf(Math.max(...sc)), pass = sc.map(v => v >= THR);
      qT.textContent = q; qV.textContent = ''; kb.forEach(k => { k.bar.setAttribute('width', 0); k.v.textContent = ''; k.r0.setAttribute('stroke', C.line); k.r0.setAttribute('stroke-width', 1); });
      [pr, ans].forEach(g => g.setAttribute('opacity', 0)); side.textContent = ''; side2.textContent = ''; side3.textContent = '';
      sq.run([
        next => { side.textContent = '① 問題轉成向量（嵌入）'; qV.textContent = `[${qv.join(', ')}]　（教學用 4 維）`; return tween(600, () => {}, next); }, 300,
        next => { side.textContent = '② 跟每個段落算餘弦相似度'; return tween(1100, p => kb.forEach((k, i) => { const v = Math.max(0, sc[i]) * ease(p); k.bar.setAttribute('width', v * 220); k.bar.setAttribute('fill', pass[i] ? C.accent : '#c9ced4'); k.v.setAttribute('x', 576 + v * 220); k.v.textContent = v.toFixed(3); }), next); }, 300,
        next => { side.textContent = '③ 低於門檻的濾掉'; kb.forEach((k, i) => { if (pass[i]) { k.r0.setAttribute('stroke', C.accent); k.r0.setAttribute('stroke-width', 2.2); } });
          side2.textContent = pass.some(Boolean) ? `通過：段落 ${KB.filter((_, i) => pass[i]).map(k => k[0]).join('、')}` : '沒有任何段落過門檻'; return tween(500, () => {}, next); }, 300,
        next => { side.textContent = '④ 組成提示詞'; prC.textContent = pass.some(Boolean) ? `〔段落 ${KB[best][0]}〕${KB[best][3]}` : '〔沒有取回任何段落〕'; const oth = KB.filter((_, i) => pass[i] && i !== best); prC2.textContent = oth.length ? `〔段落 ${oth.map(k => k[0]).join('、')}〕也過了門檻，一起放進來（不一定有用）` : ''; prQ.textContent = `〔問題〕${q}`; return tween(500, p => pr.setAttribute('opacity', p), next); }, 400,
        next => {
          if (kind === 'ok') { ansT.textContent = `回答：一般目標為飯前 80–130 mg/dL；偏高請記錄並告知醫護。〔出處：段落 ${KB[best][0]}〕`; ansS.textContent = '段落裡真的有答案，回答附上出處，讀者可以回頭核對'; ansR.setAttribute('fill', C.soft); ansR.setAttribute('stroke', C.accent); side3.textContent = ''; }
          else if (kind === 'trap') { ansT.textContent = '回答：資料不足——知識庫裡沒有停車費的資訊。'; ansS.textContent = `段落 B 相似度 ${sc[1].toFixed(2)} 過了門檻，但內容只講給付額度：「像」不等於「有答案」`; ansR.setAttribute('fill', '#fdf1e2'); ansR.setAttribute('stroke', C.amber); side3.textContent = '過門檻後仍要核對內容'; }
          else { ansT.textContent = '回答：資料不足——這個問題不在知識庫範圍內。'; ansS.textContent = '沒有段落過門檻；系統提示要求拒答，而不是讓模型自己編'; ansR.setAttribute('fill', '#fdecea'); ansR.setAttribute('stroke', C.bad); side3.textContent = ''; }
          side.textContent = '⑤ LLM 回答或拒答'; return tween(500, p => ans.setAttribute('opacity', p), next); }
      ]);
    }
    const qb = QS.map(([q], i) => btn(['問題 1：有答案', '問題 2：像，但沒答案', '問題 3：完全無關'][i], () => { qi = i; qb.forEach((b, j) => b.classList.toggle('primary', j === i)); play(); }));
    qb[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, ...qb), sv.parentNode,
      note('RAG 沒有改變模型本身，而是在回答前先從知識庫找出最接近的段落，放進提示詞，要它只根據這些段落回答。模型不一定每次照做，所以仍要測試。三個問題對應三種結局：有答案就附出處回答；相似度過了門檻但段落裡沒有答案，要說資料不足；完全找不到就直接拒答。'),
      src('查詢 Q 與段落 A、B 的 4 維向量和門檻 0.50 同講義第 28 頁（cos(Q,A) = 0.985、cos(Q,B) = 0.171）；段落 C 與問題 2、3 為示意。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. LoRA：凍結大矩陣，只訓練兩個細長的小矩陣（講義第 32、63 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-lora'); if (!box) return;
    const M = 4096, N = 4096, RS = [1, 2, 4, 8, 16, 32, 64];
    const W = 860, H = 340, sv = svgBox(wrap(), W, H), sq = seq();
    const S = 220, X0 = 40, Y0 = 50, sc = S / M;
    R(sv, X0, Y0, S, S, { f: '#e5e7eb', st: '#8a929c', sw: 1.5, rx: 2 });
    T(sv, X0 + S / 2, Y0 + S / 2 - 6, 'W₀', { a: 'middle', fs: 24, w: 700, c: '#5d6774' }); T(sv, X0 + S / 2, Y0 + S / 2 + 18, '4,096 × 4,096', { a: 'middle', fs: 12, mono: true, c: '#5d6774' });
    T(sv, X0 + S / 2, Y0 + S / 2 + 40, '凍結，不更新', { a: 'middle', fs: 12, w: 700, c: '#5d6774' });
    T(sv, X0 + S + 22, Y0 + S / 2 + 8, '＋', { a: 'middle', fs: 26, w: 700 });
    const BX = X0 + S + 46;
    const bR = R(sv, BX, Y0, 4, S, { f: C.amber, st: 'none', rx: 1 }), bT = T(sv, BX, Y0 - 8, 'B', { fs: 14, w: 700, c: C.amber });
    const xT = T(sv, 0, Y0 + S / 2 + 6, '×', { a: 'middle', fs: 20, w: 700 });
    const aR = R(sv, 0, Y0 + S / 2 - 2, S, 4, { f: C.accent, st: 'none', rx: 1 }), aT = T(sv, 0, Y0 + S / 2 - 10, 'A', { fs: 14, w: 700, c: C.accent });
    const dimT = T(sv, BX, Y0 + S + 22, '', { fs: 12, mono: true });
    const glow = s('g', null, sv);
    const RX = 640;
    const pT = T(sv, RX, 70, '', { fs: 13, w: 700 }), p1 = T(sv, RX, 98, '', { fs: 22, w: 700, mono: true, c: C.accent }), p2 = T(sv, RX, 124, '', { fs: 12.5 });
    const barBg = R(sv, RX, 140, 200, 16, { f: '#f4f1ea', st: 'none', rx: 3 }), bar = R(sv, RX, 140, 0, 16, { f: C.accent, st: 'none', rx: 3 });
    T(sv, RX, 176, '全矩陣 16,777,216 個權重', { fs: 11.5, c: 'var(--muted)' });
    const st = T(sv, X0, 322, '', { fs: 12.5 });
    let r = 8;
    function layout(rr) {
      const bw = Math.max(3, rr * sc * 6), ah = Math.max(3, rr * sc * 6);
      bR.setAttribute('width', bw); bT.setAttribute('x', BX + bw / 2 - 4);
      const ax = BX + bw + 36; xT.setAttribute('x', BX + bw + 18); aR.setAttribute('x', ax); aR.setAttribute('y', Y0 + S / 2 - ah / 2); aR.setAttribute('height', ah); aT.setAttribute('x', ax + S / 2 - 4); aT.setAttribute('y', Y0 + S / 2 - ah / 2 - 8);
      dimT.textContent = `B：4,096 × ${rr}　A：${rr} × 4,096（示意放大 6 倍）`;
      const par = rr * (M + N), pct = par / (M * N) * 100;
      pT.textContent = `秩 r = ${rr}：要訓練的參數`; p1.textContent = par.toLocaleString(); p2.textContent = `只有原矩陣的 ${pct.toFixed(3)}%`; bar.setAttribute('width', Math.max(1.5, 200 * Math.min(1, pct / 3.2)));
      return { bw, ax };
    }
    function play() {
      glow.innerHTML = ''; const { bw, ax } = layout(r);
      st.textContent = '訓練時：梯度只流進 A 和 B，W₀ 完全不動';
      sq.run([300, next => tween(1600, p => { glow.innerHTML = ''; const k = Math.floor(p * 6); for (let i = 0; i < 3; i++) { const yy = Y0 + ((k * 37 + i * 71) % S); CI(glow, BX + bw / 2, yy, 3.5, { f: C.amber, op: .8 }); CI(glow, ax + ((k * 53 + i * 89) % S), Y0 + S / 2, 3.5, { f: C.accent, op: .8 }); } }, next),
        next => { glow.innerHTML = ''; st.textContent = '推論時：把 B×A 加回 W₀（W = W₀ + BA），推論時不會變慢；也可以只存 A、B 當外掛'; next(); }]);
    }
    const rb = RS.map(v => btn(`r = ${v}`, () => { r = v; rb.forEach(b => b.classList.toggle('primary', b === rb[RS.indexOf(v)])); play(); }));
    rb[3].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap' } }, ...rb), sv.parentNode,
      note('LoRA 不動原本 4,096 × 4,096 的大矩陣，只另外訓練兩個細長的小矩陣 B（4,096 × r）和 A（r × 4,096），兩者相乘就是對原矩陣的修正量。r = 8 時只要 65,536 個參數，約原矩陣的 0.391%。r 越大，能學的修正越細，參數也越多。'),
      src('數字同講義第 63 頁 C 欄（單一投影矩陣、未計偏置與優化器狀態）。多層模型要逐個矩陣計算後加總（Hu et al., 2021）。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 一個字一個字往下接：自回歸生成與幻覺（講義第 38–39 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-autoreg'); if (!box) return;
    const CASES = {
      A: { ctx: '（沒有提供檢驗報告）', steps: [[['128', .31], ['正常', .22], ['偏高', .18], ['140', .11], ['其他', .18]], [[' mg/dL', .58], ['，', .21], ['。', .12], ['其他', .09]], [['，', .46], ['。', .38], ['其他', .16]], [['屬於', .41], ['表示', .2], ['建議', .17], ['其他', .22]], [['正常', .48], ['偏高', .3], ['其他', .22]], [['範圍', .7], ['值', .12], ['其他', .18]]] },
      B: { ctx: '〔RAG 取回〕今日檢驗報告：飯前血糖 182 mg/dL', steps: [[['182', .86], ['偏高', .08], ['128', .02], ['正常', .02], ['其他', .02]], [[' mg/dL', .9], ['，', .06], ['其他', .04]], [['，', .55], ['。', .35], ['其他', .1]], [['屬於', .44], ['高於', .3], ['其他', .26]], [['偏高', .74], ['正常', .08], ['其他', .18]], [['範圍', .6], ['，', .2], ['其他', .2]]] }
    };
    const W = 860, H = 370, sv = svgBox(wrap(), W, H), sq = seq();
    const ctxT = T(sv, 24, 30, '', { fs: 12.5, c: 'var(--muted)' });
    R(sv, 20, 44, 820, 54, { f: '#fbfaf6', st: C.line });
    const outG = s('g', null, sv);
    const barG = s('g', null, sv); T(sv, 24, 132, '下一個 token 的機率（Temperature = 0：每次都挑最高的）', { fs: 12.5, w: 700 });
    const st1 = T(sv, 24, 330, '', { fs: 13.5, w: 700 }), st2 = T(sv, 24, 354, '', { fs: 12.5 });
    let cs = 'A';
    function play() {
      const C0 = CASES[cs]; ctxT.textContent = '上下文：' + C0.ctx; outG.innerHTML = ''; barG.innerHTML = ''; st1.textContent = ''; st2.textContent = '';
      let x = 34; const put = (t, col) => { const w0 = [...t].reduce((a, ch) => a + (/[\x00-\x7f]/.test(ch) ? 10 : 20), 0) + 4; const g = T(outG, x, 80, t, { fs: 20, w: 700, c: col, op: 0 }); x += w0; return g; };
      put('病人的血糖值為', 'var(--ink)').setAttribute('opacity', 1);
      const steps = [500];
      C0.steps.forEach((dist, k) => {
        steps.push(next => { barG.innerHTML = ''; dist.forEach(([t, p], i) => { const y = 146 + i * 30, top = i === 0; T(barG, 120, y + 18, t.trim(), { a: 'end', fs: 14, w: 700, c: top ? (cs === 'A' && k === 0 ? C.bad : C.accent) : 'var(--muted)' });
            const b = R(barG, 130, y + 4, 0, 20, { f: top ? (cs === 'A' && k === 0 ? C.bad : C.accent) : '#c9ced4', st: 'none', rx: 3 }); const v = T(barG, 136, y + 19, '', { fs: 12, mono: true, w: 700 }); b._p = p; b._v = v; });
            st1.textContent = `第 ${k + 1} 步：只看「接下去順不順」`; st2.textContent = k === 0 ? (cs === 'A' ? '沒有任何人量過血糖，但「128」最像會出現在這裡的東西' : '上下文裡有 182，Attention 直接把它的機率拉到最高') : '';
            return tween(600, p => barG.querySelectorAll('rect').forEach(b => { b.setAttribute('width', b._p * 420 * ease(p)); b._v.setAttribute('x', 136 + b._p * 420 * ease(p)); b._v.textContent = (b._p * ease(p)).toFixed(2); }), next); }, 400,
          next => { const g = put(dist[0][0], k === 0 ? (cs === 'A' ? C.bad : C.accent) : 'var(--ink)'); return tween(350, p => g.setAttribute('opacity', p), next); }, 250);
      });
      steps.push(next => {
        if (cs === 'A') { st1.textContent = '結果：一句通順、語氣篤定，但數字是編的'; st2.textContent = `第一步選到虛構數值的機率合計 0.42（128 的 0.31 ＋ 140 的 0.11）；Temperature = 0 也只是每次都穩定地猜 128`; }
        else { st1.textContent = '結果：數字來自上下文，判讀也跟著改變'; st2.textContent = '但如果知識庫查不到報告，系統提示必須規定回答「目前無檢驗紀錄」，不能退回左邊的情況'; }
        next(); });
      sq.run(steps);
    }
    const cb = [btn('情境 A：沒有給資料', () => { cs = 'A'; cb[0].classList.add('primary'); cb[1].classList.remove('primary'); play(); }), btn('情境 B：RAG 取回檢驗報告', () => { cs = 'B'; cb[1].classList.add('primary'); cb[0].classList.remove('primary'); play(); })];
    cb[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, ...cb), sv.parentNode,
      note('LLM 生成文字就是一直重複同一件事：根據前面所有字，算出下一個 token 的機率，挑一個接上去，再把它當成新的上下文。它沒有「這是真的嗎」這一步，只有「接下去順不順」。所以沒給資料時，可能用肯定的語氣寫出一個沒人量過的血糖值。'),
      src('第一步的機率同講義第 39 頁兩個情境；之後各步的機率為示意。'));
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
