// ═══════════════════════════════════════════
//  Shared helpers for the Lolek family (v659).
//
//  Beide Formen ruesten „equippable Artifacts" aus Stapeln aus:
//    · Shard Knight: aus dem Discard, gegen den halben Preis.
//    · Mender: aus Deck ODER Discard, gratis, auf jeden eigenen Helden.
//  Der Vorgang steht EINMAL hier — Galerie (je Name+Quelle ein
//  Eintrag, Barker-Muster), Zielplatz ueber `equipDestinations`, das
//  Ausruesten ueber `equipArtifactToHero` (_orchestra-shared, v628:
//  entnimmt, legt, trackt, animiert, feuert onPlay/onCardEnterZone,
//  Discard-out-Sperre inklusive).
//
//  Aufstieg (Fiona-Muster, nicht Arthor): der BASIS-Held pflegt seine
//  Bereitschaft selbst ueber Enter/Leave seiner Support Zones, damit
//  „Diver Helmet" (bereits gebaut) nicht angefasst werden muss. Die
//  Bedingung steht nur hier; die Mender-Karte fragt sie ueber
//  `ascensionCondition` ab.
// ═══════════════════════════════════════════

const { isEquipArtifact, equipDestinations, equipArtifactToHero } = require('./_orchestra-shared');
const { preisAmTraeger } = require('./_equip-shared');
const { ablageAusgangGesperrt, deckAusgangGesperrt } = require('./_pfad-shared');

const BASE_LOLEK    = 'Lolek, the Shard Knight';
const ASCEND_TARGET = 'Lolek, Mender of the Shattered Trident';
const TRIDENT_NAME  = 'Shattered Trident, Treasure of the Deepsea';
const HELMET_NAME   = 'Diver Helmet';

/**
 * Aktuell WIRKSAMER Preis einer Ablage-Karte (Welle 13, Q125, Al: „Den aktuellen").
 * Wie `kopierKosten` (Future Tech Copy Device): Grundpreis mit Rusting-Crystal-
 * Verdopplung minus `selfCostReduction` der Karte (Laser Cannon: −20 je Kopie in
 * der Ablage); die gewaehlte Kopie selbst verlaesst die Ablage und zaehlt nicht mit
 * (Ruling 21.8.). BEWUSST nicht dabei: handindizierte Rabatte und einmalige
 * Gutscheine fuers SPIELEN einer Handkarte (Shu'Chaku, Misfire, Dajan).
 * `quelle` 'hand' | 'deck' | 'discard': aus der Hand zaehlen alle Ablage-Kopien (Darion), aus dem Deck gilt der Handrabatt nicht („Cost in your hand").
 */
function wirksamerPreis(engine, pi, name, cd, quelle = 'discard') {
  const { applyRustingCrystalCostMultiplier } = require('./_crystals-shared');
  const { loadCardEffect } = require('./_loader');
  cd = cd || engine._getCardDB()[name];
  let kosten = applyRustingCrystalCostMultiplier(engine.gs, pi, name, cd?.cost || 0, engine, { nichtAusHand: quelle !== 'hand' });   // Deck/Ablage: ohne Race Boat Captain
  let sk = null;
  try { sk = loadCardEffect(name); } catch { sk = null; }
  if (quelle === 'deck' || typeof sk?.selfCostReduction !== 'function') return Math.max(0, kosten);
  const ps = engine.gs.players[pi];
  const idx = quelle === 'discard' ? (ps?.discardPile || []).lastIndexOf(name) : -1;
  const probe = idx >= 0 ? engine.takeFromPileSync(ps, 'discard', idx, { source: 'Lolek' }) : null;
  try {
    kosten -= (sk.selfCostReduction(engine.gs, pi, cd, engine) || 0);
  } catch { /* eine defekte Rabattrechnung darf die Karte nicht sperren */ } finally {
    if (probe) engine.returnToPile(ps, 'discard', name, idx);
  }
  return Math.max(0, kosten);
}

/** Halber Preis, aufgerundet — wie „Spirit of the Shattered Trident" es ausschreibt. Mit `engine`/`pi`: vom wirksamen Preis (Q125), sonst vom gedruckten.
 *  `ziel` = `{ side, heroIdx }`: Preis an diesem Helden (Idej Swords kosten am passenden Lord 0). */
function halfCost(cd, engine, pi, ziel = null, quelle = 'discard') {
  let preis = (engine && cd?.name) ? wirksamerPreis(engine, pi, cd.name, cd, quelle) : (cd?.cost || 0);
  if (ziel && engine) preis = preisAmTraeger(engine, pi, cd, preis, ziel.side, ziel.heroIdx, { heldRabatte: true });
  if (engine?._artefaktDauerRabatt) preis -= engine._artefaktDauerRabatt(pi, cd?.name, preis);   // Academy-Skill Old Money / On the Beat
  return Math.ceil(preis / 2);
}

/** Gibt es einen Platz, an dem `pi` den halben Preis bezahlen kann? */
function hasPayableDestination(engine, pi, cardName, cd) {
  return equipDestinations(engine, pi, cardName, { sides: [pi] }).some(d => engine.canAffordGold(pi, halfCost(cd, engine, pi, d), cardName));
}

/**
 * Ausruestbare Artefakte aus den genannten Stapeln, je (Name, Quelle)
 * EIN Eintrag. `filter(name, cd, source)` kann Eintraege ausschliessen
 * (z.B. unbezahlbar).
 */
function equippableEntries(engine, pi, sources, filter) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  for (const source of sources) {
    // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): Quellen, aus denen gerade nichts herausgenommen werden darf, tauchen nicht auf —
    // Ablage unter der Stab-Sperre (Staff of the Teleporter) / Knight of Kings [B], Deck unter Knight of Kings [B]. Früher kam die Galerie, die Wahl lief ins Leere (kein Ausrüsten, nichts bezahlt).
    if (source === 'discard' && ablageAusgangGesperrt(engine, pi)) continue;
    if (source === 'deck' && deckAusgangGesperrt(engine, pi)) continue;
    // 12.11.: „aus der Hand“ = Hand + Crestinas Vorrat (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf die Extra-Hand zu)
    const pool = source === 'deck' ? ps.mainDeck : source === 'discard' ? ps.discardPile : engine.handUndVorratListe(pi);
    const seen = new Set();
    for (const name of (pool || [])) {
      if (seen.has(name)) continue;
      const cd = cardDB[name];
      if (!isEquipArtifact(cd)) continue;
      if (filter && !filter(name, cd, source)) continue;
      seen.add(name);
      out.push({ name, source });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));
}

/** Kann `cardName` ueberhaupt irgendwo bei `pi` angelegt werden? */
function hasDestination(engine, pi, cardName) {
  return equipDestinations(engine, pi, cardName, { sides: [pi] }).length > 0;
}

/**
 * Galerie → Zielplatz → (Kosten) → Ausruesten.
 *
 * @param {object} opts
 *   title, description, confirmLabel, source (stabiler Galerie-`source`
 *   fuers CPU-Tutor-Lernen), costOf(name, cd, ziel, quelle) → Gold (optional; je Zielplatz `{ side, heroIdx }`).
 * @returns {boolean} true = ausgeruestet (HOPT verdient), false = Abbruch.
 */
async function chooseAndEquip(engine, pi, entries, opts = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps || entries.length === 0) return false;
  const cardDB = engine._getCardDB();

  const picked = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    cards: entries.map(e => ({ name: e.name, source: e.source })),
    title: opts.title,
    source: opts.source || opts.title,
    description: opts.description,
    confirmLabel: opts.confirmLabel || '🔱 Equip!',
    cancellable: true,
  });
  if (!picked || picked.cancelled || !picked.cardName) return false;
  const entry = entries.find(e => e.name === picked.cardName && e.source === picked.source)
    || entries.find(e => e.name === picked.cardName);
  if (!entry) return false;
  const cd = cardDB[entry.name];
  const costAt = (d) => (typeof opts.costOf === 'function' ? (opts.costOf(entry.name, cd, d, entry.source) || 0) : 0);

  // `opts.nurHeld` {side, heroIdx}: nur dieser Held (Darion: „equip it to this Hero").
  const dests = equipDestinations(engine, pi, entry.name, { sides: [pi], ohneWahl: !!opts.nurHeld })
    .filter(d => !opts.nurHeld || (d.side === opts.nurHeld.side && d.heroIdx === opts.nurHeld.heroIdx))
    .filter(d => { const c = costAt(d); return c <= 0 || engine.canAffordGold(pi, c, entry.name); });   // nur Plätze, deren Preis bezahlbar ist
  if (dests.length === 0) return false;
  let dest = dests[0];
  const preise = [...new Set(dests.map(costAt))].sort((a, b) => a - b);
  if (dests.length > 1) {
    const zoneTargets = dests.map(d => ({
      id: `equip-${d.side}-${d.heroIdx}-${d.slotIdx}`, type: 'equip',
      owner: d.side, heroIdx: d.heroIdx, slotIdx: d.slotIdx, cardName: '',
      _eigeneStapelWahl: true,   // Darion: ein Zielplatz, keine Karte — die Engine soll im Equip-Stapel nicht „welches Equip?" fragen
    }));
    const ids = await engine.promptEffectTarget(pi, zoneTargets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: `${opts.title} — Equip ${entry.name}`, source: opts.source || opts.title,
      description: preise[preise.length - 1] > 0
        ? `Choose a Support Zone for ${entry.name} (pay ${preise.join(' or ')} Gold${preise.length > 1 ? ', depending on the Hero' : ''}).`
        : `Choose a Support Zone for ${entry.name}.`,
      confirmLabel: '🔱 Equip here!', confirmClass: 'btn-success',
      cancellable: true, greenSelect: true,
      previewCardName: entry.name, exclusiveTypes: true, maxPerType: { equip: 1 },
    });
    const hit = ids && zoneTargets.find(t => t.id === ids[0]);
    if (!hit) return false;
    dest = dests.find(d => d.side === hit.owner && d.heroIdx === hit.heroIdx && d.slotIdx === hit.slotIdx) || dests[0];
  }

  const cost = costAt(dest);
  // Kosten erst, wenn der Platz steht — ein Abbruch kostet nichts.
  if (cost > 0) {
    await engine.mitReservierterZone(dest.side, dest.heroIdx, dest.slotIdx, () => engine._payCardCost(pi, cost, { cardName: entry.name }));   // der Platz ist vergeben (Criminal Monkee)
    engine._broadcastEvent('gold_change', { owner: pi, amount: -cost });
  }
  const eqOpts = { from: entry.source, source: opts.source || opts.title, ...(opts.animationType ? { animationType: opts.animationType } : {}) };
  const inst = await equipArtifactToHero(engine, pi, entry.name, dest.side, dest.heroIdx, dest.slotIdx, eqOpts);
  // ★ W16a (Al, Frage 3: „Ja!"): von Resistance abgefangen → der Einmal-Einsatz ist verbraucht (true, Kosten bleiben bezahlt wie bei Cool Repair), die Karte bleibt liegen.
  if (!inst && eqOpts.blockiert) {
    engine.log('lolek_equip_blocked', { player: ps.username, card: entry.name, by: opts.title });
    return true;
  }
  if (!inst) {
    // Discard-out-Sperre abgelehnt o.ae. — Gold zurueck.
    if (cost > 0) engine.goldErstatten(pi, cost, { quelle: opts.title || 'Lolek', grund: 'equip_failed' });   // Engine-direkt: Rückerstattung zählt nicht als „gain Gold"
    return false;
  }
  engine.log('lolek_equip', {
    player: ps.username, card: entry.name, from: entry.source, cost,
    hero: gs.players[dest.side]?.heroes?.[dest.heroIdx]?.name, by: opts.title,
  });
  return true;
}

// ─── Aufstieg ─────────────────────────────────────────────────────────

function findBaseLolek(engine, pi, heroIdx) {
  let hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  let actualOwner = pi;
  if (!hero || hero.name !== BASE_LOLEK) {
    hero = null;
    for (let p = 0; p < engine.playerCount(); p++) {
      const h = engine.gs.players[p]?.heroes?.[heroIdx];
      if (h?.name === BASE_LOLEK) { hero = h; actualOwner = p; break; }
    }
  }
  return hero ? { hero, actualOwner } : null;
}

function hasEquipped(engine, owner, heroIdx, name, excludeInstId) {
  return engine.cardInstances.some(c =>
    c.id !== excludeInstId && c.zone === 'support' && engine.physicalSide(c) === owner && !c.faceDown   // verdeckt: keine Identität
    && c.heroIdx === heroIdx && (c.counters?._effectOverride || c.name) === name);
}

/** Gedruckte Bedingung: lebende Basis-Lolek + Trident + Diver Helmet. */
function lolekAscensionMet(engine, pi, heroIdx, excludeInstId) {
  const found = findBaseLolek(engine, pi, heroIdx);
  if (!found || found.hero.hp <= 0) return false;
  return hasEquipped(engine, found.actualOwner, heroIdx, TRIDENT_NAME, excludeInstId)
    && hasEquipped(engine, found.actualOwner, heroIdx, HELMET_NAME, excludeInstId);
}

function checkLolekAscension(engine, pi, heroIdx, excludeInstId) {
  const found = findBaseLolek(engine, pi, heroIdx);
  if (!found) return;
  const { hero } = found;
  if (lolekAscensionMet(engine, pi, heroIdx, excludeInstId)) {
    hero.ascensionReady   = true;
    hero.ascensionTarget  = ASCEND_TARGET;
    hero.ascensionTargets = [ASCEND_TARGET];
  } else {
    delete hero.ascensionReady;
    delete hero.ascensionTarget;
    delete hero.ascensionTargets;
  }
}

module.exports = {
  BASE_LOLEK, ASCEND_TARGET, TRIDENT_NAME, HELMET_NAME,
  halfCost, equippableEntries, hasDestination, hasPayableDestination, chooseAndEquip,
  lolekAscensionMet, checkLolekAscension, hasEquipped,
};
