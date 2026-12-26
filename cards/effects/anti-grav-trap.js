'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Anti Grav Trap"
//  Spell (Surprise, Lv1, Magic Arts + Support Magic)
//
//  „Activate this Surprise when the HP of any target would be healed. That heal is applied as damage instead. Additionally, any healing that target would receive for the rest
//   of the turn is applied as damage."
//
//  ── Fenster (Engine `_checkSurpriseOnHeal`, `_engine.js`) ──
//  Neues Fenster `surpriseHealTrigger`: öffnet sich in `_actionHealHeroImpl` (Helden) und `actionHealCreature` (Kreaturen), NACHDEM alle Sperren die Heilung durchgelassen haben (Immunität,
//  Anti Magic, Heilsperren, Cosmic Malfunction …) und BEVOR sie wirkt. „Any target" = jede Seite, jedes Ziel (auch das eigene): das Fenster gehört BEIDEN Spielern (der Gegner des
//  aktiven Spielers zuerst). Gilt auch bei vollen HP (die Heilung würde 0 bringen, wird aber zu Schaden — wie Overheal Shock). Kein Fenster in MCTS-/Schnellläufen.
//
//  ── Wirkung ──
//  `engine.healAsDamageMark(ziel)` setzt die Zugmarke am Ziel-Objekt (Held oder Karteninstanz; `healAsDamageActive`). Die Engine macht dann aus dieser UND jeder weiteren Heilung des Ziels
//  im selben Zug Schaden (Typ `other`, Quelle = der Heiler; Helden über `actionDealDamage`, Kreaturen über `actionDealCreatureDamage`). Eine zweite Anti Grav Trap bietet sich für ein
//  bereits gekipptes Ziel nicht mehr an. Wird das Ziel nach der Aktivierung nicht mehr geheilt, verfällt die Marke mit dem Zug.
//
//  ── Bild und Klang ──
//  `play_anti_grav` `{ owner, heroIdx, zoneSlot }` (Client `app-fx-114.jsx`, Pixelart): Schwerkraftfeld am Boden, Pfeile steigen auf, grüne Heil-Kreuze schweben mit, kippen rot und schlagen
//  als Schaden ein. Der Schaden fällt, wenn die Figur nach Flug, Kopfstand und Aufprall wieder steht (`WARTE_MS`, `T_FREI` in app-fx-114.jsx), der Rest der Animation (`TOTAL_MS` = 2200) klingt währenddessen aus. Logs `anti_grav_trap`, `heal_reversed`.
// ═══════════════════════════════════════════

const { freierAusloeser } = require('./_freier-ausloeser-shared');

const CARD_NAME = 'Anti Grav Trap';
const WARTE_MS = 1960;   // Figur ist wieder aufgerichtet und freigegeben (`T_FREI` = 1940 in app-fx-114.jsx); danach läuft der Schaden und die Animation klingt aus

module.exports = {
  isSurprise: true,
  /** Das Ziel wird um mehr als 0 HP geheilt und ist für diesen Zug noch nicht gekippt. */
  surpriseHealTrigger(gs, ownerIdx, heroIdx, info, engine) {
    if (!info || !info.target || !(info.amount > 0)) return false;
    return !engine.healAsDamageActive(info.target);
  },

  async onSurpriseActivate(ctx, ausloeser) {
    const engine = ctx._engine;
    const gs = engine.gs;
    let info = ausloeser;
    if (ausloeser?.telekinesis) {   // Telekinesis & Co. (Nr. 119): „any target" frei wählbar; nur der zweite Satz bleibt übrig
      const t = await freierAusloeser(ctx, ausloeser, { damageType: 'status', title: CARD_NAME, description: 'Choose any target. Any healing it would receive this turn is applied as damage.', confirmLabel: '🧲 Reverse!' });
      if (!t) return null;
      const inst = t.cardInstance;
      info = { kind: inst ? 'creature' : 'hero', target: inst || gs.players[t.owner]?.heroes?.[t.heroIdx], targetSeite: t.owner, heroIdx: t.heroIdx };
    }
    const ziel = info?.target;
    if (!ziel) return null;
    // Ziel inzwischen gefallen/weg (Antwort auf das Fenster, Ketten): nichts mehr umzukehren.
    if (info.kind === 'hero' ? !(ziel.hp > 0) : (ziel.zone !== 'support')) return null;

    engine.healAsDamageMark(ziel);
    engine._broadcastEvent('play_anti_grav', {
      owner: info.targetSeite, heroIdx: info.heroIdx, zoneSlot: info.kind === 'creature' ? ziel.zoneSlot : -1,
    });
    engine.log('anti_grav_trap', {
      player: gs.players[ctx.cardOwner]?.username, target: ziel.name, amount: info.amount, source: info.sourceName || null,
    });
    await engine._delay(WARTE_MS);
    // Das Fenster liefert nichts zurück: die Heilung läuft danach durch die Engine und wird dort zu Schaden.
    return null;
  },

  /** CPU: aktivieren, wenn die Heilung einem Ziel der Gegenseite gilt (ihr Heilen wird zu Schaden); die eigenen Ziele lässt sie heilen. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.type !== 'confirm' || payload?.title !== CARD_NAME) return undefined;
    return payload._healTargetSeite !== engine._cpuPlayerIdx;
  },
};
