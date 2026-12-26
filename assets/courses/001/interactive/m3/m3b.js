/* M3 互動頁 B：PART 08–14 */
(function () {
  'use strict';
  const { h, $, S, fmt, C, rng, randn, seg, slider, Store } = U;
  const { cap, COL } = window.M3;
  const pca = X => { const p = X[0].length, m = Array.from({ length: p }, (_, j) => S.mean(X.map(x => x[j]))), E = ML.eigSym(ML.covMatrix(X));
    const vals = E.values, vecs = E.vectors.map(v => { const big = v.reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a, 0); return big < 0 ? v.map(x => -x) : v; }); return { m, vals, vecs, proj: (x, k = 2) => vecs.slice(0, k).map(v => v.reduce((s, vj, j) => s + vj * (x[j] - m[j]), 0)) }; };
  const dl = (name, csv) => { const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };

  // ================= P08 群組剖析 =================
  (function () {
    const F = ['年齡', '年支出', '就診次數', '共病數'], r = rng(808), X = [];
    [[57, [74, 18, 4, 1.5], [6, 6, 1.5, .8]], [61, [38, 52, 3, .6], [7, 9, 1.4, .6]], [62, [63, 34, 11, 3.6], [7, 8, 2, .9]]].forEach(([n, mu, sd]) => { for (let i = 0; i < n; i++) X.push(mu.map((m, j) => Math.max(0, m + sd[j] * randn(r)))); });
    const Z = ML.standardize(X).Z; let k = 3; const st = Store.get('m3:profile', {}); const out = h('div');
    function draw() { out.innerHTML = ''; const km = ML.kmeans(Z, k, { seed: 8, runs: 5 });
      const G = Array.from({ length: k }, (_, c) => { const idx = km.lab.map((l, i) => l === c ? i : -1).filter(i => i >= 0); return { c, n: idx.length, z: F.map((_, j) => S.mean(idx.map(i => Z[i][j]))), raw: F.map((_, j) => S.mean(idx.map(i => X[i][j]))) }; });
      const W = 640, H = 270, m = { l: 40, r: 10, t: 14, b: 30 }, box = h('div'), sv = U.svgBox(box, W, H), y = U.scale(-1.6, 1.6, H - m.b, m.t), gw = (W - m.l - m.r) / F.length, bw = Math.min(30, (gw - 20) / k);
      [-1.5, -1, -.5, 0, .5, 1, 1.5].forEach(t => { U.s('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: t ? 'grid' : 'axis' }, sv); U.s('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', text: (t > 0 ? '+' : '') + t }, sv); });
      F.forEach((f, j) => { U.s('text', { x: m.l + gw * (j + .5), y: H - m.b + 18, 'text-anchor': 'middle', text: f, style: 'font-weight:600' }, sv);
        G.forEach((g, gi) => { const v = Math.max(-1.6, Math.min(1.6, g.z[j])), x0 = m.l + gw * (j + .5) - bw * k / 2 + gi * bw; U.s('rect', { x: x0 + 1, y: Math.min(y(v), y(0)), width: bw - 2, height: Math.abs(y(v) - y(0)), fill: COL[g.c], rx: 2 }, sv); U.s('text', { x: x0 + bw / 2, y: v >= 0 ? y(v) - 4 : y(v) + 12, 'text-anchor': 'middle', text: Math.abs(g.z[j]) < .05 ? '0.0' : (g.z[j] > 0 ? '+' : '') + g.z[j].toFixed(1), style: 'font-size:10px' }, sv); }); });
      const tbl = h('table', { class: 'dt' }, h('tr', null, h('th', null, '群'), h('th', null, 'n（佔比）'), F.map(f => h('th', null, f + '平均')), h('th', null, '你的命名'), h('th', null, '對應行動')),
        G.map(g => { const key = k + ':' + g.c, row = st[key] || {}; const nm = h('input', { type: 'text', value: row.name || '', placeholder: '2–6 個字', style: { width: '110px' } }), ac = h('input', { type: 'text', value: row.act || '', placeholder: '照護／行銷策略', style: { width: '180px' } });
          nm.onchange = () => { st[key] = { ...(st[key] || {}), name: nm.value }; Store.set('m3:profile', st); }; ac.onchange = () => { st[key] = { ...(st[key] || {}), act: ac.value }; Store.set('m3:profile', st); draw(); };
          return h('tr', null, h('td', null, h('span', { style: { color: COL[g.c], fontWeight: 700 } }, '● ' + (g.c + 1))), h('td', { class: 'num' + (g.n / X.length < .05 ? ' hl' : '') }, `${g.n}（${Math.round(g.n / X.length * 100)}%）`), g.raw.map((v, j) => h('td', { class: 'num' }, v.toFixed(j === 3 ? 1 : 0))), h('td', null, nm), h('td', null, ac)); }));
      const acts = G.map(g => ((st[k + ':' + g.c] || {}).act || '').trim()).filter(Boolean), dup = acts.length !== new Set(acts).size;
      const msg = k === 3 ? '先找最突出的長條：就診、共病都高的是高需求族群；年齡低、支出高的是年輕高支出型；年齡高、支出低的是年長低支出型。講義第 39 頁就是這張圖。' : k === 2 ? 'K = 2 把兩個不同的族群併在一起了——你寫得出兩種行動，但其中一群內部其實需求差很多。' : `K = ${k} 時有群被硬切開：比較它們的長條，是不是幾乎一樣？若寫出來的行動相同，就不需要分開。`;
      const leg = h('div', { class: 'legend', style: { margin: '4px 0 6px' } }, G.map(g => h('span', null, h('i', { style: { background: COL[g.c] } }), `群 ${g.c + 1}（${g.n} 人）`)));
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, 'K'), seg([2, 3, 4, 5].map(v => [v, 'K = ' + v]), () => k, v => k = v, draw)),
        h('b', { style: { fontSize: '14px' } }, '各群在四個特徵上與整體平均的差（Z-Score）'), leg, cap(box, 680), h('div', { class: 'tscroll', style: { marginTop: '8px' } }, tbl),
        h('div', { class: 'note ' + (dup ? 'warn' : ''), style: { fontSize: '14px' } }, dup ? '有兩群寫了相同的行動——代表這兩群其實不需要分開（作業一思考題 Q3）。試著降低 K。' : msg)); }
    $('#w-profile').append(out); draw();
  })();

  // ================= P09 異常偵測 =================
  const AN = (() => { const r = rng(909), X = []; for (let i = 0; i < 180; i++) { const a = randn(r), b = randn(r); X.push([5 + 1.1 * a, 5 + .7 * a + .8 * b]); } [[1, 9], [9.3, 1.2], [9.4, 9.2], [.8, 1.5]].forEach(p => X.push(p)); return X; })();
  (function () {
    const X = AN, Z = ML.standardize(X).Z; let n = 6, zt = 3; const out = h('div');
    const kd = Z.map(p => Z.map(q => Math.sqrt(ML.d2(p, q))).sort((a, b) => a - b)[5]), iso = ML.isoPath(X, 150, 3, 128);
    const top = (sc, hi) => { const idx = sc.map((v, i) => [v, i]).sort((a, b) => hi ? b[0] - a[0] : a[0] - b[0]).slice(0, n).map(o => o[1]); return new Set(idx); };
    function draw() { out.innerHTML = ''; const zs = new Set(Z.map((p, i) => Math.max(Math.abs(p[0]), Math.abs(p[1])) > zt ? i : -1).filter(i => i >= 0)), ks = top(kd, true), is = top(iso, false);
      const panel = (t, set, sub) => { const b = h('div'); U.scatter(b, X.map((p, i) => ({ x: p[0], y: p[1], c: set.has(i) ? C.bad : C.gray, r: set.has(i) ? 5 : 2.8, op: set.has(i) ? .95 : .6 })), { w: 280, h: 260, xmin: 0, xmax: 10, ymin: 0, ymax: 10, noGrid: true }); return h('div', null, h('b', { style: { fontSize: '14px' } }, t), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)' } }, `${sub}　標出 ${set.size} 點`), b); };
      const all3 = [...zs].filter(i => ks.has(i) && is.has(i)).length, real = [180, 181, 182, 183], caught = s => real.filter(i => s.has(i)).length;
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, slider('統計法門檻 |z| >', 2, 4, .1, () => zt, v => zt = v, draw, v => (+v).toFixed(1)), slider('距離法／孤立森林：標出幾點（污染比例）', 2, 20, 1, () => n, v => n = v, draw, v => `${v} 點（${(v / X.length * 100).toFixed(1)}%）`)),
        h('div', { class: 'grid3' }, panel('① 統計法', zs, '假設近常態'), panel('② 距離法（第 5 鄰居）', ks, '必須先縮放'), panel('③ Isolation Forest', is, '不需假設分布')),
        h('div', { class: 'note', style: { fontSize: '14px' } }, `四個刻意放進去的離群點：統計法抓到 ${caught(zs)}、距離法 ${caught(ks)}、孤立森林 ${caught(is)}；三種方法同時標出 ${all3} 點。邊緣的點，不同方法標的不一樣。把比例拉到 20 點：後兩種方法照樣標出 20 點，不管實際只有 4 個。（講義第 46 頁的同一份資料：|z| > 3、標出 6 點。）`)); }
    $('#w-anom').append(out); draw();
  })();
  (function () {
    const X = AN; const DENSE = 86; let sel = 181, seed = 1; const out = h('div');
    function draw() { out.innerHTML = ''; const r = rng(seed * 37 + sel); let box = [0, 10, 0, 10], ids = X.map((_, i) => i); const cuts = [];
      while (ids.length > 1 && cuts.length < 40) { const j = r() < .5 ? 0 : 1, lo = Math.min(...ids.map(i => X[i][j])), hi = Math.max(...ids.map(i => X[i][j])); if (lo === hi) break; const s = lo + r() * (hi - lo); cuts.push({ j, s, box: box.slice() }); const left = X[sel][j] < s; ids = ids.filter(i => (X[i][j] < s) === left);
        if (j === 0) { if (left) box[1] = s; else box[0] = s; } else { if (left) box[3] = s; else box[2] = s; } }
      const avg = (() => { let t = 0; for (let k = 0; k < 100; k++) { const rr = rng(k * 7 + 3 + sel); let ii = X.map((_, i) => i), c = 0; while (ii.length > 1 && c < 40) { const j = rr() < .5 ? 0 : 1, lo = Math.min(...ii.map(i => X[i][j])), hi = Math.max(...ii.map(i => X[i][j])); if (lo === hi) break; const s = lo + rr() * (hi - lo), L = X[sel][j] < s; ii = ii.filter(i => (X[i][j] < s) === L); c++; } t += c; } return t / 100; })();
      const b = h('div'); U.scatter(b, X.map((p, i) => ({ x: p[0], y: p[1], c: i === sel ? C.bad : C.gray, r: i === sel ? 6 : 3, op: i === sel ? 1 : .55, onclick: () => { sel = i; draw(); }, title: '點我追蹤' })), { w: 420, h: 360, xmin: 0, xmax: 10, ymin: 0, ymax: 10, noGrid: true, under: [(sv, x, y) => { cuts.forEach(c => { const bx = c.box; if (c.j === 0) U.s('line', { x1: x(c.s), x2: x(c.s), y1: y(bx[2]), y2: y(bx[3]), stroke: C.blue, 'stroke-width': 1 }, sv); else U.s('line', { x1: x(bx[0]), x2: x(bx[1]), y1: y(c.s), y2: y(c.s), stroke: C.blue, 'stroke-width': 1 }, sv); }); U.s('rect', { x: x(box[0]), y: y(box[3]), width: x(box[1]) - x(box[0]), height: y(box[2]) - y(box[3]), fill: 'none', stroke: C.ink, 'stroke-width': 2.2 }, sv); }] });
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, h('button', { class: 'btn sm', onclick: () => { sel = DENSE; seed = 1; draw(); } }, '追蹤密集區的點'), h('button', { class: 'btn sm', onclick: () => { sel = 181; seed = 1; draw(); } }, '追蹤離群點'), h('button', { class: 'btn primary sm', onclick: () => { seed++; draw(); } }, '重新隨機切一次')),
        h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(b, 440), h('div', null, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, '這一次切了幾刀'), h('div', { class: 'v' }, cuts.length)), h('div', null, h('div', { class: 'k' }, '100 次平均刀數'), h('div', { class: 'v ' + (avg < 6 ? 'bad' : '') }, avg.toFixed(1)))),
          h('div', { class: 'note', style: { fontSize: '14px' } }, avg < 6 ? '離群的點：三刀左右就被單獨隔開 → 異常分數高。' : '密集區的點：要切很多刀，框裡才只剩它自己 → 正常。'), h('p', { class: 'ai' }, '細線＝隨機切的一刀（隨機選一個特徵、在範圍內隨機選切點），粗框＝追蹤點目前所在、還沒被切開的區域。重複很多棵樹，取平均刀數：越少，異常分數越高。不必算距離，欄位多也能用。講義第 47 頁就是「密集區的點」與「離群點」這兩張圖（同一份 184 筆資料）。')))); }
    $('#w-iso').append(out); draw();
  })();

  // ================= P10 PCA =================
  (function () {
    const r = rng(1010), X = []; for (let i = 0; i < 120; i++) { const a = randn(r), b = randn(r); X.push([.83 * a + .12 * b, .78 * a - .2 * b + .1 * randn(r)]); }
    const P = pca(X), best = Math.atan2(P.vecs[0][1], P.vecs[0][0]) * 180 / Math.PI, bestDeg = ((best % 180) + 180) % 180, tot = S.sum(P.vals); let ang = 10; const out = h('div');
    function draw() { out.innerHTML = ''; const t = ang * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], pr = X.map(x => u[0] * (x[0] - P.m[0]) + u[1] * (x[1] - P.m[1])), v = S.mean(pr.map(p => p * p)) * X.length / (X.length - 1), share = v / tot;
      const b = h('div'); U.scatter(b, X.map(p => ({ x: p[0], y: p[1], c: C.accent, r: 3, op: .7 })), { w: 380, h: 360, xmin: -3, xmax: 3, ymin: -3, ymax: 3, xlabel: '特徵 1（標準化）', ylabel: '特徵 2（標準化）', over: [(sv, x, y) => { U.s('line', { x1: x(P.m[0] - 3.5 * u[0]), y1: y(P.m[1] - 3.5 * u[1]), x2: x(P.m[0] + 3.5 * u[0]), y2: y(P.m[1] + 3.5 * u[1]), stroke: C.amber, 'stroke-width': 2.5 }, sv); X.forEach((p, i) => { if (i % 3) return; const q = [P.m[0] + pr[i] * u[0], P.m[1] + pr[i] * u[1]]; U.s('line', { x1: x(p[0]), y1: y(p[1]), x2: x(q[0]), y2: y(q[1]), stroke: C.amber, 'stroke-width': .7, opacity: .5 }, sv); }); }] });
      const strip = h('div'), sv = U.svgBox(strip, 380, 70), x = U.scale(-3.5, 3.5, 10, 370); U.s('line', { x1: 10, x2: 370, y1: 35, y2: 35, stroke: C.amber, 'stroke-width': 2 }, sv); pr.forEach(p => U.s('circle', { cx: x(p), cy: 35, r: 3, fill: C.accent, 'fill-opacity': .4 }, sv)); U.s('text', { x: 190, y: 64, 'text-anchor': 'middle', text: '投影到橘線上之後的 1 維資料', style: 'font-size:11px' }, sv);
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, slider('投影方向（度）', 0, 179, 1, () => ang, v => ang = v, draw, v => v + '°'), h('button', { class: 'btn primary sm', onclick: () => { ang = Math.round(bestDeg); draw(); } }, 'PCA 最佳解'), h('button', { class: 'btn sm', onclick: () => { ang = Math.round((bestDeg + 90) % 180); draw(); } }, '第 2 主成分方向')),
        h('div', { class: 'grid2', style: { alignItems: 'center' } }, cap(b, 400), h('div', null, h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, '投影後變異'), h('div', { class: 'v' }, v.toFixed(3))), h('div', null, h('div', { class: 'k' }, '佔總變異'), h('div', { class: 'v ' + (share > .95 ? 'good' : share < .1 ? 'bad' : '') }, (share * 100).toFixed(1) + '%'))), cap(strip, 400),
          h('div', { class: 'note', style: { fontSize: '14px', fontFamily: 'var(--mono)' } }, `共變異數矩陣 → 特徵值 λ₁ = ${P.vals[0].toFixed(3)}、λ₂ = ${P.vals[1].toFixed(3)}`, h('br'), `PC1 = (${P.vecs[0].map(v => v.toFixed(3)).join(', ')})，方向 ${bestDeg.toFixed(0)}°`, h('br'), `PC1 解釋 ${(P.vals[0] / tot * 100).toFixed(1)}% 變異`),
          h('p', { class: 'ai' }, 'PC1 就是「投影後變異最大」的方向；PC2 與它正交，撿剩下的變異。轉到最佳解時，點散得最開；轉 90°，點擠成一團——那一軸就是 PCA 決定丟掉的。代價：PC1 是中心化欄位的加權和，不再是原本的欄位，難以向臨床人員解釋。')))); }
    $('#w-pca').append(out); draw();
  })();
  (function () {
    const r = rng(1111), L = [[.9, .85, .8, .1, .05, .1, 0, .1, .2, 0], [0, .1, .15, .9, .85, .8, .05, 0, .1, .2], [.1, 0, 0, .05, .1, 0, .85, .8, .3, .1]], X = [];
    for (let i = 0; i < 300; i++) { const f = [randn(r), randn(r), randn(r)]; X.push(L[0].map((_, j) => f[0] * L[0][j] + f[1] * L[1][j] + f[2] * L[2][j] + .45 * randn(r))); }
    const P = pca(ML.standardize(X).Z), tot = S.sum(P.vals), ratio = P.vals.map(v => v / tot), cum = ratio.map((_, i) => S.sum(ratio.slice(0, i + 1))); const LV = [42, 23, 13, 8, 5.5, 3.5, 2, 1.5, .8, .7], SETS = { lec: { P: { vals: LV.map(v => v / 10) }, ratio: LV.map(v => v / 100) }, sim: { P, ratio } }; let th = 80, ds = 'lec'; const out = h('div');
    function draw() { out.innerHTML = ''; const { P, ratio } = SETS[ds], cum = ratio.map((_, i) => S.sum(ratio.slice(0, i + 1))); const nk = cum.findIndex(c => c * 100 >= th - 1e-9) + 1, kai = P.vals.filter(v => v > 1).length;
      const W = 560, H = 260, m = { l: 44, r: 44, t: 14, b: 34 }, box = h('div'), sv = U.svgBox(box, W, H), bw = (W - m.l - m.r) / 10, y = U.scale(0, Math.ceil(P.vals[0]), H - m.b, m.t), y2 = U.scale(0, 1, H - m.b, m.t);
      U.ticks(0, Math.ceil(P.vals[0]), 4).forEach(t => { U.s('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: 'grid' }, sv); U.s('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', text: t }, sv); }); [0, .5, 1].forEach(t => U.s('text', { x: W - m.r + 6, y: y2(t) + 4, text: t * 100 + '%', style: 'fill:#b45309' }, sv));
      P.vals.forEach((v, i) => { U.s('rect', { x: m.l + i * bw + 4, y: y(v), width: bw - 8, height: y(0) - y(v), fill: i < nk ? C.accent : C.gray, rx: 2 }, sv); U.s('text', { x: m.l + (i + .5) * bw, y: H - m.b + 16, 'text-anchor': 'middle', text: 'PC' + (i + 1) }, sv); U.s('text', { x: m.l + (i + .5) * bw, y: y(v) - 4, 'text-anchor': 'middle', text: +(ratio[i] * 100).toFixed(ds === 'lec' ? 1 : 0) + '%', style: 'font-size:10px' }, sv); });
      U.s('line', { x1: m.l, x2: W - m.r, y1: y(1), y2: y(1), stroke: C.blue, 'stroke-dasharray': '4 3' }, sv); U.s('text', { x: W - m.r - 4, y: y(1) - 4, 'text-anchor': 'end', text: 'λ = 1（Kaiser）', style: 'fill:#2b6cb0;font-size:11px' }, sv);
      U.s('polyline', { points: cum.map((c, i) => `${m.l + (i + .5) * bw},${y2(c)}`).join(' '), fill: 'none', stroke: C.amber, 'stroke-width': 2.2 }, sv); cum.forEach((c, i) => U.s('circle', { cx: m.l + (i + .5) * bw, cy: y2(c), r: 3, fill: C.amber }, sv)); U.s('line', { x1: m.l, x2: W - m.r, y1: y2(th / 100), y2: y2(th / 100), stroke: C.amber, 'stroke-dasharray': '6 4' }, sv);
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, seg([['lec', '講義第 55 頁的例子'], ['sim', '另一份：由 3 個因素產生']], () => ds, v => ds = v, draw), slider('累積解釋變異門檻', 60, 95, 5, () => th, v => th = v, draw, v => v + '%')), cap(box, 600),
        h('div', { class: 'kpi' }, h('div', null, h('div', { class: 'k' }, `累積 ≥ ${th}%`), h('div', { class: 'v' }, nk + ' 個')), h('div', null, h('div', { class: 'k' }, 'Kaiser（λ > 1）'), h('div', { class: 'v' }, kai + ' 個')), h('div', null, h('div', { class: 'k' }, '陡坡轉折'), h('div', { class: 'v' }, ds === 'lec' ? '4 個' : '3 個'))),
        h('div', { class: 'note', style: { fontSize: '14px' } }, ds === 'lec' ? `前 ${nk} 個主成分加起來是 ${+(cum[nk - 1] * 100).toFixed(1)}%。門檻 80% 要留 4 個（86%），90% 要留 5 個（91.5%）；λ > 1 的規則只留 3 個。答案會隨規則改變，報告裡要寫出你用哪一個、為什麼。` : '這份資料其實由 3 個潛在因素產生：PC3 之後長條突然變矮，λ > 1 的規則也給 3，但 80% 門檻要留 4 個。', ' 對應實作 2：M3_10 輸出的特徵值就是這些長條。')); }
    $('#w-scree').append(out); draw();
  })();
  (function () {
    const DS = [1, 2, 5, 10, 20, 50, 100, 300], r = rng(1212);
    const R = DS.map(d => { const P = Array.from({ length: 200 }, () => Array.from({ length: d }, () => r())), q = P[0], ds = P.slice(1).map(p => Math.sqrt(ML.d2(p, q))); return { d, ds, ratio: (S.max(ds) - S.min(ds)) / S.mean(ds) }; });
    let di = 1; const out = h('div');
    function draw() { out.innerHTML = ''; const cur = R[di];
      const W = 320, H = 220, m = { l: 44, r: 10, t: 12, b: 34 }, box = h('div'), sv = U.svgBox(box, W, H), x = U.scale(0, DS.length - 1, m.l, W - m.r), y = U.scale(0, 3, H - m.b, m.t);
      [0, 1, 2, 3].forEach(t => { U.s('line', { x1: m.l, x2: W - m.r, y1: y(t), y2: y(t), class: 'grid' }, sv); U.s('text', { x: m.l - 6, y: y(t) + 4, 'text-anchor': 'end', text: t * 100 + '%' }, sv); }); DS.forEach((d, i) => U.s('text', { x: x(i), y: H - m.b + 16, 'text-anchor': 'middle', text: d }, sv)); U.s('text', { x: (m.l + W - m.r) / 2, y: H - 3, 'text-anchor': 'middle', text: '維度數', style: 'font-size:12px;fill:#5d6774' }, sv);
      U.s('polyline', { points: R.map((o, i) => `${x(i)},${y(o.ratio)}`).join(' '), fill: 'none', stroke: C.bad, 'stroke-width': 2.4 }, sv); R.forEach((o, i) => U.s('circle', { cx: x(i), cy: y(o.ratio), r: i === di ? 6 : 3.5, fill: i === di ? C.amber : C.bad }, sv));
      const hb = h('div'); U.hist(hb, [{ values: cur.ds.map(v => v / S.mean(cur.ds)), color: C.accent }], { w: 320, h: 220, bins: 24, min: 0, max: Math.max(2, Math.ceil(S.max(cur.ds) / S.mean(cur.ds))), xlabel: '距離 ÷ 平均距離' });
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '維度'), seg(DS.map((d, i) => [i, String(d)]), () => di, v => di = v, draw)),
        h('div', { class: 'grid2' }, h('div', null, h('b', { style: { fontSize: '13.5px' } }, '（最遠 − 最近）÷ 平均距離'), cap(box, 340)), h('div', null, h('b', { style: { fontSize: '13.5px' } }, `${cur.d} 維：199 個點到同一點的距離分布`), cap(hb, 340))),
        h('div', { class: 'note', style: { fontSize: '14px' } }, `${cur.d} 維時，最遠與最近的差距是平均距離的 ${(cur.ratio * 100).toFixed(0)}%。欄位越多，所有距離越接近，「最近的鄰居」就失去意義，K-Means、k-NN、DBSCAN 都受影響。講義第 52 頁用同一份亂數：2 欄 173%，300 欄剩 16%。作業一思考題 4 可以從這裡想起：欄位多了，要先降維或挑欄位。`)); }
    $('#w-curse').append(out); draw();
  })();

  // ================= P11 降維＋分群 =================
  (function () {
    const r = rng(1313), X = [], T = [], MU = [[2.4, 0, 0, 1.4, 0, 0, 1.2, 0, 0, 0], [0, 2.4, 0, 0, 1.4, 0, 0, 1.2, 0, 0], [0, 0, 2.4, 0, 0, 1.4, 0, 0, 1.2, 0]];
    MU.forEach((mu, g) => { for (let i = 0; i < 60; i++) { X.push(mu.map(m => m + .55 * randn(r))); T.push(g); } });
    const P = pca(X), Y = X.map(x => P.proj(x, 2)), tot = S.sum(P.vals); let k = 3, colorTrue = false; const out = h('div');
    const ext = [Math.min(...Y.map(p => p[0])) - .3, Math.max(...Y.map(p => p[0])) + .3, Math.min(...Y.map(p => p[1])) - .3, Math.max(...Y.map(p => p[1])) + .3];
    function draw() { out.innerHTML = ''; const km = ML.kmeans(X, k, { seed: 13, runs: 5 }), cp = km.C.map(c => P.proj(c, 2)), sil = S.mean(ML.silhouette(X, km.lab));
      const a = h('div'), b = h('div'); const o = { w: 340, h: 300, xmin: ext[0], xmax: ext[1], ymin: ext[2], ymax: ext[3], xl: 'PC1', yl: 'PC2' };
      window.M3.plot(a, Y, null, o); window.M3.plot(b, Y, colorTrue ? T : km.lab, { ...o, cent: colorTrue ? [] : cp });
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, '在 10 維原始空間跑 K-Means：'), seg([2, 3, 4, 5].map(v => [v, 'K = ' + v]), () => k, v => k = v, draw), U.check('改用真實群組上色（對答案）', () => colorTrue, v => colorTrue = v, draw)),
        h('div', { class: 'grid2' }, h('div', null, h('b', { style: { fontSize: '14px' } }, '步驟一：先 PCA 降到 2 維「看見」'), cap(a, 360)), h('div', null, h('b', { style: { fontSize: '14px' } }, colorTrue ? '真實群組' : `步驟三：10 維分群結果上色（K = ${k}）`), cap(b, 360))),
        h('div', { class: 'note', style: { fontSize: '14px' } }, `PC1＋PC2 解釋了 ${((P.vals[0] + P.vals[1]) / tot * 100).toFixed(0)}% 的變異，看得出大約三團，這是選 K 的第三個線索。分群是在 10 維做的（Silhouette ${sil.toFixed(3)}），降維圖只用來檢查；✕ 是 10 維群中心投影到圖上的位置。講義第 58 頁用同一份資料。`)); }
    $('#w-combo').append(out); draw();
  })();
  (function () {
    /* 講義第 57 頁：同一份 180 筆 × 10 維資料。PCA 由瀏覽器計算；t-SNE 座標由 scikit-learn 預先算好（PCA 初始化、perplexity 30） */
    const TS = [[-1.6,-7.7],[-2.7,-7.8],[-3.3,-9.3],[-1.6,-8.7],[-2.2,-8.8],[-2.7,-8.8],[-2.2,-8.0],[-2.4,-7.8],[-1.6,-8.8],[-4.0,-7.8],[-2.9,-9.7],[-3.0,-8.4],[-2.3,-8.7],[-2.3,-9.3],[-3.2,-8.8],[-3.3,-7.9],[-2.8,-8.2],[-2.9,-7.4],[-3.9,-8.9],[-2.9,-9.2],[-2.6,-8.4],[-2.2,-7.6],[-1.9,-9.2],[-3.6,-8.5],[-3.3,-9.0],[-2.0,-8.6],[-3.9,-8.9],[-2.8,-9.1],[-2.5,-7.9],[-2.2,-7.9],[-3.2,-8.3],[-3.7,-9.4],[-3.3,-9.6],[-3.4,-8.2],[-3.9,-8.6],[-2.9,-10.0],[-3.2,-7.5],[-2.4,-9.4],[-3.5,-8.1],[-3.0,-8.7],[-2.1,-9.8],[-2.2,-7.5],[-2.3,-7.2],[-2.5,-8.7],[-3.0,-7.7],[-3.1,-8.5],[-4.1,-8.1],[-3.7,-9.5],[-2.2,-8.8],[-2.0,-8.6],[-3.0,-8.1],[-2.4,-8.0],[-2.6,-9.4],[-2.5,-9.9],[-2.5,-9.6],[-3.1,-8.3],[-2.3,-8.0],[-1.8,-8.6],[-2.8,-8.2],[-3.6,-8.6],[6.4,1.6],[6.9,1.2],[7.2,0.6],[7.4,0.7],[6.2,1.1],[8.0,0.6],[6.7,1.6],[7.1,1.8],[7.3,1.4],[7.9,2.2],[7.7,2.3],[7.7,1.8],[6.0,1.6],[8.2,1.5],[7.5,1.5],[7.0,0.3],[8.5,1.1],[6.5,0.4],[8.6,2.0],[7.2,2.2],[8.1,1.6],[7.8,2.6],[5.6,1.5],[6.6,1.0],[7.4,2.2],[5.8,1.3],[8.3,1.2],[7.0,1.5],[6.4,1.5],[6.7,1.9],[8.7,1.4],[8.0,0.3],[6.1,1.7],[8.1,0.8],[7.4,0.3],[7.9,1.9],[7.0,2.7],[7.3,1.4],[7.2,1.5],[8.4,2.1],[7.6,0.7],[8.0,1.7],[6.8,1.9],[7.7,1.1],[6.1,1.7],[7.7,1.9],[7.2,1.9],[7.0,1.1],[7.4,0.9],[7.5,1.2],[6.1,0.8],[6.9,1.2],[6.8,1.1],[6.4,1.9],[6.8,0.9],[6.9,2.3],[6.4,1.1],[8.1,0.8],[7.7,1.0],[7.3,2.3],[-5.1,6.3],[-5.4,6.5],[-4.5,8.4],[-4.3,6.4],[-4.4,6.7],[-3.6,7.4],[-3.9,7.1],[-4.6,6.4],[-4.8,7.7],[-4.6,7.9],[-5.1,8.2],[-5.2,7.0],[-5.8,6.7],[-4.4,6.8],[-4.3,5.8],[-4.9,7.6],[-3.3,7.8],[-3.5,7.2],[-5.7,7.6],[-4.0,7.1],[-4.2,6.8],[-3.9,6.8],[-4.4,6.3],[-5.3,8.0],[-4.1,7.6],[-3.5,6.2],[-4.7,6.8],[-4.2,6.0],[-4.8,8.0],[-4.3,7.0],[-4.7,7.3],[-4.5,7.4],[-5.1,7.6],[-4.2,7.6],[-4.0,7.6],[-4.5,7.1],[-5.5,7.1],[-4.8,7.7],[-4.8,8.0],[-3.6,6.3],[-3.6,7.2],[-4.1,6.1],[-4.9,7.0],[-4.0,8.1],[-4.1,8.2],[-3.0,7.1],[-5.2,6.4],[-3.8,7.7],[-5.2,7.8],[-4.1,8.3],[-4.4,7.0],[-4.7,5.8],[-3.5,7.9],[-4.6,7.0],[-5.0,7.0],[-4.5,6.1],[-3.5,8.2],[-5.6,7.0],[-3.5,6.8],[-5.1,6.4]];
    const r = rng(1313), X = [], T = [], MU = [[2.4, 0, 0, 1.4, 0, 0, 1.2, 0, 0, 0], [0, 2.4, 0, 0, 1.4, 0, 0, 1.2, 0, 0], [0, 0, 2.4, 0, 0, 1.4, 0, 0, 1.2, 0]];
    MU.forEach((mu, g) => { for (let i = 0; i < 60; i++) { X.push(mu.map(m => m + .55 * randn(r))); T.push(g); } });
    const P = pca(X), Y = X.map(x => P.proj(x, 2)); let on = true; const out = h('div');
    const ext = A => { const a = A.map(p => p[0]), b = A.map(p => p[1]); return { xmin: Math.min(...a) - .3, xmax: Math.max(...a) + .3, ymin: Math.min(...b) - .3, ymax: Math.max(...b) + .3 }; };
    function draw() { out.innerHTML = ''; const a = h('div'), b = h('div');
      window.M3.plot(a, Y, on ? T : null, { w: 340, h: 300, ...ext(Y), xl: 'PC1', yl: 'PC2' }); window.M3.plot(b, TS, on ? T : null, { w: 340, h: 300, ...ext(TS), xl: 't-SNE 1', yl: 't-SNE 2' });
      out.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, U.check('用真正的三群上色', () => on, v => on = v, draw)),
        h('div', { class: 'grid2' },
          h('div', null, h('b', { style: { fontSize: '14px' } }, 'PCA：線性投影'), cap(a, 360), h('div', { style: { fontSize: '14px' } }, '保留整體變異，群與群的遠近可以參考；每次結果都一樣，新病人也能投影上去。彎曲的結構抓不到。')),
          h('div', null, h('b', { style: { fontSize: '14px' } }, 't-SNE：保留鄰居關係'), cap(b, 360), h('div', { style: { fontSize: '14px' } }, '群看起來更分明，但只適合看圖找線索，座標不要拿去建模。UMAP 類似、比較快，也能處理新病人。'))),
        h('div', { class: 'wrong', style: { marginTop: '10px' } }, h('b', null, 't-SNE 圖的三個陷阱（Wattenberg et al., 2016）'), h('div', null, '① 群之間的距離沒有意義　② 群的大小沒有意義　③ 換種子或 perplexity，圖就會變')),
        h('p', { class: 'ai' }, '同一份 180 筆、10 個欄位的模擬資料，和講義第 57–58 頁相同。降維是為了「看見」，分群才是「切開」。')); }
    $('#w-tsne').append(out); draw();
  })();

  // ================= P12 AI Studio =================
  (function () {
    const LABS = [['實作 1｜Customer Credit Risk 分群', '範例/ML (AI Studio)/M3. 非監督式與降維/CLUSTERING - Customer Credit Risk 2026/', ['先跑 M3_06（Iris）：資料小、結構清楚，先熟悉流程', '開 M3_01：看 Normalize 有沒有啟用，記下哪些欄位被排除', '停用、啟用 Normalize 各跑一次。把群中心換回原始單位再比較', '開 M3_02：看散布圖與各群中心，替每一群取名', '接 Cluster Distance Performance，K = 2 到 6 各跑一次，記下指標', '畫手肘圖和 Davies-Bouldin 折線，決定你的 K（可填到第 13 節的紀錄表）', '開 M3_03（X-Means）：它會自動選 K。和你選的一樣嗎？不一樣時，誰比較有道理？', '開 M3_04（PSO 粒子群最佳化）：進階，看懂概念就好'], '沒縮放時，數字變動大的欄位會主導距離；手肘常常不明顯，要搭配其他判準。'],
      ['實作 2｜降維與 PCA', '範例/ML (AI Studio)/M3. 非監督式與降維/HR Churn 降維系列/', ['開 M3_10（Polynomial），看特徵值，以及每一軸解釋多少變異', '預設留 4 軸。改成其他軸數，看累積解釋變異怎麼變', '把各主成分的變異比例做成表，畫陡坡圖（同第 11 節的長條圖）', '決定要留幾個主成分，寫下理由（用 80% 門檻，還是看轉折？）', '開 M3_11（Sonar），看哪些原始欄位通過權重篩選。這是「挑欄位」，不是「做新欄位」', '想比較兩種方法，要先統一資料集、欄位和縮放', '進階：降維後再跑一次 K-Means，和原始資料的分群比一比'], '要留幾軸，看資料，也看用途。Weight by PCA 會留下原本的欄名，比較好解釋。降維後再分群不一定更好，要跑過才知道。挑戰題：Dimension Reduction Challenge（abalone）。']];
    const st = Store.get('m3:labs', {}); const out = h('div');
    function draw() { out.innerHTML = ''; const g = h('div', { class: 'grid2' });
      LABS.forEach(([t, path, steps, exp], li) => { const done = steps.filter((_, i) => st[li + ':' + i]).length; g.append(h('div', { style: { border: '1px solid var(--line)', borderRadius: '10px', padding: '12px 14px', background: '#fff' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, t), h('span', { class: 'tag ' + (done === steps.length ? 'good' : 'gray') }, `${done} / ${steps.length}`)), h('div', { class: 'mono', style: { fontSize: '12px', color: 'var(--muted)', margin: '4px 0 6px' } }, path),
        steps.map((s, i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[li + ':' + i]; c.onchange = () => { st[li + ':' + i] = c.checked; Store.set('m3:labs', st); draw(); }; return h('label', { style: { display: 'flex', gap: '8px', padding: '4px 0', fontSize: '14px', cursor: 'pointer' } }, c, h('span', { style: { textDecoration: c.checked ? 'line-through' : 'none' } }, `${i + 1}. ${s}`)); }), h('div', { class: 'note', style: { fontSize: '13px', marginTop: '6px' } }, h('b', null, '預期結果：'), exp))); });
      out.append(g); }
    $('#w-labs').append(out); draw();
  })();

  // ================= P13 作業一 =================
  (function () {
    const KS = [2, 3, 4, 5, 6], st = Store.get('m3:k', {}); const out = h('div');
    function draw() { out.innerHTML = '';
      const t = h('table', { class: 'dt' }, h('tr', null, h('th', null, 'K'), h('th', null, 'Davies-Bouldin（必做，越小越好）'), h('th', null, 'Silhouette（選做，越大越好）'), h('th', null, 'Inertia／手肘（選填）')), KS.map(k => h('tr', null, h('td', { style: { fontWeight: 700 } }, k), ['db', 'sil', 'in'].map(key => { const inp = h('input', { type: 'number', step: 'any', value: (st[k] || {})[key] ?? '', style: { width: '110px' } }); inp.min=key==='sil'?-1:0;if(key==='sil')inp.max=1;inp.onchange = () => { if(!inp.reportValidity()){inp.value=(st[k]||{})[key]??'';return;} st[k] = { ...(st[k] || {}), [key]: inp.value === '' ? '' : +inp.value }; Store.set('m3:k', st); draw(); }; return h('td', null, inp); }))));
      const ser = (key) => KS.map(k => (st[k] || {})[key]).map(v => v === '' || v == null ? null : v);
      const db = ser('db'), sl = ser('sil'), has = a => a.some(v => v != null);
      const chart = (vals, title, color, best) => { const W = 300, H = 200, m = { l: 44, r: 10, t: 12, b: 30 }, box = h('div'), sv = U.svgBox(box, W, H), v = vals.filter(x => x != null), lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * .15 || .1, x = U.scale(2, 6, m.l, W - m.r), y = U.scale(lo - pad, hi + pad, H - m.b, m.t);
        U.ticks(lo - pad, hi + pad, 4).forEach(t2 => { U.s('line', { x1: m.l, x2: W - m.r, y1: y(t2), y2: y(t2), class: 'grid' }, sv); U.s('text', { x: m.l - 6, y: y(t2) + 4, 'text-anchor': 'end', text: +t2.toFixed(2) }, sv); }); KS.forEach(k => U.s('text', { x: x(k), y: H - m.b + 16, 'text-anchor': 'middle', text: 'K=' + k }, sv));
        U.s('polyline', { points: KS.map((k, i) => vals[i] == null ? null : `${x(k)},${y(vals[i])}`).filter(Boolean).join(' '), fill: 'none', stroke: color, 'stroke-width': 2.4 }, sv); KS.forEach((k, i) => { if (vals[i] != null) U.s('circle', { cx: x(k), cy: y(vals[i]), r: k === best ? 7 : 4, fill: k === best ? C.amber : color }, sv); });
        return h('div', null, h('b', { style: { fontSize: '13.5px' } }, title), box); };
      const bestOf = (vals, min) => { let b = null, bv = null; vals.forEach((v, i) => { if (v != null && (bv == null || (min ? v < bv : v > bv))) { bv = v; b = KS[i]; } }); return b; };
      const bd = bestOf(db, true), bs = bestOf(sl, false), charts = h('div', { class: 'grid2' }); if (has(db)) charts.append(chart(db, 'Davies-Bouldin', C.bad, bd)); if (has(sl)) charts.append(chart(sl, 'Silhouette', C.blue, bs));
      const btn = h('button', { class: 'btn primary sm', onclick: () => dl('M3_作業一_K值紀錄.csv', 'K,Davies-Bouldin,Silhouette,Inertia\n' + KS.map(k => { const r2 = st[k] || {}; return [k, r2.db ?? '', r2.sil ?? '', r2.in ?? ''].join(','); }).join('\n')) }, '下載 CSV');
      const clr = h('button', { class: 'btn sm', onclick: () => { KS.forEach(k => delete st[k]); Store.set('m3:k', st); draw(); } }, '清除');
      const demo = h('button', { class: 'btn sm', onclick: () => { [[2, .95, .42, 155], [3, .78, .45, 106], [4, .82, .40, 76], [5, .74, .44, 58], [6, .80, .41, 47]].forEach(([k, a, b, c]) => st[k] = { db: a, sil: b, in: c }); Store.set('m3:k', st); draw(); } }, '填入示範數字');
      const msg = !has(db) ? '把 AI Studio Cluster Distance Performance 輸出的 Davies-Bouldin 填進表格，就會自動畫出折線並標出建議 K。' : (bs && bs !== bd ? `Davies-Bouldin 指向 K = ${bd}，Silhouette 指向 K = ${bs}——兩者常常不一致。在報告裡說明你最後相信哪一個、為什麼（例如哪個 K 的每一群都有不同的行動）。` : `建議 K = ${bd}${bs ? '（兩指標一致）' : ''}。最後還要問：這幾群能不能各自對應到不同的做法？`);
      out.append(h('div', { class: 'row', style: { marginBottom: '8px' } }, btn, demo, clr), h('div', { class: 'tscroll' }, t), charts, h('div', { class: 'note', style: { fontSize: '14px' } }, msg), h('p', { class: 'ai' }, '資料只存在你這台電腦的瀏覽器中。Silhouette 需用 Execute Python：from sklearn.metrics import silhouette_score。')); }
    $('#w-ktable').append(out); draw();
  })();
  (function () {
    const T = [['資料探索 EDA', '用 Statistics 看型態、極值、缺失；畫出各數值欄位的分布圖，看有沒有偏態或多個高峰（高峰數是猜群數的線索）', '第 02–03 節'], ['前處理與類別編碼', '移除 ID 欄並說明理由；類別欄編碼，截圖前後型態。想一想：Label Encoding 和 One-Hot 算出來的距離，意義有何不同？', '第 03 節'], ['相關性檢查', 'Correlation Matrix，找出 |r| 最高的一組並報告數值，說明是否移除', 'M1 第 09 節'], ['縮放對照實驗', '最重要的一題。A（不縮放）和 B（Z-Score）各跑 K-Means（K = 3），記錄各群平均與散布圖，說明為什麼要縮放', '第 03 節'], ['決定最佳 K', '標準化後 K = 2–6，記錄 Davies-Bouldin（必做）與 Silhouette（選做），做成表格與折線圖，說明為什麼選這個 K', '第 05 節'], ['視覺化與群組命名', '群組上色散布圖；每群各特徵平均；為每群命名並提出對應的行銷或照護做法', '第 09 節'], ['演算法比較', '另跑階層式或 DBSCAN，與 K-Means 比較，說明哪一個較適合這份資料', '第 06–08 節']];
    const Q = ['Q1 為什麼用距離的演算法要先縮放？請用你實驗 A 與 B 的數字說明。', 'Q2 你選的 K，三個判準（手肘、Silhouette、實際用途）各指向什麼？不一致時怎麼取捨？', 'Q3 你替每一群取的名字，能對應到不同的行動嗎？兩群行動一樣，代表什麼？', 'Q4 如果這份資料多了 20 個欄位，你的流程要改哪些地方？'];
    const st = Store.get('m3:tasks', {}); const out = h('div');
    function draw() { out.innerHTML = ''; T.forEach(([t, d, p], i) => { const c = h('input', { type: 'checkbox' }); c.checked = !!st[i]; c.onchange = () => { st[i] = c.checked; Store.set('m3:tasks', st); draw(); }; out.append(h('label', { style: { display: 'flex', gap: '10px', padding: '7px 4px', borderBottom: '1px solid var(--line)', cursor: 'pointer' } }, c, h('div', { style: { flex: 1 } }, h('b', { style: { textDecoration: st[i] ? 'line-through' : 'none' } }, `任務 ${i + 1}　${t}`), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d)), h('span', { class: 'tag gray', style: { alignSelf: 'flex-start', whiteSpace: 'nowrap' } }, p))); });
      out.append(h('div', { class: 'note', style: { fontSize: '14px', marginTop: '10px' } }, h('b', null, '四個必答思考題（寫入報告）'), Q.map(q => h('div', { style: { marginTop: '4px' } }, q))),
        h('p', { class: 'ai' }, `已完成 ${T.filter((_, i) => st[i]).length} / 7。評分：EDA 與前處理 20、縮放對照實驗 25、K 值決定 20、群組解讀與命名 20、演算法比較與報告品質 15；加分至多 +10（PCA 2D 視覺化、X-Means 對照、穩定性檢驗）。第 9 週上課前上傳 iClass，逾期一週內八折。`)); }
    $('#w-tasks').append(out); draw();
  })();

  // ================= P14 =================
  U.flashcards('#w-cards', [['非監督式學習', 'Unsupervised Learning', '沒有標籤，找資料本身的結構'], ['分群', 'Clustering', '把相似的個案分成幾群'], ['降維', 'Dimensionality Reduction', '把很多欄位壓成少數幾個'], ['異常偵測', 'Anomaly Detection', '找出不像其他人的個案'], ['K-Means', 'K-Means Clustering', '以中心點與距離反覆指派'], ['中心點', 'Centroid', '一群的平均位置＝典型個案'], ['組內平方和', 'Inertia / WCSS', '各點到自己群中心距離平方的總和'], ['手肘法', 'Elbow Method', 'Inertia 對 K 作圖找轉折'], ['輪廓係數', 'Silhouette', '(b−a)/max(a,b)，越大越好'], ['DB 指數', 'Davies-Bouldin Index', '群內越緊、群間越遠，數字越小、越好'], ['X-Means', 'X-Means', '自動選 K 的 K-Means 變體'], ['凝聚式', 'Agglomerative', '由下而上反覆合併'], ['樹狀圖', 'Dendrogram', '合併順序與距離'], ['單一連結', 'Single Linkage', '兩群最短距離；易成鏈狀'], ['完全連結', 'Complete Linkage', '兩群最長距離；緊密均勻'], ['平均連結', 'Average Linkage', '所有配對距離的平均'], ['Ward 法', "Ward's Method", '合併後組內變異增加最少'], ['DBSCAN', 'Density-Based Clustering', '以密度定義群，可標雜訊'], ['核心點', 'Core Point', '半徑內鄰居數達門檻'], ['邊界點', 'Border Point', '不夠密但在核心點半徑內'], ['雜訊點', 'Noise Point', '不屬於任何群'], ['局部離群因子', 'LOF', '與鄰居相比密度稀疏程度'], ['孤立森林', 'Isolation Forest', '隨機切幾刀能孤立'], ['污染比例', 'Contamination', '預期異常所佔比例'], ['主成分分析', 'PCA', '找變異最大的正交方向'], ['特徵值', 'Eigenvalue', '該主成分方向上的變異量'], ['解釋變異比例', 'Explained Variance Ratio', '各主成分佔總變異的比例'], ['陡坡圖', 'Scree Plot', '各主成分變異的長條圖'], ['t-SNE', 't-SNE', '非線性降維，僅供視覺化'], ['維度詛咒', 'Curse of Dimensionality', '高維時距離失去鑑別力'], ['群組剖析', 'Cluster Profiling', '各群與整體平均的差異']]);
  U.finalQuiz('#w-final', [
    ['未縮放的年齡（20–80）與收入（100–1400 千元）跑 K-Means，結果會？', ['兩欄等權', '幾乎只依收入分群', '幾乎只依年齡分群', '跑不出來'], 1, '值域大的欄位主導距離。', 'p02'],
    ['同一份資料的全域最小 Inertia 隨 K 增加會？', ['先降後升', '不會增加', '一定上升', '一定不變'], 1, '所以不能選 Inertia 最小的 K。', 'p04'],
    ['某點 a = 2、b = 8，Silhouette 為？', ['0.25', '0.75', '−0.75', '4'], 1, '(8−2)/8 = 0.75。', 'p04'],
    ['平均 Silhouette = 0.2 代表？', ['群組結構強', '合理結構', '沒有明顯結構', '分錯了'], 2, '≤ 0.25 無明顯結構。', 'p04'],
    ['資料呈兩彎月形，最適合？', ['K-Means', 'DBSCAN', 'PCA', '單一 K-Means 多跑幾次'], 1, 'DBSCAN 順著密度延伸，能抓任意形狀。', 'p07'],
    ['AI Studio 的 DBSCAN 輸出 cluster_0 代表？', ['第一群', '雜訊點', '核心點', '最大群'], 1, 'Python 為 −1。', 'p06'],
    ['樹狀圖上合併距離從 0.7 跳到 5.6，代表？', ['那裡是自然的切點', '連結方式選錯', '應該用 Ward', '資料有缺失'], 0, '距離大跳＝把兩個本來分開的群硬併在一起。', 'p05'],
    ['Isolation Forest 異常分數高的點是？', ['要切很多刀才孤立', '切兩三刀就孤立', '在密集區中央', '離群中心最近'], 1, '稀疏區的點很快被隔離。', 'p09'],
    ['PCA 第一主成分的意義？', ['最重要的原始欄位', '投影後變異最大的方向', '相關係數最高的兩欄', '群中心連線'], 1, 'PC 是原始欄位的線性組合，不是某一欄。', 'p10'],
    ['兩群命名不同但對應行動一樣，代表？', ['命名要改', '這兩群不需要分開', 'K 太小', '要換演算法'], 1, '分群有沒有用，最後看能不能對應到不同的行動。', 'p08'],
  ]);
  (function () {
    const R = [['沒有標準答案', '最後看「這些群能不能幫你做決定」。', 'p01'], ['分群前先縮放', '多數方法靠距離，不縮放就由數字大的欄位主導。', 'p02'], ['形狀決定方法', '圓團用 K-Means；不規則、有雜訊用 DBSCAN；想看大群包小群用階層式。', 'p07'], ['決定 K 的三個判準', '手肘看趨勢、Silhouette 看品質，最後看用不用得上。', 'p04'], ['分群跑完只是一半', '還要說得出每一群是誰、該為他們做什麼。', 'p08'], ['PCA 保留變異，但難解釋', '需要解釋時，改用 Weight by PCA 挑原始欄位。', 'p10']];
    const g = h('div', { class: 'grid3' }); R.forEach(([t, d, id], i) => g.append(h('a', { href: '#' + id, style: { textDecoration: 'none', color: 'inherit', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 12px', background: '#fff', display: 'block' } }, h('div', { class: 'mono', style: { color: 'var(--accent)', fontWeight: 700 } }, i + 1), h('b', null, t), h('div', { style: { fontSize: '13.5px', color: 'var(--muted)' } }, d))));
    $('#w-review').append(g, h('div', { class: 'note' }, h('b', null, '下一步（第 7 週）：'), 'M4 進階監督式學習：集成、異常偵測與關聯規則。', h('a', { href: '../m4/' }, '前往 M4 互動版 →')));
  })();
})();
