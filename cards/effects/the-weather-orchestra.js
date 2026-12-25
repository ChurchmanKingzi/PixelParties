// ═══════════════════════════════════════════
//  CARD EFFECT: "The Weather Orchestra"
//  Creature (Summoning Magic Lv3 — seit v628, vorher Lv4; 50 HP)
//
//  „This card's level in your hand is reduced by the combined number
//   of all Singing Abilities attached to Heroes on the board. When you
//   summon this Creature, you may choose up to 3 different Artifacts
//   with a combined Cost of exactly 12 from your hand, deck or discard
//   pile and equip them to Heroes on the board without paying their
//   Costs. You may once per turn choose an Artifact equipped to a Hero
//   and send it to the discard pile."
//
//  ── Umsetzung ─────────────────────────────────────────────────
//  · Level-Rabatt: `reduceCardLevel` auf der HAND-Instanz (Bonegrinder-
//    Vertrag), Wert = Singing-Abilities ALLER Helden BEIDER Seiten
//    (`countAbilitiesForSchool('Singing', …)`).
//  · Beschwoerung (`onPlay` in der Support Zone): Multi-Galerie ueber
//    alle ausruestbaren Artefakte aus Hand, Deck und Discard — je
//    (Name, Quelle) EIN Eintrag, der Spieler waehlt die Quelle selbst
//    (Barker-Muster, Als Vorgabe); `exactBudget: 12` + `distinctNames`
//    (Client-Galerie v628/v629; die Galerie graut alles aus, was die
//    Restsumme ueberschreitet, v630) und serverseitige Nachpruefung
//    (verschiedene Namen, Summe GENAU 12, hoechstens 3). Jedes Artifact
//    geht nur dorthin, wo es normalerweise angelegt werden darf (auch an
//    Gegner-Heroes, „a Hero you control" nur an eigene), und ALLE gewaehlten
//    muessen unterkommen (Spielgestalter 24.12.2026): `kombis` nennt der
//    Galerie die moeglichen Zusammenstellungen; gibt es keine, feuert der
//    Effekt gar nicht (kein Prompt). Dann je Artefakt ein Zielplatz, der den
//    uebrigen ihren Platz laesst (`_orchestra-shared.plaetzeMitRest`), und das
//    Ausruesten ueber `equipArtifactToHero` (Hook-Kette, Auftritt, kein Gold).
//    Aus dem Discard: die Discard-out-Sperre gilt (Eye of Ren).
//  · Aktiver Effekt (`creatureEffect`, einmal pro Zug): ein Artefakt,
//    das irgendeinem Helden ausgeruestet ist, in den Discard — ueber
//    `actionMoveCard` (Defending the Gate, Instrument-Ausloeser laufen
//    dort). Genau die Zuendung fuer die drei Instrumente.
// ═══════════════════════════════════════════

const { istAngelegtesArtefakt } = require('./_equip-shared');
const { isEquipArtifact, equipArtifactToHero, kommenAlleUnter, plaetzeMitRest } = require('./_orchestra-shared');
const { ablageAusgangGesperrt, deckAusgangGesperrt } = require('./_pfad-shared');

const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'The Weather Orchestra';
const EXACT_COST = 12;
const MAX_PIECES = 3;

function singingOnBoard(engine) {
  let n = 0;
  for (let seite = 0; seite < (engine.gs.players || []).length; seite++) {
    const ps = engine.gs.players[seite];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      if (!ps.heroes[hi]?.name) continue;
      if (engine.abilityStufeNegiert(seite, hi, 'Singing')) continue;   // W4a: harte Negierung -> Stufe 0
      n += engine.countAbilitiesForSchool('Singing', engine.abilityStapelNamen(seite, hi));   // nur ANGELEGTE Abilities (Lizbeths Leihe zählt nicht doppelt)
    }
  }
  return n;
}

/**
 * Alle Zusammenstellungen aus 1–3 verschieden benannten Artifacts mit Summe GENAU 12, die KOMPLETT unterkommen, als Namenslisten. Ein Name kann je Quelle verschieden viel kosten
 * (Race Boat Captain: Boote auf der Hand 4) — es genügt, wenn eine Mischung der Quellen passt.
 */
function moeglicheKombis(engine, pi, cards) {
  const preise = new Map();
  for (const c of cards) preise.set(c.name, [...new Set([...(preise.get(c.name) || []), c.cost])]);
  const namen = [...preise.keys()], out = [];
  const weiter = (start, liste, summen) => {
    if (liste.length > 0 && summen.has(EXACT_COST) && kommenAlleUnter(engine, pi, liste)) out.push(liste);
    if (liste.length === MAX_PIECES) return;
    for (let i = start; i < namen.length; i++) {
      const neu = new Set();
      for (const s of summen) for (const p of preise.get(namen[i])) if (s + p <= EXACT_COST) neu.add(s + p);
      if (neu.size > 0) weiter(i + 1, [...liste, namen[i]], neu);
    }
  };
  weiter(0, [], new Set([0]));
  return out;
}

function equippedArtifactTargets(engine) {
  const out = [];
  const stapel = new Map();   // Darion: Platz -> Ziel (ein Ziel je Platz, dahinter alle Equips des Stapels)
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    // Artifact Creatures nicht; ein von Tempeste Moana erwecktes Instrument und ein als Artifact angelegter Hero (Shapeshifter, Initiation Ritual, Fern) schon.
    if (!istAngelegtesArtefakt(engine, inst)) continue;
    const side = engine.physicalSide(inst);
    // ★ Darion: mehrere Equips in EINEM Platz sind in der Zielwahl EIN Ziel (Platz-ID wie ueberall); welche Karte gemeint ist, fragt die Engine nach (`_disambiguateStackedTargets`).
    if (engine.istEquipArtifact(inst)) {
      const seite = engine.physicalSide(inst);
      const key = `${seite}-${inst.heroIdx}-${inst.zoneSlot}`;
      const ES = require('./_equip-stack-shared');
      const imPlatz = ES.equipsAt(engine, seite, inst.heroIdx, inst.zoneSlot), alle = imPlatz.filter(i => istAngelegtesArtefakt(engine, i));   // Cloak of Edge zählt als Ability
      if (imPlatz.length > 1) {
        if (stapel.has(key)) continue;
        const ziel = { id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: alle[0].name, cardInstance: alle[0], _erlaubteInstanzen: alle.map(i => i.id) };
        stapel.set(key, ziel);
        out.push(ziel);
        continue;
      }
    }
    out.push({ id: `equip-${side}-${inst.heroIdx}-${inst.zoneSlot}-${inst.id}`, type: 'equip', owner: side, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
  }
  return out;
}

module.exports = {
  activeIn: ['hand', 'support'],
  creatureEffect: true,
  // Als Ruling (Al 26.10., Blinded): der aktive Effekt wählt ein ausgerüstetes Artefakt auf dem Brett — ein geblendeter Träger/Wirtsheld kann ihn nicht aktivieren.
  requiresTarget: true,
  blindedEigeneZiele: ({ engine, pi }) => equippedArtifactTargets(engine).some(t => engine.kontrolleurVonHeld(t.owner, t.heroIdx) === pi),

  reduceCardLevel(cardData, engine, ownerIdx, inst, _heroIdx, evalOpts) {
    if (!cardData || cardData.name !== CARD_NAME) return 0;
    if (evalOpts?.pileSide || (evalOpts?.inst && !['hand', 'creationZone'].includes(evalOpts.inst.zone))) return 0;   // nur „in your hand": nicht im Stapel, nicht für eine Karte auf dem Brett
    if (!inst || !['hand', 'creationZone'].includes(inst.zone)) return 0;   // Hand oder Crestinas Vorrat
    if (!require('./_hooks').selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx, { zone: 'hand' })) return 0;   // v1293
    return singingOnBoard(engine);
  },

  canActivateCreatureEffect(ctx) {
    return equippedArtifactTargets(ctx._engine).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const targets = equippedArtifactTargets(engine);
    if (targets.length === 0) return false;
    const picked = await engine.promptEffectTarget(pi, targets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME, description: 'Choose an Artifact equipped to a Hero and send it to the discard pile.',
      confirmLabel: '🎼 Send it!', confirmClass: 'btn-danger', cancellable: true,
    });
    if (!picked || picked.length === 0) return false;
    const hit = targets.find(t => t.id === picked[0]);
    if (!hit?.cardInstance || hit.cardInstance.zone !== 'support') return false;
    // Über den Abwurf-Weg vom Brett: dort fragt Enhanced Guard Dog („would be sent to the discard pile by an opponent's card or effect").
    const weg = await engine.sendBoardCardToDiscard(hit.cardInstance, { source: { name: CARD_NAME, owner: pi }, sourceName: CARD_NAME, sourceOwner: pi });
    if (weg) engine.log('weather_orchestra_discard', { player: engine.gs.players[pi]?.username, artifact: hit.cardName });
    engine.sync();
    return true;
  },

  /** CPU: die größte mögliche Zusammenstellung (die Galerie-Automatik kennt die Summe und die Plätze nicht). */
  cpuResponse(engine, kind, p) {
    if (kind !== 'generic' || p?.type !== 'cardGalleryMulti' || p.title !== CARD_NAME) return undefined;
    for (const k of [...(p.kombis || [])].sort((a, b) => b.length - a.length)) {
      const waehle = (i, summe) => {
        if (i === k.length) return summe === EXACT_COST ? [] : null;
        for (let j = 0; j < p.cards.length; j++) {
          if (p.cards[j].name !== k[i]) continue;
          const r = waehle(i + 1, summe + p.cards[j].cost);
          if (r) return [j, ...r];
        }
        return null;
      };
      const idx = waehle(0, 0);
      if (idx) return { selectedIndices: idx, selectedCards: idx.map(j => p.cards[j].name) };
    }
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const db = engine._getCardDB();

      // Kandidaten VON UEBERALL (Als Vorgabe 29.8., Barker-Muster): je
      // (Name, Quelle) EIN Eintrag — derselbe Name aus Hand, Discard und
      // Deck erscheint dreimal, der Spieler waehlt die Quelle selbst.
      // „different Artifacts" erzwingt die Galerie mit `distinctNames`.
      let cards = [];
      const add = (name, source) => {
        const cd = db[name];
        if (!cd || !isEquipArtifact(cd)) return;
        const cost = source === 'hand' ? require('./_race-boat-shared').kapitaenPreis(engine, pi, name, cd.cost || 0) : (cd.cost || 0);   // Race Boat Captain: Boote auf der Hand kosten 4
        if (cost > EXACT_COST || loadCardEffect(name)?.neverPlayable) return;   // Kosten 0 zählen mit (12 + 0 = 12)
        if (cards.some(c => c.name === name && c.source === source)) return;
        cards.push({ name, source, cost });
      };
      for (const n of engine.handUndVorratListe(pi)) add(n, 'hand');   // 12.11.: Hand + Crestinas Vorrat
      // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): „from your hand, deck or discard pile" — Ablage unter der Stab-Sperre (Staff of the
      // Teleporter) / Knight of Kings [B] und Deck unter Knight of Kings [B] sind als Quelle zu (früher angeboten, das Ausrüsten scheiterte danach).
      if (!ablageAusgangGesperrt(engine, pi)) for (const n of (ps.discardPile || [])) add(n, 'discard');
      if (!deckAusgangGesperrt(engine, pi)) for (const n of (ps.mainDeck || [])) add(n, 'deck');
      cards.sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source));
      if (cards.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Nur Zusammenstellungen, die komplett unterkommen (Spielgestalter 24.12.2026); gibt es keine, feuert der Effekt nicht (kein Prompt).
      const kombis = moeglicheKombis(engine, pi, cards);
      if (kombis.length === 0) {
        engine.log('weather_orchestra_no_combo', { player: ps.username });
        return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      }
      const moeglich = new Set(kombis.flat());
      cards = cards.filter(c => moeglich.has(c.name));
      const cap = Math.max(...kombis.map(k => k.length));

      const result = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti', cards,
        selectCount: cap, minSelect: 1, costKey: 'cost', exactBudget: EXACT_COST, distinctNames: true, kombis,
        title: CARD_NAME,
        description: `Choose up to ${cap} different Artifacts with a combined Cost of EXACTLY ${EXACT_COST} — from your hand, deck or discard pile — and equip all of them to Heroes on the board for free.`,
        confirmLabel: '🎼 Equip!', confirmClass: 'btn-success', cancellable: true,
      });
      if (!result || result.cancelled) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      // Eintraege ueber die Indizes aufloesen (Quelle!); Fallback ueber Namen.
      const idxs = Array.isArray(result.selectedIndices) ? result.selectedIndices
        : (result.selectedCards || []).map(n => cards.findIndex(c => c.name === n));
      const chosen = idxs.map(i => cards[i]).filter(Boolean);
      const names = new Set(chosen.map(c => c.name));
      const total = chosen.reduce((s, c) => s + c.cost, 0);
      // Serverseitige Nachpruefung (CPU-Antworten laufen nicht durch den Client):
      // hoechstens 3, verschiedene Namen, Summe GENAU 12.
      if (chosen.length === 0 || chosen.length > cap || names.size !== chosen.length || total !== EXACT_COST
          || !kombis.some(k => k.length === names.size && k.every(n => names.has(n)))) {
        engine.log('weather_orchestra_invalid', { player: ps.username, total, count: chosen.length });
        return;
      }

      let placed = 0;
      const offen = [...chosen];
      while (offen.length > 0) {
        // Der Reihe nach, aber nur auf Plätze, die den übrigen noch einen lassen; ist das nicht mehr möglich (eine Reaktion hat Plätze belegt), so viele wie noch gehen.
        const rest = (c) => offen.filter(x => x !== c).map(x => x.name);
        let c = null, dests = [];
        for (const k of offen) { dests = plaetzeMitRest(engine, pi, k.name, rest(k)); if (dests.length > 0) { c = k; break; } }
        if (!c) for (const k of offen) { dests = engine.handEquipPlaetze(pi, k.name); if (dests.length > 0) { c = k; break; } }
        if (!c) break;
        offen.splice(offen.indexOf(c), 1);
        // `_eigeneStapelWahl`: Darion — hier wird ein PLATZ gewaehlt (auch Darions Stapel), keine Karte darin; die Engine fragt nicht nach „welches Equip?".
        const zoneTargets = dests.map(d => ({ id: `equip-${d.side}-${d.heroIdx}-${d.slotIdx}`, type: 'equip', owner: d.side, heroIdx: d.heroIdx, slotIdx: d.slotIdx, cardName: '', _eigeneStapelWahl: true }));
        let dest = dests[0];
        if (dests.length > 1) {
          const ids = await engine.promptEffectTarget(pi, zoneTargets, {
            maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
            title: `${CARD_NAME} — Equip ${c.name}`, source: CARD_NAME,
            description: `Choose a Support Zone (any Hero on the board) for ${c.name}.`,
            confirmLabel: '🎼 Equip here!', confirmClass: 'btn-success', cancellable: false, greenSelect: true,   // pflichtwahl: die Artifacts sind schon gewählt, alle müssen eine Zone finden
            previewCardName: c.name, exclusiveTypes: true, maxPerType: { equip: 1 },
            ignoreBlinded: true,   // Blinded (Spielgestalter-Entscheidung 16.11.2026): einen Platz zum Ausruesten zu waehlen ist kein „Auswaehlen" eines Ziels
          });
          const hit = ids && zoneTargets.find(t => t.id === ids[0]);
          if (hit) dest = dests.find(d => d.side === hit.owner && d.heroIdx === hit.heroIdx && d.slotIdx === hit.slotIdx) || dests[0];
        }
        const placedInst = await equipArtifactToHero(engine, pi, c.name, dest.side, dest.heroIdx, dest.slotIdx, { from: c.source, source: CARD_NAME, alsSpiel: true });   // `alsSpiel`: liegt an einem Gegner-Hero wie von der Hand gespielt (Karte bleibt meine)
        if (placedInst) placed++;
      }
      engine.log('weather_orchestra_equip', { player: ps.username, pieces: chosen.map(c => c.name), placed });
      engine.sync();
    },
  },
};
