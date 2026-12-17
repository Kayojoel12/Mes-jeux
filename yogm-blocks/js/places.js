/* Ten Cameroonian places. Each background is a real photo from Wikimedia Commons,
   redrawn as a pencil draft (img/places/<id>.jpg: dark lines on white). Credits are required by the licences. */
(() => {
  const YB = window.YB;
  const C = (author, licence, licUrl, file) => ({ author, licence, licUrl, page: 'https://commons.wikimedia.org/wiki/File:' + file });
  const SA2 = 'https://creativecommons.org/licenses/by-sa/2.0/', SA25 = 'https://creativecommons.org/licenses/by-sa/2.5/';
  const SA3 = 'https://creativecommons.org/licenses/by-sa/3.0/', SA4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
  YB.PLACES = [
    { id: 'mont', credit: C('JayManSnaps', 'CC BY-SA 4.0', SA4, 'Mount_Cameroon,_Buea_in_the_wee_hours_of_a_clear_morning.jpg') },
    { id: 'lobe', credit: C('Ophelio13', 'Domaine public', '', 'Chutes-Lob%C3%A9-Kribi.JPG') },
    { id: 'bandjoun', credit: C('Christian Muir', 'CC BY-SA 2.5', SA25, 'ChefferieBandjoun_fevrier1982.jpg') },
    { id: 'foumban', credit: C('Elin', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/', 'The_Sultans_Palace,_Foumban.jpg') },
    { id: 'reunif', credit: C('gtankam', 'CC BY-SA 4.0', SA4, 'Quartier_general.jpg') },
    { id: 'rhumsiki', credit: C('krishna naudin', 'CC BY-SA 2.0', SA2, 'Rhumsiki_peak,_North_Cameroon_(25989204581).jpg') },
    { id: 'waza', credit: C('Albert Backer', 'CC BY-SA 3.0', SA3, 'Waza-NP-Giraffes.jpg') },
    { id: 'dja', credit: C('C. Hance', 'CC BY-SA 3.0 IGO', 'https://creativecommons.org/licenses/by-sa/3.0/igo/', 'Dja_Faunal_Reserve-109435.jpg') },
    { id: 'wouri', credit: C('Steve Mvondo', 'CC BY-SA 3.0', SA3, 'Pont_Wouri_1.jpg') },
    { id: 'reybouba', credit: C('Jean-Louis Heckly', 'CC BY-SA 4.0', SA4, 'Lamidat_de_Rey-Bouba_en_janvier_1974.jpg') }
  ];

  const cache = {};
  const load = i => {
    if (!cache[i]) {
      const img = new Image(), c = { img, ok: false };
      c.p = new Promise(res => { img.onload = () => { c.ok = true; res(img); }; img.onerror = () => res(null); });
      img.src = 'img/places/' + YB.PLACES[i].id + '.jpg';
      cache[i] = c;
    }
    return cache[i];
  };
  /* Light lines on black, for the dark board: the sketch inverted once, then drawn with 'screen'. */
  const chalk = {};
  const toChalk = img => {
    const cv = document.createElement('canvas'), x = cv.getContext('2d');
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    return cv;
  };
  /** Sketch for the board (light lines on black) if loaded, else null (the board redraws once it has loaded). */
  YB.placeArt = i => {
    const c = load(i);
    if (!c.ok) { c.p.then(img => img && YB.game && YB.game.redraw()); return null; }
    return chalk[i] || (chalk[i] = toChalk(c.img));
  };
  YB.placeArtAsync = i => load(i).p;
  /** Which place a game is set in: 3 adventure levels per place, one place per day, a random one in free play. */
  YB.placeOf = S => (S.mode === 'adv' ? Math.floor((S.level - 1) / 3) : S.mode === 'daily' ? Math.abs(YB.hash(S.day)) % 10 : (S.place || 0) % 10);
})();
