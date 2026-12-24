const { kreaturPlaetze } = require('./_hooks');
const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Foresta, the Guard"
//  Creature (Summoning Magic, Lv3, Normal) — 300 HP, kein ATK.
//
//  EFFECT (per cards.json):
//   "You can only summon this Creature by sacrificing 2 Creatures you
//    control that were not summoned this turn and halving the current
//    HP of the corresponding Hero (rounded down). You may once per
//    turn choose a target and deal 500 damage to it."
//
//  ── ① Beschwörungskosten, Teil 1: zwei Kreaturen ──
//  GENAU 2 eigene Kreaturen, die NICHT in diesem Zug beschworen
//  wurden — wortgleich mit `blue-ice-dragon.js`, von dem die komplette
//  Bauform dieser Kosten übernommen ist. Wichtig bleibt derselbe
//  Merkposten: der Sammler `getSacrificableCreatures` filtert frische
//  Beschwörungen ABSICHTLICH nicht heraus (Opfern ist gewollte
//  Selbstentfernung), die Einschränkung muss also als eigener `filter`
//  im Spec stehen, sonst ist sie wirkungslos.
//
//  ── ② Beschwörungskosten, Teil 2: HP halbieren ──
//  „the corresponding Hero" = der Held, in dessen Support Zone die
//  Karte landet (Als Ruling 8.8., spielweites Vokabular).
//
//  **Als Ruling 19.8.: das ist eine REINE KOSTENZAHLUNG.** Kein
//  Schaden. Deshalb:
//    · kein `actionDealDamage` / `actionDealTrueDamage`,
//    · keine Schadens-Hooks (`beforeDamage` / `afterDamage`),
//    · kein Surprise-Fenster, kein Fireshield, keine Reaktion,
//    · nichts kann sie verhindern oder verringern.
//  Der HP-Wert wird über `engine.actionHeroHpKosten` gesetzt (keine
//  Schutzabfrage gegen Resistance/Immunität — es sind die selbst gewählten
//  Kosten des eigenen Zuges). Einzige Sperre (1.12.2026): ein übernommener
//  Held, den die Kontrolle gegen die Karten seines Kontrolleurs schützt
//  (Golden Apple & Co.), kann diese Kosten nicht zahlen — wie beim Opfern.
//
//  EINZIGE Ausnahme: bringt die Halbierung den Helden rechnerisch auf
//  0 (nur bei genau 1 HP möglich, `Math.floor(1 / 2) === 0`), läuft der
//  Tod über `actionDefeatHero`. Das ist KEIN Schadensweg — es ist der
//  Buchhaltungsweg für „Held liegt bei 0" (ON_HERO_KO, Ausrüstungen
//  abwerfen, Siegprüfung). Ohne ihn stünde ein Held mit 0 HP im Feld,
//  den kein System als tot erkennt.
//
//  Reihenfolge mit Absicht: erst die Kreaturen, dann die HP — so
//  steht es im Kartentext, und ein Abbruch in der Opferwahl kostet
//  damit gar nichts.
//
//  ── ③ Kein Haste, keine Zusatzaktion ──
//  Der Text kennt beides nicht. Foresta wird also ganz normal für eine
//  Aktion beschworen und hat Beschwörungsstarre: die Engine sperrt
//  Kreatureffekte im Beschwörungszug über `inst.turnPlayed === gs.turn`.
//  Hier wird bewusst NICHTS dagegen gesetzt (kein `counters._hasHaste`).
//
//  ── ④ Aktiv-Effekt: 500 Schaden ──
//  „You may once per turn" ist die WEICHE Form (Als Regel v249): pro
//  Instanz, nicht pro Spieler. Genau das ist die Standard-HOPT der
//  Engine (`creature-effect:<instId>`), zusammen mit Main Phase und
//  „kostet keinen Aktionsplatz". Ein Abbruch in der Zielwahl gibt die
//  Sperre über `return false` wieder frei.
//
//  Animation: `trex_chomp` (neu in v516) — der große T-Rex-Biss, den
//  `dino_bite` schon zeichnet, unter eigenem Typ, damit Foresta einen
//  eigenen Klang bekommt, ohne den Gigantisaurs einen aufzudrängen.
//  Der Schaden liegt auf dem SCHNAPPEN, nicht davor: die Kiefer
//  schließen bei 38 % der 1600 ms Animationsdauer.
// ═══════════════════════════════════════════

const CARD_NAME = 'Foresta, the Guard';
const TRIBUTES = 2;
const EFFECT_DAMAGE = 500;
/** Animationstyp des Aktiv-Effekts (ANIM_REGISTRY in app-board.jsx). */
const BISS_ANIM = 'trex_chomp';
/** Kiefer geschlossen: 38 % von 1600 ms Animationsdauer. */
const BISS_EINSCHLAG_MS = 620;

/**
 * Opferkosten. Als Funktion, weil der Filter den aktuellen Zug braucht —
 * ein Modul-Konstantenobjekt könnte `gs.turn` nicht sehen.
 * `showFilteredAsIneligible` lässt die in diesem Zug beschworenen
 * Kreaturen sichtbar, aber ausgegraut.
 *
 * `heroIdx` ist optional: beim Hand-Gate (`canSummon`) gibt es noch
 * keinen Zielhelden. Ist einer bekannt, nennt die Beschreibung den
 * ZWEITEN Kostenteil samt konkretem HP-Wert — damit ist die Opferwahl
 * zugleich die Bestätigung der Halbierung, und ein Abbruch dort kostet
 * nichts.
 */
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische
// Seite des Zielhelden (fehlt → pi), nur fuer den HP-Hinweis.
function makeSacrificeSpec(engine, pi, heroIdx, heroOwner = pi) {
  const turn = engine?.gs?.turn || 0;
  let hpHinweis = '';
  if (pi != null && pi >= 0 && heroIdx != null && heroIdx >= 0) {
    const hero = engine?.gs?.players?.[heroOwner]?.heroes?.[heroIdx];
    if (hero && hero.hp > 0) {
      hpHinweis = ` ${hero.name}'s HP will be halved: ${hero.hp} → ${Math.floor(hero.hp / 2)}.`;
    }
  }
  return {
    minCount: TRIBUTES,
    maxCount: TRIBUTES,
    filter: (c) => c?.inst?.turnPlayed !== turn,
    showFilteredAsIneligible: true,
    title: CARD_NAME,
    description: `Sacrifice ${TRIBUTES} of your Creatures that were not summoned this turn.${hpHinweis}`,
    confirmLabel: '🦖 Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
  };
}

/**
 * Engine-Tor (1.12.2026): kann `pi` die HP-Halbierung an diesem Helden NICHT zahlen? Ja an einem übernommenen Helden, den die Kontrolle gegen die Karten
 * seines Kontrolleurs schützt (Golden Apple & Co., `engine.heldHpKostenGesperrt`) — wie ein Opfer, das verpufft, wäre die Kostenzahlung nichtig.
 */
function hpKostenGesperrt(engine, pi, heroIdx, heroOwner = pi) {
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  return !!hero?.name && typeof engine.heldHpKostenGesperrt === 'function' && engine.heldHpKostenGesperrt(hero, pi, { name: CARD_NAME, owner: pi });
}

/** Kann dieser Held Foresta überhaupt beschwören (lebt, Stufe reicht)? */
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische
// Seite des Helden (fehlt → pi); nur Helden, die `pi` kontrolliert.
function heroCanSummonHere(engine, pi, heroIdx, heroOwner = pi) {
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.heroSideOf(heroOwner, hero) !== pi) return false;
  if (hpKostenGesperrt(engine, pi, heroIdx, heroOwner)) return false;
  const cd = engine._getCardDB()[CARD_NAME];
  if (heroOwner === pi) return engine.heroMeetsLevelReq(pi, heroIdx, cd);
  return engine.heroMeetsLevelReq(heroOwner, heroIdx, cd, { levelSourcePi: pi });
}

/**
 * Opfer-Spec fuer einen Wurf auf einen belegten Platz: mindestens ein
 * Opfer von DIESEM Helden. Styx 28.9.: `mustIncludeFromHeroOwner` = Seite des
 * Helden (geliehene Helden der Gegenspalte).
 */
// ★ W19a (Al, 19.10.2026): „Es ist jede Zone ein Ziel, die durch Opfern für die Beschwörung leer wird. Wählt man eine Zone mit 2 Creatures
// darin, müssen beide geopfert werden, bei mehr Creatures als benötigten Opfern ist eine Zone nicht viable." Alle Insassen der Zielzone
// (`slotIdx`) sind Pflicht-Opfer (`requiredInstIds`, `engine.zoneInsassen`); die übrigen Opfer sind frei. Löst die W17a-Regel
// „Alice-Stapel kein Ziel" ab (vorher: „mindestens ein Opfer von diesem Helden", Stapel-Insassen zählten nicht).
function fullDropSpec(engine, pi, heroIdx, heroOwner = pi, base = makeSacrificeSpec(engine, pi), slotIdx = null) {
  const ids = slotIdx != null ? engine.zoneInsassen(heroOwner, heroIdx, slotIdx).map(c => c.id) : [];
  return ids.length > 0 ? { ...base, requiredInstIds: ids } : base;
}

/**
 * Belegte Support-Plätze, auf die Foresta geworfen werden darf.
 *
 * Nur bei Helden, deren Zonen KOMPLETT voll sind und bei denen ein
 * gültiger Tribut steht — nur dann wird durch das Opfern dort auch
 * wirklich ein Platz frei.
 *
 * EINE Quelle für drei Verbraucher (`getBouncePlacementTargets` für die
 * Hervorhebung im Client, `canPlaceOnOccupiedSlot` für die Annahme des
 * Wurfs auf dem Server, `canBypassFreeZoneRequirement` für die
 * Handkarten-Eignung) — sonst leuchten Plätze auf, die der Server
 * anschließend ablehnt. Wortgleich zu Blue-Ice Dragon.
 */
// Styx 28.9.: geliehene Helden der Gegenspalte — alle Helden, die `pi`
// kontrolliert; `owner` = physische Seite, nur gesetzt, wenn ≠ pi.
function occupiedDropSlots(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps) return [];
  const spec = makeSacrificeSpec(engine, pi);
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
      if ((zones[z] || []).length === 0) continue;
      // W19a (Al, 19.10.2026): die Zone ist ein Ziel, wenn die 2 Opfer sie ganz leeren koennen (Insassen <= 2, alle opferbar).
      if (!engine.zoneLeerbarDurchOpfer(pi, physOwner, hi, z, spec)) continue;
      out.push(physOwner !== pi ? { heroIdx: hi, slotIdx: z, owner: physOwner } : { heroIdx: hi, slotIdx: z });
    }
  }
  return out;
}

/**
 * Zweiter Kostenteil: die aktuellen HP des entsprechenden Helden
 * halbieren, abgerundet. Reine Kosten — siehe Kopfkommentar.
 *
 * @returns {Promise<number>} die verlorene HP-Menge (nur fürs Log)
 */
// Styx 28.9.: geliehene Helden der Gegenspalte — der Held steht auf
// `heroOwner` (fehlt → pi); `pi` zahlt.
async function zahleHpKosten(engine, pi, heroIdx, heroOwner = pi) {
  const ps = engine.gs.players[pi];
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  // Kein Held oder bereits tot: es gibt nichts zu halbieren. Der
  // reguläre Beschwörungsweg lässt das gar nicht erst zu (ein Held mit
  // hp <= 0 kann nicht handeln), eine Fremdbeschwörung könnte hier aber
  // durchaus mit einem toten Wirt ankommen.
  if (!hero || hero.hp <= 0) return 0;

  const vorher = hero.hp;
  const nachher = Math.floor(vorher / 2);

  if (nachher <= 0) {
    // Nur bei genau 1 HP erreichbar. Kein Schadensweg, aber der
    // Todesablauf muss laufen — siehe Kopfkommentar.
    await engine.actionDefeatHero(
      { name: CARD_NAME, owner: pi, heroIdx },
      hero,
      // Welle 12 (Al): der Held stirbt am HP-VERLUST, nicht an einem Opfer-Effekt — `hpKosten` haelt Thuly / Temple of Sacrifice heraus
      // (`isSacrifice` bleibt fuer „kein Reaktionsfenster, kein Schadenstod" - Kosten des eigenen Zuges).
      { reason: CARD_NAME, isSacrifice: true, hpKosten: true, respectFirstTurnProtection: false },
    );
  } else if (!engine.actionHeroHpKosten(hero, { hp: nachher }, { zahler: pi, quelle: { name: CARD_NAME, owner: pi } })) {
    // Engine-Tor (1.12.2026): `zahleKosten` prüft vorher (`hpKostenGesperrt`); hier nur das Sicherheitsnetz — nichts gezahlt.
    return 0;
  }

  engine.log('foresta_hp_cost', {
    player: ps?.username,
    hero: hero.name,
    from: vorher,
    to: Math.max(0, nachher),
  });
  engine.sync();
  return vorher - Math.max(0, nachher);
}

/**
 * KOSTEN: erst die Kreaturen opfern, dann die HP. `false` = Opferwahl abgebrochen (nichts bezahlt).
 * Eine Stelle für `paySummonCost` (vor dem Reaktionsfenster) und den Fallback in `beforeSummon`.
 */
async function zahleKosten(ctx, allFullDrop, req = null) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  // Styx 28.9.: geliehene Helden der Gegenspalte — physische Seite des
  // Zielhelden (fehlt → pi). Opfer zahlt `pi`, die HP der Zielheld.
  const heroOwner = (isSeat(gs, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;
  const base = makeSacrificeSpec(engine, pi, heroIdx, heroOwner);
  const slotIdx = (req || gs.players[pi]?._requestedBouncePlaceSlot)?.slotIdx ?? null;
  const spec = allFullDrop
    ? {
        ...fullDropSpec(engine, pi, heroIdx, heroOwner, base, slotIdx),
        description: `${base.description} The Creature(s) in the targeted Support Zone must be among them.`,
      }
    : base;

  // Engine-Tor (1.12.2026, Ruling „unaffected by your other cards" gilt auch für Kosten): an einem übernommenen Helden, den die Kontrolle gegen die
  // Karten seines Kontrolleurs schützt (Golden Apple & Co.), ist die HP-Halbierung nicht zahlbar — die Beschwörung unterbleibt, nichts wird geopfert.
  if (hpKostenGesperrt(engine, pi, heroIdx, heroOwner)) {
    engine.log('foresta_hp_cost_blocked', { player: gs.players[pi]?.username, hero: gs.players[heroOwner]?.heroes?.[heroIdx]?.name || null });
    return false;
  }
  const ok = await engine.resolveSacrificeCost(ctx, spec);
  if (!ok) return false;

  await zahleHpKosten(engine, pi, heroIdx, heroOwner);
  return true;
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  creatureEffect: true,

  // Handkarten-Gate der Engine (getSummonBlocked) und Fremdbeschwörungen
  // (engine.isCreatureSummonable) fragen hier nach. Die HP-Halbierung ist
  // BEWUSST kein Teil dieser Prüfung: sie ist zahlbar, solange der Held
  // lebt (ein toter Held kann ohnehin nicht beschwören) — außer am
  // geschützten übernommenen Helden (`canPlayWithHero` unten).
  canSummon(ctx) {
    const engine = ctx._engine;
    return engine.canSatisfySacrifice(ctx.cardOwner, makeSacrificeSpec(engine, ctx.cardOwner));
  },

  // Engine-Tor (1.12.2026): an einem geschützten übernommenen Helden (Golden Apple & Co.) ist die HP-Halbierung nicht zahlbar — dort keine Beschwörung.
  // Brettseite des Helden: `gs._wirkerSeite` (geliehener Held der Gegenspalte, `engine._mitWirker`), sonst die eigene.
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    const w = gs?._wirkerSeite;
    const heroOwner = (w && w.pi === pi && w.heroIdx === heroIdx && w.heroOwner != null) ? w.heroOwner : pi;
    return !hpKostenGesperrt(engine, pi, heroIdx, heroOwner);
  },

  // Volle Zonen: die beiden Opfer machen ja gerade Platz.
  // Styx 28.9.: geliehene Helden der Gegenspalte — nur eigene Plaetze
  // (gefragt wird nur fuer Helden der eigenen Spalte).
  requiresActiveCaster: true,   // geopfert und BESCHWOREN, nicht platziert: der Hero muss handeln können (Frozen, Stunned, Bound, besiegt sperren)
  canBypassFreeZoneRequirement: (gs, pi, heroIdx, cardData, engine) =>
    occupiedDropSlots(gs, pi, engine).some(sl => sl.heroIdx === heroIdx && (sl.owner ?? pi) === pi),

  getBouncePlacementTargets: (gs, pi, engine) => occupiedDropSlots(gs, pi, engine),

  // Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische Seite.
  canPlaceOnOccupiedSlot: (gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) =>
    occupiedDropSlots(gs, pi, engine)
      .some(sl => sl.heroIdx === heroIdx && sl.slotIdx === slotIdx && (sl.owner ?? pi) === heroOwner),

  /**
   * Beide Kostenteile bezahlen: erst die Kreaturen, dann die HP.
   * Bricht der Spieler die Opferwahl ab, ist die Beschwörung vom Tisch
   * und es wurde nichts bezahlt.
   */
  // ★ W4b (Al, Welle 4): die Opfer und der HP-Preis sind KOSTEN der Beschwörung und werden VOR dem Reaktionsfenster
  // bezahlt (`paySummonCost`, Engine `_payCreatureSummonCost`); wird die Beschwörung danach komplett negiert (Off Duty …),
  // bleiben sie bezahlt. `beforeSummon` platziert danach nur noch (`ctx._summonKosten`); ohne `paySummonCost`
  // (Effekt-Beschwörungen u. ä.) zahlt es wie früher selbst.
  async paySummonCost(ctx) {
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    const allFullDrop = !!ps?._requestedBouncePlaceSlot;   // bleibt gesetzt: `beforeSummon` liest es aus den Kosten-Daten
    const req = ps?._requestedBouncePlaceSlot || null;
    return (await zahleKosten(ctx, allFullDrop, req)) ? { allFullDrop, req } : false;
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    // Styx 28.9.: geliehene Helden der Gegenspalte — physische Seite des
    // Zielhelden (fehlt → pi). Opfer zahlt `pi`, die HP der Zielheld.
    const heroOwner = (isSeat(gs, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;

    // Wurf auf einen belegten Platz → mind. ein Opfer muss von diesem
    // Helden kommen, sonst wird dort kein Platz frei.
    const pre = ctx._summonKosten;   // W4b: Kosten schon vor dem Reaktionsfenster bezahlt
    const allFullDrop = pre ? !!pre.allFullDrop : !!ps?._requestedBouncePlaceSlot;
    const reqSlot = (pre ? pre.req : ps?._requestedBouncePlaceSlot) || null;   // W19a: die gewaehlte Zielzone
    if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;

    if (!pre && !(await zahleKosten(ctx, allFullDrop, reqSlot))) return false;

    if (allFullDrop) {
      const supZones = gs.players[heroOwner]?.supportZones?.[heroIdx] || [];
      // W19a: die gewaehlte Zielzone ist durch die Pflicht-Opfer leer - dort landet die Karte (sonst der erste freie Platz).
      const freedSlot = (reqSlot && (supZones[reqSlot.slotIdx] || []).length === 0)
        ? reqSlot.slotIdx : kreaturPlaetze(supZones).find(z => (supZones[z] || []).length === 0);
      if (freedSlot == null) return false;
      await engine.actionPlaceCreature(CARD_NAME, pi, heroIdx, freedSlot, {
        source: 'external', sourceName: CARD_NAME, fireHooks: true,
        ...(heroOwner !== pi ? { heldSeite: heroOwner } : {}),
      });
      ps._placementConsumedByCard = CARD_NAME;
    }

    return true;
  },

  /**
   * Der Aktiv-Effekt: ein Ziel wählen, 500 Schaden. Frei (kein
   * Aktionsplatz), Main Phase, einmal je Zug — alles Standardverhalten
   * von `creatureEffect`.
   */
  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const inst = ctx.card;

    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'creature',
      // `baseDamage` ist bei Schadens-Pickern Pflicht (Great Wall of
      // Deri lässt nur getaggte Schadenswahlen auf geschützte
      // Kreaturen zu) und speist zugleich den Lernkanal.
      baseDamage: EFFECT_DAMAGE,
      title: CARD_NAME,
      description: `Choose a target and deal ${EFFECT_DAMAGE} damage to it.`,
      confirmLabel: '🦖 Bite!',
      confirmClass: 'btn-danger',
      cancellable: true,
    });
    // Abbruch: `false` lässt die Einmal-pro-Zug-Sperre ungestempelt.
    if (!target) return false;

    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;

    engine._broadcastEvent('play_zone_animation', {
      type: BISS_ANIM,
      owner: target.owner, heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
      damage: EFFECT_DAMAGE,
    });
    // Warten, bis die Kiefer zuschnappen — der Schaden soll auf dem
    // Biss liegen, nicht davor.
    await engine._delay(BISS_EINSCHLAG_MS);

    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (hero && hero.hp > 0) await ctx.dealDamage(hero, EFFECT_DAMAGE, 'creature');
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(
        { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx },
        target.cardInstance, EFFECT_DAMAGE, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }

    engine.sync();
    return true;
  },
};
