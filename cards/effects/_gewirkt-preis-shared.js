// ═══════════════════════════════════════════
//  PREIS EINER ATTACK / EINES SPELLS, FÄLLIG BEVOR SIE AUFLÖST
//  („Whenever this Hero uses an Attack or Spell, you must …": Santa Klaus;
//   „You must … to perform an Action with this Hero": Saint Nicolas)
//
//  Spielgestalter 26.12.2026: „Attack/Spell wählen, Handkarten wählen, Attack/Spell wird dem Gegner gezeigt, Handkarten fliegen und sind
//  übergeben, DANN resolved der Spell/die Attack."
//
//  ── VERTRAG DES HEROES ──
//    vorAufloesung: {
//      async waehlen(engine, { pi, cardName, abbrechbar })  → Wahl | null (nichts zu zahlen) | false (abgebrochen: die Karte ist nicht gespielt)
//      async zahlen(engine, { pi, cardName }, wahl)         → übergeben; läuft, bevor irgendetwas von der Karte geschieht
//    }
//  Sein Hook auf `afterSpellResolved` / `afterSpellPrevented` / `afterAttackPrevented` ruft zuerst `einloesen(engine, ctx)`: `true` = über diesen
//  Weg erledigt (eine negierte Karte zahlt dort, sie ist trotzdem benutzt), `false` = der Wirkweg kannte den Preis nicht, der Hook zahlt selbst.
//
//  ── WANN GEZAHLT WIRD ──
//  Bis zur bestätigten Zielwahl kann der Spieler abbrechen, der Gegner hat die Karte noch nicht gesehen. Gezahlt wird darum an der Stelle, an der
//  die Engine den Auftritt zeigt (W63d/W64b `_firePendingCardReveal`): erster Effektschritt (`engine.action…`), erstes sichtbares Ereignis,
//  Pflichtfrage, Frage an den anderen Spieler. Solange gezahlt wird, warten Effektschritte, Wartezeiten und Hooks der Karte, ihre Bilder liegen in
//  der Schlange. Was INNERHALB der Zahlung geschieht (Mary Crestmas, Ambush the Scout), erkennt der `AsyncLocalStorage` und lässt es durch.
//
//  ── AUFRUFER (Engine/Server) ──
//    beginnen → bereit → … → nachOnPlay → (Hook: einloesen) → ende      `doPlaySpell`, `_sofortGuss`, `innererGuss` (über `runHooks('onPlay')`)
//    sofort                                                              Reactions, Kettenglieder, Surprises, Effekte, die als Attack zählen
//
//  ── PREIS EINER BESCHWÖRUNG („… or summons a Creature", Santa Klaus, Spielgestalter 26.12.2026) ──
//  Vertrag mit `beschwoerung: true` und `zahlbar(engine, pi, abzug)`; `waehlen`/`zahlen` bekommen `beschwoerung: true`. Er zahlt, wenn ER die Creature beschwört, übergeben vor der Landung:
//    · jede Beschwörung mit ihm (Hand, „as an additional Action", geschenkte Action, Reaction, Necromancy)      `doPlayCreature`, `summonCreatureWithHooks`, `mitAktionspreis`
//    · „place", das er selbst ausführt: seine Surprise-Creature, Biomancy, seine Spells/Attacks „into the user's Support Zone", sein eigener Effekt (Argos, Barker …)   `heldPlatziert`, `beschwoerpreisSofort`
//      Dieselbe Unterscheidung für „the equipped Hero summons" (Hat of Madness, Summoning Circle, Cute Wings; Entscheidung 150): `engine.beschwoererSetzen`
//  NICHT, wenn ein fremder Effekt etwas in seine Zone legt („place“, z. B. Drill Sergeant) und er nur die Adresse ist. „Summon“ ist immer er (Monster in a Bottle).
//
//  ── PREIS EINER ACTION (Saint Nicolas, Spielgestalter 26.12.2026: „genauso") ──
//  Hero-Vertrag `payHeroActionCost` / `commitHeroActionCost` / `refundHeroActionCost`; die gleichnamigen Engine-Methoden führen je Action einen Beleg
//  (`aktionBeginnen`, `aktionFertig`, `aktionZurueck`). Übergeben wird vor der Wirkung: `engine.aktionspreisBereit` (ab jetzt mit dem ersten Schritt,
//  Spells/Attacks/Abilities) oder `engine.aktionspreisVorab` (jetzt, vor der Landung einer Creature). Wer beides auslässt, zahlt wie früher am Ende.
// ═══════════════════════════════════════════

'use strict';

const { AsyncLocalStorage } = require('async_hooks');
const { loadCardEffect } = require('./_loader');
const { gainedNames, heldenEffektWirkt } = require('./_gained-effects-shared');

const inDerZahlung = new AsyncLocalStorage();

/** Der Vertrag dieses Heroes (eigener oder gewonnener Effekt), solange sein Effekt wirkt. */
function vertragVon(engine, seite, heroIdx) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name) return null;
  for (const name of [hero.name, ...gainedNames(hero)]) {
    const v = loadCardEffect(name)?.vorAufloesung;
    if (v) return heldenEffektWirkt(engine, seite, heroIdx, name) ? { name, v, hero } : null;
  }
  return null;
}

const belege = (engine) => engine._gewirktBelege || (engine._gewirktBelege = []);
const imLauf = (engine, b) => b.sim === !!engine._inMctsSim;   // eine Simulation zahlt nie für den echten Zug (und umgekehrt)

function streichen(engine, b) {
  const i = belege(engine).indexOf(b);
  if (i >= 0) belege(engine).splice(i, 1);
}

/** Karte gewählt: jetzt wählt der Spieler, womit er zahlt. `null` = kein Preis, `false` = abgebrochen, sonst der Beleg. */
async function beginnen(engine, { cardName, cardType, pi, seite = pi, heroIdx, abbrechbar = false, beschwoerung = false }) {
  if (cardType !== 'Spell' && cardType !== 'Attack' && !beschwoerung) return null;
  if (!Number.isInteger(heroIdx) || heroIdx < 0) return null;
  const t = vertragVon(engine, seite, heroIdx);
  if (!t || (beschwoerung && !t.v.beschwoerung)) return null;
  await jetzt(engine);   // eine äußere Karte wartet noch auf ihren ersten Schritt: das hier ist er
  for (const alt of belege(engine).filter(x => x.hero === t.hero && x.cardName === cardName && x.zustand === 'bezahlt')) streichen(engine, alt);   // nie eingelöst (ersetzte Attack)
  const wahl = await t.v.waehlen(engine, { pi, cardName, abbrechbar, beschwoerung });
  if (wahl === false) return false;
  if (!wahl) return null;
  const b = { cardName, beschwoerung, pi, seite, heroIdx, hero: t.hero, name: t.name, v: t.v, wahl, zustand: 'gewaehlt', bereit: false, sim: !!engine._inMctsSim };
  belege(engine).push(b);
  return b;
}

/** Kann der Hero den Preis einer Beschwörung zahlen? `abzug`: so viele Handkarten sind keine Reserve (die Creature selbst, die Karte, die sie beschwört). Ohne Preis immer `true`. */
function beschwoerungZahlbar(engine, seite, heroIdx, abzug) {
  const t = vertragVon(engine, seite, heroIdx);
  return !t?.v.beschwoerung || t.v.zahlbar(engine, engine.kontrolleurVonHeld(seite, heroIdx), abzug);
}

/** So viele Handkarten hat `pi` für laufende Karten schon ausgesucht, aber noch nicht übergeben (Vertrag `name`): sie sind keine Reserve mehr. */
function versprochen(engine, pi, name) {
  return (engine._gewirktBelege || []).filter(b => !b.aktion && b.pi === pi && b.name === name && b.zustand === 'gewaehlt' && imLauf(engine, b) && Array.isArray(b.wahl))
    .reduce((n, b) => n + b.wahl.length, 0);
}

/** Ab jetzt löst die Karte auf: der nächste Schritt löst die Zahlung aus. */
function bereit(b) { if (b) b.bereit = true; }

/** Reactions, Kettenglieder, Surprises, Effekt-Attacks: schon gezeigt und nicht mehr abbrechbar — wählen und zahlen in einem Zug. */
async function sofort(engine, info) {
  const b = await beginnen(engine, { ...info, abbrechbar: false });
  if (b) await zahlen(engine, b);
  if (b?.beschwoerung) streichen(engine, b);   // eine Beschwörung löst kein Hook mehr ein
}

function zahlen(engine, b) {
  if (b.zustand !== 'gewaehlt') return b.laeuft || Promise.resolve();   // auch 'leer': nichts versprochen
  if (!b.aktion && !heldenEffektWirkt(engine, b.seite, b.heroIdx, b.name)) { b.zustand = 'entfallen'; return Promise.resolve(); }   // seit der Wahl negiert, eingefroren …
  b.zustand = 'laeuft';
  const vorher = engine._gewirktLaeuft || null;
  const lauf = { sim: b.sim, schlange: [], versprechen: null };
  engine._gewirktLaeuft = lauf;
  lauf.versprechen = b.laeuft = inDerZahlung.run(lauf, async () => {
    try {
      if (engine.gs._pendingCardReveal?.ownerIdx === b.pi) engine._firePendingCardReveal();   // erst die Karte zeigen, dann fliegen die Handkarten
      await b.v.zahlen(engine, { pi: b.pi, cardName: b.cardName, beschwoerung: b.beschwoerung }, b.wahl);
    } catch (err) {
      console.error(`[vorAufloesung] ${b.name}:`, err.message);
    } finally {
      b.zustand = 'bezahlt';
      const weiterer = offener(engine);   // derselbe Hero mit beiden Preisen (gewonnene Effekte): nacheinander, dann erst die Bilder
      if (weiterer) { weiterer.zustand = 'laeuft'; try { await weiterer.v.zahlen(engine, { pi: weiterer.pi, cardName: weiterer.cardName }, weiterer.wahl); } finally { weiterer.zustand = 'bezahlt'; } }
      engine._gewirktLaeuft = vorher;
      for (const [event, data, opts] of lauf.schlange) engine._broadcastEvent(event, data, opts);
    }
  });
  return b.laeuft;
}

/** Ein offener Beleg, der auf den ersten Schritt seiner Karte wartet (der innerste). */
function offener(engine) {
  const l = engine._gewirktBelege;
  if (!l) return null;
  for (let i = l.length - 1; i >= 0; i--) if (l[i].bereit && l[i].zustand === 'gewaehlt' && imLauf(engine, l[i])) return l[i];
  return null;
}

/** Läuft gerade eine Zahlung, auf die der Aufrufer warten muss? Dann ihr Versprechen. */
function laufende(engine) {
  const l = engine._gewirktLaeuft;
  return l && l.sim === !!engine._inMctsSim && !inDerZahlung.getStore() ? l.versprechen : null;
}

/** Darf ein Schritt die Zahlung auslösen? Wie beim Auftritt: nicht, solange der Spieler noch abbrechen kann oder die Karte ihren Auftritt hält. */
const darf = (engine, b) => !engine.gs._holdCardReveal && !(engine._auftrittSchrittAus > 0) && !engine._auftrittFrageOffen(b.pi);

/** Beginn eines Effektschritts: offene Zahlung auslösen und abwarten. */
async function jetzt(engine) {
  if (inDerZahlung.getStore()) return;
  const l = laufende(engine);
  if (l) return l;
  const b = offener(engine);
  if (b && darf(engine, b)) await zahlen(engine, b);
}

/** Frage an `playerIdx`: eine Pflichtfrage an den Wirker oder eine Frage an jemand anderen gehört schon zum Effekt. */
async function vorFrage(engine, playerIdx, abbrechbar) {
  const b = offener(engine);
  if (!b || playerIdx !== b.pi || !abbrechbar) await jetzt(engine);
}

/** Bild oder Ereignis der Karte: `true` = in die Schlange gelegt (kommt nach der Zahlung). `zeigt` = false: Ereignis, das noch nichts verrät. */
function ereignis(engine, event, data, opts, zeigt) {
  if (inDerZahlung.getStore()) return false;
  if (!laufende(engine)) {
    const b = zeigt ? offener(engine) : null;
    if (!b || !darf(engine, b)) return false;
    zahlen(engine, b);
  }
  if (!laufende(engine)) return false;
  engine._gewirktLaeuft.schlange.push([event, data, opts]);
  return true;
}

/** Nach dem `onPlay`: wer bezahlt hat, kann die Karte nicht mehr zurücknehmen — ein später Abbruch lässt nur den restlichen Effekt aus. */
async function nachOnPlay(engine, b) {
  if (!b) return;
  if (b.zustand === 'laeuft') await b.laeuft;
  if (b.zustand === 'bezahlt' && engine.gs._spellCancelled && !engine.gs._spellNegatedByEffect) engine.gs._spellCancelled = false;
}

/** Hook des Heroes (Karte aufgelöst oder verhindert): `true` = der Preis ist über seinen Beleg bezahlt. */
async function einloesen(engine, ctx) {
  const hero = ctx.attachedHero, l = belege(engine);
  for (let i = l.length - 1; i >= 0; i--) {
    const b = l[i];
    if (b.hero !== hero || b.beschwoerung || !imLauf(engine, b)) continue;
    if (b.cardName !== ctx.spellName && b.cardName !== 'Chaos Magic') continue;   // Chaos Magic IST der Spell geworden, der sich jetzt meldet
    streichen(engine, b);
    await zahlen(engine, b);
    return b.zustand === 'bezahlt';
  }
  return false;
}

// ─── Preis einer Action ───
const ZEIGEN_MS = 600;   // die Karte steht beim Gegner, bevor die Potion losfliegt
const FLUG_MS = 700;     // bis sie gelandet ist

const aktionsBeleg = (engine, seite, heroIdx) => belege(engine).findLast(b => b.aktion && b.seite === seite && b.heroIdx === heroIdx && imLauf(engine, b)) || null;

/** Die Action ist bezahlt (`gemerkt`: es ist wirklich etwas versprochen). `uebergeben()` = der eigentliche `commitHeroActionCost`. */
function aktionBeginnen(engine, { seite, heroIdx, gemerkt, uebergeben }) {
  const b = {
    aktion: true, cardName: null, name: engine.gs.players[seite]?.heroes?.[heroIdx]?.name, pi: engine.kontrolleurVonHeld(seite, heroIdx), seite, heroIdx,
    zustand: gemerkt ? 'gewaehlt' : 'leer', bereit: false, gezeigt: false, sim: !!engine._inMctsSim,
  };
  b.v = { zahlen: async () => {
    if (b.bereit && b.gezeigt) await engine._delay(ZEIGEN_MS);
    await uebergeben();
    if (b.bereit) await engine._delay(FLUG_MS);
  } };
  belege(engine).push(b);
}

/** Vor der Landung einer Creature, vor dem ersten Bild eines Effekts: jetzt übergeben. Der Beleg bleibt bis zum Ende der Action stehen. */
async function aktionVorab(engine, seite, heroIdx, gezeigt) {
  const b = aktionsBeleg(engine, seite, heroIdx);
  if (!b) return;
  b.bereit = true; b.gezeigt = gezeigt;
  await zahlen(engine, b);
}

/** Die Action ist geschehen (auch negiert): spätestens jetzt übergeben. */
async function aktionFertig(engine, seite, heroIdx) {
  const b = aktionsBeleg(engine, seite, heroIdx);
  if (!b) return;
  streichen(engine, b);
  if (b.zustand === 'gewaehlt') b.bereit = false;   // nichts wartet mehr darauf: ohne Zeigen- und Flugpause
  await zahlen(engine, b);
}

/** Die Action kam nicht zustande. `true` = nichts übergeben, das Versprechen fällt; schon Übergebenes bleibt weg. */
async function aktionZurueck(engine, seite, heroIdx) {
  const b = aktionsBeleg(engine, seite, heroIdx);
  if (!b) return false;
  streichen(engine, b);
  if (b.zustand === 'laeuft') await b.laeuft;
  return b.zustand === 'gewaehlt';
}

/** Ende des Wirkwegs (immer, auch nach Fehler oder Abbruch): nichts bleibt stehen. */
function ende(engine, b) { if (b) streichen(engine, b); }

module.exports = { versprochen, beschwoerungZahlbar, zahlen, beginnen, bereit, sofort, jetzt, vorFrage, ereignis, nachOnPlay, einloesen, ende, laufende, aktionsBeleg, aktionBeginnen, aktionVorab, aktionFertig, aktionZurueck };
