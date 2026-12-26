// ═══════════════════════════════════════════
//  CARD EFFECT: „Firework Cannon"
//  Artifact (Equipment, Cost 6, PP MSCH)
//
//  „Once per turn, when the equipped Hero performs an Attack or Spell
//   but does not hit any other targets with it, you may choose a target
//   and Stun it for 1 turn."
//
//  BAUART
//  ──────
//  • Auslöser: `afterSpellResolved` — der Guss ist aufgelöst (nicht negiert,
//    nicht abgebrochen). Gespielt wird er vom ausgerüsteten Helden
//    (Brettseite + Index, geliehener Held).
//  • ★ „does not hit any other targets" — die Engine liefert im Hook die Zahl
//    der ANDEREN getroffenen Ziele (`ctx.fremdTreffer`, `engine.spellFremdeTreffer`):
//    Spielgestalter-Entscheidung 7.12.2026 — „Treffen" ist jede Form von
//    Schaden, Heilung, Status, Buff/Debuff, Anhängsel und natürlich AoE; NICHT
//    getroffen wird mit einer Area, mit Effekten, die nur den Anwender selbst
//    betreffen, und mit Effekten, die Karten milln/zurückmischen/abwerfen oder
//    Creatures von irgendwo beschwören. Der Wirker selbst zählt nie als „anderes
//    Ziel". Fehlt die Zahl (Simulation), löst die Kanone nicht aus.
//  • ★ Entscheidung 192 (Spielgestalter 26.12.2026): auch REACTIONS und aktivierte
//    SURPRISES zählen, sofern sie kein Ziel treffen (Martyry leitet nur um, Flooding
//    negiert nur). Ihre Zahl liefert `engine._rxFremdeTreffer`. Der Stun kommt dann
//    mitten in die Aktivierung des Gegners: trifft er den Ausführenden, fizzelt
//    dessen Attack/Spell/Beschwörung/Creature-Effekt (`_fensterMitWirker`).
//  • „Once per turn" ohne Zusatz = WEICH, je Instanz (v249): HOPT-Schlüssel mit der
//    Karten-ID, beansprucht ERST nach der Zielwahl — ein abgelehntes „may" bleibt
//    für einen späteren Guss im selben Zug nutzbar.
//  • „you" = Kontrolleur der Kanone (`ctx.cardOwner`). Mangels „you control" im
//    Kartentext darf sie auch an einen gegnerischen Helden angelegt werden
//    (Hausvorgabe: Ausrüstung an beide Seiten); dann ist der Auslöser dessen Guss,
//    der Nutzen aber beim Kontrolleur der Kanone.
//  • Ziel: ein beliebiges Ziel (Held oder Creature, beide Seiten). Stun für 1 Zug
//    wie bei Gigantisaur Ankylos (`addHeroStatus` / `applyCreatureStatus`).
//  • Animation: `play_firework_cannon` → `public/app-fx-94.jsx` (fünf Raketen steigen
//    von der Kanone auf, bunte Feuerwerke rund ums Ziel, Finale + Konfetti, Sternchen).
//    `ANIM_MS` hier = `GESAMT_MS` dort.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const { zweiterAutoLauf, hoptStempel } = require('./_zweitlauf-shared');   // Mecha Pilot Heinz: „once per turn"-Effekt ein zweites Mal
const CARD_NAME = 'Firework Cannon';
const ANIM_MS = 2500;          // = GESAMT_MS in app-fx-94.jsx
const STUN_NACH_MS = 1450;     // = FINALE_MS: der Stun liegt, wenn das Finale am Ziel zündet

/** Ist der Guss eine Attack oder ein Spell (Karte)? */
function istAttackOderSpell(cd) {
  return !!cd && (hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell'));
}

/** Zielstatus für die CPU: hat der Gegner das Ziel schon betäubt/eingefroren? */
function schonLahm(statuses) {
  return !!(statuses && (statuses.stunned || statuses.frozen));
}

module.exports = {
  // „Einmal pro Zug … choose a target": Zielwahl-Effekt (Blinded sperrt ihn, siehe _hooks.js).
  requiresTarget: true,
  activeIn: ['support'],

  // ── CPU-Zielwahl (Muster Lifeforce Howitzer): der generische Responder lehnt abbrechbare
  // Fragen ab — die CPU verzichtete sonst immer auf den Gratis-Stun. Bevorzugt: gegnerischer
  // Held mit viel Angriff, der noch nicht betäubt ist; sonst die stärkste gegnerische Creature.
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    if (payload?.config?.title !== CARD_NAME) return undefined;
    const pi = payload?.playerIdx;
    const validTargets = payload?.validTargets || [];
    if (typeof pi !== 'number' || validTargets.length === 0) return [];
    const gs = engine.gs;
    let best = null, bestScore = -Infinity;
    for (const t of validTargets) {
      if (t.ineligible || t.owner === pi) continue;   // nur Gegner betäuben
      let score = null;
      if (t.type === 'hero') {
        const h = gs.players?.[t.owner]?.heroes?.[t.heroIdx];
        if (!h?.name || h.hp <= 0 || schonLahm(h.statuses)) continue;
        score = 1000 + (h.atk || 0) + Math.min(h.hp || 0, 500) / 10;
      } else {
        const inst = t.cardInstance || engine.cardInstances?.find(c =>
          c.owner === t.owner && c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx);
        if (!inst || inst.counters?.stunned || inst.counters?.frozen) continue;
        const hp = engine.creatureCurrentHp(inst);
        if (typeof hp !== 'number' || hp <= 0) continue;
        score = Math.min(hp, 500) / 10;
      }
      if (score > bestScore) { bestScore = score; best = t; }
    }
    return best ? [best.id] : [];
  },

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterAttackPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      if (!istAttackOderSpell(ctx.spellCardData)) return;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;

      // „the equipped Hero performs": gleiche Brettseite UND gleicher Index wie der Wirt (geliehener Held).
      const feld = ctx.cardHeroOwner ?? inst.heroOwner ?? ctx.cardOwner;
      if ((ctx.heroOwner ?? ctx.casterIdx) !== feld) return;
      if (ctx.heroIdx !== inst.heroIdx) return;

      // „does not hit any other targets" — nur wenn die Engine die Treffer gezählt hat.
      if (typeof ctx.fremdTreffer !== 'number' || ctx.fremdTreffer > 0) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      const hero = gs.players[feld]?.heroes?.[inst.heroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      // Weiches Once per turn — erst NACHSEHEN, beansprucht wird nach der Zielwahl.
      const hoptKey = `firework-cannon:${inst.id}`;
      if (gs.hoptUsed?.[`${hoptKey}:${pi}`] === gs.turn) return;

      engine._broadcastEvent('card_effect_flash', { owner: feld, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        title: CARD_NAME,
        // Sagt dem CPU-Ziel-Gate, WELCHEN Status diese Abfrage anwendet (Schutz-Helden wie Johanna).
        appliesStatus: 'stunned',
        description: `${ctx.spellName || 'Your Attack or Spell'} hit no other target! Choose a target to Stun for 1 turn.`,
        confirmLabel: '🎆 Fire!',
        confirmClass: 'btn-warning',
        cancellable: true,
        noSpellCancel: true,
        _skipDamageLog: true,   // die Wahl gehört nicht zum Wurfprotokoll des gerade aufgelösten Gusses
      });
      if (!target) return;   // „may" — HOPT bleibt frei

      // ── Ab hier verbindlich ──────────────────────────────────────────
      if (!engine.claimHOPT(hoptKey, pi)) return;
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

      const zoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('play_firework_cannon', {
        from: { owner: feld, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot },
        to: { owner: target.owner, heroIdx: target.heroIdx, zoneSlot },
        ms: ANIM_MS,
      });
      await engine._delay(STUN_NACH_MS);

      if (target.type === 'hero') {
        await engine.addHeroStatus(target.owner, target.heroIdx, 'stunned', {
          duration: 1, appliedBy: pi, sourceOwner: pi, source: CARD_NAME,
        });
      } else {
        const ziel = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);
        if (ziel) {
          const applied = await engine.applyCreatureStatus(ziel, 'stunned', {
            sourceOwner: pi, duration: 1, source: CARD_NAME,
          });
          if (applied) engine.log('status_add', { target: ziel.name, status: 'stunned', owner: target.owner });
        }
      }

      engine.log('firework_cannon', {
        player: ps.username, hero: hero.name, target: target.cardName, spell: ctx.spellName,
      });
      engine.sync();
      await engine._delay(Math.max(0, ANIM_MS - STUN_NACH_MS));
      await zweiterAutoLauf(engine, inst, hoptStempel(gs, hoptKey, pi), () => module.exports.hooks.afterSpellResolved(ctx));
    },
  },
};
