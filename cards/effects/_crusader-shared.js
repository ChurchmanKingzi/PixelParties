// ═══════════════════════════════════════════════════════════════════
//  GETEILT: die „Crusader's"-Artefakte
//
//  Vier Equipment-Artefakte (Arm-Cannon, Cutlass, Flintlock, Hookshot)
//  mit IDENTISCHEM Skelett und je einer eigenen Klausel. Der gemeinsame
//  Text lautet bei allen vieren:
//
//    „You can only equip this card to \"Cecilia, the Harrowing
//     Crusader\".
//     A Hero can only be equipped with 1 \"Crusader's\" Artifact.
//     You may once per turn deal 80 damage to a target. That is
//     treated as an Attack.
//     [… eigene Klausel …]
//     At the end of your turn, send this equipped Artifact to your
//     discard pile and equip the equipped Hero with a different
//     \"Crusader's\" Artifact from your deck or hand without paying
//     its Cost."
//
//  Eine Auslegung, EINE Stelle: jede Karte ist zwei Zeilen und reicht
//  nur ihre Klausel herein (Bauart wie `makeIdejBlade` in
//  `_idej-shared.js`).
//
//  ── NAMENSBEZUG ──────────────────────────────────────────────────
//  „a \"Crusader's\" Artifact" ist nach der Projektkonvention ein
//  TEILSTRING-Treffer im GANZEN Kartennamen, Gross-/Kleinschreibung
//  zaehlt. `Cecilia, the Harrowing Crusader` enthaelt „Crusader", aber
//  NICHT „Crusader's" — sie faellt also korrekt nicht in die Familie.
//
//  ── DER AKTIVE EFFEKT LAEUFT UEBER `equipEffect`, NICHT `heroEffect` ─
//  Ein Equipment-ARTEFAKT mit aktivem Effekt benutzt die eigene
//  Schnittstelle `equipEffect` / `canActivateEquipEffect` /
//  `onEquipEffect`. Vorbild und Beleg: „Charm of Balance". Gesammelt
//  wird sie von `getActivatableEquips` (Oberflaeche) und
//  `doActivateEquipEffect` (Server); das Einmal-pro-Zug haengt an der
//  INSTANZ (`equip-effect:<instId>`), und ein Rueckgabewert `false`
//  gibt die Sperre wieder frei.
//
//  `heroEffect` ist die Schnittstelle fuer HELDENKARTEN in einer
//  Support Zone (Initiation Ritual) — ein Artefakt wird darueber nie
//  angeboten. In v447 und v449 hatte ich genau das versucht, erst mit
//  einer Instanz-Marke, dann mit einem geweiteten Engine-Praedikat.
//  Beides ging am Mechanismus vorbei; der Effekt blieb tot (Als Befund
//  17.8., zweimal gemeldet).
// ═══════════════════════════════════════════════════════════════════

'use strict';

const CRUSADER_HERO = 'Cecilia, the Harrowing Crusader';
const CRUSADER_MARKER = "Crusader's";
const ATTACK_DAMAGE = 80;

// Takt zwischen mehreren gleichartigen Abwuerfen. Gleiche Groessenordnung
// wie `DISCARD_PACE_MS` (500) im Kosmetiksystem: ohne Pause laufen alle
// Karten in EINEM Tick aus ihren Zonen, der Client bekommt einen einzigen
// Zustandsversand und alles verschwindet auf einmal — die Fluege spielen
// dann ins Leere (Als Befund 17.8.).
const TAKT_MS = 420;
// Abilities bekommen laut Al etwas mehr Luft dazwischen — aber nur etwas:
// 620 ms war im Playtest zu lang (Als Rueckmeldung 17.8.), 500 sitzt
// hoerbar ueber dem Normaltakt, ohne den Zug auszubremsen.
const ABILITY_TAKT_MS = 500;

/**
 * Einen Abwurf sichtbar machen und den naechsten abwarten: Zustand
 * raus, DANN pausieren. Die Reihenfolge ist der Punkt — der Versand
 * zeigt die Karte auf dem Weg zum Stapel, die Pause laesst ihn ankommen.
 */
async function takten(engine, ms) {
  engine.sync();
  await engine._delay(ms);
}

/** Gehoert dieser Kartenname zur „Crusader's"-Familie? */
function istCrusaderArtefakt(cardName) {
  return typeof cardName === 'string' && cardName.includes(CRUSADER_MARKER);
}

/** Traegt dieser Held schon ein „Crusader's"-Artefakt? */
function crusaderArtefaktAufHeld(engine, playerIdx, heroIdx, ausserInst) {
  for (const inst of (engine?.cardInstances || [])) {
    if (inst === ausserInst) continue;
    if (inst.zone !== 'support') continue;
    if ((inst.controller ?? inst.owner) !== playerIdx) continue;
    if (inst.heroIdx !== heroIdx) continue;
    if (istCrusaderArtefakt(inst.name)) return true;
  }
  return false;
}

/** Freie Basis-Support-Zonen (0-2) des Helden. */
function freiePlaetze(ps, heroIdx) {
  const zonen = ps?.supportZones?.[heroIdx] || [], out = [];
  for (let z = 0; z < require('./_hooks').grundZonen(ps, heroIdx); z++) if ((zonen[z] || []).length === 0) out.push(z);
  return out;
}
function freierPlatz(ps, heroIdx) { return freiePlaetze(ps, heroIdx)[0] ?? -1; }

/**
 * Gemeinsame Ausruest-Regel beider Saetze des Kartentexts.
 * Signatur wie ueberall im Projekt: `(gs, pi, heroIdx, engine)`.
 */
function darfAufHeld(gs, pi, heroIdx, engine, selbstName) {
  const hero = gs?.players?.[pi]?.heroes?.[heroIdx];
  if (!hero?.name) return false;
  // Satz 1: nur an Cecilia.
  if (hero.name !== CRUSADER_HERO) return false;
  // Satz 2: hoechstens EIN „Crusader's"-Artefakt je Held.
  if (engine && crusaderArtefaktAufHeld(engine, pi, heroIdx)) return false;
  return true;
}

/**
 * Eine Support-Zonen-Karte sauber in den Ablagestapel schicken.
 * Bauform uebernommen von `discardAttachedIdejCard` in
 * `_idej-shared.js` — inklusive `onCardLeaveZone`: mein erster Wurf
 * hatte den Hook vergessen, damit haetten Karten, die auf das
 * Verlassen der Zone hoeren, stillschweigend nicht ausgeloest.
 * Routet ueber `originalOwner`, damit eine uebernommene Karte in den
 * richtigen Stapel faellt.
 */
async function artefaktInDieAblage(engine, inst) {
  // v800: laeuft ueber die Engine-Primitive `sendBoardCardToDiscard` —
  // derselbe Weg wie `discardAbilityTopCopy` und Weapon Absorption.
  // Vorher stand die Schleife (Splice, Flug, Leave-Hook, Untracking,
  // Stapel des Erstbesitzers) hier ein zweites Mal von Hand und liess
  // Identitaets-Anker und `onBoardSentToDiscard` aus.
  if (!inst || inst.zone !== 'support') return false;
  return engine.sendBoardCardToDiscard(inst, { source: inst.name, sourceOwner: inst.owner });
}

/**
 * Der Zug-Ende-Kreislauf, wortgetreu: erst dieses Artefakt in den
 * Ablagestapel, dann ein ANDERES „Crusader's"-Artefakt aus Deck ODER
 * Hand kostenlos an denselben Helden.
 *
 * Reihenfolge ist wichtig und steht so im Text: das alte geht ZUERST
 * weg. Sonst waere der Platz belegt und die „nur 1 Crusader's je
 * Held"-Regel wuerde den Nachfolger blockieren.
 */
async function zugEndeKreislauf(ctx, selbstName) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support') return;
  // Ausruestung in Zonen eines uebernommenen Heroes wirkt fuer den, der ihn kontrolliert: Zug, Deck und Hand des Kontrolleurs `pi`, Held und Platz auf der Brettseite `feld`.
  const feld = engine.physicalSide(inst);
  const heroIdx = inst.heroIdx;
  const pi = engine.kontrolleurVonHeld(feld, heroIdx);
  const ps = gs.players[pi];
  const feldPs = gs.players[feld];
  if (!ps || !feldPs) return;

  // „At the end of YOUR turn" — nur im eigenen Zug.
  if (gs.activePlayer !== pi) return;

  // ── 1) Dieses Artefakt in den Ablagestapel ────────────────────────
  await artefaktInDieAblage(engine, inst);
  engine.sync();

  // ── 2) Nachfolger suchen: ein ANDERES Crusader's aus Deck oder Hand ─
  // Ein toter Held bekommt nichts (Als Ruling 11.8.) — und wenn der
  // Platz fehlt, bleibt es beim Abwurf.
  const hero = feldPs.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return;
  if (feld !== pi && !engine.kontrollRechte(feld, heroIdx).ausruesten) return;
  // „You can only equip this card to a "Cecilia, the Harrowing Crusader"": an der aufgestiegenen Damsel Cecilia fallen die Artefakte am Rundenende einfach ab, ein
  // Nachfolger darf nicht an sie (Spielgestalter 22.12.2026).
  if (!darfAufHeld(gs, feld, heroIdx, engine)) return;
  if (engine.artifactAnlegenGesperrt(pi)) return;   // Boomerang: das alte Artifact geht in die Ablage, ein neues darf in diesem Zug nicht mehr angelegt werden (Entscheidung 169)

  const ausDeck = [...new Set((ps.mainDeck || []).filter(
    n => istCrusaderArtefakt(n) && n !== selbstName && !engine.namenGesperrt(pi, n)))];
  // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
  const ausHand = [...new Set(engine.handUndVorratListe(pi).filter(
    n => istCrusaderArtefakt(n) && n !== selbstName && !engine.namenGesperrt(pi, n)))];
  if (ausDeck.length === 0 && ausHand.length === 0) return;

  const galerie = [
    ...ausDeck.map(n => ({ name: n, source: 'deck' })),
    ...ausHand.map(n => ({ name: n, source: 'hand' })),
  ].sort((a, b) => a.name.localeCompare(b.name));

  // Ein einziger Kandidat: kein Auswahlfenster, direkt anlegen.
  let gewaehlt = galerie.length === 1 ? galerie[0] : null;
  if (!gewaehlt) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: galerie,
      title: selbstName,
      description: "Equip a different \"Crusader's\" Artifact to this Hero without paying its Cost.",
      cancellable: false,
    });
    if (!wahl?.cardName) return;
    gewaehlt = galerie.find(g => g.name === wahl.cardName && g.source === wahl.source) || galerie.find(g => g.name === wahl.cardName) || null;   // dieselbe Karte in Hand UND Deck: die angeklickte Quelle
  }
  if (!gewaehlt) return;

  const platz = await engine.platzAmHeldWaehlen(pi, feld, heroIdx, freiePlaetze(feldPs, heroIdx), gewaehlt.name, selbstName);
  if (platz < 0) return;

  // Aus der Quellzone nehmen — und nur dann weitermachen, wenn das
  // wirklich geklappt hat (der Zustand kann sich waehrend der Abfrage
  // verschoben haben).
  if (gewaehlt.source === 'deck') {
    const _taken_di = await engine.takeFromPile(ps, 'deck', gewaehlt.name, { source: '_crusader-shared', shuffle: true });   // v820: Stapel-Schicht
    if (!_taken_di) return;
  } else {
    const crusaderQuelle = engine._rxQuelleFuer(ps, gewaehlt.name);   // Hand oder Crestinas Vorrat
    if (!crusaderQuelle) return;
    engine.rxNimm(ps, crusaderQuelle);
  }

  engine._broadcastEvent('card_reveal', { cardName: gewaehlt.name });
  await engine._delay(250);

  const neu = engine.safePlaceInSupport(gewaehlt.name, feld, heroIdx, platz);
  if (!neu?.inst) {
    engine.legeInStapel(engine.handKartenBesitzerPs(ps, gewaehlt.name), 'discard', gewaehlt.name);   // W63c: Ablage des permanenten Besitzers
    return;
  }
  if (feld !== pi) neu.inst.originalOwner = pi;   // Ablage beim Kontrolleur
  await engine.runHooks('onPlay', {
    _onlyCard: neu.inst, playedCard: neu.inst, cardName: gewaehlt.name,
    zone: 'support', heroIdx, zoneSlot: neu.actualSlot,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: neu.inst, toZone: 'support', toHeroIdx: heroIdx,
  });

  engine.log('crusader_cycle', {
    player: ps.username, discarded: selbstName,
    equipped: gewaehlt.name, from: gewaehlt.source, hero: hero.name,
  });
  engine.sync();
}

/**
 * Baut ein „Crusader's"-Artefakt.
 *
 * @param {object} spec
 * @param {string}   spec.cardName    exakter Kartenname
 * @param {string}   spec.attackLabel Beschriftung des Bestaetigungsknopfs
 * @param {string}   spec.riderText   was die eigene Klausel dem Spieler ansagt
 * @param {function} [spec.attackAnim] async (ctx, info) — die eigene
 *        Angriffs-Animation. Laeuft NACH der Zielwahl und VOR dem
 *        Schaden und darf awaiten: wer bis zum Einschlag wartet, laesst
 *        den Schaden genau dort passieren (Flintlock, Arm-Cannon).
 * @param {function} [spec.statusAmHelden] async (ctx, { engine, pi, target, hero }) — Status an einem Hero, der Schaden nahm: gilt vor dessen Schadens-Auslösern (`nachTreffer`, Hookshot).
 * @param {function} [spec.rider]     async (ctx, info) — die eigene Klausel.
 *        `info`: { engine, pi, heroIdx, target, hero, hpVorher, hatSchaden,
 *                  besiegt, oppIdx }
 */
function makeCrusaderArtifact(spec) {
  const { cardName, attackLabel, riderText, rider, attackAnim } = spec;

  return {
    activeIn: ['support'],

    // W27a (Al, 21.10.2026): „That is treated as an Attack" — Leser der Quellstufe (Glass Wall, Test Flight, Escape Device, Stealth, Jetpack) fragen `_heldenEffektStufe`.
    // W32a (Al, 22.10.2026): „Sie nehmen trotzdem das Fighting-Level": die Quellstufe ist das FIGHTING-LEVEL des Trägers (Cecilia; nicht mehr fix 0). Kann der Träger nicht
    // angreifen (Frozen, Stunned, Webbed, Negated, Attack-Sperren), ist der Effekt nicht aktivierbar (`canActivateEquipEffect`).
    treatedAsAttack: { ability: 'Fighting' },

    canEquipToHero(gs, pi, heroIdx, engine) {
      return darfAufHeld(gs, pi, heroIdx, engine, cardName);
    },

    equipEffect: true,

    canActivateEquipEffect(ctx) {
      const inst = ctx.card;
      if (!(inst && inst.zone === 'support')) return false;
      const engine = ctx._engine;
      if (!engine || typeof engine.heroKannAngreifen !== 'function') return true;
      return engine.heroKannAngreifen(ctx.cardHeroOwner ?? (inst.controller ?? inst.owner), inst.heroIdx, ctx.cardOwner ?? (inst.controller ?? inst.owner));   // W32a: der Träger muss angreifen können
    },

    // Die Engine wertet den Rueckgabewert aus: `false` heisst
    // „abgebrochen" und gibt das reservierte Einmal-pro-Zug wieder frei
    // (server.js `doActivateEquipEffect`, `releaseHopt`).
    // W40a (Al, 22.10.2026, Punkt 3): `wdh` = Wiederholung durch Idej Sword - Kunagi („perform that Attack again"): derselbe Schlag (80 Schaden samt eigener Klausel), neues Ziel; der
    // Einmal-pro-Zug-Stempel (an der Instanz) gehört dem Engine-Weg und bleibt unberührt. Kosten hat der Schlag keine.
    async onEquipEffect(ctx, wdh) {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return false;
      // Styx 28.9.: „you" = Kontrolleur (geliehener Held), der Held steht
      // auf der Brettseite (`feld`).
      const pi = ctx.cardOwner ?? (inst.controller ?? inst.owner);
      const feld = ctx.cardHeroOwner ?? (inst.controller ?? inst.owner);
      const heroIdx = inst.heroIdx;
      const oppIdx = engine.opponentOf(pi);

      // ★ W39a: die Quelle des Schlags ist der TRÄGER (Held), nicht die Ausrüstungs-Instanz in der Support Zone — sonst hält jeder Leser den Treffer für eine Kreatur-Quelle
      // (Firewall/Toxic Trap/Mountain Tear River trafen „Crusader's …" statt Cecilia; Explosivo's Sword, Big Gwen, Skullmael, Bazooka, Wavilion übersahen den Heldentreffer).
      const schlagQuelle = { name: cardName, owner: pi, controller: pi, heroOwner: feld, heroIdx };
      // ★ R-12 (Al 26.10.): wie bei Broghan & Co. (W36a) — wird der Schlag im Zielfenster NEGIERT (Surprise wie Glass Wall, Invisibility Cloak, Schutz-/Redirect-Fenster), ist der Effekt
      // für die Runde verbraucht (Einmal-Stempel bleibt, Rückgabe `true`) und zählt als gespielte Attack; ein Abbruch durch den Spieler bleibt ein Abbruch.
      const { target, negiert } = await engine.heldenEffektZielwahl(ctx, {
        attackerSourceOverride: schlagQuelle,
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: ATTACK_DAMAGE,
        title: cardName,
        description: `Deal ${ATTACK_DAMAGE} damage to a target. That is treated as an Attack. ${riderText}`,
        confirmLabel: attackLabel,
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (negiert) {
        await engine.zaehleAlsArt('attack', { pi, heroIdx, heroOwner: feld, name: cardName });
        engine.sync();
        return true;
      }
      if (!target) return false;   // Abbruch — Zug bleibt unverbraucht

      // Zustand VOR dem Schaden festhalten, damit die eigene Klausel
      // „hat Schaden genommen" und „wurde besiegt" unterscheiden kann.
      const hero = target.type === 'hero'
        ? gs.players[target.owner]?.heroes?.[target.heroIdx] : null;
      const hpVorher = hero ? hero.hp : null;
      const koStand = engine.koStand(hero);
      let angekommen = 0;

      // Zielanker, die jede Animation braucht. `impactSlot: -1` ist die
      // Heldenzone, alles >= 0 eine Support-Zone.
      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const impactSlot = target.type === 'hero' ? -1 : target.slotIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;

      // W32a (Al, 22.10.2026): der Schlag zählt als Attack des Trägers — Attack-Reaktionen (Magic Topaz, Arrows …) über die virtuelle Attack-Kette;
      // negiert eine Reaktion den Schlag, hat auch die eigene Klausel (Schaden/Besiegen) keinen Anlass.
      await engine.alsAttackKette({ name: cardName, pi, heroIdx, heroOwner: feld, ziele: [target], wiederhole: () => require('./_loader').loadCardEffect(cardName).onEquipEffect(ctx, true), resolve: async () => {
      if (attackAnim) {
        await attackAnim(ctx, {
          engine, pi, feld, heroIdx, target,
          tgtOwner, tgtHeroIdx, impactSlot, tgtZoneSlot,
        });
      }

      if (target.type === 'hero') {
        if (hero && hero.hp > 0) {
          angekommen = (await engine.actionDealDamage(schlagQuelle, hero, ATTACK_DAMAGE, 'attack', spec.statusAmHelden
            ? { nachTreffer: (ziel, info) => (info.realDealt > 0 ? spec.statusAmHelden(ctx, { engine, pi, target, hero: ziel }) : undefined) } : undefined))?.dealt || 0;
        }
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          schlagQuelle,
          target.cardInstance, ATTACK_DAMAGE, 'attack',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      return true;
      } });

      // Am Schadensergebnis gemessen, nicht an den HP danach: ein sofort wiederbelebter Hero hat Schaden genommen und war besiegt.
      const hatSchaden = !!hero && angekommen > 0;
      const besiegt = !!hero && hpVorher > 0 && engine.besiegtSeit(hero, koStand);

      if (rider) await rider(ctx, {
        engine, pi, heroIdx, oppIdx, target, hero,
        hpVorher, hatSchaden, besiegt,
      });

      engine.log('crusader_attack', {
        player: gs.players[pi]?.username, card: cardName,
        target: target.cardName, damage: ATTACK_DAMAGE,
      });
      engine.sync();
      return true;
    },

    // CPU: der Angriff ist reiner Gewinn (kostet nichts, keine Aktion).
    cpuMeta: { dealsDamage: true },

    hooks: {
      onTurnEnd: async (ctx) => { await zugEndeKreislauf(ctx, cardName); },
    },
  };
}

module.exports = {
  ATTACK_DAMAGE_ALIAS: ATTACK_DAMAGE,
  TAKT_MS,
  ABILITY_TAKT_MS,
  takten,
  artefaktInDieAblage,
  CRUSADER_HERO,
  CRUSADER_MARKER,
  ATTACK_DAMAGE,
  istCrusaderArtefakt,
  crusaderArtefaktAufHeld,
  darfAufHeld,
  makeCrusaderArtifact,
};
