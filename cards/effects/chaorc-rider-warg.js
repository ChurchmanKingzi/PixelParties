// COST-DISCARD-CHANNEL: n/a — der Abwurf ist KEINE Wahl — die Karte kommt als Reaktion aufs Brett (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Chaorc Rider Warg"
//  Creature (Summoning Magic Lv2, 50 HP, subtype Reaction)
//
//  "Immediately summon this Creature from your hand as an additional
//   Action when a Creature you control is defeated by an opponent's
//   card or effect. That Creature is treated as having been sacrificed.
//   When this Creature is removed from the board in any way, you may
//   discard 1 card to have it treated as having been sacrificed."
//
//  There is no built-in reaction-Creature auto-summon, so this is wired
//  hand-trap style:
//
//   • Part A (hand): `onCreatureDeath` — when one of YOUR Creatures is
//     defeated by the OPPONENT (death source owned by the opponent),
//     you may summon Rider Warg from hand as an additional Action. If
//     you do, the defeated Creature is fed back through the sacrifice
//     window via `treatAsSacrificed`, so every Chaorc payoff fires.
//
//   • Part B (support): `onCardLeaveZone` (self, from support) covers
//     "removed from the board in any way" — death, bounce, delete,
//     etc. You may discard 1 card to treat Rider Warg itself as
//     sacrificed. `treatAsSacrificed` only fires `onCreatureSacrificed`
//     (never re-fires death/leave), so there's no loop.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const { treatAsSacrificed } = require('./_chaorcs-shared');

const { canHeroSummon } = require('./_summon-eligibility');
const { canShareInto, geteiltZuerst } = require('./_alice-shared');

const CARD_NAME = 'Chaorc Rider Warg';

/**
 * Support-Zone slots under Heroes that can legally SUMMON Rider Warg
 * right now. Rider Warg is summoned like a standard summon from hand, so
 * `_canHeroActivateSurprise` applies the full gate: a living, non-
 * Frozen/Stunned Hero that meets Rider Warg's level/school requirement
 * (Summoning Magic Lv2) and has a free Support Zone.
 */
function summonableZones(engine, pi) {
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // — auch uebernommene der Gegenspalte (Zone traegt dann `owner`).
  for (const { physOwner, heroIdx: hi } of engine.heroesControlledBy(pi)) {
    if (physOwner === pi) {
      if (!engine._canHeroActivateSurprise(pi, hi, CARD_NAME)) continue;
      // Z6 (A06-34): "as an additional Action" - Beschwoerungs- und Aktionssperre gelten auch fuer die eigene Spalte.
      if (!canHeroSummon(engine, pi, hi, engine._getCardDB()[CARD_NAME], { alsAktion: true, physOwner })) continue;
    } else {
      // Das Surprise-Gate kennt nur die eigene Spalte — fuer den
      // uebernommenen Helden die geteilte Beschwoerungspruefung.
      const cd = engine._getCardDB()[CARD_NAME];
      if (!canHeroSummon(engine, pi, hi, cd, { alsAktion: true, physOwner })) continue;
    }
    const sz = engine.gs.players[physOwner]?.supportZones?.[hi] || [];
    for (let zi = 0; zi < kreaturZonenZahl(sz); zi++) {
      if ((sz[zi] || []).length === 0) {
        out.push({ ...(physOwner !== pi ? { owner: physOwner } : {}), heroIdx: hi, slotIdx: zi });
      } else if (canShareInto(engine, pi, hi, zi, CARD_NAME, physOwner)) {
        // ★ Al 18.12.2026 (Alice-Teilung bei Effekt-Beschwörungen): die Zone eines gleichnamigen Rider Wargs ist ein Landeplatz (W63a, geteilte zuerst).
        out.push({ ...(physOwner !== pi ? { owner: physOwner } : {}), heroIdx: hi, slotIdx: zi, shared: true });
      }
    }
  }
  return geteiltZuerst(out);
}

module.exports = {
  todEffektBeimAbgang: true,   // Jungle Wall / Salt Ray sperren den Abgangs-Effekt, wenn sie besiegt wird (Entscheidung 206)
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // Kern-Trigger "defeated by opponent" ist IMMER plan-los; der Discard-1-Confirm kauft den Sacrificed-Status — im Opferdeck durchweg positiv (Cute-Bird-Muster mit Kosten).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    // Kontrolle statt Seite (Styx 28.9.): Zonenwahl mit `owner` beantworten.
    if (promptData?.type === 'zonePick' && promptData.title === CARD_NAME) {
      const z = (promptData.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    return undefined;
  },

  hooks: {
    // ── Part A: react to an ally Creature defeated by the opponent. ──
    onCreatureDeath: async (ctx) => {
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat (11.11.)
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardController ?? ctx.cardOwner;
      const death = ctx.creature;
      if (!death) return;

      // The defeated Creature must be one YOU control...
      if ((death.controller ?? death.owner) !== pi) return;
      // ...and defeated by the OPPONENT's card or effect (not your own
      // sacrifice / self-destruct).
      const srcOwner = ctx.source?.controller ?? ctx.source?.owner;
      if (srcOwner == null || srcOwner === pi) return;
      if (death._alsGeopfertVon != null) return;   // schon als Opfer gewertet (anderer Rider Warg): nicht mehr „defeated by an opponent" (Spielgestalter 23.12.2026)

      const totInst = death.instId ? engine.cardInstances.find(c => c.id === death.instId) : null;
      if (totInst?.counters?._sacrificedTurn === gs.turn) return;   // zählt schon als geopfert

      const ps = gs.players[pi];
      if (!ps || !engine._rxQuelleFuer(ps, CARD_NAME)) return;   // Hand oder Crestinas Vorrat
      // Homecoming & Co. holten den besiegten Rider Warg selbst auf die Hand: DIESES Verlassen löst ihn nicht gleich wieder aus (Spielgestalter 24.12.2026) — eine zweite Kopie schon.
      if (death.name === CARD_NAME && death.ziel === 'hand' && (death.originalOwner ?? death.owner) === pi
          && [...(ps.hand || []), ...(ps.creationZone || [])].filter(n => n === CARD_NAME).length < 2) return;
      let zones = summonableZones(engine, pi);
      if (zones.length === 0) return;

      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `${death.name} was defeated! Summon ${CARD_NAME} from your hand as an additional Action? (The defeated Creature is treated as having been sacrificed.)`,
        showCard: CARD_NAME,
        gerrymanderEligible: false,   // OB er die Handkarte spielt, entscheidet nur ihr Besitzer (Entscheidung 171)
        confirmLabel: '🐺 Summon!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!confirmed) return;

      // Re-validate post-prompt.
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
      zones = summonableZones(engine, pi);
      if (zones.length === 0) return;

      let dest = zones[0];
      if (zones.length > 1) {
        const pick = await engine.promptGeneric(pi, {
          type: 'zonePick',
          title: CARD_NAME,
          description: `Summon ${CARD_NAME} into which Support Zone?`,
          zones,
          cancellable: true,
        });
        if (!pick || pick.cancelled) return;
        // Antwort ohne `owner` = eigene Seite; sonst die einzige passende.
        dest = zones.find(z => (z.owner ?? pi) === (pick.owner ?? pi)
            && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx)
          || zones.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx);
        if (!dest) return;
      }
      const seite = dest.owner ?? pi;   // Kontrolle statt Seite (Styx 28.9.)

      const q = engine._rxQuelleFuer(ps, CARD_NAME);
      if (!q) return;
      const handIdx = q.idx;
      engine.rxNimm(ps, q);
      // Flug Hand → Zone (auch in die Gegenspalte, Styx 28.9.) und das Abwarten des
      // Flugs vor Hooks/Fenstern erledigt `summonCreatureWithHooks` zentral ueber
      // `fromHandIdx` + `controller` — kein eigener Flug-Broadcast mehr.
      const res = await engine.summonCreatureWithHooks(
        CARD_NAME, seite, dest.heroIdx, dest.slotIdx, // `fromHandIdx`: Flug von der Hand in die Zone (v933)
        { source: CARD_NAME, alsZusatzaktion: true, fromHand: true, ...(q.ausVorrat ? {} : { fromHandIdx: handIdx }), summonWindow: true, ...(seite !== pi ? { controller: pi } : {}) },
      );
      if (res?.negated) return;   // Off Duty & co.: Karte ist schon geroutet
      if (!res?.inst) { engine.handZugangSync(ps, CARD_NAME, { von: 'rueckgabe', ohneInstanz: true }); return; }   // v1395

      // "That Creature is treated as having been sacrificed." Synthesise
      // a sacrifice event for the (already-dead) Creature so the Chaorc
      // payoffs see it. Pass a creature-shaped object built from the
      // death info — the original instance is mid-untrack.
      death._alsGeopfertVon = pi;
      if (totInst) (totInst.counters || (totInst.counters = {}))._sacrificedTurn = gs.turn;   // ein sterbender Rider Warg fragt dann nicht noch einmal
      await treatAsSacrificed(engine, {
        id: death.instId, name: death.name, owner: death.owner ?? pi,   // `id`: die Tote löst ihren eigenen „when you sacrifice a Creature"-Effekt nicht für sich selbst aus (`isOwnSacrifice`)
        controller: death.controller ?? death.owner ?? pi,
        heroIdx: death.heroIdx, zoneSlot: death.zoneSlot,
      }, pi, CARD_NAME);

      engine.log('rider_warg_summon', { player: ps.username, defeated: death.name });
      engine.sync();
    },

    // ── Part B: Rider Warg removed from the board in any way. ──
    onCardLeaveZone: async (ctx) => {
      if (ctx.leavingCard?.id !== ctx.card.id) return; // self-only
      if (ctx.fromZone !== 'support') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      // If Rider Warg is leaving BECAUSE it was sacrificed, it ALREADY
      // counts as a sacrifice — the "discard 1 to treat its removal as a
      // sacrifice" rider is pointless. The engine stamps `_sacrificedTurn`
      // (in resolveSacrificeCost / treatAsSacrificed) before the destroy
      // fires onCardLeaveZone, so this reliably catches the case.
      if (ctx.card.counters?._sacrificedTurn === gs.turn) return;
      const pi = ctx.card.controller ?? ctx.card.owner;
      const platz = { seite: engine.physicalSide(ctx.card), heroIdx: ctx.card.heroIdx, zoneSlot: ctx.card.zoneSlot };   // vor dem Umbuchen merken
      const ps = gs.players[pi];
      if (!ps || engine.handSizeWithoutResolving(pi) === 0) return; // need a card to discard (die gerade auflösende Karte zahlt nicht)

      // Die Frage erst NACH dem Abgang (`nachAbgangEinmal`): `onCardLeaveZone` läuft VOR dem Umbuchen — mit dem Warg noch in der Zone zeigte der Client ihn während der Frage
      // nach seinem Flug zur Ablage wieder (Klasse „Abgangs-Haken", scripts/checks/check-abgang-haken.js). `treatAsSacrificed` ist ohnehin für Kreaturen gebaut, die das Brett schon verlassen haben.
      const arbeit = async () => {
      if (ctx.card.counters?._sacrificedTurn === gs.turn) return;   // inzwischen durch einen anderen Rider Warg als geopfert gewertet
      const ok = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Discard 1 card to treat ${CARD_NAME} as having been sacrificed?`,
        showCard: CARD_NAME,
        confirmLabel: '🗡️ Discard & Sacrifice!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!ok) return;
      if (engine.handSizeWithoutResolving(pi) === 0) return;

      // Force-discard ONE chosen card. `ctx.discardCards` just pops the
      // end of the hand with no chooser — use the proper force-discard
      // prompt. `selfInflicted` since it's the player's own optional
      // cost (also lets it run during the opponent's turn).
      await engine.actionPromptForceDiscard(pi, 1, { source: CARD_NAME, selfInflicted: true });
      await treatAsSacrificed(engine, ctx.card, pi, CARD_NAME, platz);
      engine.log('rider_warg_self_sacrifice', { player: ps.username });
      engine.sync();
      };
      engine.nachAbgangEinmal(ctx.card, 'rider-warg-selbstopfer', arbeit);
    },
  },

  cpuMeta: {
    onDeathBenefit: 8,
  },
};
