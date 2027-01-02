// ═══════════════════════════════════════════
//  CARD EFFECT: "Enemy of my Enemy"
//  Spell (Magic Arts Lv0, Normal)
//
//  „Choose 2 Creatures your opponent controls. Your opponent must choose one of them and give permanent control of it to you,
//   then the other one is shuffled back into its original owner's deck."
//
//  ── ABLAUF ──────────────────────────────────────────────────────────────
//  1. Der Wirker wählt GENAU 2 gegnerische Kreaturen (`promptMultiTarget`, kein Schaden → `dealsDamage: false`, damit nur die
//     Wählbarkeits-Regeln greifen). Beide müssen übernehmbar sein (kein Cardinal Beast, kein „control cannot change", keine
//     `control_immune`), sonst wären sie keine Option für „give control".
//  2. Der GEGNER (Kontrolleur der beiden) wählt eine davon (Pflichtwahl, nicht abbrechbar). Die gewählte geht dauerhaft an den
//     Wirker (`uebernahmeZonen`/`uebernahmeAblegen`, der EINE Weg aller Übernahmen) in eine freie Support Zone der Heroes, die er
//     kontrolliert — auch besiegter; bei mehreren freien Zonen wählt der Wirker die Zone.
//  3. Die andere wird ins Deck ihres URSPRÜNGLICHEN Besitzers (`kartenBesitzerVon`) gemischt. Tokens haben kein Deck: sie
//     verschwinden. Verhindert ein Effekt das Zurückmischen (Hatusbal), bleibt die Kreatur liegen.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Flüge der Engine (Übernahme-Flug, Flug ins Deck); kein eigenes Sprite.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { kopienVon, nurKopien } = require('./_alice-shared');
const { uebernahmeZonen, gewaehlteZone, uebernahmeAblegen } = require('./_zonen-ziele-shared');   // Zonen nach Kontrolle: auch besiegter Heroes, auch geteilte (Alice)

const CARD_NAME = 'Enemy of my Enemy';
const FLUG_MS = 650;      // Flug der Kreatur ins Deck
const MISCH_MS = 800;     // Länge der Misch-Animation (`deck_shuffle`)

/** Ist `inst` eine gegnerische, übernehmbare Kreatur für `pi`? */
function istZiel(engine, pi, inst) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  const ktrl = inst.controller ?? inst.owner;
  if (ktrl === pi || !engine.opponentsOf(pi).includes(ktrl)) return false;
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  if (!cd || !hasCardType(cd, 'Creature') || !engine.isChoosableAsCreature(inst, cd)) return false;
  // „unaffected by all Spells" (Black-Thorn Dragon): die Quelle steht dabei, weil die Spielbarkeit VOR der Auflösung gefragt wird.
  if (engine.isOmniImmune(inst, { name: CARD_NAME, owner: pi }, { sourceOwner: pi })) return false;
  if (engine.controlIsLocked(inst) || engine.isCreatureImmune(inst, 'control_immune')) return false;
  // Beide Ziele müssen übernehmbar sein: „You can only control 1 …" (Cykyran War Counselor), „1 Gigantisaur je Hero", genug freie Zonen für ALLE Zonen einer Mehrzonen-Kreatur (Land Sharks, Turtle).
  if (engine.uebernahmeUnzulaessig(inst, pi) === 'only_control_1') return false;
  return uebernahmeZonen(engine, pi, inst).length > 0;
}

/** Findet dieser Held (Brettseite `hs`) zwei wählbare Ziele? Wahlsperren wie im Zielfenster (Thicket, Board of Kings, Perfect Disguise), außer der Wirker darf jedes Ziel wählen (Truth-Seeing Eye). */
function hatZweiZiele(engine, pi, heroIdx, hs) {
  let zs = engine.cardInstances.filter(c => c.zone === 'support' && (engine._evalScope ? engine._scoped('feindMeinesFeindes', pi + '|' + c.id, () => istZiel(engine, pi, c)) : istZiel(engine, pi, c)));
  if (!engine._sourceIgnoresTargetingRestrictions({ name: CARD_NAME, owner: pi, controller: pi, heroIdx, heroOwner: hs })) {
    zs = zs.filter(c => !engine.kreaturWahlGesperrt(c, pi));
    const offen = zs.filter(c => !(c.counters?.softUntargetable_by_opponent && c.counters.softUntargetable_by_opponent_pi === pi && !engine.nieUnzielbar(c)));
    if (offen.length > 0) zs = offen;
  }
  return engine.kreaturenNachSpott(zs, pi, CARD_NAME, { min: 2, maxTotal: 2, genauNoetig: true }).length >= 2;   // Doomed Town Guard: „can't choose other Creatures"
}

/** Wert einer Kreatur für die CPU (Stufe + HP). */
function wert(engine, inst) {
  return require('./_ertragsbuch').verlust(engine, inst);   // Ertragsbuch: was hat ihr Kontrolleur von ihr?
}

module.exports = {
  requiresTarget: true,
  // Boris-Sperre: übernimmt die Kontrolle über gegnerische Ziele.
  takesControlOfTargets: true,

  cpuMeta: { scalesWithSchool: 'Magic Arts' },

  /** Grau, solange keine zwei übernehmbaren gegnerischen Kreaturen oder keine freie eigene Zone da ist. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return false;
    return engine.irgendeinHeld(pi, (heroIdx, hs) => hatZweiZiele(engine, pi, heroIdx, hs));   // jedes Ziel hat dabei schon eine Zone
  },

  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    return !!engine && hatZweiZiele(engine, pi, heroIdx, engine.heldSeiteFuer(pi, heroIdx));
  },

  /** CPU: als Wirker die zwei stärksten Kreaturen wählen; als Gegner die schwächere hergeben. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const { validTargets, config } = payload || {};
    if (!Array.isArray(validTargets) || config?.title !== CARD_NAME) return undefined;
    const frei = validTargets.filter(t => !t.ineligible && t.cardInstance);
    const sortiert = frei.slice().sort((a, b) => wert(engine, b.cardInstance) - wert(engine, a.cardInstance));
    if (config?.maxTotal === 1) return sortiert.slice(-1).map(t => t.id);   // Gegner: die schwächere hergeben
    return sortiert.slice(0, 2).map(t => t.id);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // „Choose 2 Creatures": sind es zwischen Aktivieren und Auflösen weniger als 2 geworden, fizzelt der Spell (gespielt, nicht abgebrochen; wie Loot the Leftovers, Entscheidung 176).
      if (!hatZweiZiele(engine, pi, ctx.cardHeroIdx, ctx.cardHeroOwner ?? pi)) { await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'not_enough_targets', log: true }); return; }

      // ── 1. Der Wirker wählt zwei gegnerische Kreaturen ──
      const gewaehlt = await ctx.promptMultiTarget({
        side: 'enemy',
        types: ['creature'],
        min: 2, max: 2, genauNoetig: true,
        dealsDamage: false,
        title: CARD_NAME,
        description: 'Choose 2 Creatures your opponent controls. Your opponent gives you one of them; the other is shuffled back into its owner\'s deck.',
        confirmLabel: '⚔️ Choose!',
        confirmClass: 'btn-warning',
        cancellable: true,
        dimUnmetCondition: true,
        condition: (t) => kopienVon(engine, t).some(i => istZiel(engine, pi, i)),   // Alice: zwei gleichnamige Creatures in einer Zone sind zwei Ziele
      });
      if (!gewaehlt || gewaehlt.length < 2) { gs._spellCancelled = true; return; }
      const insts = gewaehlt.map(t => t.cardInstance
        || engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx
          && engine.physicalSide(c) === t.owner)).filter(Boolean);
      if (insts.length < 2 || !insts.every(i => istZiel(engine, pi, i))) { gs._spellCancelled = true; return; }

      // ── 2. Der Gegner wählt, welche er hergibt ──
      const gegner = insts[0].controller ?? insts[0].owner;
      const abgabe = await ctx.promptMultiTarget({
        chooser: gegner,
        side: 'my',
        types: ['creature'],
        min: 1, max: 1,
        dealsDamage: false,
        title: CARD_NAME,
        description: `${ps.username}'s ${CARD_NAME}: choose one of these Creatures to give to ${ps.username}. The other one is shuffled back into its owner's deck.`,
        confirmLabel: '🤝 Give!',
        confirmClass: 'btn-warning',
        cancellable: false,   // pflichtwahl: der GEGNER „must choose" eine der beiden Kreaturen — der Wirker hat die Karte schon verbindlich gespielt
        noSpellCancel: true,
        _skipRedirectCheck: true,
        _skipSurpriseCheck: true,
        _skipPostTargetReactions: true,
        ignoreUntargetable: true,
        condition: (t) => nurKopien(engine, t, i => insts.includes(i)),
      });
      let geben = abgabe?.[0]?.cardInstance;
      if (!geben || !insts.includes(geben)) {
        // Notfall (Abbruch/Zeitablauf): die schwächere hergeben
        geben = insts.slice().sort((a, b) => wert(engine, a) - wert(engine, b))[0];
      }
      const behalten = insts.find(i => i !== geben);

      // ── 3. Die gewählte geht an den Wirker ──
      const frei = uebernahmeZonen(engine, pi, geben);
      let zone = frei[0];
      if (frei.length > 1) {
        const z = await ctx.promptZonePick(frei, {
          title: CARD_NAME,
          description: `Place ${geben.name} into one of your free Support Zones.`,
          showCardLeft: geben.name,          // Creature links, Enemy of my Enemy rechts
          previewCardName: CARD_NAME,
          cancellable: false,
          heroShortcut: false,
        });
        zone = gewaehlteZone(frei, z, pi) || frei[0];
      }
      const vorher = geben.controller ?? geben.owner;
      const nameGeben = geben.name;
      let uebernommen = false;
      if (zone && geben.zone === 'support' && (geben.controller ?? geben.owner) === vorher) {
        const res = await uebernahmeAblegen(engine, pi, geben, zone, { sourceName: CARD_NAME, sourceOwner: pi });
        uebernommen = !!res?.success;
      }

      // ── 4. Die andere wird ins Deck ihres ursprünglichen Besitzers gemischt ──
      const nameAndere = behalten.name;
      let gemischt = false;
      // Cool Rescuer Monia & Co.: „zurück ins Deck" ist ein Effekt auf die Kreatur (Schutzfenster; negiert → sie bleibt liegen).
      const erlaubt = behalten.zone === 'support'
        && !engine.kreaturUnberuehrtVon(behalten, pi, CARD_NAME)
        && !(await engine._checkCdMovementHandReactions(behalten, { name: CARD_NAME, owner: pi }, 'move'))   // Cosmic Malfunction
        && await engine.kreaturBetroffen(behalten, 'move', { name: CARD_NAME, owner: pi }, { sourceOwner: pi, detail: 'shuffle' });
      if (erlaubt && behalten.zone === 'support') {
        const besitzer = engine.kartenBesitzerVon(behalten);
        if (await engine.sonderwegHeimgeholt(behalten, { toZone: 'deck', source: { name: CARD_NAME, owner: pi }, sourceOwner: pi })) {
          // Homecoming: zurück auf die Hand statt ins Deck (nichts gemischt)
        } else if (engine.isTokenCard(behalten)) {
          await engine.actionMoveCard(behalten, 'deleted', -1, -1, { source: CARD_NAME, _skipReactionCheck: true });
          gemischt = true;
        } else if (gs.players[besitzer] && !engine.shuffleBackIntoOwnDeckBlocked(besitzer)) {
          const seite = engine.physicalSide(behalten);
          engine._broadcastEvent('play_pile_transfer', {
            owner: seite, cardName: behalten.name, from: 'support', to: 'deck',
            fromHeroIdx: behalten.heroIdx, fromSlotIdx: behalten.zoneSlot,
            ...(seite !== besitzer ? { fromOwner: seite, toOwner: besitzer } : {}),
          });
          await engine._delay(FLUG_MS);                    // die Karte fliegt ins Deck, erst DANN wird gemischt
          await engine.runHooks('onCardLeaveZone', {
            card: behalten, leavingCard: behalten, fromZone: 'support',
            fromHeroIdx: behalten.heroIdx, fromZoneSlot: behalten.zoneSlot, fromOwner: seite,
            toZone: 'deck', sourceOwner: pi,
          });
          const zoneArr = gs.players[seite]?.supportZones?.[behalten.heroIdx];
          if (zoneArr?.[behalten.zoneSlot]) engine.zoneEntnehmen(seite, behalten.heroIdx, behalten.zoneSlot, behalten.name);
          // Ankhota: „Delete all Creatures that are moved from the board to anywhere else" — dieser Sonderweg umgeht den zentralen Move: gelöscht statt gemischt (kein Deck, kein „shuffled back").
          if (!engine.ankhotaLoeschtSonderweg(behalten, besitzer, { source: CARD_NAME })) {
            engine.insDeckZurueck(besitzer, behalten.name, { mischen: true });   // `deck_shuffle`: Rütteln + Klang auf dem Stapel des Besitzers
            engine.sync();
            await engine._delay(MISCH_MS);
            await engine.noteShuffledBack(besitzer, 1, CARD_NAME);
          }
          engine._untrackCard(behalten.id);
          gemischt = true;
        }
      }

      engine.log('enemy_of_my_enemy', {
        player: ps.username, taken: uebernommen ? nameGeben : null, shuffled: gemischt ? nameAndere : null,
      });
      engine.sync();
    },
  },
};
