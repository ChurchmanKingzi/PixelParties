// ═══════════════════════════════════════════
//  CARD EFFECT: "Trident Spirit - Hammer Absorbed"
//  Creature (Normal, Lv0, 250 HP, Summoning Magic)
//
//  „You can only summon this Creature by sacrificing a "Spirit of the
//   Shattered Trident" and a "Spirit of the Relic Hammer" you control that
//   were not summoned this turn. Summoning this Creature counts as an
//   additional Action. You may once per turn Ascend a Hero you control to
//   an Ascended Hero from your hand, ignoring its Ascension Condition. If
//   you do, heal that Hero's HP completely and remove any negative status
//   effects from it. You may Ascend a defeated Hero with this effect, and
//   when you do, it is revived."        (Fassung Spielgestalter 18.12.2026)
//
//  Vier Teile
//  ──────────
//  ① BESCHWOERUNG NUR PER OPFER: genau EIN Trident-Spirit UND EIN
//    Hammer-Spirit (zwei gleiche genuegen nicht), beide nicht in diesem
//    Zug beschworen. `makeSpec` ist die Opfer-Beschreibung der Engine
//    (`resolveSacrificeCost`); weil sie nur „n Kreaturen" kennt, waehlt
//    `zahleOpfer` die beiden Opfer VORHER namensgenau aus (gibt es mehrere
//    Kopien, fragt es) und reicht sie als Pflicht-Opfer (`requiredInstIds`)
//    weiter — Opfer-Animation, Hooks, Rettungen laufen dann wie bei jedem
//    Opfer. Wie bei Blue-Ice Dragon darf die Kreatur auf eine VOLLE Zone
//    geworfen werden, wenn die Opfer sie ganz leeren (W19a); Hervorhebung,
//    Annahme und Eignung der Handkarte teilen sich `occupiedDropSlots`.
//  ② ZUSATZAKTION: `inherentAction: true` — ohne Bedingung.
//  ③ DER AKTIV-EFFEKT (`creatureEffect`, einmal pro Zug = Standard-HOPT):
//    Ascended Hero aus der HAND waehlen, Held waehlen, den ich kontrolliere
//    (auch ein geliehener auf der Gegenspalte), `performAscension` mit
//    `skipCondition` („ignoring its Ascension Condition": nur die
//    Eintrittsbedingung entfaellt; Negation, Reaktionsfenster, Ascension
//    Bonus laufen normal; die sechs UNUMGAENGLICHEN Ascended Heroes stehen
//    gar nicht zur Wahl) und `ascendDefeated` (s. u.).
//    Der Text sagt KEIN „appropriate" — wie bei ???, the Throne Robber ist
//    die gedruckte Namensbindung („on top of a 'X'") deshalb NICHT Teil der
//    Bedingung: jede Ascended-Karte aus der Hand, auf jeden Helden.
//  ④ „IF YOU DO": voll heilen (`actionHealHero`, also auch durch
//    Heilumkehr/-sperren betroffen) und alle entfernbaren negativen Status
//    weg. Ein BESIEGTER Held darf aufsteigen — `performAscension
//    { ascendDefeated }` laesst ihn TOT aufsteigen (HP 0, nur max HP
//    wechselt), danach `actionReviveHero` mit voller HP (zaehlt als
//    Wiederbelebung, Hooks, Serket-Sperre, Charme-Schutz wie ueberall; ein
//    solcher Held steht nur zur Wahl, wenn `canReviveHero` ihn zulaesst).
//
//  ── ZUGENDE ────────────────────────────────────────────────────────
//  Der Text nennt KEIN „does not end your turn" (die Vorlage tat es, die
//  Fassung vom 18.12.2026 nicht mehr): der Aufstieg beendet den Zug von
//  Regels wegen (Grundmechanik, `skipEndPhase`). Eine Kreatur loest das
//  Zugende selbst nicht ein — sie setzt `gs._spellEndsTurn = 'baseMechanic'`,
//  und `doActivateCreatureEffect` (server.js) beendet den Zug NACH der
//  Aufloesung (Tuscan Prisoner haelt es dabei nicht auf). Ebenso entfallen
//  mit der neuen Fassung die Haste-Zeile („activate this effect the turn
//  this Creature is summoned": jetzt normale Beschwoerungsstarre) und das
//  Aufstiegs-ohne-Zugende der Vorlage.
//
//  CPU: `shouldActivateNow` nur in Main Phase 2 — der Aufstieg beendet den
//  Zug, die CPU soll ihn nicht vor ihren uebrigen Aktionen verbrennen.
// ═══════════════════════════════════════════

const { kreaturPlaetze } = require('./_hooks');
const { isSeat } = require('./_opp');
const { hatName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Trident Spirit - Hammer Absorbed';
const TRIDENT = 'Spirit of the Shattered Trident';
const HAMMER = 'Spirit of the Relic Hammer';
const ANIM = 'trident_absorbed_ascend';
const ANIM_MS = 1700;       // Gesamtdauer der Animation (public/app-board.jsx)
const HEAL_MS = 1000;       // Zeitpunkt der Heilung/Wiederkehr in der Animation
const MAIN2 = 4;

// ─── ① OPFER ─────────────────────────────

/** Opfer-Beschreibung der Engine: nur diese beiden Namen, nicht in diesem Zug beschworen. */
function makeSpec(engine) {
  const turn = engine?.gs?.turn || 0;
  return {
    minCount: 2,
    maxCount: 2,
    noHandSubstitute: true,          // Chosen Sacrifice ersetzt keinen NAMENTLICH verlangten Spirit
    filter: (c) => c?.inst?.turnPlayed !== turn && (hatName(c.inst, TRIDENT) || hatName(c.inst, HAMMER)),
    showFilteredAsIneligible: true,
    title: CARD_NAME,
    description: `Sacrifice a "${TRIDENT}" and a "${HAMMER}" that were not summoned this turn.`,
    confirmLabel: 'Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
  };
}

/**
 * Welche Opfer-Paare gibt es? `requiredIds` = Pflicht-Opfer (die Insassen einer vollen Zielzone).
 * @returns {{T:object[], zu:(t:object)=>object[]}|null}  Kandidaten für den Trident und dazu je die passenden Hammer, oder null, wenn kein gueltiges Paar existiert
 */
function waehlbar(engine, pi, requiredIds = []) {
  const kand = engine._collectSacrificeCandidates(pi, makeSpec(engine), null);
  const H = kand.filter(c => hatName(c.inst, HAMMER));
  // Zwei VERSCHIEDENE Karten (eine mit Zusatznamen kann beide Namen tragen), die zusammen alle Pflicht-Opfer enthalten.
  const zu = (t) => H.filter(h => h.inst.id !== t.inst.id && requiredIds.every(id => id === t.inst.id || id === h.inst.id));
  const T = kand.filter(c => hatName(c.inst, TRIDENT) && zu(c).length > 0);
  return T.length ? { T, zu } : null;
}

function heroCanSummonHere(engine, pi, heroIdx, heroOwner = pi) {
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.heroSideOf(heroOwner, hero) !== pi) return false;
  const cd = engine._getCardDB()[CARD_NAME];
  if (heroOwner === pi) return engine.heroMeetsLevelReq(pi, heroIdx, cd);
  return engine.heroMeetsLevelReq(heroOwner, heroIdx, cd, { levelSourcePi: pi });
}

/**
 * Belegte Plaetze, auf die geworfen werden darf: bei Helden mit KOMPLETT voller Support-Zone, wenn die Opfer die Ziel-Zone ganz leeren
 * (alle Insassen sind die zwei Spirits; W19a). Eine Quelle fuer Hervorhebung, Annahme und Handkarten-Eignung.
 */
function occupiedDropSlots(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps) return [];
  const out = [];
  const helden = typeof engine.heroesControlledBy === 'function'
    ? engine.heroesControlledBy(pi)
    : (ps.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }));
  for (const { physOwner, heroIdx: hi } of helden) {
    const zones = gs.players[physOwner]?.supportZones?.[hi] || [];
    const slots = kreaturPlaetze(zones);
    if (slots.some(z => (zones[z] || []).length === 0)) continue;   // hat noch Platz
    if (!heroCanSummonHere(engine, pi, hi, physOwner)) continue;
    for (const z of slots) {
      const insassen = engine.zoneInsassen(physOwner, hi, z);
      if (insassen.length === 0 || insassen.length !== (zones[z] || []).length || insassen.length > 2) continue;
      if (!waehlbar(engine, pi, insassen.map(c => c.id))) continue;
      out.push(physOwner !== pi ? { heroIdx: hi, slotIdx: z, owner: physOwner } : { heroIdx: hi, slotIdx: z });
    }
  }
  return out;
}

/** Eines von mehreren gleichnamigen Opfern waehlen (nur eines vorhanden → ohne Frage). `null` = abgebrochen. */
async function waehleKopie(engine, pi, liste, name) {
  if (liste.length === 1) return liste[0];
  const targets = liste.map(c => ({
    id: `equip-${c.inst.owner}-${c.inst.heroIdx}-${c.inst.zoneSlot}`,
    type: 'equip', owner: c.inst.owner, heroIdx: c.inst.heroIdx, slotIdx: c.inst.zoneSlot,
    cardName: c.cardName, cardInstance: c.inst,
    _meta: { maxHp: c.maxHp, level: c.level },   // stufe-ok: Kreaturen-Wrapper (Opferkandidat), kein Spell
  }));
  const ids = await engine.promptEffectTarget(pi, targets, {
    title: CARD_NAME,
    description: `Choose the "${name}" to sacrifice.`,
    confirmLabel: 'Sacrifice!', confirmClass: 'btn-danger',
    cancellable: true, maxTotal: 1, minRequired: 1, redSelect: true,
  });
  if (!Array.isArray(ids) || ids.length !== 1) return null;
  const t = targets.find(x => x.id === ids[0]);
  return t ? liste.find(c => c.inst === t.cardInstance) || null : null;
}

/** KOSTEN: beide Spirits opfern. `false` = abgebrochen. */
async function zahleOpfer(ctx, req = null) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroOwner = isSeat(gs, ctx.cardHeroOwner) ? ctx.cardHeroOwner : pi;
  const ids = req ? engine.zoneInsassen(heroOwner, ctx.cardHeroIdx, req.slotIdx).map(c => c.id) : [];
  const w = waehlbar(engine, pi, ids);
  if (!w) return false;
  const t = await waehleKopie(engine, pi, w.T, TRIDENT);
  if (!t) return false;
  const h = await waehleKopie(engine, pi, w.zu(t), HAMMER);
  if (!h) return false;
  return !!(await engine.resolveSacrificeCost(ctx, { ...makeSpec(engine), requiredInstIds: [t.inst.id, h.inst.id] }));
}

// ─── ③ DER AUFSTIEG ──────────────────────

/** Ascended Heroes in der Hand, in die man „ignoring its Ascension Condition" aufsteigen darf. */
function aufstiegsKarten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const db = engine._getCardDB();
  const out = [];
  for (const name of new Set(engine.handUndVorratPlaetze(pi).map(k => k.name))) {   // auch Crestinas Vorrat; ohne Karten unter der Hand-Spielsperre
    if (db[name]?.cardType !== 'Ascended Hero') continue;
    if (engine.isAscensionConditionUnskippable(name)) continue;   // Bloom, Beato, Chuck, … : gedruckt „kann nicht uebersprungen werden"
    if (loadCardEffect(name)?.plainHeroForm) continue;
    out.push(name);
  }
  return out;
}

/** Helden, die ich kontrolliere und die aufsteigen duerfen: lebende, und besiegte, die wiederbelebbar sind. */
function aufstiegsHelden(engine, pi) {
  return engine.heroesControlledBy(pi)
    .filter(({ hero, physOwner, heroIdx }) => hero?.name && !engine.heldUnwaehlbar(physOwner, heroIdx) && (hero.hp > 0 || engine.canReviveHero(hero, { heilt: true })))
    .map(({ physOwner, heroIdx, hero }) => ({ owner: physOwner, heroIdx, hero }));
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  // „Summoning this Creature counts as an additional Action."
  inherentAction: true,

  cpuMeta: {
    dealsDamage: false,
    // Der Aufstieg beendet den Zug: erst in Main Phase 2, nach den uebrigen Aktionen.
    shouldActivateNow: (engine) => engine.gs.currentPhase === MAIN2,
  },

  // Handkarten-Gate der Engine und Fremdbeschwoerungen fragen hier nach.
  canSummon(ctx) {
    return !!waehlbar(ctx._engine, ctx.cardOwner, []);
  },

  // Volle Zonen: die beiden Opfer machen gerade Platz (wie Blue-Ice Dragon).
  requiresActiveCaster: true,   // geopfert und BESCHWOREN, nicht platziert: der Hero muss handeln können (Frozen, Stunned, Bound, besiegt sperren)
  canBypassFreeZoneRequirement: (gs, pi, heroIdx, cardData, engine) =>
    occupiedDropSlots(gs, pi, engine).some(sl => sl.heroIdx === heroIdx && (sl.owner ?? pi) === pi),
  getBouncePlacementTargets: (gs, pi, engine) => occupiedDropSlots(gs, pi, engine),
  canPlaceOnOccupiedSlot: (gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) =>
    occupiedDropSlots(gs, pi, engine)
      .some(sl => sl.heroIdx === heroIdx && sl.slotIdx === slotIdx && (sl.owner ?? pi) === heroOwner),

  // Die Opfer sind KOSTEN der Beschwoerung und werden VOR dem Reaktionsfenster bezahlt (`paySummonCost`, W4b).
  async paySummonCost(ctx) {
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    const req = ps?._requestedBouncePlaceSlot || null;
    return (await zahleOpfer(ctx, req)) ? { req } : false;
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    const heroOwner = isSeat(gs, ctx.cardHeroOwner) ? ctx.cardHeroOwner : pi;
    const pre = ctx._summonKosten;   // schon vor dem Reaktionsfenster bezahlt
    const req = (pre ? pre.req : ps?._requestedBouncePlaceSlot) || null;
    if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;
    if (!pre && !(await zahleOpfer(ctx, req))) return false;

    if (req) {
      const supZones = gs.players[heroOwner]?.supportZones?.[heroIdx] || [];
      const freedSlot = (supZones[req.slotIdx] || []).length === 0
        ? req.slotIdx : kreaturPlaetze(supZones).find(z => (supZones[z] || []).length === 0);
      if (freedSlot == null) return false;
      await engine.actionPlaceCreature(CARD_NAME, pi, heroIdx, freedSlot, {
        source: 'external', sourceName: CARD_NAME, fireHooks: true,
        ...(heroOwner !== pi ? { heldSeite: heroOwner } : {}),
      });
      ps._placementConsumedByCard = CARD_NAME;
    }
    return true;
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (engine.aufstiegGesperrt(pi)) return false;   // Unlikely Encounter: jeder echte Aufstieg prallt ab
    return aufstiegsKarten(engine, pi).length > 0 && aufstiegsHelden(engine, pi).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const inst = ctx.card;
    if (!ps || engine.aufstiegGesperrt(pi)) return false;

    const karten = aufstiegsKarten(engine, pi);
    const helden = aufstiegsHelden(engine, pi);
    if (!karten.length || !helden.length) return false;

    // ① Welcher Ascended Hero? (Abbruch: `false` laesst die Einmal-pro-Zug-Sperre frei.)
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      title: CARD_NAME, source: CARD_NAME, menuSource: CARD_NAME,
      description: 'Choose an Ascended Hero from your hand (its Ascension Condition is ignored).',
      cards: karten.map(name => ({ name, source: 'hand' })),
      confirmLabel: 'Ascend!',
      cancellable: true,
    });
    const name = wahl?.cardName || wahl?.name;
    if (!name || !karten.includes(name)) return false;

    // ② Auf welchen Helden? Nur fragen, wenn mehrere in Frage kommen.
    let ziel = helden[0];
    if (helden.length > 1) {
      const ziele = helden.map(h => ({ id: `hero-${h.owner}-${h.heroIdx}`, type: 'hero', owner: h.owner, heroIdx: h.heroIdx, cardName: h.hero.name }));
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME, previewCardName: name,
        description: `Choose the Hero that Ascends into ${name}.`,
        confirmLabel: 'Ascend!', confirmClass: 'btn-success',
        cancellable: true, maxTotal: 1, minRequired: 1, greenSelect: true,
      });
      const t = Array.isArray(ids) ? ziele.find(z => z.id === ids[0]) : null;
      if (!t) return false;
      ziel = helden.find(h => h.owner === t.owner && h.heroIdx === t.heroIdx);
      if (!ziel) return false;
    }

    // Zustand kann sich waehrend der Prompts verschoben haben.
    const quelle = engine.handOderVorratKopie(pi, name);
    if (!quelle) return false;
    const { owner, heroIdx, hero } = ziel;
    const warTot = hero.hp <= 0;

    // ③ Aufstieg: nur die Eintrittsbedingung entfaellt, ein Gefallener steigt tot auf.
    const res = await engine.performAscension(pi, heroIdx, name, quelle.idx, {
      ...(quelle.ausVorrat ? { fromCreation: true } : {}),
      skipCondition: true,
      ascendDefeated: true,
      forceFormStack: true,   // die Zielkarte führt `formsAscensionStack` evtl. nicht — ohne Stapel käme beim Descend die gedruckte Basis statt der überbauten Karte
      ...(owner !== pi ? { heroOwner: owner } : {}),
    });
    if (!res?.success) { engine.sync(); return false; }

    // ④ „If you do": voll heilen + negative Status weg — oder wiederbeleben.
    const heiler = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: inst?.heroIdx ?? -1 };
    const held = gs.players[owner]?.heroes?.[heroIdx];
    if (held?.name) {
      if (warTot && held.hp <= 0) {
        await engine.actionReviveHero(owner, heroIdx, held.maxHp, {
          source: CARD_NAME, heilt: true, sourceOwner: pi, animationType: ANIM, animDuration: ANIM_MS,
          lebenNachMs: HEAL_MS, animDelay: ANIM_MS,
        });
      } else if (held.hp > 0) {
        engine._broadcastEvent('play_zone_animation', { type: ANIM, owner, heroIdx, zoneSlot: -1, duration: ANIM_MS });
        await engine._delay(HEAL_MS);
        const fehlt = (held.maxHp || 0) - held.hp;
        if (fehlt > 0) await engine.actionHealHero(heiler, held, fehlt);
        const keys = engine.getRemovableHeroStatuses(held);
        if (keys.length) await engine.cleanseHeroStatuses(held, owner, heroIdx, keys, CARD_NAME, { sourceOwner: pi, _wInst: inst?.id });
        await engine._delay(Math.max(0, ANIM_MS - HEAL_MS));
      }
    }

    // Zugende: Grundmechanik des Aufstiegs (s. Kopf) — eingeloest von `doActivateCreatureEffect`.
    if (res.skipEndPhase) gs._spellEndsTurn = 'baseMechanic';

    engine.log('trident_hammer_absorbed_ascend', {
      player: ps.username, card: name, hero: held?.name, revived: warTot, endsTurn: !!res.skipEndPhase,
    });
    engine.sync();
    return true;
  },

  // CPU: erste Karte der Galerie, erstes gueltiges Ziel.
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'cardGallery' && payload?.title === CARD_NAME) {
      const e = (payload.cards || [])[0];
      return e ? { cardName: e.name, source: e.source } : undefined;
    }
    if (kind === 'effectTarget') {
      const t = (payload?.validTargets || []).find(x => !x.ineligible);
      return t ? [t.id] : undefined;
    }
    return undefined;
  },

  _test: { makeSpec, waehlbar, occupiedDropSlots, aufstiegsKarten, aufstiegsHelden },
};
