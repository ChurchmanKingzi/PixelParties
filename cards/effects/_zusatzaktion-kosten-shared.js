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
//  erhöhter Schaden: Fire Bolts). Naheliegend als nächste: `schaden-alle` (Salt Dunes: 50 an alle eigenen Ziele),
//  `schaden-fest` (Empty Armor: fester Schaden), `abwurf`, `gold`.
// ═══════════════════════════════════════════

'use strict';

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

const KOSTEN_ARTEN = {
  rueckstoss: rueckstossTags,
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
    if (st.negated && typ === 'Spell') continue;
    let stufeOk = true;
    try { if (typeof engine.heroMeetsLevelReq === 'function') stufeOk = !!engine.heroMeetsLevelReq(pi, heroIdx, cd, { handIdx }); } catch { stufeOk = true; }
    if (!stufeOk) continue;
    if (typ === 'Creature') {
      const zonen = ps?.supportZones?.[heroIdx] || [];
      const frei = [0, 1, 2].some(z => !zonen[z] || zonen[z].length === 0);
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

module.exports = {
  SCHLUESSEL_SUFFIX, PRIOR_EGAL, KOSTEN_ARTEN,
  schluessel, promptFelder, tagsFuer, lageTags, rueckstossTags, prior, entscheide,
};
