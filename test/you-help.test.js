'use strict';
// You! Help!: ATK des Nutzers steigt um die gedruckte ATK eines anderen Helden — nur für seine NÄCHSTE Attack dieses Zuges (echte Engine, Hook-/Zählwege).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/you-help');

const CARD = 'You! Help!';

function neu({ atks = [60, 80, 0], hand = [CARD] } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hp, as) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp, maxHp: hp, atk: as[i], baseAtk: as[i], statuses: {} } : { name: null, hp: 0, atk: 0, baseAtk: 0 }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], players: [
    { username: 'Gegner', socketId: null, hand: [], heroes: hs(['G1', 'G2'], 300, [10, 10]),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Ich', socketId: 's1', hand: [...hand], heroes: hs(['H1', 'H2', 'H3'], 400, atks),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.promptEffectTarget = async (pi, ziele, cfg) => { prompts.push({ pi, ziele, cfg }); return [e.__wahl || ziele[0].id]; };
  return { e, gs, events, prompts, h: gs.players[1].heroes };
}
const ctxFuer = (t, nutzerIdx) => ({ _engine: t.e, gameState: t.gs, cardOwner: 1, cardHeroIdx: nutzerIdx, cardHeroOwner: 1 });
const attackeZaehlen = (t, idx, name, karte = true) => t.e.zaehleAlsArt('attack', { pi: 1, heroIdx: idx, heroOwner: 1, name, karte });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.inherentAction, true);          // „This counts as an additional Action"
  assert.ok(!S.proactivePlay && !S.isReaction, 'normale Karte, keine Reaction');
  assert.equal(typeof S.hooks.onPlay, 'function');
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 1);
  assert.match(k.effect, /^Choose another Hero you control\. The next time the user attacks this turn, its Attack stat is increased by the chosen Hero's base Attack stat\. A Hero can only be chosen by this effect once per turn\. This counts as an additional Action\.$/);
});

test('spellPlayCondition: braucht mindestens zwei lebende eigene Helden', () => {
  const t = neu();
  assert.equal(S.spellPlayCondition(t.gs, 1, t.e), true);
  t.h[1].hp = 0; t.h[2].hp = 0;
  assert.equal(S.spellPlayCondition(t.gs, 1, t.e), false);
});

test('onPlay: der Nutzer bekommt die gedruckte ATK des gewählten Helfers, Animation mit Quelle, Helfer-Liste ohne den Nutzer', async () => {
  const t = neu();
  t.e.__wahl = 'hero-1-1';                       // Helfer H2 (ATK 80)
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.deepEqual(t.prompts[0].ziele.map(z => z.id).sort(), ['hero-1-1', 'hero-1-2']);
  assert.equal(t.h[0].atk, 60 + 80);
  assert.equal(t.h[1].atk, 80, 'Helfer bleibt unverändert');
  const anim = t.events.find(([n, d]) => n === 'play_zone_animation' && d.type === 'help_link');
  assert.ok(anim);
  assert.deepEqual(anim[1].von, { owner: 1, heroIdx: 1 });
  assert.equal(anim[1].heroIdx, 0);
});

test('Helfer-ATK zählt GEDRUCKT: Ausrüstungs-/Buff-ATK des Helfers wird nicht mitgenommen', async () => {
  const t = neu();
  t.h[1].atk = 80 + 30;                           // +30 aus Ausrüstung o. Ä.
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(t.h[0].atk, 60 + 80);
});

test('Die Karte verbraucht ihre eigene Gabe nicht; die NÄCHSTE andere Attack tut es', async () => {
  const t = neu();
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  await attackeZaehlen(t, 0, CARD);               // die Karte selbst wird als Attack gezählt
  assert.equal(t.h[0].atk, 140, 'Gabe steht noch');
  await attackeZaehlen(t, 1, 'Quick Attack');     // ein ANDERER Held greift an
  assert.equal(t.h[0].atk, 140, 'fremde Attack verbraucht nichts');
  await attackeZaehlen(t, 0, 'Quick Attack');     // die nächste Attack des Nutzers
  assert.equal(t.h[0].atk, 60, 'Gabe aufgebraucht');
  await attackeZaehlen(t, 0, 'Quick Attack');
  assert.equal(t.h[0].atk, 60);
});

test('afterSpellResolved mit Attack-Daten (Surprise-Attack/Effekt als Attack) beendet die Gabe ebenfalls', async () => {
  const t = neu();
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  await t.e.runHooks('afterSpellResolved', { spellName: 'Assault for Teocuilatl', spellCardData: { name: 'Assault for Teocuilatl', cardType: 'Attack', level: 1 }, heroIdx: 0, heroOwner: 1, casterIdx: 1, damageTargets: [] });
  assert.equal(t.h[0].atk, 60);
});

test('Ein Spell des Nutzers verbraucht die Gabe nicht (nur Attacks)', async () => {
  const t = neu();
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  await t.e.zaehleAlsArt('spell', { pi: 1, heroIdx: 0, heroOwner: 1, name: 'Fireball', karte: true });
  await t.e.runHooks('afterSpellResolved', { spellName: 'Fireball', spellCardData: { name: 'Fireball', cardType: 'Spell', level: 1 }, heroIdx: 0, heroOwner: 1, casterIdx: 1, damageTargets: [] });
  assert.equal(t.h[0].atk, 140);
});

test('Zwei Kopien stapeln sich auf DIESELBE nächste Attack', async () => {
  const t = neu({ atks: [60, 80, 40] });
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  await attackeZaehlen(t, 0, CARD);
  t.e.__wahl = 'hero-1-2';
  await S.hooks.onPlay(ctxFuer(t, 0));
  await attackeZaehlen(t, 0, CARD);
  assert.equal(t.h[0].atk, 60 + 80 + 40);
  await attackeZaehlen(t, 0, 'Quick Attack');
  assert.equal(t.h[0].atk, 60);
});

test('Unbenutzt: die Gabe läuft am Ende des Zuges aus', async () => {
  const t = neu();
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(t.h[0].atk, 140);
  t.gs.turn = 4; t.gs.activePlayer = 0;           // Beginn des Gegnerzuges = Ende dieses Zuges
  await t.e._processBuffExpiry();
  assert.equal(t.h[0].atk, 60);
});

test('Abbruch der Helferwahl: nichts passiert, Karte gilt als abgebrochen', async () => {
  const t = neu();
  t.e.promptEffectTarget = async () => [];
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.h[0].atk, 60);
});

test('Ohne anderen lebenden Helden: abgebrochen', async () => {
  const t = neu();
  t.h[1].hp = 0; t.h[2].hp = 0;
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(t.gs._spellCancelled, true);
});

test('Helfer ohne ATK: kein Bonus, kein Fehler', async () => {
  const t = neu({ atks: [60, 80, 0] });
  t.e.__wahl = 'hero-1-2';
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(t.h[0].atk, 60);
});

test('CPU: wählt den Helfer mit der höchsten gedruckten ATK', () => {
  const t = neu();
  const ziele = t.e.getControlledHeroTargets(1).filter(z => z.heroIdx !== 0);
  assert.deepEqual(S.cpuResponse(t.e, 'effectTarget', { validTargets: ziele }), ['hero-1-1']);
});

test('Ein Held kann pro Zug nur EINMAL als Helfer gewählt werden (auch von einem anderen Nutzer/einer anderen Kopie)', async () => {
  const t = neu({ atks: [60, 80, 40] });
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(t.h[0].atk, 140);
  // zweite Kopie, gleicher Nutzer: H2 fehlt in der Auswahl, nur H3 bleibt
  t.e.__wahl = null;
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.deepEqual(t.prompts[1].ziele.map(z => z.id), ['hero-1-2']);
  assert.equal(t.h[0].atk, 180);
  // dritte Kopie, anderer Nutzer (H3): H2 ist gesperrt, H1 frei
  await S.hooks.onPlay(ctxFuer(t, 2));
  assert.deepEqual(t.prompts[2].ziele.map(z => z.id), ['hero-1-0']);
});

test('Alle Helfer verbraucht: nicht spielbar bzw. abgebrochen; nächster Zug: wieder frei', async () => {
  const t = neu({ atks: [60, 80, 0] });
  t.h[2].hp = 0;                                   // nur H1 + H2 leben
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.equal(S.spellPlayCondition(t.gs, 1, t.e), true, 'mit H1 als Nutzer und H2 … H2 ist gesperrt, aber H1 ist als Helfer frei');
  await S.hooks.onPlay(ctxFuer(t, 0));              // Nutzer H1 hat keinen freien Helfer mehr
  assert.equal(t.gs._spellCancelled, true);
  t.gs._spellCancelled = false;
  t.gs.turn += 2;                                  // neuer eigener Zug
  t.e.__wahl = 'hero-1-1';
  await S.hooks.onPlay(ctxFuer(t, 0));
  assert.notEqual(t.gs._spellCancelled, true);
});
