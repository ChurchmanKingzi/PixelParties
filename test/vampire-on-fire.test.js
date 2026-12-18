'use strict';
// Vampire on Fire: Hand-Reaktion „would add 1 or more cards from anywhere to their hand → delete those cards instead". Echte Engine, zentrales Hand-Zugangs-Tor (`engine.handZugangErsatz`, Hook `onHandZugangVorab`):
// Deck-Suche, Ablage-Rückholung, Eigenbau-Tutoren (`handZugang`), Bounce (Brett → Hand) — Ziehen und Tokens nicht.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/vampire-on-fire');

const CARD = 'Vampire on Fire';

function neu({ vampire = true, p0 = {}, p1 = {} } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hp) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp, maxHp: hp, atk: 50, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs(['H1', 'H2'], 400),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], ...p0 },
    { username: 'Vampir', socketId: null, hand: vampire ? [CARD] : [], heroes: hs(['G1', 'G2'], 300),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], ...p1 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._canHeroActivateSurprise = () => true;
  e.heroMeetsLevelReq = () => true;
  e.promptGeneric = async (pi, d) => {
    prompts.push([pi, d.type, d.title]);
    if (d.type === 'optionPicker') return { optionId: 'hero-0' };
    if (d.type === 'cardGallery') return { cardName: d.cards[0].name };
    return true;
  };
  return { e, gs, events, prompts };
}
const P0 = (t) => t.gs.players[0], P1 = (t) => t.gs.players[1];
const hatAnim = (t) => t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'vampire_fire');

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.isReaction, true);
  assert.equal(S.canActivate(), false);
  assert.equal(S.ersetztHandZugang, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 1); assert.equal(k.spellSchool1, 'Decay Magic');
  assert.equal(k.effect, 'Play this card immediately when your opponent would add 1 or more cards from anywhere to their hand. Delete those cards instead.');
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /von irgendwoher seiner Hand hinzufügen würde\. Lösche diese Karten stattdessen\.$/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Vampire_on_Fire');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Vampire_on_Fire.png')));
  const sfx = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-shared.jsx'), 'utf8');
  assert.match(sfx, /vampire_fire: \[/);
  const fx = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-fx-127.jsx'), 'utf8');
  assert.match(fx, /ppFxUeberschreiben\('vampire_fire'/);
  assert.match(fx, /teppes-the-deepsea-vampire/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build.js'), 'utf8'), /'app-fx-127'/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'), /app-fx-127\.js/);
});

test('Deck-Suche des Gegners: die Karte wird aus dem Deck GELÖSCHT, nie auf die Hand gelegt; Vampire on Fire geht in die Ablage', async () => {
  const t = neu({ p0: { mainDeck: ['Fireball', 'Heal'] } });
  const r = await t.e.actionAddCardFromDeckToHand(0, 'Fireball', { source: 'Magnetic Potion', reveal: false });
  assert.ok(r, 'truthy: der Effekt „hat gesucht"');
  assert.deepEqual(P0(t).hand, []);
  assert.deepEqual(P0(t).mainDeck, ['Heal']);
  assert.deepEqual(P0(t).deletedPile, ['Fireball']);
  assert.deepEqual(P1(t).hand, []);
  assert.ok(P1(t).discardPile.includes(CARD));
  assert.ok(hatAnim(t));
});

test('Das Bild spielt AUF der gelöschten Karte: Ablage-Stapel, Brett-Zone, Deck', async () => {
  const t = neu({ p0: { discardPile: ['Fireball'], mainDeck: ['Heal'] } });
  await t.e.addCardFromDiscardToHand(0, 'Fireball', 0, { source: 'A' });
  let d = t.events.find(([n, x]) => n === 'play_zone_animation' && x.type === 'vampire_fire')[1];
  assert.deepEqual([d.zoneType, d.pile, d.owner], ['pile', 'discard', 0]);
  const t2 = neu();
  P0(t2).supportZones[1][2] = ['Spearman'];
  const inst = t2.e._trackCard('Spearman', 0, 'support'); inst.heroIdx = 1; inst.zoneSlot = 2;
  await t2.e.actionMoveCard(inst, 'hand', -1, -1, { source: 'Bounce' });
  d = t2.events.find(([n, x]) => n === 'play_zone_animation' && x.type === 'vampire_fire')[1];
  assert.deepEqual([d.owner, d.heroIdx, d.zoneSlot, d.zoneType], [0, 1, 2, undefined]);
});

test('Ohne Vampire on Fire beim Gegner: normales Hinzufügen, kein Fenster', async () => {
  const t = neu({ vampire: false, p0: { mainDeck: ['Fireball'] } });
  await t.e.actionAddCardFromDeckToHand(0, 'Fireball', { source: 'X', reveal: false });
  assert.deepEqual(P0(t).hand, ['Fireball']);
  assert.deepEqual(P0(t).deletedPile, []);
  assert.equal(hatAnim(t), false);
});

test('Eigene Vampire on Fire reagiert nicht auf MEIN eigenes Hinzufügen (nur „your opponent")', async () => {
  const t = neu({ vampire: false, p0: { mainDeck: ['Fireball'], hand: [CARD] } });
  await t.e.actionAddCardFromDeckToHand(0, 'Fireball', { source: 'X', reveal: false });
  assert.deepEqual(P0(t).hand, [CARD, 'Fireball']);
  assert.deepEqual(P0(t).deletedPile, []);
});

test('Rückholung aus der Ablage: gelöscht statt auf die Hand', async () => {
  const t = neu({ p0: { discardPile: ['Fireball', 'Heal'] } });
  const r = await t.e.addCardFromDiscardToHand(0, 'Fireball', 0, { source: 'Boomerang' });
  assert.equal(r, null);
  assert.deepEqual(P0(t).hand, []);
  assert.deepEqual(P0(t).discardPile, ['Heal']);
  assert.deepEqual(P0(t).deletedPile, ['Fireball']);
  assert.ok(P1(t).discardPile.includes(CARD));
});

test('Eigenbau-Tutor (`handZugang`, Karte schon aus dem Deck genommen): gelöscht statt Hand — in den Gelöscht-Stapel des Besitzers', async () => {
  const t = neu();
  const inst = await t.e.handZugang(0, 'Fireball', { von: 'deck', source: 'Gate to the Armory' });
  assert.equal(inst, null);
  assert.deepEqual(P0(t).hand, []);
  assert.deepEqual(P0(t).deletedPile, ['Fireball']);
});

test('Gelöscht-Stapel / Potion Deck (`addFromPileToHand`): Potion Deck → gelöscht; die Karte im Gelöscht-Stapel bleibt dort', async () => {
  const t = neu({ p0: { potionDeck: ['Healing Potion'], deletedPile: ['Cure'] } });
  assert.equal(await t.e.addFromPileToHand(0, 'potionDeck', 'Healing Potion', { source: 'Philosopher\'s Stone' }), true);
  assert.deepEqual(P0(t).potionDeck, []);
  assert.deepEqual(P0(t).deletedPile, ['Cure', 'Healing Potion']);
  assert.deepEqual(P0(t).hand, []);
  const t2 = neu({ p0: { deletedPile: ['Cure'] } });
  assert.equal(await t2.e.addFromPileToHand(0, 'deleted', 'Cure', { source: 'Reunion' }), true);
  assert.deepEqual(P0(t2).deletedPile, ['Cure']);
  assert.deepEqual(P0(t2).hand, []);
});

test('Ein Fenster je Wirkung: zwei Karten derselben Quelle → EIN Angebot, beide gelöscht', async () => {
  const t = neu({ p0: { mainDeck: ['Fireball', 'Heal', 'Cure'] } });
  await t.e.actionAddCardFromDeckToHand(0, 'Fireball', { source: 'Search', reveal: false });
  await t.e.actionAddCardFromDeckToHand(0, 'Heal', { source: 'Search', reveal: false });
  assert.deepEqual(P0(t).deletedPile, ['Fireball', 'Heal']);
  assert.equal(P1(t).discardPile.filter(c => c === CARD).length, 1, 'Vampire on Fire nur einmal gespielt');
  const anims = t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'vampire_fire').map(([, d]) => d);
  assert.equal(anims.length, 2, 'das Bild spielt auf JEDER ersetzten Karte');
  for (const d of anims) assert.deepEqual([d.zoneType, d.pile, d.owner], ['pile', 'deck', 0]);
  // eine ANDERE Wirkung nach dem Ende der Kette: Vampire on Fire ist verbraucht → normales Hinzufügen
  await t.e._runPostChainActions?.();
  await t.e.actionAddCardFromDeckToHand(0, 'Cure', { source: 'Anderes', reveal: false });
  assert.deepEqual(P0(t).hand, ['Cure']);
});

test('Ziehen ist kein Hinzufügen: kein Fenster, Karte auf der Hand, Vampire on Fire bleibt', async () => {
  const t = neu({ p0: { mainDeck: ['Fireball', 'Heal'] } });
  await t.e.actionDrawCards(0, 1);
  assert.deepEqual(P0(t).hand, ['Fireball']);
  assert.deepEqual(P1(t).hand, [CARD]);
  assert.equal(hatAnim(t), false);
});

test('Bounce (Brett → Hand): die Kreatur wird gelöscht statt zurück auf die Hand', async () => {
  const t = neu();
  P0(t).supportZones[0][0] = ['Spearman'];
  const inst = t.e._trackCard('Spearman', 0, 'support');
  inst.heroIdx = 0; inst.zoneSlot = 0;
  await t.e.actionMoveCard(inst, 'hand', -1, -1, { source: 'Dive Down' });
  assert.deepEqual(P0(t).hand, []);
  assert.deepEqual(P0(t).deletedPile, ['Spearman']);
  assert.ok(P1(t).discardPile.includes(CARD));
});

test('Echtes Reaktionsfenster: ohne Spieler-Antwort der Hand-Reaktion (z. B. keine Hero-Stufe) wird nicht ersetzt', async () => {
  const t = neu({ p0: { mainDeck: ['Fireball'] } });
  t.e.heroMeetsLevelReq = () => false;
  t.e._canHeroActivateSurprise = () => false;
  await t.e.actionAddCardFromDeckToHand(0, 'Fireball', { source: 'X', reveal: false });
  assert.deepEqual(P0(t).hand, ['Fireball']);
  assert.deepEqual(P1(t).hand, [CARD]);
});

test('Sichtbarkeit (Deepsea-Bounce): die gebouncte Kreatur steht während des Fensters noch auf dem Brett; danach fliegt sie in den Gelöscht-Stapel — kein Flug aufs Hand-Fach', async () => {
  const Deep = require('../cards/effects/_deepsea-shared');
  const t = neu();
  P0(t).supportZones[0][0] = ['Spearman'];
  const inst = t.e._trackCard('Spearman', 0, 'support');
  inst.heroIdx = 0; inst.zoneSlot = 0;
  let amBoard = null;
  const alt = t.e._broadcastEvent;
  t.e._broadcastEvent = (n, d) => { if (n === 'play_zone_animation' && d.type === 'vampire_fire') amBoard = [...P0(t).supportZones[0][0]]; alt(n, d); };
  await Deep.returnSupportCreatureToHand(t.e, inst, 'Test Bounce', { sourceOwner: 0 });
  assert.deepEqual(amBoard, ['Spearman'], 'die Kreatur war beim Auslösen noch sichtbar');
  assert.deepEqual(P0(t).deletedPile, ['Spearman']);
  assert.deepEqual(P0(t).hand, []);
  const fluege = t.events.filter(([n]) => n === 'play_pile_transfer').map(([, d]) => `${d.from}>${d.to}`);
  assert.ok(fluege.includes('support>deleted'), JSON.stringify(fluege));
  assert.equal(fluege.includes('support>hand'), false, JSON.stringify(fluege));
  assert.equal(fluege.filter(f => f === 'support>deleted').length, 1, 'genau ein Flug in den Gelöscht-Stapel');
});

test('Sichtbarkeit (`handZugangFenster` nach dem Entnehmen): die Brettkarte wird für die Dauer des Fensters wieder eingesetzt', async () => {
  const t = neu();
  P0(t).abilityZones[0][0] = [];
  const inst = t.e._trackCard('Spearman', 0, 'support');
  inst.heroIdx = 0; inst.zoneSlot = 1;
  // der Aufrufer hat den Namen schon aus der Zone genommen
  let amBoard = null;
  const alt = t.e._broadcastEvent;
  t.e._broadcastEvent = (n, d) => { if (n === 'play_zone_animation' && d.type === 'vampire_fire') amBoard = [...P0(t).supportZones[0][1]]; alt(n, d); };
  const r = await t.e.handZugangFenster(0, 'Spearman', { von: 'brett', brettInst: inst, source: 'X' });
  assert.equal(r, null);
  assert.deepEqual(amBoard, ['Spearman']);
  assert.deepEqual(P0(t).supportZones[0][1], [], 'danach wieder entnommen');
  assert.deepEqual(P0(t).deletedPile, ['Spearman']);
});

// ── Echter Spielweg (server.js `doPlaySpell`): „Gate to the Armory" holt über `handZugangFenster` (früher `handZugangSync`) einen Artifact aus dem Deck ──
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, 'vampire-on-fire.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Spielweg: Gate to the Armory — ohne Vampire on Fire kommt der Artifact auf die Hand, mit ihr wird er gelöscht (Fenster im echten Ablauf)', () => {
  assert.ok(E, 'Spielweg lief nicht: ' + (r.stderr || '').slice(-500));
  assert.deepEqual(E.ohne.handA, ['Boomerang']);
  assert.deepEqual(E.ohne.geloeschtA, []);
  assert.deepEqual(E.mit.handA, []);
  assert.deepEqual(E.mit.geloeschtA, ['Boomerang']);
  assert.deepEqual(E.mit.ablageB, ['Vampire on Fire']);
  assert.deepEqual(E.mit.fragen.slice(-1), ['Vampire on Fire']);
});

test('Alle Hand-Zugangs-Wege der Kartenskripte laufen über das Tor: kein `handZugangSync` mehr für echte Zugänge (nur Rückgabe/Durchgang/Platzhalter-Korrektur)', () => {
  const dir = path.join(__dirname, '..', 'cards', 'effects');
  const erlaubt = new Set(['_zwei-shared.js']);   // Platzhalter-Fehlbuchung korrigieren: kein Zugang
  const offen = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.js') || f === '_engine.js' || erlaubt.has(f)) continue;
    fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => {
      if (/engine\.handZugangSync\(/.test(l) && !/^\s*\/\//.test(l) && !/'rueckgabe'|'transit'/.test(l)) offen.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(offen, [], 'handZugangSync ohne Tor — `await engine.handZugangFenster(…)` benutzen (Vampire on Fire)');
});
