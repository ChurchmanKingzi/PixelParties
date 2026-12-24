// ═══════════════════════════════════════════
//  CARD EFFECT: "Laser Volley"
//  Spell (Normal, Lv2, Destruction Magic)
//
//  Deal 200 damage to all targets your opponent
//  controls. Your opponent may discard any number
//  of cards from their hand, and if they do, they
//  choose that many of their targets. The chosen
//  targets take no damage from this Spell. Once
//  per turn (by name).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Laser Volley';
const VOLLEY_DAMAGE = 200;
const TREFFER_MS = 900;   // Einschlag des ersten Strahls (app-fx-137 `VOLLEY_TREFFER`), jeder weitere `FOLGE_MS` später
const FOLGE_MS = 60;

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { engine.claimHOPT(`spell-played:${CARD_NAME}`, pi); },

  // Once-per-turn-by-name gate. The play is rejected upstream by
  // doPlaySpell when this returns false; the same `gs.hoptUsed` map
  // every other HOPT keys into.
  spellPlayCondition(gs, pi) {
    return gs.hoptUsed?.[`spell-played:${CARD_NAME}:${pi}`] !== gs.turn;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oi];
      if (!ps || !ops) return;

      // Stream the card image to the opponent NOW — without this,
      // doPlaySpell's `_firePendingCardReveal` only runs AFTER the
      // opp's spare-discard prompts finish, leaving the opponent
      // staring at a mystery cast for the entire counter-window.
      if (gs._pendingCardReveal) engine._firePendingCardReveal();

      // Stamp the per-turn-by-name HOPT NOW so a chain re-cast (Bartas
      // second cast, etc.) can't slip a second Laser Volley through
      // before the spellPlayCondition refresh.
      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[`spell-played:${CARD_NAME}:${pi}`] = gs.turn;

      // Build the full target list — every alive Hero opp controls
      // and every face-up Creature in their support zones.
      const cardDB = engine._getCardDB();
      const targets = [];
      // Kontrolle statt Seite (Styx 28.9.): alle Helden, die der Gegner
      // KONTROLLIERT — Ziel-ID/owner bleiben physisch (physOwner).
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oi)) {
        if (h?.name && h.hp > 0) {
          targets.push({
            kind: 'hero', heroIdx: hi, slotIdx: -1, physOwner,
            id: `hero-${physOwner}-${hi}`, cardName: h.name,
          });
        }
      }
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if ((inst.controller ?? inst.owner) !== oi) continue;
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        targets.push({
          kind: 'creature', heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          physOwner: engine.physicalSide(inst),   // geborgte Creature steht auf meiner Seite
          id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
          cardName: inst.name, instId: inst.id,
        });
      }
      if (targets.length === 0) {
        engine.log('laser_volley_no_targets', { player: ps.username });
        return;
      }

      // Ida („never hit more than 1 target with a Destruction Spell"): aus „alle Ziele" wird
      // EIN gewaehltes Ziel (H02-heroes-05). Die Wahl oeffnet die Reaktionsfenster selbst
      // (wie `actionAoeHit` im Einzelmodus) — die Sammelfenster unten entfallen dann.
      // Die Verschonen-Runde des Gegners laeuft danach unveraendert ueber dieses eine Ziel.
      const idaEinzel = !!ctx._engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx)?.forcesSingleTarget;
      if (idaEinzel) {
        const t = await ctx.promptDamageTarget({
          side: 'enemy', types: ['hero', 'creature'], damageType: 'destruction_spell', baseDamage: VOLLEY_DAMAGE,
          title: CARD_NAME, description: `Deal ${VOLLEY_DAMAGE} damage to a single target.`,
          confirmLabel: `💥 ${VOLLEY_DAMAGE} Damage!`, confirmClass: 'btn-danger', cancellable: false,   // pflichtwahl: Idas Einzelziel-Wahl ist Pflicht, wie in `actionAoeHit`
        });
        const gewaehlt = t && targets.find(x => t.type === 'hero'
          ? (x.kind === 'hero' && x.physOwner === t.owner && x.heroIdx === t.heroIdx)
          : (x.kind === 'creature' && x.instId === t.cardInstance?.id));
        if (!gewaehlt) return;
        targets.splice(0, targets.length, gewaehlt);
      }

      // Opp counter-window: each spare costs 1 hand card. Iterate
      // discard → spare-pick until opp opts out (cancel) or runs out
      // of hand cards. „ANY number of cards": sind alle Ziele verschont,
      // darf er weiter abwerfen (Abwurf-Auslöser) — ohne Zielwahl.
      const sparedIds = new Set();
      let discardsPaid = 0;
      // Die gerade aufgelöste Karte selbst ist keine Handkarte mehr (Magic Mirror: der Gegner bekommt seine eigene Laser Volley zurück).
      const abwerfbar = () => { const aufl = require('./_hand-resolve').getResolvingHandIndex(ops); return (ops.hand || []).map((_, i) => i).filter(i => i !== aufl); };
      const maxIter = abwerfbar().length;
      const borisGegner = engine.borisStapel(oi, { source: CARD_NAME, skipVoidsEffect: true });   // ★ W74c: Boris des Gegners, einmal für den ganzen Schonen-Stapel

      await engine.withDiscardBatch(oi, { source: CARD_NAME }, async () => {   // EIN Vorgang (Cute Bunny)
      for (let iter = 0; iter < maxIter; iter++) {
        const remaining = targets.filter(t => !sparedIds.has(t.id));
        if (remaining.length === 0 && engine.isCpuPlayer(oi)) break;   // die CPU wirft nichts ohne Gegenwert ab
        if (abwerfbar().length === 0) break;

        const dRes = await engine.promptGeneric(oi, {
          type: 'forceDiscardCancellable',
          title: CARD_NAME,
          description: remaining.length
            ? `Discard a card to spare 1 of your targets from ${VOLLEY_DAMAGE} damage. (${discardsPaid} discarded so far) — Cancel to stop.`
            : `All your targets are spared. You may discard more cards. (${discardsPaid} discarded so far)`,
          instruction: 'Click a card in your hand to discard it.',
          eligibleIndices: abwerfbar(),
          cancellable: true,
          cancelLabel: 'Done',
        });
        if (!dRes || dRes.cancelled || dRes.cardName == null) break;
        // Ambush the Scout: das Fenster öffnet einmal, sobald er sich für das Abwerfen entschieden hat (wie Spike Trap) — negiert: kein Abwurf, nichts wird verschont.
        if (iter === 0 && await engine.checkHandInteractionReaction(oi, 'discard', { byPi: pi, count: 1, sourceName: CARD_NAME })) break;
        // ★ W74c: Boris darf den Abwurf (Kosten, „may discard any number") ignorieren. Verschont wird „that many" = so viele Ziele, wie Karten
        // abgeworfen wurden — bei Verzicht 0: es wird nichts verschont, die Wahl endet.
        if (await borisGegner(1)) break;

        const ok = await engine.actionDiscardHandCard(oi, dRes.cardName, dRes.handIndex, {
          source: CARD_NAME,
        });
        if (!ok) break;
        discardsPaid++;
        if (remaining.length === 0) continue;

        // Spare-target picker — non-cancellable; the discard already
        // committed.
        const sparePick = await engine.promptGeneric(oi, {
          type: 'cardGallery',
          // W16g (S02-07): gleichnamige Ziele muessen unterscheidbar bleiben — die Client-Antwort ist nur `{ cardName, source }`
          // (ohne Slot), also traegt `source` die Ziel-ID und `label` den Platz (v862-Muster, wie Great Offensive).
          cards: remaining.map(t => {
            const inst = t.kind === 'hero' ? null : engine.cardInstances.find(c => c.id === t.instId);
            const hostName = engine.gs.players[inst ? engine.physicalSide(inst) : t.physOwner]?.heroes?.[t.heroIdx]?.name || '';
            const kurz = hostName.split(',')[0].split(' ').slice(-1)[0] || `Hero ${t.heroIdx + 1}`;
            return {
              name: t.cardName, source: t.id,
              label: t.kind === 'hero' ? 'Hero' : `${kurz} · ${t.slotIdx + 1}`,
              heroIdx: t.heroIdx,
            };
          }),
          title: CARD_NAME,
          description: `Choose a target to spare from ${VOLLEY_DAMAGE} damage.`,
          confirmLabel: '🛡️ Spare',
          confirmClass: 'btn-success',
          cancellable: false,
        });
        if (!sparePick?.cardName) break;
        // Match by name AND slot to avoid picking a duplicate-named
        // creature that was already spared.
        const matchedSpare = remaining.find(t => t.id === sparePick.source)   // W16g (S02-07): eindeutig ueber die Ziel-ID
          || remaining.find(t => t.cardName === sparePick.cardName);
        if (matchedSpare) sparedIds.add(matchedSpare.id);
      }
      });

      engine.log('laser_volley_resolve', {
        player: ps.username, opponent: ops.username,
        discardedToSpare: discardsPaid, totalTargets: targets.length,
      });

      // Pre-check the AoE surprise window across every UNSPARED hero
      // target. A Spike Trap (or any other surprise that returns
      // `effectNegated`) on ANY of the heroes Laser Volley is about to
      // hit must fizzle the entire spell — not just the damage on the
      // single trapped Hero. Without this pre-check, the per-target
      // `actionDealDamage` below would only catch the negation locally
      // (skipping that one damage), letting the rest of the volley
      // continue and hit the other targets.
      //
      // Spared targets are excluded — opp already paid a discard cost
      // to dodge, so they shouldn't get a free surprise window on top
      // of the dodge.
      const unsparedHeroTargets = targets
        .filter(t => t.kind === 'hero' && !sparedIds.has(t.id))
        .map(t => ({
          type: 'hero', owner: t.physOwner, heroIdx: t.heroIdx, cardName: t.cardName,
        }));
      if (unsparedHeroTargets.length > 0 && !idaEinzel) {
        if (ctx.card) ctx.card._isAoeCheck = true;
        const surpriseResult = await engine._checkSurpriseWindow(
          unsparedHeroTargets, ctx.card, { damageType: 'destruction_spell' }
        );
        if (ctx.card) delete ctx.card._isAoeCheck;
        if (surpriseResult?.effectNegated) {
          gs._spellNegatedByEffect = true;
          engine.log('laser_volley_negated', {
            player: ps.username, opponent: ops.username,
          });
          engine.sync();
          return;
        }
        // Mark these heroes as already-surprise-checked so the per-
        // target `actionDealDamage` below doesn't re-open the window.
        if (!gs._surpriseCheckedHeroes) gs._surpriseCheckedHeroes = new Set();
        for (const t of unsparedHeroTargets) {
          gs._surpriseCheckedHeroes.add(`${t.owner}-${t.heroIdx}`);
        }
      }

      // Bild (Spielgestalter 23.12.2026, aus dem Werbefilm; Client app-fx-137): EIN Ereignis mit allen Zielen. Um den Wirker laden sich rote Kugeln auf, vor den verschonten Zielen
      // (`spared`) baut sich ein Schild auf, an dem ihr Laser abprallt. Der Schaden fällt, sobald die Strahlen eingeschlagen haben.
      engine._broadcastEvent('play_laser_volley', {
        from: { owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx, zoneSlot: -1 },
        targets: targets.map(t => {
          const inst = t.kind === 'creature' ? engine.cardInstances.find(c => c.id === t.instId) : null;
          return { owner: t.kind === 'hero' ? t.physOwner : (inst ? engine.physicalSide(inst) : oi), heroIdx: t.heroIdx, zoneSlot: t.kind === 'creature' ? t.slotIdx : -1, spared: sparedIds.has(t.id) };
        }),
      });
      await engine._delay(TREFFER_MS + FOLGE_MS * (targets.length - 1));

      // Pre-damage post-target hand-reaction window — one consolidated
      // prompt per source for Sculpture Guards / Spectral Armor / etc.
      // covering every unspared target.
      {
        const source = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
        const allUnspared = targets
          .filter(t => !sparedIds.has(t.id))
          .map(t => t.kind === 'hero'
            ? { type: 'hero', owner: t.physOwner, heroIdx: t.heroIdx, cardName: t.cardName }
            : { type: 'creature', owner: t.physOwner, heroIdx: t.heroIdx, slotIdx: t.slotIdx, cardName: t.cardName });
        const _negR = idaEinzel ? null : await engine.preDamageMultiTargetWindow(source, allUnspared);
        // Full-negate reaction (Storm Ring / Invisibility Cloak): bail
        // before any damage so the whole Spell is negated.
        if (_negR?.effectNegated) return;
      }

      // Deal 200 to every unspared target. Skip-reaction-check so a
      // single Spell doesn't open multiple nested counter windows
      // — Spike Trap / Anti-Magic etc. already ran in the chain.
      // ★ v1043 („Interference"): EIN Schlag auf mehrere Ziele —
      // gezaehlt wird die ECHTE Zielmenge (verschonte zaehlen nicht).
      // ★★ v1185: Klammer meldet zusaetzlich die Kreaturen an das
      // Anti-AoE-Fenster (Deepsea Idol) — verschonte zaehlen auch dort
      // nicht mit.
      // Redirecting Aura: eigene Trefferschleife, also hier fragen; das neue Ziel steht danach zweimal in der Liste.
      const treffer = targets.filter(t => !sparedIds.has(t.id)).map(t => (t.kind === 'hero'
        ? { type: 'hero', owner: t.physOwner, heroIdx: t.heroIdx, t }
        : { type: 'creature', inst: engine.cardInstances.find(c => c.id === t.instId), t }));
      if (!idaEinzel) await engine.flaecheUmleiten({ name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi }, treffer, 'destruction_spell');
      await engine.beginAoeStrike(treffer.length, {
        creatures: targets
          .filter(t => !sparedIds.has(t.id) && t.kind === 'creature')
          .map(t => engine.cardInstances.find(c => c.id === t.instId))
          .filter(Boolean),
        heroes: targets.filter(t => !sparedIds.has(t.id) && t.kind === 'hero').map(t => ({ owner: t.physOwner, heroIdx: t.heroIdx })),   // W78 (Pythia): Helden, die dieser Schlag faellt, sind todgeweiht
        source: { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
        amount: VOLLEY_DAMAGE, type: 'destruction_spell', sourceOwner: pi,
      });
      try {
      for (const { t } of treffer) {
        const source = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
        if (t.kind === 'hero') {
          const hero = gs.players[t.physOwner]?.heroes?.[t.heroIdx];
          if (hero?.name && hero.hp > 0) {
            await engine.actionDealDamage(source, hero, VOLLEY_DAMAGE, 'destruction_spell', {
              _skipReactionCheck: true,
            });
          }
        } else if (t.kind === 'creature') {
          const inst = engine.cardInstances.find(c => c.id === t.instId);
          if (inst) {
            await engine.actionDealCreatureDamage(
              source, inst, VOLLEY_DAMAGE, 'destruction_spell',
              { sourceOwner: pi, _skipReactionCheck: true },
            );
          }
        }
      }
      } finally {
        await engine.endMultiHit();
      }

      engine.sync();
    },
  },
};
