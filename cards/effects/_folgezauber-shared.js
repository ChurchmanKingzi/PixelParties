'use strict';
// ═══════════════════════════════════════════
//  GEMEINSAM: „You may immediately use a … Spell from your hand with it (afterwards) as an additional Action"
//  (Victory Phoenix Cannon, Overflowing Chalice)
//
//  Dasselbe Interface für beide: Ja/Nein → Galerie der erlaubten Handkarten → Guss über `_castSpellImmediately` (Auftritt, Flug, Kettenfenster, Zähler, Aktionsmeldung, Mission-Ladung).
//  Der Hero braucht die Abilities für den Folgezauber; nur der Filter `passt(cd, stufe)` unterscheidet die Karten.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

/** Untertypen, die der Folgezauber haben darf (wie Demon's Gate): Reaction/Surprise nie, sie haben ihr eigenes Fenster. */
const ERLAUBTE_UNTERTYPEN = new Set(['normal', 'attachment', 'area']);

/** Die Schulen einer Karte. */
const schulen = (cd) => [cd?.spellSchool1, cd?.spellSchool2].filter(Boolean);

/**
 * Die Spells auf der Hand (und in Crestinas Vorrat), die dieser Hero jetzt als Folgezauber benutzen darf: `[{ name, source: 'hand' }]`.
 * @param {number} o.feld  Brettseite des (geliehenen) Wirkers
 * @param {(cd: object, stufe: number) => boolean} o.passt  Filter der Karte
 */
function liste(engine, { pi, heroIdx, feld = pi, passt }) {
  const gs = engine.gs, ps = gs.players[pi];
  // v323: NICHT je Auslösung von der Platte lesen — 0,83 MB Datei, mehrere MB Müll je Hook-Auslösung, dazu synchrone E/A im Event-Loop.
  const cardDB = engine._getCardDB();
  const out = [], gesehen = new Set();
  for (const { name, ort } of engine.handUndVorratPlaetze(pi)) {   // ohne die gerade auflösende(n) Karte(n) und Karten unter der Hand-Spielsperre
    if (gesehen.has(name)) continue;
    const cd = cardDB[name];
    if (!cd || !hasCardType(cd, 'Spell')) continue;
    const skript = loadCardEffect(name);
    const sub = (cd.subtype || '').toLowerCase();
    if (!ERLAUBTE_UNTERTYPEN.has(sub)) continue;
    if (sub !== 'normal' && typeof skript?.hooks?.onPlay !== 'function') continue;
    if (sub === 'area' && engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) continue;
    // Effective level (Mana Absorbing Crystal's +1 / future hand-active reducers / per-slot offsets).
    const stufe = engine.effectiveCardLevel(cd, pi, ort);
    if (!passt(cd, stufe)) continue;
    // ★ v1446: Die Spielbarkeit ist dieselbe wie beim Spielen von der Hand: `heroMeetsLevelReq` — Divinity, Wisdom, brettweite Senkungen, Helden-Bypaesse. Zusaetzlich bleibt der Caster-Weg: wird der
    // erste Zauber selbst ueber einen „as if school N"-Geber gewirkt (Demon's Gate setzt `gs._castSchoolOverride` fuer die Dauer seines onPlay), gilt dieselbe erhoehte Stufe.
    const perOverride = schulen(cd).every(s => engine.effectiveSchoolLevelForCaster(s, pi, heroIdx) >= stufe);
    if (!perOverride) {
      // Als Befund 29.9.: Stufen/Wisdom aus der Spalte des (geliehenen) Wirkers.
      if (!engine.heroMeetsLevelReq(feld, heroIdx, cd, feld !== pi ? { ...ort, levelSourcePi: pi } : ort)) continue;
      // Wisdom-Bezahlbarkeit wie in den anderen Zusatzaktions-Prompts: reicht die Hand (ohne den Zauber selbst) nicht, faellt er weg.
      const wisdom = engine.getWisdomDiscardCost(feld, heroIdx, cd);
      if (wisdom > 0 && engine.handFodderFor(pi, name) < wisdom && !engine.discardCostWaived(pi)) continue;
    }
    // ★ Z7 (S03-P1): „Einmal pro Spiel" (Divine Gift …) gilt auch für den Folgezauber — Wirkung und Stempel liegen in `_castSpellImmediately`, hier fällt die verbrauchte Karte nur aus dem Angebot.
    if ((skript?.oncePerGame || skript?.oncePerGameKey) && ps._oncePerGameUsed?.has(skript.oncePerGameKey || name)) continue;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): auch die übrigen Tore wie bei jedem Effekt-Guss: `spellPlayCondition` (Flame Avalanche …), Divine Gift of Creation, Silence/Eraser Beam,
    // Kogarasu „1 Spell per turn", Nasty Prank, Duigno/Mission („as an additional Action"), Tiered Spells …
    // Wirkt eine KREATUR den ersten Zauber (Demon's Gate), ist sie „the user": ohne die Tore am Helden der Spalte (`kreatur`).
    const erlaubt = gs._spellCasterCreature
      ? engine.effektGussErlaubt(pi, heroIdx, name, { heroOwner: feld, kreatur: true, alsZusatzaktion: true })
      : engine.kannSofortWirken(pi, heroIdx, name, feld, { alsZusatzaktion: true });
    if (!erlaubt) continue;
    gesehen.add(name);
    out.push({ name, source: 'hand' });
  }
  return out;
}

/**
 * Galerie und Guss. Rückgabe wie `_castSpellImmediately` bzw. `null` (nichts gewählt).
 * ★★ v1364 (Als Befund: VPC + Phoenix Tackle loeste Madame Guillotine nur EINMAL aus): der Folgezauber laeuft ueber `_castSpellImmediately` mit `alsZusatzaktion`, nie ueber einen eigenen Nachbau.
 */
async function waehlenUndWirken(engine, { pi, heroIdx, feld = pi, karten, titel, beschreibung, kopie = {} }) {
  const wahl = await engine.promptSpellAuswahl(pi, {   // W48a: Zeitfenster der Spell-Auswahl
    type: 'cardGallery', cards: karten, title: titel, description: beschreibung, cancellable: true,
  });
  if (!wahl?.cardName || !karten.some(k => k.name === wahl.cardName)) return null;
  if (!loadCardEffect(wahl.cardName)?.hooks?.onPlay) return null;
  const quelle = engine.handOderVorratKopie(pi, wahl.cardName, kopie);
  if (!quelle) return null;
  return engine._castSpellImmediately(pi, heroIdx, wahl.cardName, {
    fromZone: 'hand', pool: quelle.liste, poolIndex: quelle.idx, by: titel, alsZusatzaktion: true, heroOwner: feld,
  });
}

module.exports = { liste, waehlenUndWirken, schulen };
