// ═══════════════════════════════════════════
//  GETEILT: „Held ODER freie Support Zone" als Ziel (Spielgestalter 18.12.2026)
//
//  Regel: Wo ein Held als Ort für etwas gewählt werden kann (Anlegen, Platzieren), dürfen auch alle freien
//  Support Zones der wählbaren Helden gewählt werden — wie bei Kreaturen. Ein Klick auf den Helden nimmt seine
//  linkeste freie Zone, ein Klick auf eine freie Zone genau diese. Die Attachment-Spells (`_attachment-shared.js`
//  `pickAttachmentHost`) und die Bonded Companions tun das schon; dieser Baustein ist für Karten, die ihr eigenes
//  Ziel-Fenster bauen (Mummy Maker Machine, Mummy Token, Boulder in a Bottle).
//
//    zonenZiele(owner, kandidaten)   kandidaten: [{ heroIdx, heroName, frei: [slotIdx …] }] → Ziel-Liste (hero + equip)
//    ZONEN_CONFIG                    Einstellungen fürs Ziel-Fenster (genau EIN Ziel: Held ODER Zone)
//    zonenWahl(ziele, ids)           gewählte Id → { heroIdx, slotIdx } | null (Held → linkeste freie Zone)
// ═══════════════════════════════════════════

const ZONEN_CONFIG = { exclusiveTypes: true, maxPerType: { hero: 1, equip: 1 }, maxTotal: 1, greenSelect: true };

function zonenZiele(owner, kandidaten) {
  const out = [];
  for (const k of kandidaten) {
    if (!k.frei || k.frei.length === 0) continue;
    for (const si of k.frei) out.push({ id: `equip-${owner}-${k.heroIdx}-${si}`, type: 'equip', owner, heroIdx: k.heroIdx, slotIdx: si, cardName: '' });
    out.push({ id: `hero-${owner}-${k.heroIdx}`, type: 'hero', owner, heroIdx: k.heroIdx, cardName: k.heroName, _autoSlot: k.frei[0] });
  }
  return out;
}

/**
 * ★ „a Hero your opponent controls" (Spielgestalter 23.12.2026): Zonen-Ziele aller Helden, die `kontrolleur` KONTROLLIERT — auch gestohlene auf der anderen Brettseite,
 * ohne abgegebene. `frei(ps, heroIdx, hero, owner)` → freie Slots dieses Helden (leer/null = kein Ziel). `owner` der Ziele = Brettseite.
 */
function kontrollierteZonenZiele(engine, kontrolleur, frei) {
  const out = [];
  const helden = engine.heroesControlledBy(kontrolleur).sort((a, b) => (a.physOwner === kontrolleur ? 0 : 1) - (b.physOwner === kontrolleur ? 0 : 1));
  for (const { physOwner, heroIdx, hero } of helden) {
    if (engine.isSupportZoneLocked(physOwner, heroIdx, { via: 'place' })) continue;   // Tri Fecta & Co. nehmen nichts auf
    const plaetze = frei(engine.gs.players[physOwner], heroIdx, hero, physOwner);
    if (plaetze?.length) out.push(...zonenZiele(physOwner, [{ heroIdx, heroName: hero.name, frei: plaetze }]));
  }
  return out;
}

/** Name einer Spalte in Zonenlisten: Hero, „(KO)", ohne Hero (gelöscht) „Column N". */
function spaltenName(hero, heroIdx) {
  return hero?.name ? `${hero.name}${hero.hp <= 0 ? ' (KO)' : ''}` : `Column ${heroIdx + 1}`;
}

function zonenWahl(ziele, ids) {
  const t = Array.isArray(ids) && ids.length ? (ziele || []).find(z => z.id === ids[0]) : null;
  if (!t) return null;
  return { owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.type === 'hero' ? (t._autoSlot ?? t.slotIdx) : t.slotIdx };
}

/**
 * Nur die Zonen-Ziele (ohne Heldenziel) für Picker, die ihre Heldenziele schon haben (Tea, Reflection): je freier Zone ein `equip`-Ziel mit Marke `_freierPlatz`
 * (so unterscheidet es sich von einer Kreatur an belegter Zone) und `_heldIdx`.
 */
function freieZonenZiele(owner, heroIdx, frei) {
  return (frei || []).map(si => ({ id: `equip-${owner}-${heroIdx}-${si}`, type: 'equip', owner, heroIdx, slotIdx: si, cardName: '', _freierPlatz: true }));
}

/**
 * ★ Wohin darf `pi` die Creature `inst` legen, deren Kontrolle er dauerhaft übernimmt („take permanent control … place it into a free Support Zone of any Hero you control": Dark Gear, Diplomacy,
 * Von Pixmarck, Jumper Spider, Liberation)? Nach KONTROLLE: die Zonen der eigenen Spalte (`engine.zonenRechtAmHeld`: nicht die eines dauerhaft abgegebenen Heroes; auch die eines GELÖSCHTEN Heroes zählt, Nr. 117) und die der übernommenen Heroes der Gegenspalte. Schon gefiltert: gesperrte Zonen, „nur 1 Gigantisaur je Hero", Platz für Mehrzonen-Creatures; mit Alice-Teilung auch die
 * Zone einer gleichnamigen Creature (zuerst).
 * @returns {Array<{owner:number, heroIdx:number, slotIdx:number, label:string}>}  zonePick-Zonen, `owner` = Brettseite. Ablegen: `uebernahmeAblegen`.
 */
function uebernahmeZonen(engine, pi, inst) {
  const opts = { shareableFor: inst.name };
  const zonen = [
    ...engine.getFreeSupportZones(pi, opts).map(z => ({ ...z, owner: pi })),
    ...engine.getFreeSupportZones(pi, { ...opts, nachKontrolle: true }).filter(z => z.owner !== pi),
  ].filter(z => !engine.uebernahmeUnzulaessig(inst, pi, z.owner, z.heroIdx) && !engine.mehrzonenPlatzFehlt(inst, pi, z.owner, z.heroIdx));
  return [...zonen.filter(z => z.shared), ...zonen.filter(z => !z.shared)];
}

/**
 * Wie `uebernahmeZonen`, aber nur die Zonen EINES Heroes (Brettseite `seite`): „place it into one of the user's / this Hero's free Support Zones" (Betrayal, Capture, Animal Training, Marianne, Molinda).
 */
function uebernahmeZonenAmHeld(engine, pi, inst, seite, heroIdx) {
  if (engine.uebernahmeUnzulaessig(inst, pi, seite, heroIdx) || engine.mehrzonenPlatzFehlt(inst, pi, seite, heroIdx)) return [];
  return engine.beschwoerZonenFuer(pi, inst.name, { seite, heroIdx, namedHeroesOnly: true })
    .map(z => ({ owner: seite, heroIdx, slotIdx: z.slotIdx, label: z.label, ...(z.shared ? { shared: true, stackDepth: z.stackDepth } : {}) }));
}

/** Antwort eines `zonePick` → Zone aus der Liste (Brettseite `owner`, fehlt sie, die eigene); null = keine davon. */
function gewaehlteZone(zonen, pick, pi) {
  return (pick && zonen.find(z => (z.owner ?? pi) === (pick.owner ?? pi) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx)) || null;
}

/** Die übernommene Creature in eine Zone aus `uebernahmeZonen` umsetzen: `pi` kontrolliert sie, auch wenn die Zone auf der Gegenseite liegt. */
function uebernahmeAblegen(engine, pi, inst, zone, opts = {}) {
  return engine.actionTransferCreature(inst, zone.owner, zone.heroIdx, zone.slotIdx, { ...opts, ...(zone.owner !== pi ? { controller: pi } : {}) });
}

module.exports = { spaltenName, ZONEN_CONFIG, zonenZiele, kontrollierteZonenZiele, zonenWahl, freieZonenZiele, uebernahmeZonen, uebernahmeZonenAmHeld, gewaehlteZone, uebernahmeAblegen };
