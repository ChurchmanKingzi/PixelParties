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

// ── Übergang ins Duell (wie der Wechsel in den Kampfmodus eines RPGs) ──
// Pixelblöcke laufen spiralförmig von außen nach innen zu (30 Bilder/s, harte Kanten, keine Überblendung), dann erscheinen
// „DUEL“, der Name und die Figur des Gegners (ganzzahlig vergrößert); steht das Spielfeld, lösen sich die Blöcke in
// umgekehrter Reihenfolge wieder auf. Blockgröße: ein Vielfaches des Hero-Pixels (siehe CLAUDE.md, Pixelgröße).
function AcademyDuelIntro({ intro, onCovered, onGone }) {
  const cvRef = useRef(null);
  const orderRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [spriteSize, setSpriteSize] = useState(null);
  useEffect(() => {
    if (!intro) return;
    const cv = cvRef.current; if (!cv) return;
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const cell = Math.max(12, Math.round(H / 20 / 4) * 4);
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), cx = cols / 2, cy = rows / 2, rMax = Math.hypot(cx, cy);
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const ang = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
      cells.push({ x, y, k: (1 - Math.hypot(dx, dy) / rMax) * 0.7 + ang * 0.3 });
    }
    cells.sort((a, b) => a.k - b.k);
    orderRef.current = { cells, cell };
    setShown(false);
    if (window.playSFX) window.playSFX('match_start', { volume: 0.9 });
    const FR = 18; let f = 0;
    const t = setInterval(() => {
      f++;
      const n = Math.ceil(cells.length * f / FR);
      g.fillStyle = '#000000';
      for (let i = 0; i < n; i++) g.fillRect(cells[i].x * cell, cells[i].y * cell, cell, cell);
      if (f === FR - 4) { g.fillStyle = '#ffffff'; }
      if (f >= FR) { clearInterval(t); setShown(true); onCovered && onCovered(); }
    }, 33);
    return () => clearInterval(t);
  }, [intro && intro.key]);
  // Auflösen, sobald das Spielfeld steht
  useEffect(() => {
    if (!intro || intro.phase !== 'out' || !orderRef.current) return;
    const cv = cvRef.current; if (!cv) return;
    const g = cv.getContext('2d'); const { cells, cell } = orderRef.current;
    setShown(false);
    const FR = 14; let f = 0;
    const t = setInterval(() => {
      f++;
      const keep = Math.floor(cells.length * (1 - f / FR));
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#000000';
      for (let i = 0; i < keep; i++) g.fillRect(cells[i].x * cell, cells[i].y * cell, cell, cell);
      if (f >= FR) { clearInterval(t); onGone && onGone(); }
    }, 33);
    return () => clearInterval(t);
  }, [intro && intro.phase]);
  useEffect(() => {
    if (!intro || !intro.sprite) { setSpriteSize(null); return; }
    const im = new Image(); im.onload = () => setSpriteSize({ w: im.width, h: im.height }); im.src = intro.sprite;
  }, [intro && intro.sprite]);
  if (!intro) return null;
  const k = spriteSize ? Math.max(2, Math.floor(Math.min(window.innerHeight * 0.3, 260) / spriteSize.h)) : 0;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 20000, pointerEvents: 'all' }}>
      <canvas ref={cvRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
      {shown && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          {spriteSize && <img src={intro.sprite} alt="" draggable={false} style={{ width: spriteSize.w * k, height: spriteSize.h * k, imageRendering: 'pixelated' }} />}
          <div style={{ fontFamily: "'Pixel Intv', monospace", color: '#fad54a', fontSize: 44, letterSpacing: 6 }}>DUEL</div>
          <div style={{ fontFamily: "'Pixel Intv', monospace", color: '#ffffff', fontSize: 18 }}>{intro.name}</div>
        </div>
      )}
    </div>
  );
}

function AcademyScreen() {
  const { setScreen, notify, setBgmMode } = useContext(AppContext);
  const frameRef = useRef(null);
  const pendingRef = useRef(null);    // { duelId } solange ein Duell angefragt oder im Gange ist
  const outcomeRef = useRef(null);    // true/false aus campaign_duel_result
  const musicRef = useRef(null);      // zuletzt von der Academy gewünschter Track
  const [duelState, setDuelState] = useState(null);
  const [intro, setIntro] = useState(null);         // Übergang ins Duell: { key, name, sprite, phase: 'in' | 'hold' | 'out' }
  const pendingStartRef = useRef(null);             // Duell-Anfrage, die nach dem Zulaufen der Blöcke abgeschickt wird
  const [booster, setBooster] = useState(null);     // { packs, boosters } während ein Kampagnen-Booster geöffnet wird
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
      } else if (m.type === 'sfx') {
        if (window.playSFX && typeof m.name === 'string' && /^[a-z0-9_]+$/.test(m.name)) window.playSFX(m.name, { volume: Math.max(0, Math.min(1, Number(m.vol) || 0.45)) });
      } else if (m.type === 'booster') {
        // Gleiche Öffnung wie im Shop; das Bild des Packs ist das erste Pack aus boosters.json.
        const cards = Array.isArray(m.cards) ? m.cards.filter(c => c && typeof c.name === 'string').slice(0, 12) : [];
        const show = (bl) => {
          const pk = (bl && bl.packs && bl.packs[0]) || null, v = pk && (pk.variants || [])[0];
          setBooster({ boosters: bl || { packs: [] }, packs: [{ id: 'academy-' + Date.now(), packId: pk ? pk.id : 'academy', variantId: v ? v.id : null, cards, sold: -1, source: 'academy' }] });
        };
        if (window.ppBoosterApi) window.ppBoosterApi.list().then(r => show(r.ok ? r.data : null)).catch(() => show(null)); else show(null);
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
        setIntro({ key: Date.now(), name: m.opponentName || 'Opponent', sprite: m.avatar || null, phase: 'in' });
        pendingStartRef.current = () => socket.emit('start_campaign_duel', {
          duelId: m.duelId,
          opponent: m.opponent,
          opponentName: m.opponentName,
          opponentAvatar: m.avatar || null,
          academy: true,
          deck: m.deck,
          playerName: m.playerName || null,
          playerAvatar: m.playerAvatar || null,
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
      if (gs && gs.isCampaign && pendingRef.current) { setDuelState(gs); setIntro(it => (it && it.phase === 'hold' ? { ...it, phase: 'out' } : it)); }
    };
    const onResult = (r) => { if (pendingRef.current) outcomeRef.current = !!(r && r.won); };
    const onError = (msg) => {
      if (!pendingRef.current) return;
      notify('Duel: ' + msg, 'error');
      setIntro(null);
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
      <AcademyDuelIntro
        intro={intro}
        onCovered={() => {
          // Kurz „DUEL“ und den Gegner zeigen, dann die Partie anfordern; die Blöcke bleiben, bis das Spielfeld steht.
          setTimeout(() => { setIntro(it => (it ? { ...it, phase: 'hold' } : it)); const go = pendingStartRef.current; pendingStartRef.current = null; if (go) go(); }, 900);
        }}
        onGone={() => setIntro(null)}
      />
      {booster && window.BoosterOpening && !duelState && (
        <window.BoosterOpening key={booster.packs[0].id} packs={booster.packs} boosters={booster.boosters} sc={0}
          onClaimed={() => {}} local={{ onAdd: () => { setBooster(null); post({ type: 'booster_done' }); } }} />
      )}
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
