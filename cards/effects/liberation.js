// ═══════════════════════════════════════════
//  CARD EFFECT: "Liberation"
//  Spell (Normal, Lv1, Support Magic)
//
//  „Choose one of the following effects:
//   • Choose up to 3 Creatures from your discard pile OR up to 3 of
//     your deleted Creatures and openly add them to your hand. Delete
//     this card.
//   • Gain permanent control of all Creatures your opponent controls
//     originally owned by you.\"   (Neufassung, Al 4.9.)
//
//  Bauform
//  ───────
//  • Angeboten wird NUR, was gerade geht. Steht bloss ein Effekt
//    offen, laeuft er ohne Auswahlmenue durch; stehen beide offen,
//    kommt das Optionsmenue.
//  • Die Rueckholung greift genau die Kontrolle ab, die
//    `actionTransferCreature` gesetzt hat (Dark Gear, Diplomacy,
//    Hunting ab Stufe 2): der Kadaver-Eigentuemer `originalOwner`
//    bleibt bei einem solchen Zug eingefroren, waehrend `controller`
//    und `owner` zur Gegenseite kippen. Genau dieses Paar — bei mir
//    daheim, drueben in der Spalte — ist das Merkmal.
//    Ein VORUEBERGEHEND gestohlenes Exemplar (Deepsea Succubus,
//    `inst.stolenBy`) steht physisch ohnehin noch bei mir und laeuft
//    am Zugbeginn von selbst zurueck — es ist hier nicht gemeint.
//  • Zurueck geht es ueber denselben Weg, der sie geholt hat:
//    `actionTransferCreature` bringt Flug, Zonenbuchhaltung,
//    Kontrollwechsel und die Pruefung auf „Defending the Gate\" mit.
//    Ist bei mir keine Zone mehr frei, bleibt der Rest drueben.
//  • „openly add\" — die aufgenommenen Karten laufen durch
//    `revealSearchedCards`, der Gegner sieht also jede einzelne.
//  • Mehrere Kopien derselben Kreatur sind ausdruecklich erlaubt
//    (der Text sagt nicht „with different names\"), deshalb wird
//    EINZELN gepickt statt ueber eine Mehrfachgalerie, die je Name
//    nur einen Eintrag fuehrt.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { waehlePfad, ablageAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Liberation';
const MAX_PICKS = 3;

/** Kreaturen-Namen in einem Stapel, in Reihenfolge, mit Duplikaten. */
function kreaturenIn(engine, liste) {
  const cardDB = engine._getCardDB();
  return (liste || []).filter(n => {
    const cd = cardDB[n];
    return cd && hasCardType(cd, 'Creature');
  });
}

/**
 * Alle Kreaturen, die der Gegner DAUERHAFT von mir kontrolliert.
 * Merkmal: physisch in seiner Spalte, `originalOwner` aber bei mir.
 */
function zurueckholbare(engine, pi) {
  const oppIdx = engine.opponentOf(pi);
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== oppIdx) continue;
    if ((inst.originalOwner ?? inst.owner) !== pi) continue;
    if (inst.faceDown || !hasCardType(engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name], 'Creature')) continue;   // nur Creatures — keine Ausrüstung, keine Flüche
    // Kardinalbestien & Co. lassen sich von nichts anfassen — sie
    // wuerden in `actionTransferCreature` ohnehin abprallen, sollen
    // die Option aber auch nicht kuenstlich am Leben halten.
    if (engine.isOmniImmune(inst, pi)) continue;   // W17b: Golden Wings quellenbewusst
    out.push(inst);
  }
  return out;
}

/** ALLE freien Support Zones der Helden, die `pi` führt (`owner` = Brettseite; abgegebene nicht), und seiner Spalten ohne Helden (place: Heldenzustand egal). */
function freieZonen(engine, pi, name = null) {
  const zonen = [];
  const orte = [
    ...(engine.gs.players[pi]?.heroes || []).map((hero, hi) => ({ seite: pi, hi, hero })).filter(({ hero }) => !hero?.name || engine.heroSideOf(pi, hero) === pi),
    ...engine.heroesControlledBy(pi).filter(h => h.physOwner !== pi && engine.kontrollRechte(h.physOwner, h.heroIdx).beschwoeren).map(h => ({ seite: h.physOwner, hi: h.heroIdx, hero: h.hero })),
  ];
  for (const { seite, hi, hero } of orte) {
    const slots = engine.gs.players[seite].supportZones[hi] || [];
    const anzahl = Math.max(3, slots.length);
    for (let si = 0; si < anzahl; si++) {
      if ((slots[si] || []).length > 0) continue;
      const label = hero?.name
        ? (hero.hp <= 0 ? `${hero.name} (KO)` : hero.name)
        : `Column ${hi + 1}`;
      zonen.push({
        owner: seite, heroIdx: hi, slotIdx: si,
        label: `${label} — ${si >= 3 ? 'Island ' + (si - 2) : 'Slot ' + (si + 1)}`,
      });
    }
  }
  // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit `name` (der zurueckgeholten
  // Kreatur) zaehlt bei Alice-Teilung des Spielers auch die Zone einer GLEICHNAMIGEN Creature — geteilte zuerst.
  if (name) return require('./_alice-shared').mitGeteilten(engine, pi, name, zonen, { nachKontrolle: true, livingHeroesOnly: false, nurBasis: true });
  return zonen;
}

/**
 * Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel: ist von mehreren Pfaden genau einer frei, wird automatisch dieser genommen, `_pfad-shared.js`):
 * Die Sperren treffen nur den jeweiligen Weg, nicht die ganze Karte.
 *  • Weg „Kreaturen auf die Hand", Quelle ABLAGE: gesperrt unter der Stab-Sperre (Staff of the Teleporter: „cannot move any cards out of your discard pile"), Knight of Kings [B],
 *    Hand-Sperre („cannot draw or add cards") und der starken Such-Sperre (Siege) — `_isSearchBlocked(…, 'discard')`; die schwache Such-Sperre (Cats) lässt die Ablage offen.
 *  • Quelle GELÖSCHT: derselbe Weg „auf die Hand", aber nicht die Ablage — die Stab-Sperre trifft sie nicht, und auch Siege nicht (Spielgestalter 23.12.2026: Karten aus dem
 *    Gelöscht-Stapel sind frei). Nur die Hand-Sperre („cannot draw or add cards") sperrt sie.
 *  • Weg „Take back": von all diesen Sperren unberührt.
 */
function ausAblageOffen(engine, pi) {
  const ps = engine.gs.players[pi];
  return kreaturenIn(engine, ps?.discardPile).length > 0
    && !ablageAusgangGesperrt(engine, pi)
    && !engine._isSearchBlocked(pi, {}, 'discard');
}

function ausGeloeschtOffen(engine, pi) {
  const ps = engine.gs.players[pi];
  return !!ps && kreaturenIn(engine, ps.deletedPile).length > 0 && !ps.handLocked;
}

function kannBergen(engine, pi) {
  return ausAblageOffen(engine, pi) || ausGeloeschtOffen(engine, pi);
}

function kannBefreien(engine, pi) {
  return zurueckholbare(engine, pi).some(i => freieZonen(engine, pi, i.name).length > 0);   // W63a: frei oder (Alice) geteilt, je Kreatur
}

// ─── Effekt 1: aus Ablage oder Deleted Pile auf die Hand ─────────

async function bergen(engine, pi, ctx) {
  const gs = engine.gs;
  const ps = gs.players[pi];

  const ausAblage = kreaturenIn(engine, ps.discardPile);
  const ausDeleted = kreaturenIn(engine, ps.deletedPile);

  // Stapel waehlen — nur fragen, wenn beide etwas hergeben UND offen sind (gesperrter Weg: nicht wählbar; genau einer frei: automatisch).
  const quellWahl = await waehlePfad(engine, pi, [
    { id: 'discard', label: `🗑️ Discard pile (${ausAblage.length})`, offen: () => ausAblageOffen(engine, pi) },
    { id: 'deleted', label: `❌ Deleted cards (${ausDeleted.length})`, offen: () => ausGeloeschtOffen(engine, pi) },
  ], { title: CARD_NAME, description: 'Take Creatures from which pile?', cancellable: true });
  if (quellWahl.abgebrochen || quellWahl.keiner) { gs._spellCancelled = true; return false; }
  const stapel = quellWahl.id;

  // Einzeln picken, damit mehrere Kopien desselben Namens moeglich sind.
  //
  // REIHENFOLGE STEHT FEST (Als Befund 4.9.): Die Galerie wurde bisher
  // bei jedem Durchgang neu aus dem Stapel gebaut, und der Stapel
  // aendert seine Reihenfolge, sobald eine Kopie herausgeloest wird —
  // die eben gewaehlte Kreatur rutschte dadurch an eine andere Stelle
  // und der naechste Klick landete auf der falschen Karte. Die
  // Anzeigereihenfolge wird deshalb EINMAL vor dem ersten Pick
  // festgelegt und danach nur noch gefiltert; die Stueckzahl je
  // Eintrag zaehlt neu.
  const reihenfolge = [...new Set(kreaturenIn(
    engine, stapel === 'deleted' ? ps.deletedPile : ps.discardPile))];

  const genommen = [];
  let ersetzt = 0;   // von Vampire on Fire gelöschte Karten: gewählt, aber nie auf der Hand
  for (let i = 0; i < MAX_PICKS; i++) {
    const quelle = stapel === 'deleted' ? ps.deletedPile : ps.discardPile;
    const uebrig = kreaturenIn(engine, quelle);
    if (uebrig.length === 0) break;

    const zaehler = {};
    for (const n of uebrig) zaehler[n] = (zaehler[n] || 0) + 1;
    const galerie = reihenfolge
      .filter(name => zaehler[name] > 0)
      .map(name => ({ name, source: stapel, count: zaehler[name] }));

    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', searchToHand: true, searchPile: stapel,   // v1121; der Gelöscht-Stapel ist von Siege nicht betroffen
      title: CARD_NAME,
      description: genommen.length + ersetzt === 0
        ? `Choose a Creature to add to your hand (up to ${MAX_PICKS}).`
        : `Choose another Creature (${genommen.length + ersetzt}/${MAX_PICKS}), or stop here.`,
      cards: galerie,
      cancellable: true,
      cancelLabel: genommen.length + ersetzt === 0 ? 'Cancel' : '✓ Done',
    });
    if (!wahl || wahl.cancelled || !wahl.cardName) break;

    const idx = quelle.indexOf(wahl.cardName);
    if (idx < 0) break;

    if (stapel === 'discard') {
      const out = {};
      const ok = await engine.addCardFromDiscardToHand(pi, wahl.cardName, pi, { source: CARD_NAME, out });
      if (out.geloescht) { ersetzt++; continue; }   // Vampire on Fire: gewählt und gelöscht, die übrigen Karten folgen
      if (!ok) break;                       // Discard-Sperre (Eye of Ren)
    } else {
      if (!(await engine.takeFromPile(ps, 'deleted', idx, { source: CARD_NAME }))) break;   // v820: Stapel-Schicht
      await engine.handZugangFenster(ps, wahl.cardName, { von: 'geloescht', source: CARD_NAME });
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: wahl.cardName,
        from: 'deleted', to: 'hand',
        toHandIdx: ps.hand.length - 1, finalHandSize: ps.hand.length,
      });
      engine.sync();
      await engine._delay(320);
    }
    genommen.push(wahl.cardName);
  }

  if (genommen.length === 0 && ersetzt === 0) { gs._spellCancelled = true; return false; }

  // „openly\" — jede aufgenommene Karte wird dem Gegner gezeigt.
  if (genommen.length > 0) await engine.revealSearchedCards(pi, genommen, CARD_NAME);

  // „Delete this card.\" Die Standard-Ablage in server.js wird ueber
  // `_spellPlacedOnBoard` abgeklemmt (Bauform aus forbidden-zone.js),
  // das Untracking uebernimmt die Karte deshalb selbst.
  gs._spellPlacedOnBoard = true;
  engine.legeInStapel(engine.handKartenBesitzerPs(ps, CARD_NAME), 'deleted', CARD_NAME);   // W64c: Loeschstapel des permanenten Besitzers (gestohlene Handkarte)
  if (ctx?.card?.id) engine._untrackCard(ctx.card.id);
  engine.sync();
  return true;
}

// ─── Effekt 2: eigene Kreaturen zurueckholen ─────────────────────

async function befreien(engine, pi) {
  const gs = engine.gs;
  // Prallt der Zug an einer Kreatur ab (Defending the Gate, Omni-Immunitaet), bleibt nur SIE drueben — die uebrigen kommen trotzdem zurueck.
  const versucht = new Set();

  for (;;) {
    // W63a: die naechste Kreatur MIT Platz (frei oder — Alice-Teilung — geteilt)
    const offen = zurueckholbare(engine, pi).filter(i => !versucht.has(i.id) && freieZonen(engine, pi, i.name).length > 0);
    if (offen.length === 0) break;          // kein Platz mehr — Rest bleibt drueben
    const inst = offen[0];
    const zonen = freieZonen(engine, pi, inst.name);

    const ziel = zonen.length === 1 ? zonen[0]
      : (await engine.promptGeneric(pi, {
          type: 'zonePick', zones: zonen, title: CARD_NAME,
          description: `Bring ${inst.name} back into which Support Zone?`,
          previewCardName: inst.name, cancellable: false,
        })) || zonen[0];

    const res = await engine.actionTransferCreature(inst, ziel.owner ?? pi, ziel.heroIdx, ziel.slotIdx, {
      sourceName: CARD_NAME, controller: pi,
    });
    if (res?.success === false) versucht.add(inst.id);
  }

  gs._spellCancelled = false;
  engine.sync();
  return true;
}

module.exports = {
  // ★ v1070 (Als Ruling 14.9.) hatte die Karte unter der starken Such-Sperre ganz gesperrt (`blockedBySearchLockDiscard`), weil die Suche in der Ablage damals der GANZE Ertrag war.
  // Spielgestalter-Entscheidung 18.11.2026: die Karte hat zwei Wege (Kreaturen aufnehmen / „Take back"); die Sperren (Stab-Sperre, Hand-Sperre, starke Such-Sperre, Knight of
  // Kings [B]) schliessen nur den Aufnahme-Weg (Ablage), „Take back" bleibt frei — gesperrt ist die Karte erst, wenn KEIN Weg offen ist (`spellPlayCondition`).
  activeIn: ['hand'],
  // Holt Ziele auf die eigene Seite zurueck — dieselbe Marke, die
  // Boris & Co. lesen.
  takesControlOfTargets: true,
  // Dokumentiert die Selbstloeschung des ersten Effekts; die
  // eigentliche Weiche steht in `bergen()`, weil der zweite Effekt
  // ganz normal auf den Ablagestapel geht.
  deleteOnUse: false,

  cpuMeta: {
    // Reine Kartenwirtschaft bzw. Rueckholung — kein Schaden, kein Status.
    castTriggersDraw: true,
  },

  /** Spielbar, sobald einer der beiden Effekte etwas bewirken kann. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return kannBergen(engine, pi) || kannBefreien(engine, pi);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const bergbar = kannBergen(engine, pi);
      const befreibar = kannBefreien(engine, pi);
      if (!bergbar && !befreibar) { gs._spellCancelled = true; return; }

      // Nur bei echter Wahl ein Menue (genau ein offener Weg: automatisch).
      const anzahl = zurueckholbare(engine, pi).length;
      const wahl = await waehlePfad(engine, pi, [
        { id: 'recover', label: '🗃️ Add up to 3 Creatures from a pile to your hand', offen: bergbar },
        { id: 'free', label: `⛓️‍💥 Take back ${anzahl} Creature${anzahl === 1 ? '' : 's'} of yours`, offen: befreibar },
      ], { title: CARD_NAME, description: 'Choose one of the following effects.', cancellable: true });
      if (wahl.abgebrochen || wahl.keiner) { gs._spellCancelled = true; return; }
      const modus = wahl.id;

      if (modus === 'free') await befreien(engine, pi);
      else await bergen(engine, pi, ctx);
    },
  },
};
