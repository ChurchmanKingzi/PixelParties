'use strict';
// Hilfsprozess zu `dreadful-future-9.test.js` (kein eigener Test): leichte Fehler aus dem Playtest „Dreadful Future" (22.12.2026), gespielt über die echten Handler aus server.js bzw. die
// echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');
const { held, hand, waehle, n } = require('./dreadful-future-6.spielweg.js');
const { surprise, uebernimm, fragt } = require('./dreadful-future-7.spielweg.js');
const karte = (datei) => require(`../cards/effects/${datei}.js`);

const spiele = async (t, name, heroIdx = 0, extra = {}) => { await H.doPlaySpell(t.room, 0, { cardName: name, handIndex: t.ps.hand.indexOf(name), heroIdx, ...extra }); return t; };
const artefakt = (t, name, pi = 0) => H.doUseArtifactEffect(t.room, pi, { cardName: name, handIndex: t.gs.players[pi].hand.indexOf(name) });
/** Antworten nach Titel-Muster: [[/re/, Antwort | (cfg, pi) => Antwort], …], sonst Ja auf Fragen. */
const antworten = (t, ...regeln) => { t.antwort = (pi, cfg) => { for (const [re, a] of regeln) if (re.test(cfg?.title || '')) return typeof a === 'function' ? a(cfg, pi) : a; return cfg?.type === 'confirm' ? { confirmed: true } : null; }; };
const zone = (t, pi, hi) => (t.gs.players[pi].supportZones[hi] || []).map(z => (z || [])[0] || '');
/** Wie `waehle`, merkt aber die Einstellungen jeder Zielwahl in `t.wahlen`. */
const beobachte = (t, ...res) => { waehle(t, ...res); const kern = t.e._promptEffectTargetKern; t.wahlen = []; t.e._promptEffectTargetKern = async (pi, valid, cfg, ...r) => { t.wahlen.push({ titel: cfg?.title, abbrechbar: cfg?.cancellable !== false }); return t.e._zielwahlAbschliessen(pi, valid, cfg, await kern(pi, valid, cfg, ...r)); }; };

const SZENEN = {
  // Heinz: höchstens 4 Karten, auch wenn der Client mehr meldet.
  heinz: async () => {
    const t = szene({ handA: n('Bird', 6), deckA: n('Wheels', 10), phase: 3 }); const h = held(t, 'Visionary Genius Heinz');
    antworten(t, [/Heinz/, (cfg) => ({ cardName: 'Bird', selectedCards: [0, 1, 2, 3, 4].map(i => ({ cardName: 'Bird', handIndex: i })) })]);
    await karte('visionary-genius-heinz').onHeroEffect(t.e._createContext(h, {}));
    return { abgelegt: t.ps.discardPile.length, birds: t.ps.hand.filter(x => x === 'Bird').length };
  },
  // Future Tech Gear: nur Karten „from their deck".
  gear: async () => {
    const lauf = async (pile) => {
      const t = szene({ deckB: n('Bird', 8) }); stelle(t, 'Future Tech Gear', 0, 0, 0); t.ps.discardPile.push('Future Tech Gear');
      t.pb[pile === 'deck' ? 'mainDeck' : 'deletedPile'].push('Fireball'); const vor = t.pb.mainDeck.length;
      if (pile === 'deck') await t.e.actionAddCardFromDeckToHand(1, 'Fireball', { source: 'x' }); else await t.e.addFromPileToHand(1, pile, 'Fireball', { source: 'x' });
      await t.e._runPostChainActions();   // Gear mahlt erst, wenn der auslösende Effekt ganz fertig ist
      return [t.pb.hand.includes('Fireball'), vor - t.pb.mainDeck.length];
    };
    return { deck: await lauf('deck'), geloescht: await lauf('deleted') };
  },
  // Future Tech Jetpack an einem übernommenen Helden: die Ablage des Kontrolleurs zählt.
  jetpack: async () => {
    const lauf = (kontrolleur) => {
      const t = szene(); uebernimm(t, 1, 0); t.gs.players[kontrolleur].discardPile.push(...n('Future Tech Jetpack', 3));
      return karte('future-tech-jetpack').blocksTargeting(t.gs, t.e, { heroOwner: 1, heroIdx: 0, sourceData: { cardType: 'Attack', level: 2 } });
    };
    return { kontrolleur: lauf(0), brettseite: lauf(1) };
  },
  // Battery nimmt sich nicht selbst; das Copy Device prüft den Zustand nach dem Zurückmischen.
  battery: async () => {
    const S = karte('future-tech-battery');
    const spielbar = (handA) => { const t = szene({ handA }); t.ps.discardPile.push('Future Tech Battery'); return S.canActivate(t.gs, 0, t.e); };
    const copy = (ablage) => { const t = szene({ handA: ['Future Tech Copy Device'], deckA: ['Bird', 'Future Tech Gun'] }); t.ps.discardPile.push(...ablage); const vor = JSON.stringify([t.ps.hand, t.ps.mainDeck, t.ps.discardPile]);
      const r = karte('future-tech-copy-device').canActivate(t.gs, 0, t.e); return [r, vor === JSON.stringify([t.ps.hand, t.ps.mainDeck, t.ps.discardPile])]; };
    return { eine: spielbar(['Future Tech Battery']), zwei: spielbar(n('Future Tech Battery', 2)), copyDatabase: copy(n('Future Tech Database', 2)), copyBattery: copy(['Future Tech Battery']) };
  },
  drone: async () => {
    const S = karte('future-tech-drone');
    const lauf = (handA, k) => { const t = szene({ handA }); t.ps.discardPile.push(...n('Future Tech Drone', k)); return S.canActivateCreatureEffect({ _engine: t.e, cardOwner: 0 }); };
    return [lauf(['Bird'], 1), lauf(['Bird'], 0), lauf([], 1)];
  },
  // Horror Clown im Zug des Gegners beschworen: der Zwang gilt in dessen NÄCHSTEM Zug.
  clown: async () => {
    const lauf = async (aktiv) => {
      const t = szene(); const c = stelle(t, 'Deepsea Horror Clown', 1, 0, 0); t.gs.activePlayer = aktiv;
      await t.e.runHooks('onPlay', { _onlyCard: c, playedCard: c, cardName: c.name, zone: 'support', heroIdx: 0, zoneSlot: 0, _skipReactionCheck: true });
      return c.counters.forcesTargeting_untilTurn - t.gs.turn;
    };
    return { eigener: await lauf(1), gegner: await lauf(0) };
  },
  // Poltergeister schickt auch Smuggler's Pier (Artifact Area) in die Ablage.
  poltergeister: async () => {
    const t = szene(); t.gs.areaZones[1] = ["Smuggler's Pier"]; t.e._trackCard("Smuggler's Pier", 1, 'area', -1, -1);
    const c = stelle(t, 'Deepsea Poltergeister', 0, 0, 0); waehle(t, /area-1-0/);
    await t.e.runHooks('onPlay', { _onlyCard: c, playedCard: c, cardName: c.name, zone: 'support', heroIdx: 0, zoneSlot: 0, _skipReactionCheck: true });
    return { angebot: t.angebote, area: t.gs.areaZones[1], ablage: t.pb.discardPile.slice() };
  },
  // Blackport Soldier #55 schützt vor den eigenen Karten: Monstrosity und Castle/Shapeshift nehmen ihn und seine Kameraden nicht zurück.
  soldat: async () => {
    const lauf = async (schutz) => {
      const t = szene(); t.pb.gold = 20; stelle(t, 'Deepsea Pirate', 0, 0, 1); if (schutz) stelle(t, 'Blackport Soldier #55', 0, 0, 0);
      const m = stelle(t, 'Deepsea Monstrosity', 0, 1, 0); antworten(t, [/^Deepsea Monstrosity$/, (cfg) => cfg.type === 'zonePick' ? cfg.zones[0] : { confirmed: true }]);
      const frei = require('../cards/effects/_deepsea-shared').ownSupportCreatures(t.e, 0, { needsLevel: true, quelle: 'Deepsea Castle' }).map(i => i.name).sort();
      await t.e.runHooks('onPlay', { _onlyCard: m, playedCard: m, cardName: m.name, zone: 'support', heroIdx: 1, zoneSlot: 0, _skipReactionCheck: true });
      return { frei, hand: t.ps.hand.slice(), pirate: zone(t, 0, 0)[1] };
    };
    return { mit: await lauf(true), ohne: await lauf(false) };
  },
  // Shu: nur aktivierbar, wenn nach der Zahlung noch eine Kopie übrig bleibt.
  shu: async () => {
    const lauf = (ablage, deck = 0) => { const t = szene({ deckA: n('Bird', deck) }); const s = stelle(t, 'Guardian Beast Shu', 0, 0, 0); stelle(t, 'Bird', 0, 0, 1); t.ps.discardPile.push(...ablage);
      return !!karte('guardian-beast-shu').canActivateCreatureEffect({ _engine: t.e, cardOwner: 0, card: s }); };
    return { einzige: lauf(['Bird', 'Heal', 'Heal', 'Heal']), genug: lauf(['Bird', 'Heal', 'Heal', 'Heal', 'Heal']), deck: lauf(n('Heal', 4), 1) };
  },
  shuAuswahl: async () => {
    const t = szene(); const s = stelle(t, 'Guardian Beast Shu', 0, 0, 0); stelle(t, 'Bird', 0, 0, 1); t.ps.discardPile.push('Bird', 'Heal', 'Heal', 'Heal', 'Heal');
    waehle(t, /equip-0-0-1/); let k = 0;
    antworten(t, [/Shu/, (cfg) => cfg.type === 'cardGalleryMulti' ? { selectedIndices: cfg.cards.map((c, i) => [c.name, i]).filter(([x]) => (k ? x !== 'Bird' : true)).slice(0, 4).map(([, i]) => i), selectedCards: ['x'], n: k++ } : null]);
    await karte('guardian-beast-shu').onCreatureEffect(t.e._createContext(s, {}));
    return { fragen: k, hand: t.ps.hand.slice(), geloescht: t.ps.deletedPile.slice() };
  },
  // LOCUST: eine Zusatzzone von Flying Island genügt der Creature, die umgeleitete Ausrüstung braucht eine Grundzone.
  locust: async () => {
    const lauf = async (frei) => {
      const t = szene(); surprise(t, 'Cybug LOCUST', 1, 0); t.pb.mainDeck.push("Treasure Hunter's Backpack"); t.pb.abilityZones[0] = [['Summoning Magic'], [], []];
      t.pb.supportZones[0] = [[], [], [], [], []]; stelle(t, 'Flying Island in the Sky', 1, 0, 2); stelle(t, 'Bird', 1, 0, 0); if (!frei) stelle(t, 'Wheels', 1, 0, 1);
      const inst = stelle(t, 'Phalanx Pike', 0, 0, 0);
      await t.e._checkSurpriseOnEquip(0, 0, inst);
      return zone(t, 1, 0);
    };
    return { grundzone: await lauf(true), nurInsel: await lauf(false) };
  },
  // Lunatic Hawk (3+): auch das von Moana beschworene Artefakt wird genau einmal verdoppelt.
  hawk: async () => {
    const t = szene({ handA: ['The Sun Sword'], phase: 2 }); t.ps.gold = 50; held(t, 'Tempeste Moana, the Rain Singer', 1); stelle(t, 'Lunatic Hawk', 0, 1, 0);
    ['Lunatic Cycle - Crescent Moon', 'Lunatic Cycle - Full Moon', 'Lunatic Cycle - New Moon'].forEach((x, i) => stelle(t, x, 1, i, 0));
    const zyklen = t.e.cardInstances.filter(c => t.e._getCardDB()[c.name] && c.name.startsWith('Lunatic Cycle')).length;
    await H.doPlayArtifact(t.room, 0, { cardName: 'The Sun Sword', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    const s = t.e.cardInstances.find(c => c.name === 'The Sun Sword' && c.zone === 'support');
    return { zyklen, hp: s?.counters?.currentHp ?? null, max: s?.counters?.maxHp ?? null };
  },
  // Spielbarkeit statt stummem Abbruch.
  spielbar: async () => {
    const rumor = (datei, gesperrt) => { const t = szene({ handB: ['Bird'] }); if (gesperrt) t.ps._oppHandInteractionLockedTurn = t.gs.turn; return karte(datei).spellPlayCondition(t.gs, 0, t.e); };
    const blind = (wirker) => { const t = szene(); stelle(t, 'The Sun Sword', 0, 0, 0); return karte('blind-destruction').canPlayWithHero(t.gs, 0, wirker, null, t.e); };
    const bs = (deck) => { const t = szene(); t.ps.mainDeck = n('Bird', deck); t.ps.discardPile.push(...n('Heal', 4)); return karte('brainstorming').spellPlayCondition(t.gs, 0, t.e); };
    return { gesperrt: ['spreading-rumor', 'accusation', 'rain-of-spores'].map(d => rumor(d, true)), frei: ['spreading-rumor', 'accusation', 'rain-of-spores'].map(d => rumor(d, false)), blind: [blind(0), blind(1)], brainstorming: [bs(0), bs(1)] };
  },
  // Pawn of Kings [W] und [B] tragen denselben Namen.
  pawn: async () => {
    const t = szene({ handA: ['Pawn of Kings [B]', 'Bird'] }); const p = stelle(t, 'Pawn of Kings [W]', 0, 0, 0);
    return require('../cards/effects/_deepsea-shared').eligibleSwapReplacements(t.e, 0, p, 5).map(x => x.name);
  },
  // Boris: der Server lehnt Dark Gear ab.
  boris: async () => {
    const t = szene({ handA: ['Dark Gear'] }); t.ps.gold = 50; held(t, 'Boris, the Guardian of Blackport', 0, 1); stelle(t, 'Bird', 1, 1, 0);
    const r = await artefakt(t, 'Dark Gear');
    return { r: !!r, zielwahl: !!t.gs.potionTargeting, hand: t.ps.hand.slice() };
  },
  // Nullpreis: auch eine negierte Karte löst ihn ein; was währenddessen neu gewährt wird (Misfire), bleibt.
  nullpreis: async () => {
    const lauf = (vorher, neu) => { const t = szene(); for (let i = 0; i < vorher; i++) t.e.gewaehreNullpreis(0, 'Wheels'); const s = t.e.nullpreisStand(0, 'Wheels'); if (neu) t.e.gewaehreNullpreis(0, 'Wheels', { nurEinmal: true });
      t.e.nullpreisNachNegation(0, 'Wheels', s); return Number(t.ps._freeArtifactNames?.Wheels) || 0; };
    return [lauf(1, false), lauf(2, false), lauf(0, true), lauf(1, true)];
  },
  // Cataclysm trifft auch Puppets.
  cataclysm: async () => {
    const t = szene({ handA: ['Cataclysm'], phase: 3, abilA: { 0: n('Destruction Magic', 3) } }); stelle(t, 'Creative Puppet Brammi', 1, 0, 0);
    await spiele(t, 'Cataclysm');
    return t.pb.heroes.map(h => h.maxHp - h.hp);
  },
  // Alluring Light: nach einer Reaktion auf die erste Wahl gibt es kein Zurück mehr; sonst schon.
  alluring: async () => {
    const lauf = async (bluff) => {
      const t = szene({ handA: ['Alluring Light'], deckB: n('Bird', 8), phase: 3, abilA: { 0: n('Decay Magic', 1) }, abilB: { 0: n('Fighting', 1) } }); if (bluff) surprise(t, 'Bluff', 1, 0);
      beobachte(t, /hero-1-0/, /hero-0-0/); await spiele(t, 'Alluring Light');
      return { wahlen: t.wahlen.filter(w => w.titel === 'Alluring Light').map(w => w.abbrechbar), bluff: t.pb.discardPile.includes('Bluff') };
    };
    return { mit: await lauf(true), ohne: await lauf(false) };
  },
  // Explosive Drone: der Todesschuss ist Pflicht.
  explosiveDrone: async () => {
    const t = szene(); const d = stelle(t, 'Explosive Drone', 0, 0, 0); beobachte(t, /hero-1-0/);
    await t.e.actionDestroyCard({ name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 }, d);
    return { wahlen: t.wahlen.map(w => w.abbrechbar), schaden: t.pb.heroes[0].maxHp - t.pb.heroes[0].hp };
  },
};
module.exports = { SZENEN };

if (require.main === module) (async () => {
  const out = {};
  const nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
