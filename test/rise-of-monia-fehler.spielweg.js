'use strict';
// Hilfsprozess zu `rise-of-monia-fehler.test.js` (kein eigener Test): schwere Fehler aus dem Playtest des Sets „Rise of Monia" (22.12.2026), gespielt über die echten Handler
// aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

const HELDEN = ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'];
const DM = Array(3).fill('Destruction Magic');

/** Stellt `[name, seite, held, slot]` aufs Brett (letzter Zug beschworen). */
function stelle(t, name, pi, hi, si) {
  t.gs.players[pi].supportZones[hi][si] = [name];
  const i = t.e._trackCard(name, pi, 'support', hi, si);
  i.zone = 'support'; i.turnPlayed = 0;
  return i;
}
/** `neu` mit echten Helden auf beiden Seiten und Hand-Instanzen; `ja(cfg, pi)` entscheidet Bestätigungen, Pflichtabwürfe nehmen die erste Karte. */
function szene(o = {}) {
  const t = neu({ heldenB: HELDEN, ...o });
  t.ps.heroes.forEach((h, i) => { h.name = i === 0 && o.heldA ? o.heldA : HELDEN[i]; });
  for (const pi of [0, 1]) for (const n of t.gs.players[pi].hand) t.e._trackCard(n, pi, 'hand', -1, -1);
  const ja = o.ja || (() => true);
  t.antwort = (pi, cfg) => {
    if (cfg?.type === 'confirm') return ja(cfg, pi) ? { confirmed: true } : null;
    if (cfg?.type === 'forceDiscard') return { handIndex: 0, cardName: t.gs.players[pi].hand[0] };
    return null;
  };
  t.zaehle = (titel) => t.fragen.filter(f => f.titel === titel).length;
  return t;
}
/** Zielwahl: das Ziel mit dieser Id. */
const ziel = (t, id) => { t.angebot = null; t.e._promptEffectTargetKern = async (pi, valid) => { t.angebot = (valid || []).map(v => v.id); return t.angebot.includes(id) ? [id] : null; }; };
const anzahl = (t, name) => t.gs.players.reduce((s, p) => s + [...p.hand, ...p.mainDeck, ...p.discardPile, ...p.deletedPile, ...p.supportZones.flat(2)].filter(n => n === name).length, 0);

const SZENEN = {
  // The Final Trial: „the first Action of your turn" — auch eine Zusatzaktion davor zählt.
  finalTrial: async () => {
    const t = szene();
    const { TRIAL_NAMES, TRIAL_KEYS } = require('../cards/effects/_trials-shared');
    const S = require('../cards/effects/the-final-trial.js');
    t.ps._oncePerGameUsed = new Set(TRIAL_NAMES.map(n => TRIAL_KEYS[n]));
    const erste = S.spellPlayCondition(t.gs, 0, t.e);
    await t.e.runHooks('onAnyActionResolved', { actionType: 'attack', playerIdx: 0, heroIdx: 0, cardName: 'Quick Attack', _skipReactionCheck: true });
    return { erste, nachZusatzaktion: S.spellPlayCondition(t.gs, 0, t.e) };
  },
  // Performance kopiert Toughness: erst +HP, dann 50 Schaden — ein Held mit 50 HP überlebt.
  performanceToughness: async () => {
    const t = szene({ handA: ['Performance'], abilA: { 0: ['Toughness', 'Toughness'] }, phase: 2 });
    t.ps.abilityGivenThisTurn = [false, false, false];
    t.ps.heroes[0].hp = 50;
    await H.doPlayAbility(t.room, 0, { cardName: 'Performance', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    return { hp: t.ps.heroes[0].hp, besiegt: t.gs.log.concat(t.e.actionLog || []).some(l => l.type === 'hero_ko') };
  },
  // Cute Bunny auf dem Brett: zwei Karten in einem Vorgang abgeworfen → 1 ziehen; eine einzelne nicht.
  bunny: async () => {
    const lauf = async (n) => {
      const t = szene({ handA: ['Relic in the Sky', 'Relic in the Sky', 'Relic in the Sky'], deckA: ['Bird', 'Bird', 'Bird'] });
      stelle(t, 'Cute Bunny', 0, 0, 0);
      await t.e.actionDiscardCardsAnimated(0, n, { source: 'Test' });
      return { hand: t.ps.hand.length, ablage: t.ps.discardPile.length };
    };
    return { zwei: await lauf(2), eine: await lauf(1) };
  },
  // Liberation holt nur Creatures zurück, keine Ausrüstung/Flüche beim Gegner.
  liberation: async () => {
    const lauf = (name) => {
      const t = szene();
      const i = stelle(t, name, 1, 0, 0); i.originalOwner = 0;
      return !!require('../cards/effects/liberation.js').spellPlayCondition(t.gs, 0, t.e);
    };
    return { creature: lauf('Bird'), fluch: lauf('Curse of Aging') };
  },
  // Trial of Coolness: alle Helden fallen in EINEM Schlag, der zweite hat ein Extra Life → die Partie geht weiter.
  extraLeben: async () => {
    const t = szene({ handA: ['Flame Avalanche'], abilA: { 0: DM }, hpB: 50 });
    let ende = 0; t.e.onGameOver = () => { ende++; };
    t.pb.heroes[1]._extraLife = { by: 'Trial of Coolness' };
    await H.doPlaySpell(t.room, 0, { cardName: 'Flame Avalanche', handIndex: 0, heroIdx: 0 });
    return { hp: t.pb.heroes.map(h => h.hp), ende };
  },
  ohneExtraLeben: async () => {
    const t = szene({ handA: ['Flame Avalanche'], abilA: { 0: DM }, hpB: 50 });
    let ende = 0; t.e.onGameOver = () => { ende++; };
    await H.doPlaySpell(t.room, 0, { cardName: 'Flame Avalanche', handIndex: 0, heroIdx: 0 });
    return { ende };
  },
  // Cute Phoenix unter Ghazma: die gelöschte Karte kehrt zurück, es bleibt bei EINER.
  phoenixGhazma: async () => {
    const t = szene({ heldA: 'Ghazma, the Worm Feeder', handB: ['Relic in the Sky', 'Relic in the Sky'] });
    const i = stelle(t, 'Cute Phoenix', 1, 0, 0);
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, i, 999, 'destruction_spell', { sourceOwner: 0 });
    return { zone: t.pb.supportZones[0][0], anzahl: anzahl(t, 'Cute Phoenix') };
  },
  // Flying Island: die Kreatur IN der Inselzone fällt, nicht die gleichnamige daneben; Cute Bird wird in einer verschwindenden Zone nichts angeboten.
  insel: async () => {
    const t = szene({ handA: ['Relic in the Sky', 'Relic in the Sky'], deckA: ['Cute Phoenix', 'Quick Attack'] });
    t.e.addIslandZones(0, 0, 2);
    const basis = stelle(t, 'Bird', 0, 0, 0), insel = stelle(t, 'Bird', 0, 0, 3);
    stelle(t, 'Cute Bird', 0, 0, 4);
    await t.e.removeIslandZones(0, 0, 2);
    return { basis: basis.zone, insel: insel.zone, zonen: t.ps.supportZones[0].length, fragen: t.zaehle('Cute Bird'), hand: t.ps.hand.length, phoenixe: anzahl(t, 'Cute Phoenix') };
  },
  // MOE Shield: abgelehnt ist abgelehnt — keine zweite Frage beim Kreaturenschaden derselben Karte.
  moeShieldEinmal: async () => {
    const t = szene({ handA: ['Phoenix Tackle'], abilA: { 0: DM }, handB: ['MOE Shield'], abilB: { 0: ['Support Magic', 'Support Magic'], 1: Array(3).fill('Magic Arts') }, ja: () => false });
    stelle(t, 'Bird', 1, 0, 0); ziel(t, 'equip-1-0-0');
    await H.doPlaySpell(t.room, 0, { cardName: 'Phoenix Tackle', handIndex: 0, heroIdx: 0 });
    return { fragen: t.zaehle('MOE Shield') };
  },
  // Cloud Pillow auf eine kontrollierte Kreatur in der GEGNERISCHEN Spalte; am gleichen Platz steht eine eigene.
  cloudPillow: async () => {
    const t = szene({ handA: ['Cloud Pillow'], phase: 2 });
    const eigen = stelle(t, 'Bird', 0, 0, 0), fremd = stelle(t, 'Bird', 1, 0, 0);
    fremd.stolenBy = 0; fremd.controller = 0;
    const S = require('../cards/effects/cloud-pillow.js');
    const ziele = S.getValidTargets(t.gs, 0, t.e);
    await S.resolve(t.e, 0, ['equip-1-0-0'], ziele);
    return { angeboten: ziele.some(z => z.id === 'equip-1-0-0'), eigen: !!eigen.counters?.buffs?.cloudy, fremd: !!fremd.counters?.buffs?.cloudy };
  },
  // Singing: „as if you controlled it" — das Opfer der Kosten wird bezahlt; Effekte mit Aktionskosten sind ohne Zusatzaktion nicht wählbar.
  singingKappa: async () => {
    const t = szene({ phase: 2, abilA: { 0: Array(3).fill('Singing') }, deckA: ['Bird', 'Quick Attack'] });
    const k = stelle(t, 'Rebelliokai Camouflaged Kappa', 1, 0, 0); stelle(t, 'The Spawn Mother', 1, 1, 0);
    const alt = t.antwort; t.antwort = (pi, cfg) => (cfg?.type === 'cardGallery' ? { cardName: cfg.cards[0].name, source: cfg.cards[0].source } : alt(pi, cfg));
    ziel(t, 'equip-1-0-0');
    await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
    return { angebot: t.angebot, kappa: k.zone, ablageB: [...t.pb.discardPile] };
  },
};

module.exports = { szene, stelle };
if (require.main === module) (async () => {
  const out = {};
  for (const [name, f] of Object.entries(SZENEN)) { try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
