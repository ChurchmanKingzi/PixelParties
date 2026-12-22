'use strict';
// Hilfsprozess zu `dreadful-future-4.test.js` (kein eigener Test): Future Tech, Guardian Beasts, Cybugs, Troop Annihilation, Diver Helmet und Energy Aura aus dem Playtest des Sets
// „Dreadful Future" (22.12.2026), gespielt über die echten Handler aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server
// Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const n = (name, k) => Array(k).fill(name);
const SM = { 0: n('Summoning Magic', 3) }, DM = { 0: n('Destruction Magic', 3) };
const MOANA = 'Tempeste Moana, the Rain Singer', GUN = 'Future Tech Gun', CORE = 'Ancient Tech Infinite Energy Core', PRO = 'Future Tech Prototypes', MOD = 'Future Tech Magic Modifier';
const ASH = 'Ash Worms', HYDRA = 'Cute Hydra', HELM = 'Diver Helmet', AURA = 'Energy Aura', TROOP = 'Troop Annihilation', MECH = 'Future Tech Mech', COSMIC = 'The Cosmic Depths';
const gb = (x) => 'Guardian Beast ' + x;

/** `regeln`: [[Typ oder null, RegExp auf Titel + Beschreibung, Antwort | (cfg, pi) => Antwort], …]; Zielwahlen über Typ `ziel` (Liste von Ids). */
function brett(o = {}) {
  const t = szene({ phase: 2, abilA: SM, abilB: SM, ...o });
  t.regeln = o.regeln || []; t.ereignisse = []; t.alle = [];
  delete t.e.sync;   // der echte Abgleich (Area-Negationen, ATK) gehört zum Prüfgegenstand
  t.e._broadcastEvent = (ev, d, opts) => { t.ereignisse.push({ ev, d, an: opts?.toPlayers || null }); };
  const suche = (typ, cfg, pi) => {
    const text = `${cfg?.title || ''} ${cfg?.description || ''}`;
    const r = t.regeln.find(([k, re]) => (k === null || k === typ) && re.test(text));
    return r ? (typeof r[2] === 'function' ? r[2](cfg, pi) : r[2]) : undefined;
  };
  t.antwort = (pi, cfg) => {
    t.alle.push(cfg);
    const r = suche(cfg.type, cfg, pi);
    if (r !== undefined) return r;
    if (cfg.type === 'confirm') return { confirmed: true };
    if (cfg.type === 'optionPicker') return { optionId: cfg.options[0].id };
    if (cfg.type === 'cardGallery') return { cardName: cfg.cards[0].name, source: cfg.cards[0].source };
    if (cfg.type === 'zonePick') { const z = cfg.zones[0]; return { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner }; }
    if (/HandCard/.test(cfg.type)) { const i = (cfg.eligibleIndices || [0])[0]; return { handIndex: i, cardName: t.gs.players[pi].hand[i] }; }
    if (cfg.type === 'handPick') { const i = (cfg.eligibleIndices || [0])[0]; return { selectedCards: [{ handIndex: i, cardName: t.gs.players[pi].hand[i] }] }; }
    if (cfg.type === 'forceDiscard') return { handIndex: 0, cardName: t.gs.players[pi].hand[0] };
    return null;
  };
  t.e._promptEffectTargetKern = async (pi, valid, cfg = {}) => {
    const r = suche('ziel', cfg, pi);
    const ids = (valid || []).map(v => v.id);
    if (r !== undefined) return r && r.filter(id => ids.includes(id));
    const z = (valid || []).find(v => v.owner !== pi) || (valid || [])[0];
    return z ? [z.id] : null;
  };
  (o.sup || []).forEach((zonen, hi) => (zonen || []).forEach((name, s) => { if (name) stelle(t, name, 0, hi, s); }));
  (o.supB || []).forEach((zonen, hi) => (zonen || []).forEach((name, s) => { if (name) stelle(t, name, 1, hi, s); }));
  for (const [pi, liste] of [[0, o.ablageA], [1, o.ablageB]]) if (liste) { t.gs.players[pi].discardPile = []; for (const name of liste) { t.gs.players[pi].discardPile.push(name); t.e._trackCard(name, pi, 'discard', -1, -1); } }
  t.ps.gold = 50; t.pb.gold = 50;
  return t;
}
const held = (t, pi, hi, name) => { t.gs.players[pi].heroes[hi].name = name; const i = t.e._trackCard(name, pi, 'hero', hi); i.zone = 'hero'; return i; };
const area = (t, name) => { t.gs.areaZones[0].push(name); const i = t.e._trackCard(name, 0, 'area', -1, -1); i.zone = 'area'; return i; };
const ruhe = async (t) => { for (let i = 0; i < 3; i++) await t.e._runPostChainActions(); };
const spell = async (t, name, heroIdx = 0, pi = 0) => { const r = await H.doPlaySpell(t.room, pi, { cardName: name, handIndex: t.gs.players[pi].hand.indexOf(name), heroIdx }); await ruhe(t); return !!r; };
const equip = async (t, name, heroIdx, zoneSlot) => { const r = await H.doPlayArtifact(t.room, 0, { cardName: name, handIndex: t.ps.hand.indexOf(name), heroIdx, zoneSlot }); await ruhe(t); return !!r; };
const artefakt = async (t, name, pi = 0) => { const r = await H.doUseArtifactEffect(t.room, pi, { cardName: name, handIndex: t.gs.players[pi].hand.indexOf(name) }); await ruhe(t); return !!r; };
const kreatur = async (t, slot = 0) => { await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: slot }); await ruhe(t); };
const anzahl = (t, name) => t.gs.players.reduce((s, p) => s + [...p.hand, ...p.mainDeck, ...p.discardPile, ...p.deletedPile, ...p.supportZones.flat(2)].filter(x => x === name).length, 0);
const reihe = (t, pi = 0, hi = 0) => t.gs.players[pi].supportZones[hi].map(z => (z || [])[0] || '');
/** Karten in der Ablage umbenennen: Future Tech Prototypes heißt bis zum Zugende `name`. */
const umbenennen = async (t, name) => {
  t.regeln.unshift(['cardNamePicker', /Prototypes/, { cardName: name }]);
  const i = t.e.cardInstances.find(c => c.name === PRO && c.zone === 'discard' && c.owner === 0);
  await H.doActivateDiscardEffect(t.room, 0, { instId: i.id });
  await ruhe(t);
};
const auswahl = (namen) => ({ selectedCards: namen });

const SZENEN = {
  // B1: Gun/Core als Creature (Moana) besiegt — die ATK fällt auf den Grundwert zurück.
  atkNachTod: async () => {
    const aus = {};
    for (const K of [GUN, CORE]) {
      const t = brett({ handA: [K], ablageA: [GUN] });
      held(t, 0, 0, MOANA);
      await equip(t, K, 1, 0);
      const inst = t.e.cardInstances.find(c => c.name === K && c.zone === 'support');
      const vor = t.ps.heroes[1].atk > 50;
      await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, inst, 500, 'destruction_spell', { sourceOwner: 1 });
      await ruhe(t); t.e.sync();
      aus[K] = { vor, weg: reihe(t, 0, 1)[0], atk: t.ps.heroes[1].atk };
    }
    return aus;
  },
  // E0/E1: Löschkosten. Ash Worms ist gelöscht (Kosten bezahlt) und kommt danach genau einmal aus dem Gelöscht-Stapel; Hydra würde nur gelöscht (Kosten nicht erfüllt).
  kostenAsh: async () => {
    const t = brett({ sup: [[gb('Hou')]], ablageA: [ASH], regeln: [['cardGalleryMulti', /Pick 1-/, auswahl([ASH])], ['ziel', /Hou/, ['hero-1-0']]] });
    await kreatur(t);
    return { einmal: anzahl(t, ASH), zone: reihe(t), gezogen: t.ps.hand.length, geloescht: t.ps.deletedPile.length };
  },
  kostenHydra: async () => {
    const lauf = async (retten) => {
      const heal = n('Heal', 2);
      const t = brett({ abilA: { 0: n('Decay Magic', 5) }, sup: [[gb('Ji')]], handA: n('Bird', 4), ablageA: [HYDRA, ...heal],
        regeln: [['cardGalleryMulti', /exactly 3/, auswahl([HYDRA, ...heal])], ['ziel', /Stun|Ji/, ['hero-1-0']], ...(retten ? [] : [['confirm', /Hydra/, null]])] });
      await kreatur(t);
      return { einmal: anzahl(t, HYDRA), feld: reihe(t).includes(HYDRA), betaeubt: !!t.pb.heroes[0].statuses.stunned };
    };
    return { gerettet: await lauf(true), abgelehnt: await lauf(false) };
  },
  // E2: auf 0 verhinderter Schaden bekommt keinen Bonus; ohne Schutz schon.
  niu: async () => {
    const lauf = async (schutz) => {
      const t = brett({ handA: ['Quick Attack'], abilA: { 0: ['Fighting'] }, sup: [[gb('Gou'), gb('Niu')]], ablageA: n('Heal', 8),
        regeln: [['cardGalleryMulti', /./, auswahl(['Heal'])], ['ziel', /./, ['hero-1-0']]] });
      if (schutz) await kreatur(t, 0);
      await kreatur(t, 1);
      t.gs.currentPhase = 3;
      await spell(t, 'Quick Attack');
      return 400 - t.pb.heroes[0].hp;
    };
    return { geschuetzt: await lauf(true), ohne: await lauf(false) };
  },
  // C8/C0/C1: der geänderte Name gilt für Karten, die Namen in der Ablage lesen; die Karte selbst bleibt Prototypes.
  geliehenerName: async () => {
    const t = brett({ handA: ['Blueprints'], deckA: [GUN, 'Bird'], ablageA: [PRO, PRO], sup: [['', '', CORE]] });
    t.e.sync();
    const nutzbar = () => !!require('../cards/effects/blueprints.js').canActivate(t.gs, 0, t.e);
    const vor = nutzbar(); await umbenennen(t, GUN); t.e.sync(); const nach = nutzbar(), atk = t.ps.heroes[0].atk;
    await artefakt(t, 'Blueprints');
    return { vor, nach, kernBonus: atk - 50, hand: t.ps.hand.includes(GUN), ablage: t.ps.discardPile.includes(PRO) };
  },
  // B12: Weathercock mischt die umbenannte Karte ins Deck.
  weathercock: async () => {
    const lauf = async (um) => {
      const t = brett({ phase: 3, abilA: DM, handA: ['Cataclysm'], sup: [['Future Tech Weathercock']], ablageA: [PRO] });
      if (um) { t.gs.currentPhase = 2; await umbenennen(t, 'Future Tech Weathercock'); t.gs.currentPhase = 3; }
      await spell(t, 'Cataclysm');
      return { hp: t.ps.heroes[0].hp, imDeck: t.ps.mainDeck.filter(x => x === PRO).length, ablage: t.ps.discardPile.includes(PRO) };
    };
    return { umbenannt: await lauf(true), ohne: await lauf(false) };
  },
  // C9: zwei Magic Modifier auf demselben Spell addieren sich (−1 und −2).
  modifier: async () => {
    const t = brett({ handA: ['Cataclysm', MOD, 'Bird', MOD], ablageA: [MOD], regeln: [[null, /Modifier/, (cfg) => ({ cardName: 'Cataclysm', handIndex: t.ps.hand.indexOf('Cataclysm'), selectedCards: [{ cardName: 'Cataclysm', handIndex: t.ps.hand.indexOf('Cataclysm') }] })]] });
    const werte = () => Object.values(t.ps._handLevelOffsetsTransient || {});
    await artefakt(t, MOD); const eins = werte(); await artefakt(t, MOD);
    return { eins, zwei: werte() };
  },
  // B15: Diver Helmet schützt vor der Negation durch The Cosmic Depths und hebt sie nachträglich auf; fremde Negationen bleiben.
  helm: async () => {
    const lauf = async (vorher, fremd) => {
      const t = brett({ handA: ['Fireball', HELM], deckA: n(MECH, 4), sup: vorher ? [[HELM]] : [] });
      t.ps.heroes[1].hp = 0; t.ps.heroes[2].hp = 0;
      area(t, COSMIC); await t.e.activateAreaEffect(0, 0, COSMIC); await ruhe(t);
      const m = t.e.cardInstances.find(c => c.name === MECH && c.zone === 'support');
      const danach = !!m?.counters.negated;
      if (fremd) await t.e.actionNegateCreature(m, 'Dark Gear', { expiresAtTurn: t.gs.turn + 1, expiresForPlayer: 1, selfInflicted: true });
      if (!vorher) { if (!t.ps.hand.includes(HELM)) { t.ps.hand.push(HELM); t.e._trackCard(HELM, 0, 'hand', -1, -1); } await equip(t, HELM, 0, 2); }
      return [danach, !!m?.counters.negated];
    };
    return { vorher: await lauf(true), nachher: await lauf(false), fremd: await lauf(false, true) };
  },
  // B8: Light Brigade Conference fasst Hero und Zonen mit Diver Helmet nicht an.
  conference: async () => {
    const lauf = (h) => {
      const t = brett({ sup: [[h, 'Bird']] }); area(t, 'Light Brigade Conference');
      return require('../cards/effects/light-brigade-conference.js')._intern.sammleZiele(t.e, 0).map(x => x.key);
    };
    return { mit: lauf(HELM), ohne: lauf('') };
  },
  // F4: der Treibstoff ist bezahlt, auch wenn Boots of Hermes die Aktivierung negiert (und genau eine Kopie).
  cybugs: async () => {
    const lauf = async (boots) => {
      const t = brett({ phase: 3, abilA: { 0: ['Fighting'] }, handA: ['Quick Attack', ...(boots ? ['Boots of Hermes'] : [])], handB: [GUN, GUN] });
      t.surprise('Cybug ANTS');
      await spell(t, 'Quick Attack');
      const hand = t.e.cardInstances.filter(c => c.owner === 1 && c.zone === 'hand').length;
      return { geloescht: t.pb.deletedPile.length, hand: t.pb.hand.length, instanzen: hand, feld: reihe(t, 1).includes('Cybug ANTS') };
    };
    const vertrag = ['ants', 'bee', 'centipede', 'ladybug', 'locust', 'rhinoceros', 'scarab'].every(x => typeof require(`../cards/effects/cybug-${x}.js`).paySurpriseCost === 'function');
    return { negiert: await lauf(true), wirkt: await lauf(false), vertrag };
  },
  // F5–F7: jede Surprise in eine frei gewählte Surprise Zone (auch die eines übernommenen Heroes), das Kartenbild links in der Frage, für den Gegner ohne Namen.
  troop: async () => {
    const lauf = async (o = {}) => {
      let k = 0;
      const t = brett({ phase: 3, abilA: { 0: ['Fighting'] }, handA: ['Quick Attack'], handB: [TROOP], supB: [['Cybug ANTS', 'Bird'], ['Bird']],
        regeln: [['zonePick', /Troop/, (cfg) => { const h = [2, 1][k++]; const z = cfg.zones.find(q => q.heroIdx === h) || cfg.zones[0]; return { owner: z.owner, heroIdx: z.heroIdx, slotIdx: 0 }; }],
          ['ziel', /Troop/, null], ['ziel', /./, ['equip-1-0-0']]] });
      t.pb.mainDeck = ['Cybug BEE', 'Cybug LOCUST', 'Bird'];
      t.regeln[1][2] = () => t.troopIds; t.troopIds = null;
      const kern = t.e._promptEffectTargetKern; t.e._promptEffectTargetKern = async (pi, valid, cfg) => { if (/Troop/.test(cfg?.title || '')) return valid.slice(0, 2).map(v => v.id); return kern(pi, valid, cfg); };
      if (o.eine) for (const h of [0, 1]) t.surprise('Booby Trap', h);
      await spell(t, 'Quick Attack');
      const fragen = t.alle.filter(c => c.type === 'zonePick');
      const fluege = t.ereignisse.filter(x => x.ev === 'play_pile_transfer' && x.d.to === 'surprise');
      return { zonen: t.pb.surpriseZones.map(z => z[0] || ''), bild: fragen.map(c => c.showCardLeft),
        gegner: fragen.map(c => JSON.stringify(H.effectPromptFuer({ ...c, ownerIdx: 1 }, 0, t.gs))).some(s => /BEE|LOCUST/.test(s)),
        eigenerFlug: fluege.filter(x => x.an?.includes(1)).map(x => x.d.cardName), fremderFlug: fluege.filter(x => !x.an || x.an.includes(0)).map(x => x.d.cardName),
        log: /BEE|LOCUST/.test(JSON.stringify([t.gs.log, t.e.actionLog || []])) };
    };
    return { frei: await lauf(), eine: await lauf({ eine: true }) };
  },
  // Jede Zonenwahl trägt links das Bild der platzierten Karte (`_zonenBildLinks`).
  zonenBild: async () => {
    const t = brett(); const b = (p) => { const r = t.e._zonenBildLinks({ type: 'zonePick', zones: [], ...p }); return [r.showCardLeft || null, r.previewCardName || null]; };
    return { genannt: b({ title: 'Cute Dog', description: 'Place Cute Bunny into which zone?' }), quelle: b({ title: COSMIC, description: `Summon ${MECH} onto which Hero?`, previewCardName: COSMIC }),
      titel: b({ title: HELM, description: 'Select a zone.' }), gesetzt: b({ title: TROOP, showCardLeft: 'Cybug BEE' }), ohne: b({ title: 'Select a Zone' }) };
  },
  // I21: Energy Aura als Creature (Moana), ein Flächen-Spell trifft Träger UND Aura: der Hero bleibt verschont, 2 Karten; trifft er nur die Aura, passiert nichts.
  aura: async () => {
    const lauf = async (moana, spellName, nurAura) => {
      const t = brett({ handB: [spellName], abilB: DM, deckA: n('Bird', 6), regeln: [['ziel', /./, ['equip-0-0-0']]] });
      const i = stelle(t, AURA, 0, 0, 0);
      if (moana) { held(t, 0, 1, MOANA); i.counters._moanaCreature = true; i.counters.currentHp = 50; i.counters.maxHp = 50; i.counters._cardDataOverride = { ...t.e._getCardDB()[AURA], cardType: 'Spell/Creature', hp: 50 }; }
      t.gs.activePlayer = 1; t.gs.currentPhase = 3;
      const vor = t.ps.hand.length;
      await spell(t, spellName, 0, 1);
      return { hero: t.ps.heroes[0].hp, gezogen: t.ps.hand.length - vor, ablage: t.ps.discardPile.filter(x => x === AURA).length, getroffen: t.ps.heroes[1].hp < 400, rest: (t.gs._gefalleneSpellSchilde || []).length };
    };
    return { mit: await lauf(true, 'Boiling Oil'), ohne: await lauf(false, 'Boiling Oil'), nurAura: await lauf(true, 'Burning Finger') };
  },
};

(async () => {
  const out = {};
  for (const [name, f] of Object.entries(SZENEN)) {
    if (process.argv[2] && !name.match(process.argv[2])) continue;
    try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; }
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
