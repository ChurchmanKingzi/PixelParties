// ═══════════════════════════════════════════
//  CARD EFFECT: "Victory Phoenix Cannon"
//  Spell (Destruction Magic Lv3) — Deal 200
//  damage to any target (friend or foe).
//  Then, if the caster is still alive and
//  capable, may cast a Lv1 or lower
//  Destruction Magic Spell from hand as an
//  additional Action. If they do, the caster
//  takes 200 recoil damage AFTER the bonus
//  spell (and all its effects, including
//  Bartas second-cast) fully resolves.
// ═══════════════════════════════════════════

const folgezauber = require('./_folgezauber-shared');

/** Einschlag des Phönix (`PHOENIX_MS` in public/app-fx-139.jsx): so lange wartet das Skript nach dem Abschuss. */
const TREFFER_MS = 860;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    projectile: { emoji: '🐦‍🔥', baseAngle: 180, duration: 520 },
    stagger: 110, flightMs: 330,
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || ps.heroes?.[heroIdx];   // Als Befund 29.9.: Brettseite des Wirkers
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;

      // ── Phase 1: Deal 200 damage to any target ──
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: 200,
        title: 'Victory Phoenix Cannon',
        description: 'Deal 200 damage to any target.',
        confirmLabel: '💥 200 Damage!',
        confirmClass: 'btn-danger',
        cancellable: true,
      });

      if (!target) return;

      // Phoenix cannon projectile animation
      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;

      // Charge up at caster
      engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: ctx.cardHeroOwner, heroIdx, zoneSlot: -1 });
      await engine._delay(200);

      // Der Phönix steigt auf, dreht eine Schleife und stößt aufs Ziel (app-fx-139, aus dem Werbefilm); der Schaden fällt mit dem Einschlag.
      engine._broadcastEvent('play_phoenix_cannon', {
        from: { owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1 },
        to: { owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: tgtZoneSlot ?? -1 },
      });
      await engine._delay(TREFFER_MS);

      // Impact explosion on target
      engine._broadcastEvent('play_zone_animation', { type: 'flame_engulf', owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: tgtZoneSlot !== undefined ? tgtZoneSlot : -1 });

      // Deal 200 damage
      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner].heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          await ctx.dealDamage(tgtHero, 200, 'destruction_spell');
        }
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === tgtOwner && c.zone === 'support' &&
          c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx
        );
        if (inst) {
          await engine.actionDealCreatureDamage(
            { name: 'Victory Phoenix Cannon', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
            inst, 200, 'destruction_spell',
            { sourceOwner: pi, canBeNegated: true }
          );
        }
      }

      engine.sync();
      await engine._delay(400);

      // Partie entschieden (letzter Hero besiegt): keine weiteren Fragen.
      if (gs.result) return;

      // ── Phase 2: Bonus spell cast ──
      // Check hero is still alive and capable
      if (hero.hp <= 0) return;
      if (hero.statuses?.frozen || hero.statuses?.stunned || engine.heroAbilityLevelsBlanked(ctx.cardHeroOwner ?? pi, heroIdx)) return;
      await engine.zahleOffeneWisdom(pi);   // die Kanone selbst zahlt zuerst: eine ihrer Abwurfkarten ist sonst noch als Folgezauber spielbar

      // ★ W16g (S03-15): der Folgezauber IST eine Zusatzaktion („as an additional Action“) — Mission of the Light Brigade und Duigno
      // („You cannot perform any OTHER additional Actions“) sperren ihn wie jeden Sofort-Guss (`kannSofortWirken`, Chaos Diamond …).
      // Bisher umging VPC diese Sperre ueber `_castSpellImmediately`: unter Mission liefen VPC + Folgezauber + ein weiterer Zauber
      // = 3 Zusatzaktionen statt hoechstens 2.
      // ★ Spielgestalter 14.12.2026 (S03-15, „Ja"): unter Mission verbraucht der Folgezauber stattdessen eine Mission-Ladung (`meldeGussAlsAktion` → `zusatzaktionVerbuchen`);
      // gesperrt ist er nur noch, wenn Mission auch eine normale Zusatzaktion sperren würde (keine Ladung mehr) — oder unter Duigno (`zusatzaktionGesperrt`).
      if (engine.zusatzaktionGesperrt(pi)) {
        engine.log('victory_phoenix_cannon_followup_locked', { player: ps.username });
        return;
      }

      // Folgezauber aus der Hand: Destruction Magic, Stufe ≤ 1 (gemeinsame Tore: `_folgezauber-shared.js`).
      const feld = ctx.cardHeroOwner ?? pi;   // Als Befund 29.9.: Brettseite des Wirkers
      const eligibleSpells = folgezauber.liste(engine, { pi, heroIdx, feld, passt: (cd, stufe) => stufe <= 1 && folgezauber.schulen(cd).includes('Destruction Magic') });

      if (eligibleSpells.length === 0) return;

      // ★ Spielgestalter 2.1.2027: Overflowing Chalice und dieser Folgezauber schließen sich aus. Wäre beides möglich, wählt der Spieler; der Chalice löst dann nach der Kanone aus.
      const kelch = require('./overflowing-chalice');
      let gewaehlt = false;
      if (kelch.angebot(engine, { pi, heroIdx, feld, spellName: 'Victory Phoenix Cannon' }).length > 0) {
        const wahl = await engine.promptSpellAuswahl(pi, {
          type: 'optionPicker', title: 'Victory Phoenix Cannon', menuSource: 'Victory Phoenix Cannon',
          description: `Which Spell do you want to use with ${hero.name} afterwards? Cancel to use neither.`,
          options: [
            { id: 'cannon', label: 'Victory Phoenix Cannon: a level 1 or lower Destruction Magic Spell (200 recoil)' },
            { id: 'chalice', label: 'Overflowing Chalice: a Spell of a different Spell School' },
          ],
          cancellable: true,
        });
        if (wahl?.optionId === 'chalice') { kelch.vorgewaehlt(engine, pi); return; }
        if (wahl?.optionId !== 'cannon') { kelch.verbrauchen(engine, pi); return; }
        gewaehlt = true;
      }

      // Prompt: "Cast another Spell with [Hero Name] (200 recoil)?"
      const confirmed = gewaehlt || await engine._mitSpellAuswahl(() => ctx.promptConfirmEffect({   // W48a: Zeitfenster der Spell-Auswahl (keine Surprise aktivierbar)
        title: 'Victory Phoenix Cannon',
        message: `Cast another Spell with ${hero.name} (200 recoil)?`,
      }));
      if (!confirmed) return;

      // Player picks a spell from hand
      const bonusRes = await folgezauber.waehlenUndWirken(engine, {
        pi, heroIdx, feld, karten: eligibleSpells, titel: 'Victory Phoenix Cannon',
        beschreibung: 'Choose a Lv1 or lower Destruction Magic Spell to cast.',
        kopie: { maxStufe: 1 },   // die Kopie, die „level 1 or lower" ist (Divine Gift of Magic senkt genau eine)
      });
      if (!bonusRes || bonusRes.cancelled) return;   // abgebrochen → kein Rueckstoss
      kelch.verbrauchen(engine, pi);   // genutzt: der Chalice geht für diesen Spell leer aus

      engine.sync();
      await engine._delay(300);

      // ── Phase 3: 200 recoil AFTER everything resolves ──
      if (hero.hp > 0 && !gs.result) {
        engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: ctx.cardHeroOwner, heroIdx, zoneSlot: -1 });
        await engine._delay(200);
        // `festesZiel`: Rueckstoss trifft immer den Wirker (s. Phoenix Tackle).
        await ctx.dealDamage(hero, 200, 'other', { festesZiel: true });
        engine.log('recoil', { hero: hero.name, amount: 200, by: 'Victory Phoenix Cannon' });
        engine.sync();
      }
    },
  },
};
