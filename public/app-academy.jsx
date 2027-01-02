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
//      { type:'duel_result', duelId, won, turns, goal, goalMet } zurück an die Academy (turns: Rowans begonnene
//      Züge; goal/goalMet nur mit Ziel { winBy } / { survive }, Town Rally — „survive“ geschafft ist goalMet, nicht won).
//    • MUSIK: { type:'music', track } läuft über die Musiksteuerung des
//      Spiels ('campaign:<track>' → /music/bgm_<track>.ogg).
//    • TON: Der ♪-Knopf der Academy IST die Stummschaltung des Spiels (pp_muted/pp_volume wie der Lautstärkeregler):
//      { type:'sound_request' } → { type:'sound_state', on }; { type:'sound', on } schaltet um und antwortet ebenso.
//    • SPIELSTAND am Account: { type:'load_request' } → GET /api/academy/state
//      → { type:'account_state', cur, at, slots }; { type:'save', state, at }
//      → PUT /api/academy/state (gebündelt: läuft schon eine Anfrage, wird
//      nur der jeweils neueste Stand nachgeschickt); { type:'slot', n, entry }
//      → PUT /api/academy/slot; { type:'reset' } → DELETE, dann 'reset_done'.
//    • VERLASSEN: { type:'exit' } führt ins Hauptmenü.
//    • DECKS: { type:'deck_edit', decks, activeId, owned, rarPref } öffnet den Deck-Builder des Spiels im Kampagnen-Modus (nur
//      Rowans Sammlung, nur Kampagnen-Decks); jede Speicherung → { type:'deck_saved', keep:true, decks, activeId, deck }, jede
//      Rarity-Wahl in der Galerie → { type:'rar_pref', prefs } (Spielstand der Academy, getrennt vom Konto), Schließen →
//      { type:'deck_closed' }. Ohne decks/owned (ältere Academy): der schlichte CampaignDeckEditor.
//    • BOOSTER: { type:'booster', packId, cards, packName? } zeigt die Öffnung des Shops mit genau diesem Pack → { type:'booster_done' }.
//    • SKILL TEST (Kartenclub, academy/src/96-church.js): { type:'skilltest', stId, seats:[{id,name}…], playerName, playerAvatar,
//      sleeve } startet über start_campaign_skilltest eine echte Partie im Modus „Skill Test“: Rowan + CPU-Sitze mit den Namen
//      der Kinder, ohne Lobby, ohne Wertung (keine SC/Elo, server.js). Hier laufen Vorbereitung (SkillTestPrepScreen) und Brett
//      (GameBoard); danach geht { type:'skilltest_result', stId, placement, winner, places, rounds } zurück (Rowans Platz 1…n,
//      winner/places mit den ids der Sitze), bei Abbruch placement:null.
//    • DRAFT (Town Rally, academy/src/97a-rally-shop.js): { type:'draft_view', mode:'pick'|'build', draft|build, talk, note, problems }
//      zeigt die Draft-Screens des Spiels (CubeDraftScreen / CubeDraftBuildScreen aus app-main.jsx) ohne Server; die Academy
//      rechnet Packs, Mitspieler und Deckvorschlag selbst und schickt nach jedem Schritt eine neue Ansicht. Zurück gehen
//      { type:'draft_pick', name }, { type:'draft_ready', deck } (Form des Cube-Deckbaus) und { type:'draft_closed' } (LEAVE);
//      { type:'draft_end' } schließt den Screen. Musik: der Draft-Track, solange er offen ist.

//    • VERLORENER RAUM: Nach jeder Wiederverbindung fragt dieser Bildschirm, ob es den Raum des laufenden Duells, Puzzles oder Skill Tests
//      noch gibt (academy_room_check). Ist er weg (über 3 Minuten ohne Verbindung, Neustart des Servers), geht das Ergebnis mit
//      error und lost:true zurück: die Szene wertet nichts und bietet an, noch einmal zu spielen (game-bridge.js).
//  Der iframe bleibt während des Duells eingehängt (nur verborgen), damit
//  die laufende Szene auf das Ergebnis warten kann.
//  Testtasten im Duell wie im Story-Modus: 1 gewinnt sofort, 0 verliert.
//  Noch nicht öffentlich: Hauptmenü, dreimal die 2.
// ═══════════════════════════════════════════════════════════════════

// ── Übergang ins Duell (wie der Wechsel in den Kampfmodus eines RPGs) ──
// Eine Dither-Welle läuft von außen nach innen: jede Zelle füllt sich in 16 Stufen eines 4×4-Bayer-Rasters (harte Pixel, keine
// Alpha-Überblendung), 30 Bilder/s, ~1,1 s. Dann senkt sich die Figur des Gegners in ganzen Pixeln ein, „DUEL“ erscheint Buchstabe
// für Buchstabe, dann der Name. Steht das Spielfeld, zieht sich die Karte stufenweise zurück und die Welle läuft rückwärts (~1 s).
// Rasterzelle S: Hero-Pixel-Näherung (CLAUDE.md, Pixelgröße), eine Zelle = 8 × S.
const PP_ACAD_BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function ppDitherTiles(S, cell) {
  const out = [];
  for (let lv = 0; lv <= 16; lv++) {
    const c = document.createElement('canvas'); c.width = cell; c.height = cell;
    const g = c.getContext('2d'); g.fillStyle = '#000000';
    for (let y = 0; y < cell / S; y++) for (let x = 0; x < cell / S; x++) if (PP_ACAD_BAYER4[(y % 4) * 4 + (x % 4)] < lv) g.fillRect(x * S, y * S, S, S);
    out.push(c);
  }
  return out;
}
function AcademyDuelIntro({ intro, onCovered, onGone }) {
  const cvRef = useRef(null);
  const orderRef = useRef(null);
  const [card, setCard] = useState(0);          // 0 = keine Karte, 1…12 = Aufbau der Karte in Bildschritten
  const [spriteSize, setSpriteSize] = useState(null);
  // Zellen zeichnen: Stufe je Zelle aus ihrer Startzeit (Reihenfolge der Welle) und der Rampe
  const paint = (g, o, t, dir) => {
    const { cells, cell, tiles, spread, ramp } = o;
    for (const c of cells) {
      const kk = dir < 0 ? 1 - c.k : c.k;                // abdecken: außen zuerst; auflösen: von der Mitte aus
      let lv = Math.round(16 * Math.min(1, Math.max(0, (t - kk * spread) / ramp)));
      if (dir < 0) lv = 16 - lv;
      if (lv === c.lv) continue;
      c.lv = lv;
      g.clearRect(c.x * cell, c.y * cell, cell, cell);
      if (lv > 0) g.drawImage(tiles[lv], c.x * cell, c.y * cell);
    }
  };
  useEffect(() => {
    if (!intro) return;
    const cv = cvRef.current; if (!cv) return;
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const S = Math.max(2, Math.round(H / 270)), cell = 8 * S;
    const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), cx = cols / 2, cy = rows / 2, rMax = Math.hypot(cx, cy);
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const ang = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
      cells.push({ x, y, k: Math.min(1, Math.max(0, (Math.hypot(dx, dy) / rMax) * 0.75 + ang * 0.25)), lv: 0 });
    }
    for (const c of cells) c.k = 1 - c.k;                // außen zuerst
    const o = { cells, cell, tiles: ppDitherTiles(S, cell), spread: 0.72, ramp: 0.28 };
    orderRef.current = o;
    setCard(0);
    if (window.playSFX) window.playSFX('match_start', { volume: 0.9 });
    const FR = 34; let f = 0;
    const t = setInterval(() => {
      f++; paint(g, o, f / FR, 1);
      if (f >= FR) {
        clearInterval(t);
        g.fillStyle = '#000000'; g.fillRect(0, 0, W, H);
        let a = 0; const ta = setInterval(() => { a++; setCard(a); if (a >= 12) { clearInterval(ta); onCovered && onCovered(); } }, 33);
        o.cardTimer = ta;
      }
    }, 33);
    return () => { clearInterval(t); if (o.cardTimer) clearInterval(o.cardTimer); };
  }, [intro && intro.key]);
  // Auflösen, sobald das Spielfeld steht: erst die Karte zurück, dann die Welle rückwärts
  useEffect(() => {
    if (!intro || intro.phase !== 'out' || !orderRef.current) return;
    const cv = cvRef.current; if (!cv) return;
    const g = cv.getContext('2d'); const o = orderRef.current;
    for (const c of o.cells) c.lv = 16;
    let a = 12, f = 0; const FR = 30;
    const t = setInterval(() => {
      if (a > 0) { a = Math.max(0, a - 2); setCard(a); return; }
      f++; paint(g, o, f / FR, -1);
      if (f >= FR) { clearInterval(t); g.clearRect(0, 0, cv.width, cv.height); onGone && onGone(); }
    }, 33);
    return () => clearInterval(t);
  }, [intro && intro.phase]);
  useEffect(() => {
    if (!intro || !intro.sprite) { setSpriteSize(null); return; }
    const im = new Image(); im.onload = () => setSpriteSize({ w: im.width, h: im.height }); im.src = intro.sprite;
  }, [intro && intro.sprite]);
  if (!intro) return null;
  const k = spriteSize ? Math.max(2, Math.floor(Math.min(window.innerHeight * 0.3, 260) / spriteSize.h)) : 0;
  const drop = Math.max(0, 6 - card) * 2 * k;               // Figur sinkt in ganzen Sprite-Pixeln ein (6 Schritte)
  const W = intro.word || 'DUEL';                            // Skill Test: „ROUND“ (Kartenclub)
  const word = W.slice(0, Math.max(0, Math.min(W.length, card - 5)));
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 20000, pointerEvents: 'all' }}>
      <canvas ref={cvRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
      {card > 0 && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, overflow: 'hidden' }}>
          {spriteSize && <img src={intro.sprite} alt="" draggable={false} style={{ width: spriteSize.w * k, height: spriteSize.h * k, imageRendering: 'pixelated', transform: 'translateY(' + (-drop) + 'px)', visibility: card >= 1 ? 'visible' : 'hidden' }} />}
          <div style={{ fontFamily: "'Pixel Intv', monospace", color: '#fad54a', fontSize: 44, letterSpacing: 6, minHeight: 52, whiteSpace: 'pre' }}>{word.padEnd(W.length, ' ')}</div>
          <div style={{ fontFamily: "'Pixel Intv', monospace", color: '#ffffff', fontSize: 18, minHeight: 22, visibility: card >= 10 ? 'visible' : 'hidden' }}>{intro.name}</div>
        </div>
      )}
    </div>
  );
}

// ── Kampagnen-Decks: Format der Academy ⇄ Format des Deck-Builders ──
// Academy (S.decks / S.deck, academy/src/cards-ui.js): { id, name, heroes: [3 Namen], main: { Karte: n }, potions: { Karte: n },
//   rar: { main: { Karte: { Seltenheit: n } }, potions: { … }, heroes: [{ hero, ability1, ability2 }] } (nur Nicht-Common), cover }.
// Deck-Builder: { id, name, heroes: [{ hero, ability1, ability2 }], mainDeck: [...], potionDeck: [...], sideDeck: [], rarities, coverCard, isDefault }.
// Start-Fähigkeiten kommen aus der Kartendatenbank des Spiels (wie academyDeckFromClient in server.js).
const PP_ACAD_RAR = ['common', 'uncommon', 'rare', 'prismatic', 'super', 'storm', 'spectral', 'stained', 'umbra'];
function ppAcadDeckToGame(d, activeId) {
  const db = window.CARDS_BY_NAME || {};
  const R = (d && d.rar) || {};
  const zone = (counts, rars) => {
    const names = [], rr = [];
    for (const [n, k] of Object.entries(counts || {})) {
      const nk = Math.max(0, Math.min(60, Math.floor(Number(k) || 0)));
      const byR = (rars && rars[n]) || {};
      const pool = [];
      for (let i = PP_ACAD_RAR.length - 1; i > 0; i--) for (let j = 0; j < (Number(byR[PP_ACAD_RAR[i]]) || 0); j++) pool.push(PP_ACAD_RAR[i]);
      for (let j = 0; j < nk; j++) { names.push(n); rr.push(pool[j] || 'common'); }
    }
    return { names, rr };
  };
  const main = zone(d && d.main, R.main), pot = zone(d && d.potions, R.potions);
  const hs = Array.isArray(d && d.heroes) ? d.heroes : [];
  const heroes = [0, 1, 2].map(i => {
    const n = typeof hs[i] === 'string' ? hs[i] : null, c = n ? db[n] : null;
    return { hero: n, ability1: (c && c.startingAbility1) || null, ability2: (c && c.startingAbility2) || null };
  });
  const hr = heroes.map((h, i) => {
    const x = (Array.isArray(R.heroes) && R.heroes[i]) || {};
    const ok = (r) => (PP_ACAD_RAR.indexOf(r) >= 0 ? r : 'common');
    return { hero: ok(x.hero), ability1: ok(x.ability1), ability2: ok(x.ability2) };
  });
  return {
    id: String((d && d.id) || 'd1'), name: String((d && d.name) || 'Academy deck').slice(0, 40),
    heroes, mainDeck: main.names, potionDeck: pot.names, sideDeck: [],
    rarities: { main: main.rr, potion: pot.rr, side: [], heroes: hr },
    coverCard: (d && typeof d.cover === 'string') ? d.cover : '', skins: {}, isDefault: !!activeId && String(d && d.id) === String(activeId),
  };
}
function ppAcadDeckFromGame(g) {
  const R = (g && g.rarities) || {};
  const zone = (names, rars) => {
    const counts = {}, byR = {};
    (names || []).forEach((n, i) => {
      if (!n) return;
      counts[n] = (counts[n] || 0) + 1;
      const r = (rars && rars[i]) || 'common';
      if (r !== 'common' && PP_ACAD_RAR.indexOf(r) > 0) { const o = byR[n] || (byR[n] = {}); o[r] = (o[r] || 0) + 1; }
    });
    return { counts, byR };
  };
  const main = zone(g && g.mainDeck, R.main), pot = zone(g && g.potionDeck, R.potion);
  const heroes = [], hr = [];
  ((g && g.heroes) || []).forEach((h, i) => {
    if (!h || !h.hero) return;
    heroes.push(h.hero);
    const x = (R.heroes && R.heroes[i]) || {};
    hr.push({ hero: x.hero || 'common', ability1: x.ability1 || 'common', ability2: x.ability2 || 'common' });
  });
  const rar = {};
  if (Object.keys(main.byR).length) rar.main = main.byR;
  if (Object.keys(pot.byR).length) rar.potions = pot.byR;
  if (hr.some(x => x.hero !== 'common' || x.ability1 !== 'common' || x.ability2 !== 'common')) rar.heroes = hr;
  const out = { id: g.id, name: g.name || 'Deck', heroes, main: main.counts, potions: pot.counts };
  if (Object.keys(rar).length) out.rar = rar;
  if (g.coverCard) out.cover = g.coverCard;
  return out;
}

// Ton an = nicht stumm und Musik lauter als 0 (Hauptmenü: Rechtsklick auf den Lautsprecher oder Regler auf 0).
const acadSoundOn = () => {
  try { return localStorage.getItem('pp_muted') !== '1' && !(parseFloat(localStorage.getItem('pp_volume')) <= 0); } catch (e) { return true; }
};
// Einschalten hebt die Stummschaltung auf; stand der Musikregler auf 0, kommt er auf den Standard (0.2) zurück.
// Während der Academy ist kein VolumeControl eingehängt: dessen Getter (_ppGetVolume/_ppGetSfxVolume) hielten sonst den
// alten Stand fest. Beim nächsten Einhängen (Menü, Duell) liest der Regler pp_muted/pp_volume neu und übernimmt wieder.
const acadSetSound = (on) => {
  try {
    localStorage.setItem('pp_muted', on ? '0' : '1');
    if (on && !(parseFloat(localStorage.getItem('pp_volume')) > 0)) localStorage.setItem('pp_volume', '0.2');
  } catch (e) { /* ohne Speicher: nur für diese Sitzung */ }
  const vol = () => (window._ppPersistedVolume ? window._ppPersistedVolume() : (on ? 0.2 : 0));
  window._ppGetVolume = vol;
  window._ppGetSfxVolume = () => { try { return localStorage.getItem('pp_muted') === '1' ? 0 : window._ppSfxVolume; } catch (e) { return on ? window._ppSfxVolume : 0; } };
  if (window._ppSetMusicVolume) window._ppSetMusicVolume(vol());
};

function AcademyScreen() {
  const { setScreen, notify, setBgmMode, user } = useContext(AppContext);
  const [edTest] = useState(() => window.__ppAcademyTest || null);   // Test aus dem Karten-Editor ({ map, x, y, run }) oder null
  const frameRef = useRef(null);
  const pendingRef = useRef(null);    // { duelId } solange ein Duell angefragt oder im Gange ist
  const outcomeRef = useRef(null);    // true/false aus campaign_duel_result
  const detailRef = useRef(null);     // { turns, goal, goalMet } aus campaign_duel_result (Academy: Zugzahl und Ziel des Duells)
  const musicRef = useRef(null);      // zuletzt von der Academy gewünschter Track
  const [duelState, setDuelState] = useState(null);
  const firstNameRef = useRef(null);
  const [intro, setIntro] = useState(null);         // Übergang ins Duell: { key, name, sprite, phase: 'in' | 'hold' | 'out' }
  const pendingStartRef = useRef(null);             // Duell-Anfrage, die nach dem Zulaufen der Blöcke abgeschickt wird
  const [booster, setBooster] = useState(null);     // { packs, boosters } während ein Kampagnen-Booster geöffnet wird
  const [deckEdit, setDeckEdit] = useState(null);   // { deck, collection } solange der Deck-Editor offen ist
  const deckBoxRef = useRef(null);                  // Hülle des Deck-Builders: bekommt beim Öffnen den Tastaturfokus (Escape)
  const [stExplain, setStExplain] = useState(null);   // Skill Test: einmalige Erklärung des Formats im Setup-Screen ([[Überschrift, Text]…], aus game-bridge.js)
  const [draftUi, setDraftUi] = useState(null);     // Rallye-Draft: { mode, draft, build, talk, note } solange der Draft-Screen offen ist
  const draftOpenRef = useRef(false);
  const [stRoom, setStRoom] = useState(null);       // Skill-Test-Runde (Kartenclub): der Raum (sanitizeRoom) von room_joined bis zum Ende
  const stRoomRef = useRef(null);
  const saveRef = useRef({ busy: false, next: null });   // Autosave am Account: höchstens eine Anfrage gleichzeitig

  const post = useCallback((msg) => {
    const w = frameRef.current && frameRef.current.contentWindow;
    if (w) w.postMessage(Object.assign({ pp: 'academy' }, msg), window.location.origin);
  }, []);

  const finishDuel = useCallback((won, error, st, lost) => {
    const p = pendingRef.current;
    pendingRef.current = null;
    window.__ppAcademyDuel = false;
    outcomeRef.current = null;
    stRoomRef.current = null;
    setStRoom(null);
    setStExplain(null);
    setDuelState(null);
    setBgmMode(musicRef.current ? 'campaign:' + musicRef.current : 'menu');
    if (p && p.stId) post({ type: 'skilltest_result', stId: p.stId, placement: (st && st.placement) || null, winner: (st && st.winner) || null, places: (st && st.places) || null, rounds: (st && st.rounds) || 0, error: error || null, lost: !!lost });
    else if (p && p.puzzleId) post({ type: 'puzzle_result', puzzleId: p.puzzleId, solved: !!won, error: error || null, lost: !!lost });
    else if (p) { const d = detailRef.current || {}; post({ type: 'duel_result', duelId: p.duelId, won: !!won, error: error || null, lost: !!lost, turns: d.turns == null ? null : d.turns, goal: d.goal || null, goalMet: d.goalMet == null ? null : !!d.goalMet, reason: d.reason || null }); }
    detailRef.current = null;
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
      } else if (m.type === 'music_fx') {
        // Karten-Ereignisse (Befehl „Musik“): Lautstärke, Tempo, Effekt der Hintergrundmusik (Effektbus in app-main.jsx)
        if (window._ppMusicFxApply) window._ppMusicFxApply({ volume: m.volume, rate: m.rate, effect: m.effect, reset: m.reset, ms: m.ms });
      } else if (m.type === 'edtest_exit') {
        // Test aus dem Karten-Editor beendet: zurück in den Editor (der Testspielstand verfällt)
        window.__ppAcademyTest = null; setBgmMode && setBgmMode('menu'); setScreen('mapeditor');
      } else if (m.type === 'exit') {
        if (window.playSFX) window.playSFX('ui_click');
        setBgmMode('menu');
        setScreen('menu');
      } else if (m.type === 'sound_request') {
        post({ type: 'sound_state', on: acadSoundOn() });
      } else if (m.type === 'sound') {
        acadSetSound(!!m.on);
        post({ type: 'sound_state', on: acadSoundOn() });
      } else if (m.type === 'music') {
        musicRef.current = m.track || null;
        if (!pendingRef.current && !draftOpenRef.current) setBgmMode(m.track ? 'campaign:' + m.track : 'menu');
      } else if (m.type === 'draft_view' && (m.mode === 'pick' || m.mode === 'build') && window.CubeDraftScreen) {
        // Rallye-Draft im Draft-Screen des Spiels (Tooltips, Pool-Leiste, Ring der Mitspieler, Deckbau mit freien Abilities)
        const strs = (a, n) => (Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, n) : []);
        const talk = Array.isArray(m.talk) ? m.talk.filter(t => Array.isArray(t) && typeof t[0] === 'string' && typeof t[1] === 'string').slice(0, 4) : [];
        if (!draftOpenRef.current) { draftOpenRef.current = true; setBgmMode('draft'); if (window.playSFX) window.playSFX('ui_prompt_open'); }
        const pr = strs(m.problems, 6);
        if (pr.length) notify('Deck not ready: ' + pr.join(' · '), 'error');
        setDraftUi({ key: m.mode === 'build' ? 'b' : 'p', mode: m.mode, draft: m.draft || null, build: m.build || null, talk, note: typeof m.note === 'string' ? m.note : '' });
      } else if (m.type === 'draft_end') {
        if (draftOpenRef.current) { draftOpenRef.current = false; setBgmMode(musicRef.current ? 'campaign:' + musicRef.current : 'menu'); }
        setDraftUi(null);
      } else if (m.type === 'sfx') {
        if (window.playSFX && typeof m.name === 'string' && /^[a-z0-9_]+$/.test(m.name)) window.playSFX(m.name, m.rate || m.delay
          ? { volume: Math.max(0, Math.min(1, Number(m.vol) || 0.45)), rate: Math.max(0.25, Math.min(4, Number(m.rate) || 1)), delay: Math.max(0, Math.min(20000, Number(m.delay) || 0)), dedupe: 0, category: null }
          : { volume: Math.max(0, Math.min(1, Number(m.vol) || 0.45)) });
      } else if (m.type === 'booster') {
        // Gleiche Öffnung wie im Shop, mit genau dem Pack, das die Academy geöffnet hat (m.packId aus boosters.json; den Inhalt
        // hat die Academy aus dessen Pool gewürfelt). Cover: eine der regulären Varianten (Gold/Umbra gibt es nur am Glücksrad).
        const cards = Array.isArray(m.cards) ? m.cards.filter(c => c && typeof c.name === 'string').slice(0, 12) : [];
        const show = (bl) => {
          // Anzeigename aus der Academy (m.packName, z. B. der Name, den Mikoto dem Community-Set gegeben hat): nur in dieser Kopie der Liste
          const nm = typeof m.packName === 'string' && m.packName.trim() ? m.packName.trim().slice(0, 60) : null;
          const packs = ((bl && bl.packs) || []).map(p => (nm && p.id === m.packId ? { ...p, name: nm } : p));
          const pk = packs.find(p => p.id === m.packId) || packs[0] || null;
          const reg = pk ? (pk.variants || []).filter(v => !v.special) : [];
          const v = reg.length ? reg[Math.floor(Math.random() * reg.length)] : (pk && (pk.variants || [])[0]);
          setBooster({ boosters: bl ? { ...bl, packs } : { packs: [] }, packs: [{ id: 'academy-' + Date.now(), packId: pk ? pk.id : 'academy', variantId: v ? v.id : null, cards, sold: -1, source: 'academy' }] });
        };
        if (window.ppBoosterApi) window.ppBoosterApi.list().then(r => show(r.ok ? r.data : null)).catch(() => show(null)); else show(null);
      } else if (m.type === 'deck_key' && m.key === 'Escape') {
        // Escape, das im iframe der Academy gedrückt wurde, während der Deck-Builder offen ist (game-bridge.js): wie eine Taste
        // im Spielfenster behandeln. Der Builder (app-deckbuilder.jsx) hört auf keydown am window und schließt bzw. fragt nach.
        try { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true })); } catch (er) {}
      } else if (m.type === 'deck_edit' && Array.isArray(m.decks) && m.owned && typeof m.owned === 'object' && window.DeckBuilder) {
        // Der Deck-Builder des Spiels im Kampagnen-Modus (app-deckbuilder.jsx, ppAcadDeckApi): nur Rowans Sammlung, nur die
        // Kampagnen-Decks aus dem Spielstand der Academy (nie die Decks des Kontos). Jede gespeicherte Änderung geht sofort als
        // { type:'deck_saved', keep:true, decks, activeId, deck } zurück, das Schließen als 'deck_closed'.
        const decks = m.decks.filter(d => d && typeof d === 'object').slice(0, 60).map(d => ppAcadDeckToGame(d, m.activeId));
        if (!decks.length) return;
        if (!decks.some(d => d.isDefault)) decks[0].isDefault = true;
        if (window.playSFX) window.playSFX('ui_prompt_open');
        const rarPref = m.rarPref && typeof m.rarPref === 'object' && !Array.isArray(m.rarPref) ? m.rarPref : {};
        setDeckEdit({ builder: true, key: Date.now(), decks, owned: m.owned, rarPref });
      } else if (m.type === 'deck_edit') {
        // Ältere Academy-Fassung (ein Deck, Sammlung als Stückzahlen): der schlichte Deck-Editor des Story-Modus.
        // Die Academy schickt Heldennamen; die Start-Fähigkeiten stehen in der Kartendatenbank.
        const db = window.CARDS_BY_NAME || {};
        const d = m.deck || {};
        const heroes = [0, 1, 2].map(i => {
          const n = (d.heroes || [])[i] || null; const c = n ? db[n] : null;
          return { hero: n, ability1: (c && c.startingAbility1) || null, ability2: (c && c.startingAbility2) || null };
        });
        if (window.playSFX) window.playSFX('ui_prompt_open');
        setDeckEdit({ deck: { name: d.name || 'Academy deck', heroes, mainDeck: d.mainDeck || [], potionDeck: d.potionDeck || [], sideDeck: [] }, collection: m.collection || {} });
      } else if (m.type === 'puzzle') {
        // Rätsel-Automat aus Coin-Op Cove (academy/src/arcade.js): Puzzle aus data/academy-puzzles/, Ergebnis als puzzle_result zurück
        if (pendingRef.current || typeof m.puzzleId !== 'string') return;
        pendingRef.current = { puzzleId: m.puzzleId };
        outcomeRef.current = null;
        socket.emit('start_academy_puzzle', { puzzleId: m.puzzleId, playerName: m.playerName || null, playerAvatar: m.playerAvatar || null });
      } else if (m.type === 'skilltest') {
        // Skill-Test-Runde im Kartenclub (academy/src/96-church.js → io.skillTest): Rowan + CPU-Sitze mit den Namen der Kinder.
        if (pendingRef.current) { post({ type: 'skilltest_result', stId: m.stId, placement: null, error: 'busy' }); return; }
        const seats = (Array.isArray(m.seats) ? m.seats : []).filter(x => x && typeof x === 'object').slice(0, 7)
          .map(x => ({ id: String(x.id || '').slice(0, 24), name: String(x.name || '').slice(0, 20) }));
        pendingRef.current = { stId: String(m.stId || 'club'), seats, playerName: typeof m.playerName === 'string' ? m.playerName.slice(0, 30) : null };
        setStExplain(Array.isArray(m.explain) ? m.explain.filter(x => Array.isArray(x) && x.length === 2).slice(0, 8).map(([h, t]) => [String(h).slice(0, 40), String(t).slice(0, 400)]) : null);
        outcomeRef.current = null;
        const namen = seats.map(x => x.name).filter(Boolean);
        setIntro({ key: Date.now(), word: 'ROUND', name: namen.length > 1 ? namen.slice(0, -1).join(', ') + ' & ' + namen[namen.length - 1] : (namen[0] || 'Skill Test'), sprite: m.avatar || null, phase: 'in' });
        pendingStartRef.current = () => socket.emit('start_campaign_skilltest', {
          stId: pendingRef.current && pendingRef.current.stId, seats,
          playerName: m.playerName || null, playerAvatar: m.playerAvatar || null,
          sleeve: typeof m.sleeve === 'string' ? m.sleeve : null,
        });
      } else if (m.type === 'duel') {
        if (pendingRef.current) return;
        pendingRef.current = { duelId: m.duelId };
        firstNameRef.current = typeof m.playerFirst === 'string' ? m.playerFirst.slice(0, 20) : null;   // Name über Rowans Gedanken im Tutorial-Duell
        window.__ppAcademyDuel = true;   // app-main.jsx: ein Wiedereintritt (kurz getrennt) gehört dieser Szene, kein verwaistes Duell
        outcomeRef.current = null;
        setIntro({ key: Date.now(), name: m.opponentName || 'Opponent', sprite: m.avatar || null, phase: 'in' });
        pendingStartRef.current = () => socket.emit('start_campaign_duel', {
          duelId: m.duelId,
          opponent: m.opponent,
          opponentName: m.opponentName,
          opponentAvatar: m.avatar || null,
          academy: true,
          deck: m.deck,
          playerFirst: typeof m.playerFirst === 'string' ? m.playerFirst : null,   // Rowans gewählter Name für die Sprüche (server.js academyNameSwap)
          playerLast: typeof m.playerLast === 'string' ? m.playerLast : null,
          playerName: m.playerName || null,
          playerAvatar: m.playerAvatar || null,
          // Geschenkte seltenere Kopien im Gegnerdeck ({ Karte: [Seltenheit, …] }, Academy S.npcDeckUp[Figur]).
          opponentUp: (m.opponentUp && typeof m.opponentUp === 'object') ? m.opponentUp : null,
          arena: typeof m.arena === 'string' ? m.arena : null,   // Kampffeld des Duells (Ort der Szene, academy/src/game-bridge.js)
          sleeve: typeof m.sleeve === 'string' ? m.sleeve : null,   // in der Academy gesammelte und gewählte Sleeve (Server prüft den Spielstand)
          drinkFx: (m.drinkFx && typeof m.drinkFx === 'object') ? { mulligans: Number(m.drinkFx.mulligans) || 0, peek: m.drinkFx.peek === true, first: m.drinkFx.first === true, second: m.drinkFx.second === true } : null,   // Café-Getränk (academy/src/drinks.js); first = Rowan beginnt (server.js academyFirstPlayer)
          skillFx: (m.skillFx && typeof m.skillFx === 'object' && typeof m.skillFx.id === 'string') ? { id: m.skillFx.id, card: typeof m.skillFx.card === 'string' ? m.skillFx.card : null } : null,   // ausgerüsteter Skill (academy/src/skills.js), nur in Duellen nach normalen Regeln (game-bridge.js skillFor); Wirkung: academy-skills.js (Server, nur mit gs.academyDuel)
          opponentDeck: (m.opponentDeck && typeof m.opponentDeck === 'object') ? m.opponentDeck : null,   // Swap Night (academy/src/96-lanes.js): die Figur spielt Rowans Deck
          lines: (m.lines && typeof m.lines === 'object') ? m.lines : null,   // eigene Duell-Sprüche (Friday Night Draft: die Figur spielt ein Pool-Deck, academy/src/fnd.js)
          goal: (m.goal && typeof m.goal === 'object') ? m.goal : null,   // Ziel des Duells (Town Rally: { winBy } / { survive }, server.js academyGoalFromClient)
          tutorial: typeof m.tutorial === 'string' ? m.tutorial : null,   // Tutorial-Duell auf der Fähre (step.tutorial): academy-tutorial.js, app-academy-tutorial.jsx
          singleHero: m.singleHero === true,   // Modus „Single Hero“ (step.singleHero): nur der mittlere Hero, Bannliste public/single-hero.js
        });
      }
    };
    window.addEventListener('message', onMsg);
    return () => { window.removeEventListener('message', onMsg); try { if (window._ppMusicFxApply) window._ppMusicFxApply({ reset: true }); } catch (e) {} };
  }, [setScreen, setBgmMode, notify, post]);

  // ── Duell-Anbindung (wie im Story-Modus, siehe app-campaign.jsx) ──
  useEffect(() => {
    const onGameState = (gs) => {
      if (window.ppZustandVeraltet?.(gs)) return;
      if (gs && gs.skillTest && pendingRef.current && pendingRef.current.stId && stRoomRef.current && gs.roomId === stRoomRef.current.id) {
        if (window.ppHbVorladen) window.ppHbVorladen(gs.roomId, (gs.players || []).length);   // Heimbasen (app-fx-56) wie im Modus
        setDuelState(gs);
        return;
      }
      if (gs && gs.isCampaign && pendingRef.current && !pendingRef.current.puzzleId && !pendingRef.current.stId) { setDuelState(gs); setIntro(it => (it && it.phase === 'hold' ? { ...it, phase: 'out' } : it)); }
      else if (gs && gs.isPuzzle && gs.academyPuzzle && pendingRef.current && pendingRef.current.puzzleId === gs.academyPuzzle) setDuelState(gs);
    };
    const onResult = (r) => { if (pendingRef.current) { outcomeRef.current = !!(r && r.won); detailRef.current = r ? { turns: r.turns, goal: r.goal, goalMet: r.goalMet, reason: r.reason } : null; } };
    const onError = (msg) => {
      if (!pendingRef.current) return;
      notify('Duel: ' + msg, 'error');
      setIntro(null);
      finishDuel(false, String(msg || 'unknown'));
    };
    // Skill Test: Raum der Runde (Vorbereitung → Kampf). room_joined kommt nur auf start_campaign_skilltest, solange die Runde aussteht.
    const stMine = (r) => r && pendingRef.current && pendingRef.current.stId && r.skillTest;
    const onRoomJoined = (r) => {
      if (!stMine(r) || stRoomRef.current) return;
      stRoomRef.current = r; setStRoom(r);
      setIntro(it => (it && it.phase === 'hold' ? { ...it, phase: 'out' } : it));   // die Vorbereitung steht: Blöcke auflösen
    };
    const onRoomUpdate = (r) => { if (stMine(r) && stRoomRef.current && r.id === stRoomRef.current.id) { stRoomRef.current = r; setStRoom(r); } };
    const onRoomClosed = () => { if (pendingRef.current && pendingRef.current.stId && stRoomRef.current) { setIntro(null); finishDuel(false, 'closed'); } };
    const onStError = (msg) => {
      if (!pendingRef.current || !pendingRef.current.stId) return;
      notify('Skill Test: ' + msg, 'error');
      setIntro(null);
      finishDuel(false, String(msg || 'unknown'));
    };
    socket.on('room_joined', onRoomJoined);
    socket.on('room_update', onRoomUpdate);
    socket.on('game_started', onRoomUpdate);
    socket.on('room_closed', onRoomClosed);
    socket.on('campaign_skilltest_error', onStError);
    socket.on('game_state', onGameState);
    socket.on('campaign_duel_result', onResult);
    socket.on('cpu_battle_error', onError);
    const onPuzzleError = (msg) => { if (pendingRef.current && pendingRef.current.puzzleId) onError(msg); };
    socket.on('puzzle_error', onPuzzleError);
    return () => {
      socket.off('room_joined', onRoomJoined);
      socket.off('room_update', onRoomUpdate);
      socket.off('game_started', onRoomUpdate);
      socket.off('room_closed', onRoomClosed);
      socket.off('campaign_skilltest_error', onStError);
      socket.off('puzzle_error', onPuzzleError);
      socket.off('game_state', onGameState);
      socket.off('campaign_duel_result', onResult);
      socket.off('cpu_battle_error', onError);
    };
  }, [notify, finishDuel]);

  // ── Verlorener Raum: nach jeder Wiederverbindung nachfragen ──
  // `auth_ok` kommt nach jedem (Wieder-)Anmelden des Sockets; vorher kennt der Server den Spieler nicht. Steht das Ergebnis schon auf dem Brett, reicht es der Academy auch ohne Raum.
  const duelRef = useRef(null);
  duelRef.current = duelState;
  useEffect(() => {
    let nochmal = 0;
    const wartet = () => !!pendingRef.current && !pendingStartRef.current && !(duelRef.current && duelRef.current.result);
    const raum = () => (duelRef.current && duelRef.current.roomId) || (stRoomRef.current && stRoomRef.current.id) || null;
    const frage = () => { clearTimeout(nochmal); if (wartet()) socket.emit('academy_room_check', { roomId: raum() }); };
    const antwort = (r) => {
      if (!r || !wartet() || (r.roomId || null) !== raum()) return;
      if (r.starting) { nochmal = setTimeout(frage, 1500); return; }   // der Start läuft auf dem Server noch
      if (r.alive) return;
      notify('Connection lost: this match is gone.', 'error');
      setIntro(null);
      finishDuel(false, 'the connection was lost', null, true);
    };
    socket.on('auth_ok', frage);
    socket.on('academy_room_state', antwort);
    return () => { clearTimeout(nochmal); socket.off('auth_ok', frage); socket.off('academy_room_state', antwort); };
  }, [notify, finishDuel]);

  // Kampfmusik wie im Story-Modus; nach dem Ergebnis Sieg/Niederlage.
  useEffect(() => {
    if (!duelState) return;
    const r = duelState.result;
    if (r && typeof r.winnerIdx === 'number') { setBgmMode(r.winnerIdx === duelState.myIndex ? 'win' : 'defeat'); return; }
    // Skill Test: einer der Kampftracks des Modus, je Partie fest (bgmSetPick in app-main.jsx, gleiche Wahl wie im Modus)
    const satz = duelState.bgmSet && typeof bgmSetPick === 'function' ? bgmSetPick(duelState.bgmSet, (duelState.roomId || '') + ':0') : null;
    setBgmMode(satz ? 'battle:' + satz : duelState.cpuBgm ? 'battle:' + duelState.cpuBgm : 'battle');
  }, [duelState, setBgmMode]);

  // Deck-Builder offen: Fokus aus dem iframe holen, damit Escape und Tastatur beim Builder ankommen; danach zurück an die Academy.
  useEffect(() => {
    if (deckEdit) {
      const t = setTimeout(() => { try { if (frameRef.current) frameRef.current.blur(); if (deckBoxRef.current) deckBoxRef.current.focus({ preventScroll: true }); } catch (e) {} }, 30);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => { try { frameRef.current && frameRef.current.focus(); } catch (e) {} }, 50);
    return () => clearTimeout(t);
  }, [deckEdit]);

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

  // Skill Test: Ergebnis aus dem Endstand (Rowans Platz, Sieger und Plätze je Sitz-id der Academy). Ohne Ergebnis (vorzeitig gegangen
  // = aufgegeben, der Raum ist dann abgebaut) → null: die Szene fällt auf die Auswahl der Spielweise zurück.
  const stOutcome = (gs) => {
    const res = gs && gs.result && gs.result.skillTest, p = pendingRef.current;
    if (!res || !res.placements || !p) return null;
    const idOf = (seat) => (seat === gs.myIndex ? 'rowan' : ((p.seats || [])[seat - 1] || {}).id || ('cpu' + seat));
    const places = {};
    (gs.players || []).forEach((_, seat) => { places[idOf(seat)] = res.placements[seat]; });
    const placement = Number(res.placements[gs.myIndex]) || null;
    return { placement, winner: typeof gs.result.winnerIdx === 'number' ? idOf(gs.result.winnerIdx) : null, places, rounds: res.rounds || 0 };
  };
  const stName = (pendingRef.current && pendingRef.current.playerName) || null;
  const stFigurUser = useMemo(() => (user && stName ? { ...user, username: stName } : user), [user, stName]);
  const stFigur = (r) => (user && stName ? { ...r, players: (r.players || []).map(n => (n === user.username ? stName : n)) } : r);
  // Vorbereitung verlassen („Leave“ im Aufbau): der Server baut den Raum sofort ab (handleLeaveRoom, `_academySkillTest`).
  const leaveStPrep = useCallback(() => {
    const r = stRoomRef.current;
    if (r) socket.emit('leave_room', { roomId: r.id });
    finishDuel(false, null);
  }, [finishDuel]);

  const leaveDuel = useCallback(() => {
    const gs = duelState;
    if (pendingRef.current && pendingRef.current.stId) {
      // GameBoard hat leave_game schon geschickt (handleLeave); hier nur das Ergebnis an die Academy
      finishDuel(false, null, stOutcome(gs));
      return;
    }
    if (gs && gs.roomId) socket.emit('leave_game', { roomId: gs.roomId });
    let won = outcomeRef.current;
    if (won == null && gs && gs.result) won = gs.result.isPuzzle ? gs.result.puzzleResult === 'success' : (gs.result.winnerIdx === gs.myIndex && gs.result.reason !== 'goal_survived');
    if (!detailRef.current && gs && gs.result && gs.result.campaignGoal) detailRef.current = { turns: gs.result.campaignTurns, goal: gs.result.campaignGoal, goalMet: gs.result.goalMet, reason: gs.result.reason };
    finishDuel(!!won);
  }, [duelState, finishDuel]);

  // Nach dem Duell bekommt die Academy den Fokus zurück (Tastatur: Pfeile, E, Escape).
  useEffect(() => {
    if (duelState) return;
    const t = setTimeout(() => { try { frameRef.current && frameRef.current.focus(); } catch (e) {} }, 50);
    return () => clearTimeout(t);
  }, [duelState]);

  // Rallye-Draft verlassen (LEAVE): Stand bleibt in der Academy, die Szene sagt „Your seat stays yours.“
  const leaveDraft = useCallback(() => {
    if (window.playSFX) window.playSFX('ui_click');
    draftOpenRef.current = false;
    setBgmMode(musicRef.current ? 'campaign:' + musicRef.current : 'menu');
    setDraftUi(null);
    post({ type: 'draft_closed' });
  }, [post, setBgmMode]);
  // Tischgespräch und Hinweis über dem Pack bzw. dem Deckbau (Farben der Oberfläche, harte Kante unten)
  const draftBanner = draftUi && (draftUi.talk.length || draftUi.note) ? (
    <div style={{ background: 'var(--bg2)', borderBottom: '2px solid var(--bg4)', padding: '6px 16px', fontSize: 13, lineHeight: 1.4, color: 'var(--text)' }}>
      {draftUi.note && <div style={{ color: 'var(--text2)' }}>{draftUi.note}</div>}
      {draftUi.talk.map(([who, t], i) => (
        <div key={i}><span className="orbit-font" style={{ color: 'var(--accent)', fontWeight: 700, marginRight: 8 }}>{who.toUpperCase()}</span>{t}</div>
      ))}
    </div>
  ) : null;

  const GameBoard = window.GameBoard;
  // Die Academy füllt das ganze Fenster (eigene Kopfleiste, eigene Pixel-Oberfläche); das Spielfeld steht im Duell
  // an derselben Stelle wie im Story-Modus, der iframe bleibt dahinter verborgen.
  return (
    <>
      <div className="academy-root" style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#000000', display: (duelState || stRoom) ? 'none' : 'block' }}>
        <iframe
          ref={frameRef}
          className="academy-frame"
          src={'/academy/index.html?game=1' + (edTest ? '&edtest=' + encodeURIComponent(JSON.stringify(edTest)) : '')}
          title="Pixel Academy"
          style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          onLoad={() => { try { frameRef.current.focus(); } catch (e) {} }}
        />
      </div>
      <AcademyDuelIntro
        intro={intro}
        onCovered={() => {
          // Kurz „DUEL“ und den Gegner zeigen, dann die Partie anfordern; die Blöcke bleiben, bis das Spielfeld steht.
          setTimeout(() => { setIntro(it => (it ? { ...it, phase: 'hold' } : it)); const go = pendingStartRef.current; pendingStartRef.current = null; if (go) go(); }, 700);
        }}
        onGone={() => setIntro(null)}
      />
      {booster && window.BoosterOpening && !duelState && (
        <window.BoosterOpening key={booster.packs[0].id} packs={booster.packs} boosters={booster.boosters} sc={0}
          onClaimed={() => {}} local={{ onAdd: () => { setBooster(null); post({ type: 'booster_done' }); } }} />
      )}
      {deckEdit && deckEdit.builder && window.DeckBuilder && !duelState && (
        <div className="academy-deckbuilder" ref={deckBoxRef} tabIndex={-1} style={{ position: 'fixed', inset: 0, zIndex: 45, background: 'var(--bg)', outline: 'none' }}>
          <window.DeckBuilder key={deckEdit.key} campaign={{
            decks: deckEdit.decks,
            owned: deckEdit.owned,
            rarPref: deckEdit.rarPref,
            onRarPref: (prefs) => post({ type: 'rar_pref', prefs }),
            onChange: (list) => {
              const act = list.find(d => d.isDefault) || list[0];
              post({ type: 'deck_saved', keep: true, decks: list.map(ppAcadDeckFromGame), activeId: act ? act.id : null, deck: act ? ppAcadDeckFromGame(act) : null });
            },
            onClose: () => { if (window.playSFX) window.playSFX('ui_click'); setBgmMode(musicRef.current ? 'campaign:' + musicRef.current : 'menu'); setDeckEdit(null); post({ type: 'deck_closed' }); },
          }} />
        </div>
      )}
      {deckEdit && !deckEdit.builder && window.CampaignDeckEditor && !duelState && (
        <div ref={deckBoxRef} tabIndex={-1} style={{ position: 'fixed', inset: 0, zIndex: 45, outline: 'none' }}>
        <window.CampaignDeckEditor
          state={deckEdit}
          onClose={() => { if (window.playSFX) window.playSFX('ui_click'); setDeckEdit(null); post({ type: 'deck_closed' }); }}
          onSave={(deck) => { if (window.playSFX) window.playSFX('ui_click'); setDeckEdit(null); post({ type: 'deck_saved', deck }); }}
        />
        </div>
      )}
      {draftUi && !duelState && (
        <div className="academy-draft" style={{ position: 'fixed', inset: 0, zIndex: 45, background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
          {draftUi.mode === 'pick' && draftUi.draft && window.CubeDraftScreen && (
            <window.CubeDraftScreen lobby={{ id: null }} draft={draftUi.draft} leaveRoom={leaveDraft} notify={notify} bgm={false}
              title="🧊 RALLY DRAFT" banner={draftBanner} onPick={(name) => post({ type: 'draft_pick', name })} />
          )}
          {draftUi.mode === 'build' && draftUi.build && window.CubeDraftBuildScreen && (
            <window.CubeDraftBuildScreen key={draftUi.build.buildKey || 'build'} lobby={{ id: null }} build={draftUi.build} leaveRoom={leaveDraft} notify={notify} user={user}
              bgm={false} title="🧊 RALLY DRAFT: BUILD" readyLabel="✓ PLAY MIKA" banner={draftBanner}
              onReady={(deck) => { if (window.playSFX) window.playSFX('ui_click'); post({ type: 'draft_ready', deck }); }} />
          )}
        </div>
      )}
      {stRoom && !duelState && stRoom.skillTest && stRoom.skillTest.phase === 'prep' && window.SkillTestPrepScreen && (
        // Rowan baut unter dem Namen seiner Figur („Rowan Vance's Home Base“), nicht unter dem Kontonamen
        <window.SkillTestPrepScreen lobby={stFigur(stRoom)} user={stFigurUser} leaveRoom={leaveStPrep} notify={notify} />
      )}
      {stRoom && !duelState && stRoom.skillTest && stRoom.skillTest.phase === 'prep' && stExplain && (
        // Einmalige Erklärung des Skill-Test-Formats (erste Runde der Kampagne): neutraler Text ohne Sprecher, harter Pixelrahmen
        // (gestapelte box-shadow-Ringe), Palettenfarben, kein Weichzeichner, kein Alpha-Schleier.
        <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <div role="dialog" aria-label="Skill Test" style={{ pointerEvents: 'auto', width: 'min(640px, 92vw)', maxHeight: '86vh', overflowY: 'auto', background: '#12101f', color: '#ebdcc1',
            boxShadow: '0 0 0 3px #a89370, 0 0 0 6px #12101f', padding: '14px 18px', fontFamily: "'Pixel Intv', monospace", fontSize: 16, lineHeight: 1.35 }}>
            <div style={{ color: '#fbc86a', fontSize: 22, marginBottom: 8 }}>Skill Test: how it works</div>
            {stExplain.map(([h, t], i) => (
              <div key={i} style={{ margin: '0 0 8px' }}><span style={{ color: '#fbc86a' }}>{h}. </span>{t}</div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button onClick={() => { if (window.playSFX) window.playSFX('ui_click'); setStExplain(null); }}
                style={{ fontFamily: 'inherit', fontSize: 18, padding: '4px 14px', background: '#29663f', color: '#ffffff', border: 0, borderRadius: 0, boxShadow: '0 0 0 2px #12101f, 0 0 0 4px #a89370', cursor: 'pointer' }}>Got it</button>
            </div>
          </div>
        </div>
      )}
      {stRoom && !duelState && stRoom.skillTest && stRoom.skillTest.phase !== 'prep' && window.SkillTestBattlePending && (
        <window.SkillTestBattlePending lobby={stRoom} leaveRoom={leaveStPrep} />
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
      {duelState && duelState.academyTutorial && window.AcademyTutorial && (
        <window.AcademyTutorial key={duelState.roomId} gameState={duelState} ready={!intro} name={firstNameRef.current} />
      )}
    </>
  );
}

window.AcademyScreen = AcademyScreen;

// ── Karten-Editor der Pixel Academy (Entwickler-Werkzeug): Hauptmenü, viermal die 3 ──
// Liegt unter public/academy/mapedit/ und läuft in einem iframe; Speichern geht über /api/mapedit/* (mapedit-api.js, nur lokal bzw. PP_MAPEDIT=1).
// Verlassen: { type:'mapedit-exit' } vom Editor führt zurück ins Hauptmenü.
function MapEditorScreen() {
  const { setScreen, setBgmMode } = useContext(AppContext);
  const frameRef = useRef(null);
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || !e.data) return;
      if (e.data.type === 'mapedit-test' && e.data.test && typeof e.data.test === 'object') {
        // „Testen“ im Editor: die Academy startet auf einer Kopie des Spielstands (Karte/Feld/Ablauf aus e.data.test), Duelle laufen echt
        window.__ppAcademyTest = e.data.test; setScreen('academy'); return;
      }
      if (e.data.type !== 'mapedit-exit') return;
      if (window.playSFX) window.playSFX('ui_click');
      setBgmMode && setBgmMode('menu');
      setScreen('menu');
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  return (
    <div className="mapedit-root" style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#12101f' }}>
      <iframe
        ref={frameRef}
        className="mapedit-frame"
        src="/academy/mapedit/index.html"
        title="Karten-Editor"
        style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
        onLoad={() => { try { frameRef.current.focus(); } catch (e) {} }}
      />
    </div>
  );
}
window.MapEditorScreen = MapEditorScreen;
