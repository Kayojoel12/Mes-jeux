/* French / English texts. Static texts use data-t="key" in the HTML; dynamic ones call YB.t(key). */
(() => {
  const YB = window.YB;
  const fr = {
    tag: 'Le puzzle de blocs aux motifs du Cameroun', other: 'EN', otherName: 'English',
    sound: 'Son', on: 'oui', off: 'non', menu: 'Menu',
    wTitle: 'Bienvenue !', wLead: 'Choisis ton nom de joueur. Tes amis le verront dans les classements et sur tes scores partagés.',
    wLabel: 'Ton nom de joueur', wGo: 'Jouer', wRules: 'Les règles du nom',
    r1: 'De 1 à 16 caractères : lettres, chiffres, espace, tiret, point, apostrophe.',
    r2: 'Au moins une lettre ou un chiffre.',
    r3: 'Chaque nom est unique. S\'il est déjà pris, on ajoute un chiffre : Ange devient Ange2.',
    r4: 'Majuscules, accents et tirets ne comptent pas : « Ange », « ange » et « Angé » sont le même nom.',
    r5: 'Pas d\'insultes.',
    nEmpty: 'Écris au moins une lettre ou un chiffre.', nLong: '16 caractères au maximum.',
    nChars: 'Seulement lettres, chiffres, espace, tiret, point ou apostrophe.', nAlnum: 'Il faut au moins une lettre ou un chiffre.',
    nRude: 'Ce nom n\'est pas accepté.', netErr: 'Connexion impossible. Vérifie ton réseau et réessaie.',
    taken: n => `« ${n} » est déjà pris.`, takeIt: n => `Prendre « ${n} »`, checking: 'Vérification du nom…',
    offlineName: 'Mode hors ligne : ton nom est gardé sur ce téléphone.',
    hello: n => `Salut, ${n} !`, streak: n => n > 1 ? `Série : ${n} jours` : n === 1 ? 'Série : 1 jour' : 'Joue aujourd\'hui pour lancer ta série',
    total: n => `${n} points cumulés`,
    free: 'Partie libre', daily: 'Défi du jour', adv: 'Aventure', ranks: 'Classement', trophies: 'Trophées', themes: 'Tissus',
    freeSub: n => `Record : ${n}`, dailySub: n => n ? `Ton record du jour : ${n}` : 'Le même départ pour tout le monde',
    advSub: (n, m) => `Niveau ${n} / ${m}`, trophSub: (n, m) => `${n} / ${m} gagnés`,
    score: 'Score', best: 'Record', bestDay: 'Record du jour', board: 'Grille de jeu 8 par 8',
    how: 'Glisse les pièces sur la grille. Remplis une ligne ou une colonne pour la faire disparaître.',
    combo: 'Combo', goalLines: (a, b) => `Lignes ${a} / ${b}`, goalScore: (a, b) => `Points ${a} / ${b}`, movesLeft: n => `Coups restants : ${n}`,
    level: n => `Niveau ${n}`, over: 'Plus de place !', outMoves: 'Plus de coups !', newrec: 'Nouveau record !', win: 'Niveau réussi !',
    revFree: 'Seconde chance gratuite', revAd: 'Regarder une pub pour continuer', replay: 'Rejouer', retry: 'Réessayer',
    next: 'Niveau suivant', levels: 'Niveaux', share: 'Partager mon score',
    copied: 'Texte copié ! Colle-le sur WhatsApp, TikTok ou Facebook.', shared: 'Merci d\'avoir partagé !',
    shareTxt: (n, s, m) => `${n} a fait ${s} points ${m} sur Yog'm Blocks ! Tu fais mieux ?`,
    inFree: 'en partie libre', inDaily: d => `au Défi du jour (${d})`, inAdv: l => `au niveau ${l} de l'Aventure`,
    challenge: 'Tu fais mieux ?',
    adslot: 'Espace bannière publicitaire (démo) — jamais sur la zone de jeu',
    interT: 'Petite pause pub', interB: 'Une pub courte toutes les 3 parties, jamais pendant le jeu.', fake: 'Emplacement de pub (démo)',
    skip: 'Passer', wait: 'Passer dans', rewT: 'Pub récompensée', rewB: 'Merci ! Ta partie reprend dans',
    rkDaily: 'Défi du jour', rkAll: 'Record général', rkOff: 'Le classement s\'affichera quand le jeu sera en ligne. Voici tes scores :',
    rkEmpty: 'Personne n\'a encore joué aujourd\'hui. Sois le premier !', rkLoad: 'Chargement…', rkErr: 'Classement indisponible pour le moment.',
    you: 'toi', thUse: 'Utiliser', thOn: 'Utilisé', thLock: n => `Débloqué à ${n} points cumulés`,
    th_toghu: 'Toghu brodé', th_ndop: 'Ndop indigo', th_perles: 'Perles',
    thd_toghu: 'Velours noir et broderies vives des grandes tenues de fête.',
    thd_ndop: 'L\'indigo et les motifs blancs du tissu de l\'Ouest.',
    thd_perles: 'Les perles cousues des trônes et masques des Grassfields.',
    trophyWon: n => `Trophée gagné : ${n}`, themeWon: n => `Nouveau tissu débloqué : ${n}`,
    whyT: 'Un jeu qui respecte ses joueurs',
    p1t: 'Zéro pub pendant que tu joues', p1b: 'Les pubs n\'arrivent qu\'entre deux parties, et on peut les passer.',
    p2t: 'Des pièces équitables', p2b: 'Chaque tirage peut être posé sur la grille au moment où il arrive. Les pièces grandissent avec ton score.',
    p3t: 'Une seconde chance offerte', p3b: 'Une fois par partie, sans pub, même hors connexion.',
    p4t: 'Habillé de tissus du Cameroun', p4b: 'Toghu brodé, ndop indigo et perles : trois tissus à débloquer en jouant.',
    note: 'Prototype — les pubs affichées sont des emplacements de démonstration.',
    vibe: 'Vibreur', carnet: 'Carnet de voyage', carnetSub: (n, m) => `${n} / ${m} tampons`,
    carnetLead: 'Réussis les 3 niveaux d\'un lieu pour gagner son tampon.',
    stampLocked: (a, b) => `Niveaux ${a} à ${b}`, stampWon: n => `Nouveau tampon : ${n}`, didYouKnow: 'Le savais-tu ?',
    stars: n => `${n} étoile${n > 1 ? 's' : ''} sur 3`, whySum: 'Pourquoi Yog\'m Blocks ?',
    credT: 'Crédits photos', credLead: 'Les fonds sont des photos de Wikimedia Commons redessinées au crayon pour le jeu. Ces croquis sont partagées sous la même licence que la photo d\'origine.'
  };
  const PL = {
    mont: ['Mont Cameroun', 'Buea, Sud-Ouest', 'Volcan toujours actif, c\'est le plus haut sommet d\'Afrique de l\'Ouest et centrale, à environ 4 000 m. Chaque année, la Course de l\'espoir monte jusqu\'en haut.'],
    lobe: ['Chutes de la Lobé', 'Kribi, Sud', 'L\'une des rares chutes d\'eau au monde qui se jettent directement dans la mer.'],
    bandjoun: ['Chefferie de Bandjoun', 'Ouest', 'Sa grande case au toit de paille conique repose sur des piliers sculptés : un trésor de l\'art bamiléké.'],
    foumban: ['Palais royal de Foumban', 'Ouest', 'Siège du royaume bamoun. Le roi Njoya y a inventé une écriture, et le palais abrite un musée.'],
    reunif: ['Monument de la Réunification', 'Yaoundé, Centre', 'Sa rampe en spirale rappelle la réunification de 1961.'],
    rhumsiki: ['Pic de Rhumsiki', 'Monts Mandara, Extrême-Nord', 'Une aiguille de roche volcanique au milieu d\'un paysage lunaire.'],
    waza: ['Parc national de Waza', 'Extrême-Nord', 'Savane où vivent girafes, éléphants et lions.'],
    dja: ['Réserve du Dja', 'Est et Sud', 'Forêt tropicale inscrite au patrimoine mondial de l\'UNESCO depuis 1987.'],
    wouri: ['Pont sur le Wouri', 'Douala, Littoral', 'Long de près de 2 km, il relie Douala à Bonabéri depuis 1955.'],
    reybouba: ['Lamidat de Rey Bouba', 'Nord', 'Le palais du lamido, entouré de hauts murs de terre.']
  };
  const PLE = {
    mont: ['Mount Cameroon', 'Buea, South-West', 'Still an active volcano, it is the highest peak in West and Central Africa, at about 4,000 m. Every year the Race of Hope climbs to the top.'],
    lobe: ['Lobé Falls', 'Kribi, South', 'One of the few waterfalls in the world that fall straight into the sea.'],
    bandjoun: ['Bandjoun Chiefdom', 'West', 'Its great hut with a conical thatched roof stands on carved pillars: a treasure of Bamileke art.'],
    foumban: ['Foumban Royal Palace', 'West', 'Seat of the Bamum kingdom. King Njoya invented a writing system there, and the palace houses a museum.'],
    reunif: ['Reunification Monument', 'Yaoundé, Centre', 'Its spiral ramp recalls the reunification of 1961.'],
    rhumsiki: ['Rhumsiki Peak', 'Mandara Mountains, Far North', 'A needle of volcanic rock in a moon-like landscape.'],
    waza: ['Waza National Park', 'Far North', 'Savanna home to giraffes, elephants and lions.'],
    dja: ['Dja Reserve', 'East and South', 'Rainforest listed as a UNESCO World Heritage Site since 1987.'],
    wouri: ['Wouri Bridge', 'Douala, Littoral', 'Almost 2 km long, it has linked Douala and Bonabéri since 1955.'],
    reybouba: ['Rey Bouba Lamidate', 'North', 'The lamido\'s palace, behind tall earthen walls.']
  };
  const T = {
    line1: ['Premier fil', 'Efface ta première ligne'], double: ['Double couture', 'Efface 2 lignes d\'un coup'],
    quad: ['Grand pagne', 'Efface 4 lignes d\'un coup'], combo3: ['En rythme', 'Atteins un combo x3'],
    combo5: ['Balafon en feu', 'Atteins un combo x5'], s500: ['Apprenti tisserand', '500 points en une partie'],
    s1000: ['Tisserand', '1 000 points en une partie'], s2500: ['Maître tisserand', '2 500 points en une partie'],
    daily: ['Au rendez-vous', 'Joue un Défi du jour'], streak3: ['Fidèle', '3 jours de suite'],
    streak7: ['Inarrêtable', '7 jours de suite'], lvl5: ['Voyageur', 'Réussis le niveau 5'],
    lvl15: ['Explorateur', 'Réussis le niveau 15'], lvl30: ['Légende', 'Réussis les 30 niveaux']
  };
  const en = {
    tag: 'The block puzzle dressed in Cameroonian patterns', other: 'FR', otherName: 'Français',
    sound: 'Sound', on: 'on', off: 'off', menu: 'Menu',
    wTitle: 'Welcome!', wLead: 'Pick your player name. Friends will see it on leaderboards and on the scores you share.',
    wLabel: 'Your player name', wGo: 'Play', wRules: 'Name rules',
    r1: '1 to 16 characters: letters, digits, space, dash, dot, apostrophe.',
    r2: 'At least one letter or digit.',
    r3: 'Every name is unique. If it is taken, a digit is added: Ange becomes Ange2.',
    r4: 'Capitals, accents and dashes do not count: "Ange", "ange" and "Angé" are the same name.',
    r5: 'No insults.',
    nEmpty: 'Type at least one letter or digit.', nLong: '16 characters at most.',
    nChars: 'Only letters, digits, space, dash, dot or apostrophe.', nAlnum: 'It needs at least one letter or digit.',
    nRude: 'This name is not allowed.', netErr: 'Cannot connect. Check your network and try again.',
    taken: n => `"${n}" is already taken.`, takeIt: n => `Take "${n}"`, checking: 'Checking the name…',
    offlineName: 'Offline mode: your name is kept on this phone.',
    hello: n => `Hi, ${n}!`, streak: n => n > 1 ? `Streak: ${n} days` : n === 1 ? 'Streak: 1 day' : 'Play today to start a streak',
    total: n => `${n} points in total`,
    free: 'Free play', daily: 'Daily challenge', adv: 'Adventure', ranks: 'Leaderboard', trophies: 'Trophies', themes: 'Cloths',
    freeSub: n => `Best: ${n}`, dailySub: n => n ? `Your best today: ${n}` : 'Same start for everyone',
    advSub: (n, m) => `Level ${n} / ${m}`, trophSub: (n, m) => `${n} / ${m} won`,
    score: 'Score', best: 'Best', bestDay: "Today's best", board: '8 by 8 game board',
    how: 'Drag pieces onto the board. Fill a row or a column to clear it.',
    combo: 'Combo', goalLines: (a, b) => `Lines ${a} / ${b}`, goalScore: (a, b) => `Points ${a} / ${b}`, movesLeft: n => `Moves left: ${n}`,
    level: n => `Level ${n}`, over: 'No more room!', outMoves: 'Out of moves!', newrec: 'New best score!', win: 'Level complete!',
    revFree: 'Free second chance', revAd: 'Watch an ad to continue', replay: 'Play again', retry: 'Try again',
    next: 'Next level', levels: 'Levels', share: 'Share my score',
    copied: 'Text copied! Paste it on WhatsApp, TikTok or Facebook.', shared: 'Thanks for sharing!',
    shareTxt: (n, s, m) => `${n} scored ${s} ${m} on Yog'm Blocks! Can you beat that?`,
    inFree: 'in free play', inDaily: d => `on the daily challenge (${d})`, inAdv: l => `on Adventure level ${l}`,
    challenge: 'Can you beat that?',
    adslot: 'Banner ad space (demo) — never over the game',
    interT: 'Quick ad break', interB: 'One short ad every 3 games, never while you play.', fake: 'Ad placement (demo)',
    skip: 'Skip', wait: 'Skip in', rewT: 'Rewarded ad', rewB: 'Thanks! Your game resumes in',
    rkDaily: 'Daily challenge', rkAll: 'All-time best', rkOff: 'The leaderboard will show once the game is online. Your scores:',
    rkEmpty: 'Nobody has played today yet. Be the first!', rkLoad: 'Loading…', rkErr: 'Leaderboard unavailable right now.',
    you: 'you', thUse: 'Use', thOn: 'In use', thLock: n => `Unlocks at ${n} total points`,
    th_toghu: 'Embroidered toghu', th_ndop: 'Indigo ndop', th_perles: 'Beads',
    thd_toghu: 'Black velvet and bright embroidery from festive robes.',
    thd_ndop: 'The indigo and white patterns of the western cloth.',
    thd_perles: 'The sewn beads of Grassfields thrones and masks.',
    trophyWon: n => `Trophy won: ${n}`, themeWon: n => `New cloth unlocked: ${n}`,
    whyT: 'A game that respects its players',
    p1t: 'No ads while you play', p1b: 'Ads only show between games, and you can skip them.',
    p2t: 'Fair pieces', p2b: 'Every set you are dealt can be placed when it arrives. Pieces grow with your score.',
    p3t: 'A free second chance', p3b: 'Once per game, no ad needed, even offline.',
    p4t: 'Dressed in Cameroonian cloth', p4b: 'Embroidered toghu, indigo ndop and beads: three cloths to unlock.',
    note: 'Prototype — the ads shown are demo placements.',
    vibe: 'Vibration', carnet: 'Travel book', carnetSub: (n, m) => `${n} / ${m} stamps`,
    carnetLead: 'Beat the 3 levels of a place to earn its stamp.',
    stampLocked: (a, b) => `Levels ${a} to ${b}`, stampWon: n => `New stamp: ${n}`, didYouKnow: 'Did you know?',
    stars: n => `${n} star${n > 1 ? 's' : ''} out of 3`, whySum: "Why Yog'm Blocks?",
    credT: 'Photo credits', credLead: 'The backgrounds are Wikimedia Commons photos redrawn as pencil sketches for the game. These sketches are shared under the same licence as the original photo.'
  };
  const TE = {
    line1: ['First thread', 'Clear your first line'], double: ['Double stitch', 'Clear 2 lines at once'],
    quad: ['Grand cloth', 'Clear 4 lines at once'], combo3: ['In rhythm', 'Reach a x3 combo'],
    combo5: ['Balafon on fire', 'Reach a x5 combo'], s500: ['Apprentice weaver', '500 points in one game'],
    s1000: ['Weaver', '1,000 points in one game'], s2500: ['Master weaver', '2,500 points in one game'],
    daily: ['Showing up', 'Play a daily challenge'], streak3: ['Loyal', '3 days in a row'],
    streak7: ['Unstoppable', '7 days in a row'], lvl5: ['Traveller', 'Beat level 5'],
    lvl15: ['Explorer', 'Beat level 15'], lvl30: ['Legend', 'Beat all 30 levels']
  };
  const DICT = { fr: { ...fr, tro: T, pl: PL }, en: { ...en, tro: TE, pl: PLE } };
  /** @returns {[string,string,string]} name, region, fact */
  YB.placeText = i => DICT[YB.lang].pl[YB.PLACES[i].id];

  YB.lang = YB.load('lang') || ((navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en');
  YB.t = (k, ...a) => { const v = DICT[YB.lang][k]; return typeof v === 'function' ? v(...a) : v; };
  YB.trophyText = id => DICT[YB.lang].tro[id];
  YB.fmt = n => Number(n || 0).toLocaleString(YB.lang === 'fr' ? 'fr-FR' : 'en-US');
  YB.applyI18n = () => {
    document.documentElement.lang = YB.lang;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = YB.t(el.dataset.t); });
  };
})();
