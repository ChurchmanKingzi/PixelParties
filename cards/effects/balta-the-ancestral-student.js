// ═══════════════════════════════════════════
//  CARD EFFECT: "Balta, the Ancestral Student"
//  Hero (Learning / Learning) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "You cannot attach Abilities to this Hero, except Spell School Abilities and Learning. Once per turn, when this
//  Hero would take damage, you may delete an Ability attached to it to negate that damage. If this is one of your
//  Starting Heroes, you must also play "Asar, the Ancestral Mentor" as one of your Starting Heroes."
//
//  Gelöscht wird die oberste Karte eines Ability-Stapels nach Wahl. Die Starthelden-Regel prüfen Deck-Editor
//  (`app-shared.jsx`) und Server (`pflichtStartheld`) aus dem Kartentext.
// ═══════════════════════════════════════════

const A = require('./_ancestral-shared');
const { SPELL_SCHOOL_ABILITIES } = require('./_hooks');

const CARD_NAME = 'Balta, the Ancestral Student';

/** Die Ability-Stapel dieses Helden. */
const stapel = (engine, seite, hi) => (engine.gs.players[seite]?.abilityZones?.[hi] || [])
  .map((slot, z) => ({ z, name: slot?.[slot.length - 1], stufe: (slot || []).length })).filter(s => s.stufe > 0);

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU opfert eine Ability nur gegen tödlichen Schaden und plant den Aufstieg nicht.',

  activeIn: ['hero'],
  erlaubteAbilities: [...SPELL_SCHOOL_ABILITIES, 'Learning'],

  cpuResponse(engine, art, daten) {
    if (art !== 'generic' || daten?.type !== 'optionPicker') return undefined;
    if (!daten.toedlich) return { cancelled: true };
    const kleinste = [...(daten.options || [])].sort((a, b) => a.stufe - b.stufe)[0];
    return kleinste ? { optionId: kleinste.id } : { cancelled: true };
  },

  hooks: {
    beforeDamage: async (ctx) => {
      const engine = ctx._engine, inst = ctx.card;
      if (!inst || inst.zone !== 'hero') return;
      const seite = inst.owner, hi = inst.heroIdx, hero = engine.gs.players[seite]?.heroes?.[hi];
      if (!hero?.name || hero.hp <= 0 || ctx.target !== hero) return;
      if (!(ctx.amount > 0) || ctx.cancelled || inst.counters._baltaGenutzt === engine.gs.turn) return;
      const liste = stapel(engine, seite, hi);
      if (!liste.length) return;
      const pi = engine.heroSideOf(seite, hero), betrag = ctx.amount;
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker', title: CARD_NAME, cancellable: true, toedlich: betrag >= hero.hp,
        description: `${hero.name} would take ${betrag} damage. Delete an attached Ability to negate it?${ctx.cannotBeNegated ? ' (This damage cannot be negated!)' : ''}`,
        options: liste.map(s => ({ id: `z${s.z}`, stufe: s.stufe, label: `📿 Delete ${s.name} (Lv ${s.stufe} → ${s.stufe - 1})` })),
        cancelLabel: 'Take the damage',
      });
      if (!wahl || wahl.cancelled) return;
      const s = liste.find(x => `z${x.z}` === wahl.optionId);
      if (!s) return;
      const karte = engine.cardInstances.filter(c => c.zone === 'ability' && c.owner === seite && c.heroIdx === hi && c.zoneSlot === s.z && c.name === s.name).pop();
      if (!karte) return;
      inst.counters._baltaGenutzt = engine.gs.turn;
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, hi, { quelle: ctx.source })) { engine.sync(); return; }
      await A.zeige(engine, 'ward', { from: A.ortHeld(seite, hi), to: [A.ortHeld(seite, hi)] }, 450);
      await engine.actionMoveCard(karte, 'deleted', -1, -1, { source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi });
      if (!ctx.cannotBeNegated) ctx.setAmount(0);
      engine.log('balta_ward', { player: engine.gs.players[pi]?.username, ability: s.name, amount: betrag });
      engine.sync();
    },
  },
};
