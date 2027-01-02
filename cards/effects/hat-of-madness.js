// ═══════════════════════════════════════════
//  CARD EFFECT: „Hat of Madness"
//  Artifact / EQUIPMENT (Kosten 6, PP MSGB)
//
//  „Whenever the equipped Hero uses an Attack or Spell or summons a
//   Creature, its controller must add a card from their hand to their
//   opponent's hand."  (Text seit 23.12.2026; vorher „performs an Action")
//
//  ★ Spielgestalter 23.12.2026: greift bei ALLEN Reactions — auch bei
//    denen, die sich im eigenen Hook aus der Hand spielen (Unwanted
//    Audience, Divine Gift of Time/the Guardian, Dive Down, Jump in the
//    River; sie melden sich mit `engine._rxAufgeloest`), und bei
//    Reaction-Creatures, ob „as an additional Action" oder nicht
//    (`summonCreatureWithHooks`: `alsZusatzaktion` / `alsReaction`).
//    Ebenso Surprise-Attacks, -Spells und -Creatures: sie gelten als
//    Attacks/Spells/Creatures DES HEROS (`onSurpriseResolved`).
//
//  ★ „place" (Entscheidung 150, Spielgestalter 26.12.2026): löst nur aus,
//    wenn es eindeutig VON DEM HERO ausgeht (eigener Effekt wie Barker
//    oder Argos, seine Biomancy, sein Spell „into the user's Support
//    Zone": `onHeroPlaced`), nicht, wenn eine Creature nur in seiner Zone
//    landet (Deepsea-Tausch, Drill Sergeant: `ctx.platzieren`).
//
//  BAUART
//  ──────
//  • Equipment-Konvention: die Platzierung treibt der Subtyp
//    „Equipment" aus cards.json, das Skript kuemmert sich nur um den
//    Trigger und hoert aus der Support Zone (Muster Explosivo's Sword,
//    Blade of the Swamp Witch).
//
//  • Auslöser sind genau Attack, Spell und Creature (auch als Zusatz-,
//    Inherent- oder Freiaktion), nicht mehr Heldeneffekt oder Ability
//    MIT Aktionskosten (die galten nur unter dem alten Text „performs
//    an Action"). `onAnyActionResolved` feuert auch fuer Artefakte,
//    Potions und Abilities — darum das Sieb auf `actionType`.
//
//  • „its controller" ist der Spieler, der den Helden kontrolliert —
//    also der Handelnde. Bei einer an einen GEGNERISCHEN Helden
//    ausgeruesteten Kopie zahlt damit der Gegner, nicht der Besitzer
//    des Hutes. Verglichen wird deshalb die SEITE des Huts
//    (`physicalSide`), nicht sein Besitzer.
//
//  • „must" — Pflicht: die Handkarten-Wahl ist NICHT abbrechbar. Ist
//    die Hand leer, passiert nichts; ist die Gegnerhand gesperrt,
//    scheitert die Uebergabe in der Engine und es passiert ebenfalls
//    nichts (`actionTransferCardToOppHand` prueft das selbst, ebenso
//    das Reaktionsfenster fuer Hand-Interaktionen).
//
//  • Uebergabe ueber `actionTransferCardToOppHand` — damit feuern alle
//    Zuhoerer dieses Vorgangs mit (Mary Crestmas' „may draw", Letter of
//    Misinformations, Ambush the Scout).
// ═══════════════════════════════════════════

const CARD_NAME = 'Hat of Madness';

const { handlungsHooks } = require('./_action-shared');

async function lauf(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const ich = ctx.card;
  if (!ich || ich.zone !== 'support') return;

  // Nur Handlungen DIESES Helden. W16e (F02-04): `brett` = Spalte des Hutes/Helden, `seite` = Kontrolleur des Helden
  // (`heroSideOf`) — „its controller" ist der Handelnde: ein vom Gegner uebernommener Hut-Traeger laesst DEN Gegner die Karte geben.
  const brett = engine.physicalSide(ich);
  const traeger = gs.players[brett]?.heroes?.[ich.heroIdx];
  const seite = engine.heroSideOf(brett, traeger);
  if (ctx.playerIdx !== seite) return;
  if ((ctx.heroOwner ?? ctx.playerIdx) !== brett) return;
  if (ctx.heroIdx !== ich.heroIdx) return;

  if (ctx.platzieren) return;                                                       // ein „place", das nicht von ihm ausgeht (Deepsea-Tausch, 500 Piranhas)
  if (!['attack', 'spell', 'creature'].includes(String(ctx.actionType || ''))) return;   // siehe Kopf

  const ps = gs.players[seite];
  const oi = engine.opponentOf(seite);
  const ops = gs.players[oi];
  if (!ps || !ops) return;
  const eligibleIndices = engine._handIndizesOhneAufloesende(ps);   // die gerade auflösende Karte (Coffee, der Spell selbst) ist keine Geschenkkarte
  if (!eligibleIndices.length) return;               // leere Hand: nichts zu geben
  if (ops.handLocked) return;                        // Gegnerhand gesperrt

  // ★ Grundregel (CARD_API): ein Effekt, der aus einem HOOK heraus
  // feuert, streamt seine Karte an BEIDE Spieler — hier VOR dem
  // Prompt, weil es nichts abzubrechen gibt („must").
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: seite });

  const wahl = await engine.promptGeneric(seite, {
    type: 'pickHandCard',
    giftToOpponent: true,   // CPU-Leitplanke Crystals: Lastkarten zuerst verschenken
    title: CARD_NAME,
    description: `${CARD_NAME}: you must give a card from your hand to ${ops.username}.`,
    eligibleIndices,
    cancellable: false,
  });
  if (!wahl || wahl.handIndex == null) return;

  const ok = await engine.actionTransferCardToOppHand(seite, wahl.handIndex, { source: CARD_NAME });
  if (!ok) return;

  engine.log('hat_of_madness_gift', {
    player: ps.username, opponent: ops.username,
    card: wahl.cardName, after: ctx.actionType, _nurFuer: [seite, engine.opponentOf(seite)],
  });
  engine.sync();
}

module.exports = {
  trefferHooks: ['onAnyActionResolved', 'onReactionResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  isEquip: true,
  activeIn: ['support'],

  hooks: {
    // v1157: auch Reaktionen dieses Helden (`_action-shared.js`)
    ...handlungsHooks(lauf),
    onSurpriseResolved: lauf,
    onHeroPlaced: lauf,
  },
};
