// ═══════════════════════════════════════════
//  CARD EFFECT: "Locke, the Unseen Saboteur"
//  Hero (500 HP, 70 ATK — Fighting + Stealth)
//
//  „You may once per turn, at the beginning of your turn, choose a
//   target your opponent controls. That target's effects are negated
//   until the beginning of your next turn. This counts as a negative
//   status effect."
//
//  · `onTurnStart` im eigenen Zug (Argos-Muster): Locke muss leben und
//    handlungsfaehig sein; ein Prompt ueber Helden UND Kreaturen des
//    Gegners (`promptTarget`, abbrechbar — „you may"). Die Picker
//    filtern Untargetable, Stealth-Anti-Lock usw. generisch.
//  · Held → `addHeroStatus('negated')`: negativer Status (Immune blockt,
//    Cleanser entfernen), Ablauf ueber die Engine am Zugende des
//    Betroffenen — was hier genau „bis zum Beginn deines naechsten Zuges"
//    bedeutet. Zusaetzlich `expiresAtTurn`/`expiresForPlayer` als
//    Sicherheitsnetz.
//  · Kreatur → `actionNegateCreature` (Engine-Vertrag: Cardinal-
//    Immunitaet, Gegner-Effekt-Immunitaet, Defending the Gate, Ablauf
//    bei `expiresAtTurn` = jetziger Zug + 2 im Zug des Anwenders —
//    `gs.turn` zaehlt Spielerzuege, der eigene naechste Zug ist +2).
//    Nicht `selfInflicted`: das ist gegnerischer Zwang, die CC-Immunitaet
//    nach Ablauf gilt — auch gegen Locke selbst (Entscheidung 163,
//    Spielgestalter 26.12.2026): dieselbe Creature laesst sich, wie ein
//    Hero, nicht in zwei aufeinanderfolgenden Zuegen negieren.
//  · Kommt der Schutz („immune to negative status effects": Johanna, angelegte
//    Fern, Light Ball …) erst danach, ruht die Negierung, solange er besteht
//    (Entscheidung 263, Spielgestalter 26.12.2026; `_status-ruhe-shared.js`).
//  · „once per turn": ein Turn-Start-Trigger feuert je Zug einmal; das
//    HOPT ist trotzdem gestempelt, falls der Zugbeginn je doppelt laeuft.
// ═══════════════════════════════════════════

const CARD_NAME = 'Locke, the Unseen Saboteur';

module.exports = {
  activeIn: ['hero'],

  hooks: {
    onTurnStart: async (ctx) => {
      if (!ctx.isMyTurn) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      // Styx 28.9.: Locke selbst auf der Brettseite `feld`.
      const feld = ctx.cardHeroOwner ?? pi;
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;
      if (engine.isHeroIncapacitated(feld, heroIdx) || hero.statuses?.negated) return;
      if (engine.gs.hoptUsed?.[`locke-sabotage:${pi}`] === gs.turn) return;   // W66b: nur nachsehen — beansprucht wird ERST nach der Zielwahl (Abbruch verbraucht nichts)

      // Ziel-Picker mit allen Filtern (Untargetable, Stealth, Boris …);
      // `dealsDamage: false` — ein reiner Status-Effekt, keine Schadens-
      // Reaktionen.
      // W66b (Al, 23.10.2026): „Abbruch verbraucht keine Limits" — ein echter Abbruch der Zielwahl lässt die Einmal-Sperre frei; wurde der Effekt in der Zielwahl NEGIERT/abgeblockt
      // (Reaktionsfenster, Schutz), ist er für die Runde verbraucht (Muster Alice, W35a).
      const _negVorher = gs._spellNegatedByEffect; delete gs._spellNegatedByEffect; delete gs._zielNegiertDurchSchutz;
      const target = await ctx.promptDamageTarget({
        side: 'enemy', types: ['hero', 'creature'], dealsDamage: false, damageType: 'other',
        appliesStatus: 'negated',
        title: CARD_NAME,
        description: 'You may choose a target your opponent controls — its effects are negated until the beginning of your next turn. (Negative status.)',
        confirmLabel: '🕶️ Sabotage!', confirmClass: 'btn-danger',
        cancellable: true, source: CARD_NAME,
      });
      const _negiert = !target && (!!gs._spellNegatedByEffect || !!gs._zielNegiertDurchSchutz);
      delete gs._zielNegiertDurchSchutz;
      if (_negVorher) gs._spellNegatedByEffect = _negVorher; else delete gs._spellNegatedByEffect;
      if (!target) { if (_negiert) engine.claimHOPT('locke-sabotage', pi); return; }
      if (!engine.claimHOPT('locke-sabotage', pi)) return;   // W66b (Al, 23.10.2026): Limit erst nach dem Commit

      const oppIdx = engine.opponentOf(pi);
      if (target.type === 'hero') {
        const th = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (!th?.name || th.hp <= 0) return;
        await engine.addHeroStatus(target.owner, target.heroIdx, 'negated', {
          appliedBy: pi, source: CARD_NAME,
          expiresAtTurn: gs.turn + 2, expiresForPlayer: pi, fristBeginn: true,   // W68a: „until the beginning of your next turn" (ein übersprungener Zug beendet sie nicht)
          effectOnly: true,   // W4a (Al): Text sagt nur "effects are negated" -> leichte Form, Abilities laufen weiter
        });
      } else if (target.cardInstance && !engine.canApplyCreatureStatus(target.cardInstance, 'negated', { name: CARD_NAME, owner: pi }, { gwSourceOwner: pi })) {
        // Entscheidung 163 (Spielgestalter 26.12.2026): war ihre Negierung gerade erst abgelaufen, ist auch eine Creature noch immun (`cc_immune`) — wie ein Hero verpufft die Wahl
        engine.log('status_blocked', { target: target.cardInstance.name, status: 'negated', reason: 'immune' });
      } else if (target.cardInstance) {
        await engine.actionNegateCreature(target.cardInstance, CARD_NAME, {
          expiresAtTurn: gs.turn + 2, expiresForPlayer: pi, fristBeginn: true,
          buffKey: 'locke_negated', removeAnim: 'status_remove',
          cleansable: true,   // „This counts as a negative status effect."
        });
      }
      engine.log('locke_sabotage', { player: gs.players[pi]?.username, target: target.cardName, side: oppIdx });
      engine.sync();
    },
  },
};
