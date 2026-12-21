'use strict';
// Androphobia (Spell/Reaction, Decay Magic Lv4) — Reaktion, die als Anhängsel mit Status `androphobia` an einem FREI gewählten Helden liegt; der Wirt darf keine ANDEREN Helden als Ziel wählen.
// Echte Engine: Kartendaten, Stufensenkung, Auslöser-Bedingung, Anlegen/Ablage, Nach-Schaden-Fenster (Mensch und CPU), Zielsperre.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/androphobia');

const CARD = 'Androphobia';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

/** Spieler 0 (Ich, hat die Karte auf der Hand, Decay Magic 4) gegen Spieler 1 (Gegner); je zwei Helden. */
function neu({ hand = [CARD], cpu = false, gegnerHeld2Tot = false, volleZonen = false } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => ({ name: n, hp, maxHp: hp > 0 ? hp : 500, atk: 40, baseAtk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 4, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: hand.slice(), heroes: [held('I0', 600), held('I1', 600), { name: null, hp: 0 }],
      abilityZones: [[['Decay Magic', 'Decay Magic', 'Decay Magic', 'Decay Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: cpu ? null : 's1', hand: [], heroes: [held('G0', 600), held('G1', gegnerHeld2Tot ? 0 : 600), { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  if (volleZonen) gs.players[1].supportZones[0] = [['Shield A'], ['Shield B'], ['Shield C']];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  if (cpu) e._cpuPlayerIdx = 1;
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('I1', 0, 'hero', 1); e._trackCard('G0', 1, 'hero', 0); e._trackCard('G1', 1, 'hero', 1);
  const handInst = hand.map(n => e._trackCard(n, 0, 'hand', -1, -1));
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  const fragen = [];
  e.promptGeneric = async (pi, cfg) => { fragen.push([pi, cfg]); return { confirmed: true, value: true }; };
  e._confirmSaidYes = () => true;
  // Zielwahl des Spielers (Wirt): `t.wahl` = Id des gewählten Helden (Standard: gegnerischer Held 0), `null` = abgebrochen; `t.zielfragen` merkt Auswahlmenge und Konfiguration.
  const t = { e, gs, ereignisse, verzoegert, fragen, handInst, wahl: 'hero-1-0', zielfragen: [] };
  e.promptEffectTarget = async (pi, ziele, cfg) => { t.zielfragen.push([pi, ziele, cfg]); return t.wahl ? [t.wahl] : []; };
  return t;
}

const quelle = (extra = {}) => ({ name: 'Fireball', owner: 0, heroIdx: 0, ...extra });

test('Kartendaten: neuer Text, Karte im Atlas, Deutsch und Academy-Kopien gleich', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 4); assert.equal(k.spellSchool1, 'Decay Magic');
  assert.equal(k.effect, 'This card\'s level in your hand is reduced by the number of defeated Heroes (yours and your opponent\'s). Play this card immediately when a Hero takes damage from an Attack, Spell, or the effect of a Hero or Ability. Attach this card to any Hero as an Attachment. While this card is attached to a Hero, that Hero cannot target other Heroes with Attacks, Spells, effects or Abilities. This counts as a negative status effect.');
  const de = require('../data/i18n/de-cards.json')[CARD];
  assert.match(de.effect, /Lege diese Karte als Anhängsel an einen beliebigen Helden an\./);
  assert.match(de.effect, /Fähigkeiten als Ziel wählen\. Dies zählt als negativer Statuseffekt\.$/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) assert.ok(lies(p).includes('Attach this card to any Hero as an Attachment.'), p);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Androphobia.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Androphobia');
});

test('Skript-Verträge: Reaktion, Anhängsel mit heilbarem Status, Engine-Flags', () => {
  assert.equal(S.isAfterDamageReaction, true);
  assert.equal(S.attachesToTarget, true); assert.equal(S.firesForOpponentHeroDamage, true); assert.equal(S.cpuOpponentPass, true);
  assert.equal(S.firesOnLethalDamage, true); assert.equal(typeof S.afterDamageChoose, 'function'); assert.equal(typeof S.cpuResponse, 'function');
  assert.equal(S.attachmentStatus, 'androphobia'); assert.equal(S.countsAsNegativeStatus, true);
  assert.deepEqual(S.activeIn, ['hand', 'support']);
  const st = require('../cards/effects/_hooks').STATUS_EFFECTS.androphobia;
  assert.equal(st.negative, true); assert.equal(st.cleansable, true);
});

test('Stufe: −1 je besiegtem Helden beider Seiten, nur die Handkopie, nur „in der Hand"', () => {
  const t = neu({ gegnerHeld2Tot: true });
  const inst = t.handInst[0];
  assert.equal(S.reduceCardLevel(karte(CARD), t.e, 0, inst, 0, {}), 1);
  t.gs.players[0].heroes[1].hp = 0;                                            // auch eigene besiegte Helden zählen
  assert.equal(S.reduceCardLevel(karte(CARD), t.e, 0, inst, 0, {}), 2);
  assert.equal(S.reduceCardLevel(karte(CARD), t.e, 0, inst, 0, { pileSide: 'discard' }), 0, 'Ablage/Deck: keine Senkung');
  const brett = t.e._trackCard(CARD, 0, 'support', 0, 0);
  assert.equal(S.reduceCardLevel(karte(CARD), t.e, 0, brett, 0, {}), 0, 'Brettkopie senkt nichts');
});

test('Stufe über die Engine: Lv4 − 2 besiegte Helden = Lv2 (Hand), gedruckte Stufe in der Ablage', () => {
  const t = neu({ gegnerHeld2Tot: true });
  t.gs.players[0].heroes[1].hp = 0;
  assert.equal(t.e.effectiveCardLevel(karte(CARD), 0, { handIdx: 0, heroIdx: 0 }), 2);
  assert.equal(t.e.effectiveCardLevel(karte(CARD), 0, { heroIdx: 0, pileSide: 'discard' }), 4);
});

test('Auslöser-Bedingung: Attack/Spell/Heldeneffekt/Ability auf JEDEN Helden — nicht Kreatur, Statusschaden, ohne Wirt; CPU nur mit gegnerischem Wirt', () => {
  const t = neu();
  const feind = t.gs.players[1].heroes[0], eigen = t.gs.players[0].heroes[0];
  const bed = (ziel, hi, q, typ, pi = 0) => S.afterDamageCondition(t.gs, pi, t.e, ziel, hi, q, 100, typ);
  assert.equal(bed(feind, 0, quelle(), 'destruction_spell'), true, 'Spell');
  assert.equal(bed(feind, 0, quelle({ name: 'Cheap Shot' }), 'attack'), true, 'Attack');
  assert.equal(bed(feind, 0, { name: 'Siphem', owner: 0, heroIdx: 0 }, 'hero'), true, 'Heldeneffekt');
  assert.equal(bed(eigen, 0, { name: 'Fireball', owner: 1, heroIdx: 0 }, 'attack'), true, 'auch Treffer auf einen EIGENEN Helden bieten die Karte an (freie Wahl)');
  assert.equal(bed(feind, 0, { name: 'Burn', owner: 0 }, 'other'), false, 'Statusschaden');
  assert.equal(bed(feind, 0, quelle({ name: 'Loyal Rottweiler' }), 'creature'), false, 'Kreatur');
  feind.statuses.androphobia = { permanent: true };
  assert.equal(bed(feind, 0, quelle(), 'attack'), true, 'andere Wirte bleiben');
  for (const ps of t.gs.players) for (const h of ps.heroes) if (h.name) h.statuses.androphobia = { permanent: true };
  assert.equal(bed(feind, 0, quelle(), 'attack'), false, 'jeder Held trägt sie schon');
  for (const ps of t.gs.players) for (const h of ps.heroes) if (h.name) delete h.statuses.androphobia;
  for (const ps of t.gs.players) ps.supportZones = ps.supportZones.map(() => [['X'], ['Y'], ['Z']]);
  assert.equal(bed(feind, 0, quelle(), 'attack'), false, 'keine freie Support Zone bei irgendeinem Helden');
  const c = neu(); c.e.isCpuPlayer = (i) => i === 0;
  assert.equal(S.afterDamageCondition(c.gs, 0, c.e, c.gs.players[0].heroes[0], 0, { name: 'Fireball', owner: 1, heroIdx: 0 }, 100, 'attack'), true, 'CPU: gegnerische Wirte da');
  c.gs.players[1].supportZones = c.gs.players[1].supportZones.map(() => [['X'], ['Y'], ['Z']]);
  assert.equal(S.afterDamageCondition(c.gs, 0, c.e, c.gs.players[0].heroes[0], 0, { name: 'Fireball', owner: 1, heroIdx: 0 }, 100, 'attack'), false, 'CPU: nur eigene Wirte → nie');
});

test('Anlegen: liegt als Anhängsel am Helden, Status gesetzt, Ereignis, keine Ablage, Rückgabe true', async () => {
  const t = neu({ hand: [] });
  const feind = t.gs.players[1].heroes[0];
  const r = await S.afterDamageResolve(t.e, 0, feind, 0, quelle(), 100, 'attack', { _wahl: { owner: 1, heroIdx: 0, slotIdx: 0 } });
  assert.equal(r, true);
  assert.ok(feind.statuses.androphobia, 'Status liegt');
  assert.equal(feind.statuses.androphobia._fromAttachment, CARD);
  assert.deepEqual(t.gs.players[1].supportZones[0].map(z => z[0]), [CARD, undefined, undefined]);
  assert.equal(t.gs.players[0].discardPile.length, 0);
  assert.deepEqual(t.ereignisse.find(([n]) => n === 'play_androphobia_dread')[1], { owner: 1, heroIdx: 0 });
  assert.deepEqual(t.verzoegert, [620, 380]);
});

test('Anlegen scheitert (keine freie Zone): Rückgabe false, nichts am Helden', async () => {
  const t = neu({ hand: [], volleZonen: true });
  const feind = t.gs.players[1].heroes[0];
  assert.equal(await S.afterDamageResolve(t.e, 0, feind, 0, quelle(), 100, 'attack', { _wahl: { owner: 1, heroIdx: 0, slotIdx: 0 } }), false);
  assert.equal(await S.afterDamageResolve(t.e, 0, feind, 0, quelle(), 100, 'attack', {}), false, 'ohne Wahl: nichts');
  assert.ok(!feind.statuses.androphobia);
});

test('Heilen: Status entfernt → Karte fällt in die Ablage ihres Besitzers', async () => {
  const t = neu({ hand: [] });
  const feind = t.gs.players[1].heroes[0];
  await S.afterDamageResolve(t.e, 0, feind, 0, quelle(), 100, 'attack', { _wahl: { owner: 1, heroIdx: 0, slotIdx: 0 } });
  await t.e.removeHeroStatus(1, 0, 'androphobia');
  assert.ok(!feind.statuses.androphobia);
  assert.equal(t.gs.players[1].supportZones[0][0].length, 0, 'Karte ist weg vom Helden');
  assert.deepEqual(t.gs.players[0].discardPile, [CARD], 'in die Ablage des ursprünglichen Besitzers (Spieler 0)');
});

test('Nach-Schaden-Fenster (Mensch): Gegner des Getroffenen darf die Karte von der Hand spielen — sie landet am Helden, nicht in der Ablage', async () => {
  const t = neu();
  const feind = t.gs.players[1].heroes[0];
  feind.hp = 500;
  await t.e._checkAfterDamageHandReactions(feind, quelle(), 100, 'destruction_spell', { defeated: false });
  assert.ok(t.fragen.some(([pi, c]) => pi === 0 && c.title === CARD), 'Spieler 0 wurde gefragt');
  assert.ok(feind.statuses.androphobia, 'Status am getroffenen Helden');
  assert.equal(t.gs.players[1].supportZones[0][0][0], CARD);
  assert.deepEqual(t.gs.players[0].hand, [], 'Karte verließ die Hand');
  assert.deepEqual(t.gs.players[0].discardPile, [], 'nicht in der Ablage');
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_pile_transfer').length, 0, 'kein Ablage-Flug');
});

test('Freie Wahl: der Wirt muss NICHT der getroffene Held sein — auch ein dritter Held oder ein eigener Held', async () => {
  const t = neu();
  const getroffen = t.gs.players[1].heroes[0]; getroffen.hp = 500;
  t.wahl = 'hero-1-1';
  await t.e._checkAfterDamageHandReactions(getroffen, quelle(), 100, 'destruction_spell', { defeated: false });
  const wirt = t.gs.players[1].heroes[1];
  assert.ok(wirt.statuses.androphobia, 'Androphobia am gewählten Helden');
  assert.ok(!getroffen.statuses.androphobia, 'der getroffene Held bleibt frei');
  assert.equal(t.gs.players[1].supportZones[1][0][0], CARD);
  assert.deepEqual(t.ereignisse.find(([n]) => n === 'play_androphobia_dread')[1], { owner: 1, heroIdx: 1 }, 'Animation am Wirt');
  assert.deepEqual(t.gs.players[0].hand, []);
  const [pi, ziele, cfg] = t.zielfragen[0];
  assert.equal(pi, 0); assert.equal(cfg.title, CARD);
  assert.deepEqual(ziele.filter(z => z.type === 'hero').map(z => z.id).sort(), ['hero-0-0', 'hero-0-1', 'hero-1-0', 'hero-1-1']);
  const t2 = neu(); t2.wahl = 'hero-0-0';
  const g2 = t2.gs.players[1].heroes[0]; g2.hp = 500;
  await t2.e._checkAfterDamageHandReactions(g2, quelle(), 100, 'attack', { defeated: false });
  assert.ok(t2.gs.players[0].heroes[0].statuses.androphobia, 'auch der eigene Held darf Wirt sein');
});

test('Abbruch der Wirtswahl: keine Reaktion — Karte bleibt auf der Hand, nichts bezahlt, keine Ablage', async () => {
  const t = neu(); t.wahl = null;
  const feind = t.gs.players[1].heroes[0]; feind.hp = 500;
  await t.e._checkAfterDamageHandReactions(feind, quelle(), 100, 'destruction_spell', { defeated: false });
  assert.deepEqual(t.gs.players[0].hand, [CARD]);
  assert.deepEqual(t.gs.players[0].discardPile, []);
  assert.ok(!feind.statuses.androphobia);
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_androphobia_dread').length, 0);
  assert.ok(!t.gs._spellCancelled, 'kein Spell-Abbruch-Zustand zurückgelassen');
});

test('Nach-Schaden-Fenster: Treffer auf EIGENEN Helden bietet die Karte an (Besitzer des Getroffenen fragt zuerst), Treffer auf Besiegte ebenso (anderer Wirt)', async () => {
  const t = neu();
  const eigen = t.gs.players[0].heroes[0];
  await t.e._checkAfterDamageHandReactions(eigen, { name: 'Fireball', owner: 1, heroIdx: 0 }, 100, 'destruction_spell', { defeated: false });
  assert.ok(t.fragen.some(([pi, c]) => pi === 0 && c.title === CARD), 'Spieler 0 wird auch beim Treffer auf den EIGENEN Helden gefragt');
  const t2 = neu();
  const feind = t2.gs.players[1].heroes[0]; feind.hp = 0; t2.wahl = 'hero-1-1';
  await t2.e._checkAfterDamageHandReactions(feind, quelle(), 100, 'destruction_spell', { defeated: true });
  assert.ok(t2.fragen.some(([pi, c]) => pi === 0 && c.title === CARD), 'tödlicher Treffer löst aus (firesOnLethalDamage)');
  assert.ok(!feind.statuses.androphobia, 'besiegter Held kann nicht Wirt sein');
  assert.ok(t2.gs.players[1].heroes[1].statuses.androphobia, 'der andere Held trägt sie');
  const ziele = t2.zielfragen[0][1].filter(z => z.type === 'hero').map(z => z.id);
  assert.ok(!ziele.includes('hero-1-0'), 'der Besiegte ist nicht wählbar');
});

test('Anlegen scheitert im Fenster: Karte geht wie jede Reaktion in die Ablage', async () => {
  const t = neu({ volleZonen: true });
  const feind = t.gs.players[1].heroes[0]; feind.hp = 500;
  // Bedingung verbietet das Anbieten bei vollen Zonen; direkt über Anti-Magic-Schutz erzwingen:
  t.e._isHeroSpellProtected = () => true;
  t.gs.players[1].supportZones[0] = [[], [], []];
  await t.e._checkAfterDamageHandReactions(feind, quelle(), 100, 'destruction_spell', { defeated: false });
  assert.ok(!feind.statuses.androphobia);
  assert.deepEqual(t.gs.players[0].discardPile, [CARD]);
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_pile_transfer').length, 1, 'Ablage-Flug beim Scheitern');
});

test('CPU-Reagierender: bekommt den Gegnerdurchgang, legt sie nur an GEGNERISCHE Helden (stärkster zuerst), nie an eigene', async () => {
  const t = neu({ cpu: false });
  t.e.isCpuPlayer = (i) => i === 0;                                           // Spieler 0 (Karteninhaber) ist die CPU
  const feind = t.gs.players[1].heroes[0]; feind.hp = 500;
  await t.e._checkAfterDamageHandReactions(feind, quelle(), 100, 'attack', { defeated: false });
  assert.ok(feind.statuses.androphobia, 'CPU legt Androphobia an den feindlichen Helden');
  const t2 = neu(); t2.e.isCpuPlayer = (i) => i === 0;
  t2.gs.players[1].heroes[1].atk = 200;
  const ziele = [0, 1].flatMap(o => [0, 1].map(h => ({ id: `hero-${o}-${h}`, type: 'hero', owner: o, heroIdx: h })));
  assert.deepEqual(S.cpuResponse(t2.e, 'effectTarget', { validTargets: ziele, config: { title: CARD }, playerIdx: 0 }), ['hero-1-1']);
  assert.deepEqual(S.cpuResponse(t2.e, 'effectTarget', { validTargets: ziele.filter(z => z.owner === 0), config: { title: CARD }, playerIdx: 0 }), [], 'nur eigene Helden → keine Wahl');
  assert.equal(S.cpuResponse(t2.e, 'effectTarget', { validTargets: ziele, config: { title: 'Shrink' }, playerIdx: 0 }), undefined, 'fremde Karte: nicht zuständig');
  const t3 = neu(); t3.e.isCpuPlayer = (i) => i === 0; t3.wahl = 'hero-1-0';
  await t3.e._checkAfterDamageHandReactions(t3.gs.players[0].heroes[0], { name: 'Fireball', owner: 1, heroIdx: 0 }, 100, 'attack', { defeated: false });
  assert.ok(!t3.gs.players[0].heroes[0].statuses.androphobia && !t3.gs.players[0].heroes[1].statuses.androphobia, 'nie an eigene Helden');
});

test('Zielsperre: der Wirt kann keine ANDEREN Helden wählen — sich selbst, Kreaturen und Ausrüstung schon', () => {
  const t = neu({ hand: [] });
  const wirt = t.gs.players[0].heroes[0];
  wirt.statuses.androphobia = { permanent: true };
  const ziele = () => [
    { id: 'hero-0-0', type: 'hero', owner: 0, heroIdx: 0 },
    { id: 'hero-0-1', type: 'hero', owner: 0, heroIdx: 1 },
    { id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 },
    { id: 'equip-1-0-0', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0 },
    { id: 'creature-1-0-1', type: 'creature', owner: 1, heroIdx: 0, slotIdx: 1 },
  ];
  const cfg = { _quellObjekt: { name: 'Fireball', owner: 0, controller: 0, heroIdx: 0, zone: 'hand' } };   // der Spell des Wirts (Held 0, Spieler 0)
  const a = ziele();
  assert.ok(t.e._blindWirkerFuer(0, cfg, 'andro'), 'Wirker erkannt');
  t.e.markiereAndroGesperrte(a, 0, cfg);
  assert.equal(!!a[0].ineligible, false, 'der Wirt selbst bleibt wählbar');
  assert.equal(!!a[1].ineligible, true, 'eigener anderer Held gesperrt');
  assert.equal(!!a[2].ineligible, true, 'gegnerischer Held gesperrt');
  assert.equal(!!a[3].ineligible, false); assert.equal(!!a[4].ineligible, false);
  // Ein anderer Held (ohne Status) als Wirker: nichts gesperrt
  const fremd = ziele(); t.e.markiereAndroGesperrte(fremd, 0, { _quellObjekt: { name: 'Fireball', owner: 0, controller: 0, heroIdx: 1, zone: 'hand' } });
  assert.ok(fremd.every(x => !x.ineligible), 'Held 1 trägt keine Androphobia');
  // Ohne Androphobia im Spiel: nichts verändert
  delete wirt.statuses.androphobia;
  const b = ziele(); t.e.markiereAndroGesperrte(b, 0, cfg);
  assert.ok(b.every(x => !x.ineligible));
  // Opt-out
  wirt.statuses.androphobia = { permanent: true };
  const c = ziele(); t.e.markiereAndroGesperrte(c, 0, { ...cfg, ignoreBlinded: true });
  assert.ok(c.every(x => !x.ineligible));
});

test('Animation app-fx-103: Anbindung, Klänge vorhanden, Zeiten wie im Server, Pixelart-Regeln', () => {
  const fx = lies('public/app-fx-103.jsx');
  for (const n of ['elem_dark', 'debuff', 'jumpscare', 'negate']) {
    assert.match(fx, new RegExp(`'${n}'`), `${n} im Modul`);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public/sounds', n + '.ogg')), `${n}.ogg`);
  }
  assert.match(lies('scripts/build.js'), /'app-fx-103'/);
  assert.match(lies('public/index.html'), /\/dist\/app-fx-103\.js/);
  assert.match(lies('public/app-board.jsx'), /socket\.on\('play_androphobia_dread'/);
  assert.match(lies('public/app-board.jsx'), /socket\.off\('play_androphobia_dread'/);
  assert.match(fx, /ppFxHeldPixel/);
  assert.match(fx, /image-rendering:pixelated/);
  assert.doesNotMatch(fx, /rotate\(|blur\(|box-shadow|createRadialGradient|createLinearGradient|globalAlpha/);
  assert.match(fx, /DAUER_MS = 1000/); assert.match(fx, /BLASEN_MS = 620/);
  assert.match(lies('public/app-shared.jsx'), /key: 'androphobia', icon: '🚫'/);
});

test('Auf dem Brett als Attachment: Renderer-Variante `anh=1`, Bild und Tooltip zeigen den Untertyp „Attachment“', () => {
  const r = lies('public/card-render.js'), shim = lies('public/card-image-shim.js'), board = lies('public/app-board.jsx');
  assert.match(r, /o\.anh \? anhaengselKarte\(card\)/);
  assert.match(r, /function anhaengselKarte\(c\) \{ return Object\.assign\(\{\}, c, \{ subtype: 'Attachment' \}\); \}/);
  assert.match(shim, /anh=1/); assert.match(shim, /\|a=1/); assert.match(shim, /if \(m\.anh\) opts\.anh = true;/);
  assert.match(board, /PP_ALS_ANHAENGSEL_AUF_BRETT = \{ 'Androphobia': true \}/);
  assert.match(board, /bildParams\.push\('anh=1'\)/);
  assert.match(board, /subtype: 'Attachment', _skinUrl: imgUrl \? imgUrl \+ '\?anh=1'/);
  assert.match(board, /alsAnhaengsel=\{!!PP_ALS_ANHAENGSEL_AUF_BRETT\[cards\[cards\.length-1\]\]\}/);
});

test('Puzzle-Editor: Androphobia ist wie ein Attachment in Support Zonen ablegbar, ohne Statistik-Dialog, mit Attachment-Bild', () => {
  const pz = lies('public/app-puzzle.jsx');
  assert.match(pz, /const pzAlsAnhaengsel = \(name\) => !!\(name && window\.PP_ALS_ANHAENGSEL_AUF_BRETT && window\.PP_ALS_ANHAENGSEL_AUF_BRETT\[name\]\);/);
  assert.match(pz, /c\.subtype === 'Attachment' \|\| pzAlsAnhaengsel\(c\.name\)/, 'Ablegen in Support Zones');
  assert.match(pz, /if \(pzSubtypeImBrett\(c\) === 'attachment'\s*&& !PZ_ATTACHMENT_MIT_WERTEN\.has\(cards\[0\]\)(?:\s*&& !_genDefs\.length)?\) return;/, 'kein Dialog');
  assert.match(pz, /alsAnhaengsel=\{pzAlsAnhaengsel\(cards\[0\]\)\}/, 'Attachment-Bild im Editor');
  assert.equal((pz.match(/pzSubtypeImBrett\(/g) || []).length >= 5, true);
});
