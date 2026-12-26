// ═══════════════════════════════════════════
//  SHARED: Zusatzziel-Helden (W76a)
//
//  „When this Hero hits exactly 1 target with a normal <Schule>-Spell/Attack whose original level is lower than this Hero's
//  <Schule>-level, you may choose a second target for the Spell/Attack to hit afterwards."
//    • Bomb Berserker Bartas — normal Destruction Magic Spells   (Destruction Magic)
//    • Grisgar, Emissary of the Demon Lord — normal Decay Magic Spells   (Decay Magic)
//    • Andras, the Human Weapon — normal Attacks   (Fighting)
//
//  EIN Baustein für alle drei (vorher drei Kopien desselben Codes, die auseinanderliefen: Grisgar und Andras kannten
//  weder die Spell-Merkmale noch die Vorabprüfung des Zweitziels). Ein neuer Zusatzziel-Held ruft nur `zweitzielAngebot`.
//
//  Regeln (Al, Welle 76):
//    1. „EXAKT 1 Ziel": das Angebot kommt nur, wenn der Spell im Hauptwurf genau EIN (verschiedenes) Ziel getroffen hat — Zahl der
//       Ziele laut Wurfprotokoll `gs._spellDamageLog` (`ctx.damageTargets`, ohne Doppelte). 0 oder ≥ 2 Ziele → kein Angebot; Flächenschaden an alle
//       (`aoeHit`, schreibt nicht ins Protokoll) → kein Angebot. „Up to N"-Spells (Fireball, Explosion, Magic Arrows) und „any number" (Pyroblast)
//       bieten also nur an, wenn der Spieler genau 1 Ziel gewählt hat.
//    2. Spell-Merkmale (deklarativ am Skript der Karte, kein Namens-Sonderfall): `neverMultiTarget` (Eraser Beam & Co.), `opponentChoosesTarget`
//       (Big Oopsie), `fixedTargetCount` (Chain Lightning) → nie ein Zweitwurf. Optional `zweitwurfMoeglich(engine, gs, pi) → boolean`
//       (z. B. Pyroblast: ohne freie Support Zone gibt es keinen Zweitwurf).
//    3. Das Angebot kommt nur mit einem LEGALEN zweiten Ziel (`engine.zweitwurfHatLegalesZiel`, W75b): dieselbe Ausschluss-/Einzelziel-Regel wie der echte Zweitwurf.
//    4. Der Zweitwurf ist ein Einzelziel-Zweitschlag: `gs._zweitzielWurf` (Wähler: `promptMultiTarget` kappt auf 1 Ziel) und `gs._spellExcludeTargets` = [erstes Ziel]
//       (ALLE Wähler — `promptDamageTarget`, `promptMultiTarget` — nehmen das getroffene Ziel nie wieder). Kosten/Nebenwirkungen, die an die Zahl der getroffenen
//       Ziele hängen („the same number of Pollution Tokens"), gelten für die im Zweitwurf getroffenen Ziele (1).
//
//    5. W77b (Al 26.10.2026, zu W76a-Frage 13: „… dann soll der zweite Treffer nur EINMAL einschlagen!"): der Zweitwurf schlägt auf das zweite Ziel genau EINMAL zu
//       (ein einziger Schlag / Schaden-Vorgang), egal wie oft der Hauptwurf das erste Ziel traf. Das ANGEBOT bleibt: hat der Hauptwurf nur dieses eine Ziel getroffen
//       (egal wie oft — Kirin Firebreath, Future Tech Barrage), darf Bartas & Co. auslösen. **Jeder Spell/jede Attack, der/die dasselbe Ziel mehrfach trifft** („N times",
//       „as many times as", „Trigger this effect as many times as"), rechnet seine Schlagzahl über `zweitwurfSchlaege(gs, n)` — im Zweitwurf ist das 1. Wächter:
//       `scripts/checks/check-zweitwurf-schlaege.js` (auch in `npm test`). Nebenwirkungen skalieren mit den im Zweitwurf getroffenen Zielen (Pyroblast: 1 Ziel = 1 Token).
//
//  `gs._bartasSecondCast` bleibt der allgemeine Zweitwurf-Marker (Saya, Idej Kunagi, Fire Bolts lesen ihn); `gs._zweitzielWurf` ist die engere Marke
//  „ZWEITES ZIEL" (nur diese Helden): Einzelziel-Deckel + Ausschluss ohne Ausnahme.
//
//  ── AKTIONSSPERRE: wird hier bewusst NICHT geprüft (Spielgestalter-Entscheidung 18.11.2026) ──
//  Prinzip des Gestalters: „Eine zweite INSTANZ eines Spells/Angriffs zu wirken ist eine neue Aktion und wird von der Aktionssperre (`engine.areActionsBlocked(pi)`: Overflowing Chalice,
//  Kents Schulden, `_playerActionLockedTurn`, `ps.actionLocked`) blockiert (Saya, Clone, Magic Mirror, Idej Sword Kunagi). Ein zusätzliches ZIEL für denselben, schon ausgegebenen
//  Spell/Angriff dagegen ist dieselbe Aktion und geht auch unter Aktionssperre." Der Zweitwurf von Bartas/Grisgar/Andras („choose a second target for the Attack/Spell to hit afterwards")
//  ist genau das zweite Ziel desselben Wurfs — darum steht in `zweitzielAngebot` KEIN `areActionsBlocked`-Tor (Chalice und Kent belegt: das Angebot kommt, der Zweitwurf läuft).
//  Wer hier ein Tor einbaut, bricht diese Entscheidung. (Das Kettenfenster des Zweitwurfs, `performKettenfenster`, bleibt: Silence & Co. können auch ihn negieren.)
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { zweitwurfFortsetzen } = require('./_monia-shared');

/** Beide Aktions-Flags werden VOR `afterSpellResolved` ausgewertet — was der Zweitwurf an ihnen ändert, wird zurückgesetzt (v1277). */
const AKTIONS_FLAGS = ['_spellFreeAction', '_spellForcesActionConsume'];

/**
 * W77b: Schlagzahl eines Mehrfachtreffer-Spells („deal 50 damage to it as many times as …"). Im Zweitwurf auf das zweite Ziel (`gs._zweitzielWurf`) genau EIN Schlag;
 * sonst die volle Zahl `n`. Der Aufrufer rechnet nur mit dem Rückgabewert (Schleife, Schadenssumme in Beschreibungen).
 * @param {object} gs
 * @param {number} n  Schlagzahl des Hauptwurfs
 * @returns {number}
 */
function zweitwurfSchlaege(gs, n) {
  return gs && gs._zweitzielWurf ? Math.min(1, n) : n;
}

/**
 * Folgetreffer DERSELBEN Attack / desselben Spells (zweites Ziel von Andras, Bartas, Grisgar; alle Ziele von Definitely not Andras): der Skript-Rumpf läuft erneut, aber was VOR der Zielwahl geschah
 * (Abwerfen, Zählen, Zufallskarte), gehört dem Hauptwurf. Der Hauptwurf legt sein Ergebnis mit `hauptwurfMerken(gs, daten)` am Zielprotokoll ab, der Folgetreffer liest es mit `folgetreffer(ctx)`
 * (null = Hauptwurf) und überspringt den Teil (Breaking Strike, Weapon Storm, I Found You!).
 */
function hauptwurfMerken(gs, daten) {
  if (Array.isArray(gs?._spellDamageLog)) Object.defineProperty(gs._spellDamageLog, '_hauptwurf', { value: daten, enumerable: false, configurable: true });
}
function folgetreffer(ctx) { return ctx.card?._hauptwurf || null; }

/**
 * Spielgestalter 25.12.2026 (Nr. 97): Definitely not Andras trifft alle Ziele mit EINER Attack — ihre Zusatzwirkungen (abwerfen, klauen, Beute, Areas entfernen) geschehen EINMAL je Attack, nicht je
 * getroffenem Ziel. `einmalJeAttack(ctx, marke)`: true = die Wirkung darf jetzt geschehen (und gilt als geschehen), false = ein früherer Treffer dieser Attack hat sie schon gehabt; `{ nurFragen: true }`
 * verbraucht sie nicht. Das zweite Ziel von Andras, Bartas und Grisgar ist dagegen ein eigener zweiter Schlag (Nr. 83) und hat sie wieder. Wirkungen AM getroffenen Ziel (Gift, Stun, Blind) laufen je Ziel.
 */
function einmalJeAttack(ctx, marke, { nurFragen = false } = {}) {
  const gs = ctx._engine.gs;
  if (!gs._alleZieleLaeuft && !gs._spellDamageLog?._hauptwurf) hauptwurfMerken(gs, {});
  const haupt = gs._alleZieleLaeuft ? ctx.card?._hauptwurf : gs._spellDamageLog?._hauptwurf;
  if (!haupt) return true;
  const frei = !haupt[`_einmal_${marke}`];
  if (frei && !nurFragen) haupt[`_einmal_${marke}`] = true;
  return frei;
}

/**
 * Das Merkmal-Gate: darf dieser Spell/diese Attack überhaupt einen Zweitwurf bekommen? (deklarativ gelesen)
 * @returns {boolean}
 */
function spellErlaubtZweitziel(spellModul) {
  if (!spellModul) return true;
  if (spellModul.neverMultiTarget) return false;        // „can never hit more than 1 target" (Eraser Beam, Basketskull …)
  if (spellModul.opponentChoosesTarget) return false;   // der GEGNER wählt das Ziel (Big Oopsie)
  if (spellModul.fixedTargetCount) return false;        // die Zielzahl steht im Kartentext (Chain Lightning)
  return true;
}

/**
 * @param {object} ctx  `afterSpellResolved`-Kontext des Heldenskripts
 * @param {object} cfg
 * @param {string} cfg.heldName      Kartenname des Helden (Prompt-Titel)
 * @param {'Spell'|'Attack'} cfg.kind
 * @param {string} [cfg.zauberSchule]   Spell-Schule des Spells (nur kind 'Spell'): 'Destruction Magic' | 'Decay Magic'
 * @param {string} cfg.faehigkeit    Fähigkeit, deren Stufe verglichen wird: 'Destruction Magic' | 'Decay Magic' | 'Fighting'
 * @param {string} [cfg.stufe]  'original' = Kartentext sagt "original level" (Bartas, Andras); sonst die aktuelle Stufe (Grisgar)
 * @param {string} cfg.logTyp        Log-Eintrag des Zweitwurfs ('bartas_second_cast' …)
 * @param {string} cfg.logFeld       'spell' | 'attack' (Feldname des Kartennamens im Log)
 */
async function zweitzielAngebot(ctx, cfg) {
  const engine = ctx._engine;
  const gs = ctx.gameState;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  // Styx 28.9.: Held/Zonen auf der Brettseite `feld`, „du" = Kontrolleur `pi`.
  const feld = ctx.cardHeroOwner ?? pi;

  // Nur Spells/Attacks, die DIESER Held ausgeführt hat (Brettseite + Index).
  if ((ctx.heroOwner ?? ctx.casterIdx) !== feld || ctx.heroIdx !== heroIdx) return;
  // Kein Zweitwurf auf den Zweitwurf (Endlosschleife).
  if (ctx.isSecondCast) return;
  // Negierter Spell/negierte Attack („hits" nicht erfüllt).
  if (gs._spellNegatedByEffect) return;

  const ps = gs.players[pi];
  const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
  // Entscheidungen 65 und 83: Frozen/Stunned/Negated durch den ersten Treffer halten den zweiten Schlag nicht auf (Treffer-Effekt derselben Attack), sein Tod (Rückschaden) schon.
  const heldHandlungsfaehig = () => ctx.schlagStand ? !!hero?.name && hero.hp > 0 && !gs.result : !!hero?.name && hero.hp > 0
    && !hero.statuses?.frozen && !hero.statuses?.stunned && !hero.statuses?.negated;
  if (!heldHandlungsfaehig()) return;

  // Kartenart: normaler Spell der Schule / normale Attack
  const spellData = ctx.spellCardData;
  if (!spellData) return;
  if (!hasCardType(spellData, cfg.kind)) return;
  if ((spellData.subtype || '').toLowerCase() !== 'normal') return;
  if (cfg.kind === 'Spell' && spellData.spellSchool1 !== cfg.zauberSchule && spellData.spellSchool2 !== cfg.zauberSchule) return;

  // ① EXAKT 1 Ziel (Wurfprotokoll, ohne Doppelte)
  const targets = ctx.damageTargets || [];
  if (targets.length !== 1) return;

  // ② Merkmale am Skript der Karte
  const spellModul = loadCardEffect(ctx.spellName);
  if (!spellErlaubtZweitziel(spellModul)) return;

  // Ein Effekt, der nur ALS Spell zählt (Alice), hat keinen Kartentext, der sich auf ein zweites Ziel richten ließe — kein Angebot ohne Wirkung.
  if (!spellModul?.hooks?.onPlay) return;

  // Originalstufe der Karte < Stufe der Fähigkeit (Performance & Co. zählt `countAbilitiesForSchool` mit)
  // Stufen-Regel (16.12.2026): Bartas und Andras sagen "original level" (`cfg.stufe: 'original'`), Grisgar "whose level is lower" = die AKTUELLE Stufe des gewirkten Spells.
  const spellLevel = cfg.stufe === 'original'
    ? engine.originalStufe(spellData)
    : engine.gewirkteSpellStufe(ctx.spellName, spellData, pi, heroIdx);
  const faehigkeitsStufe = engine.countAbilitiesForSchool(cfg.faehigkeit, engine.abilityStapelNamen(feld, heroIdx));
  if (spellLevel >= faehigkeitsStufe) return;

  // ③ Ein LEGALES zweites Ziel (Trockenlauf der Zielsammlung des Spells, W75b) — auf jeder Seite, die der Spell wählen darf: Bartas & Co. nennen keine (Petrifier auf den letzten gegnerischen Hero, dann
  // auf einen eigenen). `null` = unbekannt → Altprüfung: mindestens 1 ANDERES Ziel auf der Gegnerseite. Die CPU nimmt nie das eigene Ziel.
  const oppIdx = engine.opponentOf(pi);
  const firstTargetId = targets[0].id;
  let hasOtherTarget = false;
  // Kontrolle statt Seite (Styx 28.9.); IDs bleiben physisch.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oppIdx)) {
    if (!h?.name || h.hp <= 0) continue;
    if (`hero-${physOwner}-${hi}` !== firstTargetId) { hasOtherTarget = true; break; }
  }
  if (!hasOtherTarget) {
    for (const inst of engine.cardInstances) {
      if ((inst.controller ?? inst.owner) !== oppIdx || inst.zone !== 'support') continue;
      const cId = `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`;
      if (cId !== firstTargetId) { hasOtherTarget = true; break; }
    }
  }
  if (!hasOtherTarget && engine.isCpuPlayer(pi)) return;
  const legal = await engine.zweitwurfHatLegalesZiel(firstTargetId);
  if (legal === false || (legal === null && !hasOtherTarget)) return;
  // Der Spell kann im Zweitwurf nicht wirken (Pyroblast: keine freie Support Zone für den Token)?
  if (typeof spellModul?.zweitwurfMoeglich === 'function' && !spellModul.zweitwurfMoeglich(engine, gs, pi, ctx)) return;

  // Noch einmal prüfen, direkt vor der Frage (der Spell kann den Helden zwischendurch verändert haben)
  if (!heldHandlungsfaehig()) return;

  const confirmed = await ctx.promptConfirmEffect({
    title: cfg.heldName,
    message: `Hit a second target with ${ctx.spellName}?`,
  });
  if (!confirmed) return;

  engine.log(cfg.logTyp, { player: ps.username, hero: hero.name, [cfg.logFeld]: ctx.spellName });

  // ★ W80a (Al, 26.10.2026): der Zweitwurf ist DERSELBE Effekt wie der Hauptwurf ("the Spell … hit afterwards"): Cool Rescuer Monia — angenommenes Angebot negiert auch ihn, abgelehntes gilt
  // auch für ihn. Monias `afterSpellResolved` kann vor diesem Held laufen und die Angebote schon abgeräumt haben: ihr beiseitegelegter Stand wird zurückgeholt.
  zweitwurfFortsetzen(gs);

  // Zweitwurf vorbereiten: frisches Protokoll, erstes Ziel ausgeschlossen, Zweitwurf-Marker
  const markenZurueck = engine.gussMarkenBeiseite();   // Negation und Aktions-Marken des Zweitwurfs gelten nicht für den Hauptwurf
  const hauptwurf = gs._spellDamageLog?._hauptwurf || {};
  const protokollZurueck = engine.eigenesZielprotokoll(ctx.spellName, [firstTargetId]);
  gs._bartasSecondCast = true;
  gs._zweitzielWurf = true;
  delete gs._zweitzielId;

  // Das Skript neu laufen lassen (eine Wegwerf-Instanz; „skips costs")
  const spellScript = loadCardEffect(ctx.spellName);
  if (!spellScript?.hooks?.onPlay) {
    protokollZurueck(); markenZurueck();
    return;
  }
  const tempInst = engine._trackCard(ctx.spellName, pi, 'hand', heroIdx, -1);
  if (feld !== pi) tempInst.heroOwner = feld;   // Styx 28.9.: wie der Server bei Übernahme
  // W16f (H02-08): „Re-cast skips costs" — Token-/Zusatzkosten im `onPlay` (Goldify: `kostenSchonBezahlt`) gelten als schon bezahlt.
  tempInst._kostenBezahlt = true;
  tempInst._hauptwurf = hauptwurf;

  const abbruchVorher = gs._spellCancelled;
  const weiter = ctx.schlagStand ? engine.schlagFortsetzen(hero) : null;

  try {
    // ★ Spielgestalter-Entscheidung 18.11.2026 („Kopien/Wiederholungen eines gespielten Zaubers öffnen Kettenfenster"): der Zweitwurf ist wie jedes „performs" ein Spielen (`engine.performKettenfenster`) —
    // Silence, Anti-Magic-Reaktionen, Hand-Reaktionen auf Attacks (Pfeile) usw. kommen zum Zug; Master's Plan/Lunar Eclipse nicht (Herkunft nicht Hand). Nichts wird erneut bezahlt. Wird der Zweitwurf
    // in der Kette negiert, löst sein Rumpf nie auf (kein zweites Ziel, kein Schaden); der Hauptwurf ist davon unberührt.
    const _pfeileVorher = (hero._armedArrows || []).length;
    const _pk = await engine.performKettenfenster({ cardName: ctx.spellName, pi, heroIdx, heroOwner: feld, ausHand: false });
    if (!_pk.negated) await engine.runHooks('onPlay', {
      _onlyCard: tempInst, playedCard: tempInst,
      cardName: ctx.spellName, zone: 'hand', heroIdx,
      _skipReactionCheck: true,
    });
    if (hasCardType(spellData, 'Attack') && _pfeileVorher === 0 && ((hero._armedArrows || []).length > 0 || hero._arrowsChainedCount != null)) await require('./_arrows-shared').clearArmedArrows(engine, pi);   // Pfeile, die erst in DIESEM Fenster scharf wurden, gelten nur für den Zweitwurf
  } catch (err) {
    console.error(`[Engine] ${cfg.heldName} second cast error for "${ctx.spellName}":`, err.message);
  } finally {
      weiter?.();
    // Ein Abbruch der Zielwahl im Zweitwurf (Abbrechen-Knopf) ist KEIN Abbruch des bereits aufgelösten Hauptwurfs.
    if (abbruchVorher === undefined) delete gs._spellCancelled; else gs._spellCancelled = abbruchVorher;
  }

  engine._untrackCard(tempInst.id);
  protokollZurueck();
  markenZurueck();

  engine.sync();
}

/**
 * ★ „This Hero's Attacks hit all targets your opponent controls" (Definitely not Andras, the Human Weapon). Nach dem Hauptwurf (`afterSpellResolved`) trifft die Attack JEDES weitere Ziel des Gegners — als
 * Folgetreffer desselben Wurfs: der Skript-Rumpf der Attack läuft je Ziel noch einmal (`onPlay` einer Wegwerf-Instanz, Kosten schon bezahlt, KEIN neues Kettenfenster — es ist dieselbe Attack), das Ziel steht
 * fest und wird nicht erfragt (`gs._zielAutomatik`, `_zweitzielId`; alle anderen Ziele ausgeschlossen). Jeder Folgetreffer ist ein eigener Treffer: Treffer-Effekte, die „genau 1 Ziel" verlangen (Blade of the
 * Frostbringer, Earth-Shattering Hammer, Nieht, Reiza — Skript-Flag `einzelTrefferListener`), laufen je Ziel mit `damageTargets: [Ziel]`. Attack-Merkmale `neverMultiTarget`/`opponentChoosesTarget`/`fixedTargetCount`
 * (`spellErlaubtZweitziel`) bleiben gültig: solche Attacks treffen nur ihr eigenes Ziel. Schaden: Deckel 100 am Skript des Helden (`attackSchadenDeckel`, Engine `_attackDeckelFuer`). Bild: `kugelSchildFuerFolgetreffer`.
 * @param {object} ctx `afterSpellResolved`-Kontext des Heldenskripts
 * @param {object} cfg { heldName, logTyp }
 */
async function alleZieleTreffen(ctx, cfg) {
  try { await alleZieleTreffenKern(ctx, cfg); }
  finally {   // dieselbe Attack ist jetzt durch: Explosivo's Sword & Co. (nicht nach dem Abschluss eines einzelnen Folgetreffers)
    if (!ctx._engine.gs._alleZieleLaeuft && ctx.casterIdx === ctx.cardOwner && ctx.heroIdx === ctx.cardHeroIdx
      && (ctx.heroOwner ?? ctx.casterIdx) === (ctx.cardHeroOwner ?? ctx.cardOwner)) await ctx._engine.nachAllenZielenAbschliessen();
  }
}
async function alleZieleTreffenKern(ctx, cfg) {
  const engine = ctx._engine;
  const gs = engine.gs;
  if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Attack') return;
  if (ctx.isSecondCast || gs._bartasSecondCast || gs._alleZieleLaeuft) return;        // kein Folgetreffer eines Folgetreffers
  const pi = ctx.cardOwner;
  if (ctx.casterIdx !== pi || ctx.heroIdx !== ctx.cardHeroIdx) return;
  if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
  const feld = ctx.cardHeroOwner ?? pi;
  const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
  // „hit ALL targets": alle Ziele gehören zu EINEM Schlag. Hat die Vergeltung des ersten Treffers ihn eingefroren oder besiegt, treffen die übrigen trotzdem (Stand vor dem ersten Treffer).
  const stand = engine._trefferAlleStand?.hero === hero && gs._spellDamageLog && engine._trefferAlleStand.log === gs._spellDamageLog ? engine._trefferAlleStand : null;
  if (!hero?.name || gs.result) return;
  if (!stand && (hero.hp <= 0 || engine._isHeroEffectSilenced(feld, ctx.cardHeroIdx))) return;
  const spellScript = loadCardEffect(ctx.spellName);
  if (!spellScript?.hooks?.onPlay || !spellErlaubtZweitziel(spellScript)) return;
  const getroffen = ctx.damageTargets || [];
  const gewaehlt = (gs._alleZielGewaehlt && gs._alleZielGewaehlt.key === (gs._spellDamageLog || null)) ? gs._alleZielGewaehlt.ids : [];   // Hauptwahl der Engine (auch bei Attacks ohne Schadensprotokoll)
  if (getroffen.length === 0 && gewaehlt.length === 0) return;                          // die Attack hat nichts getroffen
  // Alle Ziele des Gegners (IDs wie `promptDamageTarget`: Held `hero-<Seite>-<Platz>`, Support-Karte `equip-<Seite>-<Held>-<Platz>`), die der Hauptwurf noch nicht getroffen hat.
  const gegner = new Set(engine.opponentsOf(pi));
  const alle = [];
  for (const g of gegner) {
    for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(g)) {
      if (h?.name && h.hp > 0) alle.push(`hero-${physOwner}-${hi}`);
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || !gegner.has(engine.kontrolleurVon(inst)) || inst.zoneSlot < 0) continue;
    if ((inst.counters?.currentHp ?? 1) <= 0 || !engine.isChoosableAsCreature(inst, engine.getEffectiveCardData(inst))) continue;   // nur Ziele (keine Pollution Tokens)
    alle.push(`equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`);
  }
  const getroffenIds = new Set([...getroffen.map(t => t.id), ...gewaehlt]);
  const rest = alle.filter(id => !getroffenIds.has(id));
  if (rest.length === 0) return;

  const logVorher = gs._spellDamageLog, exVorher = gs._spellExcludeTargets;
  const haupt = logVorher?._hauptwurf || {};   // ein Stand für alle Folgetreffer (`folgetreffer`, `einmalJeAttack`)
  gs._alleZieleLaeuft = true;
  const schild = require('./_arrows-shared').kugelSchildFuerFolgetreffer(engine);
  engine.log(cfg.logTyp || 'alle_ziele', { player: gs.players[pi]?.username, hero: hero.name, attack: ctx.spellName, targets: rest.length });
  const abbruchVorher = gs._spellCancelled;
  const besiegt = hero.hp <= 0, atkVerlust = besiegt && stand ? (stand.atk || 0) - (hero.atk || 0) : 0;   // mit ihm ging seine Ausrüstung: dieselbe Attack trifft weiter mit dem Wert von vorher
  const neu = {};   // Status aus der Vergeltung: ruhen, bis alle Ziele getroffen sind
  const statusRuhen = () => { for (const k of Object.keys(hero.statuses || {})) if (stand && !(k in stand.statuses)) { neu[k] = hero.statuses[k]; delete hero.statuses[k]; } };   // engine-direkt-ok: nur für die Dauer dieses Schlags, danach zurück
  if (besiegt) { hero._schlaegtZuEnde = true; hero.hp = 1; engine._applyHeroAtkDelta(hero, feld, ctx.cardHeroIdx, atkVerlust); }   // engine-direkt-ok: Buchwert für die Rümpfe der Folgetreffer; der Client sieht weiter 0 HP, Schaden an ihm zählt nicht
  try {
    for (const id of rest) {
      if (gs.result) break;
      statusRuhen();
      const flagsVorher = {};
      for (const k of AKTIONS_FLAGS) flagsVorher[k] = gs[k];
      gs._spellDamageLog = engine.neuesZielprotokoll(ctx.spellName);
      gs._spellExcludeTargets = alle.filter(x => x !== id);
      gs._bartasSecondCast = true; gs._zweitzielWurf = true; gs._zweitzielId = id; gs._zielAutomatik = true;
      delete gs._spellCancelled;
      const tempInst = engine._trackCard(ctx.spellName, pi, 'hand', ctx.cardHeroIdx, -1);
      if (feld !== pi) tempInst.heroOwner = feld;
      tempInst._kostenBezahlt = true;
      tempInst._hauptwurf = haupt;
      try {
        await engine.runHooks('onPlay', { _onlyCard: tempInst, playedCard: tempInst, cardName: ctx.spellName, zone: 'hand', heroIdx: ctx.cardHeroIdx, _skipReactionCheck: true });
      } catch (err) {
        console.error(`[Engine] ${cfg.heldName} Folgetreffer "${ctx.spellName}":`, err.message);
      }
      engine._untrackCard(tempInst.id);
      const treffer = [];
      const gesehen = new Set();
      for (const t of (gs._spellDamageLog || [])) { if (!gesehen.has(t.id)) { gesehen.add(t.id); treffer.push(t); } }
      for (const k of AKTIONS_FLAGS) { if (flagsVorher[k] === undefined) delete gs[k]; else gs[k] = flagsVorher[k]; }
      delete gs._bartasSecondCast; delete gs._zweitzielWurf; delete gs._zweitzielId; delete gs._zielAutomatik;
      // Jeder Folgetreffer ist ein eigener Treffer: Treffer-Effekte „genau 1 Ziel" laufen für dieses Ziel.
      if (treffer.length === 1) {
        await engine.runHooks('afterSpellResolved', {
          heroOwner: ctx.heroOwner, spellName: ctx.spellName, spellCardData: ctx.spellCardData, heroIdx: ctx.heroIdx, casterIdx: ctx.casterIdx,
          damageTargets: treffer, fremdTreffer: 0, isSecondCast: false, spellFromHand: false,
          _einzelTreffer: true, _nurEinzelTreffer: true, _skipReactionCheck: true,
        });
      }
    }
  } finally {
    if (hero.statuses) Object.assign(hero.statuses, neu);   // engine-direkt-ok: Gegenstück zu `statusRuhen`
    if (besiegt) { delete hero._schlaegtZuEnde; hero.hp = 0; engine._applyHeroAtkDelta(hero, feld, ctx.cardHeroIdx, -atkVerlust); }   // engine-direkt-ok: Gegenstück zum Buchwert oben
    delete engine._trefferAlleStand;
    require('./_arrows-shared').kugelSchildVerwerfen(engine, schild);
    delete gs._alleZieleLaeuft; delete gs._alleZielGewaehlt; delete gs._alleMehrziel;
    if (logVorher === undefined) delete gs._spellDamageLog; else gs._spellDamageLog = logVorher;
    if (exVorher === undefined) delete gs._spellExcludeTargets; else gs._spellExcludeTargets = exVorher;
    if (abbruchVorher === undefined) delete gs._spellCancelled; else gs._spellCancelled = abbruchVorher;
  }
  engine.sync();
}

module.exports = { zweitzielAngebot, alleZieleTreffen, spellErlaubtZweitziel, zweitwurfSchlaege, hauptwurfMerken, folgetreffer, einmalJeAttack };
