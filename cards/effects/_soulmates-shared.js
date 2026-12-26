'use strict';
// ═══════════════════════════════════════════
//  BAUSTEIN: „Soulmates" (Hook-Up Haunting)
//
//  Zwei Helden — je einer pro Spieler — sind für den Rest des Spiels verbunden: wird einer besiegt, wird der andere sofort ebenfalls besiegt.
//
//  Zustand (spielweit, hängt NICHT an der Creature — sie ist nach dem Auflösen Vanille):
//    gs.soulmates = { a: { owner, heroIdx }, b: { owner, heroIdx }, by: <Spieler, der die Karte beschworen hat> }
//  Ist ein Partner eine Creature, die auch als Hero zählt (White Sacrificial Bull; Entscheidung 234, Spielgestalter 26.12.2026), steht dort `{ instId, name }`: verlässt sie das Brett, ohne
//  besiegt zu werden, endet die Verbindung; wird sie besiegt (auch geopfert), fällt der Partner (`folgeKreatur`, gerufen nach `onCreatureDeath`).
//  Das Feld ist zugleich das „einmal pro Spiel" der Karte, geteilt zwischen beiden Spielern (`eingesetzt`).
//  Die Anzeige liegt als `hero._soulmate = { partnerName, partnerOwner, partnerHeroIdx }` an beiden Helden (Abzeichen „Soulmates"); `abgleichen` zieht sie bei
//  jedem `sync()` nach (Aufstieg/Ersatz des Helden, Wiederbelebung …) und löscht sie, wenn es keine Verbindung (mehr) gibt.
//
//  Todesfolge: `folge` läuft in `_runHeroDefeatSequence` direkt nach `onHeroDefeatFinal` (der Held IST endgültig gefallen; ein Extra Life oder eine Rettung danach
//  ändert daran nichts — der Partner stirbt trotzdem). Der Partner fällt NICHT „unaufhaltsam": Effekte, die den Tod ausdrücklich verhindern, wirken (Smug Coin
//  — kappt bei 1 HP —, Guardian Angel, Vor-Niederlage-Reaktionen), ebenso „kann nicht besiegt werden" (Little Lyta, Succubus); Resistance/Erstrunden-Schutz gelten nicht (die Karte
//  fizzelt in der Erstrunden-Schonung ohnehin). Ein Revive (Extra Life) verhindert nichts. Ein Partner, der schon am Boden liegt (beide fallen im selben Schlag), löst nichts aus.
// ═══════════════════════════════════════════

const CARD_NAME = 'Hook-Up Haunting';
const { bullen, ort } = require('./_held-kreatur-shared');
const DARK_HEARTS_MS = 1100;   // Länge der dunklen Herzen (`dark_hearts`, app-board.jsx: 1500 ms; der Partner fällt, wenn sie am höchsten stehen)

const heldVon = (gs, s) => (s && s.instId == null ? gs.players[s.owner]?.heroes?.[s.heroIdx] || null : null);
const kreaturVon = (engine, s) => (s?.instId != null ? engine.cardInstances.find(c => c.id === s.instId && c.zone === 'support') || null : null);

/** Wurde die Karte in diesem Spiel schon aufgelöst? (einmal pro Spiel, für BEIDE Spieler gemeinsam) */
function eingesetzt(gs) { return !!(gs && gs.soulmates); }

/** Lebende Helden, die `pi` kontrolliert: `{ side, heroIdx, hero }`, dazu seine Creatures, die auch als Hero zählen: `{ side, heroIdx, slotIdx, inst }`. */
function kandidaten(engine, pi) {
  return [
    ...engine.heroesControlledBy(pi)
      .filter(({ hero }) => hero?.name && (hero.hp || 0) > 0)
      .map(({ physOwner, heroIdx, hero }) => ({ side: physOwner, heroIdx, hero })),
    ...bullen(engine, pi).map(t => ({ side: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx, inst: t.cardInstance })),
  ];
}

/** Verbindung stiften (nur einmal). `a`/`b`: `{ side|owner, heroIdx }`. */
function verknuepfe(engine, a, b, by) {
  const gs = engine.gs;
  if (eingesetzt(gs)) return false;
  gs.soulmates = {   // engine-direkt-ok: spielweiter Zustand dieser Karte (kein Stapel, keine Zone)
    a: a.inst ? { instId: a.inst.id, name: a.inst.name } : { owner: a.owner ?? a.side, heroIdx: a.heroIdx },
    b: b.inst ? { instId: b.inst.id, name: b.inst.name } : { owner: b.owner ?? b.side, heroIdx: b.heroIdx },
    by,
  };
  abgleichen(engine);
  return true;
}

/** Der Partner von (owner, heroIdx) — oder null. */
function partnerVon(gs, owner, heroIdx) {
  const p = gs && gs.soulmates;
  if (!p) return null;
  const istA = p.a.owner === owner && p.a.heroIdx === heroIdx;
  const istB = p.b.owner === owner && p.b.heroIdx === heroIdx;
  if (!istA && !istB) return null;
  const z = istA ? p.b : p.a;
  return { owner: z.owner, heroIdx: z.heroIdx, hero: heldVon(gs, z) };
}

/** Anzeige-Marke an beide Helden (bei jedem `sync()`); ohne Verbindung wird sie überall entfernt. */
function abgleichen(engine) {
  const gs = engine.gs;
  const p = gs && gs.soulmates;
  for (const ps of (gs?.players || [])) {
    for (const h of (ps?.heroes || [])) if (h && h._soulmate && !p) delete h._soulmate;   // engine-direkt-ok: reine Anzeige-Marke
  }
  if (!p) return;
  const ha = heldVon(gs, p.a), hb = heldVon(gs, p.b), ka = kreaturVon(engine, p.a), kb = kreaturVon(engine, p.b);
  for (const [h, k, partner, ph] of [[ha, ka, p.b, hb || kb], [hb, kb, p.a, ha || ka]]) {
    if (k) k.counters._soulmate = { partnerName: ph?.name || null };   // engine-direkt-ok: reine Anzeige-Marke
    if (!h?.name) continue;
    if (partner.instId != null) { h._soulmate = { partnerName: ph?.name || partner.name }; continue; }   // engine-direkt-ok: reine Anzeige-Marke
    h._soulmate = { partnerName: ph?.name || null, partnerOwner: partner.owner, partnerHeroIdx: partner.heroIdx };   // engine-direkt-ok: reine Anzeige-Marke
  }
}

/** Der besiegte Held `target` reißt seinen Partner mit in den Tod. Aufruf: `_runHeroDefeatSequence`, nach `onHeroDefeatFinal`. */
async function folge(engine, target, platz = null) {
  const gs = engine.gs;
  if (!gs?.soulmates || !target) return;
  // `platz`: der Held wurde beim Besiegen GELÖSCHT (Soul Absorption, Soul Transmigration Ritual) und steht nicht mehr auf seinem Platz — besiegt ist er trotzdem.
  const owner = platz ? platz.owner : engine._findHeroOwner(target);
  const hi = platz ? platz.heroIdx : (gs.players[owner]?.heroes || []).indexOf(target);
  if (hi < 0) return;
  const zuKreatur = [[gs.soulmates.a, gs.soulmates.b], [gs.soulmates.b, gs.soulmates.a]].find(([h, k]) => h.instId == null && k.instId != null && h.owner === owner && h.heroIdx === hi)?.[1];
  if (zuKreatur) return kreaturFaellt(engine, zuKreatur, target);
  await heldFaellt(engine, partnerVon(gs, owner, hi), target);
}

/** Nach `onCreatureDeath`: die besiegte Creature (Todesdatensatz `tod`) war Soulmate. */
async function folgeKreatur(engine, tod) {
  const p = engine.gs?.soulmates;
  if (!p || tod?.instId == null || tod._soulmateGefolgt) return;
  const partner = p.a.instId === tod.instId ? p.b : p.b.instId === tod.instId ? p.a : null;
  if (!partner) return;
  tod._soulmateGefolgt = true;   // ein nachgeholter Durchlauf desselben Todes reißt niemanden ein zweites Mal mit
  if (partner.instId != null) return kreaturFaellt(engine, partner, tod);
  await heldFaellt(engine, { owner: partner.owner, heroIdx: partner.heroIdx, hero: heldVon(engine.gs, partner) }, tod);
  engine.queuePostChainAction(() => engine.checkAllHeroesDead());   // der Tod einer Creature prüft sonst kein Spielende
}

/** Der Partner ist eine Creature: Kill-Effekt wie „defeat it"; was den Tod ausdrücklich verhindert, wirkt. */
async function kreaturFaellt(engine, partner, target) {
  const gs = engine.gs, inst = kreaturVon(engine, partner);
  if (!inst || engine.kreaturImAbgang(inst) || engine.creatureCurrentHp(inst) <= 0) return;   // fort oder im selben Schlag gefallen
  engine.log('soulmates_defeat', { hero: inst.name, soulmate: target.name });
  if (!engine._fastMode && !engine._inMctsSim) {
    engine._broadcastEvent('play_zone_animation', { type: 'dark_hearts', ...ort(engine, inst) });
    await engine._delay(DARK_HEARTS_MS);
  }
  gs._deferGameOverCheck = (gs._deferGameOverCheck || 0) + 1;
  try {
    await engine.actionDefeat({ name: CARD_NAME }, inst, { destroyOpts: { ignoreGateShield: true } });
  } finally {
    gs._deferGameOverCheck = Math.max(0, (gs._deferGameOverCheck || 1) - 1);
  }
}

/** Der Partner ist ein Hero. */
async function heldFaellt(engine, partner, target) {
  const gs = engine.gs;
  const ph = partner?.hero;
  if (!ph?.name || (ph.hp || 0) <= 0) return;   // liegt schon (beide im selben Schlag) → nichts mehr zu tun
  engine.log('soulmates_defeat', { hero: ph.name, soulmate: target.name });
  // Spielgestalter-Ruling 6.12.2026: ein Effekt, der den Tod AUSDRÜCKLICH verhindert, verhindert auch den Partner-Tod — Smug Coin („drop to 1 instead"), Guardian Angel, die
  // Vor-Niederlage-Reaktionen (Escape …) — alles, was `actionDefeatHero` ohne `unaufhaltsam` ohnehin fragt. Ein Revive (Extra Life) tut das NICHT: er greift erst nach dem Tod.
  // Smug Coin liest nur „Schaden": der Tod gilt dafür als tödlicher Schaden in Höhe der HP, Quelle = Gegenseite des Partners.
  const gegner = engine.opponentOf(partner.owner);
  const hpVorher = ph.hp;
  const schutz = { amount: hpVorher };
  await engine._lethalProtectionPruefen(ph, { name: CARD_NAME, owner: gegner, controller: gegner }, 'soulmates', schutz);
  if (schutz.amount < hpVorher) {
    ph.hp = Math.max(1, hpVorher - schutz.amount);   // engine-direkt-ok: Smug Coin kappt den Tod bei 1 HP
    engine.log('soulmates_defeat_prevented', { hero: ph.name, soulmate: target.name, hp: ph.hp });
    engine.sync();
    return;
  }
  if (!engine._fastMode && !engine._inMctsSim) {
    // Dunkle Herzen steigen um den Partner auf, dann fällt er — Ursache und Wirkung bleiben sichtbar.
    engine._broadcastEvent('play_zone_animation', { type: 'dark_hearts', owner: partner.owner, heroIdx: partner.heroIdx, zoneSlot: -1 });
    await engine._delay(DARK_HEARTS_MS);
  }
  // Spielende-Prüfung erst, wenn beide Tode abgewickelt sind (der äußere Todesablauf prüft danach selbst).
  gs._deferGameOverCheck = (gs._deferGameOverCheck || 0) + 1;
  try {
    // Kein `unaufhaltsam` (s. o.); `respectFirstTurnProtection:false`: die Karte fizzelt in der Erstrunden-Schonung ohnehin, und ein Effekt-Schutz (Resistance …) gilt nicht für eine Bindung.
    await engine.actionDefeatHero({ name: CARD_NAME }, ph, { respectFirstTurnProtection: false, reason: 'Soulmates' });
  } finally {
    gs._deferGameOverCheck = Math.max(0, (gs._deferGameOverCheck || 1) - 1);
  }
}

module.exports = { CARD_NAME, eingesetzt, kandidaten, verknuepfe, partnerVon, abgleichen, folge, folgeKreatur };
