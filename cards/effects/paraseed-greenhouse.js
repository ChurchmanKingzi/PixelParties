// ═══════════════════════════════════════════
//  CARD EFFECT: "Paraseed Greenhouse"
//  Spell (Area, Lv1, Summoning Magic)
//
//  „Both players may once per turn discard a card from their hand to search their
//   deck for a \"Paraseed\" and place it into the free Support Zone of
//   any Hero they control that does not have a \"Paraseed\" in its
//   Support Zones yet OR move any number of \"Paraseeds\" anywhere on
//   the board to the free Support Zones of any other Heroes on the
//   board.\"
//
//  Bedienung (Als Vorgaben 4.9.)
//  ─────────────────────────────
//  • KEIN „Discard? Yes/No\"-Vorspann. Steht nur EIN Modus offen, geht
//    es direkt in die Abwurf-Auswahl; Escape oder Cancel dort bricht
//    den ganzen Effekt ab, ohne ihn zu verbrauchen. Das ist ab v718
//    der Standard fuer Abwurf-Kosten (s. CARD_API).
//  • Stehen BEIDE Modi offen, kommt das Optionsmenue — und direkt
//    danach, ohne Zwischenschritt, die Abwurf-Auswahl.
//  • Der Umzug laeuft ueber das BRETT, nicht ueber eine Galerie, und
//    zwar EINZELN im Wechsel: eine Paraseed anklicken, ihre Zielzone
//    waehlen, sie fliegt — dann die naechste, bis der Spieler abbricht
//    oder nichts mehr geht. Jede Paraseed darf nur EINMAL wandern.
//  • Beim Pflanzen leuchten ALLE freien Zonen eines in Frage
//    kommenden Helden, nicht nur die erste.
//
//  Pflichten
//  ─────────
//  • Diver Helmet: ein geschuetzter Held ist weder Ziel einer
//    Pflanzung noch Quelle oder Ziel eines Umzugs.
//  • Der Umzug laeuft ueber `actionTransferCreature` — der einzige
//    Weg, der Flug, Zonenbuchhaltung, Kontrollwechsel UND
//    „Defending the Gate\" mitbringt.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const { spaltenName } = require('./_zonen-ziele-shared');
const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const {
  isParaseedCreature, heroHasParaseed, syncParaseedPoison,
} = require('./_paraseed-shared');
const { isAreaImmuneHero, isAreaImmuneInst } = require('./_diver-helmet-shared');   // Diver Helmet + W82 Shipwrecked

const { waehlePfad, deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Paraseed Greenhouse';

/** ALLE freien Zonen eines Helden (place: Heldenzustand egal). */
function freieZonen(engine, pi, heroIdx) {
  if (engine.isSupportZoneLocked(pi, heroIdx, { via: 'place' })) return [];   // Tri Fecta & Co. nehmen nichts auf
  const slots = engine.gs.players[pi]?.supportZones?.[heroIdx] || [];
  const anzahl = Math.max(3, slots.length);
  const out = [];
  for (let si = 0; si < anzahl; si++) {
    if (!slots[si] || slots[si].length === 0) out.push(si);
  }
  return out;
}

/** Pflanzziele: kontrollierte Helden ohne Paraseed — mit JEDER freien Zone. */
function pflanzZiele(engine, pi) {
  const ziele = [];
  // Kontrolle statt Seite (Styx 28.9.): „any Hero you control" — auch
  // uebernommene Helden der Gegenspalte; `owner` = physische Seite.
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi, { auchGeloeschte: true })) {   // „place“: auch die Spalte eines gelöschten Heroes (Nr. 117)
    if (isAreaImmuneHero(engine, physOwner, hi)) continue;
    if (heroHasParaseed(engine, physOwner, hi)) continue;
    for (const si of freieZonen(engine, physOwner, hi)) {
      ziele.push({
        owner: physOwner, heroIdx: hi, slotIdx: si,
        label: `${spaltenName(hero, hi)} — ${si >= 3 ? 'Island ' + (si - 2) : 'Slot ' + (si + 1)}`,
      });
    }
  }
  return ziele;
}

/** Alle Paraseeds auf dem GANZEN Brett (Diver Helmet ausgenommen). */
function alleParaseeds(engine) {
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support') continue;
    if (!anyName(inst, (n) => isParaseedCreature(n, engine))) continue;
    if (isAreaImmuneInst(engine, inst)) continue;
    out.push(inst);
  }
  return out;
}

/** Freie Zonen aller Helden auf dem Brett, ausser denen des Wirts. */
function umzugsZiele(engine, ausserHost, inst = null) {
  const ziele = [];
  const { canShareInto } = require('./_alice-shared');
  for (let pi = 0; pi < (engine.gs.players || []).length; pi++) {
    const ps = engine.gs.players[pi];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (ausserHost && ausserHost.owner === pi && ausserHost.heroIdx === hi) continue;
      if (isAreaImmuneHero(engine, pi, hi)) continue;
      for (const si of freieZonen(engine, pi, hi)) {
        ziele.push({
          owner: pi, heroIdx: hi, slotIdx: si,
          label: `${engine.gs.players[pi]?.username || 'P' + pi} — ${spaltenName(hero, hi)}`,
        });
      }
      // ★ W63a (Al, 22.10.2026: „Solange der Effekt aktiv ist, kann eine Creature in eine geteilte Zone bewegt werden"): mit Alice-Teilung des Zielspielers
      // (bei der Landung wird er Kontrolleur) auch die Zone einer GLEICHNAMIGEN Paraseed — geteilte Zonen stehen vorn.
      if (inst) {
        for (let si = 0; si < kreaturZonenZahl(ps.supportZones[hi]); si++) {
          if (!canShareInto(engine, pi, hi, si, inst, pi)) continue;
          const tiefe = (ps.supportZones[hi][si] || []).length;
          ziele.unshift({
            owner: pi, heroIdx: hi, slotIdx: si, shared: true, stackDepth: tiefe,
            label: `${engine.gs.players[pi]?.username || 'P' + pi} — ${spaltenName(hero, hi)} (×${tiefe})`,
          });
        }
      }
    }
  }
  return ziele;
}

/**
 * Weg „Paraseed suchen und pflanzen": braucht eine Paraseed im Deck und ein Ziel — und ein offenes Deck: die Hand-Sperre sperrt jede Suche, Knight of Kings [B] lässt nichts das Deck verlassen
 * (Z6 A08-24; die Such-Sperre meint nur Karten AUF DIE HAND und gilt hier nicht).
 * Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel, `_pfad-shared.js`): diese Sperren schliessen NUR diesen Weg; der Weg „Paraseeds umziehen" bleibt frei (früher sperrten sie den ganzen
 * Area-Effekt). Genau ein freier Weg → automatisch, ohne Menü.
 */
function kannPflanzen(engine, pi) {
  const ps = engine.gs.players[pi];
  if (ps?.handLocked || deckAusgangGesperrt(engine, pi)) return false;
  return (ps?.mainDeck || []).some(n => isParaseedCreature(n, engine) && !engine.getSummonBlockedFor(pi, n))   // „place" ist Beschwörung: unter einer Sperre bleibt nur der Umzug
    && pflanzZiele(engine, pi).length > 0;
}

function kannUmziehen(engine) {
  return alleParaseeds(engine)
    .some(inst => umzugsZiele(engine, { owner: inst.owner, heroIdx: inst.heroIdx }, inst).length > 0);
}

// ─── Die beiden Modi ─────────────────────────────────────────────

async function pflanzen(engine, pi) {
  const ps = engine.gs.players[pi];
  const kandidaten = [...new Set((ps.mainDeck || []).filter(n => isParaseedCreature(n, engine) && !engine.getSummonBlockedFor(pi, n)))];
  if (kandidaten.length === 0) return true;                  // Kosten sind bezahlt

  const gewaehlt = kandidaten.length === 1 ? kandidaten[0]
    : (await engine.promptGeneric(pi, {
        type: 'cardGallery', title: CARD_NAME,
        description: 'Pick a "Paraseed" to plant.',
        cards: kandidaten.map(n => ({ name: n, source: 'deck' })),
        cancellable: false,
      }))?.cardName || kandidaten[0];

  const ziele = pflanzZiele(engine, pi);
  if (ziele.length === 0) return true;
  const antwort = ziele.length === 1 ? ziele[0]
    : (await engine.promptGeneric(pi, {
        type: 'zonePick', zones: ziele, title: CARD_NAME,
        description: `Place ${gewaehlt} into which Support Zone?`,
        previewCardName: gewaehlt, cancellable: false,
      })) || ziele[0];
  // Kontrolle statt Seite (Styx 28.9.): Antwort auf die angebotene Zone
  // samt physischer Seite abbilden (fehlt `owner`, ist es die eigene).
  const zone = ziele.find(z => z.heroIdx === antwort.heroIdx && z.slotIdx === antwort.slotIdx
    && z.owner === (antwort.owner ?? pi)) || ziele[0];

  const _taken_deckIdx = await engine.deckEntnahme(ps,  gewaehlt, { source: CARD_NAME });   // v820: Stapel-Schicht
  if (!_taken_deckIdx) return true;
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: gewaehlt,
    from: 'deck', to: 'support',
    toHeroIdx: zone.heroIdx, toSlotIdx: zone.slotIdx,
    ...(zone.owner !== pi ? { toOwner: zone.owner } : {}),   // Kontrolle statt Seite (Styx 28.9.)
  });
  engine.sync();
  await engine._delay(520);

  const gelegt = await engine.actionPlaceCreature(gewaehlt, pi, zone.heroIdx, zone.slotIdx, {
    source: 'deck', sourceName: CARD_NAME, animationType: 'poison_splash',
    hookExtras: engine.deckHookExtras(),   // v1393
    heldSeite: zone.owner,   // Kontrolle statt Seite (Styx 28.9.)
  });
  if (!gelegt) engine.returnToPile(engine.gs.players[pi], 'deck', gewaehlt);   // abgelehnt (Beschwörungssperre …): Karte zurück
  engine.shuffleDeck(pi, 'main');
  await syncParaseedPoison(engine, zone.owner, zone.heroIdx);
  engine.sync();
  return true;
}

async function umziehen(engine, pi) {

  // Jede Paraseed darf nur EINMAL wandern (Als Vorgabe 4.9.) — die
  // Instanz-IDs der schon bewegten merkt sich diese Menge. Ueber die
  // ID und nicht ueber die Zone, weil die Zone sich beim Umzug ja
  // gerade aendert.
  const schonBewegt = new Set();
  let runde = 0;

  for (;;) {
    const beweglich = alleParaseeds(engine).filter(inst =>
      !schonBewegt.has(inst.id)
      && umzugsZiele(engine, { owner: inst.owner, heroIdx: inst.heroIdx }, inst).length > 0);
    if (beweglich.length === 0) break;

    // ── Schritt 1: EINE Paraseed anklicken ────────────────────────
    // `autoConfirm` + `maxTotal: 1`: der Klick loest sofort aus, es
    // gibt keinen Bestaetigungsknopf dazwischen.
    const ziele = beweglich.map(inst => ({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
    }));

    const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME,
      description: runde === 0
        ? 'Click a "Paraseed" to move.'
        : 'Click the next "Paraseed" to move, or stop here.',
      confirmLabel: '🪴 Move it',
      confirmClass: 'btn-info',
      cancelLabel: runde === 0 ? 'Cancel' : '✓ Done',
      cancellable: true,
      previewCardName: CARD_NAME,
      autoConfirm: true,
      maxTotal: 1,
      minRequired: 1,
    });
    if (!gewaehlt || gewaehlt.length === 0) break;          // fertig

    const inst = ziele.find(z => z.id === gewaehlt[0])?.cardInstance;
    if (!inst || inst.zone !== 'support') break;

    // ── Schritt 2: Zielzone waehlen und sofort fliegen ────────────
    const vonOwner = inst.owner;
    const vonHero = inst.heroIdx;
    const wirt = engine.gs.players[vonOwner]?.heroes?.[vonHero]?.name || '—';
    const zonen = umzugsZiele(engine, { owner: vonOwner, heroIdx: vonHero }, inst);   // W63a: + geteilte Zone (Alice)
    if (zonen.length === 0) break;

    const ziel = zonen.length === 1 ? zonen[0]
      : (await engine.promptGeneric(pi, {
          type: 'zonePick', zones: zonen, title: CARD_NAME,
          description: `Move the "${inst.name}" from ${wirt} into which Support Zone?`,
          previewCardName: inst.name, cancellable: false,
        })) || zonen[0];

    const zielOwner = ziel.owner ?? vonOwner;
    const res = await engine.actionTransferCreature(inst, zielOwner, ziel.heroIdx, ziel.slotIdx, {
      sourceName: CARD_NAME,
    });
    // Auch ein gescheiterter Umzug (Defending the Gate, Omni-Immunitaet)
    // verbraucht den Versuch — sonst bietet die naechste Runde dieselbe
    // Paraseed endlos wieder an.
    schonBewegt.add(inst.id);
    if (res?.success === false) { runde++; continue; }

    await syncParaseedPoison(engine, vonOwner, vonHero);
    await syncParaseedPoison(engine, zielOwner, ziel.heroIdx);
    engine.sync();
    runde++;
  }

  return true;
}

module.exports = {
  activeIn: ['hand', 'area'],
  areaEffect: true,

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },

  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx._activator ?? ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    if (!engine.abwurfKostenTragbar(pi)) return false;        // Abwurf ist Pflichtkosten
    // Hand-Sperre und Stapel-Sperre (Knight of Kings [B]) schliessen nur den Pflanz-Weg (`kannPflanzen`); der Umzug bleibt (Spielgestalter-Entscheidung 18.11.2026).
    return kannPflanzen(engine, pi) || kannUmziehen(engine);
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx._activator ?? ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;

    const pflanzbar = kannPflanzen(engine, pi);
    const umziehbar = kannUmziehen(engine);
    if (!pflanzbar && !umziehbar) return false;

    // Nur bei echter Wahl ein Menue; sonst direkt zu den Kosten.
    const wahl = await waehlePfad(engine, pi, [
      { id: 'plant', label: '🌱 Search a "Paraseed" and plant it', offen: pflanzbar },
      { id: 'move', label: '🪴 Move "Paraseeds" to other Heroes', offen: umziehbar },
    ], { title: CARD_NAME, description: 'Discard 1 card from your hand to use the Greenhouse.', cancellable: true, gerrymanderEligible: true });
    if (wahl.abgebrochen || wahl.keiner) return false;
    const modus = wahl.id;

    // Kosten. Ein Abbruch hier beendet den Effekt, ohne ihn zu
    // verbrauchen — Standard fuer Abwurf-Kosten ab v718.
    // ★ W74c: von Boris erlassene Kosten gelten als bezahlt (`zahleAbwurfKosten`).
    const kosten = await engine.zahleAbwurfKosten(pi, 1, {
      costFor: CARD_NAME,          // ★ v1041: Kosten-Abwurf-Lernkanal
      costKind: 'tutor',
      title: CARD_NAME, source: CARD_NAME,
      cancellable: true,
      description: modus === 'plant'
        ? 'Discard 1 card to search your deck for a "Paraseed".'
        : 'Discard 1 card to move "Paraseeds" to other Heroes.',
    });
    if (!kosten.bezahlt) return false;   // abgebrochen

    return modus === 'move' ? umziehen(engine, pi) : pflanzen(engine, pi);
  },
};
