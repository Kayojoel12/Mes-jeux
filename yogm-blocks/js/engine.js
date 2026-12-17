/* Board rules: shapes, placement, line clears, fair dealing with progressive difficulty, adventure levels. */
(() => {
  const YB = window.YB;

  const RAW = ['#', '##', '#/#', '###', '#/#/#', '####', '#/#/#/#', '#####', '#/#/#/#/#', '##/##', '###/###/###',
    '##/##/##', '###/###', '#./##', '.#/##', '##/#.', '##/.#', '#../#../###', '..#/..#/###', '###/#../#..',
    '###/..#/..#', '###/.#.', '.#./###', '#./##/#.', '.#/##/.#', '##./.##', '.##/##.', '#./##/.#', '.#/##/#.',
    '#./#./##', '##/.#/.#'];
  const SH = RAW.map(s => {
    const rows = s.split('/'), cells = [];
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') cells.push([y, x]); }));
    return { cells, n: cells.length, h: rows.length, w: Math.max(...rows.map(r => r.length)) };
  });
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  YB.SH = SH;
  YB.PTS = [0, 10, 30, 60, 100, 150, 210];
  YB.LEVELS = 30;

  const fits = (b, sh, r, c) => sh.cells.every(([y, x]) => {
    const R = r + y, C = c + x;
    return R >= 0 && C >= 0 && R < 8 && C < 8 && b[R * 8 + C] < 0;
  });
  const spots = (b, sh) => {
    const out = [];
    for (let r = 0; r <= 8 - sh.h; r++) for (let c = 0; c <= 8 - sh.w; c++) if (fits(b, sh, r, c)) out.push([r, c]);
    return out;
  };
  /* Returns the board after placing the piece and clearing full rows/columns (input board untouched). */
  const put = (b, sh, r, c, col) => {
    const filled = b.slice();
    sh.cells.forEach(([y, x]) => { filled[(r + y) * 8 + c + x] = col; });
    const cl = new Set();
    let lines = 0;
    for (let i = 0; i < 8; i++) {
      let fr = true, fc = true;
      for (let j = 0; j < 8; j++) { if (filled[i * 8 + j] < 0) fr = false; if (filled[j * 8 + i] < 0) fc = false; }
      if (fr) { lines++; for (let j = 0; j < 8; j++) cl.add(i * 8 + j); }
      if (fc) { lines++; for (let j = 0; j < 8; j++) cl.add(j * 8 + i); }
    }
    return { filled, lines, cleared: [...cl], board: filled.map((v, k) => (cl.has(k) ? -1 : v)) };
  };
  /* True if the three pieces can all be placed in some order (greedy placement, preferring clears). */
  const solvable = (b, ks) => PERMS.some(p => {
    let bb = b;
    for (const i of p) {
      const sh = SH[ks[i]], sp = spots(bb, sh);
      if (!sp.length) return false;
      let best = null;
      for (const [r, c] of sp) {
        const res = put(bb, sh, r, c, 0);
        if (!best || res.lines > best.lines) best = res;
        if (best.lines) break;
      }
      bb = best.board;
    }
    return true;
  });

  /* Weights for small (1-2 cells), medium (3-4) and big (5+) pieces as the score climbs. */
  const TIERS = [[3, 3, 1], [2, 3, 2], [1, 3, 3], [1, 2, 4]];
  const tierOf = score => (score < 250 ? 0 : score < 800 ? 1 : score < 2000 ? 2 : 3);
  const pick = (rnd, tier) => {
    const w = TIERS[tier], ws = SH.map(s => w[s.n <= 2 ? 0 : s.n <= 4 ? 1 : 2]);
    let r = rnd() * ws.reduce((a, b) => a + b, 0);
    for (let i = 0; i < SH.length; i++) { r -= ws[i]; if (r < 0) return i; }
    return SH.length - 1;
  };
  const deal = (board, rnd, score, ncol) => {
    let ks = [0, 0, 0];
    for (let a = 0; a < 40; a++) {
      ks = [0, 1, 2].map(() => pick(rnd, a < 24 ? tierOf(score) : 0));
      if (a < 34 ? solvable(board, ks) : ks.some(k => spots(board, SH[k]).length)) break;
    }
    return ks.map(k => ({ k, c: Math.floor(rnd() * ncol) }));
  };

  const fullLineAt = (b, i) => {
    const r = Math.floor(i / 8), c = i % 8;
    let fr = true, fc = true;
    for (let j = 0; j < 8; j++) { if (b[r * 8 + j] < 0) fr = false; if (b[j * 8 + c] < 0) fc = false; }
    return fr || fc;
  };
  /* Adventure level k (1..30): a pre-filled cloth and a goal, the same for every player. */
  const level = k => {
    const rnd = YB.makeRnd({ rs: YB.hash('yogm-lvl-' + k) });
    const byScore = k % 3 === 0;
    const goal = byScore
      ? { type: 'score', target: 80 + k * 30, moves: 10 + Math.floor(k / 3) }
      : { type: 'lines', target: 2 + Math.ceil(k / 2), moves: 0 };
    if (!byScore) goal.moves = Math.max(goal.target * 2 + 2, goal.target * 3 + 4 - Math.floor(k / 6));
    const board = Array(64).fill(-1), n = Math.min(4 + Math.round(k * 1.1), 26);
    for (let placed = 0, guard = 0; placed < n && guard < 600; guard++) {
      const i = Math.floor(rnd() * 64);
      if (board[i] >= 0) continue;
      board[i] = Math.floor(rnd() * 7);
      if (fullLineAt(board, i)) { board[i] = -1; continue; }
      placed++;
    }
    return { goal, board, seed: YB.hash('yogm-play-' + k) };
  };

  YB.rules = { fits, spots, put, deal, level };
})();
