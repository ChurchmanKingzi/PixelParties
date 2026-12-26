'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Declare the Winner"
//  Attack (Normal, Lv0, Fighting) — Race Boats
//
//  „You can only play this card while you control at least 2 Heroes, and they are all equipped with different "Race Boat" Artifacts.
//   Sacrifice all Heroes you control, except the user, and delete them and all cards in their Ability Zones. The user gains additional HP equal to the
//   combined max HP of the Heroes you sacrificed, and 2 additional Support Zones per Hero sacrificed. You may then move any number of Creatures from the
//   deleted Heroes' Support Zones to the user's free Support Zones. This counts as an additional Action."
//
//  ── Auslegung ─────────────────────────────────────────────────
//  · Spielbedingung (`spellPlayCondition`, graut auch aus): mindestens 2 Helden unter eigener Kontrolle, und JEDER von ihnen trägt ein Race Boat, keine zwei dasselbe
//    (`heldenMitVerschiedenenBooten`, `auchBesiegte`). Wörtlich: „all Heroes you control" — anders als bei Begin the Race! steht hier kein „undefeated". Ein besiegter Held
//    (liegt weiter im Feld, seine Boote sind schon in der Ablage) lässt die Bedingung deshalb scheitern. Geliehene Helden zählen wie eigene.
//  · „The user" = der Held, der die Attack spielt; er bleibt. Alle anderen kontrollierten Helden werden GEOPFERT: `actionDefeatHero` mit `isSacrifice` (Vor-Niederlage-Fenster,
//    „when a Hero is sacrificed"-Lauscher, Extra Life wie bei Divine Gift of Sacrifice — der Held gilt als geopfert und wird danach trotzdem gelöscht) und DANN gelöscht
//    (`deleteHero`: Held in den Deleted Pile, Karten der Ability Zones gelöscht; Ausrüstung/Anhängsel in die Ablage, Kreaturen bleiben im Spiel stehen).
//    Prallt das Opfer ab (Kontroll-Schutz, ersetzt durch eine Hand-Reaktion), ist dieser Held nicht geopfert: er bleibt, zählt nicht für HP und Zonen.
//  · Schon BESIEGTE Helden (Spielgestalter 2.12.) werden nicht noch einmal geopfert, sondern nur gelöscht: sie bringen WEDER Max-HP NOCH Zonen; ihre Kreaturen dürfen trotzdem umziehen.
//  · „Additional HP equal to the combined max HP": Max-HP UND aktuelle HP des Nutzers steigen um die Summe der Max-HP der tatsächlich geopferten Helden (gelesen VOR dem Opfer;
//    `increaseMaxHp`, Deckel `maxHpCapped` gilt).
//  · „2 additional Support Zones per Hero sacrificed": je 2 Zonen mehr beim Nutzer (`addIslandZones`, `voll`): vollwertige Support Zones für alles — Creatures,
//    Ausrüstung, Attachments … (Spielgestalter 24.12.2026), anders als die Inselzonen von Flying Island. Sie liegen direkt hinter den Grundzonen; eine Flying Island nimmt nur ihre eigenen mit.
//  · „You may then move any number of Creatures": die Kreaturen, die in den Support Zones der gelöschten Helden stehen geblieben sind, dürfen einzeln in freie Support Zones
//    des Nutzers versetzt werden (inklusive der neuen). Auswahl je Kreatur mit Abbrechen = fertig; bei genau einer freien Zone ohne Rückfrage. Es gelten die Versetz-Sperren
//    der Engine (`kreaturVersetzenGesperrt`, Schutzfenster `kreaturBetroffen`). Nicht Versetztes bleibt, wo es steht.
//  · „This counts as an additional Action": `inherentAction: true`. Die Attack richtet keinen Schaden an (`dealsNoAttackDamage`) und wählt kein Ziel.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const boot = require('./_race-boat-shared');

const CARD_NAME = 'Declare the Winner';
const ZONEN_JE_HELD = 2;
const PAUSE_FLAGGE_MS = 800;       // Flaggensturz (declare_winner_loss), bis das Opfer beginnt
const PAUSE_SIEG_MS = 1100;        // Siegerehrung am Nutzer (declare_winner_win), bevor es ans Versetzen geht

/** Die Helden, die die Bedingung erfüllen ([{ physOwner, heroIdx, hero, boot }]), oder `null` (weniger als 2, ein Held ohne Boot, zwei gleiche Boote). */
function bedingung(engine, pi) {
  const liste = boot.heldenMitVerschiedenenBooten(engine, pi, { auchBesiegte: true });
  return liste && liste.length >= 2 ? liste : null;
}

/** Brettseite-Wechsel einer versetzten Kreatur (Muster Guard Change / `actionTransferCreature`). */
function seiteWechseln(engine, inst, neueSeite) {
  inst.owner = neueSeite;
  inst.counters = inst.counters || {};
  const k = engine.kontrolleurVon(inst);
  if (k !== neueSeite) inst.counters.crossSideControlled = k;
  else delete inst.counters.crossSideControlled;
}

/** Freie Zonen des Nutzers (Brettseite `hs`, Spalte `heroIdx`) für `inst` — frei und nicht von der Engine gesperrt. */
function freieZonen(engine, pi, hs, heroIdx, inst) {
  const zonen = engine.gs.players[hs]?.supportZones?.[heroIdx] || [];
  const out = [];
  for (let si = 0; si < zonen.length; si++) {
    if ((zonen[si] || []).length > 0) continue;
    if (engine.kreaturVersetzenGesperrt(inst, hs, heroIdx, si, { source: { name: CARD_NAME, owner: pi }, sourceOwner: pi, still: true })) continue;
    out.push({ heroIdx, slotIdx: si, ownerIdx: hs, owner: hs, label: si >= 3 ? `Extra Zone ${si - 2}` : `Slot ${si + 1}` });
  }
  return out;
}

/** Versetzt `inst` in die freie Zone (`hs`, `heroIdx`, `si`) — Muster Guard Change (Flug, Zonen-Buchführung, `onCardEnterZone` als Versetzen). */
async function versetze(engine, pi, inst, hs, heroIdx, si) {
  const aSeite = engine.physicalSide(inst);
  const ps = engine.gs.players[aSeite];
  const dps = engine.gs.players[hs];
  if (!ps || !dps) return false;
  const sH = inst.heroIdx, sS = inst.zoneSlot;
  const sIdx = ((ps.supportZones?.[sH] || [])[sS] || []).indexOf(inst.name);
  if (sIdx < 0) return false;
  if (((dps.supportZones?.[heroIdx] || [])[si] || []).length > 0) return false;
  if (engine.kreaturVersetzenGesperrt(inst, hs, heroIdx, si, { source: { name: CARD_NAME, owner: pi }, sourceOwner: pi })) return false;
  if (!(await engine.kreaturBetroffen(inst, 'move', { name: CARD_NAME, owner: pi }, { sourceOwner: pi, detail: 'reposition' }))) return false;

  engine._broadcastEvent('creature_zone_move', { owner: aSeite, heroIdx: sH, zoneSlot: sS });
  engine.zoneEntnehmen(ps, sH, sS, inst.name, { index: sIdx });
  engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
  engine.mehrzonenRaeumen(inst);      // Land Sharks, Populated Island Turtle: ihre übrigen Zonen gehen mit
  engine._broadcastEvent('play_card_transfer', {
    sourceOwner: aSeite, sourceHeroIdx: sH, sourceZoneSlot: sS,
    targetOwner: hs, targetHeroIdx: heroIdx, targetZoneSlot: si,
    cardName: inst.name, duration: 500, particles: null,
  });
  engine.sync();
  await engine._delay(420);

  engine.zoneEinsetzen(dps, heroIdx, si, inst.name);
  inst.heroIdx = heroIdx;
  inst.zoneSlot = si;
  if (hs !== aSeite) seiteWechseln(engine, inst, hs);
  engine.sync();
  await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx, _skipReactionCheck: true, _isMove: true });
  return true;
}

/** Kreaturen, die in den Support Zones der gelöschten Helden (`orte`: [{ seite, heroIdx }]) stehen geblieben sind. */
function zuruckgebliebene(engine, orte) {
  const db = engine._getCardDB();
  return engine.cardInstances.filter((inst) => {
    if (inst.zone !== 'support' || inst.faceDown || inst.counters?.treatAsEquip) return false;
    if (!orte.some(o => o.heroIdx === inst.heroIdx && o.seite === engine.physicalSide(inst))) return false;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    return !!cd && hasCardType(cd, 'Creature');
  });
}

module.exports = {
  // „This counts as an additional Action."
  inherentAction: true,

  // Richtet keinen Schaden an und wählt kein Ziel: keine Schadens-Pfeile/Topaz.
  dealsNoAttackDamage: true,

  /** Spielbedingung: mindestens 2 kontrollierte Helden, alle mit verschiedenen Race Boats. */
  spellPlayCondition(gs, pi, engine) {
    const eng = engine || gs?._engineRef;
    return !!eng && !!bedingung(eng, pi);
  },

  /** Ausgrauen in der Hand: der Nutzer muss einer der kontrollierten, lebenden Helden sein. */
  canPlayWithHero(gs, pi, heroIdx, _cd, engine) {
    const eng = engine || gs?._engineRef;
    if (!eng) return false;
    const liste = bedingung(eng, pi);
    if (!liste) return false;
    const seite = eng.heldSeiteFuer ? eng.heldSeiteFuer(pi, heroIdx) : pi;
    return liste.some(e => e.physOwner === seite && e.heroIdx === heroIdx && e.hero.hp > 0);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const hs = ctx.cardHeroOwner ?? pi;            // Brettseite des Nutzers
      const heroIdx = ctx.cardHeroIdx;

      // Die Bedingung gilt auch beim Auflösen (z. B. ein Boot kann zwischen Spielen und Wirken verschwunden sein).
      const liste = bedingung(engine, pi);
      const nutzer = liste && liste.find(e => e.physOwner === hs && e.heroIdx === heroIdx);
      if (!liste || !nutzer || !(nutzer.hero.hp > 0)) { gs._spellCancelled = true; return; }

      // ── Zielflagge über jedem Opfer (app-fx-73 `declare_winner_loss`, ~800 ms), dann das eigentliche Opfer ──
      const opferListe = liste.filter(e => e !== nutzer && gs.players[e.physOwner]?.heroes?.[e.heroIdx]?.hp > 0
        && !(engine.heroImmunGegenEigene && engine.heroImmunGegenEigene(e.physOwner, e.heroIdx, pi)));
      if (opferListe.length > 0) {
        for (const e of opferListe) engine._broadcastEvent('play_zone_animation', { type: 'declare_winner_loss', owner: e.physOwner, heroIdx: e.heroIdx, zoneSlot: -1, duration: 1300 });
        await engine._delay(PAUSE_FLAGGE_MS);
      }

      // ── Opfern und Löschen ────────────────────────────────────
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx, heroOwner: hs };
      const geloescht = [];       // [{ seite, heroIdx }]
      let summeMaxHp = 0;
      await engine.opferEreignis(pi, async (ereignis) => {   // alle Heroes sind EIN Opfer (Temple of Sacrifice fragt einmal)
      for (const e of liste) {
        if (e === nutzer) continue;
        const held = gs.players[e.physOwner]?.heroes?.[e.heroIdx];
        if (!held?.name) continue;
        const maxHp = held.maxHp || held.hp || 0;
        const warLebend = held.hp > 0;   // VOR dem Opfer lesen. Schon besiegte Helden werden nur gelöscht: weder HP noch Zonen, ihre Kreaturen dürfen trotzdem umziehen (Spielgestalter 2.12.)
        if (engine.heroImmunGegenEigene && engine.heroImmunGegenEigene(e.physOwner, e.heroIdx, pi)) continue;   // „unaffected by your other cards": nicht opferbar
        let opfer = { defeated: !warLebend };      // ein schon besiegter Held wird nicht erneut geopfert, nur gelöscht
        if (held.hp > 0) {
          opfer = await engine.actionDefeatHero(quelle, held, { reason: CARD_NAME, respectFirstTurnProtection: false, isSacrifice: true, wirdGeloescht: true });
        }
        // `wiederbelebt` (Guardian Angel): das Opfer war besiegt und zählt — gelöscht wird es trotzdem.
        if (!(opfer?.defeated || opfer?.wiederbelebt) || opfer.opferErsetzt || opfer.blocked) continue;   // abgeprallt/ersetzt: nicht geopfert
        if (gs.result) return;
        if (await engine.deleteHero(e.physOwner, e.heroIdx, CARD_NAME, { skipAllDeadCheck: true })) {
          geloescht.push({ seite: e.physOwner, heroIdx: e.heroIdx, lebend: warLebend });
          if (warLebend) { summeMaxHp += maxHp; ereignis.held(); }
        }
      }
      });
      if (gs.result) return;
      if (geloescht.length === 0) { engine.sync(); return; }

      // ── Gewinn für den Nutzer ─────────────────────────────────
      const user = gs.players[hs]?.heroes?.[heroIdx];
      if (!user?.name) { engine.sync(); return; }
      const geopfert = geloescht.filter(g => g.lebend).length;     // nur LEBENDE Geopferte zählen für HP und Zonen
      let gewonnen = 0;
      if (geopfert > 0) {
        gewonnen = engine.increaseMaxHp(user, summeMaxHp, { sourceOwner: pi, source: CARD_NAME });
        engine.addIslandZones(hs, heroIdx, ZONEN_JE_HELD * geopfert, { voll: true });
        engine._broadcastEvent('play_zone_animation', { type: 'declare_winner_win', owner: hs, heroIdx, zoneSlot: -1, duration: 2600 });
      }
      engine.log('declare_the_winner', { player: gs.players[pi]?.username, hero: user.name, sacrificed: geopfert, deleted: geloescht.length, hp: gewonnen, zones: ZONEN_JE_HELD * geopfert });
      engine.sync();
      if (geopfert > 0) await engine._delay(PAUSE_SIEG_MS);

      // ── „You may then move any number of Creatures" ───────────
      const abgewehrt = new Set();   // Versetzen negiert (Warrior of Teocuilatl, Elusive Hind): jede Creature kommt genau einmal dran
      for (let runde = 0; runde < 64; runde++) {
        const kandidaten = zuruckgebliebene(engine, geloescht).filter(c => !abgewehrt.has(c.id) && freieZonen(engine, pi, hs, heroIdx, c).length > 0);
        if (kandidaten.length === 0) break;
        const ziele = kandidaten.map(c => {
          const seite = engine.physicalSide(c);
          return { id: `equip-${seite}-${c.heroIdx}-${c.zoneSlot}`, type: 'equip', owner: seite, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardName: c.name, cardInstance: c };
        });
        const wahl = await engine.promptEffectTarget(pi, ziele, {
          title: CARD_NAME, source: CARD_NAME,
          description: `You may move a Creature from the deleted Heroes' Support Zones to a free Support Zone of ${user.name}. Cancel when you are done.`,
          confirmLabel: 'Move', confirmClass: 'btn-success', cancellable: true,
          maxTotal: 1, minRequired: 1, previewCardName: CARD_NAME, dealsDamage: false,
        });
        if (!wahl || wahl.length === 0) break;                       // „may" / „any number": fertig
        const ziel = ziele.find(t => t.id === wahl[0]);
        const inst = ziel?.cardInstance;
        if (!inst) break;
        const zonen = freieZonen(engine, pi, hs, heroIdx, inst);
        if (zonen.length === 0) continue;
        let z = zonen[0];
        if (zonen.length > 1) {
          const zw = await ctx.promptZonePick(zonen, { title: CARD_NAME, description: `Choose a free Support Zone of ${user.name} for ${inst.name}.`, cancellable: true, previewCardName: inst.name, showCardLeft: user.name });
          if (!zw || typeof zw.slotIdx !== 'number') continue;       // abgebrochen: diese Kreatur bleibt, weitere Wahl
          z = zonen.find(x => x.heroIdx === zw.heroIdx && x.slotIdx === zw.slotIdx) || zonen[0];
        }
        if (!(await versetze(engine, pi, inst, hs, z.heroIdx, z.slotIdx))) abgewehrt.add(inst.id);
      }
      engine.sync();
    },
  },
};
