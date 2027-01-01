// ═══════════════════════════════════════════
//  CARD EFFECT: "Bill, the Angry Auctioneer"
//  Hero — Before starting hands are drawn,
//  search deck for up to 2 different Equipment
//  Artifacts with combined cost ≤ 20 and equip
//  them to other Heroes (not Bill). Each Hero
//  gets at most 1 Artifact from this effect.
//  Max equips = number of other living Heroes.
//  No gold cost.
//
//  ★ SPIELBEDINGUNGEN GELTEN (Als Befund 26.9.):
//  „Artifacts that can be equipped to Heroes"
//  heisst: nur, was JETZT legal an einen der
//  anderen Helden darf. Bisher bot Bill jede
//  Ausruestung an — auch „Lunatic Cycle - Full
//  Moon" ohne Gibbous Moon auf dem Brett. Jetzt
//  laeuft jede Wahl ueber die Engine-Anlaufstelle
//  `canEquipCardToHero` (die `canEquipToHero`-
//  Gates der Karten): beim Aufbau der Galerie,
//  bei den Zielen und nochmals direkt vor dem
//  Anlegen.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

module.exports = {
  activeIn: ['hero'],

  // CPU response override for Bill's prompts.
  //
  // cardGalleryMulti (equip selection) — greedy max-value fill: pick the
  // most expensive equips that fit within the 20-gold budget, up to
  // selectCount cards. Because we return the sorted-by-cost selection,
  // selectedCards[0] is the MOST expensive.
  //
  // target (hero/zone pick) — Bill's placement prompt: route the first
  // equip (the expensive one) to the HIGHER-ATK eligible hero. For single-
  // equip prompts this means the expensive equip lands on the stronger
  // hero; for two-equip prompts, the handler auto-assigns the second
  // (cheaper) equip to the remaining hero.
  cpuResponse(engine, kind, promptData) {
    // Bill's hook fires from `onBeforeHandDraw` (game start) — not from a
    // CPU-brain-driven activation — so `ps._resolvingCard` is null at the
    // confirm prompt and `cpuGenericChoice`'s proactive-cast bypass doesn't
    // match. Cancellable confirms default to DECLINE for the CPU, which
    // would silently skip Bill's effect every game. Auto-accept it here.
    if (kind === 'generic' && promptData.type === 'confirm') {
      return { confirmed: true };
    }
    if (kind === 'generic' && promptData.type === 'cardGalleryMulti') {
      const cards = promptData.cards || [];
      if (!cards.length) return { selectedCards: [] };
      const budget = promptData.maxBudget != null ? promptData.maxBudget : 20;
      const maxCount = promptData.selectCount || 2;
      // Game-Start-Pick-Lernkanal: gelerntes Ranking (WR-Delta je
      // Equipment) > Exploration im Training > Kosten-Greedy-Default.
      {
        const { gameStartPickDecision } = require('./_deck-profile');
      // Teildeployment-Schutz: Läuft eine ältere _deck-profile.js ohne
      // den Kanal, still auf die bestehende Heuristik zurückfallen.
      if (typeof gameStartPickDecision === 'function') {
        const pi = typeof promptData.gameStartPi === 'number'
          ? promptData.gameStartPi : engine._cpuPlayerIdx;
        const picked = gameStartPickDecision(engine, pi, 'Bill, the Angry Auctioneer',
          cards, { count: maxCount, budget });
        if (picked) return { selectedCards: picked.map(o => o.name) };
      }
      }
      const sorted = [...cards].sort((a, b) => (b.cost || 0) - (a.cost || 0));
      const chosen = [];
      let spent = 0;
      for (const c of sorted) {
        if (chosen.length >= maxCount) break;
        const cost = c.cost || 0;
        if (spent + cost > budget) continue;
        chosen.push(c.name);
        spent += cost;
      }
      if (chosen.length === 0 && sorted.length) chosen.push(sorted[sorted.length - 1].name);
      return { selectedCards: chosen };
    }

    if (kind === 'target') {
      const { validTargets } = promptData;
      if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
      // Bill's target list is a mix of 'hero' entries and 'equip' entries
      // (the hero's free Support Zone slots). Picking a hero-type target
      // lets Bill's parseTarget use its first free zone — which is the
      // behaviour we want (dropping on the hero card itself).
      const gs = engine.gs;
      const heroes = validTargets.filter(t => t.type === 'hero');
      const candidates = heroes.length ? heroes : validTargets;
      let bestAtk = -Infinity;
      let pickedId = null;
      for (const t of candidates) {
        const ps = gs.players[t.owner];
        const h = ps?.heroes?.[t.heroIdx];
        const atk = h?.atk || 0;
        if (atk > bestAtk) { bestAtk = atk; pickedId = t.id; }
      }
      return pickedId ? [pickedId] : undefined;
    }
    return undefined;
  },

  hooks: {
    onBeforeHandDraw: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const billHeroIdx = ctx.cardHeroIdx;

      // Find other (non-Bill) heroes
      const otherHeroes = [];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        const hero = ps.heroes[hi];
        if (!hero?.name) continue;
        if (hi === billHeroIdx && (ctx.cardHeroOwner ?? pi) === pi) continue;
        if (hero.hp <= 0 || engine.heroSideOf(pi, hero) !== pi) continue;   // mitten im Spiel gewonnen: nur lebende eigene Heroes
        otherHeroes.push({ heroIdx: hi, name: hero.name });
      }

      // No allies → effect doesn't fire
      if (otherHeroes.length === 0) return;

      /** Hat Held `hi` eine freie Support-Zone? */
      const ES = require('./_equip-stack-shared');
      /** Darion: der Equip-Stapel des Helden (Pflicht-Platz fuer jedes weitere Equip), sonst -1. */
      const stapelSlot = (hi) => (ES.teilenAktiv(engine, pi, hi) ? ES.stapelPlatz(engine, pi, hi) : -1);
      const hasFreeZone = (hi) => {
        const supZones = ps.supportZones[hi] || [[], [], []];
        for (let s = 0; s < require('./_hooks').grundZonen(ps, hi); s++) {
          if ((supZones[s] || []).length === 0) return true;
        }
        return stapelSlot(hi) >= 0;   // Darion: der Stapel nimmt weitere Equips auf
      };
      // „up to 2 of your other Heroes": höchstens so viele Artifacts, wie andere Heroes noch einen Platz haben.
      const maxEquips = Math.min(2, otherHeroes.filter(h => hasFreeZone(h.heroIdx)).length);
      /** Die anderen Helden, an die `equipName` JETZT legal darf
       *  (Spielbedingung der Karte + freie Support-Zone). */
      const darfTragen = (equipName, hi) => engine.canEquipCardToHero(equipName, pi, hi)
        && !engine.isSupportZoneLocked(pi, hi, { source: 'equip', cardName: equipName, via: 'equip' });   // Tri Fecta, Tri Ad: ihre Zonen nehmen nichts auf
      const legalHeroesFor = (equipName, excludeHeroIndices = []) => otherHeroes
        .map(h => h.heroIdx)
        .filter(hi => !excludeHeroIndices.includes(hi)
          && hasFreeZone(hi)
          && darfTragen(equipName, hi));

      // Find eligible Equipment Artifacts in deck (cost ≤ 20) that can
      // legally be equipped to at least one of the other Heroes.
      const cardDB = engine._getCardDB();
      const seen = new Set();
      const eligibleCards = [];
      for (const cardName of (ps.mainDeck || [])) {
        if (seen.has(cardName)) continue;
        seen.add(cardName);
        const cd = cardDB[cardName];
        if (!cd || !hasCardType(cd, 'Artifact')) continue;
        if ((cd.subtype || '').toLowerCase() !== 'equipment') continue;
        if ((cd.cost || 0) > 20) continue;
        if (loadCardEffect(cardName)?.neverPlayable) continue;   // Modnir, Swellpnir: wirken nur aus dem Coolness Stack (wie Gate to the Armory, Overcharge)
        if (legalHeroesFor(cardName).length === 0) continue;
        if (engine.einmalProSpielVerbraucht(pi, cardName)) continue;   // „You can only play 1 … per game" (Smug Coin): ANLEGEN gilt als „play" (Spielgestalter 25.12.2026)
        eligibleCards.push({ name: cardName, source: 'deck', cost: cd.cost || 0 });
      }

      // No eligible equips → effect doesn't fire
      if (eligibleCards.length === 0) return;

      // The opening "YOU GO FIRST/SECOND" announcement plays for ~3.5s
      // when the first game state arrives at each client. Bill's prompt
      // is server-driven and otherwise piggybacks on that very first
      // sync — its modal pops up under the announcement banner and the
      // texts overlap. Pushing one sync first (so the client mounts the
      // GameBoard and the announcement starts ticking down), then
      // waiting for it to clear, lets Bill's prompt land cleanly after.
      // Puzzle mode shows NO opening announcement (app-board.jsx skips
      // it for isPuzzle), so the 3.8s wait is pure dead air there —
      // skip it (matches Hel / Sid).
      engine.sync();
      if (!engine.isPuzzle && !ctx.gainedEffect) await engine._delay(3800);

      // Signal opponent that Bill's effect is resolving
      gs.heroEffectPending = { ownerIdx: pi, heroName: 'Bill, the Angry Auctioneer' };
      engine.sync();

      try {
      const confirmed = await ctx.promptConfirmEffect({
        title: 'Bill, the Angry Auctioneer',
        message: 'Provide Equips to your other Heroes?',
      });
      if (!confirmed) { gs.heroEffectPending = null; engine.sync(); return; }

      const selection = await ctx.promptCardGalleryMulti(eligibleCards, {
        gameStartPi: pi,
        title: 'Bill, the Angry Auctioneer',
        description: `Select up to ${maxEquips} different Equipment Artifact${maxEquips > 1 ? 's' : ''} to equip.`,
        selectCount: maxEquips,
        minSelect: 1,
        maxBudget: 20,
        costKey: 'cost',
        confirmLabel: '⚒️ Equip!',
        confirmClass: 'btn-success',
        cancellable: true,
      });

      if (!selection || !selection.selectedCards || selection.selectedCards.length === 0) { gs.heroEffectPending = null; engine.sync(); return; }

      // Nur Namen aus der angebotenen Liste, ohne Doppelte — und nie
      // mehr als erlaubt (die Antwort kommt vom Client).
      const eligibleNames = new Set(eligibleCards.map(c => c.name));
      let selectedNames = [...new Set(selection.selectedCards)]
        .filter(n => eligibleNames.has(n))
        .slice(0, maxEquips);
      if (selectedNames.length === 0) { gs.heroEffectPending = null; engine.sync(); return; }

      // Kostengrenze auch serverseitig: zusammen hoechstens 20.
      const kosten = (n) => eligibleCards.find(c => c.name === n)?.cost || 0;
      if (selectedNames.length === 2 && kosten(selectedNames[0]) + kosten(selectedNames[1]) > 20) {
        selectedNames = [selectedNames[0]];
      }

      // Zwei Ausruestungen brauchen zwei VERSCHIEDENE legale Traeger.
      // Gibt es keine solche Verteilung, bleibt es bei der ersten.
      if (selectedNames.length === 2) {
        const [a, b] = selectedNames;
        const paarbar = legalHeroesFor(a)
          .some(hi => legalHeroesFor(b, [hi]).length > 0);
        if (!paarbar) selectedNames = [a];
      }

      /**
       * Build targets: both hero cards AND their free support zones.
       * Excludes heroes already assigned an equip by this effect and
       * heroes `equipName` may not legally be equipped to. With
       * `partnerName`, only heroes that still leave a legal hero for
       * the partner equip are offered.
       */
      const buildTargets = (excludeHeroIndices = [], equipName = null, partnerName = null) => {
        const targets = [];
        for (const h of otherHeroes) {
          if (excludeHeroIndices.includes(h.heroIdx)) continue;
          if (!hasFreeZone(h.heroIdx)) continue;
          if (equipName && !darfTragen(equipName, h.heroIdx)) continue;
          if (partnerName
              && legalHeroesFor(partnerName, [...excludeHeroIndices, h.heroIdx]).length === 0) continue;
          // Hero target
          targets.push({
            id: `hero-${pi}-${h.heroIdx}`, type: 'hero',
            owner: pi, heroIdx: h.heroIdx, cardName: h.name,
          });
          // Free support zone targets
          const supZones = ps.supportZones[h.heroIdx] || [[], [], []];
          const _stapel = stapelSlot(h.heroIdx);   // Darion: der Stapel ist der einzige Platz
          for (let s = 0; s < require('./_hooks').grundZonen(ps, h.heroIdx); s++) {
            if (_stapel >= 0 ? s === _stapel : (supZones[s] || []).length === 0) {
              targets.push({
                id: `equip-${pi}-${h.heroIdx}-${s}`, type: 'equip',
                owner: pi, heroIdx: h.heroIdx, slotIdx: s, cardName: '',
                _eigeneStapelWahl: true,   // Darion: ein Zielplatz, keine Karte — keine Rueckfrage „welches Equip?"
              });
            }
          }
        }
        return targets;
      };

      /**
       * Parse a selected target into { heroIdx, slotIdx }.
       * Hero clicks → first free zone. Zone clicks → that zone.
       */
      const parseTarget = (targetId, targets) => {
        const target = targets.find(t => t.id === targetId);
        if (!target) return null;
        if (target.type === 'equip') return { heroIdx: target.heroIdx, slotIdx: target.slotIdx };
        // Hero click → find first free support zone
        const supZones = ps.supportZones[target.heroIdx] || [[], [], []];
        if (stapelSlot(target.heroIdx) >= 0) return { heroIdx: target.heroIdx, slotIdx: stapelSlot(target.heroIdx) };   // Darion
        for (let s = 0; s < require('./_hooks').grundZonen(ps, target.heroIdx); s++) {
          if ((supZones[s] || []).length === 0) return { heroIdx: target.heroIdx, slotIdx: s };
        }
        return null;
      };

      // Assign equips to heroes
      const assignments = []; // [{ equipName, heroIdx, slotIdx }]

      if (selectedNames.length === 1) {
        // One equip — auto-assign if only 1 legal hero, else prompt
        const legal = legalHeroesFor(selectedNames[0]);
        if (legal.length === 0) { gs.heroEffectPending = null; engine.sync(); return; }
        if (legal.length === 1) {
          const targets = buildTargets([], selectedNames[0]);
          const parsed = parseTarget(`hero-${pi}-${legal[0]}`, targets);
          if (parsed) assignments.push({ equipName: selectedNames[0], ...parsed });
        } else {
          const targets = buildTargets([], selectedNames[0]);
          const picked = await ctx.promptTarget(targets, {
            title: 'Bill, the Angry Auctioneer',
            description: `Choose a Hero or Support Zone to equip «${selectedNames[0]}» to.`,
            confirmLabel: '⚒️ Equip!',
            confirmClass: 'btn-success',
            cancellable: false,
            maxPerType: { hero: 1, equip: 1 }, maxTotal: 1,
            previewCardName: selectedNames[0],
          });
          if (!picked || picked.length === 0) { gs.heroEffectPending = null; engine.sync(); return; }
          const parsed = parseTarget(picked[0], targets);
          if (parsed) assignments.push({ equipName: selectedNames[0], ...parsed });
        }
      } else {
        // Two equips — pick target for first, second auto-assigned to remaining hero
        const targets = buildTargets([], selectedNames[0], selectedNames[1]);
        const picked = await ctx.promptTarget(targets, {
          title: 'Bill, the Angry Auctioneer',
          description: `Choose a Hero or Support Zone to equip «${selectedNames[0]}» to.\n«${selectedNames[1]}» will go to the other Hero.`,
          confirmLabel: '⚒️ Equip!',
          confirmClass: 'btn-success',
          cancellable: false,
          maxPerType: { hero: 1, equip: 1 }, maxTotal: 1,
          previewCardName: selectedNames[0],
        });
        if (!picked || picked.length === 0) { gs.heroEffectPending = null; engine.sync(); return; }
        const firstParsed = parseTarget(picked[0], targets);
        if (firstParsed) {
          assignments.push({ equipName: selectedNames[0], ...firstParsed });
          // Auto-assign second to the other hero's first free zone
          const remaining = buildTargets([firstParsed.heroIdx], selectedNames[1]);
          const heroTarget = remaining.find(t => t.type === 'hero');
          if (heroTarget) {
            const secondParsed = parseTarget(heroTarget.id, remaining);
            if (secondParsed) assignments.push({ equipName: selectedNames[1], ...secondParsed });
          }
        }
      }

      for (const { equipName, heroIdx, slotIdx: _wunschSlot } of assignments) {
        let slotIdx = _wunschSlot;
        // Letzte Pruefung direkt vor dem Anlegen: Spielbedingung und
        // freie Zone muessen JETZT noch stimmen.
        if (!engine.canEquipCardToHero(equipName, pi, heroIdx)) continue;
        // Darion: liegt dort schon ein Equip-Stapel, ist er der Pflicht-Platz — das Equip kommt DAZU (statt den Platz zu ueberschreiben bzw. wegen „belegt" auszufallen).
        const _stapelPlatz = engine.equipPflichtPlatz(pi, heroIdx, equipName);
        if (_stapelPlatz >= 0) slotIdx = _stapelPlatz;
        else if (((ps.supportZones[heroIdx] || [])[slotIdx] || []).length > 0) continue;

        // Remove from deck
        const _taken_deckIdx = await engine.takeFromPile(ps, 'deck', equipName, { source: 'bill-the-angry-auctioneer' });   // v820: Stapel-Schicht
        if (!_taken_deckIdx) continue;

        const freeSlot = slotIdx;

        // Place equipment
        engine.zoneEinsetzen(ps, heroIdx, freeSlot, equipName, { ersetzen: !(_stapelPlatz >= 0) });   // Pflicht-Stapelplatz: oben auflegen

        // Track card instance
        const inst = engine._trackCard(equipName, pi, 'support', heroIdx, freeSlot);
        engine.einmalProSpielStempeln(pi, equipName);

        // Emit summon effect
        engine._broadcastEvent('summon_effect', { owner: pi, heroIdx, zoneSlot: freeSlot, cardName: equipName });

        engine.log('bill_equip', { player: ps.username, equip: equipName, hero: ps.heroes[heroIdx]?.name, slot: freeSlot });

        // Fire placement hooks
        await engine.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: equipName, zone: 'support', heroIdx, zoneSlot: freeSlot });
        await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx });

        engine.sync();
        await engine._delay(400);
      }

      } finally {
        gs.heroEffectPending = null;
      }

      engine.sync();
    },
  },
};
