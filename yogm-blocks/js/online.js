/* Player names (rules + uniqueness) and leaderboards through Firebase.
   Without a Firebase config the game stays offline and accepts the name locally. */
(() => {
  const YB = window.YB;
  const cfg = (YB.config || {}).firebase;
  const SDK = 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/';
  const MAX = 16;
  /* Exact keys only for short words, so normal names that contain them stay allowed. */
  const RUDE_EXACT = ['pd', 'fdp', 'ntm', 'tg', 'con'];
  const RUDE_PART = ['connard', 'salope', 'pute', 'encule', 'batard', 'fuck', 'shit', 'bitch', 'nigg', 'whore', 'cunt'];

  /* Same key for "Ange", "ange", "Angé" and "An-ge": that key must be unique. */
  YB.nameKey = n => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  /** @returns {{ok:boolean, name?:string, err?:string}} err is an i18n key */
  YB.checkName = raw => {
    const name = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!name) return { ok: false, err: 'nEmpty' };
    if ([...name].length > MAX) return { ok: false, err: 'nLong' };
    if (!/^[\p{L}\p{N} ._'-]+$/u.test(name)) return { ok: false, err: 'nChars' };
    const key = YB.nameKey(name);
    if (!key) return { ok: false, err: 'nAlnum' };
    if (RUDE_EXACT.includes(key) || RUDE_PART.some(w => key.includes(w))) return { ok: false, err: 'nRude' };
    return { ok: true, name };
  };
  /* "Ange" taken -> "Ange2", "Ange3"... trimmed so the result stays within 16 characters. */
  const withNumber = (name, i) => [...name].slice(0, MAX - String(i).length).join('') + i;

  let ready = null, db = null, auth = null;
  const loadScript = src => new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });

  YB.online = {
    enabled: !!(cfg && cfg.apiKey),
    init() {
      if (!this.enabled) return Promise.resolve(false);
      if (ready) return ready;
      ready = (async () => {
        for (const f of ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js']) await loadScript(SDK + f);
        if (!firebase.apps.length) firebase.initializeApp(cfg);
        auth = firebase.auth(); db = firebase.firestore();
        if (!auth.currentUser) await auth.signInAnonymously();
        return true;
      })().catch(e => { console.error('[online] init failed', e); ready = null; return false; });
      return ready;
    },
    uid() { return auth && auth.currentUser ? auth.currentUser.uid : null; },

    /** Reserve a name. @returns {{ok:true,name,key,offline?}|{ok:false,suggestion}|{ok:false,error}} */
    async claim(name) {
      const key = YB.nameKey(name);
      if (!(await this.init())) return { ok: true, name, key, offline: true };
      try {
        const uid = this.uid(), ref = db.collection('names').doc(key);
        const mine = await db.runTransaction(async tx => {
          const d = await tx.get(ref);
          if (d.exists && d.data().uid !== uid) return false;
          if (!d.exists) tx.set(ref, { uid, name, at: firebase.firestore.FieldValue.serverTimestamp() });
          return true;
        });
        if (!mine) return { ok: false, suggestion: await this.suggest(name) };
        await db.collection('players').doc(uid).set({ name, key, best: 0, day: '', dayBest: 0 }, { merge: true });
        return { ok: true, name, key };
      } catch (e) {
        console.error('[online] claim failed', e);
        return { ok: false, error: 'netErr' };
      }
    },
    async suggest(name) {
      for (let i = 2; i < 1000; i++) {
        const n = withNumber(name, i);
        const d = await db.collection('names').doc(YB.nameKey(n)).get();
        if (!d.exists) return n;
      }
      return withNumber(name, Date.now() % 100000);
    },
    async submit() {
      const p = YB.profile();
      if (!p || !(await this.init())) return;
      const s = YB.stats();
      try {
        await db.collection('players').doc(this.uid()).set(
          { name: p.name, key: p.key, best: s.best, day: YB.dayKey(), dayBest: YB.todayBest() }, { merge: true });
      } catch (e) { console.error('[online] score not sent', e); }
    },
    /** @returns {Promise<Array<{uid:string,name:string,best:number,dayBest:number}>|null>} null when offline */
    async top(kind) {
      if (!(await this.init())) return null;
      let q = db.collection('players');
      q = kind === 'daily' ? q.where('day', '==', YB.dayKey()).orderBy('dayBest', 'desc') : q.orderBy('best', 'desc');
      const snap = await q.limit(50).get();
      return snap.docs.map(d => ({ uid: d.id, ...d.data() }));
    }
  };
})();
