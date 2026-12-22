'use strict';
// Hilfsprozess zu `potion-launcher-herkunft.test.js` (kein eigener Test): Future Tech Potion Launcher über den echten Handler (`doActivateEquipEffect`).
// Spielgestalter 22.12.2026: Eine vom Trankstapel gespielte Potion beginnt ihre Animation am Trankstapel, nicht am Gelöscht-Stapel. Dazu: Elixir of Quickness vom
// Trankstapel löscht keine gleichnamige Handkarte.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const L = 'Future Tech Potion Launcher';

async function fall(potion, hand = []) {
  const t = neu({ heldA: 'Visionary Genius Heinz', phase: 2, handA: hand, deckA: Array(8).fill('Quick Attack'), antwort: (pi, cfg) => {
    if (cfg?.type === 'cardGallery') { const c = (cfg.cards || [])[0]; return c ? { cardName: c.name, source: c.source } : null; }
    if (cfg?.type === 'confirm') return { confirmed: true };
    return null;
  } });
  const ev = [];
  t.e._broadcastEvent = (name, d) => { ev.push({ name, d }); };
  for (const n of hand) t.e._trackCard(n, 0, 'hand', -1, -1);
  t.ps.supportZones[0][0] = [L];
  t.e._trackCard(L, 0, 'support', 0, 0).zone = 'support';
  t.ps.discardPile.push(L);
  t.ps.potionDeck = [potion];
  const ok = await H.doActivateEquipEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
  await t.e._runPostChainActions();
  const anim = ev.filter(x => x.name === 'play_zone_animation' && x.d && x.d.von).map(x => ({ type: x.d.type, von: x.d.von }));
  const fluege = ev.filter(x => x.name === 'play_pile_transfer').map(x => x.d.from + '>' + x.d.to);
  const fels = t.pb.supportZones.flat().filter(z => z.includes('Boulder in a Bottle')).length;
  return { ok: !!ok, anim, fluege, fels, hand: [...t.ps.hand], geloescht: [...t.ps.deletedPile], hpB: t.pb.heroes.map(h => h.hp) };
}

(async () => {
  const erg = { acid: await fall('Acid Vial'), serum: await fall('Life Serum'), quick: await fall('Elixir of Quickness', ['Elixir of Quickness']), boulder: await fall('Boulder in a Bottle') };
  log('ERGEBNIS ' + JSON.stringify(erg));
  process.exit(0);
})().catch(err => { log('FEHLER ' + (err && err.stack || err)); process.exit(1); });
