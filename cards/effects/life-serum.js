// ═══════════════════════════════════════════
//  CARD EFFECT: "Life Serum"
//  Potion (Normal)
//
//  "Choose any target on the board and increase its current and max HP
//   by 150."
//
//  ── DIE ARBEIT MACHT DIE ENGINE ───────────────────────────────────
//  `engine.increaseMaxHp(ziel, HP_GAIN)` deckt BEIDE Zielarten bereits ab
//  und kennt die Feinheiten, die man von aussen leicht falsch macht:
//    • Helden: `maxHp` UND `hp` steigen, und die Obergrenze
//      `maxHpCapped` wird beachtet (der Helfer meldet zurueck, wie viel
//      wirklich ankam — bei einer Deckelung auch 0);
//    • Kreaturen: `counters.maxHp` / `counters.currentHp` statt der
//      Kartendaten, und zwar BEIDE um den vollen Betrag. Das ist
//      absichtlich so und traegt den Nao-Ueberheil-Fall: `currentHp`
//      darf `maxHp` uebersteigen.
//  Ein eigener Rechenweg hier waere genau die Dublette, die bei der
//  naechsten HP-Regel ausschert.
//
//  ── „ANY TARGET ON THE BOARD" ─────────────────────────────────────
//  Beide Seiten, Helden UND Kreaturen — die Karte kann also auch dem
//  Gegner nuetzen; das steht so im Text und ist kein Versehen.
//
//  ★ KEIN Ausschluss der Rundenschutz-Seite (`firstTurnProtectedPlayer`),
//  anders als bei „Acid Vial". Der Schutz haelt SCHADEN ab; hier wird
//  niemand angegriffen, sondern beschenkt. Ihn hier zu uebernehmen
//  waere Nachahmung der Vorlage statt ihrer Begruendung.
//
//  Kein HOPT: der Kartentext nennt keine Einsatzgrenze.
//
//  ── ANIMATION (Pixelart, public/app-fx-70.jsx, `life_serum_shot`) ──
//  Trailer-Look: eine rosa Kugel LÄDT über der Handkarte der gespielten Potion (0,6 s, Radius 2 → 9, kreisende Herzen; die Karte fliegt nach einem Drittel der Animation (ca. 0,75 s) in den Gelöscht-Stapel, `_potion-hand-flight.js`), fliegt 0,9 s im Bogen zum Ziel und löst
//  beim Einschlag den Heilimpuls (`healing_hearts`, app-fx-50) samt Strahlen aus. Der HP-Gewinn (Zahl, Balken) fällt erst beim Einschlag (HEIL_MS).
//  Rückfall des Clients (Retro, reduzierte Bewegung, `window.__ppFx70Aus`): `healing_hearts` zum Einschlagszeitpunkt (ohne Kugel).
//  EINE Zeile zurück zum alten Look (Herzen sofort am Ziel, 180 ms Wartezeit): `KUGEL = false`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Life Serum';
const HP_GAIN = 150;   // v1065 (Als Balanceaenderung 14.9.): war 200

// Zeiten (ms) der Zonen-Animation `life_serum_shot` (app-fx-70.jsx, 30 Hz): Laden 600 + Flug 900 = Einschlag; `VORLAUF_MS` = Mount-Vorlauf im Client
// (ZONE_ANIM_MOUNT_DELAY_MS 100 + Aufbau, wie bei Tiger Kick/Venom Snake). Engine-Wartezeit = Animationszeit + Vorlauf (der Heilimpuls beginnt beim Einschlag).
const { quelle: handQuelle, warteMitAbflug, abflugNachDrittel } = require('./_potion-hand-flight');
const KUGEL = true;   // false = der bisherige Look (`healing_hearts` sofort am Ziel, 180 ms) — die einzige Stelle, die zwischen den beiden Looks umschaltet
const KUGEL_LADE_MS = 600;
const KUGEL_FLUG_MS = 900;
const VORLAUF_MS = 120;
const HEIL_MS = KUGEL ? KUGEL_LADE_MS + KUGEL_FLUG_MS + VORLAUF_MS : 180;
// Abflug der Handkarte: frühestens nach einem Drittel der Animation (2,25 s, Nutzer 13.11.), und so spät, dass ihre Landung (560 ms) auf das Ende der Auflösung fällt (+60 ms) — dann bucht der Server die Potion
// im selben Augenblick in den Gelöscht-Stapel, in dem die Karte dort ankommt (Nutzer 14.11.: „direkt sichtbar, wenn sie dort landet").
const ABFLUG_MS = Math.max(abflugNachDrittel(VORLAUF_MS, 2250), HEIL_MS + 60 - 560);

module.exports = {
  isPotion: true,

  canActivate(gs, playerIdx) {
    // Es muss irgendetwas auf dem Brett liegen, das HP hat.
    for (let pi = 0; pi < gs.players.length; pi++) {
      for (const hero of (gs.players[pi]?.heroes || [])) {
        if (hero?.name && hero.hp > 0) return true;
      }
    }
    return false;
  },

  getValidTargets(gs, playerIdx, engine) {
    if (!engine) return [];
    const targets = [];
    for (let pi = 0; pi < gs.players.length; pi++) {
      // `getHeroTargets` filtert bereits auf lebende Helden;
      // `getCreatureTargets` laeuft ueber jede Support Zone und haelt
      // Artefakt-Kreatur-Mischlinge (Powder Keg & Co.) drin.
      targets.push(...engine.getHeroTargets(pi));
      targets.push(...engine.getCreatureTargets(pi));
    }
    return targets;
  },

  targetingConfig: {
    title: CARD_NAME,
    description: `Increase a target's current and max HP by ${HP_GAIN}.`,
    confirmLabel: `💉 Inject! (+${HP_GAIN})`,
    confirmClass: 'btn-success',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1, equip: 1 },
  },

  validateSelection(selectedIds) {
    return selectedIds && selectedIds.length === 1;
  },

  // ★ Bewusst der VORHANDENE Heil-Klang/-Effekt statt eines neuen
  // Namens: ein Animationstyp, der nicht im Register von app-board.jsx
  // steht, tut still gar nichts — der Fehler faellt erst im Spiel auf.
  // `healing_hearts` ist registriert und passt (Lebenskraft steigt).
  // Mit der Kugel (`life_serum_shot`) sendet `resolve` die Animation selbst (Quelle + Ziel) — kein zusaetzliches `potion_resolved` am Ziel.
  animationType: KUGEL ? 'none' : 'healing_hearts',

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return;
    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return;
    const gs = engine.gs;

    let ziel = null;
    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (!hero?.name || hero.hp <= 0) return;
      ziel = hero;
    } else if (target.type === 'equip') {
      ziel = engine.zielKreatur(target);
      if (!ziel || ziel.zone !== 'support') return;
    }
    if (!ziel) return;

    if (KUGEL) engine.sync();   // Zielwahl-Fenster schließen, bevor die Kugel fliegt (sonst steht „Inject!" über der Flugbahn)
    engine._broadcastEvent('play_zone_animation', {
      type: KUGEL ? 'life_serum_shot' : 'healing_hearts',
      owner: target.owner,
      heroIdx: target.heroIdx,
      zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
      ...(KUGEL ? { von: handQuelle(engine, pi, CARD_NAME) } : null),   // Handplatz der Karte (Rückfall: Gelöscht-Stapel)
    });
    if (KUGEL) await warteMitAbflug(engine, pi, CARD_NAME, HEIL_MS, ABFLUG_MS);
    else await engine._delay(HEIL_MS);

    // W13 (Q144, Al: Resistance blockt JEDEN Nicht-Schaden-Effekt): der Max-HP-Gewinn auf einen
    // Helden fragt den zentralen Pruefer (Animation lief schon).
    if (target.type === 'hero'
        && await engine.heroNonDamageEffectBlocked(target.owner, target.heroIdx, 'max_hp', { sourceOwner: pi, source: CARD_NAME, amount: HP_GAIN })) {
      engine.sync();
      return;
    }
    // W71b (Al, 25.10.2026): der HP-Gewinn auf einer Kreatur ist ein Effekt auf sie — Schutzfenster (Cool Rescuer Monia & Co.) VOR dem Schreiben (wie Resistance beim Helden: Animation lief schon).
    if (target.type !== 'hero' && !(await engine.kreaturBetroffen(ziel, 'stats', { name: CARD_NAME, owner: pi }, { sourceOwner: pi, detail: 'max_hp' }))) {
      engine.sync();
      return;
    }
    const gestiegen = engine.increaseMaxHp(ziel, HP_GAIN, { source: 'Life Serum', sourceOwner: pi });
    engine.log('life_serum', {
      player: gs.players[pi]?.username,
      target: target.cardName,
      amount: gestiegen,
    });
    if (target.type === 'hero' && gestiegen > 0) await engine.meldeHeldBetroffen(ziel, { sourceOwner: pi, source: CARD_NAME });   // „affected by a card" (Stellan, Charm of Balance)
    engine.sync();
  },
};
