/* Cloth themes: board colour, frame stitching, piece palette and how one cell is drawn. */
(() => {
  const YB = window.YB;

  const rr = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  const light = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 170; };
  const shade = (ctx, x, y, s) => {
    const g = ctx.createLinearGradient(x, y, x, y + s);
    g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
    ctx.fillStyle = g; ctx.fill();
  };
  const base = (ctx, x, y, s, col) => { const m = s * .06; rr(ctx, x + m, y + m, s - 2 * m, s - 2 * m, s * .16); ctx.fillStyle = col; ctx.fill(); shade(ctx, x, y, s); };

  /* Toghu: embroidered patch with a stitched diamond. */
  const stitch = (ctx, x, y, s, col) => {
    base(ctx, x, y, s, col);
    const th = light(col) ? 'rgba(20,15,18,.6)' : 'rgba(255,248,235,.85)', cx = x + s / 2, cy = y + s / 2, d = s * .27;
    ctx.setLineDash([s * .07, s * .05]); ctx.lineWidth = Math.max(1, s * .045); ctx.strokeStyle = th;
    ctx.beginPath(); ctx.moveTo(cx, cy - d); ctx.lineTo(cx + d, cy); ctx.lineTo(cx, cy + d); ctx.lineTo(cx - d, cy); ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = th; ctx.beginPath(); ctx.arc(cx, cy, s * .05, 0, 7); ctx.fill();
  };
  /* Ndop: resist-dyed square with a ring and four dots. */
  const ndop = (ctx, x, y, s, col) => {
    base(ctx, x, y, s, col);
    const th = light(col) ? 'rgba(22,32,107,.75)' : 'rgba(240,244,255,.85)', cx = x + s / 2, cy = y + s / 2;
    ctx.strokeStyle = th; ctx.lineWidth = Math.max(1, s * .06);
    ctx.beginPath(); ctx.arc(cx, cy, s * .2, 0, 7); ctx.stroke();
    ctx.fillStyle = th;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(cx + a * s * .28, cy + b * s * .28, s * .045, 0, 7); ctx.fill(); });
  };
  /* Beads: four glass beads sewn on a dark ground. */
  const bead = (ctx, x, y, s, col) => {
    const m = s * .06; rr(ctx, x + m, y + m, s - 2 * m, s - 2 * m, s * .12); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
    const r = s * .19;
    [[.3, .3], [.7, .3], [.3, .7], [.7, .7]].forEach(([a, b]) => {
      const bx = x + a * s, by = y + b * s, g = ctx.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r);
      g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.25, col); g.addColorStop(1, col);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.stroke();
    });
  };

  YB.THEMES = [
    { id: 'toghu', unlock: 0, board: '#140f12', cell: stitch,
      frame: 'repeating-linear-gradient(135deg,#d7263d 0 7px,#f5a623 7px 14px,#140f12 14px 18px,#17a398 18px 25px,#140f12 25px 29px)',
      cols: ['#d7263d', '#f5a623', '#ff7a1a', '#17a398', '#4a67e0', '#c02a78', '#efe3c8'] },
    { id: 'ndop', unlock: 1500, board: '#121a3a', cell: ndop,
      frame: 'repeating-linear-gradient(90deg,#e9ecf7 0 6px,#1c2757 6px 12px,#4a67e0 12px 18px,#1c2757 18px 24px)',
      cols: ['#2b3f9e', '#4a67e0', '#7f9cf5', '#e9ecf7', '#5fa8d3', '#b8c4ff', '#8a5cd6'] },
    { id: 'perles', unlock: 5000, board: '#2a0e12', cell: bead,
      frame: 'repeating-linear-gradient(135deg,#f5a623 0 6px,#2a0e12 6px 9px,#17a398 9px 15px,#2a0e12 15px 18px,#d7263d 18px 24px,#2a0e12 24px 27px)',
      cols: ['#e03a4e', '#f5b22e', '#1fb5a6', '#efe3c8', '#4a67e0', '#9b4fd1', '#ff8a3d'] }
  ];
  YB.theme = () => YB.THEMES.find(t => t.id === YB.stats().theme) || YB.THEMES[0];
  YB.rr = rr;
})();
