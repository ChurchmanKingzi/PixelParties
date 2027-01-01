// ═══════════════════════════════════════════
//  CARD EFFECT: "Doctor Fester"
//  Creature (Normal)
//
//  "Heroes with at least Fighting 2 may summon
//  this Creature regardless of its level. If no
//  target on the board is currently Bleeding,
//  you may Bleed the user for the rest of the
//  game to summon this Creature as an additional
//  Action. You may once per turn choose a target
//  and Bleed it for the rest of the game."
//
//  Als Ruling 6 (4.9.): Fighting 2 hebt nur die
//  Level-Anforderung auf; die Zusatzbeschwoerung
//  laeuft ueber den beschwoerenden Helden; der
//  aktive Effekt ist ein normaler Creature-Effekt
//  (ein blutender Doctor nimmt danach selbst 50).
//
//  Umsetzung (v712)
//  ────────────────
//  • Level: `canBypassLevelReq` (Karten-Vertrag)
//    bei Fighting ≥ 2 des Helden.
//  • Zusatzbeschwoerung (v717, Archer-Muster —
//    Als Vorgabe 4.9.): `inherentAction` solange
//    kein Ziel blutet → der NORMALE Summon-Pfad
//    (Drag auf die Zone oder Klick) laeuft als
//    Zusatzaktion, Zonen leuchten wie bei Archer;
//    `beforeSummon` erhebt die Kosten (Held blutet,
//    mit Rueckfrage, Abbruch kostet nichts). Der
//    Summon ist dann die erste Handlung des
//    Blutenden → 50 Bleed-Schaden (Engine).
//    Der Summon ist eine Handlung des blutenden
//    Helden → er nimmt danach 50 (Engine).
//  • Aktiver Effekt (HOPT): Ziel waehlen (beide
//    Seiten, Helden und Creatures) → Bleed.
// ═══════════════════════════════════════════

const {
  bleedHero, bleedTarget, collectPlayerTargets, anyTargetBleeding, heroFightingLevel,
} = require('./_bleed-shared');

const CARD_NAME = 'Doctor Fester';
const FIGHTING_REQ = 2;


const { heldSeite } = require('./_hooks');   // Als Befund 29.9.: Brettseite geliehener Helden
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal
/** Kann der Beschwörer den Preis zahlen? Ein gegen Bluten geschützter Hero (Johanna, Light Ball, Divine Gift of Coolness …) nicht: dann nur die normale Beschwörung. */
const kannBluten = (engine, pi, seite, heroIdx) => !engine.heroBlocksStatusNow(seite, heroIdx, 'bleeding', { appliedBy: pi, festesZiel: true });

/** Alle Ziele am Tisch, die nicht schon bluten. */
const nichtBlutend = (engine) => engine.gs.players.flatMap((_, s) => collectPlayerTargets(engine, s, { notBleeding: true }));

module.exports = {
  activeIn: ['support'],
  // ★ Spielgestalter 14.12.2026: das Bluten-Angebot bleibt auch als erste Aktion der Action Phase (`beforeSummon`).
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird
  creatureEffect: true,
  requiresTarget: true,
  // v714: der Fighting-2-Bypass ist ein NORMALER Beschwoerungsweg — der
  // Client darf die Zonen des Helden aufleuchten lassen (Engine
  // `getHeroBypassSummonCards`; Deepsea-artige Placement-Bypaesse bleiben
  // ohne dieses Flag ausgeschlossen).
  normalSummonBypass: true,

  /** „Heroes with at least Fighting 2 may summon this Creature regardless of its level." */
  canBypassLevelReq(gs, playerIdx, heroIdx, cardData, engine) {
    return heroFightingLevel(engine, playerIdx, heroIdx) >= FIGHTING_REQ;
  },

  // ── Zusatzbeschwoerung (Archer-Muster, v717) ──────────────────────
  /**
   * Inherent-Action-Gate: solange KEIN Ziel auf dem Brett blutet, spielt
   * sich Doctor Fester als Zusatzaktion — Drag UND Klick laufen dann
   * ueber den normalen Summon-Pfad (Zonen leuchten wie bei Archer).
   * Sobald irgendwo Bleed liegt, bleibt nur der normale Summon.
   */
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    const hero = gs.players[heldSeite(gs, pi, heroIdx)]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    return !anyTargetBleeding(engine) && kannBluten(engine, pi, heldSeite(gs, pi, heroIdx), heroIdx);
  },

  /**
   * Kosten des Zusatz-Pfads (nur bei `isInherentAction`): der
   * beschwoerende Held blutet — mit Rueckfrage, Abbruch laesst die
   * Karte in der Hand und kostet nichts. Der Summon selbst ist danach
   * die erste Handlung des Blutenden → 50 Bleed-Schaden (Engine).
   */
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const hi = ctx.cardHeroIdx;
    // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
    // der Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` falsch). Blutet niemand, fragt Fester
    // trotzdem: „Bluten" = Zusatzaktion, die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`); „Normal" = Hauptaktion, kein Bluten.
    // Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage (`ZusatzaktionKosten.hauptaktionsFall`).
    let alsZusatz = false;
    if (!ctx.isInherentAction) {
      if (ctx._isNormalSummon !== true || anyTargetBleeding(engine)) return true;
      const h = engine.gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[hi];
      if (!h?.name || h.hp <= 0 || h.statuses?.bleeding || !kannBluten(engine, pi, ctx.cardHeroOwner ?? pi, hi)) return true;
      if (!ZusatzaktionKosten.hauptaktionsFall(engine, pi, hi, CARD_NAME)) return true;
      alsZusatz = true;
    }
    const hero = engine.gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[hi];   // Styx 28.9.: Brettseite
    if (!hero?.name || hero.hp <= 0) return false;
    if (anyTargetBleeding(engine)) return false;
    if (!hero.statuses?.bleeding) {
      const ok = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: alsZusatz
          ? `Let ${hero.name} Bleed for the rest of the game to summon Doctor Fester as an additional Action? Otherwise it uses this Hero's Action.`
          : `${hero.name} Bleeds for the rest of the game to summon Doctor Fester as an additional Action. Continue?`,
        showCard: CARD_NAME,
        confirmLabel: alsZusatz ? '🩸 Bleed (additional Action)' : '🩸 Bleed & summon',
        cancelLabel: alsZusatz ? '⚔️ Normal Action' : 'Cancel',
        cancellable: true,
        ...(alsZusatz ? {
          equalButtons: true,
          gerrymanderEligible: false,
          // CPU-Lernkanal: der Preis ist ein dauerhaftes Bluten des eigenen Helden.
          ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: CARD_NAME, art: 'status', wirkung: 'zufuegen', status: 'bluten' }),
        } : {}),
      });
      if (!engine._confirmSaidYes(ok)) return alsZusatz;   // Nein: im Hauptaktions-Fall normale Beschwörung, sonst Abbruch
      const bled = await bleedHero(engine, ctx.cardHeroOwner ?? pi, hi, CARD_NAME, pi, { animationType: 'bloody_cut', festesZiel: true });   // Selbstkosten (Als Ruling 9.10.); Brettseite des (ggf. geliehenen) Helden, wie `hero` oben
      if (!bled) return false;
    }
    engine.log('doctor_fester_bleed_summon', { player: engine.gs.players[pi]?.username, heroIdx: hi });
    if (alsZusatz) engine.gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
    engine.sync();
    return true;
  },

  // ── Aktiver Effekt: ein Ziel bluten lassen ────────────────────────
  cpuMeta: { alwaysCommit: true },   // kostenlos, und der Bleed zahlt sich erst mit den nächsten Aktionen des Gegners aus: die Sofortbewertung sieht ihn nicht
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const pi = promptData.playerIdx ?? engine._cpuPlayerIdx;
    const opp = (promptData.validTargets || []).filter(t => t.owner !== pi && !t.ineligible);
    const pick = opp.find(t => t.type === 'hero') || opp[0];
    return pick ? [pick.id] : null;
  },
  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    return nichtBlutend(engine).length > 0;
  },
  onCreatureEffect: async (ctx) => {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const options = nichtBlutend(engine);
    if (options.length === 0) return false;
    const pick = await engine.promptEffectTarget(pi, options, {
      title: CARD_NAME, source: CARD_NAME,
      description: 'Choose a target to Bleed for the rest of the game.',
      confirmLabel: '🩸 Bleed!', confirmClass: 'btn-danger',
      cancellable: true, maxTotal: 1, minRequired: 1,
    });
    if (!pick || pick.length === 0) return false;
    const chosen = options.find(t => t.id === pick[0]);
    if (!chosen) return false;
    const ok = await bleedTarget(engine, chosen, CARD_NAME, pi, { animationType: 'bloody_cut' });
    if (ok) engine.log('doctor_fester_bleed', { player: engine.gs.players[pi]?.username, target: chosen.cardName });
    engine.sync();
    return true;
  },
};
