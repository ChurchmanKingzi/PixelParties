// ═══════════════════════════════════════════
//  HERO: "Orthos, the Loyal Guard Dog"
//  HP 400 / ATK 80 / Toughness + Summoning Magic
//  Archetype: Loyals
//
//  Once per turn, if this Hero summons a "Loyal"
//  Creature, you may immediately have it summon
//  a second "Loyal" Creature from your hand as
//  an additional Action.
//
//  Wiring: passive listener on `onCardEnterZone`.
//  When any Loyal Creature enters Orthos's own
//  Support Zone (i.e. ctx.cardOwner summoned a
//  Loyal AT Orthos's heroIdx), the chain fires
//  once per turn — same shape as Loyal Pinpom's
//  on-summon chain, but driven by the hero
//  rather than by a specific creature.
//
//  HOPT key is hero-instance-scoped so two
//  Orthoses (puzzle setups, future cloning) each
//  get their own once-per-turn slot.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { heldenSperreKey } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { isLoyalCreature, getLoyalsInHand } = require('./_loyal-shared');

const CARD_NAME = 'Orthos, the Loyal Guard Dog';

const { canHeroSummon } = require('./_summon-eligibility');

module.exports = {
  activeIn: ['hero'],

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // onCardEnterZone-Confirm, Gratis-Summon-Kaskade.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    onCardEnterZone: async (ctx) => {
      const entering = ctx.enteringCard;
      if (!entering) return;
      if (entering.zone !== 'support') return;
      // Card text: "if this Hero summons a 'Loyal' Creature". Moves
      // (Slippery Skates, Dark Gear, Diplomacy) shuffle existing
      // creatures around — the Loyal wasn't summoned by Orthos this
      // time. Skip.
      if (ctx._isMove) return;
      // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden.
      // `pi` = Kontrolleur (Hand, Prompts, HOPT), `feld` = Spalte, in der
      // Orthos und seine Support Zones stehen. Ohne Uebernahme gleich.
      const pi   = ctx.cardOwner;
      const feld = ctx.cardHeroOwner ?? pi;
      // Same side — Orthos only chains off OUR summons.
      const enteringOwner = entering.owner ?? entering.controller;
      if (enteringOwner !== feld) return;
      // Uebernommener Orthos: nur Beschwoerungen seines Kontrolleurs.
      if (feld !== pi && (entering.controller ?? entering.owner) !== pi) return;
      // Orthos's hero must have summoned the Loyal — i.e. the entering
      // card landed in OUR heroIdx's support zones.
      if (entering.heroIdx !== ctx.cardHeroIdx) return;
      // Loyal-only.
      if (!anyName(entering, (n) => isLoyalCreature(n, ctx._engine))) return;
      // Fires for ANY Loyal entering Orthos's support zones — hand
      // summon, free additional Action, revive, illusion, bounce-place,
      // etc. The per-Orthos-instance HOPT below caps the chain to once
      // per turn, which is the only intended gate.

      const engine = ctx._engine;
      const gs     = engine.gs;
      const ps     = gs.players[pi];
      const orthos = gs.players[feld]?.heroes?.[ctx.cardHeroIdx];   // Kontrolle statt Seite (Styx 28.9.)
      if (!ps || !orthos?.name || orthos.hp <= 0) return;
      // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer — Orthos selbst beschwört den zweiten Loyal
      // (nicht Frozen / Stunned / Webbed / Bound / Negated).
      if (!require('./_summon-eligibility').heroAgiert(orthos, ctx._engine, pi)) return;   // W20c (Al 20.10.): nur der aktuelle Kontrolleur beschwoert mit dem Helden

      // Once per turn, scoped per Orthos instance.
      const hoptKey = heldenSperreKey('orthos_chain', pi);
      if (!engine.claimHOPT?.(hoptKey, pi)) return;

      // Eligibility: Loyal in hand AND a free Support Zone on Orthos.
      // „as an additional Action“: jede Handkarte einzeln wie eine Beschwörung geprüft (Sperren, Duigno/Mission, Berserk, eigene Bedingungen der Karte).
      const _db = engine._getCardDB();
      const handLoyals = getLoyalsInHand(ps, engine).filter(l =>
        canHeroSummon(engine, pi, ctx.cardHeroIdx, _db[l.name], { alsAktion: true, physOwner: feld })
        && engine.isCreatureSummonable(l.name, feld, ctx.cardHeroIdx, { beschwoerer: pi })
        && engine.ersteBeschwoerZone(pi, l.name, { seite: feld, heroIdx: ctx.cardHeroIdx, nurBasis: true, namedHeroesOnly: true }));
      if (handLoyals.length === 0) {
        // Nothing to chain — refund the HOPT so we don't burn it.
        if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
        return;
      }
      // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte): freie Zone ODER — mit Alice-Teilung — die Zone einer GLEICHNAMIGEN Loyal-Creature
      // (`engine.ersteBeschwoerZone`, je Handkarte; geteilte zuerst).
      const zoneFuer = (n) => engine.ersteBeschwoerZone(pi, n, { seite: feld, heroIdx: ctx.cardHeroIdx, nurBasis: true, namedHeroesOnly: true });

      // ── Confirm prompt ──
      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Have ${orthos.name} immediately summon a second Loyal Creature from your hand as an additional Action?`,
        showCard: CARD_NAME,
        confirmLabel: '🦴 Summon!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!confirmed) {
        if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
        return;
      }

      // ── Pick which Loyal ──
      let pickedLoyal;
      if (handLoyals.length === 1) {
        pickedLoyal = handLoyals[0].name;
      } else {
        const gallery = handLoyals.map(l => ({
          name: l.name, source: 'hand', count: l.count,
        }));
        const res = await engine.promptGeneric(pi, {
          type: 'cardGallery',
          cards: gallery,
          title: CARD_NAME,
          description: 'Choose a Loyal Creature from your hand to summon.',
          cancellable: true,
        });
        if (!res || res.cancelled || !res.cardName) {
          if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
          return;
        }
        pickedLoyal = res.cardName;
      }
      if (!handLoyals.some(l => l.name === pickedLoyal)) {
        if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
        return;
      }

      // Re-pick the slot fresh — board state can shift across awaits.
      const destSlot = zoneFuer(pickedLoyal)?.slotIdx ?? -1;   // W63a: geteilte Zone (Alice) zuerst, dann die erste leere
      if (destSlot < 0) {
        if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
        return;
      }

      const loyalQuelle = engine._rxQuelleFuer(ps, pickedLoyal);   // Hand oder Crestinas Vorrat
      if (!loyalQuelle) {
        if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
        return;
      }
      engine.rxNimm(ps, loyalQuelle);

      const placed = await engine.summonCreatureWithHooks(
        pickedLoyal, feld, ctx.cardHeroIdx, destSlot,
        { source: CARD_NAME, fromHand: true, alsZusatzaktion: true, ...(feld !== pi ? { controller: pi } : {}) },   // Kontrolle statt Seite (Styx 28.9.)
      );
      if (!placed) {
        if (engine.raeumtNegiert(pickedLoyal)) { engine.sync(); return; }   // negiert (Off Duty): beschworen, also verbraucht
        engine.handkarteZurueck(pi, pickedLoyal, loyalQuelle, { source: CARD_NAME });
        if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey}:${pi}`];
        return;
      }

      engine.log('orthos_chain_summon', {
        player: ps.username, hero: orthos.name,
        first: entering.name, second: pickedLoyal,
      });
      engine.sync();
    },
  },
};
