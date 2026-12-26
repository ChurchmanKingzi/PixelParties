// ═══════════════════════════════════════════
//  CARD EFFECT: "Cybug LOCUST"
//  Creature (Summoning Magic Lv1, Surprise) — 10 HP
//
//  "Activate this Surprise when your opponent equips or attaches a card
//   to a Hero they control by deleting 1 "Treasure Hunter's Backpack"
//   from your hand or deck. That card is equipped/attached to the user
//   instead, then place this Creature into one of the user's free
//   Support Zones. When this Creature is defeated, add a "Treasure
//   Hunter's Backpack" from your discard pile to your hand."
//
//  Mechanics
//  ─────────
//   • Auslöser: `surpriseEquipTrigger` — das Fenster
//     `_checkSurpriseOnEquip` gab es SCHON. Es feuert aus
//     `onCardEnterZone`, sobald eine NICHT-Kreatur in einer Support
//     Zone landet, und scannt die Surprises der Gegenseite. Genau der
//     gebrauchte Moment; einziger bisheriger Nutzer: Afflicted Pests.
//   • Das Fenster feuert NACH dem Landen. Die Karte liegt also schon
//     beim Gegner, wenn wir dran sind — sie wird umgehängt, nicht
//     abgefangen. Deshalb ist die Reihenfolge unten wichtig:
//     `onCardLeaveZone` zieht einen Equip-Buff beim alten Träger
//     zurück, `onCardEnterZone` setzt ihn beim neuen. Beides erledigt
//     die Engine-Primitive.
//   • Ausrüst-Beschränkungen gelten auch hier: ein „Crusader's"-Artefakt
//     kann NUR auf eine Cecilia gestohlen werden. Geprüft über
//     `engine.canEquipCardToHero` schon im Auslöser, damit der Surprise
//     gar nicht erst angeboten wird.
//   • Als Definition (19.8.): **equip = Artifact, attach = Attack oder
//     Spell.** Gefiltert wird über das Datenfeld `subtype`, nicht über
//     `cardType` — Al hat das ausdrücklich so entschieden. Die
//     Zuordnung ist in `cards.json` eindeutig: `Equipment` ist immer
//     ein Artifact (94 Karten), `Attachment` immer Attack (2) oder
//     Spell (35). Ein `cardType`-Filter wäre viel weiter und würde
//     unter anderem `Crimson Web` (`Spell/Surprise`, hängt sich selbst
//     an einen Helden) mitnehmen.
//   • Als Vorgabe (19.8.): **LOCUST braucht ZWEI freie Support Zonen**
//     beim Träger — eine für die umgeleitete Karte, eine für die
//     Kreatur selbst. `_canHeroActivateSurprise` verlangt von sich aus
//     nur EINE; die zweite wird deshalb hier im Auslöser geprüft.
//     Ohne diese Prüfung würde der Treibstoff bezahlt und die Kreatur
//     fände danach keinen Platz mehr.
//   • Umzug über `engine.actionTransferAttachment` — eigens dafür
//     gebaute Primitive, bewusst getrennt von
//     `actionTransferCreature` (die feuert `onTakeControl`, dessen
//     Zuhörer für Kreaturen geschrieben sind und nicht auf den
//     Zieltyp filtern).
//   • `originalOwner` der umgeleiteten Karte bleibt beim Gegner — sie
//     wandert später in DESSEN Ablagestapel zurück. Das ist die
//     übliche Behandlung gestohlener Karten.
//   • Placement: Standard-Creature-Surprise — `_activateSurprise` setzt
//     die Kreatur nach `onSurpriseActivate` in die erste freie Support
//     Zone des Trägers.
//   • On-Death: 1 Treasure Hunter's Backpack aus dem Ablagestapel
//     zurück auf die Hand, über `instId` auf GENAU DIESE Kopie
//     gefiltert.
// ═══════════════════════════════════════════

const { cybugKosten, recoverCybugFuel, hasCybugFuel } = require('./_cybug-shared');
const { anlegePlaetze } = require('./_moana-shared');

const CARD_NAME = 'Cybug LOCUST';
const FUEL_CARD = "Treasure Hunter's Backpack";

// Als Definition (19.8.), über den Subtyp: equip = Equipment,
// attach = Attachment. Das ist das Feld, das die Kartendaten dafür
// führen — `cardType` sagt nur, welche Sorte Karte es ist.
const UMLEITBARE_SUBTYPEN = new Set(['Equipment', 'Attachment']);

// Der Träger braucht Platz für ZWEI Karten.
const BENOETIGTE_ZONEN = 2;

/**
 * Platz der umgeleiteten Karte beim Träger, -1 wenn nicht für beide (Karte und LOCUST) Platz ist.
 * ★ Darion: hat der Träger einen Equip-Stapel („All Artifacts equipped to this Hero share 1 Support Zone"), kommt die umgeleitete Ausrüstung in DEN Stapel
 * (Pflicht-Platz, keine freie Zone nötig) — dann fehlt nur Platz für die Kreatur. Sonst wie gedruckt: eine Zone für die Karte, eine für LOCUST.
 */
function platzFuer(engine, seite, heroIdx, cardName) {
  const frei = freieZonen(engine, seite, heroIdx).length;
  const pflicht = engine.equipPflichtPlatz(seite, heroIdx, cardName);
  if (pflicht >= 0) return frei >= BENOETIGTE_ZONEN - 1 ? pflicht : -1;
  const slot = anlegePlaetze(engine, seite, heroIdx, cardName)[0];
  return slot !== undefined && frei >= BENOETIGTE_ZONEN ? slot : -1;
}

/** Freie Support-Slots eines Helden für die Kreatur, als Indexliste — auch die Zusatzzonen von Flying Island in the Sky (nur für Creatures; die umgeleitete Karte braucht `anlegePlaetze`). */
function freieZonen(engine, seite, heroIdx) {
  const frei = [];
  const anzahl = Math.max(3, (engine.gs.players[seite]?.supportZones?.[heroIdx] || []).length);
  for (let si = 0; si < anzahl; si++) if (!engine.supportSlotBelegt(seite, heroIdx, si)) frei.push(si);
  return frei;
}

/** Greift der Effekt in dieser Lage noch? Vor dem Bezahlen und noch einmal beim Auflösen gefragt. */
function wirkbar(ctx, sourceInfo) {
  const engine = ctx._engine, pi = ctx.cardOwner;
  const inst = sourceInfo?.cardInstance;
  if (!inst || inst.zone !== 'support' || inst.counters?.immovable) return false;   // „cannot be removed … in any way“ (Divine Gift of Coolness)
  if ((inst.controller ?? inst.owner) === pi) return false;   // liegt schon bei uns
  const seite = ctx.cardHeroOwner ?? pi;   // 29.9.: geliehener Held
  // Zwischen Auslöser und jetzt kann sich das Brett bewegt haben. Ohne zwei Zonen bliebe die Kreatur ohne Platz.
  return platzFuer(engine, seite, ctx.cardHeroIdx, inst.name) >= 0;
}

module.exports = {
  // Aktivierungskosten: vor dem Reaktionsfenster bezahlt, bei Negation nicht erstattet (Spielgestalter 22.12.2026).
  paySurpriseCost: cybugKosten(FUEL_CARD, wirkbar),

  isSurprise: true,
  activeIn: ['surprise', 'support'],

  // Der Auslöser ist ein konkretes Anlegen beim Gegner.
  canTelekinesisActivate: false,

  /**
   * Trigger: der GEGNER hat ein Artifact/Attack/Spell an einen eigenen
   * Helden gehängt, der Träger hat zwei freie Zonen, Treibstoff da.
   */
  surpriseEquipTrigger(gs, ownerIdx, heroIdx, info, engine, seite = ownerIdx) {
    if (!info) return false;
    if (info.equipOwner == null || info.equipOwner === ownerIdx) return false;
    // Welle 10 (Al, R6): „… to a Hero **they control**“ — der Anleger (Gegner) UND der Held gehört ihm. Eine Cross-Side-Ausruestung
    // (Control Device, Powder Keg) an einen Helden des Surprise-Besitzers loest LOCUST nicht aus.
    if (info.heroController != null && info.heroController !== info.equipOwner) return false;
    const inst = info.cardInstance;
    if (!inst || inst.zone !== 'support' || inst.counters?.immovable) return false;
    const cd = engine?._getCardDB?.()[info.cardName];
    // W52a (Al, 22.10.2026): ein als Equip angelegter Held („treated as an equippable Artifact", Initiation Ritual) ist ein Artifact und damit umleitbar.
    if (!cd || (!UMLEITBARE_SUBTYPEN.has(cd.subtype) && !engine?.istEquipArtifact?.(inst))) return false;
    // ★ Ausruest-Beschraenkungen gelten auch beim Stehlen (Al 19.8.):
    // ein „Crusader's"-Artefakt kann NUR auf eine Cecilia wandern.
    // Ohne legalen Traeger ist die Karte kein Ziel — dann wird der
    // Surprise gar nicht erst angeboten.
    // Als Vorgabe 29.9.: Traeger = Held der Zone auf ihrer Brettseite.
    if (!engine?.canEquipCardToHero?.(info.cardName, seite, heroIdx)) return false;
    // Als Vorgabe: zwei freie Zonen, sonst gar nicht erst anbieten.
    if (platzFuer(engine, seite, heroIdx, info.cardName) < 0) return false;
    return hasCybugFuel(engine, ownerIdx, FUEL_CARD);
  },

  /**
   * Kosten sind bezahlt (`paySurpriseCost`): die Karte auf den Träger umhängen.
   */
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return null;

    const inst = sourceInfo?.cardInstance;
    if (!wirkbar(ctx, sourceInfo)) return null;
    const traegerHeroIdx = ctx.cardHeroIdx;
    const traegerSeite = ctx.cardHeroOwner ?? pi;   // 29.9.: geliehener Held

    const ergebnis = await engine.actionTransferAttachment(
      inst, traegerSeite, traegerHeroIdx, platzFuer(engine, traegerSeite, traegerHeroIdx, inst.name), { sourceName: CARD_NAME, anleger: pi },
    );
    if (!ergebnis?.success) { engine.sync(); return null; }

    engine.log('cybug_locust_redirect', {
      player: ps.username,
      card: inst.name,
      from: gs.players[sourceInfo.equipOwner]?.username,
      hero: ctx.attachedHero?.name ?? ps.heroes?.[traegerHeroIdx]?.name,
    });
    engine.sync();
    return { attachmentRedirected: true };
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || !ctx.card) return;
      if (death.instId !== ctx.card.id) return;
      // Kontrolle statt Seite (Styx 28.9.): „your discard pile" = Kontrolleur beim Tod.
      await recoverCybugFuel(ctx._engine, death.controller ?? death.owner, FUEL_CARD, CARD_NAME);
    },
  },
};
