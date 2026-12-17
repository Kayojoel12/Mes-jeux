/* Score card image + native share sheet (WhatsApp, TikTok, Facebook...), with a copy fallback. */
(() => {
  const YB = window.YB;
  let card = null; /* {key, file} prepared before the click so the share sheet opens instantly */

  const drawCard = info => {
    const W = 1080, H = 1350, cv = document.createElement('canvas'), ctx = cv.getContext('2d'), th = YB.theme();
    cv.width = W; cv.height = H;
    ctx.fillStyle = th.board; ctx.fillRect(0, 0, W, H);
    const s = 90;
    for (let i = 0; i < 12; i++) {
      th.cell(ctx, i * s, 0, s, th.cols[i % 7]);
      th.cell(ctx, i * s, H - s, s, th.cols[(i + 3) % 7]);
    }
    ctx.textAlign = 'center'; ctx.fillStyle = '#efe3c8';
    ctx.font = "800 84px 'Baloo 2',sans-serif"; ctx.fillText("Yog'm Blocks", W / 2, 250);
    ctx.font = "700 46px Nunito,sans-serif"; ctx.fillStyle = '#f5a623'; ctx.fillText(info.modeLabel, W / 2, 330);
    ctx.fillStyle = '#ffffff'; ctx.font = "800 110px 'Baloo 2',sans-serif";
    ctx.fillText(info.name, W / 2, 560, W - 120);
    ctx.font = "800 260px 'Baloo 2',sans-serif"; ctx.fillStyle = '#f5a623'; ctx.fillText(info.scoreText, W / 2, 850, W - 120);
    ctx.font = "700 54px Nunito,sans-serif"; ctx.fillStyle = '#efe3c8'; ctx.fillText(info.challenge, W / 2, 1000, W - 120);
    if (info.url) { ctx.font = "700 40px Nunito,sans-serif"; ctx.fillStyle = 'rgba(239,227,200,.75)'; ctx.fillText(info.url, W / 2, 1110, W - 120); }
    return new Promise(ok => cv.toBlob(b => ok(b), 'image/png'));
  };

  /** Build the image while the game-over box is on screen. */
  YB.prepareCard = async info => {
    const key = info.name + '|' + info.scoreText + '|' + info.modeLabel;
    card = { key, file: null };
    try {
      const blob = await drawCard(info);
      if (card.key === key && blob) card.file = new File([blob], 'yogm-blocks-score.png', { type: 'image/png' });
    } catch (e) { console.error('[share] card failed', e); }
  };

  /** @returns {Promise<'shared'|'cancel'|'copied'|'manual'>} */
  YB.shareScore = async info => {
    const url = (YB.config || {}).siteUrl || '';
    const text = info.text + (url ? ' ' + url : '');
    if (navigator.share) {
      const data = { title: "Yog'm Blocks", text: info.text };
      if (url) data.url = url;
      const f = card && card.file;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) data.files = [f];
      try { await navigator.share(data); return 'shared'; } catch (e) {
        if (e && e.name === 'AbortError') return 'cancel';
      }
    }
    try { await navigator.clipboard.writeText(text); return 'copied'; } catch (e) { return 'manual'; }
  };
})();
