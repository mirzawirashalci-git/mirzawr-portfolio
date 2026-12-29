/* PROTOTYPE: draws the five moving icons.
   Every icon is one canvas covering 1.3 x 1.35 tiles (tile at x .15, y .3), so a character can leave the tile.
   Only one icon in a row performs at a time; the others idle. Hover = perform right away. */
(() => {
  const V = '1', src = f => `assets/icons/${f}?v=${V}`;
  const img = f => { const i = new Image(); i.src = src(f); return i; };
  const ok = i => i.complete && i.naturalWidth > 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SW = 1.3, SH = 1.35, TX = .15, TY = .3, RAD = .235;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), io = t => t * t * (3 - 2 * t), TAU = Math.PI * 2;

  const tilePath = (c, r = RAD) => { c.beginPath(); c.roundRect(0, 0, 1, 1, r); };
  const inTile = (c, r, fn) => { c.save(); tilePath(c, r); c.clip(); fn(); c.restore(); };
  const edge = (c, r) => { c.save(); tilePath(c, r); c.clip(); tilePath(c, r); c.lineWidth = .012; c.strokeStyle = 'rgba(0,0,0,.09)'; c.stroke(); c.restore(); };

  /* pixel icons are drawn on a small art-pixel stage, enlarged without smoothing */
  const AP = 56, PW = Math.round(AP * SW), PH = Math.round(AP * SH), OX = Math.round(AP * TX), OY = Math.round(AP * TY);
  const pixelStage = () => { const lo = document.createElement('canvas'); lo.width = PW; lo.height = PH; const hi = document.createElement('canvas'); hi.width = PW * 8; hi.height = PH * 8;
    const l = lo.getContext('2d'), h = hi.getContext('2d'); h.imageSmoothingEnabled = false;
    return { l, begin() { l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, PW, PH); l.translate(OX, OY); },
      put(c) { h.clearRect(0, 0, hi.width, hi.height); h.drawImage(lo, 0, 0, hi.width, hi.height); c.imageSmoothingQuality = 'high'; c.drawImage(hi, -OX / AP, -OY / AP, PW / AP, PH / AP); } }; };

  /* ---- Mooment: the template cards from the site, on a turning carousel ---- */
  const cards = img('mooment-cards.webp');
  function mooment(r) {
    let rot = 0; const big = r < .2;
    return { dur: 2.2, draw(c, t, dt, a) {
      const k = a < 0 ? 0 : Math.sin(Math.PI * clamp(a / this.dur, 0, 1));
      rot += dt * (.42 + k * 2.6);
      inTile(c, r, () => { const g = c.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#4a66d8'); g.addColorStop(1, '#2c3f96'); c.fillStyle = g; c.fillRect(0, 0, 1, 1);
        c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .005; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(i / 6, 0); c.lineTo(i / 6, 1); c.moveTo(0, i / 6); c.lineTo(1, i / 6); } c.stroke(); });
      if (ok(cards)) {
        const n = 5, list = []; for (let i = 0; i < n; i++) { const q = rot + i / n * TAU; list.push([Math.cos(q), q, i]); }
        list.sort((x, y) => x[0] - y[0]);
        for (const [z, q, i] of list) {
          const s = .72 + .28 * (z + 1) / 2, H = (big ? .74 : .66) * s, W = H * 200 / 284 * Math.max(.05, Math.abs(Math.cos(q * 1)) * .55 + .45);
          const x = .5 + Math.sin(q) * .37, y = (big ? .57 : .53) - (z > 0 ? z * z * (.05 + .24 * k) : 0) + Math.sin(t * 1.4 + i) * .008;
          c.save(); c.translate(x, y); c.rotate(Math.sin(q) * .07); c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, .03 * s);
          c.shadowColor = 'rgba(8,16,60,.45)'; c.shadowBlur = c.canvas.width * .03; c.shadowOffsetY = c.canvas.width * .012; c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent';
          c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(cards, i * 200 + 1, 1, 198, 282, -W / 2, -H / 2, W, H);
          c.fillStyle = `rgba(20,30,90,${.5 * (1 - (z + 1) / 2)})`; c.fillRect(-W / 2, -H / 2, W, H); c.restore();
        } }
      edge(c, r); } };
  }

  /* ---- Kaiju Roar: sprites copied from the game ---- */
  const REX = window.KAIJU_REX, ROAR = window.KAIJU_ROAR;
  const RC = { '#': '#535353', s: '#a6a6a6', l: '#e4e4e4', o: '#fff', h: '#fff' };
  const lift = (a, b) => REX.map((r, y) => y < 40 ? r : r.slice(0, a) + (y + 2 < REX.length ? REX[y + 2] : '.'.repeat(r.length)).slice(a, b + 1) + r.slice(b + 1));
  const RUN = [lift(11, 19), lift(20, 29)];
  const sprite = (l, rows, x, y, map) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const f = map[r[i]]; if (f) { l.fillStyle = f; l.fillRect(x + i, y + j, 1, 1); } } });
  function kaiju(r) {
    const P = pixelStage(); let run = 0;
    return { dur: 1.9, draw(c, t, dt, a) {
      const l = P.l, charge = a >= 0 && a < .45, roar = a >= .45 && a < 1.45; if (!charge && !roar) run += dt * 26;
      inTile(c, r, () => { c.fillStyle = '#f1f1f0'; c.fillRect(0, 0, 1, 1);
        P.begin(); l.fillStyle = '#e0e0df'; const sk = [[2, 13, 9], [14, 22, 7], [23, 9, 11], [38, 18, 8], [49, 12, 10]];
        for (const [x, h, w] of sk) for (const o of [0, 64]) l.fillRect(Math.floor(((x - run * .25) % 64 + 64) % 64) + o - 12, 50 - h - 8, w, h + 8);
        l.fillStyle = '#fff'; l.fillRect(0, 50, AP, 10); l.fillStyle = '#535353'; l.fillRect(-1, 50, AP + 2, 1);
        for (let i = 0; i < 7; i++) { const x = Math.floor(((i * 11 - run) % 70 + 70) % 70) - 6; l.fillStyle = i % 2 ? '#9a9a9a' : '#c4c4c4'; l.fillRect(x, 52 + i % 3, 2 + i % 2, 1); }
        P.put(c); });
      P.begin();
      const jx = charge ? (Math.floor(t * 30) % 2) : 0, fr = Math.floor(run / 6) % 2;
      if (roar) {
        const e = (a - .45), R = e * 46; l.fillStyle = '#535353';
        for (let k = 0; k < 4; k++) { const q = R - k * 6; if (q < 5 || q > 34) continue; for (let i = -9; i <= 9; i++) { if (k % 2 && i % 2) continue; const an = i * .1 - .12; l.globalAlpha = clamp(1.25 - q / 34, 0, 1); l.fillRect(Math.round(44 + Math.cos(an) * q), Math.round(13 + Math.sin(an) * q), 2, 2); } }
        l.globalAlpha = 1; sprite(l, ROAR, 3 + (Math.floor(t * 24) % 2), 5, RC);
      } else sprite(l, charge ? REX : RUN[fr], 5 + jx, 5 + (charge ? 1 : 0), RC);
      P.put(c); edge(c, r); } };
  }

  /* ---- Paws Panic: the black cat and brick roofs from the game ---- */
  const cat = img('paws-cat.png');
  function paws(r) {
    const P = pixelStage(), STEP = 52, G = 45; let dist = 0, base = 0, was = false;
    const roof = (l, x) => { const w = 36, y = G; l.fillStyle = '#d5d5d5'; l.fillRect(x, y + 7, w, 30); l.fillStyle = '#bdbdbd'; l.fillRect(x + w - 7, y + 4, 7, 30);
      for (let j = 0; j < 7; j++) { const x0 = x + 3 - Math.floor(j / 2), x1 = x + w - 6 + Math.floor(j * .9); l.fillStyle = j % 3 === 2 ? '#73361d' : '#994d2c'; l.fillRect(x0, y + j, x1 - x0, 1); l.fillStyle = j ? '#b8653f' : '#c97a52'; if (j % 3 === 0) for (let i = x0 + (j % 2 ? 2 : 0); i < x1; i += 4) l.fillRect(i, y + j, j ? 2 : 4, 1); }
      l.fillStyle = '#2e2e2e'; l.fillRect(x, y + 7, w - 6, 1); l.fillRect(x, y + 7, 1, 30); l.fillRect(x + w, y + 7, 1, 30); l.fillRect(x + w - 7, y + 7, 1, 30); };
    return { dur: 1.7, draw(c, t, dt, a) {
      const l = P.l, CR = .42, JT = .72, on = a >= 0; if (on && !was) base = dist; was = on;
      const p = on ? clamp((a - CR) / JT, 0, 1) : 0; if (on) dist = base + STEP * p;
      const H = p > 0 && p < 1 ? Math.sin(Math.PI * p) * 27 : 0;
      let row = 0, f = Math.floor(t * 1000 / 150) % 8;
      if (on && a < CR) { row = 1; f = Math.floor(t * 9) % 8; } else if (p > 0 && p < 1) { if (p < .5) { row = 2; f = p < .1 ? 1 : p < .28 ? 2 : 3; } else { row = 3; f = p < .66 ? 0 : p < .84 ? 1 : 2; } } else if (on && a < CR + JT + .2) { row = 4; f = a < CR + JT + .1 ? 0 : 1; }
      inTile(c, r, () => { const g = c.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#ffc94d'); g.addColorStop(1, '#ffe9b0'); c.fillStyle = g; c.fillRect(0, 0, 1, 1);
        P.begin(); l.fillStyle = 'rgba(190,120,20,.17)'; for (const [x, h, w] of [[0, 24, 10], [13, 34, 9], [25, 19, 13], [41, 40, 8], [52, 27, 9]]) for (const o of [0, 66]) l.fillRect(Math.floor(((x - dist * .3) % 66 + 66) % 66) + o - 12, AP - h, w, h);
        const s = ((dist % STEP) + STEP) % STEP; for (let i = -1; i < 3; i++) roof(l, Math.round(10 + i * STEP - s));
        P.put(c); });
      if (ok(cat)) { P.begin(); if (H < 6) { l.fillStyle = 'rgba(0,0,0,.22)'; l.fillRect(17, G, 20, 1); } l.drawImage(cat, f * 80, row * 80, 80, 80, -10, Math.round(G - 66 - H), 80, 80); P.put(c); }
      edge(c, r); } };
  }

  /* ---- Smash Monday: rendered from the game's own 3D iMac and hammer ---- */
  const smT = img('smash-tile.webp'), smP = img('smash-pop.webp');
  function smash(r) {
    return { dur: 2.1, draw(c, t, dt, a) {
      const f = a < 0 ? 0 : Math.min(29, Math.floor(a * 20)), back = a > 1.75 ? io(clamp((a - 1.75) / .35, 0, 1)) : 0;
      const T = i => c.drawImage(smT, i % 6 * 272, Math.floor(i / 6) * 272, 272, 272, 0, 0, 1, 1);
      c.imageSmoothingQuality = 'high';
      inTile(c, r, () => { c.fillStyle = '#dc6a55'; c.fillRect(0, 0, 1, 1); if (!ok(smT)) return; T(f); if (back) { c.globalAlpha = back; T(0); c.globalAlpha = 1; } });
      if (ok(smP)) { const w = a < 0 ? Math.sin(t * 2.1) * .045 : 0; c.save(); c.translate(1.02, .5); c.rotate(w); c.translate(-1.02, -.5); c.drawImage(smP, f % 6 * 354, Math.floor(f / 6) * 367, 354, 367, -TX, -TY, SW, SH); c.restore(); }
      edge(c, r); } };
  }

  /* ---- Anemone Cove: rendered from the game's own clownfish and anemone ---- */
  const anT = img('anemone-tile.webp'), anP = img('anemone-pop.webp');
  function anemone(r) {
    let ph = 78 / 96;
    return { dur: 3.2, draw(c, t, dt, a) {
      const k = a < 0 ? 0 : Math.sin(Math.PI * clamp(a / this.dur, 0, 1)); ph = (ph + dt * (.15 + .16 * k)) % 1;
      const f = Math.floor(ph * 96) % 96, X = f % 12, Y = Math.floor(f / 12); c.imageSmoothingQuality = 'high';
      if (ok(anP)) { const q = 1 / 272, w = 103 * q, h = 220 * q, y = -TY + 30 * q; for (const s of [0, 1]) c.drawImage(anP, X * 206 + s * 103, Y * 220, 103, 220, s ? 1 + TX - w : -TX, y, w, h); }
      inTile(c, r, () => { c.fillStyle = '#1c97ac'; c.fillRect(0, 0, 1, 1); if (ok(anT)) c.drawImage(anT, X * 272, Y * 272, 272, 272, 0, 0, 1, 1); });
      edge(c, r); } };
  }

  /* ---- markup ---- */
  const P = [
    ['Mooment', 'product', 'https://mooment.studio', 'Visit site', mooment],
    ['Kaiju Roar', 'game', '/kaiju-roar', 'Play', kaiju],
    ['Paws Panic', 'game', '/paws-panic', 'Play', paws],
    ['Smash Monday', '3D webgl game', '/smash-monday', 'Play', smash],
    ['Anemone Cove', '3D webgl game', '/anemone-cove', 'Play', anemone]];
  const groups = [];
  document.querySelectorAll('.pv > div').forEach(box => {
    const layout = box.className, items = P.map(([name, kind, href, go, make], i) => {
      const a = document.createElement('a'); a.className = 'ico' + (layout === 'home-grid' && !i ? ' big' : ''); a.href = (href[0] === '/' ? window.PROTO_BASE || '' : '') + href; if (/^http/.test(a.getAttribute('href'))) { a.target = '_blank'; a.rel = 'noopener'; }
      a.innerHTML = `<span class="ico-tile"><canvas aria-hidden="true"></canvas></span><span class="ico-txt"><b>${name}</b><span class="ico-cat"><span class="kind">${kind}</span><span class="go" aria-hidden="true">${go} ↗</span></span></span>`;
      box.append(a); const big = a.classList.contains('big');
      const it = { a, tile: a.firstChild, cv: a.querySelector('canvas'), art: make(big ? .14 : RAD), at: -1, hover: false, i };
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { it.hover = true; if (it.at < 0) it.at = 0; } });
      a.addEventListener('pointerleave', () => { it.hover = false; it.tile.style.removeProperty('--rx'); it.tile.style.removeProperty('--ry'); });
      a.addEventListener('focus', () => { if (a.matches(':focus-visible') && it.at < 0) it.at = 0; });
      if (layout === 'loose') a.addEventListener('pointermove', e => { if (calm || e.pointerType !== 'mouse') return; const b = a.getBoundingClientRect(); it.tile.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 22 + 'deg'); it.tile.style.setProperty('--rx', -((e.clientY - b.top) / b.height - .5) * 18 + 'deg'); });
      return it; });
    const g = { box, items, layout, seen: false, next: .8, turn: 0 };
    if (layout === 'dock-row' && !calm) {   // neighbours grow with the distance to the cursor
      box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; for (const it of items) { const b = it.a.getBoundingClientRect(), d = Math.abs(e.clientX - b.left - b.width / 2) / 150; it.tile.style.setProperty('--m', d < 1 ? (Math.cos(d * Math.PI) + 1) / 2 : 0); it.a.style.zIndex = d < .5 ? 2 : 1; } });
      box.addEventListener('pointerleave', () => items.forEach(it => it.tile.style.setProperty('--m', 0)));
    }
    new IntersectionObserver(es => { g.seen = es[es.length - 1].isIntersecting; }, { rootMargin: '60px' }).observe(box);
    groups.push(g);
  });

  const paint = (it, t, dt, layout) => {
    const w = it.tile.offsetWidth; if (!w) return;
    const px = Math.round(w * SW * Math.min(devicePixelRatio || 1, 2) * (layout === 'dock-row' ? 1.34 : 1));
    if (it.cv.width !== px) { it.cv.width = px; it.cv.height = Math.round(px * SH / SW); }
    const c = it.cv.getContext('2d'), k = px / SW; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, it.cv.width, it.cv.height); c.setTransform(k, 0, 0, k, TX * k, TY * k);
    it.art.draw(c, t, dt, it.at);
  };
  if (calm) { const still = () => groups.forEach(g => g.items.forEach(it => { it.at = -1; paint(it, 0, 0, g.layout); })); addEventListener('load', still); addEventListener('resize', still); addEventListener('pvchange', still); }
  else { let last = 0; requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    for (const g of groups) { if (!g.seen || !g.box.offsetWidth) continue;
      if (!g.items.some(i => i.at >= 0 || i.hover) && (g.next -= dt) <= 0) { g.items[g.turn++ % g.items.length].at = 0; g.next = .7; }
      for (const it of g.items) { if (it.at >= 0) { it.at += dt; if (it.at > it.art.dur) it.at = it.hover ? 0 : -1; }
        if (g.layout === 'loose') it.tile.style.setProperty('--fy', (it.hover ? 0 : Math.sin(t * 1.1 + it.i * 1.7) * 5).toFixed(2) + 'px');
        paint(it, t, dt, g.layout); } }
  }); }

  /* ---- version switcher (prototype only) ---- */
  const root = document.documentElement, bar = document.createElement('div'); bar.className = 'pv-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Versi prototype');
  const set = v => { root.dataset.pv = v; bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); try { const u = new URL(location); u.searchParams.set('v', v); history.replaceState(history.state, '', u); } catch (e) {} dispatchEvent(new Event('pvchange')); };
  [['a', 'A · Dock'], ['b', 'B · Widget'], ['c', 'C · Lepas']].forEach(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = n; b.onclick = () => set(v); bar.append(b); });
  document.body.append(bar); const q = new URLSearchParams(location.search).get('v'); set(['a', 'b', 'c'].includes(q) ? q : 'a');
})();
