// ═══════════════════════════════════════════
//  CARD EFFECT: „Dive Down"
//  Spell · Reaction · Magic Arts Lv1 · PP DD
//
//  „Play this card at the beginning of your opponent's turn while
//   there's at least 1 Area in play. Until the end of the turn, the
//   user cannot be chosen or hit by your opponent's Attacks, Spells or
//   Creature effects while you control other targets that can be
//   chosen or hit. Delete this card."
//
//  ── ZWEI SCHABLONEN (Als Vorgabe 18.9.) ───────────────────────────
//  · „Jump in the River" fuer den ABLAUF: eine Reaction, die sich
//    nicht normal spielen laesst (`spellPlayCondition → false`),
//    sondern ueber `onTurnStart` im GEGNERzug aufgeht, mit
//    Ja/Nein-Frage, Heldenwahl, Handkarten-Flug und
//    `executeCardWithChain` fuer das Gegenfenster.
//  · „Stealth" fuer die WIRKUNG: der Vertrag `blocksTargeting`. Er ist
//    genau richtig, weil der Kartentext BEIDES sagt — „cannot be
//    CHOSEN or HIT": die Engine liest ihn in den zwei Zielwaehlern
//    (chosen) UND im Schadenspfad (hit). Ein blosser `untargetable`-
//    Status deckt nur das Waehlen ab und waere zu wenig.
//
//  ── DER UNTERSCHIED ZU STEALTH ────────────────────────────────────
//  ① Stealth filtert nach STUFE („level N or lower"), Dive Down nicht:
//     hier faellt JEDER gegnerische Attack, Spell und Creature-Effekt
//     weg. Artefakte, Potions und Status-Ticks bleiben frei — der Text
//     zaehlt die drei Quellen ausdruecklich auf.
//  ② Stealths Anti-Lock fragt nach anderen HELDEN, Dive Down nach
//     anderen ZIELEN. Kreaturen zaehlen also mit: wer noch eine
//     waehlbare Kreatur stehen hat, ist geschuetzt.
//
//  ── WO DIE REGEL WOHNT ────────────────────────────────────────────
//  Die Karte loescht sich selbst und liegt danach nirgends mehr —
//  `heroBlocksTargeting` fragt aber Support- und Ability-Zonen ab. Sie
//  haengt ihre Regel deshalb ueber `engine.addHeroTargetBlocker` an den
//  Helden (v1191); der Eintrag nennt nur den KARTENNAMEN, die Regel
//  selbst steht weiter hier im Skript.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Dive Down';

/** Liegt ueberhaupt eine Area im Spiel? (Beide Seiten zaehlen.) */
function areaImSpiel(gs) {
  for (const zone of (gs.areaZones || [])) {
    if (Array.isArray(zone) ? zone.length > 0 : !!zone) return true;
  }
  return false;
}

/**
 * Wer darf jetzt abtauchen? Dieselbe Wirkerliste wie in den Fenstern der
 * Engine (Null Zone, Polymorph, Stufensenkungen, Wisdom; eigene und
 * uebernommene Helden, W20c), ohne schon getauchte.
 * @returns {{ seite:number, hi:number, wisdomCost:number }[]}
 */
function wirker(engine, ps) {
  return (engine._rxCastKandidaten(ps, CARD_NAME, module.exports) || [])
    .filter(k => !istGetaucht(engine.gs, engine.gs.players[k.casterSeite].heroes[k.casterIdx]))
    .map(k => ({ seite: k.casterSeite, hi: k.casterIdx, wisdomCost: k.wisdomCost }));
}

/** Ist diese Quelle ein gegnerischer Attack, Spell oder Creature-Effekt? */
function gedeckteQuelle(info, kontrolleur = info.heroOwner) {
  // Als Vorgabe 29.9.: „your opponent" = Gegner des KONTROLLEURS.
  if (info.chooserIdx == null || info.chooserIdx === kontrolleur) return false;
  const cd = info.sourceData;
  if (cd && (hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell')
    || hasCardType(cd, 'Creature'))) return true;   // Puppets sind keine Creatures
  // W29a (Al, 21.10.2026: „Alliance und Dive Down schützen ausdrücklich auch vor Effekten, die als Attacks/Spells *zählen*"): als Attack/Spell geltende Heldeneffekte
  // (Broghan & Co., Alice) und Gegenstandseffekte (Crusader's, Bamboo Staff, Javelin Throw, Sword in a Bottle, Sacrificial Dagger) sowie der Treffer von Infected Greatmaw
  // haben keine Attack-/Spell-Karte als Quelle; `info.treatedAsLevel` (Engine: `heroBlocksTargeting`) ist ihr Kennzeichen, wie bei Flooding.
  return info.treatedAsLevel != null;
}

/**
 * ★ ANTI-LOCK ueber ZIELE, nicht nur Helden (Unterschied zu Stealth).
 * „while you control other targets that can be chosen or hit" — bleibt
 * dem Gegner sonst nichts zu waehlen, faellt der Schutz weg.
 */
function andereWaehlbareZiele(engine, info, kontrolleur = info.heroOwner) {
  const gs = engine.gs;
  // „that can be chosen or hit" meint die Ziele DIESER Quelle. Kennt der
  // Zielwaehler ihre legalen Ziele (`info.allTargets`, v871), entscheidet
  // die Liste: was die Quelle gar nicht anbietet (Spalten-Filter,
  // `condition`), ist kein Ausweichziel (Als Ruling 9.10.). Ohne Liste
  // (Treffer, Dispatcher) bleibt es beim Brett-Scan.
  const liste = Array.isArray(info.allTargets)
    ? info.allTargets.filter(t => t && !t.ineligible) : null;
  // Andere Helden — Als Vorgabe 29.9.: alle, die der Kontrolleur fuehrt.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(kontrolleur)) {
    if (physOwner === info.heroOwner && hi === info.heroIdx) continue;
    if (!h?.name || h.hp <= 0) continue;
    // Zielwahl: jede andere Sperre gegen DIESE Quelle zählt (Stealth, Jetpack, Butterfly Cloud …). Jack nach einem Hero-Kill gilt weiter als Ausweichziel („chosen or hit": Flächen treffen ihn).
    if (!info.hit) {
      if (engine.heroWaehlbarFuer(physOwner, hi, info) || jackUnwaehlbar(gs, h)) return true;
      continue;
    }
    if (h.statuses?.untargetable || h.statuses?.invisible) continue;
    // Ein zweiter getauchter Held zaehlt nicht — sonst schuetzten sich
    // zwei gegenseitig ins Nichts (Stealth-Lehre).
    if (istGetaucht(gs, h)) continue;
    if (liste && !liste.some(t => t.type === 'hero' && t.owner === physOwner && t.heroIdx === hi)) continue;
    return true;
  }
  // Kreaturen des Kontrolleurs
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== kontrolleur) continue;
    if (inst.counters?.untargetable_all) continue;
    if (inst.counters?.untargetable_by_opponent) continue;
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    if (!engine.isChoosableAsCreature(inst, cd)) continue;   // Pollution Tokens sind keine wählbaren Ziele
    if (liste && !liste.some(t => (t.type === 'equip' || t.type === 'creature') && (t.cardInstance
      ? t.cardInstance.id === inst.id
      : (t.owner === engine.physicalSide(inst) && t.heroIdx === inst.heroIdx && t.slotIdx === inst.zoneSlot)))) continue;
    return true;
  }
  return false;
}

/** Jack, the Crooked Killer nach einem Hero-Kill: von nichts wählbar, aber treffbar. */
const jackUnwaehlbar = (gs, h) => (h._targetBlockers || []).some(b => b.card === 'Jack, the Crooked Killer' && b.alle && (b.untilTurn == null || gs.turn <= b.untilTurn));

/** Traegt dieser Held gerade den Dive-Down-Eintrag? */
function istGetaucht(gs, hero) {
  const liste = hero?._targetBlockers;
  if (!Array.isArray(liste)) return false;
  return liste.some(b => b.card === CARD_NAME
    && (b.untilTurn == null || gs.turn <= b.untilTurn));
}

module.exports = {
  // ★★ ENTKOPPELTE BILDER (CARD_API): wird die Karte negiert, laeuft
  // ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  spellVisual: { impact: { type: 'dive_down' }, impactMs: 300 },

  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Dive Down waehlt kein Ziel (der Nutzer ist der tauchende Held, keine Zielwahl) → ignoriert Blinded; deshalb KEIN `requiresTarget`.
  activeIn: ['hand'],
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // Nie normal spielbar — nur ueber das eigene Fenster im Gegnerzug.
  spellPlayCondition() { return false; },

  /**
   * ★ DIE REGEL. Gelesen von `heroBlocksTargeting` (v1191-Zweig fuer
   * Karten, die nicht mehr auf dem Brett liegen) an DREI Stellen:
   * beide Zielwaehler („cannot be chosen") und der Schadenspfad
   * („or hit").
   */
  blocksTargeting(gs, engine, info) {
    // Wahrheitssehendes Auge & Co. heben jeden Zielschutz auf.
    if (info._truthSeeingEye || info.ignoreUntargetable) return false;
    // Einzelziel-Quelle (Slippery Spikeblock & Co.): sie trifft nur diesen
    // Helden, hat also kein anderes Ziel — „while you control other
    // targets that can be … hit" ist nicht erfuellt (Als Ruling 9.10.).
    if (info.festesZiel) return false;
    const hero = gs.players?.[info.heroOwner]?.heroes?.[info.heroIdx];
    if (!istGetaucht(gs, hero)) return false;
    const kontrolleur = engine.heroSideOf(info.heroOwner, hero);   // Als Vorgabe 29.9.
    if (!gedeckteQuelle(info, kontrolleur)) return false;
    if (info._weich) return true;
    return andereWaehlbareZiele(engine, info, kontrolleur);
  },

  // Die CPU sagt zu ihrem eigenen Fenster ja — Schutz ist gratis.
  cpuResponse(engine, kind, promptData) {
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    onTurnStart: async (ctx) => {
      if (ctx.isMyTurn) return;                 // nur im GEGNERzug
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Genau EIN Fenster je Zug, auch bei mehreren Kopien auf der Hand.
      const feld = `_diveDownPromptDone${gs.skillTest ? `${require('./_opp').zugFeld(gs)}:${pi}` : ''}`;   // Skill Test: je Zug und je Spieler, der die Karte hält
      if (gs[feld] === gs.turn) return;
      gs[feld] = gs.turn;

      // „while there's at least 1 Area in play"
      if (!areaImSpiel(gs)) return;

      while (engine._rxQuelleFuer(ps, CARD_NAME)) {   // Hand oder Crestinas Vorrat
        const waehlbar = wirker(engine, ps);
        if (waehlbar.length === 0) break;

        const will = await engine.promptGeneric(pi, {
          type: 'confirm',
          title: CARD_NAME,
          source: CARD_NAME,
          message: 'Dive down and slip out of reach this turn?',
          confirmLabel: '🌊 Dive!',
          cancelLabel: 'No',
          cancellable: true,
          showCard: CARD_NAME,
          gerrymanderEligible: false,   // OB er die Handkarte spielt, entscheidet nur ihr Besitzer (Entscheidung 171)
        });
        if (!will) break;

        let heroIdx, seite;
        if (waehlbar.length === 1) {
          ({ hi: heroIdx, seite } = waehlbar[0]);
        } else {
          const ziele = waehlbar.map(({ seite: s, hi }) => ({
            id: `hero-${s}-${hi}`, type: 'hero', owner: s,
            heroIdx: hi, cardName: gs.players[s].heroes[hi].name,
          }));
          const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
            maxTotal: 1,
            title: CARD_NAME,
            source: CARD_NAME,
            description: `Select a Hero to dive down.${waehlbar.some(w => w.wisdomCost > 0) ? ` Wisdom: ${waehlbar.filter(w => w.wisdomCost > 0).map(w => `${gs.players[w.seite].heroes[w.hi].name} discards ${w.wisdomCost}`).join(', ')}.` : ''}`,
            confirmLabel: '🌊 Dive!',
            confirmClass: 'btn-info',
            cancellable: true,
            exclusiveTypes: true,
            maxPerType: { hero: 1 },
            greenSelect: true,
          });
          if (!gewaehlt || gewaehlt.length === 0) break;
          const t = ziele.find(z => z.id === gewaehlt[0]);
          if (!t) break;
          heroIdx = t.heroIdx;
          seite = t.owner;
        }

        const hero = gs.players[seite]?.heroes?.[heroIdx];
        if (!hero?.name) break;
        const plan = { casterIdx: heroIdx, casterSeite: seite, wisdomCost: waehlbar.find(w => w.seite === seite && w.hi === heroIdx).wisdomCost };

        // ── Handkarte verbrauchen ──────────────────────────────────
        // „Delete this card\" — der Flug geht in den GELOESCHT-Stapel,
        // und er wird VOR dem Splice gesendet, damit der Startplatz
        // noch existiert (CARD_API „FLUG-ZIELFELDER\").
        const q = engine._rxQuelleFuer(ps, CARD_NAME);
        if (!q) break;
        const handIdx = q.idx;
        const _besitzer = q.ausVorrat ? pi : engine._handCardPileOwner(pi, CARD_NAME, handIdx);   // W63c: Loeschstapel des permanenten Besitzers
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, cardName: CARD_NAME,
          from: q.ausVorrat ? 'creation' : 'hand', to: 'deleted',
          fromHandIdx: handIdx, asPlay: true,
          sfx: 'discard',
          ...(_besitzer !== pi ? { fromOwner: pi, toOwner: _besitzer } : {}),
        });
        engine.rxNimm(ps, q);
        const inst = q.ausVorrat ? null : engine.entnommeneHandinstanz(pi, CARD_NAME);
        if (inst) engine._untrackCard(inst.id);
        // ★★ v1221 (Als Befund 18.9.): SOFORT abgleichen. Der Client
        // verdeckt den Startplatz nur, solange die Hand noch so gross
        // ist wie beim Abflug — kommt der naechste `sync` erst nach dem
        // Kettenfenster, steht die Karte in der Zwischenzeit wieder da.
        // Ohne diese Zeile haengt das Bild an einer Wartezeit.
        engine.sync();

        engine._broadcastEvent('card_reveal', { cardName: CARD_NAME, playerIdx: pi });
        await engine._delay(120);
        await engine._rxPayWisdom(ps, plan);
        await engine._reaktionAttackZaehlen(pi, CARD_NAME, 'Spell', heroIdx, seite);   // ein gespielter Reaction-Spell zählt, auch negiert (samt Forbidden Grimoire)

        const kette = await engine.executeCardWithChain({
          cardName: CARD_NAME, owner: pi, cardType: 'Spell',
          heroIdx, goldCost: 0, casterOwner: seite,
          resolve: async () => {
            engine._rxRahmenAuf(CARD_NAME, pi, { casterIdx: heroIdx, seiten: [seite] });
            // Anti Magic, Energy Aura, Resistance … schützen den Hero auch vor eigenen Spells (Spielgestalter 24.12.2026)
            if (await engine.heroNonDamageEffectBlocked(seite, heroIdx, 'untargetable', { sourceOwner: pi, source: CARD_NAME })) {
              engine.log('dive_down_blocked', { player: ps.username, hero: hero.name });
              engine.sync();
              return true;
            }
            // ★ Der Held VERSINKT in seiner Zone — Wasser steigt, Blasen
            // perlen, die Karte sackt weg. Laufzeit und Absinken teilen
            // sich dieselbe Zahl, damit Bild und Wartezeit nicht
            // auseinanderlaufen.
            const TAUCH_MS = 1400;
            engine._broadcastEvent('play_zone_animation', {
              type: 'dive_down', owner: seite, heroIdx, zoneSlot: -1,
              duration: TAUCH_MS,
            });
            await engine._delay(TAUCH_MS);
            engine.addHeroTargetBlocker(seite, heroIdx, CARD_NAME, {
              // „Until the end of the turn\" — gemeint ist der Zug, in
              // dem getaucht wurde, also der laufende Gegnerzug.
              untilTurn: gs.turn,
              appliedBy: pi,
            });
            engine.sync();
            return { success: true };
          },
        });

        // „Delete this card" ist Teil des Effekts: negiert geht sie in die Ablage (Spielgestalter 25.12.2026), außer Atta löscht seine Spells.
        const _abl = kette?.negated && !kette.negatedToDeleted && !engine.spellGoesToDeletedInstead(seite, heroIdx);
        if (!(await engine.hookReaktionGeraubt(pi, CARD_NAME, kette, q))) engine.legeInStapel(engine.handKartenBesitzerPs(ps, CARD_NAME), _abl ? 'discard' : 'deleted', CARD_NAME, _abl ? { flug: { von: 'deleted' } } : undefined);   // W63c
        if (kette?.negated) {
          engine.log('dive_down_negated', { player: ps.username, hero: hero.name });
        } else if (kette?.fizzled) {
          // ★ v1328: Held waehrend der Kette handlungsunfaehig — die
          // Engine loggt `chain_link_fizzled`, der Schutz kam nie an.
        } else {
          engine.log('dive_down', { player: ps.username, hero: hero.name });
          await engine._rxAufgeloest(ps, CARD_NAME, heroIdx, { heroOwner: seite });   // Abschluss wie jede andere Reaction (Hat of Madness, The Stormblade …)
        }
        engine.sync();
      }
    },
  },
};
