// ═══════════════════════════════════════════════════════════════════
//  PIXEL PARTIES — PIXEL ACADEMY (Story-Kampagne, Testfassung)
// ═══════════════════════════════════════════════════════════════════
//  Die Academy ist ein eigener Story-Modus mit Inselkarte, Szenen,
//  begrenzter Sammlung, Deckbau, Läden und Speicherplätzen. Sie liegt
//  fertig gebaut unter public/academy/ und läuft hier in einem iframe.
//  Dieser Bildschirm übernimmt nur, was das Spiel selbst kann:
//    • DUELLE: Die Academy schickt { type:'duel', duelId, opponent,
//      opponentName, avatar, deck }. Der Server spielt eine echte Partie
//      (start_campaign_duel mit academy:true) mit Rowans Deck gegen
//      public/campaign/decks/academy_<figur>.txt. Danach geht
//      { type:'duel_result', duelId, won } zurück an die Academy.
//    • MUSIK: { type:'music', track } läuft über die Musiksteuerung des
//      Spiels ('campaign:<track>' → /music/bgm_<track>.ogg).
//    • SPIELSTAND am Account: { type:'load_request' } → GET /api/academy/state
//      → { type:'account_state', cur, at, slots }; { type:'save', state, at }
//      → PUT /api/academy/state (gebündelt: läuft schon eine Anfrage, wird
//      nur der jeweils neueste Stand nachgeschickt); { type:'slot', n, entry }
//      → PUT /api/academy/slot; { type:'reset' } → DELETE, dann 'reset_done'.
//    • VERLASSEN: { type:'exit' } führt ins Hauptmenü.
//  Der iframe bleibt während des Duells eingehängt (nur verborgen), damit
//  die laufende Szene auf das Ergebnis warten kann.
//  Testtasten im Duell wie im Story-Modus: 1 gewinnt sofort, 0 verliert.
//  Noch nicht öffentlich: Hauptmenü, dreimal die 2.
// ═══════════════════════════════════════════════════════════════════

function AcademyScreen() {
  const { setScreen, notify, setBgmMode } = useContext(AppContext);
  const frameRef = useRef(null);
  const pendingRef = useRef(null);    // { duelId } solange ein Duell angefragt oder im Gange ist
  const outcomeRef = useRef(null);    // true/false aus campaign_duel_result
  const musicRef = useRef(null);      // zuletzt von der Academy gewünschter Track
  const [duelState, setDuelState] = useState(null);
  const [deckEdit, setDeckEdit] = useState(null);   // { deck, collection } solange der Deck-Editor offen ist
  const saveRef = useRef({ busy: false, next: null });   // Autosave am Account: höchstens eine Anfrage gleichzeitig

  const post = useCallback((msg) => {
    const w = frameRef.current && frameRef.current.contentWindow;
    if (w) w.postMessage(Object.assign({ pp: 'academy' }, msg), window.location.origin);
  }, []);

  const finishDuel = useCallback((won, error) => {
    const p = pendingRef.current;
    pendingRef.current = null;
    outcomeRef.current = null;
    setDuelState(null);
    setBgmMode(musicRef.current ? 'campaign:' + musicRef.current : 'menu');
    if (p) post({ type: 'duel_result', duelId: p.duelId, won: !!won, error: error || null });
  }, [post, setBgmMode]);

  // ── Nachrichten aus der Academy ──
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data || e.data.pp !== 'academy-frame') return;
      const m = e.data;
      if (m.type === 'load_request') {
        api('/academy/state')
          .then(d => post({ type: 'account_state', cur: d.cur || null, at: d.at || 0, slots: d.slots || [] }))
          .catch(err => post({ type: 'account_state', error: String(err && err.message || err) }));
      } else if (m.type === 'save') {
        const q = saveRef.current;
        q.next = { state: m.state, at: m.at };
        const pump = () => {
          if (q.busy || !q.next) return;
          const body = q.next; q.next = null; q.busy = true;
          api('/academy/state', { method: 'PUT', body: JSON.stringify(body) })
            .catch(err => console.warn('[academy] Speichern am Account fehlgeschlagen:', err.message))
            .then(() => { q.busy = false; pump(); });
        };
        pump();
      } else if (m.type === 'slot') {
        api('/academy/slot', { method: 'PUT', body: JSON.stringify({ n: m.n, entry: m.entry || null }) })
          .catch(err => notify('Academy save slot: ' + err.message, 'error'));
      } else if (m.type === 'reset') {
        saveRef.current.next = null;
        api('/academy/state', { method: 'DELETE' }).catch(() => {}).then(() => post({ type: 'reset_done' }));
      } else if (m.type === 'exit') {
        if (window.playSFX) window.playSFX('ui_click');
        setBgmMode('menu');
        setScreen('menu');
      } else if (m.type === 'music') {
        musicRef.current = m.track || null;
        if (!pendingRef.current) setBgmMode(m.track ? 'campaign:' + m.track : 'menu');
      } else if (m.type === 'deck_edit') {
        // Deck-Editor des Spiels (wie im Story-Modus), begrenzt auf Rowans Sammlung. Die Academy schickt Heldennamen;
        // die Start-Fähigkeiten stehen in der Kartendatenbank.
        const db = window.CARDS_BY_NAME || {};
        const d = m.deck || {};
        const heroes = [0, 1, 2].map(i => {
          const n = (d.heroes || [])[i] || null; const c = n ? db[n] : null;
          return { hero: n, ability1: (c && c.startingAbility1) || null, ability2: (c && c.startingAbility2) || null };
        });
        if (window.playSFX) window.playSFX('ui_prompt_open');
        setDeckEdit({ deck: { name: d.name || 'Academy deck', heroes, mainDeck: d.mainDeck || [], potionDeck: d.potionDeck || [], sideDeck: [] }, collection: m.collection || {} });
      } else if (m.type === 'duel') {
        if (pendingRef.current) return;
        pendingRef.current = { duelId: m.duelId };
        outcomeRef.current = null;
        socket.emit('start_campaign_duel', {
          duelId: m.duelId,
          opponent: m.opponent,
          opponentName: m.opponentName,
          opponentAvatar: m.avatar || null,
          academy: true,
          deck: m.deck,
        });
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [setScreen, setBgmMode, notify, post]);

  // ── Duell-Anbindung (wie im Story-Modus, siehe app-campaign.jsx) ──
  useEffect(() => {
    const onGameState = (gs) => {
      if (window.ppZustandVeraltet?.(gs)) return;
      if (gs && gs.isCampaign && pendingRef.current) setDuelState(gs);
    };
    const onResult = (r) => { if (pendingRef.current) outcomeRef.current = !!(r && r.won); };
    const onError = (msg) => {
      if (!pendingRef.current) return;
      notify('Duel: ' + msg, 'error');
      finishDuel(false, String(msg || 'unknown'));
    };
    socket.on('game_state', onGameState);
    socket.on('campaign_duel_result', onResult);
    socket.on('cpu_battle_error', onError);
    return () => {
      socket.off('game_state', onGameState);
      socket.off('campaign_duel_result', onResult);
      socket.off('cpu_battle_error', onError);
    };
  }, [notify, finishDuel]);

  // Kampfmusik wie im Story-Modus; nach dem Ergebnis Sieg/Niederlage.
  useEffect(() => {
    if (!duelState) return;
    const r = duelState.result;
    if (r && typeof r.winnerIdx === 'number') { setBgmMode(r.winnerIdx === duelState.myIndex ? 'win' : 'defeat'); return; }
    setBgmMode(duelState.cpuBgm ? 'battle:' + duelState.cpuBgm : 'battle');
  }, [duelState, setBgmMode]);

  // Testtasten im Duell: 1 = Sieg, 0 = Niederlage (serverseitig nur in Kampagnen-Räumen).
  useEffect(() => {
    if (!duelState) return;
    const onKey = (e) => {
      if (e.key !== '1' && e.key !== '0') return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || duelState.result) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      socket.emit('campaign_debug_end', { roomId: duelState.roomId, win: e.key === '1' });
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [duelState]);

  const leaveDuel = useCallback(() => {
    const gs = duelState;
    if (gs && gs.roomId) socket.emit('leave_game', { roomId: gs.roomId });
    let won = outcomeRef.current;
    if (won == null && gs && gs.result) won = gs.result.winnerIdx === gs.myIndex;
    finishDuel(!!won);
  }, [duelState, finishDuel]);

  // Nach dem Duell bekommt die Academy den Fokus zurück (Tastatur: Pfeile, E, Escape).
  useEffect(() => {
    if (duelState) return;
    const t = setTimeout(() => { try { frameRef.current && frameRef.current.focus(); } catch (e) {} }, 50);
    return () => clearTimeout(t);
  }, [duelState]);

  const GameBoard = window.GameBoard;
  // Die Academy füllt das ganze Fenster (eigene Kopfleiste, eigene Pixel-Oberfläche); das Spielfeld steht im Duell
  // an derselben Stelle wie im Story-Modus, der iframe bleibt dahinter verborgen.
  return (
    <>
      <div className="academy-root" style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#000000', display: duelState ? 'none' : 'block' }}>
        <iframe
          ref={frameRef}
          className="academy-frame"
          src="/academy/index.html?game=1"
          title="Pixel Academy"
          style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          onLoad={() => { try { frameRef.current.focus(); } catch (e) {} }}
        />
      </div>
      {deckEdit && window.CampaignDeckEditor && !duelState && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 45 }}>
        <window.CampaignDeckEditor
          state={deckEdit}
          onClose={() => { if (window.playSFX) window.playSFX('ui_click'); setDeckEdit(null); post({ type: 'deck_closed' }); }}
          onSave={(deck) => { if (window.playSFX) window.playSFX('ui_click'); setDeckEdit(null); post({ type: 'deck_saved', deck }); }}
          extra={{ label: 'Collection', onClick: () => { setDeckEdit(null); post({ type: 'deck_closed', then: 'collection' }); } }}
        />
        </div>
      )}
      {duelState && GameBoard && (
        <GameBoard
          gameState={duelState}
          lobby={{ id: duelState.roomId }}
          onLeave={leaveDuel}
          decks={[]}
          sampleDecks={[]}
          selectedDeck={null}
          setSelectedDeck={() => {}}
        />
      )}
    </>
  );
}

window.AcademyScreen = AcademyScreen;
