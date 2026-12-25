// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Bomb"
//  Potion (Normal)
//
//  "Deal 20 damage to all targets your opponent controls times the
//   number of different \"Future Tech\" cards in your discard pile.
//   This damage cannot exceed 100. You can only play 1 \"Future Tech
//   Bomb\" per turn."
//
//  ── Die zweite Zählart des Archetyps ──
//  Nicht „wie viele Kopien von MIR", sondern „wie viele VERSCHIEDENE
//  Future-Tech-Namen". Die Bombe belohnt also Breite statt Tiefe — wer
//  mit Mysterious Core drei verschiedene Artefakte entsorgt hat, trifft
//  härter als jemand mit drei Kopien derselben Karte.
//
//  Und wie alles hier zählt sie sich NICHT selbst mit (Als Ruling
//  21.8.): bei leerer Ablage 0 Schaden. Die Bombe bleibt trotzdem
//  spielbar — sie ist danach selbst ein Name in der Ablage.
//
//  ── Der Deckel ──
//  „This damage cannot exceed 100" heißt: 5 verschiedene Namen sind das
//  Maximum, alles darüber verpufft. Bewusst VOR der Schadensausteilung
//  gedeckelt, nicht danach — Erhöhungen von außen (Angler Angel) sollen
//  auf den gedeckelten Wert wirken dürfen, nicht auf den rohen.
//
//  ── Gleichzeitig, nicht nacheinander ──
//  Alle Ziele teilen sich EIN Quellobjekt. Das ist die Kennzeichnung,
//  an der Angler Angel „das fällt gleichzeitig" erkennt (v518) — sonst
//  bekäme nur das erste Ziel den Bonus.
// ═══════════════════════════════════════════

const { verschiedeneFutureTechInAblage } = require('./_future-tech-shared');

const CARD_NAME = 'Future Tech Bomb';
const JE_NAME = 20;
const DECKEL = 100;

module.exports = {
  damageCap: DECKEL,   // auch Boni heben ihn nicht darüber (Engine `_attackDeckelFuer`)
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT('future-tech-bomb', pi); },

  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  isPotion: true,

  canActivate(gs, playerIdx) {
    // Harte Rundensperre — sonst KEIN Gate: eine Bombe ohne Ablage ist
    // eine legitime (wenn auch magere) Investition in die Ablage.
    return gs.hoptUsed?.[`future-tech-bomb:${playerIdx}`] !== gs.turn;
  },

  async resolve(engine, pi) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const oi = engine.opponentOf(pi);
    if (!ps) return;

    engine.claimHOPT('future-tech-bomb', pi);

    const namen = verschiedeneFutureTechInAblage(gs, pi);
    const schaden = Math.min(DECKEL, JE_NAME * namen);

    engine.log('ft_bomb', {
      player: ps.username, names: namen, damage: schaden,
      capped: JE_NAME * namen > DECKEL,
    });

    if (schaden <= 0) { engine.sync(); return; }

    const ziele = [...engine.getControlledHeroTargets(oi), ...engine.getCreatureTargets(oi)];   // „targets your opponent controls" = nach KONTROLLE (übernommene Helden zählen zu ihrem Kontrolleur), nicht nach Spalte
    if (ziele.length === 0) { engine.sync(); return; }

    // ── Wuchtigere Explosion (Als Rueckmeldung 21.8.) ──
    // Statt der Standard-`explosion` der skalierende Feuerschlag
    // `soul_shard_inferno`: weisser Kern, aufsteigende Flammensaeule,
    // nachgelagerte zweite Welle — und `intensity` (1-8) steuert, wie
    // heftig. Das koppelt die Show an den Schaden: eine 20er-Bombe
    // knallt kleiner als eine gedeckelte 100er. Die Animation hat
    // bereits einen Klang (`elem_fire`), es ist also kein neuer Typ
    // und damit auch keine neue Klangzeile noetig.
    const wucht = Math.max(1, Math.min(8, Math.round(schaden / 12)));
    for (const t of ziele) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'soul_shard_inferno', intensity: wucht,
        owner: t.owner, heroIdx: t.heroIdx,
        zoneSlot: t.type === 'equip' ? t.slotIdx : -1,
      });
    }
    await engine._delay(520);

    // EIN Quellobjekt für den ganzen Schlag — siehe Kopf.
    const quelle = { name: CARD_NAME, owner: pi, heroIdx: -1, controller: pi };
    // ★ v1043 („Interference"): EIN Schlag auf mehrere Ziele.
    // Gezaehlt wird, was WIRKLICH getroffen wird — bei nur einem
    // lebenden Ziel greift der Schutz nicht (Als Vorgabe 12.9.).
    // ★ v1392: Treffer über die EINE Stelle für Mehrfachtreffer.
    await engine.dealDamageToTargets(quelle, ziele.map(t => t.type === 'hero'
      ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx }
      : { type: 'creature', inst: t.cardInstance, owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx }), {
      damage: schaden, damageType: 'potion', sourceName: CARD_NAME, hitDelay: 0,   // Potion-Schaden wie Acid Vial / Bottled Lightning — nicht 'other' (Schadenstypen, CARD_API)
    });
    engine.sync();
  },
};
