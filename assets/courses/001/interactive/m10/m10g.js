/* M10 第四輪（2026-12-12）：w-iter3（p11 三輪真實的迭代：長照試算器一輪一輪變好）、w-best6（p15 六項最佳實踐自我檢核） */
(function () {
  'use strict';
  const { h, s, $, seg, Store } = U;
  const C = U.C;
  const note = (m, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), m);
  const src = t => h('p', { class: 'ai', style: { marginTop: '8px' } }, t);

  /* ========== ④ 三輪真實的迭代（講義第 37 頁） ========== */
  (function () {
    const el = $('#w-iter3'); if (!el) return;
    const R = [
      { t: '第 0 版：AI 第一次產出', test: '選「第 5 級＋第 1 類」', see: '自付額顯示 3856', say: '', good: '', bad: '' },
      { t: '第一輪：修掉基本邏輯錯誤', test: '選「第 5 級＋第 1 類」', see: '自付額 3856，誤套了一般戶的 16%', say: '我選第 5 級、第 1 類，自付額顯示 3856，應該是 0。', bad: '請幫我把 if else 改成 switch。', good: '描述現象：輸入什麼、看到什麼、應該是什麼。AI 找出比率對照表鍵名寫錯，改一行，你立刻重測。' },
      { t: '第二輪：補上遺漏的功能', test: '看完整個畫面', see: '只有金額，沒有「可申請的服務類別」', say: '可申請的服務類別沒有顯示出來。請依 CMS 等級顯示：照顧及專業服務、交通接送、輔具、喘息服務。', bad: '再幫我加上服務類別、手機版、千分位、免責聲明，還有匯出 PDF。', good: '每輪只改 1–2 件事。一次許願十件，畫面壞了你不知道是哪一項改壞的。' },
      { t: '第三輪：手機體驗與臨床細節', test: '按 F12 切到 375px 手機畫面', see: '下拉選單太小、按鈕太近、金額沒有千分位', say: '在 375px 手機畫面上，請把下拉選單高度加大到好點擊、金額加上千分位逗號（24,100），並把免責聲明框起來。', bad: '讓它在手機上好看一點。', good: '這一輪常被跳過，家屬用手機看時卻最有感：選單好點、24100 變成 24,100。' }];
    let r = 0, ask = 'good'; const out = h('div');
    function phone(v) {
      const fix1 = v >= 1, fix2 = v >= 2, fix3 = v >= 3, money = n => fix3 ? n.toLocaleString('en-US') : String(n);
      const wrap = h('div', { style: { width: fix3 ? '260px' : '300px', maxWidth: '100%', boxSizing: 'border-box', border: '8px solid #1c2430', borderRadius: '22px', padding: '12px', background: '#fff', fontSize: fix3 ? '14px' : '12px', margin: '0 auto' } },
        h('div', { style: { fontWeight: 700, marginBottom: '6px' } }, '長照給付試算器'),
        h('div', { style: { display: 'flex', gap: '6px', marginBottom: '6px' } }, h('div', { style: { flex: 1, border: '1px solid #ccc', borderRadius: '4px', padding: fix3 ? '8px' : '2px 4px' } }, 'CMS 第 5 級 ▾'), h('div', { style: { flex: 1, border: '1px solid #ccc', borderRadius: '4px', padding: fix3 ? '8px' : '2px 4px' } }, '第 1 類 ▾')),
        h('div', null, '每月額度：', h('b', null, money(24100))),
        h('div', null, '自付額：', h('b', { style: { color: fix1 ? C.good : C.bad } }, fix1 ? '0' : money(3856)), fix1 ? '' : h('span', { style: { color: C.bad, fontSize: '11px' } }, '　← 錯')),
        fix2 ? h('div', { style: { marginTop: '6px', fontSize: '.92em' } }, h('b', null, '可申請服務：'), '照顧及專業服務、交通接送、輔具、喘息服務') : h('div', { style: { marginTop: '6px', color: '#bbb', fontSize: '.9em' } }, '（沒有服務類別）'),
        h('div', { style: { marginTop: '8px', fontSize: '.8em', color: 'var(--muted)', border: fix3 ? '1px solid #d3ccbe' : 'none', borderRadius: '6px', padding: fix3 ? '6px' : '0' } }, '本試算僅供參考，實際給付額度以各縣市照管中心核定為準。'));
      return wrap;
    }
    function draw() {
      out.innerHTML = '';
      const bar = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }); R.forEach((x, i) => { const b = h('button', { class: 'btn sm' + (i === r ? ' primary' : i < r ? ' on' : '') }, x.t); b.onclick = () => { r = i; draw(); }; bar.append(b); }); out.append(bar);
      const x = R[r], left = h('div');
      left.append(h('div', { style: { fontSize: '14.5px', margin: '6px 0' } }, h('b', null, '你測試：'), x.test), h('div', { style: { fontSize: '14.5px', margin: '6px 0', color: C.bad } }, h('b', null, '你看到：'), x.see));
      if (r > 0) {
        left.append(h('div', { class: 'row', style: { margin: '8px 0' } }, seg([['good', '好的說法'], ['bad', '常見的錯誤說法']], () => ask, v => ask = v, draw)));
        left.append(h('div', { style: { border: '1px solid ' + (ask === 'good' ? C.good : C.bad), borderRadius: '10px', padding: '10px 12px', background: ask === 'good' ? '#eef7f1' : '#fdecea', fontSize: '14.5px' } }, h('b', null, '你對 AI 說：'), '「' + (ask === 'good' ? x.say : x.bad) + '」'));
        left.append(h('div', { style: { fontSize: '14px', marginTop: '8px' } }, ask === 'good' ? x.good : (r === 1 ? '下技術命令等於替 AI 猜解法；問題根本不在 if/switch，而在比率表鍵名寫錯。' : r === 2 ? '一次要求五件事：有幾項會被漏掉，畫面壞了也不知道是哪一項。' : '「好看一點」沒有可檢驗的標準，AI 只能亂猜。說出螢幕寬度、元素、數字格式。')));
      } else left.append(h('div', { style: { fontSize: '14px', color: 'var(--muted)' } }, '看起來能跑，但還沒測。按上方「第一輪」開始。'));
      const nx = h('button', { class: 'btn sm primary', disabled: r >= 3 }, '改完了，重測 → 下一輪'); nx.onclick = () => { r++; ask = 'good'; draw(); };
      left.append(h('div', { class: 'row', style: { marginTop: '10px' } }, nx));
      out.append(h('div', { class: 'grid2', style: { marginTop: '8px', alignItems: 'start' } }, left, h('div', null, h('div', { style: { textAlign: 'center', fontSize: '13px', color: 'var(--muted)', marginBottom: '4px' } }, `目前畫面（${r === 0 ? '第 0 版' : '第 ' + r + ' 輪修正後'}）`), phone(r))));
      out.append(note('三輪的順序：先算對 → 再補功能 → 最後調整手機畫面。每一輪都說出「我做了什麼、看到什麼、應該是什麼」，改完就重測。'));
      out.append(src('對應講義 M10 第 37 頁。畫面為示意；金額與比率以講義範例為準，實際以衛福部公告為準。'));
    }
    el.append(out); draw();
  })();

  /* ========== 六項最佳實踐（講義第 49 頁） ========== */
  (function () {
    const el = $('#w-best6'); if (!el) return;
    const B = [['版本控制', '每個可運行的狀態立刻 commit，訊息寫清楚改了什麼', 'AI 改壞時唯一的退路'], ['小步前進', '一次一個功能，每一步執行確認後才進行下一步', '步伐越大，出錯越難定位'], ['審查變更', '看 diff 而不是看整個檔案；看不懂就要它解釋', '不要直接接受看不懂的改動'], ['測試', '讓 AI 補測試，故意改壞一行，確認測試真的會失敗', '測試是你驗證 AI 產出的主要工具'], ['專案規則檔', '把技術棧、風格、禁止事項寫成規則檔', '省下每次重複交代，產出保持一致'], ['知道邊界', '說得出這段程式碼在做什麼才算完成', '「能跑」不等於「正確」']];
    const st = Store.get('m10:best6', {}); const out = h('div');
    function draw() {
      out.innerHTML = '';
      const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: '8px' } });
      B.forEach(([n, d, w], i) => { const on = !!st[i]; const c = h('div', { style: { border: '2px solid ' + (on ? C.good : 'var(--line)'), borderRadius: '10px', padding: '10px 12px', background: on ? '#eef7f1' : '#fff', cursor: 'pointer' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('b', null, `${i + 1}　${n}`), h('span', { style: { color: on ? C.good : 'var(--faint)', fontWeight: 700 } }, on ? '✓ 有做' : '○')), h('div', { style: { fontSize: '14px', marginTop: '4px' } }, d), h('div', { style: { fontSize: '12.5px', color: 'var(--muted)', marginTop: '2px' } }, w)); c.onclick = () => { st[i] = !on; Store.set('m10:best6', st); draw(); }; g.append(c); });
      out.append(g);
      const n = B.filter((_, i) => st[i]).length, miss = B.filter((_, i) => !st[i]).map(b => b[0]);
      out.append(note(n === 6 ? '六項都做到了。自學紀錄裡可以各舉一個你實際用到的例子。' : `目前做到 ${n} / 6。${miss.includes('版本控制') ? '最優先補「版本控制」——沒有 commit，AI 一改壞就回不去。' : miss.includes('知道邊界') ? '「知道邊界」是底線：說不出程式在做什麼，就不要用在會影響別人的地方。' : '還沒做到：' + miss.join('、') + '。'}`, n < 4 ? 'warn' : ''));
      out.append(src('對應講義 M10 第 49 頁；勾選狀態只存在你的瀏覽器。'));
    }
    el.append(out); draw();
  })();
})();
