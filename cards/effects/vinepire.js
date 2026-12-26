// ═══════════════════════════════════════════
//  CARD EFFECT: "Vinepire"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  Passive lifesteal. The corresponding Hero
//  (Vinepire's host) is healed for HALF of all
//  damage it deals to a SINGLE target the
//  opponent controls — but only when the source
//  is an Attack or a Spell, and only when that
//  Spell/Attack hit exactly one target. AoE /
//  multi-target casts (Flame Avalanche, Rain of
//  Death, etc.) heal nothing — even if they
//  happened to deal lethal damage to the lone
//  surviving opponent target.
//
//  Implementation: dual-hook accumulator.
//    1. `afterDamage` (hero targets) and
//       `afterCreatureDamageBatch` (creature
//       targets) sum host-hero-source Attack/
//       Spell damage to opponent targets into
//       `inst.counters._vinepireOffen`, one entry
//       per spell (array identity of
//       `gs._spellDamageLog` — each spell allocates
//       a fresh array).
//    2. `afterSpellResolved` reads the engine's
//       `damageTargets` (the deduplicated SELECTED
//       target list) and only heals if exactly
//       one target was selected. Buffer is
//       cleared whether or not we heal.
//
//  Why the array-identity reset: a previous
//  spell that gets fully negated never fires
//  `afterSpellResolved`, so its accumulator
//  would otherwise leak into the next spell's
//  heal calculation.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Vinepire';

const SPELL_SCHOOL_ABILITIES = new Set([
  'Destruction Magic', 'Decay Magic', 'Magic Arts',
  'Support Magic', 'Summoning Magic', 'Performance',
]);

function _isAttackOrSpellType(t) {
  if (typeof t !== 'string') return false;
  return t === 'attack' || t.endsWith('_spell');
}

/** Stammt der Schaden vom Wirt? Der Wirt steht auf der BRETTSEITE der Zone (auch ein übernommener Held). */
function _isFromHostHero(engine, source, vinepireInst) {
  return engine.quelleIstHeld(source, engine.physicalSide(vinepireInst), vinepireInst.heroIdx);
}

function _isOpponentHero(target, vinepireInst, gs) {
  if (!target || target.hp === undefined) return false;
  // target is a hero object — find its owner via heroes-array membership.
  for (let p = 0; p < gs.players.length; p++) {
    if ((gs.players[p]?.heroes || []).includes(target)) {
      // Kontrolle statt Seite (Styx 28.9.): wie `heroSideOf`.
      const seite = target.charmedBy ?? target.permaControlBy ?? p;
      return seite !== (vinepireInst.controller ?? vinepireInst.owner);
    }
  }
  return false;
}

function _isOpponentCreature(inst, vinepireInst) {
  if (!inst) return false;
  return (inst.controller ?? inst.owner) !== (vinepireInst.controller ?? vinepireInst.owner);
}

// Sitzungs-Marken fuer die Spell-Damage-Logs. Siehe _merke.
let _spellSessionSeq = 0;
const _spellSessionIds = new WeakMap();
function _spellSessionId(log) {
  let id = _spellSessionIds.get(log);
  if (id === undefined) {
    id = ++_spellSessionSeq;
    _spellSessionIds.set(log, id);
  }
  return id;
}

/**
 * Offene Posten je Spell/Attack: `counters._vinepireOffen` = [{ sid, karte, zug, betrag }]. Mitten in einem Angriff kann derselbe Hero einen weiteren Spell benutzen (Grand Feast, der Folgezauber von
 * Victory Phoenix Cannon): jeder rechnet seinen eigenen Posten ab, der äußere bleibt stehen. Ein negierter Spell meldet sich nie; seine Marke kommt nicht wieder, der Posten verfällt mit dem Zug.
 *
 * ALLGEMEIN: in `inst.counters` gehoeren nur primitive Werte (Schnappschuss per JSON) — darum eine Zahl je Zielprotokoll (WeakMap), nie das Protokoll selbst.
 * Eine Reaction/Surprise des Wirts hat kein eigenes Protokoll: dort steht ihr Auflösungs-Rahmen für den Guss.
 */
const MAX_POSTEN = 8;
function _merke(inst, gs, rahmen, betrag) {
  const log = gs._spellDamageLog;
  if (!log && !rahmen) return;
  const sid = rahmen ? `rx${rahmen.nr}` : _spellSessionId(log);
  const offen = inst.counters._vinepireOffen || (inst.counters._vinepireOffen = []);  // engine-direkt-ok: Merker der Karte an sich selbst
  let e = offen.find(x => x.sid === sid);
  if (!e) {
    e = { sid, karte: rahmen ? rahmen.name : (log._karte || null), zug: gs.turn, betrag: 0 };
    offen.push(e);
    while (offen.length > MAX_POSTEN || offen[0].zug !== gs.turn) offen.shift();
  }
  e.betrag += betrag;
}

/** Nimmt den Posten des gerade aufgelösten Spells heraus (0 = keiner). */
function _abrechnen(inst, gs, ctx) {
  const offen = inst.counters._vinepireOffen;
  if (!offen?.length) return 0;
  const log = gs._spellDamageLog;
  const sid = !ctx.isReaction && log && (log._karte == null || log._karte === ctx.spellName) ? _spellSessionId(log) : null;
  // Eigenes Protokoll gefunden: nur dieser Posten. Sonst alle unter diesem Namen (Reactions haben keins).
  const eigen = sid != null && offen.some(e => e.sid === sid);
  let meine = offen.filter(e => (eigen ? e.sid === sid : e.karte === ctx.spellName));
  if (!meine.length && ctx._alsEffekt) meine = offen.slice(-1);   // Schlag eines Duells/Heldeneffekts: meldet sich gleich nach dem Treffer, unter dem Namen des Heroes
  const rest = offen.filter(e => !meine.includes(e));
  if (rest.length) inst.counters._vinepireOffen = rest;  // engine-direkt-ok: Merker der Karte an sich selbst
  else delete inst.counters._vinepireOffen;
  return meine.reduce((n, e) => n + e.betrag, 0);
}

module.exports = {
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)
  activeIn: ['support'],

  /**
   * CPU summon hint. Vinepire's heal triggers when the HOST hero deals
   * single-target Attack or Spell damage to the opponent, so it's worth
   * essentially nothing on a hero who never casts either. Narrow the
   * CPU's preferred summoner pool to heroes that are plausibly going to
   * fire Attacks or single-target Spells:
   *
   *   • Has any Spell-School ability (Destruction / Decay / Magic Arts /
   *     Support / Summoning Magic / Performance) — a likely Spell caster.
   *   • OR is the top-atk hero on the team — the CPU funnels Attack
   *     cards to the highest-atk caster, so this is the team's de-facto
   *     attacker. Ties on top-atk all qualify.
   *
   * If NO hero matches, the engine falls back to the normal pool so the
   * play isn't blocked outright (the card still lands; it just won't
   * heal until it's moved or the host gains a casting ability).
   */
  cpuPrefersSummonerHero(engine, pi, hi) {
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    const abZones = engine.abilityStapelNamen(pi, hi);
    for (const slot of abZones) {
      if (!slot || slot.length === 0) continue;
      if (SPELL_SCHOOL_ABILITIES.has(slot[0])) return true;
    }
    let topAtk = -Infinity;
    for (const h of (ps.heroes || [])) {
      if (!h?.name || h.hp <= 0) continue;
      if (typeof h.atk === 'number' && h.atk > topAtk) topAtk = h.atk;
    }
    const hostAtk = ps.heroes?.[hi]?.atk;
    return typeof hostAtk === 'number' && hostAtk === topAtk;
  },

  hooks: {
    afterDamage: (ctx) => {
      const inst   = ctx.card;
      const engine = ctx._engine;
      const gs     = engine?.gs;
      if (!gs) return;
      // Erst prüfen, ob der Schaden vom Wirt stammt: fremder Schaden dazwischen (Fireshield, Rückschlag im Duel) hat ein eigenes Protokoll und darf den Puffer nicht leeren.
      if (!_isAttackOrSpellType(ctx.type)) return;
      if (!_isFromHostHero(engine, ctx.source, inst)) return;
      if (!_isOpponentHero(ctx.target, inst, gs)) return;
      // Prefer `realDealt` (HP delta capped at pre-hit HP) over `amount`
      // (post-reduction but pre-overkill-cap) — overkill on a low-HP
      // target shouldn't inflate the heal. Falls back to `amount` for
      // safety if a future damage path forgets to populate realDealt.
      const amt = (ctx.realDealt != null ? ctx.realDealt : ctx.amount) || 0;
      if (amt <= 0) return;
      _merke(inst, gs, engine._rxRahmenFuer?.(ctx.source), amt);
    },

    afterCreatureDamageBatch: (ctx) => {
      const inst   = ctx.card;
      const engine = ctx._engine;
      const gs     = engine?.gs;
      if (!gs) return;
      const entries = ctx.entries || [];
      for (const e of entries) {
        if (!_isAttackOrSpellType(e.type)) continue;
        if (!_isFromHostHero(engine, e.source, inst)) continue;
        if (!_isOpponentCreature(e.inst, inst)) continue;
        // Full negation (Idej Projection, Spectral Armor zero-cap,
        // Anti Magic void) → no actual damage dealt, no heal to
        // accumulate. `e.realDealt` is undefined on cancelled entries
        // (the per-entry damage loop short-circuits before stamping
        // it), so without this gate the fallback to `e.amount` would
        // mistakenly count the would-have-dealt damage as lifesteal.
        if (e.cancelled) continue;
        // `realDealt` is the post-cap HP delta the engine stamps on each
        // entry — overkill capped at pre-hit HP. Falls back to `amount`
        // for safety if the engine ever omits the field.
        const amt = (e.realDealt != null ? e.realDealt : e.amount) || 0;
        if (amt <= 0) continue;
        _merke(inst, gs, engine._rxRahmenFuer?.(e.source), amt);
      }
    },

    afterSpellResolved: async (ctx) => {
      const inst   = ctx.card;
      const engine = ctx._engine;
      const gs     = engine?.gs;
      if (!gs) return;
      // W39a: Auflösung eines FREMDEN Helden (Duel: der zweite Duellant meldet seine Attack zuerst) räumt den Puffer des Wirts nicht ab.
      const seite = engine.physicalSide(inst);
      if ((ctx.heroOwner ?? ctx.casterIdx) !== seite || ctx.heroIdx !== inst.heroIdx) return;
      // Der Posten geht heraus, auch wenn dieser Spell nicht heilt; die Posten anderer (äußerer) Güsse bleiben stehen.
      const pendingHeal = _abrechnen(inst, gs, ctx);
      if (pendingHeal <= 0) return;
      // Single-target gate: AoE / multi-target Spells & Attacks heal
      // nothing per the user's spec, even if they happened to drop
      // damage on a single survivor.
      // Ultimate Destroyer Punch wählt eine Creature und trifft ihren Hero: Schaden bekommt nur EIN Ziel (`einzelzielSchaden`).
      const targets = ctx.damageTargets || [];
      if (targets.length !== 1 && !loadCardEffect(ctx.spellName)?.einzelzielSchaden) return;
      const halfHeal = Math.floor(pendingHeal / 2);
      if (halfHeal <= 0) return;
      const hostHero = gs.players[seite]?.heroes?.[inst.heroIdx];
      if (!hostHero?.name || hostHero.hp <= 0) return;
      const healSource = { name: CARD_NAME, owner: ctx.cardOwner, heroIdx: inst.heroIdx };
      await engine.actionHealHero(healSource, hostHero, halfHeal);
      engine.log('vinepire_heal', {
        owner: ctx.cardOwner, hero: hostHero.name,
        damage: pendingHeal, healed: halfHeal,
      });
    },
  },
};
