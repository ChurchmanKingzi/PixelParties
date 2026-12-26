// ═══════════════════════════════════════════
//  CARD EFFECT: "Psychic Scout"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  „You may once per turn summon a level 0 Creature from your hand as an
//   additional Action with the corresponding Hero. While you control this
//   Creature, any damage your level 0 Creatures take is reduced by 50."
//
//  1) AKTIVER Kreatureneffekt (HOPT, `creatureEffect`): Der Spieler
//     klickt den Scout, waehlt eine Level-0-Kreatur aus der Hand und
//     beschwoert sie in eine freie Support Zone des ENTSPRECHENDEN Helden
//     (der Held, in dessen Spalte der Scout steht). Vorher war das ein
//     passiver Zusatzaktions-Grant (`grantAdditionalAction`) — der bot
//     keine Aktivierung an (Bugfix).
//     „As an additional Action": Kreatureneffekte kosten ohnehin keine
//     Aktion, die Beschwoerung laeuft deshalb direkt ueber
//     `summonCreatureWithHooks` (Vorbild: Elven Druid / SnowItAll). Der
//     Held muss die Kreatur regulaer beschwoeren koennen (lebend, nicht
//     eingefroren/betaeubt, Summoning-Magic-Stufe, keine Beschwoerungs-
//     Sperre, karteneigene Schranken).
//
//  2) SCHADENSMINDERUNG (passiv, 50): `beforeCreatureDamageBatch` — jeder
//     Schaden, den EIGENE Level-0-Kreaturen (aktuelles Level,
//     Kontrolle statt Seite) nehmen, sinkt um 50 (Boden 0). Unreduzierbarer
//     Schaden (`cannotBeReduced`) geht durch. Der Scout selbst (Lv1) ist
//     nicht erfasst.
// ═══════════════════════════════════════════

const { isSummonablePileCreature, kreaturZonenZahl, hasNumericCreatureLevel } = require('./_hooks');

const CARD_NAME        = 'Psychic Scout';
const DAMAGE_REDUCTION = 50;

/** Kann `heroIdx` (Brettseite `feld`) jetzt regulaer beschwoeren? */
function heroCanHost(engine, pi, heroIdx, cd, name, feld = pi, handIdx = null) {
  const ps = engine.gs.players[pi];
  const hero = engine.gs.players[feld]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (!require('./_summon-eligibility').heroAgiert(hero, engine, pi)) return false;   // W20c (Al 20.10.): nur der aktuelle Kontrolleur beschwoert mit dem Helden   // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (nicht Frozen/Stunned/Webbed/Bound/Negated) — `heroAgiert`.
  if (ps?.summonLocked || engine.handEinsatzGesperrt(pi, name)) return false;   // auch die Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
  if (require('./_summon-eligibility').heroActionLocked(engine, pi, heroIdx, feld)) return false;   // „as an additional Action": Aktionssperren, Duigno, Mission ohne Ladung
  try { if (engine.getSummonBlocked(pi).includes(name)) return false; } catch { /* defekte Sperre sprengt die Karte nicht */ }
  if (!(feld === pi
    ? engine.heroMeetsLevelReq(pi, heroIdx, cd)
    : engine.heroMeetsLevelReq(feld, heroIdx, cd, { levelSourcePi: pi }))) return false;
  if (!engine.isCreatureSummonable(name, pi, heroIdx)) return false;
  return true;
}

/** ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): dieselbe Wahl fuer die Vorratsplaetze (`creationEligibleIndices`). */
function summonableVorratIndices(engine, pi, heroIdx, feld) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const out = [];
  if (!ps || !engine.isCreationZoneUsable(pi)) return out;
  (ps.creationZone || []).forEach((cn, i) => {
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd, cn)) return;
    if (engine.effectiveCardLevel(cd, pi, {}) !== 0) return;
    if (!heroCanHost(engine, pi, heroIdx, cd, cn, feld, null)) return;
    if (freeSlots(engine, feld, heroIdx, cn, pi).length === 0) return;
    out.push(i);
  });
  return out;
}

/** Handindizes der Level-0-Kreaturen, die der Held beschwoeren darf. */
function summonableHandIndices(engine, pi, heroIdx, feld) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const out = [];
  for (let i = 0; i < (ps?.hand || []).length; i++) {
    const cn = ps.hand[i];
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd, cn)) continue;
    if (engine.effectiveCardLevel(cd, pi, { handIdx: i }) !== 0) continue;   // „level 0"
    if (!heroCanHost(engine, pi, heroIdx, cd, cn, feld, i)) continue;
    if (freeSlots(engine, feld, heroIdx, cn, pi).length === 0) continue;   // W63a: Zone je Karte (frei oder — Alice — geteilt)
    out.push(i);
  }
  return out;
}

/**
 * Freie Support Zones des entsprechenden Helden.
 * ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit `name` (und dem Beschwoerer `pi`)
 * zaehlt — bei Alice-Teilung — auch die Zone einer GLEICHNAMIGEN Creature, geteilte zuerst (`engine.beschwoerZonenFuer`).
 */
function freeSlots(engine, feld, heroIdx, name = null, pi = feld) {
  if (name) {
    return engine.beschwoerZonenFuer(pi, name, { seite: feld, heroIdx, nurBasis: true, namedHeroesOnly: true })
      .map(z => ({ owner: feld, heroIdx, slotIdx: z.slotIdx, ...(z.shared ? { shared: true, stackDepth: z.stackDepth, label: z.label } : {}) }));
  }
  const zones = engine.gs.players[feld]?.supportZones?.[heroIdx] || [];
  const out = [];
  for (let z = 0; z < kreaturZonenZahl(zones); z++) if ((zones[z] || []).length === 0) out.push({ owner: feld, heroIdx, slotIdx: z });
  return out;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const feld = ctx.cardHeroOwner ?? ctx.cardOwner;   // Spalte der Kreatur
    const heroIdx = ctx.cardHeroIdx;
    return summonableHandIndices(engine, ctx.cardOwner, heroIdx, feld).length > 0 || summonableVorratIndices(engine, ctx.cardOwner, heroIdx, feld).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const feld = ctx.cardHeroOwner ?? pi;
    const heroIdx = ctx.cardHeroIdx;
    if (!ps?.hand) return false;

    // Aufdeck-Banner erst bei Bestaetigung zeigen (wie SnowItAll): ein
    // Abbruch kostet nichts (kein Banner, kein HOPT).
    const savedReveal = engine.gs._pendingCardReveal;
    delete engine.gs._pendingCardReveal;
    const savedPlayLog = engine.gs._pendingPlayLog;
    delete engine.gs._pendingPlayLog;
    const automat = engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode;

    let chosenName = null;
    let chosenIdx = -1;   // Handplatz der gewählten Kopie (gleichnamige können verschiedene Stufen haben)
    let chosenVorrat = false;   // 12.11.: die gewaehlte Karte liegt in Crestinas Vorrat
    let dest = null;
    let rueck = 0;
    while (!dest) {
      const eligible = summonableHandIndices(engine, pi, heroIdx, feld);
      const eligibleVorrat = summonableVorratIndices(engine, pi, heroIdx, feld);
      if (eligible.length + eligibleVorrat.length === 0) return false;
      const einzige = eligible.length + eligibleVorrat.length === 1;
      let idx;
      if (einzige) { chosenVorrat = eligible.length === 0; idx = chosenVorrat ? eligibleVorrat[0] : eligible[0]; }
      else {
        const picked = await engine.promptGeneric(pi, {
          type: 'pickHandCard',
          title: CARD_NAME,
          description: 'Click a Level 0 Creature in your hand to summon with the corresponding Hero.',
          eligibleIndices: eligible,
          creationEligibleIndices: eligibleVorrat,
          confirmLabel: '🔮 Summon!',
          cancellable: true,
        });
        if (!picked || picked.cancelled || picked.handIndex == null) return false;
        chosenVorrat = !!picked.fromCreation;
        if (!(chosenVorrat ? eligibleVorrat : eligible).includes(picked.handIndex)) return false;
        idx = picked.handIndex;
      }
      chosenName = chosenVorrat ? ps.creationZone[idx] : ps.hand[idx];
      chosenIdx = idx;
      if (!chosenName) return false;

      const slots = freeSlots(engine, feld, heroIdx, chosenName, pi);   // W63a: Zonen der gewaehlten Karte (geteilte zuerst)
      if (slots.length === 0) return false;
      if (slots.length === 1) { dest = slots[0]; break; }
      const pick = await ctx.promptZonePick(slots, {
        title: CARD_NAME,
        description: einzige ? `Place ${chosenName} into a free Support Zone.` : `Place ${chosenName} into a free Support Zone. Cancel to pick a different Creature.`,
        cancellable: true,
      });
      const treffer = pick && !pick.cancelled
        ? slots.find(s => s.heroIdx === pick.heroIdx && s.slotIdx === pick.slotIdx) : null;
      if (!treffer) {
        rueck++;
        if (automat || rueck > 20) { dest = slots[0]; break; }   // Automat / Notbremse: erste freie Zone
        if (einzige) return false;                                  // kein „zurueck": ganz abbrechen
        chosenName = null;
        continue;
      }
      dest = treffer;
    }

    // ★ W65a: die Beschwoerungskosten der gewaehlten Kreatur (Opfer-/Tribut-Wahl, abbrechbar) kommen VOR dem Auftritt — solange der Spieler sie
    // abbrechen kann, sieht der Gegner nichts (kein Banner, keine Zeile); HOPT bleibt bei einem Abbruch frei. Erst danach der Auftritt, dann die Landung.
    if (savedReveal) engine.gs._pendingCardReveal = savedReveal;
    if (savedPlayLog) engine.gs._pendingPlayLog = savedPlayLog;

    const vorratIdx = chosenVorrat ? (ps.creationZone || []).indexOf(chosenName) : -1;
    const handIdx = chosenVorrat ? vorratIdx : ps.hand[chosenIdx] === chosenName ? chosenIdx : ps.hand.indexOf(chosenName);
    if (handIdx < 0) return false;
    const scoutQuelle = chosenVorrat ? { liste: ps.creationZone, ausVorrat: true, idx: vorratIdx } : null;
    if (scoutQuelle) engine.rxNimm(ps, scoutQuelle); else engine.takeFromPileSync(ps, 'hand', handIdx);
    const kernOpts = {
      source: CARD_NAME, alsZusatzaktion: true, fromHand: true,
      ...(feld !== pi ? { controller: pi } : {}),   // Kontrolle statt Seite (Styx 28.9.)
    };
    if (!(await engine._beschwoerungKostenVorAuftritt(chosenName, dest.owner, dest.heroIdx, dest.slotIdx, kernOpts))) {
      delete engine.gs._pendingCardReveal; delete engine.gs._pendingPlayLog;
      if (scoutQuelle) engine.handkarteZurueck(pi, chosenName, scoutQuelle); else engine.returnToPile(ps, 'hand', chosenName, handIdx);   // Kosten abgebrochen / Sperre: Karte zurueck
      engine.sync();
      return false;
    }
    kernOpts._sperrenGeprueft = true; kernOpts._kostenGezahlt = true;
    engine._firePendingCardReveal();
    const res = await engine.summonCreatureWithHooks(chosenName, dest.owner, dest.heroIdx, dest.slotIdx, kernOpts);
    if (!res?.inst) {
      if (scoutQuelle) engine.handkarteZurueck(pi, chosenName, scoutQuelle); else engine.returnToPile(ps, 'hand', chosenName, handIdx);   // Beschwoerung abgelehnt: Karte zurueck
      return false;
    }
    engine.log('psychic_scout_summon', { player: ps.username, summoned: chosenName, heroIdx: dest.heroIdx, slotIdx: dest.slotIdx });
    engine.sync();
    return true;
  },

  hooks: {
    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const entries = ctx.entries;
      if (!entries || entries.length === 0) return;
      for (const e of entries) {
        if (e.cancelled) continue;
        if (e.cannotBeReduced) continue;
        const entryOwner = e.inst?.controller ?? e.inst?.owner;   // „your level 0 Creatures" (Kontrolle)
        if (entryOwner !== pi) continue;
        if (ctx._engine.kreaturGegnerEffektImmun(e.inst, ctx.card, { sourceOwner: pi })) continue;   // „unaffected by your other cards and effects" (Blackport Soldier #55)
        // „your level 0 Creatures" = AKTUELLES Level (nur Diamond sagt „original level"); ohne Level (Artifact Creatures, Tokens) nicht Level 0.
        if (!hasNumericCreatureLevel(engine.getEffectiveCardData(e.inst) || engine._getCardDB()[e.inst.name]) || engine.kreaturLevelJetzt(e.inst) !== 0) continue;
        e.modifyAmount(-DAMAGE_REDUCTION);   // flat (Punkt vor Strich), UNGEKÜRZT: die Projektion klemmt am Ende bei 0 — ein Pfeil-Bonus (kommt nach der Hook-Runde) darf die Senkung nicht umgehen (Al 28.10.)
      }
    },
  },
};
