/* n8n 入門 第五輪（2026-12-20）：動畫與圖解補強
   w-volume（講義 p14、18）、w-mapping（p79–80）、w-agentloop（p47）、w-testprod（p70）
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
     A. Docker volume：更新 n8n 時，workflow 為什麼不會不見（講義第 14、18 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-volume'); if (!box) return;
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    T(sv, 24, 24, '你的電腦（Docker Desktop）', { fs: 12.5, w: 700 });
    const cont = s('g', null, sv); const cR = R(cont, 24, 36, 360, 200, { f: '#eef4fb', st: C.blue, sw: 1.6 }); const cT = T(cont, 36, 58, '容器 n8n（版本 2.x）', { fs: 12, w: 700, c: C.blue });
    T(cont, 36, 78, '程式本體在這裡；容器刪掉就全部消失', { fs: 10.5, c: 'var(--muted)' });
    const vol = s('g', null, sv); const vR = R(vol, 470, 36, 360, 200, { f: '#e7f2ef', st: C.accent, sw: 1.6, dash: '6 4' }); T(vol, 482, 58, '資料卷 n8n_data（volume）', { fs: 12, w: 700, c: C.accent }); T(vol, 482, 78, '在容器外面；刪容器不會動到它', { fs: 10.5, c: 'var(--muted)' });
    const mount = P(sv, 'M 384 136 L 470 136', { c: C.accent, w: 2.2, dash: '5 4' }); const mountT = T(sv, 427, 128, '-v 掛載', { a: 'middle', fs: 10.5, c: C.accent, mono: true });
    const WF = ['每日天氣提醒', '多工具 Agent', 'Gemini 金鑰'];
    const cards = WF.map((t, i) => { const g = s('g', { opacity: 0 }, sv); const r = R(g, 0, 0, 150, 34, { f: '#fff', st: C.line, rx: 6 }); T(g, 10, 22, (i === 2 ? '🔑 ' : '⚙ ') + t, { fs: 11.5, w: 700 }); return { g, r }; });
    const place = (c, x, y) => c.g.setAttribute('transform', `translate(${x},${y})`);
    const cmd = T(sv, 24, 262, '', { fs: 12.5, mono: true, w: 700 }), s1 = T(sv, 24, 300, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 324, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 348, '', { fs: 12, c: C.accent, w: 700 });
    let withVol = true;
    function play() {
      const base = withVol ? [494, 96] : [48, 96];
      vol.setAttribute('opacity', withVol ? 1 : .25); mount.setAttribute('opacity', withVol ? 1 : 0); mountT.setAttribute('opacity', withVol ? 1 : 0); cont.setAttribute('opacity', 1); cR.setAttribute('stroke', C.blue); cT.textContent = '容器 n8n（版本 2.x）';
      cards.forEach((c, i) => { c.g.setAttribute('opacity', 0); place(c, base[0] + (i % 2) * 165, base[1] + Math.floor(i / 2) * 44); c.r.setAttribute('stroke', C.line); });
      cmd.textContent = ''; s1.textContent = s2.textContent = s3.textContent = '';
      sq.run([
        next => { cmd.textContent = withVol ? 'docker run … -v n8n_data:/home/node/.n8n …' : 'docker run …（沒有 -v）'; s1.textContent = '① 啟動 n8n，做了兩個 workflow、存了一把金鑰'; s2.textContent = withVol ? '存檔的位置 /home/node/.n8n 被掛到容器外面的資料卷' : '存檔的位置就在容器裡面';
          return tween(900, p => cards.forEach((c, i) => c.g.setAttribute('opacity', Math.max(0, Math.min(1, p * 3 - i)))), next); }, 700,
        next => { cmd.textContent = 'docker pull … → docker stop n8n → docker rm n8n'; s1.textContent = '② 要更新版本：下載新映像、停掉並刪除舊容器'; s2.textContent = '刪除的是容器——裡面的東西跟著一起刪';
          return tween(900, p => { cont.setAttribute('opacity', 1 - .8 * p); if (!withVol) cards.forEach(c => c.g.setAttribute('opacity', 1 - p)); }, next); }, 500,
        next => { cmd.textContent = withVol ? 'docker run …（同一行指令，同樣有 -v n8n_data）' : 'docker run …'; cT.textContent = '新容器 n8n（新版本）'; s1.textContent = '③ 用新版本重新建立容器';
          return tween(700, p => cont.setAttribute('opacity', .2 + .8 * p), next); },
        next => { if (withVol) { s2.textContent = '新容器掛上同一個資料卷：workflow 與憑證都還在'; s3.textContent = '這就是講義要你先 docker volume create n8n_data 的原因'; cards.forEach(c => c.r.setAttribute('stroke', C.accent)); }
          else { cR.setAttribute('stroke', C.bad); s2.textContent = '新容器是空的：要重新註冊帳號，workflow 與金鑰全部不見'; s3.textContent = '補救不了——只能事先匯出 workflow，或一開始就用 -v 掛資料卷'; s3.style.fill = C.bad; }
          if (withVol) s3.style.fill = C.accent; return tween(300, () => {}, next); }]);
    }
    const b1 = btn('有掛 -v n8n_data', () => { withVol = true; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('沒有 -v', () => { withVol = false; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('容器是「可以隨時丟掉重建」的東西：更新 n8n 的標準做法就是刪掉舊容器、用新版本再建一個。只要啟動時有用 -v 把 /home/node/.n8n 掛到資料卷，workflow 與憑證就存在容器外面，換幾次版本都還在。停止（docker stop）不會刪資料，刪除容器（docker rm）才會。'),
      src('指令同講義第 14 頁；更新步驟見第 18 頁。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     B. 從試算表到 Dify：三個欄位怎麼對上（講義第 79–80 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-mapping'); if (!box) return;
    const W = 860, H = 420, sv = svgBox(wrap(), W, H), sq = seq();
    const RAW = { case_id: 'C017', transcript: '女兒說：「媽媽最近\n常忘記吃藥」', fc: '有', inc: '第二類 ' };
    const col = (x, t, c) => { R(sv, x, 14, 260, 262, { f: '#fbfaf6', st: C.line }); T(sv, x + 12, 36, t, { fs: 12.5, w: 700, c }); };
    col(14, '① 試算表的一列', C.blue); col(300, '② Set 節點：正規化', C.amber); col(586, '③ 送給 Dify 的 JSON body', C.accent);
    const rowT = [['case_id', RAW.case_id], ['transcript', '女兒說：「媽媽最近⏎常忘記吃藥」'], ['外籍看護', RAW.fc], ['收入', '「第二類␣」（尾端多一個空格）']];
    rowT.forEach(([k, v], i) => { T(sv, 26, 64 + i * 46, k, { fs: 10.5, mono: true, c: 'var(--muted)' }); T(sv, 26, 82 + i * 46, v, { fs: 11.5, w: 700 }); });
    const setL = [0, 1, 2].map(i => T(sv, 312, 72 + i * 50, '', { fs: 11, mono: true })), setL2 = [0, 1, 2].map(i => T(sv, 312, 90 + i * 50, '', { fs: 11, w: 700 }));
    const js = [0, 1, 2, 3, 4, 5, 6].map(i => T(sv, 598, 62 + i * 22, '', { fs: 10.5, mono: true }));
    const resp = s('g', { opacity: 0 }, sv); const rR = R(resp, 14, 290, 832, 70, { f: C.soft, st: C.accent, sw: 1.5 }); const rT = T(resp, 28, 316, '', { fs: 13.5, w: 700, mono: true }), rS = T(resp, 28, 342, '', { fs: 12 });
    const s1 = T(sv, 24, 386, '', { fs: 13, w: 700 }), s2 = T(sv, 24, 408, '', { fs: 11.5, c: 'var(--muted)' });
    let fixed = true;
    function play() {
      setL.forEach(t => t.textContent = ''); setL2.forEach(t => t.textContent = ''); js.forEach(t => { t.textContent = ''; t.style.fill = ''; }); resp.setAttribute('opacity', 0); s1.textContent = s2.textContent = '';
      const SET = fixed ? [['有／無 → Yes／No', 'has_foreign_caregiver: "Yes"'], ['去空白＋改寫法', 'income_status: "第 2 類"'], ['JSON.stringify()', 'transcript：換行與引號被跳脫']] : [['（沒有 Set 節點）', '外籍看護: "有"'], ['', 'income_status: "第二類 "'], ['', 'transcript 原樣塞進字串']];
      const BODY = fixed ? ['{ "inputs": {', '  "transcript": "女兒說：「媽媽最近\\n…」",', '  "has_foreign_caregiver": "Yes",', '  "income_status": "第 2 類" },', '  "query": "請依訪視紀錄執行長照 3.0 評估",', '  "response_mode": "blocking",', '  "user": "n8n-batch-C017" }']
        : ['{ "inputs": {', '  "transcript": "女兒說：「媽媽最近', '常忘記吃藥」",', '  "has_foreign_caregiver": "有",', '  "income_status": "第二類 " },', '  "response_mode": "blocking",', '  "user": "n8n-batch-C017" }'];
      const BAD = fixed ? [] : [1, 2, 3, 4];
      sq.run([
        next => { s1.textContent = '來源資料是人寫的：「有」、「第二類 」、逐字稿裡有換行和引號'; s2.textContent = 'Dify 的下拉變數只接受表單裡設定的那幾個字串，多一個空格都不行'; return tween(500, () => {}, next); }, 500,
        ...SET.map(([a, b], i) => next => { setL[i].textContent = a; setL2[i].textContent = b; setL2[i].style.fill = fixed ? C.amber : C.bad; return tween(RM ? 1 : 400, () => {}, next); }).flatMap(f => [f, 250]),
        next => { s1.textContent = '③ HTTP Request 把三個值放進 JSON body'; return tween(RM ? 1 : 900, p => BODY.forEach((l, i) => { if (p * BODY.length > i) { js[i].textContent = l; js[i].style.fill = BAD.includes(i) ? C.bad : ''; } }), next); }, 500,
        next => { if (fixed) { rR.setAttribute('fill', C.soft); rR.setAttribute('stroke', C.accent); rT.textContent = '200 OK　{"answer": "【長照 3.0 評估草稿】…"}'; rS.textContent = '下游 Set 節點用 {{ $json.answer }} 取出報告，寫回試算表那一列'; s1.textContent = '三個欄位都對上，Dify 才會開始跑流程'; s2.textContent = 'user 帶個案編號，日後在 Dify 後台可以追到是哪一筆'; }
          else { rR.setAttribute('fill', '#fdecea'); rR.setAttribute('stroke', C.bad); rT.textContent = '400 Bad Request'; rS.textContent = '逐字稿的換行讓 JSON 斷掉；就算修好，「有」與「第二類 」也不在下拉選項裡，照樣被拒絕'; s1.textContent = '最常見的整合失敗：值對不上選項'; s2.textContent = '先在 n8n 用 Set 節點把資料轉成 Dify 要的寫法，再送出'; }
          return tween(400, p => resp.setAttribute('opacity', p), next); }]);
    }
    const b1 = btn('有 Set 正規化', () => { fixed = true; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('直接送出', () => { fixed = false; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('串接兩個系統時，最常出錯的不是網路或金鑰，而是「同一個意思，兩邊寫法不一樣」。試算表寫「有」，Dify 只認 Yes；試算表多了一個空格，Dify 就說不在選項裡；逐字稿裡的換行沒有跳脫，整個 JSON 就壞掉。先用 Set 節點把資料轉成對方要的格式，是整合流程固定的一步。'),
      src('欄位與 JSON 結構同講義第 79–80 頁；個案內容為虛構，Dify 實際錯誤訊息的文字可能不同。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     C. AI Agent 的思考迴圈：資訊不夠就再呼叫一次工具（講義第 47 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-agentloop'); if (!box) return;
    const W = 860, H = 404, sv = svgBox(wrap(), W, H), sq = seq();
    const CX = 200, CY = 200, RR = 110, NODES = [['Thought', '想下一步'], ['Action', '呼叫工具'], ['Observation', '讀取結果'], ['夠了嗎？', '能回答了嗎']];
    const pos = NODES.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 2; return [CX + RR * Math.cos(a), CY + RR * Math.sin(a)]; });
    s('circle', { cx: CX, cy: CY, r: RR, fill: 'none', stroke: '#d5d9de', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, sv);
    const nd = NODES.map(([a, b], i) => { const [x, y] = pos[i]; const r = R(sv, x - 60, y - 22, 120, 44, { f: '#fff', st: C.line, sw: 1.4 }); T(sv, x, y - 3, a, { a: 'middle', fs: 12, w: 700 }); T(sv, x, y + 14, b, { a: 'middle', fs: 10, c: 'var(--muted)' }); return r; });
    const itT = T(sv, CX, CY + 5, '', { a: 'middle', fs: 13, w: 700, mono: true, c: C.amber });
    const pk = CI(sv, -20, -20, 7, { f: C.amber, st: '#fff', sw: 2 });
    R(sv, 400, 14, 440, 300, { f: '#fbfaf6', st: C.line }); T(sv, 412, 36, '執行紀錄（點開 Agent 的每一步都看得到）', { fs: 12, w: 700 });
    const logs = Array.from({ length: 11 }, (_, i) => T(sv, 412, 60 + i * 23, '', { fs: 11 }));
    const qT = T(sv, 24, 30, '', { fs: 11.5, w: 700 }), q2 = T(sv, 24, 48, '', { fs: 11.5, w: 700 });
    const s1 = T(sv, 24, 352, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 374, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 396, '', { fs: 12, w: 700 });
    const OK = [['要先知道台北明天的降雨機率', 'weather(city="Taipei")', '{ "rain_prob": 62 }', '還缺 101 的高度'], ['再查台北 101', 'wikipedia("台北 101")', '高度 508 公尺', '兩件事都有了']];
    let fail = false;
    function play() {
      logs.forEach(l => { l.textContent = ''; l.style.fill = ''; }); nd.forEach(r => r.setAttribute('stroke', C.line)); itT.textContent = ''; s1.textContent = s2.textContent = s3.textContent = '';
      qT.textContent = '使用者：「台北明天會下雨嗎？'; q2.textContent = '　　　　順便告訴我台北 101 有多高」';
      let li = 0; const log = (t, c) => { if (li >= logs.length) { for (let k = 0; k < logs.length - 1; k++) { logs[k].textContent = logs[k + 1].textContent; logs[k].style.fill = logs[k + 1].style.fill; } li = logs.length - 1; } logs[li].textContent = t; logs[li].style.fill = c || ''; li++; };
      const lap = (n, th, act, obs, enough, last) => next => { itT.textContent = `第 ${n} 輪`;
        return tween(RM ? 1 : 1600, p => { const a = -Math.PI / 2 + p * Math.PI * 2 * (last ? .75 : 1); pk.setAttribute('cx', CX + RR * Math.cos(a)); pk.setAttribute('cy', CY + RR * Math.sin(a)); const k = Math.min(3, Math.floor(p * (last ? 3 : 4)));
          nd.forEach((r, i) => r.setAttribute('stroke', i === k ? C.amber : C.line)); }, () => { log(`Thought：${th}`); log(`Action：${act}`, C.blue); log(`Observation：${obs}`, obs.includes('錯誤') ? C.bad : C.good); log(`判斷：${enough}`, C.amber); next(); }); };
      const steps = [];
      if (!fail) { OK.forEach((o, i) => steps.push(lap(i + 1, ...o), 300));
        steps.push(next => { nd[3].setAttribute('stroke', C.good); log('Final Answer：明天降雨機率 62%，記得帶傘；台北 101 高 508 公尺。', C.good);
          s1.textContent = '兩輪就收尾：每一輪都在問「夠不夠回答」'; s2.textContent = '一題兩問，它自己拆成兩次工具呼叫——路徑不是你畫的'; s3.textContent = '這也是為什麼要設 Max Iterations：迴圈次數不是你能事先決定的'; next(); }); }
      else { for (let n = 1; n <= 10; n++) steps.push(lap(n, n === 1 ? '查天氣' : '上次失敗，換個寫法再查', `weather(city="${['Taipei', '台北', 'Taipei City', 'TPE', '臺北市'][n % 5]}")`, '錯誤：API 逾時', '還沒拿到資料'), 80);
        steps.push(next => { itT.textContent = '上限'; nd.forEach(r => r.setAttribute('stroke', C.bad)); log('Agent stopped due to max iterations.', C.bad);
          s1.textContent = '工具一直失敗：轉滿 10 輪（預設上限）才停下'; s2.textContent = '每一輪都要呼叫一次模型——沒有上限就會一直燒額度'; s3.textContent = '上線前：設好 Max Iterations、在 System Message 寫「查不到就說查不到」，並開錯誤通知'; s3.style.fill = C.bad; next(); }); }
      s3.style.fill = ''; sq.run(steps);
    }
    const b1 = btn('正常：兩個工具', () => { fail = false; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('工具一直失敗', () => { fail = true; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('AI Agent 節點每一輪都在做同一個決定：我現在的資訊，夠不夠回答使用者？不夠就再想一步、再呼叫一次工具、讀結果，夠了才產生最終回覆。正常情況下幾輪就結束；工具壞掉時它會一直換寫法重試，直到碰到 Max Iterations。'),
      src('迴圈結構同講義第 47 頁；工具回傳為示意，n8n AI Agent 節點的 Max Iterations 預設為 10（Options 可改）。'));
    onVisible(sv, play);
  })();

  /* ==========================================================================
     D. Test URL vs Production URL：按了 Publish 才會真的一直收（講義第 70 頁）
     ========================================================================== */
  (function () {
    const box = $('#w-testprod'); if (!box) return;
    const W = 860, H = 380, sv = svgBox(wrap(), W, H), sq = seq();
    const X0 = 120, X1 = 836, sx = t => X0 + t / 24 * (X1 - X0);
    T(sv, 24, 26, '同一個 Webhook workflow，一天之內收到 8 次請求', { fs: 12.5, w: 700 });
    [0, 6, 12, 18, 24].forEach(t => { L(sv, sx(t), 40, sx(t), 250, { c: '#f0f1f3', w: 1 }); T(sv, sx(t), 266, `${String(t).padStart(2, '0')}:00`, { a: 'middle', fs: 10.5, mono: true, c: 'var(--muted)' }); });
    const lanes = [['Test URL', '/webhook-test/…', 80], ['Production URL', '/webhook/…', 170]];
    lanes.forEach(([a, b, y]) => { T(sv, 24, y - 4, a, { fs: 12, w: 700 }); T(sv, 24, y + 14, b, { fs: 10, mono: true, c: 'var(--muted)' }); L(sv, X0, y + 4, X1, y + 4, { c: '#d5d9de', w: 2 }); });
    const listen = R(sv, sx(9.1), 52, sx(9.9) - sx(9.1), 56, { f: '#fdf1e2', st: C.amber, rx: 3, op: 0 }); const lT = T(sv, sx(9.5), 48, '按 Listen', { a: 'middle', fs: 10, c: C.amber, w: 700, op: 0 });
    const pub = L(sv, sx(10.5), 130, sx(10.5), 220, { c: C.accent, w: 2.4, dash: '5 4', op: 0 }); const pT = T(sv, sx(10.5) + 6, 136, 'Publish', { fs: 11, w: 700, c: C.accent, op: 0 });
    const REQ = [2, 5, 9.5, 12, 14, 17, 19, 22];
    const g = s('g', null, sv);
    const s1 = T(sv, 24, 300, '', { fs: 13.5, w: 700 }), s2 = T(sv, 24, 324, '', { fs: 12, c: 'var(--muted)' }), s3 = T(sv, 24, 350, '', { fs: 12, w: 700 });
    let published = true;
    function play() {
      g.innerHTML = ''; [listen, lT].forEach(e => e.setAttribute('opacity', 0)); [pub, pT].forEach(e => e.setAttribute('opacity', published ? 0 : 0)); s1.textContent = s2.textContent = s3.textContent = '';
      const mark = (t, y, ok, lab) => { const cx = sx(t), cy = y + 4; CI(g, cx, cy, 8, { f: ok ? C.good : C.bad }); T(g, cx, cy + 4, ok ? '✓' : '✘', { a: 'middle', fs: 10, w: 700, c: '#fff' }); if (lab) T(g, cx, cy - 14, lab, { a: 'middle', fs: 9.5, c: ok ? C.good : C.bad }); };
      const steps = [
        next => { s1.textContent = 'Test URL：要先在編輯器按「Listen for test event」'; s2.textContent = '只在你按下之後收「一次」，給開發時除錯用'; return tween(400, p => { listen.setAttribute('opacity', p); lT.setAttribute('opacity', p); }, next); }, 300];
      if (published) steps.push(next => { s3.textContent = '10:30 按下 Publish'; return tween(400, p => { pub.setAttribute('opacity', p); pT.setAttribute('opacity', p); }, next); }, 300);
      REQ.forEach((t, i) => steps.push(next => { const firstAfterListen = t > 9 && REQ.filter(x => x > 9 && x < t).length === 0;
        mark(t, 80, firstAfterListen, firstAfterListen ? '收到一次' : (t < 9 ? '404' : ''));
        const okP = published && t > 10.5; mark(t, 170, okP, okP || i > 1 ? '' : '未發布');
        return tween(RM ? 1 : 220, () => {}, next); }, 120));
      steps.push(next => { const nTest = 1, nProd = published ? REQ.filter(t => t > 10.5).length : 0;
        s1.textContent = `Test URL 收到 ${nTest} 次；Production URL 收到 ${nProd} 次`;
        s2.textContent = published ? '按下 Publish 之後，Production URL 24 小時都在收；給使用者與其他系統的一律用這個網址' : '做好了卻從沒按 Publish：排程不會跑、Webhook 一直失敗——最常見的「明明做好卻沒動」';
        s3.textContent = published ? '自架版要讓電腦或伺服器一直開著，Production URL 才連得到' : '把 Test URL 給別人用也一樣：你沒在監聽時，對方只會拿到 404'; s3.style.fill = published ? C.accent : C.bad; next(); });
      sq.run(steps);
    }
    const b1 = btn('10:30 有按 Publish', () => { published = true; b1.classList.add('primary'); b2.classList.remove('primary'); play(); }, 'primary'), b2 = btn('一直沒按 Publish', () => { published = false; b2.classList.add('primary'); b1.classList.remove('primary'); play(); });
    box.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn('▶ 重播', play), b1, b2), sv.parentNode,
      note('每個 Webhook／Chat 觸發都有兩個網址。Test URL 只有在你按下監聽後才收一次，方便除錯；Production URL 要等 workflow 按了 Publish 才生效，之後隨時都在收。排程觸發也一樣：沒發布就不會定時執行。'),
      src('兩種網址的規則同講義第 70 頁；請求時間為示意。'));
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
