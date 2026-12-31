/* M2-1 第二輪內容強化（2026-11-23 / 2026-12-31 擴充雙模式）：Riley 樣本數準則（講義第 57 頁） */
(function () {
  'use strict';
  const { h, $, seg } = U;
  const box = $('#w-riley'); if (!box) return;
  let mode = 'cont'; // 'cont' 連續結果（本週線性迴歸） | 'bin' 二元結果（下週 Logistic 分類）
  let pc = 20, r2c = 0.90;
  let pb = 30, prev = 5, r2b = 0.05;
  const S = 0.9;
  const out = h('div'); box.append(out);

  function row(label, min, max, step, get, set, fmt, onChange) {
    const v = h('b', null, fmt(get()));
    const inp = h('input', { type: 'range', min, max, step, value: get(), style: { width: '250px' } });
    inp.oninput = () => { set(+inp.value); v.textContent = fmt(get()); onChange(); };
    return h('div', { class: 'row', style: { alignItems: 'center', gap: '10px', margin: '6px 0' } }, h('span', { style: { width: '175px' } }, label), inp, v);
  }

  // pmsampsize 連續結果（Riley et al., Stat Med 2019 / BMJ 2020）：C1 收縮因子、C2 R² 樂觀偏誤 ≤ 0.05、C3 殘差變異精確度（234 + p）
  function contShrink(n, p, r2) {
    const arg = 1 - ((r2 * (n - p - 1)) + p) / (n - 1);
    if (arg <= 0 || arg >= 1) return 0;
    return 1 + (p - 2) / (n * Math.log(arg));
  }
  function calcCont(p, r2) {
    let n1 = p + 2;
    while (n1 < 50000 && contShrink(n1, p, r2) < S) n1++;
    const n2 = Math.ceil(1 + (p * (1 - r2)) / 0.05);
    const n3 = 234 + p;
    const n = Math.max(n1, n2, n3);
    const dom = n === n1 ? '準則 ① 收縮因子 ≥ 0.90（防過擬合）' : n === n2 ? '準則 ② 表觀與調整後 R² 差距 ≤ 0.05' : '準則 ③ 殘差標準差估計誤差 ≤ 10%（234 + p）';
    return { n, n1, n2, n3, spp: n / p, sFinal: contShrink(n, p, r2), dom };
  }

  function render() {
    out.innerHTML = '';
    const res = h('div');
    out.append(h('div', { class: 'row', style: { marginBottom: '8px', gap: '10px', flexWrap: 'wrap' } },
      seg([['cont', '① 連續結果（本週線性迴歸）'], ['bin', '② 二元結果（下週 Logistic 分類）']], () => mode, v => mode = v, render)));

    if (mode === 'cont') {
      const update = () => {
        const c = calcCont(pc, r2c);
        res.innerHTML = '';
        res.append(
          h('div', { class: 'kpi', style: { margin: '10px 0' } },
            h('div', null, h('div', { class: 'k' }, '至少需要（人）'), h('div', { class: 'v' }, c.n.toLocaleString())),
            h('div', null, h('div', { class: 'k' }, '每參數樣本數（SPP）'), h('div', { class: 'v' }, c.spp.toFixed(1))),
            h('div', null, h('div', { class: 'k' }, '預期收縮因子 S'), h('div', { class: 'v good' }, c.sFinal.toFixed(3)))),
          h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginBottom: '6px' } },
            `三項核心下限：準則 ①（收縮因子 ≥ 0.9）需 ${c.n1.toLocaleString()} 人　｜　準則 ②（R² 樂觀偏誤 ≤ 0.05）需 ${c.n2.toLocaleString()} 人　｜　準則 ③（殘差變異精確度）需 ${c.n3.toLocaleString()} 人 → 取最大值由「${c.dom}」決定。`),
          h('div', { class: 'note' }, h('b', null, '看懂了什麼：'),
            `${pc} 個候選參數、預期 R² = ${r2c.toFixed(2)} 時，至少要 ${c.n.toLocaleString()} 人（每參數約 ${c.spp.toFixed(1)} 人）。` +
            (c.n === c.n1 ? '這組設定由準則 ① 決定：R² 越低或參數越多，過擬合風險越高，需要的人數可能遠超過「每變數 10–20 筆」。' : c.n === c.n2 ? '這組設定由準則 ② 決定：要讓表觀 R² 與調整後 R² 的差距不超過 0.05。' : `這組設定由準則 ③ 決定：過擬合風險低，下限來自殘差精確度（234 + p = ${c.n3} 人）。講義第 57 頁的兒童去脂體重例（R² = 0.90）就是這種情形。`))
        );
      };
      out.append(
        h('p', { class: 'hint' }, '連續結果（如住院天數、去脂體重）取 pmsampsize 前三條準則之最大值（預設為講義第 57 頁原文例：20 個參數、預期 R² = 0.90 → 至少 254 人，每參數 12.7 人；試試把預期 R² 降到 0.25 看人數暴增！）。'),
        row('預測參數個數 p', 2, 50, 1, () => pc, v => pc = v, v => v + ' 個', update),
        row('預期 R²', 0.05, 0.95, 0.05, () => r2c, v => r2c = v, v => v.toFixed(2), update),
        res
      );
      update();
    } else {
      const update = () => {
        const n = Math.ceil(pb / ((S - 1) * Math.log(1 - r2b / S)));
        const evRaw = n * prev / 100, ev = Math.ceil(evRaw), epp = evRaw / pb;
        res.innerHTML = '';
        res.append(
          h('div', { class: 'kpi', style: { margin: '10px 0' } },
            h('div', null, h('div', { class: 'k' }, '至少需要（人）'), h('div', { class: 'v' }, n.toLocaleString())),
            h('div', null, h('div', { class: 'k' }, '其中事件數'), h('div', { class: 'v' }, ev.toLocaleString())),
            h('div', null, h('div', { class: 'k' }, '每參數事件數 EPP'), h('div', { class: 'v' }, epp.toFixed(2)))),
          h('div', { class: 'note' }, h('b', null, '看懂了什麼：'),
            `收縮因子要達 0.9、${pb} 個參數、預期 R²(CS) ${r2b.toFixed(2)} 時，至少要 ${n.toLocaleString()} 人。` +
            (epp < 10 ? `每參數只有 ${epp.toFixed(2)} 個事件，和「每參數 10 個事件（EPV ≥ 10）」的傳統口訣不同——口訣不是保證。` : `每參數有 ${epp.toFixed(2)} 個事件。`) +
            '預期 R² 越低（模型訊號越弱），需要的人越多。')
        );
      };
      out.append(
        h('p', { class: 'hint' }, '二元結果（如 30 天再入院、子癲前症，預習下週 M2-2）的收縮因子準則：預設為講義第 57 頁子癲前症例（30 個參數、盛行率 5%、R²_CS = 0.05 → 5,249 人；把參數減到 20 個得 3,500 人）。'),
        row('預測參數個數 p', 5, 60, 1, () => pb, v => pb = v, v => v + ' 個', update),
        row('盛行率（事件比例）', 1, 40, 1, () => prev, v => prev = v, v => v + '%', update),
        row('預期 R²(Cox-Snell)', 0.01, 0.30, 0.01, () => r2b, v => r2b = v, v => v.toFixed(2), update),
        res
      );
      update();
    }

    out.append(h('p', { class: 'ai' }, '註：連續結果另含第 ④ 條截距信賴區間精確度（需輸入目標平均與 SD），完整四條準則請用 R 套件 pmsampsize 計算。資料：Riley et al., BMJ 2020;368:m441。講義 M2-1 第 57 頁。　',
      h('a', { href: 'https://doi.org/10.1136/bmj.m441', target: '_blank', rel: 'noopener' }, 'Riley et al., BMJ 2020')));
  }
  render();
})();
