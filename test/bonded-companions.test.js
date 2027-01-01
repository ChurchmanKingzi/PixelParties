'use strict';
// Bonded Companions (Humby, Mellvy, Orphy, Thuly) als Attachment-Spells: Kartendaten, Startfenster (Deck → Support Zone, −200 HP, 1 pro Spiel),
// Hand-Gate und die vier Einmal-pro-Zug-Effekte samt neuem Hook `afterDrawBatch`.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const BC = require('../cards/effects/_bonded-companions-shared');
const ALLE = require('../data/cards.json');

const HUMBY = 'Bonded Companion Humby', MELLVY = 'Bonded Companion Mellvy', ORPHY = 'Bonded Companion Orphy', THULY = 'Bonded Companion Thuly';

function neu({ deck = [HUMBY, 'x1', 'x2', 'x3'], abilities = [['Adventurousness'], [], []], hp = 600, helden = 1, potionDeck = ['P1', 'P2', 'P3'] } = {}) {
  const leer = () => [[], [], []];
  const held = (i) => i < helden ? { name: 'H' + i, hp, maxHp: hp, atk: 40, statuses: {} } : { name: null, hp: 0 };
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [...deck], potionDeck: [...potionDeck], discardPile: [], deletedPile: [], gold: 10,
      heroes: [held(0), held(1), held(2)],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [],
      heroes: [{ name: 'G0', hp: 300, maxHp: 400, atk: 40, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  const ich = gs.players[0];
  for (let i = 0; i < 3; i++) { ich.abilityZones[i] = (abilities[i] || []).length ? [(abilities[i]).slice(), [], []] : leer(); }
  for (let i = 0; i < helden; i++) e._trackCard('H' + i, 0, 'hero', i, -1);
  e._trackCard('G0', 1, 'hero', 0, -1);
  const fragen = [];
  const antw = { gallery: (p) => ({ cardName: p.cards[0].name }), target: (l) => [l[0].id] };
  e.promptGeneric = async (pi, p) => { fragen.push(p); return p.type === 'cardGallery' ? antw.gallery(p) : { confirmed: true }; };
  e.promptEffectTarget = async (pi, liste, cfg) => { fragen.push({ type: 'effectTarget', liste, cfg }); return antw.target(liste); };
  return { e, gs, events, fragen, antw, ich, gegner: gs.players[1], hero: ich.heroes[0] };
}

/** Companion liegt angelegt am Helden 0, Slot 0. */
function aufgelegt(t, name, heroIdx = 0, slot = 0) {
  t.ich.supportZones[heroIdx][slot] = [name];
  return t.e._trackCard(name, 0, 'support', heroIdx, slot);
}

test('Kartendaten: vier Attachment-Spells mit dem neuen Wortlaut, Skripte tragen die Ability', () => {
  const erwartet = { [HUMBY]: ['Adventurousness', /gain 10 additional Gold\.$/], [MELLVY]: ['Alchemy', /draw an additional card\.$/],
    [ORPHY]: ['Creativity', /draw that many cards \+1\.$/], [THULY]: ['Occultism', /deal 150 damage to it\.$/] };
  for (const [name, [ab, rx]] of Object.entries(erwartet)) {
    const k = ALLE.find(c => c.name === name);
    assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Attachment'); assert.equal(k.level, 0); assert.equal(k.hp, null);
    assert.match(k.effect, /^You can only play 1 "Bonded Companion" Spell per game\. At the start of the game, before both players draw their starting hands, you may immediately activate this Spell from your deck as an additional Action with a Hero that has the /);
    assert.ok(k.effect.includes(`${ab} Ability, but permanently reduce that Hero's current and max HP by 200. `), name);
    assert.match(k.effect, rx);
    const s = loadCardEffect(name);
    assert.equal(s.bondedCompanion.ability, ab); assert.equal(s.oncePerGame, true); assert.equal(s.oncePerGameKey, 'bondedCompanion');
    assert.equal(s.attachesToUser, true); assert.ok(!s.sharesHpWithHero && !s.cannotChangeSupportZone && !s.supportZonesLocked);
    assert.equal(BC.companionAbility(name), ab);
  }
  assert.equal(loadCardEffect(ORPHY).shufflesFromHandOrDiscardIntoDeck, true);
});

test('Startfenster: Karte fliegt vom Deck in die linkeste freie Support Zone, Held −200 aktuelle UND max. HP, Deck gemischt, 1 pro Spiel', async () => {
  const t = neu();
  await BC.startFenster(t.e);
  assert.deepEqual(t.ich.supportZones[0][0], [HUMBY]);
  assert.equal(t.hero.hp, 400); assert.equal(t.hero.maxHp, 400);
  assert.ok(!t.ich.mainDeck.includes(HUMBY), 'aus dem Deck genommen');
  assert.equal(t.ich.mainDeck.length, 3);
  assert.ok(t.ich._oncePerGameUsed.has('bondedCompanion'));
  const flug = t.events.find(([n, d]) => n === 'play_pile_transfer' && d.cardName === HUMBY);
  assert.ok(flug, 'Flug-Event'); assert.equal(flug[1].from, 'deck'); assert.equal(flug[1].to, 'support');
  assert.equal(flug[1].toHeroIdx, 0); assert.equal(flug[1].toSlotIdx, 0);
  const inst = t.e.cardInstances.find(c => c.name === HUMBY);
  assert.equal(inst.zone, 'support'); assert.equal(inst.heroIdx, 0);
  assert.equal(t.fragen.filter(f => f.type === 'effectTarget').length, 1, 'auch bei nur einem Helden wählt der Spieler die Support Zone (Spielgestalter 1.1.2027)');
  // zweites Fenster: nichts mehr (1 pro Spiel)
  t.ich.mainDeck.push(MELLVY); t.ich.abilityZones[0][1] = ['Alchemy'];
  const n = t.fragen.length;
  await BC.startFenster(t.e);
  assert.equal(t.fragen.length, n);
});

test('Startfenster über runHooks(onBeforeHandDraw), NACH den Heldeneffekten; ohne Karte im Deck kein Fenster', async () => {
  const t = neu();
  await t.e.runHooks('onBeforeHandDraw', {});
  assert.deepEqual(t.ich.supportZones[0][0], [HUMBY]);
  const t2 = neu({ deck: ['x1', 'x2'] });
  await t2.e.runHooks('onBeforeHandDraw', {});
  assert.equal(t2.fragen.length, 0);
});

test('Startfenster: mehrere Helden mit der Ability → Zielfenster, gewählter Held zahlt und trägt die Karte', async () => {
  const t = neu({ helden: 2, abilities: [['Adventurousness'], ['Adventurousness'], []] });
  t.antw.target = (l) => [l.find(x => x.heroIdx === 1).id];
  await BC.startFenster(t.e);
  const f = t.fragen.find(x => x.type === 'effectTarget');
  assert.ok(f, 'Zielfenster'); assert.equal(f.liste.filter(x => x.type === 'hero').length, 2); assert.equal(f.liste.filter(x => x.type === 'equip').length, 6, 'dazu alle freien Support Zones der wählbaren Helden');
  assert.deepEqual(t.ich.supportZones[1][0], [HUMBY]); assert.deepEqual(t.ich.supportZones[0][0], []);
  assert.equal(t.ich.heroes[1].hp, 400); assert.equal(t.ich.heroes[0].hp, 600);
});

test('Startfenster: eine freie Support Zone gewählt → genau dieser Platz (nicht die linkeste)', async () => {
  const t = neu({ helden: 2, abilities: [['Adventurousness'], ['Adventurousness'], []] });
  t.ich.supportZones[1][0] = ['Belegt'];
  t.antw.target = (l) => [l.find(x => x.type === 'equip' && x.heroIdx === 1 && x.slotIdx === 2).id];
  await BC.startFenster(t.e);
  const f = t.fragen.find(x => x.type === 'effectTarget');
  assert.equal(f.liste.filter(x => x.type === 'equip' && x.heroIdx === 1).length, 2, 'nur die freien Zonen (1 und 2)');
  assert.deepEqual(t.ich.supportZones[1][2], [HUMBY]); assert.deepEqual(t.ich.supportZones[1][0], ['Belegt']);
  assert.equal(t.ich.heroes[1].hp, 400);
});

test('CPU nutzt das Startfenster ohne Prompt: Held mit den meisten HP, bei Gleichstand Mellvy vor Orphy vor Humby vor Thuly', async () => {
  const t = neu({ deck: [HUMBY, MELLVY, 'x'], abilities: [['Adventurousness'], ['Alchemy'], []], helden: 2 });
  t.e.isCpuPlayer = (pi) => pi === 0;
  await BC.startFenster(t.e);
  assert.equal(t.fragen.length, 0, 'kein Fenster');
  assert.deepEqual(t.ich.supportZones[1][0], [MELLVY], 'gleiche HP → Mellvy');
  assert.equal(t.ich.heroes[1].hp, 400); assert.ok(t.ich._oncePerGameUsed.has('bondedCompanion'));
  const u = neu({ deck: [HUMBY, MELLVY, 'x'], abilities: [['Adventurousness'], ['Alchemy'], []], helden: 2 });
  u.ich.heroes[0].hp = 900; u.ich.heroes[0].maxHp = 900;
  u.e.isCpuPlayer = () => true;
  await BC.startFenster(u.e);
  assert.deepEqual(u.ich.supportZones[0][0], [HUMBY], 'der HP-stärkere Held trägt');
  assert.equal(u.ich.heroes[0].hp, 700);
});

test('Startfenster: mehrere spielbare Companions → freie Wahl; nur solche mit passendem Helden stehen in der Galerie', async () => {
  const t = neu({ deck: [HUMBY, MELLVY, ORPHY, 'x'], abilities: [['Adventurousness'], ['Alchemy'], []], helden: 2 });
  t.antw.gallery = (p) => ({ cardName: MELLVY });
  await BC.startFenster(t.e);
  const g = t.fragen.find(x => x.type === 'cardGallery');
  assert.deepEqual(g.cards.map(c => c.name).sort(), [HUMBY, MELLVY].sort(), 'Orphy braucht Creativity — kein Held hat sie');
  assert.equal(g.cancellable, true);
  assert.deepEqual(t.ich.supportZones[1][0], [MELLVY], 'Mellvy am Alchemy-Helden');
  assert.deepEqual(t.ich.mainDeck.filter(n => n.startsWith('Bonded')).sort(), [HUMBY, ORPHY].sort(), 'die anderen bleiben im Deck');
});

test('Startfenster: „you may" — Abbruch lehnt ab; zu wenig HP, fehlende Ability und volle Zonen bieten nichts an', async () => {
  const t = neu();
  t.antw.gallery = () => ({ cancelled: true });
  await BC.startFenster(t.e);
  assert.deepEqual(t.ich.supportZones[0], [[], [], []]); assert.equal(t.hero.hp, 600);
  assert.ok(!t.ich._oncePerGameUsed?.has('bondedCompanion'), 'abgelehnt verbraucht nichts');

  const schwach = neu({ hp: 200 });
  await BC.startFenster(schwach.e);
  assert.equal(schwach.fragen.length, 0, 'Held würde fallen');
  const ohne = neu({ abilities: [['Alchemy'], [], []] });
  await BC.startFenster(ohne.e);
  assert.equal(ohne.fragen.length, 0, 'Humby braucht Adventurousness');
  const voll = neu();
  voll.ich.supportZones[0] = [['A'], ['B'], ['C']];
  await BC.startFenster(voll.e);
  assert.equal(voll.fragen.length, 0, 'keine freie Support Zone');
});

test('Startfenster: im Skill Test kein Fenster', async () => {
  const s = neu(); s.gs.skillTest = {};
  await BC.startFenster(s.e);
  assert.equal(s.fragen.length, 0); assert.equal(s.hero.hp, 600);
});

test('Champion ignoriert die Max-HP-Senkung: nur die aktuellen HP sinken', () => {
  const t = neu();
  t.e.heroIgnoresMaxHpReduction = () => true;
  assert.equal(BC.zahleHpKosten(t.e, 0, 0, HUMBY), true);
  assert.equal(t.hero.hp, 400); assert.equal(t.hero.maxHp, 600);
});

test('Hand-Gate: nur mit der Ability und freier Support Zone des Anwenders — die HP spielen von der Hand keine Rolle', () => {
  const t = neu({ helden: 2, abilities: [['Adventurousness'], [], []] });
  const s = loadCardEffect(HUMBY);
  assert.equal(s.canPlayWithHero(t.gs, 0, 0, null, t.e), true);
  assert.equal(s.canPlayWithHero(t.gs, 0, 1, null, t.e), false, 'Held 1 hat die Ability nicht');
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), true);
  t.hero.hp = 150;
  assert.equal(s.canPlayWithHero(t.gs, 0, 0, null, t.e), true, 'keine HP-Kosten von der Hand');
  t.ich.supportZones[0] = [['A'], ['B'], ['C']];
  assert.equal(s.canPlayWithHero(t.gs, 0, 0, null, t.e), false, 'keine freie Support Zone');
  assert.equal(s.spellPlayCondition(t.gs, 0, t.e), false);
});

test('Hand-Wirkung (onPlay): legt sich an den Anwender, KEINE HP-Kosten (die gibt es nur am Spielstart)', async () => {
  const t = neu();
  const s = loadCardEffect(HUMBY);
  const inst = t.e._trackCard(HUMBY, 0, 'hand', -1, -1);
  const ctx = t.e._createContext(inst, { cardHeroIdx: 0, cardHeroOwner: 0 });
  ctx.cardHeroIdx = 0; ctx.cardHeroOwner = 0;
  await s.hooks.onPlay(ctx);
  assert.deepEqual(t.ich.supportZones[0][0], [HUMBY]);
  assert.equal(t.hero.hp, 600); assert.equal(t.hero.maxHp, 600);
});

test('Später ausgespielt (Hand, Effekte): Held mit wenig HP trägt den Companion ohne Abzug; im Startfenster dagegen nicht', async () => {
  const t = neu({ hp: 150 });
  const s = loadCardEffect(HUMBY);
  const inst = t.e._trackCard(HUMBY, 0, 'hand', -1, -1);
  const ctx = t.e._createContext(inst, {});
  ctx.cardHeroIdx = 0; ctx.cardHeroOwner = 0;
  await s.hooks.onPlay(ctx);
  assert.deepEqual(t.ich.supportZones[0][0], [HUMBY]); assert.equal(t.hero.hp, 150); assert.equal(t.hero.maxHp, 150);
  const u = neu({ hp: 150 });
  await BC.startFenster(u.e);
  assert.equal(u.fragen.length, 0, 'am Start: zu wenig HP für die Kosten');
});

test('afterDrawBatch: feuert nach Effekt-Zügen (Haupt- und Potion Deck), nie nach dem Rundeneinkommen', async () => {
  const t = neu();
  const gesehen = [];
  const alt = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (n, c) => { if (n === 'afterDrawBatch') gesehen.push(c); return alt(n, c); };
  await t.e.actionDrawCards(0, 2);
  await t.e.actionDrawCards(0, 1, { _isResourceDraw: true });
  await t.e.actionDrawFromPotionDeck(0, 2);
  assert.equal(gesehen.length, 2);
  assert.equal(gesehen[0].deckType, 'main'); assert.equal(gesehen[0].amount, 2); assert.equal(gesehen[0].playerIdx, 0);
  assert.equal(gesehen[1].deckType, 'potion'); assert.deepEqual(gesehen[1].drawn, ['P1', 'P2']);
});

test('Humby: einmal pro Zug +10 Gold bei einem Gold-Effekt, nicht beim Rundeneinkommen; ohne Rückfrage', async () => {
  const t = neu();
  aufgelegt(t, HUMBY);
  await t.e.runHooks('afterResourceGain', { playerIdx: 0, amount: 40, _isResourceGain: true });
  assert.equal(t.ich.gold, 10, 'Rundeneinkommen zählt nicht');
  await t.e.actionGainGold(0, 30, { source: 'Test' });
  assert.equal(t.ich.gold, 10 + 30 + 10);
  await t.e.actionGainGold(0, 30, { source: 'Test' });
  assert.equal(t.ich.gold, 10 + 30 + 10 + 30, 'nur einmal pro Zug');
  assert.equal(t.fragen.length, 0);
  t.gs.turn++;
  await t.e.actionGainGold(0, 5, { source: 'Test' });
  assert.equal(t.ich.gold, 80 + 5 + 10, 'nächster Zug wieder');
});

test('Humby: die Handkopie hört nicht mit', async () => {
  const t = neu();
  t.e._trackCard(HUMBY, 0, 'hand', -1, -1);
  await t.e.actionGainGold(0, 30, { source: 'Test' });
  assert.equal(t.ich.gold, 40);
});

test('Mellvy: nach einem Potion-Zug darf man eine zusätzliche Karte ziehen (einmal pro Zug), Nein verbraucht nichts', async () => {
  const t = neu();
  aufgelegt(t, MELLVY);
  let ja = false;
  t.e.promptGeneric = async (pi, p) => { t.fragen.push(p); return ja ? { confirmed: true } : { confirmed: false, cancelled: true }; };
  await t.e.actionDrawFromPotionDeck(0, 1);
  assert.deepEqual(t.ich.hand, ['P1'], 'Nein: nur die eine');
  ja = true;
  await t.e.actionDrawFromPotionDeck(0, 1);
  assert.deepEqual(t.ich.hand, ['P1', 'P2', 'P3'], 'Ja: eine zusätzliche aus dem Potion Deck');
  t.ich.potionDeck.push('P4', 'P5');
  await t.e.actionDrawFromPotionDeck(0, 1);
  assert.deepEqual(t.ich.hand, ['P1', 'P2', 'P3', 'P4'], 'einmal pro Zug');
  // Hauptdeck-Zug löst Mellvy nicht aus
  t.gs.turn++;
  const n = t.fragen.length;
  await t.e.actionDrawCards(0, 1);
  assert.equal(t.fragen.length, n);
});

test('Orphy: nach einem Effekt-Zug beliebig viele Handkarten zurückmischen und genauso viele +1 ziehen', async () => {
  const t = neu({ deck: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'], potionDeck: [] });
  aufgelegt(t, ORPHY);
  t.ich.hand = ['a', 'b', 'c'];
  for (const n of ['a', 'b', 'c']) t.e._trackCard(n, 0, 'hand', -1, -1);
  t.e.promptGeneric = async (pi, p) => {
    t.fragen.push(p);
    if (p.type === 'handPick') return { selectedCards: [{ cardName: 'a', handIndex: 0 }, { cardName: 'b', handIndex: 1 }] };
    return { confirmed: true };
  };
  await t.e.actionDrawCards(0, 1);                 // zieht d1 → Orphy → 2 zurück, 3 ziehen
  const pick = t.fragen.find(f => f.type === 'handPick');
  assert.ok(pick, 'Handauswahl'); assert.equal(pick.minSelect, 0); assert.equal(pick.cancellable, true);
  assert.equal(t.ich.hand.length, 3 - 2 + 1 + 3, 'a und b raus, d1 drin, 3 neue');
  assert.ok(!t.ich.hand.includes('a') || t.ich.hand.filter(n => n === 'a').length <= 1);
  assert.equal(t.ich.mainDeck.length + t.ich.hand.length, 9, 'keine Karte geht verloren');
  // einmal pro Zug
  const n = t.fragen.length;
  await t.e.actionDrawCards(0, 1);
  assert.equal(t.fragen.length, n);
});

test('Orphy: Abbruch der Auswahl = „no" (Ladung bleibt); keine Handkarten wählbar → 0 gewählt zieht 1', async () => {
  const t = neu({ deck: ['d1', 'd2', 'd3'] });
  aufgelegt(t, ORPHY);
  t.e.promptGeneric = async (pi, p) => { t.fragen.push(p); return p.type === 'handPick' ? { cancelled: true } : { confirmed: true }; };
  t.ich.hand = ['a']; t.e._trackCard('a', 0, 'hand', -1, -1);
  await t.e.actionDrawCards(0, 1);
  assert.equal(t.ich.hand.length, 2);
  t.e.promptGeneric = async (pi, p) => { t.fragen.push(p); return p.type === 'handPick' ? { selectedCards: [] } : { confirmed: true }; };
  await t.e.actionDrawCards(0, 1);
  assert.equal(t.ich.hand.length, 2 + 1 + 1, '0 gewählt → 1 gezogen (+1)');
});

test('Thuly: Opfer → Zielwahl, 150 Schaden, einmal pro Zug; Abbruch verbraucht nichts', async () => {
  const t = neu();
  const inst = aufgelegt(t, THULY);
  const s = loadCardEffect(THULY);
  let ziel = null;
  const ctx = (extra = {}) => {
    const c = t.e._createContext(inst, {});
    c.promptDamageTarget = async () => ziel;
    return Object.assign(c, extra);
  };
  ziel = null;
  await s.hooks.onSacrificeBatch(ctx({ playerIdx: 0 }));
  assert.equal(t.gegner.heroes[0].hp, 300, 'Abbruch: kein Schaden');
  ziel = { type: 'hero', owner: 1, heroIdx: 0, cardName: 'G0' };
  await s.hooks.onSacrificeBatch(ctx({ playerIdx: 0 }));
  assert.equal(t.gegner.heroes[0].hp, 150);
  await s.hooks.onSacrificeBatch(ctx({ playerIdx: 0 }));
  assert.equal(t.gegner.heroes[0].hp, 150, 'einmal pro Zug');
  t.gs.turn++;
  await s.hooks.onSacrificeBatch(ctx({ playerIdx: 1 }));
  assert.equal(t.gegner.heroes[0].hp, 150, 'nur wenn DU opferst');
});

test('Thuly: Animation „dunkle Magie hüllt das Ziel ein" — Client-Modul, Build, Klang, Server-Ereignis; alte Kreaturen-Animationen sind weg', () => {
  const fs = require('fs'), path = require('path');
  const root = path.join(__dirname, '..');
  const lies = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  assert.match(lies('public/app-fx-129.jsx'), /ppFxUeberschreiben\('thuly_shadow'/);
  assert.ok(lies('scripts/build.js').includes("'app-fx-129'"));
  assert.ok(lies('public/index.html').includes('/dist/app-fx-129.js'));
  assert.match(lies('public/app-shared.jsx'), /thuly_shadow: \[/);
  const thuly = lies('cards/effects/bonded-companion-thuly.js');
  assert.ok(thuly.includes("type: 'thuly_shadow'") && !thuly.includes('play_ram_animation') && !thuly.includes('bloody_cut'));
  for (const n of ['humby', 'mellvy', 'orphy', 'thuly']) {
    assert.ok(!fs.existsSync(path.join(root, `data/creature-animations/bonded-companion-${n}.json`)), n);
    assert.ok(!fs.existsSync(path.join(root, `data/creature-animations/bonded-companion-${n}.png`)), n);
  }
});

test('Thuly: Schaden fällt erst im Wirkmoment der Animation (nach der Ankündigung des Ereignisses)', async () => {
  const t = neu();
  const inst = aufgelegt(t, THULY);
  const s = loadCardEffect(THULY);
  const ctx = t.e._createContext(inst, {});
  ctx.promptDamageTarget = async () => ({ type: 'hero', owner: 1, heroIdx: 0, cardName: 'G0' });
  let hpBeiEreignis = null;
  const alt = t.e._broadcastEvent;
  t.e._broadcastEvent = (n, d) => { if (n === 'play_zone_animation' && d.type === 'thuly_shadow') hpBeiEreignis = t.gegner.heroes[0].hp; return alt(n, d); };
  await s.hooks.onSacrificeBatch(Object.assign(ctx, { playerIdx: 0 }));
  assert.equal(hpBeiEreignis, 300, 'beim Start der Animation noch kein Schaden');
  assert.equal(t.gegner.heroes[0].hp, 150);
});
