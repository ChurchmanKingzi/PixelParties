'use strict';
// ═══════════════════════════════════════════
//  GETEILT: HELDEN MIT POTION-DECK-KLAUSEL — LAUFZEIT-HAELFTE
//
//  „When this is one of your starting Heroes, your Potion Deck must
//   consist of exactly 15 … You can only activate this effect if this was
//   one of your starting Heroes. If this is one of your starting Heroes,
//   you can never draw cards from your Potion Deck."
//  (Chaos-Diamond, Pinta — und jeder kuenftige Held mit diesem Gerüst.)
//
//  Die DECKBAU-Haelfte („must consist of …") steht NICHT hier, sondern in
//  `public/potion-deck-clauses.js` — eine Tabelle, die Client und Server
//  lesen. Hier steht, was im Spiel selbst gilt:
//
//   • „STARTING HERO": alle Helden, die beim Spielstart auf dem Brett
//     stehen, sind Starthelden. `onGameStart` stempelt sie mit dem Platz
//     des Besitzers (`hero._startingHeroOf`). Ein spaeter ins Spiel
//     gekommener Held (Wiederbelebung, Gabby-artige Wege) traegt den
//     Stempel nicht: kein Effekt, KEINE Zieh-Sperre. Der Stempel nennt den
//     BESITZER, damit ein uebernommener Held („one of YOUR starting
//     Heroes") dem Uebernehmer nicht gehoert.
//     W12 (Al, Q109): eine nur GELIEHENE Gestalt (Shapeshifter) sperrt nur, solange
//     sie steht; faellt sie ab, faellt auch die Sperre — ausser ein permanenter
//     Chaos-Diamond/Pinta steht noch auf der Seite (Quellenzaehlung, s. unten).
//   • „you can never draw cards from your Potion Deck": dieselbe Stelle
//     setzt `ps.potionDrawBanned`, das `engine.actionDrawFromPotionDeck`
//     liest. Die Sperre haengt am SPIELER, nicht am Helden — sie bleibt,
//     wenn der Held faellt (der Text sagt „never").
//
//   • „You can only activate this effect if this was one of your starting
//     Heroes": `darfAktivieren`. Eigener Held: nur als eigener Starthero.
//     ÜBERNOMMENER Held (Charme, Controlled Attack, …; Als Ruling 10.10.): nur,
//     wenn das Potion Deck des Spielers ZUFÄLLIG auf diesen Helden zugeschnitten
//     ist — sprich, wenn der Spieler selbst mit einem Helden derselben Klausel
//     gestartet ist (eigener Chaos-Diamond, dann den gegnerischen übernommen).
//     „Zugeschnitten" prüft die Klausel-Tabelle (`public/potion-deck-clauses.js`:
//     Kartenart, verschiedene Namen, Level-Grenze, ohne die Kartenzahl — das
//     Potion Deck schrumpft im Spiel).
//
//  Benutzung im Heldenskript:
//    const { starthelden } = require('./_potion-deck-hero-shared');
//    hooks: { onGameStart: starthelden.onGameStart }
//    canActivateHeroEffect: if (!starthelden.darfAktivieren(engine, hero, pi, feld, CARD_NAME)) return false;
// ═══════════════════════════════════════════

const PotionDeckClauses = require('../../public/potion-deck-clauses.js');

const STARTHELD_VON = '_startingHeroOf';

/**
 * ★ W12 (Al, Q109/H01-heroes-07): „Nein, nach einer temporären Verwandlung in Pinta/Chaos-Diamond wird die Ziehsperre wieder aufgehoben,
 * sofern es nicht noch einen permanenten Chaos-Diamond/Pinta gibt." — die Sperre `ps.potionDrawBanned` ist jetzt aus QUELLEN abgeleitet:
 *   • `ps._potionBanPerm` — ein echter Starthero (Spielstart) ist im Spiel; bleibt für immer („never", auch bei Tod/Frost/Betäubung/Negation, Welle 8);
 *   • `ps._potionBanTemp[<Held>]` — eine GELIEHENE Gestalt (Shapeshifter, Throne Robber, Initiation Ritual … ueber `onIdentityGained`/`gainedEffect`);
 *     faellt weg, wenn die Gestalt abfaellt (`onIdentityLost`).
 * Gesperrt ist, wer mindestens eine Quelle hat. `ps.potionDrawBanned` bleibt der abgeleitete Wert, den alle Leser (Engine, Potion Juggler) lesen.
 */
function sperreNeuBerechnen(ps) {
  if (!ps) return;
  ps.potionDrawBanned = !!ps._potionBanPerm || Object.keys(ps._potionBanTemp || {}).length > 0;
}

/** `onGameStart`-Hook: Held als Starthelden seines Besitzers stempeln, Potion-Deck-Ziehen sperren. */
function onGameStart(ctx) {
  const engine = ctx._engine;
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  const hero = ctx.attachedHero ?? engine?.gs?.players?.[feld]?.heroes?.[ctx.cardHeroIdx];
  if (!hero) return;
  const ps = engine.gs.players[ctx.cardOwner];
  if (ctx.gainedEffect) {
    // GELIEHENE Gestalt (Shapeshifter & Co.): vorübergehende Quelle, haengt am Helden und faellt mit der Gestalt ab (`onIdentityLost`).
    if (hero[STARTHELD_VON] == null) hero._startingStampTemp = true;   // Stempel nur fuer die Dauer der Gestalt
    hero[STARTHELD_VON] = ctx.cardOwner;
    if (!ps) return;
    // Alt-Zustand (Sperre ohne Quelle, z. B. aufgesetzter Puzzle-Stand): als permanent behandeln, nicht als Leihgabe verlieren.
    if (ps.potionDrawBanned && !ps._potionBanPerm && Object.keys(ps._potionBanTemp || {}).length === 0) ps._potionBanPerm = true;
    if (!ps._potionBanTemp) ps._potionBanTemp = {};
    ps._potionBanTemp[`${feld}:${ctx.cardHeroIdx}`] = true;
    hero._potionBanOwner = ctx.cardOwner;
    sperreNeuBerechnen(ps);
    return;
  }
  hero[STARTHELD_VON] = ctx.cardOwner;
  if (ps) { ps._potionBanPerm = true; sperreNeuBerechnen(ps); }
}

/**
 * `onIdentityLost`-Hook: die geliehene Chaos-Diamond-/Pinta-Gestalt faellt ab → ihre Sperr-Quelle (und der geliehene Starthelden-Stempel) gehen weg.
 * Ein permanenter Chaos-Diamond/Pinta (`_potionBanPerm`) haelt die Sperre weiter.
 */
function onIdentityLost(ctx) {
  const engine = ctx._engine;
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  const hero = ctx.attachedHero ?? engine?.gs?.players?.[feld]?.heroes?.[ctx.cardHeroIdx];
  const pi = hero?._potionBanOwner ?? ctx.cardOwner;
  const ps = engine?.gs?.players?.[pi];
  if (ps?._potionBanTemp) {
    delete ps._potionBanTemp[`${feld}:${ctx.cardHeroIdx}`];
    if (Object.keys(ps._potionBanTemp).length === 0) delete ps._potionBanTemp;
    sperreNeuBerechnen(ps);
  }
  if (hero) {
    delete hero._potionBanOwner;
    if (hero._startingStampTemp) { delete hero[STARTHELD_VON]; delete hero._startingStampTemp; }
  }
}

/**
 * Wer handelt mit diesem Helden? Ein per Charme/Controlled Attack übernommener Held handelt für seinen
 * Übernehmer. `ctx.cardOwner` kennt den Charme schon, die Controlled-Attack-Marke (`controlledBy`) nicht
 * — daher hier ergänzt. `vorgabe` = `ctx.cardOwner`.
 */
function kontrolleur(hero, vorgabe) {
  return hero?.charmedBy ?? hero?.controlledBy ?? vorgabe;
}

/**
 * Entscheidung 270 (Spielgestalter 26.12.2026): das Potion Deck von `ps` gehört der Klausel eines Starthelden (Pinta, Chaos-Diamond) → zurückgemischte Potions (Nicolas, Secret Spices im Main Deck)
 * gehen ins MAIN Deck, ihr Ersatz kommt von dort. Eine nur geliehene Gestalt (`_potionBanTemp`) zählt nicht: dann liegen im Potion Deck weiter die eigenen Potions.
 * Der Mulligan läuft VOR `onGameStart` (kein Stempel): dann entscheiden die Heroes auf dem Brett.
 */
function potionDeckIstBesonders(gs, ps) {
  if (!ps) return false;
  if (ps._potionBanPerm) return true;
  return !!gs?.mulliganPending && (ps.heroes || []).some(h => h?.name && PotionDeckClauses.clauseOfHero(h.name));
}

/** War dieser Held ein Starthelden von Spieler `pi`? */
function istStartheldVon(hero, pi) {
  return !!hero && hero[STARTHELD_VON] === pi;
}

/** Die obersten `n` Karten des Potion Decks von `pi` (oberste zuerst, ohne sie zu entnehmen). */
function obersteKarten(engine, pi, n = 1) {
  return (engine.gs.players[pi]?.potionDeck || []).slice(0, n);
}

/**
 * Ist das Potion Deck von `pi` auf die Klausel dieses Helden zugeschnitten? Nicht leer, und jede Karte
 * darin erfüllt die Klausel (Kartenart, verschiedene Namen, Level-Grenze; die Kartenzahl bleibt außen vor).
 */
function potionDeckZugeschnitten(engine, pi, heroName) {
  const klausel = PotionDeckClauses.clauseOfHero(heroName);
  const deck = engine.gs.players[pi]?.potionDeck || [];
  if (!klausel || deck.length === 0) return false;
  const db = engine._getCardDB();
  return PotionDeckClauses.poolOk([klausel], deck, (n) => db[n]);
}

/**
 * „You can only activate this effect if this was one of your starting Heroes" — mit der Ausnahme für
 * ÜBERNOMMENE Helden (siehe Kopf).
 * @param {object} hero      der Held (auf der Brettseite `feld`)
 * @param {number} pi        wer den Effekt nutzen will (Kontrolleur)
 * @param {number} feld      Brettseite des Helden
 * @param {string} heroName  Kartenname (Schlüssel der Klausel-Tabelle)
 */
function darfAktivieren(engine, hero, pi, feld, heroName) {
  if (!hero) return false;
  if (istStartheldVon(hero, pi)) return true;
  // Übernommen = steht auf der Seite eines anderen oder war der Starthero eines anderen. Ein eigener Held, der
  // später ins Spiel kam (kein Stempel), bleibt gesperrt: „this was one of your starting Heroes".
  const uebernommen = feld !== pi || (hero[STARTHELD_VON] != null && hero[STARTHELD_VON] !== pi);
  return uebernommen && potionDeckZugeschnitten(engine, pi, heroName);
}

const starthelden = { onGameStart, onIdentityLost, istStartheldVon, obersteKarten, darfAktivieren, potionDeckZugeschnitten, kontrolleur };

module.exports = { starthelden, potionDeckIstBesonders, onGameStart, onIdentityLost, istStartheldVon, obersteKarten, darfAktivieren, potionDeckZugeschnitten, kontrolleur };
