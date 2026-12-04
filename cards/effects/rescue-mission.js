'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Rescue Mission"
//  Attack (Reaction ohne Auslöser → proaktiv spielbar, Fighting Lv1)
//
//  „Choose any target your opponent controls that was originally controlled by you and take permanent control of it."
//
//  ── ZIELE („originally controlled by you" + „your opponent controls") ───────
//  „Target" = Held oder Kreatur (die Dinge, die man mit Attacks wählt). Gewählt werden darf nur, was der GEGNER gerade kontrolliert und was URSPRÜNGLICH mir gehörte:
//   • HELD: steht in MEINER Spalte (ein Held steht immer in der Spalte seines Ursprungsbesitzers), lebt, und wird von jemand anderem kontrolliert — dauerhaft (`permaControlBy`,
//     Paraseed/Mind Control), durch Charme-Marken (`charmedBy`) oder `controlledBy` (FTCD, Controlled Attack).
//   • KREATUR: offen in einer Support Zone, `originalOwner === ich` (das Feld, das jede Übernahme unverändert lässt — dieselbe Messlatte wie Secret Spell Book/Liberation) und
//     `controller !== ich`. Das erfasst gestohlene Kreaturen (Betrayal, Capture, Diplomacy, Deepsea Succubus …, auch vorübergehende `stolenBy`) und seitenfremd beschworene.
//     Kreaturen, deren Kontrolle sich nicht ändern lässt (Cardinal Beasts, „Control of this Creature cannot change", Omni-Immunität), und Helden-als-Kreatur sind keine Ziele.
//  Gibt es kein solches Ziel, ist die Karte grau (`spellPlayCondition`) — sie wird NUR angeboten, solange der Gegner wirklich etwas von mir kontrolliert.
//
//  ── ZIELWAHL ────────────────────────────────────────────────────────────
//  Kanonische Attack-Zielwahl ohne Schaden (`ctx.promptDamageTarget`, `side: 'any'`, `dealsDamage: false`): Schutz („cannot be chosen"), Umleitungs-, Surprise- und Reaktionsfenster,
//  Truth-Seeing Eye. `condition` lässt NUR die Ziele oben zu (nicht Wählbares wird weggelassen, nicht ausgegraut). Abbrechbar — die Karte bleibt dann auf der Hand.
//  Boris-Sperre: `takesControlOfTargets`.
//
//  ── KONTROLLE ───────────────────────────────────────────────────────────
//  • Held: `engine.actionReturnHeroControl` — löscht ALLE Kontrollmarken samt Support-Zonen-Sperre; der Held ist danach wieder ein gewöhnlicher eigener Held (dauerhaft).
//  • Kreatur: „take permanent control" ohne Ortsangabe. Die Kontrolle wechselt IMMER (`kontrolleInPlace`: die Karte steht weiter dort, handelt aber für mich — wie eine über einen geliehenen
//    Helden beschworene Kreatur; ein vorübergehender Diebstahl `stolenBy` wird dauerhaft aufgehoben). Zusätzlich darf der Spieler sie in eine freie Support Zone eines eigenen Helden
//    umsetzen (`zonePick`, abbrechbar = bleibt liegen) — Weg `actionTransferCreature` (Tor-Schutz, Flug, Hooks), wie bei Secret Spell Book. Scheitert die Übernahme (Defending the Gate, Monia …), passiert nichts.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `rescue_chains` (Client: ANIM_REGISTRY, app-fx-81, Pixelart): Eisenketten spannen sich als X über das Ziel, ein Schloss springt auf, die Glieder fliegen davon, goldene Lichtsäulen
//  steigen auf. Klang in ZONE_ANIM_SFX.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Rescue Mission';
const ANIM_MS = 1000;
const ANIM_FREI_MS = 300;   // ab hier ist das Schloss offen (die Kontrolle wechselt)

/** Kontrolliert jemand anderes (ein Gegner) diesen Helden meiner Spalte? */
function heldFremdKontrolliert(engine, pi, hero) {
  if (!hero?.name) return false;
  const fremd = engine.heroSideOf(pi, hero) !== pi || (hero.controlledBy != null && hero.controlledBy !== pi);
  if (!fremd) return false;
  const ktrl = engine.heroSideOf(pi, hero) !== pi ? engine.heroSideOf(pi, hero) : hero.controlledBy;
  return engine.opponentsOf(pi).includes(ktrl);
}

/** Meine Helden, die der Gegner kontrolliert (lebend, sonst nicht wählbar). */
function rettbareHelden(engine, pi) {
  const out = [];
  (engine.gs.players[pi]?.heroes || []).forEach((hero, hi) => {
    if (hero?.name && hero.hp > 0 && heldFremdKontrolliert(engine, pi, hero)) out.push({ heroIdx: hi, hero });
  });
  return out;
}

/** Ist `inst` eine Kreatur, die ursprünglich mir gehörte und die der Gegner kontrolliert (und deren Kontrolle sich ändern lässt)? */
function istRettbareKreatur(engine, pi, inst) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  if (inst.counters?._heldKreatur) return false;
  if ((inst.originalOwner ?? inst.owner) !== pi) return false;
  const ktrl = inst.controller ?? inst.owner;
  if (ktrl === pi || !engine.opponentsOf(pi).includes(ktrl)) return false;
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  if (!cd || !hasCardType(cd, 'Creature') || !engine.isChoosableAsCreature(inst, cd)) return false;
  if (engine.isOmniImmune(inst, pi) || engine.controlIsLocked(inst)) return false;
  return true;
}

function rettbareKreaturen(engine, pi) {
  return (engine.cardInstances || []).filter(i => istRettbareKreatur(engine, pi, i));
}

function hatZiele(engine, pi) {
  return rettbareHelden(engine, pi).length > 0 || rettbareKreaturen(engine, pi).length > 0;
}

/** Freie Zonen für die Kreatur: alle Helden, die `pi` kontrolliert (auch geliehene, Insel-Zonen) — wie Secret Spell Book. */
function zonenFuerKreatur(engine, pi, inst) {
  const gs = engine.gs;
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    const slots = gs.players[physOwner]?.supportZones?.[heroIdx] || [];
    const anzahl = Math.max(3, slots.length);
    if (engine.isSupportZoneLocked(physOwner, heroIdx, { cardName: inst.name, via: 'move' })) continue;
    for (let si = 0; si < anzahl; si++) {
      if (engine.supportSlotBelegt(physOwner, heroIdx, si)) continue;
      out.push({ owner: physOwner, heroIdx, slotIdx: si, label: `${hero.hp <= 0 ? hero.name + ' (KO)' : hero.name} — ${si >= 3 ? 'Island ' + (si - 2) : 'Slot ' + (si + 1)}` });
    }
  }
  return require('./_alice-shared').mitGeteilten(engine, pi, inst.name, out, { nachKontrolle: true, livingHeroesOnly: false, nurBasis: true },
    z => !engine.isSupportZoneLocked(z.owner, z.heroIdx, { cardName: inst.name, via: 'move' }));
}

/** Kontrolle OHNE Umsetzen: die Karte bleibt liegen, handelt aber für `pi`. */
function kontrolleInPlace(engine, pi, inst) {
  if (inst.stolenBy != null) { delete inst.stolenBy; delete inst.stolenFromOwner; }       // vorübergehender Diebstahl wird dauerhaft aufgehoben
  if (inst.owner === pi) {
    inst.controller = pi;
    if (inst.counters?.crossSideControlled != null) delete inst.counters.crossSideControlled;
    return;
  }
  engine.markiereSeitenfremd(inst, pi);
}

/**
 * Die Rettung selbst (gemeinsamer Weg von `onPlay` [proaktiv, Zielwahl über `promptDamageTarget`] und `resolve` [Kettenfenster, Zielwahl über `promptEffectTarget`]).
 * `target` = Eintrag wie `promptDamageTarget`/`promptEffectTarget` ihn liefern ({ type: 'hero'|'equip', owner, heroIdx, slotIdx, cardInstance }). Gibt `null` zurück, wenn das
 * Ziel nicht (mehr) zulässig ist (die Karte gilt dann als abgebrochen), sonst `true`.
 */
async function rette(engine, pi, target) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  // ── Held ──
  if (target.type === 'hero') {
    const hero = gs.players[pi]?.heroes?.[target.heroIdx];
    if (target.owner !== pi || !heldFremdKontrolliert(engine, pi, hero)) { return null; }
    engine._broadcastEvent('play_zone_animation', { type: 'rescue_chains', owner: pi, heroIdx: target.heroIdx, zoneSlot: -1, duration: ANIM_MS });
    await engine._delay(ANIM_FREI_MS);
    const ok = await engine.actionReturnHeroControl(pi, target.heroIdx, { sourceName: CARD_NAME });
    engine.log('rescue_mission', { player: ps.username, target: hero?.name, kind: 'hero', success: !!ok });
    await engine._delay(ANIM_MS - ANIM_FREI_MS);
    engine.sync();
    return;
  }

  // ── Kreatur ──
  const inst = target.cardInstance || engine.cardInstances.find(c =>
    c.zone === 'support' && c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx && engine.physicalSide(c) === target.owner);
  if (!inst || !istRettbareKreatur(engine, pi, inst)) { return null; }
  const name = inst.name;
  engine._broadcastEvent('play_zone_animation', { type: 'rescue_chains', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, duration: ANIM_MS });
  await engine._delay(ANIM_FREI_MS);
  if (!istRettbareKreatur(engine, pi, inst)) { engine.sync(); return; }   // während der Animation hat sich die Lage geändert (Kette)

  // Platzwahl (optional): in eine freie Zone eines eigenen Helden umsetzen — Abbruch = bleibt liegen, wird aber kontrolliert
  let umgesetzt = false, versucht = false;
  const zonen = zonenFuerKreatur(engine, pi, inst);
  let wahl = null;
  if (zonen.length > 0) {
    const res = await engine.promptGeneric(pi, {
      type: 'zonePick', zones: zonen, title: CARD_NAME, heroShortcut: false,
      description: `Place ${name} into a free Support Zone of a Hero you control — or leave it where it is (you keep control).`,
      previewCardName: name, cancellable: true,
    });
    if (res && !res.cancelled && typeof res.heroIdx === 'number') {
      wahl = zonen.find(z => z.heroIdx === res.heroIdx && z.slotIdx === res.slotIdx && (res.owner == null || z.owner === res.owner)) || null;
    }
  }
  if (!istRettbareKreatur(engine, pi, inst)) { engine.sync(); return; }
  if (wahl && (!engine.supportSlotBelegt(wahl.owner, wahl.heroIdx, wahl.slotIdx)
      || (wahl.shared && require('./_alice-shared').canShareInto(engine, pi, wahl.heroIdx, wahl.slotIdx, name, wahl.owner)))) {
    versucht = true;
    const r = await engine.actionTransferCreature(inst, wahl.owner, wahl.heroIdx, wahl.slotIdx, { sourceName: CARD_NAME, sourceOwner: pi, controller: pi });
    umgesetzt = !!r?.success;
    if (umgesetzt && inst.stolenBy != null) { delete inst.stolenBy; delete inst.stolenFromOwner; }
  }
  if (!umgesetzt) {
    // Ohne Umsetzen übernimmt `kontrolleInPlace`; scheitert der Kontrollwechsel an einer Sperre, fängt die Prüfung `istRettbareKreatur` das schon vorher ab.
    if (versucht) { engine.log('rescue_mission_fizzle', { player: ps.username, creature: name }); engine.sync(); return; }
    kontrolleInPlace(engine, pi, inst);
    engine.log('control_in_place', { player: ps.username, card: name, by: CARD_NAME });
  }
  engine.log('rescue_mission', { player: ps.username, target: name, kind: 'creature', placed: umgesetzt });
  await engine._delay(ANIM_MS - ANIM_FREI_MS);
  engine.sync();

  return true;
}

module.exports = {
  // „Reaction" ohne Ereignis-Trigger: IMMER auch proaktiv im eigenen Zug, ohne Aktionskosten (CARD_API „Reactions: proaktiv spielbar? (Q91)").
  // `isReaction` MIT `reactionCondition`: ohne die Bedingung hieße das Flag „reagiert auf ALLES" (CARD_API, Lehre v830) — die Karte würde in jedem Kettenfenster ohne Ziel angeboten.
  // Mit ihr bietet das Kettenfenster die Karte NUR an, solange es ein legales Rettungsziel gibt, und nur zwischen den Phasen des Gegnerzugs (wie Cure/Juice: sonst fragte jede Aktion nach).
  // Die Puzzle-CPU „feuert jede Reaction, die sie hat" (`puzzleAutoFire`) — so holt sie ein gestohlenes Ziel beim nächsten Phasenwechsel zurück.
  isReaction: true,
  proactivePlay: true,
  inherentAction: true,

  dealsNoAttackDamage: true,      // richtet nie Schaden an (Schadens-Pfeile/Magic Topaz sind an ihr nicht ankettbar)
  requiresTarget: true,           // Blinded-Gating
  blindedEigeneZiele: false,      // die Ziele sind per Definition Gegnerziele → unter Blinded nie spielbar
  takesControlOfTargets: true,    // Boris-Sperre

  /**
   * Kettenfenster: nur beim Phasenwechsel des GEGNERZUGS (dort bietet sich die Rettung an, im eigenen Zug spielt man die Karte proaktiv) und nur mit legalem Ziel,
   * ohne Boris-Sperre des Gegners. Den Wirker (Held mit Fighting Lv1) prüft das Fenster selbst (`_canHeroActivateSurprise`).
   */
  reactionCondition(gs, pi, engine, chainCtx) {
    if (!engine) return false;
    if (gs.activePlayer === pi) return false;
    if (chainCtx?.eventDesc !== 'The phase has ended') return false;
    if (engine.isBorisBlocked({ takesControlOfTargets: true }, pi)) return false;
    return hatZiele(engine, pi);
  },

  /** Grau, solange der Gegner nichts kontrolliert, das ursprünglich mir gehörte. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return hatZiele(engine, pi);
  },

  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.title === CARD_NAME && promptData.type === 'zonePick') {
      const z = (promptData.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    return undefined;
  },

  /**
   * Kettenfenster-Weg (Karte als Reaction aus der Hand gespielt, z. B. von der Puzzle-CPU beim Phasenwechsel): das Kettenglied ruft NUR `resolve` (nicht `onPlay`). Die Zielwahl ist hier
   * Pflicht (die Karte ist schon bezahlt/aufgedeckt, wie bei Cure) und läuft über `promptEffectTarget` mit denselben Zielen wie die proaktive Wahl. Die Puzzle-CPU nimmt das erste Ziel.
   */
  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ziele = [
      ...rettbareHelden(engine, pi).map(({ heroIdx, hero }) => ({ id: `hero-${pi}-${heroIdx}`, type: 'hero', owner: pi, heroIdx, cardName: hero.name })),
      ...rettbareKreaturen(engine, pi).map(inst => {
        const seite = engine.physicalSide(inst);
        return { id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst };
      }),
    ];
    if (ziele.length === 0) { engine.log('reaction_fizzle', { card: CARD_NAME, reason: 'no valid targets' }); return false; }
    const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME, source: CARD_NAME,
      description: 'Choose a target your opponent controls that was originally controlled by you and take permanent control of it.',
      confirmLabel: '⛓️ Rescue!', confirmClass: 'btn-success',
      cancellable: false, maxTotal: 1, minRequired: 1,
    });
    const id = Array.isArray(gewaehlt) ? gewaehlt[0] : gewaehlt;
    const ziel = ziele.find(t => t.id === id);
    if (!ziel) return false;
    return (await rette(engine, pi, ziel)) !== null;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps || !hatZiele(engine, pi)) { gs._spellCancelled = true; return; }

      // ── Ziel: ein Held oder eine Kreatur, die der Gegner kontrolliert und die ursprünglich mir gehörte ──
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: 0,
        dealsDamage: false,
        title: CARD_NAME,
        description: 'Choose a target your opponent controls that was originally controlled by you and take permanent control of it.',
        confirmLabel: '⛓️ Rescue!',
        confirmClass: 'btn-success',
        cancellable: true,
        condition: (t) => {
          if (t.type === 'hero') {
            return t.owner === pi && heldFremdKontrolliert(engine, pi, gs.players[pi]?.heroes?.[t.heroIdx]) && gs.players[pi].heroes[t.heroIdx].hp > 0;
          }
          return istRettbareKreatur(engine, pi, t.cardInstance);
        },
      });
      if (!target) { gs._spellCancelled = true; return; }

      const ergebnis = await rette(engine, pi, target);
      if (ergebnis === null) gs._spellCancelled = true;
    },
  },
};
