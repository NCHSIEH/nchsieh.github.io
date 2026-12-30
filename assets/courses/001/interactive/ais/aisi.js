/* AI Studio 補充教材逐步動畫（2026-12-30）：w-nine、w-roleanim、w-applyanim、w-cvanim、w-leakanim，以及封面接線示範
   w-nine、w-leakanim 的數字由本站的真實 Titanic 891 人資料算出；其餘示意資料和原版相同。 */
(function () {
  'use strict';
  const { h, s, $, C, S, seg, svgBox } = U, { tween, lerp, player, autoplay, RM } = Motion, { row, lbl, pre, ttl } = window.AIS, D = window.TITANIC;
  const INK = '#14274a', MUT = '#4a5b75', OR = '#e08a2c', ORT = '#a85d12', GR = '#93a3b8', AX = '#aebdd3', PALE = '#eef3fa', LN = '#c3cedd';
  document.head.append(h('style', null, `
.ax-list{display:grid;gap:4px}
.ax-hd,.ax-st{display:grid;grid-template-columns:1fr 92px 1fr;gap:6px;align-items:center;width:100%;box-sizing:border-box}
.ax-hd{font-size:12.5px;color:var(--muted);padding:0 8px 4px}
.ax-st{font:inherit;font-size:13px;color:inherit;text-align:left;cursor:pointer;border:1.5px solid var(--line);background:#fff;border-radius:8px;padding:5px 8px;min-height:44px}
.ax-st.on{border-color:var(--accent);background:var(--accent-soft)}
.ax-st>*{min-width:0;overflow-wrap:anywhere}
.ax-st .py{font-family:var(--mono);text-align:right}.ax-st b{text-align:center;color:var(--accent)}
.ax-code{background:#14274a;color:#dce8fb;border-radius:8px;padding:10px 12px;font-size:12.5px;line-height:1.7;margin:0;font-family:var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
.ax-code>div{border-radius:3px;padding:0 4px;margin:0 -4px}.ax-code>.on{background:#3a5f9c;color:#fff}.ax-code>.im{opacity:.7}
.ax-lg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13.5px;color:var(--muted);margin:6px 0}.ax-lg i{display:inline-block;width:13px;height:13px;border-radius:3px;margin-right:6px;vertical-align:-1px;box-sizing:border-box}
#w-applyanim .ax-t{width:100%}#w-applyanim .ax-t th,#w-applyanim .ax-t td{height:22px;text-align:center;transition:background .3s}
#w-applyanim .ax-t th{font-family:var(--mono);font-size:12px;white-space:normal;line-height:1.35}
@media(max-width:900px){.ax-flip>:nth-child(2){order:-1}}
@media(max-width:620px){#w-applyanim .ax-t th{font-size:10.5px}#w-applyanim .ax-t th,#w-applyanim .ax-t td{padding-inline:2px!important}.ax-hd,.ax-st{grid-template-columns:1fr 84px 1fr}.ax-st{font-size:12.5px;padding:5px}}`));
  const T = (g, x, y, t, o = {}) => s('text', { x, y, text: t, opacity: o.op ?? null, 'text-anchor': o.a || 'start', style: `font-size:${o.f || 13.5}px;font-weight:${o.w || 400};fill:${o.c || INK}${o.m ? ';font-family:var(--mono)' : ''}${o.halo ? ';paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round' : ''}` }, g);
  const R = (g, x, y, w, hh, o = {}) => s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 6, fill: o.f || '#fff', stroke: o.st || LN, 'stroke-width': o.sw ?? 1.4, 'stroke-dasharray': o.dash || null, opacity: o.op ?? null }, g);
  const PA = (g, d, o = {}) => s('path', { d, fill: 'none', stroke: o.c || AX, 'stroke-width': o.w || 2.4, 'stroke-dasharray': o.dash || null, 'stroke-linejoin': 'round', opacity: o.op ?? null }, g);
  const B = t => h('b', null, t), m = t => h('span', { class: 'm' }, t), sp = (t, c) => h('b', { style: { color: c } }, t), OKC = '#8fe3b0', NOC = '#ffb3a6';
  const lines = (el, a) => { el.innerHTML = ''; a.filter(Boolean).forEach(x => el.append(h('div', null, ...(Array.isArray(x) ? x : [x])))); };
  const at = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  const vis = (e, v, anim) => { e.style.transition = anim && !RM ? 'opacity .45s' : 'none'; e.setAttribute('opacity', +v); };
  const legend = a => h('div', { class: 'ax-lg' }, a.map(([t, st]) => h('span', null, h('i', { style: st }), t)));
  const seen = (msg, src) => [h('div', { class: 'note', style: { marginTop: '10px' } }, B('看懂了什麼：'), msg), h('p', { class: 'ai', style: { marginTop: '8px' } }, src)];
  const p1 = v => (v * 100).toFixed(1) + '%';
  /* 先量出每一步最高的文字框，固定高度，播放時版面不跳動 */
  function lock(els, count, get, set) { let w = 0; const go = () => { const q = els[0].clientWidth; if (!q || q === w) return; w = q; const k = get(), mx = els.map(() => 0); els.forEach(e => e.style.minHeight = ''); for (let i = 0; i < count(); i++) { set(i); els.forEach((e, j) => mx[j] = Math.max(mx[j], Math.ceil(e.getBoundingClientRect().height))); } els.forEach((e, j) => e.style.minHeight = mx[j] + 'px'); set(k); }; if ('ResizeObserver' in window) new ResizeObserver(go).observe(els[0]); return () => { w = 0; go(); }; }
  /* 讓圓點沿著折線走 */
  const along = (pts, q) => { const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = q * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, d / L[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= L[i]; } };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ================= 封面：Apply Model 要接兩條線 =================
  (function () {
    const box = $('#wire'); if (!box) return; const sv = svgBox(box, 360, 124), on = { mod: true, unl: false }, bs = document.querySelectorAll('.cover .demo [data-w]');
    const nd = (x, y, w, t, c) => { const r = R(sv, x, y, w, 34, { f: '#ffffff14', st: c }); const e = T(sv, x + w / 2, y + 22, t, { a: 'middle', w: 700, c: '#fff' }); return { r, e }; };
    const l1 = PA(sv, 'M112 25 L150 25 L150 54 L176 54', { c: '#ffcd72', w: 3 }), l2 = PA(sv, 'M112 101 L150 101 L150 72 L176 72', { c: '#83e2cd', w: 3 }), l3 = PA(sv, 'M284 63 L306 63', { c: '#83e2cd', w: 3 });
    nd(4, 8, 108, 'Decision Tree', '#ffcd72'); nd(4, 84, 108, 'Split Data', '#83e2cd'); const ap = nd(178, 46, 106, 'Apply Model', '#fff'), out = nd(306, 46, 50, '', '#94afcf');
    function draw() {
      const n = on.mod + on.unl; [[l1, on.mod], [l2, on.unl]].forEach(([e, v]) => { at(e, { opacity: v ? 1 : .35, 'stroke-dasharray': v ? 'none' : '4 5' }); }); at(l3, { opacity: n === 2 ? 1 : .25 });
      out.e.textContent = n === 2 ? '預測' : '？'; at(ap.r, { stroke: n === 2 ? '#83e2cd' : '#ffaf96' }); at(out.r, { stroke: n === 2 ? '#83e2cd' : '#94afcf' });
      $('#wired').textContent = `已接 ${n} / 2`; bs.forEach(b => b.setAttribute('aria-pressed', on[b.dataset.w]));
      $('.cover .diagnosis').textContent = n === 2 ? '兩條都接上了，可以執行：每位乘客多出 prediction 和 confidence 兩欄。' : on.mod ? '有模型，沒有測試資料：不知道要替誰預測。' : on.unl ? '有測試資料，沒有模型：不知道怎麼預測。' : '兩個輸入都空著，Apply Model 不能執行。';
    }
    bs.forEach(b => b.onclick = () => { on[b.dataset.w] = !on[b.dataset.w]; draw(); }); draw();
  })();

  // ================= P01 九個步驟：真實 Titanic 891 人走一遍 =================
  (function () {
    const ST = [['讀取資料', 'Read CSV / Retrieve', 'pd.read_csv()', '從 Repository 取出資料，或讀 CSV 檔。'], ['檢視與清理', 'Statistics / Replace Missing Values', 'df.describe()　df.fillna()', '先看分布與缺值，再決定怎麼補。'], ['特徵工程', 'Nominal to Numerical / Normalize', 'pd.get_dummies()　StandardScaler()', '類別轉數值、縮放。'], ['設定目標欄', '★ Set Role（label）', "y = df['label']", '指定哪一欄是答案。AI Studio 是在欄位上標記，Python 是存成變數 y。'], ['切分資料', 'Split Data', 'train_test_split()', '分成兩條線：上面 par1 給訓練，下面 par2 留著測試。'], ['訓練模型', 'Decision Tree / Naive Bayes ⋯', 'model.fit(X_train, y_train)', '輸入訓練資料，輸出一個「模型」（不是預測值）。'], ['套用模型', '★ Apply Model', 'model.predict(X_test)', '把學好的模型套到測試資料上。要接兩條線：模型和測試資料。'], ['評估', 'Performance (Classification)', 'classification_report()', '輸入帶預測的資料，輸出準確率、混淆矩陣。'], ['交叉驗證', '★ Cross Validation（巢狀子流程）', 'cross_val_score()', '雙擊打開，左邊放訓練，右邊放 Apply Model 和 Performance。']];
    const CODE = [[null, 'import pandas as pd'], [null, 'from sklearn.model_selection import train_test_split, cross_val_score'], [null, 'from sklearn.tree import DecisionTreeClassifier'], [null, 'from sklearn.metrics import classification_report'], [null, ''], [0, "df = pd.read_csv('titanic.csv')"], [1, 'print(df.describe()); print(df.isna().sum())'], [2, "X = pd.get_dummies(df.drop(columns=['Survived']))"], [3, "y = df['Survived']"], [4, 'X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3)'], [5, 'model = DecisionTreeClassifier().fit(X_tr, y_tr)'], [6, 'pred = model.predict(X_te)'], [7, 'print(classification_report(y_te, pred))'], [8, 'print(cross_val_score(DecisionTreeClassifier(), X, y, cv=10).mean())']];
    const NO = '①②③④⑤⑥⑦⑧⑨', N = 9; let fi = 0;
    /* 計算：和第 08 節「真實資料跑一次」的預設值相同（三欄、中位數補值、深度 3、70%） */
    const med = (a => a[Math.floor(a.length / 2)])(D.filter(r => r[3] >= 0).map(r => r[3]).sort((a, b) => a - b)), miss = D.filter(r => r[3] < 0).length;
    const P = D.map((r, i) => ({ i, y: r[0], x: [r[1], r[2], r[3] < 0 ? med : r[3]] })), sh = shuffle(P, U.rng(1992)), ntr = Math.round(P.length * .7), tr = sh.slice(0, ntr), te = sh.slice(ntr), tree = ML.cart(tr, 3, { minLeaf: 5 }), pr = (t, p) => ML.treeP(t, p.x) >= .5 ? 1 : 0;
    const cm = [[0, 0], [0, 0]]; te.forEach(p => cm[p.y][pr(tree, p)]++); const ok = cm[0][0] + cm[1][1], live = P.filter(p => p.y).length;
    const s2 = shuffle(P, U.rng(11)), folds = Array.from({ length: 10 }, (_, f) => { const e = s2.filter((_, i) => i % 10 === f), t = ML.cart(s2.filter((_, i) => i % 10 !== f), 3, { minLeaf: 5 }); return e.filter(p => pr(t, p) === p.y).length / e.length; }), mu = S.mean(folds), sd = S.sd(folds);
    const inTr = new Set(tr.map(p => p.i));
    const calc = h('div', { class: 'mv-calc' }), list = h('div', { class: 'ax-list' }), cd = h('pre', { class: 'ax-code' }), nb = h('div'), bx = h('div'), sv = svgBox(bx, 450, 300);
    const btn = ST.map(([n, op, py], i) => { const b = h('button', { class: 'ax-st', onclick: () => { p.stop(); p.go(i); } }, h('span', { class: 'py' }, py), B(`${NO[i]} ${n}`), h('span', null, op)); list.append(b); return b; });
    const cl = CODE.map(([st, t]) => { const e = h('div', { class: st == null ? 'im' : '' }, st != null ? t + `    # ${NO[st]}` : (t || ' ')); cd.append(e); return e; });
    /* 圖一：前 6 位乘客的資料表（①–⑤） */
    const tt = T(sv, 8, 18, '', { f: 14, w: 700 }), G = s('g', null, sv), CW = 82, X = j => 8 + j * CW, RY = i => 62 + i * 26, HD = ['艙等', '性別', '年齡', '存活'];
    const col = HD.map((t, j) => { const g = s('g', null, G), hr = R(g, X(j), 32, CW - 4, 26, { f: '#eaf1fa', st: 'none', rx: 4 }); T(g, X(j) + CW / 2 - 2, 50, t, { a: 'middle', w: 700 }); const c = Array.from({ length: 6 }, (_, i) => ({ r: R(g, X(j), RY(i), CW - 4, 23, { rx: 3, st: '#dce3ed', sw: 1 }), t: T(g, X(j) + CW / 2 - 2, RY(i) + 17, '', { a: 'middle' }) })); return { g, hr, c }; });
    const tag = Array.from({ length: 6 }, (_, i) => { const tn = inTr.has(i); return T(G, 442, RY(i) + 17, tn ? '訓練' : '測試', { a: 'end', w: 700, c: tn ? C.blue : ORT, op: 0 }); });
    const cap = T(G, 8, 244, '', { c: MUT }), bar = s('g', { opacity: 0 }, G), wT = 434 * ntr / P.length; R(bar, 8, 254, wT - 3, 34, { f: '#dbe8f9', st: C.blue, rx: 5 }); T(bar, 8 + wT / 2, 276, `par1 訓練 ${ntr} 人`, { a: 'middle', w: 700, c: C.blue }); R(bar, 8 + wT, 254, 434 - wT, 34, { f: '#fff1dc', st: OR, rx: 5 }); T(bar, 8 + wT + (434 - wT) / 2, 276, `par2 測試 ${te.length} 人`, { a: 'middle', w: 700, c: ORT });
    /* 圖二：⑥ 學到的樹（畫前兩層） */
    const gT = s('g', { opacity: 0 }, sv), nd = (x, y, w, a, b, o = {}) => { R(gT, x - w / 2, y, w, b ? 46 : 30, { f: o.f || '#fff', st: o.st || C.accent }); T(gT, x, y + 20, a, { a: 'middle', w: 700 }); if (b) T(gT, x, y + 38, b, { a: 'middle', f: 13, c: o.c || MUT }); };
    [[225, 62, 118, 98], [225, 62, 332, 98], [118, 128, 62, 176], [118, 128, 172, 176], [332, 128, 278, 176], [332, 128, 388, 176]].forEach(([a, b, c, d]) => s('line', { x1: a, y1: b, x2: c, y2: d, stroke: AX, 'stroke-width': 2 }, gT));
    const male = tree.l, fem = tree.r, lf = t => ({ f: t.p >= .5 ? '#e6f3eb' : '#fbeaea', st: t.p >= .5 ? C.good : C.bad, c: t.p >= .5 ? C.good : C.bad }), L2 = t => [`${t.n} 人`, `存活 ${Math.round(t.p * 100)}%`];
    nd(225, 32, 100, '性別？'); T(gT, 152, 84, '男', { a: 'end', c: MUT, halo: 1 }); T(gT, 296, 84, '女', { c: MUT, halo: 1 }); nd(118, 98, 120, `年齡 ≤ ${male.t} 歲？`); nd(332, 98, 120, `艙等 ≤ ${Math.floor(fem.t)}？`);
    [[62, male.l], [172, male.r], [278, fem.l], [388, fem.r]].forEach(([x, t], i) => { nd(x, 176, 98, ...L2(t), lf(t)); T(gT, x + (i % 2 ? 8 : -8), 158, i % 2 ? '否' : '是', { a: i % 2 ? 'start' : 'end', c: MUT, f: 13, halo: 1 }); }); T(gT, 225, 254, '每一格下面還會再分一次（最多 3 層）', { a: 'middle', c: MUT }); T(gT, 225, 278, `人數是訓練的 ${ntr} 人分到這一格的`, { a: 'middle', c: MUT });
    /* 圖三：⑦ 測試乘客的預測 */
    const gP = s('g', { opacity: 0 }, sv), kd = (y, q, n) => te.filter(p => p.y === y && pr(tree, p) === q).slice(0, n), ex = [...kd(0, 0, 2), ...kd(1, 1, 2), ...kd(1, 0, 1), ...kd(0, 1, 1)].sort((a, b) => a.i - b.i), PX = [8, 76, 144, 224, 344], PW = [64, 64, 76, 116, 98];
    ['艙等', '性別', '年齡', '存活機率', '預測'].forEach((t, j) => { R(gP, PX[j], 32, PW[j], 26, { f: j > 2 ? '#d9eff0' : '#eaf1fa', st: 'none', rx: 4 }); T(gP, PX[j] + PW[j] / 2, 50, t, { a: 'middle', w: 700 }); });
    ex.forEach((p, i) => { const q = ML.treeP(tree, p.x), v = [p.x[0], p.x[1] ? '1（女）' : '0（男）', p.x[2], q.toFixed(2), q >= .5 ? '1 存活' : '0 死亡']; v.forEach((t, j) => { R(gP, PX[j], RY(i), PW[j], 23, { rx: 3, st: '#dce3ed', sw: 1, f: j > 2 ? '#f0f9f9' : '#fff' }); T(gP, PX[j] + PW[j] / 2, RY(i) + 17, t, { a: 'middle', w: j > 2 ? 700 : 400 }); }); });
    T(gP, 8, 244, `測試的 ${te.length} 人每人都有一個預測，這裡畫 6 位`, { c: MUT }); T(gP, 8, 268, '機率 0.50 以上判存活', { c: MUT });
    /* 圖四：⑧ 混淆矩陣 */
    const gC = s('g', { opacity: 0 }, sv); ['預測死亡', '預測存活'].forEach((t, j) => T(gC, 184 + j * 160, 52, t, { a: 'middle', w: 700 })); ['真的死亡', '真的存活'].forEach((t, i) => T(gC, 92, 108 + i * 92, t, { a: 'end', w: 700 }));
    cm.forEach((r, i) => r.forEach((v, j) => { const g = i === j; R(gC, 106 + j * 160, 62 + i * 92, 154, 84, { f: g ? '#e6f3eb' : '#fbeaea', st: g ? C.good : C.bad }); T(gC, 183 + j * 160, 102 + i * 92, v, { a: 'middle', f: 24, w: 700, c: g ? C.good : C.bad }); T(gC, 183 + j * 160, 128 + i * 92, g ? '答對' : '答錯', { a: 'middle', c: g ? C.good : C.bad }); })); T(gC, 225, 270, `四格加起來＝測試的 ${te.length} 人`, { a: 'middle', c: MUT });
    /* 圖五：⑨ 十折 */
    const gV = s('g', { opacity: 0 }, sv), y = v => 250 - (v - .65) / .25 * 200, vx = i => 74 + i * 39; [.65, .7, .75, .8, .85, .9].forEach(v => { s('line', { x1: 52, x2: 442, y1: y(v), y2: y(v), class: 'grid' }, gV); T(gV, 46, y(v) + 5, Math.round(v * 100) + '%', { a: 'end', f: 13, c: MUT }); });
    s('line', { x1: 52, x2: 442, y1: y(mu), y2: y(mu), stroke: OR, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, gV); const dv = folds.map((v, i) => { T(gV, vx(i), 270, i + 1, { a: 'middle', f: 13, c: MUT }); return s('circle', { cx: vx(i), cy: y(v), r: 6, fill: C.blue }, gV); }); T(gV, 56, y(mu) - 9, `平均 ${p1(mu)}`, { w: 700, c: ORT, halo: 1 }); T(gV, 247, 292, '第幾輪（每輪換一份當考卷）', { a: 'middle', f: 13, c: MUT });
    const TT = ['titanic.csv：前 6 位乘客', '第 6 位的年齡補成 '+med, '性別改成數字', '存活這一欄是答案', '每個人分到其中一邊', '模型：一棵決策樹', '套到測試乘客', '測試乘客的對答案結果', '十輪的準確率'];
    const CAP = [`共 ${P.length} 列，這裡只畫 6 列、4 欄`, `全部有 ${miss} 人缺年齡，都補中位數 ${med}`, '男＝0，女＝1', `X＝左邊三欄，y＝存活（${live} 人活下來）`, ''];
    const TX = [['① 讀進來', `真實 Titanic 資料，${P.length} 位乘客，一列一位。`], ['② 看缺值，再補', `年齡缺 ${miss} 筆，用中位數 ${med} 補上。`, m(`${P.length} − ${miss} ＝ ${P.length - miss} 人本來就有年齡`), '這裡為了好懂先補再切；正式做法是先切，只用訓練資料算中位數（第 15 節）。'], ['③ 文字變數字', '很多演算法只吃數字，先把「男、女」換成 0 和 1。'], ['④ 指定答案欄', '橘色是答案 y，藍色是特徵 X。忘了這一步，⑥ 就不能跑。'], ['⑤ 切成兩份', '隨機切。測試那份先收起來，訓練時不能看。', m(`${P.length} × 70% ≈ ${ntr}，剩下 ${te.length}`)], ['⑥ 用訓練那份學', '產出的是一棵樹，也就是一套規則，還沒有任何人的預測。', m(`左邊兩格 ${male.l.n}＋${male.r.n}＝${male.n} 位男性`)], ['⑦ 把樹套到測試那份', '每個人沿著樹走到底，就得到機率和預測。這時還沒看答案。'], ['⑧ 拿預測和答案比', '對角線兩格是答對的人。', m(`(${cm[0][0]}＋${cm[1][1]}) ÷ ${te.length} ＝ ${p1(ok / te.length)}`)], ['⑨ 換十次考卷再平均', '⑧ 只考一次，有運氣成分。改成分 10 份，輪流當考卷。', m(`平均 ${p1(mu)} ± ${(sd * 100).toFixed(1)}`)]];
    function show(anim) {
      tt.textContent = TT[fi]; vis(G, fi < 5 ? 1 : 0, anim); [[gT, 5], [gP, 6], [gC, 7], [gV, 8]].forEach(([g, k]) => vis(g, fi === k ? 1 : 0, anim));
      D.slice(0, 6).forEach((r, i) => { const na = r[3] < 0; col[0].c[i].t.textContent = r[1]; col[1].c[i].t.textContent = fi >= 2 ? r[2] : r[2] ? '女' : '男'; col[2].c[i].t.textContent = na ? (fi >= 1 ? med : '（空）') : r[3]; col[3].c[i].t.textContent = r[0]; at(col[2].c[i].r, { fill: na && fi <= 1 ? (fi ? '#fff1dc' : '#fbeaea') : '#fff', stroke: na && fi === 1 ? OR : '#dce3ed' }); at(col[1].c[i].r, { fill: fi === 2 ? '#fff1dc' : '#fff' }); vis(tag[i], fi === 4 ? 1 : 0, anim); });
      const role = fi === 3 || fi === 4; col.forEach((c, j) => { c.g.style.transition = anim && !RM ? 'transform .5s' : 'none'; c.g.style.transform = role && j === 3 ? 'translateX(20px)' : 'none'; at(c.hr, { fill: role ? (j === 3 ? '#ffd9a8' : '#cfe0f7') : '#eaf1fa' }); if (role && j === 3) c.c.forEach(q => at(q.r, { fill: '#fff7eb' })); else if (j === 3 || j === 0) c.c.forEach(q => at(q.r, { fill: '#fff' })); });
      cap.textContent = CAP[fi] || ''; vis(bar, fi === 4 ? 1 : 0, anim); dv.forEach((e, i) => { e.style.transition = anim && !RM && fi === 8 ? `opacity .25s ${i * 110}ms` : 'none'; e.setAttribute('opacity', fi === 8 ? 1 : 0); });
      btn.forEach((b, i) => { b.classList.toggle('on', i === fi); b.setAttribute('aria-pressed', i === fi); }); cl.forEach((e, i) => e.classList.toggle('on', CODE[i][0] === fi));
      const [a, ...z] = TX[fi]; lines(calc, [B(a), ...z]); nb.innerHTML = ''; nb.append(h('div', { class: 'note ' + (fi === 3 || fi === 6 || fi === 8 ? 'warn' : ''), style: { fontSize: '14px' } }, h('span', null, B(`${NO[fi]} ${ST[fi][0]}：`), ST[fi][3])));
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 3000 }), set = i => { fi = i; show(false); };
    $('#w-nine').append(p.el, h('div', { class: 'grid2 stage ax-flip' }, h('div', null, h('div', { class: 'ax-hd' }, h('span', { style: { textAlign: 'right' } }, 'Python（pandas＋scikit-learn）'), h('span', { style: { textAlign: 'center' } }, '九個步驟'), h('span', null, 'AI Studio（拖拉運算子）')), list), h('div', null, calc, bx)), nb, ttl('完整 Python 程式'), cd,
      h('p', { class: 'ai', style: { marginTop: '8px' } }, '圖上的數字：真實 Titanic 891 人，只用艙等、性別、年齡三欄，樹最多 3 層，和第 08 節「真實資料跑一次」的預設值相同。程式是最短的寫法，沒有寫這些設定，所以跑出來的數字會有差異。'));
    lock([calc, nb], () => N, () => fi, set); fi = RM ? N - 1 : 0; show(false); p.sync(); autoplay(bx, p);
  })();

  // ================= P07 Set Role：一張表怎麼變成 X 和 y =================
  (function () {
    const COLS = [['pat_id', 'integer'], ['age', 'numerical'], ['sex', 'nominal'], ['bmi', 'numerical'], ['readmit', 'binominal']], ROWS = [['101', '72', '男', '24.8', 'yes'], ['102', '65', '女', '31.2', 'no'], ['103', '80', '女', '22.5', 'yes'], ['104', '58', '男', '27.9', 'no']];
    const RL = { ok: ['id', 'regular', 'regular', 'regular', 'label'], nolabel: ['id', 'regular', 'regular', 'regular', 'regular'], idleak: ['regular', 'regular', 'regular', 'regular', 'label'] }, KC = { regular: [C.blue, '#dbe8f9'], label: [ORT, '#ffe2b8'], id: [MUT, '#dde4ee'] }, N = 4;
    let mode = 'ok', fi = 0, an = null, cur = 0;
    const calc = h('div', { class: 'mv-calc' }), py = h('div'), bx = h('div'), sv = svgBox(bx, 450, 408), X = j => 48 + j * 80, W = 76;
    ['角色', '型別', '欄名'].forEach((t, i) => T(sv, 4, [28, 56, 80][i], t, { c: MUT }));
    const top = COLS.map(([nm, ty], j) => { const r = R(sv, X(j), 10, W, 26, { st: 'none', rx: 5 }), t = T(sv, X(j) + W / 2, 28, '', { a: 'middle', w: 700 }); T(sv, X(j) + W / 2, 56, ty, { a: 'middle', f: 13, c: MUT }); T(sv, X(j) + W / 2, 80, nm, { a: 'middle', w: 700, m: 1, f: 13 }); const c = ROWS.map((q, i) => { const e = R(sv, X(j), 90 + i * 25, W, 22, { rx: 3, st: '#dce3ed', sw: 1 }); T(sv, X(j) + W / 2, 106 + i * 25, q[j], { a: 'middle' }); return e; }); return { r, t, c }; });
    const BX = [[8, 248, 'X（特徵）', C.blue], [264, 88, 'y（答案）', ORT], [360, 86, '不進模型', MUT]].map(([x, w, t, c]) => { const r = R(sv, x, 212, w, 106, { f: '#f7faff', st: c, sw: 1.8 }); T(sv, x + 8, 232, t, { w: 700, c }); return r; }), emp = T(sv, 308, 268, '（空）', { a: 'middle', w: 700, c: C.bad, op: 0 });
    const chip = COLS.map(([nm]) => { const g = s('g', { opacity: 0 }, sv), r = R(g, 0, 0, W, 26, { rx: 5 }), t = T(g, W / 2, 18, nm, { a: 'middle', w: 700, m: 1, f: 13 }); return { g, r, t }; });
    const ban = s('g', { opacity: 0 }, sv), br = R(ban, 8, 332, 438, 68, { sw: 2 }), b1 = T(ban, 20, 358, '', { f: 15, w: 700 }), b2 = T(ban, 20, 384, '');
    const slot = () => { const n = { regular: 0 }; return RL[mode].map(r => r === 'label' ? [270, 242] : r === 'id' ? [365, 242] : (k => [14 + (k % 3) * 80, 242 + Math.floor(k / 3) * 34])(n.regular++)); };
    const RES = { ok: ['✓ 可以訓練', 'pat_id 留在表上，方便事後對回病人', C.good, '#e6f3eb'], nolabel: ['✘ 執行失敗', 'Input ExampleSet has no label attribute', C.bad, '#fbeaea'], idleak: ['⚠ 會跑，但結果不可信', '病歷號被當成特徵', C.bad, '#fdf0e7'] };
    const PY = { ok: "X = df[['age', 'sex', 'bmi']]\ny = df['readmit']\n# pat_id 不放進 X", nolabel: "X = df[['age', 'sex', 'bmi', 'readmit']]\ny = ?            # 沒有指定答案欄\n# 答案還混在 X 裡", idleak: "X = df[['pat_id', 'age', 'sex', 'bmi']]\ny = df['readmit']\n# 編號混進 X 了" };
    function text() {
      if (fi === 0) return [B('① Read CSV 之後，每一欄的角色預設都是 regular'), '系統還不知道哪一欄是答案、哪一欄只是編號。'];
      if (fi === 1) return [B('② 加一個 Set Role'), mode === 'ok' ? 'readmit 設成 label（要預測的答案），pat_id 設成 id（保留但不進模型）。' : mode === 'nolabel' ? '這次只把 pat_id 設成 id，忘了把 readmit 設成 label。' : '這次只設了 label，病歷號 pat_id 還留在 regular。', '看最上面那一列「角色」，數值都沒有變。'];
      if (fi === 2) return [B('③ 建模運算子依角色拿資料'), 'regular 進 X，label 進 y，id 不進模型。', m(`X＝${RL[mode].map((r, j) => r === 'regular' ? COLS[j][0] : 0).filter(Boolean).join('、')}`), m(`y＝${mode === 'nolabel' ? '（空）' : 'readmit'}`)];
      return mode === 'ok' ? [sp('④ ✓ 可以訓練', OKC), '等同 Python 分別存成 X 和 y。差別是 AI Studio 用角色「標」出來，不用拆表。'] : mode === 'nolabel' ? [sp('④ ✘ 執行失敗', NOC), '最常見的報錯：模型找不到答案欄。回去加 Set Role，把目標欄設成 label。'] : [sp('④ ⚠ 不會報錯，所以更危險', NOC), '模型可能硬背「哪個編號會再入院」。編號跟答案碰巧有關時，準確率會虛高。識別碼一律設成 id。'];
    }
    function show(anim) {
      if (an) an.stop(); const rl = fi ? RL[mode] : RL.ok.map(() => ''), sl = slot(), to = fi >= 2 ? 1 : 0, fr = anim ? cur : to;
      top.forEach((c, j) => { const k = rl[j]; c.t.textContent = k || 'regular'; c.t.style.fill = k ? KC[k][0] : MUT; at(c.r, { fill: k ? KC[k][1] : '#eaf0f8' }); c.c.forEach(e => at(e, { fill: k === 'label' ? '#fff7eb' : k === 'id' ? '#f1f4f9' : '#fff' })); });
      chip.forEach((c, j) => { const k = RL[mode][j], bad = (mode === 'idleak' && j === 0) || (mode === 'nolabel' && j === 4); at(c.r, { fill: bad ? '#fbeaea' : KC[k][1], stroke: bad ? C.bad : KC[k][0] }); c.t.style.fill = bad ? C.bad : KC[k][0]; });
      an = tween(anim && fr !== to ? 900 : 0, q => { cur = lerp(fr, to, q); chip.forEach((c, j) => { at(c.g, { transform: `translate(${lerp(X(j), sl[j][0], cur).toFixed(1)} ${lerp(63, sl[j][1], cur).toFixed(1)})`, opacity: Math.min(1, cur * 3) }); }); });
      vis(emp, fi >= 2 && mode === 'nolabel' ? 1 : 0, anim); at(BX[1], { stroke: fi >= 2 && mode === 'nolabel' ? C.bad : ORT });
      const [a, b, c, f] = RES[mode]; b1.textContent = a; b2.textContent = b; b1.style.fill = c; at(br, { stroke: c, fill: f }); vis(ban, fi === 3 ? 1 : 0, anim);
      lines(calc, text()); py.innerHTML = ''; py.append(ttl('同樣的事，Python 這樣寫'), pre(PY[mode])); py.style.visibility = fi >= 2 ? 'visible' : 'hidden';
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 3000 }), set = i => { fi = i; show(false); };
    const re = () => { p.stop(); lk(); fi = N - 1; show(false); p.sync(); };
    $('#w-roleanim').append(row(seg([['ok', '正確設定'], ['nolabel', '忘了設 label'], ['idleak', '病歷號沒設 id']], () => mode, v => mode = v, re)), p.el, h('div', { class: 'grid2 stage' }, bx, h('div', null, calc, py)),
      ...seen('Role 不會改動任何數值，它只是告訴後面的運算子「這一欄拿來做什麼」。label 是答案 y、regular 是特徵 X、id 留著對回病人但不進模型。忘了設 label 會直接報錯；病歷號留在 regular 卻不會報錯，只會讓模型背編號——這種錯更難發現。', '欄位與資料同講義第 20 頁（示意）；報錯訊息見第 39 頁，常見卡關點見第 43 頁。'));
    const lk = lock([calc, py], () => N, () => fi, set); fi = RM ? N - 1 : 0; show(false); p.sync(); autoplay(bx, p);
  })();

  // ================= P08 Apply Model：模型是公式，套上去才有答案 =================
  (function () {
    const TEST = [['女', 1, 29, 1], ['男', 3, 22, 0], ['男', 3, 6, 1], ['女', 3, 41, 0], ['男', 1, 45, 0]];
    const pred = r => r[0] === '女' ? (r[1] <= 2 ? [1, .95] : [1, .58]) : (r[2] < 10 ? [1, .67] : [0, r[1] === 1 ? .62 : .87]);
    /* 每位乘客在樹上走過的節點 */
    const NP = { rt: [225, 156], f: [112, 222], ma: [312, 222], l1: [56, 298], l2: [166, 298], l3: [262, 298], c: [372, 288], l4: [314, 362], l5: [404, 362] }, way = r => r[0] === '女' ? ['rt', 'f', r[1] <= 2 ? 'l1' : 'l2'] : r[2] < 10 ? ['rt', 'ma', 'l3'] : ['rt', 'ma', 'c', r[1] === 1 ? 'l4' : 'l5'];
    let wrong = false, fi = 0, an = null; const N = () => wrong ? 3 : 8;
    const calc = h('div', { class: 'mv-calc' }), bx = h('div'), sv = svgBox(bx, 450, 396), HD = ['sex', 'pclass', 'age', 'Survived（label）', 'prediction', 'confidence'];
    const par1 = [[54, 60], [54, 30], [122, 30]], par2 = [[104, 92], [236, 92]], mod = [[222, 30], [284, 30], [284, 60]], lab = [[332, 82], [348, 82]], bad = [[222, 30], [396, 30], [396, 60]], dd = q => 'M' + q.map(a => a.join(' ')).join(' L');
    const w1 = PA(sv, dd(par1), { c: C.blue }), w2 = PA(sv, dd(par2), { c: C.accent }), w3 = PA(sv, dd(mod), { c: OR }), w4 = PA(sv, dd(lab), { c: C.accent }), w5 = PA(sv, dd(bad), { c: C.bad, w: 3, dash: '7 5', op: 0 });
    const ops = [[6, 60, '③ Split Data', '70%／30%'], [122, 6, 'Decision Tree', '④ 70% 訓練'], [236, 60, 'Apply Model', '⑤ 套用'], [348, 60, 'Performance', '⑥ 對答案']].map(([x, y, a, b]) => { const r = R(sv, x, y, x === 122 ? 100 : 98, 46); T(sv, x + 49, y + 20, a, { a: 'middle', w: 700 }); T(sv, x + 49, y + 38, b, { a: 'middle', f: 13, c: MUT }); return r; });
    T(sv, 60, 50, 'par1', { f: 13, m: 1, c: C.blue }); T(sv, 170, 108, 'par2：30% 測試', { f: 13, a: 'middle', c: C.accent }); T(sv, 232, 84, 'unl', { f: 13, m: 1, a: 'end', c: C.accent }); const mt = T(sv, 228, 22, 'mod', { f: 13, m: 1, c: ORT }), bt = T(sv, 404, 24, '✘ 型別不合', { a: 'middle', f: 13, w: 700, c: C.bad, op: 0 });
    /* 樹 */
    const g = s('g', { opacity: 0 }, sv), E = [['rt', 'f', '女'], ['rt', 'ma', '男'], ['f', 'l1', '是'], ['f', 'l2', '否'], ['ma', 'l3', '是'], ['ma', 'c', '否'], ['c', 'l4', '是'], ['c', 'l5', '否']].map(([a, b, t]) => { const l = s('line', { x1: NP[a][0], y1: NP[a][1], x2: NP[b][0], y2: NP[b][1], stroke: AX, 'stroke-width': 2 }, g); return { k: a + b, l, t, m: [(NP[a][0] + NP[b][0]) / 2, (NP[a][1] + NP[b][1]) / 2] }; });
    T(g, 8, 150, 'mod＝一棵樹（公式）', { w: 700, c: ORT }); E.forEach(e => T(g, e.m[0], e.m[1] + 5, e.t, { a: 'middle', f: 13, c: MUT, halo: 1 }));
    const nd = {}; [['rt', 'sex？', 70], ['f', 'pclass ≤ 2？', 98], ['ma', 'age < 10？', 90], ['c', 'pclass＝1？', 98]].forEach(([k, t, w]) => { nd[k] = R(g, NP[k][0] - w / 2, NP[k][1] - 15, w, 30, { f: '#fff7eb', st: OR }); T(g, NP[k][0], NP[k][1] + 5, t, { a: 'middle', w: 700, f: 13 }); });
    [['l1', 1, .95], ['l2', 1, .58], ['l3', 1, .67], ['l4', 0, .62], ['l5', 0, .87]].forEach(([k, v, c]) => { nd[k] = R(g, NP[k][0] - 42, NP[k][1] - 22, 84, 44, { f: v ? '#e6f3eb' : '#fbeaea', st: v ? C.good : C.bad }); T(g, NP[k][0], NP[k][1] - 3, v ? '1 活' : '0 死', { a: 'middle', w: 700, c: v ? C.good : C.bad }); T(g, NP[k][0], NP[k][1] + 15, c.toFixed(2), { a: 'middle', f: 13, m: 1, c: MUT }); });
    const dot = s('circle', { r: 7.5, fill: OR, stroke: '#fff', 'stroke-width': 2.5, opacity: 0 }, sv);
    /* 測試表：每一步填一列 */
    const tb = h('table', { class: 'dt ax-t' }, h('tr', null, HD.map((t, j) => h('th', { style: j === 3 ? { background: '#fdf0e7' } : j > 3 ? { background: '#d9eff0' } : null }, t === 'Survived（label）' ? ['Survived', h('br'), '（label）'] : t)))), TR = TEST.map(r => { const c = HD.map((_, j) => h('td', null, j < 4 ? r[j] : '')), t = h('tr', null, c); tb.append(t); return { t, c }; }), okN = TEST.filter(r => pred(r)[0] === r[3]).length;
    const out = h('div');
    function text() {
      if (fi === 0) return [B('③ Split Data 把資料分成兩份'), '70% 拿去訓練，30% 先收起來當考卷。', '下表是考卷裡的 5 位乘客（示意）。'];
      if (fi === 1) return [B('④ Decision Tree 從 70% 學出一棵樹'), '從 mod 埠送出來的是這棵樹，也就是「公式」。', '看下表：prediction 還是空的。'];
      if (wrong) return [sp('✘ 把 Decision Tree 直接接到 Performance', NOC), 'Performance 要的是「有 prediction 欄的資料表」，mod 只是一個模型。', '紅色虛線接不起來：中間少了 Apply Model。'];
      if (fi < 7) { const k = fi - 2, r = TEST[k], [v, c] = pred(r), q = r[0] === '女' ? `女 → pclass ${r[1]}${r[1] <= 2 ? ' ≤ 2' : ' > 2'}` : r[2] < 10 ? `男 → ${r[2]} 歲 < 10` : `男 → ${r[2]} 歲 ≥ 10 → pclass ${r[1]}`; return [B(`⑤ Apply Model：第 ${k + 1} 位乘客走一遍樹`), m(q), `走到底：預測 ${v}（${v ? '活' : '死'}），有 ${Math.round(c * 100)}% 的把握。`, k ? '' : '每位乘客多出 prediction、confidence 兩欄。']; }
      return [B('⑥ Performance 比 Survived 和 prediction'), m(`答對 ${okN} ÷ ${TEST.length} ＝ ${(okN / TEST.length * 100).toFixed(0)}%（這 5 筆示意）`), '紅色那列：女性、三等艙，模型猜活、實際沒活下來。'];
    }
    function show(anim) {
      if (an) an.stop(); const act = wrong && fi === 2 ? 3 : fi < 2 ? fi : fi < 7 ? 2 : 3, W = wrong && fi === 2, k = fi - 2, wk = !wrong && k >= 0 && k < 5;
      ops.forEach((r, i) => at(r, { fill: i === act ? (W ? '#fbeaea' : '#fff1dc') : '#fff', stroke: i === act ? (W ? C.bad : OR) : i < act && !(W && i === 2) ? C.accent : LN, 'stroke-width': i === act ? 2.6 : 1.4 }));
      vis(w1, fi >= 0 ? 1 : 0); vis(w3, W ? 0 : fi >= 1 ? 1 : .25, anim); vis(w2, W ? .25 : 1, anim); vis(w4, W ? .25 : fi >= 7 ? 1 : .35, anim); vis(w5, W ? 1 : 0, anim); vis(bt, W ? 1 : 0, anim); vis(mt, 1); vis(g, fi >= 1 ? 1 : 0, anim);
      const pt = wk ? way(TEST[k]) : [], on = new Set(pt.slice(1).map((n, i) => pt[i] + n)); E.forEach(e => at(e.l, { stroke: on.has(e.k) ? OR : AX, 'stroke-width': on.has(e.k) ? 4 : 2 })); Object.keys(nd).forEach(n => at(nd[n], { 'stroke-width': pt.includes(n) ? 3.4 : 1.4 }));
      const fill = (i, v) => { const [a, c] = pred(TEST[i]); TR[i].c[4].textContent = v ? a : ''; TR[i].c[5].textContent = v ? c.toFixed(2) : ''; };
      TR.forEach((r, i) => { const hit = pred(TEST[i])[0] === TEST[i][3], end = !wrong && fi === 7; r.t.classList.toggle('now', wk && i === k); [3, 4].forEach(j => r.c[j].style.background = end ? (hit ? '#e6f3eb' : '#fbdcdc') : ''); fill(i, !wrong && i < k); });
      const mv = (q, ms, done) => { dot.setAttribute('opacity', 1); an = tween(anim ? ms : 0, z => { const a = along(q, z); at(dot, { cx: a[0].toFixed(1), cy: a[1].toFixed(1) }); }, done); };
      if (wk) mv(pt.map((n, i) => i === pt.length - 1 ? [NP[n][0], NP[n][1] - 26] : NP[n]), 1100, () => fill(k, true)); else if (fi === 0) mv([[104, 92], [224, 92]], 1000); else if (fi === 1) mv([[54, 60], [54, 30], [110, 30]], 1000); else if (W) mv([[222, 30], [330, 30]], 700); else mv([[332, 82], [340, 82]], 500);
      lines(calc, text());
    }
    const p = player({ count: N, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i < 2 || i > 5 ? 3000 : 2500 }), set = i => { fi = i; show(false); }, re = () => { p.stop(); lk(); fi = N() - 1; show(false); p.sync(); };
    $('#w-applyanim').append(row(seg([[false, '正確接法'], [true, '常見錯接']], () => wrong, v => wrong = v, re)), p.el, h('div', { class: 'grid2 stage' }, bx, h('div', null, calc, h('div', { class: 'tscroll' }, tb), out)),
      ...seen('建模運算子輸出的是 mod——一條「考卷公式」，不是答案。要經過 Apply Model 把公式套到測試資料，表上才會多出 prediction 與 confidence；Performance 再拿真正的 label 去對 prediction。等同 Python 的 model.fit() 之後還要 model.predict()。', '5 筆乘客與樹的規則為示意；六運算子流程同講義第 22 頁，Apply Model ↔ predict() 對照見第 27 頁。'));
    const lk = lock([calc], N, () => fi, set); fi = RM ? N() - 1 : 0; show(false); p.sync(); autoplay(bx, p);
  })();

  // ================= P09 Cross Validation：十份輪流當考卷 =================
  (function () {
    const ACC = [.696, .764, .718, .685, .786, .741, .707, .775, .730, .718], mean = S.mean(ACC), sd = S.sd(ACC), N = 13; let fi = 0, an = null;
    const calc = h('div', { class: 'mv-calc' }), b1 = h('div'), b2 = h('div'), s1 = svgBox(b1, 450, 312), s2 = svgBox(b2, 450, 262);
    T(s1, 66, 16, '第幾份資料', { f: 13, c: MUT }); T(s1, 446, 38, '準確率', { a: 'end', w: 700 });
    const X = j => 64 + j * 31, Y = i => 46 + i * 26; for (let j = 0; j < 10; j++) T(s1, X(j) + 14, 38, j + 1, { a: 'middle', w: 700 });
    const rw = ACC.map((v, i) => ({ l: T(s1, 4, Y(i) + 17, `第 ${i + 1} 輪`), c: Array.from({ length: 10 }, (_, j) => R(s1, X(j), Y(i), 28, 22, { rx: 3, f: PALE, st: 'none' })), t: T(s1, 446, Y(i) + 17, p1(v), { a: 'end', m: 1, w: 700, op: 0 }) }));
    R(s2, 4, 4, 442, 110, { f: '#f7faff' }); T(s2, 14, 24, '雙擊 Cross Validation 看到的內層畫布', { f: 13, c: MUT }); R(s2, 14, 34, 172, 70, { st: C.blue, sw: 1.8 }); T(s2, 24, 53, '左：Training', { w: 700, c: C.blue }); const tr = T(s2, 24, 74, '', { f: 13 }); T(s2, 24, 94, 'Decision Tree', { f: 13 }); R(s2, 236, 34, 202, 70, { st: OR, sw: 1.8 }); T(s2, 246, 53, '右：Testing', { w: 700, c: ORT }); const te = T(s2, 246, 74, '', { f: 13 }); T(s2, 246, 94, 'Apply Model → Performance', { f: 13 });
    s('line', { x1: 186, x2: 236, y1: 69, y2: 69, stroke: AX, 'stroke-width': 2.4 }, s2); T(s2, 211, 58, 'mod', { a: 'middle', f: 13, m: 1, c: MUT }); const dot = s('circle', { cy: 69, r: 7.5, fill: OR, stroke: '#fff', 'stroke-width': 2.5, opacity: 0 }, s2);
    const x = v => 74 + (v - .66) / .14 * 362; [.66, .7, .74, .78].forEach(v => { s('line', { x1: x(v), x2: x(v), y1: 128, y2: 236, class: 'grid' }, s2); T(s2, x(v), 254, Math.round(v * 100) + '%', { a: 'middle', f: 13, c: MUT }); });
    const band = R(s2, x(mean - sd), 146, x(mean + sd) - x(mean - sd), 34, { f: '#dbe8f9', st: 'none', rx: 4, op: 0 }); T(s2, 4, 168, '10 輪', { w: 700 }); T(s2, 4, 218, '只切 1 次', { w: 700, f: 13 }); const dots = ACC.map((v, i) => s('circle', { cx: x(v), cy: i === 9 ? 173 : i === 2 ? 157 : 163, r: 5.5, fill: OR, stroke: '#fff', 'stroke-width': 1.5, opacity: 0 }, s2));
    const ml = s('g', { opacity: 0 }, s2); s('line', { x1: x(mean), x2: x(mean), y1: 142, y2: 184, stroke: C.blue, 'stroke-width': 3 }, ml); T(ml, x(mean), 136, `平均 ${p1(mean)}`, { a: 'middle', w: 700, c: C.blue, halo: 1 });
    const one = s('g', { opacity: 0 }, s2); R(one, x(.679), 204, x(.765) - x(.679), 18, { f: '#f3c9c9', st: C.bad, rx: 4 }); T(one, x(.722), 218, '67.9%–76.5%', { a: 'middle', w: 700, c: '#8f2424', f: 13 });
    function text() {
      if (fi === 0) return [B('先把 891 筆分成 10 份'), '分層抽樣，每份約 89 筆，存活比例差不多。', '接下來跑 10 輪，每輪換一份當考卷。'];
      if (fi <= 10) return [B(`第 ${fi} 輪：第 ${fi} 份當考卷`), '藍色 9 份在左欄訓練，模型經過 mod 交給右欄，去考沒看過的橘色那份。', m(`準確率 ${p1(ACC[fi - 1])}`)];
      if (fi === 11) return [B('10 輪平均'), m(ACC.map(v => (v * 100).toFixed(1)).join('＋') + ` ＝ ${(mean * 1000).toFixed(1)}`), m(`${(mean * 1000).toFixed(1)} ÷ 10 ＝ ${p1(mean)}，標準差 ${(sd * 100).toFixed(1)}%`), '橘色排成一條斜線：每一份剛好當過一次考卷。'];
      return [B('對照：只切一次 70/30'), '換 60 個亂數種子，準確率從 67.9% 跳到 76.5%（紅色區間）。', '只報最高的那一次會高估模型。要報 10 折的平均 ± 標準差。'];
    }
    function show(anim) {
      if (an) an.stop(); const k = Math.min(fi, 10), run = fi >= 1 && fi <= 10;
      rw.forEach((r, i) => { const on = i < k, cur = run && i === k - 1; r.c.forEach((c, j) => { c.style.transition = anim && !RM ? 'fill .3s' : 'none'; at(c, { stroke: cur ? (i === j ? ORT : C.blue) : 'none', 'stroke-width': 1.6 }); c.style.fill = !on ? PALE : i === j ? OR : '#bcd3f3'; }); r.l.style.fontWeight = cur ? 700 : 400; r.l.style.fill = on ? INK : MUT; vis(r.t, i < k - (cur && anim ? 1 : 0) ? 1 : 0); r.t.style.fill = cur ? ORT : INK; });
      dots.forEach((d, i) => vis(d, i < k - (run && anim ? 1 : 0) ? 1 : 0)); tr.textContent = run ? `第 ${fi} 份以外的 9 份` : '其餘 9 份訓練'; te.textContent = run ? `第 ${fi} 份（約 89 筆）` : '1 份當考卷';
      vis(band, fi >= 11 ? 1 : 0, anim); vis(ml, fi >= 11 ? 1 : 0, anim); vis(one, fi === 12 ? 1 : 0, anim); dot.setAttribute('opacity', run ? 1 : 0);
      if (run) an = tween(anim ? 550 : 0, q => dot.setAttribute('cx', lerp(186, 228, q)), () => { vis(rw[k - 1].t, 1); vis(dots[k - 1], 1); });
      lines(calc, text());
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: i => i < 2 ? 2600 : i < 10 ? 1100 : 3400 }), set = i => { fi = i; show(false); };
    $('#w-cvanim').append(p.el, h('div', { class: 'grid2 stage' }, h('div', null, b1, legend([['這一輪的考卷', { background: OR }], ['拿來訓練', { background: '#bcd3f3' }], ['還沒跑', { background: PALE, border: '1px solid ' + LN }]])), h('div', null, calc, b2)),
      ...seen('Cross Validation 是一個「容器」：雙擊進去，左欄放訓練、右欄放 Apply Model 與 Performance。外層把資料分 10 份，輪流拿 1 份當考卷、9 份訓練，跑 10 次再平均。比起只切一次，平均 ± 標準差才說得出「這個模型大概有多準、會晃多少」。等同 Python 的 cross_val_score(cv=10)。', '每輪準確率為示意，平均 73.2%、標準差 3.4% 與單次切分 67.9%–76.5% 來自講義第 43 頁的模擬資料（仿 Titanic 結構 891 筆），不是真實乘客。'));
    lock([calc], () => N, () => fi, set); fi = RM ? N - 1 : 0; show(false); p.sync(); autoplay(b1, p);
  })();

  // ================= P15 Normalize 放在切分前還是後 =================
  (function () {
    const N = 8, sh = shuffle(D.map((_, i) => i), U.rng(247)), nT = Math.round(D.length * .7), age = a => a.map(i => D[i][3]).filter(v => v >= 0), tr = age(sh.slice(0, nT)), te = age(sh.slice(nT)), all = tr.concat(te), f1 = v => v.toFixed(1); let fi = 0;
    const M = { a: [+f1(S.mean(all)), +f1(S.sd(all))], b: [+f1(S.mean(tr)), +f1(S.sd(tr))] }, who = te.find(v => v >= 40 && v % 1 === 0), z = q => ((who - q[0]) / q[1]).toFixed(2);
    const calc = h('div', { class: 'mv-calc' }), b1 = h('div'), b2 = h('div'), s1 = svgBox(b1, 450, 316), s2 = svgBox(b2, 450, 250);
    const lane = (y, t, c, nds) => { const g = s('g', null, s1), bg = R(g, 3, y, 444, 148, { f: '#f7faff' }); T(g, 14, y + 22, t, { w: 700, c, f: 14 }); [0, 1, 2].forEach(i => s('line', { x1: 110 + i * 110, x2: 122 + i * 110, y1: y + 58, y2: y + 58, stroke: AX, 'stroke-width': 2.4 }, g)); const n = nds.map(([a, b], i) => { const r = R(g, 12 + i * 110, y + 34, 98, 48); T(g, 61 + i * 110, y + 54, a, { a: 'middle', w: 700 }); T(g, 61 + i * 110, y + 73, b, { a: 'middle', f: 13, c: MUT }); return r; }); return { g, bg, n }; };
    const A = lane(4, '✘ 常見寫法：先 Normalize，再切分', C.bad, [['全部 891 人', '含考卷'], ['Normalize', '用全部算'], ['Split Data', '70%／30%'], ['建模、評分', '分數偏樂觀']]), Bn = lane(164, '✔ 防洩漏寫法：先切分，再 Normalize', C.good, [['全部 891 人', '先不算'], ['Split Data', '先切開'], ['Normalize', '只看 70%'], ['Apply Model', '套到 30%']]);
    const lk1 = s('g', { opacity: 0 }, A.g); PA(lk1, 'M61 86 C61 112 171 112 171 86', { c: C.bad, dash: '6 5' }); T(lk1, 116, 132, '考卷的年齡也被拿去算平均', { a: 'middle', w: 700, c: C.bad, f: 13 }); const lk2 = s('g', { opacity: 0 }, Bn.g); PA(lk2, 'M281 246 C281 272 391 272 391 246', { c: C.good, dash: '6 5' }); T(lk2, 336, 292, `帶過去：平均 ${M.b[0]}、標準差 ${M.b[1]}`, { a: 'middle', w: 700, c: C.good, f: 13 });
    /* 年齡分布：藍＝訓練，橘＝考卷 */
    const bin = a => Array.from({ length: 8 }, (_, i) => a.filter(v => Math.min(7, Math.floor(v / 10)) === i).length), hT = bin(tr), hE = bin(te), mx = Math.max(...hT.map((v, i) => v + hE[i])), x = v => 40 + v / 80 * 400, y = v => 212 - v / mx * 160, ttl2 = T(s2, 6, 16, '', { w: 700 });
    [0, 100, 200].filter(v => v <= mx).forEach(v => { s('line', { x1: 40, x2: 440, y1: y(v), y2: y(v), class: 'grid' }, s2); T(s2, 34, y(v) + 5, v, { a: 'end', f: 13, c: MUT }); });
    const rT = hT.map((v, i) => R(s2, x(i * 10) + 2, y(v), 46, y(0) - y(v), { rx: 2, f: '#8fb4e6', st: C.blue, sw: 1.4 })), rE = hE.map((v, i) => R(s2, x(i * 10) + 2, y(hT[i] + v), 46, y(0) - y(v), { rx: 2, f: '#f3b670', st: ORT, sw: 1.4 })); s('line', { x1: 40, x2: 440, y1: 212, y2: 212, class: 'axis' }, s2); [0, 20, 40, 60, 80].forEach(v => T(s2, x(v), 230, v, { a: 'middle', f: 13, c: MUT })); T(s2, 440, 247, '年齡（歲）', { a: 'end', f: 13, c: MUT });
    const mg = s('g', { opacity: 0 }, s2), ml = s('line', { y1: 40, y2: 212, stroke: INK, 'stroke-width': 3 }, mg), mt = T(mg, 0, 38, '', { w: 700, halo: 1 });
    const TT = ['714 位有年齡的乘客', '一起算：訓練＋考卷', '考卷裡的一位乘客', '考卷裡的一位乘客', '考卷先收起來', '只用訓練資料算', '套到考卷，不重算', '兩種寫法的差別'];
    function text() {
      const { a, b } = M;
      if (fi === 0) return [B('先看清楚：哪些人之後要當考卷'), `891 人隨機切成 ${nT} 和 ${891 - nT}。有年齡的 714 人裡：`, m(`藍 ${tr.length} 人訓練＋橘 ${te.length} 人考卷`)];
      if (fi === 1) return [B('上排 ①：先 Normalize 全部'), '算平均與標準差時，連之後要當考卷的人也算進去了。', m(`714 人：平均 ${a[0]}、標準差 ${a[1]}`)];
      if (fi === 2) return [B('上排 ②：這時才切分'), `考卷裡有一位 ${who} 歲的乘客，標準化後是：`, m(`(${who} − ${a[0]}) ÷ ${a[1]} ＝ ${z(a)}`), `${a[0]} 裡面已經有這個人自己的年齡。`];
      if (fi === 3) return [sp('考卷的資訊已經混進前處理', NOC), '縮放造成的差異通常不大；換成目標編碼、SMOTE、特徵選擇，分數會被灌水得很明顯。'];
      if (fi === 4) return [B('下排 ①：先 Split'), '橘色的考卷先收起來，後面的計算都看不到。'];
      if (fi === 5) return [B('下排 ②：只用訓練資料 Normalize'), m(`${tr.length} 人：平均 ${b[0]}、標準差 ${b[1]}`), '除了資料，還會輸出一組「前處理模型」，內容就是這兩個數字。'];
      if (fi === 6) return [B('下排 ③：Apply Model 把同一組數字套到考卷'), `同一位 ${who} 歲的乘客：`, m(`(${who} − ${b[0]}) ÷ ${b[1]} ＝ ${z(b)}`)];
      return [sp('考卷只被「套用」，從沒參與「計算」', OKC), '在 AI Studio 裡，把 Normalize 放進 Cross Validation 的左欄，右欄用 Apply Model 套用它的前處理模型。', m(`標準化結果：上排 ${z(a)}，下排 ${z(b)}`)];
    }
    function show(anim) {
      const up = fi >= 1 && fi <= 3, dn = fi >= 4 && fi <= 6, na = [-1, 1, 2, 3][fi] ?? -1, nb = fi >= 4 && fi <= 6 ? fi - 3 : -1;
      vis(A.g, dn ? .35 : 1, anim); vis(Bn.g, up ? .35 : 1, anim); A.n.forEach((r, i) => at(r, { stroke: i === na ? C.bad : LN, 'stroke-width': i === na ? 3 : 1.4, fill: i === na ? '#fbeaea' : '#fff' })); Bn.n.forEach((r, i) => at(r, { stroke: i === nb ? C.good : LN, 'stroke-width': i === nb ? 3 : 1.4, fill: i === nb ? '#e6f3eb' : '#fff' }));
      if (fi === 0) { at(A.n[0], { stroke: OR, 'stroke-width': 3 }); at(Bn.n[0], { stroke: OR, 'stroke-width': 3 }); }
      vis(lk1, up || fi === 7 ? 1 : 0, anim); vis(lk2, fi >= 6 ? 1 : 0, anim); ttl2.textContent = TT[fi];
      const only = who => Math.floor(who / 10); rE.forEach((e, i) => vis(e, fi === 4 || fi === 5 ? .16 : (fi === 2 || fi === 3 || fi === 6) && i !== only(who) ? .3 : 1, anim)); rT.forEach(e => vis(e, fi === 2 || fi === 3 || fi === 6 ? .3 : 1, anim));
      const q = up ? M.a : fi >= 5 ? M.b : null; vis(mg, q ? 1 : 0, anim); if (q) { at(ml, { x1: x(q[0]), x2: x(q[0]) }); at(mt, { x: x(q[0]) + 8 }); mt.textContent = `平均 ${q[0]}、標準差 ${q[1]}`; }
      lines(calc, text());
    }
    const p = player({ count: () => N, get: () => fi, set: i => { fi = i; show(true); }, ms: () => 3300 }), set = i => { fi = i; show(false); };
    $('#w-leakanim').append(p.el, h('div', { class: 'grid2 stage' }, b1, h('div', null, calc, b2, legend([['訓練 70%', { background: '#8fb4e6' }], ['考卷 30%', { background: '#f3b670' }]]))),
      ...seen('任何「要從資料算出參數」的前處理——縮放、補值、目標編碼、SMOTE、特徵選擇——都只能看訓練資料，再把算出來的參數套到測試資料。畫布上順序一眼就看得出來，這正是講義說 AI Studio「防洩漏看得見」的意思。想看數字被灌水多少，到演算法實驗室 A10「資料洩漏實證對照」。', '平均與標準差由真實 Titanic 891 人的年齡算出（177 人沒有年齡，沒算進去），只示範一次隨機切分；概念對應講義第 37 頁，量化對照見演算法實驗室 A10。'));
    lock([calc], () => N, () => fi, set); fi = RM ? N - 1 : 0; show(false); p.sync(); autoplay(b1, p);
  })();

  Motion.init({ skip: ['p05', 'p17', 'p18'] });
})();
