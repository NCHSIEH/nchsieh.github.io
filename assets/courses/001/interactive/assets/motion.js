/* 動態層：讓既有互動框「重畫」時，圖形從舊位置平順移到新位置；另含播放器與延伸練習收合。
   不改任何計算與文字，只處理畫面。系統設定「減少動態效果」時全部停用。 */
(function (G) {
  'use strict';
  const { h, $$ } = U, NS = 'http://www.w3.org/2000/svg';
  const RM = !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  function tween(dur, f, done) {
    if (RM || dur <= 0) { f(1); if (done) done(); return { stop() {} }; }
    let t0 = null, id = 0, on = true;
    const step = t => { if (!on) return; if (t0 == null) t0 = t; const p = Math.min(1, (t - t0) / dur); f(ease(p)); if (p < 1) id = requestAnimationFrame(step); else { on = false; if (done) done(); } };
    f(0); id = requestAnimationFrame(step);
    return { stop() { on = false; cancelAnimationFrame(id); } };
  }

  // ---------- 圖形過渡 ----------
  const NUM = { circle: ['cx', 'cy', 'r', 'fill-opacity'], rect: ['x', 'y', 'width', 'height'], line: ['x1', 'y1', 'x2', 'y2'], text: ['x', 'y'], ellipse: ['cx', 'cy', 'rx', 'ry'] };
  const re = /-?\d*\.?\d+(?:e-?\d+)?/gi;
  const hex = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const pts = s => (s || '').trim().split(/\s+/).filter(Boolean).map(p => p.split(',').map(Number));
  const running = new WeakMap();
  const group = sv => { const m = {}; sv.querySelectorAll('circle,rect,line,text,ellipse,path,polyline').forEach(e => { if (!e.closest('defs')) (m[e.tagName] = m[e.tagName] || []).push(e); }); return m; };
  function morph(a, b, dur) {
    const old = running.get(a); if (old) old.stop();
    const A = group(a), B = group(b), jobs = [];
    for (const tag in B) {
      const x = A[tag] || [], y = B[tag];
      if (x.length !== y.length && tag !== 'polyline') {           // 數量不同：原本沒有的淡入
        const sig = e => (NUM[tag] || ['d']).map(k => e.getAttribute(k)).join() + (tag === 'text' ? e.textContent : '');
        const had = new Set(x.map(sig));
        y.forEach(e => { if (had.has(sig(e)) || e.hasAttribute('opacity')) return; e.setAttribute('opacity', 0); jobs.push(p => { if (p >= 1) e.removeAttribute('opacity'); else e.setAttribute('opacity', p); }); });
        continue;
      }
      y.forEach((e, i) => {
        const o = x[i]; if (!o) return;
        (NUM[tag] || []).forEach(k => { const v0 = parseFloat(o.getAttribute(k)), raw = e.getAttribute(k), v1 = parseFloat(raw); if (isFinite(v0) && isFinite(v1) && Math.abs(v0 - v1) > .05) jobs.push(p => e.setAttribute(k, p >= 1 ? raw : lerp(v0, v1, p))); });
        ['fill', 'stroke'].forEach(k => { const raw = e.getAttribute(k); if (raw === o.getAttribute(k)) return; const c0 = hex(o.getAttribute(k)) || rgb(o.getAttribute(k)), c1 = hex(raw); if (c0 && c1) jobs.push(p => e.setAttribute(k, p >= 1 ? raw : `rgb(${c0.map((v, j) => Math.round(lerp(v, c1[j], p))).join()})`)); });
        if (tag === 'path') { const d0 = o.getAttribute('d') || '', d1 = e.getAttribute('d') || ''; if (d0 !== d1 && d0.replace(re, '#') === d1.replace(re, '#')) { const n0 = d0.match(re).map(Number), n1 = d1.match(re).map(Number); jobs.push(p => { let j = 0; e.setAttribute('d', p >= 1 ? d1 : d1.replace(re, () => { const v = lerp(n0[j], n1[j], p).toFixed(2); j++; return v; })); }); } }
        if (tag === 'polyline') { const raw = e.getAttribute('points') || '', q0 = pts(o.getAttribute('points')), q1 = pts(raw); if (q0.length && q1.length && o.getAttribute('points') !== raw && Math.abs(q0.length - q1.length) < 4) { while (q0.length < q1.length) q0.push(q0[q0.length - 1]); jobs.push(p => e.setAttribute('points', p >= 1 ? raw : q1.map((v, j) => v.map((c, m) => lerp(q0[j][m], c, p).toFixed(2)).join()).join(' '))); } }
      });
    }
    if (jobs.length) running.set(b, tween(dur, p => jobs.forEach(f => f(p))));
  }
  const rgb = c => { const m = /^rgb\((\d+), ?(\d+), ?(\d+)\)$/.exec(c || ''); return m ? [+m[1], +m[2], +m[3]] : null; };

  let drag = false;
  addEventListener('pointerdown', e => { drag = !!(e.target.matches && e.target.matches('input[type=range]')); }, true);
  addEventListener('pointerup', () => { drag = false; }, true);
  function watch(wd) {
    let last = $$('svg.chart', wd), kv = vals(), touched = 0, foc = null;
    const touch = () => { touched = performance.now(); const a = document.activeElement; foc = a && wd.contains(a) && a.tagName === 'BUTTON' ? a.textContent : null; };
    ['pointerdown', 'pointermove', 'click', 'input', 'change', 'keydown'].forEach(t => wd.addEventListener(t, touch, true));
    function vals() { return $$('.kpi .v', wd).map(e => e.textContent); }
    new MutationObserver(() => {
      const now = $$('svg.chart', wd);
      const fresh = now.length !== last.length || now.some((s, i) => s !== last[i]);
      if (!fresh) return;
      const prev = last; last = now;
      const k0 = kv; kv = vals();
      if (performance.now() - touched > 700) return;
      if (foc && !wd.contains(document.activeElement)) { const b = $$('button', wd).find(x => x.textContent === foc && !x.disabled); if (b) b.focus({ preventScroll: true }); }
      if (RM) return;
      now.forEach((s, i) => { const p = prev[i]; if (p && p !== s && p.getAttribute('viewBox') === s.getAttribute('viewBox')) morph(p, s, drag ? 140 : 520); });
      if (!drag && k0.length === kv.length) $$('.kpi .v', wd).forEach((e, i) => { if (kv[i] !== k0[i]) e.classList.add('mv-pulse'); });
    }).observe(wd, { childList: true, subtree: true });
  }

  // ---------- 播放器：frames 由各互動框提供 ----------
  /* o = { count(), get(), set(i), ms(i), labels? }；回傳 { el, sync, stop, play } */
  function player(o) {
    let timer = 0, speed = 1;
    const mk = (t, title, f, cls) => h('button', { class: 'btn sm ' + (cls || ''), title, 'aria-label': title, onclick: f }, t);
    const go = i => { o.set(Math.max(0, Math.min(o.count() - 1, i))); sync(); };
    const stop = () => { clearTimeout(timer); timer = 0; sync(); };
    const tick = () => { timer = setTimeout(() => { if (!el.isConnected) return stop(); if (o.get() >= o.count() - 1) return stop(); go(o.get() + 1); if (o.get() >= o.count() - 1) stop(); else tick(); }, o.ms(o.get()) / speed); };
    const play = () => { clearTimeout(timer); if (o.get() >= o.count() - 1) go(0); tick(); sync(); };
    const bPlay = mk('▶ 播放', '播放', () => timer ? stop() : play(), 'primary mv-play');
    const bPrev = mk('← 上一步', '上一步', () => { stop(); go(o.get() - 1); }), bNext = mk('下一步 →', '下一步', () => { stop(); go(o.get() + 1); });
    const bar = h('input', { type: 'range', min: 0, max: 1, step: 1, value: 0, class: 'mv-bar', 'aria-label': '播放進度' }), cnt = h('span', { class: 'mv-cnt' });
    bar.oninput = () => { const v = +bar.value; stop(); go(v); };
    const sp = h('div', { class: 'seg mv-sp', role: 'group', 'aria-label': '播放速度' }, [[.6, '慢'], [1, '正常'], [1.8, '快']].map(([v, l]) => h('button', { class: v === 1 ? 'on' : '', onclick: e => { speed = v; e.target.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); } }, l)));
    const el = h('div', { class: 'mv-player' }, bPlay, bPrev, bNext, bar, cnt, sp);
    function sync() { const n = o.count(), i = o.get(); bPlay.textContent = timer ? '⏸ 暫停' : i >= n - 1 && n > 1 ? '↺ 重播' : '▶ 播放'; bPlay.setAttribute('aria-label', bPlay.textContent.slice(2)); bPrev.disabled = i <= 0; bNext.disabled = i >= n - 1; bar.max = n - 1; bar.value = i; cnt.textContent = `${i + 1} / ${n}`; }
    sync();
    return { el, sync, stop, play, go };
  }
  /* 第一次看到時自動播放一次；捲離畫面自動暫停 */
  function autoplay(el, p) {
    if (RM || !('IntersectionObserver' in G)) return;
    let first = true;
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && first) { first = false; p.play(); } else if (!e.isIntersecting && !first) p.stop(); }), { threshold: .45 }).observe(el);
    // 使用者已經動過這個互動框（標題除外），就不再自動播放
    const root = el.closest('.wd') || el, used = e => { if (!(e.target.closest && e.target.closest('.wh'))) first = false; };
    ['pointerdown', 'keydown', 'input'].forEach(t => root.addEventListener(t, used, true));
  }

  // ---------- 每節一個主要互動，其餘收成延伸練習 ----------
  function open(wd, v) { wd.classList.toggle('open', v); const t = wd.querySelector('.wh'); t.setAttribute('aria-expanded', v); }
  function fold(skip) {
    $$('section.part').forEach(p => {
      const w = Array.from(p.children).filter(c => c.classList.contains('wd'));
      if (skip.includes(p.id)) return;
      if (w.length < 2) { if (w[0]) w[0].classList.add('main'); return; }
      const main = w.find(x => x.dataset.main != null) || w[0], rest = w.filter(x => x !== main && x.dataset.keep == null);
      if (main !== w[0]) w[0].before(main);
      if (!rest.length) return;
      main.classList.add('main');
      const all = h('button', { class: 'btn sm' }, '全部展開');
      const hd = h('div', { class: 'mv-more' }, h('b', null, '延伸練習'), h('span', null, `${rest.length} 個，點標題展開`), all);
      const paint = () => { all.textContent = rest.every(x => x.classList.contains('open')) ? '全部收起' : '全部展開'; };
      all.onclick = () => { const v = !rest.every(x => x.classList.contains('open')); rest.forEach(x => open(x, v)); paint(); };
      rest[0].before(hd);
      rest.forEach(x => {
        x.classList.add('fold'); x._paint = () => paint(); const t = x.querySelector('.wh'); t.tabIndex = 0; t.setAttribute('role', 'button'); open(x, false);
        const f = () => { open(x, !x.classList.contains('open')); paint(); };
        t.addEventListener('click', f); t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
      });
    });
    const byHash = () => { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))), w = e && e.closest('.wd.fold'); if (w) { open(w, true); if (w._paint) w._paint(); } };
    byHash(); addEventListener('hashchange', byHash);
    addEventListener('beforeprint', () => $$('.wd.fold').forEach(w => open(w, true)));
  }
  function init(o = {}) { $$('.wd').forEach(w => { if (w.dataset.motion !== 'off') watch(w); }); fold(o.skip || []); }
  G.Motion = { RM, tween, lerp, ease, player, autoplay, init };
})(window);
