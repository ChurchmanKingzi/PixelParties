// ═══════════════════════════════════════════
//  CARD EFFECT: "Blind Destruction"
//  Spell (Normal, Lv1, Destruction Magic)   ← Level ab v737 (war 2)
//
//  „Send all Artifacts equipped to all Heroes on the board, except the
//   user, to the discard pile. Every Hero takes 50 damage times the
//   number of their Artifacts discarded by this effect.\"
//
//  Lesart
//  ──────
//  • „except the user\" nimmt den WIRKENDEN HELDEN aus der Menge der
//    Helden heraus — seine Ausruestung bleibt liegen, und er nimmt
//    folglich auch keinen Schaden. Alle uebrigen Helden BEIDER Seiten
//    sind betroffen, die eigenen eingeschlossen: „blind\" ist hier
//    Programm.
//  • Gezaehlt wird pro Held, was DIESER Effekt tatsaechlich abgeraeumt
//    hat. Was an einer Schutzklausel haengenbleibt (Cardinal-Immunitaet,
//    `immovable`, Defending the Gate, Effekt-Waechter), zaehlt nicht
//    mit — kein Schaden fuer ein Artefakt, das noch da ist.
//  • Reihenfolge wie im Text: ERST alles abraeumen, DANN der Schaden.
//    Sonst koennte ein Heldentod mitten im Abraeumen die restliche
//    Ausruestung verschieben.
//  • Der Schaden ist Effektschaden vom Zauber, kein Angriff — Rueckstoss
//    und Angriffsreiter greifen nicht.
//  • Als Ruling (Al 26.10.): Ein Held, der KOMPLETT immun gegen die Wirkung
//    ist („unaffected": Rook of Kings [B], Castling „negate any effects on
//    that Hero", Black-Thorn Dragon „unaffected by all Spells"), behaelt seine
//    Ausruestung UND nimmt keinen Schaden. Reine Schadensimmunitaet (Shielded,
//    Carris, Schadensnegation) schuetzt die Ausruestung NICHT: die Artefakte
//    werden abgelegt, nur der Schaden faellt aus.
//
//  Auftritt (v738, Als Vorgabe 5.9.)
//  ─────────────────────────────────
//  Hohe Stichflammen (`flame_jet`) in ZWEI Wellen, passend zur
//  Reihenfolge des Textes: erst schiessen sie ueber jedem betroffenen
//  Artefakt hoch und huellen es ein, dann — nachdem alles abgeraeumt
//  ist — ueber den Helden selbst.
//
//  Innerhalb einer Welle laeuft alles GLEICHZEITIG, nicht Held fuer
//  Held: der Zauber ist ein einziger Schlag. Erst stehen alle Saeulen,
//  dann faellt der gesamte Schaden ohne Pause dazwischen.
// ═══════════════════════════════════════════

const { hasCardType, heldSeite } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { kreaturAlsAnwender } = require('./_kreatur-wirker-shared');

const CARD_NAME = 'Blind Destruction';
const DAMAGE_JE_ARTEFAKT = 50;

/** Alle an diesem Helden ausgeruesteten Artefakte. */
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

/** Alle betroffenen Helden — beide Seiten, ohne den Wirker. */
function betroffeneHelden(engine, casterPi, casterHeroIdx) {
  const treffer = [];
  const gs = engine.gs;
  for (let pi = 0; pi < (gs.players || []).length; pi++) {
    const ps = gs.players[pi];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      if (pi === casterPi && hi === casterHeroIdx && !kreaturAlsAnwender(engine)) continue;   // „except the user\" — wirkt eine Creature (Skeleton Priest), ist SIE der Anwender
      const hero = ps.heroes[hi];
      if (!hero?.name) continue;
      const eq = ausruestungAm(engine, pi, hi);
      if (eq.length === 0) continue;
      treffer.push({ pi, heroIdx: hi, hero, ausruestung: eq });
    }
  }
  return treffer;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_jet' }, impactMs: 260,
  },

  cpuMeta: {
    dealsDamage: true,
    // Trifft auch die EIGENEN Helden — der Pilot soll das einpreisen.
    hitsOwnSide: true,
  },

  /** Spielbar, sobald irgendwo ausserhalb des Wirkers Ausruestung liegt. */
  /** „except the user": trägt nur der Wirker selbst Ausrüstung, kann ER die Karte nicht spielen. */
  canPlayWithHero(gs, pi, heroIdx, _cd, engine) {
    if (!engine) return true;
    return betroffeneHelden(engine, heldSeite(gs, pi, heroIdx), heroIdx).length > 0;   // Brettseite des Wirkers (auch eines geliehenen)
  },

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    for (let p = 0; p < (gs.players || []).length; p++) {
      for (let hi = 0; hi < (gs.players[p]?.heroes || []).length; hi++) {
        if (ausruestungAm(engine, p, hi).length > 0) return true;
      }
    }
    return false;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const casterHeroIdx = ctx.cardHeroIdx;

      const betroffen = betroffeneHelden(engine, ctx.cardHeroOwner ?? pi, casterHeroIdx);   // Als Befund 29.9.: „except the user“ = Brettseite des Wirkers
      if (betroffen.length === 0) { gs._spellCancelled = true; return; }

      // Ida („never hit more than 1 target"): EIN gewählter Held statt aller (wie Cataclysm, Armageddon). Die Wahl öffnet die Reaktionsfenster selbst.
      const wf = engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, casterHeroIdx);
      const einzel = !!wf?.forcesSingleTarget;
      if (einzel) {
        const t = await ctx.promptDamageTarget({
          side: 'any', types: ['hero'], damageType: 'destruction_spell', baseDamage: DAMAGE_JE_ARTEFAKT,
          title: CARD_NAME, description: 'Choose the 1 Hero this Spell hits.',
          confirmLabel: '💥 Destroy!', confirmClass: 'btn-danger', cancellable: false,   // pflichtwahl: Idas Einzelziel-Wahl ist Pflicht, wie in `actionAoeHit`
          condition: (x) => betroffen.some(e => e.pi === x.owner && e.heroIdx === x.heroIdx),
        });
        if (!t) return;
        for (let i = betroffen.length - 1; i >= 0; i--) if (betroffen[i].pi !== t.owner || betroffen[i].heroIdx !== t.heroIdx) betroffen.splice(i, 1);
        if (betroffen.length === 0) return;
      }

      // Auftritt: ab hier gibt es keine Abbruchstelle mehr — der Zauber
      // laeuft ohne Zielwahl und ohne Kosten durch (Regel v736).
      await engine.showTriggeredEffect(CARD_NAME);

      // ★ AoE-Prinzip (CARD_API „Schaden an mehreren Zielen", Schritt „Reagieren"): alle betroffenen Helden dürfen reagieren, BEVOR etwas
      // abgeräumt wird (Surprises wie Booby Trap, Storm Ring/MOE Shield, Rook of Kings [B], Castling). Der Schlussschlag unten läuft ohne
      // Fenster (`postTargetCheck: false`), weil sie hier schon gelaufen sind — nach dem Abräumen wäre es zu spät. Negiert: nichts passiert.
      {
        const ziele = betroffen.map(e => ({ type: 'hero', owner: e.pi, heroIdx: e.heroIdx, cardName: e.hero.name }));
        const sr = einzel ? null : await engine.preDamageMultiTargetWindow(ctx.card, ziele, { simultan: true, damageType: 'destruction_spell' });
        if (sr?.effectNegated) return;
        // Per Fenster-Immunität geschützte Helden („unaffected": Rook of Kings [B], Castling, Divine Gift of Rain …) und der Held mit „unaffected by all Spells"
        // (Black-Thorn Dragon, `heroHasSpellImmunity`): weder ihre Ausrüstung wird abgeräumt noch nehmen sie Schaden.
        // Als Ruling (Al 26.10.): komplett immun gegen die Wirkung = Ausrüstung bleibt UND kein Schaden. Reine SCHADENS-Immunität (Shielded, Carris, Schadensnegation)
        // schützt die Ausrüstung NICHT — die Artefakte werden trotzdem abgelegt (der Schaden fällt dort aus).
        for (let i = betroffen.length - 1; i >= 0; i--) {
          if (engine.hasEffectImmunity(betroffen[i].pi, betroffen[i].heroIdx, ctx.card) || engine.heroHasSpellImmunity(betroffen[i].pi, betroffen[i].heroIdx)) betroffen.splice(i, 1);
        }
        // ★ Ruling 2.12.2026 (Spielgestalter): Ausrüstung eines Helden abräumen ist ein Nicht-Schaden-Effekt auf IHN — Resistance fängt es ab (ein Block je Held,
        // wie Exorcism/Disarm/Pressure Projectile). Abgefangen: die Ausrüstung bleibt, und da nichts „by this effect" fiel, gibt es auch keinen Schaden.
        for (let i = betroffen.length - 1; i >= 0; i--) {
          const e = betroffen[i];
          if (!(gs.players[e.pi]?.heroes?.[e.heroIdx]?.hp > 0)) continue;
          if (await engine.heroNonDamageEffectBlocked(e.pi, e.heroIdx, 'unequip', { sourceOwner: pi, source: ctx.card })) betroffen.splice(i, 1);
        }
        if (betroffen.length === 0) return;
      }

      // ── Welle 1: Stichflammen ueber der Ausruestung ──────────────
      let gestaffelt = 0;
      for (const eintrag of betroffen) {
        for (const inst of eintrag.ausruestung) {
          engine._broadcastEvent('play_zone_animation', {
            type: 'flame_jet', owner: eintrag.pi,
            heroIdx: eintrag.heroIdx, zoneSlot: inst.zoneSlot,
          });
          gestaffelt++;
          if (gestaffelt % 2 === 0) await engine._delay(90);
        }
      }
      // Die Saeulen brennen, BEVOR die Karten verschwinden — sonst
      // stuende die Flamme ueber einer leeren Zone.
      await engine._delay(430);

      // ── Schritt 1: abraeumen, und dabei zaehlen, was WIRKLICH faellt ──
      // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer ueber ALLE
      // Helden hinweg — der Zauber raeumt eine ganze Ausruestungswelle
      // ab. Enhanced Guard Dog zaehlt nur die Karten SEINER Seite (`jeSeite`).
      const alle = engine.zerstoerReihenfolge(betroffen.flatMap(e => e.ausruestung || []), pi);
      const negiertVor = engine.zerstoerungenNegiert;
      engine.beginDestroyScope(alle.length, null, { jeSeite: alle });
      try {
        await engine.gemeinsamerAbgang(alle, async () => {
        for (const eintrag of betroffen) eintrag.gefallen = 0;
        for (const inst of alle) {
          const vorher = inst.zone;
          await engine.actionDestroyCard(ctx.card, inst, { sourceName: CARD_NAME });
          if (engine.zerstoerungenNegiert > negiertVor) break;
          // „discarded by this effect": nur zaehlen, was wirklich abgeworfen ist — Schutzklauseln lassen `actionDestroyCard` still
          // aussteigen, ein auf die Hand zurueckgeholtes Artefakt (Spirit of the Shattered Trident) ist nicht abgeworfen.
          // The White Eye (`returnsToHandWhenSentToDiscard`) WAR in der Ablage und kommt erst danach auf die Hand: zaehlt.
          if (vorher === 'support' && (inst.zone === 'discard' || (inst.zone === 'hand' && loadCardEffect(inst.name)?.returnsToHandWhenSentToDiscard))) betroffen.find(e => e.ausruestung.includes(inst)).gefallen++;
        }
        });
      } finally { engine.endDestroyScope(); }
      if (engine.zerstoerungenNegiert > negiertVor) { engine.sync(); return; }   // Enhanced Guard Dog: die ganze Karte ist negiert, auch der Schaden
      engine.sync();
      await engine._delay(260);

      // ── Welle 2: alle Helden GLEICHZEITIG ─────────────────────────
      // Al 5.9.: entweder Flamme+Schaden je Held nacheinander oder
      // alles auf einmal. Gewaehlt ist „auf einmal", weil der Zauber
      // EIN Schlag ist und der Schaden ohnehin gesammelt auf dem
      // Brett landet — nacheinander sah es aus, als kaeme erst eine
      // Reihe Flammen und dann irgendwann der Schaden.
      const treffer = betroffen.filter(x => x.gefallen > 0
        && gs.players[x.pi]?.heroes?.[x.heroIdx]?.hp > 0);

      for (const eintrag of treffer) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'flame_jet', owner: eintrag.pi, heroIdx: eintrag.heroIdx, zoneSlot: -1,
        });
      }
      engine.sync();
      // Die Saeulen stehen, dann faellt der Schaden — in einem Zug fuer
      // alle, ohne Pause dazwischen.
      await engine._delay(420);

      // ★★ v1185: Flaechenklammer ergaenzt („Interference"). Der Zauber
      // ist ausdruecklich EIN Schlag (siehe Kommentar oben), traf aber
      // ohne Klammer — der Schutz griff nie. Kreaturen trifft er nicht,
      // das Anti-AoE-Fenster bleibt deshalb aussen vor.
      // ★ v1392: über die EINE Stelle für Mehrfachtreffer; Schaden je
      // Ziel abgestuft (`amount`). Reaktionsfenster wie bisher aus.
      await engine.dealDamageToTargets(
        { name: CARD_NAME, owner: pi, heroIdx: casterHeroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Angreifers
        treffer.map(e => ({ type: 'hero', owner: e.pi, heroIdx: e.heroIdx, amount: DAMAGE_JE_ARTEFAKT * e.gefallen })),
        { damageType: 'destruction_spell', sourceName: CARD_NAME, hitDelay: 0,
          surpriseCheck: false, postTargetCheck: false },
      );
      await engine._delay(240);

      engine.sync();
    },
  },
};
