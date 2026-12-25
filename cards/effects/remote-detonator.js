// ═══════════════════════════════════════════
//  CARD EFFECT: "Remote Detonator"
//  Artifact (Subtyp Normal — in der Datenbank korrigiert, vorher Reaction; Kosten 0, PP MBS1)
//
//  „Delete as many copies of \"Sentient Bomb Golems\" you control as
//   possible to play this card. Choose a target and deal 200 damage times
//   the number of deleted copies to it."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Ein ganz normales Artefakt (Subtyp Normal): in der eigenen Runde aus der Hand
//    spielbar. `proactivePlay` bleibt harmlos gesetzt.
//  • „you control" + „copies": offene Golems AUF DEM BRETT unter meiner
//    Kontrolle (Hand/Deck sind nichts, was man „kontrolliert").
//    „as many as possible" = ALLE. Spielbar nur mit mindestens einem
//    Golem — mit null Kopien waere der Schaden 0.
//  • Reihenfolge: Zielwahl (abbrechbar) → bei Bestaetigung loescht
//    `resolve` ALLE Golems (Kosten) → Schaden = 200 × Anzahl. Ein Abbruch
//    der Zielwahl loescht also nichts.
//    ★ W4b (Al, Welle 4): das Loeschen (Kosten) laeuft jetzt VOR dem
//    Reaktionsfenster (`payArtifactCost`) und bleibt bei Ganz-Negierung
//    bezahlt; `resolve` verursacht nur noch den Schaden. Die eigenen Golems sind keine Ziele.
//  • „deleted" = in den GELOESCHT-Stapel (`actionMoveCard`), nicht besiegt.
//  • Spielstart-Schutz: ein Held, der noch die Erstrunden-Schonung traegt,
//    ist wie bei Acid Vial kein Ziel.
// ═══════════════════════════════════════════

const { hatName, hatNameIn, namenIn } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt
const CARD_NAME = 'Remote Detonator';
const GOLEM = 'Sentient Bomb Golems';
const PRO_GOLEM = 200;

/** Meine offenen Golems auf dem Brett. */
function meineGolems(engine, pi) {
  return engine.cardInstances.filter(c =>
    c.zone === 'support' && hatName(c, GOLEM) && !c.faceDown
    && (c.controller ?? c.owner) === pi);
}

/**
 * KOSTEN: ALLE meine offenen Golems löschen (frisch gezählt). Rückgabe: Anzahl der WIRKLICH gelöschten Kopien („the number of deleted copies"; von Homecoming & Co. gerettete zählen nicht,
 * Spielgestalter 25.12.2026) — `null`, wenn keiner das Brett verlassen hat (nichts bezahlt).
 */
async function loescheGolems(engine, pi) {
  const golems = meineGolems(engine, pi);
  if (golems.length === 0) return null;
  for (const g of golems) {
    engine._broadcastEvent('play_zone_animation', {
      type: 'explosion', owner: engine.physicalSide(g), heroIdx: g.heroIdx, zoneSlot: g.zoneSlot,
    });
  }
  await engine._delay(450);
  for (const g of golems) {
    await engine.actionMoveCard(g, 'deleted', -1, -1, { source: CARD_NAME, sourceOwner: pi });
  }
  engine.sync();
  if (golems.every(g => g.zone === 'support' && engine.cardInstances.includes(g))) return null;
  return golems.filter(g => g.zone === 'deleted').length;
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (das Löschen der Golems ist nur Kostenpunkt) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  isTargetingArtifact: true,
  proactivePlay: true,

  canActivate(gs, pi, engine) {
    if (!engine) return false;
    return meineGolems(engine, pi).length > 0;
  },

  getValidTargets(gs, pi, engine) {
    if (!engine) return [];
    const eigene = new Set(meineGolems(engine, pi).map(c => c.id));
    const out = [];
    for (let p = 0; p < gs.players.length; p++) {
      out.push(...engine.getHeroTargets(p));   // Erste-Runden-Schutz: waehlbar, der Treffer verpufft (Spielgestalter-Entscheidung 16.11.2026)
      out.push(...engine.getCreatureTargets(p).filter(t => !eigene.has(t.cardInstance?.id)));
    }
    return out;
  },

  /** Der Schaden haengt an der Zahl der Golems — die Anzeige liest sie live. */
  targetingConfig(gs, pi, cost, engine) {
    const n = engine ? meineGolems(engine, pi).length : 0;
    return {
      title: CARD_NAME,
      description: `Delete all ${n} of your "${GOLEM}" and deal ${PRO_GOLEM * n} damage to a target.`,
      confirmLabel: `💥 Detonate! (${PRO_GOLEM * n})`,
      confirmClass: 'btn-danger',
      cancellable: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1, equip: 1 },
      baseDamage: PRO_GOLEM * n,
    };
  },

  validateSelection(selectedIds) {
    return !!selectedIds && selectedIds.length === 1;
  },

  // ★ W4b (Al, Welle 4): das Löschen der Golems ist der KOSTENPUNKT („… to play this card") und läuft VOR dem
  // Reaktionsfenster (`payArtifactCost`, Engine `_payArtifactCost`); wird das Artefakt danach komplett negiert (Rusty
  // Touch, Silence …), sind die Golems gelöscht und der Schaden entfällt. `false` = nichts bezahlt (Karte bleibt auf der Hand).
  async payArtifactCost(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return false;
    if (!(validTargets || []).find(t => t.id === selectedIds[0])) return false;
    const anzahl = await loescheGolems(engine, pi);
    return anzahl == null ? false : { anzahl };
  },

  async resolve(engine, pi, selectedIds, validTargets, kosten) {
    if (!selectedIds || selectedIds.length === 0) return { cancelled: true };
    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return kosten ? true : { cancelled: true };
    const gs = engine.gs;

    // Kosten: ALLE meine Golems loeschen (frisch gezaehlt). Normalweg: schon vor dem Fenster bezahlt (`kosten`).
    const anzahl = kosten ? kosten.anzahl : await loescheGolems(engine, pi);
    if (anzahl == null) return { cancelled: true };
    if (anzahl === 0) { engine.log('remote_detonator', { player: gs.players[pi]?.username, deleted: 0, damage: 0, target: target.cardName }); engine.sync(); return true; }   // alle gerettet: gespielt, kein Schaden
    const schaden = PRO_GOLEM * anzahl;
    const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: -1 };

    // Wirkung: 200 × Anzahl auf das gewaehlte Ziel.
    const zoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    engine._broadcastEvent('play_zone_animation', {
      type: anzahl >= 2 ? 'mega_explosion' : 'explosion',
      owner: target.owner, heroIdx: target.heroIdx, zoneSlot,
    });
    await engine._delay(500);

    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (hero && hero.hp > 0) await engine.actionDealDamage(quelle, hero, schaden, 'artifact');
    } else {
      const inst = target.cardInstance
        || engine.zielKreatur(target);
      if (inst && inst.zone === 'support') {
        await engine.actionDealCreatureDamage(quelle, inst, schaden, 'artifact',
          { sourceOwner: pi, canBeNegated: true });
      }
    }

    engine.log('remote_detonator', {
      player: gs.players[pi]?.username, deleted: anzahl, damage: schaden, target: target.cardName,
    });
    engine.sync();
    return true;
  },
};
