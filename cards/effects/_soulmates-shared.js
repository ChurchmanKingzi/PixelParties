'use strict';
// ═══════════════════════════════════════════
//  BAUSTEIN: „Soulmates" (Hook-Up Haunting)
//
//  Zwei Helden — je einer pro Spieler — sind für den Rest des Spiels verbunden: wird einer besiegt, wird der andere sofort ebenfalls besiegt.
//
//  Zustand (spielweit, hängt NICHT an der Creature — sie ist nach dem Auflösen Vanille):
//    gs.soulmates = { a: { owner, heroIdx }, b: { owner, heroIdx }, by: <Spieler, der die Karte beschworen hat> }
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
const DARK_HEARTS_MS = 1100;   // Länge der dunklen Herzen (`dark_hearts`, app-board.jsx: 1500 ms; der Partner fällt, wenn sie am höchsten stehen)

const heldVon = (gs, s) => (s ? gs.players[s.owner]?.heroes?.[s.heroIdx] || null : null);

/** Wurde die Karte in diesem Spiel schon aufgelöst? (einmal pro Spiel, für BEIDE Spieler gemeinsam) */
function eingesetzt(gs) { return !!(gs && gs.soulmates); }

/** Lebende Helden, die `pi` kontrolliert: `{ side, heroIdx, hero }`. */
function kandidaten(engine, pi) {
  return engine.heroesControlledBy(pi)
    .filter(({ hero }) => hero?.name && (hero.hp || 0) > 0)
    .map(({ physOwner, heroIdx, hero }) => ({ side: physOwner, heroIdx, hero }));
}

/** Verbindung stiften (nur einmal). `a`/`b`: `{ side|owner, heroIdx }`. */
function verknuepfe(engine, a, b, by) {
  const gs = engine.gs;
  if (eingesetzt(gs)) return false;
  gs.soulmates = {   // engine-direkt-ok: spielweiter Zustand dieser Karte (kein Stapel, keine Zone)
    a: { owner: a.owner ?? a.side, heroIdx: a.heroIdx },
    b: { owner: b.owner ?? b.side, heroIdx: b.heroIdx },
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
  const ha = heldVon(gs, p.a), hb = heldVon(gs, p.b);
  for (const [h, eigen, partner, ph] of [[ha, p.a, p.b, hb], [hb, p.b, p.a, ha]]) {
    if (!h?.name) continue;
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
  const partner = partnerVon(gs, owner, hi);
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

module.exports = { CARD_NAME, eingesetzt, kandidaten, verknuepfe, partnerVon, abgleichen, folge };
