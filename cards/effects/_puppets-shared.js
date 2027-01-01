// ═══════════════════════════════════════════
//  SHARED HANDLER: Puppets-Archetyp (v704)
//  Tri Fecta, the Puppet Master / Tri Ad, the
//  Puppet Mistress + sechs Puppet-Tokens
//
//  EINZIGE Auslegungsstelle fuer:
//    • die Token-Paare (Tri-Fecta-Satz ↔ Tri-Ad-Satz)
//    • den Tausch beim Auflegen/Zuruecknehmen
//      von Tri Ad (stiller Austausch am Platz,
//      pro Token eine eigene Animation — Als
//      Vorgabe 2.9.)
//    • die gemeinsamen Token-Flags (Engine-
//      Vertraege v704: choosableAsCreature,
//      sharesHpWithHero, cannotChangeSupportZone)
//    • die Aktivsperre „No other Token in the
//      corresponding Hero's Support Zones can use
//      its active effect for the rest of the turn"
//    • „When this Hero has no Tokens in its
//      Support Zones, it is immediately defeated"
//    • die Zonensperre der beiden Helden
//    • „Alle Puppets, die etwas fuer Creatures
//      tun, tun das AUCH fuer andere Puppets"
//      (Als Ruling 2.9.) → collectAllyTargets
//
//  Als Rulings (2.9., bindend):
//    • Tri Ad ist ein NORMALER Hero (nur im Main
//      Deck), KEIN Ascended Hero — keine der
//      beiden Formen zaehlt als Ascended
//    • Auflegen/Zuruecknehmen: kostenlos in der
//      Main Phase, keine Action, EIN gemeinsames
//      HOPT
//    • Tausch: kein Discard/Deleted, keine
//      Todes-Trigger, Counter+HOPT des alten
//      Tokens verfallen, das neue ist sofort
//      nutzbar
//    • Tokens sind Ziel fuer Einzelziele,
//      Angriffe, „target a Creature" und
//      „any target"-AoE — NICHT fuer „all
//      Creatures"
//    • Start-Tokens sind in Zug 1 aktivierbar
//    • Tri Fecta/Tri Ad besiegt: die Tokens bleiben liegen, sind aber
//      nicht wählbar (Entscheidung 154, Spielgestalter 26.12.2026,
//      `engine.puppetVerwaist`)
// ═══════════════════════════════════════════

const { hasCardType, ZONES } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const TRI_FECTA = 'Tri Fecta, the Puppet Master';
const TRI_AD    = 'Tri Ad, the Puppet Mistress';

const SHISHI = 'Destructive Puppet Shishi';
const BRAMMI = 'Creative Puppet Brammi';
const VINNY  = 'Preserving Puppet Vinny';
const PAVI   = 'Loving Puppet Pavi';
const SARAS  = 'Clever Puppet Saras';
const LAKI   = 'Lucky Puppet Laki';

/** Tri Fectas Startsatz — Reihenfolge = Slot 0..2. */
const FECTA_SET = [SHISHI, BRAMMI, VINNY];
/** Tausch-Paare: Fecta-Token → Ad-Token und zurueck. */
const TO_AD    = { [SHISHI]: PAVI, [BRAMMI]: SARAS, [VINNY]: LAKI };
const TO_FECTA = { [PAVI]: SHISHI, [SARAS]: BRAMMI, [LAKI]: VINNY };
const ALL_TOKENS = new Set([...FECTA_SET, PAVI, SARAS, LAKI]);
const PUPPET_HEROES = new Set([TRI_FECTA, TRI_AD]);

/**
 * Tausch-Animation je NEUEM Token — eigene Alias-Typen (Client
 * ANIM_REGISTRY + ZONE_ANIM_SFX, v706), damit jedes Token seinen EIGENEN,
 * lauten Klang hat (Als Befund: die alten Zonen-Animationen klangen zu
 * leise/subtil).
 */
const SWAP_ANIM = {
  [SHISHI]: 'puppet_swap_shishi',
  [BRAMMI]: 'puppet_swap_brammi',
  [VINNY]:  'puppet_swap_vinny',
  [PAVI]:   'puppet_swap_pavi',
  [SARAS]:  'puppet_swap_saras',
  [LAKI]:   'puppet_swap_laki',
};
const SWAP_MS = 520;
/** Counter, die den Tausch ueberleben (Al 3.9.: Preserve — Luck analog). */
const PERSISTENT_COUNTERS = ['preserve', 'luck'];

function isPuppetToken(name) { return ALL_TOKENS.has(name); }

/** Gemeinsames HOPT von Auflegen (Tri Ad) und Zuruecknehmen — Als Ruling 2. */
const TRI_AD_HOPT_KEY = (pi) => `puppets:tri-ad-swap:${pi}`;
function triAdHoptFree(gs, pi) { return gs.hoptUsed?.[TRI_AD_HOPT_KEY(pi)] !== gs.turn; }
function stampTriAdHopt(gs, pi) {
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[TRI_AD_HOPT_KEY(pi)] = gs.turn;
}
function isPuppetHero(name)  { return PUPPET_HEROES.has(name); }
/** Trägt dieser Held einen Puppet-Heldeneffekt — als eigener Name ODER als gewonnener Effekt (Night, the Herald of Chess nimmt Tri Fecta auf, ohne den Namen anzunehmen)? */
function heroHasPuppetEffect(hero) {
  if (!hero?.name) return false;
  if (PUPPET_HEROES.has(hero.name)) return true;
  return Array.isArray(hero.gainedEffectNames) && hero.gainedEffectNames.some(n => PUPPET_HEROES.has(n));
}

/**
 * Gemeinsame Skript-Flags aller Puppet-Tokens (Engine-Vertraege v704).
 * Jedes Token-Skript spreadet sie in seinen Export.
 */
const PUPPET_TOKEN_BASE = {
  activeIn: ['support'],
  // „can still be chosen like one" — Zielwaehler, Aktivierungsliste,
  // „any target"-AoE.
  choosableAsCreature: true,
  // „This Hero and Tokens in its Support Zones share 1 HP pool".
  sharesHpWithHero: true,
  // „Cannot be moved to a different Support Zone."
  cannotChangeSupportZone: true,
  // Tokens verlassen das Brett nur per Zerstoerung — keine HP-Anzeige.
  creatureEffect: true,
  // Strukturelle Hooks (Abgang → Niederlage-Pruefung) laufen auch
  // gestunnt/negiert und bei totem Spaltenhelden.
  bypassStatusFilter: true,
  bypassDeadHeroFilter: true,
  // Spielgestalter 24.12.2026: anders als Creatures an Tri Fecta/Tri Ad gebunden — der Token gehorcht, wer den Hero kontrolliert (`engine.gebundeneAbgleichen`).
  anHeldGebunden: (engine, hero) => heroHasPuppetEffect(hero),
};

/**
 * Gemeinsame Hooks aller Puppet-Tokens — jedes Token-Skript spreadet sie
 * in sein `hooks`. Zweites Netz zur Helden-Seite: der Abgang eines Tokens
 * wird von der Token-Instanz SELBST gemeldet (auch auf `_onlyCard`-Pfaden,
 * die den Helden nicht erreichen).
 */
const PUPPET_TOKEN_HOOKS = {
  onCardLeaveZone: async (ctx) => {
    const engine = ctx._engine;
    const me = ctx.card;
    const leaving = ctx.leavingCard || me;
    if (!me || leaving?.id !== me.id) return;   // nur der eigene Abgang
    if (ctx.fromZone && ctx.fromZone !== ZONES.SUPPORT) return;
    const pi = ctx.fromOwner ?? (me.controller ?? me.owner);
    const hi = ctx.fromHeroIdx ?? me.heroIdx;
    await checkPuppetHeroDefeat(engine, pi, hi, { name: me.name, owner: pi, heroIdx: hi }, me.id);
    if (me.name === LAKI || me.name === VINNY) purgePuppetCountersIfOrphaned(engine, me.controller ?? me.owner, me.id);
  },
};

// ── Aktivsperre (`pi` = Brettseite der Spalte) ────────────────────────────────────────────────────
function lockKey(pi, heroIdx) { return `${pi}-${heroIdx}`; }

/** Hat in dieser Spalte diesen Zug schon ein ANDERES Token aktiviert? */
function isPuppetActiveLocked(engine, pi, heroIdx, instId) {
  const gs = engine.gs;
  const lock = gs._puppetActiveLock?.[lockKey(pi, heroIdx)];
  if (!lock || lock.turn !== gs.turn) return false;
  return lock.instId !== instId;
}

/** Nach einer Aktivierung: alle anderen Tokens der Spalte fuer den Zug sperren. */
function lockPuppetActives(engine, pi, heroIdx, instId) {
  const gs = engine.gs;
  if (!gs._puppetActiveLock) gs._puppetActiveLock = {};
  gs._puppetActiveLock[lockKey(pi, heroIdx)] = { turn: gs.turn, instId };
  engine.log('puppet_actives_locked', {
    player: gs.players[pi]?.username, heroIdx, by: engine.cardInstances.find(c => c.id === instId)?.name || null,
  });
}

/**
 * Laeuft in dieser Spalte gerade der Formwechsel? Zwei Quellen:
 *  • `gs._puppetSwapInProgress` — gesetzt vom Tausch selbst (und von Tri
 *    Ads Rueckweg VOR performDescend);
 *  • `gs._formChangeInProgress` — generischer Engine-Stempel ab dem
 *    Identitaetswechsel in performAscension (v707), deckt Flourish +
 *    Wartezeit VOR dem Tausch ab. Nur gueltig im selben Zug (Rueckfall
 *    gegen liegengebliebene Stempel).
 */
function isPuppetSwapInProgress(engine, pi, heroIdx) {
  const gs = engine.gs;
  const key = lockKey(pi, heroIdx);
  if (gs._puppetSwapInProgress?.[key]) return true;
  const fc = gs._formChangeInProgress?.[key];
  return !!fc && fc.turn === gs.turn;
}

/** Sperre der Spalte von aussen setzen/loesen (Tri Ads Rueckweg). */
function setPuppetSwapLock(engine, pi, heroIdx, on) {
  const gs = engine.gs;
  if (!gs._puppetSwapInProgress) gs._puppetSwapInProgress = {};
  if (on) gs._puppetSwapInProgress[lockKey(pi, heroIdx)] = true;
  else delete gs._puppetSwapInProgress[lockKey(pi, heroIdx)];
}

/**
 * Glanz + Klang auf dem Token OHNE Wartezeit (Al 3.9.: kein spuerbarer
 * Verzug vor dem Prompt). `effectSourceGlow` wartet 500 ms; hier reist
 * der Glanz mit Koordinaten direkt raus.
 */
function puppetGlow(engine, pi, inst, sfx = 'ability_activate') {
  if (!inst) return;
  engine._broadcastEvent('effect_source_glow', {
    playerIdx: engine.physicalSide(inst), cardName: inst.name, origin: 'board', sfx,
    zone: inst.zone, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
}

/** Gemeinsamer Aktivierungs-Gate aller Token-Aktiven. */
function canUsePuppetActive(ctx) {
  const engine = ctx._engine;
  const inst = ctx.card;
  if (!inst || inst.zone !== ZONES.SUPPORT) return false;
  const pi = ctx.cardOwner;
  // Waehrend der Tausch-Animation sind ALLE Puppets gesperrt (Al 3.9.).
  if (isPuppetSwapInProgress(engine, pi, inst.heroIdx)) return false;
  // Als Vorgabe 29.9.: geliehene Spalte — der Tausch sperrt unter der
  // Brettseite, der Engine-Stempel unter dem Kontrolleur. Beide pruefen.
  const seite = engine.physicalSide(inst);
  if (seite !== pi && isPuppetSwapInProgress(engine, seite, inst.heroIdx)) return false;
  const hero =engine.gs.players[engine.physicalSide(inst)]?.heroes?.[inst.heroIdx];   // Styx 28.9.: Brettseite
  if (!hero?.name || hero.hp <= 0) return false;
  if (isPuppetActiveLocked(engine, seite, inst.heroIdx, inst.id)) return false;   // je Spalte (Brettseite), nicht je Kontrolleur
  return true;
}

// ── Tokens der Spalte ──────────────────────────────────────────────
function puppetTokensInColumn(engine, pi, heroIdx, opts = {}) {
  return engine.cardInstances.filter(c =>
    c.zone === ZONES.SUPPORT && engine.physicalSide(c) === pi   // Spalte = Brettseite, auch wenn Hero und Tokens gerade dem Gegner gehorchen
    && c.heroIdx === heroIdx && isPuppetToken(c.name)
    && (!opts.excludeId || c.id !== opts.excludeId));
}

/**
 * „When this Hero has no Tokens in its Support Zones, it is immediately
 * defeated." — nach jedem Token-Abgang aus der Spalte pruefen.
 * `excludeId`: die gerade abgehende Instanz (der Hook feuert VOR dem
 * Splice der Zone).
 */
async function checkPuppetHeroDefeat(engine, pi, heroIdx, source, excludeId) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0 || hero._puppetsGehen || !heroHasPuppetEffect(hero)) return false;
  if (excludeId && engine.cardInstances.find(c => c.id === excludeId)?._reviveAfterDeath) return false;   // sofort wiederbelebt (Trial of Coolness): er bleibt am Leben (Entscheidung 155, Spielgestalter 26.12.2026)
  if (puppetTokensInColumn(engine, pi, heroIdx, { excludeId }).length > 0) return false;   // W16b (Text „has no Tokens in its Support Zones"): auch ein gestohlener Token steht noch da
  engine.log('puppet_hero_no_tokens', { hero: hero.name, player: engine.gs.players[pi]?.username });
  await engine.actionDefeatHero(source || { name: hero.name, owner: pi, heroIdx }, hero, {
    respectFirstTurnProtection: false, reason: 'no_puppet_tokens',
  });
  purgeAlleVerwaisten(engine);
  engine.sync();
  return true;
}

/** Die versprochene Wiederbelebung einer Puppet ist abgewickelt: kam sie nicht zurück und war sie die letzte, fällt der Hero jetzt. */
async function nachWiederbelebung(engine, rev) {
  if (isPuppetToken(rev.name)) await checkPuppetHeroDefeat(engine, rev.owner, rev.heroIdx, { name: rev.name, owner: rev.owner, heroIdx: rev.heroIdx });
}

/**
 * Zonensperre beider Helden: „No cards can be placed into this Hero's
 * Support Zones, except by its own effect or the effects of "Puppet"
 * Tokens." Eingehende Puppet-Tokens und Quellen aus dem Archetyp sind
 * erlaubt, alles andere gesperrt.
 */
function puppetSupportZonesLocked(engine, pi, heroIdx, opts = {}) {
  if (opts.cardName && isPuppetToken(opts.cardName)) return false;
  const src = typeof opts.source === 'string' ? opts.source : opts.source?.name;
  if (src && (isPuppetHero(src) || isPuppetToken(src))) return false;
  return true;
}

/**
 * Puppet-Tokens haben NIE Summoning Sickness (Als Ruling 9 — Start-
 * Tokens sind in Zug 1 aktivierbar; getauschte sofort). Beides setzen:
 * `turnPlayed = 0` (Anzeige/Zaehlungen „letzter Zug") UND `_hasHaste`
 * (hebt das Aktivierungs-Gate unabhaengig von jeder Zug-Buchfuehrung —
 * im Puzzle-Start standen die Tokens trotz turnPlayed 0 als „sick").
 */
function markNoSummoningSickness(inst) {
  if (!inst) return;
  inst.turnPlayed = 0;
  if (!inst.counters) inst.counters = {};
  inst.counters._hasHaste = true;
}

// ── Tokens legen / tauschen ────────────────────────────────────────
/**
 * Token in einen Slot der Spalte legen (Spielstart, Puzzle-Nachbestueckung).
 * Laeuft ueber den zentralen Summon-Pfad; Quelle = Held (passiert die
 * Zonensperre). `turnPlayed = 0` → sofort aktivierbar (Als Ruling 9).
 */
async function placePuppetToken(engine, pi, heroIdx, tokenName, slot, opts = {}) {
  const res = await engine.summonCreatureWithHooks(tokenName, pi, heroIdx, slot, {
    source: opts.source || TRI_FECTA,
    skipLog: false,
    skipReactionCheck: true,
    hookExtras: { _skipEnterSupportSurprise: true },
  });
  if (res?.inst) markNoSummoningSickness(res.inst);
  return res;
}

/** Der Puppet-Effekt des Heroes endet (`onIdentityLost`): seine Tokens verschwinden mit ihm, ohne dass ihn das besiegt. */
async function raeumePuppets(engine, seite, heroIdx) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  const tokens = puppetTokensInColumn(engine, seite, heroIdx);
  if (!hero || tokens.length === 0) return;
  hero._puppetsGehen = true;
  try { for (const t of tokens) await engine.actionMoveCard(t, 'deleted', -1, -1, { source: TRI_FECTA, _skipReactionCheck: true }); }
  finally { delete hero._puppetsGehen; }
  delete hero._puppetSatz;
}

/**
 * Stiller Austausch am Platz (Als Ruling 3): kein Discard/Deleted, keine
 * Todes-Trigger, Counter und HOPT des alten Tokens verfallen, das neue
 * ist sofort nutzbar. Pro Token eine eigene Animation.
 * `toHeroName` = TRI_AD (Fecta-Satz → Ad-Satz) oder TRI_FECTA (zurueck).
 */
async function swapPuppetTokens(engine, pi, heroIdx, toHeroName) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return 0;
  const map = toHeroName === TRI_AD ? TO_AD : TO_FECTA;
  const tokens = puppetTokensInColumn(engine, pi, heroIdx)
    .slice().sort((a, b) => a.zoneSlot - b.zoneSlot);
  if (tokens.length === 0) return 0;
  // Sperre fuer die Dauer der Animation — kein „aus Versehen" aktivieren.
  setPuppetSwapLock(engine, pi, heroIdx, true);
  engine.sync();
  let swapped = 0;
  try {
    // Auftakt-Klang auf dem Helden (Formwechsel).
    engine._broadcastEvent('play_zone_animation', {
      type: 'puppet_form_change', owner: pi, heroIdx, zoneSlot: -1,
    });
    await engine._delay(260);
    for (const old of tokens) {
      const neu = map[old.name];
      if (!neu) continue;
      const slot = old.zoneSlot;
      engine._broadcastEvent('play_zone_animation', {
        type: SWAP_ANIM[neu] || 'modifier_sparkle',
        owner: pi, heroIdx, zoneSlot: slot,
      });
      await engine._delay(SWAP_MS);
      // Zustand: Name im Slot, Instanz ersetzen (frische ID → frisches HOPT).
      const zone = ps.supportZones?.[heroIdx]?.[slot];
      if (Array.isArray(zone)) {
        const at = zone.indexOf(old.name);
        if (at >= 0) zone[at] = neu; else zone[0] = neu;   // engine-direkt-ok: Puppet-Tausch am Platz — Name der eigenen, eben ersetzten Instanz (Engine-Bewegung gibt es dafür nicht; `cannotChangeSupportZone`)
      }
      engine._untrackCard(old.id);
      const inst = engine._trackCard(neu, pi, ZONES.SUPPORT, heroIdx, slot);
      markNoSummoningSickness(inst);
      // Persistente Counter mitnehmen (Preserve/Luck ueberleben den Tausch).
      if (inst) {
        for (const k of PERSISTENT_COUNTERS) {
          if (old.counters?.[k]) inst.counters[k] = old.counters[k];   // engine-direkt-ok: eigene Zähler (Preserve/Luck) auf die Nachfolge-Instanz übertragen
        }
      }
      engine.log('puppet_token_swapped', {
        player: ps.username, heroIdx, slot, from: old.name, to: neu,
        carried: PERSISTENT_COUNTERS.filter(k => old.counters?.[k]),
      });
      swapped++;
      engine.sync();
    }
  } finally {
    setPuppetSwapLock(engine, pi, heroIdx, false);
    engine.sync();
  }
  return swapped;
}

// ── Verbuendete Ziele inkl. Puppets ────────────────────────────────
/**
 * Als Ruling 8: Effekte, die „Creatures you control" etwas tun (Vinnys
 * Counter, Lakis Counter auf „all targets"), erfassen AUCH Puppets.
 * Liefert { heroes: [{hero, heroIdx}], creatures: [inst] }.
 */
function collectAllyTargets(engine, pi, opts = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const cardDB = engine._getCardDB();
  const heroes = [];
  if (opts.heroes !== false) {
    for (const { hero: h, heroIdx, physOwner } of engine.heroesControlledBy(pi)) {   // „you control" = Kontrolle, nicht Brettseite
      if (h?.name && h.hp > 0) heroes.push({ hero: h, heroIdx, seite: physOwner });
    }
  }
  const creatures = [];
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi || inst.zone !== ZONES.SUPPORT || inst.faceDown) continue;
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!cd) continue;
    if (hasCardType(cd, 'Creature') || isPuppetToken(inst.name)) creatures.push(inst);
  }
  return { heroes, creatures };
}

/** Besitzt die Quelle des Effekts der Gegner des Zielbesitzers? */
function isOpponentSource(sourceCard, ownerIdx) {
  if (!sourceCard) return false;
  const so = sourceCard.controller ?? sourceCard.owner ?? sourceCard.heroOwner;   // der WIRKER, nicht die Brettseite des (übernommenen) Heroes
  return typeof so === 'number' && so >= 0 && so !== ownerIdx;
}

/** Instanz zu einem 'equip'-Ziel (Support-Zone) — ueber ID oder Koordinaten. */
function instForTarget(engine, t) {
  if (!t) return null;
  if (t.cardInstance) return t.cardInstance;
  if (t._cardInstance) return t._cardInstance;
  if (t.type !== 'equip') return null;
  return engine.kreaturAnBrett(t.owner, t.heroIdx, t.slotIdx);   // Z1: Brettseite
}

// ── Luck / Preserve: Einloesung an den HELDEN (Als Ruling 3.9.) ───────
// Liegen die Counter einmal, sind sie JEDERZEIT einloesbar — auch ohne
// Laki/Vinny auf dem Brett. Traeger der Waechter sind deshalb die Counter
// selbst (`zaehlerWaechter`, `engine._zaehlerWaechter`). Fallen beide
// Helden, verschwinden die Luck/Preserve Counter (`purgePuppetCountersIfOrphaned`).
// Spielgestalter 24.12.2026: eine UEBERNAHME (und die Rueckgabe) nimmt dagegen
// nichts weg — jeder behaelt und loest ein, was auf seinen Zielen liegt.

/** Kontrolliert der Spieler einen lebenden Tri Fecta / Tri Ad — oder steht einer in seiner Spalte (gerade uebernommen)? */
function playerControlsPuppetHero(engine, pi) {
  return engine.gs.players.some((ps, seite) => (ps?.heroes || []).some(h =>
    h?.name && h.hp > 0 && heroHasPuppetEffect(h) && (seite === pi || engine.heroSideOf(seite, h) === pi)));
}

/** Kontrolliert der Spieler das Token `name` selbst (gestohlene Laki/Vinny) an einem lebenden Helden? */
function playerControlsPuppetToken(engine, pi, name, excludeId) {
  return engine.cardInstances.some(c => c.name === name && c.zone === ZONES.SUPPORT && c.id !== excludeId && (c.controller ?? c.owner) === pi
    && (engine.gs.players[engine.physicalSide(c)]?.heroes?.[c.heroIdx]?.hp || 0) > 0);
}

/** Die Wächter eines Spielers, an dessen Zielen Luck/Preserve Counter liegen: eine Stellvertreter-Instanz (Vertrag `engine._zaehlerWaechter`), sonst leer. */
function zaehlerWaechter(engine, pi) {
  const { heroes, creatures } = collectAllyTargets(engine, pi);
  const luck = heroes.some(h => h.hero._luckCounter) || creatures.some(c => c.counters?.luck);
  const preserve = creatures.some(c => c.counters?.preserve);
  const boardGuards = [...(luck ? [LUCK_GUARD] : []), ...(preserve ? [PRESERVE_GUARD] : [])];
  if (boardGuards.length === 0) return [];
  return [{ id: 'puppet-counter', name: luck ? LAKI : VINNY, owner: pi, controller: pi, heroIdx: -1, counters: {}, _waechter: { boardGuards } }];
}

function hasLuck(engine, ownerIdx, t) {
  if (!t) return false;
  if (t.type === 'hero') return !!engine.gs.players[t.owner ?? ownerIdx]?.heroes?.[t.heroIdx]?._luckCounter;   // physische Adresse
  const inst = instForTarget(engine, t);
  return !!inst?.counters?.luck;
}

function removeAllLuck(engine, pi) {
  const { heroes, creatures } = collectAllyTargets(engine, pi);
  let n = 0;
  for (const { hero } of heroes) if (hero._luckCounter) { delete hero._luckCounter; n++; }
  for (const inst of creatures) if (inst.counters?.luck) { delete inst.counters.luck; n++; }
  for (const h of (engine.gs.players[pi]?.heroes || [])) if (h?._luckCounter && engine.heroSideOf(pi, h) === pi) { delete h._luckCounter; n++; }
  return n;
}

/** Instanz-Ids aller Ziele von `pi` mit Preserve Counter (vor dem Einlösen festhalten: sie alle sind danach geschützt). */
function behuetete(engine, pi) {
  return engine.cardInstances.filter(i => (i.controller ?? i.owner) === pi && i.zone === ZONES.SUPPORT && i.counters?.preserve).map(i => i.id);
}

function removeAllPreserve(engine, pi) {
  let n = 0;
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi || inst.zone !== ZONES.SUPPORT) continue;
    if (inst.counters?.preserve) { delete inst.counters.preserve; n++; }
  }
  return n;
}

/** Tri Fecta/Tri Ad ist besiegt: die Counter jedes Spielers, dem keiner mehr bleibt, verschwinden (auch die eines Gegners, der den Hero geliehen hatte). */
function purgeAlleVerwaisten(engine) {
  for (let pi = 0; pi < engine.gs.players.length; pi++) purgePuppetCountersIfOrphaned(engine, pi);
}

/** Ohne Tri Fecta/Tri Ad verschwinden alle Luck/Preserve Counter des Spielers. */
function purgePuppetCountersIfOrphaned(engine, pi, excludeId) {
  if (playerControlsPuppetHero(engine, pi)) return 0;
  const n = (playerControlsPuppetToken(engine, pi, LAKI, excludeId) ? 0 : removeAllLuck(engine, pi))
    + (playerControlsPuppetToken(engine, pi, VINNY, excludeId) ? 0 : removeAllPreserve(engine, pi));
  if (n > 0) {
    engine.log('puppet_counters_purged', { player: engine.gs.players[pi]?.username, removed: n });
    engine.sync();
  }
  return n;
}

/** Waechter 1: Luck Counter → Umleitung (Lucky Puppet Laki). */
const LUCK_GUARD = {
  guardCardName: LAKI,
  isBoardRedirect: true,
  boardRedirectPrompt(attackerName, selected) {
    return `${attackerName} targets ${selected?.cardName || 'a lucky target'}. Remove ALL Luck Counters to redirect it to another target you control?`;
  },
  canBoardRedirect(gs, ownerIdx, inst, selected, validTargets, config, sourceCard, engine) {
    if (!isOpponentSource(sourceCard, ownerIdx)) return false;
    // Kontrolle statt Seite (Styx 28.9.).
    if (!selected || (engine?.zielSeite ? engine.zielSeite(selected) : selected.owner) !== ownerIdx) return false;
    if (!hasLuck(engine, ownerIdx, selected)) return false;
    // ★ Spielgestalter-Entscheidung 17.11.2026: kein Ziel, das derselbe Effekt schon gewählt/getroffen hat (`_bereitsGewaehlt`, vom Umleitungs-Hub markiert; Doppeltreffer nur bei Redirecting Aura).
    return (validTargets || []).some(t => t && engine.zielSeite(t) === ownerIdx && t.id !== selected.id && !t._bereitsGewaehlt && !t.ineligible
      && (t.type === 'hero' || t.type === 'equip'));
  },
  // ★ Spielgestalter-Entscheidung 16.11.2026: die KOSTEN (ALLE Luck Counter entfernen) sind VOR dem Kettenfenster der Auslösung zu bezahlen und bleiben bei Negation bezahlt
  // (Hub `_checkTargetRedirectOnce` ruft `payBoardRedirectCost`, dann das Fenster, dann `onBoardRedirect` mit dem Ergebnis als letztem Argument).
  async payBoardRedirectCost(engine, ownerIdx) {
    await announceRedeem(engine, ownerIdx, LAKI);
    const removed = removeAllLuck(engine, ownerIdx);
    engine.sync();
    return { removed };
  },
  async onBoardRedirect(engine, ownerIdx, inst, selected, validTargets, config, sourceCard, bezahlt) {
    const options = (validTargets || []).filter(t => t && engine.zielSeite(t) === ownerIdx && t.id !== selected.id && !t._bereitsGewaehlt && !t.ineligible
      && (t.type === 'hero' || t.type === 'equip'));   // Kontrolle statt Seite
    if (options.length === 0) return null;   // (Kosten sind dann schon bezahlt — der Hub zahlt vor dem Kettenfenster)
    let pick = null;
    if (options.length === 1) pick = options[0];
    else {
      const r = await engine.promptEffectTarget(ownerIdx, options, {
        title: LAKI, source: LAKI,
        description: 'Choose the target that takes the redirected card or effect.',
        confirmLabel: '↪️ Redirect!', cancellable: false, maxTotal: 1, minRequired: 1,
        _skipRedirectCheck: true, _skipPostTargetReactions: true, ignoreUntargetable: true,
      });
      pick = (r && r.length) ? options.find(t => t.id === r[0]) : options[0];
    }
    if (!pick) return null;
    if (!bezahlt) bezahlt = await LUCK_GUARD.payBoardRedirectCost(engine, ownerIdx);   // Aufruf ohne Hub: wie bisher erst hier zahlen
    const removed = bezahlt.removed;
    engine._broadcastEvent('play_zone_animation', {
      type: 'puppet_luck', owner: ownerIdx, heroIdx: pick.heroIdx, zoneSlot: pick.type === 'hero' ? -1 : pick.slotIdx,
    });
    engine.log('laki_redirect', { player: engine.gs.players[ownerIdx]?.username, from: selected.cardName, to: pick.cardName, countersRemoved: removed });
    engine.sync();
    return { redirectTo: pick };
  },
};

/** Waechter 2: Preserve Counter → Teil-Negation (Preserving Puppet Vinny). */
const PRESERVE_GUARD = {
  guardCardName: VINNY,
  // Zielwahl-Fenster
  isBoardRedirect: true,
  isBoardNegation: true,
  boardRedirectPrompt(attackerName, selected) {
    return `${attackerName} would affect ${selected?.cardName || 'a preserved Creature'}. Remove ALL Preserve Counters to negate its effects on your preserved Creatures?`;
  },
  canBoardRedirect(gs, ownerIdx, inst, selected, validTargets, config, sourceCard, engine) {
    if (!isOpponentSource(sourceCard, ownerIdx)) return false;
    if (!selected || selected.type !== 'equip') return false;
    const ziel = instForTarget(engine, selected);   // meine Creature, auch in der Spalte eines übernommenen Heroes
    return !!ziel?.counters?.preserve && engine.kontrolleurVon(ziel) === ownerIdx;
  },
  // ★ Spielgestalter-Entscheidung 16.11.2026: die KOSTEN (ALLE Preserve Counter entfernen) sind VOR dem Kettenfenster der Auslösung zu bezahlen und bleiben bei Negation bezahlt.
  // Die zu negierenden Ziele (= die behüteten) werden VOR dem Entfernen der Counter bestimmt und mit dem Ergebnis an die Wirkung gereicht. Das gilt für alle drei Wege:
  // Zielwahl-Fenster (`payBoardRedirectCost` → `onBoardRedirect`), Effekte ohne Zielwahl (`payBoardEffectGuardCost` → `onGuardEffect`) und Flächenschaden
  // (`payBoardAoeGuardCost` → `onGuardAoe`).
  async payBoardRedirectCost(engine, ownerIdx, inst, selected, validTargets, config) {
    const picked = Array.isArray(config?._redirectPickedIds) && config._redirectPickedIds.length
      ? config._redirectPickedIds : [selected.id];
    const drop = [];
    for (const id of picked) {
      const t = (validTargets || []).find(x => x && x.id === id);
      if (!t || t.type !== 'equip') continue;
      const ziel = instForTarget(engine, t);
      if (ziel?.counters?.preserve && engine.kontrolleurVon(ziel) === ownerIdx) drop.push(id);
    }
    if (!drop.includes(selected.id)) drop.push(selected.id);
    await announceRedeem(engine, ownerIdx, VINNY);
    const alle = behuetete(engine, ownerIdx);
    const removed = removeAllPreserve(engine, ownerIdx);
    engine.sync();
    return { drop, removed, alle };
  },
  async onBoardRedirect(engine, ownerIdx, inst, selected, validTargets, config, sourceCard, bezahlt) {
    if (!bezahlt) bezahlt = await PRESERVE_GUARD.payBoardRedirectCost(engine, ownerIdx, inst, selected, validTargets, config);   // Aufruf ohne Hub: wie bisher erst hier zahlen
    const { drop, removed } = bezahlt;
    engine.waechterSchutzMerken(sourceCard, bezahlt.alle);
    engine._broadcastEvent('play_zone_animation', {
      type: 'puppet_preserve', owner: selected.owner ?? ownerIdx, heroIdx: selected.heroIdx, zoneSlot: selected.slotIdx,
    });
    engine.log('vinny_negate', { player: engine.gs.players[ownerIdx]?.username, targets: drop.length, countersRemoved: removed });
    engine.sync();
    return { dropTargetIds: drop };
  },
  // Pfade ohne Zielwahl-Fenster (Batch / Zerstoerung / Status)
  boardEffectGuard: true,
  boardEffectGuardPrompt(sourceName, targetInsts, kind) {
    const n = targetInsts.filter(t => t?.counters?.preserve).length;
    const was = kind === 'destroy' ? 'destroy' : (kind === 'status' || kind === 'affect') ? 'affect' : 'damage';
    return `${sourceName} would ${was} ${n} preserved Creature${n === 1 ? '' : 's'}. Remove ALL Preserve Counters to negate its effects on all of your preserved Creatures?`;
  },
  canGuardEffect(gs, ownerIdx, inst, targetInsts, source) {
    if (!isOpponentSource(source, ownerIdx)) return false;
    return targetInsts.some(t => t?.counters?.preserve);
  },
  async payBoardEffectGuardCost(engine, ownerIdx, inst, targetInsts) {
    const dropInstIds = targetInsts.filter(t => t?.counters?.preserve).map(t => t.id);
    await announceRedeem(engine, ownerIdx, VINNY);
    const alle = behuetete(engine, ownerIdx);
    const removed = removeAllPreserve(engine, ownerIdx);
    engine.sync();
    return { dropInstIds, removed, alle };
  },
  async onGuardEffect(engine, ownerIdx, inst, targetInsts, source, kind, bezahlt) {
    if (!bezahlt) bezahlt = await PRESERVE_GUARD.payBoardEffectGuardCost(engine, ownerIdx, inst, targetInsts);   // Aufruf ohne Hub: wie bisher erst hier zahlen
    const { dropInstIds, removed } = bezahlt;
    engine.waechterSchutzMerken(source, bezahlt.alle);
    for (const t of targetInsts) {
      if (!dropInstIds.includes(t.id)) continue;
      engine._broadcastEvent('play_zone_animation', { type: 'puppet_preserve', owner: engine.physicalSide(t), heroIdx: t.heroIdx, zoneSlot: t.zoneSlot });
    }
    engine.log('vinny_negate_effect', { player: engine.gs.players[ownerIdx]?.username, kind, targets: dropInstIds.length, countersRemoved: removed });
    engine.sync();
    return { dropInstIds };
  },
  // AoE
  boardAoeGuard: true,
  boardAoeGuardPrompt(sourceName, entries) {
    const n = entries.filter(e => e.inst?.counters?.preserve).length;
    return `${sourceName} would hit ${n} preserved Creature${n === 1 ? '' : 's'}. Remove ALL Preserve Counters to negate it on them?`;
  },
  canGuardAoe(gs, ownerIdx, inst, entries, sourceCard) {
    if (!isOpponentSource(sourceCard, ownerIdx)) return false;
    return entries.some(e => e.inst?.counters?.preserve);
  },
  async payBoardAoeGuardCost(engine, ownerIdx, inst, entries) {
    const dropInstIds = entries.filter(e => e.inst?.counters?.preserve).map(e => e.inst.id);
    await announceRedeem(engine, ownerIdx, VINNY);
    const alle = behuetete(engine, ownerIdx);
    const removed = removeAllPreserve(engine, ownerIdx);
    engine.sync();
    return { dropInstIds, removed, alle };
  },
  async onGuardAoe(engine, ownerIdx, inst, entries, sourceCard, bezahlt) {
    if (!bezahlt) bezahlt = await PRESERVE_GUARD.payBoardAoeGuardCost(engine, ownerIdx, inst, entries);   // Aufruf ohne Hub: wie bisher erst hier zahlen
    const { dropInstIds, removed } = bezahlt;
    engine.waechterSchutzMerken(sourceCard, bezahlt.alle);
    for (const e of entries) {
      if (!dropInstIds.includes(e.inst?.id)) continue;
      engine._broadcastEvent('play_zone_animation', { type: 'puppet_preserve', owner: engine.physicalSide(e.inst), heroIdx: e.inst.heroIdx, zoneSlot: e.inst.zoneSlot });
    }
    engine.log('vinny_negate_aoe', { player: engine.gs.players[ownerIdx]?.username, targets: dropInstIds.length, countersRemoved: removed });
    engine.sync();
    return { dropInstIds };
  },
};

/** Karte des einloesenden Puppets zeigen (Al 3.9.: Bild streamen). */
async function announceRedeem(engine, ownerIdx, cardName) {
  try { await engine.announceHookActivation(cardName, ownerIdx, { source: `puppet-redeem:${engine.gs.turn}:${Date.now()}` }); }
  catch { /* rein kosmetisch */ }
}

/** Beide Waechter — Export der Helden-Skripte (`boardGuards`). */
const PUPPET_HERO_GUARDS = [LUCK_GUARD, PRESERVE_GUARD];

/** Skript-Vertrag `loadCardEffect(name)` nur nachladen, wenn vorhanden. */
function scriptOf(name) { try { return loadCardEffect(name); } catch { return null; } }

module.exports = {
  TRI_FECTA, TRI_AD, SHISHI, BRAMMI, VINNY, PAVI, SARAS, LAKI,
  FECTA_SET, TO_AD, TO_FECTA, SWAP_ANIM,
  PUPPET_TOKEN_BASE, PUPPET_TOKEN_HOOKS,
  isPuppetToken, isPuppetHero, heroHasPuppetEffect, triAdHoptFree, stampTriAdHopt,
  isPuppetActiveLocked, lockPuppetActives, canUsePuppetActive, isPuppetSwapInProgress, setPuppetSwapLock, puppetGlow,
  puppetTokensInColumn, checkPuppetHeroDefeat, nachWiederbelebung, puppetSupportZonesLocked,
  placePuppetToken, raeumePuppets, swapPuppetTokens,
  collectAllyTargets, isOpponentSource, instForTarget, scriptOf,
  playerControlsPuppetHero, purgePuppetCountersIfOrphaned, purgeAlleVerwaisten, removeAllLuck, removeAllPreserve,
  LUCK_GUARD, PRESERVE_GUARD, PUPPET_HERO_GUARDS, zaehlerWaechter,
};
