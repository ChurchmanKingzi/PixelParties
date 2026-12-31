'use strict';
// ═══════════════════════════════════════════
//  GEMEINSAMER BAUSTEIN: „Jungle Wall" und „Jungle Moat" (Equipment, Kosten 2)
//
//  Wall: „Equip this card to a Hero. The effects of Creatures the controller of the equipped Hero controls that activate when they are defeated are negated."
//  Moat: „Equip this card to a Hero. The effects of Creatures the controller of the equipped Hero controls that would activate when they are summoned activate when
//         they are defeated instead."
//
//  ── „CONTROLLER OF THE EQUIPPED HERO" ───────────────────────────────────
//  Der Text sagt nur „a Hero" (nicht „you control"): die Ausrüstung darf an Helden BEIDER Seiten (Hausvorgabe `equipOwnSideOnly` fehlt bewusst). Wirken tut sie für den
//  KONTROLLEUR des ausgerüsteten Helden (`engine.heroSideOf`), nicht für den Besitzer der Karte — an einem gegnerischen Helden trifft sie dessen Creatures (wie Rain Viola).
//  „Creatures … controls" = Kontrolle der Creature-Instanz (`controller ?? owner`), nicht ihr Platz.
//
//  ── WIE DIE ENGINE ES LIEST (zentral, keine Arbeit pro Creature-Skript) ───
//  • Eine Creature trägt ihren Einsatz-Effekt am Hook `onPlay`, ihren eigenen Todes-Effekt am Hook `onCreatureDeath` (Selbsterkennung `death.instId === ctx.card.id`).
//    `_engine.js` fragt hier an zwei Stellen nach (Zuhörer-Filter in `_runHooksImpl`, Nachlauf in `runHooks`):
//      – Wall: der eigene `onCreatureDeath`-Zuhörer der gefallenen Creature entfällt (`wallSperrtTod`). Andere Karten, die auf „eine Creature fiel" lauschen, sind NICHT betroffen —
//        es geht um die Effekte der gefallenen Creature selbst.
//      – Moat: der `onPlay`-Zuhörer der Creature selbst entfällt beim Beschwören/Platzieren (`moatVerschiebtEinsatz`); stattdessen läuft er, wenn die Creature fällt
//        (`moatTodEinsatz`, nach den Todes-Zuhörern) — auch für Creatures, die VOR dem Moat kamen und ihren Einsatz-Effekt schon hatten (Spielgestalter 4.12.2026: „bekommen
//        diese trotzdem nochmal, wenn sie sterben").
//  • Moat + Wall (beide am Kontrolleur): der Einsatz-Effekt wird zum Todes-Effekt, und den sperrt die Wall — er feuert nie (Lockdown gegen Slime-Decks u. ä.).
//  • Wirksam, solange der Träger lebt (`hp > 0`, wie Great Wall of Deri) und die Karte aufgedeckt in seiner Support Zone liegt.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const WALL = 'Jungle Wall';
const MOAT = 'Jungle Moat';

/** Gibt es eine wirksame Ausrüstung `name`, deren Träger-Kontrolleur `pi` ist? */
function aktiv(engine, name, pi) {
  if (!Number.isInteger(pi)) return false;
  for (const c of engine.cardInstances) {
    if (c.name !== name || c.zone !== 'support' || c.faceDown || !(c.heroIdx >= 0) || engine.istKroneNegiert(c)) continue;   // Crown of The Emperor
    if (!engine.istEquipArtifact(c)) continue;
    const seite = engine.physicalSide(c);
    const held = engine.gs.players[seite]?.heroes?.[c.heroIdx];
    if (!held?.name || !(held.hp > 0)) continue;
    if (engine.heroSideOf(seite, held) === pi) return true;
  }
  return false;
}

const kontrolleur = (inst) => inst.controller ?? inst.owner;

/**
 * Skript-Flag `moatIgnoriert: true`: das `onPlay` der Creature ist KEIN Einsatz-Effekt, sondern stempelt eine Dauerwirkung (Duigno: zweite Aktion, Royal Corgi: Handgröße, Lunatic Golem /
 * Cardinal Beasts: Immunität, War Counselors: Schild, Kings: Zugstempel, Embodiment of Biseria: Frost-Immunität) oder regelt die Beschwörung selbst (Elusive Hind, Plant Golem: Ort beim
 * Gegner; Gigantisaur Chimera, Greatmaw Remora: Preis der Zusatzaktion). Moat lässt es beim Beschwören laufen und holt es beim Tod nicht nach. Neue Creatures dieser Art setzen die Fahne.
 * Mischform (Black Marketeer: „1 per game" + Einsatz-Effekt): `beimEinsatzImmer(engine, inst)` läuft auch, wenn Moat das `onPlay` verschiebt (idempotent schreiben).
 */
function istDauerwirkung(c) {
  try {
    const ov = c.counters?._effectOverride;
    const sc = ov ? loadCardEffect(ov) : c.loadScript();
    return !!sc?.moatIgnoriert;
  } catch { return false; }
}

/** Wall: Soll der EIGENE Todes-Zuhörer dieser Creature entfallen? (`tod` = `hookCtx.creature` des `onCreatureDeath`.) */
function wallSperrtTod(engine, c, tod) {
  if (!tod || tod.instId == null || tod.instId !== c.id) return false;
  if (loadCardEffect(c.name)?.prueftTodsperreSelbst) return false;   // Piggyfied Hero: der Haken räumt auch sein Anhängsel ab, gesperrt ist nur der Schaden (`todEffekteGesperrt`)
  return todEffekteGesperrt(engine, c, tod);
}

/** Ist der eigene Todes-Effekt dieser besiegten Creature gesperrt (Jungle Wall ihres Kontrolleurs, Salt Ray)? */
function todEffekteGesperrt(engine, c, tod = null) {
  if (c._todEffekteGesperrt) return true;   // Salt Ray: „negate any effects that would trigger when that Creature is defeated"
  return aktiv(engine, WALL, tod?.controller ?? kontrolleur(c));
}

/**
 * „When this Creature leaves the board" (Entscheidung 206, Spielgestalter 26.12.2026: „DOCH", Pollution Piranha): wird die Creature dabei BESIEGT, ist auch das ein Todes-Effekt, den die Wall (und
 * Salt Ray) sperrt; geht sie anders vom Brett (Hand, Deck, Barrel Home), gilt er weiter. Skript-Marke `todEffektBeimAbgang: true` an Creatures, deren eigener `onCardLeaveZone` ein solcher
 * EFFEKT ist (Pollution Piranha, Aquanian Orkallion, Chaorc Rider Warg, Shroomasaur); ein bloßes Aufräumen trägt sie nicht.
 */
function wallSperrtAbgang(engine, c, hookCtx) {
  const weg = hookCtx.leavingCard || hookCtx._onlyCard;
  if (weg !== c || hookCtx.fromZone !== 'support' || !loadCardEffect(c.counters?._effectOverride || c.name)?.todEffektBeimAbgang) return false;
  if (!c._deathResolved && (hookCtx.ohneNiederlage || (hookCtx.toZone !== 'discard' && hookCtx.toZone !== 'deleted'))) return false;
  return wallSperrtTod(engine, c, { instId: c.id, controller: kontrolleur(c) });
}

/** Wie wurde sie beschworen? („when summoned via an effect / from your discard pile": Tamed Hell Fox, Thep …) — die einfachen Werte des Einsatz-Kontexts, für den verschobenen Effekt. */
const OHNE_KONTEXT = new Set(['zone', 'heroIdx', 'zoneSlot', 'cardName', 'hookName', '_skipReactionCheck', '_bypassDeadHeroFilter', '_moatTod', '_isMove', '_festeZone']);
function einsatzKontext(hookCtx) {
  const k = {};
  for (const [n, v] of Object.entries(hookCtx)) if (!OHNE_KONTEXT.has(n) && (typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string')) k[n] = v;
  return k;
}

/** Moat: Soll der `onPlay`-Zuhörer dieser Creature beim Einsatz entfallen (er läuft beim Tod)? */
function moatVerschiebtEinsatz(engine, c, hookCtx) {
  if (hookCtx._moatTod || hookCtx._isMove || hookCtx.zone !== 'support' || c.zone !== 'support') return false;
  if (!engine._istKreaturenInstanz(c) || istDauerwirkung(c)) return false;
  c._einsatzKontext = einsatzKontext(hookCtx);   // auch ohne Moat: er kann nach der Beschwörung kommen
  if (!aktiv(engine, MOAT, kontrolleur(c))) return false;
  loadCardEffect(c.name)?.beimEinsatzImmer?.(engine, c);
  return true;
}

/** Moat: die gefallene Creature bekommt ihren Einsatz-Effekt jetzt (nach ihren Todes-Zuhörern); die Wall sperrt ihn. */
async function moatTodEinsatz(engine, tod) {
  if (!tod || tod.instId == null) return;
  const pi = tod.controller;
  if (!aktiv(engine, MOAT, pi)) return;
  const inst = engine.cardInstances.find(c => c.id === tod.instId);
  if (inst?._moatEinsatzGelaufen) return;   // genau einmal je Tod — der Einsatz-Effekt kann die Creature selbst zerstören (Cute Cat)
  if (!inst || !engine._istKreaturenInstanz(inst) || typeof inst.getHook !== 'function' || !inst.getHook('onPlay') || istDauerwirkung(inst)) return;
  if (inst._todEffekteGesperrt) return;   // Salt Ray: Todes-Effekte negiert (auch der verschobene Einsatz)
  if (aktiv(engine, WALL, pi)) {
    engine.log('jungle_wall_negated', { card: inst.name, player: engine.gs.players[pi]?.username });
    return;
  }
  engine.log('jungle_moat_fired', { card: inst.name, player: engine.gs.players[pi]?.username });
  inst._moatEinsatzGelaufen = true;
  // Die Creature stirbt bereits: zerstört/opfert ihr Einsatz-Effekt sie selbst (Cute Cat, Tamed Hell Fox), ist das kein zweiter Tod (`_actionDestroyCardKern`).
  inst._schonZerstoert = true;
  try {
    await engine.runHooks('onPlay', {
      ...(inst._einsatzKontext || {}),
      _onlyCard: inst, playedCard: inst, cardName: inst.name,
      zone: 'support', heroIdx: tod.heroIdx, zoneSlot: tod.zoneSlot,
      _skipReactionCheck: true, _bypassDeadHeroFilter: true, _moatTod: true,
    });
  } finally { delete inst._schonZerstoert; }
  // „delete this Creature" im verschobenen Effekt (Tamed Hell Fox, Tamed Primordium): die besiegte Karte wandert aus der Ablage in den Gelöscht-Stapel.
  if (inst._redirectToDeleted && !inst._reviveAfterDeath) {
    const ps = engine.gs.players[inst.originalOwner ?? inst.owner];
    const i = (ps?.discardPile || []).lastIndexOf(inst.name);
    if (i >= 0) {
      ps.discardPile.splice(i, 1);   // engine-direkt-ok: dieselbe Karte setzt nur den Stapel um (ihr eigenes „delete“ beim Tod), kein Verlassen der Ablage durch einen Effekt
      engine.legeInStapel(ps, 'deleted', inst.name);
      delete inst._redirectToDeleted;
      engine.log('card_deleted', { card: inst.name, from: 'discard', by: inst.name });
    }
  }
}

module.exports = { WALL, MOAT, aktiv, wallSperrtTod, wallSperrtAbgang, todEffekteGesperrt, moatVerschiebtEinsatz, moatTodEinsatz };
