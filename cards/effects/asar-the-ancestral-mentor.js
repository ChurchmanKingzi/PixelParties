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
//     ANDEREN eigenen Helden.
// ═══════════════════════════════════════════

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

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU wählt Ability und Ziel nach einfacher Regel (höchste Stufe zuerst), ohne Balta-Aufstieg zu planen.',

  activeIn: ['hero'],
  erlaubteAbilities: [...SPELL_SCHOOL_ABILITIES, 'Learning', 'Training'],

  blocksSearchFor(gs, pi, quelle, engine, inst, stapelBesitzer = pi, opts = {}) {
    if (quelle !== 'deck' || stapelBesitzer !== pi || inst.zone !== 'hero') return false;
    if (/Ancestral/.test(opts.source || '')) return false;
    const h = gs.players[inst.owner]?.heroes?.[inst.heroIdx];
    if (!h?.name || h.hp <= 0 || engine.heroSideOf(inst.owner, h) !== pi) return false;
    return !engine._isHeroEffectSilenced(inst.owner, inst.heroIdx);
  },

  cpuResponse(engine, art, daten) {
    if (art === 'generic' && daten?.type === 'cardGallery') {
      const beste = [...(daten.cards || [])].sort((a, b) => b.count - a.count)[0];
      return beste ? { cardName: beste.name, source: 'deck' } : { cancelled: true };
    }
    if (art === 'effectTarget') return daten?.validTargets?.[0] ? [daten.validTargets[0].id] : undefined;
    return undefined;
  },

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine, inst = ctx.card;
      if (!inst || inst.zone !== 'hero') return;
      if (!ctx.spellCardData || !hasCardType(ctx.spellCardData, 'Spell')) return;   // derselbe Haken meldet auch Attacks
      const seite = inst.owner, hi = inst.heroIdx;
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
      let ziel = ziele[0];
      if (ziele.length > 1) {
        const ids = await engine.promptEffectTarget(pi, ziele, {
          title: CARD_NAME, source: CARD_NAME, description: `Attach ${wahl.cardName} to which Hero?`, confirmLabel: '📿 Teach', confirmClass: 'btn-success',
          cancellable: true, maxSelect: 1, maxTotal: 1,
        });
        ziel = ziele.find(t => t.id === ids?.[0]);
        if (!ziel) return;
      }
      await A.zeige(engine, 'lesson', { from: A.ortHeld(seite, hi), to: [A.ortHeld(ziel.owner, ziel.heroIdx)] }, 500);
      await A.abilityAusDeckAnlegen(engine, pi, wahl.cardName, ziel.owner, ziel.heroIdx, CARD_NAME);
    },
  },
};
