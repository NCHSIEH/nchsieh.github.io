/* 補充：n8n 入門與 AI Agent 互動頁 A：PART 01–06 */
(function () {
  'use strict';
  const { h, $, s, svgBox, seg, slider, check, Store } = U;
  U.initModule('n8n');
  const cap = (el, px) => { el.style.maxWidth = px + 'px'; el.style.width = '100%'; el.style.margin = '0 auto'; return el; };
  const row = (...a) => h('div', { class: 'row', style: { marginBottom: '6px' } }, ...a);
  const lbl = t => h('span', { style: { fontSize: '14px', color: 'var(--muted)' } }, t);
  const nt = (t, cls = '') => h('div', { class: 'note ' + cls, style: { fontSize: '14px' } }, t);
  const ttl = t => h('b', { style: { fontSize: '13.5px' } }, t);
  const kpi = (...a) => h('div', { class: 'kpi' }, ...a.map(([k, v, c]) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v ' + (c || '') }, v))));
  const tok = (t, o = {}) => h('span', { style: { display: 'inline-block', margin: '2px', padding: '3px 7px', borderRadius: '6px', fontSize: '14px', background: o.bg || '#edf2f9', fontWeight: o.b ? 700 : 400, color: o.c || 'inherit', fontFamily: o.mono ? 'var(--mono)' : 'inherit' } }, t);
  const tbl = (head, rows) => h('div', { class: 'tscroll' }, h('table', { class: 'dt' }, h('tr', null, head.map(c => h('th', null, c))), rows.map(r => h('tr', null, r.map((v, j) => v instanceof Node ? h('td', null, v) : h('td', { style: { fontWeight: j ? 400 : 600 } }, v))))));
  const pre = (t, o = {}) => h('pre', { style: { whiteSpace: 'pre-wrap', background: o.dark ? '#14274a' : '#f3f7fd', color: o.dark ? '#dce8fb' : 'inherit', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 12px', fontSize: '12.8px', lineHeight: '1.6', margin: '6px 0', fontFamily: 'var(--mono)' } }, t);
  const box = (title, body, o = {}) => h('div', { style: { border: '1px solid ' + (o.bd || 'var(--line)'), background: o.bg || '#fff', borderRadius: '10px', padding: '10px 12px', fontSize: '14px', ...(o.st || {}) } }, title ? h('div', { style: { fontWeight: 700, marginBottom: '4px', color: o.tc || 'inherit' } }, title) : '', body);
  const ul = items => h('ul', { style: { margin: '4px 0', paddingLeft: '18px' } }, items.map(x => h('li', null, x)));
  const copyBtn = getText => { const b = h('button', { class: 'btn sm' }, '複製'); b.onclick = () => { try { navigator.clipboard.writeText(getText()).then(() => { b.textContent = '✓ 已複製'; setTimeout(() => b.textContent = '複製', 1500); }, () => { b.textContent = '請手動選取複製'; }); } catch (e) { b.textContent = '請手動選取複製'; } }; return b; };
  /* 簡易 $json 路徑求值（只支援 .欄位 與 [索引]） */
  function evalPath(expr, json) { const e = expr.trim(); if (!e.startsWith('$json')) throw new Error('本練習只支援以 $json 開頭的表達式'); let cur = json; const re = /\.([A-Za-z_][\w]*)|\[(\d+)\]/g; let m, pos = 5; while ((m = re.exec(e))) { if (m.index !== pos) throw new Error('語法不正確：' + e.slice(pos)); pos = re.lastIndex; const k = m[1] !== undefined ? m[1] : +m[2]; if (cur == null || typeof cur !== 'object') return undefined; cur = cur[k]; } if (pos !== e.length) throw new Error('語法不正確：' + e.slice(pos)); return cur; }
  function render(tpl, json) { return tpl.replace(/\{\{([\s\S]*?)\}\}/g, (_, x) => { const v = evalPath(x, json); return v === undefined ? '' : typeof v === 'object' ? (Array.isArray(v) ? v.join(',') : '[object Object]') : String(v); }); }
  const N8 = window.N8 = { cap, row, lbl, nt, ttl, kpi, tok, tbl, pre, box, ul, copyBtn, evalPath, render };

  // ================= P01 =================
  U.sorter('#w-concept', [
    ['workflow 做好了，卻不知道它「什麼時候」會開始跑', 'Trigger', '每個可執行的 workflow 至少要有一個 Trigger（藥丸狀）。'],
    ['昨天凌晨的排程失敗了，想知道是哪個節點出錯', 'Execution', '每跑一次都留一筆紀錄，可回放、可看每個節點的輸出——除錯第一站。'],
    ['三個節點都要用同一組 Gemini 金鑰', 'Credential', '建立一次，多個節點共用；不會出現在匯出的 JSON 裡。'],
    ['訊息裡要放「今天的降雨機率」，不能寫死', 'Expression', '用兩層大括號動態帶入前面節點的資料。'],
    ['想把整個流程另存一份給同學參考', 'Workflow', '一群節點連接起來的整體，可另存、複製、匯出成 JSON。'],
    ['雙擊一個方塊，打開它的參數設定', 'Node', '一個節點＝一個動作或判斷；雙擊開啟 NDV。'],
  ], ['Node', 'Workflow', 'Trigger', 'Credential', 'Execution', 'Expression']);

  // ================= P02 =================
  (function () {
    const G = [['先確認四件事', ['Windows 11（23H2 以上），或 Windows 10 64 位元 22H2（Win＋R → winver）', '工作管理員 → 效能 → CPU：「虛擬化」已啟用', '記憶體 8GB 以上、C 槽建議留 6GB 以上', '有系統管理員帳號']], ['Step 1　安裝 WSL2', ['系統管理員 PowerShell：wsl --install', '安裝後一定要重開機', '驗證：wsl -l -v 看到 Ubuntu 且 VERSION 為 2']], ['Step 2　安裝 Docker Desktop', ['安裝時勾選「Use WSL 2 instead of Hyper-V」', '再重開機一次', '驗證：鯨魚圖示變綠「Engine running」；docker --version 印出版本號']], ['Step 3–4　啟動 n8n 並登入', ['docker volume create n8n_data', '執行下方產生器的啟動指令', '驗證：瀏覽器開 http://localhost:5678 看到帳號設定畫面', '建立擁有者帳號（只存在你自己的電腦）→ Create Workflow 看到空白畫布']]];
    const st = Store.get('n8n:install', {}); const out = h('div'), total = G.reduce((a, g) => a + g[1].length, 0);
    function draw() { out.innerHTML = ''; let n = 0; const g = h('div', { class: 'grid2' });
      G.forEach(([t, items], gi) => g.append(box(t, h('div', null, items.map((x, i) => { const k = gi + '-' + i, c = h('input', { type: 'checkbox' }); c.checked = !!st[k]; if (st[k]) n++; c.onchange = () => { st[k] = c.checked; Store.set('n8n:install', st); draw(); }; return h('label', { style: { display: 'block', fontSize: '14px', padding: '2px 0' } }, c, ' ' + x); })))));
      out.append(g, row(h('span', { class: 'tag ' + (n === total ? 'good' : 'gray') }, `完成 ${n} / ${total}`), lbl('不想打指令也可以：Docker Desktop 搜尋 n8nio/n8n → Pull → Run，在 Optional settings 填講義第 15 頁的四個地方。'))); }
    $('#w-install').append(out); draw();
  })();
  (function () {
    const P = { sh: 'ps', port: 5678, tz: true, vol: true }; const ctl = h('div'), out = h('div');
    function build() { ctl.innerHTML = ''; ctl.append(row(lbl('終端機：'), seg([['ps', 'PowerShell'], ['cmd', '命令提示字元 CMD']], () => P.sh, v => P.sh = v, draw), lbl('　本機埠號：'), seg([[5678, '5678'], [5679, '5679（5678 被佔用時）']], () => P.port, v => P.port = v, draw)), row(check('帶時區 GENERIC_TIMEZONE / TZ', () => P.tz, v => P.tz = v, draw), check('掛 volume（-v n8n_data:/home/node/.n8n）', () => P.vol, v => P.vol = v, draw))); }
    function draw() { out.innerHTML = ''; const c = P.sh === 'ps' ? '`' : '^', L = [`docker run -d --name n8n -p ${P.port}:5678`]; if (P.tz) L.push('  -e GENERIC_TIMEZONE="Asia/Taipei"', '  -e TZ="Asia/Taipei"'); if (P.vol) L.push('  -v n8n_data:/home/node/.n8n'); L.push('  docker.n8n.io/n8nio/n8n');
      const cmd = L.map((l, i) => i < L.length - 1 ? l + ' ' + c : l).join('\n'), W = [];
      if (!P.vol) W.push(['bad', '沒有掛 volume：更新版本要刪掉舊容器，存在裡面的流程和金鑰會一起不見。']);
      if (!P.tz) W.push(['warn', '沒有設時區：排程時間會差 8 小時——你設 08:00，它在台灣時間下午 4 點才跑。']);
      out.append(pre('docker volume create n8n_data', { dark: true }), pre(cmd, { dark: true }), row(copyBtn(() => 'docker volume create n8n_data\n' + cmd), lbl(`啟動後開 http://localhost:${P.port}　｜　行末續行符號：PowerShell 用反引號 \`，CMD 用 ^`)), ...W.map(([k, t]) => nt(t, k)), W.length ? '' : nt('三個參數都在：埠號對應、時區、資料保存。第一次執行會自動下載映像檔（約 1–3 分鐘）。')); }
    build(); $('#w-cmd').append(ctl, out); draw();
  })();

  // ================= P03 =================
  U.sorter('#w-fix', [
    ['wsl --install 顯示找不到命令', 'Windows Update', 'Windows 版本太舊：Windows 10 更新到 22H2、Windows 11 更新到 23H2 以上再試。'],
    ['Docker 啟動後一直轉圈、報 WSL 錯誤', 'wsl --update 後重開機', 'WSL2 沒裝好或沒重開機。'],
    ['安裝時提示虛擬化未啟用', '進 BIOS 開虛擬化', '找 Intel VT-x 或 SVM Mode 並啟用。'],
    ['localhost:5678 打不開', '檢查容器／換埠號', 'Docker Desktop 看容器是否 Running；或把 -p 改成 5679:5678。'],
    ['更新 n8n 後，流程全部不見', '補掛 volume', '資料存在容器裡，跟著舊容器一起刪掉。指令要有 -v n8n_data:/home/node/.n8n。'],
    ['排程時間差 8 小時', '設定時區', '確認有帶 GENERIC_TIMEZONE=Asia/Taipei。'],
  ], ['Windows Update', 'wsl --update 後重開機', '進 BIOS 開虛擬化', '檢查容器／換埠號', '補掛 volume', '設定時區'], '更新：docker pull → docker stop n8n → docker rm n8n → 重新執行啟動指令。每月更新一次；看到安全公告，當天更新。');

  // ================= P04 =================
  U.sorter('#w-nodes', [
    ['每天早上 8 點開始跑', 'Schedule Trigger', '依排程（每天／每週／Cron）觸發。'],
    ['外部系統送一個網址請求進來就開始', 'Webhook', '串接第三方系統、接收表單。'],
    ['使用者在聊天視窗打字', 'Chat Trigger', 'AI Agent 對話型應用的入口。'],
    ['查一個沒有專屬節點的 API（例如天氣）', 'HTTP Request', '幾乎萬用。'],
    ['降雨機率大於 50% 走一條路，否則走另一條', 'If', '二選一；三條以上用 Switch。'],
    ['把上一步的資料整理成你要的欄位', 'Set（Edit Fields）', '新增／修改／整理欄位。'],
    ['200 筆資料要分批送，避免打爆外部 API', 'Loop Over Items', '把多筆資料分批處理。'],
  ], ['Schedule Trigger', 'Webhook', 'Chat Trigger', 'HTTP Request', 'If', 'Set（Edit Fields）', 'Loop Over Items'], '三大分類：Core（邏輯）、App（400＋服務整合）、AI（LangChain：Agent、Chat Model、Memory、Tool）。');

  // ================= P05 =================
  const WX = { latitude: 25.0, longitude: 121.5, timezone: 'Asia/Taipei', daily: { time: ['2027-03-10', '2027-03-11', '2027-03-12'], precipitation_probability_max: [62, 40, 10], temperature_2m_max: [24.3, 26.1, 25.0] } };
  N8.WX = WX;
  (function () {
    const PRE = ['{{ $json.daily.precipitation_probability_max[0] }}', '{{ $json.daily.precipitation_probability_max }}', '{{ $json.daily }}', '{{ $json.daily.temperature_2m_max[0] }}', '今天最高 {{ $json.daily.temperature_2m_max[0] }} 度，降雨 {{ $json.daily.precipitation_probability_max[0] }}%', '{{ $json.daily.temp_max[0] }}'];
    let txt = PRE[0], exprMode = true; const ctl = h('div'), out = h('div');
    const inp = h('input', { type: 'text', value: txt, style: { width: '100%', fontFamily: 'var(--mono)', fontSize: '14px', padding: '6px 8px' } }); inp.oninput = () => { txt = inp.value; draw(); };
    ctl.append(row(...PRE.map(p => h('button', { class: 'btn sm', style: { fontFamily: 'var(--mono)', fontSize: '12px' }, onclick: () => { inp.value = txt = p; draw(); } }, p.length > 34 ? p.slice(0, 32) + '…' : p))), inp, row(check('欄位已切到 Expression 模式（fx）', () => exprMode, v => exprMode = v, draw)));
    function draw() { out.innerHTML = ''; let res, cls = '', note = '';
      if (!exprMode) { res = txt; cls = 'warn'; note = '沒切到 Expression 模式：n8n 把它當純文字，原封不動輸出大括號。'; }
      else { try { res = N8.render(txt, WX); if (/\{\{\s*\$json\.daily\.precipitation_probability_max\s*\}\}/.test(txt)) note = '取到的是整串資料，不是今天那一個數字；拿去和 50 比大小，If 會報錯。看到 [ ] 就要加 [0]。', cls = 'warn'; else if (res.includes('[object Object]')) note = '取到的是整個物件不是單一數值：回 OUTPUT 的 JSON 檢視確認完整路徑。', cls = 'bad'; else if (/\{\{[^}]*\}\}/.test(txt) && res.trim() === '' ) note = '欄位名稱不對，取不到值，結果是空的（例如 temp_max 應為 temperature_2m_max）。', cls = 'bad';  } catch (e) { res = '（錯誤）' + e.message; cls = 'bad'; } }
      out.append(h('div', { class: 'grid2', style: { alignItems: 'start' } }, h('div', null, ttl('上一個節點的 OUTPUT（JSON 檢視）'), pre(JSON.stringify(WX, null, 2))), h('div', null, ttl('算出來的值'), pre(res === '' ? '（空字串）' : res), note ? nt(note, cls) : nt('✓ 取到了。不用背語法：多數情況把左側 INPUT 的欄位拖進參數框，n8n 會自動生成表達式。'), lbl('其他常用：$("節點名稱").item.json.x 取指定節點；$now.format("yyyy-MM-dd")；$today.minus(7, "days")；三元運算 a > 30 ? "炎熱" : "舒適"（本練習場只支援 $json 路徑）。')))); }
    $('#w-expr').append(ctl, out); draw();
  })();

  // ================= P06 =================
})();
