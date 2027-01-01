// ═══════════════════════════════════════════
//  CARD EFFECT: "Knife Throw"
//  Attack (Fighting Lv2, Normal)   ← Level ab v726 (war 1)
//
//  „Send an Artifact equipped to the user to the discard pile to play
//   this card. Choose a target and deal damage equal to twice the
//   attacker's Attack stat to it. This must be the only Attack you play
//   this turn. You can always target any target with this Attack.\"
//
//  Vier Saetze, vier Vertraege
//  ───────────────────────────
//  ① KOSTEN „Send an Artifact equipped to the user\": geprueft ueber
//     `canPlayWithHero` — der Vertrag, mit dem eine KARTE pro HELD
//     sagt, ob sie gerade spielbar ist. Ohne ausgeruestetes Artefakt
//     graut der Client die Karte unter diesem Helden aus, und der
//     Server weist sie ab. Bezahlt wird in `onPlay`, VOR der
//     Zielwahl — die Kosten sind keine Wahl, sondern der Eintritt.
//  ② SCHADEN: doppelter AKTUELLER Angriffswert (wie Critical Strike,
//     `usesHeroAtk: true` an der Quelle, damit Boni und Reiter greifen).
//  ③ „the only Attack you play this turn\": zwei Richtungen. Vorher —
//     wurde in diesem Zug schon ein Attack gespielt, ist Knife Throw
//     gesperrt (`attacksPlayedThisTurn`). Nachher — der Stempel
//     `ps._soleAttackTurn` sperrt JEDEN weiteren Attack dieses Zuges,
//     bei ALLEN Helden („you\", nicht „this Hero\"). Der Riegel liegt
//     in der Engine (v726) und ist damit auch fuer kuenftige Karten
//     mit diesem Satz da.
//  ④ „can always target any target\": `ignoresTargetingRestrictions`
//     (v616, Piercer-of-Heavens-Vertrag) — die Ziel-Picker behandeln
//     die Quelle wie unter Truth-Seeing Eye: Untargetable, Invisible,
//     Golden Wings, Taunt und auch das harte Dickicht (Thicket) sind
//     ausgehebelt. NICHT enthalten: Unangreifbarkeit im Schadenspfad
//     (Tempeste) — „waehlen duerfen\" ist nicht „Schaden durchbringen\".
//
//  Der Wurf hat seit v727 eine eigene Animation `knife_throw_fly`:
//  das Messer kommt flach und schnell aus dem Bildrand geflogen,
//  schlaegt ein und spritzt Blut entgegen der Flugrichtung.
//
//  ★ Z7c (Als Entscheidung, Welle 3): die KOSTEN („… to play this card")
//  werden in `payActivationCost` VOR dem Reaktionsfenster bezahlt — wird
//  der Angriff danach komplett negiert, bleibt das Artefakt in der
//  Ablage. Fehlt beim Zahlen die Ausruestung, gilt das wie ein Abbruch
//  (`false`: Karte bleibt auf der Hand). Fallback: lief `payActivationCost`
//  nicht (Sofort-Guss, anderer Weg), zahlt `onPlay` wie frueher selbst.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const ES = require('./_equip-stack-shared');

const CARD_NAME = 'Knife Throw';
const ATK_MULT = 2;

/** Artefakte, die an DIESEM Helden ausgeruestet sind. */
function ausruestungAm(engine, pi, heroIdx) {
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support') continue;
    if (inst.owner !== pi || inst.heroIdx !== heroIdx) continue;
    if (inst.faceDown) continue;
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
    if (!engine.istEquipArtifact(inst) && !(cd && hasCardType(cd, 'Artifact') && engine.isEquipInZone(inst.name, inst))) continue;   // auch ein als Artifact angelegter Hero
    out.push(inst);
  }
  return out;
}

/**
 * KOSTEN: ein ausgeruestetes Artefakt des Nutzers in die Ablage. Rueckgabe `true` = bezahlt,
 * `false` = nicht zahlbar (nichts passiert). Eine Stelle fuer `payActivationCost` und den Fallback in `onPlay`.
 */
async function zahleKosten(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const ps = engine.gs.players[pi];
  const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
  if (!hero?.name || hero.hp <= 0) return false;
  const ausruestung = ausruestungAm(engine, ctx.cardHeroOwner ?? pi, heroIdx);   // Als Befund 29.9.: Ausruestung des Nutzers auf seiner Brettseite
  if (ausruestung.length === 0) return false;

  let opfer = ausruestung[0];
  // Darion: liegen mehrere Artefakte in EINEM Platz (gleiche Namen moeglich, eigene Counter), waehlt der Spieler die Karte per `instancePick` statt ueber den Namen.
  const imStapel = ausruestung.some(i => ES.equipsAt(engine, engine.physicalSide(i), i.heroIdx, i.zoneSlot).length > 1);
  if (ausruestung.length > 1 && imStapel) {
    const [gewaehlt] = await ES.waehleMehrere(engine, pi, ausruestung, {
      title: CARD_NAME, description: `Send one of ${hero.name}'s Artifacts to the discard pile to throw it.`, mindestens: 1, hoechstens: 1,
    });
    opfer = gewaehlt || ausruestung[0];
  } else if (ausruestung.length > 1) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', title: CARD_NAME,
      description: `Send one of ${hero.name}'s Artifacts to the discard pile to throw it.`,
      cards: ausruestung.map(i => ({ name: i.name, source: 'board' })),
      cancellable: false,
    });
    opfer = ausruestung.find(i => i.name === wahl?.cardName) || ausruestung[0];
  }
  await engine.actionMoveCard(opfer, 'discard', -1, -1, {
    source: ctx.card, sourceName: CARD_NAME,
  });
  engine.sync();
  await engine._delay(200);
  return true;
}

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (das Ablegen des Artefakts ist nur Kostenpunkt) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'knife_throw_fly' }, impactMs: 260 },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js.
  ignoresTargetingRestrictions: true,

  /**
   * Karteneigenes Gate je Held: ausgeruestetes Artefakt vorhanden UND
   * in diesem Zug noch kein Attack gespielt.
   */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    const ps = gs.players[pi];
    if (!ps) return false;
    if ((ps.attacksPlayedThisTurn || 0) > 0) return false;   // „the only Attack\"
    if (ps._soleAttackTurn === gs.turn) return false;
    // Z1 (M01-26): "equipped to the user" - Brettseite des Nutzers (geliehener Held), nicht der gleich indizierte eigene.
    return ausruestungAm(engine, engine.heldSeiteFuer(pi, heroIdx), heroIdx).length > 0;
  },

  cpuMeta: {
    dealsDamage: true,
    // Der Pilot soll wissen, dass diese Karte den Zug fuer weitere
    // Attacks schliesst — sie ist kein Auftakt, sondern der Schlusspunkt.
    endsAttackSequence: true,
  },

  /** Negiert ist auch gespielt: „the only Attack you play this turn" gilt dann ebenso (sonst wäre die Ersatzaktion eine zweite Attack). */
  onFizzledPlay: ({ gs, pi }) => { const ps = gs.players[pi]; if (ps) ps._soleAttackTurn = gs.turn; },

  /** ★ Z7c: Kosten („to play this card") vor dem Reaktionsfenster; `false` = nicht zahlbar → Abbruch ohne Verlust. */
  async payActivationCost(ctx) {
    if (!(await zahleKosten(ctx))) return false;
    if (ctx.card) ctx.card._kostenBezahlt = true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) { gs._spellCancelled = true; return; }

      // ── ① Kosten: ein ausgeruestetes Artefakt in die Ablage ──────
      // Z7c: Normalweg — `payActivationCost` hat sie vor der Kette bezahlt; sonst (Fallback) jetzt.
      if (ctx.card?._kostenBezahlt) delete ctx.card._kostenBezahlt;
      else if (!(await zahleKosten(ctx))) { gs._spellCancelled = true; return; }

      // ── ② Ziel und Schaden ───────────────────────────────────────
      const damage = (hero.atk || 0) * ATK_MULT;
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: damage,
        title: CARD_NAME,
        description: `Deal ${damage} damage (${ATK_MULT}× current ATK) to any target.`,
        confirmLabel: `🔪 Throw! (${damage})`,
        confirmClass: 'btn-danger',
        cancellable: false,          // pflichtwahl: Das Artefakt ist bereits bezahlt.
        condition: (t) => !(t.type === 'hero' && t.owner === (ctx.cardHeroOwner ?? pi) && t.heroIdx === heroIdx),   // Als Befund 29.9.: Brettseite des Angreifers
      });

      // ── ③ Der Zug ist fuer weitere Attacks zu, sobald die Karte
      //     aufgeloest hat — auch wenn kein Ziel mehr uebrig war.
      ps._soleAttackTurn = gs.turn;

      if (!target) { engine.sync(); return; }

      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;
      const impactSlot = target.type === 'hero' ? -1 : target.slotIdx;

      const attackSource = {
        name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi, usesHeroAtk: true,   // Als Befund 29.9.: Brettseite des Angreifers
      };
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, () => (hero.atk || 0) * ATK_MULT);

      // Geworfen, nicht gerannt: kein Ram, nur Flug und Einschlag.
      engine._broadcastEvent('play_zone_animation', {
        type: 'knife_throw_fly', owner: tgtOwner,
        heroIdx: tgtHeroIdx, zoneSlot: impactSlot,
      });
      await engine._delay(320);          // Flug (180 ms) + Einschlag

      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          await engine.actionDealDamage(attackSource, tgtHero, finalDmg, 'attack');
        }
      } else {
        const inst = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === tgtOwner && c.zone === 'support'
          && c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx
        );
        if (inst) {
          await engine.actionDealCreatureDamage(
            attackSource, inst, finalDmg, 'attack',
            { sourceOwner: pi, canBeNegated: true },
          );
        }
      }
      await engine._delay(300);
      engine.sync();
    },
  },
};
