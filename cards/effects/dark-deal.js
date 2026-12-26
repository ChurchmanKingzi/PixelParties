// ═══════════════════════════════════════════
//  CARD EFFECT: "Dark Deal"
//  Spell (Decay Magic Lv1, Reaction)
//
//  „Play this card immediately when your opponent activates the active effect of one of their Creatures
//   that chooses a target. You choose the target of that effect. For that moment only, the Creature is
//   treated as being controlled by you."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Fenster: die Kette um die Aktivierung eines AKTIVEN Kreatureneffekts (`cardType: 'CreatureEffect'`,
//    wie bei Gigantisaur Skull). Nur eine GEGNERISCHE Creature, deren Skript einen Ziel waehlenden Effekt
//    hat (`requiresTarget` ODER Zielwahl-Aufruf im Quelltext — nicht alle Skripte tragen das Kennzeichen), und nur, solange sie aktiv ist
//    (nicht Frozen/Stunned/Negated …).
//  • „You choose the target … treated as controlled by you": fuer die Dauer dieser einen Aktivierung gilt die
//    Creature als von DIR kontrolliert (`engine.beginneDarkDeal`: dieselben Felder wie beim vorueber-
//    gehenden Diebstahl der Deepsea Succubus — Kontext, Zielwahl und „du/Gegner" des
//    Effekts sind die meinen). Das Ende setzt der Server nach dem Effekt zurueck (`engine.beendeDarkDeal`),
//    auch bei Negierung/Fehler; der Stand davor wird wiederhergestellt.
//  • KOSTEN („discard/sacrifice/delete … to …") zahlt, wer aktiviert hat: ich lenke nur den bezahlten Effekt um
//    (`engine.alsAktivierungsZahler` in den Skripten). Die Aktivierung ist in jedem Fall verbraucht.
//  • Der Zauber wird NICHT proaktiv gespielt (`spellPlayCondition` false).
//  • Bild/Klang: `dark_deal` — schwarzer Nebel und Goldmuenzen um die Creature.
// ═══════════════════════════════════════════

const fs = require('fs');
const path = require('path');
const { loadCardEffect, nameToFile } = require('./_loader');

const CARD_NAME = 'Dark Deal';

// „Chooses a target": das Kennzeichen `requiresTarget` fehlt bei etlichen Skripten, die trotzdem ein Ziel waehlen
// lassen — deshalb zusaetzlich der Quelltext (Zielwahl-Aufrufe), je Name gemerkt.
const ZIELWAHL = /prompt(Damage|Effect|Multi)?Target\s*\(|promptTarget\s*\(|promptZonePick|zonePick/;
const _zielCache = new Map();
// Playtest 22.12.2026: entscheidend ist der AKTIVE EFFEKT laut Kartentext, nicht irgendeine Zielwahl im Skript (Beschwörungskosten, On-Summon, Zonenwahl beim Umziehen/Platzieren).
// Diese Creatures ziehen, suchen, platzieren oder treffen alles — sie wählen kein Ziel. Neue Karten können `effektWaehltZiel: true|false` am Modul setzen.
const OHNE_ZIEL = new Set(['Afflicted Pests', 'Afflicted Vermin', 'Cactus Creature', 'Mummy Maker Machine', 'Noble Mummy Guards', 'Baby Spider', 'Candlestick Squire', 'Chaorc Friendly Fireballer',
  'Criminal Monkee', 'Cute Dog', 'Drill Sergeant', 'Ellie, the Class President', 'Embodiment of Aeterna', 'Fun-Fun Circus Clown', 'Gangster Angel', 'Gigantisaur Raptoren', 'Guardian Beast Niu',
  'Mischief Militia - SnowItAll', 'Nimble Monkee', 'Plant Golem', 'Psychic Scout', 'Skeleton Necromancer', 'Sky Archeologist', 'Slave Trader', 'Smug Mastermind Antonia', 'Sparkfly Queen',
  'Hammer Skeleton', 'The Weather Orchestra', 'Super Fan', 'Analyzer from the Cosmic Depths', 'Gatherer from the Cosmic Depths',   // Areas, Attachments, Artifacts und „cards" sind keine Targets (Entscheidung 91)
  'Stellin, the Calm Dictator', 'Swagdri, Forger of Coolness', 'The Root of all Evil', 'Thebinxan War Counselor', 'Thrysh, Robber of Coolness', 'Trident Spirit - Hammer Absorbed', 'Cardinal Beast Xuanwu']);
function waehltZiel(name, script) {
  if (typeof script?.effektWaehltZiel === 'boolean') return script.effektWaehltZiel;
  if (OHNE_ZIEL.has(name)) return false;
  if (script?.requiresTarget) return true;
  if (_zielCache.has(name)) return _zielCache.get(name);
  let ja = false;
  try {
    const file = nameToFile(name);
    const pfad = path.isAbsolute(file) ? file : path.join(__dirname, file.endsWith('.js') ? file : file + '.js');
    ja = ZIELWAHL.test(fs.readFileSync(pfad, 'utf8'));
  } catch { ja = false; }
  _zielCache.set(name, ja);
  return ja;
}

/** „Treated as being controlled by you" ist eine Wirkung AUF die Creature: „unaffected by all / your opponent's cards and effects" (Cardinal Beasts, Golden Wings …) hält sie ab (Spielgestalter 24.12.2026). */
function unbetroffen(engine, inst, pi) {
  const quelle = { name: CARD_NAME, owner: pi, controller: pi };
  return engine.isOmniImmune(inst, quelle) || engine.isOppEffectImmuneFrom(inst, quelle);
}

module.exports = {
  spellVisual: { impact: { type: 'dark_deal' }, impactMs: 260 },

  isReaction: true,

  /** Nur als Reaktion. */
  spellPlayCondition() { return false; },

  reactionCondition(gs, pi, engine, chainCtx) {
    if (!engine || !chainCtx?.chain || chainCtx.chain.length < 1) return false;
    const initial = chainCtx.chain.find(l => l.isInitialCard);
    if (!initial || initial.cardType !== 'CreatureEffect') return false;
    if (initial.owner === pi) return false;
    // Liegt schon ein eigenes Dark Deal unbeantwortet in der Kette, brächte ein zweites nichts.
    const meins = chainCtx.chain.findLastIndex(l => l.cardName === CARD_NAME && l.owner === pi);
    if (meins >= 0 && !chainCtx.chain.slice(meins + 1).some(l => l.owner !== pi)) return false;
    const ctx = gs._creatureEffectActivationContext;
    const inst = ctx?.activatingInst;
    if (!inst || inst.zone !== 'support') return false;
    if (inst.stolenBy === pi || inst._darkDealVon != null) return false;       // schon von mir kontrolliert
    const effekt = inst.counters?._effectOverride || inst.name;   // Biomancy Token, Sparrows Potion-Creatures, Kopien: der Effekt steht nicht unter dem Kartennamen
    const script = loadCardEffect(effekt);
    if (!script?.onCreatureEffect || !waehltZiel(effekt, script)) return false;   // „chooses a target"
    if (engine.isCreatureEffectSuppressed(inst)) return false;
    return !unbetroffen(engine, inst, pi);
  },

  resolve: async (engine, pi, selectedIds, validTargets, chain, chainIdx) => {
    const gs = engine.gs;
    const inst = gs._creatureEffectActivationContext?.activatingInst;
    if (!inst || inst.zone !== 'support' || unbetroffen(engine, inst, pi)) {
      engine.log('reaction_fizzle', { card: CARD_NAME, reason: 'creature gone' });
      return false;
    }
    engine._broadcastEvent('play_zone_animation', {
      type: 'dark_deal', owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
    });
    await engine._delay(1100);
    // Ab jetzt gehoert die Aktivierung mir: Zielwahl, „du" und „Gegner" des Effekts sind meine Seite.
    engine.log('dark_deal', { player: gs.players[pi]?.username, creature: inst.name });
    engine.beginneDarkDeal(inst, pi);
    engine.reaktionTrifft(inst);
    return true;
  },
};
