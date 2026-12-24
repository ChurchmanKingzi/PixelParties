// ═══════════════════════════════════════════
//  CARD EFFECT: "Von Pixmarck, the Iron Chancellor"
//  Hero — 400 HP / 60 ATK (Diplomacy + Diplomacy)
//
//  „At the end of either player's turn, if that player has not dealt any
//   damage to targets their opponent controls, they may choose one of
//   these effects:
//   * Choose up to 2 Creatures your opponent controls and take permanent
//     control of them.
//   * Deal damage equal to 50 times the number of Creatures you control
//     to a target. This counts as an Attack."
//
//  ── Wer waehlt? ─────────────────────────────────────────────────────
//  „that player" / „they" = der Spieler, dessen Zug gerade endet (`gs.activePlayer`) —
//  der Kontrolleur Von Pixmarcks ODER sein Gegner. „you"/„your opponent" in den beiden
//  Effekten sind aus Sicht dieses Waehlenden gemeint. Das Heldenskript gehoert dem
//  Kontrolleur Pixmarcks (er ist der Hook-Besitzer), gefragt wird aber der Waehlende.
//  Ruht Pixmarck (tot, gefroren, betaeubt, negiert), passiert nichts.
//  Ist nur EIN Effekt moeglich (Gegner ohne stehlbare Creature → Schaden; Waehlender ohne eigene Creature → Kontrolle), laeuft er ohne Auswahlmenue direkt
//  (abbrechbar in der Zielwahl); ist keiner moeglich, wird der Effekt uebersprungen.
//
//  ── Bedingung („has not dealt any damage to targets their opponent controls") ──
//  Engine-Flag `ps.dealtDamageToOpponent` (Spider Silk Bridge, Last Resort): gesetzt, sobald
//  der Spieler in DIESEM Zug echten Schaden > 0 an ein Ziel verursacht hat, das sein Gegner
//  KONTROLLIERT (Held nach Kontrolle, Kreatur nach Kontrolleur; Status-Ticks ohne Verursacher
//  zaehlen nicht). Zu jedem Zugbeginn fuer beide Spieler zurueckgesetzt. Mehrere Pixmarcks
//  loesen gleichzeitig aus: der Stand wird einmal je Zugende eingefroren (`gs._pixmarckStand`),
//  damit der Schaden des ersten Effekts den zweiten nicht aussperrt.
//
//  ── Effekt 1: Kontrolle ──────────────────────────────────────────────
//  Wie Diplomacy (`actionTransferCreature`, dauerhaft, Flug der Karte), aber OHNE Level-Grenze,
//  ohne Gold, ohne Negation: jede Kreatur des Gegners (auch Artifact Creatures), die nicht
//  zielschutz-/kontroll-immun ist, deren Kontrolle nicht gesperrt ist (Creepy Villager) und fuer
//  die der Waehlende eine freie Zone hat (Alice-Teilung wie bei Diplomacy). Bis zu 2: ist fuer die
//  zweite keine Zone mehr frei, bleibt sie beim Gegner.
//
//  ── Effekt 2: Schaden ────────────────────────────────────────────────
//  50 × Zahl der Kreaturen, die der Waehlende KONTROLLIERT (beim Zielen gezaehlt, nach den
//  Attack-Fenstern erneut), an ein Ziel (Held oder Kreatur, jede Seite). „Counts as an Attack":
//  `treatedAsAttack` + `alsAttackKette` (Pfeile, Magic Topaz, Attack-Reaktionen, Zaehler), Quelle
//  = ein Held des Waehlenden: Von Pixmarck selbst, wenn der Waehlende ihn kontrolliert, sonst
//  der erste lebende Held des Waehlenden, der angreifen kann (`heroKannAngreifen`). Kann kein
//  Held angreifen oder kontrolliert der Waehlende keine Kreatur, wird der Effekt nicht angeboten.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Von Pixmarck, the Iron Chancellor';
const DAMAGE_PER_CREATURE = 50;
const MAX_STEAL = 2;
const FLIGHT_MS = 700;

const kontrolleur = (inst) => inst.controller ?? inst.owner;

function kreaturDaten(engine, inst) {
  return inst.counters?._cardDataOverride || engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
}

/** Wie viele Kreaturen kontrolliert `pi`? (Boardkreaturen in Support Zones, nicht verdeckt.) */
function zaehleKreaturen(engine, pi) {
  let n = 0;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (kontrolleur(inst) !== pi) continue;
    const cd = kreaturDaten(engine, inst);
    if (cd && hasCardType(cd, 'Creature')) n++;
  }
  return n;
}

/** Freie Support Zones von `pi` (Alice-Teilung: bei gleichnamiger Kreatur zuerst die geteilte Zone). */
function freieZonen(engine, pi, name = null) {
  const ps = engine.gs.players[pi];
  const zonen = [];
  for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
    if (engine.isSupportZoneLocked(pi, hi, { cardName: name, via: 'move' })) continue;   // Tri Fecta & Co.
    const hero = ps.heroes[hi];
    const label = hero?.name ? (hero.hp <= 0 ? `${hero.name} (KO)` : hero.name) : `Column ${hi + 1}`;
    for (let si = 0; si < (ps.supportZones[hi] || []).length; si++) {
      if (((ps.supportZones[hi] || [])[si] || []).length === 0) zonen.push({ heroIdx: hi, slotIdx: si, label: `${label} — Slot ${si + 1}` });
    }
  }
  if (name) return require('./_alice-shared').mitGeteilten(engine, pi, name, zonen, { nachKontrolle: false, livingHeroesOnly: false, nurBasis: true });
  return zonen;
}

/** Kreaturen des Gegners von `chooser`, deren Kontrolle `chooser` uebernehmen darf (Zielliste fuer den Picker). */
function stehlbareKreaturen(engine, chooser) {
  const opp = engine.opponentOf(chooser);
  if (engine.isBorisBlocked({ takesControlOfTargets: true }, chooser)) return [];   // Boris: keine Kontrollübernahme (der Schadens-Effekt bleibt)
  if (engine._isSideNondamageShielded(opp)) return [];   // Great Wall of Deri & Co.: keine Nicht-Schadens-Ziele
  const ziele = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || kontrolleur(inst) !== opp) continue;
    const cd = kreaturDaten(engine, inst);
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (engine.isCreatureImmune(inst, 'targeting_immune') || engine.isCreatureImmune(inst, 'control_immune')) continue;
    if (engine.isOmniImmune?.(inst, chooser)) continue;
    if (engine.controlIsLocked(inst)) continue;                    // „Control of this Creature cannot change"
    if (engine.mehrzonenPlatzFehlt(inst, chooser)) continue;       // Mehrzonen-Kreatur ohne genug freie Zonen
    ziele.push({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
      owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
    });
  }
  return ziele.filter(t => freieZonen(engine, chooser, t.cardName).length > 0);
}

/** Der Held des Waehlenden, der als Angreifer zaehlt: Pixmarck selbst, sonst der erste lebende, der angreifen kann. `null`, wenn keiner. */
function angreiferHeld(engine, ctx, chooser) {
  const gs = engine.gs;
  const kandidaten = [];
  const feld0 = ctx.cardHeroOwner ?? ctx.cardOwner;
  if ((ctx.cardController ?? ctx.cardOwner) === chooser) kandidaten.push({ feld: feld0, hi: ctx.cardHeroIdx });
  const heroes = gs.players[chooser]?.heroes || [];
  for (let hi = 0; hi < heroes.length; hi++) kandidaten.push({ feld: chooser, hi });
  for (const k of kandidaten) {
    const h = gs.players[k.feld]?.heroes?.[k.hi];
    if (!h?.name || h.hp <= 0) continue;
    if (engine.heroKannAngreifen(k.feld, k.hi, chooser, { name: CARD_NAME })) return k;
  }
  return null;
}

function schlagQuelle(chooser, k) {
  return { name: CARD_NAME, owner: chooser, controller: chooser, heroOwner: k.feld, heroIdx: k.hi };
}

function zielKonfig(chooser, quelle, schaden, cancellable) {
  return {
    chooser,
    types: ['hero', 'creature'],
    side: 'any',
    title: CARD_NAME,
    description: `Choose a target — it takes ${schaden} damage (${DAMAGE_PER_CREATURE} × your Creatures). This counts as an Attack.`,
    confirmLabel: `⚔️ Attack! (${schaden})`,
    confirmClass: 'btn-danger',
    min: 1, max: 1,
    baseDamage: schaden,
    damageType: 'attack',
    attackerSourceOverride: quelle,
    cancellable,
    noSpellCancel: true,
  };
}

/** Wie viele Ziele sind gerade waehlbar? Trockenlauf der echten Zielwahl (`_waehlbarProbe`). */
function waehlbareZiele(ctx, chooser, quelle, schaden) {
  const probe = { ids: null };
  const p = ctx.promptMultiTarget({ ...zielKonfig(chooser, quelle, schaden, true), _waehlbarProbe: probe });
  if (p && typeof p.catch === 'function') p.catch(() => {});
  return Array.isArray(probe.ids) ? probe.ids.length : 0;
}

// ─── Effekt 1 ───────────────────────────────────────────────────────
async function effektKontrolle(ctx, engine, chooser, human) {
  const ziele = stehlbareKreaturen(engine, chooser);
  if (ziele.length === 0) return false;
  const ids = await engine.promptEffectTarget(chooser, ziele, {
    previewCardName: CARD_NAME, _redirectSource: ctx.card, _pixmarckSteal: true,
    title: CARD_NAME,
    description: `Choose up to ${MAX_STEAL} Creatures your opponent controls — you take permanent control of them.`,
    confirmLabel: '🕊️ Take control!', confirmClass: 'btn-success',
    cancellable: human, exclusiveTypes: true, maxPerType: { equip: MAX_STEAL }, maxTotal: MAX_STEAL, minRequired: 1,
  });
  if (!Array.isArray(ids) || ids.length === 0) return false;
  const gewaehlt = ids.map(id => ziele.find(t => t.id === id)).filter(Boolean).slice(0, MAX_STEAL);
  let uebernommen = 0;
  for (const ziel of gewaehlt) {
    const inst = ziel.cardInstance;
    if (!inst || inst.zone !== 'support' || kontrolleur(inst) === chooser) continue;
    const zonen = freieZonen(engine, chooser, inst.name)
      .filter(z => !engine.mehrzonenPlatzFehlt(inst, chooser, chooser, z.heroIdx));
    if (zonen.length === 0) continue;
    let zone = zonen[0];
    if (zonen.length > 1) {
      const pick = await engine.promptGeneric(chooser, {
        type: 'zonePick', zones: zonen, title: CARD_NAME, previewCardName: inst.name,   // das Bild zeigt die Creature, die gerade verschoben wird
        description: `Place ${inst.name} into a Support Zone.`, cancellable: false, heroShortcut: true,
      });
      zone = zonen.find(z => z.heroIdx === pick?.heroIdx && z.slotIdx === pick?.slotIdx) || zonen[0];
    }
    const res = await engine.actionTransferCreature(inst, chooser, zone.heroIdx, zone.slotIdx,
      { sourceName: CARD_NAME, sourceOwner: chooser, animDuration: FLIGHT_MS });
    if (res?.success) uebernommen++;
  }
  engine.log('pixmarck_control', { player: engine.gs.players[chooser]?.username, creatures: gewaehlt.map(t => t.cardName), taken: uebernommen });
  return true;
}

// ─── Effekt 2 ───────────────────────────────────────────────────────
async function effektSchaden(ctx, engine, chooser, human, k) {
  const gs = engine.gs;
  const quelle = schlagQuelle(chooser, k);
  let schaden = DAMAGE_PER_CREATURE * zaehleKreaturen(engine, chooser);
  if (schaden <= 0) return false;
  if (waehlbareZiele(ctx, chooser, quelle, schaden) < 1) return false;

  const { target: ziele, negiert } = await engine.heldenEffektZielwahl(ctx, zielKonfig(chooser, quelle, schaden, human), { mehrfach: true });
  if (negiert) {                                    // im Zielfenster negiert: verbraucht und als Attack gezaehlt
    await engine.zaehleAlsArt('attack', { pi: chooser, heroIdx: k.hi, heroOwner: k.feld, name: CARD_NAME });
    return true;
  }
  if (!Array.isArray(ziele) || ziele.length === 0) return false;
  const ziel = ziele[0];

  await engine.alsAttackKette({ name: CARD_NAME, pi: chooser, heroIdx: k.hi, heroOwner: k.feld, ziele, resolve: async () => {
    schaden = DAMAGE_PER_CREATURE * zaehleKreaturen(engine, chooser);        // Stand nach den Attack-Fenstern
    const finalDmg = await engine._fireAttackDeclare(quelle, ziel, schaden);
    // Animation `pixmarck_hieb` (app-fx-76): Groesse und Wucht wachsen mit der Zahl der Creatures (= Schaden / 50). Der Treffer sitzt beim Einschlag (~420 ms).
    engine._broadcastEvent('play_zone_animation', {
      type: 'pixmarck_hieb', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.type === 'hero' ? -1 : ziel.slotIdx,
      von: { owner: k.feld, heroIdx: k.hi },   // die Kugel fliegt vom schlagenden Helden zum Ziel (~420 ms)
      staerke: Math.max(1, zaehleKreaturen(engine, chooser)), duration: 1200,
    });
    await engine._delay(450);
    if (ziel.type === 'hero') {
      const th = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
      if (th?.name && th.hp > 0) await engine.actionDealDamage(quelle, th, finalDmg, 'attack');
    } else if (ziel.cardInstance) {
      await engine.actionDealCreatureDamage(quelle, ziel.cardInstance, finalDmg, 'attack', { sourceOwner: chooser, canBeNegated: true });
    }
    return true;
  } });
  engine.log('pixmarck_damage', { player: gs.players[chooser]?.username, target: ziel.cardName, damage: schaden });
  return true;
}

module.exports = {
  activeIn: ['hero'],

  // „This counts as an Attack": Quellstufe = Fighting-Level des schlagenden Helden (Glass Wall, Test Flight, Escape Device, …).
  treatedAsAttack: { ability: 'Fighting' },

  hooks: {
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (gs.result) return;
      const pi = ctx.cardController ?? ctx.cardOwner;            // Kontrolleur Pixmarcks
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
      const hi = ctx.cardHeroIdx;
      const hero = gs.players[feld]?.heroes?.[hi];
      if (!hero?.name || hero.hp <= 0) return;
      if (engine._isHeroEffectSilenced(feld, hi)) return;

      const chooser = gs.activePlayer;                          // „either player's turn": der Spieler, dessen Zug endet
      const cps = gs.players[chooser];
      if (!cps) return;

      // Stand der Bedingung einmal je Zugende einfrieren (mehrere Pixmarcks).
      const key = `${gs.turn}:${chooser}`;
      if (!gs._pixmarckStand || gs._pixmarckStand.key !== key) gs._pixmarckStand = { key, schadenGemacht: !!cps.dealtDamageToOpponent };
      if (gs._pixmarckStand.schadenGemacht) return;

      const human = !engine.isCpuPlayer(chooser);
      const angreifer = angreiferHeld(engine, ctx, chooser);
      const kontrolleOffen = stehlbareKreaturen(engine, chooser).length > 0;
      const schadenOffen = !!angreifer && (() => {
        const dmg = DAMAGE_PER_CREATURE * zaehleKreaturen(engine, chooser);
        return dmg > 0 && waehlbareZiele(ctx, chooser, schlagQuelle(chooser, angreifer), dmg) >= 1;
      })();
      if (!kontrolleOffen && !schadenOffen) return;

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: `pixmarck:${gs.turn}:${hi}` });

      // Nur EIN Effekt moeglich → kein Auswahlmenue, er laeuft direkt (der Mensch kann ihn in der Zielwahl abbrechen). Keiner moeglich → oben schon uebersprungen.
      if (kontrolleOffen !== schadenOffen) {
        if (kontrolleOffen) await effektKontrolle(ctx, engine, chooser, human);
        else await effektSchaden(ctx, engine, chooser, human, angreifer);
        engine.sync();
        return;
      }

      const options = [];
      if (kontrolleOffen) options.push({
        id: 'control', label: '🕊️ Take Control',
        description: `Choose up to ${MAX_STEAL} Creatures your opponent controls and take permanent control of them.`, color: 'var(--success)',
      });
      if (schadenOffen) options.push({
        id: 'damage', label: '⚔️ Iron Fist',
        description: `Deal ${DAMAGE_PER_CREATURE} × your Creatures damage to a target. This counts as an Attack.`, color: 'var(--danger)',
      });
      const antwort = await engine.promptGeneric(chooser, {
        type: 'optionPicker', title: CARD_NAME, description: 'You dealt no damage to your opponent\'s targets this turn. Choose an effect (or decline):',
        options, cancellable: true, showCard: CARD_NAME, gerrymanderEligible: true,
      });
      if (!antwort || antwort.cancelled) return;
      const wahl = antwort.optionId ?? antwort.id;
      if (wahl === 'control' && kontrolleOffen) await effektKontrolle(ctx, engine, chooser, human);
      else if (wahl === 'damage' && schadenOffen) await effektSchaden(ctx, engine, chooser, human, angreifer);
      engine.sync();
    },
  },

  /** CPU: Kontrolle vor Schaden; Kreaturen mit dem meisten Wert nehmen; Schaden auf den toedlichsten Gegnertreffer. */
  cpuResponse(engine, type, data) {
    if (type === 'generic' && data?.type === 'optionPicker' && data.title === CARD_NAME) {
      const ids = (data.options || []).map(o => o.id);
      return { optionId: ids.includes('control') ? 'control' : ids[0] };
    }
    if (type === 'effectTarget') {
      const { validTargets = [], config = {}, playerIdx } = data || {};
      const wert = (t) => { const i = t.cardInstance; return (i ? (i.currentHp ?? i.hp ?? 0) : 0) + (t.type === 'hero' ? 0 : 0); };
      if (config._pixmarckSteal) {
        return [...validTargets].sort((a, b) => wert(b) - wert(a)).slice(0, MAX_STEAL).map(t => t.id);
      }
      if (config.attackerSourceOverride?.name === CARD_NAME) {
        const gegner = validTargets.filter(t => t.owner !== playerIdx);
        const pool = gegner.length ? gegner : validTargets;
        const hp = (t) => (t.type === 'hero' ? engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp : (t.cardInstance?.currentHp ?? t.cardInstance?.hp)) ?? 9999;
        const dmg = config.baseDamage || 0;
        const toedlich = pool.filter(t => hp(t) <= dmg).sort((a, b) => hp(b) - hp(a));
        const best = toedlich[0] || [...pool].sort((a, b) => hp(a) - hp(b))[0];
        return best ? [best.id] : [];
      }
    }
    return undefined;
  },
};
