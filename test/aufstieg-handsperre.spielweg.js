'use strict';
// Hilfsprozess zu `aufstieg-handsperre.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Aufstiegs-Boni, die Karten auf die Hand holen, fizzeln unter voller Handsperre (Kazena „cannot draw or add cards to your hand") SICHTBAR
// (`engine.aufstiegsBonusHandGesperrt` → `zeigeFizzle`) statt still zu entfallen (Spielgestalter 22.12.2026); ohne Sperre laufen sie wie gehabt.
const S = require('./spell-level-spielweg.spielweg.js');
const { loadCardEffect } = require('../cards/effects/_loader');

const KARTEN = ['Future Tech Mecha Pilot Heinz', 'Beato, the Eternal Butterfly', 'Dajan, Conqueror of the Treasure Cave', 'Styx, the Opened Gate',
  'Tempeluna, the Convergence Fairy', 'Deep-Drowned Waflav', 'Stormkissed Waflav'];

async function lauf(name, gesperrt) {
  const t = S.neu({ heldA: 'Visionary Genius Heinz', deckA: ['Fire Bolts', 'Pocket Catapult', 'Stormkissed Waflav'], phase: 2 });
  t.ps.discardPile.push('Future Tech Fists', 'Swampborne Waflav', 'Heal');
  const fizzle = [];
  t.e._broadcastEvent = (typ, d) => { if (typ === 'card_reveal' && d.fizzled) fizzle.push(d.cardName); };
  let fragen = 0;
  t.antwort = (pi, cfg) => {
    fragen++;
    if (cfg?.type === 'cardGallery') { const c = (cfg.cards || [])[0]; return c ? { cardName: c.name, source: c.source } : null; }
    return cfg?.type === 'confirm' ? { confirmed: true } : null;
  };
  if (gesperrt) t.ps.handLocked = true;
  const vor = t.ps.hand.length;
  await loadCardEffect(name).onAscensionBonus(t.e, 0, 0, 0);
  return { neu: t.ps.hand.length - vor, fragen, fizzle };
}

(async () => {
  const out = {};
  for (const k of KARTEN) out[k] = { frei: await lauf(k, false), gesperrt: await lauf(k, true) };
  S.log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { S.log('FEHLER ' + (err && err.stack)); process.exit(1); });
