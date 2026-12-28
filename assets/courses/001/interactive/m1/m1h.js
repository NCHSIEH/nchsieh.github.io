/* M1 第五輪（2026-12-20）：動畫與圖解補強
   w-bytes（第 02 節，講義 p13）、w-reshape（第 04 節，p24–25）、w-joinanim（第 05 節，p28）、
   w-dag（第 06 節，p33）、w-scaleanim（第 10 節，p60–61）
   動畫一律可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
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
  const wrap = () => h('div', { class: 'm1h-sv' });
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
  document.head.append(h('style', null, '.m1h-sv{overflow-x:auto;-webkit-overflow-scrolling:touch}@media (max-width:700px){.m1h-sv svg.chart{min-width:680px}}'));

  /* ==========================================================================
     A. 第 02 節　位元組怎麼被解碼成字（講義第 13 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-bytes'); if (!box) return;
    const BYTES = {
      utf8: [0xE8, 0x87, 0xBA, 0xE5, 0x8C, 0x97, 0xE5, 0xB8, 0x82, 0x2C, 0xE5, 0x85, 0xA7, 0xE7, 0xA7, 0x91, 0x2C, 0xE5, 0xA5, 0xB3],
      big5: [0xBB, 0x4F, 0xA5, 0x5F, 0xA5, 0xAB, 0x2C, 0xA4, 0xBA, 0xAC, 0xEC, 0x2C, 0xA4, 0x6B]
    };
    let file = 'big5', reader = 'utf8', anim = null; const out = h('div');
    let decs = {}; try { decs = { utf8: new TextDecoder('utf-8'), big5: new TextDecoder('big5') }; } catch (e) { decs = { utf8: new TextDecoder('utf-8') }; }
    // 依讀取編碼的規則把位元組分組
    function groups(bytes, enc) {
      const g = []; let i = 0;
      while (i < bytes.length) {
        const b = bytes[i]; let n = 1;
        if (enc === 'utf8') {
          if (b >= 0xF0 && b < 0xF8) n = 4; else if (b >= 0xE0) n = 3; else if (b >= 0xC0) n = 2; else n = 1;
          // 後續位元組必須是 10xxxxxx，否則只吃一個並記為無效
          let ok = i + n <= bytes.length; for (let k = 1; k < n && ok; k++) if ((bytes[i + k] & 0xC0) !== 0x80) ok = false;
          if (b >= 0x80 && b < 0xC0) ok = false;
          if (!ok) n = 1;
          const sl = bytes.slice(i, i + n), ch = (b >= 0x80 && n === 1) ? '�' : decs.utf8.decode(new Uint8Array(sl));
          g.push({ i, n, ch, bad: ch.includes('�') });
        } else {
          n = (b >= 0x81 && b <= 0xFE && i + 1 < bytes.length) ? 2 : 1;
          const sl = bytes.slice(i, i + n); let ch = '?'; try { ch = decs.big5 ? decs.big5.decode(new Uint8Array(sl)) : '?'; } catch (e) { ch = '?'; }
          g.push({ i, n, ch, bad: ch.includes('�') });
        }
        i += n;
      }
      return g;
    }
    function draw() {
      if (anim) anim.stop(); out.innerHTML = '';
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '12px' } },
        h('span', null, '檔案實際編碼　', seg([['utf8', 'UTF-8'], ['big5', 'Big5']], () => file, v => file = v, draw)),
        h('span', null, 'Read CSV 設定　', seg([['utf8', 'UTF-8'], ['big5', 'Big5']], () => reader, v => reader = v, draw))));
      const bytes = BYTES[file], G = groups(bytes, reader);
      const W = 840, H = 230, bw = 38, x0 = 20; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      T(sv, x0, 18, `檔案裡的位元組（${file === 'utf8' ? 'UTF-8：中文每字 3 個位元組' : 'Big5：中文每字 2 個位元組'}）`, { fs: 12, w: 700, c: 'var(--muted)' });
      const bx = i => x0 + i * (bw + 2);
      const cells = bytes.map((b, i) => { const r = R(sv, bx(i), 28, bw, 30, { f: '#fff', st: C.line2 || '#cdd8e8', rx: 4 }); T(sv, bx(i) + bw / 2, 48, b.toString(16).toUpperCase().padStart(2, '0'), { a: 'middle', fs: 12.5, mono: true }); return r; });
      const tl = T(sv, x0, 92, `用 ${reader === 'utf8' ? 'UTF-8' : 'Big5'} 的規則分組、查表`, { fs: 12, w: 700, c: 'var(--muted)' });
      tl.style.cssText += ';paint-order:stroke;stroke:#fff;stroke-width:5px'; queueMicrotask(() => sv.append(tl)); // 文字放到最上層，不被連線蓋住
      const ok = file === reader;
      const gEls = G.map(g => {
        const x1 = bx(g.i), x2 = bx(g.i + g.n - 1) + bw, col = g.bad ? C.bad : (ok ? C.good : C.amber);
        const grp = s('g', { opacity: 0 }, sv);
        P(grp, `M${x1 + 2},64 L${x1 + 2},70 L${x2 - 2},70 L${x2 - 2},64`, { c: col, w: 2 });
        L(grp, (x1 + x2) / 2, 70, (x1 + x2) / 2, 110, { c: col, w: 1.2 });
        R(grp, (x1 + x2) / 2 - 17, 112, 34, 38, { f: g.bad ? 'var(--bad-soft)' : (ok ? 'var(--good-soft)' : 'var(--amber-soft)'), st: col, rx: 6 });
        T(grp, (x1 + x2) / 2, 138, g.ch === ',' ? '，' : g.ch, { a: 'middle', fs: 19, w: 700, c: col });
        return grp;
      });
      const res = T(sv, x0, 182, '', { fs: 16, w: 700, c: ok ? C.good : C.bad });
      const cap = T(sv, x0, 210, '', { fs: 12.5, c: 'var(--muted)' });
      const nb = G.filter(g => g.bad).length;
      const final = '讀出來：' + G.map(g => g.ch).join('');
      const msg = ok ? '編碼一致：每組位元組都查到正確的字。'
        : file === 'big5' ? `Big5 的位元組不符合 UTF-8 規則，${nb} 處變成 �（資訊已遺失，存檔後救不回來）。`
          : 'UTF-8 每字 3 個位元組，被 Big5 每 2 個一組切開，切點全部錯位，變成一串不相干的字。';
      const frame = p => {
        const k = Math.floor(p * G.length + 1e-9);
        gEls.forEach((g, i) => g.setAttribute('opacity', i < k ? 1 : 0));
        cells.forEach((c, i) => { const cur = G[Math.min(k, G.length - 1)]; c.setAttribute('fill', p < 1 && i >= cur.i && i < cur.i + cur.n ? 'var(--accent-soft)' : '#fff'); });
        res.textContent = '讀出來：' + G.slice(0, k).map(g => g.ch).join('');
        cap.textContent = p >= 1 ? msg : '';
        if (p >= 1) res.textContent = final;
      };
      const play = () => { if (anim) anim.stop(); anim = tween(G.length * 380, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 逐組解碼', play, 'primary')));
      out.append(note(ok ? '編碼設對了。現在把其中一個切成另一種，看看位元組怎麼被切錯。' : '亂碼不是「字壞掉」，而是同一串位元組被用錯的規則分組。看到亂碼時，先用純文字編輯器確認檔案編碼，再改 Read CSV 的 Encoding；不要用 Excel 開了再存檔。', ok ? '' : 'warn'));
      out.append(src('解碼結果由瀏覽器內建的 TextDecoder 即時計算；位元組與講義第 13 頁相同（「臺北市,內科,女」）。'));
      frame(0); onVisible(sv, play);
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     B. 第 04 節　Aggregate 與 Pivot 動畫（講義第 24–25 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-reshape'); if (!box) return;
    let tab = 'agg', anim = null; const out = h('div');
    function draw() {
      if (anim) anim.stop(); out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['agg', 'Aggregate：五次就診 → 兩位病人'], ['piv', 'Pivot：長表 → 寬表']], () => tab, v => tab = v, draw)));
      (tab === 'agg' ? agg : piv)();
    }
    function agg() {
      const V = [['A001', '03/01', '內科', 800], ['A001', '03/15', '內科', 650], ['A001', '04/02', '復健', 1200], ['A002', '03/08', '外科', 2400], ['A002', '04/20', '外科', 900]];
      const W = 840, H = 205; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      const COL = { A001: C.accent, A002: C.amber };
      T(sv, 20, 18, '一列＝一次就診（5 列）', { fs: 12.5, w: 700, c: 'var(--muted)' }); T(sv, 470, 18, '一列＝一位病人（2 列）', { fs: 12.5, w: 700, c: 'var(--muted)' });
      const hdr = (x, cols, ws) => { let xx = x; cols.forEach((c, i) => { R(sv, xx, 28, ws[i], 26, { f: '#e9eff8', st: C.line, rx: 0 }); T(sv, xx + ws[i] / 2, 46, c, { a: 'middle', fs: 12, w: 700 }); xx += ws[i]; }); };
      const lw = [70, 70, 70, 80]; hdr(20, ['病歷號', '就診日', '科別', '費用'], lw);
      const rw = [70, 80, 80, 80, 70]; hdr(470, ['病歷號', '就診次數', '總費用', '平均費用', '科別數'], rw);
      V.forEach((v, j) => { const g = s('g', null, sv); let xx = 0; v.forEach((c, i) => { R(g, xx, 0, lw[i], 28, { f: '#fff', st: C.line, rx: 0 }); T(g, xx + lw[i] / 2, 19, i === 3 ? c.toLocaleString() : c, { a: 'middle', fs: 12.5, c: i === 0 ? COL[v[0]] : 'var(--ink)', w: i === 0 ? 700 : 400 }); xx += lw[i]; }); g.setAttribute('transform', `translate(20,${54 + j * 28})`); });
      const rows = V.map((v, j) => { const g = s('g', null, sv); let xx = 0; v.forEach((c, i) => { R(g, xx, 0, lw[i], 28, { f: '#fff', st: C.line, rx: 0 }); T(g, xx + lw[i] / 2, 19, i === 3 ? c.toLocaleString() : c, { a: 'middle', fs: 12.5, c: i === 0 ? COL[v[0]] : 'var(--ink)', w: i === 0 ? 700 : 400 }); xx += lw[i]; }); return g; });
      const home = j => [20, 54 + j * 28];
      const dest = { A001: [470, 54], A002: [470, 82] };
      const agg = ['A001', 'A002'].map(id => { const vs = V.filter(v => v[0] === id), tot = vs.reduce((a, v) => a + v[3], 0); return [id, vs.length, tot, Math.round(tot / vs.length), new Set(vs.map(v => v[2])).size]; });
      const outRows = agg.map((a, j) => { const g = s('g', { opacity: 0 }, sv); let xx = 470; const ts = []; a.forEach((c, i) => { R(g, xx, 54 + j * 28, rw[i], 28, { f: '#fff', st: C.line, rx: 0 }); ts.push(T(g, xx + rw[i] / 2, 73 + j * 28, '', { a: 'middle', fs: 12.5, w: i === 0 ? 700 : 400, c: i === 0 ? COL[a[0]] : 'var(--ink)' })); xx += rw[i]; }); return [g, ts, a]; });
      const ar = arrow(sv, 'm1h-ar-agg', C.gray); L(sv, 340, 110, 455, 110, { c: C.gray, w: 2, m: ar }); T(sv, 398, 100, 'Aggregate', { a: 'middle', fs: 12, w: 700, c: C.accent }); T(sv, 398, 128, 'group by 病歷號', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
      const cap = h('div', { class: 'note', style: { minHeight: '40px', marginTop: '6px' } });
      const frame = p => {
        // 0–0.3 依病歷號標色並排好；0.3–0.75 滑向右側合併；0.75–1 填出彙總值
        const q1 = ease(clamp(p / .3, 0, 1)), q2 = ease(clamp((p - .3) / .45, 0, 1)), q3 = clamp((p - .75) / .25, 0, 1);
        rows.forEach((g, j) => { const [hx, hy] = home(j), [dx, dy] = dest[V[j][0]]; const x = lerp(hx, dx, q2), y = lerp(hy, dy, q2); g.setAttribute('transform', `translate(${x},${y})`); g.setAttribute('opacity', p <= 0 || q2 >= 1 ? 0 : .9 * q1); });
        outRows.forEach(([g, ts, a]) => { g.setAttribute('opacity', q2 > .9 ? 1 : 0); ts.forEach((t, i) => { const v = a[i]; t.textContent = i === 0 ? v : q3 > 0 ? Math.round(v * q3).toLocaleString() : ''; }); });
        cap.innerHTML = ''; cap.append(p < .3 ? '① 找出分組鍵：同一個病歷號的列是同一組。' : p < .75 ? '② 同組的列壓成一列——就診日、單次費用這些細節會消失。' : '③ 每組算聚合函數：count、sum、average、count(distinct)。');
      };
      const play = () => { if (anim) anim.stop(); anim = tween(5200, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 播放合併', play, 'primary')), cap);
      out.append(note('建模時「一列＝一位病人」才對得上「這位病人會不會再入院」這種目標變數。聚合會丟掉細節（哪一天、哪一次最貴），所以建議同時保留總和、平均、最大與次數，讓模型自己挑。'));
      frame(0); onVisible(sv, play);
    }
    function piv() {
      const LONG = [['A001', '血糖', '98'], ['A001', 'HbA1c', '5.8'], ['A001', 'LDL', '130'], ['A002', '血糖', '145'], ['A002', 'HbA1c', '7.2'], ['A003', 'LDL', '160']];
      const W = 840, H = 270; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      const CC = { '血糖': C.accent, HbA1c: C.blue, LDL: C.amber };
      T(sv, 20, 18, '長表：一列＝一筆檢驗（6 列）', { fs: 12.5, w: 700, c: 'var(--muted)' }); T(sv, 470, 18, '寬表：一列＝一位病人（3 列）', { fs: 12.5, w: 700, c: 'var(--muted)' });
      const lw = [80, 80, 70]; let xx = 20; ['病歷號', '檢驗', '值'].forEach((c, i) => { R(sv, xx, 28, lw[i], 26, { f: '#e9eff8', st: C.line, rx: 0 }); T(sv, xx + lw[i] / 2, 46, c, { a: 'middle', fs: 12, w: 700 }); xx += lw[i]; });
      LONG.forEach((r, j) => { let x = 20; r.forEach((c, i) => { R(sv, x, 54 + j * 28, lw[i], 28, { f: '#fff', st: C.line, rx: 0 }); if (i < 2) T(sv, x + lw[i] / 2, 73 + j * 28, c, { a: 'middle', fs: 12.5, c: i === 1 ? CC[r[1]] : 'var(--ink)', w: i === 1 ? 700 : 400 }); x += lw[i]; }); });
      const ww = 80, cols = ['病歷號', '血糖', 'HbA1c', 'LDL'], pid = ['A001', 'A002', 'A003'];
      const hdrG = s('g', { opacity: 0 }, sv);
      cols.forEach((c, i) => { R(hdrG, 470 + i * ww, 28, ww, 26, { f: '#e9eff8', st: C.line, rx: 0 }); T(hdrG, 470 + i * ww + ww / 2, 46, c, { a: 'middle', fs: 12, w: 700, c: i ? CC[c] : 'var(--ink)' }); });
      const cellBg = []; pid.forEach((p, j) => cols.forEach((c, i) => { const r = R(sv, 470 + i * ww, 54 + j * 28, ww, 28, { f: '#fff', st: C.line, rx: 0, op: 0 }); cellBg.push(r); if (!i) { const t = T(sv, 470 + ww / 2, 73 + j * 28, p, { a: 'middle', fs: 12.5, op: 0 }); cellBg.push(t); } }));
      const flyers = LONG.map((r, j) => { const t = T(sv, 0, 0, r[2], { a: 'middle', fs: 13, w: 700, c: CC[r[1]] }); const from = [20 + 160 + 35, 73 + j * 28], to = [470 + cols.indexOf(r[1]) * ww + ww / 2, 73 + pid.indexOf(r[0]) * 28]; return [t, from, to]; });
      const holes = []; pid.forEach((p, j) => cols.forEach((c, i) => { if (i && !LONG.some(r => r[0] === p && r[1] === c)) holes.push(T(sv, 470 + i * ww + ww / 2, 73 + j * 28, '?', { a: 'middle', fs: 14, w: 700, c: C.bad, op: 0 })); }));
      const ar = arrow(sv, 'm1h-ar-piv', C.gray); L(sv, 270, 120, 455, 120, { c: C.gray, w: 2, m: ar, op: .6 }); T(sv, 362, 110, 'Pivot', { a: 'middle', fs: 12, w: 700, c: C.accent }); T(sv, 362, 138, 'group＝病歷號　index＝檢驗', { a: 'middle', fs: 11.5, c: 'var(--muted)' });
      const cap = h('div', { class: 'note', style: { minHeight: '40px', marginTop: '6px' } });
      const frame = p => {
        const q0 = clamp(p / .15, 0, 1); hdrG.setAttribute('opacity', q0); cellBg.forEach(c => c.setAttribute('opacity', q0));
        flyers.forEach(([t, f, to], j) => { const q = ease(clamp((p - .15 - j * .09) / .25, 0, 1)); t.setAttribute('x', lerp(f[0], to[0], q)); t.setAttribute('y', lerp(f[1], to[1], q) - Math.sin(q * Math.PI) * 30); });
        holes.forEach(t => t.setAttribute('opacity', clamp((p - .88) / .12, 0, 1)));
        cap.innerHTML = ''; cap.append(p < .15 ? '① 每個檢驗項目變成一欄，每位病人一列。' : p < .88 ? '② 每個值依「誰、驗什麼」飛到對應的格子。' : '③ 沒驗的格子變成 ?——A002 沒驗 LDL 是真的沒做，回到 PART 06 判斷遺失機制。');
      };
      const play = () => { if (anim) anim.stop(); anim = tween(5200, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 播放轉換', play, 'primary')), cap);
      out.append(note('轉寬表前要先決定「同一天驗兩次取哪個值」（最新、平均或最大），在 Pivot 的彙總設定裡指定；否則同一格會有兩個值。'));
      frame(0); onVisible(sv, play);
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     C. 第 05 節　一對多 Join：主檔為什麼被複製（講義第 28 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-joinanim'); if (!box) return;
    let mode = 'raw', anim = null; const out = h('div');
    const LEFT = [['A001', '王〇〇', 68], ['A002', '李〇〇', 54], ['A003', '陳〇〇', 42]];
    const RIGHT = [['A001', '血糖 98'], ['A001', '血壓 120'], ['A001', '膽固醇 210'], ['A002', '血糖 145']];
    const COL = { A001: C.accent, A002: C.amber, A003: C.blue };
    function draw() {
      if (anim) anim.stop(); out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['raw', '直接 Left Join'], ['agg', '先 Aggregate 再 Join']], () => mode, v => mode = v, draw)));
      const W = 840, H = 300; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      const rowsR = mode === 'raw' ? RIGHT : [['A001', '檢驗 3 筆'], ['A002', '檢驗 1 筆']];
      T(sv, 20, 18, '左表｜病人主檔（3 列）', { fs: 12.5, w: 700, c: 'var(--muted)' });
      T(sv, 20, 158, mode === 'raw' ? '右表｜檢驗紀錄（4 列，長表）' : '右表｜先依病歷號 Aggregate（2 列）', { fs: 12.5, w: 700, c: 'var(--muted)' });
      const cell = (g, x, y, w, t, col, bold) => { R(g, x, y, w, 28, { f: '#fff', st: C.line, rx: 0 }); T(g, x + w / 2, y + 19, t, { a: 'middle', fs: 12.5, c: col || 'var(--ink)', w: bold ? 700 : 400 }); };
      const lG = LEFT.map((r, j) => { const g = s('g', null, sv); cell(g, 20, 28 + j * 28, 64, r[0], COL[r[0]], 1); cell(g, 84, 28 + j * 28, 80, r[1]); cell(g, 164, 28 + j * 28, 60, r[2] + ' 歲'); return g; });
      const rG = rowsR.map((r, j) => { const g = s('g', null, sv); cell(g, 20, 168 + j * 28, 64, r[0], COL[r[0]], 1); cell(g, 84, 168 + j * 28, 140, r[1]); return g; });
      T(sv, 470, 18, 'Left Join 結果', { fs: 12.5, w: 700, c: 'var(--muted)' });
      const res = [];
      LEFT.forEach(l => { const m = rowsR.filter(r => r[0] === l[0]); (m.length ? m : [null]).forEach((r, k) => res.push([l, r, k, m.length])); });
      const outG = res.map(([l, r, k, n], j) => { const g = s('g', { opacity: 0 }, sv), y = 28 + j * 28;
        cell(g, 470, y, 64, l[0], COL[l[0]], 1); cell(g, 534, y, 80, l[1]); cell(g, 614, y, 60, l[2] + ' 歲'); cell(g, 674, y, 100, r ? r[1] : '?', r ? null : C.bad, !r);
        const tag = n > 1 ? `複製 #${k + 1}` : r ? '1 對 1' : '補 ?'; T(g, 782, y + 19, tag, { fs: 11.5, w: 700, c: n > 1 ? C.bad : 'var(--muted)' }); return g; });
      const links = s('g', null, sv);
      const cap = h('div', { class: 'note', style: { minHeight: '40px', marginTop: '6px' } });
      const kpi = h('div', { class: 'kpi', style: { margin: '8px 0' } });
      const nRows = res.length, mean = res.reduce((a, r) => a + r[0][2], 0) / nRows, trueMean = LEFT.reduce((a, l) => a + l[2], 0) / 3;
      const frame = p => {
        links.innerHTML = '';
        const k = Math.floor(p * (res.length + 1));
        res.forEach(([l, r], j) => { if (j >= k) return; const li = LEFT.indexOf(l), ri = r ? rowsR.indexOf(r) : -1;
          if (j === k - 1 && p < 1) { lG.forEach((g, i) => g.setAttribute('opacity', i === li ? 1 : .35)); rG.forEach((g, i) => g.setAttribute('opacity', i === ri ? 1 : .35)); }
          const col = COL[l[0]]; P(links, `M224,${42 + li * 28} C340,${42 + li * 28} 360,${42 + j * 28} 468,${42 + j * 28}`, { c: col, w: 1.6, op: .7 });
          if (ri >= 0) P(links, `M224,${182 + ri * 28} C340,${182 + ri * 28} 360,${42 + j * 28} 468,${42 + j * 28}`, { c: col, w: 1.2, dash: '4 3', op: .6 }); });
        if (p >= 1) { lG.forEach(g => g.setAttribute('opacity', 1)); rG.forEach(g => g.setAttribute('opacity', 1)); }
        outG.forEach((g, j) => g.setAttribute('opacity', j < k ? 1 : 0));
        cap.innerHTML = ''; cap.append(k === 0 ? '每一列左表，去右表找同一個病歷號……' : k <= res.length && p < 1 ? `${res[k - 1][0][0]}：右表找到 ${res[k - 1][3] || 0} 筆 → 產生 ${Math.max(1, res[k - 1][3])} 列` : mode === 'raw' ? '王〇〇被複製成 3 列——沒有任何錯誤訊息。' : '先把右表壓成一人一列，Join 後筆數＝主檔筆數。');
        kpi.style.opacity = p >= 1 ? 1 : 0;
      };
      kpi.append(
        h('div', null, h('div', { class: 'k' }, '結果列數'), h('div', { class: 'v ' + (nRows > 3 ? 'bad' : 'good') }, nRows)),
        h('div', null, h('div', { class: 'k' }, '不重複病人'), h('div', { class: 'v' }, 3)),
        h('div', null, h('div', { class: 'k' }, '直接算平均年齡'), h('div', { class: 'v ' + (Math.abs(mean - trueMean) > .1 ? 'bad' : 'good') }, mean.toFixed(1) + ' 歲')),
        h('div', null, h('div', { class: 'k' }, '真正的平均年齡'), h('div', { class: 'v' }, trueMean.toFixed(1) + ' 歲')));
      const play = () => { if (anim) anim.stop(); anim = tween((res.length + 1) * 900, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 逐列合併', play, 'primary')), cap, kpi);
      out.append(note(mode === 'raw' ? `3 位病人變 ${nRows} 列：王〇〇一人投了 3 票，平均年齡被拉到 ${mean.toFixed(1)} 歲（真的是 ${trueMean.toFixed(1)} 歲）。貫穿資料也是同一件事：751 次就診直接左合併 397 筆檢驗，變成 1,383 列。切到「先 Aggregate 再 Join」看解法。`
        : '先把檢驗表依病歷號 Aggregate 成「每人檢驗筆數、平均值、最新值」，再 Left Join，列數就等於主檔；沒有檢驗的 A003 留下 ?，不會被丟掉。', mode === 'raw' ? 'warn' : ''));
      frame(0); onVisible(sv, play);
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     D. 第 06 節　誰決定這格缺不缺：三種遺失機制的因果圖（講義第 33 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-dag'); if (!box) return;
    const r = rng(33), N = 60, D = [];
    for (let i = 0; i < N; i++) { const age = 30 + r() * 55; const glu = clamp(85 + .45 * (age - 30) + randn(r) * 16, 70, 190); D.push({ age, glu, u: r() }); }
    let mech = 'mnar', anim = null; const out = h('div');
    const INFO = {
      mcar: ['MCAR 完全隨機', '試管打破、儀器隨機漏傳：X、Y 都不影響 R。', 'X', 'Y'],
      mar: ['MAR 隨機遺失', '年長者較常被安排檢驗、年輕人常沒驗：可見的年齡 X 決定 R。', 'X', null],
      mnar: ['MNAR 非隨機', '血糖正常的人覺得沒必要驗：看不到的真值 Y 本身決定 R。', null, 'Y']
    };
    // 缺失機率：約 40% 缺失
    const pMiss = d => mech === 'mcar' ? .4 : mech === 'mar' ? clamp(1.0 - (d.age - 30) / 50, .03, .95) : clamp(.95 - (d.glu - 80) / 55, .03, .95);
    function draw() {
      if (anim) anim.stop(); out.innerHTML = '';
      out.append(h('div', { class: 'row' }, seg([['mcar', 'MCAR'], ['mar', 'MAR'], ['mnar', 'MNAR']], () => mech, v => mech = v, draw)));
      const W = 840, H = 300; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      // 左：因果圖
      const [nm, desc] = INFO[mech];
      T(sv, 20, 22, nm + '：誰決定了「這格有沒有缺（R）」？', { fs: 13, w: 700 });
      const node = (x, y, t, sub, col, dash) => { R(sv, x - 62, y - 26, 124, 52, { f: '#fff', st: col, sw: 2, rx: 12, dash }); T(sv, x, y - 4, t, { a: 'middle', fs: 13.5, w: 700, c: col }); T(sv, x, y + 15, sub, { a: 'middle', fs: 11, c: 'var(--muted)' }); };
      node(90, 80, 'X 可見欄位', '年齡、科別', C.blue); node(90, 200, 'Y 自身真值', '血糖（缺了就看不到）', C.amber, '5 3'); node(290, 140, 'R 是否缺失', '0 或 1', C.bad);
      const arX = arrow(sv, 'm1h-ar-x', C.blue), arY = arrow(sv, 'm1h-ar-y', C.amber);
      const eX = L(sv, 152, 92, 226, 128, { c: C.blue, w: mech === 'mar' ? 4 : 1.5, m: mech === 'mar' ? arX : null, dash: mech === 'mar' ? null : '4 4', op: mech === 'mar' ? 1 : .35 });
      const eY = L(sv, 152, 188, 226, 152, { c: C.amber, w: mech === 'mnar' ? 4 : 1.5, m: mech === 'mnar' ? arY : null, dash: mech === 'mnar' ? null : '4 4', op: mech === 'mnar' ? 1 : .35 });
      if (mech === 'mcar') { T(sv, 190, 104, '✘', { a: 'middle', fs: 16, c: C.gray, w: 700 }); T(sv, 190, 182, '✘', { a: 'middle', fs: 16, c: C.gray, w: 700 }); T(sv, 290, 190, '只有運氣', { a: 'middle', fs: 12, c: 'var(--muted)' }); }
      void eX; void eY;
      T(sv, 20, 262, desc, { fs: 12, c: 'var(--muted)' });
      // 右：散點
      const x = a => 420 + (a - 30) / 55 * 390, y = g => 250 - (g - 70) / 120 * 200;
      L(sv, 420, 250, 810, 250, { c: C.ink, w: 1 }); L(sv, 420, 40, 420, 250, { c: C.ink, w: 1 });
      [30, 50, 70, 85].forEach(a => T(sv, x(a), 266, a, { a: 'middle', fs: 11, c: 'var(--muted)' })); [80, 120, 160].forEach(g => T(sv, 412, y(g) + 4, g, { a: 'end', fs: 11, c: 'var(--muted)' }));
      T(sv, 615, 286, '年齡 X（看得到）', { a: 'middle', fs: 12, c: C.blue }); T(sv, 426, 36, '空腹血糖 Y（mg/dL）', { fs: 12, c: C.amber });
      const miss = D.map(d => d.u < pMiss(d));
      const dots = D.map(d => CI(sv, x(d.age), y(d.glu), 5, { f: C.ink, op: .85 }));
      const trueM = D.reduce((a, d) => a + d.glu, 0) / N, obs = D.filter((d, i) => !miss[i]), obsM = obs.reduce((a, d) => a + d.glu, 0) / obs.length;
      const lT = L(sv, 420, y(trueM), 810, y(trueM), { c: C.gray, w: 2, dash: '6 4' }); T(sv, 806, y(trueM) + 16, `全體平均 ${trueM.toFixed(0)}`, { a: 'end', fs: 11.5, c: 'var(--muted)', w: 700 });
      const lO = L(sv, 420, y(trueM), 810, y(trueM), { c: C.bad, w: 2.5, op: 0 }); const tO = T(sv, 426, 0, '', { fs: 11.5, c: C.bad, w: 700 });
      void lT;
      const kpi = h('div', { class: 'kpi', style: { margin: '8px 0', opacity: 0, transition: 'opacity .5s' } },
        h('div', null, h('div', { class: 'k' }, '缺失比例'), h('div', { class: 'v' }, (miss.filter(Boolean).length / N * 100).toFixed(0) + '%')),
        h('div', null, h('div', { class: 'k' }, '只看有驗的人：平均血糖'), h('div', { class: 'v ' + (Math.abs(obsM - trueM) > 3 ? 'bad' : 'good') }, obsM.toFixed(1))),
        h('div', null, h('div', { class: 'k' }, '和全體相差'), h('div', { class: 'v ' + (Math.abs(obsM - trueM) > 3 ? 'bad' : 'good') }, (obsM - trueM >= 0 ? '+' : '') + (obsM - trueM).toFixed(1))));
      const frame = p => {
        dots.forEach((d, i) => { if (!miss[i]) return; const q = clamp(p * 1.4 - (D[i].u * .4), 0, 1); d.setAttribute('fill', q > 0 ? C.bad : C.ink); d.setAttribute('opacity', .85 - .7 * q); d.setAttribute('r', 5 - 2 * q); });
        const m = lerp(trueM, obsM, ease(clamp((p - .6) / .4, 0, 1)));
        lO.setAttribute('y1', y(m)); lO.setAttribute('y2', y(m)); lO.setAttribute('opacity', p > .6 ? 1 : 0); tO.setAttribute('y', y(m) + (m >= trueM ? -7 : 16)); tO.textContent = p > .6 ? `有驗者平均 ${m.toFixed(0)}` : '';
        kpi.style.opacity = p >= 1 ? 1 : 0;
      };
      const play = () => { if (anim) anim.stop(); frame(0); anim = tween(3600, frame); };
      out.append(h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 讓資料缺掉', play, 'primary')), kpi);
      const MSG = {
        mcar: '缺的人散在各處：剩下的人平均幾乎不變，只是樣本變少。但醫療資料真正的 MCAR 很少，要查採集流程才能下結論。',
        mar: '缺的多是年輕人（左邊）。剩下的人偏年長、血糖也偏高；因為年齡看得到，可以用年齡建模填補或加權修正。',
        mnar: '缺的多是血糖低的人（下方）。剩下的人平均被高估，而且單看資料分辨不出這是 MNAR——要靠臨床知識推斷，並做敏感度分析。'
      };
      out.append(note(MSG[mech], mech === 'mcar' ? '' : 'warn'));
      out.append(src('60 位模擬病人（固定亂數種子）；缺失機率依機制設定，約四成缺失。因果圖改繪自講義第 33 頁（Bhaskaran & Smeeth, 2014）。'));
      frame(0); onVisible(sv, play);
    }
    box.append(out); draw();
  })();

  /* ==========================================================================
     E. 第 10 節　縮放在數線上怎麼移動（講義第 60–61 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-scaleanim'); if (!box) return;
    const BASE = [45, 52, 38, 61, 70, 29, 55, 48];
    let outl = false, mode = 'raw', anim = null; const out = h('div');
    const stat = v => { const n = v.length, mean = v.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)), s2 = [...v].sort((a, b) => a - b), q = p => { const i = (n - 1) * p, lo = Math.floor(i); return s2[lo] + (s2[Math.ceil(i)] - s2[lo]) * (i - lo); }; return { mean, sd, min: s2[0], max: s2[n - 1], med: q(.5), iqr: q(.75) - q(.25) }; };
    const MODES = { raw: ['原始值', v => v], mm: ['Min-Max', (v, S) => (v - S.min) / (S.max - S.min)], z: ['Z-Score', (v, S) => (v - S.mean) / S.sd], rob: ['Robust', (v, S) => (v - S.med) / S.iqr] };
    let cur = null;
    function draw() {
      if (anim) anim.stop(); out.innerHTML = '';
      const vals = outl ? [...BASE, 180] : BASE, S = stat(vals);
      out.append(h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '10px' } },
        seg([['raw', '原始值'], ['mm', 'Min-Max'], ['z', 'Z-Score'], ['rob', 'Robust']], () => mode, v => { animateTo(v); }, () => {}),
        (() => { const c = h('input', { type: 'checkbox' }); c.checked = outl; c.onchange = () => { outl = c.checked; cur = null; draw(); }; return h('label', { class: 'ctl' }, c, '加入一個極端值 180'); })()));
      const W = 840, H = 214; const sv = svgBox(wrap(), W, H); out.append(sv.parentNode);
      const axG = s('g', null, sv), ptG = s('g', null, sv);
      const target = m => vals.map(v => MODES[m][1](v, S));
      if (!cur || cur.length !== vals.length) cur = target(mode);
      const info = h('div', { class: 'note', style: { marginTop: '6px' } });
      function render(arr, m) {
        axG.innerHTML = ''; ptG.innerHTML = '';
        const lo = Math.min(...arr), hi = Math.max(...arr), pad = (hi - lo) * .08 || 1, a = lo - pad, b = hi + pad;
        const X = v => 40 + (v - a) / (b - a) * 760;
        L(axG, 40, 110, 800, 110, { c: C.ink, w: 1.2 });
        const span = b - a, mag = Math.pow(10, Math.floor(Math.log10(span / 6))), st = [1, 2, 5, 10].map(k => k * mag).find(k => span / k <= 8);
        for (let t = Math.ceil(a / st) * st; t <= b; t += st) { L(axG, X(t), 106, X(t), 114, { c: C.ink, w: 1 }); T(axG, X(t), 132, +t.toFixed(3), { a: 'middle', fs: 11.5, c: 'var(--muted)' }); }
        if (a < 0 && b > 0) { L(axG, X(0), 60, X(0), 114, { c: C.gray, w: 1, dash: '3 3' }); T(axG, X(0), 54, '0', { a: 'middle', fs: 11, c: 'var(--muted)' }); }
        T(axG, 40, 24, `${MODES[m][0]}　數線（點的相對順序與間距比例不變，只有刻度變了）`, { fs: 12.5, w: 700 });
        arr.forEach((v, i) => { const isO = outl && i === vals.length - 1, x = X(v);
          CI(ptG, x, 110, isO ? 8 : 7, { f: isO ? C.bad : C.accent, st: '#fff', sw: 1.5 });
          T(ptG, x, [92, 160, 64, 188][i % 4], isO ? '180' : String(vals[i]), { a: 'middle', fs: 11, c: isO ? C.bad : 'var(--muted)' });
          T(ptG, x, [78, 174, 50, 202][i % 4], m === 'raw' ? '' : v.toFixed(2), { a: 'middle', fs: 11, w: 700, c: isO ? C.bad : C.accent }); });
      }
      function msg(m) {
        info.innerHTML = '';
        const t = { raw: `原始收縮壓（模擬）${vals.length} 筆。`, mm: `(x − 最小) ÷ (最大 − 最小) ＝ (x − ${S.min}) ÷ ${S.max - S.min}：全部壓進 0–1。` + (outl ? '極端值 180 變成 1，其他 8 筆被擠到 0–0.3 之間——一個人就把大家的尺度搶走了。' : ''),
          z: `(x − 平均) ÷ 標準差 ＝ (x − ${S.mean.toFixed(1)}) ÷ ${S.sd.toFixed(1)}：平均移到 0。` + (outl ? '極端值把平均和標準差都撐大，一般人的 z 值被壓扁。' : ''),
          rob: `(x − 中位數) ÷ IQR ＝ (x − ${S.med.toFixed(1)}) ÷ ${S.iqr.toFixed(1)}：中位數與 IQR 不太受極端值影響。` + (outl ? '一般人的位置幾乎沒動，只有 180 被推得很遠——最穩健。' : '') }[m];
        info.append(h('b', null, MODES[m][0] + '：'), t);
      }
      animateTo = m => { if (anim) anim.stop(); const from = cur.slice(), to = target(m); mode = m; msg(m);
        anim = tween(1100, p => { const q = ease(p); cur = from.map((v, i) => lerp(v, to[i], q)); render(cur.map((v, i) => v), p < .5 ? (from === to ? m : m) : m); }, () => { cur = to; render(cur, m); }); };
      out.append(info, h('div', { class: 'row', style: { gap: '8px', marginTop: '6px' } }, btn('▶ 依序播放四種', () => { const seq = ['raw', 'mm', 'z', 'rob']; let k = 0; const nxt = () => { animateTo(seq[k]); k++; if (k < seq.length) setTimeout(nxt, RM ? 0 : 1900); }; nxt(); }, 'primary')));
      render(cur, mode); msg(mode);
      out.append(note('縮放是線性轉換：只改刻度與中心，不會讓右偏變對稱，點的先後順序也不變。真正的差別在「極端值出現時，其他人被擠成什麼樣」。記得：最小值、平均、IQR 這些參數只能從訓練集算（講義第 65 頁）。'));
      onVisible(sv, () => { if (mode === 'raw') { const seq = ['mm', 'z', 'rob']; let k = 0; const nxt = () => { animateTo(seq[k]); k++; if (k < seq.length) setTimeout(nxt, RM ? 0 : 1900); }; setTimeout(nxt, 400); } });
    }
    let animateTo = () => {};
    box.append(out); draw();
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
