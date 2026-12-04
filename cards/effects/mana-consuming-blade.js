// ═══════════════════════════════════════════
//  CARD EFFECT: „Mana-Consuming Blade"
//  Artifact (Equipment)
//
//  „Equip this card to a Hero you control. The equipped Hero's Attack
//   stat is increased by 10. Additionally, whenever the equipped Hero
//   is hit by a Spell, it heals for 100 HP (before the Spell resolves)."
//
//  ① +10 ATK ueber `grantAtk` / `revokeAtk` (Bauform Blade of the Swamp
//    Witch).
//  ② „Hit by a Spell" — Spielgestalter-Vorgabe 4.12.2026: zaehlt JEDER Spell-Effekt, der den Helden SELBST trifft (Schaden, Heilung, Status,
//    Buff/Stat-Aenderung, Anhaengsel usw.), auch EIGENE Spells; nicht seine Abilities, Kreaturen in seinen Support Zonen oder Effekte, die keine
//    Spells sind. Technisch das Nach-Fenster `isPostTargetBoardNachReaktion` (Engine `_checkPostTargetBoardNach`): es laeuft am ENDE des Post-Target-Fensters, also
//    NACH allen Reaktionen und VOR dem Effekt, und deckt Zielwahl-, Flaechen- und Schadenswege ab; mit `affectFenster: true` auch die Wirkungen OHNE Zielwahl (`heroAffectWindow`: Heilung, Buff, Status, Anhaenge).
//    Als Spell zaehlt, was `_spellLevelAlsQuelle` als Spell erkennt (Spell-Karte oder `treatedAsSpell`, z. B. Alice).
//    NEGIERTE Treffer zaehlen nicht (Spielgestalter 4.12.2026): Accidental Dodge, Test Flight, Escape Device (Effekt-Immunitaet dieser Aufloesung), eine ganz
//    negierte Quelle (Anti Magic Shield …), eine Umlenkung auf ein anderes Ziel und Helden, die gegen die Quelle unberuehrbar sind (Anti Magic, „unaffected by Spells") — der Held steht dann nicht in `targets`.
//  ③ EINE Heilung je Spell-Aufloesung und Held (ein Spell mit Schaden UND Status trifft den Helden einmal). Geheilt wird ueber `actionHealHero`
//    (Heilsperren, Effekt-Immunitaet dieser Aufloesung und Max-HP gelten wie bei jeder Heilung); bei vollen HP geschieht nichts.
//  ④ Aenderung 4.12.2026 (Balancing): ersetzt die fruehere Klausel „unaffected by the effects of all Mana Spells".
// ═══════════════════════════════════════════

const CARD_NAME = 'Mana-Consuming Blade';
const ATK_BONUS = 10;
const HEAL = 100;

/** Merkt je Spell-Aufloesung (Quellobjekt) und Held, dass die Klinge schon geheilt hat. */
const geheilt = new WeakMap();

/** Der ausgeruestete Held (lebend) — Brettseite `pi`. */
function traeger(engine, inst) {
  const pi = engine.physicalSide(inst);
  const hero = engine.gs.players[pi]?.heroes?.[inst.heroIdx];
  return hero?.name && hero.hp > 0 ? { pi, heroIdx: inst.heroIdx, hero } : null;
}

/** Zaehlt die Quelle als Spell? (Spell-Karte oder Effekt, der als Spell zaehlt.) */
function istSpell(engine, source, info) {
  return !!(source?.name && engine._spellLevelAlsQuelle(source.name, info?.damageType, source) != null);
}

function schluessel(engine, source, inst) {
  return { scope: engine._currentEffectSource || source, key: `${inst.id}` };
}

module.exports = {
  isEquip: true,
  equipOwnSideOnly: true,
  activeIn: ['support'],

  // ── Brett-Reaktion AM ENDE des Post-Target-Fensters: Held wird WIRKLICH von einem Spell getroffen (nicht negiert/umgelenkt) ──
  isPostTargetBoardNachReaktion: true,
  affectFenster: true,   // auch Spell-Wirkungen ohne Zielwahl (Heilung, Buff, Status, Anhaenge)

  postTargetBoardNachCondition(gs, pi, engine, targets, source, inst, info) {
    const t = traeger(engine, inst);
    if (!t) return false;
    if (!istSpell(engine, source, info)) return false;
    if (!targets.some(x => x.type === 'hero' && x.owner === t.pi && x.heroIdx === t.heroIdx)) return false;
    if (!(t.hero.hp < (t.hero.maxHp ?? t.hero.hp))) return false;   // volle HP: nichts zu heilen
    const { scope, key } = schluessel(engine, source, inst);
    const set = scope && typeof scope === 'object' ? geheilt.get(scope) : null;
    return !(set && set.has(key + ':' + t.pi + '-' + t.heroIdx));
  },

  async postTargetBoardNachResolve(engine, pi, targets, source, inst, info) {
    const t = traeger(engine, inst);
    if (!t) return;
    const { scope, key } = schluessel(engine, source, inst);
    if (scope && typeof scope === 'object') {
      let set = geheilt.get(scope);
      if (!set) { set = new Set(); geheilt.set(scope, set); }
      set.add(key + ':' + t.pi + '-' + t.heroIdx);
    }
    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source });
    await engine.actionHealHero({ name: CARD_NAME, owner: t.pi, controller: pi, heroIdx: t.heroIdx, cardInstance: inst }, t.hero, HEAL);
    engine.log('mana_consuming_blade_heal', { player: engine.gs.players[pi]?.username, hero: t.hero.name, spell: source?.name || null });
    engine.sync();
  },

  hooks: {
    onPlay: (ctx) => {
      ctx.grantAtk(ATK_BONUS);
    },

    onGameStart: (ctx) => {
      if ((ctx.card.counters.atkGranted || 0) > 0) return;
      ctx.grantAtk(ATK_BONUS);
    },

    onCardLeaveZone: (ctx) => {
      if (ctx.fromZone !== 'support') return;
      if ((ctx.fromOwner !== ctx.cardOwner && ctx.fromOwner !== ctx.cardHeroOwner) || ctx.fromHeroIdx !== ctx.card.heroIdx || ctx.fromZoneSlot !== ctx.card.zoneSlot) return;   // Styx 28.9.: Brettseite
      ctx.revokeAtk();
    },
  },
};
