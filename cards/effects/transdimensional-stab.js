// ═══════════════════════════════════════════
//  CARD EFFECT: "Transdimensional Stab"
//  Attack (Fighting Lv3, Normal)
//
//  Choose a target and deal damage equal to the attacker's Attack
//  stat to it. Your opponent must discard 1 card from their hand
//  for every 50 damage this Attack deals. If your opponent would
//  have no cards in their hand after this Attack resolved, negate
//  this Attack.
//
//  Hand-empty negation timing:
//    The opponent's hand size can change in the reaction-chain
//    window between Stab's activation and its resolution (Wisdom
//    costs paid by the caster, opp's reactions discarding their
//    own cards, draws from intermediate triggers, …). The card
//    text says to compare the projected discard count to the
//    opponent's CURRENT hand size DIRECTLY before the Attack
//    resolves — so the check happens after `promptDamageTarget`
//    returns (the engine's `_checkPostTargetHandReactions` window
//    has already resolved by then) and BEFORE `actionDealDamage`
//    is called.
//
//    Per the rule "cards already marked for discarding do not
//    count": the engine splices cards out of hand at the moment
//    they're committed (force-discard prompts, Wisdom costs,
//    self-mill, …), so `ps.hand.length` at this point already
//    reflects every committed-but-not-yet-finalised consumption.
//    No special bookkeeping needed.
//
//  „This Attack deals": der insgesamt zugefügte Schaden, auch wenn er
//  aufgeteilt wird (Johanna …; `engine.schadensKonto`, Entscheidung 214,
//  Spielgestalter 26.12.2026).
//
//  Damage stat:
//    Card text reads "the attacker's Attack stat", which is the
//    current ATK (`hero.atk`) including Equipment / aura buffs —
//    NOT `hero.baseAtk`. Quick Attack explicitly says "Base
//    Attack stat" and uses `baseAtk`; the absence of "Base" here
//    is intentional.
//
//  Negation decision:
//    The check compares the PRE-damage attacker's ATK / 50 against
//    the opponent's hand size. Damage modifiers that fire INSIDE
//    `actionDealDamage` (Spectral Armor halve, Cloudy multiplier,
//    Smug Coin save, …) can reduce the actual dealt amount AFTER
//    this point, so the post-damage discard count may end up
//    smaller than the pre-damage projection. That's fine — the
//    text gates negation on what the Attack WOULD do, not what it
//    ends up doing.
// ═══════════════════════════════════════════

const { einmalJeAttack } = require('./_second-target-shared');
const CARD_NAME = 'Transdimensional Stab';
const DAMAGE_PER_DISCARD = 50;

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (Zusatzwirkung nur bei tatsächlichem Schaden — unter der Sperre trifft nichts davon ein) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'spectral_armor' }, impactMs: 260,
  },

  requiresTarget: true,

  hooks: {
    onPlay: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const ps      = gs.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      const hero    = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;

      const damage = hero.atk || 0;

      // ── Target selection (post-target reaction window runs inside) ──
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: damage,
        title: CARD_NAME,
        description: `Deal ${damage} damage to a target.`,
        confirmLabel: `🌀 Stab! (${damage})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => !(t.type === 'hero' && t.owner === (ctx.cardHeroOwner ?? pi) && t.heroIdx === heroIdx),   // der Angreifer ist kein Ziel seiner Attack
      });
      if (!target) return;
      const oi = engine.opponentOf(pi);   // erst nach der Zielwahl: im Skill Test ist „your opponent" der Besitzer des Ziels
      const ops = gs.players[oi];

      // ── Hand-empty negation gate ──
      // Resolved AFTER `promptDamageTarget` (so all post-target
      // reactions / Wisdom costs / chain-link discards have already
      // settled). Spielgestalter 23.12.2026: gerechnet wird mit dem WIRKLICHEN Schaden (nach allen Änderungen, höchstens die Rest-HP des Ziels) — der steht erst im
      // Schadensweg fest, darum fragt ihn dort `schadensTor`. Eine leere Hand ist schon hier entschieden.
      const negieren = async (projectedDiscardCount) => {
        const oppHandSize = (ops?.hand || []).length;
        // Negate: the discard would empty (or already-empty) opp's
        // hand. No damage, no discard, no afterSpellResolved (the
        // standard `_spellNegatedByEffect` gate at server.js's
        // doPlaySpell skips that hook for negated spells).
        gs._spellNegatedByEffect = true;
        engine.log('transdimensional_stab_negated', {
          attacker: hero.name,
          opp:      ops?.username,
          handSize: oppHandSize,
          discardCount: projectedDiscardCount,
        });
        engine._broadcastEvent('play_zone_animation', {
          type: 'spectral_armor',
          owner: target.owner, heroIdx: target.heroIdx,
          zoneSlot: target.type === 'hero' ? -1 : (target.slotIdx ?? -1),
        });
        engine.sync();
        await engine._delay(380);
      };
      const wirftAb = einmalJeAttack(ctx, 'abwurf', { nurFragen: true });   // Definitely not Andras: ein Abwurf je Attack (Nr. 97)
      if (wirftAb && !(ops?.hand || []).length) return negieren(0);

      // ── Deal damage ──
      // Pre-resolution hook (Doq's guess, future "when this Hero
      // attacks" effects) fires AFTER target pick + negation gate but
      // BEFORE the animation + damage. Placed after the hand-empty
      // gate so Doq doesn't fire on a negated attack. Listeners may
      // mutate the about-to-deal damage.
      const source = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi, usesHeroAtk: true };   // Als Befund 29.9.: Brettseite des Angreifers
      const finalDmg = await engine._fireAttackDeclare(source, target, () => hero.atk || 0);

      const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('play_zone_animation', {
        type: 'critical_slash', owner: target.owner,
        heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
      });
      await engine._delay(380);

      // Es zählt der INSGESAMT zugefügte Schaden, auch ein umgeleiteter Teil (Johanna, Bubbles …; Entscheidung 214, Spielgestalter 26.12.2026). Der umgeleitete Teil kommt zuerst: schon er
      // fragt mit dem Rest am gewählten Ziel, ob die Attack negiert wird; danach steht die Antwort fest.
      let dealt = 0, echt = 0, gesamt = 0, entschieden = false, abgelehnt = false;
      const tor = (summe) => {
        if (!entschieden) {
          entschieden = true; gesamt = summe;
          abgelehnt = wirftAb && (ops?.hand || []).length <= Math.floor(summe / DAMAGE_PER_DISCARD);
        }
        return !abgelehnt;
      };
      const konto = engine.schadensKonto(source, (teil, rest) => tor(teil + rest));
      const schadensTor = (betrag) => { echt = betrag; return tor(betrag + konto.umgeleitet); };
      if (target.type === 'hero') {
        const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          const r = await engine.actionDealDamage(source, tgtHero, finalDmg, 'attack', { schadensTor });
          dealt = r?.dealt ? echt : 0;   // Overkill zählt nicht für den Abwurf (Spielgestalter 23.12.2026)
        }
      } else if (target.cardInstance) {
        const r = await engine.actionDealCreatureDamage(
          source, target.cardInstance, finalDmg, 'attack',
          { sourceOwner: pi, canBeNegated: true, schadensTor },
        );
        dealt = r?.dealt ? echt : 0;
      }
      if (abgelehnt) return negieren(Math.floor(gesamt / DAMAGE_PER_DISCARD));
      dealt += konto.umgeleitet;

      // ── Force-discard based on ACTUAL damage dealt ──
      // Card text says "for every 50 damage this Attack deals" —
      // post-damage value (after Spectral Armor halve, Cloudy
      // multiplier, etc.). This may be fewer cards than the
      // negation gate's projected count, which is correct: the
      // negation is a pre-damage gate, the discard is a post-damage
      // payoff.
      const actualDiscardCount = Math.floor(dealt / DAMAGE_PER_DISCARD);
      if (wirftAb && actualDiscardCount > 0 && (ops?.hand?.length || 0) > 0) {
        einmalJeAttack(ctx, 'abwurf');
        await engine.actionPromptForceDiscard(oi, actualDiscardCount, {
          title: CARD_NAME, source: CARD_NAME,
        });
      }

      engine.log('transdimensional_stab', {
        attacker: hero.name,
        target:   target.cardName,
        damage:   dealt,
        discards: wirftAb ? actualDiscardCount : 0,
      });
      engine.sync();
    },
  },
};
