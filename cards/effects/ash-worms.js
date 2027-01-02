// ═══════════════════════════════════════════
//  CARD EFFECT: "Ash Worms"
//  Creature (Normal, Lv 1, 20 HP, Summoning Magic)
//
//  „When this Creature is deleted from anywhere, you may immediately summon
//   it as an additional Action with any Hero you control and draw 1 card. You
//   can only summon 1 \"Ash Worms\" per turn."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • „When this Creature is deleted from anywhere" (Spielgestalter 22.12.2026: „Ash Worms
//    … löscht sich und wird danach erst von dort beschworen. Sprich: Ash Worms gilt wirklich
//    als Deletion, Hydra bei Revival nicht."): KEIN Ersatzeffekt wie Cute Hydra (`beforeDelete`).
//    Die Karte wird wirklich gelöscht — Löschkosten sind mit ihr bezahlt, „deleted"-Zähler
//    zählen sie —, liegt im Gelöscht-Stapel und kommt von dort ins Spiel
//    (`onDeletedFromAnywhere`, dieselbe Meldung wie bei den Circles of Hell).
//  • „with any Hero you control": ein ganz normaler Beschwoerungsplatz
//    (`eligibleSummonZones`, nach Kontrolle — auch uebernommene Helden, Level-/
//    Schul-/Statuspruefung), als Zusatzaktion. Freiwillig (Ja/Nein, Zonenwahl),
//    nur 1 Beschwoerung je Zug und Spieler (`gs.hoptUsed`).
//  • „and draw 1 card": nach gelungener Beschwoerung 1 Karte ziehen.
// ═══════════════════════════════════════════

const { eligibleSummonZones } = require('./_summon-eligibility');

const CARD_NAME = 'Ash Worms';
const HOPT_KEY = 'ash-worms';

module.exports = {
  activeIn: ['support'],

  // W16d (C01-02): „You can only summon 1 "Ash Worms" per turn" gilt für JEDEN Eintritt aufs Brett (Handspiel, Rettung, Platzieren) –
  // gleiche Regel wie Mausoleum Worm (Al, Welle 11/12, Q80: „Für alle Wege kombiniert", Engine-Vertrag `playLimitKey`).
  playLimitKey: HOPT_KEY,
  canSummon(ctx) {
    return !ctx._engine._eintrittsLimitErreicht(CARD_NAME, ctx.cardOwner);
  },

  /** CPU: das Angebot immer annehmen (kostenlos, zieht eine Karte). */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  /**
   * „When this Creature is deleted from anywhere …" — die Engine meldet jeden Eintrag in den Gelöscht-Stapel (`_geloeschtMeldung`, wie bei den Circles of Hell) als Nach-Ketten-Aktion,
   * sobald das Brett ruhig ist. Die Karte liegt dann im Gelöscht-Stapel und wird VON DORT beschworen.
   */
  async onDeletedFromAnywhere(engine, pi) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps || gs.result) return;
    if (!(ps.deletedPile || []).includes(CARD_NAME)) return;     // inzwischen weg (z. B. zurückgeholt)
    if (engine._eintrittsLimitErreicht(CARD_NAME, pi)) return;   // 1 je Zug (alle Eintrittswege, W16d)

    const freieZonen = () => eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true, quelle: 'deleted' });
    let zonen = freieZonen();
    if (zonen.length === 0) return;

    const antwort = await engine.promptGeneric(pi, {
      type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
      message: `${CARD_NAME} was deleted! Summon it as an additional Action and draw 1 card?`,
      confirmLabel: '🪱 Summon!', cancelLabel: 'No', cancellable: true,
    });
    if (!antwort || antwort.cancelled || antwort.confirmed === false) return;

    zonen = freieZonen();
    let ziel = zonen[0];
    if (zonen.length > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'zonePick', title: CARD_NAME, showCard: CARD_NAME,
        description: `Summon ${CARD_NAME} into which Support Zone?`,
        zones: zonen, cancellable: true,
      });
      if (!wahl || wahl.cancelled) return;
      ziel = zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx
        && (z.owner ?? pi) === (wahl.owner ?? pi));
    }
    if (!ziel) return;

    const seite = ziel.owner ?? pi;
    const inst = await engine.summonFromPile(pi, 'deleted', CARD_NAME, ziel.heroIdx, ziel.slotIdx,
      { source: CARD_NAME, alsZusatzaktion: true, ...(seite !== pi ? { heldSeite: seite } : {}) });
    if (!inst) {   // nicht beschworen → sie liegt wieder im Gelöscht-Stapel; das ist keine neue Löschung
      engine._loeschAngebotZurueckziehen(pi, CARD_NAME);
      return;
    }

    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn;

    await engine.actionDrawCards(pi, 1, { source: CARD_NAME });
    engine.log('ash_worms', { player: ps.username, hero: ziel.label });
    engine.sync();
  },

  hooks: {},
};
