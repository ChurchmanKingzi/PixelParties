'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Cheering Rabbit"
//  Creature (Normal, Lv 0, Summoning Magic, 30 HP)
//
//  „The corresponding Hero deals 50 additional damage with the first Attack or Spell it uses each turn."
//  „Corresponding Hero" = der Held, in dessen Support Zone das Kaninchen steht (Brettseite des Platzes).
//
//  ── „FIRST ATTACK OR SPELL IT USES EACH TURN" ───────────────────────────
//  Die Engine zählt je Held und Zug, wie viele Attacks/Spells er benutzt hat (`heldWuerfeDiesenZug`, `zaehleAlsArt`), und sagt, welcher Wurf gerade aufgelöst wird (`laufenderWurf`):
//  • Gespielte Attack-/Spell-Karte (Auflösungsstapel, auch Sofort-Güsse: Victory Phoenix Cannon, Archibald, Nieht …): wird NACH der Auflösung gezählt — sie ist der erste Wurf, solange
//    der Zähler 0 ist und die Quelle die aufgelöste Karte ist. Auch ein ganz negierter oder abgebrochener Wurf zählt als benutzt, sobald er die Zählung erreicht.
//  • Effekt, der nur als Attack/Spell ZÄHLT (Alice, Broghan, Brackle, Heragas, Patty, Arthor; Bamboo Staff, Sacrificial Dagger, Infected Greatmaw, Javelin Throw, Sword in a Bottle,
//    Future Tech Fists, Alluring Light …: `alsAttackKette`/`alsSpellKette`): wird VOR der Auflösung gezählt — er ist der erste Wurf, wenn der Zähler genau 1 (er selbst) ist. Jeder
//    Schaden des Helden während dieses Wurfs gehört dazu (auch wenn die Quelle den Heldennamen trägt: Bamboo Staff, Dagger, Greatmaw, Alluring Light).
//  • Läuft darunter noch ein ANDERER (ungezählter) Wurf desselben Helden, ist der innere nie der erste (Victory Phoenix Cannon → Magic Arrows, Nieht → Bonus-Attack).
//  Befund 30.11.: vorher wurde nach Namen geraten — Alice & Co. bekamen den Bonus nie, Bamboo Staff/Dagger/Greatmaw/Alluring Light weiter nie, Folgegüsse im ersten Wurf zusätzlich.
//  • Duel: jeder Schlag ist eine eigene Attack — nur der ERSTE Schlag jedes Duellanten (A und B) kann der erste Wurf sein (`mitAlsArtWurf` mit `erster`, `_hero-duel-shared`).
//    Love Shot: der performte Attack/Spell ist ein Wurf des geliehenen Helden (Befund 30.11.: dessen Kaninchen gab vorher nie den Bonus).
//  Heldeneffekte, die NICHT als Attack/Spell gelten (Siphem, Vena, Feral, Bakhm, Rha'Bi …), sind kein Wurf: kein Bonus.
//  Ein Wurf, den der Klon (Clone) kopiert, ist kein Gebrauch des Helden: die Kopie bekommt den Bonus nicht (die Quelle ist der Klon).
//
//  ── „50 ADDITIONAL DAMAGE" ──────────────────────────────────────────────
//  JEDER Schadensvorgang des ersten Wurfs, dessen Quelle der Held ist (`quelleIstHeld`), bekommt +50 — gegen ALLE Ziele eines Flächenschlags und für ALLE
//  aufeinanderfolgenden Treffer (Chain Lightning & Co.). Helden-Ziele über `beforeDamage` (True Damage: `beforeTrueDamage`, nur Erhöhungen), Kreaturen-Ziele über `beforeCreatureDamageBatch`; `modifyAmount(+50)` (flat, „Punkt vor Strich":
//  Verdopplungen verdoppeln den Bonus nicht, Abzüge des Ziels wirken). Nur Schaden > 0 (kein Bonus auf einen Treffer, der 0 ist), nie auf den Helden selbst (Rückstoß), nie Status-Schaden
//  (Gift/Brand), nie Schaden anderer Quellen (Surprises, Kreaturen).
//  Mehrere Kaninchen am selben Helden wirken einzeln (+50 je Kaninchen). Steht das Kaninchen still (Frost/Betäubung/Negation), ruht der Bonus (Hook-Filter).
// ═══════════════════════════════════════════

const { schadenKommt } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { companionGlow } = require('./_bonded-companions-shared');

const CARD_NAME = 'Cheering Rabbit';
const { zugFeld } = require('./_opp');
const BONUS = 50;
const KEIN_WURF_SCHADEN = new Set(['status', 'burn', 'poison', 'recoil', 'bleed']);

/** Fällt der Hero im selben Schlag (Cataclysm), zählt er für dessen restliche Schadensberechnung noch: alle Ziele werden gleichzeitig getroffen. */
const imSpiel = (ctx, hero) => !!hero?.name && (hero.hp > 0 || ctx._engine.heldTodAufgeschoben(hero));

/** Das Kaninchen leuchtet einmal je Wurf auf (nicht je Treffer). */
function anzeigen(ctx, wurf) {
  const engine = ctx._engine;
  const key = `${engine.gs.turn}${zugFeld(engine.gs)}:${wurf?.name}`;
  if (ctx.card._cheerKey === key) return;
  ctx.card._cheerKey = key;
  companionGlow(engine, ctx.card);
}

/** Der Wurf, zu dem dieser Treffer gehört, wenn er der erste Attack/Spell des Helden in diesem Zug ist — sonst `null`. `quelle` = Schadensquelle, `typ` = Schadenstyp. */
function ersterWurf(ctx, quelle, typ, hero) {
  const engine = ctx._engine;
  if (KEIN_WURF_SCHADEN.has(typ)) return null;
  if (!quelle) return null;
  const seite = ctx.cardHeroOwner ?? ctx.card.owner;
  if (!engine.quelleIstHeld(quelle, seite, ctx.cardHeroIdx)) return null;
  // Eine Reaction aus der Hand (Demonic Invasion, Epic Entrance …), die sein erster Attack/Spell dieses Zuges ist: schon mit dem Ausspielen gezählt, kein Eintrag in `laufenderWurf`
  const rx = hero._reaktionErster;
  if (rx && rx.turn === engine.gs.turn && rx.z === zugFeld(engine.gs) && engine.heldWuerfeDiesenZug(hero) === 1 && (quelle.name === rx.name || quelle.cardName === rx.name)) return rx;
  const wurf = engine.laufenderWurf(seite, ctx.cardHeroIdx);
  if (!wurf) return null;
  if (typeof wurf.erster === 'boolean') return (wurf.eigen && wurf.erster) ? wurf : null;   // der Aufrufer weiß es selbst (Duel: nur der erste Schlag jedes Duellanten)
  if (wurf.andere > 0) return null;                                     // ein früherer Wurf dieses Helden läuft noch (Folgeguss)
  const n = engine.heldWuerfeVorLaufender(hero);
  if (wurf.art) return (wurf.eigen && engine.heldWuerfeDiesenZug(hero) === 1) ? wurf : null;           // als Attack/Spell gezählter Effekt dieses Helden: VOR der Auflösung gezählt
  if (quelle.name !== wurf.name && quelle.cardName !== wurf.name) return null;
  return (wurf.eigen !== false && n === 0) ? wurf : null;               // gespielte Karte: NACH der Auflösung gezählt (`eigen` null = Weg ohne Wirker-Angabe)
}

module.exports = {
  activeIn: ['support'],

  /** Schadensvorschau der Zielwahl: läuft gerade der erste Attack/Spell-Wurf des Heroes in diesem Zug? */
  estimateDamageBonus(engine, seite, heroIdx, baseDamage, damageType, opts, inst) {
    const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
    const wurf = engine.laufenderWurf(seite, heroIdx);
    if (!hero?.name || damageType === 'creature') return baseDamage;
    // Effekt, der als Attack/Spell ZÄHLT (Bamboo Staff, Broghan, Alice …): sein Wurf beginnt erst nach der Zielwahl — er wird der erste, wenn der Hero diesen Zug noch keinen hatte und keiner läuft.
    const sk = opts?.quelle && loadCardEffect(opts.quelle.name || opts.quelle);
    if (sk?.treatedAsAttack || sk?.treatedAsSpell) return baseDamage + (!wurf && engine.heldWuerfeDiesenZug(hero) === 0 ? BONUS : 0);
    if (!wurf) return baseDamage;
    const quelle = { name: wurf.name, owner: seite, heroIdx, _heroAttackSource: true };
    return baseDamage + (ersterWurf({ _engine: engine, card: inst, cardHeroOwner: seite, cardHeroIdx: heroIdx }, quelle, damageType, hero) ? BONUS : 0);
  },

  hooks: {
    beforeDamage: (ctx) => {
      if (ctx.cardZone !== 'support') return;
      const hero = ctx.attachedHero;
      if (!imSpiel(ctx, hero) || !schadenKommt(ctx)) return;
      if (ctx.target === hero) return;                                  // Rückstoß/Selbstschaden: kein Schaden, „den der Held austeilt"
      const wurf = ersterWurf(ctx, ctx.source, ctx.type, hero);
      if (!wurf) return;
      ctx.modifyAmount(BONUS);
      anzeigen(ctx, wurf);
    },

    /** True Damage (Rockfall, Piercer of Heavens, Surefire Shot …): „cannot be reduced or negated" schützt nur vor Senkungen — der Bonus ERHÖHT (Engine `beforeTrueDamage`). */
    beforeTrueDamage: (ctx) => {
      if (ctx.cardZone !== 'support') return;
      const hero = ctx.attachedHero;
      if (!imSpiel(ctx, hero) || !schadenKommt(ctx)) return;
      if (ctx.target === hero) return;
      const wurf = ersterWurf(ctx, ctx.source, ctx.type, hero);
      if (!wurf) return;
      ctx.modifyAmount(BONUS);
      anzeigen(ctx, wurf);
    },

    beforeCreatureDamageBatch: (ctx) => {
      if (ctx.cardZone !== 'support') return;
      const hero = ctx.attachedHero;
      if (!imSpiel(ctx, hero)) return;
      for (const e of (ctx.entries || [])) {
        if (e.cancelled || !schadenKommt(e)) continue;
        const wurf = ersterWurf(ctx, e.source, e.type, hero);
        if (!wurf) continue;
        e.modifyAmount(BONUS);
        anzeigen(ctx, wurf);
      }
    },
  },
};
