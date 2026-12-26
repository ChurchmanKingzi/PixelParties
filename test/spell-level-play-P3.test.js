'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const CASTLE = 'Castle of the Light Brigade';
const ETHAN = 'Ethan, the Prodigy';

function neu(o = {}) {
  const leer = () => [[], [], []];
  const held = (n, m) => [{ name: n, hp: 400, maxHp: 500, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: m || null, hp: m ? 400 : 0, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }];   // verletzt: Heilungen brauchen ein legales Ziel (Entscheidung 178)
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [...(o.hand || [])], heroes: held(o.heldA || 'Held A', o.heldA2), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...(o.deck || [])], discardPile: [...(o.discard || [])], deletedPile: [...(o.deleted || [])] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...(o.oppDeck || [])], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard(o.heldA || 'Held A', 0, 'hero', 0); e._trackCard('Held B', 1, 'hero', 0);
  if (o.heldA2) e._trackCard(o.heldA2, 0, 'hero', 1);
  const t = { e, gs };
  t.castle = (seite = 0) => { gs.areaZones[seite].push(CASTLE); const i = e._trackCard(CASTLE, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  t.ethan = (seite = 0, slot = 2) => { gs.players[seite].supportZones[0][slot] = [ETHAN]; const i = e._trackCard(ETHAN, seite, 'support', 0, slot); i.zone = 'support'; return i; };
  t.crystal = (seite = 0) => { gs.players[seite].hand.push('Mana Absorbing Crystal'); e._trackCard('Mana Absorbing Crystal', seite, 'hand', -1, -1); };
  t.faehigkeit = (seite, heroIdx, name, n) => { for (let k = 0; k < n; k++) gs.players[seite].abilityZones[heroIdx][0].push(name); e._trackCard(name, seite, 'ability', heroIdx, 0); };
  return t;
}

test('Harness: Ethan senkt Handspells um 1, nicht Stapel; Castle senkt Support Magic überall', () => {
  const t = neu({ hand: ['Healing Melody', 'Boiling Oil'] });
  const hm = karte('Healing Melody'), bo = karte('Boiling Oil');
  assert.equal(t.e.aktuelleStufe(bo, 0, { handIdx: 1 }), 2);
  t.ethan(0);
  assert.equal(t.e.aktuelleStufe(bo, 0, { handIdx: 1 }), 1, 'Ethan: Hand');
  assert.equal(t.e.aktuelleStufe(bo, 0, { pileSide: 'discard' }), 2, 'Ethan: nicht Ablage');
  assert.equal(t.e.effectiveCardLevel(bo, 0, { pileSide: 'hand' }), 2, 'pileSide hand: Ethan ignoriert (Dante-Lesart)');
  t.castle(1);
  assert.equal(t.e.aktuelleStufe(hm, 0, { pileSide: 'deck' }), 1);
});

// ── Hilfen ──
const zuschlag = (t, pi, amount, namen) => { t.e._levelZuschlaege = [{ pi, amount, filter: (cd) => namen.includes(cd?.name) }]; };
const antwortGalerie = (t, wahl, log) => {
  t.e.promptGeneric = async (pi, cfg) => {
    if (log) log.push(cfg);
    if (cfg.type === 'cardGallery') { const c = (cfg.cards || []).find(x => !wahl || x.name === wahl); return c ? { cardName: c.name, source: c.source } : { cancelled: true }; }
    return { cancelled: true };
  };
};

test('Planet in a Bottle (Deck): „level 3 or lower Area" — Zuschlag macht Pangaia (Lv2) zu Lv4, Castle holt sie auf Lv3 zurück', async () => {
  const planet = require('../cards/effects/planet-in-a-bottle');
  const lauf = async (mitZuschlag, mitCastle) => {
    const t = neu({ deck: ['Pangaia, the Dino Domain'] });
    if (mitZuschlag) zuschlag(t, 0, 2, ['Pangaia, the Dino Domain']);
    if (mitCastle) t.castle(1);
    const log = [];
    antwortGalerie(t, 'Pangaia, the Dino Domain', log);
    const kann = planet.canActivate(t.gs, 0, t.e);
    // Castle auf der Gegenseite liegt als zweite Area auf Seite 1: Spieler 0 darf noch eine legen
    const res = kann ? await planet.resolve(t.e, 0) : null;
    return { kann, log, res, area: t.gs.areaZones[0].slice() };
  };
  const ohne = await lauf(false, false);
  assert.equal(ohne.kann, true); assert.deepEqual(ohne.area, ['Pangaia, the Dino Domain']);
  assert.equal(ohne.log[0].cards[0].level, 2);
  const zu = await lauf(true, false);
  assert.equal(zu.kann, false, 'Lv4 > 3: kein Ziel');
  const mit = await lauf(true, true);
  assert.equal(mit.kann, true, 'Castle: aktuell Lv3');
  assert.equal(mit.log[0].cards[0].level, 3);
  assert.deepEqual(mit.area, ['Pangaia, the Dino Domain']);
});

test('Planet in a Bottle (Hand): das Mana Absorbing Crystal macht die Handkopie Gigalopolis (Lv3) zu Lv4 — nicht wählbar; Castle/Ethan holen sie auf Lv3 zurück; im Deck/Ablage zählt der Kristall nicht', async () => {
  const planet = require('../cards/effects/planet-in-a-bottle');
  const GIGA = 'Gigalopolis, the Mega-City';
  assert.equal(karte(GIGA).level, 3);
  const ob = (o, mod) => { const t = neu(o); t.crystal(0); if (mod) mod(t); return t; };
  const t1 = ob({ hand: [GIGA] });
  assert.equal(t1.e.aktuelleStufe(karte(GIGA), 0, { handIdx: 0 }), 4, 'Handkopie mit Kristall: Lv4');
  assert.equal(planet.canActivate(t1.gs, 0, t1.e), false, 'ohne Modulation: Hand-Gigalopolis ist Lv4 — kein Ziel');
  const t2 = ob({ hand: [GIGA] }, t => t.castle(1));
  assert.equal(planet.canActivate(t2.gs, 0, t2.e), true, 'Castle: 4 − 1 = 3');
  const t3 = ob({ hand: [GIGA] }, t => t.ethan(0));
  assert.equal(planet.canActivate(t3.gs, 0, t3.e), true, 'Ethan: 4 − 1 = 3');
  // Deck/Ablage: der Kristall wirkt nur in der Hand
  const t4 = ob({ deck: [GIGA] });
  assert.equal(planet.canActivate(t4.gs, 0, t4.e), true, 'Deck: Lv3');
  const t5 = ob({ discard: [GIGA] });
  assert.equal(planet.canActivate(t5.gs, 0, t5.e), true, 'Ablage: Lv3');
});

test('Dante: „delete a level 3 or lower Spell … draw cards equal to its level" — Handkopie zählt mit AKTUELLER Stufe (Ethan, Castle, Handrabatt)', async () => {
  const dante = require('../cards/effects/dante-the-wanderer-of-hell');
  const MISSION = 'Mission of the Light Brigade';
  assert.equal(karte(MISSION).level, 4); assert.equal(karte(MISSION).spellSchool1, 'Support Magic');
  const lauf = async (mod) => {
    const t = neu({ hand: [MISSION, 'Heal', 'Heal'], deck: ['Heal', 'Heal', 'Heal', 'Heal', 'Heal'] });
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    const out = { kann: dante.canActivateHeroEffect(ctx), erlaubt: null, gezogen: null, geloescht: null };
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'forceDiscardCancellable') { out.erlaubt = cfg.eligibleIndices; return { cardName: MISSION, handIndex: 0 }; }
      return { cancelled: true };
    };
    t.e.showTriggeredEffect = async () => {};
    t.e.actionDrawCards = async (pi, n) => { out.gezogen = n; };
    t.e.actionPromptForceDiscard = async (pi, n) => { out.geloescht = n; };
    t.e._tryBeforeDelete = async () => false;
    t.e._pileFlight = () => {};
    if (out.kann) { await dante.onHeroEffect(ctx); out.geloeschtGelegt = t.gs.players[0].deletedPile.slice(); }
    return out;
  };
  // Heal Lv1 ist immer wählbar; Mission (Lv4) nur mit Modulation
  const ohne = await lauf(null);
  assert.deepEqual(ohne.erlaubt, [1, 2], 'nur die beiden Heal (Lv1)');
  assert.ok(!ohne.erlaubt.includes(0), 'ohne Modulation: Mission Lv4 nicht wählbar');
  const ethan = await lauf(t => t.ethan(1));
  assert.ok(ethan.erlaubt.includes(0), 'Ethan (Gegenseite): Hand-Mission aktuell Lv3 — wählbar');
  assert.equal(ethan.gezogen, 3, 'zieht 3 = aktuelle Stufe');
  assert.equal(ethan.geloescht, 2, 'löscht 3 − 1');
  assert.deepEqual(ethan.geloeschtGelegt, [MISSION]);
  const castle = await lauf(t => t.castle(0));
  assert.ok(castle.erlaubt.includes(0), 'Castle: Support-Magic-Spell Lv4 → 3'); assert.equal(castle.gezogen, 3);
  const beide = await lauf(t => { t.castle(0); t.ethan(0); });
  assert.equal(beide.gezogen, 2, 'Castle + Ethan: Lv2 → 2 Karten');
  const rabatt = await lauf(t => { t.gs.players[0]._handLevelOffsetsTransient = { 0: -3 }; });
  assert.ok(rabatt.erlaubt.includes(0), 'Handrabatt (Divine Gift of Magic) dieser Kopie: Lv1'); assert.equal(rabatt.gezogen, 1);
});

// echter Kontext einer Karteninstanz (wie ihn die Engine für Hooks baut)
function kontext(t, name, zone = 'hand', heroIdx = 0, extras = {}) {
  const inst = t.e._trackCard(name, 0, zone, heroIdx, zone === 'hand' ? -1 : 0);
  return { inst, ctx: t.e._createContext(inst, { playedCard: inst, cardName: name, zone, heroIdx, ...extras }) };
}
const pollution = (t) => t.e.cardInstances.filter(c => /Pollution Token/.test(c.name)).length;

test('Reality Crack: Pollution Tokens = AKTUELLE Stufe der Area − Magic-Arts-Stufe (Hand: Ethan senkt, Deck: nicht); Filter „level 3 or lower" liest die Handstufe', async () => {
  const crack = require('../cards/effects/reality-crack');
  const PANGAIA = 'Pangaia, the Dino Domain', GIGA = 'Gigalopolis, the Mega-City', BONE = 'The Bonegrinder';
  const lauf = async (o, mod) => {
    const t = neu(o);
    if (mod) mod(t);
    const log = [];
    antwortGalerie(t, o.wahl, log);
    t.e.promptGeneric = ((alt) => async (pi, cfg) => { if (cfg.type === 'cardGallery') log.push(cfg); return alt(pi, cfg); })(t.e.promptGeneric);
    const { ctx } = kontext(t, 'Reality Crack');
    await crack.hooks.onPlay(ctx);
    return { t, log, areas: t.gs.areaZones[0].slice(), tokens: pollution(t), galerie: log[0]?.cards };
  };
  // Hand-Pangaia (Lv2, Magic Arts 0): 2 Token; mit Ethan (Hand Lv1): 1 Token
  const ohne = await lauf({ hand: ['Reality Crack', PANGAIA], wahl: PANGAIA });
  assert.deepEqual(ohne.areas, [PANGAIA]); assert.equal(ohne.tokens, 2, 'Lv2 − Magic Arts 0');
  const ethan = await lauf({ hand: ['Reality Crack', PANGAIA], wahl: PANGAIA }, t => t.ethan(1));
  assert.equal(ethan.galerie[0].level, 1, 'Galerie zeigt die aktuelle Handstufe'); assert.equal(ethan.tokens, 1, 'Ethan: Lv1 → 1 Token');
  const castle = await lauf({ hand: ['Reality Crack', PANGAIA], wahl: PANGAIA }, t => { /* Castle würde von Reality Crack abgeräumt (alle Areas) */ t.castle(1); });
  assert.equal(castle.tokens, 2, 'Castle wird zuerst abgeräumt — Pangaia bleibt Lv2');
  // Deck-Pangaia: Ethan wirkt nur in der Hand
  const deck = await lauf({ hand: ['Reality Crack'], deck: [PANGAIA], wahl: PANGAIA }, t => t.ethan(1));
  assert.equal(deck.tokens, 2, 'Deck: Ethan wirkt nicht'); assert.equal(deck.galerie[0].level, 2);
  // Kristall: Hand-Bonegrinder (Lv3 Magic Arts) wird Lv4 — nicht wählbar; Ethan hebt es auf Lv3 zurück
  const kr = await lauf({ hand: ['Reality Crack', BONE], wahl: BONE }, t => t.crystal(0));
  assert.equal(kr.galerie, undefined, 'Lv4 in der Hand: keine Auswahl'); assert.deepEqual(kr.areas, []);
  const kr2 = await lauf({ hand: ['Reality Crack', BONE], wahl: BONE }, t => { t.crystal(0); t.ethan(1); });
  assert.deepEqual(kr2.areas, [BONE], 'Kristall +1, Ethan −1: Lv3 — wählbar');
  // Zuschlag im Deck (Celia-Muster) auf Gigalopolis verhindert die Wahl; unter Castle wird sie wieder Lv3 — Gigalopolis ist aber unentfernbar, Pangaia dafür:
  const zu = await lauf({ hand: ['Reality Crack'], deck: [PANGAIA], wahl: PANGAIA }, t => zuschlag(t, 0, 2, [PANGAIA]));
  assert.deepEqual(zu.areas, [], 'Zuschlag: Pangaia Lv4 — nichts wählbar');
});

test('Cooldin: „a level 3 or lower Area from your hand or deck" — Auswahl und Spielbarkeit lesen die aktuelle Stufe je Fundstelle', async () => {
  const cooldin = require('../cards/effects/cooldin-king-of-coolness');
  const PANGAIA = 'Pangaia, the Dino Domain', GIGA = 'Gigalopolis, the Mega-City';
  const lauf = async (o, mod, wahl) => {
    const t = neu(o);
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    const out = { t, kann: cooldin.canActivateHeroEffect(ctx), galerie: null };
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGallery') { out.galerie = cfg.cards; const c = cfg.cards.find(x => x.name === wahl && true) || cfg.cards[0]; return { cardName: c.name, source: c.source }; } return { cancelled: true }; };
    t.e.executeCardWithChain = async () => ({});
    t.e.advanceToPhase = async () => { out.zugEnde = true; };
    t.e.extendCpuTurnDeadline = () => {};
    if (out.kann) { out.ok = await cooldin.onHeroEffect(ctx); }
    out.areas = t.gs.areaZones[0].slice();
    return out;
  };
  // Hand + Kristall: Hand-Gigalopolis ist Lv4 (nicht wählbar), die Deck-Kopie bleibt Lv3
  const h = await lauf({ hand: [GIGA] }, t => t.crystal(0));
  assert.equal(h.kann, false, 'nur die Hand-Gigalopolis (Lv4 durch Kristall): kein Ziel');
  const h2 = await lauf({ hand: [GIGA], deck: [GIGA] }, t => t.crystal(0), GIGA);
  assert.equal(h2.kann, true); assert.deepEqual(h2.galerie.map(g => g.source), ['deck'], 'nur die Deck-Kopie wählbar'); assert.deepEqual(h2.areas, [GIGA]); assert.equal(h2.zugEnde, true, '„Immediately end your turn afterwards"');
  // Ethan/Castle heben den Kristall auf → auch die Handkopie ist wieder Lv3
  const e = await lauf({ hand: [GIGA] }, t => { t.crystal(0); t.ethan(1); });
  assert.equal(e.kann, true, 'Kristall +1, Ethan −1');
  const c = await lauf({ hand: [GIGA] }, t => { t.crystal(0); t.castle(1); });
  assert.equal(c.kann, true, 'Kristall +1, Castle −1 (Support Magic)');
  // Deck: Zuschlag +2 macht Pangaia Lv4 — erst mit Castle wieder wählbar
  const d0 = await lauf({ deck: [PANGAIA] }, t => zuschlag(t, 0, 2, [PANGAIA]));
  assert.equal(d0.kann, false);
  const d1 = await lauf({ deck: [PANGAIA] }, t => { zuschlag(t, 0, 2, [PANGAIA]); t.castle(1); }, PANGAIA);
  assert.equal(d1.kann, true); assert.deepEqual(d1.areas, [PANGAIA]);
});

test('Spirit of the Barbarian Sword: die Deck-Area „level 3 or lower" zählt mit aktueller Stufe (Castle holt Pangaia+2 auf Lv3); danach ist Castle abgeräumt', async () => {
  const spirit = require('../cards/effects/spirit-of-the-barbarian-sword');
  const PANGAIA = 'Pangaia, the Dino Domain';
  const lauf = async (mitCastle) => {
    const t = neu({ deck: [PANGAIA] });
    zuschlag(t, 0, 2, [PANGAIA]);
    if (mitCastle) t.castle(1); else { t.gs.areaZones[1].push('Slippery Ice'); const i = t.e._trackCard('Slippery Ice', 1, 'area', -1, -1); i.zone = 'area'; }
    const { ctx } = kontext(t, 'Spirit of the Barbarian Sword', 'support');
    const out = { kann: spirit.canActivateCreatureEffect(ctx), galerie: null, t };
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGallery') { out.galerie = cfg.cards; return { cardName: cfg.cards[0].name }; } return { cancelled: true }; };
    if (out.kann) out.ok = await spirit.onCreatureEffect(ctx);
    out.areas0 = t.gs.areaZones[0].slice(); out.areas1 = t.gs.areaZones[1].slice();
    return out;
  };
  const ohne = await lauf(false);
  assert.equal(ohne.kann, false, 'Pangaia im Deck ist durch den Zuschlag Lv4 — kein Ziel, nichts wird abgeräumt');
  assert.deepEqual(ohne.areas1, ['Slippery Ice']);
  const mit = await lauf(true);
  assert.equal(mit.kann, true, 'Castle: Lv4 − 1 = 3');
  assert.equal(mit.ok, true);
  assert.deepEqual(mit.areas0, [PANGAIA]); assert.deepEqual(mit.areas1, [], 'Castle selbst fällt dem „send all Areas to the discard pile" zum Opfer');
});

test('Dante (Area-Weg): „deleted level 3 or lower Area" liest die aktuelle Stufe des Löschstapels (Castle holt Pangaia+2 auf Lv3)', async () => {
  const dante = require('../cards/effects/dante-the-wanderer-of-hell');
  const PANGAIA = 'Pangaia, the Dino Domain';
  const lauf = async (mitCastle) => {
    const t = neu({ deleted: [PANGAIA] });
    zuschlag(t, 0, 2, [PANGAIA]);
    if (mitCastle) t.castle(1);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    const out = { kann: dante.canActivateHeroEffect(ctx), t };
    t.e.promptGeneric = async (pi, cfg) => (cfg.type === 'confirm' ? { confirmed: true } : { cancelled: true });
    t.e.showTriggeredEffect = async () => {};
    if (out.kann) await dante.onHeroEffect(ctx);
    out.areas = t.gs.areaZones[0].slice(); out.areas1 = t.gs.areaZones[1].slice(); out.geloescht = t.gs.players[0].deletedPile.slice();
    return out;
  };
  const ohne = await lauf(false);
  assert.equal(ohne.kann, false, 'Lv4: keine Area wählbar, keine Handspells');
  const mit = await lauf(true);
  assert.equal(mit.kann, true);
  assert.deepEqual(mit.areas, [PANGAIA], 'gelöschte Area ist im Spiel');
  assert.deepEqual(mit.geloescht.filter(n => n === PANGAIA), [], 'und nicht mehr im Löschstapel');
  assert.deepEqual(mit.areas1, [CASTLE], 'Castle der Gegenseite bleibt (Dante löscht nur „Areas you control")');
});

test('Aquanian Orkallion: „regardless of its level" — jede Area im Deck ist wählbar, die Galerie zeigt aber die AKTUELLE Stufe', async () => {
  const ork = require('../cards/effects/aquanian-orkallion');
  const PANGAIA = 'Pangaia, the Dino Domain', BARREL = 'Barrel Home';
  const lauf = async (mod) => {
    const t = neu({ deck: [PANGAIA, BARREL] });
    if (mod) mod(t);
    const { ctx } = kontext(t, 'Aquanian Orkallion', 'support');
    ctx.card.zone = 'support';
    const out = { t };
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGallery') { out.galerie = cfg.cards; return { cardName: PANGAIA, source: 'deck' }; } return { cancelled: true }; };
    t.e.showTriggeredEffect = async () => {};
    await ork.hooks.onPlay(ctx);
    out.areas = t.gs.areaZones[0].slice();
    return out;
  };
  const a = await lauf();
  assert.deepEqual(a.galerie.map(g => [g.name, g.level]), [[PANGAIA, 2], [BARREL, 3]]);
  assert.deepEqual(a.areas, [PANGAIA]);
  const b = await lauf(t => { t.castle(1); zuschlag(t, 0, 4, [PANGAIA, BARREL]); });
  assert.deepEqual(b.galerie.map(g => [g.name, g.level]), [[PANGAIA, 5], [BARREL, 7]], 'Castle: Pangaia 2+4−1; Barrel (Decay) unverändert 3+4; trotzdem beide wählbar („regardless of its level")');
  assert.deepEqual(b.areas, [PANGAIA]);
});

test('Invader from the Cosmic Depths: „80 × Stufe des abgeworfenen Spells" — Schaden und Wählbarkeit folgen der aktuellen Handstufe (Castle, Ethan); Attacks bleiben gedruckt', async () => {
  const invader = require('../cards/effects/invader-from-the-cosmic-depths');
  const attack2 = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level === 2);
  const lauf = async (hand, mod, handIdx = 0) => {
    const t = neu({ hand });
    if (mod) mod(t);
    const inst = t.e._trackCard('Invader from the Cosmic Depths', 0, 'support', 0, 0); inst.zone = 'support';
    const ctx = { _engine: t.e, card: inst, cardOwner: 0, gameState: t.gs };
    const out = { kann: invader.canActivateCreatureEffect(ctx), t, hpVorher: t.gs.players[1].heroes[0].hp };
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'pickHandCard') { out.erlaubt = cfg.eligibleIndices; return { cardName: hand[handIdx], handIndex: handIdx }; }
      return { cancelled: true };
    };
    t.e.promptEffectTarget = async (pi, targets, cfg) => { out.beschr = cfg.description; return ['hero-1-0']; };
    if (out.kann) out.ok = await invader.onCreatureEffect(ctx);
    out.schaden = out.hpVorher - t.gs.players[1].heroes[0].hp;
    return out;
  };
  const HM = 'Healing Melody';   // Support Magic Lv2
  const ohne = await lauf([HM]);
  assert.equal(ohne.ok, true); assert.equal(ohne.schaden, 160, '80 × Lv2'); assert.match(ohne.beschr, /Deal 160 damage/);
  const castle = await lauf([HM], t => t.castle(1));
  assert.equal(castle.schaden, 80, 'Castle: Lv1 → 80');
  const ethan = await lauf(['Boiling Oil'], t => t.ethan(1));   // Destruction Lv2: Ethan −1
  assert.equal(ethan.schaden, 80, 'Ethan: Handkopie Lv1');
  const beide = await lauf([HM], t => { t.castle(1); t.ethan(1); });
  assert.deepEqual([beide.kann, beide.schaden], [true, 0], 'Castle −1 und Ethan −1: Lv2 → 0 — abwerfbar für 0 Schaden (Nr. 110)');
  // Cure (Lv1 Support): mit Castle Lv0 — ebenso
  const cure = await lauf(['Cure'], t => t.castle(0));
  assert.deepEqual([cure.kann, cure.schaden], [true, 0], 'Lv0 ist „level 4 or lower"');
  const ethanCure = await lauf(['Cure'], t => t.ethan(1));
  assert.deepEqual([ethanCure.kann, ethanCure.schaden], [true, 0], 'Ethan: Cure in der Hand ist Lv0');
  // Attack Lv2 bleibt Lv2 — auch mit Castle und Ethan
  const atk = await lauf([attack2.name], t => { t.castle(0); t.ethan(1); });
  assert.equal(atk.schaden, 160, 'Attack: gedruckte Stufe');
});

test('Aurora Borealis: die Galerie zeigt die AKTUELLE Stufe der Deck-Spells; der Sofort-Guss des Dritten ist nur wählbar, wenn seine aktuelle Stufe zur Schulstufe passt (Castle)', async () => {
  const aurora = require('../cards/effects/aurora-borealis');
  const HM = 'Healing Melody', CURE = 'Cure', MED = 'Meditation';
  const lauf = async (mod) => {
    const t = neu({ deck: [HM, CURE, MED, 'Heal'] });
    t.faehigkeit(0, 0, 'Magic Arts', 3); t.faehigkeit(0, 0, 'Support Magic', 1);
    if (mod) mod(t);
    const { ctx } = kontext(t, 'Aurora Borealis');
    const out = { t, wirkbar: null };
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGalleryMulti') { out.galerie = cfg.cards; out.max = cfg.selectCount; return { selectedCards: [HM, CURE, MED] }; } return { cancelled: true }; };
    t.e.promptSpellAuswahl = async (pi, cfg) => { if (cfg.type === 'cardGallery') { out.wirkbar = cfg.cards.map(c => c.name); return { cancelled: true }; } return { confirmed: true }; };
    t.e.showTriggeredEffect = async () => {};
    t.e.kannSofortWirken = () => true;
    await aurora.hooks.onPlay(ctx);
    return out;
  };
  const stufen = (o) => Object.fromEntries(o.galerie.map(g => [g.name, g.level]));
  const ohne = await lauf();
  assert.equal(ohne.max, 3);
  assert.deepEqual([stufen(ohne)[HM], stufen(ohne)[CURE]], [2, 1], 'Deck: gedruckte = aktuelle Stufe');
  assert.ok(!ohne.wirkbar || !ohne.wirkbar.includes(HM), 'ohne Castle: Support Magic 1 deckt Healing Melody (Lv2) nicht');
  const castle = await lauf(t => t.castle(1));
  assert.deepEqual([stufen(castle)[HM], stufen(castle)[CURE]], [1, 0], 'Castle: Deck-Spells −1 (Anzeige/Sortierung)');
  assert.ok(castle.wirkbar.includes(HM), 'Castle: Healing Melody ist Lv1 — der Dritte ist wirkbar');
});

test('Sabrina: die Surprise-Galerie („equal or lower level than the sacrificed Creature") liest die AKTUELLE Deck-Stufe; Kristall in der Hand zählt nicht; die Opfer-Kreatur bleibt gedruckt', async () => {
  const sabrina = require('../cards/effects/sabrina-the-psychic-witch');
  const cs = raw.cards || raw;
  require('../cards/effects/aquatic-shield').canTelekinesisActivate = () => true;   // einzige Lv2-Support-Surprise; Sabrina bietet sie sonst nicht mehr an (ohne Wirkung, Entscheidung 236), hier geht es nur um die Stufe
  const surp2 = karte('Aquatic Shield');          // Surprise Lv2, Magic Arts + Support Magic
  const surp1 = karte('Booby Trap');              // Surprise Lv1, nur Destruction Magic (Castle wirkt nicht)
  const crea = cs.find(c => c.cardType === 'Creature' && c.level === 1 && !/Artifact/.test(c.subtype || ''));
  assert.ok(surp2 && surp1 && crea);
  const lauf = async (mod) => {
    const t = neu({ deck: [surp2.name, surp1.name] });
    t.gs.players[0].supportZones[0][0] = [crea.name];
    const inst = t.e._trackCard(crea.name, 0, 'support', 0, 0); inst.zone = 'support'; inst.turnPlayed = 0;
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    const out = { kann: sabrina.canActivateHeroEffect(ctx), galerie: null };
    t.e.promptEffectTarget = async (pi, targets) => [targets[0].id];
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGallery') out.galerie = cfg.cards.map(c => c.name); return { cancelled: true }; };
    await sabrina.onHeroEffect(ctx);
    return out;
  };
  const ohne = await lauf();
  assert.deepEqual(ohne.galerie, [surp1.name], 'Opfer Lv1: die Lv2-Support-Surprise ist zu hoch');
  const castle = await lauf(t => t.castle(0));
  assert.deepEqual(castle.galerie.sort(), [surp1.name, surp2.name].sort(), 'Castle: Support-Surprise im Deck aktuell Lv1 — wählbar');
  const kristall = await lauf(t => t.crystal(0));
  assert.deepEqual(kristall.galerie, [surp1.name], 'Kristall (nur in der Hand) macht die Deck-Surprise nicht teurer');
  const ethan = await lauf(t => t.ethan(1));
  assert.deepEqual(ethan.galerie, [surp1.name], 'Ethan wirkt nur auf Spells in der Hand — nicht im Deck');
});

test('Trapping: „lv N or lower Surprise from your deck" — der Deck-Eintrag zählt mit aktueller Stufe (Castle senkt die Support-Surprise); Kristall/Ethan (nur Hand) ändern nichts; die Surprise landet verdeckt in der Zone', async () => {
  const trapping = require('../cards/effects/trapping');
  const AS = 'Aquatic Shield', BT = 'Booby Trap';
  const lauf = async (level, mod) => {
    const t = neu({ deck: [AS, BT] });
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardHeroOwner: 0, cardHeroIdx: 0, cardController: 0, cardOwner: 0 };
    const out = { t, kann: trapping.canFreeActivate(ctx, level), galerie: null };
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'cardGallery') { out.galerie = cfg.cards.map(c => c.name); return { cardName: out.galerie.includes(AS) ? AS : BT, source: 'deck' }; }
      return {};
    };
    if (out.kann) out.ok = await trapping.onFreeActivate(ctx, level);
    out.zone = t.gs.players[0].surpriseZones[0].slice();
    return out;
  };
  const ohne = await lauf(1);
  assert.deepEqual(ohne.galerie, [BT], 'Trapping 1: nur Lv1 (Aquatic Shield ist Lv2)');
  const castle = await lauf(1, t => t.castle(1));
  assert.deepEqual(castle.galerie, [AS, BT], 'Castle: Aquatic Shield aktuell Lv1');
  assert.deepEqual(castle.zone, [AS], 'die Surprise liegt in der Zone des Helden');
  const sonst = await lauf(1, t => { t.crystal(0); t.ethan(1); });
  assert.deepEqual(sonst.galerie, [BT], 'Kristall (+1) und Ethan (−1) gelten nur für Handspells');
  const t2 = await lauf(2);
  assert.deepEqual(t2.galerie, [AS, BT], 'Trapping 2 holt Lv2 ohnehin');
});

test('Sid: „level 3 or lower … as if level 0" — der Rabatt greift nur, wenn die AKTUELLE Stufe der geraubten Karte ≤ 3 ist (Mission Lv4: Castle/Ethan senken auf 3)', async () => {
  const sid = require('../cards/effects/sid-the-king-of-thieves');
  const MISSION = 'Mission of the Light Brigade', BO = 'Boiling Oil';
  const lauf = async (opp, mod) => {
    const t = neu({ oppDeck: opp });
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    t.e.promptGeneric = async (pi, cfg) => (cfg.type === 'cardGalleryMulti' ? { selectedCards: [cfg.cards[0].name] } : { cancelled: true });
    await sid.hooks.onBeforeHandDraw(ctx);
    const ps = t.gs.players[0];
    const i = ps.hand.length - 1;   // die geraubte Karte liegt zuletzt (vor ihr evtl. der Kristall)
    return { hand: ps.hand.slice(), rabatt: (ps._handLevelOffsetsTransient || {})[i] || 0,
      stufe: (n) => t.e.aktuelleStufe(karte(n), 0, { handIdx: i, heroIdx: 0 }) };
  };
  const ohne = await lauf([MISSION]);
  assert.deepEqual(ohne.hand, [MISSION]); assert.equal(ohne.rabatt, 0, 'Lv4: kein Sid-Rabatt'); assert.equal(ohne.stufe(MISSION), 4);
  const castle = await lauf([MISSION], t => t.castle(1));
  assert.equal(castle.rabatt, -4, 'Castle: aktuell Lv3 → Rabatt'); assert.equal(castle.stufe(MISSION), 0, 'Lv4 − 4 (Sid) − 1 (Castle) → 0');
  const ethan = await lauf([MISSION], t => t.ethan(1));
  assert.equal(ethan.rabatt, -4, 'Ethan: Handkopie Lv3 → Rabatt'); assert.equal(ethan.stufe(MISSION), 0);
  const normal = await lauf([BO]);
  assert.equal(normal.rabatt, -2); assert.equal(normal.stufe(BO), 0, 'Lv2: wie gehabt Stufe 0');
  const kristall = await lauf([BO], t => t.crystal(0));
  assert.equal(kristall.rabatt, -2, 'aktuell Lv3 (Kristall +1) ≤ 3 → Rabatt −2');
  const kristall4 = await lauf([MISSION], t => t.crystal(0));
  assert.equal(kristall4.rabatt, 0, 'Mission mit Kristall: aktuell Lv5 → kein Rabatt');
});

test('Silent Water Mizune: der Bonus „hero that could activate it" liest die aktuelle Stufe der Surprise (Castle); Ethan (nur Handspells) darf die Brett-Surprise nicht senken', async () => {
  const mizune = require('../cards/effects/silent-water-mizune');
  const AS = 'Aquatic Shield';   // Surprise Lv2, Magic Arts + Support Magic
  assert.equal(karte(AS).level, 2);
  const lauf = async (mod, SURPRISE = AS) => {
    const t = neu({});
    t.faehigkeit(0, 0, 'Magic Arts', 1);   // Zweischul-Spell: die Schulstufen zählen zusammen (1 < Lv2; mit Castle Lv1 genügt es)
    t.gs.players[0].surpriseZones[0] = [SURPRISE];
    const si = t.e._trackCard(SURPRISE, 0, 'surprise', 0, -1); si.zone = 'surprise'; si.faceDown = true;
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    let gezogen = 0;
    t.e.actionDrawCards = async (pi, n) => { gezogen += n; };
    t.e.promptEffectTarget = async (pi, targets) => [targets[0].id];
    t.e._fireBoardSentToDiscard = async () => {};
    await mizune.onHeroEffect(ctx);
    return { gezogen, ablage: t.gs.players[0].discardPile.slice() };
  };
  const ohne = await lauf();
  assert.equal(ohne.gezogen, 1, 'Magic Arts 1 deckt die Lv2-Surprise nicht: nur die Grundkarte');
  assert.deepEqual(ohne.ablage, [AS]);
  const castle = await lauf(t => t.castle(1));
  assert.equal(castle.gezogen, 2, 'Castle: aktuell Lv1 — der Held könnte sie aktivieren: +1 Karte');
  const ethan = await lauf(t => t.ethan(1));
  assert.equal(ethan.gezogen, 1, 'Ethan senkt nur Spells IN DER HAND — die Surprise liegt auf dem Brett/Ablage');
  // (Mana Absorbing Crystal: `heroMeetsLevelReq` rechnet den Kristall-Aufschlag trotz `pileSide` mit — Engine-Befund, siehe Bericht; hier nicht fixierbar.)
});

test('Yukana: „perform a level 1 or 2 Spell" — Auswahl nach aktueller Handstufe (Castle: Lv1 → 0 fällt heraus; Ethan: Lv3 → 2 kommt hinzu; Lv4 bleibt draußen)', async () => {
  const yukana = require('../cards/effects/yukana-the-scholar-on-the-run');
  const FODDER = ['Fireball', 'Fireball', 'Fireball', 'Fireball', 'Fireball'];
  const lauf = async (hand, mod) => {
    const t = neu({ hand: [...hand, ...FODDER], heldA: 'Yukana, the Scholar on the Run' });
    t.faehigkeit(0, 0, 'Wisdom', 3);
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 };
    const out = { kann: yukana.canActivateHeroEffect(ctx), wirkbar: yukana._test.wirkbar(t.e, 0, 0, 0) };
    t.e.promptSpellAuswahl = async (pi, cfg) => { out.galerie = cfg.cards.map(c => c.name); return { cancelled: true }; };
    if (out.kann) await yukana.onHeroEffect(ctx);
    return out;
  };
  const alle = ['Heal', 'Healing Melody', 'Armageddon', 'Mission of the Light Brigade'];   // Lv1 Support, Lv2 Support, Lv3 Destruction, Lv4 Support
  const ohne = await lauf(alle);
  assert.ok(ohne.wirkbar.includes('Heal') && ohne.wirkbar.includes('Healing Melody'), 'Lv1 und Lv2');
  assert.ok(!ohne.wirkbar.includes('Armageddon') && !ohne.wirkbar.includes('Mission of the Light Brigade'), 'Lv3/Lv4 nicht');
  assert.ok(ohne.galerie.includes('Healing Melody'), 'die Galerie bietet an, was wirkbar ist');
  const castle = await lauf(alle, t => t.castle(1));
  assert.ok(!castle.wirkbar.includes('Heal'), 'Castle: Heal ist Lv0 — „level 1 or 2" erfüllt sie nicht');
  assert.ok(castle.wirkbar.includes('Healing Melody'), 'Healing Melody Lv2 → 1');
  assert.ok(!castle.wirkbar.includes('Mission of the Light Brigade'), 'Mission Lv4 → 3');
  const ethan = await lauf(alle, t => t.ethan(1));
  assert.ok(ethan.wirkbar.includes('Armageddon'), 'Ethan: Armageddon Lv3 → 2');
  assert.ok(!ethan.wirkbar.includes('Heal'), 'Ethan: Heal Lv1 → 0');
  assert.ok(!ethan.galerie.includes('Heal') && ethan.galerie.includes('Armageddon'));
});

test('Furious Anger: „level 2 or lower Spell the user can use" — Ethan, Castle und der Handrabatt der KOPIE zählen (Divine Gift of Magic macht Armageddon Lv3 zu Lv0)', async () => {
  const fa = require('../cards/effects/furious-anger');
  const lauf = async (hand, mod, name) => {
    const t = neu({ hand: ['Furious Anger', ...hand] });
    t.faehigkeit(0, 0, 'Destruction Magic', 3); t.faehigkeit(0, 0, 'Support Magic', 3);
    if (mod) mod(t);
    const out = { erlaubt: fa.reactionCasterAllowed(t.gs, 0, 0, t.e) };
    let filter = null;
    t.e.performImmediateAction = async (pi, hi, cfg) => { filter = cfg.cardNameFilter; return { played: false }; };
    t.e.log = () => {};
    await fa.boardSentToDiscardResolve(t.e, 0, { cardName: 'x' }, { casterIdx: 0, casterSeite: 0 });
    out.filter = (n) => filter(n);
    return out;
  };
  const ohne = await lauf(['Armageddon']);
  assert.equal(ohne.erlaubt, false, 'Armageddon Lv3 > 2');
  assert.equal(ohne.filter('Armageddon'), false);
  const ethan = await lauf(['Armageddon'], t => t.ethan(1));
  assert.equal(ethan.erlaubt, true, 'Ethan: Lv2'); assert.equal(ethan.filter('Armageddon'), true);
  const castle = await lauf(['Mission of the Light Brigade'], t => t.castle(1));
  assert.equal(castle.erlaubt, false, 'Mission Lv4 − Castle = 3 > 2');
  const castle2 = await lauf(['Mission of the Light Brigade'], t => { t.castle(1); t.ethan(1); });
  assert.equal(castle2.erlaubt, true, 'Castle + Ethan: Lv2');
  // Handrabatt NUR dieser Kopie (Divine Gift of Magic, bis Zugende): Lv3 − 3 = 0
  const rabatt = await lauf(['Armageddon'], t => { t.gs.players[0]._handLevelOffsetsTransient = { 1: -3 }; });
  assert.equal(rabatt.erlaubt, true, 'die rabattierte Kopie ist aktuell Lv0');
  assert.equal(rabatt.filter('Armageddon'), true, 'Auswahlfilter sieht die niedrigste Kopie');
});

test('Victory Phoenix Cannon: Folgezauber „level 1 or lower Destruction Magic Spell" — Auswahl nach aktueller Handstufe (Ethan: Boiling Oil Lv2 → 1; Castle: Energy Drain Lv2 → 1)', async () => {
  const vpc = require('../cards/effects/victory-phoenix-cannon');
  const lauf = async (hand, mod) => {
    const t = neu({ hand });
    t.faehigkeit(0, 0, 'Destruction Magic', 1);
    t.gs.players[0].heroes[0].hp -= 50;   // Energy Drain braucht einen verletzten Nutzer
    if (mod) mod(t);
    const { ctx } = kontext(t, 'Victory Phoenix Cannon');
    const out = { galerie: null, gefragt: 0 };
    ctx.promptDamageTarget = async () => ({ type: 'hero', owner: 1, heroIdx: 0 });
    ctx.promptConfirmEffect = async () => { out.gefragt++; return true; };
    t.e._mitSpellAuswahl = async (fn) => fn();
    t.e.promptSpellAuswahl = async (pi, cfg) => { out.galerie = cfg.cards.map(c => c.name); return { cancelled: true }; };
    const hpVorher = t.gs.players[1].heroes[0].hp;
    await vpc.hooks.onPlay(ctx);
    out.schaden = hpVorher - t.gs.players[1].heroes[0].hp;
    return out;
  };
  const hand = ['Boiling Oil', 'Energy Drain', 'Fire Bolts'];   // Lv2 Destruction, Lv2 Destruction+Support, Lv1 Destruction
  const ohne = await lauf(hand);
  assert.equal(ohne.schaden, 200, 'der erste Teil trifft wie gedruckt');
  assert.equal(ohne.gefragt, 1); assert.deepEqual(ohne.galerie, ['Fire Bolts'], 'nur Lv1');
  const ethan = await lauf(hand, t => t.ethan(1));
  assert.equal(ethan.galerie.includes('Boiling Oil'), true, 'Ethan: Boiling Oil Lv1'); assert.ok(ethan.galerie.includes('Energy Drain'), 'Ethan senkt auch Energy Drain');
  const castle = await lauf(hand, t => t.castle(1));
  assert.deepEqual(castle.galerie.sort(), ['Energy Drain', 'Fire Bolts'], 'Castle: nur der Support-Magic-Spell Energy Drain fällt auf Lv1; Boiling Oil bleibt Lv2');
});

test('Skeleton Priest: „level 1 or lower … Spell from your discard pile" — Ablage-Stufe: Castle senkt, Ethan/Kristall (nur Hand) wirken nicht', async () => {
  const priest = require('../cards/effects/skeleton-priest');
  const lauf = async (mod) => {
    const t = neu({ discard: ['Boiling Oil', 'Fire Bolts', 'Energy Drain'] });   // Lv2 Destruction, Lv1 Destruction, Lv2 Destruction+Support
    if (mod) mod(t);
    const inst = t.e._trackCard('Skeleton Priest', 0, 'support', 0, 0); inst.zone = 'support';
    const ctx = { _engine: t.e, gameState: t.gs, card: inst, cardOwner: 0, cardHeroIdx: 0 };
    const out = { kann: priest.canActivateCreatureEffect(ctx) };
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'cardGallery') out.galerie = cfg.cards.map(c => c.name).sort(); return { cancelled: true }; };
    if (out.kann) await priest.onCreatureEffect(ctx);
    return out;
  };
  const ohne = await lauf();
  assert.deepEqual(ohne.galerie, ['Fire Bolts'], 'nur Lv1');
  const castle = await lauf(t => t.castle(1));
  assert.deepEqual(castle.galerie, ['Energy Drain', 'Fire Bolts'], 'Castle: Energy Drain (Support Magic) wirkt auch in der Ablage: Lv1');
  const ethan = await lauf(t => t.ethan(1));
  assert.deepEqual(ethan.galerie, ['Fire Bolts'], 'Ethan senkt nur Spells in der HAND — Boiling Oil in der Ablage bleibt Lv2');
  const kristall = await lauf(t => t.crystal(0));
  assert.deepEqual(kristall.galerie, ['Fire Bolts'], 'Kristall hebt nur Handspells — Fire Bolts in der Ablage bleibt Lv1');
});

test('Skeleton Wizard: „level 1 or lower Magic Arts Spell from your hand" — wählbare Handplätze nach aktueller Stufe (Castle: Sacrifice to Divinity Lv2 → 1; Ethan: Butterfly Cloud Lv2 → 1)', async () => {
  const wiz = require('../cards/effects/skeleton-wizard');
  const lauf = async (mod, hand = ['Sacrifice to Divinity', 'Butterfly Cloud', 'Live Show']) => {
    const t = neu({ hand });
    t.gs.players[0].mainDeck.push('Divinity');   // Sacrifice to Divinity ohne Divinity wäre nutzlos = nicht spielbar
    // eine opferbare Kreatur (Spielbedingung von Sacrifice to Divinity)
    t.gs.players[0].supportZones[0][0] = ['Cute Dog'];
    const dog = t.e._trackCard('Cute Dog', 0, 'support', 0, 0); dog.zone = 'support';
    if (mod) mod(t);
    const inst = t.e._trackCard('Skeleton Wizard', 0, 'support', 0, 1); inst.zone = 'support';
    const ctx = { _engine: t.e, gameState: t.gs, card: inst, cardOwner: 0, cardHeroIdx: 0 };
    const out = { kann: wiz.canActivateCreatureEffect(ctx) };
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'handPick') out.erlaubt = cfg.eligibleIndices.slice(); return { cancelled: true }; };
    if (out.kann) await wiz.onCreatureEffect(ctx);
    return out;
  };
  const ohne = await lauf();
  assert.deepEqual(ohne.erlaubt, [2], 'nur Live Show (Lv1)');
  const castle = await lauf(t => t.castle(1));
  assert.deepEqual(castle.erlaubt, [0, 2], 'Castle: Sacrifice to Divinity (Support Magic) Lv1; Butterfly Cloud (nur Magic Arts) bleibt Lv2');
  const ethan = await lauf(t => t.ethan(1));
  assert.deepEqual(ethan.erlaubt, [0, 1, 2], 'Ethan: beide Lv2-Spells in der Hand sind Lv1');
  const nur = await lauf(null, ['Sacrifice to Divinity']);
  assert.equal(nur.kann, false);
  const nurCastle = await lauf(t => t.castle(0), ['Sacrifice to Divinity']);
  assert.equal(nurCastle.kann, true, 'mit Castle ist die Aktivierung überhaupt erst möglich');
});

test('Sparkfly Queen: geholte Karten gelten „as if their levels were reduced by 3" — der −3-Abzug stapelt mit Castle/Ethan auf der AKTUELLEN Stufe (Mission Lv4 → 0)', async () => {
  const queen = require('../cards/effects/sparkfly-queen');
  const MISSION = 'Mission of the Light Brigade', BO = 'Boiling Oil';
  const lauf = async (opp, mod) => {
    const t = neu({ oppDeck: opp, heldA2: 'Held A2' });
    t.faehigkeit(0, 0, 'Support Magic', 1); t.faehigkeit(0, 1, 'Support Magic', 1);
    const q = t.e._trackCard('Sparkfly Queen', 0, 'support', 0, 0); q.zone = 'support';
    if (mod) mod(t);
    const ctx = { _engine: t.e, gameState: t.gs, card: q, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0, modus: 'main' };
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'optionPicker') return { optionId: 'attack-spell-creature' };
      if (cfg.type === 'cardGalleryMulti') return { selectedCards: cfg.cards.map(c => c.name).slice(0, cfg.selectCount) };
      return { cancelled: true };
    };
    t.e.handZugangSync = t.e.handZugangSync.bind(t.e);
    const ok = await queen.onCreatureEffect(ctx);
    const ps = t.gs.players[0];
    const i = ps.hand.length - 1;
    return { ok, hand: ps.hand.slice(), abzug: (ps._handLevelOffsetsTransient || {})[i] || 0, filter: (ps._handLevelOffsetHeroFilter || {})[i],
      stufe: (n) => t.e.aktuelleStufe(karte(n), 0, { handIdx: i, heroIdx: 0 }), spielbar: (n, hi) => t.e.heroMeetsLevelReq(0, hi, karte(n), { handIdx: i }) };
  };
  const ohne = await lauf([MISSION]);
  assert.equal(ohne.ok, true); assert.deepEqual(ohne.hand, [MISSION]);
  assert.equal(ohne.abzug, -3); assert.equal(ohne.stufe(MISSION), 1, 'Lv4 − 3');
  assert.equal(ohne.spielbar(MISSION, 0), true, 'der Queen-Held (Support Magic 1) wirkt die Lv1-Fassung'); assert.equal(ohne.spielbar(MISSION, 1), false, 'nur „the corresponding Hero": der andere Held bleibt bei Lv4');
  const castle = await lauf([MISSION], t => t.castle(1));
  assert.equal(castle.stufe(MISSION), 0, 'Castle: aktuell Lv3, dann −3 → 0 (nicht Lv1)');
  const ethan = await lauf([MISSION], t => t.ethan(1));
  assert.equal(ethan.stufe(MISSION), 0, 'Ethan: Lv3 − 3');
  const bo = await lauf([BO], t => t.castle(1));
  assert.equal(bo.stufe(BO), 0, 'Lv2 − 3 → 0 (nie negativ), Castle ohne Wirkung auf Destruction');
});

test('Cataclysm: „While there is an Area in play, this Spell\'s level becomes 0" — Handkopie Lv3 → 0 mit irgendeiner Area (auch Castle); ohne Area Lv3; Ethan senkt nicht unter 0', () => {
  const mit = (o, f) => { const t = neu(o); t.e._trackCard('Cataclysm', 0, 'hand', -1, -1); if (f) f(t); return t; };
  const t0 = mit({ hand: ['Cataclysm'] });
  const cat = karte('Cataclysm');
  assert.equal(t0.e.aktuelleStufe(cat, 0, { handIdx: 0 }), 3);
  assert.equal(t0.e.heroMeetsLevelReq(0, 0, cat, { handIdx: 0 }), false, 'ohne Area: Held ohne Destruction Magic kann nicht wirken');
  const c = mit({ hand: ['Cataclysm'] }, t => t.castle(1));
  assert.equal(c.e.aktuelleStufe(cat, 0, { handIdx: 0 }), 0, 'mit Area: Lv0');
  assert.equal(c.e.heroMeetsLevelReq(0, 0, cat, { handIdx: 0 }), true);
  const e = mit({ hand: ['Cataclysm'] }, t => { t.castle(1); t.ethan(1); });
  assert.equal(e.e.aktuelleStufe(cat, 0, { handIdx: 0 }), 0, 'Ethan zusätzlich: nie unter 0');
  // Deck/Ablage: der Kartentext nennt keine Zone — die Senkung gehört zur Karte (`eigeneStufenSenkung`), auch ohne Handkopie (Skeleton Priest, Friedhelm)
  const d = neu({ discard: ['Cataclysm'] }); d.castle(1);
  assert.equal(d.e.aktuelleStufe(cat, 0, { pileSide: 'discard' }), 0, 'Ablagekopie mit Area: Lv0');
  assert.equal(neu({ discard: ['Cataclysm'] }).e.aktuelleStufe(cat, 0, { pileSide: 'discard' }), 3, 'Ablagekopie ohne Area: Lv3');
});

// Zweitziel-Helden (Bartas/Grisgar): Angebot nach einem Treffer auf genau 1 Ziel, wenn die Stufe des Spells < Fähigkeitsstufe
async function zweitziel(heldModul, o, spellName, mod) {
  const t = neu({ heldA: o.held });
  t.faehigkeit(0, 0, o.faehigkeit, o.stufe);
  // zweites mögliches Ziel auf der Gegenseite
  t.gs.players[1].supportZones[0][0] = ['Cute Dog'];
  const dog = t.e._trackCard('Cute Dog', 1, 'support', 0, 0); dog.zone = 'support';
  if (mod) mod(t);
  let gefragt = 0;
  t.e.zweitwurfHatLegalesZiel = async () => true;
  const ctx = {
    _engine: t.e, gameState: t.gs, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0, casterIdx: 0, heroIdx: 0, attachedHero: t.gs.players[0].heroes[0],
    spellName, spellCardData: karte(spellName), damageTargets: [{ id: 'hero-1-0' }],
    promptConfirmEffect: async () => { gefragt++; return false; },
  };
  await heldModul.hooks.afterSpellResolved(ctx);
  return gefragt;
}

test('Bartas: „original level" — Energy Drain (Destruction+Support, gedruckt Lv2) bleibt bei Destruction Magic 2 ohne Zweitwurf, auch wenn Castle ihn aktuell auf Lv1 senkt', async () => {
  const bartas = require('../cards/effects/bomb-berserker-bartas');
  const o = { held: 'Bomb Berserker Bartas', faehigkeit: 'Destruction Magic', stufe: 2 };
  assert.equal(karte('Energy Drain').level, 2);
  assert.equal(await zweitziel(bartas, o, 'Energy Drain'), 0, 'gedruckt Lv2 ≥ Destruction 2: kein Angebot');
  assert.equal(await zweitziel(bartas, o, 'Energy Drain', t => t.castle(1)), 0, 'Castle senkt nur die AKTUELLE Stufe — „original level" bleibt 2: weiterhin kein Angebot');
  assert.equal(await zweitziel(bartas, o, 'Fire Bolts'), 1, 'Gegenprobe: Lv1 < 2 → Angebot');
  assert.equal(await zweitziel(bartas, o, 'Boiling Oil', t => t.ethan(1)), 0, 'Ethan (nur Hand) ändert die Originalstufe 2 nicht');
  // Gegenseite: ein Spell, dessen Originalstufe unter der Fähigkeit liegt, behält das Angebot, auch wenn die aktuelle Stufe 0 ist
  assert.equal(await zweitziel(bartas, o, 'Holy Selection', t => t.castle(1)), 1, 'Holy Selection (Destruction+Support, original Lv1): Angebot bleibt');
});

test('Grisgar: der Zweitwurf-Vergleich nutzt die AKTUELLE Stufe (Text: level is lower, nicht original) — Castle öffnet das Angebot', async () => {
  const grisgar = require('../cards/effects/grisgar-emissary-of-the-demon-lord');
  const o = { held: 'Grisgar, Emissary of the Demon Lord', faehigkeit: 'Decay Magic', stufe: 1 };
  assert.equal(karte('Dangerous Knowledge').level, 1);
  assert.equal(await zweitziel(grisgar, o, 'Dangerous Knowledge'), 0, 'gedruckt Lv1 ≥ Decay 1: kein Angebot');
  assert.equal(await zweitziel(grisgar, o, 'Dangerous Knowledge', t => t.castle(1)), 1, 'Castle: aktuell Lv0 < Decay 1 — Angebot (Grisgar liest die aktuelle Stufe)');
  assert.equal(await zweitziel(grisgar, { ...o, stufe: 2 }, 'Dangerous Knowledge'), 1, 'Gegenprobe: Decay 2 > Lv1 → Angebot');
});

test('Difficulty Lever: „original level of 3 or lower" — bleibt gedruckt: Castle/Ethan machen Mission (Lv4) nicht wählbar; ein Zuschlag auf Armageddon (Lv3) sperrt sie nicht', async () => {
  const lever = require('../cards/effects/difficulty-lever');
  const lauf = async (hand, mod) => {
    const t = neu({ hand });
    if (mod) mod(t);
    const out = { kann: lever.canActivate(t.gs, 0, t.e) };
    t.e.promptSpellAuswahl = async (pi, cfg) => { out.galerie = cfg.cards.map(c => [c.name, c.level]); return { cancelled: true }; };
    const r = await lever.resolve(t.e, 0);
    out.cancelled = !!r?.cancelled;
    return out;
  };
  const MISSION = 'Mission of the Light Brigade';
  assert.equal((await lauf([MISSION])).kann, false, 'Original Lv4');
  assert.equal((await lauf([MISSION], t => t.castle(1))).kann, false, 'Castle: aktuell Lv3, original Lv4 — weiterhin nicht wählbar');
  assert.equal((await lauf([MISSION], t => t.ethan(1))).kann, false, 'Ethan: Handkopie aktuell Lv3, original Lv4 — nicht wählbar');
  const a = await lauf(['Armageddon'], t => zuschlag(t, 0, 2, ['Armageddon']));
  assert.equal(a.kann, true, 'Original Lv3: wählbar, auch wenn ein Zuschlag die aktuelle Stufe auf 5 hebt');
  assert.deepEqual(a.galerie, [['Armageddon', 3]], 'Anzeige: Originalstufe');
  const b = await lauf(['Healing Melody'], t => t.castle(1));
  assert.deepEqual(b.galerie, [['Healing Melody', 2]], 'Castle senkt die aktuelle Stufe auf 1, der Hebel zeigt/liest die Originalstufe 2');
});

test('Ethan selbst: Auslöser „original level of 4 or higher" liest die GEDRUCKTE Stufe (Castle senkt Mission auf 3 — Ethan kommt trotzdem); nach der Beschwörung senkt er die Handstufen beider Seiten, in der Hand nicht', async () => {
  const ethan = require('../cards/effects/ethan-the-prodigy');
  const MISSION = 'Mission of the Light Brigade';
  const lauf = async (spell, mod, ja = false) => {
    const t = neu({ hand: [ETHAN] });
    t.faehigkeit(0, 0, 'Summoning Magic', 1);
    const inst = t.e._trackCard(ETHAN, 0, 'hand', -1, -1);
    if (mod) mod(t);
    let gefragt = 0;
    t.e.promptGeneric = async (pi, cfg) => { if (cfg.type === 'confirm') { gefragt++; return ja ? { confirmed: true } : { cancelled: true }; } if (cfg.type === 'zonePick') { return { owner: cfg.zones[0].owner, heroIdx: cfg.zones[0].heroIdx, slotIdx: cfg.zones[0].slotIdx }; } return { cancelled: true }; };
    t.e._confirmSaidYes = (x) => !!(x && (x === true || x.confirmed));
    const ctx = { _engine: t.e, gameState: t.gs, card: inst, cardOwner: 0, casterIdx: 0, spellCardData: karte(spell), spellName: spell, setFlag(k, v) { this[k] = v; } };
    await ethan.hooks.afterSpellResolved(ctx);
    return { t, gefragt, inst };
  };
  assert.equal((await lauf(MISSION)).gefragt, 1, 'Original Lv4: Angebot');
  assert.equal((await lauf(MISSION, t => t.castle(1))).gefragt, 1, 'Castle: aktuell Lv3, original Lv4 — Angebot bleibt (original level)');
  assert.equal((await lauf('Armageddon', t => zuschlag(t, 0, 2, ['Armageddon']))).gefragt, 0, 'Original Lv3, aktuell Lv5 durch Zuschlag: kein Angebot');
  assert.equal((await lauf('Healing Melody', t => t.castle(1))).gefragt, 0, 'Lv2: kein Angebot');
  // angenommen: Ethan wird beschworen und senkt danach die Handstufen
  const voll = await lauf(MISSION, null, true);
  assert.ok(voll.t.e.cardInstances.some(c => c.name === ETHAN && c.zone === 'support'), 'Ethan liegt auf dem Brett');
  voll.t.gs.players[0].hand.push('Healing Melody');
  assert.equal(voll.t.e.aktuelleStufe(karte('Healing Melody'), 0, { handIdx: voll.t.gs.players[0].hand.length - 1 }), 1, 'jetzt Lv2 − 1');
  // die Handkopie senkt nichts — nur Ethan auf dem Brett
  const t = neu({ hand: ['Healing Melody'] });
  t.e._trackCard(ETHAN, 1, 'hand', -1, -1);
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 0, { handIdx: 0 }), 2, 'Ethan in der Hand: keine Senkung');
  t.ethan(1);
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 0, { handIdx: 0 }), 1, 'Ethan auf dem Brett: beide Seiten −1');
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 1, { handIdx: 0 }) >= 0, true);
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 0, { pileSide: 'discard' }), 2, 'Ablage unberührt');
  assert.equal(t.e.aktuelleStufe(karte('Healing Melody'), 0, { pileSide: 'deck' }), 2, 'Deck unberührt');
  assert.equal(t.e.aktuelleStufe(karte('Heal'), 0, { handIdx: 0 }) , 0, 'Lv1 → 0, nie negativ (Heal bei Hand-Lesung)');
  // ein Attack/Creature in der Hand wird nicht gesenkt („Spells")
  const atk = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level === 2);
  assert.equal(t.e.aktuelleStufe(atk, 0, { handIdx: 0 }), 2, 'Attacks bleiben');
});

test('Divine Gift of Magic: wählbar sind Spells mit AKTUELLER Stufe ≥ 1 (Castle: Cure → Lv0 fällt heraus); der −3-Rabatt trifft nur die gewählte Kopie und stapelt mit Castle/Ethan', async () => {
  const gift = require('../cards/effects/divine-gift-of-magic');
  const lauf = async (mod, wahlIdx) => {
    const t = neu({ hand: ['Divine Gift of Magic', 'Cure', 'Healing Melody', 'Mission of the Light Brigade', 'Mission of the Light Brigade'] });
    if (mod) mod(t);
    const { ctx } = kontext(t, 'Divine Gift of Magic');
    const out = { t };
    t.e.promptGeneric = async (pi, cfg) => {
      if (cfg.type === 'pickHandCard') { out.erlaubt = cfg.eligibleIndices.slice(); return wahlIdx == null ? { cancelled: true } : { cardName: t.gs.players[0].hand[wahlIdx], handIndex: wahlIdx }; }
      return { cancelled: true };
    };
    t.e.aufdeckEreignis = async () => ({ geloescht: [] });
    await gift.hooks.onPlay(ctx);
    out.stufe = (i) => t.e.aktuelleStufe(karte(t.gs.players[0].hand[i]), 0, { handIdx: i });
    return out;
  };
  const ohne = await lauf(null, 3);
  assert.deepEqual(ohne.erlaubt, [1, 2, 3, 4], 'ohne Modulation: jeder Spell ≥ Lv1');
  assert.equal(ohne.stufe(3), 1, 'Mission Lv4 − 3 (nur die gewählte Kopie)'); assert.equal(ohne.stufe(4), 4, 'zweite Kopie unberührt');
  const castle = await lauf(t => t.castle(1), 3);
  assert.deepEqual(castle.erlaubt, [2, 3, 4], 'Castle: Cure ist Lv0 — kein Ziel; Healing Melody noch Lv1');
  assert.equal(castle.stufe(3), 0, 'Lv4 − 1 (Castle) − 3 (Gift) = 0 (nie negativ)'); assert.equal(castle.stufe(4), 3);
  const ethan = await lauf(t => t.ethan(1), null);
  assert.deepEqual(ethan.erlaubt, [2, 3, 4], 'Ethan: Cure in der Hand ist Lv0');
});

test('Create Secret Room: „level is treated as 0" bei Trapping ≥ 1 — Senkung nur der Handkopie, mit Ethan/Castle nie unter 0', () => {
  const mit = (f) => { const t = neu({ hand: ['Create Secret Room'] }); t.e._trackCard('Create Secret Room', 0, 'hand', -1, -1); if (f) f(t); return t; };
  const csr = karte('Create Secret Room');
  const stufe = (t) => t.e.effectiveCardLevel(csr, 0, { heroIdx: 0, handIdx: 0 });
  assert.equal(stufe(mit()), 1);
  assert.equal(stufe(mit(t => t.faehigkeit(0, 0, 'Trapping', 1))), 0, 'Trapping 1: Lv0');
  assert.equal(stufe(mit(t => { t.faehigkeit(0, 0, 'Trapping', 1); t.ethan(1); })), 0, 'Ethan zusätzlich: nie unter 0');
  assert.equal(stufe(mit(t => t.ethan(1))), 0, 'Ethan allein (ohne Trapping): Lv1 − 1');
  const t = mit(t => t.faehigkeit(0, 0, 'Trapping', 1));
  assert.equal(t.e.effectiveCardLevel(csr, 0, { heroIdx: 0, pileSide: 'deck' }), 1, 'Deck: die Senkung gilt nur für die Handkopie');
  assert.equal(require('../cards/effects/create-secret-room').inherentAction(t.gs, 0, 0, t.e), true);
});

test('Sorin: „level 3 or lower Attacks regardless of their level" betrifft nur Attacks — Castle/Ethan (Spells) ändern nichts; Spells werden nie freigestellt', () => {
  const sorin = require('../cards/effects/sorin-the-warden-of-blood-rock');
  const t = neu({ hand: ['Healing Melody'] });
  t.castle(1); t.ethan(1);
  const atk3 = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level === 3);
  const atk4 = (raw.cards || raw).find(c => c.cardType === 'Attack' && c.level === 4);
  assert.equal(sorin.canBypassLevelReqForCard(t.gs, 0, 0, atk3), true);
  assert.equal(sorin.canBypassLevelReqForCard(t.gs, 0, 0, atk4), false, 'Attack Lv4 bleibt gedruckt Lv4');
  assert.equal(sorin.canBypassLevelReqForCard(t.gs, 0, 0, karte('Healing Melody')), false, 'ein Spell ist nie freigestellt (auch nicht mit Castle: Lv1)');
});
