'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Unlikely Encounter"
//  Attack (Normal, Fighting Lv1, inherent additional Action)
//
//  „Choose a Hero or Ascended Hero from your deck whose name is different from all Heroes you control, reveal it and add it to your hand. You cannot Ascend Heroes for the rest of the
//   turn afterwards. This counts as an additional Action."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Subtyp seit 4.12.2026 NORMAL (vorher Reaction): „This counts as an additional Action" = `inherentAction: true` (wie Deadly Poison/Mine! Mine! Mine!).
//  • Eine Attack, die nie Schaden anrichtet: `dealsNoAttackDamage: true` (Schadens-Pfeile/Magic Topaz sind an ihr nicht ankettbar).
//  • SUCHE nach dem Such-Template (Bauform ①, `blockedBySearchLock`): unter Hand-/Such-Sperre oder ohne Kandidat ist die Karte nicht spielbar. Pflichtwahl per Kartengalerie über die
//    eindeutigen Namen im Hauptdeck (abbrechbar → die Karte bleibt auf der Hand); die Karte geht über `actionAddCardFromDeckToHand` (Such-Fenster, Control Monitors/Atta/Krates greifen),
//    aufgedeckt (`reveal: true`), ohne Mischen (der Text verlangt keines).
//  • KANDIDATEN: Karten vom Typ „Hero" oder „Ascended Hero" im Deck, deren Name von JEDEM Helden abweicht, den der Spieler KONTROLLIERT (Kontrolle, nicht Brettseite:
//    `kontrolleurVonHeld` — ein übernommener Gegnerheld zählt, ein verlorener eigener nicht).
//  • „You cannot Ascend Heroes for the rest of the turn afterwards": NACH dem Hinzufügen setzt die Karte `engine.sperreAufstieg(pi)` (Feld `_aufstiegGesperrtZug` = aktueller Zug). Die
//    Engine sperrt dann `performAscension` und `_aufstiegMoeglich` (Server und Spielerabfragen), der Client blendet die Aufstiegs-Hinweise aus (`gameState.aufstiegGesperrt`).
//    Helden-FORMEN (`plainHeroForm`, z. B. Tri Ad) sind keine Aufstiege und bleiben erlaubt. Scheitert das Hinzufügen (Sperre/Umleitung), gibt es auch keine Aufstiegssperre.
//  • CPU: spielt die Karte nicht von selbst (`cpuSkipProactive`); die Galerie-Wahl läuft über den Standardweg der CPU (`pickBestGalleryCard`), `cpuMeta.galleryValue` gibt Aufgestiegenen Helden einen kleinen Zuschlag.
// ═══════════════════════════════════════════

const CARD_NAME = 'Unlikely Encounter';
const HELD_TYPEN = new Set(['Hero', 'Ascended Hero']);

/** Namen aller Helden, die `pi` gerade kontrolliert (beide Brettseiten). */
function kontrollierteHeldenNamen(engine, pi) {
  const namen = new Set();
  for (const seite of [0, 1]) {
    const heroes = engine.gs.players[seite]?.heroes || [];
    heroes.forEach((h, hi) => {
      if (!h?.name) return;
      let kontrolleur = seite;
      try { kontrolleur = engine.kontrolleurVonHeld(seite, hi); } catch { kontrolleur = seite; }
      if (kontrolleur === pi) namen.add(h.name);
    });
  }
  return namen;
}

/** Eindeutige Helden-/Aufgestiegene-Helden-Namen im Hauptdeck, die keinem kontrollierten Helden gleichen. */
function kandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const eigene = kontrollierteHeldenNamen(engine, pi);
  const gesehen = new Set();
  const out = [];
  for (const name of (ps?.mainDeck || [])) {
    if (gesehen.has(name)) continue;
    const cd = db[name];
    if (!cd || !HELD_TYPEN.has(cd.cardType) || eigene.has(name)) continue;
    gesehen.add(name);
    out.push({ name, source: 'deck' });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));   // nie in Deckreihenfolge zeigen (nach einem Abbruch wird nicht gemischt)
}

function sucheGesperrt(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return true;
  if (ps.handLocked) return true;
  try { if (engine.handZugangGesperrt?.(pi)) return true; } catch { /* ignore */ }
  try { if (engine._isSearchBlocked(pi, {}, 'deck')) return true; } catch { /* ignore */ }
  try { if (!engine.pileOutAllowed(pi, 'deck', {})) return true; } catch { /* ignore */ }
  return false;
}

module.exports = {
  inherentAction: true,          // „This counts as an additional Action."
  dealsNoAttackDamage: true,     // richtet nie Schaden an
  blockedBySearchLock: true,     // Such-Template ①: Schritt 1 ist die Suche
  blockedByHandLock: true,       // „add it to your hand"
  cpuSkipProactive: true,
  cpuMeta: {
    galleryValue(engine, pi, eintrag) {
      const cd = engine._getCardDB()[eintrag?.name];
      return cd?.cardType === 'Ascended Hero' ? 5 : 0;
    },
  },

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    if (sucheGesperrt(engine, pi)) return false;
    return kandidaten(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      if (sucheGesperrt(engine, pi)) {
        engine.log('search_offer_skipped', { player: ps.username, card: CARD_NAME });
        gs._spellCancelled = true;
        return;
      }
      const auswahl = kandidaten(engine, pi);
      if (auswahl.length === 0) { gs._spellCancelled = true; return; }

      const picked = await ctx.promptCardGallery(auswahl, {
        searchToHand: true, searchPile: 'deck',
        title: CARD_NAME,
        description: 'Choose a Hero or Ascended Hero from your deck whose name differs from all Heroes you control. It is revealed and added to your hand. You cannot Ascend Heroes for the rest of the turn.',
        cancellable: true,
      });
      const name = picked?.cardName;
      if (!name || !auswahl.some(e => e.name === name) || !(ps.mainDeck || []).includes(name)) { gs._spellCancelled = true; return; }

      const ok = await engine.actionAddCardFromDeckToHand(pi, name, { source: CARD_NAME, reveal: true });
      if (ok !== true) return;   // gesperrt/umgeleitet: die Karte ist gewirkt, aber ohne Aufstiegssperre

      engine.sperreAufstieg(pi);
      engine.log('unlikely_encounter', { player: ps.username, card: name, text: `searched ${name}; Ascending is locked for the rest of the turn` });
      engine.sync();
    },
  },
};
