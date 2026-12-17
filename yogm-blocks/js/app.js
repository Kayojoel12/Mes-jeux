/* Screens and navigation: welcome (player name), menu, game dialogs, levels, trophies, cloths, leaderboard. */
(() => {
  const YB = window.YB;
  const $ = s => document.querySelector(s);
  const ov = $('#ov'), box = $('#box');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let screen = '', timer = 0, rkKind = 'daily';
  const toasts = [];
  let toastBusy = false;

  /* ---------- toasts ---------- */
  function nextToast() {
    if (toastBusy || !toasts.length) return;
    toastBusy = true;
    const t = $('#toast');
    t.textContent = toasts.shift(); t.classList.add('on');
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => { toastBusy = false; nextToast(); }, 300); }, 2600);
  }

  /* ---------- navigation ---------- */
  const RENDER = { home: renderHome, levels: renderLevels, trophies: renderTrophies, themes: renderThemes, ranks: renderRanks, carnet: renderCarnet };
  function show(id) {
    if (id !== 'play') hide();
    document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
    screen = id;
    if (RENDER[id]) RENDER[id]();
    if (id === 'play') YB.game.layout();
    window.scrollTo(0, 0);
  }
  function startMode(mode, opt) { show('play'); applyFrame(); YB.game.start(mode, opt); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const go = b.dataset.go;
    if (go === 'free' || go === 'daily') startMode(go);
    else show(go);
  });
  $('#toHome').addEventListener('click', () => { if (YB.profile()) show('home'); });
  const applyFrame = () => { $('#frame').style.background = YB.theme().frame; };

  /* ---------- header tools ---------- */
  function updateTools() {
    const snd = YB.load('sound', true);
    $('#lng').textContent = YB.t('other'); $('#lng').setAttribute('aria-label', YB.t('otherName'));
    $('#snd').textContent = YB.t('sound') + ' : ' + (snd ? YB.t('on') : YB.t('off'));
    $('#snd').setAttribute('aria-pressed', String(snd));
    const vib = YB.load('vibe', true);
    $('#vib').textContent = YB.t('vibe') + ' : ' + (vib ? YB.t('on') : YB.t('off'));
    $('#vib').setAttribute('aria-pressed', String(vib));
    $('#vib').hidden = !navigator.vibrate;
    $('#c').setAttribute('aria-label', YB.t('board'));
  }
  $('#lng').addEventListener('click', () => {
    YB.lang = YB.lang === 'fr' ? 'en' : 'fr'; YB.save('lang', YB.lang);
    YB.applyI18n(); updateTools(); renderCredits();
    if (RENDER[screen]) RENDER[screen]();
    const S = YB.game.state();
    if (screen === 'play' && S) { YB.app.onHud(S); if (S.over && ov.classList.contains('on')) showEnd(S); }
  });
  $('#vib').addEventListener('click', () => { YB.save('vibe', !YB.load('vibe', true)); updateTools(); });
  $('#snd').addEventListener('click', () => { const v = !YB.load('sound', true); YB.save('sound', v); if (v) YB.game.audio(); updateTools(); });

  /* ---------- welcome: player name ---------- */
  function showTaken(name, suggestion) {
    $('#werr').textContent = YB.t('taken', name);
    const b = el('button', 'alt', YB.t('takeIt', suggestion));
    b.type = 'button';
    b.addEventListener('click', () => { $('#wname').value = suggestion; claim(suggestion); });
    $('#wsug').replaceChildren(b);
  }
  async function claim(name) {
    const err = $('#werr'), btn = $('#wform [type=submit]');
    $('#wsug').replaceChildren();
    btn.disabled = true;
    err.textContent = YB.online.enabled ? YB.t('checking') : '';
    const r = await YB.online.claim(name);
    btn.disabled = false;
    if (r.ok) {
      YB.setProfile({ name: r.name, key: r.key, claimed: !r.offline });
      err.textContent = '';
      if (r.offline) YB.app.toast(YB.t('offlineName'));
      show('home');
    } else if (r.error) err.textContent = YB.t(r.error);
    else showTaken(name, r.suggestion);
  }
  $('#wform').addEventListener('submit', e => {
    e.preventDefault();
    const chk = YB.checkName($('#wname').value);
    $('#wname').setAttribute('aria-invalid', String(!chk.ok));
    if (!chk.ok) { $('#werr').textContent = YB.t(chk.err); $('#wsug').replaceChildren(); $('#wname').focus(); return; }
    claim(chk.name);
  });

  /* ---------- menu ---------- */
  function renderHome() {
    const p = YB.profile(), st = YB.stats(), td = YB.todayBest();
    if (!p) return;
    $('#hello').textContent = YB.t('hello', p.name);
    $('#streak').textContent = YB.t('streak', YB.streak());
    $('#total').textContent = YB.t('total', YB.fmt(st.total));
    $('#subFree').textContent = YB.t('freeSub', YB.fmt(st.best));
    $('#subDaily').textContent = YB.t('dailySub', td ? YB.fmt(td) : 0);
    $('#subAdv').textContent = YB.t('advSub', Math.min(st.level + 1, YB.LEVELS), YB.LEVELS);
    $('#subRanks').textContent = YB.t('rkDaily');
    $('#subTro').textContent = YB.t('trophSub', st.trophies.length, YB.TROPHIES.length);
    $('#subTh').textContent = YB.t('th_' + YB.theme().id);
    $('#subCarnet').textContent = YB.t('carnetSub', Math.floor(st.level / 3), YB.PLACES.length);
  }

  /* ---------- game hooks ---------- */
  YB.app = {
    blocked: () => ov.classList.contains('on'),
    toast: msg => { toasts.push(msg); nextToast(); },
    onEnd: S => showEnd(S),
    onHud(S) {
      const daily = S.mode === 'daily', adv = S.mode === 'adv';
      $('#modeName').textContent = adv ? YB.t('level', S.level) : YB.t(S.mode);
      $('#sc').textContent = YB.fmt(S.score);
      $('#bestWrap').hidden = adv;
      $('#bestl').textContent = daily ? YB.t('bestDay') : YB.t('best');
      $('#bs').textContent = YB.fmt(daily ? YB.todayBest() : YB.stats().best);
      const g = $('#goal'), m = $('#moves'), c = $('#combo');
      g.hidden = m.hidden = !adv;
      if (adv) {
        const go = S.goal;
        g.textContent = go.type === 'lines' ? YB.t('goalLines', Math.min(S.lines, go.target), go.target)
          : YB.t('goalScore', YB.fmt(Math.min(S.score, go.target)), YB.fmt(go.target));
        m.textContent = YB.t('movesLeft', Math.max(0, go.moves - S.moves));
      }
      const pt = YB.placeText(YB.placeOf(S));
      $('#place').textContent = pt[0]; $('#place').title = pt[2];
      c.hidden = S.combo < 2;
      c.textContent = YB.t('combo') + ' x' + S.combo;
    }
  };

  /* ---------- end-of-game dialog ---------- */
  function shareInfo(S) {
    const p = YB.profile(), name = p ? p.name : '', scoreText = YB.fmt(S.score);
    const where = S.mode === 'daily' ? YB.t('inDaily', S.day.split('-').reverse().join('/')) : S.mode === 'adv' ? YB.t('inAdv', S.level) : YB.t('inFree');
    return { name, scoreText, modeLabel: S.mode === 'adv' ? YB.t('level', S.level) : YB.t(S.mode),
      challenge: YB.t('challenge'), url: (YB.config || {}).siteUrl || '', text: YB.t('shareTxt', name, scoreText, where) };
  }
  function endActions(S) {
    if (S.mode === 'adv') {
      const a = [];
      if (S.won && S.level < YB.LEVELS) a.push(['pri', 'next', 'next']);
      if (!S.won) a.push(['pri', 'retry', 'retry']);
      return [...a, ['sec', 'share', 'share'], ['sec', 'levels', 'levels']];
    }
    const rev = !S.freeUsed ? ['pri', 'free', 'revFree'] : !S.adUsed ? ['alt', 'ad', 'revAd'] : null;
    return [...(rev ? [rev] : []), ['sec', 'share', 'share'], [rev ? 'sec' : 'pri', 'again', 'replay']];
  }
  function showEnd(S) {
    const kids = [el('h2', '', S.won ? YB.t('win') : S.outMoves ? YB.t('outMoves') : YB.t('over')), el('div', 'big', YB.fmt(S.score))];
    if (S.mode !== 'adv') {
      const best = S.mode === 'daily' ? YB.todayBest() : YB.stats().best;
      kids.push(el('p', 'muted', S.newRec ? YB.t('newrec') : (S.mode === 'daily' ? YB.t('bestDay') : YB.t('best')) + ' : ' + YB.fmt(best)));
    }
    if (S.won) { const sr = el('div', 'starrow', '★'.repeat(S.stars) + '☆'.repeat(3 - S.stars)); sr.setAttribute('aria-label', YB.t('stars', S.stars)); kids.push(sr); }
    if (S.won || S.mode === 'daily') {
      const pt = YB.placeText(YB.placeOf(S)), f = el('p', 'fact');
      f.append(el('b', '', YB.t('didYouKnow') + ' ' + pt[0]), document.createTextNode(pt[2]));
      kids.push(f);
    }
    endActions(S).forEach(([cls, a, k]) => { const b = el('button', cls, YB.t(k)); b.type = 'button'; b.dataset.a = a; kids.push(b); });
    const msg = el('p', 'muted small', ''); msg.id = 'msg'; msg.setAttribute('aria-live', 'polite'); kids.push(msg);
    box.replaceChildren(...kids);
    ov.classList.add('on');
    box.querySelector('button').focus();
    YB.prepareCard(shareInfo(S));
  }
  function hide() { clearInterval(timer); ov.classList.remove('on'); }
  function countdown(n, tick, done) {
    let k = n; tick(k);
    timer = setInterval(() => { k--; if (k <= 0) { clearInterval(timer); done(); } else tick(k); }, 1000);
  }
  function showInter(go) {
    const sk = el('button', 'pri', ''); sk.type = 'button'; sk.disabled = true;
    sk.addEventListener('click', () => { hide(); go(); });
    box.replaceChildren(el('h2', '', YB.t('interT')), el('p', 'muted', YB.t('interB')), el('div', 'fake', YB.t('fake')), sk);
    ov.classList.add('on');
    countdown(3, k => { sk.textContent = YB.t('wait') + ' ' + k; }, () => { sk.disabled = false; sk.textContent = YB.t('skip'); sk.focus(); });
  }
  function showReward(go) {
    const rw = el('p', 'muted', '');
    box.replaceChildren(el('h2', '', YB.t('rewT')), el('div', 'fake', YB.t('fake')), rw);
    countdown(3, k => { rw.textContent = YB.t('rewB') + ' ' + k + '…'; }, go);
  }
  function again(mode) {
    const n = YB.load('adcount', 0) + 1;
    YB.save('adcount', n);
    const go = () => YB.game.start(mode, { force: true });
    if (n % 3 === 0) showInter(go); else go();
  }
  async function doShare(S) {
    const info = shareInfo(S), r = await YB.shareScore(info), m = $('#msg');
    if (m) m.textContent = r === 'shared' ? YB.t('shared') : r === 'copied' ? YB.t('copied') : r === 'manual' ? info.text : '';
  }
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const S = YB.game.state(), a = b.dataset.a;
    if (a === 'free') { hide(); YB.game.revive('free'); }
    else if (a === 'ad') showReward(() => { hide(); YB.game.revive('ad'); });
    else if (a === 'share') doShare(S);
    else if (a === 'again') { hide(); again(S.mode); }
    else if (a === 'retry') { hide(); YB.game.start('adv', { level: S.level, force: true }); }
    else if (a === 'next') { hide(); YB.game.start('adv', { level: S.level + 1, force: true }); }
    else if (a === 'levels') show('levels');
  });

  /* ---------- adventure levels ---------- */
  function levelButton(k, done, stars) {
    const b = el('button', 'lv' + (k <= done ? ' done' : k === done + 1 ? ' cur' : ''));
    const n = stars[k] || 0;
    b.append(el('span', '', String(k)), el('small', '', k <= done ? '★'.repeat(n) + '☆'.repeat(3 - n) : ''));
    b.type = 'button'; b.disabled = k > done + 1;
    b.setAttribute('aria-label', YB.t('level', k) + (k <= done ? ', ' + YB.t('stars', n) : ''));
    b.addEventListener('click', () => startMode('adv', { level: k }));
    return b;
  }
  /* Levels grouped by place: 3 per place. */
  function renderLevels() {
    const st = YB.stats(), done = st.level, stars = st.stars || {};
    $('#lvgrid').replaceChildren(...YB.PLACES.map((p, i) => {
      const [name, region] = YB.placeText(i), g = el('div', 'lvgroup'), row = el('div', 'lvrow');
      [1, 2, 3].forEach(j => row.append(levelButton(i * 3 + j, done, stars)));
      g.append(el('h3', '', name), el('p', '', region), row);
      return g;
    }));
  }

  /* ---------- travel book: one stamp per place ---------- */
  const STAMP_COLS = ['#b3172c', '#1c2757', '#0f7c72', '#8a3c00', '#6b2a8a'];
  function drawStamp(cv, i, open) {
    const ctx = cv.getContext('2d'), S2 = 320, col = open ? STAMP_COLS[i % STAMP_COLS.length] : '#8a7d76';
    cv.width = cv.height = S2;
    ctx.clearRect(0, 0, S2, S2);
    ctx.save(); ctx.translate(S2 / 2, S2 / 2); ctx.rotate(open ? ((i % 3) - 1) * .08 : 0); ctx.translate(-S2 / 2, -S2 / 2);
    ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.setLineDash(open ? [] : [14, 10]);
    ctx.beginPath(); ctx.arc(160, 160, 150, 0, 7); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(160, 160, 132, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (open) {
      YB.placeArtAsync(i).then(img => {
        if (!img) return;
        ctx.save(); ctx.translate(S2 / 2, S2 / 2); ctx.rotate(((i % 3) - 1) * .08); ctx.translate(-S2 / 2, -S2 / 2);
        ctx.beginPath(); ctx.arc(160, 160, 126, 0, 7); ctx.clip();
        ctx.drawImage(img, 34, 34, 252, 252);
        ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = col; ctx.fillRect(34, 34, 252, 252); /* ink in the stamp colour */
        ctx.restore();
      });
    } else { ctx.fillStyle = col; ctx.font = "800 120px 'Baloo 2',sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 160, 168); }
    ctx.restore();
  }
  function renderCarnet() {
    const done = YB.stats().level;
    $('#stamps').replaceChildren(...YB.PLACES.map((p, i) => {
      const open = done >= (i + 1) * 3, [name, region, fact] = YB.placeText(i), card = el('div', 'stamp' + (open ? '' : ' off')), cv = el('canvas');
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', name);
      drawStamp(cv, i, open);
      card.append(cv, el('b', '', open ? name : YB.t('stampLocked', i * 3 + 1, i * 3 + 3)), el('span', '', open ? region : ''));
      if (open) card.title = fact;
      return card;
    }));
  }

  /* ---------- trophies ---------- */
  const stitchIcon = color => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('viewBox', '0 0 44 44'); svg.setAttribute('aria-hidden', 'true'); svg.style.color = color;
    use.setAttribute('href', '#stitch'); svg.appendChild(use);
    return svg;
  };
  function renderTrophies() {
    const got = new Set(YB.stats().trophies), cols = ['#d7263d', '#f5a623', '#17a398', '#4a67e0', '#c02a78'];
    $('#trlist').replaceChildren(...YB.TROPHIES.map((tr, i) => {
      const [name, desc] = YB.trophyText(tr.id), li = el('li', got.has(tr.id) ? '' : 'off'), d = el('div');
      d.append(el('b', '', name), el('span', '', desc));
      li.append(stitchIcon(got.has(tr.id) ? cols[i % cols.length] : '#8a7d76'), d);
      return li;
    }));
  }

  /* ---------- cloths ---------- */
  function preview(th) {
    const cv = el('canvas'), ctx = cv.getContext('2d'), s = 48;
    cv.width = cv.height = 96;
    ctx.fillStyle = th.board; ctx.fillRect(0, 0, 96, 96);
    [[0, 0, 0], [s, 0, 1], [0, s, 3], [s, s, 6]].forEach(([x, y, c]) => th.cell(ctx, x, y, s, th.cols[c]));
    return cv;
  }
  function renderThemes() {
    const st = YB.stats();
    $('#thlist').replaceChildren(...YB.THEMES.map(th => {
      const card = el('div', 'th'), info = el('div'), open = st.total >= th.unlock, on = st.theme === th.id;
      info.append(el('b', '', YB.t('th_' + th.id)), el('p', '', YB.t('thd_' + th.id)));
      if (!open) info.append(el('span', 'lock', YB.t('thLock', YB.fmt(th.unlock))));
      else {
        const b = el('button', on ? 'sec' : 'pri', on ? YB.t('thOn') : YB.t('thUse'));
        b.type = 'button'; b.disabled = on;
        b.addEventListener('click', () => { YB.setStats({ theme: th.id }); applyFrame(); renderThemes(); });
        info.append(b);
      }
      card.append(preview(th), info);
      return card;
    }));
  }

  /* ---------- leaderboard ---------- */
  function rows(list, kind) {
    const me = YB.online.uid(), ol = el('ol');
    list.forEach((r, i) => {
      const li = el('li', r.uid && r.uid === me ? 'me' : '');
      li.append(el('span', 'n', String(i + 1)), el('span', 'nm', r.name + (r.uid && r.uid === me ? ' (' + YB.t('you') + ')' : '')),
        el('span', 's', YB.fmt(kind === 'daily' ? r.dayBest : r.best)));
      ol.append(li);
    });
    return ol;
  }
  async function renderRanks() {
    $('#rkDaily').setAttribute('aria-pressed', String(rkKind === 'daily'));
    $('#rkAll').setAttribute('aria-pressed', String(rkKind === 'all'));
    const box2 = $('#rklist'), kind = rkKind;
    box2.replaceChildren(el('p', '', YB.t('rkLoad')));
    let list;
    try { list = await YB.online.top(kind); } catch (e) { console.error('[ranks]', e); box2.replaceChildren(el('p', '', YB.t('rkErr'))); return; }
    if (kind !== rkKind) return;
    if (list === null) {
      const p = YB.profile(), st = YB.stats();
      box2.replaceChildren(el('p', '', YB.t('rkOff')), rows([{ uid: '', name: p ? p.name : '', best: st.best, dayBest: YB.todayBest() }], kind));
      return;
    }
    box2.replaceChildren(list.length ? rows(list, kind) : el('p', '', YB.t('rkEmpty')));
  }
  $('#rkDaily').addEventListener('click', () => { rkKind = 'daily'; renderRanks(); });
  $('#rkAll').addEventListener('click', () => { rkKind = 'all'; renderRanks(); });

  /* Photo credits required by the licences of the background photos. */
  function link(href, text) { const a = el('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function renderCredits() {
    $('#credits').replaceChildren(...YB.PLACES.map((p, i) => {
      const c = p.credit, li = el('li');
      li.append(el('b', '', YB.placeText(i)[0] + ' : '), link(c.page, 'photo'),
        document.createTextNode(' — ' + c.author + ', '), c.licUrl ? link(c.licUrl, c.licence) : document.createTextNode(c.licence));
      return li;
    }));
  }

  /* ---------- start ---------- */
  async function boot() {
    YB.applyI18n(); updateTools(); applyFrame(); renderCredits();
    const p = YB.profile();
    if (!p) { show('welcome'); return; }
    show('home');
    if (!YB.online.enabled || p.claimed) return;
    const r = await YB.online.claim(p.name); /* name chosen offline: reserve it now that the game is online */
    if (r.ok && !r.offline) YB.setProfile({ ...p, key: r.key, claimed: true });
    else if (r.suggestion) { show('welcome'); $('#wname').value = p.name; showTaken(p.name, r.suggestion); }
  }
  if (document.fonts) document.fonts.ready.then(() => YB.game.redraw());
  boot();
})();
