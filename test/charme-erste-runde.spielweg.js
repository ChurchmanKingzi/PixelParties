'use strict';
// Hilfsprozess zu `charme-erste-runde.test.js` (kein eigener Test): Charme Lv1 (gegnerische Ability ausleihen) über den echten Handler
// `skillTestHandlers.doActivateFreeAbility` (Simulationsmodus), einmal in Runde 1 gegen den Erste-Runden-Geschützten, einmal später. Ausgabe: Zeile `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

async function szene({ ersteRunde, phase }) {
  const t = neu({ abilA: { 0: ['Charme'] }, abilB: { 0: ['Adventurousness'], 1: ['Leadership'] }, phase });
  t.gs.currentPhase = phase;
  // Wie ein Klick im Client: die erste gegnerische Ability wählen — und dann den echten Abschluss jeder Zielwahl durchlaufen (dort zieht die Engine
  // die Ziele des Erste-Runden-Geschützten ab; die Standard-Abkürzung der Hilfsdatei überspränge genau das).
  t.e._promptEffectTargetKern = async function (pi, valid, cfg) {
    const z = (valid || []).find(v => v && v.owner !== pi);
    return z ? await this._zielwahlAbschliessen(pi, valid, cfg, [z.id]) : null;
  };
  if (ersteRunde) { t.gs.turn = 1; t.gs.firstTurnProtectedPlayer = 1; }
  const angeboten = t.e.getFreeActivatableAbilities(0).some(a => a.abilityName === 'Charme' && a.canActivate);
  const gold = t.ps.gold;
  const ok = await H.doActivateFreeAbility(t.room, 0, { heroIdx: 0, zoneIdx: 0 });
  return { angeboten, ok, gold: t.ps.gold - gold, charmeVerbraucht: t.gs.hoptUsed['free-ability:Charme:0'] === t.gs.turn };
}

(async () => {
  const out = {
    r1Aktion: await szene({ ersteRunde: true, phase: 3 }),
    r1Main: await szene({ ersteRunde: true, phase: 2 }),
    spaeterAktion: await szene({ ersteRunde: false, phase: 3 }),
  };
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
