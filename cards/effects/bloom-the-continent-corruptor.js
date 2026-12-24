// ═══════════════════════════════════════════
//  CARD EFFECT: "\"Bloom\", the Continent Corruptor"
//  Ascended Hero — 500 HP / 80 ATK
//
//  „You must immediately play this Hero from your hand on top of a
//   \"Bloom, the Maniacal Botanist\" you control when it is defeated by
//   the Poison of a \"Paraseed\". This condition cannot be negated or
//   substituted. Ascending this Hero does not end your turn. When this
//   Hero Ascends, its current and max HP become 500. Damage this Hero
//   would take from Poison is applied as healing instead. Before a
//   Hero with a \"Paraseed\" in its Support Zones takes Poison damage,
//   increase that Poison's damage by 100.\"
//
//  Bauform
//  ───────
//  • `ascendsFromDefeat: true` (v718, neuer Engine-Vertrag): der
//    Aufstieg traegt einen GEFALLENEN Helden. `performAscension`
//    weist sonst jeden Helden mit hp <= 0 ab — hier ist der Tod aber
//    genau die gedruckte Bedingung. Die HP setzt der Bonus unten.
//  • „You MUST\" — der Aufstieg wird nicht angeboten, sondern
//    ausgefuehrt: `onHeroKO` feuert aus der HAND (`activeIn` enthaelt
//    'hand') und ruft `performAscension` selbst auf. Kein Prompt,
//    keine Abfrage, keine CPU-Entscheidung.
//  • „cannot be negated or substituted\": der Aufstieg laeuft ueber
//    `skipCondition` NICHT — er erfuellt seine eigene Bedingung
//    regulaer (`ascensionCondition` liest denselben Stempel, den der
//    KO-Hook setzt), und `isAscensionConditionUnskippable` bleibt
//    damit unberuehrt.
//  • Die Umkehr des Gifts sitzt in `beforeDamage`: Betrag auf 0
//    setzen und stattdessen heilen. Die +60-Aura ist dieselbe
//    Bauform wie bei der Grundform, nur mit festem Betrag.
// ═══════════════════════════════════════════

const {
  BLOOM, countParaseedsOnHero, paraseedsOnHero, paraseedWirkt,
  aufstiegsStempel: stempelKey,   // Stempel, den der KO-Hook setzt und die Bedingung liest
} = require('./_paraseed-shared');
const { istHeldenTraeger } = require('./_gained-effects-shared');

const CARD_NAME = '"Bloom", the Continent Corruptor';
const AURA_BONUS = 100;   // v718 Balance (Al 4.9.): war 60
const ASCEND_HP = 500;

module.exports = {
  // 'hand': der erzwungene Aufstieg feuert, waehrend die Karte noch
  // auf der Hand liegt. 'hero': die beiden Auren wirken vom Brett.
  activeIn: ['hand', 'hero'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // Neuer Engine-Vertrag (v718): Aufstieg aus dem Tod heraus.
  ascendsFromDefeat: true,

  // „Ascending this Hero does not end your turn.\"
  blockEndPhaseOnAscend: true,

  cpuMeta: { dealsDamage: true, isHealing: true },

  /**
   * Gedruckte Aufstiegsbedingung. Sie ist erfuellt, wenn genau die
   * Situation vorliegt, die der KO-Hook gestempelt hat: die Grundform
   * ist am Gift einer Paraseed gefallen.
   */
  // Als Vorgabe 29.9.: `heroOwner` = Brettseite eines geliehenen Bloom;
  // der Stempel haengt an der Spalte des Helden.
  ascensionCondition(gs, pi, heroIdx, engine, heroOwner) {
    const hs = heroOwner ?? pi;
    const hero = gs.players[hs]?.heroes?.[heroIdx];
    if (!hero?.name || hero.name !== BLOOM) return false;
    return gs._bloomAscendReady?.[stempelKey(hs, heroIdx)] === gs.turn;
  },

  /** „its current and max HP become 500\" */
  async onAscensionBonus(engine, pi, heroIdx, heroOwner) {
    const hero = engine.gs.players[heroOwner ?? pi]?.heroes?.[heroIdx];   // Als Vorgabe 29.9.: Brettseite
    if (!hero) return;
    // Als Ruling 28.9.: der Aufstieg aus dem Tod heraus ZAEHLT als
    // Wiederbelebung (Styx, the Opened Gate). Die Todesmarken stehen
    // hier noch — `performAscension` hat die HP schon auf >= 1 gehoben.
    const ausDemTod = !!hero._koProcessed || hero.diedOnTurn != null;
    hero.maxHp = ASCEND_HP;   // engine-direkt-ok: eigene Aufstiegsform („its current and max HP become 500"), Formwechsel des Helden selbst
    hero.hp = ASCEND_HP;   // engine-direkt-ok: wie oben
    if (ausDemTod) engine.zaehleHeldenWiederbelebung(hero, CARD_NAME);
    delete hero.maxHpCapped;
    delete hero.diedOnTurn;
    delete hero._koProcessed;
    if (ausDemTod) await engine.amzFensterAufHeldAnwenden(heroOwner ?? pi, heroIdx);   // W18b: Anti Magic Zone
    engine.sync();
  },

  hooks: {
    // ── DER ZWANG ────────────────────────────────────────────────
    onHeroKO: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      // Nur aus der Hand — die Brettform hat hier nichts zu tun.
      if (ctx.cardZone !== 'hand' && ctx.cardZone !== 'creationZone') return;   // Hand oder Crestinas Vorrat
      const pi = ctx.cardOwner;

      const gefallen = ctx.hero;
      if (!gefallen?.name || gefallen.name !== BLOOM) return;
      if (gefallen.hp > 0) return;                   // schon gerettet

      // Der Held muss MIR gehoeren („a Bloom you control\").
      let owner = -1, heroIdx = -1;
      for (let p = 0; p < (gs.players || []).length && heroIdx < 0; p++) {
        const hi = (gs.players[p]?.heroes || []).indexOf(gefallen);
        if (hi >= 0) { owner = p; heroIdx = hi; }
      }
      if (heroIdx < 0) return;
      // Als Vorgabe 29.9.: ein GELIEHENER Bloom (steht in der Spalte des
      // Gegners, ich kontrolliere ihn) steigt ebenfalls auf — Karte aus
      // meiner Hand, Held auf seiner Brettseite (`opts.heroOwner`).
      if (engine.heroSideOf(owner, gefallen) !== pi) return;

      // „defeated by the Poison of a 'Paraseed'\" — Giftschaden UND
      // eine Paraseed in seinen Zonen.
      if (ctx.type !== 'poison') return;
      if (!paraseedsOnHero(engine, owner, heroIdx).some(i => paraseedWirkt(engine, i))) return;   // eine negierte Paraseed vergiftet nicht: fremdes Gift zählt nicht

      const q = gs.players[pi] ? engine._rxQuelleFuer(gs.players[pi], CARD_NAME) : null;   // Hand oder Crestinas Vorrat
      if (!q) return;
      const handIdx = q.idx;

      // Stempel setzen, damit `ascensionCondition` traegt, und sofort
      // aufsteigen. Kein Prompt: der Text sagt „must\".
      if (!gs._bloomAscendReady) gs._bloomAscendReady = {};
      gs._bloomAscendReady[stempelKey(owner, heroIdx)] = gs.turn;
      try {
        await engine.showTriggeredEffect(CARD_NAME);
        await engine.performAscension(pi, heroIdx, CARD_NAME, handIdx,
          { ...(owner !== pi ? { heroOwner: owner } : {}), ...(q.ausVorrat ? { fromCreation: true } : {}) });
      } finally {
        delete gs._bloomAscendReady[stempelKey(owner, heroIdx)];
      }
    },

    // ── Gift heilt mich, und verstaerkt es bei Paraseed-Traegern ──
    beforeDamage: async (ctx) => {
      if (ctx.type !== 'poison') return;
      const engine = ctx._engine;
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;
      if (!istHeldenTraeger(ctx.card)) return;       // nur vom Brett (auch als gewonnener Effekt)

      const selbst = engine.gs.players[ctx.cardHeroOwner]?.heroes?.[ctx.cardHeroIdx];
      // Tot wirkt nicht — AUSSER der Tod ist im laufenden Flaechenschlag
      // nur vorgemerkt: dann gilt die Aura (b) bis zum Ende des Schlags
      // weiter (Todes-Aufschub 28.9.).
      if (!selbst?.name || (selbst.hp <= 0 && !engine.heldTodAufgeschoben(selbst))) return;

      // (a) Trifft es mich selbst? Dann wird geheilt statt geschadet.
      // Nie bei 0 HP: Heilung wuerde einen gefallenen Helden zurueckholen.
      // Welle 11 (Q56, Al): die Heilung enthaelt den VOLLEN Wert inklusive aller Paraseed-
      // Auren (Maniacal +50 je Paraseed, Continent +100 — auch meine eigene). Deshalb
      // wird hier nicht mehr storniert, sondern markiert; die Engine heilt nach allen
      // beforeDamage-Hooks mit dem Endbetrag (Heldenreihenfolge ohne Einfluss).
      if (ziel === selbst) {
        if (selbst.hp <= 0) return;
        if (countParaseedsOnHero(engine, ctx.cardHeroOwner, ctx.cardHeroIdx) > 0) ctx.modifyAmount(AURA_BONUS);
        ctx.setFlag('_poisonHealsInstead', ctx.card);
        return;
      }

      // (b) Sonst die Aura: +60 fuer jeden Paraseed-Traeger.
      let owner = -1, heroIdx = -1;
      for (let pi = 0; pi < (engine.gs.players || []).length && heroIdx < 0; pi++) {
        const hi = (engine.gs.players[pi]?.heroes || []).indexOf(ziel);
        if (hi >= 0) { owner = pi; heroIdx = hi; }
      }
      if (heroIdx < 0) return;
      if (countParaseedsOnHero(engine, owner, heroIdx) <= 0) return;

      ctx.modifyAmount(AURA_BONUS);
    },
  },
};
