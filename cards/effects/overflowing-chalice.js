// ═══════════════════════════════════════════
//  CARD EFFECT: "Overflowing Chalice"
//  Potion (Normal) — neuer Text (Spielgestalter 2.1.2027):
//
//  "During this Action Phase, the first time a Hero you control uses a Spell, you may immediately use a Spell of a
//  different Spell School with it afterwards as an additional Action."
//
//  · Der zweite Spell kommt von der HAND und läuft über dasselbe Interface wie bei Victory Phoenix Cannon
//    (`_folgezauber-shared.js`), nur mit dem Filter „andere Schule". Der Hero braucht die Abilities dafür.
//  · „A different Spell School": der zweite Spell hat mindestens eine Schule, die der erste nicht hat.
//  · „Uses": auch ein negierter erster Spell ist benutzt (`afterSpellPrevented`), ebenso Reactions und Surprises.
//  · „The first time": der zuerst BEGONNENE Spell der Action Phase; ein Spell, den er selbst wirkt, ist nicht der
//    erste. Lässt sich danach nichts wirken (oder lehnt man ab), ist die Gelegenheit vorbei.
//  · Victory Phoenix Cannon hat einen eigenen Folgezauber: beides schließt sich aus, der Spieler wählt (dort).
//  · Nach der Action Phase (Main Phase 2) bewirkt die Karte nichts mehr und ist nicht aktivierbar.
//
//  Umsetzung: ein Marker im Gelöscht-Stapel (`_nachwirkung`, Bauform Liquid Luck) hört auf die Spells;
//  `ps._kelchZug` = Zug, in dem er scharf ist (Anzeige oben am Brett).
// ═══════════════════════════════════════════

const folgezauber = require('./_folgezauber-shared');

const CARD_NAME = 'Overflowing Chalice';
const ACTION = 3;

/** Die scharfen Kelche dieses Spielers. */
const marker = (engine, pi) => engine.cardInstances.filter(c => c.name === CARD_NAME && c.counters?.kelchSpieler === pi && c.counters.kelchZug === engine.gs.turn);

/** Der Effekt ist genutzt oder vorbei: Marker und Anzeige weg. */
function verbrauchen(engine, pi) {
  for (const m of marker(engine, pi)) engine._untrackCard(m.id);
  const ps = engine.gs.players[pi];
  if (ps?._kelchZug != null) delete ps._kelchZug;
}

/** Löst `spellName` gerade INNERHALB eines anderen Spells auf, den ein Hero dieses Spielers benutzt? Dann ist jener der erste. */
function imAnderenSpell(engine, pi, spellName) {
  const gs = engine.gs, db = engine._getCardDB();
  const stapel = (gs._resolvingPlayStack || []).map((name, i) => ({ name, w: (gs._resolvingPlayWirker || [])[i] }));
  if (stapel.at(-1)?.name === spellName) stapel.pop();
  return stapel.some(({ name, w }) => w && db[name]?.cardType === 'Spell' && engine.kontrolleurVonHeld(w.seite, w.heroIdx) === pi);
}

/** Die Spells anderer Schulen, die dieser Hero nach `cd` noch benutzen kann. */
function folgen(engine, { pi, heroIdx, feld, cd }) {
  const gs = engine.gs;
  if (gs.currentPhase !== ACTION || gs.result || engine.wirkerBesiegt(gs.players[feld]?.heroes?.[heroIdx])) return [];
  if (engine.zusatzaktionGesperrt(pi)) return [];   // „as an additional Action": Duigno, Mission ohne Ladung
  const erste = folgezauber.schulen(cd);
  return folgezauber.liste(engine, { pi, heroIdx, feld, passt: (k) => folgezauber.schulen(k).some(s => !erste.includes(s)) });
}

/** Für Victory Phoenix Cannon: würde ein Kelch auf diesen Spell antworten, und womit? (leer = nein) */
function angebot(engine, { pi, heroIdx, feld = pi, spellName }) {
  if (marker(engine, pi).length === 0 || !(heroIdx >= 0) || engine.gs._spellCasterCreature || imAnderenSpell(engine, pi, spellName)) return [];
  return folgen(engine, { pi, heroIdx, feld, cd: engine._getCardDB()[spellName] });
}

/** Ein Spell ist benutzt: ist er der erste dieser Action Phase, löst der Kelch (jeder gespielte einmal) aus. */
async function ausloesen(ctx) {
  const engine = ctx._engine, gs = engine.gs, pi = ctx.card.counters?.kelchSpieler;
  if (pi == null || ctx.card.counters.kelchZug !== gs.turn || gs.currentPhase !== ACTION) return;
  if (ctx._nurTreffer || ctx.spellCardData?.cardType !== 'Spell' || ctx.casterIdx !== pi || !(ctx.heroIdx >= 0)) return;
  if (gs._spellCasterCreature || imAnderenSpell(engine, pi, ctx.spellName)) return;

  const heroIdx = ctx.heroIdx, feld = ctx.heroOwner ?? pi;
  const kelche = marker(engine, pi);
  const vorgewaehlt = kelche.some(k => k.counters.kelchGewaehlt);   // bei Victory Phoenix Cannon schon entschieden
  const hero = gs.players[feld]?.heroes?.[heroIdx];
  verbrauchen(engine, pi);   // „the first time": jetzt — der Folgezauber selbst löst nichts mehr aus
  for (let i = 0; i < kelche.length; i++) {
    const karten = folgen(engine, { pi, heroIdx, feld, cd: ctx.spellCardData });
    if (karten.length === 0) break;
    if (!(vorgewaehlt && i === 0)) {
      const ja = await engine._mitSpellAuswahl(() => ctx.promptConfirmEffect({
        title: CARD_NAME, message: `Use a Spell of a different Spell School with ${hero.name}?`,
      }));
      if (!ja) continue;
    }
    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: kelche[i].id });
    const erg = await folgezauber.waehlenUndWirken(engine, {
      pi, heroIdx, feld, karten, titel: CARD_NAME, beschreibung: 'Choose a Spell of a different Spell School to use.', kopie: { heroIdx },
    });
    if (erg && !erg.cancelled) engine.log('overflowing_chalice_spell', { player: gs.players[pi]?.username, hero: hero.name });
  }
  engine.sync();
}

/** Hat ein Hero dieses Spielers zwei Spells verschiedener Schulen auf der Hand, die er benutzen kann? (CPU) */
function lohntSich(engine, pi) {
  const gs = engine.gs, db = engine._getCardDB();
  if (gs.currentPhase > ACTION || engine.areActionsBlocked(pi)) return false;
  const spells = [...new Set(gs.players[pi]?.hand || [])].map(n => db[n]).filter(cd => cd?.cardType === 'Spell' && !/reaction|surprise/i.test(cd.subtype || ''));
  return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx, hero }) => {
    if (!hero?.name || hero.hp <= 0) return false;
    const kann = spells.filter(cd => engine.heroMeetsLevelReq(physOwner, heroIdx, cd));
    return kann.some(a => kann.some(b => a !== b && folgezauber.schulen(b).some(s => !folgezauber.schulen(a).includes(s))));
  });
}

module.exports = {
  isPotion: true,
  activeIn: ['deleted'],
  angebot, verbrauchen,
  /** Victory Phoenix Cannon: der Spieler hat den Kelch gewählt — nach der Kanone ohne weitere Ja/Nein-Frage in die Galerie. */
  vorgewaehlt: (engine, pi) => { for (const m of marker(engine, pi)) m.counters.kelchGewaehlt = true; },

  // Gewirkt wird erst in der Action Phase: Zieh- und Suchsperren spielen keine Rolle.
  blockedByHandLock: false,

  // Der Nutzen liegt in der Action Phase und ist für die Sofortbewertung der CPU unsichtbar.
  cpuMeta: { alwaysCommit: lohntSich },
  cpuResponse: (engine, kind, promptData) => (promptData?.type === 'confirm' ? { confirmed: true } : undefined),

  /** Die Action Phase dieses Zugs steht noch bevor (oder läuft), und der Spieler darf überhaupt noch Aktionen ausführen. */
  canActivate: (gs, pi, engine) => (gs.currentPhase || 0) <= ACTION && !engine?.areActionsBlocked?.(pi),

  async resolve(engine, pi) {
    const gs = engine.gs, ps = gs.players[pi];
    if (!ps) return { cancelled: true };
    // Der Trank selbst wird vom Server wie jede Normal Potion gelöscht; der Marker trägt nur die Nachwirkung.
    const m = engine._trackCard(CARD_NAME, pi, 'deleted', -1, -1);
    m.counters._nachwirkung = true;   // gilt weiter, auch wenn der Trank selbst den Gelöscht-Stapel verlässt
    m.counters.kelchSpieler = pi;
    m.counters.kelchZug = gs.turn;
    ps._kelchZug = gs.turn;
    for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
      if (hero?.name && hero.hp > 0) engine._broadcastEvent('play_zone_animation', { type: 'gold_sparkle', owner: physOwner, heroIdx, zoneSlot: -1 });
    }
    engine.log('overflowing_chalice_ready', { player: ps.username });
    engine.sync();
    await engine._delay(600);
    return true;
  },

  hooks: {
    afterSpellResolved: ausloesen,
    afterSpellPrevented: ausloesen,   // negiert ist benutzt (`_action-shared.js`)
    onPhaseEnd: (ctx) => { if (ctx.phaseIndex === ACTION && ctx.card.counters?.kelchSpieler != null) verbrauchen(ctx._engine, ctx.card.counters.kelchSpieler); },
    /** Sicherheitsnetz: übersprungene Action Phase. */
    onTurnStart: (ctx) => {
      const pi = ctx.card.counters?.kelchSpieler;
      if (pi == null || ctx.card.counters.kelchZug === ctx._engine.gs.turn) return;
      ctx._engine._untrackCard(ctx.card.id);
      const ps = ctx._engine.gs.players[pi];
      if (ps?._kelchZug != null && ps._kelchZug !== ctx._engine.gs.turn) delete ps._kelchZug;
    },
  },
};
