// ═══════════════════════════════════════════
//  GEMEINSAMER BAUSTEIN: „Increase that Spell's level by 1. If the Spell's level is then too high for its user to use, negate it and send
//  it to the discard pile."  (Shamanic Curse, Celia, the Class Clown)
//
//  Ueberlebt der Zauber, traegt er die +1 bis zum Ende seiner Aufloesung (Merkzettel `gs._gewirkteStufe`: `level` und `zuschlag`, gelesen von `engine._levelZuschlag`; Iceage
//  „treat as 4" rechnet damit auf 5). Fuer die Pruefung selbst steht kurz ein Level-ZUSCHLAG von +1 auf dem Zauber (`engine._levelZuschlaege`, nach allen Senkungen) und
//  `getWisdomDiscardCost` wird gefragt (-1 = auch ueber Wisdom nicht zu decken). Wisdom-Helden zahlen den Zusatz-Abwurf TATSAECHLICH
//  (die urspruenglichen Wisdom-Kosten zahlt `doPlaySpell` nach der Aufloesung; hier kommt nur die Differenz dazu).
//
//  Rueckgabe `{ status, link }`:
//    'abort'    — Wirker/Zauber nicht mehr da, nichts passiert
//    'survived' — die erhoehte Stufe ist noch spielbar (Zusatz-Abwurf bezahlt)
//    'negated'  — zu hoch: Kettenglied negiert (Ablage), der Zauber ist verloren
//  `link` = das betroffene Kettenglied. Wer danach eine Zusatzaktion gewaehrt, entscheidet der Aufrufer.
// ═══════════════════════════════════════════

const { getResolvingHandIndex } = require('./_hand-resolve');
const { loadCardEffect } = require('./_loader');

/**
 * Benutzt eine CREATURE den Zauber (`link.kreaturWirkt`): die Stufe ihrer „as if it had <School> N" (`gs._castSchoolOverride`: Demon's Gate 3, Skeleton Priest 1) ist die Grenze,
 * nicht die Schulen ihres Wirtshelden. `null` = sie braucht für ihn keine Stufe (Skeleton Wizard, Wolflesia …), er kann nie zu hoch werden.
 */
function kreaturGrenze(engine, link) {
  const cd = engine._getCardDB()[link?.cardName], ovr = engine.gs._castSchoolOverride;
  if (!link?.kreaturWirkt || !cd || !ovr) return null;
  const stufen = [cd.spellSchool1, cd.spellSchool2].map(s => ovr[s]).filter(n => typeof n === 'number');
  return stufen.length ? Math.max(...stufen) : null;
}

/** „cannot be increased by other effects" (Trial of Knowledge): die Stufe dieses Zaubers steht für den Rest des Spiels fest — Erhöhen bewirkt nichts und wird nicht angeboten. */
function stufeUnerhoehbar(engine, link) {
  const cd = engine._getCardDB()[link?.cardName];
  if (!cd) return false;
  return (engine.gs.players[link.owner]?._spielweiteSenkungen || []).some(n => !!loadCardEffect(n)?.stufeUnerhoehbar?.(cd));
}

/**
 * Was kostet der Zauber dieses Kettenglieds mit Stufe +1, und kann sein Spieler das decken? (`affordable: false` = er würde negiert.)
 * @returns {{ newCost: number, oldCost: number, affordable: boolean }}
 */
function kostenNachErhoehung(engine, targetLink) {
  const oppIdx = targetLink.owner;
  const oppPs = engine.gs.players[oppIdx];
  const castingHi = targetLink.heroIdx ?? -1;
  const heroSeite = targetLink.casterOwner ?? oppIdx;
  const spellName = targetLink.cardName;
  const spellCd = engine._getCardDB()[spellName];
  if (!oppPs || !spellCd || !engine.gs.players[heroSeite]?.heroes?.[castingHi]) return { newCost: 0, oldCost: 0, affordable: true };
  if (targetLink.kreaturWirkt) {
    const grenze = kreaturGrenze(engine, targetLink);
    return { newCost: 0, oldCost: 0, affordable: grenze == null || engine.aktuelleStufe(spellCd, oppIdx) + 1 <= grenze };
  }
  // „regardless of its level": der Hero darf ihn in jeder Stufe benutzen — durch die Karte bzw. seinen Effekt (Shared Blood Tanks, Love Shot, Luna) oder den Effekt, der ihn wirkt (Time Distortion …).
  if (targetLink.stufeEgal || engine._stufeEgal(heroSeite, castingHi, spellCd)) return { newCost: 0, oldCost: 0, affordable: true };
  // Neue Wisdom-Kosten bei Stufe +1: ein ZUSCHLAG (`_levelZuschlaege`, wie Ellie) statt eines Heldenstempels. Der Zuschlag liegt NACH allen Senkungen und Setzungen — die Stufe, die der
  // Zauber gerade WIRKLICH trägt, wird um 1 erhöht (Wisdom-Sweep 26.10.: der frühere Stempel „gedruckte Stufe + 1" sah weder Hand-Rabatte noch Chosen-One-Senkung noch den Kristall und
  // wurde von der Handkopie-Setzung überschrieben). Hand und Ermäßigungen kommen vom Kontrolleur `oppIdx`, der Held von seiner Brettseite `heroSeite`.
  const levelQuelle = heroSeite !== oppIdx ? oppIdx : undefined;
  // Zwei gleiche Spells auf der Hand: es zählt die Stufe der Kopie, die gerade wirkt, nicht die der stärker gesenkten.
  const ri = getResolvingHandIndex(oppPs), handIdx = ri >= 0 && oppPs.hand?.[ri] === spellName ? ri : undefined;
  let newCost;
  const zuschlag = { pi: oppIdx, heroIdx: castingHi, amount: 1, filter: (cd) => cd?.name === spellName };
  if (!engine._levelZuschlaege) engine._levelZuschlaege = [];
  engine._levelZuschlaege.push(zuschlag);
  try { newCost = engine.getWisdomDiscardCost(heroSeite, castingHi, spellCd, handIdx, levelQuelle); }
  finally { engine._levelZuschlaege = engine._levelZuschlaege.filter(z => z !== zuschlag); }
  // W5b-B9 (Al, Welle 5): der erhöhte Level kostet bei Wisdom-Helden den Zusatz-Abwurf TATSÄCHLICH.
  const oldCost = Math.max(0, engine.getWisdomDiscardCost(heroSeite, castingHi, spellCd, handIdx, levelQuelle));

  // newCost: -1 means uncoverable (no Wisdom path exists), otherwise the
  // required extra discards. Spell survives iff the caster CAN cover it
  // AND has enough hand cards to pay (Gesamtkosten; B9: die Differenz zum Ursprungsgebot wird unten wirklich abgeworfen).
  const coverable = newCost >= 0;
  // ★ Z4 (R02-15): der gerade gewirkte Zauber liegt noch in `oppPs.hand`, ist aber keine bezahlbare Handkarte.
  const affordable = coverable && engine._handIndizesOhneAufloesende(oppPs).length >= newCost;
  return { newCost, oldCost, affordable };
}

/**
 * @param {object} engine
 * @param {Array} chain
 * @param {number} targetIndex   Index des Zauber-Kettenglieds
 * @param {object} [opts]        { logPrefix, title, animation }
 */
async function stufeErhoehen(engine, chain, targetIndex, opts = {}) {
  const gs = engine.gs;
  const logPrefix = opts.logPrefix || 'level_bump';
  const targetLink = chain?.[targetIndex];
  if (!targetLink) return { status: 'abort', link: null };

  const oppIdx = targetLink.owner;
  const oppPs = gs.players[oppIdx];
  const castingHi = targetLink.heroIdx ?? -1;
  // W16g (R02-22): bei einem geliehenen Wirker (Charme …) liegt der Held auf der Brettseite `casterOwner`, nicht beim
  // Kontrolleur `owner`; Hand/Abwurf bleiben beim Kontrolleur (`oppIdx`).
  const heroSeite = targetLink.casterOwner ?? oppIdx;
  const castingHero = gs.players[heroSeite]?.heroes?.[castingHi];
  const spellName = targetLink.cardName;
  const spellCd = engine._getCardDB()[spellName];

  if (!oppPs || !castingHero || !spellCd) {
    engine.log(`${logPrefix}_abort`, { reason: 'caster-or-spell-missing' });
    return { status: 'abort', link: targetLink };
  }

  if (stufeUnerhoehbar(engine, targetLink)) return { status: 'survived', link: targetLink };

  const { newCost, oldCost, affordable } = kostenNachErhoehung(engine, targetLink);

  if (opts.animation !== null) {   // `animation: null` = der Aufrufer spielt sein eigenes Bild
    engine._broadcastEvent('play_zone_animation', {
      type: opts.animation || 'plague_smoke', owner: heroSeite,
      heroIdx: castingHi >= 0 ? castingHi : 0, zoneSlot: -1,
    });
    await engine._delay(500);
  }

  if (affordable) {
    // Still legal – aber der Zusatz-Level kostet bei Wisdom-Helden die Differenz an Handkarten (Abwurf wie die Wisdom-Kosten;
    // die auflösende Karte ist ausgenommen). Gesamtkosten (alt + Zusatz) sind oben als bezahlbar geprüft.
    const extra = Math.max(0, newCost - oldCost);
    if (extra > 0) {
      await engine.actionPromptForceDiscard(oppIdx, extra, {
        title: 'Wisdom Cost', source: 'Wisdom', selfInflicted: true,
      });
    }
    // „Increase that Spell's level by 1": gilt fuer den ganzen Rest dieses Gusses — am Merkzettel des Wirkens (er endet mit dem Guss).
    const merk = gs._gewirkteStufe;
    if (targetLink.isInitialCard && merk && merk.cardName === spellName && merk.pi === oppIdx && merk.turn === gs.turn) {
      merk.level = (merk.level || 0) + 1;   // stufe-ok: Merkzettel der gewirkten Stufe
      merk.zuschlag = (merk.zuschlag || 0) + 1;
      merk.zuschlagHero = castingHi;
    }
    engine.log(`${logPrefix}_survived`, { spell: spellName, newCost, extraDiscarded: extra });
    engine.sync();
    return { status: 'survived', link: targetLink };
  }

  // Uncoverable → negate the Spell (Ablage).
  engine.negateChainLink(chain, targetIndex);
  return { status: 'negated', link: targetLink };
}

/**
 * Hat der Zauber seinem Spieler eine AKTION gekostet („If this was your opponent's Action")? Dieselbe Erkennung wie bei Lunar Eclipse /
 * The Master's Plan / Off Duty: nur ein Initial-Kettenglied (aus der Hand gespielt, keine Reaktion, keine Platzierung) — eine Ability mit Aktionskosten
 * oder Spell/Attack/Creature. Eine Karte, die von sich aus Zusatzaktion ist (`inherentAction`), kostet nur dann eine, wenn sie in der Action Phase die noch
 * offene Hauptaktion genommen hat („Hauptaktion zuerst", 14.12.2026: `engine.gliedNahmHauptaktion`).
 */
function kostetteAktion(engine, link, loadCardEffect, hasCardType) {
  if (!link?.isInitialCard) return false;
  if (typeof link.aktionBezahlt === 'boolean') return link.aktionBezahlt;   // „as if you played it from your hand" (Friedhelm: ja, Tushu: Zusatzaktion); Ersatz-Beschwörung (Off Duty nach Off Duty)
  if (link.isPlacement) return false;
  if (link.cardType === 'Ability') return !!link.fromBoard && !!loadCardEffect(link.cardName)?.actionCost;   // Aktivierung; das ANLEGEN aus der Hand kostet nie eine Action
  const cd = engine._getCardDB()[link.cardName];
  if (!cd) return false;
  if (!(hasCardType(cd, 'Spell') || hasCardType(cd, 'Attack') || hasCardType(cd, 'Creature'))) return false;
  if (engine.gliedNahmHauptaktion?.(link)) return true;
  const sc = loadCardEffect(link.cardName);
  const gs = engine.gs;
  const inherent = sc
    ? (typeof sc.inherentAction === 'function' ? sc.inherentAction(gs, link.owner, link.heroIdx ?? -1, engine) : sc.inherentAction === true)
    : false;
  if (!inherent) return true;
  // ★ Spielgestalter 22.12.2026: eine Zusatzaktion, deren Bedingung sich erst beim Auflösen entscheidet (Spreading Rumor, Pillar of Light …), kostet negiert die Action — also „war" sie eine.
  return !engine._gussFreiVonAussen && !!engine.zusatzaktionBeiNegationVerloren?.(link.cardName, { pi: link.owner, heroIdx: link.heroIdx ?? -1, inKette: true })
    && !!engine.hasPayableActionFor?.(link.owner, link.cardName, link.heroIdx ?? -1);
}

/**
 * Dieselbe Frage aus dem Ziel-Fenster (Dream Dust, Party Crasher): war die QUELLE, die gerade gewählt hat, eine Aktion von `gegner`? Nur eine gerade aufgelöste gespielte Karte (Handzug oder
 * Sofort-/Ersatzaktion), nie der Effekt einer liegenden Karte und keine Reaction.
 */
function quelleWarAktion(engine, quelle, gegner, loadCardEffect, hasCardType) {
  const name = quelle?.name || quelle?.cardName;
  if (!name) return false;
  if (engine.gs.players[gegner]?._resolvingCard?.name !== name && !(engine.gs._immediateActionContext === true && engine._currentResolvingPlayName() === name)) return false;
  const cd = engine._getCardDB()[name];
  if (!cd || ['reaction', 'surprise'].includes(String(cd.subtype || '').toLowerCase())) return false;
  const glied = (engine._offeneKetten || []).flat().find(l => l?.isInitialCard && l.cardName === name && l.owner === gegner)
    || { isInitialCard: true, cardName: name, cardType: cd.cardType, owner: gegner, heroIdx: quelle?.heroIdx ?? -1 };
  return kostetteAktion(engine, glied, loadCardEffect, hasCardType);
}

module.exports = { quelleWarAktion, kreaturGrenze, stufeUnerhoehbar, stufeErhoehen, kostenNachErhoehung, kostetteAktion };
