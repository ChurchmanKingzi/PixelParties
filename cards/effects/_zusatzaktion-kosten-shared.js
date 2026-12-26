// ═══════════════════════════════════════════
//  CPU-LERNKANAL: KOSTEN ZAHLEN, DAMIT DER EINSATZ ALS ZUSATZAKTION ZÄHLT
//  (Spielgestalter 14.12.2026, Anlass: Fire Bolts „increase the recoil damage to 200 … this counts as an additional Action")
//
//  „Es kommt darauf an: Lässt sich der Schaden gut absorbieren? Macht 200 überhaupt einen Unterschied? Hat das Rückstoß-Ziel
//   nur noch 50 HP, stirbt es so oder so — dann kann man die 200 auch nehmen. Lohnt sich die Zusatzaktion? Etwa wenn die
//   gesparte Hauptaktion danach ein Ziel besiegen kann. Macht der höhere Preis keinen Unterschied, soll die CPU sehr
//   wahrscheinlich zusagen; sonst muss das situativ im Training gelernt werden."
//
//  Gebaut auf FORM 1 („you may", `scripts/training/decision-channels.js`) wie die Kostenfrage von „Quest of the Chosen One" —
//  KEIN neues Aufzeichnungsfeld, kein neuer Trainer-Export:
//    • Die Karte hängt `promptFelder(...)` an ihren abbrechbaren Confirm: eigener Lern-Schlüssel `<Karte>#Zusatzaktion`
//      (`decisionKey`), die Lage-Tags `za:*` (`lernTags`) und die Marke `zusatzaktionKosten` (nur für CPU-Spieler).
//    • Der Prompt-Trichter (`_decision-log.js`) schreibt daraus eine `optIn`-Zeile (Schlüssel, Tags, ja/nein); der Trainer
//      lernt `optInRules[Schlüssel]` (Grundrate + additive Deltas je Tag, Welch-Gate, Cluster-Korrektur).
//    • Das CPU-Gehirn (`cpuGenericChoice` in `_cpu.js`) beantwortet jeden Prompt mit `zusatzaktionKosten` über `entscheide`:
//      Startwert aus den Tags (`prior`) + gelernter Punktwert (`deckProfile.optInScore`), im Datensammeln mit Exploration.
//      Die MCTS-Suche plant solche Prompts nicht ein (`promptHasPinnedAnswer`): der Kanal entscheidet, sonst gäbe es
//      keine saubere Kontrastgruppe.
//
//  ── Vokabular (alle Tags `za:*`) ────────────────────────────────────────────────────────────────────────────────
//    za:rs:<klasse>     Ausgang des höheren Preises gegenüber dem Grundpreis, je mit der Zielwahl, die die CPU wirklich
//                       träfe (`_cpu-eigenschaden.js`): egal | ueberlebt | tod-kreatur | tod-held | letzter
//                       (letzter = der Preis besiegt den letzten eigenen Helden → nie zahlen, auch nicht beim Erkunden)
//    za:grund:<g>       nur bei egal: stirbt-sowieso | immun | tod-nuetzt | abwendbar | gleich | keinziel
//    za:ziel:<art>      held | kreatur (Ziel beim höheren Preis)
//    za:ziel-hp:<b>     aktuelle HP dieses Ziels: <=50 | 51-200 | 201-400 | 401+
//    za:rest:<b>        HP danach: tot | lo (<150) | mid (<400) | hi
//    za:puffer:<b>      Summe der HP der eigenen lebenden Helden: lo (<500) | mid (<1200) | hi
//    za:heil:<j>        Heilung/Schutz auf der Hand: ja | nein
//    za:folge:<n>       Handkarten, für die die gesparte Aktion danach taugt (Spell/Attack/Creature, wirkbar): 0 | 1 | 2+
//    za:toedlich:<j>    Schaden in der Folge und ein gegnerischer Held ≤ 250 HP: sieg (sein letzter) | ja | nein
//    za:weg:<w>         aktion (Hauptaktion der Action Phase) | sofort (geschenkte Aktion: Coffee …) | haupt (Main Phase)
//    za:gegner-brett:<b> gegnerische Kreaturen (Bedrohung): 0 | 1-2 | 3+
//
//  ── Neue Kosten-Arten (andere Karten mit „you may pay X to make this an additional Action") ────────────────────
//  Eine Art = eine Funktion in `KOSTEN_ARTEN`, die aus `kosten` (Prompt-Beschreibung) die Kosten-Tags liefert — mindestens
//  `za:rs:<klasse>` mit derselben Bedeutung (egal = der Preis ändert am Ausgang nichts). Die Folge-/Lage-Tags (`za:folge`,
//  `za:toedlich`, `za:weg`, …) kommen für jede Art gleich dazu. Heute: `rueckstoss` (ein eigenes Ziel wählen, Grund- vs.
//  erhöhter Schaden: Fire Bolts), `schaden-fest` (Empty Armor), `schaden-alle` (The Salt Dunes), `opfer` (Teocuilatl,
//  White Dragoneer, Board of Kings, Temple of Sacrifice), `abwurf` (Archer), `karten` (Spinnen, Doom Counter, Potion Juggler,
//  Mountain Boars, The Bonegrinder), `status` (Candlestick Squire, Pet Snake, Waitress, Doctor Fester), `nachteil`
//  (Gate to the Armory, Knight of Kings [W], Greatmaw Remora, Blue-Ice Dragon, Live Show), `aufdecken` (Tobi).
//  Weitere `za:rs:<klasse>` dieser Arten: gering (+4) | verlust (−2) | nachteil (−4) | zugende (−20).
//  Karten, die schon einen eigenen Kostenkanal haben (`costFor`: Abwurf von Sky Archeologist & Co., Big Gwen Guard;
//  Quest of the Chosen One: abilityLoss), behalten ihn.
//
//  ── Spielseite (Spielgestalter 14.12.2026: „das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen
//  erfüllt sind") ──────────────────────────────────────────────────────────────────────────────────────────────────
//  In der Action Phase bezahlt der erste Einsatz die Hauptaktion (`engine.hauptaktionZuerst`). Die Karte bietet ihren
//  Preis trotzdem an, wenn `engine.zusatzaktionAngebotOffen` (die Hauptaktion bezahlt WIRKLICH, Zusatzaktionen nicht
//  gesperrt) — „Ja" zahlt und der Einsatz zählt als Zusatzaktion (Hauptaktion bleibt frei), „Nein" lässt die Hauptaktion
//  zahlen. Die Karte trägt `freiwilligeZusatzaktion: true` (sonst ignoriert der Server die Annahme). `anbieten` /
//  `annehmen` / `angebotGilt` sind die gemeinsamen Bausteine dafür.
// ═══════════════════════════════════════════

'use strict';

const { kreaturPlaetze } = require('./_hooks');
const EigenSchaden = require('./_cpu-eigenschaden');
const { loadCardEffect } = require('./_loader');

const SCHLUESSEL_SUFFIX = '#Zusatzaktion';
/** Startwert „der Preis macht keinen Unterschied": nahezu sichere Zusage (eine gelernte Regel ist auf ±20 geklemmt). */
const PRIOR_EGAL = 15;
/** Kosten-Toleranz (Einheiten von `_cpu-eigenschaden.bewerteZiel`): darunter gilt der höhere Preis als gleich teuer. */
const EGAL_TOLERANZ = 0.5;
/** Ab diesen Kosten verliert der Preis die Partie (letzter eigener Held, `KOSTEN_LETZTER_HELD`). */
const KOSTEN_VERLOREN = 1e6;

function num(v) { return Number.isFinite(Number(v)) ? Number(v) : 0; }
function stufe(v, grenzen, namen) {
  for (let i = 0; i < grenzen.length; i++) if (v <= grenzen[i]) return namen[i];
  return namen[namen.length - 1];
}

function schluessel(karte) { return `${karte}${SCHLUESSEL_SUFFIX}`; }

function gegnerVon(engine, pi) {
  try { if (typeof engine.opponentOf === 'function') return engine.opponentOf(pi); } catch { /* zwei Spieler */ }
  return pi === 0 ? 1 : 0;   // n-player-ok: Rückfall ohne Engine-Helfer
}

function kontrolleur(engine, inst) {
  try { if (typeof engine.kontrolleurVon === 'function') return engine.kontrolleurVon(inst); } catch { /* Besitzer */ }
  return inst?.controller ?? inst?.owner;
}

/** Lebende Helden, die `pi` kontrolliert: [{ physOwner, heroIdx, hero }]. */
function lebendeHelden(engine, pi) {
  let liste = null;
  try { if (typeof engine.heroesControlledBy === 'function') liste = engine.heroesControlledBy(pi); } catch { liste = null; }
  if (!Array.isArray(liste)) liste = (engine.gs.players[pi]?.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }));
  return liste.filter(e => e?.hero?.name && num(e.hero.hp) > 0);
}

/** Kreaturen-Instanzen auf dem Brett, die `pi` kontrolliert (wie `resolveRecoil`). */
function kreaturen(engine, pi) {
  const out = [];
  let db = {};
  try { db = engine._getCardDB() || {}; } catch { db = {}; }
  for (const inst of (engine.cardInstances || [])) {
    if (!inst || inst.zone !== 'support' || inst.faceDown) continue;
    if (kontrolleur(engine, inst) !== pi) continue;
    let cd = null;
    try { cd = engine.getEffectiveCardData?.(inst) || db[inst.name]; } catch { cd = db[inst.name]; }
    if (!cd) continue;
    let ok;
    try { ok = typeof engine.isChoosableAsCreature === 'function' ? engine.isChoosableAsCreature(inst, cd) : /Creature/.test(String(cd.cardType || '')); }
    catch { ok = false; }
    if (ok) out.push(inst);
  }
  return out;
}

/** Eigene Ziele eines Rückstoßes — dieselbe Liste wie `engine.resolveRecoil`. */
function rueckstossZiele(engine, pi) {
  const ziele = lebendeHelden(engine, pi).map(({ physOwner, heroIdx, hero }) => (
    { id: `hero-${physOwner}-${heroIdx}`, type: 'hero', owner: physOwner, heroIdx, cardName: hero.name }));
  for (const inst of kreaturen(engine, pi)) {
    let z = null;
    try { if (typeof engine.kreaturZiel === 'function') z = engine.kreaturZiel(inst); } catch { z = null; }
    ziele.push(z || { id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: inst.owner,
      heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
  }
  return ziele;
}

/** Billigstes Ziel für einen Treffer von `schaden` (Bewertung der echten CPU-Zielwahl). */
function billigstes(engine, pi, ziele, schaden, quelle, opts) {
  let best = null;
  for (const t of ziele) {
    let r;
    try { r = EigenSchaden.bewerteZiel(engine, pi, t, schaden, quelle, opts); } catch { continue; }
    if (!best || r.kosten < best.r.kosten) best = { t, r };
  }
  return best;
}

// ── Kosten-Arten ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * `rueckstoss` — „wähle ein Ziel, das du kontrollierst, und füge ihm N Schaden zu" (Fire Bolts): Grundpreis `basis`,
 * erhöhter Preis `erhoeht`. Verglichen wird der Ausgang der Zielwahl, die die CPU bei JEDEM der beiden Beträge träfe.
 * `kosten`: { karte, basis, erhoeht, damageType }; `helfer.heldWert` wie beim CPU-Gehirn (optional).
 */
function rueckstossTags(engine, pi, kosten, helfer = {}) {
  const tags = [];
  const karte = kosten.karte || '';
  const quelle = EigenSchaden.quelleAus(engine, pi, { title: `${karte} — Recoil`, selfDamage: true });
  const opts = { damageType: kosten.damageType || 'other', ...(typeof helfer.heldWert === 'function' ? { heldWert: helfer.heldWert } : {}) };
  const ziele = rueckstossZiele(engine, pi);
  const hoch = billigstes(engine, pi, ziele, num(kosten.erhoeht), quelle, opts);
  const grund = billigstes(engine, pi, ziele, num(kosten.basis), quelle, opts);
  if (!hoch || !grund) {
    tags.push('za:rs:egal', 'za:grund:keinziel');
    return tags;
  }
  const r = hoch.r;
  if (r.kosten >= KOSTEN_VERLOREN) {
    tags.push('za:rs:letzter');
  } else if (r.kosten - grund.r.kosten <= EGAL_TOLERANZ) {
    tags.push('za:rs:egal');
    const g = r.stufe === 0 ? 'tod-nuetzt' : r.stufe === 1 ? 'immun' : r.stufe === 2 ? 'abwendbar' : r.stirbt ? 'stirbt-sowieso' : 'gleich';
    tags.push('za:grund:' + g);
  } else if (r.stirbt) {
    tags.push(hoch.t.type === 'hero' ? 'za:rs:tod-held' : 'za:rs:tod-kreatur');
  } else {
    tags.push('za:rs:ueberlebt');
  }
  tags.push('za:ziel:' + (hoch.t.type === 'hero' ? 'held' : 'kreatur'));
  tags.push('za:ziel-hp:' + stufe(num(r.hp), [50, 200, 400], ['<=50', '51-200', '201-400', '401+']));
  const rest = num(r.hp) - num(r.wirksam);
  tags.push('za:rest:' + (r.stirbt ? 'tot' : rest < 150 ? 'lo' : rest < 400 ? 'mid' : 'hi'));
  return tags;
}

/** Ziel-Tags eines Treffers (Art, HP, Rest) wie beim Rückstoß. */
function trefferTags(tags, t, r) {
  tags.push('za:ziel:' + (t.type === 'hero' ? 'held' : 'kreatur'));
  tags.push('za:ziel-hp:' + stufe(num(r.hp), [50, 200, 400], ['<=50', '51-200', '201-400', '401+']));
  const rest = num(r.hp) - num(r.wirksam);
  tags.push('za:rest:' + (r.stirbt ? 'tot' : rest < 150 ? 'lo' : rest < 400 ? 'mid' : 'hi'));
}

/** Ausgang eines Treffers, den es OHNE den Preis gar nicht gäbe (Grundpreis 0): Stufe 0–2 (Tod nützt, immun, abwendbar) = egal. */
function preisTreffer(tags, t, r) {
  if (r.kosten >= KOSTEN_VERLOREN) tags.push('za:rs:letzter');
  else if (r.stufe <= 2) tags.push('za:rs:egal', 'za:grund:' + (r.stufe === 0 ? 'tod-nuetzt' : r.stufe === 1 ? 'immun' : 'abwendbar'));
  else if (r.stirbt) tags.push(t.type === 'hero' ? 'za:rs:tod-held' : 'za:rs:tod-kreatur');
  else tags.push('za:rs:ueberlebt');
  trefferTags(tags, t, r);
}

/**
 * `schaden-fest` — fester Schaden an EINEM bestimmten eigenen Ziel als Preis (Empty Armor: der beschwörende Held nimmt 100).
 * `kosten`: { karte, betrag, ziel: { owner, heroIdx } (Held), damageType }.
 */
function schadenFestTags(engine, pi, kosten, helfer = {}) {
  const tags = [];
  const z = kosten.ziel || {};
  const hero = engine.gs.players[z.owner ?? pi]?.heroes?.[z.heroIdx];
  if (!hero?.name || num(hero.hp) <= 0) return ['za:rs:egal', 'za:grund:keinziel'];
  const t = { id: `hero-${z.owner ?? pi}-${z.heroIdx}`, type: 'hero', owner: z.owner ?? pi, heroIdx: z.heroIdx, cardName: hero.name };
  const quelle = EigenSchaden.quelleAus(engine, pi, { title: `${kosten.karte || ''} — Cost`, selfDamage: true });
  const opts = { damageType: kosten.damageType || 'other', ...(typeof helfer.heldWert === 'function' ? { heldWert: helfer.heldWert } : {}) };
  let r;
  try { r = EigenSchaden.bewerteZiel(engine, pi, t, num(kosten.betrag), quelle, opts); } catch { return ['za:rs:ueberlebt']; }
  preisTreffer(tags, t, r);
  return tags;
}

/**
 * `schaden-alle` — derselbe Schaden an ALLEN eigenen Zielen (The Salt Dunes: 50). Fallen alle eigenen Helden, ist die Partie verloren (`letzter`);
 * sonst zählt der schlimmste Einzeltreffer. `kosten`: { karte, betrag, damageType }.
 */
function schadenAlleTags(engine, pi, kosten, helfer = {}) {
  const tags = [];
  const quelle = EigenSchaden.quelleAus(engine, pi, { title: `${kosten.karte || ''} — Cost`, selfDamage: true });
  const opts = { damageType: kosten.damageType || 'other', ...(typeof helfer.heldWert === 'function' ? { heldWert: helfer.heldWert } : {}) };
  const ziele = rueckstossZiele(engine, pi);
  const helden = ziele.filter(t => t.type === 'hero');
  if (!ziele.length) return ['za:rs:egal', 'za:grund:keinziel'];
  let summe = 0, heldTod = 0, kreaturTod = false, minRest = Infinity;
  for (const t of ziele) {
    let r;
    try { r = EigenSchaden.bewerteZiel(engine, pi, t, num(kosten.betrag), quelle, opts); } catch { continue; }
    if (r.stufe <= 2) continue;   // Tod nützt / immun / abwendbar: kostet nichts
    summe += Math.min(r.kosten, KOSTEN_VERLOREN);
    if (r.stirbt && t.type === 'hero') heldTod++;
    else if (r.stirbt) kreaturTod = true;
    if (t.type === 'hero' && !r.stirbt) minRest = Math.min(minRest, num(r.hp) - num(r.wirksam));
  }
  if (helden.length && heldTod >= helden.length) tags.push('za:rs:letzter');
  else if (heldTod > 0) tags.push('za:rs:tod-held');
  else if (kreaturTod) tags.push('za:rs:tod-kreatur');
  else if (summe <= EGAL_TOLERANZ) tags.push('za:rs:egal', 'za:grund:immun');
  else tags.push('za:rs:ueberlebt');
  tags.push('za:ziele:' + (ziele.length <= 2 ? '1-2' : ziele.length <= 4 ? '3-4' : '5+'));
  if (Number.isFinite(minRest)) tags.push('za:rest:' + (minRest < 150 ? 'lo' : minRest < 400 ? 'mid' : 'hi'));
  return tags;
}

/**
 * `opfer` — eine eigene Kreatur opfern (Archer/Guardian/Warrior of Teocuilatl, White Dragoneer, Board of Kings, Temple of Sacrifice).
 * `kosten`: { karte, kandidaten: [Instanz-IDs] } (ohne Liste: alle eigenen Kreaturen, die nicht in diesem Zug beschworen wurden).
 * Billigstes Opfer Stufe 0 oder ein Tod, der nützt → `gering`, sonst `verlust`; dazu Stufe und Zahl der Kandidaten.
 */
function opferTags(engine, pi, kosten) {
  const gs = engine.gs;
  const ids = Array.isArray(kosten.kandidaten) ? new Set(kosten.kandidaten) : null;
  const liste = kreaturen(engine, pi).filter(i => (ids ? ids.has(i.id) : i.turnPlayed !== gs.turn));
  if (!liste.length) return ['za:rs:egal', 'za:grund:keinziel'];
  let db = {};
  try { db = engine._getCardDB() || {}; } catch { db = {}; }
  const stufen = liste.map(i => num(db[i.name]?.level));   // stufe-ok: Kreaturen als Opfer (CPU-Tags)
  const minStufe = Math.min(...stufen);
  let nuetzt = false;
  for (const i of liste) {
    const n = loadCardEffect(i.name)?.cpuMeta;
    if (n && (n.todNuetzt || num(n.onDeathBenefit) >= 6)) { nuetzt = true; break; }
  }
  return [nuetzt || minStufe <= 0 ? 'za:rs:gering' : 'za:rs:verlust',
    'za:opfer-stufe:' + (minStufe <= 0 ? '0' : minStufe === 1 ? '1' : minStufe === 2 ? '2' : '3+'),
    'za:opfer-zahl:' + (liste.length === 1 ? '1' : '2+')];
}

/** `abwurf` — Handkarten abwerfen (Archer: ein „Arrow"). `kosten`: { karte, anzahl }. */
function abwurfTags(engine, pi, kosten) {
  const ps = engine.gs.players[pi];
  let n = (ps?.hand || []).length;
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') n = engine._handIndizesOhneAufloesende(ps).length; } catch { /* ganze Hand */ }
  return ['za:rs:verlust', 'za:abwurf:' + Math.max(1, num(kosten.anzahl) || 1), 'za:hand:' + (n <= 2 ? '<=2' : n <= 5 ? '3-5' : '6+')];
}

/**
 * `karten` — andere Karten-Mittel: `quelle` 'ablage' / 'deck' (aus Ablage/Deck löschen oder zurückmischen: The Bonegrinder, Potion Juggler, Priest of Luna/Tempeste) → `gering`;
 * 'hand', 'brett' (eigene Karte vom Brett), 'ueberraschung' (Surprises abwerfen: Spinnen), 'zaehler' (Doom Counter: Jaguar, Eagle) → `verlust`;
 * 'brett-gegner' (eine gegnerische Karte löschen: Mountain Boars) → `egal` (der Preis nützt). `kosten`: { karte, quelle, anzahl }.
 */
function kartenTags(engine, pi, kosten) {
  const q = String(kosten.quelle || 'hand');
  const k = q === 'brett-gegner' ? ['za:rs:egal', 'za:grund:tod-nuetzt']
    : (q === 'ablage' || q === 'deck') ? ['za:rs:gering'] : ['za:rs:verlust'];
  return k.concat(['za:quelle:' + q, 'za:anzahl:' + Math.max(1, num(kosten.anzahl) || 1)]);
}

/**
 * `status` — einen Status als Preis: `wirkung` 'heilen' (Candlestick Squire: Brand, Pet Snake: Gift, Waitress: alle Statuseffekte) — ein eigenes
 * Ziel zu heilen nützt (`egal`), nur gegnerische → `nachteil`; 'zufuegen' an einem eigenen Ziel (Doctor Fester: der Held blutet) → `nachteil`.
 * `kosten`: { karte, wirkung, eigen (ein eigenes Ziel ist wählbar) }.
 */
function statusTags(engine, pi, kosten) {
  if (kosten.wirkung === 'heilen') return kosten.eigen ? ['za:rs:egal', 'za:grund:tod-nuetzt', 'za:status:heilen'] : ['za:rs:nachteil', 'za:status:heilt-gegner'];
  return ['za:rs:nachteil', 'za:status:' + String(kosten.status || 'zufuegen')];
}

/**
 * `nachteil` — eine Einschränkung statt eines Preises: `was` 'zugende' (Gate to the Armory: der Zug endet — die gesparte Hauptaktion verfällt),
 * 'handsperre' (Knight of Kings [W]), 'beschwoersperre' (Greatmaw Remora), 'tempo' (Blue-Ice Dragon: kein Effekt im Beschwörungszug),
 * 'geben' (Live Show: 2 Karten mehr geben als nehmen). `betroffen`: wie viele eigene Karten die Einschränkung trifft — 0 → `egal`.
 */
function nachteilTags(engine, pi, kosten) {
  const was = String(kosten.was || 'sonst');
  if (was === 'zugende') return ['za:rs:zugende', 'za:nachteil:zugende'];
  if (kosten.betroffen === 0) return ['za:rs:egal', 'za:grund:gleich', 'za:nachteil:' + was];
  return ['za:rs:nachteil', 'za:nachteil:' + was];
}

/** `aufdecken` — eine Handkarte aufdecken (Tobi, the Average Student): kostet nur Information → `egal`. */
function aufdeckenTags() {
  return ['za:rs:egal', 'za:grund:gleich', 'za:nachteil:aufdecken'];
}

const KOSTEN_ARTEN = {
  rueckstoss: rueckstossTags,
  'schaden-fest': schadenFestTags,
  'schaden-alle': schadenAlleTags,
  opfer: opferTags,
  abwurf: abwurfTags,
  karten: kartenTags,
  status: statusTags,
  nachteil: nachteilTags,
  aufdecken: aufdeckenTags,
};

// ── Allgemeine Lage (für jede Kosten-Art gleich) ─────────────────────────────────────────────────────────────────

const RE_HEIL = /\bheal|\bshield|immune to damage|negate[sd]? (?:the |all |any )?damage/i;
const RE_SCHADEN = /\d+\s+damage/i;

/** Kann irgendein eigener Held die Handkarte `cd` jetzt mit einer Aktion einsetzen (grob, ohne Zielprüfung)? */
function handKarteWirkbar(engine, pi, cd, handIdx, helden) {
  const typ = String(cd.cardType || '');
  if (!/^(Spell|Attack|Creature)$/.test(typ)) return false;
  if (/Reaction/i.test(String(cd.subtype || ''))) return false;
  try { if (loadCardEffect(cd.name)?.neverPlayable) return false; } catch { /* normal weiter */ }
  const ps = engine.gs.players[pi];
  for (const { physOwner, heroIdx, hero } of helden) {
    if (physOwner !== pi) continue;   // fremde Spalte: Stufe und Zonen gelten dort anders — grob ausgelassen
    const st = hero.statuses || {};
    if (st.frozen || st.stunned) continue;
    if (typ === 'Spell' && engine.heroAbilityLevelsBlanked?.(physOwner, heroIdx)) continue;
    let stufeOk = true;
    try { if (typeof engine.heroMeetsLevelReq === 'function') stufeOk = !!engine.heroMeetsLevelReq(pi, heroIdx, cd, { handIdx }); } catch { stufeOk = true; }
    if (!stufeOk) continue;
    if (typ === 'Creature') {
      const zonen = ps?.supportZones?.[heroIdx] || [];
      const frei = kreaturPlaetze(zonen).some(z => !zonen[z] || zonen[z].length === 0);
      if (!frei) continue;
    }
    return true;
  }
  return false;
}

/** Lage-Tags, die bei jeder Kosten-Art gleich gelten (Folge der gesparten Aktion, Puffer, Gegner). */
function lageTags(engine, pi) {
  const tags = [];
  const gs = engine.gs;
  const ps = gs.players[pi];
  let db = {};
  try { db = engine._getCardDB() || {}; } catch { db = {}; }

  const eigene = lebendeHelden(engine, pi);
  const puffer = eigene.reduce((s, e) => s + Math.max(0, num(e.hero.hp)), 0);
  tags.push('za:puffer:' + (puffer < 500 ? 'lo' : puffer < 1200 ? 'mid' : 'hi'));

  const hand = ps?.hand || [];
  let indizes = null;
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') indizes = engine._handIndizesOhneAufloesende(ps); } catch { indizes = null; }
  if (!Array.isArray(indizes)) indizes = hand.map((_, i) => i);
  let heil = false, folge = 0, schaden = false;
  for (const i of indizes) {
    const cd = db[hand[i]];
    if (!cd) continue;
    if (RE_HEIL.test(String(cd.effect || ''))) heil = true;
    if (handKarteWirkbar(engine, pi, cd, i, eigene)) {
      folge++;
      if (cd.cardType === 'Attack' || RE_SCHADEN.test(String(cd.effect || ''))) schaden = true;
    }
  }
  tags.push('za:heil:' + (heil ? 'ja' : 'nein'));
  tags.push('za:folge:' + (folge >= 2 ? '2+' : String(folge)));

  const oi = gegnerVon(engine, pi);
  const gegner = lebendeHelden(engine, oi);
  const schwach = gegner.length ? Math.min(...gegner.map(e => num(e.hero.hp))) : Infinity;
  tags.push('za:toedlich:' + (schaden && schwach <= 250 ? (gegner.length === 1 ? 'sieg' : 'ja') : 'nein'));

  tags.push('za:weg:' + (gs._immediateActionContext ? 'sofort' : gs.currentPhase === 3 ? 'aktion' : 'haupt'));
  const gk = kreaturen(engine, oi).length;
  tags.push('za:gegner-brett:' + (gk === 0 ? '0' : gk <= 2 ? '1-2' : '3+'));
  return tags;
}

/** Alle Lern-Tags einer Kostenfrage: Kosten-Art + allgemeine Lage (höchstens 16, so viele nimmt der Trichter). */
function tagsFuer(engine, pi, kosten, helfer = {}) {
  const art = KOSTEN_ARTEN[kosten?.art];
  let k = [];
  try { k = art ? art(engine, pi, kosten, helfer) : []; } catch { k = []; }
  let l = [];
  try { l = lageTags(engine, pi); } catch { l = []; }
  return k.concat(l).slice(0, 16);
}

/**
 * Felder für den abbrechbaren Confirm der Karte („Kosten zahlen → Zusatzaktion?"). Nur für CPU-Spieler — Menschen sehen
 * die Frage unverändert. `kosten`: { karte, art, …art-spezifisch (rueckstoss: basis, erhoeht, damageType) }.
 */
function promptFelder(engine, pi, kosten) {
  // Bei einem optionPicker (statt Confirm) nennt `kosten.ja` / `kosten.nein` die Options-IDs für „zahlen" / „nicht zahlen".
  try {
    if (!kosten?.karte || !KOSTEN_ARTEN[kosten.art]) return {};
    if (typeof engine.isCpuPlayer === 'function' && !engine.isCpuPlayer(pi)) return {};
    return {
      decisionKey: schluessel(kosten.karte),
      lernTags: tagsFuer(engine, pi, kosten),
      zusatzaktionKosten: { ...kosten },
    };
  } catch { return {}; }
}

/**
 * Startwert aus den Tags (Skala der Form-1-Regeln, ±20): −Infinity = nie zahlen (Partie verloren), `PRIOR_EGAL` = der
 * Preis ändert nichts, sonst eine vorsichtige, neutrale Schätzung, die das Training übersteuert.
 */
function prior(tags) {
  const t = new Set(tags || []);
  if (t.has('za:rs:letzter')) return -Infinity;
  if (t.has('za:rs:egal')) return PRIOR_EGAL;
  let s = 0;
  if (t.has('za:folge:0')) s -= 6;             // die gesparte Aktion hätte nichts zu tun
  else if (t.has('za:folge:1')) s += 2;
  else if (t.has('za:folge:2+')) s += 3;
  if (t.has('za:toedlich:sieg')) s += 5;
  else if (t.has('za:toedlich:ja')) s += 4;
  if (t.has('za:rs:tod-held')) s -= 10;        // nur der höhere Preis besiegt einen eigenen Helden
  else if (t.has('za:rs:tod-kreatur')) s -= 3;
  else if (t.has('za:rest:lo')) s -= 3;
  else if (t.has('za:rest:hi')) s += 2;
  if (t.has('za:heil:ja')) s += 1;
  // Andere Kosten-Arten (ohne Schadensrechnung): billig zahlt sich mit einer Folge aus, ein echter Verlust nur mit Grund.
  if (t.has('za:rs:gering')) s += 4;
  else if (t.has('za:rs:verlust')) s -= 2;
  else if (t.has('za:rs:nachteil')) s -= 4;
  else if (t.has('za:rs:zugende')) s -= 20;    // der Zug endet: die gesparte Hauptaktion verfällt
  return s;
}

/**
 * Die Antwort der CPU: true = zahlen (Zusatzaktion). Reihenfolge: Veto (letzter Held) > Exploration im Datensammeln >
 * Startwert + gelernter Punktwert der Form-1-Regel (`deckProfile.optInScore`). Ohne Profil entscheidet der Startwert allein.
 */
function entscheide(engine, pi, promptData, deckProfile) {
  const kosten = promptData?.zusatzaktionKosten || {};
  const key = promptData?.decisionKey || (kosten.karte ? schluessel(kosten.karte) : null);
  const tags = Array.isArray(promptData?.lernTags) ? promptData.lernTags : tagsFuer(engine, pi, kosten);
  const p = prior(tags);
  if (p === -Infinity) return false;
  const egal = tags.includes('za:rs:egal');
  let gelernt = null;
  try { gelernt = key && deckProfile?.optInScore ? deckProfile.optInScore(engine, pi, key, tags) : null; } catch { gelernt = null; }
  // Beide Arme müssen entstehen (sonst kein Kontrast): im Datensammeln ein Zufallsarm, bei „egal" nur selten und nur
  // als Ablehnung (die Zusage ist dort ohnehin die Regel).
  let sammeln = false;
  try { sammeln = !!deckProfile?.isCollecting?.() && !engine._inMctsSim && !engine.isPuzzle; } catch { sammeln = false; }
  if (sammeln) {
    const eps = egal
      ? parseFloat(process.env.PP_ZA_EGAL_EXPLORE || '0.03')
      : parseFloat(process.env[gelernt == null ? 'PP_OPTIN_EXPLORE' : 'PP_RULE_EXPLORE'] || (gelernt == null ? '0.25' : '0.15'));
    if (eps > 0 && Math.random() < eps) return egal ? false : Math.random() < 0.5;
  }
  return p + (gelernt || 0) > 0;
}

// ── Spielseite: Angebot in der Action Phase ──────────────────────────────────────────────────────────────────────

/**
 * Darf die Karte ihr „Preis → Zusatzaktion"-Angebot jetzt machen? Außerhalb der Action Phase entscheidet die Karte
 * selbst (true), außer etwas anderes stellt die Action (`engine.fremdBezahlt`). In der Action Phase nur, wenn die Hauptaktion den Einsatz wirklich bezahlt und Zusatzaktionen
 * nicht gesperrt sind (`engine.zusatzaktionAngebotOffen`): bezahlt eine Gewährung, eine Missions-Ladung oder ein Effekt,
 * gibt es nichts zu sparen; unter Duignos Sperre zählt nichts als Zusatzaktion.
 */
function angebotGilt(engine, pi, heroIdx, karte) {
  const gs = engine.gs;
  if (gs.currentPhase !== 3) return !engine.fremdBezahlt?.(pi, karte);   // Coffee, Guardian Beast Hu … stellen die Action: kein Preis, keine Wahl
  try { return !!engine.zusatzaktionAngebotOffen?.(pi, heroIdx, karte); } catch { return false; }
}

/**
 * Nur der Hauptaktions-Fall der Action Phase (der erste Einsatz bezahlt die Hauptaktion): Für Karten, deren Preis sonst
 * nur bei einem ohnehin freien Einsatz anfällt (Archer, Waitress, Board of Kings …), ist das der NEUE Weg zur Wahl.
 */
function hauptaktionsFall(engine, pi, heroIdx, karte) {
  const gs = engine.gs;
  if (gs.currentPhase !== 3) return false;
  try { return !!engine.zusatzaktionAngebotOffen?.(pi, heroIdx, karte); } catch { return false; }
}

/** Die Wahl „Zusatzaktion" gilt: eine Kreatur über die Beschwörungs-Aufwertung, ein Spell/Attack über `_spellFreeAction`. */
function annehmen(engine, pi, karte) {
  const gs = engine.gs;
  let typ = '';
  try { typ = String(engine._getCardDB()?.[karte]?.cardType || ''); } catch { typ = ''; }
  if (/Creature/.test(typ)) gs._summonModeUpgradedToInherent = pi;
  else gs._spellFreeAction = true;
}

/**
 * Ja/Nein-Frage „Preis zahlen → Zusatzaktion?" im Hauptaktions-Fall der Action Phase (für Karten ohne eigene Frage).
 * Ergebnis: true = zahlen (Zusatzaktion), false = Hauptaktion bezahlt. `kosten` wie bei `promptFelder`.
 */
async function anbieten(engine, pi, heroIdx, { karte, message, confirmLabel, cancelLabel, kosten }) {
  const antwort = await engine.promptGeneric(pi, {
    type: 'confirm',
    title: karte,
    message: message || `Pay the cost so ${karte} counts as an additional Action? Otherwise it uses this Hero's normal Action.`,
    confirmLabel: confirmLabel || '⚡ Additional Action',
    cancelLabel: cancelLabel || '⚔️ Normal Action',
    cancellable: true,
    equalButtons: true,
    gerrymanderEligible: false,
    ...promptFelder(engine, pi, { karte, ...(kosten || {}) }),
  });
  if (typeof engine._confirmSaidYes === 'function') return !!engine._confirmSaidYes(antwort);
  return !!(antwort && !antwort.cancelled && antwort.confirmed !== false);
}

module.exports = {
  SCHLUESSEL_SUFFIX, PRIOR_EGAL, KOSTEN_ARTEN,
  schluessel, promptFelder, tagsFuer, lageTags, rueckstossTags, prior, entscheide,
  angebotGilt, hauptaktionsFall, annehmen, anbieten,
};
