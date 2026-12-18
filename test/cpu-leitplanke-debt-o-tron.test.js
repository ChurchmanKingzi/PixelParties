'use strict';
// Spielgestalter 15.12.2026 (Maisies Debt-O-Tron-Deck): Die CPU spielte nie ein Modell, weil sie nie ins Minus ging.
//  · Schulden erst nach der Action (Kent sperrt Actions im Minus), Damage Fees am Wert-Gate vorbei, wenn die Schulden etwas öffnen.
//  · Kein Gold horten (Trade/Adventurousness), Missing Parts bei voller Schuld, Loan Shredder zur rechten Zeit.
//  · Der Artefakt-Planer der CPU prüft das Gate der Modelle („only while you have less than 0 Gold").
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-debt-o-tron');

const DF = 'Debt-O-Tron Damage Fees';
const PRINTER = 'Debt-O-Tron Model Money Printer';
const PARTS = 'Debt-O-Tron Model Missing Parts';
const SHREDDER = 'Debt-O-Tron Model Loan Shredder';

// Held 0 Kent, Held 1 Heinz, Held 2 Dajan. `brett`: Modelle auf Held 1, Zonen 0.. .
function neu({ hand = [DF, PRINTER, 'Inventing'], gold = 0, phase = 2, brett = [], kent = true } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen) => namen.map(name => ({ name, hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const eigene = hs([kent ? 'Kent, the Indebted Apprentice' : 'Legendary Explorer Dajan', 'Visionary Genius Heinz', 'Legendary Explorer Dajan']);
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: eigene,
      abilityZones: [leer(), leer(), leer()],
      supportZones: [leer(), [brett.slice(0, 1), brett.slice(1, 2), brett.slice(2, 3)], leer()], surpriseZones: [[], [], []],
      mainDeck: [DF, PRINTER, 'Trade'], discardPile: [], deletedPile: [], gold },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(['Barker, the Monster Tamer', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer']),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  brett.forEach((n, z) => { e._trackCard(n, 0, 'support', 1, z).turnPlayed = 2; });
  return e;
}
const art = (cardName) => ({ art: 'artefakt', cardName });
const eff = (cardName) => ({ art: 'kreaturEffekt', cardName, heroIdx: 1 });

test('gilt für Decks mit Kent oder Debt-O-Trons', () => {
  assert.equal(LP.gilt(neu(), 0), true);
  assert.equal(LP.gilt(neu(), 1), false);
});

test('Schulden erst nach der Action: Damage Fees in Main Phase 1 gesperrt, in Main Phase 2 mit Vorrang', () => {
  const m1 = neu();
  assert.equal(LP.schuldenErlaubt(m1, 0), false);
  assert.equal(LP.veto(m1, 0, art(DF)), true, 'Kent: Minus sperrt die Action');
  assert.equal(LP.vorrang(m1, 0, art(DF)), 0);
  const m2 = neu({ phase: 4 });
  assert.equal(LP.veto(m2, 0, art(DF)), false);
  assert.equal(LP.dfJetzt(m2, 0), true, 'Money Printer der Hand wird spielbar');
  assert.equal(LP.vorrang(m2, 0, art(DF)), 1);
  // Ausnahmen: kein Kent, Flashbang, schon im Minus.
  assert.equal(LP.veto(neu({ kent: false }), 0, art(DF)), false);
  const f = neu();
  f.gs.players[0]._flashbangedDebuff = true;
  assert.equal(LP.veto(f, 0, art(DF)), false);
  assert.equal(LP.veto(neu({ gold: -10 }), 0, art(DF)), false);
});

test('Damage Fees ohne Grund: kein Vorrang (kein Modell, das spielbar würde, kein Auslöser, oder Gold bleibt ≥ 0)', () => {
  assert.equal(LP.vorrang(neu({ phase: 4, hand: [DF, 'Inventing'] }), 0, art(DF)), 0);
  assert.equal(LP.vorrang(neu({ phase: 4, gold: 10 }), 0, art(DF)), 0, '10 Gold: Damage Fees endet bei 0');
  assert.equal(LP.vorrang(neu({ phase: 4, hand: [DF, PRINTER] }), 0, art(DF)), 0, 'keine Karte, die das Modell löschen könnte');
  // Money Printer auf dem Brett: 10 Gold Überziehung zieht eine Karte.
  assert.equal(LP.vorrang(neu({ phase: 4, hand: [DF], brett: [PRINTER] }), 0, art(DF)), 1);
  // Nur 5 Gold Überziehung: kein Zug, kein Grund.
  assert.equal(LP.vorrang(neu({ phase: 4, gold: 5, hand: [DF], brett: [PRINTER] }), 0, art(DF)), 0);
  // Schon benutzt.
  const h = neu({ phase: 4 });
  h.gs.hoptUsed[`${'debt-o-tron-damage-fees'}:0`] = 5;
  assert.equal(LP.vorrang(h, 0, art(DF)), 0);
});

test('Kein Gold horten: Trade/Adventurousness ruhen bei vollem Konto', () => {
  const trade = { art: 'faehigkeit', cardName: 'Trade', heroIdx: 2 };
  const adv = { art: 'karte', cardName: 'Adventurousness', cardType: 'AbilityAction', heroIdx: 2, zusatz: false };
  assert.equal(LP.veto(neu({ gold: 4 }), 0, trade), true);
  assert.equal(LP.veto(neu({ gold: 4 }), 0, adv), true);
  // Teures Artefakt auf der Hand, das Konto reicht (mit Kents Kredit) noch nicht: Gold sammeln.
  const teuer = neu({ gold: 20, hand: [DF, 'Vampiric Sword'] });
  assert.equal(LP.goldBedarf(teuer, 0), 30);
  assert.equal(LP.veto(teuer, 0, trade), false);
  assert.equal(LP.veto(neu({ gold: 30, hand: [DF, 'Vampiric Sword'] }), 0, trade), true);
  // Volles Konto, nichts Teures auf der Hand: kein Trade (er löscht 5 Karten des Decks).
  assert.equal(LP.veto(neu({ gold: 40, hand: ['Inventing'] }), 0, trade), true);
  // Im Minus nie: die Schuld ist der Treibstoff (auch ohne Loan Shredder und ohne Bedarf; früher stieg die CPU so aus der Schuld).
  assert.equal(LP.veto(neu({ gold: -10, hand: ['Inventing'], brett: [SHREDDER] }), 0, trade), true);
  assert.equal(LP.veto(neu({ gold: -3, hand: ['Inventing'] }), 0, trade), true);
  assert.equal(LP.veto(neu({ gold: -3, hand: [DF, 'Vampiric Sword'] }), 0, trade), true);
  // Ein Artefakt, das schon nicht mehr spielbar ist (Laser Cannon liegt), zählt nicht als Bedarf.
  const lc = neu({ gold: 10, hand: ['Future Tech Laser Cannon'], brett: ['Future Tech Laser Cannon'] });
  assert.equal(LP.goldBedarf(lc, 0), 0);
});

test('Missing Parts erst nach Damage Fees; die Schuld bleibt stehen, solange nichts sie braucht', () => {
  const e = neu({ phase: 4, gold: -10, hand: [DF, 'Inventing'], brett: [PARTS, SHREDDER] });
  assert.equal(LP.dfJetzt(e, 0), true, 'Missing Parts trifft mit mehr Schulden härter');
  assert.equal(LP.veto(e, 0, eff(PARTS)), true);
  assert.equal(LP.veto(e, 0, eff(SHREDDER)), true);
  e.gs.hoptUsed['debt-o-tron-damage-fees:0'] = 5;
  e.gs.players[0].gold = -20;
  assert.equal(LP.veto(e, 0, eff(PARTS)), false);
  assert.equal(LP.vorrang(e, 0, eff(PARTS)), 1);
  assert.equal(LP.veto(e, 0, eff(SHREDDER)), true, 'erst Missing Parts');
  e.gs.hoptUsed['debt-missing-parts:0'] = 5;
  assert.equal(LP.veto(e, 0, eff(SHREDDER)), true, 'kein Kauf, kein Gold-Effekt: die Schuld treibt Missing Parts im nächsten Zug');
  e.gs.players[0].hand.push('Pocket Catapult');
  assert.equal(LP.veto(e, 0, eff(SHREDDER)), true, '−20 mit Missing Parts: 200 Schaden je Zug sind mehr wert als der Kauf');
  e.gs.players[0].gold = -5;
  assert.equal(LP.vorrang(e, 0, eff(SHREDDER)), 1, 'Pocket Catapult wird ab 0 mit Kents Kredit bezahlbar');
  e.gs.players[0].gold = 7;
  assert.equal(LP.veto(e, 0, eff(SHREDDER)), true, 'nie bei Gold ≥ 0');
});

test('Loan Shredder in Main Phase 1 macht die Action frei (Schulden aus dem Vorzug)', () => {
  const e = neu({ phase: 2, gold: -10, hand: ['Inventing'], brett: [SHREDDER] });
  assert.equal(LP.shredderJetzt(e, 0), true);
  assert.equal(LP.vorrang(e, 0, eff(SHREDDER)), 1);
  e.gs.players[0]._kentOverdrewTurn = 5;
  assert.equal(LP.shredderJetzt(e, 0), false, 'diesen Zug überzogen: die Action bleibt gesperrt');
});

test('antwort: Money Printer zieht, Loan Shredder nur im Minus', () => {
  assert.deepEqual(LP.antwort(neu(), 0, { type: 'confirm', title: PRINTER }), { confirmed: true });
  assert.deepEqual(LP.antwort(neu({ gold: -5 }), 0, { type: 'confirm', title: SHREDDER }), { confirmed: true });
  assert.equal(LP.antwort(neu(), 0, { type: 'confirm', title: 'Trade' }), undefined);
});

test('Loan Shredder vor einem Helden-Effekt mit Goldkosten (Vena), nicht vor den Modellen der Hand', () => {
  const e = neu({ phase: 4, gold: -15, hand: ['Inventing'], brett: [SHREDDER] });
  e.gs.players[0].heroes[2].name = 'Vena, the Bounty Huntress';
  assert.equal(LP.shredderJetzt(e, 0), true, 'Vena kostet 5 Gold: ab 0 mit Kents Kredit');
  e.gs.hoptUsed['hero-effect:Vena, the Bounty Huntress:0:2'] = 5;
  assert.equal(LP.shredderJetzt(e, 0), false, 'Vena schon benutzt');
  delete e.gs.hoptUsed['hero-effect:Vena, the Bounty Huntress:0:2'];
  e.gs.players[0].hand.push(PRINTER);
  assert.equal(LP.shredderJetzt(e, 0), false, 'erst Money Printer spielen (nur im Minus spielbar)');
});

test('Loan Shredder lässt die Schuld stehen, solange Missing Parts damit mindestens 100 Schaden je Zug macht', () => {
  const e = neu({ phase: 4, gold: -9, hand: ['Inventing'], brett: [SHREDDER, PARTS] });
  e.gs.players[0].heroes[2].name = 'Vena, the Bounty Huntress';
  e.gs.hoptUsed['debt-missing-parts:0'] = 5;   // Missing Parts hat diesen Zug schon gefeuert
  assert.equal(LP.shredderJetzt(e, 0), true, '−9: 90 Schaden, Venas Schuss ist mehr wert');
  e.gs.players[0].gold = -10;
  assert.equal(LP.shredderJetzt(e, 0), false, '−10: 100 Schaden je Zug, die Schuld bleibt');
});

test('Ohne Zweck für die Action kostet Kents Sperre nichts: Schulden schon in Main Phase 1', () => {
  const e = neu({ hand: [DF, PRINTER, 'Inventing'] });
  e.gs.players[0].heroes[2].name = 'Vena, the Bounty Huntress';   // statt Dajan (dessen Effekt kostet die Action)
  assert.equal(LP.actionHatZweck(e, 0), false);
  assert.equal(LP.schuldenErlaubt(e, 0), true);
  e.gs.players[0].hand.push('Fireball');
  assert.equal(LP.actionHatZweck(e, 0), true, 'ein Spell auf der Hand');
});

test('Skull Necklace wird zuerst abgeworfen', () => {
  assert.equal(LP.abwurfWert(neu(), 0, 'Skull Necklace') < 0, true);
  assert.equal(LP.abwurfWert(neu(), 0, 'Inventing'), undefined);
});

test('Vena: 5 Gold mit Kents Kredit auch bei 0–4 Gold', () => {
  const VENA = require('../cards/effects/vena-the-bounty-huntress');
  const e = neu({ gold: 2 });
  e.gs.players[0].heroes[2].name = 'Vena, the Bounty Huntress';
  e.gs.players[1].heroes[0]._bountyBy = 0;
  assert.equal(VENA.cpuShouldUseHeroEffect(e, 0), true, 'Kent: bis zu 20 Gold mehr ausgeben');
  e.gs.players[0].heroes[0].name = 'Legendary Explorer Dajan';   // ohne Kent
  assert.equal(VENA.cpuShouldUseHeroEffect(e, 0), false);
});
