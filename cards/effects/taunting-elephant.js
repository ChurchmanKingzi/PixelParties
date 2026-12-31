// ═══════════════════════════════════════════
//  CARD EFFECT: "Taunting Elephant"
//  Creature (Summoning Magic Lv2, Normal, 100 HP) — PP MBS1
//
//  „At the beginning of each of your turns, choose a target and deal damage
//   to it equal to 40 times the number of Creatures on the board that do
//   not have an active effect."
//
//  ── UMSETZUNG ───────────────────────────────────────────────────────
//  • Auslöser: `onTurnStart` der Karte selbst, nur im EIGENEN Zug des Kontrolleurs.
//    Creature-Hooks feuern nicht, solange sie Frozen / Stunned / Negated sind
//    (Engine-Filter) — der Elefant spottet also nur, wenn er handlungsfähig ist.
//  • Gezählt wird beim Auslösen (VOR der Zielwahl; der Preis steht mit der Wahl
//    fest): jede offene Creature in einer Support Zone BEIDER Seiten, deren
//    Kartenskript KEINEN aktiven Effekt (`creatureEffect`) stellt. Der Elefant
//    selbst zählt mit („Elephant selbst zählt ebenfalls"). Passive Effekte,
//    Trigger und Hook-Effekte sind kein aktiver Effekt; gesperrte/negierte
//    aktive Effekte bleiben aktive Effekte (der Text fragt nach der Karte,
//    nicht nach dem Zustand). Verdeckte Karten zählen nicht, ebenso keine
//    Nicht-Creature-Karten der Support Zone (Equips, Attachments, Permanents).
//    Bei Creature-Kopien (`counters._effectOverride`) gilt das Skript der Vorlage.
//  • Zielwahl: ein beliebiges Ziel (beide Seiten, Held oder Creature), Pflichtwahl
//    (kein „may"). Schaden = 40 × Anzahl, Typ 'creature' (negierbar).
//  • Animation (`play_stampede`, public/app-fx-92.jsx): Die Idle-Figuren ALLER
//    mitgezählten Creatures stürmen als kleine Stampede auf das Ziel zu, der
//    Aufprall liegt bei `STAMPEDE_AUFPRALL_MS` — dort fällt der Schaden — danach
//    traben sie zu ihren Plätzen zurück.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Taunting Elephant';
const SCHADEN_PRO_CREATURE = 40;
const STAMPEDE_AUFPRALL_MS = 820;   // Spiegel von `AUFPRALL_MS` in public/app-fx-92.jsx
const STAMPEDE_ZURUECK_MS = 560;    // Rückweg läuft im Hintergrund weiter; der Server wartet nur einen kleinen Teil

/** Hat die Karte einen AKTIVEN Effekt? Wie die Engine (`getActivatableCreatures`): Skript mit `creatureEffect` — Karten, die ihn erst unter einer Bedingung bekommen, sagen es selbst (`aktiverEffektDa`, Lunatic Golem). */
function hatAktivenEffekt(inst, engine) {
  const script = loadCardEffect(inst.counters?._effectOverride || inst.name);
  return !!script?.creatureEffect && (typeof script.aktiverEffektDa !== 'function' || !!script.aktiverEffektDa(engine, inst));
}

/** Alle offenen Creatures auf dem Brett (beide Seiten), die keinen aktiven Effekt haben. */
function creaturesOhneAktivenEffekt(engine) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.creaturesMitHeld()) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (hatAktivenEffekt(inst, engine)) continue;
    out.push(inst);
  }
  return out;
}

module.exports = {
  activeIn: ['support'],
  requiresTarget: true,

  creaturesOhneAktivenEffekt,
  hatAktivenEffekt,

  hooks: {
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const pi = ctx.cardController ?? ctx.cardOwner;
      if (gs.activePlayer !== pi) return;                 // „each of your turns"

      const liste = creaturesOhneAktivenEffekt(engine);
      const anzahl = liste.length;
      if (anzahl <= 0) return;
      const schaden = SCHADEN_PRO_CREATURE * anzahl;

      const ziel = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'creature',   // wie der Treffer unten: Boni des Heroes gelten nicht, die für Creature-Effekte schon
        baseDamage: schaden,
        title: CARD_NAME,
        description: `Deal ${schaden} damage (40 × ${anzahl} Creature${anzahl === 1 ? '' : 's'} without an active effect).`,
        confirmLabel: `🐘 ${schaden} Damage!`,
        confirmClass: 'btn-danger',
        // Pflichtwahl: der Text sagt „choose a target and deal damage" ohne „may"
        cancellable: false,   // pflichtwahl: „choose a target and deal damage" ohne „may"
      });
      if (!ziel) return;

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: `taunting-elephant:${inst.id}` });

      // Stampede: alle mitgezählten Creatures (Brettseite, Held, Zone) rennen aufs Ziel. Mitzählende, die zwischen Zählung und Aufprall
      // verschwinden, kennt die Animation nicht — sie läuft nur mit den Figuren, die beim Start noch auf ihrem Platz stehen.
      const laeufer = liste.map(c => ({
        owner: engine.physicalSide(c), heroIdx: c.heroIdx, zoneSlot: c.zoneSlot, name: c.name, id: c.id,
      }));
      const zielSlot = ziel.type === 'hero' ? -1 : ziel.slotIdx;
      engine._broadcastEvent('play_stampede', {
        runners: laeufer,
        target: { owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: zielSlot },
        hitMs: STAMPEDE_AUFPRALL_MS, backMs: STAMPEDE_ZURUECK_MS,
      });
      await engine._delay(STAMPEDE_AUFPRALL_MS);

      const source = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx };
      if (ziel.type === 'hero') {
        const held = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (held && held.hp > 0) await ctx.dealDamage(held, schaden, 'creature');
      } else if (ziel.cardInstance) {
        await engine.actionDealCreatureDamage(
          source, ziel.cardInstance, schaden, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.log('taunting_elephant_stampede', { player: gs.players[pi]?.username, creatures: anzahl, damage: schaden, target: ziel.cardName });
      await engine._delay(Math.round(STAMPEDE_ZURUECK_MS * 0.4));
      engine.sync();
    },
  },
};
