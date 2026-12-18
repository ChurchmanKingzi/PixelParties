'use strict';
// Hilfsprozess zu `tri-ad-anhaengsel.test.js` (kein eigener Test): Attachment-Spells und Pollution Tokens gegen die gesperrte Spalte von
// „Tri Ad, the Puppet Mistress" — über den echten Handler `skillTestHandlers.doPlaySpell` (Simulationsmodus) und die geteilten Bausteine. Ausgabe: `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const { loadCardEffect } = require('../cards/effects/_loader');
const { candidateHosts, placeAttachment } = require('../cards/effects/_attachment-shared');
const { getFreeZones, countFreeZones, placePollutionTokens } = require('../cards/effects/_pollution-shared');
const TRI_AD = 'Tri Ad, the Puppet Mistress';

function szene({ hand = [], abil = {}, triAd = [[0, 1], [1, 1]] } = {}) {
  const t = neu({ handA: hand, abilA: abil, phase: 2 });
  t.gs.currentPhase = 2;
  for (const [pi, hi] of triAd) { t.gs.players[pi].heroes[hi].name = TRI_AD; t.e._trackCard(TRI_AD, pi, 'hero', hi).zone = 'hero'; }
  for (const n of hand) t.e._trackCard(n, 0, 'hand', -1, -1);
  return t;
}
const spalte1 = (hs) => hs.filter(h => h.heroIdx === 1).length;

(async () => {
  const out = {};
  {   // Drop-Ziele (Engine-Vertrag `attachmentHosts`): keine Zone der Tri-Ad-Spalte, eigene wie gegnerische
    const t = szene();
    out.hosts = {};
    for (const n of ['Regeneration', 'Anti Magic', 'Stoneskin', 'Prayer', 'Invisibility']) {
      const hs = loadCardEffect(n).attachmentHosts(t.gs, 0, t.e) || [];
      out.hosts[n] = { triAd: spalte1(hs), gesamt: hs.length };
    }
    out.kandidatenGegner = spalte1(candidateHosts(t.gs, 0, t.e, { sides: [1] }));   // Curse/Polymorph/Overheal Shock: Wirtswahl auf der Gegnerseite
  }
  {   // Notriegel: direkter Anlegeweg an Tri Ad legt nichts an
    const t = szene();
    const ctx = { _engine: t.e, cardOwner: 0, cardHeroIdx: 0, card: null };
    const inst = await placeAttachment(ctx, 'Regeneration', { owner: 0, heroIdx: 1, slotIdx: 0 });
    out.direkt = { inst: !!inst, zone: t.gs.players[0].supportZones[1].flat() };
  }
  {   // echter Spielweg: Regeneration mit Drop-Hinweis auf Tri Ad — landet an einem erlaubten Helden, nie in der Tri-Ad-Spalte
    const t = szene({ hand: ['Regeneration'], abil: { 0: ['Support Magic', 'Support Magic'] } });
    t.gs.currentPhase = 3;
    t.gs._attachmentZoneSlot = 0; t.gs._attachmentHeroIdx = 1; t.gs._attachmentOwner = 0;
    const ok = await H.doPlaySpell(t.room, 0, { cardName: 'Regeneration', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions?.();
    const wo = [];
    for (const pi of [0, 1]) t.gs.players[pi].supportZones.forEach((z, hi) => { if (z.flat().includes('Regeneration')) wo.push(pi + ':' + hi); });
    out.spiel = { ok, wo, triAd: [0, 1].map(pi => t.gs.players[pi].supportZones[1].flat()).flat() };
  }
  {   // Pollution Tokens: Tri-Ad-Spalte zählt nicht als freie Zone, Platzieren füllt nur andere Spalten
    const t = szene({ triAd: [[0, 1]] });
    out.pollution = { frei: countFreeZones(t.gs, 0), zonen: getFreeZones(t.gs, 0).filter(z => z.heroIdx === 1).length };
    const r = await placePollutionTokens(t.e, 0, 7, 'Test');
    out.pollution.gelegt = r.placed;
    out.pollution.triAd = t.gs.players[0].supportZones[1].flat();
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
