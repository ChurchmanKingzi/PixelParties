// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Laser Cannon"
//  Artifact (Equipment, Cost 60)
//
//  "This card's Cost in your hand is decreased by 20 for every copy of
//   \"Future Tech Laser Cannon\" in your discard pile. Equip this card to
//   a Hero you control. You may once per turn deal 100 damage to any
//   target on the board. You can only control 1 \"Future Tech Laser
//   Cannon\" at a time."
//
//  ── Neufassung ──
//  Fruehere Fassung: +100 Attack am Traeger. Jetzt ein aktivierbarer
//  Ausruestungs-Effekt (Muster Pocket Catapult): Klick auf die Karte,
//  einmal pro Zug 100 Schaden auf ein beliebiges Ziel des Bretts.
//  Der ATK-Zuschlag samt Buchungs-/Rueckbuchungs-Hooks ist weg.
//
//  ── Der Preis (unveraendert) ──
//  60 Gold; mit drei Kopien in der Ablage kostet sie nichts. Neuer
//  Vertrag `selfCostReduction(gs, pi, cardData, engine)` (v541), von
//  Server (zwei Kostenrechnungen + Anzeige) gelesen. Wie ueberall
//  zaehlt sie sich nicht selbst mit (Als Ruling 21.8.).
//
//  ── „Only 1 at a time" ──
//  `canPlayWithHero` sperrt das Spielen/Ausruesten, solange die eigene
//  Kontrolle schon eine Kopie auf dem Brett hat (Muster Debt-O-Tron
//  `onlyOneAtATime`). Der Server wertet den Vertrag fuer Artefakte aus
//  und graut die Handkopien aus; auch Effekt-Wege (Ausruesten aus Deck/
//  Ablage, Copy Device) fragen ihn.
//
//  ── Der Schuss ──
//  `equipEffect` — keine Aktion, Main Phase des eigenen Zuges, nicht bei
//  Frozen/Stunned/Webbed-Traeger (Engine-Standard). „Once per turn" ist
//  bei Karten je Instanz: Sperre `equip-effect:<id>`; Abbruch (`false`)
//  gibt sie zurueck. „any target on the board": Helden und Creatures
//  beider Seiten, normale Zielregeln. Schadenstyp `artifact`.
//  Bild (app-fx-102): Aufladen an der Kanone (Glut wird gesogen), tiefroter
//  Pixel-Laserstrahl mit Funkenregen, Einschlag mit Truemmern, Rauch, Rissen; Klaenge `ability_activate`, `laser`, `damage`.
//  Der Server wartet `SCHUSS_TREFFER_MS` bis zum Einschlag, dann Schaden.
// ═══════════════════════════════════════════

const { zaehleInAblage } = require('./_future-tech-shared');

const CARD_NAME = 'Future Tech Laser Cannon';
const SCHADEN = 100;
const RABATT_JE_KOPIE = 20;
/** Gleich app-fx-102 `TREFFER_MS` (der Strahl erreicht das Ziel); der Test vergleicht beide Zahlen. */
const SCHUSS_TREFFER_MS = 420;
const SCHUSS_REST_MS = 260;   // Wartezeit nach dem Treffer; Truemmer und Rauch laufen im Client bis SCHUSS_MS (1000) weiter, ohne dass der Server wartet

/**
 * „You can only control 1 "Future Tech Laser Cannon" at a time.": gezählt nach dem KONTROLLEUR DES TRÄGERS (auch an übernommenen Helden, auch eine Copy Device, die gerade eine
 * Cannon ist). `ausser`: die Kopie, die gerade umgehängt wird.
 */
function kontrolliertSchonEine(engine, pi, ausser = null) {
  const ist = i => i !== ausser && (i.counters?._effectOverride || i.name) === CARD_NAME;
  if (engine.kopienAnKontrolliertenHelden) return engine.kopienAnKontrolliertenHelden(pi, ist) > 0;
  return (engine.cardInstances || []).some(i => ist(i) && i.zone === 'support' && !i.faceDown && (i.controller ?? i.owner) === pi);
}

module.exports = {
  isEquip: true,
  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md.
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],
  equipEffect: true,

  /** −20 je Kopie in der Ablage („in your hand": gilt nur fuer die Handkarte). Der Server deckelt bei 0. */
  selfCostReduction(gs, pi /*, cardData, engine */) {
    return RABATT_JE_KOPIE * zaehleInAblage(gs, pi, CARD_NAME);
  },

  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    return !engine || !kontrolliertSchonEine(engine, pi);
  },
  /** Dieselbe Regel für JEDEN Ausrüst-Weg (Copy Device, Overcharge, Deepsea Treasure …): `playerIdx` = Brettseite des Trägers. */
  canEquipToHero(gs, playerIdx, heroIdx, engine, opts = {}) {
    return !engine || !kontrolliertSchonEine(engine, heroIdx != null && engine.kontrolleurVonHeld ? engine.kontrolleurVonHeld(playerIdx, heroIdx) : playerIdx, opts.ausser);
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const inst = ctx.card;

    const ziel = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'artifact',
      baseDamage: SCHADEN,
      title: CARD_NAME,
      description: `Deal ${SCHADEN} damage to any target on the board.`,
      confirmLabel: `Fire! (${SCHADEN})`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });
    if (!ziel) return false;   // abgebrochen → Sperre zurueck, nichts sichtbar

    const istHeld = ziel.type === 'hero';
    engine._broadcastEvent('play_laser_cannon_shot', {
      from: { owner: ctx.cardHeroOwner ?? pi, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot },
      to: { owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: istHeld ? -1 : ziel.slotIdx },
      ms: SCHUSS_TREFFER_MS,
    });
    await engine._delay(SCHUSS_TREFFER_MS);
    engine._broadcastEvent('play_screen_shake', { intensity: 'medium' });   // Gravitas: der Einschlag lässt das Brett wackeln (Pixel-Wackeln, app-fx-67)

    const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: -1 };   // Artifact-Schaden „im luftleeren Raum" wie Book of Doom, nicht der Schaden des Trägers (Spielgestalter 25.12.2026, Nr. 112)
    if (istHeld) {
      const held = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
      if (held && held.hp > 0) await engine.actionDealDamage(quelle, held, SCHADEN, 'artifact');
    } else if (ziel.cardInstance) {
      await engine.actionDealCreatureDamage(quelle, ziel.cardInstance, SCHADEN, 'artifact',
        { sourceOwner: pi, canBeNegated: true });
    }
    await engine._delay(SCHUSS_REST_MS);   // Einschlagring zu Ende laufen lassen
    engine.log('ft_laser_cannon_shot', { player: gs.players[pi]?.username, target: ziel.cardName || null, amount: SCHADEN });
    engine.sync();
    return true;
  },

  hooks: {},
};
