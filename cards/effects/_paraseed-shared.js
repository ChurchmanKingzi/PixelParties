// ═══════════════════════════════════════════
//  SHARED HANDLER: Paraseed (v718)
//
//  Einzige Auslegungsstelle des Archetyps. Hier stehen
//  die vier Fragen, die mehrere Karten gleich
//  beantworten muessen:
//
//    1. Was ist „a \"Paraseed\"\"?
//    2. Welcher Held traegt gerade wie viele davon?
//    3. Wie kommt das unheilbare Gift auf den Wirt —
//       und wieder herunter?
//    4. Wer ist der „attacking or corresponding Hero\",
//       in dessen Zone sich die sterbende Paraseed
//       einnistet?
//
//  Als Rulings (4.9.):
//   • „defeated by a Hero or Creature\" umfasst Attacks,
//     Spells, Helden- und Creature-Effekte sowie
//     Abilities (Occultism), die an einen Helden
//     gebunden sind — ALLES ausser Artifacts und
//     Potions.
//   • „corresponding Hero\" = der Held, in dessen Support
//     Zone die toetende Karte liegt (Spielvokabular 8.8.).
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { hasCardType, ZONES } = require('./_hooks');
const giftAnteile = require('./_gift-anteile');

const PARASEED_TOKEN = 'Paraseed';
const BLOOM = 'Bloom, the Maniacal Botanist';
const BLOOM_ASCENDED = '"Bloom", the Continent Corruptor';

/**
 * Namensbezug „a \"Paraseed\"\" — Teilstring im GANZEN Kartennamen
 * (Als Regel 8.8.), zusaetzlich auf Creatures eingeschraenkt.
 * „Paraseed Greenhouse\" / „Paraseed Control\" / „Paraseed Zombie\"
 * tragen den Namen ebenfalls, sind aber Spells und koennen nie in
 * einer Support Zone liegen — die Einschraenkung haelt die Absicht
 * des Textes und laesst zugleich eine kuenftige zweite
 * Paraseed-CREATURE automatisch mitzaehlen.
 */
function isParaseedCreature(cardName, engine) {
  if (!cardName || !cardName.includes(PARASEED_TOKEN)) return false;
  const cd = engine?._getCardDB?.()[cardName];
  if (!cd) return false;
  return hasCardType(cd, 'Creature');
}

/** Alle Paraseed-Instanzen in den Support Zones dieses Helden. */
function paraseedsOnHero(engine, physOwner, heroIdx, ignoreInstId) {
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst._paraseedGeht || (ignoreInstId && inst.id === ignoreInstId)) continue;
    if (!engine.liegtInZone(inst)) continue;   // eine sterbende Paraseed zählt nicht mehr (Playtest 22.12.2026)
    if (inst.heroIdx !== heroIdx) continue;
    // Support Zones haengen PHYSISCH an der Spalte — deshalb `owner`
    // und nicht `controller`: eine per Cross-Side-Platzierung in die
    // Gegenspalte gewanderte Paraseed vergiftet den Helden, unter dem
    // sie liegt, nicht den ihres Kontrolleurs.
    if (inst.owner !== physOwner) continue;
    if (!anyName(inst, (n) => isParaseedCreature(n, engine))) continue;
    out.push(inst);
  }
  return out;
}

/** W7a: wirkt diese Paraseed gerade (nicht gefroren/betäubt/negiert/genullt/Aura)? Wie der Hook-Verteiler. */
function paraseedWirkt(engine, inst) {
  return !engine.isCreatureEffectSuppressed(inst, { honorNegStatusImmune: false });
}

/** Zaehlung fuer die beiden Bloom-Auren. */
function countParaseedsOnHero(engine, physOwner, heroIdx) {
  return paraseedsOnHero(engine, physOwner, heroIdx).length;
}

function heroHasParaseed(engine, physOwner, heroIdx, ignoreInstId) {
  return paraseedsOnHero(engine, physOwner, heroIdx, ignoreInstId).length > 0;
}

/** Entscheidung 184: jede wirksame Paraseed am Hero hält einen eigenen Giftstapel („sein eigenes Gift"). */
const STAPEL_JE_PARASEED = 1;

/**
 * Gift-Abgleich fuer EINEN Helden (Entscheidung 184, Spielgestalter 26.12.2026): der Hero trägt so viele Paraseed-Stapel, wie
 * wirksame Paraseeds in seinen Support Zones liegen — zusätzlich zu sonstigem Gift und getrennt davon gezählt
 * (`statuses.poisoned.paraseedStacks`, `_gift-anteile.js`). Geht oder ruht eine, geht NUR ihr Stapel, auch unter Stinky Stables
 * oder bei „cannot be removed" (Venom Infusion mit Decay Magic 3); sonstiges Gift bleibt liegen und ist ohne Paraseed wieder
 * so heilbar wie vorher. Solange eine wirksame Paraseed liegt, ist das ganze Gift unheilbar („That Hero's Poison cannot be healed"):
 * durch JEDE Status-Heilung, auch wenn ihr eigenes Gift am Hero abprallt (Entscheidung 245, Spielgestalter 26.12.2026).
 */
async function syncParaseedPoison(engine, physOwner, heroIdx, ignoreInstId) {
  const hero = engine.gs.players[physOwner]?.heroes?.[heroIdx];
  if (!hero?.name) return;
  // `ignoreInstId`: der Verlass-Hook feuert, BEVOR die Karte aus der
  // Zone ausgebucht ist — die abgehende Instanz wird deshalb beim
  // Zaehlen uebergangen.
  // ★ W7a (A08-23, Al 14.10.2026: „Freeze, Stun und Negated unterbrechen alle laufenden passiven Effekte"): „While this
  // Creature is in a Hero's Support Zone, that Hero is Poisoned" ist ein laufender Passiv — eine gefrorene, betäubte oder
  // negierte Paraseed (oder eine unter der Clown-Aura) vergiftet nicht; das Gift fällt, bis sie wieder wirksam ist.
  const liegende = paraseedsOnHero(engine, physOwner, heroIdx, ignoreInstId).filter(i => paraseedWirkt(engine, i));
  const soll = liegende.length * STAPEL_JE_PARASEED;
  giftAnteile.entsperren(hero.statuses?.poisoned);
  if (soll > (hero.statuses?.poisoned?.paraseedStacks || 0) && !(hero.hp > 0)) return;   // ein besiegter Hero ist kein Ziel: er wird nicht (neu) vergiftet; kehrt er zurück, gleicht `onHeroRevive` ab
  await engine.paraseedGiftSetzen(physOwner, heroIdx, soll, {
    festesZiel: true,   // „that Hero is Poisoned": der Held der Zone steht fest (Als Ruling 9.10.)
    // Der Wirker ist der KONTROLLEUR der Paraseed, nicht der Besitzer des vergifteten Helden. `noAbsorb` (setzt die Engine): Abfang-Effekte (Resistance)
    // verbrennen hier keine Ladung — das Gift liegt im naechsten Abgleich ohnehin wieder auf (Als Ruling 4.9.).
    appliedBy: (liegende[0]?.controller ?? liegende[0]?.owner ?? physOwner),
    source: PARASEED_TOKEN, _skipReactionCheck: true,
  });
  if (soll > 0) giftAnteile.sperren(hero.statuses?.poisoned);   // ihr eigenes Gift prallte ab: das sonstige ist trotzdem unheilbar (Entscheidung 245)
}

/** Abgleich fuer das ganze Brett — nach Umzuegen und Wiederbelebungen. */
async function syncAllParaseedPoison(engine, ignoreInstId) {
  // Die abgehende Paraseed zählt auch in den Abgleichen nicht, die das Abräumen des Gifts selbst auslöst (`onStatusRemoved` → Abgleich ohne `ignoreInstId`): sonst legte
  // sie das Gift sofort neu auf, und es blieb unheilbar liegen (Playtest 22.12.2026).
  const gehende = ignoreInstId ? engine.cardInstances.find(i => i.id === ignoreInstId) : null;
  if (gehende && !gehende._paraseedGeht) {
    gehende._paraseedGeht = true;
    try { return await syncAllParaseedPoison(engine, ignoreInstId); }
    finally { delete gehende._paraseedGeht; }
  }
  for (let pi = 0; pi < (engine.gs.players || []).length; pi++) {
    const heroes = engine.gs.players[pi]?.heroes || [];
    for (let hi = 0; hi < heroes.length; hi++) {
      await syncParaseedPoison(engine, pi, hi, ignoreInstId);
    }
  }
}

/**
 * „the attacking or corresponding Hero\" (Als Ruling 4.9.).
 *
 * Alles ausser Artifacts und Potions bindet an einen Helden:
 * Attacks und Spells an ihren Wirker, Helden-Effekte an den Helden
 * selbst, Creature-Effekte und Abilities an den Helden, in dessen
 * Zonen die Karte liegt. Genau diesen Helden liefert die Quelle
 * ohnehin als (owner|controller, heroIdx) mit.
 *
 * Artifact Creatures (Debt-O-Tron Models …) gelten auf dem Brett als Creatures
 * mit Creature-Effekten: sie binden an den Hero ihrer Zone.
 *
 * @returns {{owner:number, heroIdx:number}|null}
 */
function killerHeroOf(engine, source) {
  if (!source) return null;
  const heroIdx = source.heroIdx;
  if (!Number.isInteger(heroIdx) || heroIdx < 0) return null;

  // Styx 28.9.: Brettseite des Toeters — ein uebernommener Held greift mit
  // `owner` = Kontrolleur und `heroOwner` = Brettseite an.
  const owner = source.heroOwner ?? source.owner ?? source.controller;
  if (!Number.isInteger(owner) || owner < 0) return null;

  // Artifacts und Potions binden NICHT an den Helden (Als Ruling) — außer sie sind Creatures.
  const cd = engine._getCardDB()[source.name];
  if (cd && !hasCardType(cd, 'Creature') && (hasCardType(cd, 'Artifact') || hasCardType(cd, 'Potion'))) return null;

  // Statusschaden (Poison/Burn) traegt keinen echten Kartennamen und
  // faellt schon oben durch die heroIdx-Pruefung — hier nur noch die
  // Sicherung, dass die Spalte ueberhaupt einen Helden hat.
  const hero = engine.gs.players[owner]?.heroes?.[heroIdx];
  if (!hero?.name) return null;
  return { owner, heroIdx };
}

/**
 * Erste freie Support Zone dieses Helden (place: Heldenzustand egal).
 * ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit `name` zaehlt — bei
 * Alice-Teilung des Kontrolleurs des Helden (`sharer`, Standard: `heroSideOf`) — auch die Zone einer GLEICHNAMIGEN Creature, und sie kommt zuerst.
 */
function freeSlotOnHero(engine, physOwner, heroIdx, name = null, sharer = null) {
  if (name) {
    const hero = engine.gs.players[physOwner]?.heroes?.[heroIdx];
    const wer = sharer ?? (hero?.name ? engine.heroSideOf(physOwner, hero) : physOwner);
    return require('./_alice-shared').ersterPlatzAufHeld(engine, physOwner, heroIdx, name, wer);
  }
  if (engine.isSupportZoneLocked(physOwner, heroIdx, { via: 'place' })) return -1;
  const slots = engine.gs.players[physOwner]?.supportZones?.[heroIdx] || [];
  const anzahl = Math.max(3, slots.length);
  for (let si = 0; si < anzahl; si++) {
    if (!slots[si] || slots[si].length === 0) return si;
  }
  return -1;
}

/** Alle Plätze wie `freeSlotOnHero` (geteilte zuerst); der Spieler wählt (`engine.platzAmHeldWaehlen`). */
function freeSlotsOnHero(engine, physOwner, heroIdx, name, sharer = null) {
  const hero = engine.gs.players[physOwner]?.heroes?.[heroIdx];
  const wer = sharer ?? (hero?.name ? engine.heroSideOf(physOwner, hero) : physOwner);
  const erster = freeSlotOnHero(engine, physOwner, heroIdx, name, sharer);
  if (erster < 0) return [];
  const { canShareInto } = require('./_alice-shared');
  const alle = [...Array(Math.max(3, (engine.gs.players[physOwner]?.supportZones?.[heroIdx] || []).length)).keys()];
  const belegt = (si) => engine.supportSlotBelegt(physOwner, heroIdx, si);
  return [...new Set([erster, ...alle.filter(si => belegt(si) && canShareInto(engine, wer, heroIdx, si, name, physOwner)), ...alle.filter(si => !belegt(si))])];
}

/** Schlüssel des Pflichtaufstiegs zu „Bloom", the Continent Corruptor (`gs._bloomAscendReady`), Brettseite `seite`. */
function aufstiegsStempel(seite, heroIdx) { return `bloomAscend:${seite}-${heroIdx}`; }

/** Läuft für diesen (gefallenen) Hero gerade der Pflichtaufstieg? */
function steigtGeradeAuf(gs, seite, heroIdx) { return gs._bloomAscendReady?.[aufstiegsStempel(seite, heroIdx)] === gs.turn; }

module.exports = {
  aufstiegsStempel, steigtGeradeAuf,
  PARASEED_TOKEN, BLOOM, BLOOM_ASCENDED,
  isParaseedCreature, paraseedsOnHero, countParaseedsOnHero, heroHasParaseed, paraseedWirkt,
  syncParaseedPoison, syncAllParaseedPoison,
  killerHeroOf, freeSlotOnHero, freeSlotsOnHero,
};
