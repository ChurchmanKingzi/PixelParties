'use strict';
// Cool Birthday Girl Monia: bis zu 3×/Zug schickt sie bei einem gegnerischen Effekt auf eine Karte in einer Support Zone eine Kopie dieser Karte vom Deck in die Ablage, damit die Karte unbetroffen bleibt.
// Je betroffener Karte ein eigenes Fenster und eine Ladung; Ladungen als Zahl am Helden; Dash mit Schild-Blase (`play_schutz_dash`).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const M = require('../cards/effects/_monia-geburtstag-shared');

const CARD = 'Cool Birthday Girl Monia';
const DB = require('../data/cards.json');
const ALLE = DB.cards || DB;

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, name) => [0, 1, 2].map(i => (i < 2 ? { name: i === 0 && name ? name : `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('I', CARD), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = []; const fragen = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  const antwort = { ja: true };
  e.promptGeneric = async (pi, cfg) => { if (cfg.title === CARD) { fragen.push([pi, cfg.message]); return antwort.ja; } return true; };
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  const lebt = (inst) => ((gs.players[inst.owner].supportZones[inst.heroIdx] || [])[inst.zoneSlot] || []).length > 0;
  return { e, gs, events, fragen, antwort, kreatur, lebt };
}
const Q = { name: 'Fireball', owner: 1, controller: 1 };
const eintrag = (inst, amount = 9999) => ({ inst, amount, type: 'spell', source: Q, sourceOwner: 1, canBeNegated: true });

test('Kartendaten: neuer Text, Fullart, Art, Skript, Plakette', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.match(k.effect, /^Up to three times per turn, when a card/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Cool_Birthday_Girl_Monia');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Cool_Birthday_Girl_Monia.png')));
  const cr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-render.json'), 'utf8'));
  assert.equal(cr.cards[CARD].f, 'fullartHero');
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /^Bis zu dreimal pro Zug/);
  assert.ok(/_moniaLadungen: 'schutz'/.test(fs.readFileSync(path.join(__dirname, '..', 'public', 'app-fx-96.jsx'), 'utf8')), 'Plakette am Helden');
});

test('Zerstören: Annahme → Karte unbetroffen, Kopie wandert Deck → Ablage, Ladung weg, Dash', async () => {
  const t = neu();
  const k = t.kreatur(0, 1, 0, 'Spearman');
  t.gs.players[0].mainDeck = ['Spearman', 'Fireball'];
  await t.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  assert.ok(t.lebt(k), 'die Karte bleibt stehen');
  assert.equal(t.fragen.length, 1);
  assert.deepEqual(t.gs.players[0].mainDeck, ['Fireball'], 'die Kopie verließ das Deck');
  assert.ok(t.gs.players[0].discardPile.includes('Spearman'), '… und liegt in der Ablage');
  assert.equal(M.ladungen(t.e, 0), 2);
  const ram = t.events.find(([n]) => n === 'play_schutz_dash');
  assert.ok(ram, 'Dash');
  assert.deepEqual(ram[1].ziele, [{ owner: 0, heroIdx: 1, zoneSlot: 0 }]); assert.equal(ram[1].art, 'schild');
  await new Promise(r => setTimeout(r, 700));   // der Rückflug kommt per Uhr, der Effekt läuft beim Einschlag schon weiter
  assert.ok(t.events.findIndex(([n, d]) => n === 'play_schutz_dash_ende' && d.id === ram[1].id) > t.events.indexOf(ram), '… und fliegt danach zurück');
  assert.equal(ram[1].sourceHeroIdx, 0, 'Monia dasht');
  const auftritt = t.events.findIndex(([n, d]) => n === 'card_reveal' && d.cardName === CARD);
  assert.ok(auftritt >= 0, 'ihr Kartenbild erscheint links neben dem Feld');
  assert.ok(auftritt < t.events.indexOf(ram), '… vor dem Dash');
  t.e.sync = () => {}; M.abgleichen(t.e);
  assert.equal(t.gs.players[0].heroes[0]._moniaLadungen, 2, 'Anzeige am Helden');
});

test('Ablehnen: Karte wird zerstört, keine Zahlung, keine Ladung', async () => {
  const t = neu(); t.antwort.ja = false;
  const k = t.kreatur(0, 1, 0, 'Spearman'); t.gs.players[0].mainDeck = ['Spearman'];
  await t.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  assert.equal(t.lebt(k), false);
  assert.deepEqual(t.gs.players[0].mainDeck, ['Spearman']); assert.equal(M.ladungen(t.e, 0), 3);
});

test('Ohne Kopie im Deck kein Angebot', async () => {
  const t = neu();
  const k = t.kreatur(0, 1, 0, 'Spearman'); t.gs.players[0].mainDeck = ['Fireball'];
  await t.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  assert.equal(t.fragen.length, 0); assert.equal(t.lebt(k), false);
});

test('AoE (Schadensstapel): EIN Fenster JE KARTE, jede Annahme verbraucht eine Ladung — bei 3 Ladungen und 4 Karten bleibt die vierte ungeschützt', async () => {
  const t = neu();
  const ks = [0, 1, 2].map(i => t.kreatur(0, 0, i, 'Spearman')).concat([t.kreatur(0, 1, 0, 'Spearman')]);
  t.gs.players[0].mainDeck = ['Spearman', 'Spearman', 'Spearman', 'Spearman'];
  await t.e.processCreatureDamageBatch(ks.map(k => eintrag(k)));
  assert.equal(t.fragen.length, 3, 'drei Fragen, danach sind die Ladungen leer');
  assert.deepEqual(ks.map(k => t.lebt(k)), [true, true, true, false], 'die ersten drei geschützt, die vierte fällt');
  assert.equal(M.ladungen(t.e, 0), 0);
  assert.equal(t.gs.players[0].mainDeck.length, 1, 'drei Kopien als Zahlung');
});

test('AoE mit Ablehnen je Karte: jede Karte entscheidet einzeln', async () => {
  const t = neu();
  const a = t.kreatur(0, 0, 0, 'Spearman'), b = t.kreatur(0, 0, 1, 'Spearman');
  t.gs.players[0].mainDeck = ['Spearman', 'Spearman'];
  let n = 0; t.e.promptGeneric = async (pi, cfg) => { if (cfg.title === CARD) { n++; return n === 1; } return true; };
  await t.e.processCreatureDamageBatch([eintrag(a), eintrag(b)]);
  assert.ok(t.lebt(a) && !t.lebt(b));
  assert.equal(M.ladungen(t.e, 0), 2, 'nur die Annahme kostet');
});

test('Ladungen erneuern sich im nächsten Zug', async () => {
  const t = neu();
  const k = t.kreatur(0, 0, 0, 'Spearman'); t.gs.players[0].mainDeck = ['Spearman'];
  await t.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  assert.equal(M.ladungen(t.e, 0), 2);
  t.gs.turn++;
  assert.equal(M.ladungen(t.e, 0), 3);
});

test('Nur Effekte des GEGNERS: eigene Karten und eigene Effekte lösen kein Fenster aus', async () => {
  const t = neu();
  const k = t.kreatur(0, 0, 0, 'Spearman'); t.gs.players[0].mainDeck = ['Spearman'];
  await t.e.actionDestroyCard({ name: 'Own', owner: 0, controller: 0 }, k, { sourceOwner: 0 });
  assert.equal(t.fragen.length, 0); assert.equal(t.lebt(k), false);
});

test('Gegnerische Karten und Karten ohne Monia lösen nichts aus; Monia tot/stummgeschaltet: kein Angebot', async () => {
  const t = neu();
  const feind = t.kreatur(1, 0, 0, 'Spearman'); t.gs.players[1].mainDeck = ['Spearman'];
  await t.e.actionDestroyCard({ name: 'X', owner: 0, controller: 0 }, feind, { sourceOwner: 0 });
  assert.equal(t.fragen.length, 0, 'Monias Besitzer schützt nur SEINE Karten');
  const u = neu(); u.gs.players[0].heroes[0].hp = 0;
  const k = u.kreatur(0, 1, 0, 'Spearman'); u.gs.players[0].mainDeck = ['Spearman'];
  await u.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  assert.equal(u.fragen.length, 0, 'gefallene Monia schützt nicht');
});

test('Defending the Gate hat Vorrang: nimmt der Spieler das Tor an, kostet Monia nichts', async () => {
  const t = neu();
  const k = t.kreatur(0, 1, 0, 'Spearman'); t.gs.players[0].mainDeck = ['Spearman'];
  t.e._triggerGateCheckTor = async (owner) => { t.gs._gateShieldActive = owner; return true; };
  await t.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  assert.ok(t.lebt(k)); assert.equal(t.fragen.length, 0); assert.equal(M.ladungen(t.e, 0), 3);
});

test('Auch Ausrüstung in einer Support Zone ist eine Support-Zone-Karte (Zerstören)', async () => {
  const t = neu();
  const art = t.kreatur(0, 0, 0, 'Magic Hammer'); t.gs.players[0].mainDeck = ['Magic Hammer'];
  await t.e.actionDestroyCard(Q, art, { sourceOwner: 1 });
  assert.ok(t.lebt(art)); assert.equal(t.fragen.length, 1);
});

test('Cool-Rescuer-Verwechslung ausgeschlossen: der Schutz gilt je Effekt — ein zweiter Effekt fragt erneut', async () => {
  const t = neu();
  const k = t.kreatur(0, 0, 0, 'Spearman'); t.gs.players[0].mainDeck = ['Spearman', 'Spearman'];
  await t.e.actionDestroyCard(Q, k, { sourceOwner: 1 });
  await t.e._flushSurpriseDrawChecks();
  await t.e.actionDestroyCard({ name: 'Zwei', owner: 1, controller: 1 }, k, { sourceOwner: 1 });
  assert.equal(t.fragen.length, 2, 'neuer Effekt, neue Frage');
});

test('Heilung durch den Gegner ist ein „affect": Monia fragt, bei Annahme bleibt die Karte ungeheilt', async () => {
  const t = neu();
  const k = t.kreatur(0, 0, 0, 'Spearman'); k.counters.currentHp = 10; k.counters.maxHp = 50;
  t.gs.players[0].mainDeck = ['Spearman'];
  await t.e.actionHealCreature({ name: 'Cure', owner: 1, controller: 1 }, k, 30);
  assert.equal(t.fragen.length, 1, 'Fenster für die Heilung');
  assert.equal(k.counters.currentHp, 10, 'unbetroffen: nicht geheilt');
  assert.equal(M.ladungen(t.e, 0), 2);
  // Ablehnen → die Heilung wirkt
  const u = neu(); u.antwort.ja = false;
  const k2 = u.kreatur(0, 0, 0, 'Spearman'); k2.counters.currentHp = 10; k2.counters.maxHp = 50; u.gs.players[0].mainDeck = ['Spearman'];
  await u.e.actionHealCreature({ name: 'Cure', owner: 1, controller: 1 }, k2, 30);
  assert.ok(k2.counters.currentHp > 10);
  // Eigene Heilung: kein Fenster
  const w = neu(); const k3 = w.kreatur(0, 0, 0, 'Spearman'); k3.counters.currentHp = 10; k3.counters.maxHp = 50; w.gs.players[0].mainDeck = ['Spearman'];
  await w.e.actionHealCreature({ name: 'Cure', owner: 0, controller: 0 }, k3, 30);
  assert.equal(w.fragen.length, 0); assert.ok(k3.counters.currentHp > 10);
});

test('Tempeste Moana: ein als Creature zählendes Equip wird von ALLEN Effekten betroffen — Monia greift bei Heilung, Zerstören, Schaden und Buff', async () => {
  const cd = require('../data/cards.json');
  const basis = (cd.cards || cd).find(c => c.name === 'Magic Hammer');
  const moana = (t, slot) => {
    const i = t.kreatur(0, 0, slot, 'Magic Hammer');
    i.counters._cardDataOverride = { ...basis, cardType: 'Artifact/Creature', hp: 50 };
    i.counters.maxHp = 50; i.counters.currentHp = 20;
    return i;
  };
  // Heilung
  let t = neu(); let i = moana(t, 0); t.gs.players[0].mainDeck = ['Magic Hammer'];
  await t.e.actionHealCreature({ name: 'Cure', owner: 1, controller: 1 }, i, 30);
  assert.equal(t.fragen.length, 1); assert.equal(i.counters.currentHp, 20, 'Equip nicht geheilt');
  // Zerstören
  t = neu(); i = moana(t, 0); t.gs.players[0].mainDeck = ['Magic Hammer'];
  await t.e.actionDestroyCard(Q, i, { sourceOwner: 1 });
  assert.ok(t.lebt(i), 'Equip nicht zerstört'); assert.equal(t.fragen.length, 1);
  // Schaden (Stapel)
  t = neu(); i = moana(t, 0); t.gs.players[0].mainDeck = ['Magic Hammer'];
  await t.e.processCreatureDamageBatch([eintrag(i, 9999)]);
  assert.ok(t.lebt(i), 'Equip überlebt den Schaden'); assert.equal(t.fragen.length, 1);
  // Buff / Marken / HP: Fenster `kreaturBetroffen`
  t = neu(); i = moana(t, 0); t.gs.players[0].mainDeck = ['Magic Hammer'];
  const erlaubt = await t.e.kreaturBetroffen(i, 'stats', Q, { sourceOwner: 1 });
  assert.equal(erlaubt, false, 'Wirkung negiert'); assert.equal(t.fragen.length, 1);
  // je Karte: zwei Moana-Equips, ein AoE-Fenster je Karte
  t = neu(); const a = moana(t, 0), b = moana(t, 1); t.gs.players[0].mainDeck = ['Magic Hammer', 'Magic Hammer'];
  await t.e.processCreatureDamageBatch([eintrag(a, 9999), eintrag(b, 9999)]);
  assert.equal(t.fragen.length, 2); assert.ok(t.lebt(a) && t.lebt(b)); assert.equal(M.ladungen(t.e, 0), 1);
});

test('CPU: das Skript wird geladen (Loader) und die CPU nimmt Monias Angebot an', () => {
  const { loadCardEffect } = require('../cards/effects/_loader');
  assert.ok(loadCardEffect(CARD), 'der Loader darf das reine Baustein-Skript nicht verwerfen');
  const t = neu();
  const antwort = t.e._getCpuGenericResponse({ type: 'confirm', title: CARD, cancellable: true }, 0);
  assert.equal(antwort?.confirmed, true, 'die CPU sagt Ja zum Schutz');
  assert.ok(loadCardEffect('Race Boat Captain'), 'Race Boat Captain wird ebenfalls nicht mehr verworfen');
});
