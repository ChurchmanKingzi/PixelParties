// ═══════════════════════════════════════════
//  HERO: "Calamitusk, the Chaorc War Chief"
//  HP 450 / ATK 90.  Starting abilities: Cannibalism, Leadership.
//  Archetype: Chaorcs  (Banned)
//
//  Hero Effect (free — costs no Action, hence "additional"; once per
//  turn):
//    Sacrifice a Creature you control that was NOT summoned this turn
//    → summon a "Chaorc" Creature with a DIFFERENT NAME from your hand
//    or deck into Calamitusk's column. That Creature has its level
//    reduced by 1.
//
//  Crucially, Calamitusk must himself be CAPABLE of summoning the
//  replacement at the reduced level — we gate every candidate on
//  `heroMeetsLevelReq` against a level-(N-1) copy of the card (plus the
//  Creature's own `canSummon`). A Chaorc he couldn't otherwise afford
//  becomes summonable once the -1 brings it within his school level.
//
//  Built on the Garius template:
//   • Sacrifice is paid through `engine.resolveSacrificeCost` (so the
//     engine's per-turn sacrifice tally + `_sacrificedTurn` stamp fire,
//     keeping every Chaorc payoff — Pyre's free-summon gate, Ruin
//     Mourner's level drop, Corpse Cannibal's resummon — consistent
//     with sacrifices from any other source).
//   • The replacement gallery + summon run in `onResolved`, AFTER the
//     tribute has left the board (so a tribute in Calamitusk's own
//     column frees the slot the replacement lands in).
//   • The shared Chaorc filter applies, so Chaorc Cannon Fodder may be
//     tributed even the turn it was summoned.
// ═══════════════════════════════════════════

const {
  chaorcSacrificeFilter, chaorcFreshSacCandidates,
  isChaorcCreature, firstFreeSupportSlot,
} = require('./_chaorcs-shared');

const { heroAgiert, heroActionLocked } = require('./_summon-eligibility');

const CARD_NAME = 'Calamitusk, the Chaorc War Chief';

/** Can Calamitusk (at `calaHi`) summon `name` with its level reduced by
 *  1? Gates school/level on a -1 copy, plus the Creature's own
 *  `canSummon`. */
// Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden —
// `feld` = Spalte, in der Calamitusk steht (Level/Schule dort pruefen).
function canSummonReduced(engine, feld, calaHi, name, ausDeck = false) {
  if (!isChaorcCreature(name, engine)) return false;
  const cd = engine._getCardDB()[name];
  if (!cd) return false;
  if (!heroAgiert(engine.gs.players[feld]?.heroes?.[calaHi])) return false;   // „summon … with this Hero" braucht einen handlungsfähigen Hero (nicht Frozen, Stunned, Webbed, Bound)
  const reduced = { ...cd, level: Math.max(0, (cd.level || 0) - 1) };   // stufe-ok: Kreatur (Chaorc), Senkung um 1 auf der Rohstufe
  if (heroActionLocked(engine, engine.kontrolleurVonHeld(feld, calaHi), calaHi, feld)) return false;   // „as an additional Action": Aktionssperren, Duigno, Mission ohne Ladung
  const ktrl = engine.kontrolleurVonHeld(feld, calaHi);
  if (engine.gs.players[ktrl]?.summonLocked || engine.getSummonBlockedFor(ktrl, name)) return false;   // „cannot summon Creatures": sonst verpufft das Opfer
  if (!engine.heroMeetsLevelReq(feld, calaHi, reduced, ausDeck ? { pileSide: 'deck' } : {})) return false;
  if (!engine.isCreatureSummonable(name, feld, calaHi, { _bypassBeforeSummon: true })) return false;
  return true;
}

/** Distinct summonable Chaorc replacements (name != excludeName) from
 *  hand + deck: ein Eintrag je Name UND Quelle („Mehrere Quellen = ein Picker", CARD_API). */
function replacements(engine, pi, calaHi, excludeName, feld = pi) {
  const ps = engine.gs.players[pi];
  const byName = new Map();   // `Name|Quelle` → Eintrag
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Hand + Vorrat.
  for (const cn of engine.handUndVorratListe(pi)) {
    if (cn === excludeName || byName.has(`${cn}|hand`)) continue;
    if (canSummonReduced(engine, feld, calaHi, cn)) byName.set(`${cn}|hand`, { name: cn, source: 'hand' });
  }
  // Z6 (A06-09): Stapel-Sperre (Knight of Kings [B]) - aus einem gesperrten Deck gibt es keine Ersatzkreatur.
  const deckFrei = engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi });
  for (const cn of (deckFrei ? (ps?.mainDeck || []) : [])) {
    if (cn === excludeName || byName.has(`${cn}|deck`)) continue;
    if (canSummonReduced(engine, feld, calaHi, cn, true)) byName.set(`${cn}|deck`, { name: cn, source: 'deck' });
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name) || b.source.localeCompare(a.source));
}

/** Sacrificing this tribute must (a) have ≥1 valid replacement and (b)
 *  leave Calamitusk a free Support slot — either one is free already,
 *  or the tribute sits in his column and frees one. */
/**
 * Das Opfer selbst zählt schon mit (Spielgestalter 23.12.2026): Chaorc Ruin Mourner (Level in der Hand − Opfer dieses Zuges) ist bei der Frage „gibt es nach dem Opfer
 * etwas zu beschwören?" ein Level niedriger. Der Zähler steht nur für die Dauer der Prüfung um 1 höher.
 */
function replacementsNachOpfer(engine, pi, ...rest) {
  const ps = engine.gs.players[pi];
  const vorher = ps._creaturesSacrificedThisTurn;
  ps._creaturesSacrificedThisTurn = (vorher || 0) + 1;
  try { return replacements(engine, pi, ...rest); }
  finally { if (vorher === undefined) delete ps._creaturesSacrificedThisTurn; else ps._creaturesSacrificedThisTurn = vorher; }
}

function tributeViable(engine, pi, calaHi, c, feld = pi) {
  if (replacementsNachOpfer(engine, pi, calaHi, c.cardName, feld).length === 0) return false;
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden — ein
  // Tribut macht nur dann Platz, wenn er in Calamitusks Spalte steht.
  return firstFreeSupportSlot(engine, feld, calaHi) >= 0
    || (c.inst.heroIdx === calaHi && engine.physicalSide(c.inst) === feld)
    // W63a (Al): oder, mit Alice-Teilung, die Zone einer GLEICHNAMIGEN Creature fuer eine der Ersatzkreaturen
    || replacementsNachOpfer(engine, pi, calaHi, c.cardName, feld).some(o => firstFreeSupportSlot(engine, feld, calaHi, o.name, pi) >= 0);
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const calaHi = ctx.cardHeroIdx;
    const feld = ctx.cardHeroOwner ?? pi;   // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
    return chaorcFreshSacCandidates(engine, pi, null)
      .some(c => tributeViable(engine, pi, calaHi, c, feld));
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const calaHi = ctx.cardHeroIdx;
    const feld = ctx.cardHeroOwner ?? pi;   // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
    const base = chaorcSacrificeFilter(engine);

    const paid = await engine.resolveSacrificeCost(ctx, {
      minCount: 1,
      maxCount: 1,
      title: `${CARD_NAME} — Cannibalize`,
      description: 'Sacrifice 1 of your Creatures (not summoned this turn) to summon a different-named Chaorc Creature with its level reduced by 1.',
      confirmLabel: '🗡️ Sacrifice!',
      confirmClass: 'btn-danger',
      cancellable: true,
      filter: (c) => base(c) && tributeViable(engine, pi, calaHi, c, feld),

      onResolved: async (_ctx, picked) => {
        const sacName = picked?.[0]?.cardName;
        // The tribute is gone — recompute the (now-free) slot in
        // Calamitusk's column.
        // W63a: nur Ersatzkreaturen mit Zone (frei oder — Alice-Teilung — geteilt)
        const opts = replacements(engine, pi, calaHi, sacName, feld)
          .filter(o => firstFreeSupportSlot(engine, feld, calaHi, o.name, pi) >= 0);
        if (opts.length === 0) { engine.sync(); return; }

        let chosen = opts[0];
        if (opts.length > 1) {
          const res = await engine.promptGeneric(pi, {
            type: 'cardGallery',
            cards: opts.map(o => ({ name: o.name, source: o.source })),
            title: CARD_NAME,
            description: `Summon which Chaorc Creature (other than ${sacName})? Its level is reduced by 1.`,
            confirmLabel: '⚔️ Summon!',
            cancellable: false,
          });
          chosen = opts.find(o => o.name === res?.cardName && o.source === res.source) || opts.find(o => o.name === res?.cardName) || opts[0];
        }

        const slot = await engine.beschwoerPlatzWaehlen(pi, chosen.name, { seite: feld, heroIdx: calaHi, nurBasis: true, namedHeroesOnly: true }, CARD_NAME);
        if (slot < 0) { engine.sync(); return; }
        const pile = chosen.source === 'deck' ? ps.mainDeck : null;
        const calaQuelle = chosen.source === 'deck' ? null : engine._rxQuelleFuer(ps, chosen.name);   // Hand oder Crestinas Vorrat
        if (chosen.source === 'deck' ? pile.indexOf(chosen.name) < 0 : !calaQuelle) { engine.sync(); return; }
        // Z6 (A06-09): Stapel-Schicht statt Splice - Deck ueber die Deck-Bausteine (`deckEntnahme`: Stapel-Sperre, `deckHookExtras`),
        // Hand wie bisher.
        let _deckAb = null;
        if (chosen.source === 'deck') {
          _deckAb = await engine.deckEntnahme(pi, chosen.name, { source: CARD_NAME });
          if (!_deckAb) { engine.sync(); return; }
          engine.shuffleDeck(pi);
        } else {
          engine.rxNimm(ps, calaQuelle);
        }

        // Diese Beschwoerung wurde mit einem Opfer bezahlt (Als Ruling
        // 8.8.) — `hookExtras._tributePaid` meldet das an Trigger wie
        // Rubin, the Dragoneer Champion. Der Stempel aus
        // `_runBeforeSummon` greift hier nicht: das Opfer lief in
        // DIESEM Effekt, nicht in den Kosten der beschworenen Karte.
        const summon = await engine.summonCreatureWithHooks(
          chosen.name, feld, calaHi, slot,   // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
          { source: CARD_NAME, alsZusatzaktion: true, fromHand: chosen.source !== 'deck', ...(feld !== pi ? { controller: pi } : {}), hookExtras: chosen.source === 'deck' ? engine.deckHookExtras({ _tributePaid: true }) : { _tributePaid: true } },
        );
        if (!summon?.inst) {
          // Placement fizzled — refund the fetched card.
          if (_deckAb) engine.deckRueckgabe(_deckAb); else engine.handkarteZurueck(pi, chosen.name, calaQuelle);   // Hand bzw. Crestinas Vorrat
          engine.sync();
          return;
        }

        // "that Creature has its level reduced by 1." Silent — the -1 is
        // part of the summon, not a standalone level-down to flag with a
        // floating indicator above the new Creature.
        await engine.actionChangeLevel(summon.inst, -1, { silent: true });

        engine.log('calamitusk_summon', {
          player: ps.username, sacrificed: sacName,
          summoned: chosen.name, from: chosen.source,
        });
        engine.sync();
      },
    });

    return !!paid;
  },
};
