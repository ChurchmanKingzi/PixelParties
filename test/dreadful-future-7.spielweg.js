'use strict';
// Hilfsprozess zu `dreadful-future-7.test.js` (kein eigener Test): mittelschwere Fehler aus dem Playtest „Dreadful Future" (22.12.2026), Paket 2, gespielt über die echten Handler aus
// server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');
const { held, hand, waehle, n } = require('./dreadful-future-6.spielweg.js');
const karte = (datei) => require(`../cards/effects/${datei}.js`);

const surprise = (t, name, pi, hi) => { t.gs.players[pi].surpriseZones[hi] = [name]; const i = t.e._trackCard(name, pi, 'surprise', hi, -1); i.faceDown = true; return i; };
const fragt = (t, re) => t.fragen.filter(f => f.typ !== 'zonePick' && re.test(f.titel || '')).length;
/** Held `hi` von `pi` wird bis Zugende von der Gegenseite geführt. */
const uebernimm = (t, pi, hi) => { t.gs.players[pi].heroes[hi].charmedBy = 1 - pi; };

const SZENEN = {
  // „You can only control 1" / „only 1 equipped": die Grenze steht in `canEquipToHero`, die umgehängte Kopie zählt nicht mit.
  einmalAusruestung: async () => {
    const out = {};
    for (const [name, k] of [['Future Tech Laser Cannon', 'cannon'], ['Future Tech Gear', 'gear'], ['The Stormblade', 'klinge']]) {
      const t = szene();
      const vorher = t.e.canEquipCardToHero(name, 0, 1, { kartenBesitzer: 0, kontrolleur: 0 });
      const i = stelle(t, name, 0, 0, 0);
      out[k] = [vorher, t.e.canEquipCardToHero(name, 0, 1, { kartenBesitzer: 0, kontrolleur: 0 }), t.e.canEquipCardToHero(name, 0, 1, t.e.ausruestOpts(i))];
    }
    return out;
  },
  // Deepsea Idol negiert die ganze Quelle auf den Creatures, auch „cannot be negated" (Nr. 92).
  idol: async () => {
    const lauf = async (club) => {
      const t = szene({ handB: ['Deepsea Idol'], phase: 3 });
      if (club) stelle(t, 'Club of Gobbo', 0, 0, 0);
      const a = stelle(t, 'Test Dummy', 1, 0, 0), b = stelle(t, 'Bird', 1, 0, 1), c = stelle(t, 'Bird', 1, 0, 2);
      const quelle = { name: 'Whirlwind Strike', owner: 0, heroOwner: 0, heroIdx: 0 };
      await t.e.processCreatureDamageBatch([a, b, c].map(inst => ({ inst, amount: 30, type: 'attack', source: quelle, sourceOwner: 0, sourceHeroIdx: 0, canBeNegated: true, isStatusDamage: false, animType: null })));
      return { gefragt: fragt(t, /Deepsea Idol/), dummyWeg: a.zone !== 'support' || (a.counters.currentHp ?? 1) <= 0, voegel: [b, c].map(i => i.counters.currentHp ?? 120) };
    };
    return { ohne: await lauf(false), club: await lauf(true) };
  },
  // Iterative Testing ist nach dem ersten Mal gar nicht mehr spielbar.
  iterative: async () => {
    const t = szene({ phase: 3, handA: ['Bird'], deckA: ['Bird', 'Bird'] }); const S = karte('iterative-testing');
    const vorher = !!S.spellPlayCondition(t.gs, 0, t.e);
    t.gs.hoptUsed = { ...(t.gs.hoptUsed || {}), 'iterative-testing:0': t.gs.turn };
    return { vorher, nachher: !!S.spellPlayCondition(t.gs, 0, t.e) };
  },
  // Dark Gear: ein ertauschtes Equip ist keine „opponent's Creature", die die Karte sperrt.
  darkGear: async () => {
    const lauf = (name) => { const t = szene({ phase: 2 }); t.ps.gold = 40; const i = stelle(t, name, 0, 0, 0); i.originalOwner = 1; stelle(t, 'Bird', 1, 0, 0); return !!karte('dark-gear').canActivate(t.gs, 0, t.e); };
    return { equip: lauf('Glass Sword'), creature: lauf('Bird') };
  },
  // Ifrit („cannot be summoned from anywhere except your hand"): Aushändigung aus der Hand ja, aus der Ablage/dem Deck nein.
  ifrit: async () => {
    const lauf = async (pile) => {
      const t = szene({ phase: 2, abilA: { 0: n('Destruction Magic', 3), 1: n('Summoning Magic', 3) } });
      t.ps.gold = 50;
      if (pile === 'hand') hand(t, 'Ifrit'); else t.ps.discardPile.push('Ifrit');
      const i = await t.e.summonFromPile(0, pile, 'Ifrit', 0, 0, { source: 'Test' });
      return !!i && t.ps.supportZones[0][0][0] === 'Ifrit';
    };
    return { hand: await lauf('hand'), ablage: await lauf('discard') };
  },
  // Crescent Moon und Stormblade hören auf IHREN Träger, nicht auf den gleichen Platz eines übernommenen Helden drüben.
  traeger: async () => {
    const lauf = async (name, brettseite) => {
      const t = szene({ phase: 3, handA: ['Bird', 'Juice'], deckA: n('Quick Attack', 9) });
      stelle(t, name, 0, 0, 0); uebernimm(t, 1, 0);
      await t.e.runHooks('afterSpellResolved', { spellName: 'Quick Attack', spellCardData: t.e._getCardDB()['Quick Attack'], casterIdx: 0, playerIdx: 0, heroIdx: 0, heroOwner: brettseite, _skipReactionCheck: true });
      await t.e.runHooks('onActionUsed', { actionType: 'attack', playerIdx: 0, heroIdx: 0, heroOwner: brettseite, _skipReactionCheck: true });
      await t.e.runHooks('onAnyActionResolved', { actionType: 'attack', playerIdx: 0, heroIdx: 0, heroOwner: brettseite, cardName: 'Quick Attack', _skipReactionCheck: true });
      return t.fragen.length > 0;
    };
    return { mond: [await lauf('Lunatic Cycle - Crescent Moon', 0), await lauf('Lunatic Cycle - Crescent Moon', 1)], klinge: [await lauf('The Stormblade', 0), await lauf('The Stormblade', 1)] };
  },
  // The Master's Spy: schützt Boris seine Karten, entfällt der ganze Tausch.
  spy: async () => {
    const lauf = async (boris) => {
      const t = szene({ handA: ['Bird'], handB: ['Juice'], phase: 0 });
      if (boris) held(t, 'Boris, the Guardian of Blackport', 0, 1);
      const i = stelle(t, "The Master's Spy", 0, 0, 0);
      t.e.blindHandWahl = async () => ({ indices: [0] });
      await t.e.runHooks('onTurnStart', { activePlayer: 0, _onlyCard: i, _skipReactionCheck: true });
      return [t.ps.hand.slice(), t.pb.hand.slice()];
    };
    return { normal: await lauf(false), boris: await lauf(true) };
  },
  // Attachments sind „placed": RHINOCEROS wird gefragt; CENTIPEDE auch beim Ziehen aus dem Potion Deck.
  cybugs: async () => {
    const t = szene({ abilB: { 0: n('Summoning Magic', 3) }, phase: 3 });
    t.pb.mainDeck.push('Excavator Bucket', 'Wheels'); surprise(t, 'Cybug RHINOCEROS', 1, 0);
    const i = stelle(t, 'Stoneskin', 0, 0, 0);
    await t.e.runHooks('onCardEnterZone', { enteringCard: i, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true, _anhaengselAnleger: 0 });
    const u = szene({ abilB: { 0: n('Summoning Magic', 3) }, phase: 2 });
    u.pb.mainDeck.push('Excavator Bucket', 'Wheels'); surprise(u, 'Cybug CENTIPEDE', 1, 0);
    u.ps.potionDeck.push('Magic Lamp', 'Elixir of Health');
    await u.e.actionDrawFromPotionDeck(0, 1);
    return { rhino: fragt(t, /RHINOCEROS/), centipede: fragt(u, /CENTIPEDE/) };
  },
  // Skullmael's Greatsword zählt auch „defeat" ohne Schaden durch eine Attack des Trägers.
  greatsword: async () => {
    const lauf = async (heroOwner) => {
      const t = szene({ phase: 3 }); stelle(t, "Skullmael's Greatsword", 0, 0, 0); t.ps.discardPile.push('Bird');
      const q = { name: 'Midnight Assault', owner: 0, heroOwner, heroIdx: 0 };
      await t.e.actionDefeatHero(q, t.pb.heroes[1], { type: 'attack', heldQuelle: q });
      return fragt(t, /Greatsword/) > 0;
    };
    return { traeger: await lauf(0), anderer: await lauf(1) };
  },
};
module.exports = { SZENEN, surprise, fragt, uebernimm };

if (require.main === module) (async () => {
  const out = {};
  const nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
