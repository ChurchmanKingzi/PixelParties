'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Sparrow, the Buffoon of the Treasure Cave"
//  Ascended Hero (600 HP, 160 ATK), Fullart
//
//  „You must play this Hero from your hand on top of a "Sparrow, the Bumbling Buffoon" you control that has "Skullmael's Greatsword" equipped to it and "Elixir of Immortality" attached to it as an
//   Ability. This condition cannot be negated or substituted. Whenever a Potion resolves (no matter who played it), you may summon it as a Creature with no level into this Hero's free Support Zone.
//   Potions summoned this way have 50 HP and may once per turn use their effect."
//   Ascension-Bonus („Play the top 3 cards of your Potion Deck, if possible"): die obersten drei Karten des Trank-Decks werden nacheinander aufgedeckt und, wenn spielbar, sofort gespielt.
//
//  ── AUFSTIEG ────────────────────────────────────────────────────────────
//  `ascensionCondition` (live, unskippable — „cannot be negated or substituted" steht im Text): Basis = „Sparrow, the Bumbling Buffoon", lebend, mit „Skullmael's Greatsword" in seinen Support Zones UND einem
//  „Elixir of Immortality", das als Ability-Kopie an ihm liegt (die Sparrow-Instanz mit `_sparrowTrank` = Elixir, `sparrow-the-bumbling-buffoon.js`; das Elixir legt sich als Permanent hin, Sparrow darf es dort
//  noch abgreifen — dann entfällt seine Wiederbelebung).
//
//  ── BONUS: DIE OBERSTEN DREI DES TRANK-DECKS ────────────────────────────
//  Für jede der drei Karten (weniger, wenn das Deck kürzer ist): VERDECKT vom Trank-Deck in die Bildmitte → umdrehen → entscheiden → wirken → Karte weiter (Gelöscht / Ablage / Platz / zurück), wiederholen.
//    · POTION spielbar (alle Tore der Potion erfüllt, `_potion-creature-shared.js › potionSpielbar`: Sperren, „1 pro Zug/Spiel", Ziele; Reaktions-Tränke nie): sofort aufgelöst (`loesePotionAus`, Zielwahl wie gewohnt).
//      Danach gilt der Passiv-Effekt dieses Helden („Whenever a Potion resolves"): „you may" als Creature in eine freie Zone dieses Helden (sonst → Gelöscht).
//    · SPELL/ATTACK (Kerthwack: das Trank-Deck darf jede Karte tragen), die MINDESTENS EIN eigener Held jetzt wirken kann (`kannSofortWirken`): sofort gewirkt — ohne Aktion, ohne Wisdom-Kosten-Umgehung; mehrere
//      mögliche Wirker: der Spieler wählt. Die Karte fliegt in die Ablage und wird dort gewirkt (wie Chaos-Diamond).
//    · CREATURE (Pinta), die mindestens ein eigener Held jetzt beschwören kann (`pinta › moeglicheZonen`): sofort beschworen (keine Aktion), Zone: die Zonenwahl der Engine (eine freie Zone → die linkeste).
//    · Alles andere ODER nicht spielbar: die Karte geht UNTEN ins Trank-Deck zurück (so wird dieselbe Karte nicht dreimal aufgedeckt; bei „if possible" verfällt sie nicht).
//
//  ── PASSIV: POTION → CREATURE ───────────────────────────────────────────
//  `afterPotionUsed` (jede aufgelöste Potion, auch die des Gegners; nicht, wenn Biomancy/Saint Nicolas/Elixir sie schon übernommen haben: `ctx.placed`): „you may" → Ja/Nein, dann die Zone (Alice: auch geteilte).
//  Die Potion liegt dabei wie bei Biomancy schon sichtbar im Gelöscht-Stapel ihres Besitzers (`pileOwner`) und fliegt von dort in die Zone. Was die Kreatur ist: `_potion-creature-shared.js` (50 HP, kein Level, Name der
//  Potion, aktiver Effekt = Trank-Effekt, Beschwörungsschlaf, beim Verlassen des Bretts → Gelöscht-Stapel des Besitzers).
// ═══════════════════════════════════════════

const { hatEffekt } = require('./_gained-effects-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const { haltenImZentrum, umdrehenImZentrum, gibFrei } = require('./_deck-top-shared');
const { potionSpielbar, loeseAus, zonenFuer, waehleZone, legeAlsKreatur } = require('./_potion-creature-shared');
const { hasCardType } = require('./_hooks');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

const CARD_NAME = 'Sparrow, the Buffoon of the Treasure Cave';
const BASIS_NAME = 'Sparrow, the Bumbling Buffoon';
const GREATSWORD = "Skullmael's Greatsword";
const ELIXIR = 'Elixir of Immortality';
const ANZAHL = 3;

// ── Aufstiegs-Voraussetzung ───────────────────────────────────────────
function seiteVon(engine, c) { return engine.physicalSide ? engine.physicalSide(c) : c.owner; }

/** Liegt an diesem Helden (Brettseite `seite`, Platz `heroIdx`) das „Skullmael's Greatsword"? */
function hatSchwert(engine, seite, heroIdx) {
  return (engine.cardInstances || []).some(c => c.name === GREATSWORD && c.zone === 'support' && !c.faceDown
    && c.heroIdx === heroIdx && seiteVon(engine, c) === seite);
}

/** Liegt an diesem Helden ein Elixir of Immortality als Ability-Kopie (Sparrow-Anhang)? */
function hatElixirAlsAbility(engine, seite, heroIdx) {
  return (engine.cardInstances || []).some(c => c._sparrowTrank === ELIXIR && (c.zone === 'ability' || c.zone === 'support')
    && c.heroIdx === heroIdx && seiteVon(engine, c) === seite);
}

// ── Held-Zustand ──────────────────────────────────────────────────────
/** Steht an `feld`/`heroIdx` ein handlungsfähiger Sparrow (Effekt aktiv, nicht ruhend)? Sonst `null`. */
function sparrowAn(engine, feld, heroIdx) {
  const hero = engine?.gs?.players?.[feld]?.heroes?.[heroIdx];
  if (!hatEffekt(hero, CARD_NAME) || hero.hp <= 0) return null;
  if (frostStumm(engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return null;
  if (engine.isHeroPassiveDormant?.(feld, heroIdx)) return null;
  return hero;
}

/** Der Sparrow, dem dieser Hook gehört (lebend, nicht ruhend) — sonst `null`. */
function eigenerSparrow(ctx) {
  const engine = ctx._engine, gs = engine?.gs;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const hero = sparrowAn(engine, feld, heroIdx);
  if (!hero) return null;
  return { engine, gs, pi, feld, heroIdx, hero };
}

/**
 * „Whenever a Potion resolves (no matter how it was activated)" für Wege ohne Hook-Kontext und ohne Karte in einem Stapel — Tuscan Mystic, Potion Launcher (über `loesePotionAus`).
 * Jeder Sparrow auf dem Brett (auch der des Gegners: „no matter who played it") darf die Potion als Creature nehmen; der Erste, der Ja sagt, bekommt sie.
 * Die Karte kommt aus dem Trank-Deck von `potionOwner` (Flug dorthin → Zone). @returns {Promise<boolean>} wurde sie beschworen? (Dann darf der Aufrufer sie nicht entsorgen.)
 */
async function bieteAn(engine, potionName, potionOwner, opts = {}) {
  const gs = engine.gs;
  for (const pc of engine.seitenFolge()) {
    for (const { physOwner: feld, heroIdx } of engine.heroesControlledBy(pc)) {
      const hero = sparrowAn(engine, feld, heroIdx);
      if (!hero || hero.statuses?.bound || hero.statuses?.berserked) continue;   // Beschwören braucht einen handlungsfähigen Hero
      if (zonenFuer(engine, pc, feld, heroIdx, potionName).length === 0) continue;
      const a = await engine.promptGeneric(pc, {
        type: 'confirm', title: CARD_NAME,
        description: `Summon ${potionName} as a Creature (50 HP, once per turn: use its effect) into one of ${hero.name}'s free Support Zones?`,
        confirmLabel: '🧪 Summon it!', confirmClass: 'btn-success', cancellable: true, gerrymanderEligible: true,
      });
      if (!a || a.cancelled || a.confirmed === false) continue;
      const slot = await waehleZone(engine, pc, feld, heroIdx, potionName, CARD_NAME);
      if (slot == null) continue;
      engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });
      await engine._delay(300);
      if (opts.von) {
        engine._broadcastEvent('play_pile_transfer', { fromOwner: potionOwner, toOwner: feld, cardName: potionName, from: opts.von, to: 'support', toHeroIdx: heroIdx, toSlotIdx: slot });
        engine.sync();
        await engine._delay(700);
      }
      const platz = await legeAlsKreatur(engine, pc, feld, heroIdx, potionName, { slot, besitzer: potionOwner, source: CARD_NAME });
      if (platz) return true;
    }
  }
  return false;
}

// ── Bonus: Karten des Trank-Decks ─────────────────────────────────────
function kannHandeln(engine, hero, seite, heroIdx) {
  return !!hero?.name && hero.hp > 0 && !frostStumm(engine, hero) && !hero.statuses?.stunned && !engine.heroAbilityLevelsBlanked(seite, heroIdx);   // nur die harte Negierung
}

/** Eigene Helden (auch geliehene), die `name` jetzt als Spell/Attack wirken können. */
function wirker(engine, pi, name) {
  const out = [];
  for (const { physOwner: feld, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!kannHandeln(engine, hero, feld, heroIdx)) continue;
    if (engine.kannSofortWirken(pi, heroIdx, name, feld)) out.push({ feld, heroIdx, hero });
  }
  return out;
}

/** Eigene Helden mit mindestens einem Landeplatz für die Creature `name` (Pinta-Prüfung: Karte beschwörbar, eigene Bedingungen, Zonen). */
function beschwoerer(engine, pi, name) {
  const { moeglicheZonen } = require('./pinta-the-singing-ship')._test;
  const out = [];
  for (const { physOwner: feld, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!kannHandeln(engine, hero, feld, heroIdx)) continue;
    const zonen = moeglicheZonen(engine, pi, feld, heroIdx, name);
    if (zonen.length) out.push({ feld, heroIdx, hero, zonen });
  }
  return out;
}

/** Den Wirker wählen lassen, wenn es mehrere gibt (sonst den einen). */
async function waehleHeld(engine, pi, kandidaten, beschreibung) {
  if (kandidaten.length === 1) return kandidaten[0];
  const ziele = kandidaten.map(k => ({ id: `hero-${k.feld}-${k.heroIdx}`, type: 'hero', owner: k.feld, heroIdx: k.heroIdx, cardName: k.hero.name }));
  const w = await engine.promptEffectTarget(pi, ziele, {
    title: CARD_NAME, source: CARD_NAME, description: beschreibung,
    confirmLabel: '🧪 This Hero!', confirmClass: 'btn-success', cancellable: false, maxTotal: 1, minRequired: 1,
  });
  const id = Array.isArray(w) ? w[0] : w;
  return kandidaten.find(k => `hero-${k.feld}-${k.heroIdx}` === id) || kandidaten[0];
}

/** Eine Karte unten ins Trank-Deck zurücklegen (sie liegt zuoberst; Zustand direkt über die Stapel-Schicht). */
function nachUnten(engine, pi, name) {
  const ps = engine.gs.players[pi];
  if ((ps.potionDeck || [])[0] === name) engine.takeFromPileSync(ps, 'potionDeck', 0, { source: CARD_NAME, _bypassPileLock: true });   // sie bleibt im Potion Deck
  engine.legeInStapel(ps, 'potionDeck', name, { still: true });
  engine.sync();
}

/** Wirkt eine aufgedeckte Karte: eine Potion, ein Spell/Attack, eine Creature. @returns {Promise<boolean>} gespielt? */
async function bearbeite(engine, pi, feld, heroIdx, name, key) {
  const ps = engine.gs.players[pi];
  const cd = engine._getCardDB()[name];
  if (!cd || deckAusgangGesperrt(engine, pi)) return false;   // Knight of Kings [B]: nichts verlässt das Potion Deck → „if possible" scheitert

  // ── POTION ──
  if (hasCardType(cd, 'Potion')) {
    if (!potionSpielbar(engine, pi, name)) return false;
    engine.takeFromPileSync(ps, 'potionDeck', 0, { source: CARD_NAME });   // die Karte verlässt das Deck, bevor der Trank wirkt (er könnte sonst sie selbst ziehen)
    engine.sync();
    const r = await loeseAus(engine, pi, name, { ohneSparrow: true });   // das Beschwoeren macht der Bonus selbst (die Karte liegt in der Mitte)
    if (!r) { await gibFrei(engine, pi, key, name, { dest: 'potionDeck' }); engine.legeInStapel(ps, 'potionDeck', name, { still: true }); engine.sync(); return true; }
    engine.log('sparrow_treasure_potion', { player: ps.username, card: name });
    if (r.placed) {   // der Trank liegt selbst auf dem Brett (Elixir, Boulder): die Karte bleibt dort
      await gibFrei(engine, pi, key, name, { dest: 'center' });
      return true;
    }
    // „Whenever a Potion resolves …": darf der Held sie als Creature beschwören?
    const hero = engine.gs.players[feld]?.heroes?.[heroIdx];
    if (kannHandeln(engine, hero, feld, heroIdx) && zonenFuer(engine, pi, feld, heroIdx, name).length > 0) {
      const a = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME,
        description: `Summon ${name} as a Creature (50 HP, once per turn: use its effect) into one of ${hero.name}'s Support Zones?`,
        confirmLabel: '🧪 Summon it!', confirmClass: 'btn-success', cancellable: true, gerrymanderEligible: true,
      });
      if (a && !a.cancelled && a.confirmed !== false) {
        const slot = await waehleZone(engine, pi, feld, heroIdx, name, CARD_NAME);
        if (slot != null) {
          await gibFrei(engine, pi, key, name, { dest: 'support', destHeroIdx: heroIdx, destSlotIdx: slot, destSide: feld });
          const platz = await legeAlsKreatur(engine, pi, feld, heroIdx, name, { slot, besitzer: pi, source: CARD_NAME });
          if (platz) return true;
          // Platz unterwegs weg: die Karte kommt in den Gelöscht-Stapel
          engine.legeInStapel(ps, 'deleted', name, { still: true }); engine.sync();
          return true;
        }
      }
    }
    await gibFrei(engine, pi, key, name, { dest: 'deleted' });
    engine.legeInStapel(ps, 'deleted', name, { still: true });
    engine.sync();
    return true;
  }

  // ── SPELL / ATTACK ──
  if (hasCardType(cd, 'Spell') || hasCardType(cd, 'Attack')) {
    const kandidaten = wirker(engine, pi, name);
    if (kandidaten.length === 0) return false;
    const w = await waehleHeld(engine, pi, kandidaten, `Choose the Hero that performs ${name}.`);
    engine.takeFromPileSync(ps, 'potionDeck', 0, { source: CARD_NAME });
    await gibFrei(engine, pi, key, name, { dest: 'discard' });
    engine.legeInStapel(ps, 'discard', name, { still: true });
    engine._trackCard(name, pi, 'discard');
    engine.sync();
    engine._forceNonCancellable = (engine._forceNonCancellable || 0) + 1;
    let res = null;
    try {
      res = await engine._castSpellImmediately(pi, w.heroIdx, name, {
        fromZone: 'deck', pool: [name], poolIndex: 0, bereitsInAblage: true, pruefen: true, by: CARD_NAME,
        ...(w.feld !== pi ? { heroOwner: w.feld } : {}),
      });
    } finally { engine._forceNonCancellable--; }
    engine.log('sparrow_treasure_cast', { player: ps.username, card: name, ok: !!(res && !res.cancelled) });
    return true;
  }

  // ── CREATURE ──
  if (hasCardType(cd, 'Creature')) {
    const kandidaten = beschwoerer(engine, pi, name);
    if (kandidaten.length === 0) return false;
    const w = kandidaten.length === 1 ? kandidaten[0] : await waehleHeld(engine, pi, kandidaten, `Choose the Hero that summons ${name}.`);
    let slot = w.zonen[0].slotIdx;
    if (w.zonen.length > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'zonePick', title: CARD_NAME, description: `Summon ${name} into which Support Zone?`, previewCardName: name,
        zones: w.zonen, cancellable: false, heroShortcut: false,
      });
      const z = w.zonen.find(x => x.slotIdx === wahl?.slotIdx && x.heroIdx === wahl?.heroIdx) || w.zonen[0];
      slot = z.slotIdx;
    }
    await gibFrei(engine, pi, key, name, { dest: 'support', destHeroIdx: w.heroIdx, destSlotIdx: slot, destSide: w.feld });
    const inst = await engine.summonFromPile(pi, 'potionDeck', name, w.heroIdx, slot, {
      source: CARD_NAME, alsZusatzaktion: false, flug: false,
      hookExtras: { _isNormalSummon: false },
      ...(w.feld !== pi ? { heldSeite: w.feld } : {}),
    });
    engine.log('sparrow_treasure_summon', { player: ps.username, card: name, ok: !!inst });
    if (!inst) nachUnten(engine, pi, name);   // Beschwörung gescheitert (negiert …): zurück ins Deck
    return true;
  }

  return false;
}

module.exports = {
  activeIn: ['hero'],

  // ── AUFSTIEG ─────────────────────────────────────────────────────
  ascensionConditionLive: true,
  ascensionConditionUnskippable: true,
  ascensionCondition(gs, pi, heroIdx, engine, hs) {
    const seite = hs ?? pi;
    const hero = gs.players[seite]?.heroes?.[heroIdx];
    if (hero?.name !== BASIS_NAME || !(hero.hp > 0)) return false;
    return hatSchwert(engine, seite, heroIdx) && hatElixirAlsAbility(engine, seite, heroIdx);
  },

  /** „Play the top 3 cards of your Potion Deck, if possible." */
  async onAscensionBonus(engine, pi, heroIdx, hs) {
    const feld = hs ?? pi;
    const ps = engine.gs.players[pi];
    if (!ps) return;
    const hero0 = engine.gs.players[feld]?.heroes?.[heroIdx];
    const n = Math.min(ANZAHL, (ps.potionDeck || []).length);
    for (let i = 0; i < n; i++) {
      const name = (ps.potionDeck || [])[0];
      if (!name) break;
      // VERDECKT vom Trank-Deck in die Bildmitte, dort umdrehen (die Karte bleibt im Deck-Zustand, bis entschieden ist).
      const key = await haltenImZentrum(engine, pi, name, { source: CARD_NAME, verdeckt: true, from: 'potionDeck' });
      await umdrehenImZentrum(engine, pi, key, name);
      let gespielt = false;
      try {
        gespielt = await bearbeite(engine, pi, feld, heroIdx, name, key);
      } catch (err) {
        console.error(`[${CARD_NAME}] "${name}" konnte nicht gespielt werden:`, err.message);
        gespielt = false;
      }
      if (!gespielt) {   // „if possible": unspielbar → zurück, UNTEN ins Trank-Deck
        await gibFrei(engine, pi, key, name, { dest: 'potionDeck' });
        nachUnten(engine, pi, name);
      }
      engine.sync();
    }
    engine.log('sparrow_treasure_bonus', { player: ps.username, hero: hero0?.name || CARD_NAME, cards: n });
  },

  // CPU: der Bonus fragt „you may" bei jeder Potion; die CPU sagt immer Ja und nimmt die erste Zone.
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload.title === CARD_NAME) return { confirmed: true };
    if (kind === 'generic' && payload?.type === 'zonePick' && payload.title === CARD_NAME) {
      const z = (payload.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    if (kind === 'effectTarget' && (payload?.config?.title === CARD_NAME || payload?.config?.source === CARD_NAME)) {
      const ziele = (payload.validTargets || []).filter(t => !t.ineligible);
      return ziele.length ? [ziele[0].id] : undefined;
    }
    return undefined;
  },

  hooks: {
    /** „Whenever a Potion resolves (no matter who played it), you may summon it as a Creature with no level into this Hero's free Support Zone." */
    afterPotionUsed: async (ctx) => {
      if (ctx.placed) return;   // Biomancy / Saint Nicolas / das Elixir haben die Potion schon übernommen
      const s = eigenerSparrow(ctx);
      if (!s || s.hero.statuses?.bound || s.hero.statuses?.berserked) return;   // Beschwören braucht einen handlungsfähigen Hero
      // Boulder in a Bottle liegt selbst als Kreatur auf dem Brett (Reihenfolge der Hooks unbestimmt: `placed` ist evtl. noch nicht gesetzt) — nicht noch einmal beschwören.
      if (ctx.potionName === 'Boulder in a Bottle' && s.gs._boulderSelbstPlatziert != null) return;
      const { engine, gs, pi, feld, heroIdx, hero } = s;
      const potionName = ctx.potionName;
      const selbstGelegt = ctx.fromHandIndex === -1 && !ctx.imStapel;
      const pileOwner = ctx.pileOwner ?? (selbstGelegt ? ctx.potionOwner : null);
      if (zonenFuer(engine, pi, feld, heroIdx, potionName).length === 0) return;
      if (pileOwner == null || !gs.players[pileOwner]) {
        // Weg ohne Karte in einem Stapel (Colored Snow …): der Aufrufer legt sie danach in den Gelöscht-Stapel, solange `placed` fehlt — direkt beschwören.
        const a0 = await engine.promptGeneric(pi, {
          type: 'confirm', title: CARD_NAME,
          description: `Summon ${potionName} as a Creature (50 HP, once per turn: use its effect) into one of ${hero.name}'s free Support Zones?`,
          confirmLabel: '🧪 Summon it!', confirmClass: 'btn-success', cancellable: true, gerrymanderEligible: true,
        });
        if (!a0 || a0.cancelled || a0.confirmed === false) return;
        const slot0 = await waehleZone(engine, pi, feld, heroIdx, potionName, CARD_NAME);
        if (slot0 == null) return;
        engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });
        await engine._delay(300);
        const platz0 = await legeAlsKreatur(engine, pi, feld, heroIdx, potionName, { slot: slot0, besitzer: ctx.potionOwner, source: CARD_NAME });
        if (platz0) { ctx.setFlag('placed', true); engine.sync(); }
        return;
      }

      // Die Potion liegt ab hier sichtbar im Gelöscht-Stapel ihres Besitzers (Biomancy-Muster) — auch bei „Nein"; der Server bucht sie dann nicht noch einmal (`imStapel`).
      let imStapel = !!ctx.imStapel || selbstGelegt, selbstGesetzt = false;
      if (!imStapel) {
        engine.legeInStapel(pileOwner, 'deleted', potionName);
        ctx.setFlag('imStapel', true);
        imStapel = true; selbstGesetzt = true;
        engine.sync();
      }
      if (ctx.flugMs > 0) await engine._delay(ctx.flugMs);

      const antwort = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        description: `Summon ${potionName} as a Creature (50 HP, once per turn: use its effect) into one of ${hero.name}'s free Support Zones?`,
        confirmLabel: '🧪 Summon it!',
        confirmClass: 'btn-success',
        cancellable: true,
        gerrymanderEligible: true,
      });
      if (!antwort || antwort.cancelled || antwort.confirmed === false) return;
      const slot = await waehleZone(engine, pi, feld, heroIdx, potionName, CARD_NAME);
      if (slot == null) return;

      engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });
      await engine._delay(300);
      const platz = await legeAlsKreatur(engine, pi, feld, heroIdx, potionName, {
        slot, besitzer: pileOwner, source: CARD_NAME, vonStapel: pileOwner,
        stapelNehmen: !selbstGelegt,
        onStapelGenommen: () => { if (selbstGesetzt || ctx.imStapel) ctx.setFlag('imStapel', false); },
      });
      if (!platz) return;   // Platz unterwegs weg: die Potion bleibt im Gelöscht-Stapel
      ctx.setFlag('placed', true);
      engine.sync();
    },
  },

  bieteAn,
  _test: { hatSchwert, hatElixirAlsAbility, wirker, beschwoerer, bearbeite },
};
