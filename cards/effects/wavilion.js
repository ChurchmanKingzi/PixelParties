// ═══════════════════════════════════════════
//  CARD EFFECT: „Wavilion"
//  Creature (Summoning Magic Lv 0, 50 HP, PP CROSS, Banned)
//
//  „When the corresponding Hero defeats a target with an Attack,
//   permanently increase its Attack stat by 100 afterwards."
//
//  BAUART
//  ──────
//  • „the corresponding Hero" = der Held, in dessen Support Zone diese
//    Karte liegt (Als Vokabular-Ruling 8.8., gilt kartenuebergreifend).
//    Das ist zugleich der Held, dessen Attack-Wert steigt — „its"
//    bezieht sich auf ihn, nicht auf das besiegte Ziel (das ist ja weg).
//
//  • ★ DAUERHAFT heisst hier WIRKLICH dauerhaft (Als Vorgabe 12.9.):
//    der Zuwachs bleibt, auch wenn Wavilion das Brett verlaesst.
//    Deshalb `engine.actionPermAtk(...)` (W54a; laeuft durch `_applyHeroAtkDelta` und bucht in `hero.permAtkDelta`, ueberlebt Aufstieg/Abstieg) und NICHT `ctx.grantAtk`:
//    letzteres schreibt `counters.atkGranted` auf die Karteninstanz mit
//    und ist der Weg fuer Ausruestung, die ihren Bonus beim Verlassen
//    der Zone per `revokeAtk` wieder einkassiert. `_applyHeroAtkDelta`
//    fasst den Wert direkt an, kennt aber die Curse-Unterdrueckung
//    (Held auf 0 gepinnt → der Zuwachs wandert in den versteckten
//    Sammler und kommt beim Reinigen zurueck) und sendet den
//    `fighting_atk_change`-Ausschlag fuer die Anzeige. Es gibt in der
//    Engine KEINEN automatischen Widerruf — nur Karten, die
//    `revokeAtk` selbst rufen, nehmen etwas zurueck. Wavilion tut das
//    bewusst nie, auch nicht in `onCardLeaveZone`.
//    Vorbild: Nero Zira („permanently increase this Hero's Attack").
//
//  • Ausloeser-Erkennung „besiegt ein Ziel mit einem Angriff" nach dem
//    Muster von Explosivo's Sword (dieselbe Textstelle):
//      – HELD als Ziel  → `onHeroKO` (nur dort steht fest, dass die Niederlage nicht ersetzt wurde: Guardian Angel) mit dem toedlichen Schaden
//        (`heldKoDurchSchaden`), Typ 'attack', Quelle ist der entsprechende Held.
//      – CREATURE als Ziel → `afterCreatureDamageBatch`, je Eintrag
//        dieselben Tore plus `inst.counters.currentHp <= 0`.
//      – ohne Schaden besiegt (Midnight Assault, Off with His Head!, Ultimate Destroyer Punch) → `ctx.heldQuelle` in `onHeroKO`/`onCreatureDeath`.
//    `source.zone === 'support'` schliesst Kreaturen aus, die im selben
//    Slot sitzen und denselben `heroIdx` tragen — der Held soll
//    zuschlagen, nicht sein Gefolge.
//
//  • +100 JE BESIEGTEM ZIEL (Entscheidung 147, Spielgestalter 26.12.2026):
//    ein Flaechenangriff, der drei Ziele umlegt, gibt +300. Zwei
//    Wavilions beim selben Helden geben jeder seine 100 je Ziel. Eine
//    Creature, die zwei Hooks melden (Todes-Hook UND Schadens-Stapel),
//    zaehlt je Wavilion einmal (`gezaehlt`).
//
//  • Der Held bekommt seinen Zuwachs auch dann, wenn er den Angriff
//    selbst nicht ueberlebt hat (Rueckstoss): der Wert ist dauerhaft,
//    besiegte Helden bleiben auf dem Brett und sind wiederbelebbar.
// ═══════════════════════════════════════════

const { heldKoDurchSchaden } = require('./_hooks');
const { Merker } = require('./_gedaechtnis');

const CARD_NAME = 'Wavilion';
const ATK_BONUS = 100;

/**
 * Die Seite, auf der Wavilion physisch liegt — also die Spalte des
 * „corresponding Hero". `physicalSide` beruecksichtigt gestohlene
 * Karten; bei einer uebernommenen Creature ist der entsprechende Held
 * der, unter dem sie jetzt tatsaechlich steht.
 */
function eigeneSeite(engine, ich) {
  return engine.physicalSide(ich);
}

/** Ist diese Schadensquelle der Angriff des entsprechenden Helden? */
function vomEntsprechendenHelden(engine, ich, quelle, typ) {
  if (typ !== 'attack' || !quelle) return false;
  // Eine Creature im selben Slot teilt sich den `heroIdx` mit ihrem
  // Wirt, ist aber eine eigene Quelle — nicht der Held.
  if (quelle.zone === 'support') return false;
  if ((quelle.heroIdx ?? -1) !== ich.heroIdx) return false;
  // `heroOwner` steht auf Quellen, bei denen ein FREMDER Held den
  // Angriff koerperlich ausfuehrt (Charme, Love Shot) — dann zaehlt er,
  // nicht der Spieler, der die Karte gespielt hat.
  const angreiferSeite = quelle.heroOwner ?? quelle.owner ?? quelle.controller;
  return angreiferSeite === eigeneSeite(engine, ich);
}

/**
 * Den Zuwachs geben: +100 je besiegtem Ziel. `creatures` = Instanz-IDs
 * der gefallenen Creatures (jede zaehlt je Wavilion einmal); ohne sie
 * ist es ein besiegter Held.
 */
const gezaehlt = new Merker();   // Wavilion → schon gezaehlte Creatures (nur Merker, kein Spielstand)
async function gibZuwachs(ctx, creatures = null) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const ich = ctx.card;
  let n = 1;
  if (creatures) {
    if (!gezaehlt.has(ich)) gezaehlt.set(ich, new Set());
    const schon = gezaehlt.get(ich), neu = [...new Set(creatures)].filter(id => !schon.has(id));
    neu.forEach(id => schon.add(id));
    n = neu.length;
  }
  if (!n) return;

  const pi = eigeneSeite(engine, ich);
  const hero = gs.players[pi]?.heroes?.[ich.heroIdx];
  if (!hero?.name) return;

  // ★ Grundregel (CARD_API): ein Effekt, der aus einem HOOK heraus
  // feuert, streamt seine Karte an BEIDE Spieler. Es gibt keinen
  // Abbruchpunkt davor — der Effekt ist verpflichtend.
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

  // Eigene Animation (v943, Als Vorgabe): ein buffender Wasserzauber
  // auf dem entsprechenden Helden — Wavilion ist ein Fisch, er schwimmt
  // in der aufsteigenden Saeule mit. Registry-Eintrag `water_blessing`
  // in app-board.jsx, Klang in ZONE_ANIM_SFX. Der Zuwachs faellt erst
  // NACH dem Aufstieg, damit die Zahl zum abgesetzten Segen hochgeht
  // und nicht davor.
  engine._broadcastEvent('play_zone_animation', {
    type: 'water_blessing', owner: pi, heroIdx: ich.heroIdx, zoneSlot: -1,
    duration: 1200,
  });
  await engine._delay(620);

  engine.actionPermAtk(hero, pi, ich.heroIdx, ATK_BONUS * n, CARD_NAME);   // W54a: DAUERHAFT — gebucht in hero.permAtkDelta, ueberlebt Aufstieg/Abstieg
  engine.log('atk_grant', { hero: hero.name, amount: ATK_BONUS * n, source: CARD_NAME });
  engine.sync();
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'water_blessing' }, impactMs: 260,
  },

  activeIn: ['support'],

  cpuMeta: {
    // Wavilion soll LEBEN — er bringt nur etwas, solange er liegt.
    // `cardValueFloor` hebt den gelernten Kartenwert (Trainingspipeline),
    // `cpuInstBonus` den Brettwert der liegenden Instanz. Massstab:
    // ein Support-Slot ist 30 wert, den bekommt die Karte ohnehin —
    // die 25 hier sind der Aufschlag dafuer, dass jeder toedliche
    // Angriff des Wirts dauerhaft +100 Attack bedeutet.
    //
    // ★ MUSS EINE FUNKTION SEIN: die Schleife in `evaluateState` prueft
    // `typeof fn !== 'function'` und ueberspringt alles andere. Eine
    // blosse Zahl ist eine tote Anmeldung.
    cardValueFloor: 70,
    cpuInstBonus(engine, inst, ownerIdx) {
      const hero = engine?.gs?.players?.[ownerIdx]?.heroes?.[inst?.heroIdx];
      if (!hero?.name || hero.hp <= 0) return 0;   // toter Wirt greift nicht an
      return 25;
    },
  },

  hooks: {
    // ── Der entsprechende Held besiegt einen HELDEN ──────────────────
    onHeroKO: async (ctx) => {
      const s = ctx.heldQuelle ? { quelle: ctx.heldQuelle, typ: 'attack' } : heldKoDurchSchaden(ctx, { auchTot: true });
      if (!ctx.card || !s || !vomEntsprechendenHelden(ctx._engine, ctx.card, s.quelle, s.typ)) return;
      await gibZuwachs(ctx);
    },

    /** CREATURE ohne Schaden besiegt („defeat it" einer Attack). */
    onCreatureDeath: async (ctx) => {
      if (!ctx.card || !vomEntsprechendenHelden(ctx._engine, ctx.card, ctx.heldQuelle, 'attack')) return;
      await gibZuwachs(ctx, [ctx.creature?.instId]);
    },

    // ── Der entsprechende Held besiegt eine CREATURE ─────────────────
    afterCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const ich = ctx.card;
      if (!ich || !ctx.entries) return;

      await gibZuwachs(ctx, ctx.entries.filter(e => vomEntsprechendenHelden(engine, ich, e.source, e.type)
        && e.inst && (e.inst.counters?.currentHp ?? 1) <= 0).map(e => e.inst.id));
    },
  },
};
