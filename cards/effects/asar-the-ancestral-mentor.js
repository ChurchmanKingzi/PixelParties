// ═══════════════════════════════════════════
//  CARD EFFECT: "Asar, the Ancestral Mentor"
//  Hero (Learning / Training) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "You cannot attach Abilities to this Hero, except Spell School Abilities, Learning and Training. You cannot add
//  cards from your deck to your hand, except by drawing them or via the effect of "Ancestral" cards. Whenever this
//  Hero performs a Spell, you may immediately attach an Ability from your deck to a different Hero you control as an
//  additional attachment."
//
//  ① `erlaubteAbilities`: die Engine lässt an diesen Helden nichts anderes anlegen (`heldNimmtAbility`).
//  ② Suchsperre (`blocksSearchFor`): nur das eigene Deck, nur solange Asar lebt und nicht eingefroren, betäubt oder
//     negiert ist (Spielgestalter 31.12.2026); Suchen von „Ancestral"-Karten gehen durch.
//  ③ Nach jedem Spell, den Asar wirkt — auch zusätzliche durch Learning und auch NEGIERTE (benutzt ist benutzt,
//     `_action-shared.js`; Spielgestalter 31.12.2026) —, nicht nach Attacks: „may" eine Ability aus dem Deck an einen
//     ANDEREN eigenen Helden. Held UND Zone wählt der Spieler (`abilityAttachTarget` wie bei Alex): Klick auf den
//     Helden oder gezielt auf eine freie Zone bzw. den Stapel dieser Ability (< 3).
// ═══════════════════════════════════════════

const { istHeldenTraeger } = require('./_gained-effects-shared');
const A = require('./_ancestral-shared');
const { SPELL_SCHOOL_ABILITIES, hasCardType } = require('./_hooks');

const CARD_NAME = 'Asar, the Ancestral Mentor';

/** Eigene (kontrollierte) lebende Helden außer Asar, an die `name` gelegt werden darf. */
function wirte(engine, pi, name, asarSeite, asarIdx) {
  const out = [];
  for (let seite = 0; seite < engine.playerCount(); seite++) {
    (engine.gs.players[seite]?.heroes || []).forEach((h, hi) => {
      if (!h?.name || h.hp <= 0 || (seite === asarSeite && hi === asarIdx)) return;
      if (engine.heroSideOf(seite, h) !== pi) return;
      if (engine.canAttachAbilityToHero(pi, name, hi, { ...(seite !== pi ? { heroOwner: seite } : {}), byEffect: true })) {
        out.push({ id: `hero-${seite}-${hi}`, type: 'hero', owner: seite, heroIdx: hi, cardName: h.name });
      }
    });
  }
  return out;
}

function deckAbilities(engine, pi, asarSeite, asarIdx) {
  const zahl = {};
  if (!engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) return [];
  for (const name of (engine.gs.players[pi]?.mainDeck || [])) {
    if (!A.istAbility(engine, name)) continue;
    if (zahl[name] === undefined && !wirte(engine, pi, name, asarSeite, asarIdx).length) { zahl[name] = 0; continue; }
    if (zahl[name] !== 0) zahl[name] = (zahl[name] || 0) + 1;
  }
  return Object.entries(zahl).filter(([, n]) => n > 0).sort(([a], [b]) => a.localeCompare(b)).map(([name, count]) => ({ name, source: 'deck', count }));
}

/**
 * Wirt UND Zone. Eindeutig (ein Held, ein Platz) → ohne Frage.
 * @returns {Promise<{owner:number, heroIdx:number, zone?:number, support?:number}|null>}
 */
async function zielWaehlen(engine, pi, name, ziele) {
  if (ziele.length === 1 && engine.abilityZielOrte(ziele[0].owner, ziele[0].heroIdx, name).length <= 1) return ziele[0];
  const wahl = await engine.promptGeneric(pi, {
    type: 'abilityAttachTarget', cardName: name, skipAbilityGiven: true, cancellable: true,
    eligibleHeroIdxs: ziele.filter(t => t.owner === pi).map(t => t.heroIdx),
    foreignHeroes: ziele.filter(t => t.owner !== pi).map(t => ({ owner: t.owner, heroIdx: t.heroIdx })),   // übernommene Gegnerhelden
    title: CARD_NAME, description: `Attach ${name} to a different Hero you control.`,
  });
  if (!wahl || wahl.cancelled) return null;
  const owner = Number.isInteger(wahl.heroOwner) ? wahl.heroOwner : pi;
  const ziel = ziele.find(t => t.owner === owner && t.heroIdx === wahl.heroIdx);
  return ziel ? { ...ziel, zone: wahl.zoneSlot, support: wahl.supportSlot } : null;
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU wählt Ability und Ziel nach einfacher Regel (höchste Stufe zuerst), ohne Balta-Aufstieg zu planen.',

  activeIn: ['hero'],
  erlaubteAbilities: [...SPELL_SCHOOL_ABILITIES, 'Learning', 'Training'],

  blocksSearchFor(gs, pi, quelle, engine, inst, stapelBesitzer = pi, opts = {}) {
    if (quelle !== 'deck' || stapelBesitzer !== pi || !istHeldenTraeger(inst)) return false;
    if (/Ancestral/.test(opts.source || '')) return false;
    const seite = engine.physicalSide(inst), h = gs.players[seite]?.heroes?.[inst.heroIdx];
    if (!h?.name || h.hp <= 0 || engine.heroSideOf(seite, h) !== pi) return false;
    return !engine._isHeroEffectSilenced(seite, inst.heroIdx);
  },

  cpuResponse(engine, art, daten) {
    if (art === 'generic' && daten?.type === 'cardGallery') {
      const beste = [...(daten.cards || [])].sort((a, b) => b.count - a.count)[0];
      return beste ? { cardName: beste.name, source: 'deck' } : { cancelled: true };
    }
    return undefined;
  },

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine, inst = ctx.card;
      if (!istHeldenTraeger(inst)) return;
      if (!ctx.spellCardData || !hasCardType(ctx.spellCardData, 'Spell')) return;   // derselbe Haken meldet auch Attacks
      const seite = engine.physicalSide(inst), hi = inst.heroIdx;
      if (ctx.heroIdx !== hi || (ctx.heroOwner ?? ctx.casterIdx) !== seite) return;   // „this Hero performs"
      const hero = engine.gs.players[seite]?.heroes?.[hi];
      if (!hero?.name || hero.hp <= 0) return;
      const pi = engine.heroSideOf(seite, hero);
      const galerie = deckAbilities(engine, pi, seite, hi);
      if (!galerie.length) return;
      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGallery', cards: galerie, title: CARD_NAME, cancellable: true,
        description: 'You may attach an Ability from your deck to a different Hero you control as an additional attachment.',
      });
      if (!wahl || wahl.cancelled || !wahl.cardName) return;
      const ziele = wirte(engine, pi, wahl.cardName, seite, hi);
      if (!ziele.length) return;
      const ziel = await zielWaehlen(engine, pi, wahl.cardName, ziele);
      if (!ziel) return;
      await A.zeige(engine, 'lesson', { from: A.ortHeld(seite, hi), to: [A.ortHeld(ziel.owner, ziel.heroIdx)] }, 500);
      await A.abilityAusDeckAnlegen(engine, pi, wahl.cardName, ziel.owner, ziel.heroIdx, CARD_NAME, ziel);
    },
  },
};
