'use strict';
// ═══════════════════════════════════════════
//  SHARED HELPER: EINE KREATUR WIRKT EINEN SPELL (Skeleton Priest, Skeleton Wizard, Demon's Gate)
//
//  Der `onPlay`-Rumpf des Spells kennt nur Helden als Wirker: Rückstoß (Phoenix Tackle, Fire Bolts) und Selbstheilung gehen an „den zaubernden Helden", also an den Wirtshelden der Zone.
//  Die Kreatur ist aber der Wirker — solche Treffer werden auf sie umgelenkt.
//
//  AUSNAHME (Playtest 22.12.2026): hat der Spieler den Wirtshelden als ZIEL gewählt (Burning Finger, Meteor Crash, Phoenix Tackle auf den eigenen bzw. — gestohlener Priest — den gegnerischen
//  Wirtshelden), trifft ihn der Treffer. Je Wahl EIN Treffer; ein weiterer (Rückstoß nach dem Treffer) geht wieder an die Kreatur.
// ═══════════════════════════════════════════

/**
 * @param o.spellInst flüchtige Spell-Instanz, `o.kreatur` die wirkende Kreatur, `o.held`/`o.seite`/`o.heroIdx` der Wirtsheld (Brettseite), `o.pi` der Spieler
 */
function rueckstossAufKreatur(engine, spellCtx, o) {
  const { spellInst, kreatur, held, seite, heroIdx, pi } = o;
  if (!held) return;
  const heldId = `hero-${seite}-${heroIdx}`;
  let gewaehlt = 0;
  const istWirt = (t) => t === heldId || (!!t && typeof t === 'object'
    && (t.id === heldId || (t.type === 'hero' && t.owner === seite && t.heroIdx === heroIdx)));
  for (const name of Object.keys(spellCtx)) {
    if (!/^prompt.*Target/.test(name) || typeof spellCtx[name] !== 'function') continue;
    const orig = spellCtx[name];
    spellCtx[name] = async (...args) => {
      const wahl = await orig.apply(spellCtx, args);
      for (const t of (Array.isArray(wahl) ? wahl : [wahl])) if (istWirt(t)) gewaehlt++;
      return wahl;
    };
  }
  const umlenken = (target) => {
    if (target !== held) return false;
    if (gewaehlt > 0) { gewaehlt--; return false; }
    return true;
  };
  const { dealDamage, dealTrueDamage, healHero } = spellCtx;
  spellCtx.dealDamage = async (target, amount, type, opts) => (umlenken(target)
    ? engine.actionDealCreatureDamage(spellInst, kreatur, amount, type || 'other', { sourceOwner: pi, canBeNegated: false })
    : dealDamage(target, amount, type, opts));   // opts (festesZiel …) durchreichen
  spellCtx.dealTrueDamage = async (target, amount, type, opts) => (umlenken(target)
    ? engine.actionDealTrueDamage(spellInst, kreatur, amount, { ...(opts || {}), type: type || 'other' })
    : dealTrueDamage(target, amount, type, opts));
  spellCtx.healHero = async (target, amount) => (umlenken(target)
    ? engine.actionHealCreature(spellInst, kreatur, amount)
    : healHero(target, amount));
}

/**
 * „the user" (Spielgestalter 24.12.2026, Skeleton Priest mit Blind Destruction): benutzt eine CREATURE den laufenden Spell (Skeleton Priest/Wizard, Demon's Gate, Wolflesia), ist SIE der Anwender —
 * „except the user" nimmt dann sie aus, nicht ihren Wirts-Hero. Gibt `{ inst }` (während der Spielbarkeitsprüfung `inst: null`) oder null, wenn ein Hero wirkt. Die Kopie des Clone trifft
 * dieselben Ziele wie das Original und zählt darum nicht.
 */
function kreaturAlsAnwender(engine) {
  if (engine._gussPruefungKreatur) return { inst: null };
  const o = engine.gs._spellCasterOverride;
  if (!o || engine.gs._klonKopie) return null;
  return { inst: engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === o.heroIdx && c.zoneSlot === o.zoneSlot && (c.owner === o.owner || engine.physicalSide(c) === o.owner)) || null };
}

/** Untertypen, die eine Creature wirken kann: Normal, Attachment, Area; Reactions werden nicht aktiv gespielt, Surprises gesetzt. */
const UNTERTYPEN = new Set(['normal', 'attachment', 'area']);

/**
 * Darf eine Creature diesen Spell (Kartendaten `cd`, Skript `script`) wirken, was seinen Untertyp angeht? Areas/Attachments brauchen ein Skript mit `onPlay` (sonst verpufften sie).
 * „Attach this card to the user" (Skript-Marke `attachesToUser`) legt sich an ihren Wirts-Hero (Entscheidungen 37, 86); Platz und Sperren prüft `canPlayWithHero` der Karte.
 */
function untertypErlaubt(cd, script) {
  const sub = (cd.subtype || '').toLowerCase();
  return UNTERTYPEN.has(sub) && (sub === 'normal' || typeof script?.hooks?.onPlay === 'function');
}

/**
 * Führt den Rumpf des Spells aus. „Attach this card to the user" (`attachesToUser`) an einer Creature, die unter einem fremden Hero liegt: der Wirts-Hero ist „the user" (`gs._wirkerSeite`, von
 * `candidateHosts({ nutzer: true })` gelesen) — die Karte geht an ihn und wirkt für seinen Kontrolleur (Entscheidung 86).
 */
async function rumpfAusfuehren(engine, script, spellCtx, { pi, heroIdx, seite }) {
  if (!script.attachesToUser || seite === pi) return script.hooks.onPlay(spellCtx);
  const gs = engine.gs, vorher = gs._wirkerSeite;
  gs._wirkerSeite = { pi, heroIdx, heroOwner: seite };
  try { return await script.hooks.onPlay(spellCtx); }
  finally { if (vorher === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = vorher; }
}

module.exports = { untertypErlaubt, rumpfAusfuehren, rueckstossAufKreatur, kreaturAlsAnwender };
