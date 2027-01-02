// ═══════════════════════════════════════════
//  CARD EFFECT: "The Master's Spy"
//  Creature (Normal, Lv 0, 80 HP, Summoning Magic) — PP DRF
//
//  „At the start of each turn, both players choose a random card from their opponent's hand. Trade those cards. This effect only activates if both players have at least 1 card in their hand."
//
//  ── ABLAUF (`onTurnStart`, jeder Zugbeginn — der eigene und der des Gegners) ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
//  1. Bedingung: BEIDE Spieler haben mindestens 1 Karte auf der Hand (sonst geschieht nichts, keine Anzeige).
//  2. Es WÄHLEN beide Spieler (Spielgestalter 19.12.2026: „es darf tatsächlich gewählt werden, nur ohne die Karten zu sehen"): der Kontrolleur der Kreatur wählt blind eine Karte aus der Gegnerhand
//     (`engine.blindHandWahl`, die Wahl-Oberfläche des Hand-Klauens: die Gegnerhand verdeckt), danach wählt der Gegner blind eine Karte aus der Hand des Kontrolleurs. Keiner sieht die Wahl des anderen.
//     Sind Handkarten SICHTBAR (aufgedeckt: Looming Threat, Luna Kiai, Crystals, Arcane Eyes …), erscheinen sie in der Gegnerhand offen und können gezielt gewählt werden. „Random" im Kartentext
//     heißt nur: ohne Sicht auf die Karten.
//  3. TAUSCH (`engine.actionTradeHandCards`): 0,1 s nach der Wahl des zweiten Spielers werden BEIDE gewählten Karten für beide Spieler markiert (450 ms), dann verlassen beide gleichzeitig ihre Hand
//     (die übrigen Handkarten rücken sofort nach) und fliegen von ihrem Platz zu ihrem neuen Platz am Ende der Zielhand; dazu dunkle Partikel. Die Karten behalten ihren Ursprungsbesitzer (wie beim
//     Klauen: Ablage/Deck gehen dorthin zurück). Ein Tausch ist KEIN Klauen: keine „card taken from opponent"-Hooks (Lilly …).
//     Er gibt aber JEDEM Spieler eine Karte aus der Hand des anderen (Spielgestalter 22.12.2026): Letter of Misinformations und Mary Crestmas lösen nach dem fertigen Tausch aus, auf beiden Seiten.
//  • Sperren: ist EINER der beiden Spieler von der Gegnerhand ausgesperrt (Slow, Spreading Rumor, At the Source of the Light), kann keine Karte zur Hand hinzufügen (Hand-Sperre) oder gilt der
//    Erste-Runden-Schutz oder schützt Boris seine Karten, entfällt der ganze Tausch (nie nur eine Richtung). Reaktionsfenster („Ambush the Scout" auf das Zugreifen der Hand) öffnen je Richtung VOR den Wahlen; negiert eines, entfällt der Tausch.
//  • Mehrere Spione tauschen je Zugbeginn mehrfach. Die Kreatur ruht, solange sie negiert/eingefroren/betäubt ist.
//  • CPU: bei sichtbaren Karten wählt sie die wertvollste, sonst zufällig.
// ═══════════════════════════════════════════

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');

const CARD_NAME = "The Master's Spy";
const NACH_WAHL_MS = 100;     // Pause zwischen der Wahl des zweiten Spielers und dem Tausch (Spielgestalter 19.12.2026)
const HALTE_MS = 450;         // beide gewählten Karten sind für beide Spieler markiert, bevor sie fliegen
const FLUG_MS = 800;          // Flug von der alten zur neuen Handposition (deckt sich mit `play_spy_flight` im Client)
const FX_MS = 2000;           // Länge der dunklen Partikel (deckt sich mit `spy_trade_dark` im Client)

/** Grober Kartenwert für die CPU-Wahl unter sichtbaren Karten. */
function kartenWert(engine, name) {
  const cd = engine._getCardDB()[name] || {};
  let v = engine.originalStufe(cd) * 1.5 + (cd.cost || 0) / 4;
  if (cd.cardType === 'Creature') v += (cd.hp || 0) / 60 + 1;
  else if (cd.cardType === 'Attack' || cd.cardType === 'Spell') v += 1.5;
  return v;
}

/** Sichtbare (aufgedeckte) Karten der Hand von `ownerIdx`: `[{ index, name }]`. */
function sichtbareKarten(engine, ownerIdx) {
  const hand = engine.gs.players[ownerIdx]?.hand || [];
  return [...engine.revealedHandIndices(ownerIdx)].filter(i => hand[i]).map(i => ({ index: i, name: hand[i] }));
}

async function tauschen(engine, pi) {
  const gs = engine.gs;
  const oi = engine.opponentOf(pi);
  const ps = gs.players[pi], os = gs.players[oi];
  if (!ps || !os) return;
  // „only activates if both players have at least 1 card in their hand"
  if ((ps.hand || []).length < 1 || (os.hand || []).length < 1) return;
  // Sperren: ein Tausch geschieht ganz oder gar nicht.
  if (gs.firstTurnProtectedPlayer === pi || gs.firstTurnProtectedPlayer === oi) { engine.log('spy_trade_blocked', { reason: 'first-turn protection' }); return; }
  if (gegnerHandGesperrt(gs, pi) || gegnerHandGesperrt(gs, oi)) { engine.log('spy_trade_blocked', { reason: 'hand interaction lock' }); return; }
  if (engine.handZugangGesperrt(pi) || engine.handZugangGesperrt(oi)) { engine.log('spy_trade_blocked', { reason: 'hand lock' }); return; }
  // Boris: „Your opponent cannot add any cards originally owned by you to their hand" — ein Tausch gäbe dem Gegner eine solche Karte, also fällt er ganz aus (Boris zeigt sich).
  const geblockt = [pi, oi].find(p => engine.borisHidesOpponentSide(p));
  if (geblockt !== undefined) { await engine.borisGreiftEin(geblockt, { art: 'hand', quelle: CARD_NAME }); engine.log('spy_trade_blocked', { reason: 'boris' }); return; }

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

  // Reaktionsfenster (Ambush the Scout …): je Richtung einmal, VOR den Wahlen.
  if (await engine.checkHandInteractionReaction(oi, 'steal', { byPi: pi, count: 1, sourceName: CARD_NAME })) { engine.log('spy_trade_negated', { by: 'reaction' }); return; }
  if (await engine.checkHandInteractionReaction(pi, 'steal', { byPi: oi, count: 1, sourceName: CARD_NAME })) { engine.log('spy_trade_negated', { by: 'reaction' }); return; }

  // Beide wählen blind — der Kontrolleur zuerst, keiner sieht die Wahl des anderen.
  const wahl = async (waehler, besitzer) => engine.blindHandWahl(waehler, {
    title: CARD_NAME,
    description: `${CARD_NAME}: choose a card from ${gs.players[besitzer].username}'s hand. It will be traded for the card they choose from yours.`,
    confirmLabel: '🫳 Trade!',
    count: 1,
    cancellable: false,
    promptExtra: { sichtbar: sichtbareKarten(engine, besitzer) },
  });
  const a = await wahl(pi, oi);   // Karte aus der Hand des Gegners (kommt zu pi)
  const b = await wahl(oi, pi);   // Karte aus der Hand des Kontrolleurs (kommt zu oi)
  if (!a?.indices?.length || !b?.indices?.length) { engine.log('spy_trade_cancelled', {}); return; }

  engine.log('spy_trade', { player: ps.username, opponent: os.username, taken: os.hand[a.indices[0]], given: ps.hand[b.indices[0]], _nurFuer: [pi, oi] });
  // Dunkle Partikel von der zweiten Wahl an (`highlightMs`: bis zum Abflug der Karten); der Tausch selbst: 0,1 s nach der zweiten Wahl, beide Karten für beide Spieler markiert, dann der Flug.
  engine._broadcastEvent('play_spy_trade', { players: [pi, oi], highlightMs: NACH_WAHL_MS + HALTE_MS, duration: FX_MS });
  await engine.actionTradeHandCards(pi, a.indices[0], oi, b.indices[0], { nachWahlMs: NACH_WAHL_MS, halteMs: HALTE_MS, flugMs: FLUG_MS, sourceName: CARD_NAME });
  await engine._delay(300);
  engine.sync();
}

module.exports = {
  activeIn: ['support'],

  /** CPU: unter sichtbaren Karten die wertvollste, sonst zufällig (die Standard-Wahl der blinden Handwahl). */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'blindHandPick' || promptData?.title !== CARD_NAME) return undefined;
    const sichtbar = Array.isArray(promptData.sichtbar) ? promptData.sichtbar : [];
    if (sichtbar.length === 0) return undefined;
    const bester = sichtbar.slice().sort((a, b) => kartenWert(engine, b.name) - kartenWert(engine, a.name))[0];
    return { selectedIndices: [bester.index] };
  },

  hooks: {
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.faceDown) return;
      if (engine.kreaturNegiert(inst) || engine.isCardPassiveDormant?.(inst)) return;
      const gs = engine.gs;
      const pi = inst.controller ?? inst.owner;
      const beide = (sitz) => (gs.players[pi]?.hand || []).length > 0 && (gs.players[sitz]?.hand || []).length > 0;
      if (engine.gegnerMit(pi, beide)) await engine.mitGewaehltemGegner(pi, CARD_NAME, 'Trade a card with which opponent?', beide, () => tauschen(engine, pi));
    },
  },

  _test: { CARD_NAME, kartenWert },
};
