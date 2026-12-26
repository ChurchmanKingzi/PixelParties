'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Sparrow, the Bumbling Buffoon"
//  Hero — 400 HP / 60 ATK (Alchemy + Stealth)
//
//  „You cannot level up this Hero's Abilities by attaching copies of them to it. Up to 2 times per turn, when you play a Potion, you may place it on top of any of this Hero's
//   Abilities as an additional attachment after it resolved. Potions placed this way become copies of the Ability they're placed on top of while they remain on the board.
//   When a Potion attached by this effect leaves the board to anywhere, delete it."
//
//  ── SPERRE (Engine) ─────────────────────────────────────────────────────
//  `noAbilityLevelUpByCopies`: `abilityAufstufenGesperrt` (_engine.js) sperrt in der zentralen Zonenwahl (`abilityZielOrt/-Orte/-Zone/abilitySupportZielZone`) jede weitere Kopie einer Ability,
//  die der Held schon hat (auch Performance, das nur aufleveln kann). NEUE Abilities (Name noch nicht beim Helden) legt er normal an — nur das Aufleveln per Kopie ist weg.
//
//  ── AKTIV (passiv ausgelöst): TRANK ALS ABILITY-KOPIE ───────────────────
//  `afterPotionUsed` (der Trank ist aufgelöst und liegt sichtbar im Gelöscht-Stapel, wie bei Biomancy): „you may" → Ja/Nein, dann die Ability (bei mehreren Stapeln), auf die er soll. Höchstens 2× je
//  Zug und Sparrow; nur Stapel unter Stufe 3. Der Trank fliegt vom Gelöscht-Stapel auf den Stapel und liegt dort als Kopie der Ability (Name im Stapel = Abilityname, damit die Stufe zählt;
//  Instanz mit `_sparrowTrank` = Tranksname). Verlässt die Kopie das Brett (Abwurf, Zerstörung, Rückkehr auf die Hand/ins Deck, Tod des Helden …), löscht die Engine sie unter dem Tranksnamen
//  (`_actionMoveCardKern`/`_actionDestroyCardKern`).
//  Verhält sich der Trank anders (Biomancy/Saint Nicolas übernehmen ihn schon: `ctx.placed`), greift Sparrow nicht. Bild: Blasen steigen aus der Zone auf (`sparrow_blasen`, app-fx-79).
//  ★ Ausnahme „Elixir of Immortality" (Voraussetzung des Aufstiegs zu „Sparrow, the Buffoon of the Treasure Cave"): das Elixir legt sich selbst als Permanent vor den Spieler (`placed`). Sparrow darf es trotzdem
//  noch anbieten — sagt der Spieler Ja, verlässt das Permanent das Brett (sichtbarer Flug von seinem Platz direkt auf die Ability) und liegt als Kopie auf der Ability; die Wiederbelebung entfällt dann.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Sparrow, the Bumbling Buffoon';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const ELIXIR = 'Elixir of Immortality';
const BOULDER = 'Boulder in a Bottle';
const MAX_JE_ZUG = 2;
const FLUG_MS = 700;
const BLASEN_MS = 700;

/** Der Sparrow, dem dieser Hook gehört (lebend, nicht ruhend) — sonst `null`. */
function eigenerSparrow(ctx) {
  const engine = ctx._engine, gs = engine?.gs;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero ?? gs?.players?.[feld]?.heroes?.[heroIdx];
  if (!hatEffekt(hero, CARD_NAME) || hero.hp <= 0) return null;
  if (frostStumm(engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return null;
  if (engine.isHeroPassiveDormant?.(feld, heroIdx)) return null;
  return { engine, gs, pi, feld, heroIdx, hero };
}

function zaehler(gs, feld, heroIdx) {
  const reg = gs.sparrowEinsaetze || (gs.sparrowEinsaetze = {});
  const k = `${feld}:${heroIdx}`;
  if (!reg[k] || reg[k].turn !== gs.turn) reg[k] = { turn: gs.turn, n: 0 };
  return reg[k];
}

/** Die Stapel, auf die ein Trank noch dürfte: echte Ability-Stapel dieses Helden unter Stufe 3. */
function zielStapel(engine, feld, heroIdx) {
  const ps = engine.gs.players[feld];
  const out = [];
  for (const t of engine.getAbilityTargets(feld, { heroIdx })) {
    if (t.type === 'equip' && !t.istEchteAbility) continue;
    const art = t.zoneKind === 'support' ? 'support' : 'ability';
    const slot = ((art === 'support' ? ps.supportZones : ps.abilityZones)?.[heroIdx] || [])[t.slotIdx] || [];
    if (slot.length === 0 || slot.length >= 3) continue;
    const skript = loadCardEffect(slot[0]);
    if (skript?.customPlacement && !skript.customPlacement.canPlace(slot)) continue;
    out.push({ ...t, _art: art, _slot: t.slotIdx });
  }
  return out;
}

/** Das offene „Elixir of Immortality"-Permanent vom Brett nehmen (ohne Stapel: die Karte IST danach die Ability-Kopie; der Flug wird vom Aufrufer gesendet). */
function entferneElixir(engine, pi, perm) {
  const ps = engine.gs.players[pi];
  const inst = engine.cardInstances.find(c => c.owner === pi && c.zone === 'permanent' && c.counters?.permId === perm.id);
  const idx = (ps.permanents || []).findIndex(p => p.id === perm.id);
  if (idx >= 0) ps.permanents.splice(idx, 1);
  if (inst) engine.cardInstances = engine.cardInstances.filter(c => c.id !== inst.id);
  engine.log('permanent_removed', { card: ELIXIR, player: ps.username, by: CARD_NAME });
}

module.exports = {
  activeIn: ['hero'],
  /** Ladungsanzeige am Hero (`_charges.js`): nur lesen. `traeger.controller` ist dort die Brettseite. */
  remainingCharges: (traeger, gs) => { const z = gs.sparrowEinsaetze?.[`${traeger.controller}:${traeger.heroIdx}`]; return { remaining: MAX_JE_ZUG - (z?.turn === gs.turn ? z.n : 0), max: MAX_JE_ZUG }; },
  noAbilityLevelUpByCopies: true,   // Engine: `abilityAufstufenGesperrt`

  hooks: {
    afterPotionUsed: async (ctx) => {
      // Das Elixir hat sich als Permanent hingelegt (`placed`): nur DAS darf Sparrow noch nehmen (siehe Kopf).
      const elixirAmBrett = ctx.placed && ctx.potionName === ELIXIR;
      const s = eigenerSparrow(ctx);
      if (!s) return;
      const { engine, gs, pi, feld, heroIdx, hero } = s;
      // Boulder in a Bottle sitzt gerade als Kreatur in einer Support Zone (`_boulderSelbstPlatziert` = Instanz-Id, vom Boulder selbst gesetzt; die Reihenfolge der Hooks ist unbestimmt, `placed`
      // kann also noch fehlen): Sparrow darf ihn von dort nehmen — er fliegt aus der Zone direkt auf die Ability und gibt sein Dasein als Kreatur auf.
      const boulder = (ctx.potionName === BOULDER && gs._boulderSelbstPlatziert != null)
        ? engine.cardInstances.find(c => c.id === gs._boulderSelbstPlatziert && c.zone === 'support' && c.name === BOULDER) : null;
      if (ctx.placed && !elixirAmBrett && !boulder) return;
      if (ctx.potionOwner !== pi) return;
      if (zaehler(gs, feld, heroIdx).n >= MAX_JE_ZUG) return;

      // Wo liegt die Trank-Karte? Hand-Weg: sichtbar im Gelöscht-Stapel von `pileOwner` (Biomancy-Muster); selbst-räumende Tränke (fromHandIndex −1) liegen schon dort (`imStapel`).
      const selbstGelegt = ctx.fromHandIndex === -1 && !ctx.imStapel;
      let pileOwner = ctx.pileOwner ?? (selbstGelegt ? ctx.potionOwner : null);
      // Das Elixir-Permanent des Spielers (letztes „Elixir of Immortality"); ohne es gibt es nichts zu nehmen.
      const elixirPerm = elixirAmBrett ? [...(gs.players[pi]?.permanents || [])].reverse().find(p => p.name === ELIXIR) : null;
      if (elixirAmBrett) { if (!elixirPerm) return; pileOwner = Number.isInteger(elixirPerm.besitzer) ? elixirPerm.besitzer : pi; }
      if (boulder) pileOwner = boulder.originalOwner ?? pi;   // gehört dem Spieler, auch wenn er beim Gegner liegt
      if (pileOwner == null || !gs.players[pileOwner]) return;
      const potionName = ctx.potionName;

      const ziele = zielStapel(engine, feld, heroIdx);
      if (ziele.length === 0) return;

      let imStapel = !!ctx.imStapel || selbstGelegt, selbstGesetzt = false;
      if (!imStapel && !elixirPerm && !boulder) {
        engine.legeInStapel(pileOwner, 'deleted', potionName);
        ctx.setFlag('imStapel', true);
        imStapel = true; selbstGesetzt = true;
        engine.sync();
      }
      const gebe = () => { if (selbstGesetzt || ctx.imStapel) ctx.setFlag('imStapel', false); };
      if (ctx.flugMs > 0) await engine._delay(ctx.flugMs);

      const antwort = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        description: `Place ${potionName} on top of one of ${hero.name}'s Abilities as an additional attachment? It becomes a copy of that Ability while it stays on the board.`,
        confirmLabel: '🧪 Place it!',
        confirmClass: 'btn-success',
        cancellable: true,
        gerrymanderEligible: true,
      });
      if (!antwort || antwort.cancelled || antwort.confirmed === false) return;

      let wahl = ziele[0];
      if (ziele.length > 1) {
        const w = await engine.promptEffectTarget(pi, ziele, {
          title: CARD_NAME, source: CARD_NAME,
          description: `Choose the Ability to place ${potionName} on.`,
          confirmLabel: '🧪 Place here', confirmClass: 'btn-success',
          cancellable: true, maxTotal: 1, minRequired: 1,
        });
        const id = Array.isArray(w) ? w[0] : w;
        wahl = ziele.find(t => t.id === id) || null;
        if (!wahl) return;
      }
      const ort = { art: wahl._art, slot: wahl._slot };
      const stapel = (wahl._art === 'support' ? gs.players[feld].supportZones : gs.players[feld].abilityZones)[heroIdx]?.[wahl._slot] || [];
      if (stapel.length === 0 || stapel.length >= 3) return;   // zwischenzeitlich verändert
      const abilityName = stapel[0];

      zaehler(gs, feld, heroIdx).n++;
      engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });
      await engine._delay(300);

      // Trank vom Gelöscht-Stapel nehmen (die EINE Potion IST die Kopie) und sichtbar hinüberfliegen lassen; erst bei der Landung liegt die Kopie im Stapel.
      if (elixirPerm) {
        // Das Permanent fliegt von SEINEM Platz (Extra-Karten-Zone) direkt auf die Ability — nie über den Gelöscht-Stapel. Der Flug wird gesendet, solange das Permanent noch steht; erst danach verlässt es das Brett.
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, toOwner: feld, cardName: potionName, from: 'permanent', fromPermId: elixirPerm.id,   // das Brett kennt das Permanent unter ITS Id (`data-perm-id`), nicht unter der Instanz-Id
          ...(wahl._art === 'support' ? { to: 'support' } : { to: 'ability' }), toHeroIdx: heroIdx, toSlotIdx: wahl._slot,   // Ziel nie die Hand
        });
        entferneElixir(engine, pi, elixirPerm);
      } else if (boulder) {
        // Der Fels fliegt aus SEINER Zone direkt auf die Ability (nie über den Gelöscht-Stapel) und räumt dort sein Kreaturen-Dasein: Zone leeren, Platzhalter der blockierten Zonen freigeben, Instanz weg.
        const bps = gs.players[boulder.owner];
        engine._broadcastEvent('play_pile_transfer', {
          owner: boulder.owner, toOwner: feld, cardName: potionName, from: 'support', fromHeroIdx: boulder.heroIdx, fromSlotIdx: boulder.zoneSlot,
          ...(wahl._art === 'support' ? { to: 'support' } : { to: 'ability' }), toHeroIdx: heroIdx, toSlotIdx: wahl._slot,
        });
        engine.zoneEntnehmen(bps, boulder.heroIdx, boulder.zoneSlot, potionName);
        await engine.runHooks('onCardLeaveZone', {
          _onlyCard: boulder, card: boulder, leavingCard: boulder, fromZone: 'support', fromHeroIdx: boulder.heroIdx, fromZoneSlot: boulder.zoneSlot, fromOwner: boulder.owner,
          toZone: wahl._art === 'support' ? 'support' : 'ability', _isMove: true, _skipReactionCheck: true,
        });
        engine.cardInstances = engine.cardInstances.filter(c => c.id !== boulder.id);
      } else {
        if (!selbstGelegt) {
          engine.takeFromPileSync(pileOwner, 'deleted', potionName, { last: true, _verwahrungFreigabe: true, source: CARD_NAME });
          gebe();
        }
        engine._broadcastEvent('play_pile_transfer', {
          fromOwner: pileOwner, toOwner: feld, cardName: potionName, from: 'deleted', to: wahl._art === 'support' ? 'support' : 'ability',
          toHeroIdx: heroIdx, toSlotIdx: wahl._slot,
        });
      }
      engine.sync();
      await engine._delay(FLUG_MS);

      const inst = engine.abilityOrtBelegen(feld, heroIdx, abilityName, ort);
      inst._sparrowTrank = potionName;
      if (pileOwner !== feld) inst.originalOwner = pileOwner;
      engine._broadcastEvent('play_zone_animation', { type: 'sparrow_blasen', zoneType: wahl._art === 'support' ? 'support' : 'ability', owner: feld, heroIdx, zoneSlot: wahl._slot, duration: BLASEN_MS });
      engine.sync();
      engine.log('sparrow_potion_attached', {
        player: gs.players[pi]?.username, hero: hero.name, potion: potionName, ability: abilityName, level: stapel.length,
      });
      ctx.setFlag('placed', true);
      await engine.abilityOrtHooks(inst, ort, { _skipReactionCheck: true });
      engine.sync();
    },
  },

  // CPU: „you may" immer Ja (ein Trank mehr Stufe ist reiner Gewinn); die Wahl des Stapels: der mit der höchsten Stufe (dem nächsten Level-Sprung), sonst der erste.
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload.title === CARD_NAME) return { confirmed: true };
    if (kind === 'effectTarget' && (payload?.config?.title === CARD_NAME || payload?.config?.source === CARD_NAME)) {
      const ziele = (payload.validTargets || []).filter(t => !t.ineligible);
      if (!ziele.length) return undefined;
      ziele.sort((a, b) => (b.level || 0) - (a.level || 0)); // stufe-ok: CPU-Bewertung (Ability-Stapel)
      return [ziele[0].id];
    }
    return undefined;
  },
};
