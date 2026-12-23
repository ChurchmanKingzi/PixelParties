// ═══════════════════════════════════════════
//  CARD EFFECT: "Gabby, the Pirate Zombie"
//  Hero · 400 HP · 80 ATK · PP MSAZ
//  Starting Abilities: Cannibalism, Necromancy
//
//  „This cannot be one of your starting Heroes. You may play this card
//   in your main deck if \"Gabby, the Boarding Broad\" is one of your
//   starting Heroes. When \"Gabby, the Boarding Broad\" you control
//   would be defeated, you may immediately play this Hero from your hand
//   on top of it to fully heal its HP instead. If you do, delete all
//   cards in its Ability Zones and attach 1 Cannibalism and 1 Necromancy
//   from outside the game to it as additional attachments."
//
//  ── DECKBAU ───────────────────────────────────────────────────────
//  • „cannot be one of your starting Heroes": zentral über den Kartentext
//    (`isNonStartingHero`, Client + Server).
//  • „You may play this card in your main deck if … is one of your
//    starting Heroes": ebenfalls am Kartentext (`mainDeckHeroRequirement`
//    in public/app-shared.jsx — `canAddCard` und `isDeckLegal`).
//
//  ── DER ERSATZ ────────────────────────────────────────────────────
//  Bauform wie „Chuck, the Storyteller" (Aufstieg aus der Hand auf einen
//  fallenden Helden), aber als NORMALER Hero:
//  • `onHeroKO` feuert aus der HAND (und aus Crestinas Vorrat,
//    `reactFromCreation`), sobald eine Boarding Broad, die der Besitzer
//    dieser Karte kontrolliert, auf 0 HP fällt — gleich auf welchem Weg
//    (Schaden, Insta-Kill, Opfer: Opfern gilt als „defeat", Spielgestalter
//    16.11.2026). Der Spieler wird gefragt („you may"), die CPU sagt ja.
//  • Der Wechsel läuft über `performAscension` mit `plainHeroForm` (wie
//    Tri Ad): die Karte wird als FORM gelegt, zählt NICHT als Aufstieg
//    (kein Bonus, keine Aufstiegs-Trigger, kein Zugende, keine Kette).
//    Das Flag geht als Option am Aufruf mit, NICHT am Skript — sonst böte
//    der Client die Karte als ziehbare Form an (`plainHeroForms`).
//    `ascendsFromDefeat` lässt den Wechsel den gefallenen Helden tragen;
//    die Prüfung `ascensionCondition` lässt ihn nur aus dem KO-Hook zu.
//  • „instead": die Niederlage wird ERSETZT, nicht rückgängig gemacht —
//    keine Wiederbelebung, keine Todes-Folgen (die Engine wickelt den
//    Tod nicht ab, weil die HP nach dem Hook wieder über 0 stehen).
//  • Reihenfolge wie im Text: Form legen → voll heilen (als Heilung, damit
//    Heil-Zuhörer und Overheal Shock sie sehen) → alle Karten der Ability
//    Zones löschen (mit Flug in den Gelöscht-Stapel ihres Besitzers) →
//    1 Cannibalism und 1 Necromancy von außerhalb des Spiels anlegen
//    (zusätzliche Anlagen: kein Anlege-Kontingent, Zielort über
//    `abilityZielOrt`; sperrt Resistance & Co., fällt die Anlage aus).
//  • Grenze wie Guardian Angel: ein UNAUFHALTSAMES Besiegen macht die
//    Engine nach dem Hook trotzdem wahr — dann fällt auch die Zombie-Form.
// ═══════════════════════════════════════════

const CARD_NAME = 'Gabby, the Pirate Zombie';
const BASIS = 'Gabby, the Boarding Broad';
const ANLAGEN = ['Cannibalism', 'Necromancy'];

/** Stempel, den der KO-Hook setzt und die Bedingung liest. */
function stempelKey(hs, heroIdx) { return `gabbyZombie:${hs}-${heroIdx}`; }

/** Alle Karten der Ability Zones des Helden löschen (oberste Kopie zuerst). */
async function abilityZonenLoeschen(engine, hs, heroIdx, pi) {
  const gs = engine.gs;
  const zonen = gs.players[hs]?.abilityZones?.[heroIdx] || [];
  let geloescht = 0;
  for (let slot = 0; slot < zonen.length; slot++) {
    // Schutz gegen Endlosschleifen (eine Karte, die liegen bleibt).
    for (let schutz = 0; schutz < 12; schutz++) {
      const stapel = zonen[slot] || [];
      if (stapel.length === 0) break;
      const oben = stapel[stapel.length - 1];
      const inst = engine.cardInstances.find(c => c.zone === 'ability' && engine.physicalSide(c) === hs
        && c.heroIdx === heroIdx && c.zoneSlot === slot && c.name === oben);
      if (!inst) {
        // Ohne Instanz (sollte nicht vorkommen): Namensweg.
        engine.zoneEntnehmen(hs, heroIdx, slot, oben, { art: 'ability', letzte: true });
        engine.legeInStapel(hs, 'deleted', oben);
        geloescht++;
        continue;
      }
      const besitzer = inst.originalOwner ?? inst.owner;
      engine._broadcastEvent('play_pile_transfer', {
        owner: hs, cardName: oben,
        from: 'ability', to: 'deleted',
        fromHeroIdx: heroIdx, fromSlotIdx: slot,
        ...(besitzer !== hs ? { fromOwner: hs, toOwner: besitzer } : {}),
      });
      await engine.actionMoveCard(inst, 'deleted', -1, -1, {
        ignoreGateShield: true, _ignoreCharmSchutz: true,
        source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi,
      });
      if (inst.zone !== 'deleted') break;           // abgeprallt (unbeweglich o. ä.)
      geloescht++;
      engine.sync();
      await engine._delay(220);
    }
  }
  return geloescht;
}

/** 1 Kopie einer Ability von außerhalb des Spiels als zusätzliche Anlage. */
async function vonAussenAnlegen(engine, hs, heroIdx, pi, name) {
  if (!engine.canAttachAbilityToHero(pi, name, heroIdx, {
    allowRestricted: true, byEffect: true, ...(hs !== pi ? { heroOwner: hs } : {}),
  })) return false;
  const ort = await engine.abilityOrtWaehlen(pi, hs, heroIdx, name);
  if (!ort) return false;
  const inst = engine.abilityOrtBelegen(hs, heroIdx, name, ort);
  engine.sync();
  await engine.abilityOrtHooks(inst, ort, { _skipReactionCheck: true });
  engine._broadcastEvent('ability_activated', {
    owner: hs, heroIdx, zoneIdx: ort.slot, zoneKind: ort.art, abilityName: name,
  });
  engine.log('ability_attached', {
    player: engine.gs.players[pi]?.username, card: name, hero: CARD_NAME,
    ...(ort.art === 'support' ? { zone: 'support' } : {}),
  });
  engine.sync();
  await engine._delay(450);
  return true;
}

module.exports = {
  // Der Ersatz feuert, während die Karte noch auf der Hand liegt.
  activeIn: ['hand'],
  todErsatz: true,   // „would be defeated … instead": vor allen anderen Zuhörern — die Niederlage findet nicht statt
  reactFromCreation: true,   // Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // Der Wechsel trägt den gefallenen Helden (`performAscension`, v718).
  ascendsFromDefeat: true,
  // Weder Divine Awakening noch Throne Robber dürfen die Bindung umgehen.
  ascensionConditionUnskippable: true,

  cpuMeta: { dealsDamage: false },

  /** Nur der KO-Hook öffnet den Wechsel — und nur auf eine Boarding Broad. */
  ascensionCondition(gs, pi, heroIdx, engine, heroOwner) {
    const hs = heroOwner ?? pi;
    const hero = gs.players[hs]?.heroes?.[heroIdx];
    if (!hero?.name || hero.name !== BASIS) return false;
    return gs._gabbyZombieReady?.[stempelKey(hs, heroIdx)] === gs.turn;
  },

  hooks: {
    onHeroKO: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (!ctx._nurErsatz) return;   // nur im Ersatz-Durchgang (`_todErsatz`), nie als gewöhnlicher Todes-Zuhörer
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat
      const pi = ctx.cardOwner;
      const gefallen = ctx.hero;
      if (!gefallen?.name || gefallen.name !== BASIS) return;
      if (gefallen.hp > 0) return;                    // schon gerettet (Guardian Angel, zweite Kopie …)
      // Wird die Gabby im Zuge des Opfers sofort GELÖSCHT (Declare the Winner), gibt es nichts zu verwandeln: kein Angebot.
      if (ctx.wirdGeloescht) return;

      // „\"Gabby, the Boarding Broad\" you control" — nach Kontrolle.
      let hs = -1, heroIdx = -1;
      for (let p = 0; p < (gs.players || []).length && heroIdx < 0; p++) {
        const hi = (gs.players[p]?.heroes || []).indexOf(gefallen);
        if (hi >= 0) { hs = p; heroIdx = hi; }
      }
      if (heroIdx < 0) return;
      if (engine.heroSideOf(hs, gefallen) !== pi) return;

      const ps = gs.players[pi];
      if (!ps || !engine._rxQuelleFuer(ps, CARD_NAME)) return;
      if (engine._handPlayLockedFor && engine._handPlayLockedFor(ps, CARD_NAME)) return;   // Hand-Spielsperre

      // Einmal je Tod (eine zweite Kopie fragt nicht noch einmal).
      if (gefallen._zombieGefragt === engine.koStand(gefallen)) return;
      gefallen._zombieGefragt = engine.koStand(gefallen);
      const antwort = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
        message: `${BASIS} would be defeated! Play ${CARD_NAME} from your hand on top of her to fully heal her instead?`,
        confirmLabel: '🏴‍☠️ Rise again!', cancelLabel: 'No',
        cancellable: true, _cpuAutoConfirm: true,
      });
      if (!antwort || antwort.cancelled || antwort.confirmed === false) return;
      if (gefallen.hp > 0 || gefallen.name !== BASIS) return;   // während der Frage gerettet
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;

      if (!gs._gabbyZombieReady) gs._gabbyZombieReady = {};
      gs._gabbyZombieReady[stempelKey(hs, heroIdx)] = gs.turn;
      let res = null;
      try {
        await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
        // Index frisch: die Frage kann die Hand verändert haben.
        const q = engine._rxQuelleFuer(ps, CARD_NAME);
        if (!q) return;
        res = await engine.performAscension(pi, heroIdx, CARD_NAME, q.idx, {
          plainHeroForm: true, notAnAscension: true,
          ...(hs !== pi ? { heroOwner: hs } : {}),
          ...(q.ausVorrat ? { fromCreation: true } : {}),
        });
      } finally {
        delete gs._gabbyZombieReady[stempelKey(hs, heroIdx)];
      }
      if (!res?.success) return;

      const hero = gs.players[hs]?.heroes?.[heroIdx];
      if (!hero) return;
      // „instead": die Niederlage findet nicht statt — die Todesmarken fallen.
      delete hero._koProcessed;
      delete hero.diedOnTurn;

      // ① „fully heal its HP" — als Heilung (Heil-Zuhörer, Overheal Shock).
      const fehlt = (hero.maxHp || 0) - (hero.hp || 0);
      if (fehlt > 0) {
        await engine.actionHealHero({ name: CARD_NAME, owner: pi, heroIdx }, hero, fehlt);
      }
      engine.sync();

      // ② „delete all cards in its Ability Zones".
      const geloescht = await abilityZonenLoeschen(engine, hs, heroIdx, pi);

      // ③ „attach 1 Cannibalism and 1 Necromancy from outside the game".
      const angelegt = [];
      const blockiert = await engine.abilityAnlegenDurchResistanceBlockiert(pi, hs, heroIdx, CARD_NAME);
      if (!blockiert) {
        for (const name of ANLAGEN) {
          if (await vonAussenAnlegen(engine, hs, heroIdx, pi, name)) angelegt.push(name);
        }
      }

      engine.log('gabby_pirate_zombie', {
        player: ps.username, hp: hero.hp, deleted: geloescht, attached: angelegt,
      });
      engine.sync();
    },
  },

  // Für Tests und Diagnose.
  _BASIS: BASIS,
};
