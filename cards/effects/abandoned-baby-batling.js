// ═══════════════════════════════════════════
//  CARD EFFECT: "Abandoned Baby Batling"
//  Creature (Summoning Magic Lv1, 10 HP, subtype Reaction) — PP MSTR
//
//  „Immediately summon this Creature when a Hero you control that can summon it takes damage during your opponent's turn by increasing that damage by 40.
//   This Creature must be summoned by the damaged Hero."
//
//  Vorbild: „Doomed Town Guard" (Reaction-Creature aus der Hand, Bestätigung → Zonenwahl → `summonCreatureWithHooks`, bewusst KEIN `isReaction: true`).
//  Unterschiede:
//   • AUSLÖSER: `beforeDamage` aus der Hand — ein Held, den du kontrollierst, nimmt im Zug des GEGNERS Schaden (jede Quelle, jede Schadensart über den Hook; Betrag > 0).
//     Das Fenster öffnet VOR der Schadensrechnung; der Zuschlag (+40) ist ein flacher Bonus (`ctx.modifyAmount`, „Punkt vor Strich" — Reduktionen/Halbierungen
//     rechnen danach mit; `cannotBeIncreased` lässt den Bonus verfallen, die Beschwörung bleibt). Wird die Beschwörung negiert, entfällt der Zuschlag (der Effekt ist negiert).
//   • BESCHWÖRER: ausschließlich der GESCHÄDIGTE Held („must be summoned by the damaged Hero"): nur freie Support Zones DIESES Helden stehen zur Wahl, und er muss sie beschwören
//     dürfen (lebend, nicht Frozen/Stunned/Webbed/Bound, Summoning Magic Lv1 — `_canHeroActivateSurprise`/`heroMeetsLevelReq`).
//   • NICHT NORMAL SPIELBAR: `neverPlayable` — aus der Hand lässt sich die Karte nicht als Aktion beschwören (Handkarte grau, Server und CPU lehnen ab). Beschwören darf sie nur
//     ihr eigener Effekt oder ein EXTERNER Beschwörungseffekt (Deck/Ablage/Hand-Beschwörer wie Necromancy, Monster in a Bottle …; sie nutzen `summonFromPile`, nicht den Handweg).
//  TRUE DAMAGE (Acid Vial, Rockfall …): „cannot be reduced or negated" verbietet nur Senken/Negieren — ERHÖHEN geht. Der Hook `beforeTrueDamage` (nur Erhöhungen) öffnet dasselbe Fenster
//  (dieselbe Funktion wie `beforeDamage`); der +40-Bonus gilt dort ebenso.
//  CPU (auch Puzzle-Gegner): setzt die Reaction ein, außer der ERHÖHTE Schaden würde den Helden töten, der normale aber nicht (`cpuResponse`).
// ═══════════════════════════════════════════

const CARD_NAME = 'Abandoned Baby Batling';
const ZUSCHLAG = 40;

/** Darf der Held (physische Adresse `feld`/`hi`, Kontrolleur `pi`) die Karte beschwören? Wie bei Doomed Town Guard: lebend, nicht Frozen/Stunned/Webbed/Bound, Stufe. */
function darfUeberHeld(engine, pi, feld, hi) {
  if (feld === pi) return engine._canHeroActivateSurprise(pi, hi, CARD_NAME) && !engine.gs.players[pi]?.heroes?.[hi]?.statuses?.bound;
  if (engine._reaktionGesperrt(pi, CARD_NAME) || engine.reactionAktionGesperrt(pi, feld, hi)) return false;   // eine Reaction ist eine Action
  const hero = engine.gs.players[feld]?.heroes?.[hi];
  if (!hero?.name || hero.hp <= 0) return false;
  const st = hero.statuses || {};
  if (st.frozen || st.stunned || st.webbed || st.bound || st.berserked) return false;
  return engine.heroMeetsLevelReq(feld, hi, engine._getCardDB()[CARD_NAME], { levelSourcePi: pi });
}

/** Freie Support Zonen des GESCHÄDIGTEN Helden, in die er sie beschwören darf (leer = die Karte bietet sich nicht an). */
function zonenDesHelden(engine, pi, feld, hi) {
  if (!darfUeberHeld(engine, pi, feld, hi)) return [];
  return engine.beschwoerZonenFuer(pi, CARD_NAME, { nachKontrolle: true }).filter(z => (z.owner ?? pi) === feld && z.heroIdx === hi);
}

module.exports = {
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)
  neverPlayable: true,       // „nicht normal beschwörbar": kein Handspiel als Aktion; nur der eigene Effekt oder ein externer Beschwörungseffekt

  // CPU: beide Fragen kosten sie keine Aktion; Betrag und HP gibt die Frage mit (`_batling`).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') {
      // Auch die Puzzle-CPU setzt die Reaction sonst IMMER ein — nur NICHT, wenn erst der erhöhte Schaden den Helden töten würde (der normale überlebt): dann lehnt sie ab.
      // Tötet schon der normale Schaden, kostet der Zuschlag nichts mehr — sie beschwört (Batling als Ersatzziel, Beschwörungs-Haken).
      const k = promptData._batling;
      return { confirmed: !k || !(k.amount < k.hp && k.amount + ZUSCHLAG >= k.hp) };
    }
    if (promptData?.type === 'zonePick') {
      const z = (promptData.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    return undefined;
  },

  hooks: {
    beforeDamage: (ctx) => reagiere(ctx),
    beforeTrueDamage: (ctx) => reagiere(ctx),   // True Damage lässt sich nicht senken, aber ERHÖHEN — Acid Vial & Co.
  },
};

/** Das Fenster beider Schadenshooks: Bestätigung → (Zonenwahl) → Beschwörung durch den geschädigten Helden → +40. */
async function reagiere(ctx) {
  if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat
  if (ctx.cancelled) return;
  if (ctx.cannotBeIncreased) return;   // „This damage cannot be increased" (Doomsday Bomb, Spirit of the Ultimate Gun …): die Karte bietet sich gar nicht erst an
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const ps = gs.players[pi];
  if (!ps || gs.activePlayer === pi) return;                                // nur im Zug des GEGNERS
  const hero = ctx.target;
  if (!hero?.name || !(hero.hp > 0) || !((ctx.amount || 0) > 0)) return;
  const feld = engine._findHeroOwner(hero);                                 // physische Seite des Helden
  if (!(feld >= 0)) return;
  if (engine.heroSideOf(feld, hero) !== pi) return;                         // „a Hero you control"
  const hi = gs.players[feld].heroes.indexOf(hero);
  if (hi < 0 || !engine._rxQuelleFuer(ps, CARD_NAME)) return;
  let zones = zonenDesHelden(engine, pi, feld, hi);
  if (zones.length === 0) return;

  const betrag = ctx.amount;
  const confirmed = await engine.promptGeneric(pi, {
    type: 'confirm',
    title: CARD_NAME,
    message: `${hero.name} is about to take ${betrag} damage! Summon ${CARD_NAME} with ${hero.name}? That damage is increased by ${ZUSCHLAG}.`,
    showCard: CARD_NAME,
    confirmLabel: '🦇 Summon!',
    cancelLabel: 'No',
    cancellable: true,
    gerrymanderEligible: false,   // OB er die Handkarte spielt, entscheidet nur ihr Besitzer (Entscheidung 171)
    _batling: { amount: betrag, hp: hero.hp },
  });
  if (!confirmed || confirmed.cancelled === true || confirmed.confirmed === false) return;

  // Nach dem Prompt neu prüfen — das Brett kann sich geändert haben.
  if (!engine._rxQuelleFuer(ps, CARD_NAME) || !(hero.hp > 0)) return;
  zones = zonenDesHelden(engine, pi, feld, hi);
  if (zones.length === 0) return;
  let dest = zones[0];
  if (zones.length > 1) {
    const pick = await engine.promptGeneric(pi, {
      type: 'zonePick', title: CARD_NAME,
      description: `Summon ${CARD_NAME} into which Support Zone of ${hero.name}?`,
      zones, cancellable: true,
    });
    if (!pick || pick.cancelled) return;
    dest = zones.find(z => (z.owner ?? pi) === (pick.owner ?? feld) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx)
      || zones.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx);
    if (!dest) return;
  }

  // Grundregel (CARD_API): ein aus einem Hook aktivierter Effekt streamt seine Karte an BEIDE Spieler — erst NACH dem Ja.
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: `batling:${gs.turn}:${hero.name}` });
  const q = engine._rxQuelleFuer(ps, CARD_NAME);
  if (!q) return;
  const handIdx = q.idx;
  engine.rxNimm(ps, q);
  const res = await engine.summonCreatureWithHooks(
    CARD_NAME, feld, dest.heroIdx, dest.slotIdx,
    { source: CARD_NAME, alsReaction: true, ...(q.ausVorrat ? { fromHand: true } : { fromHandIdx: handIdx }), summonWindow: true, ...(feld !== pi ? { controller: pi } : {}) },
  );
  // Negiert (Off Duty & Co.): die Karte ist schon geroutet, der Schaden steigt trotzdem — negiert ist nur die Beschwörung (Spielgestalter 23.12.2026)
  if (res?.negated) { ctx.modifyAmount(ZUSCHLAG); engine.sync(); return; }
  if (!res?.inst) { engine.handZugangSync(ps, CARD_NAME, { von: 'rueckgabe', ohneInstanz: true }); return; }

  ctx.modifyAmount(ZUSCHLAG);   // „by increasing that damage by 40" — flacher Bonus, rechnet mit den übrigen Modifikatoren
  engine.log('abandoned_baby_batling_summon', { player: ps.username, hero: hero.name, bonus: ZUSCHLAG });
  engine.sync();
}
