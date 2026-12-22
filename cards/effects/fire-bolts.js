// ═══════════════════════════════════════════
//  CARD EFFECT: "Fire Bolts"
//  Spell (Destruction Magic Lv1)
//
//  1. Choose an enemy target → deal 100 damage.
//  2. Choose an own target → deal 50 recoil (DIREKT nach dem Schaden; W75a: bei einem
//     Zweitwurf — Bartas — nach dessen Schaden ein zweites Mal, mit neuer Zielwahl).
//
//  ENHANCED MODE (optional):
//  Requires: casting Hero has Destruction Magic
//  at level 3 (Performance counts) AND this is
//  the first Destruction Magic spell the player
//  uses this turn.
//
//  If enhanced: recoil becomes 200, but the spell
//  does NOT consume an Action.
//
//  When played in Main Phase via its own condition
//  (no external additional action), auto-enhances
//  (no prompt — it MUST be enhanced to play there).
//
//  When played in Action Phase with the Hero's normal
//  Main Action, the player is prompted to choose —
//  also as the FIRST Action of the Action Phase
//  (Spielgestalter 14.12.2026): „Yes" keeps the Main
//  Action unused, „No" pays it.
//  NOT offered (50 recoil) when the cast is paid by
//  another effect — Mission charge, Duigno/Zhigao
//  second Action, bonus slot, a grant, an immediate
//  action (Coffee) or any effect cast — or while
//  additional Actions are locked (Duigno, Mission):
//  `engine.zusatzaktionAngebotOffen`.
//
//  Both damage instances are type 'destruction_spell'.
// ═══════════════════════════════════════════

// ─── HELPERS ─────────────────────────────

const { inFlightSpellMultiset } = require('./_log-scan-shared.js');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');

/**
 * Caster-aware Destruction Magic level on a specific hero. Routes
 * through the engine helper so an active `gs._castSchoolOverride`
 * (Demon's Gate "as if Destruction Magic 3") wins over the host
 * hero's actual stack count. Falls back to a local inline count when
 * no engine reference is available (defensive — every live call site
 * passes the engine).
 */
function countDM(gs, playerIdx, heroIdx, engine) {
  if (engine?.effectiveSchoolLevelForCaster) {
    return engine.effectiveSchoolLevelForCaster('Destruction Magic', playerIdx, heroIdx);
  }
  const ps = gs.players[playerIdx];
  const abZones = ps?.abilityZones?.[heroIdx] || [];
  let count = 0;
  for (const slot of abZones) {
    if (!slot || slot.length === 0) continue;
    const base = slot[0];
    for (const card of slot) {
      if (card === 'Destruction Magic') count++;
      else if (card === 'Performance' && base === 'Destruction Magic') count++;
    }
  }
  return count;
}

/**
 * Check if any Destruction Magic spell has already been played
 * by this player this turn by scanning the action log.
 * Checks both normal spell_played and immediate_action entries.
 * Uses the engine's card DB to verify spell school.
 *
 * IN-FLIGHT-SCHUTZ: Bei LIVE-CPU-Plays feuert `maybeFireCpuRevealEarly`
 * den spell_played-Eintrag VOR der Effekt-Resolution (Ankündigung soll
 * der Animation vorauslaufen) — der Scan sah dadurch den Fire-Bolts-
 * Eintrag des EIGENEN, gerade laufenden Plays und meldete "nicht erster
 * DM-Spell" → 50 statt 200 Recoil trotz inhärentem Play (Als Bug-
 * Report; Menschen-Plays deferren das Reveal, MCTS-Rollouts überspringen
 * es — die Rollouts rechneten also mit 200, live passierten 50).
 * Fix: Einträge, deren Karte noch auf dem Resolving-Spell-Stack liegt
 * (in-flight, nicht fertig resolved), werden — von den NEUESTEN
 * Einträgen her attribuiert — übersprungen. Ein FRÜHERER, bereits
 * resolvedeter Fire Bolts dieser Runde ist dann nicht mehr auf dem
 * Stack und zählt korrekt weiter als "DM-Spell war schon dran".
 */
function isFirstDMSpellThisTurn(engine, playerIdx) {
  const currentTurn = engine.gs.turn;
  const playerName = engine.gs.players[playerIdx]?.username;
  const cardDB = engine._getCardDB();
  const inFlight = inFlightSpellMultiset(engine);
  // Rückwärts iterieren: die neuesten Log-Einträge gehören zu den
  // in-flight Casts und werden gegen das Multiset verrechnet.
  const entries = engine.actionLog;
  let sawEarlierDM = false;
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.turn !== currentTurn) continue;
    // ★ W34a (Al, 22.10.2026, Punkt 3): ein Effekt, der als Spell ZÄHLT (Alice: Destruction Magic), ist ein früherer Destruction-Magic-Spell dieses Zuges (`engine.zaehleAlsArt`).
    if (entry.type === 'effect_counted_as_spell') {
      if (entry.player === playerName && entry.school === 'Destruction Magic') { sawEarlierDM = true; break; }
      continue;
    }
    if (entry.type !== 'spell_played' && entry.type !== 'immediate_action') continue;
    if (entry.player !== playerName) continue;
    const cd = cardDB[entry.card];
    if (!cd || (cd.spellSchool1 !== 'Destruction Magic' && cd.spellSchool2 !== 'Destruction Magic')) continue;
    if (inFlight[entry.card] > 0) { inFlight[entry.card]--; continue; }
    sawEarlierDM = true;
    break;
  }
  return !sawEarlierDM;
}

/**
 * Check if enhanced mode conditions are met.
 */
function canEnhance(gs, engine, playerIdx, heroIdx) {
  return countDM(gs, playerIdx, heroIdx, engine) >= 3 && isFirstDMSpellThisTurn(engine, playerIdx);
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // ★ Spielgestalter 14.12.2026: die 200-Rückstoß-Wahl („you may …, and if you do, this counts as an additional Action") ist eine ausdrückliche, freiwillige
  // Zusatzaktion — sie gilt auch dann, wenn das Spiel sonst die Hauptaktion nähme (`engine.freiwilligeZusatzaktionGewaehlt`, CARD_API „Hauptaktion zuerst").
  freiwilligeZusatzaktion: true,
  // Ob sie als Zusatzaktion zählt, entscheidet erst eine Wahl beim Auflösen: vorher negiert kostet sie die Action (Engine: `zusatzaktionBeiNegationVerloren`, Spielgestalter 22.12.2026).
  zusatzaktionNachWahl: true,
  /**
   * Dynamic inherentAction — returns true only in Main Phase
   * when the casting hero meets the DM3 + first-DM-spell condition.
   * This allows Fire Bolts to self-provide as an additional action.
   * In Action Phase, always returns false (normal action play).
   * @param {object} gs - Game state
   * @param {number} playerIdx - Player index
   * @param {number} heroIdx - Casting hero index
   * @param {object} [engine] - Engine instance (for action log scan)
   */
  inherentAction(gs, playerIdx, heroIdx, engine) {
    const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;
    if (!isMainPhase) return false;
    if (countDM(gs, playerIdx, heroIdx, engine) < 3) return false;
    if (engine) return isFirstDMSpellThisTurn(engine, playerIdx);
    // Fallback without engine: conservative check via action log absence
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const oppIdx = engine.opponentOf(pi);

      // ── Step 1: Determine enhanced mode BEFORE targeting ──
      // Must check before promptDamageTarget, which fires the pending play log
      // (isFirstDMSpellThisTurn would see Fire Bolts itself and fail)
      // ★ W75a (Al): Zweitwurf (Bartas, Saya, Grisgar …) = dieselbe Karte, dieselbe Entscheidung. Die Frage „increase to 200" wird NICHT
      // erneut gestellt (die Karte liegt dann noch „in flight" und waere sonst wieder „erster Destruction-Zauber"). Der Rückstoß des
      // Zweitwurfs ist aber immer 50 (Spielgestalter 20.12.2026), auch wenn der Hauptwurf 200 gewählt hat.
      const zweitwurf = !!gs._bartasSecondCast;
      const enhancedAvailable = !zweitwurf && canEnhance(gs, engine, pi, heroIdx);
      let recoilDamage = 50;
      let enhanced = false;

      if (zweitwurf) {
        const vorher = engine._fireBoltsEntscheid;   // an der Engine, nicht im Spielzustand: ein Abbruch vor dem Commit darf nichts im Zustand hinterlassen (W66b)
        // Spielgestalter 20.12.2026: der zweite Rückstoß ist IMMER 50 — die 200 gelten nur für den Hauptwurf (sie bezahlen dessen Zusatzaktion).
        if (vorher && vorher.pi === pi && vorher.turn === gs.turn) enhanced = !!vorher.enhanced;
        recoilDamage = 50;
      } else if (enhancedAvailable) {
        const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;
        // ★ Spielgestalter 14.12.2026 („In beiden Fällen darf der 200er-Weg nicht möglich sein und der 50-Recoil-Weg wird angeboten — Fire Bolts kann sich dort nicht
        // selbst als additional casten, es wird von einem anderen Effekt gecastet."): wer bezahlt dieses Spiel? (`engine.spielBezahlung`, gestempelt von den Spielwegen)
        //   • Main Phase, Fire Bolts' EIGENE Bedingung (inhärent, keine Mission-Ladung) → 200 ohne Frage (nur so ist es dort spielbar);
        //   • sonst nur, wenn die normale Hauptaktion des Helden zahlt und keine Sperre (Duigno, Mission) eine Zusatzaktion verbietet → Frage
        //     (`engine.zusatzaktionAngebotOffen`, auch als erste Aktion der Action Phase);
        //   • bezahlt von einem anderen Effekt (Mission-Ladung, Zweitaktions-Zuschlag Duigno/Zhigao, Bonus-Platz, Gewährung, Sofort-/Effekt-Guss: Coffee, Chaos Magic …)
        //     oder unter einer Sperre → 50 Rückstoß, keine Frage.
        const bezahlung = engine.spielBezahlung?.(pi, 'Fire Bolts');
        const selbstBezahlt = isMainPhase && bezahlung?.quelle === 'inhaerent' && !bezahlung.mission;

        if (selbstBezahlt) {
          // Main Phase self-providing play → auto-enhanced (no prompt)
          enhanced = true;
          recoilDamage = 200;
        } else if (engine.zusatzaktionAngebotOffen?.(pi, heroIdx, 'Fire Bolts')) {
          // Action Phase or immediate action → prompt the player.
          // ★ Spielgestalter 14.12.2026 („soll die Additional-Version für 200 Recoil anbieten!"): AUCH als erste Aktion der Action Phase, wenn das Spiel sonst die
          // Hauptaktion nähme. „Hauptaktion zuerst" verhindert nur, dass eine VORGABE die zweite Aktion verschwendet; diese Wahl ist ausdrücklich und freiwillig
          // (`freiwilligeZusatzaktion` unten): „Ja" → Zusatzaktion, die Hauptaktion bleibt offen; „Nein" → die Hauptaktion zahlt.
          const confirmed = await engine.promptGeneric(pi, {
            type: 'confirm',
            title: 'Fire Bolts — Enhanced Mode',
            message: 'Increase recoil damage to 200 to make Fire Bolts an additional Action?',
            confirmLabel: '🔥 200 Recoil — Free Action!',
            cancelLabel: 'No (50 Recoil)',
            cancellable: true,
            // Two distinct effect paths: 200 recoil + free action vs
            // 50 recoil + standard action. Gerrymander redirects which
            // one opp takes.
            gerrymanderEligible: true,
            // CPU-Lernkanal „Kosten zahlen → Zusatzaktion" (Spielgestalter 14.12.2026): Schlüssel `Fire Bolts#Zusatzaktion`,
            // Lage-Tags `za:*` (macht 200 statt 50 beim Rückstoß-Ziel einen Unterschied? taugt die gesparte Aktion danach?).
            // Nur für CPU-Spieler; Menschen sehen die Frage unverändert.
            ...ZusatzaktionKosten.promptFelder(engine, pi, {
              karte: 'Fire Bolts', art: 'rueckstoss', basis: 50, erhoeht: 200, damageType: 'destruction_spell',
            }),
          });

          if (engine._confirmSaidYes(confirmed)) {
            enhanced = true;
            recoilDamage = 200;
          }
        }
        // sonst: von einem anderen Effekt bezahlt bzw. Zusatzaktionen gesperrt — 50 Rückstoß (s. o.)
      }
      if (!zweitwurf) engine._fireBoltsEntscheid = { pi, turn: gs.turn, enhanced, recoilDamage };   // fuer einen Zweitwurf (aufgeraeumt in `doPlaySpell`)

      // ── Step 2: Select enemy target and deal 100 damage ──
      const enemyTarget = await ctx.promptDamageTarget({
        side: 'enemy',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: 100,
        title: 'Fire Bolts',
        description: 'Choose an enemy target to deal 100 damage.',
        confirmLabel: '🔥 100 Damage!',
        confirmClass: 'btn-danger',
        cancellable: true,
      });

      if (!enemyTarget) return; // Cancelled or negated

      // Play fireball animation + deal damage
      if (enemyTarget.type === 'hero') {
        engine._broadcastEvent('play_zone_animation', {
          type: 'flame_strike', owner: enemyTarget.owner,
          heroIdx: enemyTarget.heroIdx, zoneSlot: -1,
        });
        await engine._delay(400);
        // Kontrolle statt Seite (Styx 28.9.): das Ziel kann physisch in
        // der eigenen Spalte stehen (vom Gegner kontrolliert) — also die
        // Spalte aus dem Ziel, nicht `oppIdx`.
        const hero = gs.players[enemyTarget.owner]?.heroes?.[enemyTarget.heroIdx];
        if (hero && hero.hp > 0) {
          await ctx.dealDamage(hero, 100, 'destruction_spell');
        }
      } else if (enemyTarget.type === 'equip') {
        engine._broadcastEvent('play_zone_animation', {
          type: 'flame_strike', owner: enemyTarget.owner,
          heroIdx: enemyTarget.heroIdx, zoneSlot: enemyTarget.slotIdx,
        });
        await engine._delay(400);
        const inst = enemyTarget.cardInstance || engine.cardInstances.find(c =>
          c.owner === enemyTarget.owner && c.zone === 'support' &&
          c.heroIdx === enemyTarget.heroIdx && c.zoneSlot === enemyTarget.slotIdx
        );
        if (inst) {
          await engine.actionDealCreatureDamage(
            { name: 'Fire Bolts', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
            inst, 100, 'destruction_spell',
            { sourceOwner: pi, canBeNegated: true },
          );
        }
      }

      engine.sync();
      await engine._delay(300);

      // ── Step 3: Recoil DIREKT nach dem Schaden (W75a) ──
      // „Then, choose a target you control and deal 50 damage to it." — je ein Recoil nach jedem Schaden, auch im Zweitwurf von
      // Bartas (wie bei Phoenix Tackle): Hauptwurf 100 → Recoil → Zweitwurf 100 → Recoil, jeweils mit eigener Zielwahl und
      // eigenem Betrag (Hauptwurf 50 oder 200, Zweitwurf immer 50). Vorher wurde EIN Recoil aufgeschoben und nach dem Zweitwurf
      // abgerechnet, der Zweitwurf selbst blieb ohne Recoil.
      await engine.resolveRecoil({
        cardName: 'Fire Bolts',
        ownerIdx: pi,
        heroIdx,
        damage: recoilDamage,
        enhanced,
        damageType: 'destruction_spell',
      });

      // ── Step 4: Set free action flag if enhanced ──
      // „this counts as an additional Action" gilt EINMAL (Hauptwurf); der Zweitwurf ist kein neues Ausspielen (v1277).
      if (enhanced && !zweitwurf) {
        gs._spellFreeAction = true;
      }

      // ── Step 4b: Sofort-Guss (Chaos-Diamond, Overflowing Chalice, Zusatzaktion …) ──
      // `resolveDeferredRecoil` ruft nur `doPlaySpell` auf — `_castSpellImmediately` nicht. Der Rückstoß fiel dort ersatzlos weg
      // (bzw. blieb als `_deferredRecoil` stehen und traf beim nächsten gespielten Zauber). Im Sofort-Guss gleich hier auflösen
      // (verschachtelt in einem `doPlaySpell`, z. B. Aurora Borealis, ist der spätere Aufruf dort dann ein No-op).
      if (gs._immediateActionContext && !gs._bartasSecondCast) await engine.resolveDeferredRecoil();

      engine.log('fire_bolts', {
        player: gs.players[pi].username,
        hero: (ctx.attachedHero || gs.players[pi].heroes[heroIdx])?.name,   // Als Befund 29.9.: Brettseite des Wirkers
        enhanced,
        recoilDamage,
        enemyTarget: enemyTarget?.cardName,
      });

      engine.sync();
    },
  },
};
