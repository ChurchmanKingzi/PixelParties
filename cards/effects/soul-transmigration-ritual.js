// ═══════════════════════════════════════════
//  CARD EFFECT: „Soul Transmigration Ritual"
//  Spell · Normal · Magic Arts Lv0 · PP MBS1
//  (v1329: Decay → Magic Arts; v1330: Attachment → Normal, Debuff statt Anhaengen)
//
//  „Sacrifice 3 level 0 Creatures you control to use this Spell. Choose
//   a defeated Hero you control and revive it, healing its HP
//   completely. If the user has at least Magic Arts 1, this counts as an
//   additional Action. The next time the revived Hero is defeated,
//   delete it and all cards in its Ability and Support Zones, except
//   Creatures."
//
//  ── ABLAUF (onPlay) ───────────────────────────────────────────────
//  1. ZIEL: ein besiegter eigener Held. Abbrechbar (Als Regel 23.9.) —
//     die Karte bleibt dann auf der Hand.
//  2. PREIS: genau 3 Creatures mit AKTUELLEM Level 0 opfern (Grundlevel
//     plus `counters.level`, wie Rocky Slime es fuehrt). Ueber
//     `resolveSacrificeCost` — damit gelten Hand-Ersatz (Chosen
//     Sacrifice), `cannotBeSacrificed`, Cardinal-Immunitaet und die
//     Rettung eines Opfers (Barrier of Undying → der Zauber fizzelt,
//     ist aber gespielt; das wertet der Server ueber `nimmOpferFizzle`).
//     Bild (v1331): dunkle Faeden von allen Opfern gleichzeitig zum
//     gefallenen Helden (`play_tether_animation`), statt Messer je Opfer.
//  3. WIEDERBELEBEN mit vollen HP (`actionReviveHero`, max HP) — Bild
//     `undead_revival` (Runenkreis, mit Klang).
//  4. DEBUFF „Soul Transmitted" (Als Vorgabe 24.9.): NICHT ENTFERNBAR —
//     nicht heil-, nicht uebertragbar, auch nicht abfangbar. Er wird
//     direkt gesetzt, nicht ueber `addHeroStatus`: er ist Teil der
//     Wiederbelebung, kein Angriff, und darf weder umgeleitet
//     (Status-Surprises) noch abgefangen (Resistance) werden.
//
//  ── DIE SCHLUSSKLAUSEL ────────────────────────────────────────────
//  Traeger ist der STATUS (`soul_transmitted` in STATUS_EFFECTS mit
//  `deletesHeroOnDefeat`). Wird der Held besiegt, loescht die Engine
//  ihn samt ALLEN Karten seiner Ability- und Support-Zonen — ausser
//  Creatures (`_runHeroDefeatSequence` → `deleteHero` mit
//  `supportPile: 'deleted'`). Verhindert ein Effekt die Niederlage
//  (Guardian Angel), greift nichts; der Debuff bleibt.
//
//  ── ZIELREGELN ────────────────────────────────────────────────────
//  Waehlbar ist jeder besiegte eigene Held. Magie-Immunitaet schirmt
//  gegen diese Karte ab — aber ein BESIEGTER Held ist nie magieimmun
//  (Als Regel 24.9., zentral in der Engine: `_isHeroSpellProtected`
//  und das Todes-Aufraeumen).
//
//  ── ★ W4b (Al, Welle 4): DAS OPFER IST EIN KOSTENPUNKT ───────────────
//  „Sacrifice 3 level 0 Creatures you control TO USE THIS SPELL": die
//  Opferwahl und der Tod der 3 Kreaturen laufen in `payActivationCost`
//  VOR dem Reaktionsfenster; wird die Karte komplett negiert (Silence,
//  The Master's Plan …), bleiben sie geopfert (Z7c; der Einmal-
//  Stempel ist verbraucht, Spielgestalter-Entscheidung 16.11.2026). Danach wählt `onPlay` den Helden — nicht mehr
//  abbrechbar. Abbruch der Opferwahl (`false`) nimmt den Zug zurück
//  (Karte bleibt auf der Hand); ein von Barrier of Undying gerettetes
//  Opfer lässt die Karte wie zuvor fizzeln (gespielt, ohne Wirkung).
//  Fallback ohne `payActivationCost` (anderer Spielweg): alter Ablauf
//  (Ziel zuerst, dann Opfer im `onPlay`).
//
//  ── ZUSATZAKTION ──────────────────────────────────────────────────
//  „If the user has at least Magic Arts 1" — `inherentAction` als
//  Funktion ueber `effectiveSchoolLevelForCaster` (Performance, Xal &
//  Co. zaehlen mit, wie bei Dive Down). Ohne Magic Arts kostet der
//  Einsatz die Aktion.
// ═══════════════════════════════════════════

const CARD_NAME = 'Soul Transmigration Ritual';
const SCHULE = 'Magic Arts';
const OPFER = 3;

const STATUS = 'soul_transmitted';

/**
 * Besiegte Helden, die `pi` KONTROLLIERT und die diese Karte waehlen kann (W28a, Al 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer":
 * ein besiegter, an den Gegner abgegebener Held nein, ein besiegter uebernommener Gegnerheld ja). Eintraege `{ owner (Brettseite), heroIdx }`.
 */
function waehlbareHelden(engine, pi) {
  const out = [];
  for (const { id, owner, heroIdx } of engine.getControlledHeroTargets(pi, { defeated: true })) {
    const h = engine.gs.players[owner]?.heroes?.[heroIdx];
    if (!h?.name || h.hp > 0) continue;
    // v1466: volle Heilung — bei 0 max HP kein Ziel (s. _revive-shared).
    // v1467: „healing its HP completely" — nicht heilbare Helden auch nicht.
    if (!engine.canReviveHero(h, { heilt: true })) continue;
    if (engine._isHeroSpellProtected?.(h, CARD_NAME)) continue;
    out.push({ id, owner, heroIdx });
  }
  return out;
}

/** Aktuelles Level eines Opferkandidaten (Grundlevel + Aenderungen). */
function aktuellesLevel(c) {
  return (c?.level || 0) + (c?.inst?.counters?.level || 0); // stufe-ok: Kreatur, kein Spell (Opfer-Kreaturen)
}

const FADEN_MS = 1500;

/**
 * ★ v1331 (Als Vorgabe 24.9., Kartenbild als Vorlage): dunkle, magische
 * Faeden von den Opfern zum gefallenen Helden — ALLE gleichzeitig, bevor
 * die Opfer fallen und der Held aufsteht. Hand-Ersatz (Chosen Sacrifice)
 * hat keinen Brettplatz und bekommt keinen Faden.
 */
async function faedenZiehen(engine, heldSeite, heroIdx, gewaehlt) {
  const quellen = (gewaehlt || [])
    .map(t => t?.cardInstance)
    .filter(i => i && i.zone === 'support' && i.heroIdx >= 0 && i.zoneSlot >= 0)
    .map(i => ({ owner: i.owner, heroIdx: i.heroIdx, zoneSlot: i.zoneSlot }));
  if (quellen.length === 0) return;
  engine._broadcastEvent('play_tether_animation', {
    sources: quellen, targetOwner: heldSeite, targetHeroIdx: heroIdx, targetZoneSlot: -1,
    duration: FADEN_MS, color: '#b56cff', glow: 'rgba(70,10,130,0.9)', sfx: 'elem_dark',
  });
  await engine._delay(FADEN_MS - 150);
}

/** Der Preis: genau 3 Creatures mit Level 0. */
function opferSpec(ziel) {
  return {
    minCount: OPFER, maxCount: OPFER,
    filter: c => c.hasLevel && aktuellesLevel(c) === 0,   // Artifact Creatures haben kein Level (Als Ruling 9.10.)
    showFilteredAsIneligible: true,
    title: `${CARD_NAME} — Sacrifice`,
    description: `Sacrifice ${OPFER} level 0 Creatures you control to perform the ritual.`,
    confirmLabel: '🕯️ Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
    // Faeden statt Messer — die Opferung IST das Ritual.
    ...(ziel && Number.isInteger(ziel.heroIdx) ? {
      sacrificeAnimation: false,
      onTributesChosen: (ctx, gewaehlt) => faedenZiehen(ctx._engine, ziel.owner, ziel.heroIdx, gewaehlt),
    } : {}),
  };
}

module.exports = {
  // ★★ ENTKOPPELTE BILDER (CARD_API): wird die Karte negiert, laeuft ihr
  // Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  spellVisual: { impact: { type: 'undead_revival' }, impactMs: 300 },

  requiresTarget: true,
  activeIn: ['hand'],

  cpuMeta: { reviveCard: true },

  /** „If the user has at least Magic Arts 1, this counts as an additional Action." */
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine || !Number.isInteger(heroIdx) || heroIdx < 0) return false;
    return (engine.effectiveSchoolLevelForCaster(SCHULE, pi, heroIdx) || 0) >= 1;
  },

  /** Nur spielbar mit einem waehlbaren Helden UND bezahlbarem Preis. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    if (waehlbareHelden(engine, pi).length === 0) return false;
    return engine.canSatisfySacrifice(pi, opferSpec(), null);
  },

  /**
   * ★ W4b: der Preis (3 Kreaturen mit Level 0) VOR dem Reaktionsfenster. `false` = Opferwahl abgebrochen (nichts
   * bezahlt) → der Server nimmt den Zug zurück. Gibt es genau einen wählbaren Helden, laufen die Fäden zu ihm,
   * sonst das Standardbild (der Held wird erst nach dem Fenster gewählt).
   */
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const inst = ctx.card;
    if (!inst) return;
    const kand = waehlbareHelden(engine, ctx.cardOwner);
    const bezahlt = await engine.resolveSacrificeCost(ctx, opferSpec(kand.length === 1 ? kand[0] : null));
    if (bezahlt) { inst._opferVorab = true; return; }
    // Gerettetes Opfer (Barrier of Undying): gespielt, fizzelt (v1313) — `onPlay` setzt das nach.
    if (engine.nimmOpferFizzle()) { inst._opferGerettet = true; return; }
    return false;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      // W4b: Normalweg — der Preis ist schon vor der Kette bezahlt (`payActivationCost`).
      const _inst = ctx.card;
      if (_inst?._opferGerettet) { delete _inst._opferGerettet; gs._opferFizzle = true; gs._spellCancelled = true; return; }
      const vorab = !!_inst?._opferVorab;
      if (_inst) delete _inst._opferVorab;
      const abbruch = () => { if (!vorab) gs._spellCancelled = true; };   // Kosten bezahlt: Karte ist verbraucht
      if (!ps) { abbruch(); return; }

      // ── 1. Ziel ──────────────────────────────────────────────────
      const kandidaten = waehlbareHelden(engine, pi);
      if (kandidaten.length === 0) { abbruch(); return; }
      const ziele = kandidaten.map(k => ({
        id: k.id, type: 'hero', owner: k.owner, heroIdx: k.heroIdx,
        cardName: gs.players[k.owner].heroes[k.heroIdx].name,
      }));
      const wahl = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME,
        description: 'Choose a defeated Hero you control to revive with full HP.',
        confirmLabel: '🕯️ Revive!',
        confirmClass: 'btn-success',
        cancellable: !vorab,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        maxTotal: 1,
      });
      const ziel = ziele.find(z => z.id === wahl?.[0]);
      if (!ziel) { abbruch(); return; }

      // ── 2. Preis ─────────────────────────────────────────────────
      if (!vorab) {
        const bezahlt = await engine.resolveSacrificeCost(ctx, opferSpec(ziel));
        if (!bezahlt) { gs._spellCancelled = true; return; }   // Abbruch — oder Rettung (Server: fizzelt)
      }

      // ── 3. Wiederbeleben ─────────────────────────────────────────
      const held = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
      if (!held?.name || held.hp > 0) {
        engine.log('soul_transmigration_fizzle', { player: ps.username, reason: 'target_gone' });
        return;                     // Preis bezahlt, Ziel weg — Karte gespielt, keine Wirkung
      }
      const ok = await engine.actionReviveHero(ziel.owner, ziel.heroIdx, held.maxHp || 0, {
        source: CARD_NAME, animationType: 'undead_revival', animDelay: 900,
        heilt: true,   // v1467
      });
      if (!ok) {
        engine.log('soul_transmigration_fizzle', { player: ps.username, reason: 'revive_failed' });
        return;
      }

      // ── 4. Der unentfernbare Debuff ───────────────────────────────
      if (!held.statuses) held.statuses = {};
      // engine-direkt-ok: Teil derselben Wiederbelebung (Tor in `actionReviveHero` oben, laufende Wirkung), unentfernbar — kein eigener Effekt
      held.statuses[STATUS] = {
        appliedTurn: gs.turn || 0, permanent: true, unhealable: true,
        source: CARD_NAME, appliedBy: pi,
      };
      engine._heldenStatusVerursacher(held.statuses[STATUS], { appliedBy: pi, source: ctx.card });   // v1399
      engine._broadcastEvent('play_zone_animation', {
        type: 'soul_shard_dark_grant', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1,
      });
      engine.log('status_add', { target: held.name, status: STATUS, source: CARD_NAME });
      engine.log('soul_transmigration', { player: ps.username, hero: held.name });
      engine.sync();
    },
  },

};
