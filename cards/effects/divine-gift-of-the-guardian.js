// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of the Guardian"
//  Spell (Reaction, Summoning Magic Lv1 laut Kartendaten)
//  ★ W21a (Al, 20.10.2026): braucht einen Wirker-Helden mit dieser Schule/Stufe (eigener oder uebernommener).
//  Once per game (Divine Gift key).
//
//  Triggers from hand when 1+ of the player's
//  Creatures would take any damage. Negates
//  that damage and grants ALL the player's
//  Creatures complete damage immunity until
//  the start of the player's next turn
//  (after status damage processing).
//
//  Only blocks damage — other effects (stun,
//  poison, etc.) still apply normally.
//
//  Visual: red shield bubble on protected
//  creatures (like Nao's overheal barrier).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'guardian_shield' }, impactMs: 260,
  },

  // CPU: confirm this reaction's "protect?" prompt — the default brain
  // declines cancellable confirms outside a card-cast (damage trigger), and
  // its confirmLabel lacks the reaction-branch marker, so without this it
  // never fires. Negating damage + granting immunity is pure upside. (Title
  // must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['hand'],
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  hooks: {
    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const entries = ctx.entries;
      if (!entries || entries.length === 0) return;

      // Check if any entries target this player's creatures with negatable damage
      const myEntries = entries.filter(e =>
        !e.cancelled && e.amount > 0 && (e.inst.controller ?? e.inst.owner) === pi   // „would take damage": 0 ist keiner
      );
      if (myEntries.length === 0) return;

      // Gegen nur unnegierbaren Schaden (Rockfall, Acid Vial …) bleibt der Treffer, der Schutz bis zum naechsten Zug gilt trotzdem: angeboten wird die Karte auch dann.
      // Creatures, die von dieser Karte unbeeinflusst sind (Blackport Soldier #55, Black-Thorn Dragon), schützt sie nicht; gibt es nur solche, wird sie nicht angeboten.
      const spuert = (inst) => !engine.guardianUnberuehrt(inst);
      if (!engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && hasCardType(engine.getEffectiveCardData(c) || {}, 'Creature') && spuert(c))) return;
      const negatableEntries = myEntries.filter(e => e.canBeNegated !== false && !e.cannotBeNegated && spuert(e.inst));
      const nurSchutz = negatableEntries.length === 0;

      // Once per game check
      if (ps._oncePerGameUsed?.has('divineGift')) return;

      // ★ W21a (Al, 20.10.2026: „ja"): Wirker-Held mit Summoning Magic 1 (laut Kartendaten; eigener oder uebernommener) noetig.
      if (!engine.hookReaktionWirkerVorhanden(pi, 'Divine Gift of the Guardian')) return;

      // Prompt the player to play this card
      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Divine Gift of the Guardian',
        ...(nurSchutz ? { _nutzlos: true } : {}),   // die CPU spart sie auf
        message: `${myEntries.length} of your Creatures would take damage! ${nurSchutz ? `${engine._nutzlosHinweis({ cannotBeNegated: true })} Still grant` : 'Negate it and grant'} all your Creatures damage immunity?`,
        confirmLabel: '🛡️ Protect!',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: false,   // OB er die Handkarte spielt, entscheidet nur ihr Besitzer (Entscheidung 171)
      });

      if (!confirmed || confirmed.cancelled) return;

      // ★ W21a: Wirker waehlen (2+ Wirker: Picker; Abbruch = nichts passiert), vor Stempel und Entnahme.
      const wirkerPlan = await engine.hookReaktionWirkerWaehlen(pi, 'Divine Gift of the Guardian');
      if (!wirkerPlan) return;
      if (ps._oncePerGameUsed?.has('divineGift')) return;

      // Mark once per game
      if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
      ps._oncePerGameUsed.add('divineGift');

      // Remove from hand and discard
      const q = engine._rxQuelleFuer(ps, 'Divine Gift of the Guardian');   // Hand oder Crestinas Vorrat
      const handIdx = q ? q.idx : -1;
      if (q) {
        // Einsatz-Beleg für den Trainings-Recorder: gezählt wird über `afterSpellResolved`, das der Abschluss (`_rxAufgeloest` unten) feuert.
        const stapel = engine.rxStapel(q, 'Divine Gift of the Guardian', wirkerPlan.casterSeite ?? pi, wirkerPlan.casterIdx);   // Atta: gelöscht statt Ablage
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, cardName: 'Divine Gift of the Guardian',
          from: q.ausVorrat ? 'creation' : 'hand', to: stapel, asPlay: true,
          fromHandIdx: handIdx,
        });
        engine.rxNimm(ps, q);
        // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
        // Startplatz der abfliegenden Karte nur, solange die Hand noch so
        // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
        // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
        engine.sync();
        engine.notePlayedFromHand(pi);
        engine.legeInStapel(engine._rxAblagePs(ps, 'Divine Gift of the Guardian', q), stapel, 'Divine Gift of the Guardian');   // W3/W5a: Stapel des permanenten Besitzers
      }
      await engine._rxPayWisdom(ps, wirkerPlan);   // W21a: Wisdom-Abwurf des Wirkers (Karte ist schon aus der Hand)

      // Untrack hand instance
      const handInst = (q && q.ausVorrat) ? null : engine.entnommeneHandinstanz(pi, 'Divine Gift of the Guardian');
      if (handInst) engine._untrackCard(handInst.id);

      // Reveal card to opponent
      const oi = engine.opponentOf(pi);
      engine._broadcastEvent('card_reveal', { cardName: 'Divine Gift of the Guardian', playerIdx: pi });
      engine.log('card_played', { player: ps.username, card: 'Divine Gift of the Guardian', cardType: 'Spell' });

      // Aus der Hand gespielte Reaction: der Gegner darf antworten (Unguarded Gate, Cute Camera, Silence …). Negiert → Karte und Wisdom-Abwurf bleiben bezahlt, kein Schutz.
      const _quelle = negatableEntries[0] || myEntries[0];
      if (await engine._reaktionGespielt(pi, 'Divine Gift of the Guardian', 'Spell', {
        casterIdx: wirkerPlan.casterIdx, casterSeite: wirkerPlan.casterSeite, sourceOwner: _quelle.sourceOwner ?? engine._rxQuellBesitzer(_quelle.source), quelle: _quelle.source,
      })) { engine.sync(); return; }

      // Cancel all negatable damage entries targeting this player's creatures
      // True damage (canBeNegated: false) pierces guardian protection
      for (const e of myEntries) {
        if (e.canBeNegated !== false && !e.cannotBeNegated && !e.cannotBeReduced && spuert(e.inst)) { if (typeof e.setAmount === 'function') e.setAmount(0); else e.amount = 0; }   // „Negate any damage": Zusatzwirkungen (Freeze …) bleiben
      }

      // Apply guardian immunity to ALL player's creatures
      // ★ W25b (N2-05, Al: „alle, die zum Zeitpunkt eines möglichen Effekts gerade kontrolliert werden"): der Schutz ist eine
      // ZEITRAUM-Marke am Spieler (`ps._guardianShield`, bis zum Beginn seines naechsten Zuges) und gilt laufend fuer jede Kreatur,
      // die er gerade kontrolliert — auch spaeter beschworene/erbeutete, nicht mehr gestohlene. Die Marken an den Kreaturen
      // (`_guardianImmune`, `buffs.guardian`) sind nur der Anzeige-Spiegel (Engine `_syncGuardianImmunity`).
      engine._guardianSchutzSetzen(pi);
      const cardDB = engine._getCardDB();

      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if ((inst.controller ?? inst.owner) !== pi) continue;
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];   // wirksame Daten: Tokens/Artifact Creatures auf dem Brett (Als Sweep 9.10.)
        if (!cd || !hasCardType(cd, 'Creature') || !spuert(inst)) continue;

        engine._syncGuardianImmunity(inst, pi);   // Anzeige-Spiegel (Zaehler + Buff-Eintrag)

        // Red shield animation on each creature
        engine._broadcastEvent('play_zone_animation', {
          type: 'guardian_shield',
          owner: inst.owner,
          heroIdx: inst.heroIdx,
          zoneSlot: inst.zoneSlot,
        });
      }

      engine.log('divine_gift_guardian', {
        player: ps.username,
        creaturesProtected: engine.cardInstances.filter(c =>
          c.zone === 'support' && (c.controller ?? c.owner) === pi && c.counters._guardianImmune
        ).length,
      });
      engine.sync();
      // Abschluss wie jede andere Reaction (Hat of Madness, The Stormblade … — Spielgestalter 23.12.2026: bei ALLEN Reactions)
      await engine._rxAufgeloest(ps, 'Divine Gift of the Guardian', wirkerPlan.casterIdx, { heroOwner: wirkerPlan.casterSeite });
    },
  },
};
