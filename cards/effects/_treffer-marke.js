'use strict';
// ═══════════════════════════════════════════
//  SHARED: „negate/halve THAT damage" — Marke am Ziel für EINE Quelle (Bamboo Shield, Spectral Armor, Sculpture Guards)
//
//  Die Karten werden bei der Zielwahl gespielt, ihr Schutz greift erst beim Schaden. Dazwischen kann anderer Schaden dasselbe Ziel treffen (Fireshield ← Punch in the Box, Bomb Mite): die Marke nennt
//  darum ihre Quelle und wird nur von deren Schaden verbraucht. Genauso das Angebot: ein Nein gilt für dieses Ziel und diese Quelle, nicht für jeden weiteren Schaden.
//  Ohne erkennbare Quelle (kein Kartenname) passt jede.
//    setzen / verbrauchen / steht        Marke; `feld` = Name am Spielstand (`_bsMarks` …, endet mit der Auflösung: `NEGATIONS_MARKEN`), `ziel` = Schlüssel des Ziels
//    gefragt / merken / vergessen        Angebote von `pi` (`_bsPromptedFor` …)
// ═══════════════════════════════════════════

function quellName(engine, q) {
  const n = typeof q === 'string' ? q : (q?.cardInstance?.name || q?.name || q?.cardName || null);
  return n && engine._getCardDB()[n] ? n : null;
}

const passend = (buch, ziel, name) => Object.keys(buch || {}).filter(k => k.startsWith(`${ziel}|`) && (!name || k === `${ziel}|${name}` || k === `${ziel}|*`));

function setzen(engine, feld, ziel, quelle) {
  const gs = engine.gs, k = `${ziel}|${quellName(engine, quelle) || '*'}`;
  (gs[feld] ||= {})[k] = (gs[feld][k] || 0) + 1;
}

/** Zahl der Marken dieses Ziels für diese Quelle; sie sind damit verbraucht. */
function verbrauchen(engine, feld, ziel, quelle) {
  const buch = engine.gs[feld];
  let n = 0;
  for (const k of passend(buch, ziel, quellName(engine, quelle))) { n += buch[k]; delete buch[k]; }
  return n;
}

const steht = (engine, feld, ziel, quelle) => passend(engine.gs[feld], ziel, quellName(engine, quelle)).length > 0;

const gefragt = (engine, feld, pi, ziel, quelle) => passend(engine.gs[feld]?.[pi], ziel, quellName(engine, quelle)).length > 0;
function merken(engine, feld, pi, ziel, quelle) { ((engine.gs[feld] ||= {})[pi] ||= {})[`${ziel}|${quellName(engine, quelle) || '*'}`] = true; }
function vergessen(engine, feld, pi) { if (pi === undefined) delete engine.gs[feld]; else if (engine.gs[feld]) delete engine.gs[feld][pi]; }

/** Ist dieser Schaden am Hero bzw. an der Creature schon durch Bamboo Shield oder Sculpture Guards negiert (die Marke löst erst im Schaden ein)? Dann gibt es nichts mehr umzuleiten. */
function schonNegiert(engine, { seite, heroIdx, inst }, quelle, unsenkbar = false) {
  if (inst) return steht(engine, '_sgShield', `creature-${inst.id}`, quelle);
  return steht(engine, '_sgShield', `hero-${seite}-${heroIdx}`, quelle) || (!unsenkbar && steht(engine, '_bsMarks', `bs-hero-${seite}-${heroIdx}`, quelle));
}
/** Dasselbe im `beforeDamage`-Haken. */
function heldTrefferNegiert(engine, ctx) {
  const seite = engine._findHeroOwner(ctx.target);
  return seite >= 0 && schonNegiert(engine, { seite, heroIdx: engine.gs.players[seite].heroes.indexOf(ctx.target) }, ctx.source, !!ctx.cannotBeReduced);
}

module.exports = { schonNegiert, heldTrefferNegiert, setzen, verbrauchen, steht, gefragt, merken, vergessen };
