// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Escape Device"
//  Artifact (Reaction, Cost 5)
//
//  "Play this card immediately when a Hero you control would be
//   affected by an Attack or Spell whose level is equal to or lower
//   than the number of \"Future Tech Escape Device\" cards in your
//   discard pile. Negate all effects (including damage) the Attack or
//   Spell has on that Hero. You can only use 1 \"Future Tech Escape
//   Device\" on each of your Heroes per turn."
//
//  ── Die Verteidigung des Archetyps ──
//  Mit leerer Ablage schuetzt sie gegen NICHTS (Stufe ≤ 0 trifft nur
//  stufenlose Karten), mit drei Kopien gegen fast alles. Wieder der
//  Archetyp-Vertrag, diesmal defensiv — und wieder zaehlt sie sich
//  nicht selbst mit (Als Ruling 21.8.).
//
//  ── ZWEI WEGE, und bei Flaeche eine echte Immunitaet ──
//  [Als Vorgabe 21.8.: „Auch bei AoE sollte Escape Device ALLE Effekte
//   an dem gewählten Helden negieren, inklusive Status und anderen
//   Nebeneffekten."]
//
//  ① EIN eigenes Ziel → `isPostTargetReaction` mit
//    `{ effectNegated: true }`. Bauform von Invisibility Cloak: dessen
//    Kniff ist die Ein-Ziel-Bedingung — dann IST „die Karte ganz
//    negieren" dasselbe wie „ihre Effekte auf diesem Helden negieren".
//
//  ② MEHRERE eigene Ziele → die Karte darf NICHT ganz negiert werden
//    (die anderen Ziele sollen getroffen werden). Stattdessen bekommt
//    der gewaehlte Held eine **Effekt-Immunitaet gegen genau diese
//    Quelle** (`engine.grantEffectImmunity`, v543). Die Engine prueft
//    sie im Schadens- UND im Statuspfad, also faellt fuer diesen Helden
//    wirklich ALLES aus, nicht nur der Schaden.
//    Erkannt wird die Quelle ueber die OBJEKTIDENTITAET — dieselbe
//    Technik wie bei Angler Angel: ein Flaechenschlag reicht EIN
//    Quellobjekt an jeden Treffer weiter. Der Schutz endet damit von
//    selbst, sobald die naechste Karte ein neues Objekt baut.
//
//  Der alte `isPreDamageReaction`-Rueckfall ist weg — er konnte nur
//  Schaden und war damit schwaecher als der Kartentext.
//
//  Bei mehreren eigenen Zielen waehlt der Spieler, WELCHER Held
//  entkommt; bei einem Ziel gibt es nichts zu waehlen.
//
//  Beide Wege teilen sich dieselbe Sperre, sodass ein Held pro Zug
//  wirklich nur einmal entkommt.
//
//  ── „1 je Held pro Zug" ──
//  Harte Sperre je HELD, nicht je Spieler: der Schluessel traegt den
//  Heldenindex. (`claimHOPT` haengt den Spielerindex selbst an.)
//  Spielgestalter-Entscheidung 16.11.2026: gestempelt mit dem BEGINN der
//  Aktivierung (`stempelBeiAktivierung`, vor dem Gegenreaktions-Fenster) —
//  auch ein danach negierter Escape Device verbraucht den Einsatz für
//  diesen Helden.
// ═══════════════════════════════════════════

const { zaehleInAblage } = require('./_future-tech-shared');

const CARD_NAME = 'Future Tech Escape Device';

/** Gemeinsame Sperre beider Wege: 1 Einsatz je HELD und Zug. */
function sperreFrei(gs, ownerIdx, heroIdx) {
  return gs.hoptUsed?.[`ft-escape:${heroIdx}:${ownerIdx}`] !== gs.turn;
}

/**
 * ★ W33a (Al, 22.10.2026: „Escape Device soll, wie ALLE Karten, die 'Hero you control' sagen, nach aktueller Kontrolle gehen, also Kontrolleur, nicht Owner."):
 * „a Hero you control" = der Held, den `pi` GERADE kontrolliert (`heroSideOf`: Charme-Marke > dauerhafte Übernahme > Spalte) – ein übernommener Gegnerheld ja, ein
 * abgegebener eigener Held nein. `t.owner` bleibt die BRETTSEITE (Ziel-ID, Immunität, Animation). Schlüssel der Einmal-Sperre: Held der eigenen Spalte wie bisher der
 * Index, ein übernommener Gegnerheld `<Seite>:<Index>` (sonst Kollision mit dem gleich indizierten eigenen Helden).
 */
function kontrolliert(engine, pi, t) {
  if (!t || t.type !== 'hero') return false;
  const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
  if (!hero?.name) return t.owner === pi;
  return engine.heroSideOf(t.owner, hero) === pi;
}
/** Eigene getroffene Heroes, die noch entkommen können. Wer gegen diese Quelle schon geschützt ist (erste Kopie, Accidental Dodge …), wird nicht mehr „affected" (Spielgestalter 23.12.2026). */
function kandidaten(engine, pi, targetedHeroes, sourceCard) {
  return (targetedHeroes || []).filter(t => kontrolliert(engine, pi, t) && sperreFrei(engine.gs, pi, heldSchluessel(pi, t))
    && !engine.hasEffectImmunity(t.owner, t.heroIdx, sourceCard));
}
function heldSchluessel(pi, t) {
  return t.owner === pi ? t.heroIdx : `${t.owner}:${t.heroIdx}`;
}

/**
 * Bei mehreren eigenen Zielen entscheidet der Spieler, wer entkommt.
 *
 * ★ Die Auswahlliste MUSS aus `engine.getHeroTargets(pi)` kommen
 *   (Als Befund 21.8.: „konnte kein Ziel wählen, saß im Target
 *   Picker fest"). Die Eintraege aus `targetedHeroes` tragen nicht
 *   zwingend die kanonischen Ziel-Ids, auf die der Client seine
 *   Klickflaechen abbildet — mit ihnen bewirkt ein Klick nichts.
 */
async function waehleHeld(engine, pi, eigene) {
  let ziel = eigene[0];
  if (eigene.length > 1) {
    const erlaubt = new Set(eigene.map(t => `${t.owner}:${t.heroIdx}`));
    const auswahl = engine.getControlledHeroTargets(pi).filter(t => erlaubt.has(`${t.owner}:${t.heroIdx}`));   // W33a: kontrollierte Helden (Brettseite in der ID)
    if (auswahl.length > 1) {
      const wahl = await engine.promptEffectTarget(pi, auswahl, {
        title: CARD_NAME,
        description: 'Choose which of your Heroes escapes — it ignores every effect of this card.',
        confirmLabel: '🛡️ Escape!',
        confirmClass: 'btn-success',
        greenSelect: true,
        cancellable: false,
        maxTotal: 1,
      });
      const id = Array.isArray(wahl) ? wahl[0] : wahl;
      const gewaehlt = auswahl.find(t => t.id === id);
      if (gewaehlt) ziel = eigene.find(t => t.owner === gewaehlt.owner && t.heroIdx === gewaehlt.heroIdx) || ziel;
    } else if (auswahl.length === 1) {
      ziel = eigene.find(t => t.owner === auswahl[0].owner && t.heroIdx === auswahl[0].heroIdx) || ziel;
    }
  }
  return ziel;
}

module.exports = {
  // ★ KEIN `isReaction: true` (Als Befund 21.8.: „feuert bei jeder
  //   Gelegenheit, inklusive Phasenwechsel"). Das Flag meldet eine
  //   Karte bei der allgemeinen REAKTIONSKETTE an — und die filtert nur
  //   ueber `reactionCondition`, WENN es eine gibt (_engine.js ~24092).
  //   Diese Karte hatte keine, also wurde sie bei JEDEM Kettenfenster
  //   angeboten. Invisibility Cloak, Bamboo Shield und Anti Magic
  //   Shield tragen das Flag ebenfalls nicht: sie sind reine
  //   Post-Target-Reaktionen und melden sich nur ueber ihr eigenes
  //   Fenster an.
  canActivate: () => false,

  isPostTargetReaction: true,
  // Spielgestalter-Entscheidung 17.11.2026: „would be AFFECTED" — wird auch ohne Zielwahl angeboten (`heroAffectWindow`: Healing Melody, Anhänge, nur ein Empfänger …).
  affectFenster: true,
  // Spielgestalter-Entscheidung 16.11.2026 (nutzlose Aktivierungen sind erlaubt): gegen Schaden, der laut Kartentext nicht negiert werden kann (Rockfall, Pressure Projectile, Acid Vial: `damageCannotBeReducedOrNegated`)
  // wird die Karte angeboten und wirkt nicht (N3: `piercing`); die CPU waehlt das nicht.
  uselessVsUnstoppableDamage: true,

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, opts) {
    if (!targetedHeroes || targetedHeroes.length === 0) return false;
    // Eigene Helden unter den Zielen, fuer die die Sperre noch frei ist.
    const eigene = kandidaten(engine, pi, targetedHeroes, sourceCard);
    if (eigene.length === 0) return false;

    // ★ NUR eine echte Attack- oder Spell-KARTE (Als Befund 21.8.:
    //   „feuert bei jeder Kleinigkeit"). Meine erste Fassung liess
    //   zusaetzlich den Laufzeit-Schadenstyp gelten UND behandelte
    //   Quellen ohne Katalogeintrag als Stufe 0 — damit sprang die
    //   Karte auf Statusticks, Heldeneffekte und alles an, was
    //   irgendwann durch ein Zielfenster laeuft. Die Stufe ist
    //   ausserdem der halbe Kartentext: ohne Katalogeintrag gibt es
    //   keine Stufe, also auch keine Entscheidung.
    const db = engine._getCardDB();
    // W30a (Al, 21.10.2026): Stempel `treatedAsAttack` (Alluring Light, Clash of Champions …) = Fighting-Level des Helden statt gedruckter Kartenstufe.
    const stempel = engine._stempelStufe?.(sourceCard, opts?.damageType);
    if (stempel != null) return stempel <= zaehleInAblage(gs, pi, CARD_NAME);
    const srcData = sourceCard?.name ? db[sourceCard.name] : null;
    if (!srcData) return false;
    if (srcData.cardType !== 'Attack' && srcData.cardType !== 'Spell') {
      // W26a (Al, Welle 26): als Attack/Spell geltender Heldeneffekt (Alice, Broghan, Brackle, Arthor, Heragas, Kohta) zählt als Stufe 0
      // (Statusticks und sonstige Heldeneffekte haben weiter keine Stufe).
      const hs = engine._heldenEffektStufe?.(sourceCard.name, opts?.damageType, sourceCard);   // W27a: auch Gegenstandseffekte (Stempel am Quellobjekt)
      return hs != null && hs <= zaehleInAblage(gs, pi, CARD_NAME);
    }

    return engine.spellStufeImFlug(srcData, sourceCard, pi) <= zaehleInAblage(gs, pi, CARD_NAME);   // 16.12.: bei Spells die wirksame Stufe (Castle of the Light Brigade & Co.)
  },

  /**
   * ★ Spielgestalter-Entscheidung 16.11.2026: „1 je Held pro Zug" ist mit dem BEGINN der Aktivierung verbraucht — auch wenn die Karte danach negiert wird (Cute Camera …).
   * Der Held, der entkommt, wird deshalb schon HIER gewählt (mehrere eigene Ziele: der Spieler wählt vor dem Gegenreaktions-Fenster) und die Sperre für ihn gestempelt; `postTargetResolve`
   * übernimmt die Wahl (`engine._ftEscapeWahl`). Kontext (`extra.postTarget`) liefert das Post-Target-Fenster der Engine (`_reaktionGespielt`).
   */
  async stempelBeiAktivierung(engine, pi, extra) {
    const t = extra?.postTarget;
    if (!t) return;
    const eigene = kandidaten(engine, pi, t.targetedHeroes, t.sourceCard);
    if (eigene.length === 0) return;
    const ziel = await waehleHeld(engine, pi, eigene);
    if (!ziel) return;
    engine.claimHOPT(`ft-escape:${heldSchluessel(pi, ziel)}`, pi);
    engine._ftEscapeWahl = { pi, turn: engine.gs.turn, owner: ziel.owner, heroIdx: ziel.heroIdx };
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard) {
    const gs = engine.gs;
    // Die Wahl samt Stempel stammt aus der Aktivierung (`stempelBeiAktivierung`); ohne sie (KI-Simulation, anderer Weg) wie bisher: wählen und stempeln.
    const vorab = engine._ftEscapeWahl;
    delete engine._ftEscapeWahl;
    let ziel = (vorab && vorab.pi === pi && vorab.turn === gs.turn)
      ? ((targetedHeroes || []).find(t => t.type === 'hero' && t.owner === vorab.owner && t.heroIdx === vorab.heroIdx) || null)
      : null;
    if (!ziel) {
      const eigene = kandidaten(engine, pi, targetedHeroes, sourceCard);
      if (eigene.length === 0) return {};
      ziel = await waehleHeld(engine, pi, eigene);
      if (!engine.claimHOPT(`ft-escape:${heldSchluessel(pi, ziel)}`, pi)) return {};
    }

    engine._broadcastEvent('play_zone_animation', {
      type: 'shield_bubble', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1,
    });
    await engine._delay(480);

    engine.log('ft_escape_device', {
      player: gs.players[pi]?.username, hero: ziel.cardName,
      negated: sourceCard?.name || 'an Attack or Spell',
    });

    // ★ IMMER Immunitaet, NIE `effectNegated` (Als Vorgabe 21.8.: „bei
    //   Single-Target-Spells wird keine Animation abgespielt — die
    //   sollte es schon geben, nur die EFFEKTE werden geblockt").
    //   Die Karte laeuft also sichtbar durch; nur an diesem einen
    //   Helden prallt alles ab. Frueher hat der Ein-Ziel-Fall die
    //   ganze Karte negiert — das unterdrueckte auch ihre Anzeige.
    // Spielgestalter-Entscheidung 16.11.2026: „Negate all effects … the Attack or Spell has on that Hero" gilt für die GANZE Auflösung — auch für spätere Zielfenster derselben Karte
    // (Ricochet, Duel, Divine Gift of Equality …), die die Immunitätsliste sonst leerten, bevor Schaden/Wirkung ankam (`ueberFenster`: endet mit der Auflösung, `endeEffektImmunitaeten`).
    engine.grantEffectImmunity(ziel.owner, ziel.heroIdx, sourceCard, { ueberFenster: true });   // W33a: Brettseite des Helden (bei eigenem Helden = pi)
    engine.sync();
    return {};
  },
};
