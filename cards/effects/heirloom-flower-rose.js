// ═══════════════════════════════════════════
//  CARD EFFECT: "Heirloom Flower Rose"
//  Artifact (Equipment, Cost 8) — Archetype "Heirloom Flowers", PP MBS1
//
//  „Whenever a Hero you control takes any damage while this card is equipped to a Hero, place 1 Bloom Counter onto this card. If there are ever 4 or more Bloom Counters on this
//   card, both players choose one of their Heroes with HP less than their max HP, if possible, and heal their HP fully, then this card is sent to the discard pile. This effect
//   can only gain a counter once per turn per Hero hit. Whenever any Hero you control is hit by an opponent's Attack, Spell, or Creature effect, deal damage equal to 40 times
//   the number of Bloom Counters on this card to the attacker."
//
//  ── ZWEI AUSLÖSER, EINE REIHENFOLGE (Spielgestalter 19.12.2026) ──────────────────────────────────
//    Auslöser → Counter auflegen → bei 4+ Countern: Abschluss (Vollheilung, Karte in die Ablage) und ABBRUCH → sonst der skalierende Effekt (Dornen), falls DESSEN Auslöser erfüllt ist.
//  • COUNTER-Auslöser: ein Held, den du kontrollierst, NIMMT Schaden (`afterDamage` mit gelandetem Schaden > 0; jede Quelle, auch Gift/Brand/eigener Schaden), je Zug und Held höchstens einmal.
//  • DORNEN-Auslöser: ein Held, den du kontrollierst, wird von einem Attack-, Spell- oder Creature-Effekt des GEGNERS GETROFFEN — Schaden ist nicht nötig (Debuffs, Status, Anhängsel, Buffs
//    zählen), Statusschaden (Gift/Brand-Ticks), Helden-/Artefakt-/Trank-Effekte nicht (`isAttackSpellOrCreatureSource`). Zwei Wege, ein Treffer = einmal Dornen (Zähler je Rose und Held: `vorgemerkt`/`gefeuert`;
//    `engine._currentEffectSource` taugt nicht — in einem Hook ist es der Zuhörer selbst):
//      – TREFFER MIT SCHADEN: in `afterDamage` — erst der Counter, dann die Dornen mit dem NEUEN Stand (die Reihenfolge der Regel);
//      – TREFFER OHNE SCHADEN: das Nach-Fenster der Engine (`isPostTargetBoardNachReaktion`, `affectFenster`: nach allen Reaktionen, negierte/umgelenkte Treffer zählen nicht) merkt den Treffer
//        vor; am Ende der Auflösung (`afterSpellResolved`/`afterCreatureEffect`/`onAnyActionResolved`) feuern die Dornen mit dem aktuellen Stand, wenn der Held nicht schon in `afterDamage` dran war.
//  • Dornen: Schaden = 40 × Counter an den ANGREIFER — der handelnde Held (Attack/Spell) oder die Kreatur (Creature-Effekt; `resolveAttacker`); Schadensart `other` (Effekt einer aufliegenden
//    Karte: kein Guss, keine Attack — löst weder Anti Magic noch weitere Dornen aus). Bild: `heirloom_thorns` am Angreifer (app-fx-131).
//  • Abschluss: Zugspieler zuerst, dann die übrigen: jeder Spieler wählt EINEN seiner Helden mit HP unter dem Maximum (nur einer in Frage: automatisch) und heilt ihn voll
//    (`actionHealHero`; Heilsperren gelten); Bild `heirloom_petals` (Regen roter Rosenblätter) um die geheilten Helden. Die Wahl trägt `isHealing`: die CPU wählt über ihr gelerntes Heil-Modell
//    (Entscheidungs-Kanal „heal", Zielwahl nach Absicht), nicht über eine feste Regel.
//  • Anzeige: Blüten-Plakette (`bloomCounter`, app-fx-96) wie die Bomb Counter.
// ═══════════════════════════════════════════

const { isAttackSpellOrCreatureSource, resolveAttacker } = require('./_hooks');

const CARD_NAME = 'Heirloom Flower Rose';
const { bullen } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)
const { Merker } = require('./_gedaechtnis');
const SCHWELLE = 4;
const DORN_JE_COUNTER = 40;
const DORNEN_MS = 1000;    // = GESAMT_MS von `heirloom_thorns` (app-fx-131)
const BLAETTER_MS = 1700;  // = GESAMT_MS von `heirloom_petals`
const DORNEN_TREFFER_MS = 520;

/** Dedupe „ein Treffer = einmal Dornen": ZWEI Wege melden denselben Treffer (`afterDamage` bei Schaden, Nach-Fenster bei jedem Treffer). Eine Auflösung ist NICHT über `engine._currentEffectSource`
 *  zu erkennen — dort steht während eines Hooks der Zuhörer selbst (je Aufruf ein neues Objekt). Darum zählen wir je Rose und Held: `vorgemerkt` = vom Nach-Fenster gemeldete, noch nicht
 *  gefeuerte Treffer; `gefeuert` = in `afterDamage` gefeuerte Treffer, deren Nach-Fenster-Meldung noch aussteht (Reihenfolge der beiden Wege ist so egal). Beides leert `leere` am Ende der Auflösung. */
const gefeuert = new Merker();
/** „Einmal pro Zug und Held": gezählt am Held in diesem Zug. */
const gezaehlt = new Merker();
/** Vorgemerkte Treffer ohne Schaden je Rose. */
const vorgemerkt = new Merker();

/** Kontrolleur der Rose: der ihres Trägers — am übernommenen Hero wirkt sie für dessen neuen Kontrolleur. */
const ctrl = (engine, inst) => engine.effektiveSeiten(inst).controller ?? inst.owner;

/** Ist `hero` (Brettseite aus dem Objekt) ein Held, den der Kontrolleur der Rose kontrolliert? */
function meinHeld(engine, inst, hero) {
  if (!hero?.name) return null;
  const seite = engine._findHeroOwner(hero);
  if (!(seite >= 0)) return null;
  if (engine.heroSideOf(seite, hero) !== ctrl(engine, inst)) return null;
  return { seite, heroIdx: engine.gs.players[seite].heroes.indexOf(hero), hero };
}

function quelleObjekt(engine, inst) {
  return { name: CARD_NAME, owner: ctrl(engine, inst), controller: ctrl(engine, inst), heroIdx: -1 };   // Artifact-Schaden „im luftleeren Raum" wie Book of Doom, nicht der Schaden des Trägers (Spielgestalter 25.12.2026, Nr. 112)
}

/** Qualifiziert die Quelle als „Attack, Spell or Creature effect" des GEGNERS? */
function gegnerischeQuelle(engine, inst, source, damageType) {
  if (!source || typeof source !== 'object') return false;
  const so = source.controller ?? source.owner ?? source.sourceOwner;
  if (!(typeof so === 'number' && so >= 0) || so === ctrl(engine, inst)) return false;
  // Treffer ohne Schaden (Curse, Polymorph …) reichen die Karteninstanz selbst als Quelle: Name und Instanz so benennen, wie die Prüfung sie liest.
  return isAttackSpellOrCreatureSource(engine, { ...source, cardName: source.cardName ?? source.name, cardInstance: source.cardInstance ?? (source.id != null && source.zone ? source : undefined), damageType: damageType ?? source.damageType });
}

/** Die Dornen: 40 × Counter an den Angreifer (ein Aufruf = ein Treffer; die Doppelmeldung verhindern `meldeTreffer`/`vorgemerkt`). */
async function dornen(engine, inst, source, damageType) {
  if (!inst.counters || inst.counters._ende) return;
  if (!gegnerischeQuelle(engine, inst, source, damageType)) return;
  const anzahl = inst.counters.bloomCounter || 0;
  if (anzahl < 1) return;
  const info = { ...source, damageType: damageType ?? source.damageType };
  const angreifer = resolveAttacker(engine, info);
  if (!angreifer) return;
  const schaden = DORN_JE_COUNTER * anzahl;
  const q = quelleObjekt(engine, inst);
  const ziel = angreifer.kreatur
    ? { owner: engine.physicalSide(angreifer.kreatur), heroIdx: angreifer.kreatur.heroIdx, zoneSlot: angreifer.kreatur.zoneSlot }
    : { owner: angreifer.owner, heroIdx: angreifer.heroIdx, zoneSlot: -1 };
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: ctrl(engine, inst) });
  engine._broadcastEvent('play_zone_animation', { type: 'heirloom_thorns', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.zoneSlot, duration: DORNEN_MS });
  await engine._delay(DORNEN_TREFFER_MS);
  if (angreifer.kreatur) {
    if (angreifer.kreatur.zone === 'support') await engine.actionDealCreatureDamage(q, angreifer.kreatur, schaden, 'other', { sourceOwner: ctrl(engine, inst) });
  } else if (angreifer.held?.hp > 0) {
    await engine.actionDealDamage(q, angreifer.held, schaden, 'other');
  }
  engine.log('heirloom_rose_thorns', { player: engine.gs.players[ctrl(engine, inst)]?.username, damage: schaden, counters: anzahl });
  engine.sync();
  await engine._delay(Math.max(0, DORNEN_MS - DORNEN_TREFFER_MS - 200));
}

/** Der Abschluss bei 4+ Countern: je Spieler (Zugspieler zuerst) ein Held voll heilen, dann die Karte in die Ablage. */
async function abschluss(engine, inst) {
  const gs = engine.gs;
  inst.counters._ende = true;
  const n = gs.players.length;
  const erster = Number.isInteger(gs.activePlayer) ? gs.activePlayer : 0;
  const q = quelleObjekt(engine, inst);
  engine.log('heirloom_rose_finish', { player: gs.players[ctrl(engine, inst)]?.username, counters: inst.counters.bloomCounter });
  for (let k = 0; k < n; k++) {
    const pi = (erster + k) % n;
    if (!gs.players[pi]) continue;
    const kandidaten = engine.heroesControlledBy(pi)
      .filter(({ hero, physOwner, heroIdx }) => hero.hp > 0 && hero.hp < (hero.maxHp ?? hero.hp) && !engine.heldUnwaehlbar(physOwner, heroIdx))   // Jack nach einem Hero-Kill (Entscheidung 170)
      .map(c => ({ ...c, id: `hero-${c.physOwner}-${c.heroIdx}`, zoneSlot: -1 }));
    for (const t of bullen(engine, pi)) {   // zählt auch als Hero
      if (engine.creatureCurrentHp(t.cardInstance) < engine.kreaturMaxHp(t.cardInstance)) kandidaten.push({ physOwner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.slotIdx, id: t.id, ziel: t, bull: t.cardInstance });
    }
    if (kandidaten.length === 0) continue;
    let wahl = kandidaten[0];
    if (kandidaten.length > 1) {
      const ziele = kandidaten.map(c => c.ziel || { id: c.id, type: 'hero', owner: c.physOwner, heroIdx: c.heroIdx, cardName: c.hero.name });
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME,
        description: 'Choose one of your Heroes with HP less than its max HP. Its HP are fully healed.',
        confirmLabel: 'Heal!', confirmClass: 'btn-success',
        cancellable: false, maxTotal: 1, minRequired: 1, greenSelect: true, isHealing: true,
        previewCardName: CARD_NAME,
      });
      const id = Array.isArray(ids) ? ids[0] : ids;
      wahl = kandidaten.find(c => c.id === id) || kandidaten[0];
    }
    engine._broadcastEvent('play_zone_animation', { type: 'heirloom_petals', owner: wahl.physOwner, heroIdx: wahl.heroIdx, zoneSlot: wahl.zoneSlot, duration: BLAETTER_MS });
    await engine._delay(650);
    const fehlt = wahl.bull ? engine.kreaturMaxHp(wahl.bull) - engine.creatureCurrentHp(wahl.bull) : (wahl.hero.maxHp ?? wahl.hero.hp) - wahl.hero.hp;
    if (wahl.bull) { if (fehlt > 0) await engine.actionHealCreature({ ...q, owner: pi, controller: pi }, wahl.bull, fehlt); }
    else if (fehlt > 0) await engine.actionHealHero({ ...q, owner: pi, controller: pi }, wahl.hero, fehlt);
    engine.sync();
    await engine._delay(BLAETTER_MS - 650 - 200);
  }
  if (inst.zone === 'support') await engine.sendBoardCardToDiscard(inst, { flightStyle: 'welken', source: q, sourceName: CARD_NAME, sourceOwner: ctrl(engine, inst) });
  if (inst.counters) delete inst.counters._ende;
  engine.sync();
}

/** Counter-Schritt für einen Schadenstreffer: legt höchstens einen Counter je Zug und Held. @returns {boolean} true = 4+ erreicht, Abschluss lief (Abbruch). */
async function zaehleSchaden(engine, inst, m) {
  const gs = engine.gs;
  let rec = gezaehlt.get(inst);
  if (!rec || rec.turn !== gs.turn) { rec = { turn: gs.turn, helden: new Set() }; gezaehlt.set(inst, rec); }
  const key = `${m.seite}-${m.heroIdx}`;
  if (rec.helden.has(key)) return false;
  rec.helden.add(key);
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: ctrl(engine, inst) });
  inst.counters.bloomCounter = (inst.counters.bloomCounter || 0) + 1;
  engine.log('heirloom_counter', { card: CARD_NAME, counters: inst.counters.bloomCounter, hero: m.hero.name });
  engine.sync();
  await engine._delay(300);
  if (inst.counters.bloomCounter >= SCHWELLE) { await abschluss(engine, inst); return true; }
  return false;
}

/** Vorgemerkte Treffer ohne Schaden abarbeiten (Ende einer Auflösung). */
async function leere(ctx) {
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support') return;
  gefeuert.delete(inst);   // Ende der Auflösung: offene „schon gefeuert"-Marken verfallen
  const liste = vorgemerkt.get(inst);
  if (!liste || liste.length === 0) return;
  vorgemerkt.set(inst, []);
  const engine = ctx._engine;
  for (const e of liste) {
    const m = meinHeld(engine, inst, e.hero);
    if (!m || m.hero.hp <= 0) continue;
    await dornen(engine, inst, e.source, e.damageType);
  }
}

module.exports = {
  activeIn: ['support'],
  bypassDeadHeroFilter: true,   // stirbt der Träger am Treffer, wirkt die Rose für diesen Treffer noch (Counter, Dornen, Abschluss; Spielgestalter 22.12.2026)
  // Puzzle-Editor: Bloom Counter per Klick auf die Karte (0–3; bei 4 welkt sie sofort, deshalb nie als Ausgangszustand).
  puzzleCounters: [{ key: 'bloomCounter', label: 'Bloom Counters', icon: '🌹', max: 3 }],

  // ── Nach-Fenster der Engine: Treffer, die der Effekt WIRKLICH landet (nicht negiert/umgelenkt), auch ohne Schaden ──
  isPostTargetBoardNachReaktion: true,
  affectFenster: true,
  postTargetBoardNachCondition(gs, pi, engine, targets, source, inst, info) {
    if (pi !== ctrl(engine, inst) || inst.counters?._ende) return false;
    if (!gegnerischeQuelle(engine, inst, source, info?.damageType)) return false;
    return targets.some(t => t.type === 'hero' && meinHeld(engine, inst, gs.players[t.owner]?.heroes?.[t.heroIdx]));
  },
  async postTargetBoardNachResolve(engine, pi, targets, source, inst, info) {
    const liste = vorgemerkt.get(inst) || [];
    const schon = gefeuert.get(inst);
    for (const t of targets) {
      if (t.type !== 'hero') continue;
      const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
      if (!meinHeld(engine, inst, hero)) continue;
      if (schon?.get(hero) > 0) { schon.set(hero, schon.get(hero) - 1); continue; }   // `afterDamage` hat diesen Treffer schon bedient
      liste.push({ hero, source, damageType: info?.damageType });
    }
    vorgemerkt.set(inst, liste);
  },

  hooks: {
    // Treffer mit Schaden (und „ohne Schaden"-Attacks, Betrag 0): erst der Counter, dann die Dornen.
    afterDamage: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.counters?._ende) return;
      const engine = ctx._engine;
      const m = meinHeld(engine, inst, ctx.target);
      if (!m) return;
      const dealt = ctx.realDealt ?? ctx.amount ?? 0;
      if (dealt > 0 && await zaehleSchaden(engine, inst, m)) return;   // 4+: Abschluss, Abbruch
      if (m.hero.hp <= 0 && !(dealt > 0)) return;
      if (!gegnerischeQuelle(engine, inst, ctx.source, ctx.type)) return;
      // Dieser Treffer wird hier bedient: eine schon vorgemerkte Nach-Fenster-Meldung desselben Helden entfällt, sonst merken wir uns, dass die Meldung noch kommt.
      const liste = vorgemerkt.get(inst);
      const i = liste ? liste.findIndex(e => e.hero === m.hero) : -1;
      if (i >= 0) liste.splice(i, 1);
      else { let g = gefeuert.get(inst); if (!g) { g = new Map(); gefeuert.set(inst, g); } g.set(m.hero, (g.get(m.hero) || 0) + 1); }
      await dornen(engine, inst, ctx.source, ctx.type);
    },
    afterSpellResolved: leere,
    afterCreatureEffect: leere,
    onAnyActionResolved: leere,
  },
};
