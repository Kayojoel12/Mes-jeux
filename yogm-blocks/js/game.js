/* The playing board: state, scoring, drawing on the canvas, drag input and sounds.
   Talks to the screens only through YB.app (onHud, onEnd, toast, blocked). */
(() => {
  const YB = window.YB, R = YB.rules;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = {};
  let dpr = 1, S = null, drag = null, anims = [], floats = [], raf = 0, ac = null;

  /* ---------- state ---------- */
  const fresh = (mode, lvl) => {
    const g = { mode, day: YB.dayKey(), level: lvl || 0, goal: null, board: Array(64).fill(-1), tray: [null, null, null],
      score: 0, combo: 0, since: 0, lines: 0, moves: 0, freeUsed: false, adUsed: false, over: false, won: false,
      outMoves: false, newRec: false, startBest: 0, rs: 0, stars: 0, place: Math.floor(Math.random() * 10) };
    if (mode === 'daily') g.rs = YB.hash('yogm-daily-' + g.day);
    else if (mode === 'adv') { const L = R.level(lvl); g.board = L.board; g.goal = L.goal; g.rs = L.seed; }
    else g.rs = (Math.random() * 2147483647) | 0;
    return g;
  };
  const valid = g => g && Array.isArray(g.board) && g.board.length === 64 && Array.isArray(g.tray) && g.tray.length === 3 && typeof g.score === 'number';
  const persist = () => YB.save('game_' + S.mode, S);
  const dealNow = () => { S.tray = R.deal(S.board, YB.makeRnd(S), S.score, 7); };
  const bestNow = () => (S.mode === 'free' ? YB.stats().best : S.mode === 'daily' ? YB.todayBest() : 0);
  const canMove = () => S.tray.some(q => q && R.spots(S.board, YB.SH[q.k]).length);

  function start(mode, opt = {}) {
    let g = opt.force ? null : YB.load('game_' + mode);
    if (!valid(g) || (mode === 'daily' && g.day !== YB.dayKey()) || (mode === 'adv' && opt.level && g.level !== opt.level)) g = null;
    S = g || fresh(mode, opt.level);
    if (!g) { S.startBest = bestNow(); dealNow(); }
    const before = YB.stats().streak;
    YB.markPlayed();
    if (YB.stats().streak !== before) notify(YB.checkTrophies());
    persist(); anims = []; floats = []; drag = null;
    layout(); hud();
    if (S.over) YB.app.onEnd(S);
  }

  /* ---------- scoring ---------- */
  const notify = ids => ids.forEach(id => YB.app.toast(YB.t('trophyWon', YB.trophyText(id)[0])));
  function record(gained, lines) {
    const st = YB.stats(), total = st.total + gained, patch = { total, lines: st.lines + lines, maxCombo: Math.max(st.maxCombo, S.combo) };
    if (S.mode !== 'adv') patch.best = Math.max(st.best, S.score);
    if (S.mode === 'daily') { patch.dayOf = YB.dayKey(); patch.dayBest = Math.max(YB.todayBest(), S.score); }
    YB.setStats(patch);
    S.newRec = S.mode !== 'adv' && S.startBest > 0 && S.score > S.startBest;
    YB.THEMES.filter(t => t.unlock > st.total && t.unlock <= total).forEach(t => YB.app.toast(YB.t('themeWon', YB.t('th_' + t.id))));
    notify(YB.checkTrophies({ lines }));
  }
  function finishGame() {
    const st = YB.stats();
    YB.setStats({ games: st.games + 1, daily: st.daily + (S.mode === 'daily' ? 1 : 0) });
    notify(YB.checkTrophies());
    YB.online.submit();
  }
  function checkEnd() {
    if (S.mode === 'adv') {
      const g = S.goal, prog = g.type === 'lines' ? S.lines : S.score;
      if (prog >= g.target) {
        S.won = S.over = true;
        const left = (g.moves - S.moves) / g.moves, st = YB.stats();
        S.stars = left >= .35 ? 3 : left >= .15 ? 2 : 1;
        const stars = { ...(st.stars || {}), [S.level]: Math.max((st.stars || {})[S.level] || 0, S.stars) };
        YB.setStats({ stars, level: Math.max(st.level, S.level) });
        if (S.level > st.level && S.level % 3 === 0) YB.app.toast(YB.t('stampWon', YB.placeText(S.level / 3 - 1)[0]));
        notify(YB.checkTrophies());
        return true;
      }
      if (S.moves >= g.moves || !canMove()) { S.over = true; S.outMoves = S.moves >= g.moves; return true; }
      return false;
    }
    if (canMove()) return false;
    S.over = true; finishGame();
    return true;
  }
  function commit(i, r, c) {
    const p = S.tray[i], sh = YB.SH[p.k], res = R.put(S.board, sh, r, c, p.c), now = performance.now();
    const cx = G.bx + (c + sh.w / 2) * G.cell, cy = G.by + (r + sh.h / 2) * G.cell;
    let gained = sh.n;
    S.board = res.board; S.moves++;
    if (res.lines) {
      S.combo++; S.since = 0; S.lines += res.lines;
      const pts = YB.PTS[Math.min(res.lines, 6)] * S.combo;
      gained += pts;
      if (!reduce) anims.push({ cells: res.cleared, col: res.filled, t0: now });
      floats.push({ text: '+' + pts, x: cx, y: cy, t0: now, size: G.cell * .75, col: '#f5a623' });
      if (S.combo > 1) floats.push({ text: YB.t('combo') + ' x' + S.combo, x: cx, y: cy - G.cell * .85, t0: now, size: G.cell * .5, col: '#efe3c8' });
      sfx('clear', res.lines);
    } else {
      S.since++; if (S.since >= 3) S.combo = 0; /* a combo survives two moves without a clear */
      sfx('place');
    }
    S.score += gained;
    S.tray = S.tray.map((q, j) => (j === i ? null : q));
    if (S.tray.every(q => !q)) dealNow();
    record(gained, res.lines);
    const end = checkEnd();
    persist(); hud(); req();
    if (end) { sfx(S.won ? 'win' : 'over'); setTimeout(() => YB.app.onEnd(S), reduce ? 0 : 500); }
  }
  /* Second chance: empty the two fullest rows and columns, then deal a fresh fair set. */
  function revive(kind) {
    const b = S.board, idx = [...Array(8).keys()];
    const top2 = f => idx.map(i => ({ i, n: idx.filter(j => b[f(i, j)] >= 0).length })).sort((a, z) => z.n - a.n).slice(0, 2);
    const cl = new Set();
    top2((i, j) => i * 8 + j).forEach(({ i }) => idx.forEach(j => cl.add(i * 8 + j)));
    top2((i, j) => j * 8 + i).forEach(({ i }) => idx.forEach(j => cl.add(j * 8 + i)));
    if (!reduce) anims.push({ cells: [...cl].filter(k => b[k] >= 0), col: b, t0: performance.now() });
    S.board = b.map((v, k) => (cl.has(k) ? -1 : v));
    S[kind === 'free' ? 'freeUsed' : 'adUsed'] = true;
    S.over = false; S.newRec = false;
    dealNow(); persist(); hud(); sfx('clear', 2); req();
  }
  const hud = () => YB.app.onHud(S);

  /* ---------- drawing ---------- */
  function layout() {
    const w = cv.parentElement.clientWidth;
    if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    G.w = w; G.pad = Math.round(w * .035); G.cell = (w - 2 * G.pad) / 8; G.bx = G.pad; G.by = G.pad;
    G.ty = G.by + 8 * G.cell + G.pad * .6; G.th = Math.max(G.cell * 2.9, 110);
    if (document.documentElement.classList.contains('fs')) {
      /* plein écran : la zone des pièces prend la hauteur restante de l'écran */
      const top = cv.getBoundingClientRect().top + window.scrollY, vh = (window.visualViewport && window.visualViewport.height) || innerHeight;
      const room = vh - top - 22 - G.ty;
      G.th = Math.max(G.th, Math.min(room, G.cell * 7));
    }
    G.h = G.ty + G.th;
    G.sw = w / 3; G.tc = Math.min(G.cell * .55, G.sw * .82 / 5, G.th * .8 / 5);
    cv.style.height = G.h + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(G.h * dpr);
    draw();
  }
  const cell = (th, x, y, s, col, a) => { ctx.globalAlpha = a; th.cell(ctx, x, y, s, col); ctx.globalAlpha = 1; };
  const piece = (th, sh, col, x, y, s, a) => sh.cells.forEach(([yy, xx]) => cell(th, x + xx * s, y + yy * s, s, col, a));
  /* Empty cell: a thin outline only, so the painting behind stays visible. */
  function hole(x, y, s) {
    YB.rr(ctx, x + s * .06, y + s * .06, s * .88, s * .88, s * .14);
    ctx.fillStyle = 'rgba(20,15,18,.18)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 1; ctx.stroke();
  }
  function drawBoard(th, now) {
    const C = G.cell, dp = drag && drag.ok ? S.tray[drag.i] : null;
    const pv = dp ? R.put(S.board, YB.SH[dp.k], drag.r, drag.c, dp.c) : null, hl = pv ? new Set(pv.cleared) : null;
    for (let k = 0; k < 64; k++) {
      const x = G.bx + (k % 8) * C, y = G.by + Math.floor(k / 8) * C, v = S.board[k];
      if (hl && hl.has(k)) { ctx.fillStyle = 'rgba(245,166,35,.2)'; ctx.fillRect(x, y, C, C); }
      if (v >= 0) cell(th, x, y, C, th.cols[hl && hl.has(k) ? dp.c : v], 1); else hole(x, y, C);
    }
    if (pv) piece(th, YB.SH[dp.k], th.cols[dp.c], G.bx + drag.c * C, G.by + drag.r * C, C, .42);
    anims = anims.filter(a => now - a.t0 < 320);
    anims.forEach(a => {
      const e = (now - a.t0) / 320, s = C * (1 - e * .6);
      a.cells.forEach(k => { if (a.col[k] >= 0) cell(th, G.bx + (k % 8) * C + (C - s) / 2, G.by + Math.floor(k / 8) * C + (C - s) / 2, s, th.cols[a.col[k]], 1 - e); });
    });
  }
  function drawTray(th) {
    ctx.strokeStyle = 'rgba(239,227,200,.14)'; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(G.pad, G.ty - G.pad * .3); ctx.lineTo(G.w - G.pad, G.ty - G.pad * .3); ctx.stroke(); ctx.setLineDash([]);
    S.tray.forEach((p, i) => {
      if (!p || (drag && drag.i === i)) return;
      const sh = YB.SH[p.k], s = G.tc;
      piece(th, sh, th.cols[p.c], G.sw * i + (G.sw - sh.w * s) / 2, G.ty + (G.th - sh.h * s) / 2, s, R.spots(S.board, sh).length ? 1 : .3);
    });
    if (drag) { const p = S.tray[drag.i]; piece(th, YB.SH[p.k], th.cols[p.c], drag.px, drag.py, G.cell, drag.ok ? .95 : .75); }
  }
  function drawFloats(now) {
    floats = floats.filter(f => now - f.t0 < 900);
    floats.forEach(f => {
      const e = (now - f.t0) / 900, y = f.y - (reduce ? 0 : e * G.cell * .8);
      ctx.globalAlpha = 1 - e * e; ctx.font = `800 ${f.size}px 'Baloo 2',sans-serif`; ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = '#140f12'; ctx.strokeText(f.text, f.x, y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, y);
      ctx.globalAlpha = 1;
    });
  }
  /* Pencil draft of the place behind the grid: faint light lines only. */
  function drawPlace() {
    const img = YB.placeArt(YB.placeOf(S)), w = 8 * G.cell;
    if (!img) return;
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .3;
    ctx.drawImage(img, G.bx, G.by, w, w);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function draw() {
    if (!S || !G.w) return;
    const th = YB.theme(), now = performance.now();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = th.board; ctx.fillRect(0, 0, G.w, G.h);
    drawPlace();
    drawBoard(th, now); drawTray(th); drawFloats(now);
    if (anims.length || floats.length) req();
  }
  function req() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }

  /* ---------- input ---------- */
  const pos = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  function move(x, y) {
    const sh = YB.SH[S.tray[drag.i].k], C = G.cell;
    drag.px = x - sh.w * C / 2;
    drag.py = drag.touch ? y - sh.h * C - C * 1.1 : y - sh.h * C / 2; /* lift the piece above the finger */
    drag.r = Math.round((drag.py - G.by) / C); drag.c = Math.round((drag.px - G.bx) / C);
    drag.ok = R.fits(S.board, sh, drag.r, drag.c);
    req();
  }
  cv.addEventListener('pointerdown', e => {
    if (!S || S.over || YB.app.blocked()) return;
    audio();
    const { x, y } = pos(e);
    if (y < G.ty - G.pad) return;
    const i = Math.min(2, Math.floor(x / G.sw));
    if (!S.tray[i]) return;
    e.preventDefault(); cv.setPointerCapture(e.pointerId);
    drag = { i, touch: e.pointerType !== 'mouse' };
    move(x, y);
  });
  /* Mobile : le doigt posé sur une pièce la déplace ; ailleurs, il fait défiler la page. */
  cv.addEventListener('touchstart', e => {
    if (!S || S.over || YB.app.blocked() || e.touches.length !== 1) return;
    const b = cv.getBoundingClientRect(), t = e.touches[0], x = t.clientX - b.left, y = t.clientY - b.top;
    if (y >= G.ty - G.pad && S.tray[Math.min(2, Math.floor(x / G.sw))]) e.preventDefault();
  }, { passive: false });
  cv.addEventListener('pointermove', e => { if (drag) { const { x, y } = pos(e); move(x, y); } });
  cv.addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null; if (d.ok) commit(d.i, d.r, d.c); else req(); });
  cv.addEventListener('pointercancel', () => { drag = null; req(); });
  const ro = new ResizeObserver(layout); ro.observe(cv.parentElement);
  addEventListener('resize', layout); /* entrée / sortie du plein écran */

  /* ---------- sound: short balafon-like notes ---------- */
  function audio() { if (ac || !YB.load('sound', true)) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  function tone(f, at, d, v) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain(), s = ac.currentTime + at;
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 4.01; g2.gain.value = .25;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.start(s); o2.start(s); o.stop(s + d + .03); o2.stop(s + d + .03);
  }
  const BUZZ = { place: 8, clear: [15, 40, 25], win: [30, 50, 30, 50, 60], over: 80 };
  function sfx(k, n) {
    if (YB.load('vibe', true) && navigator.vibrate) { try { navigator.vibrate(BUZZ[k]); } catch (e) { /* not supported */ } }
    if (!ac || !YB.load('sound', true)) return;
    const sc = [523, 587, 659, 784, 880, 1047, 1175, 1319];
    try {
      if (k === 'place') tone(392, 0, .18, .12);
      else if (k === 'clear') for (let i = 0; i < Math.min(n + 2, 8); i++) tone(sc[i], i * .07, .3, .16);
      else if (k === 'win') sc.forEach((f, i) => tone(f, i * .06, .35, .14));
      else { tone(220, 0, .5, .14); tone(165, .18, .7, .12); }
    } catch (e) { /* audio is optional */ }
  }

  YB.game = { start, revive, layout, redraw: req, audio, state: () => S };
})();
