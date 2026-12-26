// ═══════════════════════════════════════════
//  CARD EFFECT: "Dante, the Wanderer of Hell"
//  Hero — 400 HP, 80 ATK (Destruction Magic + Luck) — Archetyp Hell Circles
//
//  „You may once per turn delete a level 3 or lower Spell from your hand, and if you do, draw cards
//   equal to its level, then delete the same number of cards -1 from your hand afterwards, OR delete
//   any Areas you currently control and then bring one of your deleted level 3 or lower Areas
//   directly into play."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Aktiver Held-Effekt, einmal pro Zug (Held-Effekt-Sperre der Engine); zwei Wege, einer pro Aktivierung.
//    VORBEDINGUNG NUR FUER DEN AREA-WEG (Entscheidung Al): schon mindestens eine eigene geloeschte Area (Level ≤ 3) —
//    die Areas, die der Effekt selbst loescht, zaehlen NICHT mit. Der Spell-Weg braucht sie NICHT; Dante ist aktivierbar,
//    wenn ein loeschbarer Spell in der Hand liegt ODER eine solche geloeschte Area existiert.
//    Mit loeschbarem Spell in der Hand geht es DIREKT in den Handwahl-Modus (`forceDiscardCancellable`, gueltige
//    Spells leuchten, Escape = Abbruch ohne Verbrauch); gibt es eine geloeschte Area (Area-Weg moeglich), bietet derselbe Modus einen Knopf
//    „Delete Areas instead". Ohne loeschbaren Spell nur Weg 2 (mit kurzer Bestaetigung, abbrechbar).
//  • Weg 1: Spell (Kartentyp Spell, KEINE Attack) mit WIRKSAMEM Level ≤ 3 aus der eigenen Hand waehlen und
//    LOESCHEN (Loesch-Rettung moeglich; wird er gerettet, ist „if you do" nicht erfuellt). Dann so viele Karten
//    ziehen wie sein Level, danach (Level − 1) Karten aus der Hand loeschen (frei waehlbar; bei Level 0/1
//    entfaellt das Loeschen). Das Loeschen ist ein Selbst-Abwurf (kein Gegner-Effekt).
//  • Weg 2: alle eigenen Areas loeschen (Schutzfenster wie bei jedem fremden Loeschen), danach eine eigene
//    GELOESCHTE Area (Level ≤ 3, dieselbe Regel wie bei den Area-Tutoren, `isTutorableArea`), die schon VOR dem Loeschen im Stapel lag, waehlen (NICHT eine gerade
//    von Dante geloeschte) — und DIREKT ins Spiel bringen: ihr `onPlay` laeuft, aber sie wird nicht gewirkt (kein
//    Wirker, keine Kosten, keine Zusatzaktion) und zaehlt nicht als „played a deleted Area" der Circles. Gibt es
//    keine, bleibt es beim Loeschen. Die Karte kommt aus dem Geloescht-Stapel (still, ohne neue Meldung).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { isTutorableArea } = require('./_area-shared');
const { ausGeloeschtEntnehmen } = require('./_hell-circles-shared');
const { ziehenGesperrt, waehlePfad } = require('./_pfad-shared');

const CARD_NAME = 'Dante, the Wanderer of Hell';
const MAX_LEVEL = 3;

function spellsInHand(engine, pi) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const out = [];
  // Stufen-Regel (16.12.2026): „level 3 or lower" = die AKTUELLE Stufe JEDER Handkopie (Ethan −1, Mana Absorbing Crystal +1, Handrabatte wie Divine Gift of Magic, Castle of the Light Brigade) —
  // `handIdx` statt `pileSide: 'hand'` (das schaltete Ethan und die Kopien-Rabatte ab). Je Kopie ein Eintrag; die Stufe gilt auch fuers Ziehen.
  (ps?.hand || []).forEach((name, idx) => {
    const cd = db[name];
    if (!cd || !hasCardType(cd, 'Spell') || hasCardType(cd, 'Attack')) return;
    const level = engine.aktuelleStufe(cd, pi, { handIdx: idx });
    if (level == null || level > MAX_LEVEL) return;
    // Spielgestalter-Entscheidung 18.11.2026 (allgemeine Regel, `_pfad-shared.js`): Weg 1 lebt vom Ziehen („draw cards equal to its level, then delete that many -1") — fällt das Ziehen ganz aus
    // (Hand-/Zieh-Sperre, z. B. Staff of the Teleporter; Tuscan Artist bei genau 2/3), ist der Weg zu: sonst würden Spell und Handkarten ohne Gegenwert gelöscht. Bleibt nur Weg 2 (Areas),
    // wird er genommen (nur mit der kurzen Bestätigung); sind beide zu, ist Dante nicht aktivierbar.
    if (level >= 1 && ziehenGesperrt(engine, pi, level)) return;
    out.push({ name, level, idx });
  });
  return out;
}

function geloeschteAreas(engine, pi) {
  // Als Ruling (Al 27.10.): Reality Crack („You cannot play another Area for the rest of the turn") sperrt auch „bring directly into play" — Weg 2 entfaellt dann ganz (kein Loeschen der Areas, keine Wahl).
  if (engine.areaSpielGesperrt(pi, { direkt: true })) return [];
  if (engine.spielerIstVonAreasAusgenommen(pi)) return [];   // W82 (Shipwrecked): keine Area ins Spiel bringen — der Area-Weg entfaellt
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  return [...new Set((ps?.deletedPile || []).filter(n => isTutorableArea(db[n], engine, pi, { pileSide: 'deleted' }) && engine.areaPlatzNachAbraeumen(pi, n)))];   // Als Fix (Al 27.10.): nur Areas, fuer die nach dem Abraeumen Platz ist (Gigalopolis bleibt liegen)
}

/** Eine Handkarte gezielt loeschen (Loesch-Rettung, Flug). true = wirklich geloescht. */
async function handkarteLoeschen(engine, pi, name, kopie = null) {
  const ps = engine.gs.players[pi];
  const idx = (kopie != null && ps.hand[kopie] === name) ? kopie : ps.hand.indexOf(name);   // die gewaehlte Kopie (ihre Stufe zaehlt)
  if (idx < 0) return false;
  const inst = engine._findHandInstanceAt(pi, idx) || engine.findCards({ owner: pi, zone: 'hand', name })[0] || null;   // genau diese Kopie
  engine.takeFromPileSync(pi, 'hand', idx, { source: CARD_NAME });   // Stapel-Schicht (kein direktes Splicen)
  const gerettet = await engine._tryBeforeDelete(name, pi, { fromZone: 'hand', fromInstance: inst, source: CARD_NAME });
  if (gerettet) { engine.log('delete_rescued', { player: ps.username, card: name, source: CARD_NAME }); engine.sync(); return false; }
  engine._pileFlight(pi, name, 'hand', 'deleted', { fromHandIdx: idx });
  const dPs = engine.handKartenBesitzerPs(pi, name);   // W3/W5a: Gelöscht-Stapel des permanenten Besitzers
  engine.legeInStapel(dPs, 'deleted', name, { still: true });
  if (inst) engine._untrackCard(inst.id);
  engine.log('forced_delete', { player: ps.username, card: name, source: CARD_NAME });
  engine.sync();
  return true;
}

/** Spell loeschen, ziehen, Level−1 Karten loeschen. `k` = {name, level}. */
async function weg1(engine, pi, k) {
  const ps = engine.gs.players[pi];
  if (!(await handkarteLoeschen(engine, pi, k.name, k.idx))) return true;       // gerettet: Aktivierung verbraucht, kein Ziehen
  const n = Math.max(0, k.level);   // stufe-ok: k.level ist schon die wirksame Stufe (effectiveCardLevel in der Kandidatenliste)
  if (n > 0) await engine.actionDrawCards(pi, n, { source: CARD_NAME });
  const loeschen = Math.min(Math.max(0, n - 1), (ps.hand || []).length);
  if (loeschen > 0) {
    await engine.actionPromptForceDiscard(pi, loeschen, {
      deleteMode: true, selfInflicted: true, source: CARD_NAME, skipSourceGlow: true, title: CARD_NAME,
    });
  }
  engine.log('dante_spell', { player: ps.username, spell: k.name, level: n });
  engine.sync();
  return true;
}

async function weg2(engine, pi) {
  const ps = engine.gs.players[pi];
  // Wahl NUR unter den Areas, die schon VOR dem Loeschen im Geloescht-Stapel lagen — frisch von Dante geloeschte
  // stehen nicht zur Wahl (Kartentext: „delete any Areas you currently control and THEN bring one of your
  // deleted Areas" — gemeint sind die bereits geloeschten).
  const vorher = geloeschteAreas(engine, pi);
  const areas = engine.getAreas(pi).slice();
  for (const inst of areas) await engine.deleteArea(inst, CARD_NAME, { _skipLimitEnforce: true });
  const kandidaten = vorher.filter(n => (ps.deletedPile || []).includes(n) && engine.canPlaceAnotherArea(pi, n));   // Als Fix (Al 27.10.): nach dem Loeschen bleibt eine unentfernbare Area (Gigalopolis) liegen — dort ist kein Platz
  let gebracht = null;
  if (kandidaten.length > 0) {
    const db = engine._getCardDB();
    let wahl = kandidaten[0];
    if (kandidaten.length > 1) {
      const a = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: kandidaten.map(name => ({ name, source: 'deleted', level: db[name] ? engine.aktuelleStufe(db[name], pi, { pileSide: 'deleted' }) : 0 })),   // Stufen-Regel: Areas sind Spells — aktuelle Stufe im Löschstapel (Anzeige)
        title: CARD_NAME,
        description: 'Choose one of your deleted level 3 or lower Areas to bring directly into play.',
        confirmLabel: '🔥 Bring it into play!',
        confirmClass: 'btn-danger',
        cancellable: false,
      });
      if (a?.cardName && kandidaten.includes(a.cardName)) wahl = a.cardName;
    }
    if (await ausGeloeschtEntnehmen(engine, pi, wahl, CARD_NAME)) {
      const inst = engine._trackCard(wahl, pi, 'hand', -1, -1);
      engine._areaFromPile = 'deleted';                  // die Area fliegt vom Geloescht-Stapel ins Feld
      try {
        await engine.areaInsSpielBringen(pi, inst);
      } finally { delete engine._areaFromPile; }
      gebracht = wahl;
    }
  }
  engine.log('dante_area', { player: ps.username, deleted: areas.length, broughtIn: gebracht });
  engine.sync();
  return true;
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const feld = ctx.cardHeroOwner ?? pi;
    const hero = engine.gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    // Weg 1 (Spell): ein loeschbarer Spell in der Hand genuegt. Weg 2 (Areas): nur, wenn SCHON mindestens eine eigene
    // Area (Level ≤ 3) im Geloescht-Stapel liegt — die Areas, die der Effekt selbst loescht, zaehlen nicht mit.
    return spellsInHand(engine, pi).length > 0 || geloeschteAreas(engine, pi).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const spells = spellsInHand(engine, pi);
    let area = geloeschteAreas(engine, pi).length > 0;     // Vorbedingung NUR des Area-Wegs (siehe canActivateHeroEffect)
    if (!area && spells.length === 0) return false;

    // „delete a Spell …, OR delete any Areas …": steht Gerrymander beim Gegner, bestimmt es den Weg (wie Entscheidung 172); die Karten wählt Dantes Spieler.
    if (area && spells.length > 0 && engine._findActiveGerrymander(engine.opponentOf(pi))) {
      const w = await waehlePfad(engine, pi, [
        { id: 'spell', label: '📜 Delete a Spell and draw' },
        { id: 'area', label: '🔥 Delete Areas and bring one back' },
      ], { title: CARD_NAME, description: 'Choose one:', cancellable: true, gerrymanderEligible: true });
      if (w.abgebrochen) return false;
      if (w.id === 'area') {
        await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: pi });
        return await weg2(engine, pi);
      }
      area = false;
    }

    // Weg 2 allein (keine loeschbare Handkarte): kurze Bestaetigung, dann die Areas.
    if (spells.length === 0) {
      const ja = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
        message: 'Delete all Areas you control and bring one of your deleted Areas into play?',
        confirmLabel: '🔥 Do it!', cancelLabel: 'Cancel', cancellable: true,
      });
      if (!engine._confirmSaidYes(ja)) return false;
      await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: pi });
      return await weg2(engine, pi);
    }

    // Direkt in den Handwahl-Modus: gueltige Spells leuchten, alles andere ist ausgegraut. Escape/Cancel bricht
    // ab (Effekt NICHT verbraucht); mit Areas gibt es zusaetzlich den Knopf fuer den zweiten Weg.
    const namen = new Set(spells.map(s => s.name));
    const erlaubt = spells.map(s => s.idx);   // nur die Kopien, deren aktuelle Stufe ≤ 3 ist
    const antwort = await engine.promptGeneric(pi, {
      type: 'forceDiscardCancellable',
      title: CARD_NAME,
      description: 'Delete a level 3 or lower Spell from your hand, draw cards equal to its level, then delete that many cards -1.',
      instruction: area ? 'Click a highlighted Spell to delete it, or choose the Area option.' : 'Click a highlighted Spell to delete it.',
      cancelLabel: 'Cancel (Esc)',
      ...(area ? { altLabel: '🔥 Delete Areas instead' } : {}),
      eligibleIndices: erlaubt,
      eligibleCards: [...namen],
      cancellable: true,
    });
    if (!antwort || antwort.cancelled) return false;
    if (antwort.alt) {
      if (!area) return false;
      await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: pi });
      return await weg2(engine, pi);
    }
    const k = spells.find(s => s.name === antwort.cardName && Number.isInteger(antwort.handIndex) && s.idx === antwort.handIndex)
      || spells.find(s => s.name === antwort.cardName);
    if (!k) return false;
    await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: pi });
    return await weg1(engine, pi, k);
  },
};
