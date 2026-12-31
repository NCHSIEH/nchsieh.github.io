/* n8n 加強版（2026-11）：500 筆個案批次送 Dify——Batch Size、Wait、Retry On Fail 與模型速率上限的事件模擬 */
(function () {
  'use strict';
  const { h, $, S, seg, C } = U;
  const kpi = (k, v, cls) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v' + (cls ? ' ' + cls : '') }, v));
  const sub = t => h('div', { style: { fontSize: '13px', color: 'var(--muted)', marginBottom: '4px' } }, t);
  const lab = t => h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, t);
  const note = (msg, cls) => h('div', { class: 'note' + (cls ? ' ' + cls : ''), style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), msg);
  const dur = s => s < 90 ? Math.round(s) + ' 秒' : s < 5400 ? Math.round(s / 60) + ' 分鐘' : (s / 3600).toFixed(1) + ' 小時';

  (function rate() {
    const box = $('#w-rate'); if (!box) return;
    const TIER = { free: { n: 'Groq 免費額度（每分鐘 8,000 tokens、10 次，每份呼叫 2 次）', tpm: 8000, rpm: 5 }, paid: { n: '付費方案（示意：每分鐘 200,000 tokens、500 次）', tpm: 200000, rpm: 500 } };
    let N = 500, B = 10, W = 0, tries = 3, gap = 1, tier = 'free'; // tries＝Max Tries（含第一次）；n8n 的間隔上限 5 秒
    function sim() {
      const T = TIER[tier], r = U.rng(500 + N), need = Array.from({ length: N }, () => Math.round(7000 + r() * 1000)), lat = Array.from({ length: N }, () => 4 + r() * 5);
      let bucket = T.tpm, last = 0, reqTimes = [], t = 0, ok = 0, fail = 0, e429 = 0; const curve = [[0, 0]], failIds = [];
      const take = (now, k) => { bucket = Math.min(T.tpm, bucket + (now - last) * T.tpm / 60); last = now; reqTimes = reqTimes.filter(x => x > now - 60); if (bucket >= need[k] && reqTimes.length < T.rpm) { bucket -= need[k]; reqTimes.push(now); return true; } return false; };
      for (let s0 = 0; s0 < N && t < 86400; s0 += B) {
        const ids = []; for (let k = s0; k < Math.min(N, s0 + B); k++) ids.push(k);
        // 同一批的請求幾乎同時送出；被拒的依 Retry 設定稍後重送
        let q = ids.map(k => ({ k, at: t, left: tries - 1 })), end = t;
        while (q.length) { q.sort((a, b) => a.at - b.at); const x = q.shift();
          if (take(x.at, x.k)) { ok++; end = Math.max(end, x.at + lat[x.k]); curve.push([x.at + lat[x.k], ok]); }
          else { e429++; if (x.left > 0) q.push({ k: x.k, at: x.at + gap, left: x.left - 1 }); else { fail++; failIds.push(x.k + 1); end = Math.max(end, x.at); } } }
        t = end + W;
      }
      curve.sort((a, b) => a[0] - b[0]);
      return { t, ok, fail, e429, curve, failIds, tpmCap: Math.floor(T.tpm / 7500) };
    }
    const out = h('div');
    function draw() {
      out.innerHTML = '';
      out.append(h('div', { class: 'row', style: { gap: '8px 14px', flexWrap: 'wrap', marginBottom: '6px' } }, lab('個案數'), seg([[50, '50'], [500, '500']], () => N, v => N = v, draw), lab('Loop Over Items 的 Batch Size'), seg([[1, '1'], [5, '5'], [10, '10'], [50, '50']], () => B, v => B = v, draw), lab('每批之後 Wait'), seg([[0, '0 秒'], [25, '25 秒'], [45, '45 秒'], [60, '60 秒']], () => W, v => W = v, draw)));
      out.append(h('div', { class: 'row', style: { gap: '8px 14px', flexWrap: 'wrap', marginBottom: '10px' } }, lab('HTTP Request 的 Retry On Fail'), seg([[1, '關閉'], [3, 'Max Tries 3']], () => tries, v => tries = v, draw), lab('重試間隔'), seg([[1, '1 秒（預設）'], [3, '3 秒'], [5, '5 秒（上限）']], () => gap, v => gap = v, draw), lab('模型方案'), seg([['free', '免費'], ['paid', '付費']], () => tier, v => tier = v, draw)));
      const R = sim();
      out.append(h('div', { class: 'kpi', style: { marginBottom: '10px' } }, kpi('成功', `${R.ok} / ${N}`, R.ok === N ? 'good' : 'bad'), kpi('最後仍失敗（沒寫回）', R.fail + ' 筆', R.fail ? 'bad' : 'good'), kpi('收到 429（太頻繁）', R.e429 + ' 次', R.e429 > N ? 'bad' : ''), kpi('全部跑完', dur(R.t)), kpi('額度上限：每分鐘約可跑', R.tpmCap + ' 份')));
      const ch = h('div'); out.append(sub(`累計成功筆數（每份評估約 7,000–8,000 tokens；${TIER[tier].n}）`), ch);
      const tm = Math.max(R.t, 60), unit = tm > 5400 ? 3600 : 60;
      U.lc(ch, [{ pts: R.curve.map(([x, y]) => [x / unit, y]), color: C.accent, w: 2.4 }, { pts: [[0, N], [tm / unit, N]], color: C.gray, w: 1.2, dash: '4 4' }], { w: innerWidth < 700 ? 350 : 660, h: 220, xmin: 0, xmax: tm / unit, ymin: 0, ymax: N * 1.05, xl: unit === 3600 ? '經過時間（小時）' : '經過時間（分鐘）', yl: '累計成功' });
      if (R.failIds.length) out.append(h('div', { style: { fontSize: '12.5px', color: C.bad, marginTop: '4px' } }, `失敗的個案編號（Google Sheet 上這幾列會是空的）：${R.failIds.slice(0, 30).join('、')}${R.failIds.length > 30 ? `…等 ${R.failIds.length} 筆` : ''}`));
      let msg;
      if (tier === 'free' && R.fail) msg = `免費額度每分鐘只有 8,000 tokens，一份評估就要約 7,500——一分鐘大概只能跑 1 份。Batch Size ${B}、間隔 ${W} 秒時，同一批的請求幾乎同時送出，除了第一筆，其餘都拿到 429；${tries > 1 ? `重試間隔 ${gap} 秒太短（n8n 最長只能設 5 秒），額度還沒回補就又被拒，試滿 3 次後` : '沒開重試，'}有 ${R.fail} 筆直接失敗，Sheet 上留下空白。`;
      else if (tier === 'free') msg = `全部成功了，但花了 ${dur(R.t)}：免費額度一分鐘只夠約 1 份，${N} 份就是 ${N} 分鐘起跳。批次本身沒有錯，錯在用免費額度跑批次。另外，免費版每天只有 200,000 tokens，約 26 份，這個模擬沒有算進去。實務做法：①排程在夜間跑（Schedule Trigger）②改付費方案 ③降低每份的 token（縮短逐字稿、Top-K 調小）。`;
      else msg = R.fail ? `付費方案的額度大很多，但 Batch Size ${B} 一次送太多仍會撞到每分鐘次數上限，有 ${R.fail} 筆失敗。` : `付費方案下 ${N} 份在 ${dur(R.t)} 內跑完、沒有失敗。即使如此，仍建議保留 Retry On Fail，並把失敗的列標記出來，讓督導知道哪些個案要重跑。`;
      msg += ' 主要靠 Batch Size 1 加上 Wait 放慢速度：Wait 秒數 ≈ 60 × 每筆 tokens ÷ 每分鐘上限（7,500 ÷ 8,000 → 約 60 秒）。講義第 88 頁的表用每分鐘 18,000 tokens 計算，所以數字不同。模型額度用完時，n8n 看到的常是 Dify 回的 400，訊息裡有 Run failed，不一定是 429。';
      out.append(note(msg, R.fail ? 'warn' : ''));
    }
    box.append(out); draw();
  })();
  /* ====================================================================
     第 03 節：Ni8mare 漏洞與版本檢查（2026-11-09 新增）
     ==================================================================== */
  (function n8nver() {
    const box = $('#w-n8nver'); if (!box) return;
    const lab = t => h('span', { style: { fontSize: '13px', color: 'var(--muted)' } }, t);
    const note = msg => h('div', { class: 'note', style: { marginTop: '10px' } }, h('b', null, '看懂了什麼：'), msg);
    const kpi = (k, v, cls) => h('div', null, h('div', { class: 'k' }, k), h('div', { class: 'v' + (cls ? ' ' + cls : '') }, v));    const ck = (label, get, set) => { const i = h('input', { type: 'checkbox' }); i.checked = get(); i.onchange = () => { set(i.checked); draw(); }; return h('label', { style: { display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '14px', margin: '4px 0', cursor: 'pointer' } }, i, h('span', null, label)); };
    let v = 'old'; const G = { pub: true, cred: true }; const res = h('div');
    function draw() {
      res.innerHTML = '';
      let lvl, cls, msg;
      if (v === 'old') { lvl = G.pub ? '緊急' : '高'; cls = 'bad'; msg = '1.121.0 以前的自架版本有 Ni8mare（CVE-2026-21858）：不用登入，透過對外的 Form／Webhook 就能接管。' + (G.pub ? '你的入口對外開放，等於門沒鎖——今天就更新，並先把對外連線關掉。' : '沒有對外開放降低了被掃到的機會，但同一台機器上的其他人或程式仍可能利用，還是要更新。'); }
      else if (v === 'v1') { lvl = '中'; cls = ''; msg = 'Ni8mare 已修，但同期還有 CVE-2026-21877、CVE-2025-68613 等高分漏洞在後續小版本才修，1.x 到 2026/12/23 的修補版是 1.123.112。1.x 只支援到 2027/1/31，請照講義改用 3.x。'; }
      else if (v === 'v2') { lvl = G.pub ? '高' : '中'; cls = G.pub ? 'bad' : ''; msg = 'Ni8mare 已修，但 n8n 之後又公布多個高風險漏洞。2026/12/23 的公告有五個高風險，其中有的能讓登入的成員在主機上執行程式。2.x 要更新到 2.50.19 以上，3.x 要更新到 3.7.5 以上。'; }
      else { lvl = G.pub ? '中' : '低'; cls = G.pub ? '' : 'good'; msg = '2026/12/23 公告以前的漏洞都已修；之後有新公告要再更新。' + (v === 'v3' ? '3.x 自架只支援 Docker、移除 Function 等舊節點，舊教學步驟可能失效；2026/12/1 起 3.x 已是正式版（首個為 3.4.1），2.x 的安全修補至少到 2027/12/1。' : '') + (G.pub ? '對外開放時仍要加帳號保護、限制來源，並訂閱安全公告。' : ''); }
      res.append(h('div', { class: 'kpi', style: { margin: '10px 0' } }, kpi('風險等級', lvl, cls), kpi('被接管時外洩', G.cred ? '所有 API 金鑰' : '流程與資料', G.cred ? 'bad' : '')));
      res.append(note(msg + (G.cred ? ' Credentials 裡存著你串接的所有服務金鑰，被接管就要全部作廢重發。' : '')));
    }
    box.append(seg([['old', '1.120 以前'], ['v1', '1.121 以後的 1.x'], ['v2', '2.x、3.x 舊版'], ['v3', '2.50.19／3.7.5 以後']], () => v, x => v = x, draw), ck('Webhook／Form／Chat 連結可以從網際網路連到', () => G.pub, x => G.pub = x), ck('Credentials 存了 OpenAI、Gemini、Google 等金鑰', () => G.cred, x => G.cred = x), res); draw();
  })();
})();
