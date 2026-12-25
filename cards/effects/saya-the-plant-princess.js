// ═══════════════════════════════════════════
//  CARD EFFECT: "Saya, the Plant Princess"
//  Hero (400 HP, 40 ATK — Summoning Magic + Support Magic)
//
//  „When this Hero uses a normal Support Magic Spell with a level lower
//   than its Support Magic level, it may immediately cast it a second
//   time afterwards."   (neuer Text, Al 29.8. — cards.json v639)
//
//  · Hook `afterSpellResolved` (Bartas-Muster): Caster = Saya, Spell mit
//    Subtyp Normal und Support Magic als Schule, WIRKSAMER Level (Stufe beim Wirken, s. u.) <
//    Sayas Support-Magic-Level (`countAbilitiesForSchool`), kein zweiter
//    Guss, Spell nicht negiert, Saya lebt und ist handlungsfaehig.
//  · „may": Bestaetigungs-Prompt. Der zweite Guss ist ein VOLLER Guss:
//    `onPlay` des Spells wird ueber eine Temporaer-Instanz erneut
//    ausgefuehrt, mit dem Engine-Marker fuer Zweitguesse
//    (`gs._bartasSecondCast` — der Name ist historisch, der Marker ist
//    das generische „dies ist ein zweiter Guss": verhindert Rekursion
//    und Kettenlauscher). Anders als Bartas KEINE Zielausschlussliste —
//    Saya darf dasselbe Ziel erneut waehlen.
//  · W5b-B13 (Al, Welle 5): der Zweitguss ist ein VOLLSTÄNDIGES erneutes Wirken – Einmal-Klauseln
//    („1 pro Zug / pro Spiel", `oncePerGame`-Stempel, `spellPlayCondition`) gelten auch dafür.
//  · Kosten: keine — die Karte ist bereits gespielt; kein Gold, keine
//    Aktion, keine zweite Karte aus der Hand.
//  · Spielgestalter 14.12.2026: der Zweitguss ist eine zweite NUTZUNG desselben
//    Spells und zählt als gespielter Spell (Zähler, `effektGussVerbuchen`); was das
//    erneute Wirken begrenzt, sperrt ihn (Beispiel des Gestalters: Friendship 1).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Saya, the Plant Princess';
const SCHOOL = 'Support Magic';

module.exports = {
  activeIn: ['hero'],

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      // Styx 28.9.: Held/Zonen auf der Brettseite `feld`, „du" = Kontrolleur `pi`.
      const feld = ctx.cardHeroOwner ?? pi;
      if ((ctx.heroOwner ?? ctx.casterIdx) !== feld || ctx.heroIdx !== heroIdx) return;
      if (ctx.isSecondCast || gs._bartasSecondCast) return;
      if (gs._spellNegatedByEffect && !ctx.wurdeNegiert) return;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;
      if (engine.isHeroIncapacitated(feld, heroIdx) || hero.statuses?.negated) return;
      const spellData = ctx.spellCardData;
      if (!spellData || !hasCardType(spellData, 'Spell')) return;
      if ((spellData.subtype || '').toLowerCase() !== 'normal') return;
      if (spellData.spellSchool1 !== SCHOOL && spellData.spellSchool2 !== SCHOOL) return;
      // ★ Spielgestalter 16.12.2026 (Castle of the Light Brigade): „level lower than its Support Magic level" liest die WIRKSAME Stufe des gewirkten Spells (alle
      // Senkungen wie Castle, Handrabatte, Heldenpassive; nie unter 0), nicht die gedruckte. Der Server merkt sie vor der Entnahme aus der Hand (`gs._gewirkteStufe`).
      const spellLevel = engine.gewirkteSpellStufe(ctx.spellName, spellData, pi, heroIdx);
      const smLevel = engine.countAbilitiesForSchool(SCHOOL, engine.abilityStapelNamen(feld, heroIdx));
      if (spellLevel >= smLevel) return;
      const spellScript = loadCardEffect(ctx.spellName);
      if (!spellScript?.hooks?.onPlay) return;
      // v646 (Als Befund): Friendship 1 sperrt Support-Spells fuer den Rest
      // des Zuges (`ps.supportSpellLocked`) — der Zweitguss ist ein
      // Support-Spell-Einsatz und faellt unter dieselbe Sperre. Ebenso ein
      // genereller Aktionsblock.
      if (ps.supportSpellLocked || engine.areActionsBlocked(pi)) return;

      // W5b-B13 (Al, Welle 5): der Zweitguss ist ein vollständiges erneutes Wirken der Karte – „You can only play 1 … per
      // turn / per game"-Klauseln und Einmal-pro-Spiel-Stempel gelten also auch dafür (überholt Ruling v1277 für Saya).
      // Nach dem Erstguss gestempelt/gesperrt => kein Zweitguss (und kein Angebot).
      // Der Einmal-pro-Spiel-Stempel setzt `doPlaySpell` erst NACH `afterSpellResolved`; der (aufgelöste, nicht ganz negierte)
      // Erstguss verbraucht die Grenze aber sicher – für Zauber mit `oncePerGame` ist der Zweitguss daher nie erlaubt.
      if (spellScript.oncePerGame || spellScript.oncePerGameKey) return;
      try { if (typeof spellScript.spellPlayCondition === 'function' && !spellScript.spellPlayCondition(gs, pi, engine)) return; }
      catch (err) { console.error('[Saya] spellPlayCondition', ctx.spellName, err.message); }
      // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): auch die übrigen Karten- und Heldensperren gelten für den Zweitguss (W5b-B13: vollständiges erneutes Wirken) —
      // Nasty Prank aus der Kette des Erstgusses („cannot perform another Spell with that name"), Nulled/Silenced, Divine Gift of Creation, `blocksCardPlay`, `canPlayCard` …
      // Bewusst NICHT Thalia (1 Kopie je Support Spell pro Zug): der Zweitguss ist dieselbe Kopie, keine weitere — auch nach der Entscheidung vom 14.12.2026 (zweite NUTZUNG desselben
      // Spells, keine zweite Kopie). Friendship 1 („you cannot use any other Support Magic Spells this turn", `supportSpellLocked`, gesetzt VOR diesem Hook) sperrt ihn dagegen ausdrücklich.
      if (engine.effektGussKartenSperre(pi, heroIdx, ctx.spellName, { heroOwner: feld })) return;

      const confirmed = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Cast ${ctx.spellName} a second time?`,
        showCard: ctx.spellName,
      });
      if (!confirmed) return;

      engine.log('saya_second_cast', { player: ps.username, hero: hero.name, spell: ctx.spellName });
      await engine.announceHookActivation(CARD_NAME, pi);
      const rahmen = engine.innererGuss(pi, ctx.spellName, { heroIdx, heroOwner: feld });   // Marken des Erstgusses (auch seine Negation) beiseite
      const protokollZurueck = engine.eigenesZielprotokoll(ctx.spellName);
      require('./_monia-shared').neuerGuss(gs);   // W83a (Al 28.10.): der Zweitguss ist für Cool Rescuer Monia ein EIGENER Effekt (eigenes Angebot, 2 Karten)
      gs._bartasSecondCast = true;
      // Wurde der Erstguss negiert, wirkt der Zweitguss für sich: die Negations-Marken gehören dem Erstguss (danach zurückgestellt).
      const _negMarken = ['_spellCancelled', '_surpriseCheckedHeroes'].map(k => [k, gs[k]]);
      if (ctx.wurdeNegiert) for (const [k] of _negMarken) delete gs[k];
      const tempInst = engine._trackCard(ctx.spellName, pi, 'hand', heroIdx, -1);
      if (feld !== pi) tempInst.heroOwner = feld;   // Styx 28.9.: wie der Server bei Uebernahme
      try {
        // ★ Spielgestalter-Entscheidung 18.11.2026 („Kopien/Wiederholungen eines gespielten Zaubers öffnen Kettenfenster"): der Zweitguss ist wie jedes „performs/casts" ein Spielen
        // (`engine.performKettenfenster`): Silence, Anti-Magic-Reaktionen usw. kommen zum Zug, Master's Plan/Lunar Eclipse nicht (Herkunft nicht Hand). Nichts wird erneut bezahlt. Wird der Zweitguss
        // in der Kette negiert, löst sein Rumpf nie auf; der Erstguss ist davon unberührt.
        const _pk = await engine.performKettenfenster({ cardName: ctx.spellName, pi, heroIdx, heroOwner: feld, ausHand: false });
        if (!_pk.negated) await engine.runHooks('onPlay', {
          _onlyCard: tempInst, playedCard: tempInst,
          cardName: ctx.spellName, zone: 'hand', heroIdx,
          _skipReactionCheck: true,
        });
        // ★ Spielgestalter 14.12.2026: „Sayas Spell ist explizit eine zweite Nutzung desselben Spells und zählt als solche." — der Zweitguss ist ein GESPIELTER Spell
        // (`spellsPlayedThisTurn`/`-Game`, `onEffectCountedAsArt`) und eine Nutzung dieses Spells (Einmal-Limits/Thalia: `effektGussVerbuchen`), auch in der Kette negiert;
        // nur ein Abbruch in seiner Zielwahl zählt nicht. Die Sperren dafür (Friendship 1, Einmal-Klauseln …) stehen oben VOR dem Angebot.
        if (!(gs._spellCancelled && !gs._spellNegatedByEffect)) {
          engine.effektGussVerbuchen(pi, ctx.spellName);
          await engine.zaehleAlsArt('spell', { pi, heroIdx, heroOwner: feld, name: ctx.spellName, karte: true });
        }
      } catch (err) {
        console.error(`[Engine] Saya second cast error for "${ctx.spellName}":`, err.message);
      }
      protokollZurueck();
      rahmen.ende({ inst: tempInst });
      if (ctx.wurdeNegiert) for (const [k, v] of _negMarken) { if (v === undefined) delete gs[k]; else gs[k] = v; }
      engine.sync();
    },
  },
};
