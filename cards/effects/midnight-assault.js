'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Midnight Assault"  (v1293)
//  Attack (Normal) — Fighting Lv3
//
//  "Choose any Creature or a Hero with 150 or less HP and defeat it.
//   This Attack's level is reduced by the level of the highest-level
//   Creature you control. Your opponent cannot react to this Attack and
//   it ignores any effect that would negate it or prevent the target
//   from being defeated."
//
//  Rulings (Al, 23.9.): „150 or less HP" (vorher 100) gilt NUR fuer Heroes —
//  Creatures koennen unabhaengig von ihren HP getoetet werden.
//
//  Bauteile:
//   • Ziele: jede Creature (beide Seiten, offen in einer Support Zone)
//     oder ein lebender Held mit ≤ 150 HP (beide Seiten). Die normalen
//     Zielregeln (Untargetable, Great Wall …) gelten — sie verhindern
//     das WAEHLEN, nicht das Besiegen.
//   • Level: `reduceCardLevel` — hoechstes Level unter den eigenen
//     Creatures; zaehlt ueber `selbstsenkungZaehlt` nur EINMAL, auch mit
//     zwei Kopien auf der Hand.
//   • „cannot react": Skript-Flag `opponentCannotReact` sperrt das
//     Kettenfenster der Karte selbst; waehrend der Aufloesung sperrt
//     `engine.ohneGegnerReaktion` jede Gegner-Reaktion (Hand, Surprise,
//     Kette, Brett-Reaktionen) — auch die auf das Besiegen (Zombified
//     Assault, Corpse Explosion …).
//   • „ignores … negate it or prevent … defeated": `cannotBeNegated`
//     (Brett-Waechter, Spell-Schilde) und `unaufhaltsam` an
//     `actionDestroyCard` / `actionDefeatHero` — keine Immunitaet, kein
//     Rettungsfenster, kein Schutz-Hook. Die Erstrunden-Schonung bleibt
//     (Spielregel, kein Effekt).
//   • Animation: `assassination_cut` — brandneu (Als Vorgabe): Schatten
//     faellt, Mondsichel blitzt, ein einziger Schnitt, der aufreisst.
// ═══════════════════════════════════════════
const { hasCardType, selbstsenkungZaehlt } = require('./_hooks');

const CARD_NAME = 'Midnight Assault';
const HELD_HP_GRENZE = 150;   // Als Aenderung 23.9.: 100 → 150
const SCHNITT_MS = 440;   // bis der Schnitt sitzt (Keyframe: Schnitt ab 280 ms)

function istKreatur(engine, inst) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  return !!cd && hasCardType(cd, 'Creature');
}

/**
 * Alle Ziele vor den Zielregeln der Engine. Lebende Helden ueber der
 * HP-Grenze stehen MIT drin, aber als `ineligible` — der Client zeigt sie
 * ausgegraut (Als Vorgabe 23.9.), waehlen kann man sie nicht. Tote Helden
 * zeigt das Brett ohnehin als besiegt. `wirker` ({ seite, heroIdx }): Ziele, die dieser Hero mit Attacks nicht berühren darf
 * (Sorin: nur blutende), sind ebenfalls nicht wählbar (Spielgestalter 23.12.2026: Midnight Assault hebt keine Zielbeschränkung auf).
 */
function ziele(engine, wirker = null) {
  const out = [];
  const erreicht = (z) => !wirker || engine.angriffErreichtZiel(wirker.seite, wirker.heroIdx, z);
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const heroes = engine.gs.players[pi]?.heroes || [];
    heroes.forEach((h, hi) => {
      if (!h?.name || h.hp <= 0) return;
      const t = { id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi, cardName: h.name };
      if ((wirker && wirker.seite === pi && wirker.heroIdx === hi)   // der Angreifer ist kein Ziel seiner Attack
        || (h.hp > HELD_HP_GRENZE && !h.heldKreatur) || !erreicht(h)) t.ineligible = true;   // „any Creature": Hulijing, solange sie eine Creature ist, ohne HP-Grenze
      out.push(t);
    });
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || !engine.isChoosableAsCreature(inst, engine.getEffectiveCardData(inst))) continue;   // Puppets: „can still be chosen like" eine Creature
    out.push({ ...engine.kreaturZiel(inst), ...(erreicht(inst) ? {} : { ineligible: true }) });   // Adresse = Brettseite, auch unter übernommenen Heroes
  }
  return out;
}

function hoechstesKreaturLevel(engine, pi) {
  let best = 0;
  for (const inst of engine.creaturesMitHeld()) {   // auch Hulijing als Creature (Spielgestalter 31.12.2026)
    if ((inst.controller ?? inst.owner) !== pi || !istKreatur(engine, inst)) continue;
    const lv = engine.kreaturLevelJetzt(inst);   // aktuelles Level (Unwarranted Burst of Courage, Rocky Slime)
    if (lv > best) best = lv;
  }
  return best;
}

module.exports = {
  // Als Ruling (Al 28.10.): diese Attack richtet nie Schaden an (besiegt statt Schaden) — Schadens-Pfeile und Magic Topaz sind an ihr nicht ankettbar (`_arrows-shared`: `arrowTriggerCondition`).
  dealsNoAttackDamage: true,
  zielwahlIstTreffer: true,   // die eine Wahl dieser Attack IST ihr Ziel (Definitely not Andras, Niehts „same target")
  gegenZielMoeglich: (engine, { heroIdx, feld, ziel }) => ziele(engine, { seite: feld, heroIdx }).some(t => t.id === ziel.id && !t.ineligible),

  activeIn: ['hand'],
  // Blinded: nur eigene Ziele — ohne eigenes besiegbares Ziel grau.
  requiresTarget: true,
  blindedEigeneZiele: ({ engine, pi, seite, heroIdx }) => ziele(engine, { seite, heroIdx }).some(t => !t.ineligible && engine.zielSeite(t, t.owner) === pi),
  opponentCannotReact: true,   // Kettenfenster der Karte selbst (Engine)
  cannotBeNegated: true,       // Brett-Waechter / Spell-Schilde (Engine); auch Future Tech Doomsday Bomb am eigenen Helden zündet nicht (Spielgestalter 22.12.2026: „Assault gewinnt hier")

  reduceCardLevel(cardData, engine, ownerIdx, inst) {
    if (!cardData || cardData.name !== CARD_NAME) return 0;
    if (!inst || !['hand', 'creationZone'].includes(inst.zone)) return 0;   // Hand oder Crestinas Vorrat
    if (!selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx, { zone: 'hand' })) return 0;
    return hoechstesKreaturLevel(engine, ownerIdx);
  },

  spellPlayCondition(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    return !eng || ziele(eng).some(t => !t.ineligible && (!t.cardInstance || eng.kreaturWaehlbarMit(t.cardInstance, pi, CARD_NAME)));   // Thicket & Co.: nicht wählbar
  },

  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    const eng = engine || gs._engineRef;
    const seite = eng?.heldSeiteFuer(pi, heroIdx);
    return !eng || ziele(eng, { seite, heroIdx }).some(t => !t.ineligible && (!t.cardInstance || eng.kreaturWaehlbarMit(t.cardInstance, pi, CARD_NAME, heroIdx, seite)));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx ?? ctx.card?.heroIdx ?? -1;
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi, cardType: 'Attack' };

      await engine.ohneGegnerReaktion(pi, async () => {
        const kandidaten = ziele(engine, { seite: ctx.cardHeroOwner ?? pi, heroIdx });
        if (!kandidaten.some(t => !t.ineligible)) return;
        const gewaehlt = await engine.promptEffectTarget(pi, kandidaten, {
          title: CARD_NAME, source: CARD_NAME,
          description: 'Choose any Creature, or a Hero with 150 or less HP, and defeat it.',
          confirmLabel: '🌙 Assassinate!', confirmClass: 'btn-danger',
          // v1295 (Als Befund 23.9.): abbrechbar wie jede andere Attack —
          // Abbruch legt die Karte zurueck auf die Hand (`_spellCancelled`,
          // Wächter check-spell-cancel). Vor der Wahl ist nichts sichtbar.
          cancellable: true, maxTotal: 1, minRequired: 1,
          trefferWahl: true, zweitListe: () => ziele(engine, { seite: ctx.cardHeroOwner ?? pi, heroIdx }),
        });
        if (!gewaehlt || gewaehlt.length === 0) { gs._spellCancelled = true; return; }
        const ziel = kandidaten.find(t => t.id === gewaehlt[0] && !t.ineligible);
        if (!ziel) return;

        if (!await require('./_heinz-laser-shared').statt(engine, quelle, ziel)) {   // Mecha Pilot Heinz: sein Laser statt des Schnitts
          engine._broadcastEvent('play_zone_animation', {
            type: 'assassination_cut', owner: ziel.owner, heroIdx: ziel.heroIdx,
            zoneSlot: ziel.type === 'hero' ? -1 : ziel.slotIdx,
          });
          await engine._delay(SCHNITT_MS);
        }

        if (ziel.type === 'hero') {
          const held = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
          if (!held || held.hp <= 0) return;
          const r = await engine.actionDefeatHero(quelle, held, {
            unaufhaltsam: true, cannotBeNegated: true, skipDefeatReactions: true, type: 'attack', heldQuelle: quelle,   // der Held besiegt das Ziel mit einer Attack
          });
          engine.log('midnight_assault', { player: gs.players[pi]?.username, target: held.name, defeated: !!r?.defeated });
        } else {
          const inst = ziel.cardInstance;
          if (!inst || inst.zone !== 'support') return;
          await engine.actionDestroyCard(quelle, inst, { unaufhaltsam: true, sourceOwner: pi, sourceName: CARD_NAME, heldQuelle: quelle, meldeTreffer: true });
          engine.log('midnight_assault', { player: gs.players[pi]?.username, target: inst.name, defeated: inst.zone !== 'support' });
        }
        engine.sync();
      });
    },
  },

  // CPU: hoechsten gegnerischen Wert nehmen — ein Held (sofortiger Kill)
  // vor der Creature mit dem hoechsten Level. Eigene Ziele nie.
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const pi = payload?.playerIdx;
    const valid = (payload?.validTargets || []).filter(t => t.owner !== pi && !t.ineligible);
    if (valid.length === 0) return undefined;
    const db = engine._getCardDB();
    const wert = (t) => {
      if (t.type === 'hero') return 100;
      const cd = db[t.cardName];
      if (!cd) return 0;
      const inst = t.cardInstance || t._cardInstance;
      return inst ? engine.aktuelleStufe(cd, engine.kontrolleurVon(inst), { inst }) : engine.aktuelleStufe(cd, t.owner ?? pi, { pileSide: 'deck' });   // aktuelle Stufe der Brettkarte
    };
    valid.sort((a, b) => wert(b) - wert(a));
    return [valid[0].id];
  },
  cpuShouldPlay(engine, pi) {
    return ziele(engine).some(t => t.owner !== pi && !t.ineligible);
  },
};
