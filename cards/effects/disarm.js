'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Disarm"
//  Spell (Decay Magic + Magic Arts Lv1, Normal)
//
//  „Choose any number of Artifacts equipped to one Hero (at least 1) and delete them. This counts as an additional Action."
//
//  ── VORGABE 11.10. ──────────────────────────────────────────────────────
//  Bisher eine Fighting-Attack-Surprise („Activate this Surprise when the user is chosen by an Attack …"); jetzt ein gewöhnlicher Spell mit den Schulen
//  Decay Magic + Magic Arts (Stufenanforderung wie bei jedem Zwei-Schulen-Zauber: die Summe beider Schulen, hier mindestens 1) und neuem Effekt.
//  Die Kartendaten (`data/cards.json`): `cardType: "Spell"`, `subtype: "Normal"`.
//
//  ── ZIEL: EIN HELD, MINDESTENS EIN ARTEFAKT ─────────────────────────────
//  „One Hero" — BEIDE Seiten, auch der eigene Held und ein übernommener (die Brettseite entscheidet, nicht der Kontrolleur). Zuerst der Held (nur Helden mit
//  mindestens einem löschbaren Artefakt stehen zur Wahl; gibt es nur einen, entfällt die Frage), dann die Artefakte: mindestens 1, höchstens alle. Abbruch
//  an einer der beiden Stellen bringt die Karte zurück auf die Hand (`gs._spellCancelled`). Ohne ausgerüstetes Artefakt irgendwo ist die Karte grau
//  (`spellPlayCondition`).
//  „Artifacts equipped": Artefakt-Karten, die in der Support Zone als Ausrüstung zählen (`isEquipInZone`). Nicht gewählt werden können unbewegliche
//  Karten (`immovable`) und Cardinal Beasts.
//  AUSGEGRAUT (Als Vorgabe 12.10.): beide Fragen zeigen alles Übrige — Helden ohne löschbares Artefakt, Ausrüstung, Kreaturen — ausgegraut statt unangetastet
//  (`ausgegrauteRestkarten`, `_target-dim-shared.js`), sonst klickt man intuitiv zuerst auf die Equips.
//
//  ── LÖSCHEN, NICHT ABWERFEN ─────────────────────────────────────────────
//  „Delete" = `actionMoveCard(… 'deleted' …)`: die Karte geht in den Deleted Pile ihres URSPRÜNGLICHEN Besitzers (Gegenstück zu `sendBoardCardToDiscard`);
//  `onCardLeaveZone` läuft dabei wie bei jedem Abgang, ein Equip nimmt also seinen Bonus vom Helden. Was an einer Schutzklausel hängenbleibt (immovable,
//  Cardinal-Immunität), verlässt die Zone nicht und zählt nicht.
//
//  ── ZUSATZAKTION ────────────────────────────────────────────────────────
//  „This counts as an additional Action" ohne Bedingung: `inherentAction: true`.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `disarm_snap` (Pixelart, ANIM_REGISTRY, Brett-Animation mit allen gewählten Artefakten als Ziel): ein violett-grüner Ring zieht sich um
//  jedes Artefakt zusammen, schnappt zu, die Karte zerfällt in Pixelsplitter. Klänge in ZONE_ANIM_SFX; Log `disarm`.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { ausgegrauteRestkarten } = require('./_target-dim-shared');
const { waehleMehrere } = require('./_equip-stack-shared');

const CARD_NAME = 'Disarm';
const DAUER_MS = 1100;       // Länge der Animation (deckt sich mit `disarm_snap` im Client)
const SCHNAPP_MS = 520;      // der Ring schnappt bei ~420 ms zu (+100 ms Einbau-Versatz des Clients)
const NACH_MS = 380;         // Splitter noch ein Stück fliegen lassen, bevor der Zauber endet

/** Alle an diesem Helden ausgerüsteten, löschbaren Artefakte (Brettseite `seite`). */
function ausruestungAm(engine, seite, heroIdx) {
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support') continue;
    if (inst.owner !== seite || inst.heroIdx !== heroIdx) continue;
    if (inst.faceDown) continue;
    if (inst.counters?.immovable || inst.counters?._cardinalImmune) continue;
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
    if (!engine.istEquipArtifact(inst) && !(cd && hasCardType(cd, 'Artifact') && engine.isEquipInZone(inst.name, inst))) continue;   // auch ein als Artifact angelegter Hero
    out.push(inst);
  }
  return out;
}

/** Alle Helden beider Seiten mit mindestens einem löschbaren Artefakt. */
function heldenMitAusruestung(engine) {
  const out = [];
  const gs = engine.gs;
  for (let seite = 0; seite < (gs.players || []).length; seite++) {
    const ps = gs.players[seite];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name) continue;
      const eq = ausruestungAm(engine, seite, hi);
      if (eq.length > 0) out.push({ seite, heroIdx: hi, hero, ausruestung: eq });
    }
  }
  return out;
}

/** Ziele der Artefakt-Wahl: ein Ziel je PLATZ. Ein Equip-Stapel (Darion) ist ein Platz mit mehreren Karten: welche gemeint sind, klaert danach `waehleMehrere`. */
function artefaktZiele(ausruestung) {
  const proPlatz = new Map();
  for (const inst of ausruestung) { if (!proPlatz.has(inst.zoneSlot)) proPlatz.set(inst.zoneSlot, []); proPlatz.get(inst.zoneSlot).push(inst); }
  return [...proPlatz.values()].map(insts => {
    const z = ausruestungsZiel(insts[insts.length - 1]);
    if (insts.length > 1) { z._eigeneStapelWahl = true; Object.defineProperty(z, '_stapelInsts', { value: insts, enumerable: false }); }   // nicht enumerierbar: geht nicht mit an den Client
    return z;
  });
}

function ausruestungsZiel(inst) {
  return {
    id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
    owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name,
    cardInstance: inst, _cardInstance: inst,
  };
}

module.exports = {
  // Blinded: nur eigene Ziele — ohne eigenen Hero mit löschbarem Artifact grau.
  requiresTarget: true,
  blindedEigeneZiele: ({ engine, pi }) => heldenMitAusruestung(engine).some(e => engine.heroSideOf(e.seite, e.hero) === pi),
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).

  // „This counts as an additional Action" — immer.
  inherentAction: true,

  /** Grau, solange nirgends ein löschbares Artefakt ausgerüstet ist. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return heldenMitAusruestung(engine).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const heroSeite = ctx.cardHeroOwner ?? pi;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || gs.players[heroSeite]?.heroes?.[heroIdx];
      if (!ps || !hero?.name || engine.wirkerBesiegt(hero)) { gs._spellCancelled = true; return; }

      // ── 1. Der Held ──
      const helden = heldenMitAusruestung(engine);
      if (helden.length === 0) { gs._spellCancelled = true; return; }
      // Auch der einzige mögliche Held wird GEWÄHLT: nur die Zielwahl öffnet die Fenster „when this Hero is chosen" (Glass Wall, Create Secret Room).
      const heldZiele = helden.map(h => ({
        id: `hero-${h.seite}-${h.heroIdx}`, type: 'hero', owner: h.seite, heroIdx: h.heroIdx, cardName: h.hero.name,
      }));
      // Alles andere (Ausrüstung, Kreaturen, Helden ohne löschbares Artefakt) steht AUSGEGRAUT in der Liste — sonst klickt man intuitiv erst auf die Equips.
      const heldWahl = await engine.promptEffectTarget(pi, [...heldZiele, ...ausgegrauteRestkarten(engine, heldZiele)], {
        title: CARD_NAME, source: CARD_NAME,
        description: 'Choose a Hero. You then choose any number of Artifacts equipped to it to delete.',
        confirmLabel: '🗡️ This Hero!', confirmClass: 'btn-danger',
        maxTotal: 1, exclusiveTypes: true, maxPerType: { hero: 1 },
        cancellable: true,
        nurWahl: true,   // der Hero wird gewählt (Glass Wall …), aber nicht betroffen (Castling, Divine Gift of Rain … bleiben aus, Nr. 132) und kein Ziel im Sinn von „hits": Firework Cannon löst aus, The White Eye nicht (Entscheidung 143, Spielgestalter 26.12.2026)
      });
      const heldId = Array.isArray(heldWahl) ? heldWahl[0] : heldWahl;
      const gewaehlterHeld = heldId && heldZiele.find(z => z.id === heldId);
      if (!gewaehlterHeld) { gs._spellCancelled = true; return; }
      const wahl = helden.find(h => h.seite === gewaehlterHeld.owner && h.heroIdx === gewaehlterHeld.heroIdx);
      if (!wahl) { gs._spellCancelled = true; return; }

      // ── 2. Die Artefakte (mindestens 1) ──
      const ausruestung = ausruestungAm(engine, wahl.seite, wahl.heroIdx);
      if (ausruestung.length === 0) { gs._spellCancelled = true; return; }
      const artZiele = artefaktZiele(ausruestung);
      const gewaehlt = await engine.promptEffectTarget(pi, [...artZiele, ...ausgegrauteRestkarten(engine, artZiele)], {
        title: CARD_NAME, source: CARD_NAME,
        description: `Choose any number of Artifacts equipped to ${wahl.hero.name} (at least 1) to delete.`,
        confirmLabel: '🗑️ Delete!', confirmClass: 'btn-danger',
        minRequired: 1, maxTotal: artZiele.length,
        exclusiveTypes: true, maxPerType: { equip: artZiele.length },
        alwaysConfirmable: false,
        cancellable: true,
      });
      const ids = Array.isArray(gewaehlt) ? gewaehlt : (gewaehlt ? [gewaehlt] : []);
      // Nach der Abfrage neu einsammeln — das Brett kann sich bewegt haben.
      const frisch = artefaktZiele(ausruestungAm(engine, wahl.seite, wahl.heroIdx));
      let treffer = ids.map(id => frisch.find(z => z.id === id)).filter(z => z?.cardInstance);
      if (treffer.length === 0) { gs._spellCancelled = true; return; }

      // Betroffen sind nur die Artifacts, nicht ihr Träger: Resistance fängt nichts ab, Stellan und Charm of Balance lösen nicht aus (Nr. 132, Spielgestalter 25.12.2026).

      // Darion: ein gewaehlter Equip-Stapel ist EIN Platz — „any number" gilt auch darin: Karte fuer Karte waehlen (die erste ist Pflicht, danach „Done").
      const einzelne = [];
      for (const z of treffer) {
        if (!z._stapelInsts) { einzelne.push(z); continue; }
        const insts = z._stapelInsts.filter(i => i.zone === 'support');
        const karten = await waehleMehrere(engine, pi, insts, { title: CARD_NAME, description: 'These Artifacts share one Support Zone — choose which ones to delete.' });
        for (const inst of karten) einzelne.push({ ...ausruestungsZiel(inst), cardInstance: inst, _cardInstance: inst });
      }
      treffer = einzelne;
      if (treffer.length === 0) { gs._spellCancelled = true; return; }

      // ── Bild: Ring um jedes Artefakt, Zerfall ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'disarm_snap', zoneType: 'board', owner: wahl.seite, heroIdx: -1, zoneSlot: -1, duration: DAUER_MS,
        targets: treffer.map(z => ({ owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.slotIdx, cardName: z.cardName })),
        originOwner: heroSeite, originHeroIdx: heroIdx, originZoneSlot: -1,
      });
      await engine._delay(SCHNAPP_MS);

      // ── Löschen ──
      const quelle = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: heroSeite };
      const geloescht = [];
      await engine.gemeinsamerAbgang(treffer.map(z => z.cardInstance), async () => {
      for (const z of treffer) {
        const inst = z.cardInstance;
        if (inst.zone !== 'support') continue;
        const vorher = inst.zone;
        const seite = inst.owner;
        const ziel = inst.originalOwner ?? seite;
        engine._broadcastEvent('play_pile_transfer', {
          owner: seite, cardName: inst.name, from: 'support', to: 'deleted',
          fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot,
          ...(ziel !== seite ? { fromOwner: seite, toOwner: ziel } : {}),
        });
        await engine.actionMoveCard(inst, 'deleted', -1, -1, { source: quelle, sourceName: CARD_NAME, sourceOwner: pi });
        if (vorher === 'support' && inst.zone !== 'support') geloescht.push(inst.name);
      }
      });
      engine.log('disarm', {
        player: ps.username, hero: wahl.hero.name, cards: geloescht,
      });
      engine.sync();
      await engine._delay(NACH_MS);
    },
  },

  /** CPU: Gegnerische Ausrüstung zuerst (alle Artefakte des Helden mit der meisten), eigene nie. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    const { validTargets, config, playerIdx } = promptData || {};
    if (config?.title !== CARD_NAME || !Array.isArray(validTargets)) return undefined;
    const frei = validTargets.filter(t => !t.ineligible);
    const fremd = (t) => engine.gs.players[t.owner] && t.owner !== playerIdx;
    // Heldenwahl: der Gegnerheld mit den wertvollsten Artefakten.
    const helden = frei.filter(t => t.type === 'hero');
    if (helden.length > 0) {
      const anzahl = (t) => ausruestungAm(engine, t.owner, t.heroIdx).reduce((k, x) => k + require('./_ertragsbuch').verlust(engine, x), 0);   // Ertragsbuch
      const feind = helden.filter(fremd).sort((a, b) => anzahl(b) - anzahl(a));
      return feind.length > 0 ? [feind[0].id] : [];   // nur eigene Helden zur Wahl: abbrechen
    }
    const equips = frei.filter(t => t.type === 'equip');
    if (equips.length === 0) return [];
    return equips.every(t => !fremd(t)) ? [] : equips.map(t => t.id);
  },
};
