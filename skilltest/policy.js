'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SKILL TEST — STANDARD-POLICY DES BOTS
//
//  Alles, was der Bot WÄHLT, steht hier und liest seine Gewichte aus
//  einem Profil (`weights`). Das Lernsystem (skilltest/learn/) ersetzt
//  nur die Gewichte und die gelernten Kartenwerte, nie den Code.
//
//  Der Bot spielt über dieselben Wege wie ein Mensch:
//   • Basisangriff / Hero-Effekt / Creature-Effekt (Akteur-Aktionen)
//   • Handkarten: Zauber & Angriffe, Creatures (verbrauchen den Zug),
//     Artifacts & Surprises (frei, Main Phase)
//  Welche Aktion zuerst kommt, entscheidet `score`: Standard-Neigung
//  (Gewichte) + gelernter Kartenwert (`playValue`) + Neugier (UCB).
// ═══════════════════════════════════════════════════════════════════
const rounds = require('./rounds');
const { getCardDB } = require('../cards/effects/_card-db');

const profileMod = () => require('./learn/profile');
const FOCUS_BONUS = 40;             // Aufschlag für Ziele des vom Lookahead gewählten Gegners (größer als alle Heuristik-Unterschiede)
const MAX_PROMPT_REPEATS = 24;     // so oft darf EINE Karte in einer Aktion denselben freiwilligen Ziel-Prompt stellen

const DEFAULT_WEIGHTS = {
  aggression: 1.0,          // wie bereitwillig angreifen statt Effekte zu nutzen
  lowestHp: 0.0,            // Vorliebe für Ziele mit wenig HP (ausgeliefert: 0 — „zuerst die Schwachen“ verliert gegen „zuerst die Gefährlichen“)
  killBonus: 1.0,           // Vorliebe für tödliche Treffer
  focusLeader: 1.5,         // >0: stärkste Gegner bevorzugen; <0: Schwache
  heroEffect: 0.6,          // Neigung, aktive Hero-Effekte zu nutzen
  heroEffectEdge: 5,        // Aufschlag auf Hero-Effekte (kosten den Zug, nicht den Hero; Basisangriff ≈ 7–8). 0 = wie bis 8.10., als sie kaum zum Zug kamen
  creatureEffect: 0.8,      // Neigung, Creature-Effekte zu nutzen
  spell: 1.5,               // Neigung, Handzauber/-angriffe zu spielen (ausgeliefert: 1,5 — zweimal gemessen +1,2…1,7 Punkte Siegquote)
  summon: 0.9,              // Neigung, Creatures zu beschwören
  equip: 1.0,               // Neigung, Artifacts auszurüsten (frei)
  potion: 1.0,              // Neigung, Tränke zu trinken (frei)
  abilityPlay: 1.0,         // Neigung, Abilities von der Hand an Helden zu legen (frei, einmal je Held und Round)
  abilityUse: 0.8,          // Neigung, aktive Ability-Effekte zu nutzen (kostet die Aktion des Helden)
  freeAbility: 1.0,         // Neigung, FREIE Ability-Effekte zu nutzen (Leadership, Alchemy, Charme …); 0 = nie (Vergleichsmessung; bis 8.10. liefen sie nie)
  drawValue: Number.isFinite(parseFloat(process.env.PP_ST_DRAW_VALUE)) ? parseFloat(process.env.PP_ST_DRAW_VALUE) : 20,   // Wert einer gezogenen Karte in Punkten der Stellungsbewertung (siehe sideValue)
  reactEager: 1.0,          // Neigung, Reaktionen (Hand, Surprise, Held) auszulösen, wenn die Karten-Heuristik sie erlaubt
  lookahead: 1.0,           // Vielfaches der Rollouts des Lookaheads (skilltest/mcts.js); 0 = der Sitz sucht nie. Wird nicht evolviert.
  healBias: 1.0,            // wie stark Heilung/Buffs bei Verletzten bevorzugt werden
  friendlyFire: 1.0,        // 0 = nie eigene Ziele bei feindlichen Karten (1 = Standard-Vermeidung)
  learned: 1.0,             // Gewicht des gelernten Kartenwerts
  explore: 0.4,             // Neugier auf selten ausprobierte Karten (UCB)
  // Aufbau (Vorbereitung):
  keepCards: 4,             // Obergrenze: so viele Handkarten behält der Bot höchstens, der Rest geht in den Recycler
  keepBias: 0.0,            // verschiebt die Schwelle „behalten gegen recyceln" (> 0: eher behalten, < 0: eher recyceln; Einheit: Platzierungsgüte)
  heroHp: 1.0,              // Gewicht der Helden-HP bei der Heldenwahl
  heroAtk: 2.0,             // Gewicht des Helden-ATK bei der Heldenwahl
  // Informierte Zielwahl im Kampf (siehe `targetInfo`/`chooseTargets`). Die Ziele, die der Bot bekommt, tragen keine HP; `tgtModel: 0` ist die
  // bisherige Wahl (praktisch: irgendein Gegner, Helden etwas bevorzugt), `1` liest HP, Angriffswert und Zustand aus dem Spielstand.
  tgtModel: 1,              // 0 = bisherige Zielwahl, 1 = informiert
  tHero: 0,                 // Aufschlag für Helden gegenüber Kreaturen (Helden sind Akteure: ihr Tod nimmt dem Gegner Aktionen)
  tTempo: 0,                // Aufschlag für Helden, die in dieser Round noch nicht gehandelt haben (treffen, bevor sie handeln)
  tThreat: 4,               // Aufschlag je 100 Angriffswert des Ziels
  tElim: 0,                 // Aufschlag, wenn der Treffer den LETZTEN Helden des Spielers besiegt (Ausscheiden)
  tOverkill: 0,             // Abschlag für verschwendeten Schaden (Treffer weit über den HP des Ziels)
  tStick: 0,                // Aufschlag für den Spieler, den dieser Sitz zuletzt gewählt hat (Fokus halten); negativ = streuen
  sAtk: 3,                  // Stärke eines Spielers (für focusLeader) = Helden-HP + sAtk × Helden-ATK; 0 = nur HP
  cLow: 0,                  // Gewicht der Wenig-HP-Vorliebe für KREATUREN als Ziel (Helden: lowestHp voll); 0 = HP von Kreaturen locken nicht
  cKill: 0,                 // Gewicht des Tötungs-Aufschlags für Kreaturen (Helden: killBonus voll)
  // Reihenfolge der Aktionen im Kampf (siehe `actionBonus`): was zuerst gespielt wird, wirkt vor den Zügen der anderen.
  aDmg: 1,                  // Aufschlag je 100 geschätzten Schaden einer Angriffs-/Zauber-Aktion (stärkste Treffer zuerst)
  aKill: 3,                 // Aufschlag, wenn die Aktion einen gegnerischen Helden besiegen kann (ein letzter Held zählt anderthalbfach)
  aHeal: 0,                 // Aufschlag für Heil-/Schutz-Aktionen, je fehlendem Anteil der HP der eigenen Helden
};

/**
 * Ausgelieferte Kampf-Zielwahl und Aktionsreihenfolge (Messung auf Sieg, gepaart, 480 Partien je Vergleich; docs/skilltest-night/win-tuning.md):
 * zuerst die Stärksten und Gefährlichsten treffen (Helden-HP + 3 × ATK), nie „zuerst die Schwachen“, Tötungen und die stärksten Treffer zuerst.
 * Gegen die gelernten Live-Personas +10,2 Prozentpunkte Siegquote (z 5,4); spielen alle CPUs so, bleibt der Stil gegen abweichende Spieler
 * mindestens ebenbürtig (+1,7 Punkte). Die gelernten Personas überschreiben diese Werte NICHT mehr (`shipped`): ihre Zielwahl war auf Platzierung
 * gezüchtet, nicht auf Sieg, und neigte zu „Schwächste zuerst“ (lowestHp Ø 1,46).
 */
const SHIPPED_TARGETING = { tgtModel: 1, lowestHp: 0, killBonus: 1, focusLeader: 1.5, tThreat: 4, aKill: 3, aDmg: 1, sAtk: 3, spell: 1.5 };
/** Gewichte einer Persona mit der ausgelieferten Zielwahl (für CPU-Sitze im Live-Spiel und in der Simulation). */
function shipped(w) { return Object.assign({}, w, SHIPPED_TARGETING); }

function weightsOf(room, seat) {
  const st = room.gameState.skillTest;
  return Object.assign({}, DEFAULT_WEIGHTS, (st.botWeights && st.botWeights[seat]) || {});
}

/** Gelerntes Profil — `null` für Sitze, die ohne Profil spielen sollen (Vergleichsläufe, `st.noProfile`). */
function profile(room, seat) {
  try {
    const st = room && room.gameState && room.gameState.skillTest;
    if (st && st.noProfile && st.noProfile.includes(seat)) return null;
    return require('./learn/profile').get();
  } catch { return null; }
}

// ── Karten-Hilfen ──────────────────────────────────────────────────
const _bene = new Map();
/** Hilft die Karte eher den EIGENEN Zielen (Heilung, Schutz, Buff) statt zu schaden? Aus dem Kartentext geschätzt. */
function isBeneficial(cardName) {
  if (_bene.has(cardName)) return _bene.get(cardName);
  const c = getCardDB()[cardName];
  const t = ((c && c.effect) || '').toLowerCase();
  const good = /\b(heal|restore|revive|protect|shield|immune|immunity|cleanse|remove (all )?(negative )?status|gain \d+|\+\d+ (atk|attack|hp|max)|increase|boost|buff)\b/.test(t);
  const bad = /\b(damage|destroy|delete|deal|opponent|enemy|freeze|stun|burn|poison|discard|steal|bound|negate)\b/.test(t);
  const v = good && !bad;
  _bene.set(cardName, v);
  return v;
}

// ── Ziehen ist immer etwas wert ────────────────────────────────────
// Eine gezogene Karte ändert die Stellung (Helden, Creatures, Gold) nicht — ohne eigenen Wert sähen Draw-Karten für das Lernen und den
// Lookahead wertlos aus und würden nie gespielt. Darum zählt jede gezogene Karte (netto: Mulligan ersetzt nur, siehe engine-ext.installDraws)
// als Stellungsgewinn. Maßstab: eine durchschnittliche Kartenwirkung bringt ~30–40 Punkte (Spielwerte des Profils, PLAY_VALUE_SCALE 40),
// eine gezogene Karte braucht noch eine Aktion zum Spielen → rund die Hälfte. Per Umgebungsvariable für Messreihen verstellbar.
const DRAW_VALUE_DEFAULT = 20;
const drawValue = () => { const v = parseFloat(process.env.PP_ST_DRAW_VALUE); return Number.isFinite(v) ? v : DRAW_VALUE_DEFAULT; };
/** Grundwert des Ziehens für die Bewertung DIESES Sitzes: sein Kampfgewicht `drawValue` (Messreihen), sonst der Standard. */
function drawValueOf(engine, seat) {
  const st = engine && engine.gs && engine.gs.skillTest, w = st && st.botWeights && st.botWeights[seat];
  return w && Number.isFinite(w.drawValue) ? w.drawValue : drawValue();
}
/** Wie viele Karten zieht diese Karte beim Spielen ungefähr (netto)? Nur für die Vorgabe vor den ersten Beobachtungen. */
const DRAW_COUNT = { 'Haste': 3, 'Supply Chain': 2, 'Wheels': 2, 'Elixir of Quickness': 3, 'Heart of the Mountain': 2, 'Alchemy': 1,
  'Horn in a Bottle': 1, 'Staff of Uncontrollable Destruction': 1, 'Ice Sculpture Garden': 1, 'Rainbow\'s Arrow': 2 };
const PLAY_SCALE = 40;                                      // = learn/train.js PLAY_VALUE_SCALE (Punkte Stellungsgewinn je Wertpunkt der Policy)
const DRAW_PRIOR_K = 5;                                     // so viele Beobachtungen wiegt die Vorgabe
/** Vorgabe (Wertpunkte der Policy) für Karten, die Karten ziehen; 0 für alle anderen. */
function drawPrior(cardName, dv) { const n = DRAW_COUNT[cardName]; return n ? n * (dv != null ? dv : drawValue()) / PLAY_SCALE : 0; }

/** Stellungswert eines Sitzes: Heroes, Creatures, Gold, gezogene Karten. Grundlage der gelernten Spielwerte. */
function sideValue(engine, seat, dv) {
  const gs = engine.gs, ps = gs.players[seat];
  if (!ps) return 0;
  const db = getCardDB();
  let v = 0;
  for (const h of ps.heroes || []) if (h && h.name && h.hp > 0) v += h.hp + (h.atk || 0);
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || (inst.controller ?? inst.owner) !== seat) continue;
    const cd = db[inst.name];
    if (!cd || cd.cardType !== 'Creature') continue;
    const hp = (inst.counters && (inst.counters.currentHp ?? inst.counters.maxHp)) ?? cd.hp ?? 0;
    v += 0.6 * hp;
  }
  v += 0.2 * (ps.gold || 0);
  v += (dv != null ? dv : drawValue()) * (ps._stDrawn || 0);
  return v;
}

/** Relative Stellung: eigener Wert minus Mittel der lebenden Gegner (ausgeschiedene zählen nicht). */
function stateValue(engine, seat) {
  const gs = engine.gs, st = gs.skillTest, dv = drawValueOf(engine, seat);
  const others = gs.players.map((_, i) => i).filter(i => i !== seat && !(st && st.eliminated.includes(i)));
  const mean = others.length ? others.reduce((a, i) => a + sideValue(engine, i, dv), 0) / others.length : 0;
  return sideValue(engine, seat, dv) - mean;
}

/** Schlüssel für gelernte Aktionswerte. */
function cardKey(kind, name) { return kind + ':' + name; }

/** Gelernter Bonus + Neugier für einen Aktionsschlüssel. */
function learnedBonus(prof, w, key, prior = 0) {
  if (!prof) return w.explore * 1.0 + prior;
  const e = prof.playValue && prof.playValue[key];
  const n = e ? e.n : 0;
  const total = (prof.totals && prof.totals.plays) || 0;
  const mean = ((n > 0 ? e.sum : 0) + DRAW_PRIOR_K * prior) / (n + (prior ? DRAW_PRIOR_K : 0) || 1);
  const ucb = total > 0 ? Math.sqrt(2 * Math.log(total + 1) / (n + 1)) : 1;
  return w.learned * Math.max(-4, Math.min(4, mean)) + w.explore * Math.min(2, ucb);
}

// ── Zielwahl ───────────────────────────────────────────────────────
/**
 * Opferwahl der Engine (`resolveSacrificeCost`): unter allen Teilmengen, die Anzahl, Mindest-Max-HP, Mindest-Level und die Pflicht
 * „mindestens ein Opfer von Hero X" erfüllen, die mit den geringsten Kosten (Max-HP + Level). Keine gültige → [] (die Engine bricht ab).
 * Ohne diese Regel wählte die allgemeine Zielwahl irgendwelche Kreaturen, die Engine fragte endlos neu (Dragon Pilot, Nachttraining).
 */
function chooseTribute(cands, config, seat) {
  const meta = (t) => t._meta || {};
  const list = cands.slice(0, 14);
  const minCount = Math.max(1, config.minRequired || 1), maxCount = config.maxTotal != null ? config.maxTotal : list.length;
  const owner = config.mustIncludeFromHeroOwner != null ? config.mustIncludeFromHeroOwner : seat;
  const fromHero = (t) => config.mustIncludeFromHeroIdx != null && (t.heroIdx ?? (t.cardInstance && t.cardInstance.heroIdx)) === config.mustIncludeFromHeroIdx
    && ((t.owner ?? (t.cardInstance && (t.cardInstance.controller ?? t.cardInstance.owner))) ?? seat) === owner;
  let best = null, bestCost = Infinity;
  for (let mask = 1; mask < (1 << list.length); mask++) {
    let n = 0, hp = 0, lvl = 0, cost = 0, must = config.mustIncludeFromHeroIdx == null;
    for (let i = 0; i < list.length; i++) {
      if (!(mask & (1 << i))) continue;
      n++; const m = meta(list[i]); hp += m.maxHp || 0; lvl += m.level || 0; cost += (m.maxHp || 0) + 60 * (m.level || 0);
      if (!must && fromHero(list[i])) must = true;
    }
    if (n < minCount || n > maxCount || !must) continue;
    if (config.minSumMaxHp && hp < config.minSumMaxHp) continue;
    if (config.minSumLevel && lvl < config.minSumLevel) continue;
    if (cost < bestCost) { bestCost = cost; best = mask; }
  }
  if (best == null) return [];
  return list.filter((_, i) => best & (1 << i)).map(t => t.id);
}

// ── Informierte Zielwahl ───────────────────────────────────────────
/** Zustand eines Ziels aus dem Spielstand (die Zielobjekte der Prompts tragen keine HP). `null`, wenn nicht lesbar. */
function targetInfo(engine, seat, t) {
  const gs = engine.gs, st = gs.skillTest || {};
  const owner = t.owner != null ? t.owner : seat;
  if (t.type === 'hero') {
    const ps = gs.players[owner], h = ps && ps.heroes && ps.heroes[t.heroIdx];
    if (!h || !h.name || !(h.hp > 0)) return null;
    const living = (ps.heroes || []).filter(x => x && x.name && x.hp > 0).length;
    const s = h.statuses || {};
    return { kind: 'hero', owner, hp: h.hp, maxHp: h.maxHp || h.hp, atk: h.atk || 0, living, last: living <= 1,
      exhausted: !!(st.exhaustedHeroes || {})[owner + ':' + t.heroIdx], incapacitated: !!(s.frozen || s.stunned || s.webbed || s.bound) };
  }
  if ((t.type === 'equip' || t.type === 'creature') && t.cardInstance) {
    const inst = t.cardInstance, c = inst.counters || {}, cd = getCardDB()[inst.name] || {};
    const maxHp = c.maxHp ?? cd.hp ?? 0;
    return { kind: 'creature', owner, hp: c.currentHp ?? maxHp, maxHp, atk: 0, living: 0, last: false, exhausted: false, incapacitated: false };
  }
  return null;
}

const _dmgText = new Map();
/** Schaden des gerade ausgeführten Zugs (für „tödlich?"/Überschaden): Basisangriff = ATK des Helden; Karten mit „deal N damage" im Text; sonst unbekannt (`null`). */
function estimateDamage(engine, cardName, atkOverride) {
  const st = engine.gs.skillTest || {}, a = st.acting;
  const h = a && !a.creature ? engine.gs.players[a.seat] && engine.gs.players[a.seat].heroes[a.hi] : null;
  const atk = atkOverride != null ? (atkOverride || null) : (h && h.atk ? h.atk : null);
  if (!cardName || cardName === 'Attack') return atk;
  if (!_dmgText.has(cardName)) {
    const cd = getCardDB()[cardName], t = (cd && cd.effect) || '';
    const m = /deals?\s+(\d+)\s+damage/i.exec(t);
    _dmgText.set(cardName, m ? { n: +m[1] } : (/\battack stat\b|\battack of the (user|hero)\b/i.test(t) ? { atk: true } : null));
  }
  const d = _dmgText.get(cardName);
  return d ? (d.atk ? atk : d.n) : null;
}

// ── Reihenfolge der Aktionen ───────────────────────────────────────
/** Kann ein Treffer von `dmg` einen gegnerischen Helden besiegen? 0 = nein, 1 = ja, 1.5 = ja und es wäre der letzte Held seines Spielers. */
function killReach(engine, seat, dmg) {
  const gs = engine.gs, st = gs.skillTest || {};
  let best = 0;
  gs.players.forEach((ps, o) => {
    if (o === seat || (st.eliminated || []).includes(o)) return;
    const alive = (ps.heroes || []).filter(h => h && h.name && h.hp > 0);
    for (const h of alive) if (h.hp <= dmg) best = Math.max(best, alive.length <= 1 ? 1.5 : 1);
  });
  return best;
}

/** Anteil fehlender HP der eigenen Helden (0 … 1; der schlimmste Held zählt). */
function missingHpRatio(engine, seat) {
  let worst = 0;
  for (const h of (engine.gs.players[seat].heroes || [])) if (h && h.name && h.hp > 0 && h.maxHp) worst = Math.max(worst, 1 - h.hp / h.maxHp);
  return worst;
}

/** Zuschlag auf den Rang einer Aktion nach Lage: Schaden, Tötungsmöglichkeit, Heilbedarf. */
function actionBonus(engine, seat, w, dmg, beneficial) {
  let b = 0;
  if (dmg && !beneficial) {
    if (w.aDmg) b += w.aDmg * dmg / 100;
    if (w.aKill) b += w.aKill * killReach(engine, seat, dmg);
  }
  if (beneficial && w.aHeal) b += w.aHeal * 6 * missingHpRatio(engine, seat);
  return b;
}

// ── Verträge der Kartenskripte (dieselben wie im Duell) ─────────────
/** `cpuPlayVeto` der Karte gegen EINEN Gegner (`gegner`) bzw. gegen alle: wahr, wenn sie sich gegen keinen lohnt. */
function cardVeto(engine, seat, name, hi, gegner = null) {
  const script = name && scriptOf(name);
  if (!script || typeof script.cpuPlayVeto !== 'function') return false;
  const lohnt = () => !attempt(() => script.cpuPlayVeto(engine, seat, hi == null ? -1 : hi, { additional: hi == null }));
  return !engine.gegnerMit(seat, (s) => (gegner == null || s === gegner) && lohnt());
}
/** `cpuShouldUseHeroEffect` des Heroes: lohnt sich sein Effekt gegen irgendeinen Gegner? */
function heroEffectWanted(engine, seat, name, hi) {
  const script = scriptOf(name);
  if (!script || typeof script.cpuShouldUseHeroEffect !== 'function') return true;
  return engine.gegnerMit(seat, () => attempt(() => script.cpuShouldUseHeroEffect(engine, seat, hi), true));
}

/** Attachment, das seinem Hero schadet: gehört an einen Gegner, nie an den eigenen. */
function isCurse(c) {
  const t = (c && c.effect) || '';
  return !!c && c.subtype === 'Attachment' && (/\b(?:treated|counts) as a negative status effect/i.test(t)
    || /attach this card to (?:a Hero your opponent controls|1 of your opponent's Heroes)/i.test(t) || /that Hero takes \d+ damage/i.test(t));
}

/**
 * Nähme dieses Ziel den Schaden gar nicht (übernommen, versteinert, abgetaucht, „cannot take any damage" …)? Dieselben Auskünfte wie der Schadenspfad der Engine; nur sicherer
 * Schutz, keine Reactions des Gegners.
 */
function nimmtKeinenSchaden(engine, seat, t, config, cardName) {
  const a = (engine.gs.skillTest || {}).acting, hi = a && a.seat === seat && a.hi != null ? a.hi : -1;
  const cd = getCardDB()[cardName], hart = !!(scriptOf(cardName) || {}).damageCannotBeReducedOrNegated;
  const quelle = { name: cardName || 'Attack', owner: seat, controller: seat, heroIdx: hi };
  const typ = config.damageType || (!cd || cd.cardType === 'Attack' ? 'attack' : cd.cardType === 'Spell' ? 'destruction_spell' : cd.cardType === 'Creature' ? 'creature' : 'other');
  return attempt(() => {
    if (t.type === 'hero') return engine.heroTakesNoDamageFromSource(t.owner, t.heroIdx, quelle, typ, hart ? { cannotBeNegated: true, cannotBeReduced: true } : {});
    const inst = t.cardInstance || engine.zielKreatur(t);
    return !!inst && require('../cards/effects/_kreaturen-bilanz').schutzAnteil(engine, quelle, inst, 'damage', { amount: config.baseDamage || 1, damageType: typ, sourceOwner: seat, gerichtet: true, nurSicher: true, trueDamage: hart }).faktor === 0;
  });
}

/** Zielwahl: Gegner (Seiten ≥ 0 außer dem eigenen Sitz), niedrige HP, tödliche Treffer; Heil-/Buff-Karten wählen eigene Ziele. */
function chooseTargets(engine, seat, validTargets, config, base) {
  if (!validTargets || !validTargets.length) return [];
  const w = weightsOf(engine.room, seat);
  // Eigene Karten-Antworten (cpuResponse) haben Vorrang: sie kennen die Regel der Karte.
  const cardName = config.source || config.title;
  // Freiwillige „erneut"-Prompts: nach einigen Wiederholungen derselben Karte in EINER Aktion abbrechen (verhindert Endlosschleifen) — noch VOR der Karten-Antwort,
  // sonst umgeht eine `cpuResponse` den Schutz (Garius: Opferwahl immer gültig, Galerie-Abbruch führt zurück zur Opferwahl).
  if (cardName && config.cancellable) {
    const counts = engine._stPromptCounts || (engine._stPromptCounts = {});
    const key = seat + ':' + cardName;
    if ((counts[key] = (counts[key] || 0) + 1) > MAX_PROMPT_REPEATS) return [];
  }
  if (cardName) {
    try {
      const { loadCardEffect } = require('../cards/effects/_loader');
      const script = loadCardEffect(cardName);
      if (script && script.cpuResponse) {
        const r = script.cpuResponse(engine, 'effectTarget', { validTargets, config, playerIdx: seat });
        if (r !== undefined) return r;
      }
    } catch { /* weiter mit der Heuristik */ }
  }
  // Opferwahl mit Bedingungen (Mindest-Max-HP, Mindest-Level, „mindestens ein Opfer von Hero X"): eine gültige, möglichst billige Teilmenge wählen.
  if (config.minSumMaxHp || config.minSumLevel || config.mustIncludeFromHeroIdx != null) {
    const tribute = chooseTribute(validTargets.filter(t => !t.ineligible), config, seat);
    if (tribute) return tribute;
  }
  // Schaden, den der Bot unter EIGENEN Zielen verteilen muss (Pflichtschaden, Rückstoß): dieselbe Regel wie im Duell.
  const eigen = require('../cards/effects/_cpu-eigenschaden').wahl(engine, seat, validTargets, config);
  if (eigen) return eigen;
  // Eine reine Auswahl unter eigenen Zielen zu einer Heil-Karte ist eine Heilung, auch wenn ihr Text noch Kosten nennt (Magic Cobalt: „discard a card").
  const nurEigene = validTargets.every(t => (t.owner != null ? t.owner : seat) === seat);
  const bene = !!(config.isHealing || config.isHeal) || (!!cardName && (isBeneficial(cardName) || (nurEigene && /\bheal\b/i.test((getCardDB()[cardName] || {}).effect || ''))));
  const st = engine.gs.skillTest;
  const focus = engine._stFocus && engine._stFocus.by === seat ? engine._stFocus : null;
  if (engine._stActing === seat && validTargets.some(t => (t.owner != null ? t.owner : seat) !== seat)) engine._stTargetPrompts = (engine._stTargetPrompts || 0) + 1;   // Zielwahl unter Gegnern kam vor
  // Schadenswahl: gegen Schaden immune Gegner nur, wenn nichts anderes bleibt; eine abbrechbare Wahl lässt er dann liegen.
  const schaden = !bene && (config.baseDamage > 0 || config.damage > 0 || (!!config.damageType && !['status', 'none'].includes(config.damageType)) || estimateDamage(engine, cardName) > 0);
  if (schaden) {
    const gegner = validTargets.filter(t => !t.ineligible && (t.owner != null ? t.owner : seat) !== seat);
    const immun = new Set(gegner.filter(t => (t.type === 'hero' || t.type === 'equip' || t.type === 'creature') && nimmtKeinenSchaden(engine, seat, t, config, cardName)));
    if (immun.size) {
      if (immun.size < gegner.length) validTargets = validTargets.filter(t => !immun.has(t));
      else if (config.cancellable) return [];
    }
  }
  const strength = (i) => (engine.gs.players[i].heroes || []).reduce((a, h) => a + (h && h.name && h.hp > 0 ? h.hp + w.sAtk * (h.atk || 0) : 0), 0);
  const scored = validTargets.filter(t => !t.ineligible).map(t => {
    const ownerSeat = t.owner != null ? t.owner : seat;
    const enemy = ownerSeat !== seat;
    let score;
    if (bene) {
      score = enemy ? -10 * (w.friendlyFire > 0 ? 1 : 0.2) : 10;
      const inf = enemy ? null : targetInfo(engine, seat, t);                    // die Zielobjekte tragen keine HP
      const hp = inf ? inf.hp : null, mx = inf ? inf.maxHp : null;
      if (!enemy && hp != null && mx) score += w.healBias * 6 * (1 - hp / Math.max(1, mx));
    } else {
      score = enemy ? 10 : -10 * (w.friendlyFire > 0 ? w.friendlyFire : 0.1);
      if (enemy) {
        if (st && st.eliminated.includes(ownerSeat)) score -= 4;                 // ausgeschiedene Spieler: Creatures nur nachrangig
        score += w.focusLeader * (strength(ownerSeat) / 200);
      }
      const inf = w.tgtModel > 0 && enemy ? targetInfo(engine, seat, t) : null;
      const hp = inf ? inf.hp : (t.hp ?? t.currentHp ?? null);
      const dmg = inf ? estimateDamage(engine, cardName) : (config.damage || null);
      // Informiert: HP- und Tötungs-Terme gelten für Helden voll, für Kreaturen nur skaliert (cLow/cKill) — sonst lockt jede 20-HP-Kreatur mehr als ein Held.
      const hpScale = inf && inf.kind === 'creature' ? w.cLow : 1, killScale = inf && inf.kind === 'creature' ? w.cKill : 1;
      if (hp != null) {
        score += hpScale * w.lowestHp * (200 / Math.max(20, hp));
        if (dmg && hp <= dmg) score += killScale * w.killBonus * 3;               // tödlicher Treffer
      }
      if (inf) {
        if (inf.kind === 'hero') {
          score += w.tHero;
          if (!inf.exhausted && !inf.incapacitated) score += w.tTempo;
          score += w.tThreat * (inf.atk / 100);
          if (dmg && hp <= dmg && inf.last) score += w.tElim;
        }
        if (dmg && dmg > hp) score -= w.tOverkill * 4 * Math.min(1, (dmg - hp) / dmg);
        if (st && st.lastTarget && st.lastTarget[seat] === ownerSeat) score += w.tStick;
      }
    }
    if (t.type === 'hero') score += 2;
    // Lookahead (mcts.js): „Fokus" auf die Ziele EINES Gegners — als Planvariante der Suche, nicht als Dauerregel
    if (focus && ownerSeat === focus.seat && enemy && !bene) score += FOCUS_BONUS;
    return { id: t.id, t, richtig: enemy !== bene, score: score + Math.random() * 0.5 };
  }).sort((a, b) => b.score - a.score);
  const minNeeded = Math.max(config.cancellable ? 0 : 1, config.minRequired || 0);
  const obergrenze = config.maxTotal ?? config.selectCount;
  const maxAllowed = obergrenze ?? scored.length;
  const count = Math.min(Math.max(minNeeded, 1), maxAllowed, scored.length);
  let chosen = scored.slice(0, count).map(s => s.id);
  // „Up to N targets": so viele wie möglich, aber nur auf der richtigen Seite (Schaden beim Gegner, Hilfe bei sich). Die Engine baut die regelkonforme Auswahl.
  const richtig = scored.filter(s => s.richtig);
  const voll = Math.min(obergrenze ?? 1, richtig.length);
  if (voll > count) {
    const mehr = attempt(() => engine.baueZielAuswahl(richtig.map(s => s.t), config, voll), null);
    if (Array.isArray(mehr) && mehr.length > count) chosen = mehr.map(x => (x && x.id != null ? x.id : x));
  }
  if (w.tgtModel > 0 && !bene && st && chosen.length) {
    const first = validTargets.find(t => t.id === chosen[0]);
    const o = first && first.owner != null ? first.owner : null;
    if (o != null && o !== seat) (st.lastTarget || (st.lastTarget = {}))[seat] = o;
  }
  return chosen;
}

/** Welchen Gegner trifft ein Flächenschaden? Standard: den mit den wenigsten Gesamt-HP (focusLeader>0: den stärksten). */
function choosePlayer(engine, seat, candidates) {
  const w = weightsOf(engine.room, seat);
  const hpOf = (i) => (engine.gs.players[i].heroes || []).reduce((a, h) => a + (h && h.name && h.hp > 0 ? h.hp : 0), 0);
  const sorted = [...candidates].sort((a, b) => hpOf(a) - hpOf(b));
  return w.focusLeader > 0 ? sorted[sorted.length - 1] : sorted[0];
}

// ── Aktionen ───────────────────────────────────────────────────────
/** Hero-Indizes, die diese Handkarte jetzt wirken können (bereit, Stufe, nicht gelähmt). */
function castersFor(engine, seat, cardData) {
  const ready = rounds.heroActors(engine, seat);
  return ready.filter(hi => { try { return engine.heroMeetsLevelReq(seat, hi, cardData); } catch { return false; } });
}

function freeSupportSlots(ps, hi) {
  const zones = (ps.supportZones && ps.supportZones[hi]) || [];
  const out = [];
  for (let z = 0; z < 3; z++) if (!(zones[z] || []).length) out.push(z);
  return out;
}

/** Erschöpfte, lebende Heroes (ohne Lähmung), die per Zusatzaktion (zweite Aktion einer Gewährung) noch handeln dürfen. */
function bonusHeroesFor(engine, seat, category, cardName) {
  const ps = engine.gs.players[seat];
  const out = [];
  (ps.heroes || []).forEach((h, hi) => {
    if (!h || !h.name || h.hp <= 0 || !engine.gs.skillTest.exhaustedHeroes[seat + ':' + hi]) return;
    if (rounds.isIncapacitated(h)) return;
    try {
      const found = cardName ? engine.findAdditionalActionForCard(seat, cardName, hi) : engine.findAdditionalActionForCategory(seat, category, hi);
      if (found) out.push(hi);
    } catch { /* keine Zusatzaktion */ }
  });
  return out;
}

/** Jede Aktion merkt für ihre Dauer, welche Karte (oder welchen Effekt) der Bot einsetzt: Folgefragen dazu bricht er nicht ab (bot.js `zugesagt`). */
function mitZusage(engine, seat, aktionen) {
  for (const a of aktionen) {
    const key = a.learnKey || a.key, name = a.card || key.slice(key.indexOf(':') + 1), lauf = a.run;
    a.run = async () => {
      const vorher = engine._stZusage;
      engine._stZusage = { seat, name };
      try { return await lauf(); } finally { engine._stZusage = vorher; }
    };
  }
  return aktionen;
}

/** Die Aktionslisten lesen nur (der Spielstand steht still): dieselbe Frage rechnet die Engine darin nur einmal (`leseFenster`). */
const gelesen = (fn) => (room, seat, host) => (room.engine.leseFenster ? room.engine.leseFenster(() => fn(room, seat, host)) : fn(room, seat, host));
const rankActions = gelesen(rankActionsRoh), freeActions = gelesen(freeActionsRoh);

/** Verbrauchende Aktionen: Basisangriff, Effekte, Handzauber, Beschwörungen — beste zuerst. */
function rankActionsRoh(room, seat, host) {
  const engine = room.engine, gs = room.gameState, ps = gs.players[seat];
  const w = weightsOf(room, seat);
  const prof = profile(room, seat);
  const db = getCardDB();
  const out = [];
  const heroes = rounds.heroActors(engine, seat);
  const creatures = rounds.withActive(engine, seat, () => rounds.creatureActors(engine, seat));

  for (const c of creatures) {
    if (c.canActivate === false) continue;
    const params = { heroIdx: c.heroIdx, zoneSlot: c.zoneSlot, instId: c.instId ?? c.id };
    if (c.charmedOwner != null) params.charmedOwner = c.charmedOwner;
    const key = cardKey('creatureEffect', c.cardName || 'creature');
    out.push({ score: w.creatureEffect * 5 + learnedBonus(prof, w, key) + Math.random(), kind: 'creature', key,
      run: () => rounds.act(room, seat, 'activate_creature_effect', params, () => host.doActivateCreatureEffect(room, seat, params), host) });
  }

  // Aktive Hero-Effekte (kosten den Zug, erschöpfen den Hero nicht).
  let heroEffects = [];
  try { heroEffects = rounds.withActive(engine, seat, () => engine.getActiveHeroEffects(seat)) || []; } catch { heroEffects = []; }
  for (const e of heroEffects) {
    if (e.equippedCard) continue;                              // Ausrüstungs-Effekte: vorerst nicht
    if (!heroEffectWanted(engine, seat, e.heroName, e.heroIdx)) continue;
    const params = { heroIdx: e.heroIdx };
    if (e.charmedOwner != null) params.charmedOwner = e.charmedOwner;      // geliehener Hero (Charme, Controlled Attack): sonst würde der eigene Hero gleichen Platzes angesprochen
    const key = cardKey('heroEffect', e.heroName);
    // Ein Hero-Effekt erschöpft den Hero nicht: nutzt man ihn zusätzlich, geht keine andere Aktion verloren. Bis 8.10. stand er mit 3 Punkten
    // weit hinter jedem Angriff (≈ 7–8) und kam kaum zum Zug (Broghan: 9 Einsätze in 114 Rounds); mit `heroEffectEdge` liegt er knapp über dem Basisangriff.
    // Was der Effekt tatsächlich bringt, drückt der gelernte Bonus aus (negativ gelernte Effekte fallen zurück).
    out.push({ score: w.heroEffect * 5 + w.heroEffectEdge + learnedBonus(prof, w, key) + Math.random(), kind: 'heroEffect', key,
      run: () => rounds.act(room, seat, 'activate_hero_effect', params, () => host.doActivateHeroEffect(room, seat, params), host) });
  }

  // Aktive Ability-Effekte (Aktionskosten): wie Hero-Effekte, aber der Held muss bereit sein (oder eine Zusatzaktion haben).
  try {
    gs.currentPhase = rounds.PHASE_ACTION;
    const ready = new Set([...heroes, ...bonusHeroesFor(engine, seat, 'ability_activation')]);
    const acts = rounds.withActive(engine, seat, () => engine.getActivatableAbilities(seat, { ownSideOnly: true })) || [];
    for (const e of acts) {
      if (!ready.has(e.heroIdx)) continue;
      const params = { heroIdx: e.heroIdx, zoneIdx: e.zoneIdx, zoneKind: e.zoneKind || 'ability' };
      const key = cardKey('ability', e.abilityName);
      out.push({ score: w.abilityUse * 5 + learnedBonus(prof, w, key, drawPrior(e.abilityName, w.drawValue)) + Math.random(), kind: 'ability', key,
        run: () => rounds.act(room, seat, 'activate_ability', params, () => host.doActivateAbility(room, seat, params), host) });
    }
  } catch { /* keine aktivierbaren Abilities */ }

  // Handkarten: Zauber/Angriffe über bereite Heroes, Creatures in freie Zonen.
  (ps.hand || []).forEach((name, handIndex) => {
    const c = db[name];
    if (!c) return;
    const sub = (c.subtype || '').toLowerCase();
    if ((c.cardType === 'Spell' || c.cardType === 'Attack') && (sub === 'normal' || sub === '' || sub === 'area' || sub === 'attachment')) {
      const key = cardKey('spell', name);
      const base = (c.cardType === 'Attack' ? w.aggression : w.spell) * 6;
      const casters = castersFor(engine, seat, c);
      for (const hi of bonusHeroesFor(engine, seat, null, name)) if (!casters.includes(hi) && engine.heroMeetsLevelReq(seat, hi, c)) casters.push(hi);   // Zusatzaktion
      for (const hi of casters) {
        if (cardVeto(engine, seat, name, hi)) continue;
        const params = { cardName: name, handIndex, heroIdx: hi };
        if (sub === 'attachment' && !isCurse(c)) params.attachHeroIdx = hi;                 // Anhänger-Zauber: an den Wirker (die Karte fragt sonst selbst nach dem Ziel)
        const sBonus = actionBonus(engine, seat, w, estimateDamage(engine, name, ps.heroes[hi] && ps.heroes[hi].atk), isBeneficial(name));
        out.push({ score: base + learnedBonus(prof, w, key, drawPrior(name, w.drawValue)) + Math.random() * 1.5 + sBonus, kind: 'spell', key, card: name, hero: hi,
          run: () => rounds.act(room, seat, 'play_spell', params, () => host.doPlaySpell(room, seat, params), host) });
      }
    } else if (c.cardType === 'Creature' && sub === 'normal' && host.doPlayCreature) {
      if (c.cost && (ps.gold || 0) < c.cost) return;
      const key = cardKey('summon', name);
      for (const hi of castersFor(engine, seat, c)) {
        const free = freeSupportSlots(ps, hi);
        if (!free.length) continue;
        const params = { cardName: name, handIndex, heroIdx: hi, zoneSlot: free[0] };
        out.push({ score: w.summon * 5 + learnedBonus(prof, w, key) + Math.random(), kind: 'summon', key, card: name, hero: hi,
          run: () => rounds.act(room, seat, 'play_creature', params, () => host.doPlayCreature(room, seat, params), host) });
      }
    }
  });

  for (const hi of [...heroes, ...bonusHeroesFor(engine, seat, 'attack')]) {
    const hAtk = ps.heroes[hi] && ps.heroes[hi].atk || 0;
    out.push({ score: w.aggression * 6 + Math.random() * 2 - (heroes.includes(hi) ? 0 : 0.5) + actionBonus(engine, seat, w, hAtk, false), kind: 'attack', key: cardKey('attack', 'Attack'),
      run: () => rounds.playBaseAttack(room, seat, hi, host) });
  }
  return mitZusage(engine, seat, out.sort((a, b) => b.score - a.score));
}

const scriptOf = (name) => { try { return require('../cards/effects/_loader').loadCardEffect(name); } catch { return null; } };
const attempt = (fn, dflt = false) => { try { return fn(); } catch { return dflt; } };

/** Ist irgendeiner meiner Helden verletzt? (Heil-Tränke sind sonst verschwendet.) */
function anyHeroHurt(ps) {
  return (ps.heroes || []).some(h => h && h.name && h.hp > 0 && h.maxHp && h.hp < h.maxHp);
}

/**
 * Die Zielwahl (`gs.potionTargeting`) beantworten, die ein Trank oder Artifact eröffnet hat. Der Server meldet auch dann „bestätigt", wenn die Karte danach abbricht und er die
 * Zielwahl WIEDER öffnet (Tea, Beer, Sword in a Bottle): sie muss zu, sonst nimmt er von diesem Sitz nichts mehr an, und der Bot verliert seine ganze Round.
 */
async function zielwahlBeantworten(room, seat, host, name) {
  const gs = room.gameState, engine = room.engine;
  const offen = () => { const pt = gs.potionTargeting; return pt && pt.ownerIdx === seat && !pt.isEffectPrompt ? pt : null; };
  const pt = offen();
  if (!pt) return true;
  const ids = chooseTargets(engine, seat, pt.validTargets || [], { ...(pt.config || {}), source: pt.potionName || name }, null);
  let done = false;
  if (ids.length) {
    rounds.setPhaseFor(room, seat, 'confirm_potion', {});
    done = await host.doConfirmPotion(room, seat, { selectedIds: ids });
  }
  if (done && !offen()) return true;
  if (offen()) { if (host.zielwahlAbbrechen && !engine._inMctsSim) host.zielwahlAbbrechen(room); else { gs.potionTargeting = null; engine.sync(); } }
  return false;
}

/** Trank trinken: bei Zielsitzung (`gs.potionTargeting`) Ziele wählen und bestätigen, sonst abbrechen. */
async function usePotion(room, seat, host, params) {
  const gs = room.gameState, engine = room.engine;
  rounds.setPhaseFor(room, seat, 'use_potion', params);
  const ok = await host.doUsePotion(room, seat, params);
  if (!ok) return false;
  return zielwahlBeantworten(room, seat, host, params.cardName);
}

/**
 * Normale Artifacts (und Artifact-Creatures mit Zielwahl) laufen im Server über `doUseArtifactEffect`, nicht über `doPlayArtifact`
 * (das lehnt sie ab). Wie bei Tränken bleibt danach gegebenenfalls eine Zielwahl offen (`gs.potionTargeting`), die hier beantwortet wird.
 * Bis zum Nachttraining vom 7.10. rief der Bot für diese Karten (Artifact/Normal: 71 im Pool) `doPlayArtifact` auf — jede Wahl scheiterte still.
 */
async function useArtifactEffect(room, seat, host, params) {
  const gs = room.gameState, engine = room.engine;
  rounds.setPhaseFor(room, seat, 'play_artifact', params);
  const ok = await host.doUseArtifactEffect(room, seat, params);
  if (!ok) return false;
  return zielwahlBeantworten(room, seat, host, params.cardName);
}

/**
 * Freie Spielzüge der Main Phase (verbrauchen den Zug nicht): Artifacts ausrüsten, Surprises legen,
 * Tränke trinken, Abilities von der Hand an Helden legen.
 * Der Bot führt sie vor der eigentlichen Aktion aus. Jede Karte kommt nur einmal vor (einmalig im Spiel).
 */
function freeActionsRoh(room, seat, host) {
  const engine = room.engine, gs = room.gameState, ps = gs.players[seat];
  const w = weightsOf(room, seat);
  const prof = profile(room, seat);
  const db = getCardDB();
  const out = [];
  const alive = (ps.heroes || []).map((h, hi) => (h && h.name && h.hp > 0 ? hi : -1)).filter(hi => hi >= 0);
  (ps.hand || []).forEach((name, handIndex) => {
    const c = db[name];
    if (!c) return;
    const sub = (c.subtype || '').toLowerCase();
    if (c.cardType === 'Artifact' && (sub === 'equipment' || sub === 'normal') && host.doPlayArtifact) {
      const key = cardKey('equip', name);
      const base = w.equip * 4 + learnedBonus(prof, w, key, drawPrior(name, w.drawValue));
      if (sub === 'equipment') {
        for (const hi of alive) {
          const free = freeSupportSlots(ps, hi);
          if (!free.length) continue;
          const params = { cardName: name, handIndex, heroIdx: hi, zoneSlot: free[0] };
          out.push({ score: base - (ps.heroes[hi].hp > 0 ? 0 : 5) + Math.random(), key: 'free:' + name + ':' + hi, learnKey: key,
            run: () => { rounds.setPhaseFor(room, seat, 'play_artifact', params); return host.doPlayArtifact(room, seat, params); } });
        }
      } else if (host.doUseArtifactEffect) {
        // Normale Artifacts: Wirkung über doUseArtifactEffect (nicht doPlayArtifact, das sie ablehnt). Spielbarkeit wie beim CPU-Gehirn der
        // Engine (_cpu.js planArtifactPlay): Skript-Gate, Hand-Sperre, Zielwahl oder resolve vorhanden.
        const script = scriptOf(name);
        if (!script || script.isReaction && !script.proactivePlay) return;
        if (script.canActivate && !attempt(() => script.canActivate(gs, seat, engine))) return;
        if (script.blockedByHandLock && ps.handLocked) return;
        if (!(script.getValidTargets && script.targetingConfig) && !script.resolve) return;
        if (typeof script.cpuShouldPlay === 'function' && !attempt(() => script.cpuShouldPlay(engine, seat), true)) return;
        if (cardVeto(engine, seat, name)) return;
        const params = { cardName: name, handIndex };
        out.push({ score: base - 1 + Math.random(), key: 'free:' + name, learnKey: key,
          run: () => useArtifactEffect(room, seat, host, params) });
      }
    } else if (c.cardType === 'Artifact' && sub.split('/').some(t => t.trim() === 'creature') && host.doPlayArtifact) {
      // Artifact-Creatures: ohne Zielwahl in eine freie Support Zone (doPlayArtifact), mit Zielwahl über doUseArtifactEffect.
      const script = scriptOf(name);
      const key = cardKey('equip', name);
      const base = w.summon * 4 + learnedBonus(prof, w, key);
      if (script && script.isTargetingArtifact && host.doUseArtifactEffect) {
        out.push({ score: base - 1 + Math.random(), key: 'free:' + name, learnKey: key, run: () => useArtifactEffect(room, seat, host, { cardName: name, handIndex }) });
      } else {
        for (const hi of alive) {
          const free = freeSupportSlots(ps, hi);
          if (!free.length) continue;
          const params = { cardName: name, handIndex, heroIdx: hi, zoneSlot: free[0] };
          out.push({ score: base + Math.random(), key: 'free:' + name + ':' + hi, learnKey: key,
            run: () => { rounds.setPhaseFor(room, seat, 'play_artifact', params); return host.doPlayArtifact(room, seat, params); } });
        }
      }
    } else if (c.cardType === 'Potion' && host.doUsePotion) {
      // Tränke: einmalig; Heilung/Buffs nur, wenn jemand verletzt ist. Reaktions-Tränke spielt die Reaktionslogik.
      const script = scriptOf(name);
      if (!script || !script.isPotion || script.isReaction) return;
      if (attempt(() => engine.arePotionsLockedFor(seat))) return;
      if (script.canActivate && !attempt(() => script.canActivate(gs, seat, engine))) return;
      if (isBeneficial(name) && !anyHeroHurt(ps)) return;
      if (typeof script.cpuShouldPlay === 'function' && !attempt(() => script.cpuShouldPlay(engine, seat), true)) return;
      if (cardVeto(engine, seat, name)) return;
      const key = cardKey('potion', name);
      const params = { cardName: name, handIndex };
      out.push({ score: w.potion * 4 + learnedBonus(prof, w, key, drawPrior(name, w.drawValue)) + Math.random(), key: 'free:' + name, learnKey: key,
        run: () => usePotion(room, seat, host, params) });
    } else if (c.cardType === 'Ability' && host.doPlayAbility) {
      // Hand-Abilities: an einen Helden mit freier Zone oder passendem Stapel (Stufe +1), je Held einmal pro Round.
      const script = scriptOf(name);
      if (script && script.ascendedHeroOnly) return;
      for (const hi of alive) {
        if (ps.abilityGivenThisTurn && ps.abilityGivenThisTurn[hi] && !((ps._bonusAbilityAttachments && ps._bonusAbilityAttachments[hi]) > 0)) continue;
        const zone = attempt(() => engine.abilityZielZone(seat, hi, name), -1);
        if (zone < 0) continue;
        if (script && script.canAttachToHero && !attempt(() => script.canAttachToHero(gs, seat, hi, engine))) continue;
        const stacks = (ps.abilityZones[hi] || []).some(z => (z || [])[0] === name);
        const heroName = ps.heroes[hi].name;
        const pair = prof ? profileMod().meanOf(prof.pairValue[heroName < name ? heroName + '|' + name : name + '|' + heroName]) : 0;
        const key = cardKey('abilityPlay', name);
        const params = { cardName: name, handIndex, heroIdx: hi, zoneSlot: zone };
        out.push({ score: w.abilityPlay * 4 + (stacks ? 2 : 0) + 2 * pair + learnedBonus(prof, w, key) + Math.random(), key: 'free:ability:' + name + ':' + hi, learnKey: key,
          run: () => { rounds.setPhaseFor(room, seat, 'play_ability', params); return host.doPlayAbility(room, seat, params); } });
      }
    } else if ((c.cardType === 'Creature' || c.cardType === 'Spell' || c.cardType === 'Attack') && sub === 'surprise' && host.doPlaySurprise) {
      for (const hi of alive) {
        if ((ps.surpriseZones && ps.surpriseZones[hi] && ps.surpriseZones[hi].length)) continue;
        const params = { cardName: name, handIndex, heroIdx: hi };
        out.push({ score: 3 + Math.random(), key: 'free:' + name + ':' + hi, learnKey: cardKey('surprise', name),
          run: () => { rounds.setPhaseFor(room, seat, 'play_surprise', params); return host.doPlaySurprise(room, seat, params); } });
      }
    }
  });
  for (const a of freeAbilityActions(room, seat, host, w, prof)) out.push(a);
  for (const a of freeBoardActions(room, seat, host, w, prof)) out.push(a);
  return mitZusage(engine, seat, out.sort((a, b) => b.score - a.score));
}

/**
 * Aktive Effekte von Ausrüstung (Cloak of Edge, Pocket Catapult …), Areas (Deepsea Castle …) und Handkarten (Luna Kiai …): dieselben Listen, aus denen dem Menschen die Karten
 * leuchten. Ob sie sich lohnen, zeigt der Probelauf; wer dafür etwas hergibt, muss es wieder hereinholen (`mindestGewinn`).
 */
function freeBoardActions(room, seat, host, w, prof) {
  const engine = room.engine, out = [];
  const jetzt = (script) => !script || !script.cpuMeta || typeof script.cpuMeta.shouldActivateNow !== 'function' || attempt(() => script.cpuMeta.shouldActivateNow(engine, seat), true);
  const dazu = (name, id, event, params, lauf) => {
    if (!jetzt(scriptOf(name))) return;
    const key = cardKey('boardEffect', name);
    out.push({ score: 3 + learnedBonus(prof, w, key) + Math.random(), key: 'free:effect:' + name + ':' + id, learnKey: key, mindestGewinn: -10,
      run: () => { rounds.setPhaseFor(room, seat, event, params); return lauf(); } });
  };
  if (host.doActivateEquipEffect) for (const e of attempt(() => engine.getActivatableEquips(seat), []) || []) {
    if (!e.canActivate || e.exhausted) continue;
    const params = { heroIdx: e.heroIdx, zoneSlot: e.zoneSlot, heroOwner: e.owner, instId: e.instId };
    dazu(e.cardName, e.instId, 'activate_equip_effect', params, () => host.doActivateEquipEffect(room, seat, params));
  }
  if (host.doActivateAreaEffect) for (const e of attempt(() => engine.getActivatableAreas(seat), []) || []) {
    if (!e.canActivate || e.exhausted) continue;
    const params = { areaOwner: e.areaOwner, areaName: e.areaName };
    dazu(e.areaName, e.instId, 'activate_area_effect', params, () => host.doActivateAreaEffect(room, seat, params));
  }
  for (const e of attempt(() => engine.getHandActivatableCards(seat), []) || []) {
    const script = scriptOf(e.cardName);
    if (script && typeof script.cpuShouldHandActivate === 'function' && !attempt(() => script.cpuShouldHandActivate(engine, seat, e.handIndex), true)) continue;
    dazu(e.cardName, 'hand' + e.handIndex, 'activate_hand_card', {}, () => rounds.freieAktion(room, seat, () => engine.doHandActivate(seat, e.cardName, e.handIndex, !!e.fromCreation), host));
  }
  return out;
}

/**
 * Freie Ability-Effekte (Leadership, Alchemy, Training, Necromancy, Trapping, Charme, Diplomacy, Thieving, Trade …): kosten keine Aktion und gelten
 * einmal je Name und Round. Sie liefen bei Bots bisher NIE (kein Weg in `skillTestHandlers`) — Helden mit solchen Start-Abilities spielten ohne
 * ihren Effekt. Spiegelt die Standard-CPU der Engine (_cpu.js activateFreeAbilities): stärkste Kopie je Name, Zieh-Sperre, `cpuMeta.shouldActivateNow`.
 * Ob es sich lohnt, lernt der Bot wie bei allen anderen Aktionen (`playValue` unter `freeAbility:<Name>`, Neugier, gezogene Karten zählen).
 */
function freeAbilityActions(room, seat, host, w, prof) {
  const engine = room.engine, gs = room.gameState, ps = gs.players[seat], out = [];
  if (!host.doActivateFreeAbility || !(w.freeAbility > 0)) return out;
  const entries = attempt(() => engine.getFreeActivatableAbilities(seat), []) || [];
  const best = new Map();
  for (const e of entries) {
    if (!e.canActivate || e.exhausted || e.charmedOwner != null || e.borrowedFromOwner != null) continue;
    const prev = best.get(e.abilityName);
    if (!prev || e.level > prev.level) best.set(e.abilityName, e);
  }
  for (const [name, e] of best) {
    const script = scriptOf(name);
    if (!script || !script.onFreeActivate) continue;
    if (ps.handLocked || ps.drawLocked) {
      const skip = script.cpuSkipActivationWhenDrawLocked;
      if (typeof skip === 'function' ? attempt(() => skip(e.level)) : !!skip) continue;       // Zieh-Ability unter Zieh-Sperre: Gold wäre verschwendet
    }
    if (script.cpuMeta && typeof script.cpuMeta.shouldActivateNow === 'function' && !attempt(() => script.cpuMeta.shouldActivateNow(engine, seat), true)) continue;
    const key = cardKey('freeAbility', name);
    const params = { heroIdx: e.heroIdx, zoneIdx: e.zoneIdx, zoneKind: e.zoneKind };
    const hoptKey = `free-ability:${name}:${seat}`;
    out.push({ score: w.abilityUse * 4 + learnedBonus(prof, w, key, drawPrior(name, w.drawValue)) + Math.random(), key: 'free:fability:' + name, learnKey: key,
      run: async () => {
        rounds.setPhaseFor(room, seat, 'activate_free_ability', params);
        const ok = await host.doActivateFreeAbility(room, seat, params);
        return !!ok && attempt(() => engine.didActivationFire(hoptKey), true);
      } });
  }
  return out;
}

// ── Reaktionen ─────────────────────────────────────────────────────
// Die Standard-CPU der Engine (_cpu.js installCpuBrain) ist auf zwei Spieler gebaut und im Modus nicht installiert; die
// Engine-Vorgabe lehnt jede freiwillige Frage ab. Deshalb entscheidet der Bot Reaktionen selbst. Kanäle:
//   1. Karten-Heuristik (Veto): `cpuResponse` der Karte, `cpuMeta.reactionHeuristic`, keine Negation eigener Karten.
//      Ob die Reaktion überhaupt möglich ist, prüft die Engine schon (`reactionCondition`, Kosten, Wirker, Sperren).
//   2. Persona `reactEager` (Neigung 0 … 2)
//   3. gelernt: Stellungsänderung des Sitzes bis zum Ende der laufenden Aktion, getrennt für „gefeuert" und „gehalten"
//      (`react-fire:<Karte>` / `react-hold:<Karte>`); sobald beide Arme genug Beobachtungen haben, entscheidet der Vergleich
//   4. Neugier: ohne Daten wird gelegentlich bewusst gehalten, damit der Vergleich überhaupt entsteht
const RX_MIN_N = 6;

const saysYes = (r) => r === true || !!(r && r.confirmed === true);

/** Negations-Reaktion? („negate this spell/the effect …"; „cannot be negated" zählt nicht.) */
function isNegation(cd) {
  const t = ((cd && cd.effect) || '').toLowerCase();
  if (!t) return false;
  if (/(cannot|can ?not|may not|will not) be negated/.test(t) && !/negate (the|this|that)/.test(t)) return false;
  return /negate (the|this|an|its) /i.test(t);
}

/** Karten-Heuristik für eine Reaktion: true = darf feuern, false = nicht (Veto). */
function reactionHeuristic(engine, seat, promptData, cardName) {
  const script = scriptOf(cardName);
  if (script && typeof script.cpuResponse === 'function') {
    const r = attempt(() => script.cpuResponse(engine, 'generic', promptData), undefined);
    if (r !== undefined) return saysYes(r);
  }
  const hf = script && script.cpuMeta && script.cpuMeta.reactionHeuristic;
  if (typeof hf === 'function') return !!attempt(() => hf(engine, promptData));
  const cd = getCardDB()[cardName];
  if (cd && isNegation(cd)) {
    const src = engine._currentEffectSource;                                    // wer die Karte spielt, auf die reagiert wird
    const owner = src && Number.isInteger(src.owner) ? src.owner : engine.gs.activePlayer;
    return owner !== seat;                                                       // nie eigene Karten negieren
  }
  return true;
}

/** Soll die Reaktion `cardName` jetzt ausgelöst werden? (Die Heuristik hat bereits zugestimmt.) */
function reactionVerdict(engine, seat, cardName) {
  const room = engine.room, w = weightsOf(room, seat), prof = profile(room, seat);
  const arm = (a) => prof && prof.playValue && prof.playValue['react-' + a + ':' + cardName];
  const f = arm('fire'), h = arm('hold');
  if (f && h && f.n >= RX_MIN_N && h.n >= RX_MIN_N) {
    return (f.sum / f.n - h.sum / h.n) * w.learned + (w.reactEager - 1) * 0.5 >= 0;
  }
  return Math.random() < Math.max(0.1, Math.min(1, 0.2 + 0.6 * w.reactEager));
}

// ── Basisaufbau ────────────────────────────────────────────────────
const CAST_BONUS = 45;     // Heldenwert je Zauber/Angriff aus der Starthand, den dieser Hero mit seinen Start-Abilities (Stufe 3) sofort wirken kann

/**
 * Wie viele Zauber/Angriffe der Hand kann dieser Hero mit seinen Start-Abilities (Stufe 3) wirken? Ohne Schule oder Stufe 0 zählt halb
 * (jeder Hero kann sie), Karten mit zwei Schulen brauchen die Stufen beider zusammen (wie `keepmodel.levelGap`).
 */
function castableInHand(cards, hand, hero) {
  const Rules = require('../public/skilltest-rules.js');
  const have = new Set([hero.startingAbility1, hero.startingAbility2].filter(Boolean));
  let n = 0;
  for (const name of hand || []) {
    const x = cards[name];
    if (!x || (x.cardType !== 'Spell' && x.cardType !== 'Attack')) continue;
    const sub = (x.subtype || '').toLowerCase();
    if (sub !== '' && sub !== 'normal') continue;
    const schools = [x.spellSchool1, x.spellSchool2].filter(Boolean);
    if (!(x.level > 0) || !schools.length) { n += 0.5; continue; }
    const lv = schools.filter(sc => have.has(sc)).length * Rules.MAX_ABILITY_LEVEL;
    if (lv >= x.level) n++;
  }
  return n;
}

/**
 * Basis für einen CPU-Sitz: Heroes nach Wert (HP/ATK + gelernter Kartenwert), Abilities/Support nach gelernter
 * Passung zum Hero, unbrauchbare Karten in den Recycler (mehr Gold, früherer Spielbeginn).
 */
function prepareBase({ env, ps, room, idx, pool, noProfile, weights, record }) {
  const { buildWithRecycling, usableInBattle } = require('./autoprep');
  const KM = require('./learn/keepmodel');
  const Rules = require('../public/skilltest-rules.js');
  const { CONFIG } = require('./config');
  const L = require('./learn/profile');
  const prof = noProfile ? null : profile();
  const w = Object.assign({}, DEFAULT_WEIGHTS, weights || {});
  const cv = (n) => (prof ? L.meanOf(prof.cardValue[n]) : 0);
  const pv = (a, b) => (prof ? L.meanOf(prof.pairValue[a < b ? a + '|' + b : b + '|' + a]) : 0);
  // Behalten oder recyceln: gelernt, mit der restlichen Hand und dem Brett als Kontext (learn/keepmodel.js). Ohne Profil gilt nur
  // die feste Vorgabe (brauchbar im Kampf → behalten). Im Training wird gelegentlich gegen die Entscheidung gespielt (Messung).
  const decide = KM.makeDecider({
    env, model: (prof && prof.keepModel) || KM.newModel(),
    usable: usableInBattle, protect: (n) => Rules.HAND_ONLY_HEROES.includes(n),
    usage: prof && prof.usage, usageClass: prof && prof.usageClass,
    maxKeep: Math.max(0, Math.round(w.keepCards)), bias: w.keepBias, explore: record ? Math.min(0.3, 0.25 * w.explore) : 0,
  });
  return buildWithRecycling(env, ps, {
    pool, config: CONFIG, decide, record,
    maxKeep: Math.max(0, Math.round(w.keepCards)),
    heroScore: (n, c) => w.heroHp * (c.hp || 0) + w.heroAtk * (c.atk || 0) + 150 * cv(n) + CAST_BONUS * w.spell * castableInHand(env.cards, ps.hand, c),
    pairScore: (hero, card) => 2 * pv(hero, card),
    keepScore: (n) => 2 * cv(n),
  });
}

module.exports = {
  prepareBase, castableInHand, useArtifactEffect,
  cardVeto, isCurse,
  DEFAULT_WEIGHTS, SHIPPED_TARGETING, shipped, weightsOf, chooseTargets, chooseTribute, choosePlayer, rankActions, freeActions,
  stateValue, sideValue, drawValue, drawValueOf, drawPrior, isBeneficial, cardKey, reactionVerdict, reactionHeuristic, saysYes, targetInfo, estimateDamage,
};
