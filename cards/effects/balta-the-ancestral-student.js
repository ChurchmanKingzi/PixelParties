// ═══════════════════════════════════════════
//  CARD EFFECT: "Balta, the Ancestral Student"
//  Hero (Learning / Learning) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "You cannot attach Abilities to this Hero, except Spell School Abilities and Learning. Once per turn, when this
//  Hero would take damage, you may delete an Ability attached to it to negate that damage. If this is one of your
//  Starting Heroes, you must also play "Asar, the Ancestral Mentor" as one of your Starting Heroes."
//
//  Gelöscht wird die oberste Karte eines Ability-Stapels nach Wahl: seine Abilities leuchten und werden angeklickt,
//  das Popup hat nur „Cancel". Die Starthelden-Regel prüfen Deck-Editor
//  (`app-shared.jsx`) und Server (`pflichtStartheld`) aus dem Kartentext.
// ═══════════════════════════════════════════

const { istHeldenTraeger } = require('./_gained-effects-shared');
const A = require('./_ancestral-shared');
const { SPELL_SCHOOL_ABILITIES } = require('./_hooks');

const CARD_NAME = 'Balta, the Ancestral Student';

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU opfert eine Ability nur gegen tödlichen Schaden und plant den Aufstieg nicht.',

  activeIn: ['hero'],
  erlaubteAbilities: [...SPELL_SCHOOL_ABILITIES, 'Learning'],

  cpuResponse(engine, art, daten) {
    if (art !== 'effectTarget') return undefined;
    if (!daten.config?.toedlich) return [];
    const kleinste = [...(daten.validTargets || [])].filter(t => !t.ineligible).sort((a, b) => a.level - b.level)[0];   // stufe-ok: Ability-Stapelhöhe, keine Kartenstufe
    return kleinste ? [kleinste.id] : [];
  },

  hooks: {
    beforeDamage: async (ctx) => {
      const engine = ctx._engine, inst = ctx.card;
      if (!istHeldenTraeger(inst)) return;
      const seite = engine.physicalSide(inst), hi = inst.heroIdx, hero = engine.gs.players[seite]?.heroes?.[hi];
      if (!hero?.name || hero.hp <= 0 || ctx.target !== hero) return;
      if (!(ctx.amount > 0) || ctx.cancelled || inst.counters._baltaGenutzt === engine.gs.turn) return;
      const ziele = engine.getAbilityTargets(seite, { heroIdx: hi });   // Ability Zones (und Support Zones mit Xalibur)
      if (!ziele.length) return;
      const pi = engine.heroSideOf(seite, hero), betrag = ctx.amount;
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME, toedlich: betrag >= hero.hp,
        description: `${hero.name} would take ${betrag} damage. You may click one of their Abilities to delete it and negate that damage.${ctx.cannotBeNegated ? ' (This damage cannot be negated!)' : ''}`,
        cancellable: true, maxTotal: 1, autoConfirm: true, ohneConfirm: true, greenSelect: true,
        // Wahl eigener Karten als Preis: keine Zielwahl des laufenden Effekts — keine Fenster, kein Trefferprotokoll, Abbruch nimmt den Spell nicht zurück.
        anwenderWahl: true, keineTrefferwahl: true, gegnerWahl: true, noSpellCancel: true, _skipDamageLog: true,
      });
      const s = ziele.find(t => t.id === ids?.[0]);
      if (!s) return;
      const karte = s.cardInstance || engine.cardInstances.filter(c => c.zone === 'ability' && c.owner === seite && c.heroIdx === hi && c.zoneSlot === s.slotIdx && c.name === s.cardName).pop();
      if (!karte) return;
      inst.counters._baltaGenutzt = engine.gs.turn;
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, hi, { quelle: ctx.source })) { engine.sync(); return; }
      await A.zeige(engine, 'ward', { from: A.ortHeld(seite, hi), to: [A.ortHeld(seite, hi)] }, 450);
      await engine.actionMoveCard(karte, 'deleted', -1, -1, { source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi });
      if (!ctx.cannotBeNegated) ctx.setAmount(0);
      engine.log('balta_ward', { player: engine.gs.players[pi]?.username, ability: s.cardName, amount: betrag });
      engine.sync();
    },
  },
};
