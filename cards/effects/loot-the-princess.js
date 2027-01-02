'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Loot the Princess"
//  Attack (Fighting Lv1, Normal), PP MSGB
//
//  „Choose a target and deal damage equal to the attacker's Attack stat to it. You may then choose any Artifact equipped or Spell attached to an opponent's Hero and
//   equip/attach it to the user."
//
//  ── ABLAUF ──────────────────────────────────────────────────────────────
//  1. Schlag wie Thieving Strike: Zielwahl (Held oder Creature, eigene wie gegnerische; abbrechbar — dann bleibt die Karte auf der Hand), Angriffs-Ankündigung
//     (`_fireAttackDeclare`), Ramm-Animation + Schnitt, Schaden = aktuelle ATK des Angreifers (`engine.actionDealDamage` / `actionDealCreatureDamage`).
//  2. „You may then choose …": danach — UNABHÄNGIG davon, ob Schaden ankam und wen der Schlag traf — darf der Nutzer die Beute nehmen. Die Wahl ist freiwillig
//     (Abbrechen = nichts nehmen; die Karte ist gespielt). Gibt es keine Beute, entfällt die Frage.
//  3. Beute = „any Artifact equipped or Spell attached to an opponent's Hero": (a) eine Ausrüstung (Artifact, Equipment) oder (b) ein angehängter Spell, der in einer Support
//     Zone eines Helden liegt, den ein GEGNER kontrolliert (`kontrolleurVonHeld`, auch ein vom Gegner übernommener eigener Held; ein von mir übernommener Gegnerheld zählt nicht).
//     Ob der Spell vom Gegner oder von mir selbst angehängt wurde, ist gleich — entscheidend ist der Träger. Ausgenommen (wie bei Treasure Theft / Inheritance Ceremony): verdeckte
//     Karten, Tokens, festgesetzte (`immovable`), Cardinal Beasts, als Equip angelegte Helden, Tempelunas Fee.
//  4. „equip/attach it to the user": nur Beute, die der Nutzer TRAGEN kann, steht zur Wahl — freie Basis-Support-Zone (versiegelte/gesperrte zählen nicht), Held ausrüstbar,
//     kartenseitige Grenzen (`canEquipToHero`: Crusader's-Artefakte nur an Cecilia, „höchstens eins je Held", Race Boats …). Alles andere steht ausgegraut in der Liste.
//  5. Umhängen über `engine.actionTransferAttachment`: Abgang beim alten Träger (Boni/Statusanhängsel gehen zurück: `attachmentMovedToHost`), Flug, Ankunft beim Nutzer,
//     Dauerwirkung neu, `onEquipLost`/`onEquipGained`, Equip-Fenster der Surprises mit dem NUTZER als Ausrüstendem. „Equip/attach" heißt hier UMHÄNGEN: nichts wird bezahlt, Einmal-
//     Wirkungen beim Anlegen feuern nicht neu (`_isMove`). Die Karte gehört weiter ihrem Besitzer (`originalOwner`): später abgelegt/gelöscht landet sie in DESSEN Ablage.
//  Nutzer („the user") = der angreifende Held; lebt er nach dem Schlag nicht mehr (Dornen, Konter …), entfällt der Diebstahl.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  Schlag wie Thieving Strike. Dann `play_zone_animation` `loot_snatch` (Pixelart, Client app-fx-85): am Platz der Beute greift ein schwarzer Handschuh aus Richtung des Diebes
//  zu, reißt die Karte an sich (Blitz, Funken) und trägt sie auf der Flugbahn der Engine zum Nutzer; dort `loot_stow` (Funkeln). Klänge in ZONE_ANIM_SFX; Log `loot_the_princess`.
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Nimmt die teuerste Beute; bei der Zonenwahl die erste freie.
// ═══════════════════════════════════════════

const { einmalJeAttack } = require('./_second-target-shared');
const { zusatzwahlZuerst } = require('./_hero-wahl-shared');
const { hasCardType, heroCanBeEquipped } = require('./_hooks');
const { istUmhaengbaresEquip, istAngelegtesArtefakt, darfAn, umhaengFreieZonen } = require('./_equip-shared');
const { ausgegrauteRestkarten } = require('./_target-dim-shared');

const CARD_NAME = 'Loot the Princess';
const TITEL_BEUTE = `${CARD_NAME} — Loot`;
const SNATCH_MS = 1900;         // Länge von `loot_snatch` (deckt sich mit der Animation im Client)
const SNATCH_VOR_MS = 520;      // bis die Hand zugegriffen hat, dann fliegt die Karte (Flug der Engine, 800 ms)

/** Current controller of a target resolved across steals / charms. */
function _targetControllerIdx(gs, target) {
  if (target.type === 'hero') {
    const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (!hero) return target.owner;
    return hero.charmedBy ?? hero.controlledBy ?? target.owner;
  }
  if (target.cardInstance) return target.cardInstance.controller ?? target.cardInstance.owner;
  return target.owner;
}

/** Ist `inst` Beute dieser Art (Equip-Artifact oder angehängter Spell) am Helden eines Gegners — ohne Rücksicht darauf, ob der Nutzer sie tragen kann? */
function istBeuteArt(engine, pi, inst) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  if (inst.counters?._cardinalImmune || inst.counters?._keinEquip || inst.counters?.immovable) return false;
  if (engine.isTokenCard(inst)) return false;
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  if (!cd || (hasCardType(cd, 'Creature') && !inst.counters?._moanaCreature)) return false;   // von Tempeste Moana erweckt: „also count as Creatures" — angelegt/angehängt bleiben sie
  const seite = engine.physicalSide(inst);
  const traeger = engine.gs.players[seite]?.heroes?.[inst.heroIdx];
  if (!traeger?.name || traeger.hp <= 0) return false;
  if (!engine.opponentsOf(pi).includes(engine.kontrolleurVonHeld(seite, inst.heroIdx))) return false;   // „an opponent's Hero"
  if (hasCardType(cd, 'Artifact') || inst.counters?.treatAsEquip) return istUmhaengbaresEquip(engine, inst) && istAngelegtesArtefakt(engine, inst);   // auch Heroes, die ausdrücklich als Equip zählen
  return hasCardType(cd, 'Spell');                                                                       // angehängter Spell
}

/** Ist `inst` Beute, die der Nutzer (Brettseite `hs`, Held `hi`) tragen kann? */
function istZiel(engine, pi, inst, hs, hi) {
  if (!istBeuteArt(engine, pi, inst)) return false;
  const nutzer = engine.gs.players[hs]?.heroes?.[hi];
  if (!nutzer?.name || nutzer.hp <= 0 || !heroCanBeEquipped(nutzer)) return false;
  if (engine.physicalSide(inst) === hs && inst.heroIdx === hi) return false;
  if (umhaengFreieZonen(engine, hs, hi, { cardName: inst.name, instId: inst.id }).length === 0) return false;
  return istUmhaengbaresEquip(engine, inst)
    ? darfAn(engine, inst, hs, hi, pi)
    : engine.canEquipCardToHero(inst.name, hs, hi, engine.ausruestOpts(inst));
}

function zielInstanzen(engine, pi, hs, hi) {
  return engine.cardInstances.filter(c => istZiel(engine, pi, c, hs, hi));
}

function zielObjekt(engine, inst) {
  const seite = engine.physicalSide(inst);
  return {
    id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
    owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name,
    cardInstance: inst, _cardInstance: inst,
  };
}

/** Grober Wert der Beute für die CPU (Kosten). */
function beuteWert(engine, t) {
  const cd = (t.cardInstance ? engine.getEffectiveCardData(t.cardInstance) : null) || engine._getCardDB()[t.cardName] || {};
  const stufe = t.cardInstance ? engine.aktuelleStufe(cd, engine.kontrolleurVon(t.cardInstance), { inst: t.cardInstance }) : engine.originalStufe(cd);   // aktuelle Stufe der Brettkarte
  return (cd.cost || 0) + (hasCardType(cd, 'Spell') ? stufe * 5 : 0);
}

/** Teil 2a — die Beute wählen (freiwillig). @returns {Promise<object|null>} gewählte Karteninstanz */
async function waehleBeute(engine, pi, hs, heroIdx, nutzer) {
  const gs = engine.gs;
  if (!nutzer?.name || nutzer.hp <= 0) return null;
  let insts = zielInstanzen(engine, pi, hs, heroIdx);
  if (insts.length === 0) return null;
  const echte = require('./_equip-stack-shared').gruppiereZiele(insts.map(i => zielObjekt(engine, i)));   // Darion: ein Ziel je Stapelplatz
  const gewaehlt = await engine.promptEffectTarget(pi, [...echte, ...ausgegrauteRestkarten(engine, echte)], {
    title: TITEL_BEUTE, source: CARD_NAME,
    description: `You may choose an Artifact equipped or a Spell attached to a Hero your opponent controls. ${nutzer.name} takes it.`,
    confirmLabel: '🫳 Loot!', confirmClass: 'btn-danger',
    maxTotal: 1, exclusiveTypes: true, maxPerType: { equip: 1 },
    cancellable: true,   // „you may": die Karte ist gespielt, Abbrechen = nichts nehmen
    keineTrefferwahl: true,   // Beute ist kein Trefferziel (Definitely not Andras wählte sie sonst selbst)
  });
  const id = Array.isArray(gewaehlt) ? gewaehlt[0] : gewaehlt;
  // Nach der Abfrage neu einsammeln — das Brett kann sich bewegt haben (Reaktionsfenster der Zielwahl).
  insts = zielInstanzen(engine, pi, hs, heroIdx);
  const gewaehltesZiel = id && insts.map(i => zielObjekt(engine, i)).find(z => z.id === id);
  const inst = gewaehltesZiel ? engine.stapelWahlFuer(gewaehltesZiel) : null;   // Darion: die gewählte Karte des Stapels
  delete gs._zielNegiertDurchSchutz;
  return inst || null;
}

/**
 * Teil 2 — die Beute. `hs` = Brettseite des Nutzers, `heroIdx` = sein Held, `pi` = der wirkende Spieler, `vorgewaehlt` = schon vor dem Schaden gewählt (Instanz oder null).
 * @returns {Promise<boolean>} true = etwas wurde umgehängt
 */
async function nimmBeute(engine, pi, hs, heroIdx, nutzer, vorgewaehlt) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps || !nutzer?.name || nutzer.hp <= 0) return false;
  const inst = vorgewaehlt !== undefined ? vorgewaehlt : await waehleBeute(engine, pi, hs, heroIdx, nutzer);
  if (!inst || !istZiel(engine, pi, inst, hs, heroIdx)) return false;
  const name = inst.name;
  const vonSeite = engine.physicalSide(inst);
  const vonHeldIdx = inst.heroIdx;
  const vonHeld = gs.players[vonSeite]?.heroes?.[vonHeldIdx];

  // ── 2. Zone des Nutzers ──
  const frei = umhaengFreieZonen(engine, hs, heroIdx, { cardName: name, instId: inst.id });
  if (frei.length === 0) { engine.log('loot_the_princess_fizzle', { player: ps.username }); engine.sync(); return false; }
  let slot = frei[0];
  if (frei.length > 1) {
    const zonen = frei.map(si => ({ id: `equip-${hs}-${heroIdx}-${si}`, type: 'equip', owner: hs, heroIdx, slotIdx: si, cardName: '' }));
    zonen.push({ id: `hero-${hs}-${heroIdx}`, type: 'hero', owner: hs, heroIdx, cardName: nutzer.name });
    const zid = await engine.promptEffectTarget(pi, zonen, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: `${CARD_NAME} — Place ${name}`,
      description: `Select a Support Zone to equip/attach ${name} to.`,
      confirmLabel: '🫳 Take it!', confirmClass: 'btn-info',
      cancellable: false,   // pflichtwahl: die Beute ist schon gewählt — nur noch der Platz beim Nutzer, die erste freie Zone gilt bei Zeitablauf
      greenSelect: true, exclusiveTypes: false, maxPerType: { hero: 1, equip: 1 },
    });
    const z = Array.isArray(zid) ? zid[0] : zid;
    const treffer = z && zonen.find(t => t.id === z);
    if (treffer?.type === 'equip') slot = treffer.slotIdx;
  }

  // ── 3. Der Diebstahl: Hand greift zu, Karte fliegt, Funkeln beim Nutzer ──
  const noch = engine.cardInstances.find(c => c.id === inst.id && c.zone === 'support');
  if (!noch || !istZiel(engine, pi, noch, hs, heroIdx)) { engine.log('loot_the_princess_fizzle', { player: ps.username }); engine.sync(); return false; }
  const freiJetzt = umhaengFreieZonen(engine, hs, heroIdx, { cardName: name, instId: inst.id });
  if (!freiJetzt.includes(slot)) slot = freiJetzt[0];
  // Defending the Gate / Cool Birthday Girl Monia VOR dem Griff fragen (der Umhängeweg fragt selbst; die Antwort gilt für den ganzen Effekt).
  if (await engine.supportKarteGeschuetzt(noch, CARD_NAME, pi)) { engine.log('loot_the_princess_blocked', { player: ps.username, card: name }); engine.sync(); return false; }
  engine._broadcastEvent('play_zone_animation', {
    type: 'loot_snatch', owner: vonSeite, heroIdx: vonHeldIdx, zoneSlot: noch.zoneSlot, duration: SNATCH_MS,
    nachOwner: hs, nachHeroIdx: heroIdx,
  });
  await engine._delay(SNATCH_VOR_MS);
  const ergebnis = await engine.actionTransferAttachment(noch, hs, heroIdx, slot, { sourceName: CARD_NAME, anleger: pi, kontrolleFuer: pi });   // `kontrolleFuer`: Mind Control bindet den Nutzer an seinen aktuellen Beherrscher
  if (ergebnis?.success) {
    engine.beuteSchweigt?.(noch);   // die Beute reagiert nicht auf denselben Schlag (Spielgestalter 23.12.2026)
    engine._broadcastEvent('play_zone_animation', { type: 'loot_stow', owner: hs, heroIdx, zoneSlot: -1, duration: 600 });
  }
  engine.log(ergebnis?.success ? 'loot_the_princess' : 'loot_the_princess_blocked', {
    player: ps.username, card: name, fromHero: vonHeld?.name || '?', toHero: nutzer.name,
    opponent: gs.players[engine.kontrolleurVonHeld(vonSeite, vonHeldIdx)]?.username || null,
  });
  engine.sync();
  return !!ergebnis?.success;
}

module.exports = {
  /** Unter der Schadenssperre (`ps.damageLocked`) bleibt „You may then choose …": spielbar mit 0 Schaden (Spielgestalter 2.1.2027), solange der Nutzer etwas nehmen könnte. */
  canPlayWithHero(gs, pi, heroIdx, _cd, engine) {
    if (!engine || !gs.players[pi]?.damageLocked) return true;
    return zielInstanzen(engine, pi, engine.heldSeiteFuer(pi, heroIdx), heroIdx).length > 0;
  },
  // Entkoppeltes Zauberbild (CARD_API): wird die Attack NEGIERT, laeuft der Effekt-Rumpf nie — die Engine spielt dann dieses Bild.
  spellVisual: { impact: { type: 'quick_slash' }, impactMs: 260 },

  // Zielwahl-Karte (Blinded-Sperre, s. _hooks.js). Boris sperrt sie nicht: es wird Ausrüstung/Anhängsel umgehängt, keine Handkarte gestohlen (wie Treasure Theft).
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).

  _nimmBeute: nimmBeute,   // Test-Zugang
  _zielInstanzen: zielInstanzen,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const hs = ctx.cardHeroOwner ?? pi;                       // Brettseite des Angreifers (übernommener Held: beim Gegner)
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || gs.players[hs]?.heroes?.[heroIdx];   // geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;

      const atk = hero.atk || 0;

      // ── 1. Der Schlag ──
      const spaetereWahl = () => zielInstanzen(engine, pi, hs, heroIdx).length > 0;
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: atk,
        title: CARD_NAME,
        description: `Deal ${atk} damage (current ATK) to a target.`,
        confirmLabel: `🗡️ Loot! (${atk})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => !(t.type === 'hero' && t.owner === hs && t.heroIdx === heroIdx),
        spaetereWahl,
      });
      if (!target) return;
      const zusatz = await zusatzwahlZuerst(ctx, target, spaetereWahl, () => (einmalJeAttack(ctx, 'beute') ? waehleBeute(engine, pi, hs, heroIdx, hero) : null), { damageType: 'attack' });
      if (zusatz?.negiert) return;

      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;
      const impactSlot = target.type === 'hero' ? -1 : target.slotIdx;

      const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: hs, usesHeroAtk: true };
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, () => hero.atk || 0);

      engine._broadcastEvent('play_ram_animation', {
        sourceOwner: hs, sourceHeroIdx: heroIdx,
        targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx,
        targetZoneSlot: tgtZoneSlot,
        cardName: hero.name, duration: 600, eigenerTon: true,   // Dash-Ton immer hörbar (Client: ohne Sammelkategorie)
      });
      await engine._delay(80);
      engine._broadcastEvent('play_zone_animation', {
        type: 'quick_slash', owner: tgtOwner,
        heroIdx: tgtHeroIdx, zoneSlot: impactSlot,
      });
      await engine._delay(100);

      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) await engine.actionDealDamage(attackSource, tgtHero, finalDmg, 'attack');
      } else if (target.type === 'equip' || target.cardInstance) {
        const inst = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === tgtOwner && c.zone === 'support' && c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx);
        if (inst) {
          await engine.actionDealCreatureDamage(attackSource, inst, finalDmg, 'attack', { sourceOwner: pi, canBeNegated: true });
        }
      }
      await engine._delay(300);

      engine.log('loot_the_princess_hit', { player: ps.username, hero: hero.name, target: target.cardName, controlledByOpp: _targetControllerIdx(gs, target) !== pi });

      // ── 2. Die Beute („you may then choose") ──
      if (zusatz) await nimmBeute(engine, pi, hs, heroIdx, hero, zusatz.wahl);
      else if (einmalJeAttack(ctx, 'beute')) await nimmBeute(engine, pi, hs, heroIdx, hero);
      engine.sync();
    },
  },

  /** CPU: die wertvollste Beute; bei der Zonenwahl die erste freie. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const { validTargets, config } = promptData || {};
    const titel = config?.title || '';
    if ((titel !== TITEL_BEUTE && !titel.startsWith(`${CARD_NAME} — Place`)) || !Array.isArray(validTargets)) return undefined;
    const frei = validTargets.filter(t => !t.ineligible);
    if (frei.length === 0) return [];
    if (titel !== TITEL_BEUTE) return [frei[0].id];
    let best = frei[0], bestV = -Infinity;
    for (const t of frei) { const v = beuteWert(engine, t); if (v > bestV) { bestV = v; best = t; } }
    return [best.id];
  },
};
