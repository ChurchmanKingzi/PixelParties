// ═══════════════════════════════════════════
//  CARD EFFECT: "Undurdle"
//  Creature (Summoning Magic Lv1, Normal, 50 HP) — PP MSRU
//
//  „When this Creature is defeated, you may choose a level 1/2/3 or
//   lower Creature from your discard pile, except "Undurdle", and place
//   it into the Support Zone this Creature occupied."
//
//  ── AUSLEGUNG (Ruling-Vorschlag) ────────────────────────────────────
//  • „level 1/2/3": Staffel nach dem Summoning-Magic-Level des
//    ENTSPRECHENDEN Helden (Held der Zone, die Undurdle belegte) —
//    Summoning Magic 1 → Lv ≤ 1, 2 → Lv ≤ 2, 3 → Lv ≤ 3. Gleiche
//    Staffelschreibweise wie Soul Shard Ka („level 0/1/2") dort.
//    Performance-Kopien zählen (Engine-Zähler `countAbilitiesForSchool`).
//  • „place": PLATZIEREN, nicht Beschwören — keine Schul-/Level-Prüfung
//    des Helden, keine Aktion, Effekte nicht negiert. Als Ruling 25.9.
//    gilt Platzieren aus der Ablage trotzdem als „summoned from the
//    discard pile" (`summonFromDiscard`, Modus 'place').
//  • Kandidaten: NUR echte Creatures (kein Artifact-Creature — Regel für
//    alles, was aus der Ablage aufs Feld kommt), Level nach
//    `effectiveCardLevel`, Sperre `darfAusAblageAufsFeld`, eigene
//    `canSummon`-Bedingungen der Karte, Name ≠ „Undurdle".
//  • Der frei gewordene Platz muss noch frei sein; der Held darf auch
//    tot sein (Platzieren ist erlaubt, Muster der Cycling Demons).
//  • „you may": die Galerie ist abbrechbar — Abbrechen = Verzicht.
//  • Im selben Schlag gefallene Creatures sind wählbar, auch die nach ihr
//    abgewickelten (Entscheidung 158, Spielgestalter 26.12.2026): der Effekt
//    wartet, bis alle Tode des Schlags durch sind (`engine.nachNiederlagen`).
//
//  ── ANIMATION (Als Vorgabe 29.9.) ───────────────────────────────────
//  Wie Necromancy: `necromancy_summon` (Schädel-Ausbruch, Klang
//  `elem_dark`) auf dem Platz, danach landet die Karte. Der Modus
//  'place' von `summonFromDiscard` kennt kein `vorAnim`, deshalb
//  sendet die Karte den Broadcast selbst.
// ═══════════════════════════════════════════

const CARD_NAME = 'Undurdle';

/** Level-Deckel: Summoning-Magic-Level des Helden an dem Platz. */
function levelDeckel(engine, feld, heroIdx) {
  // „level 1/2/3 or lower": mindestens Level 1, auch ohne (wirkende) Summoning Magic (Spielgestalter 23.12.2026)
  return Math.max(1, engine.heroSchoolLevel('Summoning Magic', feld, heroIdx) || 0);   // W4a: harte Negierung -> Stufe 0
}

/** Wiederbelebbare Kreaturen aus der eigenen Ablage. */
function kandidaten(engine, pi, feld, heroIdx, deckel) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const gesehen = new Set();
  const out = [];
  for (const name of (ps?.discardPile || [])) {
    if (name === CARD_NAME || gesehen.has(name)) continue;
    if (!engine.darfAusAblageAufsFeld(name)) continue;
    const cd = db[name];
    if (!cd || cd.cardType !== 'Creature') continue;
    if (engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' }) > deckel) continue;
    if (!engine.platzierbar(name, pi, { seite: feld, heroIdx, quelle: 'discard' })) continue;
    gesehen.add(name);
    out.push({ name, source: 'discard' });
  }
  return out;
}

/** Der Effekt selbst; `feld` = Brettseite der Zone, die Undurdle belegte, `deckel` = Level-Deckel, als sie fiel. */
async function wiederbeleben(ctx, death, feld, deckel) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = death.controller ?? death.owner ?? ctx.cardOwner;   // wer die Kreatur kontrollierte
  const ps = gs.players[pi];
  if (!ps || ps.summonLocked) return;
  const hi = death.heroIdx, slot = death.zoneSlot;
  // Verschwindet die Zone mit Flying Island in the Sky, gibt es sie nicht mehr — gerade eben („belegt") oder schon ganz (der Effekt wartet auf das Ende des Schlags).
  const zoneFrei = () => slot < Math.max(3, (gs.players[feld]?.supportZones?.[hi] || []).length) && !engine.supportSlotBelegt(feld, hi, slot);
  if (!zoneFrei()) return;

  if (require('./_pfad-shared').ablageAusgangGesperrt(engine, pi) || !engine.zonenRechtAmHeld(pi, feld, hi)) return;   // nichts dürfte aus der Ablage bzw. in diese Zone

  const liste = kandidaten(engine, pi, feld, hi, deckel);
  if (liste.length === 0) return;

  const gewaehlt = await ctx.promptCardGallery(liste, {
    title: CARD_NAME,
    description: `Undurdle was defeated. Choose a Lv ${deckel} or lower Creature from your discard pile to place into its Support Zone.`,
    cancellable: true,
  });
  if (!gewaehlt?.cardName) return;
  const name = gewaehlt.cardName;
  // Nach der Wahl neu pruefen — waehrend der Abfrage kann sich das Brett aendern.
  if (!zoneFrei() || !(ps.discardPile || []).includes(name)) return;

  // Ab hier gibt es kein Zurueck: Auftritt, dann die Necromancy-Animation.
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: `undurdle:${death.instId}` });
  engine._broadcastEvent('play_zone_animation', {
    type: 'necromancy_summon', owner: feld, heroIdx: hi, zoneSlot: slot,
  });
  await engine._delay(800);

  const res = await engine.summonFromDiscard(pi, pi, name, hi, slot, {
    mode: 'place', source: CARD_NAME, placeOpts: { hookExtras: { _festeZone: true } },   // Pflicht-Kosten zahlen, Zone steht fest
    ...(feld !== pi ? { heldSeite: feld } : {}),
  });
  engine.log('undurdle_place', {
    player: ps.username, placed: name, placedOk: !!res?.inst, cap: deckel,
  });
  engine.sync();
}

module.exports = {
  activeIn: ['support'],
  // Der Tod erwischt oft Undurdle UND seinen Helden im selben Schlag.
  bypassDeadHeroFilter: true,

  cpuMeta: {
    preferDead: true,   // will sterben: der Tod holt eine Creature aus der Ablage auf den Platz (Spielgestalter 11.12.2026)
    /** Tod nützt (CPU verteilt Schaden auf eigene Ziele, `_cpu-eigenschaden.js`): eine passende Creature liegt in der Ablage. */
    todNuetzt(engine, inst) {
      if (!inst || inst.counters?.negated || inst.counters?.nulled) return false;
      const pi = inst.controller ?? inst.owner;
      const ps = engine.gs.players[pi];
      if (!ps || ps.summonLocked) return false;
      try {
        const feld = engine.physicalSide(inst);
        return kandidaten(engine, pi, feld, inst.heroIdx, levelDeckel(engine, feld, inst.heroIdx)).length > 0;
      } catch { return false; }
    },
  },

  // CPU: eine kostenlose Wiederbelebung — Bestaetigungen immer bejahen.
  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    onCreatureDeath: (ctx) => {
      const death = ctx.creature;
      if (!death || death.name !== CARD_NAME || death.instId !== ctx.card.id) return;
      const feld = ctx._engine.physicalSide(ctx.card), deckel = levelDeckel(ctx._engine, feld, death.heroIdx);
      return ctx._engine.nachNiederlagen(() => wiederbeleben(ctx, death, feld, deckel));
    },
  },
};
