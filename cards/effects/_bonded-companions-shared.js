// ═══════════════════════════════════════════
//  GEMEINSAME REGELN DER „BONDED COMPANIONS" (Neufassung 18.12.2026)
//
//  Vier Attachment-SPELLS (Humby, Mellvy, Orphy, Thuly) statt der früheren Kreaturen
//  mit geteiltem HP-Pool. Gemeinsamer Wortlaut jeder Karte:
//
//    „You can only play 1 "Bonded Companion" Spell per game. At the start of the game,
//     before both players draw their starting hands, you may immediately activate this
//     Spell from your deck as an additional Action with a Hero that has the <X> Ability,
//     but permanently reduce that Hero's current and max HP by 200. <eigener Satz>"
//
//  ── UMSETZUNG ─────────────────────────────────────────────────────
//   • „Only 1 per game": `oncePerGame` + `oncePerGameKey: 'bondedCompanion'` (Server-Tor für
//     das Ausspielen von der Hand, wie „Divine Gift"); das Startfenster trägt denselben
//     Schlüssel in `ps._oncePerGameUsed` ein.
//   • Startfenster: `startFenster(engine)` — von `runHooks('onBeforeHandDraw')` NACH den
//     Heldeneffekten (Bill, Idej Lords …) aufgerufen, einmal je Spieler (Zugspieler zuerst).
//     Die Karten liegen im Deck (keine Instanzen), darum kein Kartenhook. Ablauf: Galerie
//     der spielbaren Companions im Deck (mehrere → freie Wahl; „you may" = Abbruch lehnt ab),
//     dann der Held — nur wenn MEHRERE Helden die Ability haben; sonst automatisch. Die Karte
//     fliegt vom Deck in die linkeste freie Support Zone des Helden (`placeAttachment`),
//     das Deck wird gemischt. Kosten: aktuelle UND maximale HP des Helden −200 dauerhaft
//     (Kosten, nicht Wirkung: `actionHeroHpKosten`; Champion ignoriert die Max-HP-Senkung).
//     Es ist eine ZUSATZaktion — es wird keine Aktion verbraucht, und es ist kein „Spell
//     played" (keine Zauber-Hooks, kein Counter-Fenster).
//   • CPU: nutzt das Startfenster nicht (kein Entscheidungsmodell); von der Hand spielt sie
//     die Karte wie jeden Attachment-Spell.
//   • Von der Hand: normaler Spell auf „the user" (`attachesToUser`), derselbe Gate
//     (`canPlayWithHero`: Ability, HP > 200, freie Support Zone) und dieselben Kosten.
//   • Der Held stirbt NICHT, wenn die Karte geht — die früheren Kreaturen-Regeln (gemeinsamer
//     HP-Pool, Zonensperre, „unaffected", Abgang besiegt den Helden) sind entfallen. Geblieben
//     sind `companionGlow` und `companionHeldGefallen` für Clone / Cheering Rabbit.
// ═══════════════════════════════════════════

const { isSeat } = require('./_opp');
const { loadCardEffect } = require('./_loader');
const { usesLeft, spendUse } = require('./_charges');

const PRAEFIX = 'Bonded Companion';
const SPIEL_KEY = 'bondedCompanion';
const HP_KOSTEN = 200;

/** Ist dieser Kartenname ein Bonded Companion? */
function istCompanion(name) {
  return typeof name === 'string' && name.startsWith(PRAEFIX);
}

function companionAbility(name) {
  return loadCardEffect(name)?.bondedCompanion?.ability || null;
}

/** Kann dieser Held (Seite `pi`) die Kosten tragen und hat die Ability? Ohne Platzprüfung. */
function heldGeeignet(engine, pi, heroIdx, ability) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero.hp <= HP_KOSTEN) return false;                               // würde fallen
  if (hero.maxHp <= HP_KOSTEN && !engine.heroIgnoresMaxHpReduction?.(hero)) return false;
  if (engine.heldHpKostenGesperrt?.(hero, pi, PRAEFIX)) return false;   // z. B. von einem Golden-Apple-Effekt geschützt
  return (engine.heroSchoolLevel(ability, pi, heroIdx) || 0) > 0;
}

/**
 * Plätze, an die diese Companion-Karte vom Spieler `pi` gelegt werden könnte:
 * [{ heroIdx, slotIdx }] (je Held der linkeste freie, nicht gesperrte Platz).
 */
function traegerPlaetze(engine, pi, name, ability = companionAbility(name)) {
  if (!ability) return [];
  const { candidateHosts } = require('./_attachment-shared');
  const out = [];
  const gesehen = new Set();
  for (const h of candidateHosts(engine.gs, pi, engine, {
    sides: [pi], cardName: name,
    heroFilter: (hero, hi) => heldGeeignet(engine, pi, hi, ability),
  })) {
    if (gesehen.has(h.heroIdx)) continue;
    gesehen.add(h.heroIdx);
    out.push({ heroIdx: h.heroIdx, slotIdx: h.slotIdx });
  }
  return out;
}

/**
 * Die Kosten: aktuelle und maximale HP −200, dauerhaft. Zahlt nur, wenn es das Tor erlaubt.
 * Champion, the Eye of the Storm ignoriert die Senkung der Max-HP (nur die aktuellen HP sinken).
 */
function zahleHpKosten(engine, pi, heroIdx, quelle) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name) return false;
  const hp = Math.max(1, hero.hp - HP_KOSTEN);
  const ignoriert = !!engine.heroIgnoresMaxHpReduction?.(hero);
  const werte = ignoriert ? { hp: Math.min(hp, hero.maxHp) } : { hp, maxHp: Math.max(1, hero.maxHp - HP_KOSTEN) };
  return engine.actionHeroHpKosten(hero, werte, { zahler: pi, quelle });
}

function markiereGespielt(gs, pi) {
  const ps = gs.players[pi];
  if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
  ps._oncePerGameUsed.add(SPIEL_KEY);
}

function protokoll(engine, pi, name, heroIdx) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  engine.log('bonded_companion_attached', {
    player: engine.gs.players[pi]?.username, card: name, hero: hero?.name || null, cost: HP_KOSTEN,
  });
}

// ── Startfenster ──────────────────────────────────────────────────

async function startFenster(engine) {
  const gs = engine?.gs;
  if (!gs || gs.skillTest || !Array.isArray(gs.players)) return;
  const n = gs.players.length;
  const erster = isSeat(gs, gs.activePlayer) ? gs.activePlayer : 0;
  for (let k = 0; k < n; k++) {
    const pi = (erster + k) % n;
    if (!isSeat(gs, pi)) continue;
    try { await startFuer(engine, pi); }
    catch (err) { console.error('[Bonded Companion] Startfenster:', err.message); }
    finally { if (gs.heroEffectPending?._begleiter) { gs.heroEffectPending = null; engine.sync(); } }
  }
}

async function startFuer(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps || engine.isCpuPlayer(pi)) return;
  if (ps._oncePerGameUsed?.has(SPIEL_KEY)) return;

  // Spielbare Companions im Deck (je Name einmal) mit ihren möglichen Plätzen.
  const optionen = [];
  for (const name of new Set((ps.mainDeck || []).filter(istCompanion))) {
    const plaetze = traegerPlaetze(engine, pi, name);
    if (plaetze.length > 0) optionen.push({ name, plaetze });
  }
  if (optionen.length === 0) return;

  // Die Eröffnungsansage („du beginnst") soll durch sein, bevor das erste Fenster aufgeht — einmal je Spiel (wie die Idej Lords).
  if (!gs._idejOpeningDelayDone) {
    gs._idejOpeningDelayDone = true;
    engine.sync();
    if (!engine.isPuzzle) await engine._delay(3800);
  }
  gs.heroEffectPending = { ownerIdx: pi, heroName: PRAEFIX, _begleiter: true };
  engine.sync();

  let gewaehlt = null;
  let platz = null;
  while (!gewaehlt) {
    const pick = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: optionen.map(o => ({ name: o.name, source: 'deck' })),
      title: PRAEFIX,
      description: `Activate a "Bonded Companion" from your deck as an additional Action? The Hero you attach it to permanently loses ${HP_KOSTEN} current and max HP.`,
      confirmLabel: '📎 Attach!',
      confirmClass: 'btn-success',
      cancellable: true,
      gerrymanderEligible: true,   // echtes „you may"
    });
    const name = pick?.cardName || (typeof pick === 'string' ? pick : null);
    if (!name || pick?.cancelled) return;
    const opt = optionen.find(o => o.name === name);
    if (!opt) return;

    // Genau ein Held mit der Ability → kein Zielfenster.
    if (opt.plaetze.length === 1) { gewaehlt = name; platz = opt.plaetze[0]; break; }
    const ziele = opt.plaetze.map(p => ({
      id: `hero-${pi}-${p.heroIdx}`, type: 'hero', owner: pi, heroIdx: p.heroIdx,
      cardName: ps.heroes[p.heroIdx].name, _autoSlot: p.slotIdx,
    }));
    const ids = await engine.promptEffectTarget(pi, ziele, {
      title: name,
      description: `Choose the Hero to attach ${name} to (it permanently loses ${HP_KOSTEN} current and max HP).`,
      confirmLabel: '📎 Attach!', confirmClass: 'btn-success',
      cancellable: true, maxPerType: { hero: 1 }, maxTotal: 1, greenSelect: true,
      _skipSurpriseCheck: true, _skipPostTargetReactions: true, _skipRedirectCheck: true,
    });
    const t = Array.isArray(ids) && ids.length ? ziele.find(z => z.id === ids[0]) : null;
    if (t) { gewaehlt = name; platz = opt.plaetze.find(p => p.heroIdx === t.heroIdx); break; }
    if (optionen.length === 1) return;   // nur eine Karte: Abbruch beim Helden = ablehnen; sonst zurück zur Kartenwahl
  }

  await legeAnVomDeck(engine, pi, gewaehlt, platz);
}

/** Karte vom Deck in die Support Zone des Helden: Flug, Anlegen, Kosten, Mischen. */
async function legeAnVomDeck(engine, pi, name, platz) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const hero = ps.heroes[platz.heroIdx];
  const genommen = await engine.takeFromPile(pi, 'deck', name, { source: name });
  if (!genommen) return false;

  const { placeAttachment } = require('./_attachment-shared');
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: name, from: 'deck', to: 'support',
    toHeroIdx: platz.heroIdx, toSlotIdx: platz.slotIdx, sfx: 'draw', landSfx: 'placement',
  });
  const inst = await placeAttachment(
    { _engine: engine, cardOwner: pi, card: null }, name,
    { owner: pi, heroIdx: platz.heroIdx, slotIdx: platz.slotIdx },
    { skipMagicImmune: true, skipResistance: true, skipEffectImmunity: true },
  );
  gs._spellPlacedOnBoard = false;
  if (!inst) {
    engine.legeInStapel(ps, 'deck', name, { still: true });   // nicht angelegt: zurück ins Deck
    engine.shuffleDeck(pi, 'main');
    engine.sync();
    return false;
  }
  markiereGespielt(gs, pi);
  if (!zahleHpKosten(engine, pi, platz.heroIdx, name)) {
    engine.log('bonded_companion_cost_blocked', { player: ps.username, card: name, hero: hero?.name || null });
  }
  protokoll(engine, pi, name, platz.heroIdx);
  engine.shuffleDeck(pi, 'main');
  engine.sync();
  await engine._delay(350);
  return true;
}

// ── Fabrik der vier Spells ─────────────────────────────────────────

/**
 * @param {object}   cfg
 * @param {string}   cfg.name     Kartenname
 * @param {string}   cfg.ability  die geforderte Ability („Adventurousness" …)
 * @param {object}   cfg.hooks    eigene Hooks der AUFGELEGTEN Karte (laufen nur in der Support Zone)
 * @param {object}   [cfg.extras] weitere Skriptfelder
 */
function companionSpell({ name, ability, hooks = {}, extras = {} }) {
  const nurAngelegt = (fn) => async (ctx) => {
    if (ctx.card?.zone !== 'support') return undefined;   // die Handkopie hört nicht mit
    return fn(ctx);
  };
  const eigene = Object.fromEntries(Object.entries(hooks).map(([k, fn]) => [k, nurAngelegt(fn)]));

  return {
    activeIn: ['hand', 'support'],
    attachesToUser: true,
    oncePerGame: true,
    oncePerGameKey: SPIEL_KEY,
    bondedCompanion: { ability },

    // Gate von der Hand: der Anwender braucht die Ability und die HP für die Kosten; ein freier, nicht gesperrter Platz.
    canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
      if (!engine) return true;
      return traegerPlaetze(engine, pi, name, ability).some(p => p.heroIdx === heroIdx);
    },
    spellPlayCondition(gs, pi, engine) {
      if (!engine) return true;
      return traegerPlaetze(engine, pi, name, ability).length > 0;
    },

    ...extras,

    hooks: {
      onPlay: async (ctx) => {
        const engine = ctx._engine;
        const pi = ctx.cardOwner;
        const heroIdx = ctx.cardHeroIdx;
        const plaetze = traegerPlaetze(engine, pi, name, ability);
        if (!plaetze.some(p => p.heroIdx === heroIdx) || (ctx.cardHeroOwner ?? pi) !== pi) {
          engine.gs._spellCancelled = true;
          return;
        }
        const { attachToHero } = require('./_attachment-shared');
        const res = await attachToHero(ctx, name, {
          sides: [pi], cardName: name, preferCaster: true,
          heroFilter: (h, hi) => hi === heroIdx,
        });
        if (!res) return;
        if (!zahleHpKosten(engine, pi, res.host.heroIdx, name)) {
          engine.log('bonded_companion_cost_blocked', { player: engine.gs.players[pi]?.username, card: name });
        }
        protokoll(engine, pi, name, res.host.heroIdx);
        engine.sync();
      },
      ...eigene,
    },
  };
}

// ── Bausteine für die Effekte ──────────────────────────────────────

/** Einmal-pro-Zug-Zähler der Karte: true = noch frei. */
function frei(ctx, key) {
  return usesLeft(ctx.card, ctx._engine?.gs, { key, max: 1 }) > 0;
}
function verbrauche(ctx, key) {
  spendUse(ctx.card, ctx._engine?.gs, { key, max: 1 });
}

/** Eintrag im Spielprotokoll (`bonded_companion_trigger`, Formatierer im Client). */
function meldeAusloesung(engine, pi, name, text) {
  engine.log('bonded_companion_trigger', { player: engine.gs.players[pi]?.username, card: name, effect: text });
}

/**
 * Selbst-Highlight beim Auslösen. `effect_source_glow` mit `origin: 'board'` ist derselbe Weg wie
 * bei den Puppets — ohne das sieht niemand, woher der Effekt kommt.
 */
function companionGlow(engine, inst, sfx = 'ability_activate') {
  if (!engine || !inst) return;
  engine._broadcastEvent('effect_source_glow', {
    playerIdx: inst.controller ?? inst.owner,
    cardName: inst.name, origin: 'board', sfx,
    zone: inst.zone, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
}

/**
 * Fällt der zugehörige Held, geht die an ihn gebundene Karte mit (Clone: geteilter HP-Pool).
 * Die Bonded Companions selbst nutzen das nicht mehr.
 */
async function companionHeldGefallen(ctx) {
  const engine = ctx._engine;
  const ich = ctx.card;
  if (!ich || ich.zone !== 'support') return;
  if (ich._verlaesstBrett) return;   // A09-02: geht schon – nicht noch einmal ablegen
  const pi = ich.controller ?? ich.owner;
  const gefallen = ctx.hero;
  if (!gefallen?.name) return;
  if (engine?.gs?.players?.[pi]?.heroes?.[ich.heroIdx] !== gefallen) return;

  await engine.actionMoveCard(ich, 'discard', -1, -1, { source: ich.name, sourceOwner: pi });
  engine.log('bonded_companion_follows_hero', {
    player: engine.gs.players[pi]?.username, companion: ich.name, hero: gefallen.name,
  });
  engine.sync();
}

module.exports = {
  PRAEFIX, SPIEL_KEY, HP_KOSTEN,
  istCompanion, companionAbility, heldGeeignet, traegerPlaetze, zahleHpKosten,
  startFenster, legeAnVomDeck, companionSpell,
  frei, verbrauche, meldeAusloesung,
  companionGlow, companionHeldGefallen,
};
