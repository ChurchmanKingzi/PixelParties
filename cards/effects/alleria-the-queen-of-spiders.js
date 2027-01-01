// ═══════════════════════════════════════════
//  CARD EFFECT: "Alleria, the Queen of Spiders"
//  Hero — Two effects:
//  1) When a Surprise in this Hero's Surprise
//     Zone activates, draw 1 card.
//  2) Soft once per turn: redirect an opponent's
//     single-target Attack/Spell/Creature effect
//     to a Hero with a Surprise. Redirected damage
//     cannot be reduced except by Surprises.
//     ★ Spielgestalter-Entscheidung 16.11.2026: das Once-per-turn
//     ist mit der Aktivierung verbraucht (`payHeroRedirectCost`,
//     vor dem Kettenfenster), auch wenn sie danach negiert wird.
// ═══════════════════════════════════════════

const { heldenSperreKey } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { hasCardType } = require('./_hooks');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

/**
 * Umleitungsziele: „any of your Heroes that has a Surprise in its Surprise
 * Zone" — Kontrolle statt Seite (Styx 28.9.): alle Helden, die `ownerIdx`
 * kontrolliert (auch uebernommene der Gegenspalte), Surprise-Zone auf der
 * Brettseite, ohne das urspruengliche Ziel (Seite + Index).
 */
function umleitungsZiele(gs, ownerIdx, selected, engine, validTargets = null, alleZiele = null) {
  const out = [];
  // ★ Spielgestalter-Entscheidung 17.11.2026: kein Held, den derselbe Effekt schon gewählt/getroffen hat (`_bereitsGewaehlt`, vom Umleitungs-Hub in der Zielliste markiert; kein Doppeltreffer).
  const belegt = new Set((alleZiele || validTargets || []).filter(v => v && v._bereitsGewaehlt).map(v => v.id));
  const helden = engine?.heroesControlledBy
    ? engine.heroesControlledBy(ownerIdx)
    : (gs.players[ownerIdx]?.heroes || []).map((hero, heroIdx) => ({ physOwner: ownerIdx, heroIdx, hero }));
  for (const { physOwner, heroIdx: hi, hero } of helden) {
    if (selected.type === 'hero' && selected.owner === physOwner && selected.heroIdx === hi) continue;
    if (!hero?.name || hero.hp <= 0) continue;
    const surprises = (gs.players[physOwner]?.surpriseZones || [])[hi] || [];
    // ★ Ruling 2.12.2026 („Ja, sollte gelten"): eine verdeckte Surprise in einer Support Zone eines Bakhm ist eine Surprise in SEINER Surprise Zone.
    // ★ Ruling 2.12.2026 („Alleria und co sollen Secret-Room-Karten ebenfalls akzeptieren"): jede Karte der Surprise Zone zählt — auch eine verdeckte Create-Secret-Room- oder Ushabti-Karte.
    if (surprises.length === 0 && !(engine?.bakhmSlotSurprisesVon?.(physOwner, hi)?.length > 0)) continue;
    const id = `hero-${physOwner}-${hi}`;
    if (belegt.has(id)) continue;
    // W24d (N4-13): wird eine KREATUR umgeleitet, muss der Effekt den Helden auch waehlen koennen
    // (steht in seiner Zielliste) – sonst ginge die Umleitung stumm verloren.
    if (validTargets && !validTargets.some(v => v && v.id === id && !v.ineligible)) continue;
    out.push({ id, type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name });
  }
  return out;
}

/** W24d (N4-13): Lesart „target" = Held ODER Kreatur (Al): ist das gewaehlte Ziel eine Kreatur? */
function istKreaturZiel(engine, sel) {
  if (!sel || sel.type !== 'equip') return false;
  const inst = sel.cardInstance || sel._cardInstance || sel.inst;
  const cd = (inst && engine?.getEffectiveCardData ? engine.getEffectiveCardData(inst) : null)
    || engine?._getCardDB?.()[sel.cardName];
  return !!cd && hasCardType(cd, 'Creature');
}

/**
 * W24d (N4-12): „exactly 1 target you control" – Anzahl der vom Gegner GEWAEHLTEN Ziele, die `ownerIdx`
 * kontrolliert (die Fenster geben die ganze Auswahl in `config._redirectPickedIds` mit).
 */
function gewaehlteEigeneZiele(engine, ownerIdx, selected, validTargets, config) {
  const ids = Array.isArray(config?._redirectPickedIds) && config._redirectPickedIds.length
    ? config._redirectPickedIds : [selected.id];
  let n = 0;
  for (const id of ids) {
    const v = id === selected.id ? selected : (validTargets || []).find(t => t && t.id === id);
    if (!v || (engine?.istTarget && !engine.istTarget(v))) continue;   // Abilities, Ausrüstung, Surprises sind keine Targets
    if ((engine?.zielSeite ? engine.zielSeite(v) : v.owner) === ownerIdx) n++;
  }
  return n;
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,
  heroRedirect: true,

  /**
   * CPU behavior: always redirect when possible, pick first valid target.
   */
  cpuResponse(engine, promptType, promptData) {
    if (promptType === 'generic') {
      // Redirect-Confirm: Protection-Lernkanal statt Pauschal-Accept —
      // gelernte Regel (protectionRules) > 50/50-Exploration im
      // Training > Accept-Default live. Features (Schaden/Ziel-HP)
      // kommen als protMeta vom Engine-Redirect-Prompt.
      if (promptData.type === 'confirm') {
        const { protectionDecision } = require('./_deck-profile');
        if (typeof protectionDecision !== 'function') return { confirmed: true }; // Teildeployment-Schutz
        const meta = promptData.protMeta || { d: 0, hp: 1 };
        const pi = typeof meta.pi === 'number' ? meta.pi : engine._cpuPlayerIdx;
        return { confirmed: protectionDecision(engine, pi, promptData.title, meta) };
      }
      // Pick first redirect target from gallery
      if (promptData.type === 'cardGallery') {
        const cards = promptData.cards || [];
        if (cards.length > 0) return { cardName: cards[0].name, source: cards[0].source };
      }
    }
    return undefined; // Fall through to default
  },

  /**
   * Can this Alleria redirect the incoming effect?
   * Conditions:
   *  - Exactly 1 target on Alleria's side was selected
   *  - At least 1 OTHER hero (not the target) has a Surprise in its Surprise Zone
   *  - Soft HOPT not yet consumed this turn (verbraucht bei der Aktivierung, s. `payHeroRedirectCost`)
   */
  canHeroRedirect(gs, ownerIdx, heroIdx, selected, validTargets, config, engine, sourceCard) {
    // HOPT check
    const hoptKey = heldenSperreKey('alleria_redirect', ownerIdx);
    if (gs.hoptUsed?.[hoptKey] === gs.turn) return false;
    if (config?.chooser === ownerIdx) return false;   // „when your OPPONENT chooses …": hier wähle ich selbst (Night Mare)
    // v637: „for an Attack, Spell or Creature effect" — Helden-, Artefakt-,
    // Potion- und Ability-Effekte werden NICHT umgeleitet (Als Befund:
    // Lockes Turn-Start-Effekt wurde umgeleitet). Ohne bekannte Quelle
    // keine Umleitung.
    const kind = engine?.sourceEffectKind ? engine.sourceEffectKind(sourceCard) : null;
    if (kind !== 'attack' && kind !== 'spell' && kind !== 'creature') return false;

    // Only redirect hero targets on our own side
    // Kontrolle statt Seite (Styx 28.9.).
    // W24d (N4-13): der Text sagt „target", nicht „Hero" – auch eine einzeln gewaehlte eigene KREATUR
    // darf auf einen Helden mit Surprise umgeleitet werden (Al).
    const istKreatur = istKreaturZiel(engine, selected);
    if ((selected.type !== 'hero' && !istKreatur) || (engine?.zielSeite ? engine.zielSeite(selected) : selected.owner) !== ownerIdx) return false;
    // W24d (N4-12): „exactly 1 target you control" – bei mehreren gewaehlten eigenen Zielen keine Umleitung.
    if (gewaehlteEigeneZiele(engine, ownerIdx, selected, validTargets, config) !== 1) return false;

    // Check for at least 1 OTHER hero with a Surprise in its Surprise Zone
    if (!gs.players[ownerIdx]) return false;
    return umleitungsZiele(gs, ownerIdx, selected, engine, istKreatur ? validTargets : null, validTargets).length > 0;
  },

  /**
   * ★ Spielgestalter-Entscheidung 16.11.2026: das „Once per turn" wird mit der AKTIVIERUNG verbraucht (Hub `_checkTargetRedirectOnce`: Bestätigung → `payHeroRedirectCost` → Kettenfenster →
   * `onHeroRedirect`) — auch wenn die Auslösung danach im Kettenfenster negiert wird; ein zweiter Versuch im selben Zug ist dann gesperrt, im nächsten Zug ist Alleria wieder frei.
   * Wer „No" sagt (oder die Heldenwahl abbricht), verbraucht nichts. Die Wahl des Umleitungsziels (abbrechbar, gehört zur Aktivierung) steht deshalb HIER, vor dem Fenster; das Ergebnis
   * `{ redirectTarget }` geht als letztes Argument an `onHeroRedirect`. `false` = nicht zahlbar/abgebrochen → keine Aktivierung, nichts verbraucht.
   */
  async payHeroRedirectCost(engine, ownerIdx, heroIdx, selected, validTargets, config, sourceCard, physOwner = ownerIdx) {
    const gs = engine.gs;

    // Build list of eligible redirect targets (controlled heroes with Surprises, not original target)
    const eligible = umleitungsZiele(gs, ownerIdx, selected, engine, istKreaturZiel(engine, selected) ? validTargets : null, validTargets);

    if (eligible.length === 0) return false;

    // If only one option, auto-select
    let redirectTarget;
    if (eligible.length === 1) {
      redirectTarget = eligible[0];
    } else {
      // Prompt player to pick which hero to redirect to
      const result = await engine.promptGeneric(ownerIdx, {
        type: 'cardGallery',
        // `source` = Ziel-ID: der Client schickt sie unveraendert zurueck
        // (gleichnamige Helden beider Seiten bleiben unterscheidbar).
        cards: eligible.map(t => ({ name: t.cardName, source: t.id, heroIdx: t.heroIdx, owner: t.owner })),
        title: 'Alleria, the Queen of Spiders',
        description: 'Choose a Hero with a Surprise to redirect the effect to:',
        cancellable: true,
      });

      if (!result || result.cancelled) return false;
      // Treffer ueber Seite + Index (Ziel-ID in `source`), Name als Rueckfall.
      redirectTarget = eligible.find(t => t.id === result.source)
        || eligible.find(t => t.cardName === result.cardName) || eligible[0];
    }

    // Claim HOPT (Aktivierung, vor dem Kettenfenster)
    if (!gs.hoptUsed) gs.hoptUsed = {};
    const hoptKey = heldenSperreKey('alleria_redirect', ownerIdx);
    gs.hoptUsed[hoptKey] = gs.turn;
    return { redirectTarget };
  },

  /**
   * Execute the redirect (nach dem Kettenfenster): `bezahlt.redirectTarget` ist das in `payHeroRedirectCost` gewählte Ziel.
   * Returns { redirectTo } or null if it no longer works (Brett hat sich im Fenster geändert — das Once-per-turn bleibt verbraucht).
   */
  async onHeroRedirect(engine, ownerIdx, heroIdx, selected, validTargets, config, sourceCard, physOwner = ownerIdx, bezahlt) {
    const gs = engine.gs;
    // Aufruf ohne Hub: wie bisher erst hier wählen und stempeln.
    if (!bezahlt) {
      bezahlt = await module.exports.payHeroRedirectCost(engine, ownerIdx, heroIdx, selected, validTargets, config, sourceCard, physOwner);
      if (!bezahlt) return null;
    }
    // Zwischen Wahl und Wirkung (Kettenfenster) kann sich das Brett geändert haben: das Ziel muss noch ein Held mit Surprise sein.
    const eligible = umleitungsZiele(gs, ownerIdx, selected, engine, istKreaturZiel(engine, selected) ? validTargets : null, validTargets);
    const redirectTarget = eligible.find(t => t.id === bezahlt.redirectTarget?.id);
    if (!redirectTarget) return null;

    // Spider animation: thread from original target to new target
    const srcOwnerLabel = selected.owner;
    const tgtOwnerLabel = redirectTarget.owner;
    engine._broadcastEvent('alleria_spider_redirect', {
      srcOwner: srcOwnerLabel,
      srcHeroIdx: selected.heroIdx,
      tgtOwner: tgtOwnerLabel,
      tgtHeroIdx: redirectTarget.heroIdx,
      alleriaOwner: physOwner,   // Brettseite (Styx 28.9.)
      alleriaHeroIdx: heroIdx,
    });
    await engine._delay(1000);

    // Mark the redirected damage as only reducible by Surprises
    // This flag is checked by the engine's BEFORE_DAMAGE hook handlers
    // Nur „that Attack's or Spell's damage": ein umgeleiteter Creature-Effekt bleibt reduzierbar.
    if (['attack', 'spell'].includes(engine.sourceEffectKind(sourceCard))) {
      gs._redirectedOnlyReducibleBySurprise = true;
      // W24d (N4-02): die Sperre gilt nur fuer den Schaden DIESES Effekts – Stempel mit Zielheld, Zug und
      // Quellspieler; `actionDealDamage` verbraucht ihn nur beim passenden Treffer und verwirft ihn im naechsten Zug.
      gs._redirectedOnlyReducibleStamp = {
        owner: redirectTarget.owner, heroIdx: redirectTarget.heroIdx, turn: gs.turn,
        srcOwner: sourceCard?.controller ?? sourceCard?.owner ?? null,
        srcName: sourceCard?.name || null,
      };
    }

    // Sparkle on Alleria
    engine._broadcastEvent('play_zone_animation', {
      type: 'gold_sparkle',
      owner: physOwner, heroIdx, zoneSlot: -1,
    });

    return { redirectTo: redirectTarget };
  },

  hooks: {
    /**
     * When a Surprise in Alleria's Surprise Zone activates, draw 1 card.
     */
    onSurpriseActivated: async (ctx) => {
      // „this Hero's Surprise Zone": Brettseite + Index (Styx 28.9.).
      // ★ Ruling 2.12.2026: maßgeblich ist die ZONE, in der die Surprise lag, nicht wer sie aktiviert — leiht ein anderer Held (Brain Spider) eine Surprise aus Allerias
      // Zone, zieht sie; leiht Alleria selbst die Surprise eines anderen Helden, zieht sie nicht (`zoneOwner`/`zoneHeroIdx` = echte Zone, sonst Anwender).
      if ((ctx.zoneOwner ?? ctx.surpriseOwner) !== (ctx.cardHeroOwner ?? ctx.cardOriginalOwner)) return;
      if ((ctx.zoneHeroIdx ?? ctx.heroIdx) !== ctx.cardHeroIdx) return;
      // W24d (N4-04): eine aus der Ablage aktivierte Surprise (Cute Spider) lag nie in einer Surprise Zone.
      if (ctx._fromDiscard) return;
      // W26a (Al, Welle 26): ebenso eine aus dem Deck gesuchte und sofort aktivierte Surprise (Sabrina) – sie lag nie in einer Surprise Zone.
      if (ctx._fromDeck) return;
      // Alleria must be alive and not incapacitated
      const hero = ctx.attachedHero;
      if (!hero || hero.hp <= 0) return;
      if (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return;

      const engine = ctx._engine;
      const pi = ctx.cardOwner;   // „draw" = Kontrolleur (Styx 28.9.)

      await engine.actionDrawCards(pi, 1);

      // Sparkle animation on Alleria
      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle',
        owner: ctx.cardHeroOwner, heroIdx: ctx.cardHeroIdx, zoneSlot: -1,
      });

      engine.log('alleria_surprise_draw', {
        player: engine.gs.players[pi]?.username,
        surprise: ctx.surpriseCardName,
      });
      engine.sync();
    },
  },
};
