// ═══════════════════════════════════════════
//  CARD EFFECT: "Unholy Combination"
//  Spell (Decay Magic Lv0, Normal) — PP MSJP
//
//  „Sacrifice a Creature you control and discard a Potion in your hand to play this card. Choose a Creature up to 2 levels higher, but with a different name from your
//   deck and place it into the same Support Zone the sacrificed Creature occupied. That Creature may use its active effect this turn. This counts as an additional Action."
//
//  Pendant: Garius, the Great Reformer (derselbe Tausch als Heldeneffekt; hier gilt „up to 2 levels HIGHER", dort „same or lower").
//
//  ── Regeln ───────────────────────────────────────────────
//  · KOSTEN („to play this card", `payActivationCost`, VOR dem Reaktionsfenster; wird der Zauber danach negiert, bleiben Opfer und Trank bezahlt):
//      ① das Opfer — eine eigene Creature MIT Stufe (Artifact Creatures haben keine, Ruling 9.10.; kein Hand-Ersatz wie bei Chosen Sacrifice: die Zone muss leer werden),
//         die diese Zone leert (kein Alice-Stapel, W20b) und für die das Deck mindestens einen Ersatz hat (sonst wäre der Zauber ein Fehlschlag mit bezahltem Opfer);
//         die Creature darf in diesem Zug beschworen worden sein (Opfer = gewollte Selbstentfernung, kein Zugfrist-Filter wie bei Garius);
//      ② ein Trank von der Hand (`zahleAbwurfKosten`: Boris erlässt, Hammer Horse ersetzt — beides gilt als bezahlt).
//    Reihenfolge: ERST das Opfer (abbrechbar → nichts bezahlt, Karte bleibt auf der Hand), DANN der Trank (Pflicht, weil die Spielbarkeit „Trank auf der Hand" schon geprüft hat).
//    Ein von Barrier of Undying gerettetes Opfer lässt die Karte fizzeln (gespielt, verbraucht, ohne Wirkung; kein Trank abgeworfen).
//  · WIRKUNG (`onPlay`): Galerie aus dem Deck (`_reform-shared.js`): Creatures bis Stufe (Stufe des Opfers + 2), ANDERER Name als das Opfer (auch niedrigere Stufen),
//    legal in der Zone (`isCreatureSummonable`). Die Wahl ist Pflicht (Kosten sind bezahlt). Platziert wird über die EINE Stelle (`summonFromDeck … mode:'place'`):
//    „place" = Beschwörung (On-Summon-Fenster, `onCardEnterZone`, Zähler „beschworen", `_tributePaid` für Rubin, the Dragoneer Champion — das Opfer war Teil dieser Karte).
//    Danach `counters._hasHaste` („may use its active effect this turn"). `inherentAction: true` = „additional Action".
//  · Fehlschläge NACH den Kosten (Zone von einem Todes-Listener gefüllt, Deck ohne Ersatz, Platzierung verweigert): sichtbar fizzeln (`zeigeFizzle`), nie in eine andere Zone ausweichen.
//
//  ── Animation (dunkle Magie, `public/app-fx-111.jsx`, Ereignis `play_unholy_combination`, `kind`) ──
//    `envelop`  während der Opferzahlung: dunkle Magie umhüllt die Creature (Rauch, Ringe, Runen); ihr Sprite wird dabei vom Client gemalt, die echte Figur verborgen.
//    (der Tod der Creature läuft still: `skipPileTransfer`, keine Einäscherung) — der Geist steht in der Magie, bis …
//    `morph`    … die Wahl gefallen ist: der Geist verwandelt sich fließend (Idle → Idle) in die neue Creature; erst DANACH wird platziert (Flug und Zonenbild entfallen).
//    `done` / `abort` beenden die Szene (Platzierung geglückt / Fizzle, Negation, Abbruch); `spellVisual` meldet auch die Negation durch eine Reaktion.
// ═══════════════════════════════════════════

const { buildReplacementGallery } = require('./_reform-shared');

const CARD_NAME = 'Unholy Combination';
const LEVEL_BONUS = 2;
const ENVELOP_MS = 900;     // Umhüllen (spiegelt PP_FX111.ENVELOP_MS im Client)
const MORPH_MS = 1500;      // Verwandlung (spiegelt PP_FX111.MORPH_MS)
const EVENT = 'play_unholy_combination';

const potionIdx = (engine, ps) => {
  const db = engine._getCardDB();
  const out = [];
  (ps.hand || []).forEach((n, i) => { if (db[n]?.cardType === 'Potion') out.push(i); });
  return out;
};

const stufe = (engine, pi, inst) => engine.effectiveCardLevel(engine._getCardDB()[inst.name], pi, { heroIdx: inst.heroIdx, inst });

function sendeSzene(engine, kind, v, extra = {}) {
  engine._broadcastEvent(EVENT, { kind, owner: v.seite, heroIdx: v.heroIdx, zoneSlot: v.zoneSlot, from: v.name, ...extra });
}

/** Opfer-Kandidat: Stufe vorhanden, Zone wird durch das Opfer leer, das Deck hat einen Ersatz. */
function kandidatOk(engine, pi, c) {
  if (!c.hasLevel) return false;
  const inst = c.inst;
  const seite = engine.physicalSide(inst);
  if (!engine.zoneFreiNachKostenzahlung(seite, inst.heroIdx, inst.zoneSlot, inst)) return false;
  return buildReplacementGallery(engine, pi, inst.heroIdx, stufe(engine, pi, inst) + LEVEL_BONUS, inst.name, seite, inst).length > 0;
}

/** Opferwahl (Kosten) — eine Stelle für `payActivationCost` und den Fallback in `onPlay`. `halter` bekommt die Daten des Opfers. */
function opferSpec(engine, pi, halter) {
  return {
    minCount: 1,
    maxCount: 1,                 // „Sacrifice a Creature"
    noHandSubstitute: true,      // die Zone des Opfers wird gebraucht — kein Chosen-Sacrifice-Ersatz von der Hand
    sacrificeAnimation: false,   // statt des Messers: die dunkle Magie (`envelop`)
    skipPileTransfer: true,      // keine Einäscherung: die Szene zeigt den Abgang selbst
    filter: (c) => kandidatOk(engine, pi, c),
    title: `${CARD_NAME} — Sacrifice`,
    description: 'Sacrifice 1 of your Creatures to play Unholy Combination.',
    confirmLabel: 'Sacrifice & Cast!',
    confirmClass: 'btn-danger',
    cancellable: true,
    // Nach der Wahl, vor dem Opfern: Daten festhalten, dunkle Magie umhüllt die Creature (sie steht noch).
    onTributesChosen: async (_ctx, picked) => {
      const inst = picked?.[0]?.cardInstance;
      if (!inst) return;
      const v = {
        name: inst.name, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, seite: engine.physicalSide(inst),
        level: stufe(engine, pi, inst),
      };
      halter._unholy = v;
      engine.gs._unholyHold = v;
      sendeSzene(engine, 'envelop', v);
      await engine._delay(ENVELOP_MS);
    },
  };
}

/** Beide Kosten zahlen. → 'ok' | 'abbruch' (nichts bezahlt) | 'gerettet' (Opfer gerettet: fizzeln) | 'fehl' (Opfer bezahlt, Trank nicht: fizzeln). */
async function bezahle(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const ps = engine.gs.players[pi];
  const halter = ctx.card || {};
  delete halter._unholy;
  const opfer = await engine.resolveSacrificeCost(ctx, opferSpec(engine, pi, halter));
  if (!opfer) {
    if (engine.nimmOpferFizzle()) return 'gerettet';
    delete engine.gs._unholyHold;
    return 'abbruch';
  }
  const kosten = await engine.zahleAbwurfKosten(pi, 1, {
    title: CARD_NAME, source: CARD_NAME, skipSourceGlow: true,
    description: 'Discard a Potion from your hand to play Unholy Combination.',
    eligibleIndices: () => potionIdx(engine, ps),
    unbezahlbar: potionIdx(engine, ps).length === 0,   // kein Trank: nur Boris erlässt ihn
  });
  return kosten.bezahlt ? 'ok' : 'fehl';
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  inherentAction: true,   // „This counts as an additional Action."

  // Negation durch eine Reaktion: der Rumpf läuft nie — die Szene (Geist in der Magie) muss trotzdem enden.
  spellVisual: async (engine, info) => {
    const v = engine.gs?._unholyHold;
    if (info?.negiert && v) { sendeSzene(engine, 'abort', v); delete engine.gs._unholyHold; }
  },

  /** Spielbar: ein Trank auf der Hand UND ein Opfer, das die Kosten und den Ersatz hergibt. */
  spellPlayCondition(gs, playerIdx, engine) {
    if (!engine) return true;
    const ps = gs.players[playerIdx];
    if (!ps || (potionIdx(engine, ps).length === 0 && !engine.discardCostWaived(playerIdx))) return false;
    return engine.canSatisfySacrifice(playerIdx, opferSpec(engine, playerIdx, {}), null);
  },

  // Kosten VOR dem Reaktionsfenster (Z7c). `false` = abgebrochen (nichts bezahlt) → Karte bleibt auf der Hand.
  async payActivationCost(ctx) {
    const inst = ctx.card;
    if (!inst) return;
    const st = await bezahle(ctx);
    inst._unholyStatus = st;
    if (st === 'abbruch') return false;
  },

  /**
   * CPU-Heuristik: Opferwahl = die schwächste Creature (geringster Wertverlust), Galerie = die stärkste Ersatz-Creature (höchste Stufe).
   * Anderes → generisches Gehirn (`undefined`).
   */
  cpuResponse(engine, kind, payload) {
    if (kind === 'target' || kind === 'effectTarget') {
      const own = (payload?.validTargets || []).filter(t => t.type === 'equip' && t.cardInstance);
      if (own.length === 0) return undefined;
      const lv = (t) => { try { return engine.effectiveCardLevel(null, t.owner, { inst: t.cardInstance }) || 0; } catch { return 0; } };
      return [own.slice().sort((a, b) => lv(a) - lv(b))[0].id];
    }
    if (kind === 'generic' && payload?.type === 'cardGallery' && payload.title === CARD_NAME) {
      const cards = payload.cards || [];
      if (cards.length === 0) return undefined;
      return { cardName: cards.slice().sort((a, b) => (b.level || 0) - (a.level || 0))[0].name }; // stufe-ok: Galerie-Eintrag trägt schon die wirksame Stufe (`buildReplacementGallery`)
    }
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      const inst = ctx.card;

      // ── Kosten: Normalweg — `payActivationCost` hat vor der Kette bezahlt; sonst (Sofort-Weg) jetzt ──
      let st = inst?._unholyStatus;
      if (inst) delete inst._unholyStatus;
      if (!st) st = await bezahle(ctx);
      const v = inst?._unholy;
      if (inst) delete inst._unholy;
      if (st === 'abbruch') { gs._spellCancelled = true; return; }
      if (st === 'gerettet' || st === 'fehl' || !v) {   // Opfer gerettet / Trank nicht bezahlbar: gespielt, verbraucht, ohne Wirkung
        if (v) { sendeSzene(engine, 'abort', v); }
        delete gs._unholyHold;
        gs._opferFizzle = true; gs._spellCancelled = true;
        return;
      }
      const ende = (kind) => { sendeSzene(engine, kind, v); delete gs._unholyHold; };

      // ── Die Zone des Opfers muss noch leer sein (ein Todes-Listener kann sie gefüllt haben) ──
      if (engine.supportSlotBelegt(v.seite, v.heroIdx, v.zoneSlot)) {
        ende('abort');
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
        return;
      }

      // ── Wahl aus dem Deck ──
      const galerie = buildReplacementGallery(engine, pi, v.heroIdx, v.level + LEVEL_BONUS, v.name, v.seite); // stufe-ok: v.level ist die schon wirksame Stufe des Opfers (`stufe`)
      if (galerie.length === 0) {
        ende('abort');
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_target' });
        return;
      }
      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: galerie,
        title: CARD_NAME,
        description: `Choose a Creature of level ${v.level + LEVEL_BONUS} or lower (other than ${v.name}) from your deck. It will be placed into the same Support Zone.`, // stufe-ok: v.level ist die schon wirksame Stufe des Opfers (`stufe`)
        confirmLabel: 'Combine!',
        confirmClass: 'btn-success',
        cancellable: false,   // die Kosten sind bezahlt
      });
      const rep = galerie.find(k => k.name === pick?.cardName) || galerie[galerie.length - 1];

      // ── Verwandlung zeigen, DANN platzieren (kein Flug, kein Zonenbild: die Szene hat sie ersetzt) ──
      sendeSzene(engine, 'morph', v, { to: rep.name });
      await engine._delay(MORPH_MS);
      if (engine.supportSlotBelegt(v.seite, v.heroIdx, v.zoneSlot)) {
        ende('abort');
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
        return;
      }
      // Das Opfer war Teil dieser Karte (Ruling 8.8.): `_tributePaid` meldet es an Trigger wie Rubin, the Dragoneer Champion.
      const res = await engine.summonFromDeck(pi, rep.name, v.heroIdx, v.zoneSlot, {
        mode: 'place', source: CARD_NAME, flug: false,
        hookExtras: { _tributePaid: true, _festeZone: true },   // „into the same Support Zone": auch Plant Golem & Co. bleiben dort
        placeOpts: { sourceName: CARD_NAME, animationType: 'none', auftritt: false },   // die Verwandlung IST der Auftritt (keine Beschwörungsszene); Pflicht-Kosten der Creature (Blue-Ice Dragon …) kommen dazu
        ...(v.seite !== pi ? { heldSeite: v.seite } : {}),
      });
      if (!res?.inst) {
        ende('abort');
        await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'place_refused' });
        return;
      }
      // „That Creature may use its active effect this turn."
      if (!res.inst.counters) res.inst.counters = {};
      res.inst.counters._hasHaste = true;
      ende('done');

      engine.log('unholy_combination', {
        player: ps.username, sacrificed: v.name, placed: res.inst.name, slot: { heroIdx: v.heroIdx, zoneSlot: v.zoneSlot },
      });
      engine.sync();
    },
  },
};
