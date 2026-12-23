'use strict';
// Hilfsprozess zu `fists-damus-acid.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// (1) Future Tech Fists: die Prüfung „exakt N wählbare Ziele" (Trockenlauf `_waehlbarProbe`) muss synchron laufen — der `await` des Andras-Umwegs in `promptEffectTarget`
//     ließ sie immer 0 Ziele sehen, Fists war nie aktivierbar (Spielgestalter 22.12.2026). Auch mit einer zu Fists umbenannten Future Tech Prototypes in der Ablage.
// (2) Damus („Ifrit Creatures you control take no damage from your opponent's cards"): Acid Vial („cannot be reduced, redirected or negated") schlägt den Schutz durch,
//     gewöhnlicher Schaden (Fists) nicht. Echte Handler `doActivateEquipEffect`, `doUsePotion`/`doConfirmPotion` (server.js).
const S = require('./spell-level-spielweg.spielweg.js');
const F = 'Future Tech Fists';
const DAMUS = 'Damus, the Prophet of Apocalypse';

/** Testgerüst mit ECHTEM Zielwahl-Kern für Trockenläufe (das Gerüst ersetzt den Kern sonst durch eine Auto-Antwort, die keine Probe füllt). `ziel(valid)` wählt. */
function geruest(opts, ziel) {
  const t = S.neu(opts);
  const kern = Object.getPrototypeOf(t.e)._promptEffectTargetKern;
  const stub = t.e._promptEffectTargetKern;
  t.e._promptEffectTargetKern = function (pi, v, c) {
    if (c?._waehlbarProbe || c?._sondeListe || c?._nurListe) return kern.call(this, pi, v, c);
    if (ziel) { const z = ziel(v || []); if (z) return Promise.resolve([z.id]); }
    return stub(pi, v, c);
  };
  return t;
}

function fists(t, inAblage) {
  const { e, ps, gs } = t;
  ps.heroes[0].baseAtk = 200; ps.heroes[0].atk = 200;
  ps.supportZones[0][0] = [F];
  e._trackCard(F, 0, 'support', 0, 0).zone = 'support';
  if (inAblage === 'alias') { ps.discardPile.push('Future Tech Prototypes'); ps._ftAliase = [{ echt: 'Future Tech Prototypes', als: F, turn: gs.turn, basis: 0 }]; }
  else ps.discardPile.push(F);
}

function ifrit(t) {
  const { e, pb } = t;
  pb.supportZones[1][0] = ['Ifrit'];
  const i = e._trackCard('Ifrit', 1, 'support', 1, 0); i.zone = 'support';
  i.counters.currentHp = 200; i.counters.maxHp = 200;
  return i;
}
const ifritZiel = (v) => v.find(x => x && x.owner === 1 && x.cardInstance?.name === 'Ifrit');

async function fistsLauf(inAblage) {
  const t = geruest({ heldA: 'Future Tech Mecha Pilot Heinz', phase: 2 });
  fists(t, inAblage);
  // Fists ist HART einmal pro Zug: Mecha Pilot Heinz bietet keinen zweiten Lauf an (Spielgestalter 22.12.2026) — gezählt an der Anzeige der zweiten Auslösung (`heinz2:`)
  let zweiterLauf = false;
  const anzeige = t.e.showTriggeredEffect.bind(t.e);
  t.e.showTriggeredEffect = (name, o) => { if (String(o?.source || '').startsWith('heinz2:')) zweiterLauf = true; return anzeige(name, o); };
  const ok = await S.H.doActivateEquipEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
  return { ok, hpB: S.hps(t), zweiterLauf };
}

async function damusFists() {
  const t = geruest({ heldA: 'Future Tech Mecha Pilot Heinz', heldenB: ['Tryse, the Shadow Slayer', DAMUS, 'Kazena, the Storming Rebel'], phase: 2 }, ifritZiel);
  fists(t, 'echt');
  const i = ifrit(t);
  const ok = await S.H.doActivateEquipEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
  return { ok, ifritHp: i.counters.currentHp };
}

async function damusAcid() {
  const t = geruest({ handA: ['Acid Vial'], heldenB: ['Tryse, the Shadow Slayer', DAMUS, 'Kazena, the Storming Rebel'], phase: 2 }, ifritZiel);
  const i = ifrit(t);
  const gespielt = await S.H.doUsePotion(t.room, 0, { cardName: 'Acid Vial', handIndex: 0 });
  const z = ifritZiel(t.gs.potionTargeting?.validTargets || []);
  const bestaetigt = z ? await S.H.doConfirmPotion(t.room, 0, { selectedIds: [z.id] }) : false;
  await t.e._runPostChainActions();
  return { gespielt, bestaetigt, ifritHp: i.counters.currentHp };
}

(async () => {
  const out = { fistsEcht: await fistsLauf('echt'), fistsAlias: await fistsLauf('alias'), damusFists: await damusFists(), damusAcid: await damusAcid() };
  S.log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { S.log('FEHLER ' + (err && err.stack)); process.exit(1); });
