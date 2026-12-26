// ═══════════════════════════════════════════
//  CARD EFFECT: „Null, the Mage Slayer"
//  Hero (450 HP, 100 ATK, Start-Abilities: Fighting + Interference)
//
//  „Negate the effects of any targets hit by this Hero's Attacks for
//   2 turns. This counts as a negative status effect."
//
//  BAUART
//  ──────
//  • ZWEI HAKEN, EIN VERTRAG: Helden treffen ueber `afterDamage`,
//    Kreaturen ueber `afterCreatureDamageBatch` — der Schadensweg ist
//    fuer beide getrennt, die Regel ist dieselbe. Bauform Ghuanjun.
//
//  • ★ „HIT BY THIS HERO'S ATTACKS": drei Bedingungen zusammen —
//    Schadensart `attack`, die Quelle gehoert MIR, und ihr `heroIdx`
//    ist DIESER Held. Ohne die dritte wuerde jeder Angriff meiner
//    anderen Helden mitnegieren.
//
//  • ★ GETROFFEN HEISST GETROFFEN — AUCH MIT 0 SCHADEN (Als Korrektur
//    12.9.). Ein weggedrueckter Treffer (Spectral Armor, „Interference",
//    Schild) bringt trotzdem zum Schweigen. Nur NEGIERTE oder
//    ausgewichene Angriffe (Invisibility Cloak) nicht — und die
//    erreichen diese Haken ohnehin nicht: der Schadenspfad kehrt dort
//    vor `afterDamage` zurueck, und Batch-Eintraege tragen `cancelled`.
//
//  • ★ „for 2 turns" = 2 Zuege des KONTROLLEURS des Ziels (Spielgestalter
//    23.12.2026): ein eigener Hero bleibt bis zum Ende des eigenen
//    naechsten Zuges negiert, ein gegnerischer bis zum Ende des
//    UEBERNAECHSTEN Gegnerzuges. Helden: `duration: 2`, die Engine zaehlt
//    am Ende jedes Zuges des Besitzers herunter (`processStatusExpiry`).
//    Creatures: dieselbe Frist als Ablaufzug (`fristCreature`). Weil der
//    Text es ausdruecklich sagt, laeuft es ueber die STATUS-Wege
//    (`addHeroStatus` / `actionNegateCreature`), nicht ueber einen
//    eigenen Zaehler: damit greifen Immunitaeten, „Defending the Gate"
//    und die Statusanzeige von selbst.
// ═══════════════════════════════════════════

const CARD_NAME = 'Null, the Mage Slayer';
const DAUER = 2;

/** Gehoert dieser Treffer einem Angriff DIESES Helden? */
function vonDiesemHelden(ctx, quelle, typ) {
  if (typ !== 'attack') return false;
  // Styx 28.9.: Brettseite der Quelle (`heroOwner`) gegen Nulls Seite.
  const besitzer = quelle?.heroOwner ?? quelle?.owner ?? quelle?.controller ?? -1;
  if (besitzer !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return false;
  return (quelle?.heroIdx ?? -1) === ctx.cardHeroIdx;
}

/**
 * Frist einer getroffenen Creature: Ende des zweiten Zuges ihres Kontrolleurs (der laufende eigene Zug zaehlt mit). `expiresAtTurn` ist der Zug danach,
 * faellig zu dessen Beginn (`_zug-fristen.js`, Standardart „ENDE": uebersprungene Zuege des Kontrolleurs verschieben sie).
 */
function fristCreature(engine, inst, pi) {
  const gs = engine.gs;
  if (gs.skillTest) return { expiresAtTurn: gs.turn + DAUER, expiresForPlayer: pi };   // Skill Test zaehlt Runden, nicht Spielerzuege
  const ktrl = inst.controller ?? inst.owner;
  const letzter = gs.turn + (gs.activePlayer === ktrl ? 2 * (DAUER - 1) : 2 * DAUER - 1);
  return { expiresAtTurn: letzter + 1, expiresForPlayer: engine.opponentOf(ktrl) };
}

/** Eine getroffene Creature negieren (einmal je Eintrag). */
async function kreaturNegieren(ctx, eintrag) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const inst = eintrag.inst;
  if (!inst || inst.zone !== 'support') return;
  eintrag._nullNegiert = true;
  // Einmal je Schlag, nicht je Kreatur — `source` entprellt.
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: 'null-batch', windowMs: 1200 });
  // ★ Kreaturen: `applyCreatureStatus(…, 'negated', { duration })` legt `negatedDuration` an, aber der Zugende-Abbau zaehlt nur Frost und Betaeubung herunter — die Negation lief nie ab
  // (H03-heroes-15). Deshalb der Weg mit Ablaufzug: „for 2 turns" = bis zum Ende des zweiten Zuges ihres Kontrolleurs, wie beim Helden unten. Die Status-Sperren (Immunitaeten, Light Ball …)
  // prueft vorab `canApplyCreatureStatus`; `cleansable`: „counts as a status effect".
  if (!engine.canApplyCreatureStatus(inst, 'negated', { name: CARD_NAME, owner: pi })) return;
  await engine.actionNegateCreature(inst, CARD_NAME, {
    ...fristCreature(engine, inst, pi),
    buffKey: 'null_negated', removeAnim: 'status_remove', cleansable: true,
  });
  engine.log('null_silence', { player: engine.gs.players[pi]?.username, target: inst.name, turns: DAUER });
}

module.exports = {
  trefferHooks: ['onHeldGetroffen', 'onKreaturGetroffen', 'afterCreatureDamageBatch'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  hooks: {
    // ── Getroffene HELDEN ────────────────────────────────────────
    // Gleich nach dem HP-Abzug: sein Effekt schweigt schon, bevor er auf den Schaden antworten könnte (Entscheidung 81: Gabby zieht nicht).
    onHeldGetroffen: async (ctx) => {
      if (!vonDiesemHelden(ctx, ctx.source, ctx.type)) return;
      const ziel = ctx.ziel;
      if (!ziel || ziel.hp === undefined) return;
      // ★ EIN TREFFER MIT 0 SCHADEN IST TROTZDEM EIN TREFFER (Als
      // Korrektur 12.9.). Wer den Schaden nur wegdrueckt — Spectral
      // Armor, „Interference", ein Schild — wird trotzdem zum
      // Schweigen gebracht. Nur ein NEGIERTER oder ausgewichener
      // Angriff (Invisibility Cloak) bringt gar nichts: solche Wege
      // kehren im Schadenspfad VOR diesem Haken zurueck
      // (`return { dealt: 0, cancelled: true }`), dieser Haken laeuft
      // dort also nie an. Deshalb steht hier KEINE Betragspruefung.
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      let zielBesitzer = -1;
      for (let p = 0; p < engine.playerCount(); p++) {
        if ((gs.players[p]?.heroes || []).includes(ziel)) { zielBesitzer = p; break; }
      }
      if (zielBesitzer < 0) return;
      const zielIdx = gs.players[zielBesitzer].heroes.indexOf(ziel);
      if (ziel.hp <= 0) return;                   // ein toter Held braucht nichts

      // Der Auftritt gehoert hierhin: der Effekt feuert WIRKLICH. Er
      // geht an beide Seiten — es ist ein passiver Trigger, kein
      // aktiver Einsatz (v1034er Regel), und der Spieler soll sehen,
      // dass sein Angriff nebenbei zum Schweigen bringt.
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: 'null-hero', windowMs: 1200 });
      // ★ DAUER ALS `duration`, NICHT ALS ABLAUFZUG (v1048, Als Befund
      // 12.9.: „Nulls Silence zeigt keine Rundenanzahl, Iceages
      // Lv-4-Frost schon"). Beide Schreibweisen wirken im Spiel, aber
      // nur `duration` ist die, die das ganze System — Badge,
      // Rundenabbau, Tooltip — schon kennt; Iceage fuehrt genau so.
      // `expiresAtTurn` ist die Sonderform fuer „bis Zug X" (Locke:
      // bis zum Beginn deines naechsten Zuges) und traegt keine
      // Rundenzahl.
      await engine.addHeroStatus(zielBesitzer, zielIdx, 'negated', {
        duration: DAUER, appliedBy: pi, source: CARD_NAME,
        effectOnly: true,   // W4a (Al): Text sagt nur "Negate the effects" -> leichte Form, Abilities laufen weiter
      });
      engine.log('null_silence', {
        player: gs.players[pi]?.username, target: ziel.name, turns: DAUER,
      });
      engine.sync();
    },

    // ── Getroffene KREATUREN ─────────────────────────────────────
    // Gleich nach dem HP-Abzug (`onKreaturGetroffen`): eine dadurch negierte Creature löst ihren Schadens-Auslöser nicht mehr aus (Entscheidung 71).
    onKreaturGetroffen: async (ctx) => {
      if (vonDiesemHelden(ctx, ctx.source, ctx.type)) await kreaturNegieren(ctx, ctx.eintrag);
    },

    // Rest: Treffer, an denen kein Schaden ankam und die trotzdem Treffer sind (Immunität).
    afterCreatureDamageBatch: async (ctx) => {
      if (!Array.isArray(ctx.entries)) return;
      for (const e of ctx.entries) {
        // ★ `cancelled` ist die Trennlinie: negiert/ausgewichen → nichts.
        // Ein Treffer mit 0 Schaden zaehlt dagegen (s. Helden-Haken).
        if (e.cancelled || e._nullNegiert || !vonDiesemHelden(ctx, e.source, e.type)) continue;
        await kreaturNegieren(ctx, e);
      }
      ctx._engine.sync();
    },
  },
};
