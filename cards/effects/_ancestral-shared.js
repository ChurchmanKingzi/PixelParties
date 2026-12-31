// ═══════════════════════════════════════════
//  ANCESTRAL (PP MBS1) — gemeinsame Regeln
//
//  • „the first/second/third card you play from your hand during your turn": `engine.notePlayedFromHand` zählt je Zug
//    (`ps._ausHandZug`) — JEDE aus der Hand gespielte Karte (auch Abilities, gesetzte Surprises, Reactions, negierte),
//    Abwerfen nicht. Gefragt wird VOR dem Buchen der gerade gespielten Karte, darum `n - 1`.
//  • „Spells of different levels you activated this turn": `engine.zaehleAlsArt` führt `ps._spellStufen` (gedruckte
//    Stufe, auch Stufe 0, auch negierte).
//  • „except via the effect of „Ancestral" cards": Such-Wege von Ancestral-Karten geben ihren Namen als `source` mit.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

/** Wie viele Karten `pi` in diesem Zug schon aus der Hand gespielt hat. */
const gespieltDiesenZug = (gs, pi) => {
  const z = gs.players?.[pi]?._ausHandZug;
  return z && z.turn === gs.turn ? z.n : 0;
};
/** Wäre die JETZT gespielte Karte die n-te dieses (eigenen) Zuges? */
const istNteKarte = (gs, pi, n) => gs.activePlayer === pi && gespieltDiesenZug(gs, pi) === n - 1;

/** Verschiedene Stufen der in diesem Zug aktivierten Spells. */
const spellStufen = (gs, pi) => {
  const z = gs.players?.[pi]?._spellStufen;
  return z && z.turn === gs.turn ? new Set(z.liste).size : 0;
};

/** Ist `t` ein Held, den `pi` kontrolliert? */
function istHeldVon(engine, t, pi) {
  return t?.type === 'hero' && engine.heroSideOf(t.owner, engine.gs.players[t.owner]?.heroes?.[t.heroIdx]) === pi;
}

/** „draw 1 card" nach einer gelungenen Zielwahl (Zieh-Sperren regelt die Engine). */
async function zieheEine(engine, pi, quelle) {
  if (engine.gs.players[pi]?.mainDeck?.length >= 0) await engine.actionDrawCards(pi, 1, { source: quelle });
}

/** Bild/Ton: `play_ancestral_fx` → public/app-fx-154.jsx. */
async function zeige(engine, typ, daten = {}, ms = 700) {
  engine._broadcastEvent('play_ancestral_fx', { type: typ, ...daten });
  await engine._delay(ms);
}
const ortHeld = (owner, heroIdx) => ({ owner, heroIdx, zoneSlot: -1 });
const ortZiel = (t) => ({ owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx });

/** Wurde der Effekt durch Negierung oder Abbruch beendet? */
const abgebrochen = (engine) => !!(engine.gs._spellCancelled || engine.gs._spellNegatedByEffect);

/**
 * Eine Ability aus dem Deck von `pi` als ZUSÄTZLICHES Anlegen an den Helden `feld`/`heroIdx` (Weg wie Peter Röll).
 * false = nicht angelegt (Sperre, Resistance, Zone belegt).
 */
async function abilityAusDeckAnlegen(engine, pi, name, feld, heroIdx, quelle, wunsch = {}) {   // wunsch = { zone, support } aus `abilityAttachTarget`
  const ps = engine.gs.players[pi];
  const seite = feld !== pi ? { heroOwner: feld } : {};
  if (!ps?.mainDeck?.includes(name) || !engine.canAttachAbilityToHero(pi, name, heroIdx, { ...seite, byEffect: true })) return false;
  if (await engine.abilityAnlegenDurchResistanceBlockiert(pi, feld, heroIdx, quelle, { heldGewaehlt: true })) return false;
  const platz = wunsch.support >= 0 ? { wunschSupport: wunsch.support, wunschArt: 'support' } : wunsch.zone >= 0 ? { wunschZone: wunsch.zone, wunschArt: 'ability' } : {};
  const vorab = await engine.abilityOrtWaehlen(pi, feld, heroIdx, name, platz);
  await engine.abilityFlugVonStapel(pi, 'deck', name, feld, heroIdx, vorab);
  if (!await engine.takeFromPile(ps, 'deck', name, { source: quelle })) return false;
  const ort = engine.abilityZielOrt(feld, heroIdx, name, engine.abilityOrtWunsch(vorab));
  if (!ort) { engine.legeInStapel(ps, 'deck', name, { mischen: true }); return false; }
  const inst = engine.abilityOrtBelegen(feld, heroIdx, name, ort);
  if (feld !== pi) inst.originalOwner = pi;
  engine._broadcastEvent('deck_search_add', { cardName: name, playerIdx: pi });
  await engine.abilityOrtHooks(inst, ort, { _skipReactionCheck: true });
  engine.shuffleDeck(pi, 'main');
  engine.sync();
  return true;
}

const istAbility = (engine, name) => { const cd = engine._getCardDB()[name]; return !!cd && hasCardType(cd, 'Ability'); };

module.exports = { gespieltDiesenZug, istNteKarte, spellStufen, istHeldVon, zieheEine, zeige, ortHeld, ortZiel, abgebrochen, abilityAusDeckAnlegen, istAbility };
