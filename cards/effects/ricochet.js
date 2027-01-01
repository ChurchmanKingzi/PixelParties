// ═══════════════════════════════════════════
//  CARD EFFECT: „Ricochet"
//  Attack (Normal, Fighting Lv2)
//
//  "Both players take turns choosing targets their opponent controls
//   that have not been chosen with this effect yet until a player
//   cannot choose a new target. You choose first. The first target
//   takes damage equal to the attacker's Attack stat. Every subsequent
//   target takes half as much damage as the previous one (rounded up)."
//
//  ── DIE ZIELWAHL SPRINGT ZWISCHEN DEN SEITEN ──────────────────────
//  ★ „targets THEIR OPPONENT controls" gilt je WAEHLER. Der Angreifer
//  waehlt also auf der Gegenseite, der Gegner danach auf der
//  Angreiferseite, und so weiter — der Schuss prallt hin und her. Das
//  ist der Namensgeber der Karte und leicht zu uebersehen: es steht
//  NICHT „targets your opponent controls".
//
//  Ein Ziel kann nur EINMAL gewaehlt werden, ueber beide Seiten hinweg.
//  Schluss ist, sobald der naechste Waehler kein neues Ziel mehr hat.
//
//  ★ Ruling Al (Welle 2): Die ERSTE Zielwahl des Spielers ist abbrechbar
//  (Abbruch = Karte bleibt auf der Hand, nichts verbraucht, kein Auftritt);
//  der Auftritt (card_reveal) kommt erst NACH der Bestätigung dieser ersten
//  Wahl (`engine.commitAppearance()`), vor der Zielmarke und der Wahl des
//  Gegners. Ab der bestätigten ersten Wahl gibt es keinen Rückweg mehr:
//  Folgewahlen des Spielers und die Wahlen des Gegners sind NICHT abbrechbar —
//  „take turns choosing … until a player CANNOT choose" kennt kein Aussteigen,
//  nur „keine Ziele mehr".
//
//  ── ERST ALLES WAEHLEN, DANN SCHIESSEN ────────────────────────────
//  Der Kartentext listet die Zielwahl vollstaendig auf, bevor er vom
//  Schaden spricht. Das passt auch zur Animation: EIN Querschlaeger,
//  der die ganze Kette entlangspringt, statt Wahl-Schuss-Wahl-Schuss.
//
//  Zwischen Wahl und Einschlag kann ein Ziel verschwinden (Reaktionen).
//  Dann faellt nur DIESER Treffer aus; die Halbierung laeuft trotzdem
//  weiter, denn der Kartentext bindet sie an die POSITION in der Kette,
//  nicht daran, ob der Vorgaenger wirklich getroffen hat.
//
//  ── FLAECHENKLAMMER ──────────────────────────────────────────────
//  ★ Gleiche Bauform wie „Chain Lightning" (CARD_API: „springt zwar von
//  Ziel zu Ziel, ist aber EINE Quelle ueber die ganze Kette"), also
//  geklammert — „Interference" schuetzt dagegen. Bei genau EINEM Ziel
//  bleibt es ein Einzeltreffer und der Schutz greift korrekt nicht.
//
//  ── SCHADEN DER FOLGETREFFER (W49a, Al 22.10.2026) ────────────────
//  „half as much damage as the previous one": die aufgerundete Haelfte
//  des VOLLEN Schadens des Vorgaengers, also inklusive aller Erhoehungen
//  des Kopftreffers (Elixir of Strength +150, Pfeile/Magic Topaz, Niu,
//  erhoehende Hook-Boni). Die Quellen-Boni kommen bei Folgetreffern
//  nicht noch einmal obendrauf (`kettenFolge`): der Betrag steht fest.
//  W50a (Al 22.10.2026, Antwort auf die Rueckfrage): SENKUNGEN des
//  Vorgaengers (Cloudy, Reduktions-Hooks, Prozent-/Flat-Abzuege)
//  geben sich weiter, HP-Deckel/Boeden/Zusatz-HP und Negation nicht
//  (Basis = Schaden nach den Senkungen). W51a (Al): auch jeder Effekt,
//  der den Schaden selbst verringert, ist eine Senkung — Aquatic Shield
//  (Surprise UND Rider), Harpyformer Choir, Cloud in a Bottle (Held und
//  Kreatur), Dichotomy, Johanna. Tabelle in CARD_API „Welle 51 / W51a".
//  Engine: `opts.vollOut` / `opts.kettenFolge`.
//
//  ── ANIMATION ────────────────────────────────────────────────────
//  Al 14.9.: das Projektil von „Crusader's Flintlock", das von Ziel zu
//  Ziel springt, „mit einem Sound jedes Mal". Der Klang kommt von
//  selbst — `play_projectile_animation` spielt je Flug `sfx ||
//  'projectile'`. Der erste Flug geht vom Helden aus, jeder weitere vom
//  vorherigen EINSCHLAG.
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
const { nurKopien } = require('./_alice-shared');
const CARD_NAME = 'Ricochet';
const FLUGZEIT = 260;

/** Eindeutiger Schluessel eines Ziels, ueber beide Seiten hinweg. */
function zielSchluessel(t) {
  return t.type === 'hero'
    ? `hero:${t.owner}:${t.heroIdx}`
    : `creature:${t.cardInstance?.id ?? `${t.owner}:${t.heroIdx}:${t.slotIdx}`}`;   // die Creature, nicht ihre Zone: unter Alice teilen sich gleichnamige eine
}

/**
 * Schaden an Position `nummer` (1-basiert): „The first target takes damage
 * equal to the attacker's Attack stat. Every subsequent target takes half as
 * much damage as the previous one (rounded up)." — dieselbe Rechnung wie
 * beim Abfeuern.
 */
function schadenAnPosition(atk, nummer) {
  let s = atk;
  for (let i = 1; i < nummer; i++) s = Math.ceil(s / 2);
  return s;
}

/** Steht das Ziel noch (Hero unbesiegt bzw. Creature auf dem Brett)? */
function nochDa(engine, ziel) {
  if (ziel.type === 'hero') return engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx]?.hp > 0;
  const inst = ziel.cardInstance || engine.zielKreatur(ziel);
  return !!inst && inst.zone === 'support' && engine.cardInstances.includes(inst) && !inst._deathResolved;
}

/** Alle waehlbaren Ziele auf der Seite `seite`. */
function zieleAuf(engine, seite) {
  const out = [];
  try {
    out.push(...engine.getControlledHeroTargets(seite));
    out.push(...engine.getCreatureTargets(seite));
  } catch { /* defensiv */ }
  return out;
}

module.exports = {
  androphobiaKandidat: 'oppCreature',   // das erste Ziel wählt der Nutzer unter denen des Gegners
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (siehe CARD_API): bei einer
  // Negation spielt die Engine diese Bilder, damit der abgewehrte
  // Zauber sichtbar bleibt.
  spellVisual: {
    projectile: { emoji: '•', duration: 520 },
    stagger: 110, flightMs: 330,
    impact: { type: 'arrow_impact' }, impactMs: 260,
  },

  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Karte, aber die Wahl eines GEGNERISCHEN Ziels ist Pflicht („Both players take turns choosing targets their opponent controls") — ein geblendeter Held darf nur eigene Ziele waehlen,
  // also ist sie unter Blinded nicht spielbar (Vertrag `blindedEigeneZiele`, `engine.blindedAttackSpellGesperrt`).
  trefferZiele: () => 2,   // mindestens zwei Ziele: kein Golden Arrow (Nr. 15)
  requiresTarget: true,
  blindedEigeneZiele: false,

  spellPlayCondition(gs, pi, engine) {
    // Der Angreifer waehlt zuerst — ohne ein Ziel beim Gegner passiert
    // gar nichts.
    return zieleAuf(engine, opponentOfGs(gs, pi)).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || hero.hp <= 0) return;

      const atk = hero.atk || 0;
      const atkAnzeige = engine.attackVorschau(pi, heroIdx, ctx.cardHeroOwner ?? pi, atk);   // mit Cheering Rabbit & Co., bei Ghuanjun seine Grund-Attack

      // ── 1) Abwechselnd waehlen ──────────────────────────────────
      // ★★ v1150 (Al 17.9.: „Ziele, die schon getroffen wurden, koennen
      // noch mal angewaehlt werden — der Auswahlprozess ist unendlich").
      //
      // URSACHE: `promptEffectTarget` liefert die IDs der gewaehlten Ziele
      // (`'hero-1-0'`), nicht die Zielobjekte. Die Schleife behandelte die
      // ID als Objekt: `zielSchluessel('hero-1-0')` ergab fuer JEDE Wahl
      // denselben Unsinn-Schluessel, also filterte `gewaehlt` nie etwas
      // heraus — und im Schadensteil hatte der String weder `type` noch
      // `owner`, kein einziger Treffer landete. Jetzt wird die ID auf das
      // Zielobjekt aus der angebotenen Liste zurueckgefuehrt.
      //
      // Jede Wahl setzt eine Zielmarke „#N" (`engine.setzeZielMarke`):
      // beide Spieler sehen die ganze Kette mit Positionsnummern, und das
      // gerade gewaehlte Ziel leuchtet rot auf.
      const gewaehlt = new Set();
      const kette = [];
      // Toras: „This Hero can never hit more than 1 target with an Attack" — die Kette bricht nach dem ersten Ziel ab (heroFlags.singleTargetAttack, wie Whirlwind Strike).
      const nurEinZiel = !!engine.heroFlagsLive(ctx.cardHeroOwner ?? pi, heroIdx)?.singleTargetAttack;
      const gegner = engine.opponentOf(pi);
      let waehler = pi;                       // „You choose first."
      try {
        // Obergrenze nur als Gurt: jede Runde verbraucht ein Ziel, die
        // Kette endet also spaetestens, wenn beide Seiten leer sind.
        for (let runde = 0; runde < 40; runde++) {
          const gegenseite = waehler === pi ? gegner : pi;      // „Both players": er und SEIN Gegner (Skill Test: der vor der Karte gewählte)
          const frei = zieleAuf(engine, gegenseite)
            .filter(t => (t.type === 'hero' ? !gewaehlt.has(zielSchluessel(t)) : nurKopien(engine, t, i => !gewaehlt.has(`creature:${i.id}`))));
          if (frei.length === 0) break;       // „cannot choose a new target"

          const nummer = kette.length + 1;
          const erstesMal = kette.length === 0;   // „You choose first": die erste Wahl gehört dem Spieler selbst
          // ★★ v1151 (Al 17.9.): die CPU zielt bei JEDER Wahl wie bei einem
          // normalen Einzelziel-Angriff mit der AKTUELLEN Staerke dieser
          // Position. `baseDamage` + `damageType` schalten im Piloten
          // `pickEnemyTargets` scharf (Wert des Ziels, tatsaechlich
          // landender Schaden, Kill-Bonus); ohne sie bewertete er „Schaden
          // unbekannt" und zielte nur nach Wert. Bereits gewaehlte Ziele
          // sind gar nicht erst in `frei`.
          const schadenHier = schadenAnPosition(atkAnzeige, nummer);
          const wahl = await engine.promptEffectTarget(waehler, frei, {
            title: CARD_NAME,
            source: CARD_NAME,
            description: `Choose target #${nummer} for ${CARD_NAME} (${schadenHier} damage). Targets already chosen are marked with their number.`,
            confirmLabel: `🎯 #${nummer}`,
            maxSelect: 1, maxTotal: 1,
            // Spielgestalter 19.12.2026: umgeleitet wird JEDER EINZELNE HIT (beim Abfeuern, `trefferAlsWahl`), nicht die Zielmarke beim Wählen — sonst fragten die Umleiter doppelt (und bei den
            // Wahlen des Gegners mit falschem Quellbesitzer, weil `source` nur ein Name ist).
            _skipRedirectCheck: true,
            cancellable: erstesMal,            // nur die allererste Wahl des Spielers (s. Kopfkommentar)
            baseDamage: schadenHier,
            damageType: 'attack',
          });
          const zielId = Array.isArray(wahl) ? wahl[0] : wahl;
          const idText = (zielId && typeof zielId === 'object') ? zielId.id : zielId;
          let ziel = frei.find(t => t.id === idText);
          if (ziel && kette.some(z => z.id === ziel.id)) ziel = { ...ziel, id: `${ziel.id}~${ziel.cardInstance?.id}` };   // zweite Kopie derselben Zone: eigene Id, sonst gälte sie beim Abfeuern als schon getroffen
          if (!ziel) break;                    // keine gueltige Antwort / Abbruch der ersten Wahl (kette leer → `_spellCancelled`)
          // Auftritt erst HINTER der letzten Abbruchstelle: die erste Wahl ist bestätigt.
          if (erstesMal) engine.commitAppearance();

          gewaehlt.add(zielSchluessel(ziel));
          kette.push(ziel);
          engine.setzeZielMarke(ziel, `#${nummer}`, CARD_NAME, waehler);
          engine.log('ricochet_pick', {
            player: gs.players[waehler]?.username, nummer,
            target: ziel.cardName || null,
          });
          // Die CPU waehlt ohne Denkpause — kurz warten, damit der
          // Mensch den Blitz und die Nummer auch sieht.
          if (engine.isCpuPlayer(waehler) && !engine._inMctsSim && !engine._fastMode) {
            await engine._delay(1100);   // v1151: laenger, passend zur deutlicheren Animation
          }
          if (nurEinZiel) break;               // Toras: nur ein Ziel
          waehler = gegenseite;                // der Getroffene ist als Naechster dran
        }
      } catch (err) {
        engine.loescheZielMarken(CARD_NAME);
        throw err;
      }
      if (kette.length === 0) { engine.loescheZielMarken(CARD_NAME); gs._spellCancelled = true; return; }

      // Nur EIN Ziel (Toras): ein gewöhnlicher Einzelziel-Schlag — Blade of the Frostbringer & Co. lesen das Ziel aus dem Zielprotokoll.
      if (kette.length === 1 && Array.isArray(gs._spellDamageLog)) {
        const z = kette[0];
        gs._spellDamageLog.push({ id: z.id, type: z.type, owner: z.owner, heroIdx: z.heroIdx, ...(z.type === 'hero' ? {} : { slotIdx: z.slotIdx }), cardName: z.cardName });
      }

      // ── 2) Die Kette abfeuern ───────────────────────────────────
      const attackSource = {
        name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: ctx.cardHeroOwner ?? pi, usesHeroAtk: true,   // Als Befund 29.9.: Brettseite des Angreifers
      };
      await engine.mehrzielFenster(kette, { ...attackSource, controller: pi, zone: 'hand' }, 'attack');   // Future Tech Weathercock: jetzt steht fest, dass es mehrere Ziele sind
      // Startpunkt des ersten Fluges ist der angreifende Held.
      let vonOwner = ctx.cardHeroOwner ?? pi;
      let vonHeroIdx = heroIdx;
      let vonSlot = -1;
      const atkJetzt = hero.atk || 0;   // nach allen Pfeilen
      let schaden = atkJetzt;
      // ★ W49a/W50a (Al, 22.10.2026): „takes half as much damage as the PREVIOUS one" — die aufgerundete Haelfte des ECHTEN Schadens des
      // Vorgaengers: inklusive aller Erhoehungen (Elixir of Strength, Pfeile/Magic Topaz, Niu, erhoehende Hook-Boni) und NACH allen
      // SENKUNGEN (Cloudy, Reduktions-Hooks, Prozent-/Flat-Abzuege), aber VOR Schilden/Blocks/Negation/Deckeln. `voll` = dieser
      // „Kettenbetrag" des letzten Treffers (die Engine meldet ihn ueber `opts.vollOut`); null = noch kein Treffer hat die
      // Schadensrechnung erreicht (Kopf der Kette, rechnet mit dem Nennwert). Der Folgetreffer bekommt die Quellen-Boni nicht noch
      // einmal (`kettenFolge`). Zuordnung Senkung/Schild: CARD_API „Welle 50 / W50a".
      let voll = null;

      // ★★ v1185: Klammer meldet zusaetzlich die Kreaturen der Kette an
      // das Anti-AoE-Fenster (Deepsea Idol).
      await engine.beginAoeStrike(kette.length, {
        nacheinander: true,   // jedes Ziel hat sein eigenes Bild in der Schleife: Monia rettet je Treffer
        creatures: kette
          .filter(z => z.type !== 'hero')
          .map(z => z.cardInstance || engine.zielKreatur(z))
          .filter(Boolean),
        // W78 (Pythia): Helden der Kette, die der Kopf (Betrag `atk`) faellt, sind todgeweiht; die Folgeglieder (halbierter Betrag) zaehlen erst, wenn sie dran sind
        heroes: kette.slice(0, 1).filter(z => z.type === 'hero'),
        source: attackSource, amount: atkJetzt, type: 'attack', sourceOwner: pi,
        zielKette: true,   // mehr als ein Ziel: kein Treffer der Kette zählt als „exactly 1 target" (Spielgestalter 24.12.2026)
      });
      // Jeder Hit gilt als Wahl seines Ziels durch Ricochet (Umleiter wie Test Dummy, Empty Armor, Martyry …): `trefferAlsWahl` je Glied, der Sprung geht zum NEUEN Ziel.
      const alleZiele = [];
      for (let p = 0; p < engine.playerCount(); p++) alleZiele.push(...zieleAuf(engine, p).filter(t => !kette.some(z => z.id === t.id)));
      alleZiele.push(...kette);
      const quelleMitArt = { ...attackSource, controller: pi, zone: 'hand' };
      const getroffen = [];   // Ids der bisher getroffenen Ziele (nach Umleitung) — kein Doppeltreffer durch einen Umleiter
      try {
        // „When this Hero hits exactly 1 target with an Attack …" (Don Quisto, Glass Sword, Shattered Trident) sieht die ganze Kette, nicht nur ihr erstes Ziel
        schaden = await engine._fireAttackDeclare(attackSource, kette.length === 1 ? kette[0] : kette, () => hero.atk || 0, { rueckfall: true });
        for (let gliedIdx = 0; gliedIdx < kette.length; gliedIdx++) {
          let ziel = kette[gliedIdx];
          const belegt = kette.filter((z, k) => k !== gliedIdx && z && z.id).map(z => z.id).concat(getroffen);
          const neu = await engine.trefferAlsWahl(ziel, alleZiele, quelleMitArt, { title: CARD_NAME, _bereitsGewaehlt: belegt });
          if (!neu) { engine.log('ricochet_interrupted', { player: gs.players[pi]?.username, afterStep: gliedIdx }); break; }   // negiert: die Kette endet
          ziel = neu;
          // Entscheidung 69: ist ein Ziel vor seinem Schaden verschwunden (besiegt, auf die Hand genommen …), bricht die Kette ab — die übrigen Sprünge werden weder ausgeführt noch gezeigt.
          if (!nochDa(engine, ziel)) { engine.log('ricochet_interrupted', { player: gs.players[pi]?.username, afterStep: gliedIdx }); break; }
          if (ziel.id) getroffen.push(ziel.id);
          const zielSlot = ziel.type === 'hero' ? -1 : ziel.slotIdx;

          // Querschlaeger: Flintlock-Kugel vom letzten Einschlag zum
          // naechsten Ziel. Der Klang haengt am Aufruf.
          if (!await require('./_heinz-laser-shared').statt(engine, attackSource, ziel, { owner: vonOwner, heroIdx: vonHeroIdx, zoneSlot: vonSlot ?? -1 })) {   // Mecha Pilot Heinz: der Laser springt von Ziel zu Ziel
          engine._broadcastEvent('play_projectile_animation', {
            sourceOwner: vonOwner, sourceHeroIdx: vonHeroIdx, sourceZoneSlot: vonSlot,
            targetOwner: ziel.owner, targetHeroIdx: ziel.heroIdx,
            targetZoneSlot: ziel.type === 'hero' ? undefined : ziel.slotIdx,
            emoji: '•',
            emojiStyle: { fontSize: 26, color: '#ffd9a0', textShadow: '0 0 8px rgba(255,190,90,.95)' },
            duration: FLUGZEIT,
          });
          await engine._delay(FLUGZEIT);
          engine._broadcastEvent('play_zone_animation', {
            type: 'arrow_impact', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: zielSlot,
          });
          }

          const folge = voll !== null;
          if (folge) schaden = Math.ceil(voll / 2);
          const vollOut = {};
          const trefferOpts = { kettenFolge: folge, vollOut };
          if (ziel.type === 'hero') {
            const h = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
            if (h && h.hp > 0) {
              await engine.actionDealDamage(attackSource, h, schaden, 'attack', trefferOpts);
            }
          } else {
            const inst = ziel.cardInstance || engine.zielKreatur(ziel);
            if (inst && inst.zone === 'support') {
              const res = await engine.actionDealCreatureDamage(
                attackSource, inst, schaden, 'attack',
                { sourceOwner: pi, canBeNegated: true, ...trefferOpts },
              );
              if (res?.zielWeg) { engine.log('ricochet_interrupted', { player: gs.players[pi]?.username, afterStep: gliedIdx }); break; }   // unmittelbar vor dem Schaden weggenommen (Chasing the Legend)
            }
          }
          // W50a (Al 22.10.2026): JEDER Treffer meldet seinen Kettenbetrag (Schaden nach allen SENKUNGEN, vor Schilden/Blocks/Negation) — der
          // naechste Treffer ist dessen aufgerundete Haelfte. Meldet ein Treffer nichts (Ziel weg, vor dem Haltepunkt negiert), laeuft die
          // Kette mit dem Betrag weiter, der an diesem Treffer ankam (Ist-Zustand, offene Frage an Al).
          if (typeof vollOut.wert === 'number') voll = vollOut.wert;
          else if (folge) voll = schaden;

          // Der Einschlag ist der Ausgangspunkt des naechsten Sprungs.
          vonOwner = ziel.owner;
          vonHeroIdx = ziel.heroIdx;
          vonSlot = zielSlot;
          // „half as much as the PREVIOUS one (rounded up)" — an die
          // Position gebunden, nicht an den Erfolg des Vorgaengers. Ab dem
          // Kopf rechnet der naechste Treffer vom VOLLEN Schaden (`voll`,
          // s. oben); dieser Nennwert greift nur, solange noch kein Treffer
          // die Schadensrechnung erreicht hat (Ziel verschwunden/abgebrochen).
          schaden = Math.ceil(schaden / 2);
        }
      } finally {
        await engine.endMultiHit();
        engine.loescheZielMarken(CARD_NAME);   // v1150: Kette abgefeuert
      }

      engine.log('ricochet', {
        player: gs.players[pi]?.username, atk, treffer: kette.length,
      });
      engine.sync();
    },
  },

  /**
   * CPU: die Zielwahl laeuft ueber `promptEffectTarget`, das der Pilot
   * ohnehin bewertet (Schadenshoehe kennt er ueber `baseDamage` nicht,
   * also entscheidet die normale Ziel-Rangfolge). Kein eigener
   * `cpuResponse` noetig — er wuerde die gelernten Ziel-Prioren nur
   * ueberstimmen.
   */
};
