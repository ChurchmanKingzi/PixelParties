// ═══════════════════════════════════════════
//  CARD EFFECT: "Idej Sword - Onima"
//  Artifact / Equipment (Idej) — Cost 20 (0 on Idej Lord Todugawin)
//
//  "You can only equip this Artifact to an "Idej" Hero you control.
//   If you equip this Artifact to "Idej Lord Todugawin", its Cost
//   becomes 0. A Hero can only be equipped with 1 "Idej Sword"
//   Artifact. When the equipped Hero hits exactly 1 Hero with an
//   Attack, your opponent must choose up to 2 Abilities attached to
//   that Hero and add them back to their hand."
//
//  Als Ruling (Al 26.10.): „Onima feuert nur, wenn exakt ein Hero *und kein
//  anderes Ziel* getroffen wird." Trifft die Attack zusätzlich Kreaturen
//  (Whirlwind Strike auf einen Helden mit Kreaturen in dessen Support Zones)
//  oder mehrere Ziele, feuert er NICHT — Held + Kreaturen zählt nicht als
//  „exactly 1 Hero". Die Zielzahl eines Flächenschlags liefert die
//  Mehrziel-Klammer (`gs._spellDamageLog._mehrziel`, `engine.beginMultiHit`).
//
//  • Cost-0-on-Todugawin: Idej Lord Todugawin's `equipCostReduction`.
//  • The Ability-strip: `afterSpellResolved` — when the equipped Hero
//    resolves an Attack whose damage list is exactly one Hero, the
//    struck Hero's owner is FORCED to return Abilities to hand. "Up to
//    2" means "exactly 2 — or 1 if only 1 is attached" (the maximum
//    possible), never fewer when more is possible.
//  • Each returned Ability visibly flies from its Ability Zone slot to
//    its new position in hand (`play_pile_transfer`), cascading when
//    two are returned.
// ═══════════════════════════════════════════

const { canEquipToIdejHero, heroHasIdejSword } = require('./_idej-shared');

const CARD_NAME = 'Idej Sword - Onima';

module.exports = {
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  activeIn: ['support'],

  canEquipToHero(gs, pi, heroIdx, engine) {
    if (!canEquipToIdejHero(gs, pi, heroIdx, engine)) return false;
    const eng = engine || gs._engineRef;
    return eng ? !heroHasIdejSword(eng, pi, heroIdx) : true;
  },

  hooks: {
    afterSpellResolved: async (ctx) => {
      if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Attack') return;
      if (ctx.casterIdx !== ctx.cardOwner || ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: gleicher Index reicht nicht — gleiche Brettseite (geliehener Held).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;

      const engine = ctx._engine;
      const gs = engine.gs;

      // "hits exactly 1 Hero with an Attack" — the damage target list
      // is exactly one Hero entry.
      const dmg = Array.isArray(ctx.damageTargets) ? ctx.damageTargets : [];
      const heroHits = dmg.filter(t => t && t.type === 'hero');
      if (heroHits.length !== 1 || dmg.length !== 1) return;
      // Als Ruling (Al 26.10.): auch KEIN weiteres (ungewähltes) Ziel — ein Flächenschlag mit 2+ Zielen (Whirlwind Strike: Held + Kreaturen
      // seiner Support Zones) feuert nicht. `damageTargets` kennt nur die gewählten Ziele; die Zielzahl steht in der Mehrziel-Klammer des Gusses.
      if ((engine.gs._spellDamageLog?._mehrziel || 0) >= 2) return;

      const hit = heroHits[0];
      const oppIdx = hit.owner;
      const oppPs = gs.players[oppIdx];
      const tHeroIdx = hit.heroIdx;
      if (!oppPs) return;
      if (engine.handZugangGesperrt(oppIdx)) return;   // „cannot … add cards to your hand" (Kazena, Navigation …): die Abilities bleiben liegen, wie auf jedem Weg Brett → Hand
      // „your opponent … attached to that Hero": nach KONTROLLE (auch mein Hero, den gerade der Gegner beherrscht); `oppIdx` = Brettseite, dorthin gehören die Abilities.
      const waehler = engine.heroSideOf(oppIdx, oppPs.heroes?.[tHeroIdx]);
      if (waehler === ctx.cardOwner) return;

      // Collect every Ability copy attached to the struck Hero.
      const abz = oppPs.abilityZones?.[tHeroIdx] || [];
      const targets = [];
      // Support-Zonen-Karten, die dort als Ability zaehlen (Cloak of
      // Edge) — zentral ueber den Sammler (Als Ruling 5.8.).
      for (const st of (engine.collectSupportZoneAbilities?.(oppIdx, tHeroIdx) || [])) {
        targets.push({
          id: `equip-${oppIdx}-${tHeroIdx}-${st.slotIdx}`, type: 'equip',
          owner: oppIdx, heroIdx: tHeroIdx, slotIdx: st.slotIdx,
          cardName: st.cardName, cardInstance: st.inst,
        });
      }
      for (let zi = 0; zi < abz.length; zi++) {
        const slot = abz[zi] || [];
        for (let ci = slot.length - 1; ci >= 0; ci--) {   // oberste Kopie zuerst: sie geht, wenn der Stapel gewählt wird
          targets.push({
            id: `ability-${oppIdx}-${tHeroIdx}-${zi}`,
            type: 'ability', owner: oppIdx, heroIdx: tHeroIdx,
            slotIdx: zi, cardName: slot[ci],
          });
        }
      }
      if (targets.length === 0) return;

      // "must choose up to 2" — the opponent is FORCED to return the
      // maximum possible: 2 if at least 2 are attached, otherwise 1.
      // The pickers are non-cancellable.
      const requireN = Math.min(2, targets.length);
      // Gewählt wird STAPELWEISE auf dem Brett: der Client kennt je Ability Zone nur EIN Ziel (`ability-<Seite>-<Hero>-<Zone>`), einzelne Kopien darin
      // haben keine eigene Kennung. (Früher trugen die Ziele eine Kopie-Nummer: nichts war anklickbar, und die Pflichtfrage ließ die Partie stehen.)
      // Darum eine Frage je Ability; ein Stapel mit zwei Kopien darf zweimal gewählt werden. Müssen ohnehin alle weg, wird nicht gefragt.
      const gewaehlt = [];
      if (targets.length <= requireN) gewaehlt.push(...targets);
      else {
        const rest = targets.slice();
        for (let k = 0; k < requireN; k++) {
          const stapel = rest.filter((t, i) => rest.findIndex(x => x.id === t.id) === i);
          let id = stapel[0].id;
          if (stapel.length > 1) {
            const picked = await engine.promptEffectTarget(waehler, stapel, {
              title: CARD_NAME,
              description: `Choose Ability ${k + 1} of ${requireN} `
                + `attached to this Hero to add back to ${waehler === oppIdx ? 'your' : "their owner's"} hand.`,
              confirmLabel: '↩ Return!',
              confirmClass: 'btn-info',
              minRequired: 1,
              maxTotal: 1,
              cancellable: false,
            });
            if (Array.isArray(picked) && stapel.some(t => t.id === picked[0])) id = picked[0];
          }
          gewaehlt.push(rest.splice(rest.findIndex(t => t.id === id), 1)[0]);
        }
      }

      // Return each chosen Ability copy to the opponent's hand. Resolve
      // one at a time — re-finding the slot index — so removals don't
      // invalidate later picks. Each Ability flies from its Ability
      // Zone slot to its new hand position; multiple returns cascade.
      // Hand size once every chosen Ability has been returned — both
      // flights are emitted before the single sync, so each must
      // project against this SAME final size or land half a card off.
      const finalHandSize = oppPs.hand.length + gewaehlt.length;
      let returned = 0;
      const gehalten = new Set();   // von der Leafagami Snake gehaltene Instanzen dieses Effekts
      for (let k = 0; k < gewaehlt.length; k++) {
        const t = gewaehlt[k];
        // Ability in einer Support Zone (Cloak of Edge, Xal, Xalibur): der eine Brett→Hand-Weg.
        if (t.type === 'equip') {
          const st = (engine.collectSupportZoneAbilities(oppIdx, tHeroIdx) || []).find(e => e.inst === t.cardInstance);
          if (!st) continue;
          await engine.actionMoveCard(st.inst, 'hand', -1, -1, { source: { name: CARD_NAME, owner: ctx.cardOwner }, sourceOwner: ctx.cardOwner });
          if (st.inst.zone !== 'support') returned++;
          if (k < gewaehlt.length - 1) await engine._delay(420);
          continue;
        }
        const slot = (oppPs.abilityZones?.[tHeroIdx] || [])[t.slotIdx] || [];
        const ci = slot.indexOf(t.cardName);
        if (ci < 0) continue;
        // Spielgestalter-Entscheidung 16.11.2026: Leafagami Snake schützt gegen JEDE Ability-Entfernung — auch dieses Zurückwerfen auf die Hand: die Ability bleibt
        // liegen, der Kontrolleur der Schlange zieht je Ability 1 Karte (gleicher Stapel: jede Kopie einzeln, `gehalten` merkt die schon gehaltenen Instanzen).
        {
          const kopie = engine.cardInstances.find(c =>
            c.zone === 'ability' && c.owner === oppIdx && c.heroIdx === tHeroIdx && c.zoneSlot === t.slotIdx && c.name === t.cardName && !gehalten.has(c.id));
          if (kopie && await engine.abilityEntfernungVerhindert(kopie, 'hand', { source: { name: CARD_NAME, owner: ctx.cardOwner } })) {
            gehalten.add(kopie.id);
            if (k < gewaehlt.length - 1) await engine._delay(420);
            continue;
          }
        }
        // Sparrow: die oberste Kopie ist ein Trank → er wird gelöscht (als Potion), nicht auf die Hand gegeben.
        {
          const _sparrowTk = engine.sparrowTrankInstanz(oppIdx, tHeroIdx, t.slotIdx, t.cardName);
          if (_sparrowTk) {
            await engine.sparrowKopieLoeschen(_sparrowTk, { ziel: 'hand', source: CARD_NAME, sourceOwner: ctx.cardOwner });
            returned++;
            if (k < gewaehlt.length - 1) await engine._delay(420);
            continue;
          }
        }
        engine.zoneEntnehmen(oppPs, tHeroIdx, t.slotIdx, t.cardName, { art: 'ability', index: ci });
        const inst = engine.cardInstances.find(c =>
          c.zone === 'ability' && c.owner === oppIdx
          && c.heroIdx === tHeroIdx && c.zoneSlot === t.slotIdx && c.name === t.cardName);
        if (inst) {
          await engine.runHooks('onCardLeaveZone', {
            _onlyCard: inst, card: inst, leavingCard: inst,
            fromZone: 'ability', fromHeroIdx: tHeroIdx, fromZoneSlot: t.slotIdx,
            fromOwner: oppIdx, toZone: 'hand', _skipReactionCheck: true,
          });
          engine.cardInstances = engine.cardInstances.filter(c => c.id !== inst.id);
        }
        await engine.handZugangFenster(oppPs, t.cardName, { source: CARD_NAME, ohneInstanz: true });
        // Authoritative flight — the Ability travels from the exact
        // Ability Zone slot it sat in to its new spot in hand. Emitted
        // before the final sync, so it starts from the still-visible
        // slot; the handler suppresses the auto hand-grew detector.
        engine._broadcastEvent('play_pile_transfer', {
          fromOwner: oppIdx, toOwner: oppIdx,
          cardName: t.cardName,
          from: 'ability', to: 'hand',
          fromHeroIdx: tHeroIdx, fromSlotIdx: t.slotIdx,
          toHandIdx: oppPs.hand.length - 1,
          finalHandSize,
        });
        returned++;
        // Cascade a second return rather than overlapping the flights.
        if (k < gewaehlt.length - 1) await engine._delay(420);
      }

      if (returned > 0) {
        engine.log('idej_onima', {
          player: gs.players[ctx.cardOwner]?.username,
          struck: hit.cardName, returned,
        });
      }
      engine.sync();
    },
  },
};
