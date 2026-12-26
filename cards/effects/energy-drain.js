// ═══════════════════════════════════════════
//  CARD EFFECT: "Energy Drain"
//  Spell (Normal), Lv2, PP ART
//  Spell Schools: Destruction Magic + Support Magic
//
//  "Heal the user for 100 HP. Then, deal damage
//   equal to half the HP healed to all targets your
//   opponent controls (rounded up)."
//
//  Als Ruling (5.8.) — der springende Punkt
//  ────────────────────────────────────────
//  Der AoE-Schaden richtet sich nach der TATSAECHLICH
//  geheilten HP, nicht nach den nominellen 100:
//  wurden nur 50 geheilt, sind es nur 25 Schaden.
//
//  Deshalb wird der Heilbetrag GEMESSEN (HP vorher
//  gegen HP nachher) statt gerechnet. Das deckt alle
//  Faelle automatisch ab, ohne dass die Karte sie
//  einzeln kennen muss:
//    • Held fast voll  -> nur die fehlende Differenz
//    • Held voll       -> 0 geheilt, 0 Schaden
//    • Heilung blockiert (Gift + `blocksPoisonHeal`)
//    • Heilung umgekehrt (Grand Inquisitor Karian)
//      -> negative Differenz, auf 0 geklemmt
//    • Max-HP-Buffs, die die Obergrenze verschieben
//
//  Level in cards.json von 1 auf 2 angehoben (Als
//  Vorgabe 5.8.), Effekttext unveraendert.
// ═══════════════════════════════════════════

const { kreaturAlsAnwender } = require('./_kreatur-wirker-shared');
const { heldSeite } = require('./_hooks');

const CARD_NAME = 'Energy Drain';
const HEAL_AMOUNT = 100;

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (siehe CARD_API): bei einer
  // Negation spielt die Engine diese Bilder, damit der abgewehrte
  // Zauber sichtbar bleibt.
  spellVisual: {
    projectile: { projectileShape: 'bubble', duration: 520 },
    stagger: 110, flightMs: 330,
  },

  /** Heilt der Spell den Nutzer nicht (volle HP, unheilbar), macht er auch keinen Schaden: komplett nutzlos, also nicht spielbar. */
  canPlayWithHero(gs, pi, heroIdx, _cd, engine) {
    if (!engine) return true;
    const kreatur = kreaturAlsAnwender(engine);
    if (kreatur) {
      const s = kreatur.inst && anwenderHp({ _engine: engine }, {});
      return !s || s.hp < s.max;
    }
    const seite = heldSeite(gs, pi, heroIdx), hero = gs.players[seite]?.heroes?.[heroIdx];
    if (!hero?.name) return false;
    return !engine._heroHealBlockedObj(hero) && !engine.heilungOhneWirkung(hero, pi, { name: CARD_NAME, owner: pi, heroIdx, heroOwner: seite });
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero || engine.wirkerBesiegt(hero)) return;

      // Heilung und Schaden sind EIN Zauber: die Reaktionsfenster des Flächenschlags (`aoeHit`) laufen VOR der Heilung (`vorTreffern`) — negiert der Gegner
      // den Zauber dort (Invisibility Cloak …), bleibt auch die Heilung aus. Angekündigt wird der erwartete Schaden, getroffen mit dem gemessenen.
      const s = anwenderHp(ctx, hero);
      const erwartet = Math.ceil(Math.max(0, Math.min(HEAL_AMOUNT, s.max - s.hp)) / 2);
      let schon = false;
      const schlag = (damage, vorTreffern) => ctx.aoeHit({
        damage, vorTreffern,
        damageType: 'destruction_spell',
        side: 'enemy',
        types: ['hero', 'creature'],
        // Kein zusaetzlicher Zonen-Effekt: der gruene Strom IST die
        // Animation dieser Karte.
        animationType: null,
        sourceName: CARD_NAME,
      });
      if (erwartet > 0) {
        const treffer = await schlag(erwartet, async () => { schon = true; return { betrag: await heilen(ctx, hero) }; });
        const negiert = gs._spellNegatedByEffect || (treffer?.cancelled && !treffer.wasSingleTarget);
        if (!schon && !negiert) await heilen(ctx, hero);   // kein Ziel da: geheilt wird trotzdem
      } else {   // volle HP: kein Schaden zu erwarten, also kein Fenster
        const schaden = await heilen(ctx, hero);
        if (schaden > 0) await schlag(schaden);
      }
      engine.sync();
    },
  },
};

/** HP des Anwenders: der Hero, oder die Creature, die den Spell wirkt (Demon's Gate) — ihre Heilung lenkt `rueckstossAufKreatur` auf sie um. */
function anwenderHp(ctx, hero) {
  const inst = kreaturAlsAnwender(ctx._engine)?.inst;
  if (!inst) return { hp: hero.hp || 0, max: hero.maxHp || 0 };
  const druck = (ctx._engine.getEffectiveCardData(inst) || {}).hp || 0;
  return { hp: inst.counters.currentHp ?? druck, max: inst.counters.maxHp ?? druck };
}

/** Heilt den Wirker, misst den Zuwachs und zeigt den Blasenstrom; liefert den Schaden (die Hälfte, aufgerundet; 0 = nichts geheilt). */
async function heilen(ctx, hero) {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      // 1) Heilen — und den ECHTEN Zuwachs messen.
      const vorher = anwenderHp(ctx, hero).hp;
      await ctx.healHero(hero, HEAL_AMOUNT);
      const geheilt = Math.max(0, anwenderHp(ctx, hero).hp - vorher);

      // 2) Schaden = die Haelfte davon, aufgerundet.
      const schaden = Math.ceil(geheilt / 2);

      engine.log('energy_drain', {
        player: gs.players[pi]?.username,
        hero: hero.name,
        healed: geheilt,
        damage: schaden,
      });

      // Nichts geheilt (die Heilung wurde unterwegs verhindert) -> nichts zu verteilen.
      if (schaden <= 0) {
        engine.sync();
        return 0;
      }

      // ── ABSAUG-ANIMATION (Als Vorgabe 5.8.) ─────────────────────────
      // Stroeme einzelner gruener BLASEN, die langsam aus ALLEN Zielen
      // heraus und zum geheilten Helden fliegen. Bewusst KEIN Strahl:
      // `play_beam_animation` zeichnet eine Linie, das las sich als
      // schneller Laser.
      //
      // Umgesetzt ueber `play_projectile_animation` mit der neuen Form
      // `projectileShape: 'bubble'` — je Quelle mehrere Blasen mit
      // Versatz, dadurch entsteht ein Strom statt eines Einzelschusses.
      // Die Richtung ist umgekehrt zur ueblichen Angriffs-Anzeige:
      // QUELLE ist das abgesaugte Ziel, ZIEL der Held.
      //
      // Steht NACH der Heilmessung: bei 0 geheilten HP kommt die Karte
      // gar nicht bis hierher, also gibt es dann auch keine Animation.
      const BLASEN_JE_QUELLE = 5;
      const BLASEN_ABSTAND_MS = 130;   // Versatz innerhalb eines Stroms
      const BLASEN_FLUGZEIT_MS = 1500; // langsam, wie gewuenscht

      const oi = engine.opponentOf(pi);
      const quellen = [];
      // Kontrolle statt Seite (Styx 28.9.) — Blasen nur aus dem, was
      // aoeHit (side 'enemy') auch trifft; `owner` = physische Spalte.
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oi)) {
        if (!h?.name || h.hp <= 0) continue;
        quellen.push({ owner: physOwner, heroIdx: hi, zoneSlot: undefined });
      }
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || !engine.istTarget(inst)) continue;
        if ((inst.controller ?? inst.owner) !== oi) continue;
        quellen.push({ owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
      }

      if (quellen.length) {
        for (let n = 0; n < BLASEN_JE_QUELLE; n++) {
          // Alle Quellen gleichzeitig, damit die Stroeme parallel
          // laufen; der Versatz entsteht ueber die Wellen-Schleife.
          for (const q of quellen) {
            engine._broadcastEvent('play_projectile_animation', {
              sourceOwner: q.owner,
              sourceHeroIdx: q.heroIdx,
              ...(q.zoneSlot != null ? { sourceZoneSlot: q.zoneSlot } : {}),
              targetOwner: pi,
              targetHeroIdx: heroIdx,
              projectileShape: 'bubble',
              noTrail: true,
              duration: BLASEN_FLUGZEIT_MS,
              // Leichte Groessen- und Farbstreuung, damit der Strom
              // nicht wie eine Perlenkette aussieht.
              emojiStyle: {
                width: (10 + Math.round(Math.random() * 8)) + 'px',
                height: (10 + Math.round(Math.random() * 8)) + 'px',
                opacity: 0.75 + Math.random() * 0.25,
              },
            });
          }
          if (n < BLASEN_JE_QUELLE - 1) await engine._delay(BLASEN_ABSTAND_MS);
        }
        // Letzte Blasen ankommen lassen, bevor die Schadenszahlen
        // erscheinen. Gesamtdauer bleibt damit knapp unter 2 s.
        await engine._delay(900);
      }
      return schaden;
}
