// ═══════════════════════════════════════════
//  CARD EFFECT: "Paraseed"
//  Creature (Normal, Lv0, 30 HP, Summoning Magic)
//
//  „When this Creature is defeated by a Hero or Creature, place it
//   into one of the attacking or corresponding Hero's free Support
//   Zones instead of sending it to the discard pile. While this
//   Creature is in a Hero's Support Zone, that Hero is Poisoned.
//   Damage that Hero takes from Poison reduces its current and max
//   HP. That Hero's Poison cannot be healed, but it is removed when
//   this Creature leaves the Hero's Support Zone.\"
//
//  Bauform
//  ───────
//  • Das Einnisten ist ein `_deathClaim` mit `to: 'support'` (v679b):
//    ein „place", dieselbe Creature — kein Ablage-Zwischenstopp, keine
//    Summoning Sickness, sichtbarer Flug von der Sterbezone in die
//    neue Zone. Findet sich keine freie Zone beim Toeter, geht die
//    Paraseed ganz normal auf den Ablagestapel.
//  • `keepOriginalOwner` friert den Eigentuemer ein: der Kadaver
//    kehrt spaeter in die Ablage seines URSPRUENGLICHEN Besitzers
//    zurueck, auch wenn er zwischendurch in der Gegenspalte lag.
//  • Das Gift verwaltet `_paraseed-shared.syncParaseedPoison` — eine
//    Stelle fuer Auflegen (unheilbar) und Abnehmen. Entscheidung 184
//    (Spielgestalter 26.12.2026): jede Paraseed haelt einen EIGENEN
//    Stapel, getrennt vom sonstigen Gift; geht sie, geht nur dieser
//    (auch unter Stinky Stables oder Venom Infusion mit Decay Magic 3).
//  • Der Max-HP-Fraß haengt an `afterDamage` mit `type === 'poison'`:
//    was das Gift dem Wirt abgezogen hat, zieht `decreaseMaxHp` ihm
//    noch einmal von der Obergrenze ab.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const {
  isParaseedCreature, paraseedsOnHero, paraseedWirkt, syncParaseedPoison, syncAllParaseedPoison,
  killerHeroOf, freeSlotsOnHero,
} = require('./_paraseed-shared');

const CARD_NAME = 'Paraseed';

module.exports = {
  activeIn: ['support'],
  // ★ W7a (A08-23, Al): alle laufenden Wirkungen (Gift, Max-HP-Fraß, Einnisten) ruhen bei Frost/Betäubung/Negation. Damit
  // die Karte den Zustandswechsel mitbekommt (Gift abräumen/zurückholen), laufen ihre Hooks immer und fragen selbst.
  bypassStatusFilter: true,

  cpuMeta: {
    // Die Paraseed IST der Schaden — sie stirbt gern, weil sie beim
    // Toeter wieder aufsteht. Ein eigener Verlust ist also billig,
    // ein gegnerisches Exemplar zu erschlagen dagegen teuer.
    deathValueToOwner: 0,
    appliesStatus: true,
  },

  hooks: {
    // ── Einzug: der Wirt wird vergiftet ──────────────────────────
    onCardEnterZone: async (ctx) => {
      const engine = ctx._engine;
      const eintritt = ctx.enteringCard;
      if (!eintritt) return;
      if (eintritt.id !== ctx.card.id) {
        // W7a: eine fremde Karte kann die Paraseed stilllegen (Clown-Aura) — Gift abgleichen
        if (ctx.toZone === 'support' && ctx.card.zone === 'support') await syncAllParaseedPoison(engine);
        return;
      }
      if (ctx.toZone !== 'support') return;
      await syncParaseedPoison(engine, eintritt.owner, eintritt.heroIdx);
    },

    // W7a: Frost/Betäubung/Negation kommen und gehen — das Gift folgt dem Zustand
    onStatusApplied: async (ctx) => { if (ctx.card.zone === 'support') await syncAllParaseedPoison(ctx._engine); },
    onStatusRemoved: async (ctx) => { if (ctx.card.zone === 'support') await syncAllParaseedPoison(ctx._engine); },
    onHeroRevive: async (ctx) => { if (ctx.card.zone === 'support') await syncAllParaseedPoison(ctx._engine); },   // der Wirt lebt wieder: sofort wieder vergiftet

    // ── Abzug: der eigene Giftstapel faellt mit der Paraseed ─────
    onCardLeaveZone: async (ctx) => {
      const engine = ctx._engine;
      if (ctx.fromZone !== 'support') return;
      // Brettweiter Abgleich statt Einzelziel: die Feldnamen des
      // Verlass-Hooks unterscheiden sich je nach Weg (Ablage, Umzug,
      // Tod), und ein Fehlgriff liesse das Gift stehen. Der Hook
      // feuert ausserdem, BEVOR die Karte ausgebucht ist — die
      // abgehende Instanz wird deshalb uebergangen.
      await syncAllParaseedPoison(engine, (ctx.leavingCard || ctx.card).id);
    },

    // ── Giftschaden frisst zusaetzlich die Obergrenze ────────────
    afterDamage: async (ctx) => {
      if (ctx.type !== 'poison') return;
      const engine = ctx._engine;
      if (!paraseedWirkt(engine, ctx.card)) return;          // W7a: stillgelegt -> kein Fraß
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;          // nur Helden
      const wirt = engine.gs.players[ctx.card.owner]?.heroes?.[ctx.card.heroIdx];
      if (!wirt || wirt !== ziel) return;                  // nur der eigene Wirt

      // EINMAL je Tick, nicht einmal je Paraseed: liegen mehrere beim
      // selben Helden, rechnet nur die mit der kleinsten Instanz-ID ab
      // (Bauform aus hunting.js). Sonst zog jede Kopie denselben
      // Betrag noch einmal von der Obergrenze ab.
      const geschwister = paraseedsOnHero(engine, ctx.card.owner, ctx.card.heroIdx)
        .filter(i => paraseedWirkt(engine, i)).map(i => i.id).sort();
      if (geschwister.length > 0 && geschwister[0] !== ctx.card.id) return;

      const abzug = ctx.realDealt ?? ctx.amount ?? 0;
      if (!(abzug > 0)) return;
      // NICHT ueber `decreaseMaxHp`: dessen Klammer hebt die aktuellen
      // HP auf mindestens 1 an und wuerde einen Helden, den genau
      // dieser Gifttick gerade getoetet hat, wiederbeleben.
      const alt = ziel.maxHp || ziel.hp;
      const neu = Math.max(1, alt - abzug);
      ziel.maxHp = neu;   // engine-direkt-ok: Folge des Giftschadens, der schon durch die Engine lief („damage … reduces its current and max HP")
      if (ziel.hp > 0) ziel.hp = Math.min(ziel.hp, neu);   // engine-direkt-ok: wie oben
      engine.sync();
    },

    // ── Experimental Potion: Gift, das die Obergrenze fressen WUERDE, hebt sie ──
    // Der Giftschaden des markierten Wirts wurde zu Heilung (Engine); statt die
    // Max HP um den Betrag zu senken, steigen sie um ihn.
    onPoisonHealedInstead: async (ctx) => {
      const engine = ctx._engine;
      if (!paraseedWirkt(engine, ctx.card)) return;          // W7a: stillgelegt
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;          // nur Helden
      const wirt = engine.gs.players[ctx.card.owner]?.heroes?.[ctx.card.heroIdx];
      if (!wirt || wirt !== ziel) return;                  // nur der eigene Wirt
      // EINMAL je Tick (kleinste Instanz-ID rechnet ab), wie in afterDamage.
      const geschwister = paraseedsOnHero(engine, ctx.card.owner, ctx.card.heroIdx)
        .filter(i => paraseedWirkt(engine, i)).map(i => i.id).sort();
      if (geschwister.length > 0 && geschwister[0] !== ctx.card.id) return;
      const betrag = ctx.amount ?? 0;
      if (!(betrag > 0)) return;
      engine.increaseMaxHp(ziel, betrag, { alsoHealCurrent: false });   // „max HP" allein — die aktuellen HP heilt schon die Giftheilung
      engine.sync();
    },

    // ── Zustands-Abgleich ────────────────────────────────────────
    // „While this Creature is in a Hero's Support Zone, that Hero is
    // Poisoned" ist ein ZUSTAND, kein Ausloeser. Deshalb gleicht die Karte ihren Zustand zusaetzlich zu jedem
    // Zug- und Phasenbeginn ab.
    onTurnStart: async (ctx) => { await syncAllParaseedPoison(ctx._engine); },
    onPhaseStart: async (ctx) => { await syncAllParaseedPoison(ctx._engine); },
    // Direkt nach dem Todes-Batch — das ist der Moment, in dem sich
    // eine erschlagene Paraseed beim Toeter eingenistet hat. Damit
    // liegt das Gift sofort auf, nicht erst zur naechsten Phase.
    afterCreatureDamageBatch: async (ctx) => { await syncAllParaseedPoison(ctx._engine); },

    // ── Tod: einnisten statt ablegen ─────────────────────────────
    onCreatureDeathClaim: async (ctx) => {
      const engine = ctx._engine;
      const tot = ctx.creature;
      if (!tot || tot.instId !== ctx.card.id) return;      // nur ich selbst
      if (!anyName(tot, (n) => isParaseedCreature(n, engine))) return;
      if (!paraseedWirkt(engine, ctx.card)) return;        // W7a: Ersatzeffekt „einnisten" ruht -> Ablage

      if (ctx.istOpfer) return;                            // geopfert = nicht von einem Hero besiegt (Spielgestalter 23.12.2026) → Ablage

      const toeter = killerHeroOf(engine, ctx.source);
      if (!toeter) return;                                  // Artifact/Potion/Status

      const plaetze = freeSlotsOnHero(engine, toeter.owner, toeter.heroIdx, tot.name);   // W63a: auch die Zone einer GLEICHNAMIGEN Paraseed (Alice-Teilung des Toeters), geteilte zuerst
      if (plaetze.length === 0) return;                                 // keine freie Zone → Ablage

      const inst = engine.cardInstances.find(c => c.id === tot.instId);
      if (!inst || engine.kehrtNachTodZurueck(inst)) return;   // Trial of Coolness holt sie in ihre alte Zone zurück
      if (inst._deathClaim) return;                            // schon beansprucht (Hunting, Sas'Za): keine Frage, deren Antwort nichts mehr ändert
      const slot = await engine.platzAmHeldWaehlen(tot.controller ?? tot.owner, toeter.owner, toeter.heroIdx, plaetze, tot.name, CARD_NAME);
      if (inst._deathClaim) return;                            // schon beansprucht (Hunting, Sas'Za): das Stehlen hat Vorrang (Spielgestalter 24.12.2026)

      inst._deathClaim = {
        to: 'support',
        name: tot.name,
        owner: toeter.owner,
        heroIdx: toeter.heroIdx,
        zoneSlot: slot,
        keepOriginalOwner: tot.originalOwner ?? tot.owner,
        by: CARD_NAME,
      };
    },
  },
};
