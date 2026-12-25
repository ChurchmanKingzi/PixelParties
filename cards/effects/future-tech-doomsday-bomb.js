const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Doomsday Bomb"
//  Artifact (Equipment, Cost 10)
//
//  "When the equipped Hero would hit 1 or more targets your opponent
//   controls with an Attack, negate that Attack. If you do, all targets
//   on the board take damage equal to 50 times the combined number of
//   \"Future Tech Doomsday Bomb\" cards in all discard piles. This
//   damage cannot be increased. Send this card to the discard pile
//   afterwards. If all Heroes both players control are defeated after
//   this effect resolves, this card's original owner loses the game.
//   You can only play 1 \"Future Tech Doomsday Bomb\" per game."
//
//  ── Der Ausloeser: `onAttackDeclare` ───────────────────────────────
//  Der kanonische Platz für „zwischen Zielwahl und Einschlag"
//  (CARD_API). Er feuert genau EINMAL je Attacke (Dedup über
//  `source._attackDeclareFired`) und trägt die gewählten Ziele.
//
//  „negate that Attack" heisst hier `ctx.setAmount(0)`: die Attacke
//  löst sich auf, richtet aber nichts aus. Ein härteres Abbrechen gibt
//  es an dieser Stelle nicht — und es wäre auch falsch, denn die
//  Attacke IST erklärt worden, sie verpufft nur.
//
//  ★ „targets YOUR OPPONENT controls" (Als Präzisierung 22.8.):
//  mindestens ein Ziel muss dem Gegner des Trägers gehören. Ein
//  Angriff, der ausschliesslich eigene Ziele trifft (umgeleitet,
//  bezaubert, oder eine Karte, die auf die eigene Seite schlägt),
//  zündet die Bombe NICHT.
//
//  ── Der Zähler geht über BEIDE Ablagen ─────────────────────────────
//  „in all discard piles" — anders als im ganzen restlichen Archetyp,
//  wo nur die eigene zählt. Deshalb hier ausdrücklich beide Seiten
//  über `zaehleInAblage`, damit Aliasse (Copy Device) auf beiden
//  Seiten korrekt mitgezählt werden.
//
//  ── „This damage cannot be increased" ──────────────────────────────
//  Neuer Engine-Vertrag `cannotBeIncreased` (v579), einseitig: Angler
//  Angel & Co. dürfen nicht draufschlagen, Schilde dürfen weiter
//  abziehen. Der Kartentext verbietet nur das Erhöhen.
//
//  ── Die Verlustbedingung ───────────────────────────────────────────
//  Bunny Bombs hat exakt dieselbe Klausel und damit die Bauform:
//   • `gs._deferGameOverCheck` hält die Auswertung an, solange der
//     Schlag läuft — sonst entschiede die Reihenfolge der Ziele über
//     den Sieger.
//   • `gs._drawLoserIdx` benennt den Verlierer für den Fall, dass am
//     Ende BEIDE Seiten ausgelöscht sind. Das ist der
//     `original owner` — bei einer Ausrüstung auf einem gegnerischen
//     Helden wäre das nicht dieselbe Seite wie `inst.owner`.
//   • Danach EINMAL `checkAllHeroesDead()`, mit dem Hinweis noch
//     gesetzt.
//
//  ── „per game" ─────────────────────────────────────────────────────
//  `oncePerGame` — der Server prüft und stempelt es im Equip-Zweig von
//  `doPlayArtifact` selbst. Copy Device liest denselben Merker und
//  bietet eine bereits verbrauchte Bombe nicht mehr zum Kopieren an.
// ═══════════════════════════════════════════

const { zaehleInAblage } = require('./_future-tech-shared');

const CARD_NAME = 'Future Tech Doomsday Bomb';
const SCHADEN_JE_KOPIE = 50;
/** Vorlauf des Kernschlags, bevor der Schaden faellt — so lange,
 *  bis der Feuerball steht und die Kappe aufquillt. */
const ZUENDUNG_MS = 900;

/** Kopien in BEIDEN Ablagen — „in all discard piles". */
function kopienUeberall(gs) {
  return zaehleInAblage(gs, 0, CARD_NAME) + zaehleInAblage(gs, 1, CARD_NAME);
}

/** Alle Ziele auf dem GANZEN Brett, beide Seiten. */
function alleZiele(engine) {
  return {
    helden: [...engine.getHeroTargets(0), ...engine.getHeroTargets(1)],
    kreaturen: [...engine.getCreatureTargets(0), ...engine.getCreatureTargets(1)],
  };
}

/**
 * Gehört mindestens ein getroffenes Ziel dem Gegner des Trägers?
 *
 * `ctx.target` ist bei Einzelzielen ein Objekt, bei Flächenangriffen
 * ein Array — der Hook-Vertrag sagt ausdrücklich, dass Listener beide
 * Formen aushalten müssen.
 */
function trifftGegner(engine, ziele, gegnerIdx) {
  const liste = Array.isArray(ziele) ? ziele : (ziele ? [ziele] : []);
  for (const t of liste) {
    if (!t) continue;
    // Kreaturziele tragen ihre Seite in `owner`; Helden werden unten
    // ueber die Kontrolle aufgeloest.
    let seite = t.owner ?? t.controller;
    // Kontrolle statt Seite (Styx 28.9.): ein Held zaehlt fuer den,
    // der ihn gerade kontrolliert. Auch die rohe Heldenreferenz aus dem
    // Auto-Fallback von actionDealDamage wird physisch aufgeloest.
    for (let p = 0; p < (engine.gs.players || []).length; p++) {
      const heroes = engine.gs.players[p]?.heroes || [];
      const held = (t.type === 'hero' && t.owner === p) ? heroes[t.heroIdx]
        : (heroes.includes(t) ? t : null);
      if (held) { seite = engine.heroSideOf(p, held); break; }
    }
    if (seite === gegnerIdx) return true;
  }
  return false;
}

/** Liegt GENAU diese Karte noch in ihrer Support Zone? */
function nochAngelegt(engine, inst) {
  if (inst.zone !== 'support' || !engine.cardInstances.includes(inst)) return false;
  const platz = engine.gs.players[engine.physicalSide(inst)]?.supportZones?.[inst.heroIdx]?.[inst.zoneSlot];
  return Array.isArray(platz) && platz.includes(inst.name);
}

module.exports = {
  activeIn: ['support'],
  oncePerGame: true,

  hooks: {
    // Rückfall für alles, was nur ALS Attack zählt oder ohne Zielwahl trifft (Future Tech Fists, Duel …): der Schlag selbst entfällt über `_attackNegated`.
    onAttackDeclare: async (ctx) => {
      const q = ctx.source;
      if (!q || !(await zuenden(ctx._engine, ctx.card, q, ctx.target))) return;
      ctx.setAmount(0);
      q._attackNegated = true;
    },
  },

  // ★ Spielgestalter 22.12.2026: „die Attack an sich wird negiert, nicht nur ihre Effekte am Ziel. Doomsday Bomb *ersetzt* effektiv die Attack" — auch Ultimate Destroyer
  // Punch. Engine-Tor `_attackErsetzen`: nach der Zielwahl, vor jeder Wirkung. „Cannot be negated" (Surefire Shot, Midnight Assault) gewinnt: die Bombe zündet dann gar nicht.
  ersetztAttack: (engine, inst, { quelle, ziele }) => zuenden(engine, inst, quelle, ziele),
};

/** Zündet, wenn der Träger mit dieser Attack mindestens ein gegnerisches Ziel träfe. true = die Attack ist ersetzt. */
async function zuenden(engine, inst, q, ziele) {
  if (!inst || inst.zone !== 'support') return false;
  const gs = engine.gs;

  // `besitzer`: „this card's original owner" (nur für die Verlustklausel). „targets YOUR opponent controls": „you" ist, wer den ausgerüsteten Helden gerade KONTROLLIERT — Ausrüstung
  // wirkt für ihn, auch wenn sie den Träger wechselte (LOCUST, Treasure Theft) oder der Held übernommen wurde; unter Tempeste Moana gilt der Kontrolleur der Creature.
  const besitzer = inst.originalOwner ?? inst.owner;
  const seite = engine.physicalSide(inst);
  const du = inst.counters?._moanaCreature ? engine.kontrolleurVon(inst) : engine.kontrolleurVonHeld(seite, inst.heroIdx);
  const gegner = engine.opponentOf(du);

  // Nur die Attacke des AUSGERUESTETEN Helden (Brettseite: ein übernommener Held derselben Spalte gegenüber ist ein anderer).
  if (!engine.quelleIstHeld(q, seite, inst.heroIdx)) return false;
  if (engine.attackNichtNegierbar(q)) return false;
  // ★ W16b (A03-futuretech-13): KEINE Mindest-ATK-Bedingung. Der Text sagt „would hit 1 or more targets … with an Attack" — auch ein
  // Angriff eines Helden mit ATK 0 trifft seine Ziele und wird negiert.
  // ★ Und nur bei mindestens einem GEGNERISCHEN Ziel.
  if (!trifftGegner(engine, ziele, gegner)) return false;

  // Einmal ist einmal: eine zweite Attacke im selben Zug findet die
  // Karte ohnehin nicht mehr im Feld, aber der Riegel macht das
  // unabhängig von der Reihenfolge sicher.
  if (inst.counters?._doomsdayFired) return false;
  if (!inst.counters) inst.counters = {};
  inst.counters._doomsdayFired = true;

  const kopien = kopienUeberall(gs);
  const schaden = SCHADEN_JE_KOPIE * kopien;
  engine.log('ft_doomsday_bomb', {
    player: gs.players[besitzer]?.username,
    copies: kopien, damage: schaden,
  });

  engine._broadcastEvent('card_reveal', {
    cardName: CARD_NAME, playerIdx: besitzer, sfx: 'ability_activate',
  });
  await engine._delay(320);

  const { helden, kreaturen } = alleZiele(engine);

  // ── Der Schlag ──
  // Spielende-Prüfung anhalten und den Verlierer eines
  // Unentschiedens benennen — beides bis zum Ende der Explosion
  // (Bunny-Bombs-Bauform).
  gs._deferGameOverCheck = (gs._deferGameOverCheck || 0) + 1;
  const vorherigerVerlierer = gs._drawLoserIdx;
  gs._drawLoserIdx = besitzer;
  try {
    if (schaden > 0) {
      // ── EIN Kernschlag ueber dem ganzen Brett (Als Vorgabe 22.8.:
      //    „eine zentrale, gewaltige Explosion in der Mitte des
      //    Kampffeldes, die alle Ziele gleichzeitig trifft, am
      //    besten mit Pilzwolke") ──
      // Vorher lief je Ziel eine kleine `explosion` — bei sieben
      // Zielen sieben Wuemmse auf Kartengroesse, was der Karte
      // nicht gerecht wird. Der neue Kanal `zoneType: 'board'`
      // haengt die Animation an die KAMPFFLAECHE statt an eine
      // Zone; sie skaliert sich an deren Masse.
      engine._broadcastEvent('play_screen_shake', { intensity: 'heavy' });
      engine._broadcastEvent('play_zone_animation', {
        type: 'nuke_blast', zoneType: 'board', owner: besitzer, heroIdx: -1, zoneSlot: -1,
      });
      await engine._delay(ZUENDUNG_MS);

      // EIN Quellobjekt fuer den ganzen Schlag — Reaktionen und die
      // Effekt-Immunitaet sehen ihn als EINEN Vorgang.
      const quelle = { name: CARD_NAME, owner: du, heroIdx: -1 };   // Artifact-Schaden „im luftleeren Raum" wie Book of Doom, nicht der Schaden des Trägers (Spielgestalter 25.12.2026, Nr. 112)
      // AoE-Prinzip: markieren/Immunität → reagieren → wirken → Tode danach.
      const ziele = [
        ...helden.map(t => ({ type: 'hero', owner: t.owner, heroIdx: t.heroIdx })),
        ...kreaturen.filter(t => t.cardInstance?.zone === 'support')
          .map(t => ({ type: 'creature', inst: t.cardInstance })),
      ];
      await engine.dealDamageToTargets(quelle, ziele, {
        damage: schaden, damageType: 'artifact', sourceName: CARD_NAME,
        istFlaeche: true, hitDelay: 0, trefferOpts: { cannotBeIncreased: true },
      });
    }
  } finally {
    gs._deferGameOverCheck = Math.max(0, (gs._deferGameOverCheck || 1) - 1);
  }

  // ── „Send this card to the discard pile afterwards" ──
  // VOR der Siegpruefung: der Kartentext sagt „afterwards", und die
  // Pruefung soll das endgueltige Brett sehen. Fiel der Träger (oder die Bombe selbst, als Moana-Creature) in der eigenen
  // Explosion, hat die Todes-Räumung sie schon abgelegt — `inst.zone` sagt dann trotzdem noch 'support'.
  if (nochAngelegt(engine, inst)) {
    await engine.actionDestroyCard(
      { name: CARD_NAME, owner: du, heroIdx: inst.heroIdx }, inst,
      { toOwnerDiscard: true },
    );
  }

  // Jetzt EINMAL auswerten — mit dem Unentschieden-Hinweis noch
  // gesetzt, damit „its original owner loses the game" greift.
  try {
    await engine.checkAllHeroesDead();
  } finally {
    if (isSeat(gs, vorherigerVerlierer)) {
      gs._drawLoserIdx = vorherigerVerlierer;
    } else {
      delete gs._drawLoserIdx;
    }
  }
  engine.sync();
  return true;
}
