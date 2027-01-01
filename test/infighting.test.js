'use strict';
// Infighting: eine gegnerische Creature setzt ihren aktiven Effekt ein und wählt dabei — nach MEINER Wahl — eine ANDERE Creature desselben Spielers (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/infighting');

const CARD = 'Infighting';

/** `kreaturen` = Namen auf Gegners Support-Zonen (Held 0, Slots 0..); Spieler 0 (Infighting) wird als CPU geführt, damit seine Zielwahlen ohne Client laufen. */
function neu(kreaturen, { eigene = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 600, maxHp: 600, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  const inst = kreaturen.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  const meine = eigene.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  return { e, gs, inst, meine };
}
const eintrag = (i) => ({ id: `equip-${i.owner}-${i.heroIdx}-${i.zoneSlot}`, type: 'equip', owner: i.owner, heroIdx: i.heroIdx, slotIdx: i.zoneSlot, cardName: i.name, cardInstance: i });
const ctxFuer = (e, gs, wahl) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0],
  promptDamageTarget: async (cfg) => { ctxFuer.letzte = cfg; return typeof wahl === 'function' ? wahl(cfg) : wahl; } });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.inherentAction, true);
  assert.equal(S.requiresTarget, true);
  assert.equal(S.blindedEigeneZiele, false);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell');
  assert.equal(k.subtype, 'Normal');
  assert.match(k.effect, /choosing another Creature your opponent controls of your choice\. This counts as an additional Action\./);
});

test('spellPlayCondition: braucht eine gegnerische Creature, deren Effekt EINE andere Creature desselben Spielers wählen kann', () => {
  const keine = neu([]);
  assert.equal(S.spellPlayCondition(keine.gs, 0, keine.e), false);
  const allein = neu(['Cannon Tower']);                 // Effekt passt, aber keine ANDERE Creature
  assert.equal(S.spellPlayCondition(allein.gs, 0, allein.e), false);
  const passt = neu(['Cannon Tower', 'Cavalry']);       // „choose a target and deal 150 damage" — Cavalry ist wählbar
  assert.equal(S.spellPlayCondition(passt.gs, 0, passt.e), true);
  const nurGegner = neu(['Burning Skeleton', 'Cavalry']); // „choose a target YOUR OPPONENT controls": Seitenbeschränkung ausgesetzt → eine andere Creature des Besitzers reicht
  assert.equal(S.spellPlayCondition(nurGegner.gs, 0, nurGegner.e), true);
  const mehrfach = neu(['Mr. Jiggles', 'Cavalry']);      // „up to 2 targets": unter Infighting genau EIN Ziel
  assert.equal(S.spellPlayCondition(mehrfach.gs, 0, mehrfach.e), true);
  const brennt = neu(['Burning Skeleton', 'Cavalry']);   // Statusbedingung: schon brennende Creature ist kein Ziel
  brennt.inst[1].counters.burned = true;
  assert.equal(S.spellPlayCondition(brennt.gs, 0, brennt.e), false);
  const ohneEffekt = neu(['Treasure Skeleton', 'Cavalry']); // aktiver Effekt ohne Zielwahl
  assert.equal(S.spellPlayCondition(ohneEffekt.gs, 0, ohneEffekt.e), false);
});

test('Statusbedingung am Ziel: Glasowt braucht eine BRENNENDE andere Creature, Pet Snake eine vergiftete', () => {
  const t = neu(['Glasowt', 'Cavalry']);
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false);
  t.inst[1].counters.burned = true;
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  const p = neu(['Pet Snake', 'Cavalry']);
  assert.equal(S.spellPlayCondition(p.gs, 0, p.e), false);
  p.inst[1].counters.poisoned = true;
  assert.equal(S.spellPlayCondition(p.gs, 0, p.e), true);
});

test('Zielfilter der Karte: nur geeignete gegnerische Creatures; eigene Creatures und Creatures ohne passenden Effekt fallen weg', async () => {
  const t = neu(['Cannon Tower', 'Cavalry', 'Treasure Skeleton'], { eigene: ['Cannon Tower'] });
  let erg = null;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, (cfg) => {
    erg = { turm: cfg.condition({ type: 'equip', cardInstance: t.inst[0] }), kavallerie: cfg.condition({ type: 'equip', cardInstance: t.inst[1] }),
      skelett: cfg.condition({ type: 'equip', cardInstance: t.inst[2] }), meinTurm: cfg.condition({ type: 'equip', cardInstance: t.meine[0] }) };
    return null;
  }));
  assert.deepEqual(erg, { turm: true, kavallerie: false, skelett: false, meinTurm: false });
  assert.equal(t.gs._spellCancelled, true);
});

test('Ausführung: die Creature feuert für ihren Besitzer, der Infighting-Spieler wählt — nur andere Creatures des Besitzers stehen zur Wahl', async () => {
  const t = neu(['Cannon Tower', 'Cavalry', 'Cavalry'], { eigene: ['Cavalry'] });
  const [turm, kav1, kav2] = t.inst;
  const hp0 = [kav1, kav2].map(k => t.e.getCurrentHp?.(k) ?? k.counters?.currentHp ?? null);
  let angeboten = null, gefragt = null;
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { angeboten = ziele.map(z => z.id); gefragt = p; return [ziele[0].id]; };
  const heldHp = t.gs.players[0].heroes[0].hp, gegnerHp = t.gs.players[1].heroes[0].hp;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(turm)));
  assert.equal(gefragt, 0, 'der Infighting-Spieler wählt');
  assert.deepEqual(angeboten.sort(), [eintrag(kav1).id, eintrag(kav2).id].sort(), 'nur die anderen Creatures des Besitzers (nicht der Turm, keine eigene Creature, keine Helden)');
  assert.equal(t.gs.players[0].heroes[0].hp, heldHp, 'mein Held bleibt unberührt');
  assert.equal(t.gs.players[1].heroes[0].hp, gegnerHp, 'auch der gegnerische Held nicht');
  const nachher = t.e.cardInstances.filter(c => c.id === kav1.id || c.id === kav2.id);
  assert.ok(nachher.length < 2 || [kav1, kav2].some((k, i) => (t.e.getCurrentHp?.(k) ?? k.counters?.currentHp) !== hp0[i]), 'eine der beiden Cavalry hat den Treffer genommen');
  assert.equal(t.gs.hoptUsed?.[`creature-effect:${turm.id}`], t.gs.turn, 'Einmal-Limit des Turms ist verbraucht');
  assert.notEqual(t.gs._spellCancelled, true);
  // und danach ist der Turm nicht mehr geeignet
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false);
});

test('Ausführung: die gewählte Creature nimmt den Schaden des Effekts (Cannon Tower: 150)', async () => {
  const t = neu(['Cannon Tower', 'Cavalry']);
  const [turm, kav] = t.inst;
  const vorher = t.e.cardInstances.length;
  t.e._getCpuTargetResponse = async (ziele) => [ziele[0].id];
  const lebteVorher = t.e.cardInstances.includes(kav);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(turm)));
  const log = t.gs.log.map(l => JSON.stringify(l)).join('\n');
  assert.ok(lebteVorher);
  // Cavalry hat weniger als 150 HP (Kartendaten) → sie stirbt am Treffer, oder trägt Schaden; in beiden Fällen ist sie nicht mehr unversehrt
  const cd = require('../data/cards.json'); const hp = (cd.cards || cd).find(c => c.name === 'Cavalry').hp;
  const noch = t.e.cardInstances.includes(kav);
  assert.ok(hp <= 150 ? !noch : noch, `Cavalry (HP ${hp}) lebt: ${noch}\n${log.slice(-400)}`);
  assert.ok(vorher >= 2);
});

test('Mehrere Pfade (X OR Y): Pfade ohne Zielwahl fallen weg, genau einer wird automatisch genommen, bei 2+ wählt der Infighting-Nutzer', async () => {
  const { waehlePfad } = require('../cards/effects/_pfad-shared');
  const t = neu(['Embodiment of Biseria', 'Cavalry']);
  const [bis] = t.inst;
  // Embodiment: „300 damage OR Freeze all" — nur der Schadensweg hat eine Zielwahl → Infighting zwingt ihn (der Besitzer bekommt kein Menü)
  let menues = 0;
  t.e.promptGeneric = async () => { menues++; return { optionId: 'freeze' }; };
  let angeboten = null;
  t.e._getCpuTargetResponse = async (ziele) => { angeboten = ziele.map(z => z.id); return [ziele[0].id]; };
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(bis)));
  assert.equal(menues, 0, 'kein Pfadmenü: genau ein Pfad mit Zielwahl wird automatisch genommen');
  assert.ok(angeboten && angeboten.every(id => id !== eintrag(bis).id), 'gewählt wurde (vom Infighting-Spieler) eine andere Creature');

  // 2+ Pfade mit Zielwahl → der Infighting-Nutzer (waehler) entscheidet, die Pfade ohne Zielwahl fehlen im Menü
  const u = neu(['Cannon Tower', 'Cavalry']);
  const turm = u.inst[0];
  u.e._fremdeZielwahl = { instId: turm.id, cardName: turm.name, besitzer: 1, waehler: 0, nurKreaturen: true, zielwahlPfade: ['a', 'b'] };
  u.e._activeCreatureEffect = { instId: turm.id, cardName: turm.name, owner: 1 };
  let gefragt = null, optionen = null;
  u.e.promptGeneric = async (p, cfg) => { gefragt = p; optionen = cfg.options.map(o => o.id); return { optionId: 'b' }; };
  const w = await waehlePfad(u.e, 1, [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'gold', label: 'Gold' }], { title: 'x' });
  assert.equal(gefragt, 0, 'der Infighting-Nutzer entscheidet');
  assert.deepEqual(optionen, ['a', 'b'], 'der Pfad ohne Zielwahl wird nicht angeboten');
  assert.equal(w.id, 'b');
});

test('Pfad mit Zielwahl gesperrt/nicht zahlbar → Creature nicht geeignet (Harpthenean ohne Gold, Embodiment unter Schadenssperre)', () => {
  const h = neu(['Harpthenean War Counselor', 'Cavalry']);
  h.gs.players[1].gold = 0;
  assert.equal(S.spellPlayCondition(h.gs, 0, h.e), false);
  h.gs.players[1].gold = 40;
  assert.equal(S.spellPlayCondition(h.gs, 0, h.e), true);
  const b = neu(['Embodiment of Biseria', 'Cavalry']);
  assert.equal(S.spellPlayCondition(b.gs, 0, b.e), true);
  b.gs.players[1].damageLocked = true;
  assert.equal(S.spellPlayCondition(b.gs, 0, b.e), false);
});

// ── Erweiterte Abdeckung: Seitenbeschränkung ausgesetzt, Mehrfachwahl = 1 Ziel, Wiederholer, Bard, Teddy, Analyzer, Shu ──

test('Seitenbeschränkung ausgesetzt: Burning Skeleton („target your opponent controls") brennt eine ANDERE Creature des Besitzers', async () => {
  const t = neu(['Burning Skeleton', 'Cavalry']);
  const [skel, kav] = t.inst;
  let angeboten = null, gefragt = null;
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { angeboten = ziele.map(z => z.id); gefragt = p; return [ziele[0].id]; };
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(skel)));
  assert.equal(gefragt, 0, 'der Infighting-Spieler wählt');
  assert.deepEqual(angeboten, [eintrag(kav).id], 'nur die andere Creature des Besitzers — keine Helden, nicht der Skeleton selbst');
  assert.ok(kav.counters.burned, 'die gewählte Creature brennt');
});

test('Mehrfachwahl (Mr. Jiggles „up to 2 targets") nimmt unter Infighting genau EIN Ziel', async () => {
  const t = neu(['Mr. Jiggles', 'Cavalry', 'Cavalry']);
  let cfgGesehen = null;
  t.e._getCpuTargetResponse = async (ziele, cfg) => { cfgGesehen = cfg; return ziele.map(z => z.id); };
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(t.inst[0])));
  assert.equal(cfgGesehen.maxTotal, 1, 'höchstens ein Ziel');
});

test('Wiederholer: die erste Wahl wird gemerkt, alle weiteren Treffer gehen automatisch gegen dieselbe Creature (Skeleton Reaper)', async () => {
  const t = neu(['Skeleton Reaper', 'Cavalry', 'Cavalry']);
  let fragen = 0;
  t.e._getCpuTargetResponse = async (ziele) => { fragen++; return [ziele[0].id]; };
  const andere = t.inst[2];
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(t.inst[0])));
  assert.equal(fragen, 1, 'nur EINE Zielwahl, die Wiederholung nutzt die gewählte Creature');
  assert.ok(t.e.cardInstances.includes(andere), 'die zweite Cavalry bleibt unberührt');
});

test('Skeleton Bard: der kopierte Skeleton-Effekt läuft unter der Zielwahl des Infighting-Nutzers; das kopierte Skelett ist kein Ziel', async () => {
  const t = neu(['Skeleton Bard', 'Burning Skeleton', 'Cavalry']);
  const [bard, skel, kav] = t.inst;
  const angeboten = [], gefragt = [];
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { angeboten.push(ziele.map(z => z.id)); gefragt.push(p); return [ziele[0].id]; };
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(bard)));
  assert.deepEqual(gefragt, [0, 0], 'beide Wahlen trifft der Infighting-Spieler');
  assert.deepEqual(angeboten[0], [eintrag(skel).id], 'Bard: das Skelett');
  assert.deepEqual(angeboten[1], [eintrag(kav).id], 'kopierter Effekt: nur die andere Creature (weder Bard noch das Skelett selbst)');
  assert.ok(kav.counters.burned);
});

test('Lovely Teddy: der Infighting-Spieler leiht sich eine andere Creature (mit aktivem Effekt) des Teddy-Kontrolleurs', async () => {
  const t = neu(['Lovely Teddy', 'Cannon Tower', 'Archer']);
  const [teddy, turm, kav] = t.inst;
  let angeboten = null, gefragt = null;
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { angeboten = ziele.map(z => z.id); gefragt = p; return [ziele[0].id]; };
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(teddy)));
  assert.equal(gefragt, 0);
  assert.deepEqual(angeboten, [eintrag(turm).id], 'nur eine andere Creature mit aktivem Effekt');
  assert.equal(turm.counters._teddyLeihe?.by, 0, 'der Infighting-Spieler ist der Leihende');
  assert.equal(kav.counters._teddyLeihe, undefined);
  const nurTeddy = neu(['Lovely Teddy', 'Archer']);
  assert.equal(S.spellPlayCondition(nurTeddy.gs, 0, nurTeddy.e), false, 'keine andere Creature mit aktivem Effekt');
});

test('Analyzer: nur der Counter-Transfer — der Infighting-Spieler wählt die Ziel-Creature UND die Anzahl', async () => {
  const { addChangeCounters } = require('../cards/effects/_cosmic-shared');
  const t = neu(['Analyzer from the Cosmic Depths', 'Cavalry']);
  const [an, kav] = t.inst;
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false, 'ohne Counter nicht einsetzbar');
  addChangeCounters(t.e, an, 3);
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  let zaehlerGefragt = null, zielGefragt = null;
  t.e.promptGeneric = async (p, cfg) => { zaehlerGefragt = p; return { optionId: '2' }; };
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { zielGefragt = p; return [ziele[0].id]; };
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(an)));
  assert.equal(zaehlerGefragt, 0, 'die Anzahl bestimmt der Infighting-Spieler');
  assert.equal(zielGefragt, 0);
  assert.equal(kav.counters.changeCounter, 2);
  assert.equal(an.counters.changeCounter, 1);
});

test('Guardian Beast Shu: sucht Kopien in Deck/Ablage des INFIGHTING-Spielers, der die Löschkosten zahlt; ohne passende Karten nicht einsetzbar', async () => {
  const t = neu(['Guardian Beast Shu', 'Cavalry']);
  const [shu, kav] = t.inst;
  t.gs.players[1].discardPile = ['X1', 'X2', 'X3', 'X4'];
  t.gs.players[1].mainDeck = ['Cavalry'];          // Kopie beim BESITZER zählt nicht
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false, 'keine Kopie beim Infighting-Spieler');
  t.gs.players[0].mainDeck = ['Cavalry', 'Y'];
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  let wahlVon = null;
  t.e.promptGeneric = async (p, cfg) => {
    if (cfg.type === 'cardGalleryMulti') { wahlVon = p; return { selectedIndices: [0, 1, 2, 3] }; }
    return { confirmed: true };
  };
  t.e._getCpuTargetResponse = async (ziele) => [ziele[0].id];
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(shu)));
  assert.equal(wahlVon, 0, 'der Infighting-Spieler wählt die zu löschenden Karten');
  assert.ok(t.gs.players[0].hand.includes('Cavalry'), 'die Kopie kommt auf die Hand des Infighting-Spielers');
  assert.equal(t.gs.players[1].hand.includes('Cavalry'), false);
  assert.equal(t.gs.players[1].mainDeck.includes('Cavalry'), true, 'das Deck des Besitzers bleibt unberührt');
});

// ── Guardian Beasts, Spirit of the Heart Bow, Assault Eagle ──

test('Guardian Beasts (Hou): der Infighting-Spieler zahlt die Löschkosten (1 Karte) und trifft genau EINE andere Creature des Besitzers', async () => {
  const t = neu(['Guardian Beast Hou', 'Archer']);
  const [hou, bog] = t.inst;
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false, 'ohne Karten in den Ablagen keine Kosten');
  t.gs.players[0].discardPile = ['A', 'B']; t.gs.players[1].discardPile = ['C'];
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), true);
  let wahlVon = null, anzahl = null, angeboten = null, cfgT = null;
  t.e.promptGeneric = async (p, cfg) => { if (cfg.type === 'cardGalleryMulti') { wahlVon = p; anzahl = cfg.validCounts; return { selectedIndices: [0] }; } return { confirmed: true }; };
  t.e._getCpuTargetResponse = async (ziele, cfg) => { angeboten = ziele.map(z => z.id); cfgT = cfg; return [ziele[0].id]; };
  const hp0 = bog.counters.currentHp ?? bog.counters.maxHp;
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(hou)));
  assert.equal(wahlVon, 0, 'der Infighting-Spieler wählt die zu löschenden Karten');
  assert.deepEqual(anzahl, [1], 'Kosten: genau 1 Karte (ein Ziel)');
  assert.deepEqual(angeboten, [eintrag(bog).id]);
  assert.equal(t.gs.players[0].deletedPile.length + t.gs.players[1].deletedPile.length, 1, 'genau eine Karte gelöscht');
  assert.ok(!t.e.cardInstances.includes(bog) || (bog.counters.currentHp ?? hp0) < hp0, 'die andere Creature hat 50 Schaden genommen');
});

test('Guardian Beast Long: brennt dauerhaft genau EINE andere Creature; Gou nimmt keine Gou-Creature; Hu (ohne Creature-Wahl) nicht', async () => {
  const t = neu(['Guardian Beast Long', 'Archer']);
  t.gs.players[0].discardPile = ['A']; t.gs.players[1].discardPile = [];
  t.e.promptGeneric = async (p, cfg) => (cfg.type === 'cardGalleryMulti' ? { selectedIndices: [0] } : { confirmed: true });
  t.e._getCpuTargetResponse = async (ziele) => [ziele[0].id];
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(t.inst[0])));
  assert.ok(t.inst[1].counters.burned, 'brennt');
  const g = neu(['Guardian Beast Gou', 'Guardian Beast Gou']);
  g.gs.players[0].discardPile = ['A'];
  assert.equal(S.spellPlayCondition(g.gs, 0, g.e), false, 'eine Gou ist für Gou kein Ziel');
  const g2 = neu(['Guardian Beast Gou', 'Archer']);
  g2.gs.players[0].discardPile = ['A'];
  assert.equal(S.spellPlayCondition(g2.gs, 0, g2.e), true);
  const h = neu(['Guardian Beast Hu', 'Archer']);
  h.gs.players[0].discardPile = ['A', 'B', 'C', 'D', 'E', 'F'];
  assert.equal(S.spellPlayCondition(h.gs, 0, h.e), false, 'Hu wählt keine Creature');
});

test('Spirit of the Heart Bow: kein Kontrollwechsel — die gewählte Creature wandert nur in eine freie Zone des Wirtshelden; Creatures dort sind kein Ziel', async () => {
  const t = neu(['Spirit of the Heart Bow', 'Archer']);              // beide im Helden 0 des Besitzers
  assert.equal(S.spellPlayCondition(t.gs, 0, t.e), false, 'die andere Creature steht schon in den Zonen des Wirtshelden');
  const u = neu(['Spirit of the Heart Bow']);
  u.gs.players[1].heroes[1] = { name: 'Held2', hp: 300, maxHp: 300, statuses: {} };
  u.gs.players[1].supportZones[1][0] = ['Archer'];
  const bog = u.e._trackCard('Archer', 1, 'support', 1, 0);
  assert.equal(S.spellPlayCondition(u.gs, 0, u.e), true);
  u.e._getCpuTargetResponse = async (ziele) => [ziele[0].id];
  let zonenfrage = null; u.e.promptGeneric = async (p, cfg) => { zonenfrage = [p, cfg.type]; return cfg.zones[0]; };
  await S.hooks.onPlay(ctxFuer(u.e, u.gs, () => eintrag(u.inst[0])));
  assert.deepEqual(zonenfrage, [1, 'zonePick'], 'der Kontrolleur des Spirits wählt die Zone');
  assert.equal(bog.heroIdx, 0, 'in den Zonen des Helden des Spirits');
  assert.equal(u.e.kontrolleurVon(bog), 1, 'Kontrolle bleibt beim Besitzer');
  // voll belegt → kein legales Ziel
  const v = neu(['Spirit of the Heart Bow', 'Archer', 'Archer']);
  v.gs.players[1].heroes[1] = { name: 'Held2', hp: 300, maxHp: 300, statuses: {} };
  v.gs.players[1].supportZones[1][0] = ['Archer']; v.e._trackCard('Archer', 1, 'support', 1, 0);
  assert.equal(S.spellPlayCondition(v.gs, 0, v.e), false, 'Hero 0 hat keine freie Zone mehr');
});

test('Assault Eagle: die Antwort (Retaliation) des Gegners bleibt — der Infighting-Spieler profitiert zusätzlich', async () => {
  const t = neu(['Assault Eagle', 'Archer']);
  const fragen = [];
  t.e._getCpuTargetResponse = async (ziele, cfg, p) => { fragen.push({ p, max: cfg.maxTotal }); return [ziele[0].id]; };
  await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(t.inst[0])));
  assert.equal(fragen.length, 2, 'erste Salve + Antwort');
  assert.deepEqual(fragen[0], { p: 0, max: 1 });
  assert.equal(fragen[1].p, 0, 'die Antwort wählt der Infighting-Spieler (der Gegner des Adlerbesitzers)');
});

test('Future Tech Mech unter Infighting: gezählt werden die Kopien in der Ablage des KONTROLLEURS, nicht die des Infighting-Spielers', async () => {
  const lauf = async (ablageBesitzer, ablageInfighter) => {
    const t = neu(['Future Tech Mech', 'Archer']);
    t.gs.players[1].discardPile = Array(ablageBesitzer).fill('Future Tech Mech');
    t.gs.players[0].discardPile = Array(ablageInfighter).fill('Future Tech Mech');
    let fragen = 0, treffer = 0;
    t.e._getCpuTargetResponse = async (ziele) => { fragen++; return [ziele[0].id]; };
    t.e.actionDealCreatureDamage = async () => { treffer++; return {}; };   // zählt die Schüsse, ohne dass die Creature stirbt
    await S.hooks.onPlay(ctxFuer(t.e, t.gs, () => eintrag(t.inst[0])));
    return { fragen, treffer };
  };
  const a = await lauf(2, 0);   // Besitzer: 2 Kopien → 3 Schüsse; Infighting-Spieler: 0
  const b = await lauf(0, 5);   // Besitzer: 0; Infighting-Spieler: 5 → nur der Grundschuss
  assert.deepEqual(a, { fragen: 1, treffer: 3 });
  assert.deepEqual(b, { fragen: 1, treffer: 1 });
});
