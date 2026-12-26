// ═══════════════════════════════════════════
//  CARD EFFECT: „Fans in High Positions"
//  Attack (Reaction, Fighting Lv 0, PP THW)
//
//  „This Attack can only be used by a Hero with Charme 3. Use this Attack immediately when
//   the user is defeated. Immediately revive the user and heal its HP completely. You can
//   only play 1 "Fans in High Positions" per game."
//
//  BAUART — Vorbild „Cheat Chair" (Fenster `isHeroDefeatedReaction`, Wiederbelebung mit vollen
//  HP), nur dass hier der GEFALLENE SELBST wirkt:
//
//  • „the user is defeated": der Wirker ist der gefallene Held (`casterIsTarget`). Die Engine
//    erlaubt dem Gefallenen im Besiegt-Fenster, als Wirker zu zählen (`zielTot`, siehe
//    `_checkHeroDefeatedHandReactions`); alle übrigen Wirker-Sperren (Frozen/Stunned, Stufen
//    der Karte, Spell-/Attack-Sperren) gelten weiter.
//  • „Charme 3": Stufe der Schule Charme am Gefallenen (`schoolLevelMitSupport`: Abilities,
//    Performance auf Charme, harte Negierung → Stufe 0).
//  • „1 per game": `oncePerGame` — die Engine stempelt beim Einsetzen, die Bedingung prüft es.
//  • Das Fenster öffnet sich NACH Aufräumen, Extra Life und Surprise-Rettung (der Held WURDE
//    besiegt, Ausrüstung/Anhängsel liegen in den Ablagen) und vor der Spielende-Prüfung: ist
//    es der letzte Held, verhindert die Wiederbelebung die Niederlage.
//  • Animation `fans_revive` (app-fx-74): Der Held bleibt bis zum Knall (1100 ms, `lebenNachMs`) sichtbar tot — Herzmonitor-Nulllinie, Fans, riesiges Herz —, dann kehrt er zurück.
//  • „heal its HP completely": volle Max-HP; ein nicht heilbarer Held (Mirjam) kehrt mit 1 HP
//    zurück (Entscheidung 251), einer ohne max HP bekommt die Karte nicht angeboten (`canReviveHero`).
// ═══════════════════════════════════════════

const { schoolLevelMitSupport } = require('./_cute-shared');

const CARD_NAME = 'Fans in High Positions';
const BENOETIGT_CHARME = 3;

module.exports = {
  // Reaktion: nie proaktiv spielbar.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],
  // KEIN `isReaction` — sonst meldete sie sich im generischen Kettenfenster.
  isHeroDefeatedReaction: true,
  heroDefeatedFuerKontrolleur: true,   // auch ein dauerhaft übernommener Hero ist „the user" (Spielgestalter 23.12.2026)
  belebtHeldWieder: true,   // Quetzahuitl nennt diese Karte in ihrer Anfrage
  casterIsTarget: true,
  oncePerGame: true,

  spellVisual: { impact: { type: 'fans_revive' }, impactMs: 260 },

  // Der Wirker liegt schon am Boden: die Engine lässt einen toten Helden sonst nie eine Attack wirken (`heroMeetsLevelReq`). Stufe der Karte ist 0 (Fighting) —
  // die einzige Voraussetzung ist Charme 3. Gilt nur im Besiegt-Fenster: die Karte ist nie proaktiv spielbar (`neverPlayable`).
  canBypassLevelReq(gs, pi, heroIdx, cardData, engine) {
    return schoolLevelMitSupport(engine, 'Charme', pi, heroIdx) >= BENOETIGT_CHARME;
  },

  heroDefeatedCondition(gs, pi, engine, info) {
    const held = info?.hero;
    if (!held || held.hp > 0) return false;
    if ((info.kontrolleur ?? info.ownerIdx) !== pi) return false;   // nur ein selbst kontrollierter Held (auch ein übernommener auf der Gegenseite)
    if (held._stummBeimTod) return false;   // beim Tod Frozen, Stunned oder negiert: er kann sie nicht einsetzen (Spielgestalter 23.12.2026)
    if (gs.players[pi]?._oncePerGameUsed?.has(CARD_NAME)) return false;
    if (schoolLevelMitSupport(engine, 'Charme', info.ownerIdx, info.heroIdx) < BENOETIGT_CHARME) return false;
    return engine.canReviveHero(held, { heilt: true });
  },

  async heroDefeatedResolve(engine, pi, info) {
    const gs = engine.gs;
    const held = gs.players[info.ownerIdx]?.heroes?.[info.heroIdx];
    if (!held?.name || held !== info.hero || held.hp > 0) return false;

    const ok = await engine.actionReviveHero(info.ownerIdx, info.heroIdx, held.maxHp || 400, {
      source: CARD_NAME, animationType: 'fans_revive', animDuration: 2700, lebenNachMs: 1100, animDelay: 1900, heilt: true, sourceOwner: pi,
    });
    if (!ok || held.hp <= 0) return false;
    engine.log('fans_in_high_positions', { player: gs.players[pi]?.username, hero: held.name, hp: held.hp });
    engine.sync();
    return true;
  },

  // CPU: immer — es rettet den Helden.
  cpuResponse(engine, kind, payload) {
    if (payload?.type === 'confirm' && payload?.title === CARD_NAME) return { confirmed: true };
    return undefined;
  },
};
