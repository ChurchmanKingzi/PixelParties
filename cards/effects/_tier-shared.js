// ═══════════════════════════════════════════
//  TIERED SPELLS (PP MBS1) — gemeinsame Regeln
//
//  Neun Spells in drei Reihen (Destruction, Support, Decay), je Stufe 1–3. Jeder gelöste Spell der Stufe 1 oder 2 stärkt
//  „für den Rest des Spiels" ALLE Kopien des nächsten — für BEIDE Spieler (Spielgestalter 30.12.2026, fürs Mirror Match),
//  und die Boni stapeln. Ein negierter Spell gibt keinen Bonus, gilt aber als benutzt.
//
//  Zähler:
//    gs.tierBoni = { flare, inferno, touch, reviv, sickness, plague }  — wie oft der jeweilige Bonus schon gewährt wurde
//                                                                       (Schlüssel = die VERSTÄRKTE Karte). Auch der Client
//                                                                       bekommt sie und druckt die Werte grün auf alle Kopien.
//    ps._tierSpells = { 1: n, 2: n, 3: n, gesamt: n }                  — was DIESER Spieler schon benutzt hat
//                                                                       (`engine.zaehleAlsArt`, auch bei Negierung).
//
//  „This Spell can never be used as an additional Action (except by its own effect)": Skript-Marke `nurEigeneZusatzaktion`
//  (Engine: keine fremde Gewährung, kein Bonus-Platz, kein Helden-/Hand-Vorteil, keine geschenkte Sofortaktion).
// ═══════════════════════════════════════════

const TIER_RE = /^Tier ([123]) - /;

/** Stufe eines Tier-Spells (1–3), sonst 0. */
const tierVon = (name) => { const m = TIER_RE.exec(name || ''); return m ? Number(m[1]) : 0; };

/** `engine.zaehleAlsArt('spell', …)` meldet jeden benutzten Spell hierher. */
function merke(engine, pi, name) {
  const t = tierVon(name);
  const ps = engine.gs.players?.[pi];
  if (!t || !ps) return;
  const z = ps._tierSpells || (ps._tierSpells = { 1: 0, 2: 0, 3: 0, gesamt: 0 });
  z[t] += 1; z.gesamt += 1;
  if (z.zug !== engine.gs.turn) { z.zug = engine.gs.turn; z.imZug = 0; }
  z.imZug += 1;
}

const benutzt = (gs, pi) => gs.players?.[pi]?._tierSpells || { 1: 0, 2: 0, 3: 0, gesamt: 0 };
/** „the first „Tier" Spell you use since the beginning of the game" */
const erstesMalTier = (gs, pi) => !(benutzt(gs, pi).gesamt > 0);
/**
 * Tier 3 ist immer spielbar, aber nur dann eine zusätzliche Action (Spielgestalter 30.12.2026): „If you have already
 * used at least 1 „Tier 1" and 1 „Tier 2" Spell this game and this is the first „Tier" Spell you use this turn".
 */
const zusatzTier3 = (gs, pi) => {
  const z = benutzt(gs, pi);
  return z[1] > 0 && z[2] > 0 && (z.zug !== gs.turn || !z.imZug);
};

const bonus = (gs, schluessel) => gs?.tierBoni?.[schluessel] || 0;

const KARTE = {
  flare: 'Tier 2 - Flare', inferno: 'Tier 3 - Inferno', touch: 'Tier 2 - Healing Touch',
  reviv: 'Tier 3 - Revivification', sickness: 'Tier 2 - Sickness', plague: 'Tier 3 - Plague',
};

/** „For the rest of the game, all … Spells …" — erst NACH einer gelungenen (nicht negierten) Auflösung. */
function gibBonus(engine, pi, schluessel, quelle) {
  const gs = engine.gs;
  if (gs._zweitzielWurf) return;   // Bartas/Grisgar: das zweite Ziel ist kein zweiter Spell — der Bonus zählt je Spell einmal (Spielgestalter 31.12.2026)
  const b = gs.tierBoni || (gs.tierBoni = {});
  b[schluessel] = (b[schluessel] || 0) + 1;
  engine.log('tier_bonus', { player: gs.players[pi]?.username, card: quelle, improves: KARTE[schluessel], times: b[schluessel] });
  engine.sync();
}

/** Wurde der Effekt durch Negierung oder Abbruch beendet? */
const abgebrochen = (engine) => !!(engine.gs._spellCancelled || engine.gs._spellNegatedByEffect);

/** Bild/Ton: `play_tier_fx` → public/app-fx-152.jsx. */
async function zeige(engine, typ, daten = {}, ms = 700) {
  engine._broadcastEvent('play_tier_fx', { type: typ, ...daten });
  await engine._delay(ms);
}

const ortHeld = (owner, heroIdx) => ({ owner, heroIdx, zoneSlot: -1 });
const ortZiel = (t) => ({ owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx });

module.exports = { tierVon, merke, benutzt, erstesMalTier, zusatzTier3, bonus, gibBonus, abgebrochen, zeige, ortHeld, ortZiel, KARTE };
