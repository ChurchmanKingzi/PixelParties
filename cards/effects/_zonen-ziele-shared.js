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

function zonenWahl(ziele, ids) {
  const t = Array.isArray(ids) && ids.length ? (ziele || []).find(z => z.id === ids[0]) : null;
  if (!t) return null;
  return { heroIdx: t.heroIdx, slotIdx: t.type === 'hero' ? (t._autoSlot ?? t.slotIdx) : t.slotIdx };
}

/**
 * Nur die Zonen-Ziele (ohne Heldenziel) für Picker, die ihre Heldenziele schon haben (Tea, Reflection): je freier Zone ein `equip`-Ziel mit Marke `_freierPlatz`
 * (so unterscheidet es sich von einer Kreatur an belegter Zone) und `_heldIdx`.
 */
function freieZonenZiele(owner, heroIdx, frei) {
  return (frei || []).map(si => ({ id: `equip-${owner}-${heroIdx}-${si}`, type: 'equip', owner, heroIdx, slotIdx: si, cardName: '', _freierPlatz: true }));
}

module.exports = { ZONEN_CONFIG, zonenZiele, zonenWahl, freieZonenZiele };
