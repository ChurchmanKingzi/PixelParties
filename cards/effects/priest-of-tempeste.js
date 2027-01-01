// ═══════════════════════════════════════════
//  CARD EFFECT: "Priest of Tempeste"
//  Creature (Summoning Magic Lv 0, 50 HP) — Archetyp Priests
//
//  „You may shuffle 5 Creatures with different names from your discard pile back
//   into your deck to summon this Creature as an additional Action. Once per turn,
//   when a target you control, except \"Priest of Tempeste\", would take damage, you
//   may shuffle 2 Creatures with different names from your discard pile back into
//   your deck to negate that damage."
//
//  ── AUSLEGUNG (Als Ruling 2.10.) ──────────────────────────────────
//  • „Negate that damage" betrifft NUR den Schaden an DIESEM EINEN Ziel:
//      – bei einem Flaechenschlag bleibt der Schaden an allen anderen Zielen unberuehrt;
//      – die zum Schaden gehoerenden EFFEKTE (Icebolts Freeze, Gift-/Brand-Aufschlaege,
//        Riders) bleiben bestehen. Deshalb wird der Betrag auf 0 GESETZT
//        (`setAmount(0)` — der Treffer bleibt ein Treffer, wie bei Bamboo Shield) und
//        NICHT der ganze Eintrag storniert (`cancelled`).
//  • ★ Spielgestalter-Entscheidung 16.11.2026: „Nutzlose" Aktivierungen sind erlaubt. Auch gegen Schaden, der nicht verringert (`cannotBeReduced`)
//    oder nicht negiert werden darf (`canBeNegated: false`, True Damage), wird der Priester angeboten (Hinweis in der Frage, die CPU waehlt es nicht):
//    Kosten und Einmal-Limit sind verbraucht, der Treffer geht durch.
//  • Zusatzbeschwoerung: `_priest-shared`. Einmal je Zug und je Priester; verbraucht erst bei Einsatz.
//  • Trifft ein Schlag mehrere Creatures des Spielers, waehlt er, welches geschuetzt wird.
// ═══════════════════════════════════════════

const { zusatzBeschwoerung, kannBezahlen, waehleKosten, mischeZurueck } = require('./_priest-shared');

const CARD_NAME = 'Priest of Tempeste';
const KOSTEN = 2;
const sperre = (inst) => `priest-tempeste:${inst.id}`;

function genutzt(gs, inst) { return gs.hoptUsed?.[sperre(inst)] === gs.turn; }

/** Frage + Kosten; true, wenn der Spieler bezahlt hat. Setzt die Sperre erst beim Bezahlen. */
async function bezahlen(ctx, opferName, nutzlosFlags, quelle) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const inst = ctx.card;
  const pi = ctx.cardOwner;
  const hinweis = nutzlosFlags ? engine._nutzlosHinweis(nutzlosFlags, 'damage') : '';
  const ja = await engine.promptGeneric(pi, {
    type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
    message: hinweis
      ? `${opferName} would take damage. ${hinweis} Shuffle ${KOSTEN} Creatures with different names from your discard pile back into your deck to negate that damage anyway?`
      : `${opferName} would take damage. Shuffle ${KOSTEN} Creatures with different names from your discard pile back into your deck to negate that damage?`,
    confirmLabel: '🛡️ Negate', cancelLabel: 'No', cancellable: true, _ownerIdx: pi,
    ...(nutzlosFlags ? { _nutzlos: true } : {}),
  });
  if (!engine._confirmSaidYes(ja)) return false;
  // Kartenbild SOFORT nach dem Ja streamen (Als Befund 2.10.) — vor jedem Surprise-Fenster und vor dem Flug der Karten.
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
  const namen = await waehleKosten(engine, pi, KOSTEN, CARD_NAME);
  if (!namen) return false;
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[sperre(inst)] = gs.turn;
  if (!(await mischeZurueck(engine, pi, namen, CARD_NAME))) return false;
  if (await engine._passivAusloesungNegiert(CARD_NAME, pi, inst.heroIdx, { quelle })) { engine.sync(); return false; }   // „may shuffle … to negate": kettbar (Unguarded Gate)
  engine.log('priest_of_tempeste', { player: gs.players[pi]?.username, shuffled: namen, target: opferName });
  return true;
}

module.exports = {
  activeIn: ['support'],
  ...zusatzBeschwoerung(CARD_NAME),

  cpuResponse(engine, kind, payload) {
    if (payload?.title !== CARD_NAME) return undefined;
    if (payload.type === 'confirm') return { confirmed: true };
    if (kind === 'generic' && payload.type === 'cardGallery') return { cardName: payload.cards?.[0]?.name };
    return undefined;
  },

  hooks: {
    /** True Damage (Rockfall, Pressure Projectile, Acid Vial) gegen den eigenen Helden: dieselbe Funktion — Angebot ja, Wirkung nein (s. Kopf). */
    beforeTrueDamage: async (ctx) => (ctx._engine._reaktionGesperrt?.(ctx.cardController ?? ctx.cardOwner) ? undefined : module.exports.hooks.beforeDamage(ctx)),   // „cannot be reacted to" (Surefire Shot): kein Angebot

    /** Eigener HELD wuerde Schaden nehmen. */
    beforeDamage: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.faceDown || ctx.cancelled) return;
      if (!(ctx.amount > 0) || !ctx.target || ctx.target.hp === undefined || require('./_treffer-marke').heldTrefferNegiert(engine, ctx)) return;
      if (genutzt(gs, inst) || !kannBezahlen(engine, ctx.cardOwner, KOSTEN)) return;
      const owner = engine._findHeroOwner(ctx.target);
      if (owner < 0 || engine.heroSideOf(owner, ctx.target) !== ctx.cardOwner) return;
      // ★ Spielgestalter-Entscheidung 16.11.2026: „Nutzlose" Aktivierungen sind erlaubt — auch gegen unverringer-/unnegierbaren Schaden angeboten (Hinweis in der Frage, die CPU waehlt es
      // nicht); die Kosten werden bezahlt, der Treffer geht durch (`setAmount` verweigert die Senkung bei `cannotBeReduced`, gegen `cannotBeNegated` setzen wir sie gar nicht).
      const unaufhaltsam = !!(ctx.cannotBeReduced || ctx.cannotBeNegated || ctx.canBeNegated === false);
      if (!(await bezahlen(ctx, ctx.target.name || 'A Hero', unaufhaltsam ? { cannotBeNegated: true, cannotBeReduced: true } : null, ctx.source))) return;
      if (unaufhaltsam) return;
      ctx.setAmount(0);   // nur DIESER Treffer: Zusatzeffekte des Schadens bleiben
    },

    /** Eigene CREATURE(S) wuerden Schaden nehmen (Stapel). */
    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      const pi = ctx.cardOwner;
      if (!inst || inst.zone !== 'support' || inst.faceDown || !ctx.entries) return;
      if (genutzt(gs, inst) || !kannBezahlen(engine, pi, KOSTEN)) return;
      // Welle 11 (Al, Q62: „Ja sollte zählen, bei allen."): Gift-/Brand-Ticks zählen wie bei Helden als „would take damage" (kein isStatusDamage-Filter).
      const treffer = ctx.entries.filter(e => e && !e.cancelled && !e._immuneCreature && e.inst   // nimmt ohnehin keinen Schaden (Wowkyrie, The Egg of God, Cardinal Beasts …)
        && e.amount > 0 && e.inst.name !== CARD_NAME && !require('./_treffer-marke').schonNegiert(engine, { inst: e.inst }, e.source)
        && (e.inst.controller ?? e.inst.owner) === pi
        && !engine.kreaturGegnerEffektImmun(e.inst, inst, { sourceOwner: pi }));   // „unaffected by your other cards and effects" (Blackport Soldier #55)
      if (treffer.length === 0) return;

      let e = treffer[0];
      if (treffer.length > 1) {
        // Mehrere eigene Ziele im selben Schlag: der Spieler waehlt EINES.
        const ziele = treffer.map(t => ({
          id: `equip-${engine.physicalSide(t.inst)}-${t.inst.heroIdx}-${t.inst.zoneSlot}`, type: 'equip',   // die Kennung, die der Client am Brett kennt
          owner: engine.physicalSide(t.inst), heroIdx: t.inst.heroIdx, slotIdx: t.inst.zoneSlot,
          cardName: t.inst.name, cardInstance: t.inst,
        }));
        const wahl = await engine.promptEffectTarget(pi, ziele, {
          title: CARD_NAME, source: CARD_NAME,
          description: 'Choose which Creature to protect (only its damage is negated).',
          confirmLabel: '🛡️ Protect', cancellable: true, maxTotal: 1, minRequired: 1,
          _skipPostTargetReactions: true,
        });
        const id = Array.isArray(wahl) ? (wahl[0]?.id ?? wahl[0]) : wahl;
        const z = ziele.find(t => t.id === id);
        if (!z) return;
        e = treffer.find(t => t.inst.id === z.cardInstance.id) || e;
      }
      // Nutzlose Aktivierung (s. Kopf): gegen unverringer-/unnegierbaren Schaden (`canBeNegated: false`, `cannotBeReduced`, True Damage) bezahlt, aber der Eintrag bleibt.
      const unaufhaltsam = e.canBeNegated === false || !!e.cannotBeReduced || !!e.cannotBeNegated || e.trueDamage === true;
      if (!(await bezahlen(ctx, e.inst.name, unaufhaltsam ? { cannotBeNegated: true, cannotBeReduced: true } : null, e.source))) return;
      if (unaufhaltsam) return;
      if (typeof e.setAmount === 'function') e.setAmount(0); else e.amount = 0;   // nur dieser Eintrag, Zusatzeffekte bleiben
    },
  },
};
