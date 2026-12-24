// ═══════════════════════════════════════════
//  CARD EFFECT: "Mirjam, the Fallen Cute Angel"
//  Hero — 400 HP, 40 ATK. Starting abilities:
//  Charme, Terror.
//
//  Three passive effects, all keyed on Mirjam's
//  own hero zone:
//
//   1) Whenever Mirjam takes damage, permanently
//      increase her ATK by the damage amount.
//      Hooks `afterDamage`, filters to her own
//      hero object (cardOriginalOwner + heroIdx
//      so the rule survives hero theft), reads
//      `ctx.amount` (post-shield, pre-realDealt-
//      capping — matches the standard Lizbeth /
//      Brachion `ctx.amount` convention), and
//      mutates `hero.atk` directly. Broadcasts
//      `fighting_atk_change` so the UI flashes
//      the ATK gain like any Fighting bump.
//
//      Dead-hero filter (`hero.hp <= 0`) is the
//      engine's runHooks filter — if a damage
//      hit kills Mirjam, her own listener is
//      already filtered out before this handler
//      runs. No `_bypassDeadHeroFilter` opt-in
//      because the post-mortem ATK bump is
//      moot anyway.
//
//   2) `canPlayCard` blocks every Attack-card
//      play from Mirjam's column past the first
//      per turn. Counts via `onActionUsed`
//      (fires for both standard and additional-
//      action paths). Per-turn counter lives on
//      the hero object as `_mirjamAttacksUsed`
//      so it travels with Mirjam across control
//      changes (steals can't reset the cap).
//
//      ★ v1465 (Als Befund 27.9.: „Wird Mirjam
//      wiederbelebt, kann sie danach nicht
//      angreifen"). Der Zaehler wurde bis hier in
//      `onTurnStart` zurueckgesetzt — aber die
//      Engine laesst Hooks TOTER Helden aus
//      (`hero.hp <= 0`, Filter in runHooks). Lag
//      Mirjam zu Beginn ihres Zuges tot da, blieb
//      der Zaehler aus ihrem letzten Angriff
//      stehen; `actionReviveHero` setzt nur HP und
//      Status zurueck. In ihrem Wiederbelebungszug
//      galt das Angriffs-Limit damit als schon
//      verbraucht.
//      Jetzt traegt der Zaehler den Zug, in dem er
//      zaehlt (`_mirjamAttackTurn` = `gs.turn`),
//      und gilt nur in genau diesem Zug. Kein
//      Reset-Hook mehr, der ausfallen kann. Wer im
//      selben Zug angreift, stirbt und
//      wiederbelebt wird, bleibt gesperrt — das
//      eine Attack dieses Zuges ist verbraucht.
//
//      Bonus-action Attacks count too — the cap
//      is a HARDER ceiling than the standard
//      1-action-per-turn rule, so Coffee / Psychic
//      Scout / Ghuanjun combo can't lift it.
//      ★ W35a: gezählt wird über `onEffectCountedAsArt`
//      (`engine.zaehleAlsArt`), nicht mehr über
//      `onActionUsed` — so zählen auch inhärente
//      Zusatzaktionen (Quick Attack), negierte
//      Attacks und Sofort-Güsse (s. Hook unten).
//
//   3) „HP cannot be healed in any way" — der
//      Vertrag `hpCannotBeHealed` (v1467). Die
//      Engine fragt ihn an EINER Stelle
//      (`_heroHealBlocked`, dieselbe wie Curse
//      of Aging): normale Heilung fizzelt,
//      Wiederbelebungen, die heilen (Cheat Chair,
//      Elixir of Immortality, Hymn of Rebirth,
//      Soul Transmigration Ritual, Reincarnation,
//      Trial of Coolness), bieten Mirjam gar
//      nicht erst an bzw. verpuffen. Bis v1466
//      sass die Sperre in einem eigenen
//      `beforeHeroEffect`-Hook — der deckte nur
//      `actionHealHero` ab, Cheat Chair kam
//      daran vorbei (Als Befund 27.9.).
//      Wiederbelebung MIT FESTEN HP (Resuscitation
//      Potion, Golden Ankh …) heilt nicht und
//      bleibt moeglich; `increaseMaxHp` erhoeht
//      nur („they can still be increased").
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Mirjam, the Fallen Cute Angel';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)

module.exports = {
  activeIn: ['hero'],
  bypassDeadHeroFilterHooks: ['afterDamage'],   // auch der tödliche Treffer erhöht ihre ATK (dauerhaft)

  // „This Hero's HP cannot be healed in any way" — s. Kopf, Punkt 3.
  hpCannotBeHealed: true,

  /**
   * Block additional Attacks beyond the first per turn — applies in
   * canPlayCard so the play option is greyed out in hand even when
   * a bonus-action grant (Coffee, Psychic Scout, Ghuanjun combo, …)
   * would otherwise lift the standard 1-per-turn ceiling.
   *
   * `gs.players[pi].heroes[heroIdx]` is the hero whose column the
   * card would resolve on. The cap belongs to the hero itself, so
   * we look it up directly rather than going through ctx (canPlayCard
   * is called with raw args, not a context).
   */
  canPlayCard: (gs, pi, heroIdx, cardData, _engine) => {
    if (!hasCardType(cardData, 'Attack')) return true;
    // Styx 28.9.: die Engine ruft teils mit dem Kontrolleur statt der
    // Brettseite — steht dort nicht Mirjam, ist sie der geliehene Held
    // der Gegenseite mit demselben Index.
    let hero = gs.players[pi]?.heroes?.[heroIdx];
    if (!hatEffekt(hero, CARD_NAME)) {
      const fremd = (gs.players || []).map(p => p?.heroes?.[heroIdx])
        .find(h => hatEffekt(h, CARD_NAME) && h.charmedBy === pi);
      if (fremd) hero = fremd;
    }
    if (!hero) return true;
    const seite = (gs.players || []).findIndex(p => p?.heroes?.[heroIdx] === hero);
    if (_engine?.heldKarteLaeuft?.(seite, heroIdx, 'Attack')) return false;   // die gerade laufende Attack (Reaction-Attack mitten darin)
    // Nur ein Zaehler aus DIESEM Zug sperrt (v1465, siehe Kopf).
    if (hero._mirjamAttackTurn !== gs.turn) return true;
    return (hero._mirjamAttacksUsed || 0) < 1;
  },

  hooks: {
    /**
     * Damage-to-ATK conversion. Mutates hero.atk directly + the
     * standard `fighting_atk_change` broadcast for the UI bump
     * (mirrors Nero Zira's pattern at nero-zira-the-mastermind.js:74).
     */
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const target = ctx.target;
      if (!target || target.hp === undefined) return; // creature target — skip

      // Locate the damaged hero's pi/heroIdx by physical column.
      const gs = engine.gs;
      let tgtPi = -1, tgtHi = -1;
      for (let p = 0; p < engine.playerCount(); p++) {
        const heroes = gs.players[p]?.heroes || [];
        for (let h = 0; h < heroes.length; h++) {
          if (heroes[h] === target) { tgtPi = p; tgtHi = h; break; }
        }
        if (tgtPi >= 0) break;
      }
      if (tgtPi < 0 || tgtHi < 0) return;
      // Must be THIS Mirjam — `cardOriginalOwner` so the rule
      // survives theft (Mirjam stays physically in her original
      // column even when controlled by the opponent).
      if (tgtPi !== ctx.cardOriginalOwner) return;
      if (tgtHi !== ctx.cardHeroIdx) return;

      const amount = ctx.realDealt ?? ctx.amount ?? 0;   // „by the same amount": der wirklich erlittene Schaden (tödlicher Treffer: nur die Rest-HP, wie Smugness)
      if (amount <= 0) return;
      // Auch tödlicher Schaden zählt (Guardian Angel rettet sie, Wiederbelebung holt sie mit der höheren ATK zurück) — `bypassDeadHeroFilterHooks` oben.

      // W54a: DAUERHAFTER Zuwachs ueber den Baustein (Trichter: Fluch-Zwischenspeicher, ATK-Auren, Anzeige; Buchfuehrung hero.permAtkDelta ueberlebt Aufstieg/Abstieg).
      // Vorher direkt `target.atk += amount` — am Trichter vorbei (unter Fluch wuchs die sichtbare ATK trotz „always 0").
      engine.actionPermAtk(target, tgtPi, tgtHi, amount, CARD_NAME);
      engine.log('mirjam_atk_gain', {
        hero: target.name, amount, newAtk: target.atk,
      });
      engine.sync();
    },

    /**
     * ★ W35a (Al, 22.10.2026, Frage 4: „‚Can never use more than 1 Attack per turn' ist ziemlich eindeutig"): der Zähler hing bis hier an `onActionUsed` — und der feuert nur für
     * Attacks, die die normale/zusätzliche Aktion verbrauchen. Inhärente Zusatzaktionen (Quick Attack als „first Attack", Amazing Finding, Muscle Training, Vengeful Attack, die
     * Berserk-Attack), negierte Attacks und Sofort-Güsse (Guardian Beast Hu, Coffee, Elixir of Rage, Nieht, Love Shot …) übergingen den Zähler; danach konnte Mirjam noch eine Attack
     * spielen. Jetzt zählt EINE Stelle jede Attack: `engine.zaehleAlsArt('attack')` (aus `doPlaySpell`, `_castSpellImmediately`, `alsAttackKette` …) meldet `onEffectCountedAsArt` —
     * kein `onActionUsed`-Zähler mehr (sonst würde doppelt gezählt). Das ist der EINE Attack-Zähler (W34a: Effekte, die als Attack ZÄHLEN [Gegenstandseffekte, Greatmaw …];
     * W35a: auch jede gespielte Attack-KARTE, `ctx.karte`) — `canPlayCard` sperrt danach jede weitere Attack (Karte oder als Attack zählender Effekt).
     */
    onEffectCountedAsArt: async (ctx) => {
      if (ctx.art !== 'attack') return;
      if (ctx.ohneLimit) return;   // Spielgestalter 16.12.2026: Clash-/Duel-Schläge lösen „performs an Attack" aus, zählen aber nicht fürs Limit
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== (ctx.cardHeroOwner ?? ctx.cardOriginalOwner)) return;
      const hero = ctx.attachedHero;
      if (!hero) return;
      const turn = ctx._engine.gs.turn;
      if (hero._mirjamAttackTurn !== turn) {
        hero._mirjamAttackTurn = turn;
        hero._mirjamAttacksUsed = 0;
      }
      hero._mirjamAttacksUsed += 1;
    },
  },
};
