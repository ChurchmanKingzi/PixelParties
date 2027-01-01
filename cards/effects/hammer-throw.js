// ═══════════════════════════════════════════
//  CARD EFFECT: "Hammer Throw"
//  Attack (Fighting Lv1, Normal)
//
//  Deal damage equal to attacker's ATK stat.
//  If the card is not negated AS A WHOLE (Welle 13, Q139:
//  Escape/Schild/Immunitaet, die nur den Schaden verhindern,
//  halten den Lock NICHT auf), the target's
//  controller is Itemlocked for their next
//  turn: whenever they play an Artifact, they
//  must delete a card from their hand
//  ("Item Lock Cost", server.js).
//  A player can only be affected every other
//  turn. Not applied on Turn 1 (the card text
//  no longer mentions it).
//  ★ W69a (Al, 23.10.2026): „every other turn" rechnet in den
//  TATSAECHLICH gespielten Zuegen des Betroffenen (`_hammerLockZug`,
//  `engine.echteEigeneZuegeBis`) — ein uebersprungener Zug verschiebt den
//  Takt nicht.
//
//  Animation: `hammer_throw` (public/app-fx-59.jsx, Pixelart-Leinwand, 32 Bilder ≈ 1,07 s): der Werfer holt aus, der Hammer
//  fliegt im Bogen mit Drehungen zum Ziel, Aufprall mit Hit-Stop (Bild 15 = 500 ms nach Animationsstart), steckt kurz, prallt ab
//  und zerfällt. EIN `play_zone_animation` am Ziel; die Quelle (der werfende Held) steht in `von` (der Client löst sie auf).
//  Schaden und HP-Zahl kommen im Aufprallbild (`_delay` unten, gemessen — nicht die nackten 500 ms: Mount-Vorlauf und Zustands-Broadcast gleichen sich teilweise aus), danach 200 ms Nachbeben.
// ═══════════════════════════════════════════

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (siehe CARD_API): bei einer
  // Negation spielt die Engine diese Bilder, damit der abgewehrte
  // Zauber sichtbar bleibt.
  // Funktion statt Tabelle: die Zonen-Animation `hammer_throw` braucht neben dem Ziel auch den Werfer (`von`), den `impact` nicht tragen kann.
  async spellVisual(engine, info) {
    const ziele = (info.targets || []).filter(Boolean);
    const quellSeite = info.heroOwner ?? info.owner;
    if (!ziele.length || quellSeite == null || !(info.heroIdx >= 0)) return;
    if (info.schonGezeigt && info.schonGezeigt.zone.has('hammer_throw')) return;   // der Effekt-Rumpf hat den Wurf schon gezeigt
    for (let i = 0; i < ziele.length; i++) {
      const t = ziele[i];
      engine._broadcastEvent('play_zone_animation', {
        type: 'hammer_throw', owner: t.owner, heroIdx: t.heroIdx,
        zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? -1),
        von: { owner: quellSeite, heroIdx: info.heroIdx, el: true },
      });
      if (i < ziele.length - 1) await engine._delay(110);
    }
    await engine._delay(1070);
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;

      const atk = hero.atk || 0;

      // Prompt for target
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: atk,
        title: 'Hammer Throw',
        description: `Deal ${atk} damage (current ATK). During their next turn, the target's controller must delete a card from their hand whenever they play an Artifact.`,
        confirmLabel: `🔨 Throw! (${atk})`,
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => !(t.type === 'hero' && t.owner === (ctx.cardHeroOwner ?? pi) && t.heroIdx === heroIdx),   // Als Befund 29.9.: Brettseite des Angreifers
      });

      if (!target) return;

      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;

      // Pre-resolution hook (Doq's guess, future "when this Hero
      // attacks" effects) fires AFTER target pick but BEFORE the
      // projectile + impact + damage. Listeners may mutate the
      // about-to-deal damage.
      const attackSource = { name: 'Hammer Throw', owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi, usesHeroAtk: true };   // Als Befund 29.9.: Brettseite des Angreifers
      const finalAtk = await engine._fireAttackDeclare(attackSource, target, () => hero.atk || 0);

      // Hammer Throw: ein Wurf-Bild (Ausholen, Flug im Bogen, Aufprall bei Bild 15). Quelle = der werfende Held (`von`, Brettseite des Angreifers).
      const impactSlot = target.type === 'hero' ? -1 : (target.slotIdx ?? -1);
      engine._broadcastEvent('play_zone_animation', {
        type: 'hammer_throw', owner: tgtOwner,
        heroIdx: tgtHeroIdx, zoneSlot: impactSlot,
        von: { owner: ctx.cardHeroOwner ?? pi, heroIdx, el: true },
      });
      await engine._delay(550);   // gemessen: Bild 15 liegt ~630–730 ms nach dem Ereignis (Mount 100 ms + Aufbau 20–120 ms + 500 ms), der Schaden-Zustand trifft ~70–110 ms nach Ablauf dieses Wartens ein → Schaden und HP-Zahl im Aufprallbild (Hit-Stop = Bilder 15–17), nicht davor

      // W16f (M01-14): "The target's CONTROLLER must delete a card ..." - Kontrolle statt Brettseite (gestohlene Kreatur, übernommener
      // Held). Vor dem Schaden bestimmt, weil das Ziel dabei sterben kann.
      let sperrSeite = tgtOwner;
      if (target.type === 'hero') {
        sperrSeite = engine.kontrolleurVonHeld(tgtOwner, tgtHeroIdx);
      } else {
        const _ziel = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === tgtOwner && c.zone === 'support' &&
          c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx
        );
        if (_ziel) sperrSeite = _ziel.controller ?? _ziel.owner;
      }

      // Deal ATK damage
      let negated = false;

      if (target.type === 'hero') {
        const targetHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (targetHero && targetHero.hp > 0) {
          const _r = await engine.actionDealDamage(attackSource, targetHero, finalAtk, 'attack');
          if (_r?.surpriseNegated || _r?.effectNegated) negated = true;
        }
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === tgtOwner && c.zone === 'support' &&
          c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx
        );
        if (inst) {
          const _r = await engine.actionDealCreatureDamage(
            attackSource, inst, finalAtk, 'attack',
            { sourceOwner: pi, canBeNegated: true },
          );
          if (_r?.surpriseNegated || _r?.effectNegated) negated = true;
        }
      }

      await engine._delay(200);   // Nachbeben: der Hammer steckt, das Ziel federt zurück

      // Welle 13 (Q139, Al: „Wenn NUR der Schaden verhindert wird, ja. Wenn die Karte
      // insgesamt negiert wird, nein."): Escape, Schilde, Immunitaet verhindern nur den
      // Schaden — der Item Lock kommt trotzdem. Eine GANZ negierte Karte (Z7b:
      // `negatesWholeCard`, `gs._negationWhole`) loest nie auf: dann kein Lock. Die
      // ueblichen Ganz-Negierungen (Post-Target-Fenster, Surprise vor dem Schaden)
      // brechen den Wurf schon vorher ab; dies ist der Guertel fuer Negierungen am Treffer.
      if (gs._spellNegatedByEffect && gs._negationWhole) negated = true;

      // Apply Itemlock to target's controller (not on turn 1)
      if ((gs.turn || 1) > 1 && !negated) {
        const oppIdx = sperrSeite;
        const oppPs = gs.players[oppIdx];
        if (oppPs) {
          // ── "A player can only be affected by this effect every other
          //    turn." (1.8. nachgetragen — die Klausel war nie
          //    implementiert, nur die Turn-1-Ausnahme.) ──────────────
          // Belegt in Als Mitschnitt: `item_locked` in den Zügen 3, 5
          // und 7, also in DREI aufeinanderfolgenden Zügen desselben
          // Angreifers.
          //
          // Die Züge wechseln sich ab und `gs.turn` zählt je Spielerzug
          // um 1 hoch — die Runden EINES Spielers haben also immer
          // dieselbe Parität und liegen 2 auseinander. Der Lock trifft
          // die Runde nach dem Wurf; damit das Opfer dazwischen eine
          // freie eigene Runde hat, müssen zwischen zwei Anwendungen
          // mindestens 4 gezählt werden (Wurf in Zug 3 sperrt Zug 4,
          // nächster erlaubter Wurf in Zug 7 sperrt Zug 8).
          //
          // ★ W69a (Al, 23.10.2026: „… 'every other turn' rechnet in echten eigenen Zuegen"): gezaehlt werden die TATSAECHLICH gespielten
          // Zuege des Betroffenen. `_hammerLockZug` = Ordnungszahl seines echten Zuges, den die letzte Sperre getroffen hat (der naechste echte
          // Zug nach dem Wurf); eine neue Sperre ist erst fuer den uebernaechsten echten Zug erlaubt. Ein uebersprungener Zug des Betroffenen
          // (die Sperre liegt dann weiter bis zu seinem naechsten echten Zug) oder des Werfers verschiebt den Takt nicht. Ohne Skip wie zuvor.
          const zugNr = engine.echteEigeneZuegeBis(oppIdx, gs.turn) + 1;
          const last = oppPs._hammerLockZug;
          if (last != null && (zugNr - last) < 2) {
            engine.log('item_lock_blocked', {
              player: oppPs.username, by: 'Hammer Throw',
              reason: 'every-other-turn', lastAppliedTurn: oppPs._hammerLockTurn,
            });
          } else {
            oppPs._hammerLockTurn = gs.turn;
            oppPs._hammerLockZug = zugNr;
            oppPs._itemLockNaechsterZug = true;   // „during their next turn": scharf erst mit dem Beginn seines nächsten echten Zuges (`startTurn`)
            engine.log('item_locked', {
              player: oppPs.username, by: 'Hammer Throw',
            });
          }
        }
      }

      engine.log('hammer_throw', {
        player: ps.username, hero: hero.name,
        target: target.cardName, damage: finalAtk,
      });
      engine.sync();
    },
  },
};
