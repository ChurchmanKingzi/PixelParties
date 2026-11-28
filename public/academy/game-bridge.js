// Brücke zum eigentlichen Spiel (nur in der Spielfassung unter public/academy/, eingebettet als iframe im Bildschirm „academy“
// von public/app-academy.jsx). Läuft NACH _tail.html und cards-ui.js und benutzt deren Namen (S, io, W, MUSIC, DATA, say,
// sfx, met, aliasName, esc, $, startMusic, curMusic, musicEl).
//   Duelle:  io.duel schickt Rowans aktuelles Deck an das Spiel; der Server spielt eine echte Partie gegen
//            public/campaign/decks/academy_<figur>.txt und meldet Sieg oder Niederlage zurück.
//   Musik:   läuft über die Musiksteuerung des Spiels (gleiche Lautstärke wie überall), nicht über ein eigenes Audio-Element.
//   Deckbau: „Cards“ öffnet den Deck-Editor des Spiels (Kartenbilder, Filter, Vorschau) mit Rowans Sammlung als Grenze;
//            „Collection“ darin führt zur Sammlungsansicht der Academy (Seltenheiten, Booster, Verkauf).
//   Verlassen: Knopf „Leave“ in der Kopfleiste führt zurück ins Hauptmenü des Spiels.
(function () {
  'use strict';
  if (window.parent === window) return;   // einzeln geöffnet (Test): alles bleibt wie im Artefakt
  const ORIGIN = location.origin;
  const send = (m) => { try { window.parent.postMessage(Object.assign({ pp: 'academy-frame' }, m), ORIGIN); } catch (e) {} };
  document.documentElement.classList.add('in-game');

  // ── Musik ──
  const trackOf = (key) => { const f = MUSIC[key]; const m = f && /bgm_([a-z0-9_-]+)\.ogg$/i.exec(f); return m ? m[1] : null; };
  startMusic = function (key) {   // eslint-disable-line no-global-assign
    try { if (musicEl) { musicEl.pause(); musicEl = null; } } catch (e) {}
    send({ type: 'music', track: trackOf(key) });
  };
  const resendMusic = () => send({ type: 'music', track: trackOf(curMusic) });

  // ── Nachrichten vom Spiel ──
  let waiter = null, deckWaiter = null;
  window.addEventListener('message', (e) => {
    if (e.origin !== ORIGIN || !e.data || e.data.pp !== 'academy') return;
    const m = e.data;
    if (m.type === 'duel_result' && waiter) { const w = waiter; waiter = null; w(m); }
    else if (m.type === 'deck_saved' || m.type === 'deck_closed') {
      if (m.type === 'deck_saved' && m.deck) {
        const count = (list) => { const o = {}; for (const n of list || []) o[n] = (o[n] || 0) + 1; return o; };
        mutate(st => { st.deck = { name: (st.deck && st.deck.name) || m.deck.name || 'Rowan', heroes: (m.deck.heroes || []).map(h => h && h.hero).filter(Boolean), main: count(m.deck.mainDeck), potions: count(m.deck.potionDeck) }; });
        try { toast('up', 'Deck saved', ''); } catch (er) {}
      }
      const w = deckWaiter; deckWaiter = null;
      if (m.then === 'collection' && window.PPCards) window.PPCards.open('coll');
      if (w) w();
    }
  });

  // ── Deckbau im Editor des Spiels ──
  async function gameEditor() {
    if (!S) return;
    if (window.PPCards) { try { await window.PPCards.load(); window.PPCards.ensure(); } catch (e) {} }
    const d = S.deck || { heroes: [], main: {}, potions: {} };
    const list = (o) => { const out = []; for (const [n, k] of Object.entries(o || {})) for (let i = 0; i < k; i++) out.push(n); return out; };
    const collection = {};
    for (const [n, byR] of Object.entries(S.owned || {})) collection[n] = Object.values(byR).reduce((a, k) => a + k, 0);
    try { unlockAudio(); } catch (e) {}
    await new Promise(res => { deckWaiter = res; send({ type: 'deck_edit', deck: { name: d.name, heroes: d.heroes || [], mainDeck: list(d.main), potionDeck: list(d.potions) }, collection }); });
  }
  const deckBtn = $('bDeck'); if (deckBtn) deckBtn.onclick = () => { gameEditor(); };
  window.deckPanel = (coll) => { if (coll && window.PPCards) window.PPCards.open('coll'); else gameEditor(); };
  // Der Reiter „Deck“ in der Sammlungsansicht der Academy führt ebenfalls in den Editor des Spiels.
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest('.ppc-tabs button[data-t="deck"]');
    if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const o = $('overlay'); if (o) { o.hidden = true; o.innerHTML = ''; }
    gameEditor();
  }, true);
  const deckForServer = () => {
    const d = S.deck || {};
    return { name: d.name || 'Rowan', heroes: (d.heroes || []).slice(0, 3), main: Object.assign({}, d.main || {}), potions: Object.assign({}, d.potions || {}) };
  };
  const shownName = (id, step) => met(id) ? ((S.names && S.names[id]) || step.opponentName || id) : (aliasName(id) || step.opponentName || 'Opponent');
  const avatarOf = (id) => (DATA.px || []).indexOf(id) >= 0 ? '/academy/assets/sprites/' + id + '.png' : '/academy/assets/portraits/' + id + '.png';

  io.duel = async (step) => {
    const id = step.opponent || step.duel;
    if (window.PPCards) { try { await window.PPCards.load(); window.PPCards.ensure(); } catch (e) {} }
    let probs = window.PPCards ? window.PPCards.problems() : [];
    if (probs.length) {
      await say({ text: 'Your deck is not legal yet: ' + probs.slice(0, 2).join(' ') + ' Fix it before the duel.' });
      await gameEditor();
      probs = window.PPCards.problems();
      if (probs.length) { await say({ text: 'You forfeit the duel.' }); return false; }
    }
    $('spk').hidden = false; $('spk').textContent = 'DUEL'; $('txt').className = '';
    $('txt').innerHTML = 'Duel vs. <strong>' + esc(shownName(id, step)) + '</strong>…';
    $('choices').innerHTML = ''; $('more').hidden = true;
    const result = await new Promise(res => {
      waiter = res;
      send({ type: 'duel', duelId: step.duel, opponent: id, opponentName: shownName(id, step), avatar: avatarOf(id), deck: deckForServer() });
    });
    resendMusic();
    if (result.error) await say({ text: 'The duel could not start: ' + result.error });
    return !!result.won;
  };

  // ── Verlassen ──
  const leave = document.createElement('button');
  leave.className = 'sm'; leave.id = 'bLeave'; leave.textContent = 'Leave'; leave.title = 'Back to the main menu of Pixel Parties';
  leave.onclick = () => { try { sfx('ui_click', .4); } catch (e) {} send({ type: 'exit' }); };
  const top = $('top'); if (top) top.appendChild(leave);
  send({ type: 'ready' });
})();
