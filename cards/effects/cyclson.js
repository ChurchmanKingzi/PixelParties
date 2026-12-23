'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Cyclson"
//  Creature (Normal, Lv1, 1 HP, Destruction Magic / Summoning Magic) — PP ASQ
//
//  „When this Creature is defeated by a Creature effect, deal 100 damage to all targets on the board. At the start of each of their turns, your opponent must choose one of the following effects:
//   * Choose a target you control and deal 150 damage to it.
//   * This Creature is defeated."
//
//  ── Auslegung (Spielgestalter 18.12.2026) ───────────────────────────────
//  • ZWEI Hälften, die ineinandergreifen (Muster Giant Exploding Skull): die zweite Wahl des Gegners — „This Creature is defeated" — ist ein EIGENER Creature-Effekt und löst damit die erste Hälfte aus:
//    Stirbt Cyclson durch seinen eigenen Effekt, explodiert er (100 Schaden an alle Ziele). Er meldet sich deshalb beim Zerstören mit seinem eigenen Namen als Quelle.
//  • „Defeated by a Creature effect" = Tod durch Schaden vom Typ `'creature'` oder durch einen Effekt einer Kreatur/eines Tokens (Quelle mit Kreaturen-Kartentyp). Spells, Attacks, Artifacts und
//    Heldeneffekte lösen die Explosion NICHT aus.
//  • „ALL targets on the board": BEIDE Seiten, Helden und (aufgedeckte) Kreaturen, auch die eigenen — ein Flächenschlag (Anti-AoE-Fenster, Interference …), Schaden vom Typ `'creature'`.
//    Gefallene Kreaturen, die ihrerseits als Creature-Effekt zerstört werden, lösen ebenso aus (Kette); jede Cyclson-Instanz explodiert HÖCHSTENS EINMAL und ist während ihrer Explosion kein Ziel.
//    Das Spielende wird bis nach dem Schlag aufgeschoben (kein Reihenfolge-Sieg).
//  • Bild: eine RIESIGE Explosion (`cyclson_blast`, größere Schwester von `skull_detonation`, plus Bildschirmwackeln), zentriert auf Cyclsons eigene Zone, VOR den Treffern.
//  • Zu Beginn JEDES Zuges des GEGNERS (`onTurnStart`, nicht der eigene): der Gegner muss wählen (nicht abbrechbar) — Ziel wählen, das ER kontrolliert (Held oder Kreatur), und 150 Schaden zufügen
//    ODER Cyclson besiegen. Die Zielwahl läuft über `promptEffectTarget` mit `damage` (die CPU verteilt Schaden auf eigene Ziele nach den bekannten Regeln, `_cpu-eigenschaden.js`).
//    Die Wahl der CPU zwischen den beiden Effekten trifft `cpuResponse` (Bilanz: Schaden an den eigenen Zielen gegen Schaden an Gegnerzielen).
//    Negiert/gefroren/betäubt: kein Effekt (passiv ruhend, `isCardPassiveDormant`).
//  • Die Wahl-Optionen stehen als Punkte (`*`) im Kartentext, wie bei den anderen Auswahl-Effekten (Liberation, Kit …).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Cyclson';
const SCHADEN_ALLE = 100;
const SCHADEN_WAHL = 150;
const KNALL_MS = 650;       // wie Giant Exploding Skull: der Knall kommt VOR den Treffern
const EXPLOSION_MS = 300;   // kleine Explosion auf dem gewählten Ziel — dann fällt der Schaden

/** Kam der Tod aus einem KREATUR-Effekt? (Schadenstyp `'creature'` oder Quelle, die als Creature zählt.) */
function vonKreaturEffekt(engine, ctx) {
  if (ctx.type === 'creature') return true;
  const src = ctx.source;
  const name = (typeof src === 'string') ? src : (src?.name || src?.cardName);
  if (!name) return false;
  const cd = engine._getCardDB()[name];
  return !!cd && hasCardType(cd, 'Creature');   // Tokens mit Untertyp Creature zählen mit, Puppets nicht („does not count as a Creature")
}

/** Alle Ziele des Bretts: lebende Helden und aufgedeckte Kreaturen beider Seiten (ohne `ausser`). */
function alleZiele(engine, ausser) {
  const out = [];
  engine.gs.players.forEach((ps, owner) => {
    (ps?.heroes || []).forEach((h, heroIdx) => { if (h?.name && h.hp > 0) out.push({ type: 'hero', owner, heroIdx }); });
  });
  const db = engine._getCardDB();
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.faceDown || inst === ausser || inst._cyclsonExploding) continue;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // wie Cataclysm: auch Puppets („can still be chosen like one"), aber keine Pollution Tokens
    out.push({ type: 'creature', inst });
  }
  return out;
}

/** Ziele, die `pi` kontrolliert (Helden nach Kontrolle, aufgedeckte Kreaturen nach Kontrolleur) — mit Ziel-IDs der Zielwahl. */
function ziele(engine, pi) {
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (hero?.name && hero.hp > 0) out.push({ id: `hero-${physOwner}-${heroIdx}`, type: 'hero', owner: physOwner, heroIdx, cardName: hero.name });
  }
  const db = engine._getCardDB();
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.faceDown || (inst.controller ?? inst.owner) !== pi) continue;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    const seite = engine.physicalSide(inst);
    out.push({ id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
  }
  return out;
}

/** Bilanz für die CPU-Wahl: „besiegen" (Explosion trifft ALLE) gegen 150 Schaden auf das billigste eigene Ziel. Kosten = verlorene HP + Strafe für einen Tod (Held 1000, Kreatur 60). */
function cpuBesiegenLohnt(engine, cpuIdx) {
  const db = engine._getCardDB();
  const hpVon = (t) => {
    if (t.type === 'hero') return engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp || 0;
    const cd = engine.getEffectiveCardData(t.inst) || db[t.inst.name];
    return Math.max(0, (t.inst.counters?.currentHp ?? cd?.hp ?? 0));
  };
  const kosten = (istHeld, hp, schaden) => Math.min(schaden, hp) + (hp <= schaden ? (istHeld ? 1000 : 60) : 0);
  const kontrolle = (t) => (t.type === 'hero' ? engine.heroSideOf(t.owner, engine.gs.players[t.owner].heroes[t.heroIdx]) : (t.inst.controller ?? t.inst.owner));
  let eigen = 0, fremd = 0;
  for (const t of alleZiele(engine, null)) {
    const k = kosten(t.type === 'hero', hpVon(t), SCHADEN_ALLE);
    if (kontrolle(t) === cpuIdx) eigen += k; else fremd += k;
  }
  const kostenA = Math.min(...ziele(engine, cpuIdx).map(t => kosten(t.type === 'hero', (t.type === 'hero' ? engine.gs.players[t.owner].heroes[t.heroIdx].hp : hpVon({ type: 'creature', inst: t.cardInstance })), SCHADEN_WAHL)), Infinity);
  return (eigen - fremd) < kostenA;
}

module.exports = {
  activeIn: ['support'],

  /** CPU (Gegner von Cyclson): die Wahl zwischen den beiden Effekten. */
  cpuResponse(engine, kind, p) {
    if (kind === 'generic' && p?.type === 'optionPicker' && p?.title === CARD_NAME) {
      return { optionId: cpuBesiegenLohnt(engine, engine._cpuPlayerIdx) ? 'defeat' : 'damage' };
    }
    return undefined;
  },

  hooks: {
    /** Zu Beginn jedes Zuges des GEGNERS: Wahl zwischen 150 Schaden an einem eigenen Ziel und Cyclsons Niederlage. */
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.faceDown) return;
      if (inst.counters?.negated || inst.counters?.nulled || engine.isCardPassiveDormant?.(inst)) return;
      const gs = engine.gs;
      const pi = inst.controller ?? inst.owner;
      const dran = gs.activePlayer;
      if (dran === pi || !engine.opponentsOf(pi).includes(dran)) return;   // nur Züge des Gegners
      const moegliche = ziele(engine, dran);
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: inst.heroIdx };

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      let wahl = 'defeat';
      if (moegliche.length > 0) {
        const res = await engine.promptGeneric(dran, {
          type: 'optionPicker',
          title: CARD_NAME,
          showCard: CARD_NAME,
          description: `${gs.players[pi]?.username || 'Your opponent'}'s ${CARD_NAME}: choose one of the following effects.`,
          options: [
            { id: 'damage', label: `Choose a target you control and deal ${SCHADEN_WAHL} damage to it.` },
            { id: 'defeat', label: `${CARD_NAME} is defeated.` },
          ],
          cancellable: false,
        });
        wahl = res?.optionId === 'defeat' ? 'defeat' : 'damage';
      }

      if (wahl === 'defeat') {
        if (inst.zone !== 'support') return;
        // Als EIGENER Creature-Effekt sterben — nur so greift die Explosion (Quelle nennt Cyclson selbst).
        await engine.actionDestroyCard(quelle, inst, { sourceOwner: pi, sourceName: CARD_NAME, fireCreatureDeath: true });
        engine.log('cyclson_defeated', { player: gs.players[dran]?.username });
        engine.sync();
        return;
      }

      // ★ Kanonische Zielwahl (wie Big Oopsie: „Your opponent chooses a target they control …"): der GEGNER wählt unter SEINEN Zielen, Quelle und Schaden bleiben die von Cyclson —
      // Schutz-, Umleitungs- (Test Dummy, Martyry, Challenge …), Surprise- und Reaktionsfenster laufen wie bei jedem Creature-Effekt, das Ziel steht danach fest (auch nach einer Umleitung).
      const gewaehlt = await ctx.promptMultiTarget({
        chooser: dran,
        side: 'my',                       // aus SEINER Sicht: die eigene Seite
        types: ['hero', 'creature'],
        min: 1, max: 1,
        baseDamage: SCHADEN_WAHL,         // auch für die CPU-Verteilung auf eigene Ziele (`_cpu-eigenschaden.js`)
        damageType: 'creature',
        title: CARD_NAME,
        description: `${gs.players[pi]?.username || 'Your opponent'}'s ${CARD_NAME}: choose a target you control. It takes ${SCHADEN_WAHL} damage.`,
        confirmLabel: `${SCHADEN_WAHL} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: false,               // pflichtwahl: der Gegner hat sich für diese Option entschieden
      });
      if (!gewaehlt || gewaehlt.length === 0) return;
      const t = gewaehlt[0];

      // Kleine Explosion auf dem Ziel, der Schaden fällt im Einschlag.
      engine._broadcastEvent('play_zone_animation', {
        type: 'explosion', owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx,
      });
      await engine._delay(EXPLOSION_MS);

      if (t.type === 'hero') {
        const hero = gs.players[t.owner]?.heroes?.[t.heroIdx];
        if (hero?.name && hero.hp > 0) await ctx.dealDamage(hero, SCHADEN_WAHL, 'creature');
      } else if (t.cardInstance && t.cardInstance.zone === 'support') {
        await engine.actionDealCreatureDamage(quelle, t.cardInstance, SCHADEN_WAHL, 'creature', { sourceOwner: pi, canBeNegated: true });
      }
      engine.log('cyclson_damage', { player: gs.players[dran]?.username, target: t.cardName, damage: SCHADEN_WAHL });
      engine.sync();
    },

    /** Der eigene Tod durch einen Creature-Effekt: Explosion, 100 Schaden an ALLE Ziele auf dem Brett. */
    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      const tot = ctx.creature;
      if (!inst || !tot || tot.instId !== inst.id) return;            // nur der eigene Tod
      if (!vonKreaturEffekt(engine, ctx)) return;
      if (inst._cyclsonExploded) return;                              // jede Instanz explodiert höchstens einmal
      inst._cyclsonExploded = true;
      inst._cyclsonExploding = true;
      const gs = engine.gs;
      const pi = inst.controller ?? inst.owner;
      try {
        const treffer = alleZiele(engine, inst);
        await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
        // Riesige Explosion, zentriert auf Cyclsons eigene Zone — VOR den Treffern (der Todes-Hook läuft, die Instanz zählt noch als 'support').
        engine._broadcastEvent('play_zone_animation', { type: 'cyclson_blast', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
        engine._broadcastEvent('play_screen_shake', { intensity: 'heavy' });
        await engine._delay(KNALL_MS);
        if (treffer.length === 0) return;
        const quelle = { name: CARD_NAME, owner: inst.owner, controller: pi, heroIdx: inst.heroIdx };
        gs._deferGameOverCheck = (gs._deferGameOverCheck || 0) + 1;
        try {
          await engine.dealDamageToTargets(quelle, treffer, {
            damage: SCHADEN_ALLE, damageType: 'creature', sourceName: CARD_NAME, hitDelay: 0, istFlaeche: true, bilderGespielt: true,
          });
        } finally {
          gs._deferGameOverCheck = Math.max(0, (gs._deferGameOverCheck || 1) - 1);
        }
        engine.log('cyclson_explosion', { player: gs.players[pi]?.username, targets: treffer.length, damage: SCHADEN_ALLE });
        await engine.checkAllHeroesDead?.();
        engine.sync();
      } finally {
        inst._cyclsonExploding = false;
      }
    },
  },

  _test: { vonKreaturEffekt, alleZiele, ziele, cpuBesiegenLohnt },
};
