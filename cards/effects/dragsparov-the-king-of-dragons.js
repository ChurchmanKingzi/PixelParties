// ═══════════════════════════════════════════
//  CARD EFFECT: "Dragsparov, the King of Dragons"
//  Creature (Normal, Lv0, 50 HP, Summoning Magic) — Archetypen Chess + Dream Landers
//
//  „You may once per turn place a "Kasperov, the King of Kings" from your
//   hand or deck underneath this Creature. While this Creature has
//   "Kasperov, the King of Kings" attached to it, it gains 200 HP and the
//   effect of the Hero card it is equipped with, but you can never use that
//   effect more than once per turn."          (Fassung Spielgestalter 19.12.2026)
//
//  Ein Dream Lander (`attachableHeroes`, `engine.actionAttachHeroToCreature`,
//  Marke `counters.attachedHero`; wie Clausss/Wolflesia). Es gibt ZWEI
//  Kasperov-Karten mit verschiedenen Effekten, einzeln unique: [B] und [W].
//  Beide stehen in `attachableHeroes`; liegen beide in Hand/Deck, waehlt der
//  Spieler (Galerie), sonst entfaellt die Frage.
//
//  ① ANLEGEN (Modus A, solange nichts angelegt ist): Kasperov aus Hand ODER
//    Deck unter die Kreatur. Der Anlege-Effekt verbraucht die Einmal-Sperre
//    der Kreatur NICHT (`_skipCreatureEffectHopt`): der geerbte Effekt ist
//    eine eigene Sperre („you can never use THAT effect more than once").
//  ② +200 HP (`onAttachHero`, bleibt wie bei den anderen Dream Landers).
//  ③ GEERBTER EFFEKT: die Kreatur fuehrt den Effekt der angelegten Heldenkarte
//    selbst aus — dieselbe Funktion wie der Held (`wirke` aus Kasperov [B],
//    `leihAusloeser` aus Kasperov [W]; die Kreatur braucht keinen lebenden
//    Helden, Creatures sind von ihrer Zone unabhaengig).
//      • [B] aktiv (Modus B, Creature-Effekt): Pawn opfern, „of Kings"-Kreatur
//        in dieselbe Zone legen.
//      • [W] passiv (`onCreatureDeath`): Pawn of Kings als Zusatzaktion.
//  ④ „NEVER MORE THAN ONCE PER TURN": die Sperre ist die des EFFEKTS, nicht der
//    Kreatur — dieselben Schluessel wie beim echten Kasperov
//    (`engine.heroHoptKey('Kasperov … [B]', pi)` = Server-Sperre des Helden-
//    effekts, `kasperov-w:<pi>` = Sperre des Ausloesers). Damit teilen sich
//    mehrere Dragsparov UND ein echter Kasperov mit demselben Effekt EINEN
//    Auslöser pro Zug (Spielgestalter 19.12.2026; Ruling 22.9. „pro Spieler").
// ═══════════════════════════════════════════

const { heldFolgtAbgang } = require('./_dream-lander-shared');
const { ofKingsCpuAnswer } = require('./_of-kings-shared');
const KASP_B = 'Kasperov, the King of Kings [B]';
const KASP_W = 'Kasperov, the King of Kings [W]';
const CARD_NAME = 'Dragsparov, the King of Dragons';
const BONUS_HP = 200;

const kasperovScript = (name) => require('./_loader').loadCardEffect(name);

/** Welche Kasperov-Varianten liegen in Hand (inkl. Vorrat) oder Deck? */
function verfuegbar(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const hand = engine.handUndVorratListe(pi);
  return [KASP_B, KASP_W].filter(n => hand.includes(n) || (ps.mainDeck || []).includes(n));
}

/** Gilt die Sperre des geerbten [B]-Effekts in diesem Zug noch nicht als verbraucht? (Geteilt mit dem echten Kasperov [B].) */
const bFrei = (engine, pi) => engine.gs.hoptUsed?.[engine.heroHoptKey(KASP_B, pi)] !== engine.gs.turn;

module.exports = {
  activeIn: ['support'],
  attachableHeroes: [KASP_B, KASP_W],
  creatureEffect: true,

  cpuMeta: { alwaysCommit: true },

  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload?.title === CARD_NAME) return true;
    return ofKingsCpuAnswer(engine, kind, payload);
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const angelegt = ctx.card.counters?.attachedHero;
    if (!angelegt) return verfuegbar(engine, pi).length > 0;                     // Modus A
    if (angelegt === KASP_B) return bFrei(engine, pi) && !!kasperovScript(KASP_B)?.canActivateHeroEffect?.(ctx);   // Modus B
    return false;                                                                // [W] ist passiv
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const angelegt = ctx.card.counters?.attachedHero;

    // Modus A: Kasperov unter die Kreatur legen.
    if (!angelegt) {
      const optionen = verfuegbar(engine, pi);
      if (optionen.length === 0) return false;
      let name = optionen[0];
      if (optionen.length > 1) {
        const wahl = await engine.promptGeneric(pi, {
          type: 'cardGallery', title: CARD_NAME, source: CARD_NAME, menuSource: CARD_NAME,
          description: 'Choose a "Kasperov, the King of Kings" to place underneath this Creature.',
          cards: optionen.map(n => ({ name: n, source: engine.handUndVorratListe(pi).includes(n) ? 'hand' : 'deck' })),
          confirmLabel: 'Place!', cancellable: true,
        });
        name = wahl?.cardName || wahl?.name;
        if (!name || !optionen.includes(name)) return false;
      }
      const ok = await engine.actionAttachHeroToCreature(pi, name, ctx.card, { source: CARD_NAME });
      // Den geerbten Effekt trennt eine EIGENE Sperre vom Anlegen (s. Kopf ①).
      if (ok) ctx._skipCreatureEffectHopt = true;
      return ok;
    }

    // Modus B: der Effekt von Kasperov [B] — mit der geteilten Einmal-Sperre.
    if (angelegt === KASP_B) {
      if (!bFrei(engine, pi)) return false;
      const r = await kasperovScript(KASP_B).wirke(ctx);
      if (r === false) return false;
      engine.gs.hoptUsed = engine.gs.hoptUsed || {};
      engine.gs.hoptUsed[engine.heroHoptKey(KASP_B, pi)] = engine.gs.turn;
      return true;
    }
    return false;
  },

  onAttachHero(engine, ctx) {
    engine.increaseMaxHp(ctx.card, BONUS_HP);
  },

  hooks: {
    // Der angelegte Held folgt der Kreatur in die Ablage, wenn sie ohne Schadens-Tod geht (A07-05).
    onCardLeaveZone: heldFolgtAbgang,

    // [W] passiv: ein „of Kings"-Tod → Pawn als Zusatzaktion (eine Sperre mit dem echten Kasperov [W]).
    onCreatureDeath: async (ctx) => {
      if (ctx.card?.counters?.attachedHero !== KASP_W) return;
      await kasperovScript(KASP_W).leihAusloeser(ctx, CARD_NAME);
    },
  },
};
