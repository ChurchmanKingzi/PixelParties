// ═══════════════════════════════════════════
//  CARD EFFECT: "Stowaway"
//  Creature (Decay Magic + Summoning Magic Lv 1, 50 HP)
//
//  „Summon this Creature into the free Support Zone of any Hero. The
//   corresponding Hero's effect and Abilities are negated. This counts as a
//   negative status effect. This Creature is unaffected by all other cards and
//   effects, but if the status effect it inflicted is removed from the
//   corresponding Hero, it is deleted."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • „Corresponding Hero" = der Held, in dessen Zone der Blinde Passagier liegt
//    (Als Ruling 2.10.). Er bekommt den ECHTEN Status `negated` (Muster Decisive Defeat:
//    `attachmentStatus` + `countsAsNegativeStatus` — der Status ist heilbar, taucht in den
//    Heil-Listen als „Negated (Stowaway)" auf und zaehlt als negativer Status).
//  • Wird dieser Status entfernt (Cleanse, Tea …) ODER stirbt der Held (der Todesraeumer
//    nimmt ihm alle Status), wird der Stowaway GELOESCHT (`deleteOnCleanse`, `onHeroKO`) —
//    nicht abgelegt. Verlaesst der Stowaway selbst das Brett, faellt der Status mit.
//  • „Unaffected by all other cards and effects": `counters._cardinalImmune` (quellenblind,
//    wie die Cardinal Beasts) — gegen Schaden, Status, Negation, Bewegen und Zerstoeren.
//    Die eigene Loeschung laeuft ausdruecklich `unaufhaltsam`.
//  • Status-Immunität (Spielgestalter-Entscheidung 17.11.2026, JOH-01): „Stowaway kann zu Alex beschworen werden, aber die Negation applied immer nur exakt dann, wenn er nicht
//    status-immune ist." Die Negation ist ein Dauerzustand, der fortlaufend ausgewertet wird (Vertrag `statusFolgtImmunitaet`, `_attachment-shared.js`): unter Johanna, Light Ball,
//    `negative_status_immune` … liegt der Passagier wirkungslos in der Zone; endet die Immunität (Johanna stirbt, Light Ball weg), setzt die Negation ein — kommt sie später dazu,
//    ruht sie wieder. Eine ruhende Karte steht in den Heil-Listen als „Negated (Stowaway)" (`attach:`-Eintrag) und lässt sich dort wie sonst löschen. Gilt ebenso für Decisive Defeat.
//  • Beschwoerung in die freie Zone JEDES Helden (`playOnAnyHeroSide`, Muster Chilly Wizard):
//    Dragziel = beliebiger freier Platz; Level reicht, wenn irgendein EIGENER lebender Held
//    Decay + Summoning >= 1 hat. Die Creature gehoert danach der Seite, in deren Zone sie liegt.
// ═══════════════════════════════════════════

const { anhaengselStatusHooks, setzeOderRuhe } = require('./_attachment-shared');

const CARD_NAME = 'Stowaway';
const BASE_LEVEL = 1;
const SCHOOLS = ['Decay Magic', 'Summoning Magic'];

/**
 * Count combined Decay+Summoning Magic on the given hero's ability
 * zones (Performance copies on a school base count as that school).
 */
function _combinedSchoolLevel(engine, pi, heroIdx) {
  const abZones = engine.abilityStapelNamen(pi, heroIdx);
  let total = 0;
  for (const s of SCHOOLS) total += engine.countAbilitiesForSchool(s, abZones);
  return total;
}

/**
 * Validate a destination hint stashed by the server before `onPlay`
 * fires. Returns the parsed `{ ownerIdx, heroIdx, slotIdx }` iff:
 *   • the hint addresses a free Support Zone on an alive Hero, AND
 *   • the destination differs from where the engine already placed the
 *     Creature (the chosen summoner's slot).
 *
 * Same-side hints are also honoured — they let the player drop onto
 * Hero X's slot while crediting a different own Hero Y as the summoner
 * (the engine puts the Creature on Y's slot, the hint relocates it
 * over to X's slot). When the hint matches the initial placement
 * exactly, returns null and we leave the Creature in place.
 */
function _consumeCrossSideHint(engine, casterPi, inst) {
  const hint = engine.gs._chillyWizardHint?.[casterPi];
  if (!hint) return null;
  delete engine.gs._chillyWizardHint[casterPi];
  if (typeof hint.ownerIdx !== 'number'
      || typeof hint.heroIdx !== 'number'
      || typeof hint.slotIdx !== 'number') return null;
  const currentOwner = inst.controller ?? inst.owner;
  if (hint.ownerIdx === currentOwner
      && hint.heroIdx === inst.heroIdx
      && hint.slotIdx === inst.zoneSlot) return null;
  const toPs = engine.gs.players[hint.ownerIdx];
  if (!toPs) return null;
  const toHero = toPs.heroes?.[hint.heroIdx];
  if (!toHero?.name || toHero.hp <= 0) return null;
  const zones = toPs.supportZones?.[hint.heroIdx] || [];
  if (hint.slotIdx < 0 || hint.slotIdx >= Math.max(zones.length, 3)) return null;
  const slot = zones[hint.slotIdx];
  if (slot && slot.length > 0) return null;
  return hint;
}


/** Den Stowaway unaufhaltsam loeschen (Geloescht-Stapel seines urspruenglichen Besitzers). */
async function loeschen(engine, inst, grund) {
  if (!inst || inst.zone !== 'support') return;
  engine.log('stowaway_deleted', { reason: grund });
  await engine.anhaengselAbraeumen(inst, { name: grund });
}

// S1 (C05-10): „effect AND Abilities are negated" = harte Form. Die Marke `abilitiesNegated` am Status
// (Leser: `engine.heroAbilitiesNegated`) blendet die Abilities des Wirts aus — heilbar bleibt er wie jeder Status.
const HARTE_NEGIERUNG = { abilitiesNegated: true };
const geteilt = anhaengselStatusHooks(CARD_NAME, 'negated', { heilenWirftAb: true, statusExtras: HARTE_NEGIERUNG });

/** Die rosa Tentakel umklammern den Wirt (beim Beschwören UND wenn die Negation nach einer Status-Immunität einsetzt). */
function tentakel(engine, inst) {
  engine._broadcastEvent('play_zone_animation', { type: 'stowaway_tentacles', owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: -1, duration: 4300 });
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  playOnAnyHeroSide: true,
  activeIn: ['support'],

  // ── Status als Karten-Zustand (Muster Decisive Defeat) ──
  attachmentStatus: 'negated',
  countsAsNegativeStatus: true,
  deleteOnCleanse: true,
  negatesAllHostAbilities: true,   // S1: Abilities des Wirts zaehlen nicht (Puzzle-Start/Tea-Umzug lesen den Vertrag)
  unaffectedByOthers: true,   // Puzzle-Start setzt `_cardinalImmune` (server.js)
  negativeStatusLabel: 'Negated (Stowaway)',
  negativeStatusIcon: '🧳',

  // Spielgestalter-Entscheidung 17.11.2026 (JOH-01): die Negation folgt fortlaufend der Status-Immunität des Wirts (s. Kopf, `_attachment-shared.js`).
  statusFolgtImmunitaet: {
    status: 'negated',
    extras: HARTE_NEGIERUNG,
    einsetzen(engine, inst, hero) {      // Immunität beendet: die Negation setzt jetzt ein
      tentakel(engine, inst);
      engine.log('stowaway_negates', { hero: hero?.name });
    },
  },

  /** Jede Hero Zone ist nur eine Adresse (auch besiegte): Platz frei genuegt. */
  canBypassFreeZoneRequirement() { return true; },

  cpuMeta: {
    onDeathBenefit: 0,
    preferOpponentSupportZone: true,
  },

  /** Level: irgendein EIGENER lebender Held mit Decay + Summoning >= 1 genuegt. */
  canBypassLevelReq(gs, pi, heroIdx, cardData, engine, evalOpts) {
    if (!engine) return false;
    // `pi` = Brettseite des Helden, an dem gefragt wird; Beschwörer sind alle Helden, die der Spieler KONTROLLIERT (übernommene zählen, abgegebene nicht).
    for (const { physOwner, heroIdx: hi, hero: sibling } of engine.heroesControlledBy(evalOpts?.levelSourcePi ?? pi)) {
      if ((physOwner === pi && hi === heroIdx) || sibling.hp <= 0) continue;
      if (sibling.statuses?.frozen || sibling.statuses?.stunned
          || sibling.statuses?.negated || sibling.statuses?.bound) continue;
      if (_combinedSchoolLevel(engine, physOwner, hi) >= BASE_LEVEL) return true;
    }
    return false;
  },

  cpuResponse() { return undefined; },

  /**
   * Teleport (Vertrag in `teleport.js`): die Heldenkarten tauschen die Spalten, der Stowaway bleibt in seiner Support Zone liegen
   * („Any cards in their Support Zones remain where they were"). „The corresponding Hero" ist damit der Held, der NACH dem Tausch in seiner
   * Spalte steht: die Negation gehört ihm (wie bei Anhängseln mit Status, deren Wirt wechselt) und fällt am Helden ab, der die Spalte verlässt
   * (eine darunterliegende fremde Negierung bleibt dort). Sonst bliebe die Negation ohne Quelle am falschen Helden hängen.
   */
  async teleportSpaltenAbgleich(engine, { seite, cols }) {
    const ps = engine.gs.players[seite];
    if (!ps) return;
    for (const col of cols) {   // Stowaway-Schicht von beiden Helden nehmen (Austritts-Hook-Form: `_fremd` bleibt)
      const wirt = ps.heroes?.[col];
      const st = wirt?.statuses?.negated;
      if (!st || st._fromAttachment !== CARD_NAME) continue;
      if (st._fremd) wirt.statuses.negated = st._fremd; else delete wirt.statuses.negated;   // engine-direkt-ok: Teleport-Abgleich des eigenen Anhängsel-Status (fremde Schicht bleibt)
    }
    for (const col of cols) {   // und dem Helden anlegen, der jetzt in der Spalte mit Stowaway steht
      const hier = engine.cardInstances.filter(c => c.name === CARD_NAME && c.zone === 'support' && !c.faceDown
        && c.owner === seite && c.heroIdx === col);
      if (hier.length === 0) continue;
      if (setzeOderRuhe(engine, hier[0], 'negated', HARTE_NEGIERUNG)) {   // 17.11.2026: ein status-immuner Held trägt die Negation nicht (ruhend, bis die Immunität endet)
        for (const k of hier.slice(1)) { k.counters = k.counters || {}; if (hier[0].counters?._statusRuht) k.counters._statusRuht = true; else delete k.counters._statusRuht; }
        continue;
      }
      for (const inst of hier) await loeschen(engine, inst, 'no_host');   // Hero Zone ohne negierbaren Helden: nichts zu negieren (wie beim Beschwören)
    }
    engine.sync();
  },

  hooks: {
    // Austritt: der Status faellt mit — Heilen: der Stowaway wird geloescht (geteilter Helfer).
    onCardLeaveZone: geteilt.onCardLeaveZone,
    onStatusRemoved: geteilt.onStatusRemoved,

    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;

      // Zielzone: Hinweis des Spielers (Drop auf eine fremde/andere Zone) verschiebt die Creature dorthin.
      const rohHint = engine.gs._chillyWizardHint?.[pi];
      const hint = _consumeCrossSideHint(engine, pi, inst);
      const schonDort = rohHint && rohHint.ownerIdx === (inst.controller ?? inst.owner)
        && rohHint.heroIdx === inst.heroIdx && rohHint.slotIdx === inst.zoneSlot;
      if (rohHint && !hint && !schonDort) {
        // Zielzone ungueltig (besiegter/fehlender Held): es gibt keinen Helden zu negieren — der Passagier faellt weg,
        // statt versehentlich den Helden der Beschwoerungsseite zu negieren.
        await loeschen(engine, inst, 'no_host');
        return;
      }
      if (hint) {
        const fromOwner = inst.controller ?? inst.owner;
        const fromPs = engine.gs.players[fromOwner];
        const toPi = hint.ownerIdx;
        const toPs = engine.gs.players[toPi];
        engine.zoneEntnehmen(fromPs, inst.heroIdx, inst.zoneSlot, CARD_NAME);
        engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
        engine.zoneEinsetzen(toPs, hint.heroIdx, hint.slotIdx, CARD_NAME, { ersetzen: true });
        inst.heroIdx = hint.heroIdx;
        inst.zoneSlot = hint.slotIdx;
        inst.controller = toPi;
        inst.owner = toPi;
        engine._broadcastEvent('summon_effect', { owner: toPi, heroIdx: hint.heroIdx, zoneSlot: hint.slotIdx, cardName: CARD_NAME });
        await engine._delay(200);
      }

      // „Unaffected by all other cards and effects."
      inst.counters = inst.counters || {};
      inst.counters._cardinalImmune = true;   // engine-direkt-ok: Selbstwirkung — „unaffected by all other cards and effects" der eigenen Kreatur

      // Der Held dieser Zone wird negiert (echter, heilbarer Status) — es sei denn, er ist gerade status-immun (17.11.2026, JOH-01): dann liegt der Passagier wirkungslos da,
      // bis die Immunität endet (`statusAnhaengselAbgleichen`).
      const ok = setzeOderRuhe(engine, inst, 'negated', HARTE_NEGIERUNG);
      if (!ok) { await loeschen(engine, inst, 'no_host'); return; }   // Hero Zone ohne lebenden Helden: nichts zu negieren
      if (ok === 'ruht') { engine.sync(); return; }
      tentakel(engine, inst);   // rosa Tentakel umklammern den Wirt
      engine.log('stowaway_negates', {
        hero: engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx]?.name,
      });
      engine.sync();
    },

    /** Stirbt der Wirt, ist der Status weg — und der Stowaway wird geloescht. */
    onHeroKO: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const wirt = engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx];
      if (!ctx.hero || wirt !== ctx.hero) return;
      await loeschen(engine, inst, 'host_defeated');
    },
  },
};
