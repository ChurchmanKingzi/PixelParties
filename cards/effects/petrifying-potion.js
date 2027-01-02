// ═══════════════════════════════════════════
//  CARD EFFECT: „Petrifying Potion"
//  Potion (Normal)
//
//  "Choose any Hero and Stun it for 3 turns. Damage a Hero Stunned by
//   this effect would take becomes 0. You may heal a Hero Stunned by
//   this effect from this Stun at any time during your turn."
//
//  ── VERWANDT MIT „PETRIFIER" ──────────────────────────────────────
//  Die Null am Schaden haengt am Stun, nicht an einem eigenen Status:
//  der gemeinsame Marker `_petrified` sitzt AM Stun-Objekt und faellt
//  mit ihm (v1085). Optik, Schadensnull und CPU-Bewertung lesen ihn.
//  Anders als Petrifier trifft diese Karte NUR Helden, dafuer auf
//  beiden Seiten.
//
//  ── ★ DER EIGENE STUN WIRD GETRENNT GEFUEHRT (Al 17.9.) ───────────
//  „Ist ein Ziel per Potion UND aus anderer Quelle gestunnt, wird NUR
//  der Potion-Stun aufgehoben."
//
//  `addHeroStatus` ERSETZT ein bestehendes Status-Objekt vollstaendig —
//  zwei Stuns nebeneinander kennt die Engine nicht. Deshalb nimmt die
//  Potion den vorgefundenen Stun in Verwahrung:
//    `stunned._ppFremd = { obj: <alter Stun>, seit: <gs.turn> }`
//  Beim Heilen wird er mit der Restdauer wiederhergestellt, die er ohne
//  die Potion noch haette: eine Runde des Besitzers, die seit dem Auflegen
//  TATSAECHLICH zu Ende gespielt wurde (W69a: `engine.echteEigeneZuegeBis`;
//  ein uebersprungener Zug laesst ihn nicht ticken).
//  Kommt spaeter ein FREMDER Stun dazu, ersetzt er unseren — dann ist
//  nichts mehr „by this effect" gestunnt, und die Klick-Option
//  verschwindet mit dem Marker. Genau so soll es sein.
//
//  ── ★ DIE KLICK-OPTION ───────────────────────────────────────────
//  „at any time during your turn" — kein Aktions-Weg, keine Kosten.
//  Der Stun traegt dafuer eine allgemeine Marke:
//    `stunned._klickHeilung = { card, by }`
//  Der Client macht den Helden damit anklickbar (auch auf der
//  Gegenseite), der Server ruft `onStatusClickOption` dieser Karte auf.
//  Der Helden-Effekt-Weg schied aus: der sperrt gestunnte Helden
//  ausdruecklich — hier ist der Stun ja gerade die Voraussetzung.
// ═══════════════════════════════════════════

const CARD_NAME = 'Petrifying Potion';
const { bullen, bullVon, ort } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)
const DAUER = 3;

/** CPU: der stärkste gegnerische Hero, der noch handeln kann. Nicht der letzte und kein schwacher — versteinert nimmt er keinen Schaden, das nähme ihr den Sieg. */
function cpuZiel(engine, pi, ziele) {
  const heroVon = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
  const gegner = ziele.filter(t => t.type === 'hero' && !t.ineligible && !t.wirkungslos && engine.heroSideOf(t.owner, heroVon(t)) !== pi && heroVon(t)?.hp > 0);
  if (new Set(gegner.map(t => t.heroIdx + '|' + t.owner)).size < 2) return null;
  return gegner.filter(t => { const h = heroVon(t), s = h.statuses || {}; return h.hp > 200 && !(s.frozen || s.stunned || s.bound || s.immune); })
    .sort((a, b) => (heroVon(b).atk || 0) - (heroVon(a).atk || 0) || heroVon(b).hp - heroVon(a).hp)[0] || null;
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: trifft nur die Gegnerseite. Der Erste-Runden-Schutz des Gegners sperrt die Karte NICHT mehr (aktivierbar, die Wirkung verpufft) — die Markierung dient nur noch der CPU (`engine.nutzlosErsteRunde`: sie aktiviert sie nicht gegen den Geschuetzten).
  blockedByFirstTurnProtection: true,
  isPotion: true,

  // CPU: drei Züge Lähmung sieht die Sofortbewertung nicht.
  cpuMeta: { activationScoreBonus: (engine, pi) => (cpuZiel(engine, pi, module.exports.getValidTargets(engine.gs, pi, engine)) ? 45 : 0) },
  cpuResponse(engine, kind, data) {
    if ((kind !== 'target' && kind !== 'effectTarget') || data?.config?.title !== CARD_NAME) return undefined;
    const ziel = cpuZiel(engine, data.playerIdx ?? engine._cpuPlayerIdx, data.validTargets || []);
    return ziel ? [ziel.id] : undefined;
  },

  canActivate(gs) {
    for (let pi = 0; pi < gs.players.length; pi++) {
      // Erste-Runden-Schutz: waehlbar, die Versteinerung verpufft (Spielgestalter-Entscheidung 16.11.2026)
      for (const hero of (gs.players[pi]?.heroes || [])) {
        if (hero?.name && hero.hp > 0) return true;
      }
    }
    return false;
  },

  getValidTargets(gs, pi, engine) {
    const targets = [];
    for (let seite = 0; seite < gs.players.length; seite++) {
      targets.push(...engine.getHeroTargets(seite));
    }
    // Warnungsprinzip (Spielgestalter-Entscheidung 17.11.2026): betäubungs-immune Helden bleiben wählbar, die Zielwahl warnt („… is immune to stunning and will not be affected."), die CPU wählt sie nicht.
    targets.push(...bullen(engine));
    engine.markiereStatusWirkungslos?.(targets, 'stunned', pi, CARD_NAME);
    return targets;
  },

  targetingConfig: {
    title: CARD_NAME,
    description: `Stun any Hero for ${DAUER} turns. While Stunned this way, all damage it would take becomes 0 — and you may break the petrification at any time during your turn by clicking the Hero.`,
    confirmLabel: '🗿 Petrify!',
    appliesStatus: 'stunned',
    cancellable: true,
    maxPerType: { hero: 1 }, maxTotal: 1,
  },

  validateSelection(selectedIds) {
    return Array.isArray(selectedIds) && selectedIds.length === 1;
  },

  animationType: 'petrify',

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds?.length) return;
    const ziel = (validTargets || []).find(t => t.id === selectedIds[0]);
    const bull = ziel && bullVon(engine, ziel);
    if (bull) {   // wie bei Petrifier: 3 Züge betäubt, solange nimmt er keinen Schaden
      engine._broadcastEvent('play_zone_animation', { type: 'petrify', ...ort(engine, bull) });
      await engine._delay(420);
      await engine.applyCreatureStatus(bull, 'stunned', { duration: DAUER, renew: true, appliedBy: pi, sourceOwner: pi, source: CARD_NAME, _petrified: true });
      engine.log('petrifying_potion', { player: engine.gs.players[pi]?.username, target: bull.name, dauer: DAUER });
      engine.sync();
      return;
    }
    if (!ziel || ziel.type !== 'hero') return;
    const gs = engine.gs;
    const hero = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
    if (!hero?.name || hero.hp <= 0) return;

    // Fremden Stun in Verwahrung nehmen (siehe Kopf).
    const fremd = hero.statuses?.stunned
      ? { obj: { ...hero.statuses.stunned }, seit: gs.turn }
      : null;

    engine._broadcastEvent('play_zone_animation', {
      type: 'petrify', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1,
    });
    await engine._delay(420);

    await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'stunned', {
      duration: DAUER, renew: true,   // auch schon Stunned Ziele (wie Cardinal Beast Baihu): der längere Timer gilt
      appliedBy: pi,
      source: CARD_NAME,
      _petrified: true,                       // Schadensnull + Steinoptik
      _klickHeilung: { card: CARD_NAME, by: pi },
      _ppFremd: fremd,
    });

    engine.log('petrifying_potion', {
      player: gs.players[pi]?.username, target: hero.name, dauer: DAUER,
    });
    engine.sync();
  },

  /**
   * ★ Klick auf den versteinerten Helden (Server: `status_click_option`).
   * @returns {boolean} ob geheilt wurde
   */
  async onStatusClickOption(engine, pi, heroOwner, heroIdx) {
    const gs = engine.gs;
    const hero = gs.players[heroOwner]?.heroes?.[heroIdx];
    const st = hero?.statuses?.stunned;
    if (!st || st._klickHeilung?.card !== CARD_NAME || st._klickHeilung?.by !== pi) return false;

    const ja = await engine.promptGeneric(pi, {
      type: 'confirm',
      title: CARD_NAME,
      message: `Break the petrification on ${hero.name}? It stops taking 0 damage and can act again.`,
      showCard: CARD_NAME,
      confirmLabel: '🔨 Break it!',
      cancelLabel: 'Not yet',
      cancellable: true,
    });
    if (!ja || ja.cancelled) return false;

    // Zustand kann sich waehrend der Abfrage geaendert haben.
    const st2 = gs.players[heroOwner]?.heroes?.[heroIdx]?.statuses?.stunned;
    if (!st2 || st2._klickHeilung?.card !== CARD_NAME || st2._klickHeilung?.by !== pi) return false;

    await engine.announceHookActivation(CARD_NAME, pi);

    // Engine-direkt (1.12.2026): die Heilung ist eine Wirkung der Potion (Seite `pi`). Die Versteinerung trägt einen darunterliegenden fremden
    // Stun (`_ppFremd`), deshalb schreibt die Karte selbst — die Schutz-Tore fragt die Engine (`heldenWirkungPralltAb`: Kontroll-Schutz
    // Golden Apple & Co., Effekt-Immunität, „other status effects cannot be removed").
    if (engine.heldenWirkungPralltAb(heroOwner, heroIdx, { sourceOwner: pi, source: CARD_NAME, status: 'stunned' })) { engine.sync(); return false; }
    // Ruling 2.12.2026: das Heilen ist ein Status-Entfernen durch eine Karte — Resistance fragt mit (sie ruht zwar, solange der Held betäubt ist; der Weg bleibt einheitlich).
    if (await engine.heldStatusEntfernenAbgefangen(heroOwner, heroIdx, { sourceOwner: pi, source: CARD_NAME, statuses: ['stunned'] })) { engine.sync(); return false; }
    if (!hero.statuses?.stunned) return false;

    const fremd = st2._ppFremd;
    delete hero.statuses.stunned;   // engine-direkt-ok: Tor `heldenWirkungPralltAb` direkt davor; der eigene Versteinerungs-Eintrag

    // Fremder Stun, der VOR der Potion lag: mit seiner Restdauer zurueck.
    if (fremd?.obj) {
      // W69a (Al, 23.10.2026: nur 'echte' Zuege zaehlen): der fremde Stun tickt am Ende jedes TATSAECHLICH gespielten Zuges seines Traegers
      // (`processStatusExpiry('END')`) — verstrichen sind genau die echten Zuege des Traegers seit dem Auflegen, die schon zu Ende sind.
      const vergangen = fremd.seit == null ? 0 : engine.echteEigeneZuegeBis(engine.dauerKontrolleurVonHeld(heroOwner, heroIdx), gs.turn - 1, fremd.seit);
      const rest = (fremd.obj.duration || 1) - vergangen;
      if (rest > 0) {
        // engine-direkt-ok: der darunterliegende fremde Stun liegt wieder frei (er galt die ganze Zeit, kein neuer Effekt)
        hero.statuses.stunned = { ...fremd.obj, duration: rest, appliedTurn: gs.turn };
        delete hero.statuses.stunned._klickHeilung;
        delete hero.statuses.stunned._ppFremd;
      }
    }
    // Status-Zuhörer (Johanna & Co.) sehen das Ende des Stuns wie bei `removeHeroStatus`.
    if (!hero.statuses?.stunned) {
      await engine.runHooks('onStatusRemoved', { target: hero, heroOwner, heroIdx, status: 'stunned', statusName: 'stunned', _skipReactionCheck: true });
    }

    engine._broadcastEvent('play_zone_animation', {
      type: 'stone_break', owner: heroOwner, heroIdx, zoneSlot: -1,
    });
    engine.log('petrifying_potion_break', {
      player: gs.players[pi]?.username, target: hero.name,
      weiterhinGestunnt: !!hero.statuses.stunned,
    });
    engine.sync();
    return true;
  },
};
