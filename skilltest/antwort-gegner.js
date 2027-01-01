'use strict';
// ═══════════════════════════════════════════
//  SKILL TEST — „YOUR OPPONENT" EINER ANTWORT
//
//  Wer im Zug eines anderen antwortet (Hand-Reaction, Surprise, Kettenglied), meint mit „your opponent" den Spieler, auf dessen Karte oder Effekt er antwortet — nicht den nächsten Sitz
//  (Spike Trap, Loot the Leftovers, Front Soldier, Reverse Prism, Punch in the Box …). Solange ein solches Fenster offen ist und die Antwort auflöst, liegt darum `gs._stAntwort` an:
//    { von: Sitz, auf den geantwortet wird, auf: Sitz, den seine Karte trifft, wahl: { [pi]: Sitz } }
//  `opponentOfGs` (cards/effects/_opp.js) liest sie VOR dem Fokus der Karte: für alle anderen ist `von` der Gegner, für `von` selbst der Getroffene. `wahl` = in der Antwort selbst gewählter Gegner
//  (`playerPicker`, Ziel am Tisch). Das Feld endet mit dem Fenster und lässt sich schachteln (Antwort auf eine Antwort).
//  Nur im Skill Test: `install(engine)` umhüllt die Fenster der einen Engine-Instanz, das normale Duell merkt nichts davon.
// ═══════════════════════════════════════════

const sitzGueltig = (gs, s) => Number.isInteger(s) && s >= 0 && s < gs.players.length;

/** `fn` läuft als Antwort auf Spieler `von` (der `auf` getroffen hat). Ohne erkennbaren Sitz: wie bisher. */
async function mitAntwort(engine, von, auf, fn) {
  const gs = engine.gs;
  if (!sitzGueltig(gs, von)) return fn();
  const vorher = gs._stAntwort;
  gs._stAntwort = { von, auf: sitzGueltig(gs, auf) && auf !== von ? auf : null, wahl: {} };
  try { return await fn(); }
  finally { if (vorher === undefined) delete gs._stAntwort; else gs._stAntwort = vorher; }
}

/** In einer laufenden Antwort hat `pi` seinen Gegner selbst bestimmt. */
function wahlMerken(gs, pi, sitz) {
  if (gs?._stAntwort && sitzGueltig(gs, sitz) && sitz !== pi) gs._stAntwort.wahl[pi] = sitz;
}

/** Je Fenster: [Spieler, auf den geantwortet wird, getroffener Spieler] aus den Argumenten. */
function fensterListe(e) {
  const quelle = (q) => e._rxQuellBesitzer(q);
  const held = (h) => { const s = e.gs.players.findIndex(p => (p.heroes || []).includes(h)); return s < 0 ? undefined : e.heroSideOf(s, h); };
  const kreatur = (i) => i?.controller ?? i?.owner;
  return {
    _checkPostTargetHandReactions: (ziele, q) => [quelle(q), e.zielSeite(ziele?.[0] || {})],
    _checkSurpriseWindow: (ziele, q) => [quelle(q), e.zielSeite(ziele?.[0] || {})],
    _activateSurprise: (seite, hi, _name, info) => [info ? quelle(info) : undefined, seite],
    _checkPreDamageHandReactions: (ziel, q) => [quelle(q), held(ziel)],
    _checkOppPreDamageHandReactions: (ziel, q) => [held(ziel), quelle(q)],   // „a target your OPPONENT controls takes damage": gemeint ist der Getroffene (Rocket Sneeze)
    _checkCreaturePreDamageHandReactions: (inst, q) => [quelle(q), kreatur(inst)],
    _checkOppCreaturePreDamageHandReactions: (inst, q) => [kreatur(inst), quelle(q)],
    _checkCreaturePreDefeatHandReactions: (inst, q) => [quelle(q), kreatur(inst)],
    _checkAfterDamageHandReactions: (ziel, q) => [quelle(q), held(ziel)],
    _checkAfterCreatureDamageHandReactions: (inst, q) => [quelle(q), kreatur(inst)],
    _checkCreatureDefeatedHandReactions: (info, q) => [quelle(q), info?.controller ?? info?.owner],
    _checkHeroDefeatedHandReactions: (ziel, q) => [quelle(q), held(ziel)],
    _reaktionGespieltKern: (spieler) => [spieler, null],   // Antworten AUF eine Hand-Reaction (Front Soldier, Cute Camera)
    _promptReactionsForChain: (kette, _folge, _text, _hook, ctx) => {
      const oben = kette?.at(-1);
      if (oben) return [oben.owner, [...kette].reverse().find(l => l.owner !== oben.owner)?.owner];
      const von = ctx?.source ? quelle(ctx.source) : undefined;   // Kette auf ein Ereignis (Loot the Leftovers: ein Hero fällt): der Verursacher, sonst wer am Zug ist
      if (kette) kette._stVon = Number.isInteger(von) ? von : e.gs.activePlayer;
      return [kette?._stVon, ctx?.target ? held(ctx.target) : ctx?.hero ? held(ctx.hero) : undefined];
    },
  };
}

function install(engine) {
  const liste = fensterListe(engine);
  for (const [name, wer] of Object.entries(liste)) {
    const orig = engine[name];
    if (typeof orig !== 'function') throw new Error(`antwort-gegner: Fenster ${name} fehlt`);
    engine[name] = function (...a) {
      let von, auf;
      try { [von, auf] = wer(...a) || []; } catch { von = undefined; }
      if (!Number.isInteger(von) && !this.gs._stAntwort) von = this.gs.activePlayer;   // Quelle unbekannt: wer am Zug ist, nicht der nächste Sitz
      return mitAntwort(this, von, auf, () => orig.apply(this, a));
    };
  }
  // Ein Kettenglied antwortet auf das nächste fremde Glied darunter. Arrows gehören zur eigenen Attack: dort gilt deren Ziel.
  const kette = engine._resolveReactionChainKern;
  engine._resolveReactionChainKern = function (chain, ...rest) {
    chain.forEach((link, i) => {
      if (link.isInitialCard || typeof link.resolve !== 'function' || link._stAntwortAuf) return;
      if (require('../cards/effects/_loader').loadCardEffect(link.cardName)?.isArrow) return;
      const unten = chain.slice(0, i).reverse().find(l => l.owner !== link.owner)?.owner ?? chain._stVon;
      if (!Number.isInteger(unten) || unten === link.owner) return;
      link._stAntwortAuf = true;
      const f = link.resolve;
      link.resolve = (...a) => mitAntwort(engine, unten, link.owner, () => f.apply(link, a));
    });
    return kette.call(this, chain, ...rest);
  };
  // Antworten auf die AKTIVIERUNG einer Surprise (Front Soldier, Boots of Hermes) meinen deren Spieler.
  const hooks = engine.runHooks;
  engine.runHooks = function (name, ctx, ...rest) {
    if (name !== 'onSurpriseActivated' || !ctx) return hooks.call(this, name, ctx, ...rest);
    return mitAntwort(this, ctx.surpriseController ?? ctx.surpriseOwner, null, () => hooks.call(this, name, ctx, ...rest));
  };
}

module.exports = { install, mitAntwort, wahlMerken };
