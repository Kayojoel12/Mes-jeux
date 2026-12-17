/* Local storage with an in-memory fallback, player profile, stats and day streak. */
(() => {
  const YB = window.YB;
  const mem = {};

  YB.load = (k, d = null) => {
    try {
      const v = localStorage.getItem('yb_' + k);
      if (v != null) return JSON.parse(v);
    } catch (e) { /* storage blocked: use memory */ }
    return k in mem ? mem[k] : d;
  };
  YB.save = (k, v) => {
    mem[k] = JSON.parse(JSON.stringify(v));
    try { localStorage.setItem('yb_' + k, JSON.stringify(v)); } catch (e) { /* memory only */ }
  };

  YB.dayKey = (d = new Date()) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return YB.dayKey(d); };

  const STATS0 = { total: 0, lines: 0, games: 0, maxCombo: 0, best: 0, streak: 0, lastDay: '',
    daily: 0, level: 0, theme: 'toghu', trophies: [], dayBest: 0, dayOf: '' };
  YB.stats = () => ({ ...STATS0, ...YB.load('stats', {}) });
  YB.setStats = patch => { const s = { ...YB.stats(), ...patch }; YB.save('stats', s); return s; };

  YB.markPlayed = () => {
    const s = YB.stats(), t = YB.dayKey();
    if (s.lastDay === t) return s;
    return YB.setStats({ lastDay: t, streak: s.lastDay === yesterday() ? s.streak + 1 : 1 });
  };
  YB.streak = () => { const s = YB.stats(); return s.lastDay === YB.dayKey() || s.lastDay === yesterday() ? s.streak : 0; };
  YB.todayBest = () => { const s = YB.stats(); return s.dayOf === YB.dayKey() ? s.dayBest : 0; };

  YB.profile = () => YB.load('profile', null);
  YB.setProfile = p => YB.save('profile', p);

  YB.hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h | 0; };
  /* Seeded generator; keeps its state in obj.rs so a saved game resumes the same sequence. */
  YB.makeRnd = obj => () => {
    let x = (obj.rs = (obj.rs + 0x6D2B79F5) | 0);
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
})();
