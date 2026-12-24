// ═══════════════════════════════════════════
//  CARD EFFECT: "Heat Wave"
//  Spell (Destruction Magic Lv3, Normal)
//
//  Every target on the board EXCEPT the casting
//  Hero either:
//    • gets permanently Burned (if not already
//      Burned and not burn-immune), OR
//    • takes 150 `destruction_spell` damage (if
//      it was already Burned before resolution).
//
//  Burn-immune targets that aren't already
//  Burned do nothing — the flame animation still
//  plays on them (per user spec: "animation for
//  this should be wide lines of flames shooting
//  at all targets except the user (even immune
//  ones!)").
//
//  Damage-lock edge case: if the caster's own
//  state carries `damageLocked` (Flame Avalanche's
//  rest-of-turn debuff), the damage branch is
//  suppressed — Welle 14 (Q170, Al: „Nur Schaden
//  an Gegnerzielen, eigene kann man noch normal
//  treffen"): NUR fuer Ziele, die der GEGNER
//  kontrolliert; eigene vorverbrannte Ziele nehmen
//  weiter 150. Burns still apply to the non-
//  already-burned, non-immune targets. The card
//  is still CAST (spell-school cost paid, HOPT
//  consumed) — it just skips the damage leg an
//  Gegnerzielen.
//
//  Play-time usability:
//    • Normal: usable if at least one non-caster
//      target would do something (take a new Burn
//      OR take damage because it's already Burned).
//    • Damage-locked: usable only if at least one
//      non-caster target can still be Burned
//      (i.e. not already Burned AND not immune) OR
//      an own already-Burned target would still
//      take damage (Q170).
//      Matches the user spec: "Heat Wave is still
//      usable unless ALL possible targets are
//      already Burned or immune to being Burned".
//
//  spellPlayCondition runs before we know which
//  Hero will cast, so it enumerates every live
//  Hero on both sides as a potential non-caster
//  target — over-inclusive, but the per-hero
//  level-/lock-check gates the bad cases.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { kreaturAlsAnwender } = require('./_kreatur-wirker-shared');

const CARD_NAME = 'Heat Wave';
const DAMAGE    = 150;
/** CPU-Bilanz: Wert eines neu angebrannten Helden (Brettskala; die Brettbewertung rechnet einen Brand-Stapel mit 15, hier etwas mehr: der Brand ist dauerhaft). */
const HELD_BRAND_WERT = 20;
/** Brand-Deck (Spielgestalter 23.12.2026): ein neu verbrannter GEGNERheld ist der Aufbau des Plans — 60 Schaden je Zug für den Rest des Spiels und das Ziel des
 *  nächsten Heat Wave (150). Mit Goff + Gon (`cpuMeta.gegnerBrandFaktor`) doppelt. */
const GEGNER_BRAND_WERT = 40;
const BRAND_TICK = 60;
/** Ein Brand-Tick, der den Helden zu Beginn seines nächsten Zuges besiegt, zählt fast wie ein Kill (Heilung dazwischen ist möglich). */
const TICK_KILL = 0.85;
/** Wert von `d` Schaden an einem Helden mit `hp` HP (beide Seiten gleich): Kill 500 + HP; Rest fällt im folgenden Tick → fast ein Kill (eigene Seite halb so
 *  sicher: bis dahin lässt sich noch heilen); sonst der Schaden, gewichtet mit dem Anteil an den Rest-HP (150 von 400: 146, 150 von 220: 192, 150 von 600: 128). */
function trefferWert(hp, d, tick, gegner) {
  if (d >= hp) return 500 + hp;
  const teil = d * (0.6 + d / hp);
  return hp - d <= tick ? Math.max(teil, (gegner ? TICK_KILL : TICK_KILL / 2) * (500 + hp)) : teil;
}
/** Je Karte, die ein Brand-Zieher (Luna Pele, `cpuMeta.brandZiehen`) für die neu verbrannten Ziele zieht (Kartenwert der Brettskala, wie `KARTE_RUECKFALL`). */
const BRAND_ZUG_WERT = 20;

/**
 * Is a resolved target currently Burned?
 * Heroes check `statuses.burned`, creatures check `counters.burned`.
 */
function targetIsBurned(engine, t) {
  if (t.type === 'hero') {
    return !!engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.statuses?.burned;
  }
  return !!t.inst?.counters?.burned;
}

/**
 * Can the target receive a new Burned status right now? Targeting-
 * side gate — omni-immune Creatures (Cardinal Beasts etc.) stay in
 * the AoE pool so the flame_strike animation lands on them; the
 * actual Burn application fizzles silently inside the resolve loop
 * via `applyCreatureStatus` (which gates on `canApplyCreatureStatus`).
 * Mirrors the hero-side gates that `addHeroStatus` would hit
 * (immune / charmed / burn_immune).
 */
function targetCanBeBurned(engine, t, quelle = null) {
  if (t.type === 'hero') {
    const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    if (hero.statuses?.burned) return false; // Already — not "can-be-newly".
    if (engine.statusSchutzAufgehoben?.('burned', hero)) return true;   // 23.10. Tearing Mountain: kein Schutz verhindert Burn
    if (hero.statuses?.immune) return false;
    // Charme schuetzt nur in seiner Auspraegung (Styx: gar nicht).
    if (hero.statuses?.charmed && engine._charmBlocksFrom(hero, quelle)) return false;
    if (hero.statuses?.burn_immune) return false;
    return true;
  }
  if (!t.inst) return false;
  if (t.inst.counters?.burned) return false;
  return engine.canTargetForStatus(t.inst, 'burned');
}

/**
 * Gather every live non-caster target on the board.
 * If `casterIdx` is provided (at resolution time), the caster's hero is
 * filtered out. At play-condition time the caster isn't known yet, so
 * `casterIdx = -1` keeps all heroes in the pool.
 */
function collectTargets(engine, pi, casterHeroIdx) {
  const gs = engine.gs;
  const cardDB = engine._getCardDB();
  const targets = [];
  const kreatur = casterHeroIdx >= 0 ? kreaturAlsAnwender(engine) : null;   // Demon's Gate wirkt: ausgenommen ist sie, nicht ihr Wirts-Hero
  for (let tpi = 0; tpi < engine.playerCount(); tpi++) {
    const ps = gs.players[tpi];
    if (!ps) continue;
    // Heroes
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      if (tpi === pi && hi === casterHeroIdx && !kreatur) continue; // Skip caster
      targets.push({ type: 'hero', owner: tpi, heroIdx: hi });
    }
    // Creatures — je Kontrolleur genau einmal (Styx 28.9.: das alte
    // Oder-Muster zaehlte gestohlene/seitenfremde doppelt).
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) !== tpi || inst.zone !== 'support') continue;
      if (inst.faceDown || (kreatur && inst === kreatur.inst)) continue;
      const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
      if (!cd || !hasCardType(cd, 'Creature')) continue;
      targets.push({
        type: 'creature',
        owner: engine.physicalSide(inst),
        heroIdx: inst.heroIdx,
        slotIdx: inst.zoneSlot,
        inst,
      });
    }
  }
  return targets;
}

/**
 * Welle 14 (Q170): Kontrolliert der GEGNER dieses Ziel? Nur dort greift die Schadenssperre
 * (`ps.damageLocked`, Flame Avalanche / Last Resort: „… to targets your opponent controls").
 * Kreatur: Kontrolleur; Held: Kontrolleur der Spalte (`kontrolleurVonHeld`, Uebernahme).
 */
function gegnerKontrolliert(engine, t, pi) {
  if (t.type === 'hero') return engine.kontrolleurVonHeld(t.owner, t.heroIdx) !== pi;
  return (t.inst?.controller ?? t.inst?.owner) !== pi;
}

/** Brettweite Heat-Wave-Animation (Client: `heat_wave`); wartet, bis die Schwaden das Brett erfasst haben. */
async function heissWindBild(engine, owner) {
  engine._broadcastEvent('play_zone_animation', {
    type: 'heat_wave', zoneType: 'board', owner, heroIdx: -1, zoneSlot: -1, duration: 2800,
  });
  await engine._delay(1300);
}

module.exports = {
  cpuMeta: { brandFlaeche: true },   // `_brand-cpu.js`: trifft schon Verbrannte mit 150 und verschont seinen Wirker (Luna Kiai verbrennt deshalb bevorzugt ihn)
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  // Negiert, bevor der Effekt lief: dasselbe Bild, EIN Broadcast.
  async spellVisual(engine, info) {
    if (info.schonGezeigt?.zone?.has('heat_wave')) return;   // der Effekt hat es schon gespielt
    await heissWindBild(engine, info.heroOwner ?? info.owner ?? 0);
  },

  /**
   * CPU (W82b, Al 27.10.2026 — ersetzt die Schwelle von W80a): Heat Wave brennt AUCH die eigenen Ziele an (alle ausser dem Wirker). Gespielt wird genau dann, wenn
   *   Gewinn = Σ Wert der gegnerischen Kreaturen, die an den 150 Schaden (nur schon Brennende) WIRKLICH sterben und NICHT geschuetzt sind
   *            + Heldenwirkung des Kartentextes (gegnerische Helden: 150 Schaden an schon Brennenden, Tod = 500 + HP, neuer Brand)
   *   > Verbrauch = Σ Wert der verbrauchten Ressourcen (diese Karte, die Hauptaktion — nicht als Zusatzaktion) + Σ Wert der EIGENEN Kreaturen, die sterben und nicht geschuetzt sind
   *            + Heldenwirkung auf die eigene Seite (eigene Helden ausser dem Wirker, wie oben).
   * Brand-Deck (Spielgestalter 24.12.2026: „auch, wenn eigene Ziele brennen, soll das kein automatischer Ausschluss für Heat Wave sein … abwägen, ob sie kills holen
   * kann, wie viel der Schaden am Gegner im Vergleich zum eigenen Wert ist"): Schaden zählt auf beiden Seiten nach dem Anteil an den Rest-HP (`trefferWert`), ein
   * Gegner, den der folgende Brand-Tick besiegt, fast wie ein Kill; fällt der letzte gegnerische Held, wird immer gespielt. Eigene neue Brände, die ein Heiler in
   * diesem Zug noch nimmt (`heilKapazitaet`), kosten kaum etwas, eigene Verbrannte mit Dichotomy nur den halben Schaden.
   * Neu angebrannte Kreaturen und Teilschaden an Ueberlebenden zaehlen NICHT (nur Toetungen). Geschuetzt/Burn-Immune/Schadenssperre wie im Effekt; Erste-Runden-Geschuetzter unantastbar
   * (`_kreaturen-bilanz.js` `flaechenEntscheidung`, `engine.kreaturGeschuetztVor`).
   */
  cpuPlayVeto(engine, pi, heroIdx, opts) {
    try {
      const KB = require('./_kreaturen-bilanz');
      const gs = engine.gs, ps = gs.players[pi];
      if (!ps) return false;
      const damageLocked = !!ps.damageLocked;
      const targets = collectTargets(engine, pi, Number.isInteger(heroIdx) ? heroIdx : -1);
      const ziele = [];
      let heldenGewinn = 0, heldenVerlust = 0;
      const prot = gs.firstTurnProtectedPlayer;
      // Brand-Deck: Faktor für Gegner-Brand (Goff mit Gon), eigener Tick neutral (Luna Kiai), Ziehen je neuem Brand (Luna Pele).
      const BC = require('./_brand-cpu');
      const brandFaktor = BC.gegnerBrandFaktor(engine, pi);
      const eigenNeutral = BC.eigenerBrandNeutral(engine, pi);
      const eigenFaktor = BC.eigenBrandSchaden(engine, pi);
      let neueBraende = 0, gegnerHelden = 0, gegnerTote = 0;
      const eigeneNeue = [];
      for (const t of targets) {
        const gegner = gegnerKontrolliert(engine, t, pi);
        const vorBrand = targetIsBurned(engine, t);
        const schaden = vorBrand && !(damageLocked && gegner);
        if (t.type === 'creature') {
          if (t.inst && schaden) ziele.push({ inst: t.inst, art: 'damage', amount: gegner ? DAMAGE : Math.ceil(DAMAGE * eigenFaktor) });   // nur Schaden kann toeten; ein neuer Brand zaehlt nicht
          else if (!vorBrand && !(prot != null && t.owner === prot && pi !== prot) && targetCanBeBurned(engine, t, pi)) neueBraende++;
          continue;
        }
        const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
        if (!h?.name || h.hp <= 0) continue;
        if (gegner) gegnerHelden++;
        if (prot != null && t.owner === prot && pi !== prot) continue;   // Erste-Runden-Immunitaet: unantastbar
        let v = 0;
        if (schaden && !h.statuses?.shielded) {
          const d = gegner ? DAMAGE : Math.ceil(DAMAGE * eigenFaktor);
          if (gegner && d >= h.hp) gegnerTote++;
          // Der Tick danach: der Gegner brennt zu Beginn SEINES Zuges (mit Goff + Gon doppelt), eigene Helden erst im nächsten eigenen Zug.
          v = trefferWert(h.hp, d, gegner ? BRAND_TICK * brandFaktor : (eigenNeutral ? 0 : BRAND_TICK), gegner);
        }
        else if (!vorBrand && targetCanBeBurned(engine, t, pi)) {
          neueBraende++;
          if (gegner) v = h.hp <= BRAND_TICK * brandFaktor ? TICK_KILL * (500 + h.hp) : GEGNER_BRAND_WERT * brandFaktor;
          else if (!eigenNeutral) eigeneNeue.push(h.hp <= BRAND_TICK ? TICK_KILL * (500 + h.hp) : HELD_BRAND_WERT);
        }
        if (v <= 0) continue;
        if (gegner) heldenGewinn += v; else heldenVerlust += v;
      }
      if (gegnerHelden > 0 && gegnerTote === gegnerHelden) return false;   // der letzte gegnerische Held fällt
      // Eigene neue Brände: die teuersten nimmt zuerst ein Heiler (Main Phase 2, vor dem ersten Tick), der Rest zählt voll.
      eigeneNeue.sort((a, b) => b - a).slice(BC.heilKapazitaet(engine, pi)).forEach(w => { heldenVerlust += w; });
      heldenGewinn += Math.min(neueBraende, BC.brandZiehenRest(engine, pi)) * BRAND_ZUG_WERT;
      const r = KB.flaechenEntscheidung(engine, pi, {
        kartenName: CARD_NAME, quelle: { name: CARD_NAME, owner: pi, controller: pi, heroIdx: Number.isInteger(heroIdx) ? heroIdx : -1 },
        additional: KB.alsZusatzaktion(engine, module.exports, pi, heroIdx, opts),
        ziele, damageType: 'destruction_spell', heldenGewinn, heldenVerlust,
      });
      return !r.spielen;
    } catch {
      return false;   // die Heuristik darf nie einen legalen Play verhindern
    }
  },

  /**
   * Gate the card out of hand-playability when it would do literally
   * nothing. Over-inclusive on caster identity (see header), which is
   * fine — the worst case is showing the card as playable when only
   * the caster's own hero would qualify, which is still a legal cast
   * (the spell just does nothing to that slot either way).
   */
  spellPlayCondition(gs, playerIdx, engine) {
    const ps = gs.players[playerIdx];
    if (!ps) return false;
    // casterHeroIdx = -1 → nothing is excluded. The gate only cares
    // "would SOMETHING happen to at least one target?".
    const pool = collectTargets(engine, playerIdx, -1);
    if (pool.length === 0) return false;
    const damageLocked = !!ps.damageLocked;
    for (const t of pool) {
      const burned = targetIsBurned(engine, t);
      const canBurn = targetCanBeBurned(engine, t, playerIdx);
      if (damageLocked) {
        // Burn leg live (non-burned, non-immune target) — oder (Q170) ein EIGENES vorverbranntes Ziel nimmt noch Schaden.
        if (canBurn) return true;
        if (burned && !gegnerKontrolliert(engine, t, playerIdx)) return true;
      } else {
        // Either a new burn or a damage-the-already-burned hit counts.
        if (canBurn || burned) return true;
      }
    }
    return false;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps      = gs.players[pi];
      if (!ps) return;
      const damageLocked = !!ps.damageLocked;

      // Der Anwender steht in seiner physischen Spalte (geliehener Held).
      let targets = collectTargets(engine, ctx.cardHeroOwner ?? pi, heroIdx);
      if (targets.length === 0) return;

      // Ida („never hit more than 1 target with a Destruction Spell"): EIN gewähltes Ziel statt aller (wie Cataclysm, Armageddon). Die Wahl öffnet die Reaktionsfenster selbst.
      const idaEinzel = !!engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, heroIdx)?.forcesSingleTarget;
      if (idaEinzel) {
        const gleich = (x, t) => (x.type === 'hero') === (t.type === 'hero') && (t.type === 'hero' ? x.owner === t.owner && x.heroIdx === t.heroIdx : x.cardInstance?.id === t.inst.id);
        const w = await ctx.promptDamageTarget({
          side: 'any', types: ['hero', 'creature'], damageType: 'destruction_spell', baseDamage: targets.some(t => targetIsBurned(engine, t)) ? DAMAGE : 0,
          title: CARD_NAME, description: `Burn a single target. If it is already Burned, it takes ${DAMAGE} damage instead.`,
          confirmLabel: '🔥 Burn!', confirmClass: 'btn-danger', cancellable: false,   // pflichtwahl: Idas Einzelziel-Wahl ist Pflicht, wie in `actionAoeHit`
          condition: (x) => targets.some(t => gleich(x, t)),
        });
        if (!w) return;
        targets = targets.filter(t => gleich(w, t));
        if (targets.length === 0) return;
      }

      // ── Animation: heisse rote Winde mit Flammen, die das ganze Brett einhuellen ──
      // (Als Vorgabe 3.10.) Brettweit, EIN Broadcast — laeuft VOR dem Reaktionsfenster;
      // wird der Zauber danach negiert, spielt die Engine kein zweites Bild (`bilderGespielt`).
      await heissWindBild(engine, ctx.cardHeroOwner ?? pi);

      // ── Resolve effects ──
      // Snapshot burn-state BEFORE any status/damage application so the
      // "already Burned?" test isn't muddled by this card's own burns.
      // (A target that becomes Burned mid-resolution should NOT then
      // take 150 damage from a later iteration — card text is "already
      // Burned", meaning prior to this cast.)
      const preBurned = targets.map(t => targetIsBurned(engine, t));

      // AoE-Prinzip (markieren/Immunität → reagieren → wirken → Tode): alle Ziele
      // werden getroffen (auch immune, nur für die Animation), schon Brennende nehmen
      // Schaden, die anderen bekommen Burned — das läuft in `wirkung`, VOR den Toden.
      const quelle = { name: CARD_NAME, owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
      const ziele = targets.map((t, i) => {
        const amount = (preBurned[i] && !(damageLocked && gegnerKontrolliert(engine, t, pi))) ? DAMAGE : 0;   // Q170: Sperre nur fuer Gegnerziele
        return t.type === 'hero'
          ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx, amount }
          : { type: 'creature', inst: engine.cardInstances.find(c => c.id === t.inst.id), amount };
      });
      await engine.dealDamageToTargets({ ...quelle, cardInstance: ctx.card }, ziele, {
        damage: DAMAGE, damageType: 'destruction_spell', sourceName: CARD_NAME,
        istFlaeche: !idaEinzel, hitDelay: 0, bilderGespielt: true,
        // Redirecting Aura (Spielgestalter 24.12.2026): der umgelenkte Treffer richtet sich nach dem NEUEN Ziel — war es vor diesem Zauber schon verbrannt, nimmt es dafür 150.
        umgeleiteterBetrag: (neu) => {
          const i = targets.findIndex(t => (neu.hero ? t.type === 'hero' && t.owner === neu.owner && t.heroIdx === neu.heroIdx : t.type !== 'hero' && t.inst.id === neu.inst?.id));
          return i >= 0 ? ziele[i].amount : 0;
        },
        ...(idaEinzel ? { surpriseCheck: false, postTargetCheck: false } : {}),
        wirkung: async ({ heroes, creatures }) => {
          // Redirecting Aura: wer nicht mehr in der Trefferliste steht (umgelenkt), brennt nicht.
          const trifft = (t) => t.type !== 'hero' ? creatures.some(c => c.id === t.inst.id)
            : (heroes.some(h => h.owner === t.owner && h.heroIdx === t.heroIdx) || !!gs.players[t.owner]?.heroes?.[t.heroIdx]?.statuses?.shielded);
          for (let i = 0; i < targets.length; i++) {
            const t = targets[i];
            if (preBurned[i] || !trifft(t) || !targetCanBeBurned(engine, t, pi)) continue;
            if (t.type === 'hero') {
              await engine.addHeroStatus(t.owner, t.heroIdx, 'burned', {
                permanent: true, appliedBy: pi, _skipReactionCheck: true,
              });
            } else {
              const inst = engine.cardInstances.find(c => c.id === t.inst.id);
              if (inst && inst.zone === 'support') {
                const applied = await engine.applyCreatureStatus(inst, 'burned', {
                  sourceOwner: pi, source: CARD_NAME,
                });
                if (applied) engine.log('creature_burned', { card: inst.name, owner: inst.owner, by: CARD_NAME });
              }
            }
          }
        },
      });

      engine.log('heat_wave', {
        player: ps.username,
        damageLocked,
        targetCount: targets.length,
      });
      engine.sync();
    },
  },
};
