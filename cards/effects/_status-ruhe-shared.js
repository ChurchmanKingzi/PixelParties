'use strict';
// ═══════════════════════════════════════════════════════════════════
//  GETEILT: LIEGENDE NEGATIVE STATUS RUHEN UNTER SPÄTEREM SCHUTZ
//
//  Entscheidung 263 (Spielgestalter 26.12.2026): kommt der Schutz „immune to negative status effects" (Johanna, Light Ball, angelegte Fern, Gibbous Moon …) erst, wenn der Hero schon
//  einen negativen Status trägt (Lockes Negierung, Stunned, Bound, Webbed …), ruht dieser, solange der Schutz besteht, „genau wie eine nachträglich wirkende Johanna z. B. auch einen Burn
//  unterdrückt". Er bleibt liegen und heilbar, seine Restdauer läuft weiter, und endet der Schutz vorher, wirkt er wieder.
//
//  HERO: der Eintrag wandert von `hero.statuses` nach `hero._ruhendeStatus` und zurück (Muster `_karianSuspendedParalysis`) — so sehen alle Prüfer einen unbehinderten Hero.
//    • `heldenAbgleichen` läuft mit dem Abgleich der Status-Anhängsel (`_attachment-shared.statusAnhaengselAbgleichen`: jedes `sync()` und die Meldungen, bei denen sich der Schutz ändert).
//    • Wer einen Status LESEN will, der ruhen könnte (die eigene Karte nimmt ihren Status zurück, Heil-Listen, „ist er Stunned?"): `_hooks.getrageneStatus(hero)` statt `hero.statuses`.
//      Entfernen: `removeHeroStatus`/`cleanseHeroStatuses` wie immer, sie finden auch ruhende. Ablauf: `mitRuhenden(hero)` in den Fristen der Engine.
//    • Poison, Burn und Bleed ruhen an ihrem Platz (kein Schaden, `heldVonStatusUnberuehrt`, Entscheidung 210); Status aus Anhängseln ruhen über ihre Karte.
//  CREATURE: `engine.kreaturStatusRuhen(inst)`, gefragt in `isCreatureEffectSuppressed` — die Zähler bleiben an ihrem Platz und laufen ab wie immer.
// ═══════════════════════════════════════════════════════════════════

const { STATUS_EFFECTS } = require('./_hooks');

const STASH = '_ruhendeStatus';

/** Alle Einträge samt der ruhenden (dieselben Objekte, neue Hülle): für den Ablauf von Fristen. */
const mitRuhenden = (hero) => (hero?.[STASH] ? { ...hero[STASH], ...(hero.statuses || {}) } : (hero?.statuses || {}));

function sollRuhen(engine, seite, heroIdx, key, st) {
  const def = STATUS_EFFECTS[key];
  if (!st || !def?.negative || def.dealsTickDamage || def.unremovable || key === 'bleeding' || st._fromAttachment) return false;
  if ((key === 'frozen' || key === 'stunned') && engine.heroIgnoresHaltStatuses(seite, heroIdx)) return false;   // Karian legt sie selbst still
  return engine.heldVonStatusUnberuehrt(seite, heroIdx, key);
}

/** Ein Durchgang über alle Heroes. `true` = es hat sich etwas geändert (Johanna selbst kann frei oder wieder gehindert worden sein). */
function heldenAbgleichen(engine) {
  let geaendert = false;
  (engine.gs?.players || []).forEach((ps, seite) => (ps?.heroes || []).forEach((hero, heroIdx) => {
    if (!hero?.name || !(hero.hp > 0) || !hero.statuses) return;
    for (const [key, st] of Object.entries(hero.statuses)) {
      if (!STATUS_EFFECTS[key]?.negative || hero[STASH]?.[key] || !sollRuhen(engine, seite, heroIdx, key, st)) continue;
      (hero[STASH] || (hero[STASH] = {}))[key] = st;
      delete hero.statuses[key];   // engine-direkt-ok: der Status ruht, er wird nicht entfernt
      engine.log('status_remove', { target: hero.name, status: key, owner: seite });
      geaendert = true;
    }
    for (const [key, st] of Object.entries(hero[STASH] || {})) {
      if (hero.statuses[key] || sollRuhen(engine, seite, heroIdx, key, st)) continue;
      ablegen(hero, key);
      hero.statuses[key] = st;   // engine-direkt-ok: der Schutz ist weg, der liegende Status wirkt wieder (kein neuer Effekt)
      engine.log('status_add', { target: hero.name, status: key, owner: seite });
      geaendert = true;
    }
  }));
  return geaendert;
}

function ablegen(hero, key) {
  delete hero[STASH][key];
  if (Object.keys(hero[STASH]).length === 0) delete hero[STASH];
}

/** Ruhende Status `namen` für die Dauer von `fn` sichtbar machen (Entfernen, Heilen); was davon bleibt, ruht danach weiter. */
async function sichtbar(engine, hero, namen, fn) {
  const frei = require('./_attachment-shared').abgleichHalten(engine);
  const geholt = namen.filter(n => hero[STASH]?.[n] && !hero.statuses?.[n]);
  for (const n of geholt) { hero.statuses[n] = hero[STASH][n]; ablegen(hero, n); }   // engine-direkt-ok: nur für die Dauer des Entfernens/Heilens sichtbar
  try { return await fn(); }
  finally {
    for (const n of geholt) if (hero.statuses?.[n]) { (hero[STASH] || (hero[STASH] = {}))[n] = hero.statuses[n]; delete hero.statuses[n]; }   // engine-direkt-ok: Gegenstück, er ruht weiter
    frei();
  }
}

module.exports = { STASH, mitRuhenden, heldenAbgleichen, sichtbar };
