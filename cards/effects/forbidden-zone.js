// ═══════════════════════════════════════════
//  CARD EFFECT: "Forbidden Zone"
//  Spell (Decay Magic Lv3, Normal) — Banned base
//
//  Inflict 50 damage to all targets your opponent
//  controls. Heroes hit by this Spell cannot
//  perform an Action and Creatures have their
//  effects negated until the end of your
//  opponent's turn. This counts as a negative
//  status effect. Delete this card.
//
//  Implementation
//  ──────────────
//  • Targets: every alive opp Hero + every opp
//    Creature in support zones. Cardinal Beasts
//    and other generically-immune Creatures are
//    skipped via the engine's existing creature
//    damage / status guards.
//  • Damage: 50 destruction_spell on each target,
//    in turn-player order so on-damage hooks
//    settle deterministically.
//  • Hero lockout: applied as the new 'bound'
//    status — a negative status that ONLY blocks
//    Actions (spell/attack/creature plays,
//    ability-action activations, hero-effect
//    activations). Unlike Stunned, Bound does
//    NOT silence the hero's hooks: their
//    abilities, hero passives, and creature
//    effects keep firing. Expires at the start
//    of the caster's NEXT-NEXT turn — i.e.
//    through the caster's remaining turn, the
//    opponent's full turn, then lifts when the
//    caster's next turn begins. Matches "until
//    the end of your opponent's turn".
//  • Creature negation: actionNegateCreature
//    with the same expiry. The engine's buff
//    expiry pass already auto-clears the
//    `negated` counter when the buff lifts, so
//    no custom cleanup hook is needed.
//  • Deletion: the spell prevents the standard
//    "send to discard" via `_spellPlacedOnBoard`
//    and routes itself into the deletedPile.
//  • Animation (Al, 2.12.2026): Pixelart-Brett-
//    Animation `forbidden_zone` — eine Kugel
//    dunkler Energie fliegt vom Wirker in die
//    Gegnerseite, eine Zone aus dunkler Energie
//    verschlingt die GANZE Seite (`regionOwner`),
//    um jedes Ziel zieht sich ein Ring zusammen.
//    Der Schaden landet erst, wenn die Seite
//    verschlungen ist (ANIM_TREFFER_MS — die
//    Animation platzt dann an jedem Ziel auf).
//    Ersetzt den roten Vollbild-Schleier
//    (`forbidden_zone_overlay`).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Forbidden Zone';
const DAMAGE    = 50;
const ANIM_MS          = 2350;   // Laenge der Animation `forbidden_zone` (app-board.jsx: ENDE 2300 + Rand)
const ANIM_TREFFER_MS  = 1150;   // die Zone hat die Seite verschlungen, der Splitterstoss an jedem Ziel (app-board.jsx: TREFFER)

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  activeIn: ['hand'],
  // Engine routes hand-reaction windows by this flag, but the standard
  // doPlaySpell path doesn't honour it — see the manual deletedPile
  // routing in onPlay below. The flag is kept on the script for
  // documentation + parity with similar one-shot delete spells.
  deleteOnUse: true,

  hooks: {
    onPlay: async (ctx) => {
      const engine   = ctx._engine;
      const gs       = engine.gs;
      const pi       = ctx.cardOwner;
      const heroIdx  = ctx.cardHeroIdx;
      const ps       = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const oppIdx = engine.opponentOf(pi);
      const oppPs  = gs.players[oppIdx];
      if (!oppPs) { gs._spellCancelled = true; return; }

      // ── Step 2: snapshot opp targets BEFORE any damage so on-death
      //         cascades don't shorten the list mid-iteration. ──
      const cardDB = engine._getCardDB();
      const heroTargets = [];
      // Kontrolle statt Seite (Styx 28.9.) — „all targets your opponent
      // controls"; `owner` = physische Spalte des Helden.
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oppIdx)) {
        if (!h?.name || h.hp <= 0) continue;
        heroTargets.push({ owner: physOwner, heroIdx: hi });
      }
      const creatureTargetIds = [];
      for (const inst of engine.cardInstances) {
        if ((inst.controller ?? inst.owner) !== oppIdx || inst.zone !== 'support') continue;   // Kontrolle statt Seite
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        creatureTargetIds.push(inst.id);
      }

      // Common expiry stamp for the lockout/negation: at the start of
      // caster's NEXT-NEXT turn (turn N → N+2). That spans the
      // caster's current turn + the opponent's full turn before
      // lifting. Engine's processStatusExpiry runs at PHASE.START.
      const expiresAtTurn    = gs.activePlayer === pi ? gs.turn + 2 : gs.turn + 1;   // im Zug des Gegners gewirkt (Magic Mirror): die Zugnummer verschiebt sich um eins
      const expiresForPlayer = pi;

      // AoE-Prinzip (markieren/Immunität → reagieren → wirken → Tode): EIN zentraler
      // Schlag. Surprises/Hand-Reaktionen reagieren VOR dem ersten Schaden; wird die
      // Quelle negiert (Storm Ring / Invisibility Cloak / Frost Rune …), trifft sie
      // NIEMANDEN — kein Schaden, keine Bound-Sperre, keine Kreaturen-Negation.
      const quelle = { name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
      const ziele = [];
      for (const t of heroTargets) {
        const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
        if (h?.name && h.hp > 0) ziele.push({ type: 'hero', owner: t.owner, heroIdx: t.heroIdx });
      }
      for (const id of creatureTargetIds) {
        const inst = engine.cardInstances.find(c => c.id === id);
        if (inst && inst.zone === 'support') ziele.push({ type: 'creature', inst });
      }
      // „…and all associated effects": wo der Schaden vollständig verpufft (Spectral Armor,
      // Anti Magic …), entfällt auch der Zusatz — erkannt am unveränderten HP-Stand.
      // Nie getroffene Kreaturen haben noch kein `currentHp` — Rueckfall auf die gedruckten HP (S02-09)
      const kreaturHp = (inst) => inst.counters?.currentHp ?? (engine.getEffectiveCardData(inst) || cardDB[inst.name])?.hp ?? 0;
      const hpVorher = new Map();
      for (const z of ziele) {
        if (z.type === 'hero') hpVorher.set(`h${z.owner}-${z.heroIdx}`, gs.players[z.owner]?.heroes?.[z.heroIdx]?.hp);
        else hpVorher.set(`c${z.inst.id}`, kreaturHp(z.inst));
      }
      const res = await engine.dealDamageToTargets({ ...quelle, cardInstance: ctx.card }, ziele, {
        damage: DAMAGE, damageType: 'decay_spell', sourceName: CARD_NAME,
        istFlaeche: true, hitDelay: 0,
        // Die Zone aus dunkler Energie verschlingt die Gegnerseite (Pixelart, app-board.jsx `forbidden_zone`) — erst NACH den
        // Reaktionsfenstern (negiert = keine Zone), der Schaden landet, wenn die Seite verschlungen ist.
        vorTreffer: async ({ heroes, creatures }) => {
          engine._broadcastEvent('play_zone_animation', {
            type: 'forbidden_zone', zoneType: 'board', owner: oppIdx, heroIdx: -1, zoneSlot: -1,
            duration: ANIM_MS, regionOwner: oppIdx,
            originOwner: ctx.cardHeroOwner ?? pi, originHeroIdx: heroIdx, originFallback: true,
            targets: [
              ...heroes.map(h => ({ owner: h.owner, heroIdx: h.heroIdx })),
              ...creatures.filter(Boolean).map(c => ({ owner: engine.physicalSide(c), heroIdx: c.heroIdx, zoneSlot: c.zoneSlot, cardName: c.name })),
            ],
          });
          await engine._delay(ANIM_TREFFER_MS);
        },
        wirkung: async () => {
          for (const z of ziele) {
            if (z.type === 'hero') {
              const hero = gs.players[z.owner]?.heroes?.[z.heroIdx];
              if (!hero || hero.hp <= 0) continue;
              if (!(hero.hp < hpVorher.get(`h${z.owner}-${z.heroIdx}`))) continue;   // Schaden verpufft
              await engine.addHeroStatus(z.owner, z.heroIdx, 'bound', {
                appliedBy: pi, expiresAtTurn, expiresForPlayer, _skipReactionCheck: true,
              });
            } else {
              const stillOn = engine.cardInstances.find(c => c.id === z.inst.id);
              const hpJetzt = stillOn ? kreaturHp(stillOn) : 0;
              if (!stillOn || stillOn.zone !== 'support' || hpJetzt <= 0) continue;
              if (!(hpJetzt < hpVorher.get(`c${z.inst.id}`))) continue;           // Schaden verpufft
              if (!engine.canApplyCreatureStatus(stillOn, 'negated')) continue;
              await engine.actionNegateCreature(stillOn, CARD_NAME, { expiresAtTurn, expiresForPlayer, cleansable: true });   // „This counts as a negative status effect."
            }
          }
        },
      });
      if (res?.cancelled) return;

      // ── Step 5: route the spell into the deleted pile ──
      // Block the standard discard-pile routing in server.js. The flag
      // is consumed there, the engine's own `_untrackCard` is bypassed
      // when `_spellPlacedOnBoard` is set, so we handle untracking
      // ourselves here.
      gs._spellPlacedOnBoard = true;
      engine.legeInStapel(engine.handKartenBesitzerPs(ps, CARD_NAME), 'deleted', CARD_NAME);   // W64c: Loeschstapel des permanenten Besitzers (gestohlene Handkarte)
      engine._untrackCard(ctx.card.id);

      engine.log('forbidden_zone', {
        player: ps.username,
        heroesHit: heroTargets.length,
        creaturesHit: creatureTargetIds.length,
        expiresAtTurn,
      });

      engine.sync();
    },
  },
};
