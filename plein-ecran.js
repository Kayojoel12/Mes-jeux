/* Plein écran commun aux jeux.
   - Sur téléphone/tablette, le premier toucher dans la zone de jeu passe en plein écran
     (les navigateurs exigent un geste de l'utilisateur).
   - Le bouton ⛶ en haut à droite entre ou sort du plein écran.
   - Sans l'API plein écran (iPhone), la page masque tout sauf le jeu (classe html.fs) ;
     « Ajouter à l'écran d'accueil » ouvre alors le jeu sans barre du navigateur.
   Utilisation : <script src="../plein-ecran.js" data-zone="#dev" defer></script> */
(function () {
  var d = document, de = d.documentElement;
  var me = d.currentScript;
  var zoneSel = (me && me.dataset.zone) || 'main';
  var api = !!(de.requestFullscreen || de.webkitRequestFullscreen);
  var touch = matchMedia('(pointer: coarse)').matches;
  var installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  var auto = touch && !installed;

  function isFs() { return !!(d.fullscreenElement || d.webkitFullscreenElement); }
  function refresh() {
    var on = de.classList.contains('fs');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '✕' : '⛶';
    btn.title = on ? 'Quitter le plein écran' : 'Plein écran';
    btn.setAttribute('aria-label', btn.title);
    /* les jeux recalculent leur taille sur « resize » */
    setTimeout(function () { dispatchEvent(new Event('resize')); }, 60);
    setTimeout(function () { dispatchEvent(new Event('resize')); }, 400);
  }
  function enter() {
    de.classList.add('fs');
    if (api && !isFs()) {
      try {
        var p = de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : de.webkitRequestFullscreen();
        if (p && p.then) p.then(lock, function () {});
      } catch (e) { /* refusé : le mode « page » reste actif */ }
    }
    setTimeout(function () { scrollTo(0, 0); }, 120); /* le jeu commence en haut de l'écran */
    refresh();
  }
  function lock() { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait').catch(function () {}); } catch (e) {} }
  function exit() {
    auto = false; /* l'utilisateur a choisi de sortir : on ne relance pas tout seul */
    de.classList.remove('fs');
    if (isFs()) { try { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch (e) {} }
    refresh();
  }

  var css = d.createElement('style');
  css.textContent =
    '.fs-btn{position:fixed;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:50;width:40px;height:40px;border-radius:12px;border:1px solid #ffffff40;background:#0009;color:#fff;font:700 20px/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
    '.fs-btn:focus-visible{outline:3px solid #ffc83a;outline-offset:2px}' +
    'html.fs,html.fs body{overscroll-behavior-y:none}';
  d.head.appendChild(css);

  var btn = d.createElement('button');
  btn.type = 'button';
  btn.className = 'fs-btn';
  btn.addEventListener('click', function () { de.classList.contains('fs') ? exit() : enter(); });
  d.body.appendChild(btn);

  /* sortie par le bouton « retour » ou le geste du téléphone */
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    d.addEventListener(ev, function () { if (!isFs() && de.classList.contains('fs') && api) { auto = false; de.classList.remove('fs'); refresh(); } });
  });

  /* premier toucher dans la zone de jeu sur mobile → plein écran */
  d.addEventListener('pointerdown', function (e) {
    if (!auto || de.classList.contains('fs') || e.pointerType === 'mouse') return;
    var z = e.target.closest && e.target.closest(zoneSel);
    if (z) { auto = false; enter(); }
  }, true);

  if (installed) de.classList.add('fs');
  refresh();
})();
