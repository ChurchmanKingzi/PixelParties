// ═══════════════════════════════════════════
//  GETEILT: „Wurde dieser Held gerade vom GEGNER getroffen?"
//
//  Anlass (v1067, Als Befund 14.9.): „Es gibt ziemlich sicher schon
//  andere Effekte, die auf jeden Hit inklusive Status/Buffs/Debuffs
//  reagieren — da muss auch das neue On-Buff-System benutzt werden."
//
//  Er hatte recht. „Charm of Balance" traegt woertlich denselben
//  Trigger wie „The Stormblade" („Whenever that Hero is affected by an
//  opponent's card or effect") und lauschte nur auf ZWEI der vier
//  Wege — Schaden und Status. Heilungen und Buffs des Gegners liefen
//  daran vorbei.
//
//  ── DIE WEGE ─────────────────────────────────────────────────
//  Ein Held kann auf diese Arten von einem Effekt erreicht
//  werden, und fuer jede gibt es einen Hook, der erst feuert, wenn
//  wirklich etwas angekommen ist:
//
//    afterDamage      — Schaden ist gelandet
//    afterHeal        — Heilung ist gelandet
//    onStatusApplied  — Status liegt an
//    afterBuff        — Buff liegt an   (v1066 neu; vorher gab es nur
//                       das abbrechbare BEFORE_HERO_EFFECT, das zu
//                       frueh feuert und spaeter abgebrochene Buffs
//                       mitzaehlen wuerde)
//    afterHeroHpSet   — HP gesetzt (Voodoo Curse, Phoenix Bombardment;
//                       weder Schaden noch Heilung)
//    onEquipGained    — der Gegner legt ihm eine Ausrüstung/ein Anhängsel an
//                       (`equipOwner` = Anleger; Curse, Overheal Shock …)
//    afterHeroAffected — alles Übrige: Abilities genommen/vertauscht,
//                       Abstieg, ATK-Sperre, Status geheilt (Juice), ATK
//                       oder max HP geändert (Chaorc Pyre Grill Master),
//                       verbunden (Deepsea Siren): `engine.meldeHeldBetroffen`
//
//  Maßstab (Entscheidungen 221, 222, 227, Spielgestalter 26.12.2026):
//  „Wenn ein gegnerischer Effekt etwas an dem Hero tut, reicht das schon" —
//  auch, wenn es ihm nützt. Nur Abilities/Ausrüstung betroffen: nein (131, 132).
//
//  Jeder Hook liefert Ziel und Quelle in einer ANDEREN Form. Genau
//  diese Formen kennt dieses Modul — und sonst niemand. Wer den
//  Trigger nachbaut, ruft `getroffenVon` und muss die Formen nicht
//  kennen.
//
//  ── QUELLE IST PFLICHT ────────────────────────────────────────────
//  Ohne erkennbare Quelle wird NICHT ausgeloest. Das ist die sichere
//  Richtung: lieber einmal zu wenig als beim eigenen Heilzauber.
//  `scripts/checks/check-effect-source.js` haelt dagegen, dass neue Karten die
//  Quelle auch wirklich mitgeben.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

/** Seite einer Quelle (Karteninstanz oder schlichtes {owner}-Objekt). */
function quellenSeite(source) {
  if (!source || typeof source !== 'object') return null;
  const s = source.controller ?? source.owner;
  return (typeof s === 'number' && s >= 0) ? s : null;
}

/** Heldenobjekt → {owner, heroIdx}, oder null. */
function heldenPlatz(engine, hero) {
  if (!hero) return null;
  for (let pi = 0; pi < (engine.gs.players || []).length; pi++) {
    const hi = (engine.gs.players[pi]?.heroes || []).indexOf(hero);
    if (hi >= 0) return { owner: pi, heroIdx: hi };
  }
  return null;
}

/**
 * Hat ein GEGNER von `meineSeite` gerade den Helden
 * (`meineSeite`, `meinHeroIdx`) getroffen?
 *
 * @param {string} art  'afterDamage' | 'afterHeal' | 'onStatusApplied' | 'afterBuff' | 'onEquipGained' | 'afterHeroHpSet' | 'afterHeroAffected'
 * @param {object} ctx  der Hook-Kontext, unveraendert
 * @returns {number|null} die Seite des Verursachers, oder null
 */
function getroffenVon(art, ctx, meineSeite, meinHeroIdx, ichSeite) {
  const engine = ctx._engine;
  if (!engine) return null;

  // Übernahme (nur mit `uebernahme: true`, siehe `trefferHooks`): die Meldung kommt NACH dem Wechsel, darum zählt gegen den bisherigen Kontrolleur.
  if (art === 'onTakeControl') {
    const platz = ctx.targetType === 'hero' ? (heldenPlatz(engine, ctx.targetHero) || { owner: ctx.originalOwnerPi, heroIdx: ctx.heroIdx }) : null;
    if (!platz || platz.owner !== meineSeite || platz.heroIdx !== meinHeroIdx) return null;
    return ctx.controllerPi !== ctx.originalOwnerPi ? ctx.controllerPi : null;
  }

  let zielOwner = null, zielHeroIdx = null, quelle = null;

  if (art === 'afterDamage') {
    if (!(ctx.amount > 0) && !(ctx.realDealt > 0) && !ctx.ohneSchaden) return null;   // `ohneSchaden`: eine Attack hat ihn ohne Schaden getroffen (Kohta, Midnight Assault; Entscheidung 140)
    const platz = heldenPlatz(engine, ctx.target);
    if (!platz) return null;                    // Kreaturenschaden
    zielOwner = platz.owner; zielHeroIdx = platz.heroIdx;
    quelle = ctx.source;

  } else if (art === 'afterHeal') {
    if (!(ctx.healedAmount > 0)) return null;
    zielOwner = ctx.targetOwner; zielHeroIdx = ctx.targetHeroIdx;
    quelle = ctx.source;

  } else if (art === 'onStatusApplied') {
    const platz = heldenPlatz(engine, ctx.target);
    if (!platz) return null;                    // Kreaturen-Status
    zielOwner = platz.owner; zielHeroIdx = platz.heroIdx;
    // `appliedBy` ist die uebliche Angabe (Snow Cannon, Trunk Sand);
    // die gestempelten opts liegen zusaetzlich am Status selbst, was
    // „Charm of Balance" seit jeher liest.
    const o = ctx.opts || ctx.target?.statuses?.[ctx.statusName] || {};
    quelle = (typeof o.appliedBy === 'number') ? { owner: o.appliedBy }
      : (typeof o.sourceOwner === 'number') ? { owner: o.sourceOwner }
      : o.source;

  } else if (art === 'afterBuff') {
    zielOwner = ctx.targetOwner; zielHeroIdx = ctx.targetHeroIdx;
    const o = ctx.opts || {};
    quelle = (typeof o.sourceOwner === 'number') ? { owner: o.sourceOwner } : o.source;

  } else if (art === 'onEquipGained') {
    const cd = engine._getCardDB()[ctx.equipName];
    if (!cd || !['Artifact', 'Spell', 'Attack'].some(t => hasCardType(cd, t))) return null;   // Token und Abilities in der Support Zone betreffen den Hero nicht
    zielOwner = ctx.hostSide; zielHeroIdx = ctx.equipHeroIdx;
    quelle = { owner: ctx.equipOwner };

  } else if (art === 'afterHeroHpSet' || art === 'afterHeroAffected') {
    zielOwner = ctx.targetOwner; zielHeroIdx = ctx.targetHeroIdx;
    quelle = { owner: ctx.sourceOwner };

  } else {
    return null;
  }

  if (zielOwner !== meineSeite) return null;
  if (zielHeroIdx !== meinHeroIdx) return null;

  const verursacher = quellenSeite(quelle);
  // Styx 28.9.: „Gegner" relativ zum Kontrolleur (`ichSeite`); die
  // Brettseite (`meineSeite`) bestimmt nur, WELCHER Held gemeint ist.
  if (verursacher == null || verursacher === (ichSeite ?? meineSeite)) return null;
  return verursacher;
}

/** Fügt Hook-Sätze zusammen: gleiche Hook-Namen laufen NACHEINANDER (ein `...a, ...b` würde den ersten überschreiben — `trefferHooks` belegt auch die `QUELLE_ENDE`-Hooks). */
function hooksVereint(...saetze) {
  const aus = {};
  for (const satz of saetze) {
    for (const [name, fn] of Object.entries(satz)) {
      const vor = aus[name];
      aus[name] = vor ? async (ctx) => { await vor(ctx); await fn(ctx); } : fn;
    }
  }
  return aus;
}

/** Die Hook-Namen, damit Karten sie nicht abschreiben. */
const TREFFER_HOOKS = ['afterDamage', 'afterHeal', 'onStatusApplied', 'afterBuff', 'onEquipGained', 'afterHeroHpSet', 'afterHeroAffected'];

/**
 * „Je Karte/Effekt nur einmal" (Spielgestalter 22.12.2026: Heavy Hit = Schaden + Stun = EIN Counter): mehrere Treffer derselben Quelle zählen zusammen, bis eine Karte dieses
 * Namens zu Ende aufgelöst (bzw. neu aktiviert) ist, die Auflösung auf oberster Ebene endet (`engine._aufloesungNr`: auch Ausrüstungs-, Area- und Hero-Effekte) oder die Phase wechselt.
 */
const QUELLE_ENDE = ['afterSpellResolved', 'afterPotionUsed', 'afterArtifactUsed', 'afterCreatureEffect', 'onAnyActionResolved', 'onActiveEffectUsed',
  'onSurpriseActivated', 'onReactionActivated', 'onPhaseStart'];

/** Name der Quelle eines Treffers, oder '' (manche Status nennen nur ihre Seite). */
function quellenName(ctx) {
  const o = ctx.opts || {};
  const q = ctx.source ?? o.source ?? ctx.sourceName ?? o.sourceName;
  return (typeof q === 'string' ? q : q?.name) || ctx.equipName || '';
}

/** Name der Karte, deren Auflösung `ctx` meldet, oder ''. Nie `ctx.cardName`: das ist im Hook immer der ZUHÖRER (Charm of Balance), nicht die Karte, die fertig ist. */
function endeName(ctx) {
  return ctx.spellName || ctx.potionName || ctx.artifactName || ctx.surpriseCardName || ctx.reactionCardName || ctx.creature?.name || ctx.playedCardName || ctx.abilityName || '';
}

/**
 * Baut den kompletten Hook-Satz fuer „dieser Held wurde vom Gegner
 * getroffen". `fn(ctx, verursacher)` laeuft genau dann, wenn es
 * wirklich ein gegnerischer Treffer auf `holeHeld(ctx)` war.
 *
 * @param {(ctx:object) => ({owner:number, heroIdx:number}|null)} holeHeld
 * @param {(ctx:object, verursacher:number) => any} fn
 * @param {{uebernahme?:boolean}} [opts] `uebernahme`: auch der Kontrollwechsel durch den Gegner zählt („affected by", Golden Apple)
 */
function trefferHooks(holeHeld, fn, opts = {}) {
  const satz = {};
  for (const ende of QUELLE_ENDE) {
    satz[ende] = (ctx) => {
      const gezaehlt = ctx.card?._trefferQuellen;
      if (!gezaehlt?.length) return;
      const name = endeName(ctx);
      if (ende === 'onPhaseStart') ctx.card._trefferQuellen = [];
      else if (name) ctx.card._trefferQuellen = gezaehlt.filter(n => n && n !== name);   // ohne Namen räumt das Ende der Auflösung (`_aufloesungNr`)
    };
  }
  for (const art of [...TREFFER_HOOKS, ...(opts.uebernahme ? ['onTakeControl'] : [])]) {
    satz[art] = async (ctx) => {
      const held = holeHeld(ctx);
      if (!held) return;
      const verursacher = getroffenVon(art, ctx, held.owner, held.heroIdx, held.ich);
      if (verursacher == null) return;
      if (ctx.source?._einzelTreffer) { await fn(ctx, verursacher); return; }   // Deepsea Siren: jede einzelne Teilung über die Verbindung zählt (Entscheidung 227)
      // Dieselbe Karte hat schon gezählt? Ein namenloser Treffer gehört zu der Quelle, die gerade offen ist.
      const name = quellenName(ctx), nr = ctx._engine._aufloesungNr || 0;
      const gezaehlt = ctx.card._trefferNr === nr ? ctx.card._trefferQuellen || [] : [];
      ctx.card._trefferNr = nr;
      if (name ? gezaehlt.includes(name) || gezaehlt.includes('') : gezaehlt.length > 0) return;
      ctx.card._trefferQuellen = [...gezaehlt, name];
      await fn(ctx, verursacher);
    };
  }
  return satz;
}

module.exports = {
  hooksVereint, quellenSeite, heldenPlatz, getroffenVon, trefferHooks, TREFFER_HOOKS };
