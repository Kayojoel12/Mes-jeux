/* Trophies: each test reads the saved stats, plus the last move's event when there is one. */
(() => {
  const YB = window.YB;
  YB.TROPHIES = [
    { id: 'line1', test: s => s.lines >= 1 },
    { id: 'double', test: (s, e) => !!e && e.lines >= 2 },
    { id: 'quad', test: (s, e) => !!e && e.lines >= 4 },
    { id: 'combo3', test: s => s.maxCombo >= 3 },
    { id: 'combo5', test: s => s.maxCombo >= 5 },
    { id: 's500', test: s => s.best >= 500 },
    { id: 's1000', test: s => s.best >= 1000 },
    { id: 's2500', test: s => s.best >= 2500 },
    { id: 'daily', test: s => s.daily >= 1 },
    { id: 'streak3', test: s => s.streak >= 3 },
    { id: 'streak7', test: s => s.streak >= 7 },
    { id: 'lvl5', test: s => s.level >= 5 },
    { id: 'lvl15', test: s => s.level >= 15 },
    { id: 'lvl30', test: s => s.level >= 30 }
  ];
  /** @returns {string[]} ids of trophies won right now */
  YB.checkTrophies = ev => {
    const s = YB.stats(), got = new Set(s.trophies);
    const won = YB.TROPHIES.filter(t => !got.has(t.id) && t.test(s, ev)).map(t => t.id);
    if (won.length) YB.setStats({ trophies: [...s.trophies, ...won] });
    return won;
  };
})();
