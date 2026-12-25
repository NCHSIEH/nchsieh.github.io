/* AI Studio 入門 第五輪（2026-12-20）：動畫與圖解補強
   w-roleanim（講義 p20、23）、w-applyanim（p22、27）、w-cvanim（p23、43）、w-leakanim（p37）
   動畫可重播；系統設定「減少動態效果」時直接顯示最後畫面。 */
(function () {
  'use strict';
  const { h, s, $, svgBox } = U;
  const C = U.C;
  const COL = (null) || ['#0d6b67', '#b45309', '#2b6cb0', '#7c3aed', '#c0392b', '#2f7d4f'];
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
     A. Set Role 在做什麼：一張表怎麼變成 X 和 y（講義第 20、23 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-roleanim'); if (!box) return;
    const COLS = [['pat_id', 'integer'], ['age', 'numerical'], ['sex', 'nominal'], ['bmi', 'numerical'], ['readmit', 'binominal']];
    const ROWS = [['101', '72', '男', '24.8', 'yes'], ['102', '65', '女', '31.2', 'no'], ['103', '80', '女', '22.5', 'yes'], ['104', '58', '男', '27.9', 'no']];
    const W = 860, H = 330, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 24, CW = 92, RY = 40;
    T(sv, X0, 22, '匯入後的 ExampleSet', { fs: 12.5, w: 700 });
    const cols = COLS.map(([nm, ty], j) => { const g = s('g', null, sv); const x = X0 + j * CW;
      const rb = R(g, x, RY, CW - 4, 22, { f: '#eef0f2', st: 'none', rx: 4 }); const rt = T(g, x + (CW - 4) / 2, RY + 15, 'regular', { a: 'middle', fs: 11, w: 700, c: 'var(--muted)' });
      T(g, x + (CW - 4) / 2, RY + 38, ty, { a: 'middle', fs: 10.5, mono: true, c: 'var(--muted)' }); T(g, x + (CW - 4) / 2, RY + 58, nm, { a: 'middle', fs: 12, w: 700, mono: true });
      ROWS.forEach((r, i) => { R(g, x, RY + 66 + i * 24, CW - 4, 22, { f: '#fff', st: C.line, rx: 2 }); T(g, x + (CW - 4) / 2, RY + 82 + i * 24, r[j], { a: 'middle', fs: 11.5, mono: true }); });
      return { g, rb, rt, x }; });
T(sv, X0 + 5 * CW + 6, RY + 15, '← 角色 Role', { fs: 10.5, c: 'var(--muted)' }); T(sv, X0 + 5 * CW + 6, RY + 38, '← 型別 Type', { fs: 10.5, c: 'var(--muted)' }); T(sv, X0 + 5 * CW + 6, RY + 58, '← 欄名', { fs: 10.5, c: 'var(--muted)' });
    // 右側：模型看到的東西
    const MX = 590; R(sv, MX, 30, 250, 230, { f: '#f7f9fb', st: C.line }); T(sv, MX + 12, 50, '進到模型的是什麼', { fs: 12, w: 700 });
    const xb = R(sv, MX + 12, 62, 150, 112, { f: '#fff', st: C.accent, rx: 6 }), xt = T(sv, MX + 22, 80, 'X（特徵）', { fs: 11.5, w: 700, c: C.accent });
    const yb = R(sv, MX + 172, 62, 56, 112, { f: '#fff', st: C.amber, rx: 6 }), yt = T(sv, MX + 180, 80, 'y', { fs: 11.5, w: 700, c: C.amber });
    const xl = T(sv, MX + 22, 104, '', { fs: 11, mono: true }), yl = T(sv, MX + 180, 104, '', { fs: 11, mono: true });
    const out = T(sv, MX + 12, 196, '', { fs: 11, w: 700, c: 'var(--muted)' }), out2 = T(sv, MX + 12, 216, '', { fs: 11 }), out3 = T(sv, MX + 12, 236, '', { fs: 11 });
    const s1 = T(sv, 24, 290, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 314, '', { fs: 12, c: 'var(--muted)' });
    let mode = 'ok';
    const setRole = (j, role) => { const c = cols[j]; c.rt.textContent = role; const f = role === 'label' ? '#fdf1e2' : role === 'id' ? '#e5e7eb' : role === 'regular' ? '#e7f2ef' : '#eef0f2'; c.rb.setAttribute('fill', f); c.rt.style.fill = role === 'label' ? C.amber : role === 'id' ? '#4b5563' : C.accent; };
    function play() {
      cols.forEach((c, j) => { c.rt.textContent = 'regular'; c.rb.setAttribute('fill', '#eef0f2'); c.rt.style.fill = 'var(--muted)'; c.g.setAttribute('transform', ''); c.g.setAttribute('opacity', 1); });
      xl.textContent = yl.textContent = out.textContent = out2.textContent = out3.textContent = ''; s1.textContent = s2.textContent = ''; xb.setAttribute('stroke', C.accent); yb.setAttribute('stroke', C.amber);
      const roles = mode === 'ok' ? ['id', 'regular', 'regular', 'regular', 'label'] : mode === 'nolabel' ? ['id', 'regular', 'regular', 'regular', 'regular'] : ['regular', 'regular', 'regular', 'regular', 'label'];
      sq.run([
        next => { s1.textContent = '① Read CSV 之後，每一欄的角色預設都是 regular'; s2.textContent = '系統還不知道哪一欄是答案、哪一欄只是編號'; return tween(500, () => {}, next); }, 500,
        next => { s1.textContent = '② 加一個 Set Role'; s2.textContent = mode === 'ok' ? 'readmit 設成 label（要預測的答案），pat_id 設成 id（保留但不進模型）' : mode === 'nolabel' ? '這次忘了把 readmit 設成 label——只把 pat_id 設成 id' : '這次只設了 label，病歷號 pat_id 還留在 regular';
          roles.forEach((r, j) => setRole(j, r));
          return tween(600, () => {}, next); }, 600,
        next => { s1.textContent = '③ 建模運算子依角色拿資料'; const xs = roles.map((r, j) => r === 'regular' ? COLS[j][0] : null).filter(Boolean), ys = roles.map((r, j) => r === 'label' ? COLS[j][0] : null).filter(Boolean);
          xl.textContent = xs.join('、'); yl.textContent = ys.join('') || '（空）';
          return tween(700, p => cols.forEach((c, j) => { const r = roles[j]; if (r === 'id') c.g.setAttribute('opacity', 1 - .55 * p); }), next); }, 400,
        next => {
          if (mode === 'ok') { out.textContent = '✓ 可以訓練'; out.style.fill = C.good; out2.textContent = 'X＝age、sex、bmi；y＝readmit'; out3.textContent = 'pat_id 留在表上，方便事後對回病人'; s2.textContent = '等同 Python 的 X = df[[...]]、y = df["readmit"]——只是用角色「標」出來，不用拆表'; }
          else if (mode === 'nolabel') { yb.setAttribute('stroke', C.bad); out.textContent = '✘ 執行失敗'; out.style.fill = C.bad; out2.textContent = 'Input example set does not'; out3.textContent = 'have a label attribute'; s2.textContent = '最常見的報錯：模型找不到答案欄。回去加 Set Role，把目標欄設成 label'; }
          else { xb.setAttribute('stroke', C.bad); out.textContent = '⚠ 會跑，但結果不可信'; out.style.fill = C.bad; out2.textContent = '病歷號被當成特徵：模型可能'; out3.textContent = '硬背「哪個編號會再入院」'; s2.textContent = '不會報錯，所以更危險：編號跟答案碰巧有關時，準確率會虛高。識別碼一律設成 id'; }
          return tween(300, () => {}, next); }]);
    }
    const MS = [['正確設定', 'ok'], ['忘了設 label', 'nolabel'], ['病歷號沒設 id', 'idleak']];
    const bs = MS.map(([t, m], i) => btn(t, () => { mode = m; bs.forEach((b, k) => b.classList.toggle('primary', k === i)); play(); })); bs[0].classList.add('primary');
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), ...bs), sv.parentNode,
      note('Role 不會改動任何數值，它只是告訴後面的運算子「這一欄拿來做什麼」。label 是答案 y、regular 是特徵 X、id 留著對回病人但不進模型。忘了設 label 會直接報錯；病歷號留在 regular 卻不會報錯，只會讓模型背編號——這種錯更難發現。'),
      src('欄位與資料同講義第 20 頁（示意）；報錯訊息見第 39 頁，常見卡關點見第 43 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. Apply Model 做了什麼：模型是「公式」，套到測試資料才有答案（講義第 22、27 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-applyanim'); if (!box) return;
    const TEST = [['女', 1, 29, 1], ['男', 3, 22, 0], ['男', 3, 6, 1], ['女', 3, 41, 0], ['男', 1, 45, 0]];
    const pred = r => r[0] === '女' ? (r[1] <= 2 ? [1, .95] : [1, .58]) : (r[2] < 10 ? [1, .67] : [0, r[1] === 1 ? .62 : .87]);
    const W = 860, H = 400, sv = svgBox(wrap(), W, H), sq = seq();
    const OPS = [['③ Split Data', '70% ／ 30%'], ['④ Decision Tree', '用 70% 訓練'], ['⑤ Apply Model', '模型＋30% 測試'], ['⑥ Performance', '比對答案']];
    const ox = i => 24 + i * 210;
    const ops = OPS.map(([a, b], i) => { const r = R(sv, ox(i), 30, 170, 50, { f: '#fff', st: C.line, sw: 1.4 }); T(sv, ox(i) + 85, 52, a, { a: 'middle', fs: 12.5, w: 700 }); T(sv, ox(i) + 85, 70, b, { a: 'middle', fs: 10.5, c: 'var(--muted)' }); return r; });
    L(sv, ox(0) + 170, 48, ox(1), 48, { c: C.accent, w: 2 }); T(sv, ox(0) + 176, 42, 'par1', { fs: 9.5, mono: true, c: C.accent });
    const wMod = L(sv, ox(1) + 170, 55, ox(2), 55, { c: C.amber, w: 2.4 }); T(sv, ox(1) + 176, 70, 'mod', { fs: 9.5, mono: true, c: C.amber });
    P(sv, `M ${ox(0) + 85} 80 L ${ox(0) + 85} 96 L ${ox(2) + 40} 96 L ${ox(2) + 40} 80`, { c: C.blue, w: 2, dash: '5 4' }); T(sv, ox(1) + 85, 110, 'par2（30% 測試集）直接接到 Apply Model 的 unl 埠', { a: 'middle', fs: 10.5, c: C.blue });
    const wLab = L(sv, ox(2) + 170, 55, ox(3), 55, { c: C.accent, w: 2 });
    const bad = P(sv, `M ${ox(1) + 85} 30 L ${ox(1) + 85} 18 L ${ox(3) + 85} 18 L ${ox(3) + 85} 30`, { c: C.bad, w: 2.2, op: 0 });
    // 模型卡
    const mdl = s('g', { opacity: 0 }, sv); R(mdl, ox(1) + 10, 124, 160, 66, { f: '#fdf1e2', st: C.amber, rx: 6 }); T(mdl, ox(1) + 20, 142, 'mod＝一棵樹（公式）', { fs: 11, w: 700, c: C.amber });
    T(mdl, ox(1) + 20, 160, '女 → 活', { fs: 10.5, mono: true }); T(mdl, ox(1) + 20, 176, '男：年齡 < 10 → 活，否則 → 死', { fs: 10.5, mono: true });
    // 測試表
    const HD = ['sex', 'pclass', 'age', 'Survived（label）', 'prediction', 'confidence'], CWs = [56, 62, 50, 120, 92, 92], TX = 24, TY = 214;
    let cx = TX; const hx = CWs.map(w => { const x = cx; cx += w; return x; });
    const hdr = HD.map((t, j) => { const g = s('g', { opacity: j < 4 ? 1 : 0 }, sv); R(g, hx[j], TY, CWs[j] - 2, 22, { f: j === 3 ? '#fdf1e2' : j > 3 ? '#e7f2ef' : '#eef0f2', st: 'none', rx: 3 }); T(g, hx[j] + 6, TY + 15, t, { fs: 10.5, w: 700, mono: true }); return g; });
    const cells = TEST.map((r, i) => HD.map((_, j) => { const g = s('g', { opacity: j < 4 ? 1 : 0 }, sv); const rc = R(g, hx[j], TY + 24 + i * 22, CWs[j] - 2, 20, { f: '#fff', st: C.line, rx: 2 }); const t = T(g, hx[j] + 6, TY + 38 + i * 22, '', { fs: 11, mono: true }); return { g, rc, t }; }));
    const perf = s('g', { opacity: 0 }, sv); R(perf, 520, 214, 316, 132, { f: '#f7f9fb', st: C.line }); const pT = T(perf, 534, 236, '', { fs: 12, w: 700 });
    const pL = [0, 1, 2, 3].map(i => T(perf, 534, 260 + i * 20, '', { fs: 11.5, mono: true }));
    const s1 = T(sv, 24, 372, '', { fs: 13, w: 700 }), s2 = T(sv, 24, 392, '', { fs: 11.5, c: 'var(--muted)' });
    let wrong = false;
    const lit = i => ops.forEach((r, k) => { r.setAttribute('fill', k === i ? '#eef4fb' : k < i ? C.soft : '#fff'); r.setAttribute('stroke', k === i ? C.blue : C.line); });
    function play() {
      lit(-1); mdl.setAttribute('opacity', 0); perf.setAttribute('opacity', 0); bad.setAttribute('opacity', 0); wMod.setAttribute('opacity', 1); wLab.setAttribute('opacity', 1); s1.textContent = s2.textContent = '';
      TEST.forEach((r, i) => cells[i].forEach((c, j) => { c.t.textContent = j < 4 ? String(r[j]) : ''; c.g.setAttribute('opacity', j < 4 ? 1 : 0); c.rc.setAttribute('fill', '#fff'); })); hdr.forEach((g, j) => g.setAttribute('opacity', j < 4 ? 1 : 0));
      const steps = [
        next => { lit(0); s1.textContent = '③ Split Data 把 Titanic 分成兩份'; s2.textContent = '70% 去訓練，30%（下方 5 筆示意）先藏起來當考卷'; return tween(600, () => {}, next); }, 400,
        next => { lit(1); s1.textContent = '④ Decision Tree 從 70% 學出一棵樹'; s2.textContent = '輸出的 mod 是「公式」，不是任何一筆的預測答案'; return tween(600, p => mdl.setAttribute('opacity', p), next); }, 500];
      if (wrong) steps.push(next => { lit(3); wMod.setAttribute('opacity', .2); wLab.setAttribute('opacity', .2); bad.setAttribute('opacity', 1); ops[3].setAttribute('stroke', C.bad); ops[3].setAttribute('fill', '#fdecea');
        s1.textContent = '✘ 把 Decision Tree 直接接到 Performance'; s2.textContent = '連線變紅：Performance 要的是「有 prediction 欄的資料表」，mod 只是一個模型——中間少了 Apply Model'; return tween(400, () => {}, next); });
      else steps.push(
        next => { lit(2); s1.textContent = '⑤ Apply Model：把公式套到 30% 測試集'; s2.textContent = '每一列多出 prediction 與 confidence 兩欄；原本的答案欄 Survived 沒被動到';
          return tween(900, p => { hdr[4].setAttribute('opacity', p); hdr[5].setAttribute('opacity', p); TEST.forEach((r, i) => { const [pv, cf] = pred(r); const q = Math.max(0, Math.min(1, p * 1.6 - i * .15)); cells[i][4].g.setAttribute('opacity', q); cells[i][5].g.setAttribute('opacity', q); cells[i][4].t.textContent = String(pv); cells[i][5].t.textContent = cf.toFixed(2); }); }, next); }, 500,
        next => { lit(3); let ok = 0; TEST.forEach((r, i) => { const hit = pred(r)[0] === r[3]; ok += hit; [3, 4].forEach(j => cells[i][j].rc.setAttribute('fill', hit ? '#e7f2ef' : '#fdecea')); });
          pT.textContent = '⑥ Performance：拿 label 對 prediction'; pL[0].textContent = `答對 ${ok} / ${TEST.length} 筆`; pL[1].textContent = `Accuracy = ${(ok / TEST.length * 100).toFixed(0)}%（這 5 筆示意）`; pL[2].textContent = '紅色那列：女性、三等艙，'; pL[3].textContent = '模型猜活、實際沒活下來';
          s1.textContent = '⑥ 對答案：Performance 比的是 Survived 與 prediction 兩欄'; s2.textContent = 'confidence 是模型有多確定；門檻、ROC 都是從這一欄算出來的'; return tween(500, p => perf.setAttribute('opacity', p), next); });
      sq.run(steps);
    }
    const b1 = btn('正確接法', () => { wrong = false; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('常見錯接', () => { wrong = true; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('建模運算子輸出的是 mod——一條「考卷公式」，不是答案。要經過 Apply Model 把公式套到測試資料，表上才會多出 prediction 與 confidence；Performance 再拿真正的 label 去對 prediction。等同 Python 的 model.fit() 之後還要 model.predict()。'),
      src('5 筆乘客與樹的規則為示意；六運算子流程同講義第 22 頁，Apply Model ↔ predict() 對照見第 27 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. Cross Validation 子流程：十份輪流當考卷（講義第 23、43 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-cvanim'); if (!box) return;
    const ACC = [.696, .764, .718, .685, .786, .741, .707, .775, .730, .718];
    const mean = ACC.reduce((a, b) => a + b) / 10, sd = Math.sqrt(ACC.reduce((a, b) => a + (b - mean) ** 2, 0) / 9);
    const W = 860, H = 390, sv = svgBox(wrap(), W, H), sq = seq();
    T(sv, 24, 24, '仿 Titanic 的模擬資料 891 筆，平均分成 10 份（分層抽樣）', { fs: 12.5, w: 700 });
    const FX = 24, FW = 80;
    const folds = ACC.map((_, i) => { const r = R(sv, FX + i * FW, 34, FW - 6, 34, { f: '#e7f2ef', st: C.accent, rx: 5 }); const t = T(sv, FX + i * FW + (FW - 6) / 2, 56, `第 ${i + 1} 份`, { a: 'middle', fs: 11, w: 700 }); return { r, t }; });
    // 內層畫布
    R(sv, 24, 84, 470, 150, { f: '#f7f9fb', st: C.line }); T(sv, 36, 104, '雙擊 Cross Validation 看到的內層畫布', { fs: 11.5, w: 700, c: 'var(--muted)' });
    R(sv, 36, 114, 210, 106, { f: '#fff', st: C.accent, rx: 6 }); T(sv, 46, 132, 'Training（左欄）', { fs: 11.5, w: 700, c: C.accent }); const trT = T(sv, 46, 156, '', { fs: 11 }); T(sv, 46, 182, 'Decision Tree', { fs: 11, mono: true });
    R(sv, 272, 114, 210, 106, { f: '#fff', st: C.amber, rx: 6 }); T(sv, 282, 132, 'Testing（右欄）', { fs: 11.5, w: 700, c: C.amber }); const teT = T(sv, 282, 156, '', { fs: 11 }); T(sv, 282, 182, 'Apply Model → Performance', { fs: 11, mono: true }); const accT = T(sv, 282, 206, '', { fs: 12, w: 700, mono: true, c: C.amber });
    const mod = CI(sv, 246, 175, 7, { f: C.amber, st: '#fff', sw: 2, op: 0 });
    // 右：每份準確率
    const AX = 520, AY = 96, AW = 316, sx = v => AX + (v - .6) / .25 * AW;
    T(sv, AX, 90, '每一輪的準確率', { fs: 12, w: 700 });
    [.6, .65, .7, .75, .8, .85].forEach(v => { L(sv, sx(v), AY + 4, sx(v), AY + 128, { c: '#f0f1f3', w: 1 }); T(sv, sx(v), AY + 142, (v * 100).toFixed(0) + '%', { a: 'middle', fs: 10, mono: true, c: 'var(--muted)' }); });
    const dots = ACC.map((v, i) => CI(sv, sx(v), AY + 12 + i * 12, 4.5, { f: C.amber, op: 0 }));
    const band = R(sv, sx(.679), AY + 4, sx(.765) - sx(.679), 124, { f: '#fdecea', st: 'none', rx: 0, op: 0 });
    const mL = L(sv, sx(mean), AY + 4, sx(mean), AY + 128, { c: C.accent, w: 2.4, op: 0 });
    const s1 = T(sv, 24, 276, '', { fs: 14, w: 700 }), s2 = T(sv, 24, 300, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 324, '', { fs: 12, c: C.bad, w: 700 }), s4 = T(sv, 24, 346, '', { fs: 12, c: 'var(--muted)' });
    function play() {
      folds.forEach(f => { f.r.setAttribute('fill', '#e7f2ef'); f.r.setAttribute('stroke', C.accent); }); dots.forEach(d => d.setAttribute('opacity', 0)); [band, mL, mod].forEach(e => e.setAttribute('opacity', 0)); s1.textContent = s2.textContent = s3.textContent = s4.textContent = ''; accT.textContent = trT.textContent = teT.textContent = '';
      const steps = [];
      ACC.forEach((v, i) => steps.push(next => { folds.forEach((f, k) => { f.r.setAttribute('fill', k === i ? '#fdf1e2' : '#e7f2ef'); f.r.setAttribute('stroke', k === i ? C.amber : C.accent); });
        trT.textContent = `其餘 9 份（約 802 人）訓練`; teT.textContent = `第 ${i + 1} 份（約 89 人）當考卷`; s1.textContent = `第 ${i + 1} 輪`; s2.textContent = '左欄訓練出的模型經由 mod 埠交給右欄，在沒看過的那一份上考試';
        return tween(RM ? 1 : (i < 2 ? 900 : 420), p => { mod.setAttribute('opacity', 1); mod.setAttribute('cx', lerp(200, 300, p)); if (p > .95) { accT.textContent = `Accuracy ${(v * 100).toFixed(1)}%`; dots[i].setAttribute('opacity', 1); } }, next); }, i < 2 ? 400 : 120));
      steps.push(next => { mod.setAttribute('opacity', 0); s1.textContent = `10 輪平均：${(mean * 100).toFixed(1)}% ± ${(sd * 100).toFixed(1)}%`; s2.textContent = '每一筆資料剛好當過一次考卷；報告時寫「平均 ± 標準差」';
        return tween(500, p => mL.setAttribute('opacity', p), next); }, 400,
        next => { s3.textContent = '對照：只切一次 70/30，換 60 個亂數種子，準確率從 67.9% 跳到 76.5%（紅色區間）'; s4.textContent = '只報最高的那一次會高估模型。作業與論文都報 10 折交叉驗證的平均 ± 標準差';
          return tween(500, p => band.setAttribute('opacity', .7 * p), next); });
      sq.run(steps);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('Cross Validation 是一個「容器」：雙擊進去，左欄放訓練、右欄放 Apply Model 與 Performance。外層把資料分 10 份，輪流拿 1 份當考卷、9 份訓練，跑 10 次再平均。比起只切一次，平均 ± 標準差才說得出「這個模型大概有多準、會晃多少」。等同 Python 的 cross_val_score(cv=10)。'),
      src('每輪準確率為示意，平均 73.2%、標準差 3.4% 與單次切分 67.9%–76.5% 來自講義第 43 頁的模擬資料（仿 Titanic 結構 891 筆），不是真實乘客。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. 防洩漏看得見：Normalize 放在切分前，測試資料就偷偷參與了（講義第 37 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-leakanim'); if (!box) return;
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const lane = (y, title, col) => { R(sv, 16, y, 828, 130, { f: '#fbfaf6', st: C.line }); T(sv, 28, y + 20, title, { fs: 12.5, w: 700, c: col }); };
    lane(10, '✘ 常見寫法：先 Normalize 全部 891 筆，再切分', C.bad); lane(150, '✔ 防洩漏寫法：只用訓練資料算平均與標準差，再套到測試資料', C.good);
    const node = (x, y, t1, t2, col) => { const r = R(sv, x, y, 140, 46, { f: '#fff', st: col || C.line, sw: 1.4 }); T(sv, x + 70, y + 20, t1, { a: 'middle', fs: 12, w: 700 }); T(sv, x + 70, y + 37, t2, { a: 'middle', fs: 10, c: 'var(--muted)' }); return r; };
    const A = [node(28, 40, '全部 891 筆', '含未來的測試資料'), node(208, 40, 'Normalize', '平均、標準差用全部算', C.bad), node(388, 40, 'Split Data', '70% ／ 30%'), node(568, 40, '訓練＋測試', '分數偏樂觀', C.bad)];
    const B = [node(28, 180, '全部 891 筆', ''), node(208, 180, 'Split Data', '先切開'), node(388, 180, 'Normalize', '只看 70% 訓練資料', C.good), node(568, 180, 'Apply Model', '把同一組參數套到 30%', C.good)];
    [A, B].forEach(arr => arr.forEach((n, i) => i < 3 && L(sv, 28 + i * 180 + 140, (arr === A ? 63 : 203), 28 + (i + 1) * 180, (arr === A ? 63 : 203), { c: '#b8bec6', w: 1.6 })));
    const leak = P(sv, 'M 98 86 C 98 118, 278 118, 278 86', { c: C.bad, w: 2.2, dash: '5 4', op: 0 }); const leakT = T(sv, 190, 124, '測試資料的數值也被拿去算平均', { a: 'middle', fs: 10.5, c: C.bad, op: 0 });
    const keep = P(sv, 'M 278 226 C 278 262, 638 262, 638 226', { c: C.good, w: 2.2, dash: '5 4', op: 0 }); const keepT = T(sv, 458, 270, '「平均 29.4、標準差 14.2」這組參數被帶過去用（preprocessing model）', { a: 'middle', fs: 10.5, c: C.good, op: 0 });
    const stA = T(sv, 740, 58, '', { fs: 11.5, mono: true, c: C.bad }), stA2 = T(sv, 740, 76, '', { fs: 11.5, mono: true, c: C.bad }), stB = T(sv, 740, 198, '', { fs: 11.5, mono: true, c: C.good }), stB2 = T(sv, 740, 216, '', { fs: 11.5, mono: true, c: C.good });
    const pk = CI(sv, -20, -20, 7, { f: C.amber, st: '#fff', sw: 2 });
    const s1 = T(sv, 24, 312, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 336, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 360, '', { fs: 12, c: C.accent, w: 700 });
    const mv = (x0, y0, x1, y1, d) => next => tween(d, p => { pk.setAttribute('cx', lerp(x0, x1, ease(p))); pk.setAttribute('cy', lerp(y0, y1, ease(p))); }, next);
    function play() {
      [leak, leakT, keep, keepT].forEach(e => e.setAttribute('opacity', 0)); stA.textContent = stA2.textContent = stB.textContent = stB2.textContent = ''; s1.textContent = s2.textContent = s3.textContent = '';
      sq.run([
        next => { s1.textContent = '上排：Normalize 擺在 Split 前面'; s2.textContent = '算平均與標準差時，連「之後要當考卷」的 30% 也算進去了'; return mv(98, 63, 278, 63, 800)(next); },
        next => { stA.textContent = 'age 平均 29.7'; stA2.textContent = '標準差 14.5'; return tween(500, p => { leak.setAttribute('opacity', p); leakT.setAttribute('opacity', p); }, next); }, 500,
        mv(278, 63, 638, 63, 900),
        next => { s1.textContent = '考卷的資訊已經混進前處理'; s2.textContent = '縮放造成的差異通常不大；換成目標編碼、SMOTE、特徵選擇，分數會被灌水得很明顯'; return tween(400, () => {}, next); }, 700,
        next => { s1.textContent = '下排：先 Split，再只用 70% 訓練資料做 Normalize'; s2.textContent = 'Normalize 除了輸出資料，還會輸出一組「前處理模型」（平均、標準差）'; return mv(98, 203, 458, 203, 900)(next); },
        next => { stB.textContent = 'age 平均 29.4'; stB2.textContent = '標準差 14.2'; return tween(500, p => { keep.setAttribute('opacity', p); keepT.setAttribute('opacity', p); }, next); }, 500,
        mv(458, 203, 638, 203, 700),
        next => { s1.textContent = '測試資料只被「套用」，從沒參與「計算」'; s3.textContent = '在 AI Studio 裡，把 Normalize 放進 Cross Validation 的左欄，右欄用 Apply Model 套用它的前處理模型'; return tween(300, () => {}, next); }]);
    }
    box.append(h('div', { class: 'row', style: { gap: '8px' } }, btn('▶ 重播', play, 'primary')), sv.parentNode,
      note('任何「要從資料算出參數」的前處理——縮放、補值、目標編碼、SMOTE、特徵選擇——都只能看訓練資料，再把算出來的參數套到測試資料。畫布上順序一眼就看得出來，這正是講義說 AI Studio「防洩漏看得見」的意思。想看數字被灌水多少，到演算法實驗室 A10「資料洩漏實證對照」。'),
      src('平均與標準差為示意；概念對應講義第 37 頁，量化對照見演算法實驗室 A10。'));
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
