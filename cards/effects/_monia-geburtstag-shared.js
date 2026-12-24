'use strict';
// ═══════════════════════════════════════════
//  GETEILTER BAUSTEIN: „Cool Birthday Girl Monia" — Schutz einzelner Support-Zone-Karten
//
//  „Up to three times per turn, when a card in one of your Heroes' Support Zones would be affected by your opponent's card or effect, you may send a copy of that card from your
//   deck to the discard pile to make your card unaffected by that card/effect."                                              (Fassung Spielgestalter 20.12.2026)
//
//  Bauart: ein EIGENES Fenster je betroffener KARTE (nicht je Spieler wie das Tor von Defending the Gate). Würde ein AoE mehrere Karten treffen, fragt `fenster` für jede einzeln und
//  verbraucht je Annahme EINE Ladung (3 je MONIA und Zug — Spielgestalter 22.12.2026: „3 pro Monia“; `gs.turn` zählt je Spielerzug, die Ladungen erneuern sich also auch für den gegnerischen Zug). Wer abgelehnt wurde, wird für
//  denselben Effekt nicht erneut gefragt; wer angenommen wurde, ist für den GANZEN Effekt unbetroffen (`geschuetzt`).
//
//  Eingehängt an den Tor-Stellen der Engine (`_triggerGateCheck(…, zielInst)` und `_isGateShielded(…, zielInst)`): Zerstören, Verschieben, Kontrollwechsel, Status, Negieren, Buffs und
//  Schadens-Batches auf Karten in Support Zonen. Wege, die eine Support-Karte ohne diese Engine-Aktionen bewegen (Brett → Hand, Ablegen, Umhängen), fragen über
//  `engine.supportKarteGeschuetzt(inst, name, wirker)`. Das Tor von Defending the Gate hat Vorrang (nimmt der Spieler es an, kostet Monia nichts).
//
//  Zustand: `gs._moniaGeb` { turn, used: { '<Brettseite>:<Held>': n } } (Ladungen je Monia) und `gs._moniaGebEffekt` { geschuetzt: [instId], abgelehnt: [instId] } (je Effekt, abgeräumt wie die Tor-Marken in
//  `_flushSurpriseDrawChecks`). Anzeige: `hero._moniaLadungen` (verbleibende Ladungen am Helden, bei jedem `sync()` nachgezogen; `abgleichen`).
// ═══════════════════════════════════════════

const regie = require('./_schutz-regie');   // Dash und Schild-Blase

const { hatEffekt } = require('./_gained-effects-shared');
const NAME = 'Cool Birthday Girl Monia';
const LADUNGEN = 3;
const AUFTRITT_MS = 300;   // Haltezeit zwischen Karteneinblendung und Dash

function ladungsStand(gs) {
  if (!gs._moniaGeb || gs._moniaGeb.turn !== gs.turn) gs._moniaGeb = { turn: gs.turn, used: {} };
  return gs._moniaGeb;
}
function effektStand(gs) {
  if (!gs._moniaGebEffekt) gs._moniaGebEffekt = { geschuetzt: [], abgelehnt: [] };
  return gs._moniaGebEffekt;
}

/** Verbleibende Ladungen EINER Monia (Brettseite, Held) in diesem Zug. */
function ladungenVon(engine, seite, heroIdx) {
  return Math.max(0, LADUNGEN - (ladungsStand(engine.gs).used[`${seite}:${heroIdx}`] || 0));
}

/** Verbleibende Ladungen aller wirksamen Monias von `pi` in diesem Zug zusammen. */
function ladungen(engine, pi) {
  return moniasFuer(engine, pi).reduce((n, m) => n + ladungenVon(engine, m.seite, m.heroIdx), 0);
}

/** Alle wirksamen Cool Birthday Girl Monias, die `pi` kontrolliert: lebend, Effekt nicht stummgeschaltet. */
function moniasFuer(engine, pi) {
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!hatEffekt(hero, NAME) || !(hero.hp > 0)) continue;   // auch als gewonnener Effekt
    if (engine._isHeroEffectSilenced?.(physOwner, heroIdx)) continue;
    out.push({ seite: physOwner, heroIdx, hero });
  }
  return out;
}

/** Die Monia, die als nächste schützt: die erste wirksame mit freier Ladung, sonst die erste wirksame (oder null). */
function moniaFuer(engine, pi) {
  const alle = moniasFuer(engine, pi);
  return alle.find(m => ladungenVon(engine, m.seite, m.heroIdx) > 0) || alle[0] || null;
}

/** Hat diese Karte in diesem Effekt schon Monias Schutz bekommen? (Sync, für die Stellen, die nur prüfen.) */
function geschuetzt(engine, inst) {
  return !!inst && (engine.gs._moniaGebEffekt?.geschuetzt || []).includes(inst.id);
}

/** Effekt-Stand abräumen (Ende der äußersten Auflösung). */
function abraeumen(gs) { delete gs._moniaGebEffekt; }

/** Könnte `fenster` für diese Karte jetzt fragen? { m, frei } oder null (Voraussetzungen, ohne Nebenwirkung). */
function angebot(engine, inst, quelleOwner) {
  const gs = engine.gs;
  if (!inst || inst.zone !== 'support' || inst.faceDown) return null;
  const pi = inst.controller ?? inst.owner;
  if (!engine._gateQuelleIstGegner(pi, quelleOwner)) return null;     // nur Karten/Effekte des GEGNERS
  if ((gs._moniaGebEffekt?.abgelehnt || []).includes(inst.id)) return null;
  const m = moniaFuer(engine, pi);
  const frei = m ? ladungen(engine, pi) : 0;
  if (frei <= 0) return null;
  if (engine.isTokenCard?.(inst) || !(gs.players[pi]?.mainDeck || []).includes(inst.name)) return null;        // ohne Kopie im Deck keine Zahlung
  if (engine.pileOutAllowed && !engine.pileOutAllowed(pi, 'deck', { source: NAME, sourceOwner: pi })) return null;
  return { m, frei };
}
const kannRetten = (engine, inst) => !geschuetzt(engine, inst) && !!angebot(engine, inst);

/**
 * Das Fenster für EINE Karte. Gibt true zurück, wenn die Karte für diesen Effekt unbetroffen ist (jetzt angenommen oder früher in diesem Effekt).
 * @param quelleOwner  Besitzer der verursachenden Karte (undefined = aus dem laufenden Effekt)
 */
async function fenster(engine, inst, quelleOwner, quellName) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  if (geschuetzt(engine, inst) && engine._gateQuelleIstGegner(inst.controller ?? inst.owner, quelleOwner)) return true;
  const a = angebot(engine, inst, quelleOwner);
  return a ? regie.waehrendFrage(engine, () => fragen(engine, inst, quellName, a)) : false;   // die Bilder des Angriffs warten auf die Antwort
}

async function fragen(engine, inst, quellName, { m, frei }) {
  const gs = engine.gs, eff = effektStand(gs), pi = inst.controller ?? inst.owner, ps = gs.players[pi], name = inst.name;
  const trigger = quellName || gs._pendingPlayLog?.data?.card || gs._pendingPlayLog?.data?.effect || null;
  // Kreaturen, deren eigener Schaden nie negiert werden kann (Gigantisaur Brachion, Test Dummy): Monia fängt alles andere ab, den Schaden nicht — das sagt die Frage dazu (Spielgestalter 23.12.2026).
  const { loadCardEffect } = require('./_loader');
  const schadenBleibt = !engine.isCardPassiveDormant?.(inst) && !!loadCardEffect(name)?.schadenUnnegierbar?.(engine, inst, { inst });
  const hinweis = schadenBleibt ? ` Damage to "${name}" cannot be negated, so it will still take any damage; only all other effects are prevented.` : '';
  const bestaetigt = await engine.promptGeneric(pi, {
    type: 'confirm', title: NAME, showCard: NAME, triggerCardName: trigger || undefined,
    message: `${trigger ? `The opponent's "${trigger}"` : 'An opponent effect'} is about to affect your "${name}". Send a copy of "${name}" from your deck to the discard pile to make it unaffected?${hinweis} (${frei} of ${LADUNGEN * moniasFuer(engine, pi).length} charges left this turn)`,
    confirmLabel: 'Dash!', cancelLabel: 'No', cancellable: true,
    _moniaGeburtstag: { karte: name, ladungen: frei },
  });
  if (!engine._confirmSaidYes(bestaetigt)) { eff.abgelehnt.push(inst.id); return false; }

  // Zahlung: die Kopie vom Deck in die Ablage (kein Abwurf; gemeldet wird sie wie jede Karte, die vom Deck in die Ablage geht: `meldeDeckInAblage`).
  const genommen = await engine.takeFromPile(pi, 'deck', name, { source: NAME, sourceOwner: pi });
  if (!genommen) { eff.abgelehnt.push(inst.id); return false; }
  engine.legeInStapel(pi, 'discard', genommen.name || name, { flug: { von: 'deck' }, quelle: NAME });
  const schluessel = `${m.seite}:${m.heroIdx}`;
  ladungsStand(gs).used[schluessel] = (ladungsStand(gs).used[schluessel] || 0) + 1;
  eff.geschuetzt.push(inst.id);
  engine.log('monia_birthday_protect', { player: ps.username, card: name, by: trigger, chargesLeft: ladungen(engine, pi) });

  // Auftritt: erst die Zahlung (Kartenflug, Ladung −1) und Monias Kartenbild links neben dem Feld (bei JEDER Annahme, jede kostet eine eigene Ladung). Der Dash mit der Schild-Blase läuft danach
  // ZUSAMMEN mit der Animation des Angriffs (`_schutz-regie.js`; die Engine ruft `frei`, wenn alle Fenster dieses Treffers beantwortet sind).
  engine.sync();
  regie.auftreten(engine, m.seite, m.heroIdx);
  await engine.showTriggeredEffect(NAME, { playerIdx: pi, delayMs: AUFTRITT_MS });
  regie.vormerken(engine, { seite: m.seite, heroIdx: m.heroIdx, name: NAME }, inst);
  await engine.meldeDeckInAblage(pi, genommen.name || name, { source: NAME });   // Jean, the Undead Clergy & Co.
  await engine.ablageSelbstLoeschung?.(pi, genommen.name || name, { source: NAME });   // Rebelliokai-Creatures löschen sich („sent from anywhere except …")
  return true;
}

/** Anzeige: `hero._moniaLadungen` an jeder wirksamen Birthday Monia = verbleibende Ladungen (bei jedem `sync()`). */
function abgleichen(engine) {
  const gs = engine.gs;
  if (!gs?.players) return;
  gs.players.forEach((ps, pi) => (ps?.heroes || []).forEach((h, hi) => {
    if (!h) return;
    if (hatEffekt(h, NAME) && h.hp > 0) {
      const n = ladungenVon(engine, pi, hi);   // je Monia eigene Ladungen
      if (h._moniaLadungen !== n) h._moniaLadungen = n;   // engine-direkt-ok: reine Anzeige-Marke
    } else if (h._moniaLadungen != null) delete h._moniaLadungen;   // engine-direkt-ok: reine Anzeige-Marke
  }));
}

module.exports = { NAME, LADUNGEN, ladungen, ladungenVon, moniaFuer, geschuetzt, angebot, kannRetten, fenster, abraeumen, abgleichen };
