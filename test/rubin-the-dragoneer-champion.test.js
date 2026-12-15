'use strict';
// Rubin, the Dragoneer Champion: nach seinem Zauber gilt „you cannot perform other Destruction Magic Spells this turn" — Zugstempel
// `ps._destructionSpellLockTurn`, rückwirkend wie die Schadenssperre von Flame Avalanche (wurde schon ein Destruction Magic Spell
// gewirkt, bleibt Rubins Effekt für den Zug aus). Echte Engine; der Auslöser (`onCardEnterZone`) wird mit dem Kontext gerufen,
// den die Engine bei einer Opfer-Beschwörung baut.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/rubin-the-dragoneer-champion');

const RUBIN = 'Rubin, the Dragoneer Champion';
const ZAUBER = 'Burning Finger';        // Destruction Magic Lv1, Einzelziel-Schaden
const ZAUBER2 = 'Big Oopsie';           // zweiter Destruction Magic Spell
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ hand = [ZAUBER, ZAUBER2], turn = 5 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: i === 0 && pre === 'I' ? RUBIN : `${pre}${i}`, hp, maxHp: hp, atk: 80, baseAtk: 80, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs('I', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].abilityZones[0][0] = ['Destruction Magic'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  const rubin = e._trackCard(RUBIN, 0, 'hero', 0);
  const fragen = [];
  const antw = { wahl: null };
  e.promptGeneric = async (pi, d) => {
    fragen.push(d);
    if (d.type === 'pickHandCard') {
      if (antw.wahl == null) return { cancelled: true };
      return { handIndex: antw.wahl, cardName: gs.players[0].hand[antw.wahl] };
    }
    if (d.type === 'confirm') return { confirmed: true };
    return { cancelled: true };
  };
  e._getCpuTargetResponse = async (ziele) => (ziele[0] ? [ziele[0].id] : []);
  const ctx = () => ({ _engine: e, toZone: 'support', enteringCard: { name: 'Loyal Rottweiler', controller: 0, owner: 0 }, cardOwner: 0, cardHeroOwner: 0,
    card: rubin, attachedHero: gs.players[0].heroes[0], cardHeroIdx: 0, _tributePaid: true });
  return { e, gs, ps: gs.players[0], fragen, antw, ctx, rubin };
}

const ausloeser = (t) => S.hooks.onCardEnterZone(t.ctx());
const angebote = (t) => t.fragen.filter(f => f.type === 'pickHandCard');

test('Kartendaten: Text nennt Destruction Magic Spell und die Sperre', () => {
  const k = karte(RUBIN);
  assert.match(k.effect, /perform a Destruction Magic Spell from your hand with this Hero as an additional Action\. If you do, you cannot perform other Destruction Magic Spells this turn\.$/);
  const de = require('../data/i18n/de-cards.json');
  const d = de[RUBIN] || de.cards?.[RUBIN];
  assert.match(JSON.stringify(d), /Wenn du das tust, kannst du in diesem Zug keine anderen Zerstörungsmagie-Zauber ausführen\./);
});

test('Ohne vorherigen Destruction Spell: Rubin bietet an, wirkt — danach sind andere Destruction Spells gesperrt', async () => {
  const t = neu();
  t.antw.wahl = 0;
  assert.equal(t.e.destructionSpellSchonGewirkt(0), false);
  await ausloeser(t);
  assert.equal(angebote(t).length, 1, 'Auswahl angeboten');
  assert.equal(t.ps._destructionSpellLockTurn, t.gs.turn, 'Sperre gesetzt');
  assert.equal(t.ps.hand.includes(ZAUBER), false, 'Zauber gewirkt (aus der Hand)');
  assert.ok(t.ps.discardPile.includes(ZAUBER));
  // Der andere Destruction Spell ist unspielbar (grau, kein Verbrauch).
  assert.ok(t.e.getBlockedSpells(0).includes(ZAUBER2), 'Big Oopsie ausgegraut');
  assert.equal(t.e.validateActionPlay(0, ZAUBER2, 0, 0, ['Spell', 'Attack']), null, 'validateActionPlay verweigert');
  assert.equal(t.e.effektGussKartenSperre(0, 0, ZAUBER2), true, 'auch als Effekt-Guss gesperrt');
});

test('Sperre läuft mit dem Zug ab', async () => {
  const t = neu();
  t.antw.wahl = 0;
  await ausloeser(t);
  assert.ok(t.e.getBlockedSpells(0).includes(ZAUBER2));
  t.gs.turn += 2;   // eigener nächster Zug
  assert.equal(t.e.getBlockedSpells(0).includes(ZAUBER2), false);
});

test('Rückwirkend: wurde in diesem Zug schon ein Destruction Magic Spell gewirkt, bleibt Rubin aus (nichts angeboten, Nutzung unverbraucht)', async () => {
  const t = neu();
  t.e.log('spell_played', { player: 'Ich', card: ZAUBER2, hero: RUBIN });
  assert.equal(t.e.destructionSpellSchonGewirkt(0), true);
  t.antw.wahl = 0;
  await ausloeser(t);
  assert.equal(angebote(t).length, 0, 'kein Angebot');
  assert.equal(t.ps._destructionSpellLockTurn, undefined, 'keine Sperre gesetzt');
  assert.equal(t.ps.hand.length, 2, 'Hand unverändert');
  // Die Einmal-pro-Zug-Nutzung ist nicht verbraucht (spätere Zugfenster wären frei) — kein Heldenstempel.
  const { heldenSperreFrei } = require('../cards/effects/_hero-hopt-shared');
  assert.equal(heldenSperreFrei(t.gs, 'rubin-dragoneer', 0), true);
});

test('Rückwirkung zählt auch Effekte, die als Destruction Magic Spell zählen; fremde Schulen/Spieler zählen nicht', async () => {
  const t = neu();
  t.e.log('effect_counted_as_spell', { player: 'Ich', card: 'Alice', school: 'Destruction Magic' });
  assert.equal(t.e.destructionSpellSchonGewirkt(0), true);
  const t2 = neu();
  t2.e.log('spell_played', { player: 'Gegner', card: ZAUBER2 });             // Gegner
  t2.e.log('effect_counted_as_spell', { player: 'Ich', card: 'X', school: 'Support Magic' });   // andere Schule
  assert.equal(t2.e.destructionSpellSchonGewirkt(0), false);
  t2.antw.wahl = 0;
  await ausloeser(t2);
  assert.equal(angebote(t2).length, 1);
});

test('Abbruch der Zielwahl/Auswahl: keine Sperre („if you do")', async () => {
  const t = neu();
  t.antw.wahl = null;   // Spieler lehnt ab
  await ausloeser(t);
  assert.equal(angebote(t).length, 1);
  assert.equal(t.ps._destructionSpellLockTurn, undefined);
  assert.equal(t.ps.hand.length, 2);
});

test('Sperre gilt nur für Destruction Magic: andere Schulen bleiben unberührt', async () => {
  const t = neu({ hand: [ZAUBER, ZAUBER2, 'Brilliant Idea'] });
  const vorher = t.e.getBlockedSpells(0).includes('Brilliant Idea');   // evtl. aus anderen Gründen gesperrt — die Sperre darf daran nichts ändern
  t.antw.wahl = 0;
  await ausloeser(t);
  assert.equal(t.ps._destructionSpellLockTurn, t.gs.turn);
  assert.equal(t.e.getBlockedSpells(0).includes('Brilliant Idea'), vorher);
});
