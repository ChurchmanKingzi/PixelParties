// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Ditz Monami"
//  Hero · 400 HP · 30 ATK · Starting Abilities: Charme, Support Magic
//
//  "Whenever a Hero you control takes damage from an opponent's card
//   or effect, you may place a "Cute" Creature from your hand into
//   that Hero's free Support Zone, and if you do, draw a card."
//  (Text von Al am 1.9. aktualisiert: kein „Once per turn" mehr.)
//
//  ── ALS RULINGS (1.9.), BINDEND ───────────────────────────────────
//  • PLACE, nicht summon: der getroffene Held muss NACH dem Schaden
//    nicht mehr leben und darf Frozen / Stunned / Negated sein. Die
//    Zonen kommen deshalb aus `getFreeSupportZones(pi)` OHNE
//    `livingHeroesOnly`, gefiltert auf den getroffenen Helden; und
//    `actionPlaceCreature` prueft von sich aus keinen Heldenzustand
//    (CARD_API „place vs summon"). Insel-Zonen (Flying Island) zaehlen
//    mit — der Sammler liefert sie.
//  • Keine Action, keine Level-Beschraenkung, normale Place-Regeln
//    (summonLocked, Artifact-Creature-Sperre — beides prueft
//    `actionPlaceCreature`).
//  • Kein HOPT: „Whenever" — jeder qualifizierende Treffer, auch
//    mehrere pro Zug (Mehrziel-Spell → je Held einmal).
//
//  ── UMSETZUNG ─────────────────────────────────────────────────────
//  • Hook `afterDamage`: Ziel ist ein eigener Held, `realDealt > 0`,
//    Quelle gehoert dem Gegner (`source.owner`/`controller`). Status-
//    Ticks ohne Besitzer (Burn/Poison) zaehlen NICHT als „opponent's
//    card or effect". ← LESART.
//  • „Cute" Creature: Kanon `hasCuteInName` (Wortgrenze — „Cuteness
//    Sensor" zaehlt nicht, „Cute Spider" schon).
//  • Monami selbst: lebend und nicht stummgeschaltet — das filtert
//    `runHooks` zentral.
//  • Ablauf: Galerie der Cute-Creatures (abbrechbar) → Zone (auto bei
//    genau einer, sonst Picker) → place → draw 1.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { hasCuteInName } = require('./_cute-shared');

const CARD_NAME = 'Cute Ditz Monami';

/** Cute-Creatures in der Hand, mit Anzahl (Galerie-Form wie Drill Sergeant). */
function cuteHandCards(engine, pi) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const counts = new Map();
  // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
  for (const n of engine.handUndVorratListe(pi)) {
    const cd = cardDB[n];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (!hasCuteInName(n)) continue;
    counts.set(n, (counts.get(n) || 0) + 1);
  }
  return [...counts.entries()].map(([name, count]) => ({ name, source: 'hand', count }));
}

/** Freie Zonen GENAU des getroffenen Helden — place: ohne Lebens-/Statusfilter. */
function freieZonenDesHelden(engine, pi, heroIdx, seite = pi, cardName = null) {
  // Kontrolle statt Seite (Styx 28.9.): Zonen tragen `owner` (physische Seite).
  // W62a: mit `cardName` zaehlt auch die Zone einer GLEICHNAMIGEN Creature (Alice-Teilung, `beschwoerZonenFuer`).
  return engine.beschwoerZonenFuer(pi, cardName, { nachKontrolle: true, platzAus: 'hand' })
    .filter(z => z.owner === seite && z.heroIdx === heroIdx);
}

module.exports = {
  activeIn: ['hero'],

  hooks: {
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;                 // nur Helden
      // Kontrolle statt Seite (Styx 28.9.): „a Hero you control" — auch
      // ein uebernommener Held der Gegenspalte, kein abgegebener eigener.
      const eintrag = engine.heroesControlledBy(pi).find(e => e.hero === ziel);
      if (!eintrag) return;                                        // kontrollierter Held
      const heroIdx = eintrag.heroIdx, seite = eintrag.physOwner;
      if (!((ctx.realDealt ?? ctx.amount) > 0)) return;            // „takes damage"
      const q = ctx.source;
      const quellSeite = q?.controller ?? q?.owner;
      if (quellSeite === undefined || quellSeite === pi) return;   // gegnerische Karte/Effekt

      const karten = cuteHandCards(engine, pi).filter(k => freieZonenDesHelden(engine, pi, heroIdx, seite, k.name).length > 0);   // W62a: Zone je Karte
      if (karten.length === 0) return;
      if (ps.summonLocked) return;                                 // normale Place-Regel

      const held = ziel;
      const wahl = await ctx.promptCardGallery(karten, {
        title: CARD_NAME,
        description: `${held?.name || 'Your Hero'} took damage. Place a "Cute" Creature from your hand into its free Support Zone and draw a card?`,
        confirmLabel: '💕 Place!',
        confirmClass: 'btn-success',
        cancellable: true,
      });
      if (!wahl || wahl.cancelled || !wahl.cardName) return;
      const cardName = wahl.cardName;
      if (!engine._rxQuelleFuer(ps, cardName)) return;   // Hand oder Crestinas Vorrat
      await engine.showTriggeredEffect(CARD_NAME);   // Regel: aktivierter Effekt zeigt seine Karte

      const zonen = freieZonenDesHelden(engine, pi, heroIdx, seite, cardName);   // W62a: Zone der gewaehlten Karte (frei oder geteilt)
      if (zonen.length === 0) return;
      let dest = zonen[0];
      if (zonen.length > 1) {
        const zp = await ctx.promptZonePick(
          zonen.map(z => ({ owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx, ownerIdx: z.owner, ...(z.shared ? { shared: true, stackDepth: z.stackDepth, label: z.label } : {}) })),   // W63a: geteilte Zone (Alice) vorn, mit Kennzeichen
          { title: CARD_NAME, description: `Choose a free Support Zone for ${cardName}.`, cancellable: true, previewCardName: cardName },
        );
        if (!zp || zp.cancelled || typeof zp.heroIdx !== 'number' || typeof zp.slotIdx !== 'number') return;
        const m = zonen.find(z => z.heroIdx === zp.heroIdx && z.slotIdx === zp.slotIdx);
        if (!m) return;
        dest = m;
      }

      const placed = await engine.heldPlatziert(ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx, () => engine.actionPlaceCreature(cardName, pi, dest.heroIdx, dest.slotIdx, {
        source: 'hand', sourceName: CARD_NAME,
        ...(seite !== pi ? { heldSeite: seite } : {}),   // Kontrolle statt Seite (Styx 28.9.)
      }), { seite, heroIdx: dest.heroIdx });
      if (!placed?.inst) return;

      engine.log('monami_place', {
        player: ps.username, card: cardName, hero: held?.name,
        heroIdx: dest.heroIdx, zoneSlot: dest.slotIdx, source: q?.name,
      });
      // „and if you do, draw a card"
      await engine.actionDrawCards(pi, 1, { source: CARD_NAME });
      engine.sync();
    },
  },
};
