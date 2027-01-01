// ═══════════════════════════════════════════
//  CARD EFFECT: "Johanna, Crusader of Light"
//  Hero — Two passive effects:
//    1) Other Heroes you control are immune to
//       negative status effects, while Johanna is
//       alive and not incapacitated (Frozen,
//       Stunned, Negated).
//    2) Once per turn, when another target you
//       control takes damage, you may redirect
//       half of it (rounded up) to this Hero.
//
//  Wiring:
//    • Status-immunity gate lives ENGINE-SIDE in
//      `actionAddStatus` (right next to the first-
//      turn-protection / charmed / immune blocks).
//      Heroes can still be CHOSEN as targets — the
//      status simply doesn't land. Johanna herself
//      isn't covered by her own protection. See
//      `_engine.js` for the gate.
//    • When Johanna becomes un-incapacitated
//      (frozen/stunned/negated removed, or revived
//      via heal-from-zero), `cleanseAllies` strips
//      every cleansable negative status from her
//      sibling Heroes and fires the
//      `johanna_cleanse` golden-light animation on
//      each affected slot. Triggered from
//      `onStatusRemoved` and `afterHeal`.
//    • Damage redirect uses `beforeDamage` (Hero
//      target) and `beforeCreatureDamageBatch`
//      (Creature targets, batched). The handler
//      prompts the controller; on accept, splits
//      the entry's amount and queues a follow-up
//      `actionDealDamage` to Johanna for the
//      redirected half. The recursive damage call
//      to Johanna re-enters beforeDamage, but the
//      `target === johannaHero` self-skip prevents
//      re-redirect, and the HOPT lockout prevents
//      double-trigger across instances even if
//      somehow re-entered.
//    • ★ Ruling Al (Welle 2, „Johanna × True Damage"): Auch unverhinderbarer / unreduzierbarer
//      Schaden („cannot be reduced or negated": Pressure Projectile, Surefire Shot, Rockfall,
//      Piercer of Heavens …) darf umgeleitet werden — ABER das ursprüngliche Ziel nimmt
//      TROTZDEM den vollen Schaden; Johanna nimmt die Hälfte (aufgerundet) ZUSÄTZLICH (der
//      angerichtete Schaden insgesamt steigt). Ihre Hälfte ist selbst True Damage (gleiche
//      Quelle/Typ). Held-Ziele: Hook `beforeTrueDamage` (Engine, nur Erhöhungen — Johanna
//      senkt hier nichts); Kreaturen-Ziele: `beforeCreatureDamageBatch` (Eintrag trägt
//      `trueDamage`/`cannotBeReduced`, dann wird der Eintrag nicht gesenkt). Dasselbe gilt
//      für Schaden, den ein anderer Effekt per `cannotBeReduced` schützt (Ida, Club of Gobbo).
//      NICHT umleitbar: Quellen mit `cannotBeRedirected` (Acid Vial, Glasowt: „cannot be
//      reduced, redirected or negated") — Konvention wie bei Mean Cute Cat.
//    • ★ Spielgestalter-Entscheidung 17.11.2026: Gegen Quellen, auf die der Gegner nicht
//      reagieren darf („cannot be reacted to": Surefire Shot, Midnight Assault — `engine._reaktionGesperrt`),
//      wird die Umleitung der Haelfte NICHT angeboten.
//    • HOPT key: `johanna_redirect:<ownerIdx>:<heroIdx>`.
//      Per-instance (each Johanna copy is
//      independent — multi-Johanna setups are rare
//      but possible via Mary's Lv-bypass etc.).
// ═══════════════════════════════════════════

const { heldenSperreKey } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { getCleansableStatuses, frostStumm, getrageneStatus } = require('./_hooks');

const { istHeldenTraeger } = require('./_gained-effects-shared');   // auch der Träger eines GEWONNENEN Effekts (Dangerous Knowledge, Pseudonia, Night …)

const CARD_NAME = 'Johanna, Crusader of Light';

/** Text der Bestätigung: normal = Umleitung der Hälfte; unreduzierbar bzw. von Johanna unberührt (Blackport Soldier #55, Entscheidung 151) = Ziel nimmt alles, Johanna ZUSÄTZLICH die Hälfte. */
function _umleitungsText(redirected, amount, fromName, additiv, unberuehrt = false) {
  return additiv
    ? `${unberuehrt ? `${fromName} is unaffected by your other cards` : 'This damage cannot be reduced'}: ${fromName} still takes all ${amount}. Take an additional ${redirected} damage on ${CARD_NAME}? (Once per turn — accepting locks out further redirects this turn.)`
    : `Redirect ${redirected} of ${amount} damage from ${fromName} to ${CARD_NAME}? (Once per turn — accepting locks out further redirects this turn.)`;
}

/**
 * True when Johanna is alive and not incapacitated by frozen / stunned
 * / negated. The status-immunity gate (in `_engine.js`'s
 * `actionAddStatus`) and the redirect hooks below all key off this.
 */
function _johannaActive(engine, johannaHero) {
  if (!johannaHero || johannaHero.hp <= 0) return false;
  const s = johannaHero.statuses;
  if (frostStumm(engine, johannaHero) || s?.stunned || s?.negated) return false;
  return true;
}

/**
 * Strip every cleansable negative status from Johanna's sibling Heroes.
 * Fires the golden-light animation per slot that actually had something
 * removed. Called when Johanna transitions back to "active" (frozen/
 * stunned/negated removed, or healed from 0 HP).
 */
/**
 * ★ v1315 (Als Vorgabe 23.9.): Johanna springt dazwischen — derselbe
 * Ramm-Dash wie bei Martyry, von ihrer Heldenzone auf das urspruengliche
 * Ziel, mit Lichtschimmer dort. Erst danach trifft sie die umgeleitete
 * Haelfte.
 */
async function _dashZumZiel(engine, ownerIdx, johannaIdx, zielHeroIdx, zielSlot, zielOwner = ownerIdx) {
  const johanna = engine.gs.players[ownerIdx]?.heroes?.[johannaIdx];
  // v1316: nur bis zum AUFPRALL warten — der Schaden faellt im Moment der
  // Beruehrung, Johannas Rueckflug laeuft dabei weiter.
  await engine.rammeBisKontakt({
    sourceOwner: ownerIdx, sourceHeroIdx: johannaIdx,
    targetOwner: zielOwner, targetHeroIdx: zielHeroIdx,
    targetZoneSlot: zielSlot == null ? undefined : zielSlot,
    cardName: johanna?.name || CARD_NAME, duration: 1200,
  });
  engine._broadcastEvent('play_zone_animation', {
    type: 'heal_sparkle', owner: zielOwner, heroIdx: zielHeroIdx, zoneSlot: zielSlot == null ? -1 : zielSlot,
  });
}

// Styx 28.9.: „Other Heroes you control" = Helden, die Johannas
// KONTROLLEUR `ctrlIdx` kontrolliert (beide Spalten); Johanna selbst
// wird ueber das Objekt ausgeschlossen, Zonen/Animation physisch.
async function _cleanseAllies(engine, ctrlIdx, johannaHero) {
  const ps = engine.gs.players[ctrlIdx];
  if (!ps) return;
  const cleansable = getCleansableStatuses();
  let anyCleansed = false;
  for (const { physOwner, heroIdx: hi, hero: ally } of engine.heroesControlledBy(ctrlIdx)) {
    if (ally === johannaHero) continue;
    if (!ally?.name || ally.hp <= 0) continue;
    if (!ally.statuses) continue;
    // Quick gate: skip if the ally has nothing to cleanse.
    const has = cleansable.some(k => getrageneStatus(ally)[k]);
    if (!has) continue;

    const removed = await engine.cleanseHeroStatuses(ally, physOwner, hi, cleansable, CARD_NAME, { sourceOwner: ctrlIdx });   // Engine-direkt 1.12.2026: Quellen-Seite (Golden-Apple-Held prallt ab)
    if ((removed || []).length === 0) continue;

    anyCleansed = true;
    engine._broadcastEvent('play_zone_animation', {
      type:    'johanna_cleanse',
      owner:   physOwner,
      heroIdx: hi,
      zoneSlot: -1,
    });
  }
  if (anyCleansed) {
    engine.log('johanna_cleanse', { player: ps.username });
    engine.sync();
  }
}

/**
 * Hero-target damage redirect. Half (rounded up) of the incoming
 * damage to a sibling hero is rerouted to Johanna. The "split" is
 * done by reducing `ctx.amount` and dealing a fresh damage call to
 * Johanna for the redirected amount.
 *
 * `istTrue` (Hook `beforeTrueDamage`) bzw. `ctx.cannotBeReduced` (z. B. Ida, Club of Gobbo):
 * unreduzierbarer Schaden — das Ziel nimmt ALLES, Johannas Hälfte kommt ZUSÄTZLICH
 * (Ruling Al, Welle 2); bei True Damage ist ihre Hälfte selbst True Damage.
 */
async function _heldUmleitung(ctx, istTrue) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const johannaInst = ctx.card;
  if (!johannaInst || !istHeldenTraeger(johannaInst)) return;
  if (istTrue && ctx.cancelled) return;   // z. B. von Mean Cute Cat schon umgeleitet
  const target = ctx.target;
  if (!target || target.hp == null) return;
  if (ctx.amount == null || ctx.amount <= 0 || require('./_treffer-marke').heldTrefferNegiert(engine, ctx)) return;
  if (engine.schadenNichtUmleitbar(ctx.source, ctx.cannotBeRedirected)) return;   // Acid Vial: „cannot be … redirected"

  const ownerIdx = ctx.cardHeroOwner ?? johannaInst.owner;
  const ownerPs = gs.players[ownerIdx];
  if (!ownerPs) return;
  const johannaHero = ownerPs.heroes?.[johannaInst.heroIdx];
  if (!_johannaActive(engine, johannaHero)) return;
  if (johannaHero === target) return; // self-target — no redirect

  // Target must be another Hero Johanna's CONTROLLER controls.
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Ziels
  // nur noch fuer Animation/Index.
  const ctrl = engine.heroSideOf(ownerIdx, johannaHero);
  if (engine._reaktionGesperrt(ctrl)) return;   // „cannot be reacted to" (Surefire Shot): kein Angebot (Spielgestalter-Entscheidung 17.11.2026)
  const tgtOwner = engine._findHeroOwner(target);
  if (tgtOwner < 0 || engine.heroSideOf(tgtOwner, target) !== ctrl) return;

  const hoptKey = heldenSperreKey('johanna_redirect', ctrl);   // Styx 28.9.: Sperre beim Kontrolleur
  if (gs.hoptUsed?.[hoptKey] === gs.turn) return;

  const gesamt = ctx.amount + (istTrue ? 0 : engine.ausstehenderZuschlag(ctx.source, ctx.type));   // Elixir of Strength, Unreasonable Anger kommen erst nach der Hook-Runde dazu
  const redirected = Math.ceil(gesamt / 2);
  if (redirected <= 0) return;
  const additiv = !!(istTrue || ctx.trueDamage || ctx.cannotBeReduced);

  // Prompt the controller. Decline → leave the damage intact and
  // DON'T mark HOPT, so a later damage instance this turn can still
  // be redirected.
  const choice = await engine.promptGeneric(ctrl, {
    type:        'confirm', gerrymanderEligible: true,
    title:       CARD_NAME,
    message:     _umleitungsText(redirected, gesamt, target.name || 'your Hero', additiv),
    confirmLabel: additiv ? '✨ Yes, take it too!' : '✨ Yes, redirect!',
    cancelLabel:  'No',
    cancellable: true,
    additiv,
  });
  if (!choice) return;
  if (typeof choice === 'object' && (choice.cancelled || choice.confirmed === false)) return;

  // Commit the redirect.
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[hoptKey] = gs.turn;
  if (await engine._passivAusloesungNegiert(CARD_NAME, ctrl, johannaInst.heroIdx, { quelle: ctx.source, negiert: 'schaden' })) { engine.sync(); return; }   // „you may redirect": freiwillig, also kettbar (Stubborn Getaway, Unguarded Gate; Spielgestalter 24.12.2026)
  // `ctx.amount` is a COPY of `hookCtx.amount` (the engine spreads
  // hookCtx into ctx, which clones primitives by value). Writing
  // through `ctx.modifyAmount` is the canonical path — it updates
  // `hookCtx.amount`, which is what the engine reads after the
  // hook returns. The previous `ctx.amount -= redirected` only
  // mutated the local copy, so the original target still took
  // full damage AND Johanna ate the redirected half on top.
  // (Bei `cannotBeReduced` ist `modifyAmount(-n)` ein No-op, bei True Damage senken wir gar nicht.)
  if (!istTrue) {
    const anteil = Math.min(redirected, ctx.amount);   // was der Zuschlag nach der Hook-Runde beiträgt, wird flach abgezogen
    ctx.abspalten(anteil);
    if (redirected > anteil) ctx.modifyAmount(anteil - redirected);
  }
  await _dashZumZiel(engine, ownerIdx, johannaInst.heroIdx,
    gs.players[tgtOwner].heroes.indexOf(target), null, tgtOwner);

  // Deal the redirected half to Johanna. The recursive damage call
  // re-enters this hook, but target === johannaHero short-circuits
  // immediately, and the HOPT lockout above is the belt-and-
  // suspenders backstop.
  if (istTrue) await engine.actionDealTrueDamage(ctx.source, johannaHero, redirected, { type: ctx.type || 'other' });
  else await engine.actionDealDamage(ctx.source, johannaHero, redirected, ctx.type || 'normal', { ohneZuschlag: true });
}

module.exports = {
  // CPU: confirm Johanna's damage-redirect prompt — the default brain
  // declines cancellable confirms outside a card-cast (beforeDamage trigger),
  // so without this Johanna never tanks for her allies. Her purpose is to
  // absorb damage onto herself, so accept. (Title must equal the card name.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    // Redirect-Confirm: Protection-Lernkanal statt Pauschal-Accept.
    // Johannas Tank-Job ist richtig, solange sie ihn überlebt — der
    // ratio-basierte Kanal lehnt lethal/übergroße Redirects ab (sich
    // selbst zu opfern schützt niemanden: fällt Johanna, fällt die
    // Immunitäts-Aura gleich mit). Features via protMeta vom
    // Engine-Hero-Redirect-Prompt; Teildeployment-Guard wie üblich.
    if (promptData?.type === 'confirm') {
      // Zusatz-Angebot bei unreduzierbarem Schaden (Ziel nimmt trotzdem alles): bringt der CPU nichts, kostet nur HP.
      if (promptData.additiv) return { confirmed: false };
      try {
        const { protectionDecision } = require('./_deck-profile');
        const meta = promptData.protMeta;
        if (meta) {
          // Vernunft-Default VOR dem Kanal: lethalen Redirect nie
          // annehmen — fällt Johanna, fällt die Immunitäts-Aura mit.
          const d = Number(meta.d) || 0;
          const hp = Math.max(1, Number(meta.hp) || 1);
          // hp im meta ist das ZIEL — Johannas eigene HP defensiv holen:
          let ownHp = 450;
          try {
            const pi0 = typeof meta.pi === 'number' ? meta.pi : engine._cpuPlayerIdx;
            const me = (engine.gs.players[pi0]?.heroes || []).find(h => h?.name && h.name.startsWith('Johanna'));
            if (me) ownHp = Math.max(1, me.hp);
          } catch {}
          if (Math.ceil(d / 2) >= ownHp) return { confirmed: false };
          if (typeof protectionDecision === 'function') {
            const pi = typeof meta.pi === 'number' ? meta.pi : engine._cpuPlayerIdx;
            return { confirmed: protectionDecision(engine, pi, promptData.title, meta) };
          }
        }
      } catch {}
      return { confirmed: true };
    }
    return undefined;
  },
  activeIn: ['hero'],

  // CPU threat assessment: passive blanket immunity for the team plus a
  // ~50%-of-one-damage-instance shield per turn. Hard to model
  // numerically — value is highly position-dependent. Mark her as a
  // priority target so the CPU prioritizes opening with attacks that
  // hit Johanna directly (her own protection doesn't cover her).
  threatTags: ['priority_target'],

  hooks: {
    /**
     * Hero-target damage redirect. Half (rounded up) of the incoming
     * damage to a sibling hero is rerouted to Johanna. The "split" is
     * done by reducing `ctx.amount` and dealing a fresh damage call to
     * Johanna for the redirected amount.
     */
    beforeDamage: async (ctx) => _heldUmleitung(ctx, false),

    /**
     * ★ Ruling Al (Welle 2): auch True Damage („cannot be reduced or negated") ist umleitbar —
     * das Ziel nimmt aber den vollen Betrag, Johanna ZUSÄTZLICH die Hälfte (s. Kopfkommentar).
     * Die Engine ruft `beforeTrueDamage` nur für Held-Ziele (Kreaturen laufen über den Batch-Hook).
     */
    beforeTrueDamage: async (ctx) => _heldUmleitung(ctx, true),

    /**
     * Creature-target damage redirect. The damage path for Creatures is
     * batched — a single Attack/Spell can hit multiple creatures in one
     * call. Walks the entries in order; for each sibling-controlled
     * Creature entry, prompts the controller. Decline keeps walking
     * (the player might want to redirect from a bigger entry later in
     * the batch); accept commits HOPT and breaks out of the loop.
     */
    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const johannaInst = ctx.card;
      if (!johannaInst || !istHeldenTraeger(johannaInst)) return;
      const ownerIdx = ctx.cardHeroOwner ?? johannaInst.owner;
      const ownerPs = gs.players[ownerIdx];
      if (!ownerPs) return;
      const johannaHero = ownerPs.heroes?.[johannaInst.heroIdx];
      if (!_johannaActive(engine, johannaHero)) return;

      // Kontrolle statt Seite (Styx 28.9.): „target you control" meint
      // Johannas Kontrolleur; auch die Einmal-Sperre liegt bei ihm.
      const ctrl = engine.heroSideOf(ownerIdx, johannaHero);
      if (engine._reaktionGesperrt(ctrl)) return;   // „cannot be reacted to" (Surefire Shot): kein Angebot (Spielgestalter-Entscheidung 17.11.2026)
      const hoptKey = heldenSperreKey('johanna_redirect', ctrl);
      if (gs.hoptUsed?.[hoptKey] === gs.turn) return;
      const entries = ctx.entries || [];
      for (const e of entries) {
        if (gs.hoptUsed?.[hoptKey] === gs.turn) break; // accepted earlier
        if (e.cancelled) continue;
        if (!e.inst || e.inst.zone !== 'support') continue;
        if (e.amount == null || e.amount <= 0 || require('./_treffer-marke').schonNegiert(engine, { inst: e.inst }, e.source)) continue;
        const targetCtrl = e.inst.controller ?? e.inst.owner;
        if (targetCtrl !== ctrl) continue;
        if (engine.schadenNichtUmleitbar(e.source, e.cannotBeRedirected)) continue;   // Acid Vial / Glasowt: „cannot be … redirected"

        const gesamt = e.amount + (e.trueDamage ? 0 : engine.ausstehenderZuschlag(e.source, e.type));
        const redirected = Math.ceil(gesamt / 2);
        if (redirected <= 0) continue;
        // Ruling Al (Welle 2): unreduzierbarer Schaden (True Damage / `cannotBeReduced`) wird NICHT gesenkt — das Ziel nimmt alles,
        // Johanna die Hälfte ZUSÄTZLICH (bei True Damage selbst als True Damage).
        const istTrue = !!e.trueDamage;
        const unberuehrt = engine.umleiterUnberuehrt(e.inst, CARD_NAME, ctrl);
        const additiv = istTrue || !!e.cannotBeReduced || unberuehrt;

        const choice = await engine.promptGeneric(ctrl, {
          type:        'confirm', gerrymanderEligible: true,
          title:       CARD_NAME,
          message:     _umleitungsText(redirected, gesamt, e.inst.name, additiv, unberuehrt),
          confirmLabel: additiv ? '✨ Yes, take it too!' : '✨ Yes, redirect!',
          cancelLabel:  'No',
          cancellable: true,
          additiv,
        });
        if (!choice) continue;
        if (typeof choice === 'object' && (choice.cancelled || choice.confirmed === false)) continue;

        if (!gs.hoptUsed) gs.hoptUsed = {};
        gs.hoptUsed[hoptKey] = gs.turn;
        if (await engine._passivAusloesungNegiert(CARD_NAME, ctrl, johannaInst.heroIdx, { quelle: e.source, negiert: 'schaden' })) { engine.sync(); break; }
        if (!additiv) {
          if (typeof e.setAmount === 'function') e.setAmount(e.amount - redirected, { kette: { flat: -redirected } }); else e.amount -= redirected;   // W50a: Umleitung der Haelfte = Senkung am Ursprungsziel (Ricochet-Kettenbetrag)
        }
        await _dashZumZiel(engine, ownerIdx, johannaInst.heroIdx, e.inst.heroIdx, e.inst.zoneSlot,
          engine.physicalSide(e.inst));   // Styx 28.9.: Zeichen-Seite, nicht Kontrolleur

        if (istTrue) await engine.actionDealTrueDamage(e.source, johannaHero, redirected, { type: e.type || 'other' });
        else await engine.actionDealDamage(e.source, johannaHero, redirected, e.type || 'normal', { ohneZuschlag: true });
        break;
      }
    },

    /**
     * Re-evaluate the protection on Johanna's allies when a status is
     * removed from Johanna. If she's now alive AND no longer
     * incapacitated, cleanse every sibling Hero's negative statuses
     * with a golden-light animation on each affected slot.
     */
    /**
     * ★ v1166 (Al 17.9.): Wird Johannas Effekt KOPIERT oder GEERBT
     * (Shapeshifter, Initiation Ritual), reinigt er die Mitstreiter
     * sofort — wie beim Auftauen einer eingefrorenen Johanna.
     */
    onIdentityGained: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst) return;
      const ownerPs = engine.gs.players[inst.owner];
      const johannaHero = ctx.attachedHero ?? ownerPs?.heroes?.[inst.heroIdx];
      if (!_johannaActive(engine, johannaHero)) return;
      await _cleanseAllies(engine, ctx.cardOwner, johannaHero);
    },

    onStatusRemoved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || !istHeldenTraeger(inst)) return;
      const ownerPs = gs.players[inst.owner];
      const johannaHero = ctx.attachedHero ?? ownerPs?.heroes?.[inst.heroIdx];
      if (!johannaHero) return;
      // Only react when the status removal was on Johanna herself, and
      // only for the three incapacitating statuses (other status
      // removals don't change her active/inactive state).
      if (ctx.target !== johannaHero) return;
      if (!['frozen', 'stunned', 'negated'].includes(ctx.status)) return;
      if (!_johannaActive(engine, johannaHero)) return;
      await _cleanseAllies(engine, ctx.cardOwner, johannaHero);
    },

    /**
     * Re-evaluate the protection when Johanna is healed (e.g. revived
     * from 0 HP). Same cleanse path as `onStatusRemoved` — fires only
     * when Johanna is in a fully-active state after the heal.
     */
    afterHeal: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || !istHeldenTraeger(inst)) return;
      const ownerPs = gs.players[inst.owner];
      const johannaHero = ctx.attachedHero ?? ownerPs?.heroes?.[inst.heroIdx];
      if (!johannaHero) return;
      if (ctx.target !== johannaHero) return;
      if (!_johannaActive(engine, johannaHero)) return;
      await _cleanseAllies(engine, ctx.cardOwner, johannaHero);
    },

    /**
     * Styx 28.9.: Wiederbelebung (Golden Ankh, Styx …) laeuft ueber
     * `actionReviveHero` und feuert nur `onHeroRevive`, kein `afterHeal`
     * — ohne diesen Hook reinigte eine wiederbelebte Johanna nie.
     */
    onHeroRevive: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || !istHeldenTraeger(inst)) return;
      const johannaHero = ctx.attachedHero ?? engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx];
      if (!johannaHero || ctx.hero !== johannaHero) return;
      // Styx (Opened Gate) holt sie fuer den anderen Spieler zurueck: die
      // Kontrolle wechselt mit der Wiederbelebung — gereinigt wird erst in
      // `onTakeControl`, fuer den neuen Kontrolleur.
      if (johannaHero._uebernahmeNachWiederbelebung != null) return;
      if (!_johannaActive(engine, johannaHero)) return;
      await _cleanseAllies(engine, ctx.cardOwner, johannaHero);
    },

    /**
     * Styx 28.9.: Johanna wechselt den Kontrolleur (Styx, Charme, Love
     * Shot …) — ab jetzt schuetzt sie SEINE Helden, also sofort reinigen.
     */
    onTakeControl: async (ctx) => {
      if (ctx.targetType !== 'hero') return;
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || !istHeldenTraeger(inst)) return;
      const johannaHero = ctx.attachedHero ?? engine.gs.players[inst.owner]?.heroes?.[inst.heroIdx];
      if (!johannaHero || ctx.targetHero !== johannaHero) return;
      if (!_johannaActive(engine, johannaHero)) return;
      await _cleanseAllies(engine, engine.heroSideOf(inst.owner, johannaHero), johannaHero);
    },
  },
};
