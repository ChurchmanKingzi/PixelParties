'use strict';
// Search for the Leader (Spell, Magic Arts Lv1) — „Attach up to 3 copies of Leadership from your hand to a Hero that is not the user as additional attachments. This counts as an
// additional Action. If the target is Frozen, you may attach copies of Leadership from your deck as well." Alle Kopien an DENSELBEN Helden, auch ein gegnerischer.
// Echte Engine: Zielwahl (nie der Anwender, auch Gegner), Menge/Quelle (Hand, bei Frozen auch Deck), Stapel-Obergrenze 3, Resistance, Abbruch, Ereignis für die Animation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/search-for-the-leader');

const CARD = 'Search for the Leader';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ hand = 3, deck = 0, frozen = false, stapel = 0 } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp = 600) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [CARD, ...Array(hand).fill('Leadership')], heroes: [held('I0'), held('I1'), { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...Array(deck).fill('Leadership'), 'Fireball', 'Fireball'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('I1', 0, 'hero', 1); e._trackCard('G0', 1, 'hero', 0);
  e._trackCard(CARD, 0, 'hand', -1, -1);
  for (let i = 0; i < hand; i++) e._trackCard('Leadership', 0, 'hand', -1, -1);
  if (frozen) gs.players[1].heroes[0].statuses.frozen = { duration: 2 };
  if (stapel > 0) { for (let i = 0; i < stapel; i++) gs.players[0].abilityZones[1][0].push('Leadership'); }
  const t = { e, gs, ereignisse, ziel: null, zielFragen: 0, kombiFragen: 0, galerie: null, antwort: null, cancelZiel: false, cancelKombi: false };
  e.promptEffectTarget = async (_pi, liste) => {
    t.zielFragen++; t.zielListe = liste;
    if (t.cancelZiel) return [];
    const z = t.ziel != null ? liste.find(x => x.id === t.ziel) : liste[0];
    return z ? [z.id] : [];
  };
  e.promptGeneric = async (_pi, o) => {
    if (o.type === 'cardGalleryMulti') {
      // Galerie der einzelnen Kopien: Standard = wie die CPU (so viele wie möglich, Hand zuerst); t.antwort überschreibt (Indizes) oder liefert Rohantwort
      t.kombiFragen++; t.galerie = o;
      if (t.cancelKombi) return { cancelled: true };
      if (t.antwort) return typeof t.antwort === 'function' ? t.antwort(o) : t.antwort;
      const idx = o.cards.map((_, i) => i).slice(0, o.selectCount);
      return { selectedCards: idx.map(i => o.cards[i].name), selectedIndices: idx };
    }
    return { confirmed: true };
  };
  t.spiele = async (casterIdx = 0) => { const ctx = { _engine: e, cardOwner: 0, cardHeroIdx: casterIdx, cardHeroOwner: 0 }; await script.hooks.onPlay(ctx); return ctx; };
  return t;
}
const stapelVon = (gs, seite, heroIdx) => gs.players[seite].abilityZones[heroIdx].filter(z => z[0] === 'Leadership').map(z => z.length).reduce((a, b) => a + b, 0);

test('Kartendaten: Text und Skript-Vertrag', () => {
  const c = karte(CARD);
  assert.equal(c.cardType, 'Spell');
  assert.match(c.effect, /Attach up to 3 copies of Leadership from your hand to a Hero that is not the user as additional attachments/);
  assert.match(c.effect, /attach copies of Leadership from your deck as well/);
  assert.equal(script.inherentAction, true);
  assert.equal(script.requiresTarget, true);
  assert.equal(typeof script.spellPlayCondition, 'function');
});

test('Ein möglicher Kandidat (der andere eigene Held ist KO / Anwender ausgenommen): drei Kopien aus der Hand an den Gegner-Held, ohne Dialog, wenn es nur ein Ziel gibt', async () => {
  const t = neu({ hand: 3 });
  t.gs.players[0].heroes[1] = { name: null, hp: 0 };   // kein eigener zweiter Held → einziges Ziel: G0
  await t.spiele(0);
  assert.equal(t.zielFragen, 0);
  assert.equal(stapelVon(t.gs, 1, 0), 3);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 0);
});

test('Zwei Ziele: Zielwahl; der Anwender steht nicht zur Wahl, ein Gegner-Held schon', async () => {
  const t = neu({ hand: 3 });
  await t.spiele(0);
  assert.equal(t.zielFragen, 1);
  const ids = t.zielListe.map(x => x.id).sort();
  assert.deepEqual(ids, ['hero-0-1', 'hero-1-0']);
  assert.ok(!ids.includes('hero-0-0'));
});

test('Alle drei Kopien landen am gewählten eigenen Helden (nicht am Anwender), Ereignis für die Animation', async () => {
  const t = neu({ hand: 3 });
  t.ziel = 'hero-0-1';
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 0, 1), 3);
  assert.equal(stapelVon(t.gs, 0, 0), 0);
  assert.equal(t.kombiFragen, 1);   // 3 Kopien → Galerie der einzelnen Kopien (Standard: alle)
  const ev = t.ereignisse.find(([n]) => n === 'play_search_leader');
  assert.ok(ev);
  assert.deepEqual(ev[1], { owner: 0, heroIdx: 0, target: { owner: 0, heroIdx: 1 } });
  assert.equal(t.ereignisse.filter(([n]) => n === 'ability_activated').length, 3);
});

test('Gegnerischer Held als Ziel: Kopien aus MEINER Hand an seine Ability Zone', async () => {
  const t = neu({ hand: 2 });
  t.ziel = 'hero-1-0';
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 1, 0), 2);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 0);
  assert.deepEqual(t.ereignisse.find(([n]) => n === 'play_search_leader')[1].target, { owner: 1, heroIdx: 0 });
});

test('Galerie: weniger als alle Kopien anklicken', async () => {
  const t = neu({ hand: 3 });
  t.ziel = 'hero-0-1'; t.antwort = { selectedCards: ['Leadership'], selectedIndices: [2] };   // nur die dritte Kopie
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 0, 1), 1);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 2);
});

test('Nur eine Kopie in der Hand: keine Galerie', async () => {
  const t = neu({ hand: 1 });
  t.ziel = 'hero-0-1';
  await t.spiele(0);
  assert.equal(t.kombiFragen, 0);
  assert.equal(stapelVon(t.gs, 0, 1), 1);
});

test('Ziel ohne Frozen: Deck-Kopien zählen nicht', async () => {
  const t = neu({ hand: 1, deck: 2 });
  t.ziel = 'hero-1-0';
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 1, 0), 1);
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === 'Leadership').length, 2);
});

test('Frozen-Ziel: Deck-Kopien dürfen zusätzlich angelegt werden (Hand + Deck, höchstens 3)', async () => {
  const t = neu({ hand: 1, deck: 3, frozen: true });
  t.ziel = 'hero-1-0';
  await t.spiele(0);
  assert.deepEqual(t.galerie.cards.map(c => c.source), ['hand', 'deck', 'deck', 'deck']);   // je Kopie ein Eintrag, Quelle sichtbar
  assert.equal(t.galerie.selectCount, 3);
  assert.deepEqual(t.galerie.sourceMax, { hand: 1, deck: 3 });
  assert.ok(!t.galerie.exclusiveSources);   // Hand und Deck dürfen gemischt werden
  assert.equal(stapelVon(t.gs, 1, 0), 3);   // Standard: 1 Hand + 2 Deck
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === 'Leadership').length, 1);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 0);
});

test('Galerie: Auswahl aus Hand UND Deck per Klick zusammenstellen (zwei Deck-Kopien, keine aus der Hand)', async () => {
  const t = neu({ hand: 2, deck: 3, frozen: true });
  t.ziel = 'hero-1-0'; t.antwort = { selectedCards: ['Leadership', 'Leadership'], selectedIndices: [4, 2] };   // Einträge: h h d d d → zwei Deck-Kopien
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 1, 0), 2);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 2);
  assert.equal(t.gs.players[0].mainDeck.filter(n => n === 'Leadership').length, 1);
});

test('Galerie: ungültige Antwort (zu viele, doppelter oder fremder Index, leer) legt nichts an und bricht den Zauber ab', async () => {
  for (const antwort of [
    { selectedIndices: [0, 1, 2, 3] }, { selectedIndices: [0, 0] }, { selectedIndices: [9] }, { selectedCards: [], selectedIndices: [] }, null,
  ]) {
    const t = neu({ hand: 3, stapel: 1 });   // Platz für 2
    t.ziel = 'hero-0-1'; t.antwort = antwort ?? { cancelled: true };
    const ctx = await t.spiele(0);
    assert.equal(stapelVon(t.gs, 0, 1), 1, JSON.stringify(antwort));
    assert.equal(t.gs._spellCancelled, true);
    assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 3);
  }
});

test('Deck-Kopien fliegen vom DECK direkt in die Ability Zone des Ziels (nicht über die Hand); Hand-Kopien von der Hand', async () => {
  const t = neu({ hand: 1, deck: 2, frozen: true });
  t.ziel = 'hero-1-0';
  await t.spiele(0);
  const namen = t.ereignisse.map(([n]) => n);
  const decks = t.ereignisse.filter(([n]) => n === 'deck_to_ability_animation').map(([, d]) => d);
  assert.equal(decks.length, 2);
  for (const d of decks) {
    assert.equal(d.source, 'deck'); assert.equal(d.owner, 0); assert.equal(d.destOwner, 1); assert.equal(d.heroIdx, 0); assert.equal(d.cardName, 'Leadership');
  }
  assert.equal(namen.filter(n => n === 'hand_to_board_fly').length, 1);   // nur die Hand-Kopie
  assert.ok(!namen.includes('deck_search_add'));                            // kein Deck→Hand-Flug
  assert.equal(stapelVon(t.gs, 1, 0), 3);
});

test('Direkt vom Deck anlegen (keine Handkopie): nur der Deck→Zone-Flug, kein Flug von der Hand', async () => {
  const t = neu({ hand: 0, deck: 2, frozen: true });
  t.ziel = 'hero-1-0';
  await t.spiele(0);
  const namen = t.ereignisse.map(([n]) => n);
  assert.equal(namen.filter(n => n === 'deck_to_ability_animation').length, 2);
  assert.ok(!namen.includes('hand_to_board_fly'));
  assert.equal(stapelVon(t.gs, 1, 0), 2);
});

test('Frozen-Ziel ohne Handkopien: nur aus dem Deck', async () => {
  const t = neu({ hand: 0, deck: 2, frozen: true });
  t.ziel = 'hero-1-0';
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 1, 0), 2);
});

test('Stapel-Obergrenze: ein Held mit Leadership Lv 2 nimmt nur noch eine Kopie', async () => {
  const t = neu({ hand: 3, stapel: 2 });
  t.ziel = 'hero-0-1';
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 0, 1), 3);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 2);
});

test('Abbruch der Zielwahl oder der Mengenwahl: Zauber zurück auf die Hand, nichts angelegt', async () => {
  const t = neu({ hand: 3 });
  t.cancelZiel = true;
  const ctx = await t.spiele(0);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(stapelVon(t.gs, 0, 1) + stapelVon(t.gs, 1, 0), 0);
  const t2 = neu({ hand: 3 });
  t2.ziel = 'hero-0-1'; t2.cancelKombi = true;
  await t2.spiele(0);
  assert.equal(t2.gs._spellCancelled, true);
  assert.equal(stapelVon(t2.gs, 0, 1), 0);
  void ctx;
});

test('Resistance des Ziels: nichts angelegt, Animation läuft trotzdem, Kopien bleiben in der Hand', async () => {
  const t = neu({ hand: 2 });
  t.ziel = 'hero-1-0';
  t.e.abilityAnlegenDurchResistanceBlockiert = async () => true;
  await t.spiele(0);
  assert.equal(stapelVon(t.gs, 1, 0), 0);
  assert.equal(t.gs.players[0].hand.filter(n => n === 'Leadership').length, 2);
  assert.ok(t.ereignisse.find(([n]) => n === 'play_search_leader'));
});

test('spellPlayCondition: ohne Leadership in Hand/Deck nicht spielbar, mit Kopie und Ziel schon', () => {
  const t = neu({ hand: 0, deck: 0 });
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), false);
  const t2 = neu({ hand: 1 });
  assert.equal(script.spellPlayCondition(t2.gs, 0, t2.e), true);
  const t3 = neu({ hand: 0, deck: 2 });   // Deck zählt nur bei einem gefrorenen Ziel
  assert.equal(script.spellPlayCondition(t3.gs, 0, t3.e), false);
  const t4 = neu({ hand: 0, deck: 2, frozen: true });
  assert.equal(script.spellPlayCondition(t4.gs, 0, t4.e), true);
});

test('Engine: canAttachAbilityToHero mit beliebigerHeld erlaubt den Gegner-Held, ohne den Schalter nicht', () => {
  const t = neu({ hand: 1 });
  assert.equal(t.e.canAttachAbilityToHero(0, 'Leadership', 0, { heroOwner: 1, byEffect: true }), false);
  assert.equal(t.e.canAttachAbilityToHero(0, 'Leadership', 0, { heroOwner: 1, byEffect: true, beliebigerHeld: true }), true);
});

test('Verdrahtung: Client-Modul, build.js, index.html, Handler, Klänge, Sprites, Art', () => {
  const js = lies('public/app-fx-113.jsx');
  assert.match(js, /ppFx113Start/);
  assert.match(js, /PP_FX113/);
  assert.match(js, /Clausss, the No-Nonsense Cultist/);
  assert.match(js, /Unsettling Opportunist Vullary/);
  assert.match(js, /playSFX/);
  assert.match(lies('scripts/build.js'), /'app-fx-113'/);
  assert.match(lies('public/index.html'), /app-fx-113\.js/);
  const ab = lies('public/app-board.jsx');
  assert.match(ab, /socket\.on\('play_search_leader', onSearchLeader\)/);
  assert.match(ab, /socket\.off\('play_search_leader', onSearchLeader\)/);
  assert.match(js, /TOTAL_MS = T_AUF \+ AUF_MS/);
  assert.match(lies('cards/effects/search-for-the-leader.js'), /ANIM_MS = 3000/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Search_for_the_Leader.png')));
});
